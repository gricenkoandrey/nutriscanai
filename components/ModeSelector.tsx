import React, { useRef } from 'react';
import { AnalysisMode } from '../types';
import { Utensils, User, Dumbbell } from 'lucide-react';

interface ModeSelectorProps {
  mode: AnalysisMode;
  onChange: (mode: AnalysisMode) => void;
}

export const ModeSelector: React.FC<ModeSelectorProps> = ({ mode, onChange }) => {
  const touchStartX = useRef<number | null>(null);

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    
    const touchEndX = e.changedTouches[0].clientX;
    const diff = touchStartX.current - touchEndX;

    if (Math.abs(diff) > 30) {
      if (diff > 0 && mode === 'FOOD') onChange('BODY');
      else if (diff < 0 && mode === 'BODY') onChange('FOOD');
    }
    touchStartX.current = null;
  };

  return (
    <div 
      className="flex bg-slate-100/80 p-1.5 rounded-[24px] w-full max-w-xs mx-auto mb-6 relative touch-pan-y select-none border border-slate-200 shadow-inner z-20"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {/* Active Sliding Pill with Enhanced Shadow */}
      <div 
        className={`absolute top-1.5 bottom-1.5 w-[calc(50%-6px)] bg-white rounded-[20px] shadow-[0_4px_12px_rgba(0,0,0,0.12)] border border-slate-50 z-0
          transition-all duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)]
          ${mode === 'BODY' ? 'translate-x-[calc(100%+6px)]' : 'translate-x-1.5 left-0'}
        `}
      ></div>

      <button
        onClick={() => onChange('FOOD')}
        className={`flex-1 flex items-center justify-center gap-2 py-3.5 rounded-xl text-sm font-bold transition-all relative z-10 duration-300 active:scale-95 ${
          mode === 'FOOD' ? 'text-slate-900' : 'text-slate-500 hover:text-slate-700'
        }`}
      >
        <div className={`p-1 rounded-full transition-all duration-300 ${mode === 'FOOD' ? 'bg-emerald-100 text-emerald-600 scale-110' : 'bg-transparent text-slate-400'}`}>
            <Utensils className="w-4 h-4" />
        </div>
        <span>Питание</span>
      </button>

      <button
        onClick={() => onChange('BODY')}
        className={`flex-1 flex items-center justify-center gap-2 py-3.5 rounded-xl text-sm font-bold transition-all relative z-10 duration-300 active:scale-95 ${
          mode === 'BODY' ? 'text-slate-900' : 'text-slate-500 hover:text-slate-700'
        }`}
      >
        <div className={`p-1 rounded-full transition-all duration-300 ${mode === 'BODY' ? 'bg-blue-100 text-blue-600 scale-110' : 'bg-transparent text-slate-400'}`}>
            <Dumbbell className="w-4 h-4" />
        </div>
        <span>Форма</span>
      </button>
    </div>
  );
};