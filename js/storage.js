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
