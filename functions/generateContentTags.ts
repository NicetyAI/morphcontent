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

    const { title, content, industry } = await req.json();

    const prompt = `Analyze the following blog post and generate intelligent tags and categories for content organization:

Title: "${title}"
Industry: ${industry || 'general'}
Content Preview: ${content.substring(0, 1000)}...

Generate:
1. **Tags** (5-8 specific, relevant tags): Topic-specific tags that describe the content themes, concepts, and key focuses
2. **Categories** (2-4 broad categories): High-level categories for organizing content

Tags should be specific and useful for searching (e.g., "content marketing", "SEO strategy", "legal compliance")
Categories should be broad organizational buckets (e.g., "Marketing", "Technology", "Business Strategy")

Return as JSON:
{
  "tags": ["tag1", "tag2", "tag3", "tag4", "tag5"],
  "categories": ["category1", "category2"]
}`;

    const message = await anthropic.messages.create({
      model: "claude-sonnet-4-5-20250929",
      max_tokens: 1000,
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
    console.error('Tag generation error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});