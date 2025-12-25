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

Brand Archetype: ${brandArchetype}
Energy Level: ${brandPersonality.energy || 'moderate'}
${brandPersonality.colorPalette ? `Color Palette: ${brandPersonality.colorPalette.slice(0, 4).join(', ')}` : ''}

PERSONALITY-DRIVEN DECISIONS:

${brandArchetype === 'innocent' ? `
INNOCENT BRAND VIDEO GUIDELINES:
- Visual Style: Clean, minimal, light and airy
- Color Palette: Whites, pastels, soft blues (#F5F5F5, #E8F4F8, #FFE5CC)
- Pacing: Gentle, unhurried, flowing
- Music: Acoustic, uplifting, positive
- Transitions: Soft fades, gentle movements
- Text: Rounded sans-serif, simple animations
- VFX: Minimal, subtle if any
- Voiceover: Warm, sincere, reassuring
- Overall Feeling: Pure, simple, trustworthy
` : ''}

${brandArchetype === 'sage' ? `
SAGE BRAND VIDEO GUIDELINES:
- Visual Style: Clear, informative, structured
- Color Palette: Navy blues, grays, white (#2C3E50, #7F8C8D, #ECF0F1)
- Pacing: Thoughtful, measured, educational
- Music: Ambient, contemplative, minimal
- Transitions: Smooth, logical progressions
- Text: Clean serif or sans-serif, clear hierarchy
- VFX: Educational diagrams, data visualization
- Voiceover: Knowledgeable, clear, authoritative
- Overall Feeling: Wisdom, expertise, understanding
` : ''}

${brandArchetype === 'explorer' ? `
EXPLORER BRAND VIDEO GUIDELINES:
- Visual Style: Adventurous, dynamic, expansive
- Color Palette: Earth tones, greens, sky blues (#8B4513, #2E8B57, #87CEEB)
- Pacing: Dynamic, discovery-driven, exciting
- Music: Adventurous orchestral, world music
- Transitions: Wide sweeps, zoom outs, reveals
- Text: Strong sans-serif, bold movements
- VFX: Travel effects, map animations, journey visuals
- Voiceover: Enthusiastic, courageous, inspiring
- Overall Feeling: Freedom, discovery, independence
` : ''}

${brandArchetype === 'magician' ? `
MAGICIAN BRAND VIDEO GUIDELINES:
- Visual Style: Sleek, futuristic, transformative
- Color Palette: Black, white, metallics, accent color (#000000, #FFFFFF, #0071E3)
- Pacing: Dramatic builds to transformation moments
- Music: Cinematic orchestral, modern electronic
- Transitions: Magical transforms, particle effects
- Text: Minimal modern sans, light effects
- VFX: High-end, premium transformations
- Voiceover: Visionary, confident, inspiring
- Overall Feeling: Innovation, wonder, possibility
` : ''}

${brandArchetype === 'hero' ? `
HERO BRAND VIDEO GUIDELINES:
- Visual Style: Bold, powerful, action-oriented
- Color Palette: Strong reds, blacks, metallics (#D32F2F, #212121, #C0C0C0)
- Pacing: Fast, intense, climactic
- Music: Epic orchestral, powerful percussion
- Transitions: Quick cuts, impact transitions
- Text: Bold all-caps, strong presence
- VFX: Dynamic, powerful, high-impact
- Voiceover: Strong, motivating, determined
- Overall Feeling: Courage, achievement, triumph
` : ''}

${brandArchetype === 'jester' ? `
JESTER BRAND VIDEO GUIDELINES:
- Visual Style: Bold, playful, unexpected
- Color Palette: Bright primaries, neons, high contrast (#FF6B35, #F7B801, #00CFFF)
- Pacing: Fast, quick cuts, comedy timing
- Music: Upbeat, quirky, fun
- Transitions: Jump cuts, cartoon-style, unexpected
- Text: Bold varied fonts, meme aesthetics
- VFX: Used for humor, exaggerated
- Voiceover: Humorous, self-aware, energetic
- Overall Feeling: Fun, entertaining, memorable
` : ''}

${brandArchetype === 'ruler' ? `
RULER BRAND VIDEO GUIDELINES:
- Visual Style: Luxury, prestigious, refined
- Color Palette: Deep blacks, metallics, rich colors (#1A1A1A, #C0A080, #8B0000)
- Pacing: Slow, deliberate, commanding
- Music: Classical, epic orchestral, sophisticated
- Transitions: Elegant dissolves, regal movements
- Text: Classic serif, minimal, refined
- VFX: Tasteful, subtle, premium only
- Voiceover: Authoritative, distinguished, powerful
- Overall Feeling: Prestige, exclusivity, power
` : ''}

${brandArchetype === 'lover' ? `
LOVER BRAND VIDEO GUIDELINES:
- Visual Style: Sensual, intimate, beautiful
- Color Palette: Deep reds, warm golds, soft pinks (#C41E3A, #D4AF37, #FFB6C1)
- Pacing: Smooth, romantic, flowing
- Music: Romantic, passionate, emotional
- Transitions: Soft dissolves, intimate zooms
- Text: Elegant script or modern serif, flowing
- VFX: Soft glows, romantic particles
- Voiceover: Warm, intimate, emotional
- Overall Feeling: Passion, connection, beauty
` : ''}

${brandArchetype === 'caregiver' ? `
CAREGIVER BRAND VIDEO GUIDELINES:
- Visual Style: Warm, nurturing, comforting
- Color Palette: Soft blues, gentle greens, warm neutrals (#B0C4DE, #90EE90, #F5DEB3)
- Pacing: Gentle, reassuring, calm
- Music: Soft piano, acoustic, soothing
- Transitions: Gentle fades, caring movements
- Text: Soft rounded fonts, approachable
- VFX: Gentle, warm glows, soft effects
- Voiceover: Caring, empathetic, supportive
- Overall Feeling: Safety, compassion, support
` : ''}

${brandArchetype === 'everyman' ? `
EVERYMAN BRAND VIDEO GUIDELINES:
- Visual Style: Relatable, down-to-earth, authentic
- Color Palette: Natural, approachable colors (#8B7355, #6B8E23, #4682B4)
- Pacing: Conversational, natural, comfortable
- Music: Friendly pop, acoustic, familiar
- Transitions: Simple cuts, natural flow
- Text: Friendly sans-serif, casual
- VFX: Minimal, practical only
- Voiceover: Friendly, relatable, honest
- Overall Feeling: Belonging, authenticity, trust
` : ''}

${brandArchetype === 'creator' ? `
CREATOR BRAND VIDEO GUIDELINES:
- Visual Style: Artistic, imaginative, expressive
- Color Palette: Vibrant, inspiring colors (#FF6F61, #6A5ACD, #FFD700)
- Pacing: Creative, varied, expressive
- Music: Inspirational, artistic, diverse
- Transitions: Creative, artistic effects
- Text: Unique, expressive fonts
- VFX: Artistic, creative flourishes
- Voiceover: Passionate, imaginative, inspiring
- Overall Feeling: Creativity, expression, innovation
` : ''}

${brandArchetype === 'outlaw' ? `
OUTLAW BRAND VIDEO GUIDELINES:
- Visual Style: Edgy, rebellious, disruptive
- Color Palette: Dark, intense, bold (#000000, #8B0000, #FF4500)
- Pacing: Aggressive, intense, confrontational
- Music: Rock, heavy electronic, intense
- Transitions: Hard cuts, glitch effects, aggressive
- Text: Bold, distressed, impactful
- VFX: Gritty, raw, intense
- Voiceover: Rebellious, bold, unapologetic
- Overall Feeling: Revolution, disruption, freedom
` : ''}

Apply these personality traits to EVERY creative decision in the video.
Make the video feel authentically ${brandArchetype}.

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