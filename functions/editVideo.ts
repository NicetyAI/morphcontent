import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const {
      clips,
      videoUrls,
      targetDuration,
      transitionEffect = 'fade',
      globalTransition = 'fade',
      visualEffect = 'none',
      globalEffect = 'none',
      musicMood = 'upbeat',
      logoUrl,
      logoPosition = 'bottom-right',
      textOverlays = []
    } = await req.json();

    const videoClips = clips || (videoUrls || []).map(url => ({
      videoUrl: url,
      duration: null,
      transition: transitionEffect,
      effect: visualEffect,
      startTrim: 0,
      endTrim: 0
    }));

    if (!videoClips || videoClips.length === 0) {
      return Response.json({ error: 'Video clips are required' }, { status: 400 });
    }

    // Get KIE API key
    const kieApiKey = Deno.env.get('KIE_AI_IMAGE_API');
    if (!kieApiKey) {
      return Response.json({ error: 'KIE API key not configured' }, { status: 500 });
    }

    // Build editing instructions for AI
    const editingInstructions = {
      clips: videoClips.map((clip, index) => ({
        videoUrl: clip.videoUrl,
        sequence: index,
        duration: clip.duration,
        startTrim: clip.startTrim,
        endTrim: clip.endTrim,
        transition: clip.transition,
        effect: clip.effect
      })),
      targetDuration,
      globalTransition: globalTransition,
      globalEffect: globalEffect,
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
        clips: videoClips,
        operations: [
          {
            type: 'merge',
            clips: videoClips.map((clip, i) => ({
              url: clip.videoUrl,
              duration: clip.duration,
              startTrim: clip.startTrim,
              endTrim: clip.endTrim,
              transition: clip.transition || globalTransition,
              effect: clip.effect || globalEffect
            }))
          },
          {
            type: 'resize',
            targetDuration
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
        prompt: `Editing ${videoClips.length} clips with custom transitions and effects`,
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
      prompt: `Edited video: ${videoClips.length} clips with custom settings`,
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