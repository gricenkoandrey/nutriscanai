import React, { useState, useEffect, useMemo } from 'react';
import { X, Scale, Calendar, TrendingUp, TrendingDown, Minus, Plus, History, Ruler, Sparkles, AlertCircle } from 'lucide-react';
import { WeightLog, BodyData } from '../types';
import { getWeightLogs, saveWeightLog, getUserHeight, saveUserHeight, getLatestBodyScan } from '../services/storage';

interface WeightModalProps {
  currentWeight: number;
  onSave: (newWeight: number) => void;
  onClose: () => void;
}

export const WeightModal: React.FC<WeightModalProps> = ({ currentWeight, onSave, onClose }) => {
  const [weight, setWeight] = useState(currentWeight);
  const [height, setHeight] = useState(175);
  const [logs, setLogs] = useState<WeightLog[]>([]);
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [lastBodyScan, setLastBodyScan] = useState<BodyData | null>(null);

  useEffect(() => {
    const l = getWeightLogs().sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    setLogs(l);
    setHeight(getUserHeight());
    setLastBodyScan(getLatestBodyScan());
  }, []);

  const adjustWeight = (amount: number) => {
    setWeight(prev => Math.max(1, parseFloat((prev + amount).toFixed(1))));
  };

  const handleSave = () => {
    saveUserHeight(height);
    saveWeightLog(weight, date);
    onSave(weight);
    onClose();
  };

  // --- SMART BMI LOGIC ---
  const bmiStats = useMemo(() => {
    const hM = height / 100;
    const bmiValue = parseFloat((weight / (hM * hM)).toFixed(1));
    
    let label = 'Норма';
    let color = 'text-slate-500';
    let bgColor = 'bg-slate-500';
    let isSmart = false; // True if Body Scan overrode the standard BMI

    // Standard BMI Logic
    if (bmiValue < 18.5) {
        label = 'Дефицит'; color = 'text-blue-500'; bgColor = 'bg-blue-500';
    } else if (bmiValue >= 18.5 && bmiValue < 25) {
        label = 'Норма'; color = 'text-emerald-500'; bgColor = 'bg-emerald-500';
    } else if (bmiValue >= 25 && bmiValue < 30) {
        label = 'Избыток'; color = 'text-orange-500'; bgColor = 'bg-orange-500';
    } else {
        label = 'Ожирение'; color = 'text-red-500'; bgColor = 'bg-red-500';
    }

    // AI BODY SCAN CORRECTION
    // If BMI says "Overweight" (>25) BUT AI Scan says "High Muscle Mass", we correct it.
    if (bmiValue >= 25 && lastBodyScan) {
        const muscleStr = lastBodyScan.muscleMass.toLowerCase();
        // Check keywords often returned by Gemini for athletic bodies
        if (muscleStr.includes('высокая') || muscleStr.includes('high') || muscleStr.includes('средняя') || muscleStr.includes('атлетич')) {
            label = 'Атлетичное'; 
            color = 'text-indigo-600'; 
            bgColor = 'bg-indigo-500';
            isSmart = true;
        }
    }

    return { value: bmiValue, label, color, bgColor, isSmart };
  }, [weight, height, lastBodyScan]);

  return (
    <div className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center bg-black/80 backdrop-blur-sm animate-fade-in">
      <div 
        className="bg-[#F2F2F7] w-full max-w-md h-[95vh] sm:h-auto sm:max-h-[85vh] sm:rounded-[32px] rounded-t-[32px] overflow-hidden shadow-2xl relative animate-slide-up flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-white px-6 py-4 flex items-center justify-between border-b border-slate-100 sticky top-0 z-10 flex-shrink-0">
            <h2 className="text-xl font-black text-slate-900">Мой вес</h2>
            <button 
                onClick={onClose}
                className="w-8 h-8 bg-slate-100 rounded-full flex items-center justify-center text-slate-400 hover:text-slate-900 transition-colors active:scale-90 duration-200"
            >
                <X className="w-5 h-5" />
            </button>
        </div>

        <div className="overflow-y-auto flex-1 pb-safe-bottom">
            {/* Main Input Area */}
            <div className="bg-white pb-6 pt-4 rounded-b-[32px] shadow-sm mb-4">
                
                {/* Weight Big Display */}
                <div className="flex justify-center items-baseline gap-1 mb-4">
                     <span className="text-7xl font-black text-slate-900 tracking-tighter">
                        {weight.toFixed(1)}
                     </span>
                     <span className="text-xl font-bold text-slate-400">кг</span>
                </div>

                {/* Date Picker */}
                <div className="flex justify-center mb-6">
                     <div className="bg-slate-50 rounded-full px-4 py-2 flex items-center gap-2 border border-slate-100">
                        <Calendar className="w-4 h-4 text-slate-400" />
                        <input 
                            type="date" 
                            value={date}
                            onChange={(e) => setDate(e.target.value)}
                            className="bg-transparent text-sm font-bold text-slate-700 outline-none"
                        />
                     </div>
                </div>

                {/* Weight Controls */}
                <div className="flex items-center justify-center gap-4 mb-8 px-4">
                    <button onClick={() => adjustWeight(-1)} className="w-12 h-12 rounded-2xl bg-slate-50 text-slate-900 font-bold border border-slate-100 active:scale-90 transition-transform duration-100">-1</button>
                    <button onClick={() => adjustWeight(-0.1)} className="w-14 h-14 rounded-2xl bg-slate-100 text-slate-900 font-bold active:scale-90 transition-transform duration-100 flex items-center justify-center">
                        <Minus className="w-6 h-6" />
                    </button>
                    
                    <button 
                        onClick={handleSave}
                        className="h-16 px-6 rounded-2xl bg-slate-900 text-white font-bold text-lg shadow-lg shadow-slate-900/30 active:scale-95 transition-transform duration-200 flex items-center gap-2"
                    >
                        Сохранить
                    </button>

                    <button onClick={() => adjustWeight(0.1)} className="w-14 h-14 rounded-2xl bg-slate-100 text-slate-900 font-bold active:scale-90 transition-transform duration-100 flex items-center justify-center">
                         <Plus className="w-6 h-6" />
                    </button>
                    <button onClick={() => adjustWeight(1)} className="w-12 h-12 rounded-2xl bg-slate-50 text-slate-900 font-bold border border-slate-100 active:scale-90 transition-transform duration-100">+1</button>
                </div>
                
                <div className="h-[1px] bg-slate-100 mx-6 mb-6"></div>

                {/* Height & BMI Section */}
                <div className="px-6 space-y-4">
                    {/* Height Slider */}
                    <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-full bg-slate-50 flex items-center justify-center text-slate-400">
                            <Ruler className="w-5 h-5" />
                        </div>
                        <div className="flex-1">
                            <div className="flex justify-between mb-2">
                                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Рост</span>
                                <span className="text-sm font-black text-slate-900">{height} см</span>
                            </div>
                            <input 
                                type="range" 
                                min="140" 
                                max="220" 
                                value={height} 
                                onChange={(e) => setHeight(parseInt(e.target.value))}
                                className="w-full h-1.5 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-slate-900"
                            />
                        </div>
                    </div>

                    {/* Smart BMI Display */}
                    <div className={`p-4 rounded-2xl border transition-all duration-500 ${bmiStats.isSmart ? 'bg-indigo-50 border-indigo-100' : 'bg-slate-50 border-slate-100'}`}>
                        <div className="flex justify-between items-center mb-1">
                            <div className="flex items-center gap-1.5">
                                {bmiStats.isSmart ? (
                                    <Sparkles className="w-4 h-4 text-indigo-500 animate-pulse" />
                                ) : (
                                    <Scale className="w-4 h-4 text-slate-400" />
                                )}
                                <span className={`text-xs font-bold uppercase tracking-wider ${bmiStats.isSmart ? 'text-indigo-500' : 'text-slate-400'}`}>
                                    {bmiStats.isSmart ? 'AI Коррекция' : 'Индекс Массы Тела'}
                                </span>
                            </div>
                            <span className="text-sm font-black text-slate-900">
                                {bmiStats.value}
                            </span>
                        </div>

                        <div className="flex items-center gap-2 mt-2">
                            <div className={`h-2 w-2 rounded-full ${bmiStats.bgColor}`}></div>
                            <span className={`text-sm font-bold ${bmiStats.color}`}>
                                {bmiStats.label}
                            </span>
                        </div>

                        {bmiStats.isSmart && (
                            <p className="text-[10px] text-indigo-400 font-medium mt-2 leading-tight">
                                Учтена мышечная масса из последнего анализа формы.
                            </p>
                        )}
                        
                        {!bmiStats.isSmart && bmiStats.value >= 25 && !lastBodyScan && (
                            <div className="mt-2 flex items-start gap-1.5 opacity-60">
                                <AlertCircle className="w-3 h-3 text-slate-400 mt-0.5" />
                                <p className="text-[10px] text-slate-400 leading-tight">
                                    Сделайте скан формы, чтобы проверить, не является ли "избыток" мышцами.
                                </p>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* History List */}
            <div className="px-5">
                <div className="flex items-center gap-2 mb-4 pl-1">
                    <History className="w-4 h-4 text-slate-400" />
                    <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider">История замеров</h3>
                </div>

                <div className="space-y-4 relative">
                    {/* Timeline Line */}
                    <div className="absolute left-[19px] top-4 bottom-4 w-0.5 bg-slate-200 z-0"></div>

                    {logs.map((log, index) => {
                        const prevLog = logs[index + 1];
                        const diff = prevLog ? (log.weight - prevLog.weight).toFixed(1) : null;
                        const isGain = diff && parseFloat(diff) > 0;
                        const isLoss = diff && parseFloat(diff) < 0;
                        
                        return (
                            <div key={log.date} className="relative z-10 flex items-center gap-4 animate-slide-in-right" style={{ animationDelay: `${index * 0.05}s` }}>
                                {/* Dot */}
                                <div className={`w-10 h-10 rounded-full border-4 border-[#F2F2F7] flex items-center justify-center flex-shrink-0 bg-white shadow-sm`}>
                                    {index === 0 ? (
                                        <div className="w-3 h-3 bg-slate-900 rounded-full"></div>
                                    ) : (
                                        <div className="w-2 h-2 bg-slate-300 rounded-full"></div>
                                    )}
                                </div>

                                {/* Card */}
                                <div className="flex-1 bg-white p-4 rounded-2xl shadow-sm border border-slate-100 flex justify-between items-center">
                                    <div>
                                        <div className="text-xs font-bold text-slate-400 uppercase mb-0.5">
                                            {new Date(log.date).toLocaleDateString('ru-RU', { day: 'numeric', month: 'long' })}
                                        </div>
                                        <div className="text-base font-black text-slate-900">
                                            {log.weight} кг
                                        </div>
                                    </div>

                                    {diff && (
                                        <div className={`px-2.5 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1 ${
                                            isLoss ? 'bg-emerald-50 text-emerald-600' : isGain ? 'bg-orange-50 text-orange-600' : 'bg-slate-50 text-slate-400'
                                        }`}>
                                            {isLoss ? <TrendingDown className="w-3 h-3" /> : isGain ? <TrendingUp className="w-3 h-3" /> : <Minus className="w-3 h-3" />}
                                            {parseFloat(diff) > 0 ? '+' : ''}{diff}
                                        </div>
                                    )}
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
      </div>
    </div>
  );
};