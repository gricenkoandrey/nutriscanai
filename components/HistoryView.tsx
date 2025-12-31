import React, { useMemo } from 'react';
import { HistoryItem, FoodData, BodyData } from '../types';
import { ChevronRight, Trash2, Calendar, Utensils, Dumbbell, Zap, Scan, Clock, Camera, Sparkles, ArrowRight } from 'lucide-react';

interface HistoryViewProps {
  items: HistoryItem[];
  onSelect: (item: HistoryItem) => void;
  onClear: () => void;
  onClose: () => void;
}

export const HistoryView: React.FC<HistoryViewProps> = ({ items, onSelect, onClear, onClose }) => {
  
  // Group items by date
  const groupedItems = useMemo(() => {
    const groups: { [key: string]: HistoryItem[] } = {};
    items.forEach(item => {
        const date = new Date(item.timestamp);
        const key = new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'long', weekday: 'short' }).format(date);
        if (!groups[key]) groups[key] = [];
        groups[key].push(item);
    });
    return groups;
  }, [items]);

  // Calculate simple summary stats
  const stats = useMemo(() => {
      const foodItems = items.filter(i => i.mode === 'FOOD');
      const bodyItems = items.filter(i => i.mode === 'BODY');
      const totalCals = foodItems.reduce((acc, curr) => acc + (curr.data as FoodData).calories, 0);
      return {
          total: items.length,
          foodCount: foodItems.length,
          bodyCount: bodyItems.length,
          totalCals
      };
  }, [items]);

  let globalIndex = 0;

  return (
    <div className="animate-fade-in pb-24 space-y-6 pt-2 h-full flex flex-col">
        
        {/* Header with Stats (Only if items exist) */}
        {items.length > 0 && (
            <div className="space-y-4 flex-shrink-0">
                <div className="flex items-center justify-between px-1">
                    <h2 className="text-2xl font-black text-slate-900 tracking-tight">История</h2>
                    <button 
                        onClick={onClear} 
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-red-50 text-red-600 text-xs font-bold hover:bg-red-100 transition-colors active:scale-95 duration-200 shadow-sm"
                    >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Очистить</span>
                    </button>
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <div className="bg-white p-4 rounded-[24px] shadow-premium flex flex-col justify-between h-28 relative overflow-hidden">
                        <div className="absolute right-0 top-0 w-20 h-20 bg-blue-50 rounded-bl-full -mr-4 -mt-4 z-0"></div>
                        <div className="relative z-10 flex items-center gap-2 text-slate-500 text-xs font-bold uppercase tracking-wider">
                            <Scan className="w-3.5 h-3.5" />
                            <span>Сканов</span>
                        </div>
                        <div className="relative z-10 text-4xl font-black text-slate-900">{stats.total}</div>
                    </div>
                    <div className="bg-white p-4 rounded-[24px] shadow-premium flex flex-col justify-between h-28 relative overflow-hidden">
                         <div className="absolute right-0 top-0 w-20 h-20 bg-orange-50 rounded-bl-full -mr-4 -mt-4 z-0"></div>
                        <div className="relative z-10 flex items-center gap-2 text-slate-500 text-xs font-bold uppercase tracking-wider">
                            <Zap className="w-3.5 h-3.5 text-orange-500" />
                            <span>Ккал всего</span>
                        </div>
                        <div className="relative z-10 text-4xl font-black text-slate-900">
                            {stats.totalCals > 1000 ? `${(stats.totalCals / 1000).toFixed(1)}k` : stats.totalCals}
                        </div>
                    </div>
                </div>
            </div>
        )}

        {items.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center py-6 text-center animate-scale-in">
                
                {/* 3D Apple-style Glassmorphism Composition */}
                <div className="relative w-64 h-64 mb-10 flex items-center justify-center perspective-1000">
                    
                    {/* Ambient Light Blobs (Back) */}
                    <div className="absolute top-0 right-4 w-32 h-32 bg-indigo-400 rounded-full blur-[60px] opacity-30 animate-pulse"></div>
                    <div className="absolute bottom-0 left-4 w-32 h-32 bg-orange-400 rounded-full blur-[60px] opacity-30 animate-pulse delay-700"></div>

                    {/* Background Card (Tilted) */}
                    <div className="absolute w-28 h-28 bg-white/30 backdrop-blur-md rounded-[28px] transform rotate-[-12deg] translate-x-[-20px] translate-y-[10px] border border-white/40"></div>

                    {/* Main Frosted Glass Card */}
                    <div className="relative z-10 w-32 h-32 bg-white/60 backdrop-blur-xl rounded-[32px] border border-white/80 shadow-[0_20px_40px_-12px_rgba(0,0,0,0.1)] flex items-center justify-center transform rotate-[6deg] hover:rotate-0 transition-transform duration-700 ease-out group">
                         {/* Glossy sheen */}
                         <div className="absolute inset-0 rounded-[32px] bg-gradient-to-tr from-white/80 via-white/20 to-transparent opacity-80 pointer-events-none"></div>
                         
                         <Camera className="w-14 h-14 text-slate-800 drop-shadow-sm opacity-90 group-hover:scale-110 transition-transform" strokeWidth={1.5} />
                    </div>

                    {/* Floating Chip 1: Food */}
                    <div className="absolute top-6 right-6 z-20 animate-bounce delay-1000">
                         <div className="w-12 h-12 bg-white/80 backdrop-blur-lg rounded-2xl border border-white shadow-lg flex items-center justify-center transform rotate-12 hover:scale-110 transition-transform">
                            <Utensils className="w-5 h-5 text-orange-500" />
                         </div>
                    </div>

                    {/* Floating Chip 2: Body */}
                    <div className="absolute bottom-6 left-6 z-20 animate-bounce delay-150">
                         <div className="w-12 h-12 bg-white/80 backdrop-blur-lg rounded-2xl border border-white shadow-lg flex items-center justify-center transform -rotate-12 hover:scale-110 transition-transform">
                            <Dumbbell className="w-5 h-5 text-indigo-500" />
                         </div>
                    </div>
                </div>

                <div className="space-y-3 max-w-[280px]">
                    <h3 className="text-2xl font-black text-slate-900 leading-tight">
                        История пуста
                    </h3>
                    <p className="text-slate-500 font-medium text-sm leading-relaxed">
                        Начните сканировать еду или свою форму, чтобы увидеть хронологию здесь.
                    </p>
                </div>

                <button 
                    onClick={onClose}
                    className="mt-10 flex items-center gap-2 px-8 py-4 bg-gradient-to-br from-slate-800 to-slate-900 text-white rounded-2xl font-bold shadow-lg shadow-slate-900/20 active:scale-95 transition-all duration-200 hover:shadow-xl hover:translate-y-[-2px] border-t border-white/10"
                >
                    <span>Сканировать сейчас</span>
                    <ArrowRight className="w-4 h-4" />
                </button>
            </div>
        ) : (
            <div className="space-y-8 flex-1">
                {Object.keys(groupedItems).map((dateKey) => (
                    <div key={dateKey} className="relative">
                        {/* Sticky Date Header Style */}
                        <div className="flex items-center gap-3 mb-5 pl-1">
                            <div className="w-2 h-2 rounded-full bg-slate-300"></div>
                            <h3 className="text-slate-500 font-bold text-xs uppercase tracking-widest bg-slate-50 pr-4 z-10">
                                {dateKey}
                            </h3>
                            <div className="h-[1px] flex-1 bg-slate-200/60"></div>
                        </div>

                        <div className="space-y-4">
                            {groupedItems[dateKey].map((item) => {
                                const isFood = item.mode === 'FOOD';
                                const foodData = item.data as FoodData;
                                const bodyData = item.data as BodyData;
                                
                                const title = isFood ? foodData.dishName : bodyData.bodyType;
                                const subtitle = isFood ? `${foodData.calories} ккал` : bodyData.muscleMass;
                                const delay = globalIndex++ * 0.05;

                                return (
                                    <div 
                                        key={item.id} 
                                        onClick={() => onSelect(item)}
                                        className="group relative bg-white rounded-[20px] p-3 shadow-premium hover:shadow-premium-hover transition-all active:scale-[0.98] duration-200 animate-slide-up cursor-pointer overflow-hidden border border-slate-50/50"
                                        style={{ animationDelay: `${delay}s`, animationFillMode: 'both' }}
                                    >
                                        <div className="flex items-center gap-4">
                                            {/* Preview Image */}
                                            <div className="relative w-20 h-20 rounded-2xl overflow-hidden flex-shrink-0 bg-slate-100 shadow-inner">
                                                {item.imagePreview ? (
                                                    <img src={item.imagePreview} className="w-full h-full object-cover transition-transform group-hover:scale-110" alt="" />
                                                ) : (
                                                    <div className="w-full h-full flex items-center justify-center text-slate-300">
                                                        <Scan className="w-8 h-8" />
                                                    </div>
                                                )}
                                                {/* Mode Icon Badge */}
                                                <div className={`absolute bottom-1 right-1 p-1 rounded-lg shadow-sm border ${isFood ? 'bg-orange-50 border-orange-100' : 'bg-blue-50 border-blue-100'}`}>
                                                    {isFood ? (
                                                        <Utensils className="w-3 h-3 text-orange-600" />
                                                    ) : (
                                                        <Dumbbell className="w-3 h-3 text-blue-600" />
                                                    )}
                                                </div>
                                            </div>

                                            {/* Content */}
                                            <div className="flex-1 min-w-0 py-1">
                                                <div className="flex justify-between items-start mb-1">
                                                    <h4 className="font-bold text-slate-900 text-base truncate pr-2 leading-tight">
                                                        {title}
                                                    </h4>
                                                    <span className="text-[10px] font-bold text-slate-400 bg-slate-50 px-2 py-1 rounded-md flex-shrink-0">
                                                        {new Date(item.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                                                    </span>
                                                </div>
                                                
                                                <div className="mt-2 flex items-center gap-2">
                                                    {isFood ? (
                                                        <span className="inline-flex items-center px-2.5 py-1 rounded-lg bg-orange-50 text-orange-600 text-[11px] font-bold shadow-sm border border-orange-100/50">
                                                            {foodData.calories} ккал
                                                        </span>
                                                    ) : (
                                                        <span className="inline-flex items-center px-2.5 py-1 rounded-lg bg-blue-50 text-blue-600 text-[11px] font-bold shadow-sm border border-blue-100/50">
                                                            Форма
                                                        </span>
                                                    )}
                                                    
                                                    {/* Additional info text */}
                                                    <span className="text-xs text-slate-400 truncate font-medium ml-1">
                                                        {isFood ? `${foodData.macros.protein}г белков` : `Жир: ${bodyData.estimatedBodyFat}`}
                                                    </span>
                                                </div>
                                            </div>

                                            <div className="pr-2">
                                                <ChevronRight className="w-5 h-5 text-slate-300 group-hover:text-slate-500 transition-colors" />
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                ))}
            </div>
        )}
    </div>
  );
};