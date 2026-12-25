/* Pip & Bo - World 28 Pyramid Sands: the places of 28-1 Rolling Boulder Run, drawn by hand (Dec 2026).
   brhall     the painted hall: columns of papyrus, lamps, the king's gold in the corners
   brstair    a stairwell as deep as a mine, four kings on their thrones in it; its roof has fallen in, and the moon looks down
   brtombs    the old graves: two rows of cases in the walls, dust, roots, candles that somebody has lit
   brscales   the round house of the cat: black granite and gold leaf, shelves of cats up to the roof
   brcaves    under the pyramid: sandstone, crystal, a front of an older temple, a whale from the time when the desert was a sea
   brsunset   outside: the river, the pyramids, an evening in October */
'use strict';

{
  const N = NILE, C = N.C, K = (col, k, fn) => (c, w, h, R, p) => N.at(col, k, () => fn(Quill.raw(c), w, h, R, p)), wrap = (w, x, half, fn) => Brush.wrap(w, x, half, fn);
  // a floor running through: a lit lip and the front of its stones
  const floor = (c, w, y, h, col, seed) => { const m = N.m(col); c.save(); c.beginPath(); c.rect(0, y, w, h); c.clip(); N.wall(c, w, h, { y, row: 40, len: 118, col, seed }); c.restore(); c.fillStyle = N.lit(m, 0.45); c.fillRect(0, y, w, 7); Quill.lines(c, [[0, y, w, y], [0, y + 7.5, w, y + 7.5]], 1.3, N.ink(col), { a: 0, b: 0 }); N.tone(c, 0, w, y, y + h, [[0, 'rgba(30,18,16,0)'], [0.4, 'rgba(30,18,16,0.5)'], [1, 'rgba(24,14,14,0.9)']]); };

  /* ---------- 1 the painted hall ---------- */
  Backdrop.scene('brhall', {
    sky(c, w, h) { c = Quill.raw(c); N.tone(c, 0, w, 0, h, [[0, '#2e2220'], [0.5, '#6e4a34'], [1, '#a8784a']]); },
    layers: [
      { par: 0.06, w: 1.7, tall: 160, below: '#3a2620', paint: K('#7a5a42', 0.46, (c, w, h, R) => {
        N.wall(c, w, 660, { y: -160, col: '#c9a273', seed: 5, row: 44, len: 116 }); N.starry(c, 0, -160, w, 168, { cell: 30 }); N.frieze(c, 0, 8, w, 17, 'block', { seed: 1 }); N.cornice(c, 0, 62, w, 36, { col: '#c9a273' }); N.frieze(c, 0, 66, w, 13, 'disc');
        // three great pictures between doors
        [[0, 'offering', 3], [1, 'boat', 5], [2, 'gods', 8]].forEach(([i, scene, seed]) => N.mural(c, (i + 0.1) / 3 * w, 96, w * 0.265, 262, { scene, seed, kheker: true, foot: 16 }));
        for (let i = 0; i < 3; i++) wrap(w, i / 3 * w + 6, 90, X => { N.door(c, X, 472, 78, 268, { col: '#c9a273', seed: i + 2, fill: N.m('#3a2219'), inside: () => { N.tone(c, X - 40, 80, 204, 472, [[0, 'rgba(60,34,22,0)'], [0.55, 'rgba(214,138,66,0.35)'], [1, 'rgba(248,196,112,0.85)']]); if (i === 1) N.cat(c, X, 470, 120, { col: '#4a3a34' }); else N.falcon(c, X - 2, 470, 120, { col: '#5c4a44' }); } }); });
        N.frieze(c, 0, 372, w, 16, 'block', { seed: 2 }); for (let i = 0; i < 26; i++) wrap(w, (i + 0.5) / 26 * w, 40, X => { if (Math.abs(((X / w * 3) % 1) - 0.004) < 0.15 || ((X / w * 3) % 1) > 0.86) return; N.glyph(c, N.ALL[(i * 5) % N.ALL.length], X, 428, 22, { a: 0.6 }); });
        N.tone(c, 0, w, -160, 80, [[0, 'rgba(30,18,18,0.72)'], [1, 'rgba(30,18,18,0)']]); floor(c, w, 472, 240, '#a87a50', 4);
      }) },
      { par: 0.15, w: 1.8, tall: 160, below: '#2a1a16', paint: K('#6a4a38', 0.32, (c, w, h, R) => {
        for (let i = 0; i < 6; i++) wrap(w, (i + 0.5) / 6 * w, 130, X => N.column(c, X, 508, 610, 82, { seed: i + 2, kind: i % 2, col: '#cba473', paint: 0.85 })); N.slab(c, N.poly([0, -84, w, -84, w, -170, 0, -170]), '#b48a5c', { ink: 0, shade: 0 }); N.frieze(c, 0, -110, w, 20, 'block'); N.frieze(c, 0, -160, w, 46, 'cobra');
        for (let i = 0; i < 6; i++) wrap(w, (i + 1) / 6 * w, 140, X => { if (i % 3 === 0) { N.colossus(c, X, 508, 280, { seed: i + 2, col: '#bf9565', paint: 0.4 }); N.jar(c, X - 92, 508, 66, 5); } else if (i % 3 === 1) { N.hoard(c, X, 508, 200, i + 3); N.jar(c, X + 104, 508, 74, 0); N.jar(c, X - 108, 508, 58, 6); } else { N.jackal(c, X, 508, 190, { d: i > 3 ? -1 : 1 }); N.jar(c, X + 112, 508, 54, 2); } });
        for (let i = 0; i < 6; i++) wrap(w, (i + 0.5) / 6 * w + 78, 60, X => { if (i % 2) N.brazier(c, X, 508, 96); }); floor(c, w, 505, 240, '#8f6642', 9); N.tone(c, 0, w, -160, 40, [[0, 'rgba(24,14,16,0.6)'], [1, 'rgba(24,14,16,0)']]);
      }) },
    ],
    live(t, k, at) {
      const g = Quill.raw(ctx); if (k === 0) for (let i = 0; i < 3; i++) { const q = at(i / 3 * W * 1.7 + 6, 472); if (q.on) N.shaft(g, q.x, q.y - 250 * q.s, 60 * q.s, 150 * q.s, 290 * q.s, 0, '#ffce86', 0.16); }
      if (k === 1) { for (const [u, dx] of [[0.2, 190], [0.56, 210], [0.88, 170]]) { const q = at(u * W * 1.8, -40); if (q.on) N.shaft(g, q.x - 60, q.y, 46, 180, 560, dx, '#ffe6b0', 0.15 + 0.02 * Math.sin(t * 0.7 + u * 9)); } for (const i of [1, 3, 5]) { const q = at((i + 0.5) / 6 * W * 1.8 + 78, 508 - 96 * 0.75); if (q.on) N.flame(q.x, q.y, 1.5 * q.s, i, 210, 0.75); } N.motes(34, 3, '#ffe6b0', 9); }
    },
  });

  /* ---------- 2 the stairwell, by moonlight ---------- */
  Backdrop.scene('brstair', {
    sky: (c, w, h) => { QB.sky(Quill.raw(c), w, h, [[0, '#1b2740'], [0.45, '#36486a'], [0.8, '#6b7f98'], [1, '#93a3ae']], { stars: 150, moon: [676, 112, 40, '#f0ead6'], seed: 6 }); const g = Quill.raw(c); QB.cloud(g, 560, 190, 260, { lite: '#aab6c8', mid: '#76869e', dark: '#4c5b76' }, 5, { lines: 0.6 }); QB.cloud(g, 840, 250, 200, { lite: '#9fadc2', mid: '#6b7b95', dark: '#465570' }, 8, { lines: 0.6 }); },
    layers: [
      { par: 0.07, w: 1.6, tall: 260, below: '#141c2c', paint: K('#33445e', 0.5, (c, w, h, R) => {
        // the wall of the well, broken off at the top; four kings
        const f = x => -30 + 70 * Math.sin(x / w * 6.283 * 2 + 0.6) + 34 * Math.sin(x / w * 6.283 * 5) + (hash(Math.floor(x / 52), 7) % 40), P = Quill.path(g => { g.moveTo(-4, 760); for (let X = -4; X <= w + 6; X += 26) { g.lineTo(X, f(((X % w) + w) % w)); g.lineTo(X + 25, f(((X % w) + w) % w)); } g.lineTo(w + 6, 760); g.closePath(); }), col = '#b3a58c';
        let g = Quill.cut(c, P); N.wall(g, w, 1020, { y: -260, col, seed: 12, row: 48, len: 128 }); N.frieze(g, 0, 118, w, 20, 'star'); for (let i = 0; i < 8; i++) wrap(w, (i + 0.5) / 8 * w, 90, X => { if (i % 2) N.script(g, X - 44, 152, 88, 250, { cell: 44, seed: i, paint: 0.35, a: 0.5 }); }); c = Quill.glue(g); Quill.ink(c, P, 1.7, N.ink(col), { wob: 0.5 });
        for (const u of [0, 0.25, 0.5, 0.75]) wrap(w, u * w + 6, 190, X => { N.tone(c, X - 160, 320, 120, 660, [[0, 'rgba(20,28,46,0)'], [0.4, 'rgba(20,28,46,0.4)'], [1, 'rgba(20,28,46,0.55)']]); N.colossus(c, X, 580, 500, { col: '#b8aa90', seed: Math.round(u * 8) + 1, broken: u === 0.75, paint: 0.16 }); }); N.tone(c, 0, w, 330, 760, [[0, 'rgba(60,80,106,0)'], [1, 'rgba(40,56,82,0.85)']]);
      }) },
      { par: 0.17, w: 1.8, tall: 320, below: '#0e1524', paint: K('#2c3a52', 0.46, (c, w, h, R) => {
        for (let i = 0; i < 5; i++) wrap(w, (i + 0.5) / 5 * w, 150, X => N.column(c, X, 660, i % 2 ? 940 : 560 - (i % 3) * 90, 100, { seed: i + 20, kind: i % 2, col: '#ab9d86', paint: 0.35, broken: !(i % 2) }));
        for (const i of [0, 2, 4]) wrap(w, (i + 1) / 5 * w, 170, X => { const y = 470; N.slab(c, N.poly([X - 130, 720, X - 130, y, X + 130, y, X + 130, 720]), '#9d907a', { seed: i }); N.cornice(c, X - 128, y + 6, 256, 30, { col: '#a99b84', paint: 0.3 }); N.script(c, X - 112, y + 22, 224, 120, { cell: 28, paint: 0.2, a: 0.4, seed: i + 3 }); if (i === 2) { N.sphinx(c, X + 4, y - 24, 210, { col: '#b0a28a', plinth: false, paint: 0.15 }); } else { N.catFront(c, X - 50, y - 24, 120, { col: '#6f6a6a' }); N.jar(c, X + 34, y - 24, 92, 5); N.jar(c, X + 86, y - 24, 66, 6); } });
        N.rubble(c, w * 0.02 + 120, 700, 260, 4, { col: '#9d907a', paint: true }); N.tone(c, 0, w, 420, 760, [[0, 'rgba(20,28,46,0)'], [1, 'rgba(16,24,42,0.9)']]);
      }) },
    ],
    live(t, k, at) {
      const g = Quill.raw(ctx); if (k === 0) { for (const [u, w] of [[0.145, 24], [0.4, 18], [0.645, 28], [0.9, 18]]) { const q = at(u * W * 1.6, -60); if (q.on) N.sandfall(q.x, q.y, w, 640, 1, '#b7b3a4'); } N.flock(6, 130, 'rgba(18,24,42,0.85)', 1); }
      if (k === 1) { N.shaft(g, 700, -20, 120, 340, 640, -330, '#dfe6ee', 0.2 + 0.02 * Math.sin(t * 0.6)); N.shaft(g, 830, -20, 60, 200, 640, -330, '#dfe6ee', 0.12); N.motes(40, 9, '#e8edf2', -6); }
    },
  });

  /* ---------- 3 the old graves ---------- */
  Backdrop.scene('brtombs', {
    sky(c, w, h) { N.tone(Quill.raw(c), 0, w, 0, h, [[0, '#1c211c'], [0.6, '#454c3c'], [1, '#6d6a4c']]); },
    layers: [
      { par: 0.07, w: 1.6, tall: 160, below: '#161a16', paint: K('#4a5140', 0.42, (c, w, h, R) => {
        const col = '#b3a884'; N.wall(c, w, 660, { y: -160, col, seed: 21, row: 42, len: 104 }); for (let row = 0; row < 2; row++) for (let i = 0; i < 12; i++) wrap(w, (i + 0.5 + row * 0.5) / 12 * w, 60, X => {
          const y = 240 + row * 222, hh = 172, P = N.poly([X - 41, y, X - 39, y - hh, X + 39, y - hh, X + 41, y]); Quill.fill(c, P, N.m('#231f1a')); c.save(); P.on(c); c.clip(); const v = (i * 5 + row * 3) % 7; if (v === 2) { N.bones(c, X, y, 66, i); N.web(c, X - 39, y - hh, 54, { seed: i }); } else if (v === 5) { for (let j = 0; j < 3; j++) N.jar(c, X - 24 + j * 24, y, 44 + j * 9 % 20, j + 1); } else N.coffin(c, X, y + 2, 156, { seed: i + row, plain: v === 4, col: ['#7d4a30', '#3e5a5c', '#8a6a34', '#5c4a3a'][(i + row) % 4] }); N.tone(c, X - 42, 84, y - hh, y, [[0, 'rgba(14,14,12,0.75)'], [0.5, 'rgba(14,14,12,0.2)'], [1, 'rgba(14,14,12,0.1)']]); c.restore();
          Quill.ink(c, P, 1.6, N.ink(col), { wob: 0.4 }); N.slab(c, N.poly([X - 52, y - hh, X - 50, y - hh - 17, X + 50, y - hh - 17, X + 52, y - hh]), col, { seed: i, w: 1.3 }); N.slab(c, N.poly([X - 52, y + 11, X - 52, y, X + 52, y, X + 52, y + 11]), col, { seed: i + 3, w: 1.3 }); N.glyph(c, ['ankh', 'eye', 'djed', 'scarab', 'feather'][(i + row) % 5], X, y - hh - 8.6, 7, {}); });
        N.frieze(c, 0, 18, w, 16, 'block', { a: 0.5 }); N.tone(c, 0, w, -160, 120, [[0, 'rgba(18,20,18,0.8)'], [1, 'rgba(18,20,18,0)']]); floor(c, w, 474, 240, '#948a68', 6);
      }) },
      { par: 0.16, w: 1.8, tall: 160, below: '#10130f', paint: K('#3a3e32', 0.3, (c, w, h, R) => {
        const col = '#9f9674'; for (let i = 0; i < 5; i++) wrap(w, (i + 0.5) / 5 * w, 170, X => { N.pillar(c, X, 510, 690, 92, { col, seed: i + 3 }); }); N.slab(c, N.poly([0, 6, 0, -170, w, -170, w, 6]), col, { ink: 0, shade: 0, seed: 7 }); Quill.lines(c, [[0, 6, w, 6], [0, -8, w, -8]], 1.8, N.ink(col), { a: 0, b: 0 }); N.frieze(c, 0, -40, w, 26, 'kheker', { a: 0.6 });
        for (let i = 0; i < 9; i++) wrap(w, R(0, w), 90, X => N.roots(c, X, 4, R(30, 70), R(90, 250), i + 1)); for (const u of [0.12, 0.33, 0.52, 0.71, 0.93]) wrap(w, u * w, 90, X => N.web(c, X, 6, 70, { seed: Math.round(u * 50), d: u > 0.5 ? -1 : 1, col: 'rgba(226,222,196,0.4)' }));
        for (let i = 0; i < 5; i++) wrap(w, (i + 1) / 5 * w, 130, X => { N.slab(c, N.poly([X - 78, 512, X - 78, 458, X + 78, 458, X + 78, 512]), col, { seed: i }); N.script(c, X - 70, 466, 140, 40, { cell: 20, rules: false, seed: i, paint: 0.4 }); N.slab(c, N.poly([X - 86, 458, X - 86, 445, X + 86, 445, X + 86, 458]), col, { seed: i + 4 }); if (i % 2) N.catFront(c, X + 8, 445, 76, { col: '#6b6a5a' }); else if (i === 2) N.bones(c, X + 14, 445, 70, 2); else { N.jar(c, X + 4, 445, 60, 3); N.jar(c, X + 34, 445, 54, 4); } for (const [dx, s] of [[-58, 26], [-44, 17], [66, 22]]) { N.slab(c, N.poly([X + dx - 4.4, 445, X + dx - 3.6, 445 - s, X + dx + 3.6, 445 - s, X + dx + 4.6, 445]), '#d8cda4', { round: 0.8, w: 1, shade: 0 }); } });
        floor(c, w, 508, 240, '#7f7657', 8); for (let i = 0; i < 6; i++) wrap(w, (i + 0.3) / 6 * w, 130, X => (i % 2 ? N.drift(c, X, 510, 190, 24, i, { col: '#b3a273' }) : N.rubble(c, X, 511, 110, i + 2, { col }))); N.tone(c, 0, w, -160, 40, [[0, 'rgba(14,16,14,0.7)'], [1, 'rgba(14,16,14,0)']]);
      }) },
    ],
    live(t, k, at) {
      const g = Quill.raw(ctx); if (k === 0) for (let row = 0; row < 2; row++) for (let i = 0; i < 12; i++) { const v = (i * 5 + row * 3) % 7; if (v === 2 || v === 5) continue; const q = at((i + 0.5 + row * 0.5) / 12 * W * 1.6, 240 + row * 222 - 136); if (!q.on) continue; const u = (t * 0.1 + (hash(i, row + 5) % 100) / 100) % 1; if (u > 0.2) continue; const o = Math.min(1, u * 26, (0.2 - u) * 26); g.fillStyle = `rgba(246,224,150,${0.85 * o})`; for (const d of [-1, 1]) { g.beginPath(); g.ellipse(q.x + d * 5 * q.s, q.y, 2.6 * q.s, 1.4 * q.s * o, d * 0.1, 0, 6.3); g.fill(); } }
      if (k === 1) { for (let i = 0; i < 5; i++) for (const [dx, s] of [[-58, 26], [-44, 17], [66, 22]]) { const q = at((i + 1) / 5 * W * 1.8 + dx, 445 - s); if (q.on) N.flame(q.x, q.y, 0.5 * q.s, i + dx, dx === -58 ? 190 : 0, 0.7); }
        for (let i = 0; i < 3; i++) { const q = at((0.19 + i * 0.31) * W * 1.8, 6); if (!q.on) continue; const l = 110 + 70 * Math.sin(t * 0.5 + i * 2), y = q.y + l; g.strokeStyle = 'rgba(226,226,204,0.45)'; g.lineWidth = 0.8; g.beginPath(); g.moveTo(q.x, q.y); g.lineTo(q.x, y); g.stroke(); g.strokeStyle = '#1d1b16'; g.lineWidth = 1.3; g.beginPath(); for (const d of [-1, 1]) for (let j = 0; j < 4; j++) { g.moveTo(q.x, y); g.quadraticCurveTo(q.x + d * 7, y - 7 + j * 4 + Math.sin(t * 5 + j) * 0.8, q.x + d * (10 - j * 0.6), y - 1 + j * 4.4); } g.stroke(); g.fillStyle = '#2a261e'; g.beginPath(); g.ellipse(q.x, y + 2, 4, 5.4, 0, 0, 6.3); g.arc(q.x, y - 3.4, 2.6, 0, 6.3); g.fill(); }
        N.motes(30, 21, '#e6e2bc', 5); }
    },
  });

  /* ---------- 4 the round house of the cat ---------- */
  Backdrop.scene('brscales', {
    sky(c, w, h) { N.tone(Quill.raw(c), 0, w, 0, h, [[0, '#1c1a1e'], [0.6, '#4e443e'], [1, '#8a6a44']]); },
    layers: [
      { par: 0.06, w: 1.4, tall: 160, below: '#171316', paint: K('#4a3f3c', 0.34, (c, w, h, R) => {
        const col = '#6f625c'; N.wall(c, w, 700, { y: -160, col, seed: 31, row: 40, len: 96 }); N.starry(c, 0, -160, w, 120, { cell: 28 }); N.frieze(c, 0, -40, w, 22, 'block');
        for (const [y, n] of [[104, 20], [262, 20], [424, 20]]) { for (let i = 0; i < n; i++) wrap(w, (i + 0.5) / n * w, 40, X => { const P = N.poly([X - 24, y, X - 23, y - 100, X + 23, y - 100, X + 24, y]); Quill.fill(c, P, N.m('#231d1e')); const v = (i * 3 + y) % 5; if (v === 1) N.cat(c, X - 2, y, 84, { col: '#3f3a3a', d: i & 1 ? 1 : -1 }); else if (v === 3) N.coffin(c, X, y, 88, { seed: i, col: '#8a6a44' }); else N.catFront(c, X, y, 80 + (i % 3) * 4, { col: ['#b98a3e', '#5d5a58', '#8f7a5a'][(i + y) % 3], gold: i % 3 ? C.blue : C.red }); N.tone(c, X - 25, 50, y - 100, y, [[0, 'rgba(16,12,14,0.6)'], [0.6, 'rgba(16,12,14,0.1)'], [1, 'rgba(16,12,14,0)']]); Quill.ink(c, P, 1.4, N.ink(col), {}); }); N.slab(c, N.poly([0, y, w, y, w, y + 20, 0, y + 20]), C.gold, { ink: 0, shade: 0, seed: y }); N.frieze(c, 0, y + 5, w, 11, 'block', { seed: y }); Quill.lines(c, [[0, y, w, y], [0, y + 20, w, y + 20]], 1.5, N.ink(C.goldLo), { a: 0, b: 0 }); }
        for (let i = 0; i < 5; i++) wrap(w, i / 5 * w, 60, X => { N.slab(c, N.poly([X - 13, 720, X - 13, -160, X + 13, -160, X + 13, 720]), C.gold, { round: 0.8, seed: i, w: 1.5 }); N.script(c, X - 8, -30, 16, 520, { cell: 16, rules: false, paint: 0, ink: N.ink(C.goldLo), seed: i }); }); N.tone(c, 0, w, 420, 760, [[0, 'rgba(26,20,22,0)'], [1, 'rgba(22,16,18,0.9)']]); N.tone(c, 0, w, -160, 60, [[0, 'rgba(20,16,20,0.75)'], [1, 'rgba(20,16,20,0)']]);
      }) },
      { par: 0.15, w: 1.7, tall: 160, below: '#120e12', paint: K('#3a302e', 0.16, (c, w, h, R) => {
        for (let i = 0; i < 4; i++) wrap(w, (i + 0.5) / 4 * w, 150, X => N.column(c, X, 720, 930, 96, { seed: i + 40, kind: 0, col: '#7a6a60', paint: 0.9 })); for (let i = 0; i < 4; i++) wrap(w, (i + 1) / 4 * w, 170, X => { const y = 560; N.hoard(c, X, y, 240, i + 7); N.jar(c, X - 124, y, 80, 5); N.catFront(c, X + 128, y, 104, { col: '#a8823f', gold: C.blue }); }); N.tone(c, 0, w, 470, 760, [[0, 'rgba(26,18,18,0)'], [1, 'rgba(20,14,16,0.92)']]);
      }) },
    ],
    live(t, k, at) {
      const g = Quill.raw(ctx); if (k === 0) { N.shaft(g, W / 2, -30, 150, 600, 640, 0, '#ffe8b4', 0.2 + 0.02 * Math.sin(t)); g.fillStyle = '#fff2c8'; for (let i = 0; i < 14; i++) { const h = hash(i, 91), q = at((h % 1000) / 1000 * W * 1.4, 90 + (h >>> 10) % 330), u = (t * 0.4 + i * 0.17) % 1; if (u < 0.2 && q.on) { const r = Math.sin(u / 0.2 * 3.14) * 6; g.beginPath(); for (let j = 0; j < 8; j++) { const a = j * 0.785, z = j & 1 ? r * 0.2 : r; g.lineTo(q.x + Math.cos(a) * z, q.y + Math.sin(a) * z); } g.fill(); } } }
      if (k === 1) N.motes(26, 41, '#ffe8b0', 4);
    },
  });

  /* ---------- 5 under the pyramid ---------- */
  // (the roof of the caves behind, at x of a picture w wide, and where sand runs out of it: [u, width])
  const caveUp = (x, w) => 60 + 40 * Math.sin(x / w * 6.283 * 3) + 20 * Math.sin(x / w * 6.283 * 7), SANDS = [[0.16, 26], [0.63, 20], [0.9, 16]];
  Backdrop.scene('brcaves', {
    sky: (c, w, h) => { QB.sky(Quill.raw(c), w, h, [[0, '#3a241f'], [0.45, '#7a4a34'], [0.75, '#c98a54'], [1, '#e8bd80']], { seed: 9 }); },
    layers: [
      { par: 0.04, w: 1.7, tall: 160, below: '#3a241e', paint: K('#a87450', 0.42, (c, w, h, R) => {
        const col = '#b0714c', f = x => 416 + 30 * Math.sin(x / w * 6.283 * 2 + 1) + 12 * Math.sin(x / w * 6.283 * 5), up = x => caveUp(x, w);
        for (let i = 0; i < 22; i++) wrap(w, (i + R(0, 0.7)) / 22 * w, 60, X => N.spire(c, X, up(((X % w) + w) % w) - 24, R(50, 190), R(34, 74), col, i + 1)); { const P = Quill.path(g => { g.moveTo(-4, -164); for (let X = -4; X <= w + 6; X += 8) g.lineTo(X, up(X)); g.lineTo(w + 6, -164); g.closePath(); }); N.slab(c, P, col, { shade: 0, w: 1.4, size: [30, 130] }); }
        for (const [u, s] of SANDS) wrap(w, u * w, 60, X => { const y = caveUp(u * w, w), P = N.poly([X - s * 1.5, y - 12, X - s * 0.9, y - 27, X + s * 0.2, y - 32, X + s * 1.2, y - 24, X + s * 1.6, y - 9, X + s * 0.8, y + 1, X - s * 0.7, y + 2]); Quill.fill(c, P, N.m('#2c1914')); Quill.ink(c, P, 1.4, N.ink(col), {}); });
        // the front of a temple nobody knows any more, cut into the rock
        wrap(w, w * 0.78, 230, X => { N.slab(c, N.poly([X - 176, 470, X - 160, 176, X + 160, 176, X + 176, 470]), col, { seed: 5, w: 1.8 }); N.cornice(c, X - 158, 180, 316, 34, { col, paint: 0.25 }); for (const d of [-1.26, -0.52, 0.52, 1.26]) N.colossus(c, X + d * 98, 456, 236, { col: '#bd7f58', seed: Math.round(d * 4) + 7, broken: d === 0.52, paint: 0.08 }); N.door(c, X, 456, 40, 118, { col, paint: 0.2 }); });
        const P = Quill.path(g => { g.moveTo(-4, 760); for (let X = -4; X <= w + 6; X += 8) g.lineTo(X, f(X)); g.lineTo(w + 6, 760); g.closePath(); }); N.slab(c, P, '#a5694a', { shade: 0, w: 1.5, size: [40, 160] }); wrap(w, w * 0.3, 330, X => N.whale(c, X, 520, 560, { col: '#e0c79c' })); for (const [u, s, q, k] of [[0.06, 110, '#d8b8a0', 2], [0.55, 140, '#d9c6b4', 3], [0.62, 70, '#c9a890', 5], [0.95, 120, '#d6bca2', 8]]) wrap(w, u * w, 120, X => N.crystal(c, X, f(((X % w) + w) % w) + 14, s, q, k, 7)); N.tone(c, 0, w, 440, 760, [[0, 'rgba(110,64,44,0)'], [1, 'rgba(70,40,32,0.9)']]);
      }) },
      { par: 0.12, w: 1.8, tall: 200, below: '#2a1a18', paint: K('#5a3828', 0.24, (c, w, h, R) => {
        const col = '#8a5438', f = x => 476 + 24 * Math.sin(x / w * 6.283 * 3 + 2) + 10 * Math.sin(x / w * 6.283 * 7); for (let i = 0; i < 20; i++) wrap(w, (i + R(0, 0.8)) / 20 * w, 70, X => N.spire(c, X, -20, R(90, 270), R(40, 86), col, i + 40)); { const up = x => -2 + 20 * Math.sin(x / w * 6.283 * 4 + 1) + 10 * Math.sin(x / w * 6.283 * 9), P = Quill.path(g => { g.moveTo(-4, -204); for (let X = -4; X <= w + 6; X += 8) g.lineTo(X, up(X)); g.lineTo(w + 6, -204); g.closePath(); }); N.slab(c, P, col, { shade: 0, w: 1.6, size: [40, 150] }); }
        for (let i = 0; i < 6; i++) wrap(w, (i + 0.4) / 6 * w, 110, X => { if (i % 3 === 2) N.spire(c, X, 540, R(150, 240), 90, col, i + 9, -1); else N.crystal(c, X, f(((X % w) + w) % w) + 16, R(80, 150), i % 2 ? '#cfa98e' : '#b9b7a4', i + 11, 6); }); const P = Quill.path(g => { g.moveTo(-4, 760); for (let X = -4; X <= w + 6; X += 8) g.lineTo(X, f(X)); g.lineTo(w + 6, 760); g.closePath(); }); N.slab(c, P, '#7a4a34', { shade: 0, w: 1.7, size: [40, 160] }); for (let i = 0; i < 4; i++) wrap(w, (i + 0.8) / 4 * w, 90, X => N.rubble(c, X, f(((X % w) + w) % w) + 10, 130, i + 3, { col: '#94603f' })); N.tone(c, 0, w, 480, 760, [[0, 'rgba(50,28,24,0)'], [1, 'rgba(36,20,20,0.94)']]);
      }) },
    ],
    live(t, k, at) {
      const g = Quill.raw(ctx); if (k === 0) { for (const [u, w] of SANDS) { const y = caveUp(u, 1) - 14, q = at(u * W * 1.7, y); if (q.on) N.sandfall(q.x, q.y, w, 440 - y, 1, '#dda766'); } N.flock(7, 200, 'rgba(66,34,28,0.85)', 4); }
      if (k === 1) { g.fillStyle = '#ffe6b8'; for (let i = 0; i < 16; i++) { const h = hash(i, 55), q = at((h % 1000) / 1000 * W * 1.8, 380 + (h >>> 10) % 110), u = (t * 0.35 + i * 0.13) % 1; if (u < 0.2 && q.on) { const r = Math.sin(u / 0.2 * 3.14) * 6; g.beginPath(); for (let j = 0; j < 8; j++) { const a = j * 0.785, z = j & 1 ? r * 0.2 : r; g.lineTo(q.x + Math.cos(a) * z, q.y + Math.sin(a) * z); } g.fill(); } } N.motes(40, 31, '#ffdca8', 16); }
    },
  });

  /* ---------- 6 outside: the river in the evening ---------- */
  // a sail boat on the river far away (0 light, 1 dark). They sail by themselves, so 28-1's pictures() asks for both by name.
  N.sailer = i => artSprite('nilefel' + i, 110, 120, 55, 106, c => N.felucca(c, 0, 0, 100, { sail: i ? '#f0ddb4' : '#d9a982' }), 1);
  Backdrop.scene('brsunset', {
    sky: (c, w, h) => { QB.sky(Quill.raw(c), w, h, [[0, '#5b6484'], [0.24, '#a07a86'], [0.46, '#dd9470'], [0.62, '#f2b978'], [1, '#f7d9a0']], { sun: [640, 316, 44, '#fff0c0'], seed: 4 }); },
    clouds: { paint: NILE.cloud, n: 6, y: [70, 210], w: [160, 340], pal: { lite: '#ffe2ba', mid: '#eaa583', dark: '#a87a86' }, speed: 5, par: 0.02, seed: 33 },
    layers: [
      { par: 0.03, w: 1.5, tall: 60, below: '#b98a68', paint: K('#edb98a', 0.5, (c, w, h, R, p) => {
        QB.range(c, w, h, { base: 374, amp: 60, n: 9, col: N.m('#a8806c'), lite: N.m('#d9a87c'), dark: N.m('#86636a'), haze: N.m('#e2b088'), seed: 4 }); for (const [u, ww, hh, s] of [[0.13, 300, 186, 1], [0.29, 170, 104, 2], [0.62, 230, 142, 3], [0.9, 130, 80, 4]]) wrap(w, u * w, ww, X => N.pyramid(c, X, 372, ww, hh, { seed: s, casing: s === 3 ? 0.28 : 0 }));
        // the river, with the light on it
        c.fillStyle = N.m('#c98f6c'); c.fillRect(0, 372, w, 400); N.tone(c, 0, w, 372, 500, [[0, 'rgba(255,226,170,0.9)'], [0.4, 'rgba(236,160,120,0.6)'], [1, 'rgba(120,96,116,0.7)']]); const L = [], D = []; for (let i = 0; i < 260; i++) { const y = 375 + Math.pow(R(), 1.5) * 110, l = R(8, 46) * (0.4 + (y - 370) / 90), X = R(0, w); (R() < 0.6 ? L : D).push([X, y, X + l / 2, y - 0.8, X + l, y]); } Quill.lines(c, D, 1.2, 'rgba(116,84,100,0.42)', { smooth: true }); Quill.lines(c, L, 1.5, 'rgba(255,240,200,0.75)', { smooth: true });
      }) },
      { par: 0.09, w: 1.7, tall: 60, below: '#5a4a44', paint: K('#d99a74', 0.2, (c, w, h, R) => {
        const f = x => 456 + 10 * Math.sin(x / w * 6.283 * 3) + 5 * Math.sin(x / w * 6.283 * 8); QB.hill(c, w, h, f, { top: N.m('#7f8450'), bot: N.m('#5a5a44'), rim: N.m('#c9b878'), tex: 'grass', seed: 5 }); const L = [], cols = ['#5e6a3c', '#7a8248', '#96914e']; for (let i = 0; i < 5; i++) { const y = 470 + i * 13; for (let X = 0; X < w; X += 60) L.push([X, y + 6 * Math.sin(X * 0.01 + i), X + 34, y + 6 * Math.sin((X + 34) * 0.01 + i)]); } Quill.lines(c, L, 1.4, N.ink('#6a6a44', 0.5), {});
        for (let i = 0; i < 3; i++) wrap(w, [0.1, 0.66, 0.9][i] * w, 180, X => { for (let j = 0; j < 3; j++) N.hut(c, X + (j - 1) * 84, f(X) + 14 + j * 5, 78 - j * 6, i + j); }); wrap(w, w * 0.42, 260, X => { N.pylon(c, X, f(X) + 16, 250, 170, { paint: 0.6, seed: 3 }); for (const d of [-1, 1]) { N.obelisk(c, X + d * 150, f(X) + 18, 130, { seed: 2 + d }); N.sphinx(c, X + d * 206, f(X) + 20, 84, { d: -d }); } });
        for (let i = 0; i < 24; i++) wrap(w, (i + R(0, 0.7)) / 24 * w, 70, X => N.palm(c, X, f(((X % w) + w) % w) + R(12, 34), R(60, 122), i + 1, { dates: false })); for (let i = 0; i < 26; i++) wrap(w, R(0, w), 34, X => QB.reeds(c, X, 520 + R(0, 24), R(26, 44), { leaf: N.m(cols[i % 3]) }, i)); N.tone(c, 0, w, 470, 760, [[0, 'rgba(90,70,60,0)'], [1, 'rgba(76,54,54,0.9)']]);
      }) },
    ],
    live(t, k, at) {
      if (k === 0) { for (let i = 0; i < 5; i++) { const q = at((i * 330 + t * (7 + i * 1.6)) % (W * 1.5), 396 + (i * 17) % 44); if (q.on) blitSprite(N.sailer(i % 2), q.x, q.y + Math.sin(t * 1.3 + i), (0.34 + ((i * 17) % 44) / 100) * q.s); } }
      if (k === 1) N.flock(9, 110, 'rgba(74,48,56,0.85)', 2, { sp: 24, flap: 6, r: 10 });
    },
  });
}
