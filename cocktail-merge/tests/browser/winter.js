// tests/browser/winter.js: the winter look in the real page (docs/amendments/winter.md; required and awaited by run.js).
// The calendar is set with ?today=YYYY-MM-DD, so the checks say the same thing on every day of the year.
//
//   1. Season: on 24 December the page is in the winter look by itself (body class, subtitle, the ten winter painters
//      and five props registered, the first drink called Eierlikör); a game discovers into the winter collection
//      (save.discoveredW) and leaves the cocktails' collection alone; the HUD, the strip and the Pause card fit the
//      viewport; no page errors. On 1 July the same profile is back on the beach with its cocktails.
//   2. The switch: in July a new player's collection shows the cocktails only (no empty winter collection); the Settings
//      switch "Winter look" turns winter on (stored as a choice for that summer), a reload keeps it, the collection
//      sheet then has two tabs and shows the other look's drinks on a tab press; the next
//      winter is winter anyway, and in the summer after it the old choice is forgotten. In December the switch turns
//      winter off, and that holds until the season ends.
//   3. A switch in the middle of a game: the table is repainted without errors and the game goes on, and the drinks
//      this run met before the switch are not credited to the other collection.
//   4. An old version's tab writes the save: the winter collection and the chosen look survive (their own key).
//   5. A winter file fails to load: the game starts in the base look, without a winter switch or collection.
//   6. Title in winter at 360x640, 390x844 and 1280x800: Play inside the viewport, no page errors.
// Exports run(browser, h) with the helpers of run.js.
'use strict';
var url = require('url');

var STORE_KEY = 'cocktailMerge.v1', LOOKS_KEY = 'cocktailMerge.v1.looks';

function at(h, query) { return url.pathToFileURL(h.PAGE).href + query; }
async function open(page, h, query, label) {
  await page.goto(at(h, query), { waitUntil: 'load' });
  if (!(await h.waitState(page, 'TITLE', 15000))) { h.fail(label + ': the game did not reach TITLE'); return false; }
  await h.sleep(300);
  return true;
}
function look(page) {
  return page.evaluate(function () {
    var CM = window.CM, w = CM.art.winter || {}, p = CM.art.wprops || {}, s = CM.app.ctx.save || {};
    return {
      skin: CM.skin.key(), body: document.body.classList.contains('skin-winter'), sub: document.getElementById('logo-sub').textContent,
      name1: CM.ui.tierName(1), painters: Object.keys(w).length, props: Object.keys(p).length, choice: s.look || null,
      discovered: s.discovered | 0, discoveredW: CM.skin.found(s, 'winter'), theme: document.querySelector('meta[name="theme-color"]').getAttribute('content')
    };
  });
}
/** What is stored: the save's own key, with the looks key folded in as `winter` (the choice) and `discoveredW` (the winter collection). */
function stored(page) {
  return page.evaluate(function (k) {
    var o = {}, L = {};
    try { o = JSON.parse(localStorage.getItem(k[0])) || {}; } catch (e) { o = {}; }
    try { L = JSON.parse(localStorage.getItem(k[1])) || {}; } catch (e2) { L = {}; }
    o.mainHasLooks = ('looks' in o) || ('look' in o);
    o.winter = L.look || null; o.discoveredW = (L.looks && L.looks.winter && L.looks.winter.found) | 0; o.winsW = (L.looks && L.looks.winter && L.looks.winter.wins) | 0;
    return o;
  }, [STORE_KEY, LOOKS_KEY]);
}
async function inside(page, h, label, selectors) {
  var bad = await page.evaluate(function (sels) {
    var out = [], vw = window.innerWidth, vh = window.innerHeight;
    sels.forEach(function (s) {
      var el = document.querySelector(s); if (!el) { out.push(s + ' missing'); return; }
      var b = el.getBoundingClientRect();
      if (b.width <= 0 || b.height <= 0) out.push(s + ' not visible');
      else if (b.left < -0.5 || b.top < -0.5 || b.right > vw + 0.5 || b.bottom > vh + 0.5) out.push(s + ' outside the viewport');
    });
    if (document.documentElement.scrollWidth > vw + 1) out.push('horizontal overflow');
    return out;
  }, selectors);
  if (bad.length) h.fail(label + ': ' + bad.join('; ')); else h.ok(label + ': ' + selectors.length + ' elements inside the viewport');
}
/** n launches through the real loop (botAim), waiting for each to leave the launcher. */
async function launches(page, h, n) {
  for (var i = 0; i < n; i++) {
    await page.evaluate(function () {
      var CM = window.CM, g = CM.app.ctx.game;
      CM.game.setAim(g, CM.game.botAim(g, 0.5)); CM.game.requestLaunch(g);
    });
    await h.sleep(520);
  }
}

async function season(browser, h) {
  var label = 'winter season', errors = [];
  var context = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  var page = await context.newPage();
  h.watch(page, label, errors);
  try {
    if (!(await open(page, h, '?today=2026-12-24&seed=7', label))) return;
    var L = await look(page);
    if (L.skin === 'winter' && L.body) h.ok(label + ': 24 December is winter by itself'); else h.fail(label + ': 24 December gives the ' + L.skin + ' look');
    if (L.sub === 'Winter Market') h.ok(label + ': the title says Winter Market'); else h.fail(label + ': the subtitle is "' + L.sub + '"');
    if (L.painters === 10 && L.props >= 5) h.ok(label + ': ten winter painters and the props are registered'); else h.fail(label + ': ' + L.painters + ' winter painters, ' + L.props + ' props');
    if (L.name1 === 'Eierlikör') h.ok(label + ': the first drink is the Eierlikör'); else h.fail(label + ': the first drink is called "' + L.name1 + '"');
    if (L.theme !== '#6CC9F2') h.ok(label + ': the theme colour follows the look'); else h.fail(label + ': the theme colour is still the beach sky');
    await page.evaluate(function () { window.CM.app.newGame(7, 'hard'); });
    if (!(await h.waitState(page, 'PLAY', 5000))) { h.fail(label + ': no game'); return; }
    await launches(page, h, 8);
    var st = await h.appState(page), sv = await stored(page);
    if (st.launches >= 8 && !Object.keys(st.errors || {}).length) h.ok(label + ': ' + st.launches + ' launches on the winter table, no guarded errors');
    else h.fail(label + ': ' + st.launches + ' launches, errors ' + JSON.stringify(st.errors));
    if ((sv.discoveredW | 0) > 0 && (sv.discovered | 0) === 0) h.ok(label + ': discoveries go to the winter collection only (mask ' + sv.discoveredW + ')');
    else h.fail(label + ': discovered ' + sv.discovered + ', discoveredW ' + sv.discoveredW);
    await inside(page, h, label + ' HUD', ['#hud-pill', '#btn-pause', '#btn-mute', '#hud-next', '#strip']);
    var pix = await page.evaluate(function () {             // the table is really painted in this look: ice, not sand (no beach picture has tainted the canvas here)
      var c = document.getElementById('game-bg'), x = c.getContext('2d'), lay = window.CM.app.ctx.lay, p = window.CM.projection.project(lay, 50, 150), d = lay.dpr || 1;
      var px = x.getImageData(Math.round(p.X * d), Math.round(p.Y * d), 1, 1).data; return [px[0], px[1], px[2]];
    });
    if (pix[2] > pix[0]) h.ok(label + ': the table is ice (rgb ' + pix.join(',') + ')'); else h.fail(label + ': the table pixel is rgb ' + pix.join(','));
    var ten = await page.evaluate(function () { return document.querySelectorAll('#strip-slots .slot').length; });
    if (ten === 10) h.ok(label + ': the Hard strip shows ten winter drinks'); else h.fail(label + ': the strip has ' + ten + ' slots');
    await page.evaluate(function () { window.CM.app.setState('PAUSE'); });
    await h.sleep(400);
    await inside(page, h, label + ' pause', ['#ov-pause .card', '#ov-pause [data-act="resume"]']);
    var sw = await page.evaluate(function () { var b = document.querySelector('#ov-pause [data-key="look:winter"]'); return b ? b.getAttribute('aria-checked') : null; });
    if (sw === 'true') h.ok(label + ': the Winter look switch is on'); else h.fail(label + ': the switch says ' + sw);
    // the same profile in July: the beach, the cocktails, and nothing of the winter collection in theirs
    if (!(await open(page, h, '?today=2027-07-01&seed=7', label))) return;
    L = await look(page);
    if (L.skin === 'summer' && !L.body && L.sub === 'Beach Bar' && L.name1 === 'Tequila Shot') h.ok(label + ': 1 July is the beach bar again');
    else h.fail(label + ': 1 July gives ' + JSON.stringify(L));
    if (L.discovered === 0 && L.discoveredW > 0) h.ok(label + ': both collections are kept apart across the seasons'); else h.fail(label + ': masks ' + L.discovered + ' / ' + L.discoveredW);
  } catch (e) { h.fail(label + ': crashed: ' + (e && e.stack || e)); }
  finally { h.reportErrors(label, errors); await context.close(); }
}

async function theSwitch(browser, h) {
  var label = 'winter switch', errors = [];
  var context = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  var page = await context.newPage();
  h.watch(page, label, errors);
  try {
    if (!(await open(page, h, '?today=2027-07-01', label))) return;
    // out of season with nothing found: no empty winter collection is shown, the collection has no tabs
    await page.tap('#ov-title .chip[data-act="collection"]');
    await h.sleep(400);
    var pre = await page.evaluate(function () { return { tabs: document.querySelectorAll('#ov-collection .coll-tab').length, cards: document.querySelectorAll('#ov-collection .coll-card').length }; });
    if (pre.tabs === 0 && pre.cards === 10) h.ok(label + ': in July a new player sees the cocktails only, no empty winter collection'); else h.fail(label + ': July collection ' + JSON.stringify(pre));
    await page.tap('#ov-collection [data-act="close"]');
    await h.sleep(300);
    await page.tap('#ov-title [data-act="settings"]');
    await h.sleep(400);
    await page.tap('#ov-settings [data-key="look:winter"]');
    await h.sleep(500);
    var L = await look(page), sv = await stored(page);
    if (L.skin === 'winter' && L.body && L.sub === 'Winter Market') h.ok(label + ': the switch turns winter on in July, the title follows at once');
    else h.fail(label + ': after the switch ' + JSON.stringify(L));
    if (sv.winter && sv.winter.look === 'winter' && sv.winter.p === 'summer2027-0115' && !sv.mainHasLooks) h.ok(label + ': the choice is stored for that summer, under the looks key');
    else h.fail(label + ': stored choice ' + JSON.stringify(sv.winter) + ', in the main key ' + sv.mainHasLooks);
    await page.tap('#ov-settings [data-act="close"]');
    await h.sleep(300);
    await page.tap('#ov-title .chip[data-act="collection"]');
    await h.sleep(400);
    var tabs = await page.evaluate(function () {
      var t = document.querySelectorAll('#ov-collection .coll-tab'), on = document.querySelector('#ov-collection .coll-tab.on');
      return { n: t.length, on: on ? on.firstChild.textContent : '', cards: document.querySelectorAll('#ov-collection .coll-card').length, line: document.querySelector('#ov-collection .js-collected').textContent };
    });
    if (tabs.n === 2 && tabs.on === 'Winter drinks' && tabs.cards === 10 && /winter drinks/.test(tabs.line)) h.ok(label + ': the collection opens on the winter page of two (' + tabs.line + ')');
    else h.fail(label + ': collection ' + JSON.stringify(tabs));
    await page.tap('#ov-collection .coll-tab:not(.on)');
    await h.sleep(300);
    tabs = await page.evaluate(function () {
      var on = document.querySelector('#ov-collection .coll-tab.on');
      return { on: on ? on.firstChild.textContent : '', line: document.querySelector('#ov-collection .js-collected').textContent, winterCards: document.querySelectorAll('#ov-collection .coll-card.winter').length };
    });
    if (tabs.on === 'Cocktails' && /cocktails/.test(tabs.line) && tabs.winterCards === 0) h.ok(label + ': the other tab shows the cocktails'); else h.fail(label + ': after the tab ' + JSON.stringify(tabs));
    if (!(await open(page, h, '?today=2027-08-15', label))) return;
    L = await look(page);
    if (L.skin === 'winter') h.ok(label + ': a reload later that summer is still winter'); else h.fail(label + ': the choice did not survive a reload');
    if (!(await open(page, h, '?today=2027-12-02', label))) return;
    L = await look(page);
    if (L.skin === 'winter') h.ok(label + ': the next winter is winter'); else h.fail(label + ': 2 December gives ' + L.skin);
    if (!(await open(page, h, '?today=2028-02-01', label))) return;
    L = await look(page);
    if (L.skin === 'summer') h.ok(label + ': the summer after it, the old choice is forgotten'); else h.fail(label + ': February 2028 gives ' + L.skin);
    var feb = await page.evaluate(function () { window.CM.ui.openSheet('collection'); var n = document.querySelectorAll('#ov-collection .coll-tab').length; window.CM.ui.closeSheet(); return n; });
    if (feb === 0) h.ok(label + ': and the still empty winter collection is hidden again'); else h.fail(label + ': February 2028 shows ' + feb + ' collection tabs');
    // the other way round: no winter, please, in December
    if (!(await open(page, h, '?today=2028-12-10', label))) return;
    await page.evaluate(function () { window.CM.main.handlers().onToggleLook('winter', false); });
    await h.sleep(300);
    L = await look(page); sv = await stored(page);
    if (L.skin === 'summer' && sv.winter && sv.winter.look === 'summer' && sv.winter.p === 'winter2028') h.ok(label + ': switched off in December, stored for that winter');
    else h.fail(label + ': off in December gives ' + L.skin + ', stored ' + JSON.stringify(sv.winter));
    if (!(await open(page, h, '?today=2029-01-10', label))) return;
    L = await look(page);
    if (L.skin === 'summer') h.ok(label + ': still off after New Year, in the same winter'); else h.fail(label + ': 10 January gives ' + L.skin);
    if (!(await open(page, h, '?today=2029-12-01', label))) return;
    L = await look(page);
    if (L.skin === 'winter') h.ok(label + ': the winter after that starts on again'); else h.fail(label + ': 1 December 2029 gives ' + L.skin);
  } catch (e) { h.fail(label + ': crashed: ' + (e && e.stack || e)); }
  finally { h.reportErrors(label, errors); await context.close(); }
}

async function midGame(browser, h) {
  var label = 'winter mid-game', errors = [];
  var context = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  var page = await context.newPage();
  h.watch(page, label, errors);
  try {
    if (!(await open(page, h, '?today=2027-07-01&seed=7', label))) return;
    await page.evaluate(function () { window.CM.app.newGame(7, 'easy'); });
    await h.waitState(page, 'PLAY', 5000);
    await launches(page, h, 6);
    var before = await h.appState(page), sv0 = await stored(page);
    await page.evaluate(function () { window.CM.main.handlers().onToggleLook('winter', true); });
    await h.sleep(600);
    await launches(page, h, 4);
    var after = await h.appState(page), sv1 = await stored(page), L = await look(page);
    if (L.skin === 'winter' && after.state === 'PLAY' && after.launches >= before.launches + 4 && !Object.keys(after.errors || {}).length)
      h.ok(label + ': the game goes on in the winter look (' + after.launches + ' launches, ' + after.bodies + ' drinks)');
    else h.fail(label + ': after the switch ' + JSON.stringify(after) + ' look ' + L.skin);
    if ((sv1.discovered | 0) === (sv0.discovered | 0) && (sv0.discoveredW | 0) === 0)
      h.ok(label + ': the cocktail collection is as it was at the switch (mask ' + (sv1.discovered | 0) + '); winter has ' + (sv1.discoveredW | 0));
    else h.fail(label + ': cocktails ' + sv0.discovered + ' -> ' + sv1.discovered + ', winter ' + sv0.discoveredW + ' -> ' + sv1.discoveredW);
    var coll = await page.evaluate(function () {
      window.CM.app.setState('PAUSE');
      var c = window.CM.app.ctx; return { mixed: !!c.runSkinMixed, winter: window.CM.skin.found(c.save, 'winter'), ever: window.CM.ui.everMask('winter', true) };
    });
    if (coll.mixed && coll.ever === coll.winter) h.ok(label + ': the run in progress is not counted for the winter collection'); else h.fail(label + ': ' + JSON.stringify(coll));
  } catch (e) { h.fail(label + ': crashed: ' + (e && e.stack || e)); }
  finally { h.reportErrors(label, errors); await context.close(); }
}

// A tab that still runs 1.2.0 rewrites the save field by field and drops what it does not know. The winter collection
// and the chosen look live under their own key, so they survive it.
async function oldTab(browser, h) {
  var label = 'winter old tab', errors = [];
  var context = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  var page = await context.newPage();
  h.watch(page, label, errors);
  try {
    if (!(await open(page, h, '?today=2026-12-24&seed=7', label))) return;
    await page.evaluate(function () { window.CM.app.newGame(7, 'easy'); });
    await h.waitState(page, 'PLAY', 5000);
    await launches(page, h, 4);
    await page.evaluate(function () { window.CM.main.handlers().onToggleLook('winter', false); window.CM.app.quitToTitle(); });
    await h.sleep(400);
    var before = await stored(page);
    await page.evaluate(function (k) {                       // what 1.2.0 writes: only the fields it knows
      var o = JSON.parse(localStorage.getItem(k)), n = {};
      ['v', 'best', 'bests', 'bestTier', 'muted', 'ambience', 'music', 'showNumbers', 'mode', 'relaxed', 'lowGfx', 'wins', 'discovered'].forEach(function (f) { n[f] = o[f]; });
      localStorage.setItem(k, JSON.stringify(n));
    }, STORE_KEY);
    if (!(await open(page, h, '?today=2026-12-25&seed=7', label))) return;
    var L = await look(page), after = await stored(page);
    if (before.discoveredW > 0 && L.discoveredW === before.discoveredW && after.discoveredW === before.discoveredW) h.ok(label + ': the winter collection survives an old version\'s write (mask ' + L.discoveredW + ')');
    else h.fail(label + ': winter collection ' + before.discoveredW + ' -> ' + L.discoveredW);
    if (L.skin === 'summer' && L.choice && L.choice.look === 'summer') h.ok(label + ': and so does the chosen look'); else h.fail(label + ': look ' + L.skin + ', choice ' + JSON.stringify(L.choice));
  } catch (e) { h.fail(label + ': crashed: ' + (e && e.stack || e)); }
  finally { h.reportErrors(label, errors); await context.close(); }
}

// One winter file fails to load (a partial upload, a stale cache): the game still starts, in the base look, and offers
// no winter switch and no winter collection.
async function brokenLook(browser, h) {
  var label = 'winter broken file';
  var context = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  var page = await context.newPage(), pageErrors = [];
  page.on('pageerror', function (e) { pageErrors.push(String(e && e.message || e)); });
  try {
    await page.route('**/src/art/winter/tier5-heisse-schokolade.js', function (r) { r.abort(); });
    if (!(await open(page, h, '?today=2026-12-24', label))) return;
    var r = await page.evaluate(function () {
      var CM = window.CM;
      return { skin: CM.skin.key(), broken: !!(CM.lookBroken && CM.lookBroken.winter), sw: document.querySelectorAll('[data-key="look:winter"]').length,
        card: !!document.querySelector('.boot-card'), name1: CM.ui.tierName(1), pages: CM.skin.pages(CM.app.ctx.save).join(',') };
    });
    if (!r.card && r.skin === 'summer' && r.broken && r.name1 === 'Tequila Shot') h.ok(label + ': the game starts in the base look');
    else h.fail(label + ': ' + JSON.stringify(r));
    if (r.sw === 0 && r.pages === 'summer') h.ok(label + ': no winter switch, no winter collection'); else h.fail(label + ': switch rows ' + r.sw + ', pages ' + r.pages);
    await page.evaluate(function () { window.CM.app.newGame(7, 'easy'); });
    await launches(page, h, 3);
    var st = await h.appState(page);
    if (st.launches >= 3 && !pageErrors.length) h.ok(label + ': and plays (' + st.launches + ' launches, no page errors)'); else h.fail(label + ': ' + st.launches + ' launches, errors ' + pageErrors.join(' | '));
  } catch (e) { h.fail(label + ': crashed: ' + (e && e.stack || e)); }
  finally { await context.close(); }
}

async function titles(browser, h) {
  var sizes = [[360, 640, true], [390, 844, true], [1280, 800, false]];
  for (var i = 0; i < sizes.length; i++) {
    var s = sizes[i], label = 'winter title ' + s[0] + 'x' + s[1], errors = [];
    var context = await browser.newContext({ viewport: { width: s[0], height: s[1] }, deviceScaleFactor: s[2] ? 2 : 1, isMobile: s[2], hasTouch: s[2] });
    var page = await context.newPage();
    h.watch(page, label, errors);
    try {
      if (await open(page, h, '?skin=winter', label)) {
        await h.sleep(700);
        await inside(page, h, label, ['#ov-title [data-act="play"]', '#logo-title', '#logo-sub']);
      }
    } catch (e) { h.fail(label + ': crashed: ' + (e && e.stack || e)); }
    finally { h.reportErrors(label, errors); await context.close(); }
  }
}

async function run(browser, h) {
  console.log('Winter look:');
  await season(browser, h);
  await theSwitch(browser, h);
  await midGame(browser, h);
  await oldTab(browser, h);
  await brokenLook(browser, h);
  await titles(browser, h);
}

module.exports = { run: run };
