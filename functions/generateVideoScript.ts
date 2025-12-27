import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { 
      topic, 
      keywords = [], 
      target_audience = 'general audience',
      duration = 30,
      industry,
      platform,
      tone = 'professional'
    } = await req.json();

    if (!topic) {
      return Response.json({ error: 'Topic is required' }, { status: 400 });
    }

    const claudeApiKey = Deno.env.get('CLAUDE_API_KEY');
    if (!claudeApiKey) {
      return Response.json({ error: 'Claude API key not configured' }, { status: 500 });
    }

    const prompt = `Generate a detailed video script for the following:

Topic: ${topic}
Keywords: ${keywords.join(', ') || 'N/A'}
Target Audience: ${target_audience}
Duration: ${duration} seconds
Industry: ${industry || 'general'}
Platform: ${platform || 'social media'}
Tone: ${tone}

Create a comprehensive video script with:
1. Scene-by-scene breakdown with timings
2. Visual descriptions for each scene
3. Dialogue/voiceover text (natural, engaging)
4. Suggested camera angles and transitions
5. Key moments to highlight

Format the response as JSON with this structure:
{
  "title": "Video title",
  "hook": "Opening hook (first 3 seconds)",
  "scenes": [
    {
      "scene_number": 1,
      "timing": "00:00 - 00:05",
      "duration": 5,
      "visual_description": "What viewers see",
      "dialogue": "What is said or shown as text",
      "camera_angle": "Close-up/Wide/Medium",
      "transition": "Cut/Fade/Dissolve"
    }
  ],
  "cta": "Call to action",
  "key_moments": ["Moment 1", "Moment 2"],
  "music_suggestion": "Type of music that fits"
}

Make it engaging, concise, and optimized for ${platform}. Total duration should be exactly ${duration} seconds.`;

    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': claudeApiKey,
        'anthropic-version': '2023-06-01'
      },
      body: JSON.stringify({
        model: 'claude-sonnet-4-5-20250929',
        max_tokens: 4000,
        messages: [{
          role: 'user',
          content: prompt
        }]
      })
    });

    const result = await response.json();

    if (!response.ok) {
      return Response.json({ 
        error: 'Failed to generate script',
        details: result
      }, { status: 400 });
    }

    // Parse the JSON response from Claude
    const scriptText = result.content[0].text;
    let scriptData;
    
    try {
      // Extract JSON from the response (Claude might wrap it in markdown)
      const jsonMatch = scriptText.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        scriptData = JSON.parse(jsonMatch[0]);
      } else {
        scriptData = JSON.parse(scriptText);
      }
    } catch (e) {
      // Fallback: return as plain text if JSON parsing fails
      scriptData = {
        title: topic,
        raw_script: scriptText,
        scenes: []
      };
    }

    return Response.json({
      success: true,
      script: scriptData
    });

  } catch (error) {
    console.error('Script generation error:', error);
    return Response.json({ 
      error: error.message || 'Internal server error',
      details: error.toString()
    }, { status: 500 });
  }
});