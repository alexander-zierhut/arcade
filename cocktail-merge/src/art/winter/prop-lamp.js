// src/art/winter/prop-lamp.js: the old iron street lamp of the winter scene (docs/amendments/winter.md, section 5).
// Box x 0..w, y -h..0, stands on the ground line y = 0 (w = 0.3 h). A stepped iron base with snow on its steps, a slim
// dark post with two collars and a lighter left edge, a four-sided glass lantern (glowing warm, iron corner bars) under
// a low iron pyramid roof with a finial knob and a white snow cap, a soft warm glow around the head (clipped to the
// box), a fir wreath with a red bow and three berries hanging on the post, and a blue-grey ground shadow.
// lights() gives the lantern's flame only.
(function (root) {
  'use strict';
  var CM = root.CM = root.CM || {};
  var art = CM.art = CM.art || {};
  art.wprops = art.wprops || {};
  var TAU = Math.PI * 2;
  var IRON = '#1F2A44', IRON_HI = '#3B4A6B', IRON_DARK = '#141C30';
  var SNOW = '#FFFFFF', SNOW_SHADE = '#C9DCEC';
  var GREEN_D = '#184A32', GREEN_L = '#2F7D4F';
  var RED = '#C2183A', RED_D = '#A0102E';
  var GLASS_EDGE = '#FFB347', GLASS_MID = '#FFF3C4', FLAME = '#FFE08A';

  // The base: three steps, each narrower and higher, the bottom one sitting on the ground line; snow on the steps.
  function base(ctx, w, h) {
    var cx = 0.5 * w, steps = [[0.5, -0.025, 0], [0.38, -0.045, -0.025], [0.26, -0.06, -0.045]];
    var i, s, top, bot;
    for (i = 0; i < steps.length; i++) {
      s = steps[i];
      top = s[1] * h; bot = s[2] * h;
      ctx.fillStyle = IRON;
      ctx.fillRect(cx - s[0] * w / 2, top, s[0] * w, bot - top);
      ctx.fillStyle = IRON_HI;
      ctx.fillRect(cx - s[0] * w / 2, top, s[0] * w, 0.004 * h);
    }
    ctx.fillStyle = SNOW;                                  // snow on the two lower steps and on the top step
    [[0.5, -0.025], [0.38, -0.045], [0.26, -0.06]].forEach(function (p) {
      ctx.fillRect(cx - p[0] * w / 2 + 0.006 * w, p[1] * h - 0.007 * h, p[0] * w - 0.012 * w, 0.007 * h);
    });
  }

  // Half width of the post at canvas y: 0.05 w at the foot, 0.04 w at the top.
  function postHalf(w, h, y) {
    var u = (-0.06 * h - y) / (0.68 * h);
    return w * (0.05 - 0.01 * u);
  }

  // The post: a tapered dark column with a lighter strip on its left edge.
  function post(ctx, w, h) {
    var cx = 0.5 * w, hb = postHalf(w, h, -0.06 * h), ht = postHalf(w, h, -0.74 * h);
    ctx.fillStyle = IRON;
    ctx.beginPath();
    ctx.moveTo(cx - hb, -0.06 * h); ctx.lineTo(cx + hb, -0.06 * h);
    ctx.lineTo(cx + ht, -0.74 * h); ctx.lineTo(cx - ht, -0.74 * h);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = IRON_HI;
    ctx.beginPath();
    ctx.moveTo(cx - hb, -0.06 * h); ctx.lineTo(cx - hb + 0.028 * w, -0.06 * h);
    ctx.lineTo(cx - ht + 0.028 * w, -0.74 * h); ctx.lineTo(cx - ht, -0.74 * h);
    ctx.closePath(); ctx.fill();
  }

  // Two decorative collars round the post, a little wider than it, with a lighter top edge.
  function collars(ctx, w, h) {
    var cx = 0.5 * w;
    [-0.2, -0.45].forEach(function (y) {
      ctx.fillStyle = IRON;
      ctx.fillRect(cx - 0.065 * w, (y - 0.011) * h, 0.13 * w, 0.022 * h);
      ctx.fillStyle = IRON_HI;
      ctx.fillRect(cx - 0.065 * w, (y - 0.011) * h, 0.13 * w, 0.005 * h);
    });
  }

  // The fir wreath: a ring of alternating dark and light green segments on the post, a red bow at the bottom and three
  // tiny berries on the upper arc.
  function wreath(ctx, w, h) {
    var cx = 0.5 * w, cy = -0.62 * h, R = 0.25 * w, i, a0, a1, bowY = cy + R;
    ctx.save();
    ctx.lineWidth = 0.1 * w;
    for (i = 0; i < 16; i++) {
      a0 = i / 16 * TAU; a1 = (i + 1) / 16 * TAU;
      ctx.strokeStyle = i % 2 ? GREEN_L : GREEN_D;
      ctx.beginPath(); ctx.arc(cx, cy, R, a0, a1); ctx.stroke();
    }
    ctx.restore();
    // Two loops, two tails and a knot of the bow, hanging from the bottom of the ring.
    ctx.fillStyle = RED;
    ctx.beginPath(); ctx.ellipse(cx - 0.045 * w, bowY + 0.01 * h, 0.04 * w, 0.024 * h, -0.45, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.ellipse(cx + 0.045 * w, bowY + 0.01 * h, 0.04 * w, 0.024 * h, 0.45, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.moveTo(cx, bowY); ctx.lineTo(cx - 0.06 * w, bowY + 0.07 * h); ctx.lineTo(cx - 0.02 * w, bowY + 0.06 * h);
    ctx.lineTo(cx + 0.01 * w, bowY + 0.02 * h); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(cx, bowY); ctx.lineTo(cx + 0.06 * w, bowY + 0.07 * h); ctx.lineTo(cx + 0.02 * w, bowY + 0.06 * h);
    ctx.lineTo(cx - 0.01 * w, bowY + 0.02 * h); ctx.closePath(); ctx.fill();
    ctx.fillStyle = RED_D;
    ctx.beginPath(); ctx.arc(cx, bowY + 0.005 * h, 0.012 * h, 0, TAU); ctx.fill();
    // Three berries on the upper arc of the ring, clear of the bow.
    ctx.fillStyle = RED;
    [1.2, 1.5, 1.8].forEach(function (f) {
      var a = f * Math.PI;
      ctx.beginPath(); ctx.arc(cx + R * Math.cos(a), cy + R * Math.sin(a), 0.011 * h, 0, TAU); ctx.fill();
    });
  }

  // The lantern head from y -0.74 h to -0.93 h: glowing glass (warm at the edges, pale in the middle), iron corner bars,
  // a bottom plate and a top rim.
  function lantern(ctx, w, h) {
    var cx = 0.5 * w, g;
    ctx.beginPath();
    ctx.moveTo(cx - 0.25 * w, -0.74 * h); ctx.lineTo(cx + 0.25 * w, -0.74 * h);
    ctx.lineTo(cx + 0.36 * w, -0.93 * h); ctx.lineTo(cx - 0.36 * w, -0.93 * h);
    ctx.closePath();
    g = ctx.createLinearGradient(cx - 0.36 * w, 0, cx + 0.36 * w, 0);
    g.addColorStop(0, GLASS_EDGE); g.addColorStop(0.5, GLASS_MID); g.addColorStop(1, GLASS_EDGE);
    ctx.fillStyle = g; ctx.fill();
    ctx.strokeStyle = IRON; ctx.lineWidth = 0.02 * w; ctx.lineCap = 'butt';
    ctx.beginPath();
    ctx.moveTo(cx - 0.25 * w, -0.74 * h); ctx.lineTo(cx - 0.36 * w, -0.93 * h);
    ctx.moveTo(cx + 0.25 * w, -0.74 * h); ctx.lineTo(cx + 0.36 * w, -0.93 * h);
    ctx.moveTo(cx, -0.74 * h); ctx.lineTo(cx, -0.93 * h);
    ctx.stroke();
    ctx.fillStyle = IRON;
    ctx.fillRect(cx - 0.28 * w, -0.752 * h, 0.56 * w, 0.012 * h);
    ctx.fillRect(cx - 0.38 * w, -0.94 * h, 0.76 * w, 0.012 * h);
  }

  // The low iron pyramid roof, a lighter left half, under the snow cap that tops out at y -0.99 h, with a blue-grey
  // underside, and a finial knob poking through the snow.
  function roof(ctx, w, h) {
    var cx = 0.5 * w;
    ctx.fillStyle = IRON;
    ctx.beginPath();
    ctx.moveTo(cx - 0.42 * w, -0.93 * h); ctx.lineTo(cx, -0.97 * h); ctx.lineTo(cx + 0.42 * w, -0.93 * h);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = IRON_HI;
    ctx.beginPath();
    ctx.moveTo(cx - 0.42 * w, -0.93 * h); ctx.lineTo(cx, -0.97 * h); ctx.lineTo(cx, -0.93 * h);
    ctx.closePath(); ctx.fill();
  }
  function snowCap(ctx, w, h) {
    var cx = 0.5 * w;
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(cx - 0.3 * w, -0.95 * h);
    ctx.quadraticCurveTo(cx - 0.2 * w, -0.97 * h, cx, -0.99 * h);
    ctx.quadraticCurveTo(cx + 0.2 * w, -0.97 * h, cx + 0.3 * w, -0.95 * h);
    ctx.quadraticCurveTo(cx + 0.15 * w, -0.94 * h, cx, -0.95 * h);
    ctx.quadraticCurveTo(cx - 0.15 * w, -0.96 * h, cx - 0.3 * w, -0.95 * h);
    ctx.closePath();
    ctx.fillStyle = SNOW; ctx.fill();
    ctx.clip();
    ctx.fillStyle = SNOW_SHADE;
    ctx.fillRect(cx - 0.3 * w, -0.958 * h, 0.6 * w, 0.02 * h);
    ctx.restore();
    ctx.fillStyle = IRON_DARK;
    ctx.beginPath(); ctx.arc(cx, -0.985 * h, 0.008 * h, 0, TAU); ctx.fill();
  }

  // The warm glow round the lantern head: a radial gradient of radius 0.14 h, clipped to the box.
  function glow(ctx, w, h) {
    var cx = 0.5 * w, cy = -0.835 * h, r = 0.14 * h, g;
    ctx.save();
    ctx.beginPath(); ctx.rect(0, -h, w, h); ctx.clip();
    g = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
    g.addColorStop(0, 'rgba(255,200,100,0.35)'); g.addColorStop(1, 'rgba(255,200,100,0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, TAU); ctx.fill();
    ctx.restore();
  }

  // Ground shadow on the snow at the foot, its lower edge exactly on y = 0.
  function shadow(ctx, w, h) {
    ctx.fillStyle = 'rgba(30,50,95,0.35)';
    ctx.beginPath(); ctx.ellipse(0.5 * w, -0.008 * h, 0.4 * w, 0.008 * h, 0, 0, TAU); ctx.fill();
  }

  function paint(ctx, w, h) {
    shadow(ctx, w, h);
    glow(ctx, w, h);
    base(ctx, w, h);
    post(ctx, w, h);
    collars(ctx, w, h);
    wreath(ctx, w, h);
    lantern(ctx, w, h);
    roof(ctx, w, h);
    snowCap(ctx, w, h);
  }

  // The lantern's flame, at the centre of the glass.
  function lights(w, h) {
    return [[0.5 * w, -0.835 * h, 0.03 * h, FLAME]];
  }

  art.wprops.lamp = { aspect: 0.3, variants: 1, paint: paint, lights: lights };
})(typeof globalThis !== 'undefined' ? globalThis : this);
