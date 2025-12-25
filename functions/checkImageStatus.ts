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

    // Check status with KIE API
    const statusResponse = await fetch(`https://api.kie.ai/api/v1/jobs/queryTask?taskId=${mediaImage.task_id}`, {
      headers: {
        'Authorization': `Bearer ${Deno.env.get("KIE_AI_IMAGE_API")}`
      }
    });

    console.log('Status check response status:', statusResponse.status);

    if (!statusResponse.ok) {
      const errorText = await statusResponse.text();
      console.error('KIE API error:', errorText);
      
      // Mark as failed if the API returns an error
      await base44.asServiceRole.entities.MediaImage.update(mediaImage.id, {
        status: 'failed',
        error_message: `API error: ${errorText}`
      });
      
      return Response.json({ 
        status: 'failed',
        error_message: `Failed to check image status: ${errorText}`
      });
    }

    const statusData = await statusResponse.json();
    console.log('KIE Status Response:', JSON.stringify(statusData, null, 2));
    
    // Handle the response structure: {code, message, data: {status, images}}
    const status = statusData.data?.status || statusData.status;
    
    console.log('Extracted status:', status);
    
    if (status === 'completed' || status === 'success' || status === 'COMPLETED' || status === 'SUCCESS') {
      // KIE API returns images array in data.output
      const imageUrl = statusData.data?.output?.[0] || 
                      statusData.data?.images?.[0] || 
                      statusData.data?.output?.url || 
                      statusData.data?.output || 
                      statusData.data?.imageUrl ||
                      statusData.data?.result?.[0] ||
                      statusData.data?.result?.url ||
                      statusData.data?.url ||
                      statusData.images?.[0] ||
                      statusData.output?.[0] ||
                      statusData.output?.url || 
                      statusData.output ||
                      statusData.imageUrl ||
                      statusData.result?.[0] ||
                      statusData.url;
      
      console.log('Full KIE response data:', JSON.stringify(statusData.data, null, 2));
      console.log('Found image URL:', imageUrl);
      
      if (imageUrl) {
        // Update the media image record
        await base44.asServiceRole.entities.MediaImage.update(mediaImage.id, {
          status: 'completed',
          image_url: imageUrl
        });
        
        return Response.json({ 
          status: 'completed',
          image_url: imageUrl
        });
      } else {
        // Mark as failed if no URL found despite success status
        console.error('No image URL found in completed response:', statusData);
        await base44.asServiceRole.entities.MediaImage.update(mediaImage.id, {
          status: 'failed',
          error_message: 'Image generation completed but no URL was returned'
        });
        
        return Response.json({ 
          status: 'failed',
          error_message: 'No image URL in response'
        });
      }
    } else if (status === 'failed' || status === 'error' || status === 'FAILED' || status === 'ERROR') {
      const errorMsg = statusData.data?.error || statusData.data?.message || statusData.message || 'Image generation failed';
      
      await base44.asServiceRole.entities.MediaImage.update(mediaImage.id, {
        status: 'failed',
        error_message: errorMsg
      });
      
      return Response.json({ 
        status: 'failed',
        error_message: errorMsg
      });
    }

    // Still pending - log the full response to help debug
    console.log('Still pending. Current status:', status);
    return Response.json({ 
      status: 'pending'
    });
  } catch (error) {
    console.error('Check image status error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});