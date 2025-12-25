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
      brandPersonality = {}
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
BRAND PERSONALITY ADAPTATION
═══════════════════════════════════════════════════════
${brandPersonality.archetypeData ? `
Character Personality should reflect ${brandPersonality.archetypeData.name} archetype:
- Delivery Style: ${brandPersonality.voiceoverTone}
- Energy Level: ${brandPersonality.energy}
- Visual Aesthetic: ${brandPersonality.visualStyle}

${brandArchetype === 'everyman' ? 'Character should be highly relatable and down-to-earth' : ''}
${brandArchetype === 'ruler' ? 'Character should be sophisticated and refined, curated authenticity' : ''}
${brandArchetype === 'jester' ? 'Character should be playful, fun, and entertaining' : ''}
${brandArchetype === 'innocent' ? 'Character should be warm, genuine, and sincere' : ''}
${brandArchetype === 'sage' ? 'Character should be knowledgeable and trustworthy' : ''}
${brandArchetype === 'magician' ? 'Character should be innovative and inspiring' : ''}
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