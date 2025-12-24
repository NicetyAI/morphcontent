import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { industry } = await req.json();

    const industryLabels = {
      business_law: 'Business Law & Corporate Legal',
      automation_ai: 'AI & Automation Technology',
      regenerative_medicine: 'Regenerative Medicine & Alternative Therapies',
      long_term_care: 'Senior Care & Home Health Services',
      chiropractor: 'Chiropractic Care & Wellness',
      health_wellness: 'Health & Wellness Coaching'
    };

    const industryName = industryLabels[industry] || 'Business';

    const result = await base44.integrations.Core.InvokeLLM({
      prompt: `Find the top 5 trending topics in ${industryName} for social media content RIGHT NOW (December 2024 - January 2025).

I need CURRENT, REAL trending topics - not generic evergreen content. Look for:
- Recent news and developments
- Industry conversations happening now
- Seasonal/timely topics
- Emerging trends and innovations
- Hot debates or discussions

For each trend, provide:
1. Trend title (catchy, specific)
2. Why it's trending now (1-2 sentences with context)
3. 3 content angle ideas (specific hooks for social posts)
4. 3-5 relevant hashtags
5. Urgency level (hot/warm/rising)

Return as JSON array of trend objects.`,
      add_context_from_internet: true,
      response_json_schema: {
        type: 'object',
        properties: {
          trends: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                title: { type: 'string' },
                description: { type: 'string' },
                whyTrending: { type: 'string' },
                contentAngles: {
                  type: 'array',
                  items: { type: 'string' }
                },
                hashtags: {
                  type: 'array',
                  items: { type: 'string' }
                },
                urgency: { type: 'string', enum: ['hot', 'warm', 'rising'] }
              },
              required: ['title', 'whyTrending', 'contentAngles', 'hashtags', 'urgency']
            }
          }
        },
        required: ['trends']
      }
    });

    return Response.json(result);

  } catch (error) {
    console.error('Trending topics error:', error);
    return Response.json({ 
      error: error.message || 'Failed to fetch trending topics' 
    }, { status: 500 });
  }
});