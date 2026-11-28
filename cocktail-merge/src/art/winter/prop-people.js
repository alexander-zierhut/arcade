// src/art/winter/prop-people.js: the market visitors of the winter scene (docs/amendments/winter.md, section 5).
// Box x 0..w, y -h..0, the people stand on the ground line (feet a hair above y = 0, shadows end at y = 0). Seen from
// behind: legs in dark trousers and boots, a long coat with a darker right side and a lighter collar, arms with mittens,
// a scarf with a tail down the back, and a bobble hat with a pom-pom (or long hair). Variant 0: three adults (red, blue,
// green coats) with a mug in the middle one's hand. Variant 1: a violet and a red coat with a yellow child between them,
// the adults' inner arms reaching down to the child's raised mittens. Variant 2: a green friend with a mug, an orange
// friend with long hair, and a brown dog sitting on the snow with a red collar.
(function (root) {
  'use strict';
  var CM = root.CM = root.CM || {};
  var art = CM.art = CM.art || {};
  art.wprops = art.wprops || {};
  var TAU = Math.PI * 2;
  var TROUSERS = '#2A3350', BOOT = '#3A2A22', SKIN = '#E8B48A', WHITE = '#FFFFFF', GOLD = '#FFD23F';
  var RED = '#C2183A', BLUE = '#2F6FBF', GREEN = '#1F7A3D', VIOLET = '#7A3FA0', ORANGE = '#D9772A';
  var HAIR_DARK = '#5A3A24', DOG = '#8A5A34', DOG_DARK = '#5E3A20', SHADOW = 'rgba(60,80,120,0.38)';
  var FOOT = -0.012;          // the feet's line, as a fraction of h above the ground line
  var ADULT = 0.92, CHILD = 0.55;

  function tone(c, amt) { return art.glass.shade(c, amt); }

  // A stroked limb from a to b bent through the control point c, round ends.
  function limb(ctx, a, c, b, lw, col) {
    ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.quadraticCurveTo(c[0], c[1], b[0], b[1]); ctx.stroke();
  }
  function mid(a, b) { return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; }

  // A round mitten with a small thumb on the outer side s (+1 right, -1 left).
  function mitten(ctx, p, H, s, col) {
    ctx.fillStyle = col;
    ctx.beginPath(); ctx.arc(p[0], p[1], 0.05 * H, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.arc(p[0] + s * 0.04 * H, p[1] - 0.012 * H, 0.02 * H, 0, TAU); ctx.fill();
  }

  // The coat as one rounded trapezoid: shoulders at u 0.8, hem at the knees (u 0.44) with a gentle curve.
  function coatPath(ctx, p) {
    ctx.beginPath();
    ctx.moveTo.apply(ctx, p(-0.12, 0.8));
    ctx.quadraticCurveTo.apply(ctx, p(0, 0.845).concat(p(0.12, 0.8)));
    ctx.quadraticCurveTo.apply(ctx, p(0.15, 0.78).concat(p(0.155, 0.74)));
    ctx.lineTo.apply(ctx, p(0.18, 0.3));
    ctx.quadraticCurveTo.apply(ctx, p(0, 0.25).concat(p(-0.18, 0.3)));
    ctx.lineTo.apply(ctx, p(-0.155, 0.74));
    ctx.quadraticCurveTo.apply(ctx, p(-0.15, 0.78).concat(p(-0.12, 0.8)));
    ctx.closePath();
  }

  // A figure seen from behind. x is the centre, foot the canvas y of the soles, H the height in px. opts: coat, mitten,
  // scarf, hat + brim + pom, or hair (+ long), mug ('L' or 'R': that arm is raised with a red mug), reach ({L: [x, y],
  // R: [x, y]}: that arm reaches to a canvas point), and sizes are fractions of H.
  function person(ctx, x, foot, H, o) {
    var p = function (dx, u) { return [x + dx * H, foot - u * H]; };
    var arm = tone(o.coat, -0.14), s, side, hang, lw = 0.1 * H, sh, dir, reach = o.reach || {};
    var hi = o.mug ? o.mug : null;
    // legs and boots, slightly apart
    ctx.fillStyle = TROUSERS;
    ctx.fillRect(x - 0.07 * H, foot - 0.34 * H, 0.05 * H, 0.35 * H);
    ctx.fillRect(x + 0.02 * H, foot - 0.34 * H, 0.05 * H, 0.35 * H);
    ctx.fillStyle = BOOT;
    ctx.beginPath(); ctx.ellipse(x - 0.05 * H, foot - 0.02 * H, 0.04 * H, 0.025 * H, 0, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.ellipse(x + 0.045 * H, foot - 0.02 * H, 0.04 * H, 0.025 * H, 0, 0, TAU); ctx.fill();
    // hanging arms behind the coat's edge
    [-1, 1].forEach(function (k) {
      var key = k < 0 ? 'L' : 'R';
      if (reach[key] || hi === key) return;
      sh = p(k * 0.14, 0.77); hang = p(k * 0.19, 0.36);
      limb(ctx, sh, mid(sh, hang).map(function (v, i) { return i ? v : v + k * 0.02 * H; }), hang, lw, arm);
    });
    // the coat with a darker right side
    coatPath(ctx, p);
    ctx.fillStyle = o.coat; ctx.fill();
    ctx.save(); coatPath(ctx, p); ctx.clip();
    ctx.fillStyle = tone(o.coat, -0.25); ctx.fillRect(x, foot - 1.1 * H, 0.3 * H, 1.1 * H);
    ctx.restore();
    // lighter collar
    ctx.strokeStyle = tone(o.coat, 0.3); ctx.lineWidth = 0.035 * H; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo.apply(ctx, p(-0.11, 0.8)); ctx.quadraticCurveTo.apply(ctx, p(0, 0.73).concat(p(0.11, 0.8)));
    ctx.stroke();
    // neck and head: hair, or skin under a hat
    var hc = p(0, 0.85), r = 0.08 * H;
    ctx.fillStyle = SKIN;
    ctx.beginPath(); ctx.ellipse(hc[0] - 0.08 * H, hc[1] + 0.005 * H, 0.016 * H, 0.026 * H, 0, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.ellipse(hc[0] + 0.08 * H, hc[1] + 0.005 * H, 0.016 * H, 0.026 * H, 0, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.arc(hc[0], hc[1], r, 0, TAU); ctx.fillStyle = o.hair || SKIN; ctx.fill();
    if (o.hair && o.long) {
      var bottom = p(0, 0.64);
      ctx.fillStyle = o.hair;
      ctx.fillRect(hc[0] - 0.095 * H, hc[1], 0.19 * H, bottom[1] - hc[1]);
      ctx.beginPath(); ctx.ellipse(bottom[0], bottom[1], 0.095 * H, 0.03 * H, 0, 0, TAU); ctx.fill();
    }
    // scarf round the neck, its tail hanging down the back
    ctx.fillStyle = o.scarf;
    ctx.fillRect(x - 0.05 * H, foot - 0.8 * H, 0.05 * H, 0.2 * H);
    ctx.fillStyle = tone(o.scarf, -0.2);
    ctx.beginPath(); ctx.ellipse(x, foot - 0.8 * H, 0.11 * H, 0.03 * H, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = o.scarf;
    ctx.beginPath(); ctx.ellipse(x, foot - 0.8 * H, 0.105 * H, 0.025 * H, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = tone(o.scarf, -0.2);
    for (var i = 0; i < 4; i++) ctx.fillRect(x - 0.05 * H + i * 0.0125 * H, foot - 0.6 * H, 0.006 * H, 0.025 * H);
    // hat: brim band and a dome, pom-pom on top
    if (o.hat) {
      var top = p(0, 0.87);
      ctx.fillStyle = o.brim;
      ctx.beginPath(); ctx.ellipse(top[0], top[1] + 0.005 * H, 0.1 * H, 0.03 * H, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = o.hat;
      ctx.beginPath(); ctx.arc(top[0], top[1], 0.095 * H, Math.PI, TAU); ctx.closePath(); ctx.fill();
      ctx.fillStyle = o.brim;
      ctx.beginPath(); ctx.ellipse(top[0], top[1] + 0.005 * H, 0.1 * H, 0.03 * H, 0, 0, TAU); ctx.fill();
      var pom = p(0, 0.98);
      ctx.fillStyle = o.pom;
      ctx.beginPath(); ctx.arc(pom[0], pom[1], (o.pomSize || 0.032) * H, 0, TAU); ctx.fill();
    }
    // raised arm with a mug, and the arms that reach to a point
    if (hi) {
      s = hi === 'L' ? -1 : 1;
      sh = p(s * 0.13, 0.77); var el = p(s * 0.26, 0.6), hd = p(s * 0.27, 0.74);
      limb(ctx, sh, mid(sh, el), el, lw, arm);
      limb(ctx, el, mid(el, hd), hd, lw, arm);
      mitten(ctx, hd, H, s, o.mitten);
      mug(ctx, p(s * 0.31, 0.79), H);
    }
    ['L', 'R'].forEach(function (key) {
      var side = key === 'L' ? -1 : 1, c, to;
      if (reach[key]) {
        to = reach[key];
        sh = p(side * 0.13, 0.77);
        c = mid(sh, to); c[1] += 0.06 * H; c[0] += side * 0.02 * H;
        limb(ctx, sh, c, to, lw, arm);
        mitten(ctx, to, H, side, o.mitten);
      } else if (hi !== key) {
        mitten(ctx, p(side * 0.19, 0.36), H, side, o.mitten);
      }
    });
  }

  // A small red mug at c (its centre) with two pale wisps of steam above it.
  function mug(ctx, c, H) {
    var w = 0.07 * H, hgt = 0.08 * H;
    ctx.fillStyle = RED;
    ctx.fillRect(c[0] - w / 2, c[1] - hgt / 2, w, hgt);
    ctx.fillStyle = WHITE;
    ctx.fillRect(c[0] - w / 2, c[1] - hgt / 2, w, 0.012 * H);
    ctx.strokeStyle = RED; ctx.lineWidth = 0.012 * H;
    ctx.beginPath(); ctx.arc(c[0] + w / 2, c[1], 0.02 * H, -Math.PI / 2, Math.PI / 2); ctx.stroke();
    ctx.save();
    ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 0.01 * H; ctx.lineCap = 'round';
    [-0.012, 0.012].forEach(function (dx) {
      ctx.beginPath();
      ctx.moveTo(c[0] + dx * H, c[1] - hgt / 2 - 0.02 * H);
      ctx.quadraticCurveTo(c[0] + (dx - 0.015) * H, c[1] - hgt / 2 - 0.05 * H, c[0] + dx * H, c[1] - hgt / 2 - 0.08 * H);
      ctx.stroke();
    });
    ctx.restore();
  }

  // The soft blue-grey shadow on the snow under a figure at x, ending at or above y = 0.
  function shadow(ctx, x, foot, h, rx) {
    ctx.fillStyle = SHADOW;
    ctx.beginPath(); ctx.ellipse(x, foot - 0.002 * h, rx, 0.012 * h, 0, 0, TAU); ctx.fill();
  }

  // A brown dog sitting on the snow, seen from behind: a round body, a round head with two ears, a curled tail and a
  // red collar. Its feet stand at foot; the whole dog is about 0.35 h tall.
  function dog(ctx, x, foot, h) {
    var body = [x, foot - 0.1 * h];
    ctx.save();
    ctx.strokeStyle = DOG; ctx.lineWidth = 0.022 * h; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x + 0.05 * h, foot - 0.05 * h);
    ctx.quadraticCurveTo(x + 0.16 * h, foot - 0.04 * h, x + 0.14 * h, foot - 0.17 * h); ctx.stroke();
    ctx.restore();
    ctx.fillStyle = DOG;
    ctx.beginPath(); ctx.ellipse(body[0], body[1], 0.07 * h, 0.1 * h, 0, 0, TAU); ctx.fill();
    ctx.save(); ctx.beginPath(); ctx.ellipse(body[0], body[1], 0.07 * h, 0.1 * h, 0, 0, TAU); ctx.clip();
    ctx.fillStyle = tone(DOG, -0.25); ctx.fillRect(x, foot - 0.2 * h, 0.08 * h, 0.2 * h);
    ctx.restore();
    ctx.fillStyle = DOG_DARK;
    ctx.beginPath(); ctx.ellipse(x - 0.04 * h, foot - 0.012 * h, 0.03 * h, 0.012 * h, 0, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.ellipse(x + 0.04 * h, foot - 0.012 * h, 0.03 * h, 0.012 * h, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = DOG_DARK;
    [-1, 1].forEach(function (k) {
      ctx.beginPath(); ctx.ellipse(x + k * 0.042 * h, foot - 0.292 * h, 0.02 * h, 0.036 * h, k * 0.35, 0, TAU); ctx.fill();
    });
    ctx.fillStyle = DOG;
    ctx.beginPath(); ctx.arc(x, foot - 0.25 * h, 0.058 * h, 0, TAU); ctx.fill();
    ctx.fillStyle = RED;
    ctx.beginPath(); ctx.ellipse(x, foot - 0.19 * h, 0.05 * h, 0.012 * h, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = GOLD;
    ctx.beginPath(); ctx.arc(x, foot - 0.178 * h, 0.008 * h, 0, TAU); ctx.fill();
  }

  // Variant 0: three adults side by side; the middle one holds a mug.
  function groupA(ctx, w, h) {
    var H = ADULT * h, f = FOOT * h;
    shadow(ctx, 0.22 * w, f, h, 0.2 * ADULT * h); shadow(ctx, 0.5 * w, f, h, 0.2 * ADULT * h); shadow(ctx, 0.78 * w, f, h, 0.2 * ADULT * h);
    person(ctx, 0.22 * w, f, H, { coat: RED, hat: GOLD, brim: WHITE, pom: WHITE, scarf: WHITE, mitten: GOLD });
    person(ctx, 0.5 * w, f, H, { coat: BLUE, hat: WHITE, brim: RED, pom: RED, scarf: RED, mitten: WHITE, mug: 'R' });
    person(ctx, 0.78 * w, f, H, { coat: GREEN, hat: RED, brim: WHITE, pom: WHITE, scarf: GOLD, mitten: GOLD });
  }

  // Variant 1: a couple with a child between them, the child's raised mittens held by the adults' inner hands.
  function groupB(ctx, w, h) {
    var H = ADULT * h, Hc = CHILD * h, f = FOOT * h, cx = 0.5 * w;
    var childL = [cx - 0.2 * Hc, f - 0.86 * Hc], childR = [cx + 0.2 * Hc, f - 0.86 * Hc];
    shadow(ctx, 0.25 * w, f, h, 0.2 * H); shadow(ctx, 0.75 * w, f, h, 0.2 * H); shadow(ctx, cx, f, h, 0.2 * Hc);
    person(ctx, 0.25 * w, f, H, { coat: VIOLET, hat: GOLD, brim: WHITE, pom: WHITE, scarf: WHITE, mitten: WHITE,
      reach: { R: childL } });
    person(ctx, 0.75 * w, f, H, { coat: RED, hat: WHITE, brim: GOLD, pom: GOLD, scarf: GOLD, mitten: GOLD,
      reach: { L: childR } });
    person(ctx, cx, f, Hc, { coat: GOLD, hat: RED, brim: WHITE, pom: WHITE, pomSize: 0.06, scarf: BLUE, mitten: RED,
      reach: { L: childL, R: childR } });
  }

  // Variant 2: two friends (green with a mug, orange with long hair) and a dog sitting at 0.86 w.
  function groupC(ctx, w, h) {
    var H = ADULT * h, f = FOOT * h;
    shadow(ctx, 0.3 * w, f, h, 0.2 * H); shadow(ctx, 0.62 * w, f, h, 0.2 * H);
    shadow(ctx, 0.86 * w, f, h, 0.1 * h);
    person(ctx, 0.3 * w, f, H, { coat: GREEN, hat: GOLD, brim: WHITE, pom: WHITE, scarf: WHITE, mitten: WHITE, mug: 'R' });
    person(ctx, 0.62 * w, f, H, { coat: ORANGE, hair: HAIR_DARK, long: true, scarf: BLUE, mitten: WHITE });
    dog(ctx, 0.86 * w, f, 1.25 * h);
  }

  function paint(ctx, w, h, o) {
    var v = o && o.variant;
    if (v === 1) groupB(ctx, w, h);
    else if (v === 2) groupC(ctx, w, h);
    else groupA(ctx, w, h);
  }

  art.wprops.people = { aspect: 1.6, variants: 3, paint: paint };
})(typeof globalThis !== 'undefined' ? globalThis : this);
