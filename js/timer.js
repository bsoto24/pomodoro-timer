let state = {
  mode: 'focus',
  remaining: 25 * 60,
  duration: 25 * 60,
  running: false,
  completedFocusSessions: 0,
};

let intervalId = null;

function setMode(mode, resetTimer = true) {
  state.mode = mode;
  els.tabs.forEach(tab => tab.classList.toggle('active', tab.dataset.mode === mode));
  document.documentElement.style.setProperty('--accent', modeColors[mode]);
  els.ringProgress.style.stroke = modeColors[mode];

  if (resetTimer) {
    stopTimer();
    const minutes = getMinutesForMode(mode);
    state.duration = minutes * 60;
    state.remaining = state.duration;
    updateDisplay();
  }
}

function updateDisplay() {
  const m = Math.floor(state.remaining / 60);
  const s = state.remaining % 60;
  els.timeDisplay.textContent = `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  document.title = state.running ? `${els.timeDisplay.textContent} · ${modeLabels[state.mode]}` : 'Pomodoro';

  const progress = 1 - state.remaining / state.duration;
  els.ringProgress.style.strokeDashoffset = CIRCUMFERENCE * (1 - progress);
}

function tick() {
  state.remaining -= 1;
  if (state.remaining <= 0) {
    completeSession();
    return;
  }
  updateDisplay();
}

function startTimer() {
  if (state.running) return;
  state.running = true;
  els.startPauseBtn.textContent = 'Pausar';
  intervalId = setInterval(tick, 1000);
}

function stopTimer() {
  state.running = false;
  els.startPauseBtn.textContent = 'Iniciar';
  clearInterval(intervalId);
  intervalId = null;
  updateDisplay();
}

function completeSession() {
  stopTimer();
  const minutes = getMinutesForMode(state.mode);
  recordSession(state.mode, minutes);
  playDing();
  notify(state.mode);

  let nextMode;
  if (state.mode === 'focus') {
    state.completedFocusSessions += 1;
    const longEvery = Number(els.longEvery.value);
    nextMode = state.completedFocusSessions % longEvery === 0 ? 'long' : 'short';
  } else {
    nextMode = 'focus';
  }
  setMode(nextMode);
}
