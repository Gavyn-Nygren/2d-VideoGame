/* Pip & Bo - World 14's own pen, part 8 (Dec 2026): everything the raptors of 14-4 run over, under and through. The race goes
   through five lands, so each painter takes n, the round (1 valley, 2 forest, 3 canyon, 4 snow, 5 embers); RAPTart.mat holds
   the rock, wood, leaves and moss of each.

     what lies in the way    ob(c, kind, n, v), berry(c, n), spring(c, n), icicle(c), ball(c) + ballLight(c), meteor(c), mud(c, m, f)
     what one ducks under    post(c, b, n) stands behind the way, bar(c, b, n) reaches over it (its underside at 0)
     the roads up high       road(c, p, n) lies on support(c, p, h, n); bigTree(c, p) falls and becomes one; bridge(p, t) is live
     start, finish, riders   startStone(c, n), arch(c, part, n), helmet(c, id), saddle(c, id), pets
   Everything stands on 0, 0 unless it says otherwise. js/levels/world14/raptor-race.js puts it all in its place. */
'use strict';

const RAPTart = {
  pets: [{ col: '#e0ae3c', belly: '#f4e6c0', feather: '#cf5a38', tip: '#f3dc92', stripe: '#a8602a', iris: '#3f8f64' }, { col: '#8a84c6', belly: '#e2dcec', feather: '#3f68b4', tip: '#b9dcea', stripe: '#4d4a94', iris: '#e8b844' }],
  mat: [null,
    { rock: '#a39274', wood: '#7b5b41', leaf: '#6f8a44', moss: '#768a48', shroom: ['#b5573c', '#d9c8a4'] },
    { rock: '#7f8571', wood: '#6b4d39', leaf: '#5f7d3e', moss: '#6d8046', shroom: ['#b48644', '#d5c6a0'] },
    { rock: '#b0694a', wood: '#86604a', leaf: '#93904c', moss: 0, shroom: ['#b5573c', '#d9c8a4'] },
    { rock: '#8d9ca6', wood: '#5e4d46', leaf: '#5b7a70', moss: 0, shroom: ['#7fa6b8', '#dfe4e0'] },
    { rock: '#6a4640', wood: '#40302d', leaf: '#8a4a30', moss: 0, shroom: ['#a3402a', '#c9a88a'] }],
  // a sprite's painter: colours as given, on the bare page
  pen: f => c => { const p = Quill.pure; Quill.pure = true; try { f(Quill.raw(c)); } finally { Quill.pure = p; } },

  // ----- snow and embers on things
  // snow lying along a line: at(0..1) gives its points, th = how deep
  snow(c, at, th, seed = 1, n = 14) {
    const top = [], low = []; for (let i = 0; i <= n; i++) { const u = i / n, [x, y] = at(u), e = Math.pow(Math.sin(Math.PI * clamp(u, 0.03, 0.97)), 0.4); top.push([x, y - th * e * (0.86 + 0.16 * Quill.n1(seed, i * 0.8))]); low.push([x, y + th * 0.42 * e * (1 + 1.1 * Quill.n1(seed + 3, i * 1.4))]); }
    const P = DPEN.shape([...top, ...low.slice().reverse()]); Quill.fill(c, P, '#edefe8'); c.save(); P.on(c); c.clip(); c.fillStyle = 'rgba(126,160,184,0.55)'; c.beginPath(); top.forEach(([x, y], i) => c.lineTo(x, y + (low[i][1] - y) * (0.56 + 0.12 * Quill.n1(seed + 5, i)))); low.slice().reverse().forEach(([x, y]) => c.lineTo(x, y + 4)); c.fill(); c.restore();
    const L = []; for (let i = 1; i < n; i++) if ((i * 7 + seed) % 3) L.push([top[i][0] - 5, top[i][1] + th * 0.5, top[i][0] + 1, top[i][1] + th * 0.62, top[i][0] + 6, top[i][1] + th * 0.5]); Quill.lines(c, L, 0.9, 'rgba(96,130,158,0.7)', { smooth: true, wob: 0.2, each: true }); Quill.ink(c, P, 1.1, '#54707f', { seed });
  },
  // how high the upper edge of a shape is at x
  lid(P) { const q = P.s[0].q; return x => { let y = 1e9; for (let i = 0; i < q.length; i += 2) if (Math.abs(q[i] - x) < 7 && q[i + 1] < y) y = q[i + 1]; return y; }; },
  // icicles under an edge: list of [x, y, length]
  drips(c, L) {
    for (const [x, y, l] of L) { const w = 2 + l * 0.13, P = Quill.path(g => { g.moveTo(x - w, y - 3); g.lineTo(x + w, y - 3); g.quadraticCurveTo(x + w * 0.5, y + l * 0.45, x + w * 0.1, y + l); g.quadraticCurveTo(x - w * 0.6, y + l * 0.45, x - w, y - 3); g.closePath(); }); Quill.fill(c, P, '#c3dbe2'); c.save(); P.on(c); c.clip(); c.fillStyle = 'rgba(84,130,160,0.55)'; c.fillRect(x - w, y - 4, w * 0.8, l + 6); c.fillStyle = 'rgba(255,255,250,0.85)'; c.fillRect(x + w * 0.2, y - 2, w * 0.36, l * 0.6); c.restore(); Quill.ink(c, P, 0.8, '#4c6f86', { seed: x | 0 }); }
  },
  embers(c, L, w = 2.6) { for (const q of L) DPEN.lavaLine(c, q, w); },

  // ----- things in the way: about as wide and as high as their boxes
  ob(c, k, n, v) {
    const M = this.mat[n], S = v * 3 + n * 2 + 1;
    if (k === 'log') {
      DPEN.log(c, 24, 35, S, { col: M.wood, stub: v === 1 ? undefined : 0, moss: M.moss, ferns: n < 3 ? 3 - n : 0 }); if (n === 1) QB.fern(c, 33, 3, 20, { leaf: M.leaf }, S); if (n === 2) DPEN.shroom(c, 31, 3, 22, { cap: '#a8643e' }, S);
      if (n === 3) QLand.tuft(c, -30, 3, 17, ['#6f5a30', '#9a8244', '#c9ad66'], S * 11); if (n === 4) this.snow(c, u => [-25 + 52 * u, -34 + 2 * Math.sin(u * 5)], 8, S); if (n === 5) this.embers(c, [[-18, -8, -10, -14, -2, -11, 6, -17], [2, -25, 8, -21, 17, -24], [-14, -26, -8, -23, -5, -29]], 2.4);
    } else if (k === 'stump') { QB.stump(c, 0, 2, 82, { trunk: M.wood }, v + 2); if (M.moss) { DPEN.mossOn(c, u => [-24 + 48 * u, -3 - 5 * Math.sin(u * 3.1)], 60, 9, S, M.moss, 1); DPEN.mossOn(c, u => [-13 + 27 * u, -40], 30, 5, S + 3, M.moss, 0); } QB.fern(c, 24, 3, 22, { leaf: M.leaf }, S); }
    else if (k === 'rock') {
      DPEN.boulder(c, 8, 1, 63, hexOf(qMix(M.rock, '#2a2026', 0.14)), S, M.moss || undefined); DPEN.boulder(c, -18, 4, 40, M.rock, S + 5, M.moss || undefined);
      if (n < 3) QB.fern(c, 37, 3, 20, { leaf: M.leaf }, S); else if (n === 3) QLand.tuft(c, 38, 3, 18, ['#6f5a30', '#9a8244', '#c9ad66'], S * 7); else if (n === 4) { this.snow(c, u => [-14 + 44 * u, -29 - 7 * Math.sin(u * 3.1)], 7, S); this.snow(c, u => [-34 + 30 * u, -17 - 5 * Math.sin(u * 3.1)], 5, S + 2); } else this.embers(c, [[0, -31, 7, -25, 5, -17, 15, -7], [5, -17, -1, -11], [-28, -5, -20, -11, -13, -7]], 2.4);
    } else if (k === 'bones') { DPEN.bones(c, -6, 3, 60); if (n === 3) QLand.tuft(c, -52, 3, 15, ['#6f5a30', '#9a8244', '#c9ad66'], 31); if (n === 1) QB.fern(c, -50, 4, 20, { leaf: M.leaf }, 4); }
    else if (k === 'ice') { QB.shadow(c, 2, 3, 40, 0.3); DPEN.berg(c, 9, 3, 36, 48, '#8fb9c9', S); DPEN.berg(c, -14, 4, 32, 34, '#a5c8cf', S + 3); DPEN.berg(c, 25, 4, 22, 25, '#9cc3cc', S + 5); this.snow(c, u => [-37 + 76 * u, 5], 6, S); }
  },
  berry(c, n) {
    const col = ['', '#b8323c', '#7c4a94', '#c97a2c', '#4f86a8', '#c9962c'][n], f = { smooth: true, a: 0.1, b: 0.2, wob: 0.1 }; Quill.line(c, [0, -13, -0.6, -7, 0, -3], 2, '#4a3a26', f); Quill.line(c, [-0.4, -8, -4, -5, -4.8, 0], 1.4, '#4a3a26', f); Quill.line(c, [-0.4, -8, 4, -5, 5, 0], 1.4, '#4a3a26', f);
    const L = Quill.path(g => { QB.leafTo(g, 0, -11, 12, -0.5, 0.42); QB.leafTo(g, 0, -11, 11, -2.6, 0.42); }); Quill.fill(c, L, n === 5 ? '#7a5a3a' : '#67823f'); Quill.ink(c, L, 0.8, '#2c3420', { seed: n }); Quill.lines(c, [[1, -11.4, 9, -15.6], [-1, -11.4, -8, -15.4]], 0.6, '#c2c98a', { wob: 0 });
    for (const [x, y, s] of [[-5, 1.4, 5], [5.2, 2, 5.2], [0, 7.4, 5.4]]) QB.ball(c, x, y, s, col, n + s * 10 | 0);
  },
  // a fat old mushroom with a cap like a cushion: it throws up whoever lands on it. 84 wide, 54 high
  spring(c, n) {
    const [cap, stem] = this.mat[n].shroom, W2 = 42, ink = '#2f211c'; QB.shadow(c, 0, 1, 40, 0.34);
    const S = DPEN.shape([[-15, 3, 1], [-13, -10], [-15, -32, 1], [15, -32, 1], [12, -12], [17, 3, 1], [4, 5], [-6, 5]]); DPEN.skin(c, S, stem, { scale: 0, seed: n, w: 1.4, folds: [[-8, -26, -7, -12, -9, 1], [-1, -26, 0, -12, -1, 3], [7, -26, 6, -12, 8, 1]] });
    const G = Quill.path(g => { g.ellipse(0, -26, W2 - 3, 7.5, 0, 0, 6.3); }); Quill.fill(c, G, hexOf(qMix(stem, '#6b4a3a', 0.5))); const L = []; for (let i = -9; i <= 9; i++) L.push([i * 1.5, -29, i * 4, -20.5 - Math.abs(i) * 0.35]); c.save(); G.on(c); c.clip(); Quill.lines(c, L, 1, 'rgba(58,36,28,0.75)', { wob: 0.1 }); c.restore(); Quill.ink(c, G, 1, ink, { seed: 3 });
    const P = DPEN.shape([[-W2, -24, 1], [-W2 + 1, -35], [-27, -49], [-4, -55], [22, -51], [W2 - 3, -37], [W2, -24, 1], [24, -28.5], [0, -30], [-24, -28.5]]); DPEN.skin(c, P, cap, { scale: 0, seed: n + 4, w: 1.6, hatch: 0.5, lumps: [[6, -44, 22, 10, 0, 0.4]], over: g => { const R = Brush.rng(n * 5 + 2), col = n === 5 ? '#e59a4a' : '#efe3c4'; for (const [x, y, r] of [[-26, -36, 5], [-8, -47, 6.4], [13, -42, 5.6], [29, -34, 4.4], [1, -34.5, 3.8], [-15, -32, 2.8], [21, -31, 2.6]]) { const D = Quill.path(q => q.ellipse(x, y, r, r * 0.66, x * 0.01, 0, 6.3)); Quill.fill(g, D, col); Quill.ink(g, D, 0.8, 'rgba(70,40,28,0.8)', { seed: x | 0 }); g.fillStyle = 'rgba(120,80,56,0.35)'; g.beginPath(); g.ellipse(x - r * 0.25, y + r * 0.2, r * 0.5, r * 0.3, 0, 0, 6.3); g.fill(); } } });
    if (n < 4) { QB.fern(c, -20, 3, 16, { leaf: this.mat[n].leaf }, n); QLand.tuft(c, 18, 3, 13, ['#33431f', '#617a38', '#8c9c4e'], 41); } else DPEN.boulder(c, 19, 4, 14, this.mat[n].rock, 3);
  },
  // an icicle, its tip at 0, 88 long: it breaks off the ice shelf above
  icicle(c) {
    const P = DPEN.shape([[-15, -90, 1], [-6, -93], [6, -92], [15, -89, 1], [9, -58], [5, -26], [0.6, 3, 1], [-4, -24], [-9, -58]]); DPEN.skin(c, P, '#a9cbd6', { seed: 3, scale: 0, w: 1.4, warm: '#ffffff', cool: '#24506f', ink: '#3f6880', folds: [[-6, -84, -4, -56, -1, -22], [5, -84, 4, -60, 2, -34]] }); Quill.lines(c, [[4, -82, 4.6, -62, 2.6, -40], [8, -84, 7, -70]], 1.8, 'rgba(255,255,250,0.9)', { smooth: true, wob: 0.2, each: true });
  },
  // a snowball as high as a rider: ball turns with it, ballLight stays (the light always comes from the upper right)
  ball(c) {
    const R = Brush.rng(5), P = DPEN.shape(Array.from({ length: 13 }, (_, i) => { const a = i / 13 * 6.283, r = 40 + R(-1.6, 1.6); return [Math.cos(a) * r, Math.sin(a) * r]; })); Quill.fill(c, P, '#e4e9e6'); c.save(); P.on(c); c.clip(); for (let i = 0; i < 34; i++) { const a = R(0, 6.28), d = Math.sqrt(R()) * 38, r = R(4, 11); c.fillStyle = i % 2 ? 'rgba(138,168,188,0.32)' : 'rgba(255,255,252,0.7)'; c.beginPath(); c.ellipse(Math.cos(a) * d, Math.sin(a) * d, r, r * 0.6, a + 1.5, 0, 6.3); c.fill(); } c.restore();
    const L = []; for (let i = 0; i < 26; i++) { const a = R(0, 6.28), d = R(6, 35), l = R(0.25, 0.7), q = []; for (let k = 0; k <= 4; k++) q.push(Math.cos(a + l * k / 4) * d, Math.sin(a + l * k / 4) * d); L.push(q); } Quill.lines(c, L, 1.1, 'rgba(84,116,140,0.75)', { smooth: true, wob: 0.3 });
    Quill.line(c, [14, 10, 24, 18, 38, 22], 3.2, '#4f3d32', { a: 0.1, b: 0.4, seed: 2 }); Quill.line(c, [27, 19, 32, 12, 37, 11], 1.8, '#4f3d32', { a: 0.1, b: 0.4, seed: 4 }); Quill.lines(c, [[-26, 12, -17, 19], [-28, 17, -17, 19], [-22, 24, -16, 19], [-20, -24, -12, -17], [-23, -18, -12, -17]], 1.7, '#4f6f5c', { wob: 0.2 }); DPEN.boulder(c, 6, -22, 9, '#8d9ca6', 3); Quill.ink(c, P, 1.7, '#486375', { seed: 3 });
  },
  ballLight(c) {
    c.save(); c.beginPath(); c.arc(0, 0, 39, 0, 6.3); c.clip(); c.fillStyle = 'rgba(66,102,136,0.4)'; c.beginPath(); c.arc(0, 0, 60, 0, 6.3); c.moveTo(54, -13); c.arc(13, -13, 41, 0, 6.3, true); c.fill(); c.fillStyle = 'rgba(52,84,120,0.26)'; c.beginPath(); c.arc(0, 0, 60, 0, 6.3); c.moveTo(70, -20); c.arc(22, -22, 48, 0, 6.3, true); c.fill();
    const L = []; for (let i = 0; i < 30; i++) { const a = 1.2 + i * 0.09, r = 38, x = Math.cos(a) * r, y = Math.sin(a) * r, l = 8 + 12 * Math.sin(i / 29 * 3.14); L.push([x, y, x + l * 0.62, y - l * 0.78]); } Quill.lines(c, L, 1, 'rgba(50,78,106,0.6)', { a: 0, b: 0.6, wob: 0.3 }); c.fillStyle = 'rgba(255,253,240,0.75)'; c.beginPath(); c.ellipse(16, -23, 13, 7, 0.6, 0, 6.3); c.fill(); c.restore();
  },
  meteor(c) { DPEN.fireRock(c, 24, 4); c.save(); c.beginPath(); c.arc(0, 0, 21, 0, 6.3); c.clip(); c.globalCompositeOperation = 'multiply'; c.fillStyle = 'rgba(120,74,64,0.55)'; c.fillRect(-26, -26, 52, 52); c.restore(); },
  // a plate of crust that drifts on the lava, its lower edge aglow
  crust(c, seed) {
    const R = Brush.rng(seed * 9 + 2), w = 30 + seed * 9, e = (x, y) => [x + R(-3, 3), y + R(-1.6, 1.6), seed % 2], P = DPEN.shape([[-w, 1, 1], e(-w * 0.6, -4), e(-w * 0.1, -6), e(w * 0.4, -4.6), [w, 0, 1], e(w * 0.66, 6), e(w * 0.1, 9), e(-w * 0.5, 7)]); Quill.line(c, [-w - 3, 3, -w * 0.5, 9.6, w * 0.1, 11.4, w * 0.66, 8.4, w + 3, 2], 4.4, '#ffe39a', { smooth: true, a: 0.2, b: 0.2, wob: 0.4, seed });
    DPEN.rock(c, P, '#4a3030', { seed, B: 7, W: 16, big: 40, bev: 1.6, round: 0.9, tints: ['#5f3f3a', '#3a262a', '#6f4a3e'], over: g => DPEN.lavaLine(g, [-w * 0.3, -6, -w * 0.2, 0, -w * 0.32, 9], 2) });
  },
  // a hollow full of mud in the way: from m.x0 to m.x1, f(x) = the ground; painted from m.x0, f(m.x0)
  mud(c, m, f, n) {
    const K = DPEN.MUD, w = m.x1 - m.x0, y = x => f(m.x0 + x) - f(m.x0), at = (u, d) => [w * u, y(w * u) + d], k = 16, T = [], B = [], S = Brush.rng(m.x0 | 0); for (let i = 0; i <= k; i++) { const u = i / k; T.push(at(u, 1.4 + 1.2 * Quill.n1(3, i))); B.push(at(u, 2 + 19 * Math.pow(Math.sin(Math.PI * u), 0.5) + S(-2, 2))); }
    const P = DPEN.shape([...T, ...B.slice(1, -1).reverse()]); Quill.fill(c, P, K.mid); c.save(); P.on(c); c.clip(); c.fillStyle = rgbaOf(hexOf(K.deep), 0.6); c.beginPath(); for (let i = 0; i <= k; i++) c.lineTo(...at(i / k, 9 + 3 * Quill.n1(7, i * 0.7))); c.lineTo(w, y(w) + 60); c.lineTo(0, 60); c.fill();
    const L = [], Q = []; for (let i = 0; i < w / 15; i++) { const u = S(0.02, 0.92), d = S(3, 15), l = S(10, 34) / w; (i % 3 ? L : Q).push([...at(u, d), ...at(u + l * 0.5, d + 1.6), ...at(Math.min(0.99, u + l), d)]); } Quill.lines(c, L, 1.2, rgbaOf(hexOf(K.lite), 0.9), { smooth: true, wob: 0.2 }); Quill.lines(c, Q, 1.8, rgbaOf(hexOf(K.foam), 0.85), { smooth: true, wob: 0.2 }); c.restore(); Quill.ink(c, P, 1.5, K.line, { seed: 2 });
    for (const u of [0.01, 0.98]) { const [x, Y] = at(u, 1); QB.rock(c, x, Y + 4, 13, { mid: this.mat[n].rock }, m.x0 + u | 0); QB.reeds(c, x + (u < 0.5 ? -12 : 10), Y + 2, 24, { leaf: this.mat[n].leaf }, 3); }
  },

  // ----- what one ducks under
  // where a bar's tree stands: up on a road it is one of the two trunks that carry it (b.tx, from the bar's middle)
  hood(w, n) { const a = w / 2 + 12, R = Brush.rng(w * 3 + n), e = (x, y, k = 4, h = 1) => [x + R(-k, k), y + R(-k, k), h], z = n === 4 ? -12 : 0; return DPEN.shape([[-a, -12 + z * 0.4, 1], [-a * 0.5, -1 + z], [0, 0 + z], [a * 0.6, -1 + z], [a + 1, -10 + z * 0.4, 1], e(a + 15, -26), e(a + 10, -40), e(a - 4, -44), e(a - 9, -63), e(a * 0.34, -70), e(a * 0.1, -84), e(-a * 0.42, -86), e(-a * 0.62, -68), e(-a - 2, -60), e(-a - 9, -36)]); },
  // its neck: worn thin half way up, wide again where it carries the head
  neck(h, w0, w1, w2, x, seed) { const R = Brush.rng(seed * 3 + 7), L = [], Q = [], n = 7; for (let i = 0; i <= n; i++) { const u = i / n, w = (u < 0.45 ? w0 + (w1 - w0) * Math.sin(u / 0.45 * 1.57) : w1 + (w2 - w1) * Math.pow((u - 0.45) / 0.55, 2)) / 2, y = 18 - (h + 18) * u; L.push([x - w + R(-3, 3), y, i % 2]); Q.push([x + w + R(-3, 3), y, (i + 1) % 2]); } return DPEN.shape([...L, ...Q.reverse()]); },
  post(c, b, n) {
    const w = b.x1 - b.x0, M = this.mat[n]; if (b.k === 0 || b.k === 3) DPEN.lowBough(c, w, b.h, 42, b.i * 3 + n, { part: 'tree', col: M.wood, moss: M.moss, H: 215 });
    else if (b.k === 1) { QB.shadow(c, 12, 3, 60, 0.3); DPEN.rock(c, this.neck(b.h + 30, 92, 40, 74, 10, b.i), hexOf(qMix(M.rock, '#3a2028', 0.12)), { seed: b.i + 3, B: 17, W: 40, big: 80, bev: 2.8, round: 0.9, tints: ['#a85c40', '#864a38', '#c08058'] }); for (const [x, s] of [[-42, 24], [60, 30], [78, 16]]) QB.rock(c, x, 8, s, { mid: M.rock }, b.i + s); QLand.tuft(c, -58, 6, 18, ['#6f5a30', '#9a8244', '#c9ad66'], b.i * 9 + 5); }
    else { QB.shadow(c, 8, 3, 60, 0.3); DPEN.rock(c, this.neck(b.h + 40, 112, 58, 88, 8, b.i), '#7fabbd', { seed: b.i + 2, B: 30, W: 24, big: 60, bev: 2.4, round: 0.7, warm: '#fffaf0', cool: '#21476a', tints: ['#7fa9bd', '#a5c8cf', '#6f9fb0'] }); this.snow(c, u => [-54 + 124 * u, 9], 10, b.i); }
  },
  bar(c, b, n) {
    const w = b.x1 - b.x0, M = this.mat[n], S = b.i * 3 + n; if (b.up) { // a bough of the giant tree that carries the road
      const d = b.tx < 0 ? -1 : 1, D = Math.abs(b.tx), th = 40, y = -th * 0.5, at = (x, Y) => [d * x, Y]; QB.limb(c, [...at(D + 12, y - 48), ...at(D * 0.72, y - 24), ...at(D * 0.34, y - 7), ...at(-w * 0.42, y)], th * 1.15, th, M.wood, S, { flare: 0.1 }); DPEN.rootFade(c, d * (D - 16), d * (D + 10)); DPEN.broken(c, -d * w * 0.42, y, th * 0.36, th * 0.48, S); DPEN.mossOn(c, u => at(D * 0.8 - u * (D * 0.8 + w * 0.4), y - th * 0.5 - 22 * Math.pow(1 - u, 2)), 90, 12, S, M.moss || '#768a48', 3); const R = Brush.rng(S); for (const x of [-w * 0.2, w * 0.3]) QThings.vine(c, x, y + th * 0.4, R(10, 17), R, ['#5a6b3a', '#6f8444', '#47542f', '#8c9a58']); return; }
    if (b.k === 0 || b.k === 3) { c.save(); c.translate(0, b.h); DPEN.lowBough(c, w, b.h, 42, S, { part: 'bough', col: M.wood, moss: M.moss }); c.restore(); if (b.k === 3) this.embers(c, [[-20, -14, -8, -20, 4, -16, 18, -24, 34, -22], [4, -16, 10, -8, 20, -6], [-8, -20, -12, -30, -4, -36], [52, -36, 62, -44, 74, -42]], 3); return; }
    // a stone (or a block of ice) that the wind left standing on a thin neck
    const P = this.hood(w, n); if (b.k === 1) { DPEN.rock(c, P, M.rock, { seed: S, B: 15, W: 38, big: 90, bev: 2.8, round: 1, tints: ['#c08058', '#8f4f3a', '#cf9a68'] }); QLand.tuft(c, -w * 0.2, -83, 16, ['#6f5a30', '#9a8244', '#c9ad66'], S * 7); QLand.tuft(c, w * 0.36, -64, 13, ['#6f5a30', '#9a8244', '#c9ad66'], S * 5); }
    else { const R = Brush.rng(S), a = w / 2 + 12; DPEN.rock(c, P, '#94bccb', { seed: S, B: 24, W: 30, big: 60, bev: 2.4, round: 0.7, warm: '#fffaf0', cool: '#21476a', tints: ['#7fa9bd', '#b4d2d6', '#89b4b6'] }); this.drips(c, Array.from({ length: 9 }, (_, i) => { const u = i / 4 - 1; return [u * a * 0.86 + R(-3, 3), -11, i % 2 ? R(7, 10) : R(10, 13)]; })); const lid = this.lid(P); this.snow(c, u => { const x = -a - 4 + (2 * a + 12) * u; return [x, lid(x) + 4]; }, 11, S, 22); }
  },

  // ----- the roads up high. 0, 0 = the left end of the way
  top: p => x => (p.at(clamp(p.x0 + x, p.x0 + 0.1, p.x1 - 0.1)) || p.y1) - p.y0,
  road(c, p, n) {
    const M = this.mat[n], w = p.x1 - p.x0, S = p.i * 13 + n, R = Brush.rng(S), top = this.top(p), shelf = (th, o = {}) => { const T = [], B = [], k = Math.max(4, Math.round(w / 46)); for (let i = 0; i <= k; i++) { const u = i / k; T.push([w * u, top(w * u) + (i && i < k ? R(-0.7, 1) : 0)]); if (i && i < k) B.push([w * u + R(-9, 9), top(w * u) + th * (0.72 + 0.5 * Math.sin(u * 3.14)) + R(-9, 9)]); } return DPEN.shape([[-8, 9], ...T, [w + 8, top(w) + 9], [w - 4, top(w) + th * 0.62], ...B.reverse(), [5, th * 0.62]]); };
    if (p.k === 'branch') { // a bough as thick as a cow, lodged between two giants: it grows thinner to the left and ends in leaves
      const q = [], W0 = 46, W1 = 25; for (let i = 0; i <= 9; i++) { const t = i / 9, x = w + 6 - (w + 4) * t; q.push(x, top(x) + (W0 + (W1 - W0) * Math.pow(t, 0.8)) * 0.5 - 0.6); }
      DPEN.bough(c, 20, top(4) + 12, -92, top(4) + 4, 24, M.wood, { leaf: M.leaf, seed: S }); for (let i = 0; i < Math.round(w / 190); i++) { const x = w * (0.3 + 0.42 * i) + R(-26, 26), d = i % 2 ? 1 : -1; if (x < w - 40) DPEN.bough(c, x, top(x) + 32, x + d * R(70, 100), top(x) + R(62, 84), 13, M.wood, { leaf: M.leaf, seed: S + i + 2 }); }
      QB.limb(c, q, W0, W1, M.wood, S, { gnarl: 0.5 }); DPEN.broken(c, w + 6, top(w) + W0 * 0.5, 12, W0 * 0.45, S); DPEN.mossOn(c, u => [w * (0.01 + 0.97 * u), top(w * u) + 0.6], w * 1.25, 9, S, M.moss || '#768a48', Math.round(w / 110)); for (let i = 0; i < w / 74; i++) { const x = R(30, w - 20); QThings.vine(c, x, top(x) + 30, R(22, 62), R, ['#5a6b3a', '#6f8444', '#47542f', '#8c9a58']); }
    } else if (p.k === 'slab') { // a raft of slag on the lava
      const P = shelf(24); DPEN.rock(c, P, '#54393a', { seed: S, B: 11, W: 26, big: 60, bev: 2, round: 0.8, tints: ['#6a4642', '#432e32', '#7a5248'], over: g => { for (let i = 1; i < w / 34; i++) { const x = i * 34 + R(-7, 7); DPEN.lavaLine(g, [x, top(x) + 9, x + R(-6, 6), top(x) + 17, x + R(-9, 9), top(x) + 32], 3); } } }); Quill.line(c, [6, top(6) + 1.4, w * 0.5, top(w * 0.5) + 1.2, w - 6, top(w - 6) + 1.4], 1.8, 'rgba(232,176,140,0.75)', { smooth: true, wob: 0.3, seed: S });
    } else if (p.k === 'kick') { // a tongue of stone that leans out over the canyon
      const T = []; for (let i = 0; i <= 8; i++) { const x = clamp(w * i / 8, 1, w - 1); T.push([w * i / 8, top(x)]); } const P = DPEN.shape([[-150, 34, 1], [-80, 9], [-30, 2], ...T, [w + 11, top(w) + 10], [w + 5, top(w) + 32], [w - 22, top(w) + 68], [w - 38, 30], [w - 26, 100], [w - 34, 236, 1], [-150, 236, 1]]);
      DPEN.rock(c, P, M.rock, { seed: S, B: 24, W: 52, big: 130, bev: 3.4, round: 0.9, tints: ['#c08058', '#8f4f3a', '#cf9a68'] }); for (const [x, l] of [[-34, 16], [w * 0.26, 11], [w * 0.62, 12], [w - 4, 17]]) QLand.tuft(c, x, top(clamp(x, 1, w - 1)) + 2, l, ['#6f5a30', '#9a8244', '#c9ad66'], x * 3 | 0);
    } else if (p.k === 'floe') { // a shelf of old ice with the snow on it
      const P = shelf(40), D = []; for (let i = 0; i < w / 15; i++) { const x = R(12, w - 12); D.push([x, top(x) + 26 + 10 * Math.sin(x / w * 3.14), R(10, 34)]); } this.drips(c, D); DPEN.rock(c, P, '#94bccb', { seed: S, B: 22, W: 48, big: 90, bev: 2.6, round: 0.6, warm: '#fffaf0', cool: '#21476a', tints: ['#7fa9bd', '#b4d2d6', '#89b4b6'] });
      this.snow(c, u => [-10 + (w + 20) * u, top(clamp((w + 20) * u - 10, 1, w - 1)) + 4.6], 6, S, Math.round(w / 30));
    } else { // a shelf of rock on its pillars
      const em = p.k === 'ledge2', P = shelf(42); DPEN.rock(c, P, M.rock, { seed: S, B: 15, W: 48, big: 120, bev: 3, round: 0.8, tints: em ? ['#7d544a', '#50353a', '#8a5c4c'] : ['#c08058', '#8f4f3a', '#cf9a68'], over: em ? g => { for (let i = 0; i < w / 62; i++) { const x = i * 62 + R(8, 40); DPEN.lavaLine(g, [x, top(x) + 50, x + R(-8, 8), top(x) + 32, x + R(2, 16), top(x) + 17], 3); } } : undefined });
      Quill.line(c, Array.from({ length: 26 }, (_, i) => { const x = 4 + (w - 8) * (i >> 1) / 12; return i & 1 ? top(x) + 1.5 : x; }), 1.6, em ? 'rgba(224,160,124,0.6)' : 'rgba(246,214,164,0.75)', { smooth: true, wob: 0.3, seed: S }); for (let i = 0; i < w / 58; i++) { const x = R(0, w); QLand.tuft(c, x, top(x) + 2, R(9, 16), em ? ['#2c1c1c', '#5a342a', '#8a5236'] : ['#6f5a30', '#9a8244', '#c9ad66'], S + i * 7); }
    }
  },
  // the two that carry a road, down to the ground (h px): their middles from the road's left end
  legs: p => [(p.x1 - p.x0) * 0.16, (p.x1 - p.x0) * 0.8],
  support(c, p, h, n) {
    const M = this.mat[n]; this.legs(p).forEach((x, i) => { const y0 = p.at(p.x0 + x) - p.y0, H = h - y0 + 40, S = p.i * 3 + i + n;
      if (p.k === 'branch') { this.crown(c, x, y0 - 300, M, S, 0); DPEN.giant(c, x, y0 + H, 74, H + 320, { col: hexOf(qMix(M.wood, '#2a2226', 0.14)), seed: S, moss: M.moss || '#768a48', vine: true }); this.crown(c, x, y0 - 300, M, S, 1); }
      else if (p.k === 'floe') { DPEN.berg(c, x + 34, y0 + H, 120, H * 0.6, '#9dc4ce', S + 7); DPEN.berg(c, x, y0 + H, 150, H + 14, '#86b2c4', S); }
      else DPEN.pillar(c, x, y0 + H, y0 + 14, 92, hexOf(qMix(M.rock, '#2a1c26', 0.18)), S); });
  },
  // the foot of a stepping stone: a stump of basalt that stands in the lava h px further down
  stem(c, p, h) { const w = p.x1 - p.x0; DPEN.rock(c, this.neck2(w, h), '#4a3234', { seed: p.i + 5, B: 34, W: 24, big: 70, bev: 2.6, round: 0.9, tints: ['#5c3e3a', '#3c2a2e', '#6d4a40'], over: g => { const q = g.createLinearGradient(0, h - 70, 0, h); q.addColorStop(0, 'rgba(226,96,34,0)'); q.addColorStop(1, 'rgba(240,130,50,0.75)'); g.fillStyle = q; g.fillRect(-20, h - 70, w + 40, 100); } }); },
  neck2(w, h) { const R = Brush.rng(w | 0), L = [], Q = []; for (let i = 0; i <= 5; i++) { const u = i / 5, a = w * (0.19 - 0.1 * Math.sin(u * 3.14)) + 4; L.push([a + R(-4, 4), 14 + (h + 12) * u, i % 2]); Q.push([w - a + R(-4, 4), 14 + (h + 12) * u, (i + 1) % 2]); } return DPEN.shape([...L, ...Q.reverse()]); },
  // the head of a giant: boughs all round the top of its trunk, some behind it (part 0), some before
  crown(c, x, y, M, seed, part) {
    const L = [[-1.05, 128], [0.2, 118], [-2.3, 112], [-2.9, 132], [-0.45, 134], [-1.7, 96]].map((q, i) => [q[0] + (((seed * 7 + i * 5) % 9) - 4) * 0.05, q[1]]); L.forEach(([a, l], i) => { if ((i < 3) === !part) DPEN.bough(c, x + Math.cos(a) * 14, y + (i % 3) * 16 - 14, x + Math.cos(a) * l, y + Math.sin(a) * l * 0.72 - 10, 20, hexOf(qMix(M.wood, '#2a2226', part ? 0.1 : 0.3)), { leaf: hexOf(qMix(M.leaf, '#1c2a2a', part ? 0 : 0.3)), seed: seed + i * 3, l: 10, vines: part ? 1 : 0 }); });
  },
  // a giant tree lying along +x from its roots at 0, 0, its crown at the far end
  bigTree(c, p) {
    const l = p.len, S = p.seed, M = this.mat[2], R = Brush.rng(S * 5); for (let i = 0; i < 6; i++) { const u = 0.74 + i * 0.052, x = l * u, d = i % 2 ? 1 : 0.8; DPEN.bough(c, x, 8, x + R(80, 120) * d, R(74, 104) * d, 15, M.wood, { leaf: hexOf(qMix(M.leaf, '#1c2a2a', 0.25)), seed: S + i, l: 10 }); } DPEN.bough(c, l - 8, -4, l + 130, -56, 17, M.wood, { leaf: M.leaf, seed: S + 11, l: 10 }); DPEN.bough(c, l - 8, 4, l + 150, 26, 17, M.wood, { leaf: M.leaf, seed: S + 14, l: 10 });
    DPEN.fallen(c, l, 60, S, { col: M.wood, moss: M.moss }); DPEN.bough(c, l * 0.86, 18, l * 0.86 + 86, 74, 13, M.wood, { leaf: M.leaf, seed: S + 17, l: 10 }); DPEN.bough(c, l - 14, 8, l + 104, 52, 15, M.wood, { leaf: hexOf(qMix(M.leaf, '#e8d98a', 0.14)), seed: S + 19, l: 10 });
  },
  // live: branches lashed to two creepers, tied to a stake at either end. p.f = seconds since each was stepped on
  bridge(p, t) {
    const w = p.X1 - p.X0, X = u => p.X0 + w * u, Y = p.y, ice = p.ice, c = Quill.raw(ctx), sp = (k, pw, ph, ox, oy, f) => artSprite('rabr' + k, pw, ph, ox, oy, this.pen(f), 1.6), land = G.mst.c.land, A = [p.X0 - 26, 0], B = [p.X1 + 26, 0], line = (d, sag, up) => { const q = [A[0], A[1] - up]; for (let i = 0; i <= 14; i++) { const u = i / 14; q.push(X(u), Y(u) + d + Math.sin(u * 3.14) * sag); } q.push(B[0], B[1] - up); return q; }; for (const s of [A, B]) s[1] = land.y(s[0]) + 3;
    for (const [[x, y], k] of [[A, 1], [B, 2]]) blitSprite(sp('stake' + k + (ice ? 'i' : ''), 80, 110, 40, 90, q => { DPEN.stake(q, k, ice); if (ice) this.snow(q, u => [-12 + 24 * u, -68], 7, k); }), x, y);
    DPEN.rope(line(-49, 12, 51), 3, { leaf: ice ? 0 : 46, t, size: 9, col: ice ? '#8d8a72' : undefined }); const L = []; for (let i = 1; i < p.m; i += 2) { const u = i / p.m; L.push([X(u), Y(u) - 49 + Math.sin(u * 3.14) * 12, X(u) + 2, Y(u) - 22, X(u), Y(u)]); } Quill.lines(c, L, 2.6, '#28301d', { smooth: true, wob: 0, a: 0, b: 0, each: true }); Quill.lines(c, L, 1.4, ice ? '#9c9880' : '#8c9a58', { smooth: true, wob: 0, a: 0, b: 0, each: true }); DPEN.rope(line(4, 0, 12), 3.4, { col: ice ? '#8d8a72' : undefined });
    for (let i = 0; i < p.m; i++) { const u = (i + 0.5) / p.m, f = p.f[i], fall = f > 0.55 ? f - 0.55 : 0, loose = p.brk && i % 7 > 3; if (fall > 1.4) continue; const sh = f && !fall ? Math.sin(t * 60 + i) * 2.4 : 0; ctx.save(); ctx.translate(X(u), Y(u) + sh + fall * fall * 900); ctx.rotate(Math.atan2(Y(u + 0.02) - Y(u - 0.02), w * 0.04) + fall * (i % 2 ? 5 : -4)); if (loose && !fall) ctx.rotate(((i * 5) % 7 - 3) * 0.03); ctx.scale(0.84, 1); blitSprite(sp('step' + (i % 4) + (ice ? 'i' : '') + (loose ? 'l' : ''), 52, 34, 26, 13, q => this.step(q, i % 4, ice, loose)), 0, 3); ctx.restore(); }
  },
  step(c, k, ice, loose) {
    if (loose) { const P = DPEN.shape([[-21, -4, 1], [-6, -4.6], [8, -3.6], [21, -4.4, 1], [22, 0], [21, 4.4, 1], [6, 5], [-8, 4], [-21, 4.6, 1], [-22, 0]]); DPEN.skin(c, P, '#4f3b30', { scale: 0, w: 1.2, seed: k, gap: 2 }); Quill.line(c, [-3, -5, 1, -1, -2, 1.6, 3, 5.4], 1.8, '#17100d', { wob: 0.4, seed: k }); Quill.lines(c, [[1, -1, 7, -2], [-2, 1.6, -9, 2.4]], 1, '#17100d', { a: 0, b: 0.6 }); c.fillStyle = '#8a7a5a'; for (const [x, y] of [[-14, -1], [11, 1.4], [15, -2]]) { c.beginPath(); c.ellipse(x, y, 2.4, 1.5, 0, 0, 6.3); c.fill(); } } else DPEN.step(c, k + 1); if (ice) this.snow(c, u => [-18 + 36 * u, -4], 3.4, k + (loose ? 3 : 1), 8);
  },

  // ----- the start and the finish
  // a tall stone with the race painted on it by somebody with orange and blue paws
  startStone(c, n) {
    const M = this.mat[n], S = n * 3 + 2; QB.shadow(c, 0, 5, 66, 0.34); const P = DPEN.shape([[-45, 12, 1], [-49, -40], [-42, -112], [-44, -168], [-25, -206], [5, -219], [30, -204], [39, -156], [36, -96], [45, -38], [46, 12, 1]]); DPEN.rock(c, P, M.rock, { seed: S, B: 150, W: 120, big: 260, bev: 4.6, round: 1.2, moss: M.moss || undefined, much: 0.26 });
    const o = n === 5 ? 'rgba(236,150,78,0.95)' : 'rgba(132,46,24,0.94)', b = n === 5 ? 'rgba(20,14,18,0.95)' : 'rgba(44,50,66,0.92)', l = (q, w, col, sd) => Quill.line(c, q, w, col, { smooth: true, a: 0.05, b: 0.12, wob: 0.6, seed: sd || (q[0] | 0) });
    const raptor = (x, y, s, col) => { c.save(); c.translate(x, y); c.scale(s, s); l([-30, 2, -16, -2, 0, -1, 12, -6, 19, -15, 27, -17], 5, col, 1); l([-2, 0, 6, -2], 9, col, 2); l([20, -17, 31, -15], 5, col, 3); l([-3, 3, -10, 9, -5, 15, -13, 19], 2.8, col, 4); l([3, 3, 9, 10, 15, 10, 19, 15], 2.8, col, 5); l([11, -3, 16, 1, 20, -1], 2, col, 6); c.restore(); };
    raptor(-4, -150, 1.12, o); raptor(3, -98, 1.12, b); const hand = (x, y, a, col) => { c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = col; c.beginPath(); c.ellipse(0, 0, 5.4, 6.2, 0, 0, 6.3); c.fill(); for (let i = 0; i < 4; i++) l([-4.4 + i * 3, -4, -6 + i * 4, -12.5], 2.8, col, i + 1); c.restore(); }; hand(-20, -32, -0.24, o); hand(19, -26, 0.2, b); hand(3, -190, 0.1, o); l([-36, -66, -12, -70, 10, -66, 34, -70], 2.6, o, 7); for (let i = 0; i < 6; i++) l([-31 + i * 12, -62, -27 + i * 12, -54], 2.8, i % 2 ? b : o, i + 2);
    const R = Brush.rng(S); c.fillStyle = rgbaOf(hexOf(M.rock), 0.75); for (let i = 0; i < 90; i++) { c.beginPath(); c.arc(R(-38, 36), R(-190, -38), R(0.4, 1.6), 0, 6.3); c.fill(); }
    if (n === 4) this.snow(c, u => [-42 + 78 * u, -170 - 48 * Math.sin(u * 2.9 + 0.1)], 12, S); if (n === 5) this.embers(c, [[-44, -58, -36, -44, -40, -26, -32, -8], [38, -84, 32, -70, 38, -52]], 3); for (const [x, s] of [[-54, 24], [50, 30], [30, 16]]) QB.rock(c, x, 9, s, { mid: M.rock }, S + s); if (n < 3) { QB.fern(c, -38, 8, 34, { leaf: M.leaf }, 2); QB.fern(c, 62, 8, 26, { leaf: M.leaf }, 6); DPEN.mossOn(c, u => [-24 + 52 * u, -206 - 12 * Math.sin(u * 3.1)], 60, 10, S, M.moss, 2); } else if (n === 3) for (const x of [-42, 38, 60]) QLand.tuft(c, x, 8, 24, ['#6f5a30', '#9a8244', '#c9ad66'], x + 90);
  },
  // the finish: two ribs of a giant that died here long before anybody ran, as high as a house. part 0 the far one, 1 the near one
  // with the skull at its foot
  arch(c, part, n) {
    const col = hexOf(qMix('#dccfae', n === 5 ? '#7a4a3a' : n === 4 ? '#a9bcc4' : '#b9a67e', part ? 0.12 : 0.42)), bone = (q, w0, w1, sd) => { const e = Quill.curve(q), m = e.length / 2, A = [], B = [], k = 22; for (let i = 0; i <= k; i++) { const j = Math.min(m - 2, Math.floor(i / k * (m - 1))), x = e[j * 2], y = e[j * 2 + 1], dx = e[j * 2 + 2] - x, dy = e[j * 2 + 3] - y, l = Math.hypot(dx, dy) || 1, u = i / k, w = (w0 + (w1 - w0) * u) * 0.5 * (1 + 0.05 * Quill.n1(sd, i)); A.push([x + dy / l * w, y - dx / l * w]); B.push([x - dy / l * w, y + dx / l * w]); } const P = DPEN.shape([...A, ...B.slice().reverse()]); DPEN.skin(c, P, col, { seed: sd, scale: 0, w: 1.8, hatch: 0.5, folds: [A.filter((_, i) => i > 2 && i < k - 3).flatMap(([x, y], i) => [x * 0.55 + B[i + 3][0] * 0.45, y * 0.55 + B[i + 3][1] * 0.45])] }); return part ? B : A; };
    const s = part ? 1 : -1, f = part ? 1 : 0.92; // each rib rises on its own side and bends over the way until the two tips cross
    QB.shadow(c, s * 124, 6, 46, 0.34); c.save(); if (part) { c.beginPath(); c.rect(-300, -420, 600, 430); c.clip(); } const A = bone([s * 116, 30, s * 150, -90 * f, s * 142, -200 * f, s * 84, -290 * f, s * -26, -336 * f], 42, 7, part + 3), M = this.mat[n]; c.restore();
    if (n < 4) { const R = Brush.rng(part + n), vc = ['#5a6b3a', '#6f8444', '#47542f', '#8c9a58']; for (const [u, l] of [[0.98, 34], [0.86, 66], [0.72, 44], [0.58, 70]]) { const [x, y] = A[Math.round(u * 22)]; QThings.vine(c, x, y + 10, l, R, vc); } DPEN.mossOn(c, u => { const q = A[Math.round(4 + u * 17)]; return [q[0], q[1] + 4]; }, 200, 9, part + 5, M.moss || '#93904c', n < 3 ? 4 : 0); if (part) for (const [x, y, z] of [[A[20][0], A[20][1] + 2, 15], [A[16][0], A[16][1], 17], [A[12][0] - 4, A[12][1] + 8, 14]]) { c.save(); c.translate(x, y); DPEN.magnolia(c, z, x | 0); c.restore(); } }
    else if (n === 4) { this.snow(c, u => { const q = A[Math.round(11 + u * 11)]; return [q[0], q[1] + 3]; }, 11, part + 2); this.drips(c, [0.95, 0.88, 0.8, 0.7].map((u, i) => { const q = A[Math.round(u * 22)]; return [q[0], q[1] + 16 + i * 2, 14 + (i * 7) % 12]; })); }
    for (const [x, z] of [[s * 96, 28], [s * 120, 24], [s * 148, 34], [s * 172, 17]]) QB.rock(c, x, 14, z, { mid: M.rock }, z + part); if (n < 3) { QB.fern(c, s * 92, 10, 30, { leaf: M.leaf }, 4 + part); QB.fern(c, s * 166, 10, 36, { leaf: M.leaf }, 7 + part); } else if (n === 3) for (const x of [90, 158]) QLand.tuft(c, s * x, 10, 24, ['#6f5a30', '#9a8244', '#c9ad66'], x);
  },

  // ----- the riders' things
  // half an eggshell makes a fine helmet
  helmet(c, id) {
    const dot = id ? '#4f7cc4' : '#cf6238', T = [[-13.4, 4.4, 1], [-13, -4], [-7.6, -11], [0, -13], [7.6, -11], [13, -4], [13.4, 4.4, 1]]; for (let i = 1; i < 9; i++) T.push([13.4 - i * 26.8 / 9, i % 2 ? 0.8 : 5.4, 1]); const P = DPEN.shape(T); DPEN.skin(c, P, '#e9dcbc', { seed: 2 + id, scale: 0, w: 1.3, hatch: 0.4, over: g => { g.fillStyle = dot; for (const [x, y, r] of [[-7.6, -3, 2.6], [0.4, -8, 2.2], [8, -3, 2.7], [1.4, 0, 1.7], [-3.4, -8.6, 1.1], [5, -9.4, 1]]) { g.beginPath(); g.ellipse(x, y, r, r * 0.8, 0.3, 0, 6.3); g.fill(); } } });
    Quill.lines(c, [[-10, 1.6, -7, -1.4, -8, -4], [6, 0.6, 4, -2.6]], 0.8, '#5a4836', { wob: 0.2 }); if (!id) { const L = Quill.path(g => { QB.leafTo(g, 0, -11, 10, -0.8, 0.34); QB.leafTo(g, 0, -11, 9, -2.3, 0.34); }); Quill.fill(c, L, '#67823f'); Quill.ink(c, L, 0.8, '#2c3420'); } else for (const e of [-1, 1]) { const E = Quill.path(g => g.ellipse(e * 9, -8.6, 3.7, 3.5, 0, 0, 6.3)); Quill.fill(c, E, '#3f68b4'); Quill.ink(c, E, 1, '#1d2c4c', { seed: e + 2 }); c.fillStyle = '#7ba0d6'; c.beginPath(); c.ellipse(e * 9, -8.2, 1.9, 1.8, 0, 0, 6.3); c.fill(); }
  },
  // a woven blanket with a girth round the belly
  saddle(c, id) {
    const q = id ? ['#33508c', '#8fb0d8', '#d9c07a'] : ['#2c6b60', '#8fc0a8', '#e6d3a0']; Quill.line(c, [-1, 2, 5, 14, 1, 25], 3.6, '#3a251a', { smooth: true, a: 0.05, b: 0.05 }); Quill.line(c, [-0.4, 2, 5.6, 14, 1.6, 25], 1.6, '#8a5f3e', { smooth: true, a: 0.05, b: 0.05 }); const P = DPEN.shape([[-16, -4, 1], [0, 0], [15, -5, 1], [14, 5], [13, 14, 1], [0, 17.6], [-14, 14, 1], [-15, 5]]);
    DPEN.skin(c, P, q[0], { seed: id + 2, scale: 0, w: 1.3, gap: 1.9, over: g => { const f = { smooth: true, wob: 0.15, a: 0, b: 0 }; Quill.line(g, [-15, 9.6, 0, 13.4, 14, 9.4], 2.4, q[1], f); Quill.line(g, [-15, -0.4, 0, 3.6, 15, -1], 1.4, q[1], f); g.fillStyle = q[2]; for (let i = 0; i < 6; i++) { const x = -12 + i * 4.6, y = 3 + 2.4 * Math.sin((i + 0.5) / 6 * 3.14); g.beginPath(); g.moveTo(x, y); g.lineTo(x + 2, y + 4); g.lineTo(x + 4, y); g.fill(); } } });
    const F = []; for (let i = 0; i < 9; i++) { const x = -13 + i * 3.2, y = 14.6 + 3 * Math.sin((i + 0.3) / 9 * 3.14); F.push([x, y, x - 0.4, y + 4]); } Quill.lines(c, F, 1.3, q[2], { a: 0, b: 0.4, wob: 0.2 });
  },
};
Quill.WATER.magma = { top: '#e8a045', mid: '#b04a20', deep: '#3a1212', foam: '#ffdc94', line: '#2c0e0d', a: 1, lamp: '#ff8a3c' };
Quill.WATER.cold = { top: '#8fb3bd', mid: '#3f7286', deep: '#142f44', foam: '#eef2ea', line: '#132430', a: 0.9 };
