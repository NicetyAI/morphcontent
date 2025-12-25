import React, { useState } from 'react';
import { X, Plus, Sparkles } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { useMutation, useQueryClient } from '@tanstack/react-query';

export default function ExtendVideoDialog({ video, onClose }) {
  const [prompt, setPrompt] = useState('');
  const [seeds, setSeeds] = useState('');
  const queryClient = useQueryClient();

  const extendMutation = useMutation({
    mutationFn: async () => {
      const response = await base44.functions.invoke('extendVeoVideo', {
        taskId: video.task_id,
        prompt: prompt.trim(),
        seeds: seeds ? parseInt(seeds) : undefined
      });

      // Create a new video record for the extension
      await base44.entities.GeneratedVideo.create({
        task_id: response.data.taskId,
        model: video.model,
        prompt: `Extension: ${prompt}`,
        generation_type: 'extension',
        aspect_ratio: video.aspect_ratio,
        status: 'pending',
        settings: {
          ...video.settings,
          originalTaskId: video.task_id,
          extensionPrompt: prompt
        }
      });

      return response;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['generatedVideos'] });
      onClose();
    }
  });

  const handleExtend = () => {
    if (!prompt.trim()) {
      alert('Please enter an extension prompt');
      return;
    }

    if (seeds && (parseInt(seeds) < 10000 || parseInt(seeds) > 99999)) {
      alert('Seeds must be between 10000 and 99999');
      return;
    }

    extendMutation.mutate();
  };

  if (!video) return null;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl p-6 max-w-lg w-full shadow-2xl">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <Plus size={20} className="text-blue-600" />
            Extend Video
          </h3>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600"
          >
            <X size={20} />
          </button>
        </div>

        <div className="space-y-4">
          {/* Original Video Info */}
          <div className="bg-slate-50 rounded-xl p-3 text-xs">
            <p className="font-semibold text-slate-700 mb-1">Original Video:</p>
            <p className="text-slate-600 line-clamp-2">{video.prompt}</p>
          </div>

          {/* Extension Prompt */}
          <div>
            <label className="text-xs font-bold text-slate-600 uppercase mb-2 block">
              Extension Description
            </label>
            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Describe how you want to extend the video. E.g., 'The person continues walking, then turns around and smiles at the camera'"
              rows={4}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none resize-none"
            />
            <p className="text-xs text-slate-500 mt-2">
              💡 Tip: Describe actions that naturally follow from the end of your original video
            </p>
          </div>

          {/* Seeds (Optional) */}
          <div>
            <label className="text-xs font-bold text-slate-600 uppercase mb-2 block">
              Seeds (Optional)
            </label>
            <input
              type="number"
              value={seeds}
              onChange={(e) => setSeeds(e.target.value)}
              placeholder="10000-99999"
              min="10000"
              max="99999"
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none"
            />
          </div>

          <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 text-xs text-blue-700">
            <p className="font-semibold mb-1">How Video Extension Works:</p>
            <ul className="space-y-1 ml-4">
              <li>• Analyzes your original video's content and style</li>
              <li>• Generates new content that seamlessly continues from the end</li>
              <li>• Maintains the same visual quality and consistency</li>
            </ul>
          </div>
        </div>

        <div className="flex gap-3 mt-6">
          <button
            onClick={onClose}
            className="flex-1 py-3 border border-slate-200 rounded-xl font-bold text-sm text-slate-700 hover:bg-slate-50"
          >
            Cancel
          </button>
          <button
            onClick={handleExtend}
            disabled={extendMutation.isPending}
            className="flex-1 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl font-bold text-sm hover:shadow-lg transition-all disabled:opacity-50"
          >
            {extendMutation.isPending ? (
              'Extending...'
            ) : (
              <>
                <Sparkles size={14} className="inline mr-1" />
                Extend Video
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}