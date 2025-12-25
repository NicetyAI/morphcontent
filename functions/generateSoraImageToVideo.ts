import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { image_url, aspect_ratio = 'portrait', n_frames = '10', size = 'standard', remove_watermark = true } = await req.json();

    if (!image_url) {
      return Response.json({ error: 'Image URL is required' }, { status: 400 });
    }

    const kieApiKey = Deno.env.get('KIE_AI_IMAGE_API');
    if (!kieApiKey) {
      return Response.json({ error: 'KIE API key not configured' }, { status: 500 });
    }

    // Create task with KIE API
    const response = await fetch('https://api.kie.ai/api/v1/jobs/createTask', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${kieApiKey}`
      },
      body: JSON.stringify({
        model: 'sora-2-pro-image-to-video',
        input: {
          image_url,
          aspect_ratio,
          n_frames,
          size,
          remove_watermark
        }
      })
    });

    const result = await response.json();

    if (result.code !== 200) {
      return Response.json({ 
        error: result.message || 'Failed to create video generation task',
        details: result
      }, { status: 400 });
    }

    // Save to database
    const videoRecord = await base44.asServiceRole.entities.GeneratedVideo.create({
      task_id: result.data.taskId,
      model: 'sora-2-pro-image',
      prompt: `Image to video: ${image_url}`,
      generation_type: 'IMAGE_2_VIDEO',
      aspect_ratio,
      status: 'pending',
      settings: {
        image_url,
        n_frames,
        size,
        remove_watermark
      }
    });

    return Response.json({
      success: true,
      taskId: result.data.taskId,
      videoId: videoRecord.id,
      status: 'pending'
    });

  } catch (error) {
    console.error('Sora image-to-video generation error:', error);
    return Response.json({ 
      error: error.message || 'Internal server error',
      details: error.toString()
    }, { status: 500 });
  }
});