export const EMOJIS = [
  "🚗", "🏎️", "🚀", "🛵", "🚲", "🦄", "🦖", "🐈", "🐕", "🛸", "🛹", "🐆", "🦈", "🦅", "🦘"
];

export const SOLO_SENTENCES = {
  en: {
    easy: [
      "The sun rises early in the beautiful summer morning, casting a warm golden glow across the rolling hills, and the friendly little birds begin to sing their cheerful songs from the tall green trees.",
      "Learning to type quickly and accurately requires a lot of daily practice, but once you build up your muscle memory, you will find yourself typing thoughts and documents with incredible speed and ease.",
      "Healthy food is very important for a happy life, so make sure to eat fresh fruits, green leafy vegetables, drink plenty of clean water, and exercise your body regularly to stay energetic and strong."
    ],
    medium: [
      "The quick brown fox jumps over the lazy dog in a spectacular display of agility, while several curious forest animals gather around in complete silence to watch this surprising daily ritual unfold under the bright afternoon sun in the middle of the deep whispering woods.",
      "A journey of a thousand miles begins with a single brave step, but it also requires a clear maps navigation, a backpack filled with essential supplies, a heart full of determination, and the willingness to face and overcome any unexpected challenges or obstacles along the dusty road.",
      "Life is what happens when you are busy making other elaborate plans, so it is vital to learn how to appreciate the present moment, laugh loudly with your beloved friends, and discover true joy in the simple, quiet things that surround you every single day of your life."
    ],
    hard: [
      "Success is not final, failure is not fatal: it is the supreme courage to continue that truly counts in the end. Those who dare to fail miserably can achieve greatly, pushing the boundaries of human achievement and unlocking new horizons of scientific, artistic, and technological innovation that will inspire generations to come.",
      "In three words I can summarize absolutely everything I have ever learned about life: it goes on, despite all challenges, heartbreak, and setbacks! We must learn to adapt to the changing seasons of our lives, embrace the beautiful moments of joy, and find deep meaning even in the times of great sorrow and difficulty.",
      "To achieve great things, two things are needed: a grand, ambitious plan, and not quite enough time to complete it. This healthy pressure forces our minds to work with extreme focus, burning away all distractions and giving us the ultimate creative spark required to turn our wildest dreams into reality."
    ],
    impossible: [
      "In 2026, the advanced AI system, Antigravity v3.5-Flash (running on port #3000), processed 98.7% of complex API requests in <0.015s; but can humans type: @User_ID: 'Gemini-Coder-101' at ~120+ WPM with 100% precision?",
      "Warning: Code compilation failed on line #42: const config = { max_retries: 5, api_keys: [\"sk-9843-A\", \"auth_token_77\"], rate_limit: 1500 /* req/min */ }; if (config.max_retries >= 3 && !!auth) { connect(); } else { throw new Error(\"Access Denied!\"); }",
      "The ultimate typing test! [QWERTY/DVORAK] - Speed: 150+ WPM, Errors = 0, Time: 2:30. Let's practice combinations like: `!@#$%^&*()_+` and `~[]{};:',.<>/?` while maintaining correct finger posture: 100% of the time."
    ]
  },
  ja: {
    easy: [
      {
        text: "天気がとても良いので、近くの静かな公園へ行って、友達と一緒に美味しいお弁当を食べて、のんびりと午後を過ごしたいと思います。",
        romaji: "tenki ga totemo ii node, chikaku no shikana kouen he itte, tomodachi to issho ni oishii obentou wo tabete, nombiri to gogo wo sugoshitai to omoimasu."
      },
      {
        text: "猫が窓の外をじっと見つめており、飛んでいる小さな鳥を追いかけたいようですが、ガラス越しには届かないことを知っているようです。",
        romaji: "neko ga mado no soto wo jitto mitsumete ori, tondeiru chiisana tori wo oikaketai you desu ga, garasu goshi niwa todokanai koto wo shitteiru you desu."
      }
    ],
    medium: [
      {
        text: "千里の道も一歩から始まります。毎日の小さな積み重ねこそが、将来の大きな成功へとつながる最も確実で信頼できる唯一の道なのです。決して諦めずに進み続けましょう。",
        romaji: "senri no michi mo ippo kara hajimarimasu. mai nichi no chiisana tsumikane koso ga, shourai no ookina seikou heto tsunagaru mottomo kakushitsu de shinrai dekiru yuuiitsu no michi nanodesu. kesshite akiramezu ni susumi tsuzuke mashou."
      },
      {
        text: "初心忘るべからずという言葉があるように、何事も最初に始めたときの新鮮な気持ちや謙虚な姿勢を維持することは、技術を向上させ、自分自身を成長させるために極めて重要です。",
        romaji: "shoshin wasurubekarazu toiu kotoba ga aru youni, nanigoto mo saisho ni hajimeta toki no shinsen na kimochi ya kenkyo na shisei wo iji suru koto wa, gijutsu wo koujou sase, jibun jishin wo seichou saseru tame ni kiwamete juuyou desu."
      }
    ],
    hard: [
      {
        text: "一期一会、この一瞬の出会いや瞬間を心の底から大切にしましょう。私たちの人生において、二度と戻ってこない貴重な時間を、愛する人々や仲間たちと共に笑顔で楽しみ、実りある素晴らしいものにしていくことが、何よりも尊い生き方なのです。",
        romaji: "ichigoichie, kono isshun no deai ya shunkan wo kokoro no soko kara taisetsu ni shimashou. watashitachi no jinsei ni oite, nido to modotte konai kichou na jikan wo, aisuru hitobito ya nakamatachi to tomo ni egao de tanoshimi, minori aru subarashii mono ni shite iku koto ga, nani yori mo toutoi ikikata nanodesu."
      },
      {
        text: "失敗を恐れずに新しい挑戦へ勇気を持って踏み出しましょう。明日は明日の風が吹き、過去の過ちに囚われる必要はありません。今ここにある自分の無限の可能性を信じて、より高みを目指して羽ばたき、新しい未来を自分の手で切り拓くのです。",
        romaji: "shippai wo osorezu ni atarashii chousen he yuuki wo motte fumidashimashou. ashita wa ashita no kaze ga fuki, kako no ayamachi ni torawareru hitsuyou wa arimasen. ima koko ni aru jibun no mugen no kanoushei wo shinjite, yori takami wo mezashite habataki, atarashii mirai wo jibun no te de kiritohaku nodesu."
      }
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

