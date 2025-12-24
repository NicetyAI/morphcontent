import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';
import Anthropic from 'npm:@anthropic-ai/sdk@0.32.1';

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

    const { title, content, keywords, allPostTitles } = await req.json();
    const apiKey = Deno.env.get("KEYWORD_EVERYWHERE_API");

    if (!apiKey) {
      return Response.json({ error: 'Keywords Everywhere API key not configured' }, { status: 500 });
    }

    // Extract main keywords from title and content if not provided
    const targetKeywords = keywords && keywords.length > 0 
      ? keywords 
      : [title.split(' ').slice(0, 3).join(' ')];

    // Fetch keyword data from Keywords Everywhere API
    const keywordDataPromises = targetKeywords.slice(0, 5).map(async (keyword) => {
      try {
        const response = await fetch('https://api.keywordseverywhere.com/v1/get_keyword_data', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${apiKey}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            country: 'us',
            currency: 'USD',
            dataSource: 'gkp',
            kw: [keyword]
          })
        });

        if (!response.ok) {
          return null;
        }

        const data = await response.json();
        return data.data?.[0] || null;
      } catch (error) {
        console.error(`Failed to fetch data for keyword: ${keyword}`, error);
        return null;
      }
    });

    const keywordResults = (await Promise.all(keywordDataPromises)).filter(r => r !== null);

    // Use Claude to generate comprehensive SEO recommendations
    const message = await anthropic.messages.create({
      model: "claude-sonnet-4-5-20250929",
      max_tokens: 3000,
      system: `You are an expert SEO analyst specializing in content optimization. Provide actionable, data-driven SEO recommendations.`,
      messages: [{
        role: "user",
        content: `Analyze this blog post and provide detailed SEO recommendations:

BLOG POST:
Title: ${title}
Content: ${content.substring(0, 2000)}

KEYWORD DATA FROM SERP:
${keywordResults.map(kw => `
- Keyword: "${kw.keyword}"
- Search Volume: ${kw.vol || 'N/A'}/month
- CPC: $${kw.cpc?.value || 'N/A'}
- Competition: ${kw.competition || 'N/A'}
- Trend: ${kw.trend?.join(', ') || 'N/A'}
`).join('\n')}

OTHER BLOG POSTS (for internal linking):
${allPostTitles?.slice(0, 10).join('\n') || 'None available'}

Provide recommendations in this JSON structure:
{
  "overall_score": <number 0-100>,
  "keyword_optimization": {
    "primary_keyword": "<best keyword to target>",
    "keyword_density": "<current density>",
    "recommendations": ["<specific action>", ...],
    "related_keywords": ["<keyword>", ...]
  },
  "meta_optimization": {
    "suggested_title": "<SEO-optimized title (50-60 chars)>",
    "suggested_description": "<meta description (150-160 chars)>",
    "title_analysis": "<why this title works>",
    "description_analysis": "<why this description works>"
  },
  "content_structure": {
    "score": <number 0-100>,
    "issues": ["<issue>", ...],
    "recommendations": ["<action>", ...]
  },
  "internal_linking": {
    "score": <number 0-100>,
    "suggested_links": [
      {
        "anchor_text": "<text>",
        "target_post": "<post title>",
        "placement_suggestion": "<where in content>"
      }
    ],
    "recommendations": ["<action>", ...]
  },
  "serp_insights": {
    "search_volume_analysis": "<insights from volume data>",
    "competition_analysis": "<market competition insights>",
    "trend_analysis": "<keyword trend insights>",
    "opportunities": ["<specific opportunity>", ...]
  },
  "quick_wins": ["<immediate actionable item>", ...]
}`
      }]
    });

    const content_text = message.content[0].text;
    const jsonMatch = content_text.match(/\{[\s\S]*\}/);
    
    if (jsonMatch) {
      const analysis = JSON.parse(jsonMatch[0]);
      return Response.json(analysis);
    }

    return Response.json({ error: 'Failed to parse SEO analysis' }, { status: 500 });
  } catch (error) {
    console.error('SEO analysis error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});