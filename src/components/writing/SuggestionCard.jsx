import React from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { 
  CheckCircle2, 
  Sparkles, 
  Type, 
  Lightbulb,
  ArrowRight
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
            {suggestion.explanation}
          </p>

          {suggestion.original && suggestion.replacement && (
            <div className="flex items-center gap-2 text-sm mb-3 flex-wrap">
              <span className="line-through text-gray-400 bg-gray-100 px-2 py-1 rounded">
                {suggestion.original}
              </span>
              <ArrowRight className="w-3 h-3 text-gray-400 flex-shrink-0" />
              <span className="text-gray-800 font-medium bg-white px-2 py-1 rounded border border-gray-200">
                {suggestion.replacement}
              </span>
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