/* Pip & Bo - World 18, Pirate Cove: everything that lies behind its levels, drawn by hand (js/levels/world18/pirate-pen.js).
   Runaway Ship: the harbour, the open sea, Cannon Cliffs, the gale, the morning after. */
'use strict';

Object.assign(SeaPen, {
  // a backdrop behind only part of the level (box: x0, y0, x1, y1 in the level's own px), as if the ground at floorY were the
  // bottom of the map; near: what stands close to the lens in it
  scene(name, floorY, x0 = -1e5, y0 = -1e5, x1 = 1e5, y1 = 1e5) { const X0 = clamp(Cam.sx(x0), 0, W), X1 = clamp(Cam.sx(x1), 0, W), Y0 = clamp(Cam.sy(y0), 0, H), Y1 = clamp(Cam.sy(y1), 0, H); if (X1 - X0 < 1 || Y1 - Y0 < 1) return false; const was = Cam.mapH; Cam.mapH = () => Math.max(floorY + 120, Cam.y + H / Cam.z); ctx.save(); ctx.beginPath(); ctx.rect(X0, Y0, X1 - X0, Y1 - Y0); ctx.clip(); try { Backdrop.draw(name); } finally { ctx.restore(); Cam.mapH = was; } return true; },
  // From one far country to the next, u 0..1: nothing shows through anything else. The new sky comes in from the side where the
  // old sun stands (never two suns), the old land goes down behind the waves while the new one comes up. sun: the x of both suns;
  // band: the names of both waters (rshipTex), which reach the horizon meanwhile; a(dy), b(dy): what goes down or up with the land
  turn(A, fa, B, fb, u, o = {}) {
    const e = v => { v = clamp(v, 0, 1); return v * v * (3 - 2 * v); }, deep = o.deep || 260, a = Backdrop.get(A), b = Backdrop.get(B), t = reduceMotion ? 0 : G.clock, none = Quill.none, m = ctx.getTransform(), [sa, sb] = o.sun || [0, 1];
    const on = (fl, fn) => { const was = Cam.mapH; Cam.mapH = () => Math.max(fl + 120, Cam.y + H / Cam.z); ctx.save(); try { fn(); } finally { ctx.restore(); Cam.mapH = was; } };
    if (a.sky !== none) ctx.drawImage(a.sky, 0, 0, W, H); else { ctx.fillStyle = C.skyBot; ctx.fillRect(0, 0, W, H); }
    if (b.sky !== none) { const n = 60, k = b.sky.width / W, edge = i => (m.b ? i * W / n : (Math.round(m.e + m.a * i * W / n) - m.e) / m.a); ctx.save(); for (let i = 0; i < n; i++) { const p = sa <= sb ? (i + 0.5) / n : 1 - (i + 0.5) / n, al = e((u * 1.6 - p) / 0.6), x0 = edge(i), x1 = edge(i + 1); if (al <= 0) continue; ctx.globalAlpha = al; ctx.drawImage(b.sky, x0 * k, 0, (x1 - x0) * k, b.sky.height, x0, 0, x1 - x0, H); } ctx.restore(); }
    const clouds = (s, al) => { if (al > 0) { ctx.globalAlpha = al; for (const q of s.clouds) { const span = W + 400, x = ((q.x + t * q.v - (G.camX || 0) * q.par) % span + span) % span - 200; ctx.drawImage(q.cv, x - q.w / 2, q.y - q.h * 0.94 + Backdrop.spot(q.par, 1e6).oy, q.w, q.h); } } }; on(fa, () => clouds(a, 1 - e(u / 0.55))); on(fb, () => clouds(b, e((u - 0.45) / 0.55)));
    if (o.band) on(u < 0.5 ? fa : fb, () => { const y = 335 + Backdrop.spot(0.05, 1e6).oy; rshipLay(rshipTex(o.band[u < 0.5 ? 0 : 1], 2), x => y + 1.2 * Math.sin(x * 0.02 + t * 0.6), (G.camX || 0) * 0.1 + t * 5, 0.4); });
    const land = (s, dy, fl, live) => on(fl, () => { ctx.translate(0, dy); s.layers.forEach((q, k) => { if (q.cv === none) return; Backdrop.strip(q); if (!s.S.live || !k && !live) return; const at = (x, y) => { const { s: z, ox, oy } = Backdrop.spot(q.L.par, q.w); let X = W / 2 + (((x + ox) % q.w + q.w) % q.w - W / 2) * z; if (X > W + 160) X -= q.w * z; return { x: X, y: H + (y - H) * z + oy, s: z, on: X > -160 && X < W + 160 }; }; ctx.save(); if (!k) ctx.translate(0, -dy); s.S.live(t, k, at); ctx.restore(); }); });
    const out = deep * e(u / 0.84), inn = deep * (1 - e((u - 0.12) / 0.8)); if (out < deep) { land(a, out, fa, u < 0.5); if (o.a) o.a(out); } if (inn < deep) { land(b, inn, fb, u >= 0.5); if (o.b) o.b(inn); }
  },
  near(name, floorY) { if (!Cam.on || artPlain()) return; const was = Cam.mapH; Cam.mapH = () => Math.max(floorY + 120, Cam.y + H / Cam.z); ctx.save(); ctx.setTransform(canvas.width / W, 0, 0, canvas.height / H, 0, 0); try { for (const q of Backdrop.get(name).front) Backdrop.strip(q); } finally { ctx.restore(); Cam.mapH = was; } },
  // glide from one light to the next (call every frame with the light of the place the camera is in)
  light(st, to) { const a = st._lk || (st._lk = Object.assign({}, LUMEN_BASE, to)), k = st._lk0 === G.level ? 0.05 : 1; st._lk0 = G.level; for (const q in LUMEN_BASE) { const b = to[q] === undefined ? LUMEN_BASE[q] : to[q]; if (typeof b === 'number') a[q] += (b - a[q]) * k; else if (Array.isArray(b)) a[q] = a[q].map((v, i) => v + (b[i] - v) * k); else if (b && a[q]) a[q] = Brush.mix(a[q], b, k); else a[q] = b; } Lumen.look(a); },
  mist(c, w, y0, y1, col, a) { const g = c.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, rgbaOf(col, 0)); g.addColorStop(1, rgbaOf(col, a)); c.globalCompositeOperation = 'source-atop'; c.fillStyle = g; c.fillRect(0, y0, w, H); c.globalCompositeOperation = 'source-over'; }, // (only over what is painted: half clear paint shows a line where a layer begins again)
  // a waterfall that stands still, for the back of a scene: from (x, y) down h, w wide at the lip
  falls(c, x, y, w, h, K, seed = 1) {
    const R = Brush.rng(seed + 31), wd = u => w * 0.5 * (0.86 + 0.5 * u), P = Quill.path(g => { g.moveTo(x - wd(0), y); for (let i = 1; i <= 8; i++) g.lineTo(x - wd(i / 8) + R(-0.06, 0.06) * w, y + h * i / 8); for (let i = 8; i >= 0; i--) g.lineTo(x + wd(i / 8) + R(-0.06, 0.06) * w, y + h * i / 8); g.closePath(); }), g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, K.lite); g.addColorStop(0.5, hexOf(qMix(K.lite, K.foam, 0.5))); g.addColorStop(1, K.foam); c.save(); P.on(c); c.fillStyle = g; c.fill(); c.clip();
    const L = [[], [], []]; for (let i = 0; i < w * 1.5 + h / 12; i++) { const u = R(-0.96, 0.96), v = Math.pow(R(), 0.8) * 0.9, l = R(0.08, 0.3), q = []; for (let j = 0; j < 4; j++) { const V = Math.min(1, v + l * j / 3); q.push(x + u * wd(V), y + h * V); } L[i % 3].push(q); } const lw = clamp(w * 0.05, 0.6, 2); Quill.lines(c, L[0], lw, rgbaOf(K.mid, 0.75), { seed, smooth: true }); Quill.lines(c, L[1], lw * 1.2, K.foam, { seed: seed + 1, smooth: true }); Quill.lines(c, L[2], lw * 0.7, rgbaOf(K.line, 0.4), { seed: seed + 2, smooth: true }); c.restore();
    Quill.lines(c, [-1, 1].map(d => { const q = []; for (let i = 0; i <= 8; i++) q.push(x + d * wd(i / 8), y + h * i / 8); return q; }), clamp(w * 0.03, 0.6, 1.2), rgbaOf(K.line, 0.6), { smooth: true, seed }); for (let i = 0; i < 7; i++) { const q = i / 3 - 1, r = w * (0.34 - Math.abs(q) * 0.1) * R(0.8, 1.2), E = this.ell(x + q * w * 0.8, y + h - r * 0.4, r, r * 0.72); Quill.fill(c, E, K.foam); Quill.ink(c, E, clamp(w * 0.02, 0.5, 1), rgbaOf(K.line, 0.45), { seed: i, wob: 0.6 }); }
  },
  // a bridge of rope and planks a long way off, from post to post; s = how high its hand ropes are
  span(c, x0, y0, x1, y1, sag, s, seed = 1) {
    const f = (u, d = 0) => [x0 + (x1 - x0) * u, y0 + (y1 - y0) * u + sag * 4 * u * (1 - u) - d], ink = hexOf(Quill.inkOf('#6b5040', Quill.air)), n = Math.max(6, Math.round(Math.abs(x1 - x0) / clamp(s * 0.36, 2.4, 7))), L = [], B = [], q = d => { const o = []; for (let i = 0; i <= 12; i++) o.push(...f(i / 12, d)); return o; }; for (let i = 0; i <= n; i++) { const [x, y] = f(i / n); B.push([x - s * 0.13, y, x + s * 0.13, y]); if (i % 3 === 0) L.push([x, y, ...f(i / n, s * 0.62)]); } Quill.lines(c, [q(s * 0.62), q(0)], clamp(s * 0.05, 0.6, 1.4), ink, { smooth: true, a: 0, b: 0 }); Quill.lines(c, L, clamp(s * 0.035, 0.5, 1), ink, { a: 0, b: 0 }); Quill.lines(c, B, clamp(s * 0.11, 1, 3), '#94694a', { a: 0, b: 0, seed }); for (const [x, y] of [f(0), f(1)]) QB.beam(c, x, y + s * 0.2, x, y - s * 0.9, clamp(s * 0.14, 1.4, 4), '#6d5140', seed);
  },
  // paint with this much air in front of it, colours as they are
  at(air, fn) { return (c, w, h, R, p) => { const a = Quill.air, u = Quill.pure; Quill.air = air; Quill.pure = true; try { fn(c, w, h, R, p); } finally { Quill.air = a; Quill.pure = u; } }; },
  sky(stops, o) { return this.at(0, (c, w, h) => QB.sky(c, w, h, stops, o)); },
  // gulls that hang on the wind, n of them, round height y
  flock(t, n, y, s, v = 24) { for (let i = 0; i < n; i++) this.gullAt(((i * 233 + t * v * (0.8 + (i % 3) * 0.2) - (G.camX || 0) * 0.07) % 1240 + 1240) % 1240 - 140, y + (i * 53) % 120 + Math.sin(t * 0.8 + i * 2) * 9, s * (0.8 + (i % 3) * 0.24), t * (0.5 + (i % 2) * 0.12) + i * 1.7); },
  // distant land, one ridge behind the other, going down to the sea at both ends. list: [[where 0..1, half width, height, colour]]
  coast(c, w, y0, list, p, seed = 1) { list.forEach(([u, s, hh, col], j) => p(u * w, s + 20, X => { const R = Brush.rng(seed * 7 + j), f = x => { const v = Math.max(0, 1 - Math.pow((x - X) / s, 2)); return y0 - hh * Math.pow(v, 0.75) * (0.8 + 0.2 * Quill.n1(seed + j, (x - X) * 0.021) + 0.08 * Quill.n1(seed + j + 5, (x - X) * 0.08)); }, P = Quill.path(g => { g.moveTo(X - s, y0 + 1); for (let x = X - s; x <= X + s; x += 5) g.lineTo(x, f(x)); g.lineTo(X + s, y0 + 1); g.closePath(); }), ink = hexOf(Quill.inkOf(col, Quill.air)); c = Quill.cut(c, P); c.fillStyle = col; c.fillRect(X - s, y0 - hh * 1.3, s * 2, hh * 1.4); Quill.dabs(c, [X - s, y0 - hh * 1.1, s * 2, hh * 1.1], [hexOf(qMix(col, '#fff0cf', 0.4)), hexOf(qMix(col, '#3c4a58', 0.3)), col], Math.round(s / 2.4), { size: [20, 70], ang: 0.5, turn: 0.5, a: 0.4, seed: j + 3 }); const L = []; for (let i = 0; i < s / 4; i++) { const x = X + R(-0.92, 0.92) * s, y = f(x) + R(1, hh * 0.4), l = hh * R(0.08, 0.3); L.push([x, y, x - l * 0.3, y + l * 0.5, x - l * 0.44, y + l]); } Quill.lines(c, L, 0.8, rgbaOf(ink, 0.5), { smooth: true, seed: j }); Quill.hatch(c, [X - s, y0 - hh * 1.2, s * 2, hh * 1.2], { ang: 2.2, gap: 3.4, len: 10, w: 0.7, col: ink, a: 0.4, dens: (x, y) => clamp((f(x + 14) - f(x - 14)) * -0.05 + 0.1, 0, 0.7), seed: j }); c = Quill.glue(c); Quill.ink(c, P, 1, ink, { seed: j + 2, wob: 0.5 }); })); },
  // an old lighthouse on the ground at (x, y), h high
  lighthouse(c, x, y, h, o = {}) {
    const w = h * 0.13, P = Quill.path(g => { g.moveTo(x - w, y); g.lineTo(x - w * 0.66, y - h * 0.78); g.lineTo(x + w * 0.66, y - h * 0.78); g.lineTo(x + w, y); g.closePath(); }), ink = hexOf(Quill.inkOf('#c9b89a', Quill.air)), lw = clamp(h * 0.01, 0.7, 2); c.save(); P.on(c); c.clip(); QB.stones(c, x - w, y - h * 0.8, w * 2, h * 0.82, o.wall || '#d6c8ac', 4, { row: clamp(h * 0.05, 4, 13), round: 1, moss: 0.4 }); for (let i = 0; i < 2; i++) { c.fillStyle = rgbaOf('#9a4636', 0.62); c.fillRect(x - w, y - h * (0.62 - i * 0.32), w * 2, h * 0.16); } c.restore(); Quill.ink(c, P, lw * 1.2, ink, { seed: 3 });
    for (const v of [0.18, 0.46]) { c.fillStyle = '#2f2826'; c.fillRect(x - w * 0.1, y - h * v - h * 0.04, w * 0.26, h * 0.05); } const D = Quill.path(g => { g.moveTo(x - w * 0.3, y); g.lineTo(x - w * 0.3, y - h * 0.09); g.quadraticCurveTo(x, y - h * 0.14, x + w * 0.3, y - h * 0.09); g.lineTo(x + w * 0.3, y); g.closePath(); }); Quill.fill(c, D, '#4a3228'); Quill.ink(c, D, lw, ink, {});
    QB.beam(c, x - w * 1.05, y - h * 0.79, x + w * 1.05, y - h * 0.79, h * 0.03, '#5b4a40', 3); const R1 = []; for (let i = 0; i <= 6; i++) R1.push([x - w * 1.02 + w * 2.04 * i / 6, y - h * 0.8, x - w * 1.02 + w * 2.04 * i / 6, y - h * 0.86]); R1.push([x - w * 1.06, y - h * 0.86, x + w * 1.06, y - h * 0.86]); Quill.lines(c, R1, lw * 0.8, ink, { a: 0, b: 0 });
    const L = Quill.path(g => g.rect(x - w * 0.5, y - h * 0.91, w, h * 0.11)); Quill.fill(c, L, o.lit === false ? '#5c6468' : '#f2cf7c'); Quill.lines(c, [[x - w * 0.17, y - h * 0.91, x - w * 0.17, y - h * 0.8], [x + w * 0.17, y - h * 0.91, x + w * 0.17, y - h * 0.8]], lw * 0.8, ink, { a: 0, b: 0 }); Quill.ink(c, L, lw, ink, {}); const K = Quill.path(g => { g.moveTo(x - w * 0.72, y - h * 0.9); g.quadraticCurveTo(x - w * 0.4, y - h * 0.97, x, y - h); g.quadraticCurveTo(x + w * 0.4, y - h * 0.97, x + w * 0.72, y - h * 0.9); g.closePath(); }); Quill.form(c, K, '#8a4a3c', { w: lw, seed: 5 });
  },
  // a dock crane: post, jib and stay, its load hanging on the hook. s = height
  crane(c, x, y, s, load = 'crate') { const t = clamp(s * 0.08, 3, 11); QB.beam(c, x, y, x, y - s * 0.9, t, '#7a5a42', 3); QB.beam(c, x - s * 0.04, y - s * 0.55, x + s * 0.72, y - s, t * 0.8, '#8a6749', 5); QB.beam(c, x, y - s * 0.3, x + s * 0.26, y - s * 0.7, t * 0.6, '#6d5140', 7); Quill.lines(c, [[x, y - s * 0.9, x + s * 0.7, y - s], [x + s * 0.68, y - s * 0.98, x + s * 0.68, y - s * 0.52]], clamp(s * 0.016, 0.8, 2), '#33261f', { a: 0, b: 0 }); if (load === 'crate') QB.crate(c, x + s * 0.68, y - s * 0.52 + s * 0.24, s * 0.24, {}); else for (const d of [-1, 0, 1]) QB.barrel(c, x + s * 0.68 + d * s * 0.09, y - s * 0.52 + s * 0.22, s * 0.2, {}); QB.barrel(c, x - s * 0.22, y, s * 0.24, {}); },
  // a market stall: four posts, a striped awning, what it sells
  stall(c, x, y, s, col, seed = 1) { const R = Brush.rng(seed); for (const d of [-1, 1]) QB.beam(c, x + d * s * 0.42, y, x + d * s * 0.42, y - s * 0.72, clamp(s * 0.05, 1.6, 5), '#7a5a42', seed + d); QB.boards(c, x - s * 0.46, y - s * 0.3, s * 0.92, s * 0.14, '#94694a', seed, { row: s * 0.07, nails: 0 }); for (let i = 0; i < 12; i++) QB.ball(c, x - s * 0.38 + (i % 9) * s * 0.095, y - s * (0.34 + (i > 8 ? 0.06 : 0)), s * 0.045, R.pick(['#c2703a', '#d1a043', '#a3432f', '#7f8c3c']), i); const A = Quill.path(g => { g.moveTo(x - s * 0.44, y - s * 0.84); g.lineTo(x + s * 0.44, y - s * 0.84); g.lineTo(x + s * 0.58, y - s * 0.58); for (let i = 5; i >= 0; i--) g.quadraticCurveTo(x - s * 0.58 + (i + 0.5) * s * 1.16 / 6, y - s * 0.48, x - s * 0.58 + i * s * 1.16 / 6, y - s * 0.58); g.closePath(); }); Quill.fill(c, A, '#e6d8b8'); c.save(); A.on(c); c.clip(); c.fillStyle = col; for (let i = 0; i < 6; i += 2) { c.beginPath(); c.moveTo(x - s * 0.44 + i * s * 0.88 / 6, y - s * 0.86); c.lineTo(x - s * 0.44 + (i + 1) * s * 0.88 / 6, y - s * 0.86); c.lineTo(x - s * 0.58 + (i + 1) * s * 1.16 / 6, y - s * 0.4); c.lineTo(x - s * 0.58 + i * s * 1.16 / 6, y - s * 0.4); c.fill(); } c.restore(); Quill.shade(c, A, '#33261f', { a: 0.5 }); Quill.ink(c, A, clamp(s * 0.018, 0.8, 1.6), '#33261f', { seed }); },
  // a rowing boat on the water, s long
  dinghy(c, x, y, s, col = '#8a5f42', sea) { const P = Quill.path(g => { g.moveTo(x - s * 0.5, y - s * 0.17); g.quadraticCurveTo(x, y - s * 0.09, x + s * 0.54, y - s * 0.21); g.quadraticCurveTo(x + s * 0.44, y + s * 0.02, x + s * 0.3, y + s * 0.03); g.lineTo(x - s * 0.36, y + s * 0.03); g.quadraticCurveTo(x - s * 0.47, y, x - s * 0.5, y - s * 0.17); g.closePath(); }); c.save(); P.on(c); c.clip(); this.strakes(c, X => y - s * 0.17, () => y + s * 0.05, x - s * 0.55, x + s * 0.6, 4, col, 3); c.restore(); Quill.shade(c, P, '#2a1f1a', { a: 0.5 }); Quill.ink(c, P, clamp(s * 0.018, 0.8, 1.8), '#2a1f1a', { seed: 2 }); Quill.line(c, [x - s * 0.51, y - s * 0.18, x, y - s * 0.1, x + s * 0.55, y - s * 0.22], clamp(s * 0.03, 1, 3), '#c9a36c', { smooth: true, a: 0, b: 0 }); if (sea) this.wash(c, x, y + s * 0.01, s * 0.9, sea, 3); },
  // flags on a line that hangs between two posts one can see
  bunting(c, x0, y0, x1, y1, sag, s, cols = ['#a3432f', '#e0d0aa', '#5f7f7c', '#c9973f']) { const f = u => [x0 + (x1 - x0) * u, y0 + (y1 - y0) * u + sag * 4 * u * (1 - u)], n = Math.round(Math.hypot(x1 - x0, y1 - y0) / (s * 1.7)), q = []; for (let i = 0; i <= 12; i++) q.push(...f(i / 12)); Quill.line(c, q, clamp(s * 0.12, 0.7, 1.6), '#3b2c25', { smooth: true, a: 0, b: 0 }); for (let i = 1; i < n; i++) { const [x, y] = f(i / n), P = this.poly([x - s * 0.5, y, x + s * 0.5, y + (y1 - y0) / n * 0.4, x + s * 0.06, y + s * 1.15]); Quill.fill(c, P, cols[i % cols.length]); Quill.shade(c, P, '#2a1f1a', { a: 0.4, cross: false }); Quill.ink(c, P, clamp(s * 0.09, 0.6, 1.3), '#2a1f1a', { seed: i }); } },
  // rain that falls in slanted curtains out of the clouds
  squall(c, X, y0, y1, w, col, seed = 1) { const R = Brush.rng(seed + 3), L = [], g = c.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, rgbaOf(col, 0)); g.addColorStop(0.4, rgbaOf(col, 0.1)); g.addColorStop(1, rgbaOf(col, 0.05)); c.fillStyle = g; const k = (y1 - y0) * 0.26; for (let i = 0; i < 60; i++) { const a = X + (R() + R() + R() - 1.5) / 1.5 * w * 0.55, b = R(0.02, 0.12) * w; c.beginPath(); c.moveTo(a, y0); c.lineTo(a + b, y0); c.lineTo(a + b - k, y1); c.lineTo(a - k, y1); c.fill(); } for (let i = 0; i < w / 2.6; i++) { const x = X + R(-0.5, 0.5) * w, y = R(y0 + 20, y1 - 40), l = R(26, 80); L.push([x - k * (y - y0) / (y1 - y0), y, x - k * (y + l - y0) / (y1 - y0), y + l]); } Quill.lines(c, L, 0.8, rgbaOf(hexOf(qMix(col, '#dfe8ea', 0.5)), 0.5), { seed, a: 0.4, b: 0.5 }); },
});

/* ---------- 18-1 Runaway Ship ---------- */
// early in the morning: the old harbour town on its hill, the quay, ships that sleep with their sails rolled up
Backdrop.scene('rshipHarbor', {
  sky: SeaPen.sky([[0, '#6d97a8'], [0.3, '#a4bfbd'], [0.5, '#e3d9b8'], [0.62, '#f0cf9c'], [1, '#e9c48f']], { sun: [214, 150, 32, '#f7d58f'], seed: 5 }),
  clouds: { n: 7, y: [60, 190], w: [150, 340], speed: 6, par: 0.04, pal: { lite: '#fff3d8', mid: '#e9d3b6', dark: '#a89a9c' } },
  layers: [
    { par: 0.05, w: 1.6, paint: SeaPen.at(0.45, (c, w, h, R, p) => { SeaPen.far(c, w, h, 332, SeaPen.P.gold, 3, [w * 0.14, '#fff0c4', 50]); SeaPen.coast(c, w, 333, [[0.5, 330, 74, '#a9b1a4'], [0.12, 230, 52, '#b4b5a2'], [0.88, 250, 62, '#adb3a2']], p, 3); for (const [u, s, k] of [[0.3, 46, 'sloop'], [0.72, 58, 'brig'], [0.97, 40, 'galleon']]) p(u * w, s, X => SeaPen.ship(c, X, 344, s, { kind: k, seed: u * 90 | 0, wood: '#7d6a5c', sail: '#e6d6b8', sea: SeaPen.P.gold })); }) },
    { par: 0.15, w: 2, paint: SeaPen.at(0.16, (c, w, h, R, p) => {
      const f = Brush.ridge(4, w, 258, 60, 3), roofs = ['#a4563f', '#93503c', '#b0694a', '#8a5a4c'], walls = ['#e9dabb', '#dcc7a2', '#d9c4b4', '#cfd0c2', '#e4cf9c']; QB.hill(c, w, h, f, { top: '#98a268', bot: '#6f8256', rim: '#dcd79a', tex: 'grass', seed: 5 });
      for (let i = 0; i < 30; i++) { const x = R(0, w); p(x, 40, X => QB.tree(c, X, f(x) + R(2, 14), R(36, 66), { leaf: ['#7a8a4c', '#697f4a', '#8a9455'][i % 3], trunk: '#6b523e' }, i, i % 3 ? 'oak' : 'poplar')); }
      for (let j = 0; j < 5; j++) for (let i = 0; i < 24; i++) { const x = (i + 0.5 * (j & 1) + R(-0.2, 0.2)) / 24 * w, y = f(x) + 26 + j * 21 + R(-3, 3); if (y > 356) continue; const s = R(34, 48) + j * 5; p(x, 46, X => { if ((i + j) % 4 === 3) QB.tree(c, X + s * 0.6, y + 2, s * 1.1, { leaf: '#6f8046', trunk: '#5d4636' }, i * 3 + j, 'poplar'); QB.house(c, X, y, s, { wall: R.pick(walls), roof: R.pick(roofs) }, i * 5 + j); }); }
      p(w * 0.32, 70, X => { const y = f(w * 0.32) + 30, s = 74, wl = '#dccfb2', P = Quill.path(g => g.rect(X - 15, y - s * 1.24, 30, s * 1.24)); QB.house(c, X + 34, y + 4, 62, { wall: wl, roof: '#7c5a4c', chimney: 0 }, 4); QB.stones(c, X - 15, y - s * 1.24, 30, s * 1.24, wl, 5, { row: 7, round: 1 }); Quill.ink(c, P, 1.3, '#4b4038', { seed: 2 }); QB.pane(c, X, y - s * 1.02, 11, 16, '#4b4a4c', '#6b5a48', 3, 1); const K = SeaPen.poly([X - 20, y - s * 1.23, X, y - s * 1.94, X + 20, y - s * 1.23]); QB.tiles(c, K, y - s * 1.94, y - s * 1.23, X - 20, X + 20, 6, '#8a4c3c', 3); Quill.ink(c, K, 1.3, '#3f2c26', { seed: 4 }); Quill.lines(c, [[X, y - s * 1.92, X, y - s * 2.14], [X - 5, y - s * 2.06, X + 5, y - s * 2.06]], 1.6, '#3f2c26', { a: 0, b: 0 }); });
      p(w * 0.74, 80, X => QB.windmill(c, X, f(w * 0.74) + 8, 108, {}, 0.5)); p(w * 0.03, 60, X => SeaPen.lighthouse(c, X, f(w * 0.03) + 6, 118)); SeaPen.mist(c, w, 296, 372, '#ecd3a4', 0.5);
    }) },
    { par: 0.32, w: 2.1, paint: SeaPen.at(0.04, (c, w, h, R, p) => {
      const y0 = 352, S = SeaPen.P.day; // ships lie behind the quay wall; on it cranes, stalls, warehouses, posts with a line of flags
      for (const [u, s, k, o] of [[0.13, 300, 'galleon', { wood: '#74523c', band: '#8f3a30' }], [0.45, 240, 'brig', { wood: '#5f5148' }], [0.79, 330, 'galleon', { wood: '#805a3c', band: '#4f6a66' }], [0.985, 170, 'sloop', {}]]) p(u * w, s * 0.7, X => SeaPen.ship(c, X, y0 + 12, s, Object.assign({ kind: k, seed: u * 40 | 0, furl: k === 'sloop' ? 0 : 1, bare: k === 'sloop', foam: false }, o)));
      QB.stones(c, 0, y0, w, 40, '#a09280', 6, { row: 12, moss: 1 }); QB.beam(c, -4, y0 - 1, w + 4, y0 - 1, 9, '#c0b094', 4);
      const post = (X, hh) => QB.beam(c, X, y0 - 2, X, y0 - hh, 5, '#6d5140', X | 0), P = [0.02, 0.2, 0.36, 0.58, 0.72, 0.9]; P.forEach((u, i) => { p(u * w, 6, X => post(X, 92)); const v = P[(i + 1) % P.length] + (i === P.length - 1 ? 1 : 0); if (i % 2 === 0) p((u + v) / 2 * w, (v - u) * w / 2, X => SeaPen.bunting(c, X - (v - u) * w / 2, y0 - 88, X + (v - u) * w / 2, y0 - 88, 26, 9)); });
      p(0.29 * w, 90, X => SeaPen.crane(c, X, y0 - 3, 112)); p(0.66 * w, 90, X => SeaPen.crane(c, X, y0 - 3, 120, 'kegs')); for (const [u, s, col] of [[0.085, 66, '#a3432f'], [0.41, 70, '#5f7f7c'], [0.53, 62, '#c08a3a'], [0.86, 68, '#a3432f']]) p(u * w, 50, X => SeaPen.stall(c, X, y0 - 3, s, col, u * 30 | 0));
      for (let i = 0; i < 16; i++) { const x = R(0, w), k = i % 3; p(x, 30, X => (k === 0 ? QB.barrel(c, X, y0 - 4, R(22, 28), {}) : k === 1 ? QB.crate(c, X, y0 - 4, R(20, 28), {}) : SeaPen.coil(c, X, y0 - 4, 13))); } for (let x = 40; x < w; x += 118) { const B = Quill.path(g => { g.moveTo(x - 4, y0 - 4); g.lineTo(x - 5, y0 - 13); g.quadraticCurveTo(x, y0 - 18, x + 5, y0 - 13); g.lineTo(x + 4, y0 - 4); g.closePath(); }); Quill.form(c, B, '#4a4542', { w: 1.1, seed: x }); }
      for (const [u, s] of [[0.24, 74], [0.62, 84], [0.93, 70]]) p(u * w, 60, X => SeaPen.dinghy(c, X, y0 + 38, s, ['#8a5f42', '#6f7a70', '#94523f'][u * 10 % 3 | 0], S)); c.fillStyle = S.mid; c.fillRect(0, y0 + 44, w, h);
    }) },
  ],
  live(t, k) { if (k === 0) SeaPen.flock(t, 6, 96, 24); },
});
// the open sea at noon: a bank of cloud along the horizon, a smoking mountain, sails far away
Backdrop.scene('rshipSea', {
  sky: SeaPen.sky([[0, '#4f8aa6'], [0.3, '#84b2ba'], [0.52, '#cfdcc8'], [1, '#e6e2c6']], { sun: [716, 92, 30, '#fbe6ac'], seed: 6 }),
  clouds: { n: 6, y: [60, 170], w: [140, 320], speed: 9, par: 0.05, pal: { lite: '#fffaea', mid: '#dfe4da', dark: '#96aab4' } },
  layers: [
    { par: 0.03, w: 1.7, paint: SeaPen.at(0.42, (c, w, h, R, p) => { for (let i = 0; i < 7; i++) p((i + R(0.1, 0.9)) / 7 * w, 240, X => QB.cloud(c, X, 338 - (i % 2) * 10, R(230, 360), { lite: '#fff8e6', mid: '#d9ded4', dark: '#a3b4ba' }, i * 4 + 1)); SeaPen.far(c, w, h, 332, SeaPen.P.open, 5, [w * 0.44, '#fff6d2', 46]); }) },
    { par: 0.08, w: 1.9, paint: SeaPen.at(0.3, (c, w, h, R, p) => {
      p(w * 0.62, 190, X => { const P = Quill.path(g => { g.moveTo(X - 176, 342); g.bezierCurveTo(X - 90, 322, X - 56, 268, X - 32, 222); g.lineTo(X - 18, 228); g.lineTo(X - 4, 221); g.lineTo(X + 12, 229); g.lineTo(X + 26, 222); g.bezierCurveTo(X + 52, 268, X + 92, 322, X + 178, 342); g.closePath(); }); SeaPen.rock(c, P, { col: '#8c8c88', seed: 4, wet: 0, bed: 40, w: 220 }); const L = [[X + 6, 230, X + 14, 262, X + 2, 292, X + 10, 316]]; Quill.lines(c, L, 5, rgbaOf('#b8623e', 0.6), { smooth: true }); Quill.lines(c, L, 2, rgbaOf('#efb469', 0.8), { smooth: true }); for (let i = 0; i < 26; i++) { const d = R(-1, 1), x = X + d * 160; QB.tree(c, x, 342 + R(-10, 0) - (1 - Math.abs(d)) * 6, R(12, 22), { leaf: '#6f8568', trunk: '#6d6250' }, i, i % 3 ? 'oak' : 'palm'); } SeaPen.wash(c, X, 343, 360, SeaPen.P.open, 3, 0, 1); });
      for (const [u, s, hh] of [[0.14, 250, 46], [0.44, 170, 30], [0.86, 290, 52]]) p(u * w, s * 0.6, X => SeaPen.isle(c, X, 343, s, { seed: u * 30 | 0, h: hh, leaf: '#7f9268', col: '#9a9484', palms: 6, tall: 0.8, sea: SeaPen.P.open }));
      for (const [u, s, k, fl] of [[0.29, 78, 'galleon', 1], [0.745, 60, 'sloop', 0], [0.985, 88, 'brig', 0]]) p(u * w, s, X => SeaPen.ship(c, X, 350, s, { kind: k, seed: u * 90 | 0, flip: fl, wood: '#6f5a4c', stripe: k === 'galleon' ? '#a4584a' : null, sea: SeaPen.P.open }));
    }) },
  ],
  live(t, k, at) { if (k === 0) SeaPen.flock(t, 5, 100, 22); if (k === 1) { const q = at(W * 1.9 * 0.62 - 2, 220); if (q.on) for (let i = 0; i < 6; i++) { const u = (t * 0.05 + i / 6) % 1; QWater.foam(q.x + Math.sin(u * 5 + i) * 6 + u * 70, q.y - u * 120, 10 + u * 30, i, SeaPen.SMOKE, 0.7 * Math.sin(Math.min(1, u * 5) * 1.57) * (1 - u)); } } },
});
SeaPen.SMOKE = { deep: '#6f6864', mid: '#8f8780', lite: '#b9b0a4', foam: '#dcd3c2', line: '#4a4440' };
SeaPen.coil = (c, x, y, r, col = '#b99a6a') => { for (let i = 0; i < 4; i++) SeaPen.cable(c, [x - r, y - 2 - i * r * 0.26, x - r * 0.5, y + r * 0.2 - i * r * 0.26, x + r * 0.5, y + r * 0.2 - i * r * 0.26, x + r, y - 2 - i * r * 0.26], clamp(r * 0.28, 2, 6), col, i + 2); };
// Cannon Cliffs in the gold of the late afternoon: needles and gates of rock, one behind the other
Backdrop.scene('rshipStacks', {
  sky: SeaPen.sky([[0, '#5f8794'], [0.28, '#a9b9a6'], [0.5, '#ecd29a'], [0.64, '#e9ad6e'], [1, '#e0b183']], { sun: [250, 214, 40, '#f8d184'], seed: 8 }),
  clouds: { n: 7, y: [50, 210], w: [150, 360], speed: 7, par: 0.04, pal: { lite: '#fff0cd', mid: '#e8c9a0', dark: '#a98a86' } },
  layers: [
    { par: 0.05, w: 1.7, paint: SeaPen.at(0.46, (c, w, h, R, p) => { SeaPen.far(c, w, h, 332, SeaPen.P.gold, 6, [w * 0.155, '#fff2c8', 46]); for (let i = 0; i < 10; i++) { const x = (i + R(0.15, 0.85)) / 10 * w, s = R(50, 104), hh = R(70, 190); p(x, s, X => SeaPen.stack(c, X, 338, s, hh, { col: '#c0a288', leaf: '#9aa274', seed: i + 2, haze: '#ecca98', sea: SeaPen.P.gold })); } }) },
    { par: 0.16, w: 1.9, paint: SeaPen.at(0.2, (c, w, h, R, p) => {
      for (const [u, s, hh, g] of [[0.1, 230, 230, 1], [0.32, 96, 176, 0], [0.4, 60, 96, 0], [0.56, 170, 276, 0], [0.665, 64, 130, 0], [0.8, 250, 210, 1], [0.95, 84, 150, 0]]) p(u * w, s * 0.8, X => { const o = { col: '#ab8263', leaf: '#83904f', seed: u * 50 | 0, haze: '#e0b183', sea: SeaPen.P.gold }; if (g) SeaPen.gate(c, X, 366, s, hh, o); else SeaPen.stack(c, X, 366, s, hh, o); });
      p(w * 0.56, 90, X => { const y = 366 - 276 * 1.03; QB.stones(c, X - 30, y - 34, 62, 38, '#b39a80', 4, { row: 9 }); for (let i = 0; i < 5; i++) QB.stones(c, X - 32 + i * 14, y - 43, 9, 10, '#bda488', i, { row: 9, moss: 0 }); Quill.ink(c, Quill.path(g => g.rect(X - 30, y - 34, 62, 38)), 1.2, '#4b382c', { seed: 3 }); Quill.lines(c, [[X, y - 40, X, y - 84]], 2, '#4b382c', { a: 0, b: 0 }); SeaPen.flag(c, X, y - 84, 26, 12, '#33302f', 2); });
      p(w * 0.32, 60, X => { for (let i = 0; i < 3; i++) QB.tree(c, X - 26 + i * 24, 366 - 180 + Math.abs(i - 1) * 6, 34 + (i % 2) * 14, { leaf: '#76844a', trunk: '#6d5140' }, i + 3, 'palm'); }); SeaPen.mist(c, w, 318, 400, '#efc995', 0.55);
    }) },
  ],
  live(t, k) { if (k === 0) SeaPen.flock(t, 6, 90, 22); },
});
// the gale: the moon between torn clouds, curtains of rain, the sea in mountains
Backdrop.scene('rshipGale', {
  sky: SeaPen.sky([[0, '#141c2c'], [0.3, '#2b3d4e'], [0.52, '#506a72'], [0.64, '#83948c'], [1, '#7f918c']], { moon: [706, 96, 34, '#dfe4d8'], seed: 11 }),
  clouds: { n: 13, y: [20, 230], w: [260, 560], speed: 40, par: 0.06, pal: { lite: '#8b9aa0', mid: '#44545f', dark: '#1a2430' } },
  layers: [
    { par: 0.05, w: 1.6, paint: SeaPen.at(0.34, (c, w, h, R, p) => { for (let i = 0; i < 5; i++) { const x = (i + R(0.2, 0.8)) / 5 * w; p(x, 190, X => SeaPen.squall(c, X, 120, 338, 230, '#2f414e', i)); } SeaPen.far(c, w, h, 334, SeaPen.P.gale, 7, [w * 0.46, '#e6ecdf', 40]); for (const [u, s, hh] of [[0.2, 90, 150], [0.27, 54, 92], [0.8, 110, 120]]) p(u * w, s, X => SeaPen.stack(c, X, 342, s, hh, { col: '#4c565a', leaf: null, seed: u * 60 | 0, haze: '#6f8486', sea: SeaPen.P.gale })); }) },
    { par: 0.13, w: 1.8, paint: SeaPen.at(0.12, (c, w, h, R, p) => { // great rollers a long way off
      const cv = document.createElement('canvas'); cv.width = Math.ceil(w); cv.height = 230; const q = cv.getContext('2d'); SeaPen.strip(q, w, 230, SeaPen.P.gale, 9, { rows: [[10, 100, 6], [32, 210, 26], [66, 260, 30], [108, 300, 30], [160, 340, 30]], foam: 1, lace: 0.6 }); void p; void R; c.drawImage(cv, 0, 330); }) },
  ],
});
// the morning after: the home cove with its village on stilts, everything washed clean
Backdrop.scene('rshipDawn', {
  sky: SeaPen.sky([[0, '#5d86a0'], [0.26, '#9fb8b8'], [0.44, '#efd6ae'], [0.58, '#eeb183'], [1, '#e8c093']], { sun: [600, 262, 46, '#fbdc98'], seed: 12 }),
  clouds: { n: 8, y: [60, 240], w: [170, 420], speed: 8, par: 0.05, pal: { lite: '#fff3d8', mid: '#efcfb0', dark: '#ae8f92' } },
  layers: [
    { par: 0.05, w: 1.6, paint: SeaPen.at(0.44, (c, w, h, R, p) => { SeaPen.far(c, w, h, 333, SeaPen.P.dawn, 8, [w * 0.39, '#fff2c8', 60]); SeaPen.coast(c, w, 334, [[0.16, 200, 66, '#a9a79c'], [0.62, 260, 84, '#a2a598'], [0.9, 170, 52, '#b0aa9a']], p, 6); for (const [u, s] of [[0.36, 44], [0.78, 60]]) p(u * w, s, X => SeaPen.ship(c, X, 344, s, { kind: 'sloop', seed: u * 70 | 0, wood: '#7a6656', sea: SeaPen.P.dawn })); }) },
    { par: 0.2, w: 1.9, paint: SeaPen.at(0.1, (c, w, h, R, p) => {
      for (const [u, s, hh] of [[0.2, 560, 96], [0.7, 640, 116]]) p(u * w, s * 0.55, X => { const q = 372; SeaPen.isle(c, X, q, s, { seed: u * 20 | 0, h: hh, leaf: '#7d8c4c', col: '#a08a74', palms: 11, tall: 0.62, sea: SeaPen.P.dawn }); for (let i = 0; i < 6; i++) SeaPen.shack(c, X + (i - 2.5) * s * 0.12, q - 2 + (i % 2) * 4, 38 + (i * 7) % 18, (i + (u > 0.5 ? 1 : 0)) % 4, i + 3, { leg: 16 + (i % 3) * 6, lamp: 1 }); });
      p(w * 0.455, 110, X => { SeaPen.stack(c, X, 374, 120, 74, { col: '#a08a74', leaf: '#83904f', seed: 5, flat: 1, sea: SeaPen.P.dawn }); SeaPen.lighthouse(c, X, 302, 132, {}); }); for (const [u, s] of [[0.36, 60], [0.53, 52], [0.93, 64]]) p(u * w, s, X => SeaPen.dinghy(c, X, 384, s, '#8a5f42', SeaPen.P.dawn));
    }) },
  ],
  live(t, k) { if (k === 0) SeaPen.flock(t, 7, 100, 24); },
});

/* ---------- 18-2 Grapple & Zip ---------- */
// Lookout Cliffs in the morning: tall stacks of sandstone in the sea, waterfalls, huts on their tops with bridges in between
Backdrop.scene('gzCliffs', {
  sky: SeaPen.sky([[0, '#4f8dab'], [0.32, '#8dbcc2'], [0.54, '#dbe3cb'], [1, '#efe3c0']], { sun: [742, 104, 32, '#fbe8b4'], seed: 16 }),
  clouds: { n: 8, y: [50, 230], w: [140, 360], speed: 8, par: 0.05, pal: { lite: '#fffbec', mid: '#e6e6d8', dark: '#9db0b6' } },
  layers: [
    { par: 0.05, w: 1.7, paint: SeaPen.at(0.46, (c, w, h, R, p) => { SeaPen.far(c, w, h, 338, SeaPen.P.day, 13, [w * 0.45, '#fff6d6', 54]); SeaPen.coast(c, w, 339, [[0.3, 300, 58, '#a9b5a6'], [0.84, 340, 70, '#a4b1a4']], p, 8); for (let i = 0; i < 9; i++) { const x = (i + R(0.15, 0.85)) / 9 * w, s = R(44, 96), hh = R(70, 180); p(x, s, X => SeaPen.stack(c, X, 344, s, hh, { col: '#c4ab8c', leaf: '#94a475', seed: i + 40, haze: '#d6ddcb', sea: SeaPen.P.day })); } }) },
    { par: 0.15, w: 2, paint: SeaPen.at(0.2, (c, w, h, R, p) => {
      const A = [[0.06, 150, 236], [0.22, 96, 170], [0.37, 190, 284], [0.56, 120, 210], [0.7, 210, 262], [0.89, 130, 226]], Y = 378, K = SeaPen.P.day; p(w * 0.5, 0, X => SeaPen.gate(c, X - w * 0.04, Y - 8, 130, 116, { col: '#b8997a', leaf: '#8a9a58', seed: 9, haze: '#d6ddcb', sea: K }));
      for (const [i, [u, s, hh]] of A.entries()) p(u * w, s * 0.8, X => { for (let j = 0; j < 3; j++) if ((i + j) % 2) QB.tree(c, X + (j - 1) * s * 0.3, Y - hh + 4, R(34, 58), { leaf: '#7d9150', trunk: '#75593f' }, i * 3 + j, 'palm'); SeaPen.stack(c, X, Y, s, hh, { col: '#b5906c', leaf: '#83964f', seed: i + 21, haze: '#d9d8bc', flat: 1, sea: K }); if (i % 2 === 0) SeaPen.falls(c, X + s * 0.2, Y - hh + 2, s * 0.13, hh - 2, K, i); const m = s > 140 ? 2 : 1; for (let j = 0; j < m; j++) SeaPen.shack(c, X + (m > 1 ? (j - 0.5) * s * 0.5 : -s * 0.12), Y - hh + 3, clamp(s * 0.26, 30, 46), (i + j) % 4, i * 2 + j, { leg: 8 }); });
      for (const [a, b] of [[0, 1], [2, 3], [4, 5]]) { const [u0, s0, h0] = A[a], [u1, s1, h1] = A[b]; p((u0 + u1) / 2 * w, (u1 - u0) * w / 2, X => { const d = (u1 - u0) * w / 2; SeaPen.span(c, X - d + s0 * 0.44, Y - h0 + 2, X + d - s1 * 0.44, Y - h1 + 2, 26, 17, a); }); } SeaPen.mist(c, w, 330, 430, '#dfe6d6', 0.5);
    }) },
  ],
  live(t, k) { if (k === 0) SeaPen.flock(t, 7, 100, 24); },
});
// the fleet lies at anchor in the bay, late in the day: a fort on its rock, sails, boats that go from ship to ship
Backdrop.scene('gzFleet', {
  sky: SeaPen.sky([[0, '#4f7f98'], [0.3, '#93b3b0'], [0.52, '#eadcae'], [0.66, '#efc58c'], [1, '#e6bd8c']], { sun: [736, 178, 40, '#fbdf9c'], seed: 18 }),
  clouds: { n: 8, y: [40, 220], w: [160, 400], speed: 9, par: 0.05, pal: { lite: '#fff4d8', mid: '#eed7b2', dark: '#a9998f' } },
  layers: [
    { par: 0.05, w: 1.7, paint: SeaPen.at(0.52, (c, w, h, R, p) => {
      SeaPen.far(c, w, h, 336, SeaPen.P.gold, 15, [w * 0.45, '#fff2c8', 60]); SeaPen.coast(c, w, 337, [[0.16, 300, 86, '#b2ab92'], [0.42, 220, 54, '#bcb296'], [0.86, 320, 94, '#aea98f']], p, 11);
      p(w * 0.66, 110, X => { const o = { col: '#b39a80', leaf: '#93965c', seed: 8, haze: '#ebcf9c', flat: 1, sea: SeaPen.P.gold }; SeaPen.stack(c, X, 344, 170, 66, o); const S = (a, b, d, e, n) => { QB.stones(c, X + a, 280 - b, d, e, '#b6a084', n, { row: 7, round: 1 }); Quill.ink(c, Quill.path(g => g.rect(X + a, 280 - b, d, e)), 0.9, '#6b5444', { seed: n }); }; S(-62, 34, 124, 36, 3); S(-74, 60, 30, 62, 4); S(46, 52, 28, 54, 5); S(-14, 78, 32, 80, 6); for (const [a, b] of [[-59, 60], [60, 52], [2, 78]]) { Quill.line(c, [X + a, 280 - b, X + a, 280 - b - 24], 1.3, '#5b463a', { a: 0, b: 0 }); SeaPen.flag(c, X + a, 280 - b - 24, 15, 7, '#8f3a30', a); } });
      for (let i = 0; i < 9; i++) { const u = (i + 0.4) / 9; if (Math.abs(u - 0.66) < 0.07) continue; p(u * w, 60, X => SeaPen.ship(c, X, 345, 44 + (i * 17) % 34, { kind: ['galleon', 'brig', 'sloop'][i % 3], seed: i + 3, wood: '#806a58', sail: '#ead9b6', furl: i % 3 === 1 ? 1 : 0, sea: SeaPen.P.gold })); } }) },
    { par: 0.13, w: 2, paint: SeaPen.at(0.38, (c, w, h, R, p) => { const K = SeaPen.P.gold; for (const [i, [u, s, k, o]] of [[0.09, 170, 'galleon', { wood: '#7a5a44', stripe: '#a4584a' }], [0.27, 120, 'brig', { wood: '#66564c', furl: 1 }], [0.44, 190, 'galleon', { wood: '#7d6046', band: '#6f8078' }], [0.62, 96, 'sloop', { wood: '#7a5a44' }], [0.76, 176, 'galleon', { wood: '#6d5444', sail: '#d8c39a', flip: 1 }], [0.92, 130, 'brig', { wood: '#74604e' }]].entries()) p(u * w, s * 0.7, X => SeaPen.ship(c, X, 358, s, Object.assign({ kind: k, seed: i + 12, sea: K }, o))); for (const u of [0.18, 0.35, 0.53, 0.69, 0.985]) p(u * w, 30, X => SeaPen.dinghy(c, X, 366, 34, '#7d5a42', K)); SeaPen.mist(c, w, 320, 420, '#efd09a', 0.3); }) },
  ],
  live(t, k) { if (k === 0) SeaPen.flock(t, 8, 100, 22); },
});
// Rattlebone Canyon: red walls, arches the wind has cut, old bridges high up between them, the river a silver thread below
Backdrop.scene('gzCanyon', {
  sky: SeaPen.sky([[0, '#6b8f9c'], [0.28, '#b4bca4'], [0.5, '#eed6a2'], [0.68, '#e8b27c'], [1, '#dba176']], { sun: [322, 226, 40, '#fbdf9e'], seed: 21 }),
  clouds: { n: 6, y: [50, 190], w: [160, 380], speed: 6, par: 0.04, pal: { lite: '#fff0d0', mid: '#ebcda6', dark: '#ab8c84' } },
  layers: [
    { par: 0.05, w: 1.7, paint: SeaPen.at(0.5, (c, w, h, R, p) => { for (let i = 0; i < 8; i++) { const x = (i + R(0.2, 0.8)) / 8 * w, s = R(120, 260), hh = R(210, 330); p(x, s * 0.7, X => SeaPen.stack(c, X, 556, s, hh, { col: '#c08e70', leaf: '#a8a06c', seed: i + 60, haze: '#eabc8c', flat: 1, wet: 0 })); } SeaPen.mist(c, w, 300, 500, '#ecc08e', 0.8); }) },
    { par: 0.13, w: 2, paint: SeaPen.at(0.24, (c, w, h, R, p) => {
      const A = [[0.07, 230, 380], [0.25, 110, 290], [0.42, 260, 400], [0.62, 130, 330], [0.79, 240, 372], [0.95, 96, 300]], Y = 566; p(w * 0.525, 130, X => SeaPen.gate(c, X, Y, 190, 300, { col: '#ad7456', leaf: '#8f8f50', seed: 5, haze: '#e2ac7c', wet: 0 }));
      for (const [i, [u, s, hh]] of A.entries()) p(u * w, s * 0.7, X => { for (let j = 0; j < 4; j++) QB.tree(c, X + (j - 1.5) * s * 0.22, Y - hh + 5, R(34, 62), { leaf: ['#7f8646', '#6f7c46'][j & 1], trunk: '#6b4a3a' }, i * 4 + j, j % 3 ? 'pine' : 'cypress'); SeaPen.stack(c, X, Y, s, hh, { col: '#a86e52', leaf: '#8c8c4a', seed: i + 71, haze: '#e2ac7c', flat: 1, wet: 0 }); if (i % 2 === 0) SeaPen.shack(c, X + s * 0.1, Y - hh + 3, 40, i ? 1 : 0, i + 4, { leg: 6 }); });
      for (const [a, b] of [[0, 1], [3, 4]]) { const [u0, s0, h0] = A[a], [u1, s1, h1] = A[b]; p((u0 + u1) / 2 * w, (u1 - u0) * w / 2, X => { const d = (u1 - u0) * w / 2; SeaPen.span(c, X - d + s0 * 0.42, Y - h0 + 2, X + d - s1 * 0.42, Y - h1 + 2, 30, 18, a); }); } SeaPen.mist(c, w, 380, 540, '#e6b382', 0.75);
    }) },
  ],
  live(t, k) { if (k === 0) SeaPen.flock(t, 5, 110, 24); },
});
// inside the hill: a cavern as big as a church, light through the cracks in its roof, an old ship on the lake at its bottom
Backdrop.scene('gzCave', {
  sky: SeaPen.at(0, (c, w, h, R) => {
    const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#131a22'); g.addColorStop(0.45, '#26343a'); g.addColorStop(0.75, '#33443f'); g.addColorStop(1, '#1b2629'); c.fillStyle = g; c.fillRect(0, 0, w, h); Quill.dabs(c, [0, 0, w, h], ['#2f4044', '#1a242c', '#3d4c46', '#223036'], 240, { size: [60, 190], ang: 1.2, turn: 0.6, a: 0.3, seed: 4 });
    const L = [], M = []; for (let i = 0; i < 120; i++) { let x = R(0, w), y = R(0, 420); const q = [x, y]; for (let j = 0; j < 4; j++) { x += R(-9, 9); y += R(12, 36); q.push(x, y); } (i % 4 ? L : M).push(q); } Quill.lines(c, L, 1, 'rgba(10,14,20,0.6)', { seed: 3 }); Quill.lines(c, M, 2.2, 'rgba(8,12,18,0.7)', { seed: 5 });
    for (const [x, d] of [[210, 60], [560, 34], [812, 76]]) { const q = c.createLinearGradient(x, 0, x - 60, 440); q.addColorStop(0, 'rgba(236,226,178,0.44)'); q.addColorStop(1, 'rgba(220,214,170,0)'); c.fillStyle = q; for (let i = 0; i < 5; i++) { const a = x + R(-0.5, 0.5) * d, b = R(6, 22); c.beginPath(); c.moveTo(a, -4); c.lineTo(a + b, -4); c.lineTo(a + b * 2.4 - 80, 450); c.lineTo(a - b - 110, 450); c.fill(); } Quill.fill(c, SeaPen.blob([x - d * 0.5, -4, x - d * 0.2, 10, x + d * 0.1, 5, x + d * 0.6, -4]), '#f0e6bc'); }
  }),
  layers: [
    { par: 0.07, w: 1.7, paint: SeaPen.at(0.34, (c, w, h, R, p) => {
      const K = SeaPen.P.kraken; SeaPen.far(c, w, h, 408, K, 21, [w * 0.24, '#e8e2ba', 60]); const pl = (X, s, sd) => { const P = Quill.path(g => { g.moveTo(X - s * 0.8, -10); g.quadraticCurveTo(X - s * 0.3, 120, X - s * 0.26, 220); g.quadraticCurveTo(X - s * 0.3, 330, X - s * 0.66, 416); g.lineTo(X + s * 0.66, 416); g.quadraticCurveTo(X + s * 0.3, 320, X + s * 0.24, 210); g.quadraticCurveTo(X + s * 0.32, 110, X + s * 0.86, -10); g.closePath(); }); SeaPen.rock(c, P, { col: '#4a5a58', seed: sd, haze: '#33443f', wet: 0.1, bed: 34 }); SeaPen.wash(c, X, 416, s * 1.4, K, sd, 0, 1); }; for (const [u, s] of [[0.06, 90], [0.4, 120], [0.72, 84], [0.93, 110]]) p(u * w, s, X => pl(X, s, u * 50 | 0));
      p(w * 0.57, 120, X => { SeaPen.ship(c, X, 424, 200, { kind: 'galleon', seed: 5, broken: 1, torn: 0.8, sail: '#8d8a72', wood: '#4d4238', band: '#6a6248', trim: '#8a7448', lit: false, flag: false, sea: K, tilt: -0.06 }); });
      for (let i = 0; i < 26; i++) { const x = R(0, w), l = R(24, 120), b = R(7, 18); p(x, 20, X => { const P = SeaPen.poly([X - b, -6, X - b * 0.3, l * 0.6, X, l, X + b * 0.4, l * 0.5, X + b, -6]); Quill.form(c, P, '#3f4e4e', { w: 1, seed: i, ang: 1.5 }); }); }
    }) },
    { par: 0.18, w: 1.9, paint: SeaPen.at(0.12, (c, w, h, R, p) => { // ledges with the powder on them, under lamps
      for (const [i, [u, s, y]] of [[0.12, 220, 418], [0.38, 150, 452], [0.6, 240, 432], [0.86, 180, 446]].entries()) p(u * w, s * 0.6, X => {
        SeaPen.stack(c, X, 566, s, 566 - y, { col: '#51605a', leaf: null, seed: i + 80, wet: 0, flat: 1, over: 0.3 }); const n = Math.floor(s / 34); for (let j = 0; j < n; j++) QB.barrel(c, X - s * 0.36 + j * 32, y + 1, 30, { wood: '#7a4436' }); for (let j = 0; j < n - 2; j++) QB.barrel(c, X - s * 0.36 + 16 + j * 32, y - 28, 30, { wood: '#84503a' }); QB.beam(c, X + s * 0.42, y + 3, X + s * 0.42, y - 92, 6, '#5a463a', i); QB.beam(c, X + s * 0.42, y - 90, X + s * 0.24, y - 90, 5, '#5a463a', i + 1); SeaPen.hung(c, X + s * 0.26, y - 88, 17); for (let j = 0; j < 3; j++) SeaPen.crystal(c, X + s * (0.2 + j * 0.13), y + 3, 22 + j * 7 % 13, ['#6fb0a4', '#8fbfa0'][j & 1], j + i); });
      for (let i = 0; i < 12; i++) { const x = R(0, w), l = R(50, 170), b = R(16, 38); p(x, 40, X => { const P = SeaPen.poly([X - b, -6, X - b * 0.5, l * 0.36, X - b * 0.2, l * 0.7, X, l, X + b * 0.3, l * 0.56, X + b * 0.6, l * 0.3, X + b, -6]); Quill.form(c, P, '#3a4746', { w: 1.4, seed: i + 5, ang: 1.5, shade: 0.7 }); }); }
    }) },
  ],
  live(t, k, at) { if (k === 1) for (const [u, s, y] of [[0.12, 220, 418], [0.38, 150, 452], [0.6, 240, 432], [0.86, 180, 446]]) { const q = at(W * 1.9 * u + s * 0.26, y - 68); if (!q.on) continue; const g = ctx.globalAlpha; ctx.globalAlpha = g * (0.34 + 0.05 * Math.sin(t * 7 + u * 30)); ctx.drawImage(softPuff('#f2bd6a'), q.x - 80, q.y - 80, 160, 160); ctx.globalAlpha = g; } },
});
// evening over the sea, seen from high up: cloud banks lit from below, needles of rock far down
Backdrop.scene('gzDusk', {
  sky: SeaPen.sky([[0, '#4a5f7d'], [0.26, '#8a8390'], [0.46, '#d9a08a'], [0.6, '#eeb27c'], [1, '#e2a274']], { sun: [604, 306, 46, '#fbd48c'], seed: 24 }),
  clouds: { n: 10, y: [50, 270], w: [180, 460], speed: 16, par: 0.06, pal: { lite: '#ffe9c6', mid: '#e2aa90', dark: '#8a6a7c' } },
  layers: [
    { par: 0.04, w: 1.7, paint: SeaPen.at(0.44, (c, w, h, R, p) => { SeaPen.far(c, w, h, 372, SeaPen.P.dawn, 25, [w * 0.37, '#ffe8b4', 70]); SeaPen.coast(c, w, 373, [[0.14, 260, 46, '#a08684'], [0.7, 300, 62, '#997f80']], p, 14); for (let i = 0; i < 7; i++) { const x = (i + R(0.2, 0.8)) / 7 * w, s = R(20, 44), hh = R(40, 120); p(x, s, X => SeaPen.stack(c, X, 380, s, hh, { col: '#9a7a74', leaf: null, seed: i + 90, haze: '#dca484', sea: SeaPen.P.dawn })); } }) },
    { par: 0.12, w: 1.9, paint: SeaPen.at(0.2, (c, w, h, R, p) => { for (const [i, [u, s, hh]] of [[0.1, 60, 190], [0.3, 90, 140], [0.52, 54, 230], [0.7, 120, 160], [0.9, 66, 200]].entries()) p(u * w, s, X => { if (i % 2) for (let j = 0; j < 3; j++) QB.tree(c, X + (j - 1) * 20, 446 - hh + 4, 34 + j * 8, { leaf: '#5f6a4c', trunk: '#4f3f38' }, i + j, 'pine'); SeaPen.stack(c, X, 446, s, hh, { col: '#86625e', leaf: i % 2 ? '#6a7050' : null, seed: i + 100, haze: '#d9a080', sea: SeaPen.P.dawn }); }); for (const [u, s] of [[0.2, 70], [0.61, 58]]) p(u * w, s, X => SeaPen.ship(c, X, 452, s, { kind: u < 0.5 ? 'brig' : 'sloop', seed: 4, wood: '#6a4f48', sail: '#ecc9a4', sea: SeaPen.P.dawn })); }) },
  ],
  live(t, k) { if (k === 0) SeaPen.flock(t, 6, 130, 22, 40); },
});
// the graveyard of ships under the moon: broken hulls on their reefs, a lamp here and there
Backdrop.scene('gzWreck', {
  sky: SeaPen.sky([[0, '#18243a'], [0.3, '#30455a'], [0.5, '#64727a'], [0.62, '#a98a80'], [1, '#8c7a78']], { moon: [236, 112, 32, '#eee6d0'], seed: 27 }),
  clouds: { n: 9, y: [50, 260], w: [180, 440], speed: 10, par: 0.05, pal: { lite: '#a9b0b0', mid: '#626f7c', dark: '#2c394c' } },
  layers: [
    { par: 0.05, w: 1.7, paint: SeaPen.at(0.4, (c, w, h, R, p) => {
      const K = SeaPen.P.gale; SeaPen.far(c, w, h, 338, K, 28, [w * 0.145, '#e9e6d2', 54]); SeaPen.coast(c, w, 339, [[0.4, 260, 60, '#566068'], [0.86, 320, 84, '#4f5a64']], p, 17); for (let i = 0; i < 8; i++) { const x = (i + R(0.2, 0.8)) / 8 * w, s = R(30, 80), hh = R(30, 130); p(x, s, X => SeaPen.stack(c, X, 344, s, hh, { col: '#5d6264', leaf: null, seed: i + 110, haze: '#7e8080', sea: K })); }
      for (const [u, s, a] of [[0.12, 90, 0.14], [0.33, 76, -0.2], [0.56, 100, 0.1], [0.77, 84, -0.12], [0.95, 70, 0.2]]) p(u * w, s, X => SeaPen.ship(c, X, 347, s, { kind: s > 80 ? 'galleon' : 'brig', seed: u * 40 | 0, broken: 1, bare: 1, wood: '#4d4a4a', lit: false, flag: false, tilt: a, sea: K })); }) },
    { par: 0.14, w: 2, paint: SeaPen.at(0.18, (c, w, h, R, p) => {
      const K = SeaPen.P.gale; for (const [i, [u, s, a, k]] of [[0.1, 210, 0.13, 'galleon'], [0.34, 150, -0.17, 'brig'], [0.6, 240, -0.09, 'galleon'], [0.85, 170, 0.16, 'brig']].entries()) p(u * w, s * 0.7, X => { SeaPen.ship(c, X, 372, s, { kind: k, seed: i + 30, broken: i % 2, torn: 0.7, sail: '#a9a08c', wood: '#574a42', band: '#7a6a4e', trim: '#8f7a50', lit: i === 2, flag: false, tilt: a, foam: false }); SeaPen.stack(c, X - s * 0.26, 380, s * 0.4, s * 0.16, { col: '#565a5a', leaf: null, seed: i + 5, sea: K }); SeaPen.stack(c, X + s * 0.3, 380, s * 0.34, s * 0.12, { col: '#565a5a', leaf: null, seed: i + 8, sea: K }); });
      p(w * 0.475, 60, X => { SeaPen.stack(c, X, 380, 76, 60, { col: '#5d6264', leaf: '#53604c', seed: 5, flat: 1, sea: K }); SeaPen.lighthouse(c, X, 322, 108, { wall: '#9a968a' }); }); SeaPen.mist(c, w, 320, 430, '#6f7a80', 0.4);
    }) },
  ],
  live(t, k, at) { if (k === 0) SeaPen.flock(t, 4, 130, 20); if (k === 1) { const q = at(W * 2 * 0.475, 322 - 108 * 0.86); if (q.on) { const g = ctx.globalAlpha; ctx.globalAlpha = g * (0.34 + 0.16 * Math.sin(t * 1.4)); ctx.drawImage(softPuff('#f6dc9c'), q.x - 40, q.y - 40, 80, 80); ctx.globalAlpha = g; } } },
});

/* ---------- 18-3 Tide Pool Dig ---------- */
// low tide before noon: wet sand as far as the bay goes, boats that lie on their sides, an island village behind
Backdrop.scene('tpShore', {
  sky: SeaPen.sky([[0, '#5f97ac'], [0.3, '#9cc4c0'], [0.52, '#e2e6c8'], [1, '#f2e2b8']], { sun: [742, 96, 32, '#fdeebc'], seed: 31 }),
  clouds: { n: 7, y: [50, 210], w: [150, 370], speed: 7, par: 0.05, pal: { lite: '#fffbe8', mid: '#eae5d2', dark: '#a6b3b2' } },
  layers: [
    { par: 0.05, w: 1.7, paint: SeaPen.at(0.46, (c, w, h, R, p) => {
      const K = SeaPen.P.day; SeaPen.far(c, w, h, 336, K, 33, [w * 0.45, '#fff6d6', 56]); SeaPen.coast(c, w, 337, [[0.2, 320, 66, '#a9b8a6'], [0.62, 260, 48, '#b2bda8'], [0.92, 280, 74, '#a5b3a2']], p, 19); for (let i = 0; i < 7; i++) { const x = (i + R(0.15, 0.85)) / 7 * w, s = R(40, 84), hh = R(50, 150); p(x, s, X => SeaPen.stack(c, X, 342, s, hh, { col: '#c2a988', leaf: '#93a272', seed: i + 130, haze: '#dde4c8', sea: K })); }
      for (const [u, s, k] of [[0.12, 54, 'galleon'], [0.47, 38, 'sloop'], [0.76, 60, 'brig']]) p(u * w, s, X => SeaPen.ship(c, X, 346, s, { kind: k, seed: u * 60 | 0, wood: '#8a7462', sail: '#efe2c4', sea: K })); }) },
    { par: 0.14, w: 2, paint: SeaPen.at(0.2, (c, w, h, R, p) => {
      const K = SeaPen.P.day; for (const [u, s, hh, n] of [[0.1, 330, 54, 7], [0.46, 250, 40, 5], [0.79, 380, 62, 9]]) p(u * w, s * 0.6, X => { SeaPen.isle(c, X, 372, s, { h: hh, palms: n, col: '#a89070', leaf: '#82954e', seed: n + 3, sea: K, tall: 0.8 }); for (let i = 0; i < 3; i++) SeaPen.shack(c, X + (i - 1) * s * 0.2, 372 - hh * (0.3 - (i & 1) * 0.12), 36 + i * 3, [0, 1, 3][(i + n) % 3], i + n, { leg: 10 }); });
      p(w * 0.29, 90, X => SeaPen.gate(c, X, 380, 150, 128, { col: '#b8997a', leaf: '#8a9a58', seed: 14, haze: '#e2e2c4', sea: K })); p(w * 0.63, 70, X => { SeaPen.stack(c, X, 380, 104, 34, { col: '#a8937a', leaf: '#82954e', seed: 23, flat: 1, sea: K }); SeaPen.lighthouse(c, X, 348, 132, {}); });
      // the flats: banks of wet sand with the sky in what the tide has left behind
      const g = c.createLinearGradient(0, 384, 0, h); g.addColorStop(0, '#c9b78f'); g.addColorStop(0.3, '#bfa679'); g.addColorStop(1, '#a88b60'); c.fillStyle = g; c.beginPath(); c.moveTo(0, h); for (let x = 0; x <= w; x += 8) c.lineTo(x, 392 + Math.sin(x / w * 6.283 * 3) * 4 + Math.sin(x / w * 6.283 * 7 + 1) * 2.4); c.lineTo(w, h); c.fill(); const L = [], M = []; for (let i = 0; i < 240; i++) { const x = R(0, w), y = 398 + Math.pow(R(), 1.3) * (h - 398), l = R(14, 60); (i % 3 ? L : M).push([x, y, x + l * 0.5, y + R(-2, 0), x + l, y + 1]); } Quill.lines(c, L, 1, 'rgba(96,70,48,0.42)', { smooth: true, seed: 5 }); Quill.lines(c, M, 1.6, 'rgba(255,244,212,0.6)', { smooth: true, seed: 6 });
      for (let i = 0; i < 11; i++) { const x = (i + R(0.2, 0.8)) / 11 * w, y = R(408, 470), s = R(50, 130); p(x, s, X => { const P = SeaPen.blob([X - s * 0.5, y, X - s * 0.2, y - s * 0.07, X + s * 0.16, y - s * 0.05, X + s * 0.5, y + 2, X + s * 0.1, y + s * 0.08, X - s * 0.24, y + s * 0.07]); Quill.fill(c, P, '#a9c6c0'); Quill.fill(c, SeaPen.blob([X - s * 0.4, y + 1, X, y - s * 0.02, X + s * 0.42, y + 3, X, y + s * 0.06]), '#d2dfcc'); Quill.ink(c, P, 1, '#7d6648', { seed: i }); }); }
      for (const [i, [u, s, a, col]] of [[0.2, 92, 0.16, '#8a5f42'], [0.38, 70, -0.14, '#6f7f7a'], [0.7, 104, 0.12, '#9a5a40'], [0.93, 80, -0.18, '#7a5a44']].entries()) p(u * w, s, X => { const y = 408 + i % 2 * 12; c.save(); c.translate(X, y); c.fillStyle = 'rgba(70,48,40,0.35)'; c.beginPath(); c.ellipse(0, 3, s * 0.56, 5, 0, 0, 6.3); c.fill(); c.rotate(a); SeaPen.dinghy(c, 0, 0, s, col); c.restore(); });
      SeaPen.mist(c, w, 330, 430, '#eae8cc', 0.36);
    }) },
  ],
  live(t, k) { if (k === 0) SeaPen.flock(t, 8, 100, 24); },
});
// the cave under the wreck: pillars the sea has worn, light that falls down a hole, still water
Backdrop.scene('tpGrotto', {
  sky: SeaPen.at(0, (c, w, h, R) => {
    const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#101c24'); g.addColorStop(0.5, '#23424a'); g.addColorStop(0.78, '#386059'); g.addColorStop(1, '#1a2e32'); c.fillStyle = g; c.fillRect(0, 0, w, h); Quill.dabs(c, [0, 0, w, h], ['#2c4c52', '#16262e', '#42655c', '#20383e'], 260, { size: [60, 190], ang: 1.3, turn: 0.5, a: 0.3, seed: 6 });
    const L = [], M = []; for (let i = 0; i < 130; i++) { let x = R(0, w), y = R(-20, 420); const q = [x, y]; for (let j = 0; j < 4; j++) { x += R(-10, 10); y += R(12, 38); q.push(x, y); } (i % 4 ? L : M).push(q); } Quill.lines(c, L, 1, 'rgba(8,16,22,0.6)', { seed: 3 }); Quill.lines(c, M, 2.2, 'rgba(6,14,20,0.7)', { seed: 5 });
  }),
  layers: [
    { par: 0.07, w: 1.7, paint: SeaPen.at(0.34, (c, w, h, R, p) => {
      const K = SeaPen.P.kraken; SeaPen.far(c, w, h, 404, K, 35, [w * 0.52, '#d8ecd2', 70]); const pl = (X, s, sd) => { const P = Quill.path(g => { g.moveTo(X - s * 0.9, -10); g.quadraticCurveTo(X - s * 0.3, 90, X - s * 0.24, 230); g.quadraticCurveTo(X - s * 0.3, 340, X - s * 0.7, 414); g.lineTo(X + s * 0.7, 414); g.quadraticCurveTo(X + s * 0.32, 330, X + s * 0.26, 200); g.quadraticCurveTo(X + s * 0.34, 90, X + s * 0.96, -10); g.closePath(); }); SeaPen.rock(c, P, { col: '#48635f', seed: sd, haze: '#2e4f50', wet: 0.12, bed: 30 }); SeaPen.wash(c, X, 414, s * 1.5, K, sd, 0, 1); }; for (const [u, s] of [[0.05, 110], [0.23, 80], [0.4, 130], [0.68, 96], [0.86, 124]]) p(u * w, s, X => pl(X, s, u * 60 | 0));
      p(w * 0.54, 150, X => { for (let i = 0; i < 6; i++) { const a = X + R(-46, 40), b = R(8, 22), q = c.createLinearGradient(0, 0, 0, 410); q.addColorStop(0, 'rgba(226,240,206,0.36)'); q.addColorStop(1, 'rgba(206,232,206,0.03)'); c.fillStyle = q; c.beginPath(); c.moveTo(a, -4); c.lineTo(a + b, -4); c.lineTo(a + b * 2.2 - 50, 410); c.lineTo(a - b - 66, 410); c.fill(); } });
      for (let i = 0; i < 30; i++) { const x = R(0, w), l = R(24, 130), b = R(7, 18); p(x, 20, X => Quill.form(c, SeaPen.poly([X - b, -6, X - b * 0.3, l * 0.6, X, l, X + b * 0.4, l * 0.5, X + b, -6]), '#3b5553', { w: 1, seed: i, ang: 1.5 })); } }) },
    { par: 0.18, w: 1.9, paint: SeaPen.at(0.12, (c, w, h, R, p) => {
      for (const [i, [u, s, y]] of [[0.1, 260, 440], [0.34, 170, 462], [0.6, 300, 446], [0.87, 210, 456]].entries()) p(u * w, s * 0.6, X => { SeaPen.stack(c, X, 566, s, 566 - y, { col: '#4e6a64', leaf: null, seed: i + 140, wet: 0, flat: 1, over: 0.3 }); for (let j = 0; j < 4; j++) { const l = R(24, 62), b = R(12, 20), a = X + (j - 1.5) * s * 0.2; Quill.form(c, SeaPen.blob([a - b, y + 10, a - b * 0.7, y - l * 0.3, a - b * 0.3, y - l * 0.8, a, y - l, a + b * 0.34, y - l * 0.74, a + b * 0.74, y - l * 0.24, a + b, y + 10]), '#527069', { w: 1.2, seed: i * 4 + j, ang: 1.5, shade: 0.5 }); } if (i % 2 === 0) SeaPen.hoard(c, X + s * 0.1, y + 4, s * 0.4, 24, i + 3); });
      for (let i = 0; i < 13; i++) { const x = R(0, w), l = R(50, 190), b = R(16, 40); p(x, 40, X => Quill.form(c, SeaPen.poly([X - b, -6, X - b * 0.5, l * 0.36, X - b * 0.2, l * 0.7, X, l, X + b * 0.3, l * 0.56, X + b * 0.6, l * 0.3, X + b, -6]), '#334c4b', { w: 1.4, seed: i + 5, ang: 1.5, shade: 0.7 })); } }) },
  ],
  live(t, k) { if (k !== 0) return; for (let i = 0; i < 26; i++) { const x = (i * 97 + t * 5 * (1 + i % 3)) % 960, y = 120 + (i * 61) % 300 + Math.sin(t * 0.7 + i) * 12; ctx.globalAlpha = 0.22 + 0.2 * Math.sin(t * 1.3 + i * 2); ctx.fillStyle = '#e2f0cc'; ctx.beginPath(); ctx.arc(x, y, 1.2 + i % 3 * 0.5, 0, 6.3); ctx.fill(); } ctx.globalAlpha = 1; },
});
// sundown: the sun half in the sea, islands dark against it, Skull Rock and a ship that waits for her crew
Backdrop.scene('tpSunset', {
  sky: SeaPen.sky([[0, '#3f5a78'], [0.24, '#7f8290'], [0.44, '#d49a84'], [0.58, '#f0b277'], [1, '#eab07a']], { sun: [560, 322, 54, '#ffdf98'], seed: 37 }),
  clouds: { n: 9, y: [50, 240], w: [170, 430], speed: 8, par: 0.05, pal: { lite: '#ffe6bc', mid: '#e5ab8c', dark: '#87687a' } },
  layers: [
    { par: 0.05, w: 1.7, paint: SeaPen.at(0.44, (c, w, h, R, p) => {
      const K = SeaPen.P.dusk; SeaPen.far(c, w, h, 344, K, 39, [w * 0.343, '#ffe6ac', 80]); SeaPen.coast(c, w, 345, [[0.1, 260, 58, '#a08080'], [0.66, 330, 74, '#957478'], [0.93, 220, 50, '#a58580']], p, 23); for (let i = 0; i < 6; i++) { const x = (i + R(0.2, 0.8)) / 6 * w, s = R(34, 74), hh = R(40, 130); if (Math.abs(x / w - 0.343) < 0.06) continue; p(x, s, X => SeaPen.stack(c, X, 350, s, hh, { col: '#9a7672', leaf: '#7d7a62', seed: i + 150, haze: '#e6ac84', sea: K })); } }) },
    { par: 0.14, w: 2, paint: SeaPen.at(0.2, (c, w, h, R, p) => {
      const K = SeaPen.P.dusk; for (const [u, s, hh, n] of [[0.1, 340, 58, 8], [0.52, 210, 34, 4], [0.9, 300, 50, 7]]) p(u * w, s * 0.6, X => { SeaPen.isle(c, X, 380, s, { h: hh, palms: n, col: '#7d625a', leaf: '#5f6a48', sand: '#d9a87c', seed: n + 7, sea: K, tall: 0.9 }); if (n > 4) for (let i = 0; i < 2; i++) SeaPen.shack(c, X + (i - 0.5) * s * 0.3, 380 - hh * 0.26, 38, i ? 1 : 0, i + n, { leg: 10, wall: '#80604e', roof: '#6a4238' }); });
      // Skull Rock: a stack with a flat top, and what wind and waves have made of the boulder on it
      p(w * 0.72, 130, X => { SeaPen.stack(c, X, 388, 210, 62, { col: '#80645e', leaf: null, seed: 9, flat: 1, haze: '#dc9f7c', sea: K }); c.save(); c.translate(X, 330); const P = SeaPen.blob([-66, 0, -70, -26, -88, -58, -78, -112, -34, -142, 22, -144, 70, -118, 86, -66, 70, -28, 62, 0]); SeaPen.rock(c, P, { col: '#8a6a62', seed: 21, haze: '#dc9f7c', wet: 0, bed: 22 }); for (const Q of [SeaPen.blob([-50, -58, -40, -86, -14, -82, -10, -54, -30, -42]), SeaPen.blob([14, -56, 22, -84, 52, -80, 56, -56, 36, -42]), SeaPen.poly([0, -50, 11, -26, 1, -31, -10, -25])]) { Quill.fill(c, Q, '#4d3a44'); Quill.ink(c, Q, 1.3, '#38282f', { seed: 4 }); } const L = []; for (let i = -4; i < 5; i++) L.push([i * 12, -17, i * 11.6, -1]); L.push([-52, -18, 0, -15, 54, -18]); Quill.lines(c, L, 1.4, '#4b3840', { seed: 7, wob: 0.6 }); c.restore(); });
      p(w * 0.32, 120, X => SeaPen.ship(c, X, 392, 210, { kind: 'galleon', seed: 6, wood: '#6a4a42', sail: '#ecc79c', trim: '#c9995a', furl: 1, sea: K })); for (const u of [0.24, 0.43, 0.6]) p(u * w, 30, X => SeaPen.dinghy(c, X, 402, 40, '#6a4c40', K)); SeaPen.mist(c, w, 330, 430, '#eeb487', 0.32);
    }) },
  ],
  live(t, k) { if (k === 0) SeaPen.flock(t, 7, 120, 22); },
});

/* ---------- 18-4 Plank Duel ---------- */
Object.assign(SeaPen, {
  // an old sea fort on a headland, w wide, its foot in the sea at y: slope, walls with their guns, a keep and two watch towers
  fort(c, x, y, w, o = {}) {
    const k = w / 100, col = o.col || '#b7a183', sd = o.seed || 3, K = o.sea || this.P.day, ink = hexOf(Quill.inkOf(col, Quill.air)), lw = clamp(k * 0.5, 0.7, 1.6), flag = o.flag || '#8f3a30';
    this.stack(c, x, y, w * 1.24, w * 0.24, { col: o.rock || '#9c8c74', leaf: o.leaf || '#7f8f56', seed: sd, haze: o.haze, flat: 1, sea: K }); y -= w * 0.23;
    const wall = (x0, h, ww, n, row = 5) => { const P = this.poly([x + (x0 - ww * 0.03) * k, y, x + (x0 + ww * 0.03) * k, y - h * k, x + (x0 + ww * 0.97) * k, y - h * k, x + (x0 + ww * 1.03) * k, y]); c.save(); P.on(c); c.clip(); QB.stones(c, x + (x0 - ww * 0.04) * k, y - h * k, ww * 1.08 * k, h * k, col, sd + n, { row: clamp(row * k, 4, 12), round: 1, moss: 0.3 }); const g = c.createLinearGradient(x + x0 * k, 0, x + (x0 + ww) * k, 0); g.addColorStop(0, rgbaOf('#3a2c30', 0.34)); g.addColorStop(0.6, rgbaOf('#3a2c30', 0)); g.addColorStop(1, rgbaOf('#fff0c8', 0.16)); c.fillStyle = g; c.fillRect(x + (x0 - 4) * k, y - h * k, (ww + 8) * k, h * k); c.restore(); Quill.ink(c, P, lw, ink, { seed: sd + n }); const m = Math.max(2, Math.round(ww / 7)); for (let i = 0; i < m; i++) { const X = x + (x0 + ww * (i + 0.2) / m) * k, Q = this.poly([X, y - h * k + 0.6, X, y - (h + 3.6) * k, X + ww / m * 0.6 * k, y - (h + 3.6) * k, X + ww / m * 0.6 * k, y - h * k + 0.6]); Quill.fill(c, Q, col); Quill.shade(c, Q, ink, { a: 0.4 }); Quill.ink(c, Q, lw * 0.8, ink, { seed: i }); } };
    const slit = (X, Y, s = 1) => { c.fillStyle = o.lit ? '#f2c46c' : ink; c.fillRect(x + (X - 0.9 * s) * k, y - (Y + 1.6 * s) * k, 1.8 * s * k, 3.2 * s * k); }, pole = (X, Y, h) => { Quill.line(c, [x + X * k, y - Y * k, x + X * k, y - (Y + h) * k], clamp(k * 0.6, 0.8, 2), ink, { a: 0, b: 0 }); this.flag(c, x + X * k, y - (Y + h) * k, 11 * k, 5 * k, flag, X + 30 | 0); };
    wall(-14, 44, 30, 2); for (const [a, b] of [[-6, 32], [6, 32], [-6, 20], [6, 20]]) slit(a, b, 1.3); pole(0, 47, 17); wall(-46, 18, 92, 1, 4.4); for (let i = 0; i < 6; i++) { const X = x + (-34 + i * 13.6) * k, Y = y - 9 * k; c.fillStyle = '#2c2426'; c.fillRect(X - 2.4 * k, Y - 2.2 * k, 4.8 * k, 4.2 * k); Quill.line(c, [X, Y, X + 1.6 * k, Y + 2.6 * k], 1.9 * k, '#3c3a3e', { a: 0, b: 0 }); } wall(-56, 32, 19, 4); slit(-46.5, 22); pole(-46.5, 35, 12); wall(38, 28, 18, 5); slit(47, 18); pole(47, 31, 11);
  },
  // a rope of water that hangs from the clouds down to the sea
  spout(c, x, y0, y1, w, col, foam, seed = 1) { const n = 14, P = [], L = [], f = u => x + Math.sin(u * 4.6 + seed) * w * 0.5 * (0.4 + u) + (u - 0.5) * w * 0.7, r = u => w * (0.62 * Math.pow(1 - u, 2.2) + 0.09 + 0.07 * u); for (let i = 0; i <= n; i++) P.push(f(i / n) - r(i / n), y0 + (y1 - y0) * i / n); for (let i = n; i >= 0; i--) P.push(f(i / n) + r(i / n), y0 + (y1 - y0) * i / n); const Q = this.poly(P), g = c.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, rgbaOf(col, 0)); g.addColorStop(0.24, rgbaOf(col, 0.85)); g.addColorStop(1, col); Quill.fill(c, Q, g); for (let i = 3; i < 34; i++) { const u = i / 34, a = r(u); L.push([f(u) - a, y0 + (y1 - y0) * u, f(u), y0 + (y1 - y0) * (u + 0.03), f(u) + a, y0 + (y1 - y0) * (u - 0.004)]); } Quill.lines(c, L, 0.9, rgbaOf(foam, 0.4), { smooth: true, seed }); for (let i = 0; i < 9; i++) { const E = this.ell(x + (i - 4) * w * 0.12 + w * 0.3, y1 - w * 0.04 * (4 - Math.abs(i - 4)), w * 0.12, w * 0.08); Quill.fill(c, E, foam); Quill.ink(c, E, 0.7, rgbaOf(col, 0.8), { seed: i }); } },
});
// high noon over the bay of the old fort: the town on its hill, boats at anchor, great white clouds
Backdrop.scene('pdNoon', {
  sky: SeaPen.sky([[0, '#3f86a8'], [0.3, '#79b3bf'], [0.54, '#c4dccb'], [1, '#e8e6c8']], { sun: [690, 74, 30, '#fff0be'], seed: 41 }),
  clouds: { n: 8, y: [60, 210], w: [170, 430], speed: 9, par: 0.05, pal: { lite: '#fffbec', mid: '#dfe6dc', dark: '#94aab4' } },
  layers: [
    { par: 0.05, w: 1.7, paint: SeaPen.at(0.42, (c, w, h, R, p) => {
      const K = SeaPen.P.day; for (let i = 0; i < 6; i++) p((i + R(0.1, 0.9)) / 6 * w, 220, X => QB.cloud(c, X, 344 - (i % 2) * 12, R(220, 340), { lite: '#fffaea', mid: '#d6dfd6', dark: '#a0b4ba' }, i * 5 + 2)); SeaPen.far(c, w, h, 336, K, 45, [w * 0.42, '#fffbe0', 50]); SeaPen.coast(c, w, 337, [[0.18, 300, 74, '#8fa697'], [0.56, 240, 50, '#9bb0a2'], [0.88, 320, 92, '#8aa293']], p, 31);
      p(w * 0.9, 220, X => { for (let i = 0; i < 16; i++) { const d = R(-1, 1), H1 = 60 * (1 - d * d), x = X + d * 130, y = 336 - R(2, Math.max(6, H1)), s = R(8, 15); Quill.fill(c, SeaPen.poly([x - s / 2, y, x - s / 2, y - s * 0.8, x + s / 2, y - s * 0.8, x + s / 2, y]), R.pick(['#e6d8ba', '#dcc9a6', '#efe4ca'])); Quill.fill(c, SeaPen.poly([x - s * 0.62, y - s * 0.76, x, y - s * 1.3, x + s * 0.62, y - s * 0.76]), R.pick(['#b4705a', '#a8806a', '#8c7868'])); } });
      for (const [u, s, k] of [[0.08, 56, 'brig'], [0.35, 70, 'galleon'], [0.7, 48, 'sloop']]) p(u * w, s, X => SeaPen.ship(c, X, 345, s, { kind: k, seed: u * 50 | 0, wood: '#7a6454', sea: K, furl: u < 0.1 })); }) },
    { par: 0.12, w: 1.9, paint: SeaPen.at(0.2, (c, w, h, R, p) => {
      const K = SeaPen.P.day; p(w * 0.2, 170, X => SeaPen.fort(c, X, 366, 230, { seed: 5, haze: '#d5dcc6', sea: K })); p(w * 0.45, 150, X => SeaPen.isle(c, X, 366, 250, { h: 40, palms: 8, seed: 12, leaf: '#75894a', col: '#9c8a70', sea: K })); p(w * 0.74, 170, X => { SeaPen.gate(c, X, 368, 250, 150, { col: '#a3957c', leaf: '#7d8f50', seed: 7, haze: '#d5dcc6', sea: K }); for (let i = 0; i < 4; i++) QB.tree(c, X - 96 + i * 52, 368 - 146 + (i % 2) * 4, 32 + (i % 3) * 9, { leaf: '#6f8646', trunk: '#7a6049' }, i + 6, 'palm'); }); p(w * 0.93, 60, X => SeaPen.stack(c, X, 366, 70, 120, { col: '#a3957c', leaf: '#7d8f50', seed: 9, haze: '#d5dcc6', sea: K }));
      for (const u of [0.33, 0.58, 0.63]) p(u * w, 30, X => SeaPen.dinghy(c, X, 374, 36, '#80583f', K)); }) },
  ],
  live(t, k) { if (k === 0) SeaPen.flock(t, 7, 90, 22); },
});
// the late afternoon: the sun goes down behind needles and gates of rock
Backdrop.scene('pdGold', {
  sky: SeaPen.sky([[0, '#5a8494'], [0.26, '#a8b8a0'], [0.48, '#efd394'], [0.62, '#eda962'], [1, '#dfa374']], { sun: [318, 288, 48, '#ffe6a0'], seed: 44 }),
  clouds: { n: 9, y: [50, 240], w: [170, 430], speed: 9, par: 0.05, pal: { lite: '#fff0c4', mid: '#ecc592', dark: '#a68378' } },
  layers: [
    { par: 0.05, w: 1.7, paint: SeaPen.at(0.44, (c, w, h, R, p) => { const K = SeaPen.P.gold; SeaPen.far(c, w, h, 338, K, 47, [w * 0.195, '#fff4c8', 80]); SeaPen.coast(c, w, 339, [[0.42, 280, 60, '#bb9a80'], [0.8, 340, 86, '#b39078']], p, 37); for (let i = 0; i < 9; i++) { const x = (i + R(0.2, 0.8)) / 9 * w, s = R(36, 84), hh = R(50, 170); if (Math.abs(x / w - 0.195) < 0.05) continue; p(x, s, X => SeaPen.stack(c, X, 345, s, hh, { col: '#b8967c', leaf: '#9a9a68', seed: i + 60, haze: '#efc488', sea: K })); } p(w * 0.3, 60, X => SeaPen.ship(c, X, 348, 74, { kind: 'galleon', seed: 9, wood: '#7a5e4c', sea: K })); }) },
    { par: 0.13, w: 1.9, paint: SeaPen.at(0.2, (c, w, h, R, p) => {
      const K = SeaPen.P.gold, o = (s, l = '#8a8a4c') => ({ col: '#a97f60', leaf: l, seed: s, haze: '#e6b27c', sea: K }); p(w * 0.12, 210, X => SeaPen.gate(c, X, 370, 280, 206, o(11))); p(w * 0.36, 80, X => SeaPen.stack(c, X, 370, 84, 150, o(12))); p(w * 0.405, 50, X => SeaPen.stack(c, X, 370, 50, 80, o(13, null))); p(w * 0.6, 160, X => { SeaPen.stack(c, X, 370, 190, 96, Object.assign(o(14), { flat: 1 })); SeaPen.shack(c, X - 34, 278, 52, 1, 5, { leg: 10, lamp: 1 }); SeaPen.shack(c, X + 26, 280, 44, 0, 8, { leg: 8, lamp: 1 }); QB.tree(c, X + 66, 280, 48, { leaf: '#7f8446', trunk: '#6d5140' }, 4, 'palm'); }); p(w * 0.85, 170, X => { SeaPen.stack(c, X - 62, 370, 110, 236, o(16)); SeaPen.stack(c, X + 72, 370, 88, 180, o(17)); SeaPen.span(c, X - 26, 370 - 200, X + 52, 370 - 170, 16, 34, 6); });
      p(w * 0.255, 60, X => SeaPen.ship(c, X, 374, 104, { kind: 'brig', seed: 14, wood: '#6d5142', broken: 1, bare: 1, tilt: 0.16, lit: false, flag: false, sea: K })); SeaPen.mist(c, w, 326, 410, '#f0bd82', 0.4); }) },
  ],
  live(t, k) { if (k === 0) SeaPen.flock(t, 7, 110, 22); },
});
// dusk: the lamps are lit along the coast, a lighthouse looks round, the first stars
Backdrop.scene('pdDusk', {
  sky: SeaPen.sky([[0, '#22344e'], [0.26, '#4b6076'], [0.46, '#a98a86'], [0.6, '#dd9c78'], [1, '#c88a72']], { moon: [724, 120, 26, '#efe6cc'], seed: 48 }),
  clouds: { n: 9, y: [50, 250], w: [170, 430], speed: 9, par: 0.05, pal: { lite: '#f0c0a0', mid: '#a88488', dark: '#4e566c' } },
  layers: [
    { par: 0.05, w: 1.7, paint: SeaPen.at(0.42, (c, w, h, R, p) => {
      const K = SeaPen.P.dusk; SeaPen.far(c, w, h, 338, K, 51, [w * 0.44, '#f6d8b0', 50]); SeaPen.coast(c, w, 339, [[0.12, 300, 80, '#76707c'], [0.62, 360, 104, '#6e6a78'], [0.94, 220, 60, '#7c7480']], p, 41); for (const u of [0.1, 0.62]) p(u * w, 260, X => { for (let i = 0; i < 26; i++) { const d = R(-1, 1), x = X + d * 210, y = 336 - R(2, 26 + 44 * (1 - d * d)); c.fillStyle = rgbaOf('#ffd58c', 0.28); c.beginPath(); c.arc(x, y, 3.4, 0, 6.3); c.fill(); c.fillStyle = '#ffe3a4'; c.fillRect(x - 1, y - 1.2, 2, 2.4); } }); }) },
    { par: 0.13, w: 1.9, paint: SeaPen.at(0.18, (c, w, h, R, p) => {
      const K = SeaPen.P.dusk, o = s => ({ col: '#6b5e62', leaf: '#5a6448', seed: s, haze: '#b88878', sea: K }); p(w * 0.24, 150, X => { SeaPen.stack(c, X, 372, 220, 84, Object.assign(o(21), { flat: 1 })); SeaPen.lighthouse(c, X - 26, 294, 170, { wall: '#c4b49c' }); SeaPen.shack(c, X + 54, 292, 50, 1, 6, { leg: 6, lamp: 1, wall: '#70564c', roof: '#5c3d38' }); });
      p(w * 0.55, 190, X => { SeaPen.isle(c, X, 374, 330, { h: 46, palms: 8, seed: 23, leaf: '#56644a', col: '#6c5b58', sand: '#c49c82', sea: K, tall: 0.8 }); for (let i = 0; i < 4; i++) SeaPen.shack(c, X - 84 + i * 56, 368 - (i % 2) * 6, 42 + (i % 3) * 6, i, i + 13, { leg: 14, lamp: 1, wall: '#6f554a', roof: '#5a3c38' }); }); p(w * 0.84, 100, X => SeaPen.gate(c, X, 374, 190, 150, o(25))); p(w * 0.4, 60, X => SeaPen.ship(c, X, 378, 110, { kind: 'brig', seed: 17, wood: '#584440', sail: '#d8b094', furl: 1, lit: true, sea: K })); SeaPen.mist(c, w, 330, 420, '#c88f7a', 0.3); }) },
  ],
  live(t, k, at) { if (k === 0) SeaPen.flock(t, 4, 130, 20); if (k === 1) { const q = at(W * 1.9 * 0.24 - 26, 294 - 170 * 0.86); if (q.on) { const g = ctx.globalAlpha; ctx.save(); ctx.globalAlpha = g * (0.4 + 0.12 * Math.sin(t * 1.4)); ctx.drawImage(softPuff('#ffe0a0'), q.x - 60, q.y - 60, 120, 120); const a = Math.sin(t * 0.5), l = 330 * a; if (Math.abs(a) > 0.1) { const b = ctx.createLinearGradient(q.x, 0, q.x + l, 0); b.addColorStop(0, 'rgba(255,232,176,0.4)'); b.addColorStop(1, 'rgba(255,232,176,0)'); ctx.globalAlpha = g; ctx.fillStyle = b; ctx.beginPath(); ctx.moveTo(q.x, q.y - 3); ctx.lineTo(q.x + l, q.y - 34); ctx.lineTo(q.x + l, q.y + 30); ctx.lineTo(q.x, q.y + 3); ctx.fill(); } ctx.restore(); } } },
});
// night, and half the fleet burns
Backdrop.scene('pdFire', {
  sky: SeaPen.sky([[0, '#131c2a'], [0.28, '#26313c'], [0.46, '#5a4840'], [0.6, '#b8663c'], [1, '#8f5640']], { seed: 52 }),
  clouds: { n: 12, y: [30, 260], w: [220, 520], speed: 12, par: 0.05, pal: { lite: '#d28a5c', mid: '#6b5048', dark: '#26272e' } },
  layers: [
    { par: 0.05, w: 1.7, paint: SeaPen.at(0.34, (c, w, h, R, p) => {
      const K = SeaPen.P.night; SeaPen.far(c, w, h, 338, K, 55, [w * 0.4, '#f6b070', 90]); SeaPen.coast(c, w, 339, [[0.22, 320, 70, '#3c3a40'], [0.74, 360, 92, '#37363e']], p, 43);
      for (const [u, s, k] of [[0.08, 96, 'galleon'], [0.27, 80, 'brig'], [0.46, 110, 'galleon'], [0.7, 88, 'brig'], [0.9, 100, 'galleon']]) p(u * w, s, X => { const g = c.createRadialGradient(X, 316, 4, X, 316, s * 0.9); g.addColorStop(0, 'rgba(255,160,80,0.75)'); g.addColorStop(1, 'rgba(255,120,60,0)'); c.fillStyle = g; c.fillRect(X - s, 316 - s, s * 2, s + 24); SeaPen.ship(c, X, 346, s, { kind: k, seed: u * 60 | 0, broken: u > 0.4, torn: 0.8, bare: u > 0.6, sail: '#c08a62', wood: '#2f2628', band: '#5c3a2c', trim: '#8f5f3a', lit: true, flag: false, sea: K }); }); }) },
    { par: 0.13, w: 1.9, paint: SeaPen.at(0.1, (c, w, h, R, p) => {
      const K = SeaPen.P.night; for (const [u, s, hh] of [[0.3, 120, 160], [0.36, 70, 90], [0.8, 150, 190]]) p(u * w, s, X => SeaPen.stack(c, X, 374, s, hh, { col: '#4a4244', leaf: null, seed: u * 50 | 0, haze: '#9a5c44', sea: K })); p(w * 0.58, 160, X => SeaPen.ship(c, X, 380, 250, { kind: 'galleon', seed: 33, wood: '#3d2c2a', band: '#6e4630', trim: '#a87440', sail: '#b98864', torn: 0.9, broken: 1, lit: true, flag: false, tilt: 0.12, sea: K })); p(w * 0.06, 110, X => SeaPen.ship(c, X, 380, 180, { kind: 'brig', seed: 35, wood: '#3d2c2a', band: '#6e4630', bare: 1, lit: true, flag: false, tilt: -0.1, sea: K })); for (const u of [0.2, 0.46, 0.68]) p(u * w, 40, X => SeaPen.dinghy(c, X, 388, 46, '#4d382e', K)); SeaPen.mist(c, w, 324, 420, '#a35c3c', 0.34); }) },
  ],
  live(t, k, at) {
    const FL = k ? [[0.58, 322, 30], [0.605, 330, 20], [0.06, 344, 20], [0.045, 350, 13]] : [[0.08, 322, 12], [0.27, 326, 10], [0.46, 318, 13], [0.7, 326, 10], [0.9, 322, 12]], w = W * (k ? 1.9 : 1.7);
    for (const [i, [u, y, s]] of FL.entries()) { const q = at(w * u, y); if (!q.on) continue; const g = ctx.globalAlpha; ctx.globalAlpha = g * (0.42 + 0.1 * Math.sin(t * 9 + i * 2)); ctx.drawImage(softPuff('#f08a44'), q.x - s * 3, q.y - s * 3, s * 6, s * 6); ctx.globalAlpha = g; for (let j = 0; j < 6; j++) { const v = (t * 0.09 + j / 6 + i * 0.13) % 1; QWater.foam(q.x + Math.sin(v * 5 + j) * s * 0.3 + v * s * 3.4, q.y - s * 0.6 - v * s * 7, s * (0.5 + v * 1.6), j, SeaPen.SOOT, 0.7 * g * Math.min(1, v * 5) * (1 - v)); } gzipFlame(q.x, q.y, t + i * 3, s / 34); }
  },
});
// the thunderstorm: black clouds, ropes of water between sky and sea, rollers as high as a house
Backdrop.scene('pdStorm', {
  sky: SeaPen.sky([[0, '#10161f'], [0.3, '#26343f'], [0.5, '#4c6067'], [0.62, '#87968c'], [1, '#76867f']], { seed: 57 }),
  clouds: { n: 16, y: [10, 250], w: [280, 600], speed: 46, par: 0.06, pal: { lite: '#83929a', mid: '#3c4a55', dark: '#151d27' } },
  layers: [
    { par: 0.05, w: 1.6, paint: SeaPen.at(0.32, (c, w, h, R, p) => { for (let i = 0; i < 5; i++) p((i + R(0.2, 0.8)) / 5 * w, 190, X => SeaPen.squall(c, X, 110, 338, 240, '#22313c', i + 20)); SeaPen.far(c, w, h, 335, SeaPen.P.gale, 59, [w * 0.38, '#dfe6da', 50]); for (const [u, s, sd] of [[0.3, 70, 3], [0.72, 92, 5]]) p(u * w, 100, X => SeaPen.spout(c, X, 60, 338, s, '#3d4d57', '#aab6b4', sd)); for (const [u, s, hh] of [[0.1, 110, 140], [0.52, 80, 100], [0.9, 120, 170]]) p(u * w, s, X => SeaPen.stack(c, X, 344, s, hh, { col: '#444e52', leaf: null, seed: u * 70 | 0, haze: '#6a7c7e', sea: SeaPen.P.gale })); }) },
    { par: 0.13, w: 1.8, paint: SeaPen.at(0.1, (c, w) => { const cv = document.createElement('canvas'); cv.width = Math.ceil(w); cv.height = 230; const q = cv.getContext('2d'); SeaPen.strip(q, w, 230, SeaPen.P.gale, 61, { rows: [[14, 130, 12], [44, 230, 30], [84, 270, 32], [128, 310, 32], [176, 340, 32]], foam: 1, lace: 0.6 }); c.drawImage(cv, 0, 326); }) },
  ],
});
