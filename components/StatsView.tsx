import React, { useMemo, useState, useEffect, useRef } from 'react';
import { HistoryItem, FoodData, WeightLog, UserGoal } from '../types';
import { AreaChart, Area, ResponsiveContainer, Tooltip, XAxis } from 'recharts';
import { getWeightLogs, getUserGoal, saveUserGoal, getUserHeight } from '../services/storage';
import { ChevronRight, ChevronLeft, Droplet, Wheat, Target, Zap, Plus, UtensilsCrossed, CalendarX, Scale, Calendar as CalendarIcon, XCircle, FileText, Download } from 'lucide-react';

interface StatsViewProps {
  items: HistoryItem[];
  onClose: () => void;
  onClear: () => void;
  onOpenWeightModal: () => void;
  currentWeight: number;
  updateTrigger?: number;
}

const GOAL_CONFIG = {
    LOSE: { label: 'Сброс', factor: 24, color: 'text-emerald-600', bg: 'bg-emerald-500', soft: 'bg-emerald-50', border: 'border-emerald-200', stroke: '#10b981' },
    MAINTAIN: { label: 'Баланс', factor: 30, color: 'text-blue-600', bg: 'bg-blue-500', soft: 'bg-blue-50', border: 'border-blue-200', stroke: '#3b82f6' },
    GAIN: { label: 'Набор', factor: 38, color: 'text-orange-600', bg: 'bg-orange-500', soft: 'bg-orange-50', border: 'border-orange-200', stroke: '#f97316' }
};

export const StatsView: React.FC<StatsViewProps> = ({ items, onOpenWeightModal, currentWeight, updateTrigger }) => {
  const [weightLogs, setWeightLogs] = useState<WeightLog[]>([]);
  const [goal, setGoal] = useState<UserGoal>('MAINTAIN');
  const [selectedDate, setSelectedDate] = useState(new Date());
  
  // Track range for the list. Default to 365 days back.
  const [daysBackRange, setDaysBackRange] = useState(365); 
  
  const scrollRef = useRef<HTMLDivElement>(null);
  const buttonsRef = useRef<Map<string, HTMLButtonElement>>(new Map());

  // Generate calendar days
  const calendarDays = useMemo(() => {
      const days = [];
      const today = new Date();
      const diffTime = Math.abs(today.getTime() - selectedDate.getTime());
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)); 
      const effectiveRange = Math.max(daysBackRange, diffDays + 7);

      for (let i = effectiveRange; i >= 0; i--) {
          const d = new Date();
          d.setDate(d.getDate() - i);
          days.push(d);
      }
      return days;
  }, [daysBackRange, selectedDate]);

  // Load data
  useEffect(() => {
    const w = getWeightLogs().sort((a,b) => new Date(a.date).getTime() - new Date(b.date).getTime());
    setWeightLogs(w);
    setGoal(getUserGoal());
  }, [currentWeight, updateTrigger]); 

  // Auto-scroll to selected date whenever it changes
  useEffect(() => {
    const key = selectedDate.toDateString();
    setTimeout(() => {
        const btn = buttonsRef.current.get(key);
        if (btn) {
            btn.scrollIntoView({ 
                behavior: 'smooth', 
                block: 'nearest', 
                inline: 'center' 
            });
        }
    }, 100);
  }, [selectedDate, calendarDays.length]);

  // Helpers
  const isSameDay = (d1: Date, d2: Date) => d1.toDateString() === d2.toDateString();
  
  const hasFoodData = (date: Date) => {
      return items.some(i => i.mode === 'FOOD' && isSameDay(new Date(i.timestamp), date));
  };

  const hasWeightData = (date: Date) => {
      return weightLogs.some(l => isSameDay(new Date(l.date), date));
  };

  const shiftDate = (days: number) => {
      const newDate = new Date(selectedDate);
      newDate.setDate(selectedDate.getDate() + days);
      const today = new Date();
      if (newDate.setHours(0,0,0,0) > today.setHours(0,0,0,0)) return;
      setSelectedDate(newDate);
  };

  const handleManualDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      if (!e.target.value) return;
      const newDate = new Date(e.target.value);
      const today = new Date();
      if (newDate > today) {
          alert("Нельзя выбрать дату из будущего");
          return;
      }
      setSelectedDate(newDate);
  };

  const ui = GOAL_CONFIG[goal];
  const chartData = weightLogs.map(l => ({
      date: new Date(l.date).toLocaleDateString('ru-RU', {day: '2-digit', month: '2-digit'}),
      fullDate: new Date(l.date),
      weight: l.weight
  }));

  // Daily Stats Logic
  const dailyStats = useMemo(() => {
      const dayItems = items.filter(i => {
          return i.mode === 'FOOD' && isSameDay(new Date(i.timestamp), selectedDate);
      });
      
      return dayItems.reduce((acc, curr) => {
          const f = curr.data as FoodData;
          return { 
              cals: acc.cals + f.calories, 
              p: acc.p + f.macros.protein, 
              f: acc.f + f.macros.fat, 
              c: acc.c + f.macros.carbs 
          };
      }, { cals: 0, p: 0, f: 0, c: 0 });
  }, [items, selectedDate]);

  const targetCals = Math.round(currentWeight * ui.factor);
  const displayWeight = weightLogs.length > 0 ? currentWeight : null;
  const hasDataForDay = dailyStats.cals > 0;

  const weightLogForDay = weightLogs.find(l => isSameDay(new Date(l.date), selectedDate));
  const displayWeightForDay = weightLogForDay ? weightLogForDay.weight : null;

  const dateInputValue = selectedDate.toISOString().split('T')[0];
  const maxDateValue = new Date().toISOString().split('T')[0];

  // --- REPORT GENERATION LOGIC ---
  const reportData = useMemo(() => {
    const today = new Date();
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(today.getDate() - 30);

    // 1. Logs for range
    const relevantWeight = weightLogs.filter(l => new Date(l.date) >= thirtyDaysAgo);
    
    // 2. Group food items by day for the table
    const dailyMap = new Map<string, { cals: number, protein: number }>();
    items.forEach(item => {
        if (item.mode !== 'FOOD') return;
        const d = new Date(item.timestamp);
        if (d < thirtyDaysAgo) return;
        
        const key = d.toISOString().split('T')[0];
        const prev = dailyMap.get(key) || { cals: 0, protein: 0 };
        const f = item.data as FoodData;
        dailyMap.set(key, { 
            cals: prev.cals + f.calories,
            protein: prev.protein + f.macros.protein 
        });
    });

    // 3. Stats
    const startW = relevantWeight.length > 0 ? relevantWeight[0].weight : currentWeight;
    const endW = relevantWeight.length > 0 ? relevantWeight[relevantWeight.length - 1].weight : currentWeight;
    const diff = endW - startW;

    let totalCals = 0;
    let daysWithFood = 0;
    dailyMap.forEach(v => {
        if(v.cals > 0) {
            totalCals += v.cals;
            daysWithFood++;
        }
    });
    const avgCals = daysWithFood > 0 ? Math.round(totalCals / daysWithFood) : 0;

    // 4. Create merged Table Rows (last 30 days)
    const rows = [];
    for (let i = 0; i < 30; i++) {
        const d = new Date();
        d.setDate(today.getDate() - i);
        const key = d.toISOString().split('T')[0];
        const wLog = weightLogs.find(l => l.date === key);
        const fLog = dailyMap.get(key);

        if (wLog || fLog) {
            rows.push({
                date: d.toLocaleDateString('ru-RU'),
                weight: wLog ? wLog.weight : '-',
                cals: fLog ? Math.round(fLog.cals) : '-',
                prot: fLog ? Math.round(fLog.protein) : '-'
            });
        }
    }

    return {
        startDate: thirtyDaysAgo.toLocaleDateString('ru-RU'),
        endDate: today.toLocaleDateString('ru-RU'),
        startW, endW, diff, avgCals,
        rows,
        userHeight: getUserHeight(),
        userGoal: goal
    };
  }, [weightLogs, items, currentWeight, goal]);

  const handlePrintReport = () => {
    window.print();
  };

  return (
    <>
    {/* PRINTABLE REPORT COMPONENT (Hidden in UI, Visible in Print) */}
    <div id="printable-report" className="hidden print:block font-sans text-black bg-white p-8">
        <div className="flex justify-between items-start mb-8 border-b-2 border-black pb-4">
            <div>
                <h1 className="text-3xl font-bold uppercase tracking-tight mb-1">NutriScan AI</h1>
                <p className="text-sm text-gray-500 font-medium">Персональный отчет о динамике</p>
            </div>
            <div className="text-right">
                <p className="text-sm font-bold">Дата отчета:</p>
                <p className="text-lg">{new Date().toLocaleDateString('ru-RU')}</p>
            </div>
        </div>

        {/* Patient Info */}
        <div className="grid grid-cols-2 gap-8 mb-8">
            <div>
                <h3 className="text-xs font-bold uppercase text-gray-500 mb-1">Период</h3>
                <p className="text-lg font-bold">{reportData.startDate} — {reportData.endDate}</p>
            </div>
            <div>
                <h3 className="text-xs font-bold uppercase text-gray-500 mb-1">Цель пациента</h3>
                <p className="text-lg font-bold">
                    {GOAL_CONFIG[reportData.userGoal].label} (Рост: {reportData.userHeight} см)
                </p>
            </div>
        </div>

        {/* Summary Grid */}
        <div className="grid grid-cols-4 gap-4 mb-8">
            <div className="border border-gray-200 p-4 rounded-xl">
                <p className="text-xs text-gray-500 font-bold uppercase">Вес (Начало)</p>
                <p className="text-2xl font-black">{reportData.startW} кг</p>
            </div>
            <div className="border border-gray-200 p-4 rounded-xl">
                <p className="text-xs text-gray-500 font-bold uppercase">Вес (Сейчас)</p>
                <p className="text-2xl font-black">{reportData.endW} кг</p>
            </div>
            <div className={`border border-gray-200 p-4 rounded-xl ${reportData.diff < 0 ? 'bg-emerald-50' : 'bg-orange-50'}`}>
                <p className="text-xs text-gray-500 font-bold uppercase">Динамика</p>
                <p className="text-2xl font-black">
                    {reportData.diff > 0 ? '+' : ''}{reportData.diff.toFixed(1)} кг
                </p>
            </div>
            <div className="border border-gray-200 p-4 rounded-xl">
                <p className="text-xs text-gray-500 font-bold uppercase">Сред. Ккал</p>
                <p className="text-2xl font-black">{reportData.avgCals || '-'}</p>
            </div>
        </div>

        {/* Data Table */}
        <h3 className="text-lg font-bold mb-4">Детализация (Последние 30 дней)</h3>
        <table className="w-full text-left text-sm border-collapse">
            <thead>
                <tr className="border-b-2 border-black">
                    <th className="py-2 font-bold uppercase text-xs">Дата</th>
                    <th className="py-2 font-bold uppercase text-xs">Вес (кг)</th>
                    <th className="py-2 font-bold uppercase text-xs">Калории</th>
                    <th className="py-2 font-bold uppercase text-xs">Белок (г)</th>
                </tr>
            </thead>
            <tbody>
                {reportData.rows.map((row, i) => (
                    <tr key={i} className="border-b border-gray-100">
                        <td className="py-3 font-medium">{row.date}</td>
                        <td className="py-3 font-bold">{row.weight}</td>
                        <td className="py-3">{row.cals}</td>
                        <td className="py-3">{row.prot}</td>
                    </tr>
                ))}
            </tbody>
        </table>

        <div className="mt-12 pt-4 border-t border-gray-200 text-center text-xs text-gray-400">
            Сгенерировано приложением NutriScan AI • Не является медицинским диагнозом
        </div>
    </div>

    {/* MAIN UI (Hidden when printing) */}
    <div className="print:hidden animate-fade-in space-y-6 pb-24 pt-2">
        
        {/* Horizontal Calendar Strip with Arrows */}
        <div className="bg-white py-4 shadow-sm border-b border-slate-50 -mx-5 sticky top-0 z-20">
             <div className="flex items-center justify-between px-4 mb-4">
                 <button 
                    onClick={() => shiftDate(-1)}
                    className="w-10 h-10 flex items-center justify-center rounded-full bg-slate-50 text-slate-400 hover:text-slate-900 hover:bg-slate-100 transition-all active:scale-90"
                 >
                     <ChevronLeft className="w-5 h-5" />
                 </button>
                 
                 <div className="flex flex-col items-center relative group cursor-pointer">
                     <input 
                        type="date" 
                        value={dateInputValue}
                        max={maxDateValue}
                        onChange={handleManualDateChange}
                        className="absolute inset-0 w-full h-full opacity-0 z-20 cursor-pointer"
                     />
                     <div className="flex items-center gap-1 mb-0.5">
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                            {selectedDate.getFullYear()}
                        </span>
                        <CalendarIcon className="w-3 h-3 text-slate-300 group-hover:text-emerald-500 transition-colors" />
                     </div>
                     <h2 className="text-lg font-black text-slate-900 capitalize leading-none animate-fade-in group-hover:text-emerald-600 transition-colors flex items-center gap-2" key={selectedDate.toString()}>
                         {selectedDate.toLocaleDateString('ru-RU', { day: 'numeric', month: 'long' })}
                     </h2>
                 </div>

                 <button 
                    onClick={() => shiftDate(1)}
                    disabled={isSameDay(selectedDate, new Date())}
                    className={`w-10 h-10 flex items-center justify-center rounded-full transition-all active:scale-90 ${
                        isSameDay(selectedDate, new Date()) 
                        ? 'opacity-20 bg-slate-50 cursor-not-allowed' 
                        : 'bg-slate-50 text-slate-400 hover:text-slate-900 hover:bg-slate-100'
                    }`}
                 >
                     <ChevronRight className="w-5 h-5" />
                 </button>
             </div>
             
             <div ref={scrollRef} className="flex overflow-x-auto gap-3 px-5 pb-2 no-scrollbar scroll-smooth">
                 {calendarDays.map((date, i) => {
                     const isSelected = isSameDay(date, selectedDate);
                     const isToday = isSameDay(date, new Date());
                     const hasF = hasFoodData(date);
                     const hasW = hasWeightData(date);
                     const isFuture = date > new Date();
                     const isMissed = !isToday && !isFuture && !hasF && !hasW;

                     return (
                         <button
                            key={i}
                            ref={(el) => { if (el) buttonsRef.current.set(date.toDateString(), el); else buttonsRef.current.delete(date.toDateString()); }}
                            onClick={() => setSelectedDate(date)}
                            className={`flex flex-col items-center justify-center min-w-[56px] h-[72px] rounded-2xl transition-all duration-300 relative flex-shrink-0 ${isSelected ? 'bg-slate-900 text-white shadow-lg shadow-slate-900/30 scale-105 z-10' : 'bg-slate-50 text-slate-400 border border-slate-100 hover:bg-slate-50'}`}
                         >
                             <span className={`text-[10px] font-bold uppercase tracking-wider mb-0.5 ${isSelected ? 'opacity-60' : isMissed ? 'text-slate-300' : 'opacity-60'}`}>{date.toLocaleDateString('ru-RU', { weekday: 'short' })}</span>
                             <span className={`text-xl font-black ${isSelected ? 'text-white' : isMissed ? 'text-slate-300' : 'text-slate-900'}`}>{date.getDate()}</span>
                             <div className="flex gap-1 absolute bottom-2">
                                 {hasF && <div className={`w-1.5 h-1.5 rounded-full ${isSelected ? 'bg-emerald-400' : 'bg-emerald-500'}`}></div>}
                                 {hasW && <div className={`w-1.5 h-1.5 rounded-full ${isSelected ? 'bg-blue-400' : 'bg-blue-500'}`}></div>}
                                 {isMissed && !isSelected && <div className="w-1 h-1 rounded-full bg-slate-200 mt-1"></div>}
                             </div>
                             {isToday && !isSelected && <div className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-white"></div>}
                         </button>
                     );
                 })}
             </div>
        </div>

        {/* Goal & Report Button Row */}
        <div className="flex gap-2 mx-1">
            {/* Goal Selector */}
            <div className="flex-1 bg-white rounded-[28px] p-4 shadow-sm border border-slate-100">
                <div className="flex items-center justify-between px-2 mb-3">
                    <h3 className="text-sm font-bold text-slate-900">Цель</h3>
                    <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg ${ui.soft}`}>
                        <Target className={`w-3.5 h-3.5 ${ui.color}`} />
                        <span className={`text-xs font-bold ${ui.color}`}>{targetCals} ккал</span>
                    </div>
                </div>
                <div className="flex gap-2">
                    {(['LOSE', 'MAINTAIN', 'GAIN'] as UserGoal[]).map((g) => {
                        const conf = GOAL_CONFIG[g];
                        const isActive = goal === g;
                        return (
                            <button
                                key={g}
                                onClick={() => { setGoal(g); saveUserGoal(g); }}
                                className={`flex-1 py-2.5 rounded-xl text-[10px] sm:text-xs font-bold uppercase tracking-wide transition-all ${isActive ? `bg-slate-900 text-white shadow-md` : 'bg-slate-50 text-slate-400'}`}
                            >
                                {conf.label}
                            </button>
                        );
                    })}
                </div>
            </div>

            {/* PDF Report Button */}
            <button 
                onClick={handlePrintReport}
                className="w-20 bg-white rounded-[28px] shadow-sm border border-slate-100 flex flex-col items-center justify-center gap-1 text-slate-400 hover:text-slate-900 hover:bg-slate-50 transition-colors active:scale-95"
            >
                <Download className="w-6 h-6" />
                <span className="text-[10px] font-bold">Скачать PDF</span>
            </button>
        </div>

        {/* Global Weight Card (Always Visible) */}
        <div className="space-y-6 px-1">
            <div className="bg-white rounded-[32px] p-6 shadow-premium border border-slate-50 relative overflow-hidden">
                <div className="flex justify-between items-start mb-6">
                    <div>
                        <div className="flex items-center gap-2 mb-1">
                            <Scale className="w-4 h-4 text-slate-400" />
                            <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider">Динамика Веса</h3>
                        </div>
                        <div className="flex items-baseline gap-2">
                             <div className="text-3xl font-black text-slate-900 tracking-tight">
                                {displayWeight !== null ? displayWeight : '--'} 
                                <span className="text-lg font-bold text-slate-400 ml-1">кг</span>
                            </div>
                            {displayWeightForDay && (
                                <span className="text-xs font-bold text-blue-500 bg-blue-50 px-2 py-0.5 rounded-md">
                                    {selectedDate.toLocaleDateString('ru-RU', {day: '2-digit', month: '2-digit'})}
                                </span>
                            )}
                        </div>
                    </div>
                    <button onClick={onOpenWeightModal} className="p-3 bg-slate-900 text-white rounded-xl shadow-lg shadow-slate-900/20 active:scale-95 transition-transform">
                        <Plus className="w-5 h-5" />
                    </button>
                </div>
                
                <div className="h-40 w-full -ml-2">
                    {chartData.length > 1 ? (
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={chartData}>
                                <defs>
                                    <linearGradient id="colorW" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor={ui.stroke} stopOpacity={0.2}/>
                                        <stop offset="95%" stopColor={ui.stroke} stopOpacity={0}/>
                                    </linearGradient>
                                </defs>
                                <Tooltip 
                                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }}
                                    labelStyle={{ fontWeight: 'bold', color: '#94a3b8', fontSize: '12px', marginBottom: '4px' }}
                                />
                                <Area type="monotone" dataKey="weight" stroke={ui.stroke} strokeWidth={3} fill="url(#colorW)" />
                            </AreaChart>
                        </ResponsiveContainer>
                    ) : (
                        <div className="h-full flex items-center justify-center text-xs font-bold text-slate-300 bg-slate-50/50 rounded-xl mx-2 border border-dashed border-slate-200">
                            График появится после 2-х замеров
                        </div>
                    )}
                </div>
            </div>

            {/* Daily Nutrition Stats */}
            <div key={selectedDate.toISOString()} className="animate-slide-up space-y-6">
                {hasDataForDay ? (
                    <>
                        <div className="bg-slate-900 text-white rounded-[32px] p-8 shadow-premium relative overflow-hidden">
                            <div className="absolute top-0 right-0 w-40 h-40 bg-white/10 rounded-full blur-3xl -mr-10 -mt-10"></div>
                            <div className="relative z-10 flex flex-col items-center text-center">
                                <div className="mb-2 p-2 bg-white/10 rounded-full backdrop-blur-sm">
                                    <Zap className="w-6 h-6 text-yellow-400 fill-yellow-400" />
                                </div>
                                <div className="text-5xl font-black tracking-tighter mb-1">
                                    {Math.round(dailyStats.cals)}
                                </div>
                                <div className="text-sm font-bold text-white/40 uppercase tracking-widest">ккал за день</div>
                            </div>
                        </div>

                        <div className="grid grid-cols-3 gap-3">
                            {[
                                { label: 'Белки', val: dailyStats.p, color: 'bg-emerald-500', icon: Target },
                                { label: 'Жиры', val: dailyStats.f, color: 'bg-orange-500', icon: Droplet },
                                { label: 'Угли', val: dailyStats.c, color: 'bg-blue-500', icon: Wheat },
                            ].map((m) => (
                                <div key={m.label} className="bg-white p-4 rounded-[24px] shadow-sm border border-slate-50 flex flex-col items-center">
                                    <div className={`w-2 h-2 rounded-full ${m.color} mb-2`}></div>
                                    <span className="text-xl font-black text-slate-900">{Math.round(m.val)}</span>
                                    <span className="text-[10px] font-bold text-slate-400 uppercase">{m.label}</span>
                                </div>
                            ))}
                        </div>
                    </>
                ) : (
                    <div className="bg-white rounded-[32px] p-8 text-center border-2 border-dashed border-slate-100 flex flex-col items-center animate-scale-in">
                        <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mb-4">
                            <UtensilsCrossed className="w-8 h-8 text-slate-300" />
                        </div>
                        <h3 className="text-lg font-bold text-slate-900 mb-1">Рацион не отслежен</h3>
                        <p className="text-slate-400 text-sm mb-0">В этот день вы не сканировали еду.</p>
                        {isSameDay(selectedDate, new Date()) && (
                            <div className="mt-4 px-4 py-2 bg-emerald-50 text-emerald-600 rounded-xl text-xs font-bold">
                                Добавьте прием пищи на главном экране
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    </div>
    </>
  );
};