import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { 
  ArrowLeft, 
  ArrowRight, 
  Sparkles, 
  Bot, 
  Globe, 
  Link as LinkIcon,
  Info,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { INDUSTRY_VOICES } from '@/components/blog/IndustryVoices';

export default function BlogGenerator() {
  const [blogTitle, setBlogTitle] = useState('');
  const [contentSource, setContentSource] = useState('ai');
  const [industry, setIndustry] = useState('');
  const [targetAudience, setTargetAudience] = useState('');
  const [writingTone, setWritingTone] = useState('professional');
  const [blogLength, setBlogLength] = useState('medium');
  const [voice, setVoice] = useState('reader');
  const [wordsPerSection, setWordsPerSection] = useState('very-short');
  const [showMoreSettings, setShowMoreSettings] = useState(false);
  const [seoTitle, setSeoTitle] = useState('');
  const [metaDescription, setMetaDescription] = useState('');
  const [isGeneratingSuggestions, setIsGeneratingSuggestions] = useState(false);
  const [isGeneratingSEO, setIsGeneratingSEO] = useState(false);
  const [isCreatingOutline, setIsCreatingOutline] = useState(false);

  const handleSuggestTopics = async () => {
    setIsGeneratingSuggestions(true);
    try {
      const { data: response } = await base44.functions.invoke('generateBlogContent', {
        prompt: `Generate a creative and engaging blog post title suggestion. The title should be professional, compelling, and suitable for a business or technology blog. 

Return as JSON: {"title": "Your Title Here"}`,
        responseSchema: true
      });
      setBlogTitle(response.title);
    } catch (error) {
      console.error('Failed to generate suggestions:', error);
    } finally {
      setIsGeneratingSuggestions(false);
    }
  };

  const handleGenerateSEO = async () => {
    if (!blogTitle.trim()) return;
    setIsGeneratingSEO(true);
    try {
      const { data: response } = await base44.functions.invoke('generateBlogContent', {
        prompt: `Based on this blog title: "${blogTitle}"
Target Audience: ${targetAudience || 'general audience'}
Tone: ${writingTone}

Generate:
1. An SEO-friendly title (max 60 characters) optimized for search engines
2. A compelling meta description (max 155 characters) that includes relevant keywords

Make them engaging and click-worthy while being accurate to the topic.

Return as JSON: {"seo_title": "...", "meta_description": "..."}`,
        responseSchema: true
      });
      setSeoTitle(response.seo_title);
      setMetaDescription(response.meta_description);
    } catch (error) {
      console.error('Failed to generate SEO:', error);
    } finally {
      setIsGeneratingSEO(false);
    }
  };

  const handleCreateOutline = () => {
    if (!blogTitle.trim()) return;
    
    // Build URL with all settings as query parameters
    const params = new URLSearchParams({
      title: blogTitle,
      industry: industry,
      audience: targetAudience,
      tone: writingTone,
      length: blogLength,
      voice: voice,
      wordsPerSection: wordsPerSection,
      source: contentSource
    });

    window.location.href = createPageUrl('BlogEditor') + '?' + params.toString();
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white">
      {/* Header */}
      <div className="bg-white border-b border-gray-100">
        <div className="max-w-4xl mx-auto px-6 py-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">AI Blog Writer</h1>
          <p className="text-gray-500 text-lg">Easily create in-depth blog posts for any topic</p>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-4xl mx-auto px-6 py-12">
        {/* Navigation Buttons */}
        <div className="flex items-center justify-between mb-12">
          <Link to={createPageUrl('Home')}>
            <Button variant="outline" className="gap-2">
              <ArrowLeft className="w-4 h-4" />
              Back
            </Button>
          </Link>
          <Button 
            className="gap-2 bg-indigo-600 hover:bg-indigo-700"
            disabled={!blogTitle.trim()}
          >
            Next
            <ArrowRight className="w-4 h-4" />
          </Button>
        </div>

        {/* Form Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-2xl shadow-sm border border-gray-200 p-8 space-y-8"
        >
          {/* Step 1: Blog Title */}
          <div className="space-y-4">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-8 h-8 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center font-semibold">
                1
              </div>
              <h2 className="text-xl font-semibold text-gray-900">Enter Blog Title</h2>
            </div>

            <div className="space-y-3">
              <Input
                value={blogTitle}
                onChange={(e) => setBlogTitle(e.target.value)}
                placeholder="The Founder's Firewall: Using Shareholder Agreements to Prevent Partnership"
                className="text-base h-12"
              />
              
              <Button
                variant="ghost"
                size="sm"
                onClick={handleSuggestTopics}
                disabled={isGeneratingSuggestions}
                className="text-indigo-600 hover:text-indigo-700 hover:bg-indigo-50 gap-2 -mt-1"
              >
                <Sparkles className="w-4 h-4" />
                {isGeneratingSuggestions ? 'Generating...' : 'Suggest Blog Topics by AI'}
              </Button>
            </div>
          </div>

          {/* Content Source Selection */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <Label className="text-base font-semibold text-gray-900">
                Select the Content Source
              </Label>
              <Info className="w-4 h-4 text-gray-400" />
            </div>

            <Select value={contentSource} onValueChange={setContentSource}>
              <SelectTrigger className="h-12 text-base">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ai" className="cursor-pointer py-3">
                  <div className="flex items-center gap-3">
                    <Bot className="w-4 h-4 text-gray-600" />
                    <span>Create Blog Using AI</span>
                  </div>
                </SelectItem>
                <SelectItem value="realtime" className="cursor-pointer py-3">
                  <div className="flex items-center gap-3">
                    <Globe className="w-4 h-4 text-blue-600" />
                    <span>Create Blog Using Realtime Info</span>
                  </div>
                </SelectItem>
                <SelectItem value="url" className="cursor-pointer py-3">
                  <div className="flex items-center gap-3">
                    <LinkIcon className="w-4 h-4 text-gray-600" />
                    <span>Create Blog from URL</span>
                  </div>
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Industry Selection */}
          <div className="space-y-3">
            <Label className="text-base font-semibold text-gray-900">
              Industry / Niche
            </Label>
            <Select value={industry} onValueChange={setIndustry}>
              <SelectTrigger className="h-11">
                <SelectValue placeholder="Select your industry" />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(INDUSTRY_VOICES).map(([key, data]) => (
                  <SelectItem key={key} value={key}>
                    <div className="flex flex-col">
                      <span className="font-medium">{data.label}</span>
                      <span className="text-xs text-gray-500">{data.description}</span>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <p className="text-sm text-gray-500">
              Authentic industry voice makes content sound more human
            </p>
          </div>

          {/* Target Audience */}
          <div className="space-y-3">
            <Label className="text-base font-semibold text-gray-900">
              Target Audience
            </Label>
            <Input
              value={targetAudience}
              onChange={(e) => setTargetAudience(e.target.value)}
              placeholder="e.g., Business owners, Tech professionals, Marketing managers"
              className="h-11"
            />
            <p className="text-sm text-gray-500">
              Specify who should read this blog post
            </p>
          </div>

          {/* Writing Tone */}
          <div className="space-y-3">
            <Label className="text-base font-semibold text-gray-900">
              Writing Tone
            </Label>
            <Select value={writingTone} onValueChange={setWritingTone}>
              <SelectTrigger className="h-11">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="professional">Professional</SelectItem>
                <SelectItem value="casual">Casual</SelectItem>
                <SelectItem value="technical">Technical</SelectItem>
                <SelectItem value="formal">Formal</SelectItem>
                <SelectItem value="conversational">Conversational</SelectItem>
                <SelectItem value="academic">Academic</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Blog Length */}
          <div className="space-y-3">
            <Label className="text-base font-semibold text-gray-900">
              Desired Blog Post Length
            </Label>
            <Select value={blogLength} onValueChange={setBlogLength}>
              <SelectTrigger className="h-11">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="short">Short (500-800 words)</SelectItem>
                <SelectItem value="medium">Medium (800-1500 words)</SelectItem>
                <SelectItem value="long">Long (1500-2500 words)</SelectItem>
                <SelectItem value="comprehensive">Comprehensive (2500+ words)</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* More Settings (Optional) */}
          <div className="border border-gray-200 rounded-lg overflow-hidden">
            <button
              type="button"
              onClick={() => setShowMoreSettings(!showMoreSettings)}
              className="w-full px-4 py-3 bg-gray-50 hover:bg-gray-100 transition-colors flex items-center justify-between"
            >
              <span className="text-base font-semibold text-gray-900">More Settings (Optional)</span>
              {showMoreSettings ? (
                <ChevronUp className="w-5 h-5 text-gray-600" />
              ) : (
                <ChevronDown className="w-5 h-5 text-gray-600" />
              )}
            </button>

            {showMoreSettings && (
              <div className="p-4 space-y-6 bg-white">
                {/* Voice */}
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <Label className="text-base font-semibold text-gray-900">Voice</Label>
                    <Info className="w-4 h-4 text-gray-400" />
                  </div>
                  <Select value={voice} onValueChange={setVoice}>
                    <SelectTrigger className="h-11">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="auto">Auto</SelectItem>
                      <SelectItem value="personal">Personal Voice (I, Me, My)</SelectItem>
                      <SelectItem value="reader">Talk to the Reader (You, Your)</SelectItem>
                      <SelectItem value="others">Describe Others (He, She, They)</SelectItem>
                      <SelectItem value="collective">Collective Voice (We, Us, Our)</SelectItem>
                      <SelectItem value="professional">Professional Voice (No Pronouns)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Words Per Section */}
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <Label className="text-base font-semibold text-gray-900">Words Per Section</Label>
                    <Info className="w-4 h-4 text-gray-400" />
                  </div>
                  <Select value={wordsPerSection} onValueChange={setWordsPerSection}>
                    <SelectTrigger className="h-11">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="very-short">Very Short (up to 300 words)</SelectItem>
                      <SelectItem value="very-long">Very Long (up to 3000 words)</SelectItem>
                      <SelectItem value="long">Long (up to 2000 words)</SelectItem>
                      <SelectItem value="medium">Medium (up to 1000 words)</SelectItem>
                      <SelectItem value="short">Short (up to 500 words)</SelectItem>
                      <SelectItem value="2-paragraphs">2 Paragraphs (up to 100 words)</SelectItem>
                      <SelectItem value="1-paragraph">1 Paragraph (up to 50 words)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            )}
          </div>

          {/* SEO Section */}
          <div className="border-t border-gray-200 pt-6 space-y-4">
            <div className="flex items-center justify-between">
              <Label className="text-base font-semibold text-gray-900">
                SEO Optimization
              </Label>
              <Button
                variant="outline"
                size="sm"
                onClick={handleGenerateSEO}
                disabled={!blogTitle.trim() || isGeneratingSEO}
                className="gap-2"
              >
                <Sparkles className="w-4 h-4" />
                {isGeneratingSEO ? 'Generating...' : 'Generate SEO'}
              </Button>
            </div>

            <div className="space-y-3">
              <div>
                <Label className="text-sm text-gray-700 mb-2 block">
                  SEO Title
                </Label>
                <Input
                  value={seoTitle}
                  onChange={(e) => setSeoTitle(e.target.value)}
                  placeholder="Optimized title for search engines (max 60 chars)"
                  className="h-11"
                  maxLength={60}
                />
                <p className="text-xs text-gray-400 mt-1">
                  {seoTitle.length}/60 characters
                </p>
              </div>

              <div>
                <Label className="text-sm text-gray-700 mb-2 block">
                  Meta Description
                </Label>
                <textarea
                  value={metaDescription}
                  onChange={(e) => setMetaDescription(e.target.value)}
                  placeholder="Brief description for search results (max 155 chars)"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md resize-none focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  rows={3}
                  maxLength={155}
                />
                <p className="text-xs text-gray-400 mt-1">
                  {metaDescription.length}/155 characters
                </p>
              </div>
            </div>
          </div>

          {/* Create Outline Button */}
          <Button
            onClick={handleCreateOutline}
            disabled={!blogTitle.trim() || isCreatingOutline}
            className="w-full h-12 text-base bg-indigo-100 text-indigo-700 hover:bg-indigo-200 font-medium"
          >
            {isCreatingOutline ? 'Creating...' : 'Create Outline'}
          </Button>
        </motion.div>

        {/* Help Text */}
        <p className="text-center text-sm text-gray-400 mt-6">
          AI-powered content generation • High-quality blog posts in minutes
        </p>
      </div>
    </div>
  );
}