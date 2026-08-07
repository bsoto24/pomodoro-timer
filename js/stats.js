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
