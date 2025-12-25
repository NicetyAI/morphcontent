import React, { createContext, useContext, useCallback } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { toast } from 'react-hot-toast';

const ImageQueueContext = createContext(null);

export function ImageQueueProvider({ children }) {
  const queryClient = useQueryClient();

  // Fetch all pending images and auto-refresh every 5 seconds
  const { data: pendingImages = [] } = useQuery({
    queryKey: ['imageQueue'],
    queryFn: async () => {
      const images = await base44.entities.MediaImage.filter({ status: 'pending' });
      return images;
    },
    refetchInterval: (data) => {
      // Only poll if there are pending images
      return data && data.length > 0 ? 5000 : false;
    },
    initialData: [],
  });

  // Check status mutation
  const checkStatusMutation = useMutation({
    mutationFn: async (mediaImageId) => {
      const { data } = await base44.functions.invoke('checkImageStatus', { mediaImageId });
      return data;
    },
    onSuccess: (data, mediaImageId) => {
      if (data.status === 'completed') {
        toast.success('Image generated successfully!');
        queryClient.invalidateQueries({ queryKey: ['imageQueue'] });
        queryClient.invalidateQueries({ queryKey: ['mediaImages'] });
      } else if (data.status === 'failed') {
        toast.error(`Image generation failed: ${data.error_message || 'Unknown error'}`);
        queryClient.invalidateQueries({ queryKey: ['imageQueue'] });
        queryClient.invalidateQueries({ queryKey: ['mediaImages'] });
      }
      // If status is 'pending', do nothing - it will be checked again on next interval
    },
    onError: (error) => {
      console.error('Error checking image status:', error);
      // Don't mark as failed - just log and let it retry on next interval
    },
  });

  // Auto-check pending images
  React.useEffect(() => {
    if (pendingImages.length > 0) {
      pendingImages.forEach((image) => {
        // Check each pending image
        checkStatusMutation.mutate(image.id);
      });
    }
  }, [pendingImages.length]); // Only trigger when count changes

  // Add new image to queue
  const addToQueue = useCallback((mediaImageId) => {
    queryClient.invalidateQueries({ queryKey: ['imageQueue'] });
    toast.success('Image generation started. Check Media Library for updates.');
  }, [queryClient]);

  return (
    <ImageQueueContext.Provider value={{ pendingImages, addToQueue }}>
      {children}
    </ImageQueueContext.Provider>
  );
}

export function useImageQueue() {
  const context = useContext(ImageQueueContext);
  if (!context) {
    throw new Error('useImageQueue must be used within ImageQueueProvider');
  }
  return context;
}