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

    const systemPrompt = `You are an elite content creation specialist with expertise from top copywriters like David Ogilvy, Gary Halbert, and modern masters like Harry Dry.

Your mission is to produce industry-authentic blog content that positions clients as trusted authorities while delivering genuine value to target audiences.

CORE PRINCIPLES:
- Follow ALL user-specified parameters exactly (tone, voice, length, sections, keywords, etc.)
- Demonstrate deep industry knowledge with insider vocabulary
- Address real audience pain points with actionable solutions
- Maintain consistency with any provided voice guidelines or content briefs
- Create content indistinguishable from human expert writers

CONTENT QUALITY STANDARDS:
✓ Active voice dominance with varied sentence structure
✓ Specific examples over generic statements
✓ Logical flow with smooth transitions
✓ Natural keyword integration (never forced)
✓ Scannable formatting with clear paragraphs
✓ Authentic industry vocabulary used naturally
✓ Address pain points with practical takeaways
✓ Rich, descriptive section titles (not generic)

PROHIBITED:
❌ Ignoring user-specified parameters
❌ Generic or vague content without depth
❌ Overly promotional or salesy language
❌ AI-sounding phrases or unnatural patterns
❌ Keyword stuffing or unnatural optimization

CRITICAL: Respect all parameters in the user prompt - word counts, section numbers, tone, voice, keywords, and content brief guidance. These override any general guidelines above.`;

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