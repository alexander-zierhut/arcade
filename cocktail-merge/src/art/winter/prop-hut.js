// src/art/winter/prop-hut.js: the Christmas-market hut of the winter scene (docs/amendments/winter.md, section 5).
// Box x 0..w, y -h..0, stands on the ground line y = 0. Plank walls (x 0.08..0.92 w, up to y -0.56 h), an open serving
// hatch (x 0.2..0.8 w, y -0.47..-0.2 h) glowing warm over a counter with two mugs, a pretzel and a gingerbread heart,
// a striped scalloped awning over it (variant 0 red, 1 green, 2 blue, each with white), a gable roof (eaves at y -0.6 h,
// ridge at -0.92 h) under a thick snow blanket with a wavy blue-grey underside and icicles, and a fir garland with a red
// bow along the eaves. lights() gives ten bulbs hanging on the garland line.
(function (root) {
  'use strict';
  var CM = root.CM = root.CM || {};
  var art = CM.art = CM.art || {};
  art.wprops = art.wprops || {};
  var TAU = Math.PI * 2;
  var AWNING = ['#C2183A', '#1F7A3D', '#2F6FBF'];
  var WOOD = '#8A5A34', WOOD_DARK = '#6B4226', WOOD_GAP = '#3E2110', COUNTER = '#B07A4A';
  var EAVE = -0.6, RIDGE = -0.92, WALL_TOP = -0.56;
  var BULB_COLS = ['#FFE08A', '#FF8A5C', '#FFE08A', '#8FD0FF'];

  // The garland centre line, u in 0..1 across the eaves: a gentle sag in the middle. Returns canvas y.
  function garlandY(h, u) { return (-0.585 + 0.025 * Math.sin(Math.PI * u)) * h; }

  // Plank walls: eight vertical planks in two tones, dark gaps, a few seeded knots, a night shade toward the ground.
  function walls(ctx, w, h, rng) {
    var x0 = 0.08 * w, x1 = 0.92 * w, n = 8, pw = (x1 - x0) / n, gap = Math.max(1, 0.008 * w), i, px, g;
    ctx.fillStyle = WOOD_GAP; ctx.fillRect(x0, WALL_TOP * h, x1 - x0, -WALL_TOP * h);
    for (i = 0; i < n; i++) {
      px = x0 + i * pw;
      ctx.fillStyle = i % 2 ? WOOD_DARK : WOOD;
      ctx.fillRect(px + gap / 2, WALL_TOP * h, pw - gap, -WALL_TOP * h);
      ctx.fillStyle = 'rgba(255,220,160,0.14)';
      ctx.fillRect(px + gap / 2, WALL_TOP * h, Math.max(1, pw * 0.14), -WALL_TOP * h);
    }
    ctx.fillStyle = 'rgba(60,30,12,0.45)';
    for (i = 0; i < 6; i++) {
      ctx.beginPath();
      ctx.ellipse(x0 + rng() * (x1 - x0), -(0.06 + rng() * 0.4) * h, 0.012 * w, 0.018 * h, 0, 0, TAU);
      ctx.fill();
    }
    g = ctx.createLinearGradient(0, WALL_TOP * h, 0, 0);
    g.addColorStop(0, 'rgba(10,20,50,0)'); g.addColorStop(1, 'rgba(10,20,50,0.3)');
    ctx.fillStyle = g; ctx.fillRect(x0, WALL_TOP * h, x1 - x0, -WALL_TOP * h);
  }

  // The serving hatch: warm light, two frame posts and the counter board that sticks out a little.
  function hatch(ctx, w, h) {
    var yt = -0.47 * h, yb = -0.2 * h, g = ctx.createLinearGradient(0, yt, 0, yb);
    g.addColorStop(0, '#FFE9B0'); g.addColorStop(1, '#FFB347');
    ctx.fillStyle = g; ctx.fillRect(0.2 * w, yt, 0.6 * w, yb - yt);
    ctx.fillStyle = WOOD_DARK;
    ctx.fillRect(0.18 * w, yt, 0.02 * w, yb - yt);
    ctx.fillRect(0.8 * w, yt, 0.02 * w, yb - yt);
    ctx.fillStyle = COUNTER; ctx.fillRect(0.16 * w, yb - 0.025 * h, 0.68 * w, 0.012 * h);
    ctx.fillStyle = WOOD_DARK; ctx.fillRect(0.16 * w, yb - 0.013 * h, 0.68 * w, 0.013 * h);
  }

  // Two little mugs of hot wine, a pretzel and a gingerbread heart, standing on the counter (top at y -0.225 h).
  function counterItems(ctx, w, h) {
    var base = -0.225 * h, bw = 0.045 * w, bh = 0.06 * h;
    [[0.3, '#C2183A'], [0.37, '#FFD23F']].forEach(function (m) {
      var x = m[0] * w;
      ctx.strokeStyle = m[1]; ctx.lineWidth = 0.012 * w;
      ctx.beginPath(); ctx.arc(x + bw, base - bh * 0.55, bh * 0.22, -Math.PI / 2, Math.PI / 2); ctx.stroke();
      ctx.fillStyle = m[1]; ctx.fillRect(x, base - bh, bw, bh);
      ctx.fillStyle = '#FFF3D6'; ctx.beginPath(); ctx.ellipse(x + bw / 2, base - bh, bw / 2, bh * 0.08, 0, 0, TAU); ctx.fill();
    });
    ctx.strokeStyle = COUNTER; ctx.lineWidth = 0.013 * h;
    ctx.beginPath(); ctx.ellipse(0.5 * w, base - 0.026 * h, 0.03 * w, 0.02 * h, 0, 0, TAU); ctx.stroke();
    ctx.fillStyle = '#FFFFFF';
    [[0.5, -0.04], [0.52, -0.005], [0.48, -0.005]].forEach(function (p) {
      ctx.beginPath(); ctx.arc(p[0] * w, base + p[1] * h, 0.004 * h, 0, TAU); ctx.fill();
    });
    heart(ctx, 0.66 * w, base - 0.03 * w, 0.028 * w, '#C98A4E');
  }

  function heart(ctx, cx, cy, s, col) {
    ctx.beginPath();
    ctx.moveTo(cx, cy + s * 0.9);
    ctx.bezierCurveTo(cx - s * 1.3, cy + s * 0.1, cx - s * 0.6, cy - s * 0.9, cx, cy - s * 0.35);
    ctx.bezierCurveTo(cx + s * 0.6, cy - s * 0.9, cx + s * 1.3, cy + s * 0.1, cx, cy + s * 0.9);
    ctx.closePath(); ctx.fillStyle = col; ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath(); ctx.arc(cx - s * 0.35, cy, s * 0.13, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.arc(cx + s * 0.35, cy + s * 0.2, s * 0.13, 0, TAU); ctx.fill();
  }

  // The striped awning: eight stripes sloping forward (narrow at the wall, wider at the front), a shaded underside
  // and a scalloped front edge made of eight shallow half ellipses.
  function awning(ctx, w, h, col) {
    var yt = -0.54 * h, yb = -0.49 * h, n = 8, xt0 = 0.15 * w, xt1 = 0.85 * w, xb0 = 0.12 * w, xb1 = 0.88 * w;
    var stw = (xt1 - xt0) / n, sbw = (xb1 - xb0) / n, i, g, cx;
    ctx.save();
    ctx.beginPath(); ctx.moveTo(xt0, yt); ctx.lineTo(xt1, yt); ctx.lineTo(xb1, yb); ctx.lineTo(xb0, yb); ctx.closePath();
    ctx.clip();
    for (i = 0; i < n; i++) {
      ctx.fillStyle = i % 2 ? '#FFFFFF' : col;
      ctx.beginPath();
      ctx.moveTo(xt0 + i * stw, yt); ctx.lineTo(xt0 + (i + 1) * stw, yt);
      ctx.lineTo(xb0 + (i + 1) * sbw, yb); ctx.lineTo(xb0 + i * sbw, yb); ctx.closePath(); ctx.fill();
    }
    g = ctx.createLinearGradient(0, yt, 0, yb);
    g.addColorStop(0, 'rgba(40,10,20,0)'); g.addColorStop(1, 'rgba(40,10,20,0.22)');
    ctx.fillStyle = g; ctx.fillRect(xb0, yt, xb1 - xb0, yb - yt);
    ctx.restore();
    ctx.fillStyle = 'rgba(30,10,15,0.35)'; ctx.fillRect(xt0, yt, xt1 - xt0, 0.006 * h);
    for (i = 0; i < n; i++) {
      cx = xb0 + (i + 0.5) * sbw;
      ctx.fillStyle = i % 2 ? '#FFFFFF' : col;
      ctx.beginPath(); ctx.ellipse(cx, yb, sbw / 2, 0.022 * h, 0, 0, Math.PI); ctx.fill();
    }
  }

  // The snow blanket: a gable from the eaves to the ridge with a wavy lower edge, white above and a blue-grey underside.
  function snowPath(ctx, w, h) {
    var i, n = 8, x0, x1;
    ctx.beginPath(); ctx.moveTo(0, EAVE * h);
    ctx.lineTo(0.5 * w, RIDGE * h); ctx.lineTo(w, EAVE * h);
    for (i = 0; i < n; i++) {
      x0 = w - i * w / n; x1 = w - (i + 1) * w / n;
      ctx.quadraticCurveTo((x0 + x1) / 2, EAVE * h + 0.035 * h, x1, EAVE * h);
    }
    ctx.closePath();
  }
  function roof(ctx, w, h) {
    var g = ctx.createLinearGradient(0, RIDGE * h, 0, EAVE * h);
    g.addColorStop(0, '#FFFFFF'); g.addColorStop(0.7, '#FFFFFF'); g.addColorStop(1, '#F2F7FC');
    snowPath(ctx, w, h); ctx.fillStyle = g; ctx.fill();
    ctx.fillStyle = '#FFFFFF';                                                  // lumps of snow along the roof
    [[0.25, -0.74, 0.085, 0.024], [0.5, -0.9, 0.1, 0.022], [0.75, -0.74, 0.085, 0.024]].forEach(function (m) {
      ctx.beginPath(); ctx.ellipse(m[0] * w, m[1] * h, m[2] * w, m[3] * h, 0, 0, TAU); ctx.fill();
    });
    ctx.save(); snowPath(ctx, w, h); ctx.clip();
    g = ctx.createLinearGradient(0, (EAVE - 0.06) * h, 0, (EAVE + 0.04) * h);
    g.addColorStop(0, 'rgba(201,220,236,0)'); g.addColorStop(1, '#C9DCEC');
    ctx.fillStyle = g; ctx.fillRect(0, (EAVE - 0.06) * h, w, 0.1 * h);
    ctx.restore();
  }
  function icicles(ctx, w, h) {
    [[0.03, 0.05], [0.1, 0.035], [0.22, 0.025], [0.78, 0.025], [0.9, 0.035], [0.97, 0.05]].forEach(function (p) {
      var x = p[0] * w, top = (EAVE + 0.02) * h, half = 0.012 * w, len = p[1] * h;
      var g = ctx.createLinearGradient(0, top, 0, top + len);
      g.addColorStop(0, '#FFFFFF'); g.addColorStop(1, '#BFDDF2');
      ctx.beginPath(); ctx.moveTo(x - half, top); ctx.lineTo(x + half, top); ctx.lineTo(x, top + len); ctx.closePath();
      ctx.fillStyle = g; ctx.fill();
    });
  }

  // The fir garland along the eaves, a red bow in the middle.
  function garland(ctx, w, h) {
    var i, u, x, y, n = 40;
    ctx.save(); ctx.lineCap = 'round';
    [[0, 0.03, '#184A32'], [-0.007, 0.012, '#2F7D4F']].forEach(function (s) {
      ctx.strokeStyle = s[2]; ctx.lineWidth = s[1] * h;
      ctx.beginPath();
      for (i = 0; i <= n; i++) {
        u = i / n; x = (0.03 + 0.94 * u) * w; y = garlandY(h, u) + s[0] * h;
        if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y);
      }
      ctx.stroke();
    });
    ctx.fillStyle = '#2F7D4F';
    for (i = 0; i < 15; i++) {
      u = (i + 0.5) / 15; x = (0.03 + 0.94 * u) * w; y = garlandY(h, u) + 0.012 * h;
      ctx.beginPath(); ctx.arc(x, y, 0.008 * h, 0, TAU); ctx.fill();
    }
    ctx.restore();
    var cx = 0.5 * w, cy = garlandY(h, 0.5);
    ctx.fillStyle = '#C2183A';
    ctx.beginPath(); ctx.ellipse(cx - 0.02 * w, cy, 0.02 * w, 0.016 * h, -0.4, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.ellipse(cx + 0.02 * w, cy, 0.02 * w, 0.016 * h, 0.4, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx - 0.016 * w, cy + 0.04 * h); ctx.lineTo(cx - 0.004 * w, cy + 0.036 * h);
    ctx.lineTo(cx + 0.002 * w, cy + 0.02 * h); ctx.fill();
    ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + 0.016 * w, cy + 0.04 * h); ctx.lineTo(cx + 0.004 * w, cy + 0.036 * h);
    ctx.lineTo(cx - 0.002 * w, cy + 0.02 * h); ctx.fill();
    ctx.fillStyle = '#A0102E';
    ctx.beginPath(); ctx.arc(cx, cy, 0.009 * h, 0, TAU); ctx.fill();
  }

  // Ground shadow and the warm spill of the hatch on the snow at the foot of the hut; both stay on the box side of y = 0.
  function groundShadow(ctx, w, h) {
    ctx.fillStyle = 'rgba(12,20,45,0.35)';
    ctx.beginPath(); ctx.ellipse(0.5 * w, -0.006 * h, 0.5 * w, 0.006 * h, 0, 0, TAU); ctx.fill();
  }
  function spill(ctx, w, h) {
    var g;
    ctx.save();
    ctx.beginPath(); ctx.rect(0, -h, w, h); ctx.clip();
    ctx.translate(0.5 * w, 0); ctx.scale(1, 0.1 * h / (0.5 * w));
    g = ctx.createRadialGradient(0, 0, 0, 0, 0, 0.5 * w);
    g.addColorStop(0, 'rgba(255,190,100,0.5)'); g.addColorStop(1, 'rgba(255,190,100,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 0.5 * w, 0, TAU); ctx.fill();
    ctx.restore();
  }

  function paint(ctx, w, h, o) {
    o = o || {};
    var rng = art.glass.mulberry32(o.seed || 1);
    var col = AWNING[o.variant] || AWNING[0];
    groundShadow(ctx, w, h);
    walls(ctx, w, h, rng);
    hatch(ctx, w, h);
    counterItems(ctx, w, h);
    awning(ctx, w, h, col);
    roof(ctx, w, h);
    garland(ctx, w, h);
    icicles(ctx, w, h);
    spill(ctx, w, h);
  }

  // Ten bulbs hanging a little below the garland line, colours cycling through BULB_COLS.
  function lights(w, h) {
    var out = [], i, t, u;
    for (i = 0; i < 10; i++) {
      t = 0.06 + 0.88 * i / 9;
      u = (t - 0.03) / 0.94;
      out.push([t * w, garlandY(h, u) + 0.012 * h, 0.012 * w, BULB_COLS[i % BULB_COLS.length]]);
    }
    return out;
  }

  art.wprops.hut = { aspect: 1.25, variants: 3, paint: paint, lights: lights };
})(typeof globalThis !== 'undefined' ? globalThis : this);
