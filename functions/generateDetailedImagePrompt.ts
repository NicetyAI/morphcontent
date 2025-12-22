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

    const { sectionTitle, sectionContent, imageStyle } = await req.json();

    const prompt = `You are an expert at creating detailed, professional image generation prompts for business and professional blog content.

SECTION TITLE: "${sectionTitle}"

SECTION CONTENT:
${sectionContent}

Create a highly detailed, realistic image prompt following this exact pattern:

PATTERN REQUIREMENTS:
1. Start with "Create a realistic image of..."
2. Include specific setting details (modern conference room, office, boardroom, etc.)
3. Describe physical objects in detail (wooden table, laptops, documents, etc.)
4. If people are appropriate, describe them with diversity (e.g., "white male executive", "black female professional", "Asian male entrepreneur")
5. Include lighting details (warm professional lighting, natural light from windows, etc.)
6. Describe background elements (city skyline, bookshelves, office furniture, etc.)
7. Set the atmosphere and mood
8. ALWAYS end with: "absolutely NO text should be in the scene."

EXAMPLE PROMPTS FOR REFERENCE:
- "Create a realistic image of a modern conference room with a large wooden table where diverse business founders (a white male, black female, and Asian male) are seated around legal documents and laptops, with a large digital screen on the wall, warm professional lighting illuminating the scene, briefcases and coffee cups on the table, large windows showing a city skyline in the background, absolutely NO text should be in the scene."

- "Create a realistic image of a modern office conference room with a large wooden table where business documents and contracts are spread out, featuring a prominent shield-shaped metallic object placed protectively over the papers, with a sleek laptop and professional folders nearby, soft natural lighting from large windows creating a secure and professional atmosphere, absolutely NO text should be in the scene."

Create a similarly detailed prompt for the section "${sectionTitle}" that captures the essence of the content while following this professional, realistic style.

Return ONLY the prompt text, no JSON wrapper.`;

    const message = await anthropic.messages.create({
      model: "claude-sonnet-4-5-20250929",
      max_tokens: 1000,
      messages: [
        {
          role: "user",
          content: prompt
        }
      ]
    });

    const detailedPrompt = message.content[0].text.trim();

    return Response.json({ 
      detailed_prompt: detailedPrompt 
    });
  } catch (error) {
    console.error('Detailed prompt generation error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});