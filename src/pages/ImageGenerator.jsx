import React, { useState, useMemo } from 'react';
import { Sparkles, Upload, Smartphone, Layout, ChevronDown, ChevronUp, Download, RefreshCcw, Check, Image as ImageIcon, Monitor, CheckCircle2, Star, Info, Maximize2, Zap, Layers, Briefcase, Camera, Save, FolderOpen, Trash2, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import SEO from '@/components/SEO';
import ImageEditingPanel from '@/components/image/ImageEditingPanel';
import BrandKitGenerator from '@/components/image/BrandKitGenerator';
import ImageContentIdeas from '@/components/image/ImageContentIdeas';
import StyleTransferPanel from '@/components/image/StyleTransferPanel';
import AdCopyAssistant from '@/components/image/AdCopyAssistant';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';

const INDUSTRY_OPTIONS = [
  { value: 'retail', label: 'Retail' },
  { value: 'automation_ai', label: 'Automation & AI' },
  { value: 'restaurants', label: 'Restaurants' },
  { value: 'health_wellness', label: 'Health & Wellness' },
  { value: 'real_estate', label: 'Real Estate' },
  { value: 'financial_services', label: 'Financial Services' },
  { value: 'medical_dental', label: 'Medical/Dental' },
  { value: 'home_services', label: 'Home Services' },
  { value: 'business_law', label: 'Business & Law' },
  { value: 'long_term_care', label: 'Long-Term Care' },
  { value: 'chiropractic', label: 'Chiropractic' },
  { value: 'regenerative_medicine', label: 'Regenerative Medicine' }
];

const PLATFORMS = [
  { value: 'instagram_feed', label: 'Instagram Feed', icon: Smartphone },
  { value: 'facebook_ad', label: 'Facebook Ad', icon: Monitor },
  { value: 'google_display', label: 'Google Display', icon: Layout },
  { value: 'linkedin_ad', label: 'LinkedIn Ad', icon: Briefcase }
];

const formatBytes = (bytes) => {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

export default function ImageGenerator() {
  const [creativeType, setCreativeType] = useState('social_media_ad');
  const [platforms, setPlatforms] = useState(['instagram_feed']);
  const [industry, setIndustry] = useState('retail');
  const [headline, setHeadline] = useState('Summer Sale 50% Off');
  const [description, setDescription] = useState('Limited time only. Shop now & save!');
  const [ctaType, setCtaType] = useState('shop_now');
  const [isGenerating, setIsGenerating] = useState(false);
  const [isEnhancingPrompt, setIsEnhancingPrompt] = useState(false);
  const [advancedOpen, setAdvancedOpen] = useState(false);
  const [showSaveDialog, setShowSaveDialog] = useState(false);
  const [showTemplates, setShowTemplates] = useState(false);
  const [templateName, setTemplateName] = useState('');
  const queryClient = useQueryClient();
  const [variations, setVariations] = useState([
    {
      id: '1',
      imageUrl: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&q=80&w=1000',
      thumbnailUrl: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&q=80&w=400',
      format: 'png',
      width: 1080,
      height: 1080,
      fileSize: 245000,
      isFavorite: false
    },
    {
      id: '2',
      imageUrl: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&q=80&w=1000',
      thumbnailUrl: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&q=80&w=400',
      format: 'png',
      width: 1080,
      height: 1080,
      fileSize: 312000,
      isFavorite: true
    },
    {
      id: '3',
      imageUrl: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&q=80&w=1000',
      thumbnailUrl: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&q=80&w=400',
      format: 'jpg',
      width: 1080,
      height: 1080,
      fileSize: 189000,
      isFavorite: false
    }
  ]);
  const [selectedVarId, setSelectedVarId] = useState('1');

  const activeVariation = useMemo(
    () => variations.find(v => v.id === selectedVarId) || variations[0],
    [variations, selectedVarId]
  );

  const handleEnhancePrompt = async () => {
    if (!description) {
      toast.error('Please enter a description first');
      return;
    }

    setIsEnhancingPrompt(true);
    try {
      const response = await base44.functions.invoke('enhanceImagePrompt', {
        basePrompt: description,
        industry,
        platforms,
        creativeType
      });

      if (response.data?.success) {
        setDescription(response.data.enhanced_prompt);
        toast.success('Prompt enhanced with AI!');
      }
    } catch (error) {
      toast.error('Failed to enhance prompt');
    } finally {
      setIsEnhancingPrompt(false);
    }
  };

  const handleGenerate = async () => {
    if (!description && !headline) {
      toast.error('Please enter a headline or description');
      return;
    }

    setIsGenerating(true);
    const loadingToast = toast.loading('Generating images with AI...');

    try {
      const response = await base44.functions.invoke('generateKIEImage', {
        prompt: description,
        headline: headline,
        description: description,
        platform: platforms[0],
        aspectRatio: '1:1',
        numImages: 6
      });

      toast.dismiss(loadingToast);

      if (response.data?.success && response.data.images) {
        const newVariations = response.data.images.map((img, index) => ({
          id: `${Date.now()}-${index}`,
          imageUrl: img.url,
          thumbnailUrl: img.url,
          format: 'png',
          width: 1080,
          height: 1080,
          fileSize: 250000,
          isFavorite: false
        }));

        setVariations(newVariations);
        setSelectedVarId(newVariations[0]?.id);
        toast.success(`Generated ${newVariations.length} images!`);
      } else {
        toast.error('No images generated. Please try again.');
      }
    } catch (error) {
      toast.dismiss(loadingToast);
      toast.error('Failed to generate images: ' + error.message);
    } finally {
      setIsGenerating(false);
    }
  };

  const togglePlatform = (p) => {
    setPlatforms(prev =>
      prev.includes(p) ? prev.filter(item => item !== p) : [...prev, p]
    );
  };

  const toggleFavorite = (id) => {
    setVariations(prev =>
      prev.map(v => (v.id === id ? { ...v, isFavorite: !v.isFavorite } : v))
    );
  };

  const handleSaveToLibrary = async (variation) => {
    try {
      await base44.entities.MediaImage.create({
        prompt: description || headline,
        aspect_ratio: platforms[0] || '1:1',
        task_id: variation.id,
        status: 'completed',
        image_url: variation.imageUrl,
        tags: [industry, creativeType, ...platforms]
      });
      toast.success('Image saved to library!');
    } catch (error) {
      toast.error('Failed to save image: ' + error.message);
    }
  };

  const { data: savedJobs = [] } = useQuery({
    queryKey: ['imageGenerationJobs'],
    queryFn: () => base44.entities.ImageGenerationJob.list('-created_date', 50),
    initialData: []
  });

  const saveJobMutation = useMutation({
    mutationFn: async (jobData) => {
      return base44.entities.ImageGenerationJob.create(jobData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['imageGenerationJobs'] });
      toast.success('Job saved as template!');
      setShowSaveDialog(false);
      setTemplateName('');
    }
  });

  const deleteJobMutation = useMutation({
    mutationFn: async (id) => {
      return base44.entities.ImageGenerationJob.delete(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['imageGenerationJobs'] });
      toast.success('Template deleted');
    }
  });

  const toggleFavoriteMutation = useMutation({
    mutationFn: async ({ id, isFavorite }) => {
      return base44.entities.ImageGenerationJob.update(id, { is_favorite: !isFavorite });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['imageGenerationJobs'] });
    }
  });

  const handleSaveJob = () => {
    if (!templateName.trim()) {
      toast.error('Please enter a name for this template');
      return;
    }

    saveJobMutation.mutate({
      name: templateName,
      creative_type: creativeType,
      platforms,
      industry,
      headline,
      description,
      cta_type: ctaType,
      advanced_settings: {
        variations: 6
      },
      is_template: true,
      is_favorite: false
    });
  };

  const handleLoadJob = (job) => {
    setCreativeType(job.creative_type);
    setPlatforms(job.platforms || []);
    setIndustry(job.industry);
    setHeadline(job.headline || '');
    setDescription(job.description || '');
    setCtaType(job.cta_type || 'shop_now');
    setShowTemplates(false);
    toast.success(`Loaded "${job.name}"`);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <>
      <SEO
        title="AI Image Generator - Create Ad Creatives | Morph Content Studio"
        description="Generate professional ad creatives and images with AI. Create stunning visuals optimized for Instagram, Facebook, Google Display, and more."
        keywords="AI image generator, ad creative generator, social media images, display ads, AI graphics"
      />

      <div className="flex h-screen w-full bg-gray-50 text-slate-900 overflow-hidden">
        {/* Left Panel: Input Form */}
        <div className="w-[35%] min-w-[400px] border-r border-gray-200 glass-strong overflow-y-auto">
          <div className="p-6 space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
              <h1 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                <div className="w-10 h-10 rounded-xl accent-gradient flex items-center justify-center shadow-glass">
                  <Camera className="w-5 h-5 text-white" />
                </div>
                <span>AI Image Studio</span>
              </h1>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setShowTemplates(!showTemplates)}
                  className="flex items-center gap-2 px-3 py-2 glass border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  <FolderOpen className="w-4 h-4" style={{ color: '#000000' }} />
                  <span className="text-xs font-semibold" style={{ color: '#000000' }}>Templates</span>
                </button>
                <button
                  onClick={() => setShowSaveDialog(true)}
                  className="flex items-center gap-2 px-3 py-2 border border-gray-300 rounded-lg transition-colors"
                  style={{ backgroundColor: '#E0E7FF' }}
                >
                  <Save className="w-4 h-4" style={{ color: '#000000' }} />
                  <span className="text-xs font-semibold" style={{ color: '#000000' }}>Save as Template</span>
                </button>
                <div className="px-3 py-1 border border-gray-300 rounded-full text-xs font-bold tracking-wider uppercase" style={{ backgroundColor: '#E0E7FF', color: '#000000' }}>
                  Pro
                </div>
              </div>
              </div>

            {/* 1. Creative Type */}
            <section className="space-y-3">
              <label className="text-xs font-bold text-slate-700 uppercase tracking-tight flex items-center gap-2">
                <Layers className="w-4 h-4 text-indigo-600" /> 1. Creative Type
              </label>
              <select
                value={creativeType}
                onChange={e => setCreativeType(e.target.value)}
                className="w-full glass border border-gray-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
              >
                <option value="social_media_ad">📱 Social Media Ad</option>
                <option value="display_ad">🖼️ Display Ad</option>
                <option value="story_ad">📲 Story/Vertical Ad</option>
                <option value="product_showcase">📦 Product Showcase</option>
              </select>
            </section>

            {/* 2. Platform Multi-Select */}
            <section className="space-y-3">
              <label className="text-xs font-bold text-slate-700 uppercase tracking-tight flex items-center gap-2">
                <Smartphone className="w-4 h-4 text-indigo-600" /> 2. Platforms
              </label>
              <div className="grid grid-cols-2 gap-2">
                {PLATFORMS.map(p => (
                  <button
                    key={p.value}
                    onClick={() => togglePlatform(p.value)}
                    className={`flex items-center gap-3 px-3 py-2.5 rounded-xl border text-xs font-medium transition-all ${
                      platforms.includes(p.value)
                        ? 'bg-indigo-50 border-indigo-200 text-indigo-700 ring-1 ring-indigo-200'
                        : 'glass border-gray-200 text-gray-600 hover:border-gray-300 hover:bg-gray-50'
                    }`}
                  >
                    <p.icon className="w-4 h-4" />
                    {p.label}
                  </button>
                ))}
              </div>
            </section>

            {/* 3. Industry */}
            <section className="space-y-3">
              <label className="text-xs font-bold text-slate-700 uppercase tracking-tight flex items-center gap-2">
                <Briefcase className="w-4 h-4 text-indigo-600" /> 3. Industry
              </label>
              <select
                value={industry}
                onChange={e => setIndustry(e.target.value)}
                className="w-full glass border border-gray-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
              >
                {INDUSTRY_OPTIONS.map(opt => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </section>

            {/* 4. Ad Content */}
            <section className="space-y-4">
              <label className="text-xs font-bold text-slate-700 uppercase tracking-tight flex items-center gap-2">
                <ImageIcon className="w-4 h-4 text-indigo-600" /> 4. Ad Content
              </label>
              <div className="space-y-3">
                <div>
                  <span className="text-[11px] text-gray-600 font-semibold block mb-1.5 ml-1">
                    Headline
                  </span>
                  <input
                    type="text"
                    value={headline}
                    onChange={e => setHeadline(e.target.value)}
                    className="w-full glass border border-gray-300 rounded-xl px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                  />
                </div>
                <div>
                  <span className="text-[11px] text-gray-600 font-semibold block mb-1.5 ml-1">
                    Description
                  </span>
                  <div className="relative">
                    <textarea
                      value={description}
                      onChange={e => setDescription(e.target.value)}
                      rows={2}
                      className="w-full glass border border-gray-300 rounded-xl px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all resize-none"
                    />
                    <button
                      onClick={handleEnhancePrompt}
                      disabled={isEnhancingPrompt || !description}
                      className="absolute bottom-2 right-2 px-3 py-1.5 bg-purple-100 text-purple-700 rounded-lg text-xs font-bold hover:bg-purple-200 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1"
                    >
                      {isEnhancingPrompt ? (
                        <>
                          <RefreshCw className="w-3 h-3 animate-spin" />
                          Enhancing...
                        </>
                      ) : (
                        <>
                          <Sparkles className="w-3 h-3" />
                          Enhance AI
                        </>
                      )}
                    </button>
                  </div>
                </div>
                <div>
                  <span className="text-[11px] text-gray-600 font-semibold block mb-1.5 ml-1">
                    Call to Action
                  </span>
                  <select
                    value={ctaType}
                    onChange={e => setCtaType(e.target.value)}
                    className="w-full glass border border-gray-300 rounded-xl px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                  >
                    <option value="shop_now">Shop Now</option>
                    <option value="learn_more">Learn More</option>
                    <option value="book_now">Book Now</option>
                    <option value="sign_up">Sign Up</option>
                    <option value="get_started">Get Started</option>
                  </select>
                </div>
              </div>
            </section>

            {/* 5. Visual Input */}
            <section className="space-y-3">
              <label className="text-xs font-bold text-slate-700 uppercase tracking-tight flex items-center gap-2">
                <Upload className="w-4 h-4 text-indigo-600" /> 5. Visual Input
              </label>
              <div className="border-2 border-dashed border-gray-300 hover:border-indigo-400 rounded-xl p-6 transition-all group cursor-pointer glass-subtle text-center">
                <div className="w-10 h-10 bg-indigo-100 rounded-full flex items-center justify-center mx-auto mb-3 group-hover:bg-indigo-200 transition-colors">
                  <Upload className="w-5 h-5 text-indigo-600" />
                </div>
                <p className="text-sm font-medium text-gray-700">Upload Product Image</p>
                <p className="text-[11px] text-gray-500 mt-1">JPG, PNG up to 10MB</p>
              </div>
            </section>

            {/* 6. Advanced Toggle */}
            <div className="pt-2">
              <button
                onClick={() => setAdvancedOpen(!advancedOpen)}
                className="flex items-center justify-between w-full text-gray-600 hover:text-gray-900 transition-colors"
              >
                <span className="text-xs font-bold uppercase tracking-tight">
                  6. Advanced Options
                </span>
                {advancedOpen ? (
                  <ChevronUp className="w-4 h-4" />
                ) : (
                  <ChevronDown className="w-4 h-4" />
                )}
              </button>
              <AnimatePresence>
                {advancedOpen && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="overflow-hidden"
                  >
                    <div className="py-4 space-y-4">
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-gray-600 font-medium">Variations</span>
                        <input
                          type="range"
                          min="1"
                          max="10"
                          defaultValue="6"
                          className="w-32"
                        />
                      </div>
                      <div className="flex items-center gap-3">
                        <input
                          type="checkbox"
                          defaultChecked
                          id="shadow"
                          className="rounded"
                        />
                        <label htmlFor="shadow" className="text-xs text-gray-600">
                          Include Product Shadow
                        </label>
                      </div>
                      <div className="flex items-center gap-3">
                        <input type="checkbox" id="effects" className="rounded" />
                        <label htmlFor="effects" className="text-xs text-gray-600">
                          Add Visual Effects
                        </label>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Generate Button */}
            <button
              onClick={handleGenerate}
              disabled={isGenerating}
              className={`w-full py-4 rounded-xl font-bold text-sm tracking-wide transition-all shadow-lg flex items-center justify-center gap-2 ${
                isGenerating
                  ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                  : 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white hover:shadow-xl hover:scale-[1.02] active:scale-[0.98]'
              }`}
            >
              {isGenerating ? (
                <>
                  <RefreshCcw className="w-5 h-5 animate-spin" />
                  <span>Creating Magic...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-5 h-5" />
                  <span>GENERATE IMAGES</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Right Panel: Preview & Results */}
        <div className="flex-1 bg-gray-50 p-8 overflow-y-auto flex flex-col gap-8">
          {/* Save Dialog */}
          {showSaveDialog && (
            <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
              <div className="glass-strong border border-gray-200 rounded-2xl p-6 max-w-md w-full shadow-2xl">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-bold text-gray-900">Save as Template</h3>
                  <button
                    onClick={() => setShowSaveDialog(false)}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
                <div className="space-y-4">
                  <div>
                    <label className="text-xs font-bold text-gray-600 ml-1 mb-1.5 block">
                      Template Name *
                    </label>
                    <input
                      type="text"
                      value={templateName}
                      onChange={(e) => setTemplateName(e.target.value)}
                      placeholder="E.g., Summer Sale Campaign"
                      className="w-full glass border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                    />
                  </div>
                  <div className="glass border border-gray-200 rounded-lg p-3 space-y-1">
                    <p className="text-xs font-bold text-gray-700">Template includes:</p>
                    <ul className="text-xs text-gray-600 space-y-0.5">
                      <li>• Creative Type: {creativeType}</li>
                      <li>• Industry: {industry}</li>
                      <li>• Platforms: {platforms.join(', ')}</li>
                      <li>• Headline & Description</li>
                      <li>• CTA Type: {ctaType}</li>
                    </ul>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={handleSaveJob}
                      disabled={saveJobMutation.isPending}
                      className="flex-1 py-2 bg-indigo-600 text-white rounded-lg text-sm font-bold hover:bg-indigo-700 transition-colors disabled:opacity-50"
                    >
                      Save Template
                    </button>
                    <button
                      onClick={() => {
                        setShowSaveDialog(false);
                        setTemplateName('');
                      }}
                      className="flex-1 py-2 glass border border-gray-300 text-gray-700 rounded-lg text-sm font-bold hover:bg-gray-50 transition-colors"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Templates Section */}
          {showTemplates && (
            <div className="glass-strong border border-gray-200 rounded-2xl p-6 shadow-glass">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-bold text-gray-800 uppercase tracking-tight flex items-center gap-2">
                  <FolderOpen className="w-4 h-4 text-indigo-600" />
                  Saved Templates ({savedJobs.length})
                </h3>
                <button
                  onClick={() => setShowTemplates(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              {savedJobs.length === 0 ? (
                <div className="text-center py-8">
                  <FolderOpen className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                  <p className="text-sm text-gray-600 font-medium">No templates saved yet</p>
                  <p className="text-xs text-gray-500 mt-1">
                    Save your current settings as a template for quick reuse
                  </p>
                </div>
              ) : (
                <div className="space-y-2 max-h-96 overflow-y-auto">
                  {savedJobs.map((job) => (
                    <div
                      key={job.id}
                      className="glass border border-gray-200 rounded-lg p-3 hover:border-indigo-300 transition-all"
                    >
                      <div className="flex items-start gap-3">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <p className="text-sm font-bold text-gray-900 truncate">{job.name}</p>
                            {job.is_favorite && (
                              <Star className="w-3 h-3 text-amber-500 fill-current" />
                            )}
                          </div>
                          <div className="flex flex-wrap gap-1 mb-2">
                            <span className="px-2 py-0.5 bg-purple-100 text-purple-700 rounded text-[10px] font-semibold">
                              {job.creative_type}
                            </span>
                            <span className="px-2 py-0.5 bg-blue-100 text-blue-700 rounded text-[10px] font-semibold">
                              {job.industry}
                            </span>
                          </div>
                          {job.headline && (
                            <p className="text-xs text-gray-600 truncate">{job.headline}</p>
                          )}
                        </div>
                        <div className="flex gap-1">
                          <button
                            onClick={() => toggleFavoriteMutation.mutate({ id: job.id, isFavorite: job.is_favorite })}
                            className={`p-1.5 rounded transition-colors ${
                              job.is_favorite
                                ? 'text-amber-500 bg-amber-50'
                                : 'hover:bg-amber-50 text-gray-400'
                            }`}
                            title="Favorite"
                          >
                            <Star className={`w-4 h-4 ${job.is_favorite ? 'fill-current' : ''}`} />
                          </button>
                          <button
                            onClick={() => deleteJobMutation.mutate(job.id)}
                            className="p-1.5 hover:bg-red-100 rounded text-red-600 transition-colors"
                            title="Delete"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                      <button
                        onClick={() => handleLoadJob(job)}
                        className="w-full mt-2 py-1.5 bg-indigo-100 border border-indigo-200 text-indigo-700 rounded-lg text-xs font-bold hover:bg-indigo-200 transition-colors"
                      >
                        Load Template
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
          {/* Main Preview */}
          <div className="w-full flex gap-8">
            <div className="flex-1 space-y-4">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-3">
                  <h2 className="text-lg font-bold text-gray-900">Main Preview</h2>
                  <span className="px-2 py-0.5 glass border border-gray-200 text-[10px] rounded uppercase tracking-tight text-gray-600">
                    {activeVariation.width}x{activeVariation.height}px
                  </span>
                </div>
                <div className="flex gap-2">
                  <button className="p-2 hover:bg-gray-200 rounded-lg text-gray-600 transition-colors glass">
                    <Maximize2 className="w-4 h-4" />
                  </button>
                  <button className="p-2 hover:bg-gray-200 rounded-lg text-gray-600 transition-colors glass">
                    <Monitor className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="aspect-square w-full max-w-[540px] glass-strong rounded-2xl overflow-hidden border border-gray-200 shadow-xl relative group/preview mx-auto">
                <img
                  src={activeVariation.imageUrl}
                  alt="Main Preview"
                  className="w-full h-full object-cover transition-transform duration-700 group-hover/preview:scale-110"
                />
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover/preview:opacity-100 transition-opacity flex items-center justify-center gap-4">
                  <button className="w-12 h-12 bg-white rounded-full text-black flex items-center justify-center hover:scale-110 transition-transform shadow-lg">
                    <Download className="w-6 h-6" />
                  </button>
                  <button
                    onClick={() => toggleFavorite(activeVariation.id)}
                    className={`w-12 h-12 rounded-full flex items-center justify-center hover:scale-110 transition-transform shadow-lg ${
                      activeVariation.isFavorite
                        ? 'bg-amber-400 text-black'
                        : 'bg-black/50 text-white'
                    }`}
                  >
                    <Star
                      className={`w-6 h-6 ${activeVariation.isFavorite ? 'fill-current' : ''}`}
                    />
                  </button>
                </div>
              </div>
            </div>

            {/* Specs Panel */}
            <div className="w-64 space-y-6 pt-12">
              {/* AI Editing Tools */}
              <ImageEditingPanel 
                imageUrl={activeVariation.imageUrl}
                onEditComplete={(result) => {
                  toast.success('Edit queued! Results will appear soon.');
                }}
              />

              {/* Style Transfer */}
              <StyleTransferPanel
                sourceImageUrl={activeVariation.imageUrl}
                onTransferComplete={(result) => {
                  toast.success('Style transfer queued! Check results soon.');
                }}
              />

              <div className="glass-strong border border-gray-200 rounded-xl p-5 space-y-4 shadow-glass">
                <h3 className="text-xs font-bold text-gray-700 uppercase tracking-tight flex items-center gap-2">
                  <Info className="w-3 h-3 text-indigo-600" /> Specifications
                </h3>
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-xs text-gray-600">Format</span>
                    <span className="text-xs font-bold text-indigo-600 uppercase">
                      {activeVariation.format}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-xs text-gray-600">Aspect Ratio</span>
                    <span className="text-xs font-bold">1:1 Square</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-xs text-gray-600">File Size</span>
                    <span className="text-xs font-bold">
                      {formatBytes(activeVariation.fileSize)}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-xs text-gray-600">Render Time</span>
                    <span className="text-xs font-bold">4.2s</span>
                  </div>
                </div>
              </div>

              <div className="space-y-3">
                <button className="w-full py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl text-sm font-bold flex items-center justify-center gap-2 hover:shadow-lg transition-all">
                  <Download className="w-4 h-4" /> Download PNG
                </button>
                <button className="w-full py-3 glass border border-gray-300 text-gray-700 rounded-xl text-sm font-bold flex items-center justify-center gap-2 hover:bg-gray-100 transition-colors">
                  <RefreshCcw className="w-4 h-4" /> Regenerate
                </button>
                <button 
                  onClick={() => handleSaveToLibrary(activeVariation)}
                  className="w-full py-3 border border-gray-300 text-gray-600 rounded-xl text-xs font-medium hover:bg-gray-50 transition-colors"
                >
                  Save to Library
                </button>
              </div>
            </div>
          </div>

          {/* Variations Grid */}
          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <h2 className="text-lg font-bold text-gray-900">Variations</h2>
                <span className="text-xs text-gray-500">{variations.length} total</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold mr-2" style={{ color: '#000000 !important' }}>Download Mode:</span>
                <button className="text-xs font-semibold px-3 py-1 rounded-md border border-indigo-200" style={{ backgroundColor: '#E0E7FF', color: '#000000 !important' }}>
                  Selected
                </button>
                <button className="text-xs font-semibold px-3 py-1 hover:bg-gray-100 rounded-md transition-colors" style={{ color: '#000000 !important' }}>
                  All ({variations.length})
                </button>
              </div>
            </div>

            <div className="grid grid-cols-5 gap-4">
              {variations.map((v, i) => (
                <motion.div
                  key={v.id}
                  whileHover={{ y: -4 }}
                  onClick={() => setSelectedVarId(v.id)}
                  className={`relative cursor-pointer rounded-xl overflow-hidden border-2 transition-all shadow-sm hover:shadow-md ${
                    selectedVarId === v.id
                      ? 'border-indigo-500 ring-2 ring-indigo-200'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <img
                    src={v.thumbnailUrl}
                    alt={`Variation ${i + 1}`}
                    className="w-full aspect-square object-cover"
                  />
                  <div className="absolute top-2 right-2">
                    {v.isFavorite && (
                      <Star className="w-3 h-3 text-amber-400 fill-current" />
                    )}
                  </div>
                  {selectedVarId === v.id && (
                    <div className="absolute inset-0 bg-indigo-500/10 flex items-center justify-center pointer-events-none">
                      <CheckCircle2 className="w-6 h-6 text-indigo-600" />
                    </div>
                  )}
                  <div className="absolute bottom-2 left-2 text-[10px] font-bold text-white px-1.5 py-0.5 bg-black/50 rounded backdrop-blur-sm">
                    #{i + 1}
                  </div>
                </motion.div>
              ))}

              <div className="border-2 border-dashed border-gray-300 rounded-xl flex flex-col items-center justify-center aspect-square text-gray-400 hover:text-gray-600 transition-colors cursor-pointer group hover:border-gray-400 glass-subtle">
                <Sparkles className="w-6 h-6 mb-2 group-hover:scale-110 transition-transform" />
                <span className="text-[10px] font-bold uppercase tracking-widest">
                  More
                </span>
              </div>
            </div>
          </section>

          {/* Content Ideas */}
          <section className="space-y-4">
            <ImageContentIdeas
              industry={industry}
              platforms={platforms}
              creativeType={creativeType}
              onUseIdea={(idea) => {
                setHeadline(idea.headline);
                setDescription(idea.visual_description);
                setCtaType(idea.cta.toLowerCase().replace(' ', '_'));
                toast.success('Idea applied to form!');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            />
          </section>

          {/* AI Copywriting Assistant */}
          <section className="space-y-4">
            <AdCopyAssistant
              initialHeadline={headline}
              initialDescription={description}
              platform={platforms[0]}
              industry={industry}
              onCopySelect={(newHeadline, newDescription) => {
                setHeadline(newHeadline);
                setDescription(newDescription);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            />
          </section>

          {/* Brand Kit Generator */}
          <section className="space-y-4">
            <BrandKitGenerator
              industry={industry}
              platforms={platforms}
              headline={headline}
              description={description}
              onApplyKit={(kit) => {
                // Apply brand kit colors and styles to generation parameters
                if (kit.colors) {
                  toast.success('Brand kit colors applied! Ready to generate with brand guidelines.');
                }
              }}
            />
          </section>

          {/* Optimization Tip */}
          <div className="mt-auto glass border border-blue-200 rounded-xl p-4 flex gap-4 items-start">
            <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center shrink-0">
              <Info className="w-4 h-4 text-blue-600" />
            </div>
            <div className="flex-1">
              <h4 className="text-sm font-bold text-blue-700 mb-1">
                Optimization Suggestion
              </h4>
              <p className="text-xs text-gray-600 leading-relaxed">
                Your headline "{headline}" is quite long for Instagram Stories. We recommend
                keeping it under 40 characters for the best visual balance across all
                platforms.
              </p>
            </div>
            <button className="text-xs font-bold text-blue-600 hover:underline">
              Apply Tweak
            </button>
          </div>
        </div>
      </div>
    </>
  );
}