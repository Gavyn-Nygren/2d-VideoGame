/* Pip & Bo - Level 39-4 Gem Rush: the earth one digs through, drawn by hand (Dec 2026). CAVE.gemEarth. The rest of the picture is in
   gem-rush-art.js, the rules are in gem-rush.js.
   World coordinates: 26 x 40 cells of 34 px, the surface at y = 102 (TOP).

   A cut through the ground, as a geologist draws one. Each round has its own (PLACES): beds of soil, gravel, sand, clay or slab, one
   on the other, folded and broken by a fault (strata), and what lies buried in them: an old mine, giants' bones, a sea floor,
   mushroom hollows, veins of fire (BURIED). It is painted in five bands (kept pictures, so the painters in the background do it).
     need(k)      asks for every picture of place k; true once all of them are there
     sheet(st)    the finished sheets of this round: { back, shade, front }, or null while they are being painted
        front     the bands with the round's stones, packed dirt, crates and crystals set in, and the tunnels cut out of them (cut()):
                  soft uneven edges, a pen line, hatching. Only what has changed since the last frame is cut again
        back      the same ground further in, dark: what is buried goes on behind the tunnel somebody dug through it
        shade     the soft shadow the earth throws into its tunnels, at a third of the size
     draw(cv)     lays a sheet down (between Lens.apply() and restore())
     boulder, crate, pocket   for what comes loose */
'use strict';

(() => {
  const K = CAVE, A = K.art, B = Brush, TAU = Math.PI * 2, G_ = A.GEM, C_ = 34, NC = 26, NR = 40, LW = NC * C_, LH = NR * C_, TOP = 3 * C_, X0 = -64, Y0 = -60, X1 = LW + 64, Y1 = LH + 70;
  const M = () => MODES.gemrush, mix = (a, b, t) => hexOf(qMix(hexOf(a), hexOf(b), t)), a_ = (c, a) => rgbaOf(hexOf(c), a), ink_ = c => hexOf(Quill.inkOf(hexOf(c), Quill.air));
  const pen = paint => c => { const u = Quill.pure; Quill.pure = true; try { paint(Quill.raw(c)); } finally { Quill.pure = u; } };
  const cellAt = (st, r, c) => M().cellAt(st, r, c), cx = c => (c + 0.5) * C_, cy = r => (r + 0.5) * C_;
  const oval = (x, y, rx, ry, n, R, j = 0.08) => { const p = [], a0 = R(0, 6); for (let i = 0; i < n; i++) { const a = a0 + i / n * TAU, q = 1 + R(-j, j); p.push([x + Math.cos(a) * rx * q, y + Math.sin(a) * ry * q]); } return DPEN.shape(p); };
  const turn = (c, x, y, a, fn, k = 1) => { c.save(); c.translate(x, y); if (a) c.rotate(a); if (k !== 1) c.scale(k, Math.abs(k)); fn(); c.restore(); };
  // many quick strokes of the pen that thin out: [x, y, dx, dy, half width], filled in one go
  const flicks = (c, L, col) => { c.fillStyle = col; c.beginPath(); for (const [x, y, dx, dy, w] of L) { const l = Math.hypot(dx, dy) || 1, nx = -dy / l * w, ny = dx / l * w; c.moveTo(x + nx, y + ny); c.lineTo(x + dx, y + dy); c.lineTo(x - nx, y - ny); } c.fill(); };

  /* ---------- the five places ---------- */
  const PLACES = [
    { beds: ['#b88b58', '#a67748', '#90623f', '#734d37', '#583a2e'], deep: '#2a1a17', back: '#2b1a15', rim: '#f2d9a6', grass: ['#4f6a34', '#7d9a48', '#b3bf68'], kinds: ['soil', 'gravel', 'soil', 'sand', 'soil', 'slab'], thick: [44, 92],
      vein: ['#ead9b0', '#e2ab3c'], gem: [G_.gold, G_.teal], big: G_.rose, stone: { lit: '#b9aa92', mid: '#84766a', dark: '#2b2322', rim: '#f2e2c0' }, moss: 0.3, lamp: '#ffd08a', look: { day: 0.86, dayCol: '#fff0dc', shadowTint: '#2a1410' } },
    { beds: ['#d3bf94', '#c2a87a', '#ab8e68', '#8d7258', '#6c5647'], deep: '#392b27', back: '#3a2b23', rim: '#fff2d0', grass: ['#7d7434', '#a99a4c', '#d6c878'], kinds: ['sand', 'slab', 'sand', 'gravel', 'slab'], thick: [40, 96],
      vein: ['#e8c0a4', '#c0604c'], gem: [G_.rose, G_.blue], big: G_.teal, stone: { lit: '#b6ada0', mid: '#80766f', dark: '#2f2a2c', rim: '#fbefd6' }, moss: 0, lamp: '#ffe0a8', look: { day: 0.9, dayCol: '#fff6e6', shadowTint: '#2a1c14' } },
    { beds: ['#93aaa4', '#76959b', '#5b7e8c', '#466778', '#34505f'], deep: '#14222d', back: '#182a36', rim: '#e2f2ea', grass: ['#35664c', '#5f9366', '#a3c183'], kinds: ['clay', 'clay', 'gravel', 'clay', 'sand'], thick: [28, 62],
      vein: ['#dfeceb', '#8fb9c4'], gem: [G_.ice, G_.amber], big: G_.gold, stone: { lit: '#a9b7b2', mid: '#6d7f85', dark: '#1c2a34', rim: '#e6f4ee' }, moss: 0.45, lamp: '#ffe6b8', look: { day: 0.86, dayCol: '#eaf4f6', shadowTint: '#0c2230' } },
    { beds: ['#747b80', '#626a74', '#515965', '#414856', '#343a48'], deep: '#141a26', back: '#171d29', rim: '#d7e2e4', grass: ['#3c5f55', '#5f8f7c', '#a5c4a6'], kinds: ['slab', 'soil', 'slab', 'gravel', 'slab'], thick: [36, 80],
      vein: ['#c4d6cf', '#4fa79c'], gem: [G_.teal, G_.green], big: G_.gold, stone: { lit: '#9aa2a6', mid: '#646d78', dark: '#1b212c', rim: '#d9e6e8' }, moss: 0.3, lamp: '#ffe2a6', look: { day: 0.84, dayCol: '#dfe6f2', shadowTint: '#0a1220' } },
    { beds: ['#9a6a54', '#85564a', '#6f4540', '#573638', '#42292e'], deep: '#1a0f13', back: '#24130f', rim: '#ffcf98', grass: ['#6a4a34', '#93683f', '#c99a5c'], kinds: ['slab', 'gravel', 'slab', 'soil', 'slab'], thick: [44, 90],
      vein: ['#f0c98a', '#d98a34'], gem: [G_.gold, G_.ice], big: G_.teal, stone: { lit: '#a08c88', mid: '#6c5a5c', dark: '#241a1f', rim: '#ffd9ac' }, moss: 0, lamp: '#ffd8a0', look: { day: 0.86, dayCol: '#ffeadb', shadowTint: '#240f10' } },
  ];

  /* ---------- the beds ---------- */
  // from the surface down: the line f(x) each begins at, its kind and colour. They follow one fold, and a fault runs through them all
  function strata(k) {
    const P = PLACES[k]; if (P.L) return P.L; const R = B.rng(k * 41 + 9), L = [], a = R(0, 9), b = R(0, 9), amp = [17, 12, 20, 13, 18][k], fx = R(0.36, 0.64) * LW, drop = R(18, 30) * (k & 1 ? -1 : 1), at = y => fx + (y - 640) * 0.3;
    for (let y = TOP - 40, i = 0; y < Y1 + 80; i++) {
      const Y = y, h = R(P.thick[0], P.thick[1]), p = R(0, 9), own = R(2, 6), u = clamp((Y - TOP) / (LH - TOP), 0, 0.999) * 4, n = Math.floor(u), m = clamp((Y - TOP) / 260, 0, 1), s = k * 9 + i + 3;
      L.push({ i, y: Y, h, kind: P.kinds[(i + (hash(i, k) & 1)) % P.kinds.length], col: mix(mix(P.beds[n], P.beds[n + 1], u - n), i & 1 ? P.rim : P.deep, R(0.03, i & 1 ? 0.13 : 0.2)), f: x => Y + (Math.sin(x * 0.0062 + a) * amp + Math.sin(x * 0.0171 + b) * amp * 0.4 + (x > at(Y) ? drop : 0)) * m + Math.sin(x * 0.031 + p) * own + Quill.n1(s, x * 0.09) * 1.8 }); y += h;
    }
    L.fault = at; return (P.L = L);
  }
  // one stone in the soil
  function peb(c, R, x, y, s, col, deep) {
    const n = R.int(6, 8), a0 = R(0, 6), p = []; for (let i = 0; i < n; i++) { const a = a0 + i / n * TAU; p.push([x + Math.cos(a) * s * R(0.84, 1.14), y + Math.sin(a) * s * R(0.62, 0.86)]); } const P = DPEN.shape(p), ink = ink_(col);
    c.fillStyle = a_(deep || '#1c1414', 0.34); c.beginPath(); c.ellipse(x - s * 0.12, y + s * 0.26, s * 1.12, s * 0.82, 0, 0, TAU); c.fill(); Quill.fill(c, P, col); c.fillStyle = a_('#fff4dc', 0.36); c.beginPath(); c.ellipse(x + s * 0.26, y - s * 0.3, s * 0.46, s * 0.22, 0.3, 0, TAU); c.fill();
    if (s > 3.4) { const F = []; for (let i = 0; i < 4 + s * 0.7; i++) { const u = R(-0.8, 0.5); F.push([x + u * s * 0.7 - s * 0.1, y + s * R(0.1, 0.6), -s * 0.3, s * 0.24, 0.45]); } flicks(c, F, a_(ink, 0.5)); } Quill.ink(c, P, clamp(s * 0.13, 0.7, 1.7), ink, { wob: 0.1, seed: n + (s * 10 | 0) });
  }
  function bed(c, k, b, nx, y0, y1) {
    const P = PLACES[k], R = B.rng(k * 131 + b.i * 17 + 5), lo = nx ? nx.f : x => b.f(x) + b.h, T = [], D = [], wide = X1 - X0; for (let x = X0 - 6; x <= X1 + 6; x += 8) { T.push([x, b.f(x)]); D.push([x, lo(x) + 1]); }
    const S = Quill.path(g => { T.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); for (let i = D.length - 1; i >= 0; i--) g.lineTo(D[i][0], D[i][1]); g.closePath(); }), ink = ink_(b.col), g = Quill.cut(c, S), slope = x => Math.atan2(b.f(x + 9) - b.f(x - 9), 18), top = b.y - 44, high = b.h + 100;
    const L = mix(b.col, P.rim, 0.42), dim = mix(b.col, P.deep, 0.34), wave = (x0, x1, v, st = 14) => { const q = []; for (let x = x0; x <= x1; x += st) { const t = b.f(x), h = lo(x) - t; q.push(x, t + h * v + Quill.n1(b.i + 7, x * 0.05 + v * 9) * 2.4); } return q; }, seen = y => y > y0 - 20 && y < y1 + 20;
    g.fillStyle = b.col; g.fillRect(X0 - 6, top, wide + 12, high); Quill.dabs(g, [X0, top, wide, high], [L, dim, mix(b.col, P.stone.mid, 0.4), mix(b.col, P.beds[1], 0.4)], Math.round(wide * high / 300), { size: [18, 62], ang: x => slope(x), turn: 0.14, a: 0.34, seed: b.i * 7 + k });
    // light along its upper side, shadow where the next one lies on it
    g.lineCap = g.lineJoin = 'round'; const run = (Q, d, w, col) => { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); for (const [x, y] of Q) g.lineTo(x, y + d); g.stroke(); }; run(D, -2, 18, a_(P.deep, 0.15)); run(T, 5, 13, a_(P.deep, 0.2)); run(T, 11, 4, a_(P.rim, 0.13));
    { const F = [], G = []; for (let x = X0; x < X1; x += R(3, 7)) { const l = R(6, 20) * Math.min(1.2, b.h / 46), y = b.f(x) + 1; F.push([x, y, -l * 0.45, l, R(0.5, 0.95)]); if (R() < 0.4) G.push([x + 3, lo(x) - 2, l * 0.3, -l * 0.7, 0.5]); } flicks(g, F, a_(ink, 0.5)); flicks(g, G, a_(ink, 0.34)); }
    // grains
    for (const [col, al, n] of [[P.rim, 0.42, 1], [ink, 0.42, 1.3]]) { g.fillStyle = a_(col, al); g.beginPath(); for (let i = 0; i < wide * b.h / 330 * n; i++) { const x = R(X0, X1), y = b.f(x) + R(0.04, 1) * b.h, s = R(0.5, 1.25); g.moveTo(x + s, y); g.ellipse(x, y, s, s * 0.7, 0, 0, TAU); } g.fill(); }
    if (b.kind === 'sand' || b.kind === 'clay') { // long strokes that follow the bed
      const Q = [], W = [], n = Math.round(b.h / (b.kind === 'clay' ? 5.5 : 9)); for (let j = 1; j < n; j++) for (let x = X0 + R(-60, 0); x < X1;) { const l = b.kind === 'clay' ? R(90, 330) : R(30, 150); (R() < 0.66 ? Q : W).push(wave(x, x + l, j / n)); x += l + R(6, b.kind === 'clay' ? 34 : 70); } Quill.lines(g, Q, 0.95, a_(ink, 0.46), { smooth: true, wob: 0.3, seed: b.i + 2, a: 0.25, b: 0.4 }); Quill.lines(g, W, 1.2, a_(P.rim, 0.36), { smooth: true, wob: 0.3, seed: b.i + 9, a: 0.25, b: 0.4 });
    } else if (b.kind === 'slab') { // broken into blocks, a joint here and there gapes
      const Q = [], H = [], W = [], m = b.h > 62 ? 2 : 1; for (let j = 0; j < m; j++) for (let x = X0 + R(0, 60); x < X1; x += R(34, 96)) { const t = b.f(x), h = lo(x) - t, a = t + h * j / m, z = t + h * (j + 1) / m, d = R(-7, 7); Q.push([x, a, x + d * 0.4 + R(-3, 3), (a + z) / 2, x + d, z]); W.push([x + 1.6, a + 3, x + d * 0.4 + 1.6, (a + z) / 2, x + d + 1.6, z - 3]); if (R() < 0.35) { const v = t + h * (j + R(0.3, 0.7)) / m; H.push([x + d * 0.5, v, x + R(16, 40), v + R(-3, 3)]); } } if (m > 1) for (let x = X0 - 20; x < X1; x += 260) Q.push(wave(x, x + 262, 0.5));
      Quill.lines(g, W, 1.2, a_(P.rim, 0.4), { wob: 0.5, seed: b.i, a: 0.1, b: 0.2 }); Quill.lines(g, Q, 1.45, a_(ink, 0.76), { wob: 0.6, seed: b.i, a: 0.08, b: 0.16 }); Quill.lines(g, H, 0.95, a_(ink, 0.6), { wob: 0.4, seed: b.i + 4, a: 0.1, b: 0.6 }); const F = []; for (const q of Q) if (q.length === 6) for (let i = 0; i < 6; i++) { const l = R(5, 13); F.push([q[0] - 1, q[1] + (q[5] - q[1]) * R(0.1, 1), -l, l * 0.7, 0.6]); } flicks(g, F, a_(ink, 0.42));
    }
    const stones = [P.stone.mid, mix(P.stone.mid, b.col, 0.5), mix(P.stone.lit, b.col, 0.4), mix(P.stone.mid, P.deep, 0.2)];
    if (b.kind === 'gravel') { const L2 = []; for (let y = 6; y < b.h - 3;) { const s = R(4.5, 9); for (let x = X0 + R(0, 10); x < X1; x += s * R(1.9, 2.5)) L2.push([x + R(-2, 2), b.f(x) + y + R(-2.5, 2.5), s * R(0.7, 1.15)]); y += s * 1.7; } for (const [x, y, s] of L2) { const col = R.pick(stones), z = seen(y); if (z) peb(g, B.rng(Math.round(x * 7 + y * 3)), x, y, s, col, P.deep); } }
    else for (let i = 0; i < wide * b.h / (b.kind === 'soil' ? 4300 : 14000); i++) { const x = R(X0, X1), y = b.f(x) + R(0.12, 0.9) * b.h, s = R(2.4, 5) + R() * R() * 8, col = R.pick(stones); if (seen(y)) peb(g, B.rng(i * 13 + b.i), x, y, s, col, P.deep); }
    Quill.glue(g); if (b.i) Quill.line(c, T.flat(), R(1.5, 2.3), ink_(mix(b.col, P.deep, 0.3)), { wob: 0.6, seed: b.i + 11, a: 0, b: 0 });
  }

  /* ---------- what is buried ---------- */
  const BONE = '#ecdfbd', BINK = '#4a3424';
  const stk = (c, q, w, col = BONE, ink = BINK) => { const S = Quill.curve(q), go = (d, lw, cl) => { c.strokeStyle = cl; c.lineWidth = lw; c.beginPath(); for (let i = 0; i < S.length; i += 2) c.lineTo(S[i] + d, S[i + 1] - d); c.stroke(); }; c.lineCap = c.lineJoin = 'round'; go(0, w + clamp(w * 0.5, 2, 3.2), ink); go(0, w, col); go(w * 0.16, Math.max(0.7, w * 0.26), mix(col, '#ffffff', 0.55)); };
  const bone = (c, x0, y0, x1, y1, w) => { const a = Math.atan2(y1 - y0, x1 - x0), nx = -Math.sin(a) * w * 0.52, ny = Math.cos(a) * w * 0.52, E = [[x0, y0], [x1, y1]]; for (const [d, cl] of [[1.5, BINK], [0, BONE]]) { c.strokeStyle = c.fillStyle = cl; c.lineCap = 'round'; c.lineWidth = w * 0.8 + d * 2; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); for (const [x, y] of E) for (const s of [-1, 1]) { circleOn(c, x + nx * s, y + ny * s, w * 0.62 + d); c.fill(); } } const F = []; for (let i = 0; i < 5; i++) { const u = 0.15 + i * 0.16; F.push([x0 + (x1 - x0) * u - nx * 0.3, y0 + (y1 - y0) * u - ny * 0.3, (x1 - x0) * 0.1, (y1 - y0) * 0.1, 0.5]); } flicks(c, F, a_(BINK, 0.5)); };
  // the shadow in the ground round what is buried
  const bedded = (c, L, col) => { for (const [x, y, rx, ry, a = 0] of L) { c.save(); c.translate(x, y); c.rotate(a); c.scale(1, ry / rx); const g = c.createRadialGradient(0, 0, rx * 0.55, 0, 0, rx); g.addColorStop(0, a_(col, 0.5)); g.addColorStop(1, a_(col, 0)); c.fillStyle = g; c.fillRect(-rx, -rx, rx * 2, rx * 2); c.restore(); } };
  // a long-necked giant asleep in the stone, about 620 px long, facing left
  function giant(c, deep) {
    const f = u => [-300 + u * 620, -52 * Math.sin(u * 3.1) - 60 * Math.pow(1 - u, 3) + 56 * Math.pow(u, 3)]; bedded(c, [[-30, 10, 210, 120], [-240, -60, 130, 80], [220, 30, 150, 60]], deep);
    for (const [u, a, b] of [[0.38, -30, 58], [0.67, 14, 72]]) { const [x, y] = f(u); bone(c, x, y + 12, x + a, y + b, 12); bone(c, x + a, y + b, x + a + 26, y + b + 52, 9); }
    for (let i = 0; i < 10; i++) { const u = 0.345 + i * 0.03, [x, y] = f(u), l = 96 * Math.sin((i + 1.6) / 11.5 * Math.PI); stk(c, [x, y, x - 25, y + l * 0.55, x + 9, y + l], 5.4); }
    for (const [u, a, b] of [[0.36, -26, 60], [0.65, 20, 74]]) { const [x, y] = f(u); bone(c, x, y + 14, x + a, y + b, 14); bone(c, x + a, y + b, x + a + 24, y + b + 54, 10.5); for (let t = 0; t < 3; t++) stk(c, [x + a + 24, y + b + 58, x + a + 14 + t * 12, y + b + 66, x + a + 4 + t * 16, y + b + 77], 4.2); }
    for (let i = 0; i < 42; i++) { const u = i / 41, [x, y] = f(u), s = 5 + 8.5 * Math.sin(Math.min(1, u * 1.5) * Math.PI * 0.72) * (1 - Math.pow(u, 5) * 0.75); stk(c, [x, y - s * 0.5, x + 4, y - s - 8 * (1 - u)], 3); const R = B.rng(i + 2), P = oval(x, y, s, s * 0.92, 8, R, 0.1); Quill.fill(c, P, mix(BONE, '#b99a70', R(0, 0.2))); c.fillStyle = a_('#ffffff', 0.5); circleOn(c, x + s * 0.3, y - s * 0.32, s * 0.28); c.fill(); flicks(c, [[x - s * 0.5, y, s * 0.2, s * 0.6, 0.5], [x - s * 0.2, y + s * 0.2, s * 0.2, s * 0.6, 0.5]], a_(BINK, 0.5)); Quill.ink(c, P, 1.3, BINK, { wob: 0.1, seed: i }); }
    const [hx, hy] = f(0); turn(c, hx, hy, -0.1, () => { const J = DPEN.shape([[8, 6, 1], [-30, 25], [-62, 21, 1], [-62, 13, 1], [-26, 14], [2, 0, 1]]), S = DPEN.shape([[20, -8], [8, -29], [-16, -35], [-48, -11], [-72, 1], [-71, 11, 1], [-22, 9], [8, 12, 1], [15, 4]]); for (const [P, sd] of [[J, 3], [S, 4]]) { Quill.fill(c, P, BONE); Quill.shade(c, P, BINK, { gap: 3, a: 0.5 }); Quill.ink(c, P, 1.8, BINK, { seed: sd, wob: 0.2 }); } for (const [x, y, rx, ry] of [[-15, -12, 9, 9.5], [-52, -3, 5.5, 3.2]]) { const P = oval(x, y, rx, ry, 9, B.rng(4)); Quill.fill(c, P, '#33241c'); Quill.ink(c, P, 1.3, '#241812'); } for (let i = 0; i < 9; i++) { const P = Quill.path(g => { g.moveTo(-68 + i * 6, 9); g.lineTo(-65 + i * 6, 17); g.lineTo(-62 + i * 6, 9); g.closePath(); }); Quill.fill(c, P, '#fff6de'); Quill.ink(c, P, 0.8, BINK, {}); } });
  }
  // a swimmer with paddles and a long snout
  function swimmer(c, deep) {
    const f = u => [-190 + u * 400, -26 * Math.sin(u * 3)]; bedded(c, [[-20, 6, 170, 70], [150, 0, 100, 50]], deep); for (let i = 0; i < 12; i++) { const u = 0.24 + i * 0.03, [x, y] = f(u), l = 58 * Math.sin((i + 1.4) / 13 * Math.PI); stk(c, [x, y, x - 12, y + l * 0.6, x + 8, y + l], 3.6); }
    for (const [u, l] of [[0.27, 70], [0.6, 46]]) { const [x, y] = f(u); for (let j = 0; j < 4; j++) for (let i = 0; i < 6; i++) { const a = 1.05 + j * 0.16, q = 16 + i * l / 6.5, P = oval(x + Math.cos(a) * q, y + 12 + Math.sin(a) * q, 5.4 - i * 0.55, 4.2 - i * 0.4, 7, B.rng(i + j * 7)); Quill.fill(c, P, BONE); Quill.ink(c, P, 1, BINK, {}); } }
    for (let i = 0; i < 34; i++) { const u = 0.12 + i / 34 * 0.88, [x, y] = f(u), s = 7.4 * (1 - Math.pow(Math.abs(u - 0.35) * 1.4, 2)), P = oval(x, y, s * 0.8, s, 7, B.rng(i)); Quill.fill(c, P, BONE); Quill.ink(c, P, 1.1, BINK, { seed: i }); } { const [x, y] = f(1); for (const d of [-1, 1]) for (let j = 0; j < 4; j++) stk(c, [x - 4, y, x + 10 + j * 5, y + d * (20 - j * 3), x + 18 + j * 6, y + d * (44 - j * 9)], 2.6); }
    const S = DPEN.shape([[-134, -6], [-146, -22], [-170, -28], [-196, -14], [-268, -2, 1], [-268, 2, 1], [-196, 6], [-154, 14], [-138, 8]]); Quill.fill(c, S, BONE); Quill.shade(c, S, BINK, { gap: 2.8, a: 0.5 }); Quill.ink(c, S, 1.6, BINK, { seed: 3 }); for (const [r, col] of [[10, '#33241c'], [5, BONE]]) { const P = oval(-170, -10, r, r * 0.92, 10, B.rng(5)); Quill.fill(c, P, col); Quill.ink(c, P, 1.1, BINK); } const T = []; for (let i = 0; i < 16; i++) T.push([-262 + i * 4.6, 0.5, -260 + i * 4.6, i & 1 ? 5 : -3]); Quill.lines(c, T, 1.1, BINK, { wob: 0 });
  }
  function ammonite(c, x, y, r, a0, col = '#dcc79c') {
    turn(c, x, y, a0, () => { bedded(c, [[-2, 3, r * 1.5, r * 1.4]], '#231a18'); const P = oval(0, 0, r, r, 16, B.rng(r | 0), 0.02), ink = ink_(col); Quill.fill(c, P, col); const g = c.createRadialGradient(r * 0.3, -r * 0.4, 0, 0, 0, r); g.addColorStop(0, a_('#fffaf0', 0.55)); g.addColorStop(0.6, a_(col, 0)); g.addColorStop(1, a_(ink, 0.4)); c.fillStyle = g; P.on(c); c.fill(); const S = [], L = []; for (let i = 0; i <= 80; i++) { const u = i / 80, q = u * TAU * 2.7, d = r * Math.pow(u, 1.25); S.push(Math.cos(q) * d, Math.sin(q) * d); } for (const [n, r0, r1] of [[30, 0.6, 0.97], [22, 0.3, 0.52]]) for (let i = 0; i < n; i++) { const q = i / n * TAU; L.push([Math.cos(q) * r * r0, Math.sin(q) * r * r0, Math.cos(q + 0.1) * r * (r0 + r1) / 2, Math.sin(q + 0.1) * r * (r0 + r1) / 2, Math.cos(q + 0.06) * r * r1, Math.sin(q + 0.06) * r * r1]); } Quill.lines(c, L, clamp(r * 0.05, 0.8, 1.6), a_(ink, 0.7), { smooth: true, wob: 0.1 }); Quill.line(c, S, clamp(r * 0.09, 1.2, 2.4), ink, { a: 0.4, b: 0.02, wob: 0.1 }); Quill.ink(c, P, 1.8, ink, { seed: 4 }); });
  }
  const scallop = (c, x, y, r, a) => turn(c, x, y, a, () => { bedded(c, [[0, 2, r * 1.5, r * 1.3]], '#16232c'); const col = '#d9d2bf', P = Quill.path(g => { g.moveTo(-r * 0.25, r * 0.7); for (let i = 0; i <= 8; i++) { const q = Math.PI + 0.25 + i / 8 * (Math.PI - 0.5); g.quadraticCurveTo(Math.cos(q - 0.16) * r * 1.04, Math.sin(q - 0.16) * r * 1.04, Math.cos(q) * r, Math.sin(q) * r); } g.lineTo(r * 0.25, r * 0.7); g.closePath(); }), L = []; for (let i = 0; i <= 8; i++) { const q = Math.PI + 0.25 + i / 8 * (Math.PI - 0.5); L.push([0, r * 0.6, Math.cos(q) * r * 0.96, Math.sin(q) * r * 0.96]); } Quill.fill(c, P, col); Quill.lines(c, L, 1.1, a_(ink_(col), 0.7), { wob: 0.1 }); Quill.shade(c, P, ink_(col), { gap: 2.4, a: 0.45 }); Quill.ink(c, P, 1.5, ink_(col), {}); });
  // a hollow in the ground: dark inside, hatched under its roof, fn() paints what lives in it
  function pocket(c, x, y, w, h, col, fn, seed = 1) {
    const P = oval(x, y, w, h, 13, B.rng(seed + 3), 0.07), ink = ink_(col), g = Quill.cut(c, P); const q = g.createLinearGradient(0, y - h, 0, y + h); q.addColorStop(0, mix(col, '#0c0c12', 0.6)); q.addColorStop(1, col); g.fillStyle = q; g.fillRect(x - w * 1.2, y - h * 1.2, w * 2.4, h * 2.4); Quill.hatch(g, [x - w * 1.1, y - h * 1.1, w * 2.2, h * 1.5], { ang: 1.1, gap: 3.4, len: 13, w: 0.9, col: '#0c0c12', a: 0.55, dens: (X, Y) => clamp((y + h * 0.1 - Y) / h, 0, 0.9), seed }); fn(g); Quill.glue(g); Quill.ink(c, P, 2.1, ink, { seed: seed + 2, wob: 0.4 }); const F = []; for (let i = 0; i < 40; i++) { const a = i / 40 * TAU + seed, l = 5 + i * 7 % 9; F.push([x + Math.cos(a) * w * 1.04, y + Math.sin(a) * h * 1.05, Math.cos(a) * l - 2, Math.sin(a) * l + 2, 0.7]); } flicks(c, F, a_(ink, 0.45));
  }
  // a hollow stone cut in half, its crystals pointing inwards
  const geode = (c, x, y, r, col, seed) => {
    const R = B.rng(seed), rock = '#7d6f66', P = oval(x, y, r * 1.18, r * 1.04, 14, R, 0.05), H = oval(x, y, r * 0.88, r * 0.76, 14, R, 0.06); bedded(c, [[x, y + 3, r * 1.6, r * 1.45]], '#1a1416'); DPEN.skin(c, P, rock, { seed, scale: 0, cool: '#2a2224', warm: '#f0dfc0', w: 1.7 }); Quill.fill(c, H, mix(col, '#141420', 0.62)); Quill.ink(c, oval(x, y, r * 0.97, r * 0.85, 14, B.rng(seed + 2), 0.05), 1.1, a_('#f6ead0', 0.8), { wob: 0.4 }); Quill.ink(c, H, 1.4, '#231a1c', { wob: 0.3 });
    for (let i = 0; i < 17; i++) { const a = i / 17 * TAU + R(-0.1, 0.1); A.crystal(c, x + Math.cos(a) * r * 0.86, y + Math.sin(a) * r * 0.74, r * R(0.34, 0.6), a - Math.PI / 2, mix(col, '#fff6e0', R(0, 0.35)), seed + i * 3, { w: 0.44 }); }
  };
  // a crack with fire behind it (or anything that shines through)
  const fissure = (c, R, x, y, a, len, w, col) => { const q = [x, y], kids = []; for (let i = 0, n = Math.ceil(len / 15); i < n; i++) { a += R(-0.5, 0.5); x += Math.cos(a) * 15; y += Math.sin(a) * 15; q.push(x, y); if (w > 2 && R() < 0.24) kids.push([x, y, a + R.pick([-0.9, 0.9]), len * (1 - i / n) * 0.5]); } for (const [lw, cl, wob] of [[w * 6, a_(col, 0.12), 0], [w * 3, a_(col, 0.2), 0], [w + 2.4, '#2a100c', 0.5], [w, col, 0.4], [w * 0.4, '#ffe9a6', 0.2]]) Quill.line(c, q, lw, cl, { a: 0.2, b: 0.8, wob, seed: 5 }); for (const z of kids) fissure(c, R, ...z, w * 0.55, col); };
  const wood = (c, L) => { for (const [x0, y0, x1, y1, t, col, s] of L) { bedded(c, [[(x0 + x1) / 2, (y0 + y1) / 2 + 3, Math.hypot(x1 - x0, y1 - y0) * 0.6, t * 1.7, Math.atan2(y1 - y0, x1 - x0)]], '#1e1412'); QB.beam(c, x0, y0, x1, y1, t, col, s); } };
  const roots = (c, k, y0) => { if (y0 > 420) return; const col = ['#8a6644', '#a98c62', '#6f7f66', '#5f665f', '#6a4636'][k], R = B.rng(k + 60), go = (x, y, a, len, w) => { const q = [x, y]; for (let i = 0, n = Math.ceil(len / 11); i < n; i++) { a += R(-0.42, 0.42) + (1.57 - a) * 0.14; x += Math.cos(a) * 11; y += Math.sin(a) * 11; q.push(x, y); if (w > 1.5 && R() < 0.24) go(x, y, a + R.pick([-0.8, 0.8]), len * (1 - i / n) * 0.6, w * 0.55); } Quill.line(c, q, w + 1.8, ink_(col), { smooth: true, a: 0, b: 0.95, wob: 0.2 }); Quill.line(c, q, w, col, { smooth: true, a: 0, b: 0.95, wob: 0.2 }); }; for (let i = 0; i < (k < 2 ? 24 : 15); i++) go(R(10, LW - 10), TOP - 8, 1.57 + R(-0.5, 0.5), R(30, k < 2 ? 200 : 130), R(1.6, 5.4)); };
  // [from y, to y, paint]
  const caps = (x, y, w, pal) => g => { for (const [d, s, kind] of [[-0.54, 0.5, 1], [0.5, 0.58, 0], [0.05, 0.78, 0], [-0.24, 0.34, 1]]) A.shroom(g, x + d * w, y + w * 0.6, w * s, { cap: pal, kind }, Math.round(x + d * 9)); };
  const BURIED = [
    (put, c) => { // an old mine that fell in
      put(330, 520, () => turn(c, 262, 476, -0.32, () => { bedded(c, [[0, -34, 110, 74]], '#1e1412'); A.cart(c, 0, 0, 104, { load: [G_.gold, G_.ice, G_.amber] }); })); put(350, 470, () => { wood(c, [[498, 352, 566, 372, 11, '#8a6a4a', 4]]); A.lantern(c, 520, 366, 44, false); }); put(540, 740, () => { bedded(c, [[622, 636, 108, 104]], '#1e1412'); A.wheel(c, 622, 636, 72, 0.2); }); put(600, 700, () => turn(c, 150, 650, 0.9, () => { bedded(c, [[0, 0, 52, 30]], '#1e1412'); A.pick(c, 0, 0, 70); }));
      put(800, 960, () => wood(c, [[52, 842, 236, 926, 15, '#86664a', 3], [92, 958, 128, 800, 14, '#74553f', 6]])); put(860, 990, () => turn(c, 446, 962, 0.5, () => { bedded(c, [[0, -30, 48, 48]], '#1e1412'); QB.barrel(c, 0, 0, 58, {}); })); put(740, 880, () => wood(c, [[690, 760, 700, 868, 14, '#7a5a42', 5], [676, 756, 842, 786, 15, '#8d6d4e', 8], [812, 870, 826, 786, 13, '#74553f', 9]]));
      for (const [x, y, r, col, s] of [[118, 1064, 38, G_.amber, 5], [764, 446, 30, G_.gold, 8], [636, 1124, 44, G_.amber, 11], [262, 1236, 34, G_.gold, 14]]) put(y - 70, y + 70, () => geode(c, x, y, r, col, s)); },
    (put, c) => { // giants' bones
      put(440, 720, () => turn(c, 420, 560, 0, () => giant(c, '#4a3426'))); put(950, 1250, () => turn(c, 560, 1090, 0, () => giant(c, '#3a2820'), -0.84)); for (const [x, y, r, a] of [[110, 330, 26, 0.4], [770, 300, 34, 2], [812, 770, 25, 1], [92, 830, 38, 3], [252, 968, 21, 5], [706, 1262, 30, 4], [160, 1240, 25, 1.4], [480, 270, 19, 0.2]]) put(y - 60, y + 60, () => ammonite(c, x, y, r, a));
      for (const [x0, y0, x1, y1, w] of [[300, 322, 366, 296, 9], [620, 834, 680, 862, 8], [78, 1062, 142, 1044, 9]]) put(y0 - 40, y0 + 60, () => bone(c, x0, y0, x1, y1, w));
      // three toes went over this mud when it was wet
      put(380, 470, () => { const col = '#6d5138'; for (let i = 0; i < 8; i++) turn(c, 540 + i * 38, 412 + (i & 1) * 20, 1.6 + (i & 1 ? 0.2 : -0.2), () => { for (const d of [-0.55, 0, 0.55]) turn(c, 0, 0, d, () => { const P = Quill.path(g => g.ellipse(0, -9, 3, 8, 0, 0, TAU)); Quill.fill(c, P, a_(col, 0.7)); Quill.ink(c, P, 1, '#3f2c20'); }); }); }); },
    (put, c) => { // the floor of an old sea
      put(560, 720, () => turn(c, 470, 640, 0.08, () => swimmer(c, '#122430'), 0.96)); put(1130, 1290, () => turn(c, 380, 1210, -0.1, () => swimmer(c, '#0e1c26'), -0.86)); for (const [x, y, r, a] of [[620, 330, 21, 1], [92, 940, 28, 2.2], [806, 1150, 24, 0.6], [150, 420, 17, 4], [742, 742, 19, 3]]) put(y - 60, y + 60, () => ammonite(c, x, y, r, a, '#d6cfc0')); for (const [x, y, r, a] of [[300, 306, 15, 0.4], [770, 470, 18, -0.6], [220, 800, 16, 2.4], [560, 900, 20, 0.1], [90, 1230, 18, 1], [660, 1300, 16, -0.4], [430, 440, 13, 1.8]]) put(y - 40, y + 40, () => scallop(c, x, y, r, a));
      for (const [x, y, w, s] of [[600, 500, 48, 3], [214, 1080, 56, 5], [700, 1000, 42, 8]]) put(y - 60, y + 60, () => pocket(c, x, y, w, w * 0.52, '#2c4a58', g => { QB.fern(g, x - w * 0.62, y + w * 0.3, w * 0.62, { leaf: '#5f9366' }, s); A.lake(g, x - w * 1.1, x + w * 1.1, y + w * 0.12, y + w * 0.7, { top: '#cfe6e2', mid: '#5f95a2', low: '#1d3c4c' }, s); }, s)); },
    (put, c) => { // hollows with something alive in them
      for (const [x, y, w, cap, s] of HOLES) put(y - w, y + w, () => pocket(c, x, y, w, w * 0.64, '#33474c', caps(x, y, w, cap), s)); for (const [x, y, r, col, s] of [[660, 382, 34, G_.teal, 4], [186, 716, 40, G_.blue, 7], [566, 972, 36, G_.green, 12], [276, 1232, 38, G_.teal, 15]]) put(y - 70, y + 70, () => geode(c, x, y, r, col, s)); },
    (put, c, y0, y1) => { // fire is not far
      const R = B.rng(77); for (let i = 0; i < 15; i++) { const x = R(40, LW - 40), y = R(220, Y1 - 40), a = R(0, 6), l = R(120, 320), w = R(2, 4.2), s = B.rng(i + 5); if (y + l > y0 && y - l < y1) fissure(c, s, x, y, a, l, w, '#e8762c'); }
      for (const [x, y, n] of [[250, 620, 9], [640, 880, 11], [330, 1200, 10], [700, 420, 8]]) put(y - 90, y + 90, () => { // basalt, cooled in pillars
        bedded(c, [[x, y, n * 12, 84]], '#160c10'); for (let i = 0; i < n; i++) { const u = i / (n - 1) * 2 - 1, h = 34 + 70 * Math.sqrt(1.04 - u * u) + (i * 37 % 23), X = x + (i - n / 2) * 17, low = y + 52 + (i * 5 % 7), t = low - h, P = DPEN.shape([[X, t + 4, 1], [X + 8, t - 2, 1], [X + 17, t + 3, 1], [X + 17, low, 1], [X + 9, low + 5, 1], [X, low, 1]]);
          Quill.fill(c, P, ['#5d484a', '#4c3a3f', '#6a5352'][i % 3]); c.fillStyle = 'rgba(255,207,152,0.16)'; c.fillRect(X + 11, t + 4, 5, h - 4); const L = [[X + 1, t + 5, X + 8, t + 9, X + 16, t + 4], [X + 8.5, t + 9, X + 9, low + 4]], F = []; for (let j = 0, m = Math.floor(h / 26); j < m; j++) { const Y = t + 24 + j * 25 + (i * 11 % 9); L.push([X + 1, Y, X + 8.6, Y + 4, X + 16.5, Y - 0.5]); } Quill.lines(c, L, 0.9, a_('#170e12', 0.7), { wob: 0.2 }); for (let j = 0; j < h / 9; j++) F.push([X + 7, t + 14 + j * 9, -5, 4, 0.6]); flicks(c, F, a_('#170e12', 0.5)); Quill.ink(c, P, 1.4, '#170e12', { seed: i, wob: 0.2 }); } });
      for (const [x, y, r, col, s] of [[150, 470, 36, G_.amber, 6], [724, 690, 42, G_.gold, 9], [520, 1080, 30, G_.rose, 13]]) put(y - 70, y + 70, () => geode(c, x, y, r, col, s)); },
  ];
  const HOLES = [[230, 372, 50, A.CAPS[0], 2], [742, 636, 56, A.CAPS[4], 5], [424, 716, 46, A.CAPS[1], 9], [122, 1002, 52, A.CAPS[2], 12], [744, 1160, 58, A.CAPS[0], 16]];

  function paintEarth(c, k, y0, y1) {
    const P = PLACES[k], L = strata(k); c.fillStyle = P.beds[4]; c.fillRect(X0, y0, X1 - X0, y1 - y0); for (const b of L) if (b.y + b.h + 110 > y0 && b.y - 60 < y1) bed(c, k, b, L[b.i + 1], y0, y1);
    { const q = []; for (let y = TOP + 40; y < Y1; y += 24) q.push(L.fault(y) + Quill.n1(k + 5, y * 0.03) * 5, y); Quill.line(c, q, 2, a_(P.deep, 0.85), { wob: 0.6, seed: 3 }); Quill.line(c, q.map((v, i) => (i & 1 ? v : v + 2.2)), 1.1, a_(P.rim, 0.4), { wob: 0.6, seed: 3 }); }
    BURIED[k]((a, b, fn) => { if (b > y0 && a < y1) fn(); }, c, y0, y1); roots(c, k, y0);
    // it gets darker with depth, and towards both sides
    const g = c.createLinearGradient(0, TOP, 0, LH); g.addColorStop(0, a_(P.deep, 0)); g.addColorStop(1, a_(P.deep, 0.3)); c.fillStyle = g; c.fillRect(X0, y0, X1 - X0, y1 - y0); for (const [a, b] of [[X0, 80], [X1, LW - 80]]) { const q = c.createLinearGradient(a, 0, b, 0); q.addColorStop(0, a_(P.deep, 0.5)); q.addColorStop(1, a_(P.deep, 0)); c.fillStyle = q; c.fillRect(Math.min(a, b), y0, Math.abs(b - a), y1 - y0); }
  }

  /* ---------- the pictures of a place ---------- */
  const poly = (R, w, h, n = 8) => { const a0 = R(0, 1), p = []; for (let i = 0; i < n; i++) { const a = a0 + i / n * TAU, z = 1 / Math.max(Math.abs(Math.cos(a)), Math.abs(Math.sin(a))); p.push([Math.cos(a) * w * Math.min(z, 1.24) * R(0.9, 1.05), Math.sin(a) * h * Math.min(z, 1.24) * R(0.9, 1.05)]); } return p; };
  const BANDS = 5, BH = 272, B0 = TOP - 34, SHAPES = [[3, 2], [2, 2], [3, 1], [2, 1], [1, 2], [1, 1]], BOX = [-22, -22, 22, 22];
  const boulder = (q, k) => { const col = ['#94836f', '#a1978a', '#7f8f93', '#6f7680', '#7a6664'][k], R = B.rng(k + 4), P = oval(0, 0, 17, 17, 11, R, 0.05); DPEN.skin(q, P, col, { seed: k + 5, scale: 0, cool: '#241c20', warm: '#fff0d0', w: 1.7, round: 1, over: (g, H, ink) => Quill.lines(g, [[-12, -5, -4, -2, 1, 4, -1, 11], [-4, -2, 4, -8, 11, -7], [5, 6, 10, 2]], 1, a_(ink, 0.75), { wob: 0.3, a: 0.2, b: 0.6 }) }); };
  const crate = (q, lit) => { // four sticks of dynamite look out of it
    for (let i = 0; i < 4; i++) { const x = -9.5 + i * 6.3, y = -20 + (i & 1) * 2, P = Quill.path(g => g.roundRect(x - 3, y, 6, 20, 1.6)); Quill.fill(q, P, lit ? '#e8604a' : '#b8432f'); q.fillStyle = 'rgba(255,240,214,0.5)'; q.fillRect(x + 0.6, y + 1, 1.4, 16); Quill.ink(q, P, 1.1, '#3a120e', { seed: i }); } Quill.lines(q, [[-3, -20, -4, -26, 2, -27, 6, -30]], 1.6, '#3a2a1c', { smooth: true, a: 0, b: 0 }); QB.crate(q, 0, 17, 31, { wood: lit ? '#d9945a' : '#a8683f' });
    const S = Quill.path(g => { for (let i = 0; i < 16; i++) { const a = i / 16 * TAU, z = i & 1 ? 4.4 : 8.6; if (i) g.lineTo(Math.cos(a) * z, 2 + Math.sin(a) * z); else g.moveTo(z, 2); } g.closePath(); }); Quill.fill(q, S, '#f2e2bc'); Quill.ink(q, S, 1.1, '#4a1a12'); q.fillStyle = '#b8432f'; circleOn(q, 0, 2, 3); q.fill();
  };
  const dent = (q, w, h, col, seed) => { const P = oval(0, 0, w, h, 11, B.rng(seed), 0.09); Quill.fill(q, P, col); Quill.hatch(q, [-w * 0.8, -h * 0.8, w * 1.5, h * 0.9], { ang: 1.1, gap: 2.8, len: 8, w: 0.8, col: '#0c0a10', a: 0.5, seed }); return P; };
  // name: [box, paint(q, place, v), variants]
  const KIND = {
    pack: [[-32, -30, 32, 30], (q, k, v) => { const R = B.rng(v * 7 + 1), P = PLACES[k], b = mix(P.beds[3], P.deep, 0.24); for (let i = 0; i < 34; i++) { const a = R(0, TAU), d = Math.sqrt(R()) * 20; q.fillStyle = a_(R() < 0.75 ? mix(b, P.deep, R(0, 0.4)) : mix(b, P.rim, 0.16), 0.34); q.beginPath(); q.ellipse(Math.cos(a) * d, Math.sin(a) * d * 0.94, R(5, 11), R(3, 7), R(-0.5, 0.5), 0, TAU); q.fill(); } const F = []; for (let i = 0; i < 26; i++) { const l = R(5, 11); F.push([R(-15, 17), R(-17, 13), -l * 0.5, l, 0.7]); } flicks(q, F, a_('#140c0e', 0.42)); for (let i = 0; i < 6; i++) peb(q, R, R(-15, 15), R(-14, 14), R(3.2, 6.4), mix(P.stone.mid, b, R(0.1, 0.5)), P.deep); }, 6],
    crum: [[-28, -26, 28, 26], (q, k, v) => { const R = B.rng(v + 9), P = PLACES[k], b = mix(P.beds[0], P.rim, 0.42), ink = ink_(b); for (let i = 0; i < 24; i++) { q.fillStyle = a_(i & 1 ? b : mix(b, '#fff6e0', 0.3), 0.36); q.beginPath(); q.ellipse(R(-15, 15), R(-9, 9), R(6, 11), R(3, 7), R(-0.3, 0.3), 0, TAU); q.fill(); } for (let i = 0; i < 20; i++) peb(q, R, R(-16, 16), R(-13, 13), R(2, 4.8), mix(b, P.stone.lit, R(0, 0.6)), P.deep); const L = []; for (let i = 0; i < 2; i++) { let x = -18, y = R(-9, 9); const z = [x, y]; while (x < 18) z.push(x += R(4, 8), y += R(-4, 4)); L.push(z); } Quill.lines(q, L, 1.3, a_(ink, 0.85), { wob: 0.3, a: 0.1, b: 0.1 }); }, 4],
    gas: [[-30, -30, 30, 30], (q, k, v) => { const R = B.rng(v + 2), P = dent(q, 18, 15, '#2b3a22', v + 4), L = []; for (let i = 0; i < 9; i++) { const x = R(-10, 10), y = R(-6, 8), s = R(2.6, 5.6), O = oval(x, y, s, s, 9, R, 0.04); Quill.fill(q, O, mix('#9fbf52', '#d8dc8c', R(0, 0.6))); q.fillStyle = 'rgba(255,255,236,0.7)'; circleOn(q, x + s * 0.3, y - s * 0.35, s * 0.24); q.fill(); Quill.ink(q, O, 0.9, '#2f3c1a'); } for (let i = 0; i < 3; i++) { const x = -9 + i * 9; L.push([x, -8, x + 3, -12, x - 2, -15, x + 2, -19]); } Quill.lines(q, L, 1.3, a_('#c6d67a', 0.8), { smooth: true, a: 0.2, b: 0.8 }); Quill.ink(q, P, 1.8, '#1c2414', { wob: 0.3 }); }, 3],
    wat: [[-30, -30, 30, 30], (q, k, v) => { const P = dent(q, 19, 15, '#1c3240', v + 6), g = Quill.cut(q, P); g.fillStyle = '#4f92a8'; g.fillRect(-22, -4, 44, 24); g.fillStyle = a_('#143040', 0.45); g.fillRect(-22, 6, 44, 14); g.fillStyle = '#dff0ea'; g.fillRect(-22, -5, 44, 2.2); Quill.lines(g, [[-13, 1, -5, 0.4], [2, 3, 12, 2.4], [-9, 7, -1, 6.6], [4, 9, 9, 8.8]], 1.3, 'rgba(236,250,246,0.7)', { a: 0.4, b: 0.4, wob: 0.1 }); Quill.glue(g); Quill.ink(q, P, 1.8, '#10202a', { wob: 0.3 }); const D = []; for (const [x, y] of [[-18, 9], [17, 11], [3, 17]]) D.push([x, y, x + 0.6, y + 7]); Quill.lines(q, D, 2, '#6aa9bc', { a: 0.6, b: 0.1, wob: 0 }); }, 3],
    boul: [[-28, -28, 28, 28], (q, k) => { const P = PLACES[k]; bedded(q, [[-1, 2, 27, 27]], P.deep); Quill.ink(q, oval(-0.5, 0.5, 19.4, 19.4, 12, B.rng(k + 2), 0.05), 1.3, a_(P.deep, 0.8), { wob: 0.4 }); boulder(q, k); }, 1],
    pil: [[-46, -52, 46, 78], (q, k) => { const H = oval(0, 17, 27, 41, 13, B.rng(8), 0.07); Quill.fill(q, H, a_('#141b24', 0.82)); Quill.hatch(q, [-24, -22, 48, 34], { ang: 1.1, gap: 3.2, len: 12, w: 0.9, col: '#06090d', a: 0.6, seed: 3 }); Quill.ink(q, H, 1.8, '#11161d', { wob: 0.4 }); q.save(); q.translate(0, -22); q.rotate(Math.PI); A.bunch(q, 2, 0, 26, G_.ice, 5, { n: 4, spread: 0.7, stone: 0 }); q.restore(); A.bunch(q, 0, 51, 66, G_.teal, 7, { n: 6, spread: 0.62, alt: G_.ice, stone: PLACES[k].stone.mid }); }, 1],
    vent: [[-28, -28, 28, 28], (q, k) => { const S = PLACES[k].stone; A.stone(q, poly(B.rng(7 + k), 19.5, 18), 15 + k, { pal: S }); for (const [w, h, col] of [[14, 5.6, '#e6dcc4'], [10.5, 4, '#a89c88'], [7.5, 2.8, '#12181d']]) { const P = Quill.path(g => g.ellipse(0, -14, w, h, 0, 0, TAU)); Quill.fill(q, P, col); Quill.ink(q, P, 1, '#2c2622', { wob: 0.2 }); } Quill.lines(q, [[-10, -11, -12, -3], [-4, -9.5, -5, 1], [6, -9.6, 7, -1], [11, -11, 13, -5]], 2, '#dccfb2', { a: 0.1, b: 0.8, wob: 0.2 }); }, 1],
    plate: [[-28, -28, 28, 28], (q, k) => { A.stone(q, poly(B.rng(12 + k), 19.5, 18), 18 + k, { pal: PLACES[k].stone }); const P = Quill.path(g => g.roundRect(-18.5, -22, 37, 10, 2.5)); Quill.fill(q, P, '#c8983f'); q.fillStyle = 'rgba(255,244,206,0.7)'; q.fillRect(-17, -21, 34, 2.4); Quill.shade(q, P, '#4a2f12', { gap: 2.2, a: 0.5 }); Quill.ink(q, P, 1.5, '#3a240e', { wob: 0.15 }); A.rune(q, 0, -16.4, 4, 1, '#4a2f12', 0.3); for (const s of [-1, 1]) A.bolt(q, s * 14, -16.6, 1.6); }, 1],
    door: [[-24, -24, 24, 24], (q, k, v) => { A.stone(q, [[-18, -17.5], [18, -17.5], [18, 17.5], [-18, 17.5]], 71 + v, { pal: A.STONE, round: 0.08 }); const P = Quill.path(g => g.rect(-17, -17, 34, 34)); q.save(); P.on(q); q.clip(); q.translate(v ? -17 : 17, 0); A.rune(q, 0, 0, 12, 1, '#2f6d63', 0.2); q.restore(); }, 2],
    tnt: [[-28, -34, 28, 26], q => { bedded(q, [[0, 3, 28, 26]], '#17100e'); crate(q); }, 1],
  };
  const sharp = () => Math.min(Pictures.room > 1 ? 3.34 : 2, Math.max(1, canvas.width / W)), get = (key, box, paint, q) => Lens._get('ge' + key, box, pen(paint), (q || sharp()) / (canvas.width / W)).cv;
  const bandPic = (k, i) => { const y = B0 + i * BH; return get('E' + k + i, [X0, y, X1, y + BH + 3], c => paintEarth(c, k, y, y + BH + 3)); };
  const kindPic = (n, k, v) => { const D = KIND[n]; return get(n + k + v, D[0], q => D[1](q, k, v)); }, stonePic = (k, w, h, v) => get('S' + k + w + h + v, [-w * 17 - 7, -h * 17 - 7, w * 17 + 7, h * 17 + 8], q => A.stone(q, poly(B.rng(v * 5 + k + w * 3 + h * 7), w * 17 + 1.5, h * 17 + 1, 7 + w * 2), v * 3 + 11 + k + w * 9, { pal: PLACES[k].stone, moss: v % 3 === 1 ? 0 : PLACES[k].moss }));
  // the marks of picks on the wall behind
  const marks = () => get('marks', [0, 0, 320, 320], c => { const R = B.rng(5), D = [], L = []; for (let i = 0; i < 300; i++) { const x = R(0, 320), y = R(0, 320), a = R(0.4, 1.3), l = R(7, 19), w = R(0.8, 1.7); for (const [ox, oy] of [[0, 0], [-320, 0], [0, -320]]) { D.push([x + ox, y + oy, -Math.cos(a) * l, Math.sin(a) * l, w]); L.push([x + ox + 2.2, y + oy + 1.6, -Math.cos(a) * l, Math.sin(a) * l, w * 0.6]); } } flicks(c, D, 'rgba(8,5,8,0.5)'); flicks(c, L, 'rgba(255,236,206,0.16)'); });
  function need(k) {
    const slow = !Painters.on && !G.manual && !Quill.scouting, t0 = performance.now(); let ok = true;
    const ask = fn => { if (slow && !ok) return; if (fn() === Pictures.blank) ok = false; else if (slow && performance.now() - t0 > 24) ok = false; }; // (nobody paints in the background: a few pictures a frame, behind the round's card)
    for (let i = 0; i < BANDS; i++) ask(() => bandPic(k, i)); for (const [w, h] of SHAPES) for (let v = 0; v < 4; v++) ask(() => stonePic(k, w, h, v)); for (const n in KIND) if ((n !== 'tnt' || k === 1) && (n !== 'plate' && n !== 'door' || k === 4)) for (let v = 0; v < KIND[n][2]; v++) ask(() => kindPic(n, k, v)); ask(marks); return ok;
  }

  /* ---------- the cut-away: a round's rocks and tunnels in the painting ---------- */
  const cv = (w, h) => { const q = document.createElement('canvas'); q.width = Math.ceil(w); q.height = Math.ceil(h); return q; };
  let keep = null; KEPT.push(() => { keep = null; });
  const nz = (x, y) => Math.sin(x * 0.13 + y * 0.071) * 0.5 + Math.sin(x * 0.047 - y * 0.17 + 1.3) * 0.3 + Math.sin(x * 0.31 + y * 0.27) * 0.2, off = (x, y, k) => (nz(x, y) + 1) * k, RO = 12;
  // the open cells as one soft shape (o.open) and the line where it meets the earth (o.wall, o.floor)
  function shapes(st, r0, r1, c0, c1) {
    const open = new Path2D(), wall = new Path2D(), floor = new Path2D(), is = (r, c) => (c < 0 || c >= NC ? r < 0 : cellAt(st, r, c) === 0);
    for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) {
      const x0 = c * C_, y0 = r * C_, x1 = x0 + C_, y1 = y0 + C_;
      if (!is(r, c)) { // an outer corner of the earth: rounded off
        for (const [dx, dy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) if (is(r, c + dx) && is(r + dy, c) && is(r + dy, c + dx)) { const X = dx < 0 ? x0 : x1, Y = dy < 0 ? y0 : y1, k = 11; open.moveTo(X, Y); open.lineTo(X - dx * k, Y); open.quadraticCurveTo(X - dx * k * 0.2, Y - dy * k * 0.2, X, Y - dy * k); open.closePath(); wall.moveTo(X - dx * k, Y); wall.quadraticCurveTo(X - dx * k * 0.2, Y - dy * k * 0.2, X, Y - dy * k); }
        continue;
      }
      const U = !is(r - 1, c), D = !is(r + 1, c), L = !is(r, c - 1), Q = !is(r, c + 1), n = 5;
      const top = x => (U ? y0 - off(x, y0, 2.6) : y0 - 0.7), bot = x => (D ? y1 + off(x, y1, 1) : y1 + 0.7), lef = y => (L ? x0 - off(x0, y, 2.6) : x0 - 0.7), rig = y => (Q ? x1 + off(x1, y, 2.6) : x1 + 0.7), pts = [];
      const side = (a, b, f, hor, wl, cut0, cut1) => { const s = a < b ? 1 : -1, A0 = a + s * (cut0 ? RO : 0), B0_ = b - s * (cut1 ? RO : 0), seg = []; for (let i = 0; i <= n; i++) { const u = A0 + (B0_ - A0) * i / n; seg.push(hor ? [u, f(u)] : [f(u), u]); } pts.push(...seg); if (wl) for (const t of hor && s < 0 ? [wall, floor] : [wall]) seg.forEach((p, i) => (i ? t.lineTo(p[0], p[1]) : t.moveTo(p[0], p[1]))); };
      const corner = (on, x, y) => { if (on) pts.push(['q', x, y]); };
      side(x0, x1, top, true, U, U && L, U && Q); corner(U && Q, x1, y0); side(y0, y1, rig, false, Q, U && Q, D && Q); corner(D && Q, x1, y1); side(x1, x0, bot, true, D, D && Q, D && L); corner(D && L, x0, y1); side(y1, y0, lef, false, L, D && L, U && L); corner(U && L, x0, y0);
      open.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i <= pts.length; i++) { const p = pts[i % pts.length]; if (p[0] === 'q') { const e = pts[(i + 1) % pts.length], b = pts[i - 1]; open.quadraticCurveTo(p[1], p[2], e[0], e[1]); wall.moveTo(b[0], b[1]); wall.quadraticCurveTo(p[1], p[2], e[0], e[1]); } else open.lineTo(p[0], p[1]); } open.closePath();
    }
    return { open, wall, floor };
  }
  // the rock of a round as stones of all sizes: 1 to 3 cells wide, 1 or 2 high, fitted together (outside the chamber too)
  function lay(st) {
    const RK = M().kinds.ROCK, used = new Set(), out = [], rock = (r, c) => (r < 0 ? c <= 0 || c >= NC - 1 : r >= NR || c < 0 || c >= NC || st.g[r][c] === RK), free = (r, c) => !used.has(r * 99 + c) && rock(r, c);
    for (let r = -1; r <= NR + 1; r++) for (let c = -2; c <= NC + 1; c++) { if (!free(r, c)) continue; const h = hash(r * 13 + 5, c * 11 + 9), tries = SHAPES.slice(h % 5); let t = [1, 1];
      for (const [w, q] of tries) { let ok = true; for (let y = 0; y < q && ok; y++) for (let x = 0; x < w && ok; x++) if (!free(r + y, c + x) || c + x > NC + 1 || r + y > NR + 1) ok = false; if (ok) { t = [w, q]; break; } }
      for (let y = 0; y < t[1]; y++) for (let x = 0; x < t[0]; x++) used.add((r + y) * 99 + c + x); out.push({ r, c, w: t[0], h: t[1], v: h % 4 }); }
    return out;
  }
  const put = (c, pic, box, x, y) => c.drawImage(pic, x + box[0], y + box[1], box[2] - box[0], box[3] - box[1]);
  // a vein: a seam of pale quartz from gem to gem with ore in it, and thin ones that branch off
  function vein(c, k, v) {
    const [body, ore] = PLACES[k].vein, R = B.rng(v.cells[0][0] * 9 + v.cells[0][1]), P = v.cells.map(([r, cc]) => [cx(cc), cy(r)]); if (P.length < 2) return; const ink = ink_(mix(body, PLACES[k].deep, 0.3)), up = [], lo = [], a = [P[0], ...P, P[P.length - 1]]; a[0] = [P[0][0] * 2 - P[1][0], P[0][1] - 6]; a[a.length - 1] = [P[P.length - 1][0] * 2 - P[P.length - 2][0], P[P.length - 1][1] + 8];
    for (let i = 0; i + 1 < a.length; i++) for (let j = 0; j < 5; j++) { const u = j / 5, x = a[i][0] + (a[i + 1][0] - a[i][0]) * u, y = a[i][1] + (a[i + 1][1] - a[i][1]) * u, e = Math.sin((i + u) / (a.length - 1) * Math.PI), w = 1 + e * R(5, 10); up.push([x + R(-1, 1), y - w]); lo.push([x + R(-1, 1), y + w * R(0.7, 1)]); }
    const S = Quill.path(g => { up.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); for (let i = lo.length - 1; i >= 0; i--) g.lineTo(lo[i][0], lo[i][1]); g.closePath(); }), T = []; for (let i = 0; i < 9; i++) { let [x, y] = R.pick(R() < 0.5 ? up : lo), q = [x, y], b = R(-0.6, 0.6) + (R() < 0.5 ? 0 : Math.PI); for (let j = 0; j < 4; j++) { b += R(-0.5, 0.5); q.push(x += Math.cos(b) * 8, y += Math.sin(b) * 8 + R(-3, 3)); } T.push(q); }
    Quill.lines(c, T, 3, ink, { a: 0, b: 0.9, wob: 0.3 }); Quill.lines(c, T, 1.5, body, { a: 0, b: 0.9, wob: 0.3 }); Quill.fill(c, S, body); for (let i = 0; i < 46; i++) { const j = R.int(1, up.length - 2), u = R(0.12, 0.88), x = up[j][0] + R(-4, 4), y = up[j][1] + (lo[j][1] - up[j][1]) * u, s = R(1.4, 4), F = Quill.path(g => { g.moveTo(x - s, y); g.lineTo(x - s * 0.2, y - s * 0.8); g.lineTo(x + s, y - s * 0.1); g.lineTo(x + s * 0.2, y + s * 0.7); g.closePath(); }); Quill.fill(c, F, i % 3 ? ore : mix(ore, '#fff4cc', 0.6)); if (s > 2) Quill.ink(c, F, 0.7, a_(ink, 0.8)); } Quill.ink(c, S, 1.5, ink, { seed: 4, wob: 0.5 });
  }
  // the pen: hatching into the earth along every wall, and the shadow on the wall behind. Each side of each cell has its own numbers,
  // so a stroke stays as it was when the cell next to it is cut again
  function strokes(c, st, k, a, b, d, e) {
    const P = PLACES[k], ins = [], dark = [], hi = [], is = (r, cc) => cc >= 0 && cc < NC && cellAt(st, r, cc) === 0;
    for (let r = Math.max(2, a); r <= b; r++) for (let cc = d; cc <= e; cc++) { if (!is(r, cc)) continue; const x0 = cc * C_, y0 = r * C_, R = i => B.rng(hash(r * 31 + i, cc * 17 + 3) % 99991);
      if (r > 2 && !is(r - 1, cc)) { const q = R(1); for (let i = 0; i < 9; i++) { const l = q(6, 17), x = x0 + q(0, C_); ins.push([x, y0 - 2, l * 0.45, -l, 0.85]); } for (let i = 0; i < 8; i++) { const l = q(6, 19), x = x0 + q(0, C_); dark.push([x, y0 - 1, -l * 0.5, l, 0.9]); } }
      if (!is(r, cc - 1)) { const q = R(2); for (let i = 0; i < 8; i++) { const l = q(5, 15), y = y0 + q(0, C_); ins.push([x0 - 2, y, -l, l * 0.4, 0.8]); } }
      if (!is(r, cc + 1)) { const q = R(3); for (let i = 0; i < 6; i++) { const l = q(5, 12), y = y0 + q(0, C_); ins.push([x0 + C_ + 2, y, l, -l * 0.4, 0.7]); } if (r > 2) for (let i = 0; i < 6; i++) { const l = q(6, 16), y = y0 + q(0, C_); dark.push([x0 + C_ + 1, y, -l, l * 0.6, 0.85]); } }
      if (!is(r + 1, cc)) { const q = R(4); for (let i = 0; i < 7; i++) { const l = q(4, 13), x = x0 + q(0, C_); ins.push([x, y0 + C_ + 5, -l * 0.5, l, 0.75]); } for (let i = 0; i < 3; i++) { const x = x0 + q(0, C_); hi.push([x, y0 + C_ + 3, q(5, 12), q(-0.6, 0.6), 0.8]); } }
    }
    flicks(c, ins, a_(P.deep, 0.62)); flicks(c, dark, a_('#0a070a', 0.5)); flicks(c, hi, a_(P.rim, 0.7));
  }
  function cut(st, S, r0, r1, c0, c1) {
    const k = st.k, P = PLACES[k], q = S.q, KD = M().kinds, X = c => Math.round((c - X0) * q), Y = r => Math.round((r - Y0) * q), px = c0 <= 0 ? 0 : X(c0 * C_), px1 = c1 >= NC - 1 ? S.front.width : X((c1 + 1) * C_), py = r0 <= 0 ? 0 : Y(r0 * C_), py1 = r1 >= NR - 1 ? S.front.height : Y((r1 + 1) * C_);
    const c = S.front.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.save(); c.beginPath(); c.rect(px, py, px1 - px, py1 - py); c.clip(); c.clearRect(px, py, px1 - px, py1 - py); for (let i = 0; i < BANDS; i++) { const pic = bandPic(k, i), y = Y(B0 + i * BH); if (y < py1 && y + pic.height > py) c.drawImage(pic, 0, y); }
    c.setTransform(q, 0, 0, q, -X0 * q, -Y0 * q); c.lineJoin = c.lineCap = 'round'; const a = Math.max(0, r0 - 2), b = Math.min(NR - 1, r1 + 2), d = Math.max(0, c0 - 2), e = Math.min(NC - 1, c1 + 2);
    for (const v of st.veins) if (v.cells.some(([r, cc]) => r >= a - 1 && r <= b + 1 && cc >= d - 1 && cc <= e + 1)) vein(c, k, v);
    // what is in the earth: loose things first, then stones and what stands out
    for (const pass of [0, 1]) for (let r = a; r <= b; r++) for (let cc = d; cc <= e; cc++) {
      const t = st.g[r][cc], h = hash(r * 7 + 3, cc * 5 + 1); if (t === KD.E || t === KD.SOFT || t === KD.ROCK) continue; const n = { [KD.PACK]: 'pack', [KD.CRUM]: 'crum', [KD.GAS]: 'gas', [KD.WAT]: 'wat', [KD.BOUL]: 'boul', [KD.PIL]: 'pil', [KD.VENT]: 'vent', [KD.PLATE]: 'plate', [KD.DOOR]: 'door', [KD.TNT]: 'tnt' }[t], soft = n === 'pack' || n === 'crum';
      if (soft === !!pass || (n === 'pil' && cellAt(st, r - 1, cc) === KD.PIL)) continue; put(c, kindPic(n, k, n === 'door' ? (cc < NC / 2 ? 0 : 1) : h % KIND[n][2]), KIND[n][0], cx(cc), cy(r));
    }
    for (const t of S.stones) if (t.r <= b + 1 && t.r + t.h > a - 1 && t.c <= e + (e >= NC - 1 ? 3 : 1) && t.c + t.w > d - (d <= 0 ? 3 : 1)) put(c, stonePic(k, t.w, t.h, t.v), [-t.w * 17 - 7, -t.h * 17 - 7, t.w * 17 + 7, t.h * 17 + 8], (t.c + t.w / 2) * C_, (t.r + t.h / 2) * C_);
    // the tunnels
    const s = shapes(st, a, b, d, e); c.globalCompositeOperation = 'destination-out'; c.fillStyle = '#000'; c.fill(s.open); c.globalCompositeOperation = 'source-atop'; c.strokeStyle = a_(P.deep, 0.28); c.lineWidth = 13; c.stroke(s.wall); c.strokeStyle = a_(P.rim, 0.5); c.lineWidth = 7.5; c.stroke(s.floor); c.globalCompositeOperation = 'source-over'; strokes(c, st, k, a, b, d, e); c.strokeStyle = a_(mix(P.deep, '#120c0c', 0.4), 0.95); c.lineWidth = 2.1; c.stroke(s.wall); c.save(); c.translate(-0.8, 1); c.strokeStyle = a_(P.deep, 0.5); c.lineWidth = 0.9; c.stroke(s.wall); c.restore();
    // crumbs on the floors, rootlets under the roofs, what grows on the surface
    for (let r = Math.max(2, a); r <= b; r++) for (let cc = d; cc <= e; cc++) {
      if (st.g[r][cc] !== KD.E) continue; const n = hash(r * 31 + 7, cc * 17 + 3), R = B.rng(n % 9999), x = cc * C_, y = (r + 1) * C_;
      if (r === 2) { if (cellAt(st, 3, cc) === KD.E) continue; const f = z => y + 1 + off(z, y, 1); QB.grass(c, x + 1, x + C_ - 1, z => f(z) + 1, k === 4 ? 4 : 9, P.grass, cc + 3); if (n % 4 === 0) { const X_ = x + 17; if (k === 2) QB.fern(c, X_, f(X_) + 2, 24, { leaf: '#5f9366' }, cc); else if (k === 0) QB.bloom(c, X_, f(X_) + 1, 15, R(-3, 3), ['#e8d9a8', '#d9a24e', '#dfe6dc'][n % 3], 0, cc + 2, 0.8); else if (k === 3) A.shroom(c, X_, f(X_) + 3, 22, { cap: A.CAPS[n % 3 ? 0 : 4], kind: cc % 2 }, cc); else peb(c, R, X_, f(X_) - 2, R(4, 7), P.stone.mid, P.deep); } continue; }
      if (cellAt(st, r + 1, cc) !== KD.E) { for (let i = n % 4; i > 0; i--) peb(c, R, x + R(4, 30), y - 0.5, R(1.6, 3.8), mix(P.beds[1], P.stone.mid, 0.6), P.deep); if (k === 3 && n % 6 === 0) A.shroom(c, x + R(9, 25), y + 2, 14, { cap: A.CAPS[0], kind: 1 }, n % 99); if (k === 2 && n % 7 === 0) QB.grass(c, x + 5, x + 28, () => y + 1, 7, P.grass, n % 99); }
      if (cellAt(st, r - 1, cc) !== KD.E && n % 3 === 0 && k !== 4) { const L = []; for (let i = 0; i < 3; i++) { const z = x + R(5, 29), l = R(5, 14); L.push([z, y - C_ - 3, z + R(-3, 3), y - C_ + l * 0.6, z + R(-4, 4), y - C_ + l]); } Quill.lines(c, L, 1.9, a_(P.deep, 0.9), { smooth: true, a: 0, b: 0.9 }); Quill.lines(c, L, 0.9, mix(P.beds[0], P.rim, 0.3), { smooth: true, a: 0, b: 0.9 }); }
    }
    c.restore();
    // the shadow the earth throws into its tunnels
    const g = S.shade.getContext('2d'), z = q / 3; g.setTransform(1, 0, 0, 1, 0, 0); g.save(); g.beginPath(); g.rect(Math.floor(px / 3), Math.floor(py / 3), Math.ceil((px1 - px) / 3), Math.ceil((py1 - py) / 3)); g.clip(); g.clearRect(0, 0, S.shade.width, S.shade.height); g.setTransform(z, 0, 0, z, -X0 * z, -Y0 * z); g.lineJoin = g.lineCap = 'round'; g.translate(-3, 6); for (const [lw, al] of [[36, 0.09], [27, 0.12], [18, 0.16], [9, 0.2]]) { g.strokeStyle = `rgba(8,4,8,${al})`; g.lineWidth = lw; g.stroke(s.wall); } g.restore();
  }
  // the wall behind: the same ground, out of the light
  function behind(S, k) {
    const c = S.back.getContext('2d'), z = S.back.width / S.front.width, P = PLACES[k], w = S.back.width, h = S.back.height, m = marks(), top = Math.round((TOP - 8 - Y0) * S.q * z), t = m.width * z; c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.clearRect(0, 0, w, h); for (let i = 0; i < BANDS; i++) { const p = bandPic(k, i); c.drawImage(p, 0, Math.round((B0 + i * BH - Y0) * S.q * z), Math.ceil(p.width * z), Math.ceil(p.height * z)); }
    c.fillStyle = a_(P.back, 0.6); c.fillRect(0, 0, w, h); for (let y = 0; y < h; y += t) for (let x = 0; x < w; x += t) c.drawImage(m, x, y, t, t); c.clearRect(0, 0, w, top);
  }
  function sheet(st) {
    const q = sharp(), k = st.k; if (!keep || keep.q !== q) { const w = Math.ceil((X1 - X0) * q), h = Math.ceil((Y1 - Y0) * q); keep = { q, front: cv(w, h), back: cv(w * 0.5, h * 0.5), shade: cv(w / 3, h / 3), id: null, todo: 0 }; }
    const S = keep, ok = need(k); if (S.id !== st.g) { if (!ok) return null; S.id = st.g; S.stones = lay(st); S.grid = st.g.map(r => r.slice()); behind(S, k); const c = S.front.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, S.front.width, S.front.height); S.todo = 0; if (S.was !== undefined && S.was !== k) Lens.forget('geE' + S.was); S.was = k; cut(st, S, 0, 13, 0, NC - 1); S.todo = 14; if (G.manual) while (S.todo < NR) more(st, S); return S; }
    if (!ok) return S; if (S.todo < NR) more(st, S);
    const ch = []; for (let r = 0; r < NR; r++) for (let c = 0; c < NC; c++) if (S.grid[r][c] !== st.g[r][c]) { ch.push([r, c]); S.grid[r][c] = st.g[r][c]; }
    // (changes close together, like a blast, in one go)
    while (ch.length) { let [r, c] = ch.pop(), a = r, b = r, d = c, e = c; for (let i = ch.length - 1; i >= 0; i--) { const [y, x] = ch[i]; if (Math.abs(y - r) < 7 && Math.abs(x - c) < 7) { a = Math.min(a, y); b = Math.max(b, y); d = Math.min(d, x); e = Math.max(e, x); ch.splice(i, 1); } } cut(st, S, Math.max(0, a - 1), Math.min(NR - 1, b + 1), Math.max(0, d - 1), Math.min(NC - 1, e + 1)); }
    return S;
  }
  // (the lower part of the chamber, a few rows a frame, while the round's card is up)
  const more = (st, S) => { cut(st, S, S.todo, Math.min(NR - 1, S.todo + 4), 0, NC - 1); S.todo += 5; };
  const draw = s => { const v = Lens.view(), x = Math.max(X0, v.x - 1), y = Math.max(Y0, v.y - 1), x1 = Math.min(X1, v.x + v.w + 1), y1 = Math.min(Y1, v.y + v.h + 1); if (y1 <= y) return; const k = s.width / (X1 - X0); Quill.raw(ctx).drawImage(s, (x - X0) * k, (y - Y0) * k, (x1 - x) * k, (y1 - y) * k, x, y, x1 - x, y1 - y); };

  K.gemEarth = { PLACES, HOLES, need, sheet, draw, paintEarth, boulder, crate, peb, pocket, poly, BOX, X0, X1, Y0, Y1, TOP, LW, LH, C: C_, NC, NR, painted: st => !!(keep && keep.id === st.g) };
})();
