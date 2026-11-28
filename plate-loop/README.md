# Plate Loop

Game 4 of the arcade (`https://arcade.alzlper.com/plate-loop/`). A sushi conveyor puzzle: plates ride a closed
belt, boxes stand around it, and you tap boxes so that four of a kind end up in one box before the belt jams.
No boosters, no undo, no lives. The idea is a remake of the mechanic behind *Loop Sort*, re-themed.

Status: **0.2.3, ready** (out of beta since 2026-11-27, see [docs/STATUS.md](docs/STATUS.md)). Released as 0.1.0 on
2026-11-04; 0.2.0 rebuilt all 500 levels much harder and added ten Endless difficulties with shareable level codes,
plain graphics and a stream belt; 0.2.3 added levels 501-750. A ready game must migrate its save, never reset it.

## How it plays

- The belt has N plates (4 to 10, per level) and runs one lap in about 8 s. Boxes hold 4 pieces each.
- Tap a box: its front run (the front piece plus the visible pieces of the same kind behind it; a hidden piece ends
  the run) is taken out of the box and paced out one piece at a time: the first piece rides away 0.9 s after the tap,
  then one more every 0.9 s. At the tap each piece gets a reserved free plate (the nearest one behind the mouth); just
  before the piece leaves, that plate sinks through a trapdoor where it is and rises at the mouth under the piece.
- A plate that passes a box drops its piece in when the box is empty or its front piece is the same kind and
  there is room, with two preferences that make a kind skip boxes only to complete a box. Four of a kind close the
  box for good.
- Lost: every plate is full and no box can take any piece on the belt, or the last pieces of a kind are shut in a box
  that can never open again. Won: every kind sits in a closed box. A closing lid reveals what is inside and frees a
  key under it.
- Twists, introduced one by one: hidden pieces (cloche), bound pairs, wrapped boxes (cloth), frozen boxes (ice),
  locked boxes with a key on a piece (shutter), one-way boxes.
- Modes: 750 fixed levels (501-750 are all tight deals, the difficulty-10 recipe, mildest first; progress = highest cleared; a gentle start, a steep middle, a spike every 25 levels built
  of deep traps, nothing hidden at the top), and Endless (difficulty 1 to 10, optional "no luck" = nothing hidden,
  forced from 9 on; hardness is measured on players who look 0 to 16 moves ahead, the hunt lets you pick; the
  score is the streak of cleared generated levels). The generator searches up to 20 s for a level of the wanted
  hardness (a Web Worker); every generated level has a code (`L7-ABCDE`, flags for mechanics switched off, e.g.
  `L9nk-…`) that loads the same level for anyone, also as `?code=` in the address (`?level=501` in the address sets the progress of the fixed levels). "Advanced" in the chooser switches
  mechanics on and off and runs a hunt: searching without end, the hardest kept, play it whenever you like.
- Looks: sushi or plain graphics (flat colour cubes), plates or a particle stream on the belt (settings).

The rules are numbered R1 to R30 in `../docs/plans/plate-loop.md` section 2 (that section is the current rule text,
including the changes after the first playtest); the tests and code comments cite those numbers. The plan is the
design record, these docs describe what is built.

## Run

No build step. Any static server on this folder works (`shared` is a symlink to `../shared`, the server must
follow it):

```sh
cd plate-loop
node -e "require('./tests/browser/serve.js').serve('.').then(s => console.log(s.url))"   # or python3 -m http.server
```

The arcade's own site build (`../scripts/build-site.mjs`) picks the game up from its folder; nothing is registered.

## Test

```sh
npm install              # once: playwright-core, only needed for the browser suite and the scripts
npm test                 # node --test "tests/*.test.js": engine, rules-adversarial, gen, gen-adversarial, levels, layouts, rng
npm run test:browser     # tests/browser/run.js: headless Chrome, boot, ui.spec.js + scene.spec.js, real levels played with
                         # real pointer taps, layout at five viewports, preview screenshot (needs a system Chrome; a few minutes)
node tests/browser/ui.spec.js      # UI + kit integration alone (also scene.spec.js); exit 1 on a failure, screenshots of
                                   # failed checks go to tests/browser/artifacts/
```

From the repo root, `npm test` also builds the site and boots this game (`BOOT` in `tests/site.test.mjs`), and
`node scripts/check-versions.mjs` / `node scripts/check-storage.mjs` check the version places and the storage keys.
`npm test` in the game folder takes about 15 s because `levels.test.js` re-certifies a subset of the 500 levels.

## Folder

```
index.html  news.js  manifest.webmanifest  release.json  package.json   what the arcade reads
shared/                      symlink to ../shared (the arcade kit; never edited here)
src/                         the game, see docs/ARCHITECTURE.md
src/levels/                  layouts.js, levels-001-100.js + levels-101-500.js + levels-501-750.js (generated data), seeds.js (seed table of 1-100)
src/gen/                     rng, solver (+ analyze), bot, generator (+ hardness, codes), worker.js (the Endless search thread)
assets/sprites/*.svg         the art, drawn to docs/ART.md; assets/icons/ the app icons and og-image.png
tests/                       node suites, tests/browser/ (static server, run.js, ui.spec.js, scene.spec.js, render check page)
scripts/                     gen-levels.mjs, level-curve.mjs, analyze-levels.mjs and tune-levels.mjs (level data, dev only),
                             level-plans/*.json (seed table of 101-750), gen-pool.mjs + pool-to-plan.mjs (the search on every core for 501-750), render-svg.js (contact sheets, SVG lint), icons.js, release.sh
docs/                        API.md (module contract), ART.md (sprite spec), ARCHITECTURE.md, HOW-TO-CHANGE.md,
                             RELEASE.md, STATUS.md, levels-tuning.md (generated report), preview/ (screenshots)
```

Plain ES5 in `src/` (var, functions, no classes or arrow functions), one global `PlateLoop`, every engine, gen and
levels file also sets `module.exports` so node loads it directly. Storage keys start with `plateLoop.`
(`plateLoop.save` holds the progress). Everything the kit does (loading screen, language, install, performance
mode, news card, share, backup) comes from `shared/`; see `../docs/GAME-SPEC.md`.
