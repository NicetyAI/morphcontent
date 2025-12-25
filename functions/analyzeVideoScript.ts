import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const {
      script,
      industry,
      platform,
      brandVoice = {},
      contentType = 'text_to_reel'
    } = await req.json();

    const prompt = `You are an expert Video Content Analyst specializing in social media engagement optimization. Analyze this video script for engagement potential and provide actionable recommendations.

═══════════════════════════════════════════════════════
SCRIPT TO ANALYZE
═══════════════════════════════════════════════════════

${JSON.stringify(script, null, 2)}

═══════════════════════════════════════════════════════
CONTEXT
═══════════════════════════════════════════════════════
Industry: ${industry}
Platform: ${platform}
Content Type: ${contentType}
${brandVoice.tone ? `Brand Voice Tone: ${brandVoice.tone}` : ''}
${brandVoice.personality ? `Brand Personality: ${brandVoice.personality}` : ''}

═══════════════════════════════════════════════════════
ANALYSIS FRAMEWORK
═══════════════════════════════════════════════════════

Evaluate the script across these critical dimensions:

1. HOOK EFFECTIVENESS (0-100)
   - Does it stop the scroll in first 1-2 seconds?
   - Is there a clear curiosity gap or pattern interrupt?
   - Does it use proven hook formulas (question, stat shock, bold statement)?
   - Is it specific to the target audience?
   - Does it avoid generic openings?

2. PACING & STRUCTURE (0-100)
   - Scene changes every 2-4 seconds (optimal engagement)?
   - Progressive value delivery (builds momentum)?
   - No dead spots or slow sections?
   - Timing appropriate for platform?
   - Natural flow between scenes?

3. VALUE CLARITY (0-100)
   - Is the core message crystal clear?
   - Does viewer know what they'll gain?
   - Are benefits stated explicitly?
   - Is there proof/credibility?
   - Avoids vague promises?

4. CTA EFFECTIVENESS (0-100)
   - Clear, specific action requested?
   - Positioned at right moment?
   - Creates urgency or motivation?
   - Easy to understand and execute?
   - Aligned with video content?

5. BRAND VOICE ALIGNMENT (0-100)
   - Matches intended brand tone and personality?
   - Uses brand-appropriate language?
   - Feels authentic to the industry?
   - Consistent voice throughout?
   - Avoids off-brand phrases?

6. PLATFORM OPTIMIZATION (0-100)
   - Optimized for ${platform} best practices?
   - Appropriate length and format?
   - Text overlays for sound-off viewing?
   - Trending format/style usage?
   - Algorithm-friendly elements?

7. EMOTIONAL ENGAGEMENT (0-100)
   - Creates emotional connection?
   - Uses storytelling techniques?
   - Relatable to target audience?
   - Generates curiosity or FOMO?
   - Memorable and shareable?

═══════════════════════════════════════════════════════
PROVIDE DETAILED ANALYSIS
═══════════════════════════════════════════════════════

For each dimension:
- Score (0-100)
- Strengths (what works well)
- Weaknesses (what needs improvement)
- Specific recommendations (actionable fixes)

Calculate an overall engagement score (weighted average).

Identify the TOP 3 IMPROVEMENTS that would have the biggest impact on engagement.

CRITICAL: Be specific. Don't say "improve hook" - say "Change opening from 'X' to 'Y' because..."`;

    const response = await base44.integrations.Core.InvokeLLM({
      prompt,
      response_json_schema: {
        type: "object",
        properties: {
          overall_score: { 
            type: "number",
            description: "Overall engagement potential score 0-100"
          },
          overall_grade: {
            type: "string",
            enum: ["A+", "A", "B+", "B", "C+", "C", "D", "F"],
            description: "Letter grade"
          },
          analysis: {
            type: "object",
            properties: {
              hook_effectiveness: {
                type: "object",
                properties: {
                  score: { type: "number" },
                  strengths: { type: "array", items: { type: "string" } },
                  weaknesses: { type: "array", items: { type: "string" } },
                  recommendations: { type: "array", items: { type: "string" } }
                }
              },
              pacing_structure: {
                type: "object",
                properties: {
                  score: { type: "number" },
                  strengths: { type: "array", items: { type: "string" } },
                  weaknesses: { type: "array", items: { type: "string" } },
                  recommendations: { type: "array", items: { type: "string" } }
                }
              },
              value_clarity: {
                type: "object",
                properties: {
                  score: { type: "number" },
                  strengths: { type: "array", items: { type: "string" } },
                  weaknesses: { type: "array", items: { type: "string" } },
                  recommendations: { type: "array", items: { type: "string" } }
                }
              },
              cta_effectiveness: {
                type: "object",
                properties: {
                  score: { type: "number" },
                  strengths: { type: "array", items: { type: "string" } },
                  weaknesses: { type: "array", items: { type: "string" } },
                  recommendations: { type: "array", items: { type: "string" } }
                }
              },
              brand_voice_alignment: {
                type: "object",
                properties: {
                  score: { type: "number" },
                  strengths: { type: "array", items: { type: "string" } },
                  weaknesses: { type: "array", items: { type: "string" } },
                  recommendations: { type: "array", items: { type: "string" } }
                }
              },
              platform_optimization: {
                type: "object",
                properties: {
                  score: { type: "number" },
                  strengths: { type: "array", items: { type: "string" } },
                  weaknesses: { type: "array", items: { type: "string" } },
                  recommendations: { type: "array", items: { type: "string" } }
                }
              },
              emotional_engagement: {
                type: "object",
                properties: {
                  score: { type: "number" },
                  strengths: { type: "array", items: { type: "string" } },
                  weaknesses: { type: "array", items: { type: "string" } },
                  recommendations: { type: "array", items: { type: "string" } }
                }
              }
            }
          },
          top_improvements: {
            type: "array",
            items: {
              type: "object",
              properties: {
                priority: { type: "number" },
                category: { type: "string" },
                issue: { type: "string" },
                current: { type: "string" },
                improved: { type: "string" },
                impact: { type: "string" }
              }
            },
            description: "Top 3 most impactful improvements"
          },
          engagement_prediction: {
            type: "object",
            properties: {
              estimated_watch_time: { type: "string" },
              estimated_completion_rate: { type: "string" },
              viral_potential: { type: "string" },
              target_audience_fit: { type: "string" }
            }
          },
          summary: {
            type: "string",
            description: "Executive summary of analysis"
          }
        }
      }
    });

    return Response.json(response);
  } catch (error) {
    console.error('Failed to analyze video script:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});