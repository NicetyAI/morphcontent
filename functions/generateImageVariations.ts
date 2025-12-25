import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { imageUrl, prompt, numberOfVariations = 4 } = await req.json();

    if (!imageUrl) {
      return Response.json({ error: 'Image URL is required' }, { status: 400 });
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
          prompt: prompt || 'Create variations of this image while maintaining the core subject and composition',
          image_prompt: imageUrl,
          num_outputs: Math.min(numberOfVariations, 4),
          width: 1024,
          height: 1024,
          prompt_upsampling: false
        }
      })
    });

    const result = await response.json();

    if (result.code !== 200) {
      return Response.json({ 
        error: result.message || 'Failed to generate variations',
        details: result
      }, { status: 400 });
    }

    return Response.json({
      success: true,
      taskId: result.data.taskId
    });

  } catch (error) {
    console.error('Image variation error:', error);
    return Response.json({ 
      error: error.message || 'Internal server error'
    }, { status: 500 });
  }
});