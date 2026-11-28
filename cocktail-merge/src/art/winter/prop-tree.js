// src/art/winter/prop-tree.js: the market's big Christmas tree (docs/amendments/winter.md, section 5), registered as
// CM.art.wprops.tree. Browser file (Canvas 2D only). Box: x 0..w, y -h..0, the tree centred on x = w/2 and standing on
// the ground line y = 0: a short trunk in a round snow-capped wooden tub (0.1 h high, 0.3 w wide), five fir tiers
// with zig-zag skirts and snow caps (the lowest spans almost the full width, the top ends in a point at 0.9 h), 12
// baubles on the lower edges, two sagging gold garlands, a gold five-pointed star at 0.99 h with a soft glow. lights()
// places 27 warm bulbs on the green of the tiers, never on the snow, the star or outside the outline.
// Heights below are fractions of h (up is positive here, converted to canvas y = -f * h); widths are fractions of w.
(function (root) {
  'use strict';
  var CM = root.CM = root.CM || {};
  var art = CM.art = CM.art || {};
  art.wprops = art.wprops || {};

  var FIR_DARK = '#184A32', FIR_MID = '#1F5F3F', FIR_LIGHT = '#2F7D4F';
  var SNOW = '#FFFFFF', SNOW_SHADE = '#C9DCEC', RED = '#C2183A', GOLD = '#FFD23F';
  var WOOD_HI = '#B07A4A', WOOD = '#8A5A34', WOOD_DARK = '#6B4226';
  var BULB_COLORS = ['#FFE9B0', '#FF6B6B', '#FFD23F', '#8FD0FF'];
  // Tiers from the bottom up: [base height, apex height, half width at the base] (heights of h, half width of w).
  var TIERS = [[0.14, 0.50, 0.46], [0.34, 0.66, 0.37], [0.52, 0.77, 0.28], [0.66, 0.85, 0.20], [0.78, 0.90, 0.12]];
  var STAR_C = 0.90, STAR_R = 0.09;                     // star centre height and outer radius (of h)
  var SKIRT = 0.03, SNOW_DEPTH = 0.3;                   // zig-zag notch height, snow cap share of a tier's height
  // Baubles: [x (of w, from the centre), height (of h), colour index 0 red / 1 gold], near the lower tier edges.
  var BAUBLES = [[-0.15, 0.29, 0], [-0.05, 0.29, 1], [0.05, 0.29, 0], [0.15, 0.29, 1],
    [-0.2, 0.42, 1], [0.2, 0.42, 0], [-0.1, 0.47, 0], [0.1, 0.47, 1],
    [-0.12, 0.6, 1], [0.12, 0.6, 0], [-0.08, 0.72, 0], [0.08, 0.72, 1]];
  var GARLANDS = [[-0.3, 0.42, 0, 0.22, 0.3, 0.42], [-0.14, 0.62, 0, 0.5, 0.14, 0.62]];   // [x0, y0, cx, cy, x1, y1]

  /** Half width (of w) of tier t at height f, or -1 when the height is outside the tier. */
  function halfAt(t, f) {
    var T = TIERS[t];
    if (f < T[0] || f > T[1]) return -1;
    return T[2] * (T[1] - f) / (T[1] - T[0]);
  }
  /** The frontmost tier covering (fx, f), or -1: the lowest index, as the lower tiers are drawn in front. */
  function frontTier(fx, f) {
    for (var t = 0; t < TIERS.length; t++) {
      var hw = halfAt(t, f);
      if (hw >= 0 && Math.abs(fx) <= hw) return t;
    }
    return -1;
  }
  /** Canvas path of tier t: apex on top, a zig-zag skirt (tips at the base, notches 0.03 h higher) across the bottom. */
  function tierPath(ctx, w, h, t, dx, dy) {
    var T = TIERS[t], cx = w / 2 + (dx || 0), hw = T[2] * w, j, x, f;
    ctx.beginPath(); ctx.moveTo(cx, -T[1] * h + (dy || 0));
    for (j = 0; j <= 12; j++) {
      x = cx + hw - j * 2 * hw / 12;
      f = T[0] + (j % 2 ? SKIRT : 0);
      ctx.lineTo(x, -f * h + (dy || 0));
    }
    ctx.closePath();
  }
  /** Snow cap of tier t: everything above a scalloped line 20 % of the tier's height below its apex (lobes hang down). */
  function snowPath(ctx, w, h, t, dy) {
    var T = TIERS[t], cx = w / 2, W = T[2] * w * 1.3, sl = T[1] - SNOW_DEPTH * (T[1] - T[0]), n = 5, k, xa, xb;
    dy = dy || 0;
    ctx.beginPath();
    ctx.moveTo(cx - W, -(T[1] + 0.05) * h + dy); ctx.lineTo(cx + W, -(T[1] + 0.05) * h + dy);
    ctx.lineTo(cx + W, -sl * h + dy);
    for (k = 0; k < n; k++) {
      xa = cx + W - k * 2 * W / n; xb = xa - 2 * W / n;
      ctx.quadraticCurveTo((xa + xb) / 2, -(sl - 0.06) * h + dy, xb, -sl * h + dy);
    }
    ctx.closePath();
  }
  function tierFill(ctx, w, h, t) {
    var T = TIERS[t], cx = w / 2, hw = T[2] * w, gr;
    gr = ctx.createRadialGradient(cx - 0.35 * hw, -(T[1] - 0.3 * (T[1] - T[0])) * h, 0, cx - 0.35 * hw, -(T[1] - 0.3 * (T[1] - T[0])) * h, 1.7 * hw);
    gr.addColorStop(0, FIR_LIGHT); gr.addColorStop(0.5, FIR_MID); gr.addColorStop(1, FIR_DARK);
    tierPath(ctx, w, h, t); ctx.fillStyle = gr; ctx.fill();
  }
  function starPath(ctx, cx, cy, R, r, scale) {
    var i, a, rad;
    ctx.beginPath();
    for (i = 0; i < 10; i++) {
      a = -Math.PI / 2 + i * Math.PI / 5; rad = (i % 2 ? r : R) * (scale || 1);
      if (i) ctx.lineTo(cx + rad * Math.cos(a), cy + rad * Math.sin(a)); else ctx.moveTo(cx + rad * Math.cos(a), cy + rad * Math.sin(a));
    }
    ctx.closePath();
  }
  function bauble(ctx, x, y, r, col) {
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fillStyle = col; ctx.fill();
    ctx.beginPath(); ctx.arc(x - 0.3 * r, y - 0.3 * r, 0.3 * r, 0, Math.PI * 2); ctx.fillStyle = 'rgba(255,255,255,0.85)'; ctx.fill();
    ctx.fillStyle = '#C9A227'; ctx.fillRect(x - 0.3 * r, y - 1.2 * r, 0.6 * r, 0.35 * r);       // hanging cap
  }
  function garland(ctx, w, h, g) {
    var cx = w / 2;
    ctx.beginPath(); ctx.moveTo(cx + g[0] * w, -g[1] * h); ctx.quadraticCurveTo(cx + g[2] * w, -g[3] * h, cx + g[4] * w, -g[5] * h);
    ctx.lineCap = 'round'; ctx.strokeStyle = '#B9841A'; ctx.lineWidth = 0.02 * w; ctx.stroke();
    ctx.strokeStyle = GOLD; ctx.lineWidth = 0.012 * w; ctx.stroke();
    ctx.strokeStyle = 'rgba(255,246,190,0.8)'; ctx.lineWidth = 0.003 * w; ctx.stroke();
  }

  /** Paints the tree into the box (x 0..w, y -h..0). o = {variant, seed}; the variant is always 0. */
  function paint(ctx, w, h, o) {
    var cx = w / 2, t, T, gr, j;
    ctx.save();
    // star glow, behind the tree top (kept inside the box)
    gr = ctx.createRadialGradient(cx, -STAR_C * h, 0, cx, -STAR_C * h, 0.095 * h);
    gr.addColorStop(0, 'rgba(255,224,120,0.8)'); gr.addColorStop(0.4, 'rgba(255,214,110,0.35)'); gr.addColorStop(1, 'rgba(255,214,110,0)');
    ctx.fillStyle = gr; ctx.fillRect(0, -0.995 * h, w, 0.995 * h);
    // trunk, hidden by the lowest tier except for a short stub above the tub
    gr = ctx.createLinearGradient(cx - 0.035 * w, 0, cx + 0.035 * w, 0);
    gr.addColorStop(0, WOOD_DARK); gr.addColorStop(0.4, WOOD); gr.addColorStop(1, WOOD_DARK);
    ctx.fillStyle = gr; ctx.fillRect(cx - 0.035 * w, -0.2 * h, 0.07 * w, 0.1 * h);
    // the five tiers, top first, so each lower tier lies in front of the one above and its snowy top stays visible;
    // the lower tier casts a soft shadow just under its skirt onto the tier behind it
    for (t = TIERS.length - 1; t >= 0; t--) {
      if (t + 1 < TIERS.length) {
        ctx.save(); tierPath(ctx, w, h, t + 1); ctx.clip();
        tierPath(ctx, w, h, t, 0, 0.022 * h); ctx.fillStyle = 'rgba(12,36,26,0.42)'; ctx.fill();
        tierPath(ctx, w, h, t, 0, 0.05 * h); ctx.fillStyle = 'rgba(12,36,26,0.2)'; ctx.fill();
        ctx.restore();
      }
      tierFill(ctx, w, h, t);
      ctx.save(); tierPath(ctx, w, h, t); ctx.clip();
      snowPath(ctx, w, h, t, 0.012 * h); ctx.fillStyle = SNOW_SHADE; ctx.fill();   // blue-grey underside of the cap
      snowPath(ctx, w, h, t, 0); ctx.fillStyle = SNOW; ctx.fill();
      ctx.restore();
    }
    // snow on the outer branch tips of the lower tiers
    for (t = 0; t < 4; t++) {
      T = TIERS[t];
      [-1, 1].forEach(function (sd) {
        var x = cx + sd * T[2] * w, y = -(T[0] + 0.012) * h, r = 0.018 * w;
        ctx.beginPath(); ctx.arc(x, y + 0.006 * h, r, 0, Math.PI * 2); ctx.fillStyle = SNOW_SHADE; ctx.fill();
        ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fillStyle = SNOW; ctx.fill();
      });
    }
    // the tub: wooden body with two hoops, a snow-capped rim (0.3 w wide, 0.1 h high)
    gr = ctx.createLinearGradient(cx - 0.15 * w, 0, cx + 0.15 * w, 0);
    gr.addColorStop(0, WOOD_HI); gr.addColorStop(0.45, WOOD); gr.addColorStop(1, WOOD_DARK);
    ctx.beginPath(); ctx.moveTo(cx - 0.15 * w, -0.1 * h); ctx.lineTo(cx + 0.15 * w, -0.1 * h);
    ctx.lineTo(cx + 0.13 * w, 0); ctx.lineTo(cx - 0.13 * w, 0); ctx.closePath();
    ctx.fillStyle = gr; ctx.fill();
    ctx.fillStyle = WOOD_DARK;
    ctx.fillRect(cx - 0.145 * w, -0.075 * h, 0.29 * w, 0.012 * h);
    ctx.fillRect(cx - 0.135 * w, -0.035 * h, 0.27 * w, 0.01 * h);
    ctx.beginPath(); ctx.ellipse(cx, -0.1 * h, 0.15 * w, 0.02 * h, 0, 0, Math.PI * 2); ctx.fillStyle = WOOD_HI; ctx.fill();
    ctx.beginPath(); ctx.ellipse(cx, -0.105 * h, 0.14 * w, 0.016 * h, 0, 0, Math.PI * 2); ctx.fillStyle = SNOW_SHADE; ctx.fill();
    ctx.beginPath(); ctx.ellipse(cx, -0.108 * h, 0.14 * w, 0.013 * h, 0, 0, Math.PI * 2); ctx.fillStyle = SNOW; ctx.fill();
    // garlands, then baubles
    GARLANDS.forEach(function (g) { garland(ctx, w, h, g); });
    for (j = 0; j < BAUBLES.length; j++) {
      var b = BAUBLES[j];
      bauble(ctx, cx + b[0] * w, -b[1] * h, 0.02 * w, b[2] ? GOLD : RED);
    }
    // the star
    ctx.fillStyle = GOLD;
    starPath(ctx, cx, -STAR_C * h, STAR_R * h, 0.42 * STAR_R * h);
    ctx.fill();
    ctx.lineJoin = 'round'; ctx.strokeStyle = '#C8861A'; ctx.lineWidth = 0.008 * h; ctx.stroke();
    starPath(ctx, cx, -STAR_C * h, STAR_R * h, 0.42 * STAR_R * h, 0.45);
    ctx.fillStyle = 'rgba(255,246,190,0.8)'; ctx.fill();
    ctx.restore();
  }

  /** Bulb spots [x, y, r, colour]: 27 bulbs on the green, spread out by a seeded rejection sampler. */
  function lights(w, h, o) {
    var rnd = art.glass.mulberry32((o && o.seed) || 0), out = [], tries = 0, minD = 0.11 * h, N = 27;
    var fx, fh, t, T, px, py, i, far, cx = w / 2;
    while (out.length < N && tries < 40000) {
      tries++;
      if (tries % 2000 === 0) minD *= 0.92;
      fx = rnd() - 0.5; fh = 0.16 + 0.62 * rnd();
      t = frontTier(fx, fh);
      if (t < 0) continue;
      T = TIERS[t];
      if (fh < T[0] + 0.03 || fh > T[1] - SNOW_DEPTH * (T[1] - T[0]) - 0.005) continue;   // green only, below the snow
      px = cx + fx * w; py = -fh * h; far = true;
      for (i = 0; i < out.length && far; i++) {
        if (Math.hypot(out[i][0] - px, out[i][1] - py) < minD) far = false;
      }
      if (far) out.push([px, py, 0.014 * w, BULB_COLORS[out.length % BULB_COLORS.length]]);
    }
    return out;
  }

  art.wprops.tree = { aspect: 0.62, variants: 1, paint: paint, lights: lights };
})(typeof globalThis !== 'undefined' ? globalThis : this);
