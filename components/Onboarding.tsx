import React from 'react';
import { ScanLine, ChevronRight, Zap, ShieldCheck, Sparkles, TrendingUp } from 'lucide-react';

interface OnboardingProps {
  onComplete: () => void;
}

export const Onboarding: React.FC<OnboardingProps> = ({ onComplete }) => {
  return (
    <div className="fixed inset-0 z-50 bg-slate-50 text-slate-900 flex flex-col items-center justify-between p-6 animate-fade-in">
      
      {/* Background Decor */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] right-[-10%] w-64 h-64 bg-emerald-100 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-[-10%] left-[-10%] w-64 h-64 bg-indigo-100 rounded-full blur-3xl animate-pulse delay-1000"></div>
        <div className="absolute top-[40%] left-[20%] w-40 h-40 bg-orange-100 rounded-full blur-3xl opacity-50"></div>
      </div>

      <div className="flex-1 flex flex-col items-center justify-center text-center w-full max-w-md relative z-10 pt-4">
        
        {/* Logo Animation */}
        <div className="relative mb-8">
           <div className="absolute inset-0 bg-emerald-200 blur-2xl opacity-40 animate-pulse"></div>
           <div className="w-20 h-20 bg-white rounded-[2rem] flex items-center justify-center border border-slate-100 shadow-xl">
              <ScanLine className="w-10 h-10 text-emerald-500" />
           </div>
           <div className="absolute -bottom-2 -right-2 bg-gradient-to-r from-emerald-400 to-teal-400 p-2 rounded-xl shadow-lg animate-bounce delay-700">
             <Sparkles className="w-4 h-4 text-white" />
           </div>
        </div>

        <h1 className="text-3xl md:text-4xl font-black tracking-tight mb-3 leading-tight text-slate-900">
          Ваше тело <br/> под контролем <span className="text-emerald-500">AI</span>
        </h1>
        <p className="text-slate-500 text-base font-medium mb-8 leading-relaxed max-w-xs mx-auto">
          Единственное приложение для анализа питания, оценки физической формы и трекинга веса.
        </p>

        {/* Features List - 3 Items */}
        <div className="w-full space-y-3 mb-6 text-left">
          {/* Feature 1: Food */}
          <div className="flex items-center p-3.5 bg-white/80 backdrop-blur-sm rounded-2xl border border-white shadow-sm">
            <div className="p-2.5 bg-emerald-100 rounded-xl mr-3.5 flex-shrink-0">
              <Zap className="w-5 h-5 text-emerald-600" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 text-sm">Скан еды за секунду</h3>
              <p className="text-xs text-slate-500 font-medium">Считаем калории и БЖУ по фото</p>
            </div>
          </div>

          {/* Feature 2: Body */}
          <div className="flex items-center p-3.5 bg-white/80 backdrop-blur-sm rounded-2xl border border-white shadow-sm">
            <div className="p-2.5 bg-indigo-100 rounded-xl mr-3.5 flex-shrink-0">
              <ShieldCheck className="w-5 h-5 text-indigo-600" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 text-sm">Анализ формы тела</h3>
              <p className="text-xs text-slate-500 font-medium">Оценка жира, мышц и советы AI</p>
            </div>
          </div>

          {/* Feature 3: Tracking (New) */}
          <div className="flex items-center p-3.5 bg-white/80 backdrop-blur-sm rounded-2xl border border-white shadow-sm">
            <div className="p-2.5 bg-orange-100 rounded-xl mr-3.5 flex-shrink-0">
              <TrendingUp className="w-5 h-5 text-orange-600" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 text-sm">Контроль прогресса</h3>
              <p className="text-xs text-slate-500 font-medium">Следите за весом и изменениями каждый день</p>
            </div>
          </div>
        </div>
      </div>

      {/* Button */}
      <button 
        onClick={onComplete}
        className="w-full max-w-md bg-slate-900 text-white text-lg font-bold py-4 rounded-2xl shadow-lg hover:bg-slate-800 flex items-center justify-center gap-2 transition-all transform hover:scale-[1.02] active:scale-95 relative z-10 mb-2"
      >
        <span>Начать трансформацию</span>
        <ChevronRight className="w-5 h-5" />
      </button>

      <p className="text-[10px] text-slate-400 mt-2 relative z-10 font-medium uppercase tracking-wide">
        Версия 2.1 • All-in-One Tracker
      </p>
    </div>
  );
};