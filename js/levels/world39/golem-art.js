/* Pip & Bo - 39-2 Sleeping Golem, painted (Dec 2026). CAVE.golemArt = { draw(st), hud(st) }. The rules are in sleeping-golem.js.

   The giant is a set of kept pictures (stones painted by A.stone), one for each part of the body, set down where pose(st) says
   (st.T). Its hands and head are A.golemHand and A.golemHead of cave-giants.js. Every edge the heroes run on has moss and a
   bright rim on it (edge()), so what can be stood on reads at once.
     hall()    outside: backdrop, pillars that slide by when it walks, the floor with the miners' camp
     body()    the giant, back to front;  limb() lays one long stone between two joints
     inner()   the room of its heart: living rock, light that runs to the ribs as the next beat comes
     thorn(), crab(), rock(), spore(), hero()  the things and the two of them */
'use strict';

(() => {
  const K = CAVE, A = K.art, TAU = Math.PI * 2, B = Brush, G_ = A.GEM, HS = 1.46, mix = B.mix, a_ = B.a, lerp = K.lerp, HP = A.ROCK.hall;
  const M = () => MODES.cavegolem, RED = '#ff5a48', TEAL = '#46f0dc';
  const at = (x, y, rot, fn, k = 1) => { ctx.save(); ctx.translate(x, y); if (rot) ctx.rotate(rot); if (k !== 1) ctx.scale(k, k); fn(); ctx.restore(); };
  const pic = (key, box, paint, k = 1.15) => Lens.pic('gm' + key, 0, 0, box, paint, k);
  const mirror = p => p.map(([x, y]) => [-x, y]).reverse();

  /* ---------- moss on what can be stood on ---------- */
  function edge(c, pts, seed, o = {}) {
    const R = B.rng(seed + 17), L = []; for (let i = 1; i < pts.length; i++) { const [ax, ay] = pts[i - 1], [bx, by] = pts[i], n = Math.max(1, Math.round(Math.hypot(bx - ax, by - ay) / 9)); for (let k = 0; k < n; k++) L.push([lerp(ax, bx, k / n), lerp(ay, by, k / n)]); } L.push(pts[pts.length - 1]);
    const cols = o.cols || ['#1f5a48', '#35806a', '#58b58a', '#a4ecc0'];
    for (const [x, y] of L) if (R() < 0.16) { const n = R(14, 46); c.strokeStyle = a_(R() < 0.5 ? cols[0] : cols[1], 0.9); c.lineWidth = R(1.6, 3); c.beginPath(); c.moveTo(x, y + 4); c.quadraticCurveTo(x + R(-6, 6), y + n * 0.6, x + R(-5, 5), y + n); c.stroke(); for (let k = 0; k < n; k += 7) { c.fillStyle = cols[R() < 0.4 ? 2 : 1]; c.beginPath(); c.ellipse(x + R(-4, 4), y + 6 + k, 3.4, 2, R(-1, 1), 0, TAU); c.fill(); } }
    for (const [k, r0, r1, dy] of [[0, 8, 15, 7], [1, 7, 12, 3], [2, 4, 8, -1]]) for (const [x, y] of L) { c.fillStyle = mix(cols[k], cols[k + 1], R(0, 0.5)); c.beginPath(); c.ellipse(x + R(-4, 4), y + dy + R(0, 4), R(r0, r1), R(r0, r1) * 0.62, 0, 0, TAU); c.fill(); }
    c.strokeStyle = a_(cols[3], 0.75); c.lineWidth = 2.4; c.lineJoin = 'round'; c.beginPath(); L.forEach(([x, y], i) => (i ? c.lineTo(x, y - 4 + R(-1, 1)) : c.moveTo(x, y - 4))); c.stroke();
    for (const [x, y] of L) if (R() < 0.13 * (o.bloom === undefined ? 1 : o.bloom)) { const s = R(4, 8), col = R.pick(['#ffe08a', '#ffb0c8', '#c9fff0']); c.strokeStyle = cols[1]; c.lineWidth = 1.6; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 1, y - s * 1.7); c.stroke(); c.fillStyle = col; for (let k = 0; k < 5; k++) { c.beginPath(); c.arc(x + 1 + Math.cos(k * 1.257) * s * 0.45, y - s * 1.7 + Math.sin(k * 1.257) * s * 0.45, s * 0.36, 0, TAU); c.fill(); } }
  }
  const fern = (c, x, y, s, seed) => B.fern(c, x, y, s, { leaf: '#2f8a68' }, seed), capsOf = (c, x, y, s, seed) => { const R = B.rng(seed); for (let i = 0; i < 3; i++) { const xx = x + (i - 1) * s * 0.5, h = s * R(0.5, 1); c.strokeStyle = '#d9f0df'; c.lineWidth = s * 0.12; c.beginPath(); c.moveTo(xx, y); c.lineTo(xx + R(-2, 2), y - h); c.stroke(); A.halo(c, xx, y - h, s * 0.9, '#7ff0e0', 0.35); c.fillStyle = '#3fb5a8'; c.beginPath(); c.ellipse(xx, y - h, s * 0.36, s * 0.24, 0, Math.PI, 0); c.fill(); c.fillStyle = '#c9fff4'; c.beginPath(); c.ellipse(xx + s * 0.08, y - h - s * 0.12, s * 0.1, s * 0.05, -0.3, 0, TAU); c.fill(); } };

  /* ---------- the stones of the body ---------- */
  const shade = (c, x, y, rx, ry, al) => { const g = c.createRadialGradient(x, y, 0, x, y, 1); c.save(); c.translate(x, y); c.scale(rx, ry); const q = c.createRadialGradient(0, 0, 0, 0, 0, 1); q.addColorStop(0, `rgba(6,14,24,${al})`); q.addColorStop(1, 'rgba(6,14,24,0)'); c.fillStyle = q; c.fillRect(-1, -1, 2, 2); c.restore(); };
  const PARTS = {
    back: () => pic('back', [-330, -790, 330, 120], c => { const dim = { lit: '#5b6f74', mid: '#36484f', dark: '#101c26', rim: '#54707a' }; A.stone(c, [[-190, -720], [190, -720], [300, -560], [270, -300], [190, 40], [-190, 40], [-270, -300], [-300, -560]], 401, { pal: dim }); for (const [x, y, s, i] of [[-262, -420, 80, 1], [262, -400, 80, 2]]) A.bunch(c, x, y, s, G_.teal, 40 + i, { n: 5, halo: 0.35, lean: x < 0 ? -1.1 : 1.1 }); }, 1),
    pel: () => pic('pel', [-240, -90, 240, 170], c => { A.stone(c, [[-196, -50], [-70, -78], [70, -78], [196, -50], [212, 30], [120, 104], [-120, 104], [-212, 30]], 405, { rune: [[0, 10, 34, 1]], moss: 0.3 }); A.stone(c, [[-52, 66], [52, 66], [40, 146], [-40, 146]], 406, { rune: [[0, 104, 20, 3]] }); }),
    belly: () => pic('belly', [-240, -50, 240, 330], c => { A.stone(c, [[-190, 34], [-150, -6], [-60, -16], [60, -16], [150, -6], [190, 34], [214, 160], [170, 282], [60, 308], [-60, 308], [-170, 282], [-214, 160]], 411, { round: 0.34, rune: [[0, 150, 66, 0]], moss: 0.4 }); for (let i = 0; i < 3; i++) { c.strokeStyle = 'rgba(12,26,34,0.35)'; c.lineWidth = 6; c.beginPath(); c.arc(0, 150, 96 + i * 26, 0.4 + i * 0.1, 2.74 - i * 0.1); c.stroke(); c.strokeStyle = 'rgba(216,255,244,0.18)'; c.lineWidth = 2; c.beginPath(); c.arc(0, 153, 96 + i * 26, 0.4 + i * 0.1, 2.74 - i * 0.1); c.stroke(); } edge(c, [[-178, 6], [-110, -12], [110, -12], [178, 6]], 3); capsOf(c, -150, 0, 26, 5); fern(c, 152, 0, 46, 6); }),
    rib: () => pic('rib', [-290, -40, 290, 210], c => { A.stone(c, [[-248, 0], [-100, -6], [100, -6], [248, 0], [262, 60], [216, 150], [90, 182], [-90, 182], [-216, 150], [-262, 60]], 421, { rune: [[-150, 74, 24, 2], [150, 74, 24, 2]] }); edge(c, [[-238, 2], [238, 2]], 8); fern(c, -206, 4, 52, 9); capsOf(c, 200, 4, 24, 11); }),
    plate: () => pic('plate', [-10, -290, 300, 30], c => { A.stone(c, [[4, -14], [4, -214], [54, -246], [196, -238], [262, -166], [252, -44], [186, -4]], 431, { rune: [[136, -122, 44, 3]], moss: 0.25 }); }),
    collar: () => pic('collar', [-260, -90, 260, 130], c => { A.stone(c, [[-228, -38], [-124, 8], [124, 8], [228, -38], [236, 30], [120, 84], [-120, 84], [-236, 30]], 441, { rune: [[0, 44, 22, 1]] }); edge(c, [[-216, -34], [-120, 10], [120, 10], [216, -34]], 12); capsOf(c, -176, -18, 22, 14); }),
    // its right shoulder as we see it (x to the right = away from the neck)
    sh: v => pic('sh' + v, [-230, -190, 260, 200], c => { const m = v ? q => q : mirror, X = v ? 1 : -1, P = m([[-158, -20], [-84, -84], [28, -104], [124, -70], [176, -10], [178, 74], [92, 146], [-60, 146], [-146, 66]]); if (!v) { A.bunch(c, -112, -58, 88, G_.gold, 7, { n: 5, halo: 0.45, lean: -0.7 }); } else { A.bunch(c, 128, -58, 76, G_.teal, 9, { n: 5, halo: 0.45, lean: 0.8 }); } A.stone(c, P, 451 + v, { round: 0.3, rune: [[X * 20, 30, 46, v ? 0 : 2]], moss: 0.5 }); edge(c, m([[-150, -24], [-80, -78], [30, -96], [120, -64], [168, -12]]), 20 + v); if (!v) fern(c, 92, -64, 60, 23); }),
    up: v => pic('up' + v, [-240, -130, 250, 130], c => { const m = v ? mirror : q => q; A.stone(c, m([[-204, -34], [-154, -78], [40, -84], [205, -76], [216, -20], [200, 58], [110, 86], [-130, 80], [-204, 30]]), 461 + v, { rune: [[v ? -20 : 20, 4, 34, 1]], moss: 0.4 }); edge(c, m([[-150, -76], [200, -76]]), 30 + v); capsOf(c, v ? 90 : -90, -76, 20, 32 + v); }),
    fo: v => pic('fo' + v, [-260, -190, 260, 150], c => { const m = v ? mirror : q => q, X = v ? -1 : 1; A.bunch(c, X * 120, 60, 86, G_.teal, 11 + v, { n: 5, halo: 0.4, lean: X * 2.6 }); A.stone(c, m([[-212, -56], [-196, -76], [60, -82], [152, -74], [190, -20], [170, 58], [60, 84], [-190, 78], [-214, 40]]), 471 + v, { rune: [[X * -30, 4, 38, 3], [X * 90, 2, 26, 0]], moss: 0.4 }); edge(c, m([[-205, -72], [150, -72]]), 40 + v); fern(c, X * 60, -72, 50, 42 + v); }),
    thigh: v => pic('thigh' + v, [-260, -120, 260, 130], c => A.stone(c, [[-214, -60], [-60, -88], [150, -84], [222, -30], [216, 50], [120, 92], [-120, 86], [-220, 40]], 481 + v, { rune: [[0, 4, 40, v ? 2 : 0]], moss: 0.6 })),
    shin: v => pic('shin' + v, [-250, -110, 250, 120], c => { A.stone(c, [[-206, -50], [-60, -76], [170, -64], [214, -10], [200, 60], [-40, 80], [-210, 50]], 491 + v, { rune: [[20, 0, 34, 3]], moss: 0.4 }); }),
    knee: v => pic('knee' + v, [-190, -150, 190, 150], c => { const m = v ? q => q : mirror; A.stone(c, m([[-124, -62], [-64, -94], [62, -94], [122, -64], [136, 20], [84, 104], [-70, 108], [-134, 30]]), 501 + v, { round: 0.3, rune: [[0, 6, 40, 2]], moss: 0.5 }); edge(c, m([[-116, -62], [-62, -88], [62, -88], [116, -62]]), 50 + v); (v ? fern : capsOf)(c, v ? 84 : -84, -72, v ? 50 : 24, 52); }),
    foot: v => pic('foot' + v, [-200, -110, 200, 80], c => { const s = v ? 1 : -1, P = [[-96, -48], [-20, -84], [80, -58], [150, -4], [158, 58], [-96, 60], [-112, 8]]; A.stone(c, s > 0 ? P : mirror(P), 511 + v, { moss: 0.6, rune: [[s * -10, -6, 26, 1]] }); for (let i = 0; i < 3; i++) { const x = s * (62 + i * 38), q = [[x - 19, 22 - 6 * i], [x + 15, 24 - 6 * i], [x + 20, 62], [x - 20, 62]]; A.stone(c, q, 515 + i + v * 5, { round: 0.34 }); } }),
  };
  const limb = (key, v, x0, y0, x1, y1, L) => at((x0 + x1) / 2, (y0 + y1) / 2, Math.atan2(y1 - y0, x1 - x0), () => { const d = Math.hypot(x1 - x0, y1 - y0); ctx.scale(clamp(d / L, 0.7, 1.25), 1); PARTS[key](v); });
  const part = (T, fn) => at(T.x, T.y, T.a, fn);
  const armAng = (T, i) => (i ? T.dir2 : T.dir2 - Math.PI);

  const side = v => (v < 0 ? -1 : 1) * Math.max(0.35, Math.abs(v)); // a stone or a hand turning over
  function body(st, front) {
    const T = st.T, t = st.clock, c = st.calm, p2 = M().P2, up = [0, 1].map(i => { const s = i ? 1 : -1; const a = p2(T['sh' + i], -s * 12, 48); return Math.atan2(T['el' + i].y - a[1], T['el' + i].x - a[0]); });
    const heart = (x, y, r) => { A.heart(x, y, r, c, t); Lumen.lamp(x, y, r * 3.4, A.calmCol(c), 0.4); };
    const arm = i => { const E = T['el' + i], w = T['wr' + i], u = T['up' + i], f = T['fo' + i]; at(u.x, u.y, i ? up[i] : up[i] - Math.PI, () => PARTS.up(i)); heart(E.x, E.y, 58); at(f.x, f.y, i ? f.dir : f.dir - Math.PI, () => { ctx.scale(1, side(st.fk[i])); PARTS.fo(i); }); };
    const legs = i => { const h = T['hip' + i], k = T['kn' + i], f = T['ft' + i]; heart(h.x, h.y, 60); limb('thigh', i, h.x, h.y, k.x, k.y, 455); heart(f.x, f.y - 40, 46); limb('shin', i, k.x, k.y, f.x, f.y - 20, 420); part(f, () => PARTS.foot(i)); part(k, () => PARTS.knee(i)); };
    const sit = st.rise < 0.5;
    part(T.pel, PARTS.back); if (!sit) { legs(0); legs(1); }
    part(T.pel, PARTS.pel);
    // the chest, shut or open
    const o = K.smooth(st.chest); part(T.chest, () => { ctx.save(); if (o > 0) { ctx.fillStyle = '#0a1220'; ctx.beginPath(); ctx.ellipse(0, -122, 170, 118, 0, 0, TAU); ctx.fill(); heartGem(0, -118, 0.42 + o * 0.12, st, 0.9); } else A.heart(0, -124, 74, c, t); for (const s of [-1, 1]) { ctx.save(); ctx.translate(s * o * 122, o * 6); ctx.scale(s, 1); ctx.rotate(o * 0.12); PARTS.plate(); ctx.restore(); } ctx.restore(); }); { const [hx, hy] = p2(T.chest, 0, -122); Lumen.lamp(hx, hy, 260 + o * 320, A.calmCol(c), 0.6 + o * 0.7); }
    part(T.chest, PARTS.rib); heart(...p2(T.belly, 0, 18), 54); part(T.belly, PARTS.belly); if (sit) { legs(0); legs(1); }
    heart(T.collar.x, T.collar.y - 26, 70); part(T.collar, PARTS.collar);
    A.golemHead(T.head.x, T.head.y, 1.75, t, { ang: T.head.a, calm: c, look: st.look, blink: st.blink, open: st.open, sleep: 1 - st.awake, mood: st.phase === 'calm' && st.t > 4 ? 'happy' : st.phase === 'carry' ? 'wow' : c > 0.6 ? 'kind' : 'cross' });
    if (st.awake > 0.5) for (const s of [-1, 1]) { const [ex, ey] = p2(T.head, s * 80, -22); Lumen.lamp(ex, ey, 230, A.calmCol(c), 0.75 * (1 - st.blink)); }
    for (const i of [0, 1]) { if (!sit && !front) { const [x, y] = p2(T['sh' + i], (i ? -1 : 1) * 12, 48); heart(x, y, 64); } }
    for (const i of [0, 1]) { arm(i); part(T['sh' + i], () => PARTS.sh(i)); }
    // the hands: folded in its lap, or out
    for (const i of [0, 1]) { if (i === 1 && !sit) continue; hand(st, i); }
  }
  const handOpts = (st, i) => { const ph = st.phase; return i ? { open: st.shield > 0.3 ? 1 : 0.86 } : { open: ph === 'climb' ? 0.8 : ph === 'carry' ? 0.9 : ph === 'ride' ? 0.94 : 0.7 }; };
  function hand(st, i) {
    const h = st.T['ha' + i], w = st.T['wr' + i], c = Math.cos(h.dir), n = Math.sin(h.dir), ride = st.phase === 'ride' && !i; A.heart(w.x, w.y, 56, st.calm, st.clock);
    at(h.x + c * 26, h.y + n * 26 - (ride ? 8 : 0), h.dir + Math.PI / 2, () => { ctx.scale(side(st.hk[i]), 1); A.golemHand(0, 0, 1.42, st.clock, Object.assign({ arm: 0, calm: st.calm }, handOpts(st, i))); });
    if (ride) at(h.x, h.y, h.a, () => pic('knuck', [-250, -140, 130, 10], q => edge(q, [[-226, -92], [-150, -117], [60, -121], [106, -96]], 61), 1));
  }

  /* ---------- its heart ---------- */
  function heartGem(x, y, k, st, dull) {
    const q = st.th[2], cl = Math.max(st.phase === 'blast' ? 1 : 0, q.out ? 1 : q.got / (q.n + 1)), t = st.clock, p = Math.max(st.pound, 0.4 + 0.4 * Math.sin(t * 3)) * (dull || 1), col = A.calmCol(cl);
    at(x, y, 0, () => {
      A.glow(0, 0, 330, col, 0.32 + 0.3 * st.pound); const b = 1 + st.pound * 0.05; ctx.scale(b, b);
      pic('heart', [-250, -270, 250, 270], c => {
        const R = B.rng(77), O = [[0, 208], [-78, 150], [-150, 66], [-184, -34], [-168, -120], [-104, -172], [0, -150], [104, -172], [168, -120], [184, -34], [150, 66], [78, 150]], I = O.map(([x, y]) => [x * 0.54, y * 0.52 - 8]), n = O.length, base = G_.teal;
        for (const [x, y, h, a, k] of [[-150, 60, 90, -2.1, 0], [150, 60, 84, 2.1, 1], [-176, -60, 74, -1.4, 2], [178, -58, 82, 1.4, 0], [-92, 140, 84, -2.6, 1], [92, 142, 76, 2.6, 2], [-130, -140, 66, -0.8, 0], [132, -138, 62, 0.8, 1]]) for (const d of [-0.3, 0.3, 0]) A.crystal(c, x * 0.86, y * 0.86, h * (d ? 0.72 : 1), a + d, [G_.ice, G_.teal, '#6fd0e8'][k], 300 + Math.round(x) + d * 10, { w: 0.34, dim: d ? 0.2 : 0 });
        const face = (P, u, k) => { let mx = 0, my = 0; for (const q of P) { mx += q[0] / P.length; my += q[1] / P.length; } const l = Math.hypot(mx, my) || 1, L = clamp(0.5 + 0.5 * (mx / l * 0.62 - my / l * 0.78) + R(-0.12, 0.12), 0, 1) * u + (1 - u) * k, g = c.createLinearGradient(P[0][0], P[0][1], P[2 % P.length][0], P[2 % P.length][1]); g.addColorStop(0, mix(mix('#0c2a3c', base, 0.2 + L * 0.7), '#ffffff', Math.max(0, L - 0.55) * 0.8)); g.addColorStop(1, mix('#0c2a3c', base, 0.12 + L * 0.8)); c.fillStyle = g; c.beginPath(); P.forEach((q, i) => (i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]))); c.closePath(); c.fill(); c.strokeStyle = a_('#eafffb', 0.18 + L * 0.5); c.lineWidth = 2.2; c.lineJoin = 'round'; c.stroke(); };
        for (let i = 0; i < n; i++) { const j = (i + 1) % n, m = [(O[i][0] + O[j][0]) / 2 * 0.8 + R(-6, 6), (O[i][1] + O[j][1]) / 2 * 0.8 + R(-6, 6)]; face([O[i], O[j], m], 1, 0); face([O[i], m, I[i]], 1, 0); face([O[j], I[j], m], 1, 0); face([I[i], m, I[j]], 1, 0); }
        for (let i = 0; i < n; i++) face([I[i], I[(i + 1) % n], [R(-8, 8), -14 + R(-8, 8)]], 0.3, 0.72 + (i & 1) * 0.14);
        const g = c.createRadialGradient(0, -10, 0, 0, -10, 120); g.addColorStop(0, 'rgba(255,255,255,0.85)'); g.addColorStop(0.35, 'rgba(214,255,248,0.4)'); g.addColorStop(1, 'rgba(120,250,235,0)'); c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = g; c.fillRect(-140, -150, 280, 280); c.restore();
        A.stone(c, [[-134, -166], [-70, -198], [70, -198], [134, -166], [104, -134], [-104, -134]], 541, { round: 0.3, moss: 0.4 }); edge(c, [[-128, -164], [-70, -190], [70, -190], [128, -164]], 71, { bloom: 0 }); }, 1.1);
      // what the thorn does to it: red creeps through the facets
      if (cl < 1) { const O = [[0, 208], [-78, 150], [-150, 66], [-184, -34], [-160, -132], [160, -132], [184, -34], [150, 66], [78, 150]]; ctx.save(); ctx.beginPath(); O.forEach(q => ctx.lineTo(q[0], q[1])); ctx.closePath(); ctx.clip(); ctx.globalCompositeOperation = 'color'; ctx.globalAlpha = 1 - cl; ctx.fillStyle = A.calmCol(cl * 0.8); ctx.fillRect(-190, -140, 380, 352); ctx.restore(); }
      A.glow(0, 0, 150 + p * 50, mix(col, '#ffffff', 0.35), 0.4 + p * 0.4);
    }, k);
  }
  const RIBX = i => (i & 1 ? 1 : -1);
  function inner(st) {
    const T = st.T, X = T.room.x, t = st.clock, per = M().S.beat * (st.gold ? 1.15 : 1), u = clamp(st.beatT / per, 0, 1), q = st.th[2], cl = st.phase === 'blast' ? 1 : q.got / (q.n + 1), warm = A.calmCol(cl), hot = st.pound;
    // the living rock round it
    at(X, 0, 0, () => pic('room', [-900, -1500, 900, 420], c => {
      const pal = { lit: '#6f8f96', mid: '#38525e', dark: '#0d1826', rim: '#c8fff4' }, R = B.rng(5); let g = c.createRadialGradient(0, -540, 60, 0, -560, 1080); g.addColorStop(0, '#4b3a4c'); g.addColorStop(0.35, '#2a3444'); g.addColorStop(1, '#0a121e'); c.fillStyle = g; c.fillRect(-900, -1500, 1800, 1920);
      // far stones, fitted like a dome
      for (let r = 0; r < 6; r++) { const n = 9 + r * 4, r0 = 250 + r * 118, r1 = r0 + 108; for (let i = 0; i < n; i++) { const a = (i + (r & 1) * 0.5) / n * TAU, b = a + TAU / n * 0.94, P = [[a, r0], [b, r0], [b, r1], [a, r1]].map(([w, d]) => [Math.cos(w) * d, -560 + Math.sin(w) * d * 1.04]); const k = 0.62 - r * 0.07; A.stone(c, P, 600 + r * 40 + i, { round: 0.14, pal: { lit: mix(pal.dark, '#8a9aa4', k), mid: mix(pal.dark, '#566a78', k), dark: '#0b1522', rim: a_('#c8fff4', 0.2).length ? '#7fa8ac' : '#7fa8ac' }, rune: R() < 0.22 ? [[Math.cos((a + b) / 2) * (r0 + 54), -560 + Math.sin((a + b) / 2) * (r0 + 54) * 1.04, 24, R.int(0, 3)]] : null }); } }
      g = c.createRadialGradient(0, -540, 200, 0, -560, 900); g.addColorStop(0, 'rgba(8,14,26,0)'); g.addColorStop(1, 'rgba(6,10,20,0.72)'); c.fillStyle = g; c.fillRect(-900, -1500, 1800, 1920);
      // the way up through its neck
      A.halo(c, 0, -1400, 460, '#8ff5e8', 0.5);
      // near walls with crystals growing in
      for (const s of [-1, 1]) { for (let i = 0; i < 9; i++) { const y = 300 - i * 210, x = s * (660 + R(-24, 30)); A.stone(c, [[x - 150, y - 110], [x + 150, y - 120], [x + 170, y + 110], [x - 130, y + 116]], 700 + i + (s > 0 ? 20 : 0), { round: 0.24, moss: 0.3, pal: { lit: '#7f979c', mid: '#415a66', dark: '#0f1b28' }, rune: i & 1 ? [[x - s * 40, y, 36, i % 4]] : null }); if (i % 2 === 0) A.bunch(c, x - s * 120, y + R(-30, 30), R(70, 120), R.pick([G_.teal, G_.ice, G_.rose]), 30 + i, { n: 6, halo: 0.5, lean: s * -1.25 }); } }
      // the floor
      A.stone(c, [[-560, 0], [-300, -4], [300, -4], [560, 0], [640, 160], [640, 420], [-640, 420], [-640, 160]], 751, { round: 0.06, rune: [[-240, 90, 44, 0], [0, 110, 60, 2], [240, 90, 44, 1]] }); edge(c, [[-500, 2], [500, 2]], 80, { bloom: 1.6 }); for (const [x, s] of [[-430, 70], [440, 60], [-330, 40]]) A.bunch(c, x, 6, s, G_.teal, x + 900, { n: 5, halo: 0.5 }); for (const [x, s] of [[-380, 60], [372, 74]]) fern(c, x, 4, s, 9 + (x > 0)); capsOf(c, 150, 2, 30, 6); capsOf(c, -190, 2, 26, 8);
    }, 0.95));
    // light runs from the heart to every rib and gets there with the beat
    ctx.save(); ctx.lineCap = 'round'; for (let i = 0; i < 6; i++) { const r = T['rb' + i], s = RIBX(i), x1 = r.x + s * 150, y1 = r.y + 24, P = [[X + s * 110, -560], [X + s * 230, lerp(-560, y1, 0.2) + 60], [X + s * 300, y1 + 96], [x1, y1]], bz = w => { const v = 1 - w; return [0, 1].map(k => v * v * v * P[0][k] + 3 * v * v * w * P[1][k] + 3 * v * w * w * P[2][k] + w * w * w * P[3][k]); };
      for (const [w, col, al] of [[17, '#0a1420', 0.7], [9, mix('#20303c', warm, 0.4), 1], [3.5, warm, 0.45 + hot * 0.4]]) { ctx.globalAlpha = al; ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(...P[0]); ctx.bezierCurveTo(...P[1], ...P[2], ...P[3]); ctx.stroke(); } ctx.globalAlpha = 1; for (let k = 0; k < 4; k++) { const w = u * 1.08 - k * 0.05; if (w > 0 && w < 1) { const [x, y] = bz(w); A.glow(x, y, 34 - k * 6, warm, 0.8 - k * 0.15); } } }
    ctx.restore();
    // the ribs
    for (let i = 0; i < 6; i++) { const r = T['rb' + i], s = RIBX(i); part(r, () => { pic('rb' + i, [-190, -40, 190, 130], c => { const q0 = [[-128, 2], [100, -2], [168, 4], [176, 52], [96, 44], [0, 34], [-104, 30]], m = s > 0 ? q0 : mirror(q0); for (let k = 0; k < 4; k++) A.crystal(c, s * (-60 + k * 44), 26, 34 + (k * 17 % 30), Math.PI + (k - 1.5) * 0.12, [G_.teal, G_.ice][k & 1], 60 + i * 5 + k, { dim: 0.1 }); A.stone(c, m, 560 + i, { round: 0.3, rune: [[s * 30, 20, 13, i % 4]] }); edge(c, [[-122, 3], [122, 3]], 90 + i, { bloom: 0.8 }); }, 1.1);
      const k = clamp((u - 0.55) / 0.45, 0, 1), al = Math.max(k * 0.75, hot); if (al > 0.03 && st.phase === 'heart') { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = al; ctx.strokeStyle = hot > k ? '#fff0d8' : warm; ctx.lineWidth = 3 + hot * 5; ctx.beginPath(); ctx.moveTo(-118, -3); ctx.lineTo(118, -3); ctx.stroke(); ctx.restore(); } }); Lumen.lamp(r.x, r.y - 20, 170, warm, 0.25 + 0.5 * Math.max(hot, u * u * 0.6)); }
    heartGem(T.hrt.x, T.hrt.y, 1, st); Lumen.lamp(T.hrt.x, T.hrt.y, 620, warm, st.phase === 'blast' ? 0.5 : 1.0 + hot * 0.6); Lumen.lamp(X, -1300, 520, '#8ff5e8', 0.7); Lumen.lamp(X, -60, 420, '#9fe8e0', 0.45);
    if (st.phase === 'blast') { const k = clamp(st.t / 0.7, 0, 1), w = lerp(10, 210, K.smooth(k)); ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createLinearGradient(X - w, 0, X + w, 0); g.addColorStop(0, 'rgba(70,240,220,0)'); g.addColorStop(0.5, `rgba(200,255,246,${0.5 * k})`); g.addColorStop(1, 'rgba(70,240,220,0)'); ctx.fillStyle = g; ctx.fillRect(X - w, -2600, w * 2, 2200); ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 3; for (let i = 0; i < 16; i++) { const h = hash(i, 3), y = -400 - ((h % 1400) + t * (1500 + h % 600)) % 1500, x = X + ((h >>> 6) % 100 / 50 - 1) * w * 0.7; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - 90); ctx.stroke(); } ctx.restore(); Lumen.lamp(X, -900, 620, TEAL, k * 0.4); }
  }

  /* ---------- the hall ---------- */
  const pillarPic = v => pic('pil' + v, [-230, -5400, 230, 60], c => { const P = { lit: '#5f757a', mid: '#34474f', dark: '#101b25', rim: '#8fc8c0' }; if (v < 2) A.column(c, 0, -5400, 40, [330, 250][v], P, 5 + v * 3); else A.pillar(c, 0, -5400, 40, 230, P, 9, 0.7); }, 0.5);
  const FW = 1200, floorPic = v => pic('flo' + v, [-20, -330, FW + 20, 420], c => {
    const f = x => 6 + Math.sin(x / FW * TAU) * 5 + Math.sin(x / FW * TAU * 3 + 1) * 3, R = B.rng(21 + v * 7); for (let i = 0; i < 5; i++) { const x = R(60, FW - 60), s = R(70, 210); A.stalactite(c, x, 20, -s, s * 0.34, HP, R.int(1, 999)); } for (let i = 0; i < 4; i++) A.bunch(c, R(80, FW - 80), 20, R(50, 130), R.pick([G_.teal, G_.ice, G_.gold, G_.rose]), R.int(1, 999), { n: 6, halo: 0.5 });
    c.save(); c.beginPath(); c.rect(-20, -330, FW + 40, 750); c.clip(); A.floor(c, FW, 420, f, HP, 33 + v); c.restore(); const L = []; for (let x = 0; x <= FW; x += 60) L.push([x, f(x) - 2]); edge(c, L, 95 + v); for (let i = 0; i < 6; i++) (i & 1 ? fern : capsOf)(c, R(40, FW - 40), 6, R(30, 74), R.int(1, 99));
  }, 1);
  const camp = () => pic('camp', [-420, -330, 420, 60], c => {
    B.tent(c, -230, 4, 210, { mid: '#b8683c' }, 4); B.crate(c, -70, 4, 62, {}); B.crate(c, -12, 4, 50, {}); B.crate(c, -48, -56, 44, {}); B.barrel(c, 52, 4, 60, {}, 3); B.beam(c, 130, 6, 134, -190, 13, '#7d583c', 3); B.beam(c, 128, -184, 190, -196, 9, '#7d583c', 4); A.lantern(c, 184, -186, 30);
    // the miners' sign
    B.beam(c, 292, 6, 292, -120, 13, '#74512f', 5); at2(c, 292, -140, -0.05, () => { B.boards(c, -92, -44, 184, 84, '#a8794c', 8, { row: 28 }); c.strokeStyle = 'rgba(40,24,16,0.8)'; c.lineWidth = 3; c.strokeRect(-92, -44, 184, 84); c.fillStyle = '#2c1a12'; c.textAlign = 'center'; c.font = '700 38px Fredoka, Nunito, sans-serif'; c.fillText('Shhh!', 0, -4); c.font = '700 19px Fredoka, Nunito, sans-serif'; c.fillText('Big one asleep', 0, 24); });
  }, 1.1);
  const at2 = (c, x, y, a, fn) => { c.save(); c.translate(x, y); c.rotate(a); fn(); c.restore(); };
  function hall(st) {
    const v = Lens.view(), wx = st.wx, wrap = (x, m) => ((x % m) + m) % m;
    ctx.save(); A.scene('c39hall', Lens.x - W / 2 + wx * 0.4, clamp(-Lens.y - 200, -40, 1500), Math.max(1, Lens.zz * 0.8)); ctx.restore(); ctx.save(); Lens.apply();
    for (const [par, gap, k, al] of [[0.45, 1050, 0.8, 1], [0.7, 1500, 1.05, 1]]) { const off = (v.x + v.w / 2) * (1 - par) - wx * par, i0 = Math.floor((v.x - 300 - off) / gap), i1 = Math.ceil((v.x + v.w + 300 - off) / gap); for (let i = i0; i <= i1; i++) { const x = i * gap + off + hash(i, 4) % 260; if (st.rise < 0.1 && par > 0.6 && Math.abs(x) < 800) continue; at(x, 60, 0, () => pillarPic((hash(i, 7) >>> 3) % 3), k); } if (par < 0.6) { ctx.fillStyle = 'rgba(20,46,58,0.32)'; ctx.fillRect(v.x - 20, v.y - 20, v.w + 40, v.h + 40); } }
    ctx.restore();
  }
  function ground(st) {
    const v = Lens.view(), wx = st.wx; if (v.y + v.h < -420) return; const i0 = Math.floor((v.x + wx) / FW) - 1, i1 = Math.floor((v.x + v.w + wx) / FW) + 1; for (let i = i0; i <= i1; i++) at(i * FW - wx, 0, 0, () => floorPic(((i % 3) + 3) % 3)); if (v.y + v.h > 380) { ctx.fillStyle = HP.dark; ctx.fillRect(v.x, 380, v.w, v.y + v.h - 380); }
    if (wx < 400) { at(-1480 - wx, 4, 0, camp); Lumen.lamp(-1296 - wx, -160, 340, '#ffc070', 1); }
    for (const s of [0, 1]) { const x = (s ? 1 : -1) * M().S.shroom - wx, t0 = st['sm' + s]; ctx.save(); ctx.beginPath(); ctx.rect(x - 300, -700, 600, 710); ctx.clip(); at(x, -98, 0, () => A.springShroom('gm' + s, 230, { cap: s ? '#5aa8ff' : '#ff8a5c', gill: '#ffe9b0', stem: '#e8efe0', kind: s }, 5 + s, t0 === undefined ? 0 : A.spring(t0, st.clock))); ctx.restore(); Lumen.lamp(x, -110, 240, s ? '#8fc4ff' : '#ffb080', 0.7); }
  }
  // glow moths, dust and drips
  function air(st) {
    const v = Lens.view(), t = st.clock; for (let i = 0; i < 26; i++) { const h = hash(i, 8), x = v.x + ((h % 2000) / 2000 * v.w + t * (8 + h % 14) - v.x * 0.2 + 1e6) % v.w, y = v.y + (((h >>> 9) % 1000) / 1000 * v.h + Math.sin(t * 0.7 + i) * 30 + t * -6 + 1e6 - v.y * 0.2) % v.h; A.glow(x, y, 5 + i % 3 * 2, i % 3 ? '#8ff5e8' : '#ffe08a', 0.5 + 0.3 * Math.sin(t * 2 + i)); }
    if (st.phase === 'climb') { // the snore, a wind you can see
      const T = st.T, y0 = T.chest.y, y1 = T.collar.y - 60; ctx.save(); ctx.lineCap = 'round'; ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 14; i++) { const h = hash(i, 2), u = ((st.inhale ? 1 : -0.55) * t * (0.8 + h % 50 / 100) + (h % 97) / 97 + 50) % 1, x = ((h >>> 5) % 200 - 100) * (1 - u * 0.5) + Math.sin(u * 6 + i) * 14, y = lerp(y0, y1, u), al = Math.sin(u * Math.PI) * (st.inhale ? 0.7 : 0.18); ctx.strokeStyle = `rgba(200,255,244,${al})`; ctx.lineWidth = 3.4; ctx.beginPath(); ctx.moveTo(x, y + 30); ctx.quadraticCurveTo(x + 9, y + 8, x, y - 26); ctx.stroke(); } ctx.restore();
      for (let i = 0; i < 3; i++) { const u = (t * 0.26 + i / 3) % 1; ctx.globalAlpha = Math.sin(u * Math.PI); bigText('Z', T.head.x + 250 + u * 90 + Math.sin(u * 6) * 14, T.head.y - 60 - u * 230, 30 + u * 40, '#c9fff4', 1); ctx.globalAlpha = 1; }
    }
    const e = st.ev; if (e && e.kind === 'blow' && st.phase === 'ride') { const T = st.T, x0 = T.head.x - 80, y0 = T.head.y + 120, on = e.on; ctx.save(); ctx.lineCap = 'round'; for (let i = 0; i < 30; i++) { const h = hash(i, 6), u = on ? (t * (1.5 + h % 60 / 100) + (h % 89) / 89) % 1 : 1 - (t * 0.9 + (h % 89) / 89) % 1, r = on ? 1100 * u : 260 * u, x = x0 - r, y = y0 + (T.fo0.y - 90 - y0) * Math.min(1, r / 700) + ((h >>> 5) % 200 - 100) * (0.25 + u * 0.9), al = Math.sin(u * Math.PI) * (on ? 0.62 : 0.3); ctx.strokeStyle = `rgba(226,255,250,${al})`; ctx.lineWidth = on ? 5 : 2.5; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x - 40, y - 8, x - (on ? 110 : 40), y + 4); ctx.stroke(); } ctx.restore(); }
  }

  /* ---------- things ---------- */
  function thornAt(st, i) {
    const q = st.th[i], f = M(); if (q.out || !f.SURF[q.on] || (i === 2) !== (st.phase === 'heart')) return; const [x, y] = f.spot(st, q.on, q.lx), u = q.got / q.n, t = st.clock, hot = q.hot ? 0.5 + 0.5 * Math.sin(t * 14) : 0, s = [1.0, 1.0, 1.02, 1.12][i], j = q.sh * Math.sin(t * 60) * 4, own = f.thorn(st) === q;
    at(x + j, y + 16 - u * 52, [0.1, -0.06, 0.05, 0.03][i] + q.sh * Math.sin(t * 47) * 0.03, () => {
      A.glow(0, -30, 110, RED, 0.35 + 0.25 * Math.sin(t * 5) + hot * 0.4);
      pic('thorn', [-80, -190, 80, 40], c => { for (const [dx, h, a, sd] of [[-30, 84, -0.42, 3], [32, 92, 0.4, 4], [-14, 116, -0.16, 5], [16, 124, 0.17, 6], [0, 164, 0, 7]]) A.crystal(c, dx, 18, h, a, '#8a1c3c', sd, { w: 0.27, dim: 0.3 }); c.save(); c.globalCompositeOperation = 'lighter'; for (const [x0, y0, x1, y1, x2, y2] of [[-4, 10, 6, -50, -3, -118], [-18, 8, -22, -40, -30, -76], [18, 8, 20, -46, 32, -88]]) { for (const [w, al] of [[9, 0.25], [3, 0.9]]) { c.strokeStyle = `rgba(255,96,70,${al})`; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo(x1, y1, x2, y2); c.stroke(); } } c.restore(); }, 1.5);
      if (q.hot) A.glow(0, -70, 90, '#ffb060', hot * 0.8);
    }, s); Lumen.lamp(x, y - 60, 230, RED, 0.7 + hot * 0.6);
    // torn stone round its foot; the notches it has come
    at(x, y, 0, () => { for (const [dx, w, sd] of [[-46, 30, 1], [-16, 24, 2], [18, 26, 3], [48, 30, 4]]) at(dx, 6, 0, () => pic('rub' + sd, [-30, -26, 30, 20], c => B.rock(c, 0, 12, w + 14, { mid: '#7d8f92' }, sd), 1.3)); });
    if (own && !q.hot && q.near) { const yy = y - 196 * s - 10; for (let k = 0; k < q.n; k++) { const xx = x + (k - (q.n - 1) / 2) * 25; ctx.fillStyle = 'rgba(14,20,30,0.75)'; circle(xx, yy, 9.5); ctx.fill(); ctx.fillStyle = k < q.got ? '#8ff5e8' : 'rgba(255,255,255,0.25)'; circle(xx, yy, 6); ctx.fill(); } }
  }
  function crab(st, c) {
    if (c.dead || c.x === undefined || M().partOf(st) !== c.part) return; const t = st.clock * 13 + c.x0, d = c.d; at(c.x, c.y, 0, () => { ctx.strokeStyle = '#a8446c'; ctx.lineWidth = 4.4; ctx.lineCap = 'round'; for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const q = Math.sin(t + i * 2 + s) * 5; ctx.beginPath(); ctx.moveTo(s * 13, -14); ctx.quadraticCurveTo(s * (25 + i * 4), -24 + i * 3, s * (24 + i * 8) + q, 0); ctx.stroke(); } pic('crab', [-34, -62, 34, 4], c2 => { A.bunch(c2, 0, -22, 34, G_.rose, 5, { n: 6, halo: 0.4 }); const g = c2.createLinearGradient(0, -34, 0, -4); g.addColorStop(0, '#ffb0c8'); g.addColorStop(0.5, '#e0588a'); g.addColorStop(1, '#7a2450'); c2.fillStyle = g; c2.beginPath(); c2.ellipse(0, -16, 23, 14, 0, 0, TAU); c2.fill(); c2.strokeStyle = 'rgba(40,10,30,0.6)'; c2.lineWidth = 2; c2.stroke(); }, 1.8);
      for (const s of [-1, 1]) { at(s * 26, -20 + Math.sin(t * 0.7 + s) * 3, s * -0.3, () => { ctx.fillStyle = '#e0588a'; ctx.beginPath(); ctx.arc(0, 0, 9, 0.7 * (s > 0 ? 1 : 1) - 0.9, 5.2); ctx.lineTo(0, 0); ctx.fill(); }); ctx.fillStyle = '#fff'; circle(s * 7 + d * 2, -21, 5.4); ctx.fill(); ctx.fillStyle = '#2a0c1c'; circle(s * 7 + d * 4, -21, 2.6); ctx.fill(); } });
  }
  const rockPic = k => pic('rock' + k, [-60, -60, 60, 60], c => { A.stone(c, [[[-40, -20], [-10, -44], [34, -34], [46, 4], [22, 40], [-26, 38], [-48, 12]], [[-46, 6], [-28, -36], [18, -44], [44, -14], [36, 30], [-8, 44]], [[-34, -34], [20, -42], [46, 0], [28, 36], [-20, 44], [-44, 10]], [[-20, -46], [26, -30], [40, 18], [4, 46], [-36, 28], [-42, -14]]][k], 571 + k, { round: 0.24 }); if (k & 1) A.bunch(c, 6, -26, 30, G_.teal, k, { n: 4, halo: 0.3 }); }, 1.3);
  function rock(st, q) {
    if (q.t < 0) return; const D = M().S.rockT + (st.gold ? M().S.goldTell : 0), u = clamp(q.t / D, 0, 1), [x, y] = M().spot(st, q.on, q.lx), r = 54; ctx.save(); ctx.strokeStyle = u > 0.7 ? '#ffd76a' : 'rgba(255,240,210,0.85)'; ctx.lineWidth = 4; ctx.setLineDash([12, 8]); ctx.lineDashOffset = -st.clock * 40; ctx.beginPath(); ctx.ellipse(x, y, r, 13, 0, 0, TAU); ctx.stroke(); ctx.setLineDash([]); ctx.fillStyle = `rgba(8,10,16,${0.2 + 0.4 * u})`; ctx.beginPath(); ctx.ellipse(x, y, r * (0.3 + 0.7 * u), 12 * (0.3 + 0.7 * u), 0, 0, TAU); ctx.fill(); ctx.restore(); Lumen.lamp(x, y - 10, 110, '#ffd76a', 0.5); at(x, y - 40 - Math.pow(1 - u, 1.15) * 900, q.t * 4, () => rockPic(q.v), 1.05);
  }
  function hero(st, h) {
    const T = st.clock, air = !h.s, o = { s: HS, face: h.face, mood: h.mood, stun: h.stun > 0.3 && h.mood === 'dizzy', vx: h.s ? h.vx : 0 }; if (h.inv > 0 && h.st === 'run' && h.stun <= 0 && Math.floor(T * 14) % 2 && h.inv < 0.9 && st.phase !== 'crown') ctx.globalAlpha = 0.65;
    if (h.st === 'held') { o.hands = [[-10, -4], [10, -4]]; o.gaze = [0.6, -0.7]; } else if (h.st === 'leap' || h.st === 'blast') { o.air = true; o.vy = -200; o.pose = 'cheer'; o.rot = h.st === 'blast' ? Math.sin(T * 6 + h.id * 2) * 0.35 : 0; if (h.st === 'leap') { const u = clamp(h.t / 0.6, 0, 1); o.s = HS * lerp(1, 0.55, u); } }
    else if (h.st === 'spore') { o.air = true; o.vy = 60; o.rot = Math.sin(T * 3) * 0.14; o.pose = 'cheer'; }
    else if (h.pull > 0) { const q = M().thorn(st), f = h.face; o.hands = [[f * 15, -20], [f * 17, -13]]; o.rot = -f * 0.3; o.sy = 0.94; o.sx = 1.05; o.mood = 'strain'; }
    else if (h.hold > 0) { o.sy = 0.74; o.sx = 1.2; o.hands = [[-13, -1], [13, -1]]; o.mood = o.mood || 'focus'; } else if (air) { o.air = true; o.vy = h.vy; o.vx = h.vx; if (h.boing && h.vy < -200) { o.pose = 'cheer'; o.sy = 1.1; o.sx = 0.92; } }
    else { o.sy = 1 - h.sq * 0.22; o.sx = 1 + h.sq * 0.16; if (st.phase === 'calm' && st.t > 4.6) { o.pose = 'cheer'; o.vx = 0; } else { const q = M().thorn(st); if (M().atThorn(h, q) && Math.abs(h.vx) < 20) { const f = h.lx < q.lx ? 1 : -1; o.face = f; o.hands = [[f * 13, -18], [f * 15, -12]]; } } }
    const rot = h.s && !o.rot ? (st.T[M().SURF[h.s].p].a || 0) : o.rot; o.rot = rot || 0; Lens.hero(h.id, h.x, h.y, o); ctx.globalAlpha = 1; Lumen.lamp(h.x, h.y - 26, 150, h.id ? '#9fc4ff' : '#ffc09a', 0.5);
    if (h.st === 'spore') { const y = h.y - 30; ctx.save(); A.glow(h.x, y, 90, '#8ff5e8', 0.5); ctx.strokeStyle = 'rgba(214,255,248,0.9)'; ctx.lineWidth = 3; circle(h.x, y, 50 + Math.sin(T * 5) * 2); ctx.stroke(); ctx.fillStyle = 'rgba(143,245,232,0.16)'; ctx.fill(); ctx.strokeStyle = 'rgba(214,255,248,0.5)'; ctx.lineWidth = 2; for (let i = 0; i < 9; i++) { const a = -Math.PI / 2 + (i - 4) * 0.24; ctx.beginPath(); ctx.moveTo(h.x + Math.cos(a) * 50, y + Math.sin(a) * 50); ctx.lineTo(h.x + Math.cos(a) * 78, y + Math.sin(a) * 78 + Math.sin(T * 4 + i) * 3); ctx.stroke(); A.glow(h.x + Math.cos(a) * 78, y + Math.sin(a) * 78, 8, '#ffffff', 0.8); } ctx.restore(); }
  }

  /* ---------- the picture ---------- */
  function draw(st) {
    const ph = st.phase, T = st.T, t = st.clock, ins = M().SURF.room.on(st), c = st.calm; Lens.flow(0, 0);
    Lumen.look(ins ? { day: 0.88, dayCol: '#dcdcea', rays: 0, bloom: 0.42, vignette: 0.44, shadowTint: '#101426' } : { day: lerp(0.78, 0.95, st.light), dayCol: c > 0.6 ? '#dcf6ee' : '#bfd6ea', rays: 0, bloom: 0.4, vignette: 0.36, shadowTint: '#102028' });
    if (ins) { ctx.fillStyle = '#0a121e'; ctx.fillRect(0, 0, W, H); Lumen.mark(); ctx.save(); Lens.apply(); inner(st); }
    else { hall(st); Lumen.mark(); ctx.save(); Lens.apply(); ground(st); body(st); }
    for (let i = 0; i < 4; i++) if (i === 2 || !ins) thornAt(st, i);
    const k = M().partOf(st); for (const g of st.gems) if (!g.got && g.part === k && g.x !== undefined) A.gem(g.x, g.y + Math.sin(t * 2.4 + g.lx) * 4, 12.5, t + g.lx * 0.01, A.GEMS[g.col]);
    for (const q of st.crabs) crab(st, q); for (const q of st.rocks) rock(st, q);
    const H2 = [st.h[1], st.h[0]]; for (const h of H2) hero(st, h);
    if (!ins && st.rise >= 0.5) hand(st, 1);
    if (st.slab && !st.slab.done && ph === 'calm') at(st.slab.x, st.slab.y, st.slab.a, () => pic('slab', [-190, -90, 190, 90], q => { A.stone(q, [[-160, -30], [-70, -68], [80, -60], [170, -10], [120, 58], [-100, 66]], 581, {}); A.bunch(q, 40, 50, 60, G_.teal, 4, { n: 4, halo: 0.3, lean: 3 }); }));
    for (const f of st.fly) at(f.x, f.y, f.a, () => rockPic(f.k), f.s / 44);
    if (ph === 'calm') { const u = clamp(st.t / 1.5, 0, 1); if (u < 1) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = `rgba(143,245,232,${0.8 * (1 - u)})`; ctx.lineWidth = 60 * (1 - u) + 6; circle(T.head.x, T.head.y - 200, 60 + u * 1500); ctx.stroke(); ctx.restore(); } Lumen.lamp(T.head.x, T.head.y - 160, 900, TEAL, 0.7 * st.light); }
    air(st); ctx.restore(); if (!ins && (ph === 'climb')) A.front('c39hall', Lens.x - W / 2, clamp(-Lens.y - 200, -40, 1500), Math.max(1, Lens.zz));
  }

  /* ---------- words and buttons ---------- */
  const WHY = { hold: ['down', 'Hold on!'], pull: ['act', 'Heave!'], up: ['jump', 'Jump'], beat: ['jump', 'On the beat!'] };
  function hud(st) {
    Lens.time(st.waiting); HUD.count(0, () => A.gem(0, 0, 8, G.clock, G_.teal, { glow: 0 }), st.nGem); HUD.count(1, () => { ctx.fillStyle = '#ff6a58'; ctx.beginPath(); ctx.moveTo(0, -9); ctx.lineTo(5, 7); ctx.lineTo(-5, 7); ctx.closePath(); ctx.fill(); ctx.strokeStyle = 'rgba(0,0,0,0.4)'; ctx.lineWidth = 1.4; ctx.stroke(); }, st.th.filter(q => q.out).length, 4);
    if (st.flash > 0) { ctx.fillStyle = `rgba(214,255,248,${K.smooth(st.flash) * 0.96})`; ctx.fillRect(0, 0, W, H); }
    const v = Lens.view(), q = M().thorn(st); if (q && !q.out && ['climb', 'ride', 'heart'].includes(st.phase) && st.t > 2.6) { const [x, y] = M().spot(st, q.on, q.lx, 170); if (y < v.y + 10 || x < v.x || x > v.x + v.w) HUD.point(Lens.sx(x), Lens.sy(y), { col: RED }); }
    if (G.introT <= 0 && !st.waiting && st.h) for (const id of [0, 1]) { const p = M().plan(st, id), h = st.h[id]; if (!p.why || !WHY[p.why] || h.st !== 'run') continue; if (p.why === 'up' && st.clock > 26) continue; if (p.why === 'beat' && st.stats.beats > 8) continue; HUD.prompt(id, WHY[p.why][0], WHY[p.why][1]); }
    if (st.waiting) HUD.say('Taking a break. Press any key to climb on.', 0.4); if (st.msg) K.drawMsg(st, st.msg); K.prompter(st); for (const id of [0, 1]) if (st.hints[id]) HUD.prompt(id, [], st.hints[id].text);
  }
  K.golemArt = { draw, hud, body, inner, thornAt }; // (body, inner and thornAt: for the preview)
})();
