import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible';
import { ScrollArea } from '@/components/ui/scroll-area';
import { 
  Search, 
  ChevronDown,
  ChevronUp,
  Loader2,
  CheckCircle,
  AlertCircle,
  XCircle,
  TrendingUp,
  Link2,
  Image as ImageIcon,
  FileCode,
  Tag,
  Sparkles
} from 'lucide-react';
import { base44 } from '@/api/base44Client';

export default function AdvancedSEOAudit({ 
  content, 
  title,
  metaDescription = '',
  keywords = [],
  onOptimize
}) {
  const [auditResults, setAuditResults] = useState(null);
  const [keywordMetrics, setKeywordMetrics] = useState(null);
  const [optimizedMeta, setOptimizedMeta] = useState(null);
  const [targetKeyword, setTargetKeyword] = useState('');
  
  const [isAuditing, setIsAuditing] = useState(false);
  const [isAnalyzingKeywords, setIsAnalyzingKeywords] = useState(false);
  const [isOptimizing, setIsOptimizing] = useState(false);

  const [showAudit, setShowAudit] = useState(false);
  const [showKeywords, setShowKeywords] = useState(false);
  const [showOptimization, setShowOptimization] = useState(false);

  const runSEOAudit = async () => {
    setIsAuditing(true);
    try {
      const { data: result } = await base44.functions.invoke('performSEOAudit', {
        content: content,
        title: title,
        metaDescription: metaDescription,
        keywords: keywords
      });
      setAuditResults(result);
      setShowAudit(true);
    } catch (error) {
      console.error('SEO audit failed:', error);
    } finally {
      setIsAuditing(false);
    }
  };

  const analyzeKeywords = async () => {
    if (!targetKeyword.trim()) return;
    setIsAnalyzingKeywords(true);
    try {
      const { data: result } = await base44.functions.invoke('analyzeKeywordMetrics', {
        keyword: targetKeyword,
        content: content,
        title: title
      });
      setKeywordMetrics(result);
      setShowKeywords(true);
    } catch (error) {
      console.error('Keyword analysis failed:', error);
    } finally {
      setIsAnalyzingKeywords(false);
    }
  };

  const optimizeMetaTags = async () => {
    if (!targetKeyword.trim()) return;
    setIsOptimizing(true);
    try {
      const { data: result } = await base44.functions.invoke('optimizeMetaTags', {
        title: title,
        content: content.substring(0, 1000),
        targetKeyword: targetKeyword,
        currentMeta: metaDescription
      });
      setOptimizedMeta(result);
      setShowOptimization(true);
    } catch (error) {
      console.error('Meta optimization failed:', error);
    } finally {
      setIsOptimizing(false);
    }
  };

  const getScoreColor = (score) => {
    if (score >= 80) return 'text-green-600';
    if (score >= 60) return 'text-amber-600';
    return 'text-red-600';
  };

  const getScoreBg = (score) => {
    if (score >= 80) return 'bg-green-50 border-green-200';
    if (score >= 60) return 'bg-amber-50 border-amber-200';
    return 'bg-red-50 border-red-200';
  };

  return (
    <Card className="p-6 bg-gradient-to-br from-blue-50 to-indigo-50 border-blue-100">
      <div className="flex items-center gap-2 mb-6">
        <Search className="w-5 h-5 text-blue-600" />
        <h3 className="text-lg font-bold text-gray-900">Advanced SEO Analysis</h3>
      </div>

      <div className="space-y-3">
        {/* On-Page SEO Audit */}
        <Collapsible open={showAudit} onOpenChange={setShowAudit}>
          <div className="bg-white rounded-lg border-2 border-blue-200 overflow-hidden">
            <CollapsibleTrigger className="w-full p-4 flex items-center justify-between hover:bg-blue-50 transition-colors">
              <div className="flex items-center gap-3">
                <FileCode className="w-5 h-5 text-blue-600" />
                <div className="text-left">
                  <p className="font-semibold text-gray-900">On-Page SEO Audit</p>
                  <p className="text-xs text-gray-500">Technical SEO analysis & recommendations</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {!auditResults && (
                  <Button
                    size="sm"
                    onClick={(e) => {
                      e.stopPropagation();
                      runSEOAudit();
                    }}
                    disabled={isAuditing}
                    className="bg-blue-600 hover:bg-blue-700"
                  >
                    {isAuditing ? <Loader2 className="w-3 h-3 animate-spin" /> : 'Audit'}
                  </Button>
                )}
                {showAudit ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </div>
            </CollapsibleTrigger>
            <CollapsibleContent className="p-4 pt-0 border-t border-blue-100">
              {auditResults ? (
                <ScrollArea className="h-96">
                  <div className="space-y-4 pr-4">
                    {/* Overall Score */}
                    <div className={`rounded-lg p-4 border-2 ${getScoreBg(auditResults.overall_score)}`}>
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-semibold text-gray-900">Overall SEO Score</span>
                        <span className={`text-2xl font-bold ${getScoreColor(auditResults.overall_score)}`}>
                          {auditResults.overall_score}/100
                        </span>
                      </div>
                    </div>

                    {/* Internal Linking */}
                    <div className="bg-white rounded-lg p-3 border border-gray-200">
                      <div className="flex items-start gap-2 mb-2">
                        <Link2 className="w-4 h-4 text-blue-600 mt-0.5" />
                        <div className="flex-1">
                          <p className="font-semibold text-sm text-gray-900">Internal Linking</p>
                          <p className="text-xs text-gray-600 mt-1">{auditResults.internal_linking.summary}</p>
                        </div>
                        {auditResults.internal_linking.status === 'good' ? (
                          <CheckCircle className="w-4 h-4 text-green-600" />
                        ) : auditResults.internal_linking.status === 'warning' ? (
                          <AlertCircle className="w-4 h-4 text-amber-600" />
                        ) : (
                          <XCircle className="w-4 h-4 text-red-600" />
                        )}
                      </div>
                      {auditResults.internal_linking.suggestions?.length > 0 && (
                        <div className="mt-2 space-y-1">
                          {auditResults.internal_linking.suggestions.map((s, i) => (
                            <p key={i} className="text-xs text-gray-600 pl-6">• {s}</p>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* External Linking */}
                    <div className="bg-white rounded-lg p-3 border border-gray-200">
                      <div className="flex items-start gap-2 mb-2">
                        <Link2 className="w-4 h-4 text-purple-600 mt-0.5" />
                        <div className="flex-1">
                          <p className="font-semibold text-sm text-gray-900">External Linking</p>
                          <p className="text-xs text-gray-600 mt-1">{auditResults.external_linking.summary}</p>
                        </div>
                        {auditResults.external_linking.status === 'good' ? (
                          <CheckCircle className="w-4 h-4 text-green-600" />
                        ) : auditResults.external_linking.status === 'warning' ? (
                          <AlertCircle className="w-4 h-4 text-amber-600" />
                        ) : (
                          <XCircle className="w-4 h-4 text-red-600" />
                        )}
                      </div>
                      {auditResults.external_linking.suggestions?.length > 0 && (
                        <div className="mt-2 space-y-1">
                          {auditResults.external_linking.suggestions.map((s, i) => (
                            <p key={i} className="text-xs text-gray-600 pl-6">• {s}</p>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Image Alt Text */}
                    <div className="bg-white rounded-lg p-3 border border-gray-200">
                      <div className="flex items-start gap-2 mb-2">
                        <ImageIcon className="w-4 h-4 text-indigo-600 mt-0.5" />
                        <div className="flex-1">
                          <p className="font-semibold text-sm text-gray-900">Image Optimization</p>
                          <p className="text-xs text-gray-600 mt-1">{auditResults.image_alt.summary}</p>
                        </div>
                        {auditResults.image_alt.status === 'good' ? (
                          <CheckCircle className="w-4 h-4 text-green-600" />
                        ) : auditResults.image_alt.status === 'warning' ? (
                          <AlertCircle className="w-4 h-4 text-amber-600" />
                        ) : (
                          <XCircle className="w-4 h-4 text-red-600" />
                        )}
                      </div>
                      {auditResults.image_alt.suggestions?.length > 0 && (
                        <div className="mt-2 space-y-1">
                          {auditResults.image_alt.suggestions.map((s, i) => (
                            <p key={i} className="text-xs text-gray-600 pl-6">• {s}</p>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Schema Markup */}
                    <div className="bg-white rounded-lg p-3 border border-gray-200">
                      <div className="flex items-start gap-2 mb-2">
                        <FileCode className="w-4 h-4 text-green-600 mt-0.5" />
                        <div className="flex-1">
                          <p className="font-semibold text-sm text-gray-900">Schema Markup</p>
                          <p className="text-xs text-gray-600 mt-1">{auditResults.schema.summary}</p>
                        </div>
                      </div>
                      {auditResults.schema.recommendations?.length > 0 && (
                        <div className="mt-2 space-y-2">
                          {auditResults.schema.recommendations.map((rec, i) => (
                            <div key={i} className="bg-green-50 rounded p-2 border border-green-200">
                              <p className="text-xs font-semibold text-green-900">{rec.type}</p>
                              <p className="text-xs text-gray-700 mt-1">{rec.description}</p>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </ScrollArea>
              ) : (
                <p className="text-sm text-gray-500">Click Audit to analyze SEO performance</p>
              )}
            </CollapsibleContent>
          </div>
        </Collapsible>

        {/* Keyword Metrics */}
        <Collapsible open={showKeywords} onOpenChange={setShowKeywords}>
          <div className="bg-white rounded-lg border-2 border-purple-200 overflow-hidden">
            <CollapsibleTrigger className="w-full p-4 flex items-center justify-between hover:bg-purple-50 transition-colors">
              <div className="flex items-center gap-3">
                <TrendingUp className="w-5 h-5 text-purple-600" />
                <div className="text-left">
                  <p className="font-semibold" style={{color: '#000000'}}>Keyword Difficulty & Volume</p>
                  <p className="text-xs" style={{color: '#000000'}}>Search metrics and competition analysis</p>
                </div>
              </div>
              {showKeywords ? <ChevronUp className="w-4 h-4" style={{color: '#000000'}} /> : <ChevronDown className="w-4 h-4" style={{color: '#000000'}} />}
            </CollapsibleTrigger>
            <CollapsibleContent className="p-4 pt-0 border-t border-purple-100">
              <div className="space-y-3">
                <div className="flex gap-2">
                  <Input
                    placeholder="Enter target keyword..."
                    value={targetKeyword}
                    onChange={(e) => setTargetKeyword(e.target.value)}
                    className="flex-1"
                    onKeyDown={(e) => e.key === 'Enter' && analyzeKeywords()}
                  />
                  <Button
                    onClick={analyzeKeywords}
                    disabled={!targetKeyword.trim() || isAnalyzingKeywords}
                    className="bg-purple-600 hover:bg-purple-700 text-white"
                  >
                    {isAnalyzingKeywords ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      'Analyze'
                    )}
                  </Button>
                </div>
                {keywordMetrics && (
                  <div className="space-y-3 mt-4">
                    <div className="grid grid-cols-2 gap-3">
                      <div className={`rounded-lg p-3 border-2 ${getScoreBg(100 - keywordMetrics.difficulty)}`}>
                        <p className="text-xs mb-1" style={{color: '#000000'}}>Difficulty</p>
                        <p className="text-2xl font-bold" style={{color: '#000000'}}>{keywordMetrics.difficulty}/100</p>
                        <p className="text-xs mt-1" style={{color: '#000000'}}>{keywordMetrics.difficulty_label}</p>
                      </div>
                      <div className="bg-blue-50 rounded-lg p-3 border-2 border-blue-200">
                        <p className="text-xs mb-1" style={{color: '#000000'}}>Search Volume</p>
                        <p className="text-2xl font-bold" style={{color: '#000000'}}>{keywordMetrics.search_volume}</p>
                        <p className="text-xs mt-1" style={{color: '#000000'}}>monthly searches</p>
                      </div>
                    </div>
                    <div className="bg-white rounded-lg p-3 border border-gray-200">
                      <p className="text-xs font-semibold mb-2" style={{color: '#000000'}}>Current Usage</p>
                      <p className="text-sm" style={{color: '#000000'}}>{keywordMetrics.current_usage}</p>
                    </div>
                    {keywordMetrics.related_keywords?.length > 0 && (
                      <div className="bg-purple-50 rounded-lg p-3 border border-purple-200">
                        <p className="text-xs font-semibold mb-2" style={{color: '#000000'}}>Related Keywords</p>
                        <div className="flex flex-wrap gap-1">
                          {keywordMetrics.related_keywords.map((kw, i) => (
                            <span key={i} className="text-xs bg-white px-2 py-1 rounded border border-purple-200" style={{color: '#000000'}}>
                              {kw}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </CollapsibleContent>
          </div>
        </Collapsible>

        {/* Meta Tag Optimization */}
        <Collapsible open={showOptimization} onOpenChange={setShowOptimization}>
          <div className="bg-white rounded-lg border-2 border-green-200 overflow-hidden">
            <CollapsibleTrigger className="w-full p-4 flex items-center justify-between hover:bg-green-50 transition-colors">
              <div className="flex items-center gap-3">
                <Tag className="w-5 h-5 text-green-600" />
                <div className="text-left">
                  <p className="font-semibold text-gray-900">Meta Tag Optimization</p>
                  <p className="text-xs text-gray-500">AI-powered title & description</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {targetKeyword && !optimizedMeta && (
                  <Button
                    size="sm"
                    onClick={(e) => {
                      e.stopPropagation();
                      optimizeMetaTags();
                    }}
                    disabled={isOptimizing}
                    className="bg-green-600 hover:bg-green-700 gap-1"
                  >
                    {isOptimizing ? (
                      <Loader2 className="w-3 h-3 animate-spin" />
                    ) : (
                      <>
                        <Sparkles className="w-3 h-3" />
                        Optimize
                      </>
                    )}
                  </Button>
                )}
                {showOptimization ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </div>
            </CollapsibleTrigger>
            <CollapsibleContent className="p-4 pt-0 border-t border-green-100">
              {optimizedMeta ? (
                <div className="space-y-3">
                  <div className="bg-green-50 rounded-lg p-3 border border-green-200">
                    <div className="flex items-center justify-between mb-2">
                      <p className="text-xs font-semibold text-green-900">Optimized Title Tag</p>
                      <span className="text-xs text-gray-500">{optimizedMeta.title.length}/60</span>
                    </div>
                    <p className="text-sm text-gray-900 font-medium">{optimizedMeta.title}</p>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => onOptimize?.({ title: optimizedMeta.title })}
                      className="mt-2 text-xs"
                    >
                      Apply Title
                    </Button>
                  </div>
                  <div className="bg-green-50 rounded-lg p-3 border border-green-200">
                    <div className="flex items-center justify-between mb-2">
                      <p className="text-xs font-semibold text-green-900">Optimized Meta Description</p>
                      <span className="text-xs text-gray-500">{optimizedMeta.description.length}/160</span>
                    </div>
                    <p className="text-sm text-gray-700">{optimizedMeta.description}</p>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => onOptimize?.({ metaDescription: optimizedMeta.description })}
                      className="mt-2 text-xs"
                    >
                      Apply Description
                    </Button>
                  </div>
                  {optimizedMeta.improvements?.length > 0 && (
                    <div className="bg-white rounded-lg p-3 border border-gray-200">
                      <p className="text-xs font-semibold text-gray-900 mb-2">Key Improvements</p>
                      {optimizedMeta.improvements.map((imp, i) => (
                        <p key={i} className="text-xs text-gray-600 mb-1">✓ {imp}</p>
                      ))}
                    </div>
                  )}
                </div>
              ) : (
                <p className="text-sm text-gray-500">
                  {targetKeyword ? 'Click Optimize to generate improved meta tags' : 'Enter a target keyword first'}
                </p>
              )}
            </CollapsibleContent>
          </div>
        </Collapsible>
      </div>
    </Card>
  );
}