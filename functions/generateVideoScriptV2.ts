import { VideoScriptGenerator } from '../components/video-script/VideoScriptGenerator.js';

export const config = {
  maxDuration: 300
};

Deno.serve(async (req) => {
  try {
    // Get Claude API key from environment
    const claudeApiKey = Deno.env.get('CLAUDE_API_KEY');
    if (!claudeApiKey) {
      return Response.json(
        { error: 'CLAUDE_API_KEY not configured' },
        { status: 500 }
      );
    }
    
    // Parse input
    const input = await req.json();
    
    // Validate required fields
    if (!input.topic || !input.industry || !input.targetDuration) {
      return Response.json(
        { error: 'Missing required fields: topic, industry, targetDuration' },
        { status: 400 }
      );
    }
    
    // Validate duration
    if (input.targetDuration < 8 || input.targetDuration > 120) {
      return Response.json(
        { error: 'Duration must be between 8 and 120 seconds' },
        { status: 400 }
      );
    }
    
    if (input.targetDuration % 8 !== 0) {
      return Response.json(
        { error: 'Duration must be a multiple of 8 seconds' },
        { status: 400 }
      );
    }
    
    // Set defaults for optional fields
    const scriptInput = {
      topic: input.topic,
      keywords: input.keywords || [],
      briefDescription: input.briefDescription || input.topic,
      targetDuration: input.targetDuration,
      industry: input.industry,
      targetAudience: input.targetAudience || 'general audience',
      videoFormat: input.videoFormat || 'instagram-reel',
      aspectRatio: input.aspectRatio || '9:16',
      useCharacters: input.useCharacters !== false // Default true
    };
    
    // Generate script with error handling
    console.log('Starting script generation with input:', scriptInput);
    const generator = new VideoScriptGenerator(claudeApiKey);
    
    try {
      const script = await generator.generate(scriptInput);
      console.log('Script generated successfully:', script.scriptId);
      
      return Response.json({
        success: true,
        script
      });
    } catch (genError) {
      console.error('Generation error:', genError);
      throw new Error(`Script generation failed: ${genError.message}`);
    }
    
  } catch (error) {
    console.error('Script generation error:', error);
    
    return Response.json(
      {
        success: false,
        error: 'Failed to generate script',
        message: error.message,
        details: error.stack
      },
      { status: 500 }
    );
  }
});