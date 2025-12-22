import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { 
  RefreshCw, 
  Maximize2, 
  Minimize2,
  Type,
  Loader2
} from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';

export default function ContentEditingTools({ 
  content, 
  onEdit,
  isProcessing 
}) {
  const [showDialog, setShowDialog] = useState(false);
  const [editedContent, setEditedContent] = useState(null);
  const [activeOperation, setActiveOperation] = useState(null);

  const handleEdit = async (operation) => {
    setActiveOperation(operation);
    setEditedContent(null);
    const result = await onEdit(operation);
    if (result) {
      setEditedContent(result.content);
      setShowDialog(true);
    }
    setActiveOperation(null);
  };

  const handleApply = () => {
    if (editedContent) {
      onEdit('apply', editedContent);
      setShowDialog(false);
      setEditedContent(null);
    }
  };

  const handleRegenerate = async () => {
    if (activeOperation) {
      const result = await onEdit(activeOperation);
      if (result) {
        setEditedContent(result.content);
      }
    }
  };

  return (
    <>
      <div className="flex items-center gap-2 flex-wrap">
        <Button
          size="sm"
          variant="outline"
          onClick={() => handleEdit('rewrite')}
          disabled={isProcessing || activeOperation === 'rewrite'}
          className="text-xs h-8"
        >
          {activeOperation === 'rewrite' ? (
            <Loader2 className="w-3 h-3 mr-1.5 animate-spin" />
          ) : (
            <RefreshCw className="w-3 h-3 mr-1.5" />
          )}
          Rewrite
        </Button>

        <Button
          size="sm"
          variant="outline"
          onClick={() => handleEdit('expand')}
          disabled={isProcessing || activeOperation === 'expand'}
          className="text-xs h-8"
        >
          {activeOperation === 'expand' ? (
            <Loader2 className="w-3 h-3 mr-1.5 animate-spin" />
          ) : (
            <Maximize2 className="w-3 h-3 mr-1.5" />
          )}
          Expand
        </Button>

        <Button
          size="sm"
          variant="outline"
          onClick={() => handleEdit('shorten')}
          disabled={isProcessing || activeOperation === 'shorten'}
          className="text-xs h-8"
        >
          {activeOperation === 'shorten' ? (
            <Loader2 className="w-3 h-3 mr-1.5 animate-spin" />
          ) : (
            <Minimize2 className="w-3 h-3 mr-1.5" />
          )}
          Shorten
        </Button>

        <Button
          size="sm"
          variant="outline"
          onClick={() => handleEdit('alternative')}
          disabled={isProcessing || activeOperation === 'alternative'}
          className="text-xs h-8"
        >
          {activeOperation === 'alternative' ? (
            <Loader2 className="w-3 h-3 mr-1.5 animate-spin" />
          ) : (
            <Type className="w-3 h-3 mr-1.5" />
          )}
          Alternative
        </Button>
      </div>

      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent className="max-w-4xl max-h-[80vh]">
          <DialogHeader>
            <DialogTitle>Review Edited Content</DialogTitle>
            <DialogDescription>
              Review the AI-edited version and apply it to your section or regenerate for a different result.
            </DialogDescription>
          </DialogHeader>
          
          <ScrollArea className="h-96 w-full rounded-md border p-4">
            <div className="prose prose-gray max-w-none">
              {editedContent?.split('\n\n').map((paragraph, idx) => (
                <p key={idx} className="text-gray-700 leading-relaxed mb-4">
                  {paragraph}
                </p>
              ))}
            </div>
          </ScrollArea>

          <DialogFooter className="gap-2">
            <Button
              variant="outline"
              onClick={handleRegenerate}
              disabled={!activeOperation}
            >
              <RefreshCw className="w-4 h-4 mr-2" />
              Try Again
            </Button>
            <Button
              variant="outline"
              onClick={() => setShowDialog(false)}
            >
              Cancel
            </Button>
            <Button
              onClick={handleApply}
              className="bg-indigo-600 hover:bg-indigo-700"
            >
              Apply Changes
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}