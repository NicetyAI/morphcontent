import React from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Link, useNavigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Trash2, Calendar, Sparkles } from 'lucide-react';

const PLATFORM_ICONS = {
  linkedin: '💼',
  facebook: '👥',
  instagram: '📸',
  twitter: '🐦',
  ad_copy: '📢'
};

export default function SavedSocialPosts() {
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  const { data: savedPosts, isLoading } = useQuery({
    queryKey: ['socialMediaPosts'],
    queryFn: () => base44.entities.SocialMediaPost.list('-created_date', 100),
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
    const params = new URLSearchParams({
      loadPostId: post.id
    });
    navigate(createPageUrl('SocialMediaManager') + '?' + params.toString());
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] p-6 lg:p-10">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <Link to={createPageUrl('SocialMediaManager')}>
            <Button variant="outline" className="gap-2 mb-4">
              <ArrowLeft className="w-4 h-4" />
              Back to Manager
            </Button>
          </Link>
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-purple-500 rounded-lg shadow-lg shadow-purple-200">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <h1 className="text-3xl font-bold text-gray-900">Saved Drafts</h1>
          </div>
          <p className="text-gray-500">
            {savedPosts.length} saved social media posts
          </p>
        </div>

        {/* Content */}
        {isLoading ? (
          <div className="text-center py-12 text-gray-400">Loading...</div>
        ) : savedPosts.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-2xl border-2 border-dashed border-gray-200">
            <div className="w-20 h-20 bg-purple-50 rounded-full flex items-center justify-center mx-auto mb-4">
              <Sparkles className="w-10 h-10 text-purple-400" />
            </div>
            <p className="text-lg font-semibold text-gray-700 mb-2">No saved posts yet</p>
            <p className="text-sm text-gray-500 mb-6">Generate and save posts to see them here</p>
            <Link to={createPageUrl('SocialMediaManager')}>
              <Button className="bg-purple-600 hover:bg-purple-700">
                Create New Post
              </Button>
            </Link>
          </div>
        ) : (
          <div className="grid gap-4">
            {savedPosts.map((post) => (
              <div
                key={post.id}
                onClick={() => handleLoadPost(post)}
                className="bg-white border border-gray-200 rounded-xl p-6 hover:border-purple-300 hover:shadow-lg transition-all cursor-pointer"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-3 mb-3">
                      <span className="text-3xl">{PLATFORM_ICONS[post.platform]}</span>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-xs font-bold uppercase tracking-wider text-gray-500 px-2 py-1 bg-gray-100 rounded">
                          {post.platform}
                        </span>
                        <span className="text-xs px-2 py-1 bg-purple-100 text-purple-700 rounded-full font-semibold">
                          {post.content_type}
                        </span>
                        {post.goal && (
                          <span className="text-xs px-2 py-1 bg-blue-100 text-blue-700 rounded-full font-semibold">
                            {post.goal}
                          </span>
                        )}
                      </div>
                    </div>
                    <h3 className="font-bold text-gray-900 mb-2 text-lg line-clamp-2">
                      {post.title}
                    </h3>
                    {post.variations?.[post.selected_variation || 0] && (
                      <p className="text-sm text-gray-600 line-clamp-3 mb-3">
                        {post.variations[post.selected_variation || 0].hook}
                      </p>
                    )}
                    <div className="flex items-center gap-4 text-xs text-gray-400">
                      <div className="flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        {new Date(post.created_date).toLocaleDateString()}
                      </div>
                      <span>{post.variations?.length || 0} variations</span>
                      {post.industry && (
                        <span className="capitalize">{post.industry.replace('_', ' ')}</span>
                      )}
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={(e) => handleDelete(post.id, e)}
                    className="text-gray-400 hover:text-red-600 flex-shrink-0"
                  >
                    <Trash2 className="w-5 h-5" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}