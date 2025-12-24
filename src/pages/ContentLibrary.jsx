import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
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
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  ArrowLeft,
  Search,
  Trash2,
  Eye,
  Copy,
  FileText,
  Calendar,
  Loader2,
  Tag,
  Filter,
  TrendingUp,
  History,
  Edit,
  Sparkles
} from 'lucide-react';
import { format } from 'date-fns';
import { INDUSTRY_VOICES } from '@/components/blog/IndustryVoices';
import VersionHistory from '@/components/blog/VersionHistory';
import ExportMenu from '@/components/blog/ExportMenu';
import SEOAnalysisPanel from '@/components/blog/SEOAnalysisPanel';

export default function ContentLibrary() {
  const queryClient = useQueryClient();
  const [searchQuery, setSearchQuery] = useState('');
  const [industryFilter, setIndustryFilter] = useState('all');
  const [selectedPost, setSelectedPost] = useState(null);
  const [showPreview, setShowPreview] = useState(false);
  const [showVersionHistory, setShowVersionHistory] = useState(false);
  const [versionHistoryPostId, setVersionHistoryPostId] = useState(null);
  const [showSEOAnalysis, setShowSEOAnalysis] = useState(false);
  const [seoAnalysisPost, setSeoAnalysisPost] = useState(null);

  const { data: posts, isLoading } = useQuery({
    queryKey: ['savedBlogPosts'],
    queryFn: () => base44.entities.SavedBlogPost.list('-created_date'),
    initialData: [],
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.SavedBlogPost.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['savedBlogPosts'] });
    },
  });

  const restoreVersionMutation = useMutation({
    mutationFn: async ({ postId, version }) => {
      // Save current version first
      const currentPost = posts.find(p => p.id === postId);
      if (currentPost) {
        const versions = await base44.entities.BlogPostVersion.filter({ post_id: postId });
        await base44.entities.BlogPostVersion.create({
          post_id: postId,
          version_number: versions.length + 1,
          title: currentPost.title,
          content: currentPost.content,
          outline: currentPost.outline,
          sections: currentPost.sections,
          word_count: currentPost.word_count,
          change_summary: 'Auto-saved before version restore'
        });
      }

      // Restore the selected version
      await base44.entities.SavedBlogPost.update(postId, {
        title: version.title,
        content: version.content,
        outline: version.outline,
        sections: version.sections,
        word_count: version.word_count
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['savedBlogPosts'] });
      queryClient.invalidateQueries({ queryKey: ['postVersions'] });
    },
  });

  const handleDelete = (id) => {
    if (confirm('Are you sure you want to delete this saved post?')) {
      deleteMutation.mutate(id);
    }
  };

  const handleLoadToEditor = (post) => {
    const params = new URLSearchParams({
      title: post.title,
      industry: post.industry || '',
      audience: post.target_audience || '',
      tone: post.writing_tone || 'professional',
      length: 'medium',
      voice: 'reader',
      wordsPerSection: 'very-short',
      source: 'ai',
      loadedPostId: post.id
    });
    window.location.href = createPageUrl('BlogEditor') + '?' + params.toString();
  };

  const handleCopyContent = async (content) => {
    await navigator.clipboard.writeText(content);
    alert('Content copied to clipboard!');
  };

  const filteredPosts = posts.filter(post => {
    const matchesSearch = !searchQuery || 
      post.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      post.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
      post.tags?.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()));
    
    const matchesIndustry = industryFilter === 'all' || post.industry === industryFilter;
    
    return matchesSearch && matchesIndustry;
  });

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white">
      {/* Header */}
      <div className="bg-white border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-6 py-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-4xl font-bold text-gray-900 mb-2">Content Library</h1>
              <p className="text-gray-500 text-lg">Manage and reuse your saved blog posts</p>
            </div>
            <Link to={createPageUrl('Home')}>
              <Button variant="outline" className="gap-2">
                <ArrowLeft className="w-4 h-4" />
                Back
              </Button>
            </Link>
          </div>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="md:col-span-2">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <Input
                  placeholder="Search by title, content, or tags..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 h-11"
                />
              </div>
            </div>
            <Select value={industryFilter} onValueChange={setIndustryFilter}>
              <SelectTrigger className="h-11">
                <Filter className="w-4 h-4 mr-2" />
                <SelectValue placeholder="Filter by industry" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Industries</SelectItem>
                {Object.entries(INDUSTRY_VOICES).map(([key, data]) => (
                  <SelectItem key={key} value={key}>
                    {data.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          
          <div className="mt-4 flex items-center justify-between text-sm text-gray-600">
            <span>{filteredPosts.length} posts found</span>
          </div>
        </div>

        {/* Posts Grid */}
        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-8 h-8 text-indigo-500 animate-spin" />
          </div>
        ) : filteredPosts.length === 0 ? (
          <div className="text-center py-20">
            <FileText className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500 text-lg mb-2">No saved posts found</p>
            <p className="text-gray-400">Start creating blog posts to build your library</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <AnimatePresence>
              {filteredPosts.map((post, index) => (
                <motion.div
                  key={post.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ delay: index * 0.05 }}
                  className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-lg transition-shadow"
                >
                  <div className="flex items-start justify-between mb-4">
                    <h3 className="text-lg font-semibold text-gray-900 line-clamp-2 flex-1">
                      {post.title}
                    </h3>
                  </div>

                  <p className="text-sm text-gray-600 line-clamp-3 mb-4">
                    {post.content.substring(0, 150)}...
                  </p>

                  {/* Tags */}
                  {post.tags && post.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1 mb-4">
                      {post.tags.slice(0, 3).map((tag, idx) => (
                        <span key={idx} className="text-xs bg-indigo-50 text-indigo-700 px-2 py-1 rounded">
                          {tag}
                        </span>
                      ))}
                      {post.tags.length > 3 && (
                        <span className="text-xs text-gray-500 px-2 py-1">
                          +{post.tags.length - 3} more
                        </span>
                      )}
                    </div>
                  )}

                  {/* Metadata */}
                  <div className="flex items-center gap-4 mb-4 text-xs text-gray-500">
                    <div className="flex items-center gap-1">
                      <Calendar className="w-3 h-3" />
                      {format(new Date(post.created_date), 'MMM d, yyyy')}
                    </div>
                    <div className="flex items-center gap-1">
                      <FileText className="w-3 h-3" />
                      {post.word_count || 'N/A'} words
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="space-y-2 pt-4 border-t border-gray-100">
                    <div className="flex items-center gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          setSelectedPost(post);
                          setShowPreview(true);
                        }}
                        className="flex-1 gap-2"
                      >
                        <Eye className="w-3 h-3" />
                        Preview
                      </Button>
                      <Button
                        size="sm"
                        onClick={() => handleLoadToEditor(post)}
                        className="flex-1 gap-2 bg-indigo-600 hover:bg-indigo-700"
                      >
                        <Edit className="w-3 h-3" />
                        Edit
                      </Button>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          setSeoAnalysisPost(post);
                          setShowSEOAnalysis(true);
                        }}
                        className="flex-1 gap-2 border-indigo-200 text-indigo-700 hover:bg-indigo-50"
                      >
                        <Sparkles className="w-3 h-3" />
                        SEO
                      </Button>
                      <ExportMenu post={post} />
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          setVersionHistoryPostId(post.id);
                          setShowVersionHistory(true);
                        }}
                        className="gap-2"
                      >
                        <History className="w-3 h-3" />
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleCopyContent(post.content)}
                      >
                        <Copy className="w-3 h-3" />
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleDelete(post.id)}
                        className="text-red-600 hover:text-red-700 hover:bg-red-50"
                      >
                        <Trash2 className="w-3 h-3" />
                      </Button>
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>

      {/* SEO Analysis Dialog */}
      <Dialog open={showSEOAnalysis} onOpenChange={setShowSEOAnalysis}>
        <DialogContent className="max-w-4xl max-h-[90vh]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-indigo-600" />
              SEO Analysis - {seoAnalysisPost?.title}
            </DialogTitle>
            <DialogDescription>
              AI-powered SEO insights with real-time SERP data
            </DialogDescription>
          </DialogHeader>
          
          {seoAnalysisPost && (
            <SEOAnalysisPanel
              post={seoAnalysisPost}
              allPosts={posts}
            />
          )}
        </DialogContent>
      </Dialog>

      {/* Version History */}
      <VersionHistory
        postId={versionHistoryPostId}
        open={showVersionHistory}
        onClose={() => {
          setShowVersionHistory(false);
          setVersionHistoryPostId(null);
        }}
        onRestore={(version) => {
          restoreVersionMutation.mutate({
            postId: versionHistoryPostId,
            version: version
          });
        }}
      />

      {/* Preview Dialog */}
      <Dialog open={showPreview} onOpenChange={setShowPreview}>
        <DialogContent className="max-w-4xl max-h-[80vh]">
          <DialogHeader>
            <DialogTitle>{selectedPost?.title}</DialogTitle>
            <DialogDescription>
              <div className="flex items-center gap-4 text-sm mt-2">
                <span>{format(new Date(selectedPost?.created_date || new Date()), 'MMMM d, yyyy')}</span>
                <span>•</span>
                <span>{selectedPost?.word_count || 0} words</span>
                {selectedPost?.industry && (
                  <>
                    <span>•</span>
                    <span>{INDUSTRY_VOICES[selectedPost.industry]?.label || selectedPost.industry}</span>
                  </>
                )}
              </div>
            </DialogDescription>
          </DialogHeader>

          <ScrollArea className="h-96 w-full rounded-md border p-6">
            {selectedPost?.tags && selectedPost.tags.length > 0 && (
              <div className="mb-6">
                <p className="text-xs font-medium text-gray-500 uppercase mb-2">Tags</p>
                <div className="flex flex-wrap gap-2">
                  {selectedPost.tags.map((tag, idx) => (
                    <span key={idx} className="text-xs bg-indigo-100 text-indigo-700 px-3 py-1 rounded-full">
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            )}
            
            <div className="prose prose-gray max-w-none">
              {selectedPost?.content.split('\n\n').map((paragraph, idx) => (
                <p key={idx} className="text-gray-700 leading-relaxed mb-4">
                  {paragraph}
                </p>
              ))}
            </div>
          </ScrollArea>

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowPreview(false)}>
              Close
            </Button>
            <Button onClick={() => handleLoadToEditor(selectedPost)} className="bg-indigo-600 hover:bg-indigo-700">
              Load to Editor
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}