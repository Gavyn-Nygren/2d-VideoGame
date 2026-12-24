/* Pip & Bo - World 14's own pen, part 6 (Dec 2026): what one picks, pulls, kicks and flees from in Dino Valley, and fire.

     DPEN.fruit(c, 'melon' | 'papaya' | 'glow')      a fruit on its stalk, its middle at 0, 0
     DPEN.fruitPalm(c, dx, dy, s, leaf, seed)        a palm rooted at 0, 0 whose crown (s long fronds) is at dx, dy
     DPEN.keystone(c, r, seed, glow)                 a boulder jammed in a gap, about r round, light in its cracks
     DPEN.fireRock(c, r, seed)                       a rock out of the volcano, still glowing
     DPEN.loop(c)  DPEN.thought(c, paint)  DPEN.bat(c, f)  DPEN.petro(c)     a liana loop, a wish, a bat, a painted stone
     live, on the page itself:
     DPEN.rope(q, w, o)            a vine through the points q. o: { leaf: one every so many px, t, col, seed }
     DPEN.flame(x, y, w, h, t, o)  a flame that stands on (x, y). o: { turn, seed, a, K }
     DPEN.gust(list, col, a, w)    strokes of wind, each [x, y, x, y, ...] */
'use strict';

Object.assign(DPEN, {
  fruit(c, k) {
    const ink = '#2b1d16', R = Brush.rng(k.length * 7), stem = (x, y, l) => { Quill.line(c, [x, y, x + 1.6, y - l * 0.6, x + 0.4, y - l], 3.2, ink, { a: 0, b: 0.1, wob: 0.1 }); Quill.line(c, [x, y, x + 1.6, y - l * 0.6, x + 0.4, y - l], 1.7, '#7d6a3e', { a: 0, b: 0.1, wob: 0.1 }); };
    if (k === 'melon') {
      const P = this.shape([[-18, 1], [-13, -11], [0, -14.6], [13, -11], [18, 1], [13, 13], [0, 16.4], [-13, 13]]);
      this.skin(c, P, '#74924a', { scale: 0, seed: 4, w: 1.5, gap: 2.4, over: g => { for (const d of [-13.5, -7, -0.6, 6, 12.6]) { const q = [], s = []; for (let i = 0; i <= 10; i++) { const v = i / 10 * 2 - 1, y = 1 + v * 15.6, x = d * Math.sqrt(Math.max(0.02, 1 - v * v)); q.push([x - (1.7 + R(-0.7, 0.9)) * Math.sqrt(1 - v * v * 0.9), y]); s.push([x + (1.7 + R(-0.7, 0.9)) * Math.sqrt(1 - v * v * 0.9), y]); } g.fillStyle = 'rgba(38,64,38,0.82)'; g.beginPath(); for (const p of q.concat(s.reverse())) g.lineTo(p[0], p[1]); g.fill(); } } }); stem(0, -13, 9);
    } else if (k === 'papaya') {
      const P = this.shape([[0, -17], [8, -12], [13, 1], [11.6, 11], [0, 18], [-11.6, 11], [-13, 1], [-8, -12]]);
      this.skin(c, P, '#d98a3a', { scale: 0, seed: 6, w: 1.5, gap: 2.4, marks: [['#8f9a3e', 0.9, g => { g.beginPath(); g.ellipse(-2, -16, 15, 12, 0, 0, 6.3); g.fill(); }, 4], ['#b8502c', 0.5, g => { g.beginPath(); g.ellipse(-8, 10, 11, 9, 0, 0, 6.3); g.fill(); }, 4]], over: g => { g.fillStyle = 'rgba(84,42,20,0.5)'; for (let i = 0; i < 16; i++) { g.beginPath(); g.arc(R(-11, 11), R(-10, 15), R(0.4, 1), 0, 6.3); g.fill(); } } }); stem(0, -15, 8);
    } else {
      const P = this.shape([[0, -15], [9, -10], [14, 2], [9, 14], [0, 17.4], [-9, 14], [-14, 2], [-9, -10]]), g = c.createRadialGradient(1, 4, 2, 0, 2, 18); g.addColorStop(0, '#fdfbd8'); g.addColorStop(0.45, '#bfe9b4'); g.addColorStop(1, '#4f9d86'); c.fillStyle = g; P.on(c); c.fill();
      const L = []; for (const d of [-9, -4, 1, 6, 10.5]) { const q = []; for (let i = 0; i <= 8; i++) { const v = i / 8 * 2 - 1; q.push(d * 1.25 * Math.sqrt(Math.max(0.03, 1 - v * v)), 1.4 + v * 16); } L.push(q); } Quill.lines(c, L, 1, 'rgba(24,74,66,0.7)', { smooth: true, wob: 0.15 }); Quill.lines(c, [[5, -9, 9, -3, 10, 4], [7, -7, 10, -1]], 1.3, 'rgba(255,255,240,0.85)', { smooth: true, wob: 0 }); Quill.ink(c, P, 1.4, '#173b38', { seed: 5 }); stem(0, -13, 8);
      for (const [a, l] of [[-2.5, 13], [-1.9, 11], [-1.2, 11], [-0.6, 13]]) { c.fillStyle = '#3f6e58'; c.beginPath(); QB.leafTo(c, 0, -14, l, a + 1.6 * Math.sign(a + 1.57) * 0.5, 0.42); c.fill(); }
    }
    if (k !== 'glow') for (const [a, l, col] of [[-0.35, 15, '#7f9a4c'], [3.4, 13, '#62803f']]) QB.leaf(c, 0.6, k === 'melon' ? -18 : -20, l, a, col);
  },
  // a palm that bends over to where its crown is to be
  fruitPalm(c, dx, dy, s, leaf = '#6d8a42', seed = 1) {
    const R = Brush.rng(seed * 3 + 5), T0 = hexOf('#7d6248'), P = QB.pal({ leaf, trunk: T0 }), q = [0, 4, -dx * 0.12, dy * 0.3, dx * 0.12, dy * 0.66, dx, dy]; QB.shadow(c, 0, 4, 40, 0.32); QB.limb(c, q, 25, 14, T0, seed, { flare: 0.7 });
    // rings of old leaf bases
    const e = Quill.curve(q), L = [], n = e.length / 2; for (let i = 2; i < n - 1; i += 1) { const x = e[i * 2], y = e[i * 2 + 1], u = i / n, w = 11.5 - 5 * u; if (i % 2 === 0) L.push([x - w, y - 1.5, x - w * 0.2, y + 2.4 + R(-0.6, 0.6), x + w, y - 1]); } Quill.lines(c, L, 1.3, 'rgba(46,31,23,0.62)', { smooth: true, wob: 0.4, seed, a: 0.15, b: 0.2 }); Quill.lines(c, L.map(v => v.map((z, i) => (i & 1 ? z + 1.6 : z))), 0.9, 'rgba(236,206,160,0.35)', { smooth: true, wob: 0.4, seed });
    for (const [col, k, off] of [[P.deep, 1, 0.3], [P.dark, 1, 0.1], [P.mid, 0.95, 0], [P.lite, 0.72, -0.12]]) for (let i = 0; i < 9; i++) QB.frond(c, dx, dy, s * k * R(0.85, 1.1), -3.5 + i * 0.49 + off * 0.5 + R(-0.1, 0.1), col, i, true);
    this.mossOn(c, u => [-15 + u * 30, 2 - 12 * Math.sin(u * 3.1)], 40, 8, seed, hexOf(leaf), 3);
  },
  // a block that fell from the roof and stuck: no two alike, light in its cracks where it will give
  keystone(c, r, seed = 1, glow = '#8fe6cf', col = '#5d7683') {
    const R = Brush.rng(seed * 11 + 3), n = 8, q = []; for (let i = 0; i < n; i++) { const a = i / n * 6.283 + R(-0.24, 0.24), k = R(0.96, 1.22); q.push([Math.cos(a) * r * k * 1.16, clamp(Math.sin(a) * r * k * 1.02, -r * 0.92, r * 0.92), 1]); } const P = this.shape(q);
    for (const [x, y, s] of [[-r * 0.86, r * 1.02, r * 0.56], [r * 0.84, r * 1.0, r * 0.62], [-r * 0.94, -r * 0.6, r * 0.44], [r * 0.9, -r * 0.56, r * 0.5]]) QB.rock(c, x + R(-4, 4), y, s * R(0.85, 1.15), { mid: hexOf(qMix(col, '#2a3a4c', 0.25)) }, seed * 5 + Math.round(x));
    this.rock(c, P, col, { seed, B: 26, W: 34, big: 80, bev: 4, round: 1.3, tints: [hexOf(qMix(col, '#8a9a8c', 0.5)), hexOf(qMix(col, '#3a4a66', 0.4)), hexOf(qMix(col, '#b9a98a', 0.3))], moss: '#4f7f6c', much: 0.35, over: g => { const L = []; for (let i = 0; i < 5; i++) { let a = i * 1.256 + R(-0.3, 0.3), d = R(2, 6); const p = [Math.cos(a) * d, Math.sin(a) * d]; for (let k = 0; k < 5; k++) { d += r * 0.24; a += R(-0.32, 0.32); p.push(Math.cos(a) * d, Math.sin(a) * d); } L.push(p); if (R() < 0.7) L.push([p[4], p[5], p[4] + R(-16, 16), p[5] + R(-16, 16)]); }
      Quill.lines(g, L, 6.4, 'rgba(20,34,44,0.85)', { a: 0.1, b: 0.5, wob: 0.5, seed }); Quill.lines(g, L, 3, glow, { a: 0.1, b: 0.6, wob: 0.5, seed }); Quill.lines(g, L, 1.2, '#fbfff0', { a: 0.1, b: 0.6, wob: 0.5, seed }); } });
  },
  fireRock(c, r, seed = 1) {
    const R = Brush.rng(seed * 13 + 1), q = []; for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283, k = R(0.86, 1.16); q.push([Math.cos(a) * r * k, Math.sin(a) * r * k, 1]); } const P = this.shape(q);
    this.rock(c, P, '#4a302e', { seed, B: 12, W: 13, big: 40, bev: 2, round: 1.3, tints: ['#5f3a32', '#3a2628', '#6e4538'], over: g => { const L = []; for (let i = 0; i < 6; i++) { let a = i + R(0, 0.6), d = R(0, r * 0.3); const p = [Math.cos(a) * d, Math.sin(a) * d]; for (let k = 0; k < 3; k++) { d += r * 0.32; a += R(-0.5, 0.5); p.push(Math.cos(a) * d, Math.sin(a) * d); } L.push(p); } Quill.lines(g, L, r * 0.24, '#c2401c', { a: 0.2, b: 0.4, wob: 0.4, seed }); Quill.lines(g, L, r * 0.13, '#f59a38', { a: 0.2, b: 0.4, wob: 0.4, seed }); Quill.lines(g, L, r * 0.05, '#fff0b0', { a: 0.2, b: 0.4, wob: 0.4, seed }); } });
  },
  // the mouth of a fire jet: a little cone of slag, 0, 0 = on the ground
  fireVent(c) {
    const P = this.shape([[-60, 14, 1], [-42, 0], [-28, -16], [-19, -27, 1], [18, -27, 1], [30, -14], [45, 1], [62, 14, 1]]); QB.shadow(c, 0, 10, 64, 0.34); this.rock(c, P, '#6b3f36', { seed: 7, B: 11, W: 17, big: 40, bev: 2.2, round: 1, tints: ['#824a3a', '#4d2f2e', '#93604a'], warm: '#ffb070', over: g => { for (const [q, w] of [[[-9, -26, -14, -14, -26, -4, -34, 10], 5], [[7, -26, 10, -10, 22, 2, 26, 12], 4]]) this.lavaLine(g, q, w); } });
    const E = Quill.path(g => g.ellipse(0, -26.6, 18.6, 5.4, 0, 0, 6.3)), I = Quill.path(g => g.ellipse(0.6, -26, 14, 3.6, 0, 0, 6.3)); Quill.fill(c, E, '#8f5a42'); Quill.fill(c, I, '#f0973a'); Quill.lines(c, [[-9, -25.6, 0, -24.6, 9, -25.8]], 1.6, '#fff0b4', { wob: 0 }); Quill.ink(c, E, 1.3, '#2a1614', { seed: 2 }); Quill.ink(c, I, 1, '#5a1c10', { seed: 3 });
  },
  // a liana grown into a loop: something to hold on to
  loop(c) {
    const R = Brush.rng(3); for (let k = 0; k < 3; k++) { const q = []; for (let i = 0; i <= 26; i++) { const a = i / 26 * 6.283 - 1.57 + k * 2.1, r = 17 + 2.6 * Math.sin(a * 4 + k * 2.1); q.push(Math.cos(a) * r, Math.sin(a) * r); } Quill.line(c, q, 5.4, '#2a331f', { smooth: true, a: 0, b: 0, wob: 0.2 }); Quill.line(c, q, 3.5, ['#7d6a44', '#8c9a58', '#6f8444'][k], { smooth: true, a: 0, b: 0, wob: 0.2 }); Quill.line(c, q.map((v, i) => v + (i & 1 ? -0.8 : 0.5)), 0.9, 'rgba(240,236,190,0.6)', { smooth: true, a: 0.1, b: 0.1, wob: 0.2 }); }
    for (let i = 0; i < 9; i++) { const a = i * 0.7 + R(-0.2, 0.2); QB.leaf(c, Math.cos(a) * 18, Math.sin(a) * 18, R(9, 13), a + R(-0.7, 0.7), i & 1 ? '#8aa552' : '#64823f'); } for (const a of [-2.4, 0.5, 2]) { const x = Math.cos(a) * 19, y = Math.sin(a) * 19; for (let i = 0; i < 5; i++) QB.leaf(c, x, y, 6.6, i * 1.257 + a, '#d9876c'); c.fillStyle = '#efcf73'; c.beginPath(); c.arc(x, y, 1.8, 0, 6.3); c.fill(); }
  },
  // what somebody is thinking of: a puff of cream paint with a pen line round it
  thought(c, paint) {
    const n = 9, P = Quill.path(g => { for (let i = 0; i < n; i++) { const a = i / n * 6.283, b = (i + 1) / n * 6.283, m = (a + b) / 2; if (!i) g.moveTo(Math.cos(a) * 23, Math.sin(a) * 21); g.quadraticCurveTo(Math.cos(m) * 33, Math.sin(m) * 30, Math.cos(b) * 23, Math.sin(b) * 21); } g.closePath(); }), ink = '#33261f';
    c.fillStyle = 'rgba(30,22,26,0.28)'; c.save(); c.translate(1.5, 3); P.on(c); c.fill(); c.restore(); Quill.fill(c, P, '#f6efdb'); Quill.shade(c, P, '#7a6650', { seed: 2, k: 0.5, a: 0.35 }); Quill.ink(c, P, 1.6, ink, { seed: 4 }); for (const [x, y, r] of [[-15, 32, 5], [-21, 41, 3]]) { const Q = Quill.path(g => g.ellipse(x, y, r, r * 0.9, 0, 0, 6.3)); Quill.fill(c, Q, '#f6efdb'); Quill.ink(c, Q, 1.2, ink, { seed: r }); } c.save(); c.translate(0, 2); c.scale(0.86, 0.86); paint(c); c.restore();
  },
  bat(c, f) {
    const P = Quill.path(g => { g.moveTo(0, -4); g.lineTo(-2.4, -8); g.lineTo(-3.6, -3); g.quadraticCurveTo(-9, -10 * f - 5, -20, -8 * f); g.quadraticCurveTo(-15, 0.5 - 4 * f, -13, 4.5 - 4 * f); g.quadraticCurveTo(-9, 1 - f, -7, 6 - 2 * f); g.quadraticCurveTo(-4, 3, 0, 8); g.quadraticCurveTo(4, 3, 7, 6 - 2 * f); g.quadraticCurveTo(9, 1 - f, 13, 4.5 - 4 * f); g.quadraticCurveTo(15, 0.5 - 4 * f, 20, -8 * f); g.quadraticCurveTo(9, -10 * f - 5, 3.6, -3); g.lineTo(2.4, -8); g.closePath(); }); Quill.fill(c, P, '#2b2434');
    Quill.lines(c, [[-4, -1, -9, -4 * f - 1, -18, -7 * f], [4, -1, 9, -4 * f - 1, 18, -7 * f], [-9, -4 * f - 1, -12, 3 - 4 * f], [9, -4 * f - 1, 12, 3 - 4 * f]], 0.8, 'rgba(178,160,176,0.6)', { smooth: true, wob: 0 }); Quill.ink(c, P, 0.9, '#120d18', { seed: 1, wob: 0 }); c.fillStyle = '#e8c66a'; for (const x of [-1.7, 1.7]) { c.beginPath(); c.arc(x, -2, 0.9, 0, 6.3); c.fill(); }
  },
  // a standing stone somebody has painted long ago: a flyer in ochre with five small ones behind her
  petro(c) {
    QB.shadow(c, 0, 4, 58, 0.34); const P = this.shape([[-46, 8, 1], [-50, -30], [-44, -72], [-22, -96], [12, -92], [40, -78], [50, -38], [46, 8, 1]]); this.rock(c, P, '#9b8a70', { seed: 5, B: 40, W: 60, big: 90, bev: 4, round: 1.1, moss: '#768a48', much: 0.3, tints: ['#a8977a', '#877a68', '#b09a78'] });
    const o = 'rgba(134,54,30,0.86)', fl = (x, y, s) => { c.save(); c.translate(x, y); c.scale(s, s); c.fillStyle = o; c.beginPath(); c.moveTo(-34, -13); c.quadraticCurveTo(-18, -14, -5, -3); c.lineTo(3, -4); c.quadraticCurveTo(15, -20, 31, -17); c.quadraticCurveTo(24, -8, 16, -1); c.lineTo(10, 4); c.lineTo(23, 6); c.lineTo(11, 9); c.quadraticCurveTo(0, 12, -9, 6); c.lineTo(-18, 9); c.lineTo(-13, 3); c.quadraticCurveTo(-22, -4, -34, -13); c.fill(); c.restore(); };
    fl(4, -56, 1); for (const [x, y] of [[-32, -34], [-19, -27], [-7, -33], [6, -26], [20, -31]]) fl(x, y, 0.23); Quill.lines(c, [[-36, -16, -24, -21, -12, -16, 0, -21, 12, -16, 24, -21, 34, -16]], 2.2, o, { wob: 0.5, a: 0, b: 0, seed: 3 }); const D = []; const R = Brush.rng(8); for (let i = 0; i < 40; i++) D.push([R(-38, 38), R(-80, -12)]); c.fillStyle = 'rgba(155,138,112,0.75)'; for (const [x, y] of D) { c.beginPath(); c.arc(x, y, R(0.4, 1.4), 0, 6.3); c.fill(); }
    QB.fern(c, -44, 6, 24, { leaf: '#728c46' }, 3); QB.fern(c, 40, 6, 28, { leaf: '#64803c' }, 7); QB.rock(c, -56, 8, 20, { mid: '#8f8570' }, 12);
  },
  // ---------- live
  rope(q, w = 4, o = {}) {
    const c = Quill.raw(ctx), col = o.col || '#7f9148', f = { a: 0, b: 0, wob: 0, smooth: true }; Quill.line(c, q, w * 1.7, '#28301d', f); Quill.line(c, q, w, col, f); Quill.line(c, q.map((v, i) => (i & 1 ? v : v + w * 0.18)), w * 0.32, hexOf(qMix(col, '#f4ecb0', 0.55)), f);
    if (o.leaf) { const e = Quill.curve(q), n = e.length / 2; let d = o.leaf * 0.5, k = 0; for (const [cl, r] of [['#4f6a36', 1], ['#86a04e', 0.72]]) { c.fillStyle = cl; c.beginPath(); d = o.leaf * 0.5; k = 0; for (let i = 1; i < n; i++) { const x0 = e[i * 2 - 2], y0 = e[i * 2 - 1], x1 = e[i * 2], y1 = e[i * 2 + 1], l = Math.hypot(x1 - x0, y1 - y0); let s = d; while (s < l) { const a = Math.atan2(y1 - y0, x1 - x0) + (k & 1 ? 0.8 : -0.8) + Math.sin((o.t || 0) * 1.6 + k) * 0.1; QB.leafTo(c, x0 + (x1 - x0) * s / l, y0 + (y1 - y0) * s / l, (o.size || 11) * r * (0.85 + 0.3 * ((k * 7) % 5) / 5), a, 0.4); s += o.leaf; k++; } d = s - l; } c.fill(); } }
  },
  flame(x, y, w, h, t, o = {}) {
    const c = Quill.raw(ctx), sd = o.seed || 0, K = o.K || ['#a5331a', '#e06d24', '#f7b045', '#fff0b4']; c.save(); c.translate(x, y); if (o.turn) c.rotate(o.turn); if (o.a !== undefined) c.globalAlpha *= o.a;
    const tongue = (k, m) => { // m = how much smaller than the outermost
      const L = [], Q = [], n = 9, H = h * m; for (let i = 0; i <= n; i++) { const u = i / n, sway = Math.sin(t * 7 - u * 5 + sd + k) * w * 0.16 * u + Math.sin(t * 13 - u * 9 + sd * 2) * w * 0.07 * u, b = w * m * 0.5 * (Math.pow(1 - u, 0.75) * (0.72 + 1.1 * u) + 0.02), j = i && i < n ? w * m * 0.09 * Math.sin(t * 17 + i * 2.6 + k + sd) : 0; L.push([sway - b - j, -u * H]); Q.push([sway + b - j, -u * H]); } return L.concat(Q.reverse()); };
    [1, 0.78, 0.55, 0.32].forEach((m, k) => { const q = tongue(k, m); c.fillStyle = K[k]; c.beginPath(); q.forEach((p, i) => { const b = q[(i + 1) % q.length]; if (!i) c.moveTo((p[0] + b[0]) / 2, (p[1] + b[1]) / 2); else c.quadraticCurveTo(p[0], p[1], (p[0] + b[0]) / 2, (p[1] + b[1]) / 2); }); c.closePath(); c.fill(); if (!k) { const f = q.reduce((a, p) => (a.push(p[0], p[1]), a), []); Quill.line(c, f, clamp(w * 0.03, 1, 2.4), 'rgba(74,18,14,0.85)', { smooth: true, wob: 0, a: 0.1, b: 0.1 }); } });
    // licks that tear off
    for (let i = 0; i < 3; i++) { const u = (t * 1.7 + i / 3 + sd * 0.13) % 1, X = Math.sin(i * 4 + sd + t * 3) * w * 0.34, Y = -h * (0.72 + u * 0.5), s = w * 0.13 * (1 - u); c.fillStyle = i & 1 ? K[2] : K[1]; c.beginPath(); c.moveTo(X, Y + s * 2); c.quadraticCurveTo(X - s * 1.4, Y, X + s * 0.3, Y - s * 2.6); c.quadraticCurveTo(X + s * 1.5, Y, X, Y + s * 2); c.fill(); } c.restore();
  },
  /* A mountain that goes up: a bundle of flames h high out of a crater w wide, that fans out as it climbs, with drops of
     lava on their way up and down again. x, y = the middle of the lava it comes out of. */
  eruption(x, y, h, w, t) {
    if (h < 8) return; const c = Quill.raw(ctx), k = h / 760;
    for (const [dx, turn, fw, u, s] of [[-0.3, -0.42, 0.42, 0.56, 3], [0.31, 0.45, 0.42, 0.52, 5], [-0.21, -0.25, 0.52, 0.74, 7], [0.22, 0.24, 0.52, 0.7, 9], [-0.08, -0.1, 0.66, 0.92, 1], [0.09, 0.07, 0.7, 1, 2], [-0.02, 0, 0.5, 0.66, 4]]) this.flame(x + dx * w, y + 12, w * fw, h * u * (0.93 + 0.07 * Math.sin(t * 6 + s * 2)), t * 0.62 + s, { turn: turn + 0.03 * Math.sin(t * 3 + s), seed: s });
    // drops with a tail behind them, thrown up and falling back
    const A = [], B = []; for (let i = 0; i < 26; i++) { const v = (t * 0.62 + i / 26 + (i * 13) % 7 * 0.05) % 1, sd = ((i * 29) % 17) / 8.5 - 1, vx = sd * 1.5 * w, vy = -h * (1.7 + 0.12 * (i % 5)), g = h * 3.4, X = x + sd * w * 0.2 + vx * v, Y = y + vy * v + 0.5 * g * v * v; if (Y > y + 6) continue; const sx = vx, sy = vy + g * v, l = Math.hypot(sx, sy) || 1, d = (16 + (i % 4) * 7) * (0.6 + 0.4 * k); (i & 1 ? A : B).push([X - sx / l * d, Y - sy / l * d, X - sx / l * d * 0.5, Y - sy / l * d * 0.5, X, Y]); }
    const o = { wob: 0, a: 0.05, b: 1, each: true }; Quill.lines(c, A.concat(B), 11, 'rgba(78,20,14,0.85)', o); Quill.lines(c, A, 8, '#d9541f', o); Quill.lines(c, B, 8, '#ee8430', o); Quill.lines(c, A.concat(B), 3.4, '#ffd98a', o);
    // it boils where it comes out
    for (let i = 0; i < 9; i++) { const u = (t * 1.1 + i / 9) % 1, q = i / 4 - 1; QWater.foam(x + q * w * 0.42 + Math.sin(i * 5 + t * 2) * 8, y + 4 - Math.sin(u * 3.14) * 26, w * (0.1 + 0.05 * (i % 3)), i, this.FIRE, 1, (i & 1 ? 1 : -1) * u + i); }
  },
  // the far wall inside a crater, w wide: a broken rim at 0 with the sky above it, lit by what boils below
  crater(c, w, h, seed = 1) {
    const R = Brush.rng(seed), T = [], n = 11; for (let i = 0; i <= n; i++) { const u = i / n, up = 16 + 34 * Math.pow(Math.abs(u - 0.5) * 2, 1.5); T.push([(u - 0.5) * w, -up - R(-9, 13), 1], [(u - 0.5) * w + w / n * R(0.4, 0.6), -up - R(-4, 9), 1]); } T.pop();
    const P = this.shape([...T, [w / 2, h, 1], [-w / 2, h, 1]]); this.rock(c, P, '#7a4636', { seed, B: 34, W: 60, big: 150, bev: 5, round: 0.2, warm: '#f3b078', cool: '#2a141a', tints: ['#8a5240', '#653a30', '#94604a'] });
    const q = Quill.cut(c, P), g = q.createLinearGradient(0, -50, 0, h * 0.5); g.addColorStop(0, 'rgba(255,206,150,0.22)'); g.addColorStop(0.12, 'rgba(60,20,22,0.1)'); g.addColorStop(0.3, 'rgba(70,20,16,0.5)'); g.addColorStop(1, 'rgba(120,34,14,0.75)'); q.fillStyle = g; q.fillRect(-w / 2, -60, w, h + 60); for (const e of [-1, 1]) { const g2 = q.createLinearGradient(e * w / 2, 0, e * w * 0.24, 0); g2.addColorStop(0, 'rgba(24,8,14,0.6)'); g2.addColorStop(1, 'rgba(24,8,14,0)'); q.fillStyle = g2; q.fillRect(e < 0 ? -w / 2 : w * 0.24, -60, w * 0.26, h + 60); } Quill.glue(q);
  },
  gust(L, col, a = 0.7, w = 2) { const c = Quill.raw(ctx); Quill.lines(c, L, w * 1.9, rgbaOf('#26324a', a * 0.28), { smooth: true, wob: 0, a: 0.5, b: 0.5, each: true }); Quill.lines(c, L, w, rgbaOf(col, a), { smooth: true, wob: 0, a: 0.5, b: 0.5, each: true }); },
});
