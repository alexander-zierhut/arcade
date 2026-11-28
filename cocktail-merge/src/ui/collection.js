// src/ui/collection.js: the collection (DESIGN 3.5), one card per drink in the style of the art contact sheet (owner
// request): a header with the place on the ladder, the name and the key colour, and a body with the drink standing
// on its table. Since 1.3.0 every look has its own collection (docs/amendments/winter.md, 4): the cocktails, the
// winter drinks, later maybe others. The ones CM.skin.pages(save) lists get a tab above the cards (a special look's
// collection is hidden out of season until something was found in it); with one collection there are no tabs. The
// sheet opens on the current look's page. Browser file; adds CM.ui.fillCollection(box, o), called by overlays.js
// for the Collection sheet and the Pause card.
(function (root) {
  'use strict';
  var CM = root.CM = root.CM || {};
  var ui = CM.ui = CM.ui || {};
  var doc = root.document;
  var page = null;          // the tab shown; null = the current look's

  function app() { return (CM.app && CM.app.ctx) || {}; }
  function cfg() { return CM.config || {}; }
  function skin() { return CM.skin || null; }
  function cur() { return skin() ? skin().key() : 'summer'; }
  function el(tag, cls, text) { var n = doc.createElement(tag); if (cls) n.className = cls; if (text !== undefined) n.textContent = text; return n; }
  function dark(hex) {   // relative luminance of a #rrggbb colour below 0.45 -> light text on the badge
    if (!hex || hex.length < 7) return false;
    var r = parseInt(hex.slice(1, 3), 16), g = parseInt(hex.slice(3, 5), 16), b = parseInt(hex.slice(5, 7), 16);
    return (0.299 * r + 0.587 * g + 0.114 * b) / 255 < 0.45;
  }
  /** everMask(pg, withRun) -> the drinks of look pg ever discovered; the run in progress counts for the look it is played in. */
  function everMask(pg, withRun) {
    var a = app(), s = a.save || {}, g = a.game, m = skin() ? skin().found(s, pg) : (s.discovered | 0);
    if (withRun && g && pg === cur() && !a.runSkinMixed) m |= (g.runMask | 0);
    return m;
  }
  function icon(c, px, t, state, pg) {
    var d = (app().lay && app().lay.dpr) || Math.min(root.devicePixelRatio || 1, 2);
    c.style.width = px + 'px'; c.style.height = px + 'px'; c.width = Math.round(px * d); c.height = Math.round(px * d);
    try { if (CM.art && CM.art.paintIcon) CM.art.paintIcon(c, t, state, pg); } catch (e) { if (root.console) root.console.error(e); }
  }
  function pages() { return skin() ? skin().pages(app().save || {}) : ['summer']; }
  function tabs(box, o) {
    var row = el('div', 'coll-tabs');
    pages().forEach(function (pg) {
      var L = cfg().LADDER || [], ever = everMask(pg, !o.title), n = 0, i;
      for (i = 0; i < L.length; i++) if (ever & (1 << (L[i] - 1))) n++;
      var b = el('button', 'coll-tab' + (pg === page ? ' on' : ''), skin() ? skin().text('collection', pg) : 'Cocktails');
      b.type = 'button'; b.setAttribute('aria-pressed', pg === page ? 'true' : 'false');
      b.appendChild(el('small', '', n + '/' + L.length));
      b.addEventListener('click', function (ev) { ev.stopPropagation(); if (page !== pg) { page = pg; fill(box, o, true); } });
      row.appendChild(b);
    });
    return row;
  }
  /**
   * fillCollection(box, o): (re)builds the tabs and the ten cards in box. o.title = true on the title screen (no run
   * in progress to count). A fresh call shows the current look's page; a tab press keeps the page it chose.
   */
  function fill(box, o, keep) {
    o = o || {};
    if (!keep || !page || pages().indexOf(page) < 0) page = cur();
    var special = !!(skin() && skin().special(page));
    var g = app().game, tiers = cfg().TIERS || [], L = cfg().LADDER || [1, 2, 3, 4, 5, 6, 7, 8, 9], hardOnly = cfg().RULES && cfg().RULES.LADDER;
    var ever = everMask(page, !o.title), run = (o.title || !g || page !== cur()) ? ever : (g.runMask | 0), i, t, n = 0;
    while (box.firstChild) box.removeChild(box.firstChild);
    if (pages().length > 1) box.appendChild(tabs(box, o));
    for (i = 0; i < L.length; i++) {
      t = L[i];
      var b = 1 << (t - 1), known = !!(ever & b), tier = skin() ? skin().tier(t, page) : (tiers[t] || {});
      var card = el('div', 'coll-card' + (known ? '' : ' unknown') + (special ? ' special ' + page : '')), head = el('div', 'coll-head'),
        num = el('span', 'coll-num', String(i + 1)), body = el('div', 'coll-body'), c = doc.createElement('canvas');
      // an undiscovered drink that only Hard's ladder has says where to find it instead of ???
      var label = el('span', 'coll-name', known ? (tier.soft || tier.name) : (hardOnly && hardOnly.indexOf(t) < 0 ? 'Hard mode' : '???'));
      // the key colour is the badge background (owner: saves header space); the top drink also shows its accent
      num.style.background = known ? (tier.color || '#999') : '#B9A98C';
      num.style.color = known && dark(tier.color) ? '#FFF8E1' : '#3A2A12';
      if (known && tier.accent) num.style.boxShadow = '0 0 0 2px ' + tier.accent;
      head.appendChild(num); head.appendChild(label);
      body.appendChild(c); card.appendChild(head); card.appendChild(body); box.appendChild(card);
      icon(c, 96, t, !known ? 'none' : (run & b) ? 'run' : 'earlier', page);
      if (known) n++;
    }
    Array.prototype.forEach.call(doc.querySelectorAll('.js-collected'), function (p) {
      p.textContent = n + ' of ' + L.length + ' ' + (skin() ? skin().text('drinks', page) : 'cocktails') + ' discovered';
    });
  }

  ui.fillCollection = function (box, o) { if (box) fill(box, o, false); };
  ui.everMask = everMask;
})(typeof globalThis !== 'undefined' ? globalThis : this);
