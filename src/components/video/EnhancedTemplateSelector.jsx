import React, { useState, useMemo } from 'react';
import { FileText, Star, Trash2, Play, Search, Filter, X, Sparkles, TrendingUp, Package, MessageSquare, GraduationCap, Tag, FolderOpen, Layers } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion, AnimatePresence } from 'framer-motion';

const PRE_MADE_TEMPLATES = [
  {
    id: 'pm-product-launch-1',
    name: 'Premium Product Launch',
    description: 'High-energy product reveal with dynamic transitions and bold text overlays',
    category: 'product_launch',
    content_type: 'image_to_vfx',
    industry: 'retail',
    platforms: ['instagram_reels', 'tiktok'],
    archetype: 'hero',
    video_style: 'vivid',
    music_style: 'upbeat_energetic',
    aspect_ratio: 'portrait',
    settings: {
      numberOfScenes: 3,
      voiceoverStyle: 'enthusiastic',
      speakingPace: 'fast',
      resolution: '1080p'
    },
    tags: ['trending', 'product', 'launch', 'high-energy'],
    is_pre_made: true,
    preview_image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400&h=300&fit=crop'
  },
  {
    id: 'pm-brand-story-1',
    name: 'Brand Story & Values',
    description: 'Authentic brand storytelling with inspiring visuals and emotional connection',
    category: 'brand_awareness',
    content_type: 'text_to_reel',
    industry: 'health_wellness',
    platforms: ['instagram_feed', 'linkedin'],
    archetype: 'sage',
    video_style: 'natural',
    music_style: 'inspirational',
    aspect_ratio: 'square',
    settings: {
      numberOfScenes: 4,
      voiceoverStyle: 'professional',
      speakingPace: 'moderate',
      resolution: '1080p'
    },
    tags: ['brand', 'story', 'authentic', 'emotional'],
    is_pre_made: true,
    preview_image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400&h=300&fit=crop'
  },
  {
    id: 'pm-testimonial-1',
    name: 'Customer Testimonial',
    description: 'Real customer stories that build trust and credibility',
    category: 'testimonial',
    content_type: 'image_to_ugc',
    industry: 'medical_dental',
    platforms: ['facebook_reels', 'instagram_reels'],
    archetype: 'everyman',
    video_style: 'realistic',
    music_style: 'ambient_atmospheric',
    aspect_ratio: 'portrait',
    settings: {
      numberOfScenes: 2,
      voiceoverStyle: 'calm',
      speakingPace: 'moderate',
      resolution: '1080p',
      characterDescription: 'Friendly, relatable person speaking directly to camera',
      locationBackground: 'Natural lighting, clean background'
    },
    tags: ['testimonial', 'trust', 'review', 'customer'],
    is_pre_made: true,
    preview_image: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=400&h=300&fit=crop'
  },
  {
    id: 'pm-tutorial-1',
    name: 'Quick Tutorial',
    description: 'Step-by-step educational content with clear instructions',
    category: 'educational',
    content_type: 'text_to_reel',
    industry: 'automation_ai',
    platforms: ['tiktok', 'youtube_shorts'],
    archetype: 'sage',
    video_style: 'realistic',
    music_style: 'chill_lofi',
    aspect_ratio: 'portrait',
    settings: {
      numberOfScenes: 'auto',
      voiceoverStyle: 'professional',
      speakingPace: 'moderate',
      resolution: '1080p'
    },
    tags: ['tutorial', 'education', 'how-to', 'guide'],
    is_pre_made: true,
    preview_image: 'https://images.unsplash.com/photo-1499951360447-b19be8fe80f5?w=400&h=300&fit=crop'
  },
  {
    id: 'pm-promo-1',
    name: 'Flash Sale Promo',
    description: 'Urgent promotional content with countdown and special offer',
    category: 'promotional',
    content_type: 'image_to_vfx',
    industry: 'restaurants',
    platforms: ['instagram_reels', 'facebook_reels'],
    archetype: 'outlaw',
    video_style: 'vivid',
    music_style: 'suspense',
    aspect_ratio: 'portrait',
    settings: {
      numberOfScenes: 2,
      voiceoverStyle: 'enthusiastic',
      speakingPace: 'fast',
      resolution: '1080p'
    },
    tags: ['sale', 'promo', 'urgent', 'limited-time'],
    is_pre_made: true,
    preview_image: 'https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?w=400&h=300&fit=crop'
  },
  {
    id: 'pm-behind-scenes-1',
    name: 'Behind The Scenes',
    description: 'Authentic look at your process, team, or workspace',
    category: 'brand_awareness',
    content_type: 'image_to_ugc',
    industry: 'home_services',
    platforms: ['instagram_reels', 'linkedin'],
    archetype: 'everyman',
    video_style: 'natural',
    music_style: 'upbeat_energetic',
    aspect_ratio: 'portrait',
    settings: {
      numberOfScenes: 3,
      voiceoverStyle: 'friendly',
      speakingPace: 'moderate',
      resolution: '1080p'
    },
    tags: ['behind-scenes', 'authentic', 'team', 'process'],
    is_pre_made: true,
    preview_image: 'https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?w=400&h=300&fit=crop'
  }
];

const CATEGORY_ICONS = {
  custom: FileText,
  product_launch: Package,
  brand_awareness: TrendingUp,
  testimonial: MessageSquare,
  educational: GraduationCap,
  promotional: Tag
};

export default function EnhancedTemplateSelector({ onSelectTemplate, onClose }) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedFolder, setSelectedFolder] = useState('all');
  const [showPreMade, setShowPreMade] = useState(true);
  const queryClient = useQueryClient();

  const { data: userTemplates = [], isLoading } = useQuery({
    queryKey: ['videoTemplates'],
    queryFn: () => base44.entities.VideoTemplate.list('-created_date'),
    initialData: []
  });

  const toggleFavoriteMutation = useMutation({
    mutationFn: async ({ id, is_favorite }) => {
      return await base44.entities.VideoTemplate.update(id, { is_favorite: !is_favorite });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['videoTemplates'] });
    }
  });

  const deleteMutation = useMutation({
    mutationFn: async (id) => {
      return await base44.entities.VideoTemplate.delete(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['videoTemplates'] });
    }
  });

  const handleDelete = (id, e) => {
    e.stopPropagation();
    if (confirm('Delete this template?')) {
      deleteMutation.mutate(id);
    }
  };

  const handleToggleFavorite = (template, e) => {
    e.stopPropagation();
    toggleFavoriteMutation.mutate({ id: template.id, is_favorite: template.is_favorite });
  };

  const allTemplates = useMemo(() => {
    const combined = [...(showPreMade ? PRE_MADE_TEMPLATES : []), ...userTemplates];
    
    return combined.filter(template => {
      const matchesSearch = !searchQuery || 
        template.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        template.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        template.tags?.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()));
      
      const matchesCategory = selectedCategory === 'all' || 
        template.category === selectedCategory;
      
      const matchesFolder = selectedFolder === 'all' || 
        template.folder === selectedFolder;
      
      return matchesSearch && matchesCategory && matchesFolder;
    });
  }, [userTemplates, searchQuery, selectedCategory, selectedFolder, showPreMade]);

  const folders = useMemo(() => {
    return Array.from(new Set(userTemplates.map(t => t.folder).filter(Boolean)));
  }, [userTemplates]);

  const categories = useMemo(() => {
    const cats = new Set(['all']);
    allTemplates.forEach(t => {
      if (t.category) cats.add(t.category);
    });
    return Array.from(cats);
  }, [allTemplates]);

  const favorites = allTemplates.filter(t => t.is_favorite);
  const preMade = allTemplates.filter(t => t.is_pre_made);
  const custom = allTemplates.filter(t => !t.is_pre_made && !t.is_favorite);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
    >
      <div className="bg-white rounded-3xl w-full max-w-5xl max-h-[90vh] flex flex-col shadow-2xl">
        {/* Header */}
        <div className="p-6 border-b border-slate-200">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-2xl font-bold text-slate-900">Template Library</h2>
              <p className="text-sm text-slate-600 mt-1">Choose a template to get started quickly</p>
            </div>
            <button
              onClick={onClose}
              className="text-slate-400 hover:text-slate-600 p-2 hover:bg-slate-100 rounded-lg transition-colors"
            >
              <X size={24} />
            </button>
          </div>

          {/* Search & Filters */}
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search templates..."
                className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-pink-500/20 focus:border-pink-500 outline-none"
              />
            </div>
            
            <div className="flex gap-2">
              <button
                onClick={() => setShowPreMade(!showPreMade)}
                className={`px-4 py-2.5 rounded-xl text-sm font-bold transition-all flex items-center gap-2 ${
                  showPreMade
                    ? 'bg-pink-100 text-pink-700 border-2 border-pink-300'
                    : 'bg-slate-100 text-slate-600 border-2 border-transparent'
                }`}
              >
                <Sparkles size={16} />
                Pre-Made
              </button>
            </div>
          </div>

          {/* Category Pills */}
          <div className="space-y-2 mt-3">
            <div className="flex flex-wrap gap-2">
              {categories.map(cat => {
                const Icon = CATEGORY_ICONS[cat] || Filter;
                return (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all flex items-center gap-1.5 ${
                      selectedCategory === cat
                        ? 'bg-gradient-to-r from-pink-600 to-rose-500 text-white'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    <Icon size={12} />
                    {cat.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                  </button>
                );
              })}
            </div>

            {folders.length > 0 && (
              <div className="flex flex-wrap gap-2 items-center">
                <span className="text-xs font-bold text-slate-500 flex items-center gap-1">
                  <FolderOpen size={12} /> Folders:
                </span>
                <button
                  onClick={() => setSelectedFolder('all')}
                  className={`px-2 py-1 rounded text-xs font-medium ${
                    selectedFolder === 'all' ? 'bg-purple-100 text-purple-700' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  All
                </button>
                {folders.map(folder => (
                  <button
                    key={folder}
                    onClick={() => setSelectedFolder(folder)}
                    className={`px-2 py-1 rounded text-xs font-medium ${
                      selectedFolder === folder ? 'bg-purple-100 text-purple-700' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {folder}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Templates Grid */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[1, 2, 3, 4].map(i => (
                <div key={i} className="bg-slate-100 rounded-2xl h-48 animate-pulse" />
              ))}
            </div>
          ) : (
            <>
              {/* Favorites */}
              {favorites.length > 0 && (
                <div>
                  <div className="flex items-center gap-2 mb-3">
                    <Star size={16} className="text-amber-500 fill-amber-500" />
                    <h3 className="text-sm font-bold text-slate-800 uppercase">Favorites</h3>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {favorites.map(template => (
                      <TemplateCard
                        key={template.id}
                        template={template}
                        onSelect={onSelectTemplate}
                        onToggleFavorite={template.is_pre_made ? null : handleToggleFavorite}
                        onDelete={template.is_pre_made ? null : handleDelete}
                      />
                    ))}
                  </div>
                </div>
              )}

              {/* Pre-Made Templates */}
              {preMade.length > 0 && showPreMade && (
                <div>
                  <div className="flex items-center gap-2 mb-3">
                    <Sparkles size={16} className="text-pink-600" />
                    <h3 className="text-sm font-bold text-slate-800 uppercase">Pre-Made Templates</h3>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {preMade.map(template => (
                      <TemplateCard
                        key={template.id}
                        template={template}
                        onSelect={onSelectTemplate}
                        onToggleFavorite={null}
                        onDelete={null}
                      />
                    ))}
                  </div>
                </div>
              )}

              {/* Custom Templates */}
              {custom.length > 0 && (
                <div>
                  <div className="flex items-center gap-2 mb-3">
                    <FileText size={16} className="text-slate-600" />
                    <h3 className="text-sm font-bold text-slate-800 uppercase">My Custom Templates</h3>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {custom.map(template => (
                      <TemplateCard
                        key={template.id}
                        template={template}
                        onSelect={onSelectTemplate}
                        onToggleFavorite={handleToggleFavorite}
                        onDelete={handleDelete}
                      />
                    ))}
                  </div>
                </div>
              )}

              {/* Empty State */}
              {allTemplates.length === 0 && (
                <div className="bg-slate-50 rounded-2xl p-12 text-center">
                  <FileText size={48} className="text-slate-300 mx-auto mb-4" />
                  <p className="text-slate-600 font-semibold mb-2">No templates found</p>
                  <p className="text-sm text-slate-500">Try adjusting your search or filters</p>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </motion.div>
  );
}

function TemplateCard({ template, onSelect, onToggleFavorite, onDelete }) {
  const CategoryIcon = CATEGORY_ICONS[template.category] || FileText;
  
  return (
    <motion.div
      whileHover={{ y: -2 }}
      onClick={() => onSelect(template)}
      className="bg-white rounded-2xl border-2 border-slate-200 hover:border-pink-300 hover:shadow-lg transition-all cursor-pointer group overflow-hidden"
    >
      {/* Preview Image */}
      {template.preview_image && (
        <div className="relative h-32 overflow-hidden bg-gradient-to-br from-slate-100 to-slate-200">
          <img 
            src={template.preview_image} 
            alt={template.name}
            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
          />
          {template.is_pre_made && (
            <div className="absolute top-2 left-2 px-2 py-1 bg-gradient-to-r from-pink-600 to-rose-500 text-white text-[10px] font-bold rounded-full flex items-center gap-1">
              <Sparkles size={10} />
              PRO
            </div>
          )}
        </div>
      )}

      <div className="p-4">
        <div className="flex items-start justify-between mb-2">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-1">
              <CategoryIcon size={14} className="text-pink-600" />
              <h4 className="font-bold text-slate-900 text-sm">{template.name}</h4>
            </div>
            {template.description && (
              <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">{template.description}</p>
            )}
          </div>
          {!template.is_pre_made && (
            <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity ml-2">
              {onToggleFavorite && (
                <button
                  onClick={(e) => onToggleFavorite(template, e)}
                  className="p-1.5 text-slate-400 hover:text-amber-500 rounded-lg hover:bg-amber-50 transition-colors"
                >
                  <Star size={14} className={template.is_favorite ? 'fill-amber-500 text-amber-500' : ''} />
                </button>
              )}
              {onDelete && (
                <button
                  onClick={(e) => onDelete(template.id, e)}
                  className="p-1.5 text-slate-400 hover:text-red-500 rounded-lg hover:bg-red-50 transition-colors"
                >
                  <Trash2 size={14} />
                </button>
              )}
            </div>
          )}
        </div>

        <div className="flex flex-wrap gap-1.5 mb-3">
          {template.folder && (
            <span className="px-2 py-0.5 bg-purple-100 text-purple-700 rounded-full text-[10px] font-semibold flex items-center gap-1">
              <FolderOpen size={10} /> {template.folder}
            </span>
          )}
          {(template.settings?.intro_screen?.enabled || template.settings?.outro_screen?.enabled) && (
            <span className="px-2 py-0.5 bg-blue-100 text-blue-700 rounded-full text-[10px] font-semibold flex items-center gap-1">
              <Layers size={10} /> Intro/Outro
            </span>
          )}
          <span className="px-2 py-0.5 bg-slate-100 text-slate-700 rounded-full text-[10px] font-semibold">
            {template.content_type?.replace('_', ' ')}
          </span>
          <span className="px-2 py-0.5 bg-green-50 text-green-700 rounded-full text-[10px] font-semibold">
            {template.industry?.replace('_', ' ')}
          </span>
        </div>

        {template.tags && template.tags.length > 0 && (
          <div className="flex flex-wrap gap-1 mb-3">
            {template.tags.slice(0, 3).map((tag, i) => (
              <span key={i} className="px-1.5 py-0.5 bg-pink-50 text-pink-600 rounded text-[9px] font-semibold">
                #{tag}
              </span>
            ))}
          </div>
        )}

        <button className="w-full py-2 bg-gradient-to-r from-pink-600 to-rose-500 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
          <Play size={12} />
          Use Template
        </button>
      </div>
    </motion.div>
  );
}