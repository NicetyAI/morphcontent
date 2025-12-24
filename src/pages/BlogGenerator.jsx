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
  ChevronUp,
  Plus,
  X,
  FileText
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
  const [numberOfSections, setNumberOfSections] = useState('6');
  const [showMoreSettings, setShowMoreSettings] = useState(false);
  const [seoTitle, setSeoTitle] = useState('');
  const [metaDescription, setMetaDescription] = useState('');
  const [isGeneratingSuggestions, setIsGeneratingSuggestions] = useState(false);
  const [isGeneratingSEO, setIsGeneratingSEO] = useState(false);
  const [isCreatingOutline, setIsCreatingOutline] = useState(false);
  const [isGeneratingKeywords, setIsGeneratingKeywords] = useState(false);
  const [suggestedKeywords, setSuggestedKeywords] = useState([]);
  const [contentBriefKeywords, setContentBriefKeywords] = useState('');
  const [painPoints, setPainPoints] = useState(['']);
  const [competitorUrls, setCompetitorUrls] = useState(['']);
  const [contentBrief, setContentBrief] = useState(null);
  const [isGeneratingBrief, setIsGeneratingBrief] = useState(false);
  const [showBriefingSection, setShowBriefingSection] = useState(false);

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

You MUST return valid JSON with this exact structure:
{"seo_title": "your title here", "meta_description": "your description here"}`,
        responseSchema: true
      });
      setSeoTitle(response.seo_title || '');
      setMetaDescription(response.meta_description || '');
    } catch (error) {
      console.error('Failed to generate SEO:', error);
      alert('Failed to generate SEO suggestions. Please try again.');
    } finally {
      setIsGeneratingSEO(false);
    }
  };

  const handleAddPainPoint = () => {
    setPainPoints([...painPoints, '']);
  };

  const handleRemovePainPoint = (index) => {
    setPainPoints(painPoints.filter((_, i) => i !== index));
  };

  const handlePainPointChange = (index, value) => {
    const updated = [...painPoints];
    updated[index] = value;
    setPainPoints(updated);
  };

  const handleAddCompetitorUrl = () => {
    setCompetitorUrls([...competitorUrls, '']);
  };

  const handleRemoveCompetitorUrl = (index) => {
    setCompetitorUrls(competitorUrls.filter((_, i) => i !== index));
  };

  const handleCompetitorUrlChange = (index, value) => {
    const updated = [...competitorUrls];
    updated[index] = value;
    setCompetitorUrls(updated);
  };

  const handleGenerateContentBrief = async () => {
    if (!blogTitle.trim()) return;
    setIsGeneratingBrief(true);
    try {
      const keywordsArray = contentBriefKeywords
        .split(',')
        .map(k => k.trim())
        .filter(k => k.length > 0);

      const validPainPoints = painPoints.filter(p => p.trim().length > 0);
      const validCompetitorUrls = competitorUrls.filter(u => u.trim().length > 0);

      const { data: brief } = await base44.functions.invoke('generateContentBrief', {
        blogTitle: blogTitle,
        keywords: keywordsArray,
        painPoints: validPainPoints,
        competitorUrls: validCompetitorUrls,
        targetAudience: targetAudience,
        industry: industry
      });

      setContentBrief(brief);
    } catch (error) {
      console.error('Failed to generate content brief:', error);
      alert('Failed to generate content brief. Please try again.');
    } finally {
      setIsGeneratingBrief(false);
    }
  };

  const handleGenerateKeywords = async () => {
    if (!blogTitle.trim()) return;
    setIsGeneratingKeywords(true);
    try {
      const { data: response } = await base44.functions.invoke('generateBlogContent', {
        prompt: `Generate relevant SEO keywords for a blog post with the following details:

Title: "${blogTitle}"
Industry: ${industry || 'general'}
Target Audience: ${targetAudience || 'general audience'}
Tone: ${writingTone}

Provide 8-12 highly relevant keywords and phrases that should be targeted for this blog post. Include:
- Primary keywords (2-3 main terms)
- LSI keywords (semantically related terms)
- Long-tail keywords (specific phrases)

You MUST return valid JSON with this exact structure:
{"keywords": ["keyword1", "keyword2", "keyword3"]}`,
        responseSchema: true
      });
      setSuggestedKeywords(response.keywords || []);
    } catch (error) {
      console.error('Failed to generate keywords:', error);
      alert('Failed to generate keywords. Please try again.');
    } finally {
      setIsGeneratingKeywords(false);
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
      numberOfSections: numberOfSections,
      source: contentSource
    });

    if (contentBrief) {
      params.set('contentBrief', JSON.stringify(contentBrief));
    }

    window.location.href = createPageUrl('BlogEditor') + '?' + params.toString();
  };

  return (
    <div className="min-h-screen">
      {/* Header */}
      <div className="glass-strong border-b border-gray-100">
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
          className="frosted-panel rounded-2xl p-8 space-y-8"
        >
          {/* Step 1: Blog Title */}
          <div className="space-y-4">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-8 h-8 rounded-full accent-gradient text-white flex items-center justify-center font-semibold shadow-glass">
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

                {/* Number of Sections */}
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <Label className="text-base font-semibold text-gray-900">Number of Sections</Label>
                    <Info className="w-4 h-4 text-gray-400" />
                  </div>
                  <Select value={numberOfSections} onValueChange={setNumberOfSections}>
                    <SelectTrigger className="h-11">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="3">3 Sections</SelectItem>
                      <SelectItem value="4">4 Sections</SelectItem>
                      <SelectItem value="5">5 Sections</SelectItem>
                      <SelectItem value="6">6 Sections</SelectItem>
                      <SelectItem value="7">7 Sections</SelectItem>
                      <SelectItem value="8">8 Sections</SelectItem>
                      <SelectItem value="9">9 Sections</SelectItem>
                      <SelectItem value="10">10 Sections</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            )}
          </div>

          {/* AI Content Briefing Section */}
          <div className="border-t border-gray-200 pt-6">
            <div className="border border-indigo-200 rounded-lg overflow-hidden bg-gradient-to-br from-indigo-50 to-purple-50">
              <button
                type="button"
                onClick={() => setShowBriefingSection(!showBriefingSection)}
                className="w-full px-4 py-3 bg-white/80 hover:bg-white transition-colors flex items-center justify-between"
              >
                <div className="flex items-center gap-2">
                  <FileText className="w-5 h-5 text-indigo-600" />
                  <span className="text-base font-semibold text-gray-900">AI Content Briefing (Advanced)</span>
                </div>
                {showBriefingSection ? (
                  <ChevronUp className="w-5 h-5 text-gray-600" />
                ) : (
                  <ChevronDown className="w-5 h-5 text-gray-600" />
                )}
              </button>

              {showBriefingSection && (
                <div className="p-6 space-y-6">
                  <p className="text-sm text-gray-600 bg-white/60 p-3 rounded-lg border border-indigo-100">
                    Generate a strategic content brief that analyzes keywords, audience pain points, and competitor content to create a data-driven content strategy.
                  </p>

                  {/* Target Keywords */}
                  <div className="space-y-2">
                    <Label className="text-sm font-semibold text-gray-900">Target Keywords</Label>
                    <Input
                      value={contentBriefKeywords}
                      onChange={(e) => setContentBriefKeywords(e.target.value)}
                      placeholder="e.g., AI automation, workflow optimization, business efficiency"
                      className="h-10"
                    />
                    <p className="text-xs text-gray-500">Separate multiple keywords with commas</p>
                  </div>

                  {/* Pain Points */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <Label className="text-sm font-semibold text-gray-900">Audience Pain Points</Label>
                      <Button
                        type="button"
                        size="sm"
                        variant="ghost"
                        onClick={handleAddPainPoint}
                        className="h-7 text-xs gap-1"
                      >
                        <Plus className="w-3 h-3" />
                        Add
                      </Button>
                    </div>
                    <div className="space-y-2">
                      {painPoints.map((point, index) => (
                        <div key={index} className="flex gap-2">
                          <Input
                            value={point}
                            onChange={(e) => handlePainPointChange(index, e.target.value)}
                            placeholder="e.g., Struggling with manual data entry tasks"
                            className="h-9 text-sm"
                          />
                          {painPoints.length > 1 && (
                            <Button
                              type="button"
                              size="sm"
                              variant="ghost"
                              onClick={() => handleRemovePainPoint(index)}
                              className="h-9 w-9 p-0"
                            >
                              <X className="w-4 h-4 text-gray-400" />
                            </Button>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Competitor URLs */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <Label className="text-sm font-semibold text-gray-900">Competitor Content URLs</Label>
                      <Button
                        type="button"
                        size="sm"
                        variant="ghost"
                        onClick={handleAddCompetitorUrl}
                        className="h-7 text-xs gap-1"
                      >
                        <Plus className="w-3 h-3" />
                        Add
                      </Button>
                    </div>
                    <div className="space-y-2">
                      {competitorUrls.map((url, index) => (
                        <div key={index} className="flex gap-2">
                          <Input
                            value={url}
                            onChange={(e) => handleCompetitorUrlChange(index, e.target.value)}
                            placeholder="https://competitor-blog-url.com"
                            className="h-9 text-sm"
                          />
                          {competitorUrls.length > 1 && (
                            <Button
                              type="button"
                              size="sm"
                              variant="ghost"
                              onClick={() => handleRemoveCompetitorUrl(index)}
                              className="h-9 w-9 p-0"
                            >
                              <X className="w-4 h-4 text-gray-400" />
                            </Button>
                          )}
                        </div>
                      ))}
                    </div>
                    <p className="text-xs text-gray-500">Add competitor blog URLs to analyze their content strategy</p>
                  </div>

                  {/* Generate Brief Button */}
                  <Button
                    onClick={handleGenerateContentBrief}
                    disabled={!blogTitle.trim() || isGeneratingBrief}
                    className="w-full gap-2 bg-indigo-600 hover:bg-indigo-700"
                  >
                    <Sparkles className="w-4 h-4" />
                    {isGeneratingBrief ? 'Generating Content Brief...' : 'Generate AI Content Brief'}
                  </Button>

                  {/* Display Content Brief */}
                  {contentBrief && (
                    <div className="bg-white rounded-lg border border-indigo-200 p-4 space-y-4">
                      <div className="flex items-center gap-2 text-indigo-700 font-semibold">
                        <FileText className="w-5 h-5" />
                        <span>Content Brief Generated ✓</span>
                      </div>

                      {/* Content Angle */}
                      <div>
                        <h4 className="text-sm font-semibold text-gray-900 mb-1">Content Angle</h4>
                        <p className="text-sm text-gray-700 bg-indigo-50 p-2 rounded">{contentBrief.content_angle}</p>
                      </div>

                      {/* Primary Themes */}
                      <div>
                        <h4 className="text-sm font-semibold text-gray-900 mb-2">Primary Themes</h4>
                        <div className="flex flex-wrap gap-2">
                          {contentBrief.primary_themes?.map((theme, idx) => (
                            <span key={idx} className="text-xs px-2 py-1 bg-purple-100 text-purple-700 rounded-full">
                              {theme}
                            </span>
                          ))}
                        </div>
                      </div>

                      {/* SEO Strategy */}
                      {contentBrief.seo_strategy && (
                        <div>
                          <h4 className="text-sm font-semibold text-gray-900 mb-2">SEO Keywords</h4>
                          <div className="space-y-2 text-xs">
                            <div>
                              <span className="font-medium text-gray-700">Primary: </span>
                              <span className="text-gray-600">{contentBrief.seo_strategy.primary_keywords?.join(', ')}</span>
                            </div>
                            <div>
                              <span className="font-medium text-gray-700">LSI: </span>
                              <span className="text-gray-600">{contentBrief.seo_strategy.lsi_keywords?.join(', ')}</span>
                            </div>
                          </div>
                        </div>
                      )}

                      {/* Competitive Differentiation */}
                      {contentBrief.competitive_differentiation?.length > 0 && (
                        <div>
                          <h4 className="text-sm font-semibold text-gray-900 mb-2">Competitive Edge</h4>
                          <ul className="text-xs text-gray-700 space-y-1">
                            {contentBrief.competitive_differentiation.slice(0, 3).map((point, idx) => (
                              <li key={idx} className="flex gap-2">
                                <span className="text-indigo-600">•</span>
                                <span>{point}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}

                      <p className="text-xs text-gray-500 italic pt-2 border-t border-gray-200">
                        This brief will guide the AI in generating highly relevant, SEO-optimized content
                      </p>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Keyword Suggestions */}
          <div className="border-t border-gray-200 pt-6 space-y-4">
            <div className="flex items-center justify-between">
              <Label className="text-base font-semibold text-gray-900">
                AI Keyword Suggestions
              </Label>
              <Button
                variant="outline"
                size="sm"
                onClick={handleGenerateKeywords}
                disabled={!blogTitle.trim() || isGeneratingKeywords}
                className="gap-2"
              >
                <Sparkles className="w-4 h-4" />
                {isGeneratingKeywords ? 'Generating...' : 'Generate Keywords'}
              </Button>
            </div>

            {suggestedKeywords.length > 0 && (
              <div className="bg-gradient-to-br from-purple-50 to-indigo-50 rounded-lg p-4 border border-purple-200">
                <p className="text-sm font-medium text-gray-700 mb-3">Recommended Keywords to Target:</p>
                <div className="flex flex-wrap gap-2">
                  {suggestedKeywords.map((keyword, idx) => (
                    <span
                      key={idx}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white border-2 border-purple-200 text-purple-700 rounded-full text-sm font-medium shadow-sm"
                    >
                      {keyword}
                    </span>
                  ))}
                </div>
                <p className="text-xs text-gray-500 mt-3">
                  These keywords will help optimize your content for search engines and target audience
                </p>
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