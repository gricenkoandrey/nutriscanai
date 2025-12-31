import React, { useState, useCallback, useMemo } from 'react';
import Cropper from 'react-easy-crop';
import { getCroppedImg } from '../utils/canvasUtils';
import { Check, X, RotateCw, ZoomIn, Ratio, Undo2 } from 'lucide-react';

interface ImageCropperProps {
  imageSrc: string;
  onCropComplete: (croppedBlob: Blob) => void;
  onCancel: () => void;
}

type ToolMode = 'ZOOM' | 'ROTATE' | 'ASPECT';

const ASPECT_RATIOS = [
    { label: 'Свободный', value: undefined },
    { label: 'Квадрат', value: 1 },
    { label: '4:5', value: 4/5 },
    { label: '16:9', value: 16/9 },
];

export const ImageCropper: React.FC<ImageCropperProps> = ({ imageSrc, onCropComplete, onCancel }) => {
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState(0);
  const [aspect, setAspect] = useState<number | undefined>(undefined); // Default to Free/Full image
  const [activeTool, setActiveTool] = useState<ToolMode>('ASPECT'); // Start with Aspect controls visible
  const [croppedAreaPixels, setCroppedAreaPixels] = useState<any>(null);

  // Check if any edits have been made
  const hasEdits = useMemo(() => {
      return rotation !== 0 || zoom !== 1 || (aspect !== undefined);
  }, [rotation, zoom, aspect]);

  const triggerHaptic = () => {
      if (navigator.vibrate) navigator.vibrate(10);
  };

  const handleReset = () => {
      triggerHaptic();
      setRotation(0);
      setZoom(1);
      setAspect(undefined);
      setCrop({ x: 0, y: 0 });
  };

  const onCropChange = (crop: { x: number; y: number }) => {
    setCrop(crop);
  };

  const onCropCompleteHandler = useCallback((_croppedArea: any, croppedAreaPixels: any) => {
    setCroppedAreaPixels(croppedAreaPixels);
  }, []);

  const showCroppedImage = useCallback(async () => {
    triggerHaptic();
    try {
      const croppedBlob = await getCroppedImg(imageSrc, croppedAreaPixels, rotation);
      onCropComplete(croppedBlob);
    } catch (e) {
      console.error(e);
    }
  }, [imageSrc, croppedAreaPixels, rotation, onCropComplete]);

  return (
    <div className="fixed inset-0 z-[200] bg-black animate-scale-in select-none touch-none font-sans">
      
      {/* Full Screen Cropper Layer */}
      <div className="absolute inset-0 z-0 flex items-center justify-center">
        <Cropper
          image={imageSrc}
          crop={crop}
          zoom={zoom}
          rotation={rotation}
          aspect={aspect}
          onCropChange={onCropChange}
          onRotationChange={setRotation}
          onCropComplete={onCropCompleteHandler}
          onZoomChange={setZoom}
          showGrid={true}
          cropShape="rect"
          objectFit="contain"
          style={{
             containerStyle: { backgroundColor: 'black' },
             cropAreaStyle: { 
                 border: '1px solid rgba(255,255,255,0.8)', 
                 boxShadow: '0 0 0 9999px rgba(0, 0, 0, 0.85)' 
             },
          }}
        />
      </div>

      {/* Top Floating Bar */}
      <div className="absolute top-0 left-0 right-0 z-20 pt-safe-top pb-4 bg-gradient-to-b from-black/80 to-transparent pointer-events-none transition-all duration-300">
          <div className="flex items-center justify-between px-4 h-16 pointer-events-auto">
              <button 
                  onClick={() => { triggerHaptic(); onCancel(); }}
                  className="w-10 h-10 flex items-center justify-center rounded-full bg-white/10 backdrop-blur-md border border-white/10 text-white hover:bg-white/20 transition-all active:scale-95"
              >
                  <X className="w-5 h-5" />
              </button>
              
              {hasEdits && (
                  <button 
                      onClick={handleReset}
                      className="px-3 py-1 rounded-full bg-black/40 backdrop-blur-md border border-white/10 text-white/90 text-xs font-bold uppercase tracking-wider animate-fade-in hover:bg-black/60 transition-colors flex items-center gap-1.5"
                  >
                      <Undo2 className="w-3 h-3" />
                      Сброс
                  </button>
              )}

              <button 
                  onClick={showCroppedImage}
                  className="px-6 py-2.5 rounded-full bg-white text-black text-sm font-bold shadow-[0_0_20px_rgba(255,255,255,0.3)] hover:bg-gray-100 transition-all active:scale-95 flex items-center gap-2"
              >
                  <Check className="w-4 h-4 stroke-[3px]" />
                  <span>Готово</span>
              </button>
          </div>
      </div>

      {/* Bottom Floating Controls */}
      <div className="absolute bottom-0 left-0 right-0 z-20 pb-safe-bottom bg-gradient-to-t from-black via-black/90 to-transparent pt-16 pointer-events-none">
        <div className="pointer-events-auto flex flex-col gap-5 pb-6">
            
            {/* Active Tool Slider */}
            <div className="px-6 h-12 flex items-center justify-center relative">
                {activeTool === 'ZOOM' && (
                    <div className="w-full max-w-[280px] flex items-center gap-4 animate-fade-in">
                        <span className="text-[10px] font-bold text-white/40">1x</span>
                        <input
                            type="range"
                            value={zoom}
                            min={1}
                            max={3}
                            step={0.05}
                            onChange={(e) => setZoom(Number(e.target.value))}
                            className="flex-1 h-1.5 bg-white/20 rounded-full appearance-none cursor-pointer accent-white hover:bg-white/30 transition-colors"
                        />
                        <span className="text-[10px] font-bold text-white/40">3x</span>
                    </div>
                )}

                {activeTool === 'ROTATE' && (
                     <div className="w-full max-w-[280px] flex items-center gap-3 animate-fade-in">
                        <span className="text-[10px] font-bold text-white/40 w-8 text-right">-45°</span>
                        <input
                            type="range"
                            value={rotation}
                            min={-45}
                            max={45}
                            step={1}
                            onChange={(e) => setRotation(Number(e.target.value))}
                            className="flex-1 h-1.5 bg-white/20 rounded-full appearance-none cursor-pointer accent-white hover:bg-white/30 transition-colors"
                        />
                        <span className="text-[10px] font-bold text-white/40 w-8 text-left">+45°</span>
                     </div>
                )}

                {activeTool === 'ASPECT' && (
                    <div className="flex items-center gap-3 overflow-x-auto no-scrollbar w-full justify-center animate-fade-in px-4">
                        {ASPECT_RATIOS.map((r, i) => (
                            <button
                                key={i}
                                onClick={() => { triggerHaptic(); setAspect(r.value); }}
                                className={`px-4 py-2 rounded-xl text-[10px] font-bold uppercase tracking-wider transition-all border whitespace-nowrap ${
                                    aspect === r.value 
                                    ? 'bg-white text-black border-white shadow-lg scale-105' 
                                    : 'bg-white/5 text-white/60 border-white/10 hover:bg-white/10'
                                }`}
                            >
                                {r.label}
                            </button>
                        ))}
                    </div>
                )}
            </div>

            {/* Tool Tabs */}
            <div className="flex justify-center items-center gap-10 text-white/50 border-t border-white/5 pt-4 mx-6">
                <button 
                    onClick={() => { triggerHaptic(); setActiveTool('ROTATE'); }}
                    className={`flex flex-col items-center gap-2 transition-all active:scale-95 ${activeTool === 'ROTATE' ? 'text-white' : 'hover:text-white/80'}`}
                >
                    <div className={`p-2.5 rounded-full transition-all ${activeTool === 'ROTATE' ? 'bg-white text-black rotate-90' : 'bg-transparent'}`}>
                        <RotateCw className="w-5 h-5" strokeWidth={activeTool === 'ROTATE' ? 2.5 : 2} />
                    </div>
                    <span className={`text-[9px] font-bold uppercase tracking-widest ${activeTool === 'ROTATE' ? 'opacity-100' : 'opacity-0 scale-0'} transition-all h-0 overflow-visible`}>Поворот</span>
                </button>
                
                <button 
                    onClick={() => { triggerHaptic(); setActiveTool('ASPECT'); }}
                    className={`flex flex-col items-center gap-2 transition-all active:scale-95 ${activeTool === 'ASPECT' ? 'text-white' : 'hover:text-white/80'}`}
                >
                    <div className={`p-2.5 rounded-full transition-all ${activeTool === 'ASPECT' ? 'bg-white text-black' : 'bg-transparent'}`}>
                         <Ratio className="w-5 h-5" strokeWidth={activeTool === 'ASPECT' ? 2.5 : 2} />
                    </div>
                    <span className={`text-[9px] font-bold uppercase tracking-widest ${activeTool === 'ASPECT' ? 'opacity-100' : 'opacity-0 scale-0'} transition-all h-0 overflow-visible`}>Формат</span>
                </button>

                <button 
                    onClick={() => { triggerHaptic(); setActiveTool('ZOOM'); }}
                    className={`flex flex-col items-center gap-2 transition-all active:scale-95 ${activeTool === 'ZOOM' ? 'text-white' : 'hover:text-white/80'}`}
                >
                    <div className={`p-2.5 rounded-full transition-all ${activeTool === 'ZOOM' ? 'bg-white text-black' : 'bg-transparent'}`}>
                        <ZoomIn className="w-5 h-5" strokeWidth={activeTool === 'ZOOM' ? 2.5 : 2} />
                    </div>
                    <span className={`text-[9px] font-bold uppercase tracking-widest ${activeTool === 'ZOOM' ? 'opacity-100' : 'opacity-0 scale-0'} transition-all h-0 overflow-visible`}>Зум</span>
                </button>
            </div>
        </div>
      </div>
    </div>
  );
};