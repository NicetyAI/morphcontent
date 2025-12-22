import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { 
  ArrowLeft, 
  Eye,
  Download,
  Loader2,
  Check,
  ChevronLeft,
  ChevronRight,
  Sparkles
} from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { Link, useNavigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';

export default function BlogEditor() {
  const navigate = useNavigate();
  const [showOutline, setShowOutline] = useState(true);
  const [outline, setOutline] = useState([]);
  const [sections, setSections] = useState({});
  const [isGeneratingOutline, setIsGeneratingOutline] = useState(true);
  const [isGeneratingAll, setIsGeneratingAll] = useState(false);
  const [generatingSection, setGeneratingSection] = useState(null);

  // Get blog settings from URL params
  const params = new URLSearchParams(window.location.search);
  const blogTitle = params.get('title') || 'Untitled Blog Post';
  const targetAudience = params.get('audience') || '';
  const writingTone = params.get('tone') || 'professional';
  const blogLength = params.get('length') || 'medium';
  const voice = params.get('voice') || 'reader';
  const wordsPerSection = params.get('wordsPerSection') || 'very-short';
  const contentSource = params.get('source') || 'ai';

  useEffect(() => {
    generateOutline();
  }, []);

  const generateOutline = async () => {
    setIsGeneratingOutline(true);
    try {
      const response = await base44.integrations.Core.InvokeLLM({
        prompt: `Generate a detailed blog post outline for the following topic:

Title: "${blogTitle}"
Target Audience: ${targetAudience || 'general audience'}
Writing Tone: ${writingTone}
Blog Length: ${blogLength}
Voice: ${voice}

Create a comprehensive outline with 6-10 main sections (including Introduction and Conclusion).
Each section should have a clear, descriptive title that guides the content.

Provide the outline as an array of section titles only.`,
        add_context_from_internet: contentSource === 'realtime',
        response_json_schema: {
          type: "object",
          properties: {
            sections: {
              type: "array",
              items: { type: "string" }
            }
          },
          required: ["sections"]
        }
      });

      const outlineData = response.sections.map((title, index) => ({
        id: `section-${index}`,
        title,
        completed: false
      }));

      setOutline(outlineData);
    } catch (error) {
      console.error('Failed to generate outline:', error);
      // Fallback outline
      setOutline([
        { id: 'section-0', title: 'Introduction', completed: false },
        { id: 'section-1', title: blogTitle.replace('The ', '').split(':')[0], completed: false },
        { id: 'section-2', title: 'Key Considerations', completed: false },
        { id: 'section-3', title: 'Best Practices', completed: false },
        { id: 'section-4', title: 'Conclusion', completed: false }
      ]);
    } finally {
      setIsGeneratingOutline(false);
    }
  };

  const generateSection = async (section) => {
    setGeneratingSection(section.id);
    try {
      const sectionIndex = outline.findIndex(s => s.id === section.id);
      const previousSections = outline.slice(0, sectionIndex).map(s => s.title).join(', ');

      const response = await base44.integrations.Core.InvokeLLM({
        prompt: `Write the "${section.title}" section for a blog post with these specifications:

Blog Title: "${blogTitle}"
Target Audience: ${targetAudience || 'general audience'}
Writing Tone: ${writingTone}
Voice: ${voice}
Words Per Section: ${wordsPerSection}
${previousSections ? `Previous Sections: ${previousSections}` : ''}

Write comprehensive, engaging content for this section. Include:
- Clear explanations and insights
- Relevant examples where appropriate
- Smooth transitions and logical flow
- Professional formatting with paragraphs

Make it informative, well-structured, and aligned with the tone and audience.`,
        add_context_from_internet: contentSource === 'realtime',
        response_json_schema: {
          type: "object",
          properties: {
            content: { type: "string" }
          },
          required: ["content"]
        }
      });

      setSections(prev => ({
        ...prev,
        [section.id]: response.content
      }));

      setOutline(prev => prev.map(s => 
        s.id === section.id ? { ...s, completed: true } : s
      ));
    } catch (error) {
      console.error('Failed to generate section:', error);
    } finally {
      setGeneratingSection(null);
    }
  };

  const generateAllSections = async () => {
    setIsGeneratingAll(true);
    for (const section of outline) {
      if (!sections[section.id]) {
        await generateSection(section);
      }
    }
    setIsGeneratingAll(false);
  };

  const getTotalWords = () => {
    return Object.values(sections).reduce((total, content) => {
      return total + (content.trim().split(/\s+/).length || 0);
    }, 0);
  };

  const completedSections = outline.filter(s => s.completed).length;

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-20">
        <div className="px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link to={createPageUrl('BlogGenerator')}>
              <Button variant="ghost" size="sm" className="gap-2">
                <ArrowLeft className="w-4 h-4" />
                Back
              </Button>
            </Link>
            <div>
              <h1 className="text-lg font-semibold text-gray-900">{blogTitle}</h1>
              <p className="text-xs text-gray-500">
                {completedSections} of {outline.length} sections completed
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Button variant="outline" className="gap-2">
              <Eye className="w-4 h-4" />
              Preview
            </Button>
            <Button className="gap-2 bg-indigo-600 hover:bg-indigo-700">
              <Download className="w-4 h-4" />
              Export
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex-1 flex">
        {/* Outline Sidebar */}
        {showOutline && (
          <motion.aside
            initial={{ x: -300 }}
            animate={{ x: 0 }}
            className="w-80 bg-white border-r border-gray-200 flex flex-col"
          >
            <div className="p-4 border-b border-gray-200 flex items-center justify-between">
              <button
                onClick={() => setShowOutline(false)}
                className="flex items-center gap-2 text-sm text-gray-600 hover:text-gray-900"
              >
                <ChevronLeft className="w-4 h-4" />
                Hide Outline
              </button>
            </div>

            <ScrollArea className="flex-1 p-4">
              {isGeneratingOutline ? (
                <div className="flex flex-col items-center justify-center py-12">
                  <Loader2 className="w-8 h-8 text-indigo-500 animate-spin mb-3" />
                  <p className="text-sm text-gray-600">Generating outline...</p>
                </div>
              ) : (
                <div className="space-y-2">
                  {outline.map((section) => (
                    <button
                      key={section.id}
                      onClick={() => {
                        if (!sections[section.id] && !generatingSection) {
                          generateSection(section);
                        }
                      }}
                      className="w-full text-left p-3 rounded-lg hover:bg-gray-50 transition-colors group"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-sm text-gray-700 leading-relaxed flex-1">
                          {section.title}
                        </p>
                        {section.completed ? (
                          <Check className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" />
                        ) : generatingSection === section.id ? (
                          <Loader2 className="w-5 h-5 text-indigo-500 animate-spin flex-shrink-0 mt-0.5" />
                        ) : (
                          <div className="w-5 h-5 rounded-full border-2 border-gray-300 flex-shrink-0 mt-0.5 group-hover:border-indigo-400" />
                        )}
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </ScrollArea>

            <div className="p-4 border-t border-gray-200 space-y-3">
              <Button 
                onClick={generateAllSections}
                disabled={isGeneratingAll || isGeneratingOutline}
                className="w-full bg-purple-600 hover:bg-purple-700"
              >
                {isGeneratingAll ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Generating...
                  </>
                ) : (
                  'Preview and Export'
                )}
              </Button>

              <div className="flex items-center justify-center gap-4 text-sm text-gray-600">
                <div className="flex items-center gap-1">
                  <span className="font-semibold text-gray-900">{getTotalWords()}</span>
                  <span>Words</span>
                </div>
                <div className="w-px h-4 bg-gray-300" />
                <div className="flex items-center gap-1">
                  <span className="font-semibold text-gray-900">0</span>
                  <span>Images</span>
                </div>
              </div>
            </div>
          </motion.aside>
        )}

        {/* Toggle Outline Button (when hidden) */}
        {!showOutline && (
          <button
            onClick={() => setShowOutline(true)}
            className="fixed left-0 top-1/2 -translate-y-1/2 bg-white border border-gray-200 rounded-r-lg p-2 shadow-lg hover:bg-gray-50 z-10"
          >
            <ChevronRight className="w-5 h-5 text-gray-600" />
          </button>
        )}

        {/* Blog Content Area */}
        <main className="flex-1 overflow-auto">
          <div className="max-w-4xl mx-auto px-8 py-8">
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-xl font-semibold text-gray-900">Blog Content</h2>
              <Button
                onClick={generateAllSections}
                disabled={isGeneratingAll || isGeneratingOutline}
                variant="outline"
                className="gap-2"
              >
                <Sparkles className="w-4 h-4" />
                {isGeneratingAll ? 'Generating...' : 'Generate All'}
              </Button>
            </div>

            {isGeneratingOutline ? (
              <div className="flex flex-col items-center justify-center py-20">
                <Loader2 className="w-10 h-10 text-indigo-500 animate-spin mb-4" />
                <p className="text-gray-600">Preparing your blog outline...</p>
              </div>
            ) : (
              <div className="space-y-12">
                {outline.map((section, index) => (
                  <motion.div
                    key={section.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="bg-white rounded-lg border border-gray-200 p-8"
                  >
                    <h3 className="text-2xl font-bold text-gray-900 mb-6">
                      {section.title}
                    </h3>

                    {sections[section.id] ? (
                      <div className="prose prose-gray max-w-none">
                        {sections[section.id].split('\n\n').map((paragraph, idx) => (
                          <p key={idx} className="text-gray-700 leading-relaxed mb-4">
                            {paragraph}
                          </p>
                        ))}
                      </div>
                    ) : generatingSection === section.id ? (
                      <div className="flex items-center justify-center py-12">
                        <Loader2 className="w-8 h-8 text-indigo-500 animate-spin" />
                      </div>
                    ) : (
                      <div className="text-center py-12">
                        <Button
                          onClick={() => generateSection(section)}
                          variant="outline"
                          className="gap-2"
                        >
                          <Sparkles className="w-4 h-4" />
                          Generate This Section
                        </Button>
                      </div>
                    )}
                  </motion.div>
                ))}
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}