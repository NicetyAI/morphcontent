import React, { useState } from 'react';
import { Palette, Upload, Sparkles, RefreshCw, Download, X } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import toast from 'react-hot-toast';

const STYLE_PRESETS = [
  { id: 'van_gogh', name: 'Van Gogh', prompt: 'Van Gogh starry night impressionist painting style', image: 'https://images.unsplash.com/photo-1549887534-1541e9326642?auto=format&fit=crop&w=200&q=80' },
  { id: 'watercolor', name: 'Watercolor', prompt: 'Soft watercolor painting with flowing colors and gentle brush strokes', image: 'https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?auto=format&fit=crop&w=200&q=80' },
  { id: 'anime', name: 'Anime', prompt: 'Japanese anime art style with vibrant colors and detailed line work', image: 'https://images.unsplash.com/photo-1578632738980-422cc3a4c092?auto=format&fit=crop&w=200&q=80' },
  { id: 'sketch', name: 'Sketch', prompt: 'Pencil sketch drawing style with cross-hatching and shading', image: 'https://images.unsplash.com/photo-1513364776144-60967b0f800f?auto=format&fit=crop&w=200&q=80' },
  { id: 'oil_painting', name: 'Oil Paint', prompt: 'Rich oil painting with thick brush strokes and texture', image: 'https://images.unsplash.com/photo-1547826039-bfc35e0f1ea8?auto=format&fit=crop&w=200&q=80' },
  { id: 'pixel_art', name: 'Pixel Art', prompt: 'Retro pixel art style with 8-bit aesthetic', image: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=200&q=80' }
];

export default function StyleTransferPanel({ sourceImageUrl, onTransferComplete }) {
  const [selectedStyle, setSelectedStyle] = useState(null);
  const [customStyleUrl, setCustomStyleUrl] = useState('');
  const [isTransferring, setIsTransferring] = useState(false);
  const [showUpload, setShowUpload] = useState(false);
  const [uploadedFile, setUploadedFile] = useState(null);

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      toast.error('Please upload an image file');
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      toast.error('Image must be less than 10MB');
      return;
    }

    const loadingToast = toast.loading('Uploading style image...');
    try {
      const response = await base44.integrations.Core.UploadFile({ file });
      setCustomStyleUrl(response.file_url);
      setUploadedFile(file.name);
      toast.dismiss(loadingToast);
      toast.success('Style image uploaded!');
    } catch (error) {
      toast.dismiss(loadingToast);
      toast.error('Failed to upload image');
    }
  };

  const handleApplyStyle = async () => {
    if (!sourceImageUrl) {
      toast.error('No source image to apply style to');
      return;
    }

    const stylePrompt = selectedStyle 
      ? STYLE_PRESETS.find(s => s.id === selectedStyle)?.prompt 
      : 'Apply the artistic style from the reference image';

    if (!selectedStyle && !customStyleUrl) {
      toast.error('Please select a style or upload a style reference');
      return;
    }

    setIsTransferring(true);
    const loadingToast = toast.loading('Applying style transfer...');

    try {
      const response = await base44.functions.invoke('applyStyleTransfer', {
        imageUrl: sourceImageUrl,
        stylePrompt: stylePrompt
      });

      toast.dismiss(loadingToast);

      if (response.data?.taskId) {
        toast.success('Style transfer queued! Check results in a moment.');
        if (onTransferComplete) {
          onTransferComplete(response.data);
        }
      }
    } catch (error) {
      toast.dismiss(loadingToast);
      toast.error('Failed to apply style: ' + error.message);
    } finally {
      setIsTransferring(false);
    }
  };

  return (
    <div className="glass-strong border border-gray-200 rounded-xl p-4 space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-bold text-gray-900 flex items-center gap-2">
          <Palette className="w-4 h-4 text-indigo-600" />
          Style Transfer
        </h3>
        <button
          onClick={() => setShowUpload(!showUpload)}
          className="text-xs font-bold text-indigo-600 hover:underline flex items-center gap-1"
        >
          <Upload className="w-3 h-3" />
          Custom Style
        </button>
      </div>

      {showUpload && (
        <div className="space-y-2">
          <label className="block">
            <div className="border-2 border-dashed border-gray-300 hover:border-indigo-400 rounded-lg p-4 transition-all cursor-pointer text-center">
              <input
                type="file"
                accept="image/*"
                onChange={handleFileUpload}
                className="hidden"
              />
              <Upload className="w-5 h-5 text-gray-400 mx-auto mb-2" />
              <p className="text-xs font-medium text-gray-700">
                {uploadedFile || 'Upload style reference'}
              </p>
              <p className="text-[10px] text-gray-500 mt-1">JPG, PNG up to 10MB</p>
            </div>
          </label>
          {customStyleUrl && (
            <div className="relative">
              <img src={customStyleUrl} alt="Style reference" className="w-full h-20 object-cover rounded-lg" />
              <button
                onClick={() => {
                  setCustomStyleUrl('');
                  setUploadedFile(null);
                }}
                className="absolute top-1 right-1 p-1 bg-black/50 hover:bg-black/70 rounded-full text-white"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
          )}
        </div>
      )}

      <div className="space-y-2">
        <p className="text-xs font-bold text-gray-600 uppercase">Style Presets</p>
        <div className="grid grid-cols-3 gap-2">
          {STYLE_PRESETS.map((style) => (
            <button
              key={style.id}
              onClick={() => setSelectedStyle(style.id)}
              className={`relative rounded-lg overflow-hidden border-2 transition-all ${
                selectedStyle === style.id
                  ? 'border-indigo-500 ring-2 ring-indigo-200'
                  : 'border-gray-200 hover:border-gray-300'
              }`}
            >
              <img src={style.image} alt={style.name} className="w-full h-16 object-cover" />
              <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                <p className="text-[10px] font-bold text-white">{style.name}</p>
              </div>
            </button>
          ))}
        </div>
      </div>

      <button
        onClick={handleApplyStyle}
        disabled={isTransferring || (!selectedStyle && !customStyleUrl) || !sourceImageUrl}
        className="w-full py-2.5 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-lg text-xs font-bold flex items-center justify-center gap-2 hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {isTransferring ? (
          <>
            <RefreshCw className="w-3 h-3 animate-spin" />
            Applying Style...
          </>
        ) : (
          <>
            <Sparkles className="w-3 h-3" />
            Apply Style Transfer
          </>
        )}
      </button>
    </div>
  );
}