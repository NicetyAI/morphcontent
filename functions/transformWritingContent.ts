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

    const { content, operation, tone } = await req.json();

    let prompt = '';
    let systemPrompt = 'You are an expert writing assistant focused on content transformation.';

    if (operation === 'rewrite') {
      const toneDescriptions = {
        professional: 'professional, polished, and business-appropriate',
        casual: 'casual, conversational, and relaxed',
        formal: 'formal, academic, and sophisticated',
        persuasive: 'persuasive, compelling, and action-oriented',
        friendly: 'friendly, warm, and approachable',
        confident: 'confident, assertive, and authoritative',
        empathetic: 'empathetic, understanding, and compassionate'
      };

      prompt = `Rewrite the following text in a ${toneDescriptions[tone] || 'professional'} tone.

ORIGINAL TEXT:
"""
${content}
"""

INSTRUCTIONS:
- Maintain the core meaning and key points
- Adjust the tone to be ${toneDescriptions[tone] || 'professional'}
- Keep approximately the same length
- Make it natural and engaging
- Return ONLY the rewritten text, no explanations

REWRITTEN TEXT:`;

    } else if (operation === 'expand') {
      prompt = `Expand the following text by adding more detail, examples, and elaboration.

ORIGINAL TEXT:
"""
${content}
"""

INSTRUCTIONS:
- Add relevant details, examples, and context
- Elaborate on key points
- Make it 2-3x longer while maintaining quality
- Keep the same tone and style
- Ensure smooth flow and transitions
- Return ONLY the expanded text, no explanations

EXPANDED TEXT:`;

    } else if (operation === 'summarize') {
      prompt = `Summarize the following text into a concise, clear summary.

ORIGINAL TEXT:
"""
${content}
"""

INSTRUCTIONS:
- Extract the main ideas and key points
- Make it significantly shorter (aim for 30-40% of original length)
- Keep it clear and easy to understand
- Maintain the essential information
- Use concise language
- Return ONLY the summary, no explanations

SUMMARY:`;
    }

    const response = await anthropic.messages.create({
      model: "claude-3-5-sonnet-20241022",
      max_tokens: 4000,
      temperature: 0.7,
      system: systemPrompt,
      messages: [{
        role: "user",
        content: prompt
      }]
    });

    const transformedContent = response.content[0].text.trim();

    return Response.json({
      transformed_content: transformedContent,
      operation: operation,
      tone: tone || null
    });
  } catch (error) {
    console.error('Transform content error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});