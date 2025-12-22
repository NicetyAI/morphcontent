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

    const { content, title } = await req.json();

    // Calculate basic metrics
    const wordCount = content.trim().split(/\s+/).length;
    const readingTime = Math.max(1, Math.ceil(wordCount / 200));

    const prompt = `Analyze the following blog content section and provide performance KPIs:

Title: "${title}"
Content:
"""
${content}
"""

Provide the following metrics:
1. **Readability Score (0-100)**: How easy is it to read and understand? Consider sentence length, vocabulary complexity, and flow.
2. **SEO Score (0-100)**: How well optimized is it for search engines? Consider keyword usage, structure, and relevance.
3. **Engagement Score (0-100)**: How likely is it to engage readers? Consider hooks, storytelling, value delivery, and actionability.
4. **Top Keywords**: Extract 4-6 most important keywords/phrases that appear in the content.

Return as JSON:
{
  "readability_score": 85,
  "seo_score": 75,
  "engagement_score": 80,
  "top_keywords": ["keyword1", "keyword2", "keyword3", "keyword4"]
}`;

    const message = await anthropic.messages.create({
      model: "claude-3-5-sonnet-20241022",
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
      return Response.json({
        ...parsed,
        word_count: wordCount,
        reading_time: readingTime
      });
    }

    return Response.json({ error: 'Failed to parse response' }, { status: 500 });
  } catch (error) {
    console.error('KPI analysis error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});