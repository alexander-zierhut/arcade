// src/art/winter/tier3-gluehwein.js: the winter T3 painter, red Glühwein (docs/amendments/winter.md), registered
// as CM.art.winter[3]. Browser file (Canvas 2D only, Safari 15 safe). paint(ctx, h, opts) receives a ctx already
// in AUTHORING coordinates (R-units, base at y = +0.45, the mug rises toward negative y);
// h = {glass: CM.art.glass, garnish: CM.art.garnish, kit: CM.art.wkit}; opts.icon = icon mode (no steam).
// The classic Christmas-market mug and the reference for the other winter painters: a straight glazed mug in crimson
// with the market's outline printed round it in white, the wine showing in the opening with an orange slice and a
// star anise floating on it, a cinnamon stick, an orange wheel on the rim, steam.
(function (root) {
  'use strict';
  var CM = root.CM = root.CM || {};
  var art = CM.art = CM.art || {};
  art.winter = art.winter || {};

  var KEY = '#C2183A';
  var RIM_Y = -1.1, RIM_RX = 0.88;
  var STICK = [0.2, -1.0, -0.42, -1.82];          // the cinnamon stick: low end (in the wine) -> top end
  var WHEEL = { x: -0.7, y: -1.2, r: 0.35, rot: -14 };

  function paint(ctx, h, opts) {
    var g = h.glass, gar = h.garnish, kit = h.kit, icon = !!(opts && opts.icon);
    // a straight mug: a rounded foot, an almost vertical wall, a slightly flared rim
    var P = g.profile(0.72, 0.45, [['Q', 0.84, 0.36, 0.84, 0.05], ['L', 0.84, -0.8], ['Q', 0.84, -1.0, RIM_RX, RIM_Y]]);
    return kit.mug(ctx, {
      profile: P, tier: 3, glaze: KEY, lip: '#FFF6E6',
      handle: { top: -0.78, bottom: 0.02, out: 0.42, w: 0.16 },
      drink: { color: '#7A0A22', light: '#C2183A', level: 0.1 },
      print: function (c, info) {
        kit.marketPrint(c, info, -0.1, 0.56, '#FFF6E6', { windows: '#FFC93C' });      // the market's outline, white on red, lit windows
        kit.wrapFill(c, info.hw, 0.26, [[-1, 0], [-1, 0.07], [1, 0.07], [1, 0]], '#FFF6E6');      // a white foot ring
      },
      surface: function (c, info) {
        gar.citrusWheel(c, -0.2, info.drinkY + 0.02, 0.3, 20, gar.PAL.orange, 8, { squash: 0.42 });
        kit.starAnise(c, 0.4, info.drinkY + 0.03, 0.17, 15, { squash: 0.45 });
      },
      inside2: function (c) { kit.cinnamon(c, STICK[0], STICK[1], STICK[2], STICK[3], 0.13); },
      front: function (c, info) {
        gar.citrusWheel(c, WHEEL.x, WHEEL.y, WHEEL.r, WHEEL.rot, gar.PAL.orange, 8);
        c.save();                                                                     // the wheel sits in a slot: the lip passes over its lower part
        c.beginPath(); c.arc(WHEEL.x, WHEEL.y, WHEEL.r * 1.03, 0, Math.PI * 2); c.clip();
        c.beginPath(); c.rect(-2, WHEEL.y + WHEEL.r * 0.42, 4, 2); c.clip();
        g.withClip(c, info.traceBody, function () { c.fillStyle = KEY; c.fillRect(-2, -3, 4, 4); });
        c.lineCap = 'round'; c.beginPath(); g.halfEllipse(c, 0, RIM_Y, RIM_RX - 0.03, g.K_RIM * (RIM_RX - 0.03), 'front');
        c.strokeStyle = '#FFF6E6'; c.lineWidth = 0.075; c.stroke();
        c.restore();
        if (!icon) kit.steam(c, 0.3, RIM_Y - 0.12, 0.7, { n: 2, w: 0.34, alpha: 0.55 });
      }
    }, opts);
  }

  art.winter[3] = {
    key: KEY,
    name: 'Glühwein',
    top: 2.45,                                    // sprite bounds above the anchor (authoring top -2.0, plus 0.45)
    paint: paint,
    particles: [{ shape: 'teardrop', color: '#C2183A' }, { shape: 'teardrop', color: '#EE6A82' }, { shape: 'wedge', color: '#FF9F1C' }]
  };
  if (typeof module === 'object' && module && module.exports) module.exports = art.winter[3];
})(typeof globalThis !== 'undefined' ? globalThis : this);
