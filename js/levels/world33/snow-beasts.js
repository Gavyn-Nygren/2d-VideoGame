/* Pip & Bo - 33-3 Blizzard Whiteout: who lives on the mountain, drawn with the pen (Dec 2026).
     BLIZ.yeti(x, gy, o)     the yeti, feet at (x, gy), about 320 high. o: arm [near, far] in turns from hanging (radians), or
                             hand [[x, y], [x, y]] round its feet (over: true draws both in front of its face); look -1..1, head (tilt
                             in degrees), jaw 0..1, lift (px), eyes 'open' 'shut' 'happy', hat: true, s its size
     BLIZ.whale(x, y, o)     the narwhal of the lake: o { dir, rot, s, t }, its middle at (x, y)
     BLIZ.avalanche(...)     the wall of snow that comes down behind the sled
   Their pictures are in BLIZ.P too (js/levels/world33/snow-things.js). */
'use strict';

(() => {
  const { lin, F, d, ell, rect, poly, mix, ink, dot, INK } = FLOOD.pen, { add, at, clip, glow, ring } = BLIZ.pen;

  /* ---------- the yeti ---------- */
  const FUR = { dk: '#6f869c', md: '#b4c3cc', lt: '#e6ebe6', hi: '#fbfaf2', ink: '#2f3f54' }, SKIN = '#5d7a96';
  // a coat of long hair over a shape: a shaggy edge, then lock upon lock from the bottom up, each darker at its root.
  // way(x, y) is the direction the hair falls, lit(x, y) from 0 to 1
  const coat = (c, S, o = {}) => {
    const b = S.box(), R = Brush.rng(o.seed || 3), len = o.len || 26, cx = b[0] + b[2] / 2, cy = b[1] + b[3] / 2, way = o.way || ((x, y) => 1.571 - (x - cx) / b[2] * 0.9), lit = o.lit || ((x, y) => clamp(0.52 + (x - cx) / b[2] * 0.75 - (y - cy) / b[3] * 0.62, 0, 1)), E = Quill.shaggy(S, o.step || 9, o.out || 8, o.seed || 3, o.lean === undefined ? 0.7 : o.lean, o.where);
    const g = c.createLinearGradient(b[0], b[1] + b[3], b[0] + b[2], b[1]); g.addColorStop(0, FUR.dk); g.addColorStop(0.45, FUR.md); g.addColorStop(1, FUR.lt); Quill.fill(c, E, g); clip(c, E, () => {
      const n = Math.round(b[2] * b[3] / (o.per || 46)), A = []; for (let i = 0; i < n; i++) { const x = b[0] + R() * b[2], y = b[1] + R() * b[3]; A.push([x, y, R(), R()]); } A.sort((p, q) => q[1] - p[1]); const L = [[], [], [], []]; const COL = [FUR.dk, FUR.md, FUR.lt, FUR.hi];
      A.forEach(([x, y, u, v], i) => { const li = lit(x, y) + (u - 0.5) * 0.44, a = way(x, y) + (v - 0.5) * 0.5, l = len * (0.6 + 0.8 * u), k = li < 0.24 ? 0 : li < 0.5 ? 1 : li < 0.76 ? 2 : 3, bend = (v - 0.5) * 0.7; L[k].push([x, y, x + Math.cos(a) * l * 0.5, y + Math.sin(a) * l * 0.5, x + Math.cos(a + bend) * l, y + Math.sin(a + bend) * l]); void i; });
      // in rows, so that light and dark lie over each other as they would in a coat
      const rows = 5; for (let r = 0; r < rows; r++) for (let k = 0; k < 4; k++) { const Q = L[k].filter((q, i) => i % rows === r); Quill.lines(c, Q, (o.w || 4.2) - (k === 3 ? 1.2 : 0), COL[k], { smooth: true, a: 0.15, b: 0.9, seed: r * 4 + k, wob: 0.2 }); if (r % 2 && k < 3) Quill.lines(c, Q.filter((q, i) => i % 3 === 0).map(q => q.map((z, j) => z + (j & 1 ? 0.6 : 1.8))), 0.9, rgbaOf(FUR.ink, 0.5), { smooth: true, a: 0.2, b: 0.8, seed: r + 9, wob: 0.2 }); }
      if (o.after) o.after(); }); Quill.ink(c, E, o.lw || 1.9, FUR.ink, { seed: o.seed || 3 }); return E;
  };
  const claw = (c, x, y, a, l, w) => { c.save(); c.translate(x, y); c.rotate(a); const S = d(`M${-w} 0 Q${-w * 0.8} ${l * 0.7} 0 ${l} Q${w * 0.9} ${l * 0.6} ${w} 0 Z`); Quill.fill(c, S, '#e9dcc0'); Quill.ink(c, S, 1.1, INK, {}); c.restore(); };
  add('yBody', [-138, -276, 138, 14], c => {
    GALE.foot(c, 0, 3, 112, 0.34);
    for (const s of [1, -1]) { // legs and bare feet
      const f = GALE.blob([s * 54 - 44, 2, s * 54 - 42, -14, s * 54 - 14, -24, s * 54 + 20, -22, s * 54 + 36, -8, s * 54 + 34, 3]); F(c, f, SKIN, { w: 2, per: 18, shade: 0.6 }); for (let i = 0; i < 4; i++) { const x = s * 54 - 38 + i * 16, S = ell(x, -5, 8.4, 7.4); F(c, S, mix(SKIN, '#a9bccb', 0.25), { w: 1.4, per: 14 }); claw(c, x - 3, -1, 0.3, 9, 3.2); } coat(c, GALE.blob([s * 48 - 40, -16, s * 48 - 44, -62, s * 48, -86, s * 48 + 40, -60, s * 48 + 40, -14, s * 48, -10]), { seed: 11 + s, len: 24, per: 34 }); }
    coat(c, GALE.blob([-92, -52, -104, -120, -96, -188, -58, -226, 0, -236, 60, -226, 98, -186, 106, -118, 92, -50, 0, -28]), { seed: 5, len: 34, per: 50, w: 5, step: 12, out: 11, after: () => { // a barrel of a chest, a deep shade under the arms and the head
      const g = c.createRadialGradient(24, -130, 20, 0, -120, 124); g.addColorStop(0, 'rgba(255,250,232,0.24)'); g.addColorStop(0.55, 'rgba(255,250,232,0)'); g.addColorStop(1, 'rgba(38,54,80,0.4)'); c.fillStyle = g; c.fillRect(-140, -260, 280, 270); const h = c.createLinearGradient(0, -232, 0, -168); h.addColorStop(0, 'rgba(32,46,70,0.6)'); h.addColorStop(1, 'rgba(32,46,70,0)'); c.fillStyle = h; c.fillRect(-90, -240, 180, 80); } });
    // locks that hang over the legs
    const L = [], R = Brush.rng(7); for (let i = 0; i < 26; i++) { const x = -88 + i * 7.2; L.push([x, -58 - 14 * Math.sin(i / 25 * 3.14), x + R(-4, 4), -40, x + R(-8, 8), -22 + R(-8, 8)]); } Quill.lines(c, L, 7, '#52677f', { smooth: true, a: 0.2, b: 0.9 }); Quill.lines(c, L, i => 5.2, i => FUR.md, { smooth: true, a: 0.2, b: 0.9 }); lin(c, L.filter((q, i) => i & 1), 2.4, FUR.lt, { smooth: true, a: 0.3, b: 0.9 });
  });
  add('yUp', [-58, -48, 58, 100], c => coat(c, GALE.blob([-34, -4, -24, -24, 0, -28, 24, -24, 35, -2, 32, 44, 22, 78, 0, 84, -22, 78, -32, 42]), { seed: 21, len: 26, per: 34, way: () => 1.571 }));
  add('yLow', [-56, -46, 56, 124], c => {
    // the hand: a broad palm, four thick fingers, claws
    for (let i = 0; i < 4; i++) { const x = -23 + i * 15, a = (i - 1.5) * -0.12; at(c, x, 80, () => { F(c, d('M-7.4 -8 Q-9 14 -5 21 Q0 26 5 21 Q9 14 7.4 -8 Z'), SKIN, { w: 1.7, per: 16 }); lin(c, [[-4, 8, 0, 9.6, 4, 8]], 1, 'rgba(24,34,50,0.7)', { smooth: true }); claw(c, 0, 20, 0, 12, 3.8); }, a); } F(c, GALE.blob([-29, 68, -24, 50, 0, 44, 24, 50, 29, 68, 22, 88, 0, 93, -22, 88]), mix(SKIN, '#8fa5b8', 0.2), { w: 1.9, per: 18 }); lin(c, [[-12, 74, 0, 80, 14, 74]], 1.2, 'rgba(24,34,50,0.6)', { smooth: true });
    coat(c, GALE.blob([-28, -6, -20, -22, 0, -26, 20, -22, 28, -4, 33, 40, 29, 62, 0, 70, -29, 62, -33, 40]), { seed: 22, len: 26, per: 30, way: () => 1.571 });
  });
  // the head. Its face looks to the left; 0, 0 is the neck
  const horn = (c, s) => { const A = [], B = []; for (let i = 0; i <= 16; i++) { const u = i / 16, a = -0.2 - u * 2.05, r = 34 - u * 5, w = 13 * Math.pow(1 - u, 0.72) + 0.6, x = 44 + Math.cos(a) * r + 2, y = -88 + Math.sin(a) * r + 6; A.push([s * (x + Math.cos(a) * w), y + Math.sin(a) * w]); B.push([s * (x - Math.cos(a) * w), y - Math.sin(a) * w]); } const S = Quill.path(g => { A.forEach((p, i) => (i ? g._add(p[0], p[1], 0) : g.moveTo(...p))); B.reverse().forEach(p => g._add(p[0], p[1], 0)); g.closePath(); }); B.reverse(); const g = c.createLinearGradient(s * 90, -70, s * 40, -126); g.addColorStop(0, '#5f4a3c'); g.addColorStop(0.5, '#a88f6c'); g.addColorStop(1, '#efe0bc'); Quill.fill(c, S, g); const L = []; for (let i = 1; i < 14; i++) { L.push([A[i][0], A[i][1], (A[i][0] + B[i][0]) / 2 - s * 2, (A[i][1] + B[i][1]) / 2 + 3, B[i][0], B[i][1]]); } Quill.lines(c, L, 1.3, 'rgba(50,34,26,0.72)', { smooth: true }); Quill.shade(c, S, INK, { a: 0.5, gap: 2.6 }); Quill.ink(c, S, 1.9, INK, { seed: 4 }); };
  const head = (c, eyes, j, hat) => {
    const lx = -8, R = Brush.rng(31); for (const s of [1, -1]) horn(c, s);
    coat(c, GALE.blob([-70, -48, -74, -78, -54, -106, -16, -118, 22, -116, 58, -98, 72, -66, 66, -28, 40, -2, 0, 8, -40, 2, -62, -20]), { seed: 33, len: 27, per: 36, step: 10, out: 9, way: (x, y) => Math.atan2(y + 50, x + 8) * 0.35 + 1.02 + (x < -8 ? 0.72 : 0) });
    // the bare face: heavy brow, broad cheeks, a muzzle
    const FC = GALE.blob([-60, -52, -52, -80, -30, -88, -10, -80, 10, -88, 34, -80, 42, -54, 34, -26, 12, -8 + j * 9, -12, -4 + j * 11, -36, -10 + j * 8, -54, -28]); const g = c.createRadialGradient(8, -66, 8, -8, -48, 62); g.addColorStop(0, '#a3b7c6'); g.addColorStop(0.55, '#7490a8'); g.addColorStop(1, '#46607c'); Quill.fill(c, FC, g); clip(c, FC, () => { Quill.dabs(c, [-62, -90, 106, 90], ['#93abbd', '#4d6883', '#7f98ad'], 40, { size: [8, 26], a: 0.32, turn: 1, seed: 6 }); }); Quill.shade(c, FC, FUR.ink, { a: 0.6, gap: 2.8, k: 0.5 }); Quill.ink(c, FC, 1.6, FUR.ink, { seed: 8 });
    // mouth first: a dark hole with a tongue and tusks from below, or a crooked line
    const my = -26 + j * 3, mw = 22 + j * 5, mh = 3 + j * 19; if (j > 0.05) { const M = GALE.blob([lx - mw, my - 2, lx - mw * 0.5, my - 5 - j * 5, lx + mw * 0.5, my - 5 - j * 5, lx + mw, my - 2, lx + mw * 0.7, my + mh * 0.8, lx, my + mh, lx - mw * 0.7, my + mh * 0.8]); Quill.fill(c, M, '#2a1722'); clip(c, M, () => { if (j > 0.3) { Quill.fill(c, ell(lx, my + mh * 0.92, mw * 0.62, mh * 0.42), '#a8505a'); lin(c, [[lx, my + mh * 0.6, lx, my + mh]], 1.2, 'rgba(60,20,30,0.6)'); } for (const x of [-0.62, -0.2, 0.22, 0.62]) Quill.fill(c, poly([lx + x * mw - 4, my - 6 - j * 5, lx + x * mw + 4, my - 6 - j * 5, lx + x * mw, my + 3 + j * 2]), '#efe4c8'); }); Quill.ink(c, M, 2, INK, {}); }
    else if (eyes === 'happy') { lin(c, [[lx - 26, my - 6, lx - 14, my + 4, lx, my + 7, lx + 14, my + 4, lx + 26, my - 6]], 3, INK, { smooth: true }); lin(c, [[lx - 30, my - 9, lx - 25, my - 5], [lx + 30, my - 9, lx + 25, my - 5]], 2, INK); } else lin(c, [[lx - 24, my + 2, lx - 10, my - 2, lx + 4, my, lx + 22, my + 3]], 2.8, INK, { smooth: true });
    for (const s of [-1, 1]) { const x = lx + s * (mw * 0.56), y = my + (j > 0.05 ? mh * 0.62 : 2), T1 = d(`M${x - 5} ${y} Q${x - 4 + s * 2} ${y - 12} ${x + s * 3} ${y - 17 - j * 4} Q${x + 6} ${y - 8} ${x + 5} ${y} Z`); Quill.fill(c, T1, '#f3e9cf'); Quill.ink(c, T1, 1.4, INK, {}); }
    // the nose
    const N = d(`M${lx - 15} -40 Q${lx - 12} -52 ${lx} -54 Q${lx + 13} -52 ${lx + 15} -40 Q${lx + 8} -33 ${lx} -35 Q${lx - 8} -33 ${lx - 15} -40 Z`); Quill.fill(c, N, '#33475e'); lin(c, [[lx - 6, -49, lx + 2, -51, lx + 9, -47]], 2, 'rgba(190,212,224,0.75)', { smooth: true }); for (const s of [-1, 1]) Quill.fill(c, ell(lx + s * 7, -39, 3.2, 2.2), '#182230'); Quill.ink(c, N, 1.6, INK, {});
    for (const s of [-1, 1]) lin(c, [[lx + s * 18, -42, lx + s * 27, -32, lx + s * 27, -22]], 1.4, 'rgba(30,44,62,0.7)', { smooth: true });
    // eyes under a ridge of brow; two bushes of white over them
    for (const s of [-1, 1]) { const X = lx + s * 21, Y = -62; if (eyes === 'open') { const S = d(`M${X - 11} ${Y} Q${X - 8} ${Y - 11} ${X} ${Y - 11} Q${X + 9} ${Y - 11} ${X + 11} ${Y} Q${X + 6} ${Y + 8} ${X} ${Y + 8} Q${X - 7} ${Y + 8} ${X - 11} ${Y} Z`); Quill.fill(c, S, '#f4ecd6'); clip(c, S, () => { Quill.fill(c, ell(X - 2, Y, 7.4), '#d99a34'); Quill.fill(c, ell(X - 2.6, Y + 0.4, 3.9), '#1c1418'); Quill.fill(c, ell(X - 0.4, Y - 3, 2), '#fff'); c.fillStyle = 'rgba(28,38,56,0.4)'; c.fillRect(X - 12, Y - 13, 24, 6); }); Quill.ink(c, S, 1.8, INK, {}); }
      else lin(c, [eyes === 'happy' ? [X - 10, Y + 4, X - 5, Y - 4, X + 1, Y - 6, X + 6, Y - 3, X + 10, Y + 4] : [X - 10, Y - 2, X - 4, Y + 4, X + 4, Y + 4, X + 10, Y - 2]], 3, INK, { smooth: true }); const up = eyes === 'open' ? s * -4.4 : eyes === 'happy' ? -7 : 0, BW = [], BD = []; for (let i = 0; i < 13; i++) { const u = i / 12 - 0.5, x = X + u * 30, y = Y - 13 + (eyes === 'open' ? -s * u * -11 : eyes === 'happy' ? -6 + u * u * 16 : u * u * 8) * 1 + (eyes === 'open' ? 2 : 0); BD.push([x, y + 3, x + s * 3, y - 5, x + s * (6 + R(0, 5)), y - 9 - R(0, 5)]); BW.push([x, y + 2, x + s * 2.6, y - 4, x + s * (5 + R(0, 4)), y - 8 - R(0, 4)]); } void up; Quill.lines(c, BD, 5.4, FUR.ink, { smooth: true, a: 0, b: 0.8 }); Quill.lines(c, BW, 3.4, FUR.hi, { smooth: true, a: 0, b: 0.8 }); }
    // a beard, a fringe between the horns
    const L = []; for (let i = 0; i < 17; i++) { const x = -44 + i * 4.8; L.push([x, -8 + j * 14 - Math.abs(i - 8) * 1.6, x + R(-4, 2), 6 + j * 12, x + R(-8, 4), 18 + j * 12 - Math.abs(i - 8) * 1.3]); } Quill.lines(c, L, 6.6, FUR.ink, { smooth: true, a: 0.1, b: 0.9 }); Quill.lines(c, L, 4.4, FUR.lt, { smooth: true, a: 0.1, b: 0.9 }); const T2 = []; for (let i = 0; i < 15; i++) { const x = -44 + i * 5.4; T2.push([x + 6, -112, x, -98 - R(0, 5), x - 8 + R(-3, 3), -84 - R(0, 9)]); } if (!hat) { Quill.lines(c, T2, 7, FUR.ink, { smooth: true, a: 0.2, b: 0.9 }); Quill.lines(c, T2, 4.8, FUR.hi, { smooth: true, a: 0.2, b: 0.9 }); }
    else at(c, -2, -96, () => { const S = d('M-40 2 Q-44 -46 0 -50 Q44 -46 40 2 Z'); F(c, S, '#a8453a', { w: 2, per: 30 }); lin(c, [-26, -13, 0, 13, 26].map(x => [x * 0.4, -48, x, -24, x * 1.1, 0]), 1.3, 'rgba(60,16,18,0.6)', { smooth: true }); const B = rect(-46, -10, 92, 18, 8); F(c, B, '#efe3c6', { w: 1.9, per: 30 }); lin(c, Array.from({ length: 11 }, (_, i) => [-40 + i * 8, -8, -41 + i * 8, 6]), 1.1, 'rgba(90,70,50,0.5)'); F(c, Quill.shaggy(ell(0, -54, 12), 5, 3, 3), '#efe3c6', { w: 1.6, per: 24 }); }, 0.06);
  };
  const EY = ['open', 'shut', 'happy']; for (const e of EY) for (let j = 0; j < 4; j++) if (e !== 'happy' || !j) add(`yHead-${e}${j}`, [-104, -152, 104, 58], c => head(c, e, j / 3)); add('yHead-hat', [-104, -170, 104, 58], c => head(c, 'happy', 0, true));

  BLIZ.yeti = (x, gy, o = {}) => {
    const s = o.s || 1, t = reduceMotion ? 0 : G.clock, br = Math.sin(t * 2.1) * 2.2, arm = o.arm || [0.35, -0.35], eyes = o.eyes || 'open', j = Math.round(clamp(o.jaw || 0, 0, 1) * 3), put = (k, X, Y, a = 0) => BLIZ.put(k, X, Y, a ? { rot: a } : undefined);
    ctx.save(); ctx.translate(x, gy - (o.lift || 0)); ctx.scale(s, s); if (o.rot) ctx.rotate(o.rot);
    const limb = (sx, sy, i) => { let hx, hy; if (o.hand && o.hand[i]) [hx, hy] = o.hand[i]; else { hx = sx - Math.sin(arm[i]) * 140; hy = sy + Math.cos(arm[i]) * 140; } const dx = hx - sx, dy = hy - sy, D = clamp(Math.hypot(dx, dy), 30, 152), a = Math.atan2(dy, dx), L1 = 74, L2 = 80, b = Math.acos(clamp((L1 * L1 + D * D - L2 * L2) / (2 * L1 * D), -1, 1)) * (i ? 1 : -1) * (o.bend || 1), ex = sx + Math.cos(a + b) * L1, ey = sy + Math.sin(a + b) * L1; put('yLow', ex, ey, Math.atan2(hy - ey, hx - ex) - Math.PI / 2 || 0.001); put('yUp', sx, sy, a + b - Math.PI / 2 || 0.001); };
    limb(74, -192 + br, 1); put('yBody', 0, 0); const front = o.hand && o.hand.over; if (!front) limb(-78, -190 + br, 0);
    ctx.save(); ctx.translate(-6 + (o.look || 0) * 9, -206 + br * 1.4); ctx.rotate((o.head || 0) * 0.0175); if ((o.look || 0) > 0.3) ctx.scale(-1, 1); put(o.hat ? 'yHead-hat' : `yHead-${eyes}${eyes === 'happy' ? 0 : j}`, 0, 0); ctx.restore(); if (front) { limb(-78, -190 + br, 0); limb(74, -192 + br, 1); } ctx.restore();
  };

  /* ---------- the narwhal ---------- */
  for (let f = 0; f < 3; f++) add('whale' + f, [-196, -84, 256, 96], c => {
    const R = Brush.rng(6), b = (f - 1) * 15, tail = (x, y) => [x, y + b * Math.pow(clamp((-x - 20) / 140, 0, 1), 1.6)], N = (...q) => GALE.blob(q.reduce((a, v, i) => (i & 1 ? a : a.concat(tail(v, q[i + 1]))), []));
    // the far fin, the flukes, the body, the near fin
    F(c, d('M44 32 Q38 60 14 74 Q12 50 22 34 Z'), '#4a6076', { w: 1.7, per: 30 }); at(c, ...tail(-118, 0), () => F(c, d('M6 -6 Q-18 -14 -34 -44 Q-54 -46 -66 -36 Q-52 -16 -50 -2 Q-54 16 -66 34 Q-52 42 -34 38 Q-20 14 6 6 Z'), '#546c82', { w: 2, per: 30, mark: () => lin(c, [[-8, -4, -36, -20, -52, -34], [-8, 4, -36, 18, -52, 32], [-10, 0, -46, -2]], 1.1, 'rgba(24,38,54,0.5)', { smooth: true }) }), b * 0.012);
    const S = N(118, -8, 106, -36, 70, -50, 20, -52, -40, -40, -90, -18, -126, -4, -126, 5, -92, 18, -44, 34, 16, 44, 70, 42, 106, 24); const g = c.createLinearGradient(0, -52, 0, 46); g.addColorStop(0, '#5d7489'); g.addColorStop(0.42, '#9fb4bf'); g.addColorStop(0.72, '#dbe3de'); g.addColorStop(1, '#b4c4c6'); Quill.fill(c, S, g);
    clip(c, S, () => { Quill.dabs(c, [-128, -54, 250, 100], ['#7f96a6', '#c9d6d6', '#53697e'], 70, { size: [14, 50], a: 0.24, ang: 0.05, turn: 0.2, seed: 5 }); for (let i = 0; i < 230; i++) { const x = R(-124, 112), v = Math.pow(R(), 1.8), y = -50 + v * 84, q = tail(x, y); c.fillStyle = `rgba(42,58,78,${0.2 + 0.5 * (1 - v)})`; c.beginPath(); c.ellipse(q[0], q[1], R(1.4, 6), R(1, 3.6), R(-0.4, 0.4), 0, 6.3); c.fill(); } lin(c, [[...tail(-96, 12), -30, 27, 30, 32, 84, 24]], 1.1, 'rgba(40,58,78,0.4)', { smooth: true }); lin(c, [[...tail(-70, -28), -20, -44, 40, -47]], 3, 'rgba(236,244,240,0.55)', { smooth: true, a: 0.4, b: 0.6 }); }); Quill.shade(c, S, '#22344a', { a: 0.5, gap: 3.4, k: 0.4 }); Quill.ink(c, S, 2.4, '#1d2c40', { seed: 4 });
    F(c, d('M20 26 Q14 60 -18 78 Q-30 62 -14 30 Z'), '#5d7489', { w: 2, per: 26 }); lin(c, [[8, 32, -2, 58, -16, 72]], 1.1, 'rgba(24,38,54,0.5)', { smooth: true });
    // an old scar, the mouth, a small dark eye that has seen a lot
    lin(c, [[40, -34, 50, -20], [47, -36, 57, -22], [54, -36, 63, -24]], 1.5, 'rgba(240,244,238,0.8)'); lin(c, [[116, 8, 104, 14, 90, 13, 80, 7]], 2.2, '#1d2c40', { smooth: true }); Quill.fill(c, ell(78, -14, 7.4, 7), '#dfe6e0'); Quill.fill(c, ell(80, -13.4, 5, 5.4), '#1a141c'); Quill.fill(c, ell(81.8, -16, 1.8), '#fff'); Quill.ink(c, ell(78, -14, 7.4, 7), 1.5, '#1d2c40', {}); lin(c, [[68, -24, 78, -25, 90, -19]], 2.8, '#2f4358', { smooth: true });
    // the tusk, twisted
    at(c, 110, -14, () => { const T1 = d('M-6 -8 L126 -1 L-6 8 Z'), g2 = c.createLinearGradient(0, -8, 0, 8); g2.addColorStop(0, '#fbf3dc'); g2.addColorStop(1, '#b89c6c'); Quill.fill(c, T1, g2); const L = []; for (let i = 0; i < 15; i++) { const x = i * 8.4 - 4, w = 7.6 * (1 - x / 128); L.push([x - 2, -w, x + 5, 0, x + 2, w]); } Quill.lines(c, L, 1.5, 'rgba(110,80,44,0.8)', { smooth: true }); Quill.ink(c, T1, 1.8, INK, {}); }, -0.1);
  });
  BLIZ.whale = (x, y, o = {}) => { const t = o.t || 0, u = Math.sin(t * 4.4), f = u < -0.4 ? 0 : u > 0.4 ? 2 : 1; BLIZ.put('whale' + f, x, y, { rot: o.rot || 0.0001, s: o.s || 1, sx: o.dir || 1 }); };
  // two of the station's crew in their parkas, arms down or up
  for (const [i, col, sk, hair] of [[0, '#cf9a3a', '#e6b48c', '#4a3428'], [1, '#a8453a', '#a8714c', '#241a1c']]) for (const up of [0, 1]) add('crew' + i + up, [-24, -78, 24, 6], c => {
    QB.shadow(c, 0, 1, 13, 0.3); for (const s of [-1, 1]) { lin(c, [[s * 5, -20, s * 5.6, -4]], 9.4, INK); lin(c, [[s * 5, -20, s * 5.6, -4]], 7, '#3f4a5c'); F(c, d(`M${s * 5.6 - 6} 1 L${s * 5.6 - 5} -7 L${s * 5.6 + 5} -7 L${s * 5.6 + 8} 1 Z`), '#4a3428', { w: 1.2, per: 16 }); } const arm = s => { const q = up ? [s * 9, -38, s * 18, -48, s * 15, -63] : [s * 9, -38, s * 14, -28, s * 12, -18]; lin(c, [q], 9.4, INK, { smooth: true }); lin(c, [q], 6.8, col, { smooth: true }); F(c, ell(q[4], q[5], 4.4), '#efe3c6', { w: 1.2, per: 14 }); };
    arm(-1); F(c, d('M-12 -16 Q-13.6 -38 -7 -44 L7 -44 Q13.6 -38 12 -16 Q0 -11 -12 -16 Z'), col, { w: 1.7, per: 18 }); lin(c, [[0, -43, 0.6, -15]], 1.3, INK); lin(c, [[-9, -24, -4, -24], [4, -24, 9, -24]], 1.2, INK); arm(1); F(c, Quill.shaggy(ell(0, -53, 12, 12), 4, 2.6, 4), '#e9dcc0', { w: 1.5, per: 18 }); F(c, ell(0.6, -52.6, 7.8, 8.2), sk, { w: 1.2, per: 14 }); Quill.fill(c, d('M-7 -55 Q-3 -61 3 -60 Q8 -58 8 -54 Q2 -57.6 -7 -55 Z'), hair); for (const x of [-2.4, 3.8]) dot(c, x, -52.6, 1.3, INK, 0); lin(c, [[-2, -48.6, 1, -46.8, 4.4, -48.8]], 1.3, INK, { smooth: true });
  });
  // firs that tear past close to the eye, dark against the snow
  for (let k = 0; k < 2; k++) add('nearfir' + k, [-170, -500, 170, 60], c => WINTER.pine(c, 0, 40, 470, 7 + k, { leaf: '#1f3a44', snow: '#8fa9b8', trunk: '#2a2a30', foot: false }));
  // a small fish, seen from the side
  add('trout', [-22, -12, 22, 12], c => { F(c, d('M18 0 Q8 -9 -6 -7 L-18 -9 L-14 0 L-18 9 L-6 7 Q8 8 18 0 Z'), '#7f9a9c', { w: 1.3, per: 20 }); dot(c, 11, -2, 1.4, INK, 0); lin(c, [[6, -5, 5, 5], [-4, -4, 2, 0, -4, 4]], 0.8, 'rgba(30,44,54,0.6)', { smooth: true }); });

  /* ---------- the avalanche ---------- */
  // one head of flying snow, four of them: lit from the upper right, blue in its folds, open at the bottom so that they run together
  for (let i = 0; i < 4; i++) add('puff' + i, [-118, -118, 118, 118], c => {
    const R = Brush.rng(60 + i * 7), B = [[0, 6, 62]]; for (let k = 0; k < 9; k++) { const a = -3.5 + k / 8 * 3.9 + R(-0.12, 0.12), q = R(44, 58); B.push([Math.cos(a) * q, Math.sin(a) * q + 4, R(26, 40)]); } B.sort((a, b) => a[1] - b[1]); QB.billow(c, B, { lite: '#fbf9ef', mid: '#d3dde3', dark: '#93a9bd', ink: '#34465e' }, 11 + i * 5);
    c.save(); c.globalCompositeOperation = 'destination-out'; const g = c.createLinearGradient(0, 20, 0, 96); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, '#000'); c.fillStyle = g; c.fillRect(-120, 20, 240, 100); c.restore();
  });
  // lumps it throws ahead
  for (let i = 0; i < 3; i++) add('clod' + i, [-16, -16, 16, 16], c => { const R = Brush.rng(80 + i), q = []; for (let k = 0; k < 7; k++) { const a = k / 7 * 6.283, r = R(8, 12.6); q.push(Math.cos(a) * r, Math.sin(a) * r); } const S = poly(q); Quill.fill(c, S, i === 2 ? '#9fc4d2' : '#eef1ea'); Quill.fill(c, poly([q[2], q[3], q[4], q[5], q[6], q[7], q[8], q[9], 0, 0]), i === 2 ? '#5b8fa8' : '#a3b8c7'); Quill.ink(c, S, 1.5, '#34465e', { seed: i }); });
  // a boiling wall of snow: its front at x, its foot following foot(x), h high. The crest hangs over and keeps rolling down the
  // front. over: somebody who rides on its crest
  BLIZ.avalanche = (x, foot, h, t, over) => {
    const V = Cam.view(), L = V.x - 120; if (x < V.x - 170) return; const put = (i, X, Y, s, a = 0) => BLIZ.put('puff' + (i & 3), X, Y, { s, rot: Math.sin(a) * 0.16 || 0.001 }), top = X => foot(X) - h * (0.92 + 0.08 * Math.sin(X * 0.013 + t * 2.4)) - clamp((x - 160 - X) * 0.12, 0, 60), c = Quill.raw(ctx);
    // the body behind them, and the snow dust that flies off over it
    const g = c.createLinearGradient(0, foot(x) - h, 0, foot(x) + 60); g.addColorStop(0, '#dfe6e6'); g.addColorStop(0.5, '#b3c4d0'); g.addColorStop(1, '#7f97ad'); c.fillStyle = g; c.beginPath(); c.moveTo(L, foot(L) + 14); for (let X = L; X < x - 90; X += 40) c.lineTo(X, top(X) + 30); c.quadraticCurveTo(x - 40, foot(x) - h * 0.8, x - 20, foot(x) - h * 0.4); c.lineTo(x + 6, foot(x) + 12); for (let X = x; X > L; X -= 40) c.lineTo(X, foot(X) + 14); c.closePath(); c.fill();
    const row = (dx, sp, off, sz, dy) => { const k0 = Math.floor((L - t * sp) / dx); for (let k = k0; k * dx + t * sp < x - off; k++) { const X = k * dx + t * sp, q = hash(k, dx | 0); put(q, X, dy(X, k), sz * (0.86 + (q >>> 6) % 30 / 100), t * 1.5 + k); } };
    row(82, 64, 104, 0.92, (X, k) => top(X) + 26 + Math.sin(t * 3 + k * 2) * 7); if (over) over(); row(96, 44, 84, 0.86, (X, k) => foot(X) - h * 0.52 + Math.sin(t * 2.6 + k) * 8); row(104, 26, 74, 0.72, (X, k) => foot(X) - h * 0.2 + Math.sin(t * 2.2 + k * 3) * 6);
    // the crest leans out and tumbles down the front, over and over
    for (let k = 0; k < 9; k++) { const u = (k / 9 + t * 0.32) % 1, a = -1.15 + u * 2.35, X = x - 100 + Math.cos(a) * 96, Y = foot(X) - h * 0.42 + Math.sin(a) * h * 0.5; put(k * 3, X, Y, (0.5 + (k % 3) * 0.1) * Math.min(1, u * 5, (1 - u) * 4), t * 2 + k * 2); }
    for (let k = 0; k < 8; k++) { const u = (k / 8 + t * 0.8) % 1, X = x - 120 + u * 170, Y = foot(X) - 16 - Math.sin(u * 3.14) * 26; put(k, X, Y, 0.38 * Math.sin(u * 3.14), t * 4 + k); }
    for (let i = 0; i < 18; i++) { const q = hash(i, 77), u = (q % 997 / 997 + t * (0.8 + i % 5 * 0.12)) % 1, X = x - 24 + u * 180, Y = foot(X) - h * 0.5 * ((q >>> 8) % 100 / 100 + 0.1) * (1 - u) - Math.sin(u * 3.14) * 80 - 8, s = 0.35 + (q >>> 14) % 8 / 10; BLIZ.put('clod' + i % 3, X, Y, { s, rot: t * 4 + i }); }
    if (!Quill.scouting && Math.random() < 0.7) FX.dust(x + 20, foot(x + 20), -1, 1, '#ffffff');
  };
})();
