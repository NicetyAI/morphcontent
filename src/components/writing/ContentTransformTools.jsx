import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Loader2, RotateCw, Maximize2, Minimize2, CheckCircle2 } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { ScrollArea } from '@/components/ui/scroll-area';

export default function ContentTransformTools({ selectedText, onApplyTransform }) {
  const [isProcessing, setIsProcessing] = useState(false);
  const [showDialog, setShowDialog] = useState(false);
  const [transformedText, setTransformedText] = useState('');
  const [operation, setOperation] = useState('');
  const [tone, setTone] = useState('professional');

  const handleRewrite = async (selectedTone) => {
    if (!selectedText || selectedText.length < 10) {
      alert('Please select some text to rewrite (at least 10 characters)');
      return;
    }

    setOperation('rewrite');
    setTone(selectedTone);
    setIsProcessing(true);
    setShowDialog(true);
    setTransformedText('');

    try {
      const { data: result } = await base44.functions.invoke('transformWritingContent', {
        content: selectedText,
        operation: 'rewrite',
        tone: selectedTone
      });

      setTransformedText(result.transformed_content);
    } catch (error) {
      console.error('Rewrite failed:', error);
      setTransformedText('Failed to rewrite content. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleExpand = async () => {
    if (!selectedText || selectedText.length < 10) {
      alert('Please select some text to expand (at least 10 characters)');
      return;
    }

    setOperation('expand');
    setIsProcessing(true);
    setShowDialog(true);
    setTransformedText('');

    try {
      const { data: result } = await base44.functions.invoke('transformWritingContent', {
        content: selectedText,
        operation: 'expand'
      });

      setTransformedText(result.transformed_content);
    } catch (error) {
      console.error('Expand failed:', error);
      setTransformedText('Failed to expand content. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleSummarize = async () => {
    if (!selectedText || selectedText.length < 50) {
      alert('Please select text to summarize (at least 50 characters)');
      return;
    }

    setOperation('summarize');
    setIsProcessing(true);
    setShowDialog(true);
    setTransformedText('');

    try {
      const { data: result } = await base44.functions.invoke('transformWritingContent', {
        content: selectedText,
        operation: 'summarize'
      });

      setTransformedText(result.transformed_content);
    } catch (error) {
      console.error('Summarize failed:', error);
      setTransformedText('Failed to summarize content. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleApply = () => {
    if (transformedText && onApplyTransform) {
      onApplyTransform(transformedText, selectedText);
      setShowDialog(false);
      setTransformedText('');
    }
  };

  const getOperationTitle = () => {
    if (operation === 'rewrite') return `Rewrite (${tone})`;
    if (operation === 'expand') return 'Expand Content';
    if (operation === 'summarize') return 'Summarize Content';
    return 'Transform Content';
  };

  return (
    <>
      <Card className="p-4 glass border border-gray-200">
        <h3 className="text-sm font-semibold text-gray-900 mb-3">✨ Content Transform Tools</h3>
        
        <div className="space-y-3">
          {/* Rewrite with Tone */}
          <div className="space-y-2">
            <label className="text-xs font-medium text-gray-600">Rewrite with Tone</label>
            <div className="flex gap-2">
              <Select defaultValue="professional" onValueChange={(value) => handleRewrite(value)}>
                <SelectTrigger className="flex-1 h-9 text-xs">
                  <SelectValue placeholder="Select tone" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="professional">Professional</SelectItem>
                  <SelectItem value="casual">Casual</SelectItem>
                  <SelectItem value="formal">Formal</SelectItem>
                  <SelectItem value="persuasive">Persuasive</SelectItem>
                  <SelectItem value="friendly">Friendly</SelectItem>
                  <SelectItem value="confident">Confident</SelectItem>
                  <SelectItem value="empathetic">Empathetic</SelectItem>
                </SelectContent>
              </Select>
              <Button
                size="sm"
                variant="outline"
                onClick={() => handleRewrite('professional')}
                className="gap-2"
              >
                <RotateCw className="w-3 h-3" />
                Go
              </Button>
            </div>
          </div>

          {/* Expand Content */}
          <Button
            variant="outline"
            size="sm"
            onClick={handleExpand}
            className="w-full gap-2 text-xs"
          >
            <Maximize2 className="w-3 h-3" />
            Expand Selected Text
          </Button>

          {/* Summarize Content */}
          <Button
            variant="outline"
            size="sm"
            onClick={handleSummarize}
            className="w-full gap-2 text-xs"
          >
            <Minimize2 className="w-3 h-3" />
            Summarize Selected Text
          </Button>
        </div>

        <p className="text-xs text-gray-500 mt-3">
          Select text in the editor above to use these tools
        </p>
      </Card>

      {/* Transform Result Dialog */}
      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle>{getOperationTitle()}</DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            {/* Original Text */}
            <div>
              <label className="text-xs font-medium text-gray-600 mb-1 block">Original Text</label>
              <ScrollArea className="h-32 border border-gray-200 rounded-lg p-3 bg-gray-50">
                <p className="text-sm text-gray-700 leading-relaxed">{selectedText}</p>
              </ScrollArea>
            </div>

            {/* Transformed Text */}
            <div>
              <label className="text-xs font-medium text-gray-600 mb-1 block">
                {isProcessing ? 'Transforming...' : 'Transformed Text'}
              </label>
              <ScrollArea className="h-48 border border-gray-200 rounded-lg p-3 bg-white">
                {isProcessing ? (
                  <div className="flex items-center justify-center h-full">
                    <Loader2 className="w-6 h-6 animate-spin text-indigo-600" />
                  </div>
                ) : (
                  <p className="text-sm text-gray-900 leading-relaxed whitespace-pre-wrap">
                    {transformedText}
                  </p>
                )}
              </ScrollArea>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowDialog(false)}>
              Cancel
            </Button>
            <Button
              onClick={handleApply}
              disabled={!transformedText || isProcessing}
              className="gap-2"
            >
              <CheckCircle2 className="w-4 h-4" />
              Replace Original Text
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}