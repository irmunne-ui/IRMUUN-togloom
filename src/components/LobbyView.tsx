import React, { useState } from 'react';
import { EMOJIS } from '../data';
import { Lobby } from '../types';
import { Users, Plus, Shield, Check, Gamepad2, ArrowLeft, RefreshCw, AlertCircle, Globe } from 'lucide-react';
import { motion } from 'motion/react';

interface LobbyViewProps {
  activeLobby: Lobby | null;
  availableLobbies: any[];
  nickname: string;
  setNickname: (val: string) => void;
  selectedEmoji: string;
  setSelectedEmoji: (val: string) => void;
  onCreateLobby: (name: string, language: 'en' | 'ja', difficulty: 'easy' | 'medium' | 'hard' | 'impossible') => void;
  onJoinLobby: (lobbyId: string) => void;
  onLeaveLobby: () => void;
  onToggleReady: (isReady: boolean) => void;
  onStartGame: () => void;
  theme: 'light' | 'dark';
  socketConnected: boolean;
  onRefreshLobbies: () => void;
}

export default function LobbyView({
  activeLobby,
  availableLobbies,
  nickname,
  setNickname,
  selectedEmoji,
  setSelectedEmoji,
  onCreateLobby,
  onJoinLobby,
  onLeaveLobby,
  onToggleReady,
  onStartGame,
  theme,
  socketConnected,
  onRefreshLobbies
}: LobbyViewProps) {
  const isDark = theme === 'dark';
  
  // Local state for lobby creation modal / form
  const [lobbyName, setLobbyName] = useState('');
  const [lobbyLang, setLobbyLang] = useState<'en' | 'ja'>('en');
  const [lobbyDifficulty, setLobbyDifficulty] = useState<'easy' | 'medium' | 'hard' | 'impossible'>('medium');
  const [joinCode, setJoinCode] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const myPlayer = activeLobby?.players.find(p => p.name === nickname || p.emoji === selectedEmoji);
  const isHost = myPlayer?.isHost || false;
  const isReady = myPlayer?.isReady || false;

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nickname.trim()) {
      setErrorMsg('Уралдаанд оролцох нэрээ оруулна уу.');
      return;
    }
    setErrorMsg('');
    onCreateLobby(lobbyName || `${nickname}-ын өрөө`, lobbyLang, lobbyDifficulty);
  };

  const handleJoinDirect = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nickname.trim()) {
      setErrorMsg('Уралдаанд оролцох нэрээ оруулна уу.');
      return;
    }
    if (!joinCode.trim()) {
      setErrorMsg('Өрөөний кодыг оруулна уу.');
      return;
    }
    setErrorMsg('');
    onJoinLobby(joinCode.toUpperCase().trim());
  };

  const handleJoinLobbyList = (id: string) => {
    if (!nickname.trim()) {
      setErrorMsg('Уралдаанд оролцох нэрээ оруулна уу.');
      return;
    }
    setErrorMsg('');
    onJoinLobby(id);
  };

  return (
    <div id="lobby-view-container" className="space-y-6">
      {/* Set Nickname & Avatar Card (Rendered if not inside an active lobby) */}
      {!activeLobby && (
        <div
          className={`p-6 rounded-3xl border transition-all ${
            isDark ? 'bg-zinc-900/50 border-zinc-800' : 'bg-white border-zinc-200 shadow-sm'
          }`}
        >
          <h3 className={`text-sm font-display font-bold uppercase tracking-widest mb-4 flex items-center space-x-2 ${isDark ? 'text-zinc-200' : 'text-zinc-800'}`}>
            <span>👤 ТОГЛОГЧИЙН ТОХИРГОО (Profile Setup)</span>
          </h3>
          
          <div className="space-y-4">
            {/* Nickname input */}
            <div>
              <label className={`block text-xs font-semibold uppercase tracking-wider mb-2 font-mono ${isDark ? 'text-zinc-500' : 'text-zinc-400'}`}>
                Таны нэр (Nickname)
              </label>
              <input
                id="nickname-input"
                type="text"
                maxLength={15}
                value={nickname}
                onChange={(e) => setNickname(e.target.value)}
                placeholder="Racer..."
                className={`w-full p-3.5 rounded-2xl border-2 text-sm outline-none transition-all ${
                  isDark
                    ? 'bg-zinc-950 border-zinc-800 text-white focus:border-red-700 focus:ring-1 focus:ring-red-700'
                    : 'bg-white border-zinc-200 text-zinc-900 focus:border-red-700 focus:ring-1 focus:ring-red-700'
                }`}
              />
            </div>

            {/* Avatar emoji picker */}
            <div>
              <label className={`block text-xs font-semibold uppercase tracking-wider mb-2 font-mono ${isDark ? 'text-zinc-500' : 'text-zinc-400'}`}>
                Хүлэг сонгох (Select Vehicle)
              </label>
              <div className="flex flex-wrap gap-2">
                {EMOJIS.map((emoji) => (
                  <button
                    key={emoji}
                    type="button"
                    onClick={() => setSelectedEmoji(emoji)}
                    className={`text-xl p-2.5 rounded-xl border-2 transition-all flex items-center justify-center cursor-pointer ${
                      selectedEmoji === emoji
                        ? 'border-red-700 bg-red-700/10 scale-110 shadow-[0_0_15px_rgba(185,28,28,0.25)]'
                        : isDark
                          ? 'border-zinc-850 bg-zinc-950 hover:bg-zinc-800/50'
                          : 'border-zinc-200 bg-zinc-50 hover:bg-zinc-100'
                    }`}
                  >
                    {emoji}
                  </button>
                ))}
              </div>
            </div>

            {errorMsg && (
              <div className="flex items-center space-x-2 p-3.5 rounded-2xl bg-rose-500/10 text-rose-500 text-xs border border-rose-500/20 font-mono">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Lobby Browser & Creation (Rendered if not inside an active lobby) */}
      {!activeLobby ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Create a room */}
          <div
            className={`p-6 rounded-3xl border transition-all ${
              isDark ? 'bg-zinc-900/50 border-zinc-800' : 'bg-white border-zinc-200 shadow-sm'
            }`}
          >
            <h3 className={`text-sm font-display font-bold uppercase tracking-widest mb-4 flex items-center space-x-2 ${isDark ? 'text-zinc-200' : 'text-zinc-800'}`}>
              <Plus className="w-5 h-5 text-red-500" />
              <span>ШИНЭ ӨРӨӨ ҮҮСГЭХ (Create Lobby)</span>
            </h3>

            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label className={`block text-xs font-semibold uppercase tracking-wider mb-2 font-mono ${isDark ? 'text-zinc-500' : 'text-zinc-400'}`}>
                  Өрөөний нэр (Room Name)
                </label>
                <input
                  id="room-name-input"
                  type="text"
                  maxLength={20}
                  value={lobbyName}
                  onChange={(e) => setLobbyName(e.target.value)}
                  placeholder={`${nickname || 'Racer'}-ын өрөө`}
                  className={`w-full p-3.5 rounded-2xl border-2 text-sm outline-none transition-all ${
                    isDark
                      ? 'bg-zinc-950 border-zinc-800 text-white focus:border-red-700'
                      : 'bg-white border-zinc-200 text-zinc-900 focus:border-red-700'
                  }`}
                />
              </div>

              <div>
                <label className={`block text-xs font-semibold uppercase tracking-wider mb-2 font-mono ${isDark ? 'text-zinc-500' : 'text-zinc-400'}`}>
                  Хэлний сонголт (Language)
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setLobbyLang('en')}
                    className={`p-3.5 rounded-2xl border-2 text-xs font-semibold flex items-center justify-center space-x-2 cursor-pointer transition-all ${
                      lobbyLang === 'en'
                        ? 'border-red-700 bg-red-700/10 text-red-500 font-bold shadow-[0_0_15px_rgba(185,28,28,0.25)]'
                        : isDark
                          ? 'border-zinc-800 bg-zinc-950 text-zinc-400'
                          : 'border-zinc-200 bg-zinc-50 text-zinc-600'
                    }`}
                  >
                    <span>🇺🇸 English</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setLobbyLang('ja')}
                    className={`p-3.5 rounded-2xl border-2 text-xs font-semibold flex items-center justify-center space-x-2 cursor-pointer transition-all ${
                      lobbyLang === 'ja'
                        ? 'border-red-700 bg-red-700/10 text-red-500 font-bold shadow-[0_0_15px_rgba(185,28,28,0.25)]'
                        : isDark
                          ? 'border-zinc-800 bg-zinc-950 text-zinc-400'
                          : 'border-zinc-200 bg-zinc-50 text-zinc-600'
                    }`}
                  >
                    <span>🇯🇵 日本語 (Romaji)</span>
                  </button>
                </div>
              </div>

              <div>
                <label className={`block text-xs font-semibold uppercase tracking-wider mb-2 font-mono ${isDark ? 'text-zinc-500' : 'text-zinc-400'}`}>
                  Өгүүлбэрийн түвшин (Difficulty Level)
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {(['easy', 'medium', 'hard', 'impossible'] as const).map((diff) => (
                    <button
                      key={diff}
                      type="button"
                      onClick={() => setLobbyDifficulty(diff)}
                      className={`p-3 rounded-2xl border-2 text-xs font-semibold capitalize cursor-pointer transition-all ${
                        lobbyDifficulty === diff
                          ? 'border-red-700 bg-red-700/10 text-red-500 font-bold shadow-[0_0_15px_rgba(185,28,28,0.25)]'
                          : isDark
                            ? 'border-zinc-800 bg-zinc-950 text-zinc-400'
                            : 'border-zinc-200 bg-zinc-50 text-zinc-600'
                      }`}
                    >
                      {diff === 'easy' ? 'Easy' : diff === 'medium' ? 'Normal' : diff === 'hard' ? 'Hard' : '💥 Impossible'}
                    </button>
                  ))}
                </div>
              </div>

              <button
                id="create-room-submit-btn"
                type="submit"
                className="w-full py-4 bg-red-700 hover:bg-red-600 text-white font-black rounded-2xl uppercase tracking-widest transition-all shadow-[0_8px_25px_rgba(185,28,28,0.25)] cursor-pointer flex items-center justify-center space-x-2"
              >
                <Gamepad2 className="w-4 h-4 fill-current" />
                <span>Өрөө үүсгэх</span>
              </button>
            </form>
          </div>

          {/* Join an existing room */}
          <div
            className={`p-6 rounded-3xl border transition-all flex flex-col justify-between ${
              isDark ? 'bg-zinc-900/50 border-zinc-800' : 'bg-white border-zinc-200 shadow-sm'
            }`}
          >
            <div>
              <div className="flex items-center justify-between mb-4">
                <h3 className={`text-sm font-display font-bold uppercase tracking-widest flex items-center space-x-2 ${isDark ? 'text-zinc-200' : 'text-zinc-800'}`}>
                  <Users className="w-5 h-5 text-red-500" />
                  <span>ИДЭВХТЭЙ ӨРӨӨНҮҮД (Active Lobbies)</span>
                </h3>
                <button
                  type="button"
                  onClick={onRefreshLobbies}
                  className={`p-2 rounded-xl border transition-all cursor-pointer ${
                    isDark
                      ? 'bg-zinc-950 border-zinc-800 text-zinc-400 hover:text-white'
                      : 'bg-zinc-50 border-zinc-200 text-zinc-600 hover:bg-zinc-100'
                  }`}
                  title="Refresh Lobbies"
                >
                  <RefreshCw className="w-4 h-4" />
                </button>
              </div>

              {/* Direct Code Join */}
              <form onSubmit={handleJoinDirect} className="flex gap-2 mb-4">
                <input
                  id="join-code-input"
                  type="text"
                  maxLength={6}
                  value={joinCode}
                  onChange={(e) => setJoinCode(e.target.value)}
                  placeholder="ӨРӨӨНИЙ КОД (e.g. XY72)"
                  className={`flex-1 p-3.5 text-xs font-mono font-bold rounded-2xl border-2 outline-none transition-all ${
                    isDark
                      ? 'bg-zinc-950 border-zinc-800 text-white focus:border-red-700'
                      : 'bg-white border-zinc-200 text-zinc-900 focus:border-red-700'
                  }`}
                />
                <button
                  id="join-code-btn"
                  type="submit"
                  className="px-6 bg-red-700 hover:bg-red-600 text-white font-black rounded-2xl uppercase tracking-wider text-xs cursor-pointer transition-all active:scale-98 shadow-[0_4px_15px_rgba(185,28,28,0.25)]"
                >
                  Холбогдох
                </button>
              </form>

              {/* Lobbies List */}
              <div className="space-y-2 max-h-[160px] overflow-y-auto pr-1">
                {availableLobbies.length === 0 ? (
                  <div className="text-center py-6">
                    <p className={`text-xs ${isDark ? 'text-zinc-500' : 'text-zinc-400'}`}>
                      Идэвхтэй өрөө олдсонгүй. Дээрх цэсээр шинэ өрөө үүсгээрэй!
                    </p>
                  </div>
                ) : (
                  availableLobbies.map((lobby) => (
                    <div
                      key={lobby.id}
                      id={`lobby-item-${lobby.id}`}
                      className={`p-3.5 rounded-2xl border flex items-center justify-between text-xs transition-all ${
                        isDark
                          ? 'bg-zinc-950 border-zinc-800/80 hover:border-zinc-700'
                          : 'bg-zinc-50 border-zinc-200 hover:bg-zinc-100'
                      }`}
                    >
                      <div className="space-y-1">
                        <div className="flex items-center space-x-2">
                          <span className={`font-bold ${isDark ? 'text-zinc-200' : 'text-zinc-800'}`}>
                            {lobby.name}
                          </span>
                          <span className="font-mono text-[9px] px-1.5 py-0.5 bg-red-700/10 text-red-500 rounded-md font-bold border border-red-700/20">
                            {lobby.id}
                          </span>
                        </div>
                        <div className="flex items-center space-x-2 text-[10px] text-zinc-400">
                          <span className="flex items-center space-x-0.5">
                            <Globe className="w-3.5 h-3.5 text-zinc-500" />
                            <span>{lobby.language === 'en' ? 'English' : 'Japanese'}</span>
                          </span>
                          <span>•</span>
                          <span className="capitalize text-red-400 font-semibold">{lobby.difficulty || 'medium'}</span>
                          <span>•</span>
                          <span>{lobby.playerCount}/8 players</span>
                        </div>
                      </div>

                      <button
                        id={`join-lobby-btn-${lobby.id}`}
                        onClick={() => handleJoinLobbyList(lobby.id)}
                        className="px-4 py-2 bg-zinc-850 hover:bg-red-700 dark:bg-zinc-800 hover:dark:bg-red-700 hover:dark:text-white text-white rounded-xl transition-colors font-bold text-xs cursor-pointer"
                      >
                        Орох
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className={`mt-4 pt-4 border-t text-[10px] text-center font-mono ${isDark ? 'border-zinc-800/60 text-zinc-600' : 'border-zinc-200 text-zinc-400'}`}>
              Socket.io Холболт: {socketConnected ? (
                <span className="text-red-500 font-bold">Холбогдсон</span>
              ) : (
                <span className="text-rose-500 font-bold">Холбогдоогүй</span>
              )}
            </div>
          </div>
        </div>
      ) : (
        /* Inside Active Room (Lobby Lobby Panel) */
        <motion.div
          id="active-lobby-view"
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          className={`p-6 rounded-3xl border ${
            isDark ? 'bg-zinc-900/50 border-zinc-800' : 'bg-white border-zinc-200 shadow-sm'
          }`}
        >
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 mb-6 border-b border-zinc-200 dark:border-zinc-800/60 gap-3">
            <div className="space-y-1">
              <button
                id="leave-lobby-btn"
                onClick={onLeaveLobby}
                className={`inline-flex items-center space-x-1.5 text-xs hover:underline cursor-pointer mb-1 ${
                  isDark ? 'text-zinc-400 hover:text-white' : 'text-zinc-500 hover:text-zinc-950'
                }`}
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Өрөөнөөс гарах (Leave)</span>
              </button>
              <div className="flex items-center space-x-2">
                <h3 className={`text-xl font-bold ${isDark ? 'text-white' : 'text-zinc-900'}`}>
                  {activeLobby.name}
                </h3>
                <span className="font-mono text-xs font-bold px-2 py-0.5 bg-red-700/10 text-red-500 border border-red-700/20 rounded-md">
                  КОД: {activeLobby.id}
                </span>
              </div>
              <p className={`text-xs ${isDark ? 'text-zinc-400' : 'text-zinc-500'}`}>
                Төрөл: <span className="font-semibold">{activeLobby.language === 'en' ? 'Англи өгүүлбэр (English)' : 'Япон өгүүлбэр (Japanese)'}</span>
              </p>
            </div>

            {/* Action buttons */}
            <div className="flex items-center space-x-3">
              {/* Ready toggle */}
              <button
                id="ready-toggle-btn"
                onClick={() => onToggleReady(!isReady)}
                className={`px-5 py-3 rounded-2xl font-black text-xs uppercase tracking-wider transition-all shadow-md flex items-center space-x-2 cursor-pointer active:scale-98 ${
                  isReady
                    ? 'bg-red-700 text-white hover:bg-red-600 shadow-[0_4px_15px_rgba(185,28,28,0.25)]'
                    : isDark
                      ? 'bg-zinc-850 border border-zinc-800 hover:bg-zinc-800 text-zinc-300'
                      : 'bg-zinc-100 border border-zinc-200 hover:bg-zinc-200 text-zinc-700'
                }`}
              >
                {isReady ? <Check className="w-4 h-4" /> : <Gamepad2 className="w-4 h-4" />}
                <span>{isReady ? 'Бэлэн байна' : 'Бэлэн болох'}</span>
              </button>

              {/* Host Start Game (only if we are the host and at least one other player is ready) */}
              {isHost && (
                <button
                  id="host-start-game-btn"
                  onClick={onStartGame}
                  className="px-5 py-3 bg-red-700 hover:bg-red-600 text-white font-black rounded-2xl text-xs uppercase tracking-wider transition-all shadow-[0_4px_15px_rgba(185,28,28,0.25)] cursor-pointer active:scale-98"
                >
                  Уралдааныг эхлүүлэх
                </button>
              )}
            </div>
          </div>

          {/* Player Grid inside Lobby */}
          <div>
            <h4 className={`text-xs font-semibold uppercase tracking-wider mb-4 font-mono ${isDark ? 'text-zinc-500' : 'text-zinc-400'}`}>
              УРАЛДААНД ОРОЛЦОГЧИД ({activeLobby.players.length}/8 players)
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {activeLobby.players.map((player) => (
                <div
                  key={player.id}
                  id={`lobby-player-${player.id}`}
                  className={`p-4 rounded-2xl border relative transition-all ${
                    player.id === myPlayer?.id
                      ? isDark
                        ? 'border-red-500/50 bg-red-500/5'
                        : 'border-red-500/30 bg-red-500/2'
                      : isDark
                        ? 'border-zinc-800 bg-zinc-950'
                        : 'border-zinc-200 bg-zinc-50'
                  }`}
                >
                  <div className="flex items-center space-x-3">
                    <span className="text-3xl select-none" role="img" aria-label="car">
                      {player.emoji}
                    </span>
                    <div className="space-y-0.5">
                      <div className="flex items-center space-x-1.5">
                        <span className={`font-semibold text-sm ${isDark ? 'text-white' : 'text-zinc-900'}`}>
                          {player.name}
                        </span>
                        {player.isHost && (
                          <Shield className="w-3.5 h-3.5 text-red-500 shrink-0 shadow-[0_0_8px_rgba(185,28,28,0.35)]" title="Room Host" />
                        )}
                      </div>
                      <span className={`text-[10px] font-mono ${player.isReady ? 'text-red-500' : 'text-zinc-400'}`}>
                        {player.isReady ? '● Бэлэн' : '○ Бэлтгэж байна'}
                      </span>
                    </div>
                  </div>

                  {/* Ready checkmark indicator */}
                  {player.isReady && (
                    <div className="absolute top-2 right-2 p-1 bg-red-700 text-white rounded-full shadow-[0_0_10px_rgba(185,28,28,0.35)]">
                      <Check className="w-3 h-3" />
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
}
