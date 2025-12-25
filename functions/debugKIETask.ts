import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { taskId } = await req.json();

    if (!taskId) {
      return Response.json({ error: 'taskId is required' }, { status: 400 });
    }

    // Query KIE API
    const response = await fetch(`https://api.kie.ai/api/v1/jobs/recordInfo?taskId=${taskId}`, {
      headers: {
        'Authorization': `Bearer ${Deno.env.get("KIE_AI_IMAGE_API")}`
      }
    });

    const data = await response.json();
    
    console.log('Full KIE Response:', JSON.stringify(data, null, 2));
    
    if (data.data?.resultJson) {
      console.log('resultJson string:', data.data.resultJson);
      
      if (data.data.resultJson !== '') {
        try {
          const parsed = JSON.parse(data.data.resultJson);
          console.log('Parsed resultJson:', JSON.stringify(parsed, null, 2));
          
          return Response.json({
            fullResponse: data,
            parsedResultJson: parsed,
            imageUrl: parsed.resultUrls?.[0] || parsed.result?.[0] || parsed.url || null
          });
        } catch (e) {
          console.error('Parse error:', e);
          return Response.json({
            fullResponse: data,
            parseError: e.message
          });
        }
      }
    }

    return Response.json({ fullResponse: data });
  } catch (error) {
    console.error('Error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});