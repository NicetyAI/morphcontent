import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { originalPrompt, headline, industry } = await req.json();

    if (!originalPrompt) {
      return Response.json({ error: 'Original prompt is required' }, { status: 400 });
    }

    const claudeApiKey = Deno.env.get('CLAUDE_API_KEY');
    if (!claudeApiKey) {
      return Response.json({ error: 'Claude API key not configured' }, { status: 500 });
    }

    const prompt = `You are an expert creative director. Generate 4 creative variations of this image concept:

ORIGINAL CONCEPT: ${originalPrompt}
${headline ? `HEADLINE: ${headline}` : ''}
${industry ? `INDUSTRY: ${industry}` : ''}

Create 4 distinct variations that:
1. Maintain the core message but explore different visual approaches
2. Use different styles (e.g., photorealistic, illustration, minimalist, bold)
3. Vary composition, mood, and color schemes
4. Each should be equally compelling but visually distinct

Return ONLY a JSON array with this structure:
[
  {
    "title": "Variation name (e.g., Bold & Colorful)",
    "prompt": "Detailed image generation prompt",
    "style_notes": "Brief explanation of the approach"
  }
]`;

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
        error: result.error?.message || 'Failed to suggest variations',
        details: result
      }, { status: response.status });
    }

    const content = result.content?.[0]?.text;
    if (!content) {
      return Response.json({ error: 'No content in response' }, { status: 500 });
    }

    let variations;
    try {
      const jsonMatch = content.match(/\[[\s\S]*\]/);
      if (jsonMatch) {
        variations = JSON.parse(jsonMatch[0]);
      } else {
        variations = JSON.parse(content);
      }
    } catch (e) {
      return Response.json({ 
        error: 'Failed to parse variations',
        rawContent: content
      }, { status: 500 });
    }

    return Response.json({
      success: true,
      variations
    });

  } catch (error) {
    console.error('Variation suggestion error:', error);
    return Response.json({ 
      error: error.message || 'Internal server error'
    }, { status: 500 });
  }
});