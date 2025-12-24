import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { 
  ArrowLeft, 
  Eye,
  Download,
  Loader2,
  Copy,
  FileDown,
  Check,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  Image as ImageIcon,
  Upload,
  X,
  Save,
  CheckCircle2
} from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { Link, useNavigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import ImageGeneratorAdvanced from '@/components/blog/ImageGeneratorAdvanced';
import ExportDialog from '@/components/blog/ExportDialog';
import RevisionTools from '@/components/blog/RevisionTools';
import BlogPreview from '@/components/blog/BlogPreview';
import ContentEditingTools from '@/components/blog/ContentEditingTools';
import OutlineEditor from '@/components/blog/OutlineEditor';
import BlogKPIPanel from '@/components/blog/BlogKPIPanel';
import ContentAnalysisDashboard from '@/components/blog/ContentAnalysisDashboard';
import AdvancedSEOAudit from '@/components/blog/AdvancedSEOAudit';
import ContentExpander from '@/components/blog/ContentExpander';
import SEOAnalysisPanel from '@/components/blog/SEOAnalysisPanel';
import RichTextEditor from '@/components/blog/RichTextEditor';
import { getIndustryVoiceGuide } from '@/components/blog/IndustryVoices';
import { jsPDF } from 'jspdf';

export default function BlogEditor() {
  const navigate = useNavigate();
  const [showOutline, setShowOutline] = useState(true);
  const [outline, setOutline] = useState([]);
  const [sections, setSections] = useState({});
  const [sectionImages, setSectionImages] = useState({});
  const [sectionImagePrompts, setSectionImagePrompts] = useState({});
  const [isGeneratingOutline, setIsGeneratingOutline] = useState(true);
  const [isGeneratingAll, setIsGeneratingAll] = useState(false);
  const [generatingSection, setGeneratingSection] = useState(null);
  const [generatingImage, setGeneratingImage] = useState(null);
  const [uploadingImage, setUploadingImage] = useState(null);
  const [showExportDialog, setShowExportDialog] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [revisingSection, setRevisingSection] = useState(null);
  const [outlineConfirmed, setOutlineConfirmed] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [showSaveSuccess, setShowSaveSuccess] = useState(false);
  const [seoTitle, setSeoTitle] = useState('');
  const [metaDescription, setMetaDescription] = useState('');
  const [showSEOPanel, setShowSEOPanel] = useState(false);
  const [editingSection, setEditingSection] = useState(null);

  // Get blog settings from URL params
  const params = new URLSearchParams(window.location.search);
  const blogTitle = params.get('title') || 'Untitled Blog Post';
  const industry = params.get('industry') || '';
  const targetAudience = params.get('audience') || '';
  const writingTone = params.get('tone') || 'professional';
  const voice = params.get('voice') || 'reader';
  const wordsPerSection = params.get('wordsPerSection') || 'very-short';
  const numberOfSections = parseInt(params.get('numberOfSections') || '6');
  const contentSource = params.get('source') || 'ai';
  const contentBriefParam = params.get('contentBrief');
  const contentBrief = contentBriefParam ? JSON.parse(contentBriefParam) : null;
  
  const industryVoiceGuide = getIndustryVoiceGuide(industry);

  useEffect(() => {
    const loadedPostId = params.get('loadedPostId');
    if (loadedPostId) {
      loadSavedPost(loadedPostId);
    } else {
      generateOutline();
    }
    }, []);

    const loadSavedPost = async (postId) => {
    setIsGeneratingOutline(true);
    try {
      const posts = await base44.entities.SavedBlogPost.list();
      const post = posts.find(p => p.id === postId);

      if (post && post.outline && post.sections) {
        setOutline(post.outline);
        setSections(post.sections);
        if (post.section_images) {
          setSectionImages(post.section_images);
        }
        setOutlineConfirmed(true);
      } else {
        generateOutline();
      }
    } catch (error) {
      console.error('Failed to load saved post:', error);
      generateOutline();
    } finally {
      setIsGeneratingOutline(false);
    }
    };

  const generateOutline = async () => {
    setIsGeneratingOutline(true);
    try {
      const { data: response } = await base44.functions.invoke('generateBlogContent', {
        prompt: `Generate a detailed blog post outline for the following topic:

Title: "${blogTitle}"
Target Audience: ${targetAudience || 'general audience'}
Writing Tone: ${writingTone}
Voice: ${voice}
Number of Sections: EXACTLY ${numberOfSections} sections
Words Per Section: ${wordsPerSection}

${industryVoiceGuide ? `INDUSTRY VOICE GUIDE: ${industryVoiceGuide}` : ''}

${contentBrief ? `
========== STRATEGIC CONTENT BRIEF ==========
YOU MUST use this content brief to guide your outline structure and ensure deep relevance.

CONTENT ANGLE (use as the foundation):
${contentBrief.content_angle}

PRIMARY THEMES (each theme should map to at least one section):
${contentBrief.primary_themes?.map((theme, i) => `${i + 1}. ${theme}`).join('\n')}

SEO STRATEGY (incorporate keywords naturally into section titles where relevant):
- Primary Keywords: ${contentBrief.seo_strategy?.primary_keywords?.join(', ')}
- LSI Keywords: ${contentBrief.seo_strategy?.lsi_keywords?.join(', ')}

${contentBrief.pain_points_mapping?.length > 0 ? `PAIN POINTS TO ADDRESS (dedicate sections to solving these):
${contentBrief.pain_points_mapping.map((pm, i) => `${i + 1}. Pain: "${pm.pain_point}"
   Solution Approach: ${pm.content_approach}`).join('\n')}` : ''}

${contentBrief.competitive_differentiation?.length > 0 ? `COMPETITIVE DIFFERENTIATION (weave these unique angles throughout):
${contentBrief.competitive_differentiation.map((diff, i) => `${i + 1}. ${diff}`).join('\n')}` : ''}

${contentBrief.structure_recommendations?.length > 0 ? `STRUCTURE RECOMMENDATIONS:
${contentBrief.structure_recommendations.map((rec, i) => `${i + 1}. ${rec}`).join('\n')}` : ''}

REQUIREMENTS FOR OUTLINE:
✓ Section titles must reflect the content angle and primary themes
✓ Include specific sections that address each pain point identified
✓ Incorporate primary keywords naturally in section titles where appropriate
✓ Structure should follow the competitive differentiation strategy
✓ Ensure outline sets up unique value proposition vs competitors

This content brief should drive the entire outline structure.
` : ''}

CRITICAL: Create an outline with EXACTLY ${numberOfSections} sections (including Introduction and Conclusion).
Do not generate more or fewer than ${numberOfSections} sections.
Each section should have a clear, descriptive title that guides the content.
Consider the industry voice when structuring topics.

Provide the outline as a JSON object with this structure:
{
  "sections": ["Section Title 1", "Section Title 2", ...]
}`,
        responseSchema: true
      });

      const outlineData = response.sections.slice(0, numberOfSections).map((title, index) => ({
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

  const handleConfirmOutline = (confirmedOutline) => {
    setOutline(confirmedOutline);
    setOutlineConfirmed(true);
  };

  const handleRegenerateOutline = async () => {
    setIsGeneratingOutline(true);
    await generateOutline();
  };

  const generateSection = async (section) => {
    setGeneratingSection(section.id);
    try {
      const sectionIndex = outline.findIndex(s => s.id === section.id);
      const previousSections = outline.slice(0, sectionIndex).map(s => s.title).join(', ');

      const { data: response } = await base44.functions.invoke('generateBlogContent', {
        prompt: `Write the "${section.title}" section for a blog post with these specifications:

Blog Title: "${blogTitle}"
Target Audience: ${targetAudience || 'general audience'}
Writing Tone: ${writingTone}
Voice: ${voice}
Words Per Section: ${wordsPerSection}
${previousSections ? `Previous Sections: ${previousSections}` : ''}

${industryVoiceGuide ? `CRITICAL - INDUSTRY VOICE REQUIREMENTS:
${industryVoiceGuide}

You MUST write in this specific industry voice. Match the vocabulary, sentence rhythm, tone, and personality described above. This is essential to make the content sound authentic and human, not AI-generated.` : ''}

${contentBrief ? `
STRATEGIC CONTENT GUIDANCE:
- Content Angle: ${contentBrief.content_angle}
- Naturally incorporate these keywords: ${contentBrief.seo_strategy?.primary_keywords?.concat(contentBrief.seo_strategy?.lsi_keywords || []).join(', ')}
${contentBrief.pain_points_mapping?.length > 0 ? `- Address relevant pain points from this list:
${contentBrief.pain_points_mapping.map(pm => `  • ${pm.pain_point}: ${pm.content_approach}`).join('\n')}` : ''}
- Apply competitive differentiation where relevant
` : ''}

Write comprehensive, engaging content for this section. Include:
- Clear explanations and insights
- Relevant examples where appropriate
- Smooth transitions and logical flow
- Professional formatting with paragraphs
${contentBrief ? '- Natural integration of target keywords and pain point solutions' : ''}
${industryVoiceGuide ? '- Strict adherence to the industry voice guide above' : ''}

Make it informative, well-structured, and aligned with the tone, audience, and industry voice.

Return only the content text, no JSON wrapper needed.`,
        responseSchema: false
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

  const generateImage = async (sectionId, sectionTitle, sectionContent, imageStyle = 'professional', aspectRatio = '16:9', customPrompt = null) => {
    setGeneratingImage(sectionId);
    try {
      let finalPrompt = customPrompt;

      // If no custom prompt provided, generate one
      if (!finalPrompt) {
        const { data: promptData } = await base44.functions.invoke('generateDetailedImagePrompt', {
          sectionTitle: sectionTitle,
          sectionContent: sectionContent.substring(0, 800),
          imageStyle: imageStyle,
          blogTitle: blogTitle
        });
        finalPrompt = promptData.detailed_prompt;
      }

      // Start image generation (returns immediately with taskId)
      const response = await base44.functions.invoke('generateBlogImage', {
        prompt: finalPrompt,
        aspectRatio: aspectRatio,
        blogPostId: params.get('loadedPostId') || null
      });

      // Save the task info for tracking
      setSectionImagePrompts(prev => ({
        ...prev,
        [sectionId]: {
          prompt: finalPrompt,
          taskId: response.data.taskId,
          mediaImageId: response.data.mediaImageId,
          status: 'pending'
        }
      }));

      // Show success message
      alert('Image generation started! Check Media Library to see when it\'s ready.');
    } catch (error) {
      console.error('Failed to generate image:', error);
      alert(`Image generation failed: ${error.message}`);
    } finally {
      setGeneratingImage(null);
    }
  };

  const uploadImage = async (sectionId, file) => {
    setUploadingImage(sectionId);
    try {
      const response = await base44.integrations.Core.UploadFile({ file });

      // Save to Media Library
      await base44.entities.MediaImage.create({
        prompt: `Uploaded for section: ${outline.find(s => s.id === sectionId)?.title || 'Unknown'}`,
        aspect_ratio: 'custom',
        task_id: `upload-${Date.now()}`,
        status: 'completed',
        image_url: response.file_url,
        blog_post_id: params.get('loadedPostId') || null
      });

      setSectionImages(prev => ({
        ...prev,
        [sectionId]: response.file_url
      }));
    } catch (error) {
      console.error('Failed to upload image:', error);
    } finally {
      setUploadingImage(null);
    }
  };

  const removeImage = (sectionId) => {
    setSectionImages(prev => {
      const updated = { ...prev };
      delete updated[sectionId];
      return updated;
    });
    setSectionImagePrompts(prev => {
      const updated = { ...prev };
      delete updated[sectionId];
      return updated;
    });
  };

  const getTotalWords = () => {
    return Object.values(sections).reduce((total, content) => {
      return total + (content.trim().split(/\s+/).length || 0);
    }, 0);
  };

  const getTotalImages = () => {
    return Object.keys(sectionImages).length;
  };

  const completedSections = outline.filter(s => s.completed).length;

  const getFullContent = () => {
    let content = `${blogTitle}\n\n`;
    
    outline.forEach((section) => {
      if (sections[section.id]) {
        content += `${section.title}\n\n`;
        content += `${sections[section.id]}\n\n`;
      }
    });
    
    return content;
  };

  const exportToPDF = async () => {
    const doc = new jsPDF();
    let y = 20;
    const pageHeight = doc.internal.pageSize.height;
    const margin = 20;
    const maxWidth = 170;

    // Title
    doc.setFontSize(20);
    doc.setFont(undefined, 'bold');
    const titleLines = doc.splitTextToSize(blogTitle, maxWidth);
    doc.text(titleLines, margin, y);
    y += titleLines.length * 10 + 5;

    // Meta info
    doc.setFontSize(10);
    doc.setFont(undefined, 'normal');
    doc.setTextColor(100);
    doc.text(`${new Date().toLocaleDateString()} • ${getTotalWords()} words`, margin, y);
    y += 15;

    // Sections
    doc.setFontSize(12);
    doc.setTextColor(0);
    
    for (const section of outline) {
      if (sections[section.id]) {
        // Check if we need a new page
        if (y > pageHeight - 40) {
          doc.addPage();
          y = 20;
        }

        // Section title
        doc.setFont(undefined, 'bold');
        doc.setFontSize(16);
        const sectionTitleLines = doc.splitTextToSize(section.title, maxWidth);
        doc.text(sectionTitleLines, margin, y);
        y += sectionTitleLines.length * 8 + 5;

        // Add section image if available
        if (sectionImages[section.id]) {
          try {
            // Check if we need a new page for the image
            if (y > pageHeight - 100) {
              doc.addPage();
              y = 20;
            }

            // Fetch and embed image
            const imgData = await fetch(sectionImages[section.id])
              .then(res => res.blob())
              .then(blob => new Promise((resolve) => {
                const reader = new FileReader();
                reader.onloadend = () => resolve(reader.result);
                reader.readAsDataURL(blob);
              }));

            // Add image (width: 170, proportional height)
            doc.addImage(imgData, 'PNG', margin, y, 170, 95);
            y += 100;

            // Check if we need a new page after image
            if (y > pageHeight - 40) {
              doc.addPage();
              y = 20;
            }
          } catch (error) {
            console.error('Failed to embed image:', error);
          }
        }

        // Section content
        doc.setFont(undefined, 'normal');
        doc.setFontSize(12);
        const paragraphs = sections[section.id].split('\n\n');
        
        for (const paragraph of paragraphs) {
          const lines = doc.splitTextToSize(paragraph, maxWidth);
          for (const line of lines) {
            if (y > pageHeight - 20) {
              doc.addPage();
              y = 20;
            }
            doc.text(line, margin, y);
            y += 7;
          }
          y += 5;
        }
        
        y += 10;
      }
    }

    doc.save(`${blogTitle.substring(0, 30)}.pdf`);
  };

  const exportToText = () => {
    const content = getFullContent();
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${blogTitle.substring(0, 30)}.txt`;
    document.body.appendChild(a);
    a.click();
    URL.revokeObjectURL(url);
    document.body.removeChild(a);
  };

  const exportToDOCX = async () => {
    // Create HTML structure with styling
    let htmlContent = `
      <html>
        <head>
          <meta charset="utf-8">
          <title>${blogTitle}</title>
          <style>
            body {
              font-family: 'Calibri', 'Arial', sans-serif;
              line-height: 1.6;
              max-width: 800px;
              margin: 0 auto;
              padding: 40px;
            }
            h1 {
              font-size: 28pt;
              font-weight: bold;
              margin-bottom: 10px;
              text-align: center;
            }
            .meta {
              text-align: center;
              color: #666;
              font-size: 10pt;
              margin-bottom: 30px;
            }
            h2 {
              font-size: 18pt;
              font-weight: bold;
              margin-top: 30px;
              margin-bottom: 15px;
              color: #333;
            }
            p {
              font-size: 12pt;
              margin-bottom: 12pt;
              text-align: justify;
            }
            img {
              max-width: 100%;
              height: auto;
              display: block;
              margin: 20px auto;
            }
          </style>
        </head>
        <body>
          <h1>${blogTitle}</h1>
          <p class="meta">${new Date().toLocaleDateString()} • ${getTotalWords()} words</p>
    `;

    for (const section of outline) {
      if (sections[section.id]) {
        htmlContent += `<h2>${section.title}</h2>`;
        
        // Add section image if available
        if (sectionImages[section.id]) {
          htmlContent += `<img src="${sectionImages[section.id]}" alt="${section.title}" />`;
        }
        
        const paragraphs = sections[section.id].split('\n\n');
        paragraphs.forEach((p) => {
          htmlContent += `<p>${p}</p>`;
        });
      }
    }

    htmlContent += '</body></html>';

    // Create a blob and download
    const blob = new Blob([htmlContent], { 
      type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' 
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${blogTitle.substring(0, 30)}.doc`;
    document.body.appendChild(a);
    a.click();
    URL.revokeObjectURL(url);
    document.body.removeChild(a);
  };

  const copyToClipboard = async () => {
    const content = getFullContent();
    await navigator.clipboard.writeText(content);
  };

  const handleSaveToLibrary = async () => {
    setIsSaving(true);
    try {
      const totalWords = getTotalWords();
      const fullContent = getFullContent();

      const { data: tagData } = await base44.functions.invoke('generateContentTags', {
        title: blogTitle,
        content: fullContent,
        industry: industry
      });

      // Prepare section images for saving
      const imagesToSave = { ...sectionImages };

      const sectionScores = await Promise.all(
        outline.map(async (section) => {
          if (!sections[section.id]) return null;
          try {
            const { data: kpis } = await base44.functions.invoke('analyzeContentKPIs', {
              content: sections[section.id],
              title: section.title
            });
            return kpis;
          } catch {
            return null;
          }
        })
      );

      const validScores = sectionScores.filter(s => s !== null);
      const avgReadability = validScores.length > 0 
        ? Math.round(validScores.reduce((sum, s) => sum + s.readability_score, 0) / validScores.length)
        : 0;
      const avgSEO = validScores.length > 0
        ? Math.round(validScores.reduce((sum, s) => sum + s.seo_score, 0) / validScores.length)
        : 0;

      const loadedPostId = params.get('loadedPostId');

      if (loadedPostId) {
        // Update existing post and create version
        const existingVersions = await base44.entities.BlogPostVersion.filter({ post_id: loadedPostId });

        // Save current state as a new version
        await base44.entities.BlogPostVersion.create({
          post_id: loadedPostId,
          version_number: existingVersions.length + 1,
          title: blogTitle,
          content: fullContent,
          outline: outline,
          sections: sections,
          word_count: totalWords,
          change_summary: 'Manual save from editor'
        });

        // Update the main post
        await base44.entities.SavedBlogPost.update(loadedPostId, {
          title: blogTitle,
          content: fullContent,
          outline: outline,
          sections: sections,
          section_images: imagesToSave,
          industry: industry,
          target_audience: targetAudience,
          writing_tone: writingTone,
          tags: tagData.tags || [],
          word_count: totalWords,
          seo_keywords: tagData.keywords || [],
          readability_score: avgReadability,
          seo_score: avgSEO
        });
      } else {
        // Create new post
        const newPost = await base44.entities.SavedBlogPost.create({
          title: blogTitle,
          content: fullContent,
          outline: outline,
          sections: sections,
          section_images: imagesToSave,
          industry: industry,
          target_audience: targetAudience,
          writing_tone: writingTone,
          tags: tagData.tags || [],
          word_count: totalWords,
          seo_keywords: tagData.keywords || [],
          readability_score: avgReadability,
          seo_score: avgSEO
        });

        // Create initial version
        await base44.entities.BlogPostVersion.create({
          post_id: newPost.id,
          version_number: 1,
          title: blogTitle,
          content: fullContent,
          outline: outline,
          sections: sections,
          word_count: totalWords,
          change_summary: 'Initial version'
        });
      }

      setShowSaveSuccess(true);
      setTimeout(() => setShowSaveSuccess(false), 3000);
    } catch (error) {
      console.error('Failed to save to library:', error);
      alert('Failed to save to library. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleExport = async (format) => {
    setIsExporting(true);
    try {
      if (format === 'pdf') {
        await exportToPDF();
      } else if (format === 'docx') {
        await exportToDOCX();
      } else if (format === 'txt') {
        exportToText();
      } else if (format === 'clipboard') {
        await copyToClipboard();
      }
      
      // Close dialog after a brief delay
      setTimeout(() => {
        setShowExportDialog(false);
      }, format === 'clipboard' ? 1500 : 500);
    } catch (error) {
      console.error('Export failed:', error);
      alert('Export failed. Please try again.');
    } finally {
      setIsExporting(false);
    }
  };

  const handleRevision = async (sectionId, revisionType) => {
    setRevisingSection(sectionId);
    try {
      const { data: result } = await base44.functions.invoke('reviseContent', {
        content: sections[sectionId],
        revisionType: revisionType,
        industryVoice: industryVoiceGuide
      });
      return result;
    } catch (error) {
      console.error('Revision failed:', error);
      return null;
    } finally {
      setRevisingSection(null);
    }
  };

  const handleContentEdit = async (sectionId, operation, newContent) => {
    if (operation === 'apply' && newContent) {
      // Apply the edited content to the section
      setSections(prev => ({
        ...prev,
        [sectionId]: newContent
      }));
      return { success: true };
    }

    setRevisingSection(sectionId);
    try {
      const { data: result } = await base44.functions.invoke('reviseContent', {
        content: sections[sectionId],
        revisionType: operation,
        industryVoice: industryVoiceGuide
      });
      return result;
    } catch (error) {
      console.error('Content edit failed:', error);
      return null;
    } finally {
      setRevisingSection(null);
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="glass-strong border-b border-gray-200 sticky top-0 z-20">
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
            {showSaveSuccess && (
              <div className="flex items-center gap-2 text-green-600 text-sm font-medium">
                <CheckCircle2 className="w-4 h-4" />
                Saved to Library!
              </div>
            )}
            <Button 
              variant="outline" 
              className="gap-2"
              onClick={() => setShowPreview(true)}
              disabled={outline.length === 0 || Object.keys(sections).length === 0}
            >
              <Eye className="w-4 h-4" />
              Preview
            </Button>
            <Button 
              variant="outline" 
              className="gap-2 border-indigo-200 text-indigo-700 hover:bg-indigo-50"
              onClick={() => setShowSEOPanel(!showSEOPanel)}
              disabled={outline.length === 0 || Object.keys(sections).length === 0}
            >
              <Sparkles className="w-4 h-4" />
              SEO Analysis
            </Button>
            <Button 
              variant="outline" 
              className="gap-2"
              onClick={handleSaveToLibrary}
              disabled={outline.length === 0 || Object.keys(sections).length === 0 || isSaving}
            >
              {isSaving ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Save className="w-4 h-4" />
              )}
              {isSaving ? 'Saving...' : 'Save to Library'}
            </Button>
            <Button 
              variant="outline" 
              className="gap-2"
              onClick={() => setShowExportDialog(true)}
              disabled={outline.length === 0 || Object.keys(sections).length === 0}
            >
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
            className="w-80 glass border-r border-gray-200 flex flex-col"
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
                  <span className="font-semibold text-gray-900">{getTotalImages()}</span>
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
            className="fixed left-0 top-1/2 -translate-y-1/2 glass border border-gray-200 rounded-r-lg p-2 shadow-glass hover:bg-gray-50 z-10"
          >
            <ChevronRight className="w-5 h-5 text-gray-600" />
          </button>
        )}

        {/* Blog Content Area */}
        <main className="flex-1 overflow-auto">
          {isGeneratingOutline ? (
            <div className="flex flex-col items-center justify-center py-20">
              <Loader2 className="w-10 h-10 text-indigo-500 animate-spin mb-4" />
              <p className="text-gray-600">Generating AI-powered outline suggestions...</p>
            </div>
          ) : !outlineConfirmed ? (
            <OutlineEditor
              initialOutline={outline}
              onConfirm={handleConfirmOutline}
              onRegenerate={handleRegenerateOutline}
              isRegenerating={isGeneratingOutline}
            />
          ) : (
            <div className="max-w-4xl mx-auto px-8 py-8">
              <div className="flex items-center justify-between mb-8">
                <h2 className="text-xl font-semibold text-gray-900">Blog Content</h2>
                <Button
                  onClick={generateAllSections}
                  disabled={isGeneratingAll}
                  variant="outline"
                  className="gap-2"
                >
                  <Sparkles className="w-4 h-4" />
                  {isGeneratingAll ? 'Generating...' : 'Generate All'}
                </Button>
              </div>

              {/* SEO Analysis Panel */}
              {showSEOPanel && Object.keys(sections).length > 0 && (
                <div className="mb-8">
                  <SEOAnalysisPanel
                    post={{
                      title: blogTitle,
                      content: getFullContent(),
                      seo_keywords: params.get('seoKeywords')?.split(',').filter(Boolean) || []
                    }}
                    allPosts={[]}
                  />
                </div>
              )}

              {/* Content Strategy Dashboard */}
              {Object.keys(sections).length > 0 && (
                <div className="mb-8 space-y-6">
                  <ContentAnalysisDashboard
                    currentContent={getFullContent()}
                    currentTitle={blogTitle}
                    industry={industry}
                  />
                  <AdvancedSEOAudit
                    content={getFullContent()}
                    title={seoTitle || blogTitle}
                    metaDescription={metaDescription}
                    keywords={params.get('seoKeywords')?.split(',').filter(Boolean) || []}
                    onOptimize={(updates) => {
                      if (updates.title) setSeoTitle(updates.title);
                      if (updates.metaDescription) setMetaDescription(updates.metaDescription);
                    }}
                  />
                </div>
              )}

              <div className="space-y-12">
                {outline.map((section, index) => (
                  <motion.div
                    key={section.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="frosted-panel rounded-lg p-8"
                  >
                    <h3 className="text-2xl font-bold text-gray-900 mb-6">
                      {section.title}
                    </h3>

                    {sections[section.id] ? (
                      <div className="space-y-6">
                        {/* KPI Panel */}
                        <BlogKPIPanel
                          content={sections[section.id]}
                          sectionTitle={section.title}
                          onApplySuggestion={async (suggestion, type) => {
                            // Use AI to apply the suggestion to the content
                            const { data: result } = await base44.functions.invoke('applySuggestionToContent', {
                              content: sections[section.id],
                              suggestion: suggestion,
                              suggestionType: type
                            });

                            if (result.updated_content) {
                              setSections(prev => ({
                                ...prev,
                                [section.id]: result.updated_content
                              }));
                            }
                          }}
                        />

                        {/* Content Editing Tools */}
                        <div className="pb-4 border-b border-gray-200 space-y-3">
                          <div className="flex items-center justify-between">
                            <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">Edit Content</p>
                          </div>
                          <ContentEditingTools
                            content={sections[section.id]}
                            onEdit={(operation, content) => handleContentEdit(section.id, operation, content)}
                            isProcessing={revisingSection === section.id}
                          />
                        </div>

                        {/* Revision Tools */}
                        <div className="pb-4 border-b border-gray-200 space-y-3">
                          <div className="flex items-center justify-between">
                            <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">Analyze Content</p>
                          </div>
                          <RevisionTools
                            content={sections[section.id]}
                            onRevise={(type) => handleRevision(section.id, type)}
                            isProcessing={revisingSection === section.id}
                          />
                        </div>

                        {/* Section Image */}
                        {sectionImages[section.id] ? (
                          <div className="space-y-3">
                            <div className="relative group">
                              <img
                                src={sectionImages[section.id]}
                                alt={section.title}
                                className="w-full rounded-lg shadow-md"
                              />
                              <button
                                onClick={() => removeImage(section.id)}
                                className="absolute top-2 right-2 p-2 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity shadow-lg hover:bg-red-600"
                              >
                                <X className="w-4 h-4" />
                              </button>
                            </div>

                            {sectionImagePrompts[section.id] && (
                              <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                                <div className="flex items-center justify-between mb-2">
                                  <p className="text-xs font-medium text-gray-700">AI Image Prompt</p>
                                  <div className="flex gap-2">
                                    <button
                                      onClick={() => {
                                        navigator.clipboard.writeText(sectionImagePrompts[section.id]);
                                      }}
                                      className="text-xs text-indigo-600 hover:text-indigo-700 flex items-center gap-1"
                                    >
                                      <Copy className="w-3 h-3" />
                                      Copy
                                    </button>
                                    <button
                                      onClick={() => {
                                        const blob = new Blob([sectionImagePrompts[section.id]], { type: 'text/plain' });
                                        const url = URL.createObjectURL(blob);
                                        const a = document.createElement('a');
                                        a.href = url;
                                        a.download = `image-prompt-${section.title.substring(0, 20)}.txt`;
                                        document.body.appendChild(a);
                                        a.click();
                                        URL.revokeObjectURL(url);
                                        document.body.removeChild(a);
                                      }}
                                      className="text-xs text-indigo-600 hover:text-indigo-700 flex items-center gap-1"
                                    >
                                      <FileDown className="w-3 h-3" />
                                      Download
                                    </button>
                                  </div>
                                </div>
                                <p className="text-xs text-gray-600 leading-relaxed">
                                  {sectionImagePrompts[section.id]}
                                </p>
                              </div>
                            )}
                          </div>
                        ) : (
                          <ImageGeneratorAdvanced
                            sectionTitle={section.title}
                            sectionContent={sections[section.id]}
                            blogTitle={blogTitle}
                            onGenerate={(style, ratio, customPrompt) => generateImage(section.id, section.title, sections[section.id], style, ratio, customPrompt)}
                            onUpload={(file) => uploadImage(section.id, file)}
                            onSelectFromLibrary={(imageUrl) => {
                              setSectionImages(prev => ({
                                ...prev,
                                [section.id]: imageUrl
                              }));
                            }}
                            isGenerating={generatingImage === section.id}
                            isUploading={uploadingImage === section.id}
                          />
                        )}

                        {/* Section Content */}
                        {editingSection === section.id ? (
                          <RichTextEditor
                            content={sections[section.id]}
                            onSave={(newContent) => {
                              setSections(prev => ({
                                ...prev,
                                [section.id]: newContent
                              }));
                              setEditingSection(null);
                            }}
                            onCancel={() => setEditingSection(null)}
                          />
                        ) : (
                          <div className="prose prose-gray max-w-none relative">
                            <div className="flex items-center justify-between mb-4">
                              <div className="flex-1" />
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => setEditingSection(section.id)}
                                className="gap-2 border-indigo-300 text-indigo-700 hover:bg-indigo-50"
                              >
                                <span className="text-sm">✏️ Edit Content</span>
                              </Button>
                            </div>
                            
                            <ContentExpander
                              content={sections[section.id]}
                              sectionTitle={section.title}
                              blogTitle={blogTitle}
                              onExpand={(expandedContent) => {
                                setSections(prev => ({
                                  ...prev,
                                  [section.id]: expandedContent
                                }));
                              }}
                            />
                            {sections[section.id]
                              .replace(/^##\s+/gm, '')
                              .replace(/\*\*/g, '')
                              .replace(/^#\s+/gm, '')
                              .split('\n\n')
                              .map((paragraph, idx) => (
                                <p key={idx} className="text-gray-700 leading-relaxed mb-4">
                                  {paragraph}
                                </p>
                              ))}
                          </div>
                        )}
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
            </div>
          )}
        </main>

      </div>

      {/* Export Dialog */}
      <ExportDialog
        open={showExportDialog}
        onClose={() => setShowExportDialog(false)}
        onExport={handleExport}
        isExporting={isExporting}
      />

      {/* Preview Dialog */}
      <BlogPreview
        open={showPreview}
        onClose={() => setShowPreview(false)}
        title={blogTitle}
        outline={outline}
        sections={sections}
        sectionImages={sectionImages}
      />
      </div>
      );
      }