import React, { useState, useMemo } from 'react';
import { HistoryItem, FoodData } from '../types';
import { Trophy, Flame, Dumbbell, Share2, Crown, Medal, User } from 'lucide-react';

interface LeaderboardViewProps {
  items: HistoryItem[];
  onClose: () => void;
}

type BattleMode = 'PROTEIN' | 'CALORIES';

interface Competitor {
  id: string;
  name: string;
  score: number;
  isUser: boolean;
  avatarColor: string;
}

export const LeaderboardView: React.FC<LeaderboardViewProps> = ({ items, onClose }) => {
  const [battleMode, setBattleMode] = useState<BattleMode>('PROTEIN');

  // 1. Calculate User Stats for Today
  const userStats = useMemo(() => {
    const today = new Date();
    const todayItems = items.filter(item => {
        const d = new Date(item.timestamp);
        return d.getDate() === today.getDate() && 
               d.getMonth() === today.getMonth() && 
               d.getFullYear() === today.getFullYear() &&
               item.mode === 'FOOD';
    });

    const protein = todayItems.reduce((acc, curr) => acc + (curr.data as FoodData).macros.protein, 0);
    const calories = todayItems.reduce((acc, curr) => acc + (curr.data as FoodData).calories, 0);

    return { protein, calories };
  }, [items]);

  // 2. Generate Mock Rivals (Deterministic based on date/mode to look consistent)
  const rankingData = useMemo(() => {
    const rivals = [
        { id: 'r1', name: 'Машина', pBase: 180, cBase: 2800, color: 'bg-red-500' },
        { id: 'r2', name: 'Фито-Няшка', pBase: 110, cBase: 1600, color: 'bg-pink-500' },
        { id: 'r3', name: 'Офисный Самурай', pBase: 70, cBase: 2100, color: 'bg-blue-500' },
        { id: 'r4', name: 'Веган-Халк', pBase: 140, cBase: 2400, color: 'bg-green-500' },
    ];

    // Add User
    const userScore = battleMode === 'PROTEIN' ? userStats.protein : userStats.calories;
    
    const list: Competitor[] = rivals.map(r => ({
        id: r.id,
        name: r.name,
        // Add random variance so it changes slightly every reload/day
        score: battleMode === 'PROTEIN' 
            ? Math.round(r.pBase * (0.9 + Math.random() * 0.2)) 
            : Math.round(r.cBase * (0.9 + Math.random() * 0.2)),
        isUser: false,
        avatarColor: r.color
    }));

    list.push({
        id: 'user',
        name: 'ВЫ',
        score: Math.round(userScore),
        isUser: true,
        avatarColor: 'bg-emerald-500'
    });

    // Sort descending
    return list.sort((a, b) => b.score - a.score);

  }, [battleMode, userStats]);

  const userRank = rankingData.findIndex(x => x.isUser) + 1;

  const handleShare = () => {
      const text = `🏆 Битва Еды в NutriScan!\nМой результат сегодня: ${battleMode === 'PROTEIN' ? userStats.protein + 'г белка' : userStats.calories + ' ккал'}.\nЯ занимаю ${userRank}-е место! Попробуй обогнать.`;
      if (navigator.share) {
          navigator.share({ title: 'NutriScan Battle', text: text });
      } else {
          alert('Результат скопирован: ' + text);
      }
  };

  return (
    <div className="animate-slide-up pb-20">
      
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
            <h2 className="text-3xl font-extrabold text-slate-900 flex items-center gap-2">
                Битва Еды <span className="text-2xl">⚔️</span>
            </h2>
            <p className="text-slate-500 font-medium text-sm">Соревнуйся и побеждай</p>
        </div>
        <div className="bg-amber-100 p-3 rounded-2xl">
            <Trophy className="w-6 h-6 text-amber-500" />
        </div>
      </div>

      {/* Mode Switcher */}
      <div className="flex bg-white p-1.5 rounded-2xl shadow-sm border border-slate-200 mb-8">
        <button
            onClick={() => setBattleMode('PROTEIN')}
            className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-bold transition-all ${
            battleMode === 'PROTEIN' 
                ? 'bg-slate-900 text-white shadow-md' 
                : 'text-slate-500 hover:text-slate-800'
            }`}
        >
            <Dumbbell className="w-4 h-4" />
            <span>Король Белка</span>
        </button>
        <button
            onClick={() => setBattleMode('CALORIES')}
            className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-bold transition-all ${
            battleMode === 'CALORIES' 
                ? 'bg-slate-900 text-white shadow-md' 
                : 'text-slate-500 hover:text-slate-800'
            }`}
        >
            <Flame className="w-4 h-4" />
            <span>Сытый Дракон</span>
        </button>
      </div>

      {/* Podium (Top 3) */}
      <div className="flex justify-center items-end gap-4 mb-10 px-4">
        {/* 2nd Place */}
        {rankingData[1] && (
            <div className="flex flex-col items-center w-1/3">
                <div className="relative mb-2">
                    <div className={`w-12 h-12 rounded-full flex items-center justify-center text-white font-bold shadow-lg ${rankingData[1].avatarColor} ${rankingData[1].isUser ? 'ring-4 ring-emerald-300' : ''}`}>
                         {rankingData[1].name[0]}
                    </div>
                    <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 bg-slate-200 text-slate-600 text-[10px] font-bold px-2 py-0.5 rounded-full">#2</div>
                </div>
                <div className="h-24 w-full bg-slate-200 rounded-t-2xl flex items-end justify-center pb-2 shadow-inner opacity-80">
                    <span className="text-xs font-bold text-slate-500">{rankingData[1].score}</span>
                </div>
                <span className="text-xs font-bold mt-2 text-center truncate w-full">{rankingData[1].name}</span>
            </div>
        )}

        {/* 1st Place */}
        {rankingData[0] && (
            <div className="flex flex-col items-center w-1/3 z-10">
                 <div className="relative mb-2">
                     <Crown className="absolute -top-6 left-1/2 -translate-x-1/2 w-8 h-8 text-amber-400 fill-amber-300 animate-bounce" />
                    <div className={`w-16 h-16 rounded-full flex items-center justify-center text-white text-xl font-bold shadow-xl ${rankingData[0].avatarColor} ${rankingData[0].isUser ? 'ring-4 ring-emerald-300' : 'ring-4 ring-amber-200'}`}>
                         {rankingData[0].name[0]}
                    </div>
                    <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 bg-amber-400 text-white text-[10px] font-bold px-2 py-0.5 rounded-full shadow-sm">#1</div>
                </div>
                <div className="h-32 w-full bg-gradient-to-b from-amber-300 to-amber-100 rounded-t-2xl flex items-end justify-center pb-3 shadow-lg">
                    <span className="text-sm font-black text-amber-800">{rankingData[0].score}</span>
                </div>
                <span className="text-sm font-bold mt-2 text-center truncate w-full text-amber-600">{rankingData[0].name}</span>
            </div>
        )}

        {/* 3rd Place */}
        {rankingData[2] && (
             <div className="flex flex-col items-center w-1/3">
                <div className="relative mb-2">
                    <div className={`w-12 h-12 rounded-full flex items-center justify-center text-white font-bold shadow-lg ${rankingData[2].avatarColor} ${rankingData[2].isUser ? 'ring-4 ring-emerald-300' : ''}`}>
                         {rankingData[2].name[0]}
                    </div>
                    <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 bg-orange-200 text-orange-700 text-[10px] font-bold px-2 py-0.5 rounded-full">#3</div>
                </div>
                <div className="h-20 w-full bg-orange-100 rounded-t-2xl flex items-end justify-center pb-2 shadow-inner opacity-80">
                    <span className="text-xs font-bold text-slate-500">{rankingData[2].score}</span>
                </div>
                 <span className="text-xs font-bold mt-2 text-center truncate w-full">{rankingData[2].name}</span>
            </div>
        )}
      </div>

      {/* Remaining List */}
      <div className="bg-white rounded-3xl p-2 shadow-lg shadow-slate-200/50 border border-slate-100">
        {rankingData.slice(3).map((competitor, index) => (
            <div key={competitor.id} className={`flex items-center p-3 mb-1 rounded-2xl ${competitor.isUser ? 'bg-emerald-50 border border-emerald-100' : 'hover:bg-slate-50'}`}>
                <div className="w-8 text-center font-bold text-slate-400 text-sm">
                    {index + 4}
                </div>
                <div className={`w-10 h-10 rounded-full flex items-center justify-center text-white text-xs font-bold shadow-sm mr-3 ${competitor.avatarColor}`}>
                     {competitor.name[0]}
                </div>
                <div className="flex-1">
                    <div className="font-bold text-slate-900 text-sm">{competitor.name}</div>
                    {competitor.isUser && <div className="text-[10px] font-bold text-emerald-600">Это вы!</div>}
                </div>
                <div className="font-bold text-slate-700">
                    {competitor.score}
                </div>
            </div>
        ))}
      </div>

      {/* Sticky User Stat if not in top list or just share button */}
      <div className="fixed bottom-24 left-0 right-0 px-6 pointer-events-none">
          <button 
            onClick={handleShare}
            className="w-full bg-slate-900 text-white font-bold py-4 rounded-2xl shadow-xl shadow-slate-900/30 flex items-center justify-center gap-2 pointer-events-auto active:scale-95 transition-transform"
          >
              <Share2 className="w-5 h-5" />
              <span>Поделиться результатом</span>
          </button>
      </div>

    </div>
  );
};