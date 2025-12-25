import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { imageUrl, stylePrompt } = await req.json();

    if (!imageUrl || !stylePrompt) {
      return Response.json({ error: 'Image URL and style prompt are required' }, { status: 400 });
    }

    const kieApiKey = Deno.env.get('KIE_AI_IMAGE_API');
    if (!kieApiKey) {
      return Response.json({ error: 'KIE API key not configured' }, { status: 500 });
    }

    const response = await fetch('https://api.kie.ai/api/v1/jobs/createTask', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${kieApiKey}`
      },
      body: JSON.stringify({
        model: 'flux-1.1-pro',
        input: {
          prompt: stylePrompt,
          image_prompt: imageUrl,
          prompt_upsampling: true,
          width: 1024,
          height: 1024
        }
      })
    });

    const result = await response.json();

    if (result.code !== 200) {
      return Response.json({ 
        error: result.message || 'Failed to apply style transfer',
        details: result
      }, { status: 400 });
    }

    return Response.json({
      success: true,
      taskId: result.data.taskId
    });

  } catch (error) {
    console.error('Style transfer error:', error);
    return Response.json({ 
      error: error.message || 'Internal server error'
    }, { status: 500 });
  }
});