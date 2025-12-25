import React, { useState } from 'react';
import { Sparkles, Copy, RefreshCw, Target, CheckCircle, ChevronDown } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import toast from 'react-hot-toast';

const OBJECTIVES = [
  'Drive sales',
  'Increase awareness',
  'Generate leads',
  'Boost engagement',
  'Drive traffic',
  'App installs',
  'Event registration'
];

export default function AdCopyAssistant({ 
  initialHeadline, 
  initialDescription, 
  platform, 
  industry,
  onCopySelect 
}) {
  const [mode, setMode] = useState('generate');
  const [headline, setHeadline] = useState(initialHeadline || '');
  const [description, setDescription] = useState(initialDescription || '');
  const [objective, setObjective] = useState('Drive sales');
  const [isGenerating, setIsGenerating] = useState(false);
  const [variations, setVariations] = useState([]);
  const [optimized, setOptimized] = useState(null);
  const [ctas, setCtas] = useState([]);
  const [copiedIndex, setCopiedIndex] = useState(null);

  const handleGenerate = async () => {
    if (!headline && mode === 'generate') {
      toast.error('Enter a headline first');
      return;
    }

    setIsGenerating(true);
    const loadingToast = toast.loading(`${mode === 'generate' ? 'Generating variations' : mode === 'optimize' ? 'Optimizing copy' : 'Generating CTAs'}...`);

    try {
      const response = await base44.functions.invoke('generateAdCopy', {
        headline,
        description,
        platform,
        industry,
        objective,
        mode
      });

      toast.dismiss(loadingToast);

      if (response.data?.success) {
        if (mode === 'generate') {
          setVariations(response.data.result.variations);
          toast.success('Generated variations!');
        } else if (mode === 'optimize') {
          setOptimized(response.data.result.optimized);
          toast.success('Copy optimized!');
        } else if (mode === 'cta') {
          setCtas(response.data.result.ctas);
          toast.success('CTAs generated!');
        }
      }
    } catch (error) {
      toast.dismiss(loadingToast);
      toast.error('Failed to generate: ' + error.message);
    } finally {
      setIsGenerating(false);
    }
  };

  const copyToClipboard = (text, index) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(index);
    toast.success('Copied!');
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  const handleSelectVariation = (variation) => {
    if (onCopySelect) {
      onCopySelect(variation.headline, variation.description);
    }
    setHeadline(variation.headline);
    setDescription(variation.description);
    toast.success('Applied to generator!');
  };

  return (
    <div className="space-y-4">
      {/* Header & Mode Selector */}
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-bold text-gray-800 uppercase tracking-tight flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-indigo-600" /> AI Copy Assistant
        </h3>
      </div>

      <div className="flex gap-2">
        <button
          onClick={() => setMode('generate')}
          className={`flex-1 py-2 px-3 rounded-lg text-xs font-bold transition-all ${
            mode === 'generate'
              ? 'bg-green-500 text-white'
              : 'glass border border-gray-300 text-gray-700 hover:bg-gray-50'
          }`}
        >
          Variations
        </button>
        <button
          onClick={() => setMode('optimize')}
          className={`flex-1 py-2 px-3 rounded-lg text-xs font-bold transition-all ${
            mode === 'optimize'
              ? 'bg-indigo-600 text-white'
              : 'glass border border-gray-300 text-gray-700 hover:bg-gray-50'
          }`}
        >
          Optimize
        </button>
        <button
          onClick={() => setMode('cta')}
          className={`flex-1 py-2 px-3 rounded-lg text-xs font-bold transition-all ${
            mode === 'cta'
              ? 'bg-indigo-600 text-white'
              : 'glass border border-gray-300 text-gray-700 hover:bg-gray-50'
          }`}
        >
          CTAs
        </button>
      </div>

      {/* Input Section */}
      <div className="space-y-2">
        <input
          type="text"
          value={headline}
          onChange={(e) => setHeadline(e.target.value)}
          placeholder="Enter your headline..."
          className="w-full glass border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
        />
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Enter description (optional)..."
          className="w-full glass border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 resize-none"
          rows={2}
        />
        
        {mode === 'cta' && (
          <div className="relative">
            <select
              value={objective}
              onChange={(e) => setObjective(e.target.value)}
              className="w-full glass border border-gray-300 rounded-lg px-3 py-2 text-sm appearance-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
            >
              {OBJECTIVES.map(obj => (
                <option key={obj} value={obj}>{obj}</option>
              ))}
            </select>
            <ChevronDown className="w-4 h-4 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-gray-400" />
          </div>
        )}
      </div>

      <button
        onClick={handleGenerate}
        disabled={isGenerating || (!headline && mode !== 'cta')}
        className="w-full py-2.5 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-lg text-xs font-bold flex items-center justify-center gap-2 hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {isGenerating ? (
          <>
            <RefreshCw className="w-3 h-3 animate-spin" />
            Generating...
          </>
        ) : (
          <>
            <Sparkles className="w-3 h-3" />
            {mode === 'generate' ? 'Generate Variations' : mode === 'optimize' ? 'Optimize Copy' : 'Generate CTAs'}
          </>
        )}
      </button>

      {/* Results */}
      {mode === 'generate' && variations.length > 0 && (
        <div className="space-y-2 max-h-96 overflow-y-auto">
          <p className="text-xs font-bold text-gray-600 uppercase">Generated Variations</p>
          {variations.map((variation, index) => (
            <div key={index} className="glass border border-gray-200 rounded-lg p-3 space-y-2 hover:border-indigo-300 transition-all">
              <div className="flex items-start justify-between gap-2">
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-bold text-gray-900">{variation.headline}</p>
                  <p className="text-xs text-gray-600 mt-1">{variation.description}</p>
                  <p className="text-[10px] text-indigo-600 mt-1 italic">{variation.angle}</p>
                </div>
                <button
                  onClick={() => copyToClipboard(`${variation.headline}\n${variation.description}`, `var-${index}`)}
                  className="p-1.5 hover:bg-gray-100 rounded transition-colors flex-shrink-0"
                >
                  {copiedIndex === `var-${index}` ? (
                    <CheckCircle className="w-3 h-3 text-green-600" />
                  ) : (
                    <Copy className="w-3 h-3 text-gray-400" />
                  )}
                </button>
              </div>
              <button
                onClick={() => handleSelectVariation(variation)}
                className="w-full py-1.5 bg-green-100 rounded text-xs font-bold hover:bg-green-200 transition-colors"
                style={{ color: '#000000' }}
              >
                Use This Copy
              </button>
            </div>
          ))}
        </div>
      )}

      {mode === 'optimize' && optimized && (
        <div className="glass border border-indigo-200 rounded-lg p-3 space-y-2">
          <div className="flex items-center justify-between">
            <p className="text-xs font-bold text-indigo-700 uppercase">Optimized for {platform}</p>
            <button
              onClick={() => copyToClipboard(`${optimized.headline}\n${optimized.description}`, 'opt')}
              className="p-1.5 hover:bg-gray-100 rounded transition-colors"
            >
              {copiedIndex === 'opt' ? (
                <CheckCircle className="w-3 h-3 text-green-600" />
              ) : (
                <Copy className="w-3 h-3 text-gray-400" />
              )}
            </button>
          </div>
          <p className="text-xs font-bold text-gray-900">{optimized.headline}</p>
          <p className="text-xs text-gray-600">{optimized.description}</p>
          <p className="text-[10px] text-gray-500 italic border-t border-gray-200 pt-2 mt-2">
            {optimized.changes}
          </p>
          <button
            onClick={() => {
              if (onCopySelect) onCopySelect(optimized.headline, optimized.description);
              setHeadline(optimized.headline);
              setDescription(optimized.description);
              toast.success('Applied optimized copy!');
            }}
            className="w-full py-1.5 bg-green-100 rounded text-xs font-bold hover:bg-green-200 transition-colors"
            style={{ color: '#000000' }}
          >
            Use Optimized Copy
          </button>
        </div>
      )}

      {mode === 'cta' && ctas.length > 0 && (
        <div className="space-y-2 max-h-96 overflow-y-auto">
          <p className="text-xs font-bold text-gray-600 uppercase">Suggested CTAs</p>
          <div className="grid grid-cols-1 gap-2">
            {ctas.map((cta, index) => (
              <button
                key={index}
                onClick={() => {
                  copyToClipboard(cta, `cta-${index}`);
                }}
                className="glass border border-gray-200 rounded-lg p-2 text-left hover:border-indigo-300 transition-all group"
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-medium text-gray-900 flex-1">{cta}</p>
                  {copiedIndex === `cta-${index}` ? (
                    <CheckCircle className="w-3 h-3 text-green-600" />
                  ) : (
                    <Copy className="w-3 h-3 text-gray-400 opacity-0 group-hover:opacity-100 transition-opacity" />
                  )}
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {((mode === 'generate' && variations.length === 0) || 
        (mode === 'optimize' && !optimized) || 
        (mode === 'cta' && ctas.length === 0)) && !isGenerating && (
        <div className="glass border border-gray-200 rounded-xl p-6 text-center">
          <Target className="w-8 h-8 text-gray-300 mx-auto mb-2" />
          <p className="text-xs text-gray-600 font-medium">
            {mode === 'generate' && 'Generate multiple copy variations'}
            {mode === 'optimize' && `Optimize your copy for ${platform}`}
            {mode === 'cta' && 'Get compelling CTA suggestions'}
          </p>
        </div>
      )}
    </div>
  );
}