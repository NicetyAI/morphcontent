import React, { useState } from 'react';
import { X, Share2, Copy, Check, Mail, Globe, Lock } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';

export default function ShareTemplateDialog({ template, onClose }) {
  const [shareEmails, setShareEmails] = useState('');
  const [isPublic, setIsPublic] = useState(template.is_public || false);
  const [copied, setCopied] = useState(false);
  const queryClient = useQueryClient();

  const shareUrl = `${window.location.origin}/shared-template/${template.share_id || template.id}`;

  const updateSharingMutation = useMutation({
    mutationFn: async ({ emails, isPublic }) => {
      const shareId = template.share_id || Math.random().toString(36).substring(2, 15);
      const emailList = emails.split(',').map(e => e.trim()).filter(e => e);
      
      return base44.entities.ImageGenerationJob.update(template.id, {
        share_id: shareId,
        shared_with: emailList,
        is_public: isPublic
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['imageGenerationJobs'] });
      toast.success('Sharing settings updated');
    }
  });

  const handleShare = () => {
    updateSharingMutation.mutate({ emails: shareEmails, isPublic });
  };

  const copyShareLink = () => {
    navigator.clipboard.writeText(shareUrl);
    setCopied(true);
    toast.success('Link copied to clipboard');
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[60] p-4">
      <div className="glass-strong border border-gray-200 rounded-xl w-full max-w-lg shadow-2xl">
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div className="flex items-center gap-3">
            <Share2 className="w-5 h-5 text-indigo-600" />
            <h3 className="text-lg font-bold text-gray-900">Share Template</h3>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          <div>
            <p className="text-sm font-semibold text-gray-900 mb-1">{template.name}</p>
            <p className="text-xs text-gray-600">{template.template_description || 'No description'}</p>
          </div>

          {/* Public/Private Toggle */}
          <div className="glass border border-gray-200 rounded-xl p-4">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                {isPublic ? (
                  <Globe className="w-4 h-4 text-blue-600" />
                ) : (
                  <Lock className="w-4 h-4 text-gray-600" />
                )}
                <span className="text-sm font-bold text-gray-900">
                  {isPublic ? 'Public Template' : 'Private Template'}
                </span>
              </div>
              <button
                onClick={() => setIsPublic(!isPublic)}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                  isPublic ? 'bg-blue-600' : 'bg-gray-300'
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                    isPublic ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>
            <p className="text-xs text-gray-600">
              {isPublic
                ? 'Anyone with the link can view and import this template'
                : 'Only people you specify can access this template'}
            </p>
          </div>

          {/* Share Link */}
          <div>
            <label className="text-xs font-bold text-gray-600 ml-1 mb-1.5 block">Shareable Link</label>
            <div className="flex gap-2">
              <input
                type="text"
                value={shareUrl}
                readOnly
                className="flex-1 glass border border-gray-300 rounded-lg px-3 py-2 text-sm font-mono"
              />
              <button
                onClick={copyShareLink}
                className="px-4 py-2 bg-indigo-600 text-white rounded-lg font-bold hover:bg-indigo-700 transition-colors flex items-center gap-2"
              >
                {copied ? (
                  <>
                    <Check className="w-4 h-4" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" />
                    Copy
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Share with specific users */}
          {!isPublic && (
            <div>
              <label className="text-xs font-bold text-gray-600 ml-1 mb-1.5 block flex items-center gap-2">
                <Mail className="w-3 h-3" />
                Share with specific users
              </label>
              <textarea
                value={shareEmails}
                onChange={(e) => setShareEmails(e.target.value)}
                placeholder="Enter email addresses separated by commas&#10;example@email.com, another@email.com"
                rows={3}
                className="w-full glass border border-gray-300 rounded-lg px-3 py-2 text-sm resize-none focus:ring-2 focus:ring-indigo-500/20"
              />
              <p className="text-xs text-gray-500 mt-1.5">
                These users will be able to view and import this template
              </p>
            </div>
          )}

          {/* Currently shared with */}
          {template.shared_with && template.shared_with.length > 0 && (
            <div className="glass border border-gray-200 rounded-xl p-4">
              <p className="text-xs font-bold text-gray-700 mb-2">Currently shared with:</p>
              <div className="flex flex-wrap gap-2">
                {template.shared_with.map((email, i) => (
                  <span
                    key={i}
                    className="px-2 py-1 bg-blue-100 text-blue-700 rounded-full text-xs font-semibold"
                  >
                    {email}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="p-6 border-t border-gray-200 flex gap-2">
          <button
            onClick={handleShare}
            disabled={updateSharingMutation.isPending}
            className="flex-1 py-2 bg-indigo-600 text-white rounded-lg font-bold hover:bg-indigo-700 transition-colors disabled:opacity-50"
          >
            {updateSharingMutation.isPending ? 'Updating...' : 'Update Sharing'}
          </button>
          <button
            onClick={onClose}
            className="flex-1 py-2 glass border border-gray-300 text-gray-700 rounded-lg font-bold hover:bg-gray-50 transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}