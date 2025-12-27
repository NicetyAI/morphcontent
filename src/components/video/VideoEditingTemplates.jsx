import React, { useState } from 'react';
import { Sparkles, Play, CheckCircle, Wand2 } from 'lucide-react';
import { motion } from 'framer-motion';

const EDITING_TEMPLATES = [
  {
    id: 'social_ad',
    name: 'Social Media Ad',
    description: 'Fast-paced, attention-grabbing ad perfect for Instagram/TikTok',
    duration: 15,
    structure: ['hook', 'problem', 'solution', 'cta'],
    transitions: 'fast-cuts',
    effects: 'vibrant',
    music: 'upbeat',
    textStyle: 'bold-centered',
    pacing: 'fast',
    thumbnail: 'https://images.unsplash.com/photo-1611162617474-5b21e879e113?w=300&h=200&fit=crop',
    features: ['Quick cuts', 'Bold text', 'Energetic music', 'Strong CTA']
  },
  {
    id: 'explainer',
    name: 'Explainer Video',
    description: 'Clear, educational content with smooth transitions',
    duration: 60,
    structure: ['intro', 'main_points', 'summary', 'outro'],
    transitions: 'dissolve',
    effects: 'clean',
    music: 'corporate',
    textStyle: 'clean-lower-third',
    pacing: 'moderate',
    thumbnail: 'https://images.unsplash.com/photo-1553877522-43269d4ea984?w=300&h=200&fit=crop',
    features: ['Smooth transitions', 'Clear text', 'Professional music', 'Educational pacing']
  },
  {
    id: 'product_showcase',
    name: 'Product Showcase',
    description: 'Cinematic presentation highlighting product features',
    duration: 30,
    structure: ['reveal', 'features', 'benefits', 'close'],
    transitions: 'zoom',
    effects: 'cinematic',
    music: 'cinematic',
    textStyle: 'elegant-minimal',
    pacing: 'slow',
    thumbnail: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=300&h=200&fit=crop',
    features: ['Cinematic look', 'Elegant transitions', 'Epic music', 'Feature highlights']
  },
  {
    id: 'testimonial',
    name: 'Customer Testimonial',
    description: 'Authentic customer stories with emotional connection',
    duration: 45,
    structure: ['intro', 'story', 'result', 'recommendation'],
    transitions: 'fade',
    effects: 'warm',
    music: 'ambient',
    textStyle: 'quote-style',
    pacing: 'moderate',
    thumbnail: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=300&h=200&fit=crop',
    features: ['Natural transitions', 'Warm tones', 'Subtle music', 'Quote overlays']
  },
  {
    id: 'intro_outro',
    name: 'Branded Intro/Outro',
    description: 'Professional bookends with logo animation',
    duration: 10,
    structure: ['logo_reveal', 'tagline'],
    transitions: 'slide',
    effects: 'brand-colors',
    music: 'logo-sting',
    textStyle: 'centered-bold',
    pacing: 'fast',
    thumbnail: 'https://images.unsplash.com/photo-1626785774573-4b799315345d?w=300&h=200&fit=crop',
    features: ['Logo animation', 'Brand colors', 'Quick impact', 'Memorable tagline']
  },
  {
    id: 'tutorial',
    name: 'Tutorial/How-To',
    description: 'Step-by-step guide with clear instructions',
    duration: 90,
    structure: ['intro', 'step1', 'step2', 'step3', 'conclusion'],
    transitions: 'wipe',
    effects: 'none',
    music: 'chill',
    textStyle: 'numbered-steps',
    pacing: 'slow',
    thumbnail: 'https://images.unsplash.com/photo-1499951360447-b19be8fe80f5?w=300&h=200&fit=crop',
    features: ['Step indicators', 'Clear instructions', 'Focused pacing', 'Background music']
  }
];

export default function VideoEditingTemplates({ selectedVideos, onApplyTemplate }) {
  const [selectedTemplate, setSelectedTemplate] = useState(null);
  const [customizing, setCustomizing] = useState(false);

  const handleSelectTemplate = (template) => {
    setSelectedTemplate(template);
    setCustomizing(true);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <Sparkles size={20} className="text-purple-600" />
            AI Editing Templates
          </h3>
          <p className="text-sm text-slate-600 mt-1">Choose a template to auto-arrange your clips</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {EDITING_TEMPLATES.map(template => (
          <TemplateCard
            key={template.id}
            template={template}
            selectedVideos={selectedVideos}
            onSelect={() => handleSelectTemplate(template)}
            isSelected={selectedTemplate?.id === template.id}
          />
        ))}
      </div>

      {customizing && selectedTemplate && (
        <TemplateCustomizer
          template={selectedTemplate}
          selectedVideos={selectedVideos}
          onApply={(customized) => {
            onApplyTemplate(customized);
            setCustomizing(false);
            setSelectedTemplate(null);
          }}
          onClose={() => {
            setCustomizing(false);
            setSelectedTemplate(null);
          }}
        />
      )}
    </div>
  );
}

function TemplateCard({ template, selectedVideos, onSelect, isSelected }) {
  const canUse = selectedVideos.length >= template.structure.length;

  return (
    <motion.div
      whileHover={{ y: -4 }}
      className={`relative rounded-2xl overflow-hidden cursor-pointer border-2 transition-all ${
        isSelected
          ? 'border-purple-500 shadow-lg'
          : canUse
          ? 'border-slate-200 hover:border-purple-300 hover:shadow-md'
          : 'border-slate-200 opacity-50 cursor-not-allowed'
      }`}
      onClick={canUse ? onSelect : undefined}
    >
      {/* Thumbnail */}
      <div className="relative h-32 overflow-hidden">
        <img
          src={template.thumbnail}
          alt={template.name}
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
        <div className="absolute bottom-2 left-2 flex items-center gap-2">
          <span className="px-2 py-1 bg-white/90 backdrop-blur-sm rounded-full text-xs font-bold text-slate-900">
            {template.duration}s
          </span>
          {isSelected && (
            <span className="px-2 py-1 bg-purple-500 rounded-full text-xs font-bold text-white flex items-center gap-1">
              <CheckCircle size={12} />
              Selected
            </span>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="p-4">
        <h4 className="font-bold text-slate-900 mb-1">{template.name}</h4>
        <p className="text-xs text-slate-600 mb-3 line-clamp-2">{template.description}</p>

        <div className="flex flex-wrap gap-1.5 mb-3">
          {template.features.slice(0, 3).map((feature, i) => (
            <span key={i} className="px-2 py-0.5 bg-purple-50 text-purple-700 rounded-full text-[10px] font-semibold">
              {feature}
            </span>
          ))}
        </div>

        {!canUse && (
          <div className="text-xs text-amber-600 font-semibold flex items-center gap-1">
            <Wand2 size={12} />
            Need {template.structure.length} clips minimum
          </div>
        )}

        {canUse && (
          <button className="w-full py-2 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-xl text-sm font-bold flex items-center justify-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
            <Play size={14} />
            Use Template
          </button>
        )}
      </div>
    </motion.div>
  );
}

function TemplateCustomizer({ template, selectedVideos, onApply, onClose }) {
  const [customText, setCustomText] = useState('');
  const [brandLogo, setBrandLogo] = useState('');
  const [primaryColor, setPrimaryColor] = useState('#8B5CF6');

  const handleApply = () => {
    onApply({
      ...template,
      customizations: {
        text: customText,
        logo: brandLogo,
        primaryColor
      }
    });
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white rounded-2xl p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto"
      >
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="text-xl font-bold text-slate-900">{template.name}</h3>
            <p className="text-sm text-slate-600">{template.description}</p>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600"
          >
            ✕
          </button>
        </div>

        <div className="space-y-6">
          {/* Template Preview */}
          <div className="bg-slate-50 rounded-xl p-4 border border-slate-200">
            <h4 className="text-sm font-bold text-slate-700 uppercase mb-3">Template Structure</h4>
            <div className="flex flex-wrap gap-2">
              {template.structure.map((section, i) => (
                <div key={i} className="flex items-center gap-2">
                  <div className="px-3 py-2 bg-white rounded-lg border-2 border-purple-200">
                    <p className="text-xs font-bold text-purple-700">{section.replace('_', ' ').toUpperCase()}</p>
                    <p className="text-[10px] text-slate-500">Clip {i + 1}</p>
                  </div>
                  {i < template.structure.length - 1 && (
                    <div className="text-slate-300">→</div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Customization Options */}
          <div className="space-y-4">
            <div>
              <label className="text-xs font-bold text-slate-600 uppercase mb-2 block">
                Primary Text/Tagline
              </label>
              <input
                type="text"
                value={customText}
                onChange={(e) => setCustomText(e.target.value)}
                placeholder="e.g., Your Brand. Your Story."
                className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-slate-600 uppercase mb-2 block">
                Brand Logo URL (Optional)
              </label>
              <input
                type="text"
                value={brandLogo}
                onChange={(e) => setBrandLogo(e.target.value)}
                placeholder="https://..."
                className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-slate-600 uppercase mb-2 block">
                Primary Brand Color
              </label>
              <div className="flex gap-3 items-center">
                <input
                  type="color"
                  value={primaryColor}
                  onChange={(e) => setPrimaryColor(e.target.value)}
                  className="w-16 h-10 rounded-lg cursor-pointer"
                />
                <input
                  type="text"
                  value={primaryColor}
                  onChange={(e) => setPrimaryColor(e.target.value)}
                  className="flex-1 px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm font-mono"
                />
              </div>
            </div>
          </div>

          {/* Template Features */}
          <div className="bg-purple-50 rounded-xl p-4 border border-purple-200">
            <h4 className="text-sm font-bold text-purple-900 mb-2">AI Will Apply:</h4>
            <ul className="space-y-2">
              <li className="text-xs text-purple-700 flex items-start gap-2">
                <CheckCircle size={14} className="mt-0.5 flex-shrink-0" />
                <span>Arrange {selectedVideos.length} clips in optimal {template.pacing} pacing</span>
              </li>
              <li className="text-xs text-purple-700 flex items-start gap-2">
                <CheckCircle size={14} className="mt-0.5 flex-shrink-0" />
                <span>{template.transitions} transitions between clips</span>
              </li>
              <li className="text-xs text-purple-700 flex items-start gap-2">
                <CheckCircle size={14} className="mt-0.5 flex-shrink-0" />
                <span>{template.effects} visual effects and color grading</span>
              </li>
              <li className="text-xs text-purple-700 flex items-start gap-2">
                <CheckCircle size={14} className="mt-0.5 flex-shrink-0" />
                <span>{template.music} background music at optimal volume</span>
              </li>
              <li className="text-xs text-purple-700 flex items-start gap-2">
                <CheckCircle size={14} className="mt-0.5 flex-shrink-0" />
                <span>{template.textStyle} text overlays at key moments</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="flex gap-3 mt-6">
          <button
            onClick={onClose}
            className="flex-1 py-3 border border-slate-200 rounded-xl font-bold text-slate-700 hover:bg-slate-50"
          >
            Cancel
          </button>
          <button
            onClick={handleApply}
            className="flex-1 py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-xl font-bold hover:shadow-lg flex items-center justify-center gap-2"
          >
            <Wand2 size={18} />
            Apply Template with AI
          </button>
        </div>
      </motion.div>
    </div>
  );
}