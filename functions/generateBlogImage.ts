import { createClientFromRequest } from 'npm:@base44/sdk@0.8.4';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { prompt, aspectRatio = '16:9', blogPostId = null } = await req.json();

    // Create the image generation task
    const response = await fetch('https://api.kie.ai/api/v1/jobs/createTask', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${Deno.env.get("KIE_AI_IMAGE_API")}`
      },
      body: JSON.stringify({
        model: 'nano-banana-pro',
        input: {
          prompt: prompt,
          aspect_ratio: aspectRatio,
          resolution: '2K',
          output_format: 'png'
        }
      })
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`KIE AI API error: ${error}`);
    }

    const taskData = await response.json();
    let taskId = taskData.data?.taskId || taskData.data?.id || taskData.id || taskData.task_id || taskData.taskId;
    
    if (!taskId && taskData.data) {
      taskId = taskData.data.taskId || taskData.data.recordId;
    }

    if (!taskId) {
      throw new Error(`No task ID returned from API. Response: ${JSON.stringify(taskData)}`);
    }

    // Save to MediaImage entity with pending status
    const mediaImage = await base44.asServiceRole.entities.MediaImage.create({
      prompt: prompt,
      aspect_ratio: aspectRatio,
      task_id: taskId,
      status: 'pending',
      blog_post_id: blogPostId
    });

    // Return immediately with task info
    return Response.json({ 
      taskId: taskId,
      mediaImageId: mediaImage.id,
      status: 'pending',
      message: 'Image generation started. Check Media Library for updates.'
    });
  } catch (error) {
    console.error('Image generation error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});