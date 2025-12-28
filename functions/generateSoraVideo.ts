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
      aspect_ratio = 'portrait', 
      n_frames = '10', 
      size = 'high', 
      remove_watermark = true,
      characterDescription,
      locationBackground
    } = await req.json();

    if (!prompt) {
      return Response.json({ error: 'Prompt is required' }, { status: 400 });
    }

    // Enhance prompt with character and location details
    let enhancedPrompt = prompt;
    if (characterDescription || locationBackground) {
      enhancedPrompt = `${prompt}${characterDescription ? ` Character: ${characterDescription}.` : ''}${locationBackground ? ` Location: ${locationBackground}.` : ''}`;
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
        model: 'sora-2-pro-text-to-video',
        input: {
          prompt: enhancedPrompt,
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
      model: 'sora-2-pro',
      prompt: enhancedPrompt,
      generation_type: 'TEXT_2_VIDEO',
      aspect_ratio,
      status: 'pending',
      settings: {
        n_frames,
        size,
        remove_watermark,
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
    console.error('Sora video generation error:', error);
    return Response.json({ 
      error: error.message || 'Internal server error',
      details: error.toString()
    }, { status: 500 });
  }
});