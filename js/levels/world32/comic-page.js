/* Pip & Bo - World 32 Superhero City: the artist's table with the comic page on it (Dec 2026, the redraw). Pictures only;
   comic-book.js turns the pages.

     HEROCITY.pageArt.desk(ph)            the table, its lamp light, brushes, ink and mug, round a page 960 wide and ph high
     HEROCITY.pageArt.sheet(n, ph, spots, PW, PH)   the art board: tape, printed masthead, empty panel frames
     HEROCITY.pageArt.sketch(mode, k)     panel k (0..3) of a level as blue pencil lines, 422 x 238, its own 0, 0
     HEROCITY.pageArt.brush(x, y, a)      the inker's brush, its tip at x, y */
'use strict';

(() => {
  const K = HEROCITY, I = INKER, INK = K.INK, TAU = Math.PI * 2, hs = I.hs, PW = 422.4, PH = 237.6;
  const poly = I.poly = I.poly || (p => () => { ctx.beginPath(); p.forEach((q, i) => (i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]))); ctx.closePath(); });
  const fonts = () => (typeof document !== 'undefined' && document.fonts && document.fonts.check && document.fonts.check('20px Bangers') ? 'f' : '');
  const at = (x, y, r, fn) => { ctx.save(); ctx.translate(x, y); ctx.rotate(r); fn(); ctx.restore(); };
  const shade = (x, y, r, fn) => at(x + 6, y + 8, r, () => { fn(); ctx.fillStyle = 'rgba(14,8,10,0.5)'; ctx.fill(); });
  const bar = (x0, x1, w0, w1) => poly([[x0, -w0], [x1, -w1], [x1, w1], [x0, w0]]);

  // a sable brush: black handle, brass ferrule, a wet tip at 0, 0 (it lies along +x)
  function brushP() {
    I.shape(bar(64, 190, 5.4, 2.2), '#8c2f2a', { lw: 2, sh: 4 }); I.shape(bar(34, 66, 4.6, 5.6), '#d2a13c', { lw: 2, sh: 4 }); I.lines([[44, -5, 44, 5], [50, -5, 50, 5]], 1.2, { a: 1, b: 1 });
    I.shape(() => { ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(14, -7, 35, -4.6); ctx.lineTo(35, 4.6); ctx.quadraticCurveTo(14, 7, 0, 0); ctx.closePath(); }, '#2a1c1a', { lw: 1.6, sh: 2 }); I.lines([[12, -2, 32, -2.6]], 1.4, { col: '#8d6a58' });
    I.lines([[74, -2.8, 180, -1]], 1.5, { col: 'rgba(255,240,220,0.6)' });
  }
  function pencilP(col) {
    I.shape(bar(16, 150, 5, 5), col, { lw: 2, sh: 3.4 }); I.lines([[16, -1.4, 150, -1.4], [16, 1.8, 150, 1.8]], 0.9, { a: 1, b: 1, col: I.dk(col, 0.4) }); I.shape(bar(150, 162, 5, 5), '#c9c4b8', { lw: 2, sh: 3 }); I.shape(() => { rr(162, -5, 12, 10, 3); }, '#c8787a', { lw: 2, sh: 3 });
    I.shape(poly([[0, 0], [16, -5], [16, 5]]), '#ecd2a0', { lw: 1.8, sh: 2 }); I.fill(poly([[0, 0], [6, -1.9], [6, 1.9]]), '#2b3f6c');
  }
  const K0 = {};
  K0.desk = ph => K.put('pgdesk' + ph, 0, 0, [-150, -60, 1110, ph + 60], () => {
    const x0 = -150, y0 = -60, w = 1260, h = ph + 120, wood = '#5e3a28';
    ctx.fillStyle = wood; ctx.fillRect(x0, y0, w, h);
    // boards with a grain that flows round its knots
    for (let b = 0; b < 6; b++) {
      const by = y0 + b * h / 6, bh = h / 6, c = I.mix(wood, b % 2 ? '#74492f' : '#4a2c22', 0.35 + 0.3 * hs(b)); ctx.fillStyle = c; ctx.fillRect(x0, by, w, bh);
      const kx = x0 + 60 + hs(b * 3) * (w - 120), ky = by + bh * (0.35 + 0.3 * hs(b + 9)), L = [];
      for (let i = 0; i < 11; i++) { const y = by + 6 + i * (bh - 8) / 11; let px = x0; for (let q = 1; q <= 9; q++) { const X = x0 + q * w / 9, bend = X0 => { const d = (X0 - kx) / 46, s = y < ky ? -1 : 1; return s * 9 * Math.exp(-d * d) * Math.max(0, 1 - Math.abs(y - ky) / 50); }; L.push([px, y + bend(px) + Math.sin(px * 0.01 + b + i) * 2, X, y + bend(X) + Math.sin(X * 0.01 + b + i) * 2]); px = X; } }
      I.lines(L, 1.3, { a: 0.9, b: 0.9, col: I.dk(c, 0.45), seed: b + 3, wob: 0.8 }); I.fill(() => { ctx.beginPath(); ctx.ellipse(kx, ky, 10, 5, 0, 0, TAU); }, I.dk(c, 0.5)); I.ink(() => { ctx.beginPath(); ctx.ellipse(kx, ky, 16, 9, 0, 0, TAU); }, 1.2, { col: I.dk(c, 0.5) });
      if (b) { ctx.fillStyle = INK; ctx.fillRect(x0, by - 1.4, w, 2.8); ctx.fillStyle = 'rgba(255,224,180,0.2)'; ctx.fillRect(x0, by + 1.4, w, 1.4); }
    }
    // the ring a mug left, drops of ink
    ctx.strokeStyle = 'rgba(28,14,12,0.4)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(-44, ph * 0.86, 27, 26, 0, 0.5, 5.6); ctx.stroke(); I.spots(-140, ph * 0.3, 130, 120, 16, 'rgba(20,14,22,0.8)', { r: 2.8 }); I.spots(970, ph * 0.6, 120, 140, 14, 'rgba(20,14,22,0.8)', { r: 2.4 });
    // lamp light from the upper left, dark in the far corners
    const g = ctx.createRadialGradient(140, 40, 60, 330, 220, 980); g.addColorStop(0, 'rgba(255,214,140,0.34)'); g.addColorStop(0.45, 'rgba(255,200,130,0.06)'); g.addColorStop(1, 'rgba(16,8,24,0.62)'); ctx.fillStyle = g; ctx.fillRect(x0, y0, w, h);
    I.tone(x0, y0, x0 + w, y0 + h, 'rgba(18,8,20,0.5)', (x, y) => clamp(Math.hypot(x - 200, y - 100) / 1150 - 0.42, 0, 0.6), { cell: 6 });
    // left: an ink bottle and two brushes; right: pencils, a rubber, a mug of tea
    const by = ph * 0.2; shade(-46, by, 0, () => circle(0, 0, 30)); I.shape(() => circle(-46, by, 30), '#2b3a4c', { lw: 2.8, sh: 10 }); I.shape(() => circle(-46, by, 19), '#11141f', { lw: 2.4, sh: 0 }); I.fill(() => { ctx.beginPath(); ctx.ellipse(-50, by - 6, 8, 4, -0.4, 0, TAU); }, '#5c7390'); I.lines([[-68, by - 10, -62, by - 20, -50, by - 25]], 3, { q: true, col: 'rgba(255,255,255,0.65)' });
    for (const [x, y, r] of [[-22, ph * 0.38, 1.83], [-62, ph * 0.42, 1.44]]) { shade(x, y, r, bar(0, 190, 3, 3)); at(x, y, r, brushP); }
    for (const [x, y, r, c] of [[1034, ph * 0.13, 1.72, '#d2a13c'], [1000, ph * 0.2, 1.42, '#3f6f78']]) { shade(x, y, r, bar(0, 174, 4, 4)); at(x, y, r, () => pencilP(c)); }
    shade(1010, ph * 0.56, 0.3, () => rr(-20, -12, 40, 24, 5)); at(1010, ph * 0.56, 0.3, () => { I.shape(() => rr(-20, -12, 40, 24, 5), '#e3d3cf', { lw: 2.4, sh: 6 }); I.shape(() => rr(-20, -12, 22, 24, 4), '#40658f', { lw: 2.2, sh: 6 }); });
    const mx = 1026, my = ph * 0.8; shade(mx, my, 0, () => circle(0, 0, 46)); I.ink(() => { ctx.beginPath(); ctx.ellipse(mx - 44, my + 26, 20, 15, 2.5, 0, TAU); }, 12, { even: true, wob: 0 }); ctx.strokeStyle = '#a8433a'; ctx.lineWidth = 7; ctx.beginPath(); ctx.ellipse(mx - 44, my + 26, 20, 15, 2.5, 0, TAU); ctx.stroke(); I.shape(() => circle(mx, my, 45), '#a8433a', { lw: 3, sh: 12 }); I.shape(() => circle(mx, my, 36), '#5a2f1c', { lw: 2.4, sh: 9, sc: '#341810' }); I.fill(() => { ctx.beginPath(); ctx.ellipse(mx - 10, my - 13, 13, 6, -0.6, 0, TAU); }, 'rgba(255,226,180,0.45)');
  }, 1.3);

  K0.sheet = (n, ph, spots, def, code) => K.put('pgsheet' + code + ph + fonts(), 0, 0, [-14, -14, 986, ph + 26], () => {
    ctx.fillStyle = 'rgba(16,8,14,0.55)'; poly([[14, 12], [974, 16], [978, ph + 16], [16, ph + 18]])(); ctx.fill();
    I.shape(poly([[6, 5], [964, 3], [966, ph + 5], [7, ph + 7]]), '#d9cba8', { lw: 2, sh: 0 }); I.shape(poly([[0, 0], [960, 0], [960, ph], [0, ph]]), '#fbf3df', { lw: 2.2, sh: 0 });
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, 960, ph); ctx.clip();
    I.spots(0, 0, 960, ph, 420, 'rgba(150,116,70,0.22)', { r: 1.1 }); I.dry(0, 0, 960, ph, 'rgba(160,130,86,0.13)', { n: 90, len: 60, ang: 0.4 }); I.tone(0, 0, 960, ph, 'rgba(150,104,60,0.28)', (x, y) => Math.max(0, 0.34 - Math.min(x, 960 - x, y, ph - y) / 60), { cell: 5 });
    // the board's own blue guide lines, and the artist's marks in the margin
    const bl = 'rgba(92,140,196,0.55)', X0 = spots[0].x - 16, X1 = 960 - X0, Y0 = spots[0].y - 14, Y1 = spots[n - 1].y + PH + 14; I.lines([[X0, 4, X0, ph - 4], [X1, 4, X1, ph - 4], [8, Y0, 952, Y0], [8, Y1, 952, Y1]], 1, { a: 1, b: 1, col: bl, wob: 0.3 });
    for (let i = 0; i < 9; i++) I.lines([[X0 - 7, Y0 + 20 + i * 58, X0, Y0 + 20 + i * 58], [X1, Y0 + 20 + i * 58, X1 + 7, Y0 + 20 + i * 58]], 1, { a: 1, b: 1, col: bl }); for (const [x, y] of [[X0 - 14, Y1 + 8], [X1 + 14, Y1 + 8]]) { I.lines([[x - 6, y, x + 6, y], [x, y - 6, x, y + 6]], 1, { a: 1, b: 1, col: bl }); I.ink(() => circle(x, y, 3.6), 0.9, { col: bl, wob: 0 }); }
    // the masthead: printed, with the city along its foot
    const mx = spots[0].x - 3, mw = 960 - mx * 2, my = 15, mh = 53; I.shape(poly([[mx, my], [mx + mw, my], [mx + mw, my + mh], [mx, my + mh]]), '#a8332e', { lw: 0, sh: 0, tone: false }); ctx.save(); ctx.beginPath(); ctx.rect(mx, my, mw, mh); ctx.clip();
    for (let k = 0; k < 40; k++) { const a = k / 40 * TAU, w = 0.035; ctx.fillStyle = '#b9443a'; ctx.beginPath(); ctx.moveTo(mx + 210, my + 70); ctx.lineTo(mx + 210 + Math.cos(a - w) * 900, my + 70 + Math.sin(a - w) * 900); ctx.lineTo(mx + 210 + Math.cos(a + w) * 900, my + 70 + Math.sin(a + w) * 900); ctx.fill(); }
    { const P = [[mx - 4, my + mh + 4]]; let x = mx - 4, i = 0; while (x < mx + mw + 4) { const w = 13 + hs(i * 3.3) * 22, h = 7 + hs(i * 7.7 + 1) * 21; P.push([x, my + mh - h], [x + w, my + mh - h]); x += w; i++; } P.push([mx + mw + 4, my + mh + 4]); I.fill(P, '#5c1a26'); } I.tone(mx, my, mx + mw, my + mh, 'rgba(60,8,24,0.55)', (x, y) => clamp((y - my) / mh - 0.35, 0, 0.7), { cell: 4.5 }); ctx.restore(); I.ink(() => { ctx.beginPath(); ctx.rect(mx, my, mw, mh); }, 3.4, { wob: 0.5, even: true });
    // the title in letters with a thick side, the issue on a yellow corner
    const t = (def.name + '!').toUpperCase(); let fs = 42; ctx.font = K.disp(fs); fs = Math.min(fs, fs * (mw - 230) / ctx.measureText(t).width); ctx.save(); ctx.translate(mx + 20, my + mh / 2 + 2); ctx.font = K.disp(fs); ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.fillStyle = ctx.strokeStyle = INK; ctx.lineWidth = 7; for (let i = 6; i >= 0; i--) ctx.strokeText(t, i * 0.8, i); for (let i = 6; i > 0; i--) { ctx.fillStyle = '#7a4a16'; ctx.fillText(t, i * 0.6, i * 0.75); }
    const g = ctx.createLinearGradient(0, -fs / 2, 0, fs / 2); g.addColorStop(0, '#fbe08a'); g.addColorStop(0.5, '#f3c64c'); g.addColorStop(1, '#e2912e'); ctx.fillStyle = g; ctx.fillText(t, 0, 0); ctx.restore();
    at(mx + mw - 96, my + mh / 2 + 1, 0.02, () => { ctx.fillStyle = INK; ctx.fillRect(-81, -17, 168, 42); I.shape(poly([[-84, -21], [84, -21], [84, 21], [-84, 21]]), '#efc248', { lw: 2.6, sh: 0 }); I.tone(-84, -21, 84, 21, 'rgba(190,100,30,0.5)', (x, y) => clamp(y / 60 + 0.1, 0, 0.6), { cell: 4 }); K.word('Superhero City', 0, -8, 18, INK, { lw: 0 }); ctx.font = K.body(12); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = INK; ctx.fillText('No. ' + code, 0, 10); });
    // the frames, ruled in ink, their corners overshooting a little
    for (const p of spots) { ctx.fillStyle = '#fffaf0'; ctx.fillRect(p.x, p.y, PW, PH); I.lines([[p.x - 7, p.y - 2, p.x + PW + 6, p.y - 2], [p.x - 5, p.y + PH + 2, p.x + PW + 7, p.y + PH + 2], [p.x - 2, p.y - 6, p.x - 2, p.y + PH + 7], [p.x + PW + 2, p.y - 7, p.x + PW + 2, p.y + PH + 5]], 4.6, { a: 0.7, b: 0.7, wob: 0.4 }); }
    ctx.restore();
    // held down with strips of tape
    for (const [x, y, r] of [[6, 4, -0.72], [954, 5, 0.74], [5, ph - 4, 0.7], [955, ph - 5, -0.76]]) at(x, y, r, () => { ctx.fillStyle = 'rgba(16,8,14,0.3)'; ctx.fillRect(-32, -7, 66, 20); const P = [[-34, -10], [34, -10]]; for (let i = 0; i <= 5; i++) P.push([34 - (i % 2) * 3, -10 + i * 4]); for (let i = 5; i >= 0; i--) P.push([-34 + (i % 2) * 3, -10 + i * 4]); I.shape(P, 'rgba(232,212,160,0.94)', { lw: 1.3, sh: 0, tone: false }); I.lines([[-24, -9, -20, 9], [6, -9, 3, 9], [22, -9, 25, 9]], 0.8, { col: 'rgba(130,100,50,0.4)' }); });
  }, 1.9);
  K0.brush = (x, y, a) => K.put('pgbrush', x, y, [-6, -14, 200, 14], brushP, 2, 1, 1, a);

  /* ---------- the pencils ---------- */
  const BL = '#7ea3d2', B2 = '#4f78b4';
  let sd = 1;
  // a line gone over twice with a loose hand, running on a little past its ends
  const ln = (a, w = 1.3, col = B2) => { const L = []; for (const p of a) { const q = p.length > 4, n = p.length, dx = p[n - 2] - p[0], dy = p[n - 1] - p[1], l = Math.hypot(dx, dy) || 1, ex = q ? 0 : 5 / l; for (const j of [0, 1]) { const o = () => (hs(sd++) - 0.5) * (j ? 3 : 1.2); const s = [p[0] - dx * ex * (0.4 + j) + o(), p[1] - dy * ex * (0.4 + j) + o(), ...p.slice(2, n - 2).map(v => v + o()), p[n - 2] + dx * ex * (1 - j * 0.5) + o(), p[n - 1] + dy * ex * (1 - j * 0.5) + o()]; L.push(s); } } const a2 = L.filter(s => s.length > 4), a1 = L.filter(s => s.length === 4); if (a1.length) I.lines(a1, w, { a: 0.3, b: 0.2, col, wob: 0.8, seed: sd }); if (a2.length) I.lines(a2, w, { q: true, a: 0.3, b: 0.2, col, wob: 0.6, seed: sd }); };
  const bx = (x, y, w, h, c) => ln([[x, y, x + w, y], [x + w, y, x + w, y + h], [x + w, y + h, x, y + h], [x, y + h, x, y]], 1.2, c);
  const ro = (x, y, r, s = 1, c) => ln([[x - r, y, x - r, y - r * s, x, y - r * s], [x, y - r * s, x + r, y - r * s, x + r, y], [x + r, y, x + r, y + r * s, x, y + r * s], [x, y + r * s, x - r, y + r * s, x - r, y]], 1.2, c);
  const rays = (x, y, n = 18, r0 = 26, w = 0.9) => ln(Array.from({ length: n }, (_, i) => { const a = i / n * TAU + 0.1; return [x + Math.cos(a) * r0, y + Math.sin(a) * r0, x + Math.cos(a) * 470, y + Math.sin(a) * 470]; }), w, BL);
  const shd = (x, y, w, h, ang = -0.9, gap = 6) => { ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip(); const L = []; for (let i = -h; i < w + h; i += gap) L.push([x + i, y - 2, x + i - h * 0.8, y + h + 2]); I.lines(L, 0.9, { a: 0.4, b: 0.1, col: BL, wob: 0.5, seed: sd++ }); ctx.restore(); };
  // a hero in construction lines: an egg with a cross on it, sticks for limbs, a sweep for the cape. p: how far it leans, arm
  function fig(id, x, y, s, f = 1, o = {}) {
    at(x, y, (o.lean || 0) * f, () => { ctx.scale(s * f, s);
      ro(0, -26, 15, id ? 1.05 : 1.12, B2); ln([[-14, -28, 0, -24, 14, -28], [0, -43, 5, -26, 1, -10]], 1, BL); ro(5, -29, 4, 1.1, B2); ro(12, -29, 3, 1.2, B2); ln([[-14, -34, 2, -30, 16, -34]], 1);
      if (id) { ro(-9, -43, 4.4, 1, B2); ro(8, -44, 4.4, 1, B2); } else ln([[0, -42, 1, -50, -2, -54], [-2, -54, -14, -60, -16, -50], [-2, -54, 10, -62, 14, -53]], 1.2);
      const A = o.arm || [18, -34], B = o.arm2 || [-16, -12]; ln([[11, -22, A[0] * 0.7, A[1] * 0.8 - 2, A[0], A[1]], [-11, -22, B[0], B[1] - 6, B[0], B[1]]], 1.3); ro(A[0], A[1], 3.6, 1, B2); ro(B[0], B[1], 3.6, 1, B2);
      const L = o.run ? [[14, -2], [-15, -4]] : [[7, 0], [-6, 0]]; ln([[5, -12, 9, -6, L[0][0], L[0][1]], [-5, -12, -6, -6, L[1][0], L[1][1]], [L[0][0], L[0][1], L[0][0] + 7, L[0][1]], [L[1][0], L[1][1], L[1][0] + 7, L[1][1]]], 1.3);
      ln([[-9, -34, -30, -34, o.run ? -44 : -26, o.run ? -26 : -2], [-8, -14, -20, -12, o.run ? -40 : -20, o.run ? -14 : 0]], 1.2); });
  }
  const town = (y, a, b, n = 9, s = 1) => { for (let i = 0; i < n; i++) { const w = PW / n * 1.04, x = i * PW / n - 4, h = a + hs(i * 5.1 + s) * (b - a); bx(x, y - h, w * 0.86, h, BL); for (let j = 0; j < 3; j++) ln([[x + 6, y - h + 12 + j * 14, x + w * 0.7, y - h + 12 + j * 14]], 0.8, BL); if (hs(i + s) > 0.6) ln([[x + w * 0.4, y - h, x + w * 0.4, y - h - 22]], 1, BL); } };
  const cars = (x, y, n, w = 128, h = 56) => { for (let i = 0; i < n; i++) { const X = x + i * (w + 10); bx(X, y, w, h); for (let j = 0; j < 3; j++) bx(X + 12 + j * 38, y + 13, 26, 20, BL); for (const q of [24, w - 24]) ro(X + q, y + h + 5, 8, 1); } ln([[0, y + h + 14, PW, y + h + 14], [0, y + h + 18, PW, y + h + 18]], 1.1); };
  const pier = (x, y, h) => { ln([[x - 10, y, x - 10, y + h], [x + 10, y, x + 10, y + h]], 1.2); for (let i = 0; i < 4; i++) ln([[x - 10, y + i * h / 4, x + 10, y + (i + 1) * h / 4], [x + 10, y + i * h / 4, x - 10, y + (i + 1) * h / 4]], 0.9, BL); };
  const gap = (y, x0, x1) => { ln([[0, y, x0, y], [x0, y, x0 - 9, y + 8], [x0 - 9, y + 8, x0 + 3, y + 16], [0, y + 16, x0 + 3, y + 16], [x1, y, PW, y], [x1, y, x1 + 8, y + 8], [x1 + 8, y + 8, x1 - 3, y + 16], [x1 - 3, y + 16, PW, y + 16]], 1.4); shd(0, y + 2, x0 - 6, 13); shd(x1 + 8, y + 2, PW - x1, 13); };
  const hang = (x0, y0, x1, y1, x2, y2, deck) => { ln([[x0, y0, x1, y1, x2, y2]], 1.4); const L = []; for (let i = 1; i < 12; i++) { const u = i / 12, v = 1 - u, X = v * v * x0 + 2 * v * u * x1 + u * u * x2, Y = v * v * y0 + 2 * v * u * y1 + u * u * y2; if (Y < deck - 4) L.push([X, Y, X, deck]); } ln(L, 0.8, BL); };
  const bus = (x, y, s = 1) => { bx(x, y - 46 * s, 104 * s, 40 * s); for (let i = 0; i < 4; i++) bx(x + (8 + i * 23) * s, y - 39 * s, 17 * s, 14 * s, BL); for (const q of [22, 82]) ro(x + q * s, y - 5 * s, 8 * s, 1); };
  const waves = (y, n = 4) => { for (let j = 0; j < n; j++) { const L = []; for (let i = 0; i < 9; i++) { const x = i * 52 - (j % 2) * 26; L.push([x, y + j * 13, x + 13, y + j * 13 - 9, x + 26, y + j * 13], [x + 26, y + j * 13, x + 39, y + j * 13 + 5, x + 52, y + j * 13]); } ln(L, 1, BL); } };
  const bird = (x, y, s, f = 1) => at(x, y, 0, () => { ctx.scale(s * f, s); ro(0, -26, 14, 1.3); ro(8, -46, 9, 1); ln([[16, -48, 30, -44], [30, -44, 15, -41], [-10, -20, -28, -8, -40, 4], [-8, -14, -24, 0, -30, 10], [-4, -8, -6, 2], [4, -8, 5, 2], [-20, -50, 2, -56, 22, -54]], 1.2); ro(-20, -34, 13, 1.1); });
  const roof = (x, y, w, t = 0) => { ln([[x, y, x + w, y], [x - 5, y - 6, x + w + 5, y - 6], [x, y, x, PH + 8], [x + w, y, x + w, PH + 8]], 1.3); for (let i = 0; i < w / 30 - 1; i++) bx(x + 12 + i * 30, y + 20, 14, 20, BL); if (t === 1) { ro(x + w * 0.7, y - 38, 12, 0.35); ln([[x + w * 0.7 - 12, y - 38, x + w * 0.7 - 12, y - 14], [x + w * 0.7 + 12, y - 38, x + w * 0.7 + 12, y - 14], [x + w * 0.7 - 10, y - 14, x + w * 0.7 - 13, y - 6], [x + w * 0.7 + 10, y - 14, x + w * 0.7 + 13, y - 6]], 1.1); } if (t === 2) bx(x + w * 0.2, y - 26, 34, 20); };
  const PEN = {
    subway: [
      () => { rays(330, 96, 14); ln([[0, 40, 210, 4, PW, 40], [0, 52, 210, 18, PW, 52]], 1.2); for (let i = 0; i < 5; i++) ln([[i * 100 + 12, 44, i * 100 + 12, 186]], 1.1, BL); cars(-40, 136, 3); fig(0, 118, 206, 0.95, 1, { run: true, lean: 0.2, arm: [22, -20] }); fig(1, 236, 134, 0.95, 1, { arm: [20, -14], arm2: [19, -34] }); bx(312, 104, 30, 30); ln([[312, 104, 342, 134], [342, 104, 312, 134]], 1); shd(0, 0, PW, 36); },
      () => { ln([[0, 30, 200, 2, PW, 30], [0, 196, 200, 226, PW, 196]], 1.3); for (let i = 0; i < 6; i++) ln([[20 + i * 78, 22, 6 + i * 78, 110, 20 + i * 78, 208]], 1, BL); cars(-60, 140, 3); ln([[PW, 220, 360, 150, 312, 116], [312, 116, 288, 98, 304, 74], [PW, 190, 380, 140, 326, 104], [326, 104, 312, 90, 318, 72], [304, 74, 312, 64, 318, 72]], 1.6); for (let i = 0; i < 5; i++) ro(330 + i * 15, 122 + i * 13, 4 + i * 0.6, 0.8); fig(0, 96, 210, 0.95, 1, { run: true, lean: 0.2, arm: [22, -20] }); fig(1, 208, 138, 0.95, 1, { run: true, lean: 0.2, arm: [26, -30] }); ro(372, 60, 26, 0.7); ro(376, 60, 9, 1); },
      () => { town(178, 60, 150, 9, 3); cars(-30, 118, 3, 128, 48); for (const x of [40, 180, 320]) pier(x, 184, 56); fig(0, 128, 182, 0.95, 1, { run: true, lean: 0.2, arm: [22, -20] }); fig(1, 226, 116, 0.95, 1, { arm: [18, -44] }); ln([[290, 60, 304, 50, 316, 60], [316, 60, 328, 50, 342, 60]], 1.2); },
      () => { rays(60, 70, 14, 40); ro(60, 70, 30, 1, BL); cars(-150, 106, 2, 150, 62); ln([[0, 186, 270, 186], [270, 186, 292, 178], [270, 192, 284, 204]], 1.4); for (const x of [40, 130, 220]) pier(x, 194, 46); waves(214, 3); fig(0, 196, 182, 1.1, -1, { lean: 0.35, arm: [24, -26], arm2: [22, -14] }); fig(1, 246, 182, 1.1, -1, { lean: 0.35, arm: [24, -28], arm2: [22, -14] }); bx(300, 120, 52, 30); ln([[326, 150, 326, 186]], 1.2); K.word('END', 326, 136, 20, B2, { lw: 0 }); },
    ],
    bridge: [
      () => { town(150, 30, 96, 8, 5); pier(96, 14, 226); pier(356, 14, 226); hang(96, 16, 226, 190, 356, 16, 168); gap(168, 190, 262); bus(40, 168); fig(1, 206, 210, 1, 1, { arm: [14, -48], arm2: [-14, -48] }); fig(0, 300, 166, 1, -1, { arm: [52, -8], arm2: [-14, -20] }); },
      () => { waves(196, 4); pier(60, 10, 230); hang(60, 12, 240, 210, PW + 40, 40, 146); gap(146, 214, 268); bus(76, 146, 1.1); ln([[128, 100, 126, 78, 132, 58], [140, 100, 138, 80, 142, 62]], 1.3); ro(140, 54, 8, 0.7); ln([[300, 214, 420, 214], [300, 214, 312, 236], [340, 214, 340, 186], [340, 186, 390, 186], [390, 186, 390, 214]], 1.3); ro(374, 172, 9, 1.4); fig(0, 320, 144, 1, -1, { arm: [58, -6] }); fig(1, 236, 196, 1, 1, { arm: [14, -48], arm2: [-14, -48] }); },
      () => { for (const [x, s] of [[70, 1], [330, 0.8]]) ln([[x, 0, x - 22 * s, 48 * s], [x - 22 * s, 48 * s, x + 4 * s, 44 * s], [x + 4 * s, 44 * s, x - 26 * s, 104 * s], [x + 16, 0, x + 2 * s, 34 * s]], 1.6); pier(200, 0, 160); hang(200, 6, 60, 170, -60, 60, 160); hang(200, 6, 340, 170, PW + 60, 60, 160); gap(160, 230, 290); ln([[250, 160, 262, 120, 240, 84], [262, 160, 274, 130, 290, 100]], 1.4); rays(262, 112, 9, 12, 0.8); fig(0, 312, 158, 1.05, -1, { arm: [44, -30], arm2: [40, -10] }); fig(1, 150, 158, 1.05, 1, { arm: [18, -40] }); shd(0, 0, PW, 50, -0.9, 8); },
      () => { at(300, 120, 0.42, () => { ctx.translate(-300, -120); pier(300, -10, 230); }); hang(20, 0, 120, 170, 330, 60, 172); ln([[0, 176, 150, 172], [150, 172, 210, 186], [210, 186, 300, 236], [0, 192, 148, 188], [148, 188, 200, 202]], 1.5); shd(0, 178, 150, 12); fig(1, 88, 172, 1.1, -1, { run: true, lean: 0.2, arm: [20, -40] }); fig(0, 158, 172, 1.1, -1, { run: true, lean: 0.24, arm: [22, -30] }); waves(222, 2); ro(238, 150, 7, 0.8); ro(262, 128, 5, 0.8); ro(214, 128, 5, 0.9); rays(262, 180, 12, 40, 0.8); },
    ],
    roofchase: [
      () => { ro(308, 70, 46, 1, BL); rays(308, 70, 16, 54, 0.8); roof(-10, 176, 130, 1); roof(150, 160, 110, 2); roof(292, 184, 150, 0); ln([[300, 178, 356, 116, 412, 178]], 1.4); for (let i = 0; i < 5; i++) ln([[312 + i * 24, 178, 312 + i * 24, 206]], 1.1, BL); bird(220, 154, 0.95, 1); fig(1, 40, 170, 1, 1, { run: true, lean: 0.16 }); fig(0, 110, 116, 1, 1, { arm: [40, -52], lean: 0.3 }); ln([[144, 62, 200, 20]], 1.2); },
      () => { bx(-8, -8, 96, 260); bx(334, -8, 96, 260); for (let j = 0; j < 4; j++) { ln([[88, 40 + j * 52, 124, 40 + j * 52], [124, 40 + j * 52, 124, 26 + j * 52], [92, 40 + j * 52, 120, 90 + j * 52]], 1.1); bx(12, 18 + j * 54, 22, 30, BL); bx(50, 18 + j * 54, 22, 30, BL); bx(352, 18 + j * 54, 22, 30, BL); } for (const [x, y, h] of [[296, 26, 92], [140, 14, 70]]) { bx(x, y, 28, h); bx(x + 4, y + 4, 20, h - 8, BL); } ln([[230, -4, 206, 80]], 1.4); fig(0, 206, 132, 1.1, 1, { arm: [4, -54], lean: 0.24, run: true }); fig(1, 268, 186, 1, 1, { arm: [18, -40] }); ln([[236, 190, 334, 190]], 1.4); ln([[90, 214, 200, 238, 334, 212], [90, 60, 210, 92, 334, 54]], 1, BL); },
      () => { town(196, 40, 100, 8, 11); ln([[250, 236, 250, 30], [268, 236, 268, 30], [60, 40, PW, 40], [100, 28, 260, 8], [260, 8, 390, 30], [60, 40, 84, 28], [84, 28, PW, 28]], 1.4); for (let i = 0; i < 9; i++) ln([[250, 40 + i * 22, 268, 62 + i * 22]], 0.9, BL); ln([[120, 40, 120, 104], [84, 112, 156, 112], [120, 104, 88, 112], [120, 104, 152, 112], [84, 120, 156, 120]], 1.3); bx(300, 176, 130, 70); for (let i = 0; i < 4; i++) ln([[300 + i * 36, 176, 300 + i * 36, 130]], 1.1); ln([[296, 130, PW, 130]], 1.2); roof(-10, 188, 110, 0); fig(1, 120, 110, 0.95, 1, { arm: [18, -40] }); fig(0, 44, 182, 1, 1, { run: true, lean: 0.14 }); bird(352, 128, 0.85, 1); },
      () => { ro(120, 176, 34, 1, BL); rays(120, 176, 22, 44, 0.9); ro(286, 62, 104, 0.4); ln([[182, 62, 286, 70, 390, 62], [286, 21, 286, 104], [240, 24, 236, 62, 240, 100], [332, 24, 336, 62, 332, 100], [380, 46, PW, 26], [380, 78, PW, 98], [250, 104, 254, 124], [322, 104, 318, 124]], 1.2); bx(246, 124, 80, 24); bird(290, 124, 0.7, -1); roof(-10, 196, 150, 1); roof(330, 204, 110, 2); ln([[180, 128, 212, 140, 248, 136]], 1.4); fig(0, 176, 182, 1, 1, { arm: [8, -52], lean: 0.2, run: true }); fig(1, 70, 190, 1, 1, { run: true, lean: 0.16 }); },
    ],
  };
  K0.sketch = (mode, k, x, y) => K.put('pgpen' + mode + k, x, y, [0, 0, PW, PH], () => {
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, PW, PH); ctx.clip(); ctx.fillStyle = '#fffaf0'; ctx.fillRect(0, 0, PW, PH); sd = k * 100 + 1;
    I.lines([[0, PH / 3, PW, PH / 3], [0, PH * 2 / 3, PW, PH * 2 / 3], [PW / 3, 0, PW / 3, PH], [PW * 2 / 3, 0, PW * 2 / 3, PH]], 0.7, { a: 1, b: 1, col: 'rgba(126,163,210,0.4)' });
    const f = (PEN[mode] || PEN.subway)[k % 4]; f(); ctx.restore();
  }, 2);
  K.pageArt = K0;
})();
