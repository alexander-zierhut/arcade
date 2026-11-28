# Status

Version 1.3.0, 2026-11-28. Ready (listed in the selector's first section). The game's design, architecture and
the way to change it are in `DESIGN.md`, `ARCHITECTURE.md` and `HOW-TO-CHANGE.md`; `RELEASE.md` is the checklist.

## What changed in 1.3.0 (the winter look, looks as a list)

From 1 December to 15 January (the first time from 28 November 2026) the game wears a winter look by itself: ten
winter drinks from a German Christmas market in place of the ten cocktails, each in a glazed Christmas-market mug with
a print (the market's outline, snowflakes, stars, apples): Eierlikör, Grog, Glühwein, Weißer Glühwein, Heiße
Schokolade, on Hard the Bratapfelpunsch, Heißer Aperol in a goblet mug, Eierpunsch in a boot mug, Feuerzangenbowle
under a burning sugar loaf, and the Glühweinkessel as the piece that wins. The table is ice under a hut's snowy eaves,
behind it a Christmas market at night drawn in code (huts, the big tree, a Ferris wheel, a Christmas pyramid, the old
town, a street lamp, visitors, a snowman), and snow falls. Rules, radii, points, tables and bests are the same game.

Looks are a list (`config.LOOKS`): winter is the first special look, and another season is an entry there plus its art
and CSS. Each special look has a switch in Settings that works all year (a choice holds for the winter or summer it
was made in) and its own collection and win count. The Collection shows a tab per collection, and hides a special
look's collection out of season until something was found in it, so nobody sees an empty collection they cannot fill.
What a player found and chose per look is stored under its own key, `cocktailMerge.v1.looks`, which a tab still
running 1.2.0 cannot overwrite; a save from before 1.3.0 loads unchanged. When a winter file is missing or broken the
game still starts, in the beach look. Everything is specified in `docs/amendments/winter.md`.

New: `src/game/season.js`, `src/skin.js`, `src/art/winter/` (kit, ten painters, nine props, table, scene),
`src/ui/collection.js` (moved out of `overlays.js`, which was at the file-size limit), `src/style/winter.css`,
`tests/season.test.js`, `tests/browser/winter.js`, and the review tools `tests/browser/painter-shot.js` /
`prop-shot.js`. The older browser checks pin `?skin=summer`.

Proof that the beach look did not change: 22 screens (title, how-to, table chooser, collection, settings, play, pause,
win, game over at 360x678 and 390x844) captured as DOM snapshots from 1.2.0 and from this version in July: the only
difference is the "Winter look" row in the settings (Settings sheet and Pause card); the cocktail contact sheet
(`docs/preview/cocktails.png`) is byte-identical.

Not done: the music, the sounds and the ambience (waves) are the beach bar's in winter too; the app icon, the share
picture and the page title still say Beach Bar.

## What changed in 1.2.0 (three tables, a best per table, the Pineapple Punch)

Every new game (Play, New Game, Play Again, Restart, the R key) opens a chooser: Easy (the former Relaxed), Normal (the
former Standard) or Hard (Normal plus tier 10, the Pineapple Punch, between the Margarita and the Sunrise; DESIGN 2.13).
The chooser shows each table's best; the best is kept per table (`save.bests`), the HUD, the end cards and the share
line say which table, and the title line lists the tables played. A save from before 1.2.0 keeps its single best as
the best of the table it was set to; stored runs restore (old mode names map). The "Relaxed table" switch is gone from
the settings. The strip shows the mode's ladder (10 slots on Hard); the collection shows ten drinks in Hard's order.
Tier ids never changed: the Punch is id 10, the merge order per mode is a ladder of ids (`rules.LADDER / NEXT / RANK /
TOP`); size-dependent effects go by rank. New painter `src/art/tier10-pineapple-punch.js` (a round punch goblet with
ice, one glass straw, a pineapple ring with its crown on the rim), no baked glow.

## What changed in 1.1.2 (the arcade's changelog and profile)

Nothing in the game's own files but the version and the `news.js` entry: the arcade kit now opens the changelog
card by itself on the title once per version for a returning player (one change per page, older / newer), the
selector's "What's new" button shows the same, and the selector's profile holds the backup of every game.
`release.json` says when the game went live (`"released"`, the selector's "New!" badge for two weeks).

## What changed in 1.1.1 (the arcade kit)

The game loads the arcade kit (`shared/`, see `../docs/GAME-SPEC.md` and `../shared/README.md`) first. Nothing in
the game's look or rules changed; the proof was a DOM snapshot of 16 screens at 360×678 and 390×844 before and
after, identical except:

- a round "All games" button in the title's top-left corner (the mute button's counterpart; a fourth chip would
  have pushed the inline how-to card off a 390×844 title), `data-arcade="home"`,
- a Share button on the win card and the game-over card (`Arcade.share`: the OG image with the score line),
- the performance mode switch sets the arcade's (`arcade.perf`): the kit measures frames while playing and
  switches by itself (with a toast); `save.lowGfx` mirrors it and `applyLowGfx` applies it as before,
- the kit's loading screen covers the boot (the title scene load), `Arcade.screen()` is told every state change,
- `manifest.webmanifest` (new, 192 / 512 px icons) makes the game installable; the kit offers it once on phones,
- `news.js` holds what changed per version (this entry; the selector's card shows it).

Gap against the spec: the game is English only (`langs: ['en']` in `Arcade.init`).
