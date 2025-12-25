import React, { useState } from 'react';
import { Lightbulb, RefreshCw, TrendingUp, Zap, Copy, Check } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { motion } from 'framer-motion';

export default function ContentIdeasGenerator({ industry, platforms, onUseIdea }) {
  const [ideas, setIdeas] = useState(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [copiedId, setCopiedId] = useState(null);

  const handleGenerate = async () => {
    setIsGenerating(true);
    try {
      const { data } = await base44.functions.invoke('generateVideoContentIdeas', {
        industry,
        platforms,
        count: 5
      });
      setIdeas(data);
    } catch (error) {
      console.error('Failed to generate ideas:', error);
      alert('Failed to generate content ideas. Please try again.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleCopy = (text, id) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Lightbulb size={18} className="text-pink-600" />
          <h3 className="text-sm font-bold text-slate-800 uppercase">AI Content Ideas</h3>
        </div>
        <button
          onClick={handleGenerate}
          disabled={isGenerating}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold transition-all ${
            isGenerating
              ? 'bg-slate-100 text-slate-400'
              : 'bg-pink-50 text-pink-700 hover:bg-pink-100'
          }`}
        >
          <RefreshCw size={14} className={isGenerating ? 'animate-spin' : ''} />
          {isGenerating ? 'Generating...' : 'Generate Ideas'}
        </button>
      </div>

      {ideas && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-3"
        >
          {ideas.ideas?.map((idea, index) => (
            <div
              key={index}
              className="bg-white rounded-2xl p-5 border border-slate-200 hover:shadow-md transition-all"
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-pink-500 to-rose-500 text-white flex items-center justify-center text-xs font-bold">
                    {index + 1}
                  </div>
                  <h4 className="font-bold text-slate-900">{idea.topic}</h4>
                </div>
                {idea.trending && (
                  <div className="flex items-center gap-1 px-2 py-1 bg-amber-50 text-amber-700 rounded-full text-xs font-bold">
                    <TrendingUp size={12} />
                    Trending
                  </div>
                )}
              </div>

              <div className="space-y-4">
                {/* Hook */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-bold text-slate-400 uppercase">Hook Idea</p>
                    <button
                      onClick={() => handleCopy(idea.hook, `hook-${index}`)}
                      className="text-slate-400 hover:text-pink-600 transition-colors"
                    >
                      {copiedId === `hook-${index}` ? (
                        <Check size={14} className="text-green-600" />
                      ) : (
                        <Copy size={14} />
                      )}
                    </button>
                  </div>
                  <p className="text-sm text-slate-700 bg-slate-50 rounded-lg p-3 font-medium">
                    "{idea.hook}"
                  </p>
                </div>

                {/* Script Angle */}
                <div className="space-y-2">
                  <p className="text-xs font-bold text-slate-400 uppercase">Script Angle</p>
                  <p className="text-sm text-slate-600 leading-relaxed">{idea.script_angle}</p>
                </div>

                {/* Visual Concepts */}
                <div className="space-y-2">
                  <p className="text-xs font-bold text-slate-400 uppercase">Visual Concepts</p>
                  <div className="flex flex-wrap gap-2">
                    {idea.visual_concepts?.map((concept, i) => (
                      <span
                        key={i}
                        className="px-3 py-1 bg-purple-50 text-purple-700 rounded-full text-xs font-semibold"
                      >
                        {concept}
                      </span>
                    ))}
                  </div>
                </div>

                {/* CTA */}
                <div className="space-y-2">
                  <p className="text-xs font-bold text-slate-400 uppercase">Call to Action</p>
                  <p className="text-sm text-slate-700 font-semibold">{idea.cta}</p>
                </div>
              </div>

              {onUseIdea && (
                <button
                  onClick={() => onUseIdea(idea)}
                  className="w-full mt-4 py-2 bg-gradient-to-r from-pink-600 to-rose-500 text-white rounded-xl font-bold text-sm hover:shadow-lg transition-all"
                >
                  <Zap size={14} className="inline mr-1" />
                  Use This Idea
                </button>
              )}
            </div>
          ))}
        </motion.div>
      )}

      {!ideas && !isGenerating && (
        <div className="bg-white rounded-2xl p-8 border border-slate-200 text-center">
          <Lightbulb size={32} className="text-slate-300 mx-auto mb-3" />
          <p className="text-sm text-slate-500">
            Click "Generate Ideas" to get AI-powered content suggestions
          </p>
        </div>
      )}
    </div>
  );
}