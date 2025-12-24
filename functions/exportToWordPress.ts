import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { title, content, status, categories, tags } = await req.json();

    // Format content for WordPress
    const formattedContent = content
      .split('\n\n')
      .map(paragraph => `<p>${paragraph}</p>`)
      .join('\n');

    // Create WordPress XML format (WXR)
    const wxr = `<?xml version="1.0" encoding="UTF-8" ?>
<rss version="2.0"
  xmlns:excerpt="http://wordpress.org/export/1.2/excerpt/"
  xmlns:content="http://purl.org/rss/1.0/modules/content/"
  xmlns:wfw="http://wellformedweb.org/CommentAPI/"
  xmlns:dc="http://purl.org/dc/elements/1.1/"
  xmlns:wp="http://wordpress.org/export/1.2/">
  <channel>
    <title>Blog Export</title>
    <item>
      <title><![CDATA[${title}]]></title>
      <content:encoded><![CDATA[${formattedContent}]]></content:encoded>
      <wp:post_type><![CDATA[post]]></wp:post_type>
      <wp:status><![CDATA[${status || 'draft'}]]></wp:status>
      ${categories?.map(cat => `<category><![CDATA[${cat}]]></category>`).join('\n      ') || ''}
      ${tags?.map(tag => `<category domain="post_tag"><![CDATA[${tag}]]></category>`).join('\n      ') || ''}
    </item>
  </channel>
</rss>`;

    return new Response(wxr, {
      headers: {
        'Content-Type': 'application/xml',
        'Content-Disposition': `attachment; filename="${title.substring(0, 30).replace(/[^a-z0-9]/gi, '-')}-wordpress.xml"`
      }
    });
  } catch (error) {
    console.error('WordPress export error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});