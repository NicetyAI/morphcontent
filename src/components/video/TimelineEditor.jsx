import React, { useState } from 'react';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import { GripVertical, X, Scissors, Clock, Zap, Sparkles, ChevronDown, ChevronUp } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const TRANSITION_EFFECTS = [
  { id: 'fade', name: 'Fade' },
  { id: 'dissolve', name: 'Dissolve' },
  { id: 'wipe', name: 'Wipe' },
  { id: 'slide', name: 'Slide' },
  { id: 'zoom', name: 'Zoom' }
];

const VISUAL_EFFECTS = [
  { id: 'none', name: 'None' },
  { id: 'cinematic', name: 'Cinematic' },
  { id: 'vibrant', name: 'Vibrant' },
  { id: 'vintage', name: 'Vintage' },
  { id: 'bw', name: 'B&W' },
  { id: 'warm', name: 'Warm' },
  { id: 'cool', name: 'Cool' }
];

export default function TimelineEditor({ clips, onReorder, onUpdateClip, onRemoveClip }) {
  const [expandedClip, setExpandedClip] = useState(null);

  const handleDragEnd = (result) => {
    if (!result.destination) return;
    
    const items = Array.from(clips);
    const [reorderedItem] = items.splice(result.source.index, 1);
    items.splice(result.destination.index, 0, reorderedItem);
    
    onReorder(items);
  };

  const getTotalDuration = () => {
    return clips.reduce((sum, clip) => sum + (clip.clipDuration || 0), 0);
  };

  const getClipStartTime = (index) => {
    return clips.slice(0, index).reduce((sum, clip) => sum + (clip.clipDuration || 0), 0);
  };

  return (
    <div className="space-y-4">
      {/* Timeline Overview */}
      <div className="bg-white rounded-xl border border-slate-200 p-4">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-bold text-slate-700 flex items-center gap-2">
            <Clock size={16} className="text-purple-600" />
            Timeline ({clips.length} clips)
          </h3>
          <div className="text-sm font-bold text-purple-600">
            {getTotalDuration()}s total
          </div>
        </div>
        
        {/* Visual Timeline Bar */}
        <div className="relative h-12 bg-slate-100 rounded-lg overflow-hidden">
          <div className="flex h-full">
            {clips.map((clip, index) => {
              const percentage = ((clip.clipDuration || 0) / getTotalDuration()) * 100;
              const colors = [
                'bg-purple-500',
                'bg-pink-500',
                'bg-blue-500',
                'bg-indigo-500',
                'bg-violet-500'
              ];
              return (
                <div
                  key={`timeline-${clip.id}-${index}`}
                  className={`${colors[index % colors.length]} flex items-center justify-center text-white text-xs font-bold border-r-2 border-white`}
                  style={{ width: `${percentage}%` }}
                >
                  {index + 1}
                </div>
              );
            })}
          </div>
        </div>

        {/* Timeline Labels */}
        <div className="flex justify-between text-[10px] text-slate-400 mt-2">
          <span>0:00</span>
          <span>{Math.floor(getTotalDuration() / 60)}:{(getTotalDuration() % 60).toString().padStart(2, '0')}</span>
        </div>
      </div>

      {/* Draggable Clips */}
      <DragDropContext onDragEnd={handleDragEnd}>
        <Droppable droppableId="timeline">
          {(provided, snapshot) => (
            <div
              {...provided.droppableProps}
              ref={provided.innerRef}
              className={`space-y-2 p-3 rounded-xl transition-colors ${
                snapshot.isDraggingOver ? 'bg-purple-50 border-2 border-purple-300' : 'bg-slate-50 border-2 border-transparent'
              }`}
            >
              {clips.length === 0 ? (
                <div className="text-center py-12 text-slate-400">
                  <Scissors size={48} className="mx-auto mb-3 opacity-50" />
                  <p className="font-semibold">No clips in timeline</p>
                  <p className="text-xs mt-1">Drag videos here to start editing</p>
                </div>
              ) : (
                clips.map((clip, index) => (
                  <Draggable key={`${clip.id}-${index}`} draggableId={`${clip.id}-${index}`} index={index}>
                    {(provided, snapshot) => (
                      <div
                        ref={provided.innerRef}
                        {...provided.draggableProps}
                        className={`transition-all ${snapshot.isDragging ? 'scale-105 shadow-2xl' : ''}`}
                      >
                        <div className="bg-white rounded-lg border-2 border-slate-200 hover:border-purple-300 transition-colors overflow-hidden">
                          {/* Clip Header */}
                          <div className="flex items-center gap-3 p-3 bg-gradient-to-r from-slate-50 to-white">
                            <div
                              {...provided.dragHandleProps}
                              className="text-slate-400 hover:text-purple-600 cursor-grab active:cursor-grabbing"
                            >
                              <GripVertical size={20} />
                            </div>
                            
                            <div className="w-8 h-8 rounded-lg bg-purple-500 text-white flex items-center justify-center font-bold text-sm flex-shrink-0">
                              {index + 1}
                            </div>

                            <div className="flex-1 min-w-0">
                              <p className="font-semibold text-slate-900 text-sm truncate">
                                {clip.name || clip.prompt?.slice(0, 60) || 'Untitled Clip'}
                              </p>
                              <div className="flex items-center gap-3 text-xs text-slate-500 mt-0.5">
                                <span>{getClipStartTime(index)}s - {getClipStartTime(index) + (clip.clipDuration || 0)}s</span>
                                <span>•</span>
                                <span>{clip.clipDuration || 0}s</span>
                                <span>•</span>
                                <span>{clip.aspect_ratio || '16:9'}</span>
                              </div>
                            </div>

                            <button
                              onClick={() => setExpandedClip(expandedClip === index ? null : index)}
                              className="p-2 text-slate-400 hover:text-purple-600 hover:bg-purple-50 rounded-lg transition-colors"
                            >
                              {expandedClip === index ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                            </button>

                            <button
                              onClick={() => onRemoveClip(index)}
                              className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                            >
                              <X size={18} />
                            </button>
                          </div>

                          {/* Clip Controls (Expanded) */}
                          <AnimatePresence>
                            {expandedClip === index && (
                              <motion.div
                                initial={{ height: 0, opacity: 0 }}
                                animate={{ height: 'auto', opacity: 1 }}
                                exit={{ height: 0, opacity: 0 }}
                                transition={{ duration: 0.2 }}
                              >
                                <div className="p-4 bg-slate-50 border-t border-slate-200 space-y-4">
                                  {/* Duration and Timing */}
                                  <div>
                                    <label className="text-xs font-bold text-slate-600 mb-2 block flex items-center gap-1">
                                      <Clock size={14} />
                                      Duration & Timing
                                    </label>
                                    <div className="grid grid-cols-3 gap-2">
                                      <div>
                                        <label className="text-[10px] text-slate-500 block mb-1">Clip Duration (s)</label>
                                        <input
                                          type="number"
                                          min="1"
                                          max={clip.duration || 30}
                                          value={clip.clipDuration}
                                          onChange={(e) => onUpdateClip(index, { clipDuration: Math.max(1, parseInt(e.target.value) || 1) })}
                                          className="w-full px-2 py-1.5 bg-white border border-slate-200 rounded text-xs font-semibold focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500"
                                        />
                                      </div>
                                      <div>
                                        <label className="text-[10px] text-slate-500 block mb-1">Start Trim (s)</label>
                                        <input
                                          type="number"
                                          min="0"
                                          max={(clip.duration || 8) - 1}
                                          step="0.1"
                                          value={clip.startTrim}
                                          onChange={(e) => onUpdateClip(index, { startTrim: Math.max(0, parseFloat(e.target.value) || 0) })}
                                          className="w-full px-2 py-1.5 bg-white border border-slate-200 rounded text-xs font-semibold focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500"
                                        />
                                      </div>
                                      <div>
                                        <label className="text-[10px] text-slate-500 block mb-1">End Trim (s)</label>
                                        <input
                                          type="number"
                                          min="0"
                                          max={(clip.duration || 8) - 1}
                                          step="0.1"
                                          value={clip.endTrim}
                                          onChange={(e) => onUpdateClip(index, { endTrim: Math.max(0, parseFloat(e.target.value) || 0) })}
                                          className="w-full px-2 py-1.5 bg-white border border-slate-200 rounded text-xs font-semibold focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500"
                                        />
                                      </div>
                                    </div>
                                  </div>

                                  {/* Transition & Effect */}
                                  <div className="grid grid-cols-2 gap-4">
                                    <div>
                                      <label className="text-xs font-bold text-slate-600 mb-2 block flex items-center gap-1">
                                        <Zap size={14} />
                                        Transition
                                      </label>
                                      <select
                                        value={clip.clipTransition}
                                        onChange={(e) => onUpdateClip(index, { clipTransition: e.target.value })}
                                        className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs font-semibold focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500"
                                      >
                                        {TRANSITION_EFFECTS.map(t => (
                                          <option key={t.id} value={t.id}>{t.name}</option>
                                        ))}
                                      </select>
                                    </div>

                                    <div>
                                      <label className="text-xs font-bold text-slate-600 mb-2 block flex items-center gap-1">
                                        <Sparkles size={14} />
                                        Visual Effect
                                      </label>
                                      <select
                                        value={clip.clipEffect}
                                        onChange={(e) => onUpdateClip(index, { clipEffect: e.target.value })}
                                        className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs font-semibold focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500"
                                      >
                                        {VISUAL_EFFECTS.map(e => (
                                          <option key={e.id} value={e.id}>{e.name}</option>
                                        ))}
                                      </select>
                                    </div>
                                  </div>

                                  {/* Quick Actions */}
                                  <div className="flex gap-2 pt-2 border-t border-slate-200">
                                    <button
                                      onClick={() => onUpdateClip(index, { clipDuration: Math.floor((clip.duration || 8) / 2) })}
                                      className="flex-1 px-3 py-1.5 bg-purple-50 text-purple-700 rounded-lg text-xs font-bold hover:bg-purple-100 transition-colors"
                                    >
                                      Half Duration
                                    </button>
                                    <button
                                      onClick={() => onUpdateClip(index, { startTrim: 0, endTrim: 0 })}
                                      className="flex-1 px-3 py-1.5 bg-blue-50 text-blue-700 rounded-lg text-xs font-bold hover:bg-blue-100 transition-colors"
                                    >
                                      Reset Trim
                                    </button>
                                    <button
                                      onClick={() => onUpdateClip(index, { clipTransition: 'fade', clipEffect: 'none' })}
                                      className="flex-1 px-3 py-1.5 bg-slate-100 text-slate-700 rounded-lg text-xs font-bold hover:bg-slate-200 transition-colors"
                                    >
                                      Reset Effects
                                    </button>
                                  </div>
                                </div>
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </div>
                      </div>
                    )}
                  </Draggable>
                ))
              )}
              {provided.placeholder}
            </div>
          )}
        </Droppable>
      </DragDropContext>
    </div>
  );
}