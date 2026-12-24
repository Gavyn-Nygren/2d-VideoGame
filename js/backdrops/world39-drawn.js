/* Pip & Bo - The backdrops of World 39 (Crystal Caverns) as a pen and a brush draw them (Dec 2026): five rooms under one mountain,
   composed like the plates of an old book of travels underground. Everything in them stands on, hangs from or grows out of rock.
   What they are drawn with is in js/levels/world39/cave-art.js (CAVE.art) and js/levels/world14/dino-land.js (DPEN).
     c39mine     the great hollow of the old mine: galleries in its far wall, the winding wheel, timber (39-1, 39-3)
     c39crystal  the Crystal Cavern, with day falling in through a crack far up (39-1, 39-3)
     c39grove    the mushroom wood and its two waterfalls (39-3)
     c39deep     the ember rooms at the bottom: basalt, and a river of fire a long way off (39-3)
     c39hall     the golem's hall: pillars somebody built, stairs, a lake (39-1, 39-2, 39-4) */
'use strict';

(() => {
  const A = CAVE.art, G_ = A.GEM, P_ = A.ROCK, mix = (a, b, t) => hexOf(qMix(hexOf(a), hexOf(b), t)), a_ = (c, a) => rgbaOf(hexOf(c), a), raw = c => Quill.raw(c), ridge = (s, w, y, amp, n) => Brush.ridge(s, w, y, amp, n);
  // rock with air in front of it
  const haze = (p, col, k) => { const m = (c, q = k) => mix(c, col, q); return { lit: m(p.lit), mid: m(p.mid), dark: m(p.dark, k * 0.85), rim: m(p.rim, k * 0.4), o: Object.assign({}, p.o, { warm: m(p.o.warm, k * 0.3), cool: m(p.o.cool, k * 0.85), tints: p.o.tints.map(t => m(t)), moss: p.o.moss && m(p.o.moss, k * 0.8) }) }; };
  // a dark room with its far light in it, brushed in
  const room = (c, w, h, stops, lights, cols, seed) => { let g = c.createLinearGradient(0, 0, 0, h); for (const [k, col] of stops) g.addColorStop(k, col); c.fillStyle = g; c.fillRect(0, 0, w, h); for (const [x, y, r, col, al] of lights) { g = c.createRadialGradient(x * w, y * h, 0, x * w, y * h, r); g.addColorStop(0, a_(col, al)); g.addColorStop(0.5, a_(col, al * 0.42)); g.addColorStop(1, a_(col, 0)); c.fillStyle = g; c.fillRect(0, 0, w, h); }
    const R = Brush.rng(seed); for (let i = 0; i < 190; i++) { const l = R(60, 280); c.save(); c.translate(R(0, w), R(0, h)); c.rotate(R(-0.6, 0.4)); c.globalAlpha = R(0.07, 0.22); c.drawImage(Quill.stamp(R.pick(cols), 1 + i % 4), -l / 2, -l * 0.1, l, l * 0.2); c.restore(); } c.globalAlpha = 1; };
  // day coming down through a crack: slabs of light, one over the other
  const shaft = (c, x, y0, y1, w0, w1, lean, col, al) => { for (let k = 0; k < 22; k++) { const u = k / 21 * 2 - 1, g = c.createLinearGradient(x, y0, x + lean, y1), a = al * 0.1 * (1 - u * u * 0.8); g.addColorStop(0, a_(col, a * 1.5)); g.addColorStop(0.7, a_(col, a * 0.6)); g.addColorStop(1, a_(col, 0)); c.fillStyle = g; c.beginPath(); c.moveTo(x + u * w0 - w0 * 0.5, y0); c.lineTo(x + u * w0 + w0 * 0.5, y0); c.lineTo(x + lean + u * w1 + w1 * 0.35, y1); c.lineTo(x + lean + u * w1 - w1 * 0.35, y1); c.fill(); } };
  const pool = (c, x, y, r, col, al) => { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, a_(col, al)); g.addColorStop(1, a_(col, 0)); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); };
  // stones along a roof (or standing on a floor)
  const teeth = (c, p, R, w, f, n, len, wid, pal, up) => { for (let i = 0; i < n; i++) { const x = (i + R(0.1, 0.9)) / n * w, l = R(len[0], len[1]), q = Math.max(9, l * R(wid[0], wid[1])), s = R.int(1, 9999); p(x, q * 1.4, X => A.stalactite(c, X, f(x) + (up ? 14 : -16), up ? -l - 14 : l + 16, q, pal, s)); } };
  const strew = (R, p, w, f, n, half, rows, pick) => { const L = []; for (let i = 0; i < n; i++) L.push([(i + R(0.05, 0.95)) / n * w, R(rows[0], rows[1]), i, R.int(1, 9999)]); L.sort((a, b) => a[1] - b[1]); for (const [x, d, i, s] of L) p(x, half, X => pick(X, f(x) + d, i, Brush.rng(s), s)); };
  const at = (air, fn) => DrawnKit.at(air, (c, w, h, R, p) => fn(raw(c), w, h, R, p));
  const place = (name, def) => { Backdrop.scene(name + '*', def); Backdrop.scene(name, def); };

  /* ---------- timber and ways cut into a wall ---------- */
  // the mouth of a gallery: a hole, its frame, a lamp on the lintel if somebody still lights it
  const mouth = (c, x, y, s, lit, wood, seed) => {
    const w = s * 0.72, P = Quill.path(g => { g.moveTo(x - w / 2, y); g.lineTo(x - w * 0.47, y - s * 0.62); g.quadraticCurveTo(x - w * 0.4, y - s * 0.92, x, y - s * 0.95); g.quadraticCurveTo(x + w * 0.4, y - s * 0.92, x + w * 0.47, y - s * 0.62); g.lineTo(x + w / 2, y); g.closePath(); }), g = c.createRadialGradient(x + w * 0.05, y - s * 0.4, 0, x, y - s * 0.4, s * 0.8); if (lit) pool(c, x, y - s * 0.36, s * 1.5, '#ffc878', 0.3);
    g.addColorStop(0, lit ? '#c98a4a' : '#2a2122'); g.addColorStop(0.5, lit ? '#5d3c2a' : '#1d1719'); g.addColorStop(1, '#141013'); c.fillStyle = g; P.on(c); c.fill(); Quill.ink(c, P, 1.4, hexOf(Quill.inkOf('#4a3a30', Quill.air)), { seed, wob: 0.4 });
    const t = s * 0.1; QB.beam(c, x - w * 0.5, y + 2, x - w * 0.44, y - s * 0.86, t, mix(wood, '#2a2024', 0.15), seed); QB.beam(c, x + w * 0.5, y + 2, x + w * 0.44, y - s * 0.86, t, wood, seed + 1); QB.beam(c, x - w * 0.66, y - s * 0.88, x + w * 0.66, y - s * 0.9, t * 1.2, mix(wood, '#e2c08a', 0.14), seed + 2); if (lit) A.lantern(c, x + w * 0.12, y - s * 0.82, s * 0.24);
  };
  const ladder = (c, x, y0, y1, w, wood, seed) => { for (let y = y0 + w * 0.4; y < y1 - 2; y += w * 0.5) QB.beam(c, x - w * 0.5, y, x + w * 0.5, y + (seed & 1 ? 0.6 : -0.6), w * 0.13, mix(wood, '#e2c08a', 0.12), Math.round(y)); for (const d of [-1, 1]) QB.beam(c, x + d * w * 0.5, y0 - w * 0.5, x + d * w * 0.5, y1, w * 0.17, wood, seed + d); };
  // a plank way on brackets let into the wall
  const walk = (c, x0, x1, y, s, wood, seed) => { for (let x = x0 + s * 0.3; x < x1; x += s * 0.95) { QB.beam(c, x, y + s * 0.5, x + s * 0.24, y + s * 0.06, s * 0.09, mix(wood, '#2a2024', 0.25), seed + x); QB.beam(c, x, y + s * 0.02, x, y - s * 0.34, s * 0.06, mix(wood, '#2a2024', 0.1), seed + x + 1); } QB.beam(c, x0, y - s * 0.33, x1, y - s * 0.31, s * 0.05, wood, seed + 4); QB.boards(c, x0, y, x1 - x0, s * 0.12, mix(wood, '#e2c08a', 0.1), seed, { row: s * 0.12 }); };

  Object.assign(A, { mouth, ladder, walk, room, shaft, pool, haze }); // (the shaft of 39-1 is built of the same)

  /* ---------- the old mine ---------- */
  place('c39mine', {
    sky(c0, w, h) { const c = raw(c0), u = Quill.pure; Quill.pure = true; room(c, w, h, [[0, '#1d1719'], [0.4, '#47352c'], [0.7, '#86643f'], [1, '#33251f']], [[0.68, 0.52, 430, '#f0c07c', 0.5], [0.16, 0.44, 300, '#b98550', 0.34]], ['#5a4334', '#2b2020', '#9a744c', '#3d2d28'], 5); shaft(c, w * 0.7, -10, h * 0.7, 40, 120, -110, '#ffe2ae', 0.45); Quill.pure = u; },
    layers: [
      { par: 0.05, w: 1.5, tall: 60, paint: at(0.42, (c, w, h, R, p) => {
        const pal = haze(P_.mine, '#8f8574', 0.4), f = ridge(6, w, 176, 34, 4), q = ridge(9, w, 46, 34, 4), wood = '#a07c54'; teeth(c, p, R, w, q, 16, [26, 96], [0.3, 0.42], pal); A.roof(c, w, q, pal, 4); A.floor(c, w, h, f, pal, 3);
        // three storeys of galleries in the far wall, ladders from one to the next
        const rows = [[262, 62, 5], [352, 70, 5], [446, 80, 4]]; rows.forEach(([y, s, n], j) => { for (let i = 0; i < n; i++) { const x = (i + 0.24 + j * 0.31 + R(0, 0.24)) / n * w % w, sd = R.int(1, 90), lit = (i + j) % 2 === 0; p(x, 150, X => { walk(c, X - s * 1.25, X + s * 1.1, y, s * 0.62, wood, sd); mouth(c, X, y, s, lit, wood, sd); if (j) ladder(c, X + s * 0.86, y - 88, y, 13, wood, sd); if (i % 2) for (const k of [0, 1]) QB.barrel(c, X - s * (0.82 + k * 0.26), y, 16, { wood: '#8a6a4a' }); }); } });
        const g = c.createLinearGradient(0, 330, 0, 540); g.addColorStop(0, 'rgba(150,126,98,0)'); g.addColorStop(1, 'rgba(96,78,62,0.6)'); c.fillStyle = g; c.fillRect(0, 330, w, 220);
      }) },
      { par: 0.14, w: 1.7, tall: 80, paint: at(0.18, (c, w, h, R, p) => {
        const pal = haze(P_.mine, '#6e5240', 0.24), f = ridge(16, w, 442, 24, 4), q = ridge(19, w, 40, 30, 4), wood = '#7d5f44';
        for (const [u, wd, s] of [[0.06, 120, 3], [0.56, 150, 8]]) p(w * u, wd, X => A.post(c, X, -90, f(w * u) + 26, wd, pal, s));
        // the winding wheel on its frame: one end of the rope goes up through the roof, the other down the shaft behind the heap
        p(w * 0.3, 190, X => { const y0 = f(w * 0.3) + 10, y = 208; A.ropeOn(c, X - 80, y - 8, X - 176, -70, 4); A.ropeOn(c, X + 87, y, X + 87, y0 + 6, 4); QB.beam(c, X - 2, y + 6, X - 104, y0 + 8, 17, mix(wood, '#2a2024', 0.2), 2); A.wheel(c, X, y, 90, 0.2); QB.beam(c, X + 4, y - 4, X + 112, y0 + 8, 19, wood, 3); QB.beam(c, X - 66, y0 - 76, X + 82, y0 - 78, 13, mix(wood, '#e2c08a', 0.1), 5); for (let i = 0; i < 9; i++) QB.rock(c, X + 60 + i * 9, y0 + 8, 30 + i % 3 * 9, { mid: i & 1 ? '#7a6450' : '#8a735a' }, i + 3); A.bolt(c, X, y, 7); });
        for (const [u, hh, s] of [[0.12, 250, 4], [0.46, 236, 6], [0.72, 262, 2], [0.88, 240, 9]]) p(w * u, 130, X => { const y = f(w * u) + 8; A.trestle(c, X, y, 136, hh, s, { wood, t: 14 }); A.lantern(c, X + 24, y - hh + 20, 25); });
        for (const [u, s] of [[0.2, 62], [0.63, 78], [0.97, 54]]) p(w * u, s, X => A.bunch(c, X, f(w * u) + 8, s, u > 0.5 ? G_.gold : G_.teal, 5 + (u * 20 | 0), { dim: 0.18, n: 6, stone: '#77624d' }));
        teeth(c, p, R, w, q, 13, [30, 90], [0.32, 0.46], pal); A.roof(c, w, q, pal, 14); A.floor(c, w, h, f, pal, 13); strew(R, p, w, f, 26, 40, [2, 20], (X, y, i, Q) => QB.rock(c, X, y, Q(14, 38), { mid: Q.pick(['#7d6853', '#6c5746', '#8d7659']) }, i));
      }) },
      { par: 0.3, w: 2, tall: 90, paint: at(0.03, (c, w, h, R, p) => {
        const pal = P_.mine, f = ridge(26, w, 482, 18, 4), q = ridge(29, w, 4, 22, 4), wood = '#8a6647'; teeth(c, p, R, w, q, 15, [30, 96], [0.32, 0.44], pal);
        for (let i = 0; i < 4; i++) { const x = (i + 0.5) / 4 * w, s = R.int(1, 99); p(x, 200, X => { A.trestle(c, X, f(x) + 10, 214, 420, s, { wood, t: 24 }); A.lantern(c, X + (i & 1 ? 40 : -46), f(x) - 382, 38); }); }
        A.roof(c, w, q, pal, 24); A.floor(c, w, h, f, pal, 23);
        const xc = w * 0.36, rl = x => f(((x % w) + w) % w) + 3; A.rails(c, -40, w + 40, rl, 1.1); p(xc, 250, X => { A.cart(c, X, rl(xc) - 1, 118, { load: [G_.teal, G_.gold, G_.ice] }); }); p(w * 0.86, 80, X => { const y = f(w * 0.86) + 7; QB.barrel(c, X - 34, y, 56, {}); QB.crate(c, X + 24, y, 50, {}); QB.crate(c, X + 18, y - 49, 38, {}); A.pick(c, X + 62, y - 28, 66, 0.34); });
        strew(R, p, w, f, 18, 50, [24, 40], (X, y, i, Q) => (i % 6 === 2 ? A.bunch(c, X, y, Q(26, 46), i & 1 ? G_.gold : G_.teal, i + 5, { n: 5, stone: '#77624d' }) : QB.rock(c, X, y, Q(18, 48), { mid: Q.pick(['#7d6853', '#6c5746', '#8d7659']) }, i)));
      }) },
    ],
    front: [{ par: 1.5, w: 3, blur: 2.6, paint: at(0, (c, w, h, R, p) => { for (let i = 0; i < 5; i++) { const x = (i + R(0.1, 0.9)) / 5 * w, s = R(80, 130), sd = R.int(1, 999); p(x, s * 1.4, X => { QB.rock(c, X, h + 40, s * 1.5, { mid: '#33282a' }, sd); if (i & 1) QB.beam(c, X - 70, h + 16, X + 76, h - 26, 22, '#4a372a', sd); }); } }) }],
  });

  /* ---------- the Crystal Cavern ---------- */
  place('c39crystal', {
    sky(c0, w, h) { const c = raw(c0), u = Quill.pure; Quill.pure = true; room(c, w, h, [[0, '#122029'], [0.42, '#2c4f58'], [0.7, '#5c8a88'], [1, '#1d3540']], [[0.63, 0.56, 430, '#cfe6d2', 0.5], [0.16, 0.66, 320, '#d8b98a', 0.24]], ['#3f646a', '#1b2f3a', '#7ba19a', '#2c4850'], 9); shaft(c, w * 0.66, -10, h * 0.92, 34, 110, -90, '#f2f6de', 1); shaft(c, w * 0.34, -10, h * 0.8, 14, 60, -70, '#e2f0e2', 0.6); Quill.pure = u; },
    layers: [
      { par: 0.05, w: 1.5, tall: 60, paint: at(0.44, (c, w, h, R, p) => {
        const pal = haze(P_.crystal, '#8fb3ac', 0.44), f = ridge(5, w, 404, 38, 5), q = ridge(8, w, 74, 54, 4), cols = [G_.teal, G_.ice, G_.teal, G_.gold, G_.rose].map(k => mix(k, '#9fc0b8', 0.42));
        for (let i = 0; i < 5; i++) { const x = (i + R(0.2, 0.8)) / 5 * w, s = R.int(1, 99); p(x, 60, X => A.column(c, X, q(x) - 30, f(x) + 16, R(50, 90), pal, s)); }
        for (let i = 0; i < 9; i++) { const x = (i + R(0.1, 0.9)) / 9 * w, s = R(120, 250), sd = R.int(1, 999), l = R(-0.42, 0.42), col = R.pick(cols); p(x, s * 0.8, X => { A.crystal(c, X, f(x) + 16, s, l, col, sd, { w: 0.24 }); A.crystal(c, X + s * 0.16, f(x) + 16, s * 0.6, l + 0.4, col, sd + 1, { w: 0.26 }); A.crystal(c, X - s * 0.18, f(x) + 16, s * 0.5, l - 0.44, col, sd + 2, { w: 0.26 }); A.matrix(c, X, f(x) + 14, s * 0.6, '#8fa39a', sd % 90); }); }
        teeth(c, p, R, w, q, 26, [30, 140], [0.24, 0.36], pal); A.roof(c, w, q, pal, 4); A.floor(c, w, h, f, pal, 3); DrawnKit.mist(c, w, 380, 500, '#a9c8bc', 0.42);
      }) },
      { par: 0.13, w: 1.7, tall: 80, paint: at(0.2, (c, w, h, R, p) => {
        const pal = haze(P_.crystal, '#5f8d8c', 0.26), f = ridge(15, w, 436, 32, 4), q = ridge(18, w, 40, 48, 4);
        for (let i = 0; i < 4; i++) { const x = (i + R(0.2, 0.8)) / 4 * w, s = R.int(1, 99), wd = R(90, 150); p(x, wd, X => A.column(c, X, q(x) - 40, f(x) + 14, wd, pal, s)); }
        for (let i = 0; i < 10; i++) { const x = (i + R(0, 1)) / 10 * w, s = R(100, 220), sd = R.int(1, 999), col = [G_.teal, G_.rose, G_.ice, G_.teal, G_.gold][i % 5]; p(x, s, X => A.bunch(c, X, f(x) + 10, s, col, sd, { dim: 0.1, n: 7, stone: '#5f7270' })); }
        for (let i = 0; i < 6; i++) { const x = (i + R(0.1, 0.8)) / 6 * w, s = R(60, 130), sd = R.int(1, 999), col = [G_.teal, G_.gold, G_.rose][i % 3]; p(x, s, X => { c.save(); c.translate(X, q(x) - 4); c.scale(1, -1); A.bunch(c, 0, 0, s, col, sd, { dim: 0.12, n: 5, stone: 0 }); c.restore(); }); }
        teeth(c, p, R, w, q, 24, [30, 130], [0.22, 0.34], pal); A.roof(c, w, q, pal, 14); A.floor(c, w, h, f, pal, 13); strew(R, p, w, f, 20, 40, [4, 22], (X, y, i, Q) => QB.rock(c, X, y, Q(16, 44), { mid: Q.pick(['#5f7a7e', '#4f6870', '#728a84']), moss: i % 3 ? null : '#6f9a80' }, i));
      }) },
      { par: 0.28, w: 2, tall: 90, paint: at(0.03, (c, w, h, R, p) => {
        const pal = P_.crystal, f = ridge(25, w, 480, 24, 4), q = ridge(28, w, 6, 32, 4);
        for (let i = 0; i < 3; i++) { const x = (i + R(0.2, 0.8)) / 3 * w, s = R.int(1, 99), wd = R(130, 190); p(x, wd, X => A.column(c, X, q(x) - 50, f(x) + 14, wd, pal, s)); }
        for (let i = 0; i < 8; i++) { const x = (i + R(0, 1)) / 8 * w, s = R(90, 180), sd = R.int(1, 999), col = [G_.teal, G_.gold, G_.rose, G_.ice, G_.green][i % 5]; p(x, s * 1.2, X => A.bunch(c, X, f(x) + 10, s, col, sd, { n: 7, alt: G_.ice, stone: '#4f646a' })); }
        teeth(c, p, R, w, q, 20, [34, 130], [0.22, 0.34], pal); A.roof(c, w, q, pal, 24); A.floor(c, w, h, f, pal, 23); teeth(c, p, R, w, f, 12, [18, 60], [0.36, 0.5], pal, true); strew(R, p, w, f, 22, 40, [6, 24], (X, y, i, Q) => (i % 5 === 1 ? A.shroom(c, X, y, Q(26, 54), { cap: A.CAPS[i % 5] }, i) : QB.rock(c, X, y, Q(18, 46), { mid: Q.pick(['#4c6670', '#5a757a', '#3f5866']), moss: i % 3 ? null : '#5d8f80' }, i)));
      }) },
    ],
    front: [{ par: 1.5, w: 3, blur: 2.6, paint: at(0, (c, w, h, R, p) => { for (let i = 0; i < 6; i++) { const x = (i + R(0.1, 0.9)) / 6 * w, s = R(80, 140), sd = R.int(1, 999), col = [G_.teal, G_.gold, G_.rose][i % 3]; p(x, s * 1.4, X => { A.bunch(c, X + s * 0.2, h + 22, s, col, sd, { dim: 0.5, n: 5, stone: 0 }); QB.rock(c, X, h + 40, s * 1.4, { mid: '#22343c' }, sd); }); } }) }],
    live(t, k, at2) { if (k !== 1) return; for (let i = 0; i < 24; i++) { const q = at2((i * 263) % (W * 1.7), 130 + (i * 97) % 320), u = Math.sin(t * (0.7 + i % 4 * 0.3) + i * 2.4); if (!q.on || u < 0.78) continue; A.twinkle(q.x, q.y, (u - 0.78) / 0.22 * 4.2); } },
  });

  /* ---------- the mushroom wood ---------- */
  place('c39grove', {
    sky(c0, w, h) { const c = raw(c0), u = Quill.pure; Quill.pure = true; room(c, w, h, [[0, '#121f20'], [0.42, '#2b4d44'], [0.72, '#6d9474'], [1, '#22382f']], [[0.42, 0.6, 440, '#e2ecb8', 0.5], [0.86, 0.5, 300, '#d9a98a', 0.22]], ['#3e6352', '#1b2f2b', '#86a87e', '#2c4a40'], 13); shaft(c, w * 0.5, -10, h * 0.9, 30, 100, -80, '#f6f4d0', 1); shaft(c, w * 0.22, -10, h * 0.8, 14, 56, -60, '#eaf4d4', 0.6); Quill.pure = u; },
    layers: [
      { par: 0.05, w: 1.5, tall: 60, paint: at(0.42, (c, w, h, R, p) => {
        const pal = haze(P_.grove, '#94b48c', 0.42), f = ridge(7, w, 410, 32, 4), q = ridge(10, w, 58, 44, 4);
        for (const u of [0.2, 0.68]) p(w * u, 70, X => { A.fall(c, X, q(w * u) - 12, f(w * u) + 16, 22, u * 10 | 0, { lite: '#f6f8ea', mid: '#b9d0c4' }); });
        for (let i = 0; i < 15; i++) { const x = (i + R(0, 1)) / 15 * w, s = R(90, 210), sd = R.int(1, 999), col = mix(A.CAPS[i % 5], '#9db994', 0.4); if (Math.abs(x - w * 0.2) < 60 || Math.abs(x - w * 0.68) < 60) continue; p(x, s * 0.6, X => A.shroom(c, X, f(x) + 12, s, { cap: col, gill: '#dfe8c8', stem: '#b9c4a0' }, sd)); }
        teeth(c, p, R, w, q, 18, [24, 100], [0.24, 0.38], pal); A.roof(c, w, q, pal, 4); A.floor(c, w, h, f, pal, 3); DrawnKit.mist(c, w, 380, 500, '#b4ccA6'.toLowerCase(), 0.42);
      }) },
      { par: 0.13, w: 1.7, tall: 80, paint: at(0.17, (c, w, h, R, p) => {
        const pal = haze(P_.grove, '#5f8a68', 0.24), f = ridge(17, w, 444, 28, 4), q = ridge(20, w, 28, 36, 4);
        for (let i = 0; i < 24; i++) { const x = R(0, w), l = R(50, 200), sd = R.int(1, 99); p(x, 12, X => { const y = q(x) - 8; Quill.line(c, [X, y, X + 7, y + l * 0.5, X + 1, y + l], 2, hexOf(Quill.inkOf('#5a5a3c', Quill.air)), { smooth: true, wob: 0.3, seed: sd, a: 0.1, b: 0.7 }); for (let k = 0.24; k < 1; k += 0.13) QB.leaf(c, X + 5, y + l * k, 11, (k * 10 | 0) & 1 ? 0.5 : 2.5, '#7f9a5a', sd + k * 9); }); }
        for (let i = 0; i < 9; i++) { const x = (i + R(0.1, 0.9)) / 9 * w, s = R(190, 340), sd = R.int(1, 999), col = mix(A.CAPS[(i * 2) % 5], '#5f8a68', 0.18); p(x, s * 0.6, X => A.shroom(c, X, f(x) + 12, s, { cap: col }, sd)); }
        A.roof(c, w, q, pal, 14); A.floor(c, w, h, f, pal, 13); strew(R, p, w, f, 30, 50, [4, 24], (X, y, i, Q, s) => (i % 3 === 0 ? QB.fern(c, X, y, Q(26, 50), { leaf: '#5f8c56' }, i) : i % 3 === 1 ? A.shroom(c, X, y, Q(26, 60), { cap: A.CAPS[i % 5] }, s) : QB.rock(c, X, y, Q(16, 40), { mid: '#64785f', moss: '#7b9c50' }, i)));
      }) },
      { par: 0.3, w: 2, tall: 90, paint: at(0.02, (c, w, h, R, p) => {
        const pal = P_.grove, f = ridge(27, w, 484, 22, 4), q = ridge(30, w, 0, 24, 4); teeth(c, p, R, w, q, 14, [30, 100], [0.26, 0.4], pal);
        for (let i = 0; i < 6; i++) { const x = (i + R(0.1, 0.9)) / 6 * w, s = R(220, 400), sd = R.int(1, 999); p(x, s * 0.6, X => A.shroom(c, X, f(x) + 12, s, { cap: A.CAPS[i % 5] }, sd)); }
        A.roof(c, w, q, pal, 24); A.floor(c, w, h, f, pal, 23); QB.grass(c, 0, w, x => f(((x % w) + w) % w) + 2, 10, ['#3a5c38', '#5c7f45', '#88a85a'], 4);
        strew(R, p, w, f, 44, 60, [4, 26], (X, y, i, Q, s) => (i % 3 === 0 ? QB.fern(c, X, y, Q(30, 64), { leaf: '#5c8a4e' }, i) : i % 3 === 1 ? A.shroom(c, X, y, Q(24, 76), { cap: A.CAPS[i % 5] }, s) : QB.rock(c, X, y, Q(18, 50), { mid: '#56684f', moss: '#7b9c50' }, i)));
      }) },
    ],
    front: [{ par: 1.5, w: 3, blur: 2.6, paint: at(0, (c, w, h, R, p) => { for (let i = 0; i < 7; i++) { const x = (i + R(0.1, 0.9)) / 7 * w, s = R(90, 140), sd = R.int(1, 999); p(x, s, X => { if (i % 2) QB.fern(c, X, h + 16, s, { leaf: '#2c4a3a' }, sd); else A.shroom(c, X, h + 40, s, { cap: ['#2c5552', '#6a3444', '#6d4c2c'][i % 3], gill: '#8f9a7c', stem: '#4f5a48' }, sd); }); } }) }],
    live(t, k) { if (k !== 1) return; for (let i = 0; i < 26; i++) { const x = ((i * 137 + Math.sin(t * 0.3 + i) * 40 - G.camX * (0.1 + i % 3 * 0.06)) % (W + 40) + W + 40) % (W + 40) - 20, y = 90 + ((i * 71 - t * (7 + i % 5 * 3)) % 400 + 400) % 400; A.glow(x, y, 5 + i % 3 * 2, i % 4 ? '#e6f0b0' : '#f0d0a0', 0.55 + 0.4 * Math.sin(t * 2 + i)); } },
  });

  /* ---------- the ember rooms ---------- */
  // six-sided pillars of old lava, one beside the other, x being the middle of the row
  const basalt = (c, x, y, w, hs, pal, seed) => { const R = Brush.rng(seed), n = hs.length, k = w / n, ink = hexOf(Quill.inkOf(pal.mid, Quill.air)); hs.forEach((hh, i) => { const x0 = x - w / 2 + i * k, t = y - hh, e = k * 0.2, body = Quill.path(g => { g.moveTo(x0, y + 30); g.lineTo(x0, t); g.lineTo(x0 + k, t); g.lineTo(x0 + k, y + 30); g.closePath(); }), g = c.createLinearGradient(x0, 0, x0 + k, 0), b = mix(pal.mid, pal.o.tints[i % 3], 0.5); g.addColorStop(0, mix(b, pal.dark, 0.6)); g.addColorStop(0.34, mix(b, pal.dark, 0.46)); g.addColorStop(0.35, b); g.addColorStop(0.72, mix(b, pal.lit, 0.3)); g.addColorStop(0.73, mix(b, pal.rim, 0.36)); g.addColorStop(1, mix(b, pal.lit, 0.4)); c.fillStyle = g; body.on(c); c.fill();
    const cut = Quill.cut(c, body); Quill.dabs(cut, [x0, t, k, hh + 30], [mix(b, pal.lit, 0.5), mix(b, pal.dark, 0.4), b], Math.round(hh * k / 260) + 4, { size: [k * 0.3, k * 0.8], ang: 1.5, turn: 0.3, a: 0.4, seed: seed + i }); const L = []; for (let yy = t + R(14, 34); yy < y + 20; yy += R(18, 46)) L.push([x0, yy, x0 + k * 0.35, yy + 2, x0 + k * 0.72, yy + 2, x0 + k, yy - 1]); Quill.lines(cut, L, 1, a_(ink, 0.55), { wob: 0.3, seed }); Quill.hatch(cut, [x0, t, k * 0.36, hh + 30], { gap: 2.8, len: 9, w: 0.7, col: ink, a: 0.5, dens: 0.6, seed: seed + i }); Quill.glue(cut); Quill.lines(c, [[x0 + k * 0.35, t, x0 + k * 0.35, y + 26], [x0 + k * 0.72, t, x0 + k * 0.72, y + 26]], 0.9, a_(ink, 0.6), { wob: 0.3, seed: seed + i }); Quill.ink(c, body, 1.4, ink, { seed: seed + i, wob: 0.3 });
    const top = Quill.path(g => { g.moveTo(x0, t); g.lineTo(x0 + k * 0.28, t - e); g.lineTo(x0 + k * 0.76, t - e); g.lineTo(x0 + k, t); g.lineTo(x0 + k * 0.72, t + e * 0.7); g.lineTo(x0 + k * 0.35, t + e * 0.7); g.closePath(); }); Quill.fill(c, top, mix(b, pal.rim, 0.42)); Quill.ink(c, top, 1.2, ink, { seed: seed + i + 9, wob: 0.2 }); }); };
  place('c39deep', {
    sky(c0, w, h) { const c = raw(c0), u = Quill.pure; Quill.pure = true; room(c, w, h, [[0, '#1c1216'], [0.4, '#4d2a2a'], [0.7, '#9a4f34'], [0.86, '#d98a48'], [1, '#5c2c26']], [[0.52, 0.84, 520, '#f6c680', 0.55], [0.88, 0.5, 280, '#c8683c', 0.28]], ['#6d3a30', '#2a181b', '#b9693f', '#43262a'], 17); Quill.pure = u; },
    layers: [
      { par: 0.05, w: 1.5, tall: 60, paint: at(0.36, (c, w, h, R, p) => {
        const pal = haze(P_.deep, '#c07a50', 0.38), f = ridge(8, w, 416, 26, 4), q = ridge(11, w, 66, 46, 4), fire = { lite: '#ffdf98', mid: '#dc7f36', ink: '#7a3018', foam: '#f2b066' };
        for (const u of [0.14, 0.5, 0.8]) p(w * u, 70, X => { pool(c, X, f(w * u), 130, '#ffd48a', 0.4); A.fall(c, X, q(w * u) - 12, f(w * u) + 16, 19, u * 10 | 0, fire); });
        for (let i = 0; i < 18; i++) { const x = (i + R(0, 0.9)) / 18 * w, l = R(50, 210), wd = l * R(0.34, 0.5), sd = R.int(1, 9999); if ([0.14, 0.5, 0.8].some(u => Math.abs(x - w * u) < 44)) continue; p(x, wd, X => A.stalactite(c, X, f(x) + 16, -l, wd, pal, sd)); }
        teeth(c, p, R, w, q, 20, [24, 120], [0.24, 0.38], pal); A.roof(c, w, q, pal, 4); A.floor(c, w, h, f, pal, 3); DrawnKit.mist(c, w, 390, 500, '#e0a060', 0.4);
      }) },
      { par: 0.14, w: 1.7, tall: 80, paint: at(0.15, (c, w, h, R, p) => {
        const pal = haze(P_.deep, '#8a4a38', 0.2), f = ridge(18, w, 454, 24, 4), q = ridge(21, w, 32, 38, 4);
        for (let i = 0; i < 3; i++) { const x = (i + R(0.2, 0.8)) / 3 * w, s = R.int(1, 99), wd = R(100, 160); p(x, wd, X => A.column(c, X, q(x) - 40, f(x) + 14, wd, pal, s)); }
        for (let g = 0; g < 6; g++) { const x = (g + R(0.1, 0.9)) / 6 * w, m = R(110, 220), sd = R.int(1, 99), hs = [0.36, 0.7, 1, 0.84, 0.5, 0.26].map(k => k * m * R(0.85, 1.15)); p(x, 100, X => basalt(c, X, f(x) + 8, 150, hs, pal, sd)); }
        for (let i = 0; i < 6; i++) { const x = (i + R(0, 1)) / 6 * w, s = R(56, 120), sd = R.int(1, 999); p(x, s, X => A.bunch(c, X, f(x) + 10, s, [G_.amber, G_.gold, '#c9553f'][i % 3], sd, { dim: 0.1, n: 6, stone: '#6c4a43' })); }
        teeth(c, p, R, w, q, 18, [30, 120], [0.24, 0.36], pal); A.roof(c, w, q, pal, 14); A.floor(c, w, h, f, pal, 13); strew(R, p, w, f, 22, 40, [4, 22], (X, y, i, Q) => QB.rock(c, X, y, Q(16, 42), { mid: Q.pick(['#6c4a43', '#84594c', '#573c3e']) }, i));
      }) },
      { par: 0.3, w: 2, tall: 90, paint: at(0.02, (c, w, h, R, p) => {
        const pal = P_.deep, f = ridge(28, w, 488, 20, 4), q = ridge(31, w, 0, 26, 4);
        for (let g = 0; g < 4; g++) { const x = (g + R(0.1, 0.9)) / 4 * w, m = R(90, 170), sd = R.int(1, 99), hs = [0.3, 0.62, 1, 0.8, 0.44].map(k => k * m * R(0.85, 1.15)); p(x, 130, X => basalt(c, X, f(x) + 8, 190, hs, pal, sd)); }
        for (let i = 0; i < 7; i++) { const x = (i + R(0, 1)) / 7 * w, s = R(70, 160), sd = R.int(1, 999); p(x, s, X => A.bunch(c, X, f(x) + 10, s, [G_.amber, G_.gold, '#c9553f', G_.amber][i % 4], sd, { n: 6, alt: G_.gold, stone: '#5d423e' })); }
        teeth(c, p, R, w, q, 16, [34, 110], [0.24, 0.38], pal); A.roof(c, w, q, pal, 24); A.floor(c, w, h, f, pal, 23); teeth(c, p, R, w, f, 10, [20, 74], [0.36, 0.5], pal, true); strew(R, p, w, f, 20, 40, [6, 24], (X, y, i, Q) => QB.rock(c, X, y, Q(18, 46), { mid: Q.pick(['#62443f', '#7a5347', '#4c3538']) }, i));
      }) },
    ],
    front: [{ par: 1.5, w: 3, blur: 2.6, paint: at(0, (c, w, h, R, p) => { for (let i = 0; i < 6; i++) { const x = (i + R(0.1, 0.9)) / 6 * w, s = R(80, 140), sd = R.int(1, 999); p(x, s * 1.4, X => { if (i % 2) A.bunch(c, X, h + 20, s * 0.8, G_.amber, sd, { dim: 0.55, n: 5, stone: 0 }); QB.rock(c, X, h + 42, s * 1.4, { mid: '#38242a' }, sd); }); } }) }],
    live(t, k) { if (k !== 1) return; const c = raw(ctx); c.lineCap = 'round'; for (let i = 0; i < 30; i++) { const x = ((i * 149 + Math.sin(t * 0.9 + i) * 26 - G.camX * 0.2) % (W + 40) + W + 40) % (W + 40) - 20, y = 540 - ((i * 83 + t * (34 + i % 6 * 13)) % 520); c.globalAlpha = clamp((540 - y) / 60, 0, 0.9); c.strokeStyle = i % 3 ? '#ffb45a' : '#ffe2a0'; c.lineWidth = 1.2 + i % 3 * 0.5; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.sin(t + i) * 2.4, y + 4 + i % 3 * 2); c.stroke(); } c.globalAlpha = 1; },
  });

  /* ---------- the golem's hall: pillars somebody built round a lake, day falling in from the shaft ---------- */
  // an arch of cut stones between two pillars
  const vault = (c, x, y, r, t, pal, seed) => { const R = Brush.rng(seed), n = 11, ink = hexOf(Quill.inkOf(pal.mid, Quill.air)); for (let i = 0; i < n; i++) { const a0 = Math.PI + i / n * Math.PI, a1 = Math.PI + (i + 1) / n * Math.PI, o = R(-0.03, 0.03) * t, q = (a, k) => [x + Math.cos(a) * (r + k), y + Math.sin(a) * (r + k)], P = Quill.path(g => { [q(a0, o), q(a0, t + o), q((a0 + a1) / 2, t + o + 1), q(a1, t + o), q(a1, o)].forEach((p, j) => (j ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.closePath(); }); Quill.form(c, P, mix(pal.mid, i === 5 ? pal.rim : pal.o.tints[i % 3], i === 5 ? 0.3 : 0.4), { w: 1.2, seed: seed + i, a: 0.5, shade: 0.6 }); } void ink; };
  const stairs = (c, x, y, w, n, st, pal, seed) => { for (let i = n - 1; i >= 0; i--) { const ww = w * (1 - i * 0.05), Y = y - (i + 1) * st, P = Quill.path(g => g.rect(x - ww / 2, Y, ww, st + 1)); Quill.fill(c, P, mix(pal.mid, pal.dark, 0.2)); Quill.lines(c, [[x - ww / 2 + 2, Y + 1.6, x + ww / 2 - 2, Y + 1.6]], 2, a_(pal.rim, 0.5), { wob: 0.2, seed: i }); Quill.hatch(c, [x - ww / 2, Y + st * 0.4, ww, st * 0.6], { gap: 3, len: 6, w: 0.7, col: hexOf(Quill.inkOf(pal.mid, Quill.air)), a: 0.5, dens: 0.6, seed: seed + i }); Quill.ink(c, P, 1.1, hexOf(Quill.inkOf(pal.mid, Quill.air)), { seed: seed + i, wob: 0.3 }); } };
  place('c39hall', {
    sky(c0, w, h) { const c = raw(c0), u = Quill.pure; Quill.pure = true; room(c, w, h, [[0, '#17242b'], [0.42, '#3a5454'], [0.72, '#84937a'], [0.86, '#b9b184'], [1, '#33443f']], [[0.56, 0.78, 480, '#f0e2b0', 0.5], [0.7, 0.14, 380, '#a9c9ba', 0.3]], ['#4f6a64', '#23353a', '#a3ab88', '#3a5250'], 21); shaft(c, w * 0.6, -10, h * 0.94, 44, 130, -110, '#fff6d6', 1.1); shaft(c, w * 0.3, -10, h * 0.86, 16, 66, -80, '#eef2d8', 0.6); Quill.pure = u; },
    layers: [
      { par: 0.05, w: 1.5, tall: 520, paint: at(0.42, (c, w, h, R, p) => {
        const pal = haze(P_.hall, '#aab496', 0.4), f = ridge(7, w, 424, 14, 4), n = 9; for (const u of [0.24, 0.68]) p(w * u, 50, X => A.fall(c, X, -540, f(w * u) + 18, 24, u * 10 | 0, { lite: '#f8f6e6', mid: '#bccdc0' }));
        for (let i = 0; i < n; i++) if (i % 3 !== 1) { const x = (i + 1) / n * w; p(x, w / n, X => vault(c, X, f((i + 0.5) / n * w) - 156, w / n / 2 - 22, 20, pal, i * 7 + 3)); }
        for (let i = 0; i < n; i++) { const x = (i + 0.5) / n * w; p(x, 60, X => A.pillar(c, X, -520, f(x) + 12, 50, pal, i * 5 + 2, 0.3)); }
        A.floor(c, w, h, f, pal, 3); DrawnKit.mist(c, w, 380, 520, '#c4c8a4', 0.5);
      }) },
      { par: 0.13, w: 1.7, tall: 900, paint: at(0.17, (c, w, h, R, p) => {
        const pal = haze(P_.hall, '#7f927f', 0.22), f = ridge(17, w, 462, 18, 4), lk = { top: '#b9c4a8', mid: '#5f7f7c', low: '#22383f' };
        // the lake goes all the way to the far shore; the pillars stand on their own islands of rock
        c.save(); c.fillStyle = lk.low; A.lake(c, -10, w + 10, 446, h + 20, lk, 5); c.restore();
        for (let i = 0; i < 5; i++) { const x = (i + 0.3 + R(0, 0.4)) / 5 * w, wd = R(88, 122), s = R.int(1, 99), top = i % 3 === 1 ? 462 - R(150, 240) : -900; p(x, wd * 1.4, X => { A.matrix(c, X, 476, wd * 2.2, pal.mid, s); A.pillar(c, X, top, 470, wd, pal, s, 0.6); if (top > 0) { const L = []; for (let k = 0; k < 7; k++) L.push([X - wd * 0.42 + k * wd * 0.14, top + 2]); for (const [a, b] of L) QB.rock(c, a, b + 4, wd * 0.24, { mid: pal.mid, moss: '#7f9a62' }, s + a | 0); } A.matrix(c, X + wd * 0.2, 484, wd * 1.9, mix(pal.mid, pal.lit, 0.3), s + 5); }); }
        for (let i = 0; i < 6; i++) { const x = (i + R(0, 1)) / 6 * w, s = R(50, 110), sd = R.int(1, 999); p(x, s, X => { A.matrix(c, X, 480 + i % 3 * 8, s * 1.7, pal.mid, sd % 90); A.bunch(c, X, 476 + i % 3 * 8, s, [G_.teal, G_.ice, G_.gold][i % 3], sd, { dim: 0.1, n: 6, stone: '#7b867a' }); }); }
      }) },
      { par: 0.29, w: 2, tall: 200, paint: at(0.02, (c, w, h, R, p) => {
        const pal = P_.hall, f = ridge(27, w, 500, 14, 4); p(w * 0.5, 180, X => { const y = f(w * 0.5) + 10, t = y - 65; vault(c, X, t - 150, 66, 34, pal, 5); for (const d of [-1, 1]) A.pillar(c, X + d * 83, t - 152, t + 2, 38, pal, 8 + d, 0.9); stairs(c, X, y, 290, 5, 13, pal, 7); });
        for (let i = 0; i < 9; i++) { const x = (i + R(0.1, 0.9)) / 9 * w, s = R(60, 140), sd = R.int(1, 999); if (Math.abs(x - w * 0.5) < 200) continue; if (i % 3 === 0) p(x, 100, X => { c.save(); c.translate(X, f(x) + 12); c.rotate(R(-0.14, 0.14)); A.pillar(c, 0, -R(90, 180), 0, 76, pal, sd % 90, 0.9); c.restore(); A.matrix(c, X, f(x) + 14, 130, pal.mid, sd % 50); }); else p(x, s, X => A.bunch(c, X, f(x) + 10, s, [G_.teal, G_.ice, G_.gold, G_.teal][i % 4], sd, { n: 6, alt: G_.gold, stone: '#69756c' })); }
        A.floor(c, w, h, f, pal, 23); QB.grass(c, 0, w, x => f(((x % w) + w) % w) + 2, 8, ['#4a5f40', '#6d8b57', '#94a86a'], 5); strew(R, p, w, f, 26, 40, [4, 22], (X, y, i, Q) => (i % 4 === 0 ? QB.fern(c, X, y, Q(24, 44), { leaf: '#66865a' }, i) : QB.rock(c, X, y, Q(18, 46), { mid: Q.pick(['#6b7771', '#7f887a', '#58676a']), moss: i % 2 ? '#7c9a5c' : null }, i)));
      }) },
    ],
    front: [{ par: 1.5, w: 3, blur: 2.6, paint: at(0, (c, w, h, R, p) => { for (let i = 0; i < 5; i++) { const x = (i + R(0.1, 0.9)) / 5 * w, s = R(80, 140), sd = R.int(1, 999); p(x, s * 1.4, X => { if (i % 2) A.bunch(c, X, h + 20, s * 0.8, G_.teal, sd, { dim: 0.55, n: 5, stone: 0 }); QB.rock(c, X, h + 42, s * 1.4, { mid: '#2b383b', moss: '#3c5a40' }, sd); }); } }) }],
    live(t, k) { if (k !== 1) return; for (let i = 0; i < 26; i++) { const x = ((i * 149 + Math.sin(t * 0.7 + i) * 26 - G.camX * 0.2) % (W + 40) + W + 40) % (W + 40) - 20, y = 540 - ((i * 83 + t * (14 + i % 6 * 5)) % 520); A.glow(x, y, 3 + i % 3 * 1.6, i % 3 ? '#fff0c0' : '#cfe8d8', 0.6); } },
  });
})();
