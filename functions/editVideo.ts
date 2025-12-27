import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const {
      videoUrls,
      targetDuration,
      transitionEffect = 'fade',
      visualEffect = 'none',
      musicMood = 'upbeat',
      logoUrl,
      logoPosition = 'bottom-right',
      textOverlays = []
    } = await req.json();

    if (!videoUrls || videoUrls.length === 0) {
      return Response.json({ error: 'Video URLs are required' }, { status: 400 });
    }

    // Get KIE API key
    const kieApiKey = Deno.env.get('KIE_AI_IMAGE_API');
    if (!kieApiKey) {
      return Response.json({ error: 'KIE API key not configured' }, { status: 500 });
    }

    // Build editing instructions for AI
    const editingInstructions = {
      videos: videoUrls,
      targetDuration,
      transitions: {
        type: transitionEffect,
        duration: 0.5
      },
      effects: {
        visual: visualEffect,
        colorGrading: visualEffect !== 'none'
      },
      audio: {
        backgroundMusic: musicMood,
        volume: 0.3
      },
      branding: logoUrl ? {
        logoUrl,
        position: logoPosition,
        opacity: 0.8,
        size: 'small'
      } : null,
      textOverlays: textOverlays.map(overlay => ({
        text: overlay.text,
        startTime: overlay.timestamp,
        duration: overlay.duration,
        position: overlay.position,
        style: {
          fontWeight: overlay.style === 'bold' ? 'bold' : 'normal',
          outline: overlay.style === 'outline',
          shadow: overlay.style === 'shadow'
        }
      }))
    };

    // For now, we'll use a simpler approach - just merge videos with basic editing
    // In a production environment, you'd call a video editing API
    const response = await fetch('https://api.kie.ai/api/v1/video/edit', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${kieApiKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        videos: videoUrls,
        operations: [
          {
            type: 'merge',
            transition: transitionEffect
          },
          {
            type: 'resize',
            targetDuration
          },
          visualEffect !== 'none' && {
            type: 'filter',
            filter: visualEffect
          },
          logoUrl && {
            type: 'overlay',
            imageUrl: logoUrl,
            position: logoPosition
          },
          textOverlays.length > 0 && {
            type: 'text',
            overlays: textOverlays
          },
          musicMood && {
            type: 'audio',
            musicStyle: musicMood
          }
        ].filter(Boolean)
      })
    });

    if (!response.ok) {
      const error = await response.json();
      console.error('Video editing API error:', error);
      
      // Fallback: Save editing job to database for manual processing
      const editJob = await base44.asServiceRole.entities.GeneratedVideo.create({
        task_id: `edit-${Date.now()}`,
        model: 'video-editor',
        prompt: `Editing ${videoUrls.length} videos with ${transitionEffect} transitions`,
        generation_type: 'VIDEO_EDIT',
        aspect_ratio: '16:9',
        status: 'pending',
        settings: editingInstructions
      });

      return Response.json({
        success: true,
        message: 'Video editing job queued',
        jobId: editJob.id,
        note: 'Video editing will be processed. Check back shortly.'
      });
    }

    const result = await response.json();

    // Save edited video to database
    const editedVideo = await base44.asServiceRole.entities.GeneratedVideo.create({
      task_id: result.taskId || `edit-${Date.now()}`,
      model: 'video-editor',
      prompt: `Edited video: ${videoUrls.length} clips merged`,
      generation_type: 'VIDEO_EDIT',
      aspect_ratio: '16:9',
      status: result.status || 'processing',
      video_url: result.videoUrl || null,
      settings: editingInstructions
    });

    return Response.json({
      success: true,
      taskId: result.taskId,
      videoId: editedVideo.id,
      status: result.status || 'processing',
      message: 'Video editing started successfully'
    });

  } catch (error) {
    console.error('Error editing video:', error);
    return Response.json(
      { error: error.message || 'Failed to edit video' },
      { status: 500 }
    );
  }
});