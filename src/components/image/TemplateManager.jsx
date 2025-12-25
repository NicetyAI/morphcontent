import React, { useState, useMemo } from 'react';
import { X, FolderPlus, Folder, Star, Trash2, Share2, Copy, History, Plus, Tag, Search, Filter, Download, Upload, Edit3, Check } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import TemplateVersionHistory from './TemplateVersionHistory';
import ShareTemplateDialog from './ShareTemplateDialog';

export default function TemplateManager({ onSelectTemplate, onClose }) {
  const [selectedFolder, setSelectedFolder] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTags, setSelectedTags] = useState([]);
  const [showNewFolderDialog, setShowNewFolderDialog] = useState(false);
  const [newFolderName, setNewFolderName] = useState('');
  const [editingTemplate, setEditingTemplate] = useState(null);
  const [showVersionHistory, setShowVersionHistory] = useState(null);
  const [showShareDialog, setShowShareDialog] = useState(null);
  const queryClient = useQueryClient();

  const { data: templates = [] } = useQuery({
    queryKey: ['imageGenerationJobs'],
    queryFn: () => base44.entities.ImageGenerationJob.list('-created_date', 100),
    initialData: []
  });

  const deleteTemplateMutation = useMutation({
    mutationFn: async (id) => base44.entities.ImageGenerationJob.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['imageGenerationJobs'] });
      toast.success('Template deleted');
    }
  });

  const updateTemplateMutation = useMutation({
    mutationFn: async ({ id, data }) => base44.entities.ImageGenerationJob.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['imageGenerationJobs'] });
      toast.success('Template updated');
      setEditingTemplate(null);
    }
  });

  const toggleFavoriteMutation = useMutation({
    mutationFn: async ({ id, isFavorite }) => {
      return base44.entities.ImageGenerationJob.update(id, { is_favorite: !isFavorite });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['imageGenerationJobs'] });
    }
  });

  const duplicateTemplateMutation = useMutation({
    mutationFn: async (template) => {
      const { id, created_date, updated_date, created_by, version, parent_template_id, share_id, ...rest } = template;
      return base44.entities.ImageGenerationJob.create({
        ...rest,
        name: `${template.name} (Copy)`,
        version: 1,
        share_id: Math.random().toString(36).substring(2, 15)
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['imageGenerationJobs'] });
      toast.success('Template duplicated');
    }
  });

  const createVersionMutation = useMutation({
    mutationFn: async (template) => {
      const { id, created_date, updated_date, created_by, ...rest } = template;
      return base44.entities.ImageGenerationJob.create({
        ...rest,
        name: `${template.name} v${(template.version || 1) + 1}`,
        version: (template.version || 1) + 1,
        parent_template_id: template.parent_template_id || template.id
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['imageGenerationJobs'] });
      toast.success('New version created');
    }
  });

  const folders = useMemo(() => {
    const folderSet = new Set(['all']);
    templates.forEach(t => {
      if (t.folder) folderSet.add(t.folder);
    });
    return Array.from(folderSet);
  }, [templates]);

  const allTags = useMemo(() => {
    const tagSet = new Set();
    templates.forEach(t => {
      if (t.tags) t.tags.forEach(tag => tagSet.add(tag));
    });
    return Array.from(tagSet);
  }, [templates]);

  const filteredTemplates = useMemo(() => {
    return templates.filter(t => {
      if (selectedFolder !== 'all' && t.folder !== selectedFolder) return false;
      if (searchQuery && !t.name.toLowerCase().includes(searchQuery.toLowerCase())) return false;
      if (selectedTags.length > 0 && !selectedTags.some(tag => t.tags?.includes(tag))) return false;
      return true;
    });
  }, [templates, selectedFolder, searchQuery, selectedTags]);

  const handleCreateFolder = () => {
    if (!newFolderName.trim()) {
      toast.error('Please enter a folder name');
      return;
    }
    setShowNewFolderDialog(false);
    setNewFolderName('');
    toast.success('Folder created! Assign templates to it by editing them.');
  };

  const handleSaveEdit = () => {
    if (!editingTemplate.name.trim()) {
      toast.error('Template name is required');
      return;
    }
    updateTemplateMutation.mutate({
      id: editingTemplate.id,
      data: {
        name: editingTemplate.name,
        template_description: editingTemplate.template_description,
        folder: editingTemplate.folder,
        tags: editingTemplate.tags || []
      }
    });
  };

  const toggleTag = (tag) => {
    setSelectedTags(prev =>
      prev.includes(tag) ? prev.filter(t => t !== tag) : [...prev, tag]
    );
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="glass-strong border border-gray-200 rounded-2xl w-full max-w-6xl h-[90vh] shadow-2xl flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div>
            <h3 className="text-xl font-bold text-gray-900">Template Library</h3>
            <p className="text-sm text-gray-600 mt-1">{filteredTemplates.length} templates</p>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="flex flex-1 overflow-hidden">
          {/* Sidebar */}
          <div className="w-64 border-r border-gray-200 p-4 space-y-4 overflow-y-auto">
            <div>
              <div className="flex items-center justify-between mb-2">
                <h4 className="text-xs font-bold text-gray-700 uppercase">Folders</h4>
                <button
                  onClick={() => setShowNewFolderDialog(true)}
                  className="p-1 hover:bg-gray-100 rounded"
                >
                  <FolderPlus className="w-4 h-4 text-gray-600" />
                </button>
              </div>
              <div className="space-y-1">
                {folders.map(folder => (
                  <button
                    key={folder}
                    onClick={() => setSelectedFolder(folder)}
                    className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-colors ${
                      selectedFolder === folder
                        ? 'bg-indigo-100 text-indigo-700 font-semibold'
                        : 'hover:bg-gray-100 text-gray-700'
                    }`}
                  >
                    <Folder className="w-4 h-4" />
                    <span className="capitalize">{folder}</span>
                  </button>
                ))}
              </div>
            </div>

            {allTags.length > 0 && (
              <div>
                <h4 className="text-xs font-bold text-gray-700 uppercase mb-2">Tags</h4>
                <div className="flex flex-wrap gap-1">
                  {allTags.map(tag => (
                    <button
                      key={tag}
                      onClick={() => toggleTag(tag)}
                      className={`px-2 py-1 rounded-full text-xs font-semibold transition-colors ${
                        selectedTags.includes(tag)
                          ? 'bg-indigo-600 text-white'
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                    >
                      {tag}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Main Content */}
          <div className="flex-1 flex flex-col overflow-hidden">
            {/* Search Bar */}
            <div className="p-4 border-b border-gray-200">
              <div className="relative">
                <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search templates..."
                  className="w-full glass border border-gray-300 rounded-lg pl-10 pr-4 py-2 text-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                />
              </div>
            </div>

            {/* Templates Grid */}
            <div className="flex-1 overflow-y-auto p-4">
              {filteredTemplates.length === 0 ? (
                <div className="text-center py-12">
                  <Folder className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                  <p className="text-gray-600 font-medium">No templates found</p>
                  <p className="text-sm text-gray-500 mt-1">Try adjusting your filters</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {filteredTemplates.map(template => (
                    <div
                      key={template.id}
                      className="glass border border-gray-200 rounded-xl p-4 hover:border-indigo-300 transition-all"
                    >
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <h5 className="font-bold text-gray-900 truncate">{template.name}</h5>
                            {template.is_favorite && (
                              <Star className="w-3 h-3 text-amber-500 fill-current flex-shrink-0" />
                            )}
                          </div>
                          {template.template_description && (
                            <p className="text-xs text-gray-600 line-clamp-2 mb-2">
                              {template.template_description}
                            </p>
                          )}
                          <div className="flex flex-wrap gap-1 mb-2">
                            <span className="px-2 py-0.5 bg-purple-100 text-purple-700 rounded text-[10px] font-semibold">
                              {template.creative_type}
                            </span>
                            <span className="px-2 py-0.5 bg-blue-100 text-blue-700 rounded text-[10px] font-semibold">
                              {template.industry}
                            </span>
                            {template.version > 1 && (
                              <span className="px-2 py-0.5 bg-green-100 text-green-700 rounded text-[10px] font-semibold">
                                v{template.version}
                              </span>
                            )}
                          </div>
                          {template.tags && template.tags.length > 0 && (
                            <div className="flex flex-wrap gap-1">
                              {template.tags.map((tag, i) => (
                                <span
                                  key={i}
                                  className="px-1.5 py-0.5 bg-gray-100 text-gray-600 rounded text-[9px] font-medium"
                                >
                                  #{tag}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                        <div className="flex gap-1 ml-2">
                          <button
                            onClick={() => toggleFavoriteMutation.mutate({ id: template.id, isFavorite: template.is_favorite })}
                            className={`p-1.5 rounded transition-colors ${
                              template.is_favorite
                                ? 'text-amber-500 bg-amber-50'
                                : 'hover:bg-gray-100 text-gray-400'
                            }`}
                          >
                            <Star className={`w-4 h-4 ${template.is_favorite ? 'fill-current' : ''}`} />
                          </button>
                          <button
                            onClick={() => setEditingTemplate(template)}
                            className="p-1.5 hover:bg-gray-100 rounded text-gray-600"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      <div className="flex gap-1">
                        <button
                          onClick={() => onSelectTemplate(template)}
                          className="flex-1 py-1.5 bg-indigo-600 text-white rounded-lg text-xs font-bold hover:bg-indigo-700 transition-colors"
                        >
                          Load
                        </button>
                        <button
                          onClick={() => setShowVersionHistory(template)}
                          className="p-1.5 glass border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                          title="Version History"
                        >
                          <History className="w-4 h-4 text-gray-600" />
                        </button>
                        <button
                          onClick={() => setShowShareDialog(template)}
                          className="p-1.5 glass border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                          title="Share"
                        >
                          <Share2 className="w-4 h-4 text-gray-600" />
                        </button>
                        <button
                          onClick={() => duplicateTemplateMutation.mutate(template)}
                          className="p-1.5 glass border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                          title="Duplicate"
                        >
                          <Copy className="w-4 h-4 text-gray-600" />
                        </button>
                        <button
                          onClick={() => deleteTemplateMutation.mutate(template.id)}
                          className="p-1.5 hover:bg-red-100 rounded-lg text-red-600 transition-colors"
                          title="Delete"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* New Folder Dialog */}
      {showNewFolderDialog && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[60] p-4">
          <div className="glass-strong border border-gray-200 rounded-xl p-6 max-w-md w-full">
            <h4 className="text-lg font-bold text-gray-900 mb-4">Create New Folder</h4>
            <input
              type="text"
              value={newFolderName}
              onChange={(e) => setNewFolderName(e.target.value)}
              placeholder="Folder name"
              className="w-full glass border border-gray-300 rounded-lg px-3 py-2 mb-4 focus:ring-2 focus:ring-indigo-500/20"
              autoFocus
            />
            <div className="flex gap-2">
              <button
                onClick={handleCreateFolder}
                className="flex-1 py-2 bg-indigo-600 text-white rounded-lg font-bold hover:bg-indigo-700"
              >
                Create
              </button>
              <button
                onClick={() => {
                  setShowNewFolderDialog(false);
                  setNewFolderName('');
                }}
                className="flex-1 py-2 glass border border-gray-300 text-gray-700 rounded-lg font-bold hover:bg-gray-50"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Template Dialog */}
      {editingTemplate && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[60] p-4">
          <div className="glass-strong border border-gray-200 rounded-xl p-6 max-w-lg w-full">
            <h4 className="text-lg font-bold text-gray-900 mb-4">Edit Template</h4>
            <div className="space-y-4">
              <div>
                <label className="text-xs font-bold text-gray-600 ml-1 mb-1.5 block">Name *</label>
                <input
                  type="text"
                  value={editingTemplate.name}
                  onChange={(e) => setEditingTemplate({ ...editingTemplate, name: e.target.value })}
                  className="w-full glass border border-gray-300 rounded-lg px-3 py-2"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-gray-600 ml-1 mb-1.5 block">Description</label>
                <textarea
                  value={editingTemplate.template_description || ''}
                  onChange={(e) => setEditingTemplate({ ...editingTemplate, template_description: e.target.value })}
                  rows={3}
                  className="w-full glass border border-gray-300 rounded-lg px-3 py-2 resize-none"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-gray-600 ml-1 mb-1.5 block">Folder</label>
                <select
                  value={editingTemplate.folder || ''}
                  onChange={(e) => setEditingTemplate({ ...editingTemplate, folder: e.target.value })}
                  className="w-full glass border border-gray-300 rounded-lg px-3 py-2"
                >
                  <option value="">No folder</option>
                  {folders.filter(f => f !== 'all').map(f => (
                    <option key={f} value={f}>{f}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs font-bold text-gray-600 ml-1 mb-1.5 block">Tags (comma-separated)</label>
                <input
                  type="text"
                  value={editingTemplate.tags?.join(', ') || ''}
                  onChange={(e) => setEditingTemplate({
                    ...editingTemplate,
                    tags: e.target.value.split(',').map(t => t.trim()).filter(t => t)
                  })}
                  placeholder="marketing, summer, promo"
                  className="w-full glass border border-gray-300 rounded-lg px-3 py-2"
                />
              </div>
            </div>
            <div className="flex gap-2 mt-6">
              <button
                onClick={handleSaveEdit}
                className="flex-1 py-2 bg-indigo-600 text-white rounded-lg font-bold hover:bg-indigo-700"
              >
                Save Changes
              </button>
              <button
                onClick={() => setEditingTemplate(null)}
                className="flex-1 py-2 glass border border-gray-300 text-gray-700 rounded-lg font-bold hover:bg-gray-50"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {showVersionHistory && (
        <TemplateVersionHistory
          template={showVersionHistory}
          onClose={() => setShowVersionHistory(null)}
          onCreateVersion={createVersionMutation.mutate}
        />
      )}

      {showShareDialog && (
        <ShareTemplateDialog
          template={showShareDialog}
          onClose={() => setShowShareDialog(null)}
        />
      )}
    </div>
  );
}