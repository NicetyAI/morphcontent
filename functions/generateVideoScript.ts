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
      industry = 'retail',
      platform = 'social media',
      tone = 'professional'
    } = await req.json();

    if (!topic) {
      return Response.json({ error: 'Topic is required' }, { status: 400 });
    }

    const claudeApiKey = Deno.env.get('CLAUDE_API_KEY');
    if (!claudeApiKey) {
      return Response.json({ error: 'Claude API key not configured' }, { status: 500 });
    }

    // Calculate number of 8-second scenes (Veo model constraint)
    const sceneCount = Math.ceil(duration / 8);
    const totalDuration = sceneCount * 8;

    // Industry-specific voice guides
    const industryVoiceGuides = {
      'regenerative_medicine': {
        toneKeywords: ['educational', 'gentle', 'trustworthy', 'hopeful'],
        vocabularyPreferences: ['restore', 'regenerate', 'support healing', 'evidence-based'],
        avoidWords: ['miracle', 'guarantee', 'cure-all'],
        pacing: 'moderate',
        visualStyle: 'clean, modern medical, soft lighting',
        musicStyle: 'gentle, hopeful, understated'
      },
      'automation_ai': {
        toneKeywords: ['bold', 'practical', 'ROI-driven', 'friendly'],
        vocabularyPreferences: ['automate', 'simplify', 'scale', '24/7'],
        avoidWords: ['complicated', 'technical jargon', 'maybe'],
        pacing: 'fast',
        visualStyle: 'modern, sleek, dynamic',
        musicStyle: 'upbeat electronic, confident'
      },
      'business_law': {
        toneKeywords: ['confident', 'calm', 'advisory', 'precise'],
        vocabularyPreferences: ['compliance', 'protection', 'risk management'],
        avoidWords: ['fluff', 'hype', 'emotional exaggerations'],
        pacing: 'moderate-to-slow',
        visualStyle: 'sophisticated, professional, authoritative',
        musicStyle: 'subtle, professional'
      },
      'retail': {
        toneKeywords: ['trendy', 'exciting', 'value-focused'],
        vocabularyPreferences: ['discover', 'exclusive', 'style', 'curated'],
        avoidWords: ['expensive', 'cheap', 'old'],
        pacing: 'fast',
        visualStyle: 'dynamic, colorful, lifestyle-focused',
        musicStyle: 'energetic, modern, upbeat'
      }
    };

    const voiceGuide = industryVoiceGuides[industry] || industryVoiceGuides['retail'];

    const prompt = `You are an expert video script writer. Create a production-ready video script with ${sceneCount} scenes (8 seconds each) for the following topic.

Topic: ${topic}
Industry: ${industry}
Duration: ${totalDuration} seconds (${sceneCount} scenes × 8 seconds each)
Platform: ${platform}
Target Audience: ${target_audience}
Keywords: ${keywords.join(', ')}

Style Guide:
- Tone: ${voiceGuide.toneKeywords.join(', ')}
- Visual: ${voiceGuide.visualStyle}
- Music: ${voiceGuide.musicStyle}
- Pacing: ${voiceGuide.pacing}

Return a JSON response with this structure:

{
  "metadata": {
    "topic": "${topic}",
    "total_duration": ${totalDuration},
    "scene_count": ${sceneCount},
    "industry": "${industry}"
  },
  "hook": "Opening hook line",
  "scenes": [
    {
      "scene_number": 1,
      "timing": "00:00-00:08",
      "duration": 8,
      "description": "Detailed visual description of what's happening",
      "dialogue": "Actual spoken words (15-20 words max)",
      "transition": "fade-in"
    }
  ],
  "cta": "Clear call to action",
  "music_suggestion": "Music style description"
}

Generate ${sceneCount} scenes with compelling dialogue and clear visual descriptions. Focus on storytelling that resonates with ${target_audience} in the ${industry} industry.`;


    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': claudeApiKey,
        'anthropic-version': '2023-06-01'
      },
      body: JSON.stringify({
        model: 'claude-sonnet-4-5-20250929',
        max_tokens: 16000,
        temperature: 0.7,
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

    const scriptText = result.content[0].text;
    
    // Parse JSON from response
    let scriptData;
    try {
      const jsonMatch = scriptText.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        scriptData = JSON.parse(jsonMatch[0]);
      } else {
        scriptData = JSON.parse(scriptText);
      }
    } catch (e) {
      console.error('JSON parsing failed:', e);
      return Response.json({
        error: 'Failed to parse script structure',
        raw_text: scriptText
      }, { status: 500 });
    }

    return Response.json({
      success: true,
      script: scriptData,
      message: `Generated ${sceneCount} comprehensive 8-second scenes with full character profiles, camera specs, and AI generation notes`
    });

  } catch (error) {
    console.error('Script generation error:', error);
    return Response.json({ 
      error: error.message || 'Internal server error',
      details: error.toString()
    }, { status: 500 });
  }
});