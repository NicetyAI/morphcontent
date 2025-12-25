import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    
    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { headline, description, platform, industry, objective, mode = 'generate' } = await req.json();

    if (!headline && mode === 'generate') {
      return Response.json({ error: 'Headline is required for generation' }, { status: 400 });
    }

    const CLAUDE_API_KEY = Deno.env.get('CLAUDE_API_KEY');
    if (!CLAUDE_API_KEY) {
      return Response.json({ error: 'Claude API key not configured' }, { status: 500 });
    }

    let prompt = '';

    if (mode === 'generate') {
      prompt = `You are an expert ad copywriter. Generate 5 creative variations of ad copy.

Original Headline: ${headline}
${description ? `Original Description: ${description}` : ''}
${platform ? `Platform: ${platform}` : ''}
${industry ? `Industry: ${industry}` : ''}
${objective ? `Objective: ${objective}` : ''}

Generate 5 compelling variations with:
- Catchy headlines (max 60 characters)
- Engaging descriptions (max 150 characters)
- Each variation should have a unique angle

Return JSON in this exact format:
{
  "variations": [
    {
      "headline": "headline text",
      "description": "description text",
      "angle": "what makes this variation unique"
    }
  ]
}`;
    } else if (mode === 'optimize') {
      prompt = `You are an expert ad copywriter. Optimize this ad copy for ${platform}.

Current Headline: ${headline}
Current Description: ${description || 'None'}
Industry: ${industry || 'General'}

Platform-specific optimization for ${platform}:
- Adjust tone and style for ${platform} audience
- Use appropriate emoji and formatting
- Optimize character count for platform
- Include relevant hashtags if appropriate

Return JSON in this exact format:
{
  "optimized": {
    "headline": "optimized headline",
    "description": "optimized description",
    "changes": "explanation of changes made"
  }
}`;
    } else if (mode === 'cta') {
      prompt = `You are an expert ad copywriter. Generate 8 compelling CTAs for this campaign.

Objective: ${objective || 'General engagement'}
Industry: ${industry || 'General'}
Platform: ${platform || 'Multi-platform'}

Generate 8 diverse, action-oriented CTAs that drive ${objective || 'engagement'}.
Make them specific, urgent, and benefit-focused.

Return JSON in this exact format:
{
  "ctas": [
    "CTA text 1",
    "CTA text 2",
    "CTA text 3"
  ]
}`;
    }

    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': CLAUDE_API_KEY,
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

    if (!response.ok) {
      const error = await response.json();
      return Response.json({ error: 'Claude API error', details: error }, { status: response.status });
    }

    const data = await response.json();
    const textContent = data.content[0].text;
    
    const jsonMatch = textContent.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      return Response.json({ error: 'Invalid response format from AI' }, { status: 500 });
    }

    const result = JSON.parse(jsonMatch[0]);
    
    return Response.json({ success: true, result });

  } catch (error) {
    console.error('Error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});