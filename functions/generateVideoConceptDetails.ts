import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { concept, industry, contentType } = await req.json();

    const prompt = `As a professional video production director, analyze this video concept and provide detailed production specifications.

VIDEO CONCEPT:
"${concept}"

CONTEXT:
- Industry: ${industry}
- Content Type: ${contentType}

TASK:
Generate comprehensive production details that will bring this concept to life. Consider the industry standards and target audience.

Provide the following specifications:
1. Character Description: Detailed description of the person/people in the video (appearance, style, energy, delivery)
2. Location/Background: Specific environment, setting, lighting, and backdrop details
3. Number of Scenes: Optimal number of distinct scenes/shots for this concept (1-4)
4. Video Style: Best visual style (realistic, anime, comic, photorealistic, vivid, natural, pixar_3d, whimsical)
5. Music Style: Best background music (upbeat_energetic, ambient_atmospheric, chill_lofi, corporate_professional, inspirational, minimal_ambient, suspense)
6. Pacing: Video pacing (slow, moderate, fast, energetic)
7. Key Moments: 3-5 critical moments/beats that must be captured

Be specific and production-ready. Think about what would make this video scroll-stopping and engaging.

Return ONLY valid JSON in this exact format:
{
  "character_description": "string",
  "location_background": "string",
  "number_of_scenes": number,
  "video_style": "string",
  "music_style": "string",
  "pacing": "string",
  "key_moments": ["string", "string", "string"]
}`;

    const result = await base44.integrations.Core.InvokeLLM({
      prompt,
      response_json_schema: {
        type: 'object',
        properties: {
          character_description: { type: 'string' },
          location_background: { type: 'string' },
          number_of_scenes: { type: 'number' },
          video_style: { type: 'string' },
          music_style: { type: 'string' },
          pacing: { type: 'string' },
          key_moments: {
            type: 'array',
            items: { type: 'string' }
          }
        }
      }
    });

    return Response.json(result);
  } catch (error) {
    console.error('Error generating concept details:', error);
    return Response.json(
      { error: error.message || 'Failed to generate concept details' },
      { status: 500 }
    );
  }
});