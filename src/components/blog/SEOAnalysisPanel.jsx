import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import {
  Sparkles,
  Loader2,
  TrendingUp,
  Link2,
  FileText,
  Target,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
  Copy
} from 'lucide-react';
import { base44 } from '@/api/base44Client';

export default function SEOAnalysisPanel({ post, allPosts, onApplyRecommendation }) {
  const [analysis, setAnalysis] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const handleAnalyze = async () => {
    setIsAnalyzing(true);
    try {
      const allPostTitles = allPosts?.map(p => p.title) || [];
      
      const { data } = await base44.functions.invoke('analyzeSEOWithAPI', {
        title: post.title,
        content: post.content,
        keywords: post.seo_keywords || [],
        allPostTitles: allPostTitles
      });

      setAnalysis(data);
    } catch (error) {
      console.error('SEO analysis failed:', error);
      alert('Failed to analyze SEO. Please try again.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const getScoreColor = (score) => {
    if (score >= 80) return 'text-green-600 bg-green-50 border-green-200';
    if (score >= 60) return 'text-yellow-600 bg-yellow-50 border-yellow-200';
    return 'text-red-600 bg-red-50 border-red-200';
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
  };

  if (!analysis) {
    return (
      <Card className="border-2 border-indigo-200">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-indigo-600" />
            AI-Powered SEO Analysis
          </CardTitle>
          <CardDescription>
            Get detailed SERP insights, keyword recommendations, and optimization suggestions
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button
            onClick={handleAnalyze}
            disabled={isAnalyzing}
            className="w-full gap-2 bg-indigo-600 hover:bg-indigo-700"
          >
            {isAnalyzing ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Analyzing with Keywords Everywhere API...
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                Run SEO Analysis
              </>
            )}
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {/* Overall Score */}
      <Card className={`border-2 ${getScoreColor(analysis.overall_score)}`}>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Target className="w-5 h-5" />
              Overall SEO Score
            </CardTitle>
            <div className="text-3xl font-bold">{analysis.overall_score}/100</div>
          </div>
        </CardHeader>
      </Card>

      {/* Quick Wins */}
      {analysis.quick_wins && analysis.quick_wins.length > 0 && (
        <Card className="border-2 border-green-200 bg-green-50/50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-green-700">
              <CheckCircle2 className="w-5 h-5" />
              Quick Wins
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2">
              {analysis.quick_wins.map((win, idx) => (
                <li key={idx} className="flex items-start gap-2 text-sm text-green-700">
                  <span className="text-green-500 mt-0.5">•</span>
                  {win}
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}

      <ScrollArea className="h-[500px]">
        <div className="space-y-4 pr-4">
          {/* Keyword Optimization */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Target className="w-5 h-5 text-indigo-600" />
                Keyword Optimization
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs text-gray-500 mb-1">Primary Keyword</p>
                  <Badge variant="outline" className="text-sm">
                    {analysis.keyword_optimization.primary_keyword}
                  </Badge>
                </div>
                <div>
                  <p className="text-xs text-gray-500 mb-1">Current Density</p>
                  <Badge variant="outline" className="text-sm">
                    {analysis.keyword_optimization.keyword_density}
                  </Badge>
                </div>
              </div>

              {analysis.keyword_optimization.related_keywords?.length > 0 && (
                <div>
                  <p className="text-xs text-gray-500 mb-2">Related Keywords to Target</p>
                  <div className="flex flex-wrap gap-2">
                    {analysis.keyword_optimization.related_keywords.map((kw, idx) => (
                      <Badge key={idx} className="bg-indigo-100 text-indigo-700">
                        {kw}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}

              <div>
                <p className="text-xs font-medium text-gray-700 mb-2">Recommendations</p>
                <ul className="space-y-2">
                  {analysis.keyword_optimization.recommendations.map((rec, idx) => (
                    <li key={idx} className="flex items-start gap-2 text-sm">
                      <AlertCircle className="w-4 h-4 text-indigo-600 mt-0.5 flex-shrink-0" />
                      {rec}
                    </li>
                  ))}
                </ul>
              </div>
            </CardContent>
          </Card>

          {/* Meta Optimization */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="w-5 h-5 text-purple-600" />
                Meta Tag Optimization
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-3">
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <p className="text-xs font-medium text-gray-700">Suggested Title Tag</p>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => copyToClipboard(analysis.meta_optimization.suggested_title)}
                      className="h-6 gap-1"
                    >
                      <Copy className="w-3 h-3" />
                    </Button>
                  </div>
                  <div className="bg-gray-50 rounded p-3 border border-gray-200">
                    <p className="text-sm font-medium">{analysis.meta_optimization.suggested_title}</p>
                    <p className="text-xs text-gray-500 mt-1">{analysis.meta_optimization.title_analysis}</p>
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <p className="text-xs font-medium text-gray-700">Suggested Meta Description</p>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => copyToClipboard(analysis.meta_optimization.suggested_description)}
                      className="h-6 gap-1"
                    >
                      <Copy className="w-3 h-3" />
                    </Button>
                  </div>
                  <div className="bg-gray-50 rounded p-3 border border-gray-200">
                    <p className="text-sm">{analysis.meta_optimization.suggested_description}</p>
                    <p className="text-xs text-gray-500 mt-1">{analysis.meta_optimization.description_analysis}</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Internal Linking */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Link2 className="w-5 h-5 text-blue-600" />
                Internal Linking
                <Badge className={getScoreColor(analysis.internal_linking.score)}>
                  {analysis.internal_linking.score}/100
                </Badge>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {analysis.internal_linking.suggested_links?.length > 0 && (
                <div>
                  <p className="text-xs font-medium text-gray-700 mb-2">Suggested Links</p>
                  <div className="space-y-2">
                    {analysis.internal_linking.suggested_links.map((link, idx) => (
                      <div key={idx} className="bg-blue-50 rounded p-3 border border-blue-200">
                        <p className="text-sm font-medium text-blue-900">
                          "{link.anchor_text}" → {link.target_post}
                        </p>
                        <p className="text-xs text-blue-700 mt-1">{link.placement_suggestion}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div>
                <p className="text-xs font-medium text-gray-700 mb-2">Recommendations</p>
                <ul className="space-y-2">
                  {analysis.internal_linking.recommendations.map((rec, idx) => (
                    <li key={idx} className="flex items-start gap-2 text-sm">
                      <AlertCircle className="w-4 h-4 text-blue-600 mt-0.5 flex-shrink-0" />
                      {rec}
                    </li>
                  ))}
                </ul>
              </div>
            </CardContent>
          </Card>

          {/* SERP Insights */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-green-600" />
                SERP Insights & Trends
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4">
                <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded p-3 border border-green-200">
                  <p className="text-xs font-medium text-green-900 mb-1">Search Volume Analysis</p>
                  <p className="text-sm text-green-800">{analysis.serp_insights.search_volume_analysis}</p>
                </div>

                <div className="bg-gradient-to-r from-amber-50 to-yellow-50 rounded p-3 border border-amber-200">
                  <p className="text-xs font-medium text-amber-900 mb-1">Competition Analysis</p>
                  <p className="text-sm text-amber-800">{analysis.serp_insights.competition_analysis}</p>
                </div>

                <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded p-3 border border-blue-200">
                  <p className="text-xs font-medium text-blue-900 mb-1">Trend Analysis</p>
                  <p className="text-sm text-blue-800">{analysis.serp_insights.trend_analysis}</p>
                </div>
              </div>

              {analysis.serp_insights.opportunities?.length > 0 && (
                <div>
                  <p className="text-xs font-medium text-gray-700 mb-2">Opportunities</p>
                  <ul className="space-y-2">
                    {analysis.serp_insights.opportunities.map((opp, idx) => (
                      <li key={idx} className="flex items-start gap-2 text-sm bg-green-50 p-2 rounded border border-green-200">
                        <ExternalLink className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
                        <span className="text-green-800">{opp}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Content Structure */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="w-5 h-5 text-orange-600" />
                Content Structure
                <Badge className={getScoreColor(analysis.content_structure.score)}>
                  {analysis.content_structure.score}/100
                </Badge>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {analysis.content_structure.issues?.length > 0 && (
                <div>
                  <p className="text-xs font-medium text-gray-700 mb-2">Issues Found</p>
                  <ul className="space-y-2">
                    {analysis.content_structure.issues.map((issue, idx) => (
                      <li key={idx} className="flex items-start gap-2 text-sm text-orange-700 bg-orange-50 p-2 rounded">
                        <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
                        {issue}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div>
                <p className="text-xs font-medium text-gray-700 mb-2">Recommendations</p>
                <ul className="space-y-2">
                  {analysis.content_structure.recommendations.map((rec, idx) => (
                    <li key={idx} className="flex items-start gap-2 text-sm">
                      <CheckCircle2 className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
                      {rec}
                    </li>
                  ))}
                </ul>
              </div>
            </CardContent>
          </Card>

          <Button
            onClick={handleAnalyze}
            variant="outline"
            className="w-full gap-2"
          >
            <Sparkles className="w-4 h-4" />
            Re-run Analysis
          </Button>
        </div>
      </ScrollArea>
    </div>
  );
}