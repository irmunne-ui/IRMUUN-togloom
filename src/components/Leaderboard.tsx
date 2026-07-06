import React, { useState } from 'react';
import { LeaderboardEntry } from '../types';
import { Award, Zap, Percent, Target, Globe, User } from 'lucide-react';

interface LeaderboardProps {
  entries: LeaderboardEntry[];
  theme: 'light' | 'dark';
  currentPlayerName?: string;
}

export default function Leaderboard({ entries, theme, currentPlayerName }: LeaderboardProps) {
  const isDark = theme === 'dark';
  const [filterMode, setFilterMode] = useState<'global' | 'my'>('global');

  const filteredEntries = filterMode === 'my' && currentPlayerName
    ? entries.filter(e => e.name.toLowerCase() === currentPlayerName.toLowerCase())
    : entries;

  return (
    <div
      id="leaderboard-section"
      className={`rounded-3xl border p-6 transition-all ${
        isDark ? 'bg-zinc-900/50 border-zinc-800 shadow-[0_0_20px_rgba(0,0,0,0.15)]' : 'bg-white border-zinc-200 shadow-sm'
      }`}
    >
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div className="flex items-center space-x-3">
          <div className={`p-2.5 rounded-xl ${isDark ? 'bg-red-500/10 text-red-500 shadow-[0_0_15px_rgba(239,68,68,0.2)]' : 'bg-red-500/5 text-red-600'}`}>
            <Award className="w-5 h-5" />
          </div>
          <div>
            <h3 className={`font-display font-bold uppercase tracking-widest text-sm ${isDark ? 'text-zinc-100' : 'text-zinc-800'}`}>
              ШИЛДЭГ ТОГЛОГЧИД (Leaderboard)
            </h3>
            <p className={`text-xs ${isDark ? 'text-zinc-500' : 'text-zinc-400'}`}>
              {filterMode === 'my' ? 'Миний гаргасан амжилтуудын жагсаалт' : 'Бүх тоглолтын шилдэг амжилтуудын жагсаалт'}
            </p>
          </div>
        </div>

        {/* Filter Toggle */}
        {currentPlayerName && (
          <div className="flex bg-zinc-100 dark:bg-zinc-950 p-1 rounded-xl border border-zinc-200 dark:border-zinc-800 self-start sm:self-center">
            <button
              onClick={() => setFilterMode('global')}
              className={`px-4 py-1.5 rounded-lg text-xs font-bold font-mono transition-all cursor-pointer flex items-center space-x-1 ${
                filterMode === 'global'
                  ? 'bg-red-700 text-white shadow-sm'
                  : 'text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300'
              }`}
            >
              <Globe className="w-3.5 h-3.5" />
              <span>БҮХ ТОГЛОГЧИД</span>
            </button>
            <button
              onClick={() => setFilterMode('my')}
              className={`px-4 py-1.5 rounded-lg text-xs font-bold font-mono transition-all cursor-pointer flex items-center space-x-1 ${
                filterMode === 'my'
                  ? 'bg-red-700 text-white shadow-sm'
                  : 'text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300'
              }`}
            >
              <User className="w-3.5 h-3.5" />
              <span>МИНИЙ ОНООНУУД ({entries.filter(e => e.name.toLowerCase() === currentPlayerName.toLowerCase()).length})</span>
            </button>
          </div>
        )}
      </div>

      {filteredEntries.length === 0 ? (
        <div className="text-center py-12 border border-dashed rounded-2xl border-zinc-200 dark:border-zinc-800">
          <p className={`text-sm ${isDark ? 'text-zinc-500' : 'text-zinc-400'}`}>
            {filterMode === 'my' 
              ? 'Та одоогоор ямар нэгэн амжилт гаргаагүй байна. Ганцаарчилсан тоглолт дуусгаж амжилтаа хараарай!' 
              : 'Одоогоор амжилт бүртгэгдээгүй байна. Эхнийх нь болоорой!'}
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className={`border-b text-xs font-semibold uppercase tracking-wider font-mono ${
                isDark ? 'border-zinc-800 text-zinc-500' : 'border-zinc-200 text-zinc-400'
              }`}>
                <th className="pb-3 pl-2 w-16">Байр</th>
                <th className="pb-3">Тоглогч</th>
                <th className="pb-3">Хурд (Speed)</th>
                <th className="pb-3">Алдаагүй хувь (Accuracy)</th>
                <th className="pb-3 hidden sm:table-cell">Алдаа (Errors)</th>
                <th className="pb-3 hidden md:table-cell">Хэл (Language)</th>
                <th className="pb-3 text-right pr-2">Огноо (Date)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-200/50 dark:divide-zinc-800/50">
              {filteredEntries.map((entry, index) => {
                const rank = index + 1;
                let rankBadge;
                if (rank === 1) rankBadge = '🥇';
                else if (rank === 2) rankBadge = '🥈';
                else if (rank === 3) rankBadge = '🥉';
                else rankBadge = `#${rank}`;

                return (
                  <tr
                     key={entry.id || index}
                     id={`leaderboard-row-${rank}`}
                     className={`text-sm transition-colors ${
                       isDark ? 'hover:bg-zinc-800/20' : 'hover:bg-zinc-50'
                     } ${currentPlayerName && entry.name.toLowerCase() === currentPlayerName.toLowerCase() ? 'bg-red-500/5 dark:bg-red-500/10' : ''}`}
                  >
                    {/* Rank */}
                    <td className="py-3.5 pl-2 font-mono font-bold">
                      <span className={`inline-flex items-center justify-center rounded-md ${
                        rank <= 3 ? 'text-lg' : isDark ? 'text-zinc-500 text-xs' : 'text-zinc-600 text-xs'
                      }`}>
                        {rankBadge}
                      </span>
                    </td>

                    {/* Player */}
                    <td className="py-3.5 font-medium">
                      <div className="flex items-center space-x-2">
                        <span className="text-xl select-none" role="img" aria-label="car">
                          {entry.emoji || '🚗'}
                        </span>
                        <span className={`font-bold ${isDark ? 'text-zinc-200' : 'text-zinc-900'}`}>
                          {entry.name}
                        </span>
                      </div>
                    </td>

                    {/* Speed */}
                    <td className="py-3.5 font-mono">
                      <div className="flex items-center space-x-1">
                        <Zap className="w-3.5 h-3.5 text-red-500" />
                        <span className={`font-bold ${isDark ? 'text-red-400' : 'text-red-600'}`}>
                          {entry.wpm}
                        </span>
                        <span className="text-[10px] text-zinc-500">WPM</span>
                      </div>
                    </td>

                    {/* Accuracy */}
                    <td className="py-3.5 font-mono">
                      <div className="flex items-center space-x-1 text-zinc-500 dark:text-zinc-400">
                        <Percent className="w-3.5 h-3.5 text-red-500/85" />
                        <span>{entry.accuracy?.toFixed(1) || '100'}%</span>
                      </div>
                    </td>

                    {/* Errors */}
                    <td className="py-3.5 font-mono text-zinc-500 dark:text-zinc-400 hidden sm:table-cell">
                      <div className="flex items-center space-x-1">
                        <Target className="w-3.5 h-3.5 text-red-700 dark:text-red-500" />
                        <span>{entry.errors}</span>
                      </div>
                    </td>

                    {/* Language */}
                    <td className="py-3.5 hidden md:table-cell">
                      <span className={`inline-flex items-center space-x-1 text-xs px-2.5 py-1 rounded-full font-mono ${
                        isDark ? 'bg-zinc-950 text-zinc-400 border border-zinc-800/60' : 'bg-zinc-100 text-zinc-700'
                      }`}>
                        <Globe className="w-3 h-3 text-zinc-500" />
                        <span>{entry.language === 'en' ? 'English' : '日本語'}</span>
                      </span>
                    </td>

                    {/* Date */}
                    <td className="py-3.5 text-right font-mono text-xs text-zinc-500 pr-2">
                      {entry.date}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
