/* Pip & Bo - World 30-1 The Time Thief, era 1 "Dinosaur Asteroid": its pictures, drawn by hand (December 2026).
   The rules are in tth-dino.js; nothing here changes them. A fern forest, a drowned forest and the slope of a burning mountain
   fade into each other as the pair runs right, while the asteroid grows in the sky. Animals, plants, rock and ground come from
   World 14's pen (DPEN: js/levels/world14/dino-*.js), so the same rules hold: nothing here was made by people, everything
   stands on something and grew, broke off or rolled there. The only thing of ours is the leaf that Pip and Bo tie to a bone. */
'use strict';

// the ground of the three stretches (js/levels/world14/dino-ground.js: how a look is written)
Object.assign(DPEN.LOOKS, {
  ttJungle: { base: 'wood', col: '#6b5138', col2: '#4c3829', deep: '#1d1917', grass: '#6f8f42', grass2: '#33522f', flowers: ['#efe2b4', '#d98a5a', '#e9d9a4'] },
  ttSwamp: { base: 'wood', col: '#544a38', col2: '#3d372d', deep: '#14130f', stone: '#77745f', grass: '#8a8a48', grass2: '#4a5230', flowers: [] },
  ttSlope: { base: 'ember', col: '#5f3b38', deep: '#1c0d10', tints: ['#74463c', '#452a2e', '#7f5240'], grass: '#7d4c3f', grass2: '#35201f' },
});

const TTHD = (() => {
  const { put, glow, flame, puff, INK } = TTX, sp = TimePen.sp, TAU = Math.PI * 2, cl = clamp, Q = Quill, K14 = DrawnKit, bare = fn => DPEN.bare(fn);
  const pale = (air, fn) => c => K14.at(air, () => fn(c))(c);

  /* ---------- plants ---------- */
  // a tree fern: a trunk of old leaf stumps, its skirt of dead fronds, a crown of long arching ones and a few young ones still rolled up
  function treeFern(c, x, y, s, pal, seed) {
    const R = Brush.rng(seed * 7 + 3), P = QB.pal(Object.assign({ leaf: '#6d8a42', trunk: '#5b4636' }, pal)), bend = s * R(-0.12, 0.12), tx = x + bend, ty = y - s * 0.66; QB.limb(c, [x, y + 2, x + bend * 0.1, y - s * 0.24, x + bend * 0.5, y - s * 0.46, tx, ty], s * 0.062, s * 0.05, P.trunk, seed, { flare: 0.8 });
    const L = []; for (let i = 0; i < 16; i++) { const u = i / 16, X = x + bend * u * u, Y = y - s * 0.66 * u, w = s * 0.026; L.push([X - w, Y - s * 0.012, X, Y + s * 0.006, X + w, Y - s * 0.014]); } Q.lines(c, L, cl(s * 0.008, 0.7, 2.4), 'rgba(34,24,20,0.6)', { smooth: true, wob: 0.3, seed });
    for (let i = 0; i < 7; i++) QB.frond(c, tx, ty + s * 0.02, s * R(0.2, 0.27), 1.57 + (i - 3) * 0.36 + R(-0.1, 0.1), hexOf(qMix('#8a6a3c', P.dark, R(0, 0.5))), i, true);
    for (const [col, k, d] of [[P.deep, 1.06, 0.12], [P.dark, 1, 0], [P.mid, 0.92, 0.16], [P.lite, 0.66, 0.02]]) for (let i = 0; i < 10; i++) QB.frond(c, tx, ty, s * 0.42 * k * R(0.86, 1.1), -3.46 + i * 0.42 + d + R(-0.08, 0.08), col, i, s < 130);
    for (const d of [-0.4, 0.1, 0.5]) { const h = s * 0.13, X = tx + d * h * 0.9; Q.line(c, [tx + d * 3, ty, X, ty - h * 0.7, X + h * 0.24, ty - h, X + h * 0.3, ty - h * 0.76, X + h * 0.12, ty - h * 0.72], cl(s * 0.014, 1, 4), P.lite, { smooth: true, a: 0, b: 0.3 }); }
  }
  const lean = (c, x, y, s, k, pal) => (k % 5 === 0 ? DPEN.araucaria(c, x, y, s, { leaf: pal.leaf, trunk: pal.trunk }, k) : k % 5 === 3 ? DPEN.umbrella(c, x, y, s, { leaf: pal.leaf, trunk: pal.trunk }, k) : treeFern(c, x, y, s, pal, k));
  // a dead tree of the swamp: bare, with beards of moss on every arm
  function drowned(c, x, y, s, col, seed, moss = '#8a8c58') { DPEN.snag(c, x, y, s, col, seed); const R = Brush.rng(seed + 50); for (let i = 0; i < 9; i++) { const v = R(0.42, 0.9), d = R.sign(), X = x + d * s * R(0.04, 0.24) * (1.3 - v), Y = y - s * v; QThings.vine(c, X, Y, s * R(0.06, 0.18), R, [hexOf(qMix(moss, '#2c2f22', 0.4)), moss, hexOf(qMix(moss, '#f1e6b4', 0.3)), '#2a2c20']); } }

  /* ---------- the asteroid: a spark at first, half the sky at the end ---------- */
  const rockArt = () => sp('dAster', 236, 236, 118, 118, c => {
    const R = Brush.rng(5), q = []; for (let i = 0; i < 13; i++) { const a = i / 13 * TAU, k = 96 * R(0.87, 1.08); q.push([Math.cos(a) * k, Math.sin(a) * k, i % 3 === 0 ? 1 : 0]); } const P = DPEN.shape(q);
    DPEN.rock(c, P, '#59434a', { seed: 5, B: 34, W: 30, big: 90, bev: 5, round: 1.4, tints: ['#6d4d4a', '#43333f', '#7a5648'], warm: '#ffb070', cool: '#1a1224', over: g => {
      for (let i = 0; i < 11; i++) { const a = R(0, TAU), d = R(8, 78), r = R(7, 19), x = Math.cos(a) * d, y = Math.sin(a) * d, E = Q.path(e => e.ellipse(x, y, r, r * 0.86, a, 0, 6.3)); Q.fill(g, E, 'rgba(24,14,24,0.62)'); Q.lines(g, [[x + r * 0.2, y + r * 0.8, x + r * 0.76, y + r * 0.4, x + r * 0.9, y - r * 0.2]], 2.6, 'rgba(240,170,120,0.7)', { smooth: true, wob: 0.4, seed: i }); }
      const L = []; for (let i = 0; i < 8; i++) { let a = R(0, TAU), d = R(4, 30); const e = [Math.cos(a) * d, Math.sin(a) * d]; for (let k = 0; k < 5; k++) { d += R(10, 20); a += R(-0.35, 0.35); e.push(Math.cos(a) * d, Math.sin(a) * d); } L.push(e); } Q.lines(g, L, 6, 'rgba(120,30,14,0.85)', { a: 0.2, b: 0.4, wob: 0.8, seed: 3 }); Q.lines(g, L, 3.2, '#ee8232', { a: 0.2, b: 0.6, wob: 0.8, seed: 3 }); Q.lines(g, L, 1.2, '#ffe6a0', { a: 0.2, b: 0.6, wob: 0.8, seed: 3 });
      const h = g.createRadialGradient(-26, -26, 52, -20, -20, 128); h.addColorStop(0, 'rgba(240,130,50,0)'); h.addColorStop(0.7, 'rgba(240,130,50,0.34)'); h.addColorStop(1, 'rgba(255,220,140,0.9)'); g.fillStyle = h; g.fillRect(-118, -118, 236, 236);
    } });
  }, 1.3);
  const S0 = { d: 0, cut: 0, cx: 0 };
  function comet(x, y, r, t) {   // r: the size of the rock; it comes from the upper left, smoke and fire behind it
    const k = ctx.globalAlpha; glow(x, y, r * 5.5, '#ffb45a', 0.5); ctx.save(); ctx.translate(x, y); ctx.rotate(0.62 + Math.PI / 2 + Math.PI); for (let i = 0; i < 5; i++) { const u = (t * 0.22 + i / 5) % 1; puff(Math.sin(i * 2.4) * r * 0.4, -r * (4.4 + u * 4), r * (0.5 + u * 0.5), 0.5 * k * Math.sin(u * 3.14), 'soot', i); }
    for (let i = 0; i < 7; i++) { ctx.globalAlpha = k * 0.9; flame((i - 3) * r * 0.25, r * 0.3, r * (7.2 - Math.abs(i - 3) * 1.3), t * 1.1 + i, i, { w: 0.62 }); } ctx.restore(); ctx.globalAlpha = k; put(rockArt(), x, y, r / 96, t * 0.12);
  }
  function asteroid(t) {
    const d = S0.d, cut = S0.cut, fall = cl((cut - 1.2) / 1.5, 0, 1), x = 150 + 170 * d + (300 - 170 * d) * fall * fall, y = 112 + 46 * d + (280 - 44 * d) * fall * fall, r = (10 + 52 * d) * (1 - 0.5 * fall);
    comet(x, y, r, t);
    if (cut > 2.55) { const u = cl((cut - 2.55) / 0.9, 0, 1), q = 90 + 720 * u; for (const [m, col] of [[1.5, '#ffcf86'], [1.12, '#fff0c8'], [0.72, '#fffdf0']]) { const g = ctx.createRadialGradient(450, 400, 0, 450, 400, q * m); g.addColorStop(0, rgbaOf(col, u)); g.addColorStop(0.7, rgbaOf(col, u * 0.8)); g.addColorStop(1, rgbaOf(col, 0)); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); } }
  }

  /* ---------- the three places ---------- */
  // far runners: a flock of small two-legged ones, four steps of a run, in the colour the air leaves them
  const runner = (col, i) => sp('dRun' + col + i, 200, 118, 110, 102, c => DPEN.raptor(c, { col, belly: hexOf(qMix(col, '#efe4bc', 0.4)), feather: hexOf(qMix(col, '#8a5038', 0.35)), tip: hexOf(qMix(col, '#efe4bc', 0.5)), run: i / 4 * TAU }), 1);
  const herd = (t, col, y, n, par) => { for (let k = 0; k < n; k++) { const v = 62 + (k % 3) * 16, x = ((k * 173 + (k % 2) * 60 + t * v - S0.cx * par) % (W + 320) + W + 320) % (W + 320) - 160, s = 0.5 + (k % 3) * 0.14; put(runner(col, Math.floor(t * 9 + k * 1.3) & 3), x, y + (k % 3) * 9, s); } };
  const flyer = i => sp('dFly' + i, 150, 110, 75, 55, c => { c.scale(0.5, 0.5); DPEN.ptero(c, { flap: [-0.8, 0, 0.9, 0.2][i], col: '#6f7f7a', wing: '#b9ab86' }); }, 1);
  const flyers = (t, n, y, s) => { for (let k = 0; k < n; k++) { const x = ((k * 340 + t * (34 + k * 9) - S0.cx * 0.05) % (W + 300) + W + 300) % (W + 300) - 150, beat = Math.sin(t * 0.7 + k * 2) > 0 ? 1 : Math.floor(t * 7 + k) & 3; put(flyer(beat), x, y + k * 30 + Math.sin(t * 0.8 + k * 2) * 12, s * (0.8 + k * 0.14)); } };
  const JUN = { trunk: '#5f4a38', leaf: '#5f7f3c' };

  Backdrop.scene('ttxJungle', {
    plain: ['#6f9ca3', '#e9ddb0'], sky(c, w, h) { K14.pure(() => QB.sky(c, w, h, [[0, '#4f8496'], [0.3, '#86b2b0'], [0.56, '#cfd9bc'], [0.78, '#f3dfab'], [1, '#edc384']], { sun: [716, 190, 36, '#fbe0a0'], seed: 12 }))(); },
    clouds: { n: 6, y: [70, 220], w: [140, 340], pal: { lite: '#fff6df', mid: '#e6dcc4', dark: '#a4afa9' }, speed: 5, par: 0.03 }, liveSky: asteroid,
    layers: [
      { par: 0.05, w: 1.6, tall: 100, paint(c, w, h, R, p) {
        K14.at(0.54, () => QB.range(c, w, h, { base: 390, amp: 120, n: 9, col: '#9fb1ae', lite: '#cfd3c0', dark: '#8698a0', haze: '#dcdbbc', seed: 31 }))();
        K14.at(0.42, () => { p(w * 0.64, 300, X => DPEN.volcano(c, X, 440, 560, 268, '#9a8f86', 9, { rim: 42, lava: [], haze: '#d9d4b0', warm: '#f3dcae' })); for (const [u, tw, th, s, fl] of [[0.3, 210, 230, 12, [0.2]], [0.13, 150, 170, 4, []], [0.42, 170, 150, 7, []], [0.92, 230, 260, 15, [-0.2, 0.3]]]) p(w * u, 230, X => DPEN.bluff(c, X, 446, tw, th, '#a59c86', s, { green: '#92a274', falls: fl, haze: ['#dcdcba', 330, 446, 0.75], treeS: 0.9 })); })(); DVAL.haze(c, w, 366, 452, '#dfddb4', 0.9);
      } },
      { par: 0.12, w: 1.7, tall: 60, paint: K14.at(0.3, (c, w, h, R, p) => {
        const f = Brush.ridge(44, w, 404, 18, 3); QB.hill(c, w, h, f, { top: '#a4b57c', bot: '#aab880', rim: '#e4e0a8', tex: 'grass', seed: 3 }); p(w * 0.54, 330, X => DPEN.lake(c, X, 462, 300, 24, { top: '#efe5c0', mid: '#a9c0ac', low: '#7f9d92' }, 6));
        DVAL.strew(R, p, w, f, 40, 90, [0, 20], (X, y, i, Z) => (i % 4 === 0 ? DPEN.araucaria(c, X, y, Z(80, 150), { leaf: '#7e9670', trunk: '#8b826e' }, i) : i % 4 === 1 ? treeFern(c, X, y, Z(60, 110), { leaf: '#8aa56a', trunk: '#857a66' }, i) : QB.tree(c, X, y, Z(44, 86), { leaf: Z.pick(['#8ca272', '#99aa72', '#7f9a70']), trunk: '#857f70' }, i, 'oak'))); DVAL.haze(c, w, 400, 520, '#dcdca4', 0.4);
      }) },
      { par: 0.26, w: 1.9, tall: 220, paint: K14.at(0.16, (c, w, h, R, p) => {
        const f = Brush.ridge(38, w, 440, 20, 3); QB.hill(c, w, h, f, { top: '#839a50', bot: '#5f7c44', rim: '#d9db88', tex: 'grass', seed: 5 }); DVAL.strew(R, p, w, f, 4, 150, [6, 18], (X, y, i, Z) => { const tw = Z(40, 62), d = i & 1 ? 1 : -1; DPEN.giant(c, X, y, tw, 720, { col: Z.pick(['#86705a', '#7c6852']), seed: i + 5, moss: '#84985a' }); DPEN.bough(c, X + d * tw * 0.3, y - 400, X + d * Z(110, 160), y - Z(420, 460), tw * 0.32, '#7c6852', { leaf: '#83985a', seed: i * 3, vines: 2, l: 6 }); });
        DVAL.strew(R, p, w, f, 15, 160, [6, 30], (X, y, i, Z) => lean(c, X, y, Z(150, 250), i + 1, { trunk: '#73604a', leaf: Z.pick(['#74904c', '#829a50', '#6a864a']) }), 20); DVAL.strew(R, p, w, f, 30, 60, [10, 70], (X, y, i, Z) => QB.fern(c, X, y, Z(30, 60), { leaf: Z.pick(['#7d9650', '#8ba356', '#6d8848']) }, i), 40);
      }) },
      { par: 0.48, w: 2, tall: 200, paint: K14.at(0.03, (c, w, h, R, p) => {
        const f = Brush.ridge(57, w, 484, 14, 3); QB.hill(c, w, h, f, { top: '#64803a', bot: '#374f2e', rim: '#c4cc6c', tex: 'grass', seed: 8 }); DVAL.strew(R, p, w, f, 6, 190, [6, 18], (X, y, i, Z) => treeFern(c, X, y, Z(230, 330), { trunk: '#5b4636', leaf: Z.pick(['#64823a', '#56733a']) }, i + 9));
        p(w * 0.36, 180, X => { c.save(); c.translate(X, f(w * 0.36) + 22); c.rotate(-0.05); DPEN.fallen(c, 300, 50, 4, { moss: '#6c8440' }); c.restore(); });
        DVAL.strew(R, p, w, f, 24, 110, [4, 26], (X, y, i, Z) => (i % 5 === 0 ? DPEN.cycad(c, X, y, Z(74, 110), { leaf: '#5d7836' }, i + 2) : i % 5 === 2 ? DPEN.horsetail(c, X, y, Z(80, 130), { stem: '#5f7446', leaf: '#6d843c' }, i) : QB.fern(c, X, y, Z(40, 80), { leaf: Z.pick(['#546f34', '#6a843a', '#486232']) }, i)), 9);
      }) },
    ],
    live(t, k, at) {
      if (k === 0) { flyers(t, 3, 96, 0.8); const q = at(Math.round(W * 1.6) * 0.64, 172); if (q.on) TTX.plume(t, q.x, q.y, 0.8, 'steam', 7, -0.8); }
      if (k === 1) for (const [u, s, d, f] of [[0.44, 0.74, 0, 1], [0.58, 0.9, 2, -1], [0.68, 0.62, 4, 1]]) { const q = at(Math.round(W * 1.7) * u, 452); if (!q.on) continue; const n = Math.sin(t * 0.4 + d) * 7; ctx.save(); ctx.translate(q.x, q.y); ctx.scale(q.s * f, q.s); DINO.bronto(ctx, 62 * s, { col: '#93a084', belly: '#cfcba0', spot: '#7f8c72', t: t + d, neck: [[46, -86, 22], [84, -118, 15], [106 + n * 0.5, -166, 11], [128 + n, -206 + n * 0.6, 9.5]] }); ctx.restore(); }
      if (k === 2) { herd(t, '#738a56', 452, 5, 0.3); ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 4; i++) { const q = at(150 + i * 400, 0); if (q.on) DVAL.shaft(q.x, -10, 44 + i % 2 * 30, H * 0.8, -0.42, '#f6e8b0', 0.13 + 0.03 * Math.sin(t * 0.5 + i * 2)); } ctx.restore(); }
    },
  });

  Backdrop.scene('ttxSwamp', {
    plain: ['#6a716a', '#e0bb78'], sky(c, w, h) { K14.pure(() => QB.sky(c, w, h, [[0, '#4a5a5e'], [0.3, '#7f8672'], [0.56, '#c2ac74'], [0.78, '#e7bd74'], [1, '#d99a58']], { sun: [716, 226, 34, '#f6cf84'], seed: 19 }))(); },
    clouds: { n: 8, y: [60, 210], w: [220, 460], pal: { lite: '#ecd09a', mid: '#ab9a78', dark: '#676a62' }, speed: 9, par: 0.03 }, liveSky: asteroid,
    layers: [
      { par: 0.05, w: 1.6, tall: 60, paint(c, w, h, R, p) { K14.at(0.42, () => QB.range(c, w, h, { base: 396, amp: 96, n: 9, col: '#8f8c78', lite: '#c4b48a', dark: '#747a70', haze: '#d8b878', seed: 14 }))(); K14.at(0.26, () => p(w * 0.62, 320, X => DPEN.volcano(c, X, 434, 640, 306, '#7e6a5e', 4, { rim: 50, lava: [[-0.26, 0.5, 0.8], [0.2, 0.7, 0.9]], haze: '#cba66c', warm: '#f2c88a' })))(); DVAL.haze(c, w, 356, 446, '#d9b674', 0.9); } },
      { par: 0.12, w: 1.7, paint: K14.at(0.26, (c, w, h, R, p) => {
        const f = Brush.ridge(16, w, 402, 14, 3); QB.hill(c, w, h, f, { top: '#94905e', bot: '#9d9560', rim: '#dcc684', tex: 'grass', seed: 3 }); for (const [u, rx] of [[0.16, 190], [0.48, 250], [0.82, 200]]) p(w * u, 260, X => DPEN.lake(c, X, 462, rx, 18, { top: '#e6c683', mid: '#96855c', low: '#615a48' }, Math.round(u * 10) + 2));
        DVAL.strew(R, p, w, f, 36, 90, [0, 30], (X, y, i, Z) => (i % 3 === 0 ? drowned(c, X, y, Z(80, 140), '#847860', i, '#97925e') : i % 3 === 1 ? DPEN.araucaria(c, X, y, Z(80, 130), { leaf: '#7f8058', trunk: '#80745c' }, i) : QB.tree(c, X, y, Z(46, 84), { leaf: Z.pick(['#8c8a58', '#9a935a']), trunk: '#80745c' }, i, 'willow'))); DVAL.haze(c, w, 400, 520, '#d8b978', 0.45);
      }) },
      { par: 0.26, w: 1.9, tall: 120, paint: K14.at(0.13, (c, w, h, R, p) => {
        const f = Brush.ridge(36, w, 444, 12, 3); QB.hill(c, w, h, f, { top: '#7a7a44', bot: '#4c5434', rim: '#cdb268', tex: 'grass', seed: 5 }); for (const [u, rx] of [[0.1, 170], [0.36, 210], [0.66, 230], [0.92, 170]]) p(w * u, 240, X => DPEN.lake(c, X, 500, rx, 20, { top: '#d7b46c', mid: '#6f6646', low: '#38372e' }, Math.round(u * 20) + 3));
        p(w * 0.66, 210, X => DPEN.bones(c, X, f(w * 0.66) + 18, 176)); DVAL.strew(R, p, w, f, 12, 150, [2, 20], (X, y, i, Z) => drowned(c, X, y, Z(170, 270), Z.pick(['#5f5444', '#6a5c48', '#544c40']), i + 7)); DVAL.strew(R, p, w, f, 30, 60, [8, 70], (X, y, i, Z) => (i % 3 ? QB.reeds(c, X, y, Z(30, 58), { leaf: '#7d7a42' }, i) : QB.fern(c, X, y, Z(26, 50), { leaf: '#74763e' }, i)), 40);
      }) },
      { par: 0.48, w: 2, tall: 80, paint: K14.at(0.02, (c, w, h, R, p) => {
        const f = Brush.ridge(53, w, 488, 10, 3); QB.hill(c, w, h, f, { top: '#5f6236', bot: '#2b3324', rim: '#b99f58', tex: 'grass', seed: 8 }); DVAL.strew(R, p, w, f, 5, 200, [6, 16], (X, y, i, Z) => drowned(c, X, y, Z(280, 370), Z.pick(['#4a4034', '#3f382f']), i + 31, '#6f7446')); p(w * 0.5, 170, X => { c.save(); c.translate(X, f(w * 0.5) + 20); c.rotate(0.04); DPEN.fallen(c, 280, 46, 9, { moss: '#6a7040' }); c.restore(); });
        DVAL.strew(R, p, w, f, 30, 80, [2, 30], (X, y, i, Z) => (i % 4 === 0 ? DPEN.horsetail(c, X, y, Z(80, 140), { stem: '#5a6238', leaf: '#6d7038' }, i) : i % 4 === 1 ? QB.rock(c, X, y, Z(26, 54), { mid: '#5d5a48', moss: '#6c7440' }, i) : QB.reeds(c, X, y, Z(44, 86), { leaf: Z.pick(['#5f6434', '#74733a']) }, i)), 9);
      }) },
    ],
    live(t, k, at) {
      if (k === 0) { flyers(t, 2, 130, 0.9); const q = at(Math.round(W * 1.6) * 0.62, 128); if (q.on) TTX.plume(t, q.x, q.y, 1.3, 'ash', 9, -0.8); }
      if (k === 1) { const q = at(Math.round(W * 1.7) * 0.48, 470); if (q.on) { const n = Math.sin(t * 0.4) * 7; ctx.save(); ctx.translate(q.x, q.y); ctx.scale(-q.s, q.s); DINO.bronto(ctx, 64, { col: '#8d8866', belly: '#c9b682', spot: '#777356', t, neck: [[46, -86, 22], [84, -118, 15], [116 + n * 0.5, -150, 11], [146 + n, -170 + n * 0.6, 9.5]] }); ctx.restore(); } }
      if (k === 2) { herd(t, '#6c6844', 470, 4, 0.3); for (const x of [180, 690, 1250, 1700]) { const q = at(x, 498); if (q.on) DVAL.steam(t, q.x, q.y, 1.5, '#efe0b4', x); } }
    },
  });

  Backdrop.scene('ttxVolcano', {
    plain: ['#33283a', '#d07a48'], sky(c, w, h) { K14.pure(() => QB.sky(c, w, h, [[0, '#201c2c'], [0.28, '#432a3a'], [0.54, '#8a4440'], [0.78, '#cf7444'], [1, '#eeb066']], { stars: 40, seed: 83 }))(); },
    liveSky(t) { DRIFT(t); asteroid(t); },
    layers: [
      { par: 0.05, w: 1.7, tall: 120, paint(c, w, h, R, p) { K14.at(0.3, () => QB.range(c, w, h, { base: 430, amp: 110, n: 10, col: '#6b444c', lite: '#a8655a', dark: '#45303e', haze: '#c4744c', seed: 86 }))(); K14.at(0.12, () => p(w * 0.6, 460, X => DPEN.volcano(c, X, 470, 900, 400, '#543a3a', 8, { rim: 84, lava: [[-0.5, 0.8, 0.9], [-0.18, 1, 1.4], [0.2, 0.9, 1], [0.54, 1, 1.2]], haze: '#a8583c', warm: '#ee9f60' })))(); DVAL.haze(c, w, 400, 490, '#c4704a', 0.75); } },
      { par: 0.14, w: 1.7, tall: 40, paint: K14.at(0.16, (c, w, h, R, p) => {
        const f = Brush.ridge(87, w, 438, 26, 3); QB.hill(c, w, h, f, { top: '#74463f', bot: '#8a4c3c', rim: '#eaa060', tex: 'sand', seed: 3 }); for (const [u, s] of [[0.2, 1], [0.55, 2], [0.84, 3]]) p(w * u, 200, X => { const Z = Brush.rng(s), y = f(w * u), q = [X, y + 6]; let x = X; for (let i = 1; i < 7; i++) { x += Z(-34, 40); q.push(x, y + 6 + i * 15); } DPEN.lavaLine(c, q, 7); });
        DVAL.strew(R, p, w, f, 26, 80, [0, 18], (X, y, i, Z) => (i % 3 === 0 ? DPEN.araucaria(c, X, y, Z(90, 140), { leaf: '#4c343a', trunk: '#35262c' }, i) : DPEN.snag(c, X, y, Z(60, 110), '#3c2a30', i)));
      }) },
      { par: 0.29, w: 1.9, tall: 60, paint: K14.at(0.06, (c, w, h, R, p) => {
        const f = Brush.ridge(89, w, 468, 20, 3); QB.hill(c, w, h, f, { top: '#57363a', bot: '#38242c', rim: '#e28a4c', tex: 'sand', seed: 5 }); DVAL.strew(R, p, w, f, 10, 160, [4, 18], (X, y, i, Z) => (i % 3 === 2 ? DPEN.spire(c, X, y + 6, y - Z(100, 180), Z(80, 130), '#4c3034', i, { warm: '#f0934c', cool: '#1a1018' }) : DPEN.snag(c, X, y, Z(170, 240), '#2c1e24', i + 5))); DVAL.strew(R, p, w, f, 16, 60, [6, 40], (X, y, i, Z) => QB.rock(c, X, y, Z(18, 48), { mid: '#54383a' }, i), 20);
      }) },
      { par: 0.5, w: 2, tall: 40, paint: K14.at(0.01, (c, w, h, R, p) => {
        const f = Brush.ridge(91, w, 500, 14, 3); QB.hill(c, w, h, f, { top: '#3f272e', bot: '#1c121a', rim: '#dc7c42', tex: 'sand', seed: 8 }); DVAL.strew(R, p, w, f, 12, 150, [3, 16], (X, y, i, Z) => (i % 4 === 0 ? DPEN.cycad(c, X, y, Z(80, 120), { leaf: '#46323a', trunk: '#3a282a', cone: '#8a4a30' }, i) : i % 4 === 1 ? DPEN.snag(c, X, y, Z(190, 280), '#22161c', i + 9) : i % 4 === 2 ? QB.rock(c, X, y, Z(44, 88), { mid: '#4a3034' }, i) : DPEN.spire(c, X, y + 6, y - Z(70, 130), Z(66, 100), '#38242a', i, { warm: '#e8843f', cool: '#120a10' })));
      }) },
    ],
    live(t, k, at) {
      if (k === 0) { const q = at(Math.round(W * 1.7) * 0.6, 74); if (q.on) { TTX.plume(t, q.x, q.y, 1.7, 'ember', 9, 1); DPEN.burst(t, q.x, q.y + 6, 1, 1.35 * q.s); } }
      if (k === 1) for (const x of [210, 700, 1190, 1520]) { const q = at(x, 436); if (q.on) for (let i = 0; i < 3; i++) flame(q.x + (i - 1) * 13, q.y + 10, 40 + (i & 1) * 22, t + i, i + x); }
      if (k === 2) { herd(t, '#4a2f34', 480, 5, 0.3); for (const x of [330, 980, 1500]) { const q = at(x, 470); if (q.on) for (let i = 0; i < 5; i++) flame(q.x + (i - 2) * 17, q.y + 16, 96 - Math.abs(i - 2) * 24, t + i * 0.7, i + x); } }
      if (k === 3) DVAL.embers(t, 34, [255, 150, 70], 0.55);
    },
  });
  const DRIFT = DPEN.drift('ttv', { n: 8, y: [70, 210], w: [220, 480], pal: { lite: '#b56e5c', mid: '#5f424a', dark: '#2b2434' }, speed: 10, par: 0.03 });

  function backdrop(st) {
    const ph = st.ph, cam = st.cam, c = ph.c; if (!c) return false; const x = cam.x + W / 2; S0.d = cl(x / c.nest.x, 0, 1); S0.cut = st.cut && ph.end ? st.cut.t : 0; S0.cx = cam.x; const b1 = c.spans[0].x1, b2 = c.spans[1].x1, a = cl((x - b1 + 250) / 500, 0, 1), b = cl((x - b2 + 250) / 500, 0, 1);
    TTX.back(b > 0 ? [['ttxSwamp', b < 1 ? 1 : 0], ['ttxVolcano', b]] : [['ttxJungle', a < 1 ? 1 : 0], ['ttxSwamp', a]], cam.x, -cam.y);
    const L = (p, q, r, u, w) => p + (u < 1 ? (q - p) * u : (r - q) * w), m = (p, q, r) => (b > 0 ? Brush.mix(q, r, b) : Brush.mix(p, q, a));
    Lumen.look({ day: L(1, 0.95, 0.86, a, b), dayCol: m('#ffffff', '#fff2d8', '#ffe2d0'), sun: [S0.d > 0.5 ? 240 : 716, 170], sunCol: m('#fff2c0', '#ffd88a', '#ff9a5a'), rays: L(0.24, 0.2, 0.14, a, b), mist: L(0.08, 0.14, 0.08, a, b), mistY: 420, mistCol: m('#f0f2d8', '#ead09a', '#7a3a4a'), haze: 0.04, bloom: 0.16, sat: 1.04, deep: 0.14, shadowTint: m('#2a4440', '#30303a', '#2a0c2c'), lightTint: m('#fff6dc', '#ffe8b8', '#ffd0a0'), vignette: L(0.2, 0.26, 0.32, a, b) });
    return true;
  }

  /* ---------- the land: pieces between the pits and ledges, one look per stretch ---------- */
  const LOOKS = ['ttJungle', 'ttSwamp', 'ttSlope'];
  function build(ph) {
    const c = ph.c, K = TTHDINO, cut = [], n = { x: c.nest.x };
    for (const o of c.obs) { if (tthDinoPit(o)) cut.push([o.x0, o.x1, 'pit']); else if (o.kind === 'ledge') cut.push([o.x0, o.x0, 'ledge']); } cut.push([c.spans[0].x1, c.spans[0].x1, 'look'], [c.spans[1].x1, c.spans[1].x1, 'look']); cut.sort((a, b) => a[0] - b[0]);
    const fine = x => { const i = tthDinoCellOf(c, x), y = c.h0[i], u = (x - tthDinoCellX(c, i)) / K.cell - 0.5, j = cl(i + Math.sign(u), 0, c.h0.length - 1), z = c.h0[j]; return Math.abs(z - y) < K.stepUp ? y + (z - y) * Math.abs(u) : y; };
    const list = []; let x0 = c.X0 - 60, side = 'open'; const busy = x => c.obs.some(o => x > o.x0 - 36 && x < o.x1 + 36) || c.flags.some(f => Math.abs(f.x - x) < 40) || Math.abs(x - n.x) < 130;
    const add = (a, b, L, R) => { const k = c.spans.findIndex(s => (a + b) / 2 < s.x1), kk = k < 0 ? 2 : k, lo = a + 2, hi = b - 2, over = R === 'ledge' ? 24 : R === 'open' ? 200 : 0; list.push({ id: 'dino' + list.length, look: DPEN.lookOf(LOOKS[kk]), x0: a, x1: b + over, from: L === 'look' ? a : -Infinity, to: R === 'look' ? b : Infinity, depth: 330, f: x => fine(cl(x, lo, hi)), deco: (g, x, y, h) => { if (x > b - 14 || busy(x) || Math.abs(fine(x - 9) - fine(x + 9)) > 7) return; deco(g, x, y + 1, h, kk); } }); };
    for (const [a, b, kind] of cut) { add(x0, a, side, kind); x0 = b; side = kind === 'look' ? 'look' : 'cut'; } add(x0, c.xMax + 60, side, 'open');
    // what grows behind the way: every 130 px or so, where nothing else stands
    const G0 = ph.grove = []; for (let i = 0, x = c.X0 + 60; x < c.xMax; i++) { const h = hash(i, 977); x += 78 + h % 120; const k = Math.max(0, c.spans.findIndex(s => x < s.x1)), kk = x > c.spans[1].x1 ? 2 : k; if (c.obs.some(o => x > o.x0 - 52 && x < o.x1 + 52) || c.flags.some(f => Math.abs(f.x - x) < 80) || Math.abs(x - n.x - 90) < 330 || Math.abs(fine(x - 16) - fine(x + 16)) > 9) continue; G0.push({ x, y: fine(x) + 5, k: kk, v: h % 7, f: h & 8 ? -1 : 1, s: 0.8 + (h % 41) / 100 }); }
    return TTX.land(list);
  }
  function deco(c, x, y, h, k) {
    const s = h % 97, R = Brush.rng(h % 9973); c = Q.raw(c); K14.pure(() => {
      if (k < 2) { const L = k ? ['#7d7c40', '#6a6c3a', '#8c8848'] : ['#66853c', '#7a9444', '#55763c']; if (s % 5 < 2) QB.fern(c, x, y + 2, R(18, 34), { leaf: L[s % 3] }, s); else if (s % 13 === 2) QB.rock(c, x, y + 4, R(12, 22), { mid: k ? '#77705a' : '#8f8672', moss: L[1] }, s); else if (s % 17 === 3) DPEN.bones(c, x, y + 1, 26); else if (s % 11 === 4) QB.mushroom(c, x, y + 1, R(11, 17), { cap: k ? '#a8843c' : '#a9583a' }, s); else if (s % 7 === 5) (k ? QB.reeds : DPEN.horsetail).call(k ? QB : DPEN, c, x, y + 1, R(26, 38), k ? { leaf: L[0] } : { stem: '#65794a', leaf: '#75893f' }, s); else if (s % 7 === 6) QLand.tuft(c, x, y + 1, 13, ['#3f5630', L[0], L[1]], h); }
      else { if (s % 5 === 0) QB.rock(c, x, y + 4, R(14, 28), { mid: '#5a3a3c' }, s); else if (s % 17 === 3) DPEN.bones(c, x, y + 1, 28); else if (s % 9 === 4) DPEN.snag(c, x, y + 2, R(28, 40), '#2a1b20', s); if (s % 4 === 1) { let q = x, z = y + 9; const P = [q, z]; for (let i = 0; i < 6; i++) { q += R(-9, 9); z += R(9, 19); P.push(q, z); } DPEN.lavaLine(c, P, 2.6); } }
    })();
  }
  // seven plants for each stretch
  const plant = (k, v) => sp('dGrow' + k + v, 340, 350, 170, 334, c => K14.at(k === 2 ? 0.1 : 0.15, () => {
    if (k === 2) { if (v < 3) DPEN.snag(c, 0, 0, [170, 210, 130][v], '#35232a', v + 2); else if (v === 3) DPEN.snag(c, 0, 0, 240, '#2e1e24', 9); else if (v === 4) { DPEN.araucaria(c, 0, 0, 190, { leaf: '#4c343a', trunk: '#35262c' }, 5); QB.rock(c, 40, 4, 30, { mid: '#5a3c3e' }, 4); } else if (v === 5) DPEN.cycad(c, 0, 0, 92, { leaf: '#54393c', trunk: '#3a282a', cone: '#8a4a30' }, 3); else QB.rock(c, 0, 4, 66, { mid: '#5a3c3e' }, 4); return; }
    const J = k ? { trunk: '#65563f', leaf: '#7c7e42' } : { trunk: '#66503c', leaf: ['#688a3e', '#77954a', '#5c7d3c'][v % 3] };
    if (k === 1 && v < 3) drowned(c, 0, 0, [230, 180, 260][v], '#5b5040', v + 3, '#84854c'); else if (v < 3) treeFern(c, 0, 0, [220, 170, 270][v], J, v + 2); else if (v === 3) DPEN.cycad(c, 0, 0, 104, { leaf: J.leaf }, 4); else if (v === 4) DPEN.horsetail(c, 0, 0, 150, { stem: k ? '#666a40' : '#65794a', leaf: J.leaf }, 5); else if (v === 5) DPEN.araucaria(c, 0, 0, 210, { leaf: k ? '#6c6e40' : '#5f7a46', trunk: J.trunk }, 6); else { QB.rock(c, 6, 4, 62, { mid: '#87806a', moss: J.leaf }, 7); QB.fern(c, -34, 4, 46, { leaf: J.leaf }, 3); }
  })(), 1.2);

  /* ---------- the things in the way ---------- */
  // a rockfall: three blocks that came down the hill and wedged on top of each other
  const boulder = (w, h, k) => sp('dRocks' + w + '|' + h + '|' + k, w + 90, h + 50, w / 2 + 45, h + 30, c => {
    const col = ['#8b8372', '#77705c', '#5c4142'][k], R = Brush.rng(k + 11), G = ['#6c8a40', '#7f8042', undefined][k], blk = (x, y, bw, bh, s, turn) => { const q = [[-0.5, -0.05], [-0.46, -0.6], [-0.3, -0.96], [0.12, -1.02], [0.42, -0.84], [0.52, -0.36], [0.46, -0.02]].map(([a, b], i) => [x + (a + R(-0.03, 0.03)) * bw, y + (b + R(-0.03, 0.03)) * bh, i & 1 ? 0 : 1]); c.save(); c.translate(x, y); c.rotate(turn); c.translate(-x, -y); DPEN.rock(c, DPEN.shape(q), col, { seed: s + k * 5, B: 20, W: 26, big: 60, bev: 3, round: 1.1, tints: k === 2 ? ['#74463c', '#432c34', '#80553f'] : ['#9d9078', '#6f6a5e', '#a5916c'], moss: G, much: 0.34, over: k < 2 ? undefined : g => { const L = []; for (let i = 0; i < 3; i++) { let X = x + R(-0.3, 0.3) * bw, Y = y - R(0.1, 0.8) * bh; const e = [X, Y]; for (let j = 0; j < 4; j++) { X += R(-10, 12); Y += R(5, 13); e.push(X, Y); } L.push(e); } Q.lines(g, L, 4.6, 'rgba(120,30,14,0.8)', { wob: 0.6 }); Q.lines(g, L, 2, '#f09a3e', { wob: 0.6 }); } }); c.restore(); };
QB.shadow(c, 0, 2, w * 0.72, 0.36); blk(w * 0.34, 2, w * 0.7, h * 0.66, 7, 0.1); blk(-w * 0.12, 3, w * 0.86, h * 1.0, 1, 0.045); blk(-w * 0.46, 4, w * 0.44, h * 0.36, 5, -0.12); for (const [x, r] of [[-w * 0.62, 15], [w * 0.6, 18], [w * 0.38, 11]]) QB.rock(c, x, 6, r, { mid: col, moss: G }, r + k);
    if (k < 2) { for (const [x, y, s, i] of [[-w * 0.5, -h * 0.33, 24, 1], [w * 0.5, -h * 0.6, 24, 2], [-w * 0.1, -h * 0.97, 20, 3]]) QB.fern(c, x, y, s, { leaf: G }, i); for (const x of [-0.3, 0, 0.4]) QThings.vine(c, x * w, -h * (x > 0.3 ? 0.58 : 0.9), R(26, 48), R, ['#4f6a36', G, '#a3b05c', '#2f3a22']); }
  }, 1.7);
  const log = (w, h, k) => sp('dLog' + w + '|' + h + '|' + k, w + 90, h + 70, w / 2 + 45, h + 50, c => { DPEN.log(c, w / 2 - 4, h, k + 3, k === 2 ? { col: '#3f2c2c', moss: 0 } : { moss: k ? '#84823f' : '#6f8c42', ferns: 3 }); if (k === 2) { const R = Brush.rng(4), L = []; for (let i = 0; i < 6; i++) { const x = R(-w * 0.4, w * 0.2), y = -R(8, h - 8); L.push([x, y, x + 10, y + R(-3, 3), x + R(18, 30), y + R(-3, 3)]); } Q.lines(c, L, 3.4, 'rgba(130,34,14,0.8)', { wob: 0.5 }); Q.lines(c, L, 1.5, '#f2a044', { wob: 0.5 }); } }, 1.7);
  const meteorRock = (w, h) => sp('dMet' + w + '|' + h, w + 70, h + 60, w / 2 + 35, h + 34, c => { QB.shadow(c, 0, 2, w * 0.8, 0.4); c.save(); c.translate(0, -h * 0.46); DPEN.fireRock(c, h * 0.56, 4); c.restore(); for (const [x, r] of [[-w * 0.52, 12], [w * 0.5, 15], [w * 0.2, 9]]) { c.save(); c.translate(x, -r * 0.4); DPEN.fireRock(c, r, r); c.restore(); } }, 1.7);
  // where one came down: scorched ground, clods thrown out round it
  const crater = () => sp('dCrater', 130, 46, 65, 20, c => { const R = Brush.rng(8), E = TimePen.oval(0, 3, 48, 8); Q.fill(c, E, 'rgba(26,14,18,0.72)'); Q.shade(c, E, '#120a10', { seed: 2, k: 0.7, a: 0.6 }); Q.lines(c, [[-30, 3, -8, 6, 14, 5, 32, 2], [-18, 0, 4, 2, 24, 0]], 1.8, '#d9702e', { wob: 0.8, a: 0.2, b: 0.4 }); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; QB.rock(c, Math.cos(a) * 50 * R(0.9, 1.08), 7 + Math.sin(a) * 7, R(5, 10), { mid: '#54383a' }, i); } }, 1.6);
  function cracks(cx, cy, w, h, k) {
    if (k <= 0) return; const n = Math.ceil(k * 6), L = []; for (let q = 0; q < n; q++) { const a = q * 2.4 + 0.6, l = (0.28 + 0.2 * (q % 3)) * Math.min(w, h) * (0.7 + k * 0.6), x = cx + Math.cos(a) * l * 0.5 + 4, y = cy + Math.sin(a) * l * 0.5; L.push([cx, cy, x, y, cx + Math.cos(a + 0.35) * l, cy + Math.sin(a + 0.35) * l], [x, y, cx + Math.cos(a - 0.6) * l * 0.85, cy + Math.sin(a - 0.6) * l * 0.85]); }
    bare(c => { Q.lines(c, L.map(q => q.map(v => v + 1.4)), 2, 'rgba(255,240,206,0.6)', { a: 0, b: 0.7, wob: 0.7, seed: 4 }); Q.lines(c, L, 4.4, 'rgba(20,12,16,0.92)', { a: 0, b: 0.8, wob: 0.7, seed: 4 }); });
  }

  /* ---------- the baby triceratops ---------- */
  const TRI = { col: '#b98a55', frill: '#a85f45', belly: '#e2cfa2' };
  const napArt = () => sp('dTriNap', 190, 110, 100, 96, c => {   // asleep on its belly, legs tucked in, the chin on the ground. It looks to the left
    c.scale(-0.8, 0.8); QB.shadow(c, 0, 2, 70, 0.34); c.save(); c.translate(0, 13); DPEN.trikeBody(c, TRI.col, TRI.belly); c.restore(); for (const [x, y, a, w] of [[-24, -14, 0.5, 1.15], [15, -11, -0.3, 0.9]]) { c.save(); c.translate(x, y); c.rotate(a); DPEN.trikeThigh(c, TRI.col, w); c.restore(); } for (const [x, a] of [[-12, 1.5], [27, 1.45]]) { c.save(); c.translate(x, -3); c.rotate(a); c.scale(0.8, 0.8); DPEN.trikeShank(c, TRI.col); c.restore(); }
    c.save(); c.translate(36, -18); c.rotate(0.3); c.scale(1.12, 1.12); DPEN.trikeHead(c, TRI.col, TRI.frill, TRI.belly, 'shut'); c.restore();
  }, 1.9);
  function nap(st, o, t) {
    const cam = st.cam, w = o.x1 - o.x0, run = o.gone ? o.runT || 0 : -1; let x = (o.x0 + o.x1) / 2, y = o.base, hop = 0;
    if (run >= 0) { hop = run < 0.35 ? Math.sin(run / 0.35 * Math.PI) * 30 : 0; x += Math.max(0, run - 0.3) * 250; if (x > cam.x + W + 140) return; y = tthDinoG0(st.ph, x); TTX.shade(x, y, w); ctx.save(); ctx.translate(x, y - hop); ctx.scale(run < 0.2 ? -0.8 : 0.8, 0.8); DINO.trike(ctx, Object.assign({ run: run < 0.35 ? 0.6 : run * 15, t, mood: run < 0.6 ? 'wow' : '' }, TRI)); ctx.restore(); return; }
    const br = Math.sin(t * 2) * 0.018; ctx.save(); ctx.translate(x + 4, y + 2); ctx.scale(1 - br * 0.5, 1 + br); blitSprite(napArt(), 0, 0); ctx.restore();
    for (let n = 0; n < 3; n++) { const u = (t * 0.4 + n / 3) % 1; ctx.globalAlpha = Math.min(1, u * 4) * (1 - u); text('z', x - 38 - u * 18 + Math.sin(u * 6) * 5, y - 58 - u * 40, 15 + n * 5, '#fbf3dc', 'center'); ctx.globalAlpha = 1; } if (st.ph.gate === o) TTX.pips(x + 12, o.top - 26, 1, 1, PCOL[1 - Math.max(0, tthDinoHolder(st.ph))]);
  }

  /* ---------- pits and the bridge of vines ---------- */
  const PIT = [['#4a3829', 'tar'], ['#3f382b', 'tar'], ['#4a2c2c', 'lava']];
  const pitWall = (w, k) => sp('dPit' + w + k, w + 16, 100, w / 2 + 8, -5, c => { DPEN.wall(c, [-w / 2 - 7, 6, w + 14, 96], DPEN.beds({ B: 26, W: 30, big: 90, bev: 3, seed: 9 + k }), PIT[k][0], { seed: 9 + k, tints: k === 2 ? ['#5f3a34', '#3a2428', '#6a4236'] : ['#5a4634', '#3a2f26', '#66523a'] }); const g = c.createLinearGradient(0, 0, 0, 60); g.addColorStop(0, 'rgba(12,8,12,0.74)'); g.addColorStop(1, k === 2 ? 'rgba(180,70,24,0.45)' : 'rgba(12,8,12,0.5)'); c.fillStyle = g; c.fillRect(-w / 2 - 8, 5, w + 16, 98); }, 1.2);
  const goldStep = w => sp('dGold' + w, w + 24, 96, w / 2 + 12, 10, c => { const R = Brush.rng(6), q = [[-w / 2, 0, 1], [-w / 4, -1], [w / 4, 0], [w / 2, 0, 1], [w / 2 - 6, 30], [w / 2 - 14, 78, 1], [-w / 2 + 12, 78, 1], [-w / 2 + 4, 34]]; DPEN.rock(c, DPEN.shape(q), '#a8823e', { seed: 5, B: 20, W: 24, big: 60, bev: 3, round: 0.9, tints: ['#c9a04c', '#8a6630', '#d8b45c'], over: g => { const L = []; for (let i = 0; i < 9; i++) { let x = R(-w / 2, w / 2), y = R(0, 40); const e = [x, y]; for (let k = 0; k < 4; k++) { x += R(-10, 12); y += R(3, 12); e.push(x, y); } L.push(e); } Q.lines(g, L, 3, 'rgba(110,70,20,0.8)', { wob: 0.6 }); Q.lines(g, L, 1.6, '#ffe490', { wob: 0.6 }); } }); }, 1.7);
  function pit(st, o, t) {
    const K = TTHDINO, w = Math.round(o.x1 - o.x0), y = o.base, lava = o.k === 2, sy = y + 28, m = (o.x0 + o.x1) / 2; put(pitWall(w, o.k), m, y); TTX.pool(o.x0 - 14, o.x1 + 14, sy, 300, PIT[o.k][1], st.cam);
    for (let n = 0; n < Math.round(w / 46); n++) { const u = (t * 0.55 + hash(n, Math.round(o.x0)) % 100 / 100) % 1, bx = o.x0 + 16 + hash(Math.round(o.x0), n) % Math.max(1, w - 32); if (u < 0.8) bare(c => { const r = 2 + u * 6, by = sy + 9 - u * 9, P = Q.path(g => g.arc(bx, by, r, 0, TAU)); Q.fill(c, P, lava ? '#e98436' : '#3a2f2a'); Q.lines(c, [[bx - r * 0.5, by - r * 0.5, bx, by - r * 0.8, bx + r * 0.6, by - r * 0.4]], 1.3, lava ? '#fff0b4' : '#c9a57a', { smooth: true, wob: 0 }); Q.ink(c, P, 1, lava ? '#6a1c10' : '#120d0c', { wob: 0 }); }); }
    if (lava) { Lumen.lamp(m, sy, w * 1.1 + 60, '#ff7a3a', 0.8); if (w > 180) Lumen.warp(o.x0, y - 120, w, 120, 0.6, 'heat'); for (let i = 0; i < 3; i++) flame(o.x0 + w * (0.22 + i * 0.28), sy + 4, 18 + 8 * Math.sin(t * 2 + i * 2), t + i, i); } else for (let i = 0; i < 2; i++) DVAL.steam(t, o.x0 + w * (0.3 + i * 0.4), sy, 0.7, '#d9cfae', i + Math.round(o.x0) % 7);
    if (o.stone) put(goldStep(w - 2 * K.stoneGap), m, y);
  }
  const step = i => sp('dStep' + i, 48, 24, 24, 12, c => DPEN.step(c, i), 1.9), stake = i => sp('dStake' + i, 80, 100, 40, 84, c => DPEN.stake(c, i), 1.8);
  // a loop of vine round the stake: what the clearer takes hold of, and (tied) the knot that keeps the bridge up
  const knot = on => sp('dKnot' + on, 40, 40, 20, 16, c => { for (const [w, col] of [[7, '#2a331f'], [4.6, on ? '#c79a3e' : '#7f9148'], [1.4, on ? '#ffe9a0' : '#c5cc84']]) { Q.line(c, [-10, -3, 0, 4, 10, -3, 0, -8, -10, -3], w, col, { smooth: true, a: 0, b: 0, wob: 0.2 }); Q.line(c, [3, 2, 7, 10, 4, 18], w * 0.86, col, { smooth: true, a: 0, b: 0.4, wob: 0.2 }); Q.line(c, [-3, 2, -8, 10, -6, 17], w * 0.86, col, { smooth: true, a: 0, b: 0.4, wob: 0.2 }); } if (!on) for (const [a, l] of [[-2.6, 10], [-0.5, 11], [1.2, 9]]) QB.leaf(c, Math.cos(a) * 8, -2 + Math.sin(a) * 5, l, a, '#8aa552'); }, 2);
  function bridge(st, o, t) {
    const K = TTHDINO, w = o.x1 - o.x0, y = o.base, px = o.x0 - K.postX, fx = o.x1 + 22, sag = o.taut ? (1 - o.pull) * 16 : (1 - o.pull) * 62, n = Math.round(w / 23), col = PCOL[1 - Math.max(0, tthDinoHolder(st.ph))];
    const at = u => [o.x0 - 4 + (w + 8) * u, y - 3 + Math.sin(u * Math.PI) * sag + (o.creak ? Math.sin(t * 38 + u * 11) * 2.5 : o.pull >= 0.9 ? Math.sin(t * 3 + u * 9) * 0.8 : Math.sin(t * 2 + u * 5) * 2 * (1 - o.pull))];
    const rail = (dy, k, far) => { const q = [px, y - 44 + dy * 0.2]; for (let i = 0; i <= 14; i++) { const [ax, ay] = at(i / 14); q.push(ax, ay + dy); } q.push(fx, y - 44 + dy * 0.2); DPEN.rope(q, 3.2 * k, { leaf: 34, t, size: 9, col: far ? '#66763c' : '#7f9148' }); };
    for (const [qx, i] of [[px, 1], [fx, 2]]) put(stake(i), qx, y + 2, 1.02); rail(-26, 0.8, true); bare(c => { const L = []; for (let q = 1; q < n; q += 2) { const [ax, ay] = at(q / n); L.push([ax, ay, ax + 1, ay - 12, ax, ay - 25]); } Q.lines(c, L, 2.6, '#2a331f', { wob: 0, a: 0, b: 0 }); Q.lines(c, L, 1.4, '#7f9148', { wob: 0, a: 0, b: 0 }); });
    for (let q = 0; q < n; q++) { const [ax, ay] = at((q + 0.5) / n), [bx, by] = at((q + 0.9) / n); put(step(q % 3 + 1), ax, ay + 3, 0.78, Math.atan2(by - ay, bx - ax)); } rail(2, 1);
    for (const [qx, near] of [[px, true], [fx, false]]) { put(knot(o.tied ? 1 : 0), qx, y - 44, near && !o.tied && !(o.pull > 0.1) ? 1.1 + 0.08 * Math.sin(t * 5) : 1); if (near && !o.tied) TTX.pips(qx, y - 92, 1, 1, col); }
  }

  /* ---------- where a stretch ends: a great leaf tied to a thigh bone, in a cairn ---------- */
  const pole = () => sp('dFlag', 80, 150, 40, 128, c => {
    QB.shadow(c, 0, 5, 30, 0.34); const P = DPEN.shape([[-4, 6], [-3.4, -40], [-3.8, -92], [-9, -103], [-7, -111], [0, -107], [7, -112], [10, -104], [4, -92], [3.6, -40], [4.6, 6]]); DPEN.skin(c, P, '#dccfae', { seed: 5, scale: 0, w: 1.5, folds: [[1, -80, 0, -50, 1.4, -20], [-1, -66, -1.6, -34, -0.6, -8]] }); for (const [x, r, s] of [[-15, 15, 1], [14, 17, 2], [-2, 13, 3], [6, 9, 4]]) QB.rock(c, x, 8, r, { mid: '#9a927e', moss: '#74904a' }, s); QB.fern(c, 22, 8, 22, { leaf: '#6c8a40' }, 3);
    for (const y of [-98, -78]) for (let i = 0; i < 3; i++) Q.line(c, [-5, y + i * 3, 0, y + i * 3 + 2, 5.4, y + i * 3], 2.2, i & 1 ? '#8a9a4e' : '#5f7038', { smooth: true, a: 0.1, b: 0.1 });
  }, 1.8);
  const leaf = (n, got) => sp('dLeaf' + n + got, 84, 60, 8, 30, c => {   // its number written on it in white clay
    const g1 = got ? '#c98f2e' : '#6f9442', P = Q.path(g => { g.moveTo(0, -11); g.bezierCurveTo(18, -27, 48, -24, 70, 2); g.bezierCurveTo(50, 24, 20, 24, 0, 11); g.quadraticCurveTo(4, 0, 0, -11); g.closePath(); }); Q.form(c, P, g1, { w: 1.6, ang: 0.1, size: [9, 24], shade: hexOf(qMix(g1, '#2a1c1c', 0.6)), k: 0.4, gap: 3, seed: 3, mark: (_, ink) => { const L = []; for (let i = 0; i < 7; i++) { const x = 8 + i * 8.6; L.push([x, 0, x + 6, -7, x + 10, -15], [x, 0, x + 6, 7, x + 10, 15]); } Q.lines(c, L, 1, rgbaOf(hexOf(ink), 0.5), { smooth: true }); Q.line(c, [0, 0, 34, -1, 69, 2], 2.2, hexOf(qMix(g1, '#fff0b0', 0.5)), { smooth: true }); } });
    TimePen.text(c, n, 30, 0, 21, '#fbf4de', { max: 24 });
  }, 2);
  function flag(f, t) { put(pole(), f.x, f.y - 4); if (f.got) Lumen.lamp(f.x + 30, f.y - 90, 120, '#ffd888', 0.5); TTX.flutter(leaf(String(f.k + 1), f.got ? 1 : 0), f.x + 4, f.y - 92, t, 5); }

  /* ---------- the mother T. rex and her nest ---------- */
  function rex(x, y, t, o) {
    const roar = o.roar || 0, nuz = o.nuzzle || 0; TTX.shade(x + 10, y, 250, 0.32); ctx.save(); ctx.translate(x + 6, y); ctx.scale(-0.8, 0.8); ctx.rotate(nuz * 0.16 - roar * 0.05); DINO.rex(ctx, { col: '#7d6a45', t, jaw: 0.05 + roar * 0.95 + Math.max(0, Math.sin(t * 2.4)) * 0.03, head: nuz * 0.34 - roar * 0.12, mood: roar > 0.3 ? '' : o.happy ? 'wow' : 'sad', gaze: [0.5, nuz > 0.1 ? 0.6 : 0.1] }); ctx.restore();
    if (roar > 0.2) bare(c => { const L = []; for (let i = 0; i < 4; i++) { const u = (t * 2.4 + i / 4) % 1, r = 24 + u * 130, q = []; for (let k = 0; k <= 8; k++) { const a = 2.6 + k / 8 * 1.4; q.push(x - 170 + Math.cos(a) * r, y - 214 + Math.sin(a) * r); } L.push(q); } L.forEach((q, i) => { const u = (t * 2.4 + i / 4) % 1; Q.line(c, q, 6 * (1 - u) + 1, rgbaOf('#fbf0cf', 0.75 * (1 - u) * roar), { smooth: true, a: 0.6, b: 0.6, wob: 1.4, seed: i }); }); });
  }
  const nestArt = f => sp('dNest' + f, 252, 110, 126, 46, c => { DPEN.nest(c, 170, { part: f }); if (f > 0) { QB.fern(c, -84, 42, 34, { leaf: '#6f7a40' }, 4); QB.fern(c, 86, 42, 36, { leaf: '#7f8444' }, 8); } }, 1.7);
  function lootAt(x, y, s, rot) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); tthDrawLoot('egg', 0, 0, s, 0); ctx.restore(); }
  function nest(st, t) {
    const ph = st.ph, n = ph.c.nest, E = ph.end, e = ph.egg, roar = E && E.step >= 2 ? cl(Math.min(E.roarT / 0.12, (1.3 - E.roarT) / 0.3), 0, 1) : 0, nuz = E && E.step >= 2 ? cl((E.roarT - 1.5) / 0.6, 0, 1) * (0.85 + 0.15 * Math.sin(t * 3)) : 0;
    rex(n.x + 210, n.y, t, { roar, nuzzle: nuz, happy: !!E }); Lumen.lamp(n.x, n.y - 40, 190, '#ffd08a', 0.4); put(nestArt(-1), n.x, n.y - 36); lootAt(n.x - 26, n.y - 44, 0.8, -0.2); lootAt(n.x + 28, n.y - 42, 0.8, 0.25); if (e.state === 'nest') lootAt(e.x, e.y - 14, 0.95, e.rot + (E && E.landed ? Math.sin(t * 5) * 0.06 : 0)); put(nestArt(1), n.x, n.y - 36);
  }

  /* ---------- the back and the ground ---------- */
  // where one kind of ground ends and the next begins: rubble of both kinds, washed together
  const seam = k => sp('dSeam' + k, 200, 420, 100, 20, c => {
    const R = Brush.rng(31 + k), cols = [['#4f4232', '#5b4a34', '#454034'], ['#4e3832', '#5c4034', '#43302e']][k], list = [];
    for (let y = 384, i = 0; y > 14; i++) { const r = R(17, 34); list.push([R(-20, 20) * (i & 1 ? 1 : -1), y, r, i]); y -= r * R(0.75, 1.05); }
    const v = c.createLinearGradient(-60, 0, 60, 0); v.addColorStop(0, 'rgba(24,18,16,0)'); v.addColorStop(0.3, 'rgba(24,18,16,0.6)'); v.addColorStop(0.7, 'rgba(24,18,16,0.6)'); v.addColorStop(1, 'rgba(24,18,16,0)'); c.fillStyle = v; c.fillRect(-60, 12, 120, 370);
    for (const [x, y, r, i] of list) { const q = R(0.62, 0.86), a = R(-0.35, 0.35), m = Math.min(0.62, y / 480), P = DPEN.shape([0, 1, 2, 3, 4, 5, 6].map(n => { const u = n / 7 * TAU + R(-0.2, 0.2), e = r * R(0.86, 1.12); const X = Math.cos(u) * e, Y = Math.sin(u) * e * q; return [x + X * Math.cos(a) - Y * Math.sin(a), y + X * Math.sin(a) + Y * Math.cos(a)]; })); DPEN.rock(c, P, Brush.mix(cols[i % 3], '#1c1614', m), { seed: i + 5 + k * 20, B: 14, W: 12, big: 60, bev: 2.4, round: 0.9 }); }
    if (!k) { QB.fern(c, -30, 9, 30, { leaf: '#6f8a3e' }, 3); QB.fern(c, 24, 10, 26, { leaf: '#7c7e42' }, 5); }
  }, 1.2);
  function drawBack(st) {
    const ph = st.ph, cam = st.cam, t = G.clock, c = ph.c; if (!ph.land) ph.land = build(ph); Lumen.mark();
    for (const g of ph.grove) if (g.x > cam.x - 180 && g.x < cam.x + W + 180) put(plant(g.k, g.v), g.x, g.y, g.s, 0, g.f); for (const o of c.obs) if (tthDinoPit(o) && o.x1 > cam.x - 40 && o.x0 < cam.x + W + 40) pit(st, o, t);
    ph.land.draw(cam); for (const k of [0, 1]) { const x = c.spans[k].x1; if (Math.abs(x - cam.x - W / 2) < W / 2 + 90) put(seam(k), x, tthDinoG0(ph, x) + 6); }
    for (const s of ph.scorch) if (s.x > cam.x - 60 && s.x < cam.x + W + 60) put(crater(), s.x, s.y);
    for (const o of c.obs) if (o.x1 > cam.x - 160 && o.x0 < cam.x + W + 160) thing(st, o, t); for (const f of c.flags) if (f.x > cam.x - 90 && f.x < cam.x + W + 90) flag(f, t); if (c.nest.x < cam.x + W + 420) nest(st, t);
  }
  function thing(st, o, t) {
    const ph = st.ph, w = o.x1 - o.x0, h = o.base - o.top, mid = (o.x0 + o.x1) / 2, sh = o.shake > 0 ? Math.sin(o.shake * 70) * 5 * (o.shake / 0.22) : 0; if (o.kind === 'ledge' || o.kind === 'gap') return; if (o.kind === 'vine') return bridge(st, o, t); if (o.kind === 'nap') return nap(st, o, t); if (o.gone) return;
    if (o.kind === 'boulder') { put(boulder(w, h, o.k), mid + sh, o.base + 2); cracks(mid + sh, o.base - h * 0.5, w, h, o.hits / o.need); } else if (o.kind === 'log') { put(log(w, h, o.k), mid + sh, o.base + 2); cracks(mid + 6 + sh, o.base - h * 0.5, w, h * 1.6, o.hits / o.need); }
    else { put(meteorRock(w, h), mid + sh, o.base + 3); Lumen.lamp(mid, o.base - h / 2, 130, '#ff8a4a', 0.6); for (let n = 0; n < 4; n++) { const u = (t * 0.5 + n / 4) % 1; puff(mid + Math.sin(u * 5 + n) * 10, o.top - u * 64, 7 + u * 14, 0.8 * Math.min(1, u * 5) * (1 - u), 'soot', n); } cracks(mid + sh, o.base - h * 0.45, w, h, o.hits / o.need); }
    if (o.hits > 0 || ph.gate === o) TTX.pips(mid, o.top - (o.kind === 'log' ? 34 : 24), o.need, o.need - o.hits, PCOL[1 - Math.max(0, tthDinoHolder(ph))]);
  }

  /* ---------- in front of the Thief: where meteors will land, the loose egg ---------- */
  const ringL = (x, y, rx, ry, a0 = 0, a1 = TAU, n = 22) => { const q = []; for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; q.push(x + Math.cos(a) * rx, y + Math.sin(a) * ry); } return q; };
  function mid(st) {
    const ph = st.ph, t = G.clock, e = ph.egg;
    for (const m of ph.mets) if (m.state === 'warn') {   // its shadow grows, and the ground begins to glow in a ring
      const k = cl(m.t / m.warn, 0, 1), pu = 0.5 + 0.5 * Math.sin(t * (10 + k * 14)); bare(c => { c.fillStyle = 'rgba(30,8,18,' + (0.22 + 0.4 * k) + ')'; c.beginPath(); c.ellipse(m.x, m.gy + 2, m.r * (0.35 + 0.65 * k), 10 * (0.35 + 0.65 * k), 0, 0, TAU); c.fill(); const o = { smooth: true, a: 0, b: 0, wob: 0.8, seed: 2 }; Q.line(c, ringL(m.x, m.gy + 2, m.r, 11), 5, 'rgba(70,16,12,0.8)', o); Q.line(c, ringL(m.x, m.gy + 2, m.r, 11), 2.8, pu > 0.5 ? '#eba04a' : '#c8502a', o); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + t * 0.6, r = 1.55 - 0.5 * k; Q.line(c, [m.x + Math.cos(a) * m.r * r, m.gy + 2 + Math.sin(a) * 11 * r, m.x + Math.cos(a) * m.r * (r - 0.24), m.gy + 2 + Math.sin(a) * 11 * (r - 0.24)], 3, '#ffe3a0', { a: 0.4, b: 0, wob: 0 }); } }); Lumen.lamp(m.x, m.gy, m.r * 2, '#ff7a3a', 0.4 * k);
      if (m.rock) text('rock!', m.x, m.gy - 20, 14, '#fbf3dc', 'center');
    }
    if (e.state === 'loose') { const w = e.rest > 0 ? Math.sin(t * 9) * 0.16 * Math.max(0.3, 1 - e.rest * 0.4) : 0; TTX.shade(e.x, tthDinoG(ph, e.x), 28); Lumen.lamp(e.x, e.y, 70, '#ffe0a0', 0.6); lootAt(e.x, e.y, 0.82, e.rot + w); if (e.rest > 0.3) TTX.rays(e.x, e.y, 23, t, 1, 8); }
  }
  // a bone to swing (angle 0: straight up; it swings forward)
  const clubArt = () => sp('dClub', 34, 54, 17, 44, c => { const P = DPEN.shape([[-3, 4], [-6, 1], [-3.4, -3], [-2.6, -14], [-3, -24], [-8.6, -27], [-9, -34], [-3, -36], [0, -33], [4, -36.6], [9.6, -33], [8.6, -26.6], [3.4, -23], [2.8, -12], [3.4, -3], [6, 1], [3, 5], [0, 3]]); DPEN.skin(c, P, '#e4d8b8', { seed: 3, scale: 0, w: 1.4, folds: [[0.6, -22, 0, -12, 0.8, -4]] }); }, 2.4);
  function shootingRock(x, y, r, a, t) { ctx.save(); ctx.translate(x, y); ctx.rotate(a - Math.PI / 2 + Math.PI); for (let i = 0; i < 4; i++) { const u = (t * 1.6 + i / 4) % 1; puff(Math.sin(i * 3) * r * 0.5, -r * (6 + u * 5), r * (0.6 + u * 0.7), 0.7 * (1 - u), 'soot', i); } for (let i = 0; i < 5; i++) flame((i - 2) * r * 0.36, r * 0.4, r * (9 - Math.abs(i - 2) * 2.2), t * 1.6 + i, i, { w: 0.6 }); ctx.restore(); put(rockArt(), x, y, r / 96, t * 6); Lumen.lamp(x, y, r * 14, '#ffa050', 0.8); }
  function top(st) {
    const ph = st.ph, t = G.clock, e = ph.egg, cam = st.cam, ps = G.players, K = TTHDINO, th = ph.th, hid = tthDinoHolder(ph);
    for (const p of ps) { if (!p.alive) continue; const P = ph.P[p.id], px = p.x + p.w / 2 + cam.x, py = p.y + cam.y;
      if (p.id === hid) bare(c => { const hy = P.duck ? py + 6 : py - 7; for (const s of [-12, 12]) { const D = Q.path(g => g.arc(px + s, hy, 4.4, 0, TAU)); Q.fill(c, D, PCOL[p.id]); Q.ink(c, D, 1.5, PDARK[p.id], { wob: 0 }); } });
      else if (e.state !== 'thief' && !(e.by === p.id && (e.state === 'fly' || e.state === 'fall'))) { const sw = P.swing > 0 ? 1 - P.swing / 0.24 : -1, a = P.post ? 1.5 : sw >= 0 ? -0.9 + Math.sin(sw * Math.PI) * 2.5 : 0.5 + Math.sin(t * 3 + p.id) * 0.06; if (sw >= 0) bare(c => { const f = p.face, L = [0, 1, 2].map(i => { const q = []; for (let k = 0; k <= 7; k++) { const b = -2.1 + k / 7 * 2 * Math.min(1, sw * 1.6); q.push(px + f * (12 + Math.cos(b) * (30 - i * 5)), py + 15 + Math.sin(b) * (30 - i * 5)); } return q; }); Q.lines(c, L, 3, rgbaOf('#fbf3d8', 0.8 * (1 - sw)), { smooth: true, a: 0.9, b: 0.1, wob: 0 }); }); put(clubArt(), px + p.face * 14, py + 17, 0.92, a * p.face, p.face); if (P.post) DPEN.rope([px + 12, py + 12, (px + 12 + P.post.x0 - K.postX) / 2, py + 16, P.post.x0 - K.postX, P.post.base - 44], 3.2, {}); } }
    if (e.state === 'held' || e.state === 'fly' || e.state === 'fall') lootAt(e.x, e.y, 0.82, e.rot);
    if ((th.mode === 'aim' || th.mode === 'dive') && hid >= 0) { const c0 = tthThiefPts(st.thief).claw, k = th.mode === 'dive' ? 1 : cl(th.t / th.aim, 0, 1), pu = 0.5 + 0.5 * Math.sin(t * (9 + 12 * k)), x0 = c0.x, y0 = c0.y + 10, dx = e.x - x0, dy = e.y - 14 - y0, l = Math.hypot(dx, dy) || 1; bare(c => { const L = []; for (let d = (t * 40) % 16; d < l; d += 16) L.push([x0 + dx * d / l, y0 + dy * d / l, x0 + dx * Math.min(l, d + 9) / l, y0 + dy * Math.min(l, d + 9) / l]); const r = 27 - 6 * k + pu * 2, X = []; for (let q = 0; q < 4; q++) { const a = q * TAU / 4 + t * 2; X.push([e.x + Math.cos(a) * (r - 7), e.y + Math.sin(a) * (r - 7), e.x + Math.cos(a) * (r + 7), e.y + Math.sin(a) * (r + 7)]); } const o = { a: 0, b: 0, wob: 0 }; for (const [w, col] of [[5.4, 'rgba(60,10,14,0.7)'], [3, pu > 0.5 ? '#f0705c' : '#c8322c']]) { Q.lines(c, L, w, col, o); Q.lines(c, X, w, col, o); Q.line(c, ringL(e.x, e.y, r, r), w, col, { a: 0, b: 0, wob: 0.6, smooth: true, seed: 3 }); } }); }
    for (const m of ph.mets) if (m.state === 'warn') { const left = m.warn - m.t; if (left <= K.met.fall) { const u = 1 - left / K.met.fall; shootingRock(m.x - 300 * (1 - u), m.gy - 620 * (1 - u), 17, Math.atan2(620, 300), t); } } else { const k = cl(m.bt / 0.5, 0, 1); if (k < 1) { for (let i = 0; i < 7; i++) { const a = -0.3 - i * 0.42, d = (18 + 46 * Math.sqrt(k)) * (0.8 + (i % 3) * 0.16); puff(m.x + Math.cos(a) * d, m.gy - 8 + Math.sin(a) * d * 0.8, 12 + 12 * k, 1 - k, i & 1 ? 'soot' : 'dust', i); } for (let i = 0; i < 5; i++) flame(m.x + (i - 2) * 14, m.gy + 4, (74 - Math.abs(i - 2) * 16) * (1 - k), t + i, i, { lean: (i - 2) * 0.2 }); Lumen.lamp(m.x, m.gy - 20, 260, '#ffb060', 1.2 * (1 - k)); } }
    const I = ph.intro; if (I.streak >= 0 && I.streak < 1.1) { const u = I.streak / 0.7, c = st.thief; shootingRock(c.x - 60 - 420 * (1 - u), c.y - 40 - 400 * (1 - u), 20, Math.atan2(400, 420), t); }
    fire(st, t); const o = ph.gate; if (o && o.gold) TTX.arrow(o.kind === 'vine' && !o.tied ? o.x0 - K.postX : o.kind === 'ledge' || tthDinoPit(o) ? o.x0 - 14 : (o.x0 + o.x1) / 2, o.top - (o.kind === 'vine' && !o.tied ? 128 : 74), t); if (!o && ph.goldOpen && !ph.end) { const f = ph.c.flags[ph.k], gx = f ? f.x : ph.c.nest.x, gy = f ? f.y - 154 : ph.c.nest.y - 110; if (gx < cam.x + W + 40) TTX.arrow(gx, gy, t); }
    if (ph.end && ph.end.step >= 2 && ph.end.roarT > 1.5) { const n = ph.c.nest; for (let q = 0; q < 5; q++) { const u = (t * 0.5 + q / 5) % 1; ctx.globalAlpha = Math.min(1, u * 5) * (1 - u); put(heart(), n.x + Math.sin(u * 5 + q * 2) * 30 + (q - 2) * 18, n.y - 70 - u * 96, 0.8 + q * 0.08); } ctx.globalAlpha = 1; }
  }
  const heart = () => sp('dHeart', 28, 28, 14, 14, c => Q.form(c, Q.path(g => { g.moveTo(0, 9); g.bezierCurveTo(-13, -1, -9, -11, -3.6, -9.6); g.quadraticCurveTo(-0.6, -9, 0, -5); g.quadraticCurveTo(0.6, -9, 3.6, -9.6); g.bezierCurveTo(9, -11, 13, -1, 0, 9); g.closePath(); }), '#c8423c', { w: 1.4, size: [5, 12], seed: 3 }), 2.2);

  /* ---------- the burning forest behind them ---------- */
  function fire(st, t) {
    const F = st.ph.fire, cam = st.cam, V = Cam.view(), x = F.x, bot = cam.y + H, L = cam.x + V.x; if (x < L - 60) { const a = cl(1 - (L - x) / 420, 0, 1); if (a > 0.02) { Lumen.lamp(L, cam.y + 380, 360, '#ff7a3a', a * 0.8); for (let k = 0; k < 4; k++) { const u = (t * 0.25 + k / 4) % 1; puff(L - 20 + u * 60, cam.y + 420 - u * 330, 26 + u * 30, a * 0.7 * Math.sin(u * 3.14), 'soot', k); } sparks(L, 170, bot - 60, 7, t, a); } return; }
    const gy = X => tthDinoG(st.ph, X); if (x > L) { const g = ctx.createLinearGradient(x - 300, 0, x + 10, 0); g.addColorStop(0, 'rgba(38,16,18,0.96)'); g.addColorStop(0.6, 'rgba(96,30,18,0.9)'); g.addColorStop(1, 'rgba(190,80,30,0)'); ctx.fillStyle = g; ctx.fillRect(L - 10, cam.y - 10, x + 20 - L, H + 20); }
    for (let k = 0; k < 14; k++) { const u = (t * 0.17 + k / 14) % 1; puff(x - 54 - (k % 4) * 54 - u * 40, bot - 230 - u * 400, 46 + u * 66, 0.95 * Math.min(1, u * 6) * (1 - u * 0.7), 'soot', k); }
    for (const [dx, h, n, s, dy] of [[-170, 300, 3, 78, 40], [-96, 250, 4, 52, 26], [-34, 170, 5, 32, 12], [6, 96, 4, 22, 4]]) for (let i = 0; i < n; i++) { const X = x + dx - i * s + Math.sin(t * 3 + i * 2 + dx) * 6; if (X < L - 90) continue; flame(X, gy(Math.max(X, st.ph.c.X0 + 10)) + dy, h * (0.82 + 0.26 * ((i * 53 + 7) % 10) / 10), t + i * 0.7, i + Math.round(h), { lean: 0.16, w: 1.15 }); }
    for (let k = 0; k < 4; k++) { const u = (t * 1.1 + k * 0.27) % 1, X = x + 12 + k * 15; flame(X, gy(X) + 3, 22 + 34 * Math.sin(u * Math.PI), t + k, k, { lean: 0.35 }); } sparks(x - 20, 200, bot - 60, 18, t, 1); Lumen.lamp(x - 20, bot - 190, 460, '#ff8a3a', 1); Lumen.warp(x - 40, cam.y + 120, 170, 330, 0.7, 'heat');
  }
  function sparks(x, w, y, n, t, a) { bare(c => { const L = [[], [], []]; for (let k = 0; k < n; k++) { const u = (t * (0.45 + (k % 4) * 0.12) + k * 0.19) % 1, X = x + u * w * (0.6 + (k % 3) * 0.3), Y = y - (k * 53) % 340 - Math.sin(u * 3) * 40; L[Math.min(2, Math.floor(u * 3))].push([X, Y, X - 4, Y + 3]); } L.forEach((q, i) => Q.lines(c, q, 2.8, rgbaOf('#ffc25a', a * (1 - i * 0.3)), { a: 0, b: 0.8, wob: 0 })); }); }

  /* ---------- the track along the bottom: the fire, both players, the egg, the leaves and the nest ---------- */
  function hud(st) {
    const ph = st.ph, c = ph.c, big = tthBig(), t = G.clock; if (G.introT > 0 || st.idle || (st.cut && st.cut.kind !== 'leave')) return; const w = big ? 440 : 340, x0 = W / 2 - w / 2, y = H - (big ? 24 : 18), z = big ? 1.4 : 1, X = x => x0 + cl(x / c.nest.x, 0, 1) * w, fx = X(ph.fire.x);
    TTX.pill(x0 - 16 * z, y - 13 * z, w + 46 * z, 26 * z); bare(g => { const L = []; for (let q = 0; q <= 20; q++) L.push([x0 + w * q / 20, y - (q % 5 ? 2 : 4) * z, x0 + w * q / 20, y + (q % 5 ? 2 : 4) * z]); Q.lines(g, L, 1.1, 'rgba(240,226,190,0.55)', { wob: 0 }); Q.line(g, [x0, y, x0 + w / 2, y + 0.6, x0 + w, y], 3 * z, '#cdb98a', { a: 0, b: 0, wob: 0 }); if (fx > x0 + 1) { Q.line(g, [x0, y, fx, y], 6 * z, '#8f2c16', { a: 0, b: 0, wob: 0.4 }); Q.line(g, [x0, y, fx, y], 3 * z, '#e98436', { a: 0, b: 0.2, wob: 0.4 }); } }); flame(fx, y + 5 * z, 20 * z, t, 1);
    for (const f of c.flags) put(leaf(String(f.k + 1), f.got ? 1 : 0), X(f.x), y - 6 * z, 0.24 * z); lootAt(x0 + w + 13 * z, y, 0.42 * z, 0);
    bare(g => { for (const p of G.players) { const D = Q.path(q => q.arc(X(p.x + p.w / 2 + st.cam.x), y + (p.id ? 2 : -2) * z, 4.6 * z, 0, TAU)); Q.fill(g, D, PCOL[p.id]); Q.ink(g, D, 1.5, '#fbf3dc', { wob: 0 }); } }); const e = ph.egg; if (e.state !== 'thief' && e.state !== 'nest') lootAt(X(e.x), y - 10 * z, 0.24 * z, 0);
  }

  // everything that only shows later on, for the painters in the background (tth-dino.js: pictures), in the order in which it comes into sight:
  // the animals of the first stretch, what lies in the way, the ground, then the swamp, and the slope of lava last
  function pictures(st) {
    const K = TTHDINO, ph = st && st.ph, unseen = f => { ctx.save(); ctx.translate(-4000, 0); f(); ctx.restore(); };   // (the animals are put together from parts: draw them once out of sight)
    unseen(() => { for (const [col, belly, spot] of [['#93a084', '#cfcba0', '#7f8c72'], ['#8d8866', '#c9b682', '#777356']]) DINO.bronto(ctx, 62, { col, belly, spot, t: 0 }); DRIFT(0); for (const mood of ['wow', '']) for (const z of [1, 1.19]) DINO.trike(ctx, Object.assign({ run: 1, mood, z }, TRI)); });   // (z: as sharp as the camera comes close)
    napArt(); clubArt(); for (let k = 0; k < 3; k++) { boulder(K.boulder.w, K.boulder.h, k); log(K.log.w, K.log.h, k); pitWall(K.gap, k); step(k + 1); } meteorRock(K.rock.w, K.rock.h); crater(); for (let i = 0; i < 4; i++) { flyer(i); for (const col of ['#738a56', '#6c6844', '#4a2f34']) runner(col, i); }
    if (ph && ph.c) (ph.land || (ph.land = build(ph))).walk(); for (let k = 0; k < 3; k++) for (let v = 0; v < 7; v++) plant(k, v); Backdrop.get('ttxSwamp'); QThings.pool(Quill.WATER.tar);
    for (let k = 0; k < 3; k++) pitWall(K.vine, k); goldStep(K.gap - 2 * K.stoneGap); goldStep(K.vine - 2 * K.stoneGap); for (const i of [1, 2]) { stake(i); leaf(String(i), 0); leaf(String(i), 1); } knot(0); knot(1); pole(); nestArt(1); nestArt(-1); seam(0); seam(1); heart(); rockArt();
    Backdrop.get('ttxVolcano'); QThings.pool(Quill.WATER.lava); unseen(() => DINO.rex(ctx, { col: '#7d6a45', t: 0, jaw: 0, mood: 'sad' }));
  }
  return { backdrop, drawBack, mid, top, hud, pictures, treeFern, runner, comet };
})();
const tthDinoBackdrop = st => TTHD.backdrop(st), tthDinoDrawBack = st => TTHD.drawBack(st), tthDinoDrawMid = st => TTHD.mid(st), tthDinoDrawTop = st => TTHD.top(st), tthDinoHud = st => TTHD.hud(st);
