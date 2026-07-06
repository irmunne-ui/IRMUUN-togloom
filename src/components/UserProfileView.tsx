import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Key, LogIn, UserPlus, LogOut, Medal, Award, BarChart3, Sparkles, User, UserCheck } from 'lucide-react';
import { UserProfile } from '../types';

interface UserProfileViewProps {
  currentUser: UserProfile | null;
  setCurrentUser: (user: UserProfile | null) => void;
  setGlobalNickname: (name: string) => void;
  setGlobalEmoji: (emoji: string) => void;
  theme: 'light' | 'dark';
  showToast: (msg: string, type: 'error' | 'success') => void;
}

const ALL_ACHIEVEMENTS = [
  { id: 'rookie-race', name: 'First Milestone', desc: 'Анхны уралдаанаа амжилттай дуусгалаа.', badge: '🏎️', title: 'Rookie' },
  { id: 'first-100-wpm', name: 'First 100 WPM', desc: 'Нэг минутанд 100-аас дээш үг бичлээ.', badge: '⚡', title: 'Speed Demon' },
  { id: 'perfect-accuracy', name: 'Perfect Score', desc: 'Ямар ч алдаагүйгээр уралдааныг дуусгалаа.', badge: '🎯', title: 'Precision Master' },
  { id: 'five-games', name: '5 Games in a Row', desc: 'Нийт 5 уралдаан амжилттай оролцлоо.', badge: '🔥', title: 'Endurance Racer' },
  { id: 'first-victory', name: "Winner's Cup", desc: 'Уралдаанд эхний байр эзэллээ.', badge: '👑', title: 'Champion' }
];

const EMOJIS = [
  "🚗", "🏎️", "🚀", "🛵", "🚲", "🦄", "🦖", "🐈", "🐕", "🛸", "🛹", "🐆", "🦈", "🦅", "🦘"
];

export default function UserProfileView({
  currentUser,
  setCurrentUser,
  setGlobalNickname,
  setGlobalEmoji,
  theme,
  showToast
}: UserProfileViewProps) {
  const isDark = theme === 'dark';
  
  // Tab within profile: login vs register
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [nickname, setNickname] = useState('');
  const [selectedEmoji, setSelectedEmoji] = useState('🏎️');
  const [loading, setLoading] = useState(false);

  // Profile Edit fields
  const [isEditing, setIsEditing] = useState(false);
  const [editNickname, setEditNickname] = useState('');
  const [editEmoji, setEditEmoji] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username || !password) {
      showToast('Мэдээллээ бүрэн бөглөнө үү!', 'error');
      return;
    }
    setLoading(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
      });
      const data = await res.json();
      if (data.success) {
        setCurrentUser(data.profile);
        setGlobalNickname(data.profile.nickname);
        setGlobalEmoji(data.profile.emoji);
        localStorage.setItem('typeracer_user', JSON.stringify(data.profile));
        showToast('Амжилттай нэвтэрлээ!', 'success');
      } else {
        showToast(data.message || 'Нэвтрэхэд алдаа гарлаа.', 'error');
      }
    } catch (err) {
      showToast('Сервертэй холбогдоход алдаа гарлаа.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username || !password) {
      showToast('Мэдээллээ бүрэн бөглөнө үү!', 'error');
      return;
    }
    setLoading(true);
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username,
          password,
          nickname: nickname || username,
          emoji: selectedEmoji
        })
      });
      const data = await res.json();
      if (data.success) {
        setCurrentUser(data.profile);
        setGlobalNickname(data.profile.nickname);
        setGlobalEmoji(data.profile.emoji);
        localStorage.setItem('typeracer_user', JSON.stringify(data.profile));
        showToast('Бүртгэл амжилттай үүслээ!', 'success');
      } else {
        showToast(data.message || 'Бүртгэл үүсгэхэд алдаа гарлаа.', 'error');
      }
    } catch (err) {
      showToast('Сервертэй холбогдоход алдаа гарлаа.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;
    try {
      const res = await fetch('/api/profile/update', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: currentUser.username,
          nickname: editNickname || currentUser.nickname,
          emoji: editEmoji || currentUser.emoji
        })
      });
      const data = await res.json();
      if (data.success) {
        setCurrentUser(data.profile);
        setGlobalNickname(data.profile.nickname);
        setGlobalEmoji(data.profile.emoji);
        localStorage.setItem('typeracer_user', JSON.stringify(data.profile));
        showToast('Профайл амжилттай шинэчлэгдлээ!', 'success');
        setIsEditing(false);
      } else {
        showToast(data.message || 'Шинэчлэхэд алдаа гарлаа.', 'error');
      }
    } catch (err) {
      showToast('Сервертэй холбогдоход алдаа гарлаа.', 'error');
    }
  };

  const handleLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem('typeracer_user');
    showToast('Амжилттай гарлаа!', 'success');
  };

  const startEditing = () => {
    if (!currentUser) return;
    setEditNickname(currentUser.nickname);
    setEditEmoji(currentUser.emoji);
    setIsEditing(true);
  };

  // Auth Card Renderer
  if (!currentUser) {
    return (
      <div className={`p-8 rounded-3xl border ${isDark ? 'bg-zinc-900/50 border-zinc-800' : 'bg-white border-zinc-200 shadow-sm'} max-w-xl mx-auto`}>
        <div className="flex space-x-4 mb-8 border-b border-zinc-200/10 pb-4">
          <button
            onClick={() => setAuthMode('login')}
            className={`flex-1 py-2.5 text-sm font-bold rounded-xl transition-all flex items-center justify-center space-x-2 ${
              authMode === 'login'
                ? isDark ? 'bg-zinc-950 text-red-400 border border-red-500/20' : 'bg-zinc-100 text-zinc-900 border border-zinc-300'
                : 'text-zinc-500 hover:text-zinc-300'
            }`}
          >
            <LogIn className="w-4 h-4" />
            <span>Нэвтрэх (Login)</span>
          </button>
          <button
            onClick={() => setAuthMode('register')}
            className={`flex-1 py-2.5 text-sm font-bold rounded-xl transition-all flex items-center justify-center space-x-2 ${
              authMode === 'register'
                ? isDark ? 'bg-zinc-950 text-red-400 border border-red-500/20' : 'bg-zinc-100 text-zinc-900 border border-zinc-300'
                : 'text-zinc-500 hover:text-zinc-300'
            }`}
          >
            <UserPlus className="w-4 h-4" />
            <span>Бүртгүүлэх (Register)</span>
          </button>
        </div>

        {authMode === 'login' ? (
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider mb-2 text-zinc-400 font-mono">
                Нэвтрэх нэр (Username)
              </label>
              <input
                type="text"
                required
                value={username}
                onChange={e => setUsername(e.target.value)}
                placeholder="Ирмүүн..."
                className={`w-full p-3.5 text-sm rounded-2xl border outline-none transition-all ${
                  isDark ? 'bg-zinc-950 border-zinc-850 text-white focus:border-red-700' : 'bg-zinc-50 border-zinc-250 text-zinc-900 focus:border-red-700'
                }`}
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider mb-2 text-zinc-400 font-mono">
                Нууц үг (Password)
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="••••••••"
                className={`w-full p-3.5 text-sm rounded-2xl border outline-none transition-all ${
                  isDark ? 'bg-zinc-950 border-zinc-850 text-white focus:border-red-700' : 'bg-zinc-50 border-zinc-250 text-zinc-900 focus:border-red-700'
                }`}
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full py-4 bg-red-700 hover:bg-red-600 active:scale-95 text-white font-black tracking-wider uppercase rounded-2xl transition-all shadow-[0_4px_20px_rgba(185,28,28,0.25)] cursor-pointer flex items-center justify-center space-x-2"
            >
              <span>{loading ? 'Уншиж байна...' : 'Нэвтрэх'}</span>
            </button>
          </form>
        ) : (
          <form onSubmit={handleRegister} className="space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider mb-2 text-zinc-400 font-mono">
                Нэвтрэх нэр (Username)
              </label>
              <input
                type="text"
                required
                value={username}
                onChange={e => setUsername(e.target.value)}
                placeholder="irmun..."
                className={`w-full p-3.5 text-sm rounded-2xl border outline-none transition-all ${
                  isDark ? 'bg-zinc-950 border-zinc-850 text-white focus:border-red-700' : 'bg-zinc-50 border-zinc-250 text-zinc-900 focus:border-red-700'
                }`}
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider mb-2 text-zinc-400 font-mono">
                Тоглоомын нэр (Display Name / Nickname)
              </label>
              <input
                type="text"
                value={nickname}
                onChange={e => setNickname(e.target.value)}
                placeholder="Racer123..."
                className={`w-full p-3.5 text-sm rounded-2xl border outline-none transition-all ${
                  isDark ? 'bg-zinc-950 border-zinc-850 text-white focus:border-red-700' : 'bg-zinc-50 border-zinc-250 text-zinc-900 focus:border-red-700'
                }`}
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider mb-2 text-zinc-400 font-mono">
                Нууц үг (Password)
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="••••••••"
                className={`w-full p-3.5 text-sm rounded-2xl border outline-none transition-all ${
                  isDark ? 'bg-zinc-950 border-zinc-850 text-white focus:border-red-700' : 'bg-zinc-50 border-zinc-250 text-zinc-900 focus:border-red-700'
                }`}
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider mb-2 text-zinc-400 font-mono">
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
                        ? 'border-red-700 bg-red-700/10 scale-105 shadow-[0_0_10px_rgba(185,28,28,0.15)]'
                        : isDark ? 'border-zinc-800 bg-zinc-950 hover:bg-zinc-800/50' : 'border-zinc-200 bg-zinc-50'
                    }`}
                  >
                    {emoji}
                  </button>
                ))}
              </div>
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full py-4 bg-red-700 hover:bg-red-600 active:scale-95 text-white font-black tracking-wider uppercase rounded-2xl transition-all shadow-[0_4px_20px_rgba(185,28,28,0.25)] cursor-pointer flex items-center justify-center space-x-2"
            >
              <span>{loading ? 'Уншиж байна...' : 'Шинээр Бүртгүүлэх'}</span>
            </button>
          </form>
        )}
      </div>
    );
  }

  // Loaded Profile View
  return (
    <div className="space-y-6">
      {/* Profile Header Header / Edit Profile Panel */}
      <div className={`p-6 rounded-3xl border ${isDark ? 'bg-zinc-900/50 border-zinc-800' : 'bg-white border-zinc-200 shadow-sm'}`}>
        {isEditing ? (
          <form onSubmit={handleUpdateProfile} className="space-y-4">
            <h3 className="text-base font-bold text-zinc-200 uppercase font-display tracking-wider">
              Профайл засварлах
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-zinc-400 mb-2 font-mono">Нийт харагдах нэр</label>
                <input
                  type="text"
                  value={editNickname}
                  onChange={e => setEditNickname(e.target.value)}
                  className={`w-full p-3 text-sm rounded-2xl border outline-none ${
                    isDark ? 'bg-zinc-950 border-zinc-800 text-white focus:border-red-700' : 'bg-zinc-50 border-zinc-200 text-zinc-900 focus:border-red-700'
                  }`}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-zinc-400 mb-2 font-mono">Тоглогчийн унаа</label>
                <div className="flex flex-wrap gap-2">
                  {EMOJIS.slice(0, 10).map((emoji) => (
                    <button
                      key={emoji}
                      type="button"
                      onClick={() => setEditEmoji(emoji)}
                      className={`text-xl p-2 rounded-xl border-2 transition-all cursor-pointer ${
                        editEmoji === emoji
                          ? 'border-red-700 bg-red-700/10 scale-105 shadow-[0_0_10px_rgba(185,28,28,0.15)]'
                          : isDark ? 'border-zinc-800 bg-zinc-950' : 'border-zinc-200 bg-zinc-50'
                      }`}
                    >
                      {emoji}
                    </button>
                  ))}
                </div>
              </div>
            </div>
            <div className="flex space-x-2 pt-2">
              <button
                type="submit"
                className="px-4 py-2 bg-red-700 text-white font-bold rounded-xl text-xs uppercase cursor-pointer hover:bg-red-600 transition-colors"
              >
                Хадгалах
              </button>
              <button
                type="button"
                onClick={() => setIsEditing(false)}
                className={`px-4 py-2 rounded-xl text-xs uppercase font-bold cursor-pointer transition-colors ${
                  isDark ? 'bg-zinc-800 text-zinc-300 hover:bg-zinc-700' : 'bg-zinc-100 text-zinc-600 hover:bg-zinc-200'
                }`}
              >
                Цуцлах
              </button>
            </div>
          </form>
        ) : (
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div className="flex items-center space-x-4">
              <div className="w-16 h-16 bg-red-700/10 border border-red-500/20 text-4xl flex items-center justify-center rounded-2xl shadow-inner">
                {currentUser.emoji}
              </div>
              <div>
                <h2 className="text-xl font-black flex items-center space-x-2 tracking-tight">
                  <span>{currentUser.nickname}</span>
                  <span className="text-xs font-bold text-red-400 bg-red-400/10 border border-red-400/20 px-2 py-0.5 rounded-full font-mono uppercase">
                    @{currentUser.username}
                  </span>
                </h2>
                <p className="text-xs text-zinc-500 font-mono mt-0.5">
                  Бүртгүүлсэн огноо: {currentUser.createdAt}
                </p>
              </div>
            </div>
            <div className="flex space-x-2">
              <button
                onClick={startEditing}
                className={`px-4 py-2 rounded-xl text-xs uppercase font-bold transition-all cursor-pointer border ${
                  isDark
                    ? 'border-zinc-800 hover:bg-zinc-850 text-zinc-200'
                    : 'border-zinc-250 hover:bg-zinc-50 text-zinc-700'
                }`}
              >
                Засварлах (Edit)
              </button>
              <button
                onClick={handleLogout}
                className="px-4 py-2 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/20 rounded-xl text-xs uppercase font-bold transition-all cursor-pointer flex items-center space-x-1"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Гарах (Logout)</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Grid of Statistics */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        {[
          { label: 'Хурдны рекорд', value: `${currentUser.stats?.bestWpm || 0} WPM`, icon: Award, color: 'text-amber-400' },
          { label: 'Дундаж хурд', value: `${currentUser.stats?.averageWpm || 0} WPM`, icon: BarChart3, color: 'text-red-400' },
          { label: 'Дундаж нарийвчлал', value: `${currentUser.stats?.averageAccuracy || 0}%`, icon: UserCheck, color: 'text-teal-400' },
          { label: 'Нийт тоглолт', value: currentUser.stats?.gamesPlayed || 0, icon: Medal, color: 'text-blue-400' },
          { label: 'Нийт алдаа', value: currentUser.stats?.totalTypos || 0, icon: User, color: 'text-pink-400' }
        ].map((stat, idx) => {
          const Icon = stat.icon;
          return (
            <div
              key={idx}
              className={`p-4 rounded-2xl border flex flex-col justify-between ${
                isDark ? 'bg-zinc-900/40 border-zinc-800' : 'bg-white border-zinc-200'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] font-mono uppercase tracking-wider text-zinc-500 font-bold">
                  {stat.label}
                </span>
                <Icon className={`w-4 h-4 ${stat.color}`} />
              </div>
              <div className="text-xl font-black font-display tracking-tight text-zinc-100">
                <span className={isDark ? 'text-zinc-100' : 'text-zinc-900'}>{stat.value}</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Achievement BADGES List */}
      <div className={`p-6 rounded-3xl border ${isDark ? 'bg-zinc-900/50 border-zinc-800' : 'bg-white border-zinc-200'}`}>
        <h3 className="text-sm font-display font-bold uppercase tracking-widest text-zinc-400 mb-6 flex items-center space-x-2">
          <Medal className="w-4 h-4 text-red-400" />
          <span>УРАЛДААНЫ АМЖИЛТУУД (Achievements & Badges)</span>
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {ALL_ACHIEVEMENTS.map((achievement) => {
            const unlocked = (currentUser.achievements || []).find(a => a.id === achievement.id);
            return (
              <div
                key={achievement.id}
                className={`p-4 rounded-2xl border transition-all flex items-center justify-between ${
                  unlocked
                    ? isDark
                      ? 'bg-zinc-950 border-red-500/20 shadow-[0_0_15px_rgba(185,28,28,0.05)]'
                      : 'bg-red-50/50 border-red-200'
                    : isDark
                      ? 'bg-zinc-900/20 border-zinc-850 opacity-40'
                      : 'bg-zinc-50/50 border-zinc-200 opacity-40'
                }`}
              >
                <div className="flex items-center space-x-4">
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-2xl border ${
                    unlocked
                      ? isDark
                        ? 'bg-red-500/10 border-red-500/20'
                        : 'bg-white border-red-200 shadow-sm'
                      : 'bg-zinc-800/20 border-zinc-700/20'
                  }`}>
                    {achievement.badge}
                  </div>
                  <div>
                    <h4 className={`text-sm font-bold flex items-center space-x-1.5 ${isDark ? 'text-zinc-100' : 'text-zinc-900'}`}>
                      <span>{achievement.name}</span>
                      <span className="text-[9px] font-mono uppercase bg-zinc-800 text-zinc-400 px-1.5 py-0.5 rounded">
                        {achievement.title}
                      </span>
                    </h4>
                    <p className="text-xs text-zinc-500 mt-1">{achievement.desc}</p>
                  </div>
                </div>

                {unlocked ? (
                  <div className="text-right">
                    <span className="text-[9px] font-mono font-semibold uppercase text-red-500 bg-red-500/10 px-2 py-1 rounded">
                      Нээгдсэн: {unlocked.unlockedAt}
                    </span>
                  </div>
                ) : (
                  <span className="text-xs font-mono text-zinc-600">🔒 Locked</span>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
