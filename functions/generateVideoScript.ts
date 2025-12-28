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

    const prompt = `You are an expert AI video production specialist creating COMPREHENSIVE, production-ready video scripts optimized for KIE API (Gemini Veo 3.1) scene-by-scene video generation.

    CRITICAL CONTEXT: Each scene will be sent to KIE API SEPARATELY with its own task ID. Character consistency across scenes is ESSENTIAL.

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

    CRITICAL REQUIREMENTS FOR KIE API:
    1. Each scene MUST be independently generatable
    2. Character appearance MUST be identical across scenes (unless wardrobe change explicitly noted)
    3. ALL visual, audio, and technical specs REQUIRED for each scene
    4. Track character appearance changes between scenes explicitly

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
      "name": "Give them a specific name (e.g., Marcus Chen, Sarah Rodriguez)",
      "appearance": {
        "age": "Specific age (e.g., 34 years old)",
        "ethnicity": "Be specific (e.g., Asian-American, Hispanic, Caucasian)",
        "gender": "Male/Female/Non-binary",
        "hairStyle": "Detailed (e.g., Short textured crop, slightly messy on top)",
        "hairColor": "Specific (e.g., Dark brown with subtle grey streaks at temples)",
        "eyeColor": "Specific (e.g., Deep brown)",
        "skinTone": "Detailed (e.g., Medium olive complexion, warm undertones)",
        "bodyType": "Build and height (e.g., Average build, 5'10\", slight stress posture)",
        "distinctiveFeatures": ["Array of unique features that MUST stay consistent (e.g., 'Subtle crow's feet around eyes', 'Small scar above left eyebrow', 'Rectangular black-framed glasses')"]
      },
      "clothing": {
        "scenes_1_to_2": {
          "outfit": "Wrinkled light blue button-down shirt (slightly untucked), navy slacks",
          "accessories": ["Silver wristwatch", "Black rectangular glasses", "Wedding band"],
          "footwear": "Brown leather dress shoes (slightly scuffed)",
          "groomingState": "Disheveled, 5 o'clock shadow, hair slightly messy"
        },
        "scenes_3_to_4": {
          "outfit": "Fresh navy blue button-down shirt (neatly pressed), dark slacks",
          "accessories": ["Same silver watch", "Same black glasses", "Same wedding band"],
          "footwear": "Same brown shoes (now polished)",
          "groomingState": "Well-groomed, clean-shaven, hair neatly styled",
          "consistencyNote": "WARDROBE CHANGE represents transformation after implementing solution"
        }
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
        "location": "Very specific location (e.g., 'Cramped small business office, 12x15 feet, cluttered desk')",
        "timeOfDay": "Morning/Afternoon/Evening/Night (e.g., 'Late afternoon - 4:47 PM')",
        "lighting": "Detailed lighting (e.g., 'Harsh fluorescent overhead lights casting unflattering shadows, one bulb flickering intermittently')",
        "atmosphere": "Emotional atmosphere (e.g., 'Stressful, chaotic, overwhelming')",
        "colorPalette": ["Dominant color (e.g., 'Dull grey #7A7A7A')", "Secondary (e.g., 'Fluorescent white #F5F5F5')", "Accent (e.g., 'Paper beige #E8DCC8')"]
      },
      
      "camera": {
        "shotType": "MUST specify exact type (e.g., 'Wide shot' → 'Medium close-up' at 4s → 'Extreme close-up' at 6s)",
        "angle": "Exact angle (e.g., 'Eye-level' → 'Slightly high angle at 5s showing vulnerability')",
        "movement": "Specific movement (e.g., 'Slow dolly-in starting at 1s, accelerating slightly at 5s')",
        "movementSpeed": "Slow/Medium/Fast (e.g., 'Slow, deliberate - 0.5 feet per second')",
        "focusPoint": "What camera focuses on (e.g., 'Character's overwhelmed expression, then shifts to computer screen at 4s')",
        "depthOfField": "Depth details (e.g., 'Shallow DOF f/2.8 - background slightly blurred, emphasis on character face')"
      },
      
      "visualDescription": "Comprehensive 150-200 word description of everything visible in this 8-second scene",
      
      "props": [
        {
          "name": "Specific prop name (e.g., 'Overflowing paper inbox tray')",
          "description": "Detailed description (e.g., 'Metal wire inbox tray, chrome finish, literally overflowing with white papers, yellow sticky notes, manila folders at haphazard angles')",
          "placement": "Exact placement (e.g., 'Right side of desk, 6 inches from character's right elbow, papers spilling onto mouse pad')",
          "physicalState": "Condition (e.g., 'Disorganized, papers at various angles, one folder falling off')",
          "significance": "Why this prop matters (e.g., 'Visual metaphor for overwhelming workload - establishes pain point')",
          "visibility": "How visible (e.g., 'Prominent in right third of frame, slightly out of focus but clearly identifiable')"
        }
      ],
      
      "characterActions": [
        {
          "characterId": "CHAR_001",
          "action": "Detailed action description (e.g., 'Frantically shuffling through papers while phone rings, glancing between computer screen and stack of documents, occasional frustrated sighs')",
          "facialExpression": {
            "primary": "Main expression (e.g., 'Dawning realization turning to defeat')",
            "eyeExpression": "Eye details (e.g., 'Wide eyes reflecting dashboard graphs, slow blink at 3s showing resignation')",
            "mouthExpression": "Mouth/lip position (e.g., 'Lips part slightly in shock at 2s, then press together in determination at 6s')",
            "eyebrowPosition": "Brow details (e.g., 'Raised in alarm at 1-2s, then furrowed in concentration at 4-6s, lowered in defeat at 7s')",
            "microExpressions": [
              "0-2s: Brief moment of hope that numbers might improve - slight smile attempt",
              "3-4s: Reality sinks in - visible micro-flinch, eyes widen slightly",
              "5-6s: Shoulders drop slightly in resignation, jaw tightens",
              "7-8s: Exhales slowly, looks down briefly before refocusing"
            ]
          },
          "bodyLanguage": {
            "posture": "How positioned (e.g., 'Hunched forward at 0-3s, shoulders rounded showing stress, straightens slightly at 5s attempting composure')",
            "handPosition": "What hands do (e.g., 'Left hand gripping mouse, knuckles slightly white. Right hand runs through hair at 3s, then drops to desk at 6s')",
            "headMovement": "Head motion (e.g., 'Subtle head shake at 2s (denial), nod at 5s (acceptance)')",
            "movement": "How they move (e.g., 'Minimal movement 0-2s (frozen in shock), slight lean back at 4s, forward again at 6s')",
            "energy": "Energy level (e.g., 'Low - defeated, resigned. Physical exhaustion visible in slumped shoulders')"
          },
          "positioning": {
            "framing": "Exact framing (e.g., 'Center-left 60% of frame, rule of thirds positioning')",
            "depth": "Depth (e.g., 'Foreground - character. Midground - desk/computer. Background - blurred office wall')",
            "eyeline": "Where looking (e.g., '0-3s: Computer screen (eye level). 4-5s: Down at papers. 6-8s: Back to screen with resigned acceptance')"
          }
        }
      ],
      
      "audio": {
        "dialogue": {
          "speaker": "Character name or 'Voiceover' (e.g., 'Marcus Chen' or 'Professional Voiceover - Male')",
          "text": "15-20 words MAX for 8 seconds (e.g., 'I was drowning in customer calls. Every missed message meant lost revenue.')",
          "delivery": "Tone and emotion (e.g., 'Defeated, exhausted tone. Voice slightly hoarse. Slow deliberate pacing showing weariness')",
          "pacing": "Exact pacing (e.g., 'Slow - 2.2 words per second, pauses after 'drowning' (0.3s) and 'revenue' (0.4s)')",
          "timing": "When spoken (e.g., 'Starts at 0.5s, ends at 7.2s')",
          "volume": "Volume (e.g., '-3dB from music, clear but not overwhelming')",
          "voiceCharacteristics": "Voice details (e.g., 'Warm baritone, slight rasp, authentic conversational tone - NOT announcer style')"
        },
        "music": {
          "track": "Specific track type (e.g., 'Dark ambient electronic underscore')",
          "instruments": "Instruments (e.g., 'Low synth pads, subtle piano notes, distant electric guitar reverb')",
          "tempo": "BPM (e.g., '72 BPM - slow, building tension')",
          "mood": "Emotional feel (e.g., 'Tense, uncertain, building anxiety')",
          "energy": "Energy arc (e.g., 'Low at 0-2s, builds to Medium at 4-6s, sustains through 8s')",
          "volume": "Volume curve (e.g., '-12dB background at start, increases to -8dB at 4s during emotional peak')",
          "keyMoments": ["0-2s: Minimal - let dialogue breathe", "3-5s: Build tension with rising synth pad", "6-8s: Peak emotional intensity"]
        },
        "soundEffects": [
          {
            "effect": "Specific sound (e.g., 'Office phone ringing - persistent analog ring tone')",
            "timing": "Exact timing (e.g., 'Starts at 1.2s, rings 3 times: 1.2s, 2.8s, 4.4s')",
            "duration": "How long (e.g., '0.8s per ring')",
            "volume": "Volume (e.g., 'Moderate -6dB - clearly audible but not overwhelming dialogue')",
            "spatialPlacement": "Audio position (e.g., 'Slightly right channel - matches phone position on desk')",
            "purpose": "Why this sound (e.g., 'Emphasizes stress of missed calls, creates urgency')"
          },
          {
            "effect": "Keyboard typing - rapid, frustrated pecking",
            "timing": "2.0s - 3.5s, then again 5.5s - 6.5s",
            "duration": "Short bursts, irregular rhythm showing stress",
            "volume": "Subtle -10dB - texture layer",
            "spatialPlacement": "Center-left - close to character",
            "purpose": "Adds realism, shows multitasking stress"
          },
          {
            "effect": "Email notification ping - digital 'ding' sound",
            "timing": "3.8s",
            "duration": "0.2s sharp ping",
            "volume": "Moderate -7dB",
            "spatialPlacement": "Center channel from computer",
            "purpose": "Another stressor - digital overwhelm"
          }
        ],
        "ambientSound": {
          "description": "Background environmental sounds (e.g., 'Low office ambience: distant HVAC hum, muffled voices from adjacent office, coffee maker gurgling in distance')",
          "volume": "Very low -15dB - subliminal layer for realism",
          "spatialCharacter": "Wide stereo field, enveloping but never distracting",
          "purpose": "Creates authentic office environment, grounds scene in reality"
        }
      },
      
      "textOverlays": [
        {
          "text": "Exact text (e.g., '247 UNREAD EMAILS')",
          "style": "Type (e.g., 'statistic' - large bold number display)",
          "font": "Specific font (e.g., 'Montserrat Bold')",
          "fontSize": "Size (e.g., '48px at 1080p height, 64px at 1440p')",
          "color": "Hex color (e.g., '#FF0000' - urgent red)",
          "backgroundColor": "BG if needed (e.g., 'rgba(0,0,0,0.7)' - semi-transparent black)",
          "stroke": "Outline (e.g., '2px solid #FFFFFF' for readability)",
          "position": "Exact position (e.g., 'Upper right quadrant, 120px from top, 80px from right edge - over computer monitor in scene')",
          "anchor": "Anchor point (e.g., 'top-right')",
          "animation": "Animation type (e.g., 'fade-in with slight scale-up from 0.8 to 1.0')",
          "animationDuration": "How long (e.g., '0.5s ease-out')",
          "timing": {
            "appear": "When appears (e.g., 2.0s - after character looks at screen)",
            "disappear": "When disappears (e.g., 6.0s - before scene transition)"
          },
          "emphasis": "Special effects (e.g., 'Subtle red pulse at 3.5s to draw attention')",
          "purpose": "Why this text (e.g., 'Quantifies the overwhelm - makes abstract stress concrete')"
        },
        {
          "text": "Every missed call = lost revenue",
          "style": "caption",
          "font": "Montserrat Regular",
          "fontSize": "32px",
          "color": "#FFFFFF",
          "backgroundColor": "rgba(0,0,0,0.7)",
          "stroke": "none",
          "position": "Bottom center, 100px from bottom edge",
          "anchor": "bottom-center",
          "animation": "slide-up from bottom with fade-in",
          "animationDuration": "0.6s ease-out",
          "timing": {
            "appear": 1.0,
            "disappear": 7.5
          },
          "emphasis": "None - persistent message",
          "purpose": "Reinforces business impact, creates urgency"
        }
      ],
      
      "transition": {
        "type": "Transition type (e.g., 'dissolve' for Scene 1→2, 'cut' for Scene 2→3, 'crossfade with zoom' for Scene 3→4)",
        "duration": "Duration in seconds (e.g., 0.5s for dissolve, 0.0s for hard cut, 0.8s for dramatic crossfade)",
        "description": "Detailed description (e.g., 'Slow dissolve from chaotic desk to cold analytics dashboard as music builds tension. Character's defeated expression lingers briefly before fading to data visualization')",
        "audioTransition": "Audio behavior (e.g., 'Music continues seamlessly. Ambient office sounds fade out over 0.3s as we move to screen closeup')",
        "visualEffect": "Any effects (e.g., 'Slight motion blur during dissolve, color temperature shift from warm (stressed office) to cool (clinical data screen)')",
        "narrativePurpose": "Why this transition (e.g., 'Shifts from feeling overwhelmed to seeing concrete measurable impact. Moves from emotional to analytical perspective')",
        "pacing": "Pacing note (e.g., 'Slow dissolve (0.5s) allows emotional resonance to carry forward while building anticipation for what's revealed next')"
      },
      
      "narrativePurpose": "What this scene accomplishes (e.g., 'Establish the overwhelming pain point of manual customer management that target audience experiences daily. Create immediate empathy and recognition')",
      "emotionalBeat": "Emotion viewers should feel (e.g., 'Stress and overwhelm - \"This is exactly how I feel right now.\" Identification with protagonist's struggle')",
      "targetAudienceResonance": "Why audience cares (e.g., 'Small business owners will immediately recognize this scenario - drowning in tasks, missing opportunities, feeling perpetually behind')",
      
      "generationNotes": {
        "priorityElements": [
          "Character consistency - MUST look identical to character profile above (exact face, hair, clothing for this scene range)",
          "Specific priority 2 (e.g., 'Realistic paper shuffle movement - avoid stiff/robotic AI motion artifacts')",
          "Specific priority 3 (e.g., 'Phone ringing indicator light must be clearly visible red LED on phone base')",
          "Specific priority 4 (e.g., 'Email notification badges on screen must show legible numbers - avoid blurry screen content')",
          "Specific priority 5 (e.g., 'Character's stress must feel authentic, not comedic exaggeration - documentary realism')"
        ],
        "potentialChallenges": [
          "Challenge 1 (e.g., 'Maintaining exact desk clutter arrangement if scene needs regeneration - photograph reference provided')",
          "Challenge 2 (e.g., 'Realistic multi-tasking hand movements - both hands doing different tasks simultaneously')",
          "Challenge 3 (e.g., 'Screen content readability at 9:16 vertical aspect ratio - text must be large enough')",
          "Challenge 4 (e.g., 'Lighting consistency with harsh fluorescent overhead - avoid making it look flattering')",
          "Challenge 5 (e.g., 'Character's micro-expressions must be subtle but visible - requires high-fidelity facial generation')"
        ],
        "styleReference": "Visual style reference (e.g., 'Modern corporate documentary style - think authentic small business reality, NOT glossy commercial. Reference: The Office (US) aesthetic but more grounded. Avoid: Comedy exaggeration, overly dramatic lighting')",
        "colorGradingNotes": "Color treatment (e.g., 'Slightly desaturated, cool tones (blue-grey cast from fluorescent lights), avoid warm welcoming tones - this is stress, not comfort')",
        "aspectRatioOptimization": "Framing for format (e.g., 'Vertical 9:16 for mobile - character centered, props visible in upper third, text overlays in safe zones')"
      },

      "kieGenerationParams": {
        "taskId": "Will be assigned by KIE API when scene is submitted independently",
        "model": "veo3 or veo3_fast",
        "promptConstruction": "Combine: setting.location + setting.lighting + setting.atmosphere + visualDescription + characterActions[0].action + camera.shotType + camera.movement. Optimize for KIE's prompt interpretation.",
        "aspectRatio": "portrait (9:16 for vertical mobile)",
        "durationSeconds": 8,
        "independentGeneration": true,
        "characterConsistencyReference": "CHAR_001 appearance from character profile + clothing for this scene range"
      }
    }
  ],
  
  "overallStyle": {
    "visualAesthetic": "Overall visual style description",
    "colorGrading": "Color treatment across all scenes",
    "musicProgression": "How music evolves through scenes"
  }
}

CRITICAL REQUIREMENTS FOR KIE API SCENE-BY-SCENE GENERATION:
1. Each scene EXACTLY 8 seconds - will be sent to KIE API independently
2. Character appearance MUST be identical across scenes (track wardrobe changes explicitly in character.clothing)
3. ALL fields REQUIRED - no empty objects or "TBD" placeholders
4. Props, camera movements, facial expressions, and character details EXTREMELY specific
5. Dialogue: 15-20 words MAX per 8-second scene
6. Audio design comprehensive: music, sound effects, ambient sound detailed
7. Text overlays with exact positioning, fonts, colors, timing
8. Transitions between scenes detailed with narrative purpose
9. Generation notes with priority elements, challenges, and KIE optimization
10. Character consistency tracking: note when appearance changes between scene ranges

Generate the complete ${sceneCount}-scene JSON NOW with ALL fields populated in maximum detail:`;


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