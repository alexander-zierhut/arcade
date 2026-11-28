// src/art/winter/tier7-eierpunsch.js: the winter T7 painter, Eierpunsch in a glazed blue Christmas-market boot mug
// (docs/amendments/winter.md), registered as CM.art.winter[7]. Browser file (Canvas 2D only, Safari 15 safe).
// paint(ctx, h, opts) receives a ctx already in AUTHORING coordinates (R-units, base at y = +0.45, the boot rises
// toward negative y); h = {glass: CM.art.glass, garnish: CM.art.garnish, kit: CM.art.wkit}; opts.icon = icon mode.
// The boot is opaque ceramic and not symmetric, so it is drawn with kit.ceramic, not with glass.paint.
(function (root) {
  'use strict';
  var CM = root.CM = root.CM || {};
  var art = CM.art = CM.art || {};
  art.winter = art.winter || {};

  var TAU = Math.PI * 2;
  var BLUE = '#2F7FCB', SOLE = '#1F5C99', HEEL = '#174A7E', DRINK = '#FFE89A';
  var WHITE = '#FFFFFF', SNOW_SHADE = '#D5E6F2';
  var CX = 0.14, RIM_Y = -1.55, RIM_RX = 0.68, CUFF_Y = -1.2, CINNAMON_COL = '#9A5B2E';
  var STICK = [0.0, -1.85, -0.3, -2.55];         // the cinnamon stick: low end (inside the cream) -> top end
  var CREAM = { x: CX, y: RIM_Y, rx: 0.56, h: 0.7 };

  /** The boot outline: one closed subpath, a slim shaft at the top right, a round generous toe to the left. */
  function traceBoot(c) {
    var ry = art.glass.K_RIM * RIM_RX;
    c.moveTo(CX + 0.68, RIM_Y);
    c.bezierCurveTo(0.80, -1.0, 0.77, -0.4, 0.78, 0.30);      // right wall down to the heel
    c.lineTo(0.78, 0.45);
    c.lineTo(-0.94, 0.45);                                     // the sole
    c.bezierCurveTo(-1.16, 0.45, -1.28, 0.32, -1.27, 0.10);   // round nose of the toe
    c.bezierCurveTo(-1.26, -0.12, -1.06, -0.27, -0.82, -0.27); // over the top of the toe
    c.bezierCurveTo(-0.62, -0.27, -0.50, -0.38, -0.50, -0.62); // the instep into the shaft
    c.bezierCurveTo(-0.50, -0.9, -0.54, -1.2, CX - 0.68, RIM_Y); // up the left wall
    c.ellipse(CX, RIM_Y, RIM_RX, ry, 0, Math.PI, 0, false);   // back half of the opening
    c.closePath();
  }

  /** Sole band, heel block and the glaze's lower shade, drawn inside the boot. */
  function paintSole(ctx) {
    ctx.beginPath(); ctx.rect(-1.5, 0.30, 3, 0.3); ctx.fillStyle = SOLE; ctx.fill();
    ctx.beginPath(); ctx.moveTo(-1.5, 0.30); ctx.lineTo(1.0, 0.30); ctx.lineWidth = 0.02;
    ctx.strokeStyle = 'rgba(180,220,255,0.4)'; ctx.stroke();
    ctx.beginPath(); ctx.rect(0.28, 0.18, 0.52, 0.29); ctx.fillStyle = HEEL; ctx.fill();
    ctx.beginPath(); ctx.rect(0.28, 0.18, 0.52, 0.035); ctx.fillStyle = 'rgba(255,255,255,0.14)'; ctx.fill();
  }

  /** Ceramic gloss: a long soft streak down the shaft's left side and glints on the toe. */
  function paintGloss(ctx, g) {
    var pts = [], i, y;
    for (i = 0; i <= 8; i++) { y = -1.12 + 0.62 * i / 8 + (i > 6 ? 0.05 : 0); pts.push([-0.37 - 0.02 * Math.sin(i / 8 * 3), y]); }
    g.streak(ctx, pts, 0.1, 0.5);
    ctx.beginPath(); ctx.moveTo(-1.12, 0.02); ctx.quadraticCurveTo(-1.0, -0.14, -0.8, -0.15);   // along the toe's top
    ctx.lineCap = 'round'; ctx.lineWidth = 0.05; ctx.strokeStyle = 'rgba(255,255,255,0.45)'; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(-1.15, 0.12, 0.035, 0.07, 0.25, 0, TAU);
    ctx.fillStyle = 'rgba(255,255,255,0.7)'; ctx.fill();
  }

  /** Lobes (circles) along the front arc of an ellipse at height y, from the left end round to the right end. */
  function lobes(c, y, rx, ry, n, r, front, phase) {
    var i, a, k;
    for (i = 0; i < n; i++) {
      k = i / (n - 1); a = front ? Math.PI * k : Math.PI + Math.PI * k;
      var rr = r * (1 + 0.14 * Math.sin(i * 2.7 + phase));
      c.moveTo(CX + Math.cos(a) * rx + rr, y + Math.sin(a) * ry);
      c.arc(CX + Math.cos(a) * rx, y + Math.sin(a) * ry, rr, 0, TAU);
    }
  }

  /** Paints the cuff shape in one style: the front band, the soft lobes along both edges and the ring round the rim. */
  function cuffShape(c, style, grow) {
    var ry = art.glass.K_RIM * RIM_RX, rx2 = RIM_RX + 0.05, ryL = ry * 1.04, ryU = ry * 1.08;
    c.fillStyle = style; c.strokeStyle = style;
    c.beginPath(); c.moveTo(CX - rx2, RIM_Y); c.lineTo(CX - rx2, CUFF_Y);
    c.ellipse(CX, CUFF_Y, rx2, ryL, 0, Math.PI, 0, true);
    c.lineTo(CX + rx2, RIM_Y); c.ellipse(CX, RIM_Y, rx2, ryU, 0, 0, Math.PI, false);
    c.closePath(); c.fill();
    c.beginPath();
    lobes(c, CUFF_Y, rx2, ryL, 21, 0.085 + grow, true, 0);             // the fluffy lower edge, wrapping the front
    lobes(c, RIM_Y, rx2, ryU, 17, 0.07 + grow, true, 1.3);             // the upper edge in front ...
    lobes(c, RIM_Y, rx2, ryU, 13, 0.07 + grow, false, 2.1);            // ... and round the back
    c.fill();
    c.beginPath(); c.ellipse(CX, RIM_Y, rx2, ryU, 0, 0, TAU); c.lineWidth = 0.14 + 2 * grow; c.stroke();
  }

  /** The white fur cuff: one soft band of overlapping lobes, blue-grey toward the bottom and the right. */
  function paintCuff(ctx) {
    var ry = art.glass.K_RIM * RIM_RX, gr, i, a, x, y;
    ctx.save(); ctx.lineJoin = 'round';
    cuffShape(ctx, 'rgba(84,118,150,0.9)', 0.015);                    // outline: the same shape, slightly larger
    gr = ctx.createLinearGradient(0, RIM_Y - 0.1, 0, CUFF_Y + ry + 0.1);
    gr.addColorStop(0, WHITE); gr.addColorStop(0.4, '#FAFDFF'); gr.addColorStop(0.75, '#DDEAF4'); gr.addColorStop(1, '#BCD2E4');
    cuffShape(ctx, gr, 0);
    ctx.lineCap = 'round'; ctx.lineWidth = 0.02; ctx.strokeStyle = 'rgba(130,165,198,0.3)';
    for (i = 0; i < 12; i++) {                                        // a few soft fur strands curling down the band
      a = Math.PI * (0.08 + 0.84 * i / 11); x = CX + Math.cos(a) * (RIM_RX + 0.03); y = RIM_Y + Math.sin(a) * ry * 1.08 + 0.05;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 0.03 * (i % 2 ? 1 : -1), y + 0.08, x + 0.01, y + 0.14 + 0.03 * (i % 3));
      ctx.stroke();
    }
    ctx.restore();
  }

  function paint(ctx, h, opts) {
    var g = h.glass, gar = h.garnish, kit = h.kit, icon = !!(opts && opts.icon), gr;
    var rnd = g.rngFor(7), ry = g.K_RIM * RIM_RX;

    // a. the white handle on the right, behind the shaft
    kit.handle(ctx, { x: 0.8, top: -1.0, bottom: -0.25, out: 0.4, color: WHITE });

    // b. the glazed boot
    kit.ceramic(ctx, traceBoot, BLUE, 0.95);

    // c. inside the boot: sole, snowflakes, gloss
    g.withClip(ctx, traceBoot, function () {
      paintSole(ctx);
      kit.snowflake(ctx, 0.36, -0.68, 0.17, 0.95, 8);
      kit.snowflake(ctx, -0.1, -0.46, 0.14, 0.9, 20);
      kit.snowflake(ctx, 0.5, -0.24, 0.13, 0.9, 0);
      kit.snowflake(ctx, -0.8, 0.06, 0.11, 0.9, 15);
      paintGloss(ctx, g);
      ctx.beginPath(); ctx.ellipse(CX, CUFF_Y + 0.07, RIM_RX + 0.03, g.K_RIM * RIM_RX * 1.04, 0, 0, Math.PI);   // the cuff's shadow on the shaft
      ctx.lineWidth = 0.13; ctx.strokeStyle = 'rgba(8,35,85,0.32)'; ctx.stroke();
    });

    // d. the opening, filled with the drink (a faint shadow of the cuff along the back)
    ctx.beginPath(); ctx.ellipse(CX, RIM_Y, RIM_RX - 0.04, ry - 0.02, 0, 0, TAU);
    gr = ctx.createLinearGradient(0, RIM_Y - ry, 0, RIM_Y + ry);
    gr.addColorStop(0, '#E9C770'); gr.addColorStop(0.4, DRINK); gr.addColorStop(1, '#FFF3C2');
    ctx.fillStyle = gr; ctx.fill();

    // e. the white fur cuff round the top of the shaft
    paintCuff(ctx);

    // f. the cinnamon stick (its low end hides under the cream), the cream, its specks, the steam
    kit.cinnamon(ctx, STICK[0], STICK[1], STICK[2], STICK[3], 0.1);
    kit.cream(ctx, CREAM.x, CREAM.y, CREAM.rx, CREAM.h);
    gar.specks(ctx, 8, { cx: CX, cy: RIM_Y - 0.12, rx: 0.38, ry: 0.22, a0: 200, a1: 340 },
      [0.035, 0.02, 0.03, 0.025], CINNAMON_COL, rnd);
    if (!icon) {
      kit.steam(ctx, -0.5, -2.05, 0.5, { n: 1, w: 0, alpha: 0.5 });
      kit.steam(ctx, 0.78, -2.0, 0.5, { n: 1, w: 0, alpha: 0.5 });
    }
  }

  art.winter[7] = {
    key: BLUE,
    name: 'Eierpunsch',
    top: 3.1,                                    // sprite bounds above the anchor (authoring top -2.65, plus 0.45)
    paint: paint,
    particles: [{ shape: 'circle', color: BLUE }, { shape: 'circle', color: WHITE }, { shape: 'circle', color: DRINK }]
  };
  if (typeof module === 'object' && module && module.exports) module.exports = art.winter[7];
})(typeof globalThis !== 'undefined' ? globalThis : this);
