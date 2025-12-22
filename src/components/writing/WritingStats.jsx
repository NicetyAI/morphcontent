import React from 'react';
import { Clock, FileText, BarChart3 } from 'lucide-react';

export default function WritingStats({ text }) {
  const words = text.trim() ? text.trim().split(/\s+/).length : 0;
  const characters = text.length;
  const sentences = text.split(/[.!?]+/).filter(s => s.trim()).length;
  const readingTime = Math.max(1, Math.ceil(words / 200));
  
  // Simple readability score (Flesch-Kincaid approximation)
  const avgWordsPerSentence = sentences > 0 ? words / sentences : 0;
  const avgCharsPerWord = words > 0 ? characters / words : 0;
  const readabilityScore = Math.min(100, Math.max(0, Math.round(100 - (avgWordsPerSentence * 1.5 + avgCharsPerWord * 5))));

  const getReadabilityLabel = (score) => {
    if (score >= 80) return { label: 'Very Easy', color: 'text-emerald-600' };
    if (score >= 60) return { label: 'Easy', color: 'text-green-600' };
    if (score >= 40) return { label: 'Moderate', color: 'text-amber-600' };
    if (score >= 20) return { label: 'Difficult', color: 'text-orange-600' };
    return { label: 'Very Difficult', color: 'text-red-600' };
  };

  const readability = getReadabilityLabel(readabilityScore);

  return (
    <div className="flex items-center gap-6 text-sm text-gray-500">
      <div className="flex items-center gap-2">
        <FileText className="w-4 h-4" />
        <span>{words.toLocaleString()} words</span>
      </div>
      <div className="flex items-center gap-2">
        <Clock className="w-4 h-4" />
        <span>{readingTime} min read</span>
      </div>
      {words > 10 && (
        <div className="flex items-center gap-2">
          <BarChart3 className="w-4 h-4" />
          <span className={readability.color}>{readability.label}</span>
        </div>
      )}
    </div>
  );
}