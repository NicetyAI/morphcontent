import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { base44 } from '@/api/base44Client';
import { PenLine, Trash2, FileText } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import WritingEditor from '@/components/writing/WritingEditor';
import WritingStats from '@/components/writing/WritingStats';
import SuggestionPanel from '@/components/writing/SuggestionPanel';
import PlagiarismPanel from '@/components/writing/PlagiarismPanel';
import WritingGoals from '@/components/writing/WritingGoals';
import GoalsDialog from '@/components/writing/GoalsDialog';
import ContentTransformTools from '@/components/writing/ContentTransformTools';

export default function Home() {
  const [text, setText] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [plagiarismResults, setPlagiarismResults] = useState([]);
  const [isCheckingPlagiarism, setIsCheckingPlagiarism] = useState(false);
  const [overallSimilarityScore, setOverallSimilarityScore] = useState(null);
  const [activeTab, setActiveTab] = useState('suggestions');
  const [selectedText, setSelectedText] = useState('');
  
  // Goals and tracking
  const [user, setUser] = useState(null);
  const [writingGoals, setWritingGoals] = useState(null);
  const [showGoalsDialog, setShowGoalsDialog] = useState(false);
  const [sessionStartTime] = useState(Date.now());
  const [sessionStartWords] = useState(0);
  const [sessionStats, setSessionStats] = useState({ words: 0, timeMinutes: 0 });
  const [dailyStats, setDailyStats] = useState({ words: 0, timeMinutes: 0 });
  const timerRef = useRef(null);

  // Load user and goals
  useEffect(() => {
    loadUserData();
  }, []);

  // Track session time
  useEffect(() => {
    timerRef.current = setInterval(() => {
      const minutesElapsed = Math.floor((Date.now() - sessionStartTime) / 60000);
      setSessionStats(prev => ({ ...prev, timeMinutes: minutesElapsed }));
    }, 10000); // Update every 10 seconds

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, [sessionStartTime]);

  // Track word count changes
  useEffect(() => {
    const currentWords = text.trim() ? text.trim().split(/\s+/).length : 0;
    const wordsWritten = Math.max(0, currentWords - sessionStartWords);
    setSessionStats(prev => ({ ...prev, words: wordsWritten }));
  }, [text, sessionStartWords]);

  // Save daily stats periodically
  useEffect(() => {
    if (!user) return;
    
    const saveInterval = setInterval(async () => {
      await saveDailyStats();
    }, 60000); // Save every minute

    return () => clearInterval(saveInterval);
  }, [user, sessionStats]);

  const loadUserData = async () => {
    try {
      const currentUser = await base44.auth.me();
      setUser(currentUser);
      
      if (currentUser.writing_goals) {
        setWritingGoals(currentUser.writing_goals);
      }

      // Load or initialize daily stats
      const today = new Date().toISOString().split('T')[0];
      if (currentUser.daily_stats?.date === today) {
        setDailyStats({
          words: currentUser.daily_stats.words_written || 0,
          timeMinutes: currentUser.daily_stats.time_spent_minutes || 0
        });
      } else {
        // New day, reset stats
        setDailyStats({ words: 0, timeMinutes: 0 });
      }
    } catch (error) {
      console.error('Failed to load user data:', error);
    }
  };

  const saveDailyStats = async () => {
    try {
      const today = new Date().toISOString().split('T')[0];
      await base44.auth.updateMe({
        daily_stats: {
          date: today,
          words_written: dailyStats.words + sessionStats.words,
          time_spent_minutes: dailyStats.timeMinutes + sessionStats.timeMinutes
        }
      });
    } catch (error) {
      console.error('Failed to save daily stats:', error);
    }
  };

  const handleSaveGoals = async (goals) => {
    try {
      await base44.auth.updateMe({
        writing_goals: goals
      });
      setWritingGoals(goals);
    } catch (error) {
      console.error('Failed to save goals:', error);
    }
  };

  const analyzeText = async () => {
    if (!text.trim() || text.trim().length < 10) return;
    
    setIsAnalyzing(true);
    try {
      const response = await base44.integrations.Core.InvokeLLM({
        prompt: `You are an expert writing assistant with advanced analytical capabilities. Analyze the following text comprehensively and provide specific, actionable suggestions across multiple dimensions:

1. **GRAMMAR**: Spelling errors, punctuation, subject-verb agreement, tense consistency, article usage
2. **STYLE**: Word choice, sentence variety, tone consistency, avoiding clichés, rhythm and flow
3. **CLARITY**: Removing redundancy, simplifying complex sentences, improving logical flow
4. **VOCABULARY**: Identify weak or repetitive words and suggest stronger, more precise alternatives based on context. Consider:
   - Replacing generic words with specific ones (e.g., "good" → "excellent", "effective", "compelling")
   - Suggesting more impactful synonyms that fit the context
   - Enhancing technical precision where appropriate
5. **STRUCTURE**: Suggest alternative sentence structures that improve readability and impact:
   - Combining short choppy sentences
   - Breaking up overly long sentences
   - Varying sentence beginnings
   - Reordering clauses for better emphasis
6. **PASSIVE VOICE**: Detect passive voice constructions and convert them to active voice for stronger, more direct writing:
   - Identify "was/were + past participle" patterns
   - Suggest active alternatives with clear subjects

For each issue found, provide:
- type: "grammar", "style", "clarity", "vocabulary", "structure", or "passive_voice"
- original: the exact problematic text from the document
- replacement: the improved version
- explanation: a clear, educational explanation of why this change improves the writing
- alternatives: (optional) array of 2-3 alternative suggestions for vocabulary and structure improvements

Be thorough and analytical. Provide substantive improvements, not just surface-level changes.

TEXT TO ANALYZE:
"""
${text}
"""`,
        response_json_schema: {
          type: "object",
          properties: {
            suggestions: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  type: { 
                    type: "string", 
                    enum: ["grammar", "style", "clarity", "vocabulary", "structure", "passive_voice"] 
                  },
                  original: { type: "string" },
                  replacement: { type: "string" },
                  explanation: { type: "string" },
                  alternatives: {
                    type: "array",
                    items: { type: "string" }
                  }
                },
                required: ["type", "original", "replacement", "explanation"]
              }
            }
          },
          required: ["suggestions"]
        }
      });

      const analyzedSuggestions = (response.suggestions || []).map((s, i) => ({
        ...s,
        id: `suggestion-${Date.now()}-${i}`
      }));
      
      setSuggestions(analyzedSuggestions);
    } catch (error) {
      console.error('Analysis failed:', error);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const applySuggestion = (suggestion) => {
    if (suggestion.original && suggestion.replacement) {
      const newText = text.replace(suggestion.original, suggestion.replacement);
      setText(newText);
    }
    setSuggestions(prev => prev.filter(s => s.id !== suggestion.id));
  };

  const checkPlagiarism = async () => {
    if (!text.trim() || text.trim().length < 20) return;
    
    setIsCheckingPlagiarism(true);
    setPlagiarismResults([]);
    setOverallSimilarityScore(null);

    try {
      const response = await base44.integrations.Core.InvokeLLM({
        prompt: `You are a plagiarism detection expert. Analyze the following text to detect potential plagiarism by checking if content matches or closely resembles existing online sources.

For each section that appears to be potentially plagiarized or shows high similarity to existing content:
1. Identify the specific text that matches
2. Estimate similarity score (0-100%)
3. Provide context about what it's similar to
4. Suggest a unique rephrased version

Provide a realistic assessment. Original content should score 0%. Only flag sections with genuine similarity.

TEXT TO ANALYZE:
"""
${text}
"""

Analyze thoroughly and provide detailed results.`,
        add_context_from_internet: true,
        response_json_schema: {
          type: "object",
          properties: {
            overall_similarity: {
              type: "number",
              description: "Overall similarity score 0-100"
            },
            flagged_sections: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  flagged_text: { type: "string" },
                  similarity_score: { type: "number" },
                  source_context: { type: "string" },
                  source_url: { type: "string" },
                  rephrased_suggestion: { type: "string" }
                },
                required: ["flagged_text", "similarity_score", "rephrased_suggestion"]
              }
            }
          },
          required: ["overall_similarity", "flagged_sections"]
        }
      });

      const results = (response.flagged_sections || []).map((r, i) => ({
        ...r,
        id: `plagiarism-${Date.now()}-${i}`
      }));

      setPlagiarismResults(results);
      setOverallSimilarityScore(Math.round(response.overall_similarity || 0));
    } catch (error) {
      console.error('Plagiarism check failed:', error);
      setOverallSimilarityScore(0);
      setPlagiarismResults([]);
    } finally {
      setIsCheckingPlagiarism(false);
    }
  };

  const rephraseSection = async (result) => {
    if (result.rephrased_suggestion) {
      // Apply existing suggestion
      const newText = text.replace(result.flagged_text, result.rephrased_suggestion);
      setText(newText);
      setPlagiarismResults(prev => prev.filter(r => r.id !== result.id));
      
      // Recalculate overall score
      const remainingResults = plagiarismResults.filter(r => r.id !== result.id);
      if (remainingResults.length === 0) {
        setOverallSimilarityScore(0);
      } else {
        const avgScore = Math.round(
          remainingResults.reduce((sum, r) => sum + r.similarity_score, 0) / remainingResults.length
        );
        setOverallSimilarityScore(avgScore);
      }
    } else {
      // Generate new rephrasing
      try {
        const response = await base44.integrations.Core.InvokeLLM({
          prompt: `Rephrase the following text to make it completely original while preserving the meaning and key information. Make it natural and well-written.

Original text: "${result.flagged_text}"

Provide only the rephrased version, nothing else.`,
          response_json_schema: {
            type: "object",
            properties: {
              rephrased: { type: "string" }
            },
            required: ["rephrased"]
          }
        });

        const updatedResult = {
          ...result,
          rephrased_suggestion: response.rephrased
        };

        setPlagiarismResults(prev => 
          prev.map(r => r.id === result.id ? updatedResult : r)
        );
      } catch (error) {
        console.error('Rephrasing failed:', error);
      }
    }
  };

  const clearText = () => {
    setText('');
    setSuggestions([]);
    setPlagiarismResults([]);
    setOverallSimilarityScore(null);
  };

  const handleTextSelection = () => {
    const selection = window.getSelection();
    const selected = selection.toString().trim();
    setSelectedText(selected);
  };

  const handleApplyTransform = (transformedText, originalText) => {
    const newText = text.replace(originalText, transformedText);
    setText(newText);
  };

  // Combined stats for display
  const totalDailyWords = dailyStats.words + sessionStats.words;
  const totalDailyTime = dailyStats.timeMinutes + sessionStats.timeMinutes;

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="border-b border-gray-100 glass-strong sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl accent-gradient flex items-center justify-center shadow-lg shadow-glass">
                <PenLine className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-semibold text-gray-900 tracking-tight">Morph Content</h1>
                <p className="text-xs text-gray-500">AI Writing Assistant</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Link to={createPageUrl('ContentLibrary')}>
                <Button variant="outline" className="gap-2">
                  <FileText className="w-4 h-4" />
                  Content Library
                </Button>
              </Link>
              <Link to={createPageUrl('MediaLibrary')}>
                <Button variant="outline" className="gap-2">
                  <FileText className="w-4 h-4" />
                  Media Library
                </Button>
              </Link>
              <Link to={createPageUrl('BlogGenerator')}>
                <Button variant="outline" className="gap-2">
                  <FileText className="w-4 h-4" />
                  Blog Generator
                </Button>
              </Link>
              {text && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={clearText}
                  className="text-gray-500 hover:text-gray-700"
                >
                  <Trash2 className="w-4 h-4 mr-2" />
                  Clear
                </Button>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8 min-h-[calc(100vh-180px)]">
          {/* Editor Section */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="lg:col-span-3 space-y-6"
          >
            {/* Writing Goals */}
            {writingGoals && (
              <WritingGoals
                goals={writingGoals}
                sessionStats={sessionStats}
                dailyStats={{ words: totalDailyWords, timeMinutes: totalDailyTime }}
                onConfigureGoals={() => setShowGoalsDialog(true)}
              />
            )}

            {/* Editor Card */}
            <div className="frosted-panel rounded-2xl p-8 flex flex-col min-h-[500px]">
              {/* Stats Bar */}
              <div className="mb-6 pb-4 border-b border-gray-100 flex items-center justify-between">
                <WritingStats text={text} />
                {!writingGoals && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setShowGoalsDialog(true)}
                    className="text-xs"
                  >
                    Set Goals
                  </Button>
                )}
              </div>

              {/* Editor */}
              <div className="flex-1" onMouseUp={handleTextSelection}>
                <WritingEditor
                  text={text}
                  onChange={setText}
                  placeholder="Start writing something amazing... or paste your text here to get AI-powered suggestions for grammar, style, and clarity improvements."
                />
              </div>
            </div>
          </motion.div>

          {/* Analysis Panel - Tabs for Suggestions and Plagiarism */}
          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="lg:col-span-2"
          >
            <div className="h-full lg:sticky lg:top-24 space-y-4">
              <ContentTransformTools
                selectedText={selectedText}
                onApplyTransform={handleApplyTransform}
              />

              <Tabs value={activeTab} onValueChange={setActiveTab} className="h-full">
                <TabsList className="grid w-full grid-cols-2 mb-4">
                  <TabsTrigger value="suggestions" className="relative">
                    Suggestions
                    {suggestions.length > 0 && (
                      <span className="absolute -top-1 -right-1 w-5 h-5 bg-indigo-500 text-white text-xs rounded-full flex items-center justify-center">
                        {suggestions.length}
                      </span>
                    )}
                  </TabsTrigger>
                  <TabsTrigger value="plagiarism" className="relative">
                    Plagiarism
                    {overallSimilarityScore !== null && overallSimilarityScore > 0 && (
                      <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">
                        !
                      </span>
                    )}
                  </TabsTrigger>
                </TabsList>

                <TabsContent value="suggestions" className="h-[calc(100%-3rem)] mt-0">
                  <SuggestionPanel
                    suggestions={suggestions}
                    isAnalyzing={isAnalyzing}
                    onApply={applySuggestion}
                    onAnalyze={analyzeText}
                    hasText={text.trim().length >= 10}
                  />
                </TabsContent>

                <TabsContent value="plagiarism" className="h-[calc(100%-3rem)] mt-0">
                  <PlagiarismPanel
                    results={plagiarismResults}
                    isChecking={isCheckingPlagiarism}
                    onCheck={checkPlagiarism}
                    onRephrase={rephraseSection}
                    hasText={text.trim().length >= 20}
                    overallScore={overallSimilarityScore}
                  />
                </TabsContent>
              </Tabs>
            </div>
          </motion.div>
        </div>
      </main>

      {/* Subtle Footer */}
      <footer className="border-t border-gray-100 mt-auto">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <p className="text-xs text-gray-400 text-center">
            Powered by AI • Your writing stays private and secure
          </p>
        </div>
      </footer>

      {/* Goals Configuration Dialog */}
      <GoalsDialog
        open={showGoalsDialog}
        onClose={() => setShowGoalsDialog(false)}
        currentGoals={writingGoals}
        onSave={handleSaveGoals}
      />
    </div>
  );
}