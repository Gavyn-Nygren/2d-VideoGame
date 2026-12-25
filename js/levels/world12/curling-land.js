/* Pip & Bo - 12-1 Curling, the frozen river and its two snowy banks, drawn with the pen (js/quill.js) in kept pieces
   (js/slope.js). The river is seen at a slant: x along it, y across it. Everything is placed by the hash of its spot, so
   pieces painted apart join. The course of the river (cuMid, cuHalf, cuBack) is in js/levels/world12/curling.js.

     CUL.make(x0, x1)     once: { ice, far, near } for this stretch, each with draw(). Draw the ice first, then what lies on it
                          (holes, tracks, the crack), then the two banks over its edges
     CUL.tone(name, x)    a colour of the place at x (CUL.tones, one row for each part of the level); it fades into the next */
'use strict';

const CUL = {
  tones: [
    { sn: '#f7ecdb', sm: '#e2d8d2', ss: '#b0b1c0', sd: '#8088a0', line: '#54566e', i0: '#d3dcd8', i1: '#a9c4cd', i2: '#7ba0b4' },
    { sn: '#f4e8d9', sm: '#ddd4d1', ss: '#a9adbf', sd: '#7a84a0', line: '#4f546e', i0: '#c8d6d6', i1: '#9fbeca', i2: '#7299b0' },
    { sn: '#e6ecea', sm: '#c6d4da', ss: '#94abbc', sd: '#677f98', line: '#3d5068', i0: '#b8d0d3', i1: '#8cb3c0', i2: '#6290a6' },
    { sn: '#e9dfd2', sm: '#cbc4c0', ss: '#9b9aa2', sd: '#707280', line: '#4a4854', i0: '#c4cac4', i1: '#9ab0b3', i2: '#728f9a' },
    { sn: '#e0ebec', sm: '#bed3da', ss: '#8aabbc', sd: '#5e8098', line: '#335066', i0: '#a4cdd1', i1: '#6fa8b4', i2: '#3f7c8c' },
    { sn: '#8b9db4', sm: '#6d829d', ss: '#4d617f', sd: '#364863', line: '#1c2a40', i0: '#8ab8cc', i1: '#5d92ae', i2: '#3b6c8d' },
    { sn: '#eaf0f0', sm: '#c9d8df', ss: '#93aec0', sd: '#64809b', line: '#38506a', i0: '#c4e0e6', i1: '#90c0d0', i2: '#5d97b0' },
    { sn: '#eeeeec', sm: '#ced4dc', ss: '#9ba9bf', sd: '#6c7c97', line: '#42506a', i0: '#d2e1e7', i1: '#a4c3d2', i2: '#79a1b8' },
  ],
  tone(name, x) { const k = cuPart(Math.max(0, x)), e = CU.parts[k + 1] ? clamp((x - CU.parts[k + 1].x + 300) / 300, 0, 1) : 0, a = this.tones[k][name]; return e > 0 ? hexOf(qMix(a, this.tones[k + 1][name], e)) : a; },
  grad(c, name, x0, x1, al = 1) { const g = c.createLinearGradient(x0, 0, x1, 0); for (let i = 0; i <= 4; i++) g.addColorStop(i / 4, rgbaOf(this.tone(name, x0 + (x1 - x0) * i / 4), al)); return g; },
  // a line along the bank in the colour name of every spot it passes (one colour for a whole piece would show where two pieces meet)
  lip(c, P, w, name, al, seed) { for (let i = 0, n; i < P.length - 2; i = n) { n = i + 2; const a = this.tone(name, P[i]); while (n < P.length - 2 && (n - i < 14 || this.tone(name, P[n]) === a)) n += 2; Quill.line(c, P.slice(i, n + 2), w, rgbaOf(this.tone(name, (P[i] + P[n]) / 2), al), { a: 0, b: 0, wob: 0.2, seed }); } },
  up: x => cuMid(x) - cuHalf(x), lo: x => cuMid(x) + cuHalf(x),
  make(x0, x1) {
    const mk = (id, f, depth, paint, plain) => { const q = Slope.make({ f, x0, x1, look: 'snow', depth, id: id + Math.round(x0) }), draw = q.draw; q.paint = (c, a, b, lo, hi) => { CUL[paint](c, a, b, lo, hi, q); c = Quill.raw(c); if (a < x0) c.clearRect(a - 9, lo - 99, x0 - a + 9, hi - lo + 199); if (b > x1) c.clearRect(x1, lo - 99, b - x1 + 9, hi - lo + 199); }; q.draw = () => { const V = Cam.view(), a = Math.max(V.x - 60, q.x0), b = Math.min(V.x + V.w + 60, q.x1); if (b <= a) return; plain(Quill.raw(ctx), a, b, V); draw(); }; return q; };
    const band = (c, a, b, f, g, col) => { c.fillStyle = CUL.grad(c, col, a, b); c.beginPath(); for (let x = a; x < b + 16; x += 16) c.lineTo(Math.min(x, b), f(Math.min(x, b))); for (let x = b; x > a - 16; x -= 16) c.lineTo(Math.max(x, a), g(Math.max(x, a))); c.closePath(); c.fill(); };
    return {
      ice: mk('cuI', x => this.up(x) - 8, 436, 'paintIce', (c, a, b) => { band(c, a, b, x => this.up(x) - 6, x => this.lo(x) + 10, 'i1'); }),
      far: mk('cuB', x => cuBack(x), 92, 'paintFar', (c, a, b) => { band(c, a, b, x => cuBack(x) + 1, x => this.up(x), 'sm'); }),
      near: mk('cuN', x => this.lo(x) - 9, 320, 'paintNear', (c, a, b, V) => { band(c, a, b, x => this.lo(x) + 4, () => V.y + V.h + 9, 'sm'); }),
    };
  },
  // strokes of a dry brush all over a strip between f and g (y at x), n for each cell of 90 px; they follow the river
  strokes(c, L, R, f, g, n, cols, al, len, seed) {
    for (let i = Math.floor(L / 90) - 2; i * 90 < R + 180; i++) for (let j = 0; j < n; j++) { const k = hash(i * 31 + j, seed), x = i * 90 + k % 90, u = ((k >>> 7) % 1000) / 1000, y = f(x) + (g(x) - f(x)) * u, l = len[0] + ((k >>> 17) % 100) / 100 * (len[1] - len[0]); c.save(); c.translate(x, y); c.rotate(Math.atan2(cuMid(x + 20) - cuMid(x - 20), 40) + (((k >>> 5) % 100) / 100 - 0.5) * 0.1); c.globalAlpha = al; c.drawImage(Quill.stamp(this.tone(cols[k % cols.length], x), 1 + (k >>> 24) % 4), -l / 2, -l * 0.07, l, l * 0.14); c.restore(); }
  },

  // ----- the ice: light far away, deep green-blue close by, plates with white cracks, bubbles caught in it, wind-blown powder
  paintIce(c, a, b, lo, hi, q) {
    const L = Math.max(a, q.x0), R = Math.min(b, q.x1), n1 = Quill.n1.bind(Quill), up = this.up, dn = this.lo; if (R <= L) return; c.save(); c.lineCap = c.lineJoin = 'round'; const mx = (L + R) / 2, k0 = cuPart(Math.max(0, mx)), dark = hexOf(qMix(this.tone('i2', mx), '#16293e', 0.55)), at = (x, u) => up(x) + (dn(x) - up(x)) * u, D = 300;
    for (let s = 0; s < 15; s++) { const u = s / 15, g = c.createLinearGradient(L, 0, R, 0); for (let i = 0; i <= 3; i++) { const x = L + (R - L) * i / 3; g.addColorStop(i / 3, hexOf(u < 0.5 ? qMix(this.tone('i0', x), this.tone('i1', x), u * 2) : qMix(this.tone('i1', x), this.tone('i2', x), u * 2 - 1))); } c.fillStyle = g; c.beginPath(); for (let x = L - 4; x <= R + 4; x += 8) c.lineTo(x, s ? at(x, u) + n1(s, x * 0.011) * 9 : up(x) - 9); c.lineTo(R + 4, hi); c.lineTo(L - 4, hi); c.closePath(); c.fill(); }
    this.strokes(c, L, R, x => up(x), x => dn(x) + 10, 26, ['i0', 'i1', 'i2', 'i1'], 0.26, [70, 230], 5); this.strokes(c, L, R, x => up(x) + 20, dn, 5, ['sn'], 0.2, [60, 200], 9);
    // the far bank and its trees, mirrored: soft upright strokes under it
    for (let i = Math.floor(L / 7) - 2; i * 7 < R + 14; i++) { const k = hash(i, 23), x = i * 7 + k % 7, l = 26 + (k >>> 4) % 74, X = x; if (k % 3 === 0) continue; c.save(); c.translate(X, up(X) + l * 0.4); c.rotate(1.57); c.globalAlpha = 0.16 + ((k >>> 12) % 10) / 90; c.drawImage(Quill.stamp(k % 5 ? this.tone('sd', X) : this.tone('i0', X), 1 + k % 4), -l / 2, -l * 0.09, l, l * 0.18); c.restore(); }
    // plates: cracks that wander from bank to bank, forked, dark in the depth and white on the edge that catches light
    const C1 = [], C2 = [], HA = []; for (let i = Math.floor(L / D) - 2; i * D < R + D * 2; i++) for (let j = 0; j < (k0 === 4 ? 3 : 2); j++) {
      const h = hash(i, 61 + j * 7), R1 = Brush.rng(h % 9973), x0 = i * D + R1(0, D), lean = R1(-0.9, 0.9), Q = []; let x = x0, u = h % 5 === 1 ? R1(0.2, 0.5) : -0.03; const u1 = h % 5 === 2 ? R1(0.4, 0.7) : 1.04; while (u < u1) { Q.push(x, at(x, u)); const du = R1(0.05, 0.12); u += du; x += lean * du * 290 + R1(-13, 13); } if (x0 < L - 330 || x0 > R + 330) continue; C1.push(Q);
      for (let m = 4; m < Q.length - 4; m += 2) { if (R1() < 0.42) { const s = R1() < 0.5 ? -1 : 1, B = [Q[m], Q[m + 1]]; let bx = Q[m], by = Q[m + 1]; const dy = R1(-7, 7); for (let v = 0; v < R1(3, 8); v++) { bx += s * R1(10, 24); by += dy + R1(-5, 5); B.push(bx, by); } C2.push(B); } }
      const s = h & 1 ? 1 : -1; for (let m = 0; m < Q.length - 3; m += 2) for (let v = 0; v < 1; v += 0.24) { if (R1() < 0.4) continue; const X = Q[m] + (Q[m + 2] - Q[m]) * v, Y = Q[m + 1] + (Q[m + 3] - Q[m + 1]) * v; HA.push([X + s * 1.5, Y, X + s * R1(6, 15), Y + R1(1, 5)]); }
    }
    const clip = Quill.path(g => { g.moveTo(L - 9, up(L - 9) - 8); for (let x = L - 9; x <= R + 9; x += 9) g._add(x, up(x) - 8, 0); for (let x = R + 9; x >= L - 9; x -= 9) g._add(x, dn(x) + 14, 0); g.closePath(); }); void clip;
    Quill.lines(c, HA, 0.8, 'rgba(244,250,248,0.4)', { wob: 0.2, seed: 4, each: true }); Quill.lines(c, C1.map(p => p.map((v, i) => v + (i & 1 ? 2.2 : 1.4))), 2.4, 'rgba(248,252,248,0.62)', { a: 0, b: 0, wob: 0.5, seed: 2, each: true }); Quill.lines(c, C1, 1.2, rgbaOf(dark, 0.72), { a: 0, b: 0, wob: 0.5, seed: 3, each: true }); Quill.lines(c, C2.map(p => p.map((v, i) => v + (i & 1 ? 1.3 : 0.6))), 1.5, 'rgba(248,252,248,0.5)', { a: 0, b: 0.8, wob: 0.4, seed: 5, each: true }); Quill.lines(c, C2, 0.8, rgbaOf(dark, 0.55), { a: 0, b: 0.8, wob: 0.4, seed: 6, each: true });
    // bubbles, frozen one over the other on their way up
    for (let i = Math.floor(L / 60) - 1; i * 60 < R + 60; i++) { const h = hash(i, 131), p = cuPart(Math.max(0, i * 60)); if (h % (p === 4 ? 3 : p === 6 ? 99 : 7)) continue; const X = i * 60 + (h >>> 3) % 60, Y = at(X, 0.2 + ((h >>> 9) % 100) / 130), R1 = Brush.rng(h % 7919); for (let m = 0; m < 3 + h % 7; m++) { const bx = X + R1(-26, 26), by = Y + R1(-12, 12), r = R1(2, 6.5); for (let v = 2; v >= 0; v--) { c.fillStyle = `rgba(240,250,250,${0.2 + (2 - v) * 0.12})`; c.beginPath(); c.ellipse(bx, by + v * 4, r * (1 - v * 0.16), r * 0.5 * (1 - v * 0.16), 0, 0, 6.3); c.fill(); } Quill.ink(c, WINTER.oval(bx, by, r, r * 0.5), 0.7, rgbaOf(dark, 0.45), { seed: m }); } }
    // on the falls the water froze as it ran: long ridges down the stream, and steps with ice hanging over them
    if (cuPart(Math.max(0, R)) === 6 || k0 === 6) { const F = [], G = [], fall = x => x > CU.parts[6].x - 40 && x < CU_JUMP + 60; for (let j = 0; j < 24; j++) { const u = (j + 0.5) / 24; let P = null; for (let i = Math.floor(L / 24) - 1; i * 24 < R + 30; i++) { const x = i * 24, on = fall(x) && hash(i >> 3, j * 7 + 1) % 5 > 1; if (!on) { P = null; continue; } const y = at(x, u) + n1(j * 5 + 2, x * 0.017) * 5; if (!P) { P = []; F.push(P); G.push([]); } P.push(x, y); G[G.length - 1].push(x, y + 2.4); } } const F2 = F.filter(p => p.length > 5), G2 = G.filter(p => p.length > 5); Quill.lines(c, G2, 2.6, 'rgba(250,253,250,0.6)', { smooth: true, a: 0.3, b: 0.3, wob: 0.3, seed: 7, each: true }); Quill.lines(c, F2, 1.1, rgbaOf(dark, 0.55), { smooth: true, a: 0.3, b: 0.4, wob: 0.4, seed: 8, each: true });
      for (let i = Math.floor(L / 340) - 1; i * 340 < R + 340; i++) { const X = i * 340 + 120; if (!fall(X) || X > CU_JUMP - 120) continue; const P = [], H2 = []; for (let u = 0.02; u < 0.99; u += 0.02) { const y = at(X, u), x = X + 15 * n1(i + 3, u * 9) + Math.sin(u * 3.14) * 30; P.push(x, y); if (hash(i, Math.round(u * 50)) % 4) H2.push([x + 2, y, x + 12 + hash(i, Math.round(u * 77)) % 22, y + 2]); } Quill.lines(c, H2, 1.6, rgbaOf(dark, 0.32), { a: 0, b: 0.8, wob: 0.2, seed: 9 }); const W1 = Quill.path(g => { g.moveTo(P[0], P[1]); for (let j = 2; j < P.length; j += 2) g._add(P[j], P[j + 1], 0); for (let j = P.length - 2; j >= 0; j -= 2) g._add(P[j] - 9 - 7 * Math.abs(n1(i, j * 0.31)), P[j + 1], 0); g.closePath(); }); Quill.fill(c, W1, 'rgba(250,253,250,0.62)'); Quill.shade(c, W1, dark, { gap: 3.4, a: 0.3 }); Quill.line(c, P, 1.5, rgbaOf(dark, 0.75), { a: 0.1, b: 0.1, wob: 0.5, seed: 4 }); } }
    // scratches of skates, powder the wind has blown over it, and glints
    const S = []; for (let i = Math.floor(L / 80) - 2; i * 80 < R + 160; i++) for (let j = 0; j < 2; j++) { const h = hash(i, 171 + j), R1 = Brush.rng(h % 8111), X = i * 80 + R1(0, 80), Y = at(X, R1(0.15, 0.92)), l = R1(40, 130), w = R1(-26, 26), P = []; for (let v = 0; v <= 1.01; v += 0.2) P.push(X + l * v, Y + Math.sin(v * 3.14) * w * 0.4 + w * v * 0.3); S.push(P); if (h % 3 === 0) S.push(P.map((v, m) => v + (m & 1 ? 5 : 3))); } Quill.lines(c, S, 0.9, 'rgba(250,252,248,0.6)', { smooth: true, a: 0.4, b: 0.5, wob: 0.2, seed: 11, each: true });
    for (let i = Math.floor(L / 120) - 2; i * 120 < R + 200; i++) for (const e of [0, 1]) { const h = hash(i, 201 + e), X = i * 120 + h % 110, l = 60 + (h >>> 6) % 110, Y = e ? dn(X) - 16 - (h >>> 9) % 26 : up(X) + 26 + (h >>> 9) % 22; if (h % 5 === 0) continue; c.save(); c.translate(X, Y); c.rotate(Math.atan2(cuMid(X + 20) - cuMid(X - 20), 40)); for (let m = 0; m < 6; m++) { const z = hash(h % 997, m), w = l * (0.4 + (z % 60) / 100); c.globalAlpha = 0.34; c.drawImage(Quill.stamp(m % 3 ? this.tone('sn', X) : this.tone('sm', X), 1 + z % 4), -l / 2 + (z >>> 6) % Math.round(l * 0.5), -8 + (z >>> 12) % 14, w, w * 0.13); } c.restore(); }
    // the bank's shadow
    for (const [d, al] of [[34, 0.1], [22, 0.14], [11, 0.2]]) { c.fillStyle = rgbaOf(dark, al); c.beginPath(); for (let x = L - 4; x <= R + 4; x += 8) c.lineTo(x, up(x) - 9); for (let x = R + 4; x >= L - 4; x -= 8) c.lineTo(x, up(x) + d + n1(d, x * 0.03) * 5); c.closePath(); c.fill(); } const SH = []; for (let i = Math.floor(L / 5) - 1; i * 5 < R + 5; i++) { const h = hash(i, 241), x = i * 5; if (h % 4 === 0) continue; SH.push([x + 5, up(x) + 3, x - 3, up(x) + 12 + h % 16]); } Quill.lines(c, SH, 0.8, rgbaOf(dark, 0.42), { wob: 0.2, seed: 12 });
    c.restore();
  },

  // what the snow of a bank is made of: tone in bands, strokes, hollows of the wind with hatching. f, g: its upper and lower edge
  snow(c, L, R, f, g, seed, deep) {
    const n1 = Quill.n1.bind(Quill), m = (L + R) / 2, line = this.tone('line', m), shape = (d, col, al) => { c.globalAlpha = al; c.fillStyle = this.grad(c, col, L, R); c.beginPath(); for (let x = L - 4; x <= R + 4; x += 6) c.lineTo(x, f(x) + d(x)); for (let x = R + 4; x >= L - 4; x -= 6) c.lineTo(x, g(x)); c.closePath(); c.fill(); c.globalAlpha = 1; };
    shape(() => 0, 'sn', 1); for (let k = 0; k < deep; k++) shape(x => 14 + k * 17 + n1(seed + k, x * 0.014) * 9, k < 2 ? 'sm' : 'ss', 0.36); this.strokes(c, L, R, f, g, 6 + deep * 3, ['sn', 'sm', 'ss', 'sn'], 0.3, [40, 130], seed);
    const S = [], HA = []; for (let i = Math.floor(L / 70) - 2; i * 70 < R + 70; i++) for (let j = 0; j < 1 + deep; j++) { const k = hash(i, seed + j * 5), x = i * 70 + k % 66, d = 9 + j * 19 + (k >>> 7) % 13, l = 34 + (k >>> 12) % 80, Q = []; if (d > g(x) - f(x) - 15) continue; for (let u = 0; u <= 6; u++) { const X = x + l * u / 6; Q.push(X, f(X) + d - Math.sin(u / 6 * 3.14) * 4); } S.push(Q); if (k % 3) for (let u = 0; u < l * 0.5; u += 4.4) { const X = x + u; HA.push([X, f(X) + d - Math.sin(u / l * 3.14) * 4 + 1, X - 4, f(X) + d + 4 + (k + u * 7) % 5]); } }
    Quill.lines(c, HA, 0.8, rgbaOf(line, 0.38), { wob: 0.2, seed: 5, each: true }); Quill.lines(c, S, 1.05, rgbaOf(line, 0.55), { smooth: true, a: 0.3, b: 0.5, wob: 0.3, seed: 6, each: true });
  },
  // in the cave the banks are slabs of wet rock instead
  slabs(c, L, R, f, g, seed) {
    c.save(); c.beginPath(); for (let x = L - 4; x <= R + 4; x += 8) c.lineTo(x, f(x)); for (let x = R + 4; x >= L - 4; x -= 8) c.lineTo(x, g(x)); c.closePath(); c.clip();
    const line = this.tone('line', (L + R) / 2), V = (i, j) => { const h = hash(i * 7 + 1, j * 13 + seed), x = (i + (h % 100) / 125 + (j & 1) * 0.5) * 62; return [x, f(x) + j * 24 + ((h >>> 8) % 19) - 6]; }, A = []; for (let j = 0; j < 16; j++) for (let i = Math.floor(L / 62) - 2; i * 62 < R + 124; i++) { const a = V(i, j), b = V(i + 1, j), d = V(i + (j & 1), j + 1), e = V(i + 1 + (j & 1), j + 1), h = hash(i, j * 3 + seed); if (a[1] > g(a[0]) + 20 || cuPart(Math.max(0, a[0])) !== 5) continue; c.globalAlpha = 0.42; c.fillStyle = this.tone(['sm', 'sm', 'ss', 'sn', 'ss'][h % 5], a[0]); c.beginPath(); for (const p of [a, b, e, d]) c.lineTo(p[0], p[1]); c.closePath(); c.fill(); c.globalAlpha = 1; A.push([a[0], a[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + (h >>> 5) % 7 - 3, b[0], b[1]]); if (h % 5) A.push([b[0], b[1], (b[0] + e[0]) / 2 + (h >>> 7) % 9 - 4, (b[1] + e[1]) / 2, e[0], e[1]]); if (h % 3 === 0) for (let s = 0; s < 7; s++) A.push([a[0] + 6 + s * 4, a[1] + 3, a[0] + 3 + s * 4, a[1] + 9 + (h >>> s) % 5]); }
    Quill.lines(c, A, 0.95, rgbaOf(line, 0.6), { wob: 0.5, seed: 7 }); c.restore();
  },
  cave(x) { return x > CU.parts[5].x - 60 && x < CU.parts[6].x + 40; },

  paintFar(c, a, b, lo, hi, q) {
    const L = Math.max(a, q.x0), R = Math.min(b, q.x1), n1 = Quill.n1.bind(Quill), up = this.up; if (R <= L) return; c.save(); c.lineCap = c.lineJoin = 'round'; const line = this.tone('line', (L + R) / 2), lip = x => up(x) - 15 + n1(31, x * 0.03) * 3, foot = x => up(x) + 2 + n1(33, x * 0.05) * 2.4, cave = this.cave((L + R) / 2);
    this.snow(c, L, R, x => cuBack(x) - 4, x => lip(x) + 4, 47, 2); if (cave || this.cave(L) || this.cave(R)) this.slabs(c, L, R, x => cuBack(x), lip, 3);
    // tracks: of boots, and of a sledge that was pulled along
    for (let i = Math.floor(L / 12) - 1; i * 12 < R + 12; i++) { const x = i * 12, p = cuPart(Math.max(0, x)), h = hash(i >> 5, 3); if (p === 5 || p === 6 || h % 3 === 0) continue; const y = up(x) - 34 + n1(11, x * 0.006) * 9; c.fillStyle = rgbaOf(this.tone('sd', x), 0.6); c.beginPath(); c.ellipse(x + hash(i, 9) % 4, y + (i & 1) * 5, 2.8, 1.5, 0.1, 0, 6.3); c.fill(); }
    { const T1 = [], T2 = []; for (let x = Math.floor(L / 14) * 14 - 14; x <= R + 14; x += 14) { const y = up(x) - 27 + n1(17, x * 0.005) * 8; T1.push(x, y); T2.push(x, y + 6); } const p = cuPart(Math.max(0, L)); if (p < 2 || p === 3 || p === 4) Quill.lines(c, [T1, T2], 1.6, rgbaOf(this.tone('sd', L), 0.6), { a: 0, b: 0, wob: 0.3, seed: 3 }); }
    // the edge: undercut by the wind, hatched, ice hanging from it, a bright lip
    c.fillStyle = this.grad(c, 'ss', L, R); const face = () => { c.beginPath(); for (let x = L - 4; x <= R + 4; x += 5) c.lineTo(x, lip(x)); for (let x = R + 4; x >= L - 4; x -= 5) c.lineTo(x, foot(x)); c.closePath(); }; face(); c.fill(); const HA = [], P = [], F = []; for (let i = Math.floor(L / 3.6) - 1; i * 3.6 < R + 4; i++) { const h = hash(i, 57), x = i * 3.6; if (h % 6 === 0) continue; HA.push([x + 3, lip(x) + 3 + h % 3, x - 1, lip(x) + 8 + (h >>> 4) % 9]); } for (let x = Math.floor(L / 5) * 5 - 5; x <= R + 5; x += 5) { P.push(x, lip(x)); F.push(x, foot(x)); } Quill.lines(c, HA, 0.85, rgbaOf(line, 0.62), { wob: 0.2, seed: 8 });
    for (let i = Math.floor(L / 96) - 1; i * 96 < R + 96; i++) { const h = hash(i, 63), x = i * 96 + h % 40; if (h % 3 === 0 || x < L - 60) continue; WINTER.icicles(c, x, x + 26 + (h >>> 5) % 34, X => up(X) - 6, 15, h % 50, 1.1); }
    Quill.line(c, F, 1.8, rgbaOf(line, 0.95), { a: 0, b: 0, wob: 0.4, seed: 9 }); this.lip(c, P.map((v, i) => v - (i & 1 ? 2.6 : 0)), 4.6, 'sn', 1, 10); Quill.line(c, P.map((v, i) => v - (i & 1 ? 5 : 0)), 1, rgbaOf(line, 0.5), { a: 0, b: 0, wob: 0.4, seed: 11 });
    // its back edge against the far country
    c.save(); c.globalCompositeOperation = 'destination-out'; c.fillStyle = '#000'; c.beginPath(); c.moveTo(L - 9, lo - 60); for (let x = L - 9; x <= R + 9; x += 5) c.lineTo(x, cuBack(x)); c.lineTo(R + 9, lo - 60); c.closePath(); c.fill(); c.restore(); const B = [], B2 = []; for (let x = Math.floor(L / 6) * 6 - 6; x <= R + 8; x += 6) { B.push(x, cuBack(x)); B2.push(x, cuBack(x) + 3); } this.lip(c, B2, 3, 'sn', 0.9, 12); Quill.line(c, B, 1.3, rgbaOf(line, 0.8), { a: 0, b: 0, wob: 0.4, seed: 13 }); c.restore();
  },

  paintNear(c, a, b, lo, hi, q) {
    const L = Math.max(a, q.x0), R = Math.min(b, q.x1), n1 = Quill.n1.bind(Quill), dn = this.lo; if (R <= L) return; c.save(); c.lineCap = c.lineJoin = 'round'; const line = this.tone('line', (L + R) / 2), top = x => dn(x) - 3 + n1(71, x * 0.04) * 4 - Math.max(0, n1(73, x * 0.011)) * 5;
    this.snow(c, L, R, top, () => hi + 4, 87, 5); if (this.cave(L) || this.cave(R)) this.slabs(c, L, R, x => top(x) + 4, () => hi, 5);
    c.save(); c.globalCompositeOperation = 'destination-out'; c.fillStyle = '#000'; c.beginPath(); c.moveTo(L - 9, lo - 60); for (let x = L - 9; x <= R + 9; x += 5) c.lineTo(x, top(x)); c.lineTo(R + 9, lo - 60); c.closePath(); c.fill(); c.restore();
    const Q = [], Q2 = [], HA = []; for (let x = Math.floor(L / 5) * 5 - 5; x <= R + 6; x += 5) { Q.push(x, top(x)); Q2.push(x, top(x) + 3.4); } this.lip(c, Q2, 4.4, 'sn', 0.95, 14); Quill.line(c, Q, 1.8, rgbaOf(line, 0.92), { a: 0, b: 0, wob: 0.4, seed: 15 });
    for (let i = Math.floor(L / 6) - 1; i * 6 < R + 6; i++) { const h = hash(i, 93), x = i * 6; if (h % 3) HA.push([x + 3, top(x) + 9 + h % 4, x - 2, top(x) + 15 + (h >>> 4) % 9]); } Quill.lines(c, HA, 0.8, rgbaOf(line, 0.34), { wob: 0.2, seed: 16 });
    // dry reeds and twigs that stick out of it, prints of a bird
    for (let i = Math.floor(L / 88) - 1; i * 88 < R + 88; i++) { const h = hash(i, 97), x = i * 88 + h % 70, y = top(x) + 14 + (h >>> 6) % 90, p = cuPart(Math.max(0, x)); if (p === 5) continue; if (h % 4 === 0) { const R1 = Brush.rng(h % 5003), S = []; for (let m = 0; m < 6; m++) { const l = R1(18, 38), d = R1(-9, 9); S.push([x + m * 2.4 - 7, y, x + m * 2.4 - 7 + d * 0.4, y - l * 0.6, x + m * 2.4 - 7 + d, y - l]); } Quill.lines(c, S, 2.6, '#4c3b2c', { smooth: true, a: 0, b: 0.3, seed: 5 }); Quill.lines(c, S, 1.3, '#a08a5c', { smooth: true, a: 0, b: 0.3, seed: 5 }); for (const s of S) if (R1() < 0.6) { c.save(); c.translate(s[4], s[5]); c.rotate(0.2); const P = WINTER.oval(0, -4, 1.7, 5); Quill.fill(c, P, '#6b4a34'); Quill.ink(c, P, 0.8, '#2c2322', {}); c.restore(); } WINTER.drift(c, x, y + 2, 34, 5, h % 40, { lite: this.tone('sn', x), mid: this.tone('sm', x), sh: this.tone('ss', x), line }); } else if (h % 4 === 1) { c.strokeStyle = rgbaOf(this.tone('sd', x), 0.75); c.lineWidth = 1.1; c.beginPath(); for (let m = 0; m < 6; m++) { const X = x + m * 15, Y = y + (m & 1) * 6 + m * 2; for (const [dx, dy] of [[6, 0], [4.6, -3.4], [4.6, 3.4], [-2, 0]]) { c.moveTo(X, Y); c.lineTo(X + dx, Y + dy * 0.7); } } c.stroke(); } }
    c.restore();
  },
};
Quill.pens(CUL, ['paintIce', 'paintFar', 'paintNear']);
