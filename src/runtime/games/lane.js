const laneOrbDefs = [
  { id: "metal", label: "金", iconUrl: "https://icon.jx3box.com/icon/2651.png", frameUrl: "https://img.jx3box.com/image/item/orange.gif", score: 1, speedMin: 3.8, speedMax: 9.2, accent: "#d0aa4d", glow: "rgba(208, 170, 77, 0.34)" },
  { id: "wood", label: "木", iconUrl: "https://icon.jx3box.com/icon/2652.png", frameUrl: "https://img.jx3box.com/image/item/orange.gif", score: 1, speedMin: 3.8, speedMax: 9.2, accent: "#6da96e", glow: "rgba(109, 169, 110, 0.34)" },
  { id: "water", label: "水", iconUrl: "https://icon.jx3box.com/icon/2653.png", frameUrl: "https://img.jx3box.com/image/item/orange.gif", score: 1, speedMin: 3.8, speedMax: 9.2, accent: "#5f8fe0", glow: "rgba(95, 143, 224, 0.34)" },
  { id: "fire", label: "火", iconUrl: "https://icon.jx3box.com/icon/2654.png", frameUrl: "https://img.jx3box.com/image/item/orange.gif", score: 1, speedMin: 3.8, speedMax: 9.2, accent: "#d86b5b", glow: "rgba(216, 107, 91, 0.36)" },
  { id: "earth", label: "土", iconUrl: "https://icon.jx3box.com/icon/2655.png", frameUrl: "https://img.jx3box.com/image/item/orange.gif", score: 1, speedMin: 3.8, speedMax: 9.2, accent: "#b98f55", glow: "rgba(185, 143, 85, 0.34)" },
  { id: "stone", label: "五行", iconUrl: "https://icon.jx3box.com/icon/7530.png", frameUrl: "https://img.jx3box.com/image/item/orange.gif", score: 1, speedMin: 3.8, speedMax: 9.2, accent: "#c76859", glow: "rgba(199, 104, 89, 0.36)" }
];

export function createLaneGame(context) {
  const { store, playAreaEl, queueTimer, setStatus, incrementScore, endGame, startCountdown, randomItem } = context;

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
    if (combo >= 20) return 8;
    if (combo >= 14) return 6;
    if (combo >= 9) return 4;
    if (combo >= 5) return 2;
    if (combo >= 2) return 1;
    return 0;
  }

  function doesLaneNoteOverlapZone(note, zoneEl) {
    const noteRect = note.el.getBoundingClientRect();
    const zoneRect = zoneEl.getBoundingClientRect();
    return noteRect.bottom >= zoneRect.top && noteRect.top <= zoneRect.bottom;
  }

  function handleLaneCatch(keyIndex) {
    if (store.currentGameId !== "lane") return;
    const laneState = store.gameData.lane;
    if (!laneState || keyIndex === -1) return;

    const lane = laneState.board[keyIndex];
    const zoneEl = lane.querySelector("[data-lane-hit]");
    lane.classList.add("flash");
    queueTimer(() => lane.classList.remove("flash"), 90);

    let hitIndex = -1;
    let maxY = -Infinity;
    laneState.notes.forEach((note, index) => {
      if (note.laneIndex !== keyIndex || !doesLaneNoteOverlapZone(note, zoneEl)) return;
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
    const gainedScore = hitNote.score + getLaneComboBonus(laneState.combo);
    incrementScore(gainedScore);
    showLaneCatchFeedback(lane, hitNote.orbDef, laneState.combo, gainedScore);
    setStatus(`连击 ${laneState.combo}`);
  }

  function onLaneKeydown(event) {
    const laneState = store.gameData.lane;
    if (store.currentGameId !== "lane" || !laneState) return;
    const keyIndex = laneState.keys.indexOf(event.key.toLowerCase());
    if (keyIndex === -1) return;
    handleLaneCatch(keyIndex);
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
    store.runtime.onLaneKeydown = onLaneKeydown;

    hitZones.forEach((zone) => {
      zone.addEventListener("pointerdown", (event) => {
        event.preventDefault();
        handleLaneCatch(Number(zone.dataset.laneHit));
      });
      zone.addEventListener("keydown", (event) => {
        if (event.key !== "Enter" && event.key !== " ") return;
        event.preventDefault();
        handleLaneCatch(Number(zone.dataset.laneHit));
      });
    });

    function spawnNote(now, force = false) {
      if (!force && now - lastAt < spawnGap) return;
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
      notes.push({ laneIndex, y: -96, el: note, score: orbDef.score, speed: randomLaneOrbSpeed(orbDef), orbDef });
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
      if (now - lastAt >= spawnGap) {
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
      endGame(`本局接到 ${store.currentScore} 分`, { bestValue: store.currentScore });
    });
  }

  function stopLane() {
    delete store.gameData.lane;
    delete store.runtime.onLaneKeydown;
  }

  return {
    id: "lane",
    name: "五行接玉阵",
    menu: "ASD 守门，纯靠反应。",
    description: "三条轨道随机下落，按下对应按键接住掉落目标。",
    rules: "按 A S D，或点击对应轨道，在目标进入接球区时接住它。",
    init: renderLane,
    start: startLane,
    stop: stopLane
  };
}
