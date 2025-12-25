import React, { useState } from 'react';
import { Video, Music, Monitor, Smartphone, Square, Check, Play, Pause, Info, Settings, Zap, Layout, Plus, Download, FileText, RefreshCw, Palette, CloudUpload, Layers, Sparkles, X, Eye, ChevronRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Helmet } from 'react-helmet-async';
import { base44 } from '@/api/base44Client';
import SceneSuggestions from '@/components/video/SceneSuggestions';
import AudioUpload from '@/components/video/AudioUpload';
import SceneTransitions from '@/components/video/SceneTransitions';
import TextOverlays from '@/components/video/TextOverlays';
import BrandPersonalitySelector from '@/components/video/BrandPersonalitySelector';
import BrandKitManager from '@/components/video/BrandKitManager';
import ScriptAnalysis from '@/components/video/ScriptAnalysis';
import { BRAND_ARCHETYPES, getArchetypeRecommendations } from '@/components/video/BrandPersonalityConfig';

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

const INDUSTRY_CONFIGS = {
  business_law: {
    id: 'business_law',
    name: 'Business Law',
    icon: '⚖️',
    description: 'Legal services for businesses',
    defaultArchetype: 'sage',
    commonTones: ['professional', 'authoritative'],
    preferredVideoTypes: ['text_to_reel', 'explainer'],
    recommendedPacing: 'moderate',
    recommendedMusicStyle: ['corporate_professional', 'ambient_atmospheric'],
    typicalColorSchemes: [['#1A1A2E', '#16213E', '#0F3460'], ['#2C3E50', '#34495E', '#95A5A6']],
    visualStyle: 'clean_professional'
  },
  financial_services: {
    id: 'financial_services',
    name: 'Financial Services',
    icon: '💼',
    description: 'Banking, investment, financial planning',
    defaultArchetype: 'ruler',
    commonTones: ['professional', 'sophisticated'],
    preferredVideoTypes: ['explainer', 'text_to_reel'],
    recommendedPacing: 'moderate',
    recommendedMusicStyle: ['corporate_professional'],
    typicalColorSchemes: [['#003A70', '#0066CC', '#4A90E2'], ['#1C3F60', '#2C5F8D', '#4A90A4']],
    visualStyle: 'sophisticated_data_driven'
  },
  medical_dental: {
    id: 'medical_dental',
    name: 'Medical/Dental',
    icon: '🦷',
    description: 'Healthcare, dental practices',
    defaultArchetype: 'caregiver',
    commonTones: ['professional', 'empathetic', 'friendly'],
    preferredVideoTypes: ['testimonial', 'explainer'],
    recommendedPacing: 'moderate',
    recommendedMusicStyle: ['ambient_atmospheric'],
    typicalColorSchemes: [['#E8F5FF', '#4A90E2', '#0066CC'], ['#FFFFFF', '#00A896', '#028090']],
    visualStyle: 'clean_caring'
  },
  automation_ai: {
    id: 'automation_ai',
    name: 'Automation & AI',
    icon: '🤖',
    description: 'AI services, automation solutions',
    defaultArchetype: 'magician',
    commonTones: ['bold', 'professional', 'innovative'],
    preferredVideoTypes: ['explainer', 'image_to_ugc'],
    recommendedPacing: 'energetic',
    recommendedMusicStyle: ['upbeat_energetic', 'corporate_professional'],
    typicalColorSchemes: [['#0EA5E9', '#7C3AED', '#EC4899'], ['#1E293B', '#3B82F6', '#06B6D4']],
    visualStyle: 'modern_tech'
  },
  retail: {
    id: 'retail',
    name: 'Retail & E-commerce',
    icon: '🛍️',
    description: 'Online/offline retail',
    defaultArchetype: 'everyman',
    commonTones: ['friendly', 'playful', 'aspirational'],
    preferredVideoTypes: ['image_to_ugc', 'explainer'],
    recommendedPacing: 'energetic',
    recommendedMusicStyle: ['upbeat_energetic'],
    typicalColorSchemes: [['#FF6B6B', '#4ECDC4', '#FFE66D'], ['#F7B801', '#F18701', '#F35B04']],
    visualStyle: 'vibrant_lifestyle'
  },
  restaurants: {
    id: 'restaurants',
    name: 'Restaurants',
    icon: '🍕',
    description: 'Dining, food service',
    defaultArchetype: 'lover',
    commonTones: ['friendly', 'playful', 'inviting'],
    preferredVideoTypes: ['image_to_ugc', 'explainer'],
    recommendedPacing: 'energetic',
    recommendedMusicStyle: ['upbeat_energetic', 'ambient_atmospheric'],
    typicalColorSchemes: [['#E63946', '#F1FAEE', '#A8DADC'], ['#D4A574', '#8B4513', '#2F1B0C']],
    visualStyle: 'appetizing_warm'
  },
  health_wellness: {
    id: 'health_wellness',
    name: 'Health & Wellness',
    icon: '🌿',
    description: 'Wellness, fitness, holistic health',
    defaultArchetype: 'innocent',
    commonTones: ['friendly', 'inspirational', 'empathetic'],
    preferredVideoTypes: ['testimonial', 'explainer'],
    recommendedPacing: 'moderate',
    recommendedMusicStyle: ['ambient_atmospheric'],
    typicalColorSchemes: [['#A8E6CF', '#DCEDC1', '#FFD3B6'], ['#56AB91', '#2E8B57', '#98D8C8']],
    visualStyle: 'natural_calming'
  },
  long_term_care: {
    id: 'long_term_care',
    name: 'Long-Term Home Care',
    icon: '🏡',
    description: 'Senior care, home healthcare',
    defaultArchetype: 'caregiver',
    commonTones: ['empathetic', 'professional', 'friendly'],
    preferredVideoTypes: ['testimonial', 'explainer'],
    recommendedPacing: 'calm',
    recommendedMusicStyle: ['ambient_atmospheric'],
    typicalColorSchemes: [['#E8F4F8', '#B8D8E8', '#8AB8D8'], ['#D4E9E2', '#9CC5A1', '#5F9EA0']],
    visualStyle: 'warm_compassionate'
  },
  chiropractic: {
    id: 'chiropractic',
    name: 'Chiropractic Care',
    icon: '💆',
    description: 'Chiropractic services, pain relief',
    defaultArchetype: 'hero',
    commonTones: ['friendly', 'professional', 'reassuring'],
    preferredVideoTypes: ['testimonial', 'explainer'],
    recommendedPacing: 'moderate',
    recommendedMusicStyle: ['upbeat_energetic'],
    typicalColorSchemes: [['#3498DB', '#2ECC71', '#E74C3C'], ['#1ABC9C', '#16A085', '#27AE60']],
    visualStyle: 'active_wellness'
  },
  real_estate: {
    id: 'real_estate',
    name: 'Real Estate',
    icon: '🏠',
    description: 'Property sales, real estate',
    defaultArchetype: 'explorer',
    commonTones: ['aspirational', 'professional', 'friendly'],
    preferredVideoTypes: ['explainer', 'image_to_ugc'],
    recommendedPacing: 'moderate',
    recommendedMusicStyle: ['ambient_atmospheric'],
    typicalColorSchemes: [['#2C3E50', '#C9A961', '#FFFFFF'], ['#3498DB', '#ECF0F1', '#34495E']],
    visualStyle: 'aspirational_lifestyle'
  },
  home_services: {
    id: 'home_services',
    name: 'Home Services',
    icon: '🔧',
    description: 'HVAC, plumbing, repairs',
    defaultArchetype: 'everyman',
    commonTones: ['friendly', 'professional', 'bold'],
    preferredVideoTypes: ['image_to_ugc', 'explainer'],
    recommendedPacing: 'energetic',
    recommendedMusicStyle: ['upbeat_energetic', 'corporate_professional'],
    typicalColorSchemes: [['#FF6B35', '#004E89', '#1A659E'], ['#E63946', '#F1FAEE', '#457B9D']],
    visualStyle: 'reliable_urgent'
  },
  regenerative_medicine: {
    id: 'regenerative_medicine',
    name: 'Regenerative Medicine',
    icon: '🧬',
    description: 'Stem cell therapy, regenerative treatments',
    defaultArchetype: 'magician',
    commonTones: ['professional', 'inspirational', 'empathetic'],
    preferredVideoTypes: ['explainer', 'testimonial'],
    recommendedPacing: 'moderate',
    recommendedMusicStyle: ['ambient_atmospheric'],
    typicalColorSchemes: [['#667EEA', '#764BA2', '#F093FB'], ['#4A90E2', '#7B68EE', '#9370DB']],
    visualStyle: 'scientific_hopeful'
  }
};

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
  const [selectedArchetype, setSelectedArchetype] = useState('everyman');
  const [selectedBrandKit, setSelectedBrandKit] = useState(null);
  const [generatedScript, setGeneratedScript] = useState(null);
  const [scriptAnalysis, setScriptAnalysis] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const handleGenerateVideo = async () => {
    if (!contentType) return;
    
    setIsGenerating(true);
    try {
      const archetype = BRAND_ARCHETYPES[selectedArchetype];
      const industryConfig = INDUSTRY_CONFIGS[selectedIndustry];
      
      // Build brand personality payload
      const brandPersonality = {
        archetype: selectedArchetype,
        archetypeData: archetype,
        tone: archetype.commonTones?.[0] || archetype.voiceover.tone,
        energy: archetype.pacing.speed,
        visualStyle: archetype.visualStyle.aesthetic,
        colorPalette: archetype.visualStyle.colorPalette,
        musicStyle: archetype.music.genre,
        transitionStyle: archetype.transitions[0],
        voiceoverTone: archetype.voiceover.tone
      };
      
      // Merge brand kit settings if available
      const brandKitSettings = selectedBrandKit ? {
        logo_url: selectedBrandKit.logo_url,
        brand_colors: selectedBrandKit.brand_colors?.map(c => c.hex) || [],
        typography: selectedBrandKit.typography,
        brand_voice: selectedBrandKit.brand_voice,
        visual_style: selectedBrandKit.visual_style
      } : null;

      let response;
      
      if (contentType === 'text_to_reel') {
        response = await base44.functions.invoke('generateTextToReelVideo', {
          topic: 'Sample topic', // This should come from a form field
          industry: selectedIndustry,
          platform: selectedPlatforms[0] || 'instagram_reels',
          aspectRatio: selectedRatio,
          videoStyle: selectedStyle,
          backgroundMusic: customMusic ? 'custom' : selectedMusic,
          brandArchetype: selectedArchetype,
          brandPersonality,
          brandKit: brandKitSettings,
          durationSeconds: 30
        });
      } else if (contentType === 'image_to_ugc') {
        response = await base44.functions.invoke('generateUGCAdVideo', {
          productName: 'Sample Product',
          industry: selectedIndustry,
          platform: selectedPlatforms[0] || 'instagram_reels',
          ugcStyle: 'review',
          brandArchetype: selectedArchetype,
          brandPersonality,
          brandKit: brandKitSettings,
          aspectRatio: selectedRatio,
          backgroundMusic: customMusic ? 'custom' : selectedMusic
        });
      }
      
      console.log('Video generation result:', response);
      
      // Store generated script for analysis
      if (response.data?.video_script) {
        setGeneratedScript(response.data.video_script);
        
        // Auto-analyze the script
        setIsAnalyzing(true);
        try {
          const analysisResponse = await base44.functions.invoke('analyzeVideoScript', {
            script: response.data.video_script,
            industry: selectedIndustry,
            platform: selectedPlatforms[0] || 'instagram_reels',
            brandVoice: selectedBrandKit?.brand_voice || {},
            contentType
          });
          setScriptAnalysis(analysisResponse.data);
        } catch (analysisError) {
          console.error('Script analysis failed:', analysisError);
        } finally {
          setIsAnalyzing(false);
        }
      }
      
      alert('Video script generated! Check the Script Analysis section below.');
    } catch (error) {
      console.error('Video generation failed:', error);
      alert('Failed to generate video: ' + error.message);
    } finally {
      setIsGenerating(false);
    }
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

              {/* Brand Kit */}
              <section>
                <BrandKitManager
                  selectedBrandKit={selectedBrandKit}
                  onSelectBrandKit={setSelectedBrandKit}
                />
              </section>

              {/* Brand Personality */}
              <section>
                <BrandPersonalitySelector
                  selectedArchetype={selectedArchetype}
                  onSelect={setSelectedArchetype}
                  showDetails={true}
                />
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
                  {Object.values(INDUSTRY_CONFIGS).map(industry => (
                    <option key={industry.id} value={industry.id}>
                      {industry.icon} {industry.name}
                    </option>
                  ))}
                </select>
                {selectedIndustry && INDUSTRY_CONFIGS[selectedIndustry] && (
                  <div className="bg-slate-50 border border-slate-200 rounded-lg p-3 text-xs">
                    <p className="text-slate-600 mb-2">{INDUSTRY_CONFIGS[selectedIndustry].description}</p>
                    <div className="flex flex-wrap gap-1">
                      <span className="px-2 py-0.5 bg-pink-100 text-pink-700 rounded-full font-semibold">
                        {INDUSTRY_CONFIGS[selectedIndustry].visualStyle}
                      </span>
                      <span className="px-2 py-0.5 bg-blue-100 text-blue-700 rounded-full font-semibold">
                        {INDUSTRY_CONFIGS[selectedIndustry].recommendedPacing}
                      </span>
                    </div>
                  </div>
                )}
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
                onClick={handleGenerateVideo}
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
            {showRecommendations && selectedIndustry && INDUSTRY_CONFIGS[selectedIndustry] && (
              <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-gradient-to-br from-slate-900 to-slate-800 rounded-3xl p-6 text-white mb-8 relative overflow-hidden"
              >
                <div className="flex items-start gap-4">
                  <Zap size={24} className="text-pink-400" />
                  <div className="flex-1">
                    <h3 className="text-lg font-bold mb-3 flex items-center gap-2">
                      {INDUSTRY_CONFIGS[selectedIndustry].icon} AI Recommendations
                    </h3>
                    
                    <div className="grid grid-cols-2 gap-4 mb-4">
                      <div className="bg-white/10 rounded-lg p-3">
                        <p className="text-xs text-white/60 mb-1">Industry</p>
                        <p className="text-sm font-semibold">{INDUSTRY_CONFIGS[selectedIndustry].name}</p>
                        <p className="text-xs text-white/70 mt-1">{INDUSTRY_CONFIGS[selectedIndustry].visualStyle.replace('_', ' ')}</p>
                      </div>
                      
                      <div className="bg-white/10 rounded-lg p-3">
                        <p className="text-xs text-white/60 mb-1">Brand Archetype</p>
                        <p className="text-sm font-semibold flex items-center gap-1">
                          {BRAND_ARCHETYPES[selectedArchetype].icon} {BRAND_ARCHETYPES[selectedArchetype].name}
                        </p>
                        <p className="text-xs text-white/70 mt-1">{BRAND_ARCHETYPES[selectedArchetype].visualStyle.aesthetic.replace('_', ' ')}</p>
                      </div>
                    </div>

                    <div className="space-y-2 mb-4">
                      <p className="text-sm text-white/70">
                        <span className="font-semibold text-white">Music Style:</span> {BRAND_ARCHETYPES[selectedArchetype].music.genre}
                      </p>
                      <p className="text-sm text-white/70">
                        <span className="font-semibold text-white">Pacing:</span> {BRAND_ARCHETYPES[selectedArchetype].pacing.speed}
                      </p>
                      <p className="text-sm text-white/70">
                        <span className="font-semibold text-white">Voiceover Tone:</span> {BRAND_ARCHETYPES[selectedArchetype].voiceover.tone}
                      </p>
                      <p className="text-sm text-white/70">
                        <span className="font-semibold text-white">Transitions:</span> {BRAND_ARCHETYPES[selectedArchetype].transitions.slice(0, 2).join(', ')}
                      </p>
                    </div>
                    
                    <button
                      onClick={() => {
                        setSelectedMusic(INDUSTRY_CONFIGS[selectedIndustry].recommendedMusicStyle[0]);
                        setSelectedTransition(BRAND_ARCHETYPES[selectedArchetype].transitions[0]);
                        setShowRecommendations(false);
                      }}
                      className="bg-white text-slate-900 px-6 py-2 rounded-xl font-bold text-sm hover:bg-slate-100 transition-colors"
                    >
                      Apply All Recommendations
                    </button>
                  </div>
                  <button onClick={() => setShowRecommendations(false)} className="text-white/40 hover:text-white/60 transition-colors">
                    <X size={20} />
                  </button>
                </div>
              </motion.div>
            )}

            {/* Script Analysis */}
            {(generatedScript || isAnalyzing) && (
              <div className="space-y-4">
                <h3 className="text-sm font-bold text-slate-800 uppercase flex items-center gap-2">
                  <TrendingUp size={18} className="text-pink-600" /> Script Analysis
                </h3>

                {isAnalyzing ? (
                  <div className="bg-white rounded-2xl p-8 border border-slate-200 text-center">
                    <RefreshCw className="animate-spin w-8 h-8 text-pink-600 mx-auto mb-3" />
                    <p className="text-sm text-slate-600">Analyzing script engagement potential...</p>
                  </div>
                ) : (
                  <ScriptAnalysis analysis={scriptAnalysis} />
                )}
              </div>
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