// src/art/winter/prop-skyline.js: the old town behind the Christmas market, one long night silhouette (winter.md section 5).
// Box: x 0..w, y -h..0, standing on y = 0. Twelve houses fill x 0..0.5 w and 0.6..1 w edge to edge: gabled, stepped-gable
// and flat-roofed ones of 0.3 to 0.6 h, the first and last two plain 0.4 h gables so copies join seamlessly. The church
// stands between them at x 0.5..0.6 w: nave to y -0.42 h, roof to -0.56 h, tower to -0.8 h and a pointed spire whose tip
// is at -0.96 h with a tiny cross. Walls #1C2A52 / #243561 (a few #2D4174), a snow band #B9CCE6 on every roof, warm
// windows #FFD98A / #FFB347 or unlit #16224A, four chimneys with thin pale smoke, and a warm haze at the bottom edge.
// Randomness only from mulberry32(o.seed); everything is clipped to the box.
(function (root) {
  'use strict';
  var CM = root.CM = root.CM || {};
  var art = CM.art = CM.art || {};
  art.wprops = art.wprops || {};

  var WALL_A = '#1C2A52', WALL_B = '#243561', WALL_C = '#2D4174', SNOW = '#B9CCE6';
  var DARK = '#16224A', LIT = '#FFD98A', LIT2 = '#FFB347';
  var CHIMNEY = [2, 5, 8, 10];   // houses that get a chimney and a wisp of smoke
  var EXT = 0.6;                 // px: each body reaches this far into the next house, so no seam shows

  /** n random widths in 0.06..0.10 of the segment, scaled so they add up to exactly `total`. */
  function widths(r, n, total) {
    var raw = [], s = 0, i, out = [];
    for (i = 0; i < n; i++) { raw.push(0.06 + 0.04 * r()); s += raw[i]; }
    for (i = 0; i < n; i++) out.push(raw[i] * total / s);
    return out;
  }

  /** The twelve houses: x0/x1 in fractions of w, H in px, roof kind, wall colour, chimney flag. */
  function layout(r, h) {
    var groups = [[0, widths(r, 6, 0.5)], [0.6, widths(r, 6, 0.4)]], hs = [], i, last;
    groups.forEach(function (g) {
      var x = g[0];
      g[1].forEach(function (wd) { hs.push({ x0: x, x1: x + wd }); x += wd; });
    });
    hs[5].x1 = 0.5; hs[6].x0 = 0.6; hs[11].x1 = 1;
    last = hs.length - 1;
    for (i = 0; i <= last; i++) {
      var end = i === 0 || i === last, q = r(), kind, chim = CHIMNEY.indexOf(i) >= 0;
      if (end) kind = 'gable';
      else if (chim) kind = q < 0.5 ? 'flat' : 'gable';
      else kind = q < 0.55 ? 'gable' : (q < 0.8 ? 'stepped' : 'flat');
      hs[i].H = (end ? 0.4 : 0.3 + 0.3 * r()) * h;
      hs[i].kind = kind;
      hs[i].chimney = chim;
      hs[i].wall = i === 0 ? WALL_A : (i === last ? WALL_B : (r() < 0.2 ? WALL_C : (i % 2 ? WALL_B : WALL_A)));
    }
    return hs;
  }

  /** Top edge of a roof from the left eave to the right eave (px). rise = height of the slope. */
  function profile(kind, x0, x1, H, rise) {
    var wd = x1 - x0, yE = -(H - rise), xm = x0 + wd / 2, s, dx, L, pts, i;
    if (kind === 'flat') return [[x0, -H], [x1, -H]];
    if (kind === 'gable') return [[x0, yE], [xm, -H], [x1, yE]];
    s = rise / 3; dx = wd / 6;                       // stepped gable: three steps per side
    L = [[x0, yE], [x0, yE - s], [x0 + dx, yE - s], [x0 + dx, yE - 2 * s], [x0 + 2 * dx, yE - 2 * s],
      [x0 + 2 * dx, -H], [xm, -H]];
    pts = L.slice();
    for (i = L.length - 2; i >= 0; i--) pts.push([x1 - (L[i][0] - x0), L[i][1]]);
    return pts;
  }

  /** Height (px, negative = up) of the profile above the x position. */
  function yAt(pts, x) {
    var i, a, b;
    for (i = 0; i < pts.length - 1; i++) {
      a = pts[i]; b = pts[i + 1];
      if (x >= Math.min(a[0], b[0]) && x <= Math.max(a[0], b[0])) {
        if (b[0] === a[0]) return Math.min(a[1], b[1]);
        return a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0]);
      }
    }
    return pts[pts.length - 1][1];
  }

  function fillPoly(ctx, pts, col) {
    ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
    for (var i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
    ctx.closePath(); ctx.fillStyle = col; ctx.fill();
  }

  /** The snow band: a stroke along the roof's top edge, half of it above the roof. */
  function snow(ctx, pts, h) {
    var i;
    ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
    for (i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
    ctx.strokeStyle = SNOW; ctx.lineWidth = 0.02 * h; ctx.lineJoin = 'round'; ctx.lineCap = 'butt'; ctx.stroke();
  }

  /** Warm windows in neat rows: 1 or 2 columns, 2 or 3 rows, a third of them unlit. */
  function windows(ctx, r, x0, x1, yE, w, h) {
    var wd = x1 - x0, cols = wd >= 0.07 * w ? 2 : 1, bodyH = -yE, rows = bodyH >= 0.26 * h ? 3 : 2;
    var cell = wd / cols, rowH = bodyH / rows, ww = 0.42 * cell, wh = Math.min(ww * 1.4, rowH * 0.6);
    var rr, c, cx, cy, q;
    for (rr = 0; rr < rows; rr++) {
      for (c = 0; c < cols; c++) {
        cx = x0 + cell * (c + 0.5); cy = yE + rowH * (rr + 0.5);
        q = r();
        ctx.fillStyle = q < 0.33 ? DARK : (r() < 0.25 ? LIT2 : LIT);
        ctx.fillRect(cx - ww / 2, cy - wh / 2, ww, wh);
      }
    }
  }

  function drawHouse(ctx, r, hh, w, h, smokes) {
    var x0 = hh.x0 * w, x1 = hh.x1 * w, wd = x1 - x0, H = hh.H;
    var rise = Math.min(0.5 * wd, 0.45 * H), pts = profile(hh.kind, x0, x1, H, rise), last = pts[pts.length - 1];
    var cx, top, cw, ct;
    fillPoly(ctx, pts.concat([[x1 + EXT, last[1]], [x1 + EXT, 0], [x0, 0]]), hh.wall);
    snow(ctx, pts, h);
    windows(ctx, r, x0, x1, last[1], w, h);
    if (hh.chimney) {
      cx = x0 + 0.68 * wd; cw = 0.014 * w; top = yAt(pts, cx); ct = top - 0.13 * h;
      ctx.fillStyle = art.glass.shade(hh.wall, -0.25);
      ctx.fillRect(cx - cw / 2, ct, cw, top + 0.02 * h - ct);
      ctx.fillStyle = SNOW;
      ctx.fillRect(cx - cw / 2 - 0.002 * w, ct - 0.012 * h, cw + 0.004 * w, 0.012 * h);
      smokes.push([cx, ct - 0.014 * h]);
    }
  }

  function drawChurch(ctx, w, h) {
    var cx = 0.55 * w, nx0 = 0.5 * w, nx1 = 0.6 * w, EXTC = 0.6;
    var nave = profile('gable', nx0, nx1, 0.56 * h, 0.14 * h), last = nave[nave.length - 1];
    fillPoly(ctx, nave.concat([[nx1 + EXTC, last[1]], [nx1 + EXTC, 0], [nx0, 0]]), WALL_C);
    snow(ctx, nave, h);
    fillPoly(ctx, [[0.535 * w, 0], [0.535 * w, -0.8 * h], [0.565 * w, -0.8 * h], [0.565 * w, 0]], WALL_B);   // tower
    fillPoly(ctx, [[0.535 * w, -0.8 * h], [cx, -0.96 * h], [0.565 * w, -0.8 * h]], WALL_B);                 // spire
    ctx.beginPath(); ctx.moveTo(0.535 * w, -0.8 * h); ctx.lineTo(cx, -0.96 * h); ctx.lineTo(0.565 * w, -0.8 * h);
    ctx.strokeStyle = SNOW; ctx.lineWidth = 0.022 * h; ctx.lineJoin = 'round'; ctx.stroke();
    ctx.fillStyle = LIT;
    ctx.beginPath(); ctx.arc(cx, -0.66 * h, 0.02 * h, 0, Math.PI * 2); ctx.fill();   // round window in the tower
    ctx.fillRect(cx - 0.008 * w, -0.36 * h, 0.016 * w, 0.22 * h);                  // tall lit nave window
    ctx.beginPath(); ctx.arc(cx, -0.36 * h, 0.008 * w, Math.PI, 0); ctx.fill();     // its arched top
    ctx.fillRect(cx - 0.002 * h, -0.985 * h, 0.004 * h, 0.025 * h);                // tiny cross on the spire
    ctx.fillRect(cx - 0.008 * h, -0.974 * h, 0.016 * h, 0.004 * h);
  }

  /** A thin pale wisp from a chimney top, drifting up and to the right (alpha 0.25). */
  function smoke(ctx, x, y, h) {
    ctx.strokeStyle = 'rgba(210,225,245,0.25)'; ctx.lineCap = 'round'; ctx.lineWidth = 0.012 * h;
    ctx.beginPath(); ctx.moveTo(x, y);
    ctx.bezierCurveTo(x + 0.02 * h, y - 0.04 * h, x + 0.03 * h, y - 0.07 * h, x + 0.06 * h, y - 0.12 * h);
    ctx.stroke();
  }

  function paint(ctx, w, h, o) {
    var r = art.glass.mulberry32(o && o.seed != null ? o.seed : 7), hs = layout(r, h), smokes = [], i, g;
    ctx.save();
    ctx.beginPath(); ctx.rect(0, -h, w, h); ctx.clip();
    for (i = 0; i < hs.length; i++) drawHouse(ctx, r, hs[i], w, h, smokes);
    drawChurch(ctx, w, h);
    for (i = 0; i < smokes.length; i++) smoke(ctx, smokes[i][0], smokes[i][1], h);
    g = ctx.createLinearGradient(0, 0, 0, -0.25 * h);      // the market's glow along the bottom edge
    g.addColorStop(0, 'rgba(255,200,120,0.25)'); g.addColorStop(1, 'rgba(255,200,120,0)');
    ctx.fillStyle = g; ctx.fillRect(0, -0.25 * h, w, 0.25 * h);
    ctx.restore();
  }

  art.wprops.skyline = { aspect: 4.0, variants: 1, paint: paint };
})(typeof globalThis !== 'undefined' ? globalThis : this);
