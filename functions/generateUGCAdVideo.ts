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
      ugcStyle = 'review',
      mainMessage,
      callToAction,
      characterDescription = 'Friendly young adult, casual outfit, energetic',
      locationBackground = 'Clean desk setup, natural lighting',
      numberOfScenes = 4,
      aspectRatio = '9:16',
      durationSeconds = 30,
      backgroundMusic = 'upbeat_energetic',
      brandArchetype = 'everyman',
      brandPersonality = {},
      brandKit = null
    } = await req.json();

    const prompt = `You are the UGC Video Creator for Morph Content Studio. Generate authentic User-Generated Content style video scripts that feel like real customers sharing genuine experiences.

═══════════════════════════════════════════════════════
GENERATION PARAMETERS
═══════════════════════════════════════════════════════
Product/Service: ${productName}
Product Image: ${productImageUrl}
Industry: ${industry}
Platform: ${platform}
UGC Style: ${ugcStyle}
Main Message: ${mainMessage}
CTA: ${callToAction}
Character: ${characterDescription}
Location: ${locationBackground}
Scenes: ${numberOfScenes}
Duration: ${durationSeconds}s
Brand Archetype: ${brandArchetype}

═══════════════════════════════════════════════════════
BRAND PERSONALITY ADAPTATION FOR UGC
═══════════════════════════════════════════════════════

Brand Archetype: ${brandArchetype}

${brandArchetype === 'innocent' ? `
INNOCENT UGC CHARACTER:
- Personality: Genuine, pure-hearted, sincere
- Setting: Clean, minimal, well-lit home space
- Delivery: Honest and straightforward, no tricks
- Authenticity Level: Very high, no sales tactics
- Language: Simple, clear, positive
- Energy: Calm, warm, reassuring
` : ''}

${brandArchetype === 'sage' ? `
SAGE UGC CHARACTER:
- Personality: Knowledgeable expert, trustworthy
- Setting: Organized workspace, books/resources visible
- Delivery: Educational, clear explanations
- Authenticity Level: High, backed by knowledge
- Language: Informative, clear, helpful
- Energy: Thoughtful, measured, confident
` : ''}

${brandArchetype === 'explorer' ? `
EXPLORER UGC CHARACTER:
- Personality: Adventurous, curious, open to new
- Setting: Varied locations, outdoor elements
- Delivery: Excited about discovery
- Authenticity Level: High, genuine enthusiasm
- Language: Adventurous, discovery-focused
- Energy: Dynamic, enthusiastic, free-spirited
` : ''}

${brandArchetype === 'magician' ? `
MAGICIAN UGC CHARACTER:
- Personality: Innovative, visionary, inspiring
- Setting: Modern, tech-forward environment
- Delivery: Shows transformation dramatically
- Authenticity Level: Medium-high, polished but real
- Language: Transformative, possibility-focused
- Energy: Inspiring, confident, visionary
` : ''}

${brandArchetype === 'hero' ? `
HERO UGC CHARACTER:
- Personality: Determined, accomplished, motivating
- Setting: Active environment showing achievement
- Delivery: Confident, goal-oriented
- Authenticity Level: High, proven results
- Language: Achievement-focused, motivational
- Energy: Strong, determined, inspiring
` : ''}

${brandArchetype === 'jester' ? `
JESTER UGC CHARACTER:
- Personality: Fun, playful, entertaining
- Setting: Casual, fun environment
- Delivery: Humorous, self-aware, entertaining
- Authenticity Level: High but playful
- Language: Funny, clever, relatable
- Energy: High, playful, comedic timing
` : ''}

${brandArchetype === 'ruler' ? `
RULER UGC CHARACTER:
- Personality: Sophisticated, refined, discerning
- Setting: Upscale, minimalist, premium space
- Delivery: Polished, authoritative, curated
- Authenticity Level: Medium (curated authenticity)
- Language: Premium, exclusive, quality-focused
- Energy: Calm, commanding, sophisticated
` : ''}

${brandArchetype === 'lover' ? `
LOVER UGC CHARACTER:
- Personality: Passionate, appreciative, sensory
- Setting: Beautiful, sensual environment
- Delivery: Emotional, experiential, personal
- Authenticity Level: High, emotionally genuine
- Language: Sensory, emotional, beautiful
- Energy: Warm, passionate, intimate
` : ''}

${brandArchetype === 'caregiver' ? `
CAREGIVER UGC CHARACTER:
- Personality: Caring, supportive, nurturing
- Setting: Comfortable, warm home environment
- Delivery: Empathetic, helpful, supportive
- Authenticity Level: Very high, genuinely caring
- Language: Supportive, caring, helpful
- Energy: Gentle, warm, reassuring
` : ''}

${brandArchetype === 'everyman' ? `
EVERYMAN UGC CHARACTER:
- Personality: Relatable, down-to-earth, honest
- Setting: Normal home, everyday environment
- Delivery: Natural, conversational, real
- Authenticity Level: Maximum, highly relatable
- Language: Casual, everyday, relatable
- Energy: Comfortable, friendly, authentic
` : ''}

${brandArchetype === 'creator' ? `
CREATOR UGC CHARACTER:
- Personality: Artistic, expressive, unique
- Setting: Creative space, artistic elements
- Delivery: Passionate about craft/creation
- Authenticity Level: High, genuine creativity
- Language: Creative, imaginative, expressive
- Energy: Inspired, passionate, artistic
` : ''}

${brandArchetype === 'outlaw' ? `
OUTLAW UGC CHARACTER:
- Personality: Rebellious, bold, unfiltered
- Setting: Edgy, unconventional space
- Delivery: Direct, no-BS, provocative
- Authenticity Level: Maximum, brutally honest
- Language: Bold, disruptive, real
- Energy: Intense, rebellious, unapologetic
` : ''}

Apply this archetype personality to character, setting, and delivery style.

═══════════════════════════════════════════════════════
INDUSTRY-SPECIFIC UGC GUIDELINES
═══════════════════════════════════════════════════════

${industry === 'business_law' ? `
BUSINESS LAW UGC: Professional yet accessible attorney sharing practical legal tip. Focus on risk prevention and protecting the viewer's business.
` : ''}

${industry === 'financial_services' ? `
FINANCIAL SERVICES UGC: Trusted advisor sharing money-saving insight. Emphasize security, long-term planning, specific ROI numbers.
` : ''}

${industry === 'medical_dental' ? `
MEDICAL/DENTAL UGC: Caring healthcare provider educating patients. Warm, reassuring tone. Focus on comfort, preventive care, patient empowerment.
` : ''}

${industry === 'automation_ai' ? `
AUTOMATION & AI UGC: Excited business owner sharing time/money saved. Show specific numbers (hours saved, cost reduced). Before/after workflow emphasis.
` : ''}

${industry === 'retail' ? `
RETAIL UGC: Excited shopper unboxing/trying on. Focus on fit, quality, styling versatility. Relatable, trendy, honest opinion style.
` : ''}

${industry === 'restaurants' ? `
RESTAURANTS UGC: Diner experiencing amazing food. Sensory reactions (taste, aroma). Show food close-up, genuine excitement, appetite appeal.
` : ''}

${industry === 'health_wellness' ? `
HEALTH & WELLNESS UGC: Person sharing wellness journey. Authentic transformation story, sustainable habits, small wins, relatable struggles.
` : ''}

${industry === 'long_term_care' ? `
LONG-TERM CARE UGC: Family member grateful for compassionate care. Emphasize peace of mind, dignity, trust, quality of life for loved one.
` : ''}

${industry === 'chiropractic' ? `
CHIROPRACTIC UGC: Patient sharing pain relief success. Before/after mobility, specific pain resolved, return to activities, local recommendation.
` : ''}

${industry === 'real_estate' ? `
REAL ESTATE UGC: Excited homeowner or buyer. Lifestyle focus (neighborhood, dream home), investment value, emotional connection to "home".
` : ''}

${industry === 'home_services' ? `
HOME SERVICES UGC: Relieved homeowner after emergency fix or transformation. Show before/after, emphasize fast response, fair pricing, quality work.
` : ''}

${industry === 'regenerative_medicine' ? `
REGENERATIVE MEDICINE UGC: Patient sharing treatment experience. Hopeful tone, science-backed results, improved quality of life, natural healing emphasis.
` : ''}

Make UGC feel authentically ${industry}-specific, not generic testimonial.

${brandKit ? `
═══════════════════════════════════════════════════════
BRAND KIT REQUIREMENTS (MANDATORY)
═══════════════════════════════════════════════════════

${brandKit.brand_colors?.length > 0 ? `
BRAND COLORS: ${brandKit.brand_colors.map(c => c.hex).join(', ')}
- Use ONLY these colors for text overlays, graphics, and visual elements
` : ''}

${brandKit.typography?.primary_font ? `
TYPOGRAPHY: ${brandKit.typography.primary_font}
- Apply this font to all text overlays
` : ''}

${brandKit.brand_voice?.tone ? `
BRAND VOICE: ${brandKit.brand_voice.tone}
- Customer testimonial must reflect this brand voice
${brandKit.brand_voice.words_to_use?.length > 0 ? `- Include phrases like: ${brandKit.brand_voice.words_to_use.join(', ')}` : ''}
` : ''}

${brandKit.logo_url ? `
LOGO: Include brand logo in intro/outro frames
` : ''}

All UGC content must feel authentically on-brand while maintaining genuine testimonial feel.
` : ''}

═══════════════════════════════════════════════════════
UGC AUTHENTICITY PRINCIPLES
═══════════════════════════════════════════════════════

CRITICAL: This must feel 100% authentic, like a real person filmed it.

✓ AUTHENTICITY MARKERS:
- Natural speech with fillers: "um", "like", "you know"
- Casual, conversational - talking to a friend
- Personal pronouns: "I", "my", "personally"
- Real reactions and genuine enthusiasm
- Handheld camera feel
- Home environment, not studio

✗ AVOID BRAND AD SIGNALS:
- Perfectly polished delivery
- Marketing buzzwords
- Overly scripted transitions
- Sales-y language

${ugcStyle === 'unboxing' ? `
UNBOXING STYLE:
[0-3s] HOOK: "Okay so this just came and I'm excited..."
[4-10s] Anticipation, context
[11-20s] Opening, first reaction
[21-35s] First look, features
[36-45s] Initial test
[46-50s] Verdict + CTA
` : ''}

${ugcStyle === 'review' ? `
REVIEW STYLE:
[0-3s] HOOK: "I've been using ${productName} and here's my honest take..."
[4-12s] Credibility, why qualified to review
[13-30s] Experience using it
[31-42s] Pros and cons (balanced)
[43-50s] Final recommendation + CTA
` : ''}

${ugcStyle === 'tutorial' ? `
TUTORIAL STYLE:
[0-3s] HOOK: "If you're struggling with [problem], this changed everything..."
[4-10s] Problem context
[11-40s] Step-by-step demo
[41-48s] Results, why it works
[49-50s] CTA
` : ''}

${ugcStyle === 'before_after' ? `
BEFORE/AFTER STYLE:
[0-3s] HOOK: "Three months ago I was [problem]. Now look..."
[4-12s] Before state, struggle
[13-22s] Discovery of solution
[23-38s] Journey, transformation
[39-48s] After state, benefits
[49-50s] CTA
` : ''}

Create ${numberOfScenes} authentic UGC scenes with natural delivery, relatable situations, and genuine enthusiasm for ${industry}.

CHARACTER: ${characterDescription}
SETTING: ${locationBackground}

Generate a complete UGC video script with scene-by-scene breakdown.`;

    const response = await base44.integrations.Core.InvokeLLM({
      prompt,
      response_json_schema: {
        type: "object",
        properties: {
          ugc_video_script: {
            type: "object",
            properties: {
              title: { type: "string" },
              ugc_style: { type: "string" },
              character_brief: { type: "string" },
              scenes: {
                type: "array",
                items: {
                  type: "object",
                  properties: {
                    scene_number: { type: "number" },
                    timestamp: { type: "string" },
                    setting: { type: "string" },
                    character_action: { type: "string" },
                    camera_angle: { type: "string" },
                    spoken_script: { type: "string" },
                    character_emotion: { type: "string" },
                    product_interaction: { type: "string" },
                    text_overlay: { type: "string" },
                    transition: { type: "string" }
                  }
                }
              },
              authenticity_elements: {
                type: "object",
                properties: {
                  natural_speech_patterns: { type: "array", items: { type: "string" } },
                  imperfections_to_include: { type: "array", items: { type: "string" } },
                  relatable_moments: { type: "array", items: { type: "string" } }
                }
              },
              visual_direction: {
                type: "object",
                properties: {
                  lighting: { type: "string" },
                  camera_movement: { type: "string" },
                  background_details: { type: "array", items: { type: "string" } }
                }
              },
              cta: {
                type: "object",
                properties: {
                  text: { type: "string" },
                  delivery_style: { type: "string" }
                }
              }
            }
          }
        }
      }
    });

    return Response.json(response);
  } catch (error) {
    console.error('Failed to generate UGC ad video:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});