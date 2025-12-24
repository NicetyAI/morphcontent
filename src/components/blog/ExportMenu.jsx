import React, { useState } from 'react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';
import { Download, FileText, Globe, Loader2, Cloud } from 'lucide-react';
import { base44 } from '@/api/base44Client';

export default function ExportMenu({ post }) {
  const [isExporting, setIsExporting] = useState(false);

  const handleExportWordPress = async () => {
    setIsExporting(true);
    try {
      const response = await base44.functions.invoke('exportToWordPress', {
        title: post.title,
        content: post.content,
        status: 'draft',
        categories: post.industry ? [post.industry] : [],
        tags: post.tags || []
      });

      const blob = new Blob([response.data], { type: 'application/xml' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${post.title.substring(0, 30).replace(/[^a-z0-9]/gi, '-')}-wordpress.xml`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (error) {
      console.error('WordPress export failed:', error);
      alert('Export failed. Please try again.');
    } finally {
      setIsExporting(false);
    }
  };

  const handleExportGoogleDocs = async (uploadToDrive = false) => {
    setIsExporting(true);
    try {
      const response = await base44.functions.invoke('exportToGoogleDocs', {
        title: post.title,
        content: post.content,
        outline: post.outline,
        sections: post.sections,
        sectionImages: post.section_images,
        uploadToDrive: uploadToDrive
      });

      if (uploadToDrive && response.data?.success) {
        alert(`Successfully uploaded to Google Drive as Google Docs!\nFile: ${response.data.fileName}`);
      } else if (!uploadToDrive) {
        const blob = new Blob([response.data], { type: 'text/html' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${post.title.substring(0, 30).replace(/[^a-z0-9]/gi, '-')}-google-docs.html`;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
      }
    } catch (error) {
      console.error('Google Docs export failed:', error);
      alert('Failed to export. Please try again.');
    } finally {
      setIsExporting(false);
    }
  };

  const handleExportMarkdown = () => {
    let markdown = `# ${post.title}\n\n`;
    
    if (post.outline && post.sections) {
      post.outline.forEach(section => {
        if (post.sections[section.id]) {
          markdown += `## ${section.title}\n\n`;
          
          // Add image if available
          if (post.section_images && post.section_images[section.id]) {
            markdown += `![${section.title}](${post.section_images[section.id]})\n\n`;
          }
          
          markdown += `${post.sections[section.id]}\n\n`;
        }
      });
    } else {
      markdown += post.content;
    }

    const blob = new Blob([markdown], { type: 'text/markdown' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${post.title.substring(0, 30).replace(/[^a-z0-9]/gi, '-')}.md`;
    document.body.appendChild(a);
    a.click();
    window.URL.revokeObjectURL(url);
    document.body.removeChild(a);
  };

  const handleUploadToGoogleDrive = async (format = 'docx') => {
    setIsExporting(true);
    try {
      const response = await base44.functions.invoke('uploadToGoogleDrive', {
        title: post.title,
        content: post.content,
        format: format
      });

      if (response.data?.success) {
        alert(`Successfully uploaded to Google Drive!\nFile: ${response.data.fileName}`);
      } else {
        throw new Error('Upload failed');
      }
    } catch (error) {
      console.error('Google Drive upload failed:', error);
      alert('Failed to upload to Google Drive. Please make sure you have connected your Google account.');
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="sm" className="gap-2" disabled={isExporting}>
          {isExporting ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Exporting...
            </>
          ) : (
            <>
              <Download className="w-4 h-4" />
              Export
            </>
          )}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuItem onClick={() => handleExportGoogleDocs(true)} className="cursor-pointer">
          <Cloud className="w-4 h-4 mr-2 text-blue-600" />
          Export to Google Docs
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => handleUploadToGoogleDrive('docx')} className="cursor-pointer">
          <Cloud className="w-4 h-4 mr-2 text-blue-600" />
          Upload to Google Drive (TXT)
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={handleExportWordPress} className="cursor-pointer">
          <Globe className="w-4 h-4 mr-2" />
          WordPress (XML)
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => handleExportGoogleDocs(false)} className="cursor-pointer">
          <FileText className="w-4 h-4 mr-2" />
          Download HTML
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={handleExportMarkdown} className="cursor-pointer">
          <FileText className="w-4 h-4 mr-2" />
          Markdown (.md)
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}