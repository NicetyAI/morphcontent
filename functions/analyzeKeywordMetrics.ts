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

    const { keyword, content, title } = await req.json();

    const prompt = `Analyze keyword metrics for: "${keyword}"

Context:
- Blog Title: "${title}"
- Content Preview: ${content.substring(0, 800)}

Using internet data and SEO knowledge, provide:

1. **Keyword Difficulty** (0-100): How hard is it to rank for this keyword?
   - 0-30: Easy
   - 31-50: Medium
   - 51-70: Hard
   - 71-100: Very Hard

2. **Estimated Search Volume**: Monthly search volume estimate (realistic number)

3. **Current Usage**: How is this keyword currently used in the content? Count occurrences and placement.

4. **Related Keywords**: 5-7 semantically related keywords and LSI terms

Return as JSON:
{
  "difficulty": 45,
  "difficulty_label": "Medium",
  "search_volume": "2400",
  "current_usage": "Keyword appears 3 times. Found in title and 2 body paragraphs. Density: 0.8%",
  "related_keywords": ["related1", "related2", "related3", "related4", "related5"]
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
    console.error('Keyword analysis error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});