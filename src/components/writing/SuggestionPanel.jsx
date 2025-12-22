import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Button } from '@/components/ui/button';
import { 
  Sparkles, 
  CheckCircle, 
  Loader2,
  Wand2
} from 'lucide-react';
import SuggestionCard from './SuggestionCard';

export default function SuggestionPanel({ 
  suggestions, 
  isAnalyzing, 
  onApply, 
  onAnalyze,
  hasText 
}) {
  const grammarCount = suggestions.filter(s => s.type === 'grammar').length;
  const styleCount = suggestions.filter(s => s.type === 'style').length;
  const clarityCount = suggestions.filter(s => s.type === 'clarity').length;

  return (
    <div className="h-full flex flex-col bg-gray-50/50 rounded-2xl border border-gray-100">
      {/* Header */}
      <div className="p-5 border-b border-gray-100">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-indigo-500" />
            AI Suggestions
          </h2>
          <Button
            onClick={onAnalyze}
            disabled={isAnalyzing || !hasText}
            size="sm"
            className="bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg"
          >
            {isAnalyzing ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Analyzing...
              </>
            ) : (
              <>
                <Wand2 className="w-4 h-4 mr-2" />
                Analyze
              </>
            )}
          </Button>
        </div>

        {/* Summary Stats */}
        {suggestions.length > 0 && (
          <div className="flex gap-3">
            {grammarCount > 0 && (
              <span className="text-xs px-2.5 py-1 rounded-full bg-rose-100 text-rose-700">
                {grammarCount} grammar
              </span>
            )}
            {styleCount > 0 && (
              <span className="text-xs px-2.5 py-1 rounded-full bg-indigo-100 text-indigo-700">
                {styleCount} style
              </span>
            )}
            {clarityCount > 0 && (
              <span className="text-xs px-2.5 py-1 rounded-full bg-amber-100 text-amber-700">
                {clarityCount} clarity
              </span>
            )}
          </div>
        )}
      </div>

      {/* Suggestions List */}
      <ScrollArea className="flex-1 p-4">
        <AnimatePresence mode="popLayout">
          {!hasText ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex flex-col items-center justify-center h-64 text-center px-6"
            >
              <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center mb-4">
                <Sparkles className="w-7 h-7 text-gray-400" />
              </div>
              <p className="text-gray-500 text-sm leading-relaxed">
                Start writing or paste your text to get AI-powered suggestions for improving your content.
              </p>
            </motion.div>
          ) : isAnalyzing ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex flex-col items-center justify-center h-64 text-center"
            >
              <Loader2 className="w-10 h-10 text-indigo-500 animate-spin mb-4" />
              <p className="text-gray-600 font-medium">Analyzing your writing...</p>
              <p className="text-gray-400 text-sm mt-1">This usually takes a few seconds</p>
            </motion.div>
          ) : suggestions.length === 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex flex-col items-center justify-center h-64 text-center px-6"
            >
              <div className="w-16 h-16 rounded-full bg-emerald-50 flex items-center justify-center mb-4">
                <CheckCircle className="w-8 h-8 text-emerald-500" />
              </div>
              <p className="text-gray-900 font-medium mb-1">Looking great!</p>
              <p className="text-gray-500 text-sm">
                Click "Analyze" to check for improvements.
              </p>
            </motion.div>
          ) : (
            <div className="space-y-3">
              {suggestions.map((suggestion, index) => (
                <SuggestionCard
                  key={suggestion.id}
                  suggestion={suggestion}
                  onApply={onApply}
                  index={index}
                />
              ))}
            </div>
          )}
        </AnimatePresence>
      </ScrollArea>
    </div>
  );
}