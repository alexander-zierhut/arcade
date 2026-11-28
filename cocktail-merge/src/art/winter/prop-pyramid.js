// src/art/winter/prop-pyramid.js: the Christmas pyramid (Weihnachtspyramide) of the winter scene (docs/amendments/winter.md,
// section 5), registered as CM.art.wprops.pyramid. Box x 0..w, y -h..0, the tower centred on x = w/2 and standing on the
// ground line y = 0: a wooden drum with a fir garland (0.08 h high, 0.86 w wide), three round floors getting smaller
// toward the top (each a plate, four posts, a warm glowing stage with 3 to 5 dark figures, a railing with balusters, and
// a snow-edged roof with a scalloped trim), a spindle, eight wooden propeller blades seen from below (0.95 w by 0.12 h,
// centred at 0.9 h) and a red finial ball at 0.98 h. lights() gives 12 candles, four on each floor's railing.
// Heights are fractions of h (up is negative in canvas y); horizontal sizes are fractions of w or of a floor's width.
(function (root) {
  'use strict';
  var CM = root.CM = root.CM || {};
  var art = CM.art = CM.art || {};
  art.wprops = art.wprops || {};
  var TAU = Math.PI * 2;
  var WOOD_HI = '#B07A4A', WOOD = '#8A5A34', WOOD_DARK = '#6B4226';
  var BLADE_A = '#C98A52', BLADE_B = '#B07A4A';
  var FIR_DARK = '#184A32', FIR_MID = '#1F5F3F', FIR_LIGHT = '#2F7D4F';
  var SNOW = '#FFFFFF', RED = '#C2183A', GOLD = '#FFD23F', FIG = '#5A3A1A', CANDLE = '#FFE08A';
  var PROP_Y = -0.9, PROP_RX = 0.475, PROP_RY = 0.06;   // propeller centre (of h), half width (of w), half height (of h)

  // Three floors from the bottom: yb = bottom edge (plate under the stage), yt = top edge (roof above it), wf = floor
  // width (of w), fig = figure height (of h), kinds = figure looks (0 person, 1 pointed hat, 2 angel with wings).
  var FLOORS = [
    { yb: -0.08, yt: -0.36, wf: 0.8, fig: 0.15, kinds: [0, 1, 0, 2, 1] },
    { yb: -0.38, yt: -0.6, wf: 0.6, fig: 0.13, kinds: [1, 0, 2, 1] },
    { yb: -0.62, yt: -0.78, wf: 0.42, fig: 0.09, kinds: [0, 2, 1] }
  ];
  var CANDLE_F = [-0.36, -0.12, 0.12, 0.36];            // candle positions across a floor (fractions of its width)
  var RAIL_H = 0.04, PLATE_H = 0.02, ROOF_H = 0.02;       // railing height above the plate, plate and roof thickness (of h)

  // A dark figure standing at x with its feet at canvas y = foot; s = height (of h). Kinds: 0 person, 1 pointed hat,
  // 2 angel with wings and a gold halo.
  function figure(ctx, x, foot, s, kind) {
    ctx.fillStyle = FIG;
    if (kind === 2) {
      [-1, 1].forEach(function (sd) {
        ctx.beginPath();
        ctx.moveTo(x + sd * 0.04 * s, foot - 0.66 * s);
        ctx.lineTo(x + sd * 0.36 * s, foot - 0.8 * s);
        ctx.lineTo(x + sd * 0.16 * s, foot - 0.42 * s);
        ctx.closePath(); ctx.fill();
      });
    }
    ctx.beginPath(); ctx.ellipse(x, foot - 0.32 * s, 0.12 * s, 0.32 * s, 0, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.arc(x, foot - 0.8 * s, 0.1 * s, 0, TAU); ctx.fill();
    if (kind === 1) {
      ctx.beginPath();
      ctx.moveTo(x - 0.12 * s, foot - 0.86 * s); ctx.lineTo(x + 0.12 * s, foot - 0.86 * s); ctx.lineTo(x, foot - 1.02 * s);
      ctx.closePath(); ctx.fill();
      ctx.fillRect(x - 0.14 * s, foot - 0.87 * s, 0.28 * s, 0.024 * s);
    }
    if (kind === 2) {
      ctx.strokeStyle = GOLD; ctx.lineWidth = 0.012 * s;
      ctx.beginPath(); ctx.ellipse(x, foot - 0.97 * s, 0.1 * s, 0.024 * s, 0, 0, TAU); ctx.stroke();
    }
  }

  // The drum at the foot: wooden staves with a gradient, a rim, and a fir garland sagging round the front.
  function base(ctx, w, h) {
    var cx = w / 2, x0 = cx - 0.43 * w, x1 = cx + 0.43 * w, g, i, u, x, y;
    g = ctx.createLinearGradient(x0, 0, x1, 0);
    g.addColorStop(0, WOOD_DARK); g.addColorStop(0.35, WOOD_HI); g.addColorStop(0.7, WOOD); g.addColorStop(1, WOOD_DARK);
    ctx.fillStyle = g; ctx.fillRect(x0, -0.08 * h, x1 - x0, 0.08 * h);
    ctx.fillStyle = WOOD_DARK;
    for (i = 1; i < 8; i++) ctx.fillRect(x0 + i * (x1 - x0) / 8, -0.075 * h, 0.004 * w, 0.07 * h);
    ctx.beginPath(); ctx.ellipse(cx, -0.08 * h, 0.43 * w, 0.01 * h, 0, 0, TAU); ctx.fillStyle = WOOD_HI; ctx.fill();
    // garland: a sagging band with fir tufts alternating in two greens and three red berries
    function gy(uu) { return (-0.045 + 0.012 * (1 - uu * uu)) * h; }
    ctx.save(); ctx.lineCap = 'round';
    ctx.beginPath();
    for (i = 0; i <= 30; i++) {
      u = -1 + 2 * i / 30; x = cx + 0.42 * w * u; y = gy(u);
      if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y);
    }
    ctx.strokeStyle = FIR_DARK; ctx.lineWidth = 0.024 * h; ctx.stroke();
    for (i = 0; i < 14; i++) {
      u = -0.92 + 1.84 * i / 13; x = cx + 0.42 * w * u;
      ctx.fillStyle = i % 2 ? FIR_LIGHT : FIR_MID;
      ctx.beginPath(); ctx.ellipse(x, gy(u) + 0.004 * h, 0.014 * h, 0.008 * h, u * 0.5, 0, TAU); ctx.fill();
    }
    ctx.fillStyle = RED;
    [-0.5, 0, 0.5].forEach(function (uu) {
      ctx.beginPath(); ctx.arc(cx + 0.42 * w * uu, gy(uu), 0.005 * h, 0, TAU); ctx.fill();
    });
    ctx.restore();
  }

  // One floor: the round plate, the glowing stage with posts, figures and a railing, then the roof above it.
  function floor(ctx, w, h, F) {
    var cx = w / 2, Wi = F.wf * w, plateTop = F.yb - PLATE_H * h, railY = plateTop - RAIL_H * h, i, g, k, n, sw, Wr;
    var yr = F.yt - ROOF_H * h, rx = Wi / 2 + 0.02 * w;
    // plate: a thin round wooden disc seen a little from above, its front edge a half ellipse
    g = ctx.createLinearGradient(0, F.yb - 0.022 * h, 0, F.yb);
    g.addColorStop(0, WOOD_HI); g.addColorStop(1, WOOD_DARK);
    ctx.beginPath(); ctx.ellipse(cx, F.yb - 0.012 * h, rx, 0.01 * h, 0, 0, TAU); ctx.fillStyle = g; ctx.fill();
    // the glowing stage between the posts
    g = ctx.createLinearGradient(0, F.yt, 0, plateTop);
    g.addColorStop(0, '#FFE9B0'); g.addColorStop(1, '#FFB347');
    ctx.fillStyle = g; ctx.fillRect(cx - Wi / 2, F.yt, Wi, plateTop - F.yt);
    // four slim posts
    ctx.fillStyle = WOOD_DARK;
    [-0.5, -0.17, 0.17, 0.5].forEach(function (f) {
      ctx.fillRect(cx + f * Wi - 0.007 * w, F.yt, 0.014 * w, plateTop - F.yt);
    });
    // figures standing in a row on the plate, their feet hidden by the railing
    n = F.kinds.length;
    for (k = 0; k < n; k++) {
      figure(ctx, cx + Wi * (-0.36 + 0.72 * k / (n - 1)), plateTop, F.fig * h, F.kinds[k]);
    }
    // railing: a top rail and six balusters in front of the figures
    ctx.fillStyle = WOOD;
    ctx.fillRect(cx - Wi / 2 - 0.006 * w, railY, Wi + 0.012 * w, 0.008 * h);
    ctx.fillStyle = WOOD_DARK;
    for (i = 0; i <= 5; i++) {
      ctx.fillRect(cx - 0.5 * Wi + i * Wi / 5 - 0.005 * w, railY + 0.008 * h, 0.01 * w, plateTop - railY - 0.008 * h);
    }
    // roof: a shallow wooden plate overhanging the floor, a snow edge on top, a scalloped trim hanging below
    Wr = Wi + 0.1 * w;
    g = ctx.createLinearGradient(0, yr, 0, F.yt);
    g.addColorStop(0, WOOD_HI); g.addColorStop(1, WOOD);
    ctx.beginPath();
    ctx.moveTo(cx - Wr / 2, yr); ctx.lineTo(cx + Wr / 2, yr);
    ctx.lineTo(cx + Wr / 2, F.yt - 0.004 * h);
    ctx.quadraticCurveTo(cx, F.yt + 0.006 * h, cx - Wr / 2, F.yt - 0.004 * h);
    ctx.closePath(); ctx.fillStyle = g; ctx.fill();
    ctx.beginPath();
    ctx.moveTo(cx - Wr / 2 - 0.004 * w, yr + 0.003 * h);
    ctx.quadraticCurveTo(cx, yr - 0.012 * h, cx + Wr / 2 + 0.004 * w, yr + 0.003 * h);
    ctx.lineTo(cx + Wr / 2, yr + 0.008 * h);
    ctx.quadraticCurveTo(cx, yr - 0.002 * h, cx - Wr / 2, yr + 0.008 * h);
    ctx.closePath(); ctx.fillStyle = SNOW; ctx.fill();
    n = Math.max(5, Math.round(Wr / (0.03 * h))); sw = Wr / n;
    ctx.fillStyle = WOOD_DARK;
    for (i = 0; i < n; i++) {
      ctx.beginPath(); ctx.ellipse(cx - Wr / 2 + sw * (i + 0.5), F.yt - 0.004 * h, sw * 0.5, 0.012 * h, 0, 0, Math.PI);
      ctx.fill();
    }
  }

  // A FLOORS entry with its edges in canvas pixels for this h (the floor code below works in pixels).
  function scaled(F, h) {
    return { yb: F.yb * h, yt: F.yt * h, wf: F.wf, fig: F.fig, kinds: F.kinds };
  }

  // The spindle, the propeller of eight flat blades seen from below, the hub and the red finial.
  function top(ctx, w, h) {
    var cx = w / 2, hubY = PROP_Y * h, i, a, g, pts;
    ctx.fillStyle = WOOD_DARK; ctx.fillRect(cx - 0.012 * w, hubY, 0.024 * w, -0.8 * h - hubY);
    ctx.fillStyle = WOOD_HI; ctx.fillRect(cx - 0.004 * w, hubY, 0.004 * w, -0.8 * h - hubY);
    ctx.save();
    ctx.translate(cx, hubY); ctx.scale(PROP_RX * w, PROP_RY * h);
    for (i = 0; i < 8; i++) {
      a = i * Math.PI / 4 + 0.25;
      pts = [[0.12, a - 0.2], [0.45, a - 0.4], [0.85, a - 0.2], [1, a - 0.08], [1, a + 0.08], [0.85, a + 0.2], [0.45, a + 0.4], [0.12, a + 0.2]];
      ctx.beginPath();
      pts.forEach(function (p, j) {
        var px = p[0] * Math.cos(p[1]), py = p[0] * Math.sin(p[1]);
        if (j) ctx.lineTo(px, py); else ctx.moveTo(px, py);
      });
      ctx.closePath(); ctx.fillStyle = i % 2 ? BLADE_B : BLADE_A; ctx.fill();
    }
    ctx.restore();
    g = ctx.createLinearGradient(cx - 0.035 * w, 0, cx + 0.035 * w, 0);
    g.addColorStop(0, WOOD_DARK); g.addColorStop(0.5, WOOD_HI); g.addColorStop(1, WOOD_DARK);
    ctx.beginPath(); ctx.ellipse(cx, hubY, 0.035 * w, 0.014 * h, 0, 0, TAU); ctx.fillStyle = g; ctx.fill();
    ctx.fillStyle = WOOD_DARK; ctx.fillRect(cx - 0.006 * w, -0.95 * h, 0.012 * w, 0.035 * h);
    ctx.beginPath(); ctx.arc(cx, -0.963 * h, 0.016 * h, 0, TAU); ctx.fillStyle = RED; ctx.fill();
    ctx.beginPath(); ctx.arc(cx - 0.005 * h, -0.97 * h, 0.004 * h, 0, TAU); ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.fill();
  }

  /** Paints the pyramid into the box (x 0..w, y -h..0). o = {variant, seed}; the variant is always 0. */
  function paint(ctx, w, h) {
    var cx = w / 2, i;
    ctx.save();
    ctx.fillStyle = 'rgba(12,20,45,0.35)';                              // ground shadow, ends on y = 0
    ctx.beginPath(); ctx.ellipse(cx, -0.004 * h, 0.5 * w, 0.004 * h, 0, 0, TAU); ctx.fill();
    base(ctx, w, h);
    for (i = 0; i < FLOORS.length; i++) floor(ctx, w, h, scaled(FLOORS[i], h));
    top(ctx, w, h);
    ctx.restore();
  }

  /** Candle spots [x, y, r, colour]: four per floor, on the railing, spread across the floor's width. */
  function lights(w, h) {
    var out = [], cx = w / 2, i, j, F, plateTop, railY;
    for (i = 0; i < FLOORS.length; i++) {
      F = scaled(FLOORS[i], h);
      plateTop = F.yb - PLATE_H * h;
      railY = plateTop - RAIL_H * h;
      for (j = 0; j < CANDLE_F.length; j++) {
        out.push([cx + CANDLE_F[j] * F.wf * w, railY - 0.012 * h, 0.012 * h, CANDLE]);
      }
    }
    return out;
  }

  art.wprops.pyramid = { aspect: 0.55, variants: 1, paint: paint, lights: lights };
})(typeof globalThis !== 'undefined' ? globalThis : this);
