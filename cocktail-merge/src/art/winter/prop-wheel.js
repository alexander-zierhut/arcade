// src/art/winter/prop-wheel.js: the market's Ferris wheel, seen from the front and far away (docs/amendments/winter.md,
// section 5), registered as CM.art.wprops.wheel. Browser file (Canvas 2D only). Box: x 0..w, y -h..0, the wheel stands on
// the ground line y = 0. Hub at (w/2, -0.52 h); the outer ring has radius 0.44 h (top at -0.96 h, so the wheel never
// touches the ground), a thinner ring at 0.36 h, 12 spokes. An A-frame of steel legs runs from the hub to the feet at
// 0.22 w and 0.78 w, with a cross brace and snow caps. Twelve gondolas hang level from the ring at the spoke ends,
// coloured red, gold and green in turn. The hub is a gold disc with a white star. lights() gives 24 bulbs round the
// outer ring (between the gondolas) and 3 bulbs on each of six spokes (every second one).
(function (root) {
  'use strict';
  var CM = root.CM = root.CM || {};
  var art = CM.art = CM.art || {};
  art.wprops = art.wprops || {};
  var TAU = Math.PI * 2;
  var STEEL = '#3B4A6B', STEEL_LIGHT = '#5B6E96', SNOW = '#FFFFFF', SNOW_SHADE = '#C9DCEC';
  var GONDOLA_COLS = ['#C2183A', '#FFD23F', '#1F7A3D'];
  var WINDOW = '#FFE9B0', GOLD = '#FFD23F', STAR = '#FFFFFF';
  var BULB_COLS = ['#FFE9B0', '#FFD23F'], SPOKE_BULB = '#8FD0FF';
  var HUB_Y = -0.52, RING_R = 0.44, INNER_R = 0.36, FEET_X = [0.22, 0.78];
  var N_SPOKES = 12, N_BULBS = 24;

  // Position of the point at angle a (0 = straight up, clockwise) and distance r (fraction of h) from the hub.
  function at(w, h, a, r) {
    return [0.5 * w + r * h * Math.sin(a), HUB_Y * h - r * h * Math.cos(a)];
  }

  // The A-frame: two dark steel legs with a lighter edge, a cross brace and a snow cap on each foot.
  function frame(ctx, w, h) {
    var hub = [0.5 * w, HUB_Y * h], i, f, legX, t, bx0, bx1, by;
    ctx.save();
    ctx.lineCap = 'butt';
    for (i = 0; i < 2; i++) {
      f = FEET_X[i] * w;
      ctx.strokeStyle = STEEL; ctx.lineWidth = 0.02 * h;
      ctx.beginPath(); ctx.moveTo(hub[0], hub[1]); ctx.lineTo(f, 0); ctx.stroke();
      ctx.strokeStyle = STEEL_LIGHT; ctx.lineWidth = 0.004 * h;
      ctx.beginPath(); ctx.moveTo(hub[0] - 0.004 * h, hub[1]); ctx.lineTo(f - 0.003 * h, 0); ctx.stroke();
    }
    // cross brace between the legs, a quarter of the way down
    by = -0.25 * h;
    t = (by - hub[1]) / (0 - hub[1]);
    bx0 = hub[0] + (FEET_X[0] * w - hub[0]) * t;
    bx1 = hub[0] + (FEET_X[1] * w - hub[0]) * t;
    ctx.strokeStyle = STEEL; ctx.lineWidth = 0.008 * h;
    ctx.beginPath(); ctx.moveTo(bx0, by); ctx.lineTo(bx1, by); ctx.stroke();
    ctx.restore();
    // snow caps on the feet (kept above the ground line)
    for (i = 0; i < 2; i++) {
      legX = FEET_X[i] * w;
      ctx.beginPath(); ctx.ellipse(legX, -0.008 * h, 0.022 * w, 0.007 * h, 0, 0, TAU);
      ctx.fillStyle = SNOW; ctx.fill();
      ctx.beginPath(); ctx.ellipse(legX, -0.004 * h, 0.022 * w, 0.004 * h, 0, 0, TAU);
      ctx.fillStyle = SNOW_SHADE; ctx.fill();
    }
  }

  // Both rings, the twelve spokes and the thin highlight along the outer ring.
  function wheelRing(ctx, w, h) {
    var cx = 0.5 * w, cy = HUB_Y * h, i, p;
    ctx.save();
    ctx.strokeStyle = STEEL; ctx.lineWidth = 0.014 * h;
    ctx.beginPath(); ctx.arc(cx, cy, RING_R * h, 0, TAU); ctx.stroke();
    ctx.strokeStyle = STEEL_LIGHT; ctx.lineWidth = 0.004 * h;
    ctx.beginPath(); ctx.arc(cx, cy, RING_R * h, 0, TAU); ctx.stroke();
    ctx.strokeStyle = STEEL; ctx.lineWidth = 0.008 * h;
    ctx.beginPath(); ctx.arc(cx, cy, INNER_R * h, 0, TAU); ctx.stroke();
    ctx.strokeStyle = STEEL; ctx.lineWidth = 0.006 * h;
    for (i = 0; i < N_SPOKES; i++) {
      p = at(w, h, i * TAU / N_SPOKES, RING_R);
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(p[0], p[1]); ctx.stroke();
    }
    ctx.restore();
  }

  // A small roof, a rounded box with a warm window, hanging level from the pivot (px, py).
  function gondola(ctx, h, px, py, col) {
    var bw = 0.07 * h, top = py + 0.022 * h, bh = 0.05 * h, r = 0.008 * h, x0 = px - bw / 2;
    ctx.save();
    ctx.strokeStyle = STEEL_LIGHT; ctx.lineWidth = 0.003 * h;
    ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px, top); ctx.stroke();
    ctx.fillStyle = art.glass.shade(col, -0.3);
    ctx.beginPath(); ctx.moveTo(px - 0.042 * h, top); ctx.lineTo(px, py + 0.006 * h); ctx.lineTo(px + 0.042 * h, top);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.moveTo(x0, top); ctx.lineTo(x0 + bw, top); ctx.lineTo(x0 + bw, top + bh - r);
    ctx.arcTo(x0 + bw, top + bh, x0 + bw - r, top + bh, r);
    ctx.lineTo(x0 + r, top + bh);
    ctx.arcTo(x0, top + bh, x0, top + bh - r, r);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = WINDOW;
    ctx.fillRect(px - 0.013 * h, top + 0.012 * h, 0.026 * h, 0.014 * h);
    ctx.restore();
  }

  // The hub: a gold disc with a white four-point star.
  function hub(ctx, w, h) {
    var cx = 0.5 * w, cy = HUB_Y * h, R = 0.045 * h, r = 0.016 * h, i, a, rad;
    ctx.beginPath(); ctx.arc(cx, cy, R, 0, TAU); ctx.fillStyle = GOLD; ctx.fill();
    ctx.beginPath(); ctx.arc(cx, cy, R, 0, TAU); ctx.strokeStyle = '#C8861A'; ctx.lineWidth = 0.004 * h; ctx.stroke();
    ctx.beginPath();
    for (i = 0; i < 8; i++) {
      a = -Math.PI / 2 + i * Math.PI / 4; rad = (i % 2 ? 0.32 : 1) * r;
      if (i) ctx.lineTo(cx + rad * Math.cos(a), cy + rad * Math.sin(a)); else ctx.moveTo(cx + rad * Math.cos(a), cy + rad * Math.sin(a));
    }
    ctx.closePath(); ctx.fillStyle = STAR; ctx.fill();
  }

  function paint(ctx, w, h, o) {
    var i, p;
    frame(ctx, w, h);
    wheelRing(ctx, w, h);
    for (i = 0; i < N_SPOKES; i++) {
      p = at(w, h, i * TAU / N_SPOKES, RING_R);
      gondola(ctx, h, p[0], p[1], GONDOLA_COLS[i % GONDOLA_COLS.length]);
    }
    hub(ctx, w, h);
  }

  // Bulbs: 24 round the outer ring, halfway between the gondolas; three on each of six spokes (every second one).
  function lights(w, h) {
    var out = [], i, p, k, rr;
    for (i = 0; i < N_BULBS; i++) {
      p = at(w, h, (i + 0.5) * TAU / N_BULBS, RING_R);
      out.push([p[0], p[1], 0.011 * h, BULB_COLS[i % BULB_COLS.length]]);
    }
    for (i = 0; i < N_SPOKES; i += 2) {
      for (k = 1; k <= 3; k++) {
        rr = RING_R * k / 4;
        p = at(w, h, i * TAU / N_SPOKES, rr);
        out.push([p[0], p[1], 0.006 * h, SPOKE_BULB]);
      }
    }
    return out;
  }

  art.wprops.wheel = { aspect: 1.0, variants: 1, paint: paint, lights: lights };
})(typeof globalThis !== 'undefined' ? globalThis : this);
