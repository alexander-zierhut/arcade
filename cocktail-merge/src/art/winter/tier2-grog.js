// src/art/winter/tier2-grog.js: the winter T2 painter, amber Grog (docs/amendments/winter.md), registered
// as CM.art.winter[2]. Browser file (Canvas 2D only, Safari 15 safe). paint(ctx, h, opts) receives a ctx already
// in AUTHORING coordinates (R-units, base at y = +0.45, the mug rises toward negative y);
// h = {glass: CM.art.glass, garnish: CM.art.garnish, kit: CM.art.wkit}; opts.icon = icon mode (no steam).
// A low, wide Christmas-market mug in glazed amber stoneware with a cream market outline printed round its front,
// the clear amber grog in the opening with a lemon wheel and a star anise floating on it, a lemon wedge slotted on
// the left rim, a handle on the right, steam.
(function (root) {
  'use strict';
  var CM = root.CM = root.CM || {};
  var art = CM.art = CM.art || {};
  art.winter = art.winter || {};

  var KEY = '#C7772A';
  var RIM_Y = -0.75, RIM_RX = 0.92;
  var WEDGE = { x: -0.74, y: -0.8, r: 0.34, rot: 156 };
  var WHEEL = { x: -0.24, y: -0.6, r: 0.31, rot: -10 };
  var ANISE = { x: 0.36, y: -0.62, r: 0.17, rot: 15 };

  function paint(ctx, h, opts) {
    var g = h.glass, gar = h.garnish, kit = h.kit, icon = !!(opts && opts.icon);
    // a low wide mug: a rounded foot, a straight wall, a flat rim
    var P = g.profile(0.78, 0.45, [['Q', 0.92, 0.36, 0.92, 0.02], ['L', 0.92, RIM_Y]]);
    return kit.mug(ctx, {
      profile: P, tier: 2, glaze: KEY, lip: '#FFF6E6',
      handle: { top: -0.55, bottom: 0.1, out: 0.4, w: 0.16 },
      drink: { color: '#B8651B', light: '#F2B45A', level: 0.1 },
      print: function (c, info) {
        kit.marketPrint(c, info, 0.02, 0.44, '#FFF6E6', { windows: '#FFE08A' });      // the market's outline, cream on amber
        kit.wrapFill(c, info.hw, 0.16, [[-1, 0], [-1, 0.06], [1, 0.06], [1, 0]], '#FFF6E6');   // a thin cream ring near the foot
      },
      surface: function (c, info) {
        gar.citrusWheel(c, WHEEL.x, WHEEL.y, WHEEL.r, WHEEL.rot, gar.PAL.lemon, 8, { squash: 0.42 });
        kit.starAnise(c, ANISE.x, ANISE.y, ANISE.r, ANISE.rot, { squash: 0.45 });
      },
      front: function (c, info) {
        gar.citrusWedge(c, WEDGE.x, WEDGE.y, WEDGE.r, WEDGE.rot, gar.PAL.lemon, 4);  // slotted on the left rim
        c.save();                                                                     // the lip passes over the wedge's lower part
        c.beginPath(); c.arc(WEDGE.x, WEDGE.y, WEDGE.r * 1.03, 0, Math.PI * 2); c.clip();
        c.beginPath(); c.rect(-2, WEDGE.y + WEDGE.r * 0.2, 4, 2); c.clip();
        g.withClip(c, info.traceBody, function () { c.fillStyle = KEY; c.fillRect(-2, -3, 4, 4); });
        c.lineCap = 'round'; c.beginPath(); g.halfEllipse(c, 0, RIM_Y, RIM_RX - 0.03, g.K_RIM * (RIM_RX - 0.03), 'front');
        c.strokeStyle = '#FFF6E6'; c.lineWidth = 0.075; c.stroke();
        c.restore();
        if (!icon) kit.steam(c, 0.05, RIM_Y - 0.12, 0.7, { n: 3, w: 0.5, alpha: 0.5 });
      }
    }, opts);
  }

  art.winter[2] = {
    key: KEY,
    name: 'Grog',
    top: 2.1,                                     // sprite bounds above the anchor (steam top, plus 0.45, plus air)
    paint: paint,
    particles: [{ shape: 'teardrop', color: '#D98A2B' }, { shape: 'teardrop', color: '#FAD99A' }, { shape: 'wedge', color: '#FFE45C' }]
  };
  if (typeof module === 'object' && module && module.exports) module.exports = art.winter[2];
})(typeof globalThis !== 'undefined' ? globalThis : this);
