import React from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { AlertTriangle, ExternalLink, Wand2 } from 'lucide-react';

export default function PlagiarismResult({ result, onRephrase, index }) {
  const getSeverityColor = (similarity) => {
    if (similarity >= 80) return 'bg-red-50 border-red-200 text-red-700';
    if (similarity >= 60) return 'bg-orange-50 border-orange-200 text-orange-700';
    return 'bg-yellow-50 border-yellow-200 text-yellow-700';
  };

  const getSeverityBadge = (similarity) => {
    if (similarity >= 80) return 'bg-red-100 text-red-800';
    if (similarity >= 60) return 'bg-orange-100 text-orange-800';
    return 'bg-yellow-100 text-yellow-800';
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, x: -20 }}
      transition={{ delay: index * 0.05, duration: 0.3 }}
      className={`p-4 rounded-xl border ${getSeverityColor(result.similarity_score)} transition-all duration-300 hover:shadow-md`}
    >
      <div className="flex items-start gap-3">
        <div className="p-2 rounded-lg bg-white/60">
          <AlertTriangle className="w-4 h-4" />
        </div>
        
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-3">
            <Badge className={`text-xs font-medium ${getSeverityBadge(result.similarity_score)}`}>
              {result.similarity_score}% Match
            </Badge>
            {result.source_url && (
              <a
                href={result.source_url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs text-gray-500 hover:text-gray-700 flex items-center gap-1"
              >
                <ExternalLink className="w-3 h-3" />
                Source
              </a>
            )}
          </div>

          <div className="bg-white/80 p-3 rounded-lg mb-3 border border-gray-200">
            <p className="text-sm text-gray-800 leading-relaxed font-medium">
              "{result.flagged_text}"
            </p>
          </div>

          {result.source_context && (
            <div className="mb-3">
              <p className="text-xs text-gray-500 mb-1">Similar to:</p>
              <p className="text-xs text-gray-600 italic bg-gray-50 p-2 rounded border border-gray-100">
                "{result.source_context}"
              </p>
            </div>
          )}

          {result.rephrased_suggestion && (
            <div className="mb-3 bg-emerald-50 p-3 rounded-lg border border-emerald-200">
              <p className="text-xs text-emerald-700 font-medium mb-1">✓ Suggested Rephrase:</p>
              <p className="text-sm text-emerald-900 leading-relaxed">
                "{result.rephrased_suggestion}"
              </p>
            </div>
          )}

          <div className="flex gap-2">
            {result.rephrased_suggestion && (
              <Button
                size="sm"
                variant="default"
                onClick={() => onRephrase(result)}
                className="h-8 text-xs font-medium bg-emerald-600 hover:bg-emerald-700"
              >
                Apply Rephrase
              </Button>
            )}
            {!result.rephrased_suggestion && (
              <Button
                size="sm"
                variant="outline"
                onClick={() => onRephrase(result)}
                className="h-8 text-xs font-medium"
              >
                <Wand2 className="w-3.5 h-3.5 mr-1.5" />
                Get Rephrase
              </Button>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
}