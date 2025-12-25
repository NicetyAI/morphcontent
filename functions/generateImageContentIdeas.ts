import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { industry, platforms, creativeType } = await req.json();

    if (!industry) {
      return Response.json({ error: 'Industry is required' }, { status: 400 });
    }

    const claudeApiKey = Deno.env.get('CLAUDE_API_KEY');
    if (!claudeApiKey) {
      return Response.json({ error: 'Claude API key not configured' }, { status: 500 });
    }

    const prompt = `Generate 5 creative ad image concepts for the following:

Industry: ${industry}
Platforms: ${platforms?.join(', ') || 'Social Media'}
Creative Type: ${creativeType || 'Social Media Ad'}

For each idea, provide:
1. Concept Title (catchy, attention-grabbing)
2. Headline (max 8 words)
3. Visual Description (what should be in the image)
4. Color Mood (suggested color scheme)
5. CTA Suggestion (call-to-action)

Return ONLY a JSON array with this structure:
[
  {
    "title": "Concept title",
    "headline": "Short punchy headline",
    "visual_description": "Detailed description of what the image should show",
    "color_mood": "Color scheme suggestion (e.g., Warm sunset tones, Bold neons, Minimal whites)",
    "cta": "Shop Now / Learn More / etc"
  }
]

Make the ideas trendy, platform-optimized, and conversion-focused.`;

    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': claudeApiKey,
        'anthropic-version': '2023-06-01'
      },
      body: JSON.stringify({
        model: 'claude-sonnet-4-5-20250929',
        max_tokens: 2000,
        messages: [{
          role: 'user',
          content: prompt
        }]
      })
    });

    const result = await response.json();

    if (!response.ok) {
      return Response.json({ 
        error: result.error?.message || 'Failed to generate ideas',
        details: result
      }, { status: response.status });
    }

    const content = result.content?.[0]?.text;
    if (!content) {
      return Response.json({ error: 'No content in response' }, { status: 500 });
    }

    let ideas;
    try {
      const jsonMatch = content.match(/\[[\s\S]*\]/);
      if (jsonMatch) {
        ideas = JSON.parse(jsonMatch[0]);
      } else {
        ideas = JSON.parse(content);
      }
    } catch (e) {
      return Response.json({ 
        error: 'Failed to parse ideas',
        rawContent: content
      }, { status: 500 });
    }

    return Response.json({
      success: true,
      ideas
    });

  } catch (error) {
    console.error('Image content ideas error:', error);
    return Response.json({ 
      error: error.message || 'Internal server error'
    }, { status: 500 });
  }
});