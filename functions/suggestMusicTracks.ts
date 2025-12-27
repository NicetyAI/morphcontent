import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { templateCategory, mood, duration, pacing } = await req.json();

    // Use AI to suggest relevant music tracks
    const suggestions = await base44.integrations.Core.InvokeLLM({
      prompt: `Suggest 5 royalty-free background music tracks for a ${templateCategory} video template.

Video Details:
- Category: ${templateCategory}
- Mood: ${mood}
- Duration: ${duration} seconds
- Pacing: ${pacing}

For each track, provide:
1. Track name
2. Style/Genre
3. BPM (beats per minute)
4. Energy level (1-10)
5. Why it fits this template
6. Suggested volume level (0.1-0.5)

Return practical, realistic track suggestions that would work well for this use case.`,
      response_json_schema: {
        type: 'object',
        properties: {
          tracks: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                name: { type: 'string' },
                style: { type: 'string' },
                bpm: { type: 'number' },
                energy: { type: 'number' },
                reason: { type: 'string' },
                volume: { type: 'number' }
              }
            }
          },
          recommendation: {
            type: 'string'
          }
        }
      }
    });

    return Response.json({
      success: true,
      suggestions: suggestions.tracks,
      recommendation: suggestions.recommendation
    });

  } catch (error) {
    console.error('Error suggesting music:', error);
    return Response.json(
      { error: error.message || 'Failed to suggest music tracks' },
      { status: 500 }
    );
  }
});