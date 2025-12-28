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
      industry,
      platform,
      aspectRatio,
      durationSeconds = 30,
      videoStyle,
      backgroundMusic,
      tone,
      pacing,
      brandArchetype = 'everyman',
      brandPersonality = {},
      brandKit = null,
      characterDescription,
      locationBackground
    } = await req.json();

    // Import and format industry voice guide
    const { formatVoiceGuideForPrompt } = await import('https://deno.land/x/code@0.0.1/mod.ts').catch(() => ({
      formatVoiceGuideForPrompt: (ind) => {
        const basicGuides = {
          business_law: 'Authoritative expert who simplifies complex legal matters. Professional yet accessible.',
          financial_services: 'Trusted financial advisor voice. Sophisticated but clear.',
          medical_dental: 'Caring healthcare professional. Empathetic, clear, and reassuring.',
          automation_ai: 'Innovative tech expert. Bold and forward-thinking.',
          retail: 'Enthusiastic brand advocate. Friendly and relatable.',
          restaurants: 'Passionate food enthusiast. Warm and inviting.',
          health_wellness: 'Supportive wellness coach. Encouraging and authentic.',
          long_term_care: 'Compassionate caregiver. Patient and understanding.',
          chiropractic: 'Active wellness expert. Confident and reassuring.',
          real_estate: 'Knowledgeable property advisor. Professional yet personable.',
          home_services: 'Reliable service professional. Straightforward and trustworthy.',
          regenerative_medicine: 'Medical innovator. Professional and hopeful.'
        };
        return basicGuides[ind] || 'Expert in your field. Professional, clear, and engaging.';
      }
    }));
   
    const industryVoiceGuide = formatVoiceGuideForPrompt(industry);

    // Calculate number of scenes (8 seconds each for Gemini Veo 3.1)
    const numberOfScenes = Math.ceil(durationSeconds / 8);

    // Build comprehensive prompt with EXTREME DETAIL REQUIREMENTS
    const prompt = `You are the PROFESSIONAL Video Script Generator for Morph Content Studio. You create PRODUCTION-READY video scripts with EXTREME DETAIL for Gemini Veo 3.1 video generation (8-second scenes).

═══════════════════════════════════════════════════════
⚠️  CRITICAL REQUIREMENTS - READ CAREFULLY ⚠️
═══════════════════════════════════════════════════════

1. Each scene MUST have EXTENSIVE visual detail (200-400 words per scene)
2. Character descriptions MUST be HIGHLY SPECIFIC (not vague)
3. Include camera work, lighting, props, movements with PRECISE timing
4. Describe what happens SECOND-BY-SECOND through each 8-second scene
5. Use industry-specific language and avoid generic descriptions

═══════════════════════════════════════════════════════
GENERATION PARAMETERS
═══════════════════════════════════════════════════════
Topic: ${topic}
Industry: ${industry}
Platform: ${platform}
Duration: ${durationSeconds} seconds (${numberOfScenes} scenes × 8 seconds each)
Video Style: ${videoStyle}
Tone: ${tone}
Pacing: ${pacing || 'moderate'}
Brand Archetype: ${brandArchetype}
${characterDescription ? `Character: ${characterDescription}` : 'NO CHARACTER - Focus on visuals/graphics'}
${locationBackground ? `Location: ${locationBackground}` : ''}

═══════════════════════════════════════════════════════
BRAND PERSONALITY: ${brandArchetype.toUpperCase()}
═══════════════════════════════════════════════════════

${brandArchetype === 'innocent' ? `INNOCENT BRAND: Clean, minimal, light. Soft pastels, gentle pacing, warm voiceover, simple animations.` : ''}
${brandArchetype === 'sage' ? `SAGE BRAND: Clear, informative, structured. Navy blues, thoughtful pacing, authoritative voiceover, educational diagrams.` : ''}
${brandArchetype === 'explorer' ? `EXPLORER BRAND: Adventurous, dynamic, expansive. Earth tones, exciting pacing, enthusiastic voiceover, journey visuals.` : ''}
${brandArchetype === 'magician' ? `MAGICIAN BRAND: Sleek, futuristic, transformative. Black/white/metallics, dramatic pacing, visionary voiceover, premium transforms.` : ''}
${brandArchetype === 'hero' ? `HERO BRAND: Bold, powerful, action-oriented. Strong reds/blacks, intense pacing, motivating voiceover, high-impact visuals.` : ''}
${brandArchetype === 'jester' ? `JESTER BRAND: Playful, unexpected, fun. Bright primaries, fast pacing, humorous voiceover, quirky effects.` : ''}
${brandArchetype === 'ruler' ? `RULER BRAND: Luxury, prestigious, refined. Deep blacks/metallics, slow deliberate pacing, authoritative voiceover, elegant effects.` : ''}
${brandArchetype === 'lover' ? `LOVER BRAND: Sensual, intimate, beautiful. Deep reds/warm golds, romantic pacing, warm voiceover, soft glows.` : ''}
${brandArchetype === 'caregiver' ? `CAREGIVER BRAND: Warm, nurturing, comforting. Soft blues/greens, gentle pacing, caring voiceover, warm effects.` : ''}
${brandArchetype === 'everyman' ? `EVERYMAN BRAND: Relatable, down-to-earth, authentic. Natural colors, conversational pacing, friendly voiceover, minimal effects.` : ''}
${brandArchetype === 'creator' ? `CREATOR BRAND: Artistic, imaginative, expressive. Vibrant colors, creative pacing, passionate voiceover, artistic effects.` : ''}
${brandArchetype === 'outlaw' ? `OUTLAW BRAND: Edgy, rebellious, disruptive. Dark/intense colors, aggressive pacing, bold voiceover, raw effects.` : ''}

═══════════════════════════════════════════════════════
INDUSTRY VOICE: ${industry.toUpperCase()}
═══════════════════════════════════════════════════════
${industryVoiceGuide}

${industry === 'automation_ai' ? `
AUTOMATION & AI SPECIFICS:
- Use ROI numbers, time saved, 24/7 language
- Show transformation: chaos → automation → success
- Bold, practical, urgent tone
- Colors: Electric blue, deep purple, neon accents
- Hook: "Every missed call is $500 walking away..."
` : ''}

${industry === 'chiropractic' ? `
CHIROPRACTIC SPECIFICS:
- Focus on pain relief, mobility, simple explanations
- Before/after implications, local community trust
- Reassuring, direct, friendly tone
- Colors: Active blues, health greens
- Hook: "Your headaches might be coming from your spine..."
` : ''}

${industry === 'regenerative_medicine' ? `
REGENERATIVE MEDICINE SPECIFICS:
- Scientific but hopeful, evidence-based language
- Natural healing support, cellular repair concepts
- Professional, gentle, credible tone
- Colors: Medical blues, science purples
- Hook: "Your body has an incredible ability to heal..."
` : ''}

${brandKit ? `
═══════════════════════════════════════════════════════
⚠️  MANDATORY BRAND KIT COMPLIANCE ⚠️
═══════════════════════════════════════════════════════

${brandKit.brand_colors?.length > 0 ? `
BRAND COLORS (USE ONLY THESE):
${brandKit.brand_colors.map((c, i) => `- ${c.name || `Color ${i + 1}`}: ${c.hex}`).join('\n')}

CRITICAL: ALL visuals, text overlays, backgrounds MUST use ONLY these colors.
` : ''}

${brandKit.brand_voice ? `
BRAND VOICE REQUIREMENTS:
- Tone: ${brandKit.brand_voice.tone || 'Professional'}
- Personality: ${brandKit.brand_voice.personality || 'Authentic'}
${brandKit.brand_voice.words_to_use?.length > 0 ? `- MUST USE: ${brandKit.brand_voice.words_to_use.join(', ')}` : ''}
${brandKit.brand_voice.words_to_avoid?.length > 0 ? `- NEVER USE: ${brandKit.brand_voice.words_to_avoid.join(', ')}` : ''}
` : ''}
` : ''}

═══════════════════════════════════════════════════════
SCENE DETAIL REQUIREMENTS (CRITICAL)
═══════════════════════════════════════════════════════

Each scene MUST include:

1. SETTING & ENVIRONMENT (50+ words):
   - Exact location with architectural details
   - Time of day with lighting quality description
   - Atmospheric conditions and mood
   - Environmental sounds and ambiance
   - Props and background elements with specific placement

2. VISUAL COMPOSITION (100+ words):
   - MAIN VISUAL DESCRIPTION: 200-400 word cinematic description
   - What happens second-by-second (0s, 2s, 4s, 6s, 8s)
   - Camera shot type and angle
   - Camera movement with timing and speed
   - Focus point and depth of field
   - Color palette and lighting style

3. CHARACTER DETAILS (if character present - 80+ words):
   - Physical appearance (age, ethnicity, hair, eyes, skin, body type)
   - Outfit details (specific clothing items, colors, textures)
   - Accessories (jewelry, watches, glasses, etc.)
   - Facial expression (specific, not just "confident")
   - Eye expression (what emotion shows in eyes)
   - Mouth/smile description
   - Body language and posture
   - Hand gestures with timing (e.g., "at 3 seconds")
   - Movement through the scene

4. AUDIO DESIGN:
   - Spoken narration (exact words to say)
   - Voice characteristics (tone, pace, emphasis)
   - Music mood and style
   - Sound effects with precise timing
   - Ambient sounds

5. TEXT OVERLAYS:
   - Exact text to display
   - Font style and size
   - Color and positioning
   - Animation style
   - Appear/disappear timing

6. TRANSITIONS:
   - Type of transition to next scene
   - Duration and style
   - Audio bridge if any

═══════════════════════════════════════════════════════
EXAMPLE OF GOOD vs BAD SCENE DETAIL
═══════════════════════════════════════════════════════

❌ BAD (TOO VAGUE):
"A confident woman in a sleek modern office, looking directly at the camera with excitement."

✅ GOOD (DETAILED):
"The scene opens on a sunlit modern office with floor-to-ceiling windows revealing a bustling city skyline. Sarah Mitchell, a professional woman in her early 40s with shoulder-length dark brown hair styled in loose waves, sits at a minimalist glass desk with a sleek silver MacBook. She wears a tailored navy blue blazer over a crisp white silk blouse, with a simple silver watch catching the morning light on her left wrist. Her hazel eyes are bright and engaged, with natural smile lines visible at the corners. At 0 seconds, she's reviewing something on her laptop screen, brow slightly furrowed in concentration. At 2 seconds, her expression shifts - eyes widening slightly with recognition, mouth forming a small 'ah-ha' smile. At 4 seconds, she looks up from the screen directly at the camera, her smile broadening into a warm, genuine expression that reaches her eyes, creating visible crinkle lines. Her posture shifts from slightly hunched over the laptop to upright and open. At 5 seconds, she raises her right hand in a welcoming gesture - palm up, fingers naturally relaxed, not stiff - while maintaining eye contact with the camera. The camera slowly dollies forward from a medium shot to a medium-close-up over the 8 seconds, bringing viewers into her confident presence. Behind her, the office features modern minimalist decor: a small potted succulent on the windowsill, abstract art in muted blues and grays on the white wall, and the soft blur of city buildings through the windows. Natural sunlight streams in from camera-left, creating a warm key light on her face with soft shadows that add dimension. The overall color palette is navy blues, crisp whites, warm skin tones, and the cool blue-gray of the cityscape. The atmosphere feels professional yet approachable - like a trusted advisor sharing an important insight."

═══════════════════════════════════════════════════════
NOW GENERATE ${numberOfScenes} SCENES
═══════════════════════════════════════════════════════

Create ${numberOfScenes} scenes, each EXACTLY 8 seconds long.
Each scene MUST have the level of detail shown in the GOOD example above.

Scene progression should follow this narrative arc:
- Scene 1: Hook (stop the scroll)
- Scene 2-${Math.max(2, numberOfScenes - 2)}: Build value/context
- Scene ${numberOfScenes}: Strong CTA

CRITICAL CHECKLIST BEFORE RETURNING:
✓ Each scene has 200-400 word main visual description
✓ Character details are specific (if character exists)
✓ Camera work is clearly specified
✓ Timing markers included (0s, 2s, 4s, 6s, 8s)
✓ Audio/narration matches industry voice
✓ Text overlays have exact positioning
✓ Color palette specified
✓ Sound effects timed precisely
✓ NO generic/vague descriptions`;

    const response = await base44.integrations.Core.InvokeLLM({
      prompt,
      response_json_schema: {
        type: "object",
        properties: {
          video_script: {
            type: "object",
            properties: {
              title: { 
                type: "string",
                description: "Compelling, specific title for the video"
              },
              hook: { 
                type: "string",
                description: "Scroll-stopping hook for first 2 seconds"
              },
              estimated_duration: { 
                type: "number",
                description: "Total duration in seconds"
              },
              
              // CHARACTER PROFILE (if character exists)
              character: {
                type: "object",
                properties: {
                  name: { type: "string" },
                  age: { type: "string", description: "e.g., 'Early 40s professional woman'" },
                  ethnicity: { type: "string" },
                  hair_style: { type: "string", description: "Detailed hair description" },
                  hair_color: { type: "string" },
                  eye_color: { type: "string" },
                  skin_tone: { type: "string" },
                  body_type: { type: "string" },
                  distinctive_features: { 
                    type: "array", 
                    items: { type: "string" },
                    description: "Unique identifying features"
                  },
                  outfit: { type: "string", description: "Complete outfit description" },
                  accessories: { 
                    type: "array", 
                    items: { type: "string" }
                  },
                  personality: { type: "string", description: "Character personality traits" }
                }
              },
              
              // DETAILED SCENES
              scenes: {
                type: "array",
                minItems: numberOfScenes,
                maxItems: numberOfScenes,
                items: {
                  type: "object",
                  required: [
                    "scene_number",
                    "timestamp",
                    "setting",
                    "main_visual_description",
                    "camera",
                    "audio",
                    "text_overlay"
                  ],
                  properties: {
                    scene_number: { 
                      type: "number",
                      description: "Scene number (1, 2, 3, etc.)"
                    },
                    
                    timestamp: { 
                      type: "string",
                      description: "e.g., '00:00 - 00:08'"
                    },
                    
                    // SETTING & ENVIRONMENT
                    setting: {
                      type: "object",
                      required: ["location", "time_of_day", "lighting", "atmosphere", "color_palette"],
                      properties: {
                        location: { 
                          type: "string",
                          minLength: 30,
                          description: "Detailed location description with architectural details"
                        },
                        time_of_day: { 
                          type: "string",
                          description: "e.g., 'Mid-morning with bright natural sunlight'"
                        },
                        lighting: { 
                          type: "string",
                          minLength: 30,
                          description: "Detailed lighting description including direction, quality, color temperature"
                        },
                        atmosphere: { 
                          type: "string",
                          description: "Overall mood and feeling of the scene"
                        },
                        color_palette: { 
                          type: "array",
                          items: { type: "string" },
                          minItems: 3,
                          description: "3-6 specific colors used in this scene"
                        },
                        props: {
                          type: "array",
                          items: {
                            type: "object",
                            properties: {
                              name: { type: "string" },
                              description: { type: "string" },
                              placement: { type: "string" }
                            }
                          },
                          description: "Physical objects in the scene"
                        }
                      }
                    },
                    
                    // MAIN VISUAL DESCRIPTION (CRITICAL - MUST BE DETAILED)
                    main_visual_description: { 
                      type: "string",
                      minLength: 800,
                      description: "CRITICAL: 200-400 WORD cinematic description. Describe what happens second-by-second (0s, 2s, 4s, 6s, 8s). Include character actions, expressions, movements, camera work, props, lighting changes. Paint a complete picture of the entire 8 seconds."
                    },
                    
                    // CAMERA WORK
                    camera: {
                      type: "object",
                      required: ["shot_type", "angle", "movement", "focus_point"],
                      properties: {
                        shot_type: { 
                          type: "string",
                          enum: ["extreme-wide", "wide", "full", "medium", "medium-close-up", "close-up", "extreme-close-up"],
                          description: "Type of camera shot"
                        },
                        angle: { 
                          type: "string",
                          enum: ["eye-level", "low-angle", "high-angle", "overhead", "dutch-tilt"],
                          description: "Camera angle"
                        },
                        movement: { 
                          type: "string",
                          enum: ["static", "pan-left", "pan-right", "tilt-up", "tilt-down", "dolly-forward", "dolly-back", "zoom-in", "zoom-out", "tracking"],
                          description: "Camera movement type"
                        },
                        movement_speed: {
                          type: "string",
                          enum: ["very-slow", "slow", "medium", "fast", "very-fast"]
                        },
                        movement_timing: {
                          type: "string",
                          description: "When movement starts/ends, e.g., 'Begins at 1s, completes at 7s'"
                        },
                        focus_point: { 
                          type: "string",
                          minLength: 20,
                          description: "What the camera focuses on"
                        }
                      }
                    },
                    
                    // CHARACTER PERFORMANCE (if character present)
                    character_performance: {
                      type: "object",
                      properties: {
                        action: { 
                          type: "string",
                          minLength: 30,
                          description: "Detailed description of character's actions throughout the 8 seconds"
                        },
                        facial_expression: { 
                          type: "string",
                          minLength: 20,
                          description: "Specific facial expression (not just 'confident' or 'happy')"
                        },
                        eye_expression: { 
                          type: "string",
                          description: "What emotion/engagement shows in the eyes"
                        },
                        mouth_expression: {
                          type: "string",
                          description: "Smile type, mouth position, teeth visible, etc."
                        },
                        gestures: {
                          type: "array",
                          items: {
                            type: "object",
                            properties: {
                              description: { type: "string" },
                              timing: { type: "string", description: "e.g., 'at 3 seconds'" },
                              purpose: { type: "string", description: "Why this gesture" }
                            }
                          }
                        },
                        body_language: { 
                          type: "string",
                          minLength: 30,
                          description: "Posture, hand positions, movement style"
                        },
                        positioning: {
                          type: "string",
                          description: "Where character is in frame (center, left, etc.)"
                        }
                      }
                    },
                    
                    // AUDIO DESIGN
                    audio: {
                      type: "object",
                      required: ["spoken_narration", "music", "sound_effects"],
                      properties: {
                        spoken_narration: { 
                          type: "string",
                          minLength: 10,
                          description: "EXACT words to be spoken in this scene"
                        },
                        voice_direction: {
                          type: "string",
                          description: "How narration should be delivered (tone, pace, emphasis)"
                        },
                        music: {
                          type: "object",
                          properties: {
                            mood: { type: "string" },
                            style: { type: "string" },
                            energy: { type: "string", enum: ["low", "medium", "high"] },
                            volume: { type: "string", enum: ["background", "moderate", "prominent"] }
                          }
                        },
                        sound_effects: {
                          type: "array",
                          items: {
                            type: "object",
                            properties: {
                              effect: { type: "string", description: "Type of sound effect" },
                              timing: { type: "string", description: "When it occurs, e.g., '2s'" },
                              volume: { type: "string", enum: ["subtle", "moderate", "prominent"] }
                            }
                          }
                        },
                        ambient_sound: {
                          type: "string",
                          description: "Background ambient sounds throughout scene"
                        }
                      }
                    },
                    
                    // TEXT OVERLAYS
                    text_overlay: {
                      type: "object",
                      properties: {
                        text: { 
                          type: "string",
                          description: "Exact text to display on screen"
                        },
                        font_style: { type: "string" },
                        font_size: { type: "string" },
                        color: { type: "string" },
                        position: { 
                          type: "string",
                          description: "e.g., 'bottom center', 'top right'"
                        },
                        animation: {
                          type: "string",
                          enum: ["none", "fade-in", "slide-up", "slide-down", "typewriter", "zoom-in"]
                        },
                        timing: {
                          type: "object",
                          properties: {
                            appear: { type: "string", description: "When text appears, e.g., '1s'" },
                            disappear: { type: "string", description: "When text disappears, e.g., '7s'" }
                          }
                        }
                      }
                    },
                    
                    // TRANSITION
                    transition: {
                      type: "object",
                      properties: {
                        type: { 
                          type: "string",
                          enum: ["cut", "fade", "dissolve", "wipe", "zoom", "blur"],
                          description: "Transition to next scene"
                        },
                        duration: { 
                          type: "string",
                          description: "e.g., '0.5s'"
                        },
                        description: {
                          type: "string",
                          description: "How the transition works"
                        }
                      }
                    },
                    
                    // NARRATIVE PURPOSE
                    narrative_purpose: {
                      type: "string",
                      description: "What this scene accomplishes in the story"
                    },
                    
                    emotional_beat: {
                      type: "string",
                      description: "Emotional goal of this scene"
                    }
                  }
                }
              },
              
              // CAPTIONS
              captions: {
                type: "object",
                properties: {
                  full_transcript: { 
                    type: "string",
                    description: "Complete transcript of all spoken words"
                  },
                  srt_format: { 
                    type: "string",
                    description: "SRT subtitle format with timing"
                  }
                }
              },
              
              // VISUAL BRIEF
              visual_brief: {
                type: "object",
                properties: {
                  overall_style: { 
                    type: "string",
                    description: "Overall visual aesthetic of the video"
                  },
                  color_palette: { 
                    type: "array", 
                    items: { type: "string" },
                    description: "Main colors used throughout video"
                  },
                  key_visual_elements: { 
                    type: "array", 
                    items: { type: "string" },
                    description: "Recurring visual motifs"
                  },
                  lighting_style: {
                    type: "string",
                    description: "Overall lighting approach"
                  },
                  brand_integration: {
                    type: "string",
                    description: "How brand elements are incorporated"
                  }
                }
              },
              
              // CALL TO ACTION
              cta: {
                type: "object",
                properties: {
                  text: { 
                    type: "string",
                    description: "Exact CTA text"
                  },
                  placement: { 
                    type: "string",
                    description: "When/where CTA appears"
                  },
                  visual_treatment: {
                    type: "string",
                    description: "How CTA is presented visually"
                  }
                }
              },
              
              // METADATA
              metadata: {
                type: "object",
                properties: {
                  suggested_caption: { 
                    type: "string",
                    description: "Social media caption"
                  },
                  hashtags: { 
                    type: "array", 
                    items: { type: "string" },
                    description: "Relevant hashtags"
                  },
                  target_audience: {
                    type: "string",
                    description: "Who this video is for"
                  },
                  key_message: {
                    type: "string",
                    description: "Main takeaway"
                  }
                }
              }
            },
            required: ["title", "hook", "scenes", "captions", "visual_brief", "cta", "metadata"]
          }
        },
        required: ["video_script"]
      }
    });

    return Response.json(response);
  } catch (error) {
    console.error('Failed to generate video script:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});