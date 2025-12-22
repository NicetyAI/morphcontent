import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Sparkles, Upload, Loader2 } from 'lucide-react';

export default function ImageGenerator({ 
  onGenerate, 
  onUpload, 
  isGenerating, 
  isUploading 
}) {
  const [imageStyle, setImageStyle] = useState('professional');
  const [aspectRatio, setAspectRatio] = useState('16:9');

  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      onUpload(file);
    }
  };

  return (
    <div className="space-y-4 p-4 bg-gray-50 rounded-lg border border-gray-200">
      <h4 className="font-semibold text-gray-900 text-sm">Add Image</h4>
      
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-2">
          <Label className="text-xs text-gray-700">Image Style</Label>
          <Select value={imageStyle} onValueChange={setImageStyle}>
            <SelectTrigger className="h-9 text-sm">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="professional">Professional</SelectItem>
              <SelectItem value="creative">Creative</SelectItem>
              <SelectItem value="minimalist">Minimalist</SelectItem>
              <SelectItem value="photorealistic">Photorealistic</SelectItem>
              <SelectItem value="illustration">Illustration</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label className="text-xs text-gray-700">Aspect Ratio</Label>
          <Select value={aspectRatio} onValueChange={setAspectRatio}>
            <SelectTrigger className="h-9 text-sm">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="16:9">16:9 (Landscape)</SelectItem>
              <SelectItem value="4:3">4:3 (Standard)</SelectItem>
              <SelectItem value="1:1">1:1 (Square)</SelectItem>
              <SelectItem value="9:16">9:16 (Portrait)</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="flex gap-2">
        <Button
          onClick={() => onGenerate(imageStyle, aspectRatio)}
          disabled={isGenerating || isUploading}
          size="sm"
          className="flex-1 bg-indigo-600 hover:bg-indigo-700 h-9"
        >
          {isGenerating ? (
            <>
              <Loader2 className="w-3 h-3 mr-2 animate-spin" />
              Generating...
            </>
          ) : (
            <>
              <Sparkles className="w-3 h-3 mr-2" />
              Generate AI Image
            </>
          )}
        </Button>

        <label className="flex-1">
          <input
            type="file"
            accept="image/*"
            onChange={handleFileUpload}
            disabled={isGenerating || isUploading}
            className="hidden"
          />
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={isGenerating || isUploading}
            className="w-full h-9"
            onClick={(e) => {
              e.preventDefault();
              e.currentTarget.previousElementSibling?.click();
            }}
          >
            {isUploading ? (
              <>
                <Loader2 className="w-3 h-3 mr-2 animate-spin" />
                Uploading...
              </>
            ) : (
              <>
                <Upload className="w-3 h-3 mr-2" />
                Upload Image
              </>
            )}
          </Button>
        </label>
      </div>
    </div>
  );
}