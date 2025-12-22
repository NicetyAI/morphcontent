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

    const { analysisType, content, title, industry, competitorUrl, currentContent } = await req.json();

    let prompt = '';
    let responseSchema = {};

    if (analysisType === 'topic_clusters') {
      prompt = `Analyze the following blog content and generate strategic topic cluster suggestions:

Title: "${title}"
Industry: ${industry || 'general'}
Content: ${content.substring(0, 2000)}...

Based on this content, create 3-4 topic clusters. Each cluster should have:
- A pillar topic (main topic category)
- 4-6 related subtopics that support the pillar

These clusters will help build topical authority and comprehensive content coverage.

Return as JSON:
{
  "clusters": [
    {
      "pillar_topic": "Main Topic Name",
      "subtopics": ["Subtopic 1", "Subtopic 2", "Subtopic 3", "Subtopic 4"]
    }
  ]
}`;

      responseSchema = {
        type: "object",
        properties: {
          clusters: {
            type: "array",
            items: {
              type: "object",
              properties: {
                pillar_topic: { type: "string" },
                subtopics: { type: "array", items: { type: "string" } }
              }
            }
          }
        }
      };

    } else if (analysisType === 'competitor') {
      // Fetch competitor content
      const response = await fetch(competitorUrl);
      const html = await response.text();
      
      // Extract text content (simple approach)
      const textContent = html.replace(/<[^>]*>/g, ' ')
        .replace(/\s+/g, ' ')
        .substring(0, 3000);

      prompt = `Analyze this competitor's content and compare it to our content:

COMPETITOR CONTENT (from ${competitorUrl}):
${textContent}

OUR CONTENT:
Title: "${title}"
${currentContent.substring(0, 1500)}

Provide:
1. **Key Strategies**: What content strategies is the competitor using? (3-5 points)
2. **Their Advantages**: What does the competitor do better? (2-4 points)
3. **Our Opportunities**: What can we do to improve or differentiate? (3-5 actionable points)

Return as JSON:
{
  "strategies": ["strategy1", "strategy2", "strategy3"],
  "advantages": ["advantage1", "advantage2"],
  "opportunities": ["opportunity1", "opportunity2", "opportunity3"]
}`;

      responseSchema = {
        type: "object",
        properties: {
          strategies: { type: "array", items: { type: "string" } },
          advantages: { type: "array", items: { type: "string" } },
          opportunities: { type: "array", items: { type: "string" } }
        }
      };

    } else if (analysisType === 'content_gaps') {
      prompt = `Analyze this blog content and identify critical content gaps:

Title: "${title}"
Industry: ${industry || 'general'}
Content: ${content.substring(0, 2000)}...

Identify 4-6 important subtopics or angles that are missing from this content. For each gap:
- Name the missing subtopic
- Explain why it's important to include
- Suggest how to address it

Return as JSON:
{
  "gaps": [
    {
      "subtopic": "Missing Topic Name",
      "why_important": "Explanation of importance",
      "how_to_address": "Specific suggestion for addressing"
    }
  ]
}`;

      responseSchema = {
        type: "object",
        properties: {
          gaps: {
            type: "array",
            items: {
              type: "object",
              properties: {
                subtopic: { type: "string" },
                why_important: { type: "string" },
                how_to_address: { type: "string" }
              }
            }
          }
        }
      };

    } else if (analysisType === 'internal_linking') {
      // Get user's saved blog posts for context
      const savedPosts = await base44.asServiceRole.entities.SavedBlogPost.filter(
        { created_by: user.email },
        '-created_date',
        10
      );

      const existingContentContext = savedPosts.map(post => 
        `- "${post.title}" (Topics: ${post.tags?.slice(0, 3).join(', ') || 'N/A'})`
      ).join('\n');

      prompt = `Analyze this content and suggest internal linking opportunities:

CURRENT CONTENT:
Title: "${title}"
${content.substring(0, 2000)}...

EXISTING CONTENT IN LIBRARY:
${existingContentContext || 'No existing content yet'}

Suggest 4-6 strategic internal linking opportunities. For each:
- Specific anchor text from current content
- Which existing content piece to link to (or suggest creating new content)
- Brief rationale for why this link adds value

Return as JSON:
{
  "opportunities": [
    {
      "anchor_text": "Specific phrase to link",
      "suggested_content": "Title or topic of content to link to",
      "rationale": "Why this link is valuable"
    }
  ]
}`;

      responseSchema = {
        type: "object",
        properties: {
          opportunities: {
            type: "array",
            items: {
              type: "object",
              properties: {
                anchor_text: { type: "string" },
                suggested_content: { type: "string" },
                rationale: { type: "string" }
              }
            }
          }
        }
      };
    }

    const message = await anthropic.messages.create({
      model: "claude-sonnet-4-5-20250929",
      max_tokens: 3000,
      messages: [
        {
          role: "user",
          content: prompt
        }
      ]
    });

    const responseContent = message.content[0].text;
    const jsonMatch = responseContent.match(/\{[\s\S]*\}/);
    
    if (jsonMatch) {
      const parsed = JSON.parse(jsonMatch[0]);
      return Response.json(parsed);
    }

    return Response.json({ error: 'Failed to parse response' }, { status: 500 });
  } catch (error) {
    console.error('Content strategy analysis error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});