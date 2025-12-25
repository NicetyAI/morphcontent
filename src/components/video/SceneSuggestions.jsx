import React from 'react';
import { motion } from 'framer-motion';
import { Sparkles, Plus, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function SceneSuggestions({ 
  scenes, 
  isGenerating, 
  onGenerate, 
  onAddScene, 
  contentType, 
  industry 
}) {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h4 className="text-sm font-bold text-slate-700 uppercase tracking-tight flex items-center gap-2">
          <Sparkles size={16} className="text-pink-600" />
          AI Scene Suggestions
        </h4>
        <Button
          size="sm"
          variant="outline"
          onClick={onGenerate}
          disabled={isGenerating}
          className="gap-2"
        >
          {isGenerating ? (
            <>
              <RefreshCw className="w-3 h-3 animate-spin" />
              Generating...
            </>
          ) : (
            <>
              <Sparkles className="w-3 h-3" />
              Generate Scenes
            </>
          )}
        </Button>
      </div>

      {scenes.length === 0 ? (
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-6 text-center">
          <p className="text-sm text-slate-500">
            Click "Generate Scenes" to get AI-powered scene suggestions based on your content type and industry
          </p>
        </div>
      ) : (
        <div className="space-y-2 max-h-[400px] overflow-y-auto">
          {scenes.map((scene, index) => (
            <motion.div
              key={scene.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="bg-white border border-slate-200 rounded-xl p-4 hover:border-pink-300 transition-all"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="w-6 h-6 bg-pink-100 text-pink-600 rounded-full flex items-center justify-center text-xs font-bold">
                      {index + 1}
                    </span>
                    <h5 className="font-semibold text-sm">{scene.title}</h5>
                    <span className="text-xs text-slate-400">{scene.duration}s</span>
                  </div>
                  <p className="text-xs text-slate-600 mb-2">{scene.description}</p>
                  <div className="flex flex-wrap gap-1">
                    <span className="text-xs bg-slate-100 px-2 py-0.5 rounded-full">
                      {scene.visualType}
                    </span>
                    {scene.textOverlay && (
                      <span className="text-xs bg-pink-50 text-pink-600 px-2 py-0.5 rounded-full">
                        Text: {scene.textOverlay}
                      </span>
                    )}
                  </div>
                </div>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => onAddScene(scene)}
                  className="gap-1 h-8"
                >
                  <Plus className="w-3 h-3" />
                  Add
                </Button>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}