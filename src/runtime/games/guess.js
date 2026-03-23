export function createGuessGame(context) {
  const {
    store,
    playAreaEl,
    setScore,
    setStatus,
    setRemainingTime,
    setTimeDisplay,
    updateBestIfNeeded,
    showToast
  } = context;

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

  return {
    id: "guess",
    name: "凌雪密令局",
    menu: "四位暗号，句句都得对上。",
    description: "你在凌雪阁据点外对接暗号。每次试探都会得到回音，逐步逼近真正的四位密令。",
    rules: "输入 4 位不重复数字。A 代表数字和位置都对，B 代表数字对但位置错。看到 4A0B 就是暗号对上了。",
    init: renderGuess,
    start: startGuess,
    stop: stopGuess
  };
}
