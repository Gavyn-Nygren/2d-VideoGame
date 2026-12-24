/* Pip & Bo - 39-2 Sleeping Golem: the picture, drawn by hand (Dec 2026). CAVE.golemArt = { draw(st), hud(st), pictures() }. The
   rules are in sleeping-golem.js.

   The giant is a set of kept pictures (stones drawn by A.stone), one for each part of the body, set down where pose(st) says
   (st.T). Its hands and head are A.golemHand and A.golemHead of cave-giants.js. What can be stood on is green: every edge the
   heroes run on has a strip of turf on it (turf()).
     hall()    outside: the backdrop, and a row of pillars that slides by when it walks
     land()    the floor of the hall between its two walls, the miners' camp, the two mushrooms
     body()    the giant, back to front;  limb() lays one long stone between two joints
     inner()   the room of its heart: a dome of fitted stones, six stone ribs that grow out of its sides, and cords that carry
               the light of the heart to the ribs as the next beat comes
     thorn(), crab(), rock(), seed(), hero()  the things and the two of them
   Painters are called through `pic` (kept pictures, plain pen: Quill.pure). What is put on live uses raw(). */
'use strict';

(() => {
  const K = CAVE, A = K.art, TAU = Math.PI * 2, B = Brush, G_ = A.GEM, HS = 1.46, lerp = K.lerp, HP = A.ROCK.hall, mix = (a, b, t) => hexOf(qMix(hexOf(a), hexOf(b), t)), a_ = (c, a) => rgbaOf(hexOf(c), a), raw = () => Quill.raw(ctx), ink_ = (c, a) => hexOf(Quill.inkOf(hexOf(c), a));
  const M = () => MODES.cavegolem, RED = '#dc4f38', WOOD = ['#a5794c', '#8a6442', '#74553b'];
  const at = (x, y, rot, fn, k = 1) => { ctx.save(); ctx.translate(x, y); if (rot) ctx.rotate(rot); if (k !== 1) ctx.scale(k, k); fn(); ctx.restore(); };
  const pic = (key, box, paint, k = 1.15, air = 0) => Lens.pic('gm' + key, 0, 0, box, c => { const u = Quill.pure, a = Quill.air; Quill.pure = true; Quill.air = air; try { paint(Quill.raw(c)); } finally { Quill.pure = u; Quill.air = a; } }, k);
  const mirror = p => p.map(([x, y]) => [-x, y]).reverse(), side_ = i => (i & 1 ? 1 : -1);
  // strokes with an ink line round them, for what moves
  const cord = (c, w, col, path, ink = '#241e1c') => { c.lineCap = c.lineJoin = 'round'; for (const [d, cl] of [[Math.max(1.6, Math.min(3.4, w * 0.5)), ink], [0, col]]) { c.strokeStyle = cl; c.lineWidth = w + d; c.beginPath(); path(c); c.stroke(); } };

  /* ---------- turf on what can be stood on ---------- */
  function turf(c, pts, seed, o = {}) {
    const f = x => { for (let i = 1; i < pts.length; i++) if (x <= pts[i][0] || i === pts.length - 1) { const [ax, ay] = pts[i - 1], [bx, by] = pts[i]; return ay + (by - ay) * clamp((x - ax) / (bx - ax || 1), 0, 1); } return pts[0][1]; }, x0 = pts[0][0], x1 = pts[pts.length - 1][0];
    A.mossOn(c, f, x0, x1, o.much === undefined ? 0.36 : o.much, seed, true); QB.grass(c, x0 + 2, x1 - 2, x => f(x) + 2, 9, ['#5c7d45', '#93a95a'], seed);
    if (o.bloom !== 0) { const R = B.rng(seed + 3); for (let x = x0 + R(10, 60); x < x1 - 8; x += R(50, 130)) QB.bloom(c, x, f(x) + 1, R(9, 15), R(-2, 2), R.pick(['#e8d9a8', '#d9a24e', '#dfe6dc']), 0, R.int(1, 99), 0.8); }
  }
  const fern = (c, x, y, s, seed) => QB.fern(c, x, y + 3, s, { leaf: '#6d8b57' }, seed), caps = (c, x, y, s, seed) => { for (const [d, k] of [[-0.6, 0.72], [0.55, 0.86], [0, 1.2]]) A.shroom(c, x + d * s, y + 3, s * k * 1.25, { cap: A.CAPS[seed % 4], kind: 0 }, seed + (d > 0 ? 2 : d < 0 ? 1 : 0)); };

  /* ---------- the stones of the body ---------- */
  const PARTS = {
    back: () => pic('back', [-350, -800, 350, 130], c => { const dim = { lit: '#8b8f7c', mid: '#5f665c', dark: '#1d2624', rim: '#b9bca0' }; for (const [x, y, s, i] of [[-250, -420, 96, 1], [250, -400, 92, 2], [-262, -560, 70, 3], [262, -546, 74, 4]]) { c.save(); c.translate(x, y); c.rotate(x < 0 ? -1.2 : 1.2); A.bunch(c, 0, 0, s, i & 1 ? G_.teal : G_.gold, 40 + i, { n: 6, stone: 0 }); c.restore(); } A.stone(c, [[-190, -720], [0, -734], [190, -720], [300, -560], [270, -300], [190, 40], [-190, 40], [-270, -300], [-300, -560]], 401, { pal: dim, round: 0.1 }); }, 1),
    pel: () => pic('pel', [-240, -90, 240, 170], c => { A.stone(c, [[-52, 66], [52, 66], [40, 146], [-40, 146]], 406, { rune: [[0, 112, 18, 3]] }); A.stone(c, [[-196, -50], [-70, -78], [70, -78], [196, -50], [212, 30], [120, 104], [-120, 104], [-212, 30]], 405, { rune: [[0, 10, 34, 1]] }); }),
    belly: () => pic('belly', [-240, -70, 240, 330], c => {
      A.stone(c, [[-190, 34], [-150, -6], [-60, -16], [60, -16], [150, -6], [190, 34], [214, 160], [170, 282], [60, 308], [-60, 308], [-170, 282], [-214, 160]], 411, { round: 0.3, rune: [[0, 150, 62, 0]] });
      const L = []; for (let i = 0; i < 3; i++) { const q = []; for (let k = 0; k <= 10; k++) { const a = 0.4 + i * 0.1 + (2.34 - i * 0.2) * k / 10; q.push(Math.cos(a) * (96 + i * 26), 150 + Math.sin(a) * (96 + i * 26)); } L.push(q); } Quill.lines(c, L, 2.6, a_('#2b322e', 0.75), { smooth: true, wob: 0.5, seed: 3, a: 0.3, b: 0.3 }); Quill.lines(c, L.map(q => q.map((v, i) => (i & 1 ? v + 3.4 : v))), 1.6, 'rgba(255,250,222,0.4)', { smooth: true, wob: 0.5, seed: 3, a: 0.3, b: 0.3 });
      turf(c, [[-178, 6], [-110, -12], [110, -12], [178, 6]], 3); caps(c, -146, 0, 24, 4); fern(c, 146, 0, 46, 6); }),
    rib: () => pic('rib', [-290, -70, 290, 210], c => { A.stone(c, [[-248, 0], [-100, -6], [100, -6], [248, 0], [262, 60], [216, 150], [90, 182], [-90, 182], [-216, 150], [-262, 60]], 421, { rune: [[-150, 78, 24, 2], [150, 78, 24, 2]] }); turf(c, [[-238, 2], [238, 2]], 8); fern(c, -200, 4, 52, 9); caps(c, 196, 4, 22, 11); }),
    plate: () => pic('plate', [-10, -290, 300, 30], c => A.stone(c, [[4, -14], [4, -214], [54, -246], [196, -238], [262, -166], [252, -44], [186, -4]], 431, { rune: [[136, -122, 44, 3]], moss: 0.4 })),
    collar: () => pic('collar', [-260, -110, 260, 130], c => { A.stone(c, [[-228, -38], [-124, 8], [124, 8], [228, -38], [236, 30], [120, 84], [-120, 84], [-236, 30]], 441, { rune: [[0, 46, 20, 1]] }); turf(c, [[-216, -34], [-120, 10], [120, 10], [216, -34]], 12); caps(c, -170, -16, 20, 14); }),
    // its right shoulder as we see it (x to the right = away from the neck)
    sh: v => pic('sh' + v, [-250, -210, 280, 200], c => { const m = v ? q => q : mirror, X = v ? 1 : -1, P = m([[-158, -20], [-84, -84], [28, -104], [124, -70], [176, -10], [178, 74], [92, 146], [-60, 146], [-146, 66]]); c.save(); c.translate(X * 132, -46); c.rotate(X * 0.8); A.bunch(c, 0, 0, v ? 92 : 104, v ? G_.teal : G_.gold, 7 + v, { n: 6, stone: 0 }); c.restore(); A.stone(c, P, 451 + v, { round: 0.26, rune: [[X * 20, 34, 46, v ? 0 : 2]] }); turf(c, m([[-150, -24], [-80, -78], [30, -96], [120, -64], [168, -12]]), 20 + v); if (!v) fern(c, 92, -64, 60, 23); }),
    up: v => pic('up' + v, [-240, -130, 250, 130], c => { const m = v ? mirror : q => q; A.stone(c, m([[-204, -34], [-154, -78], [40, -84], [205, -76], [216, -20], [200, 58], [110, 86], [-130, 80], [-204, 30]]), 461 + v, { rune: [[v ? -20 : 20, 8, 34, 1]] }); turf(c, m([[-150, -76], [200, -76]]), 30 + v); caps(c, v ? 96 : -96, -76, 19, 32 + v); }),
    fo: v => pic('fo' + v, [-260, -160, 260, 190], c => { const m = v ? mirror : q => q, X = v ? -1 : 1; c.save(); c.translate(X * 110, 64); c.rotate(Math.PI - X * 0.5); A.bunch(c, 0, 0, 94, G_.teal, 11 + v, { n: 6, stone: 0 }); c.restore(); A.stone(c, m([[-212, -56], [-196, -76], [60, -82], [152, -74], [190, -20], [170, 58], [60, 84], [-190, 78], [-214, 40]]), 471 + v, { rune: [[X * -30, 6, 38, 3], [X * 90, 4, 26, 0]] }); turf(c, m([[-205, -72], [150, -72]]), 40 + v); fern(c, X * 60, -72, 50, 42 + v); }),
    thigh: v => pic('thigh' + v, [-260, -120, 260, 130], c => A.stone(c, [[-214, -60], [-60, -88], [150, -84], [222, -30], [216, 50], [120, 92], [-120, 86], [-220, 40]], 481 + v, { rune: [[0, 4, 40, v ? 2 : 0]], moss: 0.5 })),
    shin: v => pic('shin' + v, [-250, -110, 250, 120], c => A.stone(c, [[-206, -50], [-60, -76], [170, -64], [214, -10], [200, 60], [-40, 80], [-210, 50]], 491 + v, { rune: [[20, 0, 34, 3]], moss: 0.3 })),
    knee: v => pic('knee' + v, [-190, -160, 190, 150], c => { const m = v ? q => q : mirror; A.stone(c, m([[-124, -62], [-64, -94], [62, -94], [122, -64], [136, 20], [84, 104], [-70, 108], [-134, 30]]), 501 + v, { round: 0.26, rune: [[0, 10, 40, 2]] }); turf(c, m([[-116, -62], [-62, -88], [62, -88], [116, -62]]), 50 + v); if (v) fern(c, 78, -74, 50, 52); else caps(c, -76, -74, 22, 52); }),
    foot: v => pic('foot' + v, [-200, -110, 200, 80], c => { const s = v ? 1 : -1, P = [[-96, -48], [-20, -84], [80, -58], [150, -4], [158, 58], [-96, 60], [-112, 8]]; QB.shadow(c, s * 24, 60, 330, 0.4); A.stone(c, s > 0 ? P : mirror(P), 511 + v, { moss: 0.6, rune: [[s * -10, -6, 26, 1]] }); for (let i = 0; i < 3; i++) { const x = s * (62 + i * 38); A.stone(c, [[x - 19, 22 - 6 * i], [x + 15, 24 - 6 * i], [x + 20, 62], [x - 20, 62]], 515 + i + v * 5, { round: 0.3 }); } }),
  };
  const limb = (key, v, x0, y0, x1, y1, L) => at((x0 + x1) / 2, (y0 + y1) / 2, Math.atan2(y1 - y0, x1 - x0), () => { const d = Math.hypot(x1 - x0, y1 - y0); ctx.scale(clamp(d / L, 0.7, 1.25), 1); PARTS[key](v); });
  const part = (T, fn) => at(T.x, T.y, T.a, fn);

  const side = v => (v < 0 ? -1 : 1) * Math.max(0.35, Math.abs(v)); // a stone or a hand turning over
  function body(st, front) {
    const T = st.T, t = st.clock, c = st.calm, p2 = M().P2, up = [0, 1].map(i => { const s = i ? 1 : -1; const a = p2(T['sh' + i], -s * 12, 48); return Math.atan2(T['el' + i].y - a[1], T['el' + i].x - a[0]); });
    const heart = (x, y, r) => A.heart(x, y, r, c, t);
    const arm = i => { const E = T['el' + i], u = T['up' + i], f = T['fo' + i]; at(u.x, u.y, i ? up[i] : up[i] - Math.PI, () => PARTS.up(i)); heart(E.x, E.y, 58); at(f.x, f.y, i ? f.dir : f.dir - Math.PI, () => { ctx.scale(1, side(st.fk[i])); PARTS.fo(i); }); };
    const legs = i => { const h = T['hip' + i], k = T['kn' + i], f = T['ft' + i]; heart(h.x, h.y, 60); limb('thigh', i, h.x, h.y, k.x, k.y, 455); heart(f.x, f.y - 40, 46); limb('shin', i, k.x, k.y, f.x, f.y - 20, 420); part(f, () => PARTS.foot(i)); part(k, () => PARTS.knee(i)); };
    const sit = st.rise < 0.5;
    part(T.pel, PARTS.back); if (!sit) { legs(0); legs(1); }
    part(T.pel, PARTS.pel);
    // the chest, shut or open
    const o = K.smooth(st.chest); part(T.chest, () => { if (o > 0) { chestCave(); heartGem(0, -118, 0.42 + o * 0.12, st, 0.9); } else A.heart(0, -124, 74, c, t); for (const s of [-1, 1]) { ctx.save(); ctx.translate(s * o * 122, o * 6); ctx.scale(s, 1); ctx.rotate(o * 0.12); PARTS.plate(); ctx.restore(); } }); if (o > 0) { const [hx, hy] = p2(T.chest, 0, -122); Lumen.lamp(hx, hy, 260 + o * 260, A.calmCol(c), o * 0.6); }
    part(T.chest, PARTS.rib); heart(...p2(T.belly, 0, 18), 54); part(T.belly, PARTS.belly); if (sit) { legs(0); legs(1); }
    heart(T.collar.x, T.collar.y - 26, 70); part(T.collar, PARTS.collar);
    A.golemHead(T.head.x, T.head.y, 1.75, t, { ang: T.head.a, calm: c, look: st.look, blink: st.blink, open: st.open, sleep: 1 - st.awake, mood: st.phase === 'calm' && st.t > 4 ? 'happy' : st.phase === 'carry' ? 'wow' : c > 0.6 ? 'kind' : 'cross' });
    if (st.awake > 0.5) for (const s of [-1, 1]) { const [ex, ey] = p2(T.head, s * 80, -22); Lumen.lamp(ex, ey, 170, A.calmCol(c), 0.35 * (1 - st.blink)); }
    for (const i of [0, 1]) if (!sit && !front) { const [x, y] = p2(T['sh' + i], (i ? -1 : 1) * 12, 48); heart(x, y, 64); }
    for (const i of [0, 1]) { arm(i); part(T['sh' + i], () => PARTS.sh(i)); }
    // the hands: folded in its lap, or out
    for (const i of [0, 1]) { if (i === 1 && !sit) continue; hand(st, i); }
  }
  const handOpts = (st, i) => { const ph = st.phase; return i ? { open: st.shield > 0.3 ? 1 : 0.86 } : { open: ph === 'climb' ? 0.8 : ph === 'carry' ? 0.9 : ph === 'ride' ? 0.94 : 0.7 }; };
  const chestCave = () => pic('cave', [-200, -260, 200, 20], c => { const P = DPEN.shape([[-176, -122], [-140, -204], [-40, -242], [60, -238], [150, -196], [178, -112], [150, -40], [40, -2], [-60, -4], [-150, -46]]); Quill.fill(c, P, '#1b1f22'); Quill.ink(c, P, 3, '#14181a', { wob: 0.6, seed: 2 }); const g = Quill.cut(c, P); Quill.hatch(g, [-180, -246, 360, 248], { gap: 5, len: 16, w: 1.2, col: '#39443f', a: 0.7, dens: 0.5, seed: 4 }); Quill.glue(g); }); // the hollow behind the plates
  const knuckles = () => pic('knuck', [-250, -140, 130, 10], q => turf(q, [[-226, -92], [-150, -117], [60, -121], [106, -96]], 61), 1);
  function hand(st, i) {
    const h = st.T['ha' + i], w = st.T['wr' + i], c = Math.cos(h.dir), n = Math.sin(h.dir), ride = st.phase === 'ride' && !i; A.heart(w.x, w.y, 56, st.calm, st.clock);
    at(h.x + c * 26, h.y + n * 26 - (ride ? 8 : 0), h.dir + Math.PI / 2, () => { ctx.scale(side(st.hk[i]), 1); A.golemHand(0, 0, 1.42, st.clock, Object.assign({ arm: 0, calm: st.calm }, handOpts(st, i))); });
    if (ride) at(h.x, h.y, h.a, knuckles);
  }

  /* ---------- its heart: one great cut crystal, red where the thorn hurts it, teal when it is well ---------- */
  const OUT = [[0, 208], [-78, 150], [-150, 66], [-184, -34], [-168, -120], [-104, -172], [0, -150], [104, -172], [168, -120], [184, -34], [150, 66], [78, 150]];
  const heartPic = n => pic('heart' + n, [-270, -280, 270, 290], c => {
    const R = B.rng(77), I = OUT.map(([x, y]) => [x * 0.54, y * 0.52 - 8]), N = OUT.length, base = A.calmCol(n / 5), dark = mix(base, '#1d1c28', 0.62), pale = mix(base, '#fff6dc', 0.72), ink = ink_(base), P = L => Quill.path(g => { L.forEach(q => g.lineTo(q[0], q[1])); g.closePath(); });
    for (const [x, y, h, a, k] of [[-150, 60, 90, -2.1, 0], [150, 60, 84, 2.1, 1], [-176, -60, 74, -1.4, 2], [178, -58, 82, 1.4, 0], [-92, 140, 84, -2.6, 1], [92, 142, 76, 2.6, 2], [-130, -140, 66, -0.8, 0], [132, -138, 62, 0.8, 1]]) for (const d of [-0.3, 0.3, 0]) A.crystal(c, x * 0.86, y * 0.86, h * (d ? 0.72 : 1), a + d, [mix(base, G_.ice, 0.5), base, mix(base, G_.gold, 0.4)][k], 300 + Math.round(x) + d * 10, { w: 0.34 });
    const lines = [], face = (L, lit) => { const p = P(L), l = clamp(lit + R(-0.1, 0.1), 0, 1), col = l < 0.5 ? mix(dark, base, l * 2) : mix(base, pale, l * 2 - 1); Quill.fill(c, p, col); if (l < 0.42) { const [a, b, d] = L; for (let i = 1; i < 6; i++) { const u = i / 6; lines.push([a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[0] + (d[0] - a[0]) * u, a[1] + (d[1] - a[1]) * u]); } } }, dir = (x, y) => { const l = Math.hypot(x, y) || 1; return 0.5 + 0.5 * (x / l * 0.53 - y / l * 0.85); }, edges = [];
    for (let i = 0; i < N; i++) { const j = (i + 1) % N, m = [(OUT[i][0] + OUT[j][0]) / 2 * 0.8 + R(-6, 6), (OUT[i][1] + OUT[j][1]) / 2 * 0.8 + R(-6, 6)], d = dir(m[0], m[1]); face([OUT[i], OUT[j], m], d); face([OUT[i], m, I[i]], d * 0.86 + 0.05); face([OUT[j], I[j], m], d * 0.9); face([I[i], m, I[j]], d * 0.7 + 0.22); edges.push([...OUT[i], ...m], [...OUT[j], ...m], [...I[i], ...m], [...I[j], ...m], [...OUT[i], ...I[i]], [...I[i], ...I[j]]); }
    const mid = [4, -18]; for (let i = 0; i < N; i++) { const j = (i + 1) % N; face([I[i], I[j], mid], 0.56 + (i & 1) * 0.12 + dir(I[i][0], I[i][1]) * 0.2); edges.push([...I[i], ...mid]); }
    Quill.lines(c, lines, 1.1, a_(ink, 0.45), { wob: 0.2, seed: 4 }); Quill.lines(c, edges, 1.7, a_(ink, 0.8), { wob: 0.25, seed: 5, a: 0.6, b: 0.6 }); Quill.lines(c, edges.map(q => [q[0] + 2, q[1] + 2, q[2] + 2, q[3] + 2]), 1, 'rgba(255,252,230,0.45)', { wob: 0.25, seed: 5, a: 0.3, b: 0.3 }); Quill.ink(c, P(OUT), 4, ink, { wob: 0.4, seed: 8 }); Quill.lines(c, [[60, -140, 112, -148, 144, -112], [128, -96, 152, -40]], 5, 'rgba(255,254,240,0.8)', { wob: 0.4, smooth: true });
    A.stone(c, [[-134, -166], [-70, -198], [70, -198], [134, -166], [104, -134], [-104, -134]], 541, { round: 0.24 }); turf(c, [[-128, -164], [-70, -190], [70, -190], [128, -164]], 71, { bloom: 0 });
  }, 1.1);
  function heartGem(x, y, k, st, dull) {
    const q = st.th[2], cl = Math.max(st.phase === 'blast' ? 1 : 0, q.out ? 1 : q.got / (q.n + 1)), t = st.clock, p = Math.max(st.pound, 0.4 + 0.4 * Math.sin(t * 3)) * (dull || 1), col = A.calmCol(cl);
    at(x, y, 0, () => { A.glow(0, 0, 300, col, 0.16 + 0.24 * st.pound); const b = 1 + st.pound * 0.05; ctx.scale(b, b); heartPic(Math.round(cl * 5)); A.glow(0, 0, 120 + p * 40, mix(col, '#fff6dc', 0.5), 0.1 + p * 0.22); }, k);
  }

  /* ---------- the room of its heart ---------- */
  const RIBX = side_, WALL = 552; // (its side walls stand this far from the middle)
  const ribLen = i => WALL - M().RIBS[i][0] + 90;
  // a rib grows out of the wall, thick there and thinner towards its tip, flat on top
  const ribPic = i => { const s = RIBX(i), L = ribLen(i), b = s > 0 ? [-150, -70, L + 10, 200] : [-L - 10, -70, 150, 200]; pic('rb' + i, b, c => { const m = s > 0 ? q => q : mirror, R = B.rng(i + 40); for (let k = 0; k < 5; k++) { c.save(); c.translate(s * (-70 + k * 50), 38 + k * 6); c.scale(1, -1); A.crystal(c, 0, 0, R(26, 58), R(-0.2, 0.2), [G_.teal, G_.ice, G_.gold][k % 3], 60 + i * 5 + k); c.restore(); }
    A.stone(c, m([[-130, 4], [-60, -2], [60, -2], [L * 0.6, 0], [L, -2], [L, 172], [L * 0.72, 112], [L * 0.4, 70], [40, 48], [-60, 40], [-118, 30]]), 560 + i, { round: 0.12, rune: [[s * 10, 23, 13, i % 4], [s * (L * 0.5), 34, 18, (i + 1) % 4]] }); turf(c, m([[-124, 3], [L, 2]]), 90 + i, { bloom: 0.8 }); }, 1.1); };
  const roomBack = () => pic('room', [-900, -1500, 900, 420], c => {
    const R = B.rng(5), g = c.createRadialGradient(0, -540, 60, 0, -560, 1080); g.addColorStop(0, '#b59a80'); g.addColorStop(0.3, '#7d7468'); g.addColorStop(0.7, '#41474a'); g.addColorStop(1, '#1f282c'); c.fillStyle = g; c.fillRect(-900, -1500, 1800, 1920);
    // stones fitted into a dome
    for (let r = 7; r >= -1; r--) { const n = Math.max(8, 11 + r * 4), r0 = 214 + r * 118, r1 = r0 + 116; for (let i = 0; i < n; i++) { const a = (i + (r & 1) * 0.5 + R(-0.06, 0.06)) / n * TAU, b = a + TAU / n * 0.985, L = []; for (let k = 0; k <= 4; k++) { const w = a + (b - a) * k / 4; L.push([Math.cos(w) * r1, -560 + Math.sin(w) * r1 * 1.04]); } for (let k = 4; k >= 0; k--) { const w = a + (b - a) * k / 4; L.push([Math.cos(w) * r0, -560 + Math.sin(w) * r0 * 1.04]); }
      const x = Math.cos((a + b) / 2) * (r0 + 58), y = -560 + Math.sin((a + b) / 2) * (r0 + 58) * 1.04; if (Math.abs(x) > 960 || y > 480 || y < -1560) continue; const d = clamp(r / 7, 0, 1) * 0.8, P = DPEN.shape(L.map((q, k) => [q[0] + R(-3, 3), q[1] + R(-3, 3), k === 0 || k === 4 || k === 5 || k === 9 ? 1 : 0])), col = mix(mix('#8d8371', R.pick(['#6d7a76', '#94876c', '#7a7a70']), 0.5), '#2a3436', 0.12 + d * 0.62); Quill.fill(c, P, mix(col, '#1c2426', 0.4)); Quill.form(c, P, col, { w: 1.7, a: 0.5, shade: 0.8, seed: r * 40 + i }); if (R() < 0.2) A.rune(c, x, y, 22, R.int(0, 3), mix(col, '#7fd0c0', 0.5), 0.14); } }
    // the way up through its neck, light falling in
    { const P = DPEN.shape(Array.from({ length: 16 }, (_, i) => { const a = i / 16 * TAU; return [Math.cos(a) * 168 + R(-8, 8), -1392 + Math.sin(a) * 84 + R(-5, 5), 0]; })); Quill.fill(c, P, '#dfe3c8'); Quill.ink(c, P, 3, '#2a322f', { wob: 0.5 }); for (const [w0, w1, al] of [[150, 420, 0.12], [110, 300, 0.12], [60, 170, 0.12]]) { const q = c.createLinearGradient(0, -1392, 0, -300); q.addColorStop(0, `rgba(242,238,206,${al * 1.6})`); q.addColorStop(1, 'rgba(242,238,206,0)'); c.fillStyle = q; c.beginPath(); c.moveTo(-w0, -1392); c.lineTo(w0, -1392); c.lineTo(w1, -300); c.lineTo(-w1, -300); c.fill(); } }
    const v = c.createRadialGradient(0, -540, 260, 0, -560, 980); v.addColorStop(0, 'rgba(24,28,30,0)'); v.addColorStop(1, 'rgba(16,20,24,0.5)'); c.fillStyle = v; c.fillRect(-900, -1500, 1800, 1920);
  }, 0.62, 0.3);
  const roomFloor = () => pic('roomf', [-660, -90, 660, 420], c => { A.stone(c, [[-660, 0], [-300, -4], [300, -4], [660, 0], [660, 200], [660, 420], [-660, 420], [-660, 200]], 751, { round: 0.03, rune: [[-240, 96, 44, 0], [0, 116, 60, 2], [240, 96, 44, 1]] }); turf(c, [[-560, 2], [560, 2]], 80); for (const [x, s] of [[-430, 74], [452, 66], [-350, 42]]) A.bunch(c, x, 6, s, x < -400 ? G_.gold : G_.teal, x + 900, { n: 6, stone: '#7d7a68' }); for (const [x, s] of [[-392, 60], [386, 74]]) fern(c, x, 4, s, 9 + (x > 0)); caps(c, 156, 2, 26, 6); caps(c, -196, 2, 24, 9); }, 0.95);
  // the near walls, a pile of its great side stones; the ribs come out between them
  const roomSide = s => pic('roomw' + (s > 0 ? 1 : 0), s > 0 ? [WALL - 130, -1500, 900, 420] : [-900, -1500, 130 - WALL, 420], c => { const R = B.rng(s > 0 ? 8 : 9); for (let i = 0; i < 9; i++) { const y = 306 - i * 212, w = R(-10, 24); if (i % 2 === 0) { c.save(); c.translate(s * (WALL + 14 + w), y + R(-30, 30)); c.rotate(s * -1.35); A.bunch(c, 0, 0, R(74, 118), R.pick([G_.teal, G_.ice, G_.gold]), 30 + i, { n: 6, stone: 0 }); c.restore(); } A.stone(c, [[WALL + w, -104], [900, -108], [920, 104], [WALL + 8 + w, 106]].map(([x, d]) => [s * x, y + d]), 700 + i + (s > 0 ? 20 : 0), { round: 0.12, moss: i & 1 ? 0.5 : 0, pal: { lit: '#8d8d7a', mid: '#62665c', dark: '#1f2624', rim: '#cfd0b2' }, rune: i & 1 ? [[s * (WALL + 110), y, 40, i % 4]] : null }); } }, 0.95);
  function inner(st) {
    const T = st.T, X = T.room.x, t = st.clock, per = M().S.beat * (st.gold ? 1.15 : 1), u = clamp(st.beatT / per, 0, 1), q = st.th[2], cl = st.phase === 'blast' ? 1 : q.got / (q.n + 1), warm = A.calmCol(cl), hot = st.pound, c = raw();
    at(X, 0, 0, roomBack); at(X, 0, 0, roomFloor);
    // light runs from the heart along a cord to every rib and gets there with the beat
    c.save(); for (let i = 0; i < 6; i++) { const r = T['rb' + i], s = RIBX(i), x1 = r.x + s * 96, y1 = r.y + 40, P = [[X + s * 110, -560], [X + s * 230, lerp(-560, y1, 0.2) + 60], [X + s * 300, y1 + 96], [x1, y1]], bz = w => { const v = 1 - w; return [0, 1].map(k => v * v * v * P[0][k] + 3 * v * v * w * P[1][k] + 3 * v * w * w * P[2][k] + w * w * w * P[3][k]); }, line = g => { g.moveTo(...P[0]); g.bezierCurveTo(...P[1], ...P[2], ...P[3]); };
      cord(c, 13, mix('#5a5f56', warm, 0.3), line); c.globalAlpha = 0.5 + hot * 0.5; c.strokeStyle = mix(warm, '#fff2d0', 0.35); c.lineWidth = 3.6; c.beginPath(); line(c); c.stroke(); c.globalAlpha = 1;
      for (let k = 0; k < 4; k++) { const w = u * 1.08 - k * 0.045; if (w > 0 && w < 1) { const [x, y] = bz(w), z = 10 - k * 1.8; c.fillStyle = '#241e1c'; c.beginPath(); c.arc(x, y, z + 2, 0, TAU); c.fill(); c.fillStyle = k ? warm : mix(warm, '#fff8dc', 0.7); c.beginPath(); c.arc(x, y, z, 0, TAU); c.fill(); } } }
    c.restore();
    for (let i = 0; i < 6; i++) { const r = T['rb' + i], k = clamp((u - 0.55) / 0.45, 0, 1), al = Math.max(k * 0.75, hot); part(r, () => { ribPic(i); if (al > 0.03 && st.phase === 'heart') { const g = c.createRadialGradient(0, 0, 0, 0, 0, 1), col = hot > k ? '#fff0c4' : mix(warm, '#ffe9b0', 0.4); g.addColorStop(0, a_(col, 0.95)); g.addColorStop(0.6, a_(col, 0.45)); g.addColorStop(1, a_(col, 0)); c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha *= al * 0.7; c.scale(150, 15 + hot * 7); c.fillStyle = g; c.fillRect(-1, -1, 2, 2); c.restore(); } }); Lumen.lamp(r.x, r.y - 20, 150, warm, 0.1 + 0.3 * Math.max(hot, u * u * 0.6)); }
    at(X, 0, 0, () => { roomSide(-1); roomSide(1); });
    heartGem(T.hrt.x, T.hrt.y, 1, st); Lumen.lamp(T.hrt.x, T.hrt.y, 560, warm, st.phase === 'blast' ? 0.4 : 0.45 + hot * 0.4); Lumen.lamp(X, -1250, 520, '#f2eecf', 0.5);
    if (st.phase === 'blast') { const k = clamp(st.t / 0.7, 0, 1), w = lerp(10, 210, K.smooth(k)), g = c.createLinearGradient(X - w, 0, X + w, 0); c.save(); g.addColorStop(0, 'rgba(232,246,222,0)'); g.addColorStop(0.3, `rgba(200,236,214,${0.5 * k})`); g.addColorStop(0.5, `rgba(252,252,232,${0.85 * k})`); g.addColorStop(0.7, `rgba(200,236,214,${0.5 * k})`); g.addColorStop(1, 'rgba(232,246,222,0)'); c.fillStyle = g; c.fillRect(X - w, -2600, w * 2, 2200); c.strokeStyle = 'rgba(70,116,104,0.75)'; c.lineWidth = 2.6; c.lineCap = 'round'; for (let i = 0; i < 16; i++) { const h = hash(i, 3), y = -400 - ((h % 1400) + t * (1500 + h % 600)) % 1500, x = X + ((h >>> 6) % 100 / 50 - 1) * w * 0.7; c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - 90); c.stroke(); } c.restore(); }
  }

  /* ---------- the hall ---------- */
  const PH = 744, pillar = v => pic('pillar' + v, [-130, -4, 130, PH + 4], c => A.pillar(c, 0, 0, PH, [150, 118][v], A.haze(HP, '#8d9a84', 0.3), 3 + v, 0.6), 0.8, 0.24);
  const plinth = () => pic('plinth', [-190, -120, 190, 40], c => { const p = A.haze(HP, '#8d9a84', 0.26); for (const [y, w] of [[-104, 212], [-56, 262]]) A.stone(c, [[-w / 2, y], [w / 2, y], [w / 2, y + 50], [-w / 2, y + 50]], 90 + w, { round: 0.06, pal: { mid: p.mid, lit: p.lit, dark: p.dark, rim: p.rim } }); const R = B.rng(6); for (let i = 0; i < 9; i++) QB.rock(c, -168 + i * 42 + R(-8, 8), 14 + R(-4, 12), R(34, 66), { mid: p.mid, moss: '#7c9a5c' }, i); }, 0.8, 0.24);
  function hall(st) {
    const wx = st.wx; ctx.save(); A.scene('c39hall', Lens.x - W / 2 + wx * 0.4, clamp(-Lens.y - 240, -40, 3400), Math.max(1, Lens.zz)); ctx.restore();
    Lens.layer(0.62, W / 2, 0, v => { const y1 = H / 2 - H / 2 * 0.62 + 8, gap = 620, off = W / 2 - wx * 0.62, i0 = Math.floor((v.x - 200 - off) / gap), i1 = Math.ceil((v.x + v.w + 200 - off) / gap); for (let i = i0; i <= i1; i++) { const x = off + i * gap + hash(i, 4) % 150; for (let y = y1 - PH; y > v.y - PH; y -= PH) if (y < v.y + v.h) at(x, y, 0, () => pillar(hash(i, 7) >>> 3 & 1)); if (y1 < v.y + v.h + 130) at(x, y1, 0, plinth); } });
  }
  let _land = null; const land = () => _land || (_land = DPEN.ground(Crag.make({ key: 'cavegolem', seed: 392, wob: 6, step: 26, zoom: 1, rocks: [
    [[-2700, 760], [-2700, -1500], [-2320, -1420], [-2200, -980], [-2060, -640], [-1990, -300], [-1880, -170], [-1836, -30], [-1790, 0], [-1200, 0], [-400, 0], [400, 0], [1200, 0], [1790, 0], [1830, -40], [1900, -210], [2010, -330], [2080, -700], [2230, -1040], [2330, -1440], [2700, -1500], [2700, 760]]],
    grow: [
      { every: 120, up: 0.7, box: 150, s: [30, 78], stand: true, paint: (c, s, R, q) => { if (Math.abs(q.x + 1480) < 420 || Math.abs(Math.abs(q.x) - 830) < 170) return; const k = R(); if (k < 0.3) A.bunch(c, 0, 8, s, R.pick([G_.teal, G_.ice, G_.gold]), R.int(1, 999), { n: 6, stone: '#737d74' }); else if (k < 0.68) QB.fern(c, 0, 4, s * 0.8, { leaf: '#6d8b57' }, R.int(1, 999)); else if (k < 0.82) caps(c, 0, 0, s * 0.42, R.int(0, 40)); else QB.rock(c, 0, 8, s * 0.7, { mid: '#7d877c', moss: '#7c9a5c' }, R.int(1, 999)); } },
      { every: 210, side: true, box: 170, s: [60, 120], paint: (c, s, R) => A.bunch(c, 0, 10, s, R.pick([G_.teal, G_.gold, G_.ice]), R.int(1, 999), { n: 6, stone: '#737d74' }) },
    ] }), () => 'c39hall'));
  const at2 = (c, x, y, a, fn) => { c.save(); c.translate(x, y); c.rotate(a); fn(); c.restore(); };
  // the camp of the miners who found it: a tent, their boxes, a lamp on a post, a sign
  const camp = () => pic('camp', [-440, -340, 420, 60], c => {
    const T = -236, h = 214, col = '#b9774a', ink = ink_(col), back = DPEN.shape([[T - 60, -h + 26, 1], [T + 96, -h + 14, 1], [T + 150, 4, 1], [T + 20, 4, 1]]), front = DPEN.shape([[T - 64, -h + 20, 1], [T - 152, 6, 1], [T - 80, 2], [T + 36, 6, 1]]), slope = DPEN.shape([[T - 64, -h + 20, 1], [T + 20, -h + 26], [T + 98, -h + 8, 1], [T + 128, -90], [T + 176, 4, 1], [T + 100, 0], [T + 36, 6, 1], [T - 10, -100]]);
    QB.shadow(c, T, 6, 380, 0.35); void back; QB.beam(c, T - 64, 8, T - 62, -h - 6, 9, WOOD[1], 2); Quill.fill(c, front, mix(col, '#2a1c18', 0.62)); { const f = (P, cl, sd) => { Quill.form(c, P, cl, { w: 2.2, a: 0.6, shade: 0.7, seed: sd }); }; f(DPEN.shape([[T - 64, -h + 20, 1], [T - 152, 6, 1], [T - 116, 4, 1], [T - 84, -70], [T - 62, -120]]), mix(col, '#e8c090', 0.25), 4); f(DPEN.shape([[T - 64, -h + 20, 1], [T - 56, -110], [T - 22, -60], [T + 4, 4, 1], [T + 36, 6, 1], [T - 10, -100]]), col, 5); f(slope, mix(col, '#f0d0a0', 0.2), 6); }
    const F = []; for (let i = 0; i < 7; i++) { const u = (i + 0.6) / 7.4; F.push([lerp(T - 60, T + 94, u), -h + 28 - u * 10, lerp(T - 10, T + 128, u), -96, lerp(T + 40, T + 170, u), 0]); } Quill.lines(c, F, 1.4, a_(ink, 0.5), { smooth: true, wob: 0.6, seed: 3, a: 0.2, b: 0.5 }); for (const [x, y, s] of [[T + 86, -120, 26], [T + 40, -60, 30]]) { const P = DPEN.shape([[x - s / 2, y - s / 2, 1], [x + s / 2, y - s / 2 + 3, 1], [x + s / 2 + 5, y + s / 2, 1], [x - s / 2 + 4, y + s / 2 + 2, 1]]); Quill.form(c, P, mix(col, '#6d8b57', 0.6), { w: 1.4, seed: s }); }
    Quill.lines(c, [[T + 98, -h + 8, T + 190, 4], [T - 64, -h + 16, T - 176, 6]], 2.2, '#6d5a40', { wob: 0.2, a: 1, b: 1 }); QB.beam(c, T + 190, 10, T + 184, -12, 5, WOOD[2], 3); QB.beam(c, T - 176, 10, T - 170, -10, 5, WOOD[2], 4);
    QB.crate(c, -16, 4, 62, {}); QB.crate(c, 42, 4, 48, {}); QB.crate(c, 6, -56, 42, {}); QB.barrel(c, 98, 4, 60, {}); A.pick(c, 72, -8, 74, -0.5);
    QB.beam(c, 168, 8, 172, -190, 13, WOOD[1], 3); QB.beam(c, 164, -182, 232, -194, 9, WOOD[1], 4); QB.beam(c, 172, -146, 206, -188, 6, WOOD[2], 6); A.lantern(c, 222, -186, 32);
    QB.beam(c, 322, 8, 322, -120, 13, WOOD[2], 5); at2(c, 322, -138, -0.05, () => { QB.boards(c, -94, -46, 188, 88, '#b08a5c', 8, { row: 29, nails: 1 }); c.fillStyle = '#3a241a'; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.font = Quill.face('38px "Lilita One", "Arial Rounded MT Bold", sans-serif'); c.fillText('Shhh!', 0, -4); c.font = Quill.face('22px "Lilita One", "Arial Rounded MT Bold", sans-serif'); c.fillText('Big one asleep', 0, 25); });
  }, 1.15);
  const SPAL = [{ cap: '#cf8a45', kind: 1, wide: 3.4 }, { cap: '#5486b4', kind: 1, wide: 3.4 }], SSIZE = []; const spring = (s, k) => { if (!SSIZE[s]) SSIZE[s] = A.shroomFor(98, SPAL[s], 5 + s); return A.springShroom('gm' + s, SSIZE[s], SPAL[s], 5 + s, k); };
  function ground(st) {
    const v = Lens.view(), wx = st.wx; if (v.y + v.h < -420 && wx > 200) return; ctx.save(); ctx.translate(-wx, 0); land().draw({ view: { x: v.x + wx, y: v.y, w: v.w, h: v.h } }); at(-1480, 4, 0, camp); ctx.restore(); Lumen.lamp(-1258 - wx, -160, 300, '#ffd9a0', 0.8);
    for (const s of [0, 1]) { const t0 = st['sm' + s]; at((s ? 1 : -1) * M().S.shroom - wx, -98, 0, () => spring(s, t0 === undefined ? 0 : A.spring(t0, st.clock))); }
  }
  // dust in the light, its snore, its breath
  function air(st) {
    const v = Lens.view(), t = st.clock, c = raw(); for (let i = 0; i < 18; i++) { const h = hash(i, 8), x = v.x + ((h % 2000) / 2000 * v.w + t * (8 + h % 14) - v.x * 0.2 + 1e6) % v.w, y = v.y + (((h >>> 9) % 1000) / 1000 * v.h + Math.sin(t * 0.7 + i) * 30 + t * -6 + 1e6 - v.y * 0.2) % v.h; c.fillStyle = `rgba(246,242,214,${0.3 + 0.25 * Math.sin(t * 2 + i)})`; c.beginPath(); c.arc(x, y, 1.6 + i % 3 * 0.7, 0, TAU); c.fill(); }
    // (a stroke of moving air: pale, with a thin dark side so that it reads on light stone too)
    const gust = (w, al, path) => { c.lineCap = 'round'; for (const [d, col, o] of [[0, '#4d5c58', 2.4], [0, '#fbfbea', 0]]) { c.save(); c.translate(o * 0.6, o); c.globalAlpha = al * (o ? 0.35 : 1); c.strokeStyle = col; c.lineWidth = w + d; c.beginPath(); path(c); c.stroke(); c.restore(); } };
    if (st.phase === 'climb') {
      const T = st.T, y0 = T.chest.y, y1 = T.collar.y - 60; for (let i = 0; i < 14; i++) { const h = hash(i, 2), u = ((st.inhale ? 1 : -0.55) * t * (0.8 + h % 50 / 100) + (h % 97) / 97 + 50) % 1, x = ((h >>> 5) % 200 - 100) * (1 - u * 0.5) + Math.sin(u * 6 + i) * 14, y = lerp(y0, y1, u); gust(3, Math.max(0, Math.sin(u * Math.PI)) * (st.inhale ? 0.85 : 0.22), g => { g.moveTo(x, y + 30); g.quadraticCurveTo(x + 9, y + 8, x, y - 26); }); }
      for (let i = 0; i < 3; i++) { const u = (t * 0.26 + i / 3) % 1; ctx.globalAlpha = Math.sin(u * Math.PI); bigText('Z', T.head.x + 250 + u * 90 + Math.sin(u * 6) * 14, T.head.y - 60 - u * 230, 30 + u * 40, '#eef2dc', 1); ctx.globalAlpha = 1; }
    }
    const e = st.ev; if (e && e.kind === 'blow' && st.phase === 'ride') { const T = st.T, x0 = T.head.x - 80, y0 = T.head.y + 120, on = e.on; for (let i = 0; i < 30; i++) { const h = hash(i, 6), u = on ? (t * (1.5 + h % 60 / 100) + (h % 89) / 89) % 1 : 1 - (t * 0.9 + (h % 89) / 89) % 1, r = on ? 1100 * u : 260 * u, x = x0 - r, y = y0 + (T.fo0.y - 90 - y0) * Math.min(1, r / 700) + ((h >>> 5) % 200 - 100) * (0.25 + u * 0.9); gust(on ? 4.4 : 2.4, Math.sin(u * Math.PI) * (on ? 0.85 : 0.45), g => { g.moveTo(x, y); g.quadraticCurveTo(x - 40, y - 8, x - (on ? 110 : 40), y + 4); }); } }
  }

  /* ---------- things ---------- */
  // a thorn: a black splinter as tall as they are, barbed, with embers in its cracks
  const thornPic = hot => pic('thorn' + hot, [-90, -190, 90, 44], c => {
    const ink = '#1a1214', V = []; for (const [dx, h, a, sd] of [[-34, 80, -0.5, 3], [36, 88, 0.48, 4], [-16, 118, -0.2, 5], [18, 126, 0.2, 6], [0, 166, 0, 7]]) { A.crystal(c, dx, 20, h, a, hot ? '#8a3530' : '#5b2a30', sd, { w: 0.27 }); const q = [dx, 12]; let x = dx, y = 12; const R = B.rng(sd * 7); for (let i = 0; i < 5; i++) { x += Math.sin(a) * h * 0.17 + R(-6, 6); y -= Math.cos(a) * h * 0.17; q.push(x, y); } V.push(q); }
    Quill.lines(c, V, 5, a_('#e0603a', 0.55), { wob: 0.3, a: 0.6, b: 0.1, seed: 2 }); Quill.lines(c, V, 2.2, hot ? '#ffe2a0' : '#f3a35c', { wob: 0.3, a: 0.6, b: 0.1, seed: 2 });
    for (const [x, y, d] of [[-17, -58, -1], [15, -34, 1], [13, -92, 1], [-12, -110, -1]]) { const P = Quill.path(g => { g.moveTo(x, y + 9); g.quadraticCurveTo(x + d * 9, y - 1, x + d * 24, y - 14); g.quadraticCurveTo(x + d * 6, y - 12, x - d * 1, y - 7); g.closePath(); }); Quill.form(c, P, '#4a2a2e', { w: 1.7, seed: x }); } void ink;
  }, 1.5);
  const chip = k => pic('rub' + k, [-32, -34, 32, 18], c => QB.rock(c, 0, 11, [46, 38, 34, 42, 46][k], { mid: '#9a9480' }, k + 1), 1.3);
  function thornAt(st, i) {
    const q = st.th[i], f = M(); if (q.out || !f.SURF[q.on] || (i === 2) !== (st.phase === 'heart')) return; const [x, y] = f.spot(st, q.on, q.lx), u = q.got / q.n, t = st.clock, hot = q.hot ? 0.5 + 0.5 * Math.sin(t * 14) : 0, s = [1.0, 1.0, 1.02, 1.12][i], j = q.sh * Math.sin(t * 60) * 4, own = f.thorn(st) === q;
    const line = []; for (let d = -105; d <= 105; d += 15) line.push(f.spot(st, q.on, q.lx + d)); ctx.save(); ctx.beginPath(); ctx.moveTo(x - 260, y - 420); for (const [X, Y] of line) ctx.lineTo(X, Y + 7); ctx.lineTo(x + 260, y - 420); ctx.clip(); // (what is in the stone doesn't show)
    at(x + j, y + 16 - u * 52, [0.1, -0.06, 0.05, 0.03][i] + q.sh * Math.sin(t * 47) * 0.03, () => { A.glow(0, -40, 120, RED, 0.14 + 0.08 * Math.sin(t * 5) + hot * 0.2); thornPic(0); if (q.hot) { ctx.save(); ctx.globalAlpha *= hot; thornPic(1); ctx.restore(); } }, s); ctx.restore(); Lumen.lamp(x, y - 60, 190, RED, 0.3 + hot * 0.4);
    for (const [k, d] of [[0, -58], [4, 62], [1, -32], [2, 34], [3, 2]]) { const [X, Y] = f.spot(st, q.on, q.lx + d * s); at(X, Y, 0, () => chip(k)); }
    if (own && !q.hot && q.near && (q.near[0] || q.near[1])) { const v = Lens.view(), g = v.w / W, yy = Math.max(y - 196 * s - 10, v.y + 24 * g), x0 = yy < v.y + (HUD.low + 40) * g ? Math.min(x, v.x + v.w - 180 * g - q.n * 12.5) : x, c = raw(); /* (always in the picture, and never under the counters) */ for (let k = 0; k < q.n; k++) { const xx = x0 + (k - (q.n - 1) / 2) * 25; c.fillStyle = '#241e1c'; c.beginPath(); c.arc(xx, yy, 9.5, 0, TAU); c.fill(); c.fillStyle = k < q.got ? '#eec46a' : '#8a8576'; c.beginPath(); c.arc(xx, yy, 6.4, 0, TAU); c.fill(); } }
  }
  const crabBody = () => pic('crab', [-40, -74, 40, 6], c => { A.bunch(c, 0, -22, 40, G_.amber, 5, { n: 6, stone: 0 }); const P = DPEN.shape([[-25, -12], [-20, -24], [0, -31], [20, -24], [25, -12], [16, -3], [0, 0], [-16, -3]]); Quill.form(c, P, '#c0664c', { w: 2, seed: 3 }); Quill.lines(c, [[-15, -20, 0, -24, 15, -20], [-19, -12, 0, -15, 19, -12]], 1.1, 'rgba(60,24,20,0.6)', { smooth: true, wob: 0.3 }); }, 1.8), claw = () => pic('claw', [-6, -18, 24, 16], c => { const P = Quill.path(g => { g.moveTo(0, -3); g.quadraticCurveTo(7, -17, 20, -11); g.quadraticCurveTo(12, -8, 11, -2); g.quadraticCurveTo(15, 0, 21, 0); g.quadraticCurveTo(14, 12, 2, 6); g.closePath(); }); Quill.form(c, P, '#c97558', { w: 1.7, seed: 5 }); }, 2);
  function crab(st, q) {
    if (q.dead || q.x === undefined || M().partOf(st) !== q.part) return; const t = st.clock * 13 + q.x0, d = q.d, c = raw(); at(q.x, q.y, 0, () => { for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const z = Math.sin(t + i * 2 + s) * 5; cord(c, 3.6, '#a3543f', g => { g.moveTo(s * 13, -12); g.quadraticCurveTo(s * (25 + i * 4), -24 + i * 3, s * (24 + i * 8) + z, 0); }, '#2a1614'); } crabBody();
      for (const s of [-1, 1]) at(s * 22, -18 + Math.sin(t * 0.7 + s) * 3, s * -0.3, () => { if (s < 0) ctx.scale(-1, 1); claw(); });
      for (const s of [-1, 1]) { c.fillStyle = '#2a1614'; c.beginPath(); c.arc(s * 7 + d * 2, -23, 6.4, 0, TAU); c.fill(); c.fillStyle = '#fbf3de'; c.beginPath(); c.arc(s * 7 + d * 2, -23, 4.8, 0, TAU); c.fill(); c.fillStyle = '#2a1614'; c.beginPath(); c.arc(s * 7 + d * 3.6, -23, 2.4, 0, TAU); c.fill(); } });
  }
  const ROCK = [[[-40, -20], [-10, -44], [34, -34], [46, 4], [22, 40], [-26, 38], [-48, 12]], [[-46, 6], [-28, -36], [18, -44], [44, -14], [36, 30], [-8, 44]], [[-34, -34], [20, -42], [46, 0], [28, 36], [-20, 44], [-44, 10]], [[-20, -46], [26, -30], [40, 18], [4, 46], [-36, 28], [-42, -14]]];
  const rockPic = k => pic('rock' + k, [-64, -78, 64, 64], c => { if (k & 1) A.bunch(c, 6, -26, 40, G_.teal, k, { n: 4, stone: 0 }); A.stone(c, ROCK[k], 571 + k, { round: 0.2 }); }, 1.3);
  function rock(st, q) {
    if (q.t < 0) return; const D = M().S.rockT + (st.gold ? M().S.goldTell : 0), u = clamp(q.t / D, 0, 1), [x, y] = M().spot(st, q.on, q.lx), r = 54, c = raw(); c.save(); c.fillStyle = `rgba(20,20,18,${0.2 + 0.4 * u})`; c.beginPath(); c.ellipse(x, y, r * (0.3 + 0.7 * u), 12 * (0.3 + 0.7 * u), 0, 0, TAU); c.fill(); for (const [w, col] of [[6.4, '#2a2018'], [3.6, u > 0.7 ? '#eec46a' : '#f6efd6']]) { c.strokeStyle = col; c.lineWidth = w; c.setLineDash([13, 9]); c.lineDashOffset = -st.clock * 40; c.beginPath(); c.ellipse(x, y, r, 13, 0, 0, TAU); c.stroke(); } c.restore(); at(x, y - 40 - Math.pow(1 - u, 1.15) * 900, q.t * 4, () => rockPic(q.v), 1.05);
  }
  // the seed of a cave dandelion, big enough to carry somebody
  const seed = () => pic('seed', [-76, -150, 76, 14], c => {
    const L = [], D = []; for (let i = 0; i < 25; i++) { const a = -Math.PI / 2 + (i - 12) * 0.112, l = 66 - Math.abs(i - 12) * 0.9, x = Math.cos(a) * l, y = -72 + Math.sin(a) * l; L.push([0, -72, x * 0.5, -72 + Math.sin(a) * l * 0.54, x, y]); for (const d of [-0.5, -0.25, 0.25, 0.5]) D.push([x * 0.94, -72 + Math.sin(a) * l * 0.94, x + Math.cos(a + d * 2) * 9, y + Math.sin(a + d * 2) * 9]); }
    const P = Quill.path(g => { g.moveTo(0, -70); g.arc(0, -72, 70, -Math.PI / 2 - 1.36, -Math.PI / 2 + 1.36); g.closePath(); }); c.fillStyle = 'rgba(250,246,222,0.34)'; P.on(c); c.fill(); Quill.lines(c, L, 1.8, '#4f584a', { wob: 0.2, seed: 2 }); Quill.lines(c, L, 0.9, '#f6f0d4', { wob: 0.2, seed: 2 }); Quill.lines(c, D, 1.1, '#fffbe6', { wob: 0.1, seed: 3 }); Quill.lines(c, [[0, 6, 2, -34, 0, -72]], 5, '#3c4030', { smooth: true, a: 1, b: 1 }); Quill.lines(c, [[0, 6, 2, -34, 0, -72]], 2.8, '#a9b47a', { smooth: true, a: 1, b: 1 }); QB.ball(c, 0, 4, 6, '#a07a4c', 3);
  }, 1.5);
  function hero(st, h) {
    const T = st.clock, air = !h.s, o = { s: HS, face: h.face, mood: h.mood, stun: h.stun > 0.3 && h.mood === 'dizzy', vx: h.s ? h.vx : 0 }; if (h.inv > 0 && h.st === 'run' && h.stun <= 0 && Math.floor(T * 14) % 2 && h.inv < 0.9 && st.phase !== 'crown') ctx.globalAlpha = 0.65;
    if (h.st === 'spore') at(h.x, h.y - 58, Math.sin(T * 3) * 0.14, seed);
    if (h.st === 'held') { o.hands = [[-10, -4], [10, -4]]; o.gaze = [0.6, -0.7]; } else if (h.st === 'leap' || h.st === 'blast') { o.air = true; o.vy = -200; o.pose = 'cheer'; o.rot = h.st === 'blast' ? Math.sin(T * 6 + h.id * 2) * 0.35 : 0; if (h.st === 'leap') { const u = clamp(h.t / 0.6, 0, 1); o.s = HS * lerp(1, 0.55, u); } }
    else if (h.st === 'spore') { o.air = true; o.vy = 60; o.rot = Math.sin(T * 3) * 0.14; o.pose = 'cheer'; }
    else if (h.pull > 0) { const f = h.face; o.hands = [[f * 15, -20], [f * 17, -13]]; o.rot = -f * 0.3; o.sy = 0.94; o.sx = 1.05; o.mood = 'strain'; }
    else if (h.hold > 0) { o.sy = 0.74; o.sx = 1.2; o.hands = [[-13, -1], [13, -1]]; o.mood = o.mood || 'focus'; } else if (air) { o.air = true; o.vy = h.vy; o.vx = h.vx; if (h.boing && h.vy < -200) { o.pose = 'cheer'; o.sy = 1.1; o.sx = 0.92; } }
    else { o.sy = 1 - h.sq * 0.22; o.sx = 1 + h.sq * 0.16; if (st.phase === 'calm' && st.t > 4.6) { o.pose = 'cheer'; o.vx = 0; } else { const q = M().thorn(st); if (M().atThorn(h, q) && Math.abs(h.vx) < 20) { const f = h.lx < q.lx ? 1 : -1; o.face = f; o.hands = [[f * 13, -18], [f * 15, -12]]; } } }
    const rot = h.s && !o.rot ? (st.T[M().SURF[h.s].p].a || 0) : o.rot; o.rot = rot || 0; Lens.hero(h.id, h.x, h.y, o); ctx.globalAlpha = 1; Lumen.lamp(h.x, h.y - 26, 130, h.id ? '#c9d8f0' : '#ffd0a8', 0.35);
  }
  const slab = () => pic('slab', [-190, -90, 190, 110], q => { q.save(); q.translate(40, 44); q.rotate(Math.PI - 0.1); A.bunch(q, 0, 0, 70, G_.teal, 4, { n: 5, stone: 0 }); q.restore(); A.stone(q, [[-160, -30], [-70, -68], [80, -60], [170, -10], [120, 58], [-100, 66]], 581, {}); });

  /* ---------- the picture ---------- */
  function draw(st) {
    const ph = st.phase, T = st.T, t = st.clock, ins = M().SURF.room.on(st), c = st.calm; Lens.flow(0, 0);
    Lumen.look(ins ? { day: 0.92, dayCol: '#fbeedd', rays: 0, bloom: 0.18, vignette: 0.32, shadowTint: '#241c1a' } : { day: lerp(0.9, 0.97, st.light), dayCol: c > 0.6 ? '#fbf9ec' : '#f2efe2', rays: 0, bloom: 0.16, vignette: 0.28, shadowTint: '#182220' });
    if (ins) { const q = raw(); q.fillStyle = '#1c2427'; q.fillRect(0, 0, W, H); Lumen.mark(); ctx.save(); Lens.apply(); inner(st); }
    else { hall(st); Lumen.mark(); ctx.save(); Lens.apply(); ground(st); body(st); }
    for (let i = 0; i < 4; i++) if (i === 2 || !ins) thornAt(st, i);
    const k = M().partOf(st); for (const g of st.gems) if (!g.got && g.part === k && g.x !== undefined) A.gem(g.x, g.y + Math.sin(t * 2.4 + g.lx) * 4, 12.5, t + g.lx * 0.01, A.GEMS[g.col]);
    for (const q of st.crabs) crab(st, q); for (const q of st.rocks) rock(st, q);
    for (const h of [st.h[1], st.h[0]]) hero(st, h);
    if (!ins && st.rise >= 0.5) hand(st, 1);
    if (st.slab && !st.slab.done && ph === 'calm') at(st.slab.x, st.slab.y, st.slab.a, slab);
    for (const f of st.fly) at(f.x, f.y, f.a, () => rockPic(f.k), f.s / 44);
    if (ph === 'calm') { const u = clamp(st.t / 1.5, 0, 1); if (u < 1) { const q = raw(); q.save(); q.globalAlpha = 0.85 * (1 - u); for (const [w, col] of [[8, '#3f6a60'], [0, '#e9f4dc']]) { q.strokeStyle = col; q.lineWidth = 34 * (1 - u) + 5 + w; q.beginPath(); q.arc(T.head.x, T.head.y - 200, 60 + u * 1500, 0, TAU); q.stroke(); } q.restore(); } Lumen.lamp(T.head.x, T.head.y - 160, 900, '#eef2d8', 0.4 * st.light); }
    A.fx.draw(st); air(st); ctx.restore();
  }
  // everything that shows up later, so that the painters have it ready: the body, its moods, the heart room, what falls
  function pictures() {
    A.smalls({ big: true, stars: ['#f6d9a8'] }); chestCave();
    for (const k in PARTS) for (const v of [0, 1]) PARTS[k](v); knuckles(); for (let n = 0; n < 6; n++) heartPic(n); roomBack(); roomFloor(); roomSide(-1); roomSide(1); for (let i = 0; i < 6; i++) ribPic(i); for (let i = 0; i < 4; i++) rockPic(i); thornPic(0); thornPic(1); for (let i = 0; i < 5; i++) chip(i); crabBody(); claw(); seed(); slab(); camp(); pillar(0); pillar(1); plinth();
    for (let n = 0; n <= 8; n++) { A.heart(0, 0, 50, n / 8, 0); A.golemHead(0, 0, 1.75, 0, { calm: n / 8, open: 0.5, mood: n < 5 ? 'cross' : 'kind' }); } for (const mood of ['happy', 'wow', 'kind', 'cross']) for (const calm of [0, 0.55, 1]) A.golemHead(0, 0, 1.75, 0, { calm, mood, open: 0.3, blink: calm }); A.golemHand(0, 0, 1.42, 0, { arm: 0, calm: 1 });
  }

  /* ---------- words and buttons ---------- */
  const WHY = { hold: ['down', 'Hold on!'], pull: ['act', 'Heave!'], up: ['jump', 'Jump'], beat: ['jump', 'On the beat!'] };
  function hud(st) {
    Lens.time(st.waiting); HUD.count(0, () => A.gem(0, 0, 8, G.clock, G_.teal, { glow: 0 }), st.nGem); HUD.count(1, () => { const c = raw(); c.beginPath(); c.moveTo(0, -10); c.lineTo(5.6, 7); c.lineTo(-5.6, 7); c.closePath(); c.fillStyle = '#dc6a4c'; c.fill(); c.strokeStyle = '#1e1614'; c.lineWidth = 1.8; c.lineJoin = 'round'; c.stroke(); }, st.th.filter(q => q.out).length, 4);
    if (st.flash > 0) { const c = raw(); c.fillStyle = `rgba(250,248,226,${K.smooth(st.flash) * 0.96})`; c.fillRect(0, 0, W, H); }
    const v = Lens.view(), q = M().thorn(st); if (q && !q.out && ['climb', 'ride', 'heart'].includes(st.phase) && st.t > 2.6) { const [x, y] = M().spot(st, q.on, q.lx, 170); if (y < v.y + 10 || x < v.x || x > v.x + v.w) HUD.point(Lens.sx(x), Lens.sy(y), { col: '#e8754a' }); }
    if (G.introT <= 0 && !st.waiting && st.h) for (const id of [0, 1]) { const p = M().plan(st, id), h = st.h[id]; if (!p.why || !WHY[p.why] || h.st !== 'run') continue; if (p.why === 'pull' && q && (q.cd > 0.1 || !(q.near && q.near[0] && q.near[1]))) continue; if (p.why === 'up' && st.clock > 26 && !(h.on > 3)) continue; if (p.why === 'beat' && st.stats.beats > 8) continue; HUD.prompt(id, WHY[p.why][0], WHY[p.why][1]); }
    if (st.waiting) HUD.say('Taking a break. Press any key to climb on.', 0.4); if (st.msg) K.drawMsg(st, st.msg); K.prompter(st); for (const id of [0, 1]) if (st.hints[id]) HUD.prompt(id, [], st.hints[id].text);
  }
  K.golemArt = { draw, hud, pictures, body, inner, thornAt, spring, parts: PARTS, limb }; // (from body on: for the preview and 39-4)
})();
