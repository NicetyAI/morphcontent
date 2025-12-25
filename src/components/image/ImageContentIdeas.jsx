import React, { useState } from 'react';
import { Lightbulb, RefreshCw, Copy, CheckCircle } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import toast from 'react-hot-toast';

export default function ImageContentIdeas({ industry, platforms, creativeType, onUseIdea }) {
  const [ideas, setIdeas] = useState([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [copiedId, setCopiedId] = useState(null);

  const handleGenerate = async () => {
    if (!industry) {
      toast.error('Please select an industry first');
      return;
    }

    setIsGenerating(true);
    const loadingToast = toast.loading('Generating creative ideas...');

    try {
      const response = await base44.functions.invoke('generateImageContentIdeas', {
        industry,
        platforms,
        creativeType
      });

      toast.dismiss(loadingToast);

      if (response.data?.success) {
        setIdeas(response.data.ideas);
        toast.success('Ideas generated!');
      }
    } catch (error) {
      toast.dismiss(loadingToast);
      toast.error('Failed to generate ideas: ' + error.message);
    } finally {
      setIsGenerating(false);
    }
  };

  const copyHeadline = (headline, id) => {
    navigator.clipboard.writeText(headline);
    setCopiedId(id);
    toast.success('Headline copied!');
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-bold text-gray-800 uppercase tracking-tight flex items-center gap-2">
          <Lightbulb className="w-4 h-4 text-indigo-600" /> AI Content Ideas
        </h3>
        <button
          onClick={handleGenerate}
          disabled={isGenerating || !industry}
          className="px-4 py-2 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-lg text-xs font-bold flex items-center gap-2 hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isGenerating ? (
            <RefreshCw className="w-3 h-3 animate-spin" />
          ) : (
            <Lightbulb className="w-3 h-3" />
          )}
          Generate Ideas
        </button>
      </div>

      {ideas.length > 0 ? (
        <div className="space-y-3 max-h-96 overflow-y-auto">
          {ideas.map((idea, index) => (
            <div
              key={index}
              className="glass-strong border border-gray-200 rounded-xl p-4 hover:border-indigo-300 transition-all"
            >
              <div className="flex items-start justify-between mb-2">
                <h4 className="text-sm font-bold text-gray-900">{idea.title}</h4>
                {onUseIdea && (
                  <button
                    onClick={() => onUseIdea(idea)}
                    className="px-3 py-1 bg-indigo-100 rounded-lg text-[10px] font-bold hover:bg-indigo-200 transition-colors"
                    style={{ color: '#000000' }}
                  >
                    Use This
                  </button>
                )}
              </div>

              <div className="space-y-2">
                <div className="flex items-start gap-2">
                  <span className="text-[10px] font-bold text-gray-500 uppercase min-w-[60px]">
                    Headline:
                  </span>
                  <div className="flex-1 flex items-center justify-between gap-2">
                    <p className="text-xs font-semibold text-gray-800">"{idea.headline}"</p>
                    <button
                      onClick={() => copyHeadline(idea.headline, index)}
                      className="p-1 hover:bg-gray-100 rounded transition-colors"
                      title="Copy headline"
                    >
                      {copiedId === index ? (
                        <CheckCircle className="w-3 h-3 text-green-600" />
                      ) : (
                        <Copy className="w-3 h-3 text-gray-400" />
                      )}
                    </button>
                  </div>
                </div>

                <div className="flex items-start gap-2">
                  <span className="text-[10px] font-bold text-gray-500 uppercase min-w-[60px]">
                    Visual:
                  </span>
                  <p className="text-xs text-gray-600 flex-1">{idea.visual_description}</p>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-bold text-gray-500 uppercase min-w-[60px]">
                    Colors:
                  </span>
                  <span className="px-2 py-0.5 bg-purple-100 rounded-full text-[10px] font-semibold" style={{ color: '#000000' }}>
                    {idea.color_mood}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-bold text-gray-500 uppercase min-w-[60px]">
                    CTA:
                  </span>
                  <span className="px-2 py-0.5 bg-indigo-100 rounded-full text-[10px] font-semibold" style={{ color: '#000000' }}>
                    {idea.cta}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="glass border border-gray-200 rounded-xl p-8 text-center">
          <Lightbulb className="w-12 h-12 text-gray-300 mx-auto mb-3" />
          <p className="text-sm text-gray-600 font-medium">No ideas generated yet</p>
          <p className="text-xs text-gray-500 mt-1">
            Click "Generate Ideas" to get AI-powered creative concepts
          </p>
        </div>
      )}
    </div>
  );
}