import React, { useState } from 'react';
import { Sparkles, Palette, Type, MessageSquare, Eye, Save, Trash2, Star, RefreshCw, Share2, CheckCircle, Copy } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';

export default function BrandKitGenerator({ industry, platforms, headline, description, onApplyKit }) {
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedKit, setGeneratedKit] = useState(null);
  const [kitName, setKitName] = useState('');
  const [clientName, setClientName] = useState('');
  const [campaignName, setCampaignName] = useState('');
  const [showSaveDialog, setShowSaveDialog] = useState(false);
  const [sharingKit, setSharingKit] = useState(null);
  const [shareUrl, setShareUrl] = useState('');
  const queryClient = useQueryClient();

  const { data: savedKits = [] } = useQuery({
    queryKey: ['imageBrandKits'],
    queryFn: () => base44.entities.ImageBrandKit.list('-created_date', 20),
    initialData: []
  });

  const saveKitMutation = useMutation({
    mutationFn: async (kitData) => {
      return base44.entities.ImageBrandKit.create(kitData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['imageBrandKits'] });
      toast.success('Brand kit saved!');
      setShowSaveDialog(false);
      setKitName('');
    }
  });

  const deleteKitMutation = useMutation({
    mutationFn: async (id) => {
      return base44.entities.ImageBrandKit.delete(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['imageBrandKits'] });
      toast.success('Brand kit deleted');
    }
  });

  const setDefaultMutation = useMutation({
    mutationFn: async (id) => {
      // First, unset all defaults
      const kits = await base44.entities.ImageBrandKit.filter({});
      for (const kit of kits) {
        if (kit.is_default) {
          await base44.entities.ImageBrandKit.update(kit.id, { is_default: false });
        }
      }
      // Set the new default
      return base44.entities.ImageBrandKit.update(id, { is_default: true });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['imageBrandKits'] });
      toast.success('Default brand kit updated');
    }
  });

  const handleGenerate = async () => {
    if (!industry) {
      toast.error('Please select an industry first');
      return;
    }

    setIsGenerating(true);
    const loadingToast = toast.loading('Generating brand kit with AI...');

    try {
      const response = await base44.functions.invoke('generateBrandKit', {
        industry,
        platforms,
        headline,
        description
      });

      toast.dismiss(loadingToast);
      
      if (response.data?.success) {
        setGeneratedKit(response.data.brandKit);
        toast.success('Brand kit generated!');
      }
    } catch (error) {
      toast.dismiss(loadingToast);
      toast.error('Failed to generate brand kit: ' + error.message);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSave = () => {
    if (!kitName.trim()) {
      toast.error('Please enter a name for the brand kit');
      return;
    }

    const shareId = Math.random().toString(36).substring(2, 15);
    
    saveKitMutation.mutate({
      name: kitName,
      client_name: clientName,
      campaign_name: campaignName,
      industry,
      platforms,
      color_palette: generatedKit.color_palette,
      typography: generatedKit.typography,
      brand_voice: generatedKit.brand_voice,
      visual_style: generatedKit.visual_style,
      share_id: shareId,
      is_default: false
    });
  };

  const loadKit = (kit) => {
    setGeneratedKit({
      color_palette: kit.color_palette,
      typography: kit.typography,
      brand_voice: kit.brand_voice,
      visual_style: kit.visual_style
    });
    toast.success(`Loaded "${kit.name}"`);
  };

  const handleApplyKit = (kit) => {
    if (onApplyKit) {
      onApplyKit({
        colors: kit.color_palette,
        typography: kit.typography,
        voice: kit.brand_voice,
        visual: kit.visual_style
      });
      toast.success(`Applied "${kit.name}" to generation parameters`);
    }
  };

  const handleShare = (kit) => {
    const url = `${window.location.origin}/shared-brand-kit/${kit.share_id}`;
    setShareUrl(url);
    setSharingKit(kit);
  };

  const copyShareLink = () => {
    navigator.clipboard.writeText(shareUrl);
    toast.success('Share link copied to clipboard!');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-bold text-gray-800 uppercase tracking-tight flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-indigo-600" /> AI Brand Kit
        </h3>
        <button
          onClick={handleGenerate}
          disabled={isGenerating || !industry}
          className="px-4 py-2 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-lg text-xs font-bold flex items-center gap-2 hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isGenerating ? (
            <RefreshCw className="w-3 h-3 animate-spin" />
          ) : (
            <Sparkles className="w-3 h-3" />
          )}
          Generate Kit
        </button>
      </div>

      {/* Generated Brand Kit */}
      {generatedKit && (
        <div className="space-y-4">
          {/* Color Palette */}
          <div className="glass-strong border border-gray-200 rounded-xl p-4 space-y-3">
            <div className="flex items-center gap-2 mb-2">
              <Palette className="w-4 h-4 text-indigo-600" />
              <h4 className="text-xs font-bold text-gray-700 uppercase">Color Palette</h4>
            </div>
            <div className="grid grid-cols-5 gap-2">
              {Object.entries(generatedKit.color_palette).map(([key, value]) => {
                if (key === 'rationale') return null;
                return (
                  <div key={key} className="space-y-1">
                    <div
                      className="w-full h-12 rounded-lg border-2 border-gray-200 shadow-sm"
                      style={{ backgroundColor: value }}
                    />
                    <p className="text-[9px] font-semibold text-gray-600 uppercase text-center">
                      {key}
                    </p>
                    <p className="text-[9px] text-gray-500 text-center font-mono">
                      {value}
                    </p>
                  </div>
                );
              })}
            </div>
            {generatedKit.color_palette.rationale && (
              <p className="text-xs text-gray-600 italic mt-2">
                {generatedKit.color_palette.rationale}
              </p>
            )}
          </div>

          {/* Typography */}
          <div className="glass-strong border border-gray-200 rounded-xl p-4 space-y-2">
            <div className="flex items-center gap-2 mb-2">
              <Type className="w-4 h-4 text-indigo-600" />
              <h4 className="text-xs font-bold text-gray-700 uppercase">Typography</h4>
            </div>
            <div className="space-y-2">
              <div>
                <span className="text-[10px] text-gray-500 font-semibold">Primary Font:</span>
                <p className="text-sm font-bold text-gray-900">
                  {generatedKit.typography.primary_font}
                </p>
              </div>
              <div>
                <span className="text-[10px] text-gray-500 font-semibold">Secondary Font:</span>
                <p className="text-sm font-medium text-gray-900">
                  {generatedKit.typography.secondary_font}
                </p>
              </div>
              <p className="text-xs text-gray-600 italic mt-2">
                {generatedKit.typography.font_pairing}
              </p>
            </div>
          </div>

          {/* Brand Voice */}
          <div className="glass-strong border border-gray-200 rounded-xl p-4 space-y-2">
            <div className="flex items-center gap-2 mb-2">
              <MessageSquare className="w-4 h-4 text-indigo-600" />
              <h4 className="text-xs font-bold text-gray-700 uppercase">Brand Voice</h4>
            </div>
            <div className="space-y-2">
              <div>
                <span className="text-[10px] text-gray-500 font-semibold">Tone:</span>
                <p className="text-sm font-bold text-gray-900">
                  {generatedKit.brand_voice.tone}
                </p>
              </div>
              <div>
                <span className="text-[10px] text-gray-500 font-semibold">Style:</span>
                <p className="text-xs text-gray-600">{generatedKit.brand_voice.style}</p>
              </div>
              <div>
                <span className="text-[10px] text-gray-500 font-semibold">Keywords:</span>
                <div className="flex flex-wrap gap-1 mt-1">
                  {generatedKit.brand_voice.keywords?.map((keyword, i) => (
                    <span
                      key={i}
                      className="px-2 py-0.5 bg-indigo-100 text-indigo-700 rounded-full text-[10px] font-semibold"
                    >
                      {keyword}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Visual Style */}
          <div className="glass-strong border border-gray-200 rounded-xl p-4 space-y-2">
            <div className="flex items-center gap-2 mb-2">
              <Eye className="w-4 h-4 text-indigo-600" />
              <h4 className="text-xs font-bold text-gray-700 uppercase">Visual Style</h4>
            </div>
            <div className="space-y-2">
              <div>
                <span className="text-[10px] text-gray-500 font-semibold">Mood:</span>
                <p className="text-sm font-bold text-gray-900">
                  {generatedKit.visual_style.mood}
                </p>
              </div>
              <div>
                <span className="text-[10px] text-gray-500 font-semibold">Aesthetic:</span>
                <p className="text-sm text-gray-900">{generatedKit.visual_style.aesthetic}</p>
              </div>
              <div>
                <span className="text-[10px] text-gray-500 font-semibold">Design Elements:</span>
                <div className="flex flex-wrap gap-1 mt-1">
                  {generatedKit.visual_style.design_elements?.map((element, i) => (
                    <span
                      key={i}
                      className="px-2 py-0.5 bg-purple-100 text-purple-700 rounded-full text-[10px] font-semibold"
                    >
                      {element}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Save Button */}
          {!showSaveDialog ? (
            <button
              onClick={() => setShowSaveDialog(true)}
              className="w-full py-3 bg-indigo-600 text-white rounded-xl text-sm font-bold flex items-center justify-center gap-2 hover:bg-indigo-700 transition-colors"
            >
              <Save className="w-4 h-4" />
              Save Brand Kit
            </button>
          ) : (
            <div className="glass border border-indigo-200 rounded-xl p-4 space-y-3">
              <input
                type="text"
                value={kitName}
                onChange={(e) => setKitName(e.target.value)}
                placeholder="Brand kit name *"
                className="w-full glass border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
              />
              <input
                type="text"
                value={clientName}
                onChange={(e) => setClientName(e.target.value)}
                placeholder="Client/Company name (optional)"
                className="w-full glass border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
              />
              <input
                type="text"
                value={campaignName}
                onChange={(e) => setCampaignName(e.target.value)}
                placeholder="Campaign/Project name (optional)"
                className="w-full glass border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
              />
              <div className="flex gap-2">
                <button
                  onClick={handleSave}
                  disabled={saveKitMutation.isPending}
                  className="flex-1 py-2 bg-indigo-600 text-white rounded-lg text-sm font-bold hover:bg-indigo-700 transition-colors disabled:opacity-50"
                >
                  Save
                </button>
                <button
                  onClick={() => {
                    setShowSaveDialog(false);
                    setKitName('');
                    setClientName('');
                    setCampaignName('');
                  }}
                  className="flex-1 py-2 glass border border-gray-300 text-gray-700 rounded-lg text-sm font-bold hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Saved Brand Kits */}
      {savedKits.length > 0 && (
        <div className="space-y-3">
          <h4 className="text-xs font-bold text-gray-700 uppercase tracking-tight">
            Saved Brand Kits ({savedKits.length})
          </h4>
          <div className="space-y-2 max-h-96 overflow-y-auto">
            {savedKits.map((kit) => (
              <div
                key={kit.id}
                className="glass border border-gray-200 rounded-lg p-3 hover:border-indigo-300 transition-all"
              >
                <div className="flex items-start gap-3 mb-2">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="text-sm font-bold text-gray-900 truncate">{kit.name}</p>
                      {kit.is_default && (
                        <span className="px-1.5 py-0.5 bg-indigo-100 text-indigo-700 rounded text-[9px] font-bold">
                          DEFAULT
                        </span>
                      )}
                    </div>
                    {kit.client_name && (
                      <p className="text-xs text-gray-600">Client: {kit.client_name}</p>
                    )}
                    {kit.campaign_name && (
                      <p className="text-xs text-gray-500">Campaign: {kit.campaign_name}</p>
                    )}
                    <p className="text-xs text-gray-500 capitalize mt-0.5">{kit.industry}</p>
                    <div className="flex gap-1 mt-1">
                      {Object.entries(kit.color_palette).slice(0, 5).map(([key, value], i) => {
                        if (key === 'rationale') return null;
                        return (
                          <div
                            key={i}
                            className="w-4 h-4 rounded border border-gray-200"
                            style={{ backgroundColor: value }}
                          />
                        );
                      })}
                    </div>
                  </div>
                  <div className="flex gap-1">
                    <button
                      onClick={() => setDefaultMutation.mutate(kit.id)}
                      className={`p-1.5 rounded transition-colors ${
                        kit.is_default
                          ? 'text-amber-500 bg-amber-50'
                          : 'hover:bg-amber-50 text-gray-400'
                      }`}
                      title="Set as default"
                    >
                      <Star className={`w-4 h-4 ${kit.is_default ? 'fill-current' : ''}`} />
                    </button>
                    <button
                      onClick={() => deleteKitMutation.mutate(kit.id)}
                      className="p-1.5 hover:bg-red-100 rounded text-red-600 transition-colors"
                      title="Delete"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => loadKit(kit)}
                    className="flex-1 py-1.5 glass border border-gray-300 rounded-lg text-xs font-bold hover:bg-gray-50 transition-colors flex items-center justify-center gap-1"
                  >
                    <Eye className="w-3 h-3" />
                    View
                  </button>
                  <button
                    onClick={() => handleApplyKit(kit)}
                    className="flex-1 py-1.5 bg-indigo-100 border border-indigo-200 text-indigo-700 rounded-lg text-xs font-bold hover:bg-indigo-200 transition-colors flex items-center justify-center gap-1"
                  >
                    <CheckCircle className="w-3 h-3" />
                    Apply
                  </button>
                  <button
                    onClick={() => handleShare(kit)}
                    className="flex-1 py-1.5 glass border border-gray-300 rounded-lg text-xs font-bold hover:bg-gray-50 transition-colors flex items-center justify-center gap-1"
                  >
                    <Share2 className="w-3 h-3" />
                    Share
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Share Dialog */}
      {sharingKit && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="glass-strong border border-gray-200 rounded-2xl p-6 max-w-md w-full shadow-2xl">
            <h3 className="text-lg font-bold text-gray-900 mb-4">Share Brand Kit</h3>
            <p className="text-sm text-gray-600 mb-4">
              Share "{sharingKit.name}" with your team members
            </p>
            <div className="glass border border-gray-300 rounded-lg p-3 mb-4">
              <p className="text-xs text-gray-500 mb-2">Shareable Link:</p>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={shareUrl}
                  readOnly
                  className="flex-1 glass border border-gray-300 rounded-lg px-3 py-2 text-xs font-mono"
                />
                <button
                  onClick={copyShareLink}
                  className="px-4 py-2 bg-indigo-600 text-white rounded-lg text-xs font-bold hover:bg-indigo-700 transition-colors flex items-center gap-2"
                >
                  <Copy className="w-3 h-3" />
                  Copy
                </button>
              </div>
            </div>
            <p className="text-xs text-gray-500 mb-4">
              Anyone with this link can view and import this brand kit.
            </p>
            <button
              onClick={() => {
                setSharingKit(null);
                setShareUrl('');
              }}
              className="w-full py-2 glass border border-gray-300 text-gray-700 rounded-lg text-sm font-bold hover:bg-gray-50 transition-colors"
            >
              Close
            </button>
          </div>
        </div>
      )}

      {!generatedKit && savedKits.length === 0 && (
        <div className="glass border border-gray-200 rounded-xl p-8 text-center">
          <Palette className="w-12 h-12 text-gray-300 mx-auto mb-3" />
          <p className="text-sm text-gray-600 font-medium">No brand kit yet</p>
          <p className="text-xs text-gray-500 mt-1">
            Generate AI-powered brand guidelines for your creative
          </p>
        </div>
      )}
    </div>
  );
}