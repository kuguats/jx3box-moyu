const MOLE_SMACK_VARIANTS = ["smack-squash", "smack-spin", "smack-pop", "smack-wobble"];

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

export function createMoleGame(context) {
  const {
    store,
    playAreaEl,
    setStatus,
    incrementScore,
    endGame,
    startCountdown,
    shuffleArray,
    randomItem,
    encodeSvg
  } = context;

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
      </svg>
    `;
    return encodeSvg(svg);
  }

  function renderMole() {
    const variants = shuffleArray(moleVariants);
    playAreaEl.classList.add("mole-play-area");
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

  function renderMoleIntro() {
    playAreaEl.classList.remove("mole-play-area");
    playAreaEl.innerHTML = `
      <div class="helper-card">
        <div>
          <strong>万花点穴</strong>
          <p>开始后会展开二十五方练针台，哪里冒头点哪里，三十秒内尽量多点。</p>
        </div>
      </div>
    `;
  }

  function stopMole() {
    playAreaEl.classList.remove("mole-play-area");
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

  return {
    id: "mole",
    name: "万花点穴",
    menu: "等团太久就先打两只。",
    description: "30 秒刷怪窗口，哪里冒头点哪里。每一锤都不需要思考，只需要抢。",
    rules: "目标出现就点，30 秒结束，越到后面越快。",
    init: renderMoleIntro,
    start: startMole,
    stop: stopMole
  };
}
