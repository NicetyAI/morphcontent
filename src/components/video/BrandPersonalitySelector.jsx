import React from 'react';
import { motion } from 'framer-motion';
import { Sparkles, Info } from 'lucide-react';
import { BRAND_ARCHETYPES } from './BrandPersonalityConfig';

export default function BrandPersonalitySelector({ 
  selectedArchetype, 
  onSelect,
  showDetails = true 
}) {
  const archetype = BRAND_ARCHETYPES[selectedArchetype];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <label className="text-sm font-bold text-slate-700 uppercase tracking-tight flex items-center gap-2">
          <Sparkles size={16} className="text-pink-600" />
          Brand Personality
        </label>
        <div className="group relative">
          <Info size={14} className="text-slate-400 cursor-help" />
          <div className="absolute right-0 top-6 w-64 bg-slate-900 text-white text-xs rounded-lg p-3 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-50">
            Brand personality affects visual style, pacing, music, transitions, and overall vibe of your video.
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2">
        {Object.values(BRAND_ARCHETYPES).map((arch) => (
          <button
            key={arch.id}
            onClick={() => onSelect(arch.id)}
            className={`p-3 rounded-xl border text-left transition-all ${
              selectedArchetype === arch.id
                ? 'bg-pink-50 border-pink-300 text-pink-700'
                : 'bg-white border-slate-200 hover:bg-slate-50'
            }`}
          >
            <div className="flex items-center gap-2 mb-1">
              <span className="text-lg">{arch.icon}</span>
              <span className="text-xs font-bold">{arch.name}</span>
            </div>
            <p className="text-[10px] text-slate-500 leading-tight">{arch.description}</p>
          </button>
        ))}
      </div>

      {showDetails && archetype && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          className="bg-gradient-to-br from-pink-50 to-purple-50 rounded-xl p-4 border border-pink-200 space-y-3"
        >
          <div className="flex items-center gap-2 text-pink-700 font-bold text-sm">
            <span className="text-xl">{archetype.icon}</span>
            <span>{archetype.name} Archetype</span>
          </div>

          <div className="space-y-2 text-xs">
            <div>
              <span className="font-semibold text-slate-700">Examples: </span>
              <span className="text-slate-600">{archetype.examples}</span>
            </div>

            <div>
              <span className="font-semibold text-slate-700">Visual Style: </span>
              <span className="text-slate-600">{archetype.visualStyle.aesthetic.replace(/_/g, ' ')}</span>
            </div>

            <div>
              <span className="font-semibold text-slate-700">Mood: </span>
              <span className="text-slate-600">{archetype.visualStyle.mood}</span>
            </div>

            <div>
              <span className="font-semibold text-slate-700">Pacing: </span>
              <span className="text-slate-600">{archetype.pacing.rhythm}</span>
            </div>

            <div>
              <span className="font-semibold text-slate-700">Music: </span>
              <span className="text-slate-600">{archetype.music.genre}</span>
            </div>

            <div>
              <span className="font-semibold text-slate-700">Voiceover: </span>
              <span className="text-slate-600">{archetype.voiceover.tone}</span>
            </div>

            <div className="pt-2 border-t border-pink-200">
              <span className="font-semibold text-slate-700 block mb-1">Color Palette:</span>
              <div className="flex gap-1">
                {archetype.visualStyle.colorPalette.slice(0, 4).map((color, idx) => (
                  <div
                    key={idx}
                    className="w-8 h-8 rounded-lg border border-white shadow-sm"
                    style={{ backgroundColor: color }}
                    title={color}
                  />
                ))}
              </div>
            </div>

            <div className="pt-2 border-t border-pink-200">
              <span className="font-semibold text-slate-700 block mb-1">Key Principles:</span>
              <ul className="space-y-0.5 text-slate-600">
                {archetype.principles.slice(0, 3).map((principle, idx) => (
                  <li key={idx} className="flex items-start gap-1">
                    <span className="text-pink-500">•</span>
                    <span>{principle}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
}