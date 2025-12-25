import React from 'react';
import { Sparkles, ChevronRight } from 'lucide-react';

const VIDEO_MODELS = [
  {
    id: 'veo3',
    name: 'Veo 3.1 Quality',
    description: 'Flagship model with highest fidelity'
  },
  {
    id: 'veo3_fast',
    name: 'Veo 3.1 Fast (Recommended)',
    description: 'Cost-efficient with strong visual results'
  },
  {
    id: 'veo3_extend',
    name: 'Veo 3.1 Extend',
    description: 'Extend existing videos with new content'
  },
  {
    id: 'sora-2-pro',
    name: 'Sora 2 Pro Text-to-Video',
    description: 'OpenAI\'s text-to-video model with cinematic quality'
  },
  {
    id: 'sora-2-pro-image',
    name: 'Sora 2 Pro Image-to-Video',
    description: 'Animate images into cinematic videos'
  },
  {
    id: 'sora-2-pro-storyboard',
    name: 'Sora 2 Pro Storyboard',
    description: 'Multi-scene video with custom shot sequences'
  }
];

export default function ModelSelector({ selectedModel, onSelectModel }) {
  const selected = VIDEO_MODELS.find(m => m.id === selectedModel);
  
  return (
    <div className="space-y-3">
      <label className="text-sm font-bold text-slate-700 uppercase tracking-tight flex items-center gap-2">
        <Sparkles size={16} className="text-pink-600" /> AI Video Model
      </label>
      
      <div className="relative">
        <select 
          value={selectedModel}
          onChange={(e) => onSelectModel(e.target.value)}
          className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 appearance-none focus:outline-none focus:ring-2 focus:ring-pink-500/20 focus:border-pink-500 transition-all text-slate-700 font-medium"
        >
          {VIDEO_MODELS.map(model => (
            <option key={model.id} value={model.id}>
              {model.name}
            </option>
          ))}
        </select>
        <ChevronRight size={18} className="rotate-90 absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400" />
      </div>

      {selected && (
        <p className="text-xs text-slate-500 px-1">{selected.description}</p>
      )}
      
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 text-xs text-blue-700">
        <p className="font-semibold mb-1">✨ Enhanced by KIE.AI</p>
        <p className="text-blue-600">25% of Google's pricing with multilingual support and higher success rates</p>
      </div>
    </div>
  );
}