import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Plus, Upload, Palette, Type, MessageSquare, Sparkles, Trash2, Star, Edit2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function BrandKitManager({ selectedBrandKit, onSelectBrandKit }) {
  const [isCreating, setIsCreating] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    logo_url: '',
    brand_colors: [
      { name: 'Primary', hex: '#000000', usage: 'Main brand color' },
      { name: 'Secondary', hex: '#FFFFFF', usage: 'Accent color' }
    ],
    typography: {
      primary_font: 'Montserrat',
      secondary_font: 'Open Sans',
    },
    brand_voice: {
      tone: '',
      personality: '',
      key_messages: [],
      words_to_use: [],
      words_to_avoid: []
    },
    visual_style: {
      aesthetic: '',
      mood: '',
      preferred_transitions: []
    }
  });
  const [uploadingLogo, setUploadingLogo] = useState(false);

  const queryClient = useQueryClient();

  const { data: brandKits = [], isLoading } = useQuery({
    queryKey: ['brandKits'],
    queryFn: () => base44.entities.BrandKit.list(),
    initialData: [],
  });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.BrandKit.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['brandKits'] });
      setIsCreating(false);
      resetForm();
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.BrandKit.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['brandKits'] });
      if (selectedBrandKit?.id === id) {
        onSelectBrandKit(null);
      }
    },
  });

  const setDefaultMutation = useMutation({
    mutationFn: async (id) => {
      // First, unset all defaults
      const updates = brandKits.map(kit => 
        base44.entities.BrandKit.update(kit.id, { is_default: false })
      );
      await Promise.all(updates);
      
      // Then set the new default
      return base44.entities.BrandKit.update(id, { is_default: true });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['brandKits'] });
    },
  });

  const handleLogoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingLogo(true);
    try {
      const { file_url } = await base44.integrations.Core.UploadFile({ file });
      setFormData({ ...formData, logo_url: file_url });
    } catch (error) {
      console.error('Logo upload failed:', error);
      alert('Failed to upload logo');
    } finally {
      setUploadingLogo(false);
    }
  };

  const handleAddColor = () => {
    setFormData({
      ...formData,
      brand_colors: [...formData.brand_colors, { name: '', hex: '#000000', usage: '' }]
    });
  };

  const handleColorChange = (index, field, value) => {
    const newColors = [...formData.brand_colors];
    newColors[index][field] = value;
    setFormData({ ...formData, brand_colors: newColors });
  };

  const handleRemoveColor = (index) => {
    setFormData({
      ...formData,
      brand_colors: formData.brand_colors.filter((_, i) => i !== index)
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    // Parse comma-separated values into arrays
    const processedData = {
      ...formData,
      brand_voice: {
        ...formData.brand_voice,
        key_messages: formData.brand_voice.key_messages.filter(m => m.trim()),
        words_to_use: formData.brand_voice.words_to_use.filter(w => w.trim()),
        words_to_avoid: formData.brand_voice.words_to_avoid.filter(w => w.trim())
      }
    };
    
    createMutation.mutate(processedData);
  };

  const resetForm = () => {
    setFormData({
      name: '',
      logo_url: '',
      brand_colors: [
        { name: 'Primary', hex: '#000000', usage: 'Main brand color' },
        { name: 'Secondary', hex: '#FFFFFF', usage: 'Accent color' }
      ],
      typography: {
        primary_font: 'Montserrat',
        secondary_font: 'Open Sans',
      },
      brand_voice: {
        tone: '',
        personality: '',
        key_messages: [],
        words_to_use: [],
        words_to_avoid: []
      },
      visual_style: {
        aesthetic: '',
        mood: '',
        preferred_transitions: []
      }
    });
  };

  const defaultKit = brandKits.find(kit => kit.is_default);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Sparkles size={18} className="text-pink-600" />
          <Label className="text-sm font-bold text-slate-700 uppercase tracking-tight">
            Brand Kit
          </Label>
        </div>
        
        <Dialog open={isCreating} onOpenChange={setIsCreating}>
          <DialogTrigger asChild>
            <Button size="sm" variant="outline" className="gap-2">
              <Plus size={16} />
              Create Brand Kit
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <Sparkles className="text-pink-600" />
                Create Brand Kit
              </DialogTitle>
            </DialogHeader>

            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Basic Info */}
              <div className="space-y-3">
                <Label>Brand Kit Name *</Label>
                <Input
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g., Main Brand, Product Launch 2024"
                  required
                />
              </div>

              {/* Logo Upload */}
              <div className="space-y-3">
                <Label className="flex items-center gap-2">
                  <Upload size={16} />
                  Brand Logo
                </Label>
                <div className="flex items-center gap-3">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleLogoUpload}
                    className="hidden"
                    id="logo-upload"
                  />
                  <label
                    htmlFor="logo-upload"
                    className="cursor-pointer px-4 py-2 bg-slate-100 hover:bg-slate-200 rounded-lg text-sm font-medium transition-colors"
                  >
                    {uploadingLogo ? 'Uploading...' : 'Upload Logo'}
                  </label>
                  {formData.logo_url && (
                    <img src={formData.logo_url} alt="Logo preview" className="h-12 object-contain" />
                  )}
                </div>
              </div>

              {/* Brand Colors */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Label className="flex items-center gap-2">
                    <Palette size={16} />
                    Brand Colors
                  </Label>
                  <Button type="button" size="sm" variant="ghost" onClick={handleAddColor}>
                    <Plus size={14} className="mr-1" /> Add Color
                  </Button>
                </div>
                <div className="space-y-2">
                  {formData.brand_colors.map((color, index) => (
                    <div key={index} className="flex items-center gap-2">
                      <input
                        type="color"
                        value={color.hex}
                        onChange={(e) => handleColorChange(index, 'hex', e.target.value)}
                        className="w-12 h-10 rounded cursor-pointer"
                      />
                      <Input
                        placeholder="Color name"
                        value={color.name}
                        onChange={(e) => handleColorChange(index, 'name', e.target.value)}
                        className="flex-1"
                      />
                      <Input
                        placeholder="Usage (e.g., Primary, Accent)"
                        value={color.usage}
                        onChange={(e) => handleColorChange(index, 'usage', e.target.value)}
                        className="flex-1"
                      />
                      {formData.brand_colors.length > 1 && (
                        <Button
                          type="button"
                          size="sm"
                          variant="ghost"
                          onClick={() => handleRemoveColor(index)}
                        >
                          <Trash2 size={14} />
                        </Button>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Typography */}
              <div className="space-y-3">
                <Label className="flex items-center gap-2">
                  <Type size={16} />
                  Typography
                </Label>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label className="text-xs">Primary Font</Label>
                    <Input
                      value={formData.typography.primary_font}
                      onChange={(e) => setFormData({
                        ...formData,
                        typography: { ...formData.typography, primary_font: e.target.value }
                      })}
                      placeholder="e.g., Montserrat"
                    />
                  </div>
                  <div>
                    <Label className="text-xs">Secondary Font</Label>
                    <Input
                      value={formData.typography.secondary_font}
                      onChange={(e) => setFormData({
                        ...formData,
                        typography: { ...formData.typography, secondary_font: e.target.value }
                      })}
                      placeholder="e.g., Open Sans"
                    />
                  </div>
                </div>
              </div>

              {/* Brand Voice */}
              <div className="space-y-3">
                <Label className="flex items-center gap-2">
                  <MessageSquare size={16} />
                  Brand Voice Guidelines
                </Label>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label className="text-xs">Tone</Label>
                    <Input
                      value={formData.brand_voice.tone}
                      onChange={(e) => setFormData({
                        ...formData,
                        brand_voice: { ...formData.brand_voice, tone: e.target.value }
                      })}
                      placeholder="e.g., Professional, Friendly"
                    />
                  </div>
                  <div>
                    <Label className="text-xs">Personality</Label>
                    <Input
                      value={formData.brand_voice.personality}
                      onChange={(e) => setFormData({
                        ...formData,
                        brand_voice: { ...formData.brand_voice, personality: e.target.value }
                      })}
                      placeholder="e.g., Innovative Leader"
                    />
                  </div>
                </div>
                
                <div>
                  <Label className="text-xs">Key Messages</Label>
                  <Textarea
                    value={formData.brand_voice.key_messages.join('\n')}
                    onChange={(e) => setFormData({
                      ...formData,
                      brand_voice: { 
                        ...formData.brand_voice, 
                        key_messages: e.target.value.split('\n')
                      }
                    })}
                    placeholder="One message per line"
                    rows={3}
                  />
                </div>
              </div>

              {/* Visual Style */}
              <div className="space-y-3">
                <Label>Visual Style Preferences</Label>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label className="text-xs">Aesthetic</Label>
                    <Input
                      value={formData.visual_style.aesthetic}
                      onChange={(e) => setFormData({
                        ...formData,
                        visual_style: { ...formData.visual_style, aesthetic: e.target.value }
                      })}
                      placeholder="e.g., Modern, Minimalist"
                    />
                  </div>
                  <div>
                    <Label className="text-xs">Mood</Label>
                    <Input
                      value={formData.visual_style.mood}
                      onChange={(e) => setFormData({
                        ...formData,
                        visual_style: { ...formData.visual_style, mood: e.target.value }
                      })}
                      placeholder="e.g., Energetic, Calm"
                    />
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t">
                <Button type="button" variant="outline" onClick={() => setIsCreating(false)}>
                  Cancel
                </Button>
                <Button type="submit" disabled={createMutation.isPending} className="bg-pink-600 hover:bg-pink-700">
                  {createMutation.isPending ? 'Creating...' : 'Create Brand Kit'}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Brand Kit List */}
      <div className="space-y-2">
        {isLoading ? (
          <p className="text-sm text-slate-500">Loading brand kits...</p>
        ) : brandKits.length === 0 ? (
          <div className="text-center py-8 bg-slate-50 rounded-xl border-2 border-dashed border-slate-200">
            <Sparkles className="w-12 h-12 text-slate-300 mx-auto mb-3" />
            <p className="text-sm text-slate-500 mb-2">No brand kits yet</p>
            <p className="text-xs text-slate-400">Create your first brand kit to maintain consistency</p>
          </div>
        ) : (
          <div className="grid gap-2">
            {brandKits.map((kit) => (
              <motion.div
                key={kit.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className={`p-4 rounded-xl border-2 transition-all cursor-pointer ${
                  selectedBrandKit?.id === kit.id
                    ? 'border-pink-500 bg-pink-50'
                    : 'border-slate-200 bg-white hover:border-slate-300'
                }`}
                onClick={() => onSelectBrandKit(kit)}
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3 flex-1">
                    {kit.logo_url && (
                      <img src={kit.logo_url} alt={kit.name} className="h-10 w-10 object-contain rounded" />
                    )}
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <h4 className="font-semibold text-slate-900">{kit.name}</h4>
                        {kit.is_default && (
                          <span className="px-2 py-0.5 bg-yellow-100 text-yellow-700 text-[10px] font-bold rounded uppercase">
                            Default
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-2 mt-1">
                        {kit.brand_colors?.slice(0, 5).map((color, i) => (
                          <div
                            key={i}
                            className="w-5 h-5 rounded-full border-2 border-white shadow-sm"
                            style={{ backgroundColor: color.hex }}
                            title={color.name}
                          />
                        ))}
                        {kit.brand_colors?.length > 5 && (
                          <span className="text-xs text-slate-400">+{kit.brand_colors.length - 5}</span>
                        )}
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-1">
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={(e) => {
                        e.stopPropagation();
                        setDefaultMutation.mutate(kit.id);
                      }}
                      title="Set as default"
                    >
                      <Star size={14} className={kit.is_default ? 'fill-yellow-500 text-yellow-500' : ''} />
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={(e) => {
                        e.stopPropagation();
                        if (confirm(`Delete "${kit.name}"?`)) {
                          deleteMutation.mutate(kit.id);
                        }
                      }}
                    >
                      <Trash2 size={14} className="text-red-500" />
                    </Button>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      {selectedBrandKit && (
        <div className="bg-gradient-to-br from-pink-50 to-purple-50 rounded-xl p-4 border border-pink-200">
          <p className="text-xs font-semibold text-slate-700 mb-2">✓ Using Brand Kit: {selectedBrandKit.name}</p>
          <p className="text-xs text-slate-600">
            Videos will automatically use your brand colors, fonts, and voice guidelines.
          </p>
        </div>
      )}
    </div>
  );
}