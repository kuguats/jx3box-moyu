<template>
  <div class="page-shell">
    <header class="hero">
      <div class="hero-copy">
        <p class="eyebrow">剑三等团消遣</p>
        <h1>等团摸鱼局</h1>
        <p class="hero-text">
          进团以后先别急着发呆。这里放了几款低门槛、纯前端、容易上头的小游戏，专门拿来打发组人、补人、等老板、等指挥的碎片时间。
        </p>
      </div>
      <div class="hero-card">
        <div class="hero-stat">
          <span>当前模式</span>
          <strong ref="activeTitleEl" id="active-title">手速打地鼠</strong>
        </div>
        <div class="hero-stat">
          <span ref="sessionLabelEl" id="session-label">本模式局数</span>
          <strong ref="sessionCountEl" id="session-count">0</strong>
        </div>
        <div class="hero-stat">
          <span ref="globalBestLabelEl" id="global-best-label">本模式纪录</span>
          <strong ref="globalBestEl" id="global-best">0</strong>
        </div>
      </div>
    </header>

    <main class="layout">
      <aside ref="menuEl" class="game-menu" id="game-menu"></aside>

      <section class="game-stage">
        <div class="game-topbar">
          <p class="section-label topbar-label">当前小游戏</p>
          <div class="topbar-main">
            <h2 ref="gameNameEl" id="game-name">手速打地鼠</h2>
            <div class="controls topbar-controls">
              <button ref="primaryActionEl" class="primary-button" id="primary-action" type="button">开始</button>
              <button ref="secondaryActionEl" class="secondary-button" id="secondary-action" type="button">规则</button>
            </div>
          </div>
        </div>

        <p ref="gameDescriptionEl" class="game-description" id="game-description"></p>

        <div class="scoreboard">
          <div class="score-item">
            <span>本局</span>
            <strong ref="scoreCurrentEl" class="score-value" id="score-current">0</strong>
          </div>
          <div class="score-item">
            <span>最佳</span>
            <strong ref="scoreBestEl" class="score-value" id="score-best">0</strong>
          </div>
          <div class="score-item">
            <span>剩余时间</span>
            <strong ref="scoreTimeEl" class="score-value" id="score-time">0</strong>
          </div>
          <div class="score-item">
            <span>状态</span>
            <strong ref="scoreStatusEl" class="score-value" id="score-status">待命</strong>
          </div>
        </div>

        <section ref="playAreaEl" class="play-area" id="play-area"></section>
      </section>
    </main>
  </div>

  <div ref="toastEl" class="toast" id="toast">
    <div ref="toastTextEl" class="toast-text" id="toast-text"></div>
  </div>
</template>

<script setup>
import { onMounted, onUnmounted, ref } from "vue";
import { initWaitingRoom } from "../runtime/waitingRoom";

const toastEl = ref(null);
const toastTextEl = ref(null);
const menuEl = ref(null);
const playAreaEl = ref(null);
const gameNameEl = ref(null);
const gameDescriptionEl = ref(null);
const primaryActionEl = ref(null);
const secondaryActionEl = ref(null);
const scoreCurrentEl = ref(null);
const scoreBestEl = ref(null);
const scoreTimeEl = ref(null);
const scoreStatusEl = ref(null);
const activeTitleEl = ref(null);
const sessionLabelEl = ref(null);
const sessionCountEl = ref(null);
const globalBestLabelEl = ref(null);
const globalBestEl = ref(null);

let cleanup = null;

onMounted(() => {
  cleanup = initWaitingRoom({
    toastEl: toastEl.value,
    toastTextEl: toastTextEl.value,
    menuEl: menuEl.value,
    playAreaEl: playAreaEl.value,
    gameNameEl: gameNameEl.value,
    gameDescriptionEl: gameDescriptionEl.value,
    primaryActionEl: primaryActionEl.value,
    secondaryActionEl: secondaryActionEl.value,
    scoreCurrentEl: scoreCurrentEl.value,
    scoreBestEl: scoreBestEl.value,
    scoreTimeEl: scoreTimeEl.value,
    scoreStatusEl: scoreStatusEl.value,
    activeTitleEl: activeTitleEl.value,
    sessionLabelEl: sessionLabelEl.value,
    sessionCountEl: sessionCountEl.value,
    globalBestLabelEl: globalBestLabelEl.value,
    globalBestEl: globalBestEl.value
  });
});

onUnmounted(() => {
  if (cleanup) {
    cleanup();
    cleanup = null;
  }
});
</script>
