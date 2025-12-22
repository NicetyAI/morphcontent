import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { 
  Wand2, 
  Search, 
  Lightbulb, 
  TrendingUp,
  Loader2,
  CheckCircle,
  AlertCircle,
  Info
} from 'lucide-react';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { ScrollArea } from '@/components/ui/scroll-area';

export default function RevisionTools({ 
  content, 
  onRevise,
  isProcessing 
}) {
  const [results, setResults] = useState(null);
  const [activeType, setActiveType] = useState(null);

  const handleRevision = async (type) => {
    setActiveType(type);
    setResults(null);
    const result = await onRevise(type);
    setResults({ type, data: result });
    setActiveType(null);
  };

  const RevisionResult = ({ data, type }) => {
    if (!data) return null;

    if (type === 'readability') {
      return (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-gray-700">Readability Score</span>
            <span className={`text-lg font-bold ${
              data.score >= 70 ? 'text-green-600' : 
              data.score >= 50 ? 'text-amber-600' : 'text-red-600'
            }`}>
              {data.score}/100
            </span>
          </div>
          <p className="text-sm text-gray-600">{data.assessment}</p>
          {data.suggestions?.length > 0 && (
            <div className="space-y-2 pt-2 border-t">
              <p className="text-xs font-medium text-gray-700">Suggestions:</p>
              {data.suggestions.map((suggestion, idx) => (
                <p key={idx} className="text-xs text-gray-600">• {suggestion}</p>
              ))}
            </div>
          )}
        </div>
      );
    }

    if (type === 'plagiarism') {
      return (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-gray-700">Originality Score</span>
            <span className={`text-lg font-bold ${
              data.score >= 90 ? 'text-green-600' : 
              data.score >= 70 ? 'text-amber-600' : 'text-red-600'
            }`}>
              {data.score}%
            </span>
          </div>
          {data.score >= 90 ? (
            <div className="flex items-start gap-2 text-sm text-green-700 bg-green-50 p-3 rounded-lg">
              <CheckCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
              <p>Content appears to be original and unique.</p>
            </div>
          ) : (
            <div className="flex items-start gap-2 text-sm text-amber-700 bg-amber-50 p-3 rounded-lg">
              <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
              <p>{data.message}</p>
            </div>
          )}
        </div>
      );
    }

    if (type === 'improvements') {
      return (
        <div className="space-y-2">
          {data.suggestions?.map((item, idx) => (
            <div key={idx} className="bg-blue-50 p-3 rounded-lg text-sm">
              <p className="font-medium text-blue-900 mb-1">{item.category}</p>
              <p className="text-blue-700 text-xs">{item.suggestion}</p>
            </div>
          ))}
        </div>
      );
    }

    if (type === 'seo') {
      return (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-gray-700">SEO Score</span>
            <span className={`text-lg font-bold ${
              data.score >= 80 ? 'text-green-600' : 
              data.score >= 60 ? 'text-amber-600' : 'text-red-600'
            }`}>
              {data.score}/100
            </span>
          </div>
          {data.keywords?.length > 0 && (
            <div className="space-y-1">
              <p className="text-xs font-medium text-gray-700">Key Terms:</p>
              <div className="flex flex-wrap gap-1">
                {data.keywords.map((kw, idx) => (
                  <span key={idx} className="text-xs bg-indigo-100 text-indigo-700 px-2 py-1 rounded">
                    {kw}
                  </span>
                ))}
              </div>
            </div>
          )}
          {data.recommendations?.length > 0 && (
            <div className="space-y-1 pt-2 border-t">
              <p className="text-xs font-medium text-gray-700">Recommendations:</p>
              {data.recommendations.map((rec, idx) => (
                <p key={idx} className="text-xs text-gray-600">• {rec}</p>
              ))}
            </div>
          )}
        </div>
      );
    }

    return null;
  };

  return (
    <div className="flex items-center gap-2 flex-wrap">
      <Popover>
        <PopoverTrigger asChild>
          <Button
            size="sm"
            variant="outline"
            onClick={() => handleRevision('readability')}
            disabled={isProcessing || activeType === 'readability'}
            className="text-xs h-8"
          >
            {activeType === 'readability' ? (
              <Loader2 className="w-3 h-3 mr-1.5 animate-spin" />
            ) : (
              <Wand2 className="w-3 h-3 mr-1.5" />
            )}
            Readability
          </Button>
        </PopoverTrigger>
        {results?.type === 'readability' && (
          <PopoverContent className="w-80">
            <RevisionResult data={results.data} type="readability" />
          </PopoverContent>
        )}
      </Popover>

      <Popover>
        <PopoverTrigger asChild>
          <Button
            size="sm"
            variant="outline"
            onClick={() => handleRevision('plagiarism')}
            disabled={isProcessing || activeType === 'plagiarism'}
            className="text-xs h-8"
          >
            {activeType === 'plagiarism' ? (
              <Loader2 className="w-3 h-3 mr-1.5 animate-spin" />
            ) : (
              <Search className="w-3 h-3 mr-1.5" />
            )}
            Plagiarism
          </Button>
        </PopoverTrigger>
        {results?.type === 'plagiarism' && (
          <PopoverContent className="w-80">
            <RevisionResult data={results.data} type="plagiarism" />
          </PopoverContent>
        )}
      </Popover>

      <Popover>
        <PopoverTrigger asChild>
          <Button
            size="sm"
            variant="outline"
            onClick={() => handleRevision('improvements')}
            disabled={isProcessing || activeType === 'improvements'}
            className="text-xs h-8"
          >
            {activeType === 'improvements' ? (
              <Loader2 className="w-3 h-3 mr-1.5 animate-spin" />
            ) : (
              <Lightbulb className="w-3 h-3 mr-1.5" />
            )}
            Improvements
          </Button>
        </PopoverTrigger>
        {results?.type === 'improvements' && (
          <PopoverContent className="w-96">
            <ScrollArea className="max-h-80">
              <RevisionResult data={results.data} type="improvements" />
            </ScrollArea>
          </PopoverContent>
        )}
      </Popover>

      <Popover>
        <PopoverTrigger asChild>
          <Button
            size="sm"
            variant="outline"
            onClick={() => handleRevision('seo')}
            disabled={isProcessing || activeType === 'seo'}
            className="text-xs h-8"
          >
            {activeType === 'seo' ? (
              <Loader2 className="w-3 h-3 mr-1.5 animate-spin" />
            ) : (
              <TrendingUp className="w-3 h-3 mr-1.5" />
            )}
            SEO
          </Button>
        </PopoverTrigger>
        {results?.type === 'seo' && (
          <PopoverContent className="w-80">
            <RevisionResult data={results.data} type="seo" />
          </PopoverContent>
        )}
      </Popover>
    </div>
  );
}