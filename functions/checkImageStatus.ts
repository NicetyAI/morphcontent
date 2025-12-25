import { createClientFromRequest } from 'npm:@base44/sdk@0.8.4';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { mediaImageId } = await req.json();

    // Get the media image record
    const mediaImages = await base44.asServiceRole.entities.MediaImage.filter({ id: mediaImageId });
    const mediaImage = mediaImages[0];

    if (!mediaImage) {
      return Response.json({ error: 'Media image not found' }, { status: 404 });
    }

    // If already completed or failed, return current status
    if (mediaImage.status === 'completed' || mediaImage.status === 'failed') {
      return Response.json({ 
        status: mediaImage.status,
        image_url: mediaImage.image_url,
        error_message: mediaImage.error_message
      });
    }

    // Check status with KIE API using correct endpoint
    console.log('Checking task ID:', mediaImage.task_id);
    const statusResponse = await fetch(`https://api.kie.ai/api/v1/jobs/recordInfo?taskId=${mediaImage.task_id}`, {
      headers: {
        'Authorization': `Bearer ${Deno.env.get("KIE_AI_IMAGE_API")}`
      }
    });

    if (!statusResponse.ok) {
      const errorText = await statusResponse.text();
      console.error('KIE API error response:', errorText);
      console.error('KIE API status code:', statusResponse.status);
      
      // Don't immediately mark as failed - just log and return pending for retry
      return Response.json({ 
        status: 'pending',
        error_message: `API returned ${statusResponse.status}, will retry`
      });
    }

    const statusData = await statusResponse.json();
    console.log('KIE recordInfo Response:', JSON.stringify(statusData, null, 2));
    
    const state = statusData.data?.state;
    console.log('Task state:', state);
    
    if (state === 'success') {
      // Parse resultJson string to get the actual result URLs
      let imageUrl = null;
      
      console.log('Raw resultJson:', statusData.data?.resultJson);
      console.log('resultJson type:', typeof statusData.data?.resultJson);
      
      if (statusData.data?.resultJson && statusData.data.resultJson !== '') {
        try {
          const resultData = JSON.parse(statusData.data.resultJson);
          console.log('Parsed resultJson:', JSON.stringify(resultData, null, 2));
          imageUrl = resultData.resultUrls?.[0] || resultData.result?.[0] || resultData.url;
        } catch (e) {
          console.error('Failed to parse resultJson:', e);
          console.error('resultJson value was:', statusData.data.resultJson);
        }
      }
      
      console.log('Final extracted image URL:', imageUrl);
      
      if (imageUrl) {
        await base44.asServiceRole.entities.MediaImage.update(mediaImage.id, {
          status: 'completed',
          image_url: imageUrl
        });
        
        return Response.json({ 
          status: 'completed',
          image_url: imageUrl
        });
      } else {
        // Log the full response for debugging
        console.error('SUCCESS state but no URL found. Full response:', JSON.stringify(statusData, null, 2));
        
        await base44.asServiceRole.entities.MediaImage.update(mediaImage.id, {
          status: 'failed',
          error_message: `Image generation completed but no URL found. resultJson: ${statusData.data?.resultJson || 'empty'}`
        });
        
        return Response.json({ 
          status: 'failed',
          error_message: 'No image URL in response'
        });
      }
    } else if (state === 'failed' || state === 'error') {
      const errorMsg = statusData.data?.failMsg || statusData.data?.message || 'Image generation failed';
      
      await base44.asServiceRole.entities.MediaImage.update(mediaImage.id, {
        status: 'failed',
        error_message: errorMsg
      });
      
      return Response.json({ 
        status: 'failed',
        error_message: errorMsg
      });
    }

    // Still pending
    console.log('Still pending. Current state:', state);
    return Response.json({ 
      status: 'pending'
    });
  } catch (error) {
    console.error('Check image status error:', error);
    console.error('Error stack:', error.stack);
    
    // Don't mark as failed on error - just return error and let it retry
    return Response.json({ 
      error: error.message,
      status: 'pending' // Return pending so it retries instead of marking failed
    }, { status: 200 });
  }
});