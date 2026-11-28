// src/art/winter/tier4-weisser-gluehwein.js: the winter T4 painter, pale white Glühwein (docs/amendments/winter.md),
// registered as CM.art.winter[4]. Browser file (Canvas 2D only, Safari 15 safe). paint(ctx, h, opts) receives a ctx
// already in AUTHORING coordinates (R-units, base at y = +0.45, the mug rises toward negative y);
// h = {glass: CM.art.glass, garnish: CM.art.garnish, kit: CM.art.wkit}; opts.icon = icon mode (no steam).
// A tall, slim Christmas-market mug in pale lemon glaze: the market's outline printed in fir green, gold stars above,
// the pale wine in the opening with a lemon wheel, two cranberries and a star anise on it, a rosemary sprig standing
// in it, a lemon wheel slotted on the rim, steam.
(function (root) {
  'use strict';
  var CM = root.CM = root.CM || {};
  var art = CM.art = CM.art || {};
  art.winter = art.winter || {};

  var KEY = '#DDE27A', FIR = '#1F7A3D', GOLD = '#D9A400';
  var RIM_Y = -1.7, RIM_RX = 0.74;
  var LEMON_RIM = { x: -0.6, y: RIM_Y, r: 0.3, rot: -14 };
  var SPRIG = { x0: 0.12, y0: -1.0, x1: -0.16, y1: -2.0 };          // a thin, straight, woody stem
  var CRANBERRIES = [[0.14, -1.42, 0.075], [-0.36, -1.46, 0.07]];
  var ANISE = { x: 0.4, y: -1.56, r: 0.16 };
  var STARS = [[-0.7, 0.85, 0.035], [-0.42, 1.02, 0.028], [0.0, 0.95, 0.03], [0.4, 1.05, 0.028], [0.66, 0.9, 0.032]];

  /** The rosemary sprig: a thin straight woody stem with pairs of short, narrow needles. The caller clips it. */
  function sprig(c) {
    var dx = SPRIG.x1 - SPRIG.x0, dy = SPRIG.y1 - SPRIG.y0, ang = Math.atan2(dy, dx);
    var i, n = 12, t, px, py, side, nl, a, gr;
    c.save();
    c.lineCap = 'round';
    c.beginPath(); c.moveTo(SPRIG.x0, SPRIG.y0); c.lineTo(SPRIG.x1, SPRIG.y1);
    gr = c.createLinearGradient(0, SPRIG.y0, 0, SPRIG.y1); gr.addColorStop(0, '#7A5632'); gr.addColorStop(0.5, '#6E7A3A'); gr.addColorStop(1, '#3F7A45');
    c.lineWidth = 0.034; c.strokeStyle = gr; c.stroke();
    for (i = 0; i <= n; i++) {                                              // needle pairs, longer at the bottom, a tuft at the tip
      t = 0.42 + 0.58 * i / n; px = SPRIG.x0 + dx * t; py = SPRIG.y0 + dy * t;
      nl = 0.16 - 0.05 * (i / n);
      for (side = -1; side <= 1; side += 2) {
        a = ang + side * (0.55 - 0.2 * (i / n));                           // angled up and away from the stem
        c.beginPath(); c.moveTo(px, py); c.lineTo(px + Math.cos(a) * nl, py + Math.sin(a) * nl);
        c.lineWidth = 0.022; c.strokeStyle = (i + (side > 0 ? 1 : 0)) % 2 ? '#2F7D4A' : '#4FA36B'; c.stroke();
      }
    }
    c.restore();
  }

  function paint(ctx, h, opts) {
    var g = h.glass, gar = h.garnish, kit = h.kit, icon = !!(opts && opts.icon);
    // a tall, slim mug: a rounded foot, a wall of 0.66 rising almost straight, flaring a little to the rim
    var P = g.profile(0.56, 0.45, [['Q', 0.66, 0.36, 0.66, 0.05], ['L', 0.66, -1.3], ['Q', 0.67, -1.55, RIM_RX, RIM_Y]]);
    return kit.mug(ctx, {
      profile: P, tier: 4, glaze: KEY, lip: '#FFFFFF',
      handle: { top: -1.25, bottom: -0.25, out: 0.4, w: 0.16 },
      drink: { color: '#C9BE45', light: '#F6F2B0', level: 0.1 },
      print: function (c, info) {
        c.fillStyle = 'rgba(255,255,255,0.22)'; c.fillRect(-2, -4, 4, 6);             // the glaze's pale lemon, lighter than the shade
        kit.marketPrint(c, info, -0.35, 0.5, FIR, { windows: '#FFD23F', stars: false });   // the market's outline, lit windows
        STARS.forEach(function (st) {                                                       // gold stars above the market
          var p = kit.wrapPoint(info.hw(-0.35), -0.35, st[0], st[1] * 0.5 + 0.2);
          c.beginPath(); c.arc(p[0], p[1], st[2] * 1.2, 0, Math.PI * 2); c.fillStyle = GOLD; c.fill();
        });
        kit.wrapFill(c, info.hw, 0.26, [[-1, 0], [-1, 0.07], [1, 0.07], [1, 0]], FIR);      // a fir-green foot ring
      },
      surface: function (c, info) {
        gar.citrusWheel(c, -0.1, info.drinkY + 0.02, 0.26, 20, gar.PAL.lemon, 8, { squash: 0.42 });
        CRANBERRIES.forEach(function (b) { gar.cherry(c, b[0], b[1], b[2], '#D7263D', { stem: false }); });
        kit.starAnise(c, ANISE.x, ANISE.y, ANISE.r, 15, { squash: 0.45 });
      },
      inside2: function (c, info) {
        // the sprig stands in the wine: visible in the opening and above the rim, hidden by the front wall below it
        c.save();
        c.beginPath(); c.rect(-2, -4, 4, 4 + RIM_Y); c.ellipse(0, RIM_Y, info.openRx, info.openRy, 0, 0, Math.PI * 2); c.clip();
        sprig(c);
        c.restore();
      },
      front: function (c, info) {
        gar.citrusWheel(c, LEMON_RIM.x, LEMON_RIM.y, LEMON_RIM.r, LEMON_RIM.rot, gar.PAL.lemon, 8);
        c.save();                                                                     // the wheel sits in a slot: the lip passes over its lower part
        c.beginPath(); c.arc(LEMON_RIM.x, LEMON_RIM.y, LEMON_RIM.r * 1.03, 0, Math.PI * 2); c.clip();
        c.beginPath(); c.rect(-2, LEMON_RIM.y + LEMON_RIM.r * 0.42, 4, 2); c.clip();
        g.withClip(c, info.traceBody, function () { c.fillStyle = KEY; c.fillRect(-2, -3, 4, 4); });
        c.lineCap = 'round'; c.beginPath(); g.halfEllipse(c, 0, RIM_Y, RIM_RX - 0.03, g.K_RIM * (RIM_RX - 0.03), 'front');
        c.strokeStyle = '#FFFFFF'; c.lineWidth = 0.075; c.stroke();
        c.restore();
        if (!icon) kit.steam(c, 0.2, RIM_Y - 0.1, 0.2, { n: 2, w: 0.3, alpha: 0.5 });
      }
    }, opts);
  }

  art.winter[4] = {
    key: KEY,
    name: 'Weißer Glühwein',
    top: 2.65,                                    // sprite bounds above the anchor (art reaches 2.55: rosemary tip -2.0, plus air)
    paint: paint,
    particles: [{ shape: 'teardrop', color: '#E6DE78' }, { shape: 'teardrop', color: '#FCFAD8' }, { shape: 'wedge', color: '#FFE45C' }, { shape: 'circle', color: '#D7263D' }]
  };
  if (typeof module === 'object' && module && module.exports) module.exports = art.winter[4];
})(typeof globalThis !== 'undefined' ? globalThis : this);
