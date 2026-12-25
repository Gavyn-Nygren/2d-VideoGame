/* Pip & Bo - 25-1 Defend the Heart: what the fort is built of, drawn with the pen (Dec 2026).

   AP.wall[kind](c, S)      a wall of that kind as one drawing S px square that runs on into itself on every side (sandbags,
                            planks, cut stone, scrap plates, rose quartz). zf-tiles.js cuts it into cells
   AP.rim[kind](c, side)    how such a wall ends: a strip along the top, right, foot or left of a cell (0 1 2 3), corner at (0, 0)
   AP.heartBack / heartStone / heartFront, AP.gunStall, AP.workBench, AP.crate, AP.chute, AP.chest, AP.ore, AP.gunFoot, AP.gunHead,
   AP.cracks. Origin: the ground under the middle, unless it says otherwise. */
'use strict';

// a pen painter for artSprite, which hands out a stand-in for the 2D context that would tone the colours once more
AP.pen = fn => c => { const g = Quill.raw(c), u = Quill.pure; Quill.pure = true; g.lineCap = g.lineJoin = 'round'; try { fn(g); } finally { Quill.pure = u; } };
// things laid all over a square that joins up with itself: fn(x, y, i) draws one at its place, r how far it reaches
AP.tiled = (c, S, list, r, fn) => { for (const q of list) for (const ox of [-S, 0, S]) for (const oy of [-S, 0, S]) { if (q[0] + ox < -r - 3 || q[0] + ox > S + r + 3 || q[1] + oy < -r - 3 || q[1] + oy > S + r + 3) continue; c.save(); c.translate(ox, oy); fn(...q); c.restore(); } };

AP.wall = {
  // sacks of earth, two courses to a cell, laid across each other's joints
  dirt(c, S) {
    c.fillStyle = '#2e2118'; c.fillRect(-3, -3, S + 6, S + 6); const R = Brush.rng(5), L = []; for (let j = 0; j < S / 15; j++) for (let i = 0; i < S / 30; i++) L.push([i * 30 + (j & 1) * 15 + 15 + R(-1.4, 1.4), j * 15 + 8, R.int(1, 999), R()]);
    AP.tiled(c, S, L, 20, (x, y, sd, k) => {
      const Q = Brush.rng(sd), col = k < 0.34 ? '#a58a5e' : k < 0.67 ? '#98794f' : '#b0976b', w = 15.4, h = 7.6, ln = Q(-0.06, 0.06), ink = AP.ink(col); c.save(); c.translate(x, y); c.rotate(ln);
      const P = AP.soft(-w, -h * 0.4, -w * 0.8, -h * 0.92, -w * 0.2, -h * Q(0.86, 1.02), w * 0.5, -h * Q(0.9, 1.02), w * 0.92, -h * 0.7, w * 1.02, h * 0.1, w * 0.86, h * 0.82, w * 0.1, h * 0.98, -w * 0.7, h * 0.92, -w * 1.02, h * 0.4);
      Quill.fill(c, P, col); AP.inside(c, P, d => { Quill.dabs(d, [-w, -h, w * 2, h * 2], [qMix(col, '#e6d4a8', 0.5), qMix(col, '#4c3521', 0.45), qMix(col, '#7a6a48', 0.4)], 14, { size: [6, 16], a: 0.4, turn: 0.5, seed: sd }); const g = d.createLinearGradient(0, -h, 0, h); g.addColorStop(0, 'rgba(255,240,204,0.34)'); g.addColorStop(0.4, 'rgba(255,240,204,0)'); g.addColorStop(1, 'rgba(34,20,14,0.52)'); d.fillStyle = g; d.fillRect(-w - 2, -h - 1, w * 2 + 4, h * 2 + 2);
        const W0 = []; for (let q = -w; q < w; q += 2.6) W0.push([q, -h, q + 1.6, h]); for (let q = -h; q < h; q += 2.4) W0.push([-w, q, w, q + 0.8]); Quill.lines(d, W0, 0.45, rgbaOf(ink, 0.32), { a: 0, b: 0, seed: sd }); });
      Quill.ink(c, P, 1.15, ink, { seed: sd, wob: 0.2 }); const s = sd & 1 ? 1 : -1; Quill.lines(c, [[s * w * 0.72, -h * 0.8, s * w * 0.62, 0, s * w * 0.74, h * 0.8], [s * w * 0.86, -h * 0.5, s * w * 0.76, 0, s * w * 0.88, h * 0.5]], 0.9, rgbaOf(ink, 0.8), { smooth: true, a: 0, b: 0.2 }); if (sd % 5 === 0) Quill.lines(c, [[-4, -1, 0, 0.6, 4, -0.6], [-3, -2, -2.4, 1], [0, -1.4, 0.4, 2], [3, -2, 3.4, 1]], 0.8, '#4a3426', { a: 0, b: 0 }); c.restore();
    });
  },
  // planks from the old barn, four to a cell, no two alike
  wood(c, S) {
    c.fillStyle = '#241812'; c.fillRect(-3, -3, S + 6, S + 6); const R = Brush.rng(11), L = [], h = 7.5; for (let j = 0; j < S / h; j++) { const n = j % 3 ? 2 : 3, x0 = R(0, S), D = Array.from({ length: n }, () => R(0.7, 1.3)), m = D.reduce((a, b) => a + b); let x = x0; for (const d of D) { const l = d / m * S; L.push([x % S, j * h + h / 2, l, R.int(1, 999), R()]); x += l; } }
    AP.tiled(c, S, L, S, (x, y, l, sd, k) => {
      const Q = Brush.rng(sd), col = k < 0.12 ? '#8a4c3a' : k < 0.4 ? '#8f6c48' : k < 0.72 ? '#a07a50' : '#7f6446', ink = AP.ink(col), y0 = y - h / 2 + 0.3, y1 = y + h / 2 - 0.3, P = AP.poly(x + 0.5, y0 + Q(0, 0.5), x + l * 0.5, y0 + Q(-0.3, 0.4), x + l - 0.5, y0 + Q(0, 0.5), x + l - Q(0.4, 1.2), y, x + l - 0.5, y1, x + l * 0.4, y1 + Q(-0.4, 0.3), x + 0.5, y1);
      Quill.fill(c, P, col); AP.inside(c, P, d => { Quill.dabs(d, [x, y0, l, h], [qMix(col, '#e2c48e', 0.42), qMix(col, '#3a2418', 0.42), qMix(col, '#8b7f70', 0.5)], Math.round(l / 7), { size: [14, 44], a: 0.4, turn: 0.04, seed: sd }); const G = []; for (let i = 0; i < l / 12; i++) { const X = x + Q(-4, l), Y = Q(y0 + 1, y1 - 1), m = Q(10, 34); G.push([X, Y, X + m * 0.5, Y + Q(-0.7, 0.7), X + m, Y + Q(-0.5, 0.5)]); } Quill.lines(d, G, 0.6, rgbaOf(ink, 0.6), { smooth: true, seed: sd });
        if (sd % 3 === 0) { const X = x + l * Q(0.2, 0.8); d.fillStyle = rgbaOf(ink, 0.75); d.beginPath(); d.ellipse(X, y, 2.2, 1.3, 0.1, 0, 6.3); d.fill(); Quill.ink(d, AP.disc(X, y, 4, 2.4), 0.6, rgbaOf(ink, 0.7)); } d.fillStyle = 'rgba(255,236,196,0.36)'; d.fillRect(x, y0, l, 1); d.fillStyle = 'rgba(22,12,10,0.4)'; d.fillRect(x, y1 - 1.5, l, 1.6); });
      Quill.ink(c, P, 0.95, ink, { seed: sd, wob: 0.15 }); AP.rivets(c, [[x + 3, y - 1.4], [x + 3, y + 1.6], [x + l - 3, y - 1.4], [x + l - 3, y + 1.6]], 0.75, '#8f8a84');
    });
  },
  // cut stone in courses, some blocks two courses high
  stone(c, S) {
    c.fillStyle = '#2f2d31'; c.fillRect(-3, -3, S + 6, S + 6); const R = Brush.rng(23), L = [], h = 10, taken = new Set(); for (let j = 0; j < S / h; j++) for (let i = 0; i < S / 10; i++) { if (taken.has(i + ',' + j)) continue; let w = 1; const m = R.int(1, 3); while (w < m && !taken.has((i + w) % (S / 10) + ',' + j) && i + w < S / 10) w++; const tall = R() < 0.2 && w > 1 && j + 1 < S / h && Array.from({ length: w }, (_, q) => !taken.has(i + q + ',' + (j + 1))).every(Boolean); for (let q = 0; q < w; q++) { taken.add(i + q + ',' + j); if (tall) taken.add(i + q + ',' + (j + 1)); } L.push([i * 10 + w * 5, j * h + (tall ? h : h / 2), w * 5, tall ? h : h / 2, R.int(1, 999), R()]); }
    AP.tiled(c, S, L, 17, (x, y, w, k, sd, u) => {
      const Q = Brush.rng(sd), col = u < 0.2 ? '#8b8478' : u < 0.45 ? '#7c828a' : u < 0.75 ? '#8c8e8f' : '#73777d', ink = AP.ink(col), W2 = w - 0.6, H2 = k - 0.6, q = () => Q(0, 1.1), P = AP.poly(x - W2 + q(), y - H2 + 1.2, x - W2 + 1.4, y - H2 + q() * 0.5, x + W2 - 1.4, y - H2 + q() * 0.5, x + W2 - q() * 0.5, y - H2 + 1.3, x + W2 - q(), y + H2 - 1.2, x + W2 - 1.5, y + H2 - q() * 0.4, x - W2 + 1.3, y + H2 - q() * 0.4, x - W2 + q() * 0.5, y + H2 - 1.3);
      Quill.fill(c, P, col); AP.inside(c, P, d => { Quill.dabs(d, [x - w, y - k, w * 2, k * 2], [qMix(col, '#ece4d0', 0.4), qMix(col, '#2c2c36', 0.42), qMix(col, '#7a7460', 0.4)], 10, { size: [5, 15], a: 0.42, turn: 1.4, seed: sd }); d.fillStyle = 'rgba(255,248,226,0.4)'; d.fillRect(x - w, y - k, w * 2, 1.8); d.fillRect(x + W2 - 1.4, y - k, 1.4, k * 2); d.fillStyle = 'rgba(20,18,28,0.42)'; d.fillRect(x - w, y + H2 - 2, w * 2, 2.4); d.fillRect(x - w, y - k, 1.8, k * 2);
        if (sd % 7 === 0) { d.fillStyle = 'rgba(98,112,62,0.8)'; d.beginPath(); for (let i = 0; i < 9; i++) d.ellipse(x + Q(-w, w), y + k - Q(0, 4), Q(1, 2.6), Q(0.8, 1.7), 0, 0, 6.3); d.fill(); } });
      Quill.shade(c, P, ink, { a: 0.42, k: 0.4, gap: 2.2, seed: sd }); Quill.ink(c, P, 1, ink, { seed: sd, wob: 0.2 }); if (sd % 4 === 0) Quill.lines(c, [[x - w * 0.3, y - k + 1, x - w * 0.1, y - k * 0.2, x - w * 0.35, y + k * 0.5]], 0.8, rgbaOf(ink, 0.8), { a: 0, b: 0.7 });
    });
  },
  // scrap: plates off the machines in the yard, riveted over each other
  metal(c, S) {
    c.fillStyle = '#1e1d21'; c.fillRect(-3, -3, S + 6, S + 6); const R = Brush.rng(37), L = []; for (let j = 0; j < S / 30; j++) for (let i = 0; i < S / 60; i++) L.push([i * 60 + (j & 1) * 30 + 30, j * 30 + 15, R.int(1, 999), (i + j * 2) % 5]);
    AP.tiled(c, S, L, 34, (x, y, sd, k) => {
      const Q = Brush.rng(sd), col = ['#7f8a8f', '#8c8a80', '#6f7d86', '#7d8568', '#8a7a68'][k], w = 29.6, h = 14.6, P = AP.poly(x - w, y - h, x - w * 0.2, y - h + Q(-0.3, 0.4), x + w, y - h, x + w - 0.3, y + h * 0.4, x + w, y + h, x + w * 0.1, y + h - Q(-0.3, 0.5), x - w, y + h);
      if (k === 2) { Quill.fill(c, P, col); AP.inside(c, P, d => { for (let X = x - w; X < x + w; X += 6) { const g = d.createLinearGradient(X, 0, X + 6, 0); g.addColorStop(0, 'rgba(20,24,30,0.6)'); g.addColorStop(0.45, 'rgba(238,238,224,0.5)'); g.addColorStop(1, 'rgba(20,24,30,0.45)'); d.fillStyle = g; d.fillRect(X, y - h, 6.1, h * 2); } Quill.dabs(d, [x - w, y - h, w * 2, h * 2], ['#8a5230', '#6b7a82'], 9, { size: [8, 22], a: 0.34, ang: 1.57, turn: 0.1, seed: sd }); }); const V = []; for (let X = x - w + 6; X < x + w - 1; X += 6) V.push([X, y - h, X, y + h]); Quill.lines(c, V, 0.8, 'rgba(26,24,28,0.75)', { a: 0, b: 0, seed: sd }); Quill.ink(c, P, 1.3, '#1f1d21', { seed: sd, wob: 0.1 }); }
      else AP.iron(c, P, col, { rust: k === 4 ? 1.7 : 0.7, seed: sd, w: 1.3, k: 0.45 });
      if (k === 3) { c.save(); P.on(c); c.clip(); c.fillStyle = 'rgba(196,160,62,0.85)'; c.fillRect(x - 25, y + 4, 50, 6.4); c.fillStyle = 'rgba(38,34,34,0.9)'; for (let i = -1; i < 6; i++) { c.beginPath(); c.moveTo(x - 25 + i * 9, y + 10.4); c.lineTo(x - 20 + i * 9, y + 4); c.lineTo(x - 15.6 + i * 9, y + 4); c.lineTo(x - 20.6 + i * 9, y + 10.4); c.fill(); } c.restore(); Quill.lines(c, [[x - 25, y + 4, x + 25, y + 4], [x - 25, y + 10.4, x + 25, y + 10.4]], 0.8, '#1f1d21', { a: 0, b: 0 }); }
      const V = []; for (let i = -2; i <= 2; i++) V.push([x + i * 13, y - h + 3.2], [x + i * 13, y + h - 3.2]); V.push([x - 26, y], [x + 26, y]); AP.rivets(c, V, 1.25, '#b3aea2'); if (sd % 3 === 0) Quill.lines(c, [[x - 12, y + 2, x - 4, y - 4], [x - 9, y + 4, x - 2, y - 2]], 0.7, 'rgba(236,232,216,0.6)');
    });
  },
  // rose quartz that has grown together: great faces, each its own way to the light
  crystal(c, S) {
    c.fillStyle = '#7a3350'; c.fillRect(-3, -3, S + 6, S + 6); const n = Math.max(2, S / 30), d = S / n, R = Brush.rng(61), G = Array.from({ length: n * n }, () => [R(-0.34, 0.34) * d, R(-0.34, 0.34) * d]), at = (i, j) => { const q = G[((j % n + n) % n) * n + (i % n + n) % n]; return [i * d + q[0] + (j & 1 ? d * 0.4 : 0), j * d + q[1]]; }, L = [];
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const a = at(i, j), b = at(i + 1, j), e = at(i, j + 1), f = at(i + 1, j + 1); L.push([a[0], a[1], [a, b, f], R(), i * 7 + j], [a[0], a[1], [a, f, e], R(), i * 7 + j + 50]); }
    AP.tiled(c, S, L, d * 2.2, (x0, y0, V, k, sd) => {
      const q = V.flat(), P = AP.poly(...q), cx = (q[0] + q[2] + q[4]) / 3, cy = (q[1] + q[3] + q[5]) / 3, col = hexOf(k < 0.3 ? qMix('#b3607f', '#f2c4cc', 0.62) : k < 0.55 ? qMix('#b3607f', '#e79aae', 0.5) : k < 0.8 ? '#b3607f' : '#8f4365'); const g = c.createLinearGradient(cx + 12, cy - 14, cx - 12, cy + 14); g.addColorStop(0, hexOf(qMix(col, '#fff0ec', 0.42))); g.addColorStop(0.6, col); g.addColorStop(1, hexOf(qMix(col, '#4c1f3c', 0.42))); Quill.fill(c, P, g);
      AP.inside(c, P, o => { Quill.dabs(o, P.box(), [qMix(col, '#fff2ee', 0.5), qMix(col, '#5a2446', 0.4)], 5, { size: [10, 26], a: 0.3, ang: -0.8 + k, turn: 0.2, seed: sd }); }); Quill.ink(c, P, 0.95, 'rgba(74,26,52,0.85)', { seed: sd, wob: 0.15 }); Quill.lines(c, [[q[0] * 0.8 + cx * 0.2, q[1] * 0.8 + cy * 0.2, cx * 0.86 + q[4] * 0.14, cy * 0.86 + q[5] * 0.14]], 0.8, 'rgba(255,240,240,0.65)', { a: 0.2, b: 0.8, seed: sd });
    });
  },
};

// the end of a wall, along one side of a cell (0 top, 1 right, 2 foot, 3 left)
AP.rim = {
  strip(c, side, h, fn) { c.save(); if (side === 1) { c.translate(T, 0); c.rotate(1.5708); } else if (side === 2) { c.translate(T, T); c.rotate(3.1416); } else if (side === 3) { c.translate(0, T); c.rotate(-1.5708); } fn(side); c.restore(); }, // (drawn along the top; x runs on 30 px)
  dirt(c, side) { this.strip(c, side, 3, () => { Quill.line(c, [0, 0.6, 9, 0.2, 20, 0.9, 30, 0.6], 1.6, '#33241a', { smooth: true, a: 0, b: 0, seed: side, wob: 0.3 }); if (side < 2) Quill.line(c, [1, 2.4, 14, 1.9, 29, 2.5], 1, 'rgba(255,238,200,0.4)', { smooth: true, seed: side }); }); },
  wood(c, side) { // a cap plank on top, posts at the sides
    this.strip(c, side, 6, () => { const h = side === 0 ? 5.4 : side === 2 ? 3 : 5, col = side === 0 ? '#ab8558' : side === 1 ? '#9a7349' : '#7a5b3c', ink = AP.ink(col), P = AP.box(-0.6, 0.3, 31.2, h); Quill.fill(c, P, col); AP.inside(c, P, d => Quill.dabs(d, [0, 0.6, 30, h - 0.6], [qMix(col, '#e8cd98', 0.45), qMix(col, '#3a2418', 0.4)], 5, { size: [10, 24], a: 0.4, turn: 0.04, seed: side })); Quill.lines(c, [[2, h * 0.5, 13, h * 0.42, 27, h * 0.56], [6, h * 0.75, 20, h * 0.72]], 0.55, rgbaOf(ink, 0.6), { smooth: true }); Quill.lines(c, [[0, 0.5, 30, 0.5], [0, h + 0.2, 30, h + 0.2]], 1.15, ink, { a: 0, b: 0, seed: side }); AP.rivets(c, [[7.5, h * 0.52], [22.5, h * 0.52]], 0.85, '#8f8a84'); }); },
  stone(c, side) { // coping stones on top, longer ones down the sides
    this.strip(c, side, 6, () => { if (side === 2) { Quill.line(c, [0, 0.6, 30, 0.6], 1.6, '#2b2a30', { a: 0, b: 0 }); return; } const h = side ? 4.4 : 5.6; for (const [x, w, col] of [[0, 15, '#9b998f'], [15, 15, '#8d9094']]) { const P = AP.poly(x + 0.4, 0.8, x + 1.2, 0.3, x + w - 1, 0.3, x + w - 0.3, 1, x + w - 0.4, h - 0.6, x + 0.6, h), ink = AP.ink(col); Quill.fill(c, P, side === 3 ? hexOf(qMix(col, '#3a3a46', 0.3)) : col); c.fillStyle = 'rgba(255,250,232,0.42)'; if (side !== 3) c.fillRect(x + 1, 0.6, w - 2, 1.5); Quill.lines(c, [[x + 4, h - 1, x + 7, h - 3], [x + 7, h - 1, x + 10, h - 3]], 0.6, rgbaOf(ink, 0.6)); Quill.ink(c, P, 1.05, ink, { seed: x + side, wob: 0.15 }); } }); },
  metal(c, side) { this.strip(c, side, 5, () => { const P = AP.box(-0.6, 0.3, 31.2, side === 2 ? 3.4 : 4.6); AP.iron(c, P, side === 0 ? '#9a9a94' : '#767d82', { w: 0.01, seed: side + 2, sh: 0.1 }); Quill.lines(c, [[0, 0.5, 30, 0.5], [0, side === 2 ? 3.8 : 5, 30, side === 2 ? 3.8 : 5]], 1.1, '#1f1d21', { a: 0, b: 0, seed: side }); AP.rivets(c, [[5, 2.7], [15, 2.7], [25, 2.7]], 1, '#b8b2a4'); }); },
  crystal(c, side) { this.strip(c, side, 5, () => { const P = AP.box(-0.6, 0.3, 31.2, 4.2); AP.iron(c, P, side === 0 ? '#8f8d8a' : '#6a6c74', { w: 0.01, seed: side + 7, sh: 0.1 }); Quill.lines(c, [[0, 0.5, 30, 0.5], [0, 4.6, 30, 4.6]], 1.1, '#231c24', { a: 0, b: 0, seed: side }); AP.rivets(c, [[4, 2.5], [26, 2.5]], 1.1, '#d9a24a'); Quill.line(c, [1, 6, 29, 6], 1, 'rgba(255,226,232,0.55)'); }); },
};

Object.assign(AP, {
  // cracks over a block, n = 1..3, v = which of three
  cracks(c, n, v) {
    const Q = [[[5, 1, 12, 11, 8, 19, 14, 29], [12, 11, 22, 8, 28, 14], [8, 19, 18, 22, 25, 29], [20, 1, 22, 8], [18, 22, 28, 20]], [[27, 2, 17, 12, 20, 21, 12, 29], [17, 12, 7, 9, 1, 15], [20, 21, 29, 24], [7, 9, 9, 1], [7, 9, 4, 24]], [[14, 1, 15, 10, 6, 17, 9, 29], [15, 10, 25, 15, 23, 28], [6, 17, 1, 14], [25, 15, 29, 9], [15, 10, 24, 2]]][v].slice(0, n + (n > 1 ? 1 : 0) + (n > 2 ? 1 : 0));
    Quill.lines(c, Q.map(q => q.map((e, i) => e + (i & 1 ? 0.9 : 0.9))), 0.9 + n * 0.12, 'rgba(255,244,220,0.42)', { a: 0, b: 0.6, seed: v }); Quill.lines(c, Q, 1 + n * 0.42, 'rgba(24,14,16,0.92)', { a: 0, b: 0.6, seed: v + 3, wob: 0.6 });
    if (n > 2) for (const P of [this.poly(9, 14, 14, 11, 16, 17, 11, 19), this.poly(20, 20, 25, 19, 24, 25)]) { Quill.fill(c, P, 'rgba(20,12,14,0.85)'); Quill.ink(c, P, 0.8, 'rgba(255,240,214,0.3)'); }
  },
  // what is worth digging for, in a cell of rock (its middle at 0, 0)
  ore(c, kind, v = 0) {
    const R = Brush.rng(v * 13 + kind.length * 7), V = []; for (let i = 0; i < 4; i++) { const a = R(0, 6.28); V.push([Math.cos(a) * 3, Math.sin(a) * 3, Math.cos(a + 0.3) * 9, Math.sin(a + 0.3) * 8, Math.cos(a) * 14, Math.sin(a) * 12]); } Quill.lines(c, V, 1.6, 'rgba(26,22,26,0.7)', { smooth: true, a: 0, b: 0.8, seed: v });
    if (kind === 'gem') { for (const [x, y, l, a, w, col] of [[-6, 8, 17, -0.5, 6, '#a9506f'], [7, 9, 15, 0.45, 5.4, '#b86480'], [0, 9, 23, 0.03, 7.4, '#cf8097']]) { c.save(); c.translate(x, y); c.rotate(a); const P = this.poly(-w / 2, 0, -w / 2, -l * 0.7, 0, -l, w / 2, -l * 0.72, w / 2, 0); Quill.fill(c, P, col); Quill.fill(c, this.poly(0.4, 0, 0.4, -l * 0.66, 0, -l, w / 2, -l * 0.72, w / 2, 0), hexOf(qMix(col, '#ffe9e6', 0.5))); Quill.fill(c, this.poly(-w / 2, -l * 0.7, 0, -l, 0.4, -l * 0.66), hexOf(qMix(col, '#ffe9e6', 0.28))); Quill.lines(c, [[0.4, 0, 0.4, -l * 0.66, 0, -l], [-w / 2, -l * 0.7, 0.4, -l * 0.66, w / 2, -l * 0.72]], 0.7, '#4a1a34', { a: 0, b: 0 }); Quill.ink(c, P, 1.2, '#3c1630', { seed: v }); c.restore(); } this.lit(c, 0, -2, 16, '#ff9ab0', 0.3); return; }
    const A = kind === 'gold' ? ['#c8952f', '#f4dc8a', '#5c3a12'] : ['#a8623c', '#e8b48a', '#43211a'], N = []; for (let i = 0; i < 7; i++) { const a = i * 0.9 + v, d = i ? R(6, 11) : 0; N.push([Math.cos(a) * d, Math.sin(a) * d * 0.85, i ? R(2, 4.2) : 5.6]); }
    for (const [x, y, r] of N) { const q = [], m = 6; for (let i = 0; i < m; i++) { const a = i / m * 6.28 + v, k = r * R(0.78, 1.14); q.push(x + Math.cos(a) * k, y + Math.sin(a) * k * 0.86); } const P = this.poly(...q); Quill.fill(c, P, A[0]); c.save(); P.on(c); c.clip(); c.fillStyle = A[1]; c.beginPath(); c.ellipse(x + r * 0.35, y - r * 0.4, r * 0.6, r * 0.4, 0.5, 0, 6.3); c.fill(); c.fillStyle = rgbaOf(A[2], 0.5); c.beginPath(); c.ellipse(x - r * 0.4, y + r * 0.6, r * 0.9, r * 0.45, 0.3, 0, 6.3); c.fill(); c.restore(); Quill.ink(c, P, 1, A[2], { seed: v + r }); }
  },

  /* ---------- the Heart: rose quartz the old roots brought up, on the farm's foundation stone ---------- */
  HEART: [0, 27, -8, 21, -15, 14, -23, 5, -29, -3, -30.5, -9, -29, -15, -25, -21, -20, -26, -14, -28.4, -9, -27, -4, -23, 0, -17, 4, -23, 9, -27, 14, -28.4, 20, -26, 25, -21, 29, -15, 30.5, -9, 29, -3, 23, 5, 15, 14, 8, 21],
  heartBack(c) {
    QB.shadow(c, 0, 1, 50, 0.4); const t = '#6d553f'; for (const [s, a] of [[-1, 0], [1, 4]]) { QB.limb(c, [s * 30, 2, s * 37, -16, s * 34, -36, s * 25, -56, s * 14, -70], 9, 2.4, t, 11 + a, { gnarl: 1.6 }); QB.limb(c, [s * 34, -34, s * 41, -46, s * 40, -57], 4, 1.4, t, 14 + a); QB.limb(c, [s * 18, -4, s * 22, -16, s * 15, -26], 7, 3, t, 21 + a, { gnarl: 1.5 }); }
    for (const [w, y, h, sd] of [[47, 2, 9, 4], [37, -7, 9, 9]]) { QB.stones(c, -w, y - h, w * 2, h, '#8e8a82', sd, { row: h, moss: 1.4 }); Quill.ink(c, this.box(-w, y - h, w * 2, h), 1.5, '#2f2b2c', { seed: sd }); }
  },
  heartFront(c) {
    const t = '#77603f'; for (const s of [-1, 1]) { QB.limb(c, [s * 44, 3, s * 38, -8, s * 27, -17, s * 20, -25, s * 21, -34], 7.4, 2, s < 0 ? '#6d553f' : t, 31 + s, { gnarl: 1.6 }); QB.limb(c, [s * 26, 4, s * 17, -6, s * 9, -16, s * 4, -20], 5.6, 1.8, t, 41 + s, { gnarl: 1.4 }); QB.limb(c, [s * 30, -15, s * 36, -26, s * 33, -34], 3.6, 1.2, t, 51 + s); const L = [[s * 41, -30], [s * 37, -48], [s * 30, -38]]; for (const [x, y] of L) QB.leaf(c, x, y, 8, s > 0 ? -0.6 : -2.5, '#a8743a'); }
    this.tufts(c, -52, 52, 3, 8, 6, 26);
  },
  // the stone itself, its middle at (0, 0). hurt 0, 1, 2: how badly it is cracked
  heartStone(c, hurt) {
    const H = this.HEART, P = Quill.path(g => { const e = Quill.curve(H, true); g.moveTo(e[0], e[1]); for (let i = 2; i < e.length; i += 2) g._add(e[i], e[i + 1], 0); g.closePath(); }), ink = '#4a1630', col = '#b9486e';
    Quill.fill(c, P, col); this.inside(c, P, d => {
      // its faces: an inner table and a ring of slanted ones round it
      const I = [0, 13, -12, 3, -16, -8, -10, -15, 0, -9, 10, -15, 16, -8, 12, 3], O = [0, 34, -20, 14, -38, -8, -18, -36, 0, -22, 18, -36, 38, -8, 20, 14], n = 8;
      for (let i = 0; i < n; i++) { const j = (i + 1) % n, q = [I[i * 2], I[i * 2 + 1], O[i * 2], O[i * 2 + 1], O[j * 2], O[j * 2 + 1], I[j * 2], I[j * 2 + 1]], mx = (q[2] + q[4]) / 2, my = (q[3] + q[5]) / 2, k = clamp((mx * 0.55 - my * 0.83) / 30, -1, 1), F = this.poly(...q); Quill.fill(d, F, hexOf(k > 0 ? qMix(col, '#ffdcd8', 0.2 + k * 0.6) : qMix(col, '#56183a', 0.12 - k * 0.62))); Quill.dabs(d, F.box(), [qMix(col, '#ffd6d2', 0.6), qMix(col, '#5c1c3c', 0.5)], 7, { size: [8, 20], a: 0.24, ang: i, turn: 0.2, seed: i }); }
      const F = this.poly(...I), g = d.createLinearGradient(12, -16, -10, 12); g.addColorStop(0, '#f8c9cb'); g.addColorStop(0.5, '#d9738f'); g.addColorStop(1, '#a83c62'); Quill.fill(d, F, g); const L = []; for (let i = 0; i < n; i++) L.push([I[i * 2], I[i * 2 + 1], O[i * 2] * 0.9, O[i * 2 + 1] * 0.9]); Quill.lines(d, L, 1, rgbaOf(ink, 0.75), { a: 0, b: 0.3 }); Quill.ink(d, F, 1, rgbaOf(ink, 0.8)); Quill.lines(d, [[-9, -11, -3, -7, 2, -4], [4, 6, 9, -1, 13, -8], [-20, -20, -12, -23], [19, -22, 26, -14]], 1.3, 'rgba(255,244,240,0.8)', { smooth: true, a: 0.4, b: 0.6 });
      Quill.hatch(d, [-32, -30, 64, 60], { ang: 2.3, gap: 3, len: 9, w: 0.75, col: ink, a: 0.55, dens: (x, y) => clamp((-x * 0.55 + y * 0.8) / 34 - 0.12, 0, 0.8), seed: 3 });
      if (hurt) { Quill.lines(d, [[9, -28, 1, -12, 8, 0, 0, 12, 3, 24]], hurt > 1 ? 3 : 2, '#30091c', { a: 0, b: 0.4, wob: 0.8 }); Quill.lines(d, [[1, -12, -13, -7, -24, -10], [8, 0, 21, -3], [0, 12, -9, 14]].slice(0, hurt > 1 ? 3 : 1), 1.8, '#30091c', { a: 0, b: 0.7, wob: 0.8 }); Quill.lines(d, [[10, -27, 2.4, -12, 9.4, 0]], 0.8, 'rgba(255,232,226,0.7)'); }
    }); Quill.ink(c, P, 2.1, ink, { seed: 4, wob: 0.2 });
    if (hurt > 1) { const M = this.poly(25, -22, 32, -17, 29, -8, 22, -14); Quill.fill(c, M, '#30091c'); Quill.ink(c, M, 1, ink); }
  },

  /* ---------- the gunsmith's rack and the workbench beside the Heart ---------- */
  hut(c, seed, roof) {
    QB.shadow(c, 0, 1, 24, 0.36); for (const s of [-1, 1]) QB.beam(c, s * 15, 2, s * 15, -58, 4.4, '#7d5f42', seed + s); QB.boards(c, -15, -52, 30, 34, '#8f7150', seed, { row: 6.8, nails: 0 }); const B = this.box(-15, -52, 30, 34); c.fillStyle = 'rgba(30,18,16,0.32)'; c.fillRect(-15, -52, 30, 7); Quill.ink(c, B, 1.2, '#2e211b');
    const P = this.poly(-23, -55, -17, -65, 17, -66, 23, -56, 21, -53, -21, -52), ink = this.ink(roof); Quill.fill(c, P, roof); this.inside(c, P, d => { const S = []; for (let j = 0; j < 3; j++) for (let i = -5; i < 5; i++) S.push([i * 6 + (j & 1) * 3, -64 + j * 4.4, i * 6 + (j & 1) * 3 - 0.6, -59.6 + j * 4.4]); Quill.dabs(d, [-24, -66, 48, 14], [qMix(roof, '#e8d0a8', 0.4), qMix(roof, '#2a1a1a', 0.45)], 16, { size: [5, 14], a: 0.42, turn: 0.3, seed }); Quill.lines(d, [...S, [-22, -60.4, 22, -61], [-23, -56, 23, -56.6]], 0.9, rgbaOf(ink, 0.85), { a: 0, b: 0 }); }); Quill.ink(c, P, 1.6, ink, { seed });
  },
  gunStall(c) {
    this.hut(c, 5, '#7a4a3a'); for (const x of [-10, 9]) { Quill.line(c, [x, -33, x, -29.6], 2.6, '#2a1f1a', { a: 0, b: 0 }); Quill.line(c, [x, -33, x, -30], 1.4, '#a48a62', { a: 0, b: 0 }); }
    // a box of shells and an oil can under it
    QB.crate(c, -6, 1, 15, { wood: '#94704a' }); for (let i = 0; i < 4; i++) { const P = this.round(-11.4 + i * 3, -18.6, 2.3, 5, 0.8); Quill.fill(c, P, i % 2 ? '#a8463a' : '#b8913f'); Quill.ink(c, P, 0.8, this.INK); } const O = this.poly(5, 1, 4.6, -7, 7, -10, 7.4, -14, 9, -14, 9.6, -10, 12.4, -7, 12, 1); this.iron(c, O, '#76503c', { rust: 0.6, w: 1.1 }); this.tufts(c, -22, 22, 2, 7, 3, 12);
  },
  workBench(c) {
    this.hut(c, 9, '#5c6350'); Quill.lines(c, [[-9, -45, -9, -39], [9, -46, 9, -40]], 1.6, '#4a4240', { a: 0, b: 0 }); QB.beam(c, -20, -14, 20, -14, 5, '#a07c54', 6); for (const s of [-1, 1]) QB.beam(c, s * 13, 2, s * 13, -12, 4, '#7d5f42', 7 + s);
    // a vice, a cog wheel, a spanner
    this.iron(c, this.poly(9, -17, 9, -23, 13, -23, 13, -20, 17, -20, 17, -17), '#5f686e', { w: 1 }); const g = []; for (let i = 0; i < 20; i++) { const a = i / 20 * 6.283, r = i % 4 < 2 ? 7 : 5.4; g.push(-4 + Math.cos(a) * r, -5 + Math.sin(a) * r); } this.iron(c, this.poly(...g), '#8a7a60', { rust: 1, w: 1.1 }); Quill.form(c, this.disc(-4, -5, 2), '#3a302c', { w: 0.9 }); this.tufts(c, -22, 22, 2, 7, 8, 12);
  },

  /* ---------- drops and chests ---------- */
  // a crate of the relief plane. kit: 'med' (a bottle and a heart on its side), else a star
  crate(c, kit) {
    QB.crate(c, 0, 0, 30, { wood: '#a58154' }); const col = kit === 'med' ? '#e9dcc0' : '#d9c79a', P = this.round(-9.6, -24.6, 19.2, 19, 2.4); Quill.form(c, P, col, { w: 1.3, seed: 3 });
    if (kit === 'med') { const H = this.soft(0, -8.6, -6.4, -15, -6.6, -19.4, -3.4, -21, 0, -18.4, 3.4, -21, 6.6, -19.4, 6.4, -15); Quill.form(c, H, '#a83f42', { w: 1.2 }); c.fillStyle = 'rgba(255,240,226,0.7)'; c.beginPath(); c.ellipse(3.4, -18, 1.6, 1, 0.5, 0, 6.3); c.fill(); }
    else { const q = []; for (let i = 0; i < 10; i++) { const a = -1.571 + i * 0.6283, r = i & 1 ? 3.2 : 7.6; q.push(Math.cos(a) * r, -15 + Math.sin(a) * r); } Quill.form(c, this.poly(...q), '#7d8a5c', { w: 1.2 }); }
  },
  chute(c) { // the crate hangs at (0, 0)
    Quill.lines(c, [-37, -20, -6, 8, 21, 37].map((a, i) => [a, -76 + Math.abs(a) * 0.07, a * 0.5, -48, i < 3 ? -11 : 11, -27]), 0.9, '#4a3f36', { smooth: true, a: 0, b: 0 });
    const D = Quill.path(g => { g.moveTo(-42, -73); g.bezierCurveTo(-42, -108, -22, -124, 0, -124); g.bezierCurveTo(22, -124, 42, -108, 42, -73); g.quadraticCurveTo(35, -80, 28, -73); g.quadraticCurveTo(21, -80, 14, -73); g.quadraticCurveTo(7, -80, 0, -73); g.quadraticCurveTo(-7, -80, -14, -73); g.quadraticCurveTo(-21, -80, -28, -73); g.quadraticCurveTo(-35, -80, -42, -73); g.closePath(); }), col = '#cdbf9c';
    Quill.fill(c, D, col); this.inside(c, D, d => { for (let i = -1; i < 2; i++) { const F = Quill.path(g => { g.moveTo(i * 28 - 7 * 1, -70); g.quadraticCurveTo(i * 24 - 6, -108, 0, -124); g.quadraticCurveTo(i * 24 + 6, -108, i * 28 + 7, -70); g.closePath(); }); Quill.fill(d, F, '#a8553c'); } Quill.dabs(d, [-42, -124, 84, 54], ['#efe2bf', '#6d4a3a', '#c0a47c'], 34, { size: [10, 30], a: 0.3, ang: (x) => 1.57 + x * 0.012, turn: 0.2, seed: 4 }); Quill.hatch(d, [-42, -124, 84, 54], { ang: 2.2, gap: 3.4, len: 11, w: 0.8, col: '#3c2c26', a: 0.5, dens: (x, y) => clamp(-x / 46 + (y + 100) / 60, 0, 0.8) }); });
    Quill.lines(c, [-28, -14, 0, 14, 28].map(a => [a, -73, a * 0.86, -104, 0, -124]), 1, '#3c2c26', { smooth: true, a: 0, b: 0 }); Quill.ink(c, D, 1.8, '#2e221d', { seed: 5 });
  },
  chest(c, open) {
    const w = '#7f5c3c', ink = this.ink(w); QB.shadow(c, 0, 1, 24, 0.4); QB.boards(c, -18, -15, 36, 16, w, 6, { row: 5.4, nails: 0 }); Quill.ink(c, this.box(-18, -15, 36, 16), 1.5, ink);
    if (open) { const K = this.poly(-18, -14, -19, -24, 19, -24, 18, -14); Quill.fill(c, K, '#33231a'); Quill.ink(c, K, 1.2, ink); const G = this.soft(-16, -14, -10, -20, 0, -22, 10, -20, 16, -14, 0, -11); Quill.form(c, G, '#c8952f', { w: 1.1, seed: 3 }); for (let i = 0; i < 9; i++) { const P = this.disc(-12 + i * 3, -16 - (i % 3) * 2, 2.7, 1.7, i); Quill.fill(c, P, i % 2 ? '#e0b44e' : '#f0d58a'); Quill.ink(c, P, 0.7, '#5c3a12'); } QB.boards(c, -19, -35, 38, 12, '#6b5038', 7, { row: 6, nails: 0 }); Quill.ink(c, this.box(-19, -35, 38, 12), 1.4, ink); }
    else { const L = Quill.path(g => { g.moveTo(-19, -14); g.bezierCurveTo(-19, -29, -10, -30, 0, -30); g.bezierCurveTo(10, -30, 19, -29, 19, -14); g.closePath(); }); Quill.fill(c, L, '#8f6a45'); this.inside(c, L, d => QB.boards(d, -20, -31, 40, 18, '#8f6a45', 9, { row: 5.6, nails: 0 })); Quill.ink(c, L, 1.5, ink); }
    for (const x of [-13, 13]) { const P = this.box(x - 2, open ? -15 : -27, 4, open ? 16 : 28); this.iron(c, P, '#6d6a60', { v: 1, rust: 1, w: 1 }); } if (!open) { this.iron(c, this.round(-4.6, -18, 9.2, 9, 2), '#a8894a', { w: 1.1 }); c.fillStyle = '#2a1c16'; c.beginPath(); c.arc(0, -14.4, 1.5, 0, 6.3); c.fill(); c.fillRect(-0.7, -14, 1.4, 3); }
  },

  /* ---------- the turret: a gun off some old machine on a stand of its own, in a cell with its corner at (0, 0) ---------- */
  GUN: ['#737b7c', '#6f7d5c', '#a07e42'],
  // on: 0 on three legs, -1 bracketed to a wall at its left, 1 at its right, 2 hung from above. The axle is at (15, 12)
  gunFoot(c, lv, on) {
    const col = this.GUN[lv], leg = q => this.rod(c, q, 3.4, 3, '#55504c');
    if (on === 0) { leg([15, 14, 14, 29]); leg([14, 16, 3.4, 30]); leg([16, 16, 26.6, 30]); Quill.lines(c, [[8, 24, 22, 24]], 1.8, '#2a2524', { a: 0, b: 0 }); for (const x of [3, 14, 27]) { const P = this.round(x - 3.4, 28, 6.8, 2.6, 1); Quill.form(c, P, '#4a4542', { w: 0.9 }); } }
    else if (on === 2) { leg([15, 0, 15, 12]); const P = this.round(6, 0, 18, 4, 1); this.iron(c, P, '#6a665f', { w: 1.1 }); this.rivets(c, [[9, 2], [21, 2]], 1); }
    else { c.save(); if (on === 1) { c.translate(30, 0); c.scale(-1, 1); } const P = this.round(0, 5, 5, 24, 1); leg([3, 25, 14, 14]); leg([2, 13, 15, 13]); this.iron(c, P, '#6a665f', { v: 1, w: 1.1, rust: 1 }); this.rivets(c, [[2.5, 8], [2.5, 17], [2.5, 26]], 1); c.restore(); }
    const Y = this.poly(10, 9, 20, 9, 19, 18, 11, 18); this.iron(c, Y, col, { w: 1.2, rust: 0.4, seed: lv + 2 }); this.rivets(c, [[15, 13]], 1.8, '#c9c0ac');
  },
  // the gun, looking right, its axle at (0, 0)
  gunHead(c, lv) {
    const col = this.GUN[lv], tube = (y, l, w) => { this.iron(c, this.round(4, y - w / 2, l, w, 1), '#5b6064', { w: 1.1, seed: y + 9 }); this.iron(c, this.round(4 + l - 4, y - w / 2 - 0.9, 4.6, w + 1.8, 1), '#46474a', { w: 1 }); Quill.lines(c, [[9, y - w / 2, 9, y + w / 2], [13, y - w / 2, 13, y + w / 2]], 0.8, 'rgba(24,20,20,0.7)', { a: 0, b: 0 }); };
    if (lv === 0) tube(-1, 19, 5); else if (lv === 1) { tube(-4, 19, 4.4); tube(2, 19, 4.4); } else { tube(-5, 21, 3.8); tube(-0.6, 22, 3.8); tube(3.8, 21, 3.8); this.iron(c, this.round(15, -8, 3.4, 15, 1), '#b08a45', { v: 1, w: 1 }); }
    const B = this.soft(-13, -7, -4, -9.4, 6, -8, 8.6, 0, 6, 7, -5, 8.4, -13, 6, -14.6, 0); this.iron(c, B, col, { rust: lv ? 0.3 : 0.8, w: 1.5, seed: lv * 3 + 1 });
    // the drum of shells, the sight, a round window with an ember behind it
    this.iron(c, this.disc(-5, 9.4, 6, 5), '#7a6346', { rust: 0.6, w: 1.2 }); Quill.form(c, this.disc(-5, 9.4, 2, 1.6), '#3a302c', { w: 0.8 }); this.rod(c, [-8, -8, -8, -13], 2, 2); Quill.form(c, this.disc(-7, -13, 2.8, 2.2), lv > 1 ? '#c9a04a' : '#8a3c34', { w: 1 }); this.iron(c, this.disc(0.4, -1.6, 4), '#4e4a48', { w: 1.1 }); { const G = c.createRadialGradient(1.2, -2.4, 0.3, 0.4, -1.6, 2.9); G.addColorStop(0, '#ffe9b0'); G.addColorStop(0.5, '#c98a3a'); G.addColorStop(1, '#4e2a18'); c.fillStyle = G; c.beginPath(); c.arc(0.4, -1.6, 2.7, 0, 6.3); c.fill(); } for (let i = 0; i <= lv; i++) this.rivets(c, [[-11 + i * 0.4, -3 + i * 3.4]], 1.1, '#d6b25a');
  },
});
