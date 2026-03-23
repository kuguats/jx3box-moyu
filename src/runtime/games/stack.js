const STACK_SIZE = 8;
const STACK_TOKENS = [
  { id: "feast", label: "宴席", tint: "#8c5a32" },
  { id: "potion", label: "小药", tint: "#3f8559" },
  { id: "hammer", label: "修锤", tint: "#6b7684" },
  { id: "shield", label: "铁盾", tint: "#4d6e8f" },
  { id: "call", label: "喊话", tint: "#9a5335" },
  { id: "token", label: "摇骰", tint: "#6f5d9c" }
];

export function createStackGame(context) {
  const { store, playAreaEl, queueTimer, setStatus, setTimeDisplay, incrementScore, updateBestIfNeeded, endGame, randomItem, encodeSvg, showToast } = context;

  function buildStackTokenIcon(token) {
    const iconMap = {
      feast: `<ellipse cx="48" cy="58" rx="24" ry="16" fill="#6c3b1f"/><path d="M26 50 Q48 26 70 50 L62 65 Q48 73 34 65 Z" fill="#f1c76a"/><circle cx="40" cy="47" r="6" fill="#fff0b5"/><circle cx="49" cy="42" r="5" fill="#d96b43"/><circle cx="57" cy="48" r="6" fill="#7fa64e"/>`,
      potion: `<path d="M38 22 H58 V32 L64 40 V62 Q64 72 48 72 Q32 72 32 62 V40 L38 32 Z" fill="#8ed0a2"/><path d="M39 40 H57 V60 Q57 66 48 66 Q39 66 39 60 Z" fill="#3f8559"/><rect x="41" y="18" width="14" height="7" rx="3.5" fill="#d8c1a2"/>`,
      hammer: `<rect x="26" y="26" width="31" height="18" rx="5" fill="#717d8c"/><rect x="50" y="30" width="16" height="10" rx="3" fill="#cfd7df"/><rect x="45" y="40" width="8" height="28" rx="4" fill="#9b6b3d"/>`,
      shield: `<path d="M48 20 L68 28 L64 58 Q58 68 48 74 Q38 68 32 58 L28 28 Z" fill="#5e8bc3"/><path d="M48 28 V62" stroke="#edf5ff" stroke-width="5" stroke-linecap="round"/><path d="M36 44 H60" stroke="#edf5ff" stroke-width="5" stroke-linecap="round"/>`,
      call: `<path d="M26 44 Q26 26 44 26 H52 Q70 26 70 44 V50 Q70 68 52 68 H46 L34 76 L38 66 Q26 61 26 50 Z" fill="#c9754d"/><circle cx="40" cy="47" r="3.2" fill="#fff4e8"/><circle cx="49" cy="47" r="3.2" fill="#fff4e8"/><circle cx="58" cy="47" r="3.2" fill="#fff4e8"/>`,
      token: `<circle cx="48" cy="48" r="24" fill="#7c63b1"/><circle cx="48" cy="48" r="18" fill="#f1e7ff"/><circle cx="40" cy="40" r="3" fill="#7c63b1"/><circle cx="56" cy="40" r="3" fill="#7c63b1"/><circle cx="40" cy="56" r="3" fill="#7c63b1"/><circle cx="56" cy="56" r="3" fill="#7c63b1"/>`
    };
    return encodeSvg(`<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="0 0 96 96"><defs><radialGradient id="glow" cx="50%" cy="35%" r="60%"><stop offset="0%" stop-color="rgba(255,255,255,0.92)"/><stop offset="100%" stop-color="rgba(255,255,255,0)"/></radialGradient></defs><rect x="12" y="12" width="72" height="72" rx="20" fill="rgba(255,255,255,0.18)"/><circle cx="48" cy="48" r="30" fill="url(#glow)"/>${iconMap[token.id] || iconMap.feast}</svg>`);
  }

  function getStackIndex(row, col) { return row * STACK_SIZE + col; }
  function getStackRowCol(index) { return { row: Math.floor(index / STACK_SIZE), col: index % STACK_SIZE }; }
  function getRandomStackTokenId(excludedIds = []) {
    const pool = STACK_TOKENS.filter((token) => !excludedIds.includes(token.id));
    return randomItem(pool.length ? pool : STACK_TOKENS).id;
  }
  function createStackCell(tokenId) { return { tokenId }; }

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
    if (leftOne && leftTwo && leftOne.tokenId === leftTwo.tokenId) forbidden.add(leftOne.tokenId);
    if (upOne && upTwo && upOne.tokenId === upTwo.tokenId) forbidden.add(upOne.tokenId);
    if (downOne && downTwo && downOne.tokenId === downTwo.tokenId) forbidden.add(downOne.tokenId);
    if (leftOne && downOne && leftOne.tokenId === downOne.tokenId) forbidden.add(leftOne.tokenId);
    return Array.from(forbidden);
  }

  function assignSafeStackCell(board, row, col) {
    board[getStackIndex(row, col)] = createStackCell(getRandomStackTokenId(getForbiddenTokenIds(board, row, col)));
  }

  function findStackMatches(board) {
    let seedMatches = [];
    let targetTokenId = null;
    for (let row = STACK_SIZE - 1; row >= 0; row -= 1) {
      let runStart = 0;
      for (let col = 1; col <= STACK_SIZE; col += 1) {
        const currentIndex = col < STACK_SIZE ? getStackIndex(row, col) : -1;
        const previousIndex = getStackIndex(row, col - 1);
        const sameAsPrev = col < STACK_SIZE && board[currentIndex] && board[previousIndex] && board[currentIndex].tokenId === board[previousIndex].tokenId;
        if (!sameAsPrev) {
          const runLength = col - runStart;
          if (runLength >= 3) {
            const tokenId = board[getStackIndex(row, runStart)].tokenId;
            if (targetTokenId === null && seedMatches.length === 0) {
              targetTokenId = tokenId;
              for (let runCol = runStart; runCol < col; runCol += 1) seedMatches.push(getStackIndex(row, runCol));
            }
          }
          if (seedMatches.length) break;
          runStart = col;
        }
      }
      if (seedMatches.length) break;
    }
    if (targetTokenId === null) {
      for (let col = 0; col < STACK_SIZE; col += 1) {
        let runEnd = STACK_SIZE - 1;
        for (let row = STACK_SIZE - 2; row >= -1; row -= 1) {
          const currentIndex = row >= 0 ? getStackIndex(row, col) : -1;
          const previousIndex = getStackIndex(row + 1, col);
          const sameAsPrev = row >= 0 && board[currentIndex] && board[previousIndex] && board[currentIndex].tokenId === board[previousIndex].tokenId;
          if (!sameAsPrev) {
            const runLength = runEnd - row;
            if (runLength >= 3) {
              const tokenId = board[getStackIndex(runEnd, col)].tokenId;
              if (targetTokenId === null && seedMatches.length === 0) {
                targetTokenId = tokenId;
                for (let runRow = runEnd; runRow > row; runRow -= 1) seedMatches.push(getStackIndex(runRow, col));
              }
            }
            if (seedMatches.length) break;
            runEnd = row;
          }
        }
        if (seedMatches.length) break;
      }
    }
    if (targetTokenId === null || !seedMatches.length) return [];
    const expandedMatches = new Set(seedMatches);
    const queue = [...seedMatches];
    while (queue.length) {
      const index = queue.shift();
      const cell = board[index];
      if (!cell) continue;
      getStackNeighbors(index).forEach((neighborIndex) => {
        if (!expandedMatches.has(neighborIndex) && board[neighborIndex] && board[neighborIndex].tokenId === cell.tokenId) {
          expandedMatches.add(neighborIndex);
          queue.push(neighborIndex);
        }
      });
    }
    return Array.from(expandedMatches);
  }

  function buildStackBoard() {
    let board = [];
    do {
      board = Array.from({ length: STACK_SIZE * STACK_SIZE }, () => null);
      for (let row = 0; row < STACK_SIZE; row += 1) {
        for (let col = 0; col < STACK_SIZE; col += 1) assignSafeStackCell(board, row, col);
      }
    } while (findStackMatches(board).length || !hasPossibleStackMove(board));
    return board;
  }

  function renderStack() {
    const stackState = store.gameData.stack;
    if (!stackState || !stackState.running) {
      playAreaEl.innerHTML = `<div class="helper-card"><div><strong>江湖爆牌</strong><p>开局会生成牌盘。先选一个牌块，再点上下左右相邻牌块换位；只有换位后连成 3 个及以上，才会真正触发消除。</p></div></div>`;
      return;
    }
    const { board, removingIndices: removing = [], droppingIndices: dropping = {}, selectedIndex, blastText = "" } = stackState;
    playAreaEl.innerHTML = `
      <div class="stack-grid stack-grid-match3">
        ${board.map((cell, index) => {
          if (!cell) return '<div class="stack-card stack-card-empty"></div>';
          const token = STACK_TOKENS.find((item) => item.id === cell.tokenId) || STACK_TOKENS[0];
          const styleParts = [`--stack-tint:${token.tint}`];
          if (dropping[index]) styleParts.push(`--drop-distance:${dropping[index]}`);
          return `<button class="stack-card ${selectedIndex === index ? "selected" : ""} ${removing.includes(index) ? "removing" : ""} ${dropping[index] ? "dropping" : ""}" data-index="${index}" style="${styleParts.join(";")}" aria-label="${token.label}"><img class="stack-icon" src="${buildStackTokenIcon(token)}" alt="${token.label}" /></button>`;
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
  function swapStackCells(board, firstIndex, secondIndex) { [board[firstIndex], board[secondIndex]] = [board[secondIndex], board[firstIndex]]; }

  function findStackBlastToken(board, matches) {
    if (!matches.length) return null;
    const tokenId = board[matches[0]] ? board[matches[0]].tokenId : null;
    if (!tokenId) return null;
    const matched = new Set(matches);
    for (let row = 0; row < STACK_SIZE; row += 1) {
      let run = 0;
      for (let col = 0; col < STACK_SIZE; col += 1) {
        const index = getStackIndex(row, col);
        if (matched.has(index)) { run += 1; if (run >= 5) return tokenId; } else run = 0;
      }
    }
    for (let col = 0; col < STACK_SIZE; col += 1) {
      let run = 0;
      for (let row = 0; row < STACK_SIZE; row += 1) {
        const index = getStackIndex(row, col);
        if (matched.has(index)) { run += 1; if (run >= 5) return tokenId; } else run = 0;
      }
    }
    return null;
  }

  function findAllStackTokenIndices(board, tokenId) {
    return board.reduce((result, cell, index) => {
      if (cell && cell.tokenId === tokenId) result.push(index);
      return result;
    }, []);
  }

  function hasPossibleStackMove(board) {
    for (let index = 0; index < board.length; index += 1) {
      const { row, col } = getStackRowCol(index);
      const candidates = [];
      if (col < STACK_SIZE - 1) candidates.push(getStackIndex(row, col + 1));
      if (row < STACK_SIZE - 1) candidates.push(getStackIndex(row + 1, col));
      for (const candidate of candidates) {
        swapStackCells(board, index, candidate);
        const hasMatch = findStackMatches(board).length > 0;
        swapStackCells(board, index, candidate);
        if (hasMatch) return true;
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
        if (board[index] !== null) existing.push({ cell: board[index], fromRow: row });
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
    if (stackState) setTimeDisplay(`剩余 ${Math.max(0, stackState.movesRemaining)} 步`);
  }

  function animateStackSwap(firstIndex, secondIndex, denied = false) {
    const firstCard = playAreaEl.querySelector(`.stack-card[data-index="${firstIndex}"]`);
    const secondCard = playAreaEl.querySelector(`.stack-card[data-index="${secondIndex}"]`);
    if (!firstCard || !secondCard || typeof firstCard.animate !== "function" || typeof secondCard.animate !== "function") return 220;
    const firstRect = firstCard.getBoundingClientRect();
    const secondRect = secondCard.getBoundingClientRect();
    const deltaX = secondRect.left - firstRect.left;
    const deltaY = secondRect.top - firstRect.top;
    const duration = denied ? 260 : 220;
    if (denied) {
      const denyFrames = [
        { transform: "translate(0, 0) scale(1)", boxShadow: "inset 0 1px 0 rgba(255, 255, 255, 0.35), 0 0 0 rgba(206, 79, 44, 0)" },
        { transform: "translate(-8px, 0) scale(0.98)", boxShadow: "inset 0 1px 0 rgba(255, 255, 255, 0.35), 0 0 0 3px rgba(206, 79, 44, 0.18)", offset: 0.2 },
        { transform: "translate(8px, 0) scale(0.98)", boxShadow: "inset 0 1px 0 rgba(255, 255, 255, 0.35), 0 0 0 5px rgba(206, 79, 44, 0.12)", offset: 0.45 },
        { transform: "translate(-5px, 0) scale(0.99)", boxShadow: "inset 0 1px 0 rgba(255, 255, 255, 0.35), 0 0 0 2px rgba(206, 79, 44, 0.1)", offset: 0.7 },
        { transform: "translate(0, 0) scale(1)", boxShadow: "inset 0 1px 0 rgba(255, 255, 255, 0.35), 0 0 0 rgba(206, 79, 44, 0)" }
      ];
      firstCard.animate(denyFrames, { duration, easing: "ease-out", fill: "forwards" });
      secondCard.animate(denyFrames, { duration, easing: "ease-out", fill: "forwards" });
      return duration;
    }
    firstCard.animate([{ transform: "translate(0, 0) scale(1)", zIndex: 3 }, { transform: `translate(${deltaX * 0.68}px, ${deltaY * 0.68}px) scale(1.03)`, zIndex: 3 }, { transform: `translate(${deltaX}px, ${deltaY}px) scale(1.02)`, zIndex: 3 }], { duration, easing: "cubic-bezier(0.2, 0.8, 0.2, 1)", fill: "forwards" });
    secondCard.animate([{ transform: "translate(0, 0) scale(1)", zIndex: 3 }, { transform: `translate(${-deltaX * 0.68}px, ${-deltaY * 0.68}px) scale(1.03)`, zIndex: 3 }, { transform: `translate(${-deltaX}px, ${-deltaY}px) scale(1.02)`, zIndex: 3 }], { duration, easing: "cubic-bezier(0.2, 0.8, 0.2, 1)", fill: "forwards" });
    return duration;
  }

  function bindStackInteraction() {
    playAreaEl.querySelectorAll(".stack-card").forEach((card) => {
      card.addEventListener("click", () => {
        const stackState = store.gameData.stack;
        if (!stackState || !stackState.running || stackState.locked) return;
        const clickedIndex = Number(card.dataset.index);
        if (Number.isNaN(clickedIndex)) return;
        if (stackState.selectedIndex === -1) { stackState.selectedIndex = clickedIndex; setStatus("已选中"); renderStack(); bindStackInteraction(); return; }
        if (stackState.selectedIndex === clickedIndex) { stackState.selectedIndex = -1; setStatus("已取消"); renderStack(); bindStackInteraction(); return; }
        if (!areAdjacentStackCells(stackState.selectedIndex, clickedIndex)) { stackState.selectedIndex = clickedIndex; setStatus("只能交换相邻方块"); renderStack(); bindStackInteraction(); return; }
        const firstIndex = stackState.selectedIndex;
        const secondIndex = clickedIndex;
        stackState.selectedIndex = -1;
        if (stackState.board[firstIndex] && stackState.board[secondIndex] && stackState.board[firstIndex].tokenId === stackState.board[secondIndex].tokenId) {
          const deniedDuration = animateStackSwap(firstIndex, secondIndex, true);
          setStatus("相同图案不能交换");
          queueTimer(() => { renderStack(); bindStackInteraction(); }, deniedDuration);
          return;
        }
        const testBoard = stackState.board.map((cell) => (cell ? { ...cell } : null));
        swapStackCells(testBoard, firstIndex, secondIndex);
        const matches = findStackMatches(testBoard);
        if (!matches.length) {
          const deniedDuration = animateStackSwap(firstIndex, secondIndex, true);
          setStatus("这次交换不会消除");
          queueTimer(() => { renderStack(); bindStackInteraction(); }, deniedDuration);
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
      if (!blastIndices.length) { resolveStackBoard(stackState, findStackMatches(stackState.board)); return; }
      stackState.removingIndices = blastIndices;
      setStatus("爆牌清场");
      renderStack();
      queueTimer(() => {
        blastIndices.forEach((index) => { stackState.board[index] = null; });
        stackState.removingIndices = [];
        renderStack();
        queueTimer(() => {
          stackState.droppingIndices = collapseStackBoard(stackState.board);
          incrementScore(blastIndices.length * 3);
          updateBestIfNeeded(store.currentScore, false);
          renderStack();
          queueTimer(() => {
            stackState.droppingIndices = {};
            const nextMatches = findStackMatches(stackState.board);
            if (nextMatches.length) { resolveStackBoard(stackState, nextMatches); return; }
            stackState.locked = false;
            if (stackState.movesRemaining <= 0) { stackState.running = false; endGame(`步数用完，本局得分 ${store.currentScore}`); setTimeDisplay("0"); return; }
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
      if (stackState.movesRemaining <= 0) { stackState.running = false; stackState.locked = false; renderStack(); endGame(`步数用完，本局得分 ${store.currentScore}`); setTimeDisplay("0"); return; }
      if (!hasPossibleStackMove(stackState.board)) {
        stackState.board = buildStackBoard();
        stackState.droppingIndices = Object.fromEntries(stackState.board.map((_, index) => [index, STACK_SIZE + 1]));
        showToast("当前盘面没有可交换解，已自动重洗。");
        renderStack();
        queueTimer(() => { stackState.droppingIndices = {}; stackState.locked = false; setStatus("重洗完成"); renderStack(); bindStackInteraction(); }, 260);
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
        matches.forEach((index) => { stackState.board[index] = null; });
        stackState.removingIndices = [];
        renderStack();
        queueTimer(() => {
          stackState.droppingIndices = collapseStackBoard(stackState.board);
          incrementScore(matches.length * matches.length);
          updateBestIfNeeded(store.currentScore, false);
          setStatus(`消除 ${matches.length}`);
          renderStack();
          queueTimer(() => {
            stackState.droppingIndices = {};
            if (blastTokenId) { stackState.pendingBlastTokenId = blastTokenId; resolveStackBoard(stackState, []); return; }
            const nextMatches = findStackMatches(stackState.board);
            if (nextMatches.length) { resolveStackBoard(stackState, nextMatches); return; }
            stackState.locked = false;
            if (stackState.movesRemaining <= 0) { stackState.running = false; endGame(`步数用完，本局得分 ${store.currentScore}`); setTimeDisplay("0"); return; }
            setStatus("继续交换");
            renderStack();
            bindStackInteraction();
          }, 420);
        }, 180);
      }, 360);
    };
    if (blastTokenId) { stackState.blastText = "爆牌"; setStatus("爆牌"); renderStack(); queueTimer(() => { stackState.blastText = ""; startRemoval(); }, 700); return; }
    startRemoval();
  }

  function startStack() {
    store.gameData.stack = { running: true, board: buildStackBoard(), selectedIndex: -1, locked: false, movesRemaining: 50, pendingBlastTokenId: null, blastText: "", removingIndices: [], droppingIndices: {} };
    renderStack();
    bindStackInteraction();
    setStatus("选块交换");
    updateStackMovesDisplay();
  }

  function stopStack() {
    if (store.currentGameId === "stack" && store.gameData.stack && store.gameData.stack.running) updateBestIfNeeded(store.currentScore, false);
    delete store.gameData.stack;
  }

  return {
    id: "stack",
    name: "江湖爆牌局",
    menu: "挪动江湖杂宝，连成一线就能清场。",
    description: "江湖杂宝版三消。先点一个牌块，再点相邻牌块交换；只有换位后真的能连成线，牌块才会落定并继续连锁消除，总共只有 50 次有效换位机会。",
    rules: "先选一个牌块，再点上下左右相邻牌块交换。只有交换后形成 3 个及以上横向或纵向连线，才会触发消除。",
    init: renderStack,
    start: startStack,
    stop: stopStack
  };
}
