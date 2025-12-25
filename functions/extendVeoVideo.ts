import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const {
      taskId,
      prompt,
      seeds,
      watermark
    } = await req.json();

    if (!taskId || !prompt) {
      return Response.json({ 
        error: 'taskId and prompt are required' 
      }, { status: 400 });
    }

    // Get KIE API key
    const kieApiKey = Deno.env.get('KIE_AI_IMAGE_API');
    if (!kieApiKey) {
      return Response.json({ error: 'KIE API key not configured' }, { status: 500 });
    }

    // Build request payload
    const payload = {
      taskId,
      prompt
    };

    if (seeds) {
      payload.seeds = seeds;
    }

    if (watermark) {
      payload.watermark = watermark;
    }

    // Call KIE API extend endpoint
    const response = await fetch('https://api.kie.ai/api/v1/veo/extend', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${kieApiKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(payload)
    });

    const result = await response.json();

    if (!response.ok || result.code !== 200) {
      console.error('KIE API extend error:', result);
      return Response.json({
        error: result.msg || 'Video extension failed',
        details: result
      }, { status: response.status || 500 });
    }

    return Response.json({
      taskId: result.data.taskId,
      originalTaskId: taskId,
      status: 'processing',
      type: 'extension'
    });

  } catch (error) {
    console.error('Error extending video:', error);
    return Response.json(
      { error: error.message || 'Failed to extend video' },
      { status: 500 }
    );
  }
});