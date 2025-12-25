import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { taskId } = await req.json();

    if (!taskId) {
      return Response.json({ error: 'taskId is required' }, { status: 400 });
    }

    // Get KIE API key
    const kieApiKey = Deno.env.get('KIE_AI_IMAGE_API');
    if (!kieApiKey) {
      return Response.json({ error: 'KIE API key not configured' }, { status: 500 });
    }

    // Call KIE API to check status
    const response = await fetch(`https://api.kie.ai/api/v1/veo/fetch/${taskId}`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${kieApiKey}`
      }
    });

    const result = await response.json();

    if (!response.ok) {
      console.error('KIE API error:', result);
      return Response.json({
        error: result.msg || 'Failed to check video status',
        details: result
      }, { status: response.status || 500 });
    }

    // Parse the response based on KIE API documentation
    const data = result.data || result;
    
    return Response.json({
      taskId,
      status: data.status || 'processing',
      videoUrl: data.videoUrl || data.video_url,
      progress: data.progress,
      error: data.error,
      completedAt: data.completedAt || data.completed_at,
      details: data
    });

  } catch (error) {
    console.error('Error checking video status:', error);
    return Response.json(
      { error: error.message || 'Failed to check video status' },
      { status: 500 }
    );
  }
});