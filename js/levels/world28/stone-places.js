/* Pip & Bo - 28-3 Sliding Stone Puzzle, drawn by hand (Dec 2026): the rock of the pyramid, its halls and the land outside.
   Loads after the tomb files (it borrows TOMB's blocks and marsh) and before sliding-stone-puzzle.js, whose map it paints. The stones and
   things are in stone-things.js, how a moment is put together in stone-scenes.js.

   SSPA. Painters take the plain context and world px; they are painted once into pictures (SSPA.put, kept by Lens).
     SSPA.view(fn)        fn draws with the moving camera's window as Lens' own (Lens.strip asks for it)
     SSPA.rock()          the solid parts of the map, in squares of 480 px; SSPA.plug(name) = a part that breaks out later
     SSPA.walls()         the painted walls behind the rooms (ROOMS)
   Outside: the scenes 'ssdig' (the evening) and 'ssdawn' (from the top of the pyramid). */
'use strict';

const SSPA = (() => {
  const W3 = {}, TAU = Math.PI * 2, N = NILE, C = N.C, { rect, clipTo } = TOMB, TL = T, mix = (a, b, u) => a + (b - a) * u;
  const clean = W3.clean = f => (c, ...a) => { const u = Quill.pure; Quill.pure = true; try { return f(Quill.raw(c), ...a); } finally { Quill.pure = u; } };
  const put = W3.put = (key, x, y, bx, fn, q = 1.25) => Lens.pic('ss' + key, x, y, bx, clean(fn), q);
  W3.live = TOMB.live; W3.at = TOMB.at;
  W3.view = fn => { const was = Lens._v, v = Cam.view(); Lens._v = { x: v.x - 4, y: v.y - 4, w: v.w + 8, h: v.h + 8 }; try { fn(Lens._v); } finally { Lens._v = was; } };
  const near = (v, x0, y0, x1, y1) => x1 > v.x && x0 < v.x + v.w && y1 > v.y && y0 < v.y + v.h;

  /* ---------- the stones of each part: body, worn slabs on top, the dark inside ---------- */
  const MAT = W3.MAT = {
    out: { stone: '#cba671', cap: '#ecd2a0', deep: '#2a1a17' }, hall: { stone: '#c29a66', cap: '#e8cc96', deep: '#2a1a17' }, beam: { stone: '#8d8780', cap: '#c3bcae', deep: '#2a1a17' },
    shaft: { stone: '#a86f4e', cap: '#d8a47a', deep: '#2a1a17' }, king: { stone: '#b68a5c', cap: '#e3bf8a', deep: '#2a1a17' },
  };
  // which part a tile belongs to: [x0, y0, x1, y1, stone], the first that fits
  const PARTS = [[122, 15, 178, 36, 'king'], [126, 36, 161, 80, 'shaft'], [85, 43, 126, 80, 'beam'], [17, 43, 85, 80, 'hall'], [0, 0, 192, 80, 'out']];
  // tiles that break out during play: they are painted as pictures of their own, over a hole
  const HOLES = W3.HOLES = { spout: [140, 34, 146, 37], roof: [148, 12, 157, 17] };
  // the slit the sunbeam comes in by: only painted, nobody can get there
  const SLIT = [93, 25, 95, 46];
  const inBox = (b, x, y) => x >= b[0] && x < b[2] && y >= b[1] && y < b[3];

  let grid = null;
  // the rock as it was built: 1 solid, 0 air. all: with the parts that break out
  const solid = (x, y, all) => {
    if (!grid) { const M = SSP_LAND.map; grid = M.map(r => [...r].map(q => (q === '#' ? 1 : 0))); }
    if (y < 0) return 0; if (x < 0 || x > 191 || y > 73) return 1; if (!all) for (const k in HOLES) if (inBox(HOLES[k], x, y)) return 0; return grid[y][x];
  };
  // how many tiles of rock lie between this one and the open
  let depth = null;
  const deepAt = (x, y) => {
    if (!depth) { depth = []; for (let Y = -1; Y < 76; Y++) { depth[Y + 1] = []; for (let X = -2; X < 195; X++) { let d = 5; for (let r = 1; r < 5 && d === 5; r++) for (let i = -r; i <= r && d === 5; i++) if (!solid(X + i, Y - r, 1) || !solid(X + i, Y + r, 1) || !solid(X - r, Y + i, 1) || !solid(X + r, Y + i, 1)) d = r; depth[Y + 1][X + 2] = solid(X, Y, 1) ? d : 0; } } }
    return depth[clamp(y, -1, 74) + 1][clamp(x, -2, 194) + 2];
  };
  // blocks in courses that fit together wherever the wall is cut: each course is painted by itself, from a pattern 960 px long
  const bond = (c, xa, xb, y0, y1, col, o = {}) => {
    const h = o.row || 60, oy = o.oy || 0, L = 960; for (let j = Math.floor((y0 - oy) / h); j * h + oy < y1; j++) { const s = hash(j + 50, 7) % 9 * 101; for (let X = Math.floor((xa - s) / L) * L + s; X < xb; X += L) { c.save(); c.translate(X, 0); N.wall(c, L, h, { y: j * h + oy, row: h, len: o.len || 118, col, seed: hash(j + 50, 3) % 23 + 1, pen: o.pen }); c.restore(); } }
  };
  // solid rock between x0..x1, y0..y1 (tiles). is(x, y): is this tile painted here; all: what counts as rock for its edges
  const mass = (c, x0, y0, x1, y1, is, air) => {
    const X0 = x0 * TL, Y0 = y0 * TL, X1 = x1 * TL, Y1 = y1 * TL; let any = false; for (let y = y0; y < y1 && !any; y++) for (let x = x0; x < x1 && !any; x++) any = is(x, y); if (!any) return;
    for (let i = PARTS.length - 1; i >= 0; i--) { const [a, b, a1, b1, k] = PARTS[i], xa = Math.max(X0, a * TL), xb = Math.min(X1, a1 * TL), ya = Math.max(Y0, b * TL), yb = Math.min(Y1, b1 * TL); if (xa >= xb || ya >= yb) continue; if (k === 'out' && PARTS.slice(0, 4).some(p => x0 >= p[0] && x1 <= p[2] && y0 >= p[1] && y1 <= p[3])) continue; c.save(); c.beginPath(); c.rect(xa, ya, xb - xa, yb - ya); c.clip(); bond(c, xa, xb, ya, yb, MAT[k].stone, { oy: k === 'out' ? 30 : 0 }); c.restore(); }
    // where the stone of one part meets that of the next, a joint
    { const J = []; for (const [a, b, a1, b1] of PARTS.slice(0, 4)) { for (const q of [a, a1]) if (q > x0 && q < x1) J.push([q * TL, Math.max(Y0, b * TL), q * TL, Math.min(Y1, b1 * TL)]); for (const q of [b, b1]) if (q > y0 && q < y1) J.push([Math.max(X0, a * TL), q * TL, Math.min(X1, a1 * TL), q * TL]); } Quill.lines(c, J.filter(q => q[2] >= q[0] && q[3] >= q[1]), 2, N.ink('#8a6240', 0.85), { a: 0, b: 0, wob: 0.6 }); }
    // darker the farther it is from the open
    const w = x1 - x0 + 2, h = y1 - y0 + 2, dk = document.createElement('canvas'); dk.width = w; dk.height = h; const g = dk.getContext('2d'), im = g.createImageData(w, h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const X = x0 + x - 1, Y = y0 + y - 1, d = deepAt(X, Y), p = PARTS.find(q => inBox(q, clamp(X, 0, 191), clamp(Y, 0, 79))) || PARTS[4], q = hexRgb(MAT[p[4]].deep), k = (y * w + x) * 4; im.data[k] = q[0]; im.data[k + 1] = q[1]; im.data[k + 2] = q[2]; im.data[k + 3] = [0, 22, 100, 180, 218, 230][d]; } g.putImageData(im, 0, 0);
    c.save(); c.beginPath(); c.rect(X0, Y0, X1 - X0, Y1 - Y0); c.clip(); c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high'; c.drawImage(dk, X0 - TL, Y0 - TL, w * TL, h * TL); c.restore();
    // what isn't rock is taken away again (a px over each joint, or a hair of it stays there)
    const out = (x, y) => x < x0 || x >= x1 || y < y0 || y >= y1 || !is(x, y); for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { if (is(x, y)) continue; const l = out(x - 1, y) ? 2 : 0, r = out(x + 1, y) ? 2 : 0, u = out(x, y - 1) ? 2 : 0, d = out(x, y + 1) ? 2 : 0; c.clearRect(x * TL - l, y * TL, TL + l + r, TL); c.clearRect(x * TL, y * TL - u, TL, TL + u + d); }
    edges(c, x0, y0, x1, y1, is, air);
  };
  const hexRgb = q => [1, 3, 5].map(i => parseInt(q.slice(i, i + 2), 16)), partOf = (x, y) => MAT[(PARTS.find(q => inBox(q, clamp(x, 0, 191), clamp(y, 0, 79))) || PARTS[4])[4]];
  // the length of a run of tiles from (x, y) sideways for which ok(x) holds
  const runOf = (x, ok) => { let a = x, b = x; while (ok(a - 1) && a > -3) a--; while (ok(b + 1) && b < 195) b++; return [a, b + 1]; };
  const edges = (c, x0, y0, x1, y1, is, air) => {
    const S = [], HI = [];
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { if (!is(x, y)) continue; const X = x * TL, Y = y * TL, M = partOf(x, y);
      if (air(x, y + 1)) { // a ceiling, or the underside of a ledge: a dark line and a painted band above it
        if (y > 16 && x > 18) { N.frieze(c, X, Y + 17, TL, 10, 'block', { a: 0.72, seed: x & 1, per: 15 }); } S.push([X - 1, Y + TL - 0.8, X + TL + 1, Y + TL - 0.8]); }
      if (air(x - 1, y)) { S.push([X + 0.9, Y - 1, X + 0.9 + (hash(x, y) % 3 - 1) * 0.6, Y + TL / 2, X + 0.9, Y + TL + 1]); const g = c.createLinearGradient(X, 0, X + 22, 0); g.addColorStop(0, rgbaOf(M.deep, 0.4)); g.addColorStop(1, rgbaOf(M.deep, 0)); c.fillStyle = g; c.fillRect(X, Y, 22, TL); }
      if (air(x + 1, y)) { S.push([X + TL - 0.9, Y - 1, X + TL - 0.9 + (hash(x, y) % 3 - 1) * 0.6, Y + TL / 2, X + TL - 0.9, Y + TL + 1]); HI.push([X + TL - 3.4, Y + 1, X + TL - 3.4, Y + TL - 1]); } }
    Quill.lines(c, HI, 2.2, 'rgba(255,238,200,0.4)', { a: 0, b: 0, wob: 0.3 }); Quill.lines(c, S, 2, N.ink('#8a6240'), { a: 0, b: 0, wob: 0.35 });
    // what one walks on: worn slabs with sand between them
    for (let y = y0; y < y1; y++) { let done = -9; for (let x = x0; x < x1; x++) { if (!is(x, y) || !air(x, y - 1) || x < done) continue; const [a, b] = runOf(x, q => is(q, y) && air(q, y - 1)); done = b; slabs(c, Math.max(x0 * TL, a * TL), Math.min(x1 * TL, b * TL), a * TL, b * TL, y * TL, partOf(x, y), y); } }
  };
  const slabs = (c, xa, xb, a0, b0, y, M, sd) => {
    const w = 84; c.save(); c.beginPath(); c.rect(xa - (xa === a0 ? 6 : 0), y - 60, xb - xa + (xa === a0 ? 6 : 0) + (xb === b0 ? 6 : 0), 120); c.clip(); N.tone(c, xa, xb - xa, y + 10, y + 26, [[0, rgbaOf(M.deep, 0.5)], [1, rgbaOf(M.deep, 0)]]);
    for (let X = Math.floor((xa - 90) / w) * w; X < xb + 90; X += w) { const i = Math.round(X / w), n = hash(i, sd + 7), a = Math.max(a0 - 2, X + n % 14), b = Math.min(b0 + 2, X + w + hash(i + 1, sd + 7) % 14), t = [M.cap, N.lit(M.cap, 0.22), hexOf(qMix(M.cap, M.stone, 0.3))][n % 3]; if (b - a < 7) continue; N.slab(c, N.poly([a + 0.6, y + 12, a + 0.4, y + 1.6, a + 3, y, b - 3, y, b - 0.4, y + 1.6, b - 0.6, y + 12]), t, { shade: 0, w: 1.4, seed: n % 40, size: [10, 40] }); if (n % 4 === 1) Quill.line(c, [a + 20 + n % 30, y, a + 25 + n % 30, y + 6, a + 18 + n % 30, y + 12], 1, N.ink(M.cap, 0.8), { wob: 0.3 }); }
    c.fillStyle = 'rgba(255,246,218,0.5)'; c.fillRect(Math.max(xa, a0 + 1), y + 0.4, Math.min(xb, b0 - 1) - Math.max(xa, a0 + 1), 1.8);
    if (b0 - a0 > 100) for (let X = Math.floor((xa - 100) / 170) * 170; X < xb + 100; X += 170) { const n = hash(Math.round(X / 170), sd + 31), x = X + n % 120; if (x < a0 + 44 || x > b0 - 44) continue; N.drift(c, x, y + 1.5, 46 + n % 60, 4 + n % 5, n % 30, { col: '#dcb980' }); if (n % 3 === 0) N.rubble(c, x + 34, y + 1, 22 + n % 18, n % 30, { col: M.cap }); } c.restore();
  };
  const SQ = 16, SOFT = [[0, 45, 17, 80], [32, 32, 35, 41], [22, 62, 30, 64]], isRock = (x, y) => x >= 0 && x < 192 && y >= 0 && y < 74 && !!solid(x, y) && !SOFT.some(b => inBox(b, x, y)), isAir = (x, y) => !solid(x, y) || SOFT.some((b, i) => i && inBox(b, x, y));   // (SOFT: solid too, but not masonry: the sand of the dig, the stone king at its end, the heap they fall on)
  W3.rock = v => {
    for (let j = Math.max(0, Math.floor(v.y / TL / SQ)); j * SQ * TL < v.y + v.h && j * SQ < 74; j++) for (let i = Math.max(0, Math.floor(v.x / TL / SQ)); i * SQ * TL < v.x + v.w && i * SQ < 192; i++) {
      const x = i * SQ, y = j * SQ; let some = false, full = true; for (let Y = y; Y < y + SQ; Y++) for (let X = x; X < x + SQ; X++) { if (isRock(X, Y)) some = true; else full = false; if (full && Y < 74 && deepAt(X, Y) < 4) full = false; } if (!some) continue;
      if (full) { put('rkdeep', x * TL, y * TL, [-1, -1, SQ * TL + 1, SQ * TL + 1], c => { bond(c, -1, SQ * TL + 1, -1, SQ * TL + 1, MAT.out.stone); c.fillStyle = rgbaOf(MAT.out.deep, 230 / 255); c.fillRect(-2, -2, SQ * TL + 4, SQ * TL + 4); }); continue; }
      put('rk' + i + '_' + j, x * TL, y * TL, [-1, -1, SQ * TL + 1, SQ * TL + 1], c => { c.translate(-x * TL, -y * TL); mass(c, x - 1, y - 1, x + SQ + 1, y + SQ + 1, isRock, isAir); slit(c, x, y); });
    }
  };
  // the light that comes a long way down through the stones
  const slit = (c, x, y) => { const [a, b, a1, b1] = SLIT; if (x + SQ <= a || x >= a1 || y + SQ <= b || y >= b1) return; const xa = a * TL + 4, xb = a1 * TL - 4, ya = Math.max(b, y) * TL, yb = Math.min(b1, y + SQ) * TL; c.fillStyle = '#f7e3b0'; c.fillRect(xa, ya, xb - xa, yb - ya); N.tone(c, xa, xb - xa, b * TL, b1 * TL, [[0, '#fff3cc'], [0.5, '#f0cf8e'], [1, '#d6a566']]); const L = []; for (let Y = b * TL; Y < b1 * TL; Y += 60) L.push([xa, Y, xa + 9, Y + 6], [xb, Y + 20, xb - 9, Y + 26]); Quill.lines(c, L, 1.2, 'rgba(110,74,48,0.6)', {}); Quill.lines(c, [[xa, ya, xa, yb], [xb, ya, xb, yb]], 2.2, N.ink('#8a6240'), { a: 0, b: 0, wob: 0.6 }); };
  // a part that breaks out later, as it looks while it is whole
  W3.plug = (k, dx = 0, dy = 0) => { const b = HOLES[k], is = (x, y) => inBox(b, x, y), air = (x, y) => !solid(x, y, 1); put('plug' + k, b[0] * TL + dx, b[1] * TL + dy, [-3, -6, (b[2] - b[0]) * TL + 3, (b[3] - b[1]) * TL + 3], c => { c.translate(-b[0] * TL, -b[1] * TL); mass(c, b[0] - 1, b[1] - 1, b[2] + 1, b[3] + 1, is, (x, y) => !is(x, y) && air(x, y)); }); };

  /* ---------- the walls behind the rooms ---------- */
  const run = (xa, xb, l, fn) => { for (let X = Math.floor(xa / l) * l; X < xb; X += l) fn(X, l); };
  const line = (c, xa, xb, y, h, seed, o = {}) => { const w = h * 1.12; c.save(); c.globalAlpha *= o.pa === undefined ? 0.6 : o.pa; c.fillStyle = N.m(o.base || '#e2cc9e'); c.fillRect(xa - 2, y, xb - xa + 4, h); c.restore(); run(xa - w, xb + w, w, X => { const i = Math.round(X / w); if (hash(i + 99, seed) % 7 === 0) return; N.glyph(c, N.ALL[hash(i + 99, seed + 5) % N.ALL.length], X + w / 2, y + h / 2, h * 0.36, { a: o.a || 0.85 }); }); Quill.lines(c, [[xa - 2, y, xb + 2, y], [xa - 2, y + h, xb + 2, y + h]], 1.4, N.ink(o.ink || C.lime2, 0.8), { wob: 0.2, a: 0, b: 0 }); };
  const marsh = (c, X, l, y, h, seed) => { const R = Brush.rng(seed), S = [], ink = N.ink('#6e5236', 0.7); for (let i = 0; i < l / 13; i++) { const x = X + (i + 0.5) * 13, t = y - h * R(0.55, 1); S.push([x, y, x + R(-2, 2), t]); const F = N.poly([x, t + 6, x - 7, t - 6, x - 3, t - 9, x + 3, t - 9, x + 7, t - 6]); Quill.fill(c, F, N.m(i % 3 ? C.green : '#7f9a5c')); Quill.ink(c, F, 0.8, ink, { even: 1 }); } Quill.lines(c, S, 2.2, N.m(C.green), { a: 0, b: 0 }); };
  const plaster = (c, xa, xb, y, h, col, seed, a = 0.92) => { c.save(); c.globalAlpha *= a; c.fillStyle = N.m(col); c.fillRect(xa, y, xb - xa, h); c.restore(); run(xa, xb, 320, X => Quill.dabs(c, [X, y, 320, h], [N.lit(col, 0.34), N.dim(col, 0.16), hexOf(qMix(col, '#b98350', 0.3))], clamp(h * 0.3, 12, 120), { size: [30, 110], a: 0.34, turn: 0.4, seed })); };
  // dark in the corners of a room x0..x1, y0..y1, as deep as r px
  const corners = (c, x0, x1, y0, y1, col, a = 0.8, r = 150) => { for (const [x, d] of [[x0, 1], [x1, -1]]) { const g = c.createLinearGradient(x, 0, x + d * r, 0); g.addColorStop(0, rgbaOf(col, a)); g.addColorStop(1, rgbaOf(col, 0)); c.fillStyle = g; c.fillRect(d > 0 ? x : x - r, y0, r, y1 - y0); } N.tone(c, x0, x1 - x0, y0, y0 + r * 1.2, [[0, rgbaOf(col, a)], [1, rgbaOf(col, 0)]]); };

  // the great picture over the three places: a morning on the river. Its sun, its birds, its eye and its boat are drawn by stone-scenes.js
  W3.mural = c => {
    const w = 780, h = 300, x = -w / 2, y = -h, R = Brush.rng(5), m = q => N.m(q), ink = N.ink('#7a5a3a', 0.9), by = -92; N.slab(c, rect(x - 17, y - 17, w + 34, h + 34), MAT.hall.cap, { seed: 6, w: 2, size: [20, 90] }); N.frieze(c, x - 12, y - 13, w + 24, 13, 'block', { seed: 1 }); N.frieze(c, x - 12, 0, w + 24, 13, 'block', { seed: 3 });
    c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.fillStyle = '#e4cd9c'; c.fillRect(x, y, w, h); Quill.dabs(c, [x, y, w, h], ['#f0dcb0', '#d3b57f', '#e0b878'], 150, { size: [30, 120], a: 0.4, turn: 0.2, seed: 4 });
    // the night draws back at the top, with its stars
    N.starry(c, x, y, w, 46, { cell: 23 }); Quill.line(c, [x, y + 46, x + w, y + 46], 3, m(C.yellow), { a: 0, b: 0 });
    // sand hills in rows, as they drew them, and three pyramids with their capstones gilded
    for (const [X, Y, r, q] of [[60, 0, 120, '#d9a868'], [230, 4, 130, '#cf9a5a'], [420, 0, 150, '#d9a868'], [600, 5, 130, '#cf9a5a'], [740, 0, 110, '#d9a868']]) { const P = Quill.path(g => { g.moveTo(x + X - r, by + 4); g.quadraticCurveTo(x + X, by - 46 - Y * 3, x + X + r, by + 4); g.closePath(); }); Quill.fill(c, P, m(q)); Quill.ink(c, P, 1.2, ink, { even: 1 }); const L = []; for (let i = 0; i < 26; i++) { const a = R(-0.8, 0.8); L.push([x + X + a * r, by - (1 - a * a) * 22 * R(0.2, 0.9), x + X + a * r + 7, by - (1 - a * a) * 22 * R(0.2, 0.9)]); } Quill.lines(c, L, 1, rgbaOf(ink, 0.35), {}); }
    for (const [X, ww, hh] of [[142, 178, 118], [262, 108, 70], [662, 150, 98]]) { const a = x + X, P = N.poly([a - ww / 2, by, a, by - hh, a + ww / 2, by]); Quill.fill(c, P, m('#e2b566')); clipTo(c, P, () => { Quill.fill(c, N.poly([a, by - hh, a + ww * 0.12, by, a - ww / 2, by]), m('#bd8248')); const L = []; for (let i = 1; i < hh / 12; i++) L.push([a - ww / 2, by - i * 12, a + ww / 2, by - i * 12]); Quill.lines(c, L, 0.9, rgbaOf(ink, 0.55), { wob: 0.4 }); Quill.fill(c, N.poly([a - ww * 0.09, by - hh * 0.82, a, by - hh, a + ww * 0.09, by - hh * 0.82]), m(C.goldHi)); }); Quill.ink(c, P, 1.5, ink, { even: 1 }); }
    // palms and people on the bank
    for (const [X, hh, s] of [[330, 96, 2], [372, 74, 5], [548, 92, 3], [742, 100, 6], [30, 88, 8]]) N.palm(c, x + X, by + 3, hh, s); for (const [X, who, arm, d, s] of [[440, 'man', 'adore', 1, 1], [470, 'woman', 'offer', 1, 1], [500, 'man', 'adore', -1, 2], [590, 'man', 'carry', -1, 3], [205, 'man', 'staff', 1, 2]]) N.figure(c, x + X, by + 6, 52, { who, arm, d, seed: s, a: 0.95 });
    // the river in rows of zigzag, fish in it, reeds and ducks at both ends
    c.fillStyle = m('#5f95a0'); c.fillRect(x, by + 4, w, 100); Quill.dabs(c, [x, by + 4, w, 90], ['#4a7f90', '#7fb0b0', '#3f7486'], 70, { size: [40, 140], a: 0.3, seed: 7 }); const Z = []; for (let j = 0; j < 8; j++) { const q = []; for (let i = 0; i <= w / 9; i++) q.push(x + i * 9, by + 12 + j * 11 + (i & 1 ? -3 : 3)); Z.push(q); } Quill.lines(c, Z, 1.8, 'rgba(240,232,206,0.75)', { a: 0, b: 0, wob: 0.2 }); Quill.lines(c, Z.map(q => q.map((v, i) => (i & 1 ? v + 2 : v))), 0.8, rgbaOf(ink, 0.5), { a: 0, b: 0 }); Quill.line(c, [x, by + 4, x + w, by + 4], 2, ink, { a: 0, b: 0 });
    for (const [X, Y, s, q] of [[170, 60, 15, C.red], [250, 78, 12, C.yellow], [420, 66, 16, C.white], [540, 80, 13, C.red], [620, 58, 14, C.yellow]]) { const a = x + X, b = by + Y, P = N.poly([a - s, b, a - s * 0.3, b - s * 0.5, a + s * 0.6, b - s * 0.2, a + s * 1.1, b - s * 0.5, a + s, b, a + s * 1.1, b + s * 0.5, a + s * 0.6, b + s * 0.2, a - s * 0.3, b + s * 0.5], { smooth: true }); Quill.fill(c, P, m(q)); Quill.ink(c, P, 1.1, ink, { even: 1 }); c.fillStyle = ink; c.beginPath(); c.arc(a - s * 0.6, b - s * 0.1, 1.5, 0, TAU); c.fill(); }
    for (const e of [-1, 1]) for (let i = 0; i < 13; i++) { const X = e * (w / 2 - 6 - i * 8.6) + R(-2, 2), t = -R(74, 132) + i * 4; Quill.line(c, [X, 0, X + R(-3, 3), t], 2.8, m(i % 3 ? C.green : '#7f9a5c'), { a: 0, b: 0 }); const F = N.poly([X, t + 6, X - 9, t - 7, X - 4, t - 11, X + 4, t - 11, X + 9, t - 7]); Quill.fill(c, F, m(i % 2 ? C.green : '#8aa45c')); Quill.ink(c, F, 0.9, ink, { even: 1 }); } for (const [X, Y, d] of [[-300, -118, 1], [-342, -140, 1], [312, -126, -1]]) { c.save(); c.translate(X, Y); c.scale(d * -1.3, 1.3); N.glyph(c, 'bird', 0, 0, 11, { col: m(C.blue), ink, a: 0.95 }); c.restore(); }
    N.script(c, x + 14, y + 54, 66, 62, { cell: 22, seed: 5, paint: 0.8 }); N.script(c, x + w - 88, y + 54, 74, 62, { cell: 24, seed: 9, paint: 0.8 }); c.restore(); N.wear(c, x, y, w, h, '#cdb083', 4, 0.42); Quill.ink(c, rect(x, y, w, h), 2, N.ink(MAT.hall.stone), { even: 1 });
  };
  // the part of the hall that nobody finished: the red squares of the painters, and figures that are only drawn
  const sketch = (c, x, y, w, h) => { const s = 21, L = []; plaster(c, x, x + w, y, h, '#e6d5ac', 3, 0.95); for (let X = 0; X <= w; X += s) L.push([x + X, y, x + X, y + h]); for (let Y = 0; Y <= h; Y += s) L.push([x, y + Y, x + w, y + Y]); Quill.lines(c, L, 0.9, 'rgba(168,70,48,0.6)', { wob: 0.4 }); };

  const DEF = {
    // Room 2: cream plaster, a marsh along its foot, people hauling stones
    hall(c, xa, xb) {
      const M = MAT.hall, y0 = 1500, f = 1924; bond(c, xa, xb, 1200, f, hexOf(qMix(M.stone, M.deep, 0.12)), { row: 60 }); if (xa < 990) shaft2(c, xa, Math.min(xb, 960)); const a = Math.max(xa, 960); if (a < xb) {
        plaster(c, a, xb, y0 + 66, 280, '#dcc594', 5); run(a, xb, 320, X => { N.frieze(c, X, y0 + 2, 320, 38, 'kheker', { a: 0.92 }); N.frieze(c, X, y0 + 42, 320, 24, 'star', { a: 0.92 }); N.frieze(c, X, y0 + 66, 320, 11, 'block'); N.frieze(c, X, f - 88, 320, 12, 'block'); }); c.fillStyle = N.m('#6b3a2e'); c.fillRect(a, f - 76, xb - a, 76); run(a, xb, 320, X => N.frieze(c, X, f - 68, 320, 50, 'lotus', { a: 0.88 })); run(a, xb, 320, X => marsh(c, X, 320, f - 88, 46, 3)); line(c, a, xb, y0 + 82, 34, 11);
        // the builders: they drag a block on a sledge, and one pours water before it. That is how it is done
        if (xa < 1390) { const by = f - 96, X = 1130; for (let i = 0; i < 4; i++) N.figure(c, X + 122 + i * 34, by, 120, { who: 'man', arm: 'hang', d: 1, seed: i }); Quill.line(c, [X + 60, by - 40, X + 130, by - 62, X + 240, by - 62], 3, N.m('#8a5a34'), { smooth: true }); N.slab(c, rect(X - 48, by - 96, 92, 84), N.m('#d9b06c'), { seed: 3, w: 1.6 }); N.glyph(c, 'sun', X - 2, by - 54, 26, { a: 0.95 }); N.slab(c, N.poly([X - 66, by, X - 66, by - 9, X + 60, by - 12, X + 74, by - 22, X + 78, by - 16, X + 62, by]), C.wood, { seed: 2, w: 1.4 }); N.figure(c, X - 84, by, 116, { who: 'man', arm: 'offer', d: 1 }); N.figure(c, X - 122, by, 120, { who: 'man', arm: 'adore', d: 1 }); N.script(c, X - 130, y0 + 130, 360, 56, { cell: 28, seed: 6, paint: 0.8 }); }
        if (xb > 2170) { const s = 2174; c.save(); c.beginPath(); c.rect(s, y0 + 82, 240, 260); c.clip(); sketch(c, s, y0 + 82, 240, 260); for (const [X, who, k, d, arm] of [[2226, 'king', 0.4, 1, 'offer'], [2302, 'falcon', 0.28, -1, 'staff'], [2368, 'woman', 0.2, -1, 'adore']]) { c.save(); c.globalAlpha = k; N.figure(c, X, f - 100, 218, { who, d, arm, crown: true, w: 2.4 }); c.restore(); } c.restore(); }
        run(a, xb, 320, X => N.wear(c, X, y0 + 90, 320, 320, M.stone, Math.abs(Math.round(X / 320)) % 5 + 2, 0.5)); }
      // where the way they fell in by meets the hall: a door post
      if (xa < 1020) { N.slab(c, rect(944, 1500, 40, f - 1500), N.lit(M.stone, 0.12), { seed: 4, w: 2, size: [12, 50], ang: 1.57 }); N.script(c, 952, 1650, 24, 190, { cell: 24, seed: 2, paint: 0.7 }); N.frieze(c, 944, 1628, 40, 13, 'block'); N.slab(c, rect(938, f - 30, 52, 31), M.cap, { seed: 2, w: 1.8 }); }
      corners(c, 570, 2580, y0, f, M.deep, 0.62, 150); if (xa < 990) N.tone(c, 600, 300, 1230, 1560, [[0, rgbaOf(M.deep, 0.9)], [1, rgbaOf(M.deep, 0)]]);
    },
    // Room 3: the house of the sun, in dark granite. Its rays end in hands
    beam(c, xa, xb) {
      const M = MAT.beam, y0 = 1380, f = 1924, body = hexOf(qMix(M.stone, M.deep, 0.3)); bond(c, xa, xb, y0, f + 160, body, { row: 60, len: 132 }); const sx = 3110, sy = 1500, L = [], near2 = (x, r) => x + r > xa && x - r < xb;
      run(xa, xb, 320, X => { N.frieze(c, X, y0 + 2, 320, 34, 'kheker', { a: 0.6 }); N.frieze(c, X, y0 + 38, 320, 26, 'star', { a: 0.75 }); N.frieze(c, X, f - 92, 320, 12, 'disc', { a: 0.6 }); }); c.save(); c.globalAlpha = 0.5; c.fillStyle = '#4a2c2a'; c.fillRect(xa, f - 80, xb - xa, 80); c.restore(); run(xa, xb, 320, X => N.frieze(c, X, f - 72, 320, 52, 'lotus', { a: 0.5 }));
      if (near2(sx, 640)) { // the disc, gilded, and its rays
        const g = c.createRadialGradient(sx, sy, 20, sx, sy, 520); g.addColorStop(0, 'rgba(240,190,100,0.34)'); g.addColorStop(1, 'rgba(240,190,100,0)'); c.fillStyle = g; c.fillRect(sx - 520, y0, 1040, f - y0); for (let i = 0; i < 17; i++) { const a = 0.24 + i / 16 * 2.66, l = 300 + 60 * Math.sin(i * 1.9), ex = sx + Math.cos(a) * l * 1.5, ey = Math.min(f - 128, sy + Math.sin(a) * l); L.push([sx + Math.cos(a) * 62, sy + Math.sin(a) * 62, ex, ey]); c.save(); c.translate(ex, ey); c.rotate(Math.atan2(ey - sy, ex - sx)); N.glyph(c, 'hand', 9, 0, 11, { col: C.gold, a: 0.7 }); c.restore(); } Quill.lines(c, L, 5, 'rgba(214,160,70,0.42)', { a: 0, b: 0.3 }); Quill.lines(c, L, 1.2, N.ink(M.stone, 0.6), { a: 0, b: 0 });
        N.wingedSun(c, sx, sy, 560, { col: M.stone, paint: 0.55 }); const D = Quill.path(q => q.arc(sx, sy, 58, 0, TAU)); N.slab(c, D, C.gold, { seed: 5, w: 2.4, round: 0.4 }); Quill.ink(c, Quill.path(q => q.arc(sx, sy, 47, 0, TAU)), 1.6, N.ink(C.gold), { even: 1 }); }
      for (const [X, who, d] of [[2720, 'king', 1], [2860, 'falcon', 1], [3400, 'falcon', -1], [3560, 'queen', -1]]) if (near2(X, 130)) N.at(M.stone, 0.42, () => N.figure(c, X, f - 98, 250, { who, d, arm: 'adore', crown: true })); for (const X of [2650, 3650]) if (near2(X, 50)) N.script(c, X - 28, y0 + 90, 56, 300, { cell: 28, seed: X % 7, paint: 0.3, a: 0.5 });
      run(xa, xb, 320, X => N.wear(c, X, y0 + 80, 320, 360, M.stone, Math.abs(Math.round(X / 320)) % 5 + 2, 0.3)); corners(c, 2580, 3750, y0, f, M.deep, 0.82, 190); if (xb > 2750 && xa < 2950) N.tone(c, 2750, 200, f - 10, f + 160, [[0, rgbaOf(M.deep, 0)], [0.5, rgbaOf(M.deep, 0.6)], [1, rgbaOf(M.deep, 0.95)]]);
    },
    // Room 4: a deep shaft of red stone. Whoever came in before left marks
    shaft(c, xa, xb) {
      const M = MAT.shaft, y0 = 1110, f = 1924, body = hexOf(qMix(M.stone, M.deep, 0.22)); bond(c, xa, xb, y0, f, body, { row: 60, len: 126 }); for (const [y, s] of [[1290, 4], [1560, 9], [1770, 6]]) { line(c, xa, xb, y, 36, s, { base: '#d0a274', pa: 0.5, a: 0.75 }); run(xa, xb, 320, X => { N.frieze(c, X, y - 13, 320, 12, 'block', { a: 0.75 }); N.frieze(c, X, y + 37, 320, 12, 'block', { a: 0.75 }); }); }
      for (const [X, y, who, d] of [[4010, 1756, 'jackal', 1], [4690, 1756, 'jackal', -1], [4110, 1546, 'ibis', 1], [4620, 1546, 'falcon', -1], [4430, 1756, 'croc', -1]]) if (X + 90 > xa && X - 90 < xb) N.at(M.stone, 0.34, () => N.figure(c, X, y, y > 1700 ? 148 : 200, { who, d, arm: 'staff' }));
      // the days somebody counted, and how high the sand stood in other years
      if (xa < 4480 && xb > 4300) { const K = []; for (let i = 0; i < 23; i++) { const X = 4316 + i * 7 + Math.floor(i / 5) * 8; K.push(i % 5 === 4 ? [X - 33, 1874, X - 1, 1846] : [X, 1846 + hash(i, 3) % 4, X + 1, 1874]); } Quill.lines(c, K, 2.2, 'rgba(60,28,22,0.8)', { wob: 0.5 }); } const T0 = []; for (const [y, k] of [[1470, 3], [1642, 5]]) { const q = []; for (let X = xa - 12; X <= xb + 14; X += 14) q.push(X, y + Math.sin(X * 0.013 + k) * 9 + Math.sin(X * 0.05) * 2); T0.push(q); c.fillStyle = 'rgba(226,184,124,0.13)'; c.beginPath(); for (let i = 0; i < q.length; i += 2) c.lineTo(q[i], q[i + 1]); c.lineTo(xb + 14, y + 130); c.lineTo(xa - 14, y + 130); c.fill(); } Quill.lines(c, T0, 2, 'rgba(238,204,150,0.5)', { a: 0, b: 0, wob: 0.8 });
      run(xa, xb, 320, X => N.wear(c, X, y0 + 60, 320, 740, M.stone, Math.abs(Math.round(X / 320)) % 5 + 3, 0.32)); corners(c, 3870, 4740, y0, f, M.deep, 0.72, 170);
    },
    // Room 5: the king's own room under a painted night
    king(c, xa, xb) {
      const M = MAT.king, y0 = 510, f = 1024, cx = 4575; bond(c, xa, xb, y0, f, hexOf(qMix(M.stone, M.deep, 0.1)), { row: 60 }); run(xa, xb, 320, X => N.starry(c, X, y0, 320, 170, { cell: 40 })); plaster(c, xa, xb, y0 + 210, 210, '#cfa869', 6); run(xa, xb, 320, X => { N.frieze(c, X, y0 + 168, 320, 34, 'cobra', { a: 0.94, seed: 2 }); N.frieze(c, X, y0 + 202, 320, 12, 'block'); N.frieze(c, X, f - 96, 320, 12, 'block'); }); c.fillStyle = N.m('#5f3230'); c.fillRect(xa, f - 84, xb - xa, 84); run(xa, xb, 320, X => N.frieze(c, X, f - 76, 320, 56, 'lotus', { a: 0.92 }));
      const who = ['man', 'woman', 'queen', 'jackal', 'ibis', 'cat', 'cow', 'falcon'], arm = ['offer', 'carry', 'adore', 'adore', 'staff', 'staff', 'staff', 'staff']; for (let i = 0; i < 17; i++) { const X = 3800 + i * 86; if (Math.abs(X - cx) < 240 || X + 70 < xa || X - 70 > xb) continue; const k = Math.min(7, Math.floor(Math.abs(X - cx) / 92)); N.figure(c, X, f - 100, 196, { who: who[7 - k], arm: arm[7 - k], d: X < cx ? 1 : -1, seed: i, a: 0.95 }); } run(xa, xb, 320, X => N.wear(c, X, y0 + 220, 320, 220, M.stone, Math.abs(Math.round(X / 320)) % 5 + 1, 0.3)); corners(c, 3720, 5250, y0, f, M.deep, 0.7, 170);
    },
  };
  // the way they fell in: rough stone, roots, and what fell before them
  const shaft2 = (c, xa, xb) => { const M = MAT.hall; if (xa >= xb) return; c.save(); c.beginPath(); c.rect(xa, 1200, xb - xa, 730); c.clip(); c.fillStyle = rgbaOf(M.deep, 0.34); c.fillRect(600, 1200, 360, 730); const L = [], R = Brush.rng(7); for (let i = 0; i < 9; i++) { let X = 640 + R(0, 290), Y = 1260 + i * 66; const q = [X, Y]; for (let j = 0; j < 7; j++) q.push(X += R(-16, 16), Y += R(8, 26)); L.push(q); } Quill.lines(c, L, 1.7, N.ink(M.stone, 0.8), { wob: 0.6 }); for (const [x, y, s] of [[650, 1300, 2], [900, 1330, 5], [760, 1282, 8]]) N.roots(c, x, y, 70, 130, s); const g = c.createLinearGradient(900, 0, 990, 0); g.addColorStop(0, rgbaOf(M.deep, 0.5)); g.addColorStop(1, rgbaOf(M.deep, 0)); c.fillStyle = g; c.fillRect(900, 1500, 90, 430); c.restore(); };
  // [painter, x0, y0, x1, y1]
  const ROOMS = W3.ROOMS = [['hall', 600, 1260, 960, 1930], ['hall', 960, 1494, 2580, 1930], ['beam', 2520, 1374, 3840, 2076], ['shaft', 3810, 1104, 4746, 1930], ['king', 3714, 504, 5256, 1030]];
  W3.walls = v => { ROOMS.forEach(([k, x0, y0, x1, y1], n) => { if (!near(v, x0, y0, x1, y1)) return; for (let x = x0; x < x1; x += 480) { const b = Math.min(480, x1 - x); if (x + b > v.x && x < v.x + v.w) put('wl' + n + '_' + (x - x0) / 480, x, 0, [-1, y0, b + 1, y1], c => { c.save(); c.beginPath(); c.rect(-1, y0, b + 2, y1 - y0); c.clip(); c.translate(-x, 0); DEF[k](c, x - 1, x + b + 1); c.restore(); }, 1.2); } }); };

  /* ---------- the ground of the dig ---------- */
  // a hewn stone that lies in the sand, w wide: its top in the light, its front in the shade, sand washed up round its foot
  const boulder = (c, x, y, w, seed) => {
    const R = Brush.rng(seed * 11 + 2), h = w * R(0.42, 0.56), d = w * R(0.12, 0.2) * R.sign(), a = R(-0.16, 0.16), col = R.pick(['#b8915f', '#a98660', '#c09c6c']); c.save(); c.translate(x, y); c.rotate(a); const j = k => R(-k, k) * w, l = -w / 2, r = w / 2, lip = -h * R(0.58, 0.7);
    N.slab(c, N.poly([l + j(0.03), h * 0.2, l + j(0.02), lip * 0.5, l + w * 0.05, lip, l + w * 0.4, lip + j(0.03), r - w * 0.08, lip + j(0.03), r + j(0.02), lip * 0.45, r - w * 0.03, h * 0.2]), N.dim(col, 0.14), { seed, w: 1.5, shade: 0.6, size: [6, 26] });
    N.slab(c, N.poly([l + w * 0.05, lip, l + w * 0.1 + d, -h, l + w * 0.44 + d, -h - w * 0.03, r - w * 0.14 + d, -h + w * 0.02, r - w * 0.08, lip, l + w * 0.4, lip + w * 0.02]), N.lit(col, 0.3), { seed: seed + 3, w: 1.3, shade: 0, size: [6, 26] });
    Quill.lines(c, [[l + w * 0.3, lip, l + w * 0.34, lip * 0.5, l + w * 0.28, lip * 0.1], [r - w * 0.2, lip * 0.6, r - w * 0.1, lip * 0.5]], 1.1, N.ink(col, 0.75), { wob: 0.5 }); c.restore(); N.drift(c, x + w * 0.06, y + h * 0.26, w * 1.34, h * 0.34, seed, { col: '#d2a467' }); for (const k of [-0.62, 0.7]) N.rubble(c, x + k * w, y + h * 0.24, w * 0.3, seed + 5, { col });
  };
  const sandTop = W3.sandTop = x => 1380 - 1 + Math.sin(x * 0.024) * 1.8 + Math.sin(x * 0.06 + 1) * 1.1;
  W3.sand = v => { if (near(v, -300, 1340, 540, 2230)) put('sand', 0, 0, [-240, 1340, 520, 2232], c => { c.save(); c.beginPath(); c.rect(-240, 1330, 756, 910); c.clip(); c.save(); c.translate(-240, 0); N.dune(c, 780, 2240, X => sandTop(X - 240), { col: '#d8ab6e', seed: 4, ripple: 0.9, faces: false, shade: '#7a5564' }); c.restore(); const L = []; for (let i = 0; i < 7; i++) { const q = []; for (let X = -240; X < 526; X += 20) q.push(X, 1424 + i * 40 + Math.sin(X * 0.017 + i * 2) * 7); L.push(q); } Quill.lines(c, L, 1.4, 'rgba(110,70,50,0.4)', { wob: 0.8, a: 0, b: 0 }); for (const [x, y, s, w] of [[86, 1478, 3, 58], [322, 1524, 5, 72], [440, 1456, 8, 50], [204, 1442, 2, 30], [-60, 1450, 4, 46], [-150, 1500, 7, 64], [8, 1540, 6, 40]]) boulder(c, x, y, w, s); N.jar(c, 246, 1478, 34, 6); N.bones(c, 120, 1520, 60, 4); N.tone(c, -240, 760, 1420, 1720, [[0, 'rgba(42,26,23,0)'], [1, 'rgba(42,26,23,0.98)']]); c.fillStyle = '#2a1a17'; c.fillRect(-240, 1719, 760, 520); N.drift(c, 486, 1384, 70, 9, 4, { col: '#dcb980' }); Quill.line(c, [509.4, 1378, 509.4, 1720], 2.2, N.ink('#8a6240'), { a: 0, b: 0, wob: 0.8 }); c.restore(); }, 1.2); };

  /* ---------- outside ---------- */
  const K = (col, k, fn) => clean((c, w, h) => { const R = Brush.rng(Math.round(w + k * 100)); N.at(col, k, () => fn(c, w, h, R)); }), wrap = (w, x, r, fn) => { for (const d of [-w, 0, w]) if (x + d + r > -4 && x + d - r < w + 4) fn(x + d); };
  const reef = (c, w, x, y, l, n, cols) => { for (let i = 0; i < n; i++) { const u = i / n; Quill.dabs(c, [x + l * (0.1 * i), y + i * 7, l * (1 - u * 0.5), 14], cols, 12, { size: [50, 130], a: 0.5, turn: 0.05, seed: x + i }); } };
  Backdrop.scene('ssdig', {
    sky: clean((c, w, h) => { QB.sky(c, w, h, [[0, '#6d86a0'], [0.3, '#a9b2ac'], [0.55, '#ecd09a'], [0.74, '#f4be7c'], [1, '#e8a067']], { sun: [716, 262, 40, '#fff2c8'], seed: 6 }); for (const [x, y, l] of [[60, 120, 300], [250, 90, 240], [520, 150, 280], [790, 104, 220], [120, 200, 260]]) reef(c, w, x, y, l, 2, ['#fff0cf', '#f0c39a', '#cfa79a']); }),
    clouds: { paint: NILE.cloud, n: 5, y: [60, 180], w: [170, 340], pal: { lite: '#fff0cc', mid: '#efc79c', dark: '#b08f8c' }, speed: 4, par: 0.02, seed: 21 },
    layers: [
      { par: 0.04, w: 1.6, tall: 60, below: '#b98a68', paint: K('#ecc797', 0.5, (c, w, h) => { const f = x => 372 + Math.sin(x / w * TAU * 2) * 12 + Math.sin(x / w * TAU * 5) * 5; for (const [u, ww, hh, s] of [[0.2, 330, 206, 2], [0.42, 190, 118, 4], [0.8, 260, 162, 3]]) wrap(w, u * w, ww, X => N.pyramid(c, X, f(((X % w) + w) % w) + 14, ww, hh, { seed: s, casing: s === 2 ? 0.26 : 0 })); N.dune(c, w, 700, f, { col: '#d8ac74', seed: 3, shade: '#9a6a62' }); }) },
      { par: 0.1, w: 1.7, tall: 60, below: '#7a5a48', paint: K('#e0b184', 0.26, (c, w, h, R) => { const f = x => 428 + Math.sin(x / w * TAU * 2 + 1) * 20 + Math.sin(x / w * TAU * 6) * 5; N.dune(c, w, 760, f, { col: '#d2a064', seed: 7, shade: '#95605a' }); wrap(w, w * 0.3, 260, X => { N.pylon(c, X, f(X) + 14, 230, 150, { paint: 0.4, seed: 4 }); for (const d of [-1, 1]) N.obelisk(c, X + d * 140, f(X) + 18, 120, { seed: 3 + d }); for (let i = 0; i < 4; i++) N.column(c, X + 190 + i * 38, f(X) + 18, i === 2 ? 60 : 104, 20, { kind: 1, seed: i, paint: 0.3, broken: i === 2 }); }); wrap(w, w * 0.74, 200, X => N.sphinx(c, X, f(X) + 16, 210, { d: -1 })); for (let i = 0; i < 9; i++) wrap(w, (i + R(0, 0.8)) / 9 * w, 60, X => N.palm(c, X, f(((X % w) + w) % w) + 14, R(60, 104), i + 1, { dates: false })); }) },
      { par: 0.24, w: 1.8, tall: 60, below: '#5f4638', paint: K('#cf9a70', 0.1, (c, w, h, R) => { const f = x => 480 + Math.sin(x / w * TAU * 2 + 3) * 22 + Math.sin(x / w * TAU * 5) * 6; N.dune(c, w, 800, f, { col: '#cb955a', seed: 5, shade: '#8a5654' }); wrap(w, w * 0.2, 130, X => N.tent(c, X, f(X) + 10, 120, 1)); wrap(w, w * 0.29, 110, X => N.tent(c, X, f(X) + 14, 96, 2)); for (const [u, hh, s] of [[0.13, 170, 3], [0.36, 150, 5], [0.62, 186, 7], [0.655, 140, 2], [0.93, 160, 9]]) wrap(w, u * w, hh, X => N.palm(c, X, f(X) + 12, hh, s)); }) },
    ],
    live(t, k) { if (k === 0) N.flock(6, 150, 'rgba(84,60,60,0.75)', 3, { sp: 20, flap: 6, r: 9 }); },
  });
  Backdrop.scene('ssdawn', {
    sky: clean((c, w, h) => { QB.sky(c, w, h, [[0, '#6f97b4'], [0.26, '#a9c2c4'], [0.5, '#f0dcb2'], [0.66, '#f7c592'], [1, '#eeb084']], { sun: [470, 356, 52, '#fffae0'], seed: 9 }); for (const [x, y, l] of [[40, 90, 340], [330, 60, 260], [610, 130, 320], [860, 80, 220], [150, 190, 300], [560, 232, 280]]) reef(c, w, x, y, l, 3, ['#fff6de', '#ffd9ae', '#dcb0a4']); }),
    clouds: { paint: NILE.cloud, n: 6, y: [60, 210], w: [180, 380], pal: { lite: '#fff4da', mid: '#f8d0a8', dark: '#b8a0a4' }, speed: 5, par: 0.02, seed: 12 },
    layers: [
      { par: 0.03, w: 1.6, tall: 60, below: '#b08f78', paint: K('#f0cfa4', 0.5, (c, w, h, R) => { QB.range(c, w, h, { base: 404, amp: 34, n: 8, col: N.m('#b08a74'), lite: N.m('#e0b48a'), dark: N.m('#8f7078'), haze: N.m('#ecc79c'), seed: 5 }); c.fillStyle = N.m('#dcae7c'); c.fillRect(0, 400, w, 400); Quill.dabs(c, [0, 404, w, 130], [N.m('#e6bc8a'), N.m('#c89868'), N.m('#d0a476')], 90, { size: [70, 260], a: 0.4, turn: 0.04, seed: 4 });
        const P = Quill.path(g => { g.moveTo(-8, 446); for (let x = -8; x <= w + 8; x += 16) g.lineTo(x, 440 + Math.sin(x / w * TAU * 2) * 12); for (let x = w + 8; x >= -8; x -= 16) g.lineTo(x, 462 + Math.sin(x / w * TAU * 2 + 0.3) * 13); g.closePath(); }); Quill.fill(c, P, N.m('#cfe0dc')); Quill.ink(c, P, 1.2, N.ink('#8a7a5c', 0.6), {}); const G = []; for (let i = 0; i < 240; i++) { const X = R(0, w), s = R() < 0.5 ? -1 : 1; G.push([X, 452 + Math.sin(X / w * TAU * 2 + 0.15) * 12.5 + s * R(13, 26), X + R(6, 20), 452 + Math.sin(X / w * TAU * 2 + 0.15) * 12.5 + s * R(13, 26)]); } Quill.lines(c, G, 4, N.m('#7f8f5c'), { a: 0.5, b: 0.5 }); }) },
      { par: 0.08, w: 1.7, tall: 60, below: '#8a6a54', paint: K('#ecc397', 0.28, (c, w, h) => { for (const [u, ww, hh, s] of [[0.16, 420, 250, 3], [0.4, 200, 120, 1], [0.72, 340, 206, 5]]) wrap(w, u * w, ww, X => N.pyramid(c, X, 560, ww, hh, { seed: s, casing: s === 3 ? 0.3 : 0.1 })); const f = x => 520 + Math.sin(x / w * TAU * 3) * 10; N.dune(c, w, 760, f, { col: '#d6a670', seed: 6, shade: '#98655c' }); }) },
    ],
    live(t, k) { if (k === 0) N.flock(8, 170, 'rgba(96,72,72,0.75)', 5, { sp: 26, flap: 7, r: 10 }); },
  });
  return W3;
})();
