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

    const { content, title, metaDescription, keywords } = await req.json();

    // Get user's saved posts for internal linking context
    const savedPosts = await base44.asServiceRole.entities.SavedBlogPost.filter(
      { created_by: user.email },
      '-created_date',
      10
    );

    const existingContent = savedPosts.map(p => p.title).join(', ');

    const prompt = `Perform a comprehensive on-page SEO audit for this blog content:

TITLE: "${title}"
META DESCRIPTION: "${metaDescription || 'None provided'}"
TARGET KEYWORDS: ${keywords.join(', ') || 'None specified'}
CONTENT: ${content.substring(0, 2500)}...

EXISTING CONTENT LIBRARY: ${existingContent || 'No previous content'}

Analyze:

1. **Internal Linking** (status: good/warning/poor):
   - Are there opportunities to link to existing content?
   - Is the internal link structure logical?
   - Provide specific suggestions for anchor text and link targets

2. **External Linking** (status: good/warning/poor):
   - Are there quality external sources referenced?
   - Should authoritative external links be added?
   - Are links opening in new tabs where appropriate?

3. **Image Alt Text** (status: good/warning/poor):
   - Note if images are present and assess alt text usage
   - Provide suggestions for descriptive, keyword-rich alt text

4. **Schema Markup Recommendations**:
   - What schema types would benefit this content? (Article, FAQ, HowTo, etc.)
   - Provide specific implementation guidance

5. **Overall SEO Score** (0-100): Comprehensive assessment

Return as JSON:
{
  "overall_score": 75,
  "internal_linking": {
    "status": "warning",
    "summary": "Brief assessment",
    "suggestions": ["suggestion1", "suggestion2"]
  },
  "external_linking": {
    "status": "good",
    "summary": "Brief assessment",
    "suggestions": ["suggestion1"]
  },
  "image_alt": {
    "status": "warning",
    "summary": "Brief assessment",
    "suggestions": ["suggestion1", "suggestion2"]
  },
  "schema": {
    "summary": "Brief assessment",
    "recommendations": [
      {
        "type": "Article",
        "description": "Why and how to implement"
      }
    ]
  }
}`;

    const message = await anthropic.messages.create({
      model: "claude-3-5-sonnet-20241022",
      max_tokens: 2500,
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
    console.error('SEO audit error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});