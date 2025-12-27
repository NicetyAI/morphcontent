import React, { useState, useRef } from 'react';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import { Play, Pause, Volume2, Settings, Maximize, ChevronLeft, ChevronRight } from 'lucide-react';
import { motion } from 'framer-motion';

export default function VisualSceneBuilder({ clips, onReorder, onUpdateClip, availableVideos, onAddClip }) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [selectedClipIndex, setSelectedClipIndex] = useState(null);
  const [activeClipIndex, setActiveClipIndex] = useState(0);
  const videoRef = useRef(null);
  const timelineRef = useRef(null);
  const animationFrameRef = useRef(null);

  const handleDragEnd = (result) => {
    if (!result.destination) return;

    const sourceId = result.source.droppableId;
    const destId = result.destination.droppableId;

    // From available videos to timeline
    if (sourceId === 'available' && destId === 'timeline') {
      const video = availableVideos[result.source.index];
      onAddClip(video, result.destination.index);
    }
    // Reordering within timeline
    else if (sourceId === 'timeline' && destId === 'timeline') {
      const items = Array.from(clips);
      const [reorderedItem] = items.splice(result.source.index, 1);
      items.splice(result.destination.index, 0, reorderedItem);
      onReorder(items);
    }
  };

  const getTotalDuration = () => {
    return clips.reduce((sum, clip) => sum + (clip.clipDuration || clip.duration || 0), 0);
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  // Get clip start time
  const getClipStartTime = (index) => {
    return clips.slice(0, index).reduce((sum, clip) => sum + (clip.clipDuration || clip.duration || 0), 0);
  };

  // Get current clip based on time
  const getCurrentClipIndex = (time) => {
    let accumulated = 0;
    for (let i = 0; i < clips.length; i++) {
      const clipDuration = clips[i].clipDuration || clips[i].duration || 0;
      if (time >= accumulated && time < accumulated + clipDuration) {
        return i;
      }
      accumulated += clipDuration;
    }
    return clips.length - 1;
  };

  // Handle play/pause
  const togglePlay = () => {
    if (!videoRef.current || clips.length === 0) return;
    
    if (isPlaying) {
      videoRef.current.pause();
      setIsPlaying(false);
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    } else {
      videoRef.current.play();
      setIsPlaying(true);
      updateTimeline();
    }
  };

  // Update timeline as video plays
  const updateTimeline = () => {
    if (!videoRef.current || !isPlaying) return;

    const clipIndex = activeClipIndex;
    const clip = clips[clipIndex];
    if (!clip) return;

    const clipStartTime = getClipStartTime(clipIndex);
    const videoTime = videoRef.current.currentTime;
    const globalTime = clipStartTime + videoTime;

    setCurrentTime(globalTime);

    // Check if we need to move to next clip
    const clipDuration = clip.clipDuration || clip.duration || 0;
    if (videoTime >= clipDuration && clipIndex < clips.length - 1) {
      loadClip(clipIndex + 1);
    } else if (videoTime >= clipDuration && clipIndex === clips.length - 1) {
      // End of timeline
      setIsPlaying(false);
      setCurrentTime(0);
      loadClip(0);
      return;
    }

    animationFrameRef.current = requestAnimationFrame(updateTimeline);
  };

  // Load specific clip
  const loadClip = (index) => {
    if (!clips[index] || !videoRef.current) return;
    
    const clip = clips[index];
    setActiveClipIndex(index);
    setSelectedClipIndex(index);
    
    videoRef.current.src = clip.video_url;
    videoRef.current.currentTime = clip.startTrim || 0;
    
    if (isPlaying) {
      videoRef.current.play();
    }
  };

  // Handle scrubber click
  const handleTimelineClick = (e) => {
    if (!timelineRef.current || clips.length === 0) return;
    
    const rect = timelineRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const percentage = x / rect.width;
    const newTime = percentage * getTotalDuration();
    
    seekToTime(newTime);
  };

  // Seek to specific time
  const seekToTime = (time) => {
    const clipIndex = getCurrentClipIndex(time);
    const clip = clips[clipIndex];
    if (!clip) return;

    const clipStartTime = getClipStartTime(clipIndex);
    const clipTime = time - clipStartTime;

    setCurrentTime(time);
    setActiveClipIndex(clipIndex);
    setSelectedClipIndex(clipIndex);

    if (videoRef.current) {
      videoRef.current.src = clip.video_url;
      videoRef.current.currentTime = (clip.startTrim || 0) + clipTime;
      
      if (isPlaying) {
        videoRef.current.play();
      }
    }
  };

  // Initialize first clip
  React.useEffect(() => {
    if (clips.length > 0 && videoRef.current && !videoRef.current.src) {
      loadClip(0);
    }
  }, [clips]);

  // Cleanup
  React.useEffect(() => {
    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, []);

  return (
    <DragDropContext onDragEnd={handleDragEnd}>
      <div className="bg-black rounded-2xl overflow-hidden">
        {/* Main Preview Area */}
        <div className="relative bg-gradient-to-b from-slate-900 to-black p-8">
          {/* Video Preview */}
          {clips.length > 0 && (
            <div className="absolute top-4 left-4 w-[300px] h-[200px] rounded-xl overflow-hidden bg-black shadow-2xl border-2 border-purple-500/50">
              <video
                ref={videoRef}
                className="w-full h-full object-contain"
                onEnded={() => {
                  if (activeClipIndex < clips.length - 1) {
                    loadClip(activeClipIndex + 1);
                  } else {
                    setIsPlaying(false);
                    setCurrentTime(0);
                    loadClip(0);
                  }
                }}
              >
                <source src={clips[activeClipIndex]?.video_url} type="video/mp4" />
              </video>
              <div className="absolute top-2 left-2 px-2 py-1 bg-black/70 backdrop-blur-sm rounded text-white text-xs font-bold">
                Scene {activeClipIndex + 1}
              </div>
            </div>
          )}

          <Droppable droppableId="timeline" direction="horizontal">
            {(provided, snapshot) => (
              <div
                {...provided.droppableProps}
                ref={provided.innerRef}
                className={`flex gap-4 min-h-[300px] items-center justify-center transition-all ${
                  snapshot.isDraggingOver ? 'bg-purple-500/10 scale-[1.02]' : ''
                }`}
              >
                {clips.length === 0 ? (
                  <div className="text-center text-slate-400 py-20">
                    <Play size={64} className="mx-auto mb-4 opacity-20" />
                    <p className="text-lg font-semibold">Drag videos here to start building</p>
                    <p className="text-sm mt-2 opacity-70">Create your video scene by scene</p>
                  </div>
                ) : (
                  clips.map((clip, index) => (
                    <Draggable key={`${clip.id}-${index}`} draggableId={`timeline-${clip.id}-${index}`} index={index}>
                      {(provided, snapshot) => (
                        <div
                          ref={provided.innerRef}
                          {...provided.draggableProps}
                          {...provided.dragHandleProps}
                          onClick={() => {
                            setSelectedClipIndex(index);
                            loadClip(index);
                          }}
                          className={`relative group cursor-pointer transition-all ${
                            snapshot.isDragging ? 'scale-110 rotate-3 z-50' : ''
                          } ${
                            activeClipIndex === index ? 'ring-4 ring-purple-500' : selectedClipIndex === index ? 'ring-2 ring-purple-400' : ''
                          }`}
                        >
                          <motion.div
                            initial={{ opacity: 0, scale: 0.8 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="relative w-48 h-72 rounded-xl overflow-hidden bg-slate-800 shadow-2xl"
                          >
                            {/* Thumbnail */}
                            <div className="absolute inset-0">
                              {clip.thumbnail_url ? (
                                <img 
                                  src={clip.thumbnail_url} 
                                  alt={clip.name || 'Scene'} 
                                  className="w-full h-full object-cover"
                                />
                              ) : (
                                <div className="w-full h-full bg-gradient-to-br from-purple-900 to-slate-900 flex items-center justify-center">
                                  <Play size={48} className="text-white/30" />
                                </div>
                              )}
                            </div>

                            {/* Overlay Info */}
                            <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity">
                              <div className="absolute bottom-0 left-0 right-0 p-4">
                                <p className="text-white text-sm font-bold truncate">{clip.name || clip.prompt?.slice(0, 40)}</p>
                                <p className="text-white/60 text-xs mt-1">{clip.clipDuration || clip.duration || 0}s</p>
                              </div>
                            </div>

                            {/* Scene Number Badge */}
                            <div className="absolute top-3 left-3 w-8 h-8 bg-purple-500 rounded-full flex items-center justify-center text-white font-bold text-sm shadow-lg">
                              {index + 1}
                            </div>

                            {/* Duration Badge */}
                            <div className="absolute top-3 right-3 px-2 py-1 bg-black/70 backdrop-blur-sm rounded-lg text-white text-xs font-bold">
                              {clip.clipDuration || clip.duration || 0}s
                            </div>

                            {/* Transition Indicator */}
                            {index < clips.length - 1 && (
                              <div className="absolute -right-5 top-1/2 -translate-y-1/2 z-10">
                                <div className="w-10 h-10 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center shadow-lg">
                                  <ChevronRight size={20} className="text-white" />
                                </div>
                              </div>
                            )}
                          </motion.div>
                        </div>
                      )}
                    </Draggable>
                  ))
                )}
                {provided.placeholder}
              </div>
            )}
          </Droppable>

          {/* Total Duration Indicator */}
          {clips.length > 0 && (
            <div className="absolute top-4 right-4 px-4 py-2 bg-white/10 backdrop-blur-md rounded-xl text-white font-bold">
              Total: {formatTime(getTotalDuration())}
            </div>
          )}
        </div>

        {/* Timeline Scrubber */}
        <div className="bg-slate-900 border-t border-slate-800 p-4">
          <div className="flex items-center gap-4">
            {/* Play Button */}
            <button
              onClick={togglePlay}
              disabled={clips.length === 0}
              className="w-12 h-12 rounded-full bg-white flex items-center justify-center hover:scale-110 transition-transform shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isPlaying ? (
                <Pause size={24} className="text-slate-900 ml-0.5" />
              ) : (
                <Play size={24} className="text-slate-900 ml-1" />
              )}
            </button>

            {/* Timeline */}
            <div className="flex-1 relative">
              {/* Timeline Bar */}
              <div 
                ref={timelineRef}
                onClick={handleTimelineClick}
                className="h-2 bg-slate-700 rounded-full overflow-hidden relative cursor-pointer group"
              >
                <div 
                  className="h-full bg-gradient-to-r from-purple-500 to-pink-500 transition-all pointer-events-none"
                  style={{ width: `${getTotalDuration() > 0 ? (currentTime / getTotalDuration()) * 100 : 0}%` }}
                />
                <div 
                  className="absolute top-1/2 -translate-y-1/2 w-4 h-4 bg-white rounded-full shadow-lg pointer-events-none transition-all group-hover:scale-125"
                  style={{ left: `${getTotalDuration() > 0 ? (currentTime / getTotalDuration()) * 100 : 0}%` }}
                />
              </div>

              {/* Timeline Thumbnails */}
              <div className="flex gap-2 mt-3 overflow-x-auto pb-2 hide-scrollbar">
                {clips.map((clip, index) => (
                  <motion.button
                    key={`thumb-${clip.id}-${index}`}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                    onClick={() => {
                      setSelectedClipIndex(index);
                      loadClip(index);
                    }}
                    className={`flex-shrink-0 relative group ${
                      activeClipIndex === index ? 'ring-2 ring-purple-500' : ''
                    }`}
                  >
                    <div className="w-24 h-16 rounded-lg overflow-hidden bg-slate-800">
                      {clip.thumbnail_url ? (
                        <img 
                          src={clip.thumbnail_url} 
                          alt="" 
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full bg-gradient-to-br from-purple-900 to-slate-900" />
                      )}
                    </div>
                    <div className="absolute top-1 left-1 px-1.5 py-0.5 bg-black/70 rounded text-white text-[10px] font-bold">
                      {index + 1}
                    </div>
                  </motion.button>
                ))}
              </div>
            </div>

            {/* Controls */}
            <div className="flex items-center gap-3">
              <button className="w-10 h-10 rounded-full bg-slate-800 hover:bg-slate-700 flex items-center justify-center text-white transition-colors">
                <Volume2 size={18} />
              </button>
              <button className="w-10 h-10 rounded-full bg-slate-800 hover:bg-slate-700 flex items-center justify-center text-white transition-colors">
                <Settings size={18} />
              </button>
              <button className="w-10 h-10 rounded-full bg-slate-800 hover:bg-slate-700 flex items-center justify-center text-white transition-colors">
                <Maximize size={18} />
              </button>
            </div>
          </div>
        </div>

        {/* Available Videos Library */}
        <div className="bg-slate-950 border-t border-slate-800 p-6">
          <h3 className="text-white font-bold mb-4 flex items-center gap-2">
            <div className="w-1 h-6 bg-gradient-to-b from-purple-500 to-pink-500 rounded-full" />
            Available Videos
          </h3>

          <Droppable droppableId="available" direction="horizontal">
            {(provided, snapshot) => (
              <div
                {...provided.droppableProps}
                ref={provided.innerRef}
                className={`flex gap-3 overflow-x-auto pb-2 hide-scrollbar ${
                  snapshot.isDraggingOver ? 'opacity-50' : ''
                }`}
              >
                {availableVideos.map((video, index) => (
                  <Draggable key={video.id} draggableId={`available-${video.id}`} index={index}>
                    {(provided, snapshot) => (
                      <div
                        ref={provided.innerRef}
                        {...provided.draggableProps}
                        {...provided.dragHandleProps}
                        className={`flex-shrink-0 ${snapshot.isDragging ? 'opacity-50' : ''}`}
                      >
                        <div className="w-32 h-20 rounded-lg overflow-hidden bg-slate-800 cursor-grab active:cursor-grabbing hover:ring-2 hover:ring-purple-500 transition-all group relative">
                          {video.thumbnail_url ? (
                            <img 
                              src={video.thumbnail_url} 
                              alt={video.name} 
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div className="w-full h-full bg-gradient-to-br from-purple-900 to-slate-900 flex items-center justify-center">
                              <Play size={24} className="text-white/30" />
                            </div>
                          )}
                          <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                            <p className="text-white text-xs font-bold">Drag to add</p>
                          </div>
                          <div className="absolute bottom-1 right-1 px-1.5 py-0.5 bg-black/70 rounded text-white text-[10px] font-bold">
                            {video.duration || 8}s
                          </div>
                        </div>
                      </div>
                    )}
                  </Draggable>
                ))}
                {provided.placeholder}
              </div>
            )}
          </Droppable>
        </div>

        <style>{`
          .hide-scrollbar::-webkit-scrollbar {
            display: none;
          }
          .hide-scrollbar {
            -ms-overflow-style: none;
            scrollbar-width: none;
          }
        `}</style>
      </div>
    </DragDropContext>
  );
}