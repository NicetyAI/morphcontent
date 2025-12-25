import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Linkedin, Facebook, Instagram, Twitter, Send, Sparkles, Copy, Check, RefreshCw, Save, MoreHorizontal, ThumbsUp, MessageSquare, Repeat2, Share2, Globe, ChevronDown, Info, Layout, Image as ImageIcon, Loader2, Library, FileText } from 'lucide-react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { Button } from '@/components/ui/button';
import { base44 } from '@/api/base44Client';
import TrendingTopics from '@/components/social/TrendingTopics';
import { useImageQueue } from '@/components/ImageQueueProvider';
import SEO from '@/components/SEO';
import { Helmet } from 'react-helmet-async';

const PLATFORMS = [
  { id: 'linkedin', name: 'LinkedIn', icon: Linkedin, color: '#0A66C2', limit: 3000 },
  { id: 'facebook', name: 'Facebook', icon: Facebook, color: '#1877F2', limit: 63206 },
  { id: 'instagram', name: 'Instagram', icon: Instagram, color: '#E4405F', limit: 2200 },
  { id: 'twitter', name: 'Twitter', icon: Twitter, color: '#1DA1F2', limit: 280 },
  { id: 'ad_copy', name: 'Ad Copy', icon: Send, color: '#EC4899', limit: 125 }
];

const INDUSTRIES = [
  { id: 'business_law', label: 'Business Law', icon: '⚖️' },
  { id: 'regenerative_medicine', label: 'Regenerative Medicine', icon: '🧬' },
  { id: 'automation_ai', label: 'Automation & AI', icon: '🤖' },
  { id: 'long_term_care', label: 'Long-Term Home Care', icon: '🏡' },
  { id: 'chiropractor', label: 'Chiropractic Care', icon: '💆' },
  { id: 'health_wellness', label: 'Health & Wellness', icon: '🌿' },
  { id: 'medical_dental', label: 'Medical/Dental', icon: '🦷' },
  { id: 'home_services', label: 'Home Services', icon: '🔧' },
  { id: 'real_estate', label: 'Real Estate', icon: '🏠' },
  { id: 'restaurants', label: 'Restaurants', icon: '🍽️' },
  { id: 'retail', label: 'Retail', icon: '🛍️' },
  { id: 'financial_services', label: 'Financial Services', icon: '💰' }
];

const GOALS = [
  { id: 'awareness', label: 'Awareness', icon: '👁️', desc: 'Build brand visibility' },
  { id: 'engagement', label: 'Engagement', icon: '💬', desc: 'Drive comments & shares' },
  { id: 'conversion', label: 'Conversion', icon: '🎯', desc: 'Generate leads/sales' },
  { id: 'education', label: 'Education', icon: '📚', desc: 'Inform audience' }
];

const GlassCard = ({ children, className = '' }) => (
  <div className={`bg-white/70 backdrop-blur-xl border border-white/20 rounded-2xl shadow-xl shadow-blue-500/5 ${className}`}>
    {children}
  </div>
);

const CharacterCounter = ({ current, max, platform }) => {
  const percentage = (current / max) * 100;
  const isWarning = percentage > 85;
  const isError = percentage > 100;
  
  return (
    <div className="flex flex-col gap-1.5 w-full mt-4">
      <div className="flex justify-between items-center text-xs font-semibold uppercase tracking-wider">
        <span className="text-gray-400">{platform} Capacity</span>
        <span className={isError ? 'text-rose-500' : isWarning ? 'text-amber-500' : 'text-emerald-500'}>
          {current.toLocaleString()} / {max.toLocaleString()}
        </span>
      </div>
      <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${Math.min(percentage, 100)}%` }}
          className={`h-full transition-colors duration-500 ${
            isError ? 'bg-rose-500' : isWarning ? 'bg-amber-500' : 'bg-emerald-500'
          }`}
        />
      </div>
      {isError && (
        <span className="text-[10px] text-rose-500 font-medium">
          Character limit exceeded by {current - max}
        </span>
      )}
    </div>
  );
};

export default function SocialMediaManager() {
  const [platform, setPlatform] = useState('linkedin');
  const [industry, setIndustry] = useState('automation_ai');
  const [goal, setGoal] = useState('awareness');
  const [contentType, setContentType] = useState('post');
  const [topic, setTopic] = useState('');
  const [includeHashtags, setIncludeHashtags] = useState(true);
  const [includeEmojis, setIncludeEmojis] = useState(true);
  const [includeQuestion, setIncludeQuestion] = useState(true);
  const [ctaType, setCtaType] = useState('learn_more');
  const [isGenerating, setIsGenerating] = useState(false);
  const [variations, setVariations] = useState([]);
  const [selectedVariation, setSelectedVariation] = useState(0);
  const [copied, setCopied] = useState(false);
  const [showTrending, setShowTrending] = useState(false);
  const [aspectRatio, setAspectRatio] = useState('1:1');
  const [generatingImage, setGeneratingImage] = useState(false);
  const [generatedImageUrl, setGeneratedImageUrl] = useState(null);
  const [isSaving, setIsSaving] = useState(false);
  const [country, setCountry] = useState('us');
  const [articleToSummarize, setArticleToSummarize] = useState('');
  const [showArticleInput, setShowArticleInput] = useState(false);
  const { addToQueue } = useImageQueue();

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const loadPostId = params.get('loadPostId');
    
    if (loadPostId) {
      loadPost(loadPostId);
    }
  }, []);

  const loadPost = async (postId) => {
    try {
      const posts = await base44.entities.SocialMediaPost.filter({ id: postId });
      if (posts.length > 0) {
        const post = posts[0];
        setTopic(post.title);
        setPlatform(post.platform);
        setIndustry(post.industry);
        setContentType(post.content_type);
        setGoal(post.goal);
        setVariations(post.variations || []);
        setSelectedVariation(post.selected_variation || 0);
        setGeneratedImageUrl(post.generated_image_url || null);
        if (post.settings) {
          setIncludeHashtags(post.settings.includeHashtags ?? true);
          setIncludeEmojis(post.settings.includeEmojis ?? true);
          setIncludeQuestion(post.settings.includeQuestion ?? true);
          setCtaType(post.settings.ctaType || 'learn_more');
        }
      }
    } catch (error) {
      console.error('Failed to load post:', error);
    }
  };

  const handleGenerate = async () => {
    if (!topic) return;
    setIsGenerating(true);

    try {
      const { data: result } = await base44.functions.invoke('generateSocialMediaPost', {
        platform,
        industry,
        goal,
        contentType,
        topic,
        includeHashtags,
        includeEmojis,
        includeQuestion,
        ctaType,
        characterLimit: currentLimit,
        articleToSummarize
      });

      setVariations(result.variations);
      setSelectedVariation(0);
    } catch (error) {
      console.error('Failed to generate social media content:', error);
      alert('Failed to generate content. Please try again.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleCopy = () => {
    if (variations[selectedVariation]) {
      const text = `${variations[selectedVariation].hook}\n\n${variations[selectedVariation].content}\n\n${variations[selectedVariation].hashtags.join(' ')}`;
      navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleSave = async () => {
    if (!variations.length) return;
    setIsSaving(true);
    try {
      await base44.entities.SocialMediaPost.create({
        title: topic,
        platform: platform,
        industry: industry,
        content_type: contentType,
        variations: variations,
        selected_variation: selectedVariation,
        goal: goal,
        status: 'draft',
        settings: {
          includeHashtags,
          includeEmojis,
          includeQuestion,
          ctaType
        },
        generated_image_url: generatedImageUrl
      });
      alert('Draft saved successfully!');
    } catch (error) {
      console.error('Failed to save draft:', error);
      alert('Failed to save draft. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleRegenerateImagePrompt = async () => {
    if (!variations[selectedVariation]) return;
    setIsGenerating(true);

    try {
      const { data: result } = await base44.functions.invoke('generateSocialMediaPost', {
        platform,
        industry,
        goal,
        contentType,
        topic,
        includeHashtags,
        includeEmojis,
        includeQuestion,
        ctaType,
        characterLimit: currentLimit,
        articleToSummarize
      });

      // Keep current content but update visual brief
      setVariations(prevVariations => {
        const updatedVariations = [...prevVariations];
        updatedVariations[selectedVariation] = {
          ...updatedVariations[selectedVariation],
          visualBrief: result.variations[selectedVariation].visualBrief
        };
        return updatedVariations;
      });
    } catch (error) {
      console.error('Failed to regenerate image prompt:', error);
      alert('Failed to regenerate image prompt. Please try again.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleGenerateImage = async () => {
    if (!variations[selectedVariation]?.visualBrief) return;
    
    setGeneratingImage(true);
    setGeneratedImageUrl(null);
    
    try {
      const response = await base44.functions.invoke('generateBlogImage', {
        prompt: variations[selectedVariation].visualBrief,
        aspectRatio: aspectRatio
      });
      
      // Add to queue - the global system will handle polling
      addToQueue(response.data.mediaImageId);
      
      // Show success message
      setTimeout(() => {
        setGeneratingImage(false);
      }, 2000);
    } catch (error) {
      console.error('Failed to generate image:', error);
      alert('Failed to generate image. Please try again.');
      setGeneratingImage(false);
    }
  };

  const currentLimit = PLATFORMS.find(p => p.id === platform)?.limit || 3000;
  const currentContent = variations[selectedVariation]?.content || '';
  const currentTotal = (variations[selectedVariation]?.hook?.length || 0) + currentContent.length + (variations[selectedVariation]?.hashtags.join(' ').length || 0);

  return (
    <>
      <Helmet>
        <title>AI Social Media Manager - Create Posts for All Platforms | Morph Content</title>
        <meta name="description" content="Generate platform-optimized social media content with AI. Create posts for LinkedIn, Instagram, Facebook, Twitter with industry-specific strategies." />
        <meta name="keywords" content="social media manager, AI social posts, LinkedIn posts, Instagram content, Facebook ads, Twitter threads" />
      </Helmet>
      
      <div className="min-h-screen bg-[#f8fafc] text-slate-900 font-sans p-6 lg:p-10">
      <div className="max-w-[1600px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left Column: Form Controls */}
        <div className="lg:col-span-5 space-y-6">
          <header className="mb-8">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-pink-500 rounded-lg shadow-lg shadow-pink-200">
                  <Sparkles className="w-5 h-5 text-white" />
                </div>
                <h1 className="text-2xl font-bold tracking-tight text-slate-800">Social Media Manager</h1>
              </div>
              <Link to={createPageUrl('SavedSocialPosts')}>
                <Button
                  variant="outline"
                  size="sm"
                  className="gap-2"
                >
                  <Library className="w-4 h-4" />
                  Saved Drafts
                </Button>
              </Link>
            </div>
            <p className="text-slate-500 text-sm">Create platform-optimized content in seconds with AI.</p>
          </header>

          <GlassCard className="p-6">
            <label className="text-xs font-bold uppercase tracking-widest text-slate-400 mb-4 block">Select Platform</label>
            <div className="flex flex-wrap gap-2 mb-8">
              {PLATFORMS.map(p => {
                const Icon = p.icon;
                const isSelected = platform === p.id;
                return (
                  <button
                    key={p.id}
                    onClick={() => setPlatform(p.id)}
                    className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 ${
                      isSelected
                        ? 'bg-slate-900 text-white shadow-lg'
                        : 'bg-slate-50 text-slate-600 hover:bg-slate-100 border border-slate-200'
                    }`}
                  >
                    <Icon className="w-4 h-4" style={{ color: isSelected ? 'white' : p.color }} />
                    {p.name}
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-2 gap-4 mb-6">
              <div>
                <label className="text-xs font-bold uppercase tracking-widest text-slate-400 mb-2 block">Industry</label>
                <div className="relative">
                  <select
                    value={industry}
                    onChange={e => setIndustry(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm appearance-none focus:outline-none focus:ring-2 focus:ring-pink-500/20"
                  >
                    {INDUSTRIES.map(i => (
                      <option key={i.id} value={i.id}>
                        {i.icon} {i.label}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                </div>
              </div>
              <div>
                <label className="text-xs font-bold uppercase tracking-widest text-slate-400 mb-2 block">Country/Region</label>
                <div className="relative">
                  <select
                    value={country}
                    onChange={e => setCountry(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm appearance-none focus:outline-none focus:ring-2 focus:ring-pink-500/20"
                  >
                    <option value="us">🇺🇸 United States</option>
                    <option value="uk">🇬🇧 United Kingdom</option>
                    <option value="ca">🇨🇦 Canada</option>
                    <option value="au">🇦🇺 Australia</option>
                    <option value="de">🇩🇪 Germany</option>
                    <option value="fr">🇫🇷 France</option>
                    <option value="es">🇪🇸 Spain</option>
                    <option value="it">🇮🇹 Italy</option>
                    <option value="br">🇧🇷 Brazil</option>
                    <option value="mx">🇲🇽 Mexico</option>
                    <option value="jp">🇯🇵 Japan</option>
                    <option value="in">🇮🇳 India</option>
                    <option value="sg">🇸🇬 Singapore</option>
                    <option value="ae">🇦🇪 UAE</option>
                    <option value="za">🇿🇦 South Africa</option>
                  </select>
                  <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 mb-6">
              <div>
                <label className="text-xs font-bold uppercase tracking-widest text-slate-400 mb-2 block">Content Type</label>
                <div className="relative">
                  <select
                    value={contentType}
                    onChange={e => setContentType(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm appearance-none focus:outline-none focus:ring-2 focus:ring-pink-500/20"
                  >
                    <option value="post">📄 Post</option>
                    <option value="carousel">🎠 Carousel</option>
                    <option value="story">📱 Story</option>
                    <option value="ad">📢 Ad</option>
                    <option value="thread">🧵 Thread</option>
                  </select>
                  <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                </div>
              </div>
              <div></div>
            </div>

            <div className="mb-6">
              <label className="text-xs font-bold uppercase tracking-widest text-slate-400 mb-2 block">CTA Type</label>
              <div className="relative">
                <select
                  value={ctaType}
                  onChange={e => setCtaType(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm appearance-none focus:outline-none focus:ring-2 focus:ring-pink-500/20"
                >
                  <option value="learn_more">🔗 Learn More</option>
                  <option value="book_now">📅 Book Now</option>
                  <option value="download">📥 Download</option>
                  <option value="contact">📧 Contact Us</option>
                  <option value="visit_website">🌐 Visit Website</option>
                  <option value="none">❌ No CTA</option>
                </select>
                <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
              </div>
            </div>

            <div className="mb-6">
              <div className="flex items-center justify-between mb-2">
                <label className="text-xs font-bold uppercase tracking-widest text-slate-400">Topic or Brief</label>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setShowArticleInput(!showArticleInput)}
                    className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-lg transition-all ${
                      showArticleInput 
                        ? 'bg-blue-600 text-white' 
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    <FileText className="w-3 h-3" />
                    {showArticleInput ? 'Hide Article' : 'Summarize Article'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowTrending(true)}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-gradient-to-r from-orange-500 to-pink-500 text-white text-xs font-bold rounded-lg hover:shadow-lg transition-all"
                  >
                    <Sparkles className="w-3 h-3" />
                    Trending Topics
                  </button>
                </div>
              </div>
              <textarea
                value={topic}
                onChange={e => setTopic(e.target.value)}
                placeholder="e.g., 'The benefits of automating client intake for boutique law firms'..."
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-pink-500/20 min-h-[100px]"
              />

              {showArticleInput && (
                <div className="mt-3">
                  <label className="text-xs font-bold uppercase tracking-widest text-slate-400 mb-2 block">
                    Article to Summarize (Optional)
                  </label>
                  <textarea
                    value={articleToSummarize}
                    onChange={e => setArticleToSummarize(e.target.value)}
                    placeholder="Paste a long article or URL here. AI will summarize key points to help generate better social content..."
                    className="w-full bg-blue-50 border border-blue-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 min-h-[120px]"
                  />
                </div>
              )}
            </div>

            <label className="text-xs font-bold uppercase tracking-widest text-slate-400 mb-4 block">Campaign Goal</label>
            <div className="grid grid-cols-2 gap-3 mb-8">
              {GOALS.map(g => {
                const isSelected = goal === g.id;
                return (
                  <button
                    key={g.id}
                    onClick={() => setGoal(g.id)}
                    className={`flex flex-col items-start p-3 rounded-xl border transition-all duration-200 ${
                      isSelected ? 'bg-pink-50 border-pink-200' : 'bg-slate-50 border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <span className="text-xl mb-1">{g.icon}</span>
                    <span className={`text-sm font-bold ${isSelected ? 'text-pink-600' : 'text-slate-700'}`}>
                      {g.label}
                    </span>
                    <span className="text-[10px] text-slate-500 leading-tight">{g.desc}</span>
                  </button>
                );
              })}
            </div>

            <div className="space-y-4 mb-8">
              <div className="flex items-center justify-between p-3 bg-slate-50/50 rounded-xl">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-500">#</div>
                  <div>
                    <p className="text-sm font-semibold">Hashtags</p>
                    <p className="text-[10px] text-slate-400">Add relevant social tags</p>
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={includeHashtags}
                  onChange={e => setIncludeHashtags(e.target.checked)}
                  className="w-5 h-5 accent-pink-500"
                />
              </div>
              <div className="flex items-center justify-between p-3 bg-slate-50/50 rounded-xl">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center">✨</div>
                  <div>
                    <p className="text-sm font-semibold">Emojis</p>
                    <p className="text-[10px] text-slate-400">Increase visual engagement</p>
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={includeEmojis}
                  onChange={e => setIncludeEmojis(e.target.checked)}
                  className="w-5 h-5 accent-pink-500"
                />
              </div>
              <div className="flex items-center justify-between p-3 bg-slate-50/50 rounded-xl">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center">❓</div>
                  <div>
                    <p className="text-sm font-semibold">End with Question</p>
                    <p className="text-[10px] text-slate-400">Provoke discussions</p>
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={includeQuestion}
                  onChange={e => setIncludeQuestion(e.target.checked)}
                  className="w-5 h-5 accent-pink-500"
                />
              </div>
            </div>

            <button
              onClick={handleGenerate}
              disabled={isGenerating || !topic}
              className={`w-full py-4 rounded-xl text-white font-bold text-base shadow-xl transition-all duration-300 flex items-center justify-center gap-2 ${
                isGenerating || !topic
                  ? 'bg-slate-300 cursor-not-allowed shadow-none'
                  : 'bg-gradient-to-r from-pink-500 to-purple-600 hover:shadow-pink-200 hover:scale-[1.02] active:scale-[0.98]'
              }`}
            >
              {isGenerating ? (
                <>
                  <RefreshCw className="w-5 h-5 animate-spin" />
                  Thinking with AI...
                </>
              ) : (
                <>
                  <Sparkles className="w-5 h-5" />
                  Generate Post Variations
                </>
              )}
            </button>
          </GlassCard>
        </div>

        {/* Right Column: Platform Simulation & Output */}
        <div className="lg:col-span-7 flex flex-col gap-6">
          <div className="flex items-center justify-between px-2">
            <h2 className="text-lg font-bold text-slate-700">Content Preview</h2>
            <div className="flex gap-2">
              {[1, 2, 3].map((num, idx) => (
                <button
                  key={num}
                  onClick={() => setSelectedVariation(idx)}
                  className={`w-8 h-8 rounded-lg text-xs font-bold transition-all ${
                    selectedVariation === idx
                      ? 'bg-pink-500 text-white shadow-md'
                      : variations.length > 0
                      ? 'bg-white border border-slate-200 text-slate-500 hover:border-pink-300'
                      : 'bg-slate-100 text-slate-300 cursor-default'
                  }`}
                >
                  {num}
                </button>
              ))}
            </div>
          </div>

          <div className="relative min-h-[600px]">
            <AnimatePresence mode="wait">
              {variations.length > 0 ? (
                <motion.div
                  key={`${platform}-${selectedVariation}`}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ duration: 0.3 }}
                  className="w-full"
                >
                  {/* LinkedIn Mock */}
                  {platform === 'linkedin' && (
                    <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
                      <div className="p-4 flex items-start gap-3">
                        <div className="w-12 h-12 rounded-full bg-gradient-to-br from-slate-200 to-slate-300 flex items-center justify-center text-slate-500 font-bold">
                          MC
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center justify-between">
                            <h3 className="text-sm font-bold text-slate-900 leading-none">Morph Content Studio</h3>
                            <MoreHorizontal className="w-5 h-5 text-slate-400" />
                          </div>
                          <p className="text-[11px] text-slate-500 mt-1">
                            AI-Powered Social Manager • 1h • <Globe className="inline w-3 h-3 ml-0.5" />
                          </p>
                        </div>
                      </div>
                      <div className="px-4 pb-4">
                        <p className="text-sm text-slate-800 whitespace-pre-wrap leading-relaxed">
                          <span className="font-bold">{variations[selectedVariation].hook}</span>
                          {'\n\n'}
                          {variations[selectedVariation].content}
                          {'\n\n'}
                          <span className="text-blue-600 font-medium">
                            {variations[selectedVariation].hashtags.join(' ')}
                          </span>
                        </p>
                      </div>
                      <div className="bg-slate-50 p-3 flex items-center justify-between border-t border-slate-100">
                        <div className="flex gap-4">
                          <button className="flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-slate-700 transition-colors">
                            <ThumbsUp className="w-4 h-4" /> Like
                          </button>
                          <button className="flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-slate-700 transition-colors">
                            <MessageSquare className="w-4 h-4" /> Comment
                          </button>
                          <button className="flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-slate-700 transition-colors">
                            <Repeat2 className="w-4 h-4" /> Repost
                          </button>
                          <button className="flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-slate-700 transition-colors">
                            <Share2 className="w-4 h-4" /> Send
                          </button>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Facebook Mock */}
                  {platform === 'facebook' && (
                    <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
                      <div className="p-4 flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-blue-600 flex items-center justify-center text-white font-bold">
                          M
                        </div>
                        <div>
                          <h3 className="text-sm font-bold text-slate-900">Morph Content Studio</h3>
                          <p className="text-xs text-slate-500">
                            Sponsored • <Globe className="inline w-3 h-3" />
                          </p>
                        </div>
                        <MoreHorizontal className="ml-auto w-5 h-5 text-slate-400" />
                      </div>
                      <div className="px-4 pb-4">
                        <p className="text-sm text-slate-800 whitespace-pre-wrap">
                          {variations[selectedVariation].hook}
                          {'\n\n'}
                          {variations[selectedVariation].content}
                          {'\n\n'}
                          <span className="text-blue-800 font-medium">
                            {variations[selectedVariation].hashtags.join(' ')}
                          </span>
                        </p>
                      </div>
                      <div className="aspect-[1.91/1] bg-slate-100 flex flex-col items-center justify-center p-8 text-center border-y border-slate-100">
                        <div className="p-4 bg-white/80 rounded-2xl shadow-sm max-w-sm">
                          <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">
                            Visual Concept
                          </p>
                          <p className="text-xs italic text-slate-600 leading-relaxed">
                            {variations[selectedVariation].visualBrief}
                          </p>
                        </div>
                      </div>
                      <div className="p-3 border-t border-slate-100 flex justify-around">
                        <button className="flex items-center gap-2 text-xs font-bold text-slate-500">
                          <ThumbsUp className="w-4 h-4" /> Like
                        </button>
                        <button className="flex items-center gap-2 text-xs font-bold text-slate-500">
                          <MessageSquare className="w-4 h-4" /> Comment
                        </button>
                        <button className="flex items-center gap-2 text-xs font-bold text-slate-500">
                          <Share2 className="w-4 h-4" /> Share
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Instagram/Twitter/Ad Copy Mock */}
                  {(platform === 'instagram' || platform === 'twitter' || platform === 'ad_copy') && (
                    <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm">
                      <div className="flex items-center gap-3 mb-6">
                        <div className="w-10 h-10 rounded-xl bg-pink-100 flex items-center justify-center">
                          {platform === 'instagram' ? (
                            <Instagram className="w-5 h-5 text-pink-500" />
                          ) : platform === 'twitter' ? (
                            <Twitter className="w-5 h-5 text-sky-500" />
                          ) : (
                            <Send className="w-5 h-5 text-purple-500" />
                          )}
                        </div>
                        <div>
                          <h3 className="text-sm font-bold capitalize">{platform.replace('_', ' ')} Draft</h3>
                          <p className="text-xs text-slate-400">Review and edit your generated content</p>
                        </div>
                      </div>
                      <div className="bg-slate-50 rounded-xl p-5 border border-slate-100 mb-6">
                        <p className="text-base text-slate-800 whitespace-pre-wrap leading-relaxed">
                          <span className="font-bold">{variations[selectedVariation].hook}</span>
                          {'\n\n'}
                          {variations[selectedVariation].content}
                          {'\n\n'}
                          <span className="text-pink-600 font-medium">
                            {variations[selectedVariation].hashtags.join(' ')}
                          </span>
                        </p>
                      </div>
                      <div className="space-y-4">
                        <div className="p-4 bg-purple-50 border border-purple-100 rounded-xl">
                          <h4 className="text-xs font-bold text-purple-700 uppercase tracking-widest mb-2 flex items-center gap-2">
                            <Sparkles className="w-3 h-3" /> Visual Brief for Designer
                          </h4>
                          <p className="text-sm text-purple-900/70">{variations[selectedVariation].visualBrief}</p>
                        </div>
                      </div>
                      </div>
                      )}

                      {/* Headline Variations Section */}
                      {variations[selectedVariation]?.headlineVariations && (
                      <div className="mt-6 bg-gradient-to-br from-blue-50 to-indigo-50 rounded-2xl p-6 border-2 border-blue-100">
                      <div className="flex items-center gap-2 mb-4">
                        <Sparkles className="w-5 h-5 text-blue-600" />
                        <h4 className="font-bold text-gray-900">Alternative Headlines</h4>
                      </div>
                      <div className="space-y-2">
                        {variations[selectedVariation].headlineVariations.map((headline, idx) => (
                          <div 
                            key={idx}
                            className="bg-white/80 rounded-lg p-3 border border-blue-200 hover:border-blue-400 transition-colors cursor-pointer"
                            onClick={() => {
                              navigator.clipboard.writeText(headline);
                            }}
                          >
                            <p className="text-sm text-gray-800 font-medium">{headline}</p>
                          </div>
                        ))}
                      </div>
                      </div>
                      )}

                      {/* Linking Suggestions Section */}
                      {variations[selectedVariation]?.linkingSuggestions && (
                      <div className="mt-6 bg-gradient-to-br from-green-50 to-emerald-50 rounded-2xl p-6 border-2 border-green-100">
                      <div className="flex items-center gap-2 mb-4">
                        <Globe className="w-5 h-5 text-green-600" />
                        <h4 className="font-bold text-gray-900">Suggested Links</h4>
                      </div>

                      <div className="space-y-4">
                        {variations[selectedVariation].linkingSuggestions.internal?.length > 0 && (
                          <div>
                            <p className="text-xs font-semibold text-green-700 uppercase tracking-wider mb-2">
                              Internal Links (Your Business)
                            </p>
                            <div className="space-y-2">
                              {variations[selectedVariation].linkingSuggestions.internal.map((link, idx) => (
                                <div key={idx} className="bg-white/80 rounded-lg p-3 border border-green-200">
                                  <p className="text-sm text-gray-700">• {link}</p>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {variations[selectedVariation].linkingSuggestions.external?.length > 0 && (
                          <div>
                            <p className="text-xs font-semibold text-blue-700 uppercase tracking-wider mb-2">
                              External Authority Links
                            </p>
                            <div className="space-y-2">
                              {variations[selectedVariation].linkingSuggestions.external.map((link, idx) => (
                                <div key={idx} className="bg-white/80 rounded-lg p-3 border border-blue-200">
                                  <p className="text-sm text-gray-700">• {link}</p>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                      </div>
                      )}

                      {/* Image Generation Section */}
                  <div className="mt-8 bg-gradient-to-br from-purple-50 to-pink-50 rounded-2xl p-6 border-2 border-purple-100">
                    <div className="flex items-center gap-2 mb-4">
                      <ImageIcon className="w-5 h-5 text-purple-600" />
                      <h4 className="font-bold text-gray-900">Generate Visual Content</h4>
                    </div>

                    <div className="space-y-4">
                      {/* Aspect Ratio Selector */}
                      <div>
                        <label className="text-xs font-bold uppercase tracking-widest text-gray-600 mb-2 block">
                          Image Aspect Ratio
                        </label>
                        <div className="flex flex-wrap gap-2">
                          {['1:1', '16:9', '9:16', '4:3', '3:4'].map((ratio) => (
                            <button
                              key={ratio}
                              onClick={() => setAspectRatio(ratio)}
                              className={`px-4 py-2 rounded-lg font-semibold text-sm transition-all ${
                                aspectRatio === ratio
                                  ? 'bg-purple-600 text-white shadow-md'
                                  : 'bg-white border border-purple-200 text-gray-700 hover:border-purple-400'
                              }`}
                            >
                              {ratio}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Visual Brief Display */}
                      <div className="bg-white/80 rounded-lg p-4 border border-purple-200">
                        <p className="text-xs font-semibold text-purple-700 uppercase tracking-wider mb-2">
                          AI Image Prompt
                        </p>
                        <p className="text-sm text-gray-700 italic">
                          {variations[selectedVariation]?.visualBrief || 'No visual brief available'}
                        </p>
                      </div>

                      {/* Generate Button */}
                      <button
                        onClick={handleGenerateImage}
                        disabled={generatingImage || !variations[selectedVariation]?.visualBrief}
                        className={`w-full py-3.5 rounded-xl font-bold text-white flex items-center justify-center gap-2 transition-all ${
                          generatingImage || !variations[selectedVariation]?.visualBrief
                            ? 'bg-gray-300 cursor-not-allowed'
                            : 'bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 shadow-lg hover:shadow-xl active:scale-95'
                        }`}
                      >
                        {generatingImage ? (
                          <>
                            <Loader2 className="w-5 h-5 animate-spin" />
                            Adding to Queue...
                          </>
                        ) : (
                          <>
                            <ImageIcon className="w-5 h-5" />
                            Generate Image
                          </>
                        )}
                      </button>

                      {generatingImage && (
                        <p className="text-xs text-gray-600 text-center mt-2">
                          Image added to generation queue. Check Media Library for updates.
                        </p>
                      )}

                      {/* Generated Image Preview */}
                      {generatedImageUrl && (
                        <div className="bg-white rounded-xl p-4 border-2 border-green-200">
                          <p className="text-xs font-bold text-green-700 uppercase tracking-wider mb-3">
                            ✓ Image Generated Successfully
                          </p>
                          <img 
                            src={generatedImageUrl} 
                            alt="Generated visual content" 
                            className="w-full rounded-lg shadow-md"
                          />
                          <a
                            href={generatedImageUrl}
                            download
                            className="mt-3 block text-center px-4 py-2 bg-green-600 text-white rounded-lg font-semibold hover:bg-green-700 transition-colors"
                          >
                            Download Image
                          </a>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="mt-6 flex flex-wrap gap-3">
                    <button
                      onClick={handleCopy}
                      className="flex-1 min-w-[140px] bg-slate-900 text-white px-6 py-3.5 rounded-xl font-bold flex items-center justify-center gap-2 transition-all hover:bg-slate-800 active:scale-95"
                    >
                      {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                      {copied ? 'Copied!' : 'Copy to Clipboard'}
                    </button>
                    <button 
                      onClick={handleSave}
                      disabled={isSaving}
                      className="px-6 py-3.5 rounded-xl border border-slate-200 bg-white font-bold flex items-center justify-center gap-2 transition-all hover:bg-slate-50 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <Save className="w-4 h-4" />
                      {isSaving ? 'Saving...' : 'Save Draft'}
                    </button>
                    <button
                      onClick={handleGenerate}
                      className="px-6 py-3.5 rounded-xl border border-slate-200 bg-white font-bold flex items-center justify-center gap-2 transition-all hover:bg-slate-50 active:scale-95 text-pink-600"
                    >
                      <RefreshCw className="w-4 h-4" />
                      Regenerate Content
                    </button>
                    <button
                      onClick={handleRegenerateImagePrompt}
                      className="px-6 py-3.5 rounded-xl border border-purple-200 bg-purple-50 font-bold flex items-center justify-center gap-2 transition-all hover:bg-purple-100 active:scale-95 text-purple-600"
                    >
                      <ImageIcon className="w-4 h-4" />
                      Regenerate Image Prompt
                    </button>
                  </div>

                  <CharacterCounter current={currentTotal} max={currentLimit} platform={platform} />
                </motion.div>
              ) : (
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-10 bg-slate-100/50 rounded-3xl border-2 border-dashed border-slate-200">
                  <div className="w-20 h-20 bg-white rounded-3xl shadow-lg flex items-center justify-center mb-6">
                    <Layout className="w-10 h-10 text-slate-300" />
                  </div>
                  <h3 className="text-xl font-bold text-slate-400">Ready to Create?</h3>
                  <p className="text-slate-400 mt-2 max-w-xs">
                    Enter a topic on the left and click Generate to see platform-perfect social media posts.
                  </p>

                  <div className="mt-8 grid grid-cols-2 gap-4 max-w-md w-full">
                    <div className="p-4 bg-white/60 rounded-xl text-left border border-white">
                      <div className="w-8 h-8 rounded-lg bg-pink-50 flex items-center justify-center text-pink-500 mb-2">
                        <Linkedin className="w-4 h-4" />
                      </div>
                      <p className="text-xs font-bold text-slate-500">Professional Tone</p>
                      <p className="text-[10px] text-slate-400 mt-1">Thought leadership for LinkedIn networks.</p>
                    </div>
                    <div className="p-4 bg-white/60 rounded-xl text-left border border-white">
                      <div className="w-8 h-8 rounded-lg bg-blue-50 flex items-center justify-center text-blue-500 mb-2">
                        <Facebook className="w-4 h-4" />
                      </div>
                      <p className="text-xs font-bold text-slate-500">Community Focused</p>
                      <p className="text-[10px] text-slate-400 mt-1">Engaging stories for Facebook audiences.</p>
                    </div>
                  </div>
                </div>
              )}
            </AnimatePresence>
          </div>

          {/* Quick Tips Box */}
          <div className="bg-gradient-to-br from-slate-900 to-slate-800 rounded-2xl p-6 text-white overflow-hidden relative group">
            <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:rotate-12 transition-transform duration-700">
              <Info className="w-32 h-32" />
            </div>
            <div className="relative z-10">
              <h4 className="font-bold flex items-center gap-2 mb-2">
                <Sparkles className="w-4 h-4 text-pink-400" />
                Industry Optimization Active
              </h4>
              <p className="text-xs text-slate-400 leading-relaxed mb-4 max-w-lg">
                Your content is currently being optimized for{' '}
                <span className="text-pink-400 font-bold">{industry.replace('_', ' ')}</span> with a focus on{' '}
                <span className="text-blue-400 font-bold">{goal}</span>. Our AI considers current trends, platform
                algorithm preferences, and your specific industry voice guide.
              </p>
              <div className="flex gap-4">
                <div className="flex flex-col">
                  <span className="text-[10px] text-slate-500 uppercase font-bold tracking-tighter">Tone</span>
                  <span className="text-sm font-medium">Expert / Bold</span>
                </div>
                <div className="flex flex-col">
                  <span className="text-[10px] text-slate-500 uppercase font-bold tracking-tighter">Hook Style</span>
                  <span className="text-sm font-medium">Pain Point First</span>
                </div>
                <div className="flex flex-col">
                  <span className="text-[10px] text-slate-500 uppercase font-bold tracking-tighter">Algorithm Fit</span>
                  <span className="text-sm font-medium">High Engagement</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <TrendingTopics
        industry={industry}
        country={country}
        onSelectTopic={(trendTitle) => setTopic(trendTitle)}
        open={showTrending}
        onClose={() => setShowTrending(false)}
        />
        </div>
        </>
        );
        }