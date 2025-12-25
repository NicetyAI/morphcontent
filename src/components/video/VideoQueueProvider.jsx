import React, { createContext, useContext, useEffect, useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import toast from 'react-hot-toast';

const VideoQueueContext = createContext();

export function VideoQueueProvider({ children }) {
  const queryClient = useQueryClient();
  const [hasNotified, setHasNotified] = useState(new Set());

  // Fetch pending/processing videos
  const { data: queuedVideos = [] } = useQuery({
    queryKey: ['videoQueue'],
    queryFn: async () => {
      const allVideos = await base44.entities.GeneratedVideo.list('-created_date', 50);
      return allVideos.filter(v => ['pending', 'processing'].includes(v.status));
    },
    refetchInterval: 10000, // Poll every 10 seconds
    initialData: []
  });

  // Check video status mutation
  const checkStatusMutation = useMutation({
    mutationFn: async (video) => {
      let response;
      
      // Handle different models
      if (video.model.includes('sora')) {
        response = await base44.functions.invoke('checkSoraVideoStatus', {
          taskId: video.task_id
        });
      } else {
        response = await base44.functions.invoke('checkVeoVideoStatus', {
          taskId: video.task_id
        });
      }

      if (response.data?.status === 'completed' && response.data.videoUrl) {
        await base44.entities.GeneratedVideo.update(video.id, {
          status: 'completed',
          video_url: response.data.videoUrl,
          thumbnail_url: response.data.thumbnailUrl,
          duration: response.data.duration
        });

        // Show success notification
        if (!hasNotified.has(video.id)) {
          toast.success(`Video "${video.prompt?.substring(0, 30)}..." is ready!`, {
            duration: 5000,
            action: {
              label: 'View',
              onClick: () => {
                const element = document.getElementById(`video-${video.id}`);
                if (element) element.scrollIntoView({ behavior: 'smooth' });
              }
            }
          });
          setHasNotified(prev => new Set([...prev, video.id]));
        }

        return { success: true, completed: true };
      } else if (response.data?.status === 'failed') {
        await base44.entities.GeneratedVideo.update(video.id, {
          status: 'failed',
          error_message: response.data.error || 'Video generation failed'
        });

        if (!hasNotified.has(video.id)) {
          toast.error(`Video generation failed: ${response.data.error || 'Unknown error'}`, {
            duration: 5000
          });
          setHasNotified(prev => new Set([...prev, video.id]));
        }

        return { success: false, completed: true };
      }

      return { success: true, completed: false };
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['videoQueue'] });
      queryClient.invalidateQueries({ queryKey: ['generatedVideos'] });
    }
  });

  // Auto-check status for queued videos
  useEffect(() => {
    if (queuedVideos.length > 0) {
      queuedVideos.forEach(video => {
        checkStatusMutation.mutate(video);
      });
    }
  }, [queuedVideos.length]);

  const addToQueue = async (videoData) => {
    try {
      const video = await base44.entities.GeneratedVideo.create(videoData);
      queryClient.invalidateQueries({ queryKey: ['videoQueue'] });
      
      toast.success('Video added to rendering queue!', {
        duration: 3000
      });
      
      return video;
    } catch (error) {
      toast.error('Failed to add video to queue');
      throw error;
    }
  };

  const retryVideo = async (videoId) => {
    try {
      await base44.entities.GeneratedVideo.update(videoId, {
        status: 'pending',
        error_message: null
      });
      
      queryClient.invalidateQueries({ queryKey: ['videoQueue'] });
      toast.success('Video added back to queue');
    } catch (error) {
      toast.error('Failed to retry video');
    }
  };

  const cancelVideo = async (videoId) => {
    try {
      await base44.entities.GeneratedVideo.update(videoId, {
        status: 'failed',
        error_message: 'Cancelled by user'
      });
      
      queryClient.invalidateQueries({ queryKey: ['videoQueue'] });
      toast.success('Video cancelled');
    } catch (error) {
      toast.error('Failed to cancel video');
    }
  };

  const value = {
    queuedVideos,
    addToQueue,
    retryVideo,
    cancelVideo,
    isChecking: checkStatusMutation.isPending
  };

  return (
    <VideoQueueContext.Provider value={value}>
      {children}
    </VideoQueueContext.Provider>
  );
}

export function useVideoQueue() {
  const context = useContext(VideoQueueContext);
  if (!context) {
    throw new Error('useVideoQueue must be used within VideoQueueProvider');
  }
  return context;
}