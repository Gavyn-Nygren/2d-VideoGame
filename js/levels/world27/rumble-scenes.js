/* Pip & Bo - World 27 Robot Factory: the arenas of 27-4 Robot Rumble, drawn with the pen (js/quill.js; Dec 2026).
   Backdrops: rbpit (the yard of the works at night: brick arcades, stands full of tin robots, a tally board with two dials that
   show how each robot is holding up), rbpress (the scrap hall in the morning), rbstorm (high over the building sites of the town
   in a thunderstorm), rbfoundry (furnaces and falls of steel), rbgiant (a green valley; the giant himself is drawn by the level).
   P27 gets more painters here: fan (a robot in the crowd), pylon, tally. */
'use strict';

Object.assign(P27, {
  // someone in the crowd, feet at 0, 0; k = which kind (even ones wear Pip's colour, odd ones Bo's), up = arms in the air
  fan(c, k, up) {
    const col = ['#8f5a48', '#5f7f84', '#a8874a', '#6c7f58', '#8d928c', '#7d6470', '#6a6d72', '#a08e6e'][k % 8], sc = k % 2 ? IRW.BO : IRW.PIP, dk = IRW.dim(col, 0.4), o = { wear: 0, w: 1.1, grime: 0.2, vol: 'x' }, eye = (x, y, r = 1.7) => { Quill.fill(c, IRW.round(x, y, r + 0.7), '#1d1a1f'); Quill.fill(c, IRW.round(x, y, r), '#f6dc98'); }, arm = L => { Quill.lines(c, L, 3.6, IRW.ink(col), { a: 0, b: 0, wob: 0 }); Quill.lines(c, L, 1.8, IRW.T(dk), { a: 0, b: 0, wob: 0 }); };
    for (const x of [-4.6, 4.6]) IRW.skin(c, IRW.box(x - 3, -5, 6, 5, 1), dk, o); arm(up ? [[-8, -16, -13, -24, -12, -32], [8, -16, 13, -24, 12, -32]] : [[-8, -16, -12, -8], [8, -16, 12, -8]]); IRW.skin(c, IRW.box(-9, -20, 18, 16, 3), col, o); IRW.rivet(c, -5, -7.4, 1, IRW.STEEL); IRW.rivet(c, 5, -7.4, 1, IRW.STEEL);
    const H = IRW.lit(col, 0.14); switch (k % 8) {
      case 0: IRW.skin(c, IRW.poly([[-7, -36], [7, -36], [9, -21], [-9, -21]]), H, o); Quill.fill(c, IRW.box(-6, -31, 12, 5, 1), '#1d1a1f'); eye(-3, -28.5); eye(3, -28.5); Quill.line(c, Quill.curve([-7, -35, 0, -42, 7, -35]), 1.2, IRW.ink(col), { a: 0, b: 0, wob: 0 }); break;
      case 1: IRW.skin(c, Quill.path(g => { g.moveTo(-9, -21); g.arc(0, -28, 9, 3.1416, 6.2832); g.lineTo(9, -21); g.closePath(); }), H, o); IRW.ring(c, 0, -28, 4.4, 6.4, IRW.BRASS); Quill.fill(c, IRW.round(0, -28, 4.4), '#f3d692'); Quill.lines(c, [[0, -32, 0, -24]], 1, IRW.ink(IRW.BRASS), { a: 0, b: 0, wob: 0 }); break;
      case 2: IRW.skin(c, IRW.box(-6, -33, 12, 12, 1), '#f3d08a', Object.assign({}, o, { grime: 0 })); IRW.skin(c, IRW.poly([[-9, -33], [-4, -39], [4, -39], [9, -33]]), H, o); IRW.skin(c, IRW.box(-8, -23, 16, 3, 1), H, o); for (const x of [-2.4, 2.4]) Quill.fill(c, IRW.round(x, -28, 1.4), '#3a2620'); Quill.lines(c, [[-6, -33, -6, -21], [6, -33, 6, -21]], 1.4, IRW.ink(col), { a: 0, b: 0, wob: 0 }); break;
      case 3: IRW.gauge(c, 0, -29, 9, up ? 0.5 : -1.1); break;
      case 4: IRW.skin(c, IRW.box(-10, -34, 20, 13, 3), H, o); IRW.grille(c, IRW.box(-5, -26, 10, 3.6, 1), 5, IRW.BRASS, { up: true }); eye(-4, -30); eye(4, -30); Quill.lines(c, [[6, -34, 9, -42]], 1.2, IRW.ink(col), { a: 0, b: 0, wob: 0 }); break;
      case 5: IRW.skin(c, IRW.poly([[7, -26], [15, -33], [16, -31], [9, -22]]), H, o); IRW.skin(c, Quill.path(g => { g.moveTo(-9, -21); g.quadraticCurveTo(-11, -33, 0, -34); g.quadraticCurveTo(11, -33, 9, -21); g.closePath(); }), H, o); IRW.skin(c, IRW.box(-4, -36.6, 8, 3.4, 1), H, o); IRW.orb(c, 0, -38, 2, IRW.BRASS, { shade: 0 }); eye(-3.4, -27); eye(3.4, -27); break;
      case 6: IRW.skin(c, IRW.box(-5, -25, 10, 5, 1), H, o); Quill.fill(c, IRW.round(0, -31.4, 7.6), '#f7e3ac'); Quill.ink(c, IRW.round(0, -31.4, 7.6), 1.1, IRW.ink('#a9824a'), { wob: 0 }); for (const x of [-2.6, 2.6]) Quill.fill(c, IRW.round(x, -31.6, 1.3), '#3a2620'); break;
      default: IRW.skin(c, IRW.box(-9, -35, 18, 14, 2), H, o); IRW.lens(c, 0, -28, 4.8, { on: 1 }); IRW.skin(c, IRW.box(3, -38, 5, 3.4, 1), dk, o);
    }
    IRW.skin(c, IRW.box(-8.4, -21.4, 16.8, 4.4, 2), sc, Object.assign({}, o, { vol: 'y' })); IRW.skin(c, IRW.poly([[3, -18], [7.6, -18], [9, -9.6], [4.6, -9]]), sc, o);
  },
  // a mast with a rack of lamps, its head at x, y
  pylon(c, x, y, h, col, n = 4) { IRW.girder(c, x, y + h, x, y, 17, col, 3); IRW.girder(c, x - n * 13, y - 2, x + n * 13, y - 2, 11, col, 4); Quill.lines(c, [[x, y + 26, x - n * 11, y + 3], [x, y + 26, x + n * 11, y + 3]], 3, IRW.ink(col), { a: 0, b: 0 }); for (let i = 0; i < n; i++) IRW.lens(c, x - n * 13 + 13 + i * 26, y - 10, 10, { on: 1, rim: IRW.GUN }); },
  // the tally board, its middle at 0, 0: a dial for each robot, and its name in paint
  tally(c) {
    for (const s of [-70, 70]) IRW.chain(c, s, -154, -62, 1.6); IRW.skin(c, IRW.box(-120, -67, 240, 134, 5), '#5f4230', { seed: 4, wear: 0.2 }); IRW.skin(c, IRW.box(-109, -56, 218, 112, 2), '#26332e', { seed: 7, wear: 0, shade: 0, grime: 0.2 }); for (const [x, y] of [[-113, -60], [113, -60], [-113, 60], [113, 60]]) IRW.rivet(c, x, y, 2.6, IRW.BRASS); Quill.lines(c, [[0, -48, 0, 48]], 1.4, 'rgba(232,222,196,0.5)', { wob: 0.4 });
    for (const [s, n, col] of [[-1, 'Pip', IRW.PIP], [1, 'Bo', IRW.BO]]) { const x = s * 54; IRW.word(c, n, x, -41, 21, IRW.lit(col, 0.24), { ink: '#1a211f', lw: 3 }); IRW.ring(c, x, 5, 31, 37, IRW.BRASS, { studs: 10 }); Quill.fill(c, IRW.round(x, 5, 31), '#ece0be'); Quill.dabs(c, [x - 26, -21, 52, 52], ['#d6c59a', '#f6eed4'], 12, { size: [5, 18], turn: 2, a: 0.4, seed: 5 }); const L = []; for (let i = 0; i <= 10; i++) { const a = -3.9 + i * 0.468, r = i % 5 ? 25 : 22; L.push([x + Math.cos(a) * r, 5 + Math.sin(a) * r, x + Math.cos(a) * 28.6, 5 + Math.sin(a) * 28.6]); } Quill.lines(c, L, 1.4, '#3a2a28', { a: 0, b: 0, wob: 0.1 }); const A = []; for (let i = 0; i <= 8; i++) { const a = -3.9 + i * 0.14; A.push(x + Math.cos(a) * 26.6, 5 + Math.sin(a) * 26.6); } Quill.line(c, A, 3.6, '#a5382d', { a: 0, b: 0, wob: 0.1 }); }
  },
});
IRW.own(P27, ['fan', 'pylon', 'tally']);

{
  const h01 = (a, b) => (hash(a, b) % 1000) / 1000, PURE = f => DrawnKit.pure(f), cheer = () => { const st = G.mst; return st && st.crowd ? Math.min(1, st.crowd) : 0; };
  const shade = (c, w, y0, y1, a, b, col = '24,18,30') => { const g = c.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, `rgba(${col},${a})`); g.addColorStop(1, `rgba(${col},${b})`); c.fillStyle = g; c.fillRect(-4, y0, w + 8, y1 - y0); };
  // rows of robots who bob, wave and jump. at = the layer's own place finder
  const fan = (k, up) => IRW.sp('fan' + k + up, 38, 52, 19, 48, c => P27.fan(c, k, up), 1.2), crowd = (t, at, n, wide, y0, dy, rows, s0, seed, lamp) => { const ch = cheer(), g = Quill.raw(ctx); for (let r = 0; r < rows; r++) for (let i = 0; i < n; i++) { const u = h01(i + seed, r + 7), q = at((i + 0.5 * (r % 2) + 0.35 * u) / n * wide, y0 + r * dy); if (!q.on) continue; const j = Math.max(0, Math.sin(t * (6 + u * 4) + i * 1.7 + r)) * (1.6 + ch * 14), k = (i * 5 + r * 3 + seed) % 8, up = ch > 0.12 && u > 0.3 ? 1 : 0, s = s0 * (0.9 + r * 0.09); ctx.save(); ctx.translate(q.x, q.y - j); ctx.scale(s, s); blitSprite(fan(k, up), 0, 0); ctx.restore(); if (lamp && up && u > 0.8) { g.fillStyle = Math.sin(t * 5 + i) > 0 ? '#f3cd78' : '#a06c3c'; g.beginPath(); g.arc(q.x + 12 * s, q.y - j - 34 * s, 2.4, 0, 6.3); g.fill(); } } };
  const beam = (x, y, a, len, w, col, al) => { const c = Quill.raw(ctx), g = c.createLinearGradient(0, 0, 0, len); g.addColorStop(0, `rgba(${col},${al})`); g.addColorStop(1, `rgba(${col},0)`); c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = g; c.beginPath(); c.moveTo(-7, 0); c.lineTo(7, 0); c.lineTo(w, len); c.lineTo(-w, len); c.closePath(); c.fill(); c.restore(); };
  // stone steps full of people far away: painted once
  const steps = (c, w, y0, dy, rows, n, s, cols, seed) => { for (let r = 0; r < rows; r++) { const y = y0 + r * dy; c.fillStyle = IRW.T(cols[r % cols.length]); c.fillRect(-2, y, w + 4, 700); Quill.lines(c, [[-10, y, w + 10, y]], 1.6, rgbaOf(IRW.lit(cols[0], 0.4), 0.7), { a: 0, b: 0, wob: 0.3 }); Quill.lines(c, [[-10, y + 1.6, w + 10, y + 1.6]], 0.9, rgbaOf(IRW.ink(cols[0]), 0.8), { a: 0, b: 0, wob: 0.3 }); for (let i = 0; i < n; i++) { const u = h01(i + seed, r); if (u < 0.1) continue; Brush.wrap(w, (i + 0.5 * (r & 1) + u * 0.4) / n * w, 12, X => { c.save(); c.translate(X, y + dy * 0.9); c.scale(s, s); P27.fan(c, (i * 5 + r * 3 + seed) % 8, u > 0.7 ? 1 : 0); c.restore(); }); } } };

  /* ---------- 1 the pit: the yard of the works at night ---------- */
  const BULB = 7;   // a string of lamps hangs in as many bows over the yard
  Backdrop.scene('rbpit', {
    sky: PURE((c, w, h) => { QB.sky(c, w, h, [[0, '#1b2030'], [0.26, '#2e2f42'], [0.46, '#54434a'], [0.62, '#8a5c4a'], [0.8, '#a8714c'], [1, '#6a4840']], { stars: 90, moon: [742, 74, 22, '#efe4c4'], seed: 8 }); [[160, 128, 300], [520, 92, 220], [880, 156, 280]].forEach(([x, y, s], i) => QB.cloud(c, x, y, s, { lite: '#6d5a5a', mid: '#443d4c', dark: '#292a3a' }, i * 7 + 4, { tall: 0.55 })); }),
    layers: [
      { par: 0.07, w: 1.5, blur: 0, tall: 170, paint: CQ.at(0.3, '#6a4c46', 0.34, (c, w, h, R, p) => { // the works all round, and the upper tiers
        for (let i = 0; i < 5; i++) p((i + 0.4) / 5 * w, 160, X => P27.works(c, X - 90, 190, 84 + (i * 23) % 30, ['#6d4a42', '#5d5450'][i % 2], '#f0c070', Brush.rng(i * 5 + 3)));
        IRW.brick(c, -2, 152, w + 4, 110, '#7a5044', 4, { row: 10 }); IRW.skin(c, IRW.box(-20, 146, w + 40, 9, 0), '#9a8468', { vol: 'y', shade: 0, wear: 0 }); for (let i = 0; i < 18; i++) p((i + 0.5) / 18 * w, 40, X => { const P = Quill.path(g => { g.moveTo(X - 22, 232); g.lineTo(X - 22, 192); g.arc(X, 192, 22, 3.1416, 6.2832); g.lineTo(X + 22, 232); g.closePath(); }); Quill.fill(c, P, IRW.T(i % 3 ? '#e3a85c' : '#3a2c30')); Quill.ink(c, P, 1.6, IRW.ink('#7a5044'), { seed: i }); if (i % 3) for (const [dx, k] of [[-10, i], [8, i + 3]]) { c.save(); c.translate(X + dx, 233); c.scale(0.7, 0.7); P27.fan(c, k % 8, i % 2); c.restore(); } });
        IRW.skin(c, IRW.box(-20, 230, w + 40, 8, 0), '#8d7458', { vol: 'y', shade: 0, wear: 0 }); steps(c, w, 238, 23, 5, 50, 0.52, ['#6d4c40', '#66463c', '#5d4038'], 3); shade(c, w, 230, 380, 0, 0.34); for (let i = 0; i < 6; i++) p((i + 0.5) / 6 * w, 80, X => P27.pylon(c, X, 66, 170, '#5a5254', 3)); DrawnKit.mist(c, w, 220, 420, '#d08a54', 0.26);
      }) },
      { par: 0.15, w: 1.7, blur: 0, tall: 90, paint: CQ.at(0.04, '#5a4038', 0.08, (c, w, h, R, p) => { // the near stands
        for (let r = 0; r < 5; r++) { const y = 316 + r * 36; QB.boards(c, -2, y, w + 4, 38, ['#6a4c3a', '#634736', '#5b4132', '#523b2f', '#49352b'][r], r + 3, { row: 13 }); shade(c, w, y + 6, y + 38, 0.42, 0.05); IRW.skin(c, IRW.box(-20, y - 2, w + 40, 5, 0), '#a08a66', { vol: 'y', shade: 0, wear: 0 }); }
        for (let i = 0; i < 6; i++) p((i + 0.5) / 6 * w, 70, X => { IRW.column(c, X, -100, 500, 26, '#4d5f5e', 5); IRW.skin(c, IRW.box(X - 24, 6, 48, 8, 1), IRW.BRASS, { vol: 'y', shade: 0 }); P27.bannerCloth(c, X, 24, 60, 158, [IRW.PIP, IRW.BO, '#a8823c', '#8f4436'][i % 4], [2, 1, 0, 3][i % 4]); }); IRW.girder(c, -20, -8, w + 20, -8, 30, '#4d5a5a', 4);
        IRW.plates(c, -2, 494, w + 4, 90, '#5d5a55', 6, { pw: 120, ph: 90 }); IRW.stripes(c, -20, 496, w + 40, 9, 14, { ink: 0 }); IRW.skin(c, IRW.box(-20, 490, w + 40, 7, 0), '#8f9288', { vol: 'y', shade: 0 }); c.fillStyle = IRW.T('#3a3432'); c.fillRect(-2, 584, w + 4, 400); for (const u of [1 / 3, 5 / 6]) p(u * w, 150, X => { c.save(); c.translate(X, 141); P27.tally(c); c.restore(); });
      }) },
    ],
    live(t, k, at) {
      const ch = cheer(), st = G.mst, c = Quill.raw(ctx); if (k === 0) for (let i = 0; i < 6; i++) { const q = at((i + 0.5) / 6 * W * 1.5, 56); if (q.x < -200 || q.x > W + 200) continue; beam(q.x, q.y, Math.sin(t * (0.3 + 0.08 * i) + i * 2) * 0.42, 440, 78, '250,218,160', 0.13 + ch * 0.07); }
      if (k === 1) { crowd(t, at, 46, W * 1.7, 340, 36, 5, 0.94, 3, true);
        // strings of lamps from column to column
        const S = IRW.sp('bulbs', W * 1.7 / 6 + 4, 52, 2, 8, g => { const l = W * 1.7 / 6, y = x => 26 * 4 * (x / l) * (1 - x / l), q = []; for (let i = 0; i <= 16; i++) q.push(i / 16 * l, y(i / 16 * l)); Quill.line(g, q, 1.6, IRW.ink('#3a3432'), { a: 0, b: 0, wob: 0 }); for (let i = 0; i < BULB; i++) { const x = (i + 0.5) / BULB * l; IRW.skin(g, IRW.box(x - 2, y(x), 4, 5, 1), IRW.BRASS, { shade: 0, wear: 0 }); Quill.fill(g, IRW.round(x, y(x) + 8, 3.8), '#fbe6ae'); Quill.ink(g, IRW.round(x, y(x) + 8, 3.8), 0.9, IRW.ink('#a9824a'), { wob: 0 }); } });
        for (let i = 0; i < 6; i++) { const q = at((i + 0.5) / 6 * W * 1.7, 14); if (q.x < -300 || q.x > W + 20) continue; blitSprite(S, q.x, q.y); for (let j = 0; j < BULB; j++) { const u = (j + 0.5) / BULB, x = q.x + u * W * 1.7 / 6, y = q.y + 104 * u * (1 - u) + 8, g = c.createRadialGradient(x, y, 2, x, y, 22); g.addColorStop(0, `rgba(250,220,150,${0.34 + 0.05 * Math.sin(t * 3 + i * 7 + j)})`); g.addColorStop(1, 'rgba(250,220,150,0)'); c.fillStyle = g; c.fillRect(x - 22, y - 22, 44, 44); } }
        // the needles of the tally board
        for (const u of [1 / 3, 5 / 6]) { const q = at(u * W * 1.7, 146); if (q.x < -130 || q.x > W + 130) continue; for (const s of [0, 1]) { const B = st && st.R && st.R[s], v = B ? clamp((B.show === undefined ? B.hp : B.show) / B.max, 0, 1) : 1, a = -3.9 + v * 4.68 + (B && B.hp <= 4 ? Math.sin(t * 40) * 0.04 : 0), x = q.x + (s ? 54 : -54); c.strokeStyle = '#2a2124'; c.lineWidth = 3.4; c.lineCap = 'round'; c.beginPath(); c.moveTo(x - Math.cos(a) * 7, q.y - Math.sin(a) * 7); c.lineTo(x + Math.cos(a) * 24, q.y + Math.sin(a) * 24); c.stroke(); c.fillStyle = '#b98d42'; c.beginPath(); c.arc(x, q.y, 4, 0, 6.3); c.fill(); c.lineWidth = 1.2; c.stroke(); } } }
    },
  });

  /* ---------- 2 the press: the scrap hall in the morning ---------- */
  const POP = ['#a5523c', '#4d7480', '#b08a3e', '#6c7f58', '#8f8a7a'];
  Backdrop.scene('rbpress', {
    sky: PURE((c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#8fa8a0'); g.addColorStop(0.6, '#d9cfa8'); g.addColorStop(1, '#6f7468'); c.fillStyle = g; c.fillRect(0, 0, w, h); }),
    layers: [
      { par: 0.06, w: 1.4, blur: 0, tall: 170, paint: CQ.at(0.36, '#c4c4a0', 0.32, (c, w, h, R, p) => {
        IRW.brick(c, -2, -174, w + 4, 640, '#8f7a62', 5, { row: 11 }); shade(c, w, -174, 190, 0.5, 0); shade(c, w, 190, 460, 0, 0.24);
        for (let i = 0; i < 5; i++) p((i + 0.5) / 5 * w, 170, X => IRW.window(c, X, 344, 188, 336, { frame: '#54685e', out: ['#a9c4b8', '#f6e6b4'], bars: [6, 8], view: () => { for (let j = 0; j < 4; j++) { const u = 40 + ((i * 7 + j) * 31) % 60; P27.works(c, X - 108 + j * 56, 348, u * 0.6, '#a39a86', '#f3dfa4', Brush.rng(i + j * 3 + 2)); } } })); for (let i = 0; i < 5; i++) p(i / 5 * w, 40, X => IRW.column(c, X, -190, 456, 30, '#4f6a62', 3)); IRW.girder(c, -20, -22, w + 20, -22, 32, '#4b625b', 4); for (let i = 0; i < 5; i++) p(i / 5 * w, 170, X => { for (const s of [-1, 1]) IRW.girder(c, X, -22, X + s * w / 10, -168, 14, '#4b625b', 3); });
        for (let i = 0; i < 6; i++) p((i + 0.3) / 6 * w, 170, X => P27.heap(c, X - 150, 460, 300, 70 + (i * 37) % 60, 11 + i, { d: '#4a4a42', m: '#8a8674', pop: POP })); c.fillStyle = IRW.T('#5f6a5c'); c.fillRect(-2, 456, w + 4, 700); IRW.skin(c, IRW.box(-20, 454, w + 40, 8, 0), '#8f937e', { vol: 'y', shade: 0, wear: 0 }); DrawnKit.mist(c, w, 280, 480, '#e6e0b4', 0.4);
      }) },
      { par: 0.17, w: 1.65, blur: 0, tall: 130, paint: CQ.at(0.08, '#8f9a80', 0.14, (c, w, h, R, p) => {
        IRW.girder(c, -20, 10, w + 20, 10, 24, '#45584f', 4); IRW.skin(c, IRW.box(-20, 22, w + 40, 6, 0), IRW.STEEL, { vol: 'y', shade: 0 }); // the rail the cubes hang from
        for (let i = 0; i < 4; i++) p((i + 0.5) / 4 * w, 160, X => { for (let m = 0; m < 4; m++) for (let j = 0; j < 1 + ((i + m) % 3); j++) { c.save(); c.translate(X - 117 + m * 59, 419 - j * 54); P27.bale(c, 56, 53, POP[(i + m * 2 + j) % 5], i * 20 + m * 5 + j); c.restore(); } });
        IRW.girder(c, -20, 226, w + 20, 226, 22, '#4d6158', 5); IRW.tread(c, -4, 212, w + 8, 7, '#7f8a7c', 4); { const L = [[-10, 186, w + 10, 186], [-10, 199, w + 10, 199]]; for (let x = 20; x < w; x += 40) L.push([x, 186, x, 213]); Quill.lines(c, L, 3.2, IRW.ink('#7a6a40'), { a: 0, b: 0, wob: 0.2, each: true }); Quill.lines(c, L, 1.5, IRW.T('#b39a58'), { a: 0, b: 0, wob: 0.2, each: true }); }
        for (let i = 0; i < 4; i++) p((i + 0.02) / 4 * w, 60, X => { IRW.column(c, X, -140, 480, 36, '#46635a', 5); for (const s of [-1, 1]) IRW.girder(c, X, 290, X + s * 44, 236, 9, '#4d6158', 2); IRW.stripes(c, X - 17, 380, 34, 40, 12); }); c.fillStyle = IRW.T('#4a5248'); c.fillRect(-2, 474, w + 4, 700); IRW.tread(c, -4, 472, w + 8, 22, '#6f7a6c', 6); IRW.stripes(c, -20, 492, w + 40, 8, 12); DrawnKit.mist(c, w, 380, 540, '#d8d4a4', 0.2);
      }) },
    ],
    live(t, k, at) {
      const c = Quill.raw(ctx); if (k === 0) for (let i = 0; i < 5; i++) { const q = at((i + 0.5) / 5 * W * 1.4, 10); if (q.x < -300 || q.x > W + 300) continue; const g = c.createLinearGradient(q.x, q.y, q.x - 190, q.y + 460); g.addColorStop(0, `rgba(252,240,196,${0.24 + 0.03 * Math.sin(t * 0.5 + i)})`); g.addColorStop(1, 'rgba(250,236,184,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(q.x - 86, q.y + 6); c.lineTo(q.x + 86, q.y - 10); c.lineTo(q.x - 80, q.y + 470); c.lineTo(q.x - 340, q.y + 470); c.closePath(); c.fill(); }
      if (k === 1) { crowd(t, at, 30, W * 1.65, 213, 0, 1, 0.8, 11, false); // workers on the high walkway; before it cubes go by on hooks, under the rail
        for (let i = 0; i < 5; i++) { const x = (t * 26 + i * 316) % (W * 1.65), q = at(x, 28); if (q.x < -60 || q.x > W + 60) continue; const a = Math.sin(t * 1.3 + i) * 0.05; ctx.save(); ctx.translate(q.x, q.y); blitSprite(IRW.sp('rbrun', 30, 16, 15, 10, g => { IRW.skin(g, IRW.box(-12, -3, 24, 7, 1), IRW.GUN, { vol: 'y' }); for (const s of [-7, 7]) IRW.orb(g, s, -5, 3.4, IRW.STEEL, { shade: 0 }); }), 0, 0); ctx.rotate(a); IRW.links(0, 3, 0, 46, 0.62); blitSprite(IRW.sp('rbcube' + i % 3, 56, 62, 28, 12, g => { IRW.ring(g, 0, -6, 2.6, 5.4, IRW.STEEL); Quill.lines(g, [[0, -2, -18, 6], [0, -2, 18, 6]], 1.8, IRW.ink(IRW.GUN), { a: 0, b: 0 }); g.save(); g.translate(-23, 5); P27.bale(g, 46, 43, POP[i % 5], 90 + i % 3); g.restore(); }), 0, 52); ctx.restore(); } }
    },
  });

  /* ---------- 3 the storm: high over the town ---------- */
  const SITES = [[0.14, 190, 3], [0.5, 280, 4], [0.86, 150, 3]];
  Backdrop.scene('rbstorm', {
    sky: PURE((c, w, h) => { QB.sky(c, w, h, [[0, '#1b2433'], [0.3, '#2f3f50'], [0.56, '#526672'], [0.76, '#80908e'], [1, '#6a7876']], { seed: 11 }); [[120, 96, 420], [470, 60, 380], [830, 110, 440], [300, 176, 330], [650, 196, 360], [980, 214, 300], [60, 236, 260]].forEach(([x, y, s], i) => QB.cloud(c, x, y, s, { lite: '#56646f', mid: '#3d4a57', dark: '#212a37' }, i * 9 + 6, { tall: 0.7 })); }),
    clouds: { n: 6, y: [70, 220], w: [220, 400], pal: { lite: '#4d5b67', mid: '#36434f', dark: '#1d2531' }, speed: 24, par: 0.05, seed: 21 },
    layers: [
      { par: 0.06, w: 1.6, blur: 0, paint: CQ.at(0.42, '#6f828a', 0.44, (c, w, h, R, p) => {
        const pal = ['#5d5a60', '#6d5a54', '#4f5d68', '#746656', '#5a6660']; for (let i = 0; i < 20; i++) p((i + R(0, 0.8)) / 20 * w, 50, X => { const W2 = 44 + (i * 19) % 34; P27.block(c, X - W2 / 2, 600, W2, 150 + (i * 53) % 110, pal[i % 5], i * 3 + 4, 0.34); }); for (let i = 0; i < 3; i++) p((i + 0.5) / 3 * w, 150, X => P27.works(c, X - 70, 600, 100, '#5a5658', '#f0c87c', Brush.rng(i + 6))); for (let i = 0; i < 15; i++) p((i + 0.2 + R(0, 0.6)) / 15 * w, 50, X => { const W2 = 60 + (i * 23) % 36; P27.block(c, X - W2 / 2, 700, W2, 170 + (i * 41) % 80, pal[(i + 2) % 5], i * 5 + 1, 0.4); }); DrawnKit.mist(c, w, 430, 660, '#93a4a6', 0.52);
      }) },
      { par: 0.17, w: 1.7, blur: 0, tall: 130, paint: CQ.at(0.14, '#5f737c', 0.22, (c, w, h, R, p) => {
        for (const [u, X0, H2, col, d] of [[0.32, 0, 520, '#94593a', 1], [0.7, 0, 560, '#8a6a3c', -1]]) p(u * w + X0, 420, X => P27.tower(c, X, 700, H2, col, d)); // two cranes over the frames of new houses
        for (const [u, top, n] of SITES) p(u * w, 230, X => { const cw = 84, col = '#6a4a42'; for (let j = 0; j < 7; j++) { const Y = top + 40 + j * 84; if (j > 1 && j % 2) { const P = IRW.box(X - n * cw / 2 + cw * (j % n) + 7, Y - 74, cw - 14, 78, 0); IRW.skin(c, P, '#8f7f66', { wear: 0, seed: j, ang: 1.57 }); Quill.lines(c, [0.3, 0.6].map(q => [P.box()[0] + q * 70, Y - 74, P.box()[0] + q * 70 + 4, Y]), 1, rgbaOf(IRW.ink('#8f7f66'), 0.6), { wob: 1 }); } IRW.girder(c, X - n * cw / 2 - 6, Y, X + n * cw / 2 + 6, Y, 13, col, 3); } for (let i = 0; i <= n; i++) IRW.skin(c, IRW.box(X - n * cw / 2 + i * cw - 6, top + (i % 2) * 30, 12, 800, 0), col, { vol: 'x', seed: i + 2, size: [5, 60] }); for (let j = 0; j < 7; j++) for (let i = 0; i <= n; i++) if (top + 40 + j * 84 > top + (i % 2) * 30) IRW.plate(c, X - n * cw / 2 + i * cw - 9, top + 32 + j * 84, 18, 17, IRW.lit(col, 0.1), { rv: 9, shade: 0 }); });
        DrawnKit.mist(c, w, 430, 640, '#8397a0', 0.42);
      }) },
    ],
    live(t, k, at) {
      const st = G.mst, c = Quill.raw(ctx); if (k === 0) { // airships with searchlights came to watch
        for (const [i, w, y, v, col, c2] of [[0, 160, 100, 9, '#a8854a', '#8f4436'], [1, 112, 182, -7, '#a9ada2', '#4a6f80']]) { const s = at(0, 0), x = (((t * v + i * 520 + s.x * 0.4) % (W + 300)) + W + 300) % (W + 300) - 150, Y = y + Math.sin(t * 0.6 + i * 2) * 7; beam(x + (v < 0 ? -1 : 1) * w * 0.02, Y + w * 0.25, Math.sin(t * 0.5 + i) * 0.4, 400, 56, '236,232,206', 0.17); ctx.save(); ctx.translate(x, Y); if (v < 0) ctx.scale(-1, 1); blitSprite(IRW.sp('rbair' + i, w * 1.24, w * 0.6, w * 0.62, w * 0.26, g => CQ.at(0.2, '#5f737c', 0.24, () => P27.airship(g, w, col, c2))(g)), 0, 0); ctx.restore(); }
        if (st && st.flash > 0.4 || Math.sin(t * 0.9) * Math.sin(t * 2.3) > 0.94) { const n = Math.floor(t * 2.3), X = 80 + h01(n, 4) * 800; for (const [lw, col] of [[7, 'rgba(206,222,230,0.28)'], [2.4, 'rgba(250,250,240,0.92)']]) { c.strokeStyle = col; c.lineWidth = lw; c.lineJoin = 'round'; c.beginPath(); let x = X, y = 150; c.moveTo(x, y); while (y < 450) { x += (h01(y | 0, n) - 0.5) * 74; y += 26 + h01(n, y | 0) * 24; c.lineTo(x, y); } c.stroke(); } } }
      // somebody still welds up there
      if (k === 1) for (const [u, top, n] of SITES) { const q = at(u * W * 1.7 - n * 42 + 84, top + 124 - 8); if (!q.on || Math.sin(t * 1.4 + u * 20) <= 0) continue; const a = 0.55 + 0.45 * Math.sin(t * 47), g = c.createRadialGradient(q.x, q.y, 1, q.x, q.y, 26); g.addColorStop(0, `rgba(250,252,244,${a})`); g.addColorStop(0.2, `rgba(206,226,232,${a * 0.4})`); g.addColorStop(1, 'rgba(206,226,232,0)'); c.fillStyle = g; c.fillRect(q.x - 26, q.y - 26, 52, 52); c.fillStyle = '#f3cf8a'; for (let i = 0; i < 5; i++) { const f = (t * 2 + i * 0.21) % 1; c.fillRect(q.x + (h01(i, 2) - 0.5) * 34 * f, q.y + f * f * 70, 1.8, 2.8); } }
    },
  });

  /* ---------- 4 the foundry: furnaces and falls of steel ---------- */
  const pours = [[180, 26], [520, 40], [905, 30], [1290, 36]];
  Backdrop.scene('rbfoundry', {
    sky: PURE((c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); for (const [u, q] of [[0, '#1f1b22'], [0.45, '#40292b'], [0.8, '#83442e'], [1, '#b9683a']]) g.addColorStop(u, q); c.fillStyle = g; c.fillRect(0, 0, w, h); }),
    layers: [
      { par: 0.07, w: 1.5, blur: 0, tall: 170, paint: CQ.at(0.26, '#64423a', 0.3, (c, w, h, R, p) => {
        IRW.brick(c, -2, -174, w + 4, 650, '#543836', 8, { row: 12 }); shade(c, w, -174, 250, 0.78, 0.12); const g = c.createLinearGradient(0, 230, 0, 476); g.addColorStop(0, 'rgba(208,102,52,0)'); g.addColorStop(1, 'rgba(224,120,60,0.5)'); c.fillStyle = g; c.fillRect(-2, 230, w + 4, 246);
        for (let i = 0; i < 5; i++) p((i + 0.62) / 5 * w, 60, X => IRW.window(c, X, 60, 80, 130, { frame: '#443a3a', out: ['#3d4a58', '#7a6a66'], bars: [4, 5] })); IRW.pipe(c, [[-20, 88], [w + 20, 88]], 20, '#6a4a3c'); IRW.pipe(c, [[-20, 62], [w + 20, 62]], 10, '#5b6d66');
        for (let i = 0; i < 5; i++) p((i + 0.12) / 5 * w, 160, X => { const s = 236 + (i % 3) * 26; IRW.pipe(c, [[X, 470 - s * 1.3], [X, -180]], 50, '#4a4140'); P27.furnace(c, X, 470, s, ['#5a5254', '#6d4a40', '#4f565a'][i % 3]); });
        // the taps the steel runs out of, on the gallery pipe, and the pits it falls into
        for (const [x, ww] of pours) p(x, 60, X => { IRW.skin(c, IRW.box(X - ww * 0.9, 76, ww * 1.8, 34, 4), '#574a4a', { seed: 4 }); IRW.studs(c, X - ww * 0.9, 76, ww * 1.8, 34, 5, 14, IRW.STEEL, 1.8); IRW.skin(c, IRW.box(X - ww * 0.62, 106, ww * 1.24, 13, 2), IRW.GUN, { vol: 'x', seed: 5 }); IRW.skin(c, IRW.box(X - ww * 1.2, 462, ww * 2.4, 14, 2), IRW.GUN, { vol: 'y', seed: 3 }); });
        c.fillStyle = IRW.T('#4a3432'); c.fillRect(-2, 470, w + 4, 700); IRW.skin(c, IRW.box(-20, 467, w + 40, 8, 0), '#7a5a4a', { vol: 'y', shade: 0, wear: 0 }); DrawnKit.mist(c, w, 320, 500, '#d8763a', 0.34);
      }) },
      { par: 0.19, w: 1.7, blur: 0, tall: 130, paint: CQ.at(0.04, '#4a3030', 0.08, (c, w, h, R, p) => {
        for (let i = 0; i < 8; i++) p((i + 0.25) / 8 * w, 40, X => { const l = 34 + (i * 53) % 110; IRW.chain(c, X, -146, l, 2.2); const q = Quill.curve([X, l + 2, X, l + 10, X + 9, l + 17, X + 3, l + 27, X - 8, l + 21]); Quill.line(c, q, 7, IRW.ink(IRW.GUN), { a: 0, b: 0.6, wob: 0 }); Quill.line(c, q, 4.4, IRW.T('#6d7270'), { a: 0, b: 0.6, wob: 0 }); }); IRW.girder(c, -20, -140, w + 20, -140, 20, '#4a464a', 4);
        IRW.girder(c, -20, 386, w + 20, 386, 24, '#4d484a', 5); IRW.tread(c, -4, 371, w + 8, 7, '#7a6e66', 4); for (let i = 0; i < 5; i++) p((i + 0.5) / 5 * w, 60, X => { P27.column(c, X, -140, 900, 34, '#4d4a4e'); for (const Y of [44, 330]) IRW.plate(c, X - 28, Y, 56, 22, '#6d4a3e', { rv: 11 }); }); { const L = [[-10, 344, w + 10, 344], [-10, 357, w + 10, 357]]; for (let x = 20; x < w; x += 40) L.push([x, 344, x, 372]); Quill.lines(c, L, 3.2, IRW.ink('#6a4a3c'), { a: 0, b: 0, wob: 0.2, each: true }); Quill.lines(c, L, 1.5, IRW.T('#a8784e'), { a: 0, b: 0, wob: 0.2, each: true }); }
        IRW.plates(c, -2, 500, w + 4, 120, '#4a4042', 7, { pw: 130, ph: 120 }); c.fillStyle = IRW.T('#2c2226'); c.fillRect(-2, 620, w + 4, 400); IRW.skin(c, IRW.box(-20, 496, w + 40, 8, 0), '#7a6258', { vol: 'y', shade: 0, wear: 0 }); DrawnKit.mist(c, w, 410, 600, '#d8743a', 0.4);
      }) },
    ],
    live(t, k, at) {
      const c = Quill.raw(ctx); if (k === 0) for (const [x, ww] of pours) { const q = at(x, 118); if (q.x < -120 || q.x > W + 120) continue; const w2 = ww * 0.78, g = c.createLinearGradient(q.x - w2 / 2, 0, q.x + w2 / 2, 0); for (const [u, col] of [[0, '#a8431f'], [0.22, '#e08a3e'], [0.5, '#fbe6ae'], [0.7, '#f3bc6a'], [1, '#b8481f']]) g.addColorStop(u, col); c.fillStyle = g; c.beginPath(); c.moveTo(q.x - w2 / 2, q.y); for (let y = 0; y <= 348; y += 58) c.lineTo(q.x - w2 * (0.5 - 0.05 * Math.sin(y * 0.03 + t * 5)), q.y + y); for (let y = 348; y >= 0; y -= 58) c.lineTo(q.x + w2 * (0.5 - 0.05 * Math.sin(y * 0.028 - t * 5)), q.y + y); c.fill(); c.strokeStyle = 'rgba(92,32,22,0.7)'; c.lineWidth = 1.2; c.stroke(); // it lands in the grate and spreads there
        for (const [m, col] of [[1.05, '#b8481f'], [0.86, '#eb9a44'], [0.56, '#fbe6ae']]) { c.fillStyle = col; c.beginPath(); c.ellipse(q.x, q.y + 347, ww * m, 6.4 * m, 0, 0, 6.3); c.fill(); } for (let i = 0; i < 6; i++) { const u = (t * 1.7 + i / 6) % 1, d = i % 2 ? 1 : -1; c.fillStyle = u < 0.5 ? '#fbe0a0' : '#e8953c'; c.beginPath(); c.arc(q.x + d * (ww * 0.4 + u * 22), q.y + 345 - Math.sin(u * 3.14) * 15, 2.4 * (1 - u) + 0.7, 0, 6.3); c.fill(); }
        for (let i = 0; i < 6; i++) { const u = (t * (0.7 + 0.1 * i) + i * 0.27) % 1; c.fillStyle = i % 2 ? 'rgba(255,250,226,0.55)' : 'rgba(168,67,31,0.4)'; c.fillRect(q.x - w2 * 0.34 + h01(i, 9) * w2 * 0.62, q.y + u * 310, 2.2, 32); } const m = c.createRadialGradient(q.x, q.y + 346, 6, q.x, q.y + 346, 120); m.addColorStop(0, `rgba(250,206,120,${0.44 + 0.05 * Math.sin(t * 9 + x)})`); m.addColorStop(1, 'rgba(224,120,60,0)'); c.fillStyle = m; c.fillRect(q.x - 120, q.y + 226, 240, 240); }
      if (k === 1) { crowd(t, at, 27, W * 1.7, 372, 0, 1, 0.94, 5, false); for (let i = 0; i < 26; i++) { const h = hash(i, 71), u = (t * (0.1 + h % 7 * 0.018) + i * 0.137) % 1, x = (h % 1000) / 1000 * W + Math.sin(t + i) * 24, y = H - u * (300 + h % 240); c.fillStyle = `rgba(246,${168 + h % 50},100,${(1 - u) * 0.8})`; c.beginPath(); c.arc(x, y, 1.3, 0, 6.3); c.fill(); } }
    },
  });

  /* ---------- 5 the giant's valley ---------- */
  const VALE = w => x => 430 - 26 * Math.sin(x / w * 12.566) - 14 * Math.sin(x / w * 31.4159 + 1);
  Backdrop.scene('rbgiant', {
    sky: PURE((c, w, h) => { QB.sky(c, w, h, [[0, '#5c93ac'], [0.3, '#93bcc2'], [0.52, '#d3dcc4'], [0.66, '#f0dfb4'], [0.8, '#e9c493'], [1, '#c0c29a']], { sun: [770, 236, 32, '#fbe3a4'], seed: 6 }); [[140, 118, 300], [470, 82, 240], [900, 128, 260], [330, 208, 190], [610, 236, 150]].forEach(([x, y, s], i) => QB.cloud(c, x, y, s, { lite: '#fff8e4', mid: '#ecdcc0', dark: '#a5b2b6' }, i * 6 + 5, {})); }),
    clouds: { n: 4, y: [60, 200], w: [130, 260], pal: { lite: '#fffaea', mid: '#efe4cc', dark: '#aab8ba' }, speed: 7, par: 0.03, seed: 14 },
    layers: [
      { par: 0.04, w: 1.5, blur: 0, paint: CQ.at(0.34, '#c9cfb8', 0.36, (c, w) => { QB.range(c, w, 700, { base: 372, amp: 178, n: 5, col: '#8fa9b0', lite: '#cfd2be', dark: '#70889a', haze: '#ccd2ba', snow: '#f3efe2', seed: 5 }); QB.range(c, w, 700, { base: 424, amp: 96, n: 7, col: '#7f9f92', lite: '#b9c6a2', dark: '#5f8080', haze: '#c4cda6', seed: 12 }); DrawnKit.mist(c, w, 340, 480, '#f0e2b8', 0.5); }) },
      { par: 0.1, w: 1.6, blur: 0, paint: CQ.at(0.08, '#a9ba88', 0.14, (c, w, h, R, p) => {
        const Y = VALE(w); QB.hill(c, w, 900, Y, { top: '#8aa45c', bot: '#4c6d48', rim: '#cfd28c', tex: 'grass', seed: 4 });
        for (let i = 0; i < 9; i++) p((i + 0.4) / 9 * w, 100, X => { const y = Y(X) + 70 + (i % 2) * 16, P = Quill.path(g => { g.moveTo(X - 62, y); g.quadraticCurveTo(X, y - 5, X + 58, y - 2); g.lineTo(X + 88, y + 30); g.quadraticCurveTo(X, y + 28, X - 84, y + 34); g.closePath(); }), col = ['#c9b65c', '#9fb058', '#b7b768'][i % 3]; Quill.fill(c, P, rgbaOf(IRW.T(col), 0.75)); c.save(); P.on(c); c.clip(); Quill.lines(c, Array.from({ length: 19 }, (_, j) => [X - 84 + j * 9.6, y + 36, X - 62 + j * 6.8, y - 4]), 1, rgbaOf(IRW.ink(col), 0.4), { wob: 0.4 }); c.restore(); Quill.ink(c, P, 1, rgbaOf(IRW.ink(col), 0.6), { wob: 0.5 }); }); // fields
        const T2 = []; for (let i = 0; i < 46; i++) T2.push([(i + R(0, 0.9)) / 46 * w, 6 + (i % 4) * 12, 42 + (i * 17) % 38, i]); T2.sort((a, b) => a[1] - b[1]); for (const [x, dy, s, i] of T2) if ([0.2, 0.55, 0.88].every(u => Math.abs(x - u * w) > 104)) p(x, 40, X => P27.pine(c, X, Y(X) + dy, s, ['#4f7050', '#5f7d4e', '#456655'][i % 3]));
        for (const u of [0.2, 0.55, 0.88]) p(u * w, 130, X => { for (let j = 0; j < 5; j++) QB.house(c, X - 80 + j * 40, Y(X - 80 + j * 40) + 34 + (j % 2) * 15, 40, { wall: ['#e6d6b4', '#d9bf98', '#e2cfae'][j % 3], roof: ['#a5503c', '#8f463c', '#b0683f'][(j + 1) % 3] }, j + 2); }); DrawnKit.mist(c, w, 440, 600, '#ecdfae', 0.28);
      }) },
    ],
    live(t, k, at) {
      const c = Quill.raw(ctx); if (k === 0) { c.strokeStyle = 'rgba(74,78,88,0.75)'; c.lineWidth = 1.7; c.lineCap = 'round'; c.beginPath(); for (let i = 0; i < 9; i++) { const x = ((t * 20 + i * 47 + Math.floor(i / 5) * 330) % 1160) - 80, y = 120 + (i % 5) * 13 + Math.floor(i / 5) * 90 + Math.sin(t * 0.8 + i) * 8, f = Math.sin(t * 7 + i * 2) * 4; c.moveTo(x - 8, y - f); c.quadraticCurveTo(x - 3, y - 4, x, y); c.quadraticCurveTo(x + 3, y - 4, x + 8, y - f); } c.stroke(); }
      if (k === 1) { const Y = VALE(W * 1.6); for (const u of [0.2, 0.55, 0.88]) for (let j = 0; j < 5; j += 2) { const X = u * W * 1.6 - 80 + j * 40, q = at(X + 8, Y(X) + 34 - 41); if (!q.on) continue; const g = ctx.globalAlpha; ctx.globalAlpha = g * 0.55; CQ.steam(q.x + 2, q.y, t * 0.5 + u * 9 + j, 0.3); ctx.globalAlpha = g; } }
    },
  });
}
