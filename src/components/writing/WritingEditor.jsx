import React from 'react';
import { Textarea } from '@/components/ui/textarea';

export default function WritingEditor({ text, onChange, placeholder }) {
  return (
    <div className="h-full flex flex-col">
      <Textarea
        value={text}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="flex-1 resize-none border-0 bg-transparent text-gray-800 text-lg leading-relaxed 
                   placeholder:text-gray-400 focus-visible:ring-0 focus-visible:ring-offset-0
                   p-0 min-h-[400px] font-serif"
        style={{ 
          fontFamily: 'Georgia, "Times New Roman", serif',
          lineHeight: '1.8'
        }}
      />
    </div>
  );
}