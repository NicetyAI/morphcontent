import React, { useState } from 'react';
import { Wand2, Maximize, Eraser, Palette, RefreshCw, Sparkles } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import toast from 'react-hot-toast';

const STYLE_PRESETS = [
  { id: 'oil_painting', label: 'Oil Painting', prompt: 'Transform into a classical oil painting style with visible brush strokes and rich colors' },
  { id: 'watercolor', label: 'Watercolor', prompt: 'Render as a soft watercolor painting with flowing colors and subtle textures' },
  { id: 'digital_art', label: 'Digital Art', prompt: 'Convert to modern digital art style with vibrant colors and clean details' },
  { id: 'sketch', label: 'Pencil Sketch', prompt: 'Transform into a detailed pencil sketch with shading and fine lines' },
  { id: 'pop_art', label: 'Pop Art', prompt: 'Apply bold pop art style with bright colors and graphic elements' },
  { id: '3d_render', label: '3D Render', prompt: 'Create a photorealistic 3D rendered version with perfect lighting' }
];

export default function ImageEditingPanel({ imageUrl, onEditComplete }) {
  const [activeTab, setActiveTab] = useState('enhance');
  const [isProcessing, setIsProcessing] = useState(false);
  const [selectedStyle, setSelectedStyle] = useState(null);
  const [customPrompt, setCustomPrompt] = useState('');

  const handleUpscale = async (scale = 2) => {
    setIsProcessing(true);
    const loadingToast = toast.loading('Upscaling image...');
    
    try {
      const response = await base44.functions.invoke('upscaleImage', {
        imageUrl,
        scale
      });

      toast.dismiss(loadingToast);
      if (response.data?.success) {
        toast.success('Image upscaled! Processing...');
        if (onEditComplete) onEditComplete(response.data);
      }
    } catch (error) {
      toast.dismiss(loadingToast);
      toast.error('Failed to upscale image: ' + error.message);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleRemoveBackground = async () => {
    setIsProcessing(true);
    const loadingToast = toast.loading('Removing background...');
    
    try {
      const response = await base44.functions.invoke('removeBackground', {
        imageUrl
      });

      toast.dismiss(loadingToast);
      if (response.data?.success) {
        toast.success('Background removed! Processing...');
        if (onEditComplete) onEditComplete(response.data);
      }
    } catch (error) {
      toast.dismiss(loadingToast);
      toast.error('Failed to remove background: ' + error.message);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleStyleTransfer = async () => {
    if (!selectedStyle && !customPrompt) {
      toast.error('Please select a style or enter a custom prompt');
      return;
    }

    setIsProcessing(true);
    const loadingToast = toast.loading('Applying style transfer...');
    
    try {
      const stylePrompt = selectedStyle 
        ? STYLE_PRESETS.find(s => s.id === selectedStyle)?.prompt 
        : customPrompt;

      const response = await base44.functions.invoke('applyStyleTransfer', {
        imageUrl,
        stylePrompt
      });

      toast.dismiss(loadingToast);
      if (response.data?.success) {
        toast.success('Style applied! Processing...');
        if (onEditComplete) onEditComplete(response.data);
      }
    } catch (error) {
      toast.dismiss(loadingToast);
      toast.error('Failed to apply style: ' + error.message);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleGenerateVariations = async () => {
    setIsProcessing(true);
    const loadingToast = toast.loading('Generating variations...');
    
    try {
      const response = await base44.functions.invoke('generateImageVariations', {
        imageUrl,
        prompt: customPrompt || undefined,
        numberOfVariations: 4
      });

      toast.dismiss(loadingToast);
      if (response.data?.success) {
        toast.success('Variations generating! Check results in a moment...');
        if (onEditComplete) onEditComplete(response.data);
      }
    } catch (error) {
      toast.dismiss(loadingToast);
      toast.error('Failed to generate variations: ' + error.message);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="glass-strong border border-gray-200 rounded-xl p-5 space-y-4">
      <h3 className="text-sm font-bold text-gray-800 uppercase tracking-tight flex items-center gap-2">
        <Wand2 className="w-4 h-4 text-indigo-600" /> AI Editing Tools
      </h3>

      {/* Tabs */}
      <div className="flex gap-2 p-1 glass rounded-lg border border-gray-200">
        <button
          onClick={() => setActiveTab('enhance')}
          className={`flex-1 py-2 px-3 text-xs font-bold rounded-md transition-all ${
            activeTab === 'enhance'
              ? 'bg-white text-indigo-700 shadow-sm'
              : 'text-gray-600 hover:text-gray-900'
          }`}
        >
          Enhance
        </button>
        <button
          onClick={() => setActiveTab('style')}
          className={`flex-1 py-2 px-3 text-xs font-bold rounded-md transition-all ${
            activeTab === 'style'
              ? 'bg-white text-indigo-700 shadow-sm'
              : 'text-gray-600 hover:text-gray-900'
          }`}
        >
          Style
        </button>
        <button
          onClick={() => setActiveTab('variations')}
          className={`flex-1 py-2 px-3 text-xs font-bold rounded-md transition-all ${
            activeTab === 'variations'
              ? 'bg-white text-indigo-700 shadow-sm'
              : 'text-gray-600 hover:text-gray-900'
          }`}
        >
          Variations
        </button>
      </div>

      {/* Enhance Tab */}
      {activeTab === 'enhance' && (
        <div className="space-y-3">
          <button
            onClick={() => handleUpscale(2)}
            disabled={isProcessing}
            className="w-full py-3 glass border border-gray-300 hover:bg-gray-50 rounded-xl text-sm font-bold flex items-center justify-center gap-2 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Maximize className="w-4 h-4" />
            Upscale 2x
          </button>
          
          <button
            onClick={() => handleUpscale(4)}
            disabled={isProcessing}
            className="w-full py-3 glass border border-gray-300 hover:bg-gray-50 rounded-xl text-sm font-bold flex items-center justify-center gap-2 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Maximize className="w-4 h-4" />
            Upscale 4x
          </button>

          <button
            onClick={handleRemoveBackground}
            disabled={isProcessing}
            className="w-full py-3 glass border border-gray-300 hover:bg-gray-50 rounded-xl text-sm font-bold flex items-center justify-center gap-2 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Eraser className="w-4 h-4" />
            Remove Background
          </button>
        </div>
      )}

      {/* Style Tab */}
      {activeTab === 'style' && (
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-2">
            {STYLE_PRESETS.map(style => (
              <button
                key={style.id}
                onClick={() => setSelectedStyle(style.id)}
                className={`py-2 px-3 rounded-lg text-xs font-medium transition-all ${
                  selectedStyle === style.id
                    ? 'bg-indigo-100 border-2 border-indigo-500 text-indigo-700'
                    : 'glass border border-gray-300 hover:border-gray-400'
                }`}
              >
                {style.label}
              </button>
            ))}
          </div>

          <div>
            <label className="text-xs text-gray-600 font-semibold block mb-1.5">
              Or Custom Style
            </label>
            <textarea
              value={customPrompt}
              onChange={(e) => setCustomPrompt(e.target.value)}
              placeholder="Describe the style you want to apply..."
              rows={2}
              className="w-full glass border border-gray-300 rounded-lg px-3 py-2 text-sm resize-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
            />
          </div>

          <button
            onClick={handleStyleTransfer}
            disabled={isProcessing}
            className="w-full py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl text-sm font-bold flex items-center justify-center gap-2 transition-all hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Palette className="w-4 h-4" />
            Apply Style
          </button>
        </div>
      )}

      {/* Variations Tab */}
      {activeTab === 'variations' && (
        <div className="space-y-3">
          <div>
            <label className="text-xs text-gray-600 font-semibold block mb-1.5">
              Variation Prompt (Optional)
            </label>
            <textarea
              value={customPrompt}
              onChange={(e) => setCustomPrompt(e.target.value)}
              placeholder="Describe changes for variations (e.g., 'different colors', 'various angles')"
              rows={3}
              className="w-full glass border border-gray-300 rounded-lg px-3 py-2 text-sm resize-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
            />
          </div>

          <button
            onClick={handleGenerateVariations}
            disabled={isProcessing}
            className="w-full py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl text-sm font-bold flex items-center justify-center gap-2 transition-all hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Sparkles className="w-4 h-4" />
            Generate 4 Variations
          </button>

          <p className="text-xs text-gray-500 text-center italic">
            Creates 4 unique variations based on the current image
          </p>
        </div>
      )}

      {isProcessing && (
        <div className="flex items-center justify-center gap-2 py-2 text-xs text-indigo-600">
          <RefreshCw className="w-3 h-3 animate-spin" />
          Processing...
        </div>
      )}
    </div>
  );
}