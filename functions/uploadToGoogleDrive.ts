import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { title, content, format = 'txt' } = await req.json();

    // Get Google Drive access token
    const accessToken = await base44.asServiceRole.connectors.getAccessToken('googledrive');

    if (!accessToken) {
      return Response.json({ error: 'Google Drive not connected' }, { status: 401 });
    }

    // Prepare file content and metadata
    let fileContent;
    let mimeType;
    let fileName;

    if (format === 'docx' || format === 'doc') {
      // Create HTML for Google Docs
      fileContent = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>${title}</title>
</head>
<body>
  <h1>${title}</h1>
  ${content.split('\n\n').map(p => `<p>${p}</p>`).join('\n')}
</body>
</html>`;
      mimeType = 'application/vnd.google-apps.document';
      fileName = `${title.substring(0, 50)}.html`;
    } else {
      // Plain text
      fileContent = `${title}\n\n${content}`;
      mimeType = 'text/plain';
      fileName = `${title.substring(0, 50)}.txt`;
    }

    // Create multipart upload
    const boundary = '-------314159265358979323846';
    const delimiter = `\r\n--${boundary}\r\n`;
    const closeDelim = `\r\n--${boundary}--`;

    const metadata = {
      name: fileName,
      mimeType: mimeType
    };

    const multipartRequestBody =
      delimiter +
      'Content-Type: application/json; charset=UTF-8\r\n\r\n' +
      JSON.stringify(metadata) +
      delimiter +
      'Content-Type: ' + mimeType + '\r\n\r\n' +
      fileContent +
      closeDelim;

    // Upload to Google Drive
    const uploadResponse = await fetch('https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': `multipart/related; boundary=${boundary}`
      },
      body: multipartRequestBody
    });

    if (!uploadResponse.ok) {
      const error = await uploadResponse.text();
      throw new Error(`Google Drive upload failed: ${error}`);
    }

    const result = await uploadResponse.json();

    return Response.json({
      success: true,
      fileId: result.id,
      fileName: result.name,
      webViewLink: `https://drive.google.com/file/d/${result.id}/view`
    });
  } catch (error) {
    console.error('Google Drive upload error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});