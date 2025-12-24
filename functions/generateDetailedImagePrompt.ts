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

    const { sectionTitle, sectionContent, imageStyle, blogTitle } = await req.json();

    let styleInstructions = '';
    
    if (imageStyle === 'illustrative') {
      styleInstructions = `
STYLE: Illustrative/Icon-Based Graphic

Create a clean, minimalist illustration prompt with these characteristics:
- Simple geometric shapes and icons
- Limited color palette (2-4 colors maximum)
- Flat design aesthetic with minimal shadows
- Clear visual metaphors representing concepts
- Professional but approachable look
- Educational and explanatory in nature
- Vector-style graphics
- Clean white or subtle background
- Icons should be symbolic and recognizable
- NO text, labels, or words in the image

PATTERN: "Create a flat design illustration featuring [main concept icons] with [supporting visual elements], using a limited color palette of [colors], simple geometric shapes, clean lines, minimal shadows, on a [background color] background, professional yet approachable style, absolutely NO text or labels."

EXAMPLE: "Create a flat design illustration featuring financial icons including a bank building symbol, pie chart, dollar coins stack, and calculator, using a limited color palette of navy blue, light blue, and white, simple geometric shapes, clean lines, minimal shadows, on a light gray background, professional yet approachable style, absolutely NO text or labels."`;
    } else if (imageStyle === 'photorealistic') {
      styleInstructions = `
STYLE: Photorealistic/Professional Photography

Create a highly realistic photography-style prompt:
- Professional photo quality with natural lighting
- Real-world settings and scenarios
- Authentic human subjects (if applicable) with diverse representation
- Specific environmental details
- Natural color grading
- Depth and dimension
- Professional composition

PATTERN: "Create a realistic photograph of [setting] featuring [subjects/objects], with [lighting description], [environmental details], [mood/atmosphere], professional photography quality, absolutely NO text should be in the scene."`;
    } else if (imageStyle === 'creative') {
      styleInstructions = `
STYLE: Creative/Artistic

Create a visually striking, artistic prompt:
- Bold colors and dynamic composition
- Creative visual metaphors
- Artistic interpretation of concepts
- Modern design elements
- Eye-catching and memorable
- Abstract or conceptual elements allowed

PATTERN: "Create a creative artistic image featuring [main subject], with [visual style], using [color palette], [artistic elements], modern and visually striking composition, absolutely NO text should be in the scene."`;
    } else if (imageStyle === 'minimalist') {
      styleInstructions = `
STYLE: Minimalist

Create a clean, minimal prompt:
- Simple composition with plenty of negative space
- Limited elements focused on core concept
- Subtle color palette
- Clean lines and shapes
- Focus on clarity and simplicity

PATTERN: "Create a minimalist image featuring [core elements], with clean lines, ample negative space, [minimal color palette], simple composition, subtle and elegant, absolutely NO text should be in the scene."`;
    } else {
      // Default: professional
      styleInstructions = `
STYLE: Professional/Business

Create a professional business-style prompt:
- Modern office or business setting
- Professional subjects and scenarios
- Clean, trustworthy aesthetic
- Appropriate for corporate/business content
- Polished and refined look

PATTERN: "Create a realistic image of [business setting] featuring [professional elements], with [lighting], [environmental details], professional and polished atmosphere, absolutely NO text should be in the scene."`;
    }

    const prompt = `You are an expert at creating detailed image generation prompts for professional blog content.

BLOG POST: "${blogTitle}"
SECTION TITLE: "${sectionTitle}"

SECTION CONTENT (first 500 chars):
${sectionContent.substring(0, 500)}

${styleInstructions}

REQUIREMENTS:
1. Analyze the section content to extract key concepts and visual elements
2. Create a prompt that visually represents the section's core message
3. Be specific and detailed - avoid generic descriptions
4. Ensure the image will be informative and enhance understanding
5. ALWAYS end with: "absolutely NO text should be in the scene" or "absolutely NO text or labels"
6. The prompt should be self-contained and work without additional context

Create a detailed prompt for the section "${sectionTitle}" that captures the essence and will create an impactful visual.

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