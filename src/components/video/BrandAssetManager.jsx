import React, { useState } from 'react';
import { Image, Plus, Trash2, Check, Upload } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { motion } from 'framer-motion';

export default function BrandAssetManager({ selectedAsset, onSelectAsset }) {
  const [showCreate, setShowCreate] = useState(false);
  const queryClient = useQueryClient();

  const { data: brandAssets = [] } = useQuery({
    queryKey: ['brandAssets'],
    queryFn: () => base44.entities.BrandAsset.list('-created_date', 50),
    initialData: []
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.BrandAsset.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['brandAssets'] });
      toast.success('Brand asset deleted');
    }
  });

  const setDefaultMutation = useMutation({
    mutationFn: async (id) => {
      await Promise.all(
        brandAssets.map(asset => 
          base44.entities.BrandAsset.update(asset.id, { is_default: asset.id === id })
        )
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['brandAssets'] });
      toast.success('Default brand asset set');
    }
  });

  return (
    <div className="bg-white rounded-2xl p-6 border border-slate-200">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-bold text-slate-900 uppercase flex items-center gap-2">
          <Image size={16} className="text-purple-600" />
          Brand Assets
        </h3>
        <button
          onClick={() => setShowCreate(true)}
          className="p-2 text-purple-600 hover:bg-purple-50 rounded-lg transition-colors"
        >
          <Plus size={16} />
        </button>
      </div>

      <div className="space-y-2 max-h-64 overflow-y-auto">
        {brandAssets.map(asset => (
          <div
            key={asset.id}
            onClick={() => onSelectAsset(asset)}
            className={`p-3 rounded-xl border-2 cursor-pointer transition-all ${
              selectedAsset?.id === asset.id
                ? 'border-purple-500 bg-purple-50'
                : 'border-slate-200 hover:border-slate-300'
            }`}
          >
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded flex items-center justify-center bg-slate-100">
                  {asset.logoUrl && <Image size={14} className="text-slate-600" />}
                </div>
                <span className="text-sm font-bold text-slate-900">{asset.name}</span>
                {asset.is_default && (
                  <span className="px-1.5 py-0.5 bg-green-100 text-green-700 text-[10px] font-bold rounded">
                    DEFAULT
                  </span>
                )}
              </div>
              <div className="flex items-center gap-1">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setDefaultMutation.mutate(asset.id);
                  }}
                  className="p-1 text-slate-400 hover:text-green-500 hover:bg-green-50 rounded"
                  title="Set as default"
                >
                  <Check size={14} />
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    if (confirm('Delete this brand asset?')) {
                      deleteMutation.mutate(asset.id);
                    }
                  }}
                  className="p-1 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {asset.primaryColor && (
                <div
                  className="w-6 h-6 rounded border border-slate-200"
                  style={{ backgroundColor: asset.primaryColor }}
                />
              )}
              {asset.secondaryColor && (
                <div
                  className="w-6 h-6 rounded border border-slate-200"
                  style={{ backgroundColor: asset.secondaryColor }}
                />
              )}
              {asset.accentColor && (
                <div
                  className="w-6 h-6 rounded border border-slate-200"
                  style={{ backgroundColor: asset.accentColor }}
                />
              )}
            </div>
          </div>
        ))}

        {brandAssets.length === 0 && (
          <p className="text-xs text-slate-500 text-center py-8">
            No brand assets yet. Create one to get started!
          </p>
        )}
      </div>

      {showCreate && (
        <CreateBrandAssetDialog
          onClose={() => setShowCreate(false)}
          onCreated={(asset) => {
            onSelectAsset(asset);
            setShowCreate(false);
          }}
        />
      )}
    </div>
  );
}

function CreateBrandAssetDialog({ onClose, onCreated }) {
  const [name, setName] = useState('');
  const [logoUrl, setLogoUrl] = useState('');
  const [primaryColor, setPrimaryColor] = useState('#8B5CF6');
  const [secondaryColor, setSecondaryColor] = useState('#EC4899');
  const [accentColor, setAccentColor] = useState('#F59E0B');
  const [fontFamily, setFontFamily] = useState('Inter');
  const [uploading, setUploading] = useState(false);
  const queryClient = useQueryClient();

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.BrandAsset.create(data),
    onSuccess: (asset) => {
      queryClient.invalidateQueries({ queryKey: ['brandAssets'] });
      toast.success('Brand asset created');
      onCreated(asset);
    }
  });

  const handleUploadLogo = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    try {
      const { file_url } = await base44.integrations.Core.UploadFile({ file });
      setLogoUrl(file_url);
      toast.success('Logo uploaded');
    } catch (error) {
      toast.error('Failed to upload logo');
    } finally {
      setUploading(false);
    }
  };

  const handleCreate = () => {
    if (!name.trim()) {
      toast.error('Please enter a name');
      return;
    }

    createMutation.mutate({
      name: name.trim(),
      logoUrl: logoUrl || null,
      primaryColor,
      secondaryColor,
      accentColor,
      fontFamily
    });
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white rounded-2xl p-6 max-w-lg w-full"
      >
        <h3 className="text-lg font-bold text-slate-900 mb-4">Create Brand Asset</h3>

        <div className="space-y-4">
          <div>
            <label className="text-xs font-bold text-slate-600 uppercase mb-2 block">Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="My Brand"
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm"
            />
          </div>

          <div>
            <label className="text-xs font-bold text-slate-600 uppercase mb-2 block">Logo</label>
            <div className="flex gap-2">
              <input
                type="file"
                accept="image/*"
                onChange={handleUploadLogo}
                className="hidden"
                id="logo-upload"
              />
              <label
                htmlFor="logo-upload"
                className="flex-1 px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm cursor-pointer hover:bg-slate-100 flex items-center justify-center gap-2"
              >
                <Upload size={14} />
                {uploading ? 'Uploading...' : 'Upload Logo'}
              </label>
              {logoUrl && (
                <img src={logoUrl} alt="Logo" className="w-10 h-10 object-contain rounded border" />
              )}
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="text-xs font-bold text-slate-600 uppercase mb-2 block">Primary</label>
              <input
                type="color"
                value={primaryColor}
                onChange={(e) => setPrimaryColor(e.target.value)}
                className="w-full h-10 rounded-lg cursor-pointer"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-600 uppercase mb-2 block">Secondary</label>
              <input
                type="color"
                value={secondaryColor}
                onChange={(e) => setSecondaryColor(e.target.value)}
                className="w-full h-10 rounded-lg cursor-pointer"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-600 uppercase mb-2 block">Accent</label>
              <input
                type="color"
                value={accentColor}
                onChange={(e) => setAccentColor(e.target.value)}
                className="w-full h-10 rounded-lg cursor-pointer"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-bold text-slate-600 uppercase mb-2 block">Font Family</label>
            <select
              value={fontFamily}
              onChange={(e) => setFontFamily(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm"
            >
              <option value="Inter">Inter</option>
              <option value="Roboto">Roboto</option>
              <option value="Montserrat">Montserrat</option>
              <option value="Poppins">Poppins</option>
              <option value="Playfair Display">Playfair Display</option>
            </select>
          </div>
        </div>

        <div className="flex gap-3 mt-6">
          <button
            onClick={onClose}
            className="flex-1 py-2 border border-slate-200 rounded-xl font-semibold text-slate-700 hover:bg-slate-50"
          >
            Cancel
          </button>
          <button
            onClick={handleCreate}
            disabled={createMutation.isPending}
            className="flex-1 py-2 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-xl font-semibold hover:shadow-lg disabled:opacity-50"
          >
            {createMutation.isPending ? 'Creating...' : 'Create'}
          </button>
        </div>
      </motion.div>
    </div>
  );
}