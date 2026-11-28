// src/art/winter/table.js: the winter look's table and roof (docs/amendments/winter.md, section 6), the counterparts
// of paintTable / paintRoof / paintRoofLights in src/art/scenery.js with the same signatures, registered on
// CM.art.winterScene (scene.js adds the background and the snow). Browser file (Canvas 2D only, Safari 15 safe);
// everything draws in canvas CSS px. The table is the same table in darker spruce wood, its top a sheet of ice over
// packed snow (a mid ice blue, so the white rims of the glasses read on it), snow lying on the frame; the roof is the
// market hut's eaves: a plank fascia under a snow blanket with icicles, a fir garland and coloured bulbs.
(function (root) {
  'use strict';
  var CM = root.CM = root.CM || {};
  var art = CM.art = CM.art || {};
  var W = art.winterScene = art.winterScene || {};
  var TAU = Math.PI * 2;
  var C = {
    wood: '#8F6038', woodHi: '#B98554', bevel: '#5E3B20', apronTop: '#6B4226', apronBot: '#43270F', leg: '#35200D',
    iceFar: '#C3D9EC', iceNear: '#D9E8F4', snow: '#FFFFFF', snowShade: '#C9DCEC', fascia: '#6B4226', fasciaDark: '#4E2F18',
    fasciaLight: '#8A5A34', beam: '#3F2613', fir: '#1F5F3F', firLight: '#2F7D4F', firDark: '#184A32', bow: '#C2183A'
  };
  var BULBS = ['#FFE08A', '#FF6B6B', '#FFE08A', '#8FD0FF', '#FFE08A', '#7CE0A0'];

  function rng(seed) { return art.glass.mulberry32(seed); }
  function rr(r, a, b) { return a + (b - a) * r(); }
  function P(lay, x, y) { var p = CM.projection.project(lay, x, y); return [p.X, p.Y]; }
  function poly(ctx, pts) { ctx.moveTo(pts[0][0], pts[0][1]); for (var i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]); ctx.closePath(); }
  function quad(lay, x0, y0, x1, y1) { return [P(lay, x0, y0), P(lay, x1, y0), P(lay, x1, y1), P(lay, x0, y1)]; }
  function lerp(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; }
  function k(lay) { return lay.uiK || lay.kX / 3.4; }
  function devScale(ctx) {                   // shadowBlur ignores the transform: CSS px -> device px
    try { var m = ctx.getTransform && ctx.getTransform(); return m ? Math.sqrt(m.a * m.a + m.b * m.b) || 1 : 1; } catch (e) { return 1; }
  }
  function dangerY(rules) { return (rules && rules.DANGER_Y) || (CM.config && CM.config.TABLE && CM.config.TABLE.DANGER_Y) || 130; }
  /** Draws fn() in the table plane at sim (x, y): units are table units, foreshortened by c(y) (3.2). */
  function onTable(ctx, lay, x, y, fn) {
    var pr = CM.projection, p = pr.project(lay, x, y), h = lay.kX * pr.scaleAt(y);
    ctx.save(); ctx.translate(p.X, p.Y); ctx.scale(h, h * pr.ratioAt(lay, y)); fn(); ctx.restore();
  }

  // ---------------------------------------------------------------- small shapes on the ice ----
  /** A fir twig of length r: a stem with needles to both sides. */
  function twig(ctx, r, rot) {
    ctx.save(); ctx.rotate(rot); ctx.lineCap = 'round';
    ctx.strokeStyle = '#5B3A1A'; ctx.lineWidth = r * 0.07; ctx.beginPath(); ctx.moveTo(-r, 0); ctx.lineTo(r, 0); ctx.stroke();
    ctx.strokeStyle = C.firLight; ctx.lineWidth = r * 0.09;
    for (var i = -4; i <= 4; i++) {
      var x = i * r * 0.2, l = r * (0.42 - 0.035 * Math.abs(i));
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + l * 0.5, -l); ctx.moveTo(x, 0); ctx.lineTo(x + l * 0.5, l); ctx.stroke();
    }
    ctx.restore();
  }
  /** A pine cone of length r, scales as three rows of arcs. */
  function cone(ctx, r, rot) {
    ctx.save(); ctx.rotate(rot);
    ctx.beginPath(); ctx.ellipse(0, 0, r, r * 0.6, 0, 0, TAU); ctx.fillStyle = '#8A5A34'; ctx.fill();
    ctx.strokeStyle = '#5E3B20'; ctx.lineWidth = r * 0.09;
    for (var i = -2; i <= 2; i++) { ctx.beginPath(); ctx.arc(i * r * 0.36, 0, r * 0.42, -1.1, 1.1); ctx.stroke(); }
    ctx.restore();
  }
  /** Three holly berries. */
  function berries(ctx, r) {
    [[-0.5, 0.1], [0.45, 0.2], [0, -0.45]].forEach(function (b) {
      ctx.beginPath(); ctx.arc(b[0] * r, b[1] * r, r * 0.42, 0, TAU); ctx.fillStyle = '#D7263D'; ctx.fill();
      ctx.beginPath(); ctx.arc(b[0] * r - r * 0.13, b[1] * r - r * 0.13, r * 0.13, 0, TAU); ctx.fillStyle = 'rgba(255,255,255,0.8)'; ctx.fill();
    });
  }
  /** A six-armed frost star of radius r, white lines. */
  function frost(ctx, r, rot) {
    ctx.save(); ctx.rotate(rot); ctx.lineCap = 'round'; ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = r * 0.12; ctx.beginPath();
    for (var i = 0; i < 6; i++) {
      var a = i * TAU / 6, c = Math.cos(a), s = Math.sin(a);
      ctx.moveTo(0, 0); ctx.lineTo(c * r, s * r);
      ctx.moveTo(c * r * 0.55, s * r * 0.55); ctx.lineTo(Math.cos(a + 0.5) * r * 0.82, Math.sin(a + 0.5) * r * 0.82);
      ctx.moveTo(c * r * 0.55, s * r * 0.55); ctx.lineTo(Math.cos(a - 0.5) * r * 0.82, Math.sin(a - 0.5) * r * 0.82);
    }
    ctx.stroke(); ctx.restore();
  }
  /** A soft snow mound along the segment a -> b (canvas px), up to `h` px high, lumpy and seeded. */
  function snowBank(ctx, a, b, h, r, sag) {
    var n = 14, i, t, pts = [], dx = b[0] - a[0], dy = b[1] - a[1], gr;
    for (i = 0; i <= n; i++) {
      t = i / n;
      pts.push([a[0] + dx * t, a[1] + dy * t - h * Math.sin(Math.PI * t) * (0.6 + 0.4 * r()) - (i && i < n ? h * 0.25 : 0)]);
    }
    ctx.beginPath(); ctx.moveTo(a[0], a[1] + (sag || 0));
    for (i = 0; i < n; i++) ctx.quadraticCurveTo(pts[i][0], pts[i][1], (pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2);
    ctx.lineTo(b[0], b[1] + (sag || 0)); ctx.closePath();
    gr = ctx.createLinearGradient(0, Math.min(a[1], b[1]) - h, 0, Math.max(a[1], b[1]) + (sag || 0));
    gr.addColorStop(0, C.snow); gr.addColorStop(0.65, C.snow); gr.addColorStop(1, C.snowShade);
    ctx.fillStyle = gr; ctx.fill();
  }

  // ---------------------------------------------------------------- table ----
  /** The cached table (frame, apron, ice surface, launch zone, snow on the frame), canvas px; uses rules.DANGER_Y. */
  function paintTable(ctx, lay, rules) {
    var DY = dangerY(rules), kx = lay.kX, r = rng(7), i, j, gr;
    var O = quad(lay, -5, -5, 105, 165), I = quad(lay, 0, 0, 100, 160);
    ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    var ax0 = O[3][0], ax1 = O[2][0], ay = O[3][1], ah = 6 * kx, lw = 0.08 * lay.S;
    ctx.fillStyle = C.leg;                                           // legs, peeking below the apron
    ctx.fillRect(ax0 + 0.03 * lay.S, ay + ah - 2, lw, 5 * kx); ctx.fillRect(ax1 - 0.03 * lay.S - lw, ay + ah - 2, lw, 5 * kx);
    gr = ctx.createLinearGradient(0, ay, 0, ay + ah);
    gr.addColorStop(0, C.apronTop); gr.addColorStop(1, C.apronBot);
    ctx.fillStyle = gr; ctx.fillRect(ax0, ay, ax1 - ax0, ah);
    ctx.strokeStyle = 'rgba(176,122,74,0.3)'; ctx.lineWidth = 1;
    for (i = 1; i <= 3; i++) {
      var gy = ay + ah * i / 4.2; ctx.beginPath(); ctx.moveTo(ax0 + rr(r, 4, 30), gy);
      ctx.bezierCurveTo((ax0 + ax1) * 0.4, gy + rr(r, -2, 2), (ax0 + ax1) * 0.6, gy + rr(r, -2, 2), ax1 - rr(r, 4, 30), gy); ctx.stroke();
    }
    ctx.fillStyle = C.woodHi; ctx.fillRect(ax0, ay, ax1 - ax0, 1);
    ctx.beginPath(); poly(ctx, O); ctx.fillStyle = C.wood; ctx.fill();   // frame top face
    ctx.strokeStyle = 'rgba(94,59,32,0.4)';                             // 6 broken grain lines per side
    [[O[0], O[1], I[0], I[1]], [O[1], O[2], I[1], I[2]], [O[2], O[3], I[2], I[3]], [O[3], O[0], I[3], I[0]]].forEach(function (sd) {
      for (j = 0; j < 6; j++) {
        var f = (j + 0.5) / 6, a = lerp(sd[0], sd[2], f), b = lerp(sd[1], sd[3], f), t0 = rr(r, 0, 0.15), t1, p0, p1;
        ctx.lineWidth = rr(r, 0.6, 1.3);
        for (; t0 < 0.95; t0 = t1 + rr(r, 0.04, 0.12)) {
          t1 = Math.min(1, t0 + rr(r, 0.2, 0.55)); p0 = lerp(a, b, t0); p1 = lerp(a, b, t1);
          ctx.beginPath(); ctx.moveTo(p0[0], p0[1]); ctx.lineTo(p1[0], p1[1]); ctx.stroke();
        }
      }
    });
    ctx.strokeStyle = 'rgba(60,35,15,0.6)'; ctx.lineWidth = 1.2;        // mitred corner seams
    for (i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(O[i][0], O[i][1]); ctx.lineTo(I[i][0], I[i][1]); ctx.stroke(); }
    ctx.save(); ctx.beginPath(); poly(ctx, O); ctx.clip();               // 1 px outer highlight
    ctx.beginPath(); poly(ctx, O); ctx.strokeStyle = C.woodHi; ctx.lineWidth = 2; ctx.stroke(); ctx.restore();

    ctx.save(); ctx.beginPath(); poly(ctx, I); ctx.clip();              // surface: ice over packed snow
    var yF = I[0][1], yN = I[2][1], x0 = I[3][0], wT = I[2][0] - x0;
    gr = ctx.createLinearGradient(0, yF, 0, yN); gr.addColorStop(0, C.iceFar); gr.addColorStop(1, C.iceNear);
    ctx.fillStyle = gr; ctx.fillRect(x0 - 2, yF - 2, wT + 4, yN - yF + 4);
    ctx.strokeStyle = 'rgba(255,255,255,0.3)';                          // 16 skate-thin drift lines
    for (i = 0; i < 16; i++) {
      var ry = 5 + i * 150 / 16 + rr(r, -2, 2), amp = rr(r, 0.6, 1.4), fq = rr(r, 0.06, 0.13), ph = rr(r, 0, TAU), p;
      ctx.lineWidth = Math.max(1, 0.5 * kx * CM.projection.scaleAt(ry)); ctx.beginPath();
      for (j = 0; j <= 20; j++) { p = P(lay, j * 5, ry + amp * Math.sin(j * 5 * fq + ph)); ctx[j ? 'lineTo' : 'moveTo'](p[0], p[1]); }
      ctx.stroke();
    }
    for (i = 0; i < 20; i++) {                                          // frozen in: frost stars, fir twigs, cones, berries (seed 7)
      var ix = rr(r, 6, 94), iy = rr(r, 8, 154), rot = rr(r, 0, TAU), sz = rr(r, 0.8, 1.3);
      ctx.globalAlpha = i < 9 ? 0.55 : 0.5;
      onTable(ctx, lay, ix, iy, function () {
        if (i < 9) frost(ctx, 2.6 * sz, rot); else if (i < 14) twig(ctx, 3.0 * sz, rot); else if (i < 17) cone(ctx, 1.9 * sz, rot); else berries(ctx, 1.1 * sz);
      });
    }
    ctx.globalAlpha = 1;
    [[0.3, 0.4], [0.68, 0.14]].forEach(function (b) {                  // two diagonal sheen bands
      ctx.save(); ctx.translate(x0 + wT * b[0], (yF + yN) / 2); ctx.rotate(0.45);
      var bw = wT * b[1], g2 = ctx.createLinearGradient(-bw / 2, 0, bw / 2, 0);
      g2.addColorStop(0, 'rgba(255,255,255,0)'); g2.addColorStop(0.5, 'rgba(255,255,255,0.2)'); g2.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = g2; ctx.fillRect(-bw / 2, -2 * (yN - yF) - wT, bw, 4 * (yN - yF) + 2 * wT); ctx.restore();
    });
    ctx.fillStyle = 'rgba(40,80,140,0.07)'; ctx.beginPath(); poly(ctx, quad(lay, 0, DY, 100, 160)); ctx.fill();   // launch zone
    ctx.save();                                                         // inner frame shadow (2 u), cast inward
    ctx.shadowColor = 'rgba(10,30,70,0.3)'; ctx.shadowBlur = 2 * kx * devScale(ctx);
    ctx.beginPath(); ctx.rect(x0 - 4 * wT, yF - 4 * wT, 9 * wT, 9 * wT); poly(ctx, I);
    ctx.fillStyle = '#000'; ctx.fill('evenodd'); ctx.restore();
    ctx.beginPath(); poly(ctx, I); ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 3; ctx.stroke();   // 1.5 px ice edge
    ctx.restore();
    ctx.save(); ctx.beginPath(); ctx.rect(-1e4, -1e4, 2e4, 2e4); poly(ctx, I); ctx.clip('evenodd');   // 2 px inner bevel
    ctx.beginPath(); poly(ctx, I); ctx.strokeStyle = C.bevel; ctx.lineWidth = 4; ctx.stroke(); ctx.restore();
    // Snow on the frame: a bank along the far rail (it never hides a glass: bodies stand inside the frame).
    var rs = rng(41), fl = lerp(O[0], I[0], 0.5), fr = lerp(O[1], I[1], 0.5);
    snowBank(ctx, fl, fr, 1.6 * kx * CM.projection.scaleAt(0), rs, 1.2 * kx * CM.projection.scaleAt(0));
    [[O[3], I[3], 1], [O[2], I[2], -1]].forEach(function (d) {            // a snow cap on each near corner of the frame
      var c = lerp(d[0], d[1], 0.5), wd = Math.abs(d[0][0] - d[1][0]) * 0.9 + 3 * kx;
      ctx.beginPath(); ctx.moveTo(c[0] - wd, c[1] + 0.4 * kx);
      ctx.bezierCurveTo(c[0] - wd, c[1] - 2.2 * kx, c[0] + wd, c[1] - 2.6 * kx, c[0] + wd, c[1] + 0.4 * kx);
      ctx.bezierCurveTo(c[0] + wd * 0.5, c[1] + 1.3 * kx, c[0] - wd * 0.5, c[1] + 1.3 * kx, c[0] - wd, c[1] + 0.4 * kx);
      gr = ctx.createLinearGradient(0, c[1] - 2.4 * kx, 0, c[1] + 1.3 * kx); gr.addColorStop(0, C.snow); gr.addColorStop(0.6, C.snow); gr.addColorStop(1, C.snowShade);
      ctx.fillStyle = gr; ctx.fill(); ctx.lineWidth = 1; ctx.strokeStyle = 'rgba(150,180,205,0.5)'; ctx.stroke();
    });
    ctx.restore();
  }

  // ---------------------------------------------------------------- roof ----
  function catenaryY(H, f) { return 0.078 * H + 0.03 * H * (1 - (Math.cosh(1.2 * (2 * f - 1)) - 1) / (Math.cosh(1.2) - 1)); }
  function bulbSpots(lay, vw) {               // 9 bulbs per stage-width span, [x, y, phase, colour]
    var S = lay.S, sx = lay.stage.x, out = [], n, i, r = rng(77);
    for (n = -Math.ceil((sx + 20) / S); sx + n * S < vw + 20; n++) {
      for (i = 0; i < 9; i++) out.push([sx + (n + (i + 0.5) / 9) * S, catenaryY(lay.H, (i + 0.5) / 9), rr(r, 0, TAU), BULBS[i % BULBS.length]]);
    }
    return out;
  }
  var GLOWS = {};
  function glowSprite(col) {
    if (GLOWS[col]) return GLOWS[col];
    var c = root.document.createElement('canvas'), x, sh = art.glass.shade; c.width = c.height = 64; x = c.getContext('2d');
    var g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, sh(col, 0, 1)); g.addColorStop(1, sh(col, 0, 0));
    x.fillStyle = g; x.fillRect(0, 0, 64, 64);
    GLOWS[col] = c; return c;
  }
  /** One bulb with its glow at (x, y): radius r px, brightness br 0..1. Used by the roof and by scene.js. */
  function bulb(ctx, x, y, r, col, br) {
    ctx.globalAlpha = 0.5 * br; ctx.drawImage(glowSprite(col), x - 5 * r, y - 5 * r, 10 * r, 10 * r);
    ctx.globalAlpha = 0.55 + 0.45 * br; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fillStyle = col; ctx.fill();
    ctx.globalAlpha = 0.8; ctx.beginPath(); ctx.arc(x - r * 0.3, y - r * 0.35, r * 0.32, 0, TAU); ctx.fillStyle = '#FFFFFF'; ctx.fill();
    ctx.globalAlpha = 1;
  }
  /** The garland's bulbs, twinkling 0.75-1.0 at 0.7 Hz; nowMs null = full. */
  function paintRoofLights(ctx, lay, vw, nowMs) {
    var u = k(lay), t = (nowMs || 0) / 1000, live = typeof nowMs === 'number';
    ctx.save();
    bulbSpots(lay, vw).forEach(function (b) {
      bulb(ctx, b[0], b[1] + 5.5 * u, 3 * u, b[3], live ? 0.7 + 0.3 * Math.sin(TAU * 0.7 * t + b[2]) : 1);
    });
    ctx.restore();
  }
  /**
   * The roof layer across the canvas width vw (plus a small overdraw): the plank fascia 0-6 % H, the beam, the snow
   * blanket hanging over its lower edge with icicles, the fir garland on the catenary with a red bow where two
   * spans meet, and the bulbs unless opts.static (then paintRoofLights draws them live every frame).
   */
  function paintRoof(ctx, lay, vw, opts) {
    var H = lay.H, S = lay.S, u = k(lay), m = Math.ceil(12 * u) + 4, r = rng(305), i, n, gr, x0 = -m, wAll = vw + 2 * m, x;
    ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    gr = ctx.createLinearGradient(0, -m, 0, 0.06 * H);
    gr.addColorStop(0, C.fasciaLight); gr.addColorStop(0.5, C.fascia); gr.addColorStop(1, C.fasciaDark);
    ctx.fillStyle = gr; ctx.fillRect(x0, -m, wAll, 0.06 * H + m);
    var pw = 22 * u; ctx.lineWidth = Math.max(1, 1.2 * u);              // planks
    for (x = x0; x < x0 + wAll; x += pw) {
      ctx.strokeStyle = 'rgba(40,22,8,0.4)'; ctx.beginPath(); ctx.moveTo(x, -m); ctx.lineTo(x, 0.058 * H); ctx.stroke();
      ctx.strokeStyle = 'rgba(200,150,100,0.18)'; ctx.beginPath(); ctx.moveTo(x + 1.5 * u, -m); ctx.lineTo(x + 1.5 * u, 0.058 * H); ctx.stroke();
      if (r() < 0.4) { ctx.fillStyle = 'rgba(40,22,8,0.3)'; ctx.beginPath(); ctx.ellipse(x + rr(r, 5, 16) * u, rr(r, 0.008, 0.04) * H, 2.2 * u, 1.3 * u, 0, 0, TAU); ctx.fill(); }
    }
    ctx.fillStyle = C.beam; ctx.fillRect(x0, 0.052 * H, wAll, 0.012 * H);
    gr = ctx.createLinearGradient(0, 0.064 * H, 0, 0.064 * H + 5 * u);
    gr.addColorStop(0, 'rgba(10,20,45,0.35)'); gr.addColorStop(1, 'rgba(10,20,45,0)');
    ctx.fillStyle = gr; ctx.fillRect(x0, 0.064 * H, wAll, 5 * u);
    var nI = Math.ceil(26 * wAll / S), iw = wAll / nI;                   // icicles, behind the snow's edge
    for (i = 0; i < nI; i++) {
      if (r() < 0.35) continue;
      var ix = x0 + (i + rr(r, 0.2, 0.8)) * iw, il = rr(r, 5, 15) * u, ihw = rr(r, 1.2, 2.4) * u, iy = 0.066 * H;
      gr = ctx.createLinearGradient(0, iy, 0, iy + il); gr.addColorStop(0, 'rgba(255,255,255,0.95)'); gr.addColorStop(1, 'rgba(190,225,250,0.75)');
      ctx.beginPath(); ctx.moveTo(ix - ihw, iy); ctx.lineTo(ix + ihw, iy); ctx.lineTo(ix + ihw * 0.15, iy + il); ctx.closePath(); ctx.fillStyle = gr; ctx.fill();
    }
    var nS = Math.ceil(16 * wAll / S), sw = wAll / nS, sy = 0.046 * H;   // the snow blanket: soft lobes hanging over the beam
    ctx.beginPath(); ctx.moveTo(x0, sy);
    for (i = 0; i < nS; i++) { ctx.quadraticCurveTo(x0 + (i + 0.5) * sw, sy - rr(r, 1.5, 4) * u, x0 + (i + 1) * sw, sy); }
    ctx.lineTo(x0 + wAll, 0.064 * H);
    for (i = nS - 1; i >= 0; i--) { ctx.quadraticCurveTo(x0 + (i + 0.5) * sw, 0.064 * H + rr(r, 3, 9) * u, x0 + i * sw, 0.064 * H + rr(r, 0, 2) * u); }
    ctx.closePath();
    gr = ctx.createLinearGradient(0, sy - 4 * u, 0, 0.064 * H + 9 * u);
    gr.addColorStop(0, C.snow); gr.addColorStop(0.55, C.snow); gr.addColorStop(1, C.snowShade);
    ctx.fillStyle = gr; ctx.fill(); ctx.strokeStyle = 'rgba(150,180,205,0.55)'; ctx.lineWidth = 1; ctx.stroke();
    var sx0 = lay.stage.x, pts, j, a;                                    // the fir garland, one catenary per stage width
    for (n = -Math.ceil((sx0 + m) / S); sx0 + n * S < vw + m; n++) {
      pts = []; for (i = 0; i <= 28; i++) pts.push([sx0 + (n + i / 28) * S, catenaryY(H, i / 28)]);
      ctx.beginPath(); pts.forEach(function (p, q) { ctx[q ? 'lineTo' : 'moveTo'](p[0], p[1]); });
      ctx.strokeStyle = C.firDark; ctx.lineWidth = 6 * u; ctx.stroke();
      ctx.strokeStyle = C.fir; ctx.lineWidth = 3.4 * u; ctx.stroke();
      ctx.lineWidth = Math.max(1, 1.3 * u);
      for (i = 0; i < pts.length - 1; i++) for (j = 0; j < 3; j++) {     // needles
        a = rr(r, -1.3, 1.3) + (j % 2 ? Math.PI : 0); x = pts[i][0] + rr(r, 0, pts[i + 1][0] - pts[i][0]);
        var y = pts[i][1] + (pts[i + 1][1] - pts[i][1]) * 0.5, nl = rr(r, 3, 5.5) * u;
        ctx.strokeStyle = r() < 0.5 ? C.firLight : C.fir; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.sin(a) * nl, y + Math.cos(a) * nl); ctx.stroke();
      }
      bow(ctx, sx0 + n * S, catenaryY(H, 0), 7 * u);
    }
    ctx.restore();
    if (!(opts && opts.static)) paintRoofLights(ctx, lay, vw, null);
  }
  /** A red ribbon bow of half-width s at (x, y). */
  function bow(ctx, x, y, s) {
    ctx.save(); ctx.translate(x, y); ctx.fillStyle = C.bow; ctx.strokeStyle = '#8E0F28'; ctx.lineWidth = Math.max(1, s * 0.12); ctx.lineJoin = 'round';
    [-1, 1].forEach(function (d) {
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.bezierCurveTo(d * s * 0.5, -s * 0.9, d * s * 1.3, -s * 0.7, d * s * 1.1, 0);
      ctx.bezierCurveTo(d * s * 1.3, s * 0.6, d * s * 0.5, s * 0.6, 0, 0); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(d * s * 0.75, s * 1.5); ctx.lineTo(d * s * 0.3, s * 1.35); ctx.closePath(); ctx.fill(); ctx.stroke();
    });
    ctx.beginPath(); ctx.arc(0, 0, s * 0.3, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.restore();
  }

  W.paintTable = paintTable; W.paintRoof = paintRoof; W.paintRoofLights = paintRoofLights;
  W.bulb = bulb; W.snowBank = snowBank; W.bow = bow;
  if (typeof module === 'object' && module && module.exports) module.exports = W;
})(typeof globalThis !== 'undefined' ? globalThis : this);
