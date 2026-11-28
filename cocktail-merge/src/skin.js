// src/skin.js: which look the game wears and everything that differs between looks apart from the drawing itself
// (docs/amendments/winter.md, section 4). Browser file; sets CM.skin. The base look is 'summer' (the beach bar);
// config.LOOKS lists the special looks (winter, later maybe others), each with a season, its drinks, its texts and
// its own collection. The decision is pure (src/game/season.js: the season, or the player's choice while its period
// lasts); this file reads the calendar, holds the current look, tells the page (body.skin-<key>, the theme colour)
// and answers the per-look questions: a tier's name and colours, what was found and won in a look, the texts.
// Nothing outside config.LOOKS names a look: a new one needs an entry there, its art (CM.art[key], CM.art[key +
// 'Scene']) and its CSS. Testing: ?skin=winter or ?skin=summer forces a look, ?today=2026-12-24 sets the date.
(function (root) {
  'use strict';
  var CM = root.CM = root.CM || {};
  var C = CM.config || {};
  var doc = root.document;
  var BASE = 'summer', cur = BASE, listeners = [];
  var MASK = (1 << (((C.TIERS || []).length - 1) || 10)) - 1;

  // The base look's texts; a special look's TEXT (config.LOOKS) overrides what it says differently.
  var TEXT = {
    collection: 'Cocktails', drinks: 'cocktails', winTitle: 'Sangria Verde!', winLine: 'You mixed the ultimate pitcher!',
    another: 'Another Sangria!', wins: 'Sangrias mixed', shareWin: 'Sangria Verde mixed!', newDrink: 'NEW COCKTAIL: ',
    burst: 'Fiesta!', top: 'jug', theme: '#6CC9F2', page: '#F2D6A2'
  };

  function season() { return (CM.game && CM.game.season) || (CM.gameParts && CM.gameParts.season) || null; }
  /** The special looks that can be worn: config.LOOKS minus the ones whose files failed the boot check (CM.lookBroken). */
  function looks() { return (C.LOOKS || []).filter(function (l) { return !(CM.lookBroken && CM.lookBroken[l.key]); }); }
  function def(key) { var L = looks(), i; for (i = 0; i < L.length; i++) if (L[i].key === key) return L[i]; return null; }
  function param(name) {
    try { var m = new RegExp('[?&]' + name + '=([^&#]*)').exec(root.location.search); return m ? decodeURIComponent(m[1]) : null; } catch (e) { return null; }
  }
  /** today() -> [year, month 1-12, day] in the player's own time zone (?today=YYYY-MM-DD overrides it). */
  function today() {
    var m = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(param('today') || ''), d;
    if (m) return [+m[1], +m[2], +m[3]];
    d = new Date();
    return [d.getFullYear(), d.getMonth() + 1, d.getDate()];
  }
  /** resolve(save) -> the key of the look to wear right now. */
  function resolve(save) {
    var f = param('skin'), S = season(), t = today(), k;
    if (f === BASE || def(f)) return f;
    k = S ? S.current(save && save.look, t[0], t[1], t[2]) : BASE;
    return (k === BASE || def(k)) ? k : BASE;
  }
  function paintPage() {
    if (!doc || !doc.body) return;
    (C.LOOKS || []).forEach(function (l) { doc.body.classList.toggle('skin-' + l.key, cur === l.key); });
    var meta = doc.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', text('theme'));
  }
  /** apply(save) -> boolean: sets the look resolve(save) gives; true (and the listeners run) when it changed. */
  function apply(save) {
    var next = resolve(save), changed = next !== cur;
    cur = next; paintPage();
    if (changed) listeners.slice().forEach(function (fn) { try { fn(cur); } catch (e) { if (root.console) root.console.error(e); } });
    return changed;
  }
  /**
   * choose(save, key, on): a settings switch. on = wear look `key`; off = leave it (the base look while `key` is in
   * season, else whatever the season says). The choice is stored for this period; nothing when the season does it anyway.
   */
  function choose(save, key, on) {
    var S = season(), t = today(), want;
    if (save && S) {
      want = on ? key : (S.seasonal(t[0], t[1], t[2]) === key ? BASE : S.seasonal(t[0], t[1], t[2]));
      save.look = S.choose(want, t[0], t[1], t[2]);
    }
    return apply(save);
  }

  function lk(look) { return look || cur; }
  /** tier(t, look?) -> {name, color, accent}: what a look calls tier t and paints it with. */
  function tier(t, look) { var d = def(lk(look)); return (d && d.TIERS && d.TIERS[t]) || (C.TIERS || [])[t] || {}; }
  function text(k, look) { var d = def(lk(look)); return (d && d.TEXT && d.TEXT[k] !== undefined) ? d.TEXT[k] : TEXT[k]; }
  function entry(save, key) {
    if (!save.looks || typeof save.looks !== 'object') save.looks = {};
    if (!save.looks[key]) save.looks[key] = { found: 0, wins: 0 };
    return save.looks[key];
  }
  /** found(save, look?) -> the bit mask (bit t-1 = tier t) of the drinks discovered in a look's collection. */
  function found(save, look) {
    var k = lk(look);
    if (!save) return 0;
    return (k === BASE ? save.discovered : (save.looks && save.looks[k] && save.looks[k].found)) | 0;
  }
  /** credit(save, bits): adds drinks to the collection of the look that is on now. */
  function credit(save, bits) {
    if (!save) return;
    if (cur === BASE) save.discovered = ((save.discovered | bits) & MASK) >>> 0;
    else entry(save, cur).found = ((entry(save, cur).found | bits) & MASK) >>> 0;
  }
  /** won(save): a win in the look that is on now (save.wins, the total, is counted by the caller). */
  function won(save) { if (save && cur !== BASE) entry(save, cur).wins += 1; }
  /** wins(save, look?) -> how often the top drink of that look was mixed (the base look: the total minus the others'). */
  function wins(save, look) {
    var k = lk(look), n = 0;
    if (!save) return 0;
    if (k !== BASE) return (save.looks && save.looks[k] && save.looks[k].wins) | 0;
    (C.LOOKS || []).forEach(function (l) { n += (save.looks && save.looks[l.key] && save.looks[l.key].wins) | 0; });
    return Math.max(0, (save.wins | 0) - n);
  }
  /**
   * pages(save) -> the collections to show, the base one first: a special look's collection appears while the look
   * is worn or in season, or once something was found or won in it. Out of season an untouched one stays hidden, so
   * nobody sees an empty collection they cannot fill right now.
   */
  function pages(save) {
    var S = season(), t = today(), out = [BASE];
    looks().forEach(function (l) {
      if (cur === l.key || (S && S.inSeason(l.key, t[0], t[1], t[2])) || found(save, l.key) > 0 || wins(save, l.key) > 0) out.push(l.key);
    });
    return out;
  }

  CM.skin = {
    BASE: BASE, apply: apply, choose: choose, resolve: resolve, today: today,
    key: function () { return cur; },
    is: function (key) { return cur === key; },
    special: function (look) { return lk(look) !== BASE; },
    /** switches() -> [{key, label, note, on}]: one settings switch per special look. */
    switches: function () { return looks().map(function (l) { return { key: l.key, label: l.LABEL || l.key, note: l.NOTE || '', on: cur === l.key }; }); },
    tier: tier,
    name: function (t, look) { return tier(t, look).name || ('Tier ' + t); },
    color: function (t, look) { return tier(t, look).color || '#CCCCCC'; },
    found: found, credit: credit, won: won, wins: wins, pages: pages,
    subtitle: function () { var d = def(cur); return (d && d.SUBTITLE) || C.GAME_SUBTITLE; },
    text: text,
    /** flag(name) -> a property of the current look's config entry (ICE, GLOW), undefined in the base look. */
    flag: function (name, look) { var d = def(lk(look)); return d ? d[name] : undefined; },
    /** painters(look?) -> the look's painters by tier id (CM.art[key]) or null; scene() -> its table / roof / background set or null. */
    painters: function (look) { var k = lk(look); return (k !== BASE && CM.art && CM.art[k]) || null; },
    scene: function () { return (cur !== BASE && CM.art && CM.art[cur + 'Scene']) || null; },
    onChange: function (fn) { listeners.push(fn); }
  };
  try { apply(null); } catch (e) { /* the season's look for the loading screen; boot applies the player's choice */ }
})(typeof globalThis !== 'undefined' ? globalThis : this);
