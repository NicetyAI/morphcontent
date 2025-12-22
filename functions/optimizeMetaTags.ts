import { createClientFromRequest } from 'npm:@base44/sdk@0.8.4';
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

    const { title, content, targetKeyword, currentMeta } = await req.json();

    const prompt = `Optimize meta tags for maximum SEO impact:

CURRENT TITLE: "${title}"
CURRENT META DESCRIPTION: "${currentMeta || 'None'}"
TARGET KEYWORD: "${targetKeyword}"
CONTENT PREVIEW: ${content}

Create optimized versions that:

1. **Title Tag** (50-60 characters):
   - Include target keyword naturally (preferably near beginning)
   - Be compelling and click-worthy
   - Match search intent
   - Include power words if appropriate

2. **Meta Description** (150-160 characters):
   - Include target keyword naturally
   - Compelling value proposition
   - Clear call-to-action or benefit statement
   - Entice clicks from search results

3. **Key Improvements**: List what was improved from original

Return as JSON:
{
  "title": "Optimized title here",
  "description": "Optimized meta description here",
  "improvements": [
    "Added target keyword to title beginning",
    "Improved clarity and CTR potential",
    "Optimized character length"
  ]
}`;

    const message = await anthropic.messages.create({
      model: "claude-sonnet-4-5-20250929",
      max_tokens: 800,
      messages: [
        {
          role: "user",
          content: prompt
        }
      ]
    });

    const responseContent = message.content[0].text;
    const jsonMatch = responseContent.match(/\{[\s\S]*\}/);
    
    if (jsonMatch) {
      const parsed = JSON.parse(jsonMatch[0]);
      return Response.json(parsed);
    }

    return Response.json({ error: 'Failed to parse response' }, { status: 500 });
  } catch (error) {
    console.error('Meta optimization error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});