// src/art/winter/prop-fir.js: the plain snow-laden fir of the winter scene (docs/amendments/winter.md, section 5).
// Box x 0..w, y -h..0, stands on the ground line y = 0. A short dark trunk, then tiers of fir-green skirts: each has a
// narrow top, a wide zig-zag lower edge whose teeth droop a little, and starts inside the tier below, which it shades.
// Every tier carries a thick snow cap over its upper half with a lumpy lower edge and a blue-grey shade underneath,
// a small snow cap on the tip and white blobs on some teeth. Variant 0: tall and slim (four tiers, tip at -0.96 h);
// variant 1: low and broad (three tiers, tip at -0.78 h, nearly the full width). No lights(); no randomness.
(function (root) {
  'use strict';
  var CM = root.CM = root.CM || {};
  var art = CM.art = CM.art || {};
  art.wprops = art.wprops || {};
  var TAU = Math.PI * 2;
  var TRUNK = '#6B4226', TRUNK_HI = '#8A5A34';
  var GREEN_HI = '#2F7D4F', GREEN_MID = '#1F5F3F', GREEN_LO = '#184A32';
  var SNOW = '#FFFFFF', SNOW_SHADE = '#C9DCEC';
  var APEX = 0.012;                          // half width of a tier's top, in w
  var LUMPS = [0.7, 1, 0.8, 0.8, 1, 0.7];    // the snow lumps' depth, symmetric
  // Tiers from the top down: ty = apex y, by = lower edge y, bw = half width at the lower edge (w), n = teeth.
  var VARIANTS = [
    [{ ty: -0.96, by: -0.74, bw: 0.17, n: 5 }, { ty: -0.82, by: -0.57, bw: 0.25, n: 6 },
      { ty: -0.65, by: -0.39, bw: 0.32, n: 6 }, { ty: -0.47, by: -0.2, bw: 0.38, n: 6 }],
    [{ ty: -0.78, by: -0.56, bw: 0.2, n: 5 }, { ty: -0.6, by: -0.35, bw: 0.34, n: 6 },
      { ty: -0.4, by: -0.16, bw: 0.45, n: 6 }]
  ];

  // The tier outline: apex, right side down to the zig-zag lower edge (valleys on the edge, tips drooping out), left side up.
  function skirt(ctx, cx, w, h, t) {
    var R = cx + t.bw * w, span = 2 * t.bw * w, i, mx, tipX;
    ctx.beginPath();
    ctx.moveTo(cx, t.ty * h);
    ctx.lineTo(R, t.by * h);
    for (i = 0; i < t.n; i++) {
      mx = R - span * (i + 0.5) / t.n;
      tipX = cx + (mx - cx) * 1.06;
      ctx.lineTo(tipX, t.by * h + 0.045 * h);
      ctx.lineTo(R - span * (i + 1) / t.n, t.by * h);
    }
    ctx.closePath();
  }

  // The snow cap: everything above a lumpy line across the middle of the tier, shifted down by dy (the blue-grey shade).
  function cap(ctx, cx, w, h, t, dy) {
    var yc = (t.ty + 0.5 * (t.by - t.ty)) * h + dy, xl = cx - (t.bw + 0.06) * w, xr = cx + (t.bw + 0.06) * w;
    var top = t.ty * h - 0.02 * h, step = (xr - xl) / LUMPS.length, j, x0;
    ctx.beginPath();
    ctx.moveTo(xl, top);
    ctx.lineTo(xl, yc);
    for (j = 0; j < LUMPS.length; j++) {
      x0 = xl + j * step;
      ctx.quadraticCurveTo(x0 + step / 2, yc + 2 * 0.035 * h * LUMPS[j], x0 + step, yc);
    }
    ctx.lineTo(xr, top);
    ctx.closePath();
  }

  // One tier: green body with a light upper left, then its snow cap (shade first, white on top), clipped to the skirt.
  function tier(ctx, cx, w, h, t) {
    var g = ctx.createLinearGradient(cx - 0.35 * t.bw * w, t.ty * h, cx + 0.2 * t.bw * w, t.by * h);
    g.addColorStop(0, GREEN_HI); g.addColorStop(0.45, GREEN_MID); g.addColorStop(1, GREEN_LO);
    skirt(ctx, cx, w, h, t);
    ctx.fillStyle = g; ctx.fill();
    ctx.save();
    skirt(ctx, cx, w, h, t); ctx.clip();
    cap(ctx, cx, w, h, t, 0.014 * h); ctx.fillStyle = SNOW_SHADE; ctx.fill();
    cap(ctx, cx, w, h, t, 0);         ctx.fillStyle = SNOW; ctx.fill();
    ctx.restore();
  }

  // The upper tier throws a soft shadow onto the one below it, just under its own outline.
  function shadowOn(ctx, cx, w, h, up, low) {
    ctx.save();
    skirt(ctx, cx, w, h, low); ctx.clip();
    ctx.translate(0, 0.025 * h);
    skirt(ctx, cx, w, h, up);
    ctx.fillStyle = 'rgba(20,50,70,0.4)'; ctx.fill();
    ctx.restore();
  }

  // White blobs sitting on the tooth tips; picked in mirror pairs so the tree stays symmetric.
  function blobs(ctx, cx, w, h, t) {
    var R = cx + t.bw * w, span = 2 * t.bw * w, i, mx, x;
    ctx.fillStyle = SNOW;
    for (i = 0; i < t.n; i++) {
      if (Math.min(i, t.n - 1 - i) % 2) continue;
      mx = R - span * (i + 0.5) / t.n;
      x = cx + (mx - cx) * 1.06;
      ctx.beginPath(); ctx.arc(x, t.by * h + 0.03 * h, 0.014 * h, 0, TAU); ctx.fill();
    }
  }

  // A small rounded snow cap standing up from the tip of the top tier.
  function tipSnow(ctx, cx, w, h, t) {
    var y0 = t.ty * h - 0.035 * h, yb = t.ty * h + 0.03 * h, hw = 0.025 * w;
    ctx.fillStyle = SNOW;
    ctx.beginPath();
    ctx.moveTo(cx, y0);
    ctx.quadraticCurveTo(cx + hw * 1.2, yb - 0.01 * h, cx + hw, yb);
    ctx.quadraticCurveTo(cx, yb + 0.02 * h, cx - hw, yb);
    ctx.quadraticCurveTo(cx - hw * 1.2, yb - 0.01 * h, cx, y0);
    ctx.closePath(); ctx.fill();
  }

  // The short trunk, from y -0.1 h down to the ground, with a lighter strip on its left.
  function trunk(ctx, cx, w, h) {
    ctx.fillStyle = TRUNK; ctx.fillRect(cx - 0.05 * w, -0.1 * h, 0.1 * w, 0.1 * h);
    ctx.fillStyle = TRUNK_HI; ctx.fillRect(cx - 0.05 * w, -0.1 * h, 0.03 * w, 0.1 * h);
  }

  // The soft blue-grey shadow on the snow under the tree: an ellipse lying on the ground line, inside the box.
  function groundShadow(ctx, cx, w, h) {
    ctx.fillStyle = 'rgba(40,70,110,0.35)';
    ctx.beginPath(); ctx.ellipse(cx, -0.006 * h, 0.46 * w, 0.006 * h, 0, 0, TAU); ctx.fill();
  }

  function paint(ctx, w, h, o) {
    o = o || {};
    var tiers = VARIANTS[o.variant === 1 ? 1 : 0], cx = 0.5 * w, i;
    groundShadow(ctx, cx, w, h);
    trunk(ctx, cx, w, h);
    for (i = tiers.length - 1; i >= 0; i--) {
      tier(ctx, cx, w, h, tiers[i]);
      blobs(ctx, cx, w, h, tiers[i]);
      if (i > 0) shadowOn(ctx, cx, w, h, tiers[i - 1], tiers[i]);
    }
    tipSnow(ctx, cx, w, h, tiers[0]);
  }

  art.wprops.fir = { aspect: 0.6, variants: 2, paint: paint };
})(typeof globalThis !== 'undefined' ? globalThis : this);
