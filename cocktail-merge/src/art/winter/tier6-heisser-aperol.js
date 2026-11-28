// src/art/winter/tier6-heisser-aperol.js: the winter T6 painter, hot Aperol (docs/amendments/winter.md), registered
// as CM.art.winter[6]. Browser file (Canvas 2D only, Safari 15 safe). paint(ctx, h, opts) receives a ctx already
// in AUTHORING coordinates (R-units, base at y = +0.45, the mug rises toward negative y);
// h = {glass: CM.art.glass, garnish: CM.art.garnish, kit: CM.art.wkit}; opts.icon = icon mode (no steam).
// A glazed ceramic goblet-mug in orange: a round cup on a short thick stem and a round foot, a handle on the right,
// the Christmas market's outline printed round the belly in cream, the hot Aperol in the opening with an orange
// wheel and a star anise floating on it, a cinnamon stick, an orange wheel slotted on the left rim, steam.
(function (root) {
  'use strict';
  var CM = root.CM = root.CM || {};
  var art = CM.art = CM.art || {};
  art.winter = art.winter || {};

  var KEY = '#FF7A1A', CREAM = '#FFF6E6';
  var RIM_Y = -1.6, RIM_RX = 0.84, FOOT_Y = 0.42, FOOT_RX = 0.6, FOOT_T = 0.05;
  var STICK = [-0.15, -1.1, 0.5, -2.35];           // the cinnamon stick: low end (in the Aperol) -> top end, upper right
  var WHEEL = { x: -0.72, y: -1.7, r: 0.36, rot: -14 };  // the orange wheel slotted on the left rim
  var HANDLE = { top: -1.25, bottom: -0.35, out: 0.38, w: 0.19 };

  /** The foot: a flat disc (a thick ellipse) that the stem stands on, drawn before the stem and the cup. */
  function footTrace(c) {
    var ry = FOOT_RX * 0.55 * 0.5;
    c.moveTo(-FOOT_RX, FOOT_Y);
    c.ellipse(0, FOOT_Y, FOOT_RX, ry, 0, Math.PI, 0, false);                  // back half, over the top
    c.lineTo(FOOT_RX, FOOT_Y + FOOT_T);
    c.ellipse(0, FOOT_Y + FOOT_T, FOOT_RX, ry, 0, 0, Math.PI, false);         // front half, under the edge
    c.closePath();
  }

  /** The short thick stem: from inside the cup (y -0.06) down to the foot, flaring toward the foot. */
  function stemTrace(c) {
    c.moveTo(-0.2, -0.06); c.lineTo(0.2, -0.06);
    c.quadraticCurveTo(0.2, 0.2, 0.32, 0.36);
    c.quadraticCurveTo(0.34, FOOT_Y, 0, FOOT_Y);
    c.quadraticCurveTo(-0.34, FOOT_Y, -0.32, 0.36);
    c.quadraticCurveTo(-0.2, 0.2, -0.2, -0.06);
    c.closePath();
  }

  /** The cinnamon stick, only where y < yMax (so it can be drawn once behind the cup and once above the liquid). */
  function stick(c, kit, yMax) {
    c.save();
    if (yMax !== undefined) { c.beginPath(); c.rect(-2, -4, 4, 4 + yMax); c.clip(); }
    kit.cinnamon(c, STICK[0], STICK[1], STICK[2], STICK[3], 0.12);
    c.restore();
  }

  /** The orange wheel sits in a slot on the rim: over its lower third the cup's front wall and rim come back. */
  function slotOver(c, g, kit, info) {
    c.save();
    c.beginPath(); c.arc(WHEEL.x, WHEEL.y, WHEEL.r * 1.03, 0, Math.PI * 2); c.clip();
    c.beginPath(); c.rect(-2, WHEEL.y + WHEEL.r / 3, 4, 2); c.clip();
    c.save(); c.beginPath(); info.traceBody(c); c.clip();
    c.fillStyle = KEY; c.fillRect(-2, -3, 4, 4);
    c.restore();
    c.lineCap = 'round'; c.beginPath(); g.halfEllipse(c, 0, RIM_Y, RIM_RX - 0.03, g.K_RIM * (RIM_RX - 0.03), 'front');
    c.strokeStyle = CREAM; c.lineWidth = 0.075; c.stroke();
    c.restore();
  }

  /** What is inside the cup, clipped to the opening: a glow at the bottom, the stick, the anise. */
  function inside(c, h, info) {
    var gar = h.garnish, kit = h.kit;
    var gr = c.createRadialGradient(0, -0.2, 0.02, 0, -0.2, 0.7);
    gr.addColorStop(0, 'rgba(255,90,20,0.25)'); gr.addColorStop(1, 'rgba(255,90,20,0)');
    c.fillStyle = gr; c.fillRect(-1, -2, 2, 2);
    kit.starAnise(c, 0.4, info.drinkY + 0.03, 0.17, 15, { squash: 0.45 });
  }

  function paint(ctx, h, opts) {
    var g = h.glass, gar = h.garnish, kit = h.kit, icon = !!(opts && opts.icon);
    // a round cup: from the stem (half-width 0.2 at y -0.02) it swells to 0.93 at y -0.75 and closes to the rim
    var P = g.profile(0.2, -0.02, [
      ['C', 0.6, -0.02, 0.93, -0.3, 0.93, -0.75],
      ['C', 0.93, -1.1, 0.88, -1.4, RIM_RX, RIM_Y]
    ]);
    return kit.mug(ctx, {
      profile: P, tier: 6, glaze: KEY, lip: CREAM,
      handle: { top: HANDLE.top, bottom: HANDLE.bottom, out: HANDLE.out, w: HANDLE.w },
      drink: { color: '#E8501A', light: '#FFB23F', level: 0.1 },
      back: function (c) {
        kit.ceramic(c, footTrace, KEY, 0.6);                                   // the foot, then the stem standing on it
        kit.ceramic(c, stemTrace, KEY, 0.6);
      },
      print: function (c, info) {
        kit.marketPrint(c, info, -0.55, 0.5, CREAM, { windows: '#FFD23F' });   // the market's outline round the belly
      },
      surface: function (c, info) {
        gar.citrusWheel(c, -0.2, info.drinkY + 0.02, 0.3, 20, gar.PAL.orange, 8, { squash: 0.42 });
        inside(c, h, info);
      },
      inside2: function (c) { stick(c, kit); },
      front: function (c, info) {
        gar.citrusWheel(c, WHEEL.x, WHEEL.y, WHEEL.r, WHEEL.rot, gar.PAL.orange, 8);
        slotOver(c, g, kit, info);
        if (!icon) {                                                            // two passes, dense enough to read against the night
          kit.steam(c, 0.22, RIM_Y - 0.14, 0.7, { n: 2, w: 0.34, alpha: 1 });
          kit.steam(c, 0.24, RIM_Y - 0.14, 0.7, { n: 2, w: 0.34, alpha: 0.6 });
        }
      }
    }, opts);
  }

  art.winter[6] = {
    key: KEY,
    name: 'Heißer Aperol',
    top: 2.95,                                    // sprite bounds above the anchor (authoring top -2.5, plus 0.45)
    paint: paint,
    particles: [{ shape: 'teardrop', color: '#FF7A1A' }, { shape: 'teardrop', color: '#FFD08A' }, { shape: 'wedge', color: '#FF9F1C' }]
  };
  if (typeof module === 'object' && module && module.exports) module.exports = art.winter[6];
})(typeof globalThis !== 'undefined' ? globalThis : this);
