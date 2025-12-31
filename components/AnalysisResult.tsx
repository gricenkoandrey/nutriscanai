import React, { useEffect, useState } from 'react';
import { AnalysisResultData, FoodData, BodyData } from '../types';
import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';
import { ThumbsUp, ThumbsDown, Zap, Activity, Info, RefreshCw } from 'lucide-react';

interface AnalysisResultProps {
  data: AnalysisResultData;
  imageSrc: string | null;
  onReset: () => void;
  onReanalyze?: () => void;
  feedback?: 'positive' | 'negative';
  onFeedback: (feedback: 'positive' | 'negative') => void;
}

const COLORS = ['#30D158', '#FF9F0A', '#0A84FF']; 

export const AnalysisResult: React.FC<AnalysisResultProps> = ({ data, imageSrc, onReset, onReanalyze, feedback, onFeedback }) => {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    // Trigger animations slightly after mount
    setTimeout(() => setMounted(true), 100);
  }, []);
  
  // --- FOOD VIEW ---
  if (data.type === 'FOOD') {
    const food = data as FoodData;
    const chartData = [
        { name: 'Protein', value: food.macros.protein },
        { name: 'Fat', value: food.macros.fat },
        { name: 'Carbs', value: food.macros.carbs },
    ];

    return (
        <div className="animate-slide-up space-y-5 pb-6">
            {/* Hero Card */}
            <div className="relative aspect-[16/10] w-full rounded-[24px] overflow-hidden bg-white shadow-floating group z-20">
                {imageSrc && <img src={imageSrc} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" alt="Scan" />}
                <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent"></div>
                
                {onReanalyze && (
                    <button 
                        onClick={onReanalyze}
                        className="absolute top-4 right-4 p-2 bg-black/30 backdrop-blur-md rounded-full text-white hover:bg-black/50 transition-colors z-20 active:scale-90 duration-200"
                    >
                        <RefreshCw className="w-4 h-4" />
                    </button>
                )}

                <div className="absolute bottom-4 left-4 right-4 translate-y-2 opacity-0 animate-slide-up" style={{ animationDelay: '0.1s' }}>
                    <div className="inline-block px-2 py-0.5 bg-white/20 border border-white/30 rounded-md text-[10px] font-bold text-white mb-1 uppercase tracking-wide backdrop-blur-md">
                        Food Analysis
                    </div>
                    <h1 className="text-2xl font-bold text-white leading-tight drop-shadow-md">{food.dishName}</h1>
                </div>
            </div>

            {/* Main Metrics (Bento) */}
            <div className="grid grid-cols-2 gap-4">
                {/* Calories */}
                <div className="bg-white rounded-[24px] p-5 flex flex-col justify-between h-36 relative overflow-hidden shadow-premium hover:shadow-premium-hover transition-all duration-300">
                    <div className="absolute right-[-10px] top-[-10px] w-20 h-20 bg-orange-100 rounded-full blur-2xl animate-pulse-slow"></div>
                    <div className="flex items-center gap-1.5 text-ios-orange font-semibold text-xs relative z-10">
                        <Zap className="w-3.5 h-3.5" fill="currentColor" /> Энергия
                    </div>
                    <div className="relative z-10 mt-auto">
                        <span className="text-4xl font-black tracking-tighter text-slate-900 animate-pop inline-block">{food.calories}</span>
                        <span className="text-slate-500 font-bold text-xs ml-1">ккал</span>
                    </div>
                </div>

                {/* Macro Chart */}
                <div className="bg-white rounded-[24px] p-3 flex items-center justify-center h-36 relative shadow-premium hover:shadow-premium-hover transition-all duration-300">
                     <div className="absolute top-4 left-4 text-[10px] font-bold text-slate-400 uppercase tracking-wider">Баланс</div>
                     <div className={`h-24 w-24 mt-2 transition-all duration-700 transform ${mounted ? 'scale-100 opacity-100' : 'scale-75 opacity-0'}`}>
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie 
                                    data={chartData} 
                                    innerRadius={30} 
                                    outerRadius={42} 
                                    dataKey="value" 
                                    stroke="none" 
                                    paddingAngle={5} 
                                    cornerRadius={6}
                                    isAnimationActive={true}
                                >
                                    {chartData.map((e, i) => <Cell key={i} fill={COLORS[i]} />)}
                                </Pie>
                            </PieChart>
                        </ResponsiveContainer>
                     </div>
                </div>
            </div>

            {/* Detailed Macros */}
            <div className="bg-white rounded-[24px] p-6 space-y-5 shadow-premium">
                <h3 className="text-sm font-bold text-slate-900 mb-2">Макронутриенты</h3>
                
                {[
                    { 
                        l: 'Белки', 
                        v: food.macros.protein, 
                        c: 'bg-ios-green', 
                        t: 'text-ios-green', 
                        glow: 'shadow-[0_2px_12px_rgba(52,199,89,0.5)]',
                        d: 0 
                    },
                    { 
                        l: 'Жиры', 
                        v: food.macros.fat, 
                        c: 'bg-ios-orange', 
                        t: 'text-ios-orange', 
                        glow: 'shadow-[0_2px_12px_rgba(255,149,0,0.5)]',
                        d: 100 
                    },
                    { 
                        l: 'Углеводы', 
                        v: food.macros.carbs, 
                        c: 'bg-ios-blue', 
                        t: 'text-ios-blue', 
                        glow: 'shadow-[0_2px_12px_rgba(0,122,255,0.5)]',
                        d: 200 
                    }
                ].map((m, i) => (
                    <div key={i} className="flex items-center justify-between group">
                        <div className="flex items-center gap-3 w-20">
                            <div className={`w-2.5 h-2.5 rounded-full ${m.c} ${m.glow}`}></div>
                            <span className="text-sm font-semibold text-slate-600">{m.l}</span>
                        </div>
                        {/* Progress Bar Container */}
                        <div className="flex-1 h-3 bg-slate-50 rounded-full mx-4 relative">
                             <div 
                                className={`h-full ${m.c} ${m.glow} rounded-full transition-all duration-1000 ease-out absolute top-0 left-0`} 
                                style={{ 
                                    width: mounted ? `${Math.min(m.v, 100)}%` : '0%',
                                    transitionDelay: `${m.d}ms` 
                                }}
                             ></div>
                        </div>
                        <span className={`text-sm font-black w-10 text-right ${m.t}`}>{m.v}г</span>
                    </div>
                ))}
            </div>

            {/* Ingredients & Summary */}
            <div className="grid grid-cols-1 gap-4">
                <div className="bg-white rounded-[24px] p-6 shadow-premium">
                     <h3 className="text-sm font-bold text-slate-900 mb-3">Ингредиенты</h3>
                     <div className="flex flex-wrap gap-2">
                         {food.ingredients.map((ing, i) => (
                             <span 
                                key={i} 
                                className="px-3 py-1.5 bg-slate-50 rounded-xl text-xs text-slate-700 font-semibold animate-scale-in border border-slate-100"
                                style={{ animationDelay: `${i * 0.05}s` }}
                             >
                                 {ing}
                             </span>
                         ))}
                     </div>
                </div>
                
                <div className="bg-white rounded-[24px] p-6 shadow-premium">
                    <h3 className="text-sm font-bold text-slate-900 mb-2">Заключение AI</h3>
                    <p className="text-slate-600 text-sm leading-relaxed font-medium">{food.summary}</p>
                    
                    <div className="flex justify-end gap-3 mt-4 pt-4 border-t border-slate-50">
                        <button 
                            onClick={() => onFeedback('positive')} 
                            className={`p-2 rounded-full transition-all active:scale-90 duration-200 ${feedback === 'positive' ? 'text-ios-green bg-green-50 scale-110 shadow-sm' : 'text-slate-400 hover:bg-slate-50'}`}
                        >
                            <ThumbsUp className="w-5 h-5" />
                        </button>
                        <button 
                            onClick={() => onFeedback('negative')} 
                            className={`p-2 rounded-full transition-all active:scale-90 duration-200 ${feedback === 'negative' ? 'text-ios-red bg-red-50 scale-110 shadow-sm' : 'text-slate-400 hover:bg-slate-50'}`}
                        >
                            <ThumbsDown className="w-5 h-5" />
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
  }

  // --- BODY VIEW ---
  const body = data as BodyData;
  return (
      <div className="animate-slide-up space-y-5 pb-6">
           <div className="relative aspect-[16/10] w-full rounded-[24px] overflow-hidden bg-white shadow-floating group z-20">
                {imageSrc && <img src={imageSrc} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" alt="Scan" />}
                <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent"></div>
                
                {onReanalyze && (
                    <button 
                        onClick={onReanalyze}
                        className="absolute top-4 right-4 p-2 bg-black/30 backdrop-blur-md rounded-full text-white hover:bg-black/50 transition-colors z-20 active:scale-90 duration-200"
                    >
                        <RefreshCw className="w-4 h-4" />
                    </button>
                )}

                <div className="absolute bottom-4 left-4 right-4 translate-y-2 opacity-0 animate-slide-up" style={{ animationDelay: '0.1s' }}>
                    <div className="inline-block px-2 py-0.5 bg-ios-blue/20 border border-ios-blue/30 rounded-md text-[10px] font-bold text-ios-blue mb-1 uppercase tracking-wide backdrop-blur-md">
                        Body Scan
                    </div>
                    <h1 className="text-3xl font-bold text-white leading-tight tracking-tight drop-shadow-md">{body.bodyType}</h1>
                </div>
            </div>

            {/* Key Metrics */}
            <div className="grid grid-cols-2 gap-4">
                <div className="bg-white rounded-[24px] p-5 border-l-[3px] border-ios-blue shadow-premium transition-transform active:scale-[0.98]">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Жир (прим.)</span>
                    <div className="text-2xl font-black text-slate-900 mt-1">{body.estimatedBodyFat}</div>
                </div>
                <div className="bg-white rounded-[24px] p-5 border-l-[3px] border-ios-green shadow-premium transition-transform active:scale-[0.98]">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Мышцы</span>
                    <div className="text-2xl font-black text-slate-900 mt-1">{body.muscleMass}</div>
                </div>
            </div>

            {/* Recommendations */}
            <div className="bg-white rounded-[24px] p-6 shadow-premium">
                <div className="flex items-center gap-2 mb-4">
                    <Activity className="w-5 h-5 text-ios-orange animate-pulse" />
                    <h3 className="text-sm font-bold text-slate-900">План действий</h3>
                </div>
                <div className="space-y-4">
                    {body.recommendations.map((rec, i) => (
                        <div key={i} className="flex gap-3 items-start animate-slide-in-right" style={{ animationDelay: `${i * 0.1}s` }}>
                            <div className="w-6 h-6 rounded-full bg-slate-100 flex items-center justify-center text-[10px] font-bold text-slate-600 flex-shrink-0 mt-0.5 shadow-sm">
                                {i + 1}
                            </div>
                            <p className="text-sm text-slate-600 leading-relaxed font-medium">{rec}</p>
                        </div>
                    ))}
                </div>
            </div>

            <div className="bg-white rounded-[24px] p-6 shadow-premium animate-slide-up" style={{ animationDelay: '0.3s' }}>
                <div className="flex items-center gap-2 mb-2">
                    <Info className="w-4 h-4 text-ios-blue" />
                    <h3 className="text-sm font-bold text-slate-900">Вердикт</h3>
                </div>
                <p className="text-slate-600 text-sm leading-relaxed font-medium">{body.summary}</p>
            </div>
      </div>
  );
};