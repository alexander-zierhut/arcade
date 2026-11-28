// src/art/winter/tier10-bratapfelpunsch.js: the winter T10 painter, baked apple punch (docs/amendments/winter.md), registered
// as CM.art.winter[10]. Browser file (Canvas 2D only, Safari 15 safe). paint(ctx, h, opts) receives a ctx already
// in AUTHORING coordinates (R-units, base at y = +0.45, the mug rises toward negative y);
// h = {glass: CM.art.glass, garnish: CM.art.garnish, kit: CM.art.wkit}; opts.icon = icon mode (no steam).
// A wide, bowl-like Christmas-market mug in apple green with red apples printed round the belly; golden punch in the
// opening with two green apple slices and a star anise floating on it, a cinnamon stick standing in it, two fanned
// apple slices on the left rim, steam.
(function (root) {
  'use strict';
  var CM = root.CM = root.CM || {};
  var art = CM.art = CM.art || {};
  art.winter = art.winter || {};

  var KEY = '#A8C84E', TAU = Math.PI * 2;
  var RIM_Y = -1.15, RIM_RX = 0.93, DRINK_Y = -1.05;
  var STICK = [0.0, -0.8, 0.6, -2.1], STICK_W = 0.12;                  // cinnamon: low end (in the punch) -> top end
  var BELLY_Y = -0.3, APPLE_SPAN = 0.62;
  var FAN = [{ x: -0.8, y: -1.0, r: 0.38, rot: 150, sy: 1.25 }, { x: -0.6, y: -1.08, r: 0.34, rot: 192, sy: 1.25 }];

  function rad(d) { return d * Math.PI / 180; }

  /** The mug's wall: a wide bowl, 0.56 at the foot, bulging to 0.95 at -0.55, closing to a 0.93 rim at -1.15. */
  function body(g) {
    return g.profile(0.56, 0.45, [
      ['C', 0.6, 0.2, 0.95, 0.02, 0.95, -0.55],
      ['C', 0.95, -0.85, 0.93, -1.0, RIM_RX, RIM_Y]
    ]);
  }

  /** A red apple printed on the wall at (x, y): width scaled by sq (narrow toward the edges), a stalk and one leaf. */
  function apple(c, x, y, sq) {
    c.save(); c.translate(x, y); c.scale(Math.max(sq, 0.3), 1); c.lineCap = 'round';
    c.beginPath(); c.ellipse(0, 0, 0.16, 0.15, 0, 0, TAU);
    c.fillStyle = '#D7263D'; c.fill();
    c.lineWidth = 0.028; c.strokeStyle = '#8E1424'; c.stroke();
    c.beginPath(); c.moveTo(0, -0.13); c.quadraticCurveTo(0.01, -0.2, 0.04, -0.23);
    c.lineWidth = 0.022; c.strokeStyle = '#5B3A1A'; c.stroke();
    c.beginPath(); c.ellipse(0.06, -0.19, 0.07, 0.035, -0.5, 0, TAU); c.fillStyle = '#2F7D4F'; c.fill();
    c.beginPath(); c.ellipse(-0.06, -0.05, 0.035, 0.02, -0.5, 0, TAU); c.fillStyle = 'rgba(255,255,255,0.8)'; c.fill();
    c.restore();
  }

  /** A green apple slice: a thick green skin band on the arc, pale flesh, a core with two pips. */
  function slice(c, x, y, r, rot, sy) {
    var gr;
    c.save(); c.translate(x, y); c.rotate(rad(rot)); c.scale(1, sy || 1); c.lineJoin = 'round'; c.lineCap = 'round';
    gr = c.createLinearGradient(-r, 0, r, r);
    gr.addColorStop(0, '#B5DE5C'); gr.addColorStop(1, '#6FAE2E');
    c.beginPath(); c.arc(0, 0, r, 0, Math.PI); c.closePath(); c.fillStyle = gr; c.fill();
    c.lineWidth = r * 0.07; c.strokeStyle = '#3F7A1E'; c.stroke();
    c.beginPath(); c.arc(0, 0, r * 0.68, 0, Math.PI); c.closePath(); c.fillStyle = '#EAF4B4'; c.fill();
    c.lineWidth = r * 0.03; c.strokeStyle = 'rgba(111,174,46,0.7)'; c.stroke();
    c.beginPath(); c.arc(0, 0, r * 0.25, 0, Math.PI); c.closePath(); c.fillStyle = '#DDE48C'; c.fill();
    c.fillStyle = '#5B3A1A';
    c.beginPath(); c.ellipse(-r * 0.09, r * 0.1, r * 0.03, r * 0.06, 0.3, 0, TAU); c.fill();
    c.beginPath(); c.ellipse(r * 0.09, r * 0.1, r * 0.03, r * 0.06, -0.3, 0, TAU); c.fill();
    c.beginPath(); c.arc(0, 0, r * 0.86, rad(25), rad(75));                   // a sheen on the green skin
    c.lineWidth = r * 0.06; c.strokeStyle = 'rgba(255,255,255,0.55)'; c.stroke();
    c.restore();
  }

  /** The half-disc outline of a slice (adds a subpath, no beginPath). */
  function slicePath(c, f) {
    c.save(); c.translate(f.x, f.y); c.rotate(rad(f.rot)); c.scale(1, f.sy); c.moveTo(f.r, 0); c.arc(0, 0, f.r, 0, Math.PI); c.closePath(); c.restore();
  }

  /** The punch and what floats in it, clipped to the opening. */
  function surface(c, kit) {
    slice(c, -0.24, -0.96, 0.3, 200, 0.62);
    slice(c, 0.4, -1.0, 0.26, 30, 0.62);
    kit.starAnise(c, 0.56, -1.1, 0.15, 15, { squash: 0.45 });
  }

  /** The two rim slices slotted in the mouth: the glaze and the front lip come back over their lower part. */
  function fan(c, g, info) {
    FAN.forEach(function (f) { slice(c, f.x, f.y, f.r, f.rot, f.sy); });
    c.save();
    c.beginPath(); FAN.forEach(function (f) { slicePath(c, f); }); c.clip();
    c.save();
    c.beginPath(); info.traceBody(c); c.clip();
    c.beginPath(); c.rect(-2, RIM_Y - 0.02, 4, 4); c.clip();
    c.fillStyle = KEY; c.fillRect(-2, RIM_Y - 0.02, 4, 4);
    c.restore();
    c.lineCap = 'round'; c.beginPath(); g.halfEllipse(c, 0, RIM_Y, RIM_RX - 0.03, g.K_RIM * (RIM_RX - 0.03), 'front');
    c.strokeStyle = KEY; c.lineWidth = 0.115; c.stroke();
    c.strokeStyle = '#FFFFFF'; c.lineWidth = 0.075; c.stroke();
    c.restore();
  }

  function paint(ctx, h, opts) {
    var g = h.glass, kit = h.kit, icon = !!(opts && opts.icon), P = body(g);
    return kit.mug(ctx, {
      profile: P, tier: 10, glaze: KEY, lip: '#FFFFFF',
      handle: { top: -0.9, bottom: -0.1, out: 0.38, w: 0.16 },
      drink: { color: '#D9902A', light: '#FFE08A', level: 0.1 },
      print: function (c, info) {
        kit.printRow(info, BELLY_Y, 4, function (x, y, sq) { apple(c, x, y, sq); }, APPLE_SPAN);
        [-0.47, 0, 0.47].forEach(function (u) {                                   // small white dots between the apples
          var p = kit.wrapPoint(info.hw(BELLY_Y), BELLY_Y, u, 0);
          c.beginPath(); c.arc(p[0], p[1], 0.03, 0, TAU); c.fillStyle = '#FFFFFF'; c.fill();
        });
        kit.wrapFill(c, info.hw, 0.26, [[-1, 0], [-1, 0.07], [1, 0.07], [1, 0]], '#FFFFFF');   // a white ring near the foot
      },
      surface: function (c) { surface(c, kit); },
      inside2: function (c) { kit.cinnamon(c, STICK[0], STICK[1], STICK[2], STICK[3], STICK_W); },
      front: function (c, info) {
        fan(c, g, info);
        if (!icon) kit.steam(c, 0.3, RIM_Y - 0.12, 0.7, { n: 2, w: 0.34, alpha: 0.55 });
      }
    }, opts);
  }

  art.winter[10] = {
    key: KEY,
    name: 'Bratapfelpunsch',
    top: 2.65,                                    // sprite bounds above the anchor (authoring top -2.1 for the stick, plus 0.45, plus 0.1)
    paint: paint,
    particles: [{ shape: 'wedge', color: '#8CC63F' }, { shape: 'circle', color: '#D7263D' },
      { shape: 'circle', color: '#FFF6CF' }, { shape: 'square', color: '#9A5B2E' }]
  };
  if (typeof module === 'object' && module && module.exports) module.exports = art.winter[10];
})(typeof globalThis !== 'undefined' ? globalThis : this);
