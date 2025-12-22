import React, { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { 
  FileText, 
  FileDown, 
  Copy, 
  Check,
  Loader2 
} from 'lucide-react';

export default function ExportDialog({ 
  open, 
  onClose, 
  onExport, 
  isExporting 
}) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    await onExport('clipboard');
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Export Blog Post</DialogTitle>
        </DialogHeader>
        
        <div className="space-y-3 py-4">
          <Button
            onClick={() => onExport('pdf')}
            disabled={isExporting}
            className="w-full justify-start h-12 bg-red-50 text-red-700 hover:bg-red-100 border border-red-200"
            variant="outline"
          >
            {isExporting ? (
              <Loader2 className="w-5 h-5 mr-3 animate-spin" />
            ) : (
              <FileDown className="w-5 h-5 mr-3" />
            )}
            Export as PDF
          </Button>

          <Button
            onClick={() => onExport('docx')}
            disabled={isExporting}
            className="w-full justify-start h-12 bg-blue-50 text-blue-700 hover:bg-blue-100 border border-blue-200"
            variant="outline"
          >
            {isExporting ? (
              <Loader2 className="w-5 h-5 mr-3 animate-spin" />
            ) : (
              <FileDown className="w-5 h-5 mr-3" />
            )}
            Export as DOCX
          </Button>

          <Button
            onClick={() => onExport('txt')}
            disabled={isExporting}
            className="w-full justify-start h-12 bg-gray-50 text-gray-700 hover:bg-gray-100 border border-gray-200"
            variant="outline"
          >
            {isExporting ? (
              <Loader2 className="w-5 h-5 mr-3 animate-spin" />
            ) : (
              <FileText className="w-5 h-5 mr-3" />
            )}
            Export as Plain Text
          </Button>

          <div className="border-t border-gray-200 pt-3">
            <Button
              onClick={handleCopy}
              disabled={isExporting || copied}
              className="w-full justify-start h-12"
              variant="outline"
            >
              {copied ? (
                <>
                  <Check className="w-5 h-5 mr-3 text-green-600" />
                  <span className="text-green-600">Copied to Clipboard!</span>
                </>
              ) : (
                <>
                  <Copy className="w-5 h-5 mr-3" />
                  Copy to Clipboard
                </>
              )}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}