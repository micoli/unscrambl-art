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

- `src/rules`: the rules, the scramble and the solver, in pure TypeScript.
- `src/pictures`: the album. `cut.ts` is made by `tools`, where `sheets.mjs` names each panel.
- `src/library`: photos, stars and unfinished games, kept in the `localStorage` of the browser, and the links that share a picture.
- `src/photo`: turns a photo into a picture, on the device. `src/levels` makes the proved levels in a worker.
- `src/view`: the canvas, which animates what the rules have already decided.
- `src/feel`: sounds, made on the fly, and vibrations. `src/settings` turns them off.
- `public/sw.js`: keeps the built game for playing offline. It needs HTTPS or localhost, and so does installing.
- `src/ui`: the React interface. Player-facing strings are in `src/i18n`.

Each push to `main` is checked, then published on GitHub Pages.
