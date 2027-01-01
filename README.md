# More programs

All games and apps by Sjoerd v Room in one shareable page: **https://umop3p1sdn.github.io/More-programs/**

- `index.html` — the page (newest first, one "Play now" per program, live "playing now" counter, share + QR)
- `more.js` — tiny anonymous counter every program loads:
  `<script src="https://umop3p1sdn.github.io/More-programs/more.js" data-app="ID" defer></script>`
  It writes to the Firebase Realtime Database under `stats/apps/<ID>/` only: `online/<session>` (timestamp, every minute) and `dag/<YYYY-MM-DD>` (+1 once per device per day). No names, no location, no cookies. `window.MorePrograms.open()` opens this page.
- `stats.html` — private dashboard (not linked): now open, today, month, year, and users per day over 2027 per program.
- `img/` — card images (960×540), `og.jpg` share image, `qr.png`.

App IDs: tracker, checkers, basket, stepforward, piano, cosmic, diepetrip.
