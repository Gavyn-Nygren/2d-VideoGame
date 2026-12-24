/* Pip & Bo - World 35 Wizard Academy: what is cut in stone at Moonwick, and what grows and lives in its damp corners, drawn with
   the pen (Dec 2026). More painters for WZK (js/levels/world35/ink-kit.js), kept together as WZK.crypt.

   All paint on any 2D context in world px, y down; (x, y) is the middle of the foot unless it says otherwise.
     gargoyle(c, x, y, s, col, o)   a horned stone head, s wide, (x, y) between its eyes; its mouth is open (o.shut: closed)
     statue(c, x, y, h, col, k)     an old master in stone, h tall: k 0 with a staff, 1 with a book, 2 hands folded
     bust(c, x, y, h, col, k)       head and shoulders on a pillar
     tomb(c, x, y, w, h, col, k)    a stone chest with a carved lid
     sheets(c, x, y, w, n, seed)    a leaning pile of old papers, some tied with string
     shroom(c, x, y, h, w, col, o)  a toadstool: skirt, gills, scales     toad(c, x, y, w, col, f)   a toad, w wide, f = the way it looks
     spike(c, x, y, w, h, col, seed)   a dripstone standing (h > 0) or hanging (h < 0)      roots(c, x, y, w, l, n, seed)   hanging roots
     slab(c, x, y, w, h, col, seed)    a block of dressed stone with chipped edges          tub(c, x, y, w) a miner's tub full of coal
     heap(c, x, y, w, h, seed)         a heap of coal */
'use strict';

WZK.crypt = (K => {
  const { INK, T, path, oval, box, form, inside, line, lines, ink, iron, rod, ball, panel, lg, rg, lt, dk, pen } = K, TAU = Math.PI * 2, rng = Brush.rng, C = {};
  // a stone surface with chisel marks and lichen
  const cut = (c, P, col, w, o) => form(c, P, col, Object.assign({ w, size: [6, 18], ang: 1.2, turn: 0.6, a: 0.34 }, o));

  C.slab = pen((c, x, y, w, h, col0, seed = 1) => {
    const col = T(col0), R = rng(seed + 5), q = Math.min(5, h * 0.16), P = path([[x - w / 2 + q * R(0, 1), y], [x - w / 2, y - h * 0.4], [x - w / 2 + R(0, 1.6), y - h + q], [x - w / 2 + q, y - h], [x - w * 0.1, y - h + R(-0.8, 0.8)], [x + w / 2 - q, y - h], [x + w / 2, y - h + q * 0.8], [x + w / 2 - R(0, 1.6), y - h * 0.4], [x + w / 2 - q * R(0, 1), y]]);
    cut(c, P, col, clamp(h * 0.05, 1.1, 2.2), { size: [w * 0.05 + 4, w * 0.14 + 10], ang: 0.1, seed }); inside(c, P, () => { c.fillStyle = 'rgba(255,246,222,0.34)'; c.fillRect(x - w / 2, y - h, w, Math.max(1.4, h * 0.07)); c.fillStyle = lg(c, 0, y - h, 0, y, 'rgba(20,12,18,0)', 'rgba(20,12,18,0.42)'); c.fillRect(x - w / 2, y - h, w, h); });
    const L = []; for (let i = 0; i < w / 34; i++) { const X = x + R(-0.44, 0.44) * w, Y = y - R(0.2, 0.8) * h; L.push([X, Y, X + R(-7, 7), Y + R(3, 7), X + R(-6, 9), Y + R(6, 13)]); } inside(c, P, () => lines(c, L, 0.9, rgbaOf(dk(col, 0.7), 0.7), { a: 0, b: 0.6 }));
  });
  C.gargoyle = pen((c, x, y, s, col0, o = {}) => {
    const k = s / 100, col = T(col0), d1 = dk(col, 0.22), l1 = lt(col, 0.2); c.save(); c.translate(x, y); c.scale(k, k);
    // a ruff of carved leaves, the horns, the ears
    for (const [r, n, cl] of [[58, 11, dk(col, 0.3)], [48, 10, d1]]) for (let i = 0; i < n; i++) { const a = -Math.PI * 1.12 + i * Math.PI * 1.24 / (n - 1); c.save(); c.translate(0, 4); c.rotate(a); cut(c, path([[20, -9], [r * 0.7, -13, r, -2], [r * 0.8, 3, r * 0.92, 8], [r * 0.6, 12, 20, 9]]), cl, 1.6); line(c, [24, 0, r * 0.62, 0, r * 0.88, 0], 1, rgbaOf(dk(col, 0.7), 0.7), { a: 0, b: 0.6 }); c.restore(); }
    for (const e of [-1, 1]) { const H1 = path([[e * 12, -30], [e * 22, -52, e * 44, -50], [e * 60, -46, e * 58, -66], [e * 70, -44, e * 54, -33], [e * 40, -27, e * 30, -16]]); cut(c, H1, lt(col, 0.3), 2, { ang: 0.6 }); const L = []; for (let i = 0; i < 6; i++) { const u = i / 6; L.push([e * (24 + u * 28), -44 - u * 4, e * (27 + u * 27), -36 - u * 4, e * (31 + u * 27), -26 - u * 11]); } inside(c, H1, () => lines(c, L, 1.1, rgbaOf(dk(col, 0.66), 0.75), { smooth: true, a: 0.2, b: 0.2 })); cut(c, path([[e * 34, -10], [e * 58, -20, e * 62, -8], [e * 50, 2, e * 36, 6]]), d1, 1.6); }
    // the skull with its brow and jowls
    const Q = path([[-30, -34], [0, -46, 30, -34], [44, -14, 38, 10], [44, 30, 32, 50], [22, 62, 0, 62], [-22, 62, -32, 50], [-44, 30, -38, 10], [-44, -14, -30, -34]]); cut(c, Q, col, 2.4, { size: [8, 22] });
    // the mouth, and what bites in it
    const M = o.shut ? path([[-26, 38], [0, 30, 26, 38], [0, 44, -26, 38]]) : path([[-27, 56], [-30, 34, -18, 28], [0, 22, 18, 28], [30, 34, 27, 56], [14, 62, 0, 61], [-14, 62, -27, 56]]); Quill.fill(c, M, '#150f14'); if (!o.shut) inside(c, M, () => { c.fillStyle = rgbaOf(dk(col, 0.6), 0.5); c.beginPath(); c.ellipse(0, 66, 20, 14, 0, 0, TAU); c.fill(); });
    for (const [a, w, l] of o.shut ? [[-17, 6, 12], [17, 6, 12]] : [[-19, 9, 19], [19, 9, 19], [-9, 6, 8], [9, 6, 8], [0, 5, 6]]) cut(c, path([[a - w / 2, 27 + Math.abs(a) * 0.16], [a + w / 2, 27 + Math.abs(a) * 0.16], [a + w * 0.1, 27 + l * 0.6, a - Math.sign(a) * w * 0.1, 27 + l]]), lt(col, 0.55), 1.2, { cross: false }); ink(c, M, 2);
    // muzzle, nose, wrinkles
    for (const e of [-1, 1]) { cut(c, path([[0, 12], [e * 12, 8, e * 27, 18], [e * 33, 28, e * 25, 33], [e * 12, 34, e * 2, 27]]), l1, 1.6); c.fillStyle = dk(col, 0.7); for (const [a, b] of [[12, 21], [18, 24], [13, 27]]) { c.beginPath(); c.arc(e * a, b, 1, 0, TAU); c.fill(); } }
    cut(c, path([[-7, -20], [7, -20], [9, 0, 14, 9], [10, 18, 0, 19], [-10, 18, -14, 9], [-9, 0, -7, -20]]), l1, 1.7); for (const e of [-1, 1]) Quill.fill(c, oval(e * 6.4, 12.6, 3.4, 2.2, e * 0.4), '#1d1519'); lines(c, [[-8, -8, 0, -5, 8, -8], [-8, -1, 0, 2, 8, -1], [-5, -15, 0, -13, 5, -15]], 1.1, rgbaOf(dk(col, 0.7), 0.8), { smooth: true, a: 0.2, b: 0.2 });
    // deep eyes under a heavy brow
    for (const e of [-1, 1]) { const E = path([[e * 9, -6], [e * 18, -16, e * 31, -10], [e * 28, 2, e * 14, 3], [e * 10, 0, e * 9, -6]]); Quill.fill(c, E, '#150f14'); ink(c, E, 1.6); cut(c, path([[e * 4, -10], [e * 6, -22, e * 20, -25], [e * 34, -26, e * 40, -16], [e * 34, -15, e * 28, -16], [e * 16, -15, e * 8, -5]]), l1, 1.8); lines(c, [[e * 30, 5, e * 22, 9, e * 14, 7], [e * 33, 10, e * 24, 14, e * 17, 11]], 1, rgbaOf(dk(col, 0.7), 0.7), { smooth: true, a: 0.2, b: 0.5 }); }
    const N = []; for (let i = -2; i <= 2; i++) N.push([i * 5, -40, i * 4, -33, i * 3, -26]); lines(c, N, 1, rgbaOf(dk(col, 0.7), 0.6), { smooth: true, a: 0.3, b: 0.5 }); c.restore();
  });
  // the old masters: robe, hands, and a head carved like the painted ones
  const LOOK = [{ cut: 'long', beard: 1, hatk: 'cone', old: 1 }, { cut: 'bun', hatk: 'cap', old: 0.8 }, { cut: 'bald', beard: 0.6, old: 1 }, { cut: 'wild', beard: 0.3, hatk: 'cone', old: 0.6 }, { cut: 'curl', hatk: 'top', old: 0.7 }];
  const stoneHead = (c, k, col) => { const L = LOOK[k % LOOK.length]; K.head(c, Object.assign({}, L, { skin: lt(col, 0.16), hair: lt(col, 0.3), hat: L.hatk ? col : undefined, mood: 'shut', stone: true, seed: k + 3 })); };
  C.bust = pen((c, x, y, h, col0, k = 0) => {
    const col = T(col0), u = h / 100; c.save(); c.translate(x, y); c.scale(u, u); K.pillar(c, 0, -46, 0, 24, col0, k + 5); cut(c, path([[-19, -46], [-21, -62, -8, -66], [8, -66], [21, -62, 19, -46], [0, -42, -19, -46]]), col, 1.5, { ang: 1.4 }); lines(c, [[-7, -64, -2, -54, -1, -45], [7, -64, 3, -54, 2, -45], [-14, -60, -11, -52, -12, -46], [14, -60, 11, -52, 12, -46]], 1, rgbaOf(dk(col, 0.6), 0.8), { smooth: true, a: 0.1, b: 0.4 }); c.translate(0, -78); c.scale(0.86, 0.86); stoneHead(c, k, col); c.restore();
  });
  C.statue = pen((c, x, y, h, col0, k = 0) => {
    const col = T(col0), u = h / 120; c.save(); c.translate(x, y); c.scale(u, u); C.slab(c, 0, 0, 62, 13, dk(col0, 0.08), k + 1); C.slab(c, 0, -13, 52, 8, col0, k + 2);
    const B = path([[-14, -84], [-25, -50, -22, -21], [22, -21], [25, -50, 14, -84], [0, -92, -14, -84]]); cut(c, B, col, 1.8, { size: [8, 26], ang: 1.5 }); const L = []; for (const [a, b] of [[-11, -19], [-5, -11], [1, -3], [6, 6], [11, 15]]) L.push([a, -58, (a + b) / 2, -40, b, -22]); lines(c, L, 1.3, rgbaOf(dk(col, 0.65), 0.85), { smooth: true, a: 0.6, b: 0.1 }); lines(c, L.map(q => q.map((v, i) => (i & 1 ? v : v + 2))), 0.8, rgbaOf(lt(col, 0.6), 0.6), { smooth: true, a: 0.6, b: 0.2 });
    if (k % 3 === 0) { rod(c, [19, -21, 20, -60, 18, -98], 3.4, lt(col, 0.1), 3); cut(c, oval(18, -103, 6), lt(col, 0.3), 1.4); for (const e of [-1, 1]) line(c, [18 + e * 3, -96, 18 + e * 9, -102, 18 + e * 5, -110], 2.2, dk(col, 0.4), { smooth: true, a: 0, b: 0.4 }); }
    for (const e of [-1, 1]) { const hx = k % 3 === 0 && e > 0 ? 18 : e * 5; cut(c, path([[e * 11, -82], [e * 25, -72, e * 21, -54], [e * 14, -46, hx, -52], [hx, -62], [e * 9, -62, e * 8, -74]]), lt(col, 0.06), 1.5, { ang: 0.9 }); cut(c, oval(hx, -58, 4.4, 3.4), lt(col, 0.24), 1.1, { cross: false }); }
    if (k % 3 === 1) { cut(c, box(-11, -72, 22, 17), lt(col, 0.18), 1.5, { ang: 0 }); line(c, [0, -72, 0, -55], 1.1, dk(col, 0.6)); lines(c, [[-8, -68, -2, -68], [-8, -65, -3, -65], [2, -68, 8, -68], [2, -65, 7, -65], [-8, -62, -2, -62], [2, -62, 8, -62]], 0.7, rgbaOf(dk(col, 0.6), 0.8)); }
    c.translate(0, -97); c.scale(0.92, 0.92); stoneHead(c, k, col); c.restore();
  });
  C.tomb = pen((c, x, y, w, h, col0, k = 0) => {
    const col = T(col0), b = h * 0.2; C.slab(c, x, y, w * 1.02, b * 0.7, dk(col0, 0.1), k + 1); const B = box(x - w * 0.45, y - h + b, w * 0.9, h - b * 1.6); cut(c, B, col, 2, { ang: 0.1, size: [10, 34] }); const n = Math.max(3, Math.round(w / 34)), q = w * 0.86 / n;
    for (let i = 0; i < n; i++) { const X = x - w * 0.43 + (i + 0.5) * q, A = path([[X - q * 0.36, y - b * 0.9], [X - q * 0.36, y - h * 0.55], [X - q * 0.34, y - h * 0.72, X, y - h * 0.74], [X + q * 0.34, y - h * 0.72, X + q * 0.36, y - h * 0.55], [X + q * 0.36, y - b * 0.9]]); Quill.fill(c, A, dk(col, 0.4)); inside(c, A, () => { c.fillStyle = lg(c, X - q * 0.36, 0, X + q * 0.1, 0, 'rgba(12,8,16,0.55)', 'rgba(12,8,16,0)'); c.fillRect(X - q, y - h, q * 2, h); }); ink(c, A, 1.2);
      if ((i + k) % 2) { c.save(); A.on(c); c.clip(); c.translate(X, y - h * 0.38); c.scale(h / 118, h / 118); stoneHead(c, i + k, col); c.restore(); } else { const s = q * 0.22, S = Quill.path(p => { for (let j = 0; j < 10; j++) { const a = -Math.PI / 2 + j * Math.PI / 5, r = j % 2 ? s * 0.45 : s; p.lineTo(X + Math.cos(a) * r, y - h * 0.4 + Math.sin(a) * r); } p.closePath(); }); cut(c, S, lt(col, 0.14), 1.1); } }
    C.slab(c, x, y - h + b, w, b, lt(col0, 0.14), k + 4);
  });

  /* ---------- paper, coal ---------- */
  C.sheets = pen((c, x, y, w, n, seed = 1) => {
    const R = rng(seed + 11); let Y = y; const tilt = R(-0.5, 0.5); for (let i = 0; i < n; i++) { const h = R(7, 12), q = w * R(0.82, 1.04), X = x - q / 2 + tilt * i * 1.6 + R(-3, 3), col = R.pick(['#e2d4ae', '#d6c69e', '#ebe0c0', '#cdbb94', '#d9cfb8']), a = R(-1.4, 1.4), P = path([[X, Y], [X + R(-1, 1), Y - h], [X + q, Y - h + a], [X + q + R(-1, 1), Y + a * 0.4]]); Quill.fill(c, P, col); inside(c, P, () => { c.fillStyle = lg(c, X, 0, X + q, 0, 'rgba(60,40,30,0.4)', 'rgba(60,40,30,0)', 'rgba(255,248,224,0.2)'); c.fillRect(X - 2, Y - h - 2, q + 4, h + 6); const L = []; for (let v = 1.8; v < h - 1; v += 1.8) { const s = R(0, 0.2) * q; L.push([X + s, Y - v, X + s + q * R(0.5, 0.8), Y - v + a * 0.5]); } lines(c, L, 0.6, 'rgba(110,84,56,0.6)', { a: 0.1, b: 0.1 }); });
      if (i % 3 === 1) { const m = X + q * R(0.35, 0.6), t = R.pick(['#8a3a34', '#4a6a72', '#6d7a44']); line(c, [m, Y + 0.6, m + 0.6, Y - h - 0.4], 2.6, t, { a: 0, b: 0 }); lines(c, [[m, Y - h, m - 5, Y - h - 4, m - 8, Y - h - 0.6, m, Y - h], [m, Y - h, m + 5, Y - h - 4, m + 8, Y - h - 0.6, m, Y - h]], 1, t, { smooth: true, a: 0, b: 0 }); } else if (i % 4 === 2) { const X2 = X + q * R(0.6, 0.86); Quill.fill(c, path([[X2, Y - h * 0.6], [X2 + 13, Y - h * 0.5], [X2 + 14, Y + 3], [X2 + 7, Y + 1.4], [X2 + 1, Y + 4]]), lt(col, 0.4)); }
      ink(c, P, 1.1, INK, i); Y -= h; } return Y;
  });
  C.heap = pen((c, x, y, w, h, seed = 1) => {
    const R = rng(seed + 20), up = X => h * Math.max(0, 1 - Math.pow(Math.abs(X - x) / (w / 2), 1.6)), P = Quill.path(p => { p.moveTo(x - w / 2, y); for (let i = 1; i < 12; i++) { const X = x - w / 2 + i * w / 12; p.lineTo(X, y - up(X) - R(-3, 3)); } p.lineTo(x + w / 2, y); p.closePath(); }); form(c, P, '#2c3033', { w: 1.6 });
    for (let i = 0; i < w * h / 62; i++) { const X = x + R(-0.47, 0.47) * w, Y = y - R(0, 1) * up(X), q = R(3.6, 8), col = R.pick(['#3e4447', '#272b2e', '#4d5356', '#33373c']), S = path([[X - q, Y], [X - q * 0.5, Y - q * 0.9], [X + q * 0.5, Y - q], [X + q, Y - q * 0.2], [X + q * 0.3, Y + q * 0.3]]); if (Y > y - 2) continue; Quill.fill(c, S, col); Quill.fill(c, path([[X - q * 0.5, Y - q * 0.9], [X + q * 0.5, Y - q], [X + q * 0.2, Y - q * 0.4]]), lt(col, 0.36)); ink(c, S, 0.8, '#121416', i); }
  });
  C.tub = pen((c, x, y, w) => { const u = w / 110; c.save(); c.translate(x, y); c.scale(u, u); for (const e of [-1, 1]) line(c, [e * 60, -1, e * 20, -1], 3, '#5a565a', { a: 0, b: 0 }); C.heap(c, 0, -52, 92, 26, 4); const P = path([[-52, -56], [52, -56], [42, -16], [-42, -16]]); form(c, P, '#6b4a34', { w: 2, ang: 0, turn: 0.1, size: [20, 50] }); lines(c, [[-49, -44, 49, -44], [-46, -31, 46, -31]], 1.2, INK, { a: 0, b: 0 }); for (const e of [-1, 0, 1]) { const X = e * 42; panel(c, X * 0.94 - 4, -57, 8, 42, '#55535a', { w: 1.2 }); for (const Y of [-50, -36, -22]) ball(c, X * 0.94, Y, 1.6, '#8a868c', { w: 0.6 }); } panel(c, -56, -61, 112, 8, '#6a676e', { w: 1.6 }); for (const e of [-1, 1]) { form(c, oval(e * 25, -11, 12), '#55535a', { w: 2 }); ink(c, oval(e * 25, -11, 8), 1); ball(c, e * 25, -11, 3.6, '#8a868c', { w: 1 }); } iron(c, [52, -34, 62, -34, 64, -26], 3.4, 5); c.restore(); });

  /* ---------- damp ---------- */
  C.shroom = pen((c, x, y, h, w, col0, o = {}) => {
    const col = o.pure ? col0 : T(col0), st = o.stem || lt(col, 0.6), a = o.lean || 0, hx = x + a * h, hy = y - h * 0.76, r = w / 2; form(c, path([[x - w * 0.1, y], [x - w * 0.05 + a * h * 0.4, y - h * 0.4, hx - w * 0.07, hy], [hx + w * 0.07, hy], [x + w * 0.07 + a * h * 0.4, y - h * 0.4, x + w * 0.12, y]]), st, { w: clamp(w * 0.04, 0.9, 1.7), ang: 1.4, size: [4, 12] });
    // the gills, seen from a little below, then the cap over them
    const G = path([[hx - r * 0.96, hy], [hx, hy + r * 0.42, hx + r * 0.96, hy], [hx, hy - r * 0.4, hx - r * 0.96, hy]]); Quill.fill(c, G, dk(st, 0.32)); const L = []; for (let i = -5; i <= 5; i++) L.push([hx + i * r * 0.05, hy - r * 0.05, hx + i * r * 0.17, hy + r * 0.2 * (1 - Math.abs(i) / 7)]); inside(c, G, () => lines(c, L, 0.8, rgbaOf(dk(st, 0.7), 0.8), { a: 0, b: 0.2 })); ink(c, G, clamp(w * 0.03, 0.7, 1.4));
    const P = path([[hx - r, hy + r * 0.06], [hx - r * 1.02, hy - r * 0.5, hx - r * 0.42, hy - r * 0.86], [hx, hy - r * 1.1, hx + r * 0.42, hy - r * 0.86], [hx + r * 1.02, hy - r * 0.5, hx + r, hy + r * 0.06], [hx + r * 0.5, hy + r * 0.12, hx, hy + r * 0.02], [hx - r * 0.5, hy + r * 0.12, hx - r, hy + r * 0.06]]); form(c, P, col, { w: clamp(w * 0.045, 1, 2), size: [w * 0.1, w * 0.3], ang: 0.9, mark: () => { const R = rng(Math.round(w * 3 + h)); for (let i = 0; i < 9; i++) { const A = R(-2.7, -0.4), q = R(0.25, 0.86) * r; Quill.fill(c, oval(hx + Math.cos(A) * q, hy + Math.sin(A) * q * 0.9, R(0.05, 0.13) * r, R(0.04, 0.09) * r, A + 1.5), lt(col, 0.62)); } } });
    if (o.skirt !== false && w > 18) form(c, path([[hx - w * 0.07, hy + h * 0.14], [hx - w * 0.15, hy + h * 0.26], [hx, hy + h * 0.3, hx + w * 0.16, hy + h * 0.25], [hx + w * 0.07, hy + h * 0.14]]), lt(st, 0.2), { w: 0.9, cross: false });
  });
  C.toad = pen((c, x, y, w, col0 = '#7d8447', f = 1) => {
    const k = w / 60, col = T(col0); c.save(); c.translate(x, y); c.scale(k * f, k); form(c, path([[-20, 0], [-34, -4, -30, -14], [-22, -22, -10, -14], [-8, 0]]), dk(col, 0.14), { w: 1.6, size: [5, 12] });
    const B = path([[-26, -4], [-28, -22, -8, -30], [2, -38, 14, -38], [30, -36, 30, -24], [28, -14, 18, -10], [20, 0, 8, 0], [-20, 0], [-26, -1, -26, -4]]), R = rng(7); form(c, B, col, { w: 1.9, size: [5, 14], ang: 0.5, mark: () => { Quill.fill(c, path([[30, -20], [22, -14, 14, -12], [16, -2, 6, 0], [-4, -4, 2, -14], [12, -20, 30, -20]]), lt(col, 0.5)); for (let i = 0; i < 17; i++) Quill.fill(c, oval(R(-24, 10), R(-31, -8), R(1.4, 3)), i % 3 ? dk(col, 0.3) : lt(col, 0.4)); } });
    line(c, [30, -24, 20, -20, 6, -22], 1.4, INK, { smooth: true, a: 0, b: 0.4 }); for (const [a, b, r] of [[14, -38, 6]]) { form(c, oval(a, b, r + 1.4, r), col, { w: 1.4, cross: false }); Quill.fill(c, oval(a + 1, b, r * 0.72, r * 0.66), '#c99a3a'); Quill.fill(c, oval(a + 1, b, r * 0.5, r * 0.2), '#1a1214'); c.fillStyle = '#fff6da'; c.fillRect(a + 2, b - 3, 1.4, 1.4); } Quill.fill(c, oval(27, -31, 1, 0.8), INK);
    form(c, path([[8, -14], [16, -10, 14, -2], [22, 0], [12, 1.4, 6, 0], [4, -8, 8, -14]]), lt(col, 0.08), { w: 1.4, size: [4, 9] }); lines(c, [[-26, 0, -34, 1], [-22, 0, -28, 2], [14, 0, 21, 2]], 1.6, INK, { a: 0, b: 0.3 }); c.restore();
  });
  C.spike = pen((c, x, y, w, h, col0, seed = 1) => {
    const col = T(col0), R = rng(seed + 9), s = Math.sign(h), P = Quill.path(p => { const n = 7, L = [], Q = []; for (let i = 0; i <= n; i++) { const u = i / n, q = w / 2 * Math.pow(1 - u, 1.5) + (i < n ? w * 0.03 : 0); L.push([x - q * R(0.86, 1.14), y - h * u]); Q.push([x + q * R(0.86, 1.14), y - h * u]); } p.moveTo(L[0][0], L[0][1]); for (const q of L.slice(1)) p.lineTo(q[0], q[1]); for (const q of Q.reverse()) p.lineTo(q[0], q[1]); p.closePath(); });
    form(c, P, col, { w: clamp(w * 0.05, 1, 2), size: [6, 18], ang: 0.1 }); const L = []; for (let i = 1; i < 8; i++) { const u = i / 8.4, q = w / 2 * Math.pow(1 - u, 1.5); L.push([x - q * 0.9, y - h * u, x, y - h * u + s * w * 0.1, x + q * 0.6, y - h * u]); } lines(c, L, 0.9, rgbaOf(dk(col, 0.65), 0.7), { smooth: true, a: 0.1, b: 0.4 }); inside(c, P, () => { c.fillStyle = lg(c, x - w / 2, 0, x + w * 0.3, 0, 'rgba(10,16,20,0.45)', 'rgba(10,16,20,0)', 'rgba(230,250,240,0.18)'); c.fillRect(x - w, Math.min(y, y - h) - 2, w * 2, Math.abs(h) + 4); });
  });
  C.roots = pen((c, x, y, w, l, n, seed = 1) => { const R = rng(seed + 31), L = [], S = []; for (let i = 0; i < n; i++) { const X = x + R(-0.5, 0.5) * w, q = l * R(0.35, 1), a = R(-12, 12), b = R(-14, 14); (i % 3 ? S : L).push([X, y - 4, X + a, y + q * 0.35, X - a * 0.4 + b, y + q * 0.7, X + b, y + q]); if (i % 2) S.push([X + a * 0.6, y + q * 0.4, X + a + R(-16, 16), y + q * 0.55, X + a + R(-22, 22), y + q * 0.72]); } for (const q of L) rod(c, q, clamp(l * 0.05, 2.4, 6), '#5a4430', 3, 1); lines(c, S, 1.6, '#3d2f22', { smooth: true, a: 0, b: 0.8 }); lines(c, S.map(q => q.map((v, i) => (i & 1 ? v : v + 0.8))), 0.6, 'rgba(178,146,104,0.6)', { smooth: true, a: 0, b: 0.8 }); });
  return C;
})(WZK);
