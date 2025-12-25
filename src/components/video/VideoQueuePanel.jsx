import React from 'react';
import { useVideoQueue } from './VideoQueueProvider';
import { Clock, Video, CheckCircle, AlertCircle, X, RotateCw, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function VideoQueuePanel() {
  const { queuedVideos, retryVideo, cancelVideo } = useVideoQueue();

  if (queuedVideos.length === 0) {
    return null;
  }

  const processingCount = queuedVideos.filter(v => v.status === 'processing').length;
  const pendingCount = queuedVideos.filter(v => v.status === 'pending').length;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="fixed bottom-6 right-6 w-96 bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden z-50"
    >
      {/* Header */}
      <div className="bg-gradient-to-r from-pink-600 to-rose-500 text-white px-4 py-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Video size={18} />
            <h3 className="font-bold text-sm">Rendering Queue</h3>
          </div>
          <div className="flex items-center gap-3 text-xs">
            <span className="px-2 py-0.5 bg-white/20 rounded-full">
              {processingCount} rendering
            </span>
            <span className="px-2 py-0.5 bg-white/20 rounded-full">
              {pendingCount} pending
            </span>
          </div>
        </div>
      </div>

      {/* Queue Items */}
      <div className="max-h-96 overflow-y-auto">
        <AnimatePresence mode="popLayout">
          {queuedVideos.map((video) => (
            <motion.div
              key={video.id}
              layout
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="border-b border-slate-100 last:border-b-0"
            >
              <div className="p-4 hover:bg-slate-50 transition-colors">
                <div className="flex items-start gap-3">
                  {/* Status Icon */}
                  <div className="flex-shrink-0 mt-1">
                    {video.status === 'processing' ? (
                      <Loader2 className="text-blue-600 animate-spin" size={20} />
                    ) : video.status === 'pending' ? (
                      <Clock className="text-orange-500" size={20} />
                    ) : (
                      <AlertCircle className="text-red-500" size={20} />
                    )}
                  </div>

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-slate-900 truncate">
                      {video.prompt?.substring(0, 50)}...
                    </p>
                    
                    <div className="flex flex-wrap gap-2 mt-1">
                      <span className="px-2 py-0.5 bg-blue-50 text-blue-700 rounded-full text-[10px] font-semibold">
                        {video.model}
                      </span>
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                        video.status === 'processing' 
                          ? 'bg-blue-50 text-blue-700' 
                          : 'bg-orange-50 text-orange-700'
                      }`}>
                        {video.status === 'processing' ? 'Rendering...' : 'In Queue'}
                      </span>
                    </div>

                    {/* Progress indicator */}
                    {video.status === 'processing' && (
                      <div className="mt-2 h-1 bg-slate-100 rounded-full overflow-hidden">
                        <div className="h-full bg-gradient-to-r from-pink-600 to-rose-500 animate-pulse" style={{ width: '60%' }} />
                      </div>
                    )}

                    {video.error_message && (
                      <p className="text-xs text-red-600 mt-1">{video.error_message}</p>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="flex gap-1">
                    {video.status === 'failed' && (
                      <button
                        onClick={() => retryVideo(video.id)}
                        className="p-1 hover:bg-slate-200 rounded transition-colors"
                        title="Retry"
                      >
                        <RotateCw size={14} className="text-slate-600" />
                      </button>
                    )}
                    <button
                      onClick={() => cancelVideo(video.id)}
                      className="p-1 hover:bg-slate-200 rounded transition-colors"
                      title="Cancel"
                    >
                      <X size={14} className="text-slate-600" />
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Footer */}
      <div className="bg-slate-50 px-4 py-2 text-xs text-slate-500 text-center border-t border-slate-200">
        Videos will be auto-downloaded when ready
      </div>
    </motion.div>
  );
}