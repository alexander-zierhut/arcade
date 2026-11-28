// src/art/winter/tier1-eierlikoer.js: the winter T1 painter, Eierlikör (docs/amendments/winter.md), registered
// as CM.art.winter[1]. Browser file (Canvas 2D only, Safari 15 safe). paint(ctx, h, opts) receives a ctx already
// in AUTHORING coordinates (R-units, base at y = +0.45, the cup rises toward negative y);
// h = {glass: CM.art.glass, garnish: CM.art.garnish, kit: CM.art.wkit}; opts.icon = icon mode (no steam: served cold).
// The smallest winter drink: an espresso-size glazed ceramic cup in egg yellow, white stars round it, a white rim,
// and a dollop of whipped cream with cocoa specks and a golden wafer roll rising out of it.
(function (root) {
  'use strict';
  var CM = root.CM = root.CM || {};
  var art = CM.art = CM.art || {};
  art.winter = art.winter || {};

  var KEY = '#FFC93C';
  var RIM_Y = -0.8, RIM_RX = 0.9;
  var CREAM = { x: 0, y: RIM_Y + 0.15, rx: 0.72, h: 0.62 };  // the dollop sits on the opening and overflows the front lip
  var WAFER = [0.1, -0.9, 0.66, -1.48];                       // the wafer roll: low end (behind the cream) -> top end
  var HANDLE = { top: -0.55, bottom: -0.05, out: 0.32, w: 0.13 };
  var STAR_Y = -0.15, STAR_R = 0.13;
  var SPECKS = [[-0.36, -0.98, 0.034], [-0.14, -1.1, 0.028], [0.08, -1.04, 0.034], [-0.26, -0.86, 0.03],
    [0.3, -0.92, 0.03], [-0.02, -0.92, 0.025], [0.46, -0.8, 0.026], [-0.5, -0.76, 0.024]];

  /** A light golden wafer roll from its low end (x0, y0) to its top (x1, y1), width w: biscuit tube, rolled spiral on top. */
  function wafer(c, x0, y0, x1, y1, w) {
    var len = Math.sqrt((x1 - x0) * (x1 - x0) + (y1 - y0) * (y1 - y0)), h = w / 2, gr, t;
    c.save(); c.translate(x0, y0); c.rotate(Math.atan2(y1 - y0, x1 - x0)); c.lineJoin = 'round'; c.lineCap = 'round';
    gr = c.createLinearGradient(0, -h, 0, h);
    gr.addColorStop(0, '#F7DEA0'); gr.addColorStop(0.4, '#E8B96A'); gr.addColorStop(1, '#C48F4C');
    c.beginPath(); c.rect(0, -h, len, 2 * h); c.fillStyle = gr; c.fill();
    c.save(); c.clip();
    c.strokeStyle = 'rgba(160,104,44,0.5)'; c.lineWidth = h * 0.14;
    for (t = 0.02; t < len; t += w * 0.55) { c.beginPath(); c.moveTo(t, -h); c.lineTo(t + h * 1.1, h); c.stroke(); }
    c.restore();
    c.lineWidth = h * 0.3; c.strokeStyle = '#B98444';
    c.beginPath(); c.moveTo(0, -h); c.lineTo(len, -h); c.moveTo(0, h); c.lineTo(len, h); c.stroke();
    c.beginPath(); c.ellipse(len, 0, h * 0.6, h, 0, 0, Math.PI * 2); c.fillStyle = '#8F5E2A'; c.fill();
    c.strokeStyle = '#F3D28A'; c.lineWidth = h * 0.28; c.stroke();
    c.beginPath(); c.arc(len, 0, h * 0.4, 0.4, 4.6); c.ellipse(len, 0, h * 0.2, h * 0.34, 0, 4.6, 7.2);
    c.lineWidth = h * 0.2; c.strokeStyle = '#D9A55A'; c.stroke();
    c.restore();
  }

  function paint(ctx, h, opts) {
    var g = h.glass, kit = h.kit;
    // a little tapered espresso cup: a rounded, narrow foot that widens in a gentle curve to the rim
    var P = g.profile(0.6, 0.45, [['Q', 0.6, 0.0, RIM_RX, RIM_Y]]);
    return kit.mug(ctx, {
      profile: P, tier: 1, glaze: KEY, lip: '#FFFFFF',
      handle: { top: HANDLE.top, bottom: HANDLE.bottom, out: HANDLE.out, w: HANDLE.w },
      drink: { color: '#F2B33D', light: '#FFE08A', level: 0.08 },
      print: function (c, info) {
        // five white four-point stars round the middle of the cup, smaller toward the edges
        kit.printRow(info, STAR_Y, 5, function (x, y, squeeze) {
          g.sparkle(c, x, y, STAR_R * (0.55 + 0.45 * squeeze), 0.95);       // smaller toward the edges, but still legible
        }, 0.6);
        // a small white dot between each pair of stars and one above the middle star
        var u, p, i;
        for (i = 0; i < 4; i++) {
          u = -0.45 + i * 0.3;                                              // midway between two stars
          p = kit.wrapPoint(info.hw(STAR_Y), STAR_Y, u, 0);
          c.beginPath(); c.arc(p[0], p[1], 0.03, 0, Math.PI * 2); c.fillStyle = '#FFFFFF'; c.fill();
        }
        p = kit.wrapPoint(info.hw(STAR_Y), STAR_Y, 0, 0.2);
        c.beginPath(); c.arc(p[0], p[1], 0.03, 0, Math.PI * 2); c.fillStyle = '#FFFFFF'; c.fill();
        // a thin white ring near the foot, as the reference mug has
        kit.wrapFill(c, info.hw, 0.3, [[-1, 0], [-1, 0.06], [1, 0.06], [1, 0]], '#FFFFFF');
      },
      front: function (c) {
        wafer(c, WAFER[0], WAFER[1], WAFER[2], WAFER[3], 0.15);            // behind the dollop, rising out of it
        kit.cream(c, CREAM.x, CREAM.y, CREAM.rx, CREAM.h);                 // the dollop overflowing the front lip
        c.save();
        SPECKS.forEach(function (s) { c.beginPath(); c.arc(s[0], s[1], s[2], 0, Math.PI * 2); c.fillStyle = '#6B3A1A'; c.fill(); });
        c.restore();
      }
    }, opts);
  }

  art.winter[1] = {
    key: KEY,
    name: 'Eierlikör',
    top: 2.1,                                     // sprite bounds above the anchor (authoring top -1.65, plus 0.45)
    paint: paint,
    particles: [{ shape: 'circle', color: '#FFC93C' }, { shape: 'circle', color: '#FFF2BF' }, { shape: 'square', color: '#6B3A1A' }]
  };
  if (typeof module === 'object' && module && module.exports) module.exports = art.winter[1];
})(typeof globalThis !== 'undefined' ? globalThis : this);
