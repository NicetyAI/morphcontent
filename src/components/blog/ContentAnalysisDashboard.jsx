import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible';
import { 
  TrendingUp, 
  ChevronDown,
  ChevronUp,
  Loader2,
  Link2,
  Search,
  Network,
  Target
} from 'lucide-react';
import { base44 } from '@/api/base44Client';

export default function ContentAnalysisDashboard({ 
  currentContent, 
  currentTitle,
  industry 
}) {
  const [topicClusters, setTopicClusters] = useState(null);
  const [competitorAnalysis, setCompetitorAnalysis] = useState(null);
  const [contentGaps, setContentGaps] = useState(null);
  const [linkingOpportunities, setLinkingOpportunities] = useState(null);
  
  const [competitorUrl, setCompetitorUrl] = useState('');
  const [isAnalyzingClusters, setIsAnalyzingClusters] = useState(false);
  const [isAnalyzingCompetitor, setIsAnalyzingCompetitor] = useState(false);
  const [isAnalyzingGaps, setIsAnalyzingGaps] = useState(false);
  const [isAnalyzingLinks, setIsAnalyzingLinks] = useState(false);

  const [showClusters, setShowClusters] = useState(false);
  const [showCompetitor, setShowCompetitor] = useState(false);
  const [showGaps, setShowGaps] = useState(false);
  const [showLinks, setShowLinks] = useState(false);

  const analyzeTopicClusters = async () => {
    setIsAnalyzingClusters(true);
    try {
      const { data: result } = await base44.functions.invoke('analyzeContentStrategy', {
        analysisType: 'topic_clusters',
        content: currentContent,
        title: currentTitle,
        industry: industry
      });
      setTopicClusters(result);
      setShowClusters(true);
    } catch (error) {
      console.error('Topic cluster analysis failed:', error);
    } finally {
      setIsAnalyzingClusters(false);
    }
  };

  const analyzeCompetitor = async () => {
    if (!competitorUrl.trim()) return;
    setIsAnalyzingCompetitor(true);
    try {
      const { data: result } = await base44.functions.invoke('analyzeContentStrategy', {
        analysisType: 'competitor',
        competitorUrl: competitorUrl,
        currentContent: currentContent,
        title: currentTitle,
        industry: industry
      });
      setCompetitorAnalysis(result);
      setShowCompetitor(true);
    } catch (error) {
      console.error('Competitor analysis failed:', error);
    } finally {
      setIsAnalyzingCompetitor(false);
    }
  };

  const analyzeContentGaps = async () => {
    setIsAnalyzingGaps(true);
    try {
      const { data: result } = await base44.functions.invoke('analyzeContentStrategy', {
        analysisType: 'content_gaps',
        content: currentContent,
        title: currentTitle,
        industry: industry
      });
      setContentGaps(result);
      setShowGaps(true);
    } catch (error) {
      console.error('Content gap analysis failed:', error);
    } finally {
      setIsAnalyzingGaps(false);
    }
  };

  const analyzeLinkingOpportunities = async () => {
    setIsAnalyzingLinks(true);
    try {
      const { data: result } = await base44.functions.invoke('analyzeContentStrategy', {
        analysisType: 'internal_linking',
        content: currentContent,
        title: currentTitle,
        industry: industry
      });
      setLinkingOpportunities(result);
      setShowLinks(true);
    } catch (error) {
      console.error('Linking analysis failed:', error);
    } finally {
      setIsAnalyzingLinks(false);
    }
  };

  return (
    <Card className="p-6 bg-white border-purple-100">
      <div className="flex items-center gap-2 mb-6">
        <TrendingUp className="w-5 h-5 text-purple-600" />
        <h3 className="text-lg font-bold text-black">Content Strategy Dashboard</h3>
      </div>

      <div className="space-y-3">
        {/* Topic Clusters */}
        <Collapsible open={showClusters} onOpenChange={setShowClusters}>
          <div className="bg-white rounded-lg border-2 border-purple-200 overflow-hidden">
            <CollapsibleTrigger className="w-full p-4 flex items-center justify-between hover:bg-purple-50 transition-colors opacity-100">
              <div className="flex items-center gap-3 opacity-100">
                <Network className="w-5 h-5 text-purple-600" />
                <div className="text-left opacity-100">
                  <p className="font-semibold text-black opacity-100" style={{color: '#000000'}}>Topic Cluster Suggestions</p>
                  <p className="text-xs text-black opacity-100" style={{color: '#000000'}}>Related topics to build content authority</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {!topicClusters && (
                  <Button
                    size="sm"
                    onClick={(e) => {
                      e.stopPropagation();
                      analyzeTopicClusters();
                    }}
                    disabled={isAnalyzingClusters}
                    className="bg-purple-600 hover:bg-purple-700 text-white"
                  >
                    {isAnalyzingClusters ? (
                      <Loader2 className="w-3 h-3 animate-spin" />
                    ) : (
                      'Analyze'
                    )}
                  </Button>
                )}
                {showClusters ? <ChevronUp className="w-4 h-4 text-black" /> : <ChevronDown className="w-4 h-4 text-black" />}
              </div>
            </CollapsibleTrigger>
            <CollapsibleContent className="p-4 pt-0 border-t border-purple-100 opacity-100">
              {topicClusters ? (
                <div className="space-y-4 opacity-100">
                  {topicClusters.clusters?.map((cluster, idx) => (
                    <div key={idx} className="bg-purple-50 rounded p-3 border border-purple-200 opacity-100">
                      <p className="font-semibold text-black mb-2 opacity-100" style={{color: '#000000'}}>{cluster.pillar_topic}</p>
                      <div className="space-y-1 opacity-100">
                        {cluster.subtopics.map((subtopic, subIdx) => (
                          <p key={subIdx} className="text-sm text-black pl-4 opacity-100" style={{color: '#000000'}}>• {subtopic}</p>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-black opacity-100" style={{color: '#000000'}}>Click Analyze to generate topic clusters</p>
              )}
            </CollapsibleContent>
          </div>
        </Collapsible>

        {/* Competitor Analysis */}
        <Collapsible open={showCompetitor} onOpenChange={setShowCompetitor}>
          <div className="bg-white rounded-lg border-2 border-blue-200 overflow-hidden">
            <CollapsibleTrigger className="w-full p-4 flex items-center justify-between hover:bg-blue-50 transition-colors">
              <div className="flex items-center gap-3">
                <Search className="w-5 h-5 text-blue-600" />
                <div className="text-left">
                  <p className="font-semibold text-black">Competitor Content Analysis</p>
                  <p className="text-xs text-black">Learn from competitor strategies</p>
                </div>
              </div>
              {showCompetitor ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </CollapsibleTrigger>
            <CollapsibleContent className="p-4 pt-0 border-t border-blue-100">
              <div className="space-y-3">
                <div className="flex gap-2">
                  <Input
                    placeholder="Enter competitor article URL..."
                    value={competitorUrl}
                    onChange={(e) => setCompetitorUrl(e.target.value)}
                    className="flex-1"
                  />
                  <Button
                    onClick={analyzeCompetitor}
                    disabled={!competitorUrl.trim() || isAnalyzingCompetitor}
                    className="bg-blue-600 hover:bg-blue-700"
                  >
                    {isAnalyzingCompetitor ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      'Analyze'
                    )}
                  </Button>
                </div>
                {competitorAnalysis && (
                  <div className="space-y-3 mt-4">
                    <div className="bg-blue-50 rounded p-3 border border-blue-200">
                      <p className="text-xs font-semibold text-black mb-2">Key Strategies:</p>
                      {competitorAnalysis.strategies?.map((strategy, idx) => (
                        <p key={idx} className="text-sm text-black mb-1">• {strategy}</p>
                      ))}
                    </div>
                    <div className="bg-blue-50 rounded p-3 border border-blue-200">
                      <p className="text-xs font-semibold text-black mb-2">What They Do Better:</p>
                      {competitorAnalysis.advantages?.map((adv, idx) => (
                        <p key={idx} className="text-sm text-black mb-1">• {adv}</p>
                      ))}
                    </div>
                    <div className="bg-green-50 rounded p-3 border border-green-200">
                      <p className="text-xs font-semibold text-black mb-2">Your Opportunities:</p>
                      {competitorAnalysis.opportunities?.map((opp, idx) => (
                        <p key={idx} className="text-sm text-black mb-1">• {opp}</p>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </CollapsibleContent>
          </div>
        </Collapsible>

        {/* Content Gaps */}
        <Collapsible open={showGaps} onOpenChange={setShowGaps}>
          <div className="bg-white rounded-lg border-2 border-amber-200 overflow-hidden">
            <CollapsibleTrigger className="w-full p-4 flex items-center justify-between hover:bg-amber-50 transition-colors">
              <div className="flex items-center gap-3">
                <Target className="w-5 h-5 text-amber-600" />
                <div className="text-left">
                  <p className="font-semibold text-black">Content Gap Analysis</p>
                  <p className="text-xs text-black">Missing subtopics to cover</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {!contentGaps && (
                  <Button
                    size="sm"
                    onClick={(e) => {
                      e.stopPropagation();
                      analyzeContentGaps();
                    }}
                    disabled={isAnalyzingGaps}
                    className="bg-amber-600 hover:bg-amber-700"
                  >
                    {isAnalyzingGaps ? (
                      <Loader2 className="w-3 h-3 animate-spin" />
                    ) : (
                      'Analyze'
                    )}
                  </Button>
                )}
                {showGaps ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </div>
            </CollapsibleTrigger>
            <CollapsibleContent className="p-4 pt-0 border-t border-amber-100">
              {contentGaps ? (
                <div className="space-y-3">
                  {contentGaps.gaps?.map((gap, idx) => (
                    <div key={idx} className="bg-amber-50 rounded p-3 border border-amber-200">
                      <p className="font-semibold text-black mb-1">{gap.subtopic}</p>
                      <p className="text-xs text-black mb-2">{gap.why_important}</p>
                      <p className="text-xs text-black italic">Suggestion: {gap.how_to_address}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-black">Click Analyze to identify content gaps</p>
              )}
            </CollapsibleContent>
          </div>
        </Collapsible>

        {/* Internal Linking */}
        <Collapsible open={showLinks} onOpenChange={setShowLinks}>
          <div className="bg-white rounded-lg border-2 border-green-200 overflow-hidden">
            <CollapsibleTrigger className="w-full p-4 flex items-center justify-between hover:bg-green-50 transition-colors">
              <div className="flex items-center gap-3">
                <Link2 className="w-5 h-5 text-green-600" />
                <div className="text-left">
                  <p className="font-semibold text-black">Internal Linking Opportunities</p>
                  <p className="text-xs text-black">Connect with your existing content</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {!linkingOpportunities && (
                  <Button
                    size="sm"
                    onClick={(e) => {
                      e.stopPropagation();
                      analyzeLinkingOpportunities();
                    }}
                    disabled={isAnalyzingLinks}
                    className="bg-green-600 hover:bg-green-700"
                  >
                    {isAnalyzingLinks ? (
                      <Loader2 className="w-3 h-3 animate-spin" />
                    ) : (
                      'Analyze'
                    )}
                  </Button>
                )}
                {showLinks ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </div>
            </CollapsibleTrigger>
            <CollapsibleContent className="p-4 pt-0 border-t border-green-100">
              {linkingOpportunities ? (
                <div className="space-y-3">
                  {linkingOpportunities.opportunities?.map((opp, idx) => (
                    <div key={idx} className="bg-green-50 rounded p-3 border border-green-200">
                      <p className="text-sm text-black mb-2">
                        <span className="font-semibold">Anchor text:</span> "{opp.anchor_text}"
                      </p>
                      <p className="text-xs text-black mb-1">
                        <span className="font-semibold">Link to:</span> {opp.suggested_content}
                      </p>
                      <p className="text-xs text-black italic">{opp.rationale}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-black">Click Analyze to find linking opportunities</p>
              )}
            </CollapsibleContent>
          </div>
        </Collapsible>
      </div>
    </Card>
  );
}