# Unscrambl'Art

A calm pixel art puzzle in the browser, phones first. Play it on https://micoli.github.io/unscrambl-art/. See the [glossary](GLOSSARY.md) and the [decisions](docs/adr).

| Command | What it does |
|---|---|
| `npm run dev` | The game on http://localhost:5270 |
| `npm run phone` | The game on the local network, port 5271; stop `npm run dev` first |
| `npm test` | Rules, scramble and solver, without a browser |
| `npm run preview` | The built game on port 5272, the only one that works offline |
| `npm run album` | Cuts the sheets of `pictures/sheets` again; needs ImageMagick and Node 24 |
| `npm run lint`, `npm run build` | Checks before finishing a change |

- `src/rules`: the rules, the scramble and the solver, in pure TypeScript. `zones.ts`, `colouring.ts` and `deduction.ts` are for the colouring mode.
- `src/pictures`: the album. `cut.ts` and `cutLarge.ts` are made by `tools`, where `sheets.mjs` names each panel.
- `src/library`: photos, stars and unfinished games, kept in the `localStorage` of the browser, and the links that share a picture.
- `src/photo`: turns a photo into a picture, on the device. `src/levels` makes the proved levels in a worker.
- `src/view`: the canvas, which animates what the rules have already decided.
- `src/feel`: sounds, made on the fly, and vibrations. `src/settings` turns them off.
- `public/sw.js`: keeps the built game for playing offline. It needs HTTPS or localhost, and so does installing. `src/offline/newVersion.ts` looks for a new version at the start, every ten minutes and when the game comes back to the screen; the home then offers to load it.
- `src/telemetry`: counts the games started, failed and won in Sentry. See below.
- `src/ui`: the React interface. Player-facing strings are in `src/i18n`.

Each pull request is checked: lint, tests, build, and a [gitleaks](https://github.com/gitleaks/gitleaks) scan of the whole history for secrets. Each push to `main` goes through the same checks, then is published on GitHub Pages.

## Telemetry

Set `VITE_SENTRY_DSN` when building to send errors and three counters to Sentry; without it nothing is sent. Publishing reads it from the GitHub Actions variable of the same name.

| Metric | Counted when |
|---|---|
| `game.started` | The first touch of a game. A restart is a new game, a resumed one is not |
| `game.failed` | The player gets stuck, once per game, when sorting only. The game can still be won after a rewind |
| `game.won` | The picture is finished |

Each one carries `mode` (`sorting`, `guided` or `mystery`), `origin` (`album`, `photo` or `gift`), `level` (`theme/picture` for the album, `photo/difficulty` or `gift/difficulty` otherwise) and `capacity`, plus `theme` and `format` (`classic` or `large`) for the album or `difficulty` for the rest. Pictures and photos are never sent.
