import React, { useState } from 'react';
import { Type, Plus, X, Edit2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

const ANIMATION_TYPES = [
  { id: 'fade-in', name: 'Fade In', preview: '⬆️' },
  { id: 'slide-up', name: 'Slide Up', preview: '↗️' },
  { id: 'zoom', name: 'Zoom', preview: '🔍' },
  { id: 'typewriter', name: 'Typewriter', preview: '⌨️' },
  { id: 'bounce', name: 'Bounce', preview: '⤴️' },
  { id: 'rotate', name: 'Rotate', preview: '🔄' }
];

const TEXT_POSITIONS = [
  { id: 'top', name: 'Top' },
  { id: 'center', name: 'Center' },
  { id: 'bottom', name: 'Bottom' }
];

export default function TextOverlays({ overlays, onAdd, onUpdate, onRemove }) {
  const [showAddForm, setShowAddForm] = useState(false);
  const [newOverlay, setNewOverlay] = useState({
    text: '',
    timestamp: '0',
    duration: '3',
    animation: 'fade-in',
    position: 'bottom',
    fontSize: 'medium',
    color: '#FFFFFF',
    backgroundColor: '#000000',
    opacity: '80'
  });

  const handleAdd = () => {
    if (!newOverlay.text.trim()) return;
    
    onAdd({
      ...newOverlay,
      id: Date.now().toString()
    });
    
    setNewOverlay({
      text: '',
      timestamp: '0',
      duration: '3',
      animation: 'fade-in',
      position: 'bottom',
      fontSize: 'medium',
      color: '#FFFFFF',
      backgroundColor: '#000000',
      opacity: '80'
    });
    setShowAddForm(false);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <label className="text-sm font-bold text-slate-700 uppercase tracking-tight flex items-center gap-2">
          <Type size={16} className="text-pink-600" />
          Text Overlays
        </label>
        <Button
          size="sm"
          variant="outline"
          onClick={() => setShowAddForm(!showAddForm)}
          className="gap-2"
        >
          <Plus size={14} />
          Add Text
        </Button>
      </div>

      {showAddForm && (
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3">
          <Input
            placeholder="Enter text..."
            value={newOverlay.text}
            onChange={(e) => setNewOverlay({ ...newOverlay, text: e.target.value })}
            className="bg-white"
          />

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-slate-600 mb-1 block">Start Time (s)</label>
              <Input
                type="number"
                value={newOverlay.timestamp}
                onChange={(e) => setNewOverlay({ ...newOverlay, timestamp: e.target.value })}
                className="bg-white"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-600 mb-1 block">Duration (s)</label>
              <Input
                type="number"
                value={newOverlay.duration}
                onChange={(e) => setNewOverlay({ ...newOverlay, duration: e.target.value })}
                className="bg-white"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-600 mb-2 block">Animation</label>
            <div className="grid grid-cols-3 gap-2">
              {ANIMATION_TYPES.map(anim => (
                <button
                  key={anim.id}
                  onClick={() => setNewOverlay({ ...newOverlay, animation: anim.id })}
                  className={`p-2 rounded-lg border text-xs font-medium transition-all ${
                    newOverlay.animation === anim.id
                      ? 'bg-pink-50 border-pink-300 text-pink-700'
                      : 'bg-white border-slate-200'
                  }`}
                >
                  <div className="text-base mb-0.5">{anim.preview}</div>
                  {anim.name}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-600 mb-2 block">Position</label>
            <div className="grid grid-cols-3 gap-2">
              {TEXT_POSITIONS.map(pos => (
                <button
                  key={pos.id}
                  onClick={() => setNewOverlay({ ...newOverlay, position: pos.id })}
                  className={`p-2 rounded-lg border text-xs font-medium transition-all ${
                    newOverlay.position === pos.id
                      ? 'bg-pink-50 border-pink-300 text-pink-700'
                      : 'bg-white border-slate-200'
                  }`}
                >
                  {pos.name}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-slate-600 mb-1 block">Text Color</label>
              <input
                type="color"
                value={newOverlay.color}
                onChange={(e) => setNewOverlay({ ...newOverlay, color: e.target.value })}
                className="w-full h-9 rounded-lg border border-slate-200 cursor-pointer"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-600 mb-1 block">Background</label>
              <input
                type="color"
                value={newOverlay.backgroundColor}
                onChange={(e) => setNewOverlay({ ...newOverlay, backgroundColor: e.target.value })}
                className="w-full h-9 rounded-lg border border-slate-200 cursor-pointer"
              />
            </div>
          </div>

          <div className="flex gap-2">
            <Button onClick={handleAdd} className="flex-1 bg-pink-600 hover:bg-pink-700">
              Add Overlay
            </Button>
            <Button variant="ghost" onClick={() => setShowAddForm(false)}>
              Cancel
            </Button>
          </div>
        </div>
      )}

      {overlays.length > 0 && (
        <div className="space-y-2">
          {overlays.map((overlay, index) => (
            <div key={overlay.id} className="bg-white border border-slate-200 rounded-xl p-3 flex items-center justify-between">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-xs bg-slate-100 px-2 py-0.5 rounded-full font-bold">
                    {overlay.timestamp}s
                  </span>
                  <p className="text-sm font-semibold">{overlay.text}</p>
                </div>
                <div className="flex gap-2 text-xs text-slate-500">
                  <span>{overlay.animation}</span>
                  <span>•</span>
                  <span>{overlay.position}</span>
                  <span>•</span>
                  <span>{overlay.duration}s</span>
                </div>
              </div>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => onRemove(overlay.id)}
                className="text-slate-400 hover:text-red-500"
              >
                <X size={16} />
              </Button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}