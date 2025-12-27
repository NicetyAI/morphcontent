import React, { useState } from 'react';
import { Palette, Upload, Sparkles, RefreshCw, Check, Zap } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import toast from 'react-hot-toast';

const STYLE_PRESETS = [
  {
    id: 'van_gogh',
    name: 'Van Gogh',
    description: 'Impressionist brush strokes',
    thumbnail: 'https://images.unsplash.com/photo-1577083552990-89e6723b4b5f?w=200&h=150&fit=crop',
    prompt: 'oil painting style of Vincent van Gogh with bold brushstrokes, vibrant colors, and swirling patterns'
  },
  {
    id: 'anime',
    name: 'Anime',
    description: 'Japanese animation style',
    thumbnail: 'https://images.unsplash.com/photo-1578632738980-422cc3a4c092?w=200&h=150&fit=crop',
    prompt: 'anime and manga style with cel-shading, vibrant colors, expressive features, and clean linework'
  },
  {
    id: 'cyberpunk',
    name: 'Cyberpunk',
    description: 'Neon-lit futuristic aesthetic',
    thumbnail: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=200&h=150&fit=crop',
    prompt: 'cyberpunk style with neon lights, holographic elements, dark urban atmosphere, and futuristic aesthetics'
  },
  {
    id: 'watercolor',
    name: 'Watercolor',
    description: 'Soft watercolor painting',
    thumbnail: 'https://images.unsplash.com/photo-1547891654-e66ed7ebb968?w=200&h=150&fit=crop',
    prompt: 'watercolor painting style with soft washes, bleeding colors, and delicate brushwork'
  },
  {
    id: 'oil_painting',
    name: 'Oil Painting',
    description: 'Classic oil paint texture',
    thumbnail: 'https://images.unsplash.com/photo-1578301978018-3005759f48f7?w=200&h=150&fit=crop',
    prompt: 'oil painting style with rich textures, thick brushstrokes, and classical painting techniques'
  },
  {
    id: 'sketch',
    name: 'Pencil Sketch',
    description: 'Hand-drawn pencil art',
    thumbnail: 'https://images.unsplash.com/photo-1513364776144-60967b0f800f?w=200&h=150&fit=crop',
    prompt: 'pencil sketch style with detailed line work, cross-hatching, and graphite shading'
  },
  {
    id: 'pop_art',
    name: 'Pop Art',
    description: 'Bold colors & patterns',
    thumbnail: 'https://images.unsplash.com/photo-1541961017774-22349e4a1262?w=200&h=150&fit=crop',
    prompt: 'pop art style with bold colors, halftone patterns, and high contrast imagery'
  },
  {
    id: 'noir',
    name: 'Film Noir',
    description: 'Black & white dramatic',
    thumbnail: 'https://images.unsplash.com/photo-1485846234645-a62644f84728?w=200&h=150&fit=crop',
    prompt: 'film noir style with dramatic black and white contrast, venetian blind shadows, and moody lighting'
  },
  {
    id: 'vaporwave',
    name: 'Vaporwave',
    description: 'Retro 80s-90s aesthetic',
    thumbnail: 'https://images.unsplash.com/photo-1550684848-fac1c5b4e853?w=200&h=150&fit=crop',
    prompt: 'vaporwave aesthetic with pastel gradients, retro computer graphics, and nostalgic 80s-90s vibes'
  }
];

export default function VideoStyleTransferPanel({ videoUrl, videoId, onTransferComplete }) {
  const [selectedStyle, setSelectedStyle] = useState(null);
  const [customStyleImage, setCustomStyleImage] = useState(null);
  const [isUploading, setIsUploading] = useState(false);
  const [isApplying, setIsApplying] = useState(false);
  const [styleIntensity, setStyleIntensity] = useState(70);
  const [blendMode, setBlendMode] = useState('medium');

  const handleCustomUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    const uploadToast = toast.loading('Uploading style image...');

    try {
      const response = await base44.integrations.Core.UploadFile({ file });
      if (response.file_url) {
        setCustomStyleImage(response.file_url);
        setSelectedStyle(null);
        toast.dismiss(uploadToast);
        toast.success('Style image uploaded!');
      }
    } catch (error) {
      toast.dismiss(uploadToast);
      toast.error('Failed to upload: ' + error.message);
    } finally {
      setIsUploading(false);
    }
  };

  const handleApplyStyle = async () => {
    if (!videoUrl && !videoId) {
      toast.error('No video selected');
      return;
    }

    if (!selectedStyle && !customStyleImage) {
      toast.error('Please select a style or upload a custom image');
      return;
    }

    setIsApplying(true);
    const loadingToast = toast.loading('Applying style transfer to video...');

    try {
      const stylePrompt = selectedStyle 
        ? STYLE_PRESETS.find(s => s.id === selectedStyle)?.prompt
        : 'match the artistic style of the reference image';

      const response = await base44.functions.invoke('applyVideoStyleTransfer', {
        video_url: videoUrl,
        video_id: videoId,
        style_reference_url: customStyleImage,
        style_prompt: stylePrompt,
        intensity: styleIntensity / 100,
        blend_mode: blendMode
      });

      toast.dismiss(loadingToast);

      if (response.data?.success) {
        toast.success('Style transfer queued! Results will appear soon.');
        if (onTransferComplete) {
          onTransferComplete(response.data);
        }
      }
    } catch (error) {
      toast.dismiss(loadingToast);
      toast.error('Failed to apply style: ' + error.message);
    } finally {
      setIsApplying(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-bold text-slate-800 uppercase tracking-tight flex items-center gap-2">
          <Palette size={16} className="text-pink-600" />
          AI Style Transfer
        </h3>
        <div className="px-2 py-1 bg-purple-100 rounded-full text-[10px] font-bold text-purple-700">
          BETA
        </div>
      </div>

      <p className="text-xs text-slate-600 leading-relaxed">
        Transform your video with artistic styles or custom references
      </p>

      {/* Custom Upload */}
      <div className="space-y-2">
        <label className="text-xs font-bold text-slate-600 ml-1 block">
          Custom Style Image
        </label>
        <div className="relative">
          <input
            type="file"
            id="style-upload"
            accept="image/*"
            onChange={handleCustomUpload}
            className="hidden"
            disabled={isUploading}
          />
          <label
            htmlFor="style-upload"
            className={`border-2 border-dashed rounded-xl p-4 flex flex-col items-center justify-center gap-2 transition-all cursor-pointer ${
              customStyleImage
                ? 'border-green-300 bg-green-50'
                : 'border-slate-200 hover:border-pink-300 bg-slate-50'
            } ${isUploading ? 'opacity-50 cursor-not-allowed' : ''}`}
          >
            {customStyleImage ? (
              <>
                <Check size={20} className="text-green-600" />
                <p className="text-xs font-semibold text-green-700">
                  Style image uploaded
                </p>
              </>
            ) : (
              <>
                <Upload size={20} className="text-slate-400" />
                <p className="text-xs font-medium text-slate-600">
                  {isUploading ? 'Uploading...' : 'Upload reference image'}
                </p>
              </>
            )}
          </label>
        </div>
      </div>

      {/* Style Presets */}
      <div className="space-y-2">
        <label className="text-xs font-bold text-slate-600 ml-1 block">
          Or Choose Preset Style
        </label>
        <div className="grid grid-cols-3 gap-2 max-h-64 overflow-y-auto">
          {STYLE_PRESETS.map((style) => (
            <button
              key={style.id}
              onClick={() => {
                setSelectedStyle(style.id);
                setCustomStyleImage(null);
              }}
              className={`group relative rounded-lg overflow-hidden border-2 transition-all ${
                selectedStyle === style.id
                  ? 'border-pink-500 ring-2 ring-pink-200'
                  : 'border-slate-200 hover:border-slate-300'
              }`}
            >
              <img
                src={style.thumbnail}
                alt={style.name}
                className="w-full aspect-video object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent flex flex-col justify-end p-2">
                <p className="text-[10px] font-bold text-white">{style.name}</p>
                <p className="text-[8px] text-white/80">{style.description}</p>
              </div>
              {selectedStyle === style.id && (
                <div className="absolute top-1 right-1 bg-pink-500 text-white p-1 rounded-full">
                  <Check size={10} strokeWidth={3} />
                </div>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Style Intensity */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <label className="text-xs font-bold text-slate-600 ml-1">
            Style Intensity
          </label>
          <span className="text-xs font-bold text-pink-600">{styleIntensity}%</span>
        </div>
        <input
          type="range"
          min="0"
          max="100"
          value={styleIntensity}
          onChange={(e) => setStyleIntensity(Number(e.target.value))}
          className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-pink-600"
        />
        <div className="flex justify-between text-[10px] text-slate-400 font-medium">
          <span>Subtle</span>
          <span>Moderate</span>
          <span>Strong</span>
        </div>
      </div>

      {/* Blend Mode */}
      <div className="space-y-2">
        <label className="text-xs font-bold text-slate-600 ml-1 block">
          Blend Mode
        </label>
        <div className="grid grid-cols-3 gap-2">
          {['light', 'medium', 'strong'].map((mode) => (
            <button
              key={mode}
              onClick={() => setBlendMode(mode)}
              className={`py-2 px-3 rounded-lg text-xs font-bold transition-all ${
                blendMode === mode
                  ? 'bg-pink-100 text-pink-700 border-2 border-pink-300'
                  : 'bg-slate-50 text-slate-600 border-2 border-slate-200 hover:border-slate-300'
              }`}
            >
              {mode.charAt(0).toUpperCase() + mode.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* Apply Button */}
      <button
        onClick={handleApplyStyle}
        disabled={isApplying || (!selectedStyle && !customStyleImage)}
        className={`w-full py-3 rounded-xl font-bold text-sm flex items-center justify-center gap-2 transition-all ${
          isApplying || (!selectedStyle && !customStyleImage)
            ? 'bg-slate-200 text-slate-400 cursor-not-allowed'
            : 'bg-gradient-to-r from-purple-600 to-pink-600 text-white hover:shadow-lg hover:-translate-y-0.5'
        }`}
      >
        {isApplying ? (
          <>
            <RefreshCw size={16} className="animate-spin" />
            Applying Style...
          </>
        ) : (
          <>
            <Zap size={16} />
            Apply Style Transfer
          </>
        )}
      </button>

      <div className="flex items-start gap-2 p-3 bg-blue-50 border border-blue-200 rounded-lg">
        <Sparkles size={14} className="text-blue-600 mt-0.5 flex-shrink-0" />
        <p className="text-[10px] text-blue-700 leading-relaxed">
          Style transfer typically takes 2-5 minutes per video. Higher intensity creates more dramatic transformations.
        </p>
      </div>
    </div>
  );
}