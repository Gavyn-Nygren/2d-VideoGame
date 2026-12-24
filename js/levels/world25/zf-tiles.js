/* Pip & Bo - 25-1 Defend the Heart: the ground, the fort's blocks and what stands on them, put together from the pen
   pictures of acre-fort.js.
   The farm's whole earth is painted once (land), and once more dark and scratched for what lies behind a hole (pit). A chunk
   of 6 x 6 cells cuts out of the two what is there now, with a rough edge, an ink line and a lip of light where it meets the
   air, and is made again when a cell in or near it changes (st.touched). What players build is cut from a wall of its kind
   that runs on from cell to cell, with a rim (a cap plank, coping stones, an angle iron) only where the wall ends.
   Cracks, white hits, turrets and pieces that fall (drawPiece) are live. */
'use strict';

const ZFT = (() => {
  const { CO, RO, idx, cellAt } = ZFK, CH = 6, PAD = 18, S0 = CH * T, pic = (...a) => AV.pic(...a);
  const COL = { dirt: '#a58a5e', stone: '#7c828a', wood: '#8f6c48', metal: '#7f8a8f', crystal: '#c9728f', turret: '#737b7c', iron: '#a8623c', coins: '#d9a83f' };
  const SOIL = { body: 'earth', col: '#7a5a40', col2: '#5e4330', deep: '#2b2024', stone: '#8c8d88', top: 'grass', grass: '#918c49', grass2: '#5f6737', flowers: ['#e4d5a8', '#cf9a45', '#d8c9b8'], pure: true };
  const ROCK = { body: 'rock', col: '#74797f', col2: '#5a6068', deep: '#25262e', stone: '#96989a', pure: true }, SPUR = { body: 'rock', col: '#54535f', col2: '#43424e', deep: '#1c1a23', stone: '#6c6b76', pure: true }, BED = { body: 'rock', col: '#3f3e49', col2: '#32313b', deep: '#15141b', stone: '#55545f', pure: true };
  const isN = c => !!c && c.by < 0, F = (x, y, k) => (hash(x * 7 + k, y * 13 + k * 3) % 1000) / 1000;
  const any = (x, y) => x < 0 || x >= CO || y >= RO || !!cellAt(x, y);

  /* ---------- the farm's earth, 480 px to a picture. Everything in it is laid out for the whole farm, so the pictures join ---------- */
  const PW = 480, LY = 346, LH = 440, rows = i => ZF.stone[clamp(i, 0, CO - 1)] * T;
  // where the earth ends and the rock begins, near the row that says so
  const bed = X => { const u = X / T - 0.5, i = Math.floor(u), k = clamp((u - i - 0.5) / 0.4 + 0.5, 0, 1); return rows(i) + (rows(i + 1) - rows(i)) * k * k * (3 - 2 * k) + Quill.n1(3, X * 0.05) * 3.4 + Quill.n1(8, X * 0.17) * 1.6; };
  // old things in the ground: [col, row, which (QLand.buried)]
  const OLD = [[8, 16, 4], [31, 15, 4], [19, 16, 0], [40, 17, 0], [6, 18, 3], [30, 18, 5], [2, 20, 1], [17, 18, 2], [10, 22, 0], [39, 23, 1], [46, 20, 3], [28, 22, 2], [45, 17, 0], [33, 22, 1], [1, 23, 5]];
  function land(c, x0, x1) {
    const R = Brush.rng(17), see = (x, r) => x > x0 - r && x < x1 + r, top = LY, foot = LY + LH, ink = '#2a1c16'; for (const k of QRock.cliff(c, ROCK, x0, 14 * T, x1, foot, { B: 54, W: 42, seed: 4 })) void k;
    // the earth: brushed on, darker mould on top, clay where it lies on the rock
    const E = Quill.path(g => { g.moveTo(x0 - 2, top); g.lineTo(x1 + 2, top); for (let X = Math.ceil(x1 / 6) * 6 + 6; X >= x0 - 8; X -= 6) g.lineTo(X, bed(X)); g.closePath(); }), up = x => ZF.surf[clamp(Math.floor(x / T), 0, CO - 1)] * T;
    AP.inside(c, E, d => {
      d.fillStyle = SOIL.col; d.fillRect(x0 - 2, top, x1 - x0 + 4, LH); const B = Quill.brush(d);
      for (let i = 0; i < 1500; i++) { const X = R(-20, ZF.W + 20), Y = R(top, 530), l = R(16, 60), k = R(), v = R(-0.25, 0.25), a = R(0.24, 0.55), dp = Y - up(X), n = R.int(1, 4); if (!see(X, 40)) continue; const col = dp < 16 ? (k < 0.5 ? '#4a3527' : '#5c4433') : Y > bed(X) - 20 ? (k < 0.5 ? '#9a7048' : '#86603f') : k < 0.3 ? '#8f6d4d' : k < 0.6 ? '#684a35' : k < 0.8 ? '#a07a55' : '#57402f'; B.dab(X, Y, v, l, 0.3, col, n, a); } B.done();
      const L = [], D = [], W0 = []; for (let i = 0; i < 1300; i++) { const X = R(0, ZF.W), Y = R(top, 530), r = R(0.5, 1.5), k = R(); if (see(X, 4)) (k < 0.45 ? L : D).push([X, Y, r]); } for (const [M, col] of [[L, 'rgba(236,208,164,0.6)'], [D, 'rgba(36,22,18,0.6)']]) { d.fillStyle = col; d.beginPath(); for (const [x, y, r] of M) { d.moveTo(x + r, y); d.ellipse(x, y, r * 1.3, r * 0.8, 0, 0, 6.3); } d.fill(); }
      for (let i = 0; i < 260; i++) { const X = R(0, ZF.W), Y = R(top + 20, 530), l = R(8, 26), b = R(-3, 3); if (see(X, 30)) W0.push([X, Y, X + l * 0.5, Y + b, X + l, Y + b * 0.4]); } Quill.lines(d, W0, 0.9, 'rgba(42,26,20,0.55)', { smooth: true, seed: 3, wob: 0.4 });
      for (let i = 0; i < 230; i++) { const X = R(0, ZF.W), low = R() < 0.55, Y = low ? bed(X) - R(2, 16) : R(top + 14, 500), r = low ? R(4, 11) : R(2.4, 6), h = R.int(1, 99999); if (see(X, 14)) QLand.stone(d, X, Y, r, ['#8c8d88', '#8a7a66', '#7b8790', '#a08a6c'][h % 4], h, SOIL); }
      // roots under the turf, a few of them long
      for (let i = 0; i < 150; i++) { const X = R(0, ZF.W), big = R() < 0.16, l = big ? R(40, 74) : R(12, 30), dx = R(-1, 1), w = big ? 2.8 : 1.3, m = R(0.2, 0.5), sd = R.int(1, 99); if (!see(X, 60)) continue; const y = up(X) + 5, q = [X, y, X + dx * l * 0.2 + 3, y + l * 0.35, X + dx * l * 0.35 - 3, y + l * 0.7, X + dx * l * 0.6, y + l]; Quill.line(d, q, w + 1, 'rgba(36,22,18,0.75)', { smooth: true, a: 0, b: 0.92, seed: sd }); Quill.line(d, q, w * 0.78, hexOf(qMix('#7a5a40', '#d8b487', m)), { smooth: true, a: 0, b: 0.92, seed: sd }); }
      for (const [i, m, o] of OLD) if (m < 17 && see(i * T, 40)) QLand.buried(d, i * T + 15, m * T + 14, (o << 12) + i, SOIL);
    });
    { const q = []; for (let X = x0 - 12; X <= x1 + 12; X += 6) q.push(X, bed(X)); Quill.line(c, q, 1.8, ink, { a: 0, b: 0, seed: 5, wob: 0.3 }); const H1 = []; for (let X = Math.floor(x0 / 5) * 5; X < x1 + 5; X += 5) if (hash(X, 3) % 3) H1.push([X, bed(X) + 1.5, X - 3, bed(X) + 7 + hash(X, 5) % 5]); Quill.lines(c, H1, 1, 'rgba(30,24,28,0.7)', { a: 0, b: 0.6, seed: 4 }); }
    for (const [i, m, o] of OLD) if (m >= 17 && see(i * T, 40)) QLand.buried(c, i * T + 15, m * T + 15, (o << 12) + i, ROCK);
    // the deeper, the darker; and at the bottom of it all what no spade gets through
    const g = c.createLinearGradient(0, 450, 0, foot); g.addColorStop(0, 'rgba(24,18,30,0)'); g.addColorStop(1, 'rgba(24,18,30,0.5)'); c.fillStyle = g; c.fillRect(x0, 450, x1 - x0, foot - 450);
    // a spur of it stands under the farmyard and carries the old stones and the heart; the seam the heart grew from runs down it
    const [s0, s1] = [ZF.footing[0] * T, (ZF.footing[1] + 1) * T], sy = (ZF.ground + 1) * T - 4; if (see((s0 + s1) / 2, 140)) {
      const side = (X, k) => Y => X + Quill.n1(20 + k, Y * 0.07) * 3 + Quill.n1(25 + k, Y * 0.23) * 1.2, L = [], M = []; for (let Y = sy; Y <= foot; Y += 6) { L.push(side(s0, 1)(Y), Y); M.push(side(s1, 2)(Y), Y); }
      const P = Quill.path(q => { q.moveTo(L[0], sy); for (let i = 2; i < L.length; i += 2) q.lineTo(L[i], L[i + 1]); for (let i = M.length - 2; i >= 0; i -= 2) q.lineTo(M[i], M[i + 1]); q.closePath(); });
      AP.inside(c, P, d => {
        for (const k of QRock.cliff(d, SPUR, s0 - 10, sy - 8, s1 + 10, foot, { B: 50, W: 46, seed: 12 })) void k; const V = Brush.rng(41), seam = [];
        const run = (x, y, a, l, w) => { const q = [x, y]; let X = x, Y = y; for (let i = 0; i < l; i++) { X += Math.sin(a + V(-0.7, 0.7)) * 15; Y += 13 + V(0, 7); q.push(X, Y); if (w > 1.6 && V() < 0.42) run(X, Y, V() < 0.5 ? -1 : 1, V.int(2, 4), w * 0.55); } seam.push([q, w]); };
        for (const [x, a, l, w] of [[-14, -0.25, 9, 4.2], [10, 0.2, 12, 5], [34, 0.5, 6, 2.6], [-40, -0.5, 5, 2.4]]) run((s0 + s1) / 2 + x, sy + 2, a, l, w);
        for (const [q, w] of seam) Quill.line(d, q, w + 3, 'rgba(20,10,20,0.7)', { a: 0, b: 0.85, seed: 3 }); for (const [q, w] of seam) Quill.line(d, q, w, '#a8456f', { a: 0, b: 0.85, seed: 3 }); for (const [q, w] of seam) Quill.line(d, q.map((v, i) => (i & 1 ? v : v - w * 0.2)), w * 0.36, '#f3a9c4', { a: 0, b: 0.9, seed: 3 });
        const h = d.createLinearGradient(0, sy, 0, foot); h.addColorStop(0, 'rgba(20,14,26,0)'); h.addColorStop(1, 'rgba(20,14,26,0.42)'); d.fillStyle = h; d.fillRect(s0 - 10, sy, s1 - s0 + 20, foot - sy);
      });
      for (const [q, s] of [[L, 1], [M, -1]]) { Quill.line(c, q, 2.3, '#17141c', { a: 0, b: 0, seed: 8, wob: 0.3 }); Quill.line(c, q.map((v, i) => (i & 1 ? v : v + s * 2.6)), 1, 'rgba(176,172,190,0.4)', { a: 0, b: 0, seed: 9 }); }
    }
    const Y0 = ZF.bedRow * T, lip = X => Y0 + 1 + Quill.n1(12, X * 0.06) * 3.4 + Quill.n1(5, X * 0.21) * 1.4, P = Quill.path(q => { q.moveTo(x0 - 2, foot + 2); for (let X = x0 - 8; X <= x1 + 8; X += 6) q.lineTo(X, lip(X)); q.lineTo(x1 + 2, foot + 2); q.closePath(); }); AP.inside(c, P, d => { for (const k of QRock.cliff(d, BED, x0, Y0 - 8, x1, foot, { B: 44, W: 58, seed: 9 })) void k; }); const q = []; for (let X = x0 - 12; X <= x1 + 12; X += 6) q.push(X, lip(X)); Quill.line(c, q, 2.4, '#121118', { a: 0, b: 0, seed: 6, wob: 0.3 }); Quill.line(c, q.map((v, i) => (i & 1 ? v + 2.6 : v)), 1, 'rgba(170,170,190,0.45)', { a: 0, b: 0, seed: 7 });
  }
  // the old stones under the heart and the two stalls: long dressed blocks, set in the earth long before there was a farm
  const footing = () => { const x0 = ZF.footing[0] * T, x1 = (ZF.footing[1] + 1) * T, y = ZF.ground * T; return pic('footing', x0, y - 1, x1, y + T + 1, 1.2, c => {
    c.fillStyle = '#2c211d'; c.fillRect(x0, y - 2, x1 - x0, T + 4); let x = x0; const W = [44, 58, 40, 52, 34, 12]; W.forEach((w, i) => { const P = AP.poly(x + 1.4, y + 2, x + 5, y + 0.6, x + w - 4, y + 1.2, x + w - 1, y + 4, x + w - 1.2, y + T - 5, x + w - 5, y + T - 1.4, x + 4, y + T - 1.6, x + 1, y + T - 6); Quill.form(c, P, ['#79736a', '#6d6a66', '#807868', '#716c64', '#7b7469', '#6d6a66'][i], { w: 1.8, ink: '#1f1716', ang: 0.5 + i * 0.3, size: [6, 15], shade: 0.45, seed: i + 3 }); Quill.lines(c, [[x + 7, y + 5, x + w - 8, y + 4.4], [x + 5, y + 7, x + 4.6, y + 15]], 1.1, 'rgba(236,224,196,0.4)', { a: 0.1, b: 0.6, seed: i }); if (w > 30) Quill.lines(c, [[x + w * 0.6, y + 2, x + w * 0.55, y + 10, x + w * 0.64, y + 17]], 1, 'rgba(24,16,18,0.6)', { a: 0, b: 0.8, seed: i + 9 }); x += w; });
  }); };
  const ground = i => pic('land' + i, i * PW - 3, LY, (i + 1) * PW + 3, LY + LH, 1.15, c => land(c, i * PW - 3, (i + 1) * PW + 3));
  // the same, far back in the dark behind a hole, with the marks of claws and picks in it
  let pits = {}; KEPT.push(() => { pits = {}; });
  function pit(i) {
    const p = ground(i); if (!p) return null; const was = pits[i]; if (was && was.from === p.cv) return was; const cv = document.createElement('canvas'); cv.width = p.cv.width; cv.height = p.cv.height; const c = cv.getContext('2d'), k = cv.width / p.w; c.drawImage(p.cv, 0, 0); c.globalCompositeOperation = 'multiply'; c.fillStyle = '#5f5460'; c.fillRect(0, 0, cv.width, cv.height); c.globalCompositeOperation = 'source-over'; c.fillStyle = 'rgba(30,24,36,0.34)'; c.fillRect(0, 0, cv.width, cv.height);
    c.scale(k, k); c.translate(-p.x0, -p.y0); c.lineCap = 'round'; const R = Brush.rng(i * 7 + 5), A = [], B = []; for (let n = 0; n < 70; n++) { const x = p.x0 + R(8, p.w - 20), y = R(LY + 20, LY + LH - 80), a = R(0.6, 1.4), l = R(7, 15); for (let j = 0; j < 3; j++) { const q = [x + j * 3.6, y + j * 1.2, x + j * 3.6 + Math.cos(a) * l * 0.5 + 0.8, y + Math.sin(a) * l * 0.5, x + j * 3.6 + Math.cos(a) * l, y + j + Math.sin(a) * l]; A.push(q); B.push(q.map((v, m) => (m & 1 ? v : v + 1.1))); } }
    Quill.lines(c, B, 0.8, 'rgba(214,196,176,0.16)', { smooth: true, a: 0.2, b: 0.6, seed: 2 }); Quill.lines(c, A, 1.3, 'rgba(16,10,16,0.6)', { smooth: true, a: 0.2, b: 0.6, seed: 2 }); return (pits[i] = Object.assign({}, p, { cv: Pictures.still(cv), from: p.cv }));
  }
  // the turf, one picture for every level stretch of the old surface: [first col, last col, open at its left, at its right]
  const RUNS = (() => { const L = []; for (let x = 0; x < CO; x++) { const q = L[L.length - 1]; if (q && ZF.surf[q[0]] === ZF.surf[x]) q[1] = x; else L.push([x, x]); } return L.map(([a, b]) => [a, b, a > 0 && ZF.surf[a - 1] > ZF.surf[a], b < CO - 1 && ZF.surf[b + 1] > ZF.surf[b]]); })();
  const turf = n => { const [a, b, l, r] = RUNS[n], y = ZF.surf[a] * T; return pic('turf' + n, a * T - 6, y - 17, (b + 1) * T + 6, y + 19, 1.15, c => { QLand.strip(c, SOIL, a * T - (l ? 3 : 0), (b + 1) * T + (r ? 3 : 0), y, l, r); const R = Brush.rng(n + 4); for (let x = a * T + 10; x < b * T; x += R(26, 90)) QB.leaf(c, x, y - 1.5, R(4.5, 7), R(-0.5, 0.5) + (R() < 0.5 ? 3.14 : 0), R.pick(AV.FALL)); }); };
  const runOf = x => RUNS.findIndex(q => x >= q[0] && x <= q[1]);
  const tuft = s => pic('tuft' + s, -9, -14, 9, 16, 1.15, c => { const L = [], R = Brush.rng(s + 5); for (let i = 0; i < 13; i++) { const x = -s * R(0, 5), l = R(5, 13); L.push([x, R(-1, 4), x + s * R(1, 4), l * 0.4, x + s * R(1, 5), l]); } Quill.lines(c, L, 2.6, '#3d3f24', { smooth: true, a: 0, b: 0.7, seed: 2 }); Quill.lines(c, L, 1.5, '#7f7c40', { smooth: true, a: 0, b: 0.7, seed: 2 }); });
  const wall = k => pic('wall' + k, -3, -3, S0 + 3, S0 + 3, 1.2, c => AP.wall[k](c, S0)), rim = (k, s) => pic('rim' + k + s, -3, -3, T + 3, T + 3, 1.2, c => AP.rim[k](c, s)), ore = (k, v) => pic('ore' + k + v, -18, -18, 18, 18, 1.2, c => AP.ore(c, k, v));
  const lay = (c, p, x, y) => c.drawImage(p.cv, x + p.x0, y + p.y0, p.w, p.h);

  /* ---------- a chunk ---------- */
  // the open sides of a cell of natural ground, a little uneven. { P: its outline, E: [side, line] for each open side }
  function edge(x, y) {
    const X = x * T, Y = y * T, u = any(x, y - 1), r = any(x + 1, y), d = any(x, y + 1), l = any(x - 1, y), q = 6, n = (k, m = 2.2) => F(x, y, k) * m, hv = (a, b) => F(a, b, 31) * 1.7, P = [], E = [], side = (s, L) => { P.push(...L); E.push([s, L]); }, g = 0.6;
    if (u) P.push(X - (l ? g : 0), Y - g, X + T + (r ? g : 0), Y - g); else side(0, [...(l ? [X, Y + (any(x - 1, y - 1) ? 0 : hv(x, y))] : [X + q, Y + 0.5]), X + 9, Y + n(1), X + 16, Y + n(2), X + 23, Y + n(3), ...(r ? [X + T, Y + (any(x + 1, y - 1) ? 0 : hv(x + 1, y))] : [X + T - q, Y + 0.5, X + T - 2, Y + 2, X + T - 0.6, Y + q])]);
    if (r) P.push(X + T + g, Y + (u ? 0 : 2), X + T + g, Y + T - (d ? 0 : 2)); else side(1, [...(u ? [X + T - (any(x + 1, y - 1) ? 0 : hv(y, x + 1)), Y] : [X + T - 0.6, Y + q]), X + T - n(4), Y + 11, X + T - n(5), Y + 18, ...(d ? [X + T - (any(x + 1, y + 1) ? 0 : hv(y + 1, x + 1)), Y + T] : [X + T - 0.6, Y + T - q, X + T - 2, Y + T - 2, X + T - q, Y + T - 0.5])]);
    if (d) P.push(X + T + (r ? g : 0), Y + T + g, X - (l ? g : 0), Y + T + g); else side(2, [...(r ? [X + T, Y + T - (any(x + 1, y + 1) ? 0 : hv(x + 1, y + 1))] : [X + T - q, Y + T - 0.5]), X + 22, Y + T - n(6), X + 14, Y + T - n(7), X + 7, Y + T - n(8), ...(l ? [X, Y + T - (any(x - 1, y + 1) ? 0 : hv(x, y + 1))] : [X + q, Y + T - 0.5, X + 2, Y + T - 2, X + 0.6, Y + T - q])]);
    if (l) P.push(X - g, Y + T - (d ? 0 : 2), X - g, Y + (u ? 0 : 2)); else side(3, [...(d ? [X + (any(x - 1, y + 1) ? 0 : hv(y + 1, x)), Y + T] : [X + 0.6, Y + T - q]), X + n(9), Y + 19, X + n(10), Y + 11, ...(u ? [X + (any(x - 1, y - 1) ? 0 : hv(y, x)), Y] : [X + 0.6, Y + q, X + 2, Y + 2, X + q, Y + 0.5])]);
    return { P, E };
  }
  // true when every picture it needed was there
  function paintChunk(c, gx, gy) {
    const x0 = gx * CH - 1, y0 = gy * CH - 1, x1 = x0 + CH + 1, y1 = y0 + CH + 1, st = G.mst, each = fn => { for (let y = Math.max(0, y0); y <= Math.min(RO - 1, y1); y++) for (let x = Math.max(0, x0); x <= Math.min(CO - 1, x1); x++) fn(x, y, cellAt(x, y)); }; let all = true;
    const a0 = Math.max(0, Math.floor((x0 * T - PAD) / PW)), a1 = Math.min(2, Math.floor((x1 * T + T + PAD) / PW)), spread = (get, flat) => { for (let i = a0; i <= a1; i++) { const p = get(i); if (p) lay(c, p, 0, 0); else { all = false; c.fillStyle = flat; c.fillRect(i * PW, LY, PW, LH); } } };
    const cut = []; each((x, y, q) => { if (isN(q)) cut.push([x, y, q, edge(x, y)]); }); const trace = (dx = 0, dy = 0) => { c.beginPath(); for (const [, , , { P }] of cut) { c.moveTo(P[0] + dx, P[1] + dy); for (let i = 2; i < P.length; i += 2) c.lineTo(P[i] + dx, P[i + 1] + dy); c.closePath(); } };
    // 1. behind a hole: the back wall, in the shade of what stands round it
    let hole = false; c.save(); c.beginPath(); each((x, y, q) => { if (y >= ZF.surf[x] && !isN(q) || y >= ZF.surf[x] && isN(q)) { const t = y === ZF.surf[x] ? 6 : 0; c.rect(x * T - 0.5, y * T - 0.5 + t, T + 1, T + 1 - t); if (!q || q.by >= 0) hole = true; } });
    if (hole) { c.clip(); spread(pit, '#33262a'); c.fillStyle = 'rgba(12,7,12,0.34)'; for (const [dx, dy] of [[-7, 9], [-4, 5], [3, 4]]) { trace(dx, dy); c.fill(); } } c.restore();
    // 2. the ground that is there
    if (cut.length) { c.save(); trace(); c.clip(); spread(ground, '#5e4a3a');
      // darker the farther it lies from the air, blended from cell to cell
      const n = CH + 6, dk = document.createElement('canvas'), dc = dk.getContext('2d'); dk.width = dk.height = n; const bx = gx * CH - 3, by = gy * CH - 3; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const x = bx + i, y = by + j; let d = any(x, y) ? 4.2 : 0; if (d) for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) if (!any(x + dx, y + dy)) d = Math.min(d, Math.hypot(dx, dy)); dc.fillStyle = `rgba(18,12,24,${(clamp((d - 0.8) / 3.4, 0, 1) * 0.36).toFixed(3)})`; dc.fillRect(i, j, 1, 1); } c.imageSmoothingQuality = 'high'; c.drawImage(dk, bx * T, by * T, n * T, n * T); c.restore();
      for (const [x, y, q] of cut) if (q.ore) { const p = ore(q.ore, hash(x, y) % 3); if (p) lay(c, p, x * T + 15, y * T + 15); else all = false; }
      for (const [x, y, q] of cut) if (q.k === 'bed' && y === ZF.ground) { const p = footing(); if (p) { const k = p.cv.width / p.w; c.drawImage(p.cv, (x * T - p.x0) * k, 0, T * k, p.cv.height, x * T, p.y0, T, p.h); } else all = false; }
      const I = [], lip = [], H1 = [], root = []; for (const [x, y, q, { E }] of cut) { const X = x * T, Y = y * T, dirt = q.k === 'dirt'; if (q.k === 'bed' && y >= ZF.bedRow) continue; for (const [s, L] of E) {
        const green = s === 0 && y === ZF.surf[x] && !(st.bare && st.bare[idx(x, y)]); if (!green) I.push(L); if (s === 0 && !green) lip.push(L.map((v, i) => (i & 1 ? v + 2.2 : v))); if (s === 1) lip.push(L.map((v, i) => (i & 1 ? v : v - 2)));
        if (s === 2) { for (let i = 0; i < 7; i++) H1.push([X + 3 + i * 4, Y + T - 2, X + 6 + i * 4, Y + T - 7 - F(x, y, i) * 4]); if (dirt) for (let i = 0; i < 3; i++) { const a = X + 4 + F(x, y, i + 20) * 22, l = 6 + F(x, y, i + 30) * 13; root.push([a, Y + T - 2, a + 3, Y + T + l * 0.5, a - 1, Y + T + l]); } }
        if (s === 3) for (let i = 0; i < 6; i++) H1.push([X + 1.5, Y + 5 + i * 4, X + 5 + F(x, y, i + 3) * 4, Y + 2 + i * 4]); } }
      Quill.lines(c, H1, 0.95, 'rgba(24,14,16,0.6)', { a: 0, b: 0.7, seed: gx + gy * 9 }); Quill.lines(c, root, 2.2, 'rgba(34,22,18,0.85)', { smooth: true, a: 0, b: 0.8, seed: 3 }); Quill.lines(c, root, 1.2, '#a98660', { smooth: true, a: 0, b: 0.8, seed: 3 }); Quill.lines(c, lip, 1.3, 'rgba(244,222,184,0.5)', { a: 0.1, b: 0.1, seed: 4 }); Quill.lines(c, I, 2, '#241814', { a: 0, b: 0, seed: 5, wob: 0.3 });
      // the old turf, where nobody has dug; a ragged tuft where it was cut
      for (const [x, y] of cut) { if (y !== ZF.surf[x] || any(x, y - 1) || st.bare && st.bare[idx(x, y)]) continue; const n = runOf(x), p = turf(n), [a, b] = RUNS[n]; if (!p) { all = false; continue; } const k = p.cv.width / p.w, on = X => X >= a && X <= b && isN(cellAt(X, y)) && !any(X, y - 1) && !(st.bare && st.bare[idx(X, y)]), l = x === a ? 6 : 0, r = x === b ? 6 : 0; c.drawImage(p.cv, (x * T - l - p.x0) * k, 0, (T + l + r) * k, p.cv.height, x * T - l, p.y0, T + l + r, p.h); for (const s of [-1, 1]) if (x + s >= a && x + s <= b && !on(x + s) && !any(x + s, y)) { const t = tuft(s); if (t) lay(c, t, (x + (s > 0 ? 1 : 0)) * T, y * T); } }
    }
    // 3. what players built
    each((x, y, q) => { if (q && q.by >= 0 && q.k !== 'turret' && !block(c, x, y, q.k, x * T, y * T, (i, j) => { const n = cellAt(i, j); return n ? (n.k === 'turret' ? null : n.by < 0 ? 'land' : n.k) : j >= RO || i < 0 || i >= CO ? 'land' : null; })) all = false; });
    return all;
  }
  // one block of kind k, cut from its wall, at (X, Y). at(i, j): the kind that stands in a cell beside it, or null
  const NEXT = [[0, -1], [1, 0], [0, 1], [-1, 0]];
  function block(c, x, y, k, X, Y, at) {
    const p = wall(k); if (!p) { c.fillStyle = COL[k]; c.fillRect(X, Y, T, T); return false; } const n = p.cv.width / p.w, u = ((x % CH) + CH) % CH * T, v = ((y % CH) + CH) % CH * T, J = []; let ok = true;
    c.drawImage(p.cv, (u - 0.5 - p.x0) * n, (v - 0.5 - p.y0) * n, (T + 1) * n, (T + 1) * n, X - 0.5, Y - 0.5, T + 1, T + 1);
    for (const s of [2, 3, 1, 0]) { const o = at(x + NEXT[s][0], y + NEXT[s][1]); if (o === null) { const r = rim(k, s); if (r) lay(c, r, X, Y); else ok = false; } else if (o !== k) J.push(s === 0 ? [X, Y, X + T, Y] : s === 1 ? [X + T, Y, X + T, Y + T] : s === 2 ? [X, Y + T, X + T, Y + T] : [X, Y, X, Y + T]); }
    if (J.length) Quill.lines(c, J, 1.8, '#1f1716', { a: 0, b: 0, seed: x + y * 5, wob: 0.3 }); return ok;
  }

  /* ---------- the chunks on screen ---------- */
  let CK = { st: null, map: new Map(), sc: 0 };
  KEPT.push(() => { CK = { st: null, map: new Map(), sc: 0 }; });
  function draw(st, V) {
    const sc = Pictures.scale(1.15);
    if (CK.st !== st || CK.sc !== sc) { CK = { st, map: new Map(), sc }; st.touched.length = 0; }
    const gx1 = Math.ceil(CO / CH), gy1 = Math.ceil(RO / CH);
    for (const i of st.touched) { const x = i % CO, y = (i / CO) | 0; for (let gy = Math.floor((y - 3) / CH); gy <= Math.floor((y + 3) / CH); gy++) for (let gx = Math.floor((x - 3) / CH); gx <= Math.floor((x + 3) / CH); gx++) { const k = CK.map.get(gy * 64 + gx); if (k) k.old = Math.max(k.old, gx * CH <= x + 1 && x - 1 < gx * CH + CH && gy * CH <= y + 1 && y - 1 < gy * CH + CH ? 2 : 1); } }
    st.touched.length = 0; let budget = 2;
    const a0 = clamp(Math.floor(V.x / T / CH), 0, gx1 - 1), a1 = clamp(Math.floor((V.x + V.w) / T / CH), 0, gx1 - 1), b0 = clamp(Math.floor((V.y - 10) / T / CH), 0, gy1 - 1), b1 = clamp(Math.floor((V.y + V.h) / T / CH), 0, gy1 - 1), S = S0;
    for (let gy = b0; gy <= b1; gy++) for (let gx = a0; gx <= a1; gx++) {
      const id = gy * 64 + gx; let k = CK.map.get(id);
      if (!k || k.old === 2 || (k.old === 1 && budget > 0)) {
        if (!k) { k = { cv: document.createElement('canvas'), old: 0 }; k.cv.width = k.cv.height = Math.ceil((S + PAD * 2) * sc); CK.map.set(id, k); }
        budget--; const c = k.cv.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, k.cv.width, k.cv.height); c.setTransform(sc, 0, 0, sc, (PAD - gx * S) * sc, (PAD - gy * S) * sc); c.lineCap = c.lineJoin = 'round'; const u = Quill.pure; Quill.pure = true; k.old = paintChunk(c, gx, gy) ? 0 : 1; Quill.pure = u;
      }
      // only its own cells, and the grass that stands over its top edge
      ctx.drawImage(k.cv, PAD * sc, 0, S * sc, (S + PAD) * sc, gx * S - 0.15, gy * S - PAD, S + 0.3, S + PAD + 0.15);
    }
  }
  // every picture that may be wanted later, for the painters
  function all() { for (let i = 0; i < 3; i++) ground(i); footing(); RUNS.forEach((q, i) => turf(i)); tuft(-1); tuft(1); for (const k in AP.wall) { wall(k); for (let s = 0; s < 4; s++) rim(k, s); } for (const k of ['gold', 'iron', 'gem']) for (let v = 0; v < 3; v++) ore(k, v); for (let n = 1; n < 4; n++) for (let v = 0; v < 3; v++) crack(n, v); for (let lv = 0; lv < 3; lv++) { gun(lv); for (const on of [0, -1, 1, 2]) foot(lv, on); } for (const h of [0, 1, 2]) stone(h); shrine(0); shrine(1); for (const n in STAND) stand(n); }

  /* ---------- live, on top of the chunks ---------- */
  const crack = (n, v) => pic('crack' + n + v, -2, -2, 32, 32, 1.2, c => AP.cracks(c, n, v)), foot = (lv, on) => pic('foot' + lv + on, -3, -3, 33, 33, 1.2, c => AP.gunFoot(c, lv, on)), gun = lv => pic('gun' + lv, -18, -18, 30, 18, 1.3, c => AP.gunHead(c, lv));
  const show = (p, x, y) => { if (p) ctx.drawImage(p.cv, x + p.x0, y + p.y0, p.w, p.h); };
  // what holds the turret in cell (x, y): 0 it stands, -1 1 a wall at its left or right, 2 it hangs
  const firm = (x, y) => { const c = cellAt(x, y); return !!c && c.k !== 'turret'; }, mount = (x, y) => (firm(x, y + 1) ? 0 : firm(x - 1, y) ? -1 : firm(x + 1, y) ? 1 : firm(x, y - 1) ? 2 : 0);
  // a turret's gun, its axle at (x, y), pointing along a
  function head(c, x, y, a, rec, lv) { const p = gun(lv || 0); if (!p) return; c.save(); c.translate(x, y); if (Math.cos(a) < 0) { c.scale(-1, 1); a = Math.PI - a; } c.rotate(a); c.drawImage(p.cv, p.x0 - (rec || 0) * 3.4, p.y0, p.w, p.h); c.restore(); }
  function live(st, V, t) {
    const x0 = Math.max(0, Math.floor(V.x / T)), x1 = Math.min(CO - 1, Math.floor((V.x + V.w) / T)), y0 = Math.max(0, Math.floor(V.y / T)), y1 = Math.min(RO - 1, Math.floor((V.y + V.h) / T));
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const c = st.cell[idx(x, y)]; if (!c || c.k === 'bed') continue; const X = x * T, Y = y * T;
      if (c.k === 'turret') { const a = c.aim != null ? c.aim : x < CO / 2 ? Math.PI : 0; show(foot(c.lv || 0, mount(x, y)), X, Y); head(ctx, X + 15, Y + 12, a, c.rec || 0, c.lv || 0); }
      const age = c.born !== undefined ? t - c.born : 9; if (age < 0.2 && age >= 0) { const k = 1 - age / 0.2; ctx.strokeStyle = `rgba(255,246,222,${0.9 * k})`; ctx.lineWidth = 2.4; const g = 1 + 7 * (1 - k); ctx.strokeRect(X - g, Y - g, T + g * 2, T + g * 2); ctx.fillStyle = `rgba(255,246,222,${0.42 * k})`; ctx.fillRect(X, Y, T, T); }
      if (c.k !== 'turret' && (c.mine > 0 || c.hp < c.max - 0.01)) { const u = Math.max(c.mine / ZF.stoneHits, 1 - c.hp / c.max); show(crack(u > 0.66 ? 3 : u > 0.33 ? 2 : 1, hash(x, y) % 3), X, Y); }
      if (c.hit > 0) { c.hit -= 1 / 60; ctx.fillStyle = `rgba(255,244,222,${0.75 * Math.min(0.22, c.hit)})`; ctx.fillRect(X, Y, T, T); }
      if (c.k === 'crystal' && ((hash(x, y) + Math.floor(t * 1.5)) % 23) === 0) { const r = 5 * Math.sin(((t * 1.5) % 1) * Math.PI); ctx.strokeStyle = 'rgba(255,248,240,0.9)'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(X + 9 - r, Y + 9); ctx.lineTo(X + 9 + r, Y + 9); ctx.moveTo(X + 9, Y + 9 - r); ctx.lineTo(X + 9, Y + 9 + r); ctx.stroke(); }
    }
  }
  // a piece of the fort that has come loose: its cells [[x, y, the cell], ...], dy px lower than they stood
  function drawPiece(L, dy) { const own = new Map(L.map(([x, y, q]) => [idx(x, y), q])), at = (i, j) => { const n = own.get(idx(i, j)); return n && n.k !== 'turret' ? n.k : null; }, u = Quill.pure; Quill.pure = true; for (const [x, y, q] of L) if (q.k !== 'turret') { block(ctx, x, y, q.k, x * T, y * T + dy, at); if (q.hp < q.max * 0.67) show(crack(q.hp < q.max * 0.34 ? 3 : 2, hash(x, y) % 3), x * T, y * T + dy); } Quill.pure = u; for (const [x, y, q] of L) if (q.k === 'turret') { show(foot(q.lv || 0, 0), x * T, y * T + dy); head(ctx, x * T + 15, y * T + dy + 12, q.aim != null ? q.aim : 0, 0, q.lv || 0); } }
  // a block's picture alone (HUD, the build cursor, crates)
  const icon = (k, lv = 0) => artSprite('zfico' + k + lv, 50, 42, 6, 6, AP.pen(c => { if (k === 'turret') { AP.gunFoot(c, lv, 0); c.translate(13, 12); c.scale(0.92, 0.92); AP.gunHead(c, lv); return; } const B = AP.box(0, 0, T, T); AP.inside(c, B, d => { d.translate(k === 'crystal' ? -14 : 0, k === 'wood' ? -22 : 0); AP.wall[k](d, 60); }); for (const s of [2, 3, 1, 0]) AP.rim[k](c, s); Quill.ink(c, B, 1.6, '#1f1716', { seed: 3 }); }), 1.4);

  /* ---------- trees, the heart, the stalls ---------- */
  const TREE = [['oak', '#c07a35', 176], ['oak', '#a84c2e', 160], ['birch', '#c9a045', 170], ['oak', '#8a8748', 184], ['oak', '#c8923c', 178], ['birch', '#c07a35', 166], ['oak', '#8f4129', 172], ['oak', '#a0602e', 182]], trunkH = 46;
  const tree = n => { const [kind, leaf, s] = TREE[n % TREE.length]; return pic('tree' + n % TREE.length, -112, -196, 112, 12, 1.12, c => QB.tree(c, 0, 0, s, { leaf, trunk: '#64503f' }, 5 + n % TREE.length * 3, kind)); };
  const notch = n => pic('notch' + n, -14, -34, 14, -4, 1.12, c => { const w = 4 + n * 3.4, P = AP.poly(-9, -26 - n, -9 + w, -18.5, -9, -11 + n); Quill.fill(c, P, '#d2ae7c'); Quill.lines(c, [[-8, -23, -9 + w * 0.8, -19], [-8, -15, -9 + w * 0.8, -18]], 0.8, 'rgba(96,62,36,0.8)'); Quill.ink(c, P, 1.3, '#3a261c', { seed: n }); }), stump = () => pic('stump', -30, -36, 30, 10, 1.12, c => QB.stump(c, 0, 0, 30, { trunk: '#64503f' }, 3)), shoot = () => pic('shoot', -14, -44, 14, 2, 1.12, c => { Quill.line(c, [0, 0, 2, -10, -1, -22, 1, -29], 2, '#5f6b38', { smooth: true, a: 0, b: 0.5 }); for (const [x, y, a] of [[1, -12, -0.5], [0, -17, -2.6], [0, -23, -0.7], [1, -28, -2.2]]) QB.leaf(c, x, y, 9, a, '#8f9a4c'); });
  function trees(st, t) {
    for (const q of st.trees) {
      const x = q.col * T + 15, y = (q.row + 1) * T, up = q.wood > 0, grown = cellAt(q.col, q.row + 1), free = !cellAt(q.col, q.row); if (!Cam.see(x, y - 90, 190)) continue; const S = tree(q.look); if (!S) continue;
      if (!up && grown && free) { show(stump(), x, y); const g = 1 - Math.max(0, q.regrowT) / ZF.regrow; if (g > 0.25) { const p = shoot(); if (p) { ctx.save(); ctx.translate(x + 3, y - 13); ctx.scale(g, g); show(p, 0, 0); ctx.restore(); } } }
      if (!(up ? grown && free : q.fall > 0)) continue;
      const u = q.fall > 0 ? 1 - q.fall / 0.9 : 0, k = q.grow < 1 ? 0.25 + 0.75 * q.grow : 1, sw = Math.sin(t * 1.1 + q.col) * 0.008 + (q.shake > 0 ? Math.sin(t * 60) * 0.022 * q.shake / 0.3 : 0), ht = up ? 0 : 14; // (a felled one goes over its stump, slowly at first)
      ctx.save(); ctx.translate(x, y - ht); ctx.rotate(sw + (up ? 0 : u * u * 1.46 * (q.fallDir || 1))); ctx.scale(k, k); if (!up) ctx.globalAlpha = Math.min(1, (1 - u) * 7); ctx.drawImage(S.cv, 0, 0, S.cv.width, S.cv.height * (S.h - 12 - ht) / S.h, S.x0, S.y0 + ht, S.w, S.h - 12 - ht); if (up && k > 0.99) ctx.drawImage(S.cv, 0, S.cv.height * (S.h - 12) / S.h, S.cv.width, S.cv.height * 12 / S.h, S.x0, 0, S.w, 12);
      if (up && q.wood < ZF.treeWood) show(notch(clamp(Math.ceil((1 - q.wood / ZF.treeWood) * 3), 1, 3)), 0, 0); ctx.restore();
      if (up && Math.random() < 0.004) FX.leaves(x + (Math.random() - 0.5) * 80, y - 100, 1, [TREE[q.look % 8][1], AV.FALL[q.col % 7]]);
    }
  }
  const stone = h => pic('heart' + h, -36, -34, 36, 34, 1.3, c => AP.heartStone(c, h)), shrine = f => pic('shrine' + f, -58, -84, 58, 10, 1.2, c => (f ? AP.heartFront(c) : AP.heartBack(c))), HR = 44;
  // little crystals on the old stone, one lights up for every tenth of the charge
  const spike = on => pic('spike' + on, -6, -16, 6, 3, 1.3, c => { const P = AP.poly(-3, 1, -3.2, -7, 0, -12, 3, -7.6, 2.6, 1), col = on ? '#ffd0cc' : '#7d4a60'; Quill.fill(c, P, col); Quill.fill(c, AP.poly(0.3, 1, 0.3, -7, 0, -12, 3, -7.6, 2.6, 1), on ? '#fff4ec' : '#a2687d'); Quill.ink(c, P, 1.1, on ? '#a0365e' : '#33162a', { seed: 2 }); });
  function heart(st, t) {
    const x = ZFK.HX, y = ZFK.HY, u = st.heart / ZF.heartMax, need = ZFG.blastNeed(st), full = st.charge >= need, over = st.phase === 'over' && st.burstDone, beat = Math.pow(Math.max(0, Math.sin(t * (u < 0.4 ? 7 : 3))), 6), hy = y - HR;
    show(shrine(0), x, y); const on = Math.round(10 * Math.min(1, st.charge / need)); for (let i = 0; i < 10; i++) { const k = i - 4.5, p = spike(!over && i < on ? 1 : 0); if (p) show(p, x + k * 9.4, y - (Math.abs(k) > 3.7 ? 7 : 15)); }
    if (over) { for (let i = 0; i < 9; i++) { const p = spike(0); if (!p) break; ctx.save(); ctx.translate(x - 30 + i * 7.4, y - 15 + (i % 3)); ctx.rotate(i * 1.3 + 0.6); ctx.drawImage(p.cv, p.x0, p.y0 + 6, p.w, p.h); ctx.restore(); } show(shrine(1), x, y); return; }
    const g = AV.glow(full ? '#ffb27a' : '#f06a8c'), R0 = 62 + beat * 9 + (full ? 16 : 0); ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = full ? 0.5 : 0.34; ctx.drawImage(g, x - R0, hy - R0, R0 * 2, R0 * 2); ctx.restore();
    const shake = st.heartFlash > 0 ? Math.sin(t * 70) * 1.6 : 0, k = 1 + beat * 0.04, S = stone(u < 0.3 ? 2 : u < 0.62 ? 1 : 0); ctx.save(); ctx.translate(x + shake, hy); ctx.scale(k, k); show(S, 0, 0); if (S && st.heartFlash > 0.12) { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.6; show(S, 0, 0); } ctx.restore(); show(shrine(1), x, y);
    if (st.phase === 'over') { const q = Math.min(1, st.overT / 1.7); ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 11; i++) { const a = i * 0.571 + t * 0.4, L = 30 + q * (110 + (i % 3) * 40), w = (0.05 + q * 0.09) * (i % 2 ? 1 : 0.6), g2 = ctx.createRadialGradient(x, hy, 8, x, hy, L); g2.addColorStop(0, `rgba(255,232,218,${q})`); g2.addColorStop(1, 'rgba(255,190,200,0)'); ctx.fillStyle = g2; ctx.beginPath(); ctx.moveTo(x, hy); ctx.lineTo(x + Math.cos(a - w) * L, hy + Math.sin(a - w) * L); ctx.lineTo(x + Math.cos(a + w) * L, hy + Math.sin(a + w) * L); ctx.fill(); } ctx.restore(); }
  }
  // what stands about: the gun rack, the workbench, a crate, its chute, a chest shut and open
  const STAND = { gunStall: [-26, -70, 26, 6], workBench: [-26, -70, 26, 6], med: [-20, -34, 20, 6], star: [-20, -34, 20, 6], chute: [-46, -128, 46, -20], chest0: [-26, -40, 26, 6], chest1: [-26, -40, 26, 6] }, stand = n => pic('stand' + n, ...STAND[n], 1.2, c => (n === 'med' ? AP.crate(c, 'med') : n === 'star' ? AP.crate(c) : n.startsWith('chest') ? AP.chest(c, n === 'chest1') : AP[n](c)));
  const put = (n, x, y) => show(stand(n), x, y);
  // glowing mushrooms in the hollows: [x, y (floor), size, seed]
  const GLOW = ZF.caves.flatMap(([x0, y0, x1, y1], i) => [[x0 * T + 16, (y1 + 1) * T, 17, i], [x1 * T + 4, (y1 + 1) * T, 13, i + 4], [(x0 + x1 + 1) / 2 * T + 8, (y1 + 1) * T, 11, i + 8]]);
  const shroom = (s, k) => pic('shroom' + k, -28, -34, 28, 6, 1.12, c => { QB.mushroom(c, 0, 0, s, { cap: k % 2 ? '#6fb0a2' : '#7d9cbc' }, k + 2); QB.mushroom(c, 10, 0, s * 0.6, { cap: '#9cc8b0' }, k + 5); QB.mushroom(c, -10, 0, s * 0.5, { cap: '#7d9cbc' }, k + 7); });
  function hollows(st, t) { for (const [x, y, s, k] of GLOW) { if (!Cam.see(x, y, 60) || cellAt(Math.floor(x / T), Math.floor(y / T) - 1) || !cellAt(Math.floor(x / T), Math.floor(y / T))) continue; show(shroom(s, k), x, y); Lumen.lamp(x, y - 10, 92, '#8ce0c8', 0.5 + 0.1 * Math.sin(t * 2 + k)); } }
  function later() { all(); for (let i = 0; i < 8; i++) tree(i); for (let n = 1; n < 4; n++) notch(n); stump(); shoot(); spike(0); spike(1); for (const [, , s, k] of GLOW) shroom(s, k); for (const k in COL) if (AP.wall[k]) icon(k); for (let i = 0; i < 3; i++) icon('turret', i); }
  return { COL, SOIL, draw, live, icon, head, trees, heart, put, show, hollows, trunkH, mount, drawPiece, later, HR };
})();
