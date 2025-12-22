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

    const { content, revisionType } = await req.json();

    let prompt = '';
    
    if (revisionType === 'readability') {
      prompt = `Analyze the readability of the following content and provide:
1. A readability score (0-100) where 100 is most readable
2. A brief assessment of the reading level
3. 3-5 specific suggestions to improve readability

Content:
"""
${content}
"""

Return as JSON: {
  "score": 85,
  "assessment": "Easy to read, suitable for general audience",
  "suggestions": ["suggestion 1", "suggestion 2", ...]
}`;
    } else if (revisionType === 'plagiarism') {
      prompt = `Check if this content appears to be original or potentially plagiarized. Consider common phrases vs truly unique content. Provide:
1. An originality score (0-100) where 100 is completely original
2. A message about the originality

Content:
"""
${content}
"""

Return as JSON: {
  "score": 95,
  "message": "Content appears to be highly original with unique perspectives."
}`;
    } else if (revisionType === 'improvements') {
      prompt = `Analyze this content and provide 5-7 specific improvement suggestions across different categories (structure, clarity, engagement, examples, tone, etc.).

Content:
"""
${content}
"""

Return as JSON: {
  "suggestions": [
    {"category": "Structure", "suggestion": "Add a clearer topic sentence..."},
    {"category": "Engagement", "suggestion": "Include a relevant example..."},
    ...
  ]
}`;
    } else if (revisionType === 'seo') {
      prompt = `Analyze this content for SEO optimization. Provide:
1. An SEO score (0-100)
2. 3-5 key terms/keywords found in the content
3. 4-6 recommendations for SEO improvement

Content:
"""
${content}
"""

Return as JSON: {
  "score": 75,
  "keywords": ["keyword1", "keyword2", ...],
  "recommendations": ["Add more relevant keywords naturally", "Include internal links", ...]
}`;
    }

    const message = await anthropic.messages.create({
      model: "claude-3-5-sonnet-20241022",
      max_tokens: 2000,
      messages: [
        {
          role: "user",
          content: prompt
        }
      ]
    });

    const responseContent = message.content[0].text;
    
    // Parse JSON from response
    const jsonMatch = responseContent.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      const parsed = JSON.parse(jsonMatch[0]);
      return Response.json(parsed);
    }

    return Response.json({ error: 'Failed to parse response' }, { status: 500 });
  } catch (error) {
    console.error('Content revision error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});