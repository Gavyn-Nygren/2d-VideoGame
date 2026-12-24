/* Pip & Bo - World 17 kit: what the four jungle levels share, drawn with the pen of js/quill.js (Dec 2026). Painters (JK),
   ground materials, fruit to pick up, a song. The backdrops are in js/levels/world17/jungle-scenes.js. Paint only: no rules
   live here.

     JK.broad(c, x, y, len, ang, col, kind, seed)   one great leaf: 'paddle' (banana), 'heart' (cut, like a monstera), 'blade'
     JK.banana / monstera / heliconia / bromel(c, x, y, s, seed, col)      the plants they make, s px high
     JK.giant(c, x, y, h, w, pal, seed)      a jungle giant: plank roots, a tall trunk, limbs, a crown in tiers, creepers
     JK.vine(c, x0, y0, x1, y1, sag, seed)   a creeper, hanging down or slung between two holds
     JK.glyph(c, i, x, y, r, col)            six signs of the old people: sun moon bird fish flower snake
     JK.column(c, x, top, bot, w, col, seed) JK.idolHead(c, w, col, o)  JK.pyramid(c, x, y, s, col, o)
     JK.monkey(x, y, s, t, o)  JK.parrot(...)  JK.torch(x, y, k)  JK.shaft(...)     live things (every frame, on ctx) */
'use strict';

WORLDS[16].kits = ['backdrops/world1-drawn.js'];   // (DrawnKit, for the painters in the background: js/painters.js)

Object.assign(TERRAINS, {
  w17temple: { body: 'rock', cut: 'masonry', cutting: { gone: 0 }, pure: true, col: '#8f8b72', col2: '#6e6b58', deep: '#2a2a26', stone: '#b7b296', top: 'grass', grass: '#7f9146', grass2: '#4a5d30', flowers: ['#efe2c0', '#c98a4a'], under: 'roots' },
  w17wall: { body: 'rock', cut: 'masonry', cutting: { gone: 0 }, pure: true, col: '#5f6a5c', col2: '#495348', deep: '#1c2422', stone: '#82897a', grass: '#66794a', grass2: '#3f5232', top: 'none', flowers: [], under: '' },
  w17gold: { body: 'rock', cut: 'masonry', cutting: { gone: 0 }, pure: true, col: '#b48d55', col2: '#8c6a3f', deep: '#35261f', stone: '#d9bd85', top: 'grass', grass: '#97964a', grass2: '#5f6530', flowers: [], under: 'roots' },
  w17earth: { body: 'earth', pure: true, col: '#7d5f42', col2: '#5b432f', deep: '#261d1b', stone: '#969078', top: 'grass', grass: '#82974a', grass2: '#46602f', flowers: ['#d9713f', '#e2b64c', '#f1e6cb', '#b85a4a'], under: 'roots' },
  w17cliff: { body: 'rock', cut: 'cliff', pure: true, col: '#7f7a69', col2: '#5e5a4e', deep: '#23262a', stone: '#a5a08a', top: 'grass', grass: '#829a4c', grass2: '#456233', flowers: ['#e2b64c', '#f1e6cb', '#c9705a'], under: 'roots' },
});
TERRAIN_BACKS.t = 'w17wall'; TERRAIN_BACKS.g = 'w17gold';

const JK = {
  ink: '#241d19',
  leafs: ['#6f8a42', '#5d7b40', '#82973f', '#4f6e3e'],

  // ---------- leaves and plants
  // one great leaf, len long, from its stalk at (x, y) in the direction ang; it bends down under its own weight (o.sag).
  // o.back: 0..1 how far it lies in the shade behind others
  broad(c, x, y, len, ang, col = '#6f8a42', kind = 'paddle', seed = 1, o = {}) {
    const R = Brush.rng(seed * 5 + 3), air = Quill.air, back = o.back || 0, base = qMix(col, '#1d2c2c', back * 0.55), ink = hexOf(Quill.inkOf(base, air)), co = Math.cos(ang), si = Math.sin(ang), sag = (o.sag === undefined ? 0.34 : o.sag) * len * (0.35 + 0.65 * Math.abs(co)), side = co < 0 ? -1 : 1;
    const x1 = x + co * len * 0.52, y1 = y + si * len * 0.6 - sag * 0.12, x2 = x + co * len, y2 = y + si * len + sag, at = u => [(1 - u) * (1 - u) * x + 2 * u * (1 - u) * x1 + u * u * x2, (1 - u) * (1 - u) * y + 2 * u * (1 - u) * y1 + u * u * y2], nor = u => { const a = 2 * (1 - u) * (x1 - x) + 2 * u * (x2 - x1), b = 2 * (1 - u) * (y1 - y) + 2 * u * (y2 - y1), l = Math.hypot(a, b) || 1; return [-b / l, a / l]; };
    const fat = o.fat || { paddle: 0.15, heart: 0.36, blade: 0.055 }[kind], n = kind === 'heart' ? 64 : 34, cuts = []; if (kind === 'paddle') for (let i = 0; i < 5; i++) cuts.push([R(0.2, 0.92), R.sign(), R(0.3, 0.85)]);
    const wide = (u, s) => {
      if (kind === 'blade') return len * fat * Math.pow(Math.sin(3.1416 * Math.pow(u, 0.5)), 0.8);
      if (kind === 'heart') { const e = Math.pow(Math.sin(3.1416 * Math.pow(clamp(u, 0, 0.9999), 0.56)), 0.62), k = Math.abs(Math.cos(3.1416 * (u * 5.6 + (s > 0 ? 0.1 : 0.32)))); return len * fat * e * (1 - 0.7 * Math.pow(k, 13) * (u > 0.2 && u < 0.92 ? 1 : 0)); }
      let w = len * fat * Math.pow(Math.sin(3.1416 * Math.pow(clamp(u, 0.001, 0.999), 0.8)), 0.55) * (u < 0.1 ? u * 10 : 1); for (const [q, d, k] of cuts) if (d === s) w *= 1 - k * Math.exp(-Math.pow((u - q) / 0.016, 2)); return w;
    };
    const L = [], Rr = [], M = [], u0 = kind === 'blade' ? 0 : 0.12; for (let i = 0; i <= n; i++) { const u = u0 + (1 - u0) * i / n, [px, py] = at(u), [nx, ny] = nor(u), v = (u - u0) / (1 - u0), a = wide(v, 1), b = wide(v, -1), sw = kind === 'heart' && v < 0.36 ? -0.62 * (1 - v / 0.36) * a : 0; M.push(px, py); L.push([px + nx * a + ny * sw * 0.8, py + ny * a - nx * sw * 0.8]); Rr.push([px - nx * b + ny * sw * 0.8, py - ny * b - nx * sw * 0.8]); }
    const P = Quill.path(g => { L.forEach((q, i) => (i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]))); for (let i = n; i >= 0; i--) g.lineTo(Rr[i][0], Rr[i][1]); g.closePath(); }), lw = clamp(len * 0.011, 0.55, 1.7);
    if (u0) { const [sx, sy] = at(u0 + 0.02); Quill.line(c, [x, y, (x + sx) / 2, (y + sy) / 2, sx, sy], clamp(len * 0.036, 1, 4.6), ink, { a: 0, b: 0, seed, wob: 0 }); Quill.line(c, [x, y, (x + sx) / 2, (y + sy) / 2, sx, sy], clamp(len * 0.036, 1, 4.6) * 0.55, qMix(base, '#f0dc9a', 0.25), { a: 0, b: 0, seed, wob: 0 }); }
    Quill.fill(c, P, base);
    // the half that turns away from the light, and a bloom of light on the other one
    const down = L[n >> 1][1] > Rr[n >> 1][1] ? L : Rr, up = down === L ? Rr : L, half = (E, k, cl, a) => { c.fillStyle = rgbaOf(hexOf(cl), a); c.beginPath(); for (let i = 0; i <= n; i++) c.lineTo(M[i * 2], M[i * 2 + 1]); for (let i = n; i >= 0; i--) c.lineTo(M[i * 2] + (E[i][0] - M[i * 2]) * k, M[i * 2 + 1] + (E[i][1] - M[i * 2 + 1]) * k); c.closePath(); c.fill(); };
    half(down, 1, qMix(base, '#1c2a2e', 0.6), 0.5); half(up, 1, qMix(base, '#ecd98e', 0.45), 0.42 * (1 - back)); half(up, 0.45, qMix(base, '#fff2b8', 0.5), 0.3 * (1 - back));
    const V = [], W2 = [], m = kind === 'blade' ? 0 : kind === 'heart' ? 8 : Math.round(clamp(len / 5, 8, 26)); for (let i = 1; i < m; i++) for (const [E, z] of [[down, V], [up, W2]]) { const j = Math.round(i / m * n * 0.93), k = Math.min(n, j + Math.round(n * (kind === 'heart' ? 0.13 : 0.075))), f = kind === 'heart' ? 0.86 : 0.94; z.push([M[j * 2], M[j * 2 + 1], (M[j * 2] + E[k][0]) / 2 + (E[k][0] - E[j][0]) * 0.12, (M[j * 2 + 1] + E[k][1]) / 2 + (E[k][1] - E[j][1]) * 0.12 - 0.4, M[j * 2] + (E[k][0] - M[j * 2]) * f, M[j * 2 + 1] + (E[k][1] - M[j * 2 + 1]) * f]); }
    if (len > 14) { Quill.lines(c, V, lw * 0.62, rgbaOf(ink, 0.5 - air * 0.3), { smooth: true, wob: 0.1, seed, a: 0.05, b: 0.6 }); Quill.lines(c, W2, lw * 0.62, rgbaOf(hexOf(qMix(base, kind === 'heart' ? '#f6e8b0' : '#2b3a2a', 0.6)), 0.55 - air * 0.3), { smooth: true, wob: 0.1, seed: seed + 1, a: 0.05, b: 0.6 }); }
    Quill.line(c, M, lw * 2, qMix(base, '#f3e6a8', 0.55), { a: 0, b: 0.85, seed, wob: 0 }); Quill.line(c, M.map((v, i) => (i & 1 ? v + lw * 0.9 : v)), lw * 0.7, rgbaOf(ink, 0.7), { a: 0, b: 0.85, seed, wob: 0 });
    Quill.ink(c, P, lw, rgbaOf(ink, 1 - back * 0.35), { seed, wob: 0.15 });
  },
  // a banana plant: stout stems wrapped in old leaf bases, paddles going out all round
  banana(c, x, y, s, seed = 1, col = '#73904a', o = {}) {
    const R = Brush.rng(seed + 90), h = s * 0.46, tr = qMix(col, '#8a7048', 0.6), fan = (bx, by, k, m, b) => { const A = []; for (let i = 0; i < m; i++) A.push(-2.95 + i * 2.76 / (m - 1) + R(-0.12, 0.12)); A.sort((p, q) => Math.abs(q + 1.57) - Math.abs(p + 1.57)); A.forEach((a, i) => this.broad(c, bx, by, s * k * R(0.86, 1.1), a, R() < 0.4 ? qMix(col, '#a9a04a', 0.35) : col, 'paddle', seed * 7 + i, { back: b, sag: 0.4 })); };
    QB.shadow(c, x, y, s * 0.24, 0.32); if (o.kid !== 0) { const X = x + s * 0.17 * R.sign(), H2 = h * 0.42; QB.limb(c, [X, y + 1, X, y - H2 * 0.5, X + 1, y - H2], s * 0.05, s * 0.03, tr, seed + 3); fan(X, y - H2, 0.34, 4, 0.3); }
    fan(x, y - h * 0.97, 0.56, 5, 0.6); QB.limb(c, [x, y + 1, x - s * 0.01, y - h * 0.5, x, y - h], s * 0.085, s * 0.05, tr, seed, { flare: 0.4 }); const J = []; for (let i = 1; i < 6; i++) { const Y = y - h * i / 6; J.push([x - s * 0.034, Y, x, Y + s * 0.012, x + s * 0.034, Y - s * 0.014]); } Quill.lines(c, J, clamp(s * 0.008, 0.6, 1.4), rgbaOf(this.ink, 0.6), { smooth: true, seed });
    if (o.fruit) { const bx = x + s * 0.06, by = y - h * 0.94; Quill.line(c, [x, y - h, bx, by - s * 0.01, bx + s * 0.03, by + s * 0.09], s * 0.018, qMix(col, '#5a4a30', 0.4), { a: 0, b: 0, smooth: true }); for (let r = 0; r < 3; r++) for (let i = 0; i < 4; i++) this.nana(c, bx + s * (0.014 + (i - 1.5) * 0.021), by + s * (0.05 + r * 0.045), s * 0.05, 1.2 + i * 0.1, r * 4 + i); }
    fan(x, y - h, 0.6, 6, 0);
  },
  // a small banana hanging in its bunch, l long
  nana(c, x, y, l, a, seed = 1) { c.save(); c.translate(x, y); c.rotate(a); const P = Quill.path(g => { g.moveTo(0, -l * 0.12); g.quadraticCurveTo(l * 0.5, -l * 0.34, l, -l * 0.02); g.quadraticCurveTo(l * 0.5, l * 0.12, 0, l * 0.14); g.closePath(); }); Quill.fill(c, P, seed & 1 ? '#c7b04a' : '#a9a548'); Quill.ink(c, P, clamp(l * 0.07, 0.5, 1.2), '#3f3415', { seed, wob: 0.1 }); c.restore(); },
  // a monstera: hearts with cuts in them, on long stalks from one foot
  monstera(c, x, y, s, seed = 1, col = '#5d7f45', o = {}) {
    const R = Brush.rng(seed + 70), L = []; QB.shadow(c, x, y, s * 0.4, 0.3); const m = o.n || 9; for (let i = 0; i < m; i++) { const u = (i + 0.5) / m * 2 - 1; L.push([u + R(-0.1, 0.1), R(0.34, 0.82) * (1 - Math.abs(u) * 0.4), R(0.3, 0.44)]); } L.sort((a, b) => b[1] - a[1]);
    L.forEach(([u, v, k], i) => { const hx = x + u * s * 0.42, hy = y - v * s, b = clamp(0.55 - i / m * 0.7, 0, 0.6), a = -1.57 + u * 1.5 + (u < 0 ? -0.5 : 0.5); Quill.line(c, [x + u * s * 0.05, y, x + u * s * 0.12, y - v * s * 0.6, hx, hy], clamp(s * 0.02, 0.9, 3.4), qMix(col, '#2b2f22', 0.45 + b * 0.3), { a: 0, b: 0, smooth: true, seed: i, wob: 0 }); this.broad(c, hx, hy, s * k, a, i % 3 ? col : qMix(col, '#9aa04c', 0.4), 'heart', seed * 5 + i, { back: b, sag: 0.5 }); });
  },
  // a heliconia: a few paddles and the red, stepped flower standing up between them
  heliconia(c, x, y, s, seed = 1, col = '#64874a', red = '#c04a30') {
    const R = Brush.rng(seed + 50); QB.shadow(c, x, y, s * 0.26, 0.28); for (const [a, k, b] of [[-2.5, 0.72, 0.5], [-0.66, 0.74, 0.45], [-1.9, 0.95, 0.35], [-1.2, 0.98, 0.25]]) this.broad(c, x + R(-0.03, 0.03) * s, y, s * k * R(0.9, 1.08), a + R(-0.1, 0.1), col, 'paddle', seed + Math.round(a * 9), { back: b, sag: 0.22 });
    const q = [x, y, x + s * 0.03, y - s * 0.4, x + s * 0.06, y - s * 0.86]; Quill.line(c, q, clamp(s * 0.026, 1, 4), qMix(red, '#5a2a1c', 0.4), { a: 0, b: 0.3, smooth: true }); for (let i = 0; i < 6; i++) { const u = 0.42 + i * 0.1, X = x + s * (0.03 + 0.045 * (u - 0.3)), Y = y - s * u, d = i & 1 ? 1 : -1, l = s * (0.17 - i * 0.017), P = Quill.path(g => { g.moveTo(X, Y + l * 0.2); g.quadraticCurveTo(X + d * l * 0.5, Y + l * 0.16, X + d * l, Y - l * 0.5); g.quadraticCurveTo(X + d * l * 0.4, Y - l * 0.42, X, Y - l * 0.16); g.closePath(); }); Quill.fill(c, P, i & 1 ? red : qMix(red, '#2a1420', 0.2)); Quill.line(c, [X + d * l * 0.1, Y - l * 0.16, X + d * l * 0.5, Y - l * 0.26, X + d * l * 0.94, Y - l * 0.48], clamp(l * 0.16, 0.8, 3), '#e0b04a', { a: 0, b: 0.6, smooth: true }); Quill.ink(c, P, clamp(s * 0.009, 0.6, 1.4), '#3a1613', { seed: i, wob: 0.1 }); }
    this.broad(c, x - s * 0.02, y, s * 0.5, -2.75, col, 'paddle', seed + 60, { sag: 0.3 }); this.broad(c, x + s * 0.02, y, s * 0.46, -0.4, qMix(col, '#a9a04a', 0.3), 'paddle', seed + 61, { sag: 0.3 });
  },
  // a rosette that sits on boughs and stones: stiff blades, red at the heart
  bromel(c, x, y, s, seed = 1, col = '#7d944c', red = '#b8482f') { const R = Brush.rng(seed + 20); for (const [m, k, b, cl] of [[7, 1, 0.5, col], [6, 0.82, 0.1, col], [5, 0.5, 0, red]]) for (let i = 0; i < m; i++) { const a = -2.95 + i * 2.76 / (m - 1) + R(-0.14, 0.14); this.broad(c, x + Math.cos(a) * s * 0.04, y, s * k * R(0.85, 1.1), a, cl, 'blade', seed * 3 + i, { back: b, sag: 0.5, fat: 0.075 }); } },
  // whichever of them the seed picks
  plant(c, x, y, s, seed = 1, col) { const k = seed % 5; if (k === 0) this.banana(c, x, y, s * 1.35, seed, col, { kid: seed & 1 }); else if (k === 1) this.monstera(c, x, y, s, seed, col); else if (k === 2) QB.fern(c, x, y, s * 0.95, { leaf: col || '#6a8848' }, seed); else if (k === 3) this.heliconia(c, x, y, s * 1.1, seed, col); else this.monstera(c, x, y, s * 0.75, seed + 9, col); },

  // ---------- creepers
  // from hold to hold with sag, or (sag 0) hanging from the first point to the second, thinner to its tip. o.w its width,
  // o.bare: only the wood, o.tip: false = it is cut off or tied at its end
  vine(c, x0, y0, x1, y1, sag = 0, seed = 1, col = '#66803f', o = {}) {
    const R = Brush.rng(seed + 7), slung = sag !== 0, L = Math.hypot(x1 - x0, y1 - y0) + Math.abs(sag) * 0.6, w = o.w || clamp(L * 0.014, 1.3, 3.4), mx = (x0 + x1) / 2 + (slung ? 0 : R(-0.07, 0.07) * L), my = (y0 + y1) / 2 + sag, at = u => [(1 - u) * (1 - u) * x0 + 2 * u * (1 - u) * mx + u * u * x1, (1 - u) * (1 - u) * y0 + 2 * u * (1 - u) * my + u * u * y1], q = [], q2 = [], n = Math.max(8, Math.round(L / 9)), wood = qMix(col, '#5a4632', 0.72), ink = hexOf(Quill.inkOf(wood, Quill.air)), end = slung || o.tip === false ? 0 : 0.7;
    for (let i = 0; i <= n; i++) { const u = i / n, [X, Y] = at(u); q.push(X + Math.sin(i * 1.3 + seed) * w * 0.35, Y); q2.push(X + Math.sin(i * 1.05 + seed * 2) * w * 1.25, Y + Math.cos(i * 1.05 + seed) * w * (slung ? 1.1 : 0.2)); }
    if (w > 1.6) { Quill.line(c, q2, w * 0.8, ink, { a: 0, b: end, seed: seed + 1, wob: 0 }); Quill.line(c, q2, w * 0.4, qMix(wood, col, 0.5), { a: 0, b: end, seed: seed + 1, wob: 0 }); } Quill.line(c, q, w * 1.55, ink, { a: 0, b: end, seed, wob: 0.1 }); Quill.line(c, q, w * 0.95, wood, { a: 0, b: end, seed, wob: 0.1 }); Quill.line(c, q.map((v, i) => v + (i & 1 ? -w * 0.1 : w * 0.24)), w * 0.32, qMix(wood, '#ffe3ae', 0.5), { a: 0, b: end, seed, wob: 0 });
    if (o.bare) return; const P = QB.pal({ leaf: col }), G = [[P.deep, []], [P.dark, []], [P.mid, []], [P.mid, []], [P.lite, []]], M = [], l = o.l || clamp(L * 0.05, 5, 11), st = o.step || l * 0.95; for (let k = 0, d = 1; k < L; k += st * R(0.7, 1.3)) { const [X, Y] = at(clamp(k / L, 0, 1)), a = slung ? 1.57 + d * R(0.3, 1.2) : 1.57 - d * R(0.35, 1.15), z = l * R(0.75, 1.3) * (slung ? 1 : 1 - 0.4 * k / L); d = -d; const g = R.int(0, 4); G[g][1].push([X, Y, z, a]); if (z > 5) M.push([X, Y, X + Math.cos(a) * z * 0.85, Y + Math.sin(a) * z * 0.85]); }
    for (const [cl, A] of G) { if (!A.length) continue; c.fillStyle = cl; c.beginPath(); for (const [X, Y, z, a] of A) QB.leafTo(c, X, Y, z, a, 0.62); c.fill(); } if (Quill.air < 0.5) { c.strokeStyle = rgbaOf(hexOf(Quill.inkOf(P.dark, Quill.air)), 0.7); c.lineWidth = clamp(l * 0.09, 0.5, 0.95); c.lineJoin = 'round'; c.beginPath(); for (const [, A] of G) for (const [X, Y, z, a] of A) QB.leafTo(c, X, Y, z, a, 0.62); c.stroke(); Quill.lines(c, M, clamp(l * 0.07, 0.4, 0.8), rgbaOf('#f2e3a6', 0.45), { wob: 0, a: 0, b: 0.5 }); }
  },

  // ---------- trees
  // a jungle giant: h to where the crown sits, w = the trunk's width. pal: { trunk, leaf, crown: 0 for none, spread: how wide
  // the crown is in trunk widths, roots: 0, load: 0 for no plants on its limbs }
  giant(c, x, y, h, w, pal = {}, seed = 1) {
    const R = Brush.rng(seed + 31), P = QB.pal({ leaf: pal.leaf || '#5f7d40', trunk: pal.trunk || '#7a6650' }), tc = P.trunk, air = Quill.air, lean = R(-0.5, 0.5) * w, sp = w * (pal.spread || 3.2), top = y - h, l = clamp(w * 0.13, 1.4, 6.5), lw = clamp(w * 0.03, 0.6, 1.8), ink = hexOf(Quill.inkOf(tc, air)), on = u => x + lean * u + Math.sin(u * 5 + seed) * w * 0.07, wd = u => w * (1 - 0.42 * u);
    const near = [], far = [], holds = []; if (pal.crown !== 0) {
      const M = [[-0.05, 0.5, 1.05, 0], [-0.5, 0.42, 0.95, 0], [0.46, 0.46, 1, 0], [-0.92, 0.02, 0.82, 0.2], [0.94, 0.06, 0.84, 0.2], [0.16, 0.14, 1.05, 1], [-0.32, 0.02, 0.92, 1], [0.6, -0.12, 0.84, 1], [-0.72, -0.26, 0.6, 1]]; for (const [a, b, r, z] of M) { const X = on(1) + (a + R(-0.06, 0.06)) * sp, Y = top - (b + R(-0.05, 0.05)) * w * 1.5, r2 = r * w * 0.98 * clamp((pal.spread || 3.2) / 3.2, 0.7, 1.4); holds.push([X, Y, r2, z]); (z < 0.5 ? far : near).push(...QB.bough(R, X, Y, r2, z * w * 0.4, 6)); }
      QB.leaves(c, far, P, { l, res: l > 8 ? 2.5 : 1, seed, back: 0.35, flat: 0.8, hang: 0.1 });
    }
    const limbs = z0 => holds.forEach(([X, Y, r, z], i) => { if ((z >= 0.5) !== z0) return; const u = clamp(0.98 - Math.abs(X - on(1)) / sp * 0.24 - (i % 3) * 0.02, 0.6, 0.98), ax = on(u), ay = y - h * u, d = X - ax; QB.limb(c, [ax, ay, ax + d * 0.35, ay + (Y - ay) * 0.22 - w * 0.06, ax + d * 0.75, ay + (Y - ay) * 0.7, X - d * 0.04, Y + r * 0.2], w * 0.34, w * 0.09, tc, seed * 3 + i, { gnarl: 1.5 }); });
    limbs(false);
    // plank roots: tall fins that run out over the ground
    if (pal.roots !== 0) { QB.shadow(c, x, y, w * 1.7, 0.36); for (const [d, k, b] of [[-0.62, 1.5, 0.4], [0.7, 1.45, 0.3], [-1, 2, 0], [1, 2.1, 0], [0.12, 1.5, 0]]) { const F = Quill.path(g => { g.moveTo(x + d * w * 0.1 - w * 0.12, y - w * k * 1.35); g.quadraticCurveTo(x + d * w * 0.5, y - w * k * 0.42, x + d * w * k * 0.98 + (d < 0 ? 0 : 0), y + w * 0.02); g.lineTo(x + d * w * k * 0.7, y + w * 0.1); g.quadraticCurveTo(x + d * w * 0.24, y - w * 0.12, x + d * w * 0.1 + w * 0.12, y - w * k * 1.25); g.closePath(); }), cl = qMix(tc, d > 0 ? '#ffe3b0' : '#231a24', d > 0 ? 0.12 : 0.22 + b * 0.4); Quill.fill(c, F, cl); Quill.shade(c, F, ink, { gap: clamp(w * 0.07, 2, 4), a: 0.55, seed: seed + k * 3, cross: false }); Quill.ink(c, F, lw, ink, { seed: seed + k * 5, wob: 0.4 }); } }
    const S = [x, y + 1]; for (const u of [0.2, 0.42, 0.64, 0.84, 1]) S.push(on(u), y - h * u); QB.limb(c, S, w * 1.08, w * 0.56, tc, seed, { flare: pal.roots === 0 ? 0 : 0.32, gnarl: 0.8 });
    // its bark: pale rings where old boughs were, moss and lichen on the shaded side
    { const K = []; for (let u = 0.1; u < 0.96; u += R(0.05, 0.11)) { const X = on(u), Y = y - h * u, W2 = wd(u) * 0.5, a = R(-0.9, 0.2), b = a + R(0.4, 0.9); K.push([X + a * W2, Y, X + (a + b) / 2 * W2, Y + W2 * 0.14, X + Math.min(0.92, b) * W2, Y]); } Quill.lines(c, K, lw * 0.7, rgbaOf(ink, 0.5 - air * 0.3), { smooth: true, wob: 0.2, seed }); }
    if (pal.moss !== 0) for (const [cl, m, a] of [[P.dark, 170, 0.75], [P.mid, 150, 0.7], [P.lite, 60, 0.6]]) { c.fillStyle = rgbaOf(hexOf(cl), a); c.beginPath(); for (let i = 0; i < m; i++) { const u = Math.pow(R(), 1.6) * 0.85, k = -1 + Math.pow(R(), 1.8) * (0.5 + 0.35 * Quill.n1(seed, u * 9)); QB.leafTo(c, on(u) + k * wd(u) * 0.52, y - h * u + R(-3, 3), clamp(w * 0.09, 2, 5.5) * R(0.6, 1.2), R(0.9, 2.3), 0.5); } c.fill(); }
    if (pal.load !== 0 && w > 15) for (let i = 0; i < 3; i++) { const u = R(0.34, 0.86), d = R.sign(); this.bromel(c, on(u) + d * wd(u) * 0.42, y - h * u, w * R(0.34, 0.5), seed + i, P.mid); }
    limbs(true); if (near.length) QB.leaves(c, near, P, { l, res: l > 8 ? 2.5 : 1, seed: seed + 9, flat: 0.8, hang: 0.1 });
    // creepers hang from the limbs
    if (pal.load !== 0 && holds.length) holds.forEach(([X, Y, r], i) => { if (i % 2 || w < 12) return; const k = R(0.4, 1.4) * w * 1.6; this.vine(c, X + R(-0.4, 0.4) * r, Y + r * 0.5, X + R(-0.5, 0.5) * r, Y + r * 0.5 + k, 0, seed + i, P.mid, { w: clamp(w * 0.045, 0.8, 2.4), l: clamp(w * 0.15, 3, 8) }); });
  },

  // ---------- the old people's stone
  // their six signs, in a field r high and wide: 0 sun, 1 moon, 2 bird, 3 fish, 4 flower, 5 snake
  sign(i, r) {
    const T0 = (g, a, q, w) => { g.moveTo(Math.cos(a - w) * r * q, Math.sin(a - w) * r * q); g.lineTo(Math.cos(a) * r, Math.sin(a) * r); g.lineTo(Math.cos(a + w) * r * q, Math.sin(a + w) * r * q); g.closePath(); };
    return Quill.path(g => {
      if (i === 0) { g.arc(0, 0, r * 0.5, 0, 6.3); for (let k = 0; k < 8; k++) T0(g, k * 0.7854 + 0.39, 0.62, 0.25); }
      else if (i === 1) { g.moveTo(r * 0.52, -r * 0.78); g.bezierCurveTo(-r * 1.2, -r * 1.2, -r * 1.2, r * 1.2, r * 0.52, r * 0.78); g.bezierCurveTo(-r * 0.36, r * 0.46, -r * 0.36, -r * 0.46, r * 0.52, -r * 0.78); g.closePath(); g.moveTo(r * 0.62, 0); g.arc(r * 0.46, 0, r * 0.17, 0, 6.3); }
      else if (i === 2) { g.moveTo(r * 0.98, -r * 0.4); g.lineTo(r * 0.62, -r * 0.62); g.quadraticCurveTo(r * 0.3, -r * 0.86, r * 0.12, -r * 0.46); g.quadraticCurveTo(-r * 0.2, -r * 1.02, -r * 0.92, -r * 0.94); g.lineTo(-r * 0.66, -r * 0.62); g.lineTo(-r * 0.96, -r * 0.56); g.lineTo(-r * 0.56, -r * 0.28); g.lineTo(-r * 0.8, -r * 0.16); g.quadraticCurveTo(-r * 0.36, -r * 0.04, -r * 0.3, r * 0.1); g.lineTo(-r * 0.96, r * 0.52); g.lineTo(-r * 0.56, r * 0.56); g.lineTo(-r * 0.62, r * 0.86); g.lineTo(-r * 0.06, r * 0.5); g.bezierCurveTo(r * 0.6, r * 0.46, r * 0.66, r * 0.06, r * 0.6, -r * 0.18); g.closePath(); }
      else if (i === 3) { g.moveTo(-r * 0.98, r * 0.02); g.bezierCurveTo(-r * 0.6, -r * 0.7, r * 0.2, -r * 0.62, r * 0.5, -r * 0.1); g.lineTo(r * 0.98, -r * 0.54); g.lineTo(r * 0.86, r * 0.02); g.lineTo(r * 0.98, r * 0.56); g.lineTo(r * 0.5, r * 0.14); g.bezierCurveTo(r * 0.2, r * 0.66, -r * 0.6, r * 0.66, -r * 0.98, r * 0.02); g.closePath(); }
      else if (i === 4) { for (let k = 0; k < 5; k++) { const a = k * 1.2566 - 1.57, p = q => [Math.cos(q) * r, Math.sin(q) * r]; g.moveTo(Math.cos(a) * r * 0.26, Math.sin(a) * r * 0.26); g.quadraticCurveTo(...p(a - 0.75), ...p(a)); g.quadraticCurveTo(...p(a + 0.75), Math.cos(a) * r * 0.26, Math.sin(a) * r * 0.26); g.closePath(); } g.moveTo(r * 0.17, 0); g.arc(0, 0, r * 0.17, 0, 6.3); }
      else { const q = [[-0.94, 0.86], [-0.94, 0.12], [-0.32, 0.12], [-0.32, -0.36], [0.34, -0.36], [0.34, -0.86], [0.96, -0.86], [0.96, -0.3], [0.62, -0.3], [0.62, -0.56], [0.6, -0.56], [0.6, -0.1], [-0.06, -0.1], [-0.06, 0.38], [-0.66, 0.38], [-0.66, 0.86]]; q.forEach(([x, y], k) => (k ? g.lineTo(x * r, y * r) : g.moveTo(x * r, y * r))); g.closePath(); }
    });
  },
  glyph(c, i, x, y, r, col) {
    c.save(); c.translate(x, y); const P = this.sign(i, r), k = c.globalAlpha, line = hexOf(qMix(hexOf(col), '#1d1613', 0.62)); c.save(); c.translate(r * 0.05, r * 0.07); Quill.fill(c, P, 'rgba(255,240,208,0.34)'); c.restore(); c.save(); c.translate(-r * 0.04, -r * 0.05); Quill.fill(c, P, 'rgba(24,18,18,0.42)'); c.restore(); Quill.fill(c, P, col);
    if (r > 6) { const w = clamp(r * 0.075, 0.6, 2.2); if (i === 3) { c.fillStyle = line; c.beginPath(); c.arc(-r * 0.56, -r * 0.08, r * 0.09, 0, 6.3); c.fill(); Quill.lines(c, [[-r * 0.3, -r * 0.4, -r * 0.18, r * 0.02, -r * 0.3, r * 0.42], [0, -r * 0.34, r * 0.12, r * 0.02, 0, r * 0.38]], w, rgbaOf(line, 0.7), { smooth: true, wob: 0 }); } if (i === 2) { c.fillStyle = line; c.beginPath(); c.arc(r * 0.46, -r * 0.42, r * 0.08, 0, 6.3); c.fill(); Quill.lines(c, [[r * 0.12, -r * 0.4, -r * 0.2, -r * 0.3, -r * 0.5, -r * 0.44], [r * 0.1, -r * 0.1, -r * 0.14, 0, -r * 0.4, -r * 0.1]], w, rgbaOf(line, 0.7), { smooth: true, wob: 0 }); } if (i === 0) { c.strokeStyle = rgbaOf(line, 0.7); c.lineWidth = w; c.beginPath(); c.arc(0, 0, r * 0.28, 0, 6.3); c.stroke(); } if (i === 5) { c.fillStyle = line; c.beginPath(); c.arc(r * 0.72, -r * 0.7, r * 0.07, 0, 6.3); c.fill(); } }
    if (r > 5) Quill.ink(c, P, clamp(r * 0.07, 0.5, 2), rgbaOf(line, 0.85), { seed: i + 2, wob: r * 0.012 }); c.globalAlpha = k; c.restore();
  },
  // a round column of drums from top to bot. o: { moss, vine: how far down one grows (0..1), at: where its band is, band: 0 for none, glow: the colour in the band }
  column(c, x, top, bot, w, col, seed = 1, o = {}) {
    const R = Brush.rng(seed + 17), h = bot - top, m = col, ink = hexOf(Quill.inkOf(m, Quill.air)), lw = clamp(w * 0.024, 0.7, 1.9), row = clamp(w * 0.44, 9, 34); c.save(); if (o.foot !== 0) QB.shadow(c, x, bot, w * 0.86, 0.34);
    const swell = u => 0.5 * w * (1 + 0.05 * Math.sin(3.14 * u)), P = Quill.path(g => { g.moveTo(x - w / 2, top); for (let i = 1; i <= 8; i++) g.lineTo(x - swell(i / 8), top + h * i / 8); for (let i = 8; i >= 0; i--) g.lineTo(x + swell(i / 8), top + h * i / 8); g.closePath(); });
    const k = Quill.cut(c, P); QB.stones(k, x - w * 0.56, top, w * 1.12, h, m, seed, { round: true, row, moss: o.moss === undefined ? 0.6 : o.moss });
    if (o.band !== 0) { // a band with the signs in it, painted once; the paint has come off in places
      const y = top + h * (o.at || 0.3), hh = w * 0.62, glow = o.glow || '#7fae94'; k.fillStyle = qMix(m, '#231a20', 0.3); k.fillRect(x - w, y - hh / 2, w * 2, hh); Quill.dabs(k, [x - w * 0.5, y - hh / 2, w, hh], [m, qMix(m, '#fff0cf', 0.3), qMix(m, '#231a20', 0.5)], 14, { size: [w * 0.2, w * 0.6], a: 0.4, seed }); const g = R.int(0, 5); for (const d of [-1, 0, 1]) { k.save(); k.translate(x + d * w * 0.4, y); k.scale(d ? 0.5 : 1, 1); this.glyph(k, (g + d + 6) % 6, 0, 0, w * 0.2, rgbaOf(hexOf(qMix(glow, m, 0.25)), d ? 0.7 : 0.95)); k.restore(); }
      for (const q of [-1, 1]) { Quill.line(k, [x - w * 0.55, y + q * hh / 2, x, y + q * hh / 2 + w * 0.05, x + w * 0.55, y + q * hh / 2], w * 0.05, ink, { a: 0, b: 0, smooth: true, seed }); Quill.line(k, [x - w * 0.55, y + q * hh * 0.42, x, y + q * hh * 0.42 + w * 0.05, x + w * 0.55, y + q * hh * 0.42], w * 0.035, qMix(m, '#fff0cf', 0.45), { a: 0, b: 0, smooth: true, seed }); }
    }
    const g = k.createLinearGradient(x - w / 2, 0, x + w / 2, 0); g.addColorStop(0, 'rgba(28,22,30,0.42)'); g.addColorStop(0.5, 'rgba(28,22,30,0)'); g.addColorStop(0.8, 'rgba(255,234,190,0.16)'); g.addColorStop(1, 'rgba(28,22,30,0.12)'); k.fillStyle = g; k.fillRect(x - w, top, w * 2, h); Quill.glue(k); Quill.lines(c, [[x - w / 2, top, x - swell(0.5), top + h / 2, x - w / 2, bot], [x + w / 2, top, x + swell(0.5), top + h / 2, x + w / 2, bot]], lw * 1.2, ink, { a: 0, b: 0, seed, wob: 0.5 });
    // its foot and its head: square slabs, one on the other
    const slab = (yy, ww, hh, s) => { const S = Quill.path(q => { q.moveTo(x - ww / 2 + R(-1, 1), yy); q.lineTo(x + ww / 2 + R(-1, 1), yy); q.lineTo(x + ww / 2, yy + hh); q.lineTo(x - ww / 2, yy + hh); q.closePath(); }); QB.stones(c, x - ww / 2, yy, ww, hh, qMix(m, '#fff0cf', 0.1), seed + s, { row: hh, moss: (o.moss || 0) * 0.6 }); Quill.ink(c, S, lw * 1.1, ink, { seed: seed + s, wob: 0.4 }); };
    c.fillStyle = 'rgba(26,20,26,0.4)'; c.fillRect(x - w * 0.5, top + w * 0.3, w, w * 0.12); slab(top - w * 0.02, w * 1.46, w * 0.17, 2); slab(top + w * 0.15, w * 1.2, w * 0.16, 3); slab(bot - w * 0.3, w * 1.2, w * 0.15, 4); slab(bot - w * 0.16, w * 1.48, w * 0.17, 5);
    if (o.vine) { for (let i = 0; i < 3; i++) this.vine(c, x + (i - 1) * w * 0.5 + R(-0.1, 0.1) * w, top + w * 0.02, x + (i - 1) * w * 0.36 + R(-0.2, 0.2) * w, top + h * o.vine * R(0.5, 1), 0, seed + i, R.pick(this.leafs), { l: clamp(w * 0.16, 4, 10) }); } c.restore();
  },
  // a head carved from one great stone, w wide, about 1.4 w high with its feathers; its chin at 0, 0. The sockets stay dark:
  // the level lights them. o: { jade: the colour left in the carving, seed, mouth: 0 shut }
  idolHead(c, w, col = '#94907a', o = {}) {
    const h = w * 1.12, sd = o.seed || 1, R = Brush.rng(3 + sd), ink = hexOf(Quill.inkOf(col, Quill.air)), jade = o.jade || '#66907c', ochre = '#a8583a', lw = clamp(w * 0.013, 0.8, 2.6), dk = qMix(col, '#231a20', 0.6), lt = qMix(col, '#fff0cf', 0.4), gv = clamp(w * 0.022, 0.9, 4); c.save();
    // the feathers of its headdress, laid like the fingers of a fan, some broken off
    for (const i of [-5, 5, -4, 4, -3, 3, -2, 2, -1, 1, 0]) { const a = -1.57 + i * 0.235, r = w * (0.66 - Math.abs(i) * 0.012) * ((i * 7 + sd * 3 + 70) % 6 === 0 ? 0.68 : 1), x0 = Math.cos(a) * w * 0.26, y0 = -h * 0.72 + Math.sin(a) * w * 0.1, fw = w * 0.066, cut = r < w * 0.5; c.save(); c.translate(x0, y0); c.rotate(a); const F = Quill.path(g => { g.moveTo(0, -fw * 0.7); g.lineTo(r * 0.86, -fw * 1.12); if (cut) { g.lineTo(r * 0.94, -fw * 0.3); g.lineTo(r * 0.86, fw * 0.3); g.lineTo(r * 0.98, fw * 1.1); } else g.quadraticCurveTo(r * 1.06, 0, r * 0.86, fw * 1.12); g.lineTo(0, fw * 0.7); g.closePath(); }); Quill.form(c, F, i & 1 ? col : qMix(col, '#231a20', 0.12), { seed: sd + i + 9, w: lw, size: [w * 0.05, w * 0.2], cross: false }); if (!cut) { const E = Quill.path(g => g.ellipse(r * 0.82, 0, w * 0.062, w * 0.036, 0, 0, 6.3)); Quill.fill(c, E, i & 1 ? jade : ochre); c.fillStyle = dk; c.beginPath(); c.arc(r * 0.83, 0, w * 0.014, 0, 6.3); c.fill(); Quill.ink(c, E, lw * 0.8, ink, { seed: i + 7 }); } Quill.carve(c, [[w * 0.06, 0, r * 0.68, 0], [r * 0.3, -fw * 0.8, r * 0.4, 0], [r * 0.3, fw * 0.8, r * 0.4, 0], [r * 0.5, -fw * 0.9, r * 0.6, 0], [r * 0.5, fw * 0.9, r * 0.6, 0]], gv * 0.6, rgbaOf(ink, 0.75), { seed: i + 5 }); c.restore(); }
    // ears with great round plugs in them
    for (const s of [-1, 1]) { const E = Quill.path(g => { g.moveTo(s * w * 0.4, -h * 0.66); g.lineTo(s * w * 0.585, -h * 0.63); g.lineTo(s * w * 0.6, -h * 0.3); g.lineTo(s * w * 0.42, -h * 0.16); g.closePath(); }); Quill.form(c, E, qMix(col, '#231a20', s < 0 ? 0.24 : 0.06), { seed: sd + 20 + s, w: lw, size: [w * 0.05, w * 0.2] }); const D = Quill.path(g => g.arc(s * w * 0.51, -h * 0.28, w * 0.082, 0, 6.3)); Quill.form(c, D, jade, { seed: sd + 23 + s, w: lw, size: [w * 0.04, w * 0.1], cross: false }); c.fillStyle = dk; c.beginPath(); c.arc(s * w * 0.51, -h * 0.28, w * 0.034, 0, 6.3); c.fill(); }
    // the face
    const F = Quill.path(g => { g.moveTo(-w * 0.43, -h * 0.82); g.lineTo(w * 0.43, -h * 0.82); g.quadraticCurveTo(w * 0.47, -h * 0.5, w * 0.44, -h * 0.24); g.quadraticCurveTo(w * 0.4, 0, w * 0.24, 0); g.lineTo(-w * 0.24, 0); g.quadraticCurveTo(-w * 0.4, 0, -w * 0.44, -h * 0.24); g.quadraticCurveTo(-w * 0.47, -h * 0.5, -w * 0.43, -h * 0.82); g.closePath(); });
    Quill.form(c, F, col, { seed: sd + 2, w: lw * 1.5, size: [w * 0.12, w * 0.4], a: 0.4, gap: clamp(w * 0.03, 2.2, 5), mark: () => { const S = []; for (let i = 0; i < w * 0.8; i++) S.push([R(-0.44, 0.44) * w, -R(0.02, 0.8) * h, R(0.004, 0.012) * w]); for (const [k, cl] of [[0, rgbaOf(hexOf(dk), 0.5)], [1, rgbaOf(hexOf(lt), 0.6)]]) { c.fillStyle = cl; c.beginPath(); S.forEach(([X, Y, r], i) => { if ((i & 1) === k) { c.moveTo(X + r, Y); c.arc(X, Y, r, 0, 6.3); } }); c.fill(); } c.fillStyle = rgbaOf(hexOf(lt), 0.4); c.beginPath(); c.ellipse(w * 0.25, -h * 0.33, w * 0.13, h * 0.08, -0.3, 0, 6.3); c.fill(); } });
    // brows, eye holes with heavy lids, the nose
    for (const s of [-1, 1]) {
      const E = Quill.path(g => { g.moveTo(s * w * 0.07, -h * 0.5); g.quadraticCurveTo(s * w * 0.1, -h * 0.61, s * w * 0.24, -h * 0.625); g.quadraticCurveTo(s * w * 0.36, -h * 0.61, s * w * 0.37, -h * 0.53); g.quadraticCurveTo(s * w * 0.26, -h * 0.44, s * w * 0.07, -h * 0.5); g.closePath(); }); Quill.fill(c, E, '#1b1714'); Quill.ink(c, E, lw * 1.3, ink, { seed: 4 + s });
      const B = Quill.path(g => { g.moveTo(s * w * 0.03, -h * 0.545); g.quadraticCurveTo(s * w * 0.12, -h * 0.68, s * w * 0.41, -h * 0.69); g.lineTo(s * w * 0.42, -h * 0.625); g.quadraticCurveTo(s * w * 0.2, -h * 0.63, s * w * 0.05, -h * 0.5); g.closePath(); }); Quill.form(c, B, qMix(col, '#fff0cf', s > 0 ? 0.24 : 0.1), { seed: sd + 30 + s, w: lw, size: [w * 0.05, w * 0.2], cross: false });
      Quill.carve(c, [[s * w * 0.1, -h * 0.425, s * w * 0.24, -h * 0.4, s * w * 0.36, -h * 0.45], [s * w * 0.11, -h * 0.33, s * w * 0.2, -h * 0.26, s * w * 0.29, -h * 0.12], [s * w * 0.3, -h * 0.36, s * w * 0.38, -h * 0.35, s * w * 0.38, -h * 0.29, s * w * 0.32, -h * 0.285, s * w * 0.315, -h * 0.325, s * w * 0.35, -h * 0.325]], gv * 0.8, ink, { seed: sd + s });
    }
    const N = Quill.path(g => { g.moveTo(-w * 0.045, -h * 0.58); g.lineTo(w * 0.045, -h * 0.58); g.quadraticCurveTo(w * 0.06, -h * 0.42, w * 0.13, -h * 0.35); g.quadraticCurveTo(w * 0.12, -h * 0.295, w * 0.04, -h * 0.305); g.quadraticCurveTo(0, -h * 0.28, -w * 0.04, -h * 0.305); g.quadraticCurveTo(-w * 0.12, -h * 0.295, -w * 0.13, -h * 0.35); g.quadraticCurveTo(-w * 0.06, -h * 0.42, -w * 0.045, -h * 0.58); g.closePath(); }); Quill.form(c, N, qMix(col, '#fff0cf', 0.2), { seed: sd + 40, w: lw * 1.1, size: [w * 0.05, w * 0.18], ang: 1.57 }); c.fillStyle = dk; for (const s of [-1, 1]) { c.beginPath(); c.ellipse(s * w * 0.055, -h * 0.318, w * 0.024, h * 0.012, s * 0.3, 0, 6.3); c.fill(); }
    if (o.mouth !== 0) { // open: thick lips, square teeth filed to steps
      const M0 = Quill.path(g => { g.moveTo(-w * 0.27, -h * 0.2); g.quadraticCurveTo(-w * 0.14, -h * 0.29, 0, -h * 0.262); g.quadraticCurveTo(w * 0.14, -h * 0.29, w * 0.27, -h * 0.2); g.quadraticCurveTo(w * 0.24, -h * 0.05, 0, -h * 0.045); g.quadraticCurveTo(-w * 0.24, -h * 0.05, -w * 0.27, -h * 0.2); g.closePath(); }), M1 = Quill.path(g => { g.moveTo(-w * 0.215, -h * 0.19); g.quadraticCurveTo(-w * 0.1, -h * 0.24, 0, -h * 0.222); g.quadraticCurveTo(w * 0.1, -h * 0.24, w * 0.215, -h * 0.19); g.quadraticCurveTo(w * 0.18, -h * 0.095, 0, -h * 0.09); g.quadraticCurveTo(-w * 0.18, -h * 0.095, -w * 0.215, -h * 0.19); g.closePath(); }); Quill.form(c, M0, qMix(col, ochre, 0.18), { seed: sd + 50, w: lw * 1.1, size: [w * 0.05, w * 0.2] }); const k = Quill.cut(c, M1); k.fillStyle = '#15110f'; k.fillRect(-w, -h, w * 2, h); for (let i = -3; i <= 2; i++) { const X = i * w * 0.068 + w * 0.004; for (const [Y, H2] of [[-h * 0.245, h * 0.062], [-h * 0.122, h * 0.06]]) { if ((i + sd) % 5 === 0 && Y > -h * 0.2) continue; const Z = Quill.path(g => g.rect(X, Y, w * 0.06, H2)); Quill.fill(k, Z, '#cfc3a0'); Quill.shade(k, Z, ink, { a: 0.5, gap: 1.8 }); Quill.ink(k, Z, lw * 0.7, ink, { seed: i + 9 }); } } Quill.glue(k); Quill.ink(c, M1, lw, ink, { seed: 7 });
    } else { const M0 = Quill.path(g => { g.moveTo(-w * 0.25, -h * 0.15); g.quadraticCurveTo(-w * 0.12, -h * 0.23, 0, -h * 0.205); g.quadraticCurveTo(w * 0.12, -h * 0.23, w * 0.25, -h * 0.15); g.quadraticCurveTo(w * 0.12, -h * 0.06, 0, -h * 0.065); g.quadraticCurveTo(-w * 0.12, -h * 0.06, -w * 0.25, -h * 0.15); g.closePath(); }); Quill.form(c, M0, qMix(col, ochre, 0.14), { seed: sd + 50, w: lw * 1.1, size: [w * 0.05, w * 0.2] }); Quill.line(c, [-w * 0.27, -h * 0.142, -w * 0.1, -h * 0.158, 0, -h * 0.142, w * 0.1, -h * 0.158, w * 0.27, -h * 0.142], lw * 2, ink, { smooth: true, a: 0.1, b: 0.1 }); }
    // the band over its brow, with a sun in the middle
    const B0 = Quill.path(g => { g.moveTo(-w * 0.47, -h * 0.71); g.quadraticCurveTo(0, -h * 0.665, w * 0.47, -h * 0.71); g.lineTo(w * 0.46, -h * 0.86); g.quadraticCurveTo(0, -h * 0.83, -w * 0.46, -h * 0.86); g.closePath(); }); Quill.form(c, B0, qMix(col, '#fff0cf', 0.12), { seed: sd + 60, w: lw * 1.2, size: [w * 0.06, w * 0.3], cross: false }); for (let i = -2; i <= 2; i++) if (i) this.glyph(c, (i + sd + 6) % 6, i * w * 0.18, -h * 0.767 - i * i * w * 0.004, w * 0.052, rgbaOf(hexOf(jade), 0.9)); const D = Quill.path(g => g.arc(0, -h * 0.77, w * 0.082, 0, 6.3)); Quill.form(c, D, ochre, { seed: sd + 61, w: lw, size: [w * 0.04, w * 0.1] }); this.glyph(c, 0, 0, -h * 0.77, w * 0.052, '#d8b060');
    // cracks, moss that has come down over one side, and creepers
    Quill.carve(c, [[-w * 0.18, -h * 0.66, -w * 0.15, -h * 0.6, -w * 0.2, -h * 0.52], [w * 0.3, -h * 0.22, w * 0.25, -h * 0.15, w * 0.28, -h * 0.08, w * 0.22, 0], [-w * 0.42, -h * 0.4, -w * 0.33, -h * 0.36, -w * 0.31, -h * 0.28]], gv * 0.55, ink, { seed: sd + 3, wob: 0.8 });
    const G = QB.pal({ leaf: '#73893f' }); for (const [cl, m, d] of [[G.dark, 110, 0], [G.mid, 110, -1], [G.lite, 46, -2]]) { c.fillStyle = cl; c.beginPath(); for (let i = 0; i < m; i++) { const q = i % 3, u = R(), X = q ? (-0.46 + u * u * 0.62) * w : (R(-0.46, 0.46)) * w, Y = q ? -h * 0.85 + Math.pow(R(), 1.7) * h * 0.66 * (1 - u) : -h * 0.86 + R(-2, 4) * w * 0.004; QB.leafTo(c, X, Y + d, w * R(0.02, 0.042), R(0.7, 2.5), 0.55); } c.fill(); }
    if (Quill.air < 0.3) for (let i = 0; i < 4; i++) this.vine(c, w * (-0.44 + i * 0.07 + (i > 2 ? 0.7 : 0)), -h * R(0.84, 0.95), w * (-0.46 + i * 0.05 + (i > 2 ? 0.72 : 0)), -h * R(0.1, 0.5), 0, sd + i, '#6f8842', { l: clamp(w * 0.05, 4, 11), w: clamp(w * 0.012, 0.9, 2.6) }); c.restore();
  },
  // a stepped temple, s wide at its foot
  pyramid(c, x, y, s, col, o = {}) { DrawnKit.temple(c, x, y, s * 0.81, col, o.door || '#f0b05c', o.seed || Math.round(s) % 9 + 1); },
};
Quill.pens(JK, ['broad', 'banana', 'nana', 'monstera', 'heliconia', 'bromel', 'plant', 'vine', 'giant', 'glyph', 'column', 'idolHead', 'pyramid']);

/* ---------- big pictures that come and go ----------
   A river of two kilometres or a cliff 9000 px high is far too much to keep at once. JK.keep() hands out a picture as artSprite
   does and lets go of what nobody has asked for in a while. Ask for what comes up next with later = true: the painters in the
   background (js/painters.js) get to it first, and nothing is painted on the page. The level counts JKept.tick once a frame. */
const JKept = { map: new Map(), px: 0, most: 9e7, tick: 0 };
KEPT.push(() => { for (const p of JKept.map.values()) Pictures.free(p.cv); JKept.map.clear(); JKept.px = 0; }); Pictures.stores.push(() => JKept.px);
// w, h, ox, oy, paint: as artSprite. k: how sharp, 1 as an artSprite, less for what is far or soft
JK.keep = (key, w, h, ox, oy, paint, k = 1, later = false) => {
  const s2 = Math.max(1, k > 1 ? Pictures.scale(k) : Pictures.scale(1) * k), sc = Math.max(1, Math.min(Pictures.finest, canvas.width / W)), id = 'L|' + key + '|' + s2, M = JKept, had = M.map.get(id); if (had) { had.at = M.tick; return had.cv; }
  const make = () => {
    const px = Math.ceil(ox * s2), py = Math.ceil(oy * s2), cv = document.createElement('canvas'); cv.width = Math.ceil(px + (w - ox) * s2); cv.height = Math.ceil(py + (h - oy) * s2); const c = cv.getContext('2d'); c.translate(px, py); c.scale(s2, s2);
    Quill.whole(() => Quill.with(() => paint(Quill.wrap(c)))); cv.px = px; cv.py = py; cv.k = s2 / sc; return cv;
  };
  let cv = Quill._whole ? false : Painters.ask(id, make, null, later, w * h * s2 * s2); if (cv === true || !cv && (later || Quill.later())) return Quill.none; if (!cv) { const t0 = performance.now(); cv = make(); Painters.spare -= performance.now() - t0; }
  Pictures.still(cv); M.map.set(id, { cv, at: M.tick }); M.px += cv.width * cv.height;
  if (M.px > M.most) for (const [q, p] of [...M.map].sort((a, b) => a[1].at - b[1].at)) { if (M.px <= M.most * 0.85 || M.tick - p.at < 240) break; M.px -= p.cv.width * p.cv.height; Pictures.free(p.cv); M.map.delete(q); }
  return cv;
};

/* ---------- live things: every frame, on the game's own ctx ---------- */
Object.assign(JK, {
  // a kept picture (artSprite) put down at (x, y), turned and scaled about its origin
  put(s, x, y, a = 0, sx = 1, sy = 1) { ctx.save(); ctx.translate(x, y); if (a) ctx.rotate(a); if (sx !== 1 || sy !== 1) ctx.scale(sx, sy); blitSprite(s, 0, 0); ctx.restore(); },
  torch(x, y, k = 1, o = {}) {
    if (!Cam.see(x, y, 60)) return; QThings.torch(x, y, k, x % 7); if (o.lamp !== 0) Lumen.lamp(x, y - 8 * k, 150 * k, o.lamp || '#ffae58', (o.k || 0.8) * (reduceMotion ? 1 : 0.88 + 0.12 * Math.sin(G.clock * 11 + x)));
  },
  // light falling from a hole in the roof, over the level, soft at its sides
  shaft(x0, y0, w0, x1, y1, w1, a = 0.16, col = '255,246,200') { for (const k of [1, 0.72, 0.42]) { const g = ctx.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, `rgba(${col},${a * 0.45})`); g.addColorStop(1, `rgba(${col},0)`); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x0 - w0 * k, y0); ctx.lineTo(x0 + w0 * k, y0); ctx.lineTo(x1 + w1 * k, y1); ctx.lineTo(x1 - w1 * k, y1); ctx.closePath(); ctx.fill(); } },
  // a macaw, wings beating, or (fly = false) sitting upright on something at y + 9
  parrot(x, y, t, col = '#b9412f', col2 = '#dba93c', s = 1, fly = true) {
    const ink = '#2a1a1c', z = Math.max(1.01, Math.abs(s) * QThings.zoom()), blue = '#3c6690', wing = f => { // one wing, f -1 (down) .. 1 (up)
      return QThings.pic('mcw' + col + col2 + f, 40, 60, 24, 30, c => { const u = f / 3, tip = [-13 - 3 * (1 - Math.abs(u)), -25 * u - 2], W2 = Quill.path(g => { g.moveTo(5, -2); g.quadraticCurveTo(2, -10 * u - 4, tip[0], tip[1]); g.quadraticCurveTo(-13, -9 * u + 1, -9, -3 * u + 3); g.quadraticCurveTo(-2, 4, 5, -2); g.closePath(); }); Quill.fill(c, W2, blue); const k = Quill.cut(c, W2); for (const [q, cl] of [[0.72, col2], [0.42, col]]) { k.fillStyle = cl; k.beginPath(); k.moveTo(8, -3); k.quadraticCurveTo(2, -10 * u - 4, tip[0] * q + 4, tip[1] * q - 1); k.lineTo(-9 * q + 2, 4); k.lineTo(5, 4); k.closePath(); k.fill(); } const F = []; for (let i = 0; i < 6; i++) F.push([4 - i * 2, 1 + i * 0.3 - u * i * 0.6, tip[0] * (0.4 + i * 0.11), tip[1] * (0.5 + i * 0.09) + 3]); Quill.lines(k, F, 0.7, rgbaOf(ink, 0.6), { wob: 0 }); Quill.glue(k); Quill.ink(c, W2, 1, ink, { seed: 3, wob: 0.1 }); }, z); };
    const body = QThings.pic('mcb' + col + col2, 52, 30, 30, 15, c => {
      for (const [dy, cl, l] of [[1.6, blue, 20], [-0.4, col, 23]]) { const P = Quill.path(g => { g.moveTo(-5, -1.6 + dy); g.quadraticCurveTo(-14, 0 + dy, -6 - l, 5 + dy * 1.6); g.quadraticCurveTo(-13, 5 + dy, -4, 3 + dy); g.closePath(); }); Quill.fill(c, P, cl); Quill.ink(c, P, 0.9, ink, { seed: 2, wob: 0.1 }); Quill.lines(c, [[-8, 1 + dy, -4 - l, 4.6 + dy * 1.6]], 0.6, rgbaOf(ink, 0.6), { wob: 0 }); }
      const B = Quill.path(g => { g.moveTo(-8, 1); g.quadraticCurveTo(-4, -6, 4, -6.6); g.quadraticCurveTo(6, -10.4, 10.4, -9.4); g.quadraticCurveTo(14, -8, 13, -3.4); g.quadraticCurveTo(9.6, 5.8, 0, 6); g.quadraticCurveTo(-6, 5.4, -8, 1); g.closePath(); }); Quill.form(c, B, col, { w: 1, size: [4, 10], ink, seed: 5, gap: 2 }); const M = Quill.path(g => g.ellipse(10.6, -4.4, 3.1, 2.7, 0.2, 0, 6.3)); Quill.fill(c, M, '#ece0c4'); Quill.lines(c, [[8.6, -3.6, 11, -2.8], [8.8, -5, 10, -4.8]], 0.5, ink, { wob: 0 }); c.fillStyle = ink; c.beginPath(); c.arc(10.9, -5.6, 1.05, 0, 6.3); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(11.2, -5.9, 0.36, 0, 6.3); c.fill();
      const K = Quill.path(g => { g.moveTo(12.4, -7.6); g.quadraticCurveTo(18, -6.8, 16, -0.6); g.quadraticCurveTo(14.6, -3.2, 12.2, -2.8); g.closePath(); }); Quill.fill(c, K, '#3b332f'); Quill.line(c, [13, -6.8, 15.6, -5.6, 16, -2.6], 0.8, 'rgba(255,240,208,0.6)', { smooth: true }); Quill.ink(c, K, 0.9, ink, { seed: 4, wob: 0.1 }); }, z);
    const im = (sp, w, h, ox, oy) => ctx.drawImage(sp, -ox, -oy, w, h); ctx.save(); ctx.translate(x, y); ctx.scale(s, Math.abs(s)); if (fly) { const f = Math.round(Math.sin(t * 13) * 3); im(body, 52, 30, 30, 15); im(wing(f), 40, 60, 24, 30); } else { ctx.rotate(-0.95); im(body, 52, 30, 30, 15); ctx.translate(-1, 1); ctx.scale(0.86, 0.4); im(wing(-1), 40, 60, 24, 30); } ctx.restore();
  },
  // Mango the monkey, sitting with his feet at y. o: { arm: 0..1 lifts his right arm to point or wave, flip, hang: by the
  // tail from (x, y) }
  monkey(x, y, s, t, o = {}) {
    const ink = '#2b1b16', F = '#8b5b38', D = '#643d28', S = '#dcb384', z = Math.max(1.01, s * QThings.zoom()), b = reduceMotion ? 0 : Math.sin(t * 2.4), hang = o.hang ? 1 : 0, arm = o.arm || 0;
    const hairy = (c, P, col, sd, w) => { const k = Quill.cut(c, P), q = P.box(); k.fillStyle = col; k.fillRect(q[0], q[1], q[2], q[3]); Quill.fur(k, q, [qMix(col, '#231a24', 0.4), qMix(col, '#e8b67a', 0.45)], Math.round(q[2] * q[3] / 7), () => 1.4, { l0: 2.4, l1: 5, w: 0.9, a: 0.55, seed: sd }); Quill.shade(k, P, ink, { gap: 1.9, a: 0.45, seed: sd }); Quill.glue(k); Quill.ink(c, Quill.shaggy(P, 3.4, 1, sd, 0.4), w || 1.05, ink, { seed: sd, wob: 0.1 }); };
    const body = QThings.pic('mky', 40, 40, 20, 32, c => {
      const B = Quill.path(g => { g.moveTo(-5, -23); g.bezierCurveTo(-12, -16, -11, -3, -7, 0); g.lineTo(7, 0); g.bezierCurveTo(11, -3, 12, -16, 5, -23); g.closePath(); }); hairy(c, B, F, 3); const V = Quill.path(g => { g.moveTo(-2.6, -19.6); g.bezierCurveTo(-7, -13, -5.6, -4, 0.4, -2.6); g.bezierCurveTo(6.6, -4, 7.4, -13, 3, -19.6); g.closePath(); }); Quill.fill(c, V, S); Quill.lines(c, [[-1, -16, -0.4, -13], [2.4, -15, 2.2, -12], [0, -10, 0.6, -7], [-3, -9, -2.6, -6.4], [3.4, -9, 3.2, -6.6]], 0.7, rgbaOf(ink, 0.45), {}); Quill.ink(c, V, 0.7, rgbaOf(ink, 0.6), { seed: 5 });
      for (const d of [-1, 1]) { const L = Quill.path(g => { g.moveTo(d * 5, -9); g.quadraticCurveTo(d * 14.6, -11, d * 13.4, -3); g.quadraticCurveTo(d * 12, 0.6, d * 4.6, 0.4); g.quadraticCurveTo(d * 9, -3, d * 5, -9); g.closePath(); }); hairy(c, L, d < 0 ? D : F, 6 + d); const T2 = Quill.path(g => { g.moveTo(d * 4, -2.2); g.quadraticCurveTo(d * 10, -4, d * 13.6, -0.8); g.quadraticCurveTo(d * 13, 1, d * 4.4, 0.8); g.closePath(); }); Quill.fill(c, T2, S); Quill.ink(c, T2, 0.9, ink, { seed: 8 + d }); Quill.lines(c, [[d * 11.6, -1.8, d * 11.2, 0.6], [d * 9.6, -2.2, d * 9.4, 0.6]], 0.6, ink, {}); }
      // the arm that rests, its hand on his knee
      Quill.line(c, [-7.4, -19, -13, -13, -9.4, -7.4], 5.6, ink, { a: 0, b: 0, smooth: true, wob: 0 }); Quill.line(c, [-7.4, -19, -13, -13, -9.4, -7.4], 4, D, { a: 0, b: 0, smooth: true, wob: 0 }); const H = Quill.path(g => g.ellipse(-9, -7, 2.7, 2.1, 0.5, 0, 6.3)); Quill.fill(c, H, S); Quill.ink(c, H, 0.8, ink, { seed: 3 });
    }, z), armP = QThings.pic('mka', 26, 14, 4, 7, c => { Quill.line(c, [0, 0, 8, 1.2, 15.6, 0], 5.8, ink, { a: 0, b: 0, smooth: true, wob: 0 }); Quill.line(c, [0, 0, 8, 1.2, 15.6, 0], 4.2, F, { a: 0, b: 0, smooth: true, wob: 0 }); Quill.lines(c, [[3, 1.4, 6, 2.2], [7, 2.2, 10, 2.4], [5, -0.6, 8, 0], [10, 0.8, 13, 0.8]], 0.7, rgbaOf(ink, 0.6), {}); const H = Quill.path(g => { g.ellipse(17, 0, 3, 2.5, 0, 0, 6.3); }); Quill.fill(c, H, S); Quill.ink(c, H, 0.9, ink, { seed: 3 }); Quill.lines(c, [[19, -1, 21, -1.4], [19.4, 0.4, 21.6, 0.6], [18.4, 1.8, 20.2, 2.6]], 1.3, S, { a: 0, b: 0 }); }, z);
    const blink = Math.sin(t * 0.9 + x) > 0.985 ? 1 : 0, head = QThings.pic('mkh' + blink, 40, 34, 20, 20, c => {
      for (const d of [-1, 1]) { const E = Quill.path(g => g.ellipse(d * 10.2, 0.2, 4.2, 4.6, 0, 0, 6.3)); Quill.fill(c, E, d < 0 ? D : F); Quill.ink(c, E, 1, ink, { seed: 4 + d }); const I = Quill.path(g => g.ellipse(d * 10.5, 0.6, 2.2, 2.7, 0, 0, 6.3)); Quill.fill(c, I, S); Quill.ink(c, I, 0.6, rgbaOf(ink, 0.7), { seed: 6 }); }
      const O = Quill.path(g => { g.moveTo(-9.6, 1); g.bezierCurveTo(-10.6, -11, 10.6, -11, 9.6, 1); g.bezierCurveTo(9.4, 8.6, -9.4, 8.6, -9.6, 1); g.closePath(); }); hairy(c, O, F, 9); Quill.lines(c, [[-0.6, -8, -3, -12.4], [0.4, -8.2, 0, -13.4], [1.4, -8, 3.2, -12]], 1.5, D, { a: 0, b: 0.8 });
      const M = Quill.path(g => { g.moveTo(0, -4.4); g.bezierCurveTo(-3, -7.4, -8, -5.6, -7, -0.6); g.bezierCurveTo(-8.6, 7.6, 8.6, 7.6, 7, -0.6); g.bezierCurveTo(8, -5.6, 3, -7.4, 0, -4.4); g.closePath(); }); Quill.fill(c, M, S); const k = Quill.cut(c, M); k.fillStyle = 'rgba(255,240,206,0.5)'; k.beginPath(); k.ellipse(1.4, 3.6, 4.6, 2.8, 0, 0, 6.3); k.fill(); Quill.shade(k, M, '#6b3f26', { gap: 1.8, a: 0.4 }); Quill.glue(k); Quill.ink(c, M, 0.8, rgbaOf(ink, 0.8), { seed: 2 });
      for (const d of [-1, 1]) { if (blink) Quill.line(c, [d * 3 - 1.8, -1.4, d * 3, -0.8, d * 3 + 1.8, -1.4], 1, ink, { smooth: true }); else { c.fillStyle = ink; c.beginPath(); c.ellipse(d * 3, -1.7, 1.45, 1.8, 0, 0, 6.3); c.fill(); c.fillStyle = '#fffaf0'; c.beginPath(); c.arc(d * 3 + 0.5, -2.4, 0.55, 0, 6.3); c.fill(); } Quill.line(c, [d * 1.4, -5, d * 3.2, -5.6, d * 5, -4.8], 0.8, ink, { smooth: true }); c.fillStyle = ink; c.beginPath(); c.ellipse(d * 0.9, 1.9, 0.55, 0.4, 0, 0, 6.3); c.fill(); } Quill.line(c, [-3.6, 4, -1.4, 5.4, 1.4, 5.4, 3.8, 3.8], 1, ink, { smooth: true, a: 0.1, b: 0.1 }); Quill.lines(c, [[4.4, 3.4, 3.6, 4.4]], 0.7, ink, {});
    }, z);
    ctx.save(); ctx.translate(x, y); ctx.scale(s * (o.flip ? -1 : 1), s); Quill.bare(() => {
      const q = hang ? [-3.4, 5, -5.4, 0.4, -2.4, -4, 2.6, -3.4, 4, 1.6, 1.4 + b * 0.3, 10, -2 - b * 0.4, 20, 0, 33] : [7, -3, 11, -1, 15, -0.6, 18.4 + b * 0.6, -2.6, 20.4 + b, -6.4, 20.4 + b * 0.8, -10.6, 18.6 + b * 0.7, -14.4, 15.6 + b * 0.8, -16.4, 12.8 + b, -15.8, 12 + b, -13.2]; if (hang) ctx.rotate(b * 0.05); Quill.line(ctx, q, 3.9, ink, { a: hang * 0.3, b: hang ? 0 : 0.2, smooth: true, wob: 0 }); Quill.line(ctx, q, 2.5, D, { a: hang * 0.3, b: hang ? 0 : 0.2, smooth: true, wob: 0 }); if (hang) { ctx.rotate(3.1416); ctx.translate(0, -30); }
      ctx.drawImage(body, -20, -32, 40, 40); ctx.save(); ctx.translate(7, -19); ctx.rotate(1.25 - arm * 1.7 + (arm > 0.1 ? Math.sin(t * 9) * 0.2 * arm : b * 0.03)); ctx.drawImage(armP, -4, -7, 26, 14); ctx.restore(); ctx.save(); ctx.translate(0, -27 + b * 0.4); ctx.rotate(b * 0.03 + arm * 0.06); ctx.drawImage(head, -20, -20, 40, 34); ctx.restore();
    }); ctx.restore();
  },
});

/* ---------- what the heroes pick up ---------- */
Object.assign(QThings, {
  banana(c) {
    const ink = '#3d2c12', one = (a, col, sd) => { c.save(); c.rotate(a); const P = Quill.path(g => { g.moveTo(-1.6, -7.6); g.lineTo(1, -8); g.bezierCurveTo(6.4, -2, 7, 4.4, 2.6, 9.4); g.quadraticCurveTo(0.8, 10, 0.6, 8.6); g.bezierCurveTo(1.8, 3, 0.6, -2.6, -1.6, -7.6); g.closePath(); }); Quill.fill(c, P, col); const k = Quill.cut(c, P); k.fillStyle = 'rgba(122,82,24,0.42)'; k.beginPath(); k.moveTo(-2, -8); k.bezierCurveTo(2.2, -2, 3.4, 4, 0.8, 10); k.lineTo(-3, 9); k.closePath(); k.fill(); Quill.line(k, [1.6, -6.4, 5, -0.6, 4.4, 5.6], 1.1, '#fbeaa4', { smooth: true, wob: 0 }); Quill.glue(k); Quill.lines(c, [[-0.2, -6.6, 2.6, -1, 2.8, 4, 1.6, 8]], 0.6, rgbaOf(ink, 0.6), { smooth: true, wob: 0 }); Quill.ink(c, P, 1.15, ink, { seed: sd, wob: 0.1 }); c.fillStyle = ink; c.beginPath(); c.arc(1.7, 9.3, 1, 0, 6.3); c.fill(); c.restore(); };
    c.save(); c.translate(-1.6, 0.4); one(0.62, '#c99a2e', 2); one(0.2, '#deb03c', 3); one(-0.26, '#e9c152', 4); const S = Quill.path(g => { g.moveTo(-3, -6.4); g.lineTo(-2.4, -10.4); g.lineTo(0.8, -10.8); g.lineTo(2.4, -7); g.quadraticCurveTo(0, -5.4, -3, -6.4); g.closePath(); }); Quill.fill(c, S, '#7a6a34'); Quill.ink(c, S, 1, ink, { seed: 6, wob: 0.1 }); c.restore();
  },
  mango(c) {
    const ink = '#43200f', P = Quill.path(g => { g.moveTo(-1.4, -6.4); g.bezierCurveTo(5.6, -8.8, 10.4, -2, 8.4, 3.6); g.bezierCurveTo(6.4, 9.4, -1, 10.4, -5.4, 6.8); g.bezierCurveTo(-9.8, 3, -8, -4.4, -1.4, -6.4); g.closePath(); }); Quill.fill(c, P, '#d99a38'); const k = Quill.cut(c, P); k.fillStyle = '#b5482c'; k.beginPath(); k.ellipse(-6.4, 1, 6.6, 9.6, 0.35, 0, 6.3); k.fill(); Quill.dabs(k, [-8, -7, 17, 17], ['#e8b04a', '#c9653a', '#dba13e', '#f1cf72'], 16, { size: [5, 12], ang: 1.1, turn: 0.4, a: 0.5, seed: 3 }); k.fillStyle = 'rgba(255,240,200,0.8)'; k.beginPath(); k.ellipse(4.4, -2.6, 1.5, 2.6, -0.6, 0, 6.3); k.fill(); Quill.glue(k);
    const L = []; for (let i = 0; i < 6; i++) L.push([-7 + i * 1.6, 1.4 + i * 0.7, -5.8 + i * 1.6, 4.4 + i * 0.6, -4 + i * 1.5, 6.6]); Quill.lines(c, L, 0.7, rgbaOf(ink, 0.55), { smooth: true, wob: 0.1 }); Quill.ink(c, P, 1.2, ink, { seed: 5, wob: 0.12 }); Quill.line(c, [-1, -6, -0.4, -9.4], 1.8, '#5b4026', { a: 0, b: 0.1 }); QB.leaf(c, -0.6, -8, 9.4, -0.36, '#7d9440');
  },
});
for (const k of ['banana', 'mango']) PICKUP_ART[k] = (c, t) => QThings.pickup(k, c, t || 0);

// a scene behind only part of the level (box: x0, y0, x1, y1 in the level's own px), as if the ground there were the bottom
// of the map: levels that go from a forest into a temple and out on its roof change scenes at the walls between
JK.scene = (name, floorY, x0 = -1e5, y0 = -1e5, x1 = 1e5, y1 = 1e5) => {
  const X0 = clamp(Cam.sx(x0), 0, W), X1 = clamp(Cam.sx(x1), 0, W), Y0 = clamp(Cam.sy(y0), 0, H), Y1 = clamp(Cam.sy(y1), 0, H); if (X1 - X0 < 1 || Y1 - Y0 < 1) return false;
  const was = Cam.mapH; Cam.mapH = () => Math.max(floorY + 120, Cam.y + H / Cam.z); ctx.save(); ctx.beginPath(); ctx.rect(X0, Y0, X1 - X0, Y1 - Y0); ctx.clip(); Backdrop.draw(name); ctx.restore(); Cam.mapH = was; return true;
};
// a level that draws its scenes itself (its mode has a backdrop()) names them to the painters, or the page has to paint them
// (rest: scenes of a later round, which wait until the page asks for them)
JK.scout = (names, rest) => { if (!Quill.scouting) return; Painters.aside = !!rest; try { for (const n of names) Backdrop.get(n); } finally { Painters.aside = false; } };
// for levels up in the leaves: draws with every layer's top edge kept on or over the top of the picture, however high the
// camera climbs or however far it pulls back, so the leaf roof never shows where its painting ends
JK.treetops = fn => { const was = Backdrop.spot; Backdrop.spot = function (par, wide) { const q = was.call(this, par, wide); q.s = Math.max(1, q.s); q.oy = Math.min(q.oy, H * q.s - H); return q; }; try { fn(); } finally { Backdrop.spot = was; } };
// what stands close to the lens in that scene
JK.near = (name, floorY) => { if (!Cam.on || artPlain()) return; const was = Cam.mapH; Cam.mapH = () => Math.max(floorY + 120, Cam.y + H / Cam.z); ctx.save(); ctx.setTransform(canvas.width / W, 0, 0, canvas.height / H, 0, 0); for (const q of Backdrop.get(name).front) Backdrop.strip(q); ctx.restore(); Cam.mapH = was; };
// glide from one light to the next (call every frame with the light of the place the camera is in)
JK.light = (st, to) => { const a = st._lk || (st._lk = Object.assign({}, LUMEN_BASE, to)), k = st._lk0 === G.level ? 0.05 : 1; st._lk0 = G.level; for (const q in LUMEN_BASE) { const b = to[q] === undefined ? LUMEN_BASE[q] : to[q]; if (typeof b === 'number') a[q] += (b - a[q]) * k; else if (Array.isArray(b)) a[q] = a[q].map((v, i) => v + (b[i] - v) * k); else if (b && a[q]) a[q] = Brush.mix(a[q], b, k); else a[q] = b; } Lumen.look(a); };

SONGS.temple = {
  bpm: 112, vol: 0.19, root: 50, scale: 'dorian', form: ['A', 'A', 'B', 'A2', 'C', 'B'],
  inst: { lead: 'flute', bass: 'bass', arp: 'marimba', pad: 'softpad' }, oct: { lead: 1 },
  bass: '0 . . 0 . 2 0 .', arp: '0 2 1 2 0 2 3 2 0 2 1 2 3 2 1 2',
  drums: { D: 'x..x..x.x..x..x.', e: '..x...x...x..xx.', z: 'x.x.x.x.x.x.x.x.' },
  sec: {
    A: { ch: [0, 0, 3, 6], lead: ['0 - 2 4 - 2 0 -', '4 - 6 7 - 6 4 -', '5 - 3 5 7 - 5 -', '6 - 4 3 1 - - .'] },
    A2: { ch: [0, 3, 6, 0], lead: ['7 - 9 11 - 9 7 -', '10 - 9 7 - 5 3 -', '8 - 6 8 10 - 8 6', '7 - - 4 0 - - .'] },
    B: { ch: [3, 6, 0, 4], lead: ['7 5 3 5 7 - 10 -', '8 6 3 6 8 - 10 -', '11 - 9 7 9 - 7 4', '8 - 6 4 1 - - .'], drums: { k: 'x...x...x...x...', D: 'x..x..x.x..x..x.', e: '..x..xx...x..xxx', z: 'xxxxxxxxxxxxxxxx' } },
    C: { ch: [0, 5, 3, 4], lead: ['. . 4 - 7 - . .', '. . 5 - 9 - . .', '. . 3 - 7 - 5 -', '4 - 6 - 8 - - -'], drums: { t: 'x.....x.x.......', e: '..x...x...x...x.' } },
  },
};
