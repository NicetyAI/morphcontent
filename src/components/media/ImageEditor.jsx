import React, { useState, useCallback, useRef, useEffect } from 'react';
import Cropper from 'react-easy-crop';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Crop,
  Palette,
  Sun,
  Contrast,
  Loader2,
  Download,
  RotateCw,
  FlipHorizontal,
  FlipVertical
} from 'lucide-react';

export default function ImageEditor({ open, onClose, imageUrl, imageName, onSave }) {
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState(0);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState(null);
  const [aspectRatio, setAspectRatio] = useState(16 / 9);
  
  // Adjustments
  const [brightness, setBrightness] = useState(100);
  const [contrast, setContrast] = useState(100);
  const [saturation, setSaturation] = useState(100);
  const [filter, setFilter] = useState('none');
  const [flipH, setFlipH] = useState(false);
  const [flipV, setFlipV] = useState(false);
  
  const [isSaving, setIsSaving] = useState(false);
  const canvasRef = useRef(null);

  const onCropComplete = useCallback((croppedArea, croppedAreaPixels) => {
    setCroppedAreaPixels(croppedAreaPixels);
  }, []);

  const createImage = (url) =>
    new Promise((resolve, reject) => {
      const image = new Image();
      image.addEventListener('load', () => resolve(image));
      image.addEventListener('error', (error) => reject(error));
      image.setAttribute('crossOrigin', 'anonymous');
      image.src = url;
    });

  const getCroppedImg = async () => {
    try {
      const image = await createImage(imageUrl);
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');

      const maxSize = Math.max(image.width, image.height);
      const safeArea = 2 * ((maxSize / 2) * Math.sqrt(2));

      canvas.width = safeArea;
      canvas.height = safeArea;

      ctx.translate(safeArea / 2, safeArea / 2);
      ctx.rotate((rotation * Math.PI) / 180);
      ctx.translate(-safeArea / 2, -safeArea / 2);

      ctx.drawImage(
        image,
        safeArea / 2 - image.width * 0.5,
        safeArea / 2 - image.height * 0.5
      );

      const data = ctx.getImageData(0, 0, safeArea, safeArea);

      canvas.width = croppedAreaPixels.width;
      canvas.height = croppedAreaPixels.height;

      ctx.putImageData(
        data,
        Math.round(0 - safeArea / 2 + image.width * 0.5 - croppedAreaPixels.x),
        Math.round(0 - safeArea / 2 + image.height * 0.5 - croppedAreaPixels.y)
      );

      return canvas;
    } catch (e) {
      console.error('Error cropping image:', e);
      return null;
    }
  };

  const applyFilters = (sourceCanvas) => {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    
    canvas.width = sourceCanvas.width;
    canvas.height = sourceCanvas.height;

    // Apply transformations
    ctx.translate(canvas.width / 2, canvas.height / 2);
    if (flipH) ctx.scale(-1, 1);
    if (flipV) ctx.scale(1, -1);
    ctx.translate(-canvas.width / 2, -canvas.height / 2);

    // Apply filters
    ctx.filter = `brightness(${brightness}%) contrast(${contrast}%) saturate(${saturation}%)`;
    ctx.drawImage(sourceCanvas, 0, 0);

    // Apply preset filters
    if (filter !== 'none') {
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const data = imageData.data;

      switch (filter) {
        case 'grayscale':
          for (let i = 0; i < data.length; i += 4) {
            const avg = (data[i] + data[i + 1] + data[i + 2]) / 3;
            data[i] = avg;
            data[i + 1] = avg;
            data[i + 2] = avg;
          }
          break;
        case 'sepia':
          for (let i = 0; i < data.length; i += 4) {
            const r = data[i];
            const g = data[i + 1];
            const b = data[i + 2];
            data[i] = Math.min(255, r * 0.393 + g * 0.769 + b * 0.189);
            data[i + 1] = Math.min(255, r * 0.349 + g * 0.686 + b * 0.168);
            data[i + 2] = Math.min(255, r * 0.272 + g * 0.534 + b * 0.131);
          }
          break;
        case 'invert':
          for (let i = 0; i < data.length; i += 4) {
            data[i] = 255 - data[i];
            data[i + 1] = 255 - data[i + 1];
            data[i + 2] = 255 - data[i + 2];
          }
          break;
        case 'vintage':
          for (let i = 0; i < data.length; i += 4) {
            data[i] = Math.min(255, data[i] * 1.2);
            data[i + 1] = Math.min(255, data[i + 1] * 1.1);
            data[i + 2] = Math.min(255, data[i + 2] * 0.8);
          }
          break;
      }

      ctx.putImageData(imageData, 0, 0);
    }

    return canvas;
  };

  const handleSave = async () => {
    if (!croppedAreaPixels) return;
    
    setIsSaving(true);
    try {
      const croppedCanvas = await getCroppedImg();
      const finalCanvas = applyFilters(croppedCanvas);
      
      finalCanvas.toBlob(async (blob) => {
        const file = new File([blob], imageName || 'edited-image.png', { type: 'image/png' });
        await onSave(file);
        onClose();
      }, 'image/png');
    } catch (error) {
      console.error('Error saving image:', error);
      alert('Failed to save image. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDownload = async () => {
    if (!croppedAreaPixels) return;
    
    try {
      const croppedCanvas = await getCroppedImg();
      const finalCanvas = applyFilters(croppedCanvas);
      
      finalCanvas.toBlob((blob) => {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = imageName || 'edited-image.png';
        document.body.appendChild(a);
        a.click();
        URL.revokeObjectURL(url);
        document.body.removeChild(a);
      }, 'image/png');
    } catch (error) {
      console.error('Error downloading image:', error);
    }
  };

  const resetAll = () => {
    setBrightness(100);
    setContrast(100);
    setSaturation(100);
    setFilter('none');
    setRotation(0);
    setZoom(1);
    setFlipH(false);
    setFlipV(false);
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-6xl h-[90vh] p-0 gap-0">
        <DialogHeader className="p-6 pb-4 border-b">
          <DialogTitle>Edit Image</DialogTitle>
        </DialogHeader>

        <div className="flex-1 overflow-hidden flex">
          {/* Left: Image Preview */}
          <div className="flex-1 relative bg-gray-900">
            <Cropper
              image={imageUrl}
              crop={crop}
              zoom={zoom}
              aspect={aspectRatio}
              rotation={rotation}
              onCropChange={setCrop}
              onCropComplete={onCropComplete}
              onZoomChange={setZoom}
              style={{
                containerStyle: {
                  filter: `brightness(${brightness}%) contrast(${contrast}%) saturate(${saturation}%)`,
                  transform: `scaleX(${flipH ? -1 : 1}) scaleY(${flipV ? -1 : 1})`
                }
              }}
            />
          </div>

          {/* Right: Controls */}
          <div className="w-96 bg-white border-l overflow-y-auto">
            <Tabs defaultValue="crop" className="p-4">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="crop" className="gap-2">
                  <Crop className="w-4 h-4" />
                  Crop
                </TabsTrigger>
                <TabsTrigger value="adjust" className="gap-2">
                  <Palette className="w-4 h-4" />
                  Adjust
                </TabsTrigger>
              </TabsList>

              {/* Crop Tab */}
              <TabsContent value="crop" className="space-y-6 mt-6">
                <div className="space-y-3">
                  <Label>Aspect Ratio</Label>
                  <Select
                    value={aspectRatio.toString()}
                    onValueChange={(value) => setAspectRatio(parseFloat(value))}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value={(16/9).toString()}>16:9 Landscape</SelectItem>
                      <SelectItem value={(4/3).toString()}>4:3 Standard</SelectItem>
                      <SelectItem value="1">1:1 Square</SelectItem>
                      <SelectItem value={(9/16).toString()}>9:16 Portrait</SelectItem>
                      <SelectItem value={(3/2).toString()}>3:2 Classic</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-3">
                  <Label>Zoom: {zoom.toFixed(1)}x</Label>
                  <Slider
                    value={[zoom]}
                    onValueChange={([value]) => setZoom(value)}
                    min={1}
                    max={3}
                    step={0.1}
                  />
                </div>

                <div className="space-y-3">
                  <Label>Rotation: {rotation}°</Label>
                  <Slider
                    value={[rotation]}
                    onValueChange={([value]) => setRotation(value)}
                    min={0}
                    max={360}
                    step={1}
                  />
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setRotation((r) => (r + 90) % 360)}
                      className="flex-1"
                    >
                      <RotateCw className="w-4 h-4 mr-2" />
                      Rotate 90°
                    </Button>
                  </div>
                </div>

                <div className="space-y-3">
                  <Label>Flip</Label>
                  <div className="flex gap-2">
                    <Button
                      variant={flipH ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => setFlipH(!flipH)}
                      className="flex-1"
                    >
                      <FlipHorizontal className="w-4 h-4 mr-2" />
                      Horizontal
                    </Button>
                    <Button
                      variant={flipV ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => setFlipV(!flipV)}
                      className="flex-1"
                    >
                      <FlipVertical className="w-4 h-4 mr-2" />
                      Vertical
                    </Button>
                  </div>
                </div>
              </TabsContent>

              {/* Adjust Tab */}
              <TabsContent value="adjust" className="space-y-6 mt-6">
                <div className="space-y-3">
                  <Label className="flex items-center gap-2">
                    <Sun className="w-4 h-4" />
                    Brightness: {brightness}%
                  </Label>
                  <Slider
                    value={[brightness]}
                    onValueChange={([value]) => setBrightness(value)}
                    min={0}
                    max={200}
                    step={1}
                  />
                </div>

                <div className="space-y-3">
                  <Label className="flex items-center gap-2">
                    <Contrast className="w-4 h-4" />
                    Contrast: {contrast}%
                  </Label>
                  <Slider
                    value={[contrast]}
                    onValueChange={([value]) => setContrast(value)}
                    min={0}
                    max={200}
                    step={1}
                  />
                </div>

                <div className="space-y-3">
                  <Label>Saturation: {saturation}%</Label>
                  <Slider
                    value={[saturation]}
                    onValueChange={([value]) => setSaturation(value)}
                    min={0}
                    max={200}
                    step={1}
                  />
                </div>

                <div className="space-y-3">
                  <Label>Filter</Label>
                  <Select value={filter} onValueChange={setFilter}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">None</SelectItem>
                      <SelectItem value="grayscale">Grayscale</SelectItem>
                      <SelectItem value="sepia">Sepia</SelectItem>
                      <SelectItem value="vintage">Vintage</SelectItem>
                      <SelectItem value="invert">Invert</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <Button
                  variant="outline"
                  className="w-full"
                  onClick={resetAll}
                >
                  Reset All
                </Button>
              </TabsContent>
            </Tabs>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-4 border-t bg-gray-50 flex items-center justify-between">
          <Button variant="outline" onClick={handleDownload}>
            <Download className="w-4 h-4 mr-2" />
            Download
          </Button>
          <div className="flex gap-2">
            <Button variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button
              onClick={handleSave}
              disabled={isSaving}
              className="bg-indigo-600 hover:bg-indigo-700"
            >
              {isSaving ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Saving...
                </>
              ) : (
                'Save to Library'
              )}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}