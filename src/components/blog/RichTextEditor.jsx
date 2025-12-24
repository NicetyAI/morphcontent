import React, { useRef, useMemo } from 'react';
import ReactQuill from 'react-quill';
import 'react-quill/dist/quill.snow.css';
import { Button } from '@/components/ui/button';
import { Save, X } from 'lucide-react';

export default function RichTextEditor({ content, onSave, onCancel }) {
  const quillRef = useRef(null);
  const [editorContent, setEditorContent] = React.useState(content || '');

  const modules = useMemo(() => ({
    toolbar: [
      [{ 'header': [1, 2, 3, false] }],
      ['bold', 'italic', 'underline', 'strike'],
      [{ 'list': 'ordered'}, { 'list': 'bullet' }],
      [{ 'indent': '-1'}, { 'indent': '+1' }],
      ['link', 'image'],
      [{ 'align': [] }],
      ['blockquote', 'code-block'],
      ['clean']
    ]
  }), []);

  const formats = [
    'header',
    'bold', 'italic', 'underline', 'strike',
    'list', 'bullet', 'indent',
    'link', 'image',
    'align',
    'blockquote', 'code-block'
  ];

  const handleSave = () => {
    // Convert HTML to plain text with basic formatting
    const tempDiv = document.createElement('div');
    tempDiv.innerHTML = editorContent;
    
    // Convert headers
    tempDiv.querySelectorAll('h1, h2, h3').forEach(h => {
      h.textContent = h.textContent + '\n';
    });
    
    // Convert lists
    tempDiv.querySelectorAll('li').forEach(li => {
      li.textContent = '• ' + li.textContent + '\n';
    });
    
    // Convert paragraphs
    tempDiv.querySelectorAll('p').forEach(p => {
      p.textContent = p.textContent + '\n\n';
    });
    
    const plainText = tempDiv.textContent.trim();
    onSave(plainText);
  };

  return (
    <div className="bg-white rounded-lg border-2 border-indigo-200 overflow-hidden">
      <div className="p-4 bg-gradient-to-r from-indigo-50 to-purple-50 border-b border-indigo-200">
        <p className="text-sm font-medium text-gray-900">Edit Content</p>
      </div>
      
      <div className="p-4">
        <style>{`
          .rich-text-editor .ql-container {
            min-height: 300px;
            font-family: inherit;
            font-size: 15px;
          }
          .rich-text-editor .ql-editor {
            min-height: 300px;
            line-height: 1.7;
          }
          .rich-text-editor .ql-toolbar {
            border: 1px solid #e5e7eb;
            border-radius: 8px 8px 0 0;
            background: #f9fafb;
          }
          .rich-text-editor .ql-container {
            border: 1px solid #e5e7eb;
            border-radius: 0 0 8px 8px;
          }
          .rich-text-editor .ql-editor strong {
            font-weight: 600;
          }
          .rich-text-editor .ql-editor em {
            font-style: italic;
          }
          .rich-text-editor .ql-editor u {
            text-decoration: underline;
          }
          .rich-text-editor .ql-editor ol,
          .rich-text-editor .ql-editor ul {
            padding-left: 1.5em;
          }
          .rich-text-editor .ql-editor a {
            color: #4f46e5;
            text-decoration: underline;
          }
          .rich-text-editor .ql-editor blockquote {
            border-left: 4px solid #e5e7eb;
            padding-left: 16px;
            margin-left: 0;
            font-style: italic;
            color: #6b7280;
          }
          .rich-text-editor .ql-editor img {
            max-width: 100%;
            height: auto;
            margin: 1em 0;
          }
        `}</style>
        
        <div className="rich-text-editor">
          <ReactQuill
            ref={quillRef}
            theme="snow"
            value={editorContent}
            onChange={setEditorContent}
            modules={modules}
            formats={formats}
            placeholder="Start writing your content..."
          />
        </div>
      </div>

      <div className="p-4 bg-gray-50 border-t border-gray-200 flex items-center justify-end gap-3">
        <Button
          variant="outline"
          onClick={onCancel}
          className="gap-2"
        >
          <X className="w-4 h-4" />
          Cancel
        </Button>
        <Button
          onClick={handleSave}
          className="bg-indigo-600 hover:bg-indigo-700 gap-2"
        >
          <Save className="w-4 h-4" />
          Save Changes
        </Button>
      </div>
    </div>
  );
}