import React, { useState } from 'react';
import { Sparkles, Wand2, Check, RefreshCw } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { motion } from 'framer-motion';

export default function VideoConceptGenerator({ industry, contentType, onUseConcept, initialConcept = '', onConceptChange }) {
  const [concept, setConcept] = useState(initialConcept);
  const [generatedConcept, setGeneratedConcept] = useState(null);
  const [isGenerating, setIsGenerating] = useState(false);

  // Update concept when initialConcept prop changes
  React.useEffect(() => {
    if (initialConcept) {
      setConcept(initialConcept);
    }
  }, [initialConcept]);

  const handleGenerate = async () => {
    if (!concept.trim()) {
      alert('Please describe your video concept first');
      return;
    }

    setIsGenerating(true);
    try {
      const { data } = await base44.functions.invoke('generateVideoConceptDetails', {
        concept: concept.trim(),
        industry,
        contentType
      });
      setGeneratedConcept(data);
    } catch (error) {
      console.error('Failed to generate concept details:', error);
      alert('Failed to generate concept details. Please try again.');
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <label className="text-sm font-bold text-slate-700 uppercase tracking-tight flex items-center gap-2">
          <Wand2 size={16} className="text-pink-600" /> AI Concept Generator
        </label>
        <p className="text-xs text-slate-500">
          Describe your video idea and AI will generate detailed production specs
        </p>
      </div>

      <div className="space-y-3">
        <textarea
          value={concept}
          onChange={(e) => {
            setConcept(e.target.value);
            onConceptChange?.(e.target.value);
          }}
          placeholder="E.g., Show a customer unboxing our new product and being amazed by its features..."
          rows={3}
          className="w-full bg-white border border-slate-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-pink-500/20 focus:border-pink-500 outline-none transition-all resize-none"
        />

        <button
          onClick={handleGenerate}
          disabled={isGenerating || !concept.trim()}
          className={`w-full py-3 rounded-xl flex items-center justify-center gap-2 font-bold text-sm transition-all ${
            isGenerating || !concept.trim()
              ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
              : 'bg-gradient-to-r from-purple-600 to-pink-600 text-white hover:shadow-lg'
          }`}
        >
          {isGenerating ? (
            <>
              <RefreshCw size={16} className="animate-spin" />
              Generating...
            </>
          ) : (
            <>
              <Sparkles size={16} />
              Generate Production Details
            </>
          )}
        </button>
      </div>

      {generatedConcept && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-2xl p-5 border-2 border-purple-200 space-y-4"
        >
          <div className="flex items-center justify-between">
            <h4 className="font-bold text-slate-900 flex items-center gap-2">
              <Check size={16} className="text-green-600" />
              Production Specs Generated
            </h4>
          </div>

          <div className="space-y-3">
            {/* Character Description */}
            <div className="bg-white/70 rounded-lg p-3">
              <p className="text-xs font-bold text-purple-600 uppercase mb-1">Character</p>
              <p className="text-sm text-slate-700">{generatedConcept.character_description}</p>
            </div>

            {/* Location */}
            <div className="bg-white/70 rounded-lg p-3">
              <p className="text-xs font-bold text-purple-600 uppercase mb-1">Location/Background</p>
              <p className="text-sm text-slate-700">{generatedConcept.location_background}</p>
            </div>

            {/* Scenes */}
            <div className="bg-white/70 rounded-lg p-3">
              <p className="text-xs font-bold text-purple-600 uppercase mb-1">Number of Scenes</p>
              <p className="text-sm text-slate-700">{generatedConcept.number_of_scenes} scenes</p>
            </div>

            {/* Style */}
            <div className="bg-white/70 rounded-lg p-3">
              <p className="text-xs font-bold text-purple-600 uppercase mb-1">Recommended Style</p>
              <div className="flex flex-wrap gap-2">
                <span className="px-3 py-1 bg-purple-100 text-purple-700 rounded-full text-xs font-semibold">
                  {generatedConcept.video_style}
                </span>
                <span className="px-3 py-1 bg-pink-100 text-pink-700 rounded-full text-xs font-semibold">
                  {generatedConcept.music_style}
                </span>
                <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-xs font-semibold">
                  {generatedConcept.pacing}
                </span>
              </div>
            </div>

            {/* Key Moments */}
            {generatedConcept.key_moments && generatedConcept.key_moments.length > 0 && (
              <div className="bg-white/70 rounded-lg p-3">
                <p className="text-xs font-bold text-purple-600 uppercase mb-2">Key Moments</p>
                <ul className="space-y-1">
                  {generatedConcept.key_moments.map((moment, i) => (
                    <li key={i} className="text-xs text-slate-600 flex items-start gap-2">
                      <span className="text-purple-500">•</span>
                      {moment}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          <button
            onClick={() => onUseConcept(generatedConcept)}
            className="w-full py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-xl font-bold text-sm hover:shadow-lg transition-all flex items-center justify-center gap-2"
          >
            <Sparkles size={16} />
            Use This Concept
          </button>
        </motion.div>
      )}
    </div>
  );
}