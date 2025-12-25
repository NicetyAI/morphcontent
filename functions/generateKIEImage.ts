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
      aspectRatio = '1:1',
      numImages = 1,
      headline,
      description,
      platform
    } = await req.json();

    if (!prompt && !description) {
      return Response.json({ error: 'Prompt or description is required' }, { status: 400 });
    }

    const KIE_API_KEY = Deno.env.get('KIE_AI_IMAGE_API');
    if (!KIE_API_KEY) {
      return Response.json({ error: 'KIE API key not configured' }, { status: 500 });
    }

    // Build comprehensive prompt
    const fullPrompt = headline 
      ? `${headline}. ${description || prompt}. Professional advertising image for ${platform || 'social media'}.`
      : description || prompt;

    // Call KIE API to generate image
    const response = await fetch('https://api.kie.ai/api/v1/jobs/text-to-image', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${KIE_API_KEY}`
      },
      body: JSON.stringify({
        prompt: fullPrompt,
        aspectRatio: aspectRatio,
        numImages: numImages
      })
    });

    if (!response.ok) {
      const error = await response.json();
      return Response.json({ 
        error: 'KIE API error', 
        details: error 
      }, { status: response.status });
    }

    const data = await response.json();
    
    // KIE API returns task IDs that need to be checked for status
    const taskIds = data.data?.taskIds || [];
    
    // Create MediaImage records for tracking
    const imageRecords = [];
    for (const taskId of taskIds) {
      const imageData = {
        prompt: fullPrompt,
        aspect_ratio: aspectRatio,
        task_id: taskId,
        status: 'pending',
        image_url: null,
        created_by: user.email
      };
      
      const record = await base44.asServiceRole.entities.MediaImage.create(imageData);
      imageRecords.push(record);
    }
    
    return Response.json({ 
      success: true, 
      taskIds: taskIds,
      status: 'pending',
      imageRecords: imageRecords
    });

  } catch (error) {
    console.error('Error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});