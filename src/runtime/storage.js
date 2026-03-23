export function loadPersistedState(storageKey) {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey));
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

export function savePersistedState(storageKey, sessionsByGame, scores) {
  localStorage.setItem(storageKey, JSON.stringify({
    sessionsByGame,
    scores
  }));
}
