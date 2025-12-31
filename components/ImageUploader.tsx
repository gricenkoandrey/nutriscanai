import React, { useRef } from 'react';
import { Image as ImageIcon, Camera } from 'lucide-react';

interface ImageUploaderProps {
  onImageSelect: (file: File) => void;
}

export const ImageUploader: React.FC<ImageUploaderProps> = ({ onImageSelect }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) onImageSelect(file);
  };

  const triggerGallery = () => {
    if (fileInputRef.current) {
        fileInputRef.current.removeAttribute('capture');
        fileInputRef.current.click();
    }
  };

  const triggerCamera = () => {
    if (fileInputRef.current) {
        fileInputRef.current.setAttribute('capture', 'environment');
        fileInputRef.current.click();
    }
  };

  return (
    <div className="w-full animate-slide-up pb-2 relative z-10">
      <input type="file" ref={fileInputRef} onChange={handleFileChange} accept="image/*" className="hidden" />

      {/* Modern Grid Layout */}
      <div className="grid grid-cols-2 gap-4 w-full">
        {/* Primary Camera Button */}
        <button 
            onClick={triggerCamera}
            className="group relative overflow-hidden rounded-[24px] bg-gradient-to-br from-emerald-500 to-teal-600 p-[1px] active:scale-[0.98] transition-all duration-200 shadow-main-action shadow-emerald-500/30"
        >
            <div className="relative h-32 flex flex-col items-center justify-center gap-3 rounded-[23px] bg-gradient-to-br from-white/10 to-transparent backdrop-blur-[2px] border-t border-white/20 hover:bg-white/10 transition-colors">
                <div className="p-3.5 rounded-2xl bg-white/20 shadow-inner text-white group-hover:scale-110 transition-transform duration-300 border border-white/10">
                    <Camera className="w-7 h-7" strokeWidth={2.5} />
                </div>
                <span className="text-sm font-bold text-white tracking-wide drop-shadow-sm">Камера</span>
            </div>
        </button>

        {/* Secondary Gallery Button */}
        <button 
            onClick={triggerGallery}
            className="group relative overflow-hidden rounded-[24px] bg-white p-1 active:scale-[0.98] transition-all duration-200 shadow-sm border border-slate-100 hover:border-slate-200"
        >
             <div className="relative h-32 flex flex-col items-center justify-center gap-3 rounded-[20px] hover:bg-slate-50/50 transition-colors">
                <div className="p-3.5 rounded-2xl bg-slate-50 text-slate-500 group-hover:scale-110 transition-transform duration-300 border border-slate-100">
                    <ImageIcon className="w-7 h-7" strokeWidth={2.5} />
                </div>
                <span className="text-sm font-bold text-slate-600 tracking-wide">Галерея</span>
            </div>
        </button>
      </div>
    </div>
  );
};