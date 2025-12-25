import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { industry, platforms, count = 5 } = await req.json();

    const industryInsights = {
      medical_dental: {
        trends: ['patient education', 'before/after transformations', 'myth-busting', 'staff spotlights'],
        audience: 'patients seeking care, local community',
        painPoints: 'fear, cost concerns, finding right provider'
      },
      home_services: {
        trends: ['DIY vs professional', 'time-lapse repairs', 'seasonal tips', 'emergency response'],
        audience: 'homeowners, property managers',
        painPoints: 'urgent issues, trust, pricing transparency'
      },
      retail: {
        trends: ['unboxing', 'styling tips', 'product comparisons', 'customer reviews'],
        audience: 'online shoppers, deal seekers',
        painPoints: 'choice overload, authenticity, value'
      },
      restaurants: {
        trends: ['behind-the-scenes', 'chef secrets', 'signature dishes', 'customer reactions'],
        audience: 'local foodies, families, special occasion diners',
        painPoints: 'menu anxiety, wait times, dietary needs'
      },
      financial_services: {
        trends: ['money tips', 'myth-busting', 'client success stories', 'market insights'],
        audience: 'savers, investors, business owners',
        painPoints: 'complexity, trust, financial stress'
      },
      real_estate: {
        trends: ['property tours', 'market updates', 'first-time buyer tips', 'staging secrets'],
        audience: 'home buyers, sellers, investors',
        painPoints: 'affordability, timing, process confusion'
      },
      automation_ai: {
        trends: ['AI demos', 'before/after automation', 'ROI stories', 'future predictions'],
        audience: 'business owners, tech enthusiasts',
        painPoints: 'complexity, cost justification, implementation'
      },
      health_wellness: {
        trends: ['transformation stories', 'quick workouts', 'wellness tips', 'expert advice'],
        audience: 'health-conscious individuals, fitness beginners',
        painPoints: 'motivation, time, knowing where to start'
      }
    };

    const currentInsights = industryInsights[industry] || industryInsights.retail;

    const prompt = `Generate ${count} engaging video content ideas for ${industry} targeting ${platforms.join(', ')}.

INDUSTRY CONTEXT:
- Current Trends: ${currentInsights.trends.join(', ')}
- Target Audience: ${currentInsights.audience}
- Audience Pain Points: ${currentInsights.painPoints}

REQUIREMENTS:
1. Each idea should be optimized for short-form video (15-60 seconds)
2. Include attention-grabbing hooks that stop scrolling
3. Focus on trending topics and formats
4. Provide specific visual concepts
5. Include clear call-to-action

For each idea provide:
- Topic: Brief topic title
- Hook: Opening line (first 3 seconds)
- Script Angle: Main content approach
- Visual Concepts: 3-4 specific visual elements
- CTA: Clear call-to-action
- Trending: true/false if it's a trending format

Return ONLY valid JSON in this exact format:
{
  "ideas": [
    {
      "topic": "string",
      "hook": "string",
      "script_angle": "string",
      "visual_concepts": ["string", "string", "string"],
      "cta": "string",
      "trending": boolean
    }
  ]
}`;

    const result = await base44.integrations.Core.InvokeLLM({
      prompt,
      response_json_schema: {
        type: 'object',
        properties: {
          ideas: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                topic: { type: 'string' },
                hook: { type: 'string' },
                script_angle: { type: 'string' },
                visual_concepts: {
                  type: 'array',
                  items: { type: 'string' }
                },
                cta: { type: 'string' },
                trending: { type: 'boolean' }
              }
            }
          }
        }
      }
    });

    return Response.json(result);
  } catch (error) {
    console.error('Error generating content ideas:', error);
    return Response.json(
      { error: error.message || 'Failed to generate content ideas' },
      { status: 500 }
    );
  }
});