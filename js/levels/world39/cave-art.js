/* Pip & Bo - World 39 Crystal Caverns: what the caves are made of, drawn by hand (Dec 2026). Loads after cave-kit.js, before the
   levels' pictures. Everything is on CAVE.art (A below). The painters take a canvas `c`, draw a finished thing from a seed and
   are meant to be kept in pictures (Lens.pic, a Crag's `grow`, a backdrop layer), never called every frame. The live ones say so.
   They hold the pen of js/quill.js and World 14's rock and dripstone (DPEN); colours are what they are (Quill.pure), light falls
   from the upper right, and nothing shines by itself but a lamp: a crystal is a stone that lets light in.
     A.crystal(c, x, y, h, ang, col, seed, o)   one big six-sided crystal from its base at x, y, leaning ang; o.w (width / h), o.dim 0..1
     A.bunch(c, x, y, s, col, seed, o)          a cluster on the stone it grew out of, s = the tallest; o.n, o.spread, o.lean, o.alt, o.stone
                                                (its colour, 0 = none)
     A.stalactite(c, x, y, len, w, pal, seed)   hanging from y (len < 0: standing up)
     A.floor(c, w, h, f, pal, seed)             cave rock below the line f;  A.roof(c, w, f, pal, seed) above it
     A.wall(c, w, h, pal, seed)                 a sheet of rock with torn sides, to stand between two caves
     A.column(c, x, y0, y1, w, pal, seed)       a dripstone pillar from floor to ceiling
     A.pillar(c, x, y0, y1, w, pal, seed, k)    a pillar somebody built, k: how clearly its signs still show
     A.post(c, x, y0, y1, w, pal, seed)         a pillar of the mountain itself, left standing by the miners
     A.fall(c, x, y0, y1, w, seed, { lite, mid })   water out of the roof, down to its spray
     A.shroom(c, x, y, s, pal, seed)            a giant mushroom; pal { cap, gill, stem, kind 0..2 }; returns { x, top, w, hem } of its cap
     A.trestle / A.lantern / A.cart / A.wheel / A.rails / A.sign / A.pick / A.chainOn / A.ropeOn   the old mine's timber and iron
     A.lake(c, x0, x1, y, y1, pal, seed)        still dark water from the line y down
     A.ROCK[place]                              a palette: { lit, mid, dark, rim } and `o`, how DPEN draws that rock
     A.front(name, camX, up, z)                 a backdrop's blurred things close to the glass, over the level
     A.scene(name, camX, up, z)                 a painted backdrop (below) for a level with its own camera: camX the picture's left
                                                edge in the level, up how far it has climbed, z its zoom
   Backdrops (js/backdrops/world39-drawn.js): 'c39mine' timber galleries, 'c39crystal' the Crystal Cavern, 'c39grove' the mushroom wood, 'c39deep' the ember rooms
     at the bottom, 'c39hall' the golem's hall with its lake.
   Live:
     A.glow(x, y, r, col, a)   a soft light (only for small things; lamps are Lumen.lamp)
     A.gem(x, y, r, t, col)    a turning cut gem to pick up
     A.puff(x, y, r, t, col)   dust as the pen draws it
     A.springShroom(key, s, pal, seed, squash, k)   a mushroom to bounce on, its cap's middle at 0, 0; squash = A.spring(t0, now) */
'use strict';

// the painters in the background (js/painters.js) need these pens too
WORLDS[38].kits = ['world31/shrunk-kit.js', 'backdrops/world1-drawn.js', 'world14/dino-kit.js', 'world14/dino-pen.js', 'world14/dino-land.js', 'world14/dino-ground.js'];

(() => {
  const K = CAVE, TAU = Math.PI * 2, B = Brush, A = (K.art = {});
  const mix = (a, b, t) => hexOf(qMix(hexOf(a), hexOf(b), t)), a_ = (c, a) => rgbaOf(hexOf(c), a), ink_ = col => hexOf(Quill.inkOf(hexOf(col), Quill.air));
  const poly = pts => Quill.path(g => { pts.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.closePath(); });

  // stones as a jeweller's drawer has them, not as a neon sign
  A.GEM = { teal: '#4fa79c', gold: '#d9a440', rose: '#c96a7c', ice: '#a5c9d4', green: '#84a856', amber: '#cf7d38', blue: '#5486b4' };
  A.GEMS = ['teal', 'gold', 'rose', 'ice', 'green', 'amber', 'blue'].map(k => A.GEM[k]);
  A.CAPS = ['#3f8f88', '#b9586a', '#c98b3e', '#5f8c56', '#5d7fa6'];
  // cave rock by place: { lit side, body, dark, rim } for whatever is painted flat, and o: how DPEN lays it
  const rock = (lit, mid, dark, rim, o) => ({ lit, mid, dark, rim, o: Object.assign({ warm: rim, cool: dark }, o) });
  A.ROCK = {
    mine: rock('#a98b68', '#77604b', '#251b19', '#f0d3a0', { B: 58, W: 44, big: 190, tints: ['#8a6c4e', '#5f5148', '#947c58'] }),
    crystal: rock('#86a9ab', '#4c6a73', '#111e29', '#cfeae0', { B: 62, W: 42, big: 200, tints: ['#587c7e', '#3f5767', '#647d74'] }),
    grove: rock('#8aa27c', '#526b57', '#101d1b', '#dff0c4', { B: 60, W: 44, big: 190, tints: ['#62795a', '#43594f', '#707c5a'], moss: '#668c4c', much: 0.42 }),
    deep: rock('#a8705a', '#6c4a43', '#190e13', '#ffcb94', { B: 56, W: 40, big: 180, tints: ['#855848', '#543c42', '#8c6447'] }),
    hall: rock('#a7ad9b', '#6b7771', '#131d25', '#eff0d0', { B: 60, W: 46, big: 200, tints: ['#7f8a7b', '#586a6d', '#8b8a72'], moss: '#6d8b57', much: 0.24 }),
    wet: rock('#7fa0b0', '#4a6271', '#0f1a26', '#cde6ec', { B: 60, W: 42, big: 190, tints: ['#567585', '#3e5264', '#5e7478'] }),
  };
  // the ground one walks on (DPEN.ground): the same rock, with what lies on it
  const look = (n, top, stone, grass, grass2, more) => { const p = A.ROCK[n]; DPEN.LOOKS['c39' + n] = Object.assign({ body: 'rock', top, col: p.mid, deep: p.dark, stone, grass, grass2, B: p.o.B, W: p.o.W, big: p.o.big, tints: p.o.tints, warm: p.rim, cool: p.dark }, more); };
  look('mine', 'dinoSand', '#b39a76', '#b0926a', '#77583c'); look('crystal', 'dinoMoss', '#93b0ac', '#5d8f80', '#28504c'); look('grove', 'dinoMoss', '#97a983', '#7b9c50', '#3a5c38', { moss: '#668c4c', much: 0.1 });
  look('deep', 'dinoCrust', '#a8705a', '#8f5a48', '#3a2224', { glow: '#ff9a4a' }); look('hall', 'dinoMoss', '#aeb39c', '#7c9a5c', '#3c5a40', { moss: '#6d8b57', much: 0.06 }); look('wet', 'dinoMoss', '#8fb0b8', '#5c8a86', '#264a50');

  /* ---------- crystals ---------- */
  A.crystal = (c, x, y, h, ang, col, seed = 1, o = {}) => {
    const R = B.rng(seed + 3), w = h * (o.w || R(0.24, 0.34)), dim = (o.dim || 0) * 0.8, base = dim ? mix(col, '#2b3a40', dim) : hexOf(col), big = h > 60;
    const tip = h * R(0.17, 0.28) + w * 0.12, sk = R(-0.16, 0.16) * w, l = -w / 2, r = w / 2, m1 = R(-0.22, -0.06) * w, m2 = R(0.16, 0.3) * w, sh = -h + tip, d = [R(-0.04, 0.05), R(0, 0.07), R(-0.04, 0.05), R(0, 0.09)].map(v => v * h), top = [sk, -h];
    const lite = mix(base, '#fff6dc', 0.5 - dim * 0.3), pale = mix(base, '#fffaea', 0.74 - dim * 0.45), dark = mix(base, '#1c2238', 0.46), deep = mix(base, '#1a1c2e', 0.68), ink = ink_(base);
    c.save(); c.translate(x, y); if (ang) c.rotate(ang); c.lineJoin = 'round';
    const f = (pts, a, b) => { const g = c.createLinearGradient(0, -h, 0, h * 0.03); g.addColorStop(0, a); g.addColorStop(0.62, mix(a, b, 0.55)); g.addColorStop(1, b); c.fillStyle = g; c.beginPath(); pts.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.closePath(); c.fill(); };
    const L0 = [l * 0.9, 3], L1 = [l, sh + d[0]], M0 = [m1, 4], M1 = [m1, sh + d[1]], N0 = [m2, 4], N1 = [m2, sh + d[2]], R0 = [r * 0.9, 3], R1 = [r, sh + d[3]];
    f([L0, L1, M1, M0], mix(base, dark, 0.72), deep); f([M0, M1, N1, N0], mix(base, lite, 0.16), mix(base, dark, 0.7)); f([N0, N1, R1, R0], mix(base, lite, 0.62), mix(base, dark, 0.36)); f([L1, top, M1], mix(base, dark, 0.3), mix(base, dark, 0.5)); f([M1, top, N1], lite, mix(base, lite, 0.7)); f([N1, top, R1], pale, lite);
    const P = poly([L0, L1, top, R1, R0]);
    if (h > 16) { // what one sees inside: veils and clouds, and the fine steps it grew in
      const g = Quill.cut(c, P), n = Math.round(clamp(h / 9, 3, 26)); if (big) Quill.dabs(g, [l, -h, w, h], [mix(base, lite, 0.5), dark, mix(base, dark, 0.4), lite], Math.round(clamp(h * w / 160, 6, 90)), { size: [w * 0.16, w * 0.5], ang: -1.35, turn: 0.5, a: 0.4, seed });
      const S = [], T = []; for (let i = 0; i < n; i++) { const yy = sh * R(0.06, 0.98), q = R(0.25, 1), s = R() < 0.6; S.push(s ? [m1 + 0.5, yy, m1 + (m2 - m1) * q, yy + R(-0.6, 0.6)] : [m2 + 0.4, yy, m2 + (r - m2) * q, yy + R(-1.2, 0.4)]); if (R() < 0.5) T.push([l + (m1 - l) * (1 - q), yy + 2, m1 - 0.4, yy + 2.6]); }
      Quill.lines(g, S, clamp(w * 0.03, 0.5, 1.1), a_(ink, 0.34), { wob: 0.1, seed, a: 0.1, b: 0.5 }); Quill.lines(g, T, clamp(w * 0.028, 0.5, 1), a_(lite, 0.3), { wob: 0.1, seed: seed + 2 });
      if (big) { const V = []; for (let i = 0; i < 3; i++) { const yy = sh * R(0.25, 0.85), xx = R(m1, m2 * 0.6), k = w * R(0.12, 0.26); V.push([xx, yy, xx + k, yy - k * 0.9, xx + k * 1.5, yy - k * 2.1], [xx + k * 0.3, yy + k * 0.4, xx + k * 1.3, yy - k * 0.6]); } Quill.lines(g, V, clamp(w * 0.03, 0.7, 1.6), a_(pale, 0.5), { wob: 0.4, seed: seed + 5, a: 0.4, b: 0.6 }); }
      Quill.hatch(g, [l, sh, m1 - l, -sh + 4], { ang: -1.05, gap: clamp(w * 0.085, 1.9, 4.2), len: clamp(w * 0.34, 4, 16), w: clamp(w * 0.026, 0.55, 1), col: ink, a: 0.5, dens: (X, Y) => clamp(0.35 + Y / h * -0.1 + (1 + Y / h) * 0.5, 0, 0.9), seed: seed + 4 });
      Quill.hatch(g, [m1, -h * 0.34, r - m1, h * 0.36], { ang: -1.05, gap: clamp(w * 0.09, 2, 4.4), len: clamp(w * 0.3, 4, 14), w: clamp(w * 0.024, 0.5, 0.95), col: ink, a: 0.42, dens: (X, Y) => clamp((Y / h + 0.34) * 2.4, 0, 0.9), seed: seed + 8 }); Quill.glue(g);
    }
    // the ridges: a dry light stroke beside a thin line of ink
    const lw = clamp(0.5 + Math.sqrt(h) * 0.115, 0.7, 2.7); Quill.lines(c, [[m2 - w * 0.05, -h * 0.14, m2 - w * 0.05, sh + d[2] + h * 0.02], [r - w * 0.09, -h * 0.3, r - w * 0.07, sh + d[3] + h * 0.04]], clamp(w * 0.06, 0.6, 2.6), a_('#fffbec', 0.72 * (1 - dim)), { wob: 0.25, seed: seed + 6, a: 0.35, b: 0.2 });
    Quill.lines(c, [[...M0, ...M1, ...top], [...N0, ...N1, ...top], [...L1, ...M1, ...N1, ...R1]], lw * 0.62, a_(ink, 0.78), { wob: 0.12, seed: seed + 1, a: 0.05, b: 0.05 }); Quill.ink(c, P, lw, ink, { seed, wob: 0.14 }); c.restore();
  };
  // the stone something grew out of: a low heap, its foot at y
  A.matrix = (c, x, y, w, col, seed = 1) => { const R = B.rng(seed + 23), n = Math.max(3, Math.round(clamp(w / 17, 3, 8))), L = []; for (let i = 0; i < n; i++) { const u = n > 1 ? i / (n - 1) * 2 - 1 : 0; L.push([x + u * w * 0.5 + R(-0.05, 0.05) * w, w * R(0.2, 0.32) * (1.15 - Math.abs(u) * 0.45), R(-1, 1)]); } L.sort((a, b) => a[2] - b[2]); L.forEach(([X, s], i) => QB.rock(c, X, y, s, { mid: hexOf(qMix(col, i & 1 ? '#3a3430' : '#c9b48e', 0.14)) }, seed + i)); };
  A.bunch = (c, x, y, s, col, seed = 1, o = {}) => {
    const R = B.rng(seed + 7), n = o.n || R.int(5, 8), sp = o.spread === undefined ? 0.95 : o.spread, L = [];
    for (let i = 0; i < n; i++) { const u = n > 1 ? i / (n - 1) * 2 - 1 : 0, k = 1 - Math.abs(u) * 0.52 - R(0, 0.22); L.push([x + u * s * 0.34 + R(-3, 3), s * Math.max(0.24, k), u * sp * 0.62 + R(-0.1, 0.1) + (o.lean || 0), R.int(1, 9999)]); }
    L.sort((p, q) => q[1] - p[1]); const alt = o.alt; for (const p of L) A.crystal(c, p[0], y + s * 0.03, p[1], p[2], R() < 0.18 && alt ? alt : col, p[3], { dim: o.dim });
    // little ones at their feet, and the stone
    if (s > 26) for (let i = 0; i < 5; i++) A.crystal(c, x + R(-0.42, 0.42) * s, y + s * 0.03, s * R(0.13, 0.24), R(-0.7, 0.7), col, R.int(1, 9999), { dim: o.dim, w: 0.4 });
    if (o.stone !== 0) A.matrix(c, x, y + s * 0.05, s * 0.98, o.dim ? mix(o.stone || '#6d6257', '#2b3a40', o.dim * 0.6) : o.stone || '#6d6257', seed);
  };
  // a stone that hangs or stands, ribbed by ten thousand years of drops
  A.stalactite = (c, x, y, len, w, pal, seed = 1) => { const d = Math.sign(len); DPEN.drip(c, x, y - d * 6, y + len, w * 1.12, pal.mid, seed % 97 + 1, { cool: pal.dark, warm: pal.rim, root: true }); };

  /* ---------- rock ---------- */
  const BEDS = new Map(), bedsOf = (pal, seed, z = 1) => { const o = pal.o, key = [o.B, o.W, o.big, seed, z].join(); let b = BEDS.get(key); if (!b) BEDS.set(key, b = DPEN.beds({ B: o.B * z, W: o.W * z, big: o.big * z, bev: 4 * Math.sqrt(z), fold: 0.8, seed })); return b; };
  // paint a box of it, in pieces the machine can chew
  const face = (c, [x, y, w, h], pal, seed, o = {}) => { const L = bedsOf(pal, seed, o.z); for (let Y = y; Y < y + h; Y += 260) for (let X = x; X < x + w; X += 420) DPEN.wall(c, [X, Y, Math.min(420, x + w - X), Math.min(260, y + h - Y)], L, pal.mid, Object.assign({ n: 0.85, seed: seed + Math.round(X) % 61 + Math.round(Y) % 53 }, pal.o, o)); };
  A.face = face;
  // Rock below (dir 1) or above a line. A layer goes round: what runs on past its end is laid over its beginning, along a crack
  const under = (c, w, h, f, pal, seed, dir) => {
    const st = 9, F = x => f(x) + Quill.n1(seed + 3, x * 0.045) * 4.4 + Quill.n1(seed + 8, x * 0.15) * 2, wrap = 110, y9 = dir > 0 ? h + 20 : 0; let lo = 1e9, hi = -1e9; for (let x = 0; x <= w; x += 24) { const y = f(x); lo = Math.min(lo, y); hi = Math.max(hi, y); }
    const y0 = dir > 0 ? lo - 14 : Math.max(-900, lo - 420), y1 = dir > 0 ? h + 14 : hi + 14, far = dir > 0 ? y1 + 30 : y0 - 900;
    const paint = (x0, x1, dx) => { const P = poly((() => { const p = [[x0, far]]; for (let x = x0; x <= x1 + st; x += st) p.push([x, F(((x % w) + w) % w)]); p.push([x1 + st, far]); return p; })()); c.save(); c.translate(dx, 0); const g = Quill.cut(c, P); if (dir < 0) { g.fillStyle = pal.dark; g.fillRect(x0 - 4, far, x1 - x0 + 8, y0 - far + 4); } face(g, [x0, y0, x1 - x0, y1 - y0], pal, seed);
      // light lies on its edge, the rest sinks into the dark
      const e = dir > 0 ? [lo, Math.max(lo + 150, h)] : [hi, hi - 230], q = g.createLinearGradient(0, e[0], 0, e[1]); q.addColorStop(0, a_(pal.dark, dir > 0 ? 0 : 0.18)); q.addColorStop(0.5, a_(pal.dark, dir > 0 ? 0.34 : 0.62)); q.addColorStop(1, a_(pal.dark, dir > 0 ? 0.72 : 0.96)); g.fillStyle = q; g.fillRect(x0 - 4, Math.min(y0, far), x1 - x0 + 8, Math.abs(y1 - y0) + 1000);
      const E = []; for (let x = x0; x <= x1 + st; x += st) E.push(x, F(((x % w) + w) % w)); if (dir > 0) { g.lineCap = 'round'; for (const [k, lw] of [[0.12, 26], [0.2, 11]]) { g.strokeStyle = a_(pal.rim, k * (1 - Quill.air * 0.4)); g.lineWidth = lw; g.beginPath(); for (let i = 0; i < E.length; i += 2) g.lineTo(E[i], E[i + 1]); g.stroke(); } }
      const HA = [], R = B.rng(seed + 60); for (let i = 0; i < E.length; i += 2) if (R() < 0.75) { const l = R(8, 24); HA.push([E[i] + R(-4, 4), E[i + 1] + dir * 3, E[i] - l * 0.35, E[i + 1] + dir * l]); } Quill.lines(g, HA, 0.95, a_(ink_(pal.mid), dir > 0 ? 0.4 : 0.6), { wob: 0.3, seed, a: 0, b: 0.7 }); Quill.glue(g);
      Quill.line(c, E, dir > 0 ? 1.7 : 2, ink_(pal.mid), { wob: 0.5, seed: seed + 2, a: 0, b: 0 }); c.restore(); };
    paint(-20, w + 20, 0); const R = B.rng(seed + 71), cut = []; for (let y = Math.min(y0, far) - 20; y < Math.max(y1, far) + 20; y += 22) cut.push([wrap * 0.5 + R(-13, 13) + Math.sin(y * 0.02) * 16, y]);
    c.save(); c.beginPath(); c.moveTo(-40, cut[0][1]); cut.forEach(p => c.lineTo(p[0], p[1])); c.lineTo(-40, cut[cut.length - 1][1]); c.clip(); paint(w - 20, w + wrap, -w); c.restore();
    // (the crack itself: only where there is rock)
    const Q = cut.filter(([x, y]) => (dir > 0 ? y > F(x) + 5 && y < y9 + 10 : y < F(x) - 5 && y > y0 - 30)); if (Q.length > 2) Quill.line(c, Q.flat(), 1.7, a_(ink_(pal.mid), 0.8), { wob: 0.6, seed: seed + 5, a: 0.1, b: 0.3 });
  };
  A.floor = (c, w, h, f, pal, seed = 1) => under(c, w, h, f, pal, seed, 1);
  A.roof = (c, w, f, pal, seed = 1) => under(c, w, 0, f, pal, seed, -1);
  // a sheet of rock from 0, 0 to w, h with torn left and right sides (the wall between two caves)
  A.wall = (c, w, h, pal, seed = 1) => {
    const R = B.rng(seed + 17), L = [], Q = [], n = Math.max(6, Math.round(h / 60)); for (let i = 0; i <= n; i++) { const u = Math.abs(i / n - 0.5) * 2, e = clamp(w * 0.12, 8, 56) * (1.1 - u); L.push([R(0.1, 1) * e + 4, i / n * h]); Q.push([w - R(0.1, 1) * e - 4, i / n * h]); }
    const P = DPEN.shape([[L[0][0], 0, 1], ...L.slice(1, -1), [L[n][0], h, 1], [Q[n][0], h, 1], ...Q.slice(1, -1).reverse(), [Q[0][0], 0, 1]]), g = Quill.cut(c, P); face(g, [0, 0, w, h], pal, seed); for (const [x0, x1] of [[0, w * 0.3], [w, w * 0.72]]) { const q = g.createLinearGradient(x0, 0, x1, 0); q.addColorStop(0, a_(pal.dark, x0 ? 0.3 : 0.6)); q.addColorStop(1, a_(pal.dark, 0)); g.fillStyle = q; g.fillRect(0, 0, w, h); } Quill.glue(g); DPEN.edge(c, P, 0, n, 2.4, ink_(pal.mid), seed, 0.5); DPEN.edge(c, P, n + 1, 2 * n + 1, 2, ink_(pal.mid), seed + 1, 0.5);
  };
  // stalactite and stalagmite that have met
  A.column = (c, x, y0, y1, w, pal, seed = 1) => {
    const R = B.rng(seed + 41), h = y1 - y0, n = Math.max(8, Math.round(h / 34)), S = [], T = [], half = u => w * 0.5 * (0.54 + Math.pow(Math.abs(u - 0.54) * 2, 2.6) * 0.72) * (1 + 0.05 * Math.sin(u * 23 + seed) + 0.05 * Math.abs(Math.sin(u * 9.4 + seed * 1.7))); for (let i = 0; i <= n; i++) { const u = i / n; S.push([x - half(u) + R(-0.02, 0.02) * w, y0 + h * u]); T.push([x + half(u) + R(-0.02, 0.02) * w, y0 + h * u]); }
    const P = DPEN.shape([[...S[0], 1], ...S.slice(1, -1), [...S[n], 1], [...T[n], 1], ...T.slice(1, -1).reverse(), [...T[0], 1]]), F = [], m = Math.round(clamp(w / 15, 4, 9)); for (let i = 0; i < m; i++) { const k = -0.92 + 1.84 * (i + R(0.1, 0.9)) / m, u0 = R(0, 0.75), u1 = Math.min(1, u0 + R(0.12, 0.3)), q = []; for (let j = 0; j <= 8; j++) { const u = u0 + (u1 - u0) * j / 8; q.push(x + k * half(u) + 2 * Math.sin(u * 14 + i), y0 + h * u); } F.push(q); }
    DPEN.skin(c, P, pal.mid, { seed, scale: 0, n: clamp(360 / Math.max(h, w), 0.45, 1.3), folds: F, foldW: clamp(w * 0.03, 1.5, 4.5), foldD: 3, cool: pal.dark, warm: pal.rim, w: clamp(w * 0.016, 1.1, 2.4), rag: 0.2, edges: [[0, n], [n + 1, 2 * n + 1]], over: (g, H, ink) => { // skirts of flowstone, one over the other
      const E = [], L = [], N = clamp(h / (w * 0.62), 3, 12); for (let i = 1; i < N; i++) { const u0 = i / N + R(-0.03, 0.03), hem = [], D = Math.round(5 + R(0, 3)); for (let j = 0; j <= D * 2; j++) { const k = -1.04 + 2.08 * j / (D * 2), uu = u0 + (Math.sqrt(Math.max(0, 1 - k * k * 0.9)) * w * 0.12 + (j & 1 ? w * R(0.02, 0.1) : 0)) / h; hem.push([x + k * half(uu), y0 + h * uu]); } const low = hem.map(([X, Y]) => [X, Y + w * 0.2]).reverse(), Z = Quill.path(q => { hem.forEach(([X, Y], j) => (j ? q.lineTo(X, Y) : q.moveTo(X, Y))); low.forEach(([X, Y]) => q.lineTo(X, Y)); q.closePath(); }), gr = g.createLinearGradient(0, y0 + h * u0, 0, y0 + h * u0 + w * 0.36); gr.addColorStop(0.2, a_(pal.dark, 0.62)); gr.addColorStop(1, a_(pal.dark, 0)); g.fillStyle = gr; Z.on(g); g.fill(); E.push(hem.flat()); L.push(hem.map(([X, Y]) => [X, Y - w * 0.03]).flat()); }
      for (let i = 1; i < n * 0.5; i++) { const u = i / (n * 0.5) + R(-0.02, 0.02), m2 = half(u), a = R(-1, 0.2), b = a + R(0.5, 1.1), q = [], z = []; for (let j = 0; j <= 6; j++) { const k = a + (b - a) * j / 6, yy = y0 + h * u + Math.sqrt(Math.max(0, 1 - k * k * 0.96)) * w * 0.08 + (j & 1 ? 3 : 0); q.push(x + k * m2, yy); z.push(x + k * m2, yy - 2.2); } E.push(q); if (R() < 0.6) L.push(z); } Quill.lines(g, E, clamp(w * 0.014, 0.8, 1.6), a_(ink, 0.55), { smooth: true, wob: 0.3, seed, a: 0.2, b: 0.4 }); Quill.lines(g, L, clamp(w * 0.016, 0.8, 1.8), a_(mix(pal.mid, pal.rim, 0.6), 0.5), { smooth: true, wob: 0.3, seed: seed + 1, a: 0.2, b: 0.4 }); } });
  };
  // a pillar of the mountain itself, left standing by whoever dug here
  A.post = (c, x, y0, y1, w, pal, seed = 1) => {
    const R = B.rng(seed + 61), n = Math.max(4, Math.round((y1 - y0) / (w * 0.62))), S = [], T = []; for (let i = 0; i <= n; i++) { const u = i / n, m = w * 0.5 * (0.8 + Math.pow(Math.abs(u - 0.5) * 2, 3) * 0.5), y = y0 + (y1 - y0) * u; S.push([x - m + R(-0.09, 0.09) * w, y + R(-0.1, 0.1) * w, R() < 0.6 ? 1 : 0]); T.push([x + m + R(-0.09, 0.09) * w, y + R(-0.1, 0.1) * w, R() < 0.6 ? 1 : 0]); }
    DPEN.rock(c, DPEN.shape([...S, ...T.reverse()]), pal.mid, Object.assign({}, pal.o, { seed, B: w * 0.62, W: w * 0.7, big: w * 0.7, bev: 5 }));
  };
  // water (or fire) out of a notch in the roof, down to where it breaks. It pushes nothing in front of it: no ledge halfway
  A.fall = (c, x, y0, y1, w, seed = 1, { lite = '#f4f5e8', mid = '#bfd2cc', ink = 0, foam = lite } = {}) => {
    const R = B.rng(seed + 5), h = y1 - y0, k0 = ink || ink_(mid), half = v => w * (0.52 + 0.4 * v), P = Quill.path(g => { for (let i = 0; i <= 16; i++) g.lineTo(x - half(i / 16) + R(-0.05, 0.05) * w, y0 + h * i / 16); for (let i = 16; i >= 0; i--) g.lineTo(x + half(i / 16) + R(-0.05, 0.05) * w, y0 + h * i / 16); g.closePath(); }), g = c.createLinearGradient(x - w, 0, x + w, 0); g.addColorStop(0.1, mix(mid, k0, 0.3)); g.addColorStop(0.5, mid); g.addColorStop(0.85, mix(mid, lite, 0.4)); c.fillStyle = g; P.on(c); c.fill();
    const A1 = [], A2 = [], A3 = []; for (let i = 0; i < 20 + h / 24; i++) { const k = R(-0.92, 0.92), v0 = R(-0.1, 0.9), v1 = Math.min(1, v0 + R(0.1, 0.34)), a = Math.max(0, v0), q = []; for (let j = 0; j <= 3; j++) { const v = a + (v1 - a) * j / 3; q.push(x + k * half(v) + Math.sin(v * 7 + i) * w * 0.03, y0 + h * v); } (i % 4 === 0 ? A2 : i % 4 === 1 ? A3 : A1).push(q); }
    Quill.lines(c, A1, clamp(w * 0.13, 0.9, 2.6), lite, { wob: 0.3, seed, a: 0.2, b: 0.3 }); Quill.lines(c, A2, clamp(w * 0.05, 0.6, 1.2), a_(k0, 0.5), { wob: 0.3, seed: seed + 3 }); Quill.lines(c, A3, clamp(w * 0.2, 1, 4), a_(mix(mid, lite, 0.6), 0.7), { wob: 0.3, seed: seed + 5, a: 0.2, b: 0.3 }); Quill.ink(c, P, clamp(w * 0.04, 0.7, 1.4), a_(k0, 0.7), { seed, wob: 0.4 });
    // drops that got away, and the cloud at its foot
    for (let i = 0; i < 10; i++) { const v = R(0.4, 0.98), d = R.pick([-1, 1]); c.fillStyle = foam; c.beginPath(); c.arc(x + d * half(v) * R(1.05, 1.3), y0 + h * v, clamp(w * R(0.03, 0.06), 0.6, 1.8), 0, 7); c.fill(); }
    for (let i = 0; i < 30; i++) { const r = w * R(0.5, 1.5), X = x + R(-1.9, 1.9) * w, Y = y1 + R(-1.1, 0.5) * w; c.save(); c.translate(X, Y); c.rotate(R(-0.4, 0.4)); c.globalAlpha = R(0.25, 0.6); c.drawImage(Quill.stamp(hexOf(foam), 1 + i % 4), -r, -r * 0.45, r * 2, r * 0.9); c.restore(); } c.globalAlpha = 1;
  };
  // a pillar somebody built, block on block, with signs cut into every third one
  A.pillar = (c, x, y0, y1, w, pal, seed = 1, k = 1) => {
    const R = B.rng(seed + 81), bh = w * 0.62, n = Math.ceil((y1 - y0) / bh), at = [], ink = ink_(pal.mid);
    for (let i = n - 1; i >= 0; i--) { const y = y1 - (i + 1) * bh, ww = w * (1 + R(-0.045, 0.045)), o = R(-0.03, 0.03) * w, e = w * 0.05, x0 = x - ww / 2 + o, x1 = x + ww / 2 + o, j = () => R(-0.012, 0.012) * w, P = DPEN.shape([[x0 + e, y + 1 + j()], [x1 - e, y + 1 + j()], [x1 + j(), y + e], [x1 + j(), y + bh - e], [x1 - e, y + bh - 1], [x0 + e, y + bh - 1], [x0 + j(), y + bh - e], [x0 + j(), y + e]]);
      DPEN.skin(c, P, mix(pal.mid, pal.o.tints[(i + seed) % 3], 0.4), { seed: seed + i, scale: 0, round: 0.72, cool: pal.dark, warm: pal.rim, n: clamp(90 / w, 0.6, 1.6), rag: 0.22, w: clamp(w * 0.022, 0.9, 2), lift: 0.04, over: (g, H, ik) => { const Q = []; for (let q = 0; q < 3; q++) { let X = x0 + R(0.1, 0.9) * ww, Y = y + R(0, 0.5) * bh; const z = [X, Y]; for (let m = 0; m < 3; m++) z.push(X += R(-0.09, 0.09) * w, Y += R(0.08, 0.2) * bh); Q.push(z); } Quill.lines(g, Q, clamp(w * 0.013, 0.6, 1.3), a_(ik, 0.6), { wob: 0.4, seed: seed + i, a: 0.05, b: 0.6 }); } });
      if (k && i % 3 === 1 && A.rune) at.push([x + o, y + bh / 2, i]); }
    for (const [yy, kk, z] of [[y1 - w * 0.36, 1.18, 3], [y1 - w * 0.18, 1.34, 4]]) { const ww = w * kk, P = DPEN.shape([[x - ww / 2, yy + 2], [x + ww / 2, yy + 2], [x + ww / 2 + 1, yy + w * 0.18], [x - ww / 2 - 1, yy + w * 0.18]].map(p => [...p, 1])); DPEN.skin(c, P, pal.mid, { seed: seed + z, scale: 0, cool: pal.dark, warm: pal.rim, round: 0.7, w: clamp(w * 0.022, 0.9, 2) }); }
    for (const [X, Y, i] of at) A.rune(c, X, Y, w * 0.17, (i + seed) % 4, mix(pal.mid, '#7fd0c0', 0.75 * k), 0.15);
    if (pal.o.moss) { const G = B.rng(seed + 5); for (let i = 0; i < 5; i++) QB.grass(c, x - w * 0.62 + G(0, 0.9) * w, x - w * 0.4 + G(0, 1) * w, () => y1 + 1, w * 0.07, [mix(pal.o.moss, pal.dark, 0.5), hexOf(pal.o.moss)], seed + i); } void ink;
  };
  // still water in the dark: it gives back what stands over it in strokes. From the line y down to y1
  A.lake = (c, x0, x1, y, y1, pal = {}, seed = 1) => {
    const top = pal.top || '#7fa7a6', mid = pal.mid || '#33596a', low = pal.low || '#0f1f2c', g = c.createLinearGradient(0, y, 0, y1), R = B.rng(seed + 9), w = x1 - x0; g.addColorStop(0, top); g.addColorStop(0.12, mix(top, mid, 0.6)); g.addColorStop(0.4, mid); g.addColorStop(1, low); c.fillStyle = g; c.fillRect(x0, y, w, y1 - y);
    const S = [], D = []; for (let i = 0; i < w * (y1 - y) / 900; i++) { const v = Math.pow(R(), 1.7), Y = y + 3 + v * (y1 - y - 6), X = x0 + R(0, w), l = R(14, 60) * (0.5 + v); (R() < 0.5 ? S : D).push([X, Y, X + l * 0.5, Y + R(-1, 1), X + l, Y]); }
    Quill.lines(c, D, 1.5, a_(low, 0.5), { wob: 0.3, seed, a: 0.4, b: 0.5 }); Quill.lines(c, S, 1.3, a_(mix(top, '#fff6dc', 0.35), 0.42), { wob: 0.3, seed: seed + 3, a: 0.4, b: 0.5 }); Quill.line(c, [x0, y, x0 + w * 0.3, y + 0.6, x0 + w * 0.7, y - 0.5, x1, y], 1.6, a_(mix(top, '#fffbe8', 0.55), 0.9), { wob: 0.3, seed: seed + 4, a: 0, b: 0 });
  };

  /* ---------- the mushroom wood ---------- */
  A.shroom = (c, x, y, s, pal = {}, seed = 1) => {
    const R = B.rng(seed + 51), cap = hexOf(pal.cap || A.CAPS[0]), gill = pal.gill || mix(cap, '#f6ead0', 0.74), stem = pal.stem || mix(cap, '#d9cbaa', 0.78), kind = pal.kind === undefined ? seed % 3 : pal.kind; // (0 a dome, 1 a wide parasol, 2 a tall bell)
    const wide = pal.wide || 1, w = s * [R(0.62, 0.78), R(0.85, 1.1), R(0.42, 0.54)][kind] * wide, ch = w * [R(0.42, 0.52), R(0.24, 0.32), R(0.85, 1.05)][kind] / Math.sqrt(wide), lean = R(-0.14, 0.14) * s, tx = x + lean, ty = y - s + (kind === 2 ? ch * 0.5 : 0), sw = s * R(0.052, 0.074) * wide, gy = ch * (kind === 2 ? 0.08 : 0.14), top = ty - ch, fine = s < 60, ink = ink_(cap), lw = clamp(0.5 + Math.sqrt(s) * 0.1, 0.7, 2.6);
    if (s > 30) QB.shadow(c, x, y + 2, sw * 4, 0.3);
    // the stem: fibres from its foot up to the cap
    const half = v => sw * (0.86 + 1.15 * Math.pow(1 - v, 3) + 0.16 * Math.pow(v, 5)), mx = v => x + lean * v * v * (1.6 - 0.6 * v), SL = [], SR = []; for (let i = 0; i <= 8; i++) { const v = i / 8, Y = y + 5 - (y + 5 - ty) * v; SL.push([mx(v) - half(v), Y]); SR.push([mx(v) + half(v), Y]); }
    const S = DPEN.shape([[...SL[0], 1], ...SL.slice(1, -1), [...SL[8], 1], [...SR[8], 1], ...SR.slice(1, -1).reverse(), [...SR[0], 1]]);
    if (fine) { Quill.fill(c, S, stem); Quill.shade(c, S, ink_(stem), { k: 0.5, gap: 2, a: 0.5, seed }); Quill.ink(c, S, lw * 0.9, ink_(stem), { seed, wob: 0.1 }); }
    else { const F = []; for (let i = 0; i < 9; i++) { const k = -0.86 + 1.72 * (i + R(0, 1)) / 9, v0 = R(0, 0.5), v1 = Math.min(1, v0 + R(0.25, 0.6)), q = []; for (let j = 0; j <= 6; j++) { const v = v0 + (v1 - v0) * j / 6; q.push(mx(v) + k * half(v), y + 5 - (y + 5 - ty) * v); } F.push(q); } DPEN.skin(c, S, stem, { seed, scale: 0, folds: F, foldW: clamp(sw * 0.09, 1, 3), foldD: 2, cool: '#3a2c2c', warm: '#fff4d4', w: lw, n: clamp(260 / s, 0.5, 2), over: g => { const q = g.createLinearGradient(0, ty, 0, ty + s * 0.3); q.addColorStop(0, a_(ink, 0.6)); q.addColorStop(1, a_(ink, 0)); g.fillStyle = q; g.fillRect(tx - s, ty - 4, s * 2, s * 0.34); } }); }
    if (kind !== 2 && s > 40) { // its torn skirt
      const ry = ty + s * 0.13, p = [[tx - sw * 0.9, ry, 1]]; for (let i = 0; i <= 8; i++) { const u = i / 4 - 1; p.push([tx + u * sw * 2.2, ry + sw * (i & 1 ? 1.25 : 1.85) * (1 - u * u * 0.22), 1]); } p.push([tx + sw * 0.9, ry, 1]); const Q = DPEN.shape(p); Quill.fill(c, Q, mix(stem, '#fff4d8', 0.2)); const L = []; for (let i = 0; i < 11; i++) { const u = i / 5 - 1; L.push([tx + u * sw * 0.8, ry + 1, tx + u * sw * 1.9, ry + sw * 1.4]); } Quill.lines(c, L, clamp(sw * 0.07, 0.5, 1.2), a_(ink_(stem), 0.55), { wob: 0.15, seed }); Quill.ink(c, Q, lw * 0.75, ink_(stem), { seed: seed + 3, wob: 0.15 }); }
    // the gills: the underside, darker towards the stem
    const ex = w * 0.5, ey = gy * 1.5 + w * 0.04, U = Quill.path(g => { for (let i = 0; i < 40; i++) { const q = i / 40 * TAU; g.lineTo(tx + Math.cos(q) * ex, ty + gy * 0.4 + Math.sin(q) * ey); } g.closePath(); }); { const g = c.createRadialGradient(tx, ty + gy * 0.6, sw * 0.5, tx, ty + gy * 0.5, ex); g.addColorStop(0, mix(gill, ink, 0.62)); g.addColorStop(0.45, mix(gill, cap, 0.28)); g.addColorStop(1, mix(gill, '#fff6de', 0.2)); c.fillStyle = g; U.on(c); c.fill(); }
    const ng = Math.round(clamp(w / 3.4, 14, 64)), GL = []; for (let i = 0; i < ng; i++) { const q = i / ng * TAU; if (Math.sin(q) < -0.3) continue; GL.push([tx + Math.cos(q) * sw * 1.1, ty + gy * 0.6 + Math.sin(q) * sw * 0.36, tx + Math.cos(q) * ex * 0.985, ty + gy * 0.4 + Math.sin(q) * ey * 0.97]); } Quill.lines(c, GL, clamp(w * 0.006, 0.5, 1.4), a_(ink, 0.62), { wob: 0.08, seed, a: 0.05, b: 0.05 }); Quill.ink(c, U, lw * 0.8, ink, { seed: seed + 5, wob: 0.1 });
    // the cap
    const k1 = [0.78, 0.55, 0.62][kind], k2 = [0.98, 1, 1][kind], kx = [0.24, 0.3, 0.1][kind], C3 = Quill.path(g => { g.moveTo(tx - w * 0.51, ty + gy * 0.5); g.bezierCurveTo(tx - w * 0.5, ty - ch * k1, tx - w * kx, ty - ch * k2, tx, top); g.bezierCurveTo(tx + w * kx, ty - ch * k2, tx + w * 0.5, ty - ch * k1, tx + w * 0.51, ty + gy * 0.5); const nh = 9; for (let i = 1; i <= nh; i++) { const u = 0.51 - i / nh * 1.02; g.quadraticCurveTo(tx + (u + 0.056) * w, ty + gy * (1.75 - Math.abs(u) * 2), tx + u * w, ty + gy * (1 - Math.abs(u) * 0.9)); } g.closePath(); });
    const spots = [], ns = fine ? 5 : 15; for (let i = 0; i < ns; i++) { const u = R(-0.44, 0.44), v = R(0.12, 0.95) * (1 - u * u * 3.2), r = w * R(0.014, 0.046) * (1.15 - Math.abs(u)); if (v > 0.06) spots.push([tx + u * w, ty - v * ch, r, u]); }
    if (fine) { Quill.fill(c, C3, cap); const g = Quill.cut(c, C3); Quill.dabs(g, [tx - w / 2, top, w, ch], [mix(cap, '#fff0c8', 0.35), mix(cap, ink, 0.3), cap], 16, { size: [w * 0.1, w * 0.3], a: 0.5, turn: 0.6, seed }); Quill.glue(g); Quill.shade(c, C3, ink, { k: 0.62, gap: clamp(s * 0.05, 1.7, 2.6), a: 0.55, seed }); }
    else DPEN.skin(c, C3, cap, { seed, scale: 0, round: 0.85, cool: mix(cap, '#1a1420', 0.8), warm: '#ffeec4', n: clamp(260 / w, 0.5, 2), rag: 0.2, w: 0.01, edges: 0, lumps: spots.map(([X, Y, r]) => [X, Y, r * 1.25, r, 0, 0.5]), over: (g, H, ik) => { // streaks from the crown to the hem, and a paler hem
      const L = [], M = []; for (let i = 0; i < 26; i++) { const u = R(-1, 1), v0 = R(0.05, 0.6), v1 = Math.min(1, v0 + R(0.15, 0.45)), q = v => [tx + u * w * (0.08 + 0.44 * Math.pow(v, 0.62)), top + (ty + gy - top) * v]; (R() < 0.6 ? L : M).push([...q(v0), ...q((v0 + v1) / 2), ...q(v1)]); } Quill.lines(g, L, clamp(w * 0.007, 0.6, 1.7), a_(ik, 0.42), { smooth: true, wob: 0.3, seed, a: 0.3, b: 0.5 }); Quill.lines(g, M, clamp(w * 0.01, 0.7, 2.4), a_(mix(cap, '#ffeec4', 0.55), 0.4), { smooth: true, wob: 0.3, seed: seed + 2, a: 0.3, b: 0.5 });
      const q = g.createLinearGradient(0, ty - ch * 0.2, 0, ty + gy); q.addColorStop(0, a_(gill, 0)); q.addColorStop(1, a_(gill, 0.5)); g.fillStyle = q; g.fillRect(tx - w, ty - ch * 0.2, w * 2, ch * 0.2 + gy * 2); } });
    for (const [X, Y, r, u] of spots) { const P = Quill.path(g => g.ellipse(X, Y, r, r * 0.74, u * 0.9, 0, TAU)); Quill.fill(c, P, mix(gill, '#fffaea', 0.35)); if (r > 2) { Quill.shade(c, P, ink, { k: 0.5, gap: clamp(r * 0.3, 1.6, 3), a: 0.4, seed }); Quill.ink(c, P, lw * 0.55, a_(ink, 0.85), { seed: seed + 9, wob: 0.1 }); } }
    Quill.ink(c, C3, lw, ink, { seed: seed + 6, wob: 0.18 }); return { x: tx, top, w, hem: ty };
  };
  // soft light round a lamp or in a hole, painted in; quiet, or a drawing turns into a neon sign
  const halo = (c, x, y, r, col, al) => { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, a_(col, al)); g.addColorStop(0.4, a_(col, al * 0.35)); g.addColorStop(1, a_(col, 0)); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); };
  A.halo = halo;

  /* ---------- the old mine ---------- */
  const IRON = '#4d443f', WOOD = '#86664a';
  A.IRON = IRON; A.WOOD = WOOD;
  // a miner's lamp hanging by its ring from x, y
  A.lantern = (c, x, y, s, lit = true) => {
    const lw = clamp(s * 0.045, 0.6, 1.8), ink = ink_(IRON); if (lit) halo(c, x, y + s * 0.54, s * 2.3, '#ffcf80', 0.34);
    Quill.line(c, [x - s * 0.17, y + s * 0.13, x - s * 0.15, y - s * 0.02, x, y - s * 0.09, x + s * 0.15, y - s * 0.02, x + s * 0.17, y + s * 0.13], s * 0.055, ink, { smooth: true, wob: 0.05 });
    const G = Quill.path(g => g.roundRect(x - s * 0.21, y + s * 0.23, s * 0.42, s * 0.6, s * 0.09)), g = c.createRadialGradient(x, y + s * 0.6, 0, x, y + s * 0.55, s * 0.4); g.addColorStop(0, lit ? '#fff6d2' : '#7b7a74'); g.addColorStop(0.45, lit ? '#f6cd76' : '#57585a'); g.addColorStop(1, lit ? '#c9863a' : '#3a3c42'); c.fillStyle = g; G.on(c); c.fill();
    if (lit) { const F = Quill.path(q => { q.moveTo(x, y + s * 0.36); q.quadraticCurveTo(x + s * 0.12, y + s * 0.56, x + s * 0.07, y + s * 0.7); q.quadraticCurveTo(x, y + s * 0.78, x - s * 0.07, y + s * 0.7); q.quadraticCurveTo(x - s * 0.1, y + s * 0.56, x, y + s * 0.36); q.closePath(); }); Quill.fill(c, F, '#fffdf0'); Quill.ink(c, F, lw * 0.6, '#c9762e', { seed: 2, wob: 0.05 }); }
    Quill.lines(c, [[x - s * 0.13, y + s * 0.26, x - s * 0.15, y + s * 0.8], [x + s * 0.13, y + s * 0.26, x + s * 0.15, y + s * 0.8], [x - s * 0.2, y + s * 0.53, x + s * 0.2, y + s * 0.53]], s * 0.032, a_(ink, 0.9), { wob: 0.05 }); Quill.ink(c, G, lw, ink, { seed: 3, wob: 0.06 });
    for (const p of [[[-0.12, 0.07], [0.12, 0.07], [0.29, 0.23], [-0.29, 0.23]], [[-0.27, 0.81], [0.27, 0.81], [0.31, 0.99], [-0.31, 0.99]]]) { const P = poly(p.map(q => [x + q[0] * s, y + q[1] * s])); Quill.fill(c, P, IRON); Quill.lines(c, [[x + p[1][0] * s * 0.6, y + p[1][1] * s + s * 0.03, x + p[2][0] * s * 0.8, y + p[2][1] * s - s * 0.03]], s * 0.05, 'rgba(236,206,160,0.6)', { a: 0.2, b: 0.3, wob: 0.05 }); Quill.shade(c, P, ink, { k: 0.5, gap: clamp(s * 0.06, 1.6, 2.6), a: 0.5 }); Quill.ink(c, P, lw, ink, { seed: 5, wob: 0.06 }); }
  };
  A.bolt = (c, x, y, r) => { const P = Quill.path(g => g.ellipse(x, y, r, r, 0, 0, TAU)); Quill.fill(c, P, IRON); c.fillStyle = 'rgba(240,214,170,0.6)'; circleOn(c, x + r * 0.3, y - r * 0.34, r * 0.3); c.fill(); Quill.ink(c, P, clamp(r * 0.34, 0.5, 1.2), ink_(IRON), { wob: 0.05 }); };
  A.trestle = (c, x, y, w, h, seed = 1, o = {}) => {
    const R = B.rng(seed + 61), wood = hexOf(o.wood || WOOD), t = o.t || Math.max(8, w * 0.085), k = '#2a2024';
    QB.beam(c, x - w / 2 - t * 0.2, y - h * 0.98 + t * 0.6, x - w / 2 + t * R(-0.3, 0.1), y + 4, t, mix(wood, k, 0.14), seed); QB.beam(c, x + w / 2 + t * 0.2, y - h * 0.98 + t * 0.6, x + w / 2 - t * R(-0.3, 0.1), y + 4, t, wood, seed + 1);
    QB.beam(c, x - w / 2 + t * 0.4, y - h + t * 4, x - w / 2 + t * 3.6, y - h + t * 0.9, t * 0.62, mix(wood, k, 0.2), seed + 3); QB.beam(c, x + w / 2 - t * 0.4, y - h + t * 4, x + w / 2 - t * 3.6, y - h + t * 0.9, t * 0.62, mix(wood, k, 0.1), seed + 4);
    QB.beam(c, x - w / 2 - t * 1.4, y - h + t * 0.5 + R(-2, 2), x + w / 2 + t * 1.4, y - h + t * 0.5 + R(-2, 2), t * 1.15, mix(wood, '#e2c08a', 0.14), seed + 2);
    for (const u of [-1, 1]) for (const v of [0.28, 0.8]) A.bolt(c, x + u * w / 2, y - h + t * v, Math.max(1, t * 0.11)); if (h > 120) for (const u of [-1, 1]) A.matrix(c, x + u * w / 2, y + 5, t * 2.4, '#6d5c4a', seed + 6 + u);
  };
  // the wheel a rope runs over: iron rim, wooden spokes
  A.wheel = (c, x, y, r, seed = 1) => {
    const ring = (r0, r1) => Quill.path(g => { g.ellipse(x, y, r0, r0, 0, 0, TAU); g.moveTo(x + r1, y); for (let i = 1; i <= 48; i++) g.lineTo(x + Math.cos(-i / 48 * TAU) * r1, y + Math.sin(-i / 48 * TAU) * r1); g.closePath(); }), ink = ink_(IRON), lw = clamp(r * 0.02, 0.8, 2.2);
    for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + seed, p = q => [x + Math.cos(a) * q, y + Math.sin(a) * q]; QB.beam(c, ...p(r * 0.12), ...p(r * 0.9), r * 0.075, i & 1 ? '#7c5c42' : '#8f6e4e', i + 2); }
    c.fillStyle = '#5a4d45'; c.beginPath(); c.arc(x, y, r, 0, TAU); c.arc(x, y, r * 0.86, 0, TAU, true); c.fill(); { const L = [], D = []; for (let i = 0; i < 40; i++) { const a = i / 40 * TAU, q = -Math.sin(a) * 0.85 + Math.cos(a) * 0.53; (q > 0.1 ? L : D).push([x + Math.cos(a) * r * 0.88, y + Math.sin(a) * r * 0.88, x + Math.cos(a + 0.05) * r * 0.98, y + Math.sin(a + 0.05) * r * 0.98]); } Quill.lines(c, D, r * 0.02, a_(ink, 0.6), { wob: 0.1 }); Quill.lines(c, L, r * 0.022, 'rgba(236,206,160,0.5)', { wob: 0.1 }); }
    for (const q of [1, 0.93, 0.86]) Quill.ink(c, Quill.path(g => g.ellipse(x, y, r * q, r * q, 0, 0, TAU)), q === 0.93 ? lw * 0.6 : lw, ink, { seed: 3 + q * 10 | 0, wob: 0.2 }); void ring;
    for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + seed; A.bolt(c, x + Math.cos(a) * r * 0.93, y + Math.sin(a) * r * 0.93, Math.max(0.8, r * 0.022)); } const P = Quill.path(g => g.ellipse(x, y, r * 0.17, r * 0.17, 0, 0, TAU)); Quill.form(c, P, IRON, { w: lw, seed: 4 }); A.bolt(c, x, y, r * 0.06);
  };
  // an ore cart, wheels on y: iron tub, hoops, rivets, rust, a heap of what it carries
  A.cart = (c, x, y, s, o = {}) => {
    const w = s, h = s * 0.5, wr = s * 0.13, top = y - wr * 1.7 - h, ink = ink_('#5d4a42'), lw = clamp(s * 0.016, 0.8, 2.2), R = B.rng(77); c.save(); c.translate(x, 0);
    if (o.load && Array.isArray(o.load)) { for (let i = 0; i < 9; i++) QB.rock(c, (i - 4) * w * 0.105, top + h * 0.16, s * (0.2 + (i * 29 % 10) / 90), { mid: ['#75685c', '#8b7a66', '#625850'][i % 3] }, i + 2); for (let i = 0; i < 7; i++) A.crystal(c, (i - 3) * w * 0.125, top + h * 0.22, s * (0.26 + (i * 37 % 10) / 44), (i - 3) * 0.19, o.load[i % o.load.length], i + 3, {}); }
    Quill.fill(c, Quill.path(g => g.roundRect(-w * 0.43, y - wr * 1.95, w * 0.86, wr * 0.75, 3)), '#3c332f'); Quill.ink(c, Quill.path(g => g.roundRect(-w * 0.43, y - wr * 1.95, w * 0.86, wr * 0.75, 3)), lw, ink, { wob: 0.1 });
    const P = Quill.path(g => { g.moveTo(-w * 0.52, top); g.lineTo(w * 0.52, top); g.lineTo(w * 0.4, top + h); g.quadraticCurveTo(0, top + h * 1.12, -w * 0.4, top + h); g.closePath(); }), q = Quill.cut(c, P), g0 = q.createLinearGradient(-w / 2, 0, w / 2, 0); g0.addColorStop(0, '#43373a'); g0.addColorStop(0.4, '#6d5b53'); g0.addColorStop(0.78, '#a48a72'); g0.addColorStop(1, '#776356'); q.fillStyle = g0; q.fillRect(-w, top - 2, w * 2, h * 1.3);
    Quill.dabs(q, [-w / 2, top, w, h * 1.1], ['#a35f34', '#54474a', '#8f7a68', '#b0703c', '#4a3a38'], Math.round(clamp(s * 0.9, 20, 160)), { size: [s * 0.04, s * 0.14], ang: 1.3, turn: 0.5, a: 0.42, seed: 5 });
    const D = [], L = []; for (let i = 0; i < 12; i++) { const X = R(-0.46, 0.46) * w, Y = top + R(0.1, 0.5) * h; D.push([X, Y, X * 0.97 + R(-1, 1), Y + R(0.2, 0.5) * h]); } for (const u of [-0.32, 0, 0.32]) { D.push([u * w * 1.1 - s * 0.018, top, u * w * 0.86 - s * 0.018, top + h * 1.1], [u * w * 1.1 + s * 0.018, top, u * w * 0.86 + s * 0.018, top + h * 1.1]); L.push([u * w * 1.1, top + 3, u * w * 0.86, top + h * 1.06]); } Quill.lines(q, L, s * 0.028, '#8d7867', { wob: 0.1 }); Quill.lines(q, D, clamp(s * 0.009, 0.6, 1.3), a_(ink, 0.7), { wob: 0.3, seed: 3, a: 0.1, b: 0.4 });
    Quill.hatch(q, [-w / 2, top, w, h * 1.15], { gap: clamp(s * 0.022, 2, 3.6), len: s * 0.09, w: clamp(s * 0.007, 0.6, 1.1), ang: -0.95, col: ink, a: 0.6, dens: (X, Y) => clamp(0.55 - X / w * 1.1 + (Y - top) / h * 0.35 - 0.35, 0, 0.9), seed: 6 }); Quill.glue(q); Quill.ink(c, P, lw * 1.15, ink, { seed: 4, wob: 0.2 });
    for (const u of [-0.32, 0, 0.32]) for (const v of [0.2, 0.55, 0.88]) A.bolt(c, u * w * (1.1 - 0.24 * v), top + h * v, Math.max(0.8, s * 0.011));
    const E = Quill.path(g => g.roundRect(-w * 0.56, top - s * 0.045, w * 1.12, s * 0.09, s * 0.03)); Quill.fill(c, E, '#83705f'); Quill.lines(c, [[-w * 0.5, top - s * 0.018, w * 0.52, top - s * 0.02]], s * 0.02, 'rgba(255,234,196,0.6)', { a: 0.2, b: 0.1 }); Quill.lines(c, [[-w * 0.53, top + s * 0.026, w * 0.5, top + s * 0.026]], s * 0.018, a_(ink, 0.6), {}); Quill.ink(c, E, lw, ink, { seed: 7, wob: 0.15 });
    if (!o.noWheels) for (const u of [-0.27, 0.27]) A.cartWheel(c, u * w, y - wr, wr, 0.4); c.restore();
  };
  A.cartWheel = (c, x, y, r, a) => { const ink = ink_('#3c3432'), E = q => Quill.path(g => g.ellipse(x, y, r * q, r * q, 0, 0, TAU)); Quill.fill(c, E(1), '#564a45'); Quill.fill(c, E(0.74), '#241d1e'); const L = []; for (let i = 0; i < 5; i++) { const b = a + i / 5 * TAU; L.push([x, y, x + Math.cos(b) * r * 0.78, y + Math.sin(b) * r * 0.78]); } Quill.lines(c, L, r * 0.24, ink, { a: 1, b: 1, wob: 0, even: 1 }); Quill.lines(c, L, r * 0.14, '#83726a', { a: 1, b: 1, wob: 0, even: 1 }); Quill.shade(c, E(1), ink, { k: 0.5, gap: clamp(r * 0.12, 1.6, 3), a: 0.5 }); c.strokeStyle = 'rgba(240,214,170,0.55)'; c.lineWidth = r * 0.07; c.beginPath(); c.arc(x, y, r * 0.88, -1.4, 0.1); c.stroke(); for (const q of [1, 0.75]) Quill.ink(c, E(q), clamp(r * 0.07, 0.6, 1.8), ink, { seed: 3, wob: 0.06 }); Quill.fill(c, E(0.24), '#a08a74'); Quill.ink(c, E(0.24), clamp(r * 0.06, 0.5, 1.4), ink, { wob: 0.05 }); };
  // rails on sleepers along y = f(x)
  A.rails = (c, x0, x1, f, s = 1) => {
    for (let x = Math.ceil(x0 / 26) * 26; x < x1; x += 26) { const y = f(x), a = Math.atan2(f(x + 6) - f(x - 6), 12), P = Quill.path(g => g.rect(-7, -3, 14.5, 8.6 * s)), h = hash(x, 7); c.save(); c.translate(x, y + 5 * s); c.rotate(a); Quill.fill(c, P, h & 1 ? '#7d5c40' : '#6d4f38'); Quill.lines(c, [[-6, -1.4, 6.5, -1.6]], 1.2, 'rgba(255,226,180,0.5)', { a: 0.2, b: 0.3 }); Quill.lines(c, [[-6, 1.6, 5, 1.4], [-4, 3.8, 7, 3.6]], 0.7, a_('#2a1d18', 0.7), { wob: 0.2, seed: h % 50 }); Quill.ink(c, P, 1, '#2a1d18', { seed: h % 60, wob: 0.3 }); c.restore(); }
    const q = d => { const L = []; for (let x = x0; x <= x1 + 8; x += 8) L.push(x, f(x) + d * s); return L; }; Quill.line(c, q(0.5), 6.4 * s, '#231c1f', { a: 1, b: 1, wob: 0.1, even: 1 }); Quill.line(c, q(0.2), 3.9 * s, '#8b7f7a', { a: 1, b: 1, wob: 0.1, even: 1 }); Quill.line(c, q(-1), 1.2 * s, '#e9dcc6', { a: 1, b: 1, wob: 0.15 });
  };
  A.chainOn = (c, x0, y0, x1, y1, s, sag = 0) => { const n = Math.max(2, Math.round(Math.hypot(x1 - x0, y1 - y0) / (s * 0.78))), at = v => [x0 + (x1 - x0) * v, y0 + (y1 - y0) * v + sag * 4 * v * (1 - v)]; c.lineCap = 'round'; for (let i = 0; i < n; i++) { const a = at(i / n), b = at((i + 1.34) / n), q = [a[0], a[1], b[0], b[1]]; if (i & 1) { Quill.lines(c, [q], s * 0.36, '#241d1e', { a: 1, b: 1, even: 1, wob: 0 }); Quill.lines(c, [q], s * 0.16, '#96867a', { a: 1, b: 1, even: 1, wob: 0 }); } else { const P = Quill.path(g => g.ellipse((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, Math.hypot(b[0] - a[0], b[1] - a[1]) * 0.52, s * 0.36, Math.atan2(b[1] - a[1], b[0] - a[0]), 0, TAU)); P.on(c); c.strokeStyle = '#241d1e'; c.lineWidth = s * 0.3; c.stroke(); c.strokeStyle = '#7d7068'; c.lineWidth = s * 0.15; c.stroke(); } } };
  A.ropeOn = (c, x0, y0, x1, y1, t, sag = 0, col = '#b08e5e') => { const n = 14, L = []; for (let i = 0; i <= n; i++) { const v = i / n; L.push(x0 + (x1 - x0) * v, y0 + (y1 - y0) * v + sag * 4 * v * (1 - v)); } const o = { a: 1, b: 1, even: 1, wob: 0.1, smooth: true }; Quill.line(c, L, t, ink_(col), o); Quill.line(c, L, t * 0.66, col, o); const S = [], l = Math.hypot(x1 - x0, y1 - y0), m = Math.round(l / Math.max(2.4, t * 0.9)), a = Math.atan2(y1 - y0, x1 - x0); for (let i = 0; i < m; i++) { const v = (i + 0.5) / m, X = x0 + (x1 - x0) * v, Y = y0 + (y1 - y0) * v + sag * 4 * v * (1 - v); S.push([X + Math.cos(a - 2.3) * t * 0.36, Y + Math.sin(a - 2.3) * t * 0.36, X + Math.cos(a + 0.84) * t * 0.36, Y + Math.sin(a + 0.84) * t * 0.36]); } Quill.lines(c, S, clamp(t * 0.16, 0.5, 1.2), a_(ink_(col), 0.75), { wob: 0 }); };
  // a miner's board with a sign burnt in: 'up' jump, 'down' duck, 'cross' strike here, 'left' / 'right'
  A.sign = (c, x, y, kind, s, col = '#c9a468') => { const P = poly([[x - s * 0.5, y - s * 0.4], [x + s * 0.48, y - s * 0.43], [x + s * 0.52, y + s * 0.4], [x - s * 0.47, y + s * 0.42]]); QB.boards(c, x - s * 0.5, y - s * 0.42, s, s * 0.84, col, 5, { row: s * 0.28, nails: 1 }); Quill.ink(c, P, clamp(s * 0.035, 0.9, 2.2), ink_(col), { wob: 0.3 }); const k = s * 0.24, m = { up: [[x - k, y + k * 0.5, x, y - k * 0.7, x + k, y + k * 0.5]], down: [[x - k, y - k * 0.5, x, y + k * 0.7, x + k, y - k * 0.5]], left: [[x + k * 0.5, y - k, x - k * 0.7, y, x + k * 0.5, y + k]], right: [[x - k * 0.5, y - k, x + k * 0.7, y, x - k * 0.5, y + k]], cross: [[x - k, y - k, x + k, y + k], [x + k, y - k, x - k, y + k]] }[kind] || []; Quill.lines(c, m, s * 0.13, '#3a2018', { a: 0.3, b: 0.3, wob: 0.2 }); Quill.lines(c, m, s * 0.07, '#a43c26', { a: 0.3, b: 0.3, wob: 0.2 }); };
  // a pickaxe: its head up, the handle along a
  A.pick = (c, x, y, s, a = 0, gold) => { c.save(); c.translate(x, y); c.rotate(a); QB.beam(c, 0, s * 0.42, 0, -s * 0.44, s * 0.085, '#9a7047', 4); const P = Quill.path(g => { g.moveTo(-s * 0.42, -s * 0.2); g.quadraticCurveTo(-s * 0.24, -s * 0.5, 0, -s * 0.49); g.quadraticCurveTo(s * 0.26, -s * 0.5, s * 0.45, -s * 0.22); g.quadraticCurveTo(s * 0.22, -s * 0.38, 0, -s * 0.36); g.quadraticCurveTo(-s * 0.22, -s * 0.37, -s * 0.42, -s * 0.2); g.closePath(); }), col = gold ? '#d9a440' : '#8b8c8c'; Quill.fill(c, P, col); Quill.lines(c, [[-s * 0.3, -s * 0.34, 0, -s * 0.455, s * 0.32, -s * 0.37]], s * 0.032, gold ? '#fff0b8' : '#eef0ea', { smooth: true, a: 0.3, b: 0.3 }); Quill.shade(c, P, ink_(col), { k: 0.5, gap: 1.8, a: 0.5 }); Quill.ink(c, P, clamp(s * 0.03, 0.7, 1.8), ink_(col), { wob: 0.1 }); c.restore(); };

  Quill.pens(A, ['crystal', 'matrix', 'bunch', 'stalactite', 'face', 'floor', 'roof', 'wall', 'column', 'pillar', 'post', 'fall', 'lake', 'shroom', 'halo', 'lantern', 'bolt', 'trestle', 'wheel', 'cart', 'cartWheel', 'rails', 'chainOn', 'ropeOn', 'sign', 'pick']);

  /* ---------- small live things ---------- */
  const sprite = (key, r, paint, k) => artSprite('c39' + key, r * 2, r * 2, r, r, c => { const u = Quill.pure; Quill.pure = true; try { paint(Quill.raw(c)); } finally { Quill.pure = u; } }, k);
  A.sprite = sprite;
  const glowPic = col => sprite('glow' + col, 64, c => { const g = c.createRadialGradient(0, 0, 0, 0, 0, 64); g.addColorStop(0, a_(col, 0.8)); g.addColorStop(0.3, a_(col, 0.3)); g.addColorStop(1, a_(col, 0)); c.fillStyle = g; c.fillRect(-64, -64, 128, 128); });
  A.glow = (x, y, r, col, al = 0.5) => { const sp = glowPic(col), c = Quill.raw(ctx); if (sp.width < 2) return; c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha *= al * 0.62; c.drawImage(sp, x - r, y - r, r * 2, r * 2); c.restore(); };
  // a four-pointed twinkle
  A.twinkle = (x, y, r, turn = 0, col = '#fffdf0') => { const c = Quill.raw(ctx); c.save(); c.translate(x, y); if (turn) c.rotate(turn); c.fillStyle = col; c.beginPath(); for (let i = 0; i < 8; i++) { const q = i & 1 ? r * 0.17 : r; c.lineTo(Math.cos(i * TAU / 8) * q, Math.sin(i * TAU / 8) * q); } c.fill(); c.restore(); };
  // a cut gem, turned `k` (-1..1) towards the light
  const cutGem = (c, r, k, col) => {
    const w = r * (0.86 + 0.14 * Math.abs(k)), tp = -r * 0.42, m = k * w * 0.42, ink = ink_(col), lite = mix(col, '#fff6dc', 0.5), pale = mix(col, '#fffaec', 0.78), dark = mix(col, '#1c2238', 0.42), f = (p, cl) => { c.fillStyle = cl; c.beginPath(); p.forEach(q => c.lineTo(q[0], q[1])); c.closePath(); c.fill(); };
    const a = [-w, tp + r * 0.2], b = [-w * 0.55, -r * 0.86], d = [w * 0.55, -r * 0.86], e = [w, tp + r * 0.2], g = [0, r * 1.02], p = [-w * 0.38 + m * 0.3, tp + r * 0.24], q = [w * 0.38 + m * 0.3, tp + r * 0.24]; f([a, b, p], mix(col, dark, 0.35)); f([b, d, q, p], pale); f([d, e, q], lite); f([a, p, g], dark); f([p, q, g], mix(col, lite, 0.35)); f([q, e, g], mix(col, dark, 0.12));
    const P = poly([a, b, d, e, g]); Quill.hatch(c, [-w, tp + r * 0.2, w * 0.9, r * 1.3], { gap: clamp(r * 0.15, 1.3, 2.6), len: r * 0.5, w: clamp(r * 0.045, 0.4, 0.9), ang: -1.05, col: ink, a: 0.55, dens: (X, Y) => (X < p[0] + (Y - p[1]) / (g[1] - p[1]) * (g[0] - p[0]) && Y < g[1] - 1 && X > a[0] + (Y - a[1]) / (g[1] - a[1]) * w + 1 ? 0.8 : 0), seed: 3 });
    Quill.lines(c, [[...a, ...p, ...q, ...e], [...b, ...p, ...g], [...d, ...q, ...g]], clamp(r * 0.06, 0.5, 1.1), a_(ink, 0.8), { wob: 0.04, a: 0.05, b: 0.05 }); Quill.lines(c, [[b[0] + r * 0.2, b[1] + r * 0.12, d[0] - r * 0.16, d[1] + r * 0.1]], clamp(r * 0.09, 0.6, 1.4), '#fffdf2', { a: 0.3, b: 0.3, wob: 0 }); Quill.ink(c, P, clamp(r * 0.12, 0.9, 2.2), ink, { seed: 2, wob: 0.06 });
  };
  A.cutGem = (c, x, y, r, k, col) => { c.save(); c.translate(x, y); cutGem(Quill.raw(c), r, k, col); c.restore(); };
  const gemPic = (col, n, R0) => sprite('gem' + col + n + '_' + R0, R0 * 1.3, c => cutGem(c, R0, n / 3, col), R0 > 12 ? undefined : 2);
  A.gem = (x, y, r, t, col = A.GEM.gold, o = {}) => {
    const yy = y + Math.sin(t * 2.6 + x * 0.03) * 2.5, n = Math.round(Math.cos(t * 2.2 + x * 0.02) * 3), R0 = r > 12 ? 20 : 11, sp = gemPic(col, n, R0); if (o.glow !== 0) A.glow(x, yy, r * 2.6, col, 0.5);
    ctx.save(); ctx.translate(x, yy); ctx.scale(r / R0, r / R0); blitSprite(sp, 0, 0); ctx.restore();
    const q = (t * 0.7 + x * 0.013) % 2.4; if (q < 0.4) A.twinkle(x + r * 0.45, yy - r * 0.72, Math.sin(q / 0.4 * Math.PI) * r * 0.8, q * 2);
  };
  // dust: a rag of cloud with a pen line round it, thinning out as it grows. t: 0..1 its life
  A.puff = (x, y, r, t, col = '#c9b594', seed = 1) => { if (t >= 1) return; const n = seed % 4, sp = sprite('puff' + col + n, 40, c => { // (a small cloud: lobes round a middle, one outline, curls inside)
      const R = B.rng(n * 5 + 3), ink = ink_(col), m = 6 + (n & 1), L = [[0, 0, 19]], C = []; for (let i = 0; i < m; i++) { const a = i / m * TAU + R(-0.2, 0.2), d = R(14, 20); L.push([Math.cos(a) * d, Math.sin(a) * d * 0.84, R(8.5, 13)]); }
      c.strokeStyle = a_(ink, 0.62); c.lineWidth = 2.6; for (const [X, Y, q] of L) { circleOn(c, X, Y, q); c.stroke(); } c.fillStyle = col; for (const [X, Y, q] of L) { circleOn(c, X, Y, q); c.fill(); }
      c.save(); c.beginPath(); for (const [X, Y, q] of L) { c.moveTo(X + q, Y); c.arc(X, Y, q, 0, TAU); } c.clip(); const g = c.createLinearGradient(12, -26, -10, 28); g.addColorStop(0, a_(mix(col, '#fffbee', 0.75), 0.85)); g.addColorStop(0.5, a_(col, 0)); g.addColorStop(1, a_(mix(col, ink, 0.5), 0.55)); c.fillStyle = g; c.fillRect(-40, -40, 80, 80);
      for (const [X, Y, q] of L.slice(1)) { const a = Math.atan2(Y, X) + Math.PI, p = []; for (let k = 0; k <= 5; k++) { const b = a - 1 + k * 0.3; p.push(X + Math.cos(b) * q * 0.86, Y + Math.sin(b) * q * 0.86); } C.push(p); } Quill.lines(c, C, 1.1, a_(ink, 0.4), { smooth: true, wob: 0.2, a: 0.2, b: 0.5, seed: n }); Quill.hatch(c, [-36, 2, 60, 34], { gap: 3.4, len: 9, w: 0.8, ang: -0.9, col: ink, a: 0.3, dens: (X, Y) => clamp((Y - X * 0.5) / 40, 0, 0.7), seed: n + 2 }); c.restore(); }); const u = 0.35 + 0.65 * Math.sqrt(t), c = Quill.raw(ctx); c.save(); c.globalAlpha *= 0.9 * Math.pow(1 - t, 0.7); c.translate(x, y); c.rotate((seed % 7 - 3) * 0.12 + t * 0.35); c.scale(r / 30 * u, r / 30 * u); ctx.globalAlpha = c.globalAlpha; blitSprite(sp, 0, 0); c.restore(); };
  // a mushroom to land on: its cap's middle at 0, 0, pressed flat by `squash` (A.spring gives it, t0 = when it was hit)
  const caps = new Map(); A.spring = (t0, now) => { const u = now - (t0 || -9); return u > 0 && u < 1.2 ? Math.exp(-u * 4.5) * Math.cos(u * 22) : 0; };
  A.springShroom = (key, s, pal, seed, squash = 0, k = 1.3) => {
    let q = caps.get(key); if (!q) { const cv = document.createElement('canvas'); cv.width = cv.height = 4; q = A.shroom(cv.getContext('2d'), 0, 0, s, pal, seed); caps.set(key, q); }
    ctx.save(); ctx.translate(-q.x, 0); ctx.scale(1 + squash * 0.12, 1 - squash * 0.3); ctx.translate(0, -q.top); Lens.pic('cs' + key, 0, 0, [q.x - q.w * 0.6 - 20, q.top - 20, q.x + q.w * 0.6 + 20, 24], c => A.shroom(c, 0, 0, s, pal, seed), k); ctx.restore(); return q;
  };
  /* What flies about when something breaks, drawn like the rest and kept in the level's own coordinates (st.pfx):
       A.fx.dust(st, x, y, { n, r, col, v })     rags of dust          A.fx.bits(st, x, y, { n, cols, v })  splinters of crystal, chips of stone
       A.fx.hit(st, x, y, { r, col })            a star of strokes     A.fx.ring(st, x, y, { r, col })      a ring that runs outwards
       A.fx.drops(st, x, y, { n, v, col })       drops of water        A.fx.boom(st, x, y, k, cols)         all of it: something big broke
     A.fx.tick(st, dt) in the step, A.fx.draw(st) between Lens.apply() and restore() */
  const rnd = k => (Math.random() * 2 - 1) * k, bitArt = (col, k) => sprite('bit' + col + k, 16, c => { const R = B.rng(k * 7 + 3), n = 3 + k % 3, p = []; for (let i = 0; i < n; i++) { const a = i / n * TAU + R(-0.3, 0.3), q = i ? R(5, 9) : 13; p.push([Math.cos(a) * q, Math.sin(a) * q]); } const P = poly(p), ink = ink_(col), m = [R(-1, 1), R(-1, 1)]; Quill.fill(c, P, col); p.forEach((a, i) => { const b = p[(i + 1) % n]; c.fillStyle = i % 2 ? mix(col, '#fff6dc', 0.5) : mix(col, ink, 0.3); c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.lineTo(m[0], m[1]); c.fill(); }); Quill.ink(c, P, 1.5, ink, { seed: k, wob: 0.1 }); }, 1.6);
  const starArt = col => sprite('star' + col, 64, c => { const p = [], R = B.rng(11); for (let i = 0; i < 22; i++) { const a = i / 22 * TAU + R(-0.05, 0.05), q = i & 1 ? R(17, 25) : R(38, 60); p.push([Math.cos(a) * q, Math.sin(a) * q]); } const P = poly(p), ink = ink_(mix(col, '#7a4a28', 0.4)); Quill.fill(c, P, col); const g = Quill.cut(c, P), L = []; for (let i = 0; i < 40; i++) { const a = R(0, TAU), q = R(14, 26); L.push([Math.cos(a) * q, Math.sin(a) * q, Math.cos(a) * (q + 16), Math.sin(a) * (q + 16)]); } Quill.lines(g, L, 1.2, a_(ink, 0.5), { wob: 0.2, seed: 3 }); const h = g.createRadialGradient(0, 0, 0, 0, 0, 34); h.addColorStop(0, '#fffdf2'); h.addColorStop(0.5, 'rgba(255,253,242,0.8)'); h.addColorStop(1, 'rgba(255,253,242,0)'); g.fillStyle = h; g.fillRect(-40, -40, 80, 80); Quill.glue(g); Quill.ink(c, P, 2, ink, { seed: 5, wob: 0.3 }); }, 2);
  // for a level's pictures() (js/painters.js): the gems in every turn and what flies about, before the first one is wanted.
  // glows, stars: the colours of a level's own; big: gems of the larger size, too
  A.smalls = ({ glows = [], stars = [], big = false } = {}) => { for (const col of A.GEMS) { glowPic(col); for (let n = -3; n <= 3; n++) for (const R0 of big ? [11, 20] : [11]) gemPic(col, n, R0); } for (const q of glows) glowPic(q); for (const q of ['#ffe08a', ...stars]) starArt(q); };
  A.fx = {
    add(st, o) { const L = st.pfx || (st.pfx = []); if (L.length > 260) L.splice(0, 40); L.push(Object.assign({ t: 0, T: 0.6, vx: 0, vy: 0, a: 0, va: 0, g: 0 }, o)); },
    dust(st, x, y, { n = 5, r = 26, col = '#c9b594', v = 60, w = 20, T = 0.7 } = {}) { for (let i = 0; i < n; i++) this.add(st, { k: 'dust', x: x + rnd(w), y: y + rnd(w * 0.5), vx: rnd(v), vy: -Math.random() * v * 0.7, r: r * (0.6 + Math.random() * 0.6), col, n: Math.floor(Math.random() * 4), T: T * (0.7 + Math.random() * 0.6), drag: 2 }); },
    bits(st, x, y, { n = 10, cols = [A.GEM.teal, A.GEM.ice], v = 320, w = 14, s = 11, g = 1100, a = 0, sp = TAU } = {}) { for (let i = 0; i < n; i++) { const q = a - Math.PI / 2 + rnd(sp / 2), u = v * (0.35 + Math.random() * 0.75); this.add(st, { k: 'bit', x: x + rnd(w), y: y + rnd(w), vx: Math.cos(q) * u, vy: Math.sin(q) * u, g, a: Math.random() * 6, va: rnd(12), r: s * (0.5 + Math.random() * 0.8), col: cols[Math.floor(Math.random() * cols.length)], n: i % 4, T: 0.7 + Math.random() * 0.5 }); } },
    hit(st, x, y, { r = 50, col = '#ffe08a' } = {}) { this.add(st, { k: 'hit', x, y, r, col, a: Math.random() * 6, T: 0.26 }); },
    ring(st, x, y, { r = 80, col = '#f4ecd0', T = 0.5 } = {}) { this.add(st, { k: 'ring', x, y, r, col, T }); },
    drops(st, x, y, { n = 8, v = 260, col = '#d9ece6', w = 14, a = 0, sp = 2 } = {}) { for (let i = 0; i < n; i++) { const q = a - Math.PI / 2 + rnd(sp / 2), u = v * (0.4 + Math.random() * 0.7); this.add(st, { k: 'drop', x: x + rnd(w), y: y + rnd(4), vx: Math.cos(q) * u, vy: Math.sin(q) * u, g: 900, r: 2 + Math.random() * 3, col, T: 0.45 + Math.random() * 0.35 }); } },
    boom(st, x, y, k = 1, cols = ['#8f7a5e', '#a98b68', '#6b5a4a'], dust = '#c9b594') { this.hit(st, x, y, { r: 78 * k }); this.dust(st, x, y, { n: Math.round(9 * k), r: 46 * k, v: 210 * k, w: 34 * k, col: dust, T: 0.9 }); this.bits(st, x, y, { n: Math.round(12 * k), cols, v: 460 * Math.sqrt(k), s: 13 }); },
    tick(st, dt) { const L = st.pfx; if (!L || !L.length) return; for (const q of L) { q.t += dt; q.vy += q.g * dt; if (q.drag) { const d = Math.exp(-q.drag * dt); q.vx *= d; q.vy *= d; } q.x += q.vx * dt; q.y += q.vy * dt; q.a += q.va * dt; } st.pfx = L.filter(q => q.t < q.T); },
    draw(st) {
      const L = st.pfx; if (!L || !L.length) return; const c = Quill.raw(ctx);
      for (const q of L) { const u = q.t / q.T; if (q.k === 'dust') A.puff(q.x, q.y, q.r, u, q.col, q.n);
        else if (q.k === 'bit') { ctx.save(); ctx.translate(q.x, q.y); ctx.rotate(q.a); const z = q.r / 12 * Math.min(1, (1 - u) * 4); ctx.scale(z, z); blitSprite(bitArt(q.col, q.n), 0, 0); ctx.restore(); }
        else if (q.k === 'hit') { ctx.save(); ctx.translate(q.x, q.y); ctx.rotate(q.a); const z = q.r / 60 * (0.55 + 0.45 * Math.min(1, u * 4)); ctx.scale(z, z); ctx.globalAlpha *= Math.min(1, (1 - u) * 2.5); blitSprite(starArt(q.col), 0, 0); ctx.restore(); }
        else if (q.k === 'ring') { const r = q.r * (0.25 + 0.75 * Math.sqrt(u)); c.save(); c.globalAlpha *= (1 - u) * 0.95; for (const [w, col] of [[7, '#2a2320'], [4, q.col]]) { c.strokeStyle = col; c.lineWidth = w * (1 - u * 0.6); c.beginPath(); for (let i = 0; i <= 40; i++) { const a = i / 40 * TAU, z = r * (1 + Math.sin(a * 5 + 1) * 0.025); c.lineTo(q.x + Math.cos(a) * z, q.y + Math.sin(a) * z * 0.86); } c.stroke(); } c.restore(); }
        else { const s = Math.hypot(q.vx, q.vy) || 1, l = q.r * (1 + Math.min(2.4, s / 180)), dx = q.vx / s, dy = q.vy / s, z = q.r * Math.min(1, (1 - u) * 3); for (const [m, col] of [[1.35, 'rgba(38,58,66,0.8)'], [1, q.col]]) { c.fillStyle = col; c.beginPath(); c.moveTo(q.x - dx * l * m, q.y - dy * l * m); c.quadraticCurveTo(q.x - dy * z * m, q.y + dx * z * m, q.x + dx * z * m, q.y + dy * z * m); c.quadraticCurveTo(q.x + dy * z * m, q.y - dx * z * m, q.x - dx * l * m, q.y - dy * l * m); c.fill(); } } }
    },
  };
  { const old = K.tickFx; K.tickFx = (st, dt) => { if (old) old(st, dt); A.fx.tick(st, dt); }; }
  // the big arrows that say "this way, now": n of them on their way in direction a, at 0, 0
  A.chevrons = (x, y, s, a, t, col = '#eec46a', n = 3) => { const c = Quill.raw(ctx); c.save(); c.translate(x, y); c.rotate(a); c.lineJoin = c.lineCap = 'round'; for (let i = 0; i < n; i++) { c.save(); c.translate((i - (n - 1) / 2) * s * 1.15, 0); c.globalAlpha *= 0.35 + 0.6 * Math.max(0, Math.sin(t * 8 - i * 1.1)); for (const [w, cl] of [[0.44, '#2a2018'], [0.27, col]]) { c.strokeStyle = cl; c.lineWidth = s * w; c.beginPath(); c.moveTo(-s * 0.3, -s * 0.85); c.lineTo(s * 0.34, 0); c.lineTo(-s * 0.3, s * 0.85); c.stroke(); } c.restore(); } c.restore(); };
  // how a mushroom of that size turns out, without a picture: { x, top, w, hem }, and the size whose foot is d below its cap
  A.shroomOf = (s, pal, seed) => { const cv = document.createElement('canvas'); cv.width = cv.height = 2; return A.shroom(cv.getContext('2d'), 0, 0, s, pal, seed); };
  A.shroomFor = (d, pal, seed) => { let s = d * 0.8; for (let i = 0; i < 4; i++) s *= d / -A.shroomOf(s, pal, seed).top; return Math.round(s); };
  const asCam = (camX, up, z, fn) => { const keep = [Cam.on, Cam.x, Cam.y, Cam.z, G.camX]; G.camX = camX; Cam.on = true; Cam.z = z; Cam.x = camX; Cam.y = Cam.mapH() - H / z - up; fn(); [Cam.on, Cam.x, Cam.y, Cam.z, G.camX] = keep; };
  A.scene = (name, camX, up = 0, z = 1) => asCam(camX, up, z, () => Backdrop.draw(name));
  A.front = (name, camX, up = 0, z = 1) => asCam(camX, up, z, () => { for (const q of Backdrop.get(name).front) Backdrop.strip(q); });
})();
