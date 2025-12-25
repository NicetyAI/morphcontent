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
      brandPersonality = {}
    } = await req.json();

    // Get industry voice guide
    const industryVoiceGuides = {
      business_law: 'Authoritative expert who simplifies complex legal matters. Professional yet accessible. Emphasizes risk prevention and business protection.',
      financial_services: 'Trusted financial advisor voice. Sophisticated but clear. Focus on security, growth, and smart money decisions.',
      medical_dental: 'Caring healthcare professional. Empathetic, clear, and reassuring. Prioritize patient comfort and health outcomes.',
      automation_ai: 'Innovative tech expert. Bold and forward-thinking. Emphasize efficiency gains and competitive advantage.',
      retail: 'Enthusiastic brand advocate. Friendly and relatable. Focus on lifestyle benefits and customer satisfaction.',
      restaurants: 'Passionate food enthusiast. Warm and inviting. Create appetite appeal and memorable dining experiences.',
      health_wellness: 'Supportive wellness coach. Encouraging and authentic. Focus on sustainable lifestyle changes.',
      long_term_care: 'Compassionate caregiver. Patient and understanding. Emphasize dignity, safety, and quality of life.',
      chiropractic: 'Active wellness expert. Confident and reassuring. Focus on pain relief and improved mobility.',
      real_estate: 'Knowledgeable property advisor. Professional yet personable. Emphasize lifestyle and investment value.',
      home_services: 'Reliable service professional. Straightforward and trustworthy. Focus on solving problems quickly.',
      regenerative_medicine: 'Medical innovator. Professional and hopeful. Balance scientific credibility with patient outcomes.'
    };

    const industryVoiceGuide = industryVoiceGuides[industry] || 'Expert in your field. Professional, clear, and engaging.';

    // Build comprehensive prompt
    const prompt = `You are the Video Script Generator for Morph Content Studio's Video Generation Manager. Create viral-ready, platform-optimized video scripts.

═══════════════════════════════════════════════════════
GENERATION PARAMETERS
═══════════════════════════════════════════════════════
Topic: ${topic}
Industry: ${industry}
Platform: ${platform}
Aspect Ratio: ${aspectRatio}
Duration Target: ${durationSeconds} seconds
Video Style: ${videoStyle}
Background Music: ${backgroundMusic}
Tone: ${tone}
Pacing: ${pacing || brandPersonality.energy || 'moderate'}
Brand Archetype: ${brandArchetype}

═══════════════════════════════════════════════════════
BRAND PERSONALITY INTEGRATION
═══════════════════════════════════════════════════════
${brandPersonality.archetypeData ? `
Visual Style: ${brandPersonality.visualStyle}
Music Style: ${brandPersonality.musicStyle}
Transition Style: ${brandPersonality.transitionStyle}
Voiceover Tone: ${brandPersonality.voiceoverTone}
Energy Level: ${brandPersonality.energy}
Color Palette: ${brandPersonality.colorPalette?.slice(0, 4).join(', ')}

Apply this brand personality throughout the video:
- Use ${brandPersonality.transitionStyle.replace('_', ' ')} for scene transitions
- Match voiceover tone to ${brandPersonality.voiceoverTone}
- Visual aesthetic should reflect ${brandPersonality.visualStyle.replace('_', ' ')}
- Overall energy level: ${brandPersonality.energy}
` : ''}

═══════════════════════════════════════════════════════
INDUSTRY VOICE FOUNDATION
═══════════════════════════════════════════════════════
${industryVoiceGuide}

Your script MUST sound like an expert in this industry, not generic AI.

═══════════════════════════════════════════════════════
PLATFORM OPTIMIZATION
═══════════════════════════════════════════════════════

${platform.includes('instagram') || platform.includes('tiktok') ? `
INSTAGRAM REELS / TIKTOK REQUIREMENTS:
✓ HOOK: First 1-2 seconds MUST stop the scroll
✓ PACING: Scene change every 2-3 seconds
✓ TEXT OVERLAYS: Critical - 80% watch without sound
✓ LENGTH: 15-45 seconds sweet spot

HOOK FORMULAS:
- Question Hook: "Are you making this mistake?"
- Stat Shock: "X% of [audience] don't know this"
- Bold Statement: "Stop [action]. Do this instead"

SCRIPT STRUCTURE:
[0-2 sec] HOOK - Visual + Text
[3-8 sec] SETUP - Problem/context
[9-20 sec] VALUE - Solution (3-5 points)
[21-25 sec] CTA - Next action
` : ''}

${platform.includes('youtube') ? `
YOUTUBE SHORTS REQUIREMENTS:
✓ HOOK: First 3 seconds critical
✓ LOOPABLE: Should make sense if it loops
✓ VALUE: Maximum value in 15-60 seconds
✓ END SCREEN: Encourage subscription
` : ''}

═══════════════════════════════════════════════════════
RETURN THIS EXACT JSON STRUCTURE
═══════════════════════════════════════════════════════

Generate a video script with:
- Compelling title
- Strong hook
- 4-6 detailed scenes with timestamps, visuals, spoken script, text overlays
- Full captions with SRT format
- Visual brief with color palette and style
- Text overlay suggestions with timing
- Clear CTA
- Social media metadata

Focus on authentic ${industry} expertise, ${platform} optimization, and ${brandArchetype} brand personality.`;

    const response = await base44.integrations.Core.InvokeLLM({
      prompt,
      response_json_schema: {
        type: "object",
        properties: {
          video_script: {
            type: "object",
            properties: {
              title: { type: "string" },
              hook: { type: "string" },
              estimated_duration: { type: "number" },
              scenes: {
                type: "array",
                items: {
                  type: "object",
                  properties: {
                    scene_number: { type: "number" },
                    timestamp: { type: "string" },
                    visual_description: { type: "string" },
                    spoken_script: { type: "string" },
                    text_overlay: { type: "string" },
                    transition: { type: "string" },
                    music_cue: { type: "string" }
                  }
                }
              },
              captions: {
                type: "object",
                properties: {
                  full_transcript: { type: "string" },
                  srt_format: { type: "string" }
                }
              },
              visual_brief: {
                type: "object",
                properties: {
                  overall_style: { type: "string" },
                  color_palette: { type: "array", items: { type: "string" } },
                  key_visual_elements: { type: "array", items: { type: "string" } }
                }
              },
              cta: {
                type: "object",
                properties: {
                  text: { type: "string" },
                  placement: { type: "string" }
                }
              },
              metadata: {
                type: "object",
                properties: {
                  suggested_caption: { type: "string" },
                  hashtags: { type: "array", items: { type: "string" } }
                }
              }
            }
          }
        }
      }
    });

    return Response.json(response);
  } catch (error) {
    console.error('Failed to generate text-to-reel video:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});