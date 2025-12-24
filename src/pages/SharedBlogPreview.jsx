import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Loader2, AlertCircle } from 'lucide-react';

export default function SharedBlogPreview() {
  const [preview, setPreview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadPreview();
  }, []);

  const loadPreview = async () => {
    try {
      const params = new URLSearchParams(window.location.search);
      const shareId = params.get('id');

      if (!shareId) {
        setError('Invalid share link');
        setLoading(false);
        return;
      }

      const previews = await base44.entities.SharedBlogPreview.filter({ share_id: shareId });
      
      if (previews.length === 0) {
        setError('Preview not found');
        setLoading(false);
        return;
      }

      const previewData = previews[0];
      
      // Increment views
      await base44.entities.SharedBlogPreview.update(previewData.id, {
        views: (previewData.views || 0) + 1
      });

      setPreview(previewData);
    } catch (err) {
      console.error('Failed to load preview:', err);
      setError('Failed to load preview');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <Loader2 className="w-10 h-10 animate-spin text-indigo-600 mx-auto mb-4" />
          <p className="text-gray-600">Loading preview...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Preview Not Available</h2>
          <p className="text-gray-600">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4">
      <div className="bg-white max-w-4xl mx-auto rounded-2xl shadow-lg p-12">
        <article>
          {/* Blog Title */}
          <header className="mb-12 text-center">
            <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4 leading-tight">
              {preview.title}
            </h1>
            <div className="flex items-center justify-center gap-4 text-sm text-gray-500">
              <time>{new Date(preview.created_date).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</time>
              <span>•</span>
              <span>{preview.word_count} words</span>
            </div>
          </header>

          {/* Blog Content */}
          <div className="space-y-10">
            {preview.outline.map((section) => {
              if (!preview.sections[section.id]) return null;
              
              return (
                <section key={section.id}>
                  {/* Section Title */}
                  <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-6">
                    {section.title}
                  </h2>

                  {/* Section Image */}
                  {preview.section_images?.[section.id] && (
                    <div className="mb-6">
                      <img
                        src={preview.section_images[section.id]}
                        alt={section.title}
                        className="w-full rounded-lg shadow-md"
                      />
                    </div>
                  )}

                  {/* Section Content */}
                  <div className="prose prose-lg max-w-none">
                    {preview.sections[section.id]
                      .replace(/^##\s+/gm, '')
                      .replace(/\*\*/g, '')
                      .replace(/^#\s+/gm, '')
                      .split('\n\n')
                      .map((paragraph, idx) => (
                        <p key={idx} className="text-gray-700 leading-relaxed mb-4">
                          {paragraph}
                        </p>
                      ))}
                  </div>
                </section>
              );
            })}
          </div>

          {/* Footer */}
          <footer className="mt-16 pt-8 border-t border-gray-200">
            <p className="text-sm text-gray-500 text-center">
              Shared via Morph Content • {preview.views || 0} views
            </p>
          </footer>
        </article>
      </div>
    </div>
  );
}