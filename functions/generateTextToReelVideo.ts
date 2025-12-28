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
${characterDescription ? `Character Description: ${characterDescription}` : ''}
${locationBackground ? `Location/Background: ${locationBackground}` : ''}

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
INDUSTRY-SPECIFIC VIDEO GUIDELINES
═══════════════════════════════════════════════════════

${industry === 'business_law' ? `
BUSINESS LAW VIDEO:
Voice: Professional, authoritative, protective
Visual: Clean, data-forward, credible
Colors: Deep navy (#1A1A2E), professional grays, trust blue
Music: Corporate professional, minimal ambient
Pacing: Moderate, measured, deliberate

Focus: Risk prevention, costly mistakes, legal frameworks, compliance
Avoid: Fear without solutions, jargon, overly casual tone
Hook: "Before you sign that contract, check these 3 clauses:"
` : ''}

${industry === 'financial_services' ? `
FINANCIAL SERVICES VIDEO:
Voice: Professional, protective, strategic
Visual: Sophisticated, data-driven, trustworthy
Colors: Trust blues (#003A70, #0066CC), clean whites
Music: Corporate professional, inspirational
Pacing: Measured, allows comprehension

Focus: ROI, specific numbers, long-term planning, security
Avoid: Get-rich-quick, guaranteed returns, complex jargon
Hook: "I reviewed 500+ retirement plans. 90% get this wrong:"
` : ''}

${industry === 'medical_dental' ? `
MEDICAL/DENTAL VIDEO:
Voice: Professional yet warm, caring, reassuring
Visual: Clean, clinical yet approachable
Colors: Medical blues (#4A90E2), clean whites, calming teals
Music: Calming, hopeful, professional
Pacing: Calm, unhurried, reassuring

Focus: Patient education, preventive care, comfort, before/after
Avoid: Fear tactics, guarantees, jargon without explanation
Hook: "Most people don't know this about gum disease:"
` : ''}

${industry === 'automation_ai' ? `
AUTOMATION & AI VIDEO:
Voice: Bold, ROI-driven, innovative, practical
Visual: Modern, tech-forward, dynamic
Colors: Electric blue (#0EA5E9), deep purple (#7C3AED), neon
Music: Upbeat energetic, corporate professional
Pacing: Fast, urgent, energetic

Focus: Time/money saved (numbers), ROI, 24/7 automation, transformation
Avoid: Technical jargon, vague "streamline", not quantifying
Hook: "Every missed call is $500 walking away. Here's what changes:"
` : ''}

${industry === 'retail' ? `
RETAIL & E-COMMERCE VIDEO:
Voice: Trendy, helpful, enthusiastic, style-forward
Visual: Vibrant, aesthetic, product-focused
Colors: Vibrant retail (#FF6B6B, #4ECDC4, #FFE66D)
Music: Upbeat pop, trendy, energetic
Pacing: Fast, scroll-stopping, dynamic

Focus: Styling tips, new arrivals, quality, limited availability
Avoid: "Cheap" language, body shaming, desperate urgency
Hook: "This $30 piece looks designer. Here's why:"
` : ''}

${industry === 'restaurants' ? `
RESTAURANTS VIDEO:
Voice: Inviting, appetizing, passionate, warm
Visual: Vibrant, close-up food porn, warm tones
Colors: Appetite reds (#E63946), warm browns, fresh colors
Music: Upbeat, cultural, appetizing
Pacing: Dynamic, mouthwatering, sensory

Focus: Sensory language (sizzle, aroma), fresh/local, chef passion
Avoid: Generic "delicious", food without story, unclear ordering
Hook: "The smell of [ingredient] [cooking] is unforgettable:"
` : ''}

${industry === 'health_wellness' ? `
HEALTH & WELLNESS VIDEO:
Voice: Encouraging, relatable, coach-like, uplifting
Visual: Natural, calming, aesthetic
Colors: Wellness greens (#A8E6CF), soft pastels, natural tones
Music: Chill lo-fi, inspirational, ambient
Pacing: Moderate, contemplative, flowing

Focus: Transformation, small wins, sustainable habits, balance
Avoid: Medical claims, shame-based, extreme approaches
Hook: "You don't need a perfect routine. Just this one shift:"
` : ''}

${industry === 'long_term_care' ? `
LONG-TERM CARE VIDEO:
Voice: Empathetic, comforting, professional, gentle
Visual: Warm, compassionate, soft lighting
Colors: Soft blues (#E8F4F8), calming greens, warm neutrals
Music: Ambient atmospheric, gentle inspirational
Pacing: Calm, slow, reassuring

Focus: Dignity, family peace of mind, compassionate care, trust
Avoid: Pushy sales, clinical coldness, over-promising
Hook: "Caring for a loved one is a journey you shouldn't walk alone:"
` : ''}

${industry === 'chiropractic' ? `
CHIROPRACTIC VIDEO:
Voice: Friendly, reassuring, direct, local expert
Visual: Active, wellness-focused, before/after
Colors: Active blues (#3498DB), health greens, energetic
Music: Upbeat energetic, inspirational
Pacing: Moderate to energetic, action-oriented

Focus: Pain relief, mobility, simple explanations, community
Avoid: Medical diagnosis claims, technical anatomy, "cure" language
Hook: "Your headaches might be coming from your spine. Here's why:"
` : ''}

${industry === 'real_estate' ? `
REAL ESTATE VIDEO:
Voice: Aspirational, professional, knowledgeable guide
Visual: Cinematic, lifestyle-focused, property showcase
Colors: Luxury golds (#C9A961), modern blues, clean whites
Music: Inspirational, sophisticated, uplifting
Pacing: Flowing, showcase-oriented, smooth

Focus: Lifestyle, neighborhood, investment value, emotional "home"
Avoid: Features without context, pressure tactics, generic language
Hook: "Imagine waking up to this view every morning:"
` : ''}

${industry === 'home_services' ? `
HOME SERVICES VIDEO:
Voice: Friendly, direct, reliable problem-solver
Visual: Real, authentic, results-focused
Colors: Service orange (#FF6B35), trust blue (#004E89)
Music: Upbeat energetic, get-it-done energy
Pacing: Fast, action-oriented, urgent when appropriate

Focus: Before/after, emergency capabilities, honest pricing, seasonal
Avoid: Scare tactics without solutions, "cheapest", hidden costs
Hook: "Your furnace will fail when it's coldest. Here's how to prevent it:"
` : ''}

${industry === 'regenerative_medicine' ? `
REGENERATIVE MEDICINE VIDEO:
Voice: Professional, hopeful, scientifically credible
Visual: Clean, scientific yet warm, innovative
Colors: Medical blues, science purples (#667EEA, #764BA2)
Music: Inspirational, ambient atmospheric
Pacing: Moderate, allows science comprehension

Focus: Science simplified, natural healing, evidence-based, hope
Avoid: Miracle cure claims, guaranteed results, aggressive marketing
Hook: "Your body has an incredible ability to heal. Here's how we support it:"
` : ''}

Apply these industry-specific guidelines to EVERY aspect of the video.

${brandKit ? `
═══════════════════════════════════════════════════════
BRAND KIT REQUIREMENTS (MANDATORY)
═══════════════════════════════════════════════════════

CRITICAL: This video MUST adhere to the following brand guidelines:

${brandKit.logo_url ? `
LOGO PLACEMENT:
- Brand logo URL: ${brandKit.logo_url}
- Position logo prominently in intro/outro
- Ensure logo is visible and properly sized
` : ''}

${brandKit.brand_colors?.length > 0 ? `
BRAND COLORS (USE THESE EXACT COLORS):
${brandKit.brand_colors.map((c, i) => `- ${c.name || `Color ${i + 1}`}: ${c.hex} (${c.usage || 'General use'})`).join('\n')}

MANDATORY: All visual elements, text overlays, backgrounds, and graphics MUST use ONLY these brand colors.
DO NOT use colors outside this palette.
` : ''}

${brandKit.typography?.primary_font || brandKit.typography?.secondary_font ? `
TYPOGRAPHY:
- Primary Font: ${brandKit.typography.primary_font || 'Default'}
- Secondary Font: ${brandKit.typography.secondary_font || 'Default'}
- Use primary font for headlines and key messages
- Use secondary font for body text and details
` : ''}

${brandKit.brand_voice?.tone || brandKit.brand_voice?.personality ? `
BRAND VOICE:
- Tone: ${brandKit.brand_voice.tone || 'Professional'}
- Personality: ${brandKit.brand_voice.personality || 'Authentic'}
${brandKit.brand_voice.key_messages?.length > 0 ? `
- Key Messages to Include:
${brandKit.brand_voice.key_messages.map(m => `  * ${m}`).join('\n')}
` : ''}
${brandKit.brand_voice.words_to_use?.length > 0 ? `
- Words to USE: ${brandKit.brand_voice.words_to_use.join(', ')}
` : ''}
${brandKit.brand_voice.words_to_avoid?.length > 0 ? `
- Words to AVOID: ${brandKit.brand_voice.words_to_avoid.join(', ')}
` : ''}
` : ''}

${brandKit.visual_style?.aesthetic || brandKit.visual_style?.mood ? `
VISUAL STYLE:
- Aesthetic: ${brandKit.visual_style.aesthetic || 'Modern'}
- Mood: ${brandKit.visual_style.mood || 'Professional'}
${brandKit.visual_style.preferred_transitions?.length > 0 ? `
- Preferred Transitions: ${brandKit.visual_style.preferred_transitions.join(', ')}
` : ''}
` : ''}

BRAND CONSISTENCY REQUIREMENT:
Every frame, transition, text overlay, and voiceover line MUST align with these brand guidelines.
This is NON-NEGOTIABLE. The video must be instantly recognizable as this brand.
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