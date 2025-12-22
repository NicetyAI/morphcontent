import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { base44 } from '@/api/base44Client';
import { PenLine, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import WritingEditor from '@/components/writing/WritingEditor';
import WritingStats from '@/components/writing/WritingStats';
import SuggestionPanel from '@/components/writing/SuggestionPanel';

export default function Home() {
  const [text, setText] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const analyzeText = async () => {
    if (!text.trim() || text.trim().length < 10) return;
    
    setIsAnalyzing(true);
    try {
      const response = await base44.integrations.Core.InvokeLLM({
        prompt: `You are an expert writing assistant. Analyze the following text and provide specific, actionable suggestions for improvement. Focus on:

1. GRAMMAR: Spelling errors, punctuation, subject-verb agreement, tense consistency
2. STYLE: Word choice, sentence variety, tone consistency, avoiding clichés
3. CLARITY: Removing redundancy, simplifying complex sentences, improving flow

For each issue found, provide:
- type: "grammar", "style", or "clarity"
- original: the exact problematic text (if applicable)
- replacement: the suggested correction (if applicable)
- explanation: a brief, helpful explanation of why this change improves the writing

Be specific and constructive. Only flag real issues, not stylistic preferences.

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
                    enum: ["grammar", "style", "clarity"] 
                  },
                  original: { type: "string" },
                  replacement: { type: "string" },
                  explanation: { type: "string" }
                },
                required: ["type", "explanation"]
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

  const clearText = () => {
    setText('');
    setSuggestions([]);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-stone-50 to-white">
      {/* Header */}
      <header className="border-b border-gray-100 bg-white/80 backdrop-blur-sm sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg shadow-indigo-200">
                <PenLine className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-semibold text-gray-900 tracking-tight">WriteFlow</h1>
                <p className="text-xs text-gray-500">AI Writing Assistant</p>
              </div>
            </div>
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
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8 min-h-[calc(100vh-180px)]">
          {/* Editor Section */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="lg:col-span-3"
          >
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 h-full flex flex-col">
              {/* Stats Bar */}
              <div className="mb-6 pb-4 border-b border-gray-100">
                <WritingStats text={text} />
              </div>

              {/* Editor */}
              <div className="flex-1">
                <WritingEditor
                  text={text}
                  onChange={setText}
                  placeholder="Start writing something amazing... or paste your text here to get AI-powered suggestions for grammar, style, and clarity improvements."
                />
              </div>
            </div>
          </motion.div>

          {/* Suggestions Panel */}
          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="lg:col-span-2"
          >
            <div className="h-full lg:sticky lg:top-24">
              <SuggestionPanel
                suggestions={suggestions}
                isAnalyzing={isAnalyzing}
                onApply={applySuggestion}
                onAnalyze={analyzeText}
                hasText={text.trim().length >= 10}
              />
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
    </div>
  );
}