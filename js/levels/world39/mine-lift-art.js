/* Pip & Bo - Level 39-1 Mine Lift Plunge: the picture (CAVE.liftArt), drawn by hand (Dec 2026). The rules are in mine-lift.js.
   World coordinates with the Lens as the camera (Lens.free). From back to front: the painted shaft of the place (WELL below:
   layers that repeat downwards and slide slower than the walls), a belt of rock where two places meet or a stream breaks out,
   the water, the walls (a Crag in DPEN.ground's looks), what sticks out of them, the ropes and the lift with Pip and Bo, bats,
   rocks and pieces, things close to the glass. After the rope snaps: the golem's hall ('c39hall') with its pillars and its
   lake, two chains from the roof, mushrooms on their rocks in the water, and the sleeping golem on the shore.
   Painters are called through `pic` (kept pictures, plain pen: Quill.pure). What is put on live uses Quill.raw. */
'use strict';

(() => {
  const K = CAVE, A = K.art, TAU = Math.PI * 2, B = Brush, G_ = A.GEM, HS = 1.46, mix = (a, b, t) => hexOf(qMix(hexOf(a), hexOf(b), t)), a_ = (c, a) => rgbaOf(hexOf(c), a), raw = () => Quill.raw(ctx), ink_ = (c, a) => hexOf(Quill.inkOf(hexOf(c), a));
  const M = () => MODES.cavelift, ROCKS = ['mine', 'bats', 'wet', 'crystal', 'hall'], WOOD = ['#a5794c', '#8a6442', '#74553b'];
  const rock = (lit, mid, dark, rim, o) => ({ lit, mid, dark, rim, o: Object.assign({ warm: rim, cool: dark, B: 58, W: 42, big: 190 }, o) });
  A.ROCK.bats = rock('#8d95a0', '#565d68', '#14161f', '#dbe2e2', { tints: ['#646a70', '#474f5e', '#6d675f'] }); A.ROCK.wet = rock('#8aa79a', '#4c6a66', '#0f2024', '#d6eedd', { tints: ['#5a7a70', '#3e5a5e', '#667a64'], moss: '#638a58', much: 0.3 });
  for (const [n, top, stone, grass, grass2, more] of [['bats', 'dinoSand', '#9aa0a4', '#8b8c86', '#54565c', {}], ['wet', 'dinoMoss', '#93ad9c', '#6f9a5e', '#2f5242', { moss: '#638a58', much: 0.12 }]]) { const p = A.ROCK[n]; DPEN.LOOKS['c39' + (n === 'wet' ? 'spray' : n)] = Object.assign({ body: 'rock', top, col: p.mid, deep: p.dark, stone, grass, grass2, B: p.o.B, W: p.o.W, big: p.o.big, tints: p.o.tints, warm: p.rim, cool: p.dark }, more); }
  const LOOK = ['c39mine', 'c39bats', 'c39spray', 'c39crystal', 'c39hall'];
  const at = (x, y, fn, rot, k = 1) => { ctx.save(); ctx.translate(x, y); if (rot) ctx.rotate(rot); if (k !== 1) ctx.scale(k, k); fn(); ctx.restore(); };
  const pen = (paint, air = 0) => c => { const u = Quill.pure, a = Quill.air; Quill.pure = true; Quill.air = air; try { paint(Quill.raw(c)); } finally { Quill.pure = u; Quill.air = a; } };
  const pic = (key, box, paint, k = 1.2, air = 0) => Lens.pic('cl' + key, 0, 0, box, pen(paint, air), k);
  const S_ = R => R.int(1, 999);

  /* ---------- the walls ---------- */
  function land(c, areaAt) {
    const F = c.marks.floor, hall = c.marks.open + 40, is = (...k) => q => k.includes(areaAt(q.y)) && q.y < hall, only = (f, paint) => (cc, s, R, q) => { if (f(q)) paint(cc, s, R, q); };
    // something let into the wall at 0, 0; d = 1: it is the left wall
    const side = paint => (cc, s, R, q) => { cc.save(); cc.scale(q.x < 0 ? 1 : -1, 1); paint(cc, s, R, q); cc.restore(); };
    return {
      zoom: 1,
      grow: [
        // the old mine: brackets with lamps, cribs of timber, ends of ladders on their pegs
        { every: 340, side: true, stand: true, box: 170, s: [60, 90], paint: only(is(0), side((cc, s, R) => { const k = R.int(0, 2); if (k === 0) { QB.beam(cc, -22, 0, s * 0.74, -2, 10, WOOD[1], 3); QB.beam(cc, -12, 40, s * 0.48, 4, 7, WOOD[2], 4); A.lantern(cc, s * 0.58, 4, 26); } else if (k === 1) for (let i = 0; i < 4; i++) QB.beam(cc, -24, i * 24 - 40, 24 + (i * 13 % 20), i * 24 - 42, 14, WOOD[i & 1 ? 1 : 2], i + 2); else { for (const y of [-52, 60]) QB.beam(cc, -20, y, 30, y - 1, 8, WOOD[2], y); A.ladder(cc, 20, -60, 92, 20, WOOD[0], 5); } })) },
        { every: 150, side: true, box: 110, s: [26, 58], paint: only(is(0, 1, 2), (cc, s, R, q) => { const k = areaAt(q.y); if (R() < 0.45) A.bunch(cc, 0, 8, s, R.pick(k === 0 ? [G_.gold, G_.teal] : k === 1 ? [G_.ice, G_.blue] : [G_.teal, G_.green, G_.ice]), S_(R), { n: 5, stone: A.ROCK[ROCKS[k]].mid }); else QB.rock(cc, 0, 12, s * 1.1, { mid: mix(A.ROCK[ROCKS[k]].mid, A.ROCK[ROCKS[k]].lit, 0.4), moss: k === 2 ? '#6f9a5e' : 0 }, S_(R)); }) },
        { every: 120, side: true, box: 200, s: [60, 150], paint: only(is(3), (cc, s, R) => A.bunch(cc, 0, 12, s, R.pick([G_.teal, G_.ice, G_.rose, G_.gold, G_.teal]), S_(R), { n: 6, stone: A.ROCK.crystal.mid })) },
        { every: 150, side: true, stand: true, box: 110, s: [28, 60], paint: only(is(2), side((cc, s, R) => { if (R() < 0.6) QB.fern(cc, 4, 6, s, { leaf: '#5f8c56' }, S_(R)); else bracket(cc, s, R); })) },
        // the roof and the floors of the hall
        { every: 90, up: -0.5, y0: hall, box: 260, s: [60, 220], paint: (cc, s, R) => A.stalactite(cc, 0, -8, s, s * R(0.26, 0.38), A.ROCK.hall, S_(R)) , stand: true },
        { every: 170, up: 0.7, y0: F - 300, box: 160, s: [30, 84], stand: true, paint: (cc, s, R, q) => { if (q.x < c.marks.land - 200) return; const k = R(); if (k < 0.3) A.bunch(cc, 0, 8, s, R.pick([G_.teal, G_.ice, G_.gold]), S_(R), { n: 6, stone: '#737d74' }); else if (k < 0.7) QB.fern(cc, 0, 4, s * 0.8, { leaf: '#6d8b57' }, S_(R)); else QB.rock(cc, 0, 8, s * 0.7, { mid: '#7d877c', moss: '#7c9a5c' }, S_(R)); } },
      ],
      looks: (x, y) => (y > hall - 60 ? 'c39hall' : LOOK[areaAt(y)]),
    };
  }
  // shelves of a fungus that likes it wet, growing out of the wall on the left
  const bracket = (c, s, R) => { for (let i = 0; i < 3; i++) { const y = i * s * 0.32 - s * 0.2, w = s * (0.8 - i * 0.16), P = Quill.path(g => { g.moveTo(-9, y); g.quadraticCurveTo(-4, y - w * 0.22, w * 0.3, y - w * 0.24); g.quadraticCurveTo(w * 0.74, y - w * 0.22, w * 0.86, y); g.quadraticCurveTo(w * 0.4, y + w * 0.24, 2, y + w * 0.13); g.quadraticCurveTo(-8, y + w * 0.1, -9, y); g.closePath(); }); Quill.form(c, P, ['#c08a4a', '#b0703c', '#cfa060'][i], { w: 1.4, seed: i + 2, a: 0.5, shade: 0.7 }); const L = []; for (let j = 0; j < 9; j++) L.push([j * w * 0.08 + 1, y + w * 0.12 - j * w * 0.004, j * w * 0.095, y + w * 0.02]); Quill.lines(c, L, 0.8, a_('#4a2c1a', 0.6), { wob: 0.2, seed: i }); } void R; };

  /* ---------- the painted shaft: pictures WW x TH that repeat downwards ---------- */
  const WW = 1240, TH = 1000, X0 = WW / 2;
  // paint a thing at y so that it goes on over the top and the bottom edge
  const wy = (c, y, half, fn) => { for (const o of [0, -TH, TH]) if (y + o + half > -4 && y + o - half < TH + 4) { c.save(); c.translate(0, y + o); fn(c); c.restore(); } };
  // a belt of rock from side to side, its foot torn: h high, 0 in its middle. It hides where the wall behind starts again
  const belt = (c, x0, x1, h, pal, seed, o = {}) => {
    const R = B.rng(seed + 31), up = [], low = [], n = Math.round((x1 - x0) / 46); for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n; up.push([x, -h * 0.5 + R(-1, 1) * Math.min(6, h * 0.05), R() < 0.5 ? 1 : 0]); low.push([x + R(-8, 8), h * 0.42 + R(-0.12, 0.12) * h, R() < 0.5 ? 1 : 0]); }
    if (o.teeth !== 0) for (let i = 0; i < n * 0.8; i++) { const x = R(x0 + 10, x1 - 10), l = R(0.2, 0.75) * h; A.stalactite(c, x, h * 0.3, l + h * 0.12, l * R(0.3, 0.42) + 8, pal, S_(R)); }
    const P = DPEN.shape([...up, ...low.reverse()]), g = Quill.cut(c, P), q = g.createLinearGradient(0, -h * 0.5, 0, h * 0.5); A.face(g, [x0 - 10, -h * 0.62, x1 - x0 + 20, h * 1.24], pal, seed); q.addColorStop(0, a_(pal.rim, 0.2)); q.addColorStop(0.3, a_(pal.rim, 0)); q.addColorStop(0.5, a_(pal.dark, 0)); q.addColorStop(1, a_(pal.dark, 0.62)); g.fillStyle = q; g.fillRect(x0 - 10, -h * 0.62, x1 - x0 + 20, h * 1.24); Quill.glue(g);
    DPEN.edge(c, P, 0, n, 1.8, ink_(pal.mid, Quill.air), seed, 0.5); DPEN.edge(c, P, n + 1, 2 * n + 1, 2.4, ink_(pal.mid, Quill.air), seed + 1, 0.5);
    // (stones that lie on its edge)
    for (let i = 0; i < n * 0.42; i++) QB.rock(c, R(x0 + 20, x1 - 20), -h * 0.5 + 5, R(0.1, 0.26) * Math.min(h, 200) + 6, { mid: mix(pal.mid, pal.lit, 0.45), moss: o.moss ? '#6f9a5e' : 0 }, S_(R));
    if (o.moss) A.mossOn(c, x => { const u = (x - x0) / (x1 - x0) * n, i = clamp(Math.floor(u), 0, n - 1); return K.lerp(up[i][1], up[i + 1][1], u - i); }, x0, x1, o.moss, seed);
  };
  // a hollow in the wall that is lined with crystals: s = how wide, its middle at 0
  const geode = (c, x, s, col, pal, seed) => {
    c.save(); c.translate(x, 0); const R = B.rng(seed + 3), n = 11, E = (k, j) => Array.from({ length: n }, (_, i) => { const a = i / n * TAU, r = s * 0.5 * k * (0.86 + 0.16 * Math.sin(i * 2.7 + seed) + (j ? R(-0.03, 0.03) : 0)); return [Math.cos(a) * r, Math.sin(a) * r * 0.66, 0]; });
    const out = DPEN.shape(E(1.16)), rim = DPEN.shape(E(1.04)), hole = DPEN.shape(E(0.88)); Quill.fill(c, out, a_(pal.dark, 0.3)); Quill.fill(c, rim, mix(pal.lit, '#efe6cf', 0.35)); Quill.ink(c, rim, 1.7, ink_(pal.mid, Quill.air), { wob: 0.4, seed }); Quill.fill(c, hole, mix(pal.dark, '#1a2226', 0.35)); Quill.ink(c, hole, 1.5, ink_(pal.mid, Quill.air), { wob: 0.4, seed: seed + 1 });
    const g = Quill.cut(c, hole), L = []; for (let i = 0; i < 15; i++) { const a = R(0.06, 0.94) * Math.PI + (i % 4 ? 0 : Math.PI); L.push([Math.cos(a) * s * 0.44, Math.sin(a) * s * 0.3, a]); } L.sort((p, q) => p[1] - q[1]); for (const [X, Y, a] of L) A.crystal(g, X, Y, s * R(0.2, 0.42) * (Math.sin(a) < 0 ? 0.6 : 1), Math.atan2(-Math.cos(a), Math.sin(a)) * 0.8, col, S_(R), { w: 0.34, dim: Math.sin(a) < 0 ? 0.4 : 0.06 }); Quill.glue(g); c.restore();
  };
  // the rock behind, light in its middle where the shaft is open, sinking into the dark at the sides
  const back = (c, pal, seed, light, al = 0.3) => { A.face(c, [0, -10, WW, TH + 20], pal, seed); let g = c.createLinearGradient(0, 0, WW, 0); g.addColorStop(0, a_(pal.dark, 0.7)); g.addColorStop(0.26, a_(pal.dark, 0.16)); g.addColorStop(0.5, a_(light, al)); g.addColorStop(0.74, a_(pal.dark, 0.16)); g.addColorStop(1, a_(pal.dark, 0.7)); c.fillStyle = g; c.fillRect(0, 0, WW, TH); };
  // a stream that comes from above and goes on below, x = its middle
  const stream = (c, x, w, seed, mid = '#a9c8c0') => {
    const R = B.rng(seed), P = Quill.path(g => { for (let i = 0; i <= 40; i++) g.lineTo(x - w / 2 + Math.sin(i / 40 * TAU * 3 + seed) * w * 0.05, -10 + (TH + 20) * i / 40); for (let i = 40; i >= 0; i--) g.lineTo(x + w / 2 + Math.sin(i / 40 * TAU * 2 + seed * 2) * w * 0.05, -10 + (TH + 20) * i / 40); g.closePath(); }), ink = ink_(mid, Quill.air), g = c.createLinearGradient(x - w / 2, 0, x + w / 2, 0); g.addColorStop(0, mix(mid, ink, 0.34)); g.addColorStop(0.5, mid); g.addColorStop(0.86, mix(mid, '#f8faec', 0.5)); c.fillStyle = g; P.on(c); c.fill();
    const L = [[], [], []]; for (let i = 0; i < TH / 9 * (0.6 + w / 60); i++) { const X = x + R(-0.46, 0.46) * w, Y = R(0, TH), l = R(50, 190), k = i % 5 ? (i % 3 ? 0 : 2) : 1; for (const o of [0, -TH, TH]) if (Y + o < TH + 10 && Y + o + l > -10) L[k].push([X, Y + o, X + R(-1, 1), Y + o + l / 2, X, Y + o + l]); }
    Quill.lines(c, L[2], clamp(w * 0.1, 1.2, 5), a_(mix(mid, '#f8faec', 0.55), 0.7), { wob: 0.4, seed, a: 0.2, b: 0.3 }); Quill.lines(c, L[0], clamp(w * 0.05, 0.9, 2.4), '#f6f8ea', { wob: 0.4, seed: seed + 1, a: 0.2, b: 0.3 }); Quill.lines(c, L[1], clamp(w * 0.03, 0.7, 1.3), a_(ink, 0.5), { wob: 0.4, seed: seed + 2, a: 0.2, b: 0.3 }); Quill.ink(c, P, 1.2, a_(ink, 0.7), { wob: 0.4, seed });
  };
  const WELL = [
    [ // the old shaft: galleries in its back wall, some of them still lit, and the timber that holds it up
      { p: 0.3, k: 0.72, air: 0.4, paint(c, R) {
        const pal = A.haze(A.ROCK.mine, '#a08a6c', 0.34), wood = '#94744f'; back(c, pal, 4, '#e6b878', 0.26);
        const g = [[330, 270, 112, 1], [870, 400, 126, 0], [470, 720, 104, 0], [930, 820, 116, 1]]; for (const [x, y, s, lit] of g) wy(c, y, 320, q => { A.walk(q, x - s * 1.35, x + s * 1.3, 0, s * 0.56, wood, x); A.mouth(q, x, 0, s, !!lit, wood, x); if (x < 600 ? y < 500 : y < 600) A.ladder(q, x + s * 0.98, 4, y < 300 ? 446 : 416, 18, wood, 3); if (!lit) { QB.barrel(q, x - s * 0.92, 0, 34, { wood: '#8a6a4a' }); QB.crate(q, x - s * 1.18, 0, 28, { wood: '#94744f' }); } });
        wy(c, 0, 150, q => belt(q, -20, WW + 20, 120, pal, 9)); for (let i = 0; i < 7; i++) { const x = R(120, WW - 120), y = R(90, TH - 90); if (g.some(([a, b]) => Math.hypot(a - x, b - y) < 190)) continue; const s = R(24, 44), col = R.pick([G_.gold, G_.teal]), sd = S_(R); wy(c, y, 60, q => geode(q, x, s * 2.3, col, pal, sd)); }
      } },
      { p: 0.62, k: 1, air: 0.13, paint(c) {
        const wood = ['#6f523a', '#84633f', '#654a36'], P = [[150, 400], [840, 1090]]; for (const x of P.flat()) for (const y of [0, TH / 2]) QB.beam(c, x, y - 22, x + 1, y + TH / 2 + 4, 27, wood[1], x + y);
        P.forEach(([a, b], s) => { for (let i = 0; i < 4; i++) wy(c, i * 250 + 60 + s * 70, 300, q => { if ((i + s) & 1) QB.beam(q, a, 238, b, 12, 13, wood[0], i + 4); else QB.beam(q, a, 12, b, 238, 13, wood[0], i + 5); QB.beam(q, a - 40, 0, b + 40, s ? -2 : 3, 23, wood[2], i + 9 + s); for (const x of [a, b]) for (const d of [-7, 7]) A.bolt(q, x + d, 0, 3); const l = s ? a + 56 : b - 56; if ((i + s) % 2 === 0) { A.lantern(q, l, 13, 30); QB.barrel(q, (a + b) / 2 + 20, -10, 50, {}); QB.crate(q, (a + b) / 2 - 34, -10, 42, {}); } }); for (const y of [0, TH / 2]) A.ladder(c, s ? b - 44 : a + 44, y - 8, y + TH / 2 + 2, 26, wood[1], s + 3); });
        wy(c, 810, 120, q => { QB.beam(q, 830, 0, 1100, 0, 20, wood[1], 7); A.wheel(q, 965, -4, 84, 4); A.bolt(q, 965, -4, 7); });
      } },
    ],
    [ // the bat roost: a black hollow with a crack that lets the night's pale light in, and thousands of sleepers
      { p: 0.3, k: 0.72, air: 0.42, paint(c, R) {
        const pal = A.haze(A.ROCK.bats, '#7f8c98', 0.26); back(c, pal, 14, '#cfdbdc', 0.12); const ink = ink_(pal.mid, 0.42), X = (y, d) => X0 + 26 + Math.sin(y / TH * TAU) * 34 + Math.sin(y / TH * TAU * 3 + 1) * 12 + d * (30 + 14 * Math.sin(y / TH * TAU * 2) + 6 * Math.sin(y / TH * TAU * 7));
        // (light that spills out of it, the crack, its torn lips)
        for (const [w, al] of [[230, 0.1], [150, 0.12], [90, 0.16]]) { c.fillStyle = a_('#d9e6e2', al); c.beginPath(); for (let y = -10; y <= TH + 10; y += 20) c.lineTo(X(y, -1) - w, y); for (let y = TH + 10; y >= -10; y -= 20) c.lineTo(X(y, 1) + w, y); c.fill(); }
        const P = Quill.path(g => { for (let y = -20; y <= TH + 20; y += 14) g.lineTo(X(y, -1) + (Math.round(y / 14) % 3 - 1) * 5, y); for (let y = TH + 20; y >= -20; y -= 14) g.lineTo(X(y, 1) + (Math.round(y / 14) % 4 - 1.5) * 4, y); g.closePath(); }), g = c.createLinearGradient(X0 - 30, 0, X0 + 90, 0); g.addColorStop(0, '#8fa3ac'); g.addColorStop(0.5, '#e2e9dc'); g.addColorStop(1, '#b9c8c4'); c.fillStyle = g; P.on(c); c.fill(); const H = []; for (let i = 0; i < 70; i++) { const y = R(0, TH), d = R.pick([-1, 1]), x = X(y, d); H.push([x, y, x - d * R(8, 22), y + R(4, 14)]); } Quill.lines(c, H, 1.4, a_(ink, 0.6), { wob: 0.4, seed: 3, a: 0, b: 0.7 }); Quill.ink(c, P, 2, ink, { wob: 0.5, seed: 2 });
        for (let i = 0; i < 9; i++) { const L = i & 1, y = i / 9 * TH + 50, w = R(170, 330); wy(c, y, 260, q => { q.save(); if (!L) { q.translate(WW, 0); q.scale(-1, 1); } ledgeRock(q, w, 84, pal, i + 3, {}); q.restore(); }); }
        wy(c, 0, 90, q => { for (const [a, b, s] of [[-20, X(0, -1) - 14, 5], [X(0, 1) + 14, WW + 20, 6]]) belt(q, a, b, 74, pal, s); });
      } },
      { p: 0.6, k: 1, air: 0.15, paint(c, R) {
        const pal = A.haze(A.ROCK.bats, '#58626e', 0.2); for (const [L, y, w, s] of [[1, 160, 430, 1], [0, 420, 400, 2], [1, 700, 380, 3], [0, 930, 440, 4]]) wy(c, y, 290, q => { q.save(); if (!L) { q.translate(WW, 0); q.scale(-1, 1); } const Z = B.rng(s * 7); for (let i = 0; i < 4; i++) A.stalactite(q, Z(0.16, 0.8) * w, 16, -Z(44, 100), Z(20, 32), pal, i + s * 9); const F = ledgeRock(q, w, 118, pal, s + 20, { teeth: 1.7 }); for (let i = 0; i < 24; i++) { const u = Z(0.12, 0.96); bat0(q, u * w, F(u) - 5, Z(10, 17), i); } q.restore(); }); void R;
      } },
    ],
    [ // the wet rock: water everywhere, moss, a green light
      { p: 0.3, k: 0.72, air: 0.4, paint(c, R) {
        const pal = A.haze(A.ROCK.wet, '#9dbaa8', 0.34); back(c, pal, 24, '#eaf6dc', 0.24); wy(c, 0, 90, q => belt(q, -20, WW + 20, 84, pal, 8, { teeth: 0, moss: 0.4 })); for (const [x, w, s] of [[300, 30, 3], [560, 62, 4], [668, 22, 5], [905, 46, 6]]) stream(c, x, w, s, '#b4cfc4');
        for (let i = 0; i < 11; i++) { const L = i & 1, y = i / 11 * TH + 40, w = R(150, 300); wy(c, y, 220, q => { q.save(); if (!L) { q.translate(WW, 0); q.scale(-1, 1); } ledgeRock(q, w, 70, pal, i + 3, { moss: 0.5, teeth: 0.4 }); const Z = B.rng(i); for (let j = 0; j < 4; j++) QB.fern(q, Z(20, w - 20), 6, Z(24, 44), { leaf: '#88a877' }, j + i); q.restore(); }); }
      } },
      { p: 0.62, k: 1, air: 0.13, paint(c, R) {
        const pal = A.haze(A.ROCK.wet, '#4f7268', 0.18); stream(c, 236, 40, 11, '#a5c6bc'); stream(c, 1010, 52, 12, '#a5c6bc');
        for (let i = 0; i < 6; i++) { const L = i & 1, y = i / 6 * TH + 60, w = R(250, 400); wy(c, y, 260, q => { q.save(); if (!L) { q.translate(WW, 0); q.scale(-1, 1); } ledgeRock(q, w, 96, pal, i + 13, { moss: 0.8, teeth: 0.5 }); const Z = B.rng(i + 5); for (let j = 0; j < 6; j++) { const x = Z(30, w - 30); if (j % 3 === 2) A.shroom(q, x, 6, Z(40, 84), { cap: Z.pick(A.CAPS) }, j + i); else QB.fern(q, x, 6, Z(36, 74), { leaf: '#5f8c56' }, j + i); } q.restore(); }); }
      } },
    ],
    [ // the crystal throat
      { p: 0.3, k: 0.72, air: 0.42, paint(c, R) {
        const pal = A.haze(A.ROCK.crystal, '#a4c2ba', 0.36); back(c, pal, 34, '#e9f4e0', 0.3); wy(c, 0, 90, q => belt(q, -20, WW + 20, 90, pal, 11, { teeth: 0.6 }));
        const L = []; for (let i = 0; i < 30; i++) L.push([i & 1, R(0, TH), R(220, 470), R(1.05, 1.95), mix(R.pick([G_.teal, G_.ice, G_.teal, G_.gold, G_.rose]), '#9fc0b8', 0.34), S_(R)]); L.sort((a, b) => b[2] - a[2]); for (const [l, y, h, a, col, s] of L) wy(c, y, h, q => { A.crystal(q, l ? 40 : WW - 40, 0, h, l ? a : -a, col, s, { dim: 0.08, w: 0.2 }); });
        for (let i = 0; i < 9; i++) { const x = R(330, WW - 330), y = R(0, TH); { const s = R(40, 76), col = mix(R.pick([G_.teal, G_.ice, G_.gold]), '#9fc0b8', 0.3); wy(c, y, 110, q => geode(q, x, s * 2.1, col, pal, i + 3)); } }
      } },
      { p: 0.62, k: 1, air: 0.14, paint(c, R) { for (let i = 0; i < 14; i++) { const l = i & 1, y = i / 14 * TH + R(-20, 20), h = R(190, 350), a = R(1.15, 1.9), col = [G_.teal, G_.ice, G_.rose, G_.gold, G_.teal][i % 5], s = S_(R); wy(c, y, h * 1.2, q => { q.save(); q.translate(l ? 70 : WW - 70, 0); q.rotate(l ? a : -a); A.bunch(q, 0, 0, h, col, s, { n: 5, spread: 0.6, dim: 0.06, stone: '#5f7779' }); q.restore(); }); } } },
    ],
  ];
  const wellPic = (k, i, y) => { const q = WELL[k][i]; Lens.pic('clw' + k + i, X0 - X0, y, [0, -1, WW, TH + 1], pen(c => q.paint(c, B.rng(31 + k * 7 + i)), q.air), q.k); };
  function well(st, k, y0, y1) { // place k between two heights on the screen
    ctx.save(); ctx.beginPath(); ctx.rect(0, y0, W, y1 - y0); ctx.clip();
    WELL[k].forEach((q, i) => Lens.layer(q.p, W / 2, 0, v => { // (the shaft's middle is x = 0: it stays the middle at every depth)
      const a = Math.floor(v.y / TH), b = Math.floor((v.y + v.h) / TH); ctx.save(); ctx.translate(W / 2 - X0, 0); for (let n = a; n <= b; n++) wellPic(k, i, n * TH); ctx.restore(); live(st, k, i, v); }));
    ctx.restore();
  }
  // the first place for the preview: its middle at x = 0, `down` px further down
  const wellAt = down => WELL[0].forEach((q, i) => { const o = ((down * q.p) % TH + TH) % TH; ctx.save(); ctx.translate(-X0, 0); for (let n = -1; n < 2; n++) if (n * TH - o < 340 && (n + 1) * TH - o > -340) wellPic(0, i, n * TH - o); ctx.restore(); });
  // what moves in the shaft behind
  function live(st, k, i, v) {
    const T = st.clock, c = raw(), ox = W / 2 - X0;
    if (k === 0 && i === 1) { // the counterweight comes up beside its guides as the lift goes down
      const x = ox + 526; for (const d of [-24, 24]) rope(x + d, v.y - 10, x + d, v.y + v.h + 10, -st.L.y * 0.4, 5); const s = (st.L.y * 1.7) % 2600, y = v.y + v.h + 200 - s; if (y > v.y - 60) rope(x, v.y - 10, x, y - 84, st.L.y * 1.7, 5); at(x, y, () => pic('weight', [-50, -90, 50, 80], q => { const P = Quill.path(g => g.rect(-34, -46, 68, 112)); Quill.form(q, P, '#5f5a58', { w: 2, seed: 3 }); for (const Y of [-20, 20]) { const Z = Quill.path(g => g.rect(-38, Y, 76, 9)); Quill.form(q, Z, '#7d6a50', { w: 1.6, seed: Y }); for (const X of [-26, 26]) A.bolt(q, X, Y + 5, 3); } A.chainOn(q, 0, -84, 0, -46, 13); })); }
    if (k === 1 && i === 0) for (let j = 0; j < 30; j++) { // eyes that open in the dark
      const x = ox + (j & 1 ? 90 + (j * 277) % 380 : WW - 90 - (j * 277) % 380), y = (Math.floor(v.y / 900) + ((j * 431) % 900 < v.y - Math.floor(v.y / 900) * 900 - 20 ? 1 : 0)) * 900 + (j * 431) % 900, o = clamp((Math.sin(T * (0.5 + j % 5 * 0.13) + j * 1.9) + 0.2) * 3, 0, 1); if (!o) continue;
      for (const u of [-6, 6]) { c.fillStyle = '#1a1a22'; c.beginPath(); c.ellipse(x + u, y, 4.8, 5.6 * o + 0.6, 0, 0, TAU); c.fill(); c.fillStyle = j % 3 ? '#e8c566' : '#d98a5a'; c.beginPath(); c.ellipse(x + u, y, 3.2, 4 * o, 0, 0, TAU); c.fill(); c.fillStyle = '#1a1a22'; c.beginPath(); c.ellipse(x + u, y, 1, 3 * o, 0, 0, TAU); c.fill(); } }
    if (k === 2) { c.save(); c.lineCap = 'round'; c.strokeStyle = 'rgba(250,252,240,0.75)'; for (const [x, w] of i ? [[236, 34], [1010, 44]] : [[300, 24], [560, 52], [905, 40]]) for (let j = 0; j < 8; j++) { const L = v.h + 240, y = v.y - 120 + (j * 173 + T * (520 + i * 260)) % L, X = ox + x + ((j * 53) % 100 / 100 - 0.5) * w; c.lineWidth = 1.6 + j % 3 * 0.8; c.beginPath(); c.moveTo(X, y); c.lineTo(X + 0.6, y + 46 + j % 4 * 20); c.stroke(); } c.restore(); }
    if (k === 3 && i === 1) for (let j = 0; j < 18; j++) { const x = ox + 60 + (j * 263) % (WW - 120), y = v.y + ((j * 197 - v.y * 0.3) % v.h + v.h) % v.h, u = Math.sin(T * (0.8 + j % 4 * 0.3) + j * 2.4); if (u > 0.72) A.twinkle(x, y, (u - 0.72) / 0.28 * 7); }
  }
  const MK = c => [c.marks.n1 + 60, c.marks.n2 + 60, c.marks.n3 + 60];
  function shaft(st) {
    const c = st.c, mk = MK(c), v = Lens.view(); let k = 0; while (k < 3 && v.y > mk[k]) k++;
    const b = k < 3 ? Lens.sy(mk[k]) : 1e9; if (v.y > c.marks.open + 200) return; if (b < H) { well(st, k, 0, b); well(st, k + 1, b, H); } else well(st, k, 0, H);
    if (Lens.sy(c.marks.open) < H + 300) { const y = Lens.sy(c.marks.open + 40); ctx.save(); ctx.beginPath(); ctx.rect(0, y, W, H - y + 5); ctx.clip(); if (y < H) hall(st); ctx.restore(); }
  }
  // the hall, and nearer to the glass two rows of its pillars that rush by
  const PH_ = 744; function hall(st) {
    const m = st.c.marks; A.scene('c39hall', Lens.x - W / 2, clamp(m.floor - 240 - Lens.y, -40, 3400), Math.max(1, Lens.zz)); const roof = Lens.sy(m.open + 40);
    Lens.layer(0.62, W / 2, 0, v => { const Y = y => H / 2 + (y - H / 2) * 0.62, y1 = Y(m.lake + 20), z = (H / 2 - v.y) / (H / 2) || 1; void z; for (const X of [-470, 470, 1390]) { const x = W / 2 + X; if (x < v.x - 130 || x > v.x + v.w + 130) continue; for (let y = y1 - PH_; y > v.y - PH_; y -= PH_) if (y < v.y + v.h) at(x, y, () => pic('pillar', [-120, -4, 120, PH_ + 4], c => { A.pillar(c, 0, 0, PH_, 150, A.haze(A.ROCK.hall, '#7f927f', 0.14), 3, 0.8); }, 1, 0.1)); } }); void roof;
  }
  // where two places meet, and where a stream breaks out: a belt of rock behind the lift
  function belts(st) {
    const c = st.c, put = (y, i, pal, h, o) => { if (Math.abs(y - Lens.y) < 900) at(0, y, () => { pic('belt' + i, [-560, -h - 40, 560, h + 70], q => { belt(q, -556, 556, h, pal, i * 5 + 3, o); if (o.on) o.on(q); }, 0.9, 0.05); }); };
    MK(c).forEach((y, i) => put(y, i, A.ROCK[ROCKS[i + 1]], 300, [{ on: q => { QB.beam(q, -70, 6, -70, -90, 10, WOOD[2], 3); QB.beam(q, 70, 6, 70, -90, 10, WOOD[2], 4); QB.boards(q, -96, -96, 192, 76, WOOD[1], 6, { row: 25, nails: 1 }); q.save(); q.translate(0, -84); bat0(q, 0, 4, 30, 3); q.restore(); A.lantern(q, -120, -60, 30); QB.beam(q, -140, -62, -90, -62, 8, WOOD[1], 5); } }, { moss: 0.9, on: q => { for (let i = 0; i < 9; i++) QB.fern(q, -250 + i * 62, -136, 40 + i % 3 * 14, { leaf: '#5f8c56' }, i + 2); } }, { on: q => { for (let i = 0; i < 6; i++) A.bunch(q, -260 + i * 104, -128, 60 + i % 3 * 24, [G_.teal, G_.ice, G_.gold][i % 3], i + 4, { n: 6, stone: A.ROCK.crystal.mid }); } }][i])); put(c.marks.open + 40, 3, A.ROCK.hall, 300, {});
  }

  /* ---------- in the way ---------- */
  // a ledge from a wall at x = 0 to a point at x = w, its top near y = 0; returns how far down its underside is at u = 0..1
  function ledgeRock(c, w, h, pal, seed, o = {}) {
    const R = B.rng(seed + 5), n = Math.max(6, Math.round(w / 40)), top = [], low = [], F = u => Math.max(12, h * (1 - u * 0.85)); for (let i = 0; i <= n; i++) { const u = i / n; top.push([u * w, i ? R(-5, 5) + (u > 0.9 ? (u - 0.9) * 90 : 0) : 0, R() < 0.5 ? 1 : 0]); low.push([u * w * 0.98, F(u) * R(0.85, 1.12), R() < 0.6 ? 1 : 0]); } top[n][2] = 1;
    for (let i = 0; i < w / 58 * (o.teeth === undefined ? 1 : o.teeth); i++) { const u = R(0.08, 0.9), l = R(24, 66) * (1.2 - u) * (h / 90); A.stalactite(c, u * w, F(u) * 0.8, l + 8, l * 0.42 + 5, pal, i + seed); }
    DPEN.rock(c, DPEN.shape([[-34, -12, 1], ...top, ...low.reverse(), [-34, h * 1.35, 1]]), pal.mid, Object.assign({}, pal.o, { seed, B: clamp(h * 0.5, 26, 60), W: 40, big: 150, bev: 4, moss: 0 }));
    if (o.moss) A.mossOn(c, x => { const u = clamp(x / w, 0, 0.9999) * n, i = Math.floor(u); return K.lerp(top[i][1], top[i + 1][1], u - i); }, -10, w * 0.97, o.moss, seed); return F;
  }
  function ledge(st, q) {
    const k = M().areaAt(q.y), wx = (q.side ? 1 : -1) * (M().half(q.y, q.side) + 14), w = Math.round(Math.abs(q.e - wx)), T = st.clock;
    at(wx, q.y, () => { if (q.side) ctx.scale(-1, 1);
      if (q.kind === 'spike') { ctx.rotate(Math.abs(q.y - st.L.y) < 520 ? Math.sin(T * 9) * 0.004 : 0); pic('spike' + w, [-80, -160, w + 20, 160], c => { c.save(); c.rotate(Math.PI / 2); A.crystal(c, 14, 30, w * 0.62, -0.3, G_.amber, 5, { w: 0.24 }); A.crystal(c, -20, 30, w * 0.55, 0.3, G_.gold, 6, { w: 0.26 }); A.crystal(c, 0, 20, w + 20, 0, G_.gold, 7, { w: 0.2 }); A.bunch(c, 0, 26, 110, G_.amber, 8, { n: 6, spread: 1.3, stone: A.ROCK[ROCKS[k]].mid }); c.restore(); }, 1.3); Lumen.lamp(w * 0.6, 0, 220, '#ffd890', 0.6); }
      else if (k === 0) { pic('ledge' + w + q.look, [-40, -190, w + 40, 230], c => { for (const u of [0.42, 0.9]) QB.beam(c, -24, 44 + u * 170, w * u, 16, 15, WOOD[2], u * 9); for (let i = 0; i < 2; i++) QB.beam(c, -30, 6 + i * 12, w - 4 - i * 14, 6 + i * 12, 14, WOOD[i ? 2 : 1], i + 5); QB.boards(c, -30, -8, w + 26, 13, WOOD[0], 8, { row: 13, nails: 1 }); QB.beam(c, w - 12, -16, w - 12, 34, 13, WOOD[1], 4);
        const X = Math.max(60, w * 0.45); if (q.look === 'crates') { QB.crate(c, X - 34, -8, 62, {}); QB.crate(c, X + 30, -8, 52, {}); QB.crate(c, X - 10, -68, 46, {}); } else if (q.look === 'barrels') { QB.barrel(c, X - 40, -8, 60, {}); QB.barrel(c, X + 20, -8, 60, {}); QB.barrel(c, X - 12, -66, 50, {}); } else if (q.look === 'cart') { A.rails(c, -26, w - 24, () => -10, 0.8); A.cart(c, X, -15, 120, { load: [G_.gold, G_.teal, G_.rose] }); } else { QB.beam(c, X, -66, X - 44, 0, 12, WOOD[2], 2); A.wheel(c, X, -70, 62, 5); QB.beam(c, X, -66, X + 44, 0, 12, WOOD[1], 3); A.bolt(c, X, -70, 6); } A.lantern(c, w - 30, 20, 32); }); Lumen.lamp(w - 30, 40, 220, '#ffc878', 0.8); }
      else if (k >= 3) { pic('ledgeg' + w + q.side, [-60, -180, w + 20, 180], c => { c.save(); c.rotate(Math.PI / 2); const R = B.rng(w), cols = [G_.teal, G_.ice, G_.blue, G_.teal]; for (let i = 0; i < 6; i++) A.crystal(c, (i - 2.5) * 19, 24, w * R(0.45, 0.8), (i - 2.5) * 0.1, cols[i % 4], i + 11, { w: 0.2 }); A.crystal(c, 0, 20, w + 16, 0, G_.teal, 17, { w: 0.2 }); A.matrix(c, 0, 34, 170, A.ROCK.crystal.mid, 5); c.restore(); }, 1.2); Lumen.lamp(w * 0.55, 0, 240, '#cfeee0', 0.5); }
      else { const pal = A.ROCK[ROCKS[k]]; if (k === 2) water(st, w - 26, 8, 520, 30, 0.9, false, q.y); pic('ledger' + w + k, [-44, -120, w + 24, 210], c => { const R = B.rng(w + 1); if (k === 1) for (let i = 0; i < w / 80; i++) A.stalactite(c, R(0.08, 0.8) * w, 18, -R(50, 112), R(22, 34), pal, i + 3); ledgeRock(c, w, 92, pal, w, { moss: k === 2 ? 0.8 : 0 }); if (k === 2) for (let i = 0; i < w / 90; i++) { const x = R(0.1, 0.86) * w; if (R() < 0.6) A.shroom(c, x, 6, R(40, 84), { cap: R.pick(A.CAPS) }, i + 7); else QB.fern(c, x, 6, R(34, 60), { leaf: '#5f8c56' }, i); } A.bunch(c, w * 0.8, 8, 44, k === 1 ? G_.ice : G_.teal, 5, { n: 5, stone: pal.mid }); }); Lumen.lamp(w * 0.8, -20, 190, k === 1 ? '#c9dcdc' : '#d9f0d0', 0.45); }
    });
  }
  function planks(st, q) {
    if (q.done) return; const k = q.look || 'wood', near = q.y - st.L.y < 900; at(0, q.y, () => { if (k === 'wood') pic('planks', [-470, -76, 470, 100], c => { for (const x of [-250, 250]) QB.beam(c, x, 24, x + (x < 0 ? -200 : 200), 94, 14, WOOD[2], 4); for (let i = 0; i < 7; i++) { const x = -400 + i * 133; QB.beam(c, x - 82, 10 + (i % 3) * 4, x + 82, 6 + ((i + 1) % 3) * 5, 25, WOOD[i & 1], i + 3); for (const d of [-64, 60]) A.bolt(c, x + d, 9 + (i % 3) * 3, 2.6); } for (let i = 0; i < 4; i++) QB.beam(c, -340 + i * 220, -8, -300 + i * 220, 36, 17, WOOD[2], i + 20); c.save(); c.rotate(-0.02); for (const x of [-52, 52]) QB.beam(c, x, 12, x, -52, 9, WOOD[2], x); QB.boards(c, -84, -60, 168, 46, '#b08a5c', 7, { row: 23, nails: 1 }); c.fillStyle = '#3a241a'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = Quill.face('27px "Lilita One", "Arial Rounded MT Bold", sans-serif'); c.fillText('KEEP OUT', 0, -36); c.restore(); });
      else pic('crust' + k, [-470, -90, 470, 110], c => { const R = B.rng(9), a = k === 'ice' ? G_.ice : G_.teal; for (let i = 0; i < 26; i++) { const x = -440 + i * 35; c.save(); c.translate(x + 14, -2); c.scale(1, -1); A.crystal(c, 0, 0, R(34, 96), R(-0.2, 0.2), i % 5 ? a : G_.rose, i + 50, { w: 0.34 }); c.restore(); A.crystal(c, x, 6, R(28, 74), R(-0.3, 0.3), a, i + 2, { w: 0.36 }); }
        const P = DPEN.shape([...Array.from({ length: 21 }, (_, i) => [-470 + i * 47, -11 + (i & 1 ? 6 : -4), i & 1]), ...Array.from({ length: 21 }, (_, i) => [470 - i * 47, 16 + (i & 1 ? 7 : -6), i & 1])]); Quill.fill(c, P, mix(a, '#f4f4e2', 0.35)); const g = Quill.cut(c, P); Quill.dabs(g, [-470, -20, 940, 44], [mix(a, '#fffbea', 0.7), a, mix(a, '#2a4450', 0.3)], 90, { size: [20, 70], ang: 0.1, turn: 0.2, a: 0.5, seed: 4 }); const L = []; for (let i = 0; i < 40; i++) { const x = R(-460, 440), y = R(-8, 14); L.push([x, y, x + R(10, 30), y + R(-6, 6), x + R(30, 50), y + R(-4, 8)]); } Quill.lines(g, L, 1.1, a_(ink_(a), 0.5), { wob: 0.3, seed: 4 }); Quill.glue(g); Quill.ink(c, P, 2.2, ink_(a), { wob: 0.3 }); }); Lumen.lamp(0, 0, 380, k === 'wood' ? '#ffd8a0' : '#dcf2ea', 0.4); });
    // big arrows down on the last stretch: full speed!
    if (near && st.phase === 'lift') A.chevrons(0, q.y - 262, 44, Math.PI / 2, st.clock);
  }

  /* ---------- falling water: a painted tile that slides down ---------- */
  const tiles = {}; LOST.push(() => { delete tiles.w; delete tiles.n; });
  function waterTile(wide) {
    const k = wide ? 'w' : 'n'; if (tiles[k]) return tiles[k]; const w = wide ? 460 : 110, h = 450, cv = document.createElement('canvas'); cv.width = w * 2; cv.height = h * 2; const c = cv.getContext('2d'), R = B.rng(wide ? 5 : 8), u = Quill.pure; Quill.pure = true; c.scale(2, 2);
    try { const E = (y, d) => w / 2 + d * w * 0.42 + Math.sin(y / h * TAU * 2 + d) * w * 0.02, P = Quill.path(g => { for (let i = 0; i <= 30; i++) g.lineTo(E(i / 30 * h, -1), -2 + (h + 4) * i / 30); for (let i = 30; i >= 0; i--) g.lineTo(E(i / 30 * h, 1), -2 + (h + 4) * i / 30); g.closePath(); }), g = c.createLinearGradient(0, 0, w, 0); g.addColorStop(0.08, 'rgba(110,150,152,0.86)'); g.addColorStop(0.3, 'rgba(168,200,192,0.8)'); g.addColorStop(0.75, 'rgba(206,226,214,0.82)'); g.addColorStop(0.92, 'rgba(232,240,224,0.9)'); c.fillStyle = g; P.on(c); c.fill();
      const L = [[], [], []]; for (let i = 0; i < w * 0.62; i++) { const x = w * (0.5 + R(-0.4, 0.4)), y = R(0, h), l = R(50, 190); for (const o of [0, -h, h]) if (y + o < h + 4 && y + o + l > -4) L[i % 5 ? (i % 3 ? 0 : 2) : 1].push([x, y + o, x + R(-0.8, 0.8), y + o + l / 2, x, y + o + l]); }
      Quill.lines(c, L[2], 5, 'rgba(244,248,232,0.6)', { wob: 0.4, seed: 2, a: 0.2, b: 0.3 }); Quill.lines(c, L[0], 2.2, '#f8faee', { wob: 0.4, seed: 3, a: 0.2, b: 0.3 }); Quill.lines(c, L[1], 1.3, 'rgba(48,78,84,0.6)', { wob: 0.4, seed: 4, a: 0.2, b: 0.3 }); for (const d of [-1, 1]) { const q = []; for (let i = 0; i <= 30; i++) q.push(E(i / 30 * h, d), i / 30 * h); Quill.line(c, q, 1.8, 'rgba(42,66,72,0.8)', { wob: 0.2, a: 1, b: 1, seed: 7 }); }
    } finally { Quill.pure = u; } return (tiles[k] = Pictures.still(cv) || cv);
  }
  function water(st, x, y, len, w, al = 1, wide, oy = 0) { // (oy: where in the world its own height 0 is)
    const T = 300, off = (st.clock * 900) % T, V = Lens.view(), v = { y: V.y - oy, h: V.h }, cv = waterTile(wide), c = raw(), pat = c.createPattern(cv, 'repeat-y'), ww = w * 2.4; pat.setTransform(new DOMMatrix([ww / cv.width, 0, 0, T / cv.height, x - ww / 2, y + off]));
    // whole as far as it falls, then it tears into strands and drops
    const y0 = Math.max(y, v.y - 10), y1 = Math.min(y + len, v.y + v.h + 10), F = Math.min(240, len * 0.4), yF = y + len - F; c.save(); c.fillStyle = pat; c.globalAlpha *= al;
    if (yF > y0 && y1 > y0) c.fillRect(x - ww / 2, y0, ww, Math.min(y1, yF) - y0);
    if (y1 > yF) { const n = wide ? 13 : 7; for (let i = 0; i < n; i++) { const X = x - ww * 0.42 + ww * 0.84 * (i + 0.5) / n, h = F * (0.35 + 0.6 * Math.abs(Math.sin(i * 2.3 + 1))), b = ww * 0.84 / n; c.beginPath(); c.moveTo(X - b * 0.52, yF - 1); c.lineTo(X + b * 0.52, yF - 1); c.quadraticCurveTo(X + b * 0.3, yF + h * 0.6, X, yF + h); c.quadraticCurveTo(X - b * 0.3, yF + h * 0.6, X - b * 0.52, yF - 1); c.fill(); } c.restore(); c.save(); for (let i = 0; i < (wide ? 26 : 9); i++) { const u = (st.clock * 1.5 + i * 0.381) % 1, X = x + ((i * 37 % 100) / 100 - 0.5) * ww * 0.9, Y = yF + F * (0.35 + u * 0.75); c.globalAlpha = al * (1 - u); for (const [m, col] of [[1.4, 'rgba(42,66,72,0.7)'], [1, '#eef5e6']]) { c.fillStyle = col; c.beginPath(); c.ellipse(X, Y, 2.2 * m, 5.4 * m, 0, 0, TAU); c.fill(); } } } c.restore();
  }
  // a stream across the shaft: it breaks out of a hole in a belt of rock
  function curtain(st, q) {
    const x = (q.x0 + q.x1) / 2, w = (q.x1 - q.x0) / 2.4; at(0, q.y - 420, () => pic('spout' + Math.round(x), [-560, -190, 560, 230], c => { const pal = A.ROCK.wet; belt(c, -556, 556, 230, pal, 7 + Math.round(Math.abs(x)) % 5, { moss: 0.9 }); const P = DPEN.shape([[x - w * 1.24, 40, 1], [x - w * 1.1, -14], [x - w * 0.5, -44], [x + w * 0.4, -46], [x + w * 1.12, -12], [x + w * 1.24, 44, 1]]); Quill.fill(c, P, '#131e20'); Quill.ink(c, P, 3, ink_(pal.mid), { wob: 0.4 }); QB.rock(c, x - w * 1.3, 62, 60, { mid: pal.lit, moss: '#6f9a5e' }, 3); QB.rock(c, x + w * 1.3, 62, 66, { mid: pal.lit, moss: '#6f9a5e' }, 5); }, 0.95));
    water(st, x, q.y - 404, q.len + 404, w, 0.94, true);
    // (the stream inside its hole, where it bends over the edge)
    { const c = raw(), y = q.y - 404, ww = w * 1.01; if (Math.abs(y - Lens.y) < 700) { c.save(); c.beginPath(); c.moveTo(x - ww, y + 2); c.quadraticCurveTo(x - ww * 0.8, y - 17, x - ww * 0.3, y - 20); c.lineTo(x + ww * 0.36, y - 20); c.quadraticCurveTo(x + ww * 0.84, y - 16, x + ww, y + 2); c.quadraticCurveTo(x, y + 16, x - ww, y + 2); c.fillStyle = '#8fb0ac'; c.fill(); c.strokeStyle = '#2c484c'; c.lineWidth = 2; c.stroke(); c.lineCap = 'round'; for (let i = 0; i < 15; i++) { const u = (i + 0.5) / 15 * 2 - 1, s = (st.clock * 2.2 + i * 0.37) % 1; c.strokeStyle = i % 3 ? 'rgba(248,252,238,0.85)' : 'rgba(52,84,90,0.5)'; c.lineWidth = 1.4 + i % 2; c.beginPath(); c.moveTo(x + u * ww * 0.55, y - 17 + s * 6); c.quadraticCurveTo(x + u * ww * 0.86, y - 12 + s * 6, x + u * ww * 0.93, y + 6 + s * 4); c.stroke(); } c.restore(); } }
    at(0, q.y - 420, () => pic('lip' + Math.round(x), [x - w * 1.6, 0, x + w * 1.6, 90], c => { for (let i = 0; i < 7; i++) { const u = i / 6 * 2 - 1; if (Math.abs(u) > 0.7) QB.rock(c, x + u * w * 1.3, 66, 50 + i % 3 * 10, { mid: A.ROCK.wet.lit, moss: '#6f9a5e' }, i + 2); } }, 0.95)); Lumen.lamp(x, clamp(st.L.y + 100, q.y, q.y + q.len), 300, '#e2f4e8', 0.35);
    const y = st.L.y - 30; if (y > q.y && y < q.y + q.len && Math.abs(st.L.x - x) < 300 && Math.random() < 0.6) A.fx.drops(st, clamp(x + (Math.random() - 0.5) * w * 2, st.L.x - 150, st.L.x + 150), y + 26, { n: 2, v: 230 });
  }

  /* ---------- bats ---------- */
  // one asleep, hanging from x, y, s = half its length
  function bat0(c, x, y, s, seed = 1) { c.save(); c.translate(x, y); c.rotate(Math.sin(seed * 5) * 0.12); c.scale(s / 12, s / 12); const P = Quill.path(g => { g.moveTo(-3, -1); g.quadraticCurveTo(-9, 5, -7, 15); g.quadraticCurveTo(-4, 23, 0, 25); g.quadraticCurveTo(4, 23, 7, 15); g.quadraticCurveTo(9, 5, 3, -1); g.closePath(); }), ink = '#1c1719'; Quill.fill(c, P, ['#5a4a44', '#4c4146', '#66524a'][seed % 3]); Quill.lines(c, [[-5, 3, -3, 12, -4, 20], [0, 1, 0.6, 12, 0, 21], [5, 3, 4, 12, 3.4, 20]], 0.9, a_(ink, 0.8), { smooth: true, wob: 0.1 }); Quill.lines(c, [[4.6, 3, 6.4, 10, 5, 17]], 0.9, 'rgba(230,220,200,0.55)', { smooth: true, wob: 0 }); Quill.ink(c, P, 1.3, ink, { wob: 0.1, seed }); const Q = Quill.path(g => { g.moveTo(-4, 22); g.lineTo(-4.6, 31); g.lineTo(-1.6, 27); g.lineTo(1.6, 27); g.lineTo(4.6, 31); g.lineTo(4, 22); g.closePath(); }); Quill.fill(c, Q, '#5f4d45'); Quill.ink(c, Q, 1, ink, { wob: 0.05 }); c.restore(); }
  // a bat on the wing, half its span = 60: f = flap -1..1
  function batPaint(c, f, col) {
    const s = 60, ink = '#221a1c', w = 1.8;
    for (const d of [-1, 1]) { c.save(); c.scale(d, 1); const ty = -f * s * 0.55, mx = s * 0.52, my = -s * 0.28 - f * s * 0.32, P = Quill.path(g => { g.moveTo(s * 0.08, -s * 0.1); g.quadraticCurveTo(mx * 0.6, my - s * 0.08, mx, my); g.quadraticCurveTo(s * 0.86, my + s * 0.02, s, ty); g.quadraticCurveTo(s * 0.78, ty + s * 0.12, s * 0.72, ty * 0.6 + s * 0.3); g.quadraticCurveTo(s * 0.56, s * 0.12 + ty * 0.3, s * 0.44, s * 0.3 + ty * 0.2); g.quadraticCurveTo(s * 0.3, s * 0.12, s * 0.1, s * 0.22); g.closePath(); }); Quill.fill(c, P, col[0]); const g = Quill.cut(c, P); Quill.dabs(g, [0, -s, s, s * 1.4], [mix(col[0], '#f0d0a8', 0.24), mix(col[0], ink, 0.34)], 16, { size: [8, 22], ang: 0.6, a: 0.5, seed: 3 }); Quill.hatch(g, [0, -s, s, s * 1.4], { gap: 3.4, len: 8, w: 0.8, col: ink, a: 0.5, dens: (x, y) => clamp(0.8 - Math.hypot(x, y) / s, 0, 0.8), seed: 4 }); Quill.glue(g);
      const F = [[s, ty], [s * 0.72, ty * 0.6 + s * 0.3], [s * 0.44, s * 0.3 + ty * 0.2]].map(([a, b]) => [mx, my, (mx + a) / 2 + 2, (my + b) / 2, a, b]); Quill.lines(c, [[s * 0.08, -s * 0.1, mx * 0.6, my + 2, mx, my]], 3.4, ink, { smooth: true, wob: 0.1 }); Quill.lines(c, F, 1.5, ink, { smooth: true, wob: 0.1 }); Quill.ink(c, P, w, ink, { wob: 0.15, seed: 2 }); c.restore(); }
    const r = s * 0.2, body = DPEN.shape([[0, -r * 0.5], [r * 0.85, r * 0.4], [r * 0.5, r * 1.6], [0, r * 1.95], [-r * 0.5, r * 1.6], [-r * 0.85, r * 0.4]]), head = DPEN.shape([[-r * 0.98, -r * 2.2, 1], [-r * 0.36, -r * 1.3], [r * 0.36, -r * 1.3], [r * 0.98, -r * 2.2, 1], [r * 0.98, -r * 0.5], [r * 0.5, r * 0.35], [-r * 0.5, r * 0.35], [-r * 0.98, -r * 0.5]]);
    for (const [P, k] of [[body, 0], [head, 1]]) { Quill.fill(c, P, mix(col[0], '#c89a70', 0.2 + k * 0.12)); const L = [], R = B.rng(5 + k); for (let i = 0; i < 26; i++) { const x = R(-0.8, 0.8) * r, y = k ? R(-1.1, 0.2) * r : R(-0.2, 1.7) * r; L.push([x, y, x + R(-1, 1), y + R(3, 5)]); } const g = Quill.cut(c, P); Quill.lines(g, L, 0.9, a_(ink, 0.6), { wob: 0.1 }); Quill.glue(g); Quill.ink(c, P, w, ink, { wob: 0.15, seed: 6 + k }); }
    for (const d of [-1, 1]) { c.fillStyle = col[1]; c.beginPath(); c.ellipse(d * r * 0.42, -r * 0.55, r * 0.29, r * 0.34, 0, 0, TAU); c.fill(); c.strokeStyle = ink; c.lineWidth = 1; c.stroke(); c.fillStyle = ink; c.beginPath(); c.arc(d * r * 0.4, -r * 0.5, r * 0.13, 0, TAU); c.fill(); c.fillStyle = '#fbf6e6'; c.beginPath(); c.moveTo(d * r * 0.3, r * 0.06); c.lineTo(d * r * 0.1, r * 0.08); c.lineTo(d * r * 0.18, r * 0.42); c.fill(); } c.fillStyle = '#3a2624'; c.beginPath(); c.ellipse(0, -r * 0.14, r * 0.2, r * 0.13, 0, 0, TAU); c.fill();
  }
  function bat(x, y, s, t, o = {}) { const v = o.v || 16, n = Math.round(Math.sin(t * v) * 3), big = s > 90, col = big ? ['#6f4a42', '#f0c050'] : ['#6a5650', '#ecd27a']; at(x, y - n / 3 * s * 0.08, () => pic('bat' + (big ? 'B' : 'a') + n, [-66, -66, 66, 40], c => batPaint(c, n / 3, col), big ? 2.6 : 0.9), o.a || 0, s / 60); }

  /* ---------- the lift ---------- */
  function liftBody() { pic('lift', [-200, -150, 200, 44], c => {
    const HL = 165; for (let i = 0; i < 2; i++) QB.beam(c, -HL + 4, 15 + i * 11, HL - 4, 15 + i * 11, 12, WOOD[i ? 2 : 1], i + 4); for (let i = 0; i < 11; i++) { const x = -HL + 15 + i * 30; QB.beam(c, x - 15, 5, x + 15, 5, 13, ['#b58a58', '#a5794c', '#97714a'][i % 3], i + 9); }
    const iron = (x, y, w, h, s) => { const P = Quill.path(g => g.rect(x - w / 2, y - h / 2, w, h)); Quill.form(c, P, '#57565a', { w: 1.5, seed: s }); for (const u of [-1, 1]) for (const v of h > 20 ? [-1, 1] : [0]) A.bolt(c, x + u * w * 0.28, y + v * h * 0.26, 2.2); };
    for (const s of [-1, 1]) { const x = s * (HL - 9); QB.beam(c, x, 14, x, -122, 14, s < 0 ? WOOD[1] : WOOD[0], s + 5); QB.beam(c, x, -84, x - s * 42, -114, 9, WOOD[2], 8); iron(x, 9, 27, 28, s + 3); iron(x, -124, 26, 17, s + 4); }
    QB.beam(c, -HL + 2, -116, HL - 2, -116, 15, '#97714a', 12); for (const s of [-1, 1]) QB.beam(c, s * 60, -1, s * 60, -34, 7, WOOD[2], 3); QB.beam(c, -66, -33, 66, -33, 8, WOOD[0], 6);
    c.save(); c.translate(0, -110); for (const x of [-24, 24]) A.chainOn(c, x, -4, x, 4, 5); QB.boards(c, -36, 2, 72, 27, '#c29a66', 8, { row: 14 }); c.fillStyle = '#3a241a'; c.font = Quill.face('19px "Lilita One", "Arial Rounded MT Bold", sans-serif'); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('LIFT I', 0, 16.5); c.restore();
  }, 1.5); }
  function winch(st, s, turn, hot) {
    at(s * 121, -34, () => { pic('winch', [-26, -26, 26, 44], c => { QB.beam(c, -9, 0, -13, 38, 8, WOOD[2], 3); QB.beam(c, 9, 0, 13, 38, 8, WOOD[2], 4); const P = DPEN.shape(Array.from({ length: 12 }, (_, i) => [Math.cos(i / 12 * TAU) * 18, Math.sin(i / 12 * TAU) * 18])); Quill.form(c, P, '#c4a06a', { w: 1.8, seed: 3 }); const L = []; for (let i = 1; i < 5; i++) { const q = []; for (let j = 0; j <= 20; j++) q.push(Math.cos(j / 20 * TAU) * (3 + i * 3), Math.sin(j / 20 * TAU) * (3 + i * 3)); L.push(q); } Quill.lines(c, L, 1, 'rgba(74,48,28,0.75)', { wob: 0.2, a: 1, b: 1 }); }, 2);
      ctx.save(); ctx.rotate(turn); pic('crank', [-9, -34, 9, 8], c => { QB.beam(c, 0, 3, 0, -22, 6, '#6a6a6e', 4); A.bolt(c, 0, 0, 4); const P = DPEN.shape(Array.from({ length: 9 }, (_, i) => [Math.cos(i / 9 * TAU) * 6, -25 + Math.sin(i / 9 * TAU) * 6])); Quill.form(c, P, '#b8563e', { w: 1.4 }); }, 2); ctx.restore(); if (hot) A.glow(0, 0, 34, '#ffb060', 0.6); });
  }
  // a rope that runs: twisted strands that move with it
  function rope(x0, y0, x1, y1, scroll, w = 6) { const c = raw(); c.save(); c.lineCap = 'butt'; for (const [d, col] of [[3, '#2b1f18'], [0, '#c19c66']]) { c.strokeStyle = col; c.lineWidth = w + d; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); } const l = Math.hypot(x1 - x0, y1 - y0), dx = (x1 - x0) / l, dy = (y1 - y0) / l, st = 9, o = ((scroll % st) + st) % st, V = Lens.view(); c.strokeStyle = 'rgba(80,52,30,0.85)'; c.lineWidth = 1.4; c.beginPath(); for (let s = o; s < l; s += st) { const X = x0 + dx * s, Y = y0 + dy * s; if (Y < V.y - 12 || Y > V.y + V.h + 12) continue; c.moveTo(X - dy * w * 0.5, Y + dx * w * 0.5); c.lineTo(X + dy * w * 0.5 + dx * 5, Y - dx * w * 0.5 + dy * 5); } c.stroke(); c.restore(); }
  const slack = (pts, w = 6) => { const c = raw(); c.save(); c.lineCap = 'round'; for (const [d, col] of [[3, '#2b1f18'], [0, '#c19c66']]) { c.strokeStyle = col; c.lineWidth = w + d; c.beginPath(); c.moveTo(pts[0], pts[1]); if (pts.length > 6) c.bezierCurveTo(...pts.slice(2)); else c.quadraticCurveTo(...pts.slice(2)); c.stroke(); } c.restore(); };
  function lift(st) {
    const L = st.L, T = st.clock; if (st.phase !== 'lift' && st.phase !== 'start' && st.phase !== 'hang') return;
    for (const s of [0, 1]) { const u = (s ? 1 : -1) * 156, c = Math.cos(L.a), n = Math.sin(L.a), x = L.x + c * u + n * 128, y = L.y + n * u - c * 128; if (st.ropes[s]) rope(x, y, L.x * 0.55 + (s ? 1 : -1) * 150, L.y - 1000, L.y * 0.6); else { const w = Math.sin(T * 14) * 26, Y = L.y - 330 - st.t * 160; slack([x, y, x + 20 + w, y + 40, x - 10 - w, y + 80, x + 14, y + 120]); slack([150, Y - 800, 140 + w * 2, Y - 100, 150 + w * 3, Y]); } }
    at(L.x, L.y, () => { liftBody(); for (const h of st.h) winch(st, h.id ? 1 : -1, L.turn[h.id], h.in < 0 && L.v > 80); // the lamp swings the other way
      at(0, -82, () => pic('lamp', [-70, -40, 70, 100], c => A.lantern(c, 0, 0, 29), 1.5), -L.a * 1.5 + Math.sin(T * 3) * 0.05); }, L.a); Lumen.lamp(L.x, L.y - 60, st.dark > 0.3 ? 440 : 340, '#ffdca0', 0.9);
    for (const s of [0, 1]) st.jam[s].forEach((b, i) => { const [ex, ey] = M().endOf(st, s), x = ex - (s ? 1 : -1) * 34 + Math.sin(b.o) * 20 - i * (s ? 14 : -14), y = ey - 66 - i * 19 + Math.sin(T * 9 + b.o) * 4; bat(x, y, 34 * b.s, T + b.o, { v: 24 }); });
  }
  function hero(st, h) {
    const T = st.clock, L = st.L, f0 = h.id ? 1 : -1, sw = h.sw < 0.28 ? h.sw / 0.28 : -1, o = { s: HS, face: f0, rot: h.rot, mood: h.mood, stun: h.stun > 0.3 && h.mood === 'dizzy', vx: 0 };
    if (h.st === 'lift') { const q = L.turn[h.id], hx = f0 * 24, hy = -24; if (h.in < 0) { o.sy = 0.92; o.sx = 1.05; o.hands = [[hx - f0 * 2, hy + 6], [hx, hy - 4]]; o.gaze = [0, 0.4]; } else o.hands = [[hx + Math.sin(q) * 10, hy - Math.cos(q) * 10], [hx + Math.sin(q) * 10 - f0 * 5, hy - Math.cos(q) * 10 + 3]]; if (h.wet > T - 0.4 && !o.mood) o.mood = 'scared'; if (L.v > 480 && !o.mood) o.mood = 'happy'; if (st.phase === 'hang' && st.cut) { o.pose = 'cheer'; o.hands = null; o.vx = Math.sin(T * 16) * 90; } if (sw >= 0) o.hands = [[f0 * 11, -20], [f0 * 14, -24]]; }
    else if (h.st === 'fall' || h.st === 'boing') { o.air = true; o.vy = 300; o.pose = 'cheer'; o.face = h.face || f0; o.vx = 0; const d = h.oy > 60 ? 0.86 : h.oy < -60 ? 1.14 : 1; o.sx = d; o.sy = 2 - d; }
    else if (h.st === 'grab') { o.pose = 'cheer'; o.air = true; o.face = 1; } else if (h.st === 'air') { o.air = true; o.vy = h.vy; o.face = 1; o.pose = 'cheer'; } else { o.face = 1; o.sy = 1 - (h.sq || 0) * 0.2; o.sx = 1 + (h.sq || 0) * 0.16; }
    const pick = rest => { if (h.st !== 'lift') return; const a = rest ? -0.42 : sw < 0.3 ? K.lerp(-0.7, -1.5, sw / 0.3) : K.lerp(-1.5, 1.5, K.smooth((sw - 0.3) / 0.7)); ctx.save(); ctx.translate(h.x, h.y); ctx.rotate(h.rot); ctx.scale(HS * f0, HS); ctx.translate(rest ? -7 : 11, rest ? -7 : -22); if (rest) ctx.scale(0.8, 0.8); ctx.rotate(a); pic('pick', [-26, -46, 26, 22], c => A.pick(c, 0, -9, 50, 0), 3); if (sw > 0.3) { const c = raw(); c.save(); c.lineCap = 'round'; for (const [w, col, al] of [[4, '#2a2320', 0.5], [2.4, '#f6f0da', 0.95]]) { c.strokeStyle = col; c.lineWidth = w * (1 - sw * 0.6); c.globalAlpha = al * (1 - sw); for (const r of [27, 34]) { c.beginPath(); c.arc(0, 0, r, -2.5, -1.4 + (r > 30 ? 0.1 : -0.2)); c.stroke(); } } c.restore(); } ctx.restore(); };
    if (sw < 0) pick(true); Lens.hero(h.id, h.x, h.y, o); if (sw >= 0) pick(false); Lumen.lamp(h.x, h.y - 26, 120, h.id ? '#c9d8f0' : '#ffd0a8', 0.45 * (0.4 + st.dark));
  }

  /* ---------- the hall ---------- */
  // the lake: painted pieces 640 px wide side by side, and light that travels over it
  function lake(st) {
    const m = st.c.marks, y = m.lake, v = Lens.view(), T = st.clock; if (v.y + v.h < y - 60) return; const w = 640, x1 = m.land - 130; for (let n = Math.floor(v.x / w); n * w < Math.min(v.x + v.w, x1 + 60); n++) at(n * w, y, () => pic('lake' + (n & 1), [-1, -6, w + 1, 300], c => { const R = B.rng(5 + (n & 1)), top = '#a9bda4', mid = '#567a78', low = '#1a3036', g = c.createLinearGradient(0, 0, 0, 300); g.addColorStop(0, top); g.addColorStop(0.1, mix(top, mid, 0.6)); g.addColorStop(0.4, mid); g.addColorStop(1, low); c.fillStyle = g; c.fillRect(-1, 0, w + 2, 300); const L = [[], []]; for (let i = 0; i < 190; i++) { const u = Math.pow(R(), 1.7), Y = 4 + u * 280, l = R(14, 60) * (0.6 + u), X = R(6, w - l - 6); L[i & 1].push([X, Y, X + l / 2, Y + R(-1, 1), X + l, Y]); } Quill.lines(c, L[0], 1.6, a_(low, 0.5), { wob: 0.3, seed: 3, a: 0.4, b: 0.5 }); Quill.lines(c, L[1], 1.4, 'rgba(244,244,220,0.45)', { wob: 0.3, seed: 4, a: 0.4, b: 0.5 }); Quill.line(c, [-1, 0, w * 0.3, 0.8, w * 0.7, -0.6, w + 1, 0], 2, 'rgba(250,250,230,0.9)', { a: 1, b: 1, wob: 0 }); }, 1));
    const c = raw(); c.save(); c.lineCap = 'round'; for (let i = 0; i < 26; i++) { const x = v.x + ((i * 197 + T * (14 + i % 4 * 6)) % (v.w + 120)) - 60, yy = y + 8 + (i * 37) % 120, k = 0.5 + 0.5 * Math.sin(T * 1.7 + i * 2.1); if (x > x1) continue; c.globalAlpha = 0.65 * k; c.strokeStyle = '#f6f4da'; c.lineWidth = 1.8; c.beginPath(); c.moveTo(x, yy); c.quadraticCurveTo(x + 12, yy - 1.6, x + 20 + i % 5 * 7, yy); c.stroke(); } c.restore();
    for (const q of feet(st)) if (Lens.see(q[0], 160)) { c.save(); c.strokeStyle = 'rgba(246,244,220,0.7)'; c.lineWidth = 1.8; for (let i = 0; i < 2; i++) { const u = (T * 0.35 + i / 2) % 1; c.globalAlpha = 0.8 * (1 - u); c.beginPath(); c.ellipse(q[0], y + 5, q[1] * (0.9 + u * 0.5), 5 + u * 7, 0, Math.PI * 0.02, Math.PI * 0.98); c.stroke(); } c.restore(); }
  }
  const feet = st => st.c.stacks.map(q => [q.x, q.w * 1.05]);
  function giant(st) { // it sleeps like a hill
    const m = st.c.marks, F = m.floor, T = st.clock, br = Math.sin(T * 0.9) * 5; if (!Lens.see(m.land + 700, 1100)) return;
    at(m.land + 800, F + 20 + br * 0.4, () => pic('hill', [-640, -480, 900, 60], c => { A.bunch(c, 330, -310, 130, G_.teal, 5, { n: 7, stone: 0 }); A.bunch(c, 90, -340, 90, G_.gold, 6, { n: 5, stone: 0 }); A.stone(c, [[-120, 40], [-170, -150], [-60, -300], [160, -370], [420, -330], [640, -180], [760, 40]], 311, { moss: 0.9, rune: [[260, -190, 60, 0]] }); A.stone(c, [[-330, 40], [-360, -90], [-250, -190], [-90, -200], [20, -80], [30, 40]], 312, { moss: 0.7, rune: [[-170, -80, 34, 2]] }); for (let i = 0; i < 9; i++) QB.fern(c, -300 + i * 120, 18, 40 + i % 3 * 16, { leaf: '#6d8b57' }, i + 3); }, 1.1), 0);
    A.golemHead(m.land + 560, F - 205 + br, 1.9, T, { sleep: 1, calm: 1, mood: 'kind' }); A.golemHand(m.land + 330, F - 6, 0.95, T, { ang: -1.45, open: 0.72, calm: 1 }); Lumen.lamp(m.land + 520, F - 260, 460, '#e6f4dc', 0.4);
    for (let i = 0; i < 3; i++) { const u = (T * 0.32 + i / 3) % 1; if (st.phase === 'end') { ctx.globalAlpha = Math.sin(u * Math.PI); bigText('Z', m.land + 430 - u * 60 + Math.sin(u * 6) * 14, F - 330 - u * 150, 20 + u * 26, '#e9f2dc', 1); ctx.globalAlpha = 1; } }
  }
  // two chains, all the way down from the roof of the hall, each with a ring to catch
  function chains(st) {
    const m = st.c.marks, v = Lens.view(), CL = M().CL, roof = m.open + 70; if (v.y + v.h < roof - 20) return;
    for (const h of st.h) {
      const th = h.st === 'grab' ? h.th : st.phase === 'swing' || st.phase === 'bounce' || st.phase === 'end' ? Math.sin(st.clock * 2 + h.id) * 0.12 * Math.exp(-(st.phase === 'swing' ? 0 : st.t) * 0.4) : Math.sin(st.clock * 1.1 + h.id) * 0.01, px = M().ringX(h.id), py = m.ring - CL;
      let top = py; while (top - 300 > m.open - 70) { top -= 300; const y = top; if (y < v.y + v.h && y + 300 > v.y) at(px, y, () => pic('links', [-14, -4, 14, 304], c => A.chainOn(c, 0, 0, 0, 304, 25), 1.2)); }
      if (Math.abs(top - Lens.y) < 500) at(px, top, () => pic('staple', [-48, -60, 48, 34], c => { const P = DPEN.shape([[-34, -46, 1], [34, -48, 1], [36, 14, 1], [-35, 16, 1]]); Quill.fill(c, DPEN.shape([[-28, -38, 1], [44, -40, 1], [46, 28, 1], [-26, 28, 1]]), 'rgba(18,20,20,0.35)'); Quill.form(c, P, '#6b655e', { w: 2, seed: 3 }); for (const X of [-25, 26]) for (const Y of [-37, 6]) A.bolt(c, X, Y, 4.6); Quill.lines(c, [[-13, -22, -13, -2, -6, 8, 6, 8, 13, -2, 13, -22]], 9, '#241e1a', { a: 1, b: 1, wob: 0.1, smooth: 1 }); Quill.lines(c, [[-13, -22, -13, -2, -6, 8, 6, 8, 13, -2, 13, -22]], 5, '#a39a8c', { a: 1, b: 1, wob: 0.1, smooth: 1 }); }, 1.2)); if (v.y + v.h < py) continue;
      at(px, py, () => { pic('chain', [-26, -8, 26, CL + 26], c => { A.chainOn(c, 0, -2, 0, CL - 22, 25); const ring = Array.from({ length: 25 }, (_, i) => [Math.cos(i / 24 * TAU) * 17, CL - 6 + Math.sin(i / 24 * TAU) * 17]).flat(); Quill.lines(c, [ring], 11, '#2a2018', { a: 1, b: 1, wob: 0.2 }); Quill.lines(c, [ring], 6.6, '#d9a440', { a: 1, b: 1, wob: 0.2 }); Quill.lines(c, [ring.slice(28, 44)], 2, '#fff4cc', { wob: 0.1 }); }, 1.2); }, -th);
      if (h.st === 'fall') { Lumen.lamp(px, m.ring, 170, '#ffe0a0', 0.7); A.glow(px, m.ring - 6, 50 + Math.sin(st.clock * 6) * 8, '#ffd76a', 0.6); }
    }
  }
  function catchers(st) {
    const m = st.c.marks; if (!Lens.see(0, 5000) || Lens.view().y + Lens.view().h < m.ring) return;
    st.c.catch.forEach((q, id) => { if (Lens.see(q.x, 300)) at(q.x, q.y, () => A.springShroom('ct' + id, q.h, q.pal, q.seed, A.spring(st.catch ? st.catch[id] : -9, st.clock), 1.1)); });
    st.c.shrooms.forEach((q, i) => { if (Lens.see(q.x, 300)) at(q.x, q.y, () => A.springShroom('ls' + i, q.h, q.pal, q.seed, A.spring(q.s, st.clock), 1.2)); });
  }
  function wind(st) { // strokes of air that rush up past whoever falls fast
    const v = Lens.view(), T = st.clock, k = st.phase === 'fall' ? 1 : st.phase !== 'lift' ? 0 : clamp((st.L.v - 380) / 180, 0, 1) * 0.7; if (k < 0.05) return; const c = raw(); c.save(); c.lineCap = 'round'; c.strokeStyle = '#f4f2e2';
    for (let i = 0; i < 22; i++) { const x = v.x + ((i * 137.5) % 100) / 100 * v.w, L = v.h + 300, y = v.y + v.h + 150 - ((i * 211 + T * (1500 + i % 5 * 160)) % L), e = Math.abs((x - v.x) / v.w - 0.5) * 2, l = 90 + i % 4 * 40; c.globalAlpha = 0.5 * k * (0.2 + e); c.lineWidth = 1.2 + i % 3 * 0.6; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 3, y + l / 2, x, y + l); c.stroke(); } c.restore();
  }
  function pieces(st) {
    const COL = { wood: () => pic('pw', [-20, -9, 20, 9], c => QB.beam(c, -16, 0, 16, 0, 11, WOOD[0], 3)), rock: () => pic('pr', [-22, -22, 22, 22], c => QB.rock(c, 0, 14, 34, { mid: '#857a6c' }, 4)) }; for (const r of st.rubble) at(r.x, r.y, () => { ctx.globalAlpha = clamp((2.4 - r.t) * 2, 0, 1); if (r.what === 'gem') pic('pg' + r.i, [-20, -26, 20, 26], c => A.crystal(c, 0, 20, 42, 0, [G_.teal, G_.ice, G_.gold, G_.rose][r.i], r.i + 5, { w: 0.5 })); else COL[r.what](); }, r.a, r.s / 20);
  }
  // what is left of the lift tumbles along
  function wreck(st) { if (st.phase !== 'fall' || st.t > 5) return; const L = st.L, u = st.t; [[-210, -150, 1.2, 0], [190, -230, -0.9, 1], [20, -330, 0.6, 2], [-90, -420, -1.4, 0], [260, -420, 1.1, 1]].forEach(([x, y, w, k], i) => at(x * (1 + u * 0.1), L.y + y - u * 70 + Math.sin(u * 2 + i) * 20, () => { if (k === 0) pic('wr0', [-112, -14, 112, 30], c => { for (let i = 0; i < 6; i++) QB.beam(c, -90 + i * 32, 4, -64 + i * 32, 4, 12, WOOD[i & 1], i); QB.beam(c, -98, 16, 90, 14, 11, WOOD[2], 3); }); else if (k === 1) pic('wr1', [-20, -82, 42, 82], c => { QB.beam(c, 0, 70, 0, -70, 13, WOOD[1], 5); QB.beam(c, 0, -34, 34, -66, 8, WOOD[2], 6); }); else winch(st, 0.0001, u * 5); }, u * w + i)); }

  /* ---------- the picture ---------- */
  function draw(st) {
    const L = st.L, T = st.clock, k = st.k || 0, D = st.dark, m = st.c.marks; Lens.flow(0, 0); const day = K.lerp([0.9, 0.82, 0.92, 0.94, 0.95][k], 0.74, D);
    Lumen.look({ day, dayCol: ['#fff0dc', '#dbe2ea', '#f2faec', '#f2f8f0', '#fbf7ea'][k], rays: 0, bloom: 0.16, vignette: 0.26 + D * 0.12, shadowTint: ['#2a1c18', '#14161e', '#10201e', '#101e24', '#182220'][k] });
    ctx.save(); if (Lens.view().y > m.open + 40) hall(st); else shaft(st); ctx.restore(); if (D > 0) { const c = raw(); c.fillStyle = `rgba(12,12,20,${D * (Lumen.on() ? 0.06 : 0.3)})`; c.fillRect(0, 0, W, H); }
    ctx.save(); Lens.apply(); belts(st); const v = Lens.view(), see = (y, a) => y > v.y - a && y < v.y + v.h + a; for (const q of st.it) if (q.kind === 'water' && v.y < q.y + q.len + 60 && v.y + v.h > q.y - 640) curtain(st, q); ctx.restore(); Lumen.mark();
    ctx.save(); Lens.apply(); lake(st); giant(st); for (const q of st.it) if (!q.done && see(q.y, 320) && (q.kind === 'ledge' || q.kind === 'spike')) ledge(st, q);
    for (const q of st.it) if (q.kind === 'planks' && see(q.y, 400)) planks(st, q); M().land().draw({ view: v }); catchers(st); chains(st);
    // light in the walls
    for (let y = Math.floor(v.y / 330) * 330; y < v.y + v.h + 330; y += 330) if (y < m.open - 100 && y > -200) { const h = hash(y, 5), s = h & 1 ? 1 : -1, kk = M().areaAt(y); Lumen.lamp(s * (M().half(y, s > 0 ? 1 : 0) - 24), y + h % 90, 280, kk === 0 ? '#ffd8a0' : kk === 1 ? '#c2cfda' : ['#dff2e4', '#dcecf0', '#f6e6c0'][h % 3], 0.5); }
    for (const g of st.gems) if (!g.got && see(g.y, 40)) A.gem(g.x, g.y, 10.5, T + g.y * 0.01, A.GEMS[g.col]);
    wreck(st); lift(st); for (const h of [st.h[1], st.h[0]]) hero(st, h);
    // a spike to chop: a mark round where to hit it
    for (const q of st.it) if (q.kind === 'spike' && !q.done && q.y - L.y > -40 && q.y - L.y < 420 && st.phase === 'lift') { const [ex] = M().endOf(st, q.side); if (q.side ? q.e - ex < 90 : ex - q.e < 90) aim(q.e + (q.side ? 40 : -40), q.y, 40 + Math.sin(T * 6) * 4, T * 1.4, PCOL[q.side]); }
    // rocks from above
    for (const q of st.it) if (q.kind === 'rock' && q.on && !q.done) { const h = st.h[q.side], u = q.t / M().S.rockT, y = h.y - 78 - (1 - u) * 620, c = raw(); c.fillStyle = `rgba(24,18,18,${0.4 * u})`; c.beginPath(); c.ellipse(h.x, h.y + 1, 14 + 26 * u, 5 + 5 * u, h.rot, 0, TAU); c.fill(); at(h.x, y, () => pic('boulder', [-44, -44, 44, 44], c => QB.rock(c, 0, 30, 70, { mid: '#94897a' }, 6), 1.5), q.t * 5); if (u > 0.55) { const w = clamp((u - 0.55) / 0.45, 0, 1); aim(h.x, h.y - 78, 34 + (1 - w) * 46, 0.4, w > 0.72 ? '#eec46a' : '#f4f0e0'); } }
    // bats
    for (const q of st.it) { if (q.kind === 'bats' && q.on && !q.done) for (let i = 0; i < q.n; i++) { const [ex, ey] = M().endOf(st, q.side), u = K.smooth(clamp(q.t / 0.85, 0, 1)), sx = q.side ? 520 : -520; bat(K.lerp(sx, ex, u) + Math.sin(q.t * 9 + i * 2) * 30 * (1 - u), K.lerp(ey + 260 - i * 90, ey - 70 - i * 18, u), 34, T + i, { v: 26 }); } if (q.kind === 'swoop' && q.on && !q.done) { const s = -q.dir, wx = s * (M().half(q.y, s > 0 ? 1 : 0) - 60); if (q.t < 1.25) at(wx, q.y - 10, () => { const o = clamp(q.t * 3, 0, 1), c = raw(); pic('hole', [-70, -64, 70, 64], z => { const P = DPEN.shape([[-54, -10], [-34, -44], [4, -54], [40, -40], [56, -4], [40, 36], [0, 50], [-40, 36]]); Quill.fill(z, P, '#17141a'); Quill.ink(z, P, 2.4, '#100e12', { wob: 0.6 }); Quill.hatch(z, [-60, -56, 120, 110], { gap: 4, len: 10, w: 1, col: '#2a2630', a: 0.8, dens: 0.4 }); }); for (const u of [-16, 16]) { c.fillStyle = '#f0c050'; c.beginPath(); c.ellipse(u, 0, 9, 11 * o, 0, 0, TAU); c.fill(); c.strokeStyle = '#17141a'; c.lineWidth = 2; c.stroke(); c.fillStyle = '#17141a'; c.beginPath(); c.ellipse(u + q.dir * 2, 2, 3, 6 * o, 0, 0, TAU); c.fill(); } }); else bat(q.x, q.y, 150, T, { v: 11, a: q.dir * 0.12 }); } }
    for (const f of st.fly) if (f.gem) { if (f.t >= 0) A.gem(f.x, f.y, 10, T * 3, A.GEMS[f.col]); } else bat(f.x, f.y, 30 * f.s, T, { v: 30, a: f.t * 6 });
    pieces(st); A.fx.draw(st); wind(st); ctx.restore(); if (st.phase === 'swing' || st.phase === 'bounce' || st.phase === 'end') A.front('c39hall', Lens.x - W / 2, 0, Math.max(1, Lens.zz));
  }
  // a ring of four strokes round a spot
  const aim = (x, y, r, a, col) => { const c = raw(); c.save(); c.translate(x, y); c.rotate(a); c.lineCap = 'round'; for (const [w, cl] of [[8, '#2a2018'], [4.6, col]]) { c.strokeStyle = cl; c.lineWidth = w; for (let i = 0; i < 4; i++) { c.beginPath(); c.arc(0, 0, r, i * TAU / 4 + 0.24, (i + 1) * TAU / 4 - 0.24); c.stroke(); } } c.restore(); };
  // pictures that are wanted later in the ride, for the painters: every place of the shaft, then the whole ride at a walk, so that
  // each ledge, gate and fall is named in the order in which it comes, and the hall with the hand that sleeps there
  function pictures(st) {
    for (let k = 0; k < 4; k++) for (let i = 0; i < 2; i++) wellPic(k, i, 0); for (const n of [-3, -2, -1, 0, 1, 2, 3]) for (const s of [20, 150]) bat(0, 0, s, Math.asin(n / 3) / 16); A.smalls({ glows: ['#ffb060'] });
    if (!Quill.scouting) return; const m = st.c.marks, L = st.L, was = [L.y, st.k, st.phase, st.t], cam = [Lens.zz, Lens.x, Lens.y];
    try { for (let y = 0; y < m.lake + 420; y += 420) { L.y = y; st.k = M().areaAt(y); st.phase = y > m.open ? 'swing' : 'lift'; Lens.cut(0.8, 0, y); draw(st); } st.k = 4; st.phase = 'fall'; st.t = 1; Lens.cut(0.8, 0, m.snap); draw(st); st.phase = 'end'; for (const x of [330, 700, m.land + 330, m.land + 900]) { Lens.cut(0.8, x, m.floor - 190); draw(st); } } finally { [L.y, st.k, st.phase, st.t] = was; Lens.cut(...cam); }
  }

  /* ---------- words and buttons ---------- */
  const WHY = { out: ['down', 'Let out!'], brake: ['up', 'Brake!'], full: ['down', 'Full speed!'], slow: ['up', 'Brake!'], bat: ['act', 'Shoo!'], rock: ['act', 'Hit it!'], spike: ['act', 'Chop it!'], glide: [['left', 'right'], 'Glide'], grab: ['act', 'Grab the ring!'], letgo: ['act', 'Let go!'] };
  function hud(st) {
    Lens.time(st.waiting); HUD.count(0, () => A.gem(0, 0, 8, G.clock, G_.teal, { glow: 0 }), st.nGem); HUD.count(1, () => { ctx.fillStyle = C.gold; ctx.beginPath(); ctx.moveTo(0, 8); ctx.lineTo(-8, -1); ctx.lineTo(-3, -1); ctx.lineTo(-3, -8); ctx.lineTo(3, -8); ctx.lineTo(3, -1); ctx.lineTo(8, -1); ctx.closePath(); ctx.fill(); }, Math.max(0, Math.round((st.phase === 'swing' || st.phase === 'bounce' || st.phase === 'end' ? (st.h[0].y + st.h[1].y) / 2 : st.L.y) * M().S.m / 5) * 5) + ' m');
    if (st.phase === 'lift') { const v = Lens.view(), q = st.it.find(a => !a.done && (a.kind === 'ledge' || a.kind === 'spike') && a.y > v.y + v.h - 20 && a.y < v.y + v.h + 420); if (q) HUD.point(Lens.sx((q.side ? 1 : -1) * 250), H + 60, { col: '#ff9f43' }); }
    if (G.introT <= 0 && !st.waiting) for (const id of [0, 1]) { const p = M().plan(st, id); if (!p.why) continue; const steer = p.why === 'out' || p.why === 'brake'; if (steer && st.L.y > 6200 && !(st.clock - st.hitT < 4)) continue; if (p.why === 'letgo' && !(st.h[id].th > 0.2 && st.h[id].fwd)) continue; HUD.prompt(id, WHY[p.why][0], WHY[p.why][1]); }
    if (st.waiting) HUD.say('Taking a break. Press any key to ride on.', 0.4); if (st.msg) K.drawMsg(st, st.msg); K.prompter(st); for (const id of [0, 1]) if (st.hints[id]) HUD.prompt(id, [], st.hints[id].text);
  }
  K.liftArt = { land, draw, hud, pictures, bat, rope, winch, body: liftBody, ledgeRock, wellAt }; // (the second half is for the preview)
})();
