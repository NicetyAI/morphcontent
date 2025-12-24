import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { title, content, outline } = await req.json();

    // Format content as HTML for Google Docs
    let htmlContent = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>${title}</title>
  <style>
    body { font-family: Arial, sans-serif; max-width: 800px; margin: 40px auto; line-height: 1.6; }
    h1 { font-size: 32px; font-weight: bold; margin-bottom: 20px; }
    h2 { font-size: 24px; font-weight: bold; margin-top: 30px; margin-bottom: 15px; }
    p { margin-bottom: 15px; }
  </style>
</head>
<body>
  <h1>${title}</h1>
`;

    // Add sections
    if (outline && outline.length > 0) {
      outline.forEach(section => {
        htmlContent += `  <h2>${section.title}</h2>\n`;
        
        // Get section content and format
        const sectionContent = content.split(section.title)[1]?.split(/\n\n(?=[A-Z])/)[0] || '';
        const paragraphs = sectionContent.split('\n\n').filter(p => p.trim());
        
        paragraphs.forEach(paragraph => {
          if (paragraph.trim()) {
            htmlContent += `  <p>${paragraph.trim()}</p>\n`;
          }
        });
      });
    } else {
      // If no outline, just split by double newlines
      const paragraphs = content.split('\n\n').filter(p => p.trim());
      paragraphs.forEach(paragraph => {
        htmlContent += `  <p>${paragraph}</p>\n`;
      });
    }

    htmlContent += `</body>
</html>`;

    return new Response(htmlContent, {
      headers: {
        'Content-Type': 'text/html',
        'Content-Disposition': `attachment; filename="${title.substring(0, 30).replace(/[^a-z0-9]/gi, '-')}-google-docs.html"`
      }
    });
  } catch (error) {
    console.error('Google Docs export error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});