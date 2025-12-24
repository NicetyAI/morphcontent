import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import { 
  Sparkles, 
  Upload, 
  Loader2, 
  RefreshCw,
  Wand2,
  Image as ImageIcon,
  Info,
  Library
} from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';

const IMAGE_STYLES = [
  {
    value: 'illustrative',
    label: 'Illustrative',
    description: 'Simple icons and flat design graphics',
    icon: '🎨',
    example: 'Perfect for concept explanations and educational content'
  },
  {
    value: 'photorealistic',
    label: 'Photorealistic',
    description: 'Professional photography style',
    icon: '📸',
    example: 'Best for real-world scenarios and people'
  },
  {
    value: 'professional',
    label: 'Professional',
    description: 'Modern business and corporate',
    icon: '💼',
    example: 'Great for business content and formal topics'
  },
  {
    value: 'creative',
    label: 'Creative',
    description: 'Artistic and visually striking',
    icon: '✨',
    example: 'Eye-catching headers and feature images'
  },
  {
    value: 'minimalist',
    label: 'Minimalist',
    description: 'Clean and simple composition',
    icon: '⚪',
    example: 'Elegant and focused visuals'
  }
];

export default function ImageGeneratorAdvanced({ 
  sectionTitle,
  sectionContent,
  blogTitle,
  onGenerate, 
  onUpload,
  onSelectFromLibrary,
  isGenerating, 
  isUploading 
}) {
  const [imageStyle, setImageStyle] = useState('illustrative');
  const [aspectRatio, setAspectRatio] = useState('16:9');
  const [customPrompt, setCustomPrompt] = useState('');
  const [isGeneratingPrompt, setIsGeneratingPrompt] = useState(false);
  const [showPromptEditor, setShowPromptEditor] = useState(false);
  const [suggestedKeywords, setSuggestedKeywords] = useState([]);
  const [showLibrary, setShowLibrary] = useState(false);

  const { data: libraryImages = [] } = useQuery({
    queryKey: ['mediaImages'],
    queryFn: () => base44.entities.MediaImage.filter({ status: 'completed' }, '-created_date'),
    enabled: showLibrary
  });

  const handleGeneratePrompt = async () => {
    setIsGeneratingPrompt(true);
    try {
      const { data } = await base44.functions.invoke('generateDetailedImagePrompt', {
        sectionTitle,
        sectionContent,
        imageStyle,
        blogTitle
      });
      setCustomPrompt(data.detailed_prompt);
      setShowPromptEditor(true);

      // Extract keywords from the prompt for suggestions
      const keywords = data.detailed_prompt
        .match(/\b[A-Z][a-z]+(?:\s+[A-Z][a-z]+)*\b/g)
        ?.slice(0, 5) || [];
      setSuggestedKeywords(keywords);
    } catch (error) {
      console.error('Failed to generate prompt:', error);
    } finally {
      setIsGeneratingPrompt(false);
    }
  };

  const handleGenerate = () => {
    if (customPrompt) {
      onGenerate(imageStyle, aspectRatio, customPrompt);
    } else {
      onGenerate(imageStyle, aspectRatio);
    }
  };

  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      onUpload(file);
    }
  };

  const selectedStyle = IMAGE_STYLES.find(s => s.value === imageStyle);

  return (
    <div className="space-y-4 p-5 bg-gradient-to-br from-gray-50 to-indigo-50/30 rounded-lg border border-indigo-200">
      <div className="flex items-center justify-between">
        <h4 className="font-semibold text-gray-900 flex items-center gap-2">
          <ImageIcon className="w-4 h-4 text-indigo-600" />
          AI Image Generation
        </h4>
        <Popover>
          <PopoverTrigger asChild>
            <Button variant="ghost" size="sm" className="h-7 w-7 p-0">
              <Info className="w-4 h-4 text-gray-400" />
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-80">
            <div className="space-y-2">
              <p className="text-sm font-semibold">How it works:</p>
              <ol className="text-xs text-gray-600 space-y-1 list-decimal list-inside">
                <li>Choose your preferred image style</li>
                <li>AI analyzes your content to create an optimized prompt</li>
                <li>Review and refine the prompt if needed</li>
                <li>Generate your custom image</li>
              </ol>
            </div>
          </PopoverContent>
        </Popover>
      </div>
      
      {/* Style Selection */}
      <div className="space-y-2">
        <Label className="text-sm text-gray-700 flex items-center gap-2">
          Image Style
          <span className="text-xs text-gray-500 font-normal">
            ({selectedStyle?.example})
          </span>
        </Label>
        <Select value={imageStyle} onValueChange={setImageStyle}>
          <SelectTrigger className="h-10">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {IMAGE_STYLES.map(style => (
              <SelectItem key={style.value} value={style.value}>
                <div className="flex items-center gap-2">
                  <span>{style.icon}</span>
                  <div className="flex flex-col">
                    <span className="font-medium">{style.label}</span>
                    <span className="text-xs text-gray-500">{style.description}</span>
                  </div>
                </div>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label className="text-sm text-gray-700">Aspect Ratio</Label>
        <Select value={aspectRatio} onValueChange={setAspectRatio}>
          <SelectTrigger className="h-9">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="16:9">16:9 (Landscape)</SelectItem>
            <SelectItem value="4:3">4:3 (Standard)</SelectItem>
            <SelectItem value="1:1">1:1 (Square)</SelectItem>
            <SelectItem value="9:16">9:16 (Portrait)</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* AI Prompt Generation */}
      <div className="space-y-3">
        <Button
          onClick={handleGeneratePrompt}
          disabled={isGeneratingPrompt}
          variant="outline"
          size="sm"
          className="w-full border-indigo-300 hover:bg-indigo-50"
        >
          {isGeneratingPrompt ? (
            <>
              <Loader2 className="w-3 h-3 mr-2 animate-spin" />
              Analyzing Content...
            </>
          ) : (
            <>
              <Wand2 className="w-3 h-3 mr-2" />
              Generate AI Prompt
            </>
          )}
        </Button>

        {/* Prompt Editor */}
        {showPromptEditor && (
          <div className="space-y-2 bg-white p-3 rounded-lg border border-gray-200">
            <div className="flex items-center justify-between">
              <Label className="text-xs text-gray-700">Generated Prompt</Label>
              <Button
                onClick={handleGeneratePrompt}
                variant="ghost"
                size="sm"
                className="h-6 text-xs"
                disabled={isGeneratingPrompt}
              >
                <RefreshCw className="w-3 h-3 mr-1" />
                Regenerate
              </Button>
            </div>
            <Textarea
              value={customPrompt}
              onChange={(e) => setCustomPrompt(e.target.value)}
              placeholder="AI-generated prompt will appear here..."
              className="text-xs min-h-[100px] resize-none"
            />
            {suggestedKeywords.length > 0 && (
              <div className="pt-2 border-t border-gray-100">
                <p className="text-xs text-gray-500 mb-2">Suggested keywords:</p>
                <div className="flex flex-wrap gap-1">
                  {suggestedKeywords.map((keyword, idx) => (
                    <span
                      key={idx}
                      className="text-xs px-2 py-0.5 bg-indigo-100 text-indigo-700 rounded-full"
                    >
                      {keyword}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Action Buttons */}
      <div className="flex gap-2 pt-2">
        <Button
          onClick={handleGenerate}
          disabled={isGenerating || isUploading}
          size="sm"
          className="flex-1 bg-indigo-600 hover:bg-indigo-700 h-9"
        >
          {isGenerating ? (
            <>
              <Loader2 className="w-3 h-3 mr-2 animate-spin" />
              Generating...
            </>
          ) : (
            <>
              <Sparkles className="w-3 h-3 mr-2" />
              Generate
            </>
          )}
        </Button>

        <label className="flex-1">
          <input
            type="file"
            accept="image/*"
            onChange={handleFileUpload}
            disabled={isGenerating || isUploading}
            className="hidden"
          />
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={isGenerating || isUploading}
            className="w-full h-9"
            onClick={(e) => {
              e.preventDefault();
              e.currentTarget.previousElementSibling?.click();
            }}
          >
            {isUploading ? (
              <>
                <Loader2 className="w-3 h-3 mr-2 animate-spin" />
                Uploading...
              </>
            ) : (
              <>
                <Upload className="w-3 h-3 mr-2" />
                Upload
              </>
            )}
          </Button>
        </label>
      </div>

      <Button
        onClick={() => setShowLibrary(true)}
        variant="outline"
        size="sm"
        className="w-full gap-2 border-indigo-200 text-indigo-700 hover:bg-indigo-50"
      >
        <Library className="w-3 h-3" />
        Choose from Library
      </Button>

      <p className="text-xs text-gray-500 text-center">
        Images saved to Media Library • Check status anytime
      </p>

      {/* Library Picker Dialog */}
      <Dialog open={showLibrary} onOpenChange={setShowLibrary}>
        <DialogContent className="max-w-4xl max-h-[80vh]">
          <DialogHeader>
            <DialogTitle>Choose from Media Library</DialogTitle>
          </DialogHeader>
          <ScrollArea className="h-[500px] pr-4">
            {libraryImages.length === 0 ? (
              <div className="text-center py-12">
                <ImageIcon className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                <p className="text-gray-500">No images in library yet</p>
              </div>
            ) : (
              <div className="grid grid-cols-3 gap-4">
                {libraryImages.map((img) => (
                  <button
                    key={img.id}
                    onClick={() => {
                      onSelectFromLibrary(img.image_url);
                      setShowLibrary(false);
                    }}
                    className="group relative aspect-video rounded-lg overflow-hidden border-2 border-transparent hover:border-indigo-500 transition-all"
                  >
                    <img
                      src={img.image_url}
                      alt={img.prompt}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                      <span className="text-white text-sm font-medium">Select</span>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </ScrollArea>
        </DialogContent>
      </Dialog>
    </div>
  );
}