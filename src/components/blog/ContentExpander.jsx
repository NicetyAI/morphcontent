import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { Maximize2, Loader2, CheckCircle, Plus } from 'lucide-react';
import { base44 } from '@/api/base44Client';

export default function ContentExpander({ 
  content, 
  sectionTitle,
  blogTitle,
  onExpand 
}) {
  const [selectedText, setSelectedText] = useState('');
  const [selectionPosition, setSelectionPosition] = useState(null);
  const [isExpanding, setIsExpanding] = useState(false);
  const [showPopover, setShowPopover] = useState(false);
  const [expandedText, setExpandedText] = useState('');
  const [showSuccess, setShowSuccess] = useState(false);

  useEffect(() => {
    const handleSelection = () => {
      const selection = window.getSelection();
      const text = selection.toString().trim();
      
      if (text.length > 10) {
        const range = selection.getRangeAt(0);
        const rect = range.getBoundingClientRect();
        
        setSelectedText(text);
        setSelectionPosition({
          top: rect.bottom + window.scrollY,
          left: rect.left + window.scrollX + (rect.width / 2)
        });
        setShowPopover(true);
        setExpandedText('');
        setShowSuccess(false);
      } else {
        setShowPopover(false);
      }
    };

    document.addEventListener('mouseup', handleSelection);
    document.addEventListener('selectionchange', () => {
      if (!window.getSelection().toString()) {
        setTimeout(() => setShowPopover(false), 100);
      }
    });

    return () => {
      document.removeEventListener('mouseup', handleSelection);
    };
  }, []);

  const handleExpand = async (mode) => {
    setIsExpanding(true);
    setExpandedText('');
    
    try {
      const { data: result } = await base44.functions.invoke('expandContent', {
        selectedText: selectedText,
        surroundingContext: content,
        sectionTitle: sectionTitle,
        blogTitle: blogTitle,
        expansionMode: mode
      });
      
      setExpandedText(result.expanded_text);
    } catch (error) {
      console.error('Expansion failed:', error);
    } finally {
      setIsExpanding(false);
    }
  };

  const handleInsert = () => {
    if (expandedText) {
      // Find the selected text in content and replace with expanded version
      const newContent = content.replace(selectedText, expandedText);
      onExpand(newContent);
      setShowSuccess(true);
      setTimeout(() => {
        setShowPopover(false);
        setShowSuccess(false);
      }, 1500);
    }
  };

  if (!showPopover || !selectedText) return null;

  return (
    <div
      style={{
        position: 'fixed',
        top: selectionPosition?.top + 10,
        left: selectionPosition?.left,
        transform: 'translateX(-50%)',
        zIndex: 50,
      }}
    >
      <Popover open={showPopover} onOpenChange={setShowPopover}>
        <PopoverTrigger asChild>
          <Button
            size="sm"
            className="bg-indigo-600 hover:bg-indigo-700 shadow-lg gap-2"
          >
            <Maximize2 className="w-3 h-3" />
            Expand Content
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-96" align="center">
          <div className="space-y-3">
            <div className="text-sm">
              <p className="font-semibold text-gray-900 mb-2">Selected Text:</p>
              <p className="text-gray-600 text-xs bg-gray-50 p-2 rounded border border-gray-200">
                {selectedText.substring(0, 100)}...
              </p>
            </div>

            {!expandedText && !isExpanding && (
              <div className="space-y-2">
                <p className="text-xs font-semibold text-gray-700">Expansion Mode:</p>
                <div className="grid grid-cols-2 gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleExpand('detail')}
                    className="text-xs"
                  >
                    Add Details
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleExpand('examples')}
                    className="text-xs"
                  >
                    Add Examples
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleExpand('elaborate')}
                    className="text-xs"
                  >
                    Elaborate More
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleExpand('subtopics')}
                    className="text-xs"
                  >
                    Add Subtopics
                  </Button>
                </div>
              </div>
            )}

            {isExpanding && (
              <div className="flex items-center justify-center py-4">
                <Loader2 className="w-5 h-5 text-indigo-600 animate-spin" />
              </div>
            )}

            {expandedText && !isExpanding && (
              <div className="space-y-3">
                <div className="max-h-64 overflow-y-auto">
                  <p className="text-xs font-semibold text-gray-700 mb-2">Expanded Version:</p>
                  <div className="text-xs text-gray-700 bg-green-50 p-3 rounded border border-green-200 space-y-2">
                    {expandedText.split('\n\n').map((para, idx) => (
                      <p key={idx}>{para}</p>
                    ))}
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    onClick={handleInsert}
                    className="flex-1 bg-green-600 hover:bg-green-700 gap-2"
                  >
                    {showSuccess ? (
                      <>
                        <CheckCircle className="w-3 h-3" />
                        Inserted!
                      </>
                    ) : (
                      <>
                        <Plus className="w-3 h-3" />
                        Replace with Expanded
                      </>
                    )}
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      setExpandedText('');
                    }}
                  >
                    Try Again
                  </Button>
                </div>
              </div>
            )}
          </div>
        </PopoverContent>
      </Popover>
    </div>
  );
}