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

    const { content, suggestion, suggestionType } = await req.json();

    let prompt = '';
    
    if (suggestionType === 'readability') {
      prompt = `You are an expert content editor. Apply the following readability improvement to the content.

ORIGINAL CONTENT:
"""
${content}
"""

IMPROVEMENT INSTRUCTION:
${suggestion}

TASK: Carefully apply the improvement to the content. Make the specific changes suggested while preserving all other content, meaning, and structure. Return ONLY the updated content, nothing else.

CRITICAL: Return the complete updated content with the improvement applied. Do not add any explanations, notes, or meta-commentary.`;
    } else if (suggestionType === 'seo') {
      prompt = `You are an SEO optimization expert. Apply the following SEO recommendation to the content.

ORIGINAL CONTENT:
"""
${content}
"""

SEO RECOMMENDATION:
${suggestion}

TASK: Apply the SEO recommendation to improve the content's search engine optimization. This might involve:
- Adding or repositioning keywords naturally
- Improving heading structure
- Adding internal linking opportunities (use [anchor text](link-placeholder) format)
- Enhancing meta-relevant content
- Improving content structure

Make the changes naturally and seamlessly. Return ONLY the updated content.

CRITICAL: Return the complete updated content with the SEO improvement applied. Do not add any explanations, notes, or meta-commentary.`;
    }

    const response = await anthropic.messages.create({
      model: "claude-3-5-sonnet-20241022",
      max_tokens: 4000,
      temperature: 0.3,
      messages: [{
        role: "user",
        content: prompt
      }]
    });

    const updatedContent = response.content[0].text.trim();

    return Response.json({
      updated_content: updatedContent
    });
  } catch (error) {
    console.error('Apply suggestion error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});