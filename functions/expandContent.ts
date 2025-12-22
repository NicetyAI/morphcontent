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

    const { selectedText, surroundingContext, sectionTitle, blogTitle, expansionMode } = await req.json();

    let expansionPrompt = '';

    if (expansionMode === 'detail') {
      expansionPrompt = `Add more specific details, facts, and depth to this text. Include technical specifics, data points, or concrete information that enriches the content.`;
    } else if (expansionMode === 'examples') {
      expansionPrompt = `Add 1-2 relevant, concrete examples that illustrate the point. Make them realistic, specific, and relatable to the target audience.`;
    } else if (expansionMode === 'elaborate') {
      expansionPrompt = `Elaborate and expand on this point comprehensively. Break it down further, explain the nuances, and provide additional context and explanation.`;
    } else if (expansionMode === 'subtopics') {
      expansionPrompt = `Expand this by breaking it into 2-3 related subtopics or aspects. Explore different angles and dimensions of this point.`;
    }

    const prompt = `You are expanding content for a blog post. Your task is to take the selected text and expand it intelligently based on the expansion mode.

BLOG CONTEXT:
- Blog Title: "${blogTitle}"
- Section: "${sectionTitle}"
- Surrounding Context: ${surroundingContext.substring(0, 1500)}

SELECTED TEXT TO EXPAND:
"${selectedText}"

EXPANSION MODE: ${expansionMode}
${expansionPrompt}

REQUIREMENTS:
- Maintain the same tone, style, and voice as the original
- Keep it cohesive with the surrounding content
- Make it naturally flow - don't make it sound like an insertion
- Keep paragraphs readable (not too long)
- Stay relevant to the blog topic
- Expand the selected text by 2-3x its original length

Return ONLY the expanded version of the text (not the original + expansion, just the expanded replacement text).`;

    const message = await anthropic.messages.create({
      model: "claude-3-5-sonnet-20241022",
      max_tokens: 1500,
      messages: [
        {
          role: "user",
          content: prompt
        }
      ]
    });

    const expandedText = message.content[0].text.trim();

    return Response.json({ 
      expanded_text: expandedText 
    });
  } catch (error) {
    console.error('Content expansion error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});