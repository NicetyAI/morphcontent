import React, { useState } from 'react';
import { Save, X, Package, FolderOpen } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { useMutation, useQueryClient, useQuery } from '@tanstack/react-query';
import toast from 'react-hot-toast';

export default function SaveTemplateDialog({ 
  isOpen, 
  onClose, 
  currentSettings 
}) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('custom');
  const [tags, setTags] = useState('');
  const [folder, setFolder] = useState('');
  const [linkedBrandKit, setLinkedBrandKit] = useState(null);
  const [introScreen, setIntroScreen] = useState({
    enabled: false,
    text: '',
    duration: 2,
    style: 'fade'
  });
  const [outroScreen, setOutroScreen] = useState({
    enabled: false,
    text: '',
    duration: 3,
    style: 'fade',
    cta: ''
  });
  
  const queryClient = useQueryClient();

  const { data: brandKits = [] } = useQuery({
    queryKey: ['brandKits'],
    queryFn: () => base44.entities.BrandKit.list('-created_date', 50),
    initialData: []
  });

  const saveMutation = useMutation({
    mutationFn: async (templateData) => {
      return await base44.entities.VideoTemplate.create(templateData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['videoTemplates'] });
      toast.success('Template saved successfully!');
      setName('');
      setDescription('');
      setFolder('');
      setLinkedBrandKit(null);
      setIntroScreen({ enabled: false, text: '', duration: 2, style: 'fade' });
      setOutroScreen({ enabled: false, text: '', duration: 3, style: 'fade', cta: '' });
      onClose();
    }
  });

  const handleSave = () => {
    if (!name.trim()) {
      toast.error('Please enter a template name');
      return;
    }

    saveMutation.mutate({
      name: name.trim(),
      description: description.trim(),
      category: category,
      tags: tags.split(',').map(t => t.trim()).filter(t => t),
      folder: folder.trim() || null,
      is_template: true,
      ...currentSettings,
      settings: {
        ...currentSettings.settings,
        intro_screen: introScreen.enabled ? introScreen : null,
        outro_screen: outroScreen.enabled ? outroScreen : null,
        linked_brand_kit_id: linkedBrandKit || null
      }
    });
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl p-6 max-w-2xl w-full shadow-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-bold text-slate-900">Save as Template</h3>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600"
          >
            <X size={20} />
          </button>
        </div>

        <div className="space-y-4">
          <div>
            <label className="text-xs font-bold text-slate-600 uppercase mb-2 block">
              Template Name *
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="E.g., Instagram Product Launch"
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-pink-500/20 focus:border-pink-500 outline-none"
            />
          </div>

          <div>
            <label className="text-xs font-bold text-slate-600 uppercase mb-2 block">
              Description (Optional)
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe when to use this template..."
              rows={2}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-pink-500/20 focus:border-pink-500 outline-none resize-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-bold text-slate-600 uppercase mb-2 block">
                Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-pink-500/20 focus:border-pink-500 outline-none"
              >
                <option value="custom">Custom Template</option>
                <option value="product_launch">Product Launch</option>
                <option value="brand_awareness">Brand Awareness</option>
                <option value="testimonial">Testimonial & Review</option>
                <option value="educational">Educational Content</option>
                <option value="promotional">Promotional Offer</option>
              </select>
            </div>

            <div>
              <label className="text-xs font-bold text-slate-600 uppercase mb-2 block flex items-center gap-1">
                <FolderOpen size={12} /> Folder (Optional)
              </label>
              <input
                type="text"
                value={folder}
                onChange={(e) => setFolder(e.target.value)}
                placeholder="e.g., Product Launches"
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-pink-500/20 focus:border-pink-500 outline-none"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-bold text-slate-600 uppercase mb-2 block">
              Tags (comma-separated)
            </label>
            <input
              type="text"
              value={tags}
              onChange={(e) => setTags(e.target.value)}
              placeholder="e.g., trending, sales, tutorial"
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-pink-500/20 focus:border-pink-500 outline-none"
            />
          </div>

          <div>
            <label className="text-xs font-bold text-slate-600 uppercase mb-2 block">
              Link Brand Kit (Optional)
            </label>
            <select
              value={linkedBrandKit || ''}
              onChange={(e) => setLinkedBrandKit(e.target.value || null)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-pink-500/20 focus:border-pink-500 outline-none"
            >
              <option value="">None - Manual Setup</option>
              {brandKits.map(kit => (
                <option key={kit.id} value={kit.id}>{kit.name}</option>
              ))}
            </select>
            <p className="text-xs text-slate-500 mt-1">Auto-apply brand colors and styles when using template</p>
          </div>

          {/* Intro Screen */}
          <div className="border border-slate-200 rounded-xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-slate-700 uppercase flex items-center gap-2">
                <Package size={14} /> Intro Screen
              </label>
              <input
                type="checkbox"
                checked={introScreen.enabled}
                onChange={(e) => setIntroScreen({ ...introScreen, enabled: e.target.checked })}
                className="rounded"
              />
            </div>
            {introScreen.enabled && (
              <div className="space-y-3 border-t border-slate-100 pt-3">
                <input
                  type="text"
                  value={introScreen.text}
                  onChange={(e) => setIntroScreen({ ...introScreen, text: e.target.value })}
                  placeholder="Intro text (e.g., Your Brand Name)"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm"
                />
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="text-xs text-slate-600 block mb-1">Duration (sec)</label>
                    <input
                      type="number"
                      value={introScreen.duration}
                      onChange={(e) => setIntroScreen({ ...introScreen, duration: parseInt(e.target.value) })}
                      min="1"
                      max="5"
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-slate-600 block mb-1">Style</label>
                    <select
                      value={introScreen.style}
                      onChange={(e) => setIntroScreen({ ...introScreen, style: e.target.value })}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm"
                    >
                      <option value="fade">Fade In</option>
                      <option value="slide">Slide In</option>
                      <option value="zoom">Zoom In</option>
                    </select>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Outro Screen */}
          <div className="border border-slate-200 rounded-xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-slate-700 uppercase flex items-center gap-2">
                <Package size={14} /> Outro Screen
              </label>
              <input
                type="checkbox"
                checked={outroScreen.enabled}
                onChange={(e) => setOutroScreen({ ...outroScreen, enabled: e.target.checked })}
                className="rounded"
              />
            </div>
            {outroScreen.enabled && (
              <div className="space-y-3 border-t border-slate-100 pt-3">
                <input
                  type="text"
                  value={outroScreen.text}
                  onChange={(e) => setOutroScreen({ ...outroScreen, text: e.target.value })}
                  placeholder="Outro text (e.g., Thanks for watching!)"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm"
                />
                <input
                  type="text"
                  value={outroScreen.cta}
                  onChange={(e) => setOutroScreen({ ...outroScreen, cta: e.target.value })}
                  placeholder="Call to action (e.g., Visit ourwebsite.com)"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm"
                />
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="text-xs text-slate-600 block mb-1">Duration (sec)</label>
                    <input
                      type="number"
                      value={outroScreen.duration}
                      onChange={(e) => setOutroScreen({ ...outroScreen, duration: parseInt(e.target.value) })}
                      min="1"
                      max="10"
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-slate-600 block mb-1">Style</label>
                    <select
                      value={outroScreen.style}
                      onChange={(e) => setOutroScreen({ ...outroScreen, style: e.target.value })}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm"
                    >
                      <option value="fade">Fade Out</option>
                      <option value="slide">Slide Out</option>
                      <option value="zoom">Zoom Out</option>
                    </select>
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="bg-slate-50 rounded-xl p-3 text-xs text-slate-600">
            <p className="font-semibold mb-1">Template will include:</p>
            <ul className="space-y-0.5 ml-4">
              <li>• Content type & platforms</li>
              <li>• Industry & brand archetype</li>
              <li>• Style & music settings</li>
              <li>• Advanced configuration</li>
              {linkedBrandKit && <li>• Linked brand kit</li>}
              {introScreen.enabled && <li>• Custom intro screen</li>}
              {outroScreen.enabled && <li>• Custom outro screen</li>}
            </ul>
          </div>
        </div>

        <div className="flex gap-3 mt-6">
          <button
            onClick={onClose}
            className="flex-1 py-3 border border-slate-200 rounded-xl font-bold text-sm text-slate-700 hover:bg-slate-50"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            disabled={saveMutation.isPending}
            className="flex-1 py-3 bg-gradient-to-r from-pink-600 to-rose-500 text-white rounded-xl font-bold text-sm hover:shadow-lg transition-all disabled:opacity-50"
          >
            {saveMutation.isPending ? 'Saving...' : (
              <>
                <Save size={14} className="inline mr-1" />
                Save Template
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}