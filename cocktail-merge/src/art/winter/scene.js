// src/art/winter/scene.js: the winter look's background, a Christmas market at night, and the falling snow
// (docs/amendments/winter.md, section 6). The counterparts of paintBackground / paintBackgroundLive in
// src/art/scenery.js with the same signatures, registered on CM.art.winterScene next to table.js's table and roof.
// Browser file (Canvas 2D only, Safari 15 safe); everything draws in canvas CSS px.
// Static (cached): the night sky with stars and a moon, the old town's skyline, a Ferris wheel, a Christmas pyramid,
// firs, three market huts, a street lamp, the big Christmas tree, visitors, the snow field with drifts, a snowman and
// gifts beside the table. Live: the bulbs of the huts
// and the tree and a few stars twinkle (frozen at full brightness on phones and in performance mode, where the
// whole scene is one static picture); the snow falls on its own layer over everything (paintSnow).
// The props are painted by src/art/winter/prop-*.js (CM.art.wprops, section 5); this file places them.
(function (root) {
  'use strict';
  var CM = root.CM = root.CM || {};
  var art = CM.art = CM.art || {};
  var W = art.winterScene = art.winterScene || {};
  var TAU = Math.PI * 2;
  var C = { skyTop: '#0B1530', skyMid: '#16264C', skyHor: '#2E4678', snowFar: '#B9CEE4', snow: '#E4EEF7', snowNear: '#F4F8FC', drift: '#C9DCEC' };

  function rng(seed) { return art.glass.mulberry32(seed); }
  function rr(r, a, b) { return a + (b - a) * r(); }
  function k(lay) { return lay.uiK || lay.kX / 3.4; }
  function prop(name) { return (art.wprops && art.wprops[name]) || null; }

  /**
   * Where everything stands for this layout: [{name, x (left), y (ground line), h, o}] far to near, in canvas px.
   * The ground meets the sky at gY = 62 % of the table's far edge; things further back stand higher and are smaller.
   * Inside the stage: the skyline, the Ferris wheel and a fir behind, the Christmas pyramid, three huts (one on each
   * edge, one right of the centre), a street lamp, the big tree left of the centre, visitors at the stalls.
   * A canvas wider than the stage (desktop) gets more huts, firs, lamps and visitors to both sides.
   */
  function plan(lay, vw) {
    var S = lay.S, sx = lay.stage.x, f = lay.farY, H = lay.H, gY = 0.62 * f, roofB = 0.09 * H, out = [], n, x, hh, i, r = rng(1203);
    function put(name, cx, y, h, o) {
      var p = prop(name); if (!p) return;
      h = Math.max(8, Math.min(h, y - roofB - 2)); out.push({ name: name, x: cx - h * (p.aspect || 1) / 2, y: y, h: h, o: o || {} });
    }
    var sp = prop('skyline'), sh = Math.min(0.2 * f + 0.02 * H, gY - roofB - 2), sw = sp ? sh * sp.aspect : S;
    if (sp && sh > 12) for (x = sx + S / 2 - sw / 2 - Math.ceil((sx + S / 2 + sw / 2) / sw) * sw; x < vw + 10; x += sw - 1) out.push({ name: 'skyline', x: x, y: gY + 1, h: sh, o: { seed: 5 } });
    put('wheel', sx + 0.86 * S, gY + 0.03 * f, 0.62 * f, { seed: 2 });                       // far back: the Ferris wheel over the roofs
    put('fir', sx + 0.70 * S, gY + 0.05 * f, 0.34 * f, { variant: 0, seed: 3 });
    put('pyramid', sx + 0.47 * S, gY + 0.07 * f, 0.5 * f, { seed: 4 });                       // the Christmas pyramid between tree and huts
    put('hut', sx + 0.04 * S, gY + 0.12 * f, 0.42 * f, { variant: 2, seed: 11 });
    put('hut', sx + 0.97 * S, gY + 0.13 * f, 0.44 * f, { variant: 1, seed: 12 });
    put('hut', sx + 0.66 * S, gY + 0.17 * f, 0.47 * f, { variant: 0, seed: 13 });
    put('lamp', sx + 0.215 * S, gY + 0.15 * f, 0.5 * f, {});
    put('tree', sx + 0.31 * S, gY + 0.2 * f, 0.72 * f, { seed: 21 });
    put('people', sx + 0.12 * S, gY + 0.16 * f, 0.19 * f, { variant: 1 });                    // visitors at the stalls
    put('people', sx + 0.80 * S, gY + 0.21 * f, 0.21 * f, { variant: 0 });
    for (n = 1; n <= 4 && (sx - (n - 0.4) * 0.5 * S > -40 || sx + S + (n - 0.4) * 0.5 * S < vw + 40); n++) {      // beyond the stage
      for (i = -1; i <= 1; i += 2) {
        x = i < 0 ? sx - (n - 0.25) * 0.5 * S : sx + S + (n - 0.25) * 0.5 * S; hh = rr(r, 0.4, 0.46) * f;
        put('fir', x + 0.2 * S, gY + 0.06 * f, rr(r, 0.28, 0.4) * f, { variant: n % 2, seed: 30 + n });
        if (n === 2) put(i < 0 ? 'wheel' : 'pyramid', x - 0.22 * S, gY + 0.04 * f, (i < 0 ? 0.62 : 0.5) * f, { seed: 50 + i });
        put('hut', x, gY + rr(r, 0.12, 0.17) * f, hh, { variant: (n + (i > 0 ? 1 : 0)) % 3, seed: 40 + n * 2 + i });
        put('lamp', x + 0.27 * S, gY + 0.16 * f, 0.5 * f, {});
        put('people', x + (n % 2 ? 0.1 : -0.08) * S, gY + 0.21 * f, 0.2 * f, { variant: (n + (i > 0 ? 2 : 0)) % 3 });
      }
    }
    return out;
  }
  /** The bulbs of every placed prop, in canvas px: [x, y, r, colour, phase]. */
  function bulbs(lay, vw) {
    var out = [], r = rng(99);
    plan(lay, vw).forEach(function (it) {
      var p = prop(it.name), w = it.h * ((p && p.aspect) || 1), l;
      if (!p || !p.lights) return;
      try { l = p.lights(w, it.h, it.o) || []; } catch (e) { l = []; }
      l.forEach(function (b) { out.push([it.x + b[0], it.y + b[1], Math.max(1.1, b[2] || 2), b[3] || '#FFE08A', rr(r, 0, TAU)]); });
    });
    return out;
  }
  /** A small wrapped gift: a box w x h standing on (x, y) in colour col with a gold ribbon and a bow. */
  function gift(ctx, x, y, w, h, col) {
    var sh = art.glass.shade;
    ctx.fillStyle = 'rgba(30,50,90,0.18)'; ctx.beginPath(); ctx.ellipse(x + w / 2, y, w * 0.62, h * 0.14, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = col; ctx.fillRect(x, y - h, w, h);
    ctx.fillStyle = sh(col, -0.25); ctx.fillRect(x + w * 0.7, y - h, w * 0.3, h);
    ctx.fillStyle = sh(col, 0.2); ctx.fillRect(x - w * 0.04, y - h, w * 1.08, h * 0.2);
    ctx.fillStyle = '#FFD23F'; ctx.fillRect(x + w * 0.42, y - h, w * 0.16, h);
    if (W.bow) { ctx.save(); ctx.translate(x + w / 2, y - h); ctx.scale(1, 0.8); W.bow(ctx, 0, 0, w * 0.2); ctx.restore(); }
  }

  /**
   * Static background for a vw x vh canvas plus an overdraw `margin` on every side (the ctx origin is the margin
   * canvas's top-left). opts.static = true leaves out the bulbs and twinkling stars for paintBackgroundLive.
   */
  function paintBackground(ctx, lay, vw, vh, margin, opts) {
    var m = margin || 0, S = lay.S, sx = lay.stage.x, f = lay.farY, H = lay.H || vh, u = k(lay), gY = 0.62 * f, r = rng(4511), gr, i, x, y;
    ctx.save(); ctx.translate(m, m);
    gr = ctx.createLinearGradient(0, -m, 0, gY); gr.addColorStop(0, C.skyTop); gr.addColorStop(0.55, C.skyMid); gr.addColorStop(1, C.skyHor);
    ctx.fillStyle = gr; ctx.fillRect(-m, -m, vw + 2 * m, gY + m + 1);
    for (i = 0; i < 70; i++) {                                        // quiet stars (the twinkling ones are live)
      x = rr(r, -m, vw + m); y = rr(r, 0.06 * H, gY * 0.9); ctx.globalAlpha = rr(r, 0.25, 0.8);
      ctx.fillStyle = '#FFFFFF'; ctx.fillRect(x, y, Math.max(1, rr(r, 0.8, 1.7) * u), Math.max(1, rr(r, 0.8, 1.7) * u));
    }
    ctx.globalAlpha = 1;
    var mx = sx + 0.57 * S, my = 0.09 * H + 0.3 * (gY - 0.09 * H), mr = Math.max(7, 0.035 * S);    // the moon and its halo
    gr = ctx.createRadialGradient(mx, my, mr * 0.6, mx, my, mr * 4); gr.addColorStop(0, 'rgba(210,225,255,0.35)'); gr.addColorStop(1, 'rgba(210,225,255,0)');
    ctx.fillStyle = gr; ctx.fillRect(mx - mr * 4, my - mr * 4, mr * 8, mr * 8);
    ctx.beginPath(); ctx.arc(mx, my, mr, 0, TAU); ctx.fillStyle = '#F4F1DC'; ctx.fill();
    ctx.fillStyle = 'rgba(190,190,170,0.5)';
    [[-0.3, -0.2, 0.22], [0.25, 0.3, 0.16], [0.3, -0.4, 0.12]].forEach(function (c) { ctx.beginPath(); ctx.arc(mx + c[0] * mr, my + c[1] * mr, c[2] * mr, 0, TAU); ctx.fill(); });
    gr = ctx.createLinearGradient(0, gY, 0, vh);                        // the snow field
    gr.addColorStop(0, C.snowFar); gr.addColorStop(Math.min(0.9, (f - gY) / Math.max(1, vh - gY) + 0.05), C.snow); gr.addColorStop(1, C.snowNear);
    ctx.fillStyle = gr; ctx.fillRect(-m, gY, vw + 2 * m, vh - gY + m);
    var all = plan(lay, vw);
    all.forEach(function (it) {
      var p = prop(it.name);
      ctx.save(); ctx.translate(it.x, it.y);
      try { p.paint(ctx, it.h * (p.aspect || 1), it.h, it.o); } catch (e) { if (root.console) root.console.warn('Cocktail Merge: winter prop ' + it.name + ' failed.', e); }
      ctx.restore();
    });
    gr = ctx.createLinearGradient(0, gY, 0, f);                         // the market's warm haze behind the far glasses
    gr.addColorStop(0, 'rgba(255,205,130,0.16)'); gr.addColorStop(1, 'rgba(255,205,130,0)');
    ctx.fillStyle = gr; ctx.fillRect(-m, gY, vw + 2 * m, f - gY);
    ctx.strokeStyle = 'rgba(160,190,220,0.5)'; ctx.lineCap = 'round';   // drifts: soft blue arcs across the snow
    for (i = 0; i < 14; i++) {
      x = rr(r, -m, vw + m); y = rr(r, f * 0.95, vh + m); var dw = rr(r, 30, 90) * u;
      ctx.lineWidth = Math.max(1, rr(r, 1, 2.2) * u); ctx.globalAlpha = rr(r, 0.35, 0.8);
      ctx.beginPath(); ctx.moveTo(x - dw, y); ctx.quadraticCurveTo(x, y - rr(r, 3, 9) * u, x + dw, y + rr(r, -2, 2) * u); ctx.stroke();
    }
    ctx.globalAlpha = 1;
    for (i = 0; i < 160; i++) {                                         // glitter in the snow
      ctx.fillStyle = r() < 0.5 ? 'rgba(255,255,255,0.9)' : 'rgba(170,200,230,0.6)'; x = rr(r, 1, 2) * (u > 1.3 ? 1.3 : 1);
      ctx.fillRect(rr(r, -m, vw + m), rr(r, gY + 4, vh + m), x, x);
    }
    var sm = prop('snowman'), fr = prop('fir'), by = f + 0.085 * H;      // beside the table's far end: a snowman, a little fir, gifts
    if (sm) { hh(sm, sx + 0.925 * S, by, 0.105 * H); }
    if (fr) { hh(fr, sx + 0.065 * S, by - 0.01 * H, 0.12 * H, { variant: 1, seed: 8 }); }
    function hh(p, cx, gy, h, o) {
      ctx.save(); ctx.translate(cx - h * (p.aspect || 1) / 2, gy);
      try { p.paint(ctx, h * (p.aspect || 1), h, o || {}); } catch (e) { /* a prop fault never breaks the scene */ }
      ctx.restore();
    }
    var fy = lay.strip ? (lay.strip.bottom + vh) / 2 + 5 * u : vh - 8, gs = 9 * u;   // gifts in the snow under the strip
    [[0.16, 1.5, 1.1, '#C2183A'], [0.21, 1.1, 1.5, '#1F7A3D'], [0.52, 1.6, 1.0, '#2F6FBF'], [0.8, 1.2, 1.3, '#C2183A'], [0.86, 1.5, 0.9, '#8E44AD']].forEach(function (d) {
      gift(ctx, sx + d[0] * S, fy + 0.4 * gs, d[1] * gs, d[2] * gs * 0.85, d[3]);
    });
    if (!(opts && opts.static)) paintBackgroundLive(ctx, lay, vw, vh, 0, true);
    ctx.restore();
  }

  /**
   * Live background parts, canvas px, drawn right after the cached background: 10 stars twinkling and every bulb of
   * the huts and the tree (brightness 0.55-1.0 at 0.5-0.9 Hz). reduced = true freezes them at full brightness.
   */
  var cacheKey = null, cacheBulbs = null, cacheStars = null;
  function paintBackgroundLive(ctx, lay, vw, vh, nowMs, reduced) {
    var t = (nowMs || 0) / 1000, u = k(lay), f = lay.farY, H = lay.H || vh, gY = 0.62 * f, i, s, b, sz, r, key = vw + '|' + lay.S + '|' + f + '|' + lay.stage.x;
    if (cacheKey !== key || !cacheBulbs) {
      cacheKey = key; cacheBulbs = bulbs(lay, vw); cacheStars = []; r = rng(911);
      for (i = 0; i < 10; i++) cacheStars.push([rr(r, 0, vw), rr(r, 0.1 * H, gY * 0.75), rr(r, 0.3, 0.8), rr(r, 0, TAU)]);
    }
    ctx.save(); ctx.fillStyle = '#FFFFFF';
    for (i = 0; i < cacheStars.length; i++) {
      s = cacheStars[i]; b = reduced ? 1 : 0.5 + 0.5 * Math.sin(TAU * s[2] * t + s[3]); sz = 2.6 * u * (0.5 + 0.5 * b);
      ctx.globalAlpha = 0.3 + 0.6 * b;
      ctx.beginPath(); ctx.moveTo(s[0], s[1] - sz); ctx.quadraticCurveTo(s[0], s[1], s[0] + sz, s[1]); ctx.quadraticCurveTo(s[0], s[1], s[0], s[1] + sz);
      ctx.quadraticCurveTo(s[0], s[1], s[0] - sz, s[1]); ctx.quadraticCurveTo(s[0], s[1], s[0], s[1] - sz); ctx.fill();
    }
    ctx.globalAlpha = 1;
    if (W.bulb) cacheBulbs.forEach(function (l, j) {
      W.bulb(ctx, l[0], l[1], l[2], l[3], reduced ? 1 : 0.775 + 0.225 * Math.sin(TAU * (0.5 + 0.4 * ((j * 7) % 10) / 10) * t + l[4]));
    });
    ctx.restore();
  }

  /**
   * Falling snow over the whole canvas (drawn every frame over the table, the glasses and the roof; never in
   * performance mode). 44 flakes of three depths, each with its own fall speed and sway; t = 0 freezes them.
   */
  var FLAKES = null;
  function paintSnow(ctx, lay, vw, vh, nowMs) {
    var t = (nowMs || 0) / 1000, u = k(lay), i, fl, x, y, span = vh + 40;
    if (!FLAKES) {
      var r = rng(2024); FLAKES = [];
      for (i = 0; i < 44; i++) FLAKES.push({ x: r(), y: r(), z: i % 3, v: rr(r, 0.7, 1.3), ph: rr(r, 0, TAU), hz: rr(r, 0.15, 0.4) });
    }
    ctx.save(); ctx.fillStyle = '#FFFFFF';
    for (i = 0; i < FLAKES.length; i++) {
      fl = FLAKES[i];
      y = ((fl.y * span + t * (16 + 13 * fl.z) * fl.v * u) % span) - 20;
      x = fl.x * (vw + 40) - 20 + Math.sin(TAU * fl.hz * t + fl.ph) * (6 + 5 * fl.z) * u;
      ctx.globalAlpha = 0.5 + 0.17 * fl.z;
      ctx.beginPath(); ctx.arc(x, y, (0.9 + 0.75 * fl.z) * u, 0, TAU); ctx.fill();
    }
    ctx.restore();
  }

  W.paintBackground = paintBackground; W.paintBackgroundLive = paintBackgroundLive; W.paintSnow = paintSnow; W.paintOver = paintSnow; W.plan = plan;
  if (typeof module === 'object' && module && module.exports) module.exports = W;
})(typeof globalThis !== 'undefined' ? globalThis : this);
