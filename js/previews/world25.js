/* Pip & Bo - World page previews: World 25 Zombie Acres (25-1 Defend the Heart). See js/previews/preview-core.js.
   One evening on the farm: Pip hammers up the wall and Bo sets a turret while the sun goes down. Night: they come from both
   sides; Bo's shotgun and the turret hold the right, a brute pounds the left wall, and the Heart's blast throws them all
   back. Drawn with the level's own painters (ZFS the yard, ZFT blocks and heart, ZFC zombies, ZFW guns), posed by the clock. */
'use strict';

definePreview('Defend the Heart', {
  blurb: 'Chop, dig and build a fort before dark. Then hold off the zombies, wave after wave!',
  loop: 8, still: 4.55,
  draw(v, t) {
    const c = v.ctx, k = 0.43, GY = 420, cl = v.clamp, S = (a, b) => { const u = cl((t - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
    const night = S(2, 2.9) - S(7.5, 8), dusk = S(0.8, 2) - S(2.2, 3), sky = (L, a) => { if (a <= 0.01) return; c.globalAlpha = a; const g = c.createLinearGradient(0, 0, 0, 150); L.forEach((q, i) => g.addColorStop(i / (L.length - 1), q)); c.fillStyle = g; c.fillRect(-10, -10, 340, 200); c.globalAlpha = 1; };
    sky(['#5fb0d8', '#a8d6dc', '#f6e2ae'], 1); sky(['#5a3a7c', '#d8586a', '#ffb060'], Math.max(0, dusk)); sky(['#0b1640', '#1c3c78', '#4a7cb8'], night);
    if (night > 0.02) { c.globalAlpha = night; for (let i = 0; i < 26; i++) { c.fillStyle = '#e8f0ff'; v.circle(v.rand(i) * 320, v.rand(i + 40) * 74, 0.5 + v.rand(i + 9) * 0.6); c.fill(); } v.glow(66, 34, 34, '#bcd0ff', 0.6); c.fillStyle = '#eaf1ff'; v.circle(66, 34, 13); c.fill(); c.fillStyle = 'rgba(150,170,214,0.5)'; for (const [x, y, r] of [[61, 31, 3], [70, 38, 2.2], [69, 28, 1.6]]) { v.circle(x, y, r); c.fill(); } c.globalAlpha = 1; } else { const y = 34 + t * 22, q = c.createRadialGradient(296, y, 4, 296, y, 44); q.addColorStop(0, 'rgba(255,232,160,0.95)'); q.addColorStop(0.3, 'rgba(255,214,130,0.45)'); q.addColorStop(1, 'rgba(255,200,110,0)'); c.fillStyle = q; c.fillRect(240, y - 50, 90, 100); c.fillStyle = '#fff2c0'; v.circle(296, y, 11); c.fill(); }
    // the farm, by day and in the dark
    const X = 160 - 720 * k, Y = 146 - GY * k, shade = (fn, col) => q => { fn(q); q.setTransform(1, 0, 0, 1, 0, 0); q.globalCompositeOperation = 'source-atop'; q.fillStyle = col; q.fillRect(0, 0, q.canvas.width, q.canvas.height); q.globalCompositeOperation = 'source-over'; };
    const hills = q => { for (const [y, h, col] of [[340, 60, '#a89ab4'], [380, 50, '#c0a050']]) { q.fillStyle = col; q.beginPath(); q.moveTo(300, 440); for (let x = 300; x <= 1140; x += 20) q.lineTo(x, y - h * (0.5 + 0.5 * Math.sin(x * 0.011 + y))); q.lineTo(1140, 440); q.fill(); } for (let i = 0; i < 9; i++) Brush.tree(q, 340 + i * 96, 398 - (i % 3) * 8, 58 + (i % 4) * 8, { leaf: ZFS.FALL[i % 7] }, i + 3); };
    const both = (key, box, fn, col) => { v.pic(key, box, fn, X, Y, k); if (night > 0.02) v.pic(key + 'N', box, shade(fn, col), X, Y, k, { a: night }); };
    both('zfPvHl', [300, 240, 1140, 440], hills, 'rgba(24,40,92,0.66)'); both('zfPvYd', [320, 60, 1120, 440], q => ZFS.yard(q), 'rgba(22,34,80,0.5)');
    v.game(() => { c.save(); c.translate(X + 512 * k, Y + 186 * k); c.scale(k, k); c.rotate(t * 0.7854); ZFS.sails(c); c.restore(); });
    if (night > 0.1) { v.glow(160, Y + 372 * k, 40, '#ff9a3c', 0.55 * night); v.glow(160, Y + 250 * k, 20, '#ffb050', 0.7 * night); }
    // the ground
    const g = c.createLinearGradient(0, 146, 0, 180); g.addColorStop(0, v.c && night > 0.5 ? '#6a4632' : '#84573a'); g.addColorStop(1, '#4a3040'); c.fillStyle = g; c.fillRect(-10, 145, 340, 40); for (let i = 0; i < 26; i++) { c.fillStyle = i % 3 ? 'rgba(160,112,76,0.55)' : 'rgba(170,164,170,0.6)'; c.beginPath(); c.ellipse(v.rand(i + 70) * 320, 156 + v.rand(i + 90) * 24, 2 + v.rand(i) * 2.6, 1.6 + v.rand(i) * 1.2, i, 0, 6.3); c.fill(); } c.fillStyle = '#4c7a34'; c.fillRect(-10, 144, 340, 6); c.fillStyle = '#84b84c'; c.fillRect(-10, 143.4, 340, 3); for (let i = 0; i < 64; i++) { c.strokeStyle = i % 3 ? '#84b84c' : '#c9b552'; c.lineWidth = 0.9; c.beginPath(); c.moveTo(i * 5, 144.5); c.lineTo(i * 5 + v.rand(i) * 3 - 1, 140 - v.rand(i + 5) * 2.4); c.stroke(); } if (night > 0.02) { c.fillStyle = `rgba(20,24,64,${0.3 * night})`; c.fillRect(-10, 140, 340, 44); }
    const blast = t > 6.1 ? (t - 6.1) * 620 : 0, st = { heart: 100, charge: t < 6.1 ? S(3.2, 5.8) * 24 : 0, blasts: 0, phase: 'wave', heartFlash: 0, overT: 0 }, warm = night * 0.9;
    v.game(() => {
      c.save(); c.translate(X, Y); c.scale(k, k);
      // the wall on the left goes up, block by block; wood turns to stone
      const ic = (kind, x, y, at, up) => { if (t < at && t < 7.95) return; const pop = 1 + 0.35 * Math.max(0, 1 - (t - at) * 6) * (t > at ? 1 : 0), kd = up && t > up ? 'stone' : kind; c.save(); c.translate(x + 15, y + 15); c.scale(pop, pop); blitSprite(ZFT.icon(kd), -15, -15); c.restore(); };
      const hit = t > 3.9 && t < 6.1 ? Math.max(0, Math.sin((t - 3.9) * 7)) * 1.6 : 0; c.save(); c.translate(hit, 0); for (let i = 0; i < 5; i++) { ic('wood', 510, 390 - i * 30, -1 + (i > 1 ? 1.4 + (i - 1) * 0.36 : 0), 1.5 + i * 0.16); ic('metal', 540, 390 - i * 30, -1); } c.restore();
      for (let i = 0; i < 5; i++) { ic('stone', 930, 390 - i * 30, -1); if (i > 2) ic('crystal', 960, 390 - i * 30, -1); }
      const tur = t > 1.35; if (tur) { const a = night > 0.6 ? 0.42 : 0.1; blitSprite(ZFT.icon('stone'), 900, 330); ZFT.head(c, 915, 321, a, (t * 2.2) % 1 < 0.2 && t > 3.3 && t < 6 ? 1 : 0, 0); }
      ZFT.heart(st, t); c.restore();
    });
    v.glow(160, Y + 376 * k, 46, '#ff6a9a', 0.35 + 0.3 * warm);
    const at = (x, y) => [X + x * k, Y + y * k], hs = 1.0;
    // Pip on the left, Bo on the right
    const day = t < 2.4, sw = day ? Math.max(0, Math.sin(t * 14)) : 0, [px, py] = at(day ? 590 : 604, GY), face = -1; v.hero(0, px, py, { face, s: 0.52 * hs, mood: blast ? 'joy' : day ? 'happy' : 'grit', hands: [[-13, -12 - sw * 8], [-6, -10]] });
    const rec = [3.35, 4.1, 4.85, 5.5].map(q => (t > q ? Math.exp(-(t - q) * 9) : 0)).reduce((a, b) => Math.max(a, b), 0), set = t < 1.35, [bx, by] = at(t < 1.35 ? v.lerp(800, 868, S(0.2, 1.2)) : 872, GY); v.hero(1, bx, by, { face: 1, s: 0.52 * hs, vx: t < 1.2 && t > 0.2 ? 90 : 0, mood: blast ? 'joy' : day ? 'happy' : 'grit', pose: set ? 'carry' : undefined, hands: set ? undefined : [[8, -10], [18, -12]] });
    v.game(() => {
      c.save(); c.translate(X, Y); c.scale(k, k); const H = 1.16;
      const hold = (x, y, f, a, lv) => { c.save(); c.translate(x, y); c.scale(f * H, H); c.rotate(a); blitSprite(ZFW.gunPic(lv), 0, 0); c.restore(); };
      if (day) { c.save(); c.translate(574, 398); c.scale(-1.1, 1.1); c.rotate(-0.9 + sw * 1.5); ZFC.line(c, '#17111d', 5, 0, 4, 0, -20); ZFC.line(c, '#a4703e', 3, 0, 4, 0, -20); ZFC.solid(c, [[-7, -26], [8, -26], [8, -17], [-7, -17]], '#b8c4d2', { sharp: 1, d: 1 }); c.restore(); } else hold(592, 404, -1, 0.08, 1);
      if (set) { const s = Math.sin(t * 9); blitSprite(ZFT.icon('turret'), (bx - X) / k - 15, 338 + s); } else hold(884 - rec * 7, 405, 1, night > 0.6 ? -0.12 * rec : 0.2, 2);
      if (rec > 0.6) ZFW.flare(884 + 32, 401, 0, 'pellet', rec);
      // the dead: on the right they fall one after the other, on the left the brute pounds the wall
      const dead = [[0, 3.42, 1010, 'walker', 0], [1, 4.18, 1000, 'walker', 1], [2, 4.92, 1006, 'bucket', 3], [3, 9, 1040, 'walker', 4], [4, 9, 1078, 'walker', 2]];
      const one = (id, kind, look, x, o, f, die) => { if (die !== null && die > 1.3) return; const u = die === null ? 0 : die; c.save(); c.globalAlpha = 1 - cl((u - 0.8) * 2, 0, 1); if (die !== null) { ZFC.puppet({ x: x - f * Math.min(u, 0.8) * 90, y: GY + 4 - Math.max(0, Math.sin(Math.min(1, u / 0.7) * 3.14)) * 46, f, s: kind === 'brute' ? 1.3 : 1.2, L: kind === 'brute' ? ZFC.KIND.brute : ZFC.LOOK[look], rot: -Math.min(1.57, u * 3.2), flash: u < 0.08 ? 1 : 0, walk: 0, lean: -0.1, head: 0.2, jaw: 0.9, hands: [[14, -32], [-11, -28]], feet: [[7, -3], [-6, -3]] }); } else { c.translate(x, GY); c.scale(1.18, 1.18); ZFC.draw(Object.assign({ id, kind, look, px: 0, py: 0, face: f, t: t + id, flash: 0, rec: 0, stagger: 0, arm: 1, max: 1, act: { type: 'move', kind: 'walk', t: 0, dur: 1 } }, o, { px: 0 }), t); } c.restore(); };
      if (night > 0.3) {
        for (const [id, d, x1, kind, look] of dead) { const x0 = 1130 + id * 34, xb = Math.max(x1 - (id > 2 ? 40 * S(4.6, 6) : 0), x0 - (t - 2.6) * 74), rb = Math.abs(xb - 720) / 620 + 6.1, die = t > d ? t - d : t > rb ? t - rb : null; one(id, kind, look, xb, { walk: 0, act: { type: 'move', kind: 'walk', t: 0, dur: 1 } }, -1, die); }
        const rb = 6.1 + 230 / 620, bxx = Math.min(480, 330 + (t - 2.6) * 110); one(7, 'brute', 0, bxx, bxx >= 480 ? { act: { type: 'dig', tx: 1, ty: 0, t: 0 }, cy: 0, t: t * 0.62 } : {}, 1, t > rb ? t - rb : null); one(8, 'walker', 5, Math.min(438, 270 + (t - 2.6) * 92), {}, 1, t > rb + 0.08 ? t - rb - 0.08 : null);
      }
      for (let i = 0; i < 6; i++) { const q = 3.4 + i * 0.45, u = (t - q) / 0.16; if (u > 0 && u < 1 && t < 6) { const x = 930 + u * 110, y = 326 + u * 52; ZFC.line(c, 'rgba(255,220,130,0.9)', 3, x - 22, y - 10, x, y); } }
      if (blast) { c.globalCompositeOperation = 'lighter'; const q = cl(1 - blast / 900, 0, 1); for (const [w, a] of [[44, 0.25], [15, 0.6], [5, 1]]) { c.strokeStyle = `rgba(255,190,225,${a * q})`; c.lineWidth = w; circleOn(c, 720, 384, blast); c.stroke(); } }
      c.restore();
    });
    if (t > 1.5 && t < 2.3) v.label('Stone!', at(525, 0)[0], Y + 236 * k, 11, '#cfd6e6'); if (t > 6.1 && t < 7.1) v.label('Heart blast!', 160, 40, 17, '#ffc0dc'); if (t > 2.7 && t < 3.6) v.label('Wave 1', 160, 34, 17, '#ffe9c0');
    for (const [d, x] of [[3.42, 1010], [4.18, 1000], [4.92, 1006]]) { const u = (t - d) / 0.8; if (u > 0 && u < 1) { const [q, y] = at(x, 356 - u * 40); c.globalAlpha = 1 - u * u; c.fillStyle = '#7a4a08'; v.circle(q - 6, y, 3.6); c.fill(); c.fillStyle = '#ffc53d'; v.circle(q - 6, y - 0.5, 3); c.fill(); v.label('+2', q + 4, y + 3, 9, '#fff0c0'); c.globalAlpha = 1; } }
  },
});
