import React from 'react';
import { FileText, Star, Trash2, Play } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

export default function TemplateSelector({ onSelectTemplate }) {
  const queryClient = useQueryClient();

  const { data: templates = [], isLoading } = useQuery({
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

  if (isLoading) {
    return (
      <div className="space-y-3">
        {[1, 2, 3].map(i => (
          <div key={i} className="bg-slate-100 rounded-xl h-24 animate-pulse" />
        ))}
      </div>
    );
  }

  if (templates.length === 0) {
    return (
      <div className="bg-white rounded-2xl p-8 border border-slate-200 text-center">
        <FileText size={32} className="text-slate-300 mx-auto mb-3" />
        <p className="text-sm text-slate-500">No templates saved yet</p>
        <p className="text-xs text-slate-400 mt-1">Create and save your first template to reuse settings</p>
      </div>
    );
  }

  const favorites = templates.filter(t => t.is_favorite);
  const regular = templates.filter(t => !t.is_favorite);

  return (
    <div className="space-y-4">
      {favorites.length > 0 && (
        <div className="space-y-2">
          <p className="text-xs font-bold text-slate-400 uppercase flex items-center gap-2">
            <Star size={12} className="text-amber-500 fill-amber-500" />
            Favorites
          </p>
          <div className="space-y-2">
            {favorites.map(template => (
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

      {regular.length > 0 && (
        <div className="space-y-2">
          {favorites.length > 0 && (
            <p className="text-xs font-bold text-slate-400 uppercase mt-4">All Templates</p>
          )}
          <div className="space-y-2">
            {regular.map(template => (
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
    </div>
  );
}

function TemplateCard({ template, onSelect, onToggleFavorite, onDelete }) {
  return (
    <div
      onClick={() => onSelect(template)}
      className="bg-white rounded-xl p-4 border border-slate-200 hover:border-pink-300 hover:shadow-md transition-all cursor-pointer group"
    >
      <div className="flex items-start justify-between mb-2">
        <div className="flex-1">
          <h4 className="font-bold text-slate-900 mb-1">{template.name}</h4>
          {template.description && (
            <p className="text-xs text-slate-500 line-clamp-1">{template.description}</p>
          )}
        </div>
        <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
          <button
            onClick={(e) => onToggleFavorite(template, e)}
            className="text-slate-400 hover:text-amber-500"
          >
            <Star size={14} className={template.is_favorite ? 'fill-amber-500 text-amber-500' : ''} />
          </button>
          <button
            onClick={(e) => onDelete(template.id, e)}
            className="text-slate-400 hover:text-red-500"
          >
            <Trash2 size={14} />
          </button>
        </div>
      </div>

      <div className="flex flex-wrap gap-1.5">
        <span className="px-2 py-0.5 bg-slate-100 text-slate-600 rounded-full text-[10px] font-semibold">
          {template.content_type}
        </span>
        <span className="px-2 py-0.5 bg-blue-50 text-blue-700 rounded-full text-[10px] font-semibold">
          {template.industry}
        </span>
        {template.platforms?.slice(0, 2).map((platform, i) => (
          <span key={i} className="px-2 py-0.5 bg-purple-50 text-purple-700 rounded-full text-[10px] font-semibold">
            {platform}
          </span>
        ))}
      </div>

      <button className="mt-3 text-xs text-pink-600 font-bold flex items-center gap-1 hover:underline">
        <Play size={12} />
        Use Template
      </button>
    </div>
  );
}