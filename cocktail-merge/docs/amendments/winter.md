# Amendment: the winter skin (1.3.0)

A second look for the whole game: ten winter drinks from a German Christmas market instead of the ten cocktails, a
frozen table under a market hut's eaves, a Christmas market at night behind it, falling snow. Rules, radii, points,
tables and bests are untouched; the skin changes what is drawn, what the drinks are called and which collection a
discovery goes to. It is on by itself from 1 December to 15 January and has a switch in the settings.

Sections 1 to 3 are the art contract and what was drawn (the drinks), section 4 the looks, their seasons, the switch
and the collections, section 5 the scene's props, section 6 the scene, section 7 the files, the tools and the tests.

## 1. The winter painter contract

One file per drink, `src/art/winter/tierN-<name>.js`, registering `CM.art.winter[N]` (N = the tier id it replaces):

```js
art.winter[N] = {
  key: '#RRGGBB',          // key colour: strip badge, collection, merge ring, caustic
  accent: '#RRGGBB',       // optional second colour (T9 only)
  name: 'Glühwein',        // the drink's name
  top: 2.45,               // sprite bounds above the anchor in R-units (= highest authoring y, negated, + 0.45 + ~0.1 air)
  paint: function (ctx, h, opts) { ... },
  particles: [{ shape: 'teardrop', color: '#C2183A' }, ...]   // 2 to 4 entries; shapes: circle, square, teardrop, wedge, leaf, petal, ring
};
```

- `paint(ctx, h, opts)`: `ctx` is already in **authoring coordinates** of DESIGN 4.2: R-units (1.0 = the collider
  radius), x = 0 is the centre, the base stands at **y = +0.45**, the drink rises toward **negative y**.
  `h = { glass: CM.art.glass, garnish: CM.art.garnish, kit: CM.art.wkit }`. `opts.icon` is true for HUD icons
  (28 to 96 px): leave the steam out there.
- **Bounds.** Everything painted must stay inside x in [-1.45, +1.45] and y in [-(top - 0.45), +1.05] (authoring).
  `top` may be at most 3.55. The body is centred on x = 0 and its widest part reaches 0.95 at most; handles and
  garnish may reach 1.35.
- **Christmas-market mugs, not glasses** (owner, 2026-11-28: "it should not be just a normal glass, it should be like
  a Christmas mug ... which usually include some type of an outline of a Christmas market"). Every winter drink
  stands in a glazed ceramic vessel in its key colour with a print round it: the market's outline
  (`kit.marketPrint`), snowflakes, stars, firs or apples. The recipe is `kit.mug(ctx, spec, opts)`, the ceramic
  counterpart of `glass.paint`: handle, glazed body from a `glass.profile(...)`, the print clipped to the body,
  gloss, the opening with the drink's surface and what floats on it, what stands in the mug, the lip, the front
  garnish. The drink shows only in the opening, so the glaze carries the key colour. Vessels that are not a plain
  mug (the boot, the kettle) use `kit.ceramic(ctx, trace, colour)` and draw their opening themselves.
- Deterministic: randomness only from `info.rnd` (the seeded RNG `kit.mug` and `glass.paint` pass) or `glass.rngFor(tier)`.
  No `Math.random`, no `Date`, no images, no text, no `ctx.filter`, ES2018 syntax (no `?.`, `??`), at most 400 lines.
- Light comes from the upper left, as in every summer painter. Hot drinks get `kit.steam` (not in icon mode).
- Mugs have their handle on the **right** (`kit.handle`, called in the `back` step).

Check a painter with `node tests/browser/painter-shot.js src/art/winter/<file>.js --out <png>`: it draws the painter
on the snow table, in front of the night scene, as icons and as a silhouette, prints what the art uses of its bounds
and fails when something is painted outside them or the painter throws.

`src/art/winter/tier3-gluehwein.js` is the reference painter; `src/art/winter/kit.js` holds the shared helpers
(`mug`, `marketPrint`, `printRow`, `wrapPoint`, `wrapFill`, `handle`, `steam`, `cinnamon`, `starAnise`, `cream`,
`marshmallow`, `holly`, `snowflake`, `ceramic`, `traceBand`).

`kit.cream` standing exactly on a rim leaves the front lip showing through; the painters put its centre 0.15 to 0.2
below the rim so it overflows.

## 2. The lineup

Sizes rise with the merge order; each drink keeps the radius, points and tier id of the cocktail it replaces. Ten
drinks must be told apart at 28 px, so every one has its own silhouette and its own key colour.

| Order | Id | Replaces | Winter drink | Key colour | Vessel (silhouette) |
|---|---|---|---|---|---|
| 1 | 1 | Tequila Shot | Eierlikör | `#FFC93C` egg yellow | a little cup with stars, cream dollop |
| 2 | 2 | Old Fashioned | Grog | `#C7772A` amber | low wide stoneware mug, market print |
| 3 | 3 | Cosmopolitan | Glühwein | `#C2183A` crimson | the classic straight mug, market print |
| 4 | 4 | Mojito | Weißer Glühwein | `#DDE27A` pale lemon | tall slim mug, green market print |
| 5 | 5 | Margarita | Heiße Schokolade | `#8A5636` chocolate | round-bellied mug with snowflakes under a cream mound |
| 6 (Hard) | 10 | Pineapple Punch | Bratapfelpunsch | `#A8C84E` apple green | wide bowl-like mug with printed apples |
| 7 | 6 | Tequila Sunrise | Heißer Aperol | `#FF7A1A` orange | goblet mug on a foot, market print |
| 8 | 7 | Piña Colada | Eierpunsch | `#3B8FD9` blue | glazed boot mug with a white cuff |
| 9 | 8 | Coconut Cocktail | Feuerzangenbowle | `#8E44AD` violet | barrel mug under tongs with a burning sugar loaf |
| 10 | 9 | Sangria Verde | Glühweinkessel | `#0F7A4F` green, accent `#FFD23F` | enamel kettle with a ladle |

## 3. The drinks as drawn

The numbers live in the painter files; this is what each one shows, so a later change keeps the idea. Every vessel
is glazed ceramic in the drink's key colour; the drink itself shows in the opening.

- **T1 Eierlikör** (`tier1-eierlikoer.js`): the smallest piece, a little tapered egg-yellow cup with a row of white
  stars, a small handle; a whipped-cream dollop with cocoa specks on top, a golden wafer roll. No steam (served cold).
- **T2 Grog** (`tier2-grog.js`): the low, wide mug in amber stoneware with the market's outline in cream; the amber
  grog with a lemon wheel and a star anise in the opening, a lemon wedge on the left rim, three wisps of steam.
- **T3 Glühwein** (`tier3-gluehwein.js`, the reference): the classic straight mug in crimson with the market's outline
  in white and lit windows, a white foot ring and lip; the wine with an orange slice and a star anise, a cinnamon
  stick, an orange wheel slotted on the left rim, steam.
- **T4 Weißer Glühwein** (`tier4-weisser-gluehwein.js`): the tall, slim mug in pale lemon with the market's outline in
  fir green and gold dots; the wine with a lemon wheel, cranberries and a star anise, a rosemary sprig standing in
  it, a lemon wheel on the left rim.
- **T5 Heiße Schokolade** (`tier5-heisse-schokolade.js`): the round-bellied mug in chocolate brown with a row of white
  snowflakes; a tall cream mound with a chocolate drizzle, cocoa specks and three mini marshmallows, a wafer roll.
- **T10 Bratapfelpunsch** (`tier10-bratapfelpunsch.js`, Hard only): the wide, bowl-like mug in apple green with little
  red apples printed round it; the golden punch with green apple slices and a star anise, two fanned green slices on
  the left rim, a cinnamon stick, steam.
- **T6 Heißer Aperol** (`tier6-heisser-aperol.js`): the one piece on a foot, a goblet mug in bright orange (a round cup
  on a short ceramic stem) with the market's outline in cream; an orange wheel floating and one on the left rim, a
  star anise, a cinnamon stick, steam.
- **T7 Eierpunsch** (`tier7-eierpunsch.js`): the Christmas-market boot mug in glazed blue with white snowflakes, the
  toe to the left, a darker sole and heel, a white fur cuff around the top, a white handle; the pale yellow punch
  under a cream mound with cinnamon, a cinnamon stick.
- **T8 Feuerzangenbowle** (`tier8-feuerzangenbowle.js`): the big barrel mug in deep violet with the market's outline in
  gold-cream and a gold lip; steel tongs across the rim, a white sugar loaf lying on them with a caramelised tip and
  drops falling into the punch, and a blue rum flame with a second tongue rising from the sugar. No steam: the
  flame is the eye-catcher. Baked glow (as T8 always had).
- **T9 Glühweinkessel** (`tier9-gluehweinkessel.js`): the prize. A dark green enamel kettle with a rolled gold rim, a
  gold belly band and pinstripe, a row of white snowflakes, two gold ring handles; red wine in the opening with
  three orange wheels, a star anise and a cinnamon stick; a silver ladle, a holly sprig with a bow on the rim, steam.
  `sparkles` (the two live twinkles) sit on the gold rim and the gold band. Baked gold glow and the live aura as
  for the Sangria jug.

## 4. Looks, seasons, the switch and the collections

The game has a base look, `summer` (the beach bar, the cocktails), and a list of special looks, `config.LOOKS`. Winter
is the first; the code is written so that another one (an Easter look, say) is an entry in that list plus its art and
CSS, and nothing else names a look (owner, 2026-11-28: "make it so that in the future it could be even more
collections").

- **A look's entry** (`config.LOOKS[i]`): `key`, `SEASON` (`FROM` / `TO` as [month, day], every year, may wrap over New
  Year; `FIRST` = [year, month, day] lets the first season begin early: winter's began on 28 November 2026), `LABEL` and
  `NOTE` (its settings switch), `SUBTITLE`, `TEXT` (what it says differently: the win card, the toasts, the share
  line, the collection's name, "Prost!" for the kettle burst, the page and theme colours), `TIERS` (name and colours
  by tier id), flags (`ICE`: a pale cold table, so blue shadows and a dark danger line; `GLOW`: baked glow colours).
  Its art registers under its key: `CM.art[key][tierId]` painters, `CM.art[key + 'Scene']` the table, roof and
  background set; its page styles hang on `body.skin-<key>`.
- **Season** (`src/game/season.js`, pure, tested in `tests/season.test.js`): `seasonal(date)` is the look in season (the
  first of the list that is), else `summer`. Winter: 1 December to 15 January, in the player's own time zone.
- **Switch.** Settings has one switch per special look ("Winter look"), all year. A choice is stored as
  `save.look = { look, p }` where `p` is the *period* it was made in: a season (`winter2026` = the winter that began
  in 2026, across New Year) or the months between two seasons (`summer2027-0115` = 2027 after the season that ended on
  15 January). While that period lasts the choice wins; when a season starts or ends it is forgotten and the season
  decides again. Choosing what the season does anyway stores nothing (`null`).
- **`CM.skin`** (`src/skin.js`): reads the calendar, holds the current look (`key()`, `is(key)`, `special()`), sets the
  body class and the theme colour, and answers what differs per look: `tier(t)` / `name(t)` / `color(t)`, `text(key)`,
  `subtitle()`, `flag(name)`, `painters()`, `scene()`, and the collections: `found(save, look)`, `credit(save, bits)`,
  `won(save)`, `wins(save, look)`, `pages(save)`. `apply(save)` runs at boot, when the page becomes visible again and
  after a switch; listeners (`onChange`) rebuild what holds a look. `?skin=winter|summer` forces a look and
  `?today=YYYY-MM-DD` sets the date (tests, reviews).
- **A collection per look.** `save.discovered` stays the cocktails'; `save.looks[key] = { found, wins }` holds a special
  look's collection (the same bits by tier id) and how often its top drink was mixed. A discovery goes to the look
  that is on at that moment (`app/dispatch.js`). Bests and the highest tier are shared: it is the same game.
  `save.wins` stays the total; the title shows the current look's own count ("Kettles filled" / "Sangrias mixed").
- **Never an empty collection nobody can fill** (owner, 2026-11-28). The Collection sheet and the Pause card show a
  tab per collection of `CM.skin.pages(save)` (`src/ui/collection.js`): the cocktails always, a special look's
  collection while that look is worn or in season, or once something was found or won in it. A player who joins in
  February sees the cocktails only, without tabs; the winter collection appears when winter comes, or when they turn
  the switch on, which works all year, so it is reachable whenever it is visible.
- **Stored under its own key.** `save.look` and `save.looks` are written to `cocktailMerge.v1.looks`
  (`config.LOOKS_KEY`, `ui/storage.js`), not into the save's key. A tab that still runs 1.2.0 rewrites the save field
  by field and would drop what it does not know; it never touches the looks key.
- **A switch in the middle of a game** repaints everything and the game goes on. The drinks that run met before the
  switch are not credited to the other collection: `ctx.runSkinMixed` is set, the run record remembers it
  (`meta.skin`), and the collection then counts only what was saved, not the run in progress.
- **A switch rebuilds**: the sprite caches (`art.buildSprites` keys them by look), the table, background and roof
  caches and the static scene canvas (`render.skinChanged`), the picture scene when the base look comes back
  (`app.refreshScene`; no picture is picked or loaded while a special look is on), the headroom zoom (the drinks'
  heights differ, so `main.relayout`), the strip and NEXT icons (`ui.skinChanged`) and the overlay that is up
  (`ui.refreshSkin`).
- **A broken look does not stop the game.** The boot guard checks a special look's files softly (`LOOK_CHECKS` in
  `index.html`): when one is missing or broken, `CM.lookBroken[key]` is set, the game starts and never wears or
  offers that look.

## 5. The scene's props

The Christmas market behind the table is composed by `src/art/winter/scene.js` from a few props, each drawn by its own
file `src/art/winter/prop-<name>.js` that registers `CM.art.wprops.<name>`:

```js
art.wprops.hut = {
  aspect: 1.25,            // width / height of the prop's box
  variants: 3,             // how many looks paint() knows (o.variant = 0 .. variants - 1)
  paint: function (ctx, w, h, o) { ... },
  lights: function (w, h, o) { return [[x, y, r, '#FFE08A'], ...]; }   // optional: bulbs the scene makes twinkle
};
```

- **Coordinates.** Canvas pixels. The prop stands on the ground line **y = 0**; its box is x in [0, w], y in [-h, 0]
  (up is negative), with w = aspect * h. Nothing may be painted outside the box (a soft ground shadow excepted, up to
  0.03 h below y = 0). Every length is a fraction of w or h: the same prop is drawn 40 px and 220 px tall.
- **Night scene.** The market is seen at night under a deep blue sky (`#0E1A36` to `#2B4272`) on white-blue snow
  (`#DCE8F4`). Props are lit warmly from inside and from their own lamps: wood `#8A5A34` / `#6B4226` / `#B07A4A`,
  window and lamp light `#FFD98A` / `#FFB347`, snow `#FFFFFF` with shade `#C9DCEC`, fir green `#1F5F3F` / `#2F7D4F` /
  `#184A32`, Christmas red `#C2183A`, gold `#FFD23F`.
- **Style.** The same flat, friendly cartoon look as the cocktails and the summer scenery (`src/art/scenery.js`):
  clear shapes, two or three tones per material, soft gradients, dark outlines only where they help; no text, no
  images, no blur filters. Snow lies on every roof and branch as a soft white cap with a blue-grey underside.
- **Lights.** `paint` does NOT draw the bulbs of fairy lights; `lights(w, h, o)` returns where they are (same
  coordinates, radius in px, a colour) and the scene draws them with a glow and makes them twinkle. Lit windows and
  the glow of a counter are part of `paint`.
- Deterministic: randomness only from `CM.art.glass.mulberry32(seed)` with `o.seed`. No `Math.random`, no `Date`,
  ES2018 syntax, at most 400 lines.

Check a prop with `node tests/browser/prop-shot.js src/art/winter/prop-<name>.js --out <png>`.

| Prop | Aspect | Variants | What it is |
|---|---|---|---|
| `hut` | 1.25 | 3 | A wooden market stall: plank walls, a pitched roof under thick snow with icicles at the eaves, an open serving hatch glowing warm with a counter, a striped awning over it (variant 0 red/white, 1 green/white, 2 blue/white), a fir garland with a red bow along the eaves, things on the counter (mugs, a pretzel, gingerbread hearts). Lights: a chain of bulbs along the eaves. |
| `tree` | 0.62 | 1 | The market's big Christmas tree: four or five tiers of dark fir green, snow on the branch tips, red and gold baubles, a gold garland, a gold star on top with a soft glow, a short trunk in a snow-covered tub. Lights: 24 to 30 bulbs spread over the tree in warm white, red, gold and blue. |
| `skyline` | 4.0 | 1 | The old town behind the market as one long silhouette, tileable (its left and right edges are the same height and it can be repeated side by side): gabled houses of different heights with snowy roofs, a church with a pointed spire near the middle, a few chimneys with thin smoke; one flat dark blue-violet tone family (`#1C2A52` / `#243561`) so it stays in the background, with small warm lit windows. No lights(). |
| `fir` | 0.6 | 2 | A plain snow-laden fir: variant 0 a tall slim one, variant 1 a lower broader one; three or four tiers, heavy snow caps on each tier, a little trunk. No lights(). |
| `snowman` | 0.75 | 1 | A friendly snowman: three snowballs, a carrot nose, coal eyes and smile, a red scarf, a black top hat with a red band, twig arms, one arm holding a small steaming mug. No lights(). |
| `wheel` | 1.0 | 1 | The market's Ferris wheel, seen from the front and far away: a big ring on an A-frame, spokes, twelve small gondolas in red, gold and green hanging level, a hub with a star, snow on the frame's feet. Dark steel tones so it stays behind the huts. Lights: bulbs all round the ring and along the spokes. |
| `pyramid` | 0.55 | 1 | A Christmas pyramid (Weihnachtspyramide), the wooden tower of German markets: three round tiers getting smaller toward the top, each a little stage with carved figures behind a railing under a snow-edged roof, a big propeller of wooden blades on top, warm light inside each tier. Lights: candles round every tier. |
| `people` | 1.6 | 3 | A small group of market visitors seen from behind or the side in winter coats, scarves and bobble hats, one holding a mug, one a child's hand (variant 0: three adults; 1: a couple with a child; 2: two friends and a dog). Simple friendly shapes, no faces needed, a soft shadow on the snow. No lights(). |
| `lamp` | 0.3 | 1 | An old iron street lamp: a dark post on a small base, a lantern head glowing warm, a fir wreath with a red bow hanging under the lantern, a snow cap on top. Lights: one bulb, the lantern's flame. |

## 6. The scene, the table and the roof

`src/art/winter/table.js` and `scene.js` register `CM.art.winterScene` with the same five functions and signatures
as `src/art/scenery.js` (`paintBackground`, `paintBackgroundLive`, `paintTable`, `paintRoof`, `paintRoofLights`) plus
`paintSnow`; `render/frame.js` asks `sc()` for the current look's set. Winter never draws the image scenes of
`art/backgrounds.js`.

- **Table:** the same table in darker spruce; its top is ice over packed snow in a mid ice blue (`#C3D9EC` to
  `#D9E8F4`), chosen so the mugs' light lips and gloss read on it; drift lines, frost stars, fir twigs,
  cones and berries frozen in (where the beach table has shells); a snow bank on the far rail and a cap on each near
  corner. The danger line is slate blue with a white under-stroke on the ice, shadows are blue-grey
  (`scenery.js` asks the look).
- **Roof:** the hut's eaves: a plank fascia, a beam, a snow blanket hanging over it with icicles, a fir garland on the
  catenary with a red bow where two spans meet, coloured bulbs twinkling (`paintRoofLights`, every frame, as the
  beach's bulbs).
- **Background** (`scene.js`, `plan(lay, vw)` places the props of section 5): night sky with stars and a moon, the
  old town's skyline on the horizon (62 % of the table's far edge), the Ferris wheel over the roofs, a fir, the
  Christmas pyramid, three market huts, a street lamp, the big Christmas tree left of the centre, visitors at the
  stalls, a warm haze behind the far mugs, the snow field with drifts and glitter, a snowman and a little fir beside
  the table's far end, gifts under the strip. A canvas wider than the stage gets more huts, firs, lamps and visitors
  to both sides. Everything is drawn in code: no picture, no licence. Live: the props' bulbs and ten stars twinkle; on phones and in performance mode the scene is one
  static picture with the bulbs at full brightness, like every scene.
- **Snow** (`paintSnow`, registered as the scene's `paintOver`): 44 flakes of three depths on the game canvas over everything, every frame, also on phones
  (44 small arcs); off in performance mode; frozen with reduced motion.
- **Page** (`src/style/winter.css`, `body.skin-winter`): the page colour behind the canvas is the night sky, the
  green of the ribbon, the NEXT frame, the strip and the switches turns Christmas red, the collection's winter
  cards stand on ice. The cards stay cream and brown.
- **Not changed:** music, sounds, the coin, the title's dedication tag, the app icon and the share picture.

## 7. Files, tools, tests

```
src/config.js                      LOOKS (the special looks), LOOKS_KEY
src/game/season.js                 pure: seasonal, inSeason, period, current, choose, normalizeChoice
src/skin.js                        CM.skin: the current look and what differs per look
src/art/winter/kit.js              shared helpers of the winter painters (CM.art.wkit)
src/art/winter/tierN-*.js          the ten painters (CM.art.winter[N])
src/art/winter/prop-*.js           hut, tree, skyline, fir, snowman, wheel, pyramid, people, lamp (CM.art.wprops)
src/art/winter/table.js, scene.js  CM.art.winterScene: table, roof, background, snow
src/ui/collection.js               the collection, a tab per visible look
src/style/winter.css               the page in winter, the collection tabs
```

- `node tests/browser/painter-shot.js src/art/winter/tier*.js` (`npm run preview:winter`) writes
  `docs/preview/winter-drinks.png`; `node tests/browser/prop-shot.js src/art/winter/prop-*.js` the props.
- `tests/season.test.js`: the season's edges, the periods, the choice's life, the save fields, every look's names and
  colours.
- `tests/browser/winter.js` (part of `npm run test:browser`): the look by date, a game into the winter collection, no
  empty winter collection out of season, the switch and its expiry over three years, the tabs, a switch in the
  middle of a game, an old version's write, a winter file that fails to load, the title at three sizes. The older
  browser checks pin `?skin=summer`, so they say the same thing in December.

**Adding another look** (Easter, say): an entry in `config.LOOKS` (key, SEASON, LABEL, NOTE, SUBTITLE, TEXT, TIERS,
flags); ten painters registered as `CM.art.<key>[tierId]` and a scene as `CM.art.<key>Scene` (the functions of
section 6); their `<script>` tags and a `LOOK_CHECKS.<key>` list in `index.html`; a `body.skin-<key>` block of CSS.
Seasons should not overlap (the first of the list wins).
