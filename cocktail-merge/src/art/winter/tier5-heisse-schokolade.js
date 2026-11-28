// src/art/winter/tier5-heisse-schokolade.js: the winter T5 painter, Heiße Schokolade (docs/amendments/winter.md),
// registered as CM.art.winter[5]. Browser file (Canvas 2D only, Safari 15 safe). paint(ctx, h, opts) receives a ctx
// already in AUTHORING coordinates (R-units, base at y = +0.45, the mug rises toward negative y);
// h = {glass: CM.art.glass, garnish: CM.art.garnish, kit: CM.art.wkit}; opts.icon = icon mode (no steam).
// A round-bellied Christmas-market mug in chocolate glaze, white snowflakes round the belly, the cream mound
// overflowing the front lip with a drizzle, cocoa specks, three marshmallows and a wafer roll.
(function (root) {
  'use strict';
  var CM = root.CM = root.CM || {};
  var art = CM.art = CM.art || {};
  art.winter = art.winter || {};

  var KEY = '#8A5636';
  var RIM_Y = -0.95, RIM_RX = 0.84;
  var DROP = 0.2;                                  // the cream's base sits this far below the rim: the mound overflows the front lip
  var BASE = RIM_Y + DROP;                         // = -0.75, the cream's base line
  var CREAM = { x: 0, rx: 0.78, h: 0.8 };
  var WAFER = [0.35, -0.9, 0.88, -1.65];           // the wafer roll: low end (inside the cream) -> top end
  var SPECKS = [[-0.12, -1.47, 0.03], [0.08, -1.51, 0.025], [0.17, -1.41, 0.03], [-0.22, -1.35, 0.025], [-0.38, -1.18, 0.03],
    [-0.12, -1.21, 0.025], [0.12, -1.25, 0.03], [0.33, -1.17, 0.025], [-0.52, -0.95, 0.03], [0.56, -0.95, 0.028]];
  var MALLOWS = [                                  // x, y, size, rotation, colour (in the cream's lower tier)
    [-0.34, -0.95, 0.2, -12, '#FFFFFF'], [0.02, -1.02, 0.2, 8, '#FFC2D4'], [0.36, -0.92, 0.2, -6, '#FFFFFF']
  ];
  var SNOW = [                                     // falling snow between and above / below the flakes: u, v, r
    [-0.6, 0.34, 0.02], [-0.3, 0.44, 0.018], [0.1, 0.32, 0.022], [0.45, 0.42, 0.018], [0.7, 0.3, 0.02],
    [-0.45, -0.3, 0.018], [0.2, -0.34, 0.02], [0.6, -0.27, 0.018]
  ];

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

  /** The chocolate drizzle: soft, thick warm-brown ribbons that follow the cream's tiers (a smile over each tier). */
  function drizzle(c) {
    var arcs = [                                   // two quadratics each: start, control, middle, control, end, width
      [-0.66, -0.87, -0.33, -0.71, 0.0, -0.82, 0.33, -0.93, 0.66, -0.85, 0.065],
      [-0.46, -1.15, -0.22, -1.01, 0.0, -1.09, 0.22, -1.17, 0.46, -1.11, 0.055],
      [-0.26, -1.43, -0.12, -1.33, 0.0, -1.38, 0.12, -1.43, 0.24, -1.39, 0.045]
    ];
    c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
    arcs.forEach(function (a) {
      c.beginPath(); c.moveTo(a[0], a[1]); c.quadraticCurveTo(a[2], a[3], a[4], a[5]); c.quadraticCurveTo(a[6], a[7], a[8], a[9]);
      c.strokeStyle = '#7A4526'; c.lineWidth = a[10]; c.stroke();
      c.save(); c.translate(-0.008, -0.014);
      c.strokeStyle = 'rgba(195,135,85,0.55)'; c.lineWidth = a[10] * 0.3; c.stroke(); c.restore();
    });
    c.restore();
  }

  function paint(ctx, h, opts) {
    var g = h.glass, kit = h.kit;
    // a round-bellied mug: a rounded foot, the belly widest near -0.2, closing a little to the rim
    var P = g.profile(0.66, 0.45, [['Q', 0.92, 0.42, 0.95, -0.2], ['Q', 0.95, -0.6, RIM_RX, RIM_Y]]);
    return kit.mug(ctx, {
      profile: P, tier: 5, glaze: KEY, lip: '#FFF6E6',
      handle: { top: -0.7, bottom: 0.08, out: 0.4, w: 0.16 },
      drink: { color: '#5A321A', light: '#8A5636', level: 0.08 },
      print: function (c, info) {
        kit.printRow(info, -0.25, 5, function (x, y, squeeze) {       // five white snowflakes round the belly, smaller at the edges
          kit.snowflake(c, x, y, 0.17 * (0.35 + 0.65 * squeeze), 0.95, 0);
        }, 0.66);
        SNOW.forEach(function (s) {                                    // falling snow
          var p = kit.wrapPoint(info.hw(-0.25), -0.25, s[0], s[1]);
          c.beginPath(); c.arc(p[0], p[1], s[2], 0, Math.PI * 2); c.fillStyle = '#FFFFFF'; c.fill();
        });
        kit.wrapFill(c, info.hw, 0.3, [[-1, 0], [-1, 0.08], [1, 0.08], [1, 0]], '#FFF6E6');   // a thin cream ring near the foot
      },
      front: function (c) {
        // the whipped-cream mound overflows the front lip; the decoration is drawn for a base at -1.0 and lowered to BASE
        c.save(); c.translate(0, BASE + 1.0);
        wafer(c, WAFER[0], WAFER[1], WAFER[2], WAFER[3], 0.14);                  // behind the mound, rising out of it
        kit.cream(c, CREAM.x, -1.0, CREAM.rx, CREAM.h);
        SPECKS.forEach(function (k) { c.beginPath(); c.arc(k[0], k[1], k[2], 0, Math.PI * 2); c.fillStyle = '#6B3A1A'; c.fill(); });
        drizzle(c);
        MALLOWS.forEach(function (m) { kit.marshmallow(c, m[0], m[1], m[2], m[3], m[4]); });
        c.restore();
      }
    }, opts);
  }

  art.winter[5] = {
    key: KEY,
    name: 'Heiße Schokolade',
    top: 2.35,                                    // sprite bounds above the anchor (authoring top -1.9, plus 0.45)
    paint: paint,
    particles: [{ shape: 'circle', color: '#8A5636' }, { shape: 'circle', color: '#FFF8EC' }, { shape: 'square', color: '#FFC2D4' }]
  };
  if (typeof module === 'object' && module && module.exports) module.exports = art.winter[5];
})(typeof globalThis !== 'undefined' ? globalThis : this);
