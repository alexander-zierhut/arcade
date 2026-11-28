// src/art/winter/kit.js: shared helpers of the winter painters (docs/amendments/winter.md), next to the glass
// recipe (src/art/glass.js) and the garnish helpers (src/art/garnish.js). Browser file (Canvas 2D only, Safari 15
// safe). Sets CM.art.wkit. Sizes are R-units in AUTHORING coordinates (base at y = +0.45, the body rises toward
// negative y); angles are DEGREES; every helper saves and restores the ctx state it changes.
(function (root) {
  'use strict';
  var CM = root.CM = root.CM || {};
  var art = CM.art = CM.art || {};
  var glass = art.glass, shade = glass.shade, rad = glass.rad;
  var TAU = Math.PI * 2;
  var PAL = {
    cream: '#FFF8EC', creamShade: '#E6D3B8', creamLine: 'rgba(190,160,120,0.55)',
    cinnamon: '#9A5B2E', cinnamonDark: '#6E3B18', cinnamonLight: '#C98A52',
    anise: '#7A4A22', aniseDark: '#4E2C12', aniseSeed: '#C58A4E',
    holly: { dark: '#1F7A3D', light: '#35A257', vein: '#8FD99A' }, berry: '#D7263D'
  };

  function begin(ctx, x, y, rot, o) {
    ctx.save(); ctx.translate(x, y); if (rot) ctx.rotate(rad(rot));
    if (o && o.alpha !== undefined) ctx.globalAlpha *= o.alpha;
    if (o && o.squash) ctx.scale(1, o.squash);
  }
  function cubic(q, t) {
    var u = 1 - t, a = u * u * u, b = 3 * u * u * t, c = 3 * u * t * t, d = t * t * t;
    return [a * q[0] + b * q[2] + c * q[4] + d * q[6], a * q[1] + b * q[3] + c * q[5] + d * q[7]];
  }
  /** Closed subpath (no beginPath) of a band of width w along the points pts [[x, y], ...]. */
  function traceBand(c, pts, w) {
    var n = pts.length - 1, i, a, b, dx, dy, len, L = [], R = [];
    for (i = 0; i <= n; i++) {
      a = pts[Math.max(0, i - 1)]; b = pts[Math.min(n, i + 1)];
      dx = b[0] - a[0]; dy = b[1] - a[1]; len = Math.sqrt(dx * dx + dy * dy) || 1;
      L.push([pts[i][0] - dy / len * w / 2, pts[i][1] + dx / len * w / 2]);
      R.push([pts[i][0] + dy / len * w / 2, pts[i][1] - dx / len * w / 2]);
    }
    c.moveTo(L[0][0], L[0][1]);
    for (i = 1; i <= n; i++) c.lineTo(L[i][0], L[i][1]);
    for (i = n; i >= 0; i--) c.lineTo(R[i][0], R[i][1]);
    c.closePath();
  }

  /**
   * The handle of a mug on its right side: a D-shaped loop from (o.x, o.top) out to o.x + o.out and back to
   * (o.x, o.bottom), tube width o.w (default 0.13). Call it in the painter's `back` step (before the body), so
   * the body covers where it joins the wall. Glass by default (tint, white edge, outline, a highlight on the
   * outer curve); o.color = '#rrggbb' makes it a glazed ceramic handle in that colour instead.
   * o = {x, top, bottom, out: 0.45, w: 0.13, color}. Keep o.x + o.out + o.w / 2 <= 1.40 (the sprite is 1.45 wide).
   */
  function handle(ctx, o) {
    var x = o.x, t = o.top, b = o.bottom, out = o.out === undefined ? 0.45 : o.out, w = o.w || 0.13, i, pts = [], hi = [];
    var q = [x - 0.06, t, x + out * 1.25, t - 0.1 * (b - t), x + out * 1.25, b + 0.02 * (b - t), x - 0.06, b];
    for (i = 0; i <= 28; i++) pts.push(cubic(q, i / 28));
    for (i = 5; i <= 20; i++) { var p = cubic(q, i / 28); hi.push([p[0] + w * 0.16, p[1] - w * 0.1]); }
    function band(c) { traceBand(c, pts, w); }
    ctx.save(); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    if (o.color) {
      ctx.beginPath(); band(ctx); ctx.fillStyle = o.color; ctx.fill();
      ctx.lineWidth = 0.035; ctx.strokeStyle = shade(o.color, -0.45, 0.9); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(hi[0][0], hi[0][1]);
      for (i = 1; i < hi.length; i++) ctx.lineTo(hi[i][0], hi[i][1]);
      ctx.strokeStyle = 'rgba(255,255,255,0.45)'; ctx.lineWidth = w * 0.22; ctx.stroke();
    } else {
      glass.fillBody(ctx, band, 1.4);
      ctx.beginPath(); band(ctx); ctx.fillStyle = 'rgba(235,248,255,0.22)'; ctx.fill();
      glass.edge(ctx, band, 0.045);
      glass.streak(ctx, hi, w * 0.28, 0.7);
    }
    ctx.restore();
  }

  /**
   * Steam: o.n (default 3) soft S-shaped wisps rising h from around (x, y), spread over width o.w (default 0.5).
   * White, alpha o.alpha (default 0.5), fading out toward the top. Painters skip it in icon mode (opts.icon).
   */
  function steam(ctx, x, y, h, o) {
    o = o || {};
    var n = o.n || 3, w = o.w === undefined ? 0.5 : o.w, a = o.alpha === undefined ? 0.5 : o.alpha, i, j, pts, gr, t, sx, hh, ph;
    ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    for (i = 0; i < n; i++) {
      sx = x + (n === 1 ? 0 : (i / (n - 1) - 0.5) * w); hh = h * (i % 2 ? 0.78 : 1); ph = i * 2.1;
      pts = [];
      for (j = 0; j <= 16; j++) { t = j / 16; pts.push([sx + 0.07 * Math.sin(t * Math.PI * 2.2 + ph) * (0.4 + t), y - hh * t]); }
      gr = ctx.createLinearGradient(0, y, 0, y - hh);
      gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(0.25, 'rgba(255,255,255,' + a + ')');
      gr.addColorStop(0.7, 'rgba(255,255,255,' + a * 0.6 + ')'); gr.addColorStop(1, 'rgba(255,255,255,0)');
      [[0.11, 0.35], [0.05, 1]].forEach(function (pass) {
        ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
        for (j = 1; j < pts.length; j++) ctx.lineTo(pts[j][0], pts[j][1]);
        ctx.globalAlpha = pass[1]; ctx.strokeStyle = gr; ctx.lineWidth = pass[0]; ctx.stroke();
      });
    }
    ctx.restore();
  }

  /**
   * Cinnamon stick from its low end (x0, y0) to its top (x1, y1), width w (default 0.12): a rolled bark quill,
   * lit along the upper edge, with the rolled spiral showing at the top end.
   */
  function cinnamon(ctx, x0, y0, x1, y1, w) {
    var len = Math.sqrt((x1 - x0) * (x1 - x0) + (y1 - y0) * (y1 - y0)), h = (w || 0.12) / 2, gr;
    ctx.save(); ctx.translate(x0, y0); ctx.rotate(Math.atan2(y1 - y0, x1 - x0)); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    gr = ctx.createLinearGradient(0, -h, 0, h);
    gr.addColorStop(0, PAL.cinnamonLight); gr.addColorStop(0.45, PAL.cinnamon); gr.addColorStop(1, PAL.cinnamonDark);
    ctx.beginPath(); ctx.rect(0, -h, len, 2 * h); ctx.fillStyle = gr; ctx.fill();
    ctx.lineWidth = h * 0.28; ctx.strokeStyle = shade(PAL.cinnamonDark, -0.25, 0.85); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(len * 0.06, h * 0.15); ctx.lineTo(len * 0.94, h * 0.15);       // the seam of the quill
    ctx.lineWidth = h * 0.2; ctx.strokeStyle = 'rgba(78,44,18,0.55)'; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(len, 0, h * 0.55, h, 0, 0, TAU); ctx.fillStyle = PAL.cinnamonDark; ctx.fill();
    ctx.lineWidth = h * 0.26; ctx.strokeStyle = PAL.cinnamonLight; ctx.stroke();
    ctx.beginPath(); ctx.arc(len, 0, h * 0.42, 0.3, 4.4); ctx.lineWidth = h * 0.2; ctx.stroke();  // the rolled spiral
    ctx.restore();
  }

  /**
   * Star anise of radius r at (x, y): 8 boat-shaped pods around a hub, a shiny seed in each. rot degrees.
   * o (optional): {squash: y-scale when it floats flat on a liquid surface (e.g. 0.5), alpha}.
   */
  function starAnise(ctx, x, y, r, rot, o) {
    var i, a;
    begin(ctx, x, y, rot, o); ctx.lineJoin = 'round';
    for (i = 0; i < 8; i++) {
      ctx.save(); ctx.rotate(TAU * i / 8);
      ctx.beginPath(); ctx.moveTo(r * 0.12, 0);
      ctx.quadraticCurveTo(r * 0.5, -r * 0.3, r, 0); ctx.quadraticCurveTo(r * 0.5, r * 0.3, r * 0.12, 0);
      ctx.fillStyle = i % 2 ? PAL.anise : shade(PAL.anise, 0.12); ctx.fill();
      ctx.lineWidth = r * 0.06; ctx.strokeStyle = PAL.aniseDark; ctx.stroke();
      ctx.beginPath(); ctx.ellipse(r * 0.52, 0, r * 0.2, r * 0.085, 0, 0, TAU); ctx.fillStyle = PAL.aniseSeed; ctx.fill();
      ctx.beginPath(); ctx.ellipse(r * 0.47, -r * 0.03, r * 0.07, r * 0.03, 0, 0, TAU); ctx.fillStyle = 'rgba(255,240,210,0.8)'; ctx.fill();
      ctx.restore();
    }
    a = r * 0.16; ctx.beginPath(); ctx.arc(0, 0, a, 0, TAU); ctx.fillStyle = PAL.aniseDark; ctx.fill();
    ctx.restore();
  }

  /**
   * Whipped cream: a soft swirled mound sitting on (cx, y) (the rim height), half-width rx, height h above y,
   * overflowing 0.4 * K_RIM * rx below y in front (it hides the front rim). Three stacked tiers with a curled
   * tip, lit from the upper left. o (optional): {color, shade, tip: false to leave the curl out}.
   * Returns the tip point [x, y] (for a cherry, cocoa dust or a star on top).
   */
  function cream(ctx, cx, y, rx, h, o) {
    o = o || {};
    var col = o.color || PAL.cream, sh = o.shade || PAL.creamShade, K = glass.K_RIM, i, t, gr;
    var tiers = [[1, 0, 0.5], [0.72, 0.36, 0.42], [0.42, 0.66, 0.36]];   // [width, height fraction of the base, thickness]
    ctx.save(); ctx.translate(cx, y); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    function tierPath(tw, ty, th) {
      var w = rx * tw, top = -h * (ty + th), bot = -h * ty + K * w * 0.4;
      ctx.beginPath(); ctx.moveTo(-w, -h * ty);
      ctx.bezierCurveTo(-w * 1.05, top + (bot - top) * 0.2, -w * 0.55, top, 0, top);
      ctx.bezierCurveTo(w * 0.55, top, w * 1.05, top + (bot - top) * 0.2, w, -h * ty);
      ctx.bezierCurveTo(w * 0.9, bot, -w * 0.9, bot, -w, -h * ty); ctx.closePath();
    }
    for (i = 0; i < tiers.length; i++) {
      t = tiers[i]; tierPath(t[0], t[1], t[2]);
      gr = ctx.createLinearGradient(-rx * t[0], -h, rx * t[0], 0);
      gr.addColorStop(0, '#FFFFFF'); gr.addColorStop(0.45, col); gr.addColorStop(1, sh);
      ctx.fillStyle = gr; ctx.fill();
      ctx.lineWidth = 0.022; ctx.strokeStyle = PAL.creamLine; ctx.stroke();
      ctx.beginPath();                                                  // one swirl groove per tier
      ctx.moveTo(-rx * t[0] * 0.55, -h * (t[1] + t[2] * 0.35));
      ctx.quadraticCurveTo(0, -h * (t[1] + t[2] * 0.05), rx * t[0] * 0.7, -h * (t[1] + t[2] * 0.5));
      ctx.lineWidth = 0.02; ctx.strokeStyle = PAL.creamLine; ctx.stroke();
    }
    var tip = [rx * 0.1, -h * 1.02];
    if (o.tip !== false) {                                              // the curled tip
      ctx.beginPath(); ctx.moveTo(-rx * 0.2, -h * 0.9);
      ctx.quadraticCurveTo(-rx * 0.1, -h * 1.12, tip[0], tip[1]);
      ctx.quadraticCurveTo(rx * 0.22, -h * 0.96, rx * 0.2, -h * 0.88); ctx.closePath();
      ctx.fillStyle = col; ctx.fill(); ctx.lineWidth = 0.02; ctx.strokeStyle = PAL.creamLine; ctx.stroke();
    }
    ctx.restore();
    return [cx + tip[0], y + tip[1]];
  }

  /** Marshmallow: a soft cylinder lying at (x, y), size s, rot degrees, in col (default white). */
  function marshmallow(ctx, x, y, s, rot, col) {
    var c = col || '#FFFFFF', w = s, h = s * 0.7, r = h * 0.38;
    begin(ctx, x, y, rot); ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(-w / 2 + r, -h / 2); ctx.lineTo(w / 2 - r, -h / 2); ctx.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + r);
    ctx.lineTo(w / 2, h / 2 - r); ctx.quadraticCurveTo(w / 2, h / 2, w / 2 - r, h / 2); ctx.lineTo(-w / 2 + r, h / 2);
    ctx.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - r); ctx.lineTo(-w / 2, -h / 2 + r);
    ctx.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + r, -h / 2); ctx.closePath();
    var gr = ctx.createLinearGradient(0, -h / 2, 0, h / 2);
    gr.addColorStop(0, shade(c, 0.5)); gr.addColorStop(0.55, c); gr.addColorStop(1, shade(c, -0.14));
    ctx.fillStyle = gr; ctx.fill();
    ctx.lineWidth = s * 0.07; ctx.strokeStyle = shade(c, -0.3, 0.7); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(-w * 0.18, -h * 0.2, w * 0.16, h * 0.1, 0, 0, TAU); ctx.fillStyle = 'rgba(255,255,255,0.75)'; ctx.fill();
    ctx.restore();
  }

  /** Holly: two spiky leaves of length len fanning from (x, y) plus three red berries. rot degrees (0 = up). */
  function holly(ctx, x, y, len, rot) {
    begin(ctx, x, y, rot); ctx.lineJoin = 'round';
    [-38, 38].forEach(function (a, k) {
      ctx.save(); ctx.rotate(rad(a));
      var w = len * 0.24, i, n = 4;
      ctx.beginPath(); ctx.moveTo(0, 0);
      for (i = 1; i <= n; i++) { ctx.quadraticCurveTo(-w * 0.45, -len * (i - 0.5) / n, -w * (i === n ? 0 : 1), -len * i / n); }
      for (i = n - 1; i >= 0; i--) { ctx.quadraticCurveTo(w * 0.45, -len * (i + 0.5) / n, i ? w : 0, -len * i / n); }
      ctx.closePath(); ctx.fillStyle = k ? PAL.holly.light : PAL.holly.dark; ctx.fill();
      ctx.lineWidth = len * 0.035; ctx.strokeStyle = shade(PAL.holly.dark, -0.35); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, -len * 0.06); ctx.lineTo(0, -len * 0.9);
      ctx.lineWidth = len * 0.03; ctx.strokeStyle = PAL.holly.vein; ctx.stroke();
      ctx.restore();
    });
    [[-0.11, 0.02], [0.11, 0.02], [0, -0.13]].forEach(function (b) {
      var bx = b[0] * len, by = b[1] * len, r = len * 0.12;
      ctx.beginPath(); ctx.arc(bx, by, r, 0, TAU); ctx.fillStyle = PAL.berry; ctx.fill();
      ctx.lineWidth = r * 0.22; ctx.strokeStyle = shade(PAL.berry, -0.4); ctx.stroke();
      ctx.beginPath(); ctx.arc(bx - r * 0.35, by - r * 0.35, r * 0.28, 0, TAU); ctx.fillStyle = 'rgba(255,255,255,0.85)'; ctx.fill();
    });
    ctx.restore();
  }

  /** A six-armed snowflake of radius r at (x, y), white lines at alpha a (default 0.8): an etched print on a mug. */
  function snowflake(ctx, x, y, r, a, rot) {
    var i, j;
    begin(ctx, x, y, rot); ctx.lineCap = 'round'; ctx.lineWidth = Math.max(0.012, r * 0.13);
    ctx.strokeStyle = 'rgba(255,255,255,' + (a === undefined ? 0.8 : a) + ')';
    for (i = 0; i < 6; i++) {
      ctx.save(); ctx.rotate(TAU * i / 6);
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -r);
      for (j = 0; j < 2; j++) {
        var d = r * (0.45 + 0.28 * j), b = r * (0.3 - 0.1 * j);
        ctx.moveTo(0, -d); ctx.lineTo(-b, -d - b * 0.7); ctx.moveTo(0, -d); ctx.lineTo(b, -d - b * 0.7);
      }
      ctx.stroke(); ctx.restore();
    }
    ctx.restore();
  }

  /**
   * Glazed ceramic (an opaque mug): fills the subpath trace(ctx) with colour col, barrel shading (lit left, shaded
   * right), a soft vertical gloss streak on the left and a dark outline. halfW = the body's half-width (0.95).
   * Use it instead of the glass recipe's body for mugs you cannot see through; draw the drink's surface, the rim
   * and the decoration yourself afterwards (clip to the trace for decoration that wraps the mug).
   */
  function ceramic(ctx, trace, col, halfW) {
    var w = halfW || 0.95, gr;
    ctx.save(); ctx.lineJoin = 'round';
    ctx.beginPath(); trace(ctx);
    gr = ctx.createRadialGradient(-0.35 * w, -0.6, 0.05, -0.35 * w, -0.6, 1.7 * w);
    gr.addColorStop(0, shade(col, 0.28)); gr.addColorStop(0.5, col); gr.addColorStop(1, shade(col, -0.3));
    ctx.fillStyle = gr; ctx.fill();
    ctx.save(); ctx.clip();
    gr = ctx.createLinearGradient(-w, 0, w, 0);
    gr.addColorStop(0, 'rgba(255,255,255,0.12)'); gr.addColorStop(0.2, 'rgba(255,255,255,0)');
    gr.addColorStop(0.62, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,0.3)');
    ctx.fillStyle = gr; ctx.fillRect(-2, -5, 4, 7);
    ctx.restore();
    ctx.beginPath(); trace(ctx); ctx.lineWidth = 0.045; ctx.strokeStyle = shade(col, -0.5, 0.9); ctx.stroke();
    ctx.restore();
  }


  // ---------------------------------------------------------------- the Christmas-market mug ----
  /**
   * A point on a mug's wall. The wall is a cylinder seen a little from above, so a ring around it at height y0 shows
   * as the front half of an ellipse: u in [-1, 1] runs round the front from the left edge to the right edge
   * (0 = the middle), v is the height above the ring in R-units. hw = the mug's half-width there.
   */
  function wrapPoint(hw, y0, u, v) {
    var a = u * Math.PI / 2;
    return [hw * Math.sin(a), y0 + 0.45 * hw * Math.cos(a) - v];
  }
  /** Fills the polygon pts [[u, v], ...] wrapped onto the wall (long edges are subdivided so they follow the curve). */
  function wrapFill(ctx, hwAt, y0, pts, col) {
    var i, j, a, b, n, t, p, first = true;
    ctx.beginPath();
    for (i = 0; i < pts.length; i++) {
      a = pts[i]; b = pts[(i + 1) % pts.length]; n = Math.max(1, Math.ceil(Math.abs(b[0] - a[0]) / 0.04));
      for (j = 0; j < n; j++) {
        t = j / n; p = wrapPoint(hwAt(y0), y0, a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t);
        if (first) { ctx.moveTo(p[0], p[1]); first = false; } else ctx.lineTo(p[0], p[1]);
      }
    }
    ctx.closePath(); ctx.fillStyle = col; ctx.fill();
  }
  /**
   * The print every Christmas-market mug carries: the outline of the market, wrapped round the mug's front. A
   * silhouette in one colour (default white) standing on the ring at height y0 and up to h high: huts with gable
   * roofs, firs, the big tree with a star, a church spire, a snow line under them and a few stars above.
   * info = what kit.mug passes to its `print` step (info.hw(y)). o (optional): {stars: false, ground: false,
   * windows: a colour for three small lit windows (e.g. '#FFD23F')}.
   */
  function marketPrint(ctx, info, y0, h, col, o) {
    var c = col || '#FFFFFF', hw = info.hw, i;
    function F(pts) { wrapFill(ctx, hw, y0, pts.map(function (p) { return [p[0], p[1] * h]; }), c); }
    function hut(u, w, hh) { F([[u - w, 0], [u - w, hh * 0.55], [u - w * 1.25, hh * 0.55], [u, hh], [u + w * 1.25, hh * 0.55], [u + w, hh * 0.55], [u + w, 0]]); }
    function fir(u, w, hh) { F([[u - w, 0.04], [u - w * 0.45, hh * 0.4], [u - w * 0.75, hh * 0.4], [u - w * 0.25, hh * 0.72], [u - w * 0.5, hh * 0.72], [u, hh], [u + w * 0.5, hh * 0.72], [u + w * 0.25, hh * 0.72], [u + w * 0.75, hh * 0.4], [u + w * 0.45, hh * 0.4], [u + w, 0.04]]); }
    ctx.save();
    if (!(o && o.ground === false)) F([[-0.97, -0.09], [-0.97, 0.03], [0.97, 0.03], [0.97, -0.09]]);
    hut(-0.74, 0.11, 0.5); fir(-0.5, 0.08, 0.62); hut(-0.27, 0.12, 0.56);
    fir(0.0, 0.11, 0.95);                                                              // the big tree
    F([[0.2, 0], [0.2, 0.5], [0.24, 0.5], [0.24, 0.72], [0.275, 1.0], [0.31, 0.72], [0.31, 0.5], [0.4, 0.62], [0.5, 0.5], [0.5, 0]]);   // church: spire and nave
    fir(0.62, 0.07, 0.55); hut(0.8, 0.1, 0.46);
    if (!(o && o.stars === false)) {
      [[-0.62, 0.92, 0.035], [-0.36, 1.12, 0.028], [-0.14, 1.0, 0.022], [0.14, 1.14, 0.03], [0.47, 0.95, 0.024], [0.72, 1.06, 0.032]].forEach(function (st) {
        var p = wrapPoint(hw(y0), y0, st[0], st[1] * h);
        ctx.beginPath(); ctx.arc(p[0], p[1], st[2] * Math.max(0.6, h / 0.5), 0, TAU); ctx.fillStyle = c; ctx.fill();
      });
      var top = wrapPoint(hw(y0), y0, 0, 1.04 * h);                                    // the star on the big tree
      glass.sparkle(ctx, top[0], top[1], 0.075 * Math.max(0.7, h / 0.5), 1);
    }
    if (o && o.windows) {                                                              // lit windows in the huts, in colour o.windows
      ctx.fillStyle = o.windows;
      for (i = 0; i < 3; i++) {
        var q = wrapPoint(hw(y0), y0, [-0.74, -0.27, 0.8][i], 0.2 * h), ws = 0.11 * h;
        ctx.fillRect(q[0] - ws / 2, q[1] - ws / 2, ws, ws);
      }
    }
    ctx.restore();
  }
  /** Calls fn(x, y, squeeze) at n places along a ring round the mug at height y0 (squeeze < 1 toward the edges). */
  function printRow(info, y0, n, fn, span) {
    var s = span === undefined ? 0.78 : span, i, u, p;
    for (i = 0; i < n; i++) {
      u = n === 1 ? 0 : -s + 2 * s * i / (n - 1); p = wrapPoint(info.hw(y0), y0, u, 0);
      fn(p[0], p[1], Math.cos(u * Math.PI / 2), i);
    }
  }
  /**
   * The glazed mug recipe, the ceramic counterpart of glass.paint (a Christmas-market mug is not see-through):
   *   1. the handle (spec.handle = {top, bottom, out, w, color}; default colour the glaze),
   *   2. the body: spec.profile (glass.profile, right side from the bottom up to the rim) in spec.glaze, shaded,
   *   3. spec.print(ctx, info): the decoration, clipped to the body (kit.marketPrint, kit.printRow, kit.snowflake),
   *   4. gloss: a soft streak on the left, a faint one on the right,
   *   5. the opening: the inside wall (spec.inside, default cream) and the drink's surface spec.drink =
   *      {color, light, level: how far below the rim, default 0.1}; spec.surface(ctx, info) draws what floats on it
   *      (clipped to the opening), spec.inside2(ctx, info) what stands in the mug and sticks out (sticks, sprigs),
   *   6. the lip: the rim ellipse in spec.lip (default a light tone of the glaze), the front half over what stands in,
   *   7. spec.front(ctx, info): garnish on the rim, cream, steam,
   *   8. a dark line where the mug stands.
   * info = {P, rnd, rimY, rimRx, drinkY, openRx, openRy, hw(y), traceBody}. Returns info.
   */
  function mug(ctx, spec, opts) {
    var P = spec.profile, K = glass.K_RIM, col = spec.glaze, rx = P.rimRx, ry = K * rx, d = spec.drink || {}, gr;
    var trB = function (c) { glass.traceBody(c, P); };
    var info = { P: P, rnd: glass.rngFor(spec.tier || 0), opts: opts || {}, rimY: P.rimY, rimRx: rx, openRx: rx - 0.07, openRy: K * (rx - 0.07),
      drinkY: P.rimY + (d.level === undefined ? 0.1 : d.level), hw: function (y) { return glass.halfWidthAt(P, y); }, traceBody: trB };
    if (spec.handle) handle(ctx, { x: spec.handle.x === undefined ? info.hw((spec.handle.top + spec.handle.bottom) / 2) - 0.02 : spec.handle.x,
      top: spec.handle.top, bottom: spec.handle.bottom, out: spec.handle.out, w: spec.handle.w || 0.15, color: spec.handle.color || col });
    if (spec.back) spec.back(ctx, info);
    ceramic(ctx, trB, col, Math.max(rx, 0.9));
    if (spec.print) glass.withClip(ctx, trB, function () { spec.print(ctx, info); });
    glass.withClip(ctx, trB, function () {                                                     // 4. gloss
      var pts = [], i, y;
      for (i = 0; i <= 10; i++) { y = P.y0 + (P.rimY - P.y0) * (0.14 + 0.66 * i / 10); pts.push([-(info.hw(y) - 0.2), y]); }
      glass.streak(ctx, pts, 0.12, 0.42);
      pts = []; for (i = 0; i <= 8; i++) { y = P.y0 + (P.rimY - P.y0) * (0.3 + 0.4 * i / 8); pts.push([info.hw(y) - 0.13, y]); }
      glass.streak(ctx, pts, 0.05, 0.22);
    });
    ctx.save();                                                                               // 5. the opening
    ctx.beginPath(); glass.ellipsePath(ctx, 0, P.rimY, info.openRx, info.openRy);
    gr = ctx.createLinearGradient(0, P.rimY - info.openRy, 0, P.rimY + info.openRy);
    gr.addColorStop(0, shade(spec.inside || '#FFF6E6', -0.22)); gr.addColorStop(1, spec.inside || '#FFF6E6');
    ctx.fillStyle = gr; ctx.fill(); ctx.clip();
    if (d.color) {
      ctx.beginPath(); glass.ellipsePath(ctx, 0, info.drinkY, info.openRx - 0.02, info.openRy);
      gr = ctx.createLinearGradient(0, info.drinkY - info.openRy, 0, info.drinkY + info.openRy);
      gr.addColorStop(0, d.light || shade(d.color, 0.25)); gr.addColorStop(1, d.color);
      ctx.fillStyle = gr; ctx.fill();
      ctx.beginPath(); ctx.ellipse(-0.3 * rx, info.drinkY - 0.25 * info.openRy, 0.2 * rx, 0.07 * rx, -0.1, 0, TAU);
      ctx.fillStyle = 'rgba(255,255,255,0.3)'; ctx.fill();
      if (spec.surface) spec.surface(ctx, info);
    }
    ctx.restore();
    if (spec.inside2) spec.inside2(ctx, info);
    var lip = spec.lip || shade(col, 0.45);                                                   // 6. the lip
    ctx.save(); ctx.lineCap = 'round';
    ctx.beginPath(); glass.halfEllipse(ctx, 0, P.rimY, rx - 0.03, K * (rx - 0.03), 'back');
    ctx.strokeStyle = shade(lip, -0.18); ctx.lineWidth = 0.07; ctx.stroke();
    ctx.beginPath(); glass.halfEllipse(ctx, 0, P.rimY, rx - 0.03, K * (rx - 0.03), 'front');
    ctx.strokeStyle = shade(col, -0.5, 0.8); ctx.lineWidth = 0.115; ctx.stroke();
    ctx.strokeStyle = lip; ctx.lineWidth = 0.075; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(0, P.rimY, rx - 0.03, K * (rx - 0.03), 0, Math.PI * 0.62, Math.PI * 0.86);
    ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 0.03; ctx.stroke();
    ctx.restore();
    if (spec.front) spec.front(ctx, info);
    ctx.save(); ctx.lineCap = 'round';                                                        // 8. where it stands
    ctx.beginPath(); glass.halfEllipse(ctx, 0, P.y0, P.x0, glass.K_BASE * P.x0, 'front');
    ctx.strokeStyle = shade(col, -0.6, 0.55); ctx.lineWidth = 0.04; ctx.stroke();
    ctx.restore();
    return info;
  }

  art.wkit = {
    PAL: PAL, traceBand: traceBand, handle: handle, steam: steam, cinnamon: cinnamon, starAnise: starAnise,
    cream: cream, marshmallow: marshmallow, holly: holly,
    snowflake: snowflake, ceramic: ceramic, mug: mug, marketPrint: marketPrint, printRow: printRow, wrapPoint: wrapPoint, wrapFill: wrapFill
  };
  if (typeof module === 'object' && module && module.exports) module.exports = art.wkit;
})(typeof globalThis !== 'undefined' ? globalThis : this);
