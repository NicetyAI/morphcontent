import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { 
  Image as ImageIcon, 
  Loader2, 
  Trash2, 
  Copy, 
  Download,
  RefreshCw,
  Upload,
  Search,
  Filter,
  CheckCircle2,
  XCircle,
  Clock,
  Edit,
  Sparkles
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import ImageEditor from '../components/media/ImageEditor';
import { useImageQueue } from '@/components/ImageQueueProvider';

export default function MediaLibrary() {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [editingImage, setEditingImage] = useState(null);
  const queryClient = useQueryClient();
  const { pendingImages } = useImageQueue();

  // Fetch media images - queue system handles pending image checks
  const { data: images = [], isLoading } = useQuery({
    queryKey: ['mediaImages'],
    queryFn: () => base44.entities.MediaImage.list('-created_date'),
    initialData: [],
  });

  // Delete mutation
  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.MediaImage.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['mediaImages'] });
    }
  });

  // Check status mutation
  const checkStatusMutation = useMutation({
    mutationFn: async (mediaImageId) => {
      const { data } = await base44.functions.invoke('checkImageStatus', { mediaImageId });
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['mediaImages'] });
    }
  });

  // Upload image mutation
  const uploadMutation = useMutation({
    mutationFn: async (file) => {
      const response = await base44.integrations.Core.UploadFile({ file });
      return await base44.entities.MediaImage.create({
        prompt: `Uploaded: ${file.name}`,
        aspect_ratio: 'custom',
        task_id: `upload-${Date.now()}`,
        status: 'completed',
        image_url: response.file_url
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['mediaImages'] });
    }
  });

  const handleUpload = (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length > 0) {
      files.forEach(file => uploadMutation.mutate(file));
    }
  };

  const copyToClipboard = (url) => {
    navigator.clipboard.writeText(url);
  };

  const downloadImage = async (url, prompt) => {
    const response = await fetch(url);
    const blob = await response.blob();
    const blobUrl = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = blobUrl;
    a.download = `${prompt.substring(0, 30)}.png`;
    document.body.appendChild(a);
    a.click();
    URL.revokeObjectURL(blobUrl);
    document.body.removeChild(a);
  };

  const handleSaveEditedImage = async (file) => {
    try {
      const response = await base44.integrations.Core.UploadFile({ file });
      await base44.entities.MediaImage.create({
        prompt: `Edited: ${editingImage.prompt}`,
        aspect_ratio: editingImage.aspect_ratio,
        task_id: `edited-${Date.now()}`,
        status: 'completed',
        image_url: response.file_url
      });
      queryClient.invalidateQueries({ queryKey: ['mediaImages'] });
    } catch (error) {
      console.error('Failed to save edited image:', error);
      alert('Failed to save edited image. Please try again.');
    }
  };

  const handleGenerateVariation = async (image) => {
    try {
      const response = await base44.functions.invoke('generateBlogImage', {
        prompt: image.prompt,
        aspectRatio: image.aspect_ratio || '16:9',
        isVariation: true,
        parentImageId: image.id
      });
      
      queryClient.invalidateQueries({ queryKey: ['mediaImages'] });
      alert('Generating variation...');
    } catch (error) {
      console.error('Failed to generate variation:', error);
      alert('Failed to generate variation');
    }
  };

  // Filter images
  const filteredImages = images.filter(img => {
    const matchesSearch = img.prompt.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesFilter = filterStatus === 'all' || img.status === filterStatus;
    return matchesSearch && matchesFilter;
  });

  const pendingCount = images.filter(img => img.status === 'pending').length;
  const completedCount = images.filter(img => img.status === 'completed').length;
  const failedCount = images.filter(img => img.status === 'failed').length;

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="glass-strong border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link to={createPageUrl('Home')}>
                <Button variant="ghost" size="sm" className="gap-2">
                  <ImageIcon className="w-4 h-4" />
                  Back
                </Button>
              </Link>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Media Library</h1>
                <p className="text-sm text-gray-500 mt-1">
                  {completedCount} completed • {pendingCount} generating • {failedCount} failed
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <label>
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleUpload}
                  className="hidden"
                />
                <Button variant="outline" className="gap-2" disabled={uploadMutation.isPending} asChild>
                  <span>
                    {uploadMutation.isPending ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Upload className="w-4 h-4" />
                    )}
                    Upload Image
                  </span>
                </Button>
              </label>
              <Link to={createPageUrl('BlogGenerator')}>
                <Button className="gap-2 bg-indigo-600 hover:bg-indigo-700">
                  <ImageIcon className="w-4 h-4" />
                  Generate New
                </Button>
              </Link>
            </div>
          </div>

          {/* Search and Filter */}
          <div className="flex gap-3 mt-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input
                placeholder="Search images by prompt..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <div className="flex gap-2">
              <Button
                variant={filterStatus === 'all' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setFilterStatus('all')}
              >
                All
              </Button>
              <Button
                variant={filterStatus === 'completed' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setFilterStatus('completed')}
                className="gap-1"
              >
                <CheckCircle2 className="w-3 h-3" />
                Completed
              </Button>
              <Button
                variant={filterStatus === 'pending' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setFilterStatus('pending')}
                className="gap-1"
              >
                <Clock className="w-3 h-3" />
                Pending
              </Button>
              <Button
                variant={filterStatus === 'failed' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setFilterStatus('failed')}
                className="gap-1"
              >
                <XCircle className="w-3 h-3" />
                Failed
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-6 py-8">
        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-8 h-8 animate-spin text-indigo-500" />
          </div>
        ) : filteredImages.length === 0 ? (
          <div className="text-center py-20">
            <ImageIcon className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">No images found</h3>
            <p className="text-gray-500 mb-6">
              {searchQuery || filterStatus !== 'all' 
                ? 'Try adjusting your search or filter' 
                : 'Start generating or uploading images'}
            </p>
            <Link to={createPageUrl('BlogGenerator')}>
              <Button className="bg-indigo-600 hover:bg-indigo-700">
                Generate Your First Image
              </Button>
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredImages.map((image) => (
              <motion.div
                key={image.id}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="frosted-panel rounded-lg overflow-hidden"
              >
                {/* Image Display */}
                <div className="aspect-video bg-gray-100 relative">
                  {image.parent_image_id && (
                    <div className="absolute top-2 left-2 z-10 bg-purple-500 text-white px-2 py-1 rounded text-xs font-bold flex items-center gap-1">
                      <Sparkles className="w-3 h-3" />
                      Variation {image.variation_number || ''}
                    </div>
                  )}
                  {image.status === 'completed' && image.image_url ? (
                    <img
                      src={image.image_url}
                      alt={image.prompt}
                      className="w-full h-full object-cover"
                    />
                  ) : image.status === 'pending' ? (
                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                      <Loader2 className="w-8 h-8 animate-spin text-indigo-500 mb-2" />
                      <p className="text-sm text-gray-600">Generating...</p>
                    </div>
                  ) : (
                    <div className="absolute inset-0 flex flex-col items-center justify-center bg-red-50">
                      <XCircle className="w-8 h-8 text-red-500 mb-2" />
                      <p className="text-sm text-red-600">Failed</p>
                    </div>
                  )}
                  
                  {/* Status Badge */}
                  <div className="absolute top-2 right-2">
                    {image.status === 'completed' && (
                      <span className="px-2 py-1 bg-green-500 text-white text-xs rounded-full flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3" />
                        Ready
                      </span>
                    )}
                    {image.status === 'pending' && (
                      <span className="px-2 py-1 bg-blue-500 text-white text-xs rounded-full flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        Processing
                      </span>
                    )}
                    {image.status === 'failed' && (
                      <span className="px-2 py-1 bg-red-500 text-white text-xs rounded-full flex items-center gap-1">
                        <XCircle className="w-3 h-3" />
                        Error
                      </span>
                    )}
                  </div>
                </div>

                {/* Image Info */}
                <div className="p-4 space-y-3">
                  <p className="text-sm text-gray-700 line-clamp-2" title={image.prompt}>
                    {image.prompt}
                  </p>
                  
                  <div className="flex items-center gap-2 text-xs text-gray-500">
                    <span>{image.aspect_ratio}</span>
                    <span>•</span>
                    <span>{new Date(image.created_date).toLocaleDateString()}</span>
                  </div>

                  {/* Actions */}
                  <div className="flex gap-2 flex-wrap">
                    {image.status === 'completed' && (
                      <>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => setEditingImage(image)}
                        >
                          <Edit className="w-3 h-3" />
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          className="flex-1"
                          onClick={() => copyToClipboard(image.image_url)}
                        >
                          <Copy className="w-3 h-3 mr-1" />
                          Copy
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => downloadImage(image.image_url, image.prompt)}
                        >
                          <Download className="w-4 h-4" />
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          className="w-full bg-purple-50 hover:bg-purple-100 border-purple-200 text-purple-700"
                          onClick={() => handleGenerateVariation(image)}
                        >
                          <Sparkles className="w-3 h-3 mr-1" />
                          Generate Variation
                        </Button>
                      </>
                    )}
                    {image.status === 'pending' && (
                      <Button
                        size="sm"
                        variant="outline"
                        className="flex-1"
                        onClick={() => checkStatusMutation.mutate(image.id)}
                        disabled={checkStatusMutation.isPending}
                      >
                        {checkStatusMutation.isPending ? (
                          <Loader2 className="w-3 h-3 mr-1 animate-spin" />
                        ) : (
                          <RefreshCw className="w-3 h-3 mr-1" />
                        )}
                        Check Status
                      </Button>
                    )}
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => deleteMutation.mutate(image.id)}
                      disabled={deleteMutation.isPending}
                    >
                      <Trash2 className="w-4 h-4 text-red-500" />
                    </Button>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </main>

      {/* Image Editor Dialog */}
      {editingImage && (
        <ImageEditor
          open={!!editingImage}
          onClose={() => setEditingImage(null)}
          imageUrl={editingImage.image_url}
          imageName={editingImage.prompt.substring(0, 30)}
          onSave={handleSaveEditedImage}
        />
      )}
    </div>
  );
}