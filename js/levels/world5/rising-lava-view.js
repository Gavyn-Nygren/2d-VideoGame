/* Pip & Bo - Level 5-4 Rising Lava: the temple itself. What stands still is two lands (js/levels/world5/ink-land.js) painted
   with the pen by rising-lava-ink.js: `front` (rock, ledges, pillars, walkways) and `back` (the wall close behind the climb
   and what holds the steps). Here is what they are made of: outlines from the map, and what is on the walls of each part.
   Everything that moves is in rising-lava-cast.js. */
'use strict';

const LAVA_LOOK = [{ scene: 'lava1' }, { scene: 'lava2' }, { scene: 'lava3' }, { scene: 'lava4' }, { scene: 'lava5' }];
const LAVA_VIEW = {
  // which part a row belongs to (the rock between two parts: half each)
  partAt(r) { const st = G.mst; for (let i = st.secs.length - 1; i > 0; i--) if (r <= st.secs[i].floorR + (st.secs[i - 1].part.join === 'lift' ? 4 : -1)) return i; return 0; },
  // rock that is painted here ('#' in the map; the walls of the crater end in a jagged rim, above it only the air holds you)
  rockAt(r, c) {
    const st = G.mst, g = st.rockMap; if (r >= st.N) return true; c = clamp(c, 0, LAVA.cols - 1); if (r < 0 || !g[r * LAVA.cols + c]) return false;
    const S = st.secs[st.secs.length - 1]; if (r > S.floorR) return true;
    const o = LAVA.off, side = c <= o ? o - c : c >= o + 31 ? c - o - 31 : -1; return side < 0 || r >= S.topR + 2 + ((hash(c, 77) >>> 0) % 3) - side * 0.6 || (side === 0 && r >= S.topR + 1);
  },
  // read the map once, as it is when the level opens
  prepare(st) {
    const n = LAVA.cols, g = st.rockMap = new Uint8Array(st.N * n), plank = new Uint8Array(st.N * n), run = (r, on) => { const o = []; let a = -1; for (let c = 0; c <= n; c++) { const q = c < n && on(r, c); if (q && a < 0) a = c; if (!q && a >= 0) { o.push([a, c]); a = -1; } } return o; };
    for (let r = 0; r < st.N; r++) for (let c = 0; c < n; c++) { if (st.tall[r][c] === '#') g[r * n + c] = 1; if (st.tall[r][c] === '=') plank[r * n + c] = 1; } for (const D of st.seals) for (let k = 0; k < D.w; k++) g[D.r * n + D.c + k] = 0;
    // blocks that touch no wall: they stand on something of their own
    st.rafts = []; for (let r = 1; r < st.N - 1; r++) for (const [a, b] of run(r, (y, c) => g[y * n + c])) if (a > 5 && b < 34) { let thin = true; for (let c = a; c < b; c++) if (g[(r - 1) * n + c] || g[(r + 1) * n + c]) thin = false; if (thin) { st.rafts.push({ r, c0: a, c1: b }); for (let c = a; c < b; c++) g[r * n + c] = 0; } }
    st.decks = []; for (let r = 0; r < st.N; r++) for (const [a, b] of run(r, (y, c) => plank[y * n + c])) st.decks.push({ r, c0: a, c1: b });
    st.floors = []; for (let r = 1; r < st.N; r++) for (const [a, b] of run(r, (y, c) => this.rockAt(y, c) && !this.rockAt(y - 1, c))) st.floors.push({ r, c0: a, c1: b, l: a > 0 && !this.rockAt(r, a - 1), rt: b < n && !this.rockAt(r, b) });
    st.under = []; for (let r = 1; r < st.N - 1; r++) for (const [a, b] of run(r, (y, c) => this.rockAt(y, c) && !this.rockAt(y + 1, c))) st.under.push({ r, c0: a, c1: b });
    // the steps, side by side ones as one piece: { c0, c1, r, own, sec }
    st.sets = []; for (const gr of Object.values(st.groups)) { const by = {}; for (const q of gr.cells) (by[q.r] = by[q.r] || []).push(q.c); for (const r in by) { const L = by[r].sort((a, b) => a - b); let a = L[0]; L.forEach((c, i) => { if (L[i + 1] !== c + 1) { st.sets.push({ c0: a, c1: c + 1, r: +r, own: gr.holder, sec: gr.sec }); a = L[i + 1]; } }); } } for (const q of st.pads) st.sets.push({ c0: q.c0, c1: q.c1 + 1, r: q.r, own: q.owner, sec: this.partAt(q.r), pad: true });
    // what holds the steps and blocks that stand on their own: [x, top, foot, what lies on it]
    const solid = (r, c) => g[r * n + c] || plank[r * n + c] || st.seals.some(D => D.r === r && c >= D.c && c < D.c + D.w) || st.rafts.some(q => q.r === r && c >= q.c0 && c < q.c1); st.posts = [];
    const post = (q, x, kind) => { let r = q.r + 1; const c = clamp(Math.floor(x / T), 0, n - 1); while (r < st.N && !solid(r, c)) r++; st.posts.push({ x, y0: q.r * T + 30, y1: r * T, kind, q }); };
    for (const q of [...st.sets, ...st.rafts]) { const i = this.partAt(q.r); if (i !== 2 && i !== 4) continue; const w = q.c1 - q.c0, kind = i === 2 ? 'pipe' : 'pole'; if (w > 4) for (const x of [q.c0 + 1, q.c1 - 1]) post(q, x * T, kind); else post(q, (q.c0 + q.c1) / 2 * T, kind); }
    for (const D of st.decks) if (this.partAt(D.r) === 4 && D.r < st.secs[4].floorR) for (const x of [320, 600, 880]) if (x > D.c0 * T && x < D.c1 * T && !st.seals.some(S => S.r === D.r && x > S.x0 && x < S.x1)) post({ r: D.r, deck: true }, x, 'pole');
    for (const D of st.seals) if (D.ride) for (const x of [D.x0 - 14, D.x1 + 14]) post({ r: D.r, deck: true, big: true }, x, 'pole');
    st.lands = null;
  },
  lands(st) { if (!st.rockMap) this.prepare(st); return st.lands || (st.lands = { front: LAVA_FRONT.make(st), back: LAVA_BACK.make(st) }); },
  glyph(c, x, y, k, r, cut, fill) { LAVA_INK.glyph(Quill.raw(c), x, y, k, r, { ink: cut, lite: '#ffeec8' }, fill, 1); },
};

// torches (x, height over the floor, size) burn in rising-lava-cast.js; each is mirrored at the other side
const LAVA_TORCH = {
  stairs: [[348, 3.6, 1], [402, 17.4, 1], [184, 27, 0.9]],
  masks: [[374, 5.8, 1], [380, 19.5, 1], [434, 30.6, 1]],
  machine: [[218, 6, 1], [218, 18, 1], [218, 38.4, 1]],
  run: [], crater: [],
};

/* ---------- in front: what one stands on ---------- */
const LAVA_FRONT = {
  // the outline: laid stone is nearly straight, grown rock leans in and out; the tops stay flat
  points(seg) {
    const out = [], n = seg.length, h = InkLand.h, N = Quill.n1; seg.forEach((s, q) => {
      const ax = s.a[0] * T, ay = s.a[1] * T, bx = s.b[0] * T, by = s.b[1] * T, L = Math.hypot(bx - ax, by - ay), dx = (bx - ax) / L, dy = (by - ay) / L, I = ICE_IN[s.k], m = Math.max(1, Math.round(L / 10));
      for (let i = 0; i <= m; i++) { const d = L * i / m, x = ax + dx * d, y = ay + dy * d, r = Math.floor((y + (s.k === 2 ? -2 : 2)) / T), wild = LAVA_PAL[LAVA_VIEW.partAt(r)].wild, e = Math.min(1, Math.min(d, L - d) / 24); let w = 0; if (s.k !== 0 && s.k < 4) w = wild ? -e * (s.k === 2 ? 6 + 9 * N(4, x * 0.045) + 6 * N(5, x * 0.13) : 3 + 7 * N(6 + s.k, y * 0.028) + 4 * N(8, y * 0.09)) : e * 1.4 * (h(Math.floor(y / T), s.k + Math.round(x)) - 0.6); if (i === 0 && !wild) { out.push([x + dx * 2.5, y + dy * 2.5, s.k]); continue; } if (i === m && !wild) { out.push([x - dx * 2.5, y - dy * 2.5, s.k]); continue; } out.push([x + I[0] * w, y + I[1] * w, s.k]); }
    }); return out;
  },
  make(st) {
    const loops = iceOutline((c, r) => LAVA_VIEW.rockAt(r, c), -3, -2, LAVA.cols + 3, st.N + 12).map(s => this.points(s)), bandY = i => (i ? (st.secs[i].floorR + (st.secs[i - 1].part.join === 'lift' ? 5 : 0)) * T : (st.N + 14) * T);
    const bands = st.secs.map((S, i) => ({ i, y0: i < st.secs.length - 1 ? bandY(i + 1) : -900, y1: bandY(i) }));
    return InkLand.make({ id: 'lava-front', x0: -40, x1: Cam.mapW() + 40, shape: InkLand.loops(loops), reach: 60, flat: (x, y) => LAVA_PAL[LAVA_VIEW.partAt(Math.floor(y / T))].col, busy: (X, Y, S) => st.decks.some(D => D.r * T > Y - 60 && D.r * T < Y + S + 20) || st.rafts.some(D => D.r * T > Y - 60 && D.r * T < Y + S + 20), paint: (c, P) => this.paint(c, P, st, bands) });
  },
  // the stuff of each part, in the piece P. pal(i): its colours
  stuff(c, P, bands, pal, seed) {
    const y0 = P.Y, y1 = P.Y + P.W, x0 = P.X, x1 = P.X + P.W; for (const b of bands) { if (b.y0 > y1 + 30 || b.y1 < y0 - 30) continue; const p = pal(b.i); if (!p.wild) { LAVA_INK.masonry(c, x0, Math.max(y0, b.y0), x1, Math.min(y1, b.y1), p, { seed: seed + b.i }); continue; }
      const edge = x => b.y1 + 15 * Quill.n1(seed + b.i, x * 0.03) + 7 * Quill.n1(seed + 5, x * 0.11), a = Math.max(y0, b.y0 - 24), z = Math.min(y1, b.y1 + 24); if (z <= a) continue; const Q = Quill.path(g => { g.moveTo(x0 - 5, a - 5); g.lineTo(x1 + 5, a - 5); if (b.y1 + 24 > y1) { g.lineTo(x1 + 5, z + 5); g.lineTo(x0 - 5, z + 5); } else for (let x = x1 + 6; x > x0 - 8; x -= 8) g.lineTo(x, edge(x)); g.closePath(); }), op = c.globalCompositeOperation; c.globalCompositeOperation = 'source-over'; const e = Quill.cut(c, Q); LAVA_INK.wild(e, x0, a - 5, x1, z + 5, p, seed + b.i * 3, p === LAVA_PAL[3] || p === LAVA_PAL[3].wall ? 1 : 0.35); c.globalCompositeOperation = op; Quill.glue(e);
      if (b.y1 + 24 <= y1 + 48) { const q = []; for (let x = Math.floor(x0 / 8) * 8 - 8; x < x1 + 9; x += 8) q.push(x, edge(x)); Quill.line(c, q.map((v, i) => (i & 1 ? v + 5 : v)), 9, Brush.a(p.deep, 0.5), { a: 0, b: 0, seed: 3 }); Quill.line(c, q, 2.2, p.ink, { a: 0, b: 0, wob: 0.6, seed: 4 }); } }
  },
  paint(c, P, st, bands) {
    const at = y => LAVA_PAL[LAVA_VIEW.partAt(Math.floor(y / T))], p = at(P.Y + P.W / 2), near = (y, m = 60) => y > P.Y - m && y < P.Y + P.W + m, I = LAVA_INK;
    if (P.runs.length || InkLand.solid(P.shape, P.X + P.W / 2, P.Y + P.W / 2)) { InkLand.body(c, P, p.col); this.stuff(c, P, bands, i => LAVA_PAL[i], 1); InkLand.dark(c, P, [p.deep, p.deep], 0.84, 0.92); InkLand.rim(c, P, p.lite, p.deep, 0.8); InkLand.hatch(c, P, p.ink, 0.5, 12); InkLand.over(c); }
    // brackets under what juts out, or teeth of rock
    for (const u of st.under) { const y = (u.r + 1) * T, q = at(y - 5); if (!near(y)) continue; if (!q.wild) for (let X = u.c0 * T + 9; X < u.c1 * T - 8; X += 30) { const S = Quill.path(g => { g.moveTo(X, y - 2); g.lineTo(X + 13, y - 2); g.lineTo(X + 12, y + 6); g.lineTo(X + 6.5, y + 10); g.lineTo(X + 1, y + 6); g.closePath(); }); Quill.form(c, S, qMix(q.col2, q.deep, 0.2), { size: [5, 12], seed: X % 61, shade: 0.4, ink: q.ink }); } }
    InkLand.contour(c, P, p.ink, 2.3);
    for (const f of st.floors) { const y = f.r * T, q = at(y + 4), x0 = f.c0 * T - (f.c0 ? 0 : 60), x1 = f.c1 * T + (f.c1 < LAVA.cols ? 0 : 60); if (!near(y)) continue; if (!q.wild) I.cornice(c, x0, x1, y, q, f.l, f.rt); else this.ledge(c, x0, x1, y, q); }
    for (const D of st.rafts) if (near(D.r * T)) this.raft(c, D, at(D.r * T));
    for (const D of st.decks) if (near(D.r * T)) this.deck(c, D.c0 * T, D.c1 * T, D.r * T, at(D.r * T), D.r);
    if (P.Y + P.W > (st.secs[0].topR - 2) * T) this.green(c, P, st);
  },
  // the trodden top of grown rock: a pale crust, gravel, a stone here and there
  ledge(c, x0, x1, y, p) {
    const V = Quill.sight(c), a = Math.max(x0, V[0] - 8), b = Math.min(x1, V[2] + 8), n = Quill.n1; if (b <= a) return; const low = x => y + 6 + 2.6 * n(5, x * 0.06) + 1.6 * n(6, x * 0.2), band = (u, v) => { c.beginPath(); for (let x = a; x < b; x += 5) c.lineTo(x, u(x)); c.lineTo(b, u(b)); c.lineTo(b, v(b)); for (let x = b; x > a; x -= 5) c.lineTo(x, v(x)); c.closePath(); c.fill(); };
    c.fillStyle = Brush.a(p.deep, 0.45); band(low, x => low(x) + 5); c.fillStyle = qMix(p.stone, p.lite, 0.2); band(() => y - 1.4, low); c.fillStyle = qMix(p.stone, p.lite, 0.62); band(() => y - 1.4, x => y + 1.8 + 0.8 * n(8, x * 0.1)); const E = [], F = [], G = []; for (let i = Math.floor(a / 40) - 1; i * 40 < b + 40; i++) { const e = [], u = InkLand.h(i, Math.round(y) + 3); for (let x = i * 40; x <= i * 40 + 41; x += 5) if (x >= x0 && x <= x1) e.push(x, low(x)); if (e.length > 3) E.push(e); const X = i * 40 + 30 * u; if (X > x0 + 5 && X < x1 - 9) { F.push([X, y + 1, X + 3 * u, low(X) + 7]); for (let k = 0; k < 3; k++) G.push([X + k * 6 * u, y - 0.6, 1 + 1.4 * InkLand.h(i, k + 9)]); } }
    Quill.lines(c, E, 1.2, Brush.a(p.ink, 0.8), { wob: 0.3, seed: 5, a: 0, b: 0 }); Quill.lines(c, F, 1, Brush.a(p.ink, 0.6), { wob: 0.4, seed: 6 }); const top = []; for (let i = Math.floor(a / 80); i * 80 < b; i++) top.push([Math.max(x0, i * 80 - 1), y - 1.5, Math.min(x1, i * 80 + 81), y - 1.5]); Quill.lines(c, top.filter(q => q[2] > q[0] + 1), 1.6, p.ink, { wob: 0.35, seed: 8, a: 0, b: 0 }); for (const [x, Y, r] of G) { c.fillStyle = p.stone; c.beginPath(); c.arc(x, Y, r, 0, 6.3); c.fill(); c.strokeStyle = p.ink; c.lineWidth = 0.8; c.stroke(); }
    for (let i = Math.floor(a / 170) - 1; i * 170 < b + 40; i++) { const u = InkLand.h(i, Math.round(y) + 21), X = i * 170 + 150 * u; if (u < 0.55 && X > x0 + 20 && X < x1 - 20) QB.rock(c, X, y + 1, 9 + 12 * u, { mid: qMix(p.col, p.stone, 0.4) }, Math.round(X) % 89); }
  },
  // a block that stands on a pipe or on poles: iron-bound stone in the works, squared timbers in the crater
  raft(c, D, p) {
    const x0 = D.c0 * T, x1 = D.c1 * T, y = D.r * T; if (p === LAVA_PAL[2]) { LAVA_INK.stones(c, [[x0, y, (x0 + x1) / 2 - 8, y + 30, 1, D.r], [(x0 + x1) / 2 - 8, y, x1, y + 30, 2, D.r]], p, { glyphs: 1, seed: 4 }); for (const x of [x0 + 5, (x0 + x1) / 2 - 8, x1 - 5]) { const S = Quill.path(g => g.rect(x - 5, y + 7, 10, 24)); Quill.form(c, S, '#57494c', { size: [5, 14], shade: 0.4, seed: 3 }); for (const e of [12, 25]) { c.fillStyle = '#d8b777'; c.beginPath(); c.arc(x, y + e, 1.7, 0, 6.3); c.fill(); } } LAVA_INK.cornice(c, x0, x1, y, p, true, true); return; }
    for (let k = 0; k < 2; k++) LAVA_INK.timber(c, x0 + 2 + k * 3, y + 15 + k * 10, x1 - 2 - k * 3, y + 15 + k * 10, 11, k ? '#5f4636' : '#77583f', D.r + k); LAVA_INK.timber(c, x0 - 4, y + 4.4, x1 + 4, y + 4.4, 10, '#a27d56', D.r + 5); for (const x of [x0 + 14, x1 - 14]) LAVA_INK.rope(c, x, y + 14, 30, 4, 0, D.r);
  },
  // a walkway: planks across a carved beam (timber in the crater)
  deck(c, x0, x1, y, p, seed) {
    const V = Quill.sight(c), I = LAVA_INK, h = InkLand.h, a = Math.max(x0, V[0] - 60), b = Math.min(x1, V[2] + 60); if (b <= a) return;
    if (p.wild) I.timber(c, x0 - 3, y + 16, x1 + 3, y + 16, 13, '#6f523d', seed); else { const S = [], m = Math.max(1, Math.round((x1 - x0) / 104)); for (let i = 0; i < m; i++) S.push([x0 + (x1 - x0) * i / m, y + 8, x0 + (x1 - x0) * (i + 1) / m, y + 25, i * 3 + seed, seed]); I.stones(c, S, Object.assign({}, p, { col: qMix(p.col, p.stone, 0.3) }), { glyphs: 0, seed: 6 }); const Z = []; for (let i = Math.ceil((a + 8) / 26); i * 26 < b - 16; i++) if (i * 26 > x0 + 6) Z.push([i * 26, y + 21, i * 26 + 5, y + 14.5, i * 26 + 10, y + 21, i * 26 + 15, y + 14.5]); Quill.carve(c, Z, 1.2, p.ink, { smooth: false, lite: Brush.a(p.lite, 0.45) }); }
    c.fillStyle = Brush.a(p.deep, 0.45); c.fillRect(Math.max(x0, a), y + 9, Math.min(x1, b) - Math.max(x0, a), 4);
    // planks, seen from the side: each its own colour, nailed, their ends a little up or down
    const K = [], GR = [], HI = [], N = []; for (let i = Math.floor((a - x0) / 44) - 1; i * 44 < b - x0; i++) { const X = Math.max(x0, x0 + i * 44 + 16 * h(i, seed)), E = Math.min(x1, x0 + (i + 1) * 44 + 16 * h(i + 1, seed)); if (E - X < 3 || i < 0) continue; const u = h(i, seed + 3), v = h(i, seed + 4), col = qMix('#8c6446', u < 0.5 ? '#6a4835' : '#b08a62', 0.6 * v), t = 9 + u, Y = y - 0.6 + 0.8 * v; c.fillStyle = col; c.fillRect(X + 0.5, Y, E - X - 1, t); c.fillStyle = Brush.a('#fff0cc', 0.36); c.fillRect(X + 1, Y, E - X - 2, 2); c.fillStyle = Brush.a('#24141a', 0.34); c.fillRect(X + 1, Y + t - 3, E - X - 2, 3);
      K.push([X + 0.4, Y, X + 0.4, Y + t], [X, Y + t, E, Y + t]); HI.push([X, Y, E, Y]); for (let k = 0; k < 3; k++) { const s = X + 3 + (E - X - 16) * h(i * 3 + k, seed + 5); GR.push([s, Y + 3 + k * 1.8, s + 12 * h(i, k) + 5, Y + 3.2 + k * 1.8]); } N.push([X + 4, Y + 4], [E - 4, Y + 4]); }
    Quill.lines(c, GR, 0.7, 'rgba(40,22,18,0.6)', { wob: 0.15, seed: 3 }); Quill.lines(c, K, 1.4, '#2b1a18', { wob: 0.2, seed: 5, a: 0, b: 0 }); Quill.lines(c, HI, 1.3, '#2b1a18', { wob: 0.25, seed: 7, a: 0, b: 0 }); c.fillStyle = '#2a1a1a'; c.beginPath(); for (const [x, Y] of N) { c.moveTo(x + 1.1, Y); c.arc(x, Y, 1.1, 0, 6.3); } c.fill();
    for (let i = Math.floor(a / 180); i * 180 < b; i++) { const X = i * 180 + 96; if (X > x0 + 30 && X < x1 - 30) I.rope(c, X, y + 11, 24, 3, 0, i + seed); }
  },
  // where it is still damp: grass on the ledges, ferns in the corners, creepers over the edges
  green(c, P, st) {
    const S = st.secs[0], cols = ['#4a5a34', '#6f8344', '#9aa35a'], h = InkLand.h, w = Quill.wrap(c); w.pen = 0.8; for (const f of st.floors) { if (LAVA_VIEW.partAt(f.r) || f.r < S.topR + 2) continue; const y = f.r * T; if (y < P.Y - 60 || y > P.Y + P.W + 60) continue; const x0 = Math.max(f.c0 * T, 150), x1 = Math.min(f.c1 * T, 1050); for (let i = Math.floor(x0 / 60); i * 60 < x1; i++) { const u = h(i, f.r + 5); if (u < 0.36) continue; const a = i * 60 + 24 * h(i, f.r + 6), b = Math.min(x1 - 3, a + 26 + 40 * u); if (a < x0 + 2 || b < a + 10 || b < P.X - 20 || a > P.X + P.W + 20) continue; QB.grass(c, a, b, () => y + 1.5, 7 + 7 * u, cols, i + f.r); }
      for (const [on, x, s] of [[f.l, x0, -1], [f.rt, x1, 1]]) if (on && f.r < S.floorR) for (let k = 0; k < 3; k++) this.vine(c, x - s * (4 + 16 * k), y + 2, 34 + 46 * h(k, f.r + x), x + k + f.r); }
    const y = S.floorR * T; if (y < P.Y + P.W + 80) for (const [x, s, k] of [[168, 60, 1], [206, 40, 2], [1030, 62, 3], [990, 42, 4], [566, 44, 5], [650, 46, 6], [520, 26, 7], [700, 30, 8]]) if (x > P.X - 70 && x < P.X + P.W + 70) QB.fern(c, x, y + 3, s, { leaf: k & 1 ? '#5d7d4a' : '#6f8a4c', dark: '#2f4a38' }, k);
  },
  vine(c, x, y, l, seed) {
    const n = Quill.n1, q = [], B = [], s = Math.round(seed) % 97; for (let d = 0; d <= l; d += 7) { const X = x + 5 * n(s, d * 0.04) * d / 20; q.push(X, y + d); if (d) for (const e of [-1, 1]) if (InkLand.h(s, d + e) < 0.72) B.push([X, y + d, e, 5 + 4 * InkLand.h(s + 1, d + e)]); } Quill.line(c, q, 1.7, '#3a4428', { wob: 0.3, seed: s, a: 0, b: 0.6 });
    for (const [X, Y, e, r] of B) { const a = 1.57 - e * 0.9, L = Quill.path(g => { const ex = X + Math.cos(a) * r, ey = Y + Math.sin(a) * r, nx = -Math.sin(a) * r * 0.36, ny = Math.cos(a) * r * 0.36; g.moveTo(X, Y); g.quadraticCurveTo((X + ex) / 2 + nx, (Y + ey) / 2 + ny, ex, ey); g.quadraticCurveTo((X + ex) / 2 - nx, (Y + ey) / 2 - ny, X, Y); g.closePath(); }); Quill.fill(c, L, e > 0 ? '#7d9150' : '#566e3e'); Quill.ink(c, L, 0.8, '#26301e', { wob: 0.1 }); }
  },
};

/* ---------- behind: the walls, what is carved and hung on them, and what holds the steps ---------- */
// windows and niches: [part, from column, to column, top, sill] (columns of the map without its walls; heights over the floor), and at the other side
const LAVA_ARCH = [[0, 8.1, 14.6, 11.5, 6.3, 1], [0, 1.4, 6.6, 20.9, 15.5, 1], [0, 12.4, 19.6, 28.1, 20.7, 0], [1, 3.7, 8.4, 33, 27.2, 1]];
const LAVA_BACK = {
  X: c => (LAVA.off + c) * T,
  make(st) {
    const X = this.X, Y = (i, h) => (st.secs[i].floorR - h) * T, L = [], N = Quill.n1, rect = (x0, y0, x1, y1) => L.push([[x0, y0], [x1, y0], [x1, y1], [x0, y1]]), hole = P => L.push(P.slice().reverse()), last = st.secs.length - 1, y01 = (st.secs[1].floorR + 5) * T, y12 = (st.secs[2].floorR + 5) * T, y23 = (st.secs[3].floorR + 5) * T;
    // (long edges get points on the way, so that the pieces find them)
    const arches = LAVA_ARCH.flatMap(([i, a, b, t, s, both]) => [[X(a), X(b), Y(i, t), Y(i, s), i], ...(both ? [[X(32 - b), X(32 - a), Y(i, t), Y(i, s), i]] : [])]);
    rect(130, y12, 1070, (st.N + 2) * T); for (const A of arches) hole(LAVA_INK.arch(A)); void y01;
    // the works: walls at both sides, stone beams under the walkways
    const f2 = Y(2, 0), wall = s => { const P = [], x = s ? 870 : 330; for (let y = y23; y <= f2; y += 30) P.push([x + (s ? 1 : -1) * 0, y]); if (s) P.reverse(); return s ? [...P, [1070, y23], [1070, f2]] : [[130, f2], [130, y23], ...P]; }; L.push(wall(0), wall(1)); rect(130, f2 - 30, 1070, y12 + 1); const beams = [14, 33, 48].map(h => Y(2, h) + 22); for (const y of beams) rect(329, y, 871, y + 32);
    // the chimney: grown rock with holes in it, up to the floor of the crater
    const y3 = st.secs[4].floorR * T + 14; { const P = [[130, y23 + 1], [130, y3]]; for (let x = 150; x <= 1050; x += 20) P.push([x, y3]); P.push([1070, y3], [1070, y23 + 1]); L.push(P); }
    const holes = [[5, 11.6, 3.7, 3], [26.9, 19.4, 3.1, 3.9], [14.6, 18.6, 3.2, 1.9], [15.6, 4.1, 3.1, 2.5], [4.2, 23.6, 2.6, 1.5], [29.2, 7.6, 1.7, 1.9]].map(([a, h, rx, ry], k) => { const P = []; for (let i = 0; i < 44; i++) { const q = i / 44 * 6.2832, w = 1 + 0.16 * N(k + 3, i * 0.45 % 19.8) + 0.07 * N(k + 9, i * 1.4); P.push([X(a) + Math.cos(q) * rx * T * w, Y(3, h) + Math.sin(q) * ry * T * w]); } return P; }); for (const P of holes) hole(P);
    // the crater: its walls lean outwards as they rise and end in a rim
    const edge = (y, s) => { const u = clamp((Y(4, 0) - y) / (34 * T), 0, 1.2); return 318 - u * 150 + N(11 + s, y * 0.011) * 30 + N(13 + s, y * 0.05) * 9; }, yr = Y(4, 32.6); for (const s of [0, 1]) { const m = x => (s ? 1200 - x : x), P = [[m(130), y3 + 1]]; for (let x = 130; x < edge(yr, s); x += 14) P.push([m(x), yr - 20 + N(21 + s, x * 0.06) * 22]); for (let y = yr; y < y3; y += 14) P.push([m(edge(y, s)), y]); P.push([m(edge(y3, s)), y3 + 1]); L.push(s ? P.reverse() : P); }
    const bandY = i => (i ? (st.secs[i].floorR + (st.secs[i - 1].part.join === 'lift' ? 5 : 0)) * T : (st.N + 14) * T), bands = st.secs.map((S, i) => ({ i, y0: i < last ? bandY(i + 1) : -900, y1: bandY(i) })), B = { st, X, Y, arches, holes, beams, bands };
    return InkLand.make({ id: 'lava-back', x0: -40, x1: Cam.mapW() + 40, shape: InkLand.loops(L), reach: 40, flat: (x, y) => LAVA_PAL[LAVA_VIEW.partAt(Math.floor(y / T))].wall.col, busy: (X0, Y0, S) => st.posts.some(q => q.y1 > Y0 && q.y0 - 20 < Y0 + S && q.x > X0 - 60 && q.x < X0 + S + 60) || Y0 < Y(4, 33) && Y0 + S > Y(4, 45), paint: (c, P) => this.paint(c, P, B) });
  },
  paint(c, P, B) {
    const { st, X, Y } = B, I = LAVA_INK, y0 = P.Y, y1 = P.Y + P.W, at = y => LAVA_PAL[LAVA_VIEW.partAt(Math.floor(y / T))].wall, p = at(y0 + P.W / 2), near = (a, b = a, m = 70) => b > y0 - m && a < y1 + m;
    if (P.runs.length || InkLand.solid(P.shape, P.X + P.W / 2, y0 + P.W / 2)) {
      InkLand.body(c, P, p.col); LAVA_FRONT.stuff(c, P, B.bands, i => LAVA_PAL[i].wall, 40);
      // dark where the rock in front meets it, under walkways and ledges; the glow of the fire low down
      for (const [x, w, d] of [[150, 120, 'l'], [930, 120, 'r']]) I.gloom(c, x, y0, w, P.W, d, p.deep, 0.62); for (const D of st.decks) { const y = D.r * T; if (near(y, y + 80)) I.gloom(c, D.c0 * T, y + 20, (D.c1 - D.c0) * T, 74, 't', p.deep, 0.72); } for (const u of st.under) { const y = (u.r + 1) * T; if (near(y, y + 80)) I.gloom(c, u.c0 * T, y, (u.c1 - u.c0) * T, 64, 't', p.deep, 0.66); } for (const S of st.secs) { const y = S.floorR * T; if (near(y - 200, y)) I.gloom(c, 150, y - 200, 900, 200, 'b', '#b0522c', 0.2); }
      InkLand.rim(c, P, p.lite, p.deep, 0.55); InkLand.hatch(c, P, p.ink, 0.45, 12); InkLand.over(c); InkLand.contour(c, P, p.ink, 1.9, s => s.x0 > 140 && s.x0 < 1060);
    }
    for (const A of B.arches) if (near(A[2], A[3])) I.frame(c, A, LAVA_PAL[A[4]].wall, A[0] % 17 + A[4]);
    const L = this['part' + 0]; void L; for (let i = 0; i < 5; i++) { const S = st.secs[i], a = (i < 4 ? st.secs[i + 1].floorR : -20) * T, b = S.floorR * T; if (near(a, b, 100)) this['part' + i](c, P, B, LAVA_PAL[i].wall, h => Y(i, h), near); }
    // what holds the steps
    for (const q of st.sets) { const y = q.r * T, i = LAVA_VIEW.partAt(q.r); if (i < 2 && near(y)) I.slot(c, q.c0 * T, q.c1 * T, y, q.own, LAVA_PAL[i].wall); } if (near(Y(3, 0), Y(3, 0)) || near(Y(3, 26), Y(3, 0))) for (const q of st.slabs) { const y = q.r * T + 27, n = q.c1 - q.c0 + 1, m = n > 5 ? 3 : 2; if (near(y)) for (let k = 0; k < m; k++) I.corbel(c, (q.c0 + (k + 0.5) * n / m) * T, y, 34, Object.assign({}, LAVA_PAL[3].wall, { stone: '#8a6c6a', trim: '#8a6c6a' }), q.c0 + k * 5); }
    const Q = st.posts.filter(q => near(q.y0, q.y1) && q.x > P.X - 90 && q.x < P.X + P.W + 90); for (const q of Q.filter(q => q.q.deck)) this.scaffold(c, q); for (const q of Q.filter(q => !q.q.deck)) if (q.kind === 'pipe') I.pipe(c, q.x, q.y0 - (q.q.own === undefined ? 6 : -6), q.y1, 17, Math.round(q.x) % 97); else this.pole(c, q.x, q.y0 - (q.q.own === undefined ? 6 : -6), q.y1, 13, Math.round(q.x) % 97);
    for (const q of st.sets) { const i = LAVA_VIEW.partAt(q.r); if (i !== 2 && i !== 4 || !near(q.r * T)) continue; const n = q.c1 - q.c0; if (n > 4) { for (const x of [q.c0 + 1, q.c1 - 1]) I.cradle(c, q.c0 * T, q.c1 * T, q.r * T, q.own, i === 2 ? 'pipe' : 'pole', x * T); } else I.cradle(c, q.c0 * T, q.c1 * T, q.r * T, q.own, i === 2 ? 'pipe' : 'pole'); }
  },
  pole(c, x, y0, y1, t, seed) { const I = LAVA_INK; I.timber(c, x, y0, x + ((seed % 5) - 2) * 0.6, y1, t, seed & 1 ? '#7a5b43' : '#6d5140', seed, true); for (let y = y0 + 90 + seed % 40; y < y1 - 40; y += 170) I.rope(c, x, y, t, 3, 1.57, seed); const V = Quill.sight(c); if (y1 > V[1] - 5 && y1 < V[3] + 20) QB.rock(c, x - 9, y1 + 1, 11, { mid: '#6d6272' }, seed); if (y1 > V[1] - 5 && y1 < V[3] + 20) QB.rock(c, x + 9, y1 + 1, 9, { mid: '#7a6c78' }, seed + 3); },
  scaffold(c, q) { const I = LAVA_INK, y = q.y0 - 8, t = q.q.big ? 24 : 17; I.timber(c, q.x, y, q.x, q.y1, t, '#6b4f3d', Math.round(q.x), true); if (q.q.big) { for (let Y = y + 60; Y < q.y1 - 20; Y += 90) I.rope(c, q.x, Y, t, 4, 1.57, 5); return; } for (const s of [-1, 1]) { const e = q.x + s * 96; if (e < 170 || e > 1030) continue; I.timber(c, q.x, y + 92, e, y + 4, 9, '#5f4637', Math.round(e)); } I.rope(c, q.x, y + 88, t, 4, 1.57, 3); },

  /* ---------- part by part ---------- */
  two(fn) { fn(x => x, 1); fn(x => 1200 - x, -1); },
  part0(c, P, B, p, Y, near) {
    const I = LAVA_INK, X = B.X; this.two((m, s) => {
      const k = s > 0 ? 0 : 1; if (near(Y(3.6), Y(0.6))) this.tablet(c, m(X(3.7)), Y(2.2), 164, 74, p, k);
      if (near(Y(28.4), Y(24))) I.banner(c, m(X(10.45)), Y(28.1), 42, 122, k ? LAVA_DYE.teal : LAVA_DYE.red, k ? 3 : 1, 5 + k);
      if (near(Y(33), Y(29))) for (const [q, d] of [[4.2, 0], [9.2, 1]]) { I.niche(c, m(X(q)), Y(29) - 4, 74, 84, p, 3 + q); I.guardian(c, m(X(q)), Y(29) - 5, 66, p, s, 4 + d, d ? LAVA_DYE.red : LAVA_DYE.teal); }
      for (const h of [13, 29]) if (near(Y(h), Y(h - 2))) for (const q of [2.2, 6.6, 11]) if (h === 29 || q < 12) I.corbel(c, m(X(q)), Y(h) + 24, 46, p, q * 10 + h);
      for (const [q, h, l] of [[0.6, 21, 150], [7.6, 12.2, 130], [0.5, 4.4, 60], [11.8, 28.4, 170]]) for (let j = 0; j < 2; j++) if (near(Y(h), Y(h) + l)) LAVA_FRONT.vine(c, m(X(q)) + j * 7, Y(h), l * (1 - j * 0.35), q * 9 + j * 5 + k); });
  },
  part1(c, P, B, p, Y, near) {
    const I = LAVA_INK, X = B.X; this.two((m, s) => {
      const k = s > 0 ? 0 : 1; if (near(Y(10), Y(2.6))) I.face(c, m(X(4.1)), Y(5.9), 148, p, 3 + k, { glow: 0.55, col: k ? '#7d6a76' : '#8a665a' }); if (near(Y(23), Y(14))) I.face(c, m(X(4.6)), Y(17.5), 162, p, 7 + k, { glow: 0.4, col: k ? '#8c6e58' : '#6b7270' }); if (near(Y(2.7), Y(0.3))) this.mural(c, m(X(3.5)), Y(1.55), 156, 64, p, k);
      for (const h of [25, 38]) if (near(Y(h), Y(h - 2))) for (const q of [2.2, 7.4, 12]) I.corbel(c, m(X(q)), Y(h) + 24, 46, p, q * 10 + h); if (near(Y(42), Y(38))) for (const q of [4.4, 9.6]) this.sunstone(c, m(X(q)), Y(40) + 6, 36, p, q + k); });
    if (near(Y(18), Y(10))) I.face(c, 600, Y(13), 146, p, 12, { glow: 0.8, col: '#93705a' }); if (near(Y(37.5), Y(33))) this.sunstone(c, 600, Y(35.3), 54, p, 5);
  },
  part2(c, P, B, p, Y, near) {
    const I = LAVA_INK; for (const y of B.beams) if (near(y, y + 30)) { for (let x = 352, i = 0; x < 860; x += 44, i++) I.glyph(c, x, y + 16, i % 4, 8, p, [LAVA_DYE.gold, LAVA_DYE.teal, LAVA_DYE.red][i % 3], 0.4); }
    this.two((m, s) => { const k = s > 0 ? 0 : 1; for (const [a, b] of [[0, 13], [14, 32], [33, 47]]) { for (const x of [166, 322]) if (near(Y(b), Y(a), 100)) I.timber(c, m(x), Y(b) + (b === 13 ? -8 : -6), m(x), Y(a), 14, '#6a4e3d', a + x + k); for (let h = a + 6; h < b; h += 7) if (near(Y(h))) { I.timber(c, m(160), Y(h), m(330), Y(h), 12, '#725440', h + k); I.timber(c, m(172), Y(h) + 70, m(232), Y(h) + 6, 8, '#5d4436', h + 3); for (const x of [166, 322]) this.bolt(c, m(x), Y(h)); } }
      for (const [x, h] of [[262, 9.6], [262, 26.4], [262, 41]]) if (near(Y(h), Y(h), 90)) this.gauge(c, m(x), Y(h), 27, h + k); if (near(Y(48), Y(0), 100)) { I.pipe(c, m(196), Y(48) + 20, Y(0), 12, 11 + k); } });
  },
  part3(c, P, B, p, Y, near) { for (const H1 of B.holes) { const q = H1.flat(); if (near(Math.min(...H1.map(v => v[1])), Math.max(...H1.map(v => v[1])))) { const e = Quill.path(g => { H1.forEach((v, i) => (i ? g.lineTo(v[0], v[1]) : g.moveTo(v[0], v[1]))); g.closePath(); }); const cx = e.box()[0] + e.box()[2] / 2, f = Quill.cut(c, e); f.fillStyle = qMix(p.col2, p.deep, 0.5); f.beginPath(); H1.forEach((v, i) => (i ? f.lineTo(v[0], v[1]) : f.moveTo(v[0], v[1]))); f.closePath(); H1.forEach((v, i) => { const x = v[0] + (v[0] < cx ? 13 : -7), y = v[1] + 7; i ? f.lineTo(x, y) : f.moveTo(x, y); }); f.closePath(); f.fill('evenodd'); f.globalCompositeOperation = 'source-atop'; Quill.hatch(f, e.box(), { ang: -0.8, gap: 5, len: 14, w: 1, col: p.ink, a: 0.6, dens: 0.8 }); Quill.lines(f, H1.map((v, i) => { const w = H1[(i + 1) % H1.length]; return [v[0] + (v[0] < cx ? 13 : -7), v[1] + 7, w[0] + (w[0] < cx ? 13 : -7), w[1] + 7]; }), 1.8, '#ff9a4a', { a: 0, b: 0, wob: 0.2 }); c = Quill.glue(f); Quill.line(c, q.concat(q[0], q[1]), 2.2, p.ink, { wob: 0.4, a: 0, b: 0 }); } } },
  part4(c, P, B, p, Y, near) { if (near(Y(41), Y(33.5), 40)) this.gate(c, 600, Y(34), LAVA_PAL[4]); },
  bolt(c, x, y) { c.fillStyle = '#2a1c1e'; c.beginPath(); c.arc(x, y, 4.4, 0, 6.3); c.fill(); c.fillStyle = '#8d7a72'; c.beginPath(); c.arc(x + 0.4, y - 0.4, 3.1, 0, 6.3); c.fill(); c.fillStyle = 'rgba(255,240,210,0.8)'; c.beginPath(); c.arc(x + 1.3, y - 1.4, 1, 0, 6.3); c.fill(); },
  // words cut into a slab of pale stone that is let into the wall
  tablet(c, x, y, w, h, p, k) {
    const I = LAVA_INK, F = Quill.path(g => g.roundRect(x - w / 2 - 7, y - h / 2 - 7, w + 14, h + 14, 5)), S = Quill.path(g => g.roundRect(x - w / 2, y - h / 2, w, h, 3)), own = lavaOwn(k); c.fillStyle = Brush.a(p.deep, 0.5); c.fillRect(x - w / 2 - 11, y - h / 2, w + 16, h + 14); Quill.form(c, F, qMix(own, p.col, 0.3), { size: [8, 24], shade: 0.4, ink: p.ink, seed: 3 + k }); Quill.form(c, S, '#b39a78', { size: [14, 40], shade: 0.36, ink: p.ink, seed: 5 + k, k: 0.42 }); const lines = k ? ['BO: CLIMB,', 'THEN PRESS', 'YOURS'] : ['PIP: STEP', 'ON YOUR', 'BUTTON']; lines.forEach((t, i) => { const Y = y - h / 2 + 8 + i * 20.5, L = c; L.save(); PIZ_INK.word(L, t, x + 1, Y + 1.2, 14.5, 'rgba(255,244,214,0.6)', { w: 1.9, tip: 0.3 }); PIZ_INK.word(L, t, x, Y, 14.5, '#2f1d1c', { w: 2.1, tip: 0.3 }); L.restore(); });
    for (const s of [-1, 1]) for (const d of [-1, 1]) this.bolt(c, x + s * (w / 2 - 1), y + d * (h / 2 - 1)); I.glyph(c, x - w / 2 + 14, y + h / 2 - 15, k ? 3 : 1, 7, { ink: '#3a2622', lite: '#fff2cf' }, own, 0.9); I.glyph(c, x + w / 2 - 14, y + h / 2 - 15, k ? 3 : 1, 7, { ink: '#3a2622', lite: '#fff2cf' }, own, 0.9);
  },
  // the old paintings: two small figures who climb, and the mountain that wakes up
  mural(c, x, y, w, h, p, k) {
    const x0 = x - w / 2, y0 = y - h / 2, S = Quill.path(g => g.rect(x0, y0, w, h)); Quill.form(c, S, '#a88c70', { size: [16, 44], shade: 0.24, ink: p.ink, seed: 5 + k }); const b = y + h / 2 - 7, dab = (L, w1, col) => Quill.lines(c, L, w1, col, { smooth: true, wob: 0.5, seed: 7, a: 0.05, b: 0.1 });
    if (!k) { const fig = (X, Y, col, up) => { c.fillStyle = col; c.beginPath(); c.ellipse(X, Y - 17, 4.4, 4, 0, 0, 6.3); c.fill(); dab([[X, Y - 14, X + 1, Y - 6], [X + 1, Y - 6, X - 4, Y], [X + 1, Y - 6, X + 6, Y - 1], [X - 7, Y - (up ? 17 : 8), X, Y - 11, X + 7, Y - (up ? 17 : 9)]], 2.7, col); }; for (let i = 0; i < 5; i++) { c.fillStyle = i & 1 ? '#a5482c' : '#2f6a94'; c.fillRect(x0 + 10 + i * 28, b - 4 - i * 8, 21, 5); } fig(x0 + 21, b - 4, '#2f6a94', 1); fig(x0 + 78, b - 20, '#a5482c', 1); fig(x0 + 134, b - 36, '#2f6a94', 0); }
    else { dab([[x0 + 16, b, x0 + 52, b - 30, x0 + 60, b - 36], [x0 + 60, b - 36, x0 + 78, b - 32, x0 + 94, b - 36], [x0 + 94, b - 36, x0 + 106, b - 26, x0 + 140, b]], 4, '#7a3524'); for (let i = -3; i <= 3; i++) dab([[x0 + 77, b - 36, x0 + 77 + i * 9, b - 52 + Math.abs(i) * 2, x0 + 77 + i * 18, b - 34 + Math.abs(i) * 3]], 2.4, i & 1 ? '#c07a2c' : '#a5482c'); dab([[x0 + 40, b - 6, x0 + 58, b - 20], [x0 + 100, b - 8, x0 + 92, b - 22], [x0 + 70, b - 4, x0 + 76, b - 26]], 3, '#a5482c'); }
    const Q = Quill.brush(c); for (let i = 0; i < 8; i++) Q.dab(x0 + 8 + (w - 16) * InkLand.h(i, 61 + k), y0 + 6 + (h - 12) * InkLand.h(i, 63 + k), 0.4, 16 + 16 * InkLand.h(i, 65), 0.5, '#9c8168', 1 + (i & 3), 0.7); Q.done(); Quill.line(c, [x0 + w * 0.7, y0, x0 + w * 0.66, y0 + 18, x0 + w * 0.72, y0 + 34, x0 + w * 0.69, y0 + h], 1.2, p.ink, { wob: 0.5, a: 0, b: 0 }); Quill.ink(c, S, 2.4, p.ink, { seed: 3 });
  },
  // a round calendar stone, r its radius
  sunstone(c, x, y, r, p, seed) {
    const I = LAVA_INK, ring = q => Quill.path(g => g.ellipse(x, y, q, q, 0, 0, 6.3)), V = Quill.sight(c); if (x + r < V[0] - 9 || x - r > V[2] + 9 || y + r < V[1] - 9 || y - r > V[3] + 9) return; c.fillStyle = Brush.a(p.deep, 0.5); c.beginPath(); c.arc(x - 4, y + 5, r + 2, 0, 6.3); c.fill(); Quill.form(c, ring(r), p.stone, { size: [10, 30], ink: p.ink, seed }); const n = Math.round(r / 4.4), Z = []; for (let i = 0; i < n; i++) { const a = i / n * 6.2832, b = (i + 0.5) / n * 6.2832; Z.push([x + Math.cos(a) * r * 0.76, y + Math.sin(a) * r * 0.76, x + Math.cos(b) * r * 0.94, y + Math.sin(b) * r * 0.94, x + Math.cos(a + 6.2832 / n) * r * 0.76, y + Math.sin(a + 6.2832 / n) * r * 0.76]); }
    Quill.form(c, ring(r * 0.74), qMix(p.stone, LAVA_DYE.red, 0.4), { size: [8, 22], ink: p.ink, seed: seed + 1 }); Quill.carve(c, Z, 1.1, p.ink, { smooth: false, lite: Brush.a(p.lite, 0.4) }); for (let i = 0; i < 8; i++) { const a = i * 0.7854 + 0.39; I.glyph(c, x + Math.cos(a) * r * 0.57, y + Math.sin(a) * r * 0.57, (i + Math.round(seed)) % 4, r * 0.1, p, i & 1 ? LAVA_DYE.gold : LAVA_DYE.teal, 0.6); } Quill.form(c, ring(r * 0.38), qMix(p.stone, LAVA_DYE.gold, 0.5), { size: [6, 16], ink: p.ink, seed: seed + 2 });
    const E = [[-0.18, -0.06], [0.18, -0.06]]; c.fillStyle = p.ink; for (const [a, b] of E) { c.beginPath(); c.ellipse(x + a * r, y + b * r, r * 0.07, r * 0.05, 0, 0, 6.3); c.fill(); } Quill.lines(c, [[x, y - r * 0.06, x - r * 0.04, y + r * 0.08, x + r * 0.05, y + r * 0.08], [x - r * 0.15, y + r * 0.17, x, y + r * 0.22, x + r * 0.15, y + r * 0.17], [x - r * 0.26, y - r * 0.16, x - r * 0.16, y - r * 0.2, x - r * 0.06, y - r * 0.15], [x + r * 0.26, y - r * 0.16, x + r * 0.16, y - r * 0.2, x + r * 0.06, y - r * 0.15]], 1.3, p.ink, { smooth: true, wob: 0.1 });
  },
  gauge(c, x, y, r, seed) {
    const ring = q => Quill.path(g => g.ellipse(x, y, q, q, 0, 0, 6.3)), ink = '#1c1416'; c.fillStyle = 'rgba(10,8,14,0.5)'; c.beginPath(); c.arc(x - 4, y + 5, r + 2, 0, 6.3); c.fill(); LAVA_INK.pipe(c, x, y + r - 3, y + r + 40, 9, 3); Quill.form(c, ring(r), '#a3743e', { size: [8, 20], ink, seed: 3 }); Quill.form(c, ring(r * 0.76), '#d6c8a4', { size: [8, 20], ink, seed: 4, shade: 0.3 }); const L = []; for (let i = 0; i < 9; i++) { const a = 2.6 + i * 0.52; L.push([x + Math.cos(a) * r * 0.5, y + Math.sin(a) * r * 0.5, x + Math.cos(a) * r * 0.66, y + Math.sin(a) * r * 0.66]); } Quill.lines(c, L, 1.5, ink, { wob: 0.1 }); c.strokeStyle = '#b8402a'; c.lineWidth = r * 0.14; c.beginPath(); c.arc(x, y, r * 0.58, 5.6, 6.8); c.stroke(); const a = 5.3 + 0.8 * InkLand.h(Math.round(seed), 3); Quill.line(c, [x - Math.cos(a) * r * 0.16, y - Math.sin(a) * r * 0.16, x + Math.cos(a) * r * 0.56, y + Math.sin(a) * r * 0.56], 2.6, '#7a2418', { wob: 0.1, a: 0, b: 0.8 }); c.fillStyle = ink; c.beginPath(); c.arc(x, y, 2.6, 0, 6.3); c.fill(); for (let i = 0; i < 6; i++) { const q = i * 1.047; c.fillStyle = '#e4bf80'; c.beginPath(); c.arc(x + Math.cos(q) * r * 0.88, y + Math.sin(q) * r * 0.88, 1.6, 0, 6.3); c.fill(); }
  },
  // the sun gate on top of the scaffold: a ring of rays on two pillars
  gate(c, x, y, p) {
    const I = LAVA_INK, V = Quill.sight(c), cy = y - 8; if (V[3] < y - 260) return; for (let i = 0; i < 19; i++) { const a = Math.PI + (i + 0.5) / 19 * Math.PI, l = i & 1 ? 206 : 190, w = 0.066, P = Quill.path(g => { g.moveTo(x + Math.cos(a - w) * 150, cy + Math.sin(a - w) * 150); g.lineTo(x + Math.cos(a) * l, cy + Math.sin(a) * l); g.lineTo(x + Math.cos(a + w) * 150, cy + Math.sin(a + w) * 150); g.closePath(); }); Quill.form(c, P, i & 1 ? '#c08c40' : '#93603a', { size: [6, 20], ang: a, seed: i + 1, shade: 0.4 }); Quill.line(c, [x + Math.cos(a) * 156, cy + Math.sin(a) * 156, x + Math.cos(a) * (l - 10), cy + Math.sin(a) * (l - 10)], 1, '#3a241a', { wob: 0.2 }); }
    const n = 11; for (let i = 0; i < n; i++) { const a0 = Math.PI + i / n * Math.PI + 0.004, a1 = Math.PI + (i + 1) / n * Math.PI - 0.004, P = Quill.path(g => { g.arc(x, cy, 156, a0, a1); g.lineTo(x + Math.cos(a1) * 118, cy + Math.sin(a1) * 118); g.arc(x, cy, 118, a1, a0, true); g.closePath(); }), a = (a0 + a1) / 2; Quill.form(c, P, qMix('#b98d52', p.stone, 0.15 + 0.4 * InkLand.h(i, 71)), { size: [10, 28], ang: a + 1.57, seed: i + 3, shade: 0.5 }); I.glyph(c, x + Math.cos(a) * 137, cy + Math.sin(a) * 137, i % 4, 10, p, i & 1 ? LAVA_DYE.teal : LAVA_DYE.red, 0.75); }
    for (const s of [-1, 1]) { const X = x + s * 176, S = []; for (let k = 0; k < 5; k++) S.push([X - 21 + (k ? 0 : 0), y - 108 + k * 21, X + 21, y - 87 + k * 21, k * 3 + s, 7]); I.stones(c, S, p, { glyphs: 0.5, seed: 9 }); I.stones(c, [[X - 28, y - 120, X + 28, y - 107, 1, 3], [X - 27, y - 12, X + 27, y, 2, 3]], Object.assign({}, p, { col: p.trim }), { glyphs: 0, seed: 4 }); QB.rock(c, X, y - 118, 20, { mid: '#a07c4c' }, 5); }
  },
};
