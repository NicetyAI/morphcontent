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

    // Call KIE API to generate image using Nano Banana Pro model
    const generatePromises = [];
    for (let i = 0; i < numImages; i++) {
      generatePromises.push(
        fetch('https://api.kie.ai/api/v1/jobs/createTask', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${KIE_API_KEY}`
          },
          body: JSON.stringify({
            model: 'nano-banana-pro',
            input: {
              prompt: fullPrompt,
              aspect_ratio: aspectRatio,
              resolution: '1K',
              output_format: 'png'
            }
          })
        }).then(res => res.json())
      );
    }
    
    const responses = await Promise.all(generatePromises);

    // Create MediaImage records for tracking
    const imageRecords = [];
    for (const responseData of responses) {
      if (responseData.code !== 200) {
        console.error('KIE API error:', responseData);
        continue;
      }
      
      const taskId = responseData.data?.taskId;
      if (!taskId) continue;
      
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
    
    if (imageRecords.length === 0) {
      return Response.json({ 
        error: 'Failed to generate any images',
        details: responses
      }, { status: 500 });
    }
    
    return Response.json({ 
      success: true,
      status: 'pending',
      imageRecords: imageRecords
    });

  } catch (error) {
    console.error('Error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});