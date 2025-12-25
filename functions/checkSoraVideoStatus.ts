import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { taskId } = await req.json();

    if (!taskId) {
      return Response.json({ error: 'Task ID is required' }, { status: 400 });
    }

    const kieApiKey = Deno.env.get('KIE_AI_IMAGE_API');
    if (!kieApiKey) {
      return Response.json({ error: 'KIE API key not configured' }, { status: 500 });
    }

    // Check task status with KIE API
    const response = await fetch(`https://api.kie.ai/api/v1/jobs/task/${taskId}`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${kieApiKey}`
      }
    });

    const result = await response.json();

    if (result.code !== 200) {
      return Response.json({
        status: 'failed',
        error: result.message || 'Failed to check video status'
      });
    }

    const taskData = result.data;

    // Map KIE status to our status
    let status = 'pending';
    let videoUrl = null;
    let thumbnailUrl = null;
    let duration = null;

    if (taskData.status === 'COMPLETED' || taskData.status === 'SUCCESS') {
      status = 'completed';
      
      // Extract video URL from output
      if (taskData.output) {
        if (typeof taskData.output === 'string') {
          videoUrl = taskData.output;
        } else if (taskData.output.video_url) {
          videoUrl = taskData.output.video_url;
        } else if (taskData.output.videos && taskData.output.videos.length > 0) {
          videoUrl = taskData.output.videos[0];
        }
        
        // Extract thumbnail if available
        if (taskData.output.thumbnail_url) {
          thumbnailUrl = taskData.output.thumbnail_url;
        }
        
        // Extract duration if available
        if (taskData.output.duration) {
          duration = taskData.output.duration;
        }
      }
    } else if (taskData.status === 'FAILED' || taskData.status === 'ERROR') {
      status = 'failed';
    } else if (taskData.status === 'PROCESSING' || taskData.status === 'RUNNING') {
      status = 'processing';
    }

    return Response.json({
      status,
      videoUrl,
      thumbnailUrl,
      duration,
      progress: taskData.progress || null,
      error: taskData.error || null
    });

  } catch (error) {
    console.error('Check Sora video status error:', error);
    return Response.json({ 
      status: 'failed',
      error: error.message || 'Internal server error'
    }, { status: 500 });
  }
});