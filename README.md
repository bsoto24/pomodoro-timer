# Pomodoro Timer 🍅

A simple, no-build Pomodoro timer that runs entirely in the browser.

## Features

- Focus / short break / long break modes with a circular progress ring
- Configurable durations and number of focus sessions before a long break
- Daily stats: sessions completed, total focused time, and current streak
- Session history for the current day
- Sound and browser notification when a session ends
- Settings and history persisted locally via `localStorage`

## Usage

Open `index.html` in any modern browser — no build step or server required.

```bash
open index.html
```

## Files

- `index.html` — markup and layout
- `style.css` — styling and light/dark theme support
- `js/constants.js` — shared constants (colors, labels, ring circumference)
- `js/dom.js` — cached DOM element references
- `js/storage.js` — settings and daily history persistence (`localStorage`)
- `js/notifications.js` — completion sound and browser notifications
- `js/stats.js` — daily stats and history rendering
- `js/timer.js` — timer state and countdown logic
- `js/main.js` — event wiring and app initialization (loaded last)
