import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';
import Anthropic from 'npm:@anthropic-ai/sdk';

const anthropic = new Anthropic({
  apiKey: Deno.env.get("CLAUDE_API_KEY"),
});

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { 
      blogTitle, 
      keywords, 
      painPoints, 
      competitorUrls,
      targetAudience,
      industry 
    } = await req.json();

    const systemPrompt = `You are a strategic content marketing expert who creates comprehensive content briefs.

Your goal is to analyze the provided information and generate a detailed content brief that will guide blog post creation.

A great content brief includes:
- Strategic angle and unique value proposition
- Key themes and subtopics to cover
- Semantic keywords and LSI terms
- Content structure recommendations
- Competitive differentiation points
- Audience-specific messaging guidance
- SEO optimization strategies

Be specific, actionable, and data-driven in your recommendations.`;

    const userPrompt = `Create a comprehensive content brief for this blog post:

Title: "${blogTitle}"
${targetAudience ? `Target Audience: ${targetAudience}` : ''}
${industry ? `Industry: ${industry}` : ''}

${keywords && keywords.length > 0 ? `Target Keywords: ${keywords.join(', ')}` : ''}

${painPoints && painPoints.length > 0 ? `Audience Pain Points to Address:
${painPoints.map((p, i) => `${i + 1}. ${p}`).join('\n')}` : ''}

${competitorUrls && competitorUrls.length > 0 ? `Competitor Content for Analysis:
${competitorUrls.map((url, i) => `${i + 1}. ${url}`).join('\n')}

Note: Analyze what competitors are doing and identify gaps we can fill with unique value.` : ''}

Generate a strategic content brief that includes:

1. **Content Angle & Hook**: A unique angle that differentiates from competitors
2. **Primary Themes**: 3-5 main themes/topics to cover
3. **SEO Keywords Strategy**: Primary, secondary, and LSI keywords to naturally incorporate
4. **Audience Pain Points Mapping**: How to address each pain point in content
5. **Content Structure Recommendations**: Suggested flow and key sections
6. **Competitive Differentiation**: What makes this content unique vs competitors
7. **Call-to-Action Suggestions**: Strategic CTAs aligned with audience journey

Return as JSON with this structure:
{
  "content_angle": "string",
  "primary_themes": ["theme1", "theme2", ...],
  "seo_strategy": {
    "primary_keywords": ["keyword1", ...],
    "secondary_keywords": ["keyword1", ...],
    "lsi_keywords": ["keyword1", ...]
  },
  "pain_points_mapping": [
    {"pain_point": "string", "content_approach": "string"}
  ],
  "structure_recommendations": ["recommendation1", ...],
  "competitive_differentiation": ["point1", ...],
  "cta_suggestions": ["cta1", ...]
}`;

    const message = await anthropic.messages.create({
      model: "claude-3-5-sonnet-20241022",
      max_tokens: 4000,
      system: systemPrompt,
      messages: [
        {
          role: "user",
          content: userPrompt
        }
      ]
    });

    const content = message.content[0].text;
    
    try {
      const briefData = JSON.parse(content);
      return Response.json(briefData);
    } catch (parseError) {
      console.error('Failed to parse AI response:', parseError);
      return Response.json({ 
        error: 'Failed to generate structured content brief',
        raw_content: content 
      }, { status: 500 });
    }

  } catch (error) {
    console.error('Content brief generation error:', error);
    return Response.json({ 
      error: error.message || 'Failed to generate content brief' 
    }, { status: 500 });
  }
});