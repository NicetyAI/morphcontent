import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { 
  TrendingUp, 
  Eye, 
  Search,
  BookOpen,
  Loader2,
  RefreshCw,
  Lightbulb,
  ChevronDown,
  ChevronUp,
  CheckCircle2
} from 'lucide-react';
import { base44 } from '@/api/base44Client';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible';

export default function BlogKPIPanel({ content, sectionTitle, onApplySuggestion }) {
  const [kpis, setKpis] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [showReadabilitySuggestions, setShowReadabilitySuggestions] = useState(false);
  const [showSEOSuggestions, setShowSEOSuggestions] = useState(false);
  const [applyingIndex, setApplyingIndex] = useState(null);

  useEffect(() => {
    if (content) {
      analyzeContent();
    }
  }, [content]);

  const analyzeContent = async () => {
    if (!content || content.length < 50) return;
    
    setIsAnalyzing(true);
    try {
      const { data: result } = await base44.functions.invoke('analyzeContentKPIs', {
        content: content,
        title: sectionTitle
      });
      setKpis(result);
    } catch (error) {
      console.error('KPI analysis failed:', error);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const getScoreColor = (score) => {
    if (score >= 80) return 'text-green-600 bg-green-50';
    if (score >= 60) return 'text-amber-600 bg-amber-50';
    return 'text-red-600 bg-red-50';
  };

  const getScoreLabel = (score) => {
    if (score >= 80) return 'Excellent';
    if (score >= 60) return 'Good';
    return 'Needs Work';
  };

  const handleApplySuggestion = async (suggestion, type, index) => {
    if (!onApplySuggestion) return;
    
    setApplyingIndex(`${type}-${index}`);
    try {
      await onApplySuggestion(suggestion, type);
      
      // Remove the applied suggestion from the list
      if (type === 'readability') {
        setKpis(prev => ({
          ...prev,
          readability_suggestions: prev.readability_suggestions.filter((_, i) => i !== index)
        }));
      } else if (type === 'seo') {
        setKpis(prev => ({
          ...prev,
          seo_recommendations: prev.seo_recommendations.filter((_, i) => i !== index)
        }));
      }
    } catch (error) {
      console.error('Failed to apply suggestion:', error);
    } finally {
      setApplyingIndex(null);
    }
  };

  if (!content || content.length < 50) {
    return null;
  }

  return (
    <Card className="p-4 bg-gradient-to-br from-indigo-50 to-blue-50 border-indigo-100">
      <div className="flex items-center justify-between mb-4">
        <h4 className="text-sm font-semibold text-gray-900 flex items-center gap-2">
          <TrendingUp className="w-4 h-4 text-indigo-600" />
          Content Performance Insights
        </h4>
        <Button
          size="sm"
          variant="ghost"
          onClick={analyzeContent}
          disabled={isAnalyzing}
          className="h-7 text-xs"
        >
          {isAnalyzing ? (
            <Loader2 className="w-3 h-3 animate-spin" />
          ) : (
            <RefreshCw className="w-3 h-3" />
          )}
        </Button>
      </div>

      {isAnalyzing ? (
        <div className="flex items-center justify-center py-8">
          <Loader2 className="w-6 h-6 text-indigo-500 animate-spin" />
        </div>
      ) : kpis ? (
        <div className="grid grid-cols-2 gap-3">
          {/* Readability Score */}
          <div className="bg-white rounded-lg p-3 border border-gray-100">
            <div className="flex items-center gap-2 mb-2">
              <BookOpen className="w-4 h-4 text-gray-500" />
              <span className="text-xs font-medium text-gray-600">Readability</span>
            </div>
            <div className="flex items-baseline gap-2">
              <span className={`text-2xl font-bold ${getScoreColor(kpis.readability_score).split(' ')[0]}`}>
                {kpis.readability_score}
              </span>
              <span className="text-xs text-gray-500">/ 100</span>
            </div>
            <span className={`inline-block mt-1 text-xs px-2 py-0.5 rounded-full ${getScoreColor(kpis.readability_score)}`}>
              {getScoreLabel(kpis.readability_score)}
            </span>
          </div>

          {/* SEO Score */}
          <div className="bg-white rounded-lg p-3 border border-gray-100">
            <div className="flex items-center gap-2 mb-2">
              <Search className="w-4 h-4 text-gray-500" />
              <span className="text-xs font-medium text-gray-600">SEO Score</span>
            </div>
            <div className="flex items-baseline gap-2">
              <span className={`text-2xl font-bold ${getScoreColor(kpis.seo_score).split(' ')[0]}`}>
                {kpis.seo_score}
              </span>
              <span className="text-xs text-gray-500">/ 100</span>
            </div>
            <span className={`inline-block mt-1 text-xs px-2 py-0.5 rounded-full ${getScoreColor(kpis.seo_score)}`}>
              {getScoreLabel(kpis.seo_score)}
            </span>
          </div>

          {/* Engagement Potential */}
          <div className="bg-white rounded-lg p-3 border border-gray-100">
            <div className="flex items-center gap-2 mb-2">
              <Eye className="w-4 h-4 text-gray-500" />
              <span className="text-xs font-medium text-gray-600">Engagement</span>
            </div>
            <div className="flex items-baseline gap-2">
              <span className={`text-2xl font-bold ${getScoreColor(kpis.engagement_score).split(' ')[0]}`}>
                {kpis.engagement_score}
              </span>
              <span className="text-xs text-gray-500">/ 100</span>
            </div>
            <span className={`inline-block mt-1 text-xs px-2 py-0.5 rounded-full ${getScoreColor(kpis.engagement_score)}`}>
              {getScoreLabel(kpis.engagement_score)}
            </span>
          </div>

          {/* Word Count */}
          <div className="bg-white rounded-lg p-3 border border-gray-100">
            <div className="flex items-center gap-2 mb-2">
              <TrendingUp className="w-4 h-4 text-gray-500" />
              <span className="text-xs font-medium text-gray-600">Word Count</span>
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-bold text-gray-900">
                {kpis.word_count}
              </span>
            </div>
            <span className="text-xs text-gray-500 mt-1 block">
              {kpis.reading_time} min read
            </span>
          </div>
        </div>
      ) : (
        <div className="text-center py-4 text-sm text-gray-500">
          Click refresh to analyze content
        </div>
      )}

      {/* Readability Suggestions */}
      {kpis?.readability_suggestions && kpis.readability_suggestions.length > 0 && (
        <Collapsible
          open={showReadabilitySuggestions}
          onOpenChange={setShowReadabilitySuggestions}
          className="mt-4 pt-4 border-t border-indigo-100"
        >
          <CollapsibleTrigger className="w-full flex items-center justify-between text-xs font-medium text-gray-700 hover:text-gray-900 transition-colors">
            <div className="flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-indigo-600" />
              <span>Readability Improvements ({kpis.readability_suggestions.length})</span>
            </div>
            {showReadabilitySuggestions ? (
              <ChevronUp className="w-4 h-4 text-gray-500" />
            ) : (
              <ChevronDown className="w-4 h-4 text-gray-500" />
            )}
          </CollapsibleTrigger>
          <CollapsibleContent className="mt-3 space-y-2">
            {kpis.readability_suggestions.map((suggestion, idx) => (
              <div key={idx} className="flex items-start gap-2 bg-white rounded p-3 border border-blue-100 hover:border-blue-200 transition-colors group">
                <CheckCircle2 className="w-4 h-4 text-blue-600 flex-shrink-0 mt-0.5" />
                <div className="flex-1">
                  <p className="text-xs text-gray-700 leading-relaxed">{suggestion}</p>
                </div>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => handleApplySuggestion(suggestion, 'readability', idx)}
                  disabled={applyingIndex === `readability-${idx}`}
                  className="h-6 px-2 text-xs opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  {applyingIndex === `readability-${idx}` ? (
                    <Loader2 className="w-3 h-3 animate-spin" />
                  ) : (
                    'Apply'
                  )}
                </Button>
              </div>
            ))}
          </CollapsibleContent>
        </Collapsible>
      )}

      {/* SEO Suggestions */}
      {kpis?.seo_recommendations && kpis.seo_recommendations.length > 0 && (
        <Collapsible
          open={showSEOSuggestions}
          onOpenChange={setShowSEOSuggestions}
          className="mt-4 pt-4 border-t border-indigo-100"
        >
          <CollapsibleTrigger className="w-full flex items-center justify-between text-xs font-medium text-gray-700 hover:text-gray-900 transition-colors">
            <div className="flex items-center gap-2">
              <Search className="w-4 h-4 text-indigo-600" />
              <span>SEO Recommendations ({kpis.seo_recommendations.length})</span>
            </div>
            {showSEOSuggestions ? (
              <ChevronUp className="w-4 h-4 text-gray-500" />
            ) : (
              <ChevronDown className="w-4 h-4 text-gray-500" />
            )}
          </CollapsibleTrigger>
          <CollapsibleContent className="mt-3 space-y-3">
            {kpis.seo_recommendations.map((recommendation, idx) => (
              <div key={idx} className="flex items-start gap-2 bg-white rounded p-3 border border-green-100 hover:border-green-200 transition-colors group">
                <CheckCircle2 className="w-4 h-4 text-green-600 flex-shrink-0 mt-0.5" />
                <div className="flex-1">
                  <p className="text-xs text-gray-700 leading-relaxed">{recommendation}</p>
                </div>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => handleApplySuggestion(recommendation, 'seo', idx)}
                  disabled={applyingIndex === `seo-${idx}`}
                  className="h-6 px-2 text-xs opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  {applyingIndex === `seo-${idx}` ? (
                    <Loader2 className="w-3 h-3 animate-spin" />
                  ) : (
                    'Apply'
                  )}
                </Button>
              </div>
            ))}
            
            {/* LSI Keywords */}
            {kpis.lsi_keywords && kpis.lsi_keywords.length > 0 && (
              <div className="bg-white rounded p-2 border border-green-100">
                <p className="text-xs font-medium text-gray-700 mb-2 flex items-center gap-1">
                  <Lightbulb className="w-3 h-3 text-green-600" />
                  LSI Keywords to Include:
                </p>
                <div className="flex flex-wrap gap-1">
                  {kpis.lsi_keywords.map((keyword, idx) => (
                    <span key={idx} className="text-xs bg-green-50 text-green-700 px-2 py-1 rounded border border-green-200">
                      {keyword}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Suggested Meta Description */}
            {kpis.suggested_meta_description && (
              <div className="bg-white rounded p-2 border border-green-100">
                <p className="text-xs font-medium text-gray-700 mb-1">Suggested Meta Description:</p>
                <p className="text-xs text-gray-600 italic leading-relaxed">"{kpis.suggested_meta_description}"</p>
              </div>
            )}
          </CollapsibleContent>
        </Collapsible>
      )}

      {/* Top Keywords */}
      {kpis?.top_keywords && kpis.top_keywords.length > 0 && (
        <div className="mt-4 pt-4 border-t border-indigo-100">
          <p className="text-xs font-medium text-gray-600 mb-2">Top Keywords</p>
          <div className="flex flex-wrap gap-1">
            {kpis.top_keywords.map((keyword, idx) => (
              <span key={idx} className="text-xs bg-indigo-100 text-indigo-700 px-2 py-1 rounded">
                {keyword}
              </span>
            ))}
          </div>
        </div>
      )}
    </Card>
  );
}