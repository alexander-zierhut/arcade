// src/art/winter/tier9-gluehweinkessel.js: the winter T9 painter, the enamel Glühweinkessel (docs/amendments/winter.md),
// registered as CM.art.winter[9]. Browser file (Canvas 2D only, Safari 15 safe). paint(ctx, h, opts) receives a ctx
// already in AUTHORING coordinates (R-units, base at y = +0.45, the kettle rises toward negative y);
// h = {glass: CM.art.glass, garnish: CM.art.garnish, kit: CM.art.wkit}; opts.icon = icon mode (no steam).
// The kettle is opaque: no glass.paint, the body is kit.ceramic and the opening, rim and decoration are drawn here.
(function (root) {
  'use strict';
  var CM = root.CM = root.CM || {};
  var art = CM.art = CM.art || {};
  art.winter = art.winter || {};

  var TAU = Math.PI * 2;
  var KEY = '#0F7A4F', GOLD = '#FFD23F', GOLD_EDGE = '#D9A400', GOLD_SHEEN = '#FFF0A0';
  var MOUTH_Y = -1.05, MOUTH_RX = 0.84;                 // the mouth (body rim)
  var OPEN_RX = 0.78;                                   // the opening: a little narrower than the mouth
  var SURF_Y = -1.08, SURF_RX = 0.7;                    // the wine surface: slightly higher and smaller
  var BAND_Y0 = -0.35, BAND_Y1 = -0.2, BELLY_RX = 0.95; // the gold belly band
  var LADLE = [[0.3, -1.0], [0.5, -1.38], [0.72, -1.85], [0.92, -2.25]];

  /** Right side of the kettle (the left mirrors it): bottom 0.72 at +0.45, belly 0.95 at -0.25, mouth 0.84 at -1.05. */
  function bodyProfile(g) {
    return g.profile(0.72, 0.45, [['Q', 0.95, 0.15, 0.95, -0.25], ['Q', 0.95, -0.7, MOUTH_RX, MOUTH_Y]]);
  }

  /** A ring handle hanging from a small gold lug on side s (+1 right, -1 left). Drawn behind the body. */
  function ring(c, s) {
    var cx = s * 1.05, cy = -0.75, r = 0.2;
    c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
    c.beginPath(); c.rect(s > 0 ? 0.8 : -1.12, -1.0, 0.32, 0.12);
    c.fillStyle = GOLD; c.fill(); c.lineWidth = 0.02; c.strokeStyle = GOLD_EDGE; c.stroke();
    c.beginPath(); c.arc(cx, cy, r, 0, TAU); c.lineWidth = 0.085; c.strokeStyle = GOLD_EDGE; c.stroke();
    c.lineWidth = 0.065; c.strokeStyle = GOLD; c.stroke();
    c.beginPath(); c.arc(cx, cy, r, Math.PI * 1.1, Math.PI * 1.5); c.lineWidth = 0.018; c.strokeStyle = GOLD_SHEEN; c.stroke();
    c.restore();
  }

  /** The gold belly band: the strip between two front half-ellipses (BAND_Y0 and BAND_Y1), with folds and a sheen. */
  function bellyBand(c, g) {
    var K = g.K_RIM, r0 = BELLY_RX, r1 = BELLY_RX, gr;
    function band(p) {
      p.moveTo(-r0, BAND_Y0); p.ellipse(0, BAND_Y0, r0, K * r0, 0, Math.PI, 0, true);
      p.lineTo(r1, BAND_Y1); p.ellipse(0, BAND_Y1, r1, K * r1, 0, 0, Math.PI, false); p.closePath();
    }
    c.save();
    c.beginPath(); band(c); c.fillStyle = GOLD; c.fill();
    c.save(); c.clip();
    gr = c.createLinearGradient(-r0, 0, r0, 0);                 // wraps round the belly
    gr.addColorStop(0, 'rgba(170,110,0,0.45)'); gr.addColorStop(0.25, 'rgba(255,255,255,0.12)');
    gr.addColorStop(0.55, 'rgba(255,255,255,0)'); gr.addColorStop(1, 'rgba(170,110,0,0.5)');
    c.fillStyle = gr; c.fillRect(-1.2, -1, 2.4, 1.6);
    c.restore();
    c.beginPath(); band(c); c.lineWidth = 0.018; c.strokeStyle = GOLD_EDGE; c.lineJoin = 'round'; c.stroke();
    c.translate(0, 0.035);
    c.beginPath(); c.ellipse(0, BAND_Y0, r0, K * r0, 0, Math.PI * 0.62, Math.PI * 0.9);   // sheen on the band's upper edge
    c.strokeStyle = GOLD_SHEEN; c.lineWidth = 0.02; c.lineCap = 'round'; c.stroke();
    c.restore();
  }

  /** A thin gold pinstripe on the belly, parallel to the band, running the full width. */
  function pinstripe(c, g, y0) {
    c.save(); c.lineCap = 'round';
    c.beginPath(); g.halfEllipse(c, 0, y0, 1.05, g.K_RIM * 1.05, 'front');
    c.lineWidth = 0.034; c.strokeStyle = GOLD_EDGE; c.stroke();
    c.lineWidth = 0.022; c.strokeStyle = GOLD; c.stroke();
    c.restore();
  }

  /** The gold rolled rim around the mouth: dark edge, main gold, a lit upper-left, a bright front sheen, a shadow inside. */
  function goldRim(c, g) {
    var K = g.K_RIM, rr = 0.82, ry = K * rr, gr;
    c.save(); c.lineCap = 'round';
    c.beginPath(); g.ellipsePath(c, 0, MOUTH_Y, rr - 0.045, ry - 0.02); c.lineWidth = 0.035; c.strokeStyle = 'rgba(80,45,0,0.5)'; c.stroke();
    c.beginPath(); g.ellipsePath(c, 0, MOUTH_Y, rr, ry); c.lineWidth = 0.125; c.strokeStyle = GOLD_EDGE; c.stroke();
    gr = c.createLinearGradient(-rr, 0, rr, 0);
    gr.addColorStop(0, '#FFE680'); gr.addColorStop(0.35, GOLD); gr.addColorStop(1, '#E8B020');
    c.beginPath(); g.ellipsePath(c, 0, MOUTH_Y, rr, ry); c.lineWidth = 0.1; c.strokeStyle = gr; c.stroke();
    c.beginPath(); c.ellipse(0, MOUTH_Y, rr, ry, 0, Math.PI * 1.06, Math.PI * 1.46);       // the lit upper left
    c.lineWidth = 0.03; c.strokeStyle = GOLD_SHEEN; c.stroke();
    c.beginPath(); c.ellipse(0, MOUTH_Y, rr, ry, 0, Math.PI * 0.1, Math.PI * 0.55);        // a soft sheen on the front right
    c.lineWidth = 0.022; c.strokeStyle = 'rgba(255,245,170,0.8)'; c.stroke();
    c.beginPath(); c.ellipse(0, MOUTH_Y, rr, ry, 0, Math.PI * 0.62, Math.PI * 0.95);       // a darker turn at the front left
    c.lineWidth = 0.03; c.strokeStyle = 'rgba(190,130,0,0.45)'; c.stroke();
    c.restore();
  }

  /** The silver ladle: bowl sitting in the wine (drawn inside the opening), handle out of it (drawn after the rim). */
  function ladleBowl(c) {
    var gr = c.createLinearGradient(0.15, -1.1, 0.45, -0.9);
    gr.addColorStop(0, '#FFFFFF'); gr.addColorStop(0.45, '#D8DEE6'); gr.addColorStop(1, '#7C8894');
    c.beginPath(); c.ellipse(0.2, -0.98, 0.13, 0.09, 0, 0, TAU); c.fillStyle = gr; c.fill();
    c.lineWidth = 0.02; c.strokeStyle = '#5E6A76'; c.stroke();
  }
  function ladleHandle(c, g) {
    var band = function (p) { traceStrip(p, LADLE, 0.09); };
    c.save(); c.lineJoin = 'round'; c.lineCap = 'round';
    c.beginPath(); band(c); c.fillStyle = '#D8DEE6'; c.fill();
    c.lineWidth = 0.02; c.strokeStyle = '#7C8894'; c.stroke();
    c.beginPath(); c.moveTo(LADLE[0][0] - 0.02, LADLE[0][1]);
    for (var i = 1; i < LADLE.length; i++) c.lineTo(LADLE[i][0] - 0.02, LADLE[i][1] + 0.02);
    c.lineWidth = 0.025; c.strokeStyle = 'rgba(255,255,255,0.9)'; c.stroke();
    c.beginPath(); c.arc(0.94, -2.32, 0.06, Math.PI * 0.9, Math.PI * 2.2);    // the small hook at the end
    c.lineWidth = 0.03; c.strokeStyle = '#7C8894'; c.stroke();
    c.restore();
  }
  /** Closed strip of width w along the polyline pts (a plain polyline version of kit.traceBand). */
  function traceStrip(p, pts, w) {
    var n = pts.length - 1, i, a, b, dx, dy, len, L = [], R = [];
    for (i = 0; i <= n; i++) {
      a = pts[Math.max(0, i - 1)]; b = pts[Math.min(n, i + 1)];
      dx = b[0] - a[0]; dy = b[1] - a[1]; len = Math.sqrt(dx * dx + dy * dy) || 1;
      L.push([pts[i][0] - dy / len * w / 2, pts[i][1] + dx / len * w / 2]);
      R.push([pts[i][0] + dy / len * w / 2, pts[i][1] - dx / len * w / 2]);
    }
    p.moveTo(L[0][0], L[0][1]);
    for (i = 1; i <= n; i++) p.lineTo(L[i][0], L[i][1]);
    for (i = n; i >= 0; i--) p.lineTo(R[i][0], R[i][1]);
    p.closePath();
  }

  /** A small red bow (two loops, two tails, a knot) tied round the holly's stem at (x, y). */
  function bow(c, x, y, s) {
    var RED = '#D7263D', DARK = '#8E1428';
    c.save(); c.translate(x, y); c.scale(s, s); c.lineJoin = 'round';
    [-1, 1].forEach(function (d) {                                 // the tails
      c.beginPath(); c.moveTo(0, 0.02); c.quadraticCurveTo(d * 0.06, 0.14, d * 0.15, 0.22); c.lineTo(d * 0.08, 0.2);
      c.lineTo(d * 0.03, 0.26); c.quadraticCurveTo(d * 0.01, 0.12, 0, 0.02); c.closePath();
      c.fillStyle = RED; c.fill(); c.lineWidth = 0.02; c.strokeStyle = DARK; c.stroke();
    });
    [-1, 1].forEach(function (d) {                                 // the loops
      c.beginPath(); c.moveTo(0, 0);
      c.bezierCurveTo(d * 0.1, -0.2, d * 0.3, -0.16, d * 0.28, 0.0);
      c.bezierCurveTo(d * 0.28, 0.14, d * 0.1, 0.12, 0, 0); c.closePath();
      c.fillStyle = RED; c.fill(); c.lineWidth = 0.02; c.strokeStyle = DARK; c.stroke();
      c.beginPath(); c.moveTo(d * 0.07, -0.02); c.quadraticCurveTo(d * 0.17, -0.09, d * 0.24, -0.04);
      c.lineWidth = 0.02; c.strokeStyle = 'rgba(255,190,200,0.8)'; c.stroke();
    });
    c.beginPath(); c.ellipse(0, 0, 0.07, 0.06, 0, 0, TAU); c.fillStyle = '#E8384F'; c.fill();
    c.lineWidth = 0.02; c.strokeStyle = DARK; c.stroke();
    c.restore();
  }

  function paint(ctx, h, opts) {
    var g = h.glass, gar = h.garnish, kit = h.kit, icon = !!(opts && opts.icon), K = g.K_RIM;
    var P = bodyProfile(g);
    var trace = function (c) { g.traceBody(c, P); };
    var surfRY = K * SURF_RX, mouthRY = K * OPEN_RX, gr, i;

    // 1. the ring handles, behind the body (the body covers where they hang)
    ring(ctx, 1); ring(ctx, -1);

    // 2. the body: glazed enamel
    kit.ceramic(ctx, trace, KEY, 0.95);

    // 3. decoration on the body
    g.withClip(ctx, trace, function () {
      bellyBand(ctx, g);
      [[-0.64, -0.5], [-0.32, -0.4], [0, -0.36], [0.32, -0.4], [0.64, -0.5]].forEach(function (p, k) {   // along the belly's curve
        kit.snowflake(ctx, p[0], p[1], 0.14, 0.9, 10 + 14 * k);
      });
      pinstripe(ctx, g, -0.03);
      var pts = [], pr = [], y;
      for (i = 0; i <= 14; i++) {
        y = -0.9 + 1.2 * i / 14;
        pts.push([-(g.halfWidthAt(P, y) - 0.2), y]);
        pr.push([g.halfWidthAt(P, y) - 0.1, y + 0.1]);
      }
      g.streak(ctx, pts, 0.14, 0.6);                              // the glossy enamel streak on the left
      g.streak(ctx, pr, 0.05, 0.22);                              // a thin reflection on the right
      gr = ctx.createRadialGradient(-0.5, -0.45, 0.02, -0.5, -0.45, 0.5);   // a soft glow of light on the shoulder
      gr.addColorStop(0, 'rgba(255,255,255,0.3)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = gr; ctx.fillRect(-1.2, -1.2, 1.4, 1.4);
    });

    // 4. the opening: dark inner wall, then the wine surface with what floats on it
    ctx.beginPath(); g.ellipsePath(ctx, 0, MOUTH_Y, OPEN_RX, mouthRY);
    ctx.fillStyle = '#082A1C'; ctx.fill();
    ctx.save();
    ctx.beginPath(); g.ellipsePath(ctx, 0, SURF_Y, SURF_RX, surfRY); ctx.clip();
    gr = ctx.createLinearGradient(0, SURF_Y - surfRY, 0, SURF_Y + surfRY);
    gr.addColorStop(0, '#E0314F'); gr.addColorStop(0.6, '#C2183A'); gr.addColorStop(1, '#8E1030');
    ctx.beginPath(); g.ellipsePath(ctx, 0, SURF_Y, SURF_RX, surfRY); ctx.fillStyle = gr; ctx.fill();
    gar.citrusWheel(ctx, 0.5, -1.2, 0.22, 25, gar.PAL.orange, 8, { squash: 0.5 });    // behind the ladle
    gar.citrusWheel(ctx, -0.4, -1.16, 0.31, -10, gar.PAL.orange, 8, { squash: 0.5 });
    gar.citrusWheel(ctx, 0.0, -0.93, 0.25, 15, gar.PAL.orange, 8, { squash: 0.5 });
    kit.starAnise(ctx, -0.04, -1.27, 0.19, 15, { squash: 0.45 });
    kit.cinnamon(ctx, 0.3, -0.84, 0.64, -1.0, 0.09);
    ladleBowl(ctx);
    ctx.beginPath(); ctx.ellipse(-0.25, SURF_Y - 0.1 * surfRY, 0.18, 0.03, 0, 0, TAU);
    ctx.fillStyle = 'rgba(255,255,255,0.25)'; ctx.fill();
    ctx.restore();

    // 5. the gold rim around the mouth
    goldRim(ctx, g);

    // 6. the ladle handle comes out of the wine; the holly sits on the front of the rim
    ladleHandle(ctx, g);
    kit.holly(ctx, -0.45, -0.76, 0.42, -25);
    bow(ctx, -0.4, -0.73, 0.55);
    if (!icon) kit.steam(ctx, -0.32, -1.32, 0.8, { n: 3, w: 0.62, alpha: 0.5 });

    // 7. a soft dark line at the base so the kettle stands on the table
    ctx.save(); ctx.lineCap = 'round';
    ctx.beginPath(); g.halfEllipse(ctx, 0, 0.45, 0.74, K * 0.74, 'front');
    ctx.strokeStyle = 'rgba(10,40,25,0.4)'; ctx.lineWidth = 0.06; ctx.stroke();
    ctx.restore();
    return null;
  }

  art.winter[9] = {
    key: KEY,
    accent: GOLD,
    name: 'Glühweinkessel',
    top: 2.95,                                   // sprite bounds above the anchor (the ladle tip at -2.3, plus 0.45, plus air)
    paint: paint,
    particles: [{ shape: 'wedge', color: '#FF9F1C' }, { shape: 'wedge', color: GOLD },
      { shape: 'circle', color: '#C2183A' }, { shape: 'leaf', color: '#1F7A3D' }],
    // Live sparkles, ANCHOR coordinates (authoring y - 0.45): on the gold rim (upper left), on the belly band (lower right).
    sparkles: [[-0.6, -1.72], [0.66, -0.43]]
  };
  if (typeof module === 'object' && module && module.exports) module.exports = art.winter[9];
})(typeof globalThis !== 'undefined' ? globalThis : this);
