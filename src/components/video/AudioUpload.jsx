import React, { useState } from 'react';
import { Music, Upload, X, Volume2, Mic } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { base44 } from '@/api/base44Client';

export default function AudioUpload({ 
  type = 'music', // 'music' or 'voiceover'
  onUpload,
  currentFile 
}) {
  const [isUploading, setIsUploading] = useState(false);

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate audio file
    if (!file.type.startsWith('audio/')) {
      alert('Please upload an audio file (MP3, WAV, etc.)');
      return;
    }

    setIsUploading(true);
    try {
      const response = await base44.integrations.Core.UploadFile({ file });
      onUpload({
        name: file.name,
        url: response.file_url,
        size: file.size,
        type: file.type
      });
    } catch (error) {
      console.error('Failed to upload audio:', error);
      alert('Failed to upload audio file. Please try again.');
    } finally {
      setIsUploading(false);
    }
  };

  const handleRemove = () => {
    onUpload(null);
  };

  const Icon = type === 'voiceover' ? Mic : Music;
  const label = type === 'voiceover' ? 'Voiceover' : 'Background Music';

  return (
    <div className="space-y-2">
      <label className="text-sm font-bold text-slate-700 uppercase tracking-tight flex items-center gap-2">
        <Icon size={16} className="text-pink-600" />
        Custom {label}
      </label>

      {currentFile ? (
        <div className="bg-pink-50 border border-pink-200 rounded-xl p-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-pink-100 rounded-lg flex items-center justify-center">
              <Volume2 size={18} className="text-pink-600" />
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-900">{currentFile.name}</p>
              <p className="text-xs text-slate-500">
                {(currentFile.size / 1024 / 1024).toFixed(2)} MB
              </p>
            </div>
          </div>
          <Button
            size="sm"
            variant="ghost"
            onClick={handleRemove}
            className="text-slate-400 hover:text-red-500"
          >
            <X size={16} />
          </Button>
        </div>
      ) : (
        <label className={`border-2 border-dashed border-slate-200 rounded-xl p-4 flex flex-col items-center gap-2 cursor-pointer transition-all hover:border-pink-300 hover:bg-slate-50 ${
          isUploading ? 'opacity-50 pointer-events-none' : ''
        }`}>
          <input
            type="file"
            accept="audio/*"
            onChange={handleFileChange}
            className="hidden"
            disabled={isUploading}
          />
          <Upload size={20} className="text-slate-400" />
          <p className="text-xs font-semibold text-slate-600">
            {isUploading ? 'Uploading...' : `Upload ${label}`}
          </p>
          <p className="text-xs text-slate-400">MP3, WAV, or M4A</p>
        </label>
      )}
    </div>
  );
}