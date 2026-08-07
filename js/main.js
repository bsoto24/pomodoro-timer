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
