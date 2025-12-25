import React, { useState } from 'react';
import { Video, Music, Monitor, Smartphone, Square, Check, Play, Pause, Info, Settings, Zap, Layout, Plus, Download, FileText, RefreshCw, Palette, CloudUpload, Layers, Sparkles, X, Eye, ChevronRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Helmet } from 'react-helmet-async';
import { base44 } from '@/api/base44Client';
import SceneSuggestions from '@/components/video/SceneSuggestions';
import AudioUpload from '@/components/video/AudioUpload';
import SceneTransitions from '@/components/video/SceneTransitions';
import TextOverlays from '@/components/video/TextOverlays';

const VIDEO_STYLES = [{
  id: 'realistic',
  name: 'Realistic',
  thumbnail: 'https://images.unsplash.com/photo-1574717024653-61fd2cf4d44d?auto=format&fit=crop&w=300&q=80',
  description: 'Photorealistic style for professional content',
  bestFor: ['business_law', 'financial_services', 'medical_dental', 'automation_ai']
}, {
  id: 'anime_style',
  name: 'Anime Style',
  thumbnail: 'https://images.unsplash.com/photo-1578632738980-422cc3a4c092?auto=format&fit=crop&w=300&q=80',
  description: 'Japanese animation aesthetic',
  bestFor: ['retail', 'health_wellness']
}, {
  id: 'comic',
  name: 'Comic',
  thumbnail: 'https://images.unsplash.com/photo-1588497859490-85d1c17db96d?auto=format&fit=crop&w=300&q=80',
  description: 'Comic book illustration style',
  bestFor: ['retail', 'restaurants']
}, {
  id: 'photorealistic',
  name: 'Photorealistic',
  thumbnail: 'https://images.unsplash.com/photo-1452721226468-f9c41747c40b?auto=format&fit=crop&w=300&q=80',
  description: 'Ultra-realistic photography style',
  bestFor: ['real_estate', 'home_services', 'restaurants']
}];

const BACKGROUND_MUSIC_OPTIONS = [{
  id: 'upbeat_energetic',
  name: 'Upbeat / Energetic',
  description: 'High-energy, motivating music',
  mood: 'Exciting, Active, Positive'
}, {
  id: 'ambient_atmospheric',
  name: 'Ambient / Atmospheric',
  description: 'Subtle, background soundscapes',
  mood: 'Calm, Spacious, Professional'
}, {
  id: 'corporate_professional',
  name: 'Corporate / Professional',
  description: 'Polished, business-appropriate music',
  mood: 'Professional, Trustworthy, Stable'
}, {
  id: 'no_audio',
  name: 'No Audio',
  description: 'Silent video (captions only)',
  mood: 'N/A'
}];

const ASPECT_RATIOS = [{
  id: 'square',
  name: 'Square',
  ratio: '1:1',
  platforms: ['instagram', 'facebook'],
  icon: <Square size={20} />
}, {
  id: 'portrait',
  name: 'Portrait',
  ratio: '9:16',
  platforms: ['instagram_reels', 'tiktok', 'youtube_shorts'],
  icon: <Smartphone size={20} />
}, {
  id: 'landscape',
  name: 'Landscape',
  ratio: '16:9',
  platforms: ['youtube', 'linkedin'],
  icon: <Monitor size={20} />
}];

export default function VideoGenerationManager() {
  const [contentType, setContentType] = useState('image_to_ugc');
  const [selectedPlatforms, setSelectedPlatforms] = useState(['instagram_reels', 'tiktok']);
  const [selectedIndustry, setSelectedIndustry] = useState('retail');
  const [selectedStyle, setSelectedStyle] = useState('realistic');
  const [selectedMusic, setSelectedMusic] = useState('upbeat_energetic');
  const [selectedRatio, setSelectedRatio] = useState('portrait');
  const [activeTab, setActiveTab] = useState('general');
  const [isGenerating, setIsGenerating] = useState(false);
  const [previewPlaying, setPreviewPlaying] = useState(false);
  const [showRecommendations, setShowRecommendations] = useState(true);
  const [settings, setSettings] = useState({
    numberOfScenes: 'auto',
    voiceoverStyle: 'professional',
    speakingPace: 'moderate',
    resolution: '1080p',
    characterDescription: '',
    locationBackground: ''
  });

  // New state for enhancements
  const [suggestedScenes, setSuggestedScenes] = useState([]);
  const [isGeneratingScenes, setIsGeneratingScenes] = useState(false);
  const [customVoiceover, setCustomVoiceover] = useState(null);
  const [customMusic, setCustomMusic] = useState(null);
  const [selectedTransition, setSelectedTransition] = useState('fade');
  const [transitionDuration, setTransitionDuration] = useState('normal');
  const [textOverlays, setTextOverlays] = useState([]);

  const handleGenerate = () => {
    setIsGenerating(true);
    setTimeout(() => setIsGenerating(false), 3000);
  };

  const togglePlatform = (p) => {
    setSelectedPlatforms(prev => 
      prev.includes(p) ? prev.filter(item => item !== p) : [...prev, p]
    );
  };

  const handleGenerateScenes = async () => {
    setIsGeneratingScenes(true);
    try {
      const { data } = await base44.functions.invoke('generateSceneSuggestions', {
        contentType,
        industry: selectedIndustry,
        videoDuration: 30
      });
      setSuggestedScenes(data.scenes || []);
    } catch (error) {
      console.error('Failed to generate scenes:', error);
      alert('Failed to generate scene suggestions. Please try again.');
    } finally {
      setIsGeneratingScenes(false);
    }
  };

  const handleAddScene = (scene) => {
    // Add scene to the video timeline/storyboard
    console.log('Adding scene:', scene);
    // You can implement further logic to add this to a timeline
  };

  const handleAddTextOverlay = (overlay) => {
    setTextOverlays([...textOverlays, overlay]);
  };

  const handleUpdateTextOverlay = (id, updates) => {
    setTextOverlays(textOverlays.map(o => o.id === id ? { ...o, ...updates } : o));
  };

  const handleRemoveTextOverlay = (id) => {
    setTextOverlays(textOverlays.filter(o => o.id !== id));
  };

  return (
    <>
      <Helmet>
        <title>AI Video Generator - Create Professional Videos | Morph Content</title>
        <meta name="description" content="Generate professional AI-powered videos for social media. Create UGC ads, product showcases, and explainer videos optimized for Instagram, TikTok, and YouTube." />
        <meta name="keywords" content="AI video generator, social media videos, UGC ads, product videos, TikTok videos, Instagram Reels" />
      </Helmet>

      <div className="flex flex-col min-h-screen bg-slate-50 text-slate-900">
        {/* Header */}
        <header className="h-16 px-6 bg-white border-b border-slate-200 flex items-center justify-between sticky top-0 z-50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-pink-600 rounded-lg flex items-center justify-center text-white">
              <Video size={24} />
            </div>
            <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-pink-600 to-rose-500">
              Video Generation Manager
            </h1>
            <span className="px-2 py-0.5 bg-pink-100 text-pink-700 text-[10px] font-bold rounded uppercase tracking-wider">Beta</span>
          </div>
        </header>

        <main className="flex flex-1 overflow-hidden">
          {/* Left Panel */}
          <aside className="w-[40%] border-r border-slate-200 bg-white overflow-y-auto flex flex-col">
            <div className="p-6 space-y-8">
              
              {/* Content Type */}
              <section className="space-y-3">
                <label className="text-sm font-bold text-slate-700 uppercase tracking-tight flex items-center gap-2">
                  <Layout size={16} className="text-pink-600" /> 1. Content Type
                </label>
                <select 
                  value={contentType} 
                  onChange={e => setContentType(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-pink-500/20"
                >
                  <option value="text_to_reel">📝 Text to Reel Video</option>
                  <option value="image_to_ugc">🎭 Image To UGC Ad Video</option>
                  <option value="explainer">🎓 Explainer Video</option>
                  <option value="testimonial">🗣️ Customer Testimonial</option>
                </select>
              </section>

              {/* Platform Selection */}
              <section className="space-y-3">
                <label className="text-sm font-bold text-slate-700 uppercase tracking-tight flex items-center gap-2">
                  <Smartphone size={16} className="text-pink-600" /> 2. Platforms
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {['instagram_reels', 'tiktok', 'youtube_shorts', 'facebook_reels'].map(platform => (
                    <button
                      key={platform}
                      onClick={() => togglePlatform(platform)}
                      className={`flex items-center gap-3 px-4 py-2.5 rounded-xl border text-sm font-medium transition-all ${
                        selectedPlatforms.includes(platform)
                          ? 'bg-pink-50 border-pink-200 text-pink-700'
                          : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      <div className={`w-5 h-5 rounded flex items-center justify-center ${
                        selectedPlatforms.includes(platform) ? 'bg-pink-500 text-white' : 'bg-slate-100'
                      }`}>
                        {selectedPlatforms.includes(platform) && <Check size={12} />}
                      </div>
                      {platform.replace('_', ' ')}
                    </button>
                  ))}
                </div>
              </section>

              {/* Industry */}
              <section className="space-y-3">
                <label className="text-sm font-bold text-slate-700 uppercase tracking-tight flex items-center gap-2">
                  <Layout size={16} className="text-pink-600" /> 3. Industry
                </label>
                <select 
                  value={selectedIndustry} 
                  onChange={e => setSelectedIndustry(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3"
                >
                  <option value="medical_dental">🏥 Medical/Dental</option>
                  <option value="retail">🛍️ Retail</option>
                  <option value="restaurants">🍔 Restaurants</option>
                  <option value="real_estate">🏠 Real Estate</option>
                  <option value="automation_ai">🤖 Automation & AI</option>
                </select>
              </section>

              {/* Upload */}
              <section className="space-y-3">
                <label className="text-sm font-bold text-slate-700 uppercase tracking-tight flex items-center gap-2">
                  <CloudUpload size={16} className="text-pink-600" /> 4. Input Content
                </label>
                <div className="border-2 border-dashed border-slate-200 rounded-2xl p-8 flex flex-col items-center justify-center gap-3 bg-slate-50 hover:bg-slate-100 hover:border-pink-300 transition-all cursor-pointer">
                  <Plus size={24} className="text-slate-400" />
                  <p className="text-sm font-semibold text-slate-700">Click to upload</p>
                  <p className="text-xs text-slate-400">PNG, JPG up to 10MB</p>
                </div>
              </section>

              {/* Scene Suggestions */}
              <section>
                <SceneSuggestions
                  scenes={suggestedScenes}
                  isGenerating={isGeneratingScenes}
                  onGenerate={handleGenerateScenes}
                  onAddScene={handleAddScene}
                  contentType={contentType}
                  industry={selectedIndustry}
                />
              </section>

              {/* Style Settings */}
              <section className="space-y-4">
                <label className="text-sm font-bold text-slate-700 uppercase tracking-tight flex items-center gap-2">
                  <Palette size={16} className="text-pink-600" /> 5. Style Settings
                </label>
                
                <div className="grid grid-cols-2 gap-3">
                  {VIDEO_STYLES.map(style => (
                    <button
                      key={style.id}
                      onClick={() => setSelectedStyle(style.id)}
                      className={`relative overflow-hidden rounded-xl border-2 transition-all ${
                        selectedStyle === style.id ? 'border-pink-500 ring-2 ring-pink-200' : 'border-slate-100'
                      }`}
                    >
                      <img src={style.thumbnail} alt={style.name} className="w-full h-24 object-cover" />
                      <div className="p-2 bg-white">
                        <p className="text-xs font-bold truncate">{style.name}</p>
                      </div>
                      {selectedStyle === style.id && (
                        <div className="absolute top-2 right-2 bg-pink-500 text-white p-1 rounded-full">
                          <Check size={10} />
                        </div>
                      )}
                    </button>
                  ))}
                </div>

                <select 
                  value={selectedMusic} 
                  onChange={e => setSelectedMusic(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3"
                >
                  {BACKGROUND_MUSIC_OPTIONS.map(music => (
                    <option key={music.id} value={music.id}>{music.name}</option>
                  ))}
                </select>

                <div className="grid grid-cols-3 gap-2">
                  {ASPECT_RATIOS.map(ratio => (
                    <button
                      key={ratio.id}
                      onClick={() => setSelectedRatio(ratio.id)}
                      className={`flex flex-col items-center p-3 rounded-xl border transition-all ${
                        selectedRatio === ratio.id
                          ? 'bg-pink-50 border-pink-500 text-pink-700'
                          : 'bg-white border-slate-200 text-slate-600'
                      }`}
                    >
                      {ratio.icon}
                      <span className="text-xs font-bold mt-1">{ratio.ratio}</span>
                    </button>
                  ))}
                </div>
              </section>

              {/* Custom Audio Uploads */}
              <section className="space-y-4">
                <AudioUpload
                  type="voiceover"
                  currentFile={customVoiceover}
                  onUpload={setCustomVoiceover}
                />
                <AudioUpload
                  type="music"
                  currentFile={customMusic}
                  onUpload={setCustomMusic}
                />
              </section>

              {/* Scene Transitions */}
              <section>
                <SceneTransitions
                  selectedTransition={selectedTransition}
                  transitionDuration={transitionDuration}
                  onTransitionChange={setSelectedTransition}
                  onDurationChange={setTransitionDuration}
                />
              </section>

              {/* Text Overlays */}
              <section>
                <TextOverlays
                  overlays={textOverlays}
                  onAdd={handleAddTextOverlay}
                  onUpdate={handleUpdateTextOverlay}
                  onRemove={handleRemoveTextOverlay}
                />
              </section>
            </div>

            {/* Generate Button */}
            <div className="mt-auto p-6 bg-white border-t border-slate-200 sticky bottom-0">
              <button
                onClick={handleGenerate}
                disabled={isGenerating}
                className={`w-full py-4 rounded-2xl flex items-center justify-center gap-3 font-bold text-white shadow-lg transition-all ${
                  isGenerating ? 'bg-slate-400' : 'bg-gradient-to-r from-pink-600 to-rose-500 hover:shadow-pink-200'
                }`}
              >
                {isGenerating ? (
                  <>
                    <RefreshCw className="animate-spin" size={20} />
                    Processing...
                  </>
                ) : (
                  <>
                    <Sparkles size={20} />
                    GENERATE VIDEO
                  </>
                )}
              </button>
            </div>
          </aside>

          {/* Right Panel */}
          <section className="flex-1 bg-slate-50 overflow-y-auto p-8">
            {showRecommendations && (
              <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-gradient-to-br from-slate-900 to-slate-800 rounded-3xl p-6 text-white mb-8 relative overflow-hidden"
              >
                <div className="flex items-start gap-4">
                  <Zap size={24} className="text-pink-400" />
                  <div className="flex-1">
                    <h3 className="text-lg font-bold mb-2">AI Recommendations</h3>
                    <p className="text-sm text-white/70 mb-4">
                      Realistic style builds trust. Upbeat music drives urgency. Vertical format maximizes mobile reach.
                    </p>
                    <button
                      onClick={() => setShowRecommendations(false)}
                      className="bg-white text-slate-900 px-6 py-2 rounded-xl font-bold text-sm"
                    >
                      Apply Recommendations
                    </button>
                  </div>
                  <button onClick={() => setShowRecommendations(false)} className="text-white/40">
                    <X size={20} />
                  </button>
                </div>
              </motion.div>
            )}

            <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
              {/* Preview */}
              <div className="space-y-4">
                <h3 className="text-sm font-bold text-slate-800 uppercase flex items-center gap-2">
                  <Eye size={18} className="text-pink-600" /> Video Preview
                </h3>
                
                <div className="bg-slate-900 rounded-3xl aspect-[9/16] max-h-[600px] mx-auto relative overflow-hidden shadow-2xl border-8 border-slate-800 flex items-center justify-center">
                  <img 
                    src="https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=80" 
                    alt="Preview" 
                    className="w-full h-full object-cover"
                  />
                  
                  <button
                    onClick={() => setPreviewPlaying(!previewPlaying)}
                    className="absolute z-20 w-16 h-16 bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center text-white"
                  >
                    {previewPlaying ? <Pause size={32} /> : <Play size={32} className="ml-1" />}
                  </button>
                </div>
              </div>

              {/* Specifications */}
              <div className="space-y-6">
                <div className="bg-white rounded-3xl p-6 border border-slate-200">
                  <h4 className="text-xs font-bold text-slate-400 uppercase mb-4">Specifications</h4>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-xs text-slate-400 font-bold">Duration</p>
                      <p className="text-sm font-semibold">30 seconds</p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-400 font-bold">Resolution</p>
                      <p className="text-sm font-semibold">{settings.resolution}</p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-400 font-bold">Format</p>
                      <p className="text-sm font-semibold">{selectedRatio}</p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-400 font-bold">Style</p>
                      <p className="text-sm font-semibold">{VIDEO_STYLES.find(s => s.id === selectedStyle)?.name}</p>
                    </div>
                  </div>
                </div>

                <button className="w-full bg-slate-900 text-white py-4 rounded-2xl flex items-center justify-center gap-2 font-bold">
                  <Download size={18} />
                  Download MP4
                </button>
              </div>
            </div>
          </section>
        </main>
      </div>
    </>
  );
}