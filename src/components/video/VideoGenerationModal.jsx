import React, { useState } from 'react';
import { X, Play, Video, Clock, Layout as LayoutIcon, Palette, Music, Film, Zap, CheckCircle, RefreshCw } from 'lucide-react';
import { motion } from 'framer-motion';
import { base44 } from '@/api/base44Client';
import toast from 'react-hot-toast';

export default function VideoGenerationModal({ 
  isOpen, 
  onClose, 
  settings,
  onVideoQueued
}) {
  const [isGenerating, setIsGenerating] = useState(false);

  if (!isOpen) return null;

  const handleGenerate = async () => {
    setIsGenerating(true);
    const loadingToast = toast.loading('Queuing video generation...');

    try {
      // Map aspect ratio IDs to KIE API format
      const aspectRatioMap = {
        'portrait': '9:16',
        'landscape': '16:9',
        'square': '1:1',
        'classic': '3:4',
        'twitter': '4:3'
      };

      const response = await base44.functions.invoke('generateVeoVideo', {
        prompt: settings.script || settings.videoTopic,
        model: settings.selectedModel,
        aspectRatio: aspectRatioMap[settings.selectedRatio] || '9:16',
        imageUrls: [],
        enableTranslation: true
      });

      toast.dismiss(loadingToast);

      if (response.data?.taskId) {
        toast.success('Video queued for generation! Check Media Library for results.');
        onVideoQueued(response.data);
        onClose();
      } else {
        toast.error(response.data?.error || 'Failed to queue video generation');
      }
    } catch (error) {
      toast.dismiss(loadingToast);
      toast.error('Failed to start video generation: ' + error.message);
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white rounded-3xl w-full max-w-3xl max-h-[90vh] overflow-y-auto shadow-2xl"
      >
        {/* Header */}
        <div className="sticky top-0 bg-gradient-to-r from-purple-600 to-pink-600 text-white p-6 rounded-t-3xl">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-white/20 backdrop-blur rounded-xl flex items-center justify-center">
                <Video size={24} />
              </div>
              <div>
                <h2 className="text-2xl font-bold">Generate Video</h2>
                <p className="text-sm text-white/80">Review settings and start generation</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="text-white/80 hover:text-white p-2 hover:bg-white/10 rounded-lg transition-colors"
            >
              <X size={24} />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Script Preview */}
          <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200">
            <h3 className="text-sm font-bold text-slate-800 uppercase mb-3 flex items-center gap-2">
              <Film size={16} className="text-purple-600" /> Video Script
            </h3>
            <div className="bg-white rounded-xl p-4 max-h-48 overflow-y-auto text-sm text-slate-700 leading-relaxed">
              {settings.script || settings.videoTopic}
            </div>
          </div>

          {/* Settings Grid */}
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-purple-50 rounded-xl p-4 border border-purple-200">
              <div className="flex items-center gap-2 mb-2">
                <Clock size={16} className="text-purple-600" />
                <p className="text-xs font-bold text-purple-900 uppercase">Duration</p>
              </div>
              <p className="text-lg font-bold text-slate-900">{settings.videoDuration} seconds</p>
            </div>

            <div className="bg-pink-50 rounded-xl p-4 border border-pink-200">
              <div className="flex items-center gap-2 mb-2">
                <LayoutIcon size={16} className="text-pink-600" />
                <p className="text-xs font-bold text-pink-900 uppercase">Aspect Ratio</p>
              </div>
              <p className="text-lg font-bold text-slate-900">
                {(() => {
                  const map = { 'portrait': '9:16', 'landscape': '16:9', 'square': '1:1', 'classic': '3:4', 'twitter': '4:3' };
                  return map[settings.selectedRatio] || '9:16';
                })()}
              </p>
            </div>

            <div className="bg-blue-50 rounded-xl p-4 border border-blue-200">
              <div className="flex items-center gap-2 mb-2">
                <Palette size={16} className="text-blue-600" />
                <p className="text-xs font-bold text-blue-900 uppercase">Generation Type</p>
              </div>
              <p className="text-lg font-bold text-slate-900">Text-to-Video</p>
            </div>

            <div className="bg-green-50 rounded-xl p-4 border border-green-200">
              <div className="flex items-center gap-2 mb-2">
                <Music size={16} className="text-green-600" />
                <p className="text-xs font-bold text-green-900 uppercase">Translation</p>
              </div>
              <p className="text-sm font-bold text-slate-900">Enabled</p>
            </div>
          </div>

          {/* AI Model */}
          <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-2xl p-4 border-2 border-purple-200">
            <div className="flex items-center gap-2 mb-2">
              <Zap size={18} className="text-purple-600" />
              <p className="text-sm font-bold text-slate-900">AI Model</p>
            </div>
            <p className="text-lg font-bold text-purple-900">{settings.selectedModel || 'Veo 3.1 Fast'}</p>
            <p className="text-xs text-slate-600 mt-1">High-quality AI video generation</p>
          </div>

          {/* Platform Info */}
          <div className="bg-amber-50 rounded-xl p-4 border border-amber-200">
            <div className="flex items-center gap-2 mb-2">
              <CheckCircle size={16} className="text-amber-600" />
              <p className="text-xs font-bold text-amber-900 uppercase">Target Platforms</p>
            </div>
            <div className="flex flex-wrap gap-2">
              {settings.selectedPlatforms?.map((platform, i) => (
                <span key={i} className="px-2 py-1 bg-white rounded-lg text-xs font-semibold text-slate-700">
                  {platform.replace('_', ' ')}
                </span>
              ))}
            </div>
          </div>

          {/* Info Box */}
          <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
            <p className="text-sm text-blue-800 leading-relaxed">
              <strong>⏱️ Estimated Generation Time:</strong> 2-5 minutes
              <br />
              Video will appear in "Generated Videos" section when complete. You can continue working while it processes.
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="sticky bottom-0 bg-white border-t border-slate-200 p-6 rounded-b-3xl">
          <div className="flex gap-3">
            <button
              onClick={onClose}
              className="flex-1 py-3 border-2 border-slate-200 rounded-xl font-bold text-slate-700 hover:bg-slate-50 transition-all"
            >
              Cancel
            </button>
            <button
              onClick={handleGenerate}
              disabled={isGenerating}
              className="flex-1 py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-xl font-bold hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {isGenerating ? (
                <>
                  <RefreshCw size={18} className="animate-spin" />
                  Queueing...
                </>
              ) : (
                <>
                  <Play size={18} />
                  Start Generation
                </>
              )}
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}