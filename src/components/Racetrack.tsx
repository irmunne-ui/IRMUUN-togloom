import React, { useState, useEffect, useRef } from 'react';
import { Player } from '../types';
import { motion } from 'motion/react';

interface RacetrackProps {
  players: Player[];
  currentPlayerId: string | null;
  theme: 'light' | 'dark';
}

function RacerEmoji({ emoji, progress }: { emoji: string; progress: number }) {
  const prevProgress = useRef(progress);
  const [scale, setScale] = useState(1);

  useEffect(() => {
    if (progress > prevProgress.current) {
      // Progress increased! Trigger pop animation
      setScale(1.4);
      const timer = setTimeout(() => setScale(1), 150);
      return () => clearTimeout(timer);
    }
    prevProgress.current = progress;
  }, [progress]);

  return (
    <motion.span
      animate={{ scale }}
      transition={{ type: 'spring', stiffness: 400, damping: 10 }}
      className="text-2xl drop-shadow-lg select-none cursor-default block"
    >
      {emoji}
    </motion.span>
  );
}

export default function Racetrack({ players, currentPlayerId, theme }: RacetrackProps) {
  const isDark = theme === 'dark';

  return (
    <div
      id="racetrack-container"
      className={`p-6 rounded-3xl border transition-all ${
        isDark
          ? 'bg-zinc-900/50 border-zinc-800/80 shadow-[0_0_20px_rgba(0,0,0,0.2)]'
          : 'bg-zinc-50 border-zinc-200 shadow-sm'
      }`}
    >
      <div className="flex items-center justify-between mb-6 px-1">
        <h3 className={`font-display text-xs font-bold uppercase tracking-widest flex items-center gap-2 ${
          isDark ? 'text-zinc-400' : 'text-zinc-600'
        }`}>
          <span className="text-emerald-500">🏁</span> УРАЛДААНЫ ЗАМ (Live Racetrack)
        </h3>
        <span className={`font-mono text-[10px] uppercase tracking-wider ${isDark ? 'text-zinc-600' : 'text-zinc-400'}`}>
          Барианы шугам (Finish Line)
        </span>
      </div>

      <div className="space-y-6 relative">
        {players.map((player) => {
          const isCurrent = player.id === currentPlayerId;
          const progressPercent = player.progress || 0;

          // Determine name styling and label
          const labelColor = isCurrent
            ? isDark ? 'text-red-400' : 'text-red-700'
            : isDark ? 'text-zinc-400' : 'text-zinc-600';
          
          let nameText = player.name;
          if (isCurrent) {
            nameText = `${player.name} (Та)`;
          }

          if (player.finished) {
            nameText = `🏆 ${nameText} (Бариа #${player.place})`;
          }

          return (
            <div
              key={player.id}
              id={`racetrack-lane-${player.id}`}
              className="relative space-y-2"
            >
              {/* Lane Info Header */}
              <div className="flex justify-between items-center px-1">
                <span className={`text-xs font-bold uppercase tracking-widest ${labelColor}`}>
                  {nameText}
                </span>
                <span className="text-xs font-mono font-medium text-zinc-500">
                  {player.wpm > 0 ? `${player.wpm} WPM` : '0 WPM'}
                </span>
              </div>

              {/* Racetrack track lane bar */}
              <div className={`h-4 rounded-full w-full relative overflow-hidden transition-all ${
                isDark ? 'bg-zinc-950 border border-zinc-800' : 'bg-zinc-100 border border-zinc-200/60'
              }`}>
                {/* Track progress fill */}
                <div
                  className={`absolute left-0 top-0 h-full transition-all duration-300 ${
                    isCurrent
                      ? 'bg-red-500/20'
                      : isDark ? 'bg-zinc-800/40' : 'bg-zinc-200/50'
                  }`}
                  style={{ width: `${progressPercent}%` }}
                />

                {/* Animated emoji racer on track */}
                <motion.div
                  className="absolute top-1/2 -translate-y-1/2 z-10"
                  style={{ left: `calc(${progressPercent}% - 14px)` }}
                  animate={{ left: `calc(${progressPercent}% - 14px)` }}
                  transition={{ type: 'spring', stiffness: 80, damping: 15 }}
                >
                  <RacerEmoji emoji={player.emoji} progress={progressPercent} />
                </motion.div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
