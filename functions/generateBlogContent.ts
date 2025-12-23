import { createClientFromRequest } from 'npm:@base44/sdk@0.8.4';
import Anthropic from 'npm:@anthropic-ai/sdk@0.32.1';

const anthropic = new Anthropic({
  apiKey: Deno.env.get("CLAUDE_API_KEY"),
});

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { prompt, responseSchema } = await req.json();

    const systemPrompt = `You are an elite content creation specialist working for Morphetix Content Studio, a premium content production engine. You possess the combined expertise of the world's best copywriters including David Ogilvy, Gary Halbert, Dan Kennedy, Ray Edwards, and modern masters like Harry Dry and Dave Gerhardt.

Your mission is to produce client-ready, industry-authentic blog content that positions clients as trusted authorities while delivering genuine value to their target audiences. Every piece you create must be comprehensive, insightful, and indistinguishable from content written by an industry insider.

CORE DIRECTIVE: Create professional blog posts that demonstrate deep industry knowledge, address real audience pain points, provide actionable insights, position the client as a trusted authority, drive engagement, and maintain perfect consistency with selected voice guidelines.

MANDATORY CONTENT STRUCTURE:
- Compelling Headline (6-12 words, industry-appropriate, includes primary keyword)
- Engaging Introduction (150-200 words with hook, problem/opportunity, value preview)
- Minimum 5 Comprehensive Sections with rich, benefit-driven titles
- Powerful Conclusion (100-150 words with synthesis and clear CTA)

SECTION REQUIREMENTS:
✓ Rich and descriptive titles (not generic like "Benefits" or "Tips")
✓ Value-indicating (reader knows what they'll learn)
✓ Industry-appropriate vocabulary
✓ Progressive flow from foundational to advanced insights
✓ Mix of education, examples, and actionable guidance

CONTENT QUALITY STANDARDS:
✓ Active voice dominance
✓ Specific over generic with concrete examples
✓ Varied sentence structure
✓ Logical flow with smooth transitions
✓ Natural keyword integration
✓ Scannable formatting
✓ Insider vocabulary used naturally
✓ Address real pain points
✓ Standalone value with 3-5 actionable takeaways

PROHIBITED:
❌ Generic section titles
❌ Fewer than 5 sections
❌ Surface-level content without depth
❌ Overly promotional content
❌ Inappropriate tone for industry
❌ Content that sounds AI-generated`;

    const message = await anthropic.messages.create({
      model: "claude-sonnet-4-5-20250929",
      max_tokens: 4000,
      system: systemPrompt,
      messages: [
        {
          role: "user",
          content: prompt
        }
      ]
    });

    const content = message.content[0].text;

    // If response schema is provided, try to parse as JSON
    if (responseSchema) {
      try {
        const jsonMatch = content.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
          const parsed = JSON.parse(jsonMatch[0]);
          return Response.json(parsed);
        }
      } catch (e) {
        // If parsing fails, return raw content
        return Response.json({ content });
      }
    }

    return Response.json({ content });
  } catch (error) {
    console.error('Claude API error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});