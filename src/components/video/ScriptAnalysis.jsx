import React from 'react';
import { motion } from 'framer-motion';
import { TrendingUp, CheckCircle, AlertTriangle, Lightbulb, Target, Zap } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function ScriptAnalysis({ analysis, onApplyImprovement }) {
  if (!analysis) return null;

  const getGradeColor = (grade) => {
    if (grade.startsWith('A')) return 'text-green-600 bg-green-50 border-green-200';
    if (grade.startsWith('B')) return 'text-blue-600 bg-blue-50 border-blue-200';
    if (grade.startsWith('C')) return 'text-yellow-600 bg-yellow-50 border-yellow-200';
    return 'text-red-600 bg-red-50 border-red-200';
  };

  const getScoreColor = (score) => {
    if (score >= 80) return 'bg-green-500';
    if (score >= 60) return 'bg-blue-500';
    if (score >= 40) return 'bg-yellow-500';
    return 'bg-red-500';
  };

  const categories = [
    { key: 'hook_effectiveness', label: 'Hook Effectiveness', icon: Zap },
    { key: 'pacing_structure', label: 'Pacing & Structure', icon: TrendingUp },
    { key: 'value_clarity', label: 'Value Clarity', icon: Target },
    { key: 'cta_effectiveness', label: 'CTA Effectiveness', icon: CheckCircle },
    { key: 'brand_voice_alignment', label: 'Brand Voice', icon: AlertTriangle },
    { key: 'platform_optimization', label: 'Platform Optimization', icon: TrendingUp },
    { key: 'emotional_engagement', label: 'Emotional Impact', icon: Lightbulb }
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      {/* Overall Score Card */}
      <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-2xl p-6 border-2 border-purple-200">
        <div className="flex items-start justify-between mb-4">
          <div>
            <h3 className="text-lg font-bold text-slate-900 mb-1">Engagement Analysis</h3>
            <p className="text-sm text-slate-600">
              {typeof analysis.summary === 'string' ? analysis.summary : 
               (analysis.summary?.text || analysis.summary?.content || 'Analysis summary')}
            </p>
          </div>
          <div className={`px-4 py-2 rounded-xl border-2 font-bold text-2xl ${getGradeColor(analysis.overall_grade)}`}>
            {analysis.overall_grade}
          </div>
        </div>
        
        <div className="flex items-center gap-3">
          <div className="flex-1 bg-slate-200 rounded-full h-3 overflow-hidden">
            <div 
              className={`h-full ${getScoreColor(analysis.overall_score)} transition-all duration-1000`}
              style={{ width: `${analysis.overall_score}%` }}
            />
          </div>
          <span className="text-2xl font-bold text-slate-900">{analysis.overall_score}</span>
        </div>

        {/* Engagement Predictions */}
        {analysis.engagement_prediction && (
          <div className="grid grid-cols-2 gap-3 mt-4">
            <div className="bg-white rounded-lg p-3 border border-purple-200">
              <p className="text-xs text-slate-500 mb-1">Watch Time</p>
              <p className="text-sm font-semibold text-slate-900">{analysis.engagement_prediction.estimated_watch_time}</p>
            </div>
            <div className="bg-white rounded-lg p-3 border border-purple-200">
              <p className="text-xs text-slate-500 mb-1">Completion Rate</p>
              <p className="text-sm font-semibold text-slate-900">{analysis.engagement_prediction.estimated_completion_rate}</p>
            </div>
            <div className="bg-white rounded-lg p-3 border border-purple-200">
              <p className="text-xs text-slate-500 mb-1">Viral Potential</p>
              <p className="text-sm font-semibold text-slate-900">{analysis.engagement_prediction.viral_potential}</p>
            </div>
            <div className="bg-white rounded-lg p-3 border border-purple-200">
              <p className="text-xs text-slate-500 mb-1">Audience Fit</p>
              <p className="text-sm font-semibold text-slate-900">{analysis.engagement_prediction.target_audience_fit}</p>
            </div>
          </div>
        )}
      </div>

      {/* Top Improvements */}
      {analysis.top_improvements?.length > 0 && (
        <div className="bg-white rounded-2xl p-6 border-2 border-amber-200">
          <div className="flex items-center gap-2 mb-4">
            <Lightbulb className="text-amber-600" size={20} />
            <h4 className="text-base font-bold text-slate-900">Top 3 High-Impact Improvements</h4>
          </div>
          <div className="space-y-3">
            {analysis.top_improvements.map((improvement, index) => (
              <div key={index} className="bg-amber-50 rounded-xl p-4 border border-amber-200">
                <div className="flex items-start justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <span className="w-6 h-6 rounded-full bg-amber-600 text-white text-xs font-bold flex items-center justify-center">
                      {typeof improvement.priority === 'string' || typeof improvement.priority === 'number' ? improvement.priority : index + 1}
                    </span>
                    <span className="text-xs font-semibold text-amber-700 uppercase">
                      {typeof improvement.category === 'string' ? improvement.category : 'General'}
                    </span>
                  </div>
                  <span className="text-xs px-2 py-1 bg-amber-600 text-white rounded-full font-semibold">
                    {typeof improvement.impact === 'string' ? improvement.impact : 'Medium'}
                  </span>
                </div>
                <p className="text-sm font-semibold text-slate-900 mb-2">
                  {typeof improvement.issue === 'string' ? improvement.issue : 'No issue description'}
                </p>
                <div className="bg-white rounded-lg p-3 mb-2 border border-amber-200">
                  <p className="text-xs text-slate-500 mb-1">Current:</p>
                  <p className="text-sm text-slate-700 line-through">
                    {typeof improvement.current === 'string' ? improvement.current : 'N/A'}
                  </p>
                </div>
                <div className="bg-green-50 rounded-lg p-3 border border-green-200">
                  <p className="text-xs text-green-600 mb-1 font-semibold">Improved:</p>
                  <p className="text-sm text-slate-900 font-medium">
                    {typeof improvement.improved === 'string' ? improvement.improved : 'N/A'}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Detailed Breakdown */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200">
        <h4 className="text-base font-bold text-slate-900 mb-4">Detailed Analysis</h4>
        <div className="space-y-4">
          {categories.map(({ key, label, icon: Icon }) => {
            const data = analysis.analysis?.[key];
            if (!data) return null;

            return (
              <div key={key} className="border-b border-slate-100 last:border-0 pb-4 last:pb-0">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <Icon size={16} className="text-slate-600" />
                    <span className="text-sm font-semibold text-slate-900">{label}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-24 bg-slate-200 rounded-full h-2 overflow-hidden">
                      <div 
                        className={`h-full ${getScoreColor(data.score)}`}
                        style={{ width: `${data.score}%` }}
                      />
                    </div>
                    <span className="text-sm font-bold text-slate-900 w-8 text-right">{data.score}</span>
                  </div>
                </div>

                {data.strengths?.length > 0 && (
                  <div className="mb-2">
                    <p className="text-xs font-semibold text-green-600 mb-1">✓ Strengths:</p>
                    <ul className="text-xs text-slate-700 space-y-0.5 ml-4">
                      {data.strengths.map((strength, i) => {
                        const text = typeof strength === 'string' ? strength : 
                                    (strength?.text || strength?.content || JSON.stringify(strength));
                        return (
                          <li key={i} className="list-disc">
                            {text}
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                )}

                {data.weaknesses?.length > 0 && (
                  <div className="mb-2">
                    <p className="text-xs font-semibold text-amber-600 mb-1">⚠ Weaknesses:</p>
                    <ul className="text-xs text-slate-700 space-y-0.5 ml-4">
                      {data.weaknesses.map((weakness, i) => {
                        const text = typeof weakness === 'string' ? weakness : 
                                    (weakness?.text || weakness?.content || JSON.stringify(weakness));
                        return (
                          <li key={i} className="list-disc">
                            {text}
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                )}

                {data.recommendations?.length > 0 && (
                  <div>
                    <p className="text-xs font-semibold text-blue-600 mb-1">💡 Recommendations:</p>
                    <ul className="text-xs text-slate-700 space-y-0.5 ml-4">
                      {data.recommendations.map((rec, i) => {
                        const text = typeof rec === 'string' ? rec : 
                                    (rec?.text || rec?.content || JSON.stringify(rec));
                        return (
                          <li key={i} className="list-disc">
                            {text}
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </motion.div>
  );
}