import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { industry, country } = await req.json();

    const industryLabels = {
      business_law: 'Business Law & Corporate Legal',
      automation_ai: 'AI & Automation Technology',
      regenerative_medicine: 'Regenerative Medicine & Alternative Therapies',
      long_term_care: 'Senior Care & Home Health Services',
      chiropractor: 'Chiropractic Care & Wellness',
      health_wellness: 'Health & Wellness Coaching',
      medical_dental: 'Medical & Dental Healthcare',
      home_services: 'Home Services & Contractors',
      real_estate: 'Real Estate & Property',
      restaurants: 'Restaurants & Food Service',
      retail: 'Retail & E-commerce',
      financial_services: 'Financial Services & Wealth Management'
    };

    const countryLabels = {
      us: 'United States',
      uk: 'United Kingdom',
      ca: 'Canada',
      au: 'Australia',
      de: 'Germany',
      fr: 'France',
      es: 'Spain',
      it: 'Italy',
      br: 'Brazil',
      mx: 'Mexico',
      jp: 'Japan',
      in: 'India',
      sg: 'Singapore',
      ae: 'UAE',
      za: 'South Africa'
    };

    const industryName = industryLabels[industry] || 'Business';
    const countryName = countryLabels[country] || 'United States';

    // Generate dynamic date range
    const now = new Date();
    const currentMonth = now.toLocaleString('en-US', { month: 'long', year: 'numeric' });
    const nextMonth = new Date(now.getFullYear(), now.getMonth() + 1);
    const nextMonthStr = nextMonth.toLocaleString('en-US', { month: 'long', year: 'numeric' });

    const result = await base44.integrations.Core.InvokeLLM({
      prompt: `Find the top 5 trending topics in ${industryName} for social media content RIGHT NOW (${currentMonth} - ${nextMonthStr}) specifically in ${countryName}.

I need CURRENT, REAL trending topics - not generic evergreen content. Look for:
- Recent news and developments specific to ${countryName}
- Industry conversations happening now in ${countryName}
- Seasonal/timely topics relevant to ${countryName}
- Emerging trends and innovations in the ${countryName} market
- Hot debates or discussions in ${countryName}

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