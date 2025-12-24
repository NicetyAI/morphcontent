import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { History, RotateCcw, Clock, FileText, Loader2 } from 'lucide-react';
import { format } from 'date-fns';

export default function VersionHistory({ postId, onRestore, open, onClose }) {
  const queryClient = useQueryClient();
  const [selectedVersion, setSelectedVersion] = useState(null);
  const [showPreview, setShowPreview] = useState(false);

  const { data: versions, isLoading } = useQuery({
    queryKey: ['postVersions', postId],
    queryFn: () => base44.entities.BlogPostVersion.filter(
      { post_id: postId },
      '-version_number'
    ),
    enabled: !!postId && open,
    initialData: [],
  });

  const handleRestore = (version) => {
    if (confirm(`Restore to version ${version.version_number}? Current content will be saved as a new version.`)) {
      onRestore(version);
      onClose();
    }
  };

  return (
    <>
      <Dialog open={open} onOpenChange={onClose}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <History className="w-5 h-5" />
              Version History
            </DialogTitle>
            <DialogDescription>
              View and restore previous versions of this blog post
            </DialogDescription>
          </DialogHeader>

          <ScrollArea className="h-96 w-full pr-4">
            {isLoading ? (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="w-6 h-6 animate-spin text-indigo-500" />
              </div>
            ) : versions.length === 0 ? (
              <div className="text-center py-12">
                <History className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                <p className="text-gray-500">No version history available</p>
                <p className="text-sm text-gray-400 mt-1">
                  Versions are created automatically when you save changes
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {versions.map((version, index) => (
                  <div
                    key={version.id}
                    className="border border-gray-200 rounded-lg p-4 hover:border-indigo-300 hover:bg-indigo-50/50 transition-colors"
                  >
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-semibold text-gray-900">
                            Version {version.version_number}
                          </span>
                          {index === 0 && (
                            <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded">
                              Latest
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-2 text-xs text-gray-500">
                          <Clock className="w-3 h-3" />
                          {format(new Date(version.created_date), 'MMM d, yyyy h:mm a')}
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            setSelectedVersion(version);
                            setShowPreview(true);
                          }}
                          className="gap-1"
                        >
                          <FileText className="w-3 h-3" />
                          Preview
                        </Button>
                        {index !== 0 && (
                          <Button
                            size="sm"
                            onClick={() => handleRestore(version)}
                            className="gap-1"
                          >
                            <RotateCcw className="w-3 h-3" />
                            Restore
                          </Button>
                        )}
                      </div>
                    </div>

                    {version.change_summary && (
                      <p className="text-sm text-gray-600 mt-2">
                        {version.change_summary}
                      </p>
                    )}

                    <div className="flex items-center gap-4 mt-2 text-xs text-gray-500">
                      <span>{version.word_count || 0} words</span>
                      {version.title !== versions[0]?.title && (
                        <span className="text-amber-600">Title changed</span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </ScrollArea>
        </DialogContent>
      </Dialog>

      {/* Preview Dialog */}
      <Dialog open={showPreview} onOpenChange={setShowPreview}>
        <DialogContent className="max-w-3xl max-h-[80vh]">
          <DialogHeader>
            <DialogTitle>
              {selectedVersion?.title}
              <span className="text-sm font-normal text-gray-500 ml-2">
                (Version {selectedVersion?.version_number})
              </span>
            </DialogTitle>
          </DialogHeader>

          <ScrollArea className="h-96 w-full rounded-md border p-6">
            <div className="prose prose-gray max-w-none">
              {selectedVersion?.content.split('\n\n').map((paragraph, idx) => (
                <p key={idx} className="text-gray-700 leading-relaxed mb-4">
                  {paragraph}
                </p>
              ))}
            </div>
          </ScrollArea>

          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setShowPreview(false)}>
              Close
            </Button>
            <Button 
              onClick={() => {
                setShowPreview(false);
                handleRestore(selectedVersion);
              }}
              className="gap-2"
            >
              <RotateCcw className="w-4 h-4" />
              Restore This Version
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}