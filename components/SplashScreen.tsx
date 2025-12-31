import React, { useEffect, useState } from 'react';
import { ScanLine, Sparkles } from 'lucide-react';

export const SplashScreen: React.FC = () => {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    // Simulate loading progress
    const timer = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(timer);
          return 100;
        }
        return prev + Math.random() * 15;
      });
    }, 200);

    return () => clearInterval(timer);
  }, []);

  return (
    <div className="fixed inset-0 z-[100] bg-white flex flex-col items-center justify-center overflow-hidden">
      {/* Background Ambient Effects */}
      <div className="absolute inset-0">
         <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-emerald-100 rounded-full blur-[100px] animate-pulse opacity-60"></div>
         <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-indigo-100 rounded-full blur-[100px] animate-pulse delay-1000 opacity-60"></div>
      </div>

      <div className="relative z-10 flex flex-col items-center">
        {/* Logo Container */}
        <div className="relative mb-8 group">
           <div className="absolute inset-0 bg-emerald-300 blur-2xl opacity-20 group-hover:opacity-40 transition-opacity duration-1000"></div>
           <div className="w-28 h-28 bg-white rounded-[2.5rem] flex items-center justify-center border border-slate-100 shadow-2xl relative overflow-hidden">
              <ScanLine className="w-14 h-14 text-emerald-500" />
           </div>
           
           {/* Satellite Icon */}
           <div className="absolute -top-4 -right-4 animate-bounce delay-300">
             <div className="bg-white p-2 rounded-xl border border-slate-200 shadow-lg">
                <Sparkles className="w-5 h-5 text-indigo-500" />
             </div>
           </div>
        </div>

        {/* Text */}
        <div className="text-center space-y-3 mb-16 animate-fade-in px-6">
            <h1 className="text-5xl font-black text-slate-900 tracking-tight">
              NutriScan <span className="text-emerald-500">AI</span>
            </h1>
            <div className="flex flex-col gap-1">
                <p className="text-slate-500 font-bold tracking-wide text-xs uppercase">
                  Сканер еды • Анализ тела • Трекер веса
                </p>
            </div>
        </div>

        {/* Loading Bar */}
        <div className="w-64 space-y-2">
            <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                <div 
                    className="h-full bg-slate-900 transition-all duration-300 ease-out"
                    style={{ width: `${Math.min(progress, 100)}%` }}
                ></div>
            </div>
            <div className="flex justify-between text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                <span>Загрузка AI моделей...</span>
                <span>{Math.round(Math.min(progress, 100))}%</span>
            </div>
        </div>
      </div>

      <div className="absolute bottom-8 text-slate-400 text-xs font-semibold uppercase tracking-wider opacity-70">
        AI Food & Body Tracker
      </div>
    </div>
  );
};