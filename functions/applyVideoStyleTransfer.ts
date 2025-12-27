import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    
    const user = await base44.auth.me();
    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const {
      video_url,
      video_id,
      style_reference_url,
      style_prompt,
      intensity = 0.7,
      blend_mode = 'medium'
    } = await req.json();

    if (!video_url && !video_id) {
      return Response.json(
        { error: 'video_url or video_id is required' },
        { status: 400 }
      );
    }

    if (!style_prompt && !style_reference_url) {
      return Response.json(
        { error: 'style_prompt or style_reference_url is required' },
        { status: 400 }
      );
    }

    // Build the enhanced prompt for style transfer
    let enhancedPrompt = '';
    
    if (style_prompt) {
      enhancedPrompt = `Apply ${style_prompt} to this video. `;
    } else {
      enhancedPrompt = 'Transform this video to match the artistic style of the reference image. ';
    }

    // Add intensity instructions
    const intensityInstructions = {
      light: 'Subtle style application, preserve most original details',
      medium: 'Balanced style application, blend original and style',
      strong: 'Strong style application, prioritize artistic style'
    };

    enhancedPrompt += intensityInstructions[blend_mode] || intensityInstructions.medium;
    enhancedPrompt += `. Style intensity: ${Math.round(intensity * 100)}%`;

    // Get KIE AI API key
    const apiKey = Deno.env.get('KIE_AI_IMAGE_API');
    if (!apiKey) {
      return Response.json(
        { error: 'KIE_AI_IMAGE_API key not configured' },
        { status: 500 }
      );
    }

    // Call KIE AI API for video style transfer
    // Note: This is a placeholder - you'll need to implement the actual API call
    // based on KIE AI's video style transfer endpoint
    const styleTransferResponse = await fetch('https://api.kie.ai/v1/video/style-transfer', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        video_url: video_url,
        style_prompt: enhancedPrompt,
        style_reference: style_reference_url,
        intensity: intensity,
        blend_mode: blend_mode
      })
    });

    if (!styleTransferResponse.ok) {
      const errorData = await styleTransferResponse.json();
      return Response.json(
        { 
          success: false, 
          error: errorData.error || 'Style transfer request failed' 
        },
        { status: styleTransferResponse.status }
      );
    }

    const result = await styleTransferResponse.json();

    // Create a record in GeneratedVideo entity to track the styled video
    const styledVideo = await base44.asServiceRole.entities.GeneratedVideo.create({
      task_id: result.task_id || `style-${Date.now()}`,
      model: 'style_transfer',
      prompt: enhancedPrompt,
      generation_type: 'VIDEO_STYLE_TRANSFER',
      aspect_ratio: '16:9',
      status: 'processing',
      settings: {
        original_video_url: video_url,
        original_video_id: video_id,
        style_reference_url: style_reference_url,
        intensity: intensity,
        blend_mode: blend_mode
      }
    });

    return Response.json({
      success: true,
      task_id: result.task_id,
      video_id: styledVideo.id,
      message: 'Style transfer queued successfully',
      estimated_time: '2-5 minutes'
    });

  } catch (error) {
    console.error('Video style transfer error:', error);
    return Response.json(
      { 
        success: false,
        error: error.message || 'Internal server error' 
      },
      { status: 500 }
    );
  }
});