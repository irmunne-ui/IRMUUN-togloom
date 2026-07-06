import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { CheckCircle2, Circle, Flame, Clock, Trophy, Target, Sparkles } from 'lucide-react';
import { DailyMission } from '../types';

interface DailyMissionsProps {
  missions: DailyMission[];
  theme: 'light' | 'dark';
}

export default function DailyMissions({ missions, theme }: DailyMissionsProps) {
  const isDark = theme === 'dark';
  const [timeLeft, setTimeLeft] = useState('');

  // Calculate time remaining until local midnight
  useEffect(() => {
    const updateTimeLeft = () => {
      const now = new Date();
      const midnight = new Date();
      midnight.setHours(24, 0, 0, 0); // Next midnight
      
      const diffMs = midnight.getTime() - now.getTime();
      if (diffMs <= 0) {
        setTimeLeft('00:00:00');
        return;
      }
      
      const hours = Math.floor(diffMs / (1000 * 60 * 60));
      const minutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((diffMs % (1000 * 60)) / 1000);
      
      const pad = (num: number) => String(num).padStart(2, '0');
      setTimeLeft(`${pad(hours)}:${pad(minutes)}:${pad(seconds)}`);
    };

    updateTimeLeft();
    const timer = setInterval(updateTimeLeft, 1000);
    return () => clearInterval(timer);
  }, []);

  const completedCount = missions.filter(m => m.completed).length;
  const overallProgressPercent = missions.length > 0 ? (completedCount / missions.length) * 100 : 0;

  // Helper to render dynamic progress text for each mission
  const renderMissionProgress = (mission: DailyMission) => {
    if (mission.completed) {
      return (
        <span className="text-xs font-bold text-red-500 font-mono">
          Биелсэн (100%)
        </span>
      );
    }

    if (mission.type === 'games_count') {
      return (
        <span className="text-xs font-mono text-zinc-500">
          Прогресс: <strong className={isDark ? 'text-zinc-300' : 'text-zinc-700'}>{mission.current}</strong> / {mission.target} тоглоом
        </span>
      );
    }

    if (mission.type === 'wpm_threshold') {
      return (
        <span className="text-xs font-mono text-zinc-500">
          Хамгийн өндөр: <strong className={isDark ? 'text-zinc-300' : 'text-zinc-700'}>{mission.current}</strong> / {mission.target} WPM
        </span>
      );
    }

    if (mission.type === 'accuracy_threshold') {
      return (
        <span className="text-xs font-mono text-zinc-500">
          Нарийвчлал: <strong className={isDark ? 'text-zinc-300' : 'text-zinc-700'}>{mission.current}</strong> / {mission.target}%
        </span>
      );
    }

    return (
      <span className="text-xs font-mono text-zinc-500">
        Дуусаагүй (0 / {mission.target})
      </span>
    );
  };

  return (
    <div
      id="daily-missions-card"
      className={`p-6 rounded-3xl border transition-all ${
        isDark 
          ? 'bg-zinc-900/50 border-zinc-800 shadow-[0_0_20px_rgba(0,0,0,0.15)]' 
          : 'bg-white border-zinc-200 shadow-sm'
      }`}
    >
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-5 border-b border-zinc-200/50 dark:border-zinc-800/50 pb-4">
        <div className="flex items-center space-x-3">
          <div className={`p-2.5 rounded-xl ${isDark ? 'bg-amber-500/10 text-amber-500' : 'bg-amber-500/5 text-amber-600'}`}>
            <Flame className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <h3 className={`font-display font-bold uppercase tracking-widest text-sm flex items-center space-x-1.5 ${isDark ? 'text-zinc-100' : 'text-zinc-800'}`}>
              <span>ӨДРИЙН ДААЛГАВАР (Daily Missions)</span>
              {completedCount === missions.length && missions.length > 0 && (
                <span className="bg-red-700 text-white text-[9px] font-black tracking-widest uppercase px-2 py-0.5 rounded-full">
                  Completed 🎉
                </span>
              )}
            </h3>
            <p className={`text-xs ${isDark ? 'text-zinc-500' : 'text-zinc-400'}`}>
              Даалгавруудыг биелүүлж, бичих хурдаа улам сайжруулаарай!
            </p>
          </div>
        </div>

        {/* Countdown Timer */}
        <div className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-xl text-xs font-mono font-bold shrink-0 self-start sm:self-center ${
          isDark ? 'bg-zinc-950/50 text-zinc-400 border border-zinc-800/80' : 'bg-zinc-50 text-zinc-600 border border-zinc-200'
        }`}>
          <Clock className="w-3.5 h-3.5 text-red-500 shrink-0" />
          <span>Шинэчлэгдэх хугацаа:</span>
          <span className="text-red-500 tracking-wider">{timeLeft}</span>
        </div>
      </div>

      {/* Main Grid: Overall progress left, list of missions right */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
        {/* Left Column: Radial progress / overall metrics */}
        <div className="md:col-span-4 flex flex-col items-center justify-center border-b md:border-b-0 md:border-r border-zinc-200/50 dark:border-zinc-800/50 pb-6 md:pb-0 md:pr-6 text-center">
          <div className="relative w-28 h-28 flex items-center justify-center">
            {/* Svg Circle Progress */}
            <svg className="w-full h-full transform -rotate-90">
              <circle
                cx="56"
                cy="56"
                r="46"
                className={`${isDark ? 'stroke-zinc-800' : 'stroke-zinc-100'}`}
                strokeWidth="8"
                fill="transparent"
              />
              <motion.circle
                cx="56"
                cy="56"
                r="46"
                className="stroke-red-700"
                strokeWidth="8"
                fill="transparent"
                strokeDasharray={2 * Math.PI * 46}
                initial={{ strokeDashoffset: 2 * Math.PI * 46 }}
                animate={{ strokeDashoffset: 2 * Math.PI * 46 * (1 - overallProgressPercent / 100) }}
                transition={{ duration: 0.8, ease: 'easeOut' }}
              />
            </svg>
            <div className="absolute flex flex-col items-center">
              <span className={`text-2xl font-black ${isDark ? 'text-zinc-100' : 'text-zinc-900'}`}>
                {completedCount} / {missions.length}
              </span>
              <span className="text-[10px] font-bold text-zinc-500 font-mono uppercase tracking-widest">ДУУССАН</span>
            </div>
          </div>

          <div className="mt-4">
            <h4 className={`text-xs font-bold uppercase tracking-wider font-mono ${isDark ? 'text-zinc-400' : 'text-zinc-600'}`}>
              Нийт биелэлт
            </h4>
            <p className="text-2xl font-black text-red-500 font-mono">
              {Math.round(overallProgressPercent)}%
            </p>
          </div>
        </div>

        {/* Right Column: Missions list */}
        <div className="md:col-span-8 space-y-3">
          {missions.length === 0 ? (
            <div className="text-center py-6">
              <p className={`text-sm ${isDark ? 'text-zinc-600' : 'text-zinc-400'}`}>
                Даалгавар ачаалж байна...
              </p>
            </div>
          ) : (
            missions.map((mission, index) => {
              return (
                <motion.div
                  key={mission.id}
                  id={`daily-mission-item-${index}`}
                  whileHover={{ x: 3 }}
                  className={`p-4 rounded-2xl border transition-all flex items-center justify-between gap-4 ${
                    mission.completed
                      ? isDark
                        ? 'bg-red-950/5 border-red-900/30 text-zinc-400'
                        : 'bg-red-50/20 border-red-100 text-zinc-600'
                      : isDark
                        ? 'bg-zinc-950/40 border-zinc-800 hover:border-zinc-750 text-zinc-200'
                        : 'bg-zinc-50/50 border-zinc-200 hover:border-zinc-300 text-zinc-800'
                  }`}
                >
                  <div className="flex items-start space-x-3">
                    {/* Status Checkbox icon */}
                    <div className="mt-0.5 shrink-0">
                      {mission.completed ? (
                        <CheckCircle2 className="w-5 h-5 text-red-500" />
                      ) : (
                        <Circle className={`w-5 h-5 ${isDark ? 'text-zinc-700' : 'text-zinc-300'}`} />
                      )}
                    </div>

                    <div>
                      <p className={`text-xs sm:text-sm font-semibold tracking-wide ${
                        mission.completed ? 'line-through opacity-60' : ''
                      }`}>
                        {mission.description}
                      </p>
                      <div className="mt-1 flex items-center space-x-2">
                        {renderMissionProgress(mission)}
                      </div>
                    </div>
                  </div>

                  {/* Icon badge indicating mission type */}
                  <div className={`p-2 rounded-lg shrink-0 ${
                    mission.completed
                      ? 'bg-red-500/10 text-red-500'
                      : isDark
                        ? 'bg-zinc-900 text-zinc-600'
                        : 'bg-white border border-zinc-200 text-zinc-400'
                  }`}>
                    {mission.type === 'wpm_threshold' ? (
                      <Trophy className="w-4 h-4" />
                    ) : mission.type === 'games_count' ? (
                      <Sparkles className="w-4 h-4" />
                    ) : (
                      <Target className="w-4 h-4" />
                    )}
                  </div>
                </motion.div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
