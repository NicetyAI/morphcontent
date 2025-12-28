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

    const prompt = `You are an expert AI video production specialist creating COMPREHENSIVE, production-ready video scripts optimized for Gemini Veo 3.1 AI video generation.

PROJECT SPECIFICATIONS:
Topic: ${topic}
Industry: ${industry}
Duration: ${totalDuration} seconds (${sceneCount} scenes × 8 seconds each)
Platform: ${platform}
Target Audience: ${target_audience}
Keywords: ${keywords.join(', ')}

INDUSTRY VOICE GUIDE:
Tone: ${voiceGuide.toneKeywords.join(', ')}
Visual Style: ${voiceGuide.visualStyle}
Music: ${voiceGuide.musicStyle}
Pacing: ${voiceGuide.pacing}

CRITICAL: Generate a STRUCTURED JSON response with this EXACT schema:

{
  "metadata": {
    "topic": "${topic}",
    "total_duration": ${totalDuration},
    "scene_count": ${sceneCount},
    "industry": "${industry}",
    "platform": "${platform}",
    "target_audience": "${target_audience}",
    "created_at": "ISO timestamp"
  },
  
  "characters": [
    {
      "characterId": "CHAR_001",
      "role": "primary",
      "name": "Give them a name",
      "appearance": {
        "age": "Specific age or range",
        "ethnicity": "Be specific",
        "gender": "Male/Female/Non-binary",
        "hairStyle": "Detailed hair description",
        "hairColor": "Specific color",
        "eyeColor": "Specific color",
        "skinTone": "Detailed description",
        "bodyType": "Build and height",
        "distinctiveFeatures": ["Array of unique features"]
      },
      "clothing": {
        "outfit": "Complete detailed outfit description",
        "accessories": ["Array of accessories"],
        "footwear": "Specific shoes",
        "consistencyNote": "Note any wardrobe changes between scenes"
      }
    }
  ],
  
  "scenes": [
    {
      "sceneId": "SCENE_001",
      "sceneNumber": 1,
      "duration": 8,
      "timestamp": {
        "start": "00:00",
        "end": "00:08"
      },
      
      "setting": {
        "location": "Very specific location description",
        "timeOfDay": "Morning/Afternoon/Evening/Night",
        "lighting": "Detailed lighting description",
        "atmosphere": "Emotional atmosphere",
        "colorPalette": ["Color 1", "Color 2", "Color 3"]
      },
      
      "camera": {
        "shotType": "Wide/Medium/Close-up/Extreme close-up",
        "angle": "Eye-level/Low-angle/High-angle/Dutch angle",
        "movement": "Static/Pan/Tilt/Dolly/Tracking/Zoom",
        "movementSpeed": "Slow/Medium/Fast",
        "focusPoint": "What camera focuses on"
      },
      
      "visualDescription": "Comprehensive 150-200 word description of everything visible in this 8-second scene",
      
      "props": [
        {
          "name": "Prop name",
          "description": "Detailed prop description",
          "placement": "Where it's positioned",
          "significance": "Why this prop matters"
        }
      ],
      
      "characterActions": [
        {
          "characterId": "CHAR_001",
          "action": "What they do in this scene",
          "facialExpression": {
            "primary": "Main expression",
            "eyeExpression": "Eye details",
            "mouthExpression": "Mouth/lip position",
            "microExpressions": ["Subtle changes"]
          },
          "bodyLanguage": {
            "posture": "How they're positioned",
            "handPosition": "What hands are doing",
            "movement": "How they move",
            "energy": "Low/Medium/High"
          },
          "positioning": {
            "framing": "Center/Left/Right and % of frame",
            "depth": "Foreground/Midground/Background",
            "eyeline": "Where they're looking"
          }
        }
      ],
      
      "audio": {
        "dialogue": {
          "speaker": "Character name or 'Voiceover'",
          "text": "15-20 words MAX for 8 seconds",
          "delivery": "Tone and emotion",
          "pacing": "Slow/Moderate/Fast",
          "timing": "When spoken in scene"
        },
        "music": {
          "description": "Genre and instruments",
          "mood": "Emotional feel",
          "energy": "Low/Medium/High",
          "volume": "Background/Prominent"
        },
        "soundEffects": [
          {
            "effect": "Sound description",
            "timing": 2.5,
            "volume": "Subtle/Moderate/Prominent",
            "purpose": "Why this sound"
          }
        ],
        "ambientSound": {
          "description": "Background environmental sounds",
          "volume": "Low/Medium/High"
        }
      },
      
      "textOverlays": [
        {
          "text": "Exact text",
          "style": "caption/title/statistic",
          "position": "Screen position",
          "animation": "fade-in/slide-up/typewriter",
          "timing": {
            "appear": 1.0,
            "disappear": 7.0
          }
        }
      ],
      
      "transition": {
        "type": "cut/fade/dissolve/wipe/zoom",
        "duration": 0.5,
        "description": "How transition looks",
        "narrativePurpose": "Why this transition"
      },
      
      "narrativePurpose": "What this scene accomplishes in the story",
      "emotionalBeat": "Emotion viewers should feel",
      
      "generationNotes": {
        "priorityElements": ["Most important elements for AI"],
        "potentialChallenges": ["Challenges to watch for"],
        "styleReference": "Visual style reference"
      }
    }
  ],
  
  "overallStyle": {
    "visualAesthetic": "Overall visual style description",
    "colorGrading": "Color treatment across all scenes",
    "musicProgression": "How music evolves through scenes"
  }
}

CRITICAL REQUIREMENTS:
1. Each scene EXACTLY 8 seconds
2. Character appearance MUST be identical across scenes (unless wardrobe change noted)
3. All fields REQUIRED - no empty objects
4. Props, camera movements, and character details extremely specific
5. Dialogue: 15-20 words MAX per 8-second scene
6. Character consistency tracking essential
7. Generation notes guide AI video generation

Generate the complete ${sceneCount}-scene JSON NOW with ALL fields populated:`;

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