import React from 'react';
import { ChevronRight, Zap } from 'lucide-react';

const TRANSITIONS = [
  { id: 'cut', name: 'Cut', icon: '✂️', description: 'Instant transition' },
  { id: 'fade', name: 'Fade', icon: '🌫️', description: 'Smooth fade effect' },
  { id: 'slide', name: 'Slide', icon: '➡️', description: 'Sliding motion' },
  { id: 'zoom', name: 'Zoom', icon: '🔍', description: 'Zoom in/out effect' },
  { id: 'wipe', name: 'Wipe', icon: '🧹', description: 'Directional wipe' },
  { id: 'dissolve', name: 'Dissolve', icon: '✨', description: 'Blend transition' }
];

const TRANSITION_DURATIONS = [
  { value: 'fast', label: 'Fast (0.2s)' },
  { value: 'normal', label: 'Normal (0.5s)' },
  { value: 'slow', label: 'Slow (1s)' }
];

export default function SceneTransitions({ 
  selectedTransition, 
  transitionDuration, 
  onTransitionChange, 
  onDurationChange 
}) {
  return (
    <div className="space-y-4">
      <label className="text-sm font-bold text-slate-700 uppercase tracking-tight flex items-center gap-2">
        <ChevronRight size={16} className="text-pink-600" />
        Scene Transitions
      </label>

      <div className="grid grid-cols-3 gap-2">
        {TRANSITIONS.map(transition => (
          <button
            key={transition.id}
            onClick={() => onTransitionChange(transition.id)}
            className={`p-3 rounded-xl border text-left transition-all ${
              selectedTransition === transition.id
                ? 'bg-pink-50 border-pink-300 text-pink-700'
                : 'bg-white border-slate-200 hover:bg-slate-50'
            }`}
          >
            <div className="text-2xl mb-1">{transition.icon}</div>
            <div className="text-xs font-bold">{transition.name}</div>
            <div className="text-[10px] text-slate-500">{transition.description}</div>
          </button>
        ))}
      </div>

      <div className="space-y-2">
        <label className="text-xs font-semibold text-slate-600">Transition Duration</label>
        <select
          value={transitionDuration}
          onChange={(e) => onDurationChange(e.target.value)}
          className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-sm"
        >
          {TRANSITION_DURATIONS.map(duration => (
            <option key={duration.value} value={duration.value}>
              {duration.label}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}