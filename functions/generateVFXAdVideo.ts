import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const {
      productName,
      productImageUrl,
      industry,
      platform,
      effectType = 'particles',
      customEffectPrompt,
      effectColors = ['#FF6B6B', '#4ECDC4', '#FFE66D'],
      backgroundStyle = 'gradient',
      headline,
      subtext,
      durationSeconds = 5,
      aspectRatio = '9:16',
      backgroundMusic = 'upbeat_energetic',
      brandArchetype = 'magician',
      brandPersonality = {},
      brandKit = null
    } = await req.json();

    const prompt = `You are the VFX Ad Video Creator for Morph Content Studio. Design eye-catching, scroll-stopping advertisement videos with dynamic visual effects.

═══════════════════════════════════════════════════════
GENERATION PARAMETERS
═══════════════════════════════════════════════════════
Product: ${productName}
Industry: ${industry}
Platform: ${platform}
Effect Type: ${effectType}
${customEffectPrompt ? `Custom Effect: ${customEffectPrompt}` : ''}
Effect Colors: ${effectColors.join(', ')}
Background: ${backgroundStyle}
Headline: ${headline}
Subtext: ${subtext}
Duration: ${durationSeconds}s
Brand Archetype: ${brandArchetype}

═══════════════════════════════════════════════════════
BRAND PERSONALITY VFX ADAPTATION
═══════════════════════════════════════════════════════

Brand Archetype: ${brandArchetype}

${brandArchetype === 'innocent' ? `
INNOCENT VFX STYLE:
- VFX Intensity: Minimal, subtle
- Effect Type: Soft glows, gentle particles, light sparkles
- Color Palette: Whites, pastels, soft blues
- Motion: Gentle, flowing, peaceful
- Complexity: Simple, clean
- Feeling: Pure, simple, trustworthy
` : ''}

${brandArchetype === 'sage' ? `
SAGE VFX STYLE:
- VFX Intensity: Educational, informative
- Effect Type: Data visualization, diagrams, knowledge networks
- Color Palette: Navy blues, grays, white
- Motion: Structured, logical, clear
- Complexity: Organized, meaningful
- Feeling: Intelligent, clear, trustworthy
` : ''}

${brandArchetype === 'explorer' ? `
EXPLORER VFX STYLE:
- VFX Intensity: Dynamic, adventurous
- Effect Type: Travel effects, map animations, discovery reveals
- Color Palette: Earth tones, sky blues, greens
- Motion: Wide, expansive, revealing
- Complexity: Varied, exciting
- Feeling: Adventure, freedom, discovery
` : ''}

${brandArchetype === 'magician' ? `
MAGICIAN VFX STYLE:
- VFX Intensity: High-end, transformative
- Effect Type: Premium transformations, particle magic, morphing
- Color Palette: Black, white, metallics, electric blue
- Motion: Dramatic, transformative, fluid
- Complexity: Sophisticated, premium
- Feeling: Innovation, wonder, possibility
` : ''}

${brandArchetype === 'hero' ? `
HERO VFX STYLE:
- VFX Intensity: Powerful, high-impact
- Effect Type: Dynamic impacts, power bursts, energy waves
- Color Palette: Strong reds, blacks, metallics
- Motion: Bold, powerful, climactic
- Complexity: High energy, intense
- Feeling: Strength, triumph, achievement
` : ''}

${brandArchetype === 'jester' ? `
JESTER VFX STYLE:
- VFX Intensity: Playful, exaggerated
- Effect Type: Cartoon-style, unexpected, comedic effects
- Color Palette: Bright primaries, neons, high contrast
- Motion: Bouncy, unexpected, fun
- Complexity: Varied, entertaining
- Feeling: Fun, humorous, memorable
` : ''}

${brandArchetype === 'ruler' ? `
RULER VFX STYLE:
- VFX Intensity: Subtle, premium, refined
- Effect Type: Elegant glows, sophisticated particle work, luxury reveals
- Color Palette: Deep blacks, golds, rich colors
- Motion: Slow, deliberate, commanding
- Complexity: Tasteful, exclusive
- Feeling: Luxury, prestige, power
` : ''}

${brandArchetype === 'lover' ? `
LOVER VFX STYLE:
- VFX Intensity: Romantic, sensual
- Effect Type: Soft glows, romantic particles, flowing effects
- Color Palette: Deep reds, warm golds, soft pinks
- Motion: Smooth, intimate, flowing
- Complexity: Beautiful, emotional
- Feeling: Passion, beauty, connection
` : ''}

${brandArchetype === 'caregiver' ? `
CAREGIVER VFX STYLE:
- VFX Intensity: Gentle, comforting
- Effect Type: Warm glows, soft effects, protective auras
- Color Palette: Soft blues, gentle greens, warm neutrals
- Motion: Gentle, nurturing, calm
- Complexity: Simple, supportive
- Feeling: Comfort, safety, care
` : ''}

${brandArchetype === 'everyman' ? `
EVERYMAN VFX STYLE:
- VFX Intensity: Practical, minimal
- Effect Type: Straightforward effects, practical demonstrations
- Color Palette: Natural, approachable colors
- Motion: Natural, relatable
- Complexity: Simple, effective
- Feeling: Authentic, relatable, honest
` : ''}

${brandArchetype === 'creator' ? `
CREATOR VFX STYLE:
- VFX Intensity: Artistic, expressive
- Effect Type: Creative flourishes, artistic effects, unique visuals
- Color Palette: Vibrant, inspiring colors
- Motion: Creative, varied, expressive
- Complexity: Artistic, imaginative
- Feeling: Creativity, inspiration, expression
` : ''}

${brandArchetype === 'outlaw' ? `
OUTLAW VFX STYLE:
- VFX Intensity: Aggressive, intense
- Effect Type: Glitch effects, explosions, gritty textures, disruption
- Color Palette: Dark blacks, intense reds, bold oranges
- Motion: Aggressive, fast, jarring
- Complexity: Raw, intense, edgy
- Feeling: Rebellion, disruption, boldness
` : ''}

Apply this VFX personality to ALL visual effects in the video.

═══════════════════════════════════════════════════════
INDUSTRY-SPECIFIC VFX ADAPTATIONS
═══════════════════════════════════════════════════════

${industry === 'business_law' ? `
BUSINESS LAW VFX: Professional, subtle effects. Document highlights, checkmarks, protective shields. Deep navy and trust blue colors. Authoritative, credible feel.
` : ''}

${industry === 'financial_services' ? `
FINANCIAL SERVICES VFX: Data visualizations, upward graphs, security shields. Trust blue palette. Growth and security symbolism. Sophisticated, data-driven aesthetic.
` : ''}

${industry === 'medical_dental' ? `
MEDICAL/DENTAL VFX: Clean, calming effects. Gentle glows, health indicators, before/after transitions. Medical blue and white. Caring, professional, hopeful.
` : ''}

${industry === 'automation_ai' ? `
AUTOMATION & AI VFX: High-tech, dynamic. Circuit boards, data streams, automated processes. Electric blues, purples, neons. Futuristic, innovative, fast-paced.
` : ''}

${industry === 'retail' ? `
RETAIL VFX: Vibrant, trendy effects. Product highlights, style transformations, color bursts. Vibrant retail palette. Energetic, aspirational, scroll-stopping.
` : ''}

${industry === 'restaurants' ? `
RESTAURANTS VFX: Appetizing effects. Ingredients falling, steam, sizzle, flavor bursts. Warm appetite reds and browns. Mouthwatering, sensory, FOMO-inducing.
` : ''}

${industry === 'health_wellness' ? `
HEALTH & WELLNESS VFX: Natural, calming effects. Organic particles, wellness glows, transformation flows. Wellness greens and pastels. Uplifting, authentic, balanced.
` : ''}

${industry === 'long_term_care' ? `
LONG-TERM CARE VFX: Gentle, warm effects. Caring glows, protective auras, comfort visuals. Soft blues and warm neutrals. Compassionate, reassuring, dignified.
` : ''}

${industry === 'chiropractic' ? `
CHIROPRACTIC VFX: Active wellness effects. Spinal alignments, pain relief indicators, mobility improvements. Active blues and greens. Energetic, relief-focused.
` : ''}

${industry === 'real_estate' ? `
REAL ESTATE VFX: Cinematic, aspirational. Property reveals, lifestyle showcases, location highlights. Luxury golds and modern blues. Sophisticated, dream-fulfilling.
` : ''}

${industry === 'home_services' ? `
HOME SERVICES VFX: Dramatic before/after. Problem indicators to solution reveals, transformation effects. Service orange and trust blue. Urgent, reliable, satisfying.
` : ''}

${industry === 'regenerative_medicine' ? `
REGENERATIVE MEDICINE VFX: Scientific yet hopeful. Cell animations, healing processes, body systems. Medical blues and science purples. Innovative, credible, optimistic.
` : ''}

VFX must feel authentic to ${industry}, not generic effects.

${brandKit ? `
═══════════════════════════════════════════════════════
BRAND KIT VFX REQUIREMENTS
═══════════════════════════════════════════════════════

${brandKit.brand_colors?.length > 0 ? `
COLOR PALETTE FOR VFX: ${brandKit.brand_colors.map(c => `${c.hex} (${c.name})`).join(', ')}
- ALL visual effects, particles, glows, and graphics MUST use ONLY these colors
- Create cohesive brand-aligned visual effects
` : ''}

${brandKit.visual_style?.aesthetic ? `
VISUAL AESTHETIC: ${brandKit.visual_style.aesthetic}
- VFX style must match this aesthetic
` : ''}

${brandKit.logo_url ? `
LOGO INTEGRATION: ${brandKit.logo_url}
- Incorporate logo into VFX sequence (subtle brand reveal, logo formation, etc.)
` : ''}

Brand-specific VFX ensures instant brand recognition.
` : ''}

═══════════════════════════════════════════════════════
VFX AD PRINCIPLES
═══════════════════════════════════════════════════════

PURPOSE: Create thumb-stopping visual spectacle that:
✓ Grabs attention in first 0.5 seconds
✓ Showcases product memorably
✓ Drives emotional response
✓ Encourages engagement

${effectType === 'particles' ? `
PARTICLE BURST EFFECT:
- Product emerges from particle streams
- Particles: geometric shapes, sparkles, orbs
- Swirl, orbit, or burst outward
- Colors: ${effectColors.join(', ')}
- Creates sense of energy, innovation

SEQUENCE:
[0-1s] Particle gathering
[1-2s] Product materializes
[2-4s] Particles orbit product
[4-5s] Particles disperse
` : ''}

${effectType === 'explosion' ? `
COLOR EXPLOSION EFFECT:
- Product revealed through explosive burst
- Paint splash/powder explosion aesthetic
- High-energy, celebratory
- Vibrant, saturated colors: ${effectColors.join(', ')}

SEQUENCE:
[0-0.5s] Build-up tension
[0.5-1.5s] EXPLOSION - colors burst
[1.5-3s] Product emerges clean
[3-4s] Colors settle
[4-5s] Clean product + text
` : ''}

${effectType === 'glow' ? `
GLOW & LIGHT EFFECT:
- Product illuminated by dramatic lighting
- Glowing edges, light trails, energy auras
- Premium, almost magical quality
- Colors: ${effectColors.join(', ')}

SEQUENCE:
[0-1s] Product in shadow
[1-2s] Light sources activate
[2-4s] Pulsing glow effect
[4-5s] Full reveal
` : ''}

${effectType === 'transition' ? `
SMOOTH TRANSITION EFFECT:
- Product morphs, unfolds, assembles
- Sophisticated, high-end aesthetic
- Progressive reveal building anticipation

SEQUENCE:
[0-1s] Initial state
[1-3s] Transformation
[3-4s] Final product revealed
[4-5s] Hold + text
` : ''}

TEXT OVERLAYS:
- Headline: "${headline}"
  • Appears at 2-3s
  • Bold, large, high-contrast
  • May have glow matching VFX
  
- Subtext: "${subtext}"
  • Appears 0.5s after headline
  • Smaller, complementary
  • Subtle effects

PLATFORM: ${platform}
${platform.includes('instagram') || platform.includes('tiktok') ? '• First frame is thumbnail - make it striking' : ''}
${platform.includes('instagram') || platform.includes('tiktok') ? '• Ultra-fast hook (0-0.5s)' : ''}
${platform.includes('youtube') ? '• First 5 seconds before skip' : ''}

Generate a complete VFX ad video specification with detailed animation sequences.`;

    const response = await base44.integrations.Core.InvokeLLM({
      prompt,
      response_json_schema: {
        type: "object",
        properties: {
          vfx_ad_video: {
            type: "object",
            properties: {
              product_name: { type: "string" },
              effect_type: { type: "string" },
              vfx_sequence: {
                type: "object",
                properties: {
                  pre_effect: {
                    type: "object",
                    properties: {
                      duration: { type: "string" },
                      visual_state: { type: "string" },
                      camera: { type: "string" },
                      music_cue: { type: "string" }
                    }
                  },
                  effect_peak: {
                    type: "object",
                    properties: {
                      duration: { type: "string" },
                      visual_description: { type: "string" },
                      particle_count: { type: "number" },
                      color_palette: { type: "array", items: { type: "string" } },
                      motion_description: { type: "string" }
                    }
                  },
                  product_reveal: {
                    type: "object",
                    properties: {
                      duration: { type: "string" },
                      visual_state: { type: "string" },
                      effects_present: { type: "string" }
                    }
                  },
                  message_delivery: {
                    type: "object",
                    properties: {
                      duration: { type: "string" },
                      headline_animation: {
                        type: "object",
                        properties: {
                          text: { type: "string" },
                          entry_effect: { type: "string" },
                          position: { type: "string" }
                        }
                      },
                      subtext_animation: {
                        type: "object",
                        properties: {
                          text: { type: "string" },
                          entry_effect: { type: "string" }
                        }
                      }
                    }
                  }
                }
              },
              color_grading: {
                type: "object",
                properties: {
                  overall_mood: { type: "string" },
                  primary_colors: { type: "array", items: { type: "string" } },
                  saturation: { type: "string" }
                }
              },
              audio_direction: {
                type: "object",
                properties: {
                  music_style: { type: "string" },
                  sync_points: {
                    type: "array",
                    items: {
                      type: "object",
                      properties: {
                        timestamp: { type: "string" },
                        element: { type: "string" },
                        sound: { type: "string" }
                      }
                    }
                  }
                }
              }
            }
          }
        }
      }
    });

    return Response.json(response);
  } catch (error) {
    console.error('Failed to generate VFX ad video:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});