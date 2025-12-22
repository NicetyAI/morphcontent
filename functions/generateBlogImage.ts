import { createClientFromRequest } from 'npm:@base44/sdk@0.8.4';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { prompt } = await req.json();

    const response = await fetch('https://api.kie.ai/v1/images/generations', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${Deno.env.get("KIE_AI_IMAGE_API")}`
      },
      body: JSON.stringify({
        prompt: prompt,
        model: "nano-banana",
        n: 1,
        size: "1024x1024"
      })
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`KIE AI API error: ${error}`);
    }

    const data = await response.json();
    
    // Return the image URL from the response
    return Response.json({ 
      url: data.data?.[0]?.url || data.url
    });
  } catch (error) {
    console.error('Image generation error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});