/* Pip & Bo - Level 39-3 Cave Worm Chase: the picture (CAVE.wormArt), drawn by hand (Dec 2026). The rules are in cave-worm.js.
   World coordinates; the Lens is the camera (Lens.free, Lens.x / y in the world). From back to front: the painted cave of the
   place (js/backdrops/world39-drawn.js), sheets of rock where two caves meet, the worm where it is behind the land, what lies
   below (lowLand: the beds of the pits, the floor of the mushroom wood), the railway on its trestles, the land (both are Crags
   in DPEN.ground's looks), things on the way, the worm in chase, Pip and Bo, stones in the air, things close to the glass.
   Everything reaches the roof it hangs from: roofY(x) says where that is, so a wall of crystals, a prop or a timber frame is
   painted for its own spot (its key carries q.n).
   Painters are called through `pic` (kept pictures, plain pen: Quill.pure). What is put on live uses raw(). */
'use strict';

(() => {
  const K = CAVE, A = K.art, TAU = Math.PI * 2, B = Brush, G_ = A.GEM, HS = 1.42, lerp = K.lerp, mix = (a, b, t) => hexOf(qMix(hexOf(a), hexOf(b), t)), a_ = (c, a) => rgbaOf(hexOf(c), a), raw = () => Quill.raw(ctx), ink_ = (c, a) => hexOf(Quill.inkOf(hexOf(c), a));
  const SCN = ['c39mine', 'c39crystal', 'c39grove', 'c39crystal', 'c39deep', 'c39deep'], ROCKS = ['mine', 'crystal', 'grove', 'crystal', 'deep', 'deep'], LOOK = ['c39mine', 'c39crystal', 'c39grove', 'c39crystal', 'c39deep', 'c39deep'], WOOD = ['#a5794c', '#8a6442', '#74553b'], DUST = ['#c9b594', '#b8c6c2', '#c4c6a0', '#aab6ba', '#c79a80'];
  const M = () => MODES.caveworm, S_ = R => R.int(1, 999), TINT = k => A.ROCK[ROCKS[k]];
  const at = (x, y, fn, rot, k = 1) => { ctx.save(); ctx.translate(x, y); if (rot) ctx.rotate(rot); if (k !== 1) ctx.scale(k, k); fn(); ctx.restore(); };
  const pen = (paint, air = 0) => (c, ...q) => { const u = Quill.pure, a = Quill.air; Quill.pure = true; Quill.air = air; try { paint(Quill.raw(c), ...q); } finally { Quill.pure = u; Quill.air = a; } };
  const pic = (key, box, paint, k = 1.3, air = 0) => Lens.pic('cw' + key, 0, 0, box, pen(paint, air), k);

  /* ---------- the land ---------- */
  // rock columns of the deep, cooled into six-sided pipes
  const pipes = (c, x, y, w, hs, pal, seed) => { const R = B.rng(seed), n = hs.length, k = w / n; hs.forEach((hh, i) => { const x0 = x - w / 2 + i * k, t = y - hh, e = k * 0.24, b = mix(pal.mid, pal.o.tints[i % 3], 0.5), P = DPEN.shape([[x0, y + 12, 1], [x0, t, 1], [x0 + k * 0.34, t + e, 1], [x0 + k * 1.02, t + e * 0.4, 1], [x0 + k * 1.02, y + 12, 1]]), T = DPEN.shape([[x0, t, 1], [x0 + k * 0.6, t - e * 0.8, 1], [x0 + k * 1.02, t + e * 0.4, 1], [x0 + k * 0.34, t + e, 1]]), g = c.createLinearGradient(x0, 0, x0 + k, 0); g.addColorStop(0, mix(b, pal.dark, 0.6)); g.addColorStop(0.34, mix(b, pal.dark, 0.45)); g.addColorStop(0.35, b); g.addColorStop(1, mix(b, pal.lit, 0.45)); c.fillStyle = g; P.on(c); c.fill(); const L = []; for (let j = 0; j < hh / 9; j++) { const yy = t + 8 + R(0, hh), q = R(0, 0.75); L.push([x0 + q * k, yy, x0 + (q + R(0.1, 0.25)) * k, yy + R(-1, 1)]); } const u = Quill.cut(c, P); Quill.lines(u, L, 0.9, a_(ink_(b), 0.55), { wob: 0.3, seed: i }); Quill.hatch(u, [x0, t, k * 0.36, hh + 12], { gap: 3, len: 8, w: 0.9, col: ink_(b), a: 0.55, dens: 0.6, seed: i + 3 }); Quill.glue(u); Quill.fill(c, T, mix(b, pal.rim, 0.5)); Quill.lines(c, [[x0 + k * 0.34, t + e, x0 + k * 0.34, y + 10]], 1.1, ink_(b), { wob: 0.4, seed: i }); Quill.ink(c, T, 1.1, ink_(b), { wob: 0.3, seed: i }); Quill.ink(c, P, 1.5, ink_(b), { wob: 0.4, seed: i + 7 }); }); };
  function land(c, areaAt) {
    const area = x => { let k = 0; for (let i = 1; i < c.area.length - 1; i++) if (x >= c.area[i].x) k = i; return k; }, is = (...k) => q => k.includes(area(q.x)), only = (f, paint) => (cc, s, R, q) => { if (f(q)) paint(cc, s, R, q); };
    // what one meets stands out: nothing big grows close to it
    const free = (d, D = d) => q => !c.it.some(i => Math.abs(i.x - q.x) < (i.kind === 'root' ? D + 220 : i.kind === 'wall' || i.kind === 'burst' ? D + 60 : i.kind === 'pod' || i.kind === 'rock' ? d : ['beam', 'low2', 'prop', 'arch'].includes(i.kind) ? D : 0)) && q.x < c.marks.arena - 60 && !c.shrooms.some(s => Math.abs(s.x - q.x) < 200), near = free(60), far = free(110, 190);
    const CR = k => [[G_.gold, G_.teal], [G_.teal, G_.ice, G_.rose, G_.gold], [G_.green, G_.teal, G_.gold], [G_.teal, G_.ice, G_.blue], [G_.amber, G_.gold, G_.rose]][Math.min(k, 4)];
    return {
      zoom: 1.2, looks: x => LOOK[area(x)],
      grow: [
        { every: 92, up: -0.5, box: 170, s: [30, 120], stand: true, paint: (cc, s, R, q) => A.stalactite(cc, 0, -10, s, s * R(0.27, 0.4) + 5, TINT(area(q.x)), S_(R)) },
        { every: 420, up: -0.5, box: 120, s: [40, 84], paint: only(is(1, 2, 3, 4), (cc, s, R, q) => A.bunch(cc, 0, 10, s, R.pick(CR(area(q.x))), S_(R), { n: 6, stone: TINT(area(q.x)).mid })) },
        // the old gallery: timber that carries the roof, and what the miners left standing about (behind the way)
        { every: 430, up: 0.8, box: 310, s: [1, 1], stand: true, behind: true, paint: only(q => is(0)(q) && far(q), (cc, s, R, q) => { const h = q.y - M().roofY(q.x) + 14; A.trestle(cc, 0, 8, 168, h, S_(R), { wood: WOOD[1], t: 17 }); if (R() < 0.6) A.lantern(cc, 44, -h + 26, 27); else for (let i = 0; i < 5; i++) QB.beam(cc, -60 + i * 9, 6 - i * 2, -36 + i * 5, -h * 0.62 + i * 9, 9, WOOD[i % 3], i + 3); }) },
        { every: 310, up: 0.8, box: 90, s: [30, 40], stand: true, behind: true, paint: only(q => is(0)(q) && near(q), (cc, s, R) => { const k = R.int(0, 3); if (k === 0) { QB.barrel(cc, -s * 0.55, 5, s, {}); QB.barrel(cc, s * 0.45, 6, s * 0.86, {}); } else if (k === 1) { QB.crate(cc, -s * 0.5, 6, s, {}); QB.crate(cc, s * 0.5, 6, s * 0.8, {}); QB.crate(cc, -s * 0.36, 6 - s, s * 0.7, {}); } else if (k === 2) { for (let i = 0; i < 8; i++) QB.rock(cc, (i - 3.5) * s * 0.3, 7, s * (0.4 + (i * 7 % 5) / 11), { mid: ['#8a7462', '#75624f', '#9a8264'][i % 3] }, i + 2); A.pick(cc, s * 0.5, -s * 0.55, s * 1.4, 0.5); } else { A.cart(cc, 0, 5, s * 2, { load: [G_.gold, G_.teal] }); } }) },
        // the caverns: great crystals and mushrooms further back, small growth on the way itself
        { every: 330, up: 0.8, box: 250, s: [110, 200], stand: true, behind: true, paint: only(q => is(1, 2, 3)(q) && far(q), (cc, s, R, q) => { const k = area(q.x); if (R() < 0.55) A.bunch(cc, 0, 12, s * 0.85, R.pick(CR(k)), S_(R), { n: 7, dim: 0.3, stone: TINT(k).mid }); else { const m = v => ({ cap: mix(A.CAPS[v % 5], '#37545a', 0.34), stem: '#8f9c8c', kind: v % 3 }); A.shroom(cc, 0, 10, s, m(R.int(0, 9)), S_(R)); A.shroom(cc, s * 0.44, 11, s * 0.5, m(R.int(0, 9)), S_(R)); } }) },
        { every: 300, up: 0.75, box: 210, s: [90, 170], stand: true, behind: true, paint: only(q => is(4)(q) && far(q), (cc, s, R) => { if (R() < 0.4) A.bunch(cc, 0, 12, s * 0.8, R.pick([G_.amber, G_.gold]), S_(R), { n: 7, dim: 0.25, stone: TINT(4).mid }); else pipes(cc, 0, 8, s * 1.1, [0.3, 0.62, 1, 0.78, 0.44].map(k => k * s * R(0.85, 1.1)), TINT(4), S_(R)); }) },
        { every: 250, up: 0.75, box: 50, s: [15, 28], stand: true, paint: only(near, (cc, s, R, q) => A.bunch(cc, 0, 5, s, R.pick(CR(area(q.x))), S_(R), { n: 5, stone: TINT(area(q.x)).lit })) },
        { every: 74, up: 0.7, box: 46, s: [13, 25], stand: true, paint: only(q => is(1, 2, 3)(q) && near(q), (cc, s, R, q) => { if (R() < 0.7) QB.fern(cc, 0, 3, s, { leaf: R.pick(area(q.x) === 2 ? ['#7b9c50', '#668c4c'] : ['#5d8f80', '#6d9a78', '#4f7f7c']) }, S_(R)); else A.shroom(cc, 0, 4, s * 1.25, { cap: R.pick(A.CAPS) }, S_(R)); }) },
        { every: 96, up: 0.6, box: 34, s: [9, 19], stand: true, paint: (cc, s, R, q) => QB.rock(cc, 0, 5, s, { mid: mix(TINT(area(q.x)).mid, TINT(area(q.x)).lit, 0.55) }, S_(R)) },
      ],
    };
  }
  // what lies below the way: beds of the pits, the floor of the mushroom wood
  function below(c, areaAt) {
    const wood = x => x > c.marks.cart + 60 && x < c.marks.crash + 100, only = (f, paint) => (cc, s, R, q) => { if (f(q)) paint(cc, s, R, q); }, clear = q => !c.beds.some(b => Math.abs(b.x - q.x) < 110) && !c.shrooms.some(b => Math.abs(b.x - q.x) < 90);
    return {
      zoom: 1.1, looks: x => LOOK[areaAt(x)],
      grow: [
        { every: 40, up: 0.7, box: 70, s: [20, 46], stand: true, paint: only(q => wood(q.x), (cc, s, R) => QB.fern(cc, 0, 4, s, { leaf: R.pick(['#7b9c50', '#668c4c', '#88a45a', '#567f52']) }, S_(R))) },
        { every: 210, up: 0.7, box: 130, s: [46, 104], stand: true, paint: only(q => wood(q.x) && clear(q), (cc, s, R) => { A.shroom(cc, 0, 6, s, { cap: R.pick(A.CAPS) }, S_(R)); A.shroom(cc, s * 0.36, 7, s * 0.5, { cap: R.pick(A.CAPS) }, S_(R)); }) },
        { every: 170, up: 0.7, box: 60, s: [24, 50], stand: true, paint: (cc, s, R, q) => QB.rock(cc, 0, 8, s, { mid: mix(TINT(areaAt(q.x)).mid, TINT(areaAt(q.x)).lit, 0.4), moss: wood(q.x) ? '#7b9c50' : 0 }, S_(R)) },
        { every: 330, up: 0.7, box: 80, s: [34, 62], stand: true, paint: only(clear, (cc, s, R, q) => A.bunch(cc, 0, 8, s, R.pick([G_.teal, G_.gold, G_.ice]), S_(R), { n: 6, stone: TINT(areaAt(q.x)).mid })) },
      ],
    };
  }

  /* ---------- the caves behind ---------- */
  function caves(st) {
    const c = st.c, z = Math.max(1, Lens.zz), up = clamp(M().way(Lens.x) - Lens.y - 80, -40, 90), cx = Lens.x - W / 2; let k = 0; for (let i = 1; i < 5; i++) if (Lens.x >= c.area[i].x) k = i;
    const near = [k, k + 1].filter(i => i > 0 && i < 5).map(i => [i, Lens.sx(c.area[i].x)]).filter(v => v[1] > 0 && v[1] < W)[0];
    if (!near) A.scene(SCN[k], cx, up, z);
    else for (const [i, a, b] of [[near[0] - 1, 0, near[1]], [near[0], near[1], W]]) { ctx.save(); ctx.beginPath(); ctx.rect(a, 0, b - a, H); ctx.clip(); A.scene(SCN[i], cx, up, z); ctx.restore(); }
    return k;
  }
  const curtain = i => pic('wall' + i, [0, 0, 660, 1100], c => A.wall(c, 660, 1100, TINT(i), i * 7), 0.9), curtains = st => { for (let i = 1; i < 5; i++) { const x = st.c.area[i].x; if (Lens.see(x, 460)) at(x - 330, M().way(x) - 640, () => curtain(i)); } };
  // the great mushrooms of the wood, behind the railway: they stand on the same floor
  const giant = v => pic('giant' + v, [-410, -640, 410, 30], c => A.shroom(c, 0, 8, [520, 430, 470][v], { cap: mix([A.CAPS[0], A.CAPS[1], A.CAPS[2]][v], '#4a6a58', 0.42), stem: '#93a184', kind: [1, 0, 1][v] }, [7, 21, 5][v]), 0.85, 0.22);
  function giants(st) { const m = st.c.marks, v = Lens.view(), a = st.c.shrooms[0].x - 420, b = st.c.shrooms[2].x + 480; for (let i = Math.floor((v.x - 340) / 420); i * 420 < v.x + v.w + 340; i++) { const h = hash(i, 5), x = i * 420 + h % 190; if (x < m.cart + 260 || x > m.crash - 60 || (x > a && x < b)) continue; at(x, M().woodY(x) + 12, () => giant((h >>> 4) % 3)); } }

  /* ---------- the railway ---------- */
  function rails(st) {
    const low = M().woodY;
    st.c.track.forEach((T, i) => {
      const x0 = T[0][0], x1 = T[T.length - 1][0], f = x => CragLand.at(T, clamp(x + x0, x0, x1)); let lo = 1e9, hi = -1e9; for (const p of T) { lo = Math.min(lo, p[1]); hi = Math.max(hi, p[1]); } if (!Lens.see((x0 + x1) / 2, (x1 - x0) / 2 + 80)) return;
      const first = i ? 34 : st.c.marks.cart + 170 - x0, step = 128;
      Lens.strip('cwtrack' + i, x0, 0, hi + 330, x1 - x0, 420, pen((c, a, b) => {
        // the trestles: two legs that spread, tied across, on stones laid on the floor of the wood; braces from one to the next
        for (let x = first + Math.floor((a - 180 - first) / step) * step; x < b + 180; x += step) {
          if (x < first - 1 || x > x1 - x0 - 24) continue; const y = f(x) + 12, F = low(x + x0) + 6, h = F - y, n = x + step; if (n < x1 - x0 - 24) { const y2 = f(n) + 12, F2 = low(n + x0) + 6; QB.beam(c, x + 4, y + h * 0.52, n - 6, y2 + 16, 9, mix(WOOD[2], '#2a2622', 0.25), x + 3); QB.beam(c, x + 4, y + 18, n - 6, y2 + (F2 - y2) * 0.52, 9, mix(WOOD[2], '#2a2622', 0.32), x + 4); }
          QB.beam(c, x - 7, y - 4, x - 13 - h * 0.09, F, 15, WOOD[2], x); QB.beam(c, x + 7, y - 4, x + 13 + h * 0.09, F, 15, WOOD[1], x + 1); for (const u of [0.34, 0.72]) QB.beam(c, x - 14 - h * u * 0.09 - 5, y + h * u, x + 14 + h * u * 0.09 + 5, y + h * u, 9, WOOD[2], x + u * 9); for (const s of [-1, 1]) { A.matrix(c, x + s * (13 + h * 0.09), F + 8, 40, '#8b8f78', Math.abs(Math.round(x)) + s); A.bolt(c, x + s * (11 + h * 0.03), y + h * 0.34, 2); }
          QB.beam(c, x - 26, y + 1, x + 26, y + 1, 14, WOOD[0], x + 2);
        }
        const L = Math.max(i ? 0 : first - 40, a - 14), R = Math.min(x1 - x0, b + 14); if (R > L) { const D = []; for (let x = L; x <= R; x += 10) D.push(x, f(x) + 14); Quill.line(c, D, 14, ink_(WOOD[1]), { a: 1, b: 1, wob: 0.1, even: 1 }); Quill.line(c, D, 10.5, WOOD[1], { a: 1, b: 1, wob: 0.1, even: 1 }); Quill.line(c, D.map((v, j) => (j & 1 ? v - 3 : v)), 1.6, 'rgba(240,214,170,0.45)', { a: 1, b: 1, wob: 0.3 }); }
        A.rails(c, Math.max(0, a - 14), R, f, 1.1);
      }), { k: 1.15, top: lo - 40 });
      // where the line is broken off: a rail bent down, splintered boards
      for (const [on, x, s] of [[i < st.c.track.length - 1, x1, 1], [i > 0, x0, -1]]) if (on && Lens.see(x, 80)) at(x, railAt(x), () => { if (s < 0) ctx.scale(-1, 1); pic('torn', [-16, -14, 60, 54], c => { QB.beam(c, -14, 14, 24, 19, 10, WOOD[1], 3); QB.beam(c, -10, 24, 12, 36, 8, WOOD[2], 5); QB.beam(c, 4, 6, 26, 12, 7, WOOD[0], 7); const q = [-14, 0, 8, 0, 26, 6, 38, 20, 42, 40]; Quill.line(c, q, 7, '#231c1f', { smooth: true, a: 1, b: 0.6, wob: 0.1 }); Quill.line(c, q, 4.2, '#8b7f7a', { smooth: true, a: 1, b: 0.6, wob: 0.1 }); Quill.line(c, q.map((v, j) => (j & 1 ? v - 1.2 : v)), 1.2, '#e9dcc6', { smooth: true, a: 0.6, b: 0.3 }); }, 1.6); });
    });
  }
  const railAt = x => M().railY(x) || 0;
  // the end of the line: a heap of stones with two beams across, which the cart runs into
  const buffer = () => pic('buffer', [-120, -120, 130, 40], c => { for (let i = 0; i < 13; i++) QB.rock(c, -70 + (i * 37 % 150), 22 - (i * 23 % 54) * (1 - Math.abs(-70 + (i * 37 % 150)) / 130), 44 + (i * 17 % 26), { mid: ['#6d8890', '#5c7680', '#7d9698'][i % 3] }, i + 2); QB.beam(c, -92, 20, -44, -86, 17, WOOD[1], 3); QB.beam(c, -100, -44, 60, -58, 19, WOOD[0], 4); A.sign(c, -34, -62, 'cross', 50); });

  /* ---------- mushrooms to fall on ---------- */
  function caps(st) {
    for (const p of st.c.pits) if (Lens.see((p.x0 + p.x1) / 2, (p.x1 - p.x0) / 2 + 200)) p.caps.forEach((q, i) => at(q.x, q.y, () => A.springShroom('wp' + q.seed + '|' + q.h + '|' + q.pal.cap, q.h, q.pal, q.seed, A.spring(p.boing + i * 0.04, st.clock), 1.2)));
    st.c.beds.forEach((q, i) => { if (Lens.see(q.x, 260)) at(q.x, q.y, () => A.springShroom('wb' + i, q.h, q.pal, q.seed, A.spring(q.s, st.clock), 1.2)); });
    st.c.shrooms.forEach((q, i) => { if (Lens.see(q.x, 340)) { at(q.x, q.y, () => A.springShroom('wg' + i, q.h, q.pal, q.seed, A.spring(q.s, st.clock), 1.15)); Lumen.lamp(q.x, q.y + 60, 260, '#f2f0d0', 0.4); } });
  }

  /* ---------- things on the way ---------- */
  const roofH = q => Math.max(180, q.y - M().roofY(q.x)); // from its foot to the roof
  // a frame of the old gallery whose beam has come down at one end; in the caverns a pillar of dripstone that fell across two boulders
  function low(q, area) {
    if (q.look === 'stone' || area > 0) { const pal = TINT(area), k = area; pic('lowr' + k, [-170, -170, 170, 30], c => { for (const [x, s, i] of [[-112, 74, 3], [108, 66, 5]]) QB.rock(c, x, 14, s, { mid: mix(pal.mid, pal.dark, 0.2) }, i); c.save(); c.translate(0, -72); c.rotate(0.045); const P = DPEN.shape([[-158, -22, 1], [-120, -30], [-40, -33], [40, -30], [118, -34], [150, -16, 1], [158, 8], [136, 24, 1], [60, 27], [-30, 24], [-110, 29], [-152, 14, 1]]), F = [], L = []; for (let i = 0; i < 16; i++) { const x = -140 + i * 19; F.push([x, -30, x + 6, 0, x + 1, 27]); } for (const y of [-20, -10, 2, 12]) L.push([-150, y, -50, y - 2, 60, y + 1, 146, y - 3]); DPEN.skin(c, P, mix(pal.mid, pal.lit, 0.35), { seed: 9 + k, scale: 0, folds: F, foldW: 3.5, foldD: 3, cool: pal.dark, warm: pal.rim, w: 2.4, rag: 0.2, over: (g, H, ik) => Quill.lines(g, L, 1.2, a_(ik, 0.4), { smooth: true, wob: 0.6, seed: 4 }) }); c.restore(); for (const [x, l] of [[-70, 18], [10, 13], [72, 20]]) A.stalactite(c, x, -52 + x * 0.045, l * 0.7, 11, pal, x + 80); for (const [x, s] of [[-126, 26], [122, 22]]) A.bunch(c, x, -96 + x * 0.05, s, k > 3 ? G_.amber : G_.teal, x + 200, { n: 4, stone: 0 }); }); }
    else { const h = roofH(q) + 14; pic('lowt' + q.n, [-120, -h - 20, 120, 34], c => { A.trestle(c, 0, 8, 172, h, 3 + q.n, { wood: WOOD[1], t: 17 }); A.chainOn(c, 70, -h + 14, 76, -64, 8); QB.beam(c, -96, -82, 94, -52, 23, '#a87a4a', 9); for (let i = 0; i < 4; i++) QB.beam(c, -100 + i * 6, -92 + i * 7, -76 + i * 3, -88 + i * 8, 4, WOOD[2], i + 2); A.sign(c, -4, -98, 'down', 46); QB.beam(c, -8, -80, -8, -64, 6, WOOD[2], 5); }); }
  }
  // the crane that holds the great crystal over the pit: a mast, its arm, a winch with a red cross on it
  const JIB = 345, JH = 356, crane = () => pic('crane', [-130, -410, 350, 40], c => {
    for (let i = 0; i < 7; i++) QB.rock(c, -88 + i * 13, 14 - (i % 3) * 13, 34 + (i * 7 % 14), { mid: i & 1 ? '#6d8890' : '#5c7680' }, i + 2); QB.beam(c, -86, 6, -2, -JH + 40, 12, WOOD[2], 3); QB.beam(c, 0, 14, 0, -JH - 14, 21, WOOD[1], 4); QB.beam(c, 4, -150, 168, -JH + 10, 13, WOOD[2], 6); QB.beam(c, -46, -JH + 8, JIB + 22, -JH - 2, 18, WOOD[0], 5); for (const y of [-JH + 4, -152]) A.bolt(c, 2, y, 4);
    A.ropeOn(c, -40, -JH + 4, -84, 2, 4); QB.beam(c, -46, 10, 44, 10, 14, WOOD[2], 7); // (its foot)
    A.chainOn(c, 9, -52, 13, -JH - 6, 9); A.chainOn(c, 14, -JH - 16, JIB, -JH - 20, 9); A.wheel(c, JIB, -JH, 19, 3); A.wheel(c, 10, -JH - 8, 12, 5);
  }, 1.2), drum = () => pic('drum', [-34, -34, 34, 34], c => { A.wheel(c, 0, 0, 27, 2); for (const a of [0.4, 2.5, 4.6]) QB.beam(c, 0, 0, Math.cos(a) * 31, Math.sin(a) * 31, 5, WOOD[0], a * 9); A.bolt(c, 0, 0, 5); }, 1.6);
  const span = () => pic('span', [-262, -70, 402, 70], c => { const L = 640; for (const [x, y, h, a, i] of [[-206, 14, 54, 2.7, 3], [-120, 20, 46, 3.4, 4], [40, 22, 40, 2.9, 5], [130, 16, 44, 3.5, 6]]) A.crystal(c, x, y, h, a, G_.teal, i, { w: 0.34, dim: 0.2 }); c.save(); c.translate(-250, 0); c.rotate(Math.PI / 2); A.crystal(c, 0, 0, L, 0, G_.teal, 44, { w: 0.12 }); c.restore(); }, 1.3), links = () => pic('links', [-14, -4, 14, 304], c => A.chainOn(c, 0, 0, 0, 304, 17), 1.2), sling = () => pic('sling', [-150, -96, 150, 60], c => { for (const s of [-1, 1]) { Quill.lines(c, [[s * 112, -36, s * 118, 0, s * 110, 36]], 9, '#241d1e', { smooth: true, a: 1, b: 1 }); Quill.lines(c, [[s * 112, -36, s * 118, 0, s * 110, 36]], 5, '#8d7f74', { smooth: true, a: 1, b: 1 }); A.chainOn(c, 0, -90, s * 112, -34, 13); } Quill.fill(c, Quill.path(g => g.ellipse(0, -88, 9, 9, 0, 0, TAU)), '#6a5e57'); Quill.ink(c, Quill.path(g => g.ellipse(0, -88, 9, 9, 0, 0, TAU)), 2, '#241d1e', { wob: 0.1 }); }, 1.2);
  function hoist(st, q, front) { // (behind the land the crystal and its chain, in front the crane itself)
    const b = st.it.find(a => a.kind === 'bridge' && a.x >= q.x); if (!b || !Lens.see(q.x + 200, 640)) return; const cx = (b.x0 + b.x1) / 2, u = b.done ? clamp(b.t / 0.5, 0, 1) : 0, y1 = M().bridgeY(b, cx) + 35, y0 = q.y - 196 + Math.sin(st.clock * 1.3) * 3, y = lerp(y0, y1, u * u), run = y - y0, top = q.y - JH;
    if (front) { at(q.x, q.y, () => { crane(); at(0, -50, drum, -run / 27); if (!q.done) pic('mark', [-36, -36, 36, 36], c => A.sign(c, 0, 0, 'cross', 50)); }); return; }
    ctx.save(); ctx.beginPath(); ctx.rect(cx + 10, top, 60, y - 88 - top); ctx.clip(); for (let Y = y - 88; Y > top - 304; Y -= 300) at(cx + 40, Y - 300, links); ctx.restore(); at(cx, y, () => { span(); at(40, 0, sling); }, (1 - u) * 0.04 * Math.sin(st.clock * 0.9)); Lumen.lamp(cx, y, 230, '#e4f2e6', 0.5);
  }
  // a wall of crystals across the way: from the floor, and from the roof where that is low
  const wallCol = area => (area > 3 ? G_.amber : area === 3 ? G_.ice : area ? G_.teal : G_.gold);
  function wall(st, q, area) {
    const T = st.clock, h = roofH(q), col = wallCol(area), tall = h > 350, alt = area > 3 ? G_.gold : area ? G_.ice : G_.teal; at(q.x + (T - (q.hit || -9) < 0.2 ? Math.sin(T * 90) * 3 : 0), q.y, () => {
      pic('wall' + (tall ? 't' + area : q.n), [-130, tall ? -340 : -h - 20, 130, 36], c => {
        if (!tall) { c.save(); c.translate(0, -h - 6); c.scale(1, -1); A.matrix(c, 0, 4, 150, TINT(area).mid, 8); for (const [x, k, a, i] of [[-52, 0.36, -0.3, 1], [52, 0.34, 0.28, 2], [-26, 0.52, -0.12, 3], [24, 0.47, 0.12, 4], [0, 0.6, 0.02, 5]]) A.crystal(c, x, -4, h * k, a, i === 4 ? alt : col, i + 20, { w: 0.3 }); c.restore(); }
        const k = tall ? 310 : h; for (const [x, z, a, i] of [[-62, 0.46, -0.32, 1], [62, 0.44, 0.3, 2], [-34, 0.66, -0.13, 3], [36, 0.6, 0.15, 4], [2, tall ? 0.98 : 0.72, 0.03, 5], [-14, 0.4, -0.05, 6], [20, 0.34, 0.08, 7]]) A.crystal(c, x, 4 - Math.abs(x) * 0.1, k * z, a, i === 4 ? alt : col, i + 3 + area, { w: 0.27 });
      }); at(0, 2, () => pic('wallfoot' + area, [-130, -60, 130, 40], c => A.matrix(c, 0, 16, 190, TINT(area).lit, 6 + area)), lean(q.x));
      if (q.hp < 2) { const c = raw(), L = [[-2.2, 60], [-1.2, 84], [0.3, 46], [2.6, 52], [-1.7, 50]]; c.save(); c.lineCap = c.lineJoin = 'round'; for (const [w, cl] of [[5, '#26302f'], [2.2, '#fffdf0']]) { c.strokeStyle = cl; c.lineWidth = w; c.beginPath(); for (const [a, l] of L) { c.moveTo(-14, -46); c.lineTo(-14 + Math.cos(a) * l * 0.5 + 6, -46 + Math.sin(a) * l * 0.5); c.lineTo(-14 + Math.cos(a) * l, -46 + Math.sin(a) * l); } c.stroke(); } c.restore(); }
    }); Lumen.lamp(q.x, q.y - 90, 210, '#f0ead0', 0.35);
  }
  const heap = () => pic('heap', [-210, -180, 170, 34], c => { const R = B.rng(8); for (let i = 0; i < 30; i++) { const x = R(-170, 130), h = 118 * (1 - Math.abs(x + 20) / 172); QB.rock(c, x, 14 - R(0, h), R(38, 74), { mid: R.pick(['#8a7462', '#9a8264', '#6f5f50']) }, i); } QB.beam(c, -130, -40, 66, -104, 19, WOOD[1], 3); QB.beam(c, -20, 10, 96, -58, 15, WOOD[2], 6); });
  function prop(st, q) {
    const T = st.clock, f = q.down ? clamp((T - q.down) * 3, 0, 1) : 0, h = roofH(q) + 10; at(q.x, q.y, () => { if (f < 1) { ctx.save(); if (q.done && !q.down) ctx.rotate(Math.sin(T * 50) * 0.02); if (f) { ctx.translate(-6, -4); ctx.rotate(-1.35 * f * f); }
      pic('prop' + q.n, [-90, -h - 20, 90, 30], c => { QB.beam(c, -4, -h + 10, 0, 10, 28, '#94683f', 4); QB.beam(c, -8, -h + 96, -62, -h + 20, 13, WOOD[2], 6); QB.beam(c, 4, -h + 96, 58, -h + 18, 13, WOOD[1], 7); QB.beam(c, -80, -h + 8, 80, -h + 3, 24, WOOD[1], 5); for (const x of [-60, 56]) A.bolt(c, x, -h + 6, 3); A.sign(c, -2, -58, 'cross', 56); A.matrix(c, 0, 14, 66, '#7d6a56', 4); }); ctx.restore(); }
      if (f >= 1) { heap(); } });
    if (f >= 1) at(q.x - 60, q.y - h + 20, () => holePic(q));
  }
  // the hole it came out of: a ring of broken floor
  const holePic = q => pic('hole' + q.n, [-150, -30, 150, 60], c => { for (const [x, l] of [[-120, 40], [-82, 24], [84, 30], [118, 44]]) A.stalactite(c, x, -10, l, 30, TINT(0), x + 200); QB.beam(c, -96, -14, -44, 40, 15, WOOD[2], 3); QB.beam(c, 98, -14, 60, 30, 13, WOOD[1], 4); }), moundPic = () => pic('mound', [-96, -84, 96, 26], c => { const R = B.rng(14); for (let i = 0; i < 26; i++) { const x = R(-66, 66), h = 46 * Math.cos(x / 66 * 1.4); QB.rock(c, x, 16 - R(0.1, 1) * h, R(24, 48), { mid: R.pick(['#5c7680', '#6d8890', '#86a2a2']) }, i); } });
  const burrow = k => pic('burrow' + k, [-160, -70, 160, 50], c => { const R = B.rng(4 + k), pal = TINT(k); Quill.fill(c, Quill.path(g => g.ellipse(0, 8, 104, 16, 0, 0, TAU)), mix(pal.dark, pal.mid, 0.25)); const L = []; for (let i = 0; i < 26; i++) { const u = R(-1, 1); L.push([u * 92, 8 + R(-9, 9) * (1 - Math.abs(u) * 0.5), R(20, 40), i + 30]); } for (let i = 0; i < 24; i++) { const a = i / 24 * TAU + R(-0.1, 0.1); L.push([Math.cos(a) * 116 + R(-8, 8), 14 + Math.sin(a) * 20, R(26, 50), i]); } L.sort((p, q) => p[1] - q[1]); for (const [x, y, s, i] of L) QB.rock(c, x, y + 4, s * (y > 14 ? 1 : 0.8), { mid: mix(pal.mid, pal.lit, R(0.1, 0.6)) }, i); });
  const ROCKPIC = { gem: () => pic('rockg', [-70, -84, 70, 26], c => { A.bunch(c, 0, 6, 52, G_.amber, 5, { n: 8, spread: 1.7, stone: '#7a5248' }); }), wood: () => pic('rockm', [-54, -72, 54, 22], c => { QB.crate(c, -16, 7, 38, {}); QB.crate(c, 20, 8, 30, {}); QB.crate(c, 0, -29, 26, {}); }), stone: () => pic('rockc', [-66, -76, 66, 26], c => { QB.rock(c, -8, 12, 60, { mid: '#8aa6a4', moss: '#5d8f80' }, 5); QB.rock(c, 26, 13, 34, { mid: '#75918f' }, 7); }) };
  const pod = () => pic('pod', [-56, -100, 56, 16], c => { for (let i = 0; i < 9; i++) QB.leaf(c, 0, 6, 34, -2.75 + i * 0.29, i & 1 ? '#6f9a5e' : '#567f52'); const S = [[0, 6, -8, -24, -22, -48], [0, 6, 8, -20, 20, -42], [0, 6, 2, -34, 0, -70]]; Quill.lines(c, S, 7, '#2c3a26', { smooth: true, a: 0.9, b: 0.5 }); Quill.lines(c, S, 4.2, '#8aa860', { smooth: true, a: 0.9, b: 0.5 }); QB.fern(c, -6, 8, 30, { leaf: '#6f9a5e' }, 4); QB.fern(c, 10, 8, 26, { leaf: '#7fa85e' }, 7); for (const [x, y] of [[-22, -46], [20, -40], [0, -68]]) { const P = DPEN.shape([[x - 9, y + 2], [x - 5, y + 9], [x + 5, y + 9], [x + 9, y + 2], [x + 3, y + 4], [x, y + 1], [x - 3, y + 4]]); Quill.form(c, P, '#6f9a5e', { w: 1.2, seed: x + 30 }); } }, 1.8);
  const portal = () => pic('lowc', [-130, -230, 130, 30], c => { A.trestle(c, 0, 8, 178, 206, 5, { wood: WOOD[1], t: 17 }); QB.beam(c, -104, -78, 104, -78, 24, '#a87a4a', 7); for (const x of [-89, 89]) A.bolt(c, x, -78, 3.4); QB.beam(c, 0, -90, 0, -190, 8, WOOD[2], 4); A.sign(c, 0, -124, 'down', 54); });
  const lean = x => Slope.slope(M().way, x, 60);
  const hopsign = () => pic('hopsign', [-44, -140, 44, 24], c => { QB.beam(c, 0, 14, -2, -84, 9, WOOD[2], 3); A.sign(c, -2, -102, 'up', 62); });
  function things(st) {
    const v = Lens.view(), T = st.clock;
    for (const q of st.it) {
      const X = q.kind === 'mound' && q.on ? q.mx : q.x; if (X < v.x - 560 || X > v.x + v.w + 560) continue; const area = Math.min(4, M().areaAt(q.x));
      if (q.kind === 'beam' || q.kind === 'low2') { if (!q.done) at(q.x, q.y, () => low(q, area), area ? lean(q.x) : 0); }
      else if (q.kind === 'low') at(q.x, q.y, portal);
      else if (q.kind === 'rock') { if (!q.done) at(q.x, q.y, ROCKPIC[q.look === 'gem' ? 'gem' : area ? 'stone' : 'wood'], lean(q.x)); }
      else if (q.kind === 'wall') { if (!q.done) wall(st, q, area); }
      else if (q.kind === 'pod') { if (!q.done) { const s = Math.sin(T * 2 + q.x) * 1.4; at(q.x, q.y, () => { pod(); for (const [x, y] of [[-22, -50], [20, -44], [0, -72]]) A.gem(x, y + s * 0.6, 9, T + x, G_.gold); }); Lumen.lamp(q.x, q.y - 50, 130, '#ffe2a0', 0.7); } }
      else if (q.kind === 'prop') prop(st, q);
      else if (q.kind === 'root') hoist(st, q, true);
      else if (q.kind === 'arch' && q.on) { for (const s of [-1, 1]) at(q.x + s * q.w / 2, M().way(q.x + s * q.w / 2), () => burrow(1)); }
      else if (q.kind === 'burst' && q.up) at(q.x + 90, M().way(q.x + 90), () => burrow(1));
      else if (q.kind === 'mound' && q.on && !q.done) at(q.mx, M().way(q.mx) + 6, () => { ctx.scale(1, 1 + Math.sin(T * 24) * 0.06); moundPic(); A.glow(0, -8, 56, '#ffb060', 0.35 + Math.sin(T * 20) * 0.1); });
      else if (q.kind === 'rail' && !q.done) at(q.x, q.y, () => pic('railc', [-80, -150, 80, 30], c => { A.bunch(c, 0, -4, 104, G_.rose, 9, { n: 7, spread: 1.2, stone: 0 }); for (const [x, s, i] of [[-26, 48, 2], [24, 52, 3], [0, 40, 4]]) QB.rock(c, x, 12, s, { mid: '#8b9478' }, i); }));
      else if (q.kind === 'hop' || q.kind === 'coil') at(q.x - 60, q.y, hopsign);
      else if (q.kind === 'cast' && !q.done && st.dark > 0.5) { const x = q.x + 1010, y = M().way(x); mark(x, y - 30, T); }
    }
    for (const g of st.gems) if (!g.got && g.x > v.x - 40 && g.x < v.x + v.w + 40) A.gem(g.x, g.y, 10.5, T + g.x * 0.01, A.GEMS[g.col]);
  }
  // a ring of four strokes: throw here
  function mark(x, y, T) { const c = raw(); c.save(); c.translate(x, y); c.rotate(T * 1.2); c.lineCap = 'round'; for (const [w, cl] of [[9, '#2a2018'], [5.2, '#eec46a']]) { c.strokeStyle = cl; c.lineWidth = w; for (let i = 0; i < 4; i++) { c.beginPath(); c.arc(0, 0, 36 + Math.sin(T * 5) * 4, i * TAU / 4 + 0.24, (i + 1) * TAU / 4 - 0.24); c.stroke(); } } c.restore(); A.glow(x, y, 60, '#ffd76a', 0.4); Lumen.lamp(x, y, 150, '#ffe2a0', 0.8); }

  /* ---------- the worm in its places ---------- */
  const line = pts => { const L = [0]; for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); const f = d => { if (d <= 0) return [pts[0][0], pts[0][1] - d]; let i = 1; while (i < L.length - 1 && L[i] < d) i++; const u = (d - L[i - 1]) / Math.max(0.01, L[i] - L[i - 1]); return [lerp(pts[i - 1][0], pts[i][0], u), lerp(pts[i - 1][1], pts[i][1], u)]; }; f.len = L[L.length - 1]; return f; };
  // segments along a line, the first one d0 from its start; each faces the way it goes (back: towards the start)
  const along = (f, d0, n, r) => { const out = []; for (let i = 0; i < n; i++) { const d = d0 + i * A.SEG * r; if (d > f.len - 4) break; if (d < 4) continue; const a = f(d - 10), b = f(d + 10), p = f(d); out.push([p[0], p[1], Math.atan2(a[1] - b[1], a[0] - b[0])]); } return out; };
  // in the last cave: from the head back to the tunnel it came in by, in one easy bend
  function lair(st) { const w = st.w, X = st.c.marks.arena - 330, Y = M().way(st.c.marks.arena + 300) - 130, c = Math.cos(w.ang), s = Math.sin(w.ang), k = 190, P = []; for (let i = 0; i <= 26; i++) { const u = i / 26, v = 1 - u, q = (a, b, d, e) => v * v * v * a + 3 * v * v * u * b + 3 * v * u * u * d + u * u * u * e; P.push([q(w.x, w.x - c * k, X + 230, X), q(w.y, w.y - s * k, Y + 20, Y)]); } P.push([X - 500, Y + 30]); return P; }
  // the way its head came, as a line to lay the body along
  function body(st, n = 13, r) { const w = st.w; if (w.tr.length < 6) return; const pts = st.fin && st.fin.ph !== 'in' && !st.fin.flung ? lair(st) : [[w.x, w.y], ...w.tr], R = r || w.r; A.wormBody(along(line(pts), 26 + 0.55 * A.SEG * R, n, R), R, st.clock, { view: Lens.view() }); }
  // before the land: what comes out of the floor
  function wormBehind(st) {
    const T = st.clock;
    for (const q of st.it) {
      if (q.kind === 'arch' && q.on && q.t < 6.5) { const r = 82, rx = q.w / 2, yb = M().way(q.x) + 60, pts = [[q.x + rx, yb + 420]]; for (let i = 0; i <= 20; i++) { const a = i / 20 * Math.PI; pts.push([q.x + Math.cos(a) * rx, yb - Math.sin(a) * (rx * 0.62 + 130)]); } pts.push([q.x - rx, yb + 420]); const f = line(pts), D = f.len - q.t * 520, out = along(f, D + 40, 48, r).filter(p => p[1] < yb + 330); if (out.length > 1) A.wormBody(out, r, T); if (D > 30) { const p = f(D), a = f(D - 10), b = f(D + 10); A.wormHead(p[0], p[1], r, T, { ang: Math.atan2(a[1] - b[1], a[0] - b[0]), open: 0.5 }); Lumen.lamp(p[0], p[1], 220, '#ffb070', 0.7); } }
      if (q.kind === 'burst' && q.on && !q.end) { if (q.t < 0.7 && !q.up) continue; const r = 112, rise = q.done ? 1 - K.smooth(clamp((q.t - 0.7) / 0.8, 0, 1)) : K.smooth(clamp((q.t - 0.7) / 0.35, 0, 1)), sw = Math.sin(q.t * 3.4), snap = q.done ? 0 : Math.max(0, sw - 0.6) * 120, up = q.done ? K.smooth(clamp(q.t / 0.25, 0, 1)) : 0, hx = q.x + 26 - snap + up * 10, hy = q.y - 150 - up * 80 + (1 - rise) * 420; ctx.save(); ctx.translate(hx, 0); ctx.scale(-1, 1); ctx.translate(-hx, 0); A.wormBody(along(line([[hx, hy], [hx - 60, hy + 20], [hx - 110, hy + 90], [hx - 120, hy + 220], [hx - 110, hy + 420]]), 30, 7, r), r, T); A.wormHead(hx, hy, r, T, { ang: 0.12 - up * 0.7 + sw * 0.08, open: q.done ? 0.2 : 0.55 + 0.45 * Math.max(0, sw), mood: q.done ? 'glad' : 'roar', look: [1, 0.5 - up * 1.4], spin: 1.6 }); ctx.restore(); Lumen.lamp(hx - 30, hy, 280, '#ffb070', 0.8); }
    }
    // across the chasm, its head down the far hole
    const b = st.it.find(q => q.kind === 'back'); if (b.on && !b.gone && Lens.see((b.x0 + b.x1) / 2, 900)) { const r = 92, D = K.smooth(clamp(b.t / 1.5, 0, 1)), out = [], xE = b.x1 + 120; for (let i = 0; i < 26; i++) { const x = lerp(b.x0 - 1500, xE, D) - i * A.SEG * r; if (x < b.x0 - 200) break; const top = x > b.x0 - 10 && x < b.x1 + 10 && M().backAt(st, x) !== null ? M().backAt(st, x) : M().way(b.x0 - 4) + 14 + (x > b.x1 ? (x - b.x1) * 0.9 : 0) + (x < b.x0 ? (b.x0 - x) * 0.7 : 0); out.push([x, top + r * 1.12, x > b.x1 ? 0.6 : x < b.x0 ? -0.5 : Math.cos(x * 0.017 - st.clock * 1.6) * 0.1]); } A.wormBody(out, r, T); for (let i = 1; i < out.length; i += 3) Lumen.lamp(out[i][0], out[i][1] - 30, 200, '#ffe0b0', 0.55); }
    // in the dark it feels its way along the roof: its head comes and goes, its body always leads back to where they came from
    if (st.sweep && !b.on && st.dark > 0.2) { const s = st.sweep, w = st.w, v = Lens.view(), pts = [[w.x, w.y]]; for (let x = w.x - 60; x > v.x - 260; x -= 50) pts.push([x, M().way(x) - 262 + Math.sin(x * 0.012 - T * 0.9) * 9]); ctx.save(); ctx.globalAlpha = st.dark; if (pts.length > 3) A.wormBody(along(line(pts), 80, 30, 100), 100, T); A.wormHead(w.x, w.y + Math.sin(T * 2) * 6, 100, T, { ang: 0.26, open: 0.22 + (s.seen > 1 ? 0.7 : 0), mood: s.seen > 1 ? 'roar' : 'hungry', look: [0.4, 1], feel: 1 }); ctx.restore(); }
  }
  // the light its feelers throw on the floor in the dark
  function pool(st) { const s = st.sweep, b = st.it.find(q => q.kind === 'back'); if (!s || b.on || st.dark < 0.3) return; const y = M().way(s.x), c = raw(), hot = s.seen > 0 ? '255,150,96' : '255,222,150'; c.save(); c.globalCompositeOperation = 'lighter'; for (const o of [-46, 46]) { const g = c.createLinearGradient(0, y - 230, 0, y); g.addColorStop(0, `rgba(${hot},0.26)`); g.addColorStop(1, `rgba(${hot},0.09)`); c.fillStyle = g; c.beginPath(); c.moveTo(st.w.x + 74 + o * 0.4, y - 216); c.lineTo(s.x + o - 62, y); c.lineTo(s.x + o + 62, y); c.closePath(); c.fill(); } c.fillStyle = `rgba(${hot},0.3)`; c.beginPath(); c.ellipse(s.x, y - 2, 106, 13, Slope.slope(M().way, s.x, 40), 0, TAU); c.fill(); c.restore(); Lumen.lamp(s.x, y - 40, 220, s.seen > 0 ? '#ffa070' : '#ffe2a8', 1.4); }
  function wormFront(st, only) {
    const w = st.w; if (['wall', 'gone', 'sneak'].includes(w.st) || (w.st === 'lunge') !== !!only) return; const h = st.h.reduce((a, b) => (Math.abs(b.x - w.x) < Math.abs(a.x - w.x) ? b : a)), look = [clamp((h.x - w.x) / 200, -1, 1), clamp((h.y - w.y) / 200, -1, 1)]; body(st, st.fin ? 9 : 13);
    A.wormHead(w.x, w.y, w.r, st.clock, { ang: w.ang, open: w.open, mood: w.mood, look, spin: w.mood === 'roar' ? 2 : 1, feel: 0.6 }); Lumen.lamp(w.x + 30, w.y, 360, '#ffb478', 0.8);
  }
  // a loop of it over the last gap, both ends in the floor of the wood; the cart flies through (back: the half behind the cart)
  function coil(st, back) {
    const q = st.cart.jump, r = 66, cx = q.x + 340, cy = q.y - 232, T = st.clock, F = M().woodY(cx) + 60, pts = []; pts.push([cx + 190, F + 220], [cx + 176, F], [cx + 128, F - 130]); for (let i = 0; i <= 22; i++) { const a = 1.12 - i / 22 * (Math.PI * 2 - 1.12 * 2 + 0.9); pts.push([cx + Math.cos(a) * 158, cy + Math.sin(a) * 204]); } pts.push([cx - 128, F - 130], [cx - 176, F], [cx - 190, F + 220]);
    const f = line(pts), step = A.SEG * r, out = along(f, (T * 150) % step, 60, r).map(p => [...p, p[0] > cx - 4]); A.wormBody(out.filter(p => p[3] !== !!back && p[1] < F + 120), r, T);
  }

  /* ---------- Pip, Bo, the cart ---------- */
  function hero(st, h) {
    if (h.st === 'gulp') return; const T = st.clock, air = !h.g && h.st !== 'cart', sw = h.sw < 0.26 ? h.sw / 0.26 : -1, f = h.face, duck = h.duck && (h.g || h.st === 'cart'), o = { s: HS, face: f, vx: h.st === 'cart' || h.st === 'held' ? 0 : h.vx, vy: h.vy, air, rot: h.st === 'cart' ? h.rot : h.st === 'run' && h.g && !duck ? Slope.slope(M().way, h.x, 12) * 0.35 : h.rot, stun: h.stun > 0.05, mood: h.mood || (st.w.st === 'chase' && h.x - st.w.x < 260 ? 'scared' : ''), pose: h.st === 'held' && st.fin && st.fin.t > 5.8 ? 'cheer' : '' };
    if (duck && h.st !== 'cart') { const fast = Math.abs(h.vx) > 140; o.sy = 0.72; o.sx = 1.16; if (fast) { o.rot = -0.42 * f + Slope.slope(M().way, h.x, 12); o.vx = 0; o.air = true; } else { o.pose = 'crouch'; o.gaze = [0, -0.4]; } }
    if (h.st === 'cart') { o.sy = h.duck ? 0.8 : 1; o.mood = o.mood || (st.cart.air ? 'wow' : 'happy'); if (st.cart.air && !h.duck) o.pose = 'cheer'; }
    if (h.sq > 0) { o.sy = (o.sy || 1) * (1 - h.sq * 0.18); o.sx = (o.sx || 1) * (1 + h.sq * 0.14); }
    if (h.id === 0 && o.pose !== 'cheer') { // the pickaxe, over the shoulder or coming down
      const rest = sw < 0, a = rest ? -0.62 + Math.sin(h.t * 9) * 0.03 : sw < 0.35 ? lerp(-0.7, -1.5, sw / 0.35) : lerp(-1.5, 1.2, K.smooth((sw - 0.35) / 0.65)); if (!rest) o.hands = [[f * 4, -14], [f * 11, -17]];
      const pick = () => { ctx.save(); ctx.translate(h.x, h.y); if (o.rot) ctx.rotate(o.rot); ctx.scale(HS * f, HS * (duck ? 0.8 : 1)); ctx.translate(rest ? -7 : 10, rest ? -8 : -17); if (rest) ctx.scale(0.8, 0.8); ctx.rotate(a); pic('pick', [-28, -50, 28, 22], c => A.pick(c, 0, -9, 50, 0), 3); if (sw > 0.35) { const c = raw(); c.save(); c.lineCap = 'round'; for (const [w, col, al] of [[4, '#2a2320', 0.5], [2.4, '#f6f0da', 0.95]]) { c.strokeStyle = col; c.lineWidth = w * (1 - sw * 0.6); c.globalAlpha = al * (1 - sw); for (const r of [27, 34]) { c.beginPath(); c.arc(0, 0, r, -2.5, -1.4 + (r > 30 ? 0.1 : -0.2)); c.stroke(); } } c.restore(); } ctx.restore(); };
      if (rest) pick(); Lens.hero(h.id, h.x, h.y, o); if (!rest) pick();
    } else { if (h.id === 1 && sw >= 0) { const u = Math.sin(sw * Math.PI); o.hands = [null, [f * (8 + u * 10), -20 - u * 12]]; } Lens.hero(h.id, h.x, h.y, o); if (h.id === 1 && st.ammo > 0 && h.st !== 'held' && !duck && sw < 0) A.gem(h.x + f * 17, h.y - 25, 6.5, T, G_.gold, {}); }
    if (h.stun > 0.1) for (let i = 0; i < 3; i++) { const q = T * 6 + i * 2.1; A.twinkle(h.x + Math.cos(q) * 21, h.y - 56 + Math.sin(q) * 5, 7, q, '#f6d98a'); }
    if (st.dark > 0.2) Lumen.lamp(h.x, h.y - 26, 130, h.id ? '#c9d8f0' : '#ffd0a8', 0.5 * st.dark);
  }
  const tub = () => pic('cartb', [-74, -92, 74, 12], c => A.cart(c, 0, 0, 104, { noWheels: true }), 1.6), cartWheel = () => pic('wheel', [-17, -17, 17, 17], c => A.cartWheel(c, 0, 0, 14, 0), 2.5), lampHook = () => pic('chook', [-30, -30, 30, 44], c => { QB.beam(c, -24, 8, 2, -14, 5, WOOD[2], 3); A.lantern(c, 0, -10, 22); }, 1.8);
  function cartAt(roll, hurt, t) { if (hurt > 0) ctx.rotate(Math.sin(t * 40) * 0.05 * hurt); tub(); for (const u of [-28, 28]) at(u, -14, cartWheel, roll / 14); at(62, -56, lampHook); }
  function cartDraw(st) {
    const c = st.cart, m = st.c.marks; if (!c) { at(m.cart, M().way(m.cart), () => cartAt(0, 0, 0)); Lumen.lamp(m.cart + 60, M().way(m.cart) - 44, 200, '#ffdca0', 0.7); return; }
    if (c.stop) { at(m.crash + 60, M().way(m.crash + 60) - 2, buffer); at(c.x + 4, M().way(m.crash) - 8, () => cartAt(0, 0, 0), 0.5); return; }
    at(c.x, c.y, () => { ctx.rotate(c.a); ctx.scale(1 + c.sq * 0.06, 1 - c.sq * 0.08); cartAt(c.x, c.hurt, c.t); }); Lumen.lamp(c.x + 62, c.y - 46, 260, '#ffdca0', 0.9);
  }

  /* ---------- the golem's door ---------- */
  const gate = () => pic('gate', [-230, -380, 230, 40], c => { const o = { pal: A.ROCK.deep }, P = { mid: '#a08474', lit: '#cdb39a', dark: '#2a1c1e', rim: '#ffe2b8' }; void o; for (const s of [-1, 1]) for (let i = 0; i < 4; i++) A.stone(c, [[s * 152 - 27, -i * 68 + 4], [s * 152 + 27, -i * 68 + 6], [s * 152 + 25, -i * 68 - 62], [s * 152 - 26, -i * 68 - 64]], 210 + i + s, { round: 0.08, pal: P }); A.stone(c, [[-196, -268], [196, -266], [188, -334], [-190, -336]], 221, { round: 0.06, pal: P }); for (const s of [-1, 1]) A.stone(c, [[s * 152 - 44, 14], [s * 152 + 44, 14], [s * 152 + 38, -14], [s * 152 - 38, -14]], 230 + s, { round: 0.08, pal: P }); });
  const bell = () => pic('bell', [-160, -270, 160, 34], c => { A.bunch(c, 0, 12, 176, G_.ice, 71, { n: 7, spread: 0.6, stone: '#a08474' }); A.crystal(c, 0, 14, 224, 0.02, G_.teal, 72, { w: 0.32 }); }), endwall = () => pic('wallend', [0, 0, 1100, 1000], c => A.wall(c, 1100, 1000, A.ROCK.hall, 77), 0.9);
  const sill = () => pic('sill', [-330, -190, 520, 60], c => { const R = B.rng(12); A.stone(c, [[-200, 30], [-236, -60], [-150, -130], [-10, -118], [120, -150], [330, -120], [400, 30]], 240, { moss: 0.7, round: 0.2 }); for (let i = 0; i < 12; i++) QB.rock(c, -260 + i * 52 + R(-14, 14), 22 - R(0, 18), R(44, 86), { mid: R.pick(['#8f8b76', '#7f7c6a', '#a08474']), moss: '#7c9a5c' }, i); });
  function door(st) {
    const m = st.c.marks, F = st.fin; if (!Lens.see(m.end, 900)) return; const Y = M().way(m.arena + 300), n = F ? F.n : 0, wake = F && F.ph === 'wake' ? clamp(F.t / 1.1, 0, 1) : 0, T = st.clock;
    at(m.end - 240, Y - 760, endwall); at(m.end + 40, Y - 250 + (F && F.ph === 'wake' && F.t < 2 ? Math.sin(T * 50) * 3 : 0), () => A.golemHead(0, 0, 2.05, T, { calm: 1, sleep: 1 - wake, blink: (1 - wake) * (1 - n * 0.03), open: wake ? wake * (F.t > 3.4 && F.t < 4.3 ? 0.7 : 0.12) : 0, look: F && F.t > 4.4 ? [-0.5, 0.7] : [-0.9, 0.3], mood: F && F.t > 4.6 ? 'kind' : wake ? 'cross' : 'kind' })); at(m.end + 40, Y, sill);
    if (wake > 0) Lumen.lamp(m.end - 60, Y - 280, 560, '#e6f8ea', 0.8 * wake); else if (F && F.hum > 0) Lumen.lamp(m.end - 40, Y - 280, 420, '#e6f8ea', F.hum * 0.5);
    // the echo crystal in its stone gate; one of the four signs on the lintel lights up with every ring
    const hum = F ? F.hum : 0, sh = hum > 0 ? Math.sin(T * 60) * hum * 3 : 0; at(m.bell, Y, gate); for (let i = 0; i < 4; i++) { const x = m.bell - 111 + i * 74, y = Y - 301, on = i < n; if (on) A.glow(x, y, 36, '#ffe2a0', 0.7); A.rune(ctx, x, y, 19, i, on ? '#fff2c4' : '#4a342e', 0.17); }
    at(m.bell + sh, Y, () => { bell(); if (hum > 0) { const c = raw(); for (let i = 0; i < 3; i++) { const u = (1.35 - hum) * 1.1 - i * 0.2; if (u > 0 && u < 1) { c.strokeStyle = `rgba(244,250,232,${0.8 * (1 - u)})`; c.lineWidth = 6 * (1 - u) + 1; c.beginPath(); c.ellipse(0, -110, 60 + u * 240, 70 + u * 200, 0, 0, TAU); c.stroke(); } } } }); Lumen.lamp(m.bell, Y - 110, 260 + hum * 140, '#eaf6ec', 0.6 + hum * 0.4);
  }
  const upper = () => pic('upper', [-10, -110, 460, 120], c => A.stone(c, [[18, -58], [150, -86], [420, -96], [440, 100], [160, 84], [18, 62]], 251, { moss: 0.3, round: 0.2, rune: [[220, -4, 30, 1]] }));
  function hands(st) {
    const F = st.fin; if (!F || F.ph !== 'wake') return; const w = st.w, m = st.c.marks, Y = M().way(m.arena + 300), T = st.clock, u = F.t;
    if (u > 0.9 && u < 5) { const k = K.smooth(clamp((u - 0.9) / 1.1, 0, 1)), sw = u > 3.6 ? K.smooth(clamp((u - 3.6) / 0.34, 0, 1)) : 0, out = u > 4.1 ? K.smooth(clamp((u - 4.1) / 0.8, 0, 1)) : 0, x0 = u > 3.6 ? F.fx : w.x, y0 = u > 3.6 ? F.fy : w.y, a = -0.16 - sw * 0.85 + out * 0.5; A.golemHand(x0 + 46 - sw * 190, lerp(Y + 520, y0 + 176, k) - sw * 30 + out * 640, 1.5, T, { ang: a, open: u < 2.05 ? 1 : sw > 0.5 ? 1 : 0.4, calm: 1 }); }
    if (st.party) { const k = F.palm || 0, y = lerp(Y + 330, Y - 26, k); at(m.end + 10, y, upper); A.heart(m.end + 14, y, 62, 1, T); A.golemHand(m.end - 420, y, 1.35, T, { ang: -1.5708, open: 1 }); }
  }

  /* ---------- the picture ---------- */
  const plug = () => pic('plug', [0, 0, 420, 420], c => { A.wall(c, 420, 420, A.ROCK.mine, 5); for (let i = 0; i < 4; i++) QB.beam(c, 210, 92 + i * 66, 424, 76 + i * 70, 23, WOOD[i % 3], i + 2); QB.beam(c, 336, 50, 330, 336, 20, WOOD[2], 8); for (let i = 0; i < 4; i++) A.bolt(c, 333, 84 + i * 68, 3.4); A.sign(c, 262, 178, 'cross', 74); });
  const rim = () => pic('plugrim', [-90, -330, 330, 60], c => { const R = B.rng(6); for (let i = 0; i < 16; i++) { const x = -70 + i * 24; QB.rock(c, x + R(-9, 9), 26 - R(0, 22), R(40, 76) * (1 - Math.abs(i - 6) / 22), { mid: R.pick(['#8a7462', '#75624f', '#9a8264']) }, i); } for (const [x, l, w] of [[-40, 90, 56], [10, 66, 44], [60, 96, 52], [112, 54, 38], [160, 78, 46], [214, 48, 36]]) A.stalactite(c, x, -300, l, w, A.ROCK.mine, x + 90); QB.beam(c, 150, 10, 236, -34, 19, WOOD[0], 3); QB.beam(c, 60, 16, 128, -46, 17, WOOD[2], 4); });
  const chunk = () => pic('chunk', [-34, -34, 34, 34], c => QB.rock(c, 0, 20, 50, { mid: '#8a7462' }, 5)), shard = k => pic('shard' + k, [-20, -26, 20, 26], c => A.crystal(c, 0, 20, 42, 0, [G_.teal, G_.ice, G_.gold, G_.rose][k], k + 5, { w: 0.5 }));
  function draw(st) {
    const T = st.clock, z = Lens.zz, dark = st.dark, k = Math.min(4, st.areaK || 0), v = Lens.view(); Lens.flow(0, 0);
    Lumen.look({ day: lerp([0.9, 0.95, 0.94, 0.92, 0.9][k], 0.5, dark), dayCol: dark > 0.3 ? '#b4c4dc' : ['#fff0dc', '#f0f6f2', '#f6faec', '#e6eef4', '#ffeadc'][k], rays: 0, bloom: 0.16, vignette: 0.28 + dark * 0.16, shadowTint: ['#2a1c18', '#101e24', '#10201e', '#0e1620', '#24141a'][k] });
    ctx.save(); caves(st); ctx.restore(); if (dark > 0) { const c = raw(); c.fillStyle = `rgba(8,14,26,${dark * (Lumen.on() ? 0.34 : 0.6)})`; c.fillRect(0, 0, W, H); }
    ctx.save(); Lens.apply(); curtains(st); giants(st); ctx.restore(); Lumen.mark();
    ctx.save(); Lens.apply(); door(st); caps(st); wormBehind(st); wormFront(st, true); if (st.cart && st.cart.jump) coil(st, true); for (const q of st.it) if (q.kind === 'root') hoist(st, q);
    M().lowLand().draw({ view: v }); rails(st);
    // the wall it comes through at the start, and what is left of it
    if (Lens.see(200, 420)) { const y = M().way(300), w = st.w; if (w.st !== 'wall') at(110, y, rim); else at(-60, y - 330, () => { plug(); const u = clamp(w.t / 1.5, 0, 1); if (u > 0) { const c = raw(); c.lineCap = 'round'; for (const [lw, col] of [[5 + u * 6, '#1e1614'], [1.5 + u * 3.4, '#ffcf8a']]) { c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); for (let i = 0; i < 7; i++) { const a = i / 7 * TAU + 0.3; c.moveTo(300, 200); c.lineTo(300 + Math.cos(a) * 60 * u + 8, 200 + Math.sin(a) * 60 * u); c.lineTo(300 + Math.cos(a + 0.2) * 130 * u, 200 + Math.sin(a + 0.2) * 130 * u); } c.stroke(); } Lumen.lamp(300, 200, 260 * u, '#ffc890', u); } }); }
    M().land().draw({ view: v });
    things(st); if (!st.cart || st.cart.stop) cartDraw(st);
    // light in the caves: a few of the big stones catch it
    for (let x = Math.floor((Lens.x - 700) / 360) * 360; x < Lens.x + 700; x += 360) { const h = hash(x, 39), y = M().way(x); Lumen.lamp(x + h % 200, y - 60 - h % 150, 260, k === 0 ? '#ffdca8' : k === 4 ? '#ffd0a0' : ['#dff2ea', '#f6e6c0', '#dcecf0'][h % 3], 0.42 * (1 - dark * 0.5)); }
    pool(st); wormFront(st); hands(st); const got = st.cart && !st.cart.stop && st.cart.t > 0.2; if (st.cart && !st.cart.stop && !got) cartDraw(st); for (const h of [st.h[1], st.h[0]]) hero(st, h); if (got) cartDraw(st); /* (over its rim first, then down into it) */ if (st.cart && st.cart.jump) coil(st);
    for (const f of st.fly) if (!f.done) { const c = raw(); c.lineCap = 'round'; for (let i = 5; i > 0; i--) { const u = clamp((f.t - i * 0.03) / f.d, 0, 1); c.fillStyle = `rgba(250,224,150,${0.5 - i * 0.07})`; c.beginPath(); c.arc(lerp(f.x0, f.to.x, u), lerp(f.y0, f.to.y, u) - Math.sin(u * Math.PI) * 90, 7 - i, 0, TAU); c.fill(); } A.gem(f.x, f.y, 11, T * 3, G_.gold); Lumen.lamp(f.x, f.y, 200, '#ffe2a0', 1); }
    { const t = M().target(st, st.h[1]); if (t && !st.fly.length && !(st.fin && st.fin.next > 1.3)) mark(t.x, t.y, T); }
    for (const r of st.rubble) at(r.x, r.y, () => { ctx.globalAlpha = clamp((2.6 - r.t) * 2, 0, 1); if (r.col === 9) chunk(); else shard(r.col); }, r.a, r.s / 24);
    A.fx.draw(st); ctx.restore(); if (!st.fin) A.front(SCN[k], Lens.x - W / 2, 0, Math.max(1, z));
  }
  // what the painters should have ready before it is wanted: whatever stands further along the way, the worm, the golem
  function pictures(st) {
    // the worm and the wall it breaks through come first, then the way in the order in which it is run, so that every cave is there in time
    A.wormBody([[0, 0, 0], [60, 0, 0], [120, 0, 0]], 118, 0); A.wormHead(0, 0, 118, 0, { open: 0.6 }); plug(); rim(); chunk(); for (let i = 0; i < 4; i++) shard(i);
    if (Quill.scouting) { Backdrop.get(SCN[1]); const cam = [Lens.zz, Lens.x, Lens.y], k = st.areaK; try { for (let x = 300; x < st.c.marks.end + 400; x += 700) { st.areaK = M().areaAt(x); Lens.cut(0.8, x, M().way(x) - 150); draw(st); } } finally { st.areaK = k; Lens.cut(...cam); } } // (the whole way at a walk: rails, trestles and what stands on them)
    A.smalls({ glows: ['#ffb060', '#ffd76a', '#f0d0a0', '#e6f0b0', '#ffe2a0'], stars: ['#fff2c4', '#f4f4e0'] }); moundPic(); for (const q of st.it) if (q.kind === 'prop') holePic(q);
    for (let i = 1; i < 5; i++) curtain(i); for (let i = 0; i < 3; i++) giant(i); buffer(); crane(); drum(); links(); span(); sling(); heap(); burrow(1); for (const k in ROCKPIC) ROCKPIC[k](); pod(); portal(); hopsign(); tub(); cartWheel(); lampHook(); gate(); bell(); endwall(); sill(); upper(); plug(); rim(); chunk(); for (let i = 0; i < 4; i++) shard(i);
    const c = st.c; for (const q of st.it) { const area = Math.min(4, M().areaAt(q.x)); if (q.kind === 'beam' || q.kind === 'low2') low(q, area); else if (q.kind === 'wall') { const keep = q.hp; wall(st, q, area); q.hp = keep; } else if (q.kind === 'prop') prop(st, q); }
    for (const p of c.pits) p.caps.forEach(q => A.springShroom('wp' + q.seed + '|' + q.h + '|' + q.pal.cap, q.h, q.pal, q.seed, 0, 1.2)); c.beds.forEach((q, i) => A.springShroom('wb' + i, q.h, q.pal, q.seed, 0, 1.2)); c.shrooms.forEach((q, i) => A.springShroom('wg' + i, q.h, q.pal, q.seed, 0, 1.15));
    A.golemHead(0, 0, 2.05, 0, { calm: 1, open: 0.5 }); for (const mood of ['kind', 'cross']) A.golemHead(0, 0, 2.05, 0, { calm: 1, mood, open: 0.2, blink: 1, sleep: 1 }); A.golemHand(0, 0, 1.35, 0, { ang: 0, calm: 1 });
  }

  /* ---------- words and buttons ---------- */
  const WHY = { still: ['down', 'Lie still!'], slide: ['down', 'Slide!'], jump: ['jump', 'Jump!'], strike: ['act', 'Break it!'], throw: ['act', 'Throw!'], cast: ['act', 'Throw it far!'], duck: ['down', 'Duck!'], jumpsoon: ['jump', 'Jump!'], slidesoon: ['down', 'Slide!'], hopsoon: ['jump', 'Hop!'], ring: ['act', 'Ring it!'], lure: ['act', 'Lure it!'] };
  function hud(st) {
    Lens.time(st.waiting); HUD.count(0, () => A.gem(0, 0, 8, G.clock, G_.teal, { glow: 0 }), st.nGem, st.gems.length); HUD.count(1, () => A.gem(0, 0, 8, G.clock + 1, G_.gold, { glow: 0 }), st.ammo, M().S.gemMax);
    if (G.introT <= 0 && !st.waiting && st.phase !== 'end') for (const id of [0, 1]) { const p = M().plan(st, id), w = p.why && WHY[p.why], h = st.h[id]; if (w && !(/^(jump|slide)/.test(p.why) && h.x > 5600 && st.stats.slips < 4 && h.x < st.c.marks.slide)) HUD.prompt(id, w[0], w[1]); else if (h.x < 900 && Math.abs(h.vx) < 40 && st.w.st !== 'wall') HUD.prompt(id, 'right', 'RUN!'); }
    if (st.waiting) HUD.say('Taking a break. Press any key to run on.', 0.4); if (st.msg) K.drawMsg(st, st.msg); K.prompter(st);
    for (const id of [0, 1]) if (st.hints[id]) { const h = st.hints[id]; HUD.prompt(id, [], h.text); }
  }
  K.wormArt = { land, below, draw, hud, pictures };
})();
