import { loadPersistedState, savePersistedState } from "./storage";
import { createMoleGame } from "./games/mole";
import { createStackGame } from "./games/stack";
import { createLaneGame } from "./games/lane";
import { createGuessGame } from "./games/guess";
import { createSortGame } from "./games/sort";

export function initWaitingRoom(elements) {
  const STORAGE_KEY = "jx3-waiting-room-scores";
  const TOAST_DURATION = 5000;
  const persistedState = loadPersistedState(STORAGE_KEY);
  const {
    toastEl,
    toastTextEl,
    menuEl,
    playAreaEl,
    gameNameEl,
    gameDescriptionEl,
    primaryActionEl,
    secondaryActionEl,
    scoreCurrentEl,
    scoreBestEl,
    scoreTimeEl,
    scoreStatusEl,
    activeTitleEl,
    sessionLabelEl,
    sessionCountEl,
    globalBestLabelEl,
    globalBestEl
  } = elements;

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
    gameData: {},
    runtime: {}
  };

  function saveState() {
    savePersistedState(STORAGE_KEY, store.sessionsByGame, store.scores);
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
    if (store.runtime.onLaneKeydown) {
      window.removeEventListener("keydown", store.runtime.onLaneKeydown);
      delete store.runtime.onLaneKeydown;
    }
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
      saveState();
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

  function startCountdown(duration, onTick, onEnd) {
    const startedAt = performance.now();
    function tick(now) {
      const elapsed = (now - startedAt) / 1000;
      const left = Math.max(0, duration - elapsed);
      setRemainingTime(left);
      if (typeof onTick === "function") onTick(duration, elapsed, left);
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

  const gameContext = {
    store,
    playAreaEl,
    queueTimer,
    setStatus,
    setScore,
    setRemainingTime,
    setTimeDisplay,
    incrementScore,
    updateBestIfNeeded,
    showToast,
    endGame,
    startCountdown,
    shuffleArray,
    randomItem,
    encodeSvg
  };

  const gameDefs = {
    mole: createMoleGame(gameContext),
    stack: createStackGame(gameContext),
    lane: createLaneGame(gameContext),
    guess: createGuessGame(gameContext),
    sort: createSortGame(gameContext)
  };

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
    if (!gameDefs[gameId] || gameId === store.currentGameId) return;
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
    saveState();
    primaryActionEl.textContent = "重新开始";
    game.start();
    renderStats();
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
