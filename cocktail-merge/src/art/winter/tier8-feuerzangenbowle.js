// src/art/winter/tier8-feuerzangenbowle.js: the winter T8 painter, Feuerzangenbowle (docs/amendments/winter.md),
// registered as CM.art.winter[8]. Browser file (Canvas 2D only, Safari 15 safe). paint(ctx, h, opts) receives a ctx
// already in AUTHORING coordinates (R-units, base at y = +0.45, the mug rises toward negative y);
// h = {glass: CM.art.glass, garnish: CM.art.garnish, kit: CM.art.wkit}; opts.icon = icon mode (no steam).
// A glazed violet Christmas-market mug (kit.mug) with the market outline in gold-cream; the punch shows in the opening
// with an orange wheel and a star anise floating on it; steel tongs lie across the rim, a rum sugar loaf burns on them.
(function (root) {
  'use strict';
  var CM = root.CM = root.CM || {};
  var art = CM.art = CM.art || {};
  art.winter = art.winter || {};

  var KEY = '#8E44AD';
  var RIM_Y = -1.25, RIM_RX = 0.88;
  var TONGS_Y = -1.33, TONGS_W = 0.11;
  var FLAME = { x: 0.02, y: -1.8, h: 0.8 };
  var SMALL = { x: -0.3, y: -1.88, h: 0.5 };
  var WHEEL = { x: -0.3, r: 0.3, rot: 20 };                  // the orange wheel floating on the punch
  var ANISE = { x: 0.12, r: 0.17 };                          // the star anise floating beside it
  var HANDLE = { x: 0.9, top: -0.95, bottom: 0.05, out: 0.4, w: 0.13 };

  /** The steel tongs: a flat bar with a light top edge, a dark underside, five slots and lips gripping the rim. */
  function tongs(c, kit) {
    var pts = [[-1.0, TONGS_Y + 0.02], [0, TONGS_Y - 0.02], [1.0, TONGS_Y + 0.02]], i, x;
    c.save(); c.lineJoin = 'round';
    [-1, 1].forEach(function (s) {                                 // the lips that hook over the rim
      c.beginPath(); c.rect(s > 0 ? 0.88 : -1.0, TONGS_Y - 0.01, 0.12, 0.2);
      c.fillStyle = '#9AA6B2'; c.fill(); c.lineWidth = 0.02; c.strokeStyle = '#5E6A76'; c.stroke();
    });
    c.beginPath(); kit.traceBand(c, pts, TONGS_W);
    c.fillStyle = '#B8C2CC'; c.fill();
    c.beginPath(); c.moveTo(pts[0][0], pts[0][1] - TONGS_W / 2);
    c.lineTo(0, pts[1][1] - TONGS_W / 2); c.lineTo(1.0, pts[2][1] - TONGS_W / 2);
    c.lineWidth = 0.035; c.strokeStyle = '#EEF2F6'; c.stroke();
    c.beginPath(); c.moveTo(pts[0][0], pts[0][1] + TONGS_W / 2);
    c.lineTo(0, pts[1][1] + TONGS_W / 2); c.lineTo(1.0, pts[2][1] + TONGS_W / 2);
    c.lineWidth = 0.03; c.strokeStyle = '#6E7A86'; c.stroke();
    c.fillStyle = '#6E7A86';
    for (i = 0; i < 5; i++) {
      x = -0.68 + i * 0.34;
      c.beginPath(); c.rect(x - 0.03, TONGS_Y - 0.02, 0.06, 0.035); c.fill();
    }
    c.restore();
  }

  /** A blue rum flame of height h standing on (x, y): blue body, pale core, orange tip. Its glow is a wide, low ellipse
   *  centred on the flame, so it does not push the sprite bounds up. glowOnly draws just the glow (under the sugar). */
  function flame(c, x, y, h, lean, glowOnly) {
    var w = h * 0.44, gr;
    c.save(); c.translate(x, y);
    function tongue(k, l) {
      c.beginPath(); c.moveTo(0, 0);
      c.bezierCurveTo(-w * k, -h * 0.08 * k, -w * 0.95 * k, -h * 0.55 * k, l * w * k, -h * k);
      c.bezierCurveTo(w * 0.45 * k, -h * 0.62 * k, w * k, -h * 0.3 * k, 0, 0); c.closePath();
    }
    c.save(); c.scale(1.5, 1);
    gr = c.createRadialGradient(0, -h * 0.4, 0, 0, -h * 0.4, h * 0.58);
    gr.addColorStop(0, 'rgba(130,195,255,0.55)'); gr.addColorStop(1, 'rgba(130,195,255,0)');
    c.fillStyle = gr; c.beginPath(); c.arc(0, -h * 0.4, h * 0.58, 0, Math.PI * 2); c.fill();
    c.restore();
    if (glowOnly) { c.restore(); return; }
    tongue(1, lean); gr = c.createLinearGradient(0, 0, 0, -h);
    gr.addColorStop(0, '#2F6BFF'); gr.addColorStop(0.55, '#6FB6FF'); gr.addColorStop(0.9, '#BFE3FF'); gr.addColorStop(1, '#FFB347');
    c.fillStyle = gr; c.fill();
    tongue(0.6, -lean * 0.4); c.fillStyle = 'rgba(232,247,255,0.92)'; c.fill();
    c.restore();
  }

  /** The sugar loaf: a rounded wide end on the left, a tapering body whose underside lies flat on the tongs, a rounded tip. */
  function conePath(c) {
    c.moveTo(-0.33, -1.93);
    c.bezierCurveTo(0.0, -1.91, 0.34, -1.74, 0.5, -1.64);        // the upper side, sloping down to the tip
    c.bezierCurveTo(0.66, -1.58, 0.68, -1.44, 0.52, -1.425);     // the rounded tip
    c.bezierCurveTo(0.2, -1.41, -0.1, -1.39, -0.33, -1.39);      // the underside, resting on the tongs
    c.bezierCurveTo(-0.6, -1.39, -0.6, -1.93, -0.33, -1.93);     // the rounded wide end
    c.closePath();
  }

  /** The white sugar loaf lying on the tongs: white, a soft blue-grey shade below, caramelised amber at the tip. */
  function cone(c) {
    var gr, i;
    c.save(); c.lineJoin = 'round'; c.lineCap = 'round';
    c.beginPath(); conePath(c);
    gr = c.createLinearGradient(0, -1.93, 0, -1.39);
    gr.addColorStop(0, '#FFFFFF'); gr.addColorStop(0.6, '#FAFCFE'); gr.addColorStop(1, '#C6D4E4');
    c.fillStyle = gr; c.fill();
    c.save(); c.clip();
    gr = c.createLinearGradient(-0.5, 0, 0.1, 0);                   // a touch of shade round the wide end
    gr.addColorStop(0, 'rgba(160,180,208,0.22)'); gr.addColorStop(1, 'rgba(160,180,208,0)');
    c.fillStyle = gr; c.fillRect(-0.7, -2, 0.8, 0.7);
    gr = c.createLinearGradient(0.15, 0, 0.7, 0);                   // the caramel creeps back from the tip
    gr.addColorStop(0, 'rgba(232,163,58,0)'); gr.addColorStop(0.3, 'rgba(238,176,70,0.3)'); gr.addColorStop(0.65, 'rgba(238,170,64,0.85)'); gr.addColorStop(1, '#D98A22');
    c.fillStyle = gr; c.fillRect(0, -2.2, 1, 1);
    c.fillStyle = 'rgba(150,172,200,0.75)';                         // sugar grains
    for (i = 0; i < 16; i++) {
      c.beginPath(); c.arc(-0.45 + 0.8 * ((i * 0.37) % 1), -1.86 + 0.4 * ((i * 0.61) % 1) * (1 - 0.35 * i / 16), 0.011, 0, Math.PI * 2); c.fill();
    }
    c.restore();
    c.beginPath(); c.moveTo(-0.38, -1.84); c.bezierCurveTo(-0.2, -1.88, 0.05, -1.83, 0.3, -1.7);   // sheen along the upper side
    c.lineWidth = 0.045; c.strokeStyle = 'rgba(255,255,255,0.95)'; c.stroke();
    c.beginPath(); conePath(c); c.lineWidth = 0.022; c.strokeStyle = 'rgba(90,110,135,0.7)'; c.stroke();
    c.fillStyle = '#FFFFFF'; c.beginPath(); c.moveTo(-0.2, -1.78); c.lineTo(-0.18, -1.72); c.lineTo(-0.12, -1.7);   // a sparkle
    c.lineTo(-0.18, -1.68); c.lineTo(-0.2, -1.62); c.lineTo(-0.22, -1.68); c.lineTo(-0.28, -1.7); c.lineTo(-0.22, -1.72); c.closePath(); c.fill();
    c.restore();
  }

  /** A caramel drip hanging from the cone's tip over the tongs, and two amber drops falling toward the punch. */
  function drops(c) {
    c.save(); c.lineJoin = 'round';
    c.beginPath(); c.moveTo(0.47, -1.43); c.lineTo(0.47, -1.33); c.arc(0.5, -1.27, 0.045, Math.PI * 1.05, Math.PI * -0.05, true);
    c.lineTo(0.53, -1.43); c.closePath();
    c.fillStyle = '#E8A33A'; c.fill(); c.lineWidth = 0.015; c.strokeStyle = '#B8741A'; c.stroke();
    c.beginPath(); c.ellipse(0.485, -1.285, 0.011, 0.025, 0.1, 0, Math.PI * 2); c.fillStyle = 'rgba(255,240,190,0.9)'; c.fill();
    [[0.51, -1.06, 0.05], [0.33, -1.15, 0.04]].forEach(function (d) {
      c.beginPath(); c.moveTo(d[0], d[1] - d[2] * 2.4);
      c.quadraticCurveTo(d[0] + d[2] * 0.8, d[1] - d[2] * 0.7, d[0] + d[2], d[1]);
      c.arc(d[0], d[1], d[2], 0, Math.PI);
      c.quadraticCurveTo(d[0] - d[2] * 0.8, d[1] - d[2] * 0.7, d[0], d[1] - d[2] * 2.4);
      c.closePath(); c.fillStyle = '#E8A33A'; c.fill(); c.lineWidth = 0.014; c.strokeStyle = '#B8741A'; c.stroke();
      c.beginPath(); c.arc(d[0] - d[2] * 0.35, d[1] - d[2] * 0.2, d[2] * 0.25, 0, Math.PI * 2); c.fillStyle = 'rgba(255,240,190,0.9)'; c.fill();
    });
    c.restore();
  }

  function paint(ctx, h, opts) {
    var gar = h.garnish, kit = h.kit;
    // a big barrel-shaped glazed mug: foot at +0.45, widest 0.95 at -0.4, rim 0.88 at -1.25 (the reference's barrel)
    var P = h.glass.profile(0.74, 0.45, [['Q', 0.95, 0.2, 0.95, -0.4], ['C', 0.95, -0.75, 0.9, -1.0, RIM_RX, RIM_Y]]);
    return kit.mug(ctx, {
      profile: P, tier: 8, glaze: KEY, lip: '#FFD23F',
      handle: { x: HANDLE.x, top: HANDLE.top, bottom: HANDLE.bottom, out: HANDLE.out, w: HANDLE.w },
      drink: { color: '#451763', light: '#9B3FB5', level: 0.1 },
      print: function (c, info) {
        kit.marketPrint(c, info, -0.1, 0.55, '#FFE9B0', { windows: '#FFD23F' });        // the market's outline, gold-cream
        kit.wrapFill(c, info.hw, 0.26, [[-1, 0], [-1, 0.07], [1, 0.07], [1, 0]], '#FFD23F');   // a thin gold ring near the foot
      },
      surface: function (c, info) {
        gar.citrusWheel(c, WHEEL.x, info.drinkY + 0.02, WHEEL.r, WHEEL.rot, gar.PAL.orange, 8, { squash: 0.42 });
        kit.starAnise(c, ANISE.x, info.drinkY + 0.04, ANISE.r, 15, { squash: 0.45 });
      },
      front: function (c, info) {
        tongs(c, kit);
        flame(c, FLAME.x, FLAME.y, FLAME.h, 0, true);               // the glow first, so the sugar stays white
        cone(c);
        flame(c, SMALL.x, SMALL.y, SMALL.h, -0.2);                  // the flames burn on the sugar's upper side
        flame(c, FLAME.x, FLAME.y, FLAME.h, 0.25);
        drops(c);
      }
    }, opts);
  }

  art.winter[8] = {
    key: KEY,
    name: 'Feuerzangenbowle',
    top: 3.1,                                     // sprite bounds above the anchor (authoring top -2.65, plus 0.45)
    paint: paint,
    particles: [{ shape: 'teardrop', color: '#8E44AD' }, { shape: 'teardrop', color: '#CF8AE6' }, { shape: 'circle', color: '#6FB6FF' }, { shape: 'circle', color: '#FFB347' }]
  };
  if (typeof module === 'object' && module && module.exports) module.exports = art.winter[8];
})(typeof globalThis !== 'undefined' ? globalThis : this);
