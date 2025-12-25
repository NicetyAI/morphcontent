import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Video, Download, Clock, CheckCircle, AlertCircle, RefreshCw, Plus } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import ExtendVideoDialog from './ExtendVideoDialog';

export default function GeneratedVideosList() {
  const [extendingVideo, setExtendingVideo] = useState(null);
  const [autoDownloaded, setAutoDownloaded] = useState(new Set());
  const queryClient = useQueryClient();

  const { data: videos = [], isLoading } = useQuery({
    queryKey: ['generatedVideos'],
    queryFn: () => base44.entities.GeneratedVideo.list('-created_date', 20),
    refetchInterval: false, // Managed by VideoQueueProvider
    initialData: []
  });

  // Auto-download completed videos
  React.useEffect(() => {
    videos.forEach(video => {
      if (video.status === 'completed' && video.video_url && !autoDownloaded.has(video.id)) {
        // Mark as downloaded
        setAutoDownloaded(prev => new Set([...prev, video.id]));
      }
    });
  }, [videos]);

  const checkStatusMutation = useMutation({
    mutationFn: async (video) => {
      const response = await base44.functions.invoke('checkVeoVideoStatus', {
        taskId: video.task_id
      });
      
      if (response.data.status === 'completed' && response.data.videoUrl) {
        await base44.entities.GeneratedVideo.update(video.id, {
          status: 'completed',
          video_url: response.data.videoUrl,
          thumbnail_url: response.data.thumbnailUrl
        });
      } else if (response.data.status === 'failed') {
        await base44.entities.GeneratedVideo.update(video.id, {
          status: 'failed',
          error_message: response.data.error || 'Video generation failed'
        });
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['generatedVideos'] });
    }
  });

  const getStatusIcon = (status) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="text-green-500" size={16} />;
      case 'failed':
        return <AlertCircle className="text-red-500" size={16} />;
      case 'processing':
      case 'pending':
        return <Clock className="text-blue-500 animate-pulse" size={16} />;
      default:
        return <Clock className="text-slate-400" size={16} />;
    }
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

  if (videos.length === 0) {
    return (
      <div className="bg-white rounded-2xl p-8 border border-slate-200 text-center">
        <Video size={32} className="text-slate-300 mx-auto mb-3" />
        <p className="text-sm text-slate-500">No videos generated yet</p>
        <p className="text-xs text-slate-400 mt-1">Start generating your first AI video</p>
      </div>
    );
  }

  return (
    <>
      <div className="space-y-3">
        {videos.map(video => (
          <motion.div
            key={video.id}
            id={`video-${video.id}`}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-xl p-4 border border-slate-200 hover:shadow-md transition-all"
          >
            <div className="flex items-start gap-4">
              {/* Thumbnail or placeholder */}
              <div className="w-20 h-20 rounded-lg bg-slate-100 flex-shrink-0 overflow-hidden">
                {video.thumbnail_url ? (
                  <img src={video.thumbnail_url} alt="Thumbnail" className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <Video className="text-slate-400" size={24} />
                  </div>
                )}
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  {getStatusIcon(video.status)}
                  <h4 className="font-bold text-slate-900 truncate">
                    {video.prompt?.substring(0, 50)}...
                  </h4>
                </div>
                
                <div className="flex flex-wrap gap-2 mb-2">
                  <span className="px-2 py-0.5 bg-blue-50 text-blue-700 rounded-full text-[10px] font-semibold">
                    {video.model}
                  </span>
                  <span className="px-2 py-0.5 bg-purple-50 text-purple-700 rounded-full text-[10px] font-semibold">
                    {video.aspect_ratio}
                  </span>
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                    video.status === 'completed' ? 'bg-green-50 text-green-700' :
                    video.status === 'failed' ? 'bg-red-50 text-red-700' :
                    'bg-slate-50 text-slate-700'
                  }`}>
                    {video.status}
                  </span>
                </div>

                {video.error_message && (
                  <p className="text-xs text-red-600 mb-2">{video.error_message}</p>
                )}

                <div className="flex gap-2">
                  {video.status === 'completed' && video.video_url && (
                    <>
                      <a
                        href={video.video_url}
                        download
                        className="text-xs font-bold text-pink-600 hover:underline flex items-center gap-1"
                      >
                        <Download size={12} />
                        Download
                      </a>
                      <button
                        onClick={() => setExtendingVideo(video)}
                        className="text-xs font-bold text-blue-600 hover:underline flex items-center gap-1"
                      >
                        <Plus size={12} />
                        Extend Video
                      </button>
                    </>
                  )}
                  
                  {['processing', 'pending'].includes(video.status) && (
                    <button
                      onClick={() => checkStatusMutation.mutate(video)}
                      disabled={checkStatusMutation.isPending}
                      className="text-xs font-bold text-slate-600 hover:underline flex items-center gap-1"
                    >
                      <RefreshCw size={12} className={checkStatusMutation.isPending ? 'animate-spin' : ''} />
                      Check Status
                    </button>
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      <ExtendVideoDialog
        video={extendingVideo}
        onClose={() => setExtendingVideo(null)}
      />
    </>
  );
}