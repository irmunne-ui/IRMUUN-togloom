export interface Player {
  id: string;
  name: string;
  emoji: string;
  progress: number; // 0 to 100
  wpm: number;
  errors: number;
  correctWordsCount: number;
  place: number; // 1, 2, 3, etc.
  isReady: boolean;
  isHost: boolean;
  finished: boolean;
  completedAt?: number;
}

export interface Lobby {
  id: string;
  name: string;
  language: 'en' | 'ja';
  difficulty?: 'easy' | 'medium' | 'hard' | 'impossible';
  players: Player[];
  status: 'waiting' | 'countdown' | 'playing' | 'finished';
  countdown: number;
  sentence: string;
  romaji?: string; // Optional romaji transcription for Japanese
}

export interface LeaderboardEntry {
  id: string;
  name: string;
  wpm: number;
  accuracy: number;
  errors: number;
  language: 'en' | 'ja';
  emoji: string;
  date: string;
}

export interface UserStats {
  gamesPlayed: number;
  averageWpm: number;
  bestWpm: number;
  averageAccuracy: number;
  totalTypos: number;
}

export interface UserAchievement {
  id: string;
  name: string;
  description: string;
  unlockedAt: string;
  badge: string; // e.g., '🏆', '🔥', '🎯'
}

export interface UserProfile {
  username: string;
  nickname: string;
  emoji: string;
  createdAt: string;
  stats: UserStats;
  achievements: UserAchievement[];
}

export interface DailyMission {
  id: string;
  type: 'games_count' | 'wpm_threshold' | 'accuracy_threshold' | 'zero_errors' | 'lang_en' | 'lang_ja' | 'diff_hard' | 'diff_medium' | 'diff_impossible';
  description: string;
  target: number;
  current: number;
  completed: boolean;
}


