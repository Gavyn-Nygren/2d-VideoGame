/* Pip & Bo - World 30-1 The Time Thief, era 5 "Viking Voyage": its pictures, drawn by hand (December 2026).
   The rules are in tth-vikings.js; nothing here changes them. A clinker-built longship with Leif at the steering oar, a man at
   the drum and two more at the oars crosses five seas: a grey gale off Greenland, the ice at night under northern lights, a
   misty fjord where the sea serpent of the old maps lives, a last storm at sunset, and the golden morning of Vinland. The sea is
   World 18's (js/levels/world18/pirate-pen.js): one strip of painted waves for each sea, bent along the living surface. */
'use strict';

const TTHV = (() => {
  const { INK, puff } = TTX, sp = TimePen.sp, put = (...a) => TimePen.put(...a), TAU = Math.PI * 2, cl = clamp, Q = Quill, T = TimePen, S = SeaPen, K14 = DrawnKit, bare = fn => DPEN.bare(fn), M = (a, b, t) => hexOf(qMix(a, b, t)), rng = s => Brush.rng(s), P = f => Q.path(f), mod = (a, n) => ((a % n) + n) % n, none = s => s === Q.none;

  /* ---------- the five seas: 0 gale, 1 ice at night, 2 fjord, 3 Vinland, 4 the last storm ---------- */
  const SEAS = [
    { foam: '#e2e8df', lite: '#9db8b0', mid: '#5d858a', deep: '#335966', dark: '#1a3745', line: '#10242f' },
    { foam: '#d6e2e4', lite: '#8fb0bd', mid: '#4d7a92', deep: '#2a5270', dark: '#17304b', line: '#0c1a2b' },
    { foam: '#f0f1dc', lite: '#bcd2b2', mid: '#74a695', deep: '#3f7570', dark: '#234f54', line: '#16353a' },
    { foam: '#fdf1d8', lite: '#e6d6b4', mid: '#8fb6ae', deep: '#4b8792', dark: '#2a5a6a', line: '#24404a' },
    { foam: '#f3dcc0', lite: '#bd9c8c', mid: '#64707d', deep: '#3a4a5f', dark: '#1f2c40', line: '#121a28' },
  ];
  const FOG = [{ lite: '#d5dbd8', mid: '#aab6b8', dark: '#7d8d94', ink: '#4b5a62' }, { lite: '#b9cbd4', mid: '#8099aa', dark: '#546f85', ink: '#2c4258' }, { lite: '#eff0dc', mid: '#cbd8c4', dark: '#9db5a8', ink: '#62807a' }, { lite: '#e0b699', mid: '#a98479', dark: '#755e6c', ink: '#43384a' }];
  const K = SEAS.map(p => ({ deep: p.deep, mid: p.mid, lite: p.lite, foam: p.foam, line: p.line }));

  /* ---------- what stands on the horizon (it lies 231 px down) ---------- */
  const place = (name, i, q) => Backdrop.scene(name, {
    plain: [q.sky[0][1], q.sky[q.sky.length - 2][1]], sky(c, w, h) { K14.pure(() => QB.sky(c, w, h, q.sky, { sun: q.sun, moon: q.moon, stars: q.stars }))(); }, clouds: q.clouds, liveSky: q.liveSky,
    layers: [...q.land, { par: 0.03, w: 1.6, paint: K14.at(0, (c, w, h) => { S.far(c, w, 372, 232, SEAS[i], i + 3, q.glint && [q.glint[0] / 1.05, q.glint[1], q.glint[2]]); c.fillStyle = SEAS[i].deep; c.fillRect(0, 371, w, h - 371); }) }], live: q.live,
  });
  const squall = (c, w, R, p, n, col, a) => { for (let i = 0; i < n; i++) { const x = i * w / n + R(-60, 60), s = R(70, 150); p(x, s * 1.4, X => { for (let j = 0; j < 26; j++) { const y = R(70, 215), l = R(50, 110); c.save(); c.translate(X + R(-s, s) * 0.5 - (y - 140) * 0.32, y); c.rotate(1.87); c.globalAlpha = a * R(0.4, 1); c.drawImage(Q.stamp(col, 1 + j % 4), -l / 2, -l * 0.07, l, l * 0.14); c.restore(); } }); } };
  place('ttxStorm', 0, {
    sky: [[0, '#2a343f'], [0.14, '#42525d'], [0.27, '#74868a'], [0.37, '#a9b09d'], [0.43, '#d6d0a6'], [1, '#9ba69c']], clouds: { n: 9, y: [36, 150], w: [280, 540], pal: { lite: '#a3adad', mid: '#67757e', dark: '#333f4a' }, speed: 24, par: 0.02 },
    land: [{ par: 0.015, w: 1.6, tall: 40, paint: K14.at(0.3, (c, w, h, R, p) => { squall(c, w, R, p, 5, '#5c6c74', 0.3); QB.range(c, w, h, { base: 234, amp: 58, n: 8, col: '#5d6f77', lite: '#8b999a', dark: '#475861', haze: '#8b9a98', snow: '#cfd6d2', snowTo: 0.35, seed: 6, fill: false }); }) }],
    live(t, k) { if (k === 1) BackLife.birds(t, 4, 150, 26, 'rgba(238,240,232,0.75)', 1.1); },
  });
  const ice = { lite: '#e4efee', mid: '#9cc0cd', dark: '#55809b', ink: '#1f364d' };
  place('ttxNorth', 1, {
    sky: [[0, '#0f1828'], [0.18, '#1d3348'], [0.32, '#345a6c'], [0.43, '#8bada8'], [1, '#6a8f98']], moon: [262, 112, 20, '#e6ecdf'], stars: 170, glint: [262, '#dfeae0', 46], liveSky(t) { WINTER.aurora(t, 96, 118, { a: 0.62 }); },
    land: [
      { par: 0.012, w: 1.6, tall: 40, paint: K14.at(0.22, (c, w, h) => { QB.range(c, w, h, { base: 236, amp: 92, n: 8, col: '#4d6f86', lite: '#9dbcc6', dark: '#365570', haze: '#7d9fa8', snow: '#dce8e6', snowTo: 0.7, seed: 12, fill: false }); }) },
      { par: 0.03, w: 1.7, paint: K14.at(0.08, (c, w, h, R, p) => { for (let i = 0; i < 9; i++) { const x = i * w / 9 + R(10, 80), s = R(50, 150), hh = R(0.4, 0.62), v = i % 3, d = R() < 0.5 ? -1 : 1; p(x, s * 0.7, X => { c.save(); c.translate(X, 236); c.scale(s / 100 * d, s / 100 * hh); berg(c, v, Object.assign({}, ice, { mid: '#7fa3b7', dark: '#4b7089' })); c.restore(); }); } }) },
    ],
  });
  place('ttxFjord', 2, {
    sky: [[0, '#6f9a9c'], [0.17, '#a3bfae'], [0.32, '#dbe0bd'], [0.43, '#f5ebc4'], [1, '#c9d9bd']], sun: [628, 122, 27, '#fff3cf'], glint: [628, '#fff3cf', 60], clouds: { n: 5, y: [50, 130], w: [200, 400], pal: { lite: '#fbf6e2', mid: '#cfd9c8', dark: '#8fa8a2' }, speed: 7, par: 0.015 },
    land: [
      { par: 0.02, w: 1.6, tall: 60, paint: K14.at(0.42, (c, w, h) => { QB.range(c, w, h, { base: 236, amp: 196, n: 7, col: '#8aa79c', lite: '#cdd8bb', dark: '#66898a', haze: '#d3dcc0', seed: 21, fill: false }); }) },
      // two walls of the fjord, spruces in every cleft, water that falls from the high meadows
      { par: 0.055, w: 1.7, tall: 80, paint: K14.at(0.14, (c, w, h, R, p) => {
        const wall = [[0.09, 330, 168, 3], [0.42, 270, 128, 8], [0.72, 390, 186, 5]]; for (const [u, W2, H2, z] of wall) p(u * w, W2 * 0.7, X => S.stack(c, X, 242, W2, H2, { col: '#8b8c7a', leaf: '#7f9558', seed: z, haze: '#d3dcc0', wet: 0 })); const f = Brush.ridge(9, w, 226, 9, 3); QB.hill(c, w, h, f, { top: '#6f8a56', bot: '#4c6b50', rim: '#c9d08c', tex: 'grass', seed: 4 }); DVAL.strew(R, p, w, f, 50, 14, [0, 5], (X, y, i, Z) => QB.tree(c, X, y, Z(24, 50), { leaf: Z.pick(['#456a4c', '#557a50', '#3f6250']), trunk: '#54463a' }, i, 'pine')); }) },
    ],
    live(t, k, at) { if (k === 1) for (const [x, y0, l] of [[0.16, 104, 122], [0.8, 78, 150]]) { const a = at(x * 960 * 1.7, y0); if (!a.on) continue; QWater.fall(a.x, a.y, a.y + l, 9, t, FALL, {}); for (let i = 0; i < 3; i++) puff(a.x + (i - 1) * 11, a.y + l - 2 - Math.sin(t * 2 + i) * 2, 10, 0.75, 'white', i); } if (k === 2) BackLife.birds(t, 5, 122, 22, 'rgba(60,72,70,0.6)', 1); },
  });
  const FALL = { deep: '#7fa3a4', mid: '#b5cdc8', lite: '#dbe6dc', foam: '#fbf8ea', line: '#56787c' };
  place('ttxVinland', 3, {
    sky: [[0, '#5c93b4'], [0.17, '#9cc3c6'], [0.3, '#f0dcae'], [0.43, '#fbecc4'], [1, '#f0d9a6']], sun: [606, 118, 36, '#fff0c0'], glint: [606, '#fff3cf', 80], clouds: { n: 7, y: [60, 150], w: [150, 330], pal: { lite: '#fff8e4', mid: '#f0d3aa', dark: '#c09a8c' }, speed: 6, par: 0.015 },
    land: [
      { par: 0.015, w: 1.6, tall: 40, paint: K14.at(0.4, (c, w, h) => { QB.range(c, w, h, { base: 236, amp: 100, n: 7, col: '#8fa3a8', lite: '#e2d3b4', dark: '#74909c', haze: '#eddcb8', seed: 31, fill: false }); }) },
      { par: 0.045, w: 1.7, tall: 40, paint: K14.at(0.08, (c, w, h, R, p) => {
        const f = Brush.ridge(4, w, 196, 22, 3); DVAL.strew(R, p, w, f, 30, 30, [2, 6], (X, y, i, Z) => QB.tree(c, X, y, Z(50, 84), { leaf: Z.pick(['#b0532f', '#c98a3a', '#7f8a48', '#a8452f', '#d0a448', '#5f7a48']), trunk: '#5f4838' }, i, ['oak', 'birch', 'pine', 'oak'][i % 4])); QB.hill(c, w, h, f, { top: '#a3a55c', bot: '#7d8a4c', rim: '#f0dc92', tex: 'grass', seed: 7 });
        const b = Brush.ridge(12, w, 226, 5, 4), B = P(g => { g.moveTo(-4, h); for (let x = -4; x <= w + 4; x += 6) g.lineTo(x, b(x)); g.lineTo(w + 4, h); g.closePath(); }); Q.fill(c, B, '#ecd9a8'); c.save(); B.on(c); c.clip(); Q.dabs(c, [0, 220, w, 22], ['#fdf0cc', '#cfae78', '#f3e0b2'], 160, { size: [20, 70], a: 0.45, turn: 0.05, seed: 4 }); c.restore(); Q.line(c, Array.from({ length: Math.floor(w / 14) + 1 }, (_, i) => [i * 14, b(i * 14)]).flat(), 1.1, 'rgba(110,80,50,0.6)', { a: 0, b: 0 });
        for (let i = 0; i < 9; i++) { const x = R(0, w); p(x, 30, X => QB.rock(c, X, b(x) + 7, R(12, 26), { mid: '#a39a86', moss: '#8a9350' }, i)); } }) },
    ],
    live(t, k) { if (k === 1) BackLife.birds(t, 9, 118, 24, 'rgba(255,252,240,0.9)', 1.1); },
  });
  place('ttxSquall', 4, {
    sky: [[0, '#1f1c2a'], [0.14, '#40303f'], [0.26, '#814b45'], [0.36, '#cc7f4c'], [0.43, '#f2c67c'], [1, '#b98672']], sun: [668, 214, 24, '#ffdf9c'], glint: [668, '#ffd9a0', 70], clouds: { n: 9, y: [40, 158], w: [300, 560], pal: { lite: '#d38f6c', mid: '#735060', dark: '#322a3c' }, speed: 30, par: 0.02 },
    land: [{ par: 0.015, w: 1.6, tall: 40, paint: K14.at(0.12, (c, w, h, R, p) => { squall(c, w, R, p, 5, '#5a4452', 0.34); for (const [x, s] of [[300, 90], [1040, 130]]) p(x, s, X => S.stack(c, X, 240, s, s * 0.5, { col: '#5c4a52', leaf: null, seed: s, wet: 0 })); }) }],
    live(t, k) { if (k === 1) BackLife.birds(t, 3, 176, 26, 'rgba(40,28,36,0.7)', 1.1); },
  });

  /* ---------- which sea it is now ---------- */
  const NAMES = ['ttxStorm', 'ttxNorth', 'ttxFjord', 'ttxVinland', 'ttxSquall'];
  const LIGHT = [
    { day: 0.95, dayCol: '#e6ecea', sun: [560, 200], sunCol: '#e9e4c0', rays: 0.1, shadowTint: '#26323e', lightTint: '#f2f0dc', vignette: 0.3 }, { day: 0.87, dayCol: '#c4d5e2', sun: [262, 112], sunCol: '#dfe9e4', rays: 0.12, shadowTint: '#182640', lightTint: '#e2eef0', vignette: 0.34 },
    { day: 1, dayCol: '#f4f5e2', sun: [628, 122], sunCol: '#fff3cf', rays: 0.2, shadowTint: '#2c4440', lightTint: '#fbf5da', vignette: 0.26 }, { day: 1, dayCol: '#fff0d2', sun: [606, 118], sunCol: '#ffecb8', rays: 0.24, shadowTint: '#3c3a48', lightTint: '#fff0c8', vignette: 0.22 },
    { day: 0.88, dayCol: '#f2d2b6', sun: [668, 214], sunCol: '#ffcf8c', rays: 0.22, shadowTint: '#2c2238', lightTint: '#ffe0b0', vignette: 0.32 },
  ];
  // the sea that goes and the sea that comes, and how far the change has got (pictures only)
  function mood(ph) {
    const t = G.clock, want = ph.clearTo > 0 ? 3 : ph.k >= 3 || ph.fin ? 4 : ph.k; let m = ph._m; if (!m) m = ph._m = { a: want, b: want, f: 1, t };
    const dt = cl(t - m.t, 0, 4); m.t = t; if (m.f < 1) m.f = Math.min(1, m.f + dt / 2.4); else if (want !== m.b) { m.a = m.b; m.b = want; m.f = 0; } return m;
  }
  const main = ph => (ph._m ? (ph._m.f < 0.5 ? ph._m.a : ph._m.b) : 0);
  function backdrop(st) {
    const ph = st.ph; if (!ph.haz) return false; const m = mood(ph), f = ph.flash, L = LIGHT[m.a], N = LIGHT[m.b], e = m.f, mx = (a, b) => a + (b - a) * e, co = (a, b) => hexOf(qMix(a, b, e));
    TTX.back(m.f < 1 ? [[NAMES[m.a], 1], [NAMES[m.b], m.f]] : [[NAMES[m.b], 1]], ph.dist, 0);
    if (f > 0 && main(ph) !== 3) { ctx.fillStyle = 'rgba(232,236,240,' + f * 0.26 + ')'; ctx.fillRect(-20, 0, W + 40, 232); ctx.save(); ctx.globalAlpha = Math.min(1, f * 1.5); put(boltArt(ph.boltN % 3), ph.boltX, 62); ctx.restore(); }
    Lumen.look({ day: mx(L.day, N.day) + f * 0.12, deep: 0.12, dayCol: co(L.dayCol, N.dayCol), sun: [mx(L.sun[0], N.sun[0]), mx(L.sun[1], N.sun[1])], sunCol: co(L.sunCol, N.sunCol), rays: mx(L.rays, N.rays), mist: 0, haze: 0.03, bloom: 0.16, sat: 1.04, shadowTint: co(L.shadowTint, N.shadowTint), lightTint: co(L.lightTint, N.lightTint), vignette: mx(L.vignette, N.vignette) }); return true;
  }
  // lightning: an old engraver's, forked, with its white heart
  const boltArt = v => sp('vBolt' + v, 166, 186, 83, 6, c => {
    const R = rng(v * 7 + 3), run = (x, y, y1, w, d) => { const q = [x, y]; while (y < y1) { x += R(-13, 13) + d * 5; y += R(9, 20); q.push(x, y); if (w > 2.4 && R() < 0.3) run(x, y, Math.min(y1, y + R(30, 70)), w * 0.45, R() < 0.5 ? -1.6 : 1.6); } Q.line(c, q, w * 2.6, 'rgba(206,218,232,0.45)', { a: 0, b: 0.6, seed: v, wob: 0 }); Q.line(c, q, w, '#fbf9ee', { a: 0, b: 0.7, seed: v, wob: 0 }); }; run(R(-20, 20), 0, 172, 3.6, R(-0.6, 0.6));
  });

  /* ---------- the water ---------- */
  const TILE = 960, STRIP = 190;
  // one strip of waves; its first and last 2 px are there twice, so that it joins on to itself. fine: its pixels for one of the game's
  const fine = s => _spriteScale * s.k;
  const strip = i => sp('vSea' + i, TILE + 4, STRIP, 2, 12, c => {
    S.strip(c, TILE, STRIP - 12, SEAS[i], i * 3 + 2, { rows: [[12, 58, 4], [27, 74, 7], [47, 96, 9], [74, 124, 12], [108, 158, 15], [146, 196, 18]], foam: i === 2 ? 0.34 : 0.6, lace: i === 2 ? 0.7 : 1 });
    // (its own first column lies on a whole pixel, its end hardly ever does: that last, half covered column is painted full before the
    // beginning is laid over it, or a hair-thin line runs down the sea at every joint)
    const cv = c.canvas, k = c.getTransform().a, h = cv.height, x0 = Math.round(c.getTransform().e), x1 = x0 + TILE * k, e = Math.floor(x1), only = (x, w, fn) => { c.save(); c.beginPath(); c.rect(x, 0, w, h); c.clip(); fn(); c.restore(); };
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'copy'; if (e < x1) only(e, 1, () => c.drawImage(cv, e - 1, 0, 1, h, e, 0, 1, h));
    only(Math.ceil(x1), cv.width, () => c.drawImage(cv, x0, 0, cv.width - e, h, x1, 0, cv.width - e, h)); only(0, x0, () => c.drawImage(cv, x1 - x0 - 1, 0, x0 + 2, h, -1, 0, x0 + 2, h)); c.restore();
  }, 1.4);
  // the water along lane l from x0 to x1: strips laid in slices, each leaning the way the water does there. off(x): so much lower.
  // While one sea turns into the next, both are laid slice by slice (one after the other would show every overlap as a thin line)
  function water(ph, l, x0 = -14, x1 = W + 14, off) {
    const m = ph._m || { a: 0, b: 0, f: 1 }, a = ctx.globalAlpha, on = []; for (const [i, al] of m.f < 1 ? [[m.a, 1], [m.b, m.f]] : [[m.b, 1]]) { const s = strip(i); if (!none(s)) on.push([s, fine(s), al]); else if (!on.length) { const y = tthVikLaneY(l); ctx.fillStyle = SEAS[i].deep; ctx.fillRect(x0, y + 6, x1 - x0, H - y); } }
    if (!on.length) return; const d = mod(ph.dist + l * 331, TILE), at = x => tthVikSurf(ph, l, x) + (off ? off(x) : 0) - 6; let x = x0, ya = at(x);
    while (x < x1 - 0.1) { const u = mod(x + d, TILE), n = Math.max(0.5, Math.min(22, TILE - u, x1 - x)), yb = at(x + n), e = Math.min(n + 0.8, TILE + 1.8 - u); ctx.save(); ctx.transform(1, (yb - ya) / n, 0, 1, x, ya); for (const [s, k, al] of on) { ctx.globalAlpha = a * al; ctx.drawImage(s, s.px + u * k, 0, e * k, s.height, 0, -12, e, STRIP); } ctx.restore(); x += n; ya = yb; }
  }
  // low swell between the horizon and the first lane, on its own slow way
  function offing(ph) { const m = ph._m || { a: 0, b: 0, f: 1 }, a = ctx.globalAlpha; for (const [i, al] of m.f < 1 ? [[m.a, 1], [m.b, m.f]] : [[m.b, 1]]) { const s = strip(i); if (none(s)) continue; const k = fine(s); ctx.globalAlpha = a * al; for (const [y, z, v] of [[276, 0.42, 0.16], [300, 0.62, 0.34]]) { const w = TILE * z, x0 = -mod(ph.dist * v + y * 3, w), dy = y + Math.sin(ph.t * 0.9 + y) * 1.6 - 6; for (let x = x0; x < W + 14; x += w) ctx.drawImage(s, s.px, 0, TILE * k, s.height * 0.55, x - 14, dy - 12 * z, w + 0.7, STRIP * 0.55 * z); } } ctx.globalAlpha = a; }
  const foam = (x, y, r, i, m, a = 1, turn = 0) => QWater.foam(x, y, r, i, K[m], a, turn);
  // the claw of a breaking wave that runs to the left
  const claw = m => sp('vClaw' + m, 224, 132, 116, 106, c => {
    const p = SEAS[m], B = T.P([[-92, 20], [-70, 14, -62, -14, -66, -30], [-52, -20, -34, -18, -26, -26], [-44, -34, -46, -54, -30, -68], [0, -92, 34, -74, 48, -42], [60, -14, 80, 8, 100, 20]]), at = (u, v) => [-60 + 152 * u - 14 * v, 16 - 84 * Math.sin(Math.PI * Math.min(1, u * 0.9 + 0.16)) * v];
    Q.form(c, B, p.mid, { ang: 1.1, size: [6, 30], a: 0.4, w: 1.7, seed: m + 2, shade: 0.5, ink: p.line }); const c2 = Q.cut(c, B), L = [], F = []; for (let i = 0; i < 9; i++) { const v = 1 - i * 0.1, q = []; for (let j = 0; j <= 10; j++) { const u = j / 10; q.push(...at(u, v)); } (i % 3 === 1 ? F : L).push(q); } Q.lines(c2, L, 1.1, p.line, { smooth: true, a: 0.2, b: 0.4, wob: 0.4 }); Q.lines(c2, F, 3.4, p.foam, { smooth: true, a: 0.3, b: 0.4, wob: 0.6, seed: 4 }); Q.glue(c2);
    // fingers of foam reach out of the crest
    const C1 = T.soft(48, -44, 34, -74, 4, -92, -28, -80, -50, -56, -62, -50, -76, -54, -70, -44, -84, -38, -70, -34, -80, -22, -66, -26, -66, -12, -56, -24, -46, -10, -44, -26, -32, -22, -36, -36, -20, -44, 4, -62, 28, -60); Q.form(c, C1, p.foam, { size: [5, 16], a: 0.34, turn: 1, w: 1.6, seed: 5, shade: 0.24, ink: p.line }); const H1 = []; for (const [x, y] of [[-60, -44], [-50, -36], [-36, -44], [-20, -56], [0, -70], [20, -68]]) for (let k = 0; k < 2; k++) H1.push([x - 5, y + k * 6, x, y - 3 + k * 6, x + 6, y + k * 6 + 1]); Q.lines(c, H1, 0.9, p.line, { smooth: true, a: 0.2, b: 0.5, seed: 6 });
    const R = rng(m + 8); for (let i = 0; i < 22; i++) { const x = -88 + R(0, 50), y = -74 + R(0, 66), r = R(0.8, 2.3); Q.fill(c, T.oval(x, y, r), p.foam); Q.ink(c, T.oval(x, y, r), 0.6, p.line, { wob: 0 }); }
  }, 1.8);

  /* ---------- the serpent of the old maps ---------- */
  const SK = { hide: '#5f7a5c', dark: '#33473f', belly: '#d9c598', fin: '#a6573f' };
  // a length of its body along q, w thick; the fins stand on the side `d` (1 or -1), the pale belly lies on the other
  function body(c, q, w, d, seed) {
    const tb = T.tube(q, w, 0, 0), e = Q.dense(Q.curve(q), 5), n = e.length / 2, W1 = u => (typeof w === 'function' ? w(u) : w), at = (i, v) => { i = cl(Math.round(i), 0, n - 1); const a = Math.max(0, i - 1), b = Math.min(n - 1, i + 1), dx = e[b * 2] - e[a * 2], dy = e[b * 2 + 1] - e[a * 2 + 1], l = Math.hypot(dx, dy) || 1, k = W1(i / (n - 1)) * 0.5 * v * d; return [e[i * 2] + dy / l * k, e[i * 2 + 1] - dx / l * k, dx / l, dy / l]; };
    for (let i = 3; i < n - 2; i += 4) { const a = at(i - 1.9, 0.8), b = at(i + 1.9, 0.8), m = at(i, 0.8), h = W1(i / (n - 1)) * (0.62 + 0.14 * Q.n1(seed, i)), nx = m[3] * d, ny = -m[2] * d, tx = m[0] + nx * h - m[2] * h * 0.5, ty = m[1] + ny * h - m[3] * h * 0.5; Q.form(c, P(g => { g.moveTo(a[0], a[1]); g.quadraticCurveTo(m[0] + nx * h * 0.7 - m[2] * h * 0.6, m[1] + ny * h * 0.7 - m[3] * h * 0.6, tx, ty); g.quadraticCurveTo(m[0] + nx * h * 0.5, m[1] + ny * h * 0.5, b[0], b[1]); g.closePath(); }), SK.fin, { w: 1.1, size: [3, 9], seed: i, shade: 0.3 }); Q.lines(c, [[a[0] * 0.5 + m[0] * 0.5, a[1] * 0.5 + m[1] * 0.5, tx * 0.8 + m[0] * 0.2, ty * 0.8 + m[1] * 0.2], [m[0], m[1], tx * 0.6 + b[0] * 0.4, ty * 0.6 + b[1] * 0.4]], 0.7, 'rgba(58,24,20,0.6)', { b: 0.5 }); }
    Q.form(c, tb.P, SK.hide, { w: 1.9, size: [4, 14], a: 0.34, seed, turn: 2, shade: 0.42, ink: '#1c2622', mark: () => {
      const B = P(g => { for (let i = 0; i < n; i++) { const a = at(i, -0.34); i ? g.lineTo(a[0], a[1]) : g.moveTo(a[0], a[1]); } for (let i = n - 1; i >= 0; i--) { const a = at(i, -1.3); g.lineTo(a[0], a[1]); } g.closePath(); }); Q.fill(c, B, SK.belly); const L = [], A = [], H1 = []; for (let i = 1; i < n; i += 1.5) { const a = at(i, -0.36), b = at(i + 0.6, -1.1); L.push([a[0], a[1], b[0], b[1]]); }
      for (let i = 0; i < n; i += 1.3) for (const [k, v] of [[0, -0.14], [0.65, 0.12], [0, 0.38], [0.65, 0.62], [0, 0.86]]) { const a = at(i + k, v), r = W1(i / n) * 0.13, x = a[0], y = a[1]; A.push([x - a[3] * r, y + a[2] * r, x + a[2] * r * 1.1, y + a[3] * r * 1.1, x + a[3] * r, y - a[2] * r]); } for (let i = 1; i < n; i += 2) { const a = at(i, 0.5), b = at(i + 1.4, 0.55); H1.push([a[0], a[1], b[0], b[1]]); }
      Q.lines(c, A, 0.8, 'rgba(22,34,30,0.62)', { smooth: true, wob: 0.1 }); Q.lines(c, H1, 1.7, 'rgba(226,230,178,0.4)', { a: 0.3, b: 0.4 }); Q.lines(c, L, 0.9, 'rgba(92,66,42,0.62)', { wob: 0.2 }); Q.line(c, Array.from({ length: n }, (_, i) => at(i, -0.34).slice(0, 2)).flat(), 1, 'rgba(28,34,28,0.7)', { a: 0, b: 0 });
    } });
  }
  // the tall loop you pass under, in two halves: the far leg behind the ship, the near one before it. (0, 0) = the water under it
  const ARCH = [-22, 8, -31, -60, -36, -118, -28, -164, 0, -186, 31, -164, 40, -112, 34, -48, 23, 24], half = (c, a, b) => { c.save(); c.beginPath(); c.rect(a, -230, b - a, 280); c.clip(); body(c, ARCH, u => 20.5 + 2.5 * u, 1, 3); c.restore(); };
  const loopBack = () => sp('vLoopB', 74, 252, 70, 216, c => half(c, -70, 2), 2);
  const loopFront = () => sp('vLoopF', 80, 262, 2, 216, c => half(c, 0, 78), 2);
  const coilArt = () => sp('vCoil', 122, 108, 61, 90, c => body(c, [-29, 12, -30, -28, -20, -58, 0, -68, 20, -58, 30, -28, 29, 12], 21, 1, 7), 2);
  const headArt = () => sp('vSerp', 190, 190, 88, 158, c => {
    body(c, [-26, 24, -40, -20, -36, -62, -12, -92, 12, -100], u => 34 - 8 * u, 1, 9);
    for (const [x, y, r, l] of [[-4, -112, -0.7, 30], [8, -118, -0.35, 26], [-12, -100, -1.15, 26]]) { c.save(); c.translate(x, y); c.rotate(r); Q.form(c, T.P([[-7, 4], [-6, -l * 0.6, 1, -l], [8, -l * 0.5, 6, 4]]), SK.fin, { w: 1.2, seed: l, size: [3, 9] }); Q.lines(c, [[0, 2, 1, -l * 0.8], [3, 2, 3, -l * 0.6]], 0.7, 'rgba(58,24,20,0.6)', { b: 0.5 }); c.restore(); }
    Q.form(c, T.soft(8, -84, 26, -78, 50, -72, 62, -74, 66, -80, 50, -84, 26, -90), M(SK.belly, '#8a7a56', 0.2), { w: 1.6, seed: 4, size: [4, 12] }); Q.fill(c, T.soft(16, -90, 40, -84, 62, -82, 58, -88, 30, -94), '#4a2422'); const TE = P(g => { for (const x of [34, 42, 50, 57]) { g.moveTo(x - 2.4, -90); g.lineTo(x, -84.6); g.lineTo(x + 2.4, -90); } }); Q.fill(c, TE, '#f2ead0'); Q.ink(c, TE, 0.8, '#2a1f1a', { wob: 0 });
    Q.form(c, T.soft(-14, -96, -10, -112, 6, -122, 24, -122, 36, -114, 50, -110, 66, -106, 72, -98, 66, -90, 46, -89, 24, -91, 6, -86), SK.hide, { w: 2, seed: 6, size: [5, 16], ink: '#1c2622', mark: () => { const A = []; for (let y = -118; y < -92; y += 6) for (let x = -10 + ((y / 6) & 1) * 4; x < 32; x += 8) A.push([x - 3, y, x, y + 3, x + 3, y]); Q.lines(c, A, 0.8, 'rgba(22,34,30,0.55)', { smooth: true, wob: 0.1 }); Q.dabs(c, [10, -122, 60, 16], ['#c7cf98', '#8fa473'], 16, { size: [6, 18], a: 0.45, seed: 3 }); } });
    Q.form(c, T.soft(12, -122, 22, -129, 34, -122, 32, -115, 20, -114), SK.dark, { w: 1.2, shade: 0.2 }); Q.fill(c, T.oval(24, -112.5, 6.4, 5.6), '#e6c469'); Q.ink(c, T.oval(24, -112.5, 6.4, 5.6), 1.4, '#1c2622', { wob: 0 }); Q.fill(c, T.oval(25.6, -112, 2, 4), '#1a1614'); Q.fill(c, T.oval(23.2, -114.4, 1.3), '#fffbe8'); Q.line(c, [15, -118, 24, -120, 33, -115], 2, '#1c2622', { smooth: true }); Q.fill(c, T.oval(65, -101, 2, 1.4), '#1c2622');
    Q.lines(c, [[62, -88, 74, -80, 80, -66, 76, -56], [54, -86, 62, -74, 60, -60, 66, -52], [66, -104, 82, -112, 92, -106]], 1.6, '#3a2c24', { smooth: true, a: 0, b: 0.6, seed: 3 }); Q.lines(c, [[-22, -76, -14, -84, -4, -82], [-26, -66, -16, -74, -4, -72]], 1.2, '#1c2622', { smooth: true });
  }, 2);
  // where a body goes down into the sea
  const enter = (x, y, w, t, m) => { for (let i = 0; i < 4; i++) foam(x + (i - 1.5) * w * 0.42, y + 3 + Math.sin(t * 2.6 + i * 2) * 1.6 + (i & 1) * 2, w * 0.26 + (i & 1) * 2, i + 1, m, 0.95); };
  function serpentHead(ph, sx, y, seed) { const t = ph.t + seed, m = main(ph), bob = Math.sin(t * 1.7) * 5; ctx.save(); ctx.beginPath(); ctx.rect(sx - 110, y - 190, 230, 196); ctx.clip(); put(headArt(), sx, y + 6 + bob, Math.sin(t * 1.1) * 0.035, -0.94, 0.94); ctx.restore(); enter(sx + 26, y + 1, 24, t, m); }
  function coil(ph, h, sx, l) {
    const cx = sx + h.w / 2, y = tthVikSurf(ph, l, cx) + 6, down = h.broken ? Math.min(1, h.breakT * 3.2) : 0, m = main(ph), b = Math.sin(ph.t * 2.4 + h.seed + l) * 3; if (down < 1) { ctx.save(); ctx.beginPath(); ctx.rect(cx - 62, y - 100, 124, 102); ctx.clip(); put(coilArt(), cx, y + b + down * 92, 0, 1); ctx.restore(); } enter(cx - 29, y, 24, ph.t, m); enter(cx + 29, y, 24, ph.t + 1, m);
  }
  function loop(ph, h, sx, front) {
    const cx = sx + h.w / 2, y = tthVikSurf(ph, h.lane, cx), wig = h.wig > 0 ? Math.sin(h.wig * 18) * 0.05 * h.wig : 0, m = main(ph), dn = h.broken ? Math.min(1, h.breakT * 2.4) * 200 : 0; if (dn >= 200) return; ctx.save(); ctx.beginPath(); ctx.rect(cx - 90, y - 240, 180, front ? 255 : 232); ctx.clip(); put(front ? loopFront() : loopBack(), cx, y + 2 + dn, wig, 1, 1 + Math.sin(ph.t * 2 + h.seed) * 0.008); ctx.restore(); if (front) enter(cx + 23, y + 14, 27, ph.t, m); else enter(cx - 21, y - 9, 24, ph.t + 2, m);
  }

  /* ---------- ice, a rock with its cairn, a whale ---------- */
  // its faces: [corners, tone 0 dark .. 3 snow]; the light comes from the upper right
  const FACES = [
    [[-50, 3, -44, -22, -30, -34, -22, -66, -6, -98, 8, -88, 18, -58, 34, -46, 42, -24, 52, 3], [[-50, 3, -44, -22, -30, -34, -22, -66, -6, -98, -10, -60, -20, -30, -24, 3], 0], [[-6, -98, -10, -60, -20, -30, -24, 3, 4, 3, 0, -34, 6, -64], 1], [[-6, -98, 8, -88, 18, -58, 20, -30, 26, 3, 4, 3, 0, -34, 6, -64], 2], [[18, -58, 34, -46, 42, -24, 52, 3, 26, 3, 20, -30], 1], [[-20, -70, -6, -99, 9, -89, 14, -70, 7, -77, 1, -66, -5, -79, -12, -66], 3], [[17, -60, 34, -47, 41, -28, 30, -38, 21, -40], 3]],
    [[-52, 3, -48, -40, -40, -52, 0, -58, 30, -66, 44, -60, 50, -26, 54, 3], [[-52, 3, -48, -40, -30, -40, -32, 3], 0], [[-30, -40, 0, -44, 4, 3, -32, 3], 1], [[0, -44, 34, -50, 36, 3, 4, 3], 2], [[34, -50, 44, -60, 50, -26, 54, 3, 36, 3], 1], [[-49, -39, -40, -53, 0, -59, 30, -67, 45, -61, 35, -48, 24, -44, 16, -49, 0, -42, -14, -44, -24, -37, -32, -41], 3]],
    [[-52, 3, -42, -46, -30, -72, -18, -60, -8, -40, 6, -52, 20, -88, 32, -76, 40, -40, 54, 3], [[-52, 3, -42, -46, -30, -72, -28, -40, -32, 3], 0], [[-30, -72, -18, -60, -8, -40, -4, 3, -32, 3, -28, -40], 2], [[-8, -40, 6, -52, 20, -88, 18, -46, 12, 3, -4, 3], 0], [[20, -88, 32, -76, 34, -40, 36, 3, 12, 3, 18, -46], 2], [[32, -76, 40, -40, 54, 3, 36, 3, 34, -40], 1], [[-41, -48, -30, -73, -17, -61, -20, -52, -26, -58, -31, -46], 3], [[7, -54, 20, -89, 33, -77, 32, -62, 25, -70, 19, -58, 12, -56], 3]],
  ];
  function berg(c, v, q) {
    const F = FACES[v], A = T.poly(...F[0]), tone = [q.dark, q.mid, M(q.mid, q.lite, 0.6), M(q.lite, '#ffffff', 0.35)], k = Q.cut(c, A); k.fillStyle = q.mid; k.fillRect(-60, -110, 130, 130);
    F.slice(1).forEach(([f, t], i) => { const B = T.poly(...f); if (t < 3) { Q.fill(k, B, tone[t]); k.save(); B.on(k); k.clip(); Q.dabs(k, [-54, -100, 110, 104], [M(tone[t], q.lite, 0.4), M(tone[t], q.dark, 0.4), tone[t]], 60, { size: [8, 26], ang: 1.5, turn: 0.22, a: 0.32, seed: i + v * 7 }); k.restore(); } });
    const g = k.createLinearGradient(0, -34, 0, 4); g.addColorStop(0, rgbaOf(q.dark, 0)); g.addColorStop(1, rgbaOf(M(q.dark, '#5fb0b4', 0.4), 0.55)); k.fillStyle = g; k.fillRect(-60, -34, 130, 40); Q.hatch(k, [-54, -100, 110, 104], { ang: 2.0, gap: 3, len: 11, w: 0.8, col: q.ink, a: 0.42, dens: (X, Y) => (X < -20 + Q.n1(v, Y * 0.05) * 6 || (v === 2 && X > -8 && X < 14) ? 0.6 : 0.06), seed: v + 3 });
    const L = []; F.slice(1).forEach(([f, t]) => { if (t < 3) for (let i = 0; i < f.length - 2; i += 2) L.push([f[i], f[i + 1], f[i + 2], f[i + 3]]); }); Q.lines(k, L, 1, rgbaOf(q.ink, 0.5), { wob: 0.5, a: 0.1, b: 0.2, seed: v }); const R = rng(v + 9), C1 = [], W1 = []; for (let i = 0; i < 16; i++) { const x = R(-44, 46), y = R(-60, -6); (i & 1 ? C1 : W1).push([x, y, x + R(-3, 3), y + R(4, 9), x + R(-4, 4), y + R(10, 18)]); } Q.lines(k, C1, 0.9, rgbaOf(q.ink, 0.5), { a: 0.1, b: 0.6 }); Q.lines(k, W1, 1.5, 'rgba(250,253,248,0.7)', { a: 0.3, b: 0.5 });
    F.slice(1).forEach(([f, t], i) => { if (t === 3) { const B = T.poly(...f); Q.fill(k, B, tone[3]); Q.dabs(k, B.box(), ['#ffffff', M(q.lite, q.mid, 0.5)], 16, { size: [6, 16], a: 0.3, seed: i }); Q.ink(k, B, 0.8, rgbaOf(q.ink, 0.55), { seed: i, wob: 0.5 }); } }); Q.glue(k); Q.ink(c, A, 1.8, q.ink, { seed: v + 2, wob: 0.6 });
  }
  // about 100 wide and 100 high; what is under water shines up pale green
  const bergArt = v => sp('vBerg' + v, 144, 146, 72, 112, c => {
    { const g = c.createLinearGradient(0, 0, 0, 30); g.addColorStop(0, 'rgba(176,220,216,0.75)'); g.addColorStop(1, 'rgba(120,186,196,0)'); c.fillStyle = g; T.soft(-56, 0, -44, 16, -14, 29, 24, 27, 48, 14, 57, 0).on(c); c.fill(); }
    berg(c, v, ice); const D = T.soft(-54, 2, -38, -3, -10, 1, 14, -3, 40, 0, 55, 3, 30, 7, -30, 7); Q.fill(c, D, '#eaf3ee'); Q.line(c, [-54, 3, -36, -1, -10, 2, 14, -1, 40, 2, 55, 4], 1, 'rgba(34,58,82,0.6)', { smooth: true });
    if (v === 1) { c.save(); c.translate(-10, -49); c.scale(0.9, 0.9); Q.form(c, T.P([[-21, 1], [-26, -3, -27, -8], [-20, -5, -14, -7], [-4, -14, 8, -15], [9, -24, 16, -23], [24, -22, 22, -14], [20, -4, 12, 1]]), '#7d7f86', { w: 1.3, seed: 2, size: [4, 12], mark: () => Q.dabs(c, [-20, -16, 40, 16], ['#4d5058', '#a9aaa6'], 14, { size: [2, 5], turn: 2, a: 0.6 }) }); Q.fill(c, T.oval(17.5, -18, 1.4), '#16161a'); Q.fill(c, T.oval(22, -16.6, 1.2), '#16161a'); Q.lines(c, [[19, -14.6, 25, -13], [19, -14, 24, -11.4]], 0.6, '#3a3a40', {}); Q.form(c, T.soft(4, -3, 10, -4, 9, 3, 2, 3), '#6b6d75', { w: 0.9, shade: 0 }); c.restore(); }
  }, 2);
  function iceberg(ph, h, sx) {
    const cx = sx + h.w / 2, y = tthVikSurf(ph, h.lane, cx) + 5, kx = h.w / 100, ky = (h.hh + 14) / 100, m = main(ph); let a = 1, dy = 0, r = Math.sin(ph.t * 1.2 + h.seed) * 0.025; if (h.broken) { const u = h.breakT / 0.6; if (u >= 1) return; a = 1 - u * u; dy = u * 40; r += u * 0.5; } ctx.save(); ctx.globalAlpha *= a; put(bergArt(h.seed % 3), cx, y + dy, r, kx * 0.94, ky); ctx.restore(); if (a > 0.6) for (let i = 0; i < 4; i++) foam(cx + (i - 1.5) * h.w * 0.3, y + 5 + Math.sin(ph.t * 2.2 + i * 2) * 1.5, 7 + (i & 1) * 3, i + h.seed, m, 0.95);
  }
  // a seamark of the first sailors: a skerry with a cairn on it, and who lives there
  const skerry = () => sp('vSkerry', 200, 150, 100, 120, c => {
    Q.form(c, DPEN.shape([[-84, 8, 1], [-70, -10], [-46, -22], [-26, -20], [-8, -30], [20, -28], [44, -14], [68, -8], [86, 8, 1]]), '#7c7a72', { w: 1.9, seed: 4, size: [6, 26], turn: 1, mark: (b, ink) => { Q.lines(c, [[-60, -12, -54, 0, -58, 8], [-24, -18, -18, -4, -26, 8], [14, -26, 20, -8, 12, 8], [44, -12, 46, 0, 40, 8]], 1.2, rgbaOf(ink, 0.6), { b: 0.5 }); Q.dabs(c, [-84, -2, 170, 12], ['#3f4a3c', '#5b6a48', '#2f3a34'], 40, { size: [6, 16], a: 0.7, seed: 6 }); } });
    let y = -27; for (const [w, h, x] of [[38, 12, 6], [33, 11, 4], [28, 11, 8], [23, 10, 5], [17, 9, 7], [11, 9, 6]]) { T.rock(c, DPEN.shape([[x - w / 2, y], [x - w * 0.46, y - h * 0.8], [x - w * 0.1, y - h], [x + w * 0.42, y - h * 0.86], [x + w / 2, y - h * 0.1], [x, y + 1]]), ['#928c80', '#a39a88', '#857f78'][h % 3], { seed: w, w: 1.2, cracks: 1 }); y -= h - 0.6; }
    // puffins: black above, white below, a grey-white cheek and a tall striped beak
    const bird = (x, Y, d) => {
      c.save(); c.translate(x, Y); c.scale(d, 1); Q.lines(c, [[-1.6, 0, -1.8, 2.6, 0.6, 2.8], [2, 0, 2, 2.6, 4.4, 2.8]], 1.3, '#d8693a', { a: 0, b: 0 });
      Q.form(c, T.soft(-9.5, -1, -7, -7, -5, -13, -3.4, -18, 1, -20.4, 5, -18, 5.6, -13, 6, -6, 3.4, 0.6, -3, 0.8), '#29262e', { w: 1, shade: 0.2, size: [2, 5] }); Q.fill(c, T.soft(-1, 0.2, -2, -6, 1, -11.6, 5, -12, 5.8, -6, 3.4, 0.4), '#f1ecdc');
      Q.fill(c, T.soft(-2, -15.6, 0.6, -18.6, 5, -17.6, 5.2, -13.4, 1.6, -12.4), '#e2dfd6'); Q.form(c, T.poly(4.4, -19, 8.6, -17.4, 11.4, -13.6, 5, -12.4), '#d8602f', { w: 0.8, shade: 0 }); Q.fill(c, T.poly(4.6, -18.2, 6.4, -17.6, 6.8, -13.2, 5, -13), '#5d6a7a'); Q.line(c, [6.8, -17.4, 7.2, -13.2], 0.8, '#ecc664', { a: 0, b: 0 }); Q.fill(c, T.oval(2.6, -16, 0.9), '#16141a'); c.restore();
    };
    bird(-42, -21, 1); bird(-58, -17, -1); bird(50, -13, -1);
  }, 1.8);
  const flukes = () => sp('vWhale', 130, 100, 65, 84, c => { Q.form(c, T.P([[-13, 14], [-8, -10, -4, -34], [-14, -48, -34, -56], [-50, -62, -58, -74], [-36, -74, -16, -66], [-6, -62, 0, -54], [6, -62, 16, -66], [36, -74, 58, -74], [50, -62, 34, -56], [14, -48, 5, -34], [9, -10, 14, 14]]), '#3d4852', { w: 1.8, seed: 5, size: [5, 20], mark: () => { Q.dabs(c, [-56, -74, 112, 30], ['#a9b3b2', '#cfd4cc'], 16, { size: [3, 12], turn: 2, a: 0.5, seed: 8 }); Q.lines(c, [[-2, -52, -20, -60, -44, -68], [2, -52, 20, -60, 44, -68], [0, -48, 0, -20]], 0.9, 'rgba(12,18,24,0.6)', { smooth: true, b: 0.5 }); } }); }, 1.6);
  function whale(ph) { if (ph.state !== 'gust') return; const u = cl(ph.stT / TTHVIK.gustT, 0, 1), x = 640 - u * 60, y = 292, m = main(ph), up = Math.sin(u * Math.PI); ctx.save(); ctx.beginPath(); ctx.rect(x - 80, y - 110, 160, 110); ctx.clip(); put(flukes(), x, y + 84 - up * 88, -0.12 + u * 0.24, 0.8); ctx.restore(); for (let i = 0; i < 6; i++) foam(x + (i - 2.5) * 12, y - Math.abs(Math.sin(ph.t * 3 + i)) * 5 * up, 5 + 5 * up, i, m, 0.95); }

  /* ---------- the longship. (0, 0) = the stern on the waterline, 250 long, the bow to the right ---------- */
  const sheer = x => -11 - 50 * Math.pow(Math.abs(x - 125) / 146, 3), keel = x => 18 - 44 * Math.pow(Math.abs(x - 125) / 150, 4), OAK = '#8c6240', TAR = '#6b4730', GOLD = '#c99a48';
  const along = (f, x0, x1, n = 18) => { const q = []; for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n; q.push(x, f(x)); } return q; };
  // the far side from within, the thwarts and the deck
  const inside = () => sp('vInside', 316, 84, 32, 72, c => {
    const far = x => sheer(x) - 15 + 6 * Math.pow(Math.abs(x - 125) / 146, 3), floor = x => -25 - 22 * Math.pow(Math.abs(x - 125) / 146, 4), A = P(g => { const a = along(far, -12, 262), b = along(x => sheer(x) + 9, 262, -12); g.moveTo(a[0], a[1]); for (let i = 2; i < a.length; i += 2) g.lineTo(a[i], a[i + 1]); for (let i = 0; i < b.length; i += 2) g.lineTo(b[i], b[i + 1]); g.closePath(); });
    const k = Q.cut(c, A); k.fillStyle = '#4c3324'; k.fillRect(-30, -90, 320, 110); S.strakes(k, far, floor, -14, 264, 3, '#5f4230', 9, 1); { const D = P(g => { const a = along(floor, 0, 250); g.moveTo(a[0], a[1]); for (let i = 2; i < a.length; i += 2) g.lineTo(a[i], a[i + 1]); g.lineTo(270, 20); g.lineTo(-20, 20); g.closePath(); }); Q.fill(k, D, '#a27a50'); Q.dabs(k, [0, -28, 250, 24], ['#c39a68', '#7d5a3a', '#b08657'], 60, { size: [20, 70], a: 0.4, turn: 0.04, seed: 3 }); const L = [], N = []; for (let j = 0; j < 4; j++) L.push([4 + j * 2, floor(8) + 4 + j * 4.4, 125, -25 + 4 + j * 4.2, 246 - j * 2, floor(242) + 4 + j * 4.4]); for (let x = 20; x < 236; x += 31) N.push([x, -22, x + 1, -17.6], [x + 15, -17, x + 15.4, -13]); Q.lines(k, L, 0.9, 'rgba(52,32,22,0.7)', { smooth: true, wob: 0.3 }); Q.lines(k, N, 0.9, 'rgba(52,32,22,0.7)', {}); const g = k.createLinearGradient(0, -30, 0, -8); g.addColorStop(0, 'rgba(40,24,24,0.5)'); g.addColorStop(0.5, 'rgba(40,24,24,0)'); k.fillStyle = g; k.fillRect(0, -30, 250, 24); }
    for (let x = 16; x < 250; x += 26) Q.form(k, T.poly(x - 2, far(x), x + 2.4, far(x), x + 2.8, floor(x) + 4, x - 2.4, floor(x) + 4), '#6d4a32', { w: 0.9, ang: 1.57, shade: 0.3 }); Q.glue(k);
    for (const x of [50, 148, 200]) { Q.fill(c, T.poly(x - 1, -24, x + 25, -24, x + 23, -20, x + 1, -20), 'rgba(40,24,20,0.45)'); T.board(c, x - 1, -32, 26, 6, '#b08a5c', x, { w: 1.1 }); } const F = T.tube(along(far, -14, 264), 4.6, 0, 0); T.wood(c, F.P, '#93693f', { w: 1.2, seed: 4 });
  }, 2);
  // the four kinds of painted shield, a lime board with an iron boss
  const shieldPic = v => sp('vShield' + v, 34, 34, 17, 17, c => shield(c, 0, 0, 13, v));
  function shield(c, x, y, r, v) {
    const [a, b] = [['#9c3b30', '#e3d3a8'], ['#d0a44c', '#6d3528'], ['#3f6b7c', '#e3d3a8'], ['#5c7048', '#d8b45c']][v], D = T.oval(x, y, r); Q.form(c, D, a, { w: 1.3, seed: v + 3, ang: 1.57, size: [2, 8], mark: () => {
      if (v === 0) Q.fill(c, P(g => { g.rect(x - r, y - r * 0.2, r * 2, r * 0.4); g.rect(x - r * 0.2, y - r, r * 0.4, r * 2); }), b); else if (v === 1) Q.fill(c, P(g => { for (let i = 0; i < 4; i++) { const u = i * 1.5708 + 0.4; g.moveTo(x, y); g.lineTo(x + Math.cos(u) * r * 1.2, y + Math.sin(u) * r * 1.2); g.lineTo(x + Math.cos(u + 0.78) * r * 1.2, y + Math.sin(u + 0.78) * r * 1.2); g.closePath(); } }), b); else if (v === 2) { Q.fill(c, T.oval(x, y, r * 0.72), b); Q.fill(c, T.oval(x, y, r * 0.5), a); } else Q.fill(c, P(g => g.rect(x, y - r, r, r * 2)), b);
      const L = []; for (let i = -2; i < 3; i++) L.push([x + i * r * 0.4, y - r, x + i * r * 0.4 + 0.4, y + r]); Q.lines(c, L, 0.6, 'rgba(40,24,18,0.45)', { wob: 0.2 }); Q.dabs(c, [x - r, y - r, r * 2, r * 2], ['#f0e4c4', '#33221c'], 7, { size: [2, 7], a: 0.28, turn: 2, seed: v + 9 });
    } }); Q.ink(c, T.oval(x, y, r * 0.88), 0.8, 'rgba(40,24,18,0.6)', { wob: 0.1 }); T.metal(c, T.oval(x, y, r * 0.3), T.iron, { w: 1, seed: 2 }); for (let i = 0; i < 6; i++) { const u = i * 1.047 + 0.3; T.rivet(c, x + Math.cos(u) * r * 0.93, y + Math.sin(u) * r * 0.93, 0.8, T.iron); }
  }
  const hull = () => sp('vHull', 412, 208, 70, 168, c => {
    // the stern post curls in on itself; the stem rises into the dragon
    const post = (q, w, sd) => { const t = T.tube(q, w, 1, 0); Q.form(c, t.P, OAK, { w: 1.8, seed: sd, size: [3, 14], shade: 0.45, mark: (b, ink) => { const L = t.L || q, a = []; for (let i = 0; i < L.length; i += 2) a.push(L[i], L[i + 1]); Q.line(c, a, 1.3, rgbaOf(ink, 0.5), { smooth: true, a: 0, b: 0 }); Q.line(c, a.map((v, i) => v - (i & 1 ? 1 : 1.4)), 0.9, 'rgba(255,226,170,0.5)', { smooth: true, a: 0, b: 0 }); } }); };
    post([26, 12, -2, -4, -18, -36, -24, -72, -14, -104, 8, -112, 20, -98, 14, -82, 0, -82, -3, -94, 5, -99], u => 15 - 9.5 * u, 3);
    const H1 = P(g => { const a = along(sheer, -17, 265, 26), b = along(keel, 265, -17, 26); g.moveTo(a[0], a[1]); for (let i = 2; i < a.length; i += 2) g.lineTo(a[i], a[i + 1]); for (let i = 0; i < b.length; i += 2) g.lineTo(b[i], b[i + 1]); g.closePath(); });
    const k = Q.cut(c, H1); S.strakes(k, sheer, keel, -20, 268, 6, OAK, 5, 1.2); const g = k.createLinearGradient(0, -50, 0, 18); g.addColorStop(0, 'rgba(255,228,176,0.12)'); g.addColorStop(0.6, 'rgba(40,26,28,0)'); g.addColorStop(1, 'rgba(34,22,30,0.62)'); k.fillStyle = g; k.fillRect(-30, -70, 310, 100); Q.hatch(k, [-20, -10, 290, 30], { ang: 2.2, gap: 3.4, len: 9, w: 0.7, col: '#2a1c1a', a: 0.4, dens: (X, Y) => cl((Y + 4) / 20, 0, 0.7), seed: 4 }); { const N = []; for (let j = 1; j < 6; j++) for (let x = -10; x < 262; x += 11) { const y = sheer(x) + (keel(x) - sheer(x)) * j / 6; N.push([x, y - 1.6, x + 0.8, y - 1.4]); } Q.lines(k, N, 1.5, '#33251f', { wob: 0 }); } Q.glue(k); Q.ink(c, H1, 1.9, INK, { seed: 3, wob: 0.3 });
    // the rail with a band of carving
    const G1 = T.tube(along(sheer, -17, 265, 22), 5.6, 0, 0); T.wood(c, G1.P, '#a97b4b', { w: 1.3, seed: 6 }); const A = [], B = []; for (let x = -12; x <= 260; x += 3) { A.push(x, sheer(x) + 8 + Math.sin(x * 0.36) * 2); B.push(x, sheer(x) + 8 - Math.sin(x * 0.36) * 2); } Q.lines(c, [A, B], 1.2, GOLD, { smooth: true, a: 0, b: 0, wob: 0 });
    { let n = 0; for (let x = 26; x < 236; x += 26) shield(c, x, sheer(x) + 7, 12.6, n++ % 4); }
    // the dragon: a mane of carved flames down its neck, gilded eye and lip
    for (let i = 0; i < 7; i++) { const u = i / 6, x = 252 + 2 * Math.sin(u * 3) - 2 * u, y = -46 - u * 74; c.save(); c.translate(x + (u > 0.7 ? (u - 0.7) * 30 : 0), y); c.rotate(-1.1 + u * 0.7); Q.form(c, T.P([[-7, 5], [-10, -9, -3, -20], [1, -23, 6, -21], [1, -14, 8, 5]]), i % 2 ? '#a1482f' : '#b8783e', { w: 1.2, seed: i + 2, size: [3, 9] }); c.restore(); }
    post([234, 14, 254, 0, 266, -28, 268, -62, 261, -92, 268, -114, 282, -121], u => 17 - 2 * u, 5); { const Z = []; for (let i = 0; i < 9; i++) Z.push([259 + (i < 5 ? i : 9 - i) * 0.8, -36 - i * 8.6, 266 + (i < 5 ? i : 9 - i) * 0.6, -33 - i * 8.6, 273 - Math.max(0, i - 5) * 2, -38 - i * 8.6]); Q.lines(c, Z, 1, 'rgba(50,30,22,0.7)', { smooth: true, b: 0.4 }); }
    Q.form(c, T.soft(276, -108, 294, -98, 312, -91, 325, -92, 326, -97, 312, -101, 296, -107), M(OAK, '#4a3020', 0.2), { w: 1.6, seed: 8, size: [3, 10] }); Q.fill(c, T.soft(284, -110, 300, -104, 318, -99, 316, -105, 298, -112), '#8c3328'); const TE = P(g => { for (let i = 0; i < 5; i++) { const x = 296 + i * 5.6; g.moveTo(x - 2, -108 + i * 1.1); g.lineTo(x, -103.4 + i * 1.1); g.lineTo(x + 2, -107.4 + i * 1.1); g.closePath(); g.moveTo(x - 1.6, -99.4 + i * 1.6); g.lineTo(x + 0.4, -103 + i * 1.5); g.lineTo(x + 2, -98.8 + i * 1.6); g.closePath(); } }); Q.fill(c, TE, '#efe4c4'); Q.ink(c, TE, 0.7, INK, { wob: 0 });
    Q.form(c, T.soft(262, -112, 266, -128, 278, -136, 294, -134, 306, -127, 322, -122, 334, -116, 333, -107, 322, -104, 306, -107, 290, -110, 276, -105), OAK, { w: 1.9, seed: 9, size: [4, 14], mark: (b, ink) => { Q.lines(c, [[270, -116, 280, -110, 292, -114], [306, -124, 312, -118, 308, -112], [268, -122, 276, -118, 274, -110]], 1.1, rgbaOf(ink, 0.7), { smooth: true }); } }); Q.line(c, [290, -111, 306, -108.4, 322, -105.4, 332, -108], 2, GOLD, { smooth: true, a: 0, b: 0.2 }); { const N = T.tube([322, -116, 333, -120, 337, -130, 329, -135, 324, -129, 329, -126], u => 8 - 5.4 * u, 1, 0); Q.form(c, N.P, OAK, { w: 1.4, seed: 3, size: [2, 7], shade: 0.3 }); }
    Q.form(c, T.soft(280, -133, 288, -139, 300, -133, 300, -127, 288, -127), '#a1482f', { w: 1.1, shade: 0.2 }); Q.fill(c, T.oval(291, -125.4, 4.6, 4), '#e8c767'); Q.ink(c, T.oval(291, -125.4, 4.6, 4), 1.3, INK, { wob: 0 }); Q.fill(c, T.oval(292.4, -125, 1.7, 2.6), '#1a1210'); Q.form(c, T.P([[268, -128], [262, -142, 270, -156], [276, -148, 280, -134]]), '#d8c69a', { w: 1.3, seed: 3, size: [3, 10] });
  }, 2);
  // the steering oar on the right-hand side of the stern: that side is still called starboard
  const steer = () => sp('vSteer', 60, 116, 30, 66, c => { T.wood(c, T.poly(-3, -58, 2, -58, 4, 2, -3, 2), '#a27a50', { w: 1.3, ang: 1.57 }); T.wood(c, DPEN.shape([[-4, -2, 1], [5, -2, 1], [10, 16], [9, 38], [-1, 42], [-7, 22]]), '#8c6240', { w: 1.5, ang: 1.57, seed: 4 }); T.rope(c, [-6, -20, 6, -18], 3.4); T.rope(c, [-6, -15, 6, -13], 3.4); }, 2);
  const oarPic = () => sp('vOar', 156, 24, 50, 12, c => { T.wood(c, T.poly(-46, -1.8, 58, -1.7, 58, 1.9, -46, 1.8), '#b48c5a', { w: 1.1, seed: 3 }); T.wood(c, DPEN.shape([[54, -2], [64, -6], [92, -6.6], [99, -3], [99, 3], [92, 6.6], [64, 6], [54, 2]]), '#a17647', { w: 1.3, seed: 5 }); Q.fill(c, T.poly(78, -6, 84, -6.2, 84, 6.2, 78, 6), '#9c3b30'); T.rope(c, [-3, -3, -3, 3], 3); }, 2.2);
  // mast, stays, shrouds and the yard with its braces
  const rig = () => sp('vRig', 330, 176, 40, 158, c => {
    Q.lines(c, [[132, -136, 262, -62], [132, -136, -14, -58], [130, -128, 60, -22], [130, -128, 74, -20], [134, -128, 206, -20], [134, -128, 192, -20]], 1.5, '#4a382c', { a: 0, b: 0, wob: 0.1 }); const L = []; for (let i = 1; i < 8; i++) { const u = i / 8; L.push([60 + 70 * u, -22 - 106 * u, 74 + 56 * u, -20 - 108 * u], [206 - 72 * u, -20 - 108 * u, 192 - 58 * u, -20 - 108 * u]); } Q.lines(c, L, 1, '#5a4636', { a: 0, b: 0 });
    c.save(); c.translate(132, -20); S.mast(c, 122, 9.5, 3, '#a5794c'); c.restore(); for (let y = -34; y > -110; y -= 11) T.wood(c, T.box(122, y, 20, 3.2, 1), '#c39a63', { w: 0.9, seed: 5 - y }); c.save(); c.translate(132, -110); S.yard(c, 142, 8, 4, '#8f6540', 0); c.restore(); T.rope(c, [125, -114, 139, -106], 3); T.rope(c, [125, -106, 139, -114], 3);
  }, 1.8);
  const sailPic = () => sp('vSail', 172, 112, 78, 8, c => S.sail(c, 124, 88, { col: '#e2d2ae', stripe: '#9a4236', belly: 0.95, seed: 6, patch: 2 }), 2);
  const rolled = () => sp('vRolled', 150, 34, 75, 10, c => S.furled(c, 126, 12, '#d8c398', 3), 2);
  const nest = () => sp('vNest', 64, 42, 32, 16, c => { T.wood(c, T.poly(-23, 0, 23, 0, 17, 16, -17, 16), '#a87c4c', { w: 1.6, ang: 1.57, seed: 3 }); const L = []; for (let i = -3; i <= 3; i++) L.push([i * 6.2, 1, i * 4.7, 15]); Q.lines(c, L, 1, 'rgba(46,28,20,0.7)', { a: 0, b: 0 }); T.rope(c, [-22, 4.4, 0, 6.6, 22, 4.4], 2.8); T.rope(c, [-18, 12, 0, 13.6, 18, 12], 2.4); T.wood(c, T.box(-25, -3, 50, 4.4, 2), '#c79c62', { w: 1.1, seed: 5 }); Q.lines(c, [[-15, 16, -7, 25], [15, 16, -2, 25]], 1.6, '#4a382c', { a: 0, b: 0 }); }, 2.2);
  const wimpel = f => sp('vWimpel' + f, 74, 34, 66, 14, c => { const y = u => Math.sin(u * 5 + f * 1.571) * 3.4 * u; T.cloth(c, P(g => { g.moveTo(0, -7); for (let i = 1; i <= 8; i++) g.lineTo(-i * 7.4, -7 + i * 0.6 + y(i / 8)); g.lineTo(-50, 1 + y(0.86)); for (let i = 8; i >= 0; i--) g.lineTo(-i * 7.4, 7 - i * 0.4 + y(i / 8)); g.closePath(); }), '#c79a42', { w: 1.2, seed: 4 }); }, 2);
  const lampPic = () => sp('vLamp', 30, 42, 15, 4, c => { Q.line(c, [0, -2, 0, 8], 1.6, '#3a2c26', { a: 0, b: 0 }); T.metal(c, T.poly(-7, 11, 0, 5, 7, 11), T.iron, { w: 1.1 }); Q.form(c, T.box(-6, 11, 12, 15, 2), '#f0c670', { w: 1.1, shade: 0.1 }); Q.fill(c, T.soft(-2.6, 23, -2, 16, 0, 13, 2.4, 17, 2.6, 23), '#fff3cc'); Q.lines(c, [[-2, 11, -2, 26], [2.6, 11, 2.6, 26]], 1, '#3a2c26', { a: 0, b: 0 }); T.metal(c, T.box(-7.4, 26, 15, 4, 1), T.iron, { w: 1 }); }, 2.4);
  const pail = f => sp('vPail' + f, 38, 46, 19, 36, c => { Q.line(c, [-10, -17, -7, -28, 0, -31, 7, -28, 10, -17], 2.2, '#6b5134', { smooth: true, a: 0, b: 0 }); T.wood(c, T.poly(-12, -18, 12, -18, 9, 1, -9, 1), '#ab7f4e', { w: 1.4, ang: 1.57, seed: 4 }); Q.lines(c, [[-6, -17, -5, 0], [0, -17, 0, 0], [6, -17, 5, 0]], 0.9, 'rgba(46,28,20,0.65)', { a: 0, b: 0 }); for (const y of [-13, -4]) T.metal(c, T.box(-11.6 + (y + 13) * 0.18, y, 23.2 - (y + 13) * 0.36, 2.8), T.iron, { w: 0.8 }); const O = T.oval(0, -18, 12, 3.4); Q.fill(c, O, f ? '#a9cdc9' : '#3d291d'); if (f) Q.line(c, [-8, -18.6, 0, -19.4, 8, -18.4], 1.2, '#f4f4e6', { smooth: true }); Q.ink(c, O, 1.2, INK, {}); }, 2.4);
  const drumPic = () => sp('vDrum', 52, 44, 26, 36, c => { T.wood(c, T.poly(-17, -24, 17, -24, 14, 1, -14, 1), '#8a4a34', { w: 1.5, ang: 1.57, seed: 6 }); const L = []; for (let i = 0; i <= 8; i++) L.push(-16 + i * 4, i & 1 ? -3 : -21); Q.line(c, L, 1.7, '#e2cb98', { a: 0, b: 0 }); Q.form(c, T.oval(0, -24, 17.4, 5.4), '#ead9b2', { w: 1.5, shade: 0.12, seed: 2 }); }, 2.2);
  const raven = f => sp('vRaven' + f, 84, 70, 44, 50, c => {
    const B = '#2b2c36', wing = (pts, sd) => { Q.form(c, T.soft(...pts), '#24252f', { w: 1.3, seed: sd, size: [3, 12], ink: '#0f1016' }); }; if (f) { wing([-2, -12, -14, -22, -22, -40, -14, -42, -6, -34, 2, -30, 6, -14], 3); }
    Q.form(c, T.P([[-16, 0], [-28, 4, -38, 6], [-35, 10, -26, 11], [-16, 10, -10, 5]]), B, { w: 1.2, seed: 2, ink: '#0f1016' }); Q.form(c, T.soft(-20, 2, -10, -12, 2, -20, 10, -28, 18, -28, 22, -21, 18, -13, 12, -3, 0, 5, -12, 6), B, { w: 1.4, seed: 4, size: [3, 12], ink: '#0f1016', mark: () => Q.dabs(c, [-18, -26, 38, 28], ['#5c6b86', '#12131a'], 14, { size: [3, 9], a: 0.5, turn: 1, seed: 5 }) });
    if (f) { wing([-4, -8, -2, -24, 6, -42, 14, -46, 14, -34, 10, -20, 8, -8], 6); Q.form(c, T.P([[19, -25], [26, -27, 34, -22], [27, -21, 19, -20]]), '#4d4a4a', { w: 1, shade: 0 }); Q.form(c, T.P([[18, -20], [25, -18, 30, -13], [23, -14, 17, -16]]), '#4d4a4a', { w: 1, shade: 0 }); } else { wing([-24, 5, -14, -8, 0, -14, 8, -10, 4, 0, -10, 6], 7); Q.form(c, T.P([[19, -24], [28, -24, 34, -18], [26, -18, 18, -17]]), '#4d4a4a', { w: 1, shade: 0 }); }
    Q.fill(c, T.oval(15.4, -23, 1.7), '#e8d9a8'); Q.fill(c, T.oval(15.8, -23, 0.9), '#0c0c10'); Q.lines(c, [[0, 4, 1, 12], [5, 3, 6, 12], [-2, 12, 5, 12], [3, 12, 10, 12]], 1.4, '#1c1a20', { a: 0, b: 0 });
  }, 2);

  /* ---------- who sails in her ---------- */
  const LEIF = { s: 58, top: '#5f7a5c', leg: '#54443a', shoe: '#3c2c22', hair: '#a8562f', beard: '#b5633a', long: true, belt: '#c99a48', cloak: '#7c3a34', sleeve: '#4d6650', hat: 'band', hatCol: '#d3aa54', skin: '#dcab84' };
  const CREW = [{ s: 50, top: '#7a6a4c', leg: '#4c4038', hair: '#d0aa68', beard: '#cda25e', long: true, sleeve: 0, hat: 'nose', skin: '#dcab84' }, { s: 48, top: '#6a4a40', leg: '#4a423c', hair: '#4a3428', beard: '#553c2c', sleeve: '#8a7a5c', hat: 'coif', hatCol: '#56666a', skin: '#cf9c74' }];
  const DRUMMER = { s: 50, top: '#51646c', leg: '#4c4038', hair: '#cfc4b0', beard: '#d8cfbe', old: true, sleeve: 0, belt: '#8a5a34', hat: 'band', hatCol: '#7c3a34', skin: '#d6a47e' };
  const crewPic = (i, pose) => TTX.person('vCrew' + i + pose, Object.assign({ pose }, CREW[i])), leifPic = pose => TTX.person('vLeif' + pose, Object.assign({ pose }, LEIF)), drummer = pose => TTX.person('vDrummer' + pose, Object.assign({ pose }, DRUMMER));
  // how an oar lies at u of the stroke (0: at rest): the water's end, seen from its pin
  function blade(u) { if (!(u > 0)) return [-10, 34, 0]; if (u < 0.6) { const q = u / 0.6; return [40 - 82 * q, 36 + Math.sin(q * Math.PI) * 6, 1]; } const q = (u - 0.6) / 0.4; return [-42 + 32 * q, 36 - Math.sin(q * Math.PI) * 24 - 2 * q, 0]; }
  function oar(px, u, m) { const [bx, by, wet] = blade(u), py = sheer(px) + 3, l = Math.hypot(bx, by); put(oarPic(), px, py, Math.atan2(by, bx), l / 88, 1); if (wet) { const q = u / 0.6; foam(px + bx + 6, py + by - 3, 7 + 4 * Math.sin(q * Math.PI), px, m, 0.95); foam(px + bx + 14, py + by + 1, 5, px + 1, m, 0.85); } else if (!(u > 0)) foam(px + bx, py + by - 2, 4.5, px, m, 0.8); }
  function ship(st) {
    const ph = st.ph, C1 = TTHVIK, t = ph.t, L = ph.L, row = ph.rower, look = 1 - row, mx = C1.mastX, dy = C1.deckY, top = dy - C1.mastH, u = ph.strokeA, Z = 1.42, m = main(ph), joy = ph.state === 'won' || ph.state === 'gust' || st.celebT > 0, lp = ph.lanePos;
    const frame = fn => { ctx.save(); ctx.translate(C1.sternX + C1.len / 2, ph.sy + (reduceMotion ? 0 : ph.kick * Math.sin(t * 46) * 3)); ctx.rotate(ph.rot); ctx.translate(-C1.len / 2, 0); fn(); ctx.restore(); };
    frame(() => {
      TTX.shade(125, 12, 168, 0.4); blitSprite(rig(), 0, 0);
      { const k = cl(ph.sail, 0, 1); if (k < 0.12) put(rolled(), mx, top + 23); else put(sailPic(), mx, top + 22, 0, 1 + Math.sin(t * 4) * 0.012, 0.1 + 0.9 * k); } put(wimpel(Math.floor(t * 9) % 4), mx, top - 5, 0, -1, 1);
      { const caw = ph.caw && Math.sin(t * 7) > -0.3; put(raven(caw ? 1 : 0), mx - 52, top + 5 - (caw ? 5 + Math.abs(Math.sin(t * 9)) * 4 : 0)); }
      blitSprite(inside(), 0, 0);
      { const pose = joy ? 'cheer' : ph.caw || (ph.jet && ph.jet.state === 'aim') || ph.fin ? 'point' : 'idle'; put(leifPic(pose), 17, dy - 3 - (joy ? Math.abs(Math.sin(t * 8)) * 5 : 0)); }
      const sway = u > 0 ? -Math.sin(u * Math.PI) * 0.24 : Math.sin(t * 1.6) * 0.02; put(crewPic(0, joy ? 'cheer' : 'point'), 160, dy + 14 - (joy ? Math.abs(Math.sin(t * 8)) * 4 : 0), joy ? 0 : sway + 0.05); put(crewPic(1, joy ? 'cheer' : ph.caw ? 'point' : 'idle'), 226, dy - 2 - (joy ? Math.abs(Math.sin(t * 8 + 1)) * 4 : 0), 0);
      { const ttb = ph.P - mod(ph.beatT, ph.P), pose = joy ? 'cheer' : ph.drumT > 0.04 ? 'clap' : ttb < 0.26 ? 'up' : 'idle', q = ph.drumT > 0 ? ph.drumT / 0.2 : 0; put(drummer(pose), 96, dy - 1); put(drumPic(), 107, dy + 5, 0, 1 + q * 0.08, 1 - q * 0.1); if (q > 0) bare(c => { const L2 = []; for (const [a, b] of [[-19, -31], [-9, -37], [9, -37], [19, -31]]) L2.push([107 + a, dy + 5 + b, 107 + a * (1.3 + 0.4 * (1 - q)), dy + 5 + b - 5 - 5 * (1 - q)]); Q.lines(c, L2, 1.8, 'rgba(244,230,190,' + Math.min(1, q * 1.6) + ')', { wob: 0 }); }); }
      const bail = L.scoopT > 0 && !L.onMast, far = Math.abs(L.x - C1.bucketX) > C1.bucketR || L.onMast; if (!bail) { put(pail(ph.water > 0.3 ? 1 : 0), C1.bucketX, dy + 7); if (ph.water > 0.55 && far && !joy && (ph.swamped || !(ph.fin && ph.fin.gold))) TTX.arrow(C1.bucketX, dy - 44, t); }
      if (!L.onMast && Math.abs(L.x - mx) < C1.mastGrab && ph.k > 0 && !joy && !tthVikSolo(look)) put(TTX.pointArt('#f0d696'), mx, dy - 66 - Math.abs(Math.sin(t * 5)) * 7, Math.PI, 0.9);
      // Pip and Bo
      const rs = tthVikSpot(ph, row), ls = tthVikSpot(ph, look); tthDrawHero(row, rs.x, rs.y, { face: 1, s: Z, sy: 0.94, sx: 1.04, rot: u > 0 ? -Math.sin(u * Math.PI) * 0.26 : 0 });
      if (L.onMast) {
        const moving = L.h > 2 && L.h < tthVikMastTop() - 1, gr = L.grabT > 0 ? Math.sin(Math.min(1, (0.4 - L.grabT) / 0.3) * Math.PI) : 0; tthDrawHero(look, ls.x + (moving ? Math.sin(L.h * 0.22) * 1.5 : 0), ls.y - gr * 7, { face: 1, s: Z * 0.94, sy: 1 + gr * 0.22, sx: 1 - gr * 0.1 });
        if (gr > 0) { const ax = ls.x + 12 + gr * 9, ay = ls.y - 34 - gr * 18; bare(c => { Q.line(c, [ls.x + 9, ls.y - 24, ax, ay], 8.4, INK, { a: 0, b: 0, wob: 0 }); Q.line(c, [ls.x + 9, ls.y - 24, ax, ay], 5.4, PCOL[look], { a: 0, b: 0, wob: 0 }); const O = T.oval(ax, ay, 5.6); Q.fill(c, O, PCOL[look]); Q.ink(c, O, 1.5, INK, { wob: 0 }); }); }
      } else { const step = Math.abs(L.vx) > 20 ? Math.abs(Math.sin(t * 16)) * 3 : 0; tthDrawHero(look, ls.x, ls.y - step - (bail ? Math.sin(L.scoopT / 0.3 * Math.PI) * 4 : 0), { face: bail ? 1 : L.face, s: Z }); if (bail) { const q = Math.sin(L.scoopT / 0.3 * Math.PI); put(pail(L.scoopT > 0.15 ? 1 : 0), L.x + 22, dy - 16 - q * 14, 0.4 + (0.3 - L.scoopT) * 4); if (q > 0.1) for (let i = 0; i < 6; i++) { const a = i / 5; foam(L.x + 34 + a * 56, dy - 34 - Math.sin(a * 2.4) * 34 * q + a * a * 34, 5 + 4 * q * (1 - a * 0.5), i, m, 0.9 * q, a * 2); } } }
      if (ph.state === 'won' && !st.cut) { const k = Math.min(1, ph.stT / 0.25), wy = ls.y - 82 - Math.sin(t * 3) * 2, p = tthVikPt(ph, ls.x, wy); Lumen.lamp(p.x, p.y, 120, '#dff0f0', 0.5); tthDrawLoot('sunstone', ls.x, wy, 0.8 + 0.7 * k, t); }
      put(nest(), mx + 7, top + 2);
      // the water in the hull
      if (ph.water > 0.02) bare(c => { const wl = -14 - ph.water * 23, amp = 1.2 + ph.water * 2.6, y = x => Math.max(sheer(x) - 9, wl + Math.sin(ph.slosh * 3 + x * 0.09) * amp + Math.sin(ph.slosh * 5 - x * 0.16) * amp * 0.4), q = [], p = SEAS[m]; for (let x = 12; x <= 238; x += 9) q.push(x, y(x)); const A = P(g => { g.moveTo(10, -6); for (let i = 0; i < q.length; i += 2) g.lineTo(q[i], q[i + 1]); g.lineTo(240, -6); g.closePath(); }), g = c.createLinearGradient(0, wl, 0, -4); g.addColorStop(0, rgbaOf(M(p.lite, p.mid, 0.4), 0.88)); g.addColorStop(1, rgbaOf(p.deep, 0.95)); A.on(c); c.fillStyle = g; c.fill(); Q.line(c, q, 2.6, p.foam, { smooth: true, a: 0, b: 0, wob: 0 }); Q.line(c, q.map((v, i) => (i & 1 ? v - 1.8 : v)), 0.9, p.line, { smooth: true, a: 0, b: 0, wob: 0 }); Q.lines(c, [0, 1, 2, 3].map(i => { const x = 30 + i * 52 + Math.sin(ph.slosh + i) * 8, Y = wl + 7 + (i & 1) * 3; return [x, Y, x + 9, Y - 1.4, x + 22, Y]; }), 1.4, rgbaOf(p.foam, 0.7), { smooth: true, wob: 0 }); });
      blitSprite(hull(), 0, 0); put(steer(), 3, -24, 0.12 + (ph.laneK < 1 ? (ph.lane - ph.laneFrom) * 0.14 * Math.sin(ph.laneK * Math.PI) : 0));
    });
    // the sea laps over the keel
    const x0 = C1.sternX - 58, x1 = C1.sternX + C1.len + 40, us = x => cl((x - x0) / (x1 - x0), 0, 1), off = x => 9 * Math.pow(Math.sin(us(x) * Math.PI), 0.6); ctx.save(); ctx.beginPath(); for (let x = x0; x <= x1; x += 12) ctx.lineTo(x, tthVikSurf(ph, lp, x) + off(x) - 9); for (let x = x1; x >= x0; x -= 12) ctx.lineTo(x, tthVikSurf(ph, lp, x) + 2 + 40 * Math.sin(us(x) * Math.PI)); ctx.closePath(); ctx.clip(); water(ph, lp, x0, x1, off); ctx.restore();
    // white water at the bow, along her side and in her wake
    const v = cl(ph.v / 260, 0, 1), sy = x => tthVikSurf(ph, lp, x) + 9; for (let i = 0; i < 9; i++) { const x = C1.sternX + 6 + i * 28 - mod(ph.dist * 0.9, 28); foam(x, sy(x) + 3, 4 + 4 * v + (i & 1) * 2, i, m, 0.5 + 0.4 * v); }
    if (v > 0.06) { const bx = tthVikPt(ph, 252, 8); for (let i = 0; i < 7; i++) { const q = mod(t * 1.7 + i / 7, 1); foam(bx.x + 12 - q * 58 * (i & 1 ? 1 : 0.5) + (i & 1 ? 0 : q * 30), bx.y - Math.sin(q * Math.PI) * (12 + (i & 3) * 5) * v, (8 + 9 * v) * (1 - q * 0.5), i, m, Math.min(1, (1 - q) * 2.4)); } for (let i = 0; i < 6; i++) { const q = mod(t * 0.9 + i / 6, 1), x = C1.sternX - 6 - q * 96 * (0.4 + v); foam(x, sy(x) + 1 + (i & 1) * 4, (13 - q * 7) * (0.5 + 0.5 * v), i, m, (1 - q) * 0.95); } }
    frame(() => { oar(82, u, m); oar(184, u, m); for (const [x, y, k] of [[4, -97, 1], [240, -58, ph.gold.lantern ? 1.35 : 1]]) put(lampPic(), x, y, Math.sin(t * 2.4 + x) * 0.12 - ph.rot, k); });
    if (m !== 3) for (const [x, y] of [[4, -80], [240, -40]]) { const p = tthVikPt(ph, x, y); Lumen.lamp(p.x, p.y, ph.gold.lantern && x > 100 ? 230 : 150, '#ffd79a', m === 2 ? 0.35 : 0.65, 0.12); }
  }

  /* ---------- the Thief's squall ---------- */
  const squallPic = () => sp('vSquall', 260, 176, 130, 100, c => { QB.cloud(c, 0, 26, 206, { lite: '#8b9196', mid: '#565f69', dark: '#2b313d' }, 9, { tall: 1.15 }); for (let i = 0; i < 22; i++) { const x = -86 + i * 8, h = hash(i, 3) % 20; c.save(); c.translate(x, 28 + h * 0.3); c.rotate(1.8); c.globalAlpha = 0.4; c.drawImage(Q.stamp('#3a414c', 1 + i % 4), -4, -3, 26 + h, 6); c.restore(); } }, 1.5);
  function rain(ph) {
    const r = ph.rain, t = ph.t, m = main(ph); if (!r) return; const a = r.state === 'out' ? cl(1 - r.t / TTHVIK.rain.out, 0, 1) : r.state === 'in' ? cl(r.t / 0.3, 0, 1) : 1, y0 = r.y + 26, y1 = ph.sy - 16; ctx.save(); ctx.globalAlpha = a;
    if (r.state === 'on') { bare(c => { for (const [n, w, col] of [[30, 2, 'rgba(222,232,232,0.75)'], [18, 1.1, 'rgba(24,36,48,0.5)']]) { c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); for (let k = 0; k < n; k++) { const h = hash(k, 11 + n), x = r.x - 78 + h % 156, u = mod(t * 2.4 + (h >>> 8) % 100 / 100, 1), y = y0 + u * (y1 - y0); c.moveTo(x - u * 8, y); c.lineTo(x - u * 8 - 4, y + 17); } c.stroke(); } }); for (let k = 0; k < 7; k++) { const u = mod(t * 2.6 + k * 0.37, 1); foam(r.x - 74 + k * 23, y1 + 3 - u * 7, 3 + u * 5, k, m, 0.9 * (1 - u)); } if (Math.sin(t * 7) > 0.92) put(boltArt(Math.floor(t * 3) % 3), r.x + 26, y0 - 6, 0, 0.34); }
    ctx.globalAlpha = a; put(squallPic(), r.x, r.y + Math.sin(t * 2.3) * 3, Math.sin(t * 1.4) * 0.02); ctx.restore();
  }

  /* ---------- the fog bank: everything past ph.vis ---------- */
  const fogPic = k => sp('vFog' + k, 640, 420, 20, 120, c => {
    const R = rng(k + 4), L = []; for (let j = 0; j < 5; j++) for (let i = 0; i < 8; i++) L.push([40 + i * 78 + (j & 1) * 38 + R(-16, 16), 8 + j * 62 + R(-14, 14) - (j ? 0 : Math.sin(i * 1.7) * 16), R(44, 66)]); QB.billow(c, L, FOG[k], k + 3); c.globalCompositeOperation = 'destination-in'; let g = c.createLinearGradient(-20, 0, 210, 0); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(0.35, 'rgba(0,0,0,0.28)'); g.addColorStop(1, 'rgba(0,0,0,1)'); c.fillStyle = g; c.fillRect(-20, -120, 640, 420); c.globalCompositeOperation = 'source-over';
  }, 1.1);
  const wisp = k => sp('vWisp' + k, 330, 70, 165, 35, c => { const R = rng(k + 14), p = FOG[k]; for (let i = 0; i < 60; i++) { const u = R(-1, 1), y = R(-1, 1) * 17 * (1 - u * u * 0.8), l = R(50, 130) * (1.1 - Math.abs(u)); c.save(); c.translate(u * 96, y); c.rotate(R(-0.05, 0.05)); c.globalAlpha = R(0.12, 0.34); c.drawImage(Q.stamp([p.lite, p.mid, p.lite][i % 3], 1 + i % 4), -l / 2, -l * 0.07, l, l * 0.14); c.restore(); } const L = []; for (let i = 0; i < 7; i++) { const x = R(-110, 40), y = R(-13, 13), l = R(30, 80); L.push([x, y, x + l * 0.5, y - R(1, 4), x + l, y]); } Q.lines(c, L, 0.9, rgbaOf(p.ink, 0.3), { smooth: true, a: 0.4, b: 0.5 }); }, 1.2);
  const fogKind = ph => Math.min(3, main(ph));
  function fog(ph) { const f = ph.fog, x0 = ph.vis - 40; if (f <= 0.01 || x0 > W + 20) return; const t = ph.t, k = fogKind(ph), a = ctx.globalAlpha; for (const [dx, dy, al, sx] of [[Math.sin(t * 0.21) * 12, 0, 0.94, 1], [44 + Math.sin(t * 0.16 + 2) * 18, 26, 0.6, 1]]) { ctx.globalAlpha = a * f * al; for (let x = x0 + dx, i = 0; x < W + 20 && i < 3; x += 470, i++) put(fogPic(k), x, 262 + dy, 0, sx); } ctx.globalAlpha = a; }

  /* ---------- everything on the water, lane by lane ---------- */
  function sea(ph) {
    const m = main(ph); offing(ph); if (m === 0 || m === 1 || m === 4) for (let k = 0; k < 2; k++) { const x = mod(k * 620 + 520 - ph.dist * 0.1, 1240) - 120, y = 291 + k * 12 + Math.sin(ph.t * 1.2 + k * 2) * 2; put(fleet(), x, y, Math.sin(ph.t * 1.2 + k * 2 + 0.8) * 0.04, 0.72 + k * 0.16); } whale(ph);
    for (const hd of ph.heads) { const sx = tthVikSx(ph, hd.x); if (sx > -130 && sx < W + 130) serpentHead(ph, sx, 322, hd.x % 7); }
    for (let k = 0; k < 2; k++) { const sx = tthVikSx(ph, ph.marks[k]); if (sx > -120 && sx < W + 120) { const y = TTHVIK.laneY[0] - 26; put(skerry(), sx - 46, y, 0, 0.92); for (let i = 0; i < 7; i++) foam(sx - 46 + (i - 3) * 25, y + 8 + Math.sin(ph.t * 2 + i) * 1.6, 9 + (i & 1) * 3, i, m, 0.95); } }
    for (let l = 0; l < 3; l++) {
      water(ph, l); for (const h of ph.humps) if (h.kind === 'big') { const x = h.sx + (2 - l) * 34; if (x < -330 || x > W + 330) continue; const k = h.h / 80, y = X => tthVikSurf(ph, l, X); for (let i = -6; i <= 5; i++) { const X = x + i * 24 + Math.sin(ph.t * 3 + i) * 3; foam(X, y(X) + 2 + Math.sin(ph.t * 7 + i * 1.7) * 2, (15 - Math.abs(i) * 1.1) * (0.45 + 0.55 * k), i + 8, m, 1); } bare(c => { const L = []; for (let i = 0; i < 9; i++) { const X = x - h.plat / 2 - 10 - i * 18, a = y(X) + 12, q = [X, a]; for (let j = 1; j < 4; j++) q.push(X - j * 9, y(X - j * 9) + 12 + j * 8 + i); L.push(q); } Q.lines(c, L, 1.8, rgbaOf(SEAS[m].foam, 0.6 * k), { smooth: true, wob: 0, a: 0.2, b: 0.5 }); }); }
    }
    fog(ph);
  }
  // another ship of the fleet, far off
  const fleet = () => sp('vFleet', 150, 120, 74, 98, c => { S.mast(c, 82, 5, 2, '#8a6440'); c.save(); c.translate(0, -78); S.sail(c, 66, 52, { col: '#d9caa6', stripe: '#8f4a3e', belly: 0.9, seed: 4 }); S.yard(c, 72, 5, 2, '#7a5636', 0); c.restore(); Q.form(c, T.P([[-52, -34], [-46, -10, -30, 5], [0, 12, 32, 5], [48, -8, 53, -38], [58, -44, 64, -36], [58, -14, 40, 12], [0, 22, -36, 12], [-58, -4, -58, -34]]), '#6b4a34', { w: 1.5, seed: 3 }); Q.form(c, T.P([[-44, -13], [0, 1, 46, -14], [36, 10, 0, 15], [-34, 10, -44, -13]]), '#6b4a34', { w: 1.4, seed: 4 }); for (let i = 0; i < 7; i++) { Q.form(c, T.oval(-34 + i * 11, -3 + (3 - Math.abs(i - 3)) * 1.2, 5.2), ['#9c3b30', '#d0a44c', '#3f6b7c'][i % 3], { w: 1, shade: 0.2 }); Q.fill(c, T.oval(-34 + i * 11, -3 + (3 - Math.abs(i - 3)) * 1.2, 1.4), '#3a3436'); } }, 1.5);
  function hazards(ph, l, pass) {
    for (let i = ph.hi; i < ph.haz.length; i++) {
      const h = ph.haz[i], sx = tthVikSx(ph, h.x); if (sx > W + 60) break; if (!h.seen || h.kind === 'jetmark' || sx < -130) continue; const mist = sx > ph.vis + 30 && ph.fog > 0.5, a = ctx.globalAlpha; if (mist) ctx.globalAlpha = a * 0.55; if (h.kind === 'berg') { if (pass === 0 && h.lane === l) iceberg(ph, h, sx); } else if (h.lane === l) loop(ph, h, sx, pass); else if (pass === 0) coil(ph, h, sx, l); ctx.globalAlpha = a;
      if (pass === 1 && h.spot > 0 && (h.kind === 'berg' ? h.lane === l : l === h.lane)) TTX.want(sx + h.w / 2, tthVikLaneY(l) - (h.kind === 'berg' ? h.hh * 0.5 : 90), 36 + (1 - cl(h.spot, 0, 1)) * 24, '#ffe2a0', ph.t, { q: cl(h.spot, 0, 1), point: 0 });
    }
  }
  // the ship and the sea for other pictures (the menu preview): (0, 0) = the stern on the waterline; crew() draws whoever is aboard
  const card = {
    ship(t, crew) {
      const C1 = TTHVIK, mx = C1.mastX, dy = C1.deckY, top = dy - C1.mastH; blitSprite(rig(), 0, 0); put(sailPic(), mx, top + 22, 0, 1 + Math.sin(t * 4) * 0.015, 1); put(wimpel(Math.floor(t * 9) % 4), mx, top - 5, 0, -1, 1); blitSprite(inside(), 0, 0);
      crew(dy); put(nest(), mx + 7, top + 2); blitSprite(hull(), 0, 0); put(steer(), 3, -24, 0.12);
    },
    lamps(t) { for (const [x, y] of [[4, -97], [240, -58]]) put(lampPic(), x, y, Math.sin(t * 2.4 + x) * 0.12); },
    oars(t) { for (const x of [82, 184]) oar(x, (t * 0.9) % 1, 1); },
    // waves of sea m, their crests near y, from x 0 to w; d: how far they have run
    sea(m, d, y, w, t) { const s = strip(m), k = fine(s); if (none(s)) return; const at = X => y - 12 + Math.sin((X + d) * 0.021 + t * 1.6) * 5; for (let x = -mod(d, TILE); x < w; x += TILE) for (let u = 0; u < TILE; u += 24) if (x + u > -24 && x + u < w) { const X = x + u, Y = at(X); ctx.save(); ctx.transform(1, (at(X + 24) - Y) / 24, 0, 1, X, Y); ctx.drawImage(s, s.px + u * k, 0, 24.8 * k, s.height, 0, 0, 24.8, STRIP); ctx.restore(); } },   // (each slice leans the way the water does)
    spray(x, y, r, i, a) { foam(x, y, r, i, 1, a); },
  };
  function jets(ph, l) { const m = main(ph), t = ph.t; for (const h of ph.humps) if (h.kind === 'jet' && h.lane === l && h.sx > -130 && h.sx < W + 130) { const y = tthVikLaneY(l), k = h.hit ? 0.7 : 1; put(claw(m), h.sx, y + 2 + Math.sin(t * 9) * 1.5, 0, 1.02, 1.02 * k); for (let i = 0; i < 9; i++) foam(h.sx - 86 + i * 22, y + 21 + Math.sin(t * 6 + i * 2) * 2, 12 - i * 0.7, i + 3, m, 0.95); for (let i = 0; i < 6; i++) { const q = mod(t * 1.6 + i / 6, 1); foam(h.sx - 78 - q * 26 + (i & 1) * 9, y + 6 - Math.sin(q * 3) * 16, 13 * (1 - q * 0.5), i, m, 1 - q); } } }
  function draw(st) { const ph = st.ph, on = cl(Math.round(ph.lanePos), 0, 2); for (let l = 0; l < 3; l++) { hazards(ph, l, 0); if (l === on) ship(st); hazards(ph, l, 1); jets(ph, l); } rain(ph); }
  // three white ripples: here a wave will come
  const ripple = () => sp('vRipple', 56, 60, 30, 30, c => { for (const [d, w] of [[0, 5], [13, 3]]) { Q.line(c, [10 + d - 8, -24, -14 + d, 0, 10 + d - 8, 24], w + 2.4, 'rgba(24,36,48,0.6)', { a: 0.1, b: 0.1, seed: d }); Q.line(c, [10 + d - 8, -24, -14 + d, 0, 10 + d - 8, 24], w, '#f6ecd4', { a: 0.1, b: 0.1, seed: d }); } }, 1.8);
  function top(st) {
    const ph = st.ph, C1 = TTHVIK, t = ph.t, j = ph.jet, F = ph.fin, m = ph._m || { a: 0, b: 0, f: 1 }, amt = i => (m.a === i ? 1 - m.f : 0) + (m.b === i ? m.f : 0), storm = amt(0) + amt(4), V = Cam.view();
    if (ph.fog > 0.05) { const k = fogKind(ph), a = ctx.globalAlpha; for (let i = 0; i < 6; i++) { const x = Math.max(ph.vis - 60, 0) + mod(i * 143 - t * (9 + i * 3), 640), y = 318 + (i * 71) % 190; if (x > W + 180) continue; ctx.globalAlpha = a * 0.62 * ph.fog * cl((x - ph.vis + 90) / 160, 0, 1); put(wisp(k), x, y, 0, i & 1 ? -1.1 : 1.1, 1.1); } ctx.globalAlpha = a; }
    // rain on the wind, or snow
    if (storm > 0.03) bare(c => { c.strokeStyle = 'rgba(228,234,230,' + 0.42 * storm + ')'; c.lineWidth = 1.5; c.lineCap = 'round'; c.beginPath(); for (let k = 0; k < 54; k++) { const h = hash(k, 71), sp1 = 0.8 + (h % 5) * 0.12, x = V.x + mod(h % 1040 - t * 380 * sp1, 1040) - 30, y = mod((h >>> 9) % 600 + t * 820 * sp1, 600) - 40; c.moveTo(x, y); c.lineTo(x - 10, y + 22); } c.stroke(); });
    if (amt(1) > 0.03) bare(c => { c.fillStyle = 'rgba(244,246,238,' + 0.85 * amt(1) + ')'; c.beginPath(); for (let k = 0; k < 60; k++) { const h = hash(k, 73), x = V.x + mod(h % 1000 - t * (26 + h % 40) + Math.sin(t + k) * 16, 1000) - 20, y = mod((h >>> 9) % 580 + t * (30 + (h >>> 5) % 34), 580) - 20, r = 0.9 + (h >>> 17) % 10 * 0.16; c.moveTo(x + r, y); c.arc(x, y, r, 0, 6.3); } c.fill(); });
    if (j && j.state === 'aim') { const x1 = W - 158, y = x => tthVikSurf(ph, j.lane, x), a = ctx.globalAlpha; for (let i = 0; i < 5; i++) { const x = x1 - mod(i * 76 + t * 210, 380), e = cl((x - tthVikBow() - 10) / 60, 0, 1) * cl((x1 - x) / 40, 0, 1); ctx.globalAlpha = a * e; put(ripple(), x, y(x) + 14, 0, 0.86); } ctx.globalAlpha = a; const b = Math.abs(Math.sin(t * 9)); put(TTX.pointArt('#e0563e'), x1 + 8 - b * 12, tthVikLaneY(j.lane) - 8, Math.PI / 2, 1.5); bigText('!', x1 + 12, tthVikLaneY(j.lane) - 50, tthBig() ? 40 : 34, '#e8604a', 1 + 0.06 * b); }
    if (F && ph.state === 'finale') { const s = tthVikStone(st); Lumen.lamp(s.x, s.y, 100, '#dcecee', 0.5, 0.1); if (F.reach) { TTX.want(s.x, s.y, 30, '#ffd968', t * 4, { point: 0 }); bigText('NOW!', s.x + (tthBig() ? 88 : 78), s.y - 6, tthBig() ? 30 : 25, '#ffd968', 1 + 0.1 * Math.sin(t * 20)); } else if (F.wave && !F.wave.got && F.tease <= 0) TTX.want(s.x, s.y, C1.fin.reach, '#f4e6c4', t, { point: 0 }); }
  }

  /* ---------- the beat and the water gauge (bottom left) ---------- */
  function edge(x, y, w, h, col) { TTX.pill(x, y, w, h); bare(c => Q.line(c, [x + 9, y + 3, x + w - 9, y + 3, x + w - 3.4, y + 9, x + w - 3.4, y + h - 9, x + w - 9, y + h - 3, x + 9, y + h - 3, x + 3.4, y + h - 9, x + 3.4, y + 9, x + 9, y + 3], 1.8, col, { a: 0, b: 0, wob: 0 })); }
  // the drum seen from above, where a shield has to land on the beat
  const drumTop = () => sp('vDrumTop', 48, 48, 24, 24, c => { T.metal(c, T.oval(0, 0, 19), T.brass, { w: 1.5, seed: 3 }); Q.form(c, T.oval(0, 0, 15.4), '#e6d5ae', { w: 1.3, shade: 0.16, seed: 4, size: [3, 10], turn: 2 }); Q.ink(c, T.oval(0, 0, 9), 1, 'rgba(130,60,44,0.8)', { wob: 0.1 }); for (let i = 0; i < 10; i++) T.rivet(c, Math.cos(i * 0.6283) * 17.2, Math.sin(i * 0.6283) * 17.2, 1.3, T.iron); }, 2.6);
  function hud(st) {
    const ph = st.ph, C1 = TTHVIK, big = tthBig(), z = big ? 1.36 : 1, row = ph.rower, look = 1 - row; if (G.introT > 0 || ph.state === 'won' || st.cut || st.idle) return; const h = Math.round(42 * z), w = Math.round(236 * z), x0 = 12, y0 = H - 10 - h, cy = y0 + h / 2, ringX = x0 + h / 2 + 4, pps = 150 * z, r = 9 * z; edge(x0, y0, w, h, PCOL[row]);
    ctx.save(); ctx.beginPath(); ctx.rect(x0 + 5, y0 + 4, w - 10, h - 8); ctx.clip(); bare(c => { Q.line(c, [ringX, cy, x0 + w, cy], 3.4 * z, '#2a1c18', { a: 0, b: 0, wob: 0 }); Q.line(c, [ringX, cy, x0 + w, cy], 1.8 * z, '#a98a5c', { a: 0, b: 0, wob: 0 }); }); const pulse = 1 + ph.drumT * 1.1; put(drumTop(), ringX, cy, 0, z * 0.92 * pulse); const n0 = Math.floor(ph.beatT / ph.P);
    for (let n = n0 + 5; n >= n0; n--) { const dtb = n * ph.P - ph.beatT, x = ringX + dtb * pps; if (dtb < -0.14 || n < 1 || x > x0 + w + r) continue; const used = n <= ph.claim, a = ctx.globalAlpha; ctx.globalAlpha = a * (used ? 0.35 : 1); put(shieldPic(1), x, cy, dtb * -3, (used ? 0.6 : dtb < 0.22 ? 1.12 : 1) * r / 12); ctx.globalAlpha = a; } ctx.restore();
    if (ph.fb) { const k = ph.fb.t; ctx.font = tthLilita(17 * z); const hw = ctx.measureText(ph.fb.text).width / 2; ctx.save(); ctx.globalAlpha = cl((0.7 - k) / 0.25, 0, 1); bigText(ph.fb.text, x0 + 20 + hw, y0 - 13 * z - k * 12, 17 * z, ph.fb.col, 0.8 + 0.3 * Math.min(1, k / 0.08)); ctx.restore(); }
    const gh = Math.round(32 * z), gw = Math.round(182 * z), gx = x0 + w + 10, gy = H - 10 - gh, bx = gx + gh + 4, bw = gw - gh - 14, bh = gh - 14, by = gy + 7, wv = cl(ph.water, 0, 1), hot = ph.swamped || wv > 0.8, blink = hot && Math.sin(G.clock * 14) > 0; edge(gx, gy, gw, gh, blink ? '#e8604a' : PCOL[look]); put(pail(wv > 0.3 ? 1 : 0), gx + gh / 2 + 3, gy + gh - 7, 0, z * 0.6);
    bare(c => { c.fillStyle = 'rgba(18,14,16,0.6)'; c.fillRect(bx, by, bw, bh); if (wv > 0.02) { const q = ph.swamped ? '#b84a3a' : wv > 0.8 ? '#c47a44' : wv > C1.slowFrom ? '#4b8296' : '#6fa3a8', X = bx + bw * wv, g = c.createLinearGradient(0, by, 0, by + bh); g.addColorStop(0, M(q, '#fff4d8', 0.35)); g.addColorStop(1, q); c.fillStyle = g; c.fillRect(bx, by, bw * wv, bh); Q.line(c, [bx, by + 2.4, bx + bw * wv * 0.5, by + 1.6, X, by + 2.6], 1.6, 'rgba(250,246,228,0.8)', { a: 0, b: 0, wob: 0 }); } Q.line(c, [bx + bw * C1.slowFrom, by - 2, bx + bw * C1.slowFrom, by + bh + 2], 2, '#f0e2c0', { a: 0, b: 0, wob: 0 }); Q.line(c, [bx, by, bx + bw, by, bx + bw, by + bh, bx, by + bh, bx, by], 1.4, '#120c0c', { a: 0, b: 0, wob: 0 }); });
    if (ph.swamped) text('Swamped! Bail!', bx + bw / 2, gy + gh / 2 + 0.5, 12 * z, C.paper, 'center', 'body'); else if (wv > C1.slowFrom + 0.04) text('Heavy: slow', bx + bw / 2, gy + gh / 2 + 0.5, 11 * z, C.paper, 'center', 'body');
  }
  function pictures() {
    WINTER._aur(0); WINTER._aur(1); QWater.sheet(32, FALL); QWater.veil(32, FALL);
    for (const n of NAMES) Backdrop.get(n); for (let i = 0; i < 5; i++) { strip(i); claw(i); for (let k = 0; k < 6; k++) QWater.lump(k, K[i]); } for (let k = 0; k < 6; k++) QWater.lump(k, FALL); for (let i = 0; i < 3; i++) { boltArt(i); bergArt(i); } for (let i = 0; i < 4; i++) { fogPic(i); wisp(i); } for (let i = 0; i < 4; i++) { shieldPic(i); wimpel(i); puff(-999, 0, 5, 1, 'white', i); }
    for (const f of [loopBack, loopFront, coilArt, headArt, skerry, flukes, inside, hull, steer, oarPic, rig, sailPic, rolled, nest, lampPic, drumPic, squallPic, fleet, ripple, drumTop]) f(); for (const f of [0, 1]) { pail(f); raven(f); } for (const p of ['cheer', 'point', 'idle']) leifPic(p); for (const p of ['cheer', 'point', 'idle']) for (const i of [0, 1]) crewPic(i, p); for (const p of ['cheer', 'clap', 'up', 'idle']) drummer(p); TTX.pointArt('#f0d696'); TTX.pointArt('#e0563e');
  }
  return { backdrop, sea, draw, top, hud, pictures, card };
})();
const tthVikBackdrop = st => TTHV.backdrop(st), tthVikDrawBack = st => TTHV.sea(st.ph), tthVikDraw = st => TTHV.draw(st), tthVikDrawTop = st => TTHV.top(st), tthVikHud = st => TTHV.hud(st);
