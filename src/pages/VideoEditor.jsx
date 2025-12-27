import React, { useState, useEffect } from 'react';
import { Video, Scissors, Sparkles, Music, Type, Image as ImageIcon, Zap, Upload, Play, Download, Plus, X, Clock, Wand2, Layout } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { motion } from 'framer-motion';
import SEO from '@/components/SEO';
import VideoEditingTemplates from '@/components/video/VideoEditingTemplates';
import BrandAssetManager from '@/components/video/BrandAssetManager';

const TRANSITION_EFFECTS = [
  { id: 'fade', name: 'Fade', description: 'Smooth fade transition' },
  { id: 'dissolve', name: 'Dissolve', description: 'Cross dissolve effect' },
  { id: 'wipe', name: 'Wipe', description: 'Directional wipe' },
  { id: 'slide', name: 'Slide', description: 'Slide transition' },
  { id: 'zoom', name: 'Zoom', description: 'Zoom in/out effect' }
];

const VISUAL_EFFECTS = [
  { id: 'none', name: 'None', description: 'No filter' },
  { id: 'cinematic', name: 'Cinematic', description: 'Film-like color grading' },
  { id: 'vibrant', name: 'Vibrant', description: 'Enhanced colors' },
  { id: 'vintage', name: 'Vintage', description: 'Retro film look' },
  { id: 'bw', name: 'Black & White', description: 'Monochrome effect' },
  { id: 'warm', name: 'Warm', description: 'Warm color tone' },
  { id: 'cool', name: 'Cool', description: 'Cool color tone' }
];

const MUSIC_MOODS = [
  { id: 'upbeat', name: 'Upbeat', description: 'Energetic and positive' },
  { id: 'chill', name: 'Chill', description: 'Relaxed and calm' },
  { id: 'cinematic', name: 'Cinematic', description: 'Epic and dramatic' },
  { id: 'corporate', name: 'Corporate', description: 'Professional background' },
  { id: 'ambient', name: 'Ambient', description: 'Subtle atmosphere' }
];

export default function VideoEditor() {
  const [selectedVideos, setSelectedVideos] = useState([]);
  const [targetDuration, setTargetDuration] = useState(60);
  const [transitionEffect, setTransitionEffect] = useState('fade');
  const [visualEffect, setVisualEffect] = useState('none');
  const [musicMood, setMusicMood] = useState('upbeat');
  const [logoUrl, setLogoUrl] = useState('');
  const [logoPosition, setLogoPosition] = useState('bottom-right');
  const [textOverlays, setTextOverlays] = useState([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [showAddText, setShowAddText] = useState(false);
  const [showTemplates, setShowTemplates] = useState(false);
  const [activeMode, setActiveMode] = useState('template'); // 'template' or 'manual'
  const [showUpload, setShowUpload] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [processedVideo, setProcessedVideo] = useState(null);
  const queryClient = useQueryClient();

  const { data: generatedVideos = [] } = useQuery({
    queryKey: ['generatedVideos'],
    queryFn: () => base44.entities.GeneratedVideo.filter({ status: 'completed' }, '-created_date', 50),
    initialData: []
  });

  const { data: uploadedVideos = [] } = useQuery({
    queryKey: ['uploadedVideos'],
    queryFn: () => base44.entities.UploadedVideo.list('-created_date', 50),
    initialData: []
  });

  const handleAddVideo = (video) => {
    if (selectedVideos.find(v => v.id === video.id)) {
      setSelectedVideos(selectedVideos.filter(v => v.id !== video.id));
    } else {
      setSelectedVideos([...selectedVideos, {
        ...video,
        clipDuration: video.duration || 8,
        clipTransition: 'fade',
        clipEffect: 'none',
        startTrim: 0,
        endTrim: 0
      }]);
    }
  };

  const handleAddToScene = (video, sceneIndex) => {
    const newSelected = [...selectedVideos];
    newSelected.splice(sceneIndex, 0, {
      ...video,
      clipDuration: video.duration || 8,
      clipTransition: 'fade',
      clipEffect: 'none',
      startTrim: 0,
      endTrim: 0
    });
    setSelectedVideos(newSelected);
  };

  const handleUpdateClip = (index, updates) => {
    const newSelected = [...selectedVideos];
    newSelected[index] = { ...newSelected[index], ...updates };
    setSelectedVideos(newSelected);
  };

  const handleUploadVideo = async (file) => {
    if (!file) return;
    
    setUploading(true);
    const loadingToast = toast.loading('Uploading video...');
    
    try {
      const { file_url } = await base44.integrations.Core.UploadFile({ file });
      
      await base44.entities.UploadedVideo.create({
        name: file.name,
        video_url: file_url,
        duration: 10, // Placeholder, would need video analysis
        aspect_ratio: '16:9',
        file_size: file.size
      });
      
      queryClient.invalidateQueries({ queryKey: ['uploadedVideos'] });
      toast.dismiss(loadingToast);
      toast.success('Video uploaded successfully!');
      setShowUpload(false);
    } catch (error) {
      toast.dismiss(loadingToast);
      toast.error('Failed to upload video');
    } finally {
      setUploading(false);
    }
  };

  const handleRemoveVideo = (videoId) => {
    setSelectedVideos(selectedVideos.filter(v => v.id !== videoId));
  };

  const handleAddTextOverlay = (overlay) => {
    setTextOverlays([...textOverlays, { ...overlay, id: Date.now() }]);
    setShowAddText(false);
  };

  const handleRemoveTextOverlay = (id) => {
    setTextOverlays(textOverlays.filter(t => t.id !== id));
  };

  const handleApplyTemplate = async (template) => {
    if (selectedVideos.length === 0) {
      toast.error('Please select at least one video');
      return;
    }

    setIsProcessing(true);
    const loadingToast = toast.loading(`Applying ${template.name} template with AI...`);

    try {
      const response = await base44.functions.invoke('applyVideoEditingTemplate', {
        template,
        videoUrls: selectedVideos.map(v => v.video_url),
        customizations: template.customizations
      });

      toast.dismiss(loadingToast);

      if (response.data?.success) {
        toast.success(`AI template applied! Estimated time: ${response.data.estimatedTime} min`);
        queryClient.invalidateQueries({ queryKey: ['generatedVideos'] });
        setShowTemplates(false);
      } else {
        toast.error(response.data?.error || 'Template application failed');
      }
    } catch (error) {
      toast.dismiss(loadingToast);
      toast.error('Failed to apply template: ' + error.message);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleProcess = async () => {
    if (selectedVideos.length === 0) {
      toast.error('Please select at least one video');
      return;
    }

    setIsProcessing(true);
    const loadingToast = toast.loading('Processing video...');

    try {
      const response = await base44.functions.invoke('editVideo', {
        clips: selectedVideos.map(v => ({
          videoUrl: v.video_url,
          duration: v.clipDuration,
          transition: v.clipTransition,
          effect: v.clipEffect,
          startTrim: v.startTrim,
          endTrim: v.endTrim
        })),
        targetDuration,
        globalTransition: transitionEffect,
        globalEffect: visualEffect,
        musicMood,
        logoUrl: logoUrl || null,
        logoPosition,
        textOverlays
      });

      toast.dismiss(loadingToast);

      if (response.data?.success) {
        if (response.data.status === 'processing' || !response.data.videoUrl) {
          toast.success('Video editing job queued! Check the Media Library for results.');
          queryClient.invalidateQueries({ queryKey: ['generatedVideos'] });
        } else {
          setProcessedVideo({
            video_url: response.data.videoUrl,
            thumbnail_url: response.data.thumbnailUrl,
            duration: targetDuration,
            created_at: new Date().toISOString()
          });
          toast.success('Video editing complete! Scroll down to view and download.');
          queryClient.invalidateQueries({ queryKey: ['generatedVideos'] });
        }
      } else {
        toast.error(response.data?.error || 'Video editing failed');
      }
    } catch (error) {
      toast.dismiss(loadingToast);
      toast.error('Failed to process video: ' + error.message);
    } finally {
      setIsProcessing(false);
    }
  };

  const totalDuration = selectedVideos.reduce((acc, v) => acc + (v.duration || 8), 0);
  const allAvailableVideos = [...generatedVideos, ...uploadedVideos];

  return (
    <>
      <SEO 
        title="Video Editor - AI-Powered Video Editing | Morph Content Studio"
        description="Edit and merge AI-generated videos with transitions, effects, music, branding, and text overlays. Create professional long-form videos from short clips."
        keywords="video editor, AI video editing, merge videos, video transitions, video effects, add music to video"
      />

      <div className="min-h-screen bg-slate-50">
        {/* Header */}
        <header className="bg-white border-b border-slate-200 px-6 py-4">
          <div className="max-w-7xl mx-auto flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-purple-600 to-pink-600 rounded-lg flex items-center justify-center">
                <Scissors size={20} className="text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-slate-900">AI Video Editor</h1>
                <p className="text-sm text-slate-600">Merge, enhance, and customize your videos</p>
              </div>
            </div>
            {activeMode === 'manual' && (
              <button
                onClick={handleProcess}
                disabled={isProcessing || selectedVideos.length === 0}
                className="px-6 py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-xl font-bold hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
              >
                {isProcessing ? (
                  <>
                    <Wand2 size={18} className="animate-spin" />
                    Processing...
                  </>
                ) : (
                  <>
                    <Sparkles size={18} />
                    Process Video
                  </>
                )}
              </button>
            )}
            {activeMode === 'template' && (
              <div className="text-sm text-slate-600">
                <p className="font-semibold">Select a template below to get started</p>
              </div>
            )}
          </div>
        </header>

        <div className="max-w-7xl mx-auto p-6">
          {/* Mode Selector */}
          <div className="bg-white rounded-2xl p-4 border border-slate-200 mb-6">
            <div className="flex gap-3">
              <button
                onClick={() => setActiveMode('template')}
                className={`flex-1 py-3 rounded-xl font-bold transition-all flex items-center justify-center gap-2 ${
                  activeMode === 'template'
                    ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                <Layout size={18} />
                AI Templates
              </button>
              <button
                onClick={() => setActiveMode('manual')}
                className={`flex-1 py-3 rounded-xl font-bold transition-all flex items-center justify-center gap-2 ${
                  activeMode === 'manual'
                    ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                <Scissors size={18} />
                Manual Edit
              </button>
            </div>
          </div>

          {activeMode === 'template' ? (
            <VideoEditingTemplates
              selectedVideos={selectedVideos}
              onApplyTemplate={handleApplyTemplate}
            />
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Left Panel - Video Selection */}
              <div className="lg:col-span-2 space-y-6">
              {/* Selected Videos */}
              <div className="bg-white rounded-2xl p-6 border border-slate-200">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                    <Video size={20} className="text-purple-600" />
                    Selected Videos ({selectedVideos.length})
                  </h2>
                  <div className="text-sm text-slate-600">
                    Total: <span className="font-bold">{totalDuration}s</span> → Target: <span className="font-bold">{targetDuration}s</span>
                  </div>
                </div>

{selectedVideos.length === 0 ? (
                  <div className="text-center py-12 text-slate-500">
                    <Video size={48} className="mx-auto mb-3 text-slate-300" />
                    <p className="font-semibold">No videos selected</p>
                    <p className="text-sm">Choose videos from below or drag them into scenes</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {selectedVideos.map((video, index) => (
                      <div key={`${video.id}-${index}`} className="relative">
                        {/* Insert Point Above */}
                        <div className="h-8 flex items-center justify-center group">
                          <div className="h-px w-full bg-slate-200 group-hover:bg-purple-400 transition-colors relative">
                            <span className="absolute left-1/2 -translate-x-1/2 -top-2 px-2 bg-white text-[10px] text-slate-400 group-hover:text-purple-600 font-bold opacity-0 group-hover:opacity-100 transition-opacity">
                              + Add Scene Here
                            </span>
                          </div>
                        </div>
                        
                        {/* Video Card with Editing Controls */}
                        <div className="bg-slate-50 rounded-xl border border-slate-200 p-3 space-y-3">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center text-purple-700 font-bold flex-shrink-0">
                              {index + 1}
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="font-semibold text-slate-900 text-sm truncate">{video.name || video.prompt?.slice(0, 60)}...</p>
                              <p className="text-xs text-slate-500">{video.duration || 8}s • {video.aspect_ratio || '16:9'}</p>
                            </div>
                            <button
                              onClick={() => handleRemoveVideo(video.id)}
                              className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors flex-shrink-0"
                            >
                              <X size={16} />
                            </button>
                          </div>

                          {/* Per-Clip Controls */}
                          <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-200">
                            <div>
                              <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">Duration</label>
                              <input
                                type="number"
                                min="1"
                                max={video.duration || 30}
                                value={video.clipDuration}
                                onChange={(e) => handleUpdateClip(index, { clipDuration: parseInt(e.target.value) })}
                                className="w-full px-2 py-1 bg-white border border-slate-200 rounded text-xs"
                              />
                            </div>
                            <div>
                              <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">Transition</label>
                              <select
                                value={video.clipTransition}
                                onChange={(e) => handleUpdateClip(index, { clipTransition: e.target.value })}
                                className="w-full px-2 py-1 bg-white border border-slate-200 rounded text-xs"
                              >
                                {TRANSITION_EFFECTS.map(t => (
                                  <option key={t.id} value={t.id}>{t.name}</option>
                                ))}
                              </select>
                            </div>
                            <div>
                              <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">Effect</label>
                              <select
                                value={video.clipEffect}
                                onChange={(e) => handleUpdateClip(index, { clipEffect: e.target.value })}
                                className="w-full px-2 py-1 bg-white border border-slate-200 rounded text-xs"
                              >
                                {VISUAL_EFFECTS.map(e => (
                                  <option key={e.id} value={e.id}>{e.name}</option>
                                ))}
                              </select>
                            </div>
                          </div>

                          {/* Trim Controls */}
                          <div className="grid grid-cols-2 gap-2">
                            <div>
                              <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">Start Trim (s)</label>
                              <input
                                type="number"
                                min="0"
                                max={(video.duration || 8) - 1}
                                step="0.1"
                                value={video.startTrim}
                                onChange={(e) => handleUpdateClip(index, { startTrim: parseFloat(e.target.value) })}
                                className="w-full px-2 py-1 bg-white border border-slate-200 rounded text-xs"
                              />
                            </div>
                            <div>
                              <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">End Trim (s)</label>
                              <input
                                type="number"
                                min="0"
                                max={(video.duration || 8) - 1}
                                step="0.1"
                                value={video.endTrim}
                                onChange={(e) => handleUpdateClip(index, { endTrim: parseFloat(e.target.value) })}
                                className="w-full px-2 py-1 bg-white border border-slate-200 rounded text-xs"
                              />
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                    
                    {/* Insert Point at End */}
                    <div className="h-8 flex items-center justify-center group">
                      <div className="h-px w-full bg-slate-200 group-hover:bg-purple-400 transition-colors relative">
                        <span className="absolute left-1/2 -translate-x-1/2 -top-2 px-2 bg-white text-[10px] text-slate-400 group-hover:text-purple-600 font-bold opacity-0 group-hover:opacity-100 transition-opacity">
                          + Add Scene at End
                        </span>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Available Videos */}
              <div className="bg-white rounded-2xl p-6 border border-slate-200">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                    <Play size={20} className="text-pink-600" />
                    Available Videos
                  </h2>
                  <button
                    onClick={() => setShowUpload(true)}
                    className="flex items-center gap-2 px-3 py-2 bg-purple-100 text-purple-700 rounded-xl text-sm font-bold hover:bg-purple-200 transition-colors"
                  >
                    <Upload size={16} />
                    Upload
                  </button>
                </div>
                
                <div className="grid grid-cols-2 gap-3 max-h-96 overflow-y-auto">
                  {allAvailableVideos.map(video => (
                    <div key={video.id} className="relative group">
                      <button
                        onClick={() => handleAddVideo(video)}
                        className={`w-full p-3 rounded-xl border-2 transition-all text-left ${
                          selectedVideos.find(v => v.id === video.id)
                            ? 'border-purple-500 bg-purple-50'
                            : 'border-slate-200 hover:border-slate-300 bg-white'
                        }`}
                      >
                        <div className="flex items-center gap-2 mb-2">
                          <div className={`w-6 h-6 rounded flex items-center justify-center ${
                            selectedVideos.find(v => v.id === video.id) ? 'bg-purple-500' : 'bg-slate-200'
                          }`}>
                            {selectedVideos.find(v => v.id === video.id) ? (
                              <Zap size={14} className="text-white" />
                            ) : (
                              <Plus size={14} className="text-slate-600" />
                            )}
                          </div>
                          <span className="text-xs font-bold text-slate-700">{video.duration || 8}s</span>
                        </div>
                        <p className="text-xs text-slate-600 line-clamp-2">{video.name || video.prompt}</p>
                      </button>
                      
                      {/* Add to Scene Button */}
                      <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleAddToScene(video, selectedVideos.length);
                          }}
                          className="px-2 py-1 bg-purple-600 text-white rounded-lg text-[10px] font-bold hover:bg-purple-700 flex items-center gap-1"
                        >
                          <Plus size={10} />
                          Add to Scene
                        </button>
                      </div>
                    </div>
                  ))}
                  
                  {allAvailableVideos.length === 0 && (
                    <div className="col-span-2 text-center py-8 text-slate-500">
                      <Video size={36} className="mx-auto mb-2 text-slate-300" />
                      <p className="text-sm">No videos available</p>
                      <p className="text-xs">Upload or generate videos first</p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Right Panel - Editing Options */}
            <div className="space-y-6">
              {/* Duration Control */}
              <div className="bg-white rounded-2xl p-6 border border-slate-200">
                <h3 className="text-sm font-bold text-slate-900 uppercase mb-4 flex items-center gap-2">
                  <Clock size={16} className="text-purple-600" />
                  Target Duration
                </h3>
                <div className="space-y-3">
                  <input
                    type="range"
                    min="10"
                    max="180"
                    value={targetDuration}
                    onChange={(e) => setTargetDuration(parseInt(e.target.value))}
                    className="w-full"
                  />
                  <div className="flex justify-between items-center">
                    <span className="text-2xl font-bold text-purple-600">{targetDuration}s</span>
                    <div className="flex gap-2">
                      {[15, 30, 60, 90].map(dur => (
                        <button
                          key={dur}
                          onClick={() => setTargetDuration(dur)}
                          className="px-2 py-1 bg-slate-100 hover:bg-purple-100 text-slate-700 rounded text-xs font-semibold"
                        >
                          {dur}s
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Transitions */}
              <div className="bg-white rounded-2xl p-6 border border-slate-200">
                <h3 className="text-sm font-bold text-slate-900 uppercase mb-4 flex items-center gap-2">
                  <Zap size={16} className="text-purple-600" />
                  Transitions
                </h3>
                <select
                  value={transitionEffect}
                  onChange={(e) => setTransitionEffect(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm"
                >
                  {TRANSITION_EFFECTS.map(effect => (
                    <option key={effect.id} value={effect.id}>{effect.name}</option>
                  ))}
                </select>
              </div>

              {/* Visual Effects */}
              <div className="bg-white rounded-2xl p-6 border border-slate-200">
                <h3 className="text-sm font-bold text-slate-900 uppercase mb-4 flex items-center gap-2">
                  <Sparkles size={16} className="text-purple-600" />
                  Visual Effects
                </h3>
                <select
                  value={visualEffect}
                  onChange={(e) => setVisualEffect(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm"
                >
                  {VISUAL_EFFECTS.map(effect => (
                    <option key={effect.id} value={effect.id}>{effect.name}</option>
                  ))}
                </select>
              </div>

              {/* Background Music */}
              <div className="bg-white rounded-2xl p-6 border border-slate-200">
                <h3 className="text-sm font-bold text-slate-900 uppercase mb-4 flex items-center gap-2">
                  <Music size={16} className="text-purple-600" />
                  Background Music
                </h3>
                <select
                  value={musicMood}
                  onChange={(e) => setMusicMood(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm"
                >
                  {MUSIC_MOODS.map(mood => (
                    <option key={mood.id} value={mood.id}>{mood.name}</option>
                  ))}
                </select>
              </div>

              {/* Brand Assets */}
              <BrandAssetManager
                selectedAsset={null}
                onSelectAsset={(asset) => {
                  setLogoUrl(asset.logoUrl || '');
                }}
              />

              {/* Text Overlays */}
              <div className="bg-white rounded-2xl p-6 border border-slate-200">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-sm font-bold text-slate-900 uppercase flex items-center gap-2">
                    <Type size={16} className="text-purple-600" />
                    Text Overlays
                  </h3>
                  <button
                    onClick={() => setShowAddText(true)}
                    className="p-1 text-purple-600 hover:bg-purple-50 rounded"
                  >
                    <Plus size={16} />
                  </button>
                </div>
                <div className="space-y-2">
                  {textOverlays.map(overlay => (
                    <div key={overlay.id} className="flex items-center justify-between p-2 bg-slate-50 rounded-lg">
                      <div>
                        <p className="text-xs font-semibold text-slate-900">{overlay.text}</p>
                        <p className="text-[10px] text-slate-500">{overlay.timestamp}s • {overlay.position}</p>
                      </div>
                      <button
                        onClick={() => handleRemoveTextOverlay(overlay.id)}
                        className="text-slate-400 hover:text-red-500"
                      >
                        <X size={14} />
                      </button>
                    </div>
                  ))}
                  {textOverlays.length === 0 && (
                    <p className="text-xs text-slate-500 text-center py-4">No text overlays added</p>
                  )}
                </div>
              </div>

              {/* Processed Video Result */}
              {processedVideo && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-white rounded-2xl p-6 border border-slate-200"
                >
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-sm font-bold text-slate-900 uppercase flex items-center gap-2">
                      <Sparkles size={16} className="text-green-600" />
                      Processed Video
                    </h3>
                    <button
                      onClick={() => setProcessedVideo(null)}
                      className="text-slate-400 hover:text-slate-600"
                    >
                      <X size={16} />
                    </button>
                  </div>

                  <div className="space-y-4">
                    <div className="aspect-video bg-slate-900 rounded-xl overflow-hidden relative">
                      <video
                        key={processedVideo.video_url}
                        controls
                        preload="metadata"
                        className="w-full h-full object-contain"
                      >
                        <source src={processedVideo.video_url} type="video/mp4" />
                        Your browser does not support the video tag.
                      </video>
                    </div>

                    <div className="flex items-center justify-between p-3 bg-green-50 rounded-xl border border-green-200">
                      <div>
                        <p className="text-sm font-bold text-green-900">Video Ready!</p>
                        <p className="text-xs text-green-700">Duration: {processedVideo.duration}s</p>
                      </div>
                      <button
                        onClick={async () => {
                          try {
                            const response = await fetch(processedVideo.video_url);
                            const blob = await response.blob();
                            const url = window.URL.createObjectURL(blob);
                            const a = document.createElement('a');
                            a.href = url;
                            a.download = `edited-video-${Date.now()}.mp4`;
                            document.body.appendChild(a);
                            a.click();
                            document.body.removeChild(a);
                            window.URL.revokeObjectURL(url);
                            toast.success('Video downloaded!');
                          } catch (error) {
                            toast.error('Failed to download video');
                          }
                        }}
                        className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-xl text-sm font-bold hover:bg-green-700 transition-colors"
                      >
                        <Download size={16} />
                        Download
                      </button>
                    </div>
                  </div>
                </motion.div>
              )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Add Text Overlay Modal */}
      {showAddText && (
        <TextOverlayDialog
          onAdd={handleAddTextOverlay}
          onClose={() => setShowAddText(false)}
          maxDuration={targetDuration}
        />
      )}

      {/* Upload Video Modal */}
      {showUpload && (
        <UploadVideoDialog
          onUpload={handleUploadVideo}
          onClose={() => setShowUpload(false)}
          uploading={uploading}
        />
      )}
    </>
  );
}

function UploadVideoDialog({ onUpload, onClose, uploading }) {
  const handleFileSelect = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      if (!file.type.startsWith('video/')) {
        toast.error('Please select a video file');
        return;
      }
      onUpload(file);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white rounded-2xl p-6 max-w-md w-full"
      >
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-bold text-slate-900">Upload Video</h3>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600" disabled={uploading}>
            <X size={20} />
          </button>
        </div>

        <div className="space-y-4">
          <div className="border-2 border-dashed border-slate-300 rounded-xl p-8 text-center hover:border-purple-400 transition-colors">
            <input
              type="file"
              accept="video/*"
              onChange={handleFileSelect}
              className="hidden"
              id="video-upload"
              disabled={uploading}
            />
            <label
              htmlFor="video-upload"
              className="cursor-pointer flex flex-col items-center gap-3"
            >
              <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center">
                <Upload size={32} className="text-purple-600" />
              </div>
              <div>
                <p className="font-semibold text-slate-900">
                  {uploading ? 'Uploading...' : 'Click to upload video'}
                </p>
                <p className="text-sm text-slate-500 mt-1">MP4, MOV, AVI up to 100MB</p>
              </div>
            </label>
          </div>

          <button
            onClick={onClose}
            disabled={uploading}
            className="w-full py-2 border border-slate-200 rounded-xl font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
          >
            Cancel
          </button>
        </div>
      </motion.div>
    </div>
  );
}

function TextOverlayDialog({ onAdd, onClose, maxDuration }) {
  const [text, setText] = useState('');
  const [timestamp, setTimestamp] = useState(0);
  const [duration, setDuration] = useState(3);
  const [position, setPosition] = useState('bottom');
  const [style, setStyle] = useState('bold');

  const handleAdd = () => {
    if (!text.trim()) {
      toast.error('Please enter text');
      return;
    }
    onAdd({ text, timestamp, duration, position, style });
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white rounded-2xl p-6 max-w-md w-full"
      >
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-bold text-slate-900">Add Text Overlay</h3>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600">
            <X size={20} />
          </button>
        </div>

        <div className="space-y-4">
          <div>
            <label className="text-xs font-bold text-slate-600 uppercase mb-2 block">Text</label>
            <input
              type="text"
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Enter text..."
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-bold text-slate-600 uppercase mb-2 block">Start Time (s)</label>
              <input
                type="number"
                value={timestamp}
                onChange={(e) => setTimestamp(parseInt(e.target.value))}
                min="0"
                max={maxDuration}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-600 uppercase mb-2 block">Duration (s)</label>
              <input
                type="number"
                value={duration}
                onChange={(e) => setDuration(parseInt(e.target.value))}
                min="1"
                max="10"
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-bold text-slate-600 uppercase mb-2 block">Position</label>
            <select
              value={position}
              onChange={(e) => setPosition(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm"
            >
              <option value="top">Top</option>
              <option value="center">Center</option>
              <option value="bottom">Bottom</option>
            </select>
          </div>

          <div>
            <label className="text-xs font-bold text-slate-600 uppercase mb-2 block">Style</label>
            <select
              value={style}
              onChange={(e) => setStyle(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm"
            >
              <option value="bold">Bold</option>
              <option value="outline">Outline</option>
              <option value="shadow">Drop Shadow</option>
            </select>
          </div>
        </div>

        <div className="flex gap-3 mt-6">
          <button
            onClick={onClose}
            className="flex-1 py-2 border border-slate-200 rounded-xl font-semibold text-slate-700 hover:bg-slate-50"
          >
            Cancel
          </button>
          <button
            onClick={handleAdd}
            className="flex-1 py-2 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-xl font-semibold hover:shadow-lg"
          >
            Add Text
          </button>
        </div>
      </motion.div>
    </div>
  );
}