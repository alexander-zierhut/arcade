// src/art/winter/prop-snowman.js: the friendly snowman of the winter scene (docs/amendments/winter.md, section 5).
// Box x 0..w, y -h..0, stands on the ground line y = 0. Three snowballs stacked on x = 0.5 w (bottom r 0.3 w, middle
// r 0.22 w, head r 0.16 w), each a white-to-blue radial gradient with a blue-grey outline; coal eyes and a five-dot smile,
// a carrot nose, a red scarf with a fringed tail, a black top hat with a red band tilted 8 degrees, three coal buttons,
// twig arms (the right one holds a red mug with a white rim and two wisps of steam) and a soft ground shadow.
(function (root) {
  'use strict';
  var CM = root.CM = root.CM || {};
  var art = CM.art = CM.art || {};
  art.wprops = art.wprops || {};
  var TAU = Math.PI * 2;
  var WHITE = '#FFFFFF', SNOW_EDGE = '#B9CEE4', SNOW_MID = '#EEF5FB', OUTLINE = '#8FA9C6';
  var COAL = '#2A2A33', CARROT = '#FF8A2B', CARROT_DARK = '#D9601A';
  var SCARF = '#C2183A', SCARF_DARK = '#8E0F28', HAT = '#22222C', HAT_HI = '#3A3A4A';
  var TWIG = '#6B4226', MUG = '#C2183A';

  // A snowball: radial gradient with the highlight at upper left, clear blue-grey toward the lower right, blue-grey rim.
  function ball(ctx, h, cx, cy, r) {
    var hx = cx - 0.35 * r, hy = cy - 0.35 * r;
    var g = ctx.createRadialGradient(hx, hy, 0, hx, hy, 1.5 * r);
    g.addColorStop(0, WHITE); g.addColorStop(0.45, SNOW_MID); g.addColorStop(1, SNOW_EDGE);
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, TAU); ctx.fillStyle = g; ctx.fill();
    ctx.lineWidth = 0.008 * h; ctx.strokeStyle = OUTLINE; ctx.stroke();
  }

  // The soft blue-grey shadow on the snow under him; its lower edge stays 0.03 h below the ground line at most.
  function shadow(ctx, w, h) {
    ctx.fillStyle = 'rgba(30,50,95,0.32)';
    ctx.beginPath(); ctx.ellipse(0.5 * w, -0.005 * h, 0.4 * w, 0.005 * h, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = 'rgba(30,50,95,0.18)';
    ctx.beginPath(); ctx.ellipse(0.5 * w, -0.004 * h, 0.3 * w, 0.004 * h, 0, 0, TAU); ctx.fill();
  }

  // Twig arms, drawn before the balls so their roots hide under the middle ball.
  function arms(ctx, w, h) {
    ctx.save();
    ctx.strokeStyle = TWIG; ctx.lineCap = 'round';
    // left arm: up and out, with two side twigs
    ctx.lineWidth = 0.02 * h;
    ctx.beginPath(); ctx.moveTo(0.31 * w, -0.47 * h);
    ctx.quadraticCurveTo(0.18 * w, -0.5 * h, 0.06 * w, -0.64 * h); ctx.stroke();
    ctx.lineWidth = 0.012 * h;
    ctx.beginPath(); ctx.moveTo(0.18 * w, -0.53 * h); ctx.lineTo(0.15 * w, -0.61 * h); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0.105 * w, -0.585 * h); ctx.lineTo(0.09 * w, -0.53 * h); ctx.stroke();
    // right arm: out to the right, ending at the mug
    ctx.lineWidth = 0.02 * h;
    ctx.beginPath(); ctx.moveTo(0.66 * w, -0.46 * h);
    ctx.quadraticCurveTo(0.76 * w, -0.42 * h, 0.845 * w, -0.44 * h); ctx.stroke();
    ctx.restore();
  }

  // The red mug in the right hand, a white rim, a handle, a little hand and two pale steam wisps.
  function mug(ctx, w, h) {
    ctx.fillStyle = MUG;
    ctx.fillRect(0.85 * w, -0.5 * h, 0.07 * w, 0.09 * h);
    ctx.fillStyle = 'rgba(255,255,255,0.25)';
    ctx.fillRect(0.85 * w, -0.5 * h, 0.018 * w, 0.09 * h);
    ctx.strokeStyle = MUG; ctx.lineWidth = 0.009 * h;
    ctx.beginPath(); ctx.arc(0.92 * w, -0.455 * h, 0.02 * h, -Math.PI / 2, Math.PI / 2); ctx.stroke();
    ctx.fillStyle = WHITE;
    ctx.fillRect(0.85 * w, -0.5 * h, 0.07 * w, 0.012 * h);
    ctx.fillStyle = TWIG;
    ctx.beginPath(); ctx.arc(0.845 * w, -0.43 * h, 0.012 * h, 0, TAU); ctx.fill();
    ctx.save();
    ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 0.008 * h; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(0.87 * w, -0.515 * h);
    ctx.quadraticCurveTo(0.84 * w, -0.56 * h, 0.87 * w, -0.6 * h); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0.895 * w, -0.515 * h);
    ctx.quadraticCurveTo(0.925 * w, -0.56 * h, 0.895 * w, -0.6 * h); ctx.stroke();
    ctx.restore();
  }

  // Two coal eyes level with each other, a carrot nose pointing right and slightly down (darker underside), and a
  // smile of five coal dots on an arc under the nose line.
  function face(ctx, w, h) {
    var cy = -0.765 * h, i, a, sx, sy;
    ctx.fillStyle = COAL;
    [0.44 * w, 0.53 * w].forEach(function (ex) {
      ctx.beginPath(); ctx.arc(ex, cy, 0.027 * h, 0, TAU); ctx.fill();
    });
    ctx.fillStyle = WHITE;
    [0.44 * w, 0.53 * w].forEach(function (ex) {
      ctx.beginPath(); ctx.arc(ex + 0.007 * h, cy - 0.008 * h, 0.006 * h, 0, TAU); ctx.fill();
    });
    ctx.beginPath(); ctx.moveTo(0.585 * w, -0.735 * h); ctx.lineTo(0.585 * w, -0.71 * h); ctx.lineTo(0.715 * w, -0.7 * h);
    ctx.closePath(); ctx.fillStyle = CARROT; ctx.fill();
    ctx.beginPath(); ctx.moveTo(0.585 * w, -0.7225 * h); ctx.lineTo(0.585 * w, -0.71 * h); ctx.lineTo(0.715 * w, -0.7 * h);
    ctx.closePath(); ctx.fillStyle = CARROT_DARK; ctx.fill();
    ctx.fillStyle = COAL;
    for (i = 0; i < 5; i++) {
      a = (30 + i * 30) * Math.PI / 180;
      sx = 0.5 * w + 0.06 * w * Math.cos(a);
      sy = -0.735 * h + 0.06 * w * Math.sin(a);
      ctx.beginPath(); ctx.arc(sx, sy, 0.017 * h, 0, TAU); ctx.fill();
    }
  }

  // The red scarf at the neck: a wrapped band with a darker fold along its lower edge, and a tail with a fringe on the left.
  function scarf(ctx, w, h) {
    var i, x;
    ctx.fillStyle = SCARF;
    ctx.beginPath(); ctx.ellipse(0.5 * w, -0.625 * h, 0.17 * w, 0.035 * h, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = SCARF_DARK;
    ctx.beginPath(); ctx.ellipse(0.51 * w, -0.61 * h, 0.15 * w, 0.012 * h, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = SCARF;
    ctx.beginPath();
    ctx.moveTo(0.35 * w, -0.63 * h); ctx.lineTo(0.42 * w, -0.63 * h);
    ctx.lineTo(0.41 * w, -0.45 * h); ctx.lineTo(0.355 * w, -0.44 * h);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = SCARF_DARK;
    ctx.fillRect(0.36 * w, -0.52 * h, 0.05 * w, 0.008 * h);
    ctx.strokeStyle = SCARF_DARK; ctx.lineWidth = 0.007 * h; ctx.lineCap = 'round';
    for (i = 0; i < 4; i++) {
      x = (0.364 + i * 0.014) * w;
      ctx.beginPath(); ctx.moveTo(x, -0.445 * h); ctx.lineTo(x, -0.425 * h); ctx.stroke();
    }
  }

  // The black top hat: tilted 8 degrees around the brim centre, a red band, a curved brim and a little snow on the top.
  function hat(ctx, w, h) {
    var g;
    ctx.save();
    ctx.translate(0.5 * w, -0.85 * h); ctx.rotate(8 * Math.PI / 180);
    ctx.beginPath();
    ctx.moveTo(-0.095 * w, 0); ctx.lineTo(-0.09 * w, -0.1 * h);
    ctx.quadraticCurveTo(-0.085 * w, -0.12 * h, -0.06 * w, -0.12 * h);
    ctx.lineTo(0.06 * w, -0.12 * h);
    ctx.quadraticCurveTo(0.085 * w, -0.12 * h, 0.09 * w, -0.1 * h);
    ctx.lineTo(0.095 * w, 0); ctx.closePath();
    g = ctx.createLinearGradient(-0.1 * w, 0, 0.1 * w, 0);
    g.addColorStop(0, HAT); g.addColorStop(0.35, HAT_HI); g.addColorStop(1, HAT);
    ctx.fillStyle = g; ctx.fill();
    ctx.fillStyle = SCARF;
    ctx.fillRect(-0.095 * w, -0.036 * h, 0.19 * w, 0.02 * h);
    ctx.beginPath();
    ctx.moveTo(-0.2 * w, 0); ctx.quadraticCurveTo(0, -0.02 * h, 0.2 * w, 0);
    ctx.quadraticCurveTo(0, 0.03 * h, -0.2 * w, 0); ctx.closePath();
    ctx.fillStyle = HAT; ctx.fill();
    ctx.fillStyle = WHITE;
    ctx.beginPath(); ctx.ellipse(0.01 * w, -0.122 * h, 0.08 * w, 0.011 * h, 0, 0, TAU); ctx.fill();
    ctx.restore();
  }

  function paint(ctx, w, h) {
    var cx = 0.5 * w;
    shadow(ctx, w, h);
    arms(ctx, w, h);
    ball(ctx, h, cx, -0.23 * h, 0.3 * w);     // bottom ball
    ball(ctx, h, cx, -0.5 * h, 0.22 * w);     // middle ball
    ctx.fillStyle = COAL;                     // three coal buttons
    [-0.52, -0.46, -0.4].forEach(function (v) {
      ctx.beginPath(); ctx.arc(cx, v * h, 0.014 * h, 0, TAU); ctx.fill();
    });
    ball(ctx, h, cx, -0.72 * h, 0.16 * w);    // head
    face(ctx, w, h);
    scarf(ctx, w, h);
    hat(ctx, w, h);
    mug(ctx, w, h);
  }

  art.wprops.snowman = { aspect: 0.75, variants: 1, paint: paint };
})(typeof globalThis !== 'undefined' ? globalThis : this);
