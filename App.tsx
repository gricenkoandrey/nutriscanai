import React, { useState, useEffect, useMemo, useRef } from 'react';
import { ImageUploader } from './components/ImageUploader';
import { ImageCropper } from './components/ImageCropper';
import { AnalysisResult } from './components/AnalysisResult';
import { LoadingState } from './components/LoadingState';
import { HistoryView } from './components/HistoryView';
import { StatsView } from './components/StatsView';
import { ApiKeyModal } from './components/ApiKeyModal';
import { ModeSelector } from './components/ModeSelector';
import { Onboarding } from './components/Onboarding';
import { SplashScreen } from './components/SplashScreen';
import { WeightModal } from './components/WeightModal';
import { analyzeImage, fileToGenerativePart } from './services/gemini';
import { saveHistoryItem, getHistoryItems, clearHistory, getApiKey, saveApiKey, removeApiKey, updateHistoryFeedback, getLatestWeight, getUserGoal } from './services/storage';
import { AppState, AnalysisResultData, HistoryItem, AnalysisMode, FoodData, BodyData, UserGoal } from './types';
import { Camera, CalendarDays, BarChart3, Settings, User, ChevronLeft, ChevronRight, ScanLine, Lightbulb, Flame, X, Scale, Target, Dumbbell, Edit2 } from 'lucide-react';

// Enhanced content for Read More functionality
const DAILY_TIPS = [
    { 
        title: "Вода — это жизнь", 
        text: "Стакан воды за 20 минут до еды улучшает пищеварение и контроль аппетита.",
        details: "Вода запускает метаболизм и подготавливает желудок к приему пищи. Часто мы путаем жажду с голодом, поэтому стакан воды поможет съесть меньше лишнего. Старайтесь пить теплую воду — она лучше усваивается организмом."
    },
    { 
        title: "Белок на завтрак", 
        text: "Белковый завтрак снижает тягу к сладкому в течение всего дня.",
        details: "Исследования показывают, что употребление яиц, творога или рыбы утром помогает контролировать уровень инсулина. Это предотвращает резкие скачки сахара, из-за которых нам хочется перекусывать вредными снеками."
    },
    { 
        title: "Правило тарелки", 
        text: "Половину тарелки должны занимать овощи, четверть — белки, четверть — углеводы.",
        details: "Это самый простой способ сбалансировать рацион без подсчета калорий. Овощи (клетчатка) дают сытость, белок строит мышцы, а сложные углеводы дают энергию. Избегайте 'голых' углеводов (только макароны) без овощей."
    },
    { 
        title: "Сон и вес", 
        text: "Недостаток сна повышает уровень гормона голода. Спите 7-8 часов.",
        details: "Когда вы не высыпаетесь, уровень лептина (гормона сытости) падает, а грелина (гормона голода) растет. Мозг начинает требовать быстрой энергии — сахара и жиров. Качественный сон — это бесплатный жиросжигатель."
    },
    { 
        title: "Скрытый сахар", 
        text: "Внимательно читайте этикетки соусов и йогуртов — там часто много сахара.",
        details: "Даже в 'фитнес' батончиках и обезжиренных йогуртах может быть до 3-4 ложек сахара. Производители добавляют его для вкуса, когда убирают жир. Всегда смотрите на углеводы в составе."
    }
];

// Goal Multipliers
const GOAL_FACTORS = {
    LOSE: 24,     // Deficit
    MAINTAIN: 30, // Maintenance
    GAIN: 38      // Surplus
};

const GOAL_LABELS: Record<UserGoal, string> = {
    LOSE: 'Сброс',
    MAINTAIN: 'Баланс',
    GAIN: 'Набор'
};

export const App: React.FC = () => {
  const [appState, setAppState] = useState<AppState>(AppState.SPLASH);
  const [activeTab, setActiveTab] = useState<'HOME' | 'HISTORY' | 'STATS'>('HOME');
  const [mode, setMode] = useState<AnalysisMode>('FOOD');
  
  const [data, setData] = useState<AnalysisResultData | null>(null);
  const [imageSrc, setImageSrc] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [historyItems, setHistoryItems] = useState<HistoryItem[]>([]);
  const [userApiKey, setUserApiKey] = useState<string | null>(null);
  
  // User Physics Data for Dynamic Calc
  const [currentWeight, setCurrentWeight] = useState<number>(75);
  const [userGoal, setUserGoalState] = useState<UserGoal>('MAINTAIN');
  const [showWeightModal, setShowWeightModal] = useState(false);
  
  // New: Force update trigger for StatsView
  const [weightUpdateTrigger, setWeightUpdateTrigger] = useState(0);

  const [currentId, setCurrentId] = useState<string | null>(null);
  const [currentFeedback, setCurrentFeedback] = useState<'positive' | 'negative' | undefined>(undefined);
  
  // Random tip logic
  const [dailyTip, setDailyTip] = useState(DAILY_TIPS[0]);
  const [showTipModal, setShowTipModal] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const storedKey = getApiKey();
    if (storedKey) setUserApiKey(storedKey);
    setHistoryItems(getHistoryItems());
    setCurrentWeight(getLatestWeight());
    setUserGoalState(getUserGoal());
    setDailyTip(DAILY_TIPS[Math.floor(Math.random() * DAILY_TIPS.length)]);
    setMounted(true);

    if (appState === AppState.SPLASH) {
        const timer = setTimeout(() => setAppState(AppState.ONBOARDING), 2000);
        return () => clearTimeout(timer);
    }
  }, [appState]);

  // Refresh stats when coming back to home/stats in case user changed weight
  useEffect(() => {
      if (activeTab === 'HOME' || activeTab === 'STATS') {
          setCurrentWeight(getLatestWeight());
          setUserGoalState(getUserGoal());
      }
  }, [activeTab]);

  // Dynamic Target Calculation
  const targetCalories = useMemo(() => {
      return Math.round(currentWeight * GOAL_FACTORS[userGoal]);
  }, [currentWeight, userGoal]);

  const targetProtein = useMemo(() => {
      // Simple protein calc: ~1.8g per kg for general active person, adj by goal
      let factor = 1.6;
      if (userGoal === 'LOSE') factor = 2.0; // Higher protein when cutting
      if (userGoal === 'GAIN') factor = 1.8;
      return Math.round(currentWeight * factor);
  }, [currentWeight, userGoal]);

  // Calculate Today's Mini Stats for the Widget
  const todayStats = useMemo(() => {
      const today = new Date();
      const items = historyItems.filter(item => {
          const d = new Date(item.timestamp);
          return item.mode === 'FOOD' && 
                 d.getDate() === today.getDate() && 
                 d.getMonth() === today.getMonth() &&
                 d.getFullYear() === today.getFullYear();
      });
      
      const cals = items.reduce((acc, curr) => acc + (curr.data as FoodData).calories, 0);
      const protein = items.reduce((acc, curr) => acc + (curr.data as FoodData).macros.protein, 0);
      return { cals, protein };
  }, [historyItems]);

  const statsPercentages = useMemo(() => {
      const calPct = Math.min(100, (todayStats.cals / targetCalories) * 100);
      const proPct = Math.min(100, (todayStats.protein / targetProtein) * 100);
      return { calPct, proPct };
  }, [todayStats, targetCalories, targetProtein]);

  const handleApiKeySave = (key: string, remember: boolean) => {
    if (remember) saveApiKey(key);
    setUserApiKey(key);
    setAppState(AppState.IDLE);
    setError(null);
  };

  const handleImageSelect = async (file: File) => {
    const activeKey = userApiKey || process.env.API_KEY;
    if (!activeKey) { setAppState(AppState.AUTH); return; }

    try {
      setImageSrc(URL.createObjectURL(file));
      setAppState(AppState.CROP);
    } catch (e) {
      setImageSrc(URL.createObjectURL(file));
      setAppState(AppState.CROP);
    }
  };

  const handleCropComplete = async (croppedBlob: Blob) => {
    const activeKey = userApiKey || process.env.API_KEY;
    if (!activeKey) { setAppState(AppState.AUTH); return; }

    try {
      setAppState(AppState.ANALYZING);
      setError(null);

      const objectUrl = URL.createObjectURL(croppedBlob);
      setImageSrc(objectUrl);
      const thumbnailPromise = createThumbnail(croppedBlob);
      const file = new File([croppedBlob], "cropped.jpg", { type: "image/jpeg" });
      const base64Data = await fileToGenerativePart(file);

      const result = await analyzeImage(base64Data, "image/jpeg", mode, activeKey);
      const thumbnail = await thumbnailPromise;
      
      const newItem: HistoryItem = {
          id: crypto.randomUUID(),
          timestamp: Date.now(),
          mode: mode,
          data: result,
          imagePreview: thumbnail
      };

      saveHistoryItem(newItem);
      setData(result);
      setCurrentId(newItem.id);
      setCurrentFeedback(undefined);
      setAppState(AppState.RESULT);
    } catch (err: any) {
      console.error(err);
      let msg = 'Не удалось проанализировать изображение.';
      if (err.message === "NOT_FOOD_DETECTED") msg = 'На фото не найдена еда. Переключите режим?';
      else if (err.message === "NOT_BODY_DETECTED") msg = 'На фото не найден человек. Переключите режим?';
      setError(msg);
      setAppState(AppState.ERROR);
    }
  };

  const handleReanalyze = async () => {
    if (!imageSrc) return;
    const activeKey = userApiKey || process.env.API_KEY;
    if (!activeKey) { setAppState(AppState.AUTH); return; }

    try {
      setAppState(AppState.ANALYZING);
      setError(null);

      const response = await fetch(imageSrc);
      const blob = await response.blob();
      const file = new File([blob], "reanalyze.jpg", { type: "image/jpeg" });
      const base64Data = await fileToGenerativePart(file);
      const thumbnailPromise = createThumbnail(blob);

      const result = await analyzeImage(base64Data, "image/jpeg", mode, activeKey);
      const thumbnail = await thumbnailPromise;
      
      const newItem: HistoryItem = {
          id: crypto.randomUUID(),
          timestamp: Date.now(),
          mode: mode,
          data: result,
          imagePreview: thumbnail
      };

      saveHistoryItem(newItem);
      setData(result);
      setCurrentId(newItem.id);
      setCurrentFeedback(undefined);
      setAppState(AppState.RESULT);

    } catch (err: any) {
      console.error("Re-analysis failed:", err);
      let msg = 'Не удалось проанализировать изображение.';
      if (err.message === "NOT_FOOD_DETECTED") msg = 'На фото не найдена еда. Переключите режим?';
      else if (err.message === "NOT_BODY_DETECTED") msg = 'На фото не найден человек. Переключите режим?';
      else if (err.message === "INVALID_API_KEY") msg = 'Неверный API ключ. Проверьте настройки.';
      setError(msg);
      setAppState(AppState.ERROR);
    }
  };

  const createThumbnail = (blob: Blob): Promise<string> => {
    return new Promise((resolve) => {
        const img = new Image(); img.src = URL.createObjectURL(blob);
        img.onload = () => {
            const canvas = document.createElement('canvas');
            const ctx = canvas.getContext('2d');
            const scale = 150 / Math.max(img.width, img.height);
            canvas.width = img.width * scale; canvas.height = img.height * scale;
            ctx?.drawImage(img, 0, 0, canvas.width, canvas.height);
            resolve(canvas.toDataURL('image/jpeg', 0.6));
        };
        img.onerror = () => resolve("");
    });
  };

  const handleTabChange = (tab: 'HOME' | 'HISTORY' | 'STATS') => {
      setHistoryItems(getHistoryItems());
      // Refresh user data
      setCurrentWeight(getLatestWeight());
      setUserGoalState(getUserGoal());
      
      setActiveTab(tab);
      if (tab === 'HOME' && (appState === AppState.HISTORY || appState === AppState.STATS)) {
          setAppState(AppState.IDLE);
      }
  };

  const handleHistorySelect = (item: HistoryItem) => {
    setData(item.data); setImageSrc(item.imagePreview || null); 
    setCurrentId(item.id); setCurrentFeedback(item.feedback);
    setAppState(AppState.RESULT); setActiveTab('HOME');
  };

  const lastHistoryItem = useMemo(() => historyItems.length > 0 ? historyItems[0] : null, [historyItems]);
  const lastFoodItem = useMemo(() => historyItems.find(i => i.mode === 'FOOD'), [historyItems]);
  const lastBodyItem = useMemo(() => historyItems.find(i => i.mode === 'BODY'), [historyItems]);

  // --- RENDER ---
  if (appState === AppState.SPLASH) return <SplashScreen />;
  if (appState === AppState.ONBOARDING) return <Onboarding onComplete={() => setAppState(AppState.IDLE)} />;
  if (appState === AppState.AUTH) return <ApiKeyModal onSave={handleApiKeySave} onClose={() => setAppState(AppState.IDLE)} />;
  
  const isHome = activeTab === 'HOME';
  const isCropping = appState === AppState.CROP;

  return (
    <div className="fixed inset-0 w-full h-full bg-gray-50 text-slate-900 overflow-hidden font-sans">
      
      {/* Global Ambient Blobs */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none z-0">
          <div className="absolute -top-[50%] -left-[30%] w-[140%] h-[100%] bg-emerald-100/40 rounded-full blur-[120px]"></div>
          <div className="absolute -top-[50%] -right-[30%] w-[140%] h-[100%] bg-blue-100/40 rounded-full blur-[120px]"></div>
          <div className="absolute -bottom-[40%] -right-[20%] w-[120%] h-[100%] bg-amber-50/50 rounded-full blur-[120px]"></div>
      </div>

      {/* Header */}
      {!isCropping && (
          <header className="absolute top-0 inset-x-0 z-30 pt-safe-top bg-white transition-all duration-300">
             <div className="flex items-center justify-between px-5 h-16 relative z-10">
                {appState === AppState.RESULT && isHome ? (
                    <button onClick={() => setAppState(AppState.IDLE)} className="flex items-center gap-1 text-slate-800 -ml-2 hover:opacity-70 active:scale-95 transition-all duration-200">
                        <div className="p-1.5 rounded-full bg-slate-50 border border-slate-100">
                            <ChevronLeft className="w-5 h-5" />
                        </div>
                        <span className="font-bold text-sm">Назад</span>
                    </button>
                ) : (
                    <div className="flex items-center gap-2">
                        <div className="w-8 h-8 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-xl flex items-center justify-center text-white shadow-emerald-200 shadow-md">
                            <ScanLine size={16} strokeWidth={2.5} />
                        </div>
                        <h1 className="text-lg font-black tracking-tight text-slate-900">
                            NutriScan AI
                        </h1>
                    </div>
                )}
                
                {activeTab === 'HOME' && appState === AppState.IDLE && (
                     <button 
                        onClick={() => {
                            if (userApiKey) {
                                if (confirm("Сбросить текущий API ключ и ввести новый?")) {
                                    removeApiKey();
                                    setUserApiKey(null);
                                    setAppState(AppState.AUTH);
                                }
                            } else {
                                setAppState(AppState.AUTH);
                            }
                        }} 
                        className="w-10 h-10 rounded-full bg-slate-50 flex items-center justify-center text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition-all active:scale-90 duration-200 shadow-sm border border-slate-100"
                        aria-label="Settings"
                     >
                        {userApiKey ? <User className="w-5 h-5 text-emerald-600" /> : <Settings className="w-5 h-5" />}
                     </button>
                )}
             </div>
             <div className="absolute -bottom-6 inset-x-0 h-6 bg-gradient-to-b from-white to-transparent pointer-events-none z-0"></div>
          </header>
      )}

      {/* Main Content */}
      <main className="absolute inset-0 overflow-y-auto overflow-x-hidden scroll-smooth z-10">
         <div className="min-h-full px-5 pt-24 pb-32 max-w-lg mx-auto flex flex-col">
            {activeTab === 'HOME' && (
                <>
                {appState === AppState.IDLE && (
                    <div className="flex flex-col h-full animate-fade-in">
                        <div className="mb-6 mt-2 relative z-10">
                            <h2 className="text-3xl font-black text-slate-900 mb-2 leading-none tracking-tight">
                                {mode === 'FOOD' ? 'Что сегодня в меню?' : 'Твоя лучшая форма'}
                            </h2>
                            <p className="text-slate-500 font-medium text-base leading-relaxed">
                                {mode === 'FOOD' ? 'Раскроем состав за секунду 🥗' : 'Загрузи фото для анализа тела 💪'}
                            </p>
                        </div>
                        
                        <ModeSelector mode={mode} onChange={setMode} />
                        
                        <div className="flex-1 flex flex-col justify-start gap-5 relative">
                             {/* DYNAMIC PROGRESS CARD (ONLY IN FOOD MODE) */}
                             {mode === 'FOOD' && (
                                <div className="relative animate-slide-up group w-full">
                                    <div className="relative overflow-hidden rounded-[28px] bg-white p-6 shadow-premium border border-slate-100/80 relative z-10">
                                         <div className="absolute top-0 right-0 w-32 h-32 bg-orange-50 rounded-bl-full -z-10 opacity-60"></div>
                                         <div className="flex justify-between items-start mb-5">
                                             <div>
                                                 <div className="flex items-center gap-2 mb-1">
                                                     <Flame className="w-4 h-4 text-orange-500 fill-orange-500" />
                                                     <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Сегодня • {GOAL_LABELS[userGoal]}</p>
                                                 </div>
                                                 <div className="flex items-baseline gap-2">
                                                     <span className="text-5xl font-black text-slate-900 tracking-tighter leading-none">{todayStats.cals}</span>
                                                     <span className="text-base font-bold text-slate-400 tracking-tight self-end mb-1">/ {targetCalories} ккал</span>
                                                 </div>
                                             </div>
                                             <div className="relative w-14 h-14 flex-shrink-0">
                                                  <svg viewBox="0 0 36 36" className="w-full h-full rotate-[-90deg]">
                                                      <path d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="#ecfdf5" strokeWidth="4" />
                                                      <path d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="#10b981" strokeWidth="4" strokeDasharray={`${statsPercentages.proPct}, 100`} className="transition-all duration-1000 ease-out" />
                                                  </svg>
                                                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                                                      <span className="text-[11px] font-black text-emerald-700 leading-none">{Math.round(todayStats.protein)}</span>
                                                      <span className="text-[8px] font-bold text-emerald-400">PRO</span>
                                                  </div>
                                             </div>
                                         </div>
                                         <div className="space-y-1.5">
                                             <div className="flex justify-between text-[10px] font-bold text-slate-400 uppercase tracking-wide">
                                                 <span>Прогресс</span>
                                                 <span className={statsPercentages.calPct >= 100 ? 'text-emerald-500' : 'text-slate-400'}>
                                                     {Math.round(statsPercentages.calPct)}%
                                                 </span>
                                             </div>
                                             <div className="h-3 w-full bg-slate-100 rounded-full overflow-hidden shadow-inner relative">
                                                 <div className="h-full bg-gradient-to-r from-orange-400 via-amber-500 to-orange-500 rounded-full relative transition-all duration-1000 ease-out" style={{ width: mounted ? `${statsPercentages.calPct}%` : '0%' }}>
                                                     <div className="absolute inset-0 bg-gradient-to-b from-white/30 to-transparent"></div>
                                                 </div>
                                             </div>
                                         </div>
                                    </div>
                                </div>
                             )}

                             <ImageUploader onImageSelect={handleImageSelect} />

                             {/* BODY MODE: Weight Widget */}
                             {mode === 'BODY' && (
                                <div 
                                    className="group cursor-pointer animate-slide-up active:scale-[0.98] transition-transform duration-200"
                                    onClick={() => setShowWeightModal(true)}
                                >
                                     <div className="bg-white/60 backdrop-blur-md border border-white/60 p-4 rounded-[24px] flex items-center gap-4 shadow-sm hover:bg-white hover:shadow-md transition-all relative overflow-hidden">
                                        <div className="absolute top-2 right-2 flex items-center gap-1 opacity-60 group-hover:opacity-100 transition-opacity">
                                            <span className="text-[9px] font-bold text-blue-400 uppercase tracking-wide">Нажми чтобы обновить</span>
                                            <div className="w-5 h-5 rounded-full bg-blue-50 flex items-center justify-center">
                                                <Edit2 className="w-3 h-3 text-blue-500" />
                                            </div>
                                        </div>
                                        <div className="w-12 h-12 rounded-xl bg-blue-50 flex items-center justify-center flex-shrink-0 shadow-sm border border-blue-100">
                                            <Scale className="w-6 h-6 text-blue-500" strokeWidth={2.5} />
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-center gap-1.5 mb-0.5">
                                                <div className="w-1.5 h-1.5 rounded-full bg-blue-500"></div>
                                                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Текущий вес</span>
                                            </div>
                                            <h4 className="font-black text-slate-900 text-xl truncate tracking-tight">
                                                {currentWeight} <span className="text-sm font-bold text-slate-400">кг</span>
                                            </h4>
                                        </div>
                                        <div className="px-3 py-1.5 rounded-lg bg-slate-50 text-xs font-bold text-slate-500 border border-slate-100 mt-2">
                                            Изм.
                                        </div>
                                     </div>
                                </div>
                             )}

                             {/* BODY SEPARATOR */}
                             {mode === 'BODY' && lastBodyItem && (
                                <div className="flex items-center gap-3 animate-fade-in mt-3 mb-1 px-2">
                                    <div className="h-[1px] flex-1 bg-slate-200"></div>
                                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest bg-white/50 px-2 py-0.5 rounded-full backdrop-blur-sm">Предыдущий анализ</span>
                                    <div className="h-[1px] flex-1 bg-slate-200"></div>
                                </div>
                             )}

                             {/* DYNAMIC BOTTOM WIDGET: Last Scan (Food or Body) or Daily Tip (Food only fallback) */}
                             {/* For BODY, we only show this if lastBodyItem exists */}
                             {(mode === 'FOOD' || (mode === 'BODY' && lastBodyItem)) && (
                                <div 
                                    className="group cursor-pointer animate-slide-up active:scale-[0.98] transition-transform duration-200"
                                    style={{ animationDelay: mode === 'BODY' ? '0.1s' : '0s' }}
                                    onClick={() => {
                                        if (mode === 'FOOD' && lastFoodItem) {
                                            handleHistorySelect(lastFoodItem);
                                        } else if (mode === 'BODY' && lastBodyItem) {
                                            handleHistorySelect(lastBodyItem);
                                        } else if (mode === 'FOOD') {
                                            setShowTipModal(true);
                                        }
                                    }}
                                >
                                    <div className="bg-white/60 backdrop-blur-md border border-white/60 p-4 rounded-[24px] flex items-center gap-4 shadow-sm hover:bg-white hover:shadow-md transition-all">
                                        
                                        {mode === 'FOOD' ? (
                                            // FOOD MODE: Show Last Scan OR Tip if empty
                                            lastFoodItem ? (
                                                <>
                                                    <div className="w-12 h-12 rounded-xl bg-slate-100 flex-shrink-0 overflow-hidden shadow-inner border border-slate-200">
                                                        {lastFoodItem.imagePreview ? (
                                                            <img src={lastFoodItem.imagePreview} className="w-full h-full object-cover" />
                                                        ) : (
                                                            <div className="w-full h-full flex items-center justify-center"><ScanLine className="w-5 h-5 text-slate-400" /></div>
                                                        )}
                                                    </div>
                                                    <div className="flex-1 min-w-0">
                                                        <div className="flex items-center gap-1.5 mb-0.5">
                                                            <div className="w-1.5 h-1.5 rounded-full bg-emerald-500"></div>
                                                            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Последнее</span>
                                                        </div>
                                                        <h4 className="font-bold text-slate-900 text-sm truncate">
                                                            {(lastFoodItem.data as FoodData).dishName}
                                                        </h4>
                                                    </div>
                                                    <ChevronRight className="w-5 h-5 text-slate-300" />
                                                </>
                                            ) : (
                                                <>
                                                    <div className="w-12 h-12 rounded-full bg-amber-100 flex items-center justify-center flex-shrink-0 text-amber-600 shadow-sm border border-amber-200/50">
                                                        <Lightbulb className="w-6 h-6" strokeWidth={2.5} />
                                                    </div>
                                                    <div className="flex-1 min-w-0">
                                                        <h4 className="font-bold text-slate-900 text-sm leading-tight mb-0.5">{dailyTip.title}</h4>
                                                        <p className="text-xs text-slate-500 font-medium truncate opacity-90">{dailyTip.text}</p>
                                                    </div>
                                                    <div className="w-8 h-8 rounded-full bg-white flex items-center justify-center shadow-sm">
                                                        <ChevronRight className="w-4 h-4 text-slate-400" />
                                                    </div>
                                                </>
                                            )
                                        ) : (
                                            // BODY MODE: Show Last Scan (we checked lastBodyItem exists in condition above)
                                            <>
                                                <div className="w-12 h-12 rounded-xl bg-slate-100 flex-shrink-0 overflow-hidden shadow-inner border border-slate-200">
                                                    {lastBodyItem!.imagePreview ? (
                                                        <img src={lastBodyItem!.imagePreview} className="w-full h-full object-cover" />
                                                    ) : (
                                                        <div className="w-full h-full flex items-center justify-center"><Dumbbell className="w-5 h-5 text-slate-400" /></div>
                                                    )}
                                                </div>
                                                <div className="flex-1 min-w-0">
                                                    <div className="flex items-center gap-1.5 mb-0.5">
                                                        <div className="w-1.5 h-1.5 rounded-full bg-blue-500"></div>
                                                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Форма</span>
                                                    </div>
                                                    <h4 className="font-bold text-slate-900 text-sm truncate">
                                                        {(lastBodyItem!.data as BodyData).bodyType}
                                                    </h4>
                                                </div>
                                                <ChevronRight className="w-5 h-5 text-slate-300" />
                                            </>
                                        )}
                                    </div>
                                </div>
                             )}
                        </div>
                    </div>
                )}

                {(appState === AppState.DETECTING_MODE || appState === AppState.ANALYZING) && (
                    <div className="flex-1 flex flex-col justify-center relative z-10">
                        <LoadingState mode={mode} customText={appState === AppState.DETECTING_MODE ? "Обработка..." : "Анализ..."} />
                    </div>
                )}
                
                {appState === AppState.ERROR && (
                    <div className="flex-1 flex flex-col items-center justify-center text-center px-4 animate-scale-in relative z-10">
                        <div className="w-20 h-20 bg-red-50 rounded-full flex items-center justify-center mb-6 border border-red-100 shadow-xl shadow-red-100">
                            <span className="text-4xl">⚠️</span>
                        </div>
                        <h3 className="text-2xl font-bold mb-3 text-slate-900">Упс, ошибка!</h3>
                        <p className="text-slate-500 mb-10 text-base leading-relaxed max-w-xs mx-auto">{error}</p>
                        <button onClick={() => setAppState(AppState.IDLE)} className="w-full bg-slate-900 text-white py-4 rounded-2xl font-bold text-base shadow-lg shadow-slate-900/20 active:scale-95 transition-transform duration-200">
                            Попробовать снова
                        </button>
                    </div>
                )}

                {appState === AppState.RESULT && data && (
                    <AnalysisResult 
                        data={data} 
                        imageSrc={imageSrc} 
                        onReset={() => setAppState(AppState.IDLE)} 
                        onReanalyze={handleReanalyze}
                        feedback={currentFeedback}
                        onFeedback={(f) => { if(currentId) { updateHistoryFeedback(currentId, f); setCurrentFeedback(f); }}}
                    />
                )}
                </>
            )}

            {activeTab === 'HISTORY' && (
                <HistoryView 
                    items={historyItems} 
                    onSelect={handleHistorySelect} 
                    onClear={() => { 
                        // Confirmation Logic
                        if(confirm("Вы точно хотите удалить всю историю? Это действие нельзя отменить.")) { 
                            clearHistory(); 
                            setHistoryItems([]); 
                        } 
                    }}
                    onClose={() => handleTabChange('HOME')}
                />
            )}

            {activeTab === 'STATS' && (
                <StatsView 
                    items={historyItems} 
                    onClose={() => {}} 
                    onClear={() => {}} 
                    onOpenWeightModal={() => setShowWeightModal(true)}
                    currentWeight={currentWeight}
                    updateTrigger={weightUpdateTrigger}
                />
            )}
         </div>
      </main>

      {/* Full Screen Modals Layer - OUTSIDE Main to cover everything */}
      {appState === AppState.CROP && imageSrc && (
        <div className="fixed inset-0 z-[200] bg-black animate-scale-in">
            <ImageCropper 
                imageSrc={imageSrc} 
                onCropComplete={handleCropComplete} 
                onCancel={() => { setImageSrc(null); setAppState(AppState.IDLE); }} 
            />
        </div>
      )}

      {/* Weight Input Modal */}
      {showWeightModal && (
          <WeightModal 
            currentWeight={currentWeight}
            onSave={(w) => { setCurrentWeight(w); setWeightUpdateTrigger(prev => prev + 1); }}
            onClose={() => setShowWeightModal(false)}
          />
      )}

      {/* Tip Modal */}
      {showTipModal && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-5 bg-black/60 backdrop-blur-md animate-fade-in" onClick={() => setShowTipModal(false)}>
              <div 
                className="bg-white w-full max-w-sm rounded-[32px] overflow-hidden shadow-2xl relative animate-pop"
                onClick={(e) => e.stopPropagation()}
              >
                  <div className="h-24 bg-gradient-to-br from-amber-100 to-orange-50 relative overflow-hidden">
                       <div className="absolute -top-6 -right-6 w-32 h-32 bg-amber-200 rounded-full blur-2xl opacity-60"></div>
                       <button 
                            onClick={() => setShowTipModal(false)}
                            className="absolute top-4 right-4 p-2 bg-white/50 backdrop-blur-sm rounded-full text-slate-500 hover:text-slate-900 transition-colors active:scale-90 transition-transform duration-200"
                       >
                           <X className="w-5 h-5" />
                       </button>
                  </div>

                  <div className="px-8 pb-10 -mt-10 relative z-10">
                       <div className="w-20 h-20 bg-white rounded-3xl shadow-lg flex items-center justify-center mb-6 border border-slate-50">
                           <Lightbulb className="w-10 h-10 text-amber-500 drop-shadow-md" strokeWidth={2} />
                       </div>

                       <h2 className="text-2xl font-black text-slate-900 mb-4 leading-tight">
                           {dailyTip.title}
                       </h2>

                       <div className="space-y-4">
                           <p className="text-lg text-slate-800 font-bold leading-relaxed">
                               {dailyTip.text}
                           </p>
                           <div className="h-[1px] w-full bg-slate-100"></div>
                           <p className="text-base text-slate-600 leading-relaxed font-medium">
                               {dailyTip.details}
                           </p>
                       </div>

                       <button 
                            onClick={() => setShowTipModal(false)}
                            className="mt-8 w-full py-4 bg-slate-900 text-white rounded-2xl font-bold shadow-lg shadow-slate-900/20 active:scale-95 transition-transform duration-200"
                       >
                           Понятно
                       </button>
                  </div>
              </div>
          </div>
      )}

      {/* Tab Bar - Hidden when cropping */}
      {!isCropping && (
          <nav className="absolute bottom-0 inset-x-0 h-[84px] bg-white pb-safe-bottom z-40 transition-all duration-500">
              <div className="absolute -top-6 inset-x-0 h-6 bg-gradient-to-t from-white to-transparent pointer-events-none"></div>
              
              <div className="flex justify-around items-center h-full max-w-lg mx-auto px-6 pb-2 relative z-10">
                  {[
                    { id: 'HOME', icon: Camera, label: 'Скан' },
                    { id: 'HISTORY', icon: CalendarDays, label: 'История' },
                    { id: 'STATS', icon: BarChart3, label: 'Отчет' },
                  ].map((item) => {
                      const isActive = activeTab === item.id;
                      const activeColorClass = item.id === 'HOME' ? 'text-emerald-600' : (item.id === 'HISTORY' ? 'text-blue-600' : 'text-orange-600');
                      const activeBgClass = item.id === 'HOME' ? 'bg-emerald-50' : (item.id === 'HISTORY' ? 'bg-blue-50' : 'bg-orange-50');

                      return (
                        <button 
                            key={item.id}
                            onClick={() => handleTabChange(item.id as any)}
                            className="group flex flex-1 flex-col items-center justify-center gap-1.5 h-full pt-2 active:scale-[0.85] transition-transform duration-200"
                        >
                            <div className={`
                                relative flex items-center justify-center w-12 h-8 rounded-full transition-all duration-300 ease-out
                                ${isActive ? `${activeBgClass} scale-110 -translate-y-1 shadow-sm` : 'bg-transparent hover:bg-slate-50'}
                            `}>
                                <item.icon 
                                    className={`w-6 h-6 transition-colors duration-300
                                    ${isActive ? activeColorClass : 'text-slate-400 group-hover:text-slate-600'}`} 
                                    strokeWidth={isActive ? 2.5 : 2}
                                />
                            </div>
                            <span className={`
                                text-[10px] font-bold transition-all duration-300
                                ${isActive ? 'text-slate-900 translate-y-[-2px]' : 'text-slate-400'}
                            `}>
                                {item.label}
                            </span>
                        </button>
                      );
                  })}
              </div>
          </nav>
      )}
    </div>
  );
};