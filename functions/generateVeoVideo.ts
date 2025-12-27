import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const {
      prompt,
      imageUrls = [],
      model = 'veo3_fast',
      aspectRatio = '16:9',
      generationType,
      seeds,
      watermark,
      enableTranslation = true
    } = await req.json();

    if (!prompt) {
      return Response.json({ error: 'Prompt is required' }, { status: 400 });
    }

    // Get KIE API key
    const kieApiKey = Deno.env.get('KIE_AI_IMAGE_API');
    if (!kieApiKey) {
      return Response.json({ error: 'KIE API key not configured' }, { status: 500 });
    }

    // Determine generation type if not specified
    let finalGenerationType = generationType;
    if (!finalGenerationType) {
      if (imageUrls.length === 0) {
        finalGenerationType = 'TEXT_2_VIDEO';
      } else if (imageUrls.length <= 2) {
        finalGenerationType = 'FIRST_AND_LAST_FRAMES_2_VIDEO';
      } else {
        finalGenerationType = 'REFERENCE_2_VIDEO';
      }
    }

    // Validate REFERENCE_2_VIDEO constraints
    if (finalGenerationType === 'REFERENCE_2_VIDEO') {
      if (model !== 'veo3_fast') {
        return Response.json({ 
          error: 'REFERENCE_2_VIDEO only supports veo3_fast model' 
        }, { status: 400 });
      }
      if (aspectRatio !== '16:9') {
        return Response.json({ 
          error: 'REFERENCE_2_VIDEO only supports 16:9 aspect ratio' 
        }, { status: 400 });
      }
      if (imageUrls.length < 1 || imageUrls.length > 3) {
        return Response.json({ 
          error: 'REFERENCE_2_VIDEO requires 1-3 images' 
        }, { status: 400 });
      }
    }

    // Build request payload
    const payload = {
      prompt,
      model,
      aspectRatio,
      generationType: finalGenerationType,
      enableTranslation,
      durationSeconds: 15 // Default duration for Veo
    };

    if (imageUrls.length > 0) {
      payload.imageUrls = imageUrls;
    }

    if (seeds) {
      payload.seeds = seeds;
    }

    if (watermark) {
      payload.watermark = watermark;
    }

    // Call KIE API
    const response = await fetch('https://api.kie.ai/api/v1/veo/generate', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${kieApiKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(payload)
    });

    const result = await response.json();

    if (!response.ok || result.code !== 200) {
      console.error('KIE API error:', result);
      return Response.json({
        error: result.msg || 'Video generation failed',
        details: result
      }, { status: response.status || 500 });
    }

    // Extract task ID from response
    const taskId = result.data?.taskId || result.data?.task_id || result.taskId;
    
    if (!taskId) {
      console.error('No task ID in response:', result);
      return Response.json({
        error: 'No task ID returned from video generation',
        details: result
      }, { status: 500 });
    }

    // Save to database
    const videoRecord = await base44.asServiceRole.entities.GeneratedVideo.create({
      task_id: taskId,
      model,
      prompt,
      generation_type: finalGenerationType,
      aspect_ratio: aspectRatio,
      status: 'processing'
    });

    return Response.json({
      success: true,
      taskId: taskId,
      task_id: taskId,
      status: 'processing',
      model,
      aspectRatio,
      generationType: finalGenerationType,
      videoId: videoRecord.id
    });

  } catch (error) {
    console.error('Error generating video:', error);
    return Response.json(
      { error: error.message || 'Failed to generate video' },
      { status: 500 }
    );
  }
});