import { useState, useEffect, useRef } from 'react';
import { io, Socket } from 'socket.io-client';
import { motion, AnimatePresence } from 'motion/react';
import { Trophy, Users2, User, Sparkles, AlertCircle, RefreshCw, Languages, Medal, ArrowLeft } from 'lucide-react';

import { Player, Lobby, LeaderboardEntry, UserProfile, DailyMission } from './types';
import { EMOJIS, SOLO_SENTENCES } from './data';
import ThemeToggle from './components/ThemeToggle';
import Racetrack from './components/Racetrack';
import Leaderboard from './components/Leaderboard';
import GameBoard from './components/GameBoard';
import LobbyView from './components/LobbyView';
import UserProfileView from './components/UserProfileView';
import DailyMissions from './components/DailyMissions';

const MISSIONS_POOL: Omit<DailyMission, 'current' | 'completed'>[] = [
  { id: 'm_games_3', type: 'games_count', description: 'Ганцаарчилсан эсвэл Олон тоглогчтой 3 тоглоом дуусгах (Finish 3 games)', target: 3 },
  { id: 'm_wpm_60', type: 'wpm_threshold', description: '60-аас дээш WPM хурдтай бичих (Type over 60 WPM)', target: 60 },
  { id: 'm_wpm_80', type: 'wpm_threshold', description: '80-аас дээш WPM хурдтай бичих (Type over 80 WPM)', target: 80 },
  { id: 'm_wpm_100', type: 'wpm_threshold', description: '100-аас дээш WPM хурдтай бичих (Type over 100 WPM)', target: 100 },
  { id: 'm_acc_95', type: 'accuracy_threshold', description: '95%-иас дээш нарийвчлалтай бичих (Achieve 95% accuracy)', target: 95 },
  { id: 'm_acc_98', type: 'accuracy_threshold', description: '98%-иас дээш нарийвчлалтай бичих (Achieve 98% accuracy)', target: 98 },
  { id: 'm_zero_err', type: 'zero_errors', description: 'Алдаагүй цэвэр бичих (Play a game with 0 errors)', target: 1 },
  { id: 'm_lang_en', type: 'lang_en', description: 'Англи хэл дээр 1 тоглоом дуусгах (Type in English)', target: 1 },
  { id: 'm_lang_ja', type: 'lang_ja', description: 'Япон хэл дээр 1 тоглоом num (Type in Japanese)', target: 1 },
  { id: 'm_diff_hard', type: 'diff_hard', description: 'Хэцүү (Hard) түвшний 1 тоглоом дуусгах (Complete a Hard game)', target: 1 },
  { id: 'm_diff_impossible', type: 'diff_impossible', description: '💥 Impossible түвшний 1 тоглоом дуусгах (Complete an Impossible game)', target: 1 },
];

const getLocalDateString = () => {
  const d = new Date();
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const getOrGenerateDailyMissions = (): DailyMission[] => {
  const dateKey = getLocalDateString();
  const stored = localStorage.getItem(`daily_missions_${dateKey}`);
  if (stored) {
    try {
      return JSON.parse(stored);
    } catch (e) {
      console.error('Error parsing stored daily missions:', e);
    }
  }

  // Generate 3 random ones from pool
  const shuffled = [...MISSIONS_POOL].sort(() => 0.5 - Math.random());
  const selected = shuffled.slice(0, 3).map(m => ({
    ...m,
    current: 0,
    completed: false
  })) as DailyMission[];

  localStorage.setItem(`daily_missions_${dateKey}`, JSON.stringify(selected));

  // Clean up older keys if possible (keep it tidy)
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && key.startsWith('daily_missions_') && key !== `daily_missions_${dateKey}`) {
        localStorage.removeItem(key);
      }
    }
  } catch (e) {}

  return selected;
};

export default function App() {
  // Theme & Identity States
  const [theme, setTheme] = useState<'light' | 'dark'>('dark');
  const [activeTab, setActiveTab] = useState<'solo' | 'multiplayer' | 'profile'>('solo');
  
  // Current logged in user
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(() => {
    try {
      const stored = localStorage.getItem('typeracer_user');
      return stored ? JSON.parse(stored) : null;
    } catch (e) {
      return null;
    }
  });

  const [nickname, setNickname] = useState<string>(() => {
    try {
      const stored = localStorage.getItem('typeracer_user');
      if (stored) {
        const user = JSON.parse(stored);
        if (user && user.nickname) return user.nickname;
      }
    } catch (e) {}
    // Generate a default random nickname
    const adjectives = ['Quantum', 'Neon', 'Turbo', 'Cyber', 'Swift', 'Alpha', 'Sonic', 'Matrix'];
    const nouns = ['Runner', 'Racer', 'Typer', 'Stalker', 'Wizard', 'Driver', 'Chaser', 'Glider'];
    const randomAdj = adjectives[Math.floor(Math.random() * adjectives.length)];
    const randomNoun = nouns[Math.floor(Math.random() * nouns.length)];
    return `${randomAdj}${randomNoun}`;
  });

  const [selectedEmoji, setSelectedEmoji] = useState<string>(() => {
    try {
      const stored = localStorage.getItem('typeracer_user');
      if (stored) {
        const user = JSON.parse(stored);
        if (user && user.emoji) return user.emoji;
      }
    } catch (e) {}
    return '🏎️';
  });

  // Theme Toggler
  const toggleTheme = () => {
    setTheme(prev => (prev === 'light' ? 'dark' : 'light'));
  };

  // Socket.io Client Connection
  const [socket, setSocket] = useState<Socket | null>(null);
  const [socketConnected, setSocketConnected] = useState(false);
  const [availableLobbies, setAvailableLobbies] = useState<any[]>([]);
  const [activeLobby, setActiveLobby] = useState<Lobby | null>(null);
  const [leaderboardEntries, setLeaderboardEntries] = useState<LeaderboardEntry[]>([]);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [toastType, setToastType] = useState<'error' | 'success'>('error');

  // Solo Practice Game States
  const [soloLang, setSoloLang] = useState<'en' | 'ja'>('en');
  const [soloDifficulty, setSoloDifficulty] = useState<'easy' | 'medium' | 'hard' | 'impossible'>('medium');
  const [soloStatus, setSoloStatus] = useState<'waiting' | 'countdown' | 'playing' | 'finished'>('waiting');
  const [soloCountdown, setSoloCountdown] = useState(5);
  const [soloSentence, setSoloSentence] = useState('');
  const [soloRomaji, setSoloRomaji] = useState<string | undefined>(undefined);
  
  // Solo Player & CPU Stats
  const [soloPlayerProgress, setSoloPlayerProgress] = useState(0);
  const [soloPlayerWpm, setSoloPlayerWpm] = useState(0);
  const [soloPlayerErrors, setSoloPlayerErrors] = useState(0);
  const [soloPlayerCorrectWords, setSoloPlayerCorrectWords] = useState(0);
  const [soloPlayerPlace, setSoloPlayerPlace] = useState<number | undefined>(undefined);

  const [soloCpuProgress, setSoloCpuProgress] = useState(0);
  const [soloCpuWpm, setSoloCpuWpm] = useState(50); // Steady speeds based on difficulty
  const [soloCpuName, setSoloCpuName] = useState('🤖 CyberBot');

  // Timers and references
  const soloCountdownIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const soloCpuIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const soloStartTimeRef = useRef<number | null>(null);

  const [dailyMissions, setDailyMissions] = useState<DailyMission[]>(() => {
    return getOrGenerateDailyMissions();
  });

  // Check periodically if date has changed to refresh missions
  useEffect(() => {
    const checkDateChange = () => {
      const dateKey = getLocalDateString();
      const stored = localStorage.getItem(`daily_missions_${dateKey}`);
      if (!stored) {
        // Day changed! Regenerate missions
        setDailyMissions(getOrGenerateDailyMissions());
      }
    };
    
    const interval = setInterval(checkDateChange, 30000); // check every 30 seconds
    return () => clearInterval(interval);
  }, []);

  const updateDailyMissions = (wpm: number, errors: number, accuracy: number, lang: 'en' | 'ja', difficulty: string) => {
    setDailyMissions(prevMissions => {
      let updated = false;
      const newMissions = prevMissions.map(mission => {
        if (mission.completed) return mission;

        let newCurrent = mission.current;
        if (mission.type === 'games_count') {
          newCurrent = Math.min(mission.target, mission.current + 1);
        } else if (mission.type === 'wpm_threshold') {
          if (wpm >= mission.target) {
            newCurrent = Math.max(mission.current, Math.round(wpm));
          }
        } else if (mission.type === 'accuracy_threshold') {
          if (accuracy >= mission.target) {
            newCurrent = Math.max(mission.current, Math.round(accuracy));
          }
        } else if (mission.type === 'zero_errors') {
          if (errors === 0) {
            newCurrent = 1;
          }
        } else if (mission.type === 'lang_en') {
          if (lang === 'en') {
            newCurrent = 1;
          }
        } else if (mission.type === 'lang_ja') {
          if (lang === 'ja') {
            newCurrent = 1;
          }
        } else if (mission.type === 'diff_hard') {
          if (difficulty === 'hard') {
            newCurrent = 1;
          }
        } else if (mission.type === 'diff_medium') {
          if (difficulty === 'medium') {
            newCurrent = 1;
          }
        } else if (mission.type === 'diff_impossible') {
          if (difficulty === 'impossible') {
            newCurrent = 1;
          }
        }

        const completed = newCurrent >= mission.target;
        if (completed && !mission.completed) {
          updated = true;
          // Trigger toast
          setTimeout(() => {
            showToast(`🏆 Даалгавар биелэгдлээ: ${mission.description}`, 'success');
          }, 100);
        }

        if (newCurrent !== mission.current || completed !== mission.completed) {
          return { ...mission, current: newCurrent, completed };
        }
        return mission;
      });

      if (updated || JSON.stringify(newMissions) !== JSON.stringify(prevMissions)) {
        const dateKey = getLocalDateString();
        localStorage.setItem(`daily_missions_${dateKey}`, JSON.stringify(newMissions));
        return newMissions;
      }
      return prevMissions;
    });
  };

  // Initialize socket connection & fetch initial leaderboard
  useEffect(() => {
    // Fetch global leaderboard via HTTP
    fetch('/api/leaderboard')
      .then(res => res.json())
      .then(data => setLeaderboardEntries(data))
      .catch(err => console.error('Error fetching leaderboard:', err));

    // Initialize lazy Socket.io client
    const socketClient = io(window.location.origin);
    setSocket(socketClient);

    socketClient.on('connect', () => {
      setSocketConnected(true);
      fetchLobbies();
    });

    socketClient.on('disconnect', () => {
      setSocketConnected(false);
      setActiveLobby(null);
    });

    socketClient.on('lobby:updated', (updatedLobby: Lobby) => {
      setActiveLobby(updatedLobby);
    });

    socketClient.on('lobby:error', (errorMsg: string) => {
      showToast(errorMsg, 'error');
    });

    socketClient.on('lobby:list_changed', () => {
      fetchLobbies();
    });

    socketClient.on('leaderboard:updated', (updatedLeaderboard: LeaderboardEntry[]) => {
      setLeaderboardEntries(updatedLeaderboard);
    });

    return () => {
      socketClient.disconnect();
    };
  }, []);

  // Fetch public lobbies
  const fetchLobbies = () => {
    fetch('/api/lobbies')
      .then(res => res.json())
      .then(data => setAvailableLobbies(data))
      .catch(err => console.error('Error fetching lobbies:', err));
  };

  // Helper to show visual toast
  const showToast = (msg: string, type: 'error' | 'success' = 'error') => {
    setToastMessage(msg);
    setToastType(type);
    setTimeout(() => {
      setToastMessage(null);
    }, 4500);
  };

  // ---------------------------------------------------------------------------
  // MULTIPLAYER ACTIONS (Socket triggers)
  // ---------------------------------------------------------------------------
  const handleCreateLobby = (lobbyName: string, language: 'en' | 'ja', difficulty: 'easy' | 'medium' | 'hard' | 'impossible') => {
    if (!socket || !socketConnected) {
      showToast('Сервертэй холбогдож чадсангүй. Түр хүлээнэ үү.', 'error');
      return;
    }
    socket.emit('lobby:create', {
      name: lobbyName,
      language,
      playerName: nickname,
      playerEmoji: selectedEmoji,
      difficulty
    });
  };

  const handleJoinLobby = (lobbyId: string) => {
    if (!socket || !socketConnected) {
      showToast('Сервертэй холбогдож чадсангүй. Түр хүлээнэ үү.', 'error');
      return;
    }
    socket.emit('lobby:join', {
      lobbyId,
      playerName: nickname,
      playerEmoji: selectedEmoji
    });
  };

  const handleLeaveLobby = () => {
    if (!socket || !activeLobby) return;
    socket.emit('lobby:leave', { lobbyId: activeLobby.id });
    setActiveLobby(null);
  };

  const handleToggleReady = (isReady: boolean) => {
    if (!socket || !activeLobby) return;
    socket.emit('lobby:ready', { lobbyId: activeLobby.id, isReady });
  };

  const handleStartGame = () => {
    if (!socket || !activeLobby) return;
    socket.emit('lobby:start', { lobbyId: activeLobby.id });
  };

  const handleMultiplayerProgressUpdate = (progress: number, wpm: number, errors: number, correctWordsCount: number) => {
    if (!socket || !activeLobby) return;
    socket.emit('game:progress', {
      lobbyId: activeLobby.id,
      progress,
      wpm,
      errors,
      correctWordsCount
    });
  };

  const handleMultiplayerFinish = (wpm: number, errors: number, accuracy: number, correctWordsCount: number) => {
    // Update daily missions progress
    updateDailyMissions(wpm, errors, accuracy, activeLobby?.language || 'en', activeLobby?.difficulty || 'medium');

    if (!socket || !activeLobby) return;
    socket.emit('game:finish', {
      lobbyId: activeLobby.id,
      wpm,
      errors,
      accuracy,
      correctWordsCount
    });

    const finishedCount = activeLobby.players.filter(p => p.finished).length;
    const estimatedPlace = finishedCount + 1;

    if (currentUser) {
      fetch('/api/stats/record', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: currentUser.username,
          wpm,
          accuracy,
          errors,
          place: estimatedPlace
        })
      })
      .then(res => res.json())
      .then(data => {
        if (data.success) {
          setCurrentUser(data.profile);
          localStorage.setItem('typeracer_user', JSON.stringify(data.profile));
          if (data.newlyUnlocked && data.newlyUnlocked.length > 0) {
            data.newlyUnlocked.forEach((ach: any) => {
              showToast(`Шинэ амжилт нээгдлээ: ${ach.badge} ${ach.name}!`, 'success');
            });
          }
        }
      })
      .catch(err => console.error('Error saving stats:', err));
    }
  };

  const handleMultiplayerRestart = () => {
    if (!socket || !activeLobby) return;
    socket.emit('game:restart', { lobbyId: activeLobby.id });
  };

  // ---------------------------------------------------------------------------
  // SOLO PRACTICE MODE LOGIC
  // ---------------------------------------------------------------------------
  const startSoloPractice = () => {
    // Clear previous timers
    if (soloCountdownIntervalRef.current) clearInterval(soloCountdownIntervalRef.current);

    // Pick random sentence
    const difficultyList = SOLO_SENTENCES[soloLang];
    const list = difficultyList[soloDifficulty] || difficultyList['medium'];
    const randomIndex = Math.floor(Math.random() * list.length);
    const item = list[randomIndex];
    
    let sentenceText = '';
    let romajiText: string | undefined = undefined;

    if (typeof item === 'string') {
      sentenceText = item;
    } else {
      sentenceText = item.text;
      romajiText = item.romaji;
    }

    setSoloSentence(sentenceText);
    setSoloRomaji(romajiText);

    // Reset scores
    setSoloPlayerProgress(0);
    setSoloPlayerWpm(0);
    setSoloPlayerErrors(0);
    setSoloPlayerCorrectWords(0);
    setSoloPlayerPlace(undefined);

    // Start 5 second countdown
    setSoloStatus('countdown');
    setSoloCountdown(5);

    soloCountdownIntervalRef.current = setInterval(() => {
      setSoloCountdown(prev => {
        if (prev <= 1) {
          clearInterval(soloCountdownIntervalRef.current!);
          setSoloStatus('playing');
          // Start actual Solo Game
          soloStartTimeRef.current = Date.now();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const handleSoloProgressUpdate = (progress: number, wpm: number, errors: number, correctWordsCount: number) => {
    setSoloPlayerProgress(progress);
    setSoloPlayerWpm(wpm);
    setSoloPlayerErrors(errors);
    setSoloPlayerCorrectWords(correctWordsCount);
  };

  const handleSoloFinish = (wpm: number, errors: number, accuracy: number, correctWordsCount: number) => {
    // Update daily missions progress
    updateDailyMissions(wpm, errors, accuracy, soloLang, soloDifficulty);

    setSoloStatus('finished');

    // Determine place - without CPU, player is always 1st
    const finishedPlace = 1;
    setSoloPlayerPlace(finishedPlace);

    // Submit to global leaderboard over socket
    if (socket && socketConnected && wpm > 0) {
      socket.emit('leaderboard:submit', {
        name: nickname,
        wpm,
        accuracy,
        errors,
        language: soloLang,
        emoji: selectedEmoji
      });
    }

    if (currentUser) {
      fetch('/api/stats/record', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: currentUser.username,
          wpm,
          accuracy,
          errors,
          place: finishedPlace
        })
      })
      .then(res => res.json())
      .then(data => {
        if (data.success) {
          setCurrentUser(data.profile);
          localStorage.setItem('typeracer_user', JSON.stringify(data.profile));
          if (data.newlyUnlocked && data.newlyUnlocked.length > 0) {
            data.newlyUnlocked.forEach((ach: any) => {
              showToast(`Шинэ амжилт нээгдлээ: ${ach.badge} ${ach.name}!`, 'success');
            });
          }
        }
      })
      .catch(err => console.error('Error saving stats:', err));
    }
  };

  // Cleanup timers on destruction
  useEffect(() => {
    return () => {
      if (soloCountdownIntervalRef.current) clearInterval(soloCountdownIntervalRef.current);
      if (soloCpuIntervalRef.current) clearInterval(soloCpuIntervalRef.current);
    };
  }, []);

  const isDark = theme === 'dark';

  // Construct fake Player structures for Solo Racetrack representation
  const soloRacetrackPlayers: Player[] = [
    {
      id: 'solo-player',
      name: nickname,
      emoji: selectedEmoji,
      progress: soloPlayerProgress,
      wpm: soloPlayerWpm,
      errors: soloPlayerErrors,
      correctWordsCount: soloPlayerCorrectWords,
      place: soloPlayerPlace || 0,
      isReady: true,
      isHost: true,
      finished: soloPlayerProgress >= 100
    }
  ];

  return (
    <div
      id="app-root-container"
      className={`min-h-screen font-sans transition-colors duration-200 ${
        isDark ? 'bg-zinc-950 text-zinc-100' : 'bg-zinc-50 text-zinc-900'
      }`}
    >
      {/* Absolute Toast */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: -20, x: '-50%' }}
            animate={{ opacity: 1, y: 0, x: '-50%' }}
            exit={{ opacity: 0, y: -20, x: '-50%' }}
            className={`fixed top-5 left-1/2 -translate-x-1/2 z-50 px-5 py-3 rounded-xl border flex items-center space-x-2 text-sm shadow-xl font-mono ${
              toastType === 'error'
                ? 'bg-rose-500/10 text-rose-500 border-rose-500/30'
                : 'bg-red-500/10 text-red-500 border-red-500/30'
            }`}
          >
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{toastMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Header Row */}
      <header className={`border-b ${isDark ? 'border-zinc-900 bg-zinc-950/80' : 'border-zinc-200 bg-white/80'} backdrop-blur sticky top-0 z-40`}>
        <div className="max-w-5xl mx-auto px-4 py-3.5 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-red-700 rounded-xl flex items-center justify-center shadow-[0_0_20px_rgba(185,28,28,0.35)]">
              <span className="font-black text-white text-xl font-display">T</span>
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight uppercase font-display flex items-center space-x-1.5">
                <span>Type<span className="text-red-500">Racer</span>.io</span>
              </h1>
              <p className={`text-[9px] uppercase font-mono tracking-widest ${isDark ? 'text-zinc-500' : 'text-zinc-400'}`}>
                Бичих хурдны аварга
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-3">
            {/* Quick stats indicator */}
            <div className={`hidden sm:flex items-center space-x-2 px-3 py-1.5 rounded-xl border text-xs font-mono ${
              isDark ? 'bg-zinc-900/60 border-zinc-850' : 'bg-zinc-100 border-zinc-200'
            }`}>
              <span className={socketConnected ? 'text-red-500 font-bold' : 'text-rose-500'}>
                {socketConnected ? '● Online' : '○ Offline'}
              </span>
            </div>

            {/* Dark/Light mode toggle */}
            <ThemeToggle theme={theme} toggleTheme={toggleTheme} />
          </div>
        </div>
      </header>

      {/* Main Body */}
      <main className="max-w-5xl mx-auto px-4 py-6 space-y-6 pb-20">
        {/* Navigation Tabs (Solo Practice vs Multiplayer Tournament) */}
        {!activeLobby && (
          <div className="flex space-x-2 p-1 bg-zinc-200/50 dark:bg-zinc-900/40 rounded-2xl max-w-xl mx-auto border border-zinc-300/10">
            <button
              id="solo-tab-btn"
              onClick={() => setActiveTab('solo')}
              className={`flex-1 py-3 text-xs sm:text-sm font-bold rounded-xl transition-all cursor-pointer flex items-center justify-center space-x-2 ${
                activeTab === 'solo'
                  ? isDark
                    ? 'bg-zinc-900 text-red-400 shadow-[0_4px_15px_rgba(185,28,28,0.2)]'
                    : 'bg-white text-zinc-950 shadow-sm'
                  : isDark
                    ? 'text-zinc-400 hover:text-white'
                    : 'text-zinc-600 hover:text-zinc-950'
              }`}
            >
              <User className="w-4 h-4" />
              <span>Ганцаарчилсан (Solo)</span>
            </button>
            <button
              id="multiplayer-tab-btn"
              onClick={() => setActiveTab('multiplayer')}
              className={`flex-1 py-3 text-xs sm:text-sm font-bold rounded-xl transition-all cursor-pointer flex items-center justify-center space-x-2 ${
                activeTab === 'multiplayer'
                  ? isDark
                    ? 'bg-zinc-900 text-red-400 shadow-[0_4px_15px_rgba(185,28,28,0.2)]'
                    : 'bg-white text-zinc-950 shadow-sm'
                  : isDark
                    ? 'text-zinc-400 hover:text-white'
                    : 'text-zinc-600 hover:text-zinc-950'
              }`}
            >
              <Users2 className="w-4 h-4" />
              <span>Олон тоглогч (Multiplayer)</span>
            </button>
            <button
              id="profile-tab-btn"
              onClick={() => setActiveTab('profile')}
              className={`flex-1 py-3 text-xs sm:text-sm font-bold rounded-xl transition-all cursor-pointer flex items-center justify-center space-x-2 ${
                activeTab === 'profile'
                  ? isDark
                    ? 'bg-zinc-900 text-red-400 shadow-[0_4px_15px_rgba(185,28,28,0.2)]'
                    : 'bg-white text-zinc-950 shadow-sm'
                  : isDark
                    ? 'text-zinc-400 hover:text-white'
                    : 'text-zinc-600 hover:text-zinc-950'
              }`}
            >
              <Medal className="w-4 h-4" />
              <span>Хэрэглэгч (Profile)</span>
            </button>
          </div>
        )}

        {/* Content Box */}
        <AnimatePresence mode="wait">
          {/* Solo Practice Panel */}
          {activeTab === 'solo' && !activeLobby && (
            <motion.div
              key="solo-panel"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-6"
            >
              {/* Solo Setup Options */}
              {soloStatus === 'waiting' && (
                <div className={`p-6 rounded-3xl border ${
                  isDark ? 'bg-zinc-900/50 border-zinc-800' : 'bg-white border-zinc-200 shadow-sm'
                }`}>
                  <h3 className={`text-sm font-display font-bold uppercase tracking-widest mb-4 flex items-center space-x-2 ${isDark ? 'text-zinc-200' : 'text-zinc-800'}`}>
                    <span>⚙️ ГАНЦААРЧИЛСАН ТОГЛОЛТ (Solo Practice Setup)</span>
                  </h3>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {/* Choose Nickname */}
                    <div>
                      <label className={`block text-xs font-semibold uppercase tracking-wider mb-2 font-mono ${isDark ? 'text-zinc-500' : 'text-zinc-400'}`}>
                        Нэр (Your Name)
                      </label>
                      <input
                        id="solo-nickname-input"
                        type="text"
                        maxLength={15}
                        value={nickname}
                        onChange={(e) => setNickname(e.target.value)}
                        placeholder="Racer..."
                        className={`w-full p-3.5 text-sm rounded-2xl border outline-none transition-all ${
                          isDark
                            ? 'bg-zinc-950 border-zinc-800 text-white focus:border-red-700'
                            : 'bg-white border-zinc-250 text-zinc-900 focus:border-red-700'
                        }`}
                      />
                    </div>

                    {/* Choose Language */}
                    <div>
                      <label className={`block text-xs font-semibold uppercase tracking-wider mb-2 font-mono ${isDark ? 'text-zinc-500' : 'text-zinc-400'}`}>
                        Хэл (Language)
                      </label>
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => setSoloLang('en')}
                          className={`p-3 py-3.5 rounded-2xl border-2 text-xs font-semibold cursor-pointer transition-all ${
                            soloLang === 'en'
                              ? 'border-red-700 bg-red-700/10 text-red-400 font-bold shadow-[0_0_10px_rgba(185,28,28,0.25)]'
                              : isDark
                                ? 'border-zinc-800 bg-zinc-950 text-zinc-500'
                                : 'border-zinc-200 bg-zinc-50 text-zinc-600'
                          }`}
                        >
                          🇺🇸 English
                        </button>
                        <button
                          type="button"
                          onClick={() => setSoloLang('ja')}
                          className={`p-3 py-3.5 rounded-2xl border-2 text-xs font-semibold cursor-pointer transition-all ${
                            soloLang === 'ja'
                              ? 'border-red-700 bg-red-700/10 text-red-400 font-bold shadow-[0_0_10px_rgba(185,28,28,0.25)]'
                              : isDark
                                ? 'border-zinc-800 bg-zinc-950 text-zinc-500'
                                : 'border-zinc-200 bg-zinc-50 text-zinc-600'
                          }`}
                        >
                          🇯🇵 日本語 (Romaji)
                        </button>
                      </div>
                    </div>

                    {/* Choose Sentence Difficulty */}
                    <div className="md:col-span-1">
                      <label className={`block text-xs font-semibold uppercase tracking-wider mb-2 font-mono ${isDark ? 'text-zinc-500' : 'text-zinc-400'}`}>
                        Өгүүлбэрийн түвшин (Difficulty)
                      </label>
                      <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-2 xl:grid-cols-4 gap-2">
                        {(['easy', 'medium', 'hard', 'impossible'] as const).map((diff) => (
                          <button
                            key={diff}
                            type="button"
                            onClick={() => setSoloDifficulty(diff)}
                            className={`p-3 py-3.5 rounded-2xl border-2 text-xs font-semibold capitalize cursor-pointer transition-all ${
                              soloDifficulty === diff
                                ? 'border-red-700 bg-red-700/10 text-red-400 font-bold shadow-[0_0_10px_rgba(185,28,28,0.25)]'
                                : isDark
                                  ? 'border-zinc-800 bg-zinc-950 text-zinc-500'
                                  : 'border-zinc-200 bg-zinc-50 text-zinc-600'
                            }`}
                          >
                            {diff === 'easy' ? 'Easy' : diff === 'medium' ? 'Normal' : diff === 'hard' ? 'Hard' : '💥 Impossible'}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Chosen Emoji */}
                  <div className="mt-6">
                    <label className={`block text-xs font-semibold uppercase tracking-wider mb-2 font-mono ${isDark ? 'text-zinc-500' : 'text-zinc-400'}`}>
                      Тоглогчийн унаа (Your Vehicle Emoji)
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {EMOJIS.slice(0, 10).map((emoji) => (
                        <button
                          key={emoji}
                          type="button"
                          onClick={() => setSelectedEmoji(emoji)}
                          className={`text-xl p-2.5 rounded-xl border-2 transition-all cursor-pointer ${
                            selectedEmoji === emoji
                              ? 'border-red-700 bg-red-700/10 scale-105 shadow-[0_0_10px_rgba(185,28,28,0.25)]'
                              : isDark
                                ? 'border-zinc-800 bg-zinc-950 hover:bg-zinc-800/50'
                                : 'border-zinc-200 bg-zinc-50'
                          }`}
                        >
                          {emoji}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Play Button */}
                  <div className="mt-8 flex justify-center border-t border-zinc-200/10 dark:border-zinc-800/50 pt-6">
                    <button
                      id="start-solo-btn"
                      onClick={startSoloPractice}
                      className="w-full py-4 bg-red-700 hover:bg-red-600 active:scale-95 text-white font-black tracking-wider uppercase rounded-2xl transition-all shadow-[0_4px_20px_rgba(185,28,28,0.25)] cursor-pointer flex items-center justify-center space-x-2"
                    >
                      <Sparkles className="w-5 h-5" />
                      <span>Тоглох (Play)</span>
                    </button>
                  </div>
                </div>
              )}

              {/* Daily Missions Component */}
              {soloStatus === 'waiting' && (
                <DailyMissions missions={dailyMissions} theme={theme} />
              )}

              {/* Live Track & Gameboard for Solo play */}
              {soloStatus !== 'waiting' && (
                <div className="space-y-6">
                  {/* Exit to Lobby Button */}
                  <div className="flex justify-between items-center bg-zinc-100/60 dark:bg-zinc-950/40 px-5 py-3 rounded-2xl border border-zinc-200 dark:border-zinc-800/80">
                    <div className="flex items-center space-x-2">
                      <span className="w-2.5 h-2.5 rounded-full bg-red-500 animate-pulse" />
                      <span className="text-[10px] font-black uppercase tracking-wider text-zinc-500 font-mono">Ганцаарчилсан Дадлага (Solo Practice)</span>
                    </div>
                    <button
                      onClick={() => {
                        if (soloCountdownIntervalRef.current) clearInterval(soloCountdownIntervalRef.current);
                        setSoloStatus('waiting');
                      }}
                      className="px-4 py-2 bg-rose-500/10 hover:bg-rose-500/20 text-rose-500 hover:text-rose-400 text-xs font-bold rounded-xl transition-all border border-rose-500/20 hover:border-rose-500/30 active:scale-95 cursor-pointer flex items-center space-x-1.5"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" />
                      <span>Лобби руу буцах (Exit to Lobby)</span>
                    </button>
                  </div>

                  {/* Solo Racetrack */}
                  <Racetrack
                    players={soloRacetrackPlayers}
                    currentPlayerId="solo-player"
                    theme={theme}
                  />

                  {/* Solo GameBoard */}
                  <GameBoard
                    sentence={soloSentence}
                    romaji={soloRomaji}
                    language={soloLang}
                    difficulty={soloDifficulty}
                    status={soloStatus}
                    countdown={soloCountdown}
                    onProgressUpdate={handleSoloProgressUpdate}
                    onFinish={handleSoloFinish}
                    onRestart={startSoloPractice}
                    theme={theme}
                    isMultiplayer={false}
                  />
                </div>
              )}
            </motion.div>
          )}

          {/* Multiplayer Panel */}
          {(activeTab === 'multiplayer' || activeLobby) && (
            <motion.div
              key="multiplayer-panel"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-6"
            >
              {/* If lobby is playing, show live race course instead of Lobby layout */}
              {activeLobby && (activeLobby.status === 'playing' || activeLobby.status === 'countdown' || activeLobby.status === 'finished') ? (
                <div className="space-y-6">
                  {/* Exit to Lobby Button */}
                  <div className="flex justify-between items-center bg-zinc-100/60 dark:bg-zinc-950/40 px-5 py-3 rounded-2xl border border-zinc-200 dark:border-zinc-800/80">
                    <div className="flex items-center space-x-2">
                      <span className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-pulse" />
                      <span className="text-[10px] font-black uppercase tracking-wider text-zinc-500 font-mono">Шууд Тэмцээн (Live Multiplayer)</span>
                    </div>
                    <button
                      onClick={handleLeaveLobby}
                      className="px-4 py-2 bg-rose-500/10 hover:bg-rose-500/20 text-rose-500 hover:text-rose-400 text-xs font-bold rounded-xl transition-all border border-rose-500/20 hover:border-rose-500/30 active:scale-95 cursor-pointer flex items-center space-x-1.5"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" />
                      <span>Лобби руу буцах (Exit to Lobby)</span>
                    </button>
                  </div>

                  {/* Multiplayer Racetrack */}
                  <Racetrack
                    players={activeLobby.players}
                    currentPlayerId={socket?.id || null}
                    theme={theme}
                  />

                  {/* Multiplayer Typing Board */}
                  <GameBoard
                    sentence={activeLobby.sentence}
                    romaji={activeLobby.romaji}
                    language={activeLobby.language}
                    difficulty={activeLobby.difficulty}
                    status={activeLobby.status}
                    countdown={activeLobby.countdown}
                    onProgressUpdate={handleMultiplayerProgressUpdate}
                    onFinish={handleMultiplayerFinish}
                    onRestart={handleMultiplayerRestart}
                    theme={theme}
                    isMultiplayer={true}
                    myPlace={activeLobby.players.find(p => p.id === socket?.id)?.place}
                  />
                </div>
              ) : (
                /* Else, show normal lobby browser / setup */
                <LobbyView
                  activeLobby={activeLobby}
                  availableLobbies={availableLobbies}
                  nickname={nickname}
                  setNickname={setNickname}
                  selectedEmoji={selectedEmoji}
                  setSelectedEmoji={setSelectedEmoji}
                  onCreateLobby={handleCreateLobby}
                  onJoinLobby={handleJoinLobby}
                  onLeaveLobby={handleLeaveLobby}
                  onToggleReady={handleToggleReady}
                  onStartGame={handleStartGame}
                  theme={theme}
                  socketConnected={socketConnected}
                  onRefreshLobbies={fetchLobbies}
                />
              )}
            </motion.div>
          )}

          {/* Profile/User Accounts Panel */}
          {activeTab === 'profile' && !activeLobby && (
            <motion.div
              key="profile-panel"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-6"
            >
              <UserProfileView
                currentUser={currentUser}
                setCurrentUser={setCurrentUser}
                setGlobalNickname={setNickname}
                setGlobalEmoji={setSelectedEmoji}
                theme={theme}
                showToast={showToast}
              />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Global Leaderboards (Always rendered at bottom to keep players motivated!) */}
        <Leaderboard entries={leaderboardEntries} theme={theme} currentPlayerName={nickname} />

        {/* Bottom Status Bar */}
        <footer className={`mt-10 pt-6 border-t flex flex-col sm:flex-row justify-between items-center text-[10px] uppercase tracking-[0.15em] font-bold gap-4 ${isDark ? 'border-zinc-900 text-zinc-600' : 'border-zinc-200 text-zinc-400'}`}>
          <div className="flex flex-wrap gap-x-8 gap-y-2 justify-center">
            <span>СЕРВЕР: <span className={socketConnected ? 'text-red-500' : 'text-rose-500'}>{socketConnected ? 'ONLINE' : 'OFFLINE'}</span></span>
            <span>ХОЛБОГДСОН ХЭРЭГЛЭГЧИД: 1,248</span>
          </div>
          <div>
            <span>v2.5.0 Production Build</span>
          </div>
        </footer>
      </main>
    </div>
  );
}
