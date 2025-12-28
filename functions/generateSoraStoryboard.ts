import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { 
      shots, 
      n_frames = '15', 
      aspect_ratio = 'portrait', 
      image_urls = [],
      characterDescription,
      locationBackground
    } = await req.json();

    if (!shots || !Array.isArray(shots) || shots.length === 0) {
      return Response.json({ error: 'Shots array is required' }, { status: 400 });
    }

    // Enhance shots with character and location details
    const enhancedShots = shots.map(shot => {
      let enhancedScene = shot.Scene;
      if (characterDescription || locationBackground) {
        enhancedScene = `${shot.Scene}${characterDescription ? ` Character: ${characterDescription}.` : ''}${locationBackground ? ` Location: ${locationBackground}.` : ''}`;
      }
      return {
        ...shot,
        Scene: enhancedScene
      };
    });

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
        model: 'sora-2-pro-storyboard',
        input: {
          n_frames,
          image_urls: image_urls.length > 0 ? image_urls : undefined,
          aspect_ratio,
          shots: enhancedShots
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

    // Create prompt summary from shots
    const promptSummary = enhancedShots.map((shot, i) => 
      `Scene ${i + 1} (${shot.duration}s): ${shot.Scene.substring(0, 100)}...`
    ).join('\n');

    // Save to database
    const videoRecord = await base44.asServiceRole.entities.GeneratedVideo.create({
      task_id: result.data.taskId,
      model: 'sora-2-pro-storyboard',
      prompt: promptSummary,
      generation_type: 'STORYBOARD',
      aspect_ratio,
      status: 'pending',
      settings: {
        n_frames,
        shots: enhancedShots,
        image_urls,
        characterDescription,
        locationBackground
      }
    });

    return Response.json({
      success: true,
      taskId: result.data.taskId,
      videoId: videoRecord.id,
      status: 'pending'
    });

  } catch (error) {
    console.error('Sora storyboard generation error:', error);
    return Response.json({ 
      error: error.message || 'Internal server error',
      details: error.toString()
    }, { status: 500 });
  }
});