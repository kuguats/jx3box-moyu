"use strict";

export function initWaitingRoom(elements) {
  const STORAGE_KEY = "jx3-waiting-room-scores";
  const TOAST_DURATION = 5000;
  const MOLE_SMACK_VARIANTS = ["smack-squash", "smack-spin", "smack-pop", "smack-wobble"];
  const persistedState = loadPersistedState();
  const toastEl = elements.toastEl;
  const toastTextEl = elements.toastTextEl;
  const menuEl = elements.menuEl;
  const playAreaEl = elements.playAreaEl;
  const gameNameEl = elements.gameNameEl;
  const gameDescriptionEl = elements.gameDescriptionEl;
  const primaryActionEl = elements.primaryActionEl;
  const secondaryActionEl = elements.secondaryActionEl;
  const scoreCurrentEl = elements.scoreCurrentEl;
  const scoreBestEl = elements.scoreBestEl;
  const scoreTimeEl = elements.scoreTimeEl;
  const scoreStatusEl = elements.scoreStatusEl;
  const activeTitleEl = elements.activeTitleEl;
  const sessionLabelEl = elements.sessionLabelEl;
  const sessionCountEl = elements.sessionCountEl;
  const globalBestLabelEl = elements.globalBestLabelEl;
  const globalBestEl = elements.globalBestEl;

  const store = {
    currentGameId: "mole",
    currentScore: 0,
    remainingTime: 0,
    timeDisplay: "0s",
    status: "待命",
    sessionsByGame: persistedState.sessionsByGame,
    scores: persistedState.scores,
    timers: [],
    countdownFrame: null,
    gameFrame: null,
    toastTimer: null,
    gameData: {}
  };

  const moleVariants = [
    { badge: "团长鸽", title: "再等等", subtitle: "还差一奶", fur: "#a88a73", belly: "#f4e4cf", accent: "#d47c3c", gear: "#8c4b2c", gearType: "feather" },
    { badge: "转火怪", title: "先打我", subtitle: "快快转火", fur: "#8f6a60", belly: "#f6ddd5", accent: "#c44747", gear: "#7f1d1d", gearType: "sword" },
    { badge: "宴席精", title: "先吃席", subtitle: "Buff 别断", fur: "#b58d59", belly: "#f8e0b7", accent: "#f0a93b", gear: "#9b4b1c", gearType: "bowl" },
    { badge: "修装锤", title: "敲两下", subtitle: "耐久告急", fur: "#7d7d86", belly: "#dde2ea", accent: "#8693a8", gear: "#495466", gearType: "hammer" },
    { badge: "小药怪", title: "先嗑药", subtitle: "面板拉满", fur: "#7fa48d", belly: "#d9f0e0", accent: "#3dac66", gear: "#1f7a47", gearType: "pill" },
    { badge: "扶摇侠", title: "我先飞", subtitle: "红圈你吃", fur: "#7f9cad", belly: "#ddeef7", accent: "#5aa2cc", gear: "#35698b", gearType: "wing" },
    { badge: "包团佬", title: "先拍了", subtitle: "玄晶到手", fur: "#8c78a8", belly: "#ece2ff", accent: "#8a63d2", gear: "#5d3b9b", gearType: "bag" },
    { badge: "大铁梦", title: "今天出", subtitle: "必须出货", fur: "#617ab1", belly: "#dde4ff", accent: "#5077ea", gear: "#2947aa", gearType: "gem" },
    { badge: "点名怪", title: "就是你", subtitle: "去旁边站", fur: "#a87072", belly: "#ffe0df", accent: "#df6b7d", gear: "#a32b48", gearType: "target" },
    { badge: "喊话鸡", title: "321 开", subtitle: "别发呆了", fur: "#b67b61", belly: "#f8ddd3", accent: "#e07a46", gear: "#9a3a22", gearType: "drum" },
    { badge: "T位王", title: "我顶住", subtitle: "奶别慌", fur: "#6e8e61", belly: "#d9e8cf", accent: "#6c9e53", gear: "#486c37", gearType: "shield" },
    { badge: "奶量怪", title: "抬一口", subtitle: "先别死", fur: "#b6849c", belly: "#f8e0ee", accent: "#de72af", gear: "#a23f7a", gearType: "heal" },
    { badge: "开怪钟", title: "倒计时", subtitle: "别切出去", fur: "#b59a62", belly: "#f6e8bd", accent: "#e0ac42", gear: "#9f6b21", gearType: "clock" },
    { badge: "红圈怪", title: "脚下点", subtitle: "快走位", fur: "#a55f4f", belly: "#ffd8ce", accent: "#f06f3b", gear: "#b13218", gearType: "fire" },
    { badge: "战复鬼", title: "再给次", subtitle: "这把不灭", fur: "#789396", belly: "#def0f1", accent: "#70aeb2", gear: "#4b7579", gearType: "ghost" },
    { badge: "分锅侠", title: "不是我", subtitle: "录像呢", fur: "#a27c66", belly: "#f2dfd3", accent: "#cb835e", gear: "#874426", gearType: "horn" }
  ];

  const laneOrbDefs = [
    {
      id: "metal",
      label: "金",
      iconUrl: "https://icon.jx3box.com/icon/2651.png",
      frameUrl: "https://img.jx3box.com/image/item/orange.gif",
      score: 1,
      speedMin: 3.8,
      speedMax: 9.2,
      accent: "#d0aa4d",
      glow: "rgba(208, 170, 77, 0.34)"
    },
    {
      id: "wood",
      label: "木",
      iconUrl: "https://icon.jx3box.com/icon/2652.png",
      frameUrl: "https://img.jx3box.com/image/item/orange.gif",
      score: 1,
      speedMin: 3.8,
      speedMax: 9.2,
      accent: "#6da96e",
      glow: "rgba(109, 169, 110, 0.34)"
    },
    {
      id: "water",
      label: "水",
      iconUrl: "https://icon.jx3box.com/icon/2653.png",
      frameUrl: "https://img.jx3box.com/image/item/orange.gif",
      score: 1,
      speedMin: 3.8,
      speedMax: 9.2,
      accent: "#5f8fe0",
      glow: "rgba(95, 143, 224, 0.34)"
    },
    {
      id: "fire",
      label: "火",
      iconUrl: "https://icon.jx3box.com/icon/2654.png",
      frameUrl: "https://img.jx3box.com/image/item/orange.gif",
      score: 1,
      speedMin: 3.8,
      speedMax: 9.2,
      accent: "#d86b5b",
      glow: "rgba(216, 107, 91, 0.36)"
    },
    {
      id: "earth",
      label: "土",
      iconUrl: "https://icon.jx3box.com/icon/2655.png",
      frameUrl: "https://img.jx3box.com/image/item/orange.gif",
      score: 1,
      speedMin: 3.8,
      speedMax: 9.2,
      accent: "#b98f55",
      glow: "rgba(185, 143, 85, 0.34)"
    },
    {
      id: "stone",
      label: "五行",
      iconUrl: "https://icon.jx3box.com/icon/7530.png",
      frameUrl: "https://img.jx3box.com/image/item/orange.gif",
      score: 1,
      speedMin: 3.8,
      speedMax: 9.2,
      accent: "#c76859",
      glow: "rgba(199, 104, 89, 0.36)"
    }
  ];

  const gameDefs = {
    mole: {
      id: "mole",
      name: "万花拍穴局",
      menu: "等团太久就先打两只。",
      description: "30 秒刷怪窗口，哪里冒头点哪里。每一锤都不需要思考，只需要抢。",
      rules: "目标出现就点，30 秒结束，越到后面越快。",
      init: renderMole,
      start: startMole,
      stop: stopMole
    },
    stack: {
      id: "stack",
      name: "江湖爆牌局",
      menu: "挪动江湖杂宝，连成一线就能清场。",
      description: "江湖杂宝版三消。先点一个牌块，再点相邻牌块交换；只有换位后真的能连成线，牌块才会落定并继续连锁消除，总共只有 50 次有效换位机会。",
      rules: "先选一个牌块，再点上下左右相邻牌块交换。只有交换后形成 3 个及以上横向或纵向连线，才会触发消除。",
      init: renderStack,
      start: startStack,
      stop: stopStack
    },
    lane: {
      id: "lane",
      name: "五行接玉阵",
      menu: "ASD 守门，纯靠反应。",
      description: "三条轨道随机下落，按下对应按键接住掉落目标。",
      rules: "按 A S D，或点击对应轨道，在目标进入接球区时接住它。",
      init: renderLane,
      start: startLane,
      stop: stopLane
    },
    guess: {
      id: "guess",
      name: "凌雪密令局",
      menu: "四位暗号，句句都得对上。",
      description: "你在凌雪阁据点外对接暗号。每次试探都会得到回音，逐步逼近真正的四位密令。",
      rules: "输入 4 位不重复数字。A 代表数字和位置都对，B 代表数字对但位置错。看到 4A0B 就是暗号对上了。",
      init: renderGuess,
      start: startGuess,
      stop: stopGuess
    }
  };

  function loadPersistedState() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
      if (!saved || typeof saved !== "object") {
        return { sessionsByGame: {}, scores: {} };
      }
      if ("scores" in saved || "sessionsByGame" in saved || "sessions" in saved) {
        return {
          sessionsByGame: saved.sessionsByGame && typeof saved.sessionsByGame === "object" ? saved.sessionsByGame : {},
          scores: saved.scores && typeof saved.scores === "object" ? saved.scores : {}
        };
      }
      return { sessionsByGame: {}, scores: saved };
    } catch (error) {
      return { sessionsByGame: {}, scores: {} };
    }
  }

  function savePersistedState() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
      sessionsByGame: store.sessionsByGame,
      scores: store.scores
    }));
  }

  function resetRuntime() {
    store.timers.forEach((timer) => clearTimeout(timer));
    store.timers = [];
    if (store.countdownFrame) {
      cancelAnimationFrame(store.countdownFrame);
      store.countdownFrame = null;
    }
    if (store.gameFrame) {
      cancelAnimationFrame(store.gameFrame);
      store.gameFrame = null;
    }
    window.removeEventListener("keydown", onLaneKeydown);
    playAreaEl.innerHTML = "";
  }

  function queueTimer(fn, delay) {
    const timer = window.setTimeout(fn, delay);
    store.timers.push(timer);
    return timer;
  }

  function setStatus(text) {
    store.status = text;
    scoreStatusEl.textContent = text;
  }

  function setScore(score) {
    store.currentScore = score;
    scoreCurrentEl.textContent = String(score);
    updateGlobalStats();
  }

  function setRemainingTime(seconds) {
    store.remainingTime = Math.max(0, seconds);
    store.timeDisplay = `${Math.ceil(store.remainingTime)}s`;
    scoreTimeEl.textContent = store.timeDisplay;
  }

  function setTimeDisplay(text) {
    store.timeDisplay = text;
    scoreTimeEl.textContent = text;
  }

  function incrementScore(delta) {
    setScore(store.currentScore + delta);
  }

  function updateBestIfNeeded(value, lowerIsBetter) {
    const gameId = store.currentGameId;
    const best = store.scores[gameId];
    const shouldUpdate = best === undefined || (lowerIsBetter ? value < best : value > best);
    if (shouldUpdate) {
      store.scores[gameId] = value;
      savePersistedState();
    }
    renderStats();
  }

  function updateGlobalStats() {
    const game = gameDefs[store.currentGameId];
    const best = store.scores[game.id];
    const sessions = store.sessionsByGame[game.id] || 0;
    sessionLabelEl.textContent = "本模式局数";
    globalBestLabelEl.textContent = "本模式纪录";
    globalBestEl.textContent = best === undefined ? "0" : String(best);
    sessionCountEl.textContent = String(sessions);
  }

  function renderStats() {
    const game = gameDefs[store.currentGameId];
    const best = store.scores[game.id];
    scoreBestEl.textContent = best === undefined ? "0" : String(best);
    scoreCurrentEl.textContent = String(store.currentScore);
    scoreTimeEl.textContent = store.timeDisplay;
    scoreStatusEl.textContent = store.status;
    activeTitleEl.textContent = game.name;
    updateGlobalStats();
  }

  function showToast(text) {
    if (store.toastTimer) {
      clearTimeout(store.toastTimer);
      store.toastTimer = null;
    }
    toastTextEl.textContent = text;
    toastEl.classList.remove("visible");
    void toastEl.offsetWidth;
    toastEl.classList.add("visible");
    toastEl.style.setProperty("--toast-duration", `${TOAST_DURATION}ms`);
    store.toastTimer = window.setTimeout(() => {
      toastEl.classList.remove("visible");
      store.toastTimer = null;
    }, TOAST_DURATION);
  }

  function renderMenu() {
    menuEl.innerHTML = [
      '<p class="menu-tag">挑个小游戏</p>',
      '<div class="game-menu-list">',
      ...Object.values(gameDefs).map((game) => {
        const active = game.id === store.currentGameId ? "active" : "";
        return `
          <button class="menu-item ${active}" data-game-id="${game.id}">
            <h3>${game.name}</h3>
            <p>${game.menu}</p>
          </button>
        `;
      }),
      "</div>"
    ].join("");

    menuEl.querySelectorAll(".menu-item").forEach((button) => {
      button.addEventListener("click", () => switchGame(button.dataset.gameId));
    });
  }

  function switchGame(gameId) {
    if (!gameDefs[gameId] || gameId === store.currentGameId) {
      return;
    }
    stopCurrentGame();
    store.currentGameId = gameId;
    store.currentScore = 0;
    store.remainingTime = 0;
    setStatus("待命");
    renderMenu();
    renderCurrentGame();
  }

  function renderCurrentGame() {
    const game = gameDefs[store.currentGameId];
    gameNameEl.textContent = game.name;
    gameDescriptionEl.textContent = game.description;
    primaryActionEl.textContent = "开始";
    secondaryActionEl.textContent = "规则";
    setTimeDisplay("0s");
    game.init();
    renderStats();
  }

  function startCurrentGame() {
    stopCurrentGame();
    store.currentScore = 0;
    const game = gameDefs[store.currentGameId];
    store.sessionsByGame[game.id] = (store.sessionsByGame[game.id] || 0) + 1;
    savePersistedState();
    primaryActionEl.textContent = "重新开始";
    game.start();
    renderStats();
  }

  function stopCurrentGame() {
    resetRuntime();
    const game = gameDefs[store.currentGameId];
    if (game && typeof game.stop === "function") {
      game.stop();
    }
  }

  function endGame(message, options = {}) {
    setStatus("结算");
    setRemainingTime(0);
    primaryActionEl.textContent = "重新开始";
    store.timers.forEach((timer) => clearTimeout(timer));
    store.timers = [];
    if (store.gameFrame) {
      cancelAnimationFrame(store.gameFrame);
      store.gameFrame = null;
    }
    if (typeof options.bestValue === "number") {
      updateBestIfNeeded(options.bestValue, Boolean(options.lowerIsBetter));
    } else {
      updateBestIfNeeded(store.currentScore, false);
    }
    showToast(message);
  }

  function startCountdown(duration, onTick, onEnd) {
    const startedAt = performance.now();

    function tick(now) {
      const elapsed = (now - startedAt) / 1000;
      const left = Math.max(0, duration - elapsed);
      setRemainingTime(left);
      if (typeof onTick === "function") {
        onTick(duration, elapsed, left);
      }
      if (left <= 0) {
        store.countdownFrame = null;
        onEnd();
        return;
      }
      store.countdownFrame = requestAnimationFrame(tick);
    }

    setRemainingTime(duration);
    store.countdownFrame = requestAnimationFrame(tick);
  }

  function shuffleArray(items) {
    const copy = [...items];
    for (let index = copy.length - 1; index > 0; index -= 1) {
      const swapIndex = Math.floor(Math.random() * (index + 1));
      [copy[index], copy[swapIndex]] = [copy[swapIndex], copy[index]];
    }
    return copy;
  }

  function randomItem(items) {
    return items[Math.floor(Math.random() * items.length)];
  }

  function encodeSvg(svg) {
    return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
  }

  function buildGearSvg(variant) {
    const gearColor = variant.gear;
    switch (variant.gearType) {
      case "feather":
        return `<path d="M96 58 C114 28 142 24 154 42 C136 42 122 54 114 72" fill="none" stroke="${gearColor}" stroke-width="9" stroke-linecap="round"/>`;
      case "sword":
        return `<rect x="120" y="24" width="10" height="54" rx="5" fill="${gearColor}"/><rect x="108" y="38" width="34" height="8" rx="4" fill="#d7dce5"/><rect x="116" y="18" width="18" height="10" rx="4" fill="#eef2f8"/>`;
      case "bowl":
        return `<path d="M108 46 Q126 30 144 46 L138 62 Q126 70 114 62 Z" fill="${gearColor}"/><circle cx="126" cy="46" r="8" fill="#f1d37d"/>`;
      case "hammer":
        return `<rect x="116" y="24" width="30" height="18" rx="5" fill="${gearColor}"/><rect x="126" y="38" width="8" height="38" rx="4" fill="#d3a06f"/>`;
      case "pill":
        return `<rect x="112" y="24" width="28" height="18" rx="9" fill="${gearColor}"/><rect x="112" y="24" width="14" height="18" rx="9" fill="#dff5e6"/>`;
      case "wing":
        return `<path d="M106 56 Q82 38 88 18 Q106 28 114 50" fill="${gearColor}"/><path d="M146 56 Q170 38 164 18 Q146 28 138 50" fill="${gearColor}"/>`;
      case "bag":
        return `<rect x="110" y="28" width="32" height="34" rx="8" fill="${gearColor}"/><path d="M116 30 Q126 16 136 30" fill="none" stroke="#f0d8b7" stroke-width="6"/>`;
      case "gem":
        return `<path d="M126 18 L144 34 L138 58 L114 58 L108 34 Z" fill="${gearColor}"/><path d="M126 18 L126 58 M108 34 H144" stroke="#dfe7ff" stroke-width="4" opacity="0.75"/>`;
      case "target":
        return `<circle cx="126" cy="42" r="18" fill="#fff1f1"/><circle cx="126" cy="42" r="12" fill="${gearColor}"/><circle cx="126" cy="42" r="5" fill="#fff1f1"/>`;
      case "drum":
        return `<ellipse cx="126" cy="46" rx="18" ry="12" fill="${gearColor}"/><rect x="108" y="46" width="36" height="16" rx="8" fill="#d8a27a"/><rect x="146" y="26" width="8" height="22" rx="4" fill="${gearColor}"/>`;
      case "shield":
        return `<path d="M126 18 L146 28 L142 56 Q126 70 110 56 L106 28 Z" fill="${gearColor}"/>`;
      case "heal":
        return `<circle cx="126" cy="40" r="18" fill="#ffe7f1"/><rect x="122" y="28" width="8" height="24" rx="4" fill="${gearColor}"/><rect x="114" y="36" width="24" height="8" rx="4" fill="${gearColor}"/>`;
      case "clock":
        return `<circle cx="126" cy="40" r="18" fill="#f9f0d0"/><path d="M126 30 V42 L136 48" fill="none" stroke="${gearColor}" stroke-width="6" stroke-linecap="round"/>`;
      case "fire":
        return `<path d="M126 18 C138 30 146 40 142 52 C138 64 126 70 116 62 C104 52 108 36 118 26 C118 36 126 38 126 18 Z" fill="${gearColor}"/>`;
      case "ghost":
        return `<path d="M108 26 Q126 10 144 26 V58 Q138 52 132 58 Q126 52 120 58 Q114 52 108 58 Z" fill="${gearColor}"/>`;
      case "horn":
        return `<path d="M106 30 Q94 12 82 22 Q92 34 104 38 Z" fill="${gearColor}"/><path d="M146 30 Q158 12 170 22 Q160 34 148 38 Z" fill="${gearColor}"/>`;
      default:
        return "";
    }
  }

  function buildMoleSprite(variant) {
    const svg = `
      <svg xmlns="http://www.w3.org/2000/svg" width="180" height="180" viewBox="0 0 180 180">
        <defs>
          <linearGradient id="body" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stop-color="${variant.fur}"/>
            <stop offset="100%" stop-color="#56453f"/>
          </linearGradient>
        </defs>
        ${buildGearSvg(variant)}
        <ellipse cx="90" cy="74" rx="26" ry="28" fill="url(#body)"/>
        <ellipse cx="69" cy="58" rx="13" ry="15" fill="${variant.fur}"/>
        <ellipse cx="111" cy="58" rx="13" ry="15" fill="${variant.fur}"/>
        <ellipse cx="69" cy="58" rx="6" ry="7" fill="#f2c2b6"/>
        <ellipse cx="111" cy="58" rx="6" ry="7" fill="#f2c2b6"/>
        <ellipse cx="90" cy="96" rx="38" ry="36" fill="url(#body)"/>
        <ellipse cx="90" cy="102" rx="24" ry="19" fill="${variant.belly}"/>
        <circle cx="77" cy="76" r="4.5" fill="#221c1a"/>
        <circle cx="103" cy="76" r="4.5" fill="#221c1a"/>
        <ellipse cx="90" cy="88" rx="8" ry="6" fill="#f0a49b"/>
        <circle cx="69" cy="86" r="3" fill="${variant.accent}" opacity="0.75"/>
        <circle cx="111" cy="86" r="3" fill="${variant.accent}" opacity="0.75"/>
        <path d="M82 92 Q90 98 98 92" fill="none" stroke="#7b4f45" stroke-width="3.5" stroke-linecap="round"/>
        <path d="M76 88 L60 82 M76 92 L58 92 M104 88 L120 82 M104 92 L122 92" stroke="#f3eee8" stroke-width="2.5" stroke-linecap="round"/>
        <ellipse cx="90" cy="146" rx="58" ry="18" fill="rgba(0,0,0,0.14)"/>
      </svg>
    `;
    return encodeSvg(svg);
  }

  function renderMole() {
    const variants = shuffleArray(moleVariants);
    playAreaEl.innerHTML = `
      <div class="target-grid">
        ${Array.from({ length: 25 }, (_, index) => {
          const variant = variants[index % variants.length];
          return `
          <div class="target-hole" data-hole="${index}">
            <button
              class="mole"
              data-mole="${index}"
              aria-label="点击目标"
            >
              <img class="mole-art" src="${buildMoleSprite(variant)}" alt="${variant.badge}" />
              <span class="mole-chip">${variant.badge}</span>
            </button>
          </div>
        `;
        }).join("")}
      </div>
    `;
  }

  function stopMole() {
    const state = store.gameData.mole;
    if (state && Array.isArray(state.slots)) {
      state.slots.forEach((slot) => {
        if (slot.timerId) {
          clearTimeout(slot.timerId);
        }
      });
    }
    delete store.gameData.mole;
  }

  const STACK_SIZE = 8;
  const STACK_TOKENS = [
    { id: "feast", label: "宴席", tint: "#8c5a32" },
    { id: "potion", label: "小药", tint: "#3f8559" },
    { id: "hammer", label: "修锤", tint: "#6b7684" },
    { id: "shield", label: "铁盾", tint: "#4d6e8f" },
    { id: "call", label: "喊话", tint: "#9a5335" },
    { id: "token", label: "摇骰", tint: "#6f5d9c" }
  ];

  function buildStackTokenIcon(token) {
    const iconMap = {
      feast: `
        <ellipse cx="48" cy="58" rx="24" ry="16" fill="#6c3b1f"/>
        <path d="M26 50 Q48 26 70 50 L62 65 Q48 73 34 65 Z" fill="#f1c76a"/>
        <circle cx="40" cy="47" r="6" fill="#fff0b5"/>
        <circle cx="49" cy="42" r="5" fill="#d96b43"/>
        <circle cx="57" cy="48" r="6" fill="#7fa64e"/>
      `,
      potion: `
        <path d="M38 22 H58 V32 L64 40 V62 Q64 72 48 72 Q32 72 32 62 V40 L38 32 Z" fill="#8ed0a2"/>
        <path d="M39 40 H57 V60 Q57 66 48 66 Q39 66 39 60 Z" fill="#3f8559"/>
        <rect x="41" y="18" width="14" height="7" rx="3.5" fill="#d8c1a2"/>
      `,
      hammer: `
        <rect x="26" y="26" width="31" height="18" rx="5" fill="#717d8c"/>
        <rect x="50" y="30" width="16" height="10" rx="3" fill="#cfd7df"/>
        <rect x="45" y="40" width="8" height="28" rx="4" fill="#9b6b3d"/>
      `,
      shield: `
        <path d="M48 20 L68 28 L64 58 Q58 68 48 74 Q38 68 32 58 L28 28 Z" fill="#5e8bc3"/>
        <path d="M48 28 V62" stroke="#edf5ff" stroke-width="5" stroke-linecap="round"/>
        <path d="M36 44 H60" stroke="#edf5ff" stroke-width="5" stroke-linecap="round"/>
      `,
      call: `
        <path d="M26 44 Q26 26 44 26 H52 Q70 26 70 44 V50 Q70 68 52 68 H46 L34 76 L38 66 Q26 61 26 50 Z" fill="#c9754d"/>
        <circle cx="40" cy="47" r="3.2" fill="#fff4e8"/>
        <circle cx="49" cy="47" r="3.2" fill="#fff4e8"/>
        <circle cx="58" cy="47" r="3.2" fill="#fff4e8"/>
      `,
      token: `
        <circle cx="48" cy="48" r="24" fill="#7c63b1"/>
        <circle cx="48" cy="48" r="18" fill="#f1e7ff"/>
        <circle cx="40" cy="40" r="3" fill="#7c63b1"/>
        <circle cx="56" cy="40" r="3" fill="#7c63b1"/>
        <circle cx="40" cy="56" r="3" fill="#7c63b1"/>
        <circle cx="56" cy="56" r="3" fill="#7c63b1"/>
      `
    };

    return encodeSvg(`
      <svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="0 0 96 96">
        <defs>
          <radialGradient id="glow" cx="50%" cy="35%" r="60%">
            <stop offset="0%" stop-color="rgba(255,255,255,0.92)"/>
            <stop offset="100%" stop-color="rgba(255,255,255,0)"/>
          </radialGradient>
        </defs>
        <rect x="12" y="12" width="72" height="72" rx="20" fill="rgba(255,255,255,0.18)"/>
        <circle cx="48" cy="48" r="30" fill="url(#glow)"/>
        ${iconMap[token.id] || iconMap.feast}
      </svg>
    `);
  }

  function getStackIndex(row, col) {
    return row * STACK_SIZE + col;
  }

  function getStackRowCol(index) {
    return {
      row: Math.floor(index / STACK_SIZE),
      col: index % STACK_SIZE
    };
  }

  function getRandomStackTokenId(excludedIds = []) {
    const pool = STACK_TOKENS.filter((token) => !excludedIds.includes(token.id));
    return randomItem(pool.length ? pool : STACK_TOKENS).id;
  }

  function createStackCell(tokenId) {
    return { tokenId };
  }

  function getStackNeighbors(index) {
    const { row, col } = getStackRowCol(index);
    return [
      row > 0 ? getStackIndex(row - 1, col) : -1,
      row < STACK_SIZE - 1 ? getStackIndex(row + 1, col) : -1,
      col > 0 ? getStackIndex(row, col - 1) : -1,
      col < STACK_SIZE - 1 ? getStackIndex(row, col + 1) : -1
    ].filter((value) => value >= 0);
  }

  function getForbiddenTokenIds(board, row, col) {
    const forbidden = new Set();
    const leftOne = col > 0 ? board[getStackIndex(row, col - 1)] : null;
    const leftTwo = col > 1 ? board[getStackIndex(row, col - 2)] : null;
    const upOne = row > 0 ? board[getStackIndex(row - 1, col)] : null;
    const upTwo = row > 1 ? board[getStackIndex(row - 2, col)] : null;
    const downOne = row < STACK_SIZE - 1 ? board[getStackIndex(row + 1, col)] : null;
    const downTwo = row < STACK_SIZE - 2 ? board[getStackIndex(row + 2, col)] : null;

    if (leftOne && leftTwo && leftOne.tokenId === leftTwo.tokenId) {
      forbidden.add(leftOne.tokenId);
    }
    if (upOne && upTwo && upOne.tokenId === upTwo.tokenId) {
      forbidden.add(upOne.tokenId);
    }
    if (downOne && downTwo && downOne.tokenId === downTwo.tokenId) {
      forbidden.add(downOne.tokenId);
    }
    if (leftOne && downOne && leftOne.tokenId === downOne.tokenId) {
      forbidden.add(leftOne.tokenId);
    }

    return Array.from(forbidden);
  }

  function assignSafeStackCell(board, row, col) {
    const forbiddenIds = getForbiddenTokenIds(board, row, col);
    board[getStackIndex(row, col)] = createStackCell(getRandomStackTokenId(forbiddenIds));
  }

  function buildStackBoard() {
    let board = [];
    do {
      board = Array.from({ length: STACK_SIZE * STACK_SIZE }, () => null);
      for (let row = 0; row < STACK_SIZE; row += 1) {
        for (let col = 0; col < STACK_SIZE; col += 1) {
          assignSafeStackCell(board, row, col);
        }
      }
    } while (findStackMatches(board).length || !hasPossibleStackMove(board));
    return board;
  }

  function renderStack() {
    const stackState = store.gameData.stack;
    if (!stackState || !stackState.running) {
      playAreaEl.innerHTML = `
        <div class="helper-card">
          <div>
            <strong>江湖爆牌</strong>
            <p>开局会生成牌盘。先选一个牌块，再点上下左右相邻牌块换位；只有换位后连成 3 个及以上，才会真正触发消除。</p>
          </div>
        </div>
      `;
      return;
    }
    const board = stackState.board;
    const removing = stackState.removingIndices || [];
    const dropping = stackState.droppingIndices || {};
    const selectedIndex = stackState.selectedIndex;
    const blastText = stackState.blastText || "";
    playAreaEl.innerHTML = `
      <div class="stack-grid stack-grid-match3">
        ${board.map((cell, index) => {
          if (!cell) {
            return '<div class="stack-card stack-card-empty"></div>';
          }
          const token = STACK_TOKENS.find((item) => item.id === cell.tokenId) || STACK_TOKENS[0];
          const removingClass = removing.includes(index) ? "removing" : "";
          const droppingClass = dropping[index] ? "dropping" : "";
          const selectedClass = selectedIndex === index ? "selected" : "";
          const styleParts = [`--stack-tint:${token.tint}`];
          if (dropping[index]) {
            styleParts.push(`--drop-distance:${dropping[index]}`);
          }
          return `
            <button class="stack-card ${selectedClass} ${removingClass} ${droppingClass}" data-index="${index}" style="${styleParts.join(";")}" aria-label="${token.label}">
              <img class="stack-icon" src="${buildStackTokenIcon(token)}" alt="${token.label}" />
            </button>
          `;
        }).join("")}
      </div>
      ${blastText ? `<div class="stack-burst-banner">${blastText}</div>` : ""}
    `;
  }

  function areAdjacentStackCells(firstIndex, secondIndex) {
    const first = getStackRowCol(firstIndex);
    const second = getStackRowCol(secondIndex);
    return Math.abs(first.row - second.row) + Math.abs(first.col - second.col) === 1;
  }

  function swapStackCells(board, firstIndex, secondIndex) {
    [board[firstIndex], board[secondIndex]] = [board[secondIndex], board[firstIndex]];
  }

  function findStackMatches(board) {
    let seedMatches = [];
    let targetTokenId = null;

    for (let row = STACK_SIZE - 1; row >= 0; row -= 1) {
      let runStart = 0;
      for (let col = 1; col <= STACK_SIZE; col += 1) {
        const currentIndex = col < STACK_SIZE ? getStackIndex(row, col) : -1;
        const previousIndex = getStackIndex(row, col - 1);
        const sameAsPrev = col < STACK_SIZE
          && board[currentIndex]
          && board[previousIndex]
          && board[currentIndex].tokenId === board[previousIndex].tokenId;
        if (!sameAsPrev) {
          const runLength = col - runStart;
          if (runLength >= 3) {
            const tokenId = board[getStackIndex(row, runStart)].tokenId;
            if (targetTokenId === null && seedMatches.length === 0) {
              targetTokenId = tokenId;
              for (let runCol = runStart; runCol < col; runCol += 1) {
                seedMatches.push(getStackIndex(row, runCol));
              }
            }
          }
          if (seedMatches.length) {
            break;
          }
          runStart = col;
        }
      }
      if (seedMatches.length) {
        break;
      }
    }

    if (targetTokenId === null) {
      for (let col = 0; col < STACK_SIZE; col += 1) {
        let runEnd = STACK_SIZE - 1;
        for (let row = STACK_SIZE - 2; row >= -1; row -= 1) {
          const currentIndex = row >= 0 ? getStackIndex(row, col) : -1;
          const previousIndex = getStackIndex(row + 1, col);
          const sameAsPrev = row < STACK_SIZE
            && row >= 0
            && board[currentIndex]
            && board[previousIndex]
            && board[currentIndex].tokenId === board[previousIndex].tokenId;
          if (!sameAsPrev) {
            const runLength = runEnd - row;
            if (runLength >= 3) {
              const tokenId = board[getStackIndex(runEnd, col)].tokenId;
              if (targetTokenId === null && seedMatches.length === 0) {
                targetTokenId = tokenId;
                for (let runRow = runEnd; runRow > row; runRow -= 1) {
                  seedMatches.push(getStackIndex(runRow, col));
                }
              }
            }
            if (seedMatches.length) {
              break;
            }
            runEnd = row;
          }
        }
        if (seedMatches.length) {
          break;
        }
      }
    }

    if (targetTokenId === null || !seedMatches.length) {
      return [];
    }

    const expandedMatches = new Set(seedMatches);
    const queue = [...seedMatches];

    while (queue.length) {
      const index = queue.shift();
      const cell = board[index];
      if (!cell) {
        continue;
      }
      getStackNeighbors(index).forEach((neighborIndex) => {
        if (!expandedMatches.has(neighborIndex) && board[neighborIndex] && board[neighborIndex].tokenId === cell.tokenId) {
          expandedMatches.add(neighborIndex);
          queue.push(neighborIndex);
        }
      });
    }

    return Array.from(expandedMatches);
  }

  function findStackBlastToken(board, matches) {
    if (!matches.length) {
      return null;
    }
    const tokenId = board[matches[0]] ? board[matches[0]].tokenId : null;
    if (!tokenId) {
      return null;
    }
    const matched = new Set(matches);

    for (let row = 0; row < STACK_SIZE; row += 1) {
      let run = 0;
      for (let col = 0; col < STACK_SIZE; col += 1) {
        const index = getStackIndex(row, col);
        if (matched.has(index)) {
          run += 1;
          if (run >= 5) {
            return tokenId;
          }
        } else {
          run = 0;
        }
      }
    }

    for (let col = 0; col < STACK_SIZE; col += 1) {
      let run = 0;
      for (let row = 0; row < STACK_SIZE; row += 1) {
        const index = getStackIndex(row, col);
        if (matched.has(index)) {
          run += 1;
          if (run >= 5) {
            return tokenId;
          }
        } else {
          run = 0;
        }
      }
    }

    return null;
  }

  function findAllStackTokenIndices(board, tokenId) {
    return board.reduce((result, cell, index) => {
      if (cell && cell.tokenId === tokenId) {
        result.push(index);
      }
      return result;
    }, []);
  }

  function hasPossibleStackMove(board) {
    for (let index = 0; index < board.length; index += 1) {
      const { row, col } = getStackRowCol(index);
      const candidates = [];
      if (col < STACK_SIZE - 1) {
        candidates.push(getStackIndex(row, col + 1));
      }
      if (row < STACK_SIZE - 1) {
        candidates.push(getStackIndex(row + 1, col));
      }
      for (const candidate of candidates) {
        swapStackCells(board, index, candidate);
        const hasMatch = findStackMatches(board).length > 0;
        swapStackCells(board, index, candidate);
        if (hasMatch) {
          return true;
        }
      }
    }
    return false;
  }

  function collapseStackBoard(board) {
    const changed = {};
    for (let col = 0; col < STACK_SIZE; col += 1) {
      const existing = [];
      for (let row = STACK_SIZE - 1; row >= 0; row -= 1) {
        const index = getStackIndex(row, col);
        if (board[index] !== null) {
          existing.push({ cell: board[index], fromRow: row });
        }
      }
      for (let row = STACK_SIZE - 1; row >= 0; row -= 1) {
        const index = getStackIndex(row, col);
        const nextEntry = existing[STACK_SIZE - 1 - row];
        const nextCell = nextEntry ? nextEntry.cell : createStackCell(getRandomStackTokenId());
        if (!board[index] || !nextCell || board[index].tokenId !== nextCell.tokenId) {
          const fromRow = nextEntry ? nextEntry.fromRow : -1;
          changed[index] = Math.max(1, row - fromRow);
        }
        board[index] = nextCell;
      }
    }
    return changed;
  }

  function updateStackMovesDisplay() {
    const stackState = store.gameData.stack;
    if (!stackState) {
      return;
    }
    setTimeDisplay(`剩余 ${Math.max(0, stackState.movesRemaining)} 步`);
  }

  function animateStackSwap(firstIndex, secondIndex, denied = false) {
    const firstCard = playAreaEl.querySelector(`.stack-card[data-index="${firstIndex}"]`);
    const secondCard = playAreaEl.querySelector(`.stack-card[data-index="${secondIndex}"]`);
    if (!firstCard || !secondCard || typeof firstCard.animate !== "function" || typeof secondCard.animate !== "function") {
      return 220;
    }

    const firstRect = firstCard.getBoundingClientRect();
    const secondRect = secondCard.getBoundingClientRect();
    const deltaX = secondRect.left - firstRect.left;
    const deltaY = secondRect.top - firstRect.top;
    const duration = denied ? 260 : 220;

    if (denied) {
      const denyFrames = [
        {
          transform: "translate(0, 0) scale(1)",
          boxShadow: "inset 0 1px 0 rgba(255, 255, 255, 0.35), 0 0 0 rgba(206, 79, 44, 0)"
        },
        {
          transform: "translate(-8px, 0) scale(0.98)",
          boxShadow: "inset 0 1px 0 rgba(255, 255, 255, 0.35), 0 0 0 3px rgba(206, 79, 44, 0.18)",
          offset: 0.2
        },
        {
          transform: "translate(8px, 0) scale(0.98)",
          boxShadow: "inset 0 1px 0 rgba(255, 255, 255, 0.35), 0 0 0 5px rgba(206, 79, 44, 0.12)",
          offset: 0.45
        },
        {
          transform: "translate(-5px, 0) scale(0.99)",
          boxShadow: "inset 0 1px 0 rgba(255, 255, 255, 0.35), 0 0 0 2px rgba(206, 79, 44, 0.1)",
          offset: 0.7
        },
        {
          transform: "translate(0, 0) scale(1)",
          boxShadow: "inset 0 1px 0 rgba(255, 255, 255, 0.35), 0 0 0 rgba(206, 79, 44, 0)"
        }
      ];
      firstCard.animate(denyFrames, { duration, easing: "ease-out", fill: "forwards" });
      secondCard.animate(denyFrames, { duration, easing: "ease-out", fill: "forwards" });
      return duration;
    }

    const moveFrames = [
      { transform: "translate(0, 0) scale(1)", zIndex: 3 },
      { transform: `translate(${deltaX * 0.68}px, ${deltaY * 0.68}px) scale(1.03)`, zIndex: 3 },
      { transform: `translate(${deltaX}px, ${deltaY}px) scale(1.02)`, zIndex: 3 }
    ];
    firstCard.animate(moveFrames, { duration, easing: "cubic-bezier(0.2, 0.8, 0.2, 1)", fill: "forwards" });
    secondCard.animate([
      { transform: "translate(0, 0) scale(1)", zIndex: 3 },
      { transform: `translate(${-deltaX * 0.68}px, ${-deltaY * 0.68}px) scale(1.03)`, zIndex: 3 },
      { transform: `translate(${-deltaX}px, ${-deltaY}px) scale(1.02)`, zIndex: 3 }
    ], { duration, easing: "cubic-bezier(0.2, 0.8, 0.2, 1)", fill: "forwards" });
    return duration;
  }

  function bindStackInteraction() {
    playAreaEl.querySelectorAll(".stack-card").forEach((card) => {
      card.addEventListener("click", () => {
        const stackState = store.gameData.stack;
        if (!stackState || !stackState.running || stackState.locked) {
          return;
        }
        const clickedIndex = Number(card.dataset.index);
        if (Number.isNaN(clickedIndex)) {
          return;
        }

        if (stackState.selectedIndex === -1) {
          stackState.selectedIndex = clickedIndex;
          setStatus("已选中");
          renderStack();
          bindStackInteraction();
          return;
        }

        if (stackState.selectedIndex === clickedIndex) {
          stackState.selectedIndex = -1;
          setStatus("已取消");
          renderStack();
          bindStackInteraction();
          return;
        }

        if (!areAdjacentStackCells(stackState.selectedIndex, clickedIndex)) {
          stackState.selectedIndex = clickedIndex;
          setStatus("只能交换相邻方块");
          renderStack();
          bindStackInteraction();
          return;
        }

        const firstIndex = stackState.selectedIndex;
        const secondIndex = clickedIndex;
        stackState.selectedIndex = -1;
        if (stackState.board[firstIndex] && stackState.board[secondIndex]
          && stackState.board[firstIndex].tokenId === stackState.board[secondIndex].tokenId) {
          const deniedDuration = animateStackSwap(firstIndex, secondIndex, true);
          setStatus("相同图案不能交换");
          queueTimer(() => {
            renderStack();
            bindStackInteraction();
          }, deniedDuration);
          return;
        }
        const testBoard = stackState.board.map((cell) => (cell ? { ...cell } : null));
        swapStackCells(testBoard, firstIndex, secondIndex);
        const matches = findStackMatches(testBoard);
        if (!matches.length) {
          const deniedDuration = animateStackSwap(firstIndex, secondIndex, true);
          setStatus("这次交换不会消除");
          queueTimer(() => {
            renderStack();
            bindStackInteraction();
          }, deniedDuration);
          return;
        }

        stackState.locked = true;
        const swapDuration = animateStackSwap(firstIndex, secondIndex, false);
        queueTimer(() => {
          stackState.movesRemaining -= 1;
          updateStackMovesDisplay();
          swapStackCells(stackState.board, firstIndex, secondIndex);
          renderStack();
          resolveStackBoard(stackState, matches);
        }, swapDuration);
      });
    });
  }

  function resolveStackBoard(stackState, initialMatches) {
    if (stackState.pendingBlastTokenId) {
      const blastIndices = findAllStackTokenIndices(stackState.board, stackState.pendingBlastTokenId);
      stackState.pendingBlastTokenId = null;
      if (!blastIndices.length) {
        resolveStackBoard(stackState, findStackMatches(stackState.board));
        return;
      }
      stackState.removingIndices = blastIndices;
      setStatus("爆牌清场");
      renderStack();
      queueTimer(() => {
        blastIndices.forEach((index) => {
          stackState.board[index] = null;
        });
        stackState.removingIndices = [];
        renderStack();
        queueTimer(() => {
          const dropped = collapseStackBoard(stackState.board);
          stackState.droppingIndices = dropped;
          incrementScore(blastIndices.length * 3);
          updateBestIfNeeded(store.currentScore, false);
          renderStack();
          queueTimer(() => {
            stackState.droppingIndices = {};
            const nextMatches = findStackMatches(stackState.board);
            if (nextMatches.length) {
              resolveStackBoard(stackState, nextMatches);
              return;
            }
            stackState.locked = false;
            if (stackState.movesRemaining <= 0) {
              stackState.running = false;
              endGame(`步数用完，本局得分 ${store.currentScore}`);
              setTimeDisplay("0");
              return;
            }
            setStatus("继续交换");
            renderStack();
            bindStackInteraction();
          }, 420);
        }, 180);
      }, 360);
      return;
    }

    const matches = initialMatches || findStackMatches(stackState.board);
    if (!matches.length) {
      if (stackState.movesRemaining <= 0) {
        stackState.running = false;
        stackState.locked = false;
        renderStack();
        endGame(`步数用完，本局得分 ${store.currentScore}`);
        setTimeDisplay("0");
        return;
      }
      if (!hasPossibleStackMove(stackState.board)) {
        stackState.board = buildStackBoard();
        stackState.droppingIndices = Object.fromEntries(
          stackState.board.map((_, index) => [index, STACK_SIZE + 1])
        );
          showToast("当前盘面没有可交换解，已自动重洗。");
        renderStack();
        queueTimer(() => {
          stackState.droppingIndices = {};
          stackState.locked = false;
          setStatus("重洗完成");
          renderStack();
          bindStackInteraction();
        }, 260);
        return;
      }
      stackState.locked = false;
      setStatus("继续交换");
      renderStack();
      bindStackInteraction();
      return;
    }

    stackState.removingIndices = matches;
    const blastTokenId = findStackBlastToken(stackState.board, matches);
    const startRemoval = () => {
      renderStack();
      queueTimer(() => {
      matches.forEach((index) => {
        stackState.board[index] = null;
      });
      stackState.removingIndices = [];
      renderStack();
      queueTimer(() => {
        const dropped = collapseStackBoard(stackState.board);
        stackState.droppingIndices = dropped;
        incrementScore(matches.length * matches.length);
        updateBestIfNeeded(store.currentScore, false);
      setStatus(`消除 ${matches.length}`);
        renderStack();
        queueTimer(() => {
          stackState.droppingIndices = {};
          if (blastTokenId) {
            stackState.pendingBlastTokenId = blastTokenId;
            resolveStackBoard(stackState, []);
            return;
          }
          const nextMatches = findStackMatches(stackState.board);
          if (nextMatches.length) {
            resolveStackBoard(stackState, nextMatches);
            return;
          }
          stackState.locked = false;
          if (stackState.movesRemaining <= 0) {
            stackState.running = false;
            endGame(`步数用完，本局得分 ${store.currentScore}`);
            setTimeDisplay("0");
            return;
          }
          setStatus("继续交换");
          renderStack();
          bindStackInteraction();
        }, 420);
      }, 180);
      }, 360);
    };

    if (blastTokenId) {
      stackState.blastText = "爆牌";
      setStatus("爆牌");
      renderStack();
      queueTimer(() => {
        stackState.blastText = "";
        startRemoval();
      }, 700);
      return;
    }

    startRemoval();
  }

  function renderLane() {
    playAreaEl.innerHTML = `
      <div class="lane-board">
        ${["A", "S", "D"].map((label, index) => `
          <div class="lane" data-lane="${index}">
            <div class="lane-hit-zone" data-lane-hit="${index}" role="button" tabindex="0" aria-label="接住 ${label} 轨道">
              <span class="lane-keycap">${label}</span>
            </div>
          </div>
        `).join("")}
      </div>
    `;
  }

  function pickLaneOrbDef() {
    return randomItem(laneOrbDefs);
  }

  function randomLaneOrbSpeed(orbDef) {
    return orbDef.speedMin + Math.random() * (orbDef.speedMax - orbDef.speedMin);
  }

  function showLaneCatchFeedback(lane, orbDef, combo, gainedScore) {
    lane.classList.remove("impact-low", "impact-mid", "impact-high");
    void lane.offsetWidth;
    lane.classList.add(`impact-${orbDef.id}`);

    const burst = document.createElement("div");
    burst.className = "lane-impact-burst";
    burst.style.setProperty("--impact-accent", orbDef.accent);
    burst.style.setProperty("--impact-glow", orbDef.glow);
    burst.innerHTML = `
      <div class="lane-impact-ring"></div>
      <div class="lane-impact-score">+${gainedScore}</div>
      <div class="lane-impact-label">连击 ${combo}</div>
    `;
    lane.appendChild(burst);
    queueTimer(() => burst.remove(), 420);
    queueTimer(() => lane.classList.remove(`impact-${orbDef.id}`), 180);
  }

  function getLaneComboBonus(combo) {
    if (combo >= 20) {
      return 8;
    }
    if (combo >= 14) {
      return 6;
    }
    if (combo >= 9) {
      return 4;
    }
    if (combo >= 5) {
      return 2;
    }
    if (combo >= 2) {
      return 1;
    }
    return 0;
  }

  function doesLaneNoteOverlapZone(note, zoneEl) {
    const noteRect = note.el.getBoundingClientRect();
    const zoneRect = zoneEl.getBoundingClientRect();
    return noteRect.bottom >= zoneRect.top && noteRect.top <= zoneRect.bottom;
  }

  function handleLaneCatch(keyIndex) {
    if (store.currentGameId !== "lane") {
      return;
    }
    const laneState = store.gameData.lane;
    if (!laneState || keyIndex === -1) {
      return;
    }

    const lane = laneState.board[keyIndex];
    const zoneEl = lane.querySelector("[data-lane-hit]");
    lane.classList.add("flash");
    queueTimer(() => lane.classList.remove("flash"), 90);

    let hitIndex = -1;
    let maxY = -Infinity;
    laneState.notes.forEach((note, index) => {
      if (note.laneIndex !== keyIndex || !doesLaneNoteOverlapZone(note, zoneEl)) {
        return;
      }
      if (note.y > maxY) {
        maxY = note.y;
        hitIndex = index;
      }
    });
    if (hitIndex === -1) {
      laneState.combo = 0;
      setStatus("空挥");
      return;
    }

    const hitNote = laneState.notes[hitIndex];
    hitNote.el.remove();
    laneState.notes.splice(hitIndex, 1);
    laneState.combo += 1;
    laneState.maxCombo = Math.max(laneState.maxCombo, laneState.combo);
    const comboBonus = getLaneComboBonus(laneState.combo);
    const gainedScore = hitNote.score + comboBonus;
    incrementScore(gainedScore);
    showLaneCatchFeedback(lane, hitNote.orbDef, laneState.combo, gainedScore);
    setStatus(`连击 ${laneState.combo}`);
  }

  function onLaneKeydown(event) {
    const laneState = store.gameData.lane;
    if (store.currentGameId !== "lane" || !laneState) {
      return;
    }
    const keyIndex = laneState.keys.indexOf(event.key.toLowerCase());
    if (keyIndex === -1) {
      return;
    }
    handleLaneCatch(keyIndex);
  }

  function randomDigits() {
    const digits = [];
    while (digits.length < 4) {
      const digit = Math.floor(Math.random() * 10);
      if (!digits.includes(digit)) {
        digits.push(digit);
      }
    }
    return digits.join("");
  }

  function scoreGuess(answer, guess) {
    let a = 0;
    let b = 0;
    guess.split("").forEach((digit, index) => {
      if (answer[index] === digit) {
        a += 1;
      } else if (answer.includes(digit)) {
        b += 1;
      }
    });
    return `${a}A${b}B`;
  }

  function renderGuess() {
    const guessState = store.gameData.guess;
    const input = guessState ? guessState.input : "";
    const logs = guessState ? guessState.logs : [];
    const locked = guessState && !guessState.running;
    playAreaEl.innerHTML = `
      <div class="guess-board">
        <div class="guess-main">
          <p class="section-label">试暗号</p>
          <div class="guess-rules">
            <p>先报一个 4 位暗号，4 个数字不能重复。</p>
            <p><code>A</code> 表示这位暗号和位置都对上了。</p>
            <p><code>B</code> 表示这位数字对了，但位置没对上。</p>
            <p>看到 <code>4A0B</code>，就说明你和凌雪阁接上头了。</p>
          </div>
          <div class="guess-number">${input || "----"}</div>
          <div class="guess-controls">
            ${Array.from({ length: 10 }, (_, index) => `
              <button class="digit-button" data-digit="${index}" ${locked ? "disabled" : ""}>${index}</button>
            `).join("")}
            <button class="control-button" data-control="delete" ${locked ? "disabled" : ""}>删除</button>
            <button class="control-button" data-control="submit" ${locked ? "disabled" : ""}>提交</button>
          </div>
        </div>
        <div class="guess-side">
          <p class="section-label">对号回音</p>
          <div class="guess-log">
            ${logs.length ? logs.map((log) => `
              <div class="log-item">
                <strong>${log.value}</strong>
                <span>${log.result}</span>
              </div>
            `).join("") : "<p>还没开始猜。</p>"}
          </div>
        </div>
      </div>
    `;

    playAreaEl.querySelectorAll("[data-digit]").forEach((button) => {
      button.addEventListener("click", () => appendGuessDigit(button.dataset.digit));
    });
    playAreaEl.querySelector('[data-control="delete"]').addEventListener("click", removeGuessDigit);
    playAreaEl.querySelector('[data-control="submit"]').addEventListener("click", submitGuess);
  }

  function appendGuessDigit(digit) {
    const guessState = store.gameData.guess;
    if (store.currentGameId !== "guess" || !guessState || !guessState.running) {
      return;
    }
    const input = guessState.input || "";
    if (input.length >= 4 || input.includes(digit)) {
      return;
    }
    guessState.input = input + digit;
    renderGuess();
  }

  function removeGuessDigit() {
    const guessState = store.gameData.guess;
    if (store.currentGameId !== "guess" || !guessState || !guessState.running) {
      return;
    }
    guessState.input = (guessState.input || "").slice(0, -1);
    renderGuess();
  }

  function submitGuess() {
    const guessState = store.gameData.guess;
    if (store.currentGameId !== "guess" || !guessState || !guessState.running) {
      return;
    }
    const input = guessState.input || "";
    if (input.length < 4) {
      showToast("先填满 4 位数字。");
      return;
    }
    const result = scoreGuess(guessState.answer, input);
    const logs = guessState.logs;
    logs.unshift({ value: input, result });
    guessState.input = "";
    setScore(logs.length);
    renderGuess();

    if (result === "4A0B") {
      guessState.running = false;
      setStatus("破解完成");
      setRemainingTime(0);
      updateBestIfNeeded(logs.length, true);
      renderGuess();
      showToast(`用了 ${logs.length} 次猜中。`);
    }
  }

  function startMole() {
    renderMole();
    setStatus("倒计时 3");
    const moles = Array.from(playAreaEl.querySelectorAll(".mole"));
    const holes = Array.from(playAreaEl.querySelectorAll(".target-hole"));
    const state = {
      running: true,
      inCountdown: true,
      slots: moles.map((mole, index) => ({
        index,
        el: mole,
        holeEl: holes[index],
        active: false,
        hittable: false,
        hitReadyTimerId: null,
        smackTimerId: null,
        timerId: null
      }))
    };
    store.gameData.mole = state;

    function randomDelay() {
      return 800 + Math.floor(Math.random() * 1601);
    }

    function randomVisibleTime() {
      return 720 + Math.floor(Math.random() * 881);
    }

    function fakeVisibleTime() {
      return 120 + Math.floor(Math.random() * 160);
    }

    function shouldFakeOut() {
      return Math.random() < 0.22;
    }

    function clearSlotTimer(slot) {
      if (slot.timerId) {
        clearTimeout(slot.timerId);
        slot.timerId = null;
      }
      if (slot.hitReadyTimerId) {
        clearTimeout(slot.hitReadyTimerId);
        slot.hitReadyTimerId = null;
      }
      if (slot.smackTimerId) {
        clearTimeout(slot.smackTimerId);
        slot.smackTimerId = null;
      }
    }

    function scheduleSlot(slot) {
      if (!state.running) {
        return;
      }
      clearSlotTimer(slot);
      slot.timerId = window.setTimeout(() => {
        if (shouldFakeOut()) {
          fakeOutSlot(slot);
          return;
        }
        activateSlot(slot);
      }, randomDelay());
    }

    function deactivateSlot(slot) {
      clearSlotTimer(slot);
      slot.active = false;
      slot.hittable = false;
      slot.el.classList.remove("active");
      slot.el.classList.remove("fakeout");
      slot.el.classList.remove("smacked");
      slot.el.classList.remove(...MOLE_SMACK_VARIANTS);
      if (state.running) {
        scheduleSlot(slot);
      }
    }

    function activateSlot(slot, visibleTime = randomVisibleTime()) {
      if (!state.running) {
        return;
      }
      clearSlotTimer(slot);
      slot.active = true;
      slot.hittable = false;
      slot.el.classList.add("active");
      slot.el.classList.remove("fakeout");
      slot.el.classList.remove("smacked");
      slot.el.classList.remove(...MOLE_SMACK_VARIANTS);
      slot.hitReadyTimerId = window.setTimeout(() => {
        slot.hittable = true;
        slot.hitReadyTimerId = null;
      }, 90);
      slot.timerId = window.setTimeout(() => {
        deactivateSlot(slot);
      }, visibleTime);
    }

    function fakeOutSlot(slot) {
      if (!state.running) {
        return;
      }
      clearSlotTimer(slot);
      slot.active = false;
      slot.hittable = false;
      slot.el.classList.add("active");
      slot.el.classList.remove("smacked");
      slot.el.classList.remove(...MOLE_SMACK_VARIANTS);
      slot.el.classList.add("fakeout");
      slot.timerId = window.setTimeout(() => {
        slot.el.classList.remove("active");
        slot.el.classList.remove("fakeout");
        if (state.running) {
          scheduleSlot(slot);
        }
      }, fakeVisibleTime());
    }

    function smackSlot(slot) {
      if (!state.running) {
        return;
      }
      clearSlotTimer(slot);
      slot.active = false;
      slot.hittable = false;
      slot.el.classList.remove("fakeout");
      slot.el.classList.add("active");
      slot.el.classList.add("smacked");
      slot.el.classList.add(randomItem(MOLE_SMACK_VARIANTS));
      slot.smackTimerId = window.setTimeout(() => {
        slot.el.classList.remove("smacked");
        slot.el.classList.remove(...MOLE_SMACK_VARIANTS);
        slot.smackTimerId = null;
        deactivateSlot(slot);
      }, 360);
    }

    state.slots.forEach((slot) => {
      slot.holeEl.addEventListener("pointerdown", (event) => {
        event.preventDefault();
        if (!slot.active || !slot.hittable) {
          return;
        }
        incrementScore(1);
        smackSlot(slot);
      });
    });

    startCountdown(3, (duration, elapsed, left) => {
      if (left > 0) {
        setStatus(`倒计时 ${Math.ceil(left)}`);
      }
    }, () => {
      state.inCountdown = false;
      setStatus("进行中");
      state.slots.forEach((slot) => {
        scheduleSlot(slot);
      });
      shuffleArray(state.slots).slice(0, 4).forEach((slot) => {
        activateSlot(slot, 1000 + Math.floor(Math.random() * 900));
      });
      startCountdown(30, null, () => {
        state.running = false;
        state.slots.forEach((slot) => {
          clearSlotTimer(slot);
          slot.active = false;
          slot.hittable = false;
          slot.el.classList.remove("active");
          slot.el.classList.remove("fakeout");
          slot.el.classList.remove("smacked");
          slot.el.classList.remove(...MOLE_SMACK_VARIANTS);
        });
        endGame(`本局打掉 ${store.currentScore} 个。`);
      });
    });
  }

  function startStack() {
    store.gameData.stack = {
      running: true,
      board: buildStackBoard(),
      selectedIndex: -1,
      locked: false,
      movesRemaining: 50,
      pendingBlastTokenId: null,
      blastText: "",
      removingIndices: [],
      droppingIndices: {}
    };
    renderStack();
    bindStackInteraction();
    setStatus("选块交换");
    updateStackMovesDisplay();
  }

  function stopStack() {
    if (store.currentGameId === "stack" && store.gameData.stack && store.gameData.stack.running) {
      updateBestIfNeeded(store.currentScore, false);
    }
    delete store.gameData.stack;
  }

  function startLane() {
    renderLane();
    setStatus("接球中");
    const board = Array.from(playAreaEl.querySelectorAll(".lane"));
    const hitZones = Array.from(playAreaEl.querySelectorAll("[data-lane-hit]"));
    const notes = [];
    let spawnGap = 520;
    let lastAt = performance.now();
    store.gameData.lane = { notes, board, keys: ["a", "s", "d"], combo: 0, maxCombo: 0 };

    hitZones.forEach((zone) => {
      zone.addEventListener("pointerdown", (event) => {
        event.preventDefault();
        handleLaneCatch(Number(zone.dataset.laneHit));
      });
      zone.addEventListener("keydown", (event) => {
        if (event.key !== "Enter" && event.key !== " ") {
          return;
        }
        event.preventDefault();
        handleLaneCatch(Number(zone.dataset.laneHit));
      });
    });

    function spawnNote(now, force = false) {
      if (!force && now - lastAt < spawnGap) {
        return;
      }
      lastAt = now;
      if (!force) {
        spawnGap = Math.max(180, spawnGap - 12);
      }
      const laneIndex = Math.floor(Math.random() * 3);
      const orbDef = pickLaneOrbDef();
      const note = document.createElement("div");
      note.className = `falling-note falling-note-${orbDef.id}`;
      note.dataset.lane = String(laneIndex);
      note.dataset.tier = orbDef.id;
      note.style.setProperty("--note-accent", orbDef.accent);
      note.style.setProperty("--note-glow", orbDef.glow);
      note.innerHTML = `
        <div class="falling-note-shell">
          <img class="falling-note-frame" src="${orbDef.frameUrl}" alt="" />
          <img class="falling-note-icon" src="${orbDef.iconUrl}" alt="${orbDef.label}" />
        </div>
      `;
      board[laneIndex].appendChild(note);
      notes.push({
        laneIndex,
        y: -96,
        el: note,
        score: orbDef.score,
        speed: randomLaneOrbSpeed(orbDef),
        orbDef
      });
    }

    function seedOpeningNotes() {
      for (let index = 0; index < 5; index += 1) {
        queueTimer(() => {
          if (store.currentGameId === "lane" && store.gameData.lane) {
            spawnNote(performance.now(), true);
          }
        }, index * 150);
      }
    }

    function loop(now) {
      if (now - lastAt < spawnGap) {
        // no-op
      } else {
        spawnNote(now);
      }
      notes.forEach((note) => {
        note.y += note.speed;
        note.el.style.transform = `translate(-50%, ${note.y}px)`;
      });

      for (let index = notes.length - 1; index >= 0; index -= 1) {
        const laneHeight = board[notes[index].laneIndex].clientHeight;
        if (notes[index].y > laneHeight + 80) {
          notes[index].el.remove();
          notes.splice(index, 1);
        }
      }

      if (store.currentGameId === "lane") {
        store.gameFrame = requestAnimationFrame(loop);
      }
    }

    window.addEventListener("keydown", onLaneKeydown);
    seedOpeningNotes();
    store.gameFrame = requestAnimationFrame(loop);
    startCountdown(40, null, () => {
      window.removeEventListener("keydown", onLaneKeydown);
      notes.forEach((note) => note.el.remove());
      endGame(`本局接到 ${store.currentScore} 分`, {
        bestValue: store.currentScore
      });
    });
  }

  function stopLane() {
    delete store.gameData.lane;
  }

  function startGuess() {
    store.gameData.guess = {
      answer: randomDigits(),
      input: "",
      logs: [],
      running: true
    };
    setScore(0);
    setStatus("推理中");
    setTimeDisplay("--");
    renderGuess();
  }

  function stopGuess() {
    delete store.gameData.guess;
  }

  function handlePrimaryAction() {
    startCurrentGame();
  }

  function handleSecondaryAction() {
    showToast(gameDefs[store.currentGameId].rules);
  }

  primaryActionEl.addEventListener("click", handlePrimaryAction);
  secondaryActionEl.addEventListener("click", handleSecondaryAction);

  renderMenu();
  renderCurrentGame();

  return function cleanup() {
    stopCurrentGame();
    if (store.toastTimer) {
      clearTimeout(store.toastTimer);
      store.toastTimer = null;
    }
    primaryActionEl.removeEventListener("click", handlePrimaryAction);
    secondaryActionEl.removeEventListener("click", handleSecondaryAction);
    toastEl.classList.remove("visible");
    menuEl.innerHTML = "";
    playAreaEl.innerHTML = "";
  };
}


