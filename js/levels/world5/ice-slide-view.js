/* Pip & Bo - Level 5-3 Ice Slide: the caves and the slopes. A cave's ice is made from its map with rounded
   edges, a ride is land with an outline (js/crag.js): the slope, a bank behind it and the mountain above. Both are painted by
   ice-slide-ink.js; gates, buttons, posts, thin ice and the cube are drawn over them here. */
'use strict';

const ICE_PAL = [ // each cave's ice, from its edge to deep inside
  { edge: '#c9d9f2', body: '#7c92c2', deep: '#2c3d74', lite: '#ffffff', cap: '#f4fbff', cap2: '#a9cdf0' },
  { edge: '#8fdcfb', body: '#2f82c8', deep: '#0b2f6a', lite: '#e8fbff', cap: '#f2fdff', cap2: '#8fd8f8' },
  { edge: '#9ff0e2', body: '#2a8fa4', deep: '#0a3c56', lite: '#eafff8', cap: '#f2fffb', cap2: '#92e6dc' },
  { edge: '#b9cdf2', body: '#4c67a6', deep: '#1a2656', lite: '#fff0dc', cap: '#f6faff', cap2: '#a9bfe6' },
];
const ICE_GATE = { A: '#ffcf4a', B: '#54e0b0', C: '#ff9ab0', D: '#ffcf4a' };

/* ---------- the outline of a map: rounded, a little uneven, flat where you stand ---------- */
function iceOutline(is, i0, j0, i1, j1) {
  const sol = (i, j) => i >= i0 && i < i1 && j >= j0 && j < j1 && is(i, j);
  const from = new Map(), add = (a, b, k) => { const id = a.join(); if (!from.has(id)) from.set(id, []); from.get(id).push({ a, b, k, used: false }); };
  for (let j = j0; j < j1; j++) for (let i = i0; i < i1; i++) { if (!sol(i, j)) continue; if (!sol(i, j - 1)) add([i, j], [i + 1, j], 0); if (!sol(i + 1, j)) add([i + 1, j], [i + 1, j + 1], 1); if (!sol(i, j + 1)) add([i + 1, j + 1], [i, j + 1], 2); if (!sol(i - 1, j)) add([i, j + 1], [i, j], 3); }
  const loops = [];
  for (const list of from.values()) for (const e0 of list) {
    if (e0.used) continue; const seg = []; let e = e0;
    while (e && !e.used) { e.used = true; const l = seg[seg.length - 1]; if (l && l.k === e.k) l.b = e.b; else seg.push({ a: e.a, b: e.b, k: e.k }); const next = (from.get(e.b.join()) || []).filter(q => !q.used); e = next.length > 1 ? next.find(q => q.k === (e.k + 1) % 4) || next[0] : next[0]; }
    if (seg.length > 1 && seg[0].k === seg[seg.length - 1].k) { seg[0].a = seg.pop().a; } loops.push(seg);
  }
  return loops;
}
const ICE_IN = [[0, 1], [-1, 0], [0, -1], [1, 0]]; // which way the ice lies from an edge: floor, right wall, ceiling, left wall
function icePts(seg, wob = 5, r = 8) { // the outline as points, px
  const out = [], n = seg.length;
  seg.forEach((s, q) => {
    const ax = s.a[0] * T, ay = s.a[1] * T, bx = s.b[0] * T, by = s.b[1] * T, L = Math.hypot(bx - ax, by - ay), dx = (bx - ax) / L, dy = (by - ay) / L, N = ICE_IN[s.k], rr0 = Math.min(r, L / 2), m = Math.max(1, Math.round((L - 2 * rr0) / 9));
    for (let i = 0; i <= m; i++) { const d = rr0 + (L - 2 * rr0) * i / m, x = ax + dx * d, y = ay + dy * d, e = Math.min(1, Math.min(d, L - d) / 26), w = s.k === 0 ? 0 : wob * e * (0.5 + 0.5 * Math.sin(x * 0.071 + y * 0.093 + s.k) * Math.sin(x * 0.031 - y * 0.047 + 2)); out.push([x + N[0] * w, y + N[1] * w, s.k]); }
    const z = seg[(q + 1) % n], N2 = ICE_IN[z.k], L2 = Math.hypot(z.b[0] - z.a[0], z.b[1] - z.a[1]) * T, r2 = Math.min(r, L2 / 2), px = bx - dx * rr0, py = by - dy * rr0, ex = bx + (z.b[0] - z.a[0]) * T / L2 * r2, ey = by + (z.b[1] - z.a[1]) * T / L2 * r2; for (const u of [0.25, 0.5, 0.75]) { const v = 1 - u; out.push([v * v * px + 2 * u * v * bx + u * u * ex, v * v * py + 2 * u * v * by + u * u * ey, 4]); }
  });
  return out;
}
function icePath(loops) { const P = new Path2D(); for (const l of loops) { l.forEach((p, i) => (i ? P.lineTo(p[0], p[1]) : P.moveTo(p[0], p[1]))); P.closePath(); } return P; }

// what is frozen into the walls (ICE_FROZEN in ice-slide-ink.js): [what, tile x, tile y, how big]
const ICE_INSIDE = [[], [['mammoth', 4.7, 11.35, 0.86], ['ship', 25, 15.5, 1.02], ['cave', 21.2, 5.6, 0]], [['bones', 11.2, 16.1, 1], ['cave', 17.6, 14.4, 0.98], ['bones', 27.6, 13.2, 0.8], ['junk', 4.6, 14.4, 0.95]], [['junk', 4, 10.8, 0.8], ['cave', 28.2, 11.6, 0.8]]];

/* ---------- what is solid in a cave ---------- */
function iceCaveSolid(k) { // (the walls, gate frames and way out are drawn on their own)
  const D = ICE_ROOMS[k], m = D.map; return (i, j) => { if (j < 0) return k > 0; if (j >= m.length) return true; const ch = m[j][clamp(i, 0, D.w - 1)]; if (i < 0 && !k) return j > 5; if (k === 0 && j < 6) return false; return ch === '%' || ch === 'n'; };
}
function iceSnowCap(c, x0, x1, y, R) {
  const n = Math.max(3, Math.round((x1 - x0) / 11)); for (const [col, dy, up] of [['#8fb0dc', 11, 0], ['#c4d9f2', 7.5, 1], ['#ffffff', 3.5, 2.6]]) { c.fillStyle = col; c.beginPath(); c.moveTo(x0, y + 1); for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n; c.quadraticCurveTo(x - (x1 - x0) / n * 0.5, y - up - (i % 2 ? 1.4 : 0.4), x, y - up * 0.7); } for (let i = n; i > 0; i--) { const x = x0 + (x1 - x0) * i / n, w = (x1 - x0) / n; c.quadraticCurveTo(x - w * 0.5, y + dy + 4 + (hash(i, Math.round(x0)) >>> 0) % 5, x - w, y + dy * 0.6); } c.closePath(); c.fill(); }
  for (let i = 0; i < (x1 - x0) / 7; i++) { c.fillStyle = i % 2 ? 'rgba(120,160,215,0.5)' : '#ffffff'; circleOn(c, R(x0, x1), y + R(1, 8), R(0.6, 1.3)); c.fill(); }
}

/* ---------- the slopes ---------- */
const ICE_GROUND = [ // what a ride is made of: the slope, the bank behind it, the mountain above
  { col: '#7389b8', deep: '#26356c', stone: '#9fb2d6', rim: '#fff2e4', top: '#fbfdff', top2: '#b9d2f2', cover: 13 }, { col: '#2f82c8', deep: '#0b2f6a', stone: '#6cc0ec', rim: '#dff8ff', top: '#effcff', top2: '#8fd8f8', cover: 9 },
  { col: '#4a66b8', deep: '#161f56', stone: '#8fa8e6', rim: '#e4eeff', top: '#f0f6ff', top2: '#a4c0f4', cover: 9 }, { col: '#4c64a0', deep: '#141d4a', stone: '#8399cc', rim: '#dff4f4', top: '#eef8ff', top2: '#9cc4e4', cover: 12 },
];
const iceOpen = k => [(ICE_ROOMS[k].x + ICE_ROOMS[k].w) * T, ICE_ROOMS[k + 1] ? ICE_ROOMS[k + 1].x * T : 1e9]; // from where to where ride k is seen between its two caves
function iceLand(k) {
  const L = iceLand.keep || (iceLand.keep = []); if (L[k]) return L[k]; const R = ICE_RIDES[k], G0 = ICE_GROUND[k], line = (c, d) => { const P = [], n = Math.max(2, Math.round((c.x1 - c.x0) / 24)); for (let i = 0; i <= n; i++) { const x = c.x0 + (c.x1 - c.x0) * i / n; P.push([x, iceCurve(c, x) + (d ? d(x) : 0)]); } if (R.lake && c.x1 > R.x1 - 1) for (let x = 24; x <= 900; x += 24) P.push([c.x1 + x, iceCurve(c, c.x1) + (d ? d(c.x1 + x) : 0)]); return P; }; // (the lake goes on past the camp)
 
  // (where a bridge of ice crosses a crevasse there is no land)
  const cut = (P, m = 3, at = null) => { const out = []; let run = []; if (at) P = P.concat(R.slabs.flatMap(s => [s.x0 - m, s.x1 + m]).filter(x => x > P[0][0] && x < P[P.length - 1][0]).map(x => [x, at(x)])).sort((p, q) => p[0] - q[0]); for (const p of P) { if (R.slabs.some(s => p[0] > s.x0 - m && p[0] < s.x1 + m)) { if (run.length > 1) out.push(run); run = []; } else run.push(p); } if (run.length > 1) out.push(run); return out; };
  // the bank behind the slope runs out into the snow before a gap or a cave
  const [from, to] = iceOpen(k), soft = (P, c) => { const a = Math.max(P[0][0], from), b = R.lake && P[P.length - 1][0] >= R.x1 - 1 ? 1e9 : Math.min(P[P.length - 1][0], to); return P.map(([x, y]) => { const u = clamp(Math.min(x - a, b - x) / 150, 0, 1), g = iceCurve(c, x) + 16; return [x, g + (y - g) * u * u * (3 - 2 * u)]; }); };
  // where the land ends over a gap: a broken cliff, not a straight cut
  const cliff = P => { const F = P[0], E = P[P.length - 1], n = 13, side = (x, y, s) => { const Q = []; for (let i = 1; i <= n; i++) { const h = (hash(Math.round(x) + i * 7, k * 5 + i) >>> 0) % 100 / 100; Q.push([x - s * (i % 2 ? 2 + 10 * h + i * 2.2 : 13 + 17 * h + i * 2.2), y + 16 + i * 46 + 16 * h]); } return Q; };
    return [...(F[0] > R.land[0].x0 + 2 ? side(F[0], F[1], -1).reverse() : []), ...P, ...(E[0] < R.x1 - 2 ? side(E[0], E[1], 1) : [])]; };
  const out = k === 0 ? 'snow' : k === 3 ? 'dusk' : '', bankCol = { col: Brush.mix(G0.col, G0.deep, 0.34), deep: G0.deep, stone: Brush.mix(G0.stone, G0.col, 0.5), rim: Brush.mix(G0.rim, G0.col, 0.4), top: Brush.mix(G0.top, G0.top2, 0.6), top2: Brush.mix(G0.top2, G0.col, 0.45), cover: G0.cover };
  const bank = c => line(c, x => -24 - 20 * Math.sin(x * 0.0072 + k) - 11 * Math.sin(x * 0.019)), trim = c => { const a = c.x0 + (c === R.land[0] ? 0 : 26), b = c.x1 - (c === R.land[R.land.length - 1] ? 0 : 26); return bank(c).filter(p => p[0] >= a && (p[0] <= b || b >= R.x1 - 1)); };
  const inside = x => (k === 0 ? x > R.mouth - 80 : k === 3 ? x < R.mouth + 80 : true), pines = { leaf: k === 3 ? '#23506a' : '#3a7180', snow: k === 3 ? '#d8ecf8' : '#ffffff', shade: k === 3 ? '#86acd0' : '#a6c0e6', trunk: '#4a3c4c' }, gems = ['#8fe0ff', '#7fc8f4', '#ff9aa8', '#ffcb7a', '#8ff0cc', '#ffe48f'];
  const grow = [{ every: out ? 74 : 9e9, up: 0.55, box: 190, s: [80, 178], paint(c, s, r, q) { if (inside(q.x)) iceCrystals(c, 0, 4, s * 0.45, gems[0], r, 4); else { c.rotate(-q.a); icePine(c, 0, 8, s, Math.round(q.x), pines); } } }, { every: out ? 210 : 96, up: 0.55, box: 90, s: [26, 74], paint(c, s, r, q) { if (inside(q.x)) iceCrystals(c, 0, 5, s, k === 2 ? r.pick(gems) : gems[r.int(0, 1)], r, 3 + r.int(0, 2)); else { Brush.rock(c, 0, 5, s * 0.6, { mid: '#7f8fb6' }, Math.round(q.x)); c.fillStyle = '#ffffff'; c.beginPath(); c.ellipse(0, -s * 0.34, s * 0.24, s * 0.08, 0, 0, 6.3); c.fill(); } } }];
  const q = L[k] = { land: ICE_INK.slope('land', k, Crag.make({ key: 'iceL' + k, floors: R.land.flatMap(c => cut(line(c), 3, x => iceCurve(c, x))).map(cliff), wob: 0, step: 16, zoom: 1.05, pal: (x, y) => (R.lake && x > R.x1 - 1600 ? { col: '#3f8fc0', deep: '#0e2f66', stone: '#7cc8e4', rim: '#eafff8', top: '#e4fbff', top2: '#8fd8ee', cover: 7 } : G0), seed: 5 + k })), bank: ICE_INK.slope('bank', k, Crag.make({ key: 'iceB' + k, floors: R.land.flatMap(c => cut(trim(c), 64).filter(p => p.length > 2).map(p => soft(p, c))).map(cliff), wob: 4, step: 20, zoom: 1, pal: () => bankCol, grow, seed: 9 + k })) };
  if (R.roof) q.roof = ICE_INK.slope('roof', k, Crag.make({ key: 'iceR' + k, roofs: [R.roof], wob: 9, step: 20, zoom: 1, pal: () => ({ ...bankCol, col: Brush.mix(G0.col, G0.deep, 0.2), stone: G0.stone, rim: G0.rim, top: '' }), seed: 13 + k, grow: [{ every: 330, up: -0.4, box: 90, s: [34, 66], paint() {} }] }));
  return q;
}
// where a ride goes into the mountain or comes out of it: the ragged end of the far wall
function iceMouth(k) { const R = ICE_RIDES[k], x = R.mouth, V = Cam.view(); if (x && x > V.x - 160 && x < V.x + V.w + 160) blitSprite(ICE_INK.mouth(k), x, rideCurveY(k, x) + 30); }
// the packed ice you slide on: a shining track along the slope (a slab of a bridge brings its own)
function iceTrack(c, x0, x1, R) {
  const V = Cam.view(), a = Math.max(c.x0, V.x - 20, x0), b = Math.min(c.x1, V.x + V.w + 20, x1); if (b <= a) return; const P = []; for (let x = a; x < b; x += 14) P.push([x, iceCurve(c, x)]); P.push([b, iceCurve(c, b)]); const off = R ? x => R.slabs.some(s => x > s.x0 && x < s.x1) : () => false;
  const st = (dy, lw, col) => { ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.beginPath(); let on = false; for (const p of P) { if (off(p[0])) { on = false; continue; } on ? ctx.lineTo(p[0], p[1] + dy) : ctx.moveTo(p[0], p[1] + dy); on = true; } ctx.stroke(); }; ctx.lineCap = 'butt'; ctx.lineJoin = 'round'; st(4, 8, 'rgba(120,200,240,0.55)'); st(1.6, 4, '#c8f0ff'); st(0.2, 1.8, '#ffffff');
  ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 1.6; ctx.lineCap = 'round'; for (let x = Math.ceil(a / 46) * 46; x < b - 14; x += 46) { if (off(x) || off(x + 24)) continue; const h = hash(x, 3) >>> 0, l = 8 + h % 16, y = iceCurve(c, x), y2 = iceCurve(c, x + l); ctx.beginPath(); ctx.moveTo(x, y + 5); ctx.lineTo(x + l, y2 + 5); ctx.stroke(); }
}
// Pip's and Bo's own pipes of ice
function iceRails(R) {
  const V = Cam.view(), k0 = ICE_RIDES.findIndex(q => q.name === R.name); for (const r of R.rails) { const c = r.c; if (c.x1 < V.x - 40 || c.x0 > V.x + V.w + 40) continue; const a = Math.max(c.x0, V.x - 30), b = Math.min(c.x1, V.x + V.w + 30), col = PCOL[r.who], P = []; for (let x = a; x < b; x += 14) P.push([x, iceCurve(c, x)]); P.push([b, iceCurve(c, b)]);
    // they stand on pillars of ice in the water below
    const wy = R.waterY((c.x0 + c.x1) / 2); ctx.save(); ctx.beginPath(); ctx.rect(V.x - 40, V.y - 40, V.w + 80, wy + 4 - V.y + 40); ctx.clip(); for (let x = Math.ceil(a / 190) * 190; x < b; x += 190) blitSprite(ICE_INK.pole(k0), x, iceCurve(c, x) + 12); ctx.restore(); for (let x = Math.ceil(a / 190) * 190; x < b; x += 190) blitSprite(ICE_INK.ring(), x, wy + 3);
    const st = (dy, lw, k) => { ctx.strokeStyle = k; ctx.lineWidth = lw; ctx.beginPath(); P.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1] + dy) : ctx.moveTo(p[0], p[1] + dy))); ctx.stroke(); }; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; st(11, 26, 'rgba(20,28,80,0.5)'); st(9, 21, Brush.dark(col, 0.5)); st(8, 16, Brush.mix(col, '#dff2ff', 0.24)); st(12, 7, Brush.a(Brush.dark(col, 0.3), 0.8)); st(4, 5, Brush.mix(col, '#ffffff', 0.62)); st(0.6, 2.4, '#ffffff');
    for (let x = Math.ceil(a / 120) * 120; x < b; x += 120) { const y = iceCurve(c, x), s = (iceCurve(c, x + 4) - y) / 4; ctx.save(); ctx.translate(x, y + 9); ctx.rotate(Math.atan(s)); ctx.fillStyle = Brush.mix(col, '#ffffff', 0.35); rr(-4, -10, 8, 21, 3); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,0.7)'; ctx.fillRect(-2.6, -9, 1.6, 17); ctx.restore(); }
  }
}
function iceRideIn(k) { const V = Cam.view(), R = ICE_RIDES[k]; return !!R && R.x0 - 60 < V.x + V.w && R.x1 + 60 > V.x; }
const iceHides = D => [D.x * T + (D.x > 6 ? 1 : -400), (D.x + D.w) * T - 1]; // (from where to where a cave's picture hides all behind it)
function iceOutsideCaves(fn) { // draw fn only where no cave picture is
  const V = Cam.view(); if (ICE_ROOMS.some(D => { const [a, b] = iceHides(D); return a < V.x - 9 && b > V.x + V.w + 9; })) return; ctx.save(); ctx.beginPath(); ctx.rect(V.x - 9, V.y - 9, V.w + 18, V.h + 18); for (const D of ICE_ROOMS) { const [a, b] = iceHides(D); if (b < V.x || a > V.x + V.w) continue; ctx.rect(a, V.y - 9, b - a, V.h + 18); } ctx.clip('evenodd'); fn(); ctx.restore();
}
function iceWaterDraw(x, y, w, h, col = ['#5f9fa8', '#2c6480', '#143150']) { // still, dark water with a lit line
  const c = Quill.raw(ctx), V = Cam.view(), t = G.clock, a = Math.max(x, V.x - 12), b = Math.min(x + w, V.x + V.w + 12), e = Math.min(y + h, V.y + V.h + 12), P = [], f = X => y + Math.sin(X * 0.06 + t * 2) * 1.4 + Math.sin(X * 0.021 - t * 1.3) * 1.6; if (a >= b || y > e) return; for (let X = Math.floor(a / 10) * 10; X <= b + 10; X += 10) P.push([clamp(X, a, b), f(clamp(X, a, b))]);
  const path = d => { P.forEach((p, i) => (i ? c.lineTo(p[0], p[1] + d) : c.moveTo(p[0], p[1] + d))); }, sp = ICE_INK.water(col), W2 = 480, o = (t * 4) % W2; c.save(); c.beginPath(); path(0); c.lineTo(b, e); c.lineTo(a, e); c.closePath(); c.fillStyle = Quill.tone(col[2]); c.fill(); c.clip(); for (let X = Math.floor((a - o) / W2) * W2 + o; X < b; X += W2) blitSprite(sp, X, y); c.restore();
  c.lineJoin = 'round'; c.strokeStyle = 'rgba(18,34,52,0.85)'; c.lineWidth = 1.8; c.beginPath(); path(0); c.stroke(); c.strokeStyle = 'rgba(240,246,236,0.8)'; c.lineWidth = 1.5; c.beginPath(); path(2.4); c.stroke();
}

/* ---------- moving parts of a cave ---------- */
function iceGateDraw(L, ch) { // a grille of icicles in its colour, pulled up out of the way
  const sw = L.sw[ch], V = Cam.view(), t0 = sw.tiles[0], x = t0.x * T, ys = sw.tiles.map(t => t.y), y0 = Math.min(...ys) * T, y1 = (Math.max(...ys) + 1) * T; if (x < V.x - 40 || x > V.x + V.w) return; const col = ICE_GATE[ch], k = sw.anim * sw.anim * (3 - 2 * sw.anim), lift = (y1 - y0 - 9) * k;
  ctx.save(); ctx.beginPath(); ctx.rect(x - 8, y0 - 6, T + 16, y1 - y0 + 8); ctx.clip(); ctx.translate(0, -lift);
  for (const dx of [5, 15, 25]) { const g = ctx.createLinearGradient(x + dx - 4.5, 0, x + dx + 4.5, 0); g.addColorStop(0, Brush.mix(col, '#2c4a8c', 0.3)); g.addColorStop(0.35, '#ffffff'); g.addColorStop(1, Brush.mix(col, '#5f8fd0', 0.35)); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x + dx - 4.6, y0 - 8); ctx.lineTo(x + dx + 4.6, y0 - 8); ctx.lineTo(x + dx + 3.6, y1 - 13); ctx.lineTo(x + dx, y1 - 1); ctx.lineTo(x + dx - 3.6, y1 - 13); ctx.fill(); }
  for (let y = y0 + 14; y < y1 - 16; y += 28) { ctx.fillStyle = Brush.dark(col, 0.24); rr(x - 1, y, T + 2, 8, 3); ctx.fill(); ctx.fillStyle = col; rr(x - 1, y, T + 2, 5.4, 2.6); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,0.7)'; ctx.fillRect(x + 2, y + 1, T - 6, 1.4); } ctx.restore();
  if (!sw.on) Lumen.lamp(x + 15, (y0 + y1) / 2, 80, col, 0.2);
}
function iceFrames(k) { // the arches the gates of the first terrace hang in
  if (k) return; const D = ICE_ROOMS[0]; for (const [i, ch] of [[11, 'A'], [20, 'B']]) { const x = (D.x + i) * T, y = (D.y + 2) * T, f = (D.y + 6) * T; for (const s of [-1, 1]) { const X = x + 15 + s * 23; ctx.fillStyle = '#7d9ed0'; ctx.fillRect(X - 6, y + 12, 12, f - y - 12); ctx.fillStyle = '#dff0ff'; ctx.fillRect(X - 6, y + 12, 4, f - y - 12); ctx.fillStyle = 'rgba(40,60,120,0.3)'; for (let q = y + 34; q < f; q += 24) ctx.fillRect(X - 6, q, 12, 1.6); } ctx.fillStyle = '#7d9ed0'; rr(x - 18, y + 2, T + 36, 24, 7); ctx.fill(); ctx.fillStyle = '#cfe4fa'; rr(x - 18, y + 2, T + 36, 12, 6); ctx.fill(); ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.moveTo(x - 22, y + 7); ctx.quadraticCurveTo(x - 20, y - 7, x + 2, y - 7); ctx.quadraticCurveTo(x + 15, y - 14, x + 30, y - 7); ctx.quadraticCurveTo(x + 51, y - 8, x + 52, y + 7); ctx.quadraticCurveTo(x + 42, y + 13, x + 34, y + 6); ctx.quadraticCurveTo(x + 15, y + 13, x + 2, y + 6); ctx.quadraticCurveTo(x - 10, y + 14, x - 22, y + 7); ctx.fill(); ctx.fillStyle = ICE_GATE[ch]; circle(x + 15, y + 17, 5.4); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,0.8)'; circle(x + 13.4, y + 15.4, 1.7); ctx.fill(); }
}
function icePlateDraw(L, pl) {
  const col = ICE_GATE[pl.letter.toUpperCase()], x = pl.x * T, y = (pl.y + 1) * T, d = pl.down ? 4 : 0, sw = L.sw[pl.letter.toUpperCase()];
  // a vein of light through the floor to its gate
  if (sw) { const g = sw.tiles.reduce((a, b) => (b.y > a.y ? b : a)), gx = g.x * T + 15, gy = (g.y + 1) * T; const P = Math.abs(gy - y) < 2 ? [[x + 15, y + 4], [x + 15, y + 17], [gx, y + 17], [gx, y + 3]] : [[x + 15, y + 4], [x + 15, y + 17], [gx, y + 17], [gx, gy + 3]]; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; for (const [lw, a] of [[5, pl.down ? 0.5 : 0.2], [2, pl.down ? 1 : 0.6]]) { ctx.strokeStyle = Brush.a(col, a); ctx.lineWidth = lw; ctx.setLineDash(lw < 3 ? [5, 7] : []); ctx.lineDashOffset = pl.down ? -G.clock * 60 : 0; ctx.beginPath(); P.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.stroke(); } ctx.setLineDash([]); }
  ctx.fillStyle = '#5f7fb8'; rr(x + 1, y - 5, T - 2, 8, 3); ctx.fill(); ctx.fillStyle = '#e8f6ff'; rr(x + 1, y - 5, T - 2, 4, 2); ctx.fill(); ctx.fillStyle = Brush.dark(col, 0.3); rr(x + 5, y - 11 + d, T - 10, 9, 4); ctx.fill(); ctx.fillStyle = pl.down ? Brush.lite(col, 0.5) : col; rr(x + 5, y - 11 + d, T - 10, 6, 3); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,0.75)'; rr(x + 8, y - 10 + d, 9, 1.8, 1); ctx.fill(); Lumen.lamp(x + 15, y - 8, pl.down ? 90 : 46, col, pl.down ? 0.7 : 0.3);
}
function icePostDraw(x, y, who, t) { // a block of ice in Pip's or Bo's colour with a face on it: it only stops that one
  const col = PCOL[who], g = ctx.createLinearGradient(x, y, x + T, y + T); g.addColorStop(0, Brush.lite(col, 0.55)); g.addColorStop(0.45, col); g.addColorStop(1, Brush.dark(col, 0.36)); const p = G.players[who], near = p.alive && Math.abs(p.x + 11 - x - 15) < 34 && Math.abs(p.y - y) < 20;
  ctx.fillStyle = Brush.dark(col, 0.55); rr(x + 0.5, y + 2, T - 1, T - 1.5, 6); ctx.fill(); ctx.fillStyle = g; rr(x + 2, y + 2, T - 4, T - 4, 5); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,0.28)'; ctx.beginPath(); ctx.moveTo(x + 4, y + 22); ctx.lineTo(x + 20, y + 5); ctx.lineTo(x + 25, y + 5); ctx.lineTo(x + 5, y + 26); ctx.fill();
  const bl = near ? 0.25 : Math.sin(t * 0.9 + x) > 0.985 ? 0.15 : 1; ctx.fillStyle = '#ffffff'; for (const dx of [10, 20]) { ctx.beginPath(); ctx.ellipse(x + dx, y + 15, 3.6, 4.2 * bl, 0, 0, 6.3); ctx.fill(); } ctx.fillStyle = '#22204a'; for (const dx of [10, 20]) { ctx.beginPath(); ctx.ellipse(x + dx + clamp((p.x - x) / 60, -1, 1) * 1.4, y + 15.4, 1.9, 2.2 * bl, 0, 0, 6.3); ctx.fill(); } ctx.strokeStyle = '#22204a'; ctx.lineWidth = 1.8; ctx.lineCap = 'round'; ctx.beginPath(); if (near) ctx.arc(x + 15, y + 20, 3.4, 0.2, 2.9); else { ctx.moveTo(x + 11.5, y + 23); ctx.lineTo(x + 18.5, y + 23); } ctx.stroke();
  ctx.fillStyle = '#c4daf4'; rr(x - 1, y - 2, T + 2, 7, 3.5); ctx.fill(); ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.moveTo(x - 2, y + 1); ctx.quadraticCurveTo(x, y - 6, x + 9, y - 5); ctx.quadraticCurveTo(x + 17, y - 9, x + 24, y - 5); ctx.quadraticCurveTo(x + 32, y - 4, x + 32, y + 1); ctx.quadraticCurveTo(x + 25, y + 4, x + 20, y + 1); ctx.quadraticCurveTo(x + 13, y + 5, x + 8, y + 1); ctx.quadraticCurveTo(x + 3, y + 4, x - 2, y + 1); ctx.fill();
}
function iceShelfDraw(x, y, l, r) { // clear ice you can hop up through
  const g = ctx.createLinearGradient(0, y, 0, y + 15); g.addColorStop(0, 'rgba(255,255,255,0.95)'); g.addColorStop(0.3, 'rgba(190,240,255,0.85)'); g.addColorStop(1, 'rgba(120,200,240,0.35)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + T, y); ctx.lineTo(x + T, y + 8); ctx.lineTo(x + 25, y + 16); ctx.lineTo(x + 21, y + 9); ctx.lineTo(x + 15, y + 13); ctx.lineTo(x + 11, y + 9); ctx.lineTo(x + 6, y + 18); ctx.lineTo(x, y + 8); ctx.fill(); ctx.fillStyle = '#ffffff'; ctx.fillRect(x, y - 0.8, T, 2.2);
  const up = (G.clock * 0.8 + x * 0.01) % 1; ctx.strokeStyle = 'rgba(255,255,255,' + (0.75 * Math.sin(up * 3.14)).toFixed(2) + ')'; ctx.lineWidth = 2.4; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(x + 10, y + 36 - up * 14); ctx.lineTo(x + 15, y + 30 - up * 14); ctx.lineTo(x + 20, y + 36 - up * 14); ctx.stroke();
}
function iceThinDraw(st, k) {
  const D = ICE_ROOMS[k]; if (!D.thin.length) return; const now = st.mode === 'room' && st.k === k ? st.thin : null; let run = [];
  const flush = () => { if (!run.length) return; const a = run[0][0] * T, y = run[0][1] * T; let x1 = run[run.length - 1][0] + 1; const m = D.map[run[0][1] - D.y + 1]; let c0 = run[0][0] - D.x, c1 = c0; while (m[c0 - 1] === 'w') c0--; while (m[c1 + 1] === 'w') c1++; iceWaterDraw((D.x + c0) * T - 5, y + 8, (c1 - c0 + 1) * T + 10, 86, ['#6fb0ac', '#2c6c80', '#123c54']); run = []; x1 = 0; return a; };
  D.thin.forEach((q, i) => { if (run.length && (q[0] !== run[run.length - 1][0] + 1)) flush(); run.push(q); if (i === D.thin.length - 1) flush(); });
  D.thin.forEach(([tx, ty], i) => {
    const q = now && now[i], x = tx * T, y = ty * T, br = q && q.broken > 0, gr = br ? clamp(1 - q.broken / ISLIDE.freeze, 0, 1) : 1;
    if (br) { if (gr > 0.35) { ctx.globalAlpha = (gr - 0.35) * 0.9; ctx.fillStyle = '#dff8ff'; rr(x + 15 - 15 * gr, y + 3, 30 * gr, 6, 2); ctx.fill(); ctx.globalAlpha = 1; } for (const [dx, a] of [[8, 0.3], [22, -0.4]]) { const s = 1 - gr; if (s > 0.1) { ctx.save(); ctx.translate(x + dx, y + 10 + Math.sin(G.clock * 3 + dx) * 1.5); ctx.rotate(a + Math.sin(G.clock * 2 + dx) * 0.14); ctx.globalAlpha = Math.min(1, s * 2); ctx.fillStyle = '#bfeefa'; rr(-6, -2, 12, 4.4, 1.6); ctx.fill(); ctx.fillStyle = '#ffffff'; ctx.fillRect(-5, -2, 10, 1.4); ctx.restore(); } } return; }
    const g = ctx.createLinearGradient(0, y, 0, y + 11); g.addColorStop(0, '#ffffff'); g.addColorStop(0.3, 'rgba(200,250,250,0.92)'); g.addColorStop(1, 'rgba(150,230,240,0.5)'); ctx.fillStyle = g; ctx.fillRect(x - 0.4, y - 0.4, T + 0.8, 10); ctx.strokeStyle = 'rgba(40,120,160,' + (q && q.on ? 0.95 : 0.5) + ')'; ctx.lineWidth = q && q.on ? 1.7 : 1; ctx.beginPath(); const h = (hash(tx, ty) >>> 0) % 7; ctx.moveTo(x + 3 + h, y + 0.5); ctx.lineTo(x + 9 + h, y + 5); ctx.lineTo(x + 7 + h, y + 9); ctx.moveTo(x + 9 + h, y + 5); ctx.lineTo(x + 17 + h, y + 3); ctx.lineTo(x + 21 + h, y + 8); ctx.stroke(); ctx.fillStyle = 'rgba(255,255,255,0.8)'; ctx.fillRect(x + 2, y + 1, 9, 1.6);
  });
}
function iceCubeDraw(x, y, wet, t) { // clear as glass, with somebody's dinner in it
  const b = wet ? Math.sin(t * 2) * 1.2 : 0; ctx.save(); ctx.translate(x, y + b); const g = ctx.createLinearGradient(0, 0, T, T); g.addColorStop(0, 'rgba(240,253,255,0.96)'); g.addColorStop(0.5, 'rgba(160,220,248,0.9)'); g.addColorStop(1, 'rgba(90,160,215,0.95)'); ctx.fillStyle = '#4f86bc'; rr(0, 0, T, T, 5); ctx.fill(); ctx.fillStyle = g; rr(1.4, 1.2, T - 2.8, T - 3, 4); ctx.fill();
  ctx.fillStyle = '#e88a5a'; ctx.beginPath(); ctx.ellipse(14, 17, 8, 5, -0.2, 0, 6.3); ctx.fill(); ctx.beginPath(); ctx.moveTo(20, 15); ctx.lineTo(26, 10); ctx.lineTo(25, 20); ctx.fill(); ctx.fillStyle = '#ffd0a8'; ctx.beginPath(); ctx.ellipse(13, 19, 6, 2, -0.2, 0, 6.3); ctx.fill(); ctx.fillStyle = '#ffffff'; circle(9.6, 16, 1.9); ctx.fill(); ctx.fillStyle = '#22204a'; circle(9.4, 16, 1); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.6)'; ctx.beginPath(); ctx.moveTo(3, 20); ctx.lineTo(18, 3); ctx.lineTo(23, 3); ctx.lineTo(3, 25); ctx.fill(); ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.8; rr(1.4, 1.2, T - 2.8, T - 3, 4); ctx.stroke(); ctx.restore();
}
function iceWayOut(st, k) { // the thin wall at the end of a cave: it breaks when both of you stand before it
  const D = ICE_ROOMS[k], L = G.level; if (!D.open.length) return; const [x0, y0] = D.open[0], shut = L.grid[y0][x0] === '%', y1 = D.open[D.open.length - 1][1] + 1; if (!shut) return; const x = x0 * T, y = y0 * T - (k ? 3 : 0), h = y1 * T - y, u = st.mode === 'room' && st.k === k ? clamp(st.goT / ISLIDE.exitHold, 0, 1) : 0, sh = u > 0 ? Math.sin(G.clock * 60) * 1.6 : 0;
  ctx.save(); ctx.translate(sh, 0); const g = ctx.createLinearGradient(x, 0, x + T, 0); g.addColorStop(0, 'rgba(235,252,255,0.96)'); g.addColorStop(0.5, 'rgba(160,220,248,0.9)'); g.addColorStop(1, 'rgba(110,180,230,0.92)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x + 2, y + h); ctx.lineTo(x, y + h * 0.5); ctx.lineTo(x + 4, y + (k ? 0 : -14)); ctx.lineTo(x + 17, y + (k ? 0 : -26)); ctx.lineTo(x + T + (k ? 0 : 3), y + (k ? 0 : -6)); ctx.lineTo(x + T + (k ? 0 : 2), y + h); ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,0.95)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x + 2, y + h); ctx.lineTo(x, y + h * 0.5); ctx.lineTo(x + 4, y); ctx.stroke();
  const n = 3 + Math.round(u * 5); ctx.strokeStyle = 'rgba(40,110,170,0.75)'; ctx.lineWidth = 1.5; const R = Brush.rng(7 + k); for (let i = 0; i < n; i++) { let X = x + 15, Y = y + h * 0.55, a = i * 2.4; ctx.beginPath(); ctx.moveTo(X, Y); for (let j = 0; j < 4; j++) { a += R(-0.5, 0.5); X = clamp(X + Math.cos(a) * 12, x + 2, x + T - 2); Y = clamp(Y + Math.sin(a) * 17, y + 2, y + h - 2); ctx.lineTo(X, Y); } ctx.stroke(); }
  ctx.restore();
  // two spots to stand on
  if (st.mode === 'room' && st.k === k) { const fy = D.exit[2] * T, on = G.doorIn || [], p = 0.6 + 0.4 * Math.sin(G.clock * 4); [0, 1].forEach(i => { const X = (D.exit[1] - i) * T + 15; ctx.strokeStyle = 'rgba(255,255,255,' + (0.5 + 0.4 * p).toFixed(2) + ')'; ctx.lineWidth = 2.2; ctx.setLineDash([5, 4]); ctx.lineDashOffset = -G.clock * 10; ctx.beginPath(); ctx.ellipse(X, fy - 2, 12, 4, 0, 0, 6.3); ctx.stroke(); ctx.setLineDash([]); }); const X = D.exit[1] * T, Y = fy - 52 - 4 * p; ctx.globalAlpha = on[0] && on[1] ? 0 : 0.9; ctx.fillStyle = '#ffffff'; ctx.strokeStyle = 'rgba(30,50,110,0.6)'; ctx.lineWidth = 3; ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(X - 9, Y - 6); ctx.lineTo(X + 4, Y - 6); ctx.lineTo(X + 4, Y - 13); ctx.lineTo(X + 18, Y); ctx.lineTo(X + 4, Y + 13); ctx.lineTo(X + 4, Y + 6); ctx.lineTo(X - 9, Y + 6); ctx.closePath(); ctx.stroke(); ctx.fill(); ctx.globalAlpha = 1; }
}
function iceWayIn(st, k) { // snow that slid down behind you
  const D = ICE_ROOMS[k]; if (!k || st.k < k || (st.k === k && st.mode !== 'room' && st.mode !== 'ride')) return; const [x0, y0] = D.shut[0], y1 = D.shut[D.shut.length - 1][1] + 1, u = st.k > k ? 1 : clamp((G.clock - (st.shutT || 0)) * 3.2, 0, 1), x = x0 * T, y = y0 * T, h = (y1 - y0) * T, dy = (1 - u * u) * -h;
  ctx.save(); ctx.beginPath(); ctx.rect(x - 130, y - 2, 230, h + 10); ctx.clip(); blitSprite(ICE_INK.plug(k, h), x, y + h + dy); ctx.restore(); blitSprite(ICE_INK.lip(k), x, y);
}
function iceJambs(k) { // the pillars at both ends of ride k, where it leaves one cave and comes into the next
  const one = (q, L, out) => { const D = ICE_ROOMS[q], x = (D.x + (out ? D.w : 0)) * T, y = (L[L.length - 1][1] + 1) * T; if (Cam.see(x, y - 60, 160)) blitSprite(ICE_INK.jamb(q, y - L[0][1] * T, out), x, y); };
  if (k) one(k, ICE_ROOMS[k].open, true); if (ICE_ROOMS[k + 1]) one(k + 1, ICE_ROOMS[k + 1].shut, false);
}
function iceCaveDraw(st, k) {
  const D = ICE_ROOMS[k], V = Cam.view(), L = G.level, t = G.clock; if (D.x * T > V.x + V.w + 60 || (D.x + D.w) * T < V.x - 60) return; iceThinDraw(st, k); ICE_INK.cave(k).draw();
  iceFrames(k); iceWayIn(st, k);
  for (let j = 0; j < D.h; j++) for (let i = 0; i < D.w; i++) { const ch = D.map[j][i], x = (D.x + i) * T, y = (D.y + j) * T; if (ch === '=') iceShelfDraw(x, y); else if (ch === 'o' || ch === 'u') { if ('%n=~'.indexOf(D.map[j + 1][i]) < 0) { let r = j; while (r > 0 && D.map[r - 1][i] !== '%') r--; blitSprite(ICE_INK.hang(k, (j - r) * T), x + 15, y); } icePostDraw(x, y, ch === 'u' ? 1 : 0, t); } }
  for (const pl of L.plates) if (pl.x >= D.x && pl.x < D.x + D.w && pl.y >= D.y && pl.y < D.y + D.h) icePlateDraw(L, pl); for (const ch in L.sw) { const a = L.sw[ch].tiles[0]; if (a && a.x >= D.x && a.x < D.x + D.w && a.y >= D.y && a.y < D.y + D.h) iceGateDraw(L, ch); }
  iceWayOut(st, k); if (D.cube) { const c = st.mode === 'room' && st.k === k ? st.cube : null; if (c) iceCubeDraw(c.x, c.y, c.wet, t); else if (st.k < k) iceCubeDraw(D.cube[0] * T, D.cube[1] * T, false, t); else if (st.cubeAt) iceCubeDraw(st.cubeAt[0], st.cubeAt[1], false, t); }
}
