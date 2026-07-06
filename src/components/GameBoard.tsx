import React, { useState, useEffect, useRef } from 'react';
import { Play, RotateCcw, AlertTriangle, CheckCircle, Flame, Clock, Languages } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface GameBoardProps {
  sentence: string;
  romaji?: string;
  language: 'en' | 'ja';
  difficulty?: 'easy' | 'medium' | 'hard' | 'impossible';
  status: 'waiting' | 'countdown' | 'playing' | 'finished';
  countdown: number;
  onProgressUpdate: (progress: number, wpm: number, errors: number, correctWordsCount: number) => void;
  onFinish: (wpm: number, errors: number, accuracy: number, correctWordsCount: number) => void;
  onRestart: () => void;
  theme: 'light' | 'dark';
  isMultiplayer: boolean;
  myPlace?: number;
}

const playWrongSound = () => {
  try {
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioContextClass) return;
    const ctx = new AudioContextClass();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    
    // Low frequency sawtooth buzz
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(140, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(70, ctx.currentTime + 0.15);

    gain.gain.setValueAtTime(0.12, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.2);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start();
    osc.stop(ctx.currentTime + 0.2);
  } catch (e) {
    console.warn("AudioContext failed or blocked by autoplay restrictions:", e);
  }
};

const playSwitchSound = (profile: 'tactile' | 'clicky' | 'silent') => {
  try {
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioContextClass) return;
    const ctx = new AudioContextClass();
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const gain1 = ctx.createGain();
    const gain2 = ctx.createGain();

    if (profile === 'clicky') {
      // High-pitch crisp click + low plastic clack
      osc1.type = 'triangle';
      osc1.frequency.setValueAtTime(140, ctx.currentTime);
      osc1.frequency.exponentialRampToValueAtTime(70, ctx.currentTime + 0.04);
      gain1.gain.setValueAtTime(0.06, ctx.currentTime);
      gain1.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.04);

      osc2.type = 'sine';
      osc2.frequency.setValueAtTime(3500, ctx.currentTime);
      osc2.frequency.exponentialRampToValueAtTime(2500, ctx.currentTime + 0.015);
      gain2.gain.setValueAtTime(0.04, ctx.currentTime);
      gain2.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.015);

      osc1.connect(gain1);
      gain1.connect(ctx.destination);
      osc2.connect(gain2);
      gain2.connect(ctx.destination);

      osc1.start();
      osc1.stop(ctx.currentTime + 0.04);
      osc2.start();
      osc2.stop(ctx.currentTime + 0.015);
    } else if (profile === 'tactile') {
      // Rounded plastic thud, mid-pitch satisfying bump
      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(240, ctx.currentTime);
      osc1.frequency.exponentialRampToValueAtTime(120, ctx.currentTime + 0.06);
      gain1.gain.setValueAtTime(0.1, ctx.currentTime);
      gain1.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.06);

      osc2.type = 'triangle';
      osc2.frequency.setValueAtTime(400, ctx.currentTime);
      osc2.frequency.exponentialRampToValueAtTime(200, ctx.currentTime + 0.03);
      gain2.gain.setValueAtTime(0.03, ctx.currentTime);
      gain2.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.03);

      osc1.connect(gain1);
      gain1.connect(ctx.destination);
      osc2.connect(gain2);
      gain2.connect(ctx.destination);

      osc1.start();
      osc1.stop(ctx.currentTime + 0.06);
      osc2.start();
      osc2.stop(ctx.currentTime + 0.03);
    } else {
      // Silent switch - low low dampened rubber thud
      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(110, ctx.currentTime);
      osc1.frequency.exponentialRampToValueAtTime(60, ctx.currentTime + 0.035);
      gain1.gain.setValueAtTime(0.015, ctx.currentTime);
      gain1.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.035);

      osc1.connect(gain1);
      gain1.connect(ctx.destination);

      osc1.start();
      osc1.stop(ctx.currentTime + 0.035);
    }
  } catch (e) {
    console.warn("AudioContext keyboard sound blocked/unsupported:", e);
  }
};

const playCountdownBeep = (isStartTone = false) => {
  try {
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioContextClass) return;
    const ctx = new AudioContextClass();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    if (isStartTone) {
      // GO! - high energy synth pitch sweep
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(659.25, ctx.currentTime); // E5 note
      osc.frequency.exponentialRampToValueAtTime(1318.51, ctx.currentTime + 0.15); // E6 note

      gain.gain.setValueAtTime(0.18, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.35);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.4);
    } else {
      // 3, 2, 1 - crisp modern retro beep
      osc.type = 'sine';
      osc.frequency.setValueAtTime(523.25, ctx.currentTime); // C5 note

      gain.gain.setValueAtTime(0.14, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.12);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.15);
    }
  } catch (e) {
    console.warn("AudioContext countdown beep blocked/unsupported:", e);
  }
};

export default function GameBoard({
  sentence,
  romaji,
  language,
  difficulty = 'medium',
  status,
  countdown,
  onProgressUpdate,
  onFinish,
  onRestart,
  theme,
  isMultiplayer,
  myPlace
}: GameBoardProps) {
  const isDark = theme === 'dark';
  const timeLimit = difficulty === 'impossible' ? 150 : 300;
  
  // Decide which string the user actually types.
  // In Japanese mode, if romaji transcription is available, players type in Romaji
  // to make it accessible without a Japanese IME. If not, they type standard text.
  const targetText = (language === 'ja' && romaji) ? romaji : sentence;

  const [inputValue, setInputValue] = useState('');
  const [startTime, setStartTime] = useState<number | null>(null);
  const [elapsedTime, setElapsedTime] = useState(0); // in seconds
  const [errorsCount, setErrorsCount] = useState(0);
  const [typedHistory, setTypedHistory] = useState<string>('');
  const [isCompleted, setIsCompleted] = useState(false);

  // Mechanical sound & font style selections
  const [soundProfile, setSoundProfile] = useState<'tactile' | 'clicky' | 'silent'>(() => {
    return (localStorage.getItem('kb_sound_profile') as any) || 'tactile';
  });

  const [fontStyle, setFontStyle] = useState<'display' | 'mono' | 'sans'>(() => {
    return (localStorage.getItem('kb_font_style') as any) || 'display';
  });

  // 1 Minute alerts and 5-minute timer
  const lastMinuteMarkedRef = useRef(0);
  const [showQuickAlert, setShowQuickAlert] = useState(false);

  const handleSoundChange = (profile: 'tactile' | 'clicky' | 'silent') => {
    setSoundProfile(profile);
    localStorage.setItem('kb_sound_profile', profile);
    playSwitchSound(profile);
  };

  const handleFontChange = (style: 'display' | 'mono' | 'sans') => {
    setFontStyle(style);
    localStorage.setItem('kb_font_style', style);
  };

  const inputRef = useRef<HTMLInputElement>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Reset local state when sentence or game restarts
  useEffect(() => {
    setInputValue('');
    setStartTime(null);
    setElapsedTime(0);
    setErrorsCount(0);
    setTypedHistory('');
    setIsCompleted(false);
    setShowQuickAlert(false);
    lastMinuteMarkedRef.current = 0;

    if (timerRef.current) {
      clearInterval(timerRef.current);
    }
  }, [sentence, status]);

  // Autofocus input when game starts playing
  useEffect(() => {
    if (status === 'playing' && inputRef.current) {
      inputRef.current.focus();
    }
  }, [status]);

  // Audio effect triggers for 3-2-1 countdown and Go!
  const prevCountdownRef = useRef<number>(countdown);
  const prevStatusRef = useRef<string>(status);

  useEffect(() => {
    // 1. Ticks: 3, 2, 1
    if (status === 'countdown' && countdown !== prevCountdownRef.current) {
      if (countdown >= 1 && countdown <= 3) {
        playCountdownBeep(false);
      }
    }
    
    // 2. Start Game: Go!
    if (status === 'playing' && prevStatusRef.current === 'countdown') {
      playCountdownBeep(true);
    }

    prevCountdownRef.current = countdown;
    prevStatusRef.current = status;
  }, [status, countdown]);

  // Live timer for WPM calculation and dynamic time limit
  useEffect(() => {
    if (status === 'playing' && startTime !== null && !isCompleted) {
      timerRef.current = setInterval(() => {
        const elapsed = (Date.now() - startTime) / 1000;
        
        // Auto-finish when time limit is reached
        if (elapsed >= timeLimit) {
          clearInterval(timerRef.current!);
          setIsCompleted(true);
          setElapsedTime(timeLimit);
          
          const correctChars = getCorrectCharsCount();
          const finalWpm = calculateWpm(correctChars, timeLimit);
          const totalWords = sentence.split(/\s+/).filter(w => w.length > 0).length;
          const totalKeysPressed = targetText.length + errorsCount;
          const finalAccuracy = totalKeysPressed > 0 
            ? Math.max(0, Math.min(100, (correctChars / totalKeysPressed) * 100))
            : 100;
            
          onFinish(finalWpm, errorsCount, finalAccuracy, totalWords);
          return;
        }

        setElapsedTime(elapsed);

        // Quick alert whenever a minute is completed (at 60s, 120s, 180s, 240s elapsed)
        const currentSecond = Math.floor(elapsed);
        if (currentSecond > 0 && currentSecond % 60 === 0 && lastMinuteMarkedRef.current !== currentSecond) {
          lastMinuteMarkedRef.current = currentSecond;
          setShowQuickAlert(true);
          setTimeout(() => {
            setShowQuickAlert(false);
          }, 3000);
        }

        // Update parent with live progress and live WPM
        const correctChars = getCorrectCharsCount();
        const liveWpm = calculateWpm(correctChars, elapsed);
        const progress = (correctChars / targetText.length) * 100;
        const correctWords = getCompletedWordsCount();

        onProgressUpdate(progress, liveWpm, errorsCount, correctWords);
      }, 250);
    }

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, [status, startTime, isCompleted, errorsCount, inputValue, sentence, targetText, timeLimit]);

  // Helper: Count correct characters from start of input
  const getCorrectCharsCount = () => {
    let count = 0;
    for (let i = 0; i < inputValue.length; i++) {
      if (inputValue[i] === targetText[i]) {
        count++;
      } else {
        break; // Stop at first error
      }
    }
    return count;
  };

  // Helper: Calculate WPM
  const calculateWpm = (correctChars: number, seconds: number) => {
    if (seconds <= 0) return 0;
    const words = correctChars / 5;
    const minutes = seconds / 60;
    return Math.round(words / minutes);
  };

  // Helper: Count how many full words are completed correctly
  const getCompletedWordsCount = () => {
    const correctChars = getCorrectCharsCount();
    const typedCorrectSub = targetText.substring(0, correctChars);
    if (!typedCorrectSub) return 0;
    // Words are split by space. Filter out empty elements
    const words = typedCorrectSub.trim().split(/\s+/);
    return words.filter(w => w.length > 0).length;
  };

  // Handles character checking & calculations
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (status !== 'playing' || isCompleted) return;

    const value = e.target.value;
    
    // Start timer on first keystroke
    if (startTime === null && value.length > 0) {
      setStartTime(Date.now());
      lastMinuteMarkedRef.current = 0;
    }

    // Play satisfactory key press sound
    playSwitchSound(soundProfile);

    // Check if player added an error compared to previous input
    if (value.length > inputValue.length) {
      const lastTypedChar = value[value.length - 1];
      const correspondingTargetChar = targetText[value.length - 1];
      
      if (lastTypedChar !== correspondingTargetChar) {
        setErrorsCount(prev => prev + 1);
        playWrongSound();
      }
    }

    setInputValue(value);

    // Check if sentence is completed fully
    if (value === targetText) {
      setIsCompleted(true);
      const finalTime = startTime ? (Date.now() - startTime) / 1000 : 0;
      setElapsedTime(finalTime);

      const finalWpm = calculateWpm(targetText.length, finalTime);
      const totalWords = sentence.split(/\s+/).filter(w => w.length > 0).length;
      
      // Accuracy formula: max of 0 and (correct chars / total typed keys)
      // We can record total key presses = targetText.length + errorsCount
      const totalKeysPressed = targetText.length + errorsCount;
      const finalAccuracy = totalKeysPressed > 0 
        ? Math.max(0, Math.min(100, ((targetText.length) / totalKeysPressed) * 100))
        : 100;

      onFinish(finalWpm, errorsCount, finalAccuracy, totalWords);
    }
  };

  // Calculate live stats
  const correctCount = getCorrectCharsCount();
  const currentWpm = calculateWpm(correctCount, elapsedTime);
  const totalWordsInSentence = sentence.split(/\s+/).filter(w => w.length > 0).length;
  const liveAccuracy = (targetText.length + errorsCount) > 0
    ? Math.max(0, Math.min(100, (correctCount / (correctCount + errorsCount)) * 100))
    : 100;

  // Render sentence with character highlights
  const renderSentenceChars = () => {
    // Find first error index
    let firstErrorIndex = -1;
    for (let i = 0; i < inputValue.length; i++) {
      if (inputValue[i] !== targetText[i]) {
        firstErrorIndex = i;
        break;
      }
    }

    const fontClass = fontStyle === 'display'
      ? 'font-display tracking-wide'
      : fontStyle === 'mono'
        ? 'font-mono'
        : 'font-sans tracking-normal';

    return targetText.split('').map((char, index) => {
      let charClass = '';
      let isCurrent = index === inputValue.length;
      const isTyped = firstErrorIndex !== -1 ? (index < firstErrorIndex) : (index < inputValue.length);

      if (firstErrorIndex !== -1) {
        // There is a typo
        if (index < firstErrorIndex) {
          // Before the typo - correct
          charClass = isDark
            ? 'text-red-500 bg-red-950/20 font-bold'
            : 'text-red-800 bg-red-100 font-bold';
        } else if (index < inputValue.length) {
          // Between typo and end of input - incorrect
          charClass = 'text-rose-500 bg-rose-500/20 dark:text-rose-400 dark:bg-rose-400/10 font-bold underline decoration-rose-500 decoration-2';
        } else {
          // Untyped
          charClass = isDark ? 'text-zinc-400 font-semibold' : 'text-zinc-700 font-semibold';
        }
      } else {
        // No typo
        if (index < inputValue.length) {
          charClass = isDark
            ? 'text-red-500 bg-red-950/20 font-bold'
            : 'text-red-800 bg-red-100 font-bold';
        } else {
          charClass = isDark ? 'text-zinc-100 font-bold' : 'text-black font-black';
        }
      }

      return (
        <motion.span
          key={index}
          className={`${fontClass} text-lg md:text-xl transition-colors duration-75 relative inline-block ${charClass} ${
            isCurrent ? 'border-b-2 border-red-700' : ''
          }`}
          animate={isTyped ? {
            scale: [1, 1.25, 1],
            y: [0, -3, 0],
          } : isCurrent ? {
            scale: 1,
            y: 0,
            borderBottomColor: ['rgba(185,28,28,0.2)', 'rgba(185,28,28,1)', 'rgba(185,28,28,0.2)']
          } : {
            scale: 1,
            y: 0
          }}
          transition={isTyped ? {
            duration: 0.18,
            times: [0, 0.4, 1],
            ease: "easeOut"
          } : isCurrent ? {
            borderBottomColor: {
              repeat: Infinity,
              duration: 1.2,
              ease: "easeInOut"
            }
          } : {
            duration: 0.1
          }}
        >
          {char === ' ' ? '\u00A0' : char}
        </motion.span>
      );
    });
  };

  return (
    <div id="game-board-container" className="space-y-6">
      <AnimatePresence mode="wait">
        {/* Waiting State */}
        {status === 'waiting' && (
          <motion.div
            key="waiting-card"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            className={`p-10 rounded-3xl border text-center ${
              isDark ? 'bg-zinc-900 border-zinc-800 shadow-[0_0_30px_rgba(0,0,0,0.15)]' : 'bg-white border-zinc-200 shadow-sm'
            }`}
          >
            <div className="flex flex-col items-center justify-center space-y-4">
              <div className="animate-bounce p-4 rounded-full bg-red-700/10 text-red-500 shadow-[0_0_20px_rgba(185,28,28,0.25)]">
                <Flame className="w-10 h-10 animate-pulse" />
              </div>
              <h3 className={`font-display text-xl font-bold uppercase tracking-tight ${isDark ? 'text-white' : 'text-zinc-900'}`}>
                {isMultiplayer ? 'Waiting for Players...' : 'Бичих хурдаа шалгахад бэлэн үү?'}
              </h3>
              <p className={`text-sm max-w-md ${isDark ? 'text-zinc-400' : 'text-zinc-500'}`}>
                {isMultiplayer
                  ? 'Өрөөнд байгаа бүх тоглогчид бэлэн болох дарахад уралдаан эхэлнэ!'
                  : 'Ганцаарчилсан горимд роботтой уралдан бичих хурдаа ахиулж, дэлхийн шилдэг тоглогчдын жагсаалтад нэрээ үлдээгээрэй.'}
              </p>
              {!isMultiplayer && (
                <button
                  id="solo-start-btn"
                  onClick={onRestart}
                  className="px-8 py-4 bg-red-700 hover:bg-red-600 text-white font-black rounded-2xl uppercase tracking-widest transition-all shadow-[0_10px_30px_rgba(185,28,28,0.25)] flex items-center space-x-2 cursor-pointer active:scale-98"
                >
                  <Play className="w-4 h-4 fill-current" />
                  <span>УРАЛДААНЫГ ЭХЛҮҮЛЭХ</span>
                </button>
              )}
            </div>
          </motion.div>
        )}

        {/* Countdown State */}
        {status === 'countdown' && (
          <motion.div
            key="countdown-card"
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 1.2, opacity: 0 }}
            className={`p-10 rounded-3xl border text-center flex flex-col items-center justify-center min-h-[220px] ${
              isDark ? 'bg-zinc-900 border-zinc-800' : 'bg-white border-zinc-200 shadow-sm'
            }`}
          >
            <span className={`text-xs uppercase font-mono tracking-widest ${isDark ? 'text-zinc-500' : 'text-zinc-400'}`}>
              Уралдаан эхлэхэд
            </span>
            <motion.span
              key={countdown}
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: 1.2, opacity: 1 }}
              transition={{ type: 'spring', damping: 10 }}
              className="text-7xl font-extrabold text-red-500 font-mono mt-2"
            >
              {countdown}
            </motion.span>
          </motion.div>
        )}

        {/* Playing State */}
        {status === 'playing' && (
          <motion.div
            key="playing-card"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            className={`p-8 rounded-3xl border relative overflow-hidden ${
              isDark ? 'bg-zinc-900 border-zinc-800' : 'bg-white border-zinc-200 shadow-sm'
            }`}
          >
            {/* Quick alert overlay */}
            <AnimatePresence>
              {showQuickAlert && (
                <motion.div
                  initial={{ scale: 0.3, opacity: 0, rotate: -10 }}
                  animate={{ scale: [1, 1.2, 1], opacity: 1, rotate: [0, 5, -5, 0] }}
                  exit={{ scale: 2, opacity: 0 }}
                  className="absolute inset-0 flex flex-col items-center justify-center z-50 bg-black/75 pointer-events-none rounded-3xl"
                >
                  <motion.div
                    animate={{ scale: [1, 1.1, 1] }}
                    transition={{ repeat: Infinity, duration: 0.8 }}
                    className="bg-red-700 text-white font-black text-6xl md:text-8xl px-12 py-6 rounded-3xl shadow-[0_0_50px_rgba(185,28,28,0.85)] border-4 border-white tracking-widest uppercase font-display"
                  >
                    QUICK!
                  </motion.div>
                  <p className="text-white font-mono text-sm uppercase tracking-widest mt-4 opacity-80">
                    Үлдсэн хугацаа 1 минутаар хорогдлоо! Хурдлаарай!
                  </p>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Custom Settings (Sound & Typography) Bar */}
            <div className={`p-4 mb-6 rounded-2xl border grid grid-cols-1 sm:grid-cols-2 gap-4 ${
              isDark ? 'bg-zinc-950/40 border-zinc-800/60' : 'bg-zinc-50 border-zinc-200'
            }`}>
              {/* Keyboard switch sound profile selection */}
              <div>
                <span className={`block text-[10px] font-bold uppercase tracking-wider mb-2 font-mono ${isDark ? 'text-zinc-500' : 'text-zinc-500'}`}>
                  ⌨️ КЕЙБОРДНЫ ДУУ (Sound Profile)
                </span>
                <div className="grid grid-cols-3 gap-1.5 font-mono text-[10px] font-bold">
                  {(['tactile', 'clicky', 'silent'] as const).map((profile) => (
                    <button
                      key={profile}
                      onClick={() => handleSoundChange(profile)}
                      className={`py-2 px-1 rounded-xl border capitalize transition-all cursor-pointer ${
                        soundProfile === profile
                          ? 'bg-red-700 text-white border-red-700 shadow-sm'
                          : isDark
                            ? 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/50'
                            : 'bg-white border-zinc-250 text-zinc-600 hover:bg-zinc-100'
                      }`}
                    >
                      {profile === 'tactile' ? '🤎 Tactile' : profile === 'clicky' ? '💙 Clicky' : '🤍 Silent'}
                    </button>
                  ))}
                </div>
              </div>

              {/* Typography style selection */}
              <div>
                <span className={`block text-[10px] font-bold uppercase tracking-wider mb-2 font-mono ${isDark ? 'text-zinc-500' : 'text-zinc-500'}`}>
                  ✍️ ФОНТНЫ ЗАГВАР (Font Style)
                </span>
                <div className="grid grid-cols-3 gap-1.5 font-mono text-[10px] font-bold">
                  {(['display', 'mono', 'sans'] as const).map((style) => (
                    <button
                      key={style}
                      onClick={() => handleFontChange(style)}
                      className={`py-2 px-1 rounded-xl border capitalize transition-all cursor-pointer ${
                        fontStyle === style
                          ? 'bg-red-700 text-white border-red-700 shadow-sm'
                          : isDark
                            ? 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/50'
                            : 'bg-white border-zinc-250 text-zinc-600 hover:bg-zinc-100'
                      }`}
                    >
                      {style === 'display' ? '🪐 Display' : style === 'mono' ? '💻 Coder' : '✒️ Elegant'}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Japanese Reference Header */}
            {language === 'ja' && sentence && (
              <div className={`mb-4 p-4 rounded-xl border ${isDark ? 'bg-zinc-950/50 border-zinc-800/60' : 'bg-zinc-50 border-zinc-150'}`}>
                <div className="flex items-center space-x-2 mb-1.5">
                  <Languages className="w-4 h-4 text-red-500" />
                  <span className={`text-[10px] uppercase font-mono tracking-wider ${isDark ? 'text-zinc-400' : 'text-zinc-500'}`}>
                    Japanese Script (Type Romaji Below)
                  </span>
                </div>
                <div className={`text-xl font-bold font-sans ${isDark ? 'text-zinc-100' : 'text-zinc-800'}`}>
                  {sentence}
                </div>
              </div>
            )}

            {/* Sentence Container */}
            <div
              id="typing-text-container"
              className={`p-6 rounded-2xl border leading-relaxed break-words mb-6 select-none ${
                isDark ? 'bg-zinc-950 border-zinc-800' : 'bg-zinc-50 border-zinc-200'
              }`}
            >
              <div className="flex flex-wrap gap-x-0.5 gap-y-2">
                {renderSentenceChars()}
              </div>
            </div>

            {/* Speedometer indicator */}
            <div className={`p-4 mb-6 rounded-2xl border flex flex-col md:flex-row md:items-center md:justify-between gap-4 transition-all ${
              isDark ? 'bg-zinc-950/40 border-zinc-800/60' : 'bg-zinc-50 border-zinc-200 shadow-sm'
            }`}>
              <div className="flex items-center space-x-3">
                <span className="text-2xl animate-pulse">
                  {currentWpm > 80 ? '🔥' : currentWpm > 55 ? '⚡' : currentWpm > 30 ? '🚗' : '🚲'}
                </span>
                <div>
                  <div className={`text-xs font-bold uppercase tracking-wider ${isDark ? 'text-zinc-400' : 'text-zinc-600'}`}>
                    {currentWpm > 80 ? 'СУПЕР ХУРДАН (SUPERSONIC JET)' : currentWpm > 55 ? 'УРАЛДААНЫ ХУРД (FORMULA RACER)' : currentWpm > 30 ? 'ДУНДАЖ ХУРД (CRUISING SPEED)' : 'ЭХЛЭГЧ ХУРД (PACING CAR)'}
                  </div>
                  <div className="text-[10px] text-zinc-500 font-mono">
                    Сонгосон тээврийн хэрэгслийн бодит хурдны үзүүлэлт
                  </div>
                </div>
              </div>
              <div className="flex-1 max-w-xs space-y-1.5">
                <div className="flex justify-between items-center text-[10px] font-mono text-zinc-500">
                  <span>0 WPM</span>
                  <span className="font-bold text-red-500">{currentWpm} WPM</span>
                  <span>120 WPM</span>
                </div>
                <div className={`h-2.5 rounded-full overflow-hidden ${isDark ? 'bg-zinc-950' : 'bg-zinc-200'}`}>
                  <motion.div
                    className={`h-full rounded-full ${
                      currentWpm > 80 ? 'bg-gradient-to-r from-red-500 to-rose-400' : currentWpm > 55 ? 'bg-gradient-to-r from-amber-500 to-yellow-400' : 'bg-gradient-to-r from-red-800 to-red-600'
                    }`}
                    animate={{ width: `${Math.min(100, (currentWpm / 120) * 100)}%` }}
                    transition={{ type: 'spring', stiffness: 60, damping: 12 }}
                  />
                </div>
              </div>
            </div>

            {/* Typing Input */}
            <div className="space-y-6">
              <input
                ref={inputRef}
                id="typeracer-input"
                type="text"
                value={inputValue}
                onChange={handleInputChange}
                onPaste={(e) => e.preventDefault()} // Block copy-paste
                disabled={isCompleted}
                placeholder={startTime === null ? "Энд дарж бичиж эхэлнэ үү..." : "Алдаагүй хурдан бичээрэй..."}
                className={`w-full p-5 text-xl rounded-2xl border-2 font-mono transition-all outline-none ${
                  isDark
                    ? 'bg-zinc-950 border-red-700/50 text-white focus:border-red-700 focus:ring-1 focus:ring-red-700 shadow-[0_0_30px_rgba(185,28,28,0.12)]'
                    : 'bg-white border-red-700/30 text-zinc-900 focus:border-red-700 focus:ring-1 focus:ring-red-700'
                }`}
                autoComplete="off"
                autoCapitalize="off"
                autoCorrect="off"
                spellCheck="false"
              />

              {/* Live Game Stats */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 font-mono">
                <div className={`bg-zinc-950/50 border rounded-2xl p-4 text-center transition-all ${isDark ? 'border-zinc-800/80' : 'border-zinc-200 shadow-sm'}`}>
                  <p className={`text-[10px] font-bold uppercase tracking-widest mb-1 ${isDark ? 'text-zinc-500' : 'text-zinc-400'}`}>WPM SPEED</p>
                  <p className="text-2xl font-black text-red-500">{currentWpm}</p>
                </div>
                <div className={`bg-zinc-950/50 border rounded-2xl p-4 text-center transition-all ${isDark ? 'border-zinc-800/80' : 'border-zinc-200 shadow-sm'}`}>
                  <p className={`text-[10px] font-bold uppercase tracking-widest mb-1 ${isDark ? 'text-zinc-500' : 'text-zinc-400'}`}>ACCURACY</p>
                  <p className="text-2xl font-black text-red-400">{Math.round(liveAccuracy)}%</p>
                </div>
                <div className={`bg-zinc-950/50 border rounded-2xl p-4 text-center transition-all ${isDark ? 'border-zinc-800/80' : 'border-zinc-200 shadow-sm'}`}>
                  <p className={`text-[10px] font-bold uppercase tracking-widest mb-1 ${isDark ? 'text-zinc-500' : 'text-zinc-400'}`}>ERRORS</p>
                  <p className={`text-2xl font-black ${isDark ? 'text-zinc-100' : 'text-zinc-900'}`}>{errorsCount}</p>
                </div>
                <div className={`bg-zinc-950/50 border rounded-2xl p-4 text-center transition-all ${isDark ? 'border-zinc-800/80' : 'border-zinc-200 shadow-sm'}`}>
                  <p className={`text-[10px] font-bold uppercase tracking-widest mb-1 ${isDark ? 'text-zinc-500' : 'text-zinc-400'}`}>TIMER REMAINING</p>
                  <p className={`text-2xl font-black flex items-center justify-center space-x-1 ${
                    (timeLimit - elapsedTime) < 30 ? 'text-rose-500 animate-pulse' : isDark ? 'text-zinc-100' : 'text-zinc-900'
                  }`}>
                    <Clock className="w-4 h-4 mr-1 text-red-500 shrink-0" />
                    <span>{(() => {
                      const rem = Math.max(0, timeLimit - elapsedTime);
                      const min = Math.floor(rem / 60);
                      const sec = Math.floor(rem % 60);
                      return `${min}:${sec < 10 ? '0' : ''}${sec}`;
                    })()}</span>
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* Finished / Summary State */}
        {status === 'finished' && (
          <motion.div
            key="finished-card"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className={`p-8 rounded-3xl border ${
              isDark ? 'bg-zinc-900 border-zinc-800' : 'bg-white border-zinc-200 shadow-md'
            }`}
          >
            {/* Header badges */}
            <div className="flex flex-col items-center justify-center text-center space-y-2 mb-8">
              <div className="p-4 rounded-full bg-red-700/10 text-red-500 animate-bounce shadow-[0_0_20px_rgba(185,28,28,0.25)]">
                <CheckCircle className="w-12 h-12" />
              </div>
              <h3 className={`font-display text-2xl font-bold uppercase tracking-wider ${isDark ? 'text-white' : 'text-zinc-900'}`}>
                УРАЛДААН ДУУСЛАА!
              </h3>
              {isMultiplayer && myPlace && (
                <div className="inline-flex items-center space-x-1.5 px-4 py-1.5 rounded-full text-xs font-bold font-mono bg-red-700/10 text-red-500 border border-red-700/20">
                  <span>🏆 Finished Place:</span>
                  <span className="text-sm">
                    {myPlace === 1 ? '1-р байр (🥇)' : myPlace === 2 ? '2-р байр (🥈)' : myPlace === 3 ? '3-р байр (🥉)' : `${myPlace}-р байр`}
                  </span>
                </div>
              )}
            </div>

            {/* Sentence Container (finished display) */}
            <div
              id="typing-text-container-finished"
              className={`p-6 rounded-2xl border leading-relaxed break-words mb-6 select-none ${
                isDark ? 'bg-zinc-950 border-zinc-800' : 'bg-zinc-50 border-zinc-200'
              }`}
            >
              <div className="flex flex-wrap gap-x-0.5 gap-y-2">
                {renderSentenceChars()}
              </div>
            </div>

            {/* Speedometer indicator / Graph */}
            <div className={`p-4 mb-6 rounded-2xl border flex flex-col md:flex-row md:items-center md:justify-between gap-4 transition-all ${
              isDark ? 'bg-zinc-950/40 border-zinc-800/60' : 'bg-zinc-50 border-zinc-200 shadow-sm'
            }`}>
              <div className="flex items-center space-x-3">
                <span className="text-2xl animate-pulse">
                  {currentWpm > 80 ? '🔥' : currentWpm > 55 ? '⚡' : currentWpm > 30 ? '🚗' : '🚲'}
                </span>
                <div>
                  <div className={`text-xs font-bold uppercase tracking-wider ${isDark ? 'text-zinc-400' : 'text-zinc-600'}`}>
                    {currentWpm > 80 ? 'СУПЕР ХУРДАН (SUPERSONIC JET)' : currentWpm > 55 ? 'УРАЛДААНЫ ХУРД (FORMULA RACER)' : currentWpm > 30 ? 'ДУНДАЖ ХУРД (CRUISING SPEED)' : 'ЭХЛЭГЧ ХУРД (PACING CAR)'}
                  </div>
                  <div className="text-[10px] text-zinc-500 font-mono">
                    Сонгосон тээврийн хэрэгслийн бодит хурдны үзүүлэлт
                  </div>
                </div>
              </div>
              <div className="flex-1 max-w-xs space-y-1.5">
                <div className="flex justify-between items-center text-[10px] font-mono text-zinc-500">
                  <span>0 WPM</span>
                  <span className="font-bold text-red-500">{currentWpm} WPM</span>
                  <span>120 WPM</span>
                </div>
                <div className={`h-2.5 rounded-full overflow-hidden ${isDark ? 'bg-zinc-950' : 'bg-zinc-200'}`}>
                  <motion.div
                    className={`h-full rounded-full ${
                      currentWpm > 80 ? 'bg-gradient-to-r from-red-500 to-rose-400' : currentWpm > 55 ? 'bg-gradient-to-r from-amber-500 to-yellow-400' : 'bg-gradient-to-r from-red-800 to-red-600'
                    }`}
                    animate={{ width: `${Math.min(100, (currentWpm / 120) * 100)}%` }}
                    transition={{ type: 'spring', stiffness: 60, damping: 12 }}
                  />
                </div>
              </div>
            </div>

            {/* Main stats display */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8 font-mono">
              <div className={`p-4 rounded-2xl border text-center ${isDark ? 'bg-zinc-950/60 border-zinc-800' : 'bg-zinc-50 border-zinc-200'}`}>
                <div className={`text-[10px] font-bold uppercase tracking-widest ${isDark ? 'text-zinc-500' : 'text-zinc-400'}`}>SPEED</div>
                <div className="text-3xl font-black text-red-500 mt-1">{currentWpm}</div>
                <div className="text-[9px] text-zinc-400 uppercase mt-1">Words Per Min</div>
              </div>

              <div className={`p-4 rounded-2xl border text-center ${isDark ? 'bg-zinc-950/60 border-zinc-800' : 'bg-zinc-50 border-zinc-200'}`}>
                <div className={`text-[10px] font-bold uppercase tracking-widest ${isDark ? 'text-zinc-500' : 'text-zinc-400'}`}>ACCURACY</div>
                <div className="text-3xl font-black text-red-400 mt-1">{Math.round(liveAccuracy)}%</div>
                <div className="text-[9px] text-zinc-400 uppercase mt-1">Accuracy</div>
              </div>

              <div className={`p-4 rounded-2xl border text-center ${isDark ? 'bg-zinc-950/60 border-zinc-800' : 'bg-zinc-50 border-zinc-200'}`}>
                <div className={`text-[10px] font-bold uppercase tracking-widest ${isDark ? 'text-zinc-500' : 'text-zinc-400'}`}>ERRORS</div>
                <div className="text-3xl font-black text-zinc-100 mt-1">{errorsCount}</div>
                <div className="text-[9px] text-zinc-400 uppercase mt-1">Typos Corrected</div>
              </div>

              <div className={`p-4 rounded-2xl border text-center ${isDark ? 'bg-zinc-950/60 border-zinc-800' : 'bg-zinc-50 border-zinc-200'}`}>
                <div className={`text-[10px] font-bold uppercase tracking-widest ${isDark ? 'text-zinc-500' : 'text-zinc-400'}`}>WORDS</div>
                <div className="text-3xl font-black text-red-500 mt-1">{totalWordsInSentence}</div>
                <div className="text-[9px] text-zinc-400 uppercase mt-1">Completed Words</div>
              </div>
            </div>

            {/* Replay action buttons */}
            <div className="flex flex-col sm:flex-row gap-3 justify-center items-center">
              <button
                id="restart-game-btn"
                onClick={onRestart}
                className="w-full sm:w-auto px-10 py-4 bg-red-700 hover:bg-red-600 text-white font-black rounded-2xl uppercase tracking-widest transition-all shadow-[0_10px_30px_rgba(185,28,28,0.25)] cursor-pointer flex items-center justify-center space-x-2"
              >
                <RotateCcw className="w-4 h-4" />
                <span>ДАХИН ТОГЛОХ (PLAY AGAIN)</span>
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
