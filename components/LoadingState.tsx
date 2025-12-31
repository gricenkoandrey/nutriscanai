import React from 'react';
import { ScanLine, Sparkles, Loader2 } from 'lucide-react';

interface LoadingStateProps {
    mode: 'FOOD' | 'BODY';
    customText?: string;
}

export const LoadingState: React.FC<LoadingStateProps> = ({ mode, customText }) => {
  const colorClass = mode === 'FOOD' ? 'text-ios-green' : 'text-ios-blue';
  const bgClass = mode === 'FOOD' ? 'bg-emerald-500' : 'bg-blue-500';
  const borderClass = mode === 'FOOD' ? 'border-emerald-200' : 'border-blue-200';
  const shadowClass = mode === 'FOOD' ? 'shadow-emerald-200' : 'shadow-blue-200';

  return (
    <div className="flex flex-col items-center justify-center h-[60vh] text-center p-6 animate-fade-in relative overflow-hidden">
      
      {/* Background Orbs */}
      <div className={`absolute top-1/4 left-1/4 w-64 h-64 rounded-full blur-3xl opacity-20 animate-pulse ${bgClass}`}></div>
      <div className={`absolute bottom-1/4 right-1/4 w-64 h-64 rounded-full blur-3xl opacity-20 animate-pulse delay-700 ${bgClass}`}></div>

      <div className="relative w-40 h-40 flex items-center justify-center mb-10">
        {/* Outer Rotating Ring */}
        <div className={`absolute inset-0 border-4 border-dashed rounded-full animate-[spin_8s_linear_infinite] opacity-30 ${borderClass}`}></div>
        
        {/* Inner Reverse Rotating Ring */}
        <div className={`absolute inset-4 border-2 border-dashed rounded-full animate-[spin_6s_linear_infinite_reverse] opacity-40 ${borderClass}`}></div>

        {/* Pulsing Core */}
        <div className={`absolute inset-0 rounded-full animate-ping opacity-20 delay-300 ${bgClass}`}></div>
        
        {/* Central Card */}
        <div className={`relative bg-white p-6 rounded-3xl shadow-2xl z-10 border border-slate-50 flex flex-col items-center justify-center w-24 h-24 ${shadowClass}`}>
           {/* Scanning Line */}
           <div className={`absolute left-2 right-2 h-0.5 ${bgClass} opacity-80 animate-scan blur-[1px]`}></div>
           <ScanLine className={`w-10 h-10 ${colorClass}`} />
        </div>

        {/* Floating Icons */}
        <div className="absolute -top-2 -right-2 bg-white p-2 rounded-xl shadow-lg animate-bounce delay-100 border border-slate-50">
             <Sparkles className={`w-4 h-4 ${colorClass}`} />
        </div>
      </div>

      <h2 className="text-2xl font-black text-slate-900 tracking-tight mb-3">
        {mode === 'FOOD' ? 'Сканирование еды...' : 'Анализ формы...'}
      </h2>
      
      <div className="flex items-center gap-2 text-slate-500 font-medium text-sm bg-white/60 px-5 py-2.5 rounded-full backdrop-blur-md border border-slate-200 shadow-sm">
          <Loader2 className="w-4 h-4 animate-spin text-slate-400" />
          <span>{customText || 'AI обрабатывает фото'}</span>
      </div>
    </div>
  );
};