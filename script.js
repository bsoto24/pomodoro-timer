const CIRCUMFERENCE = 2 * Math.PI * 100;

const modeColors = {
  focus: '#e0653a',
  short: '#4a9d8e',
  long: '#6a7fdb',
};

const modeLabels = {
  focus: 'Enfoque',
  short: 'Descanso corto',
  long: 'Descanso largo',
};

const els = {
  timeDisplay: document.getElementById('timeDisplay'),
  ringProgress: document.querySelector('.ring-progress'),
  startPauseBtn: document.getElementById('startPauseBtn'),
  resetBtn: document.getElementById('resetBtn'),
  skipBtn: document.getElementById('skipBtn'),
  tabs: document.querySelectorAll('.tab'),
  sessionsToday: document.getElementById('sessionsToday'),
  totalFocusTime: document.getElementById('totalFocusTime'),
  streak: document.getElementById('streak'),
  historyList: document.getElementById('historyList'),
  focusMinutes: document.getElementById('focusMinutes'),
  shortMinutes: document.getElementById('shortMinutes'),
  longMinutes: document.getElementById('longMinutes'),
  longEvery: document.getElementById('longEvery'),
};

let state = {
  mode: 'focus',
  remaining: 25 * 60,
  duration: 25 * 60,
  running: false,
  completedFocusSessions: 0,
};

let intervalId = null;

function todayKey() {
  return new Date().toISOString().slice(0, 10);
}

function loadSettings() {
  const saved = JSON.parse(localStorage.getItem('pomodoro-settings') || '{}');
  els.focusMinutes.value = saved.focus || 25;
  els.shortMinutes.value = saved.short || 5;
  els.longMinutes.value = saved.long || 15;
  els.longEvery.value = saved.longEvery || 4;
}

function saveSettings() {
  localStorage.setItem('pomodoro-settings', JSON.stringify({
    focus: Number(els.focusMinutes.value),
    short: Number(els.shortMinutes.value),
    long: Number(els.longMinutes.value),
    longEvery: Number(els.longEvery.value),
  }));
}

function getMinutesForMode(mode) {
  if (mode === 'focus') return Number(els.focusMinutes.value);
  if (mode === 'short') return Number(els.shortMinutes.value);
  return Number(els.longMinutes.value);
}

function loadDayData() {
  const all = JSON.parse(localStorage.getItem('pomodoro-history') || '{}');
  return all[todayKey()] || { sessions: [], streak: 0 };
}

function saveDayData(dayData) {
  const all = JSON.parse(localStorage.getItem('pomodoro-history') || '{}');
  all[todayKey()] = dayData;
  localStorage.setItem('pomodoro-history', JSON.stringify(all));
}

function renderStats() {
  const day = loadDayData();
  const focusSessions = day.sessions.filter(s => s.mode === 'focus');
  els.sessionsToday.textContent = focusSessions.length;
  const totalMinutes = focusSessions.reduce((sum, s) => sum + s.minutes, 0);
  els.totalFocusTime.textContent = totalMinutes >= 60
    ? `${Math.floor(totalMinutes / 60)}h ${totalMinutes % 60}m`
    : `${totalMinutes}m`;
  els.streak.textContent = day.streak;

  if (day.sessions.length === 0) {
    els.historyList.innerHTML = '<li class="empty">Aún no hay sesiones hoy</li>';
  } else {
    els.historyList.innerHTML = day.sessions
      .slice()
      .reverse()
      .map(s => `<li><span class="tag">${modeLabels[s.mode]}</span><span>${s.minutes} min · ${s.time}</span></li>`)
      .join('');
  }
}

function recordSession(mode, minutes) {
  const day = loadDayData();
  day.sessions.push({
    mode,
    minutes,
    time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
  });
  if (mode === 'focus') {
    day.streak = (day.streak || 0) + 1;
  } else {
    day.streak = 0;
  }
  saveDayData(day);
  renderStats();
}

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

function playDing() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    [880, 1320].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      osc.connect(gain);
      gain.connect(ctx.destination);
      const start = ctx.currentTime + i * 0.18;
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(0.25, start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.3);
      osc.start(start);
      osc.stop(start + 0.32);
    });
  } catch (e) {}
}

function notify(finishedMode) {
  const label = modeLabels[finishedMode];
  if (window.Notification && Notification.permission === 'granted') {
    new Notification(`¡${label} terminado!`, { body: 'Toca para continuar con la siguiente sesión.' });
  }
}

function requestNotificationPermission() {
  if (window.Notification && Notification.permission === 'default') {
    Notification.requestPermission();
  }
}

els.tabs.forEach(tab => {
  tab.addEventListener('click', () => setMode(tab.dataset.mode));
});

els.startPauseBtn.addEventListener('click', () => {
  requestNotificationPermission();
  state.running ? stopTimer() : startTimer();
});

els.resetBtn.addEventListener('click', () => {
  stopTimer();
  state.remaining = state.duration;
  updateDisplay();
});

els.skipBtn.addEventListener('click', () => {
  stopTimer();
  state.remaining = 0;
  completeSession();
});

[els.focusMinutes, els.shortMinutes, els.longMinutes, els.longEvery].forEach(input => {
  input.addEventListener('change', () => {
    saveSettings();
    if (!state.running) {
      const minutes = getMinutesForMode(state.mode);
      state.duration = minutes * 60;
      state.remaining = state.duration;
      updateDisplay();
    }
  });
});

loadSettings();
setMode('focus', true);
renderStats();
