import lanternIcon from "../../assets/sort-icons/lantern.svg";
import scrollIcon from "../../assets/sort-icons/scroll.svg";
import gourdIcon from "../../assets/sort-icons/gourd.svg";
import lotusIcon from "../../assets/sort-icons/lotus.svg";
import whistleIcon from "../../assets/sort-icons/whistle.svg";
import sealIcon from "../../assets/sort-icons/seal.svg";
import tasselIcon from "../../assets/sort-icons/tassel.svg";
import coinIcon from "../../assets/sort-icons/coin.svg";
import brushIcon from "../../assets/sort-icons/brush.svg";
import wineJarIcon from "../../assets/sort-icons/wine-jar.svg";
import cleaverIcon from "../../assets/sort-icons/cleaver.svg";

const TUBE_CAPACITY = 4;
const ANIMATION_DURATION = 560;
const SORT_SLOT_HEIGHT = 60;
const SORT_SLOT_GAP = 10;
const POUR_ITEM_STAGGER = 54;

const SORT_FRUITS = [
  { id: "lantern", label: "灯笼", base: "#df4e40", top: "#ffd579", accent: "#7c2218" },
  { id: "scroll", label: "卷轴", base: "#efe1bc", top: "#fff8e7", accent: "#89623d" },
  { id: "gourd", label: "酒葫芦", base: "#b87532", top: "#f3c36d", accent: "#623814" },
  { id: "lotus", label: "白云", base: "#8dc3ea", top: "#ffffff", accent: "#5d8db4" },
  { id: "whistle", label: "飞镖", base: "#7a8fa8", top: "#eef4fb", accent: "#33485e" },
  { id: "seal", label: "剪刀", base: "#d1524b", top: "#dbe3ed", accent: "#6a2320" },
  { id: "tassel", label: "玉如意", base: "#78b9a7", top: "#ecfff7", accent: "#3d7b69" },
  { id: "coin", label: "铜钱", base: "#d8aa3d", top: "#fff2a6", accent: "#7f5c12" },
  { id: "sword", label: "长剑", base: "#c8d7ea", top: "#f7fbff", accent: "#375589" }
  , { id: "wineJar", label: "酒坛子", base: "#7a5338", top: "#efe2c8", accent: "#4b3020" }
];

const SORT_ICON_URLS = {
  lantern: lanternIcon,
  scroll: scrollIcon,
  gourd: gourdIcon,
  lotus: lotusIcon,
  whistle: whistleIcon,
  seal: sealIcon,
  tassel: tasselIcon,
  coin: coinIcon,
  sword: brushIcon,
  wineJar: wineJarIcon
};

SORT_FRUITS.forEach((item) => {
  item.iconUrl = SORT_ICON_URLS[item.id];
});

const swordItem = SORT_FRUITS.find((item) => item.id === "sword");
if (swordItem) swordItem.label = "毛笔";

if (swordItem) swordItem.label = "折扇";

SORT_FRUITS.push({
  id: "cleaver",
  label: "菜刀",
  base: "#8c918f",
  top: "#ece8df",
  accent: "#4c4036",
  iconUrl: cleaverIcon
});

const wineJarItem = SORT_FRUITS.find((item) => item.id === "wineJar");
if (wineJarItem) wineJarItem.label = "米缸";

const cleaverItem = SORT_FRUITS.find((item) => item.id === "cleaver");
if (cleaverItem) cleaverItem.label = "菜刀";

if (wineJarItem) wineJarItem.label = "算盘";
if (cleaverItem) cleaverItem.label = "玉米";

if (cleaverItem) cleaverItem.label = "信封";

if (cleaverItem) cleaverItem.label = "红包";

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function easeInOutCubic(progress) {
  if (progress < 0.5) return 4 * progress * progress * progress;
  return 1 - ((-2 * progress + 2) ** 3) / 2;
}

function getQuadraticPoint(start, control, end, progress) {
  const inverse = 1 - progress;
  return inverse * inverse * start + 2 * inverse * progress * control + progress * progress * end;
}

function getQuadraticTangent(start, control, end, progress) {
  return 2 * (1 - progress) * (control - start) + 2 * progress * (end - control);
}

function getPourAnimationDuration(moved) {
  return ANIMATION_DURATION + Math.max(0, moved - 1) * POUR_ITEM_STAGGER;
}

export function createSortGame(context) {
  const {
    store,
    playAreaEl,
    queueTimer,
    setStatus,
    setScore,
    setTimeDisplay,
    updateBestIfNeeded,
    showToast
  } = context;

  function getFruitById(id) {
    return SORT_FRUITS.find((item) => item.id === id) || SORT_FRUITS[0];
  }

  function createSolvedBoard() {
    const filledTubes = SORT_FRUITS.map((item) => Array.from({ length: TUBE_CAPACITY }, () => item.id));
    const emptyTubes = Array.from({ length: 2 }, () => []);
    return [...filledTubes, ...emptyTubes];
  }

  function cloneBoard(board) {
    return board.map((tube) => [...tube]);
  }

  function moveEmptyTubesToEnd(board) {
    const filledTubes = board.filter((tube) => tube.length > 0);
    const emptyTubes = board.filter((tube) => tube.length === 0);
    return [...filledTubes, ...emptyTubes];
  }

  function serializeBoard(board) {
    return board.map((tube) => tube.join(",")).join("|");
  }

  function getTopGroupSize(tube) {
    if (!tube.length) return 0;
    const top = tube[tube.length - 1];
    let count = 1;
    for (let index = tube.length - 2; index >= 0; index -= 1) {
      if (tube[index] !== top) break;
      count += 1;
    }
    return count;
  }

  function canPour(board, fromIndex, toIndex) {
    if (fromIndex === toIndex) return false;
    const fromTube = board[fromIndex];
    const toTube = board[toIndex];
    if (!fromTube.length || toTube.length >= TUBE_CAPACITY) return false;
    const itemId = fromTube[fromTube.length - 1];
    if (toTube.length && toTube[toTube.length - 1] !== itemId) return false;
    return true;
  }

  function pourBetween(board, fromIndex, toIndex) {
    if (!canPour(board, fromIndex, toIndex)) return 0;
    const fromTube = board[fromIndex];
    const toTube = board[toIndex];
    const movable = getTopGroupSize(fromTube);
    const capacityLeft = TUBE_CAPACITY - toTube.length;
    const moveCount = clamp(movable, 0, capacityLeft);
    for (let index = 0; index < moveCount; index += 1) toTube.push(fromTube.pop());
    return moveCount;
  }

  function reversePourBetween(board, fromIndex, toIndex, moveCount) {
    const fromTube = board[fromIndex];
    const toTube = board[toIndex];
    if (!fromTube.length || fromIndex === toIndex || toTube.length >= TUBE_CAPACITY) return 0;
    const topGroup = getTopGroupSize(fromTube);
    const actualMoveCount = clamp(moveCount, 1, Math.min(topGroup, TUBE_CAPACITY - toTube.length));
    for (let index = 0; index < actualMoveCount; index += 1) toTube.push(fromTube.pop());
    return actualMoveCount;
  }

  function isSolved(board) {
    return board.every((tube) => {
      if (!tube.length) return true;
      if (tube.length !== TUBE_CAPACITY) return false;
      return tube.every((item) => item === tube[0]);
    });
  }

  function generatePuzzle() {
    for (let round = 0; round < 24; round += 1) {
      const board = createSolvedBoard();
      const visited = new Set([serializeBoard(board)]);
      let shuffleCount = 0;
      let attempts = 0;
      let lastMove = null;
      while (shuffleCount < 220 && attempts < 12000) {
        attempts += 1;
        const candidates = [];
        for (let fromIndex = 0; fromIndex < board.length; fromIndex += 1) {
          const fromTube = board[fromIndex];
          if (!fromTube.length) continue;
          const topItem = fromTube[fromTube.length - 1];
          const topGroup = getTopGroupSize(fromTube);
          for (let toIndex = 0; toIndex < board.length; toIndex += 1) {
            if (fromIndex === toIndex) continue;
            const toTube = board[toIndex];
            if (toTube.length >= TUBE_CAPACITY) continue;
            if (lastMove && lastMove.from === toIndex && lastMove.to === fromIndex) continue;
            const mixesItem = toTube.length > 0 && toTube[toTube.length - 1] !== topItem;
            const moveLimit = Math.min(topGroup, TUBE_CAPACITY - toTube.length);
            if (!moveLimit) continue;
            for (let moveCount = 1; moveCount <= moveLimit; moveCount += 1) {
              candidates.push({ fromIndex, toIndex, moveCount, weight: mixesItem ? 3 : 1 });
            }
          }
        }
        if (!candidates.length) break;
        const weighted = [];
        candidates.forEach((candidate) => {
          for (let index = 0; index < candidate.weight; index += 1) weighted.push(candidate);
        });
        const move = weighted[Math.floor(Math.random() * weighted.length)];
        const nextBoard = cloneBoard(board);
        const moved = reversePourBetween(nextBoard, move.fromIndex, move.toIndex, move.moveCount);
        if (!moved) continue;
        const key = serializeBoard(nextBoard);
        if (visited.has(key)) continue;
        visited.add(key);
        board.splice(0, board.length, ...nextBoard);
        lastMove = { from: move.fromIndex, to: move.toIndex };
        shuffleCount += 1;
      }
      const mixedTubeCount = board.filter((tube) => tube.length > 1 && new Set(tube).size > 1).length;
      const emptyTubeCount = board.filter((tube) => tube.length === 0).length;
      if (!isSolved(board) && mixedTubeCount >= 8 && emptyTubeCount === 2) return moveEmptyTubesToEnd(board);
    }

    const items = SORT_FRUITS.flatMap((item) => Array.from({ length: TUBE_CAPACITY }, () => item.id));
    for (let index = items.length - 1; index > 0; index -= 1) {
      const swapIndex = Math.floor(Math.random() * (index + 1));
      [items[index], items[swapIndex]] = [items[swapIndex], items[index]];
    }
    const board = [];
    for (let tubeIndex = 0; tubeIndex < SORT_FRUITS.length; tubeIndex += 1) {
      board.push(items.slice(tubeIndex * TUBE_CAPACITY, (tubeIndex + 1) * TUBE_CAPACITY));
    }
    board.push([]);
    board.push([]);
    return moveEmptyTubesToEnd(board);
  }

  function getTubeClassNames(sortState, tube, tubeIndex) {
    const classNames = ["sort-tube"];
    if (sortState.selectedTube === tubeIndex) classNames.push("selected");
    if (tube.length === TUBE_CAPACITY && tube.every((item) => item === tube[0])) classNames.push("solved");
    if (sortState.animating && sortState.animation?.from === tubeIndex) classNames.push("pour-source");
    if (sortState.animating && sortState.animation?.to === tubeIndex) classNames.push("pour-target");
    return classNames.join(" ");
  }

  function getVisibleTube(sortState, tube, tubeIndex) {
    if (!sortState.animating || sortState.animation?.from !== tubeIndex) return tube;
    return tube.slice(0, Math.max(0, tube.length - sortState.animation.moved));
  }

  function renderSortBoard() {
    const sortState = store.gameData.sort;
    if (!sortState) {
      playAreaEl.innerHTML = `
        <div class="helper-card">
          <div>
            <strong>名器归匣</strong>
            <p>点击源容器，再点击目标容器。只能移动顶部连续相同信物，目标必须为空管或顶部同类信物。</p>
          </div>
        </div>
      `;
      return;
    }

    playAreaEl.innerHTML = `
      <div class="sort-board">
        <div class="sort-hint-card">
          <div class="sort-hint-lines">
            <p>说明：点击容器，移动顶部连续相同的江湖信物。</p>
            <p>将同类信物整理到同一容器中即可完成归匣。</p>
          </div>
          <div class="sort-side-panel">
            <div class="sort-actions">
              <button class="sort-undo-button" type="button" data-sort-action="restart" ${sortState.animating ? "disabled" : ""}>
                重开
              </button>
              <button class="sort-undo-button" type="button" data-sort-action="undo" ${sortState.history.length === 0 || sortState.animating || !sortState.running || sortState.completed ? "disabled" : ""}>
                撤销
              </button>
            </div>
          </div>
        </div>
        <div class="sort-grid ${sortState.animating ? "is-busy" : ""}">
          ${sortState.board.map((tube, tubeIndex) => {
            const visibleTube = getVisibleTube(sortState, tube, tubeIndex);
            return `
              <button class="${getTubeClassNames(sortState, tube, tubeIndex)}" data-tube-index="${tubeIndex}" aria-label="锦匣 ${tubeIndex + 1}" ${sortState.animating || !sortState.running || sortState.completed ? "disabled" : ""}>
                <div class="sort-tube-inner">
                  ${Array.from({ length: TUBE_CAPACITY }, (_, slotIndex) => {
                    const itemId = visibleTube[slotIndex];
                    if (!itemId) return '<span class="sort-fruit-slot empty"></span>';
                    const item = getFruitById(itemId);
                    return `<span class="sort-fruit-slot" data-fruit="${item.id}" aria-label="${item.label}"><img class="sort-fruit-image" src="${item.iconUrl}" alt="" /></span>`;
                  }).reverse().join("")}
                </div>
              </button>
            `;
          }).join("")}
        </div>
      </div>
    `;

    playAreaEl.querySelectorAll("[data-tube-index]").forEach((button) => {
      button.addEventListener("click", () => handleTubeClick(Number(button.dataset.tubeIndex)));
    });
    const restartButton = playAreaEl.querySelector('[data-sort-action="restart"]');
    if (restartButton) restartButton.addEventListener("click", handleRestart);
    const undoButton = playAreaEl.querySelector('[data-sort-action="undo"]');
    if (undoButton) undoButton.addEventListener("click", handleUndo);
  }

  function buildMovingFruitMarkup(itemId, moved) {
    const item = getFruitById(itemId);
    return Array.from({ length: moved }, (_, index) => `
      <div class="sort-transfer-item" data-move-index="${index}">
        <span class="sort-fruit-slot" data-fruit="${item.id}" aria-label="${item.label}">
          <img class="sort-fruit-image" src="${item.iconUrl}" alt="" />
        </span>
      </div>
    `).join("");
  }

  function getUndoMove(snapshot, board) {
    if (snapshot.move?.moved) return snapshot.move;
    let fromIndex = -1;
    let toIndex = -1;
    let moved = 0;
    for (let index = 0; index < board.length; index += 1) {
      const delta = board[index].length - snapshot.board[index].length;
      if (delta > 0) {
        fromIndex = index;
        moved = delta;
      } else if (delta < 0) {
        toIndex = index;
      }
    }
    if (fromIndex === -1 || toIndex === -1 || moved <= 0) return null;
    const fruitId = board[fromIndex][board[fromIndex].length - 1];
    if (!fruitId) return null;
    return {
      from: toIndex,
      to: fromIndex,
      moved,
      fruitId
    };
  }

  function measurePourAnimation(board, fromIndex, toIndex, moved) {
    const sourceButton = playAreaEl.querySelector(`[data-tube-index="${fromIndex}"]`);
    const targetButton = playAreaEl.querySelector(`[data-tube-index="${toIndex}"]`);
    if (!sourceButton || !targetButton) return null;
    const sourceSlot = sourceButton.querySelector(".sort-fruit-slot:not(.empty)");
    const targetInner = targetButton.querySelector(".sort-tube-inner");
    if (!sourceSlot || !targetInner) return null;
    const sourceRect = sourceSlot.getBoundingClientRect();
    const targetRect = targetInner.getBoundingClientRect();
    const startX = sourceRect.left;
    const startY = sourceRect.top;
    const endX = targetRect.left + (targetRect.width - sourceRect.width) / 2;
    const endY = targetRect.bottom - 20 - ((board[toIndex].length + moved) * (SORT_SLOT_HEIGHT + SORT_SLOT_GAP) - SORT_SLOT_GAP);
    const distanceX = Math.abs(endX - startX);
    const distanceY = Math.abs(endY - startY);
    const arcHeight = clamp(Math.max(48, distanceX * 0.18, distanceY * 0.28), 48, 124);
    const liftY = Math.min(startY, endY) - arcHeight;
    return {
      fromX: startX,
      fromY: startY,
      toX: endX,
      toY: endY,
      liftY,
      width: sourceRect.width,
      height: moved * (SORT_SLOT_HEIGHT + SORT_SLOT_GAP) - SORT_SLOT_GAP,
      itemWidth: sourceRect.width,
      itemHeight: sourceRect.height,
      slotStep: sourceRect.height + SORT_SLOT_GAP,
      splashX: endX + sourceRect.width / 2,
      splashY: targetRect.bottom - 10
    };
  }

  function playPourAnimation(itemId, moved, flight) {
    if (!flight) return () => {};
    const totalDuration = getPourAnimationDuration(moved);
    const overlay = document.createElement("div");
    overlay.className = "sort-transfer-overlay";
    overlay.style.setProperty("--overlay-duration", `${totalDuration}ms`);
    overlay.style.setProperty("--splash-x", `${flight.splashX}px`);
    overlay.style.setProperty("--splash-y", `${flight.splashY}px`);
    overlay.innerHTML = `<div class="sort-transfer-stack">${buildMovingFruitMarkup(itemId, moved)}</div><span class="sort-transfer-splash" aria-hidden="true"></span>`;
    document.body.appendChild(overlay);
    Array.from(overlay.querySelectorAll(".sort-transfer-item")).forEach((itemEl, index) => {
      itemEl.style.width = `${flight.itemWidth}px`;
      itemEl.style.height = `${flight.itemHeight}px`;
      itemEl.style.transform = `translate(${flight.fromX}px, ${flight.fromY + index * flight.slotStep}px)`;
    });
    overlay.classList.add("active");
    const movingItems = Array.from(overlay.querySelectorAll(".sort-transfer-item"));
    const startTime = performance.now();
    const step = (now) => {
      if (!overlay.isConnected) return;
      const elapsed = now - startTime;
      let active = false;
      movingItems.forEach((itemEl, index) => {
        const launchOffset = index * POUR_ITEM_STAGGER;
        const itemElapsed = clamp(elapsed - launchOffset, 0, ANIMATION_DURATION);
        const linearProgress = clamp(itemElapsed / ANIMATION_DURATION, 0, 1);
        const progress = easeInOutCubic(linearProgress);
        const startX = flight.fromX;
        const startY = flight.fromY + index * flight.slotStep;
        const endX = flight.toX;
        const endY = flight.toY + index * flight.slotStep;
        const controlX = (startX + endX) / 2;
        const controlY = flight.liftY + Math.min(index * 6, 18);
        const currentX = getQuadraticPoint(startX, controlX, endX, progress);
        const currentY = getQuadraticPoint(startY, controlY, endY, progress);
        const tangentX = getQuadraticTangent(startX, controlX, endX, progress);
        const tangentY = getQuadraticTangent(startY, controlY, endY, progress);
        const angle = clamp(Math.atan2(tangentY, tangentX) * (180 / Math.PI) * 0.18, -8, 8);
        const scale = 1 + Math.sin(progress * Math.PI) * 0.02;
        itemEl.style.transform = `translate(${currentX}px, ${currentY}px) rotate(${angle}deg) scale(${scale})`;
        if (elapsed < launchOffset + ANIMATION_DURATION) active = true;
      });
      if (active) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
    queueTimer(() => overlay.remove(), totalDuration);
    return () => {
      if (overlay.isConnected) overlay.remove();
    };
  }

  function handleRestart() {
    const sortState = store.gameData.sort;
    if (!sortState || sortState.animating) return;
    sortState.running = true;
    sortState.completed = false;
    sortState.board = cloneBoard(sortState.initialBoard);
    sortState.selectedTube = -1;
    sortState.history = [];
    sortState.animation = null;
    sortState.animating = false;
    setScore(0);
    setStatus("重开");
    renderSortBoard();
  }

  function finishSort(sortState) {
    sortState.running = false;
    sortState.completed = true;
    sortState.selectedTube = -1;
    sortState.animating = false;
    sortState.animation = null;
    setStatus("完成");
    updateBestIfNeeded(store.currentScore, true);
    renderSortBoard();
    showToast(`江湖信物已归匣，共用了 ${store.currentScore} 步。`);
  }

  function restoreSnapshot(sortState, snapshot) {
    sortState.board = cloneBoard(snapshot.board);
    sortState.selectedTube = -1;
    sortState.animating = false;
    sortState.animation = null;
    sortState.completed = snapshot.completed === true;
    if (snapshot.running === false) sortState.running = false;
    else sortState.running = true;
    setScore(snapshot.score);
  }

  function handleUndo() {
    const sortState = store.gameData.sort;
    if (!sortState || !sortState.running || sortState.animating || !sortState.history.length) return;
    const snapshot = sortState.history.pop();
    const undoMove = getUndoMove(snapshot, sortState.board);
    if (!undoMove) {
      restoreSnapshot(sortState, snapshot);
      sortState.running = true;
      setStatus("已撤销");
      renderSortBoard();
      return;
    }
    const flight = measurePourAnimation(sortState.board, undoMove.to, undoMove.from, undoMove.moved);
    const animationDuration = getPourAnimationDuration(undoMove.moved);
    sortState.animating = true;
    sortState.animation = { from: undoMove.to, to: undoMove.from, moved: undoMove.moved, fruitId: undoMove.fruitId };
    sortState.selectedTube = -1;
    setStatus("撤销中");
    const stopAnimation = playPourAnimation(undoMove.fruitId, undoMove.moved, flight);
    renderSortBoard();
    queueTimer(() => {
      const activeState = store.gameData.sort;
      if (!activeState) return;
      stopAnimation();
      restoreSnapshot(activeState, snapshot);
      activeState.running = true;
      setStatus("已撤销");
      renderSortBoard();
    }, animationDuration);
    return;
  }

  function handleTubeClick(tubeIndex) {
    const sortState = store.gameData.sort;
    if (!sortState || !sortState.running || sortState.animating) return;
    const board = sortState.board;
    if (sortState.selectedTube === -1) {
      if (!board[tubeIndex].length) {
        setStatus("不能选空");
        return;
      }
      sortState.selectedTube = tubeIndex;
      setStatus("已选中");
      renderSortBoard();
      return;
    }
    if (sortState.selectedTube === tubeIndex) {
      sortState.selectedTube = -1;
      setStatus("已取消");
      renderSortBoard();
      return;
    }
    const sourceIndex = sortState.selectedTube;
    const movingItemId = board[sourceIndex][board[sourceIndex].length - 1];
    const moved = canPour(board, sourceIndex, tubeIndex) ? clamp(getTopGroupSize(board[sourceIndex]), 0, TUBE_CAPACITY - board[tubeIndex].length) : 0;
    if (!moved) {
      if (board[tubeIndex].length && board[sourceIndex].length) {
        const sourceTop = board[sourceIndex][board[sourceIndex].length - 1];
        const targetTop = board[tubeIndex][board[tubeIndex].length - 1];
        setStatus(sourceTop !== targetTop ? "类型不同" : "已满");
      } else {
        setStatus("无效");
      }
      sortState.selectedTube = tubeIndex;
      renderSortBoard();
      return;
    }
    sortState.history.push({
      board: cloneBoard(board),
      score: store.currentScore,
      running: sortState.running,
      completed: sortState.completed,
      move: { from: sourceIndex, to: tubeIndex, moved, fruitId: movingItemId }
    });
    const flight = measurePourAnimation(board, sourceIndex, tubeIndex, moved);
    const animationDuration = getPourAnimationDuration(moved);
    sortState.animating = true;
    sortState.animation = { from: sourceIndex, to: tubeIndex, moved, fruitId: movingItemId };
    sortState.selectedTube = -1;
    setStatus("归位中");
    const stopAnimation = playPourAnimation(movingItemId, moved, flight);
    renderSortBoard();
    queueTimer(() => {
      const activeState = store.gameData.sort;
      if (!activeState || !activeState.running) return;
      stopAnimation();
      const applied = pourBetween(activeState.board, sourceIndex, tubeIndex);
      activeState.animating = false;
      activeState.animation = null;
      if (!applied) {
        setStatus("失败");
        renderSortBoard();
        return;
      }
      setScore(store.currentScore + 1);
      setStatus("已归位");
      renderSortBoard();
      if (isSolved(activeState.board)) finishSort(activeState);
    }, animationDuration);
  }

  function startSort() {
    const initialBoard = generatePuzzle();
    store.gameData.sort = {
      running: true,
      board: cloneBoard(initialBoard),
      initialBoard,
      selectedTube: -1,
      history: [],
      completed: false,
      animating: false,
      animation: null
    };
    setScore(0);
    setStatus("归匣");
    setTimeDisplay("--");
    renderSortBoard();
  }

  function stopSort() {
    delete store.gameData.sort;
  }

  return {
    id: "sort",
    name: "名器归匣",
    menu: "整理江湖信物，让同类归于一匣。",
    description: "以剑三江湖物件为主题的排序玩法。点击源容器，再点击目标容器，把顶部连续同类信物移过去，全部归类即可通关。",
    rules: "点击源容器，再点击目标容器。只有顶部连续相同信物可以移动，目标可以是空容器或顶部同类信物，所有非空容器装满且同类即可通关。",
    init: renderSortBoard,
    start: startSort,
    stop: stopSort
  };
}
