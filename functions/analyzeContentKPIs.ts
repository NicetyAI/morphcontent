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

    const prompt = `Analyze the following blog content section and provide comprehensive performance KPIs with actionable insights:

Title: "${title}"
Content:
"""
${content}
"""

Provide the following metrics:

1. **Readability Score (0-100)**: How easy is it to read and understand?
2. **Readability Suggestions**: Array of 2-4 specific, actionable suggestions to improve readability. For each suggestion:
   - Identify complex sentences that could be simplified
   - Suggest specific improvements to sentence flow and structure
   - Point out vocabulary that could be more accessible
   Example format: "Simplify the sentence 'Despite the fact that...' to 'Although...' for better clarity"

3. **SEO Score (0-100)**: How well optimized is it for search engines?
4. **LSI Keywords**: 5-7 Latent Semantic Indexing keywords (semantically related terms) that should be naturally incorporated to boost SEO
5. **Suggested Meta Description**: Write an optimized meta description (140-155 characters) that includes primary keywords and compelling copy
6. **SEO Recommendations**: Array of 2-3 specific SEO improvements (keyword placement, heading optimization, etc.)

7. **Engagement Score (0-100)**: How likely is it to engage readers?
8. **Top Keywords**: Extract 4-6 most important keywords/phrases currently in the content

Return as JSON:
{
  "readability_score": 85,
  "readability_suggestions": [
    "Break the third paragraph's 45-word sentence into two shorter sentences for better flow",
    "Replace 'utilize' with 'use' and 'facilitate' with 'help' for simpler language"
  ],
  "seo_score": 75,
  "lsi_keywords": ["related term 1", "semantic keyword 2", "context word 3"],
  "suggested_meta_description": "Discover how [topic] can transform [benefit]. Learn practical strategies that deliver real results in under 10 minutes.",
  "seo_recommendations": [
    "Add the primary keyword in the first 100 words",
    "Include a question-format subheading to match voice search queries"
  ],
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