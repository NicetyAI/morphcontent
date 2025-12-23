import React from 'react';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import { X } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function BlogPreview({ open, onClose, title, outline, sections, sectionImages }) {
  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl h-[90vh] p-0 gap-0">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-200 glass-strong">
          <h2 className="text-lg font-semibold text-gray-900">Blog Post Preview</h2>
          <Button variant="ghost" size="icon" onClick={onClose}>
            <X className="w-4 h-4" />
          </Button>
        </div>

        {/* Preview Content */}
        <ScrollArea className="flex-1">
          <div className="bg-white p-12">
            <article className="max-w-3xl mx-auto">
              {/* Blog Title */}
              <header className="mb-12 text-center">
                <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4 leading-tight">
                  {title}
                </h1>
                <div className="flex items-center justify-center gap-4 text-sm text-gray-500">
                  <time>{new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</time>
                  <span>•</span>
                  <span>{Object.values(sections).reduce((total, content) => {
                    return total + (content.trim().split(/\s+/).length || 0);
                  }, 0)} words</span>
                </div>
              </header>

              {/* Blog Content */}
              <div className="space-y-10">
                {outline.map((section) => {
                  if (!sections[section.id]) return null;
                  
                  return (
                    <section key={section.id}>
                      {/* Section Title */}
                      <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-6">
                        {section.title}
                      </h2>

                      {/* Section Image */}
                      {sectionImages[section.id] && (
                        <div className="mb-6">
                          <img
                            src={sectionImages[section.id]}
                            alt={section.title}
                            className="w-full rounded-lg shadow-md"
                          />
                        </div>
                      )}

                      {/* Section Content */}
                      <div className="prose prose-lg max-w-none">
                        {sections[section.id]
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
                  Preview Mode - This is how your blog post will appear when published
                </p>
              </footer>
            </article>
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}