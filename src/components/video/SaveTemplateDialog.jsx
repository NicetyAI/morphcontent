import React, { useState } from 'react';
import { Save, X } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { useMutation, useQueryClient } from '@tanstack/react-query';

export default function SaveTemplateDialog({ 
  isOpen, 
  onClose, 
  currentSettings 
}) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('custom');
  const [tags, setTags] = useState('');
  const queryClient = useQueryClient();

  const saveMutation = useMutation({
    mutationFn: async (templateData) => {
      return await base44.entities.VideoTemplate.create(templateData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['videoTemplates'] });
      setName('');
      setDescription('');
      onClose();
    }
  });

  const handleSave = () => {
    if (!name.trim()) {
      alert('Please enter a template name');
      return;
    }

    saveMutation.mutate({
      name: name.trim(),
      description: description.trim(),
      category: category,
      tags: tags.split(',').map(t => t.trim()).filter(t => t),
      is_template: true,
      ...currentSettings
    });
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl p-6 max-w-md w-full shadow-2xl">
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
              Template Name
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
              rows={3}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-pink-500/20 focus:border-pink-500 outline-none resize-none"
            />
          </div>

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

          <div className="bg-slate-50 rounded-xl p-3 text-xs text-slate-600">
            <p className="font-semibold mb-1">Template will include:</p>
            <ul className="space-y-0.5 ml-4">
              <li>• Content type & platforms</li>
              <li>• Industry & brand archetype</li>
              <li>• Style & music settings</li>
              <li>• Advanced configuration</li>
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