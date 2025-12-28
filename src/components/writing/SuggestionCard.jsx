import React from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { 
  CheckCircle2, 
  Sparkles, 
  Type, 
  Lightbulb,
  ArrowRight,
  BookOpen,
  Shuffle,
  Zap
} from 'lucide-react';

const typeConfig = {
  grammar: {
    icon: Type,
    color: 'bg-rose-50 text-rose-600 border-rose-200',
    badge: 'bg-rose-100 text-rose-700',
    label: 'Grammar'
  },
  style: {
    icon: Sparkles,
    color: 'bg-indigo-50 text-indigo-600 border-indigo-200',
    badge: 'bg-indigo-100 text-indigo-700',
    label: 'Style'
  },
  clarity: {
    icon: Lightbulb,
    color: 'bg-amber-50 text-amber-600 border-amber-200',
    badge: 'bg-amber-100 text-amber-700',
    label: 'Clarity'
  },
  vocabulary: {
    icon: BookOpen,
    color: 'bg-emerald-50 text-emerald-600 border-emerald-200',
    badge: 'bg-emerald-100 text-emerald-700',
    label: 'Vocabulary'
  },
  structure: {
    icon: Shuffle,
    color: 'bg-cyan-50 text-cyan-600 border-cyan-200',
    badge: 'bg-cyan-100 text-cyan-700',
    label: 'Structure'
  },
  passive_voice: {
    icon: Zap,
    color: 'bg-violet-50 text-violet-600 border-violet-200',
    badge: 'bg-violet-100 text-violet-700',
    label: 'Passive Voice'
  }
};

export default function SuggestionCard({ suggestion, onApply, index }) {
  const config = typeConfig[suggestion.type] || typeConfig.style;
  const Icon = config.icon;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, x: -20 }}
      transition={{ delay: index * 0.05, duration: 0.3 }}
      className={`p-4 rounded-xl border ${config.color} transition-all duration-300 hover:shadow-md`}
    >
      <div className="flex items-start gap-3">
        <div className="p-2 rounded-lg bg-white/60">
          <Icon className="w-4 h-4" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-2">
            <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${config.badge}`}>
              {config.label}
            </span>
          </div>
          
          <p className="text-sm text-gray-700 mb-3 leading-relaxed">
            {typeof suggestion.explanation === 'string' ? suggestion.explanation : 
             (suggestion.explanation?.text || suggestion.explanation?.content || 'Suggestion explanation')}
          </p>

          {suggestion.original && suggestion.replacement && (
            <div className="space-y-2 mb-3">
              <div className="flex items-start gap-2 text-sm">
                <span className="text-xs text-gray-500 mt-1 flex-shrink-0">Before:</span>
                <span className="line-through text-gray-500 bg-gray-100 px-2 py-1 rounded flex-1">
                  {typeof suggestion.original === 'string' ? suggestion.original : 
                   (suggestion.original?.text || suggestion.original?.content || String(suggestion.original))}
                </span>
              </div>
              <div className="flex items-start gap-2 text-sm">
                <span className="text-xs text-emerald-600 font-medium mt-1 flex-shrink-0">After:</span>
                <span className="text-gray-900 font-medium bg-emerald-50 px-2 py-1 rounded border border-emerald-200 flex-1">
                  {typeof suggestion.replacement === 'string' ? suggestion.replacement : 
                   (suggestion.replacement?.text || suggestion.replacement?.content || String(suggestion.replacement))}
                </span>
              </div>
            </div>
          )}

          {suggestion.alternatives && suggestion.alternatives.length > 0 && (
            <div className="mb-3">
              <p className="text-xs text-gray-600 font-medium mb-2">Alternative options:</p>
              <div className="space-y-1">
                {suggestion.alternatives.slice(0, 3).map((alt, idx) => {
                  const altText = typeof alt === 'string' ? alt : 
                                 (alt?.text || alt?.content || JSON.stringify(alt));
                  return (
                    <div
                      key={idx}
                      className="text-sm text-gray-700 bg-white px-2 py-1.5 rounded border border-gray-200 hover:border-gray-300 cursor-pointer transition-colors"
                      onClick={() => {
                        const modifiedSuggestion = { ...suggestion, replacement: altText };
                        suggestion.replacement = altText;
                      }}
                    >
                      • {altText}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          <Button
            size="sm"
            variant="ghost"
            onClick={() => onApply(suggestion)}
            className="h-8 text-xs font-medium hover:bg-white/80"
          >
            <CheckCircle2 className="w-3.5 h-3.5 mr-1.5" />
            Apply Fix
          </Button>
        </div>
      </div>
    </motion.div>
  );
}