import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { industry, platforms, headline, description } = await req.json();

    if (!industry) {
      return Response.json({ error: 'Industry is required' }, { status: 400 });
    }

    const claudeApiKey = Deno.env.get('CLAUDE_API_KEY');
    if (!claudeApiKey) {
      return Response.json({ error: 'Claude API key not configured' }, { status: 500 });
    }

    const prompt = `You are a brand strategy expert. Generate a comprehensive brand kit for the following:

Industry: ${industry}
Target Platforms: ${platforms?.join(', ') || 'General'}
${headline ? `Headline: ${headline}` : ''}
${description ? `Description: ${description}` : ''}

Create a professional brand kit with:
1. Color Palette (5 colors with hex codes: primary, secondary, accent, background, text)
2. Typography (primary font, secondary font, and why they pair well)
3. Brand Voice (tone, style, and 5 key brand keywords)
4. Visual Style (mood, aesthetic, and 5 design elements)

Return ONLY a JSON object with this structure:
{
  "color_palette": {
    "primary": "#HEX",
    "secondary": "#HEX",
    "accent": "#HEX",
    "background": "#HEX",
    "text": "#HEX",
    "rationale": "Why these colors work together"
  },
  "typography": {
    "primary_font": "Font Name",
    "secondary_font": "Font Name",
    "font_pairing": "Why these fonts pair well together"
  },
  "brand_voice": {
    "tone": "Professional/Friendly/Bold/etc",
    "style": "Description of communication style",
    "keywords": ["keyword1", "keyword2", "keyword3", "keyword4", "keyword5"]
  },
  "visual_style": {
    "mood": "Clean/Energetic/Elegant/etc",
    "aesthetic": "Modern Minimal/Bold Vibrant/etc",
    "design_elements": ["element1", "element2", "element3", "element4", "element5"]
  }
}`;

    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': claudeApiKey,
        'anthropic-version': '2023-06-01'
      },
      body: JSON.stringify({
        model: 'claude-3-5-sonnet-20241022',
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
        error: result.error?.message || 'Failed to generate brand kit',
        details: result
      }, { status: response.status });
    }

    const content = result.content?.[0]?.text;
    if (!content) {
      return Response.json({ error: 'No content in response' }, { status: 500 });
    }

    // Extract JSON from response
    let brandKit;
    try {
      const jsonMatch = content.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        brandKit = JSON.parse(jsonMatch[0]);
      } else {
        brandKit = JSON.parse(content);
      }
    } catch (e) {
      return Response.json({ 
        error: 'Failed to parse brand kit',
        rawContent: content
      }, { status: 500 });
    }

    return Response.json({
      success: true,
      brandKit
    });

  } catch (error) {
    console.error('Brand kit generation error:', error);
    return Response.json({ 
      error: error.message || 'Internal server error'
    }, { status: 500 });
  }
});