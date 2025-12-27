import React, { useState, useEffect } from 'react';
import { Video, Music, Monitor, Smartphone, Square, Check, Play, Pause, Info, Settings, Zap, Layout, Plus, Download, FileText, RefreshCw, Palette, CloudUpload, Layers, Sparkles, Eye, X, ChevronRight, TrendingUp, Save, BookmarkPlus, Clock } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { base44 } from '@/api/base44Client';
import SEO from '@/components/SEO';
import { BRAND_ARCHETYPES } from '@/components/video/BrandPersonalityConfig';
import BrandKitManager from '@/components/video/BrandKitManager';
import ScriptAnalysis from '@/components/video/ScriptAnalysis';
import ContentIdeasGenerator from '@/components/video/ContentIdeasGenerator';
import VideoConceptGenerator from '@/components/video/VideoConceptGenerator';
import SaveTemplateDialog from '@/components/video/SaveTemplateDialog';
import EnhancedTemplateSelector from '@/components/video/EnhancedTemplateSelector';
import ModelSelector from '@/components/video/ModelSelector';
import GeneratedVideosList from '@/components/video/GeneratedVideosList';
import ScriptDisplay from '@/components/video/ScriptDisplay';
import VideoQueuePanel from '@/components/video/VideoQueuePanel';
import VideoStyleTransferPanel from '@/components/video/VideoStyleTransferPanel';
import { useVideoQueue } from '@/components/video/VideoQueueProvider';
import toast from 'react-hot-toast';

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
  id: 'natural',
  name: 'Natural',
  thumbnail: 'https://images.unsplash.com/photo-1469474968028-56623f02e42e?auto=format&fit=crop&w=300&q=80',
  description: 'Organic, authentic visual style',
  bestFor: ['health_wellness', 'long_term_care', 'chiropractic']
}, {
  id: 'photorealistic',
  name: 'Photorealistic',
  thumbnail: 'https://images.unsplash.com/photo-1452721226468-f9c41747c40b?auto=format&fit=crop&w=300&q=80',
  description: 'Ultra-realistic photography style',
  bestFor: ['real_estate', 'home_services', 'restaurants']
}, {
  id: 'pixar_3d',
  name: 'Pixar 3D',
  thumbnail: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=300&q=80',
  description: '3D animated style similar to Pixar films',
  bestFor: ['health_wellness', 'retail']
}, {
  id: 'vivid',
  name: 'Vivid',
  thumbnail: 'https://images.unsplash.com/photo-1550684848-fac1c5b4e853?auto=format&fit=crop&w=300&q=80',
  description: 'High-saturation, vibrant colors',
  bestFor: ['restaurants', 'retail', 'automation_ai']
}, {
  id: 'whimsical_childrens',
  name: 'Whimsical Children\'s Book Illustration',
  thumbnail: 'https://images.unsplash.com/photo-1515405295579-ba7b45403062?auto=format&fit=crop&w=300&q=80',
  description: 'Playful, illustrated book style',
  bestFor: ['health_wellness', 'long_term_care']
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
  id: 'chill_lofi',
  name: 'Chill / Lo-Fi',
  description: 'Relaxed, modern hip-hop beats',
  mood: 'Relaxed, Modern, Approachable'
}, {
  id: 'corporate_professional',
  name: 'Corporate / Professional',
  description: 'Polished, business-appropriate music',
  mood: 'Professional, Trustworthy, Stable'
}, {
  id: 'inspirational',
  name: 'Inspirational',
  description: 'Uplifting, motivational orchestral',
  mood: 'Hopeful, Empowering, Emotional'
}, {
  id: 'minimal_ambient',
  name: 'Minimal / Ambient',
  description: 'Subtle, unobtrusive background',
  mood: 'Calm, Clean, Focused'
}, {
  id: 'no_audio',
  name: 'No Audio',
  description: 'Silent video (captions only)',
  mood: 'N/A'
}, {
  id: 'suspense',
  name: 'Suspense',
  description: 'Tension-building, dramatic music',
  mood: 'Dramatic, Urgent, Attention-grabbing'
}];

const MODEL_DURATIONS = {
  'veo3': ['5', '10', '15', '30'],
  'veo3_fast': ['5', '10', '15', '30'],
  'veo3_extend': ['5', '10'],
  'sora-2-pro': ['10', '15', '25'],
  'sora-2-pro-image': ['10', '15', '25'],
  'sora-2-pro-storyboard': ['10', '15', '25']
};

const DURATION_LABELS = {
  '5': '5 seconds',
  '10': '10 seconds',
  '15': '15 seconds',
  '25': '25 seconds',
  '30': '30 seconds'
};

const getModelDurationHint = (model) => {
  const hints = {
    'veo3': 'Veo 3.1 Quality supports 5-30 second videos',
    'veo3_fast': 'Veo 3.1 Fast supports 5-30 second videos',
    'veo3_extend': 'Veo Extend adds 5-10 seconds to existing videos',
    'sora-2-pro': 'Sora 2 Pro supports 10, 15, or 25 second videos',
    'sora-2-pro-image': 'Sora Image-to-Video supports 10, 15, or 25 seconds',
    'sora-2-pro-storyboard': 'Sora Storyboard supports 10, 15, or 25 seconds total'
  };
  return hints[model] || 'Select a duration for your video';
};

const ASPECT_RATIOS = [{
  id: 'square',
  name: 'Square',
  ratio: '1:1',
  dimensions: { width: 1080, height: 1080 },
  platforms: ['instagram', 'facebook'],
  icon: <Square size={20} />,
  description: 'Perfect for Instagram feed posts and Facebook'
}, {
  id: 'classic',
  name: 'Classic',
  ratio: '3:4',
  dimensions: { width: 1080, height: 1440 },
  platforms: ['instagram', 'facebook'],
  icon: <Smartphone size={20} />,
  description: 'Vertical format for mobile feeds'
}, {
  id: 'landscape',
  name: 'Landscape',
  ratio: '16:9',
  dimensions: { width: 1920, height: 1080 },
  platforms: ['youtube', 'linkedin', 'facebook'],
  icon: <Monitor size={20} />,
  description: 'Horizontal format for YouTube and websites'
}, {
  id: 'portrait',
  name: 'Portrait',
  ratio: '9:16',
  dimensions: { width: 1080, height: 1920 },
  platforms: ['instagram_reels', 'tiktok', 'youtube_shorts', 'facebook_reels'],
  icon: <Smartphone size={20} />,
  description: 'Vertical format for Reels, Stories, and TikTok'
}, {
  id: 'twitter',
  name: 'Twitter/X',
  ratio: '4:3',
  dimensions: { width: 1200, height: 900 },
  platforms: ['twitter'],
  icon: <Monitor size={20} />,
  description: 'Optimized for Twitter/X video posts'
}];

const INDUSTRY_CONFIGS = {
  business_law: {
    id: 'business_law',
    name: 'Business Law',
    icon: '⚖️',
    defaultArchetype: 'sage',
    commonTones: ['professional', 'authoritative'],
    preferredVideoTypes: ['text_to_reel', 'explainer'],
    recommendedPacing: 'moderate',
    recommendedMusicStyle: ['corporate_professional', 'minimal_ambient'],
    typicalColorSchemes: [['#1A1A2E', '#16213E', '#0F3460'], ['#2C3E50', '#34495E', '#95A5A6']],
    visualStyle: 'clean_professional'
  },
  financial_services: {
    id: 'financial_services',
    name: 'Financial Services',
    icon: '💼',
    defaultArchetype: 'ruler',
    commonTones: ['professional', 'sophisticated'],
    preferredVideoTypes: ['explainer', 'text_to_reel'],
    recommendedPacing: 'moderate',
    recommendedMusicStyle: ['corporate_professional', 'inspirational'],
    typicalColorSchemes: [['#003A70', '#0066CC', '#4A90E2'], ['#1C3F60', '#2C5F8D', '#4A90A4']],
    visualStyle: 'sophisticated_data_driven'
  },
  medical_dental: {
    id: 'medical_dental',
    name: 'Medical/Dental',
    icon: '🦷',
    defaultArchetype: 'caregiver',
    commonTones: ['professional', 'empathetic', 'friendly'],
    preferredVideoTypes: ['explainer', 'testimonial'],
    recommendedPacing: 'moderate',
    recommendedMusicStyle: ['ambient_atmospheric', 'inspirational'],
    typicalColorSchemes: [['#E8F5FF', '#4A90E2', '#0066CC'], ['#FFFFFF', '#00A896', '#028090']],
    visualStyle: 'clean_caring'
  },
  automation_ai: {
    id: 'automation_ai',
    name: 'Automation & AI',
    icon: '🤖',
    defaultArchetype: 'magician',
    commonTones: ['bold', 'professional', 'innovative'],
    preferredVideoTypes: ['explainer', 'image_to_vfx'],
    recommendedPacing: 'energetic',
    recommendedMusicStyle: ['upbeat_energetic', 'corporate_professional'],
    typicalColorSchemes: [['#0EA5E9', '#7C3AED', '#EC4899'], ['#1E293B', '#3B82F6', '#06B6D4']],
    visualStyle: 'modern_tech'
  },
  retail: {
    id: 'retail',
    name: 'Retail & E-commerce',
    icon: '🛍️',
    defaultArchetype: 'everyman',
    commonTones: ['friendly', 'playful', 'aspirational'],
    preferredVideoTypes: ['image_to_360', 'image_to_ugc', 'image_to_vfx'],
    recommendedPacing: 'energetic',
    recommendedMusicStyle: ['upbeat_energetic', 'chill_lofi'],
    typicalColorSchemes: [['#FF6B6B', '#4ECDC4', '#FFE66D'], ['#F7B801', '#F18701', '#F35B04']],
    visualStyle: 'vibrant_lifestyle'
  },
  restaurants: {
    id: 'restaurants',
    name: 'Restaurants',
    icon: '🍕',
    defaultArchetype: 'lover',
    commonTones: ['friendly', 'playful', 'inviting'],
    preferredVideoTypes: ['image_to_vfx', 'image_to_ugc'],
    recommendedPacing: 'energetic',
    recommendedMusicStyle: ['upbeat_energetic', 'ambient_atmospheric'],
    typicalColorSchemes: [['#E63946', '#F1FAEE', '#A8DADC'], ['#D4A574', '#8B4513', '#2F1B0C']],
    visualStyle: 'appetizing_warm'
  },
  health_wellness: {
    id: 'health_wellness',
    name: 'Health & Wellness',
    icon: '🌿',
    defaultArchetype: 'innocent',
    commonTones: ['friendly', 'inspirational', 'empathetic'],
    preferredVideoTypes: ['text_to_reel', 'image_to_ugc'],
    recommendedPacing: 'moderate',
    recommendedMusicStyle: ['chill_lofi', 'inspirational', 'ambient_atmospheric'],
    typicalColorSchemes: [['#A8E6CF', '#DCEDC1', '#FFD3B6'], ['#56AB91', '#2E8B57', '#98D8C8']],
    visualStyle: 'natural_calming'
  },
  long_term_care: {
    id: 'long_term_care',
    name: 'Long-Term Care',
    icon: '🏡',
    defaultArchetype: 'caregiver',
    commonTones: ['empathetic', 'professional', 'friendly'],
    preferredVideoTypes: ['testimonial', 'text_to_reel'],
    recommendedPacing: 'calm',
    recommendedMusicStyle: ['ambient_atmospheric', 'inspirational'],
    typicalColorSchemes: [['#E8F4F8', '#B8D8E8', '#8AB8D8'], ['#D4E9E2', '#9CC5A1', '#5F9EA0']],
    visualStyle: 'warm_compassionate'
  },
  chiropractic: {
    id: 'chiropractic',
    name: 'Chiropractic',
    icon: '💆',
    defaultArchetype: 'hero',
    commonTones: ['friendly', 'professional', 'reassuring'],
    preferredVideoTypes: ['text_to_reel', 'testimonial'],
    recommendedPacing: 'moderate',
    recommendedMusicStyle: ['upbeat_energetic', 'inspirational'],
    typicalColorSchemes: [['#3498DB', '#2ECC71', '#E74C3C'], ['#1ABC9C', '#16A085', '#27AE60']],
    visualStyle: 'active_wellness'
  },
  real_estate: {
    id: 'real_estate',
    name: 'Real Estate',
    icon: '🏡',
    defaultArchetype: 'explorer',
    commonTones: ['aspirational', 'professional', 'friendly'],
    preferredVideoTypes: ['image_to_360', 'text_to_reel'],
    recommendedPacing: 'moderate',
    recommendedMusicStyle: ['inspirational', 'ambient_atmospheric'],
    typicalColorSchemes: [['#2C3E50', '#C9A961', '#FFFFFF'], ['#3498DB', '#ECF0F1', '#34495E']],
    visualStyle: 'aspirational_lifestyle'
  },
  home_services: {
    id: 'home_services',
    name: 'Home Services',
    icon: '🔧',
    defaultArchetype: 'everyman',
    commonTones: ['friendly', 'professional', 'bold'],
    preferredVideoTypes: ['image_to_ugc', 'text_to_reel'],
    recommendedPacing: 'energetic',
    recommendedMusicStyle: ['upbeat_energetic', 'corporate_professional'],
    typicalColorSchemes: [['#FF6B35', '#004E89', '#1A659E'], ['#E63946', '#F1FAEE', '#457B9D']],
    visualStyle: 'reliable_urgent'
  },
  regenerative_medicine: {
    id: 'regenerative_medicine',
    name: 'Regenerative Medicine',
    icon: '🧬',
    defaultArchetype: 'magician',
    commonTones: ['professional', 'inspirational', 'empathetic'],
    preferredVideoTypes: ['text_to_reel', 'explainer'],
    recommendedPacing: 'moderate',
    recommendedMusicStyle: ['inspirational', 'ambient_atmospheric'],
    typicalColorSchemes: [['#667EEA', '#764BA2', '#F093FB'], ['#4A90E2', '#7B68EE', '#9370DB']],
    visualStyle: 'scientific_hopeful'
  }
};

const getRecommendedAspectRatio = (platforms) => {
  if (platforms.some(p => ['instagram_reels', 'tiktok', 'youtube_shorts'].includes(p))) return 'portrait';
  if (platforms.every(p => ['youtube', 'linkedin'].includes(p))) return 'landscape';
  if (platforms.some(p => ['instagram', 'facebook'].includes(p))) return 'square';
  return 'portrait';
};

export default function VideoGenerator() {
  const { addToQueue } = useVideoQueue();
  const [contentType, setContentType] = useState('image_to_ugc');
  const [selectedPlatforms, setSelectedPlatforms] = useState(['instagram_reels', 'tiktok']);
  const [selectedIndustry, setSelectedIndustry] = useState('retail');
  const [selectedArchetype, setSelectedArchetype] = useState('everyman');
  const [selectedStyle, setSelectedStyle] = useState('realistic');
  const [selectedMusic, setSelectedMusic] = useState('upbeat_energetic');
  const [selectedRatio, setSelectedRatio] = useState('portrait');
  const [activeTab, setActiveTab] = useState('general');
  const [isGenerating, setIsGenerating] = useState(false);
  const [previewPlaying, setPreviewPlaying] = useState(false);
  const [showRecommendations, setShowRecommendations] = useState(true);
  const [selectedBrandKit, setSelectedBrandKit] = useState(null);
  const [generatedScript, setGeneratedScript] = useState(null);
  const [scriptAnalysis, setScriptAnalysis] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [selectedIdea, setSelectedIdea] = useState(null);
  const [videoTopic, setVideoTopic] = useState('');
  const [keywords, setKeywords] = useState('');
  const [targetAudience, setTargetAudience] = useState('');
  const [showSaveTemplateDialog, setShowSaveTemplateDialog] = useState(false);
  const [showTemplates, setShowTemplates] = useState(false);
  const [selectedModel, setSelectedModel] = useState('veo3_fast');
  const [isGeneratingScript, setIsGeneratingScript] = useState(false);
  const [generatedFullScript, setGeneratedFullScript] = useState(null);
  const [videoDuration, setVideoDuration] = useState('15');
  const [showAnalysisMode, setShowAnalysisMode] = useState(false);
  const [isApplyingImprovements, setIsApplyingImprovements] = useState(false);
  const [isProceedingToGeneration, setIsProceedingToGeneration] = useState(false);
  
  // Update recommendations when industry changes
  useEffect(() => {
    const industryConfig = INDUSTRY_CONFIGS[selectedIndustry];
    if (industryConfig) {
      setSelectedArchetype(industryConfig.defaultArchetype);
      setSelectedMusic(industryConfig.recommendedMusicStyle[0]);
      if (industryConfig.preferredVideoTypes.includes(contentType) === false) {
        setContentType(industryConfig.preferredVideoTypes[0]);
      }
      setShowRecommendations(true);
    }
  }, [selectedIndustry]);

  // Update duration when model changes to ensure valid selection
  useEffect(() => {
    const availableDurations = MODEL_DURATIONS[selectedModel] || ['15'];
    if (!availableDurations.includes(videoDuration)) {
      setVideoDuration(availableDurations[0]);
    }
  }, [selectedModel]);

  const [settings, setSettings] = useState({
    numberOfScenes: 'auto',
    voiceoverStyle: 'professional',
    speakingPace: 'moderate',
    colorGrading: 'natural',
    textOverlayStyle: 'modern',
    resolution: '1080p',
    frameRate: 30,
    exportFormat: 'mp4',
    characterDescription: '',
    locationBackground: ''
  });

  const handleGenerate = async () => {
    setIsGenerating(true);
    
    const loadingToast = toast.loading('Preparing video generation...');
    
    try {
      const aspectRatioMap = {
        'portrait': 'portrait',
        'landscape': 'landscape',
        'square': 'landscape',
        'classic': 'portrait',
        'twitter': 'landscape'
      };

      // Handle Sora Text-to-Video model
      if (selectedModel === 'sora-2-pro') {
        const response = await base44.functions.invoke('generateSoraVideo', {
          prompt: videoTopic || 'A professional product showcase video',
          aspect_ratio: aspectRatioMap[selectedRatio] || 'portrait',
          n_frames: videoDuration,
          size: 'high',
          remove_watermark: true
        });

        toast.dismiss(loadingToast);
        if (response.data?.success) {
          toast.success('Video added to rendering queue!');
        }
        return;
      }

      // Handle Sora Image-to-Video model
      if (selectedModel === 'sora-2-pro-image') {
        toast.dismiss(loadingToast);
        toast.error('Please upload an image first in the Input Content section');
        return;
      }

      // Handle Sora Storyboard model
      if (selectedModel === 'sora-2-pro-storyboard') {
        const totalDuration = parseInt(videoDuration);
        const shotDuration = totalDuration / 2;
        const shots = [
          {
            Scene: videoTopic || 'A professional product showcase with dynamic lighting',
            duration: shotDuration
          },
          {
            Scene: 'Close-up details highlighting key features with cinematic depth',
            duration: shotDuration
          }
        ];

        const response = await base44.functions.invoke('generateSoraStoryboard', {
          shots,
          n_frames: videoDuration,
          aspect_ratio: aspectRatioMap[selectedRatio] || 'portrait',
          image_urls: []
        });

        toast.dismiss(loadingToast);
        if (response.data?.success) {
          toast.success('Video added to rendering queue!');
        }
        return;
      }

      // Handle Veo models
      const archetype = BRAND_ARCHETYPES[selectedArchetype];
      const brandPersonality = {
        archetype: selectedArchetype,
        energy: archetype.pacing.speed,
        colorPalette: archetype.visualStyle.colorPalette
      };
      
      const brandKitSettings = selectedBrandKit ? {
        logo_url: selectedBrandKit.logo_url,
        brand_colors: selectedBrandKit.brand_colors?.map(c => c.hex) || [],
        typography: selectedBrandKit.typography,
        brand_voice: selectedBrandKit.brand_voice,
        visual_style: selectedBrandKit.visual_style
      } : null;

      const response = await base44.functions.invoke('generateTextToReelVideo', {
        topic: videoTopic || 'Sample Product Showcase',
        industry: selectedIndustry,
        platform: selectedPlatforms[0] || 'instagram_reels',
        aspectRatio: selectedRatio,
        videoStyle: selectedStyle,
        backgroundMusic: selectedMusic,
        brandArchetype: selectedArchetype,
        brandPersonality,
        brandKit: brandKitSettings,
        durationSeconds: parseInt(videoDuration)
      });

      toast.dismiss(loadingToast);

      if (response.data?.video_script) {
        toast.success('Script analyzed! Review improvements before generating video.');
        setGeneratedScript(response.data.video_script);
        setShowAnalysisMode(true);
        
        // Auto-analyze
        setIsAnalyzing(true);
        try {
          const analysisResponse = await base44.functions.invoke('analyzeVideoScript', {
            script: response.data.video_script,
            industry: selectedIndustry,
            platform: selectedPlatforms[0] || 'instagram_reels',
            brandVoice: selectedBrandKit?.brand_voice || {},
            contentType
          });
          
          console.log('Analysis response:', analysisResponse.data);
          
          if (analysisResponse.data) {
            setScriptAnalysis(analysisResponse.data);
            toast.success('Script analysis complete!');
          } else {
            toast.error('Analysis returned no data');
          }
        } catch (err) {
          console.error('Analysis failed:', err);
          toast.error('Failed to analyze script: ' + err.message);
          setShowAnalysisMode(false);
        } finally {
          setIsAnalyzing(false);
        }
      }
    } catch (error) {
      console.error('Generation failed:', error);
      toast.dismiss(loadingToast);
      toast.error('Failed to generate video: ' + error.message);
    } finally {
      setIsGenerating(false);
    }
  };

  const togglePlatform = (p) => {
    setSelectedPlatforms(prev => 
      prev.includes(p) ? prev.filter(item => item !== p) : [...prev, p]
    );
  };

  const handleApplyRecommendation = () => {
    const industryConfig = INDUSTRY_CONFIGS[selectedIndustry];
    if (industryConfig) {
      setSelectedArchetype(industryConfig.defaultArchetype);
      setSelectedMusic(industryConfig.recommendedMusicStyle[0]);
      setSelectedStyle(industryConfig.visualStyle.includes('vibrant') ? 'vivid' : 'realistic');
      const recommendedRatio = getRecommendedAspectRatio(selectedPlatforms);
      setSelectedRatio(recommendedRatio);
    }
    setShowRecommendations(false);
  };

  const handleUseIdea = (idea) => {
    setSelectedIdea(idea);
    setVideoTopic(idea.topic);
    setSettings({
      ...settings,
      characterDescription: idea.script_angle
    });
    // Scroll to top of form
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleUseConcept = (conceptDetails) => {
    setSettings({
      ...settings,
      characterDescription: conceptDetails.character_description,
      locationBackground: conceptDetails.location_background,
      numberOfScenes: conceptDetails.number_of_scenes
    });
    
    // Map style recommendations
    setSelectedStyle(conceptDetails.video_style || 'realistic');
    setSelectedMusic(conceptDetails.music_style || 'upbeat_energetic');
    
    // Map pacing to speaking pace
    const pacingMap = {
      'slow': 'slow',
      'moderate': 'moderate',
      'fast': 'fast',
      'energetic': 'fast'
    };
    setSettings(prev => ({
      ...prev,
      speakingPace: pacingMap[conceptDetails.pacing] || 'moderate'
    }));
    
    // Show success message
    toast.success('Concept applied! Settings updated with production specs.');
    
    // Scroll to form
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleGenerateScript = async () => {
    if (!videoTopic.trim()) {
      toast.error('Please enter a video topic first');
      return;
    }

    setIsGeneratingScript(true);
    const loadingToast = toast.loading('Generating AI script...');
    
    try {
      const response = await base44.functions.invoke('generateVideoScript', {
        topic: videoTopic,
        keywords: keywords.split(',').map(k => k.trim()).filter(k => k),
        target_audience: targetAudience || 'general audience',
        duration: parseInt(videoDuration),
        industry: selectedIndustry,
        platform: selectedPlatforms[0] || 'social media',
        tone: currentArchetype?.voiceover?.tone || 'professional'
      });

      toast.dismiss(loadingToast);

      if (response.data?.script) {
        setGeneratedFullScript(response.data.script);
        setGeneratedScript(response.data.script.scenes?.map(s => s.dialogue).join(' ') || response.data.script.raw_script || '');
        toast.success('Script generated successfully!');
      } else {
        toast.error('No script data returned');
      }
    } catch (error) {
      console.error('Script generation failed:', error);
      toast.dismiss(loadingToast);
      toast.error('Failed to generate script: ' + (error.response?.data?.error || error.message));
    } finally {
      setIsGeneratingScript(false);
    }
  };

  const handleSaveAsTemplate = () => {
    const currentSettings = {
      content_type: contentType,
      industry: selectedIndustry,
      platforms: selectedPlatforms,
      archetype: selectedArchetype,
      video_style: selectedStyle,
      music_style: selectedMusic,
      aspect_ratio: selectedRatio,
      video_topic: videoTopic,
      keywords: keywords,
      target_audience: targetAudience,
      video_duration: videoDuration,
      selected_model: selectedModel,
      generated_script: generatedScript,
      settings
    };
    setShowSaveTemplateDialog(true);
  };

  const handleApplyTemplate = async (template) => {
    setContentType(template.content_type);
    setSelectedIndustry(template.industry);
    setSelectedPlatforms(template.platforms || []);
    setSelectedArchetype(template.archetype);
    setSelectedStyle(template.video_style);
    setSelectedMusic(template.music_style);
    setSelectedRatio(template.aspect_ratio);
    setVideoTopic(template.video_topic || '');
    setKeywords(template.keywords || '');
    setTargetAudience(template.target_audience || '');
    setVideoDuration(template.video_duration || '15');
    setSelectedModel(template.selected_model || 'veo3_fast');
    setGeneratedScript(template.generated_script || null);
    setSettings(template.settings || settings);
    
    // Load linked brand kit if exists
    if (template.settings?.linked_brand_kit_id) {
      try {
        const brandKits = await base44.entities.BrandKit.list();
        const linkedKit = brandKits.find(k => k.id === template.settings.linked_brand_kit_id);
        if (linkedKit) {
          setSelectedBrandKit(linkedKit);
          toast.success(`Template loaded with "${linkedKit.name}" brand kit!`);
        }
      } catch (error) {
        console.error('Failed to load brand kit:', error);
      }
    }
    
    setShowTemplates(false);
    toast.success(`Template "${template.name}" applied!`);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  
  const handleApplyImprovements = async () => {
    if (!scriptAnalysis?.top_improvements) {
      toast.error('No improvements available');
      return;
    }

    setIsApplyingImprovements(true);
    const loadingToast = toast.loading('Applying improvements to script...');

    try {
      // Apply improvements to the script
      const improvements = scriptAnalysis.top_improvements
        .map(imp => `${imp.issue}: ${imp.improved}`)
        .join('\n');

      const response = await base44.integrations.Core.InvokeLLM({
        prompt: `Given this video script:\n\n${generatedScript}\n\nApply these improvements:\n${improvements}\n\nReturn the improved script, maintaining the same structure but incorporating the improvements.`,
        response_json_schema: null
      });

      if (response) {
        setGeneratedScript(response);
        toast.dismiss(loadingToast);
        toast.success('Improvements applied! Ready to generate video.');
      }
    } catch (error) {
      toast.dismiss(loadingToast);
      toast.error('Failed to apply improvements: ' + error.message);
    } finally {
      setIsApplyingImprovements(false);
    }
  };

  const handleProceedToGeneration = async () => {
    setIsProceedingToGeneration(true);
    const loadingToast = toast.loading('Starting video generation...');

    try {
      const response = await base44.functions.invoke('generateVeoVideo', {
        prompt: generatedScript || videoTopic,
        model: selectedModel,
        duration: parseInt(videoDuration),
        aspectRatio: selectedRatio,
        industry: selectedIndustry,
        style: selectedStyle
      });

      toast.dismiss(loadingToast);
      
      if (response.data?.success) {
        toast.success('Video queued for generation! Check results in Generated Videos.');
        addToQueue({
          id: response.data.task_id || Date.now().toString(),
          prompt: generatedScript || videoTopic,
          status: 'processing',
          model: selectedModel,
          duration: videoDuration
        });
        setShowAnalysisMode(false);
        setScriptAnalysis(null);
      }
    } catch (error) {
      toast.dismiss(loadingToast);
      toast.error('Failed to start video generation: ' + error.message);
    } finally {
      setIsProceedingToGeneration(false);
    }
  };

  const currentIndustryConfig = INDUSTRY_CONFIGS[selectedIndustry];
  const currentArchetype = BRAND_ARCHETYPES[selectedArchetype];

  return (
    <>
      <SEO 
        title="Video Generator - AI Video Creation | Morph Content Studio"
        description="Create professional AI-powered videos for social media. Generate UGC ads, product showcases, and explainer videos optimized for TikTok, Instagram Reels, YouTube Shorts, and more."
        keywords="AI video generator, UGC video creation, social media videos, TikTok videos, Instagram Reels, video automation, product videos"
      />
      
      <div className="flex flex-col min-h-screen bg-slate-50 text-slate-900 font-sans">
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
          <div className="flex items-center gap-3">
            <button
              onClick={() => setShowTemplates(!showTemplates)}
              className="flex items-center gap-2 px-4 py-2 bg-slate-100 hover:bg-slate-200 rounded-xl text-sm font-bold transition-all"
            >
              <FileText size={16} />
              My Templates
            </button>
            <button
              onClick={handleSaveAsTemplate}
              className="flex items-center gap-2 px-4 py-2 bg-pink-100 hover:bg-pink-200 text-pink-700 rounded-xl text-sm font-bold transition-all"
            >
              <Save size={16} />
              Save as Template
            </button>
          </div>
        </header>

        <main className="flex flex-1 overflow-hidden">
          {/* Left Panel */}
          <aside className="w-[40%] border-r border-slate-200 bg-white overflow-y-auto custom-scrollbar flex flex-col">
            <div className="p-6 space-y-8">
              {/* AI Concept Generator */}
              <VideoConceptGenerator
                industry={selectedIndustry}
                contentType={contentType}
                onUseConcept={handleUseConcept}
              />

              {/* Selected Idea Preview */}
              {selectedIdea && (
                <div className="bg-gradient-to-br from-pink-50 to-rose-50 border border-pink-200 rounded-2xl p-4">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <Zap size={16} className="text-pink-600" />
                      <p className="text-sm font-bold text-slate-900">Using: {selectedIdea.topic}</p>
                    </div>
                    <button
                      onClick={() => setSelectedIdea(null)}
                      className="text-slate-400 hover:text-slate-600"
                    >
                      <X size={16} />
                    </button>
                  </div>
                  <p className="text-xs text-slate-600 mb-2">"{selectedIdea.hook}"</p>
                  <div className="flex flex-wrap gap-1">
                    {selectedIdea.visual_concepts?.slice(0, 3).map((concept, i) => (
                      <span key={i} className="px-2 py-0.5 bg-white/60 text-pink-700 rounded-full text-[10px] font-semibold">
                        {concept}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* 1. Content Type */}
              <section className="space-y-3">
                <label className="text-sm font-bold text-slate-700 uppercase tracking-tight flex items-center gap-2">
                  <Layout size={16} className="text-pink-600" /> 1. Content Type
                </label>
                <div className="relative">
                  <select 
                    value={contentType} 
                    onChange={e => setContentType(e.target.value)} 
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 appearance-none focus:outline-none focus:ring-2 focus:ring-pink-500/20 focus:border-pink-500 transition-all text-slate-700 font-medium"
                  >
                    <option value="text_to_reel">📝 Text to Reel Video</option>
                    <option value="image_to_ugc">🎭 Image To UGC Ad Video</option>
                    <option value="image_to_360">🔄 Image To 360° Product Video</option>
                    <option value="image_to_vfx">✨ Image To VFX Ad Video</option>
                    <option value="explainer">🎓 Explainer Video</option>
                    <option value="testimonial">🗣️ Customer Testimonial</option>
                  </select>
                  <ChevronRight size={18} className="rotate-90 absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400" />
                </div>
              </section>

              {/* 2. Platform Selection */}
              <section className="space-y-3">
                <label className="text-sm font-bold text-slate-700 uppercase tracking-tight flex items-center gap-2">
                  <Smartphone size={16} className="text-pink-600" /> 2. Platforms
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {['instagram_reels', 'tiktok', 'youtube_shorts', 'facebook_reels', 'linkedin'].map(platform => (
                    <button 
                      key={platform}
                      onClick={() => togglePlatform(platform)}
                      className={`flex items-center gap-3 px-4 py-2.5 rounded-xl border text-sm font-medium transition-all ${
                        selectedPlatforms.includes(platform)
                          ? 'bg-pink-50 border-pink-200 text-pink-700 ring-1 ring-pink-200'
                          : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300 hover:bg-slate-50'
                      }`}
                    >
                      <div className={`w-5 h-5 rounded flex items-center justify-center ${
                        selectedPlatforms.includes(platform) ? 'bg-pink-500 text-white' : 'bg-slate-100 text-slate-400'
                      }`}>
                        {selectedPlatforms.includes(platform) && <Check size={12} strokeWidth={3} />}
                      </div>
                      {platform.replace('_', ' ').charAt(0).toUpperCase() + platform.replace('_', ' ').slice(1)}
                    </button>
                  ))}
                </div>
              </section>

              {/* 3. Industry */}
              <section className="space-y-3">
                <label className="text-sm font-bold text-slate-700 uppercase tracking-tight flex items-center gap-2">
                  <Layout size={16} className="text-pink-600" /> 3. Industry
                </label>
                <div className="relative">
                  <select 
                    value={selectedIndustry}
                    onChange={e => setSelectedIndustry(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 appearance-none focus:outline-none focus:ring-2 focus:ring-pink-500/20 focus:border-pink-500 transition-all text-slate-700 font-medium"
                  >
                    <option value="medical_dental">🏥 Medical/Dental</option>
                    <option value="home_services">🔧 Home Services</option>
                    <option value="real_estate">🏠 Real Estate</option>
                    <option value="restaurants">🍔 Restaurants</option>
                    <option value="retail">🛍️ Retail</option>
                    <option value="financial_services">💰 Financial Services</option>
                    <option value="business_law">⚖️ Business & Law</option>
                    <option value="health_wellness">🧘 Health & Wellness</option>
                    <option value="automation_ai">🤖 Automation & AI</option>
                    <option value="chiropractic">💆 Chiropractic</option>
                    <option value="long_term_care">🏥 Long-Term Care</option>
                    <option value="regenerative_medicine">🧬 Regenerative Medicine</option>
                  </select>
                  <ChevronRight size={18} className="rotate-90 absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400" />
                </div>
              </section>

              {/* 4. Brand Kit */}
              <section>
                <BrandKitManager
                  selectedBrandKit={selectedBrandKit}
                  onSelectBrandKit={setSelectedBrandKit}
                />
                </section>

                {/* 5. AI Model Selection */}
                <section>
                  <ModelSelector
                    selectedModel={selectedModel}
                    onSelectModel={setSelectedModel}
                  />
                </section>

                {/* 5b. Video Duration */}
                <section className="space-y-3">
                  <label className="text-sm font-bold text-slate-700 uppercase tracking-tight flex items-center gap-2">
                    <Clock size={16} className="text-pink-600" /> Video Duration
                  </label>

                  <div className="space-y-2">
                    <div className="grid grid-cols-2 gap-2">
                      {(MODEL_DURATIONS[selectedModel] || ['15']).map(duration => (
                        <button
                          key={duration}
                          onClick={() => setVideoDuration(duration)}
                          className={`px-4 py-2.5 rounded-xl border text-sm font-bold transition-all ${
                            videoDuration === duration
                              ? 'bg-pink-50 border-pink-500 text-pink-700 ring-2 ring-pink-200'
                              : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300 hover:bg-slate-50'
                          }`}
                        >
                          {DURATION_LABELS[duration]}
                        </button>
                      ))}
                    </div>

                    <div className="flex items-start gap-2 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                      <Info size={14} className="text-blue-600 mt-0.5 flex-shrink-0" />
                      <p className="text-xs text-blue-700 leading-relaxed">
                        {getModelDurationHint(selectedModel)}
                      </p>
                    </div>
                  </div>
                </section>

                {/* 6. Video Script & Details */}
                <section className="space-y-3">
                  <label className="text-sm font-bold text-slate-700 uppercase tracking-tight flex items-center gap-2">
                    <FileText size={16} className="text-pink-600" /> 6. Video Script & Details
                  </label>

                  <div className="space-y-3">
                    <div>
                      <label className="text-xs font-bold text-slate-600 ml-1 mb-1.5 block">Video Topic *</label>
                      <textarea
                        value={videoTopic}
                        onChange={(e) => setVideoTopic(e.target.value)}
                        placeholder="E.g., Introducing our new AI-powered productivity tool that saves hours..."
                        rows={3}
                        className="w-full bg-white border border-slate-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-pink-500/20 focus:border-pink-500 outline-none transition-all resize-none"
                      />
                    </div>

                    <div>
                      <label className="text-xs font-bold text-slate-600 ml-1 mb-1.5 block">Keywords (comma-separated)</label>
                      <input
                        type="text"
                        value={keywords}
                        onChange={(e) => setKeywords(e.target.value)}
                        placeholder="E.g., AI, automation, productivity, efficiency"
                        className="w-full bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:ring-2 focus:ring-pink-500/20 focus:border-pink-500 outline-none transition-all"
                      />
                    </div>

                    <div>
                      <label className="text-xs font-bold text-slate-600 ml-1 mb-1.5 block">Target Audience</label>
                      <input
                        type="text"
                        value={targetAudience}
                        onChange={(e) => setTargetAudience(e.target.value)}
                        placeholder="E.g., Business professionals aged 25-45"
                        className="w-full bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:ring-2 focus:ring-pink-500/20 focus:border-pink-500 outline-none transition-all"
                      />
                    </div>

                    <button
                      onClick={handleGenerateScript}
                      disabled={isGeneratingScript || !videoTopic.trim()}
                      className={`w-full py-3 rounded-xl flex items-center justify-center gap-2 font-bold text-sm transition-all ${
                        isGeneratingScript || !videoTopic.trim()
                          ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                          : 'bg-gradient-to-r from-purple-600 to-pink-600 text-white hover:shadow-lg'
                      }`}
                    >
                      {isGeneratingScript ? (
                        <>
                          <RefreshCw size={16} className="animate-spin" />
                          Generating Script...
                        </>
                      ) : (
                        <>
                          <Sparkles size={16} />
                          Generate AI Script
                        </>
                      )}
                    </button>
                  </div>
                </section>

                {/* 7. Input Content */}
                <section className="space-y-3">
                  <label className="text-sm font-bold text-slate-700 uppercase tracking-tight flex items-center gap-2">
                    <CloudUpload size={16} className="text-pink-600" /> 7. Input Content (Optional)
                  </label>
                  <div className="border-2 border-dashed border-slate-200 rounded-2xl p-8 flex flex-col items-center justify-center gap-3 bg-slate-50 hover:bg-slate-100 hover:border-pink-300 transition-all cursor-pointer group">
                    <div className="w-12 h-12 rounded-full bg-white shadow-sm flex items-center justify-center text-slate-400 group-hover:text-pink-500 transition-colors">
                      <Plus size={24} />
                    </div>
                    <div className="text-center">
                      <p className="text-sm font-semibold text-slate-700">Click to upload or drag product image</p>
                      <p className="text-xs text-slate-400 mt-1">Supports PNG, JPG up to 10MB</p>
                    </div>
                  </div>
                </section>

              {/* 8. Style Settings */}
              <section className="space-y-6">
                <label className="text-sm font-bold text-slate-700 uppercase tracking-tight flex items-center gap-2">
                  <Palette size={16} className="text-pink-600" /> 8. Style Settings
                </label>
                
                {/* Video Style */}
                <div className="space-y-2">
                  <label className="text-[11px] font-bold text-slate-400 uppercase ml-1">Video Style</label>
                  <div className="grid grid-cols-2 gap-3">
                    {VIDEO_STYLES.slice(0, 4).map(style => (
                      <button 
                        key={style.id}
                        onClick={() => setSelectedStyle(style.id)}
                        className={`group relative overflow-hidden rounded-xl border-2 transition-all text-left ${
                          selectedStyle === style.id 
                            ? 'border-pink-500 ring-4 ring-pink-100 shadow-md' 
                            : 'border-slate-100 hover:border-slate-200'
                        }`}
                      >
                        <img src={style.thumbnail} alt={style.name} className="w-full h-24 object-cover" />
                        <div className="p-2 bg-white">
                          <p className="text-[11px] font-bold truncate">{style.name}</p>
                        </div>
                        {selectedStyle === style.id && (
                          <div className="absolute top-2 right-2 bg-pink-500 text-white p-1 rounded-full">
                            <Check size={10} strokeWidth={4} />
                          </div>
                        )}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Background Music */}
                <div className="space-y-2">
                  <label className="text-[11px] font-bold text-slate-400 uppercase ml-1">Background Music</label>
                  <div className="relative">
                    <select 
                      value={selectedMusic}
                      onChange={e => setSelectedMusic(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 appearance-none focus:outline-none focus:ring-2 focus:ring-pink-500/20 focus:border-pink-500 transition-all text-slate-700 font-medium"
                    >
                      {BACKGROUND_MUSIC_OPTIONS.map(music => (
                        <option key={music.id} value={music.id}>{music.name}</option>
                      ))}
                    </select>
                    <div className="absolute right-12 top-1/2 -translate-y-1/2 text-pink-500 cursor-pointer hover:bg-pink-100 p-1.5 rounded-full transition-colors">
                      <Play size={16} />
                    </div>
                  </div>
                </div>

                {/* Aspect Ratio */}
                <div className="space-y-2">
                  <label className="text-[11px] font-bold text-slate-400 uppercase ml-1">Aspect Ratio</label>
                  <div className="grid grid-cols-2 gap-2">
                    {ASPECT_RATIOS.map(ratio => {
                      const recommended = ratio.id === getRecommendedAspectRatio(selectedPlatforms);
                      return (
                        <button 
                          key={ratio.id}
                          onClick={() => setSelectedRatio(ratio.id)}
                          className={`flex items-center justify-between p-3 rounded-xl border transition-all ${
                            selectedRatio === ratio.id
                              ? 'bg-pink-50 border-pink-500 text-pink-700 ring-1 ring-pink-500'
                              : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300'
                          }`}
                        >
                          <div className="flex items-center gap-2">
                            {ratio.icon}
                            <span className="text-xs font-bold">{ratio.name} ({ratio.ratio})</span>
                          </div>
                          {recommended && (
                            <div className="bg-pink-500 text-[8px] text-white px-1.5 py-0.5 rounded font-bold uppercase">Rec</div>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </section>

              {/* 9. Advanced Settings */}
              <section className="space-y-3 pb-10">
                <label className="text-sm font-bold text-slate-700 uppercase tracking-tight flex items-center gap-2">
                  <Settings size={16} className="text-pink-600" /> 9. Advanced Settings
                </label>
                
                <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200">
                  <div className="flex p-1 bg-slate-200 rounded-xl mb-4">
                    <button 
                      onClick={() => setActiveTab('general')}
                      className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition-all ${
                        activeTab === 'general' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'
                      }`}
                    >
                      General
                    </button>
                    <button 
                      onClick={() => setActiveTab('advanced')}
                      className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition-all ${
                        activeTab === 'advanced' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'
                      }`}
                    >
                      Advanced
                    </button>
                  </div>

                  <AnimatePresence mode="wait">
                    {activeTab === 'general' ? (
                      <motion.div 
                        key="general"
                        initial={{ opacity: 0, y: 5 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -5 }}
                        className="space-y-4"
                      >
                        {contentType === 'image_to_ugc' && (
                          <div className="space-y-3">
                            <div className="space-y-1.5">
                              <label className="text-xs font-bold text-slate-600 ml-1">Character Description</label>
                              <textarea 
                                value={settings.characterDescription}
                                onChange={e => setSettings({ ...settings, characterDescription: e.target.value })}
                                placeholder="Friendly young adult, casual outfit, energetic delivery style..."
                                rows={3}
                                className="w-full bg-white border border-slate-200 rounded-xl p-3 text-xs focus:ring-2 focus:ring-pink-500/20 focus:border-pink-500 outline-none transition-all resize-none"
                              />
                            </div>
                            <div className="space-y-1.5">
                              <label className="text-xs font-bold text-slate-600 ml-1">Location / Background</label>
                              <textarea 
                                value={settings.locationBackground}
                                onChange={e => setSettings({ ...settings, locationBackground: e.target.value })}
                                placeholder="Minimal desk setup, soft lighting, clean background..."
                                rows={3}
                                className="w-full bg-white border border-slate-200 rounded-xl p-3 text-xs focus:ring-2 focus:ring-pink-500/20 focus:border-pink-500 outline-none transition-all resize-none"
                              />
                            </div>
                          </div>
                        )}
                        <div className="space-y-1.5">
                          <label className="text-xs font-bold text-slate-600 ml-1">No. of Scenes</label>
                          <select 
                            value={settings.numberOfScenes}
                            onChange={e => setSettings({ ...settings, numberOfScenes: e.target.value })}
                            className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs"
                          >
                            <option value="auto">Auto-Generated</option>
                            <option value={1}>1 Scene</option>
                            <option value={2}>2 Scenes</option>
                            <option value={3}>3 Scenes</option>
                            <option value={4}>4+ Scenes</option>
                          </select>
                        </div>
                      </motion.div>
                    ) : (
                      <motion.div 
                        key="advanced"
                        initial={{ opacity: 0, y: 5 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -5 }}
                        className="space-y-4"
                      >
                        <div className="grid grid-cols-2 gap-3">
                          <div className="space-y-1.5">
                            <label className="text-xs font-bold text-slate-600 ml-1">Voiceover</label>
                            <select 
                              className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-[11px]"
                              value={settings.voiceoverStyle}
                              onChange={e => setSettings({ ...settings, voiceoverStyle: e.target.value })}
                            >
                              <option value="professional">Professional</option>
                              <option value="enthusiastic">Enthusiastic</option>
                              <option value="calm">Calm</option>
                            </select>
                          </div>
                          <div className="space-y-1.5">
                            <label className="text-xs font-bold text-slate-600 ml-1">Pace</label>
                            <select 
                              className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-[11px]"
                              value={settings.speakingPace}
                              onChange={e => setSettings({ ...settings, speakingPace: e.target.value })}
                            >
                              <option value="slow">Slow</option>
                              <option value="moderate">Moderate</option>
                              <option value="fast">Fast</option>
                            </select>
                          </div>
                        </div>
                        <div className="space-y-1.5">
                          <label className="text-xs font-bold text-slate-600 ml-1">Resolution</label>
                          <div className="flex gap-2">
                            {['720p', '1080p', '4k'].map(res => (
                              <button 
                                key={res}
                                onClick={() => setSettings({ ...settings, resolution: res })}
                                className={`flex-1 py-1.5 text-[10px] font-bold rounded-lg border transition-all ${
                                  settings.resolution === res
                                    ? 'bg-pink-500 text-white border-pink-500'
                                    : 'bg-white text-slate-500 border-slate-200 hover:border-slate-300'
                                }`}
                              >
                                {res}
                              </button>
                            ))}
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </section>
            </div>

            {/* Generate Button */}
            <div className="mt-auto p-6 bg-white border-t border-slate-200 shadow-[0_-10px_20px_-10px_rgba(0,0,0,0.05)] sticky bottom-0">
              <button 
                onClick={handleGenerate}
                disabled={isGenerating}
                className={`w-full py-4 rounded-2xl flex items-center justify-center gap-3 font-bold text-white shadow-lg transition-all active:scale-[0.98] ${
                  isGenerating 
                    ? 'bg-slate-400 cursor-not-allowed' 
                    : 'bg-gradient-to-r from-pink-600 to-rose-500 hover:shadow-pink-200 hover:-translate-y-0.5'
                }`}
              >
                {isGenerating ? (
                  <>
                    <RefreshCw className="animate-spin" size={20} />
                    <span>Processing Content...</span>
                  </>
                ) : (
                  <>
                    <Sparkles size={20} />
                    <span>GENERATE VIDEO</span>
                  </>
                )}
              </button>
            </div>
          </aside>

          {/* Right Panel */}
          <section className="flex-1 bg-slate-50 overflow-y-auto p-8 flex flex-col gap-8 custom-scrollbar">
            {/* Templates Section */}
            {showTemplates && (
              <EnhancedTemplateSelector 
                onSelectTemplate={handleApplyTemplate}
                onClose={() => setShowTemplates(false)}
              />
            )}

            {/* Video Style Transfer */}
            <VideoStyleTransferPanel
              videoUrl={null}
              videoId={null}
              onTransferComplete={(result) => {
                toast.success('Style transfer started! Check Generated Videos section.');
              }}
            />

            {/* Generated Videos */}
            <div className="space-y-4">
              <h3 className="text-sm font-bold text-slate-800 uppercase flex items-center gap-2">
                <Video size={18} className="text-pink-600" />
                Your Generated Videos
              </h3>
              <GeneratedVideosList />
            </div>

            {/* Content Ideas Generator */}
            <ContentIdeasGenerator
              industry={selectedIndustry}
              platforms={selectedPlatforms}
              onUseIdea={handleUseIdea}
            />

            {/* Generated Script Display */}
            {generatedFullScript && (
              <div className="space-y-4">
                <h3 className="text-sm font-bold text-slate-800 uppercase flex items-center gap-2">
                  <FileText size={18} className="text-pink-600" /> Generated Script
                </h3>
                <ScriptDisplay script={generatedFullScript} />
              </div>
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
                ) : scriptAnalysis ? (
                  <>
                    <ScriptAnalysis analysis={scriptAnalysis} />
                    
                    {/* Action Buttons */}
                    {showAnalysisMode && (
                      <div className="bg-gradient-to-br from-pink-50 to-purple-50 rounded-2xl p-6 border-2 border-pink-200 space-y-4">
                        <div className="flex items-center gap-2 mb-2">
                          <Sparkles size={18} className="text-pink-600" />
                          <h4 className="text-base font-bold text-slate-900">Next Steps</h4>
                        </div>
                        <p className="text-sm text-slate-600 mb-4">
                          Your script has been analyzed. You can apply the suggested improvements or proceed with video generation now.
                        </p>
                        <div className="grid grid-cols-2 gap-3">
                          <button
                            onClick={handleApplyImprovements}
                            disabled={isApplyingImprovements || !scriptAnalysis.top_improvements}
                            className="flex items-center justify-center gap-2 px-4 py-3 bg-white border-2 border-purple-300 text-purple-700 rounded-xl font-bold text-sm hover:bg-purple-50 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            {isApplyingImprovements ? (
                              <>
                                <RefreshCw size={16} className="animate-spin" />
                                Applying...
                              </>
                            ) : (
                              <>
                                <Zap size={16} />
                                Apply Improvements
                              </>
                            )}
                          </button>
                          <button
                            onClick={handleProceedToGeneration}
                            disabled={isProceedingToGeneration}
                            className="flex items-center justify-center gap-2 px-4 py-3 bg-gradient-to-r from-pink-600 to-rose-500 text-white rounded-xl font-bold text-sm hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            {isProceedingToGeneration ? (
                              <>
                                <RefreshCw size={16} className="animate-spin" />
                                Processing...
                              </>
                            ) : (
                              <>
                                <Play size={16} />
                                Generate Video Now
                              </>
                            )}
                          </button>
                        </div>
                        <p className="text-xs text-slate-500 text-center">
                          💡 Tip: Applying improvements typically increases engagement by 20-30%
                        </p>
                      </div>
                    )}
                  </>
                ) : (
                  <div className="bg-white rounded-2xl p-8 border border-slate-200 text-center">
                    <TrendingUp size={48} className="text-slate-300 mx-auto mb-3" />
                    <p className="text-sm text-slate-600 font-semibold">No analysis available</p>
                    <p className="text-xs text-slate-500 mt-1">Generate a script first to see analysis</p>
                  </div>
                )}
              </div>
            )}

            {/* Smart Recommendations */}
            {showRecommendations && (
              <motion.div 
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-gradient-to-br from-slate-900 to-slate-800 rounded-3xl p-6 text-white relative overflow-hidden shadow-2xl"
              >
                <div className="absolute -right-12 -top-12 w-48 h-48 bg-pink-500/20 rounded-full blur-3xl"></div>
                <div className="absolute -left-12 -bottom-12 w-48 h-48 bg-rose-500/20 rounded-full blur-3xl"></div>
                
                <div className="relative z-10 flex items-start gap-4">
                  <div className="w-12 h-12 bg-white/10 backdrop-blur-md rounded-2xl flex items-center justify-center text-pink-400 flex-shrink-0">
                    <Zap size={24} />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="text-lg font-bold">AI Recommendations for Your Content</h3>
                      <button 
                        onClick={() => setShowRecommendations(false)}
                        className="text-white/40 hover:text-white transition-colors"
                      >
                        <X size={20} />
                      </button>
                    </div>
                    <div className="grid grid-cols-3 gap-6 my-4">
                      <div className="space-y-1">
                        <p className="text-white/60 text-[10px] uppercase font-bold tracking-wider">Brand Personality</p>
                        <p className="text-sm font-semibold">{currentArchetype?.name || 'Everyman'}</p>
                      </div>
                      <div className="space-y-1">
                        <p className="text-white/60 text-[10px] uppercase font-bold tracking-wider">Music Style</p>
                        <p className="text-sm font-semibold">{BACKGROUND_MUSIC_OPTIONS.find(m => m.id === currentIndustryConfig?.recommendedMusicStyle[0])?.name || 'Upbeat'}</p>
                      </div>
                      <div className="space-y-1">
                        <p className="text-white/60 text-[10px] uppercase font-bold tracking-wider">Visual Style</p>
                        <p className="text-sm font-semibold capitalize">{currentIndustryConfig?.visualStyle.replace('_', ' ') || 'Modern'}</p>
                      </div>
                    </div>
                    <p className="text-sm text-white/70 leading-relaxed max-w-2xl mb-5">
                      {currentIndustryConfig ? 
                        `${currentArchetype?.name} archetype for ${currentIndustryConfig.name} creates ${currentArchetype?.description}. ${currentIndustryConfig.visualStyle.replace('_', ' ')} visuals with ${currentIndustryConfig.recommendedPacing} pacing optimized for your platforms.`
                        : 'AI-optimized settings for your industry and platforms.'
                      }
                    </p>
                    <button 
                      onClick={handleApplyRecommendation}
                      className="bg-white text-slate-900 hover:bg-slate-100 px-6 py-2.5 rounded-xl font-bold text-sm transition-all flex items-center gap-2"
                    >
                      <Sparkles size={16} className="text-pink-600" />
                      Apply All Recommendations
                    </button>
                  </div>
                </div>
              </motion.div>
            )}

            <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
              {/* Video Preview */}
              <div className="space-y-4">
                <div className="flex items-center justify-between px-2">
                  <h3 className="text-sm font-bold text-slate-800 uppercase tracking-tight flex items-center gap-2">
                    <Eye size={18} className="text-pink-600" /> Video Preview
                  </h3>
                  <div className="px-2 py-1 bg-slate-200 rounded text-[10px] font-bold text-slate-600 uppercase">
                    Platform Mockup
                  </div>
                </div>
                
                <div className={`bg-slate-900 rounded-[2.5rem] max-h-[600px] w-full mx-auto relative overflow-hidden shadow-2xl border-8 border-slate-800 flex items-center justify-center ${
                  selectedRatio === 'portrait' ? 'aspect-[9/16]' : 
                  selectedRatio === 'landscape' ? 'aspect-[16/9]' : 
                  selectedRatio === 'square' ? 'aspect-square' : 
                  selectedRatio === 'classic' ? 'aspect-[3/4]' : 
                  selectedRatio === 'twitter' ? 'aspect-[4/3]' : 'aspect-[9/16]'
                }`}>
                  <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-black/60"></div>
                  <img 
                    src="https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=80" 
                    alt="Preview" 
                    className={`w-full h-full object-cover transition-all duration-700 ${previewPlaying ? 'scale-110' : 'scale-100'}`}
                  />
                  
                  <div className="absolute inset-0 p-6 flex flex-col justify-end text-white">
                    <div className="flex items-center gap-3 mb-4">
                      <div className="w-10 h-10 rounded-full border-2 border-white overflow-hidden">
                        <img src="https://api.dicebear.com/7.x/shapes/svg?seed=Brand" alt="Logo" />
                      </div>
                      <div>
                        <p className="text-sm font-bold">Your Brand Studio</p>
                        <p className="text-xs text-white/80">Retail Product Showcase</p>
                      </div>
                    </div>
                    <div className="space-y-2 mb-8">
                      <div className="h-1 bg-white/30 rounded-full overflow-hidden">
                        <div className={`h-full bg-pink-500 transition-all duration-[30s] ease-linear ${previewPlaying ? 'w-full' : 'w-0'}`}></div>
                      </div>
                      <p className="text-xs font-medium text-white/80">Wait for it... the ultimate sneaker reveal is here! 🔥 #FreshKicks</p>
                    </div>
                  </div>

                  <button 
                    onClick={() => setPreviewPlaying(!previewPlaying)}
                    className="absolute z-20 w-16 h-16 bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center text-white border border-white/40 hover:scale-110 transition-transform active:scale-95"
                  >
                    {previewPlaying ? <Pause size={32} fill="currentColor" /> : <Play size={32} className="ml-1" fill="currentColor" />}
                  </button>
                </div>
              </div>

              {/* Specifications */}
              <div className="space-y-6">
                <section className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm">
                  <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4 flex items-center justify-between">
                    <span>Video Specifications</span>
                    <Info size={14} className="text-slate-300" />
                  </h4>
                  <div className="grid grid-cols-2 gap-y-4">
                    <div className="space-y-1">
                      <p className="text-[10px] text-slate-400 font-bold uppercase">Duration</p>
                      <p className="text-sm font-semibold text-slate-800">{DURATION_LABELS[videoDuration]}</p>
                    </div>
                    <div className="space-y-1">
                      <p className="text-[10px] text-slate-400 font-bold uppercase">Resolution</p>
                      <p className="text-sm font-semibold text-slate-800">{settings.resolution}</p>
                    </div>
                    <div className="space-y-1">
                      <p className="text-[10px] text-slate-400 font-bold uppercase">Format</p>
                      <p className="text-sm font-semibold text-slate-800">
                        {ASPECT_RATIOS.find(r => r.id === selectedRatio)?.ratio || '9:16'} ({ASPECT_RATIOS.find(r => r.id === selectedRatio)?.name || 'Portrait'})
                      </p>
                    </div>
                    <div className="space-y-1">
                      <p className="text-[10px] text-slate-400 font-bold uppercase">Est. Size</p>
                      <p className="text-sm font-semibold text-slate-800">~18.4 MB</p>
                    </div>
                    <div className="space-y-1">
                      <p className="text-[10px] text-slate-400 font-bold uppercase">Music</p>
                      <p className="text-sm font-semibold text-slate-800">{BACKGROUND_MUSIC_OPTIONS.find(m => m.id === selectedMusic)?.name}</p>
                    </div>
                    <div className="space-y-1">
                      <p className="text-[10px] text-slate-400 font-bold uppercase">Style</p>
                      <p className="text-sm font-semibold text-slate-800">{VIDEO_STYLES.find(s => s.id === selectedStyle)?.name}</p>
                    </div>
                  </div>
                </section>

                <section className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm">
                  <div className="flex items-center justify-between mb-4">
                    <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest">Generated Script</h4>
                    <button 
                      onClick={handleGenerateScript}
                      disabled={!videoTopic.trim() || isGeneratingScript}
                      className="text-[10px] font-bold text-pink-600 flex items-center gap-1 hover:underline disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <RefreshCw size={10} className={isGeneratingScript ? 'animate-spin' : ''} /> 
                      {isGeneratingScript ? 'Generating...' : 'Regenerate'}
                    </button>
                  </div>
                  <div className="space-y-4 max-h-[200px] overflow-y-auto pr-2 custom-scrollbar">
                    {generatedFullScript?.scenes && generatedFullScript.scenes.length > 0 ? (
                      generatedFullScript.scenes.map((scene, i) => (
                        <div key={i} className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                          <p className="text-[10px] font-bold text-pink-600 mb-1">
                            {scene.timing || `Scene ${i + 1}`}
                          </p>
                          <p className="text-xs leading-relaxed text-slate-600 font-medium">
                            {scene.description || scene.dialogue || scene.visual || 'No description'}
                          </p>
                        </div>
                      ))
                    ) : generatedScript ? (
                      <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                        <p className="text-xs leading-relaxed text-slate-600 font-medium whitespace-pre-wrap">
                          {generatedScript}
                        </p>
                      </div>
                    ) : (
                      <div className="p-8 text-center">
                        <FileText size={24} className="text-slate-300 mx-auto mb-2" />
                        <p className="text-xs text-slate-400">No script generated yet</p>
                        <p className="text-[10px] text-slate-400 mt-1">Enter a video topic and click Generate AI Script</p>
                      </div>
                    )}
                  </div>
                </section>

                <div className="grid grid-cols-2 gap-3">
                  <button className="flex-1 bg-slate-900 text-white py-3.5 rounded-2xl flex items-center justify-center gap-2 font-bold hover:bg-slate-800 transition-colors shadow-lg shadow-slate-200">
                    <Download size={18} />
                    Download MP4
                  </button>
                  <button className="flex-1 bg-white border border-slate-200 text-slate-700 py-3.5 rounded-2xl flex items-center justify-center gap-2 font-bold hover:bg-slate-50 transition-colors">
                    <FileText size={18} />
                    Script
                  </button>
                </div>
              </div>
            </div>
          </section>
        </main>

        <style>{`
          .custom-scrollbar::-webkit-scrollbar {
            width: 5px;
          }
          .custom-scrollbar::-webkit-scrollbar-track {
            background: transparent;
          }
          .custom-scrollbar::-webkit-scrollbar-thumb {
            background: #e2e8f0;
            border-radius: 10px;
          }
          .custom-scrollbar::-webkit-scrollbar-thumb:hover {
            background: #cbd5e1;
          }
        `}</style>

        <SaveTemplateDialog
          isOpen={showSaveTemplateDialog}
          onClose={() => setShowSaveTemplateDialog(false)}
          currentSettings={{
            content_type: contentType,
            industry: selectedIndustry,
            platforms: selectedPlatforms,
            archetype: selectedArchetype,
            video_style: selectedStyle,
            music_style: selectedMusic,
            aspect_ratio: selectedRatio,
            settings
          }}
        />
        
        {/* Video Queue Panel */}
        <VideoQueuePanel />
      </div>
    </>
  );
}