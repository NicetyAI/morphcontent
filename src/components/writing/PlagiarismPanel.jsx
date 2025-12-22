import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { 
  Shield, 
  ShieldCheck, 
  ShieldAlert,
  Loader2,
  Search
} from 'lucide-react';
import PlagiarismResult from './PlagiarismResult';

export default function PlagiarismPanel({ 
  results, 
  isChecking, 
  onCheck,
  onRephrase,
  hasText,
  overallScore 
}) {
  const getScoreColor = (score) => {
    if (score >= 80) return 'text-red-600';
    if (score >= 50) return 'text-orange-600';
    if (score >= 20) return 'text-yellow-600';
    return 'text-emerald-600';
  };

  const getProgressColor = (score) => {
    if (score >= 80) return 'bg-red-500';
    if (score >= 50) return 'bg-orange-500';
    if (score >= 20) return 'bg-yellow-500';
    return 'bg-emerald-500';
  };

  const getScoreIcon = (score) => {
    if (score >= 50) return ShieldAlert;
    if (score > 0) return Shield;
    return ShieldCheck;
  };

  const ScoreIcon = getScoreIcon(overallScore);

  return (
    <div className="h-full flex flex-col bg-gray-50/50 rounded-2xl border border-gray-100">
      {/* Header */}
      <div className="p-5 border-b border-gray-100">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
            <Shield className="w-5 h-5 text-purple-500" />
            Plagiarism Check
          </h2>
          <Button
            onClick={onCheck}
            disabled={isChecking || !hasText}
            size="sm"
            className="bg-purple-600 hover:bg-purple-700 text-white rounded-lg"
          >
            {isChecking ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Checking...
              </>
            ) : (
              <>
                <Search className="w-4 h-4 mr-2" />
                Check
              </>
            )}
          </Button>
        </div>

        {/* Overall Score */}
        {overallScore !== null && !isChecking && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="space-y-3"
          >
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Overall Similarity</span>
              <div className="flex items-center gap-2">
                <ScoreIcon className={`w-5 h-5 ${getScoreColor(overallScore)}`} />
                <span className={`text-2xl font-bold ${getScoreColor(overallScore)}`}>
                  {overallScore}%
                </span>
              </div>
            </div>
            <div className="relative">
              <Progress value={overallScore} className="h-2 bg-gray-200" />
              <div 
                className={`absolute top-0 left-0 h-2 rounded-full transition-all ${getProgressColor(overallScore)}`}
                style={{ width: `${overallScore}%` }}
              />
            </div>
            {overallScore === 0 && (
              <p className="text-xs text-emerald-600 font-medium">
                ✓ No plagiarism detected - content appears original
              </p>
            )}
            {overallScore > 0 && overallScore < 20 && (
              <p className="text-xs text-yellow-600 font-medium">
                Minor similarity detected - review flagged sections
              </p>
            )}
            {overallScore >= 20 && overallScore < 50 && (
              <p className="text-xs text-orange-600 font-medium">
                Moderate similarity - consider rephrasing highlighted content
              </p>
            )}
            {overallScore >= 50 && (
              <p className="text-xs text-red-600 font-medium">
                High similarity detected - significant rephrasing needed
              </p>
            )}
          </motion.div>
        )}
      </div>

      {/* Results List */}
      <ScrollArea className="flex-1 p-4">
        <AnimatePresence mode="popLayout">
          {!hasText ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex flex-col items-center justify-center h-64 text-center px-6"
            >
              <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center mb-4">
                <Shield className="w-7 h-7 text-gray-400" />
              </div>
              <p className="text-gray-500 text-sm leading-relaxed">
                Add text to check for plagiarism against online sources and ensure originality.
              </p>
            </motion.div>
          ) : isChecking ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex flex-col items-center justify-center h-64 text-center"
            >
              <Loader2 className="w-10 h-10 text-purple-500 animate-spin mb-4" />
              <p className="text-gray-600 font-medium">Scanning for plagiarism...</p>
              <p className="text-gray-400 text-sm mt-1">Checking against online sources</p>
            </motion.div>
          ) : overallScore === null ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex flex-col items-center justify-center h-64 text-center px-6"
            >
              <div className="w-16 h-16 rounded-full bg-purple-50 flex items-center justify-center mb-4">
                <ShieldCheck className="w-8 h-8 text-purple-500" />
              </div>
              <p className="text-gray-900 font-medium mb-1">Ready to Check</p>
              <p className="text-gray-500 text-sm">
                Click "Check" to scan for plagiarism
              </p>
            </motion.div>
          ) : results.length === 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex flex-col items-center justify-center h-64 text-center px-6"
            >
              <div className="w-16 h-16 rounded-full bg-emerald-50 flex items-center justify-center mb-4">
                <ShieldCheck className="w-8 h-8 text-emerald-500" />
              </div>
              <p className="text-gray-900 font-medium mb-1">All Clear!</p>
              <p className="text-gray-500 text-sm">
                No plagiarism detected. Your content appears to be original.
              </p>
            </motion.div>
          ) : (
            <div className="space-y-3">
              {results.map((result, index) => (
                <PlagiarismResult
                  key={result.id}
                  result={result}
                  onRephrase={onRephrase}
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