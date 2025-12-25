import React from 'react';
import { Zap, Clock, Sparkles } from 'lucide-react';

const VIDEO_MODELS = [
  {
    id: 'veo3',
    name: 'Veo 3.1 Quality',
    provider: 'Google',
    description: 'Flagship model with highest fidelity',
    speed: 'Slower',
    quality: 'Highest',
    icon: <Sparkles size={16} className="text-purple-600" />,
    bestFor: ['Professional content', 'High-quality marketing', 'Premium videos'],
    badge: 'Premium'
  },
  {
    id: 'veo3_fast',
    name: 'Veo 3.1 Fast',
    provider: 'Google',
    description: 'Cost-efficient with strong visual results',
    speed: 'Faster',
    quality: 'High',
    icon: <Zap size={16} className="text-blue-600" />,
    bestFor: ['Social media', 'Quick iterations', 'Cost-effective production'],
    badge: 'Recommended'
  }
];

export default function ModelSelector({ selectedModel, onSelectModel }) {
  return (
    <div className="space-y-3">
      <label className="text-sm font-bold text-slate-700 uppercase tracking-tight flex items-center gap-2">
        <Sparkles size={16} className="text-pink-600" /> AI Video Model
      </label>
      
      <div className="space-y-2">
        {VIDEO_MODELS.map(model => (
          <button
            key={model.id}
            onClick={() => onSelectModel(model.id)}
            className={`w-full text-left p-4 rounded-xl border-2 transition-all ${
              selectedModel === model.id
                ? 'border-pink-500 bg-pink-50 ring-2 ring-pink-200'
                : 'border-slate-200 bg-white hover:border-slate-300'
            }`}
          >
            <div className="flex items-start justify-between mb-2">
              <div className="flex items-center gap-2">
                {model.icon}
                <div>
                  <h4 className="font-bold text-slate-900">{model.name}</h4>
                  <p className="text-xs text-slate-500">{model.provider}</p>
                </div>
              </div>
              {model.badge && (
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                  model.badge === 'Premium' 
                    ? 'bg-purple-100 text-purple-700'
                    : 'bg-blue-100 text-blue-700'
                }`}>
                  {model.badge}
                </span>
              )}
            </div>
            
            <p className="text-xs text-slate-600 mb-3">{model.description}</p>
            
            <div className="grid grid-cols-2 gap-2 mb-3">
              <div className="flex items-center gap-1 text-xs">
                <Clock size={12} className="text-slate-400" />
                <span className="text-slate-600">{model.speed}</span>
              </div>
              <div className="flex items-center gap-1 text-xs">
                <Sparkles size={12} className="text-slate-400" />
                <span className="text-slate-600">{model.quality}</span>
              </div>
            </div>
            
            <div className="flex flex-wrap gap-1">
              {model.bestFor.slice(0, 2).map((use, i) => (
                <span key={i} className="px-2 py-0.5 bg-slate-100 text-slate-600 rounded-full text-[10px] font-medium">
                  {use}
                </span>
              ))}
            </div>
          </button>
        ))}
      </div>
      
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 text-xs text-blue-700">
        <p className="font-semibold mb-1">✨ Enhanced by KIE.AI</p>
        <p className="text-blue-600">25% of Google's pricing with multilingual support and higher success rates</p>
      </div>
    </div>
  );
}