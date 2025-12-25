import React, { useState } from 'react';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import { X, Trash2, ExternalLink, Calendar } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

const PLATFORM_ICONS = {
  linkedin: '💼',
  facebook: '👥',
  instagram: '📸',
  twitter: '🐦',
  ad_copy: '📢'
};

export default function SavedPostsLibrary({ open, onClose, onLoadPost }) {
  const queryClient = useQueryClient();

  const { data: savedPosts, isLoading } = useQuery({
    queryKey: ['socialMediaPosts'],
    queryFn: () => base44.entities.SocialMediaPost.list('-created_date', 50),
    enabled: open,
    initialData: []
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.SocialMediaPost.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['socialMediaPosts'] });
    }
  });

  const handleDelete = async (id, e) => {
    e.stopPropagation();
    if (confirm('Delete this saved post?')) {
      deleteMutation.mutate(id);
    }
  };

  const handleLoadPost = (post) => {
    if (onLoadPost) {
      onLoadPost(post);
      onClose();
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl h-[90vh] p-0 gap-0">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-200 bg-white">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">Saved Drafts</h2>
            <p className="text-sm text-gray-500">{savedPosts.length} saved posts</p>
          </div>
          <Button variant="ghost" size="icon" onClick={onClose}>
            <X className="w-4 h-4" />
          </Button>
        </div>

        {/* Content */}
        <ScrollArea className="flex-1">
          <div className="p-6">
            {isLoading ? (
              <div className="text-center py-12 text-gray-400">Loading...</div>
            ) : savedPosts.length === 0 ? (
              <div className="text-center py-12 text-gray-400">
                <p className="text-lg font-medium mb-2">No saved posts yet</p>
                <p className="text-sm">Generate and save posts to see them here</p>
              </div>
            ) : (
              <div className="grid gap-4">
                {savedPosts.map((post) => (
                  <div
                    key={post.id}
                    onClick={() => handleLoadPost(post)}
                    className="bg-white border border-gray-200 rounded-xl p-4 hover:border-indigo-300 hover:shadow-md transition-all cursor-pointer"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-2">
                          <span className="text-2xl">{PLATFORM_ICONS[post.platform]}</span>
                          <span className="text-xs font-bold uppercase tracking-wider text-gray-500">
                            {post.platform}
                          </span>
                          <span className="text-xs px-2 py-0.5 bg-purple-100 text-purple-700 rounded-full">
                            {post.content_type}
                          </span>
                          {post.goal && (
                            <span className="text-xs px-2 py-0.5 bg-blue-100 text-blue-700 rounded-full">
                              {post.goal}
                            </span>
                          )}
                        </div>
                        <h3 className="font-semibold text-gray-900 mb-2 line-clamp-2">
                          {post.title}
                        </h3>
                        {post.variations?.[post.selected_variation || 0] && (
                          <p className="text-sm text-gray-600 line-clamp-2">
                            {post.variations[post.selected_variation || 0].hook}
                          </p>
                        )}
                        <div className="flex items-center gap-4 mt-3 text-xs text-gray-400">
                          <div className="flex items-center gap-1">
                            <Calendar className="w-3 h-3" />
                            {new Date(post.created_date).toLocaleDateString()}
                          </div>
                          <span>{post.variations?.length || 0} variations</span>
                          {post.industry && <span className="capitalize">{post.industry.replace('_', ' ')}</span>}
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={(e) => handleDelete(post.id, e)}
                          className="text-gray-400 hover:text-red-600"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}