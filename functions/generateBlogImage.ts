import { createClientFromRequest } from 'npm:@base44/sdk@0.8.4';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { prompt, aspectRatio = '16:9' } = await req.json();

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
    
    // Handle case where taskId might be in nested data
    if (!taskId && taskData.data) {
      taskId = taskData.data.taskId || taskData.data.recordId;
    }

    if (!taskId) {
      throw new Error(`No task ID returned from API. Response: ${JSON.stringify(taskData)}`);
    }

    // Poll for the result (max 60 seconds)
    let attempts = 0;
    const maxAttempts = 30;
    
    while (attempts < maxAttempts) {
      await new Promise(resolve => setTimeout(resolve, 2000)); // Wait 2 seconds between polls
      
      const statusResponse = await fetch(`https://api.kie.ai/api/v1/jobs/getTask/${taskId}`, {
        headers: {
          'Authorization': `Bearer ${Deno.env.get("KIE_AI_IMAGE_API")}`
        }
      });

      if (statusResponse.ok) {
        const statusData = await statusResponse.json();
        console.log(`Poll ${attempts}: Status response:`, JSON.stringify(statusData));
        
        const status = statusData.data?.status || statusData.status;
        
        if (status === 'completed' || status === 'success' || status === 'COMPLETED' || status === 'SUCCESS') {
          const imageUrl = statusData.data?.output?.url || 
                          statusData.data?.output || 
                          statusData.data?.imageUrl ||
                          statusData.data?.result?.url ||
                          statusData.output?.url || 
                          statusData.output ||
                          statusData.imageUrl;
          if (imageUrl) {
            return Response.json({ url: imageUrl });
          }
        } else if (status === 'failed' || status === 'error' || status === 'FAILED' || status === 'ERROR') {
          throw new Error(`Image generation failed: ${JSON.stringify(statusData)}`);
        }
      }
      
      attempts++;
    }

    throw new Error('Image generation timed out');
  } catch (error) {
    console.error('Image generation error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});