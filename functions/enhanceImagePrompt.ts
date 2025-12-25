import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { basePrompt, industry, platforms, creativeType } = await req.json();

    if (!basePrompt) {
      return Response.json({ error: 'Base prompt is required' }, { status: 400 });
    }

    const claudeApiKey = Deno.env.get('CLAUDE_API_KEY');
    if (!claudeApiKey) {
      return Response.json({ error: 'Claude API key not configured' }, { status: 500 });
    }

    const enhancementPrompt = `You are an expert at creating detailed, high-converting image generation prompts for advertising.

BASE IDEA: ${basePrompt}
INDUSTRY: ${industry || 'General'}
PLATFORMS: ${platforms?.join(', ') || 'Social Media'}
CREATIVE TYPE: ${creativeType || 'Ad Creative'}

Enhance this prompt by:
1. Adding specific visual details (lighting, composition, mood)
2. Including platform-optimized elements
3. Specifying style (photorealistic, illustration, modern, etc)
4. Adding color guidance and atmospheric details
5. Ensuring it's conversion-focused and attention-grabbing

Return ONLY the enhanced prompt text, no JSON wrapper or additional explanation.

Example transformation:
Input: "Running shoes ad"
Output: "Professional product photography of premium running shoes on a dynamic athletic track, dramatic side lighting creating shadows, vibrant colors with athletic energy, shallow depth of field focusing on shoe details, modern sporty aesthetic, high energy composition with motion blur suggesting speed, colors: electric blue and neon orange accents, 4K quality, commercial advertising style"

Now enhance: "${basePrompt}"`;

    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': claudeApiKey,
        'anthropic-version': '2023-06-01'
      },
      body: JSON.stringify({
        model: 'claude-sonnet-4-5-20250929',
        max_tokens: 500,
        messages: [{
          role: 'user',
          content: enhancementPrompt
        }]
      })
    });

    const result = await response.json();

    if (!response.ok) {
      return Response.json({ 
        error: result.error?.message || 'Failed to enhance prompt',
        details: result
      }, { status: response.status });
    }

    const enhancedPrompt = result.content?.[0]?.text?.trim();
    if (!enhancedPrompt) {
      return Response.json({ error: 'No enhanced prompt in response' }, { status: 500 });
    }

    return Response.json({
      success: true,
      enhanced_prompt: enhancedPrompt,
      original_prompt: basePrompt
    });

  } catch (error) {
    console.error('Prompt enhancement error:', error);
    return Response.json({ 
      error: error.message || 'Internal server error'
    }, { status: 500 });
  }
});