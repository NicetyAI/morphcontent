import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { contentType, industry, videoDuration = 30 } = await req.json();

    // Generate AI-powered scene suggestions
    const response = await base44.integrations.Core.InvokeLLM({
      prompt: `You are an expert video production AI. Generate a detailed scene breakdown for a ${videoDuration}-second video.

Content Type: ${contentType}
Industry: ${industry}

Create 4-6 scenes that tell a compelling story. Each scene should:
1. Have a clear purpose and visual description
2. Include suggested duration (scenes should add up to ${videoDuration} seconds)
3. Specify visual type (product close-up, lifestyle shot, text card, etc.)
4. Include optional text overlays for captions
5. Be optimized for the industry and content type

Consider:
- Hook viewers in the first 3 seconds
- Build emotional connection
- Include clear call-to-action in final scene
- Make scenes work for vertical mobile format
- Ensure professional pacing

Return as a JSON array of scenes.`,
      response_json_schema: {
        type: "object",
        properties: {
          scenes: {
            type: "array",
            items: {
              type: "object",
              properties: {
                id: { type: "string" },
                title: { type: "string" },
                description: { type: "string" },
                duration: { type: "number" },
                visualType: { 
                  type: "string",
                  enum: ["product_closeup", "lifestyle_shot", "text_card", "action_shot", "transition", "testimonial"]
                },
                textOverlay: { type: "string" },
                cameraMovement: { type: "string" },
                mood: { type: "string" }
              },
              required: ["title", "description", "duration", "visualType"]
            }
          }
        },
        required: ["scenes"]
      }
    });

    // Add unique IDs to scenes
    const scenesWithIds = response.scenes.map((scene, index) => ({
      ...scene,
      id: `scene-${Date.now()}-${index}`
    }));

    return Response.json({ scenes: scenesWithIds });
  } catch (error) {
    console.error('Failed to generate scene suggestions:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});