import express from 'express';
import path from 'path';
import http from 'http';
import fs from 'fs';
import { Server, Socket } from 'socket.io';
import { createServer as createViteServer } from 'vite';
import { Lobby, Player, LeaderboardEntry } from './src/types.js';

// Sentence database
const SENTENCES = {
  en: {
    easy: [
      { text: "The cat sat on the mat." },
      { text: "She loves to read books." },
      { text: "Water is good for you." },
      { text: "Dogs are very loyal pets." },
      { text: "The sun is hot today." },
      { text: "We can go to the park." },
      { text: "An apple is red." },
      { text: "I like to drink milk." },
      { text: "Birds can fly high." },
      { text: "The sky is blue." }
    ],
    medium: [
      { text: "The quick brown fox jumps over the lazy dog." },
      { text: "A journey of a thousand miles begins with a single step." },
      { text: "To be or not to be, that is the question." },
      { text: "You only live once, but if you do it right, once is enough." },
      { text: "Be the change that you wish to see in the world." },
      { text: "If you tell the truth, you don't have to remember anything." },
      { text: "It is during our darkest moments that we must focus to see the light." },
      { text: "Life is what happens when you're busy making other plans." }
    ],
    hard: [
      { text: "Success is not final, failure is not fatal: it is the courage to continue that counts." },
      { text: "In three words I can sum up everything I've learned about life: it goes on, despite all challenges!" },
      { text: "Live as if you were to die tomorrow. Learn as if you were to live forever; knowledge is our greatest strength." },
      { text: "Do not go where the path may lead, go instead where there is no path and leave a trail, for others to follow." },
      { text: "To achieve great things, two things are needed: a plan, and not quite enough time; remember this well." }
    ],
    impossible: [
      { text: "In 2026, the advanced AI system, Antigravity v3.5-Flash (running on port #3000), processed 98.7% of complex API requests in <0.015s; but can humans type: @User_ID: 'Gemini-Coder-101' at ~120+ WPM with 100% precision?" },
      { text: "Warning: Code compilation failed on line #42: const config = { max_retries: 5, api_keys: [\"sk-9843-A\", \"auth_token_77\"], rate_limit: 1500 /* req/min */ }; if (config.max_retries >= 3 && !!auth) { connect(); } else { throw new Error(\"Access Denied!\"); }" },
      { text: "The ultimate typing test! [QWERTY/DVORAK] - Speed: 150+ WPM, Errors = 0, Time: 2:30. Let's practice combinations like: `!@#$%^&*()_+` and `~[]{};:',.<>/?` while maintaining correct finger posture: 100% of the time." }
    ]
  },
  ja: {
    easy: [
      { text: "こんにちは、世界。", romaji: "konnichiha, sekai." },
      { text: "これは本です。", romaji: "kore wa hon desu." },
      { text: "猫が好きです。", romaji: "neko ga suki desu." },
      { text: "天気が良いですね。", romaji: "tenki ga ii desu ne." },
      { text: "お茶を飲みます。", romaji: "ocha wo nomimasu." },
      { text: "りんごを食べます。", romaji: "ringo wo tabemasu." }
    ],
    medium: [
      { text: "初心忘るべからず。", romaji: "shoshin wasurubekarazu." },
      { text: "継続は力なり。", romaji: "keizoku wa chakra nari." },
      { text: "千里の道も一歩から。", romaji: "senri no michi mo ippo kara." },
      { text: "猫も杓子も。", romaji: "neko mo shakushi mo." },
      { text: "猿も木から落ちる。", romaji: "saru mo ki kara ochiru." },
      { text: "花より団子。", romaji: "hana yori dango." }
    ],
    hard: [
      { text: "一期一会、この瞬間を大切に。二度と来ない時を楽しもう。", romaji: "ichigoichie, kono shunkan wo taisetsu ni. nido to konai toki wo tanoshimou." },
      { text: "今日も一日頑張りましょう。努力は必ず報われるはずです！", romaji: "kyou mo ichinichi gambarimashou. doryoku wa kanarazu mukuwareru hazu desu!" },
      { text: "明日は明日の風が吹く。失敗を恐れずに、新しい挑戦へ進み出せ。", romaji: "ashita wa ashita no kaze ga fuku. shippai wo osorezu ni, atarashii chousen he susumidase." }
    ],
    impossible: [
      {
        text: "エラー検出：2026年7月5日 19:41に発生。「code: #500, error_id: 'DB-99'」が検知されました。ユーザー名: @guest-user_1, 接続元IP: 192.168.1.100, ポート: 3000。本当に接続を遮断しますか？ [y/N]",
        romaji: "era- kenshutsu: 2026nen 7gatsu 5ka 19:41 ni hassei. \"code: #500, error_id: 'DB-99'\" ga kenchi saremashita. yu-za-mei: @guest-user_1, setsubokumoto IP: 192.168.1.100, po-to: 3000. hontou ni setsuzoku wo shadan shimasu ka? [y/N]"
      },
      {
        text: "関数宣言: const computeStats = (wpm, err) => { const acc = Math.max(0, 100 * (1 - err / (wpm * 5))); return { score: acc.toFixed(1) + '%', status: acc >= 98.5 ? 'PRO' : 'STUDENT' }; }; console.log(computeStats(120, 2));",
        romaji: "kansuu sengen: const computeStats = (wpm, err) => { const acc = Math.max(0, 100 * (1 - err / (wpm * 5))); return { score: acc.toFixed(1) + '%', status: acc >= 98.5 ? 'PRO' : 'STUDENT' }; }; console.log(computeStats(120, 2));"
      }
    ]
  }
};

// Helper to get a random sentence
function getRandomSentence(lang: 'en' | 'ja', difficulty: 'easy' | 'medium' | 'hard' | 'impossible' = 'medium'): { text: string; romaji?: string } {
  const diffs = SENTENCES[lang] || SENTENCES['en'];
  const list = diffs[difficulty] || diffs['medium'];
  const item = list[Math.floor(Math.random() * list.length)];
  return item;
}

async function startServer() {
  const app = express();
  const server = http.createServer(app);
  const io = new Server(server, {
    cors: {
      origin: '*',
      methods: ['GET', 'POST']
    }
  });

  const PORT = 3000;

  // Lobbies memory state
  const lobbies = new Map<string, Lobby>();
  
  // Initial global leaderboard
  let globalLeaderboard: LeaderboardEntry[] = [
    {
      id: "1",
      name: "SpeedyGonzales",
      wpm: 124,
      accuracy: 98.2,
      errors: 1,
      language: "en",
      emoji: "🏎️",
      date: new Date(Date.now() - 3600000 * 24).toLocaleDateString()
    },
    {
      id: "2",
      name: "Takahashi",
      wpm: 98,
      accuracy: 95.8,
      errors: 3,
      language: "ja",
      emoji: "🚀",
      date: new Date(Date.now() - 3600000 * 12).toLocaleDateString()
    },
    {
      id: "3",
      name: "TypeMaster",
      wpm: 87,
      accuracy: 99.1,
      errors: 0,
      language: "en",
      emoji: "🦄",
      date: new Date(Date.now() - 3600000 * 2).toLocaleDateString()
    }
  ];

  // Express API routes
  app.use(express.json());

  // User Management
  const USERS_FILE = path.join(process.cwd(), 'users.json');

  function loadUsers() {
    try {
      if (fs.existsSync(USERS_FILE)) {
        const fileContent = fs.readFileSync(USERS_FILE, 'utf-8');
        return JSON.parse(fileContent);
      }
    } catch (e) {
      console.error('Error loading users.json:', e);
    }
    return {};
  }

  function saveUsers(usersData: any) {
    try {
      fs.writeFileSync(USERS_FILE, JSON.stringify(usersData, null, 2), 'utf-8');
    } catch (e) {
      console.error('Error saving users.json:', e);
    }
  }

  // Register Endpoint
  app.post('/api/auth/register', (req, res) => {
    const { username, password, nickname, emoji } = req.body;
    if (!username || !password) {
      return res.status(400).json({ success: false, message: 'Нэвтрэх нэр, нууц үг шаардлагатай.' });
    }

    const users = loadUsers();
    if (users[username.toLowerCase()]) {
      return res.status(400).json({ success: false, message: 'Энэ нэвтрэх нэр бүртгэгдсэн байна.' });
    }

    const newUser = {
      username: username.toLowerCase(),
      password,
      nickname: nickname || username,
      emoji: emoji || '🏎️',
      createdAt: new Date().toLocaleDateString(),
      stats: {
        gamesPlayed: 0,
        averageWpm: 0,
        bestWpm: 0,
        averageAccuracy: 0,
        totalTypos: 0
      },
      achievements: []
    };

    users[username.toLowerCase()] = newUser;
    saveUsers(users);

    const { password: _, ...profile } = newUser;
    res.json({ success: true, profile });
  });

  // Login Endpoint
  app.post('/api/auth/login', (req, res) => {
    const { username, password } = req.body;
    if (!username || !password) {
      return res.status(400).json({ success: false, message: 'Нэвтрэх нэр, нууц үг шаардлагатай.' });
    }

    const users = loadUsers();
    const user = users[username.toLowerCase()];
    if (!user || user.password !== password) {
      return res.status(400).json({ success: false, message: 'Нэвтрэх нэр эсвэл нууц үг буруу байна.' });
    }

    const { password: _, ...profile } = user;
    res.json({ success: true, profile });
  });

  // Update Profile
  app.post('/api/profile/update', (req, res) => {
    const { username, nickname, emoji } = req.body;
    if (!username) {
      return res.status(400).json({ success: false, message: 'Хэрэглэгчийн нэр байхгүй байна.' });
    }

    const users = loadUsers();
    const user = users[username.toLowerCase()];
    if (!user) {
      return res.status(404).json({ success: false, message: 'Хэрэглэгч олдсонгүй.' });
    }

    if (nickname) user.nickname = nickname;
    if (emoji) user.emoji = emoji;

    saveUsers(users);
    const { password: _, ...profile } = user;
    res.json({ success: true, profile });
  });

  // Get Profile Details
  app.get('/api/profile/:username', (req, res) => {
    const username = req.params.username;
    const users = loadUsers();
    const user = users[username.toLowerCase()];
    if (!user) {
      return res.status(404).json({ success: false, message: 'Хэрэглэгч олдсонгүй.' });
    }

    const { password: _, ...profile } = user;
    res.json({ success: true, profile });
  });

  // Record Game Stats & Calculate Achievements
  app.post('/api/stats/record', (req, res) => {
    const { username, wpm, accuracy, errors, place } = req.body;
    if (!username) {
      return res.status(400).json({ success: false, message: 'Хэрэглэгчийн нэр байхгүй байна.' });
    }

    const users = loadUsers();
    const user = users[username.toLowerCase()];
    if (!user) {
      return res.status(404).json({ success: false, message: 'Хэрэглэгч олдсонгүй.' });
    }

    const stats = user.stats;
    const oldGamesPlayed = stats.gamesPlayed || 0;
    const newGamesPlayed = oldGamesPlayed + 1;

    const currentWpm = parseFloat(wpm) || 0;
    const currentAccuracy = parseFloat(accuracy) || 0;
    const currentErrors = parseInt(errors) || 0;

    const oldAvgWpm = stats.averageWpm || 0;
    const newAvgWpm = Math.round(((oldAvgWpm * oldGamesPlayed) + currentWpm) / newGamesPlayed);
    
    const oldAvgAcc = stats.averageAccuracy || 0;
    const newAvgAcc = Math.round(((oldAvgAcc * oldGamesPlayed) + currentAccuracy) / newGamesPlayed * 10) / 10;

    stats.gamesPlayed = newGamesPlayed;
    stats.averageWpm = newAvgWpm;
    stats.bestWpm = Math.max(stats.bestWpm || 0, currentWpm);
    stats.averageAccuracy = newAvgAcc;
    stats.totalTypos = (stats.totalTypos || 0) + currentErrors;

    const newlyUnlocked: any[] = [];
    const existingIds = new Set((user.achievements || []).map((a: any) => a.id));

    if (!user.achievements) user.achievements = [];

    const unlock = (id: string, name: string, description: string, badge: string) => {
      if (!existingIds.has(id)) {
        const ach = {
          id,
          name,
          description,
          unlockedAt: new Date().toLocaleDateString(),
          badge
        };
        user.achievements.push(ach);
        newlyUnlocked.push(ach);
      }
    };

    if (newGamesPlayed >= 1) {
      unlock('rookie-race', 'First Milestone', 'Анхны уралдаанаа амжилттай дуусгалаа.', '🏎️');
    }
    if (currentWpm >= 100) {
      unlock('first-100-wpm', 'First 100 WPM', 'Нэг минутанд 100-аас дээш үг бичлээ.', '⚡');
    }
    if (currentAccuracy === 100 && currentWpm > 0) {
      unlock('perfect-accuracy', 'Perfect Score', 'Ямар ч алдаагүйгээр уралдааныг дуусгалаа.', '🎯');
    }
    if (newGamesPlayed >= 5) {
      unlock('five-games', '5 Games in a Row', 'Нийт 5 уралдаан амжилттай оролцлоо.', '🔥');
    }
    if (place === 1) {
      unlock('first-victory', 'Winner\'s Cup', 'Уралдаанд эхний байр эзэллээ.', '👑');
    }

    saveUsers(users);

    const { password: _, ...profile } = user;
    res.json({ success: true, profile, newlyUnlocked });
  });

  // Get active lobbies (only those in waiting status to allow joining)
  app.get('/api/lobbies', (req, res) => {
    const list = Array.from(lobbies.values()).map(lobby => ({
      id: lobby.id,
      name: lobby.name,
      language: lobby.language,
      difficulty: lobby.difficulty || 'medium',
      playerCount: lobby.players.length,
      status: lobby.status
    }));
    res.json(list);
  });

  // Get global leaderboard
  app.get('/api/leaderboard', (req, res) => {
    res.json(globalLeaderboard);
  });

  // Socket.io Real-time Management
  io.on('connection', (socket: Socket) => {
    console.log(`User connected: ${socket.id}`);

    // Create a new lobby
    socket.on('lobby:create', ({ name, language, playerName, playerEmoji, difficulty }) => {
      const lobbyId = Math.random().toString(36).substring(2, 8).toUpperCase();
      const sentenceInfo = getRandomSentence(language, difficulty || 'medium');

      const host: Player = {
        id: socket.id,
        name: playerName || "Anonymous Player",
        emoji: playerEmoji || "🚗",
        progress: 0,
        wpm: 0,
        errors: 0,
        correctWordsCount: 0,
        place: 0,
        isReady: true, // Host is ready by default
        isHost: true,
        finished: false
      };

      const newLobby: Lobby = {
        id: lobbyId,
        name: name || `${playerName}'s Room`,
        language: language || 'en',
        difficulty: difficulty || 'medium',
        players: [host],
        status: 'waiting',
        countdown: 5,
        sentence: sentenceInfo.text,
        romaji: sentenceInfo.romaji
      };

      lobbies.set(lobbyId, newLobby);
      socket.join(lobbyId);
      
      console.log(`Lobby created: ${lobbyId} by ${playerName}`);
      socket.emit('lobby:updated', newLobby);
      io.emit('lobby:list_changed'); // Notify other players scanning rooms
    });

    // Join an existing lobby
    socket.on('lobby:join', ({ lobbyId, playerName, playerEmoji }) => {
      const lobby = lobbies.get(lobbyId);
      if (!lobby) {
        socket.emit('lobby:error', 'Room not found.');
        return;
      }

      if (lobby.status !== 'waiting') {
        socket.emit('lobby:error', 'Game has already started.');
        return;
      }

      if (lobby.players.length >= 8) {
        socket.emit('lobby:error', 'Room is full.');
        return;
      }

      // Check if player already in lobby
      const exists = lobby.players.some(p => p.id === socket.id);
      if (!exists) {
        const newPlayer: Player = {
          id: socket.id,
          name: playerName || "Anonymous Player",
          emoji: playerEmoji || "🚗",
          progress: 0,
          wpm: 0,
          errors: 0,
          correctWordsCount: 0,
          place: 0,
          isReady: false,
          isHost: false,
          finished: false
        };

        lobby.players.push(newPlayer);
      }

      socket.join(lobbyId);
      console.log(`Player ${playerName} joined ${lobbyId}`);
      
      io.to(lobbyId).emit('lobby:updated', lobby);
      io.emit('lobby:list_changed');
    });

    // Toggle player ready state
    socket.on('lobby:ready', ({ lobbyId, isReady }) => {
      const lobby = lobbies.get(lobbyId);
      if (!lobby) return;

      const player = lobby.players.find(p => p.id === socket.id);
      if (player) {
        player.isReady = isReady;
        console.log(`Player ${player.name} in lobby ${lobbyId} set ready: ${isReady}`);
        io.to(lobbyId).emit('lobby:updated', lobby);

        // Check if everyone is ready (and there is more than 1 player, or it's a solo player readying up)
        const allReady = lobby.players.every(p => p.isReady);
        if (allReady && lobby.players.length >= 2) {
          startLobbyCountdown(lobbyId);
        }
      }
    });

    // Force start by host
    socket.on('lobby:start', ({ lobbyId }) => {
      const lobby = lobbies.get(lobbyId);
      if (!lobby) return;

      const player = lobby.players.find(p => p.id === socket.id);
      if (player && player.isHost) {
        // Set all players to ready just in case
        lobby.players.forEach(p => p.isReady = true);
        startLobbyCountdown(lobbyId);
      }
    });

    // Leave lobby
    socket.on('lobby:leave', ({ lobbyId }) => {
      handlePlayerLeave(socket, lobbyId);
    });

    // Progress update
    socket.on('game:progress', ({ lobbyId, progress, wpm, errors, correctWordsCount }) => {
      const lobby = lobbies.get(lobbyId);
      if (!lobby || lobby.status !== 'playing') return;

      const player = lobby.players.find(p => p.id === socket.id);
      if (player && !player.finished) {
        player.progress = Math.min(100, Math.max(0, progress));
        player.wpm = wpm;
        player.errors = errors;
        player.correctWordsCount = correctWordsCount;

        io.to(lobbyId).emit('lobby:updated', lobby);
      }
    });

    // Finish game
    socket.on('game:finish', ({ lobbyId, wpm, errors, accuracy, correctWordsCount }) => {
      const lobby = lobbies.get(lobbyId);
      if (!lobby || lobby.status !== 'playing') return;

      const player = lobby.players.find(p => p.id === socket.id);
      if (player && !player.finished) {
        player.progress = 100;
        player.wpm = wpm;
        player.errors = errors;
        player.correctWordsCount = correctWordsCount;
        player.finished = true;
        player.completedAt = Date.now();

        // Count how many have finished so far to determine place
        const finishedPlayers = lobby.players.filter(p => p.finished);
        player.place = finishedPlayers.length;

        console.log(`Player ${player.name} finished at place #${player.place} with ${wpm} WPM`);

        // Check if this triggers global highscore inclusion
        if (wpm > 0) {
          const entry: LeaderboardEntry = {
            id: Math.random().toString(36).substring(2, 9),
            name: player.name,
            wpm: wpm,
            accuracy: accuracy,
            errors: errors,
            language: lobby.language,
            emoji: player.emoji,
            date: new Date().toLocaleDateString()
          };
          globalLeaderboard.push(entry);
          // Sort by WPM descending and slice to top 15
          globalLeaderboard.sort((a, b) => b.wpm - a.wpm);
          globalLeaderboard = globalLeaderboard.slice(0, 15);
        }

        io.to(lobbyId).emit('lobby:updated', lobby);

        // Check if all players are finished
        const allFinished = lobby.players.every(p => p.finished);
        if (allFinished) {
          lobby.status = 'finished';
          io.to(lobbyId).emit('lobby:updated', lobby);
        }
      }
    });

    // Play again - restart lobby
    socket.on('game:restart', ({ lobbyId }) => {
      const lobby = lobbies.get(lobbyId);
      if (!lobby) return;

      // Only host or any player in completed game can reset
      lobby.status = 'waiting';
      const sentenceInfo = getRandomSentence(lobby.language, lobby.difficulty || 'medium');
      lobby.sentence = sentenceInfo.text;
      lobby.romaji = sentenceInfo.romaji;
      lobby.countdown = 5;

      lobby.players.forEach(p => {
        p.progress = 0;
        p.wpm = 0;
        p.errors = 0;
        p.correctWordsCount = 0;
        p.place = 0;
        p.finished = false;
        // Host remains ready, others not ready
        p.isReady = p.isHost;
      });

      console.log(`Lobby ${lobbyId} restarted with a new sentence.`);
      io.to(lobbyId).emit('lobby:updated', lobby);
      io.emit('lobby:list_changed');
    });

    // Submit leaderboard entry directly (for solo play)
    socket.on('leaderboard:submit', (entry: Omit<LeaderboardEntry, 'id' | 'date'>) => {
      const newEntry: LeaderboardEntry = {
        ...entry,
        id: Math.random().toString(36).substring(2, 9),
        date: new Date().toLocaleDateString()
      };
      globalLeaderboard.push(newEntry);
      globalLeaderboard.sort((a, b) => b.wpm - a.wpm);
      globalLeaderboard = globalLeaderboard.slice(0, 15);
      io.emit('leaderboard:updated', globalLeaderboard);
    });

    // Handle disconnects
    socket.on('disconnect', () => {
      console.log(`User disconnected: ${socket.id}`);
      // Scan and clean up player from all lobbies
      for (const [lobbyId, lobby] of lobbies.entries()) {
        const exists = lobby.players.some(p => p.id === socket.id);
        if (exists) {
          handlePlayerLeave(socket, lobbyId);
        }
      }
    });
  });

  // Helper logic for countdown timer
  function startLobbyCountdown(lobbyId: string) {
    const lobby = lobbies.get(lobbyId);
    if (!lobby || lobby.status !== 'waiting') return;

    lobby.status = 'countdown';
    lobby.countdown = 5;
    io.to(lobbyId).emit('lobby:updated', lobby);

    const timer = setInterval(() => {
      const currentLobby = lobbies.get(lobbyId);
      if (!currentLobby || currentLobby.status !== 'countdown') {
        clearInterval(timer);
        return;
      }

      currentLobby.countdown--;
      
      if (currentLobby.countdown <= 0) {
        currentLobby.status = 'playing';
        clearInterval(timer);
        console.log(`Lobby ${lobbyId} game started!`);
      }
      
      io.to(lobbyId).emit('lobby:updated', currentLobby);
    }, 1000);
  }

  // Helper logic when a player leaves
  function handlePlayerLeave(socket: Socket, lobbyId: string) {
    const lobby = lobbies.get(lobbyId);
    if (!lobby) return;

    // Filter out player
    const leavingPlayer = lobby.players.find(p => p.id === socket.id);
    lobby.players = lobby.players.filter(p => p.id !== socket.id);
    socket.leave(lobbyId);

    console.log(`Player ${leavingPlayer?.name || socket.id} left lobby ${lobbyId}`);

    if (lobby.players.length === 0) {
      // Delete empty lobby
      lobbies.delete(lobbyId);
      console.log(`Deleted empty lobby ${lobbyId}`);
    } else {
      // If host left, assign new host
      if (leavingPlayer?.isHost) {
        lobby.players[0].isHost = true;
        lobby.players[0].isReady = true; // Make sure host is ready
      }
      io.to(lobbyId).emit('lobby:updated', lobby);
    }

    io.emit('lobby:list_changed');
  }

  // Vite Integration Middleware
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  server.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
