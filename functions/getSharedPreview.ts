import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const { shareId } = await req.json();

    if (!shareId) {
      return Response.json({ error: 'Share ID required' }, { status: 400 });
    }

    // Use service role to fetch shared preview (no auth required)
    const previews = await base44.asServiceRole.entities.SharedBlogPreview.filter({ 
      share_id: shareId 
    });

    if (previews.length === 0) {
      return Response.json({ error: 'Preview not found' }, { status: 404 });
    }

    const preview = previews[0];

    // Increment view count
    await base44.asServiceRole.entities.SharedBlogPreview.update(preview.id, {
      views: (preview.views || 0) + 1
    });

    return Response.json({ 
      preview: {
        title: preview.title,
        outline: preview.outline,
        sections: preview.sections,
        section_images: preview.section_images,
        word_count: preview.word_count,
        created_date: preview.created_date,
        views: (preview.views || 0) + 1
      }
    });

  } catch (error) {
    console.error('Failed to get shared preview:', error);
    return Response.json({ 
      error: error.message || 'Failed to load preview' 
    }, { status: 500 });
  }
});