/* Pip & Bo - Quill's things to touch: water, fruit, buttons, gates, checkpoint flags, doors and butterflies, drawn by hand
   (Dec 2026). The game's own code for them (js/stage.js, js/render.js, js/scenery.js) stays; in a hand-drawn level
   (Quill.on(), js/quill.js) it hands over to these. Same places, same sizes, same colours for what belongs to what.

     Quill.WATER    the colours of water, lava and mud. A level can have its own: def.theme.water = { top, mid, deep, foam } */
'use strict';

Quill.WATER = {
  water: { top: '#b9d0bd', mid: '#5f9199', deep: '#26424f', foam: '#f6eed9', line: '#1d2f38', a: 0.86 },
  lava: { top: '#f3c260', mid: '#cf6428', deep: '#6d2118', foam: '#ffe9b4', line: '#3a120f', a: 1, lamp: '#ff8a3c' },
  mud: { top: '#a08564', mid: '#6f5439', deep: '#3a281b', foam: '#c4a681', line: '#241610', a: 1 },
};

const QThings = {
  ink: '#2a1f1a',
  zoom: () => (Cam.on ? Math.max(1.01, Cam.art()) : 1),
  // a picture drawn with the pen itself (no automatic ink)
  pic(key, w, h, ox, oy, fn, k) { return artSprite('qt' + key, w, h, ox, oy, c => fn(Quill.raw(c)), k || this.zoom()); },

  // ---------- water
  // strokes and hatching that lie in the water; it repeats every 256 px
  pool(K) {
    return this.pic('pool' + K.mid + K.deep, 256, 200, 0, 0, c => {
      const R = Brush.rng(41), W2 = 256; c.beginPath(); c.rect(0, 0, W2, 200); c.clip();
      const wrap = (x, l, f) => { for (const d of [-W2, 0, W2]) if (x + d + l > 0 && x + d - l < W2) f(x + d); };
      for (let i = 0; i < 90; i++) { const y = 200 * Math.pow(R(), 0.8), l = R(30, 110), x = R(0, W2), u = y / 200, col = R() < 0.5 ? qMix(K.top, K.mid, clamp(0.35 + u, 0, 1)) : qMix(K.mid, K.deep, clamp(u + 0.25, 0, 1)), v = R.int(1, 4), a = R(0.16, 0.42) * (1 - u * 0.45), t = R(-0.05, 0.05); wrap(x, l, X => { c.save(); c.translate(X, y); c.rotate(t); c.globalAlpha = a; c.drawImage(Quill.stamp(col, v), -l / 2, -l * 0.07, l, l * 0.14); c.restore(); }); }
      // the pen: level strokes that get closer the deeper it is, and short waves near the top
      const L = [], S = []; for (let i = 0; i < 150; i++) { const y = 26 + 172 * Math.pow(R(), 0.62), x = R(0, W2), l = R(8, 26); wrap(x, l, X => L.push([X - l / 2, y, X, y + R(-0.8, 0.8), X + l / 2, y + 0.4])); }
      for (let i = 0; i < 15; i++) { const y = 14 + 7 * (i % 7) + R(-2, 2), x = R(0, W2), l = R(9, 16), n = R.int(2, 3), up = R(1.6, 2.6); wrap(x, l * n, X => { const q = []; for (let k = 0; k <= n * 4; k++) q.push(X + (k / 4 - n / 2) * l, y - Math.abs(Math.sin(k / 4 * 3.1416)) * up); S.push(q); }); }
      Quill.lines(c, L, 0.8, rgbaOf(K.line, 0.3), { wob: 0.15, seed: 3, a: 0.5, b: 0.5 }); Quill.lines(c, S, 0.95, rgbaOf(K.line, 0.45), { wob: 0.1, seed: 9 });
    }, 1);
  },
  water() {
    const t = reduceMotion ? 0 : G.clock, V = Cam.view(), own = G.level.def.theme && G.level.def.theme.water;
    for (const q of Pools.list) {
      if (q.h < 2 || q.x > V.x + V.w || q.x + q.w < V.x || q.y - 20 > V.y + V.h || q.y + q.h < V.y) continue;
      const K = q.kind === 'water' && own ? Object.assign({}, Quill.WATER.water, own) : Quill.WATER[q.kind], X = i => q.x + Math.min(q.w, i * 12), Y = i => q.y + q.H[i] + Math.sin(i * 0.7 + t * 2.2) * 1.5 + Math.sin(i * 0.31 - t * 1.4) * 1.7;
      const i0 = Math.max(0, Math.floor((V.x - q.x) / 12) - 1), i1 = Math.min(q.n - 1, Math.ceil((V.x + V.w - q.x) / 12) + 1), P = []; for (let i = i0; i <= i1; i++) P.push(X(i), Y(i)); const n = P.length;
      const body = d => { ctx.beginPath(); for (let i = 0; i < n; i += 2) ctx.lineTo(P[i], P[i + 1] + d); ctx.lineTo(P[n - 2], q.y + q.h); ctx.lineTo(P[0], q.y + q.h); ctx.closePath(); };
      ctx.save(); const g = ctx.createLinearGradient(0, q.y, 0, q.y + Math.min(q.h, 190)); g.addColorStop(0, rgbaOf(qMix(K.top, K.mid, 0.55), K.a * 0.9)); g.addColorStop(0.3, rgbaOf(K.mid, Math.min(1, K.a * 1.06))); g.addColorStop(1, K.deep);
      ctx.fillStyle = g; body(0); ctx.fill(); ctx.save(); ctx.clip();
      const tex = this.pool(K), roll = (sp, off, dy, a) => { ctx.globalAlpha = a; const s = ((off % 256) + 256) % 256; for (let x = Math.floor((V.x - q.x - s) / 256) * 256 + s; x < Math.min(q.w, V.x + V.w - q.x); x += 256) if (x > -256) ctx.drawImage(sp, q.x + x, q.y + dy, 256, 200); ctx.globalAlpha = 1; };
      roll(tex, t * 7, 2, 1); roll(tex, 131 - t * 11, -9, 0.5);
      if (q.kind === 'water') QWater.inPool(q, { deep: K.deep, mid: K.mid, lite: K.top, foam: K.foam, line: K.line }, t, V, Y); else if (q.h > 200) { ctx.fillStyle = K.deep; ctx.fillRect(q.x, q.y + 190, q.w, q.h - 190); }
      // the light lies on it in flat patches, and bubbles come up in ink rings
      ctx.fillStyle = rgbaOf(K.foam, 0.5); ctx.beginPath(); for (let k = Math.floor(V.x / 38); k < (V.x + V.w) / 38; k++) { const h = hash(k, 313), x = k * 38 + h % 20 + Math.sin(t * 0.8 + k * 2) * 7; if (x < q.x + 4 || x > q.x + q.w - 22) continue; const y = Y(clamp(Math.round((x - q.x) / 12), 0, q.n - 1)) + 7 + (h >>> 6) % 3 * 6, l = (9 + (h >>> 9) % 14) * (0.7 + 0.3 * Math.sin(t * 1.7 + k)); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + l * 0.5, y - 1.6, x + l, y); ctx.quadraticCurveTo(x + l * 0.5, y + 1.1, x, y); } ctx.fill();
      ctx.strokeStyle = rgbaOf(K.foam, 0.55); ctx.lineWidth = 0.9; for (let k = 0; k < q.w / 44; k++) { const h = hash(k, 71), x = q.x + h % Math.max(1, Math.floor(q.w)); if (x < V.x || x > V.x + V.w) continue; const u = (t * (0.12 + (h >>> 9) % 10 * 0.012) + (h >>> 14) % 100 / 100) % 1; ctx.globalAlpha = Math.sin(u * 3.14) * 0.8; circle(x + Math.sin(t * 2 + k) * 3, q.y + Math.min(q.h, 120) * (1 - u) + 8, 1.5 + (h >>> 20) % 3 * 0.8); ctx.stroke(); } ctx.globalAlpha = 1;
      ctx.restore();
      // its edge: a pale brushed lip with the pen over it, thick and thin, lifting where the light catches
      ctx.fillStyle = rgbaOf(K.top, 0.92); ctx.beginPath(); for (let i = 0; i < n; i += 2) ctx.lineTo(P[i], P[i + 1]); for (let i = n - 2; i >= 0; i -= 2) ctx.lineTo(P[i], P[i + 1] + 3.6 + 1.5 * Quill.n1(5, P[i] * 0.05 + t * 0.4)); ctx.closePath(); ctx.fill();
      Quill.line(ctx, P.map((v, i) => (i & 1 ? v + 0.9 : v)), 1.7, K.foam, { a: 0, b: 0, seed: 4, wob: 0, smooth: true }); Quill.line(ctx, P.map((v, i) => (i & 1 ? v - 0.6 : v)), 1.6, K.line, { a: 0, b: 0, seed: 8, wob: 0.2, smooth: true });
      const Z = []; for (let k = Math.floor(V.x / 52); k < (V.x + V.w) / 52; k++) { const h = hash(k, 177), x = k * 52 + h % 26 + Math.sin(t * 0.6 + k) * 6; if (x < q.x + 6 || x > q.x + q.w - 20) continue; const y = Y(clamp(Math.round((x - q.x) / 12), 0, q.n - 1)) + 4.6; Z.push([x, y, x + 5, y + 1.4, x + 10 + h % 6, y + 0.3]); } if (Z.length) Quill.lines(ctx, Z, 1, rgbaOf(K.line, 0.7), { wob: 0, seed: 2 });
      if (own && own.lilies) for (const [k, X] of [[0, q.x + 30], [1, q.x + q.w - 32]]) if (q.w > 100 && X > V.x - 40 && X < V.x + V.w + 40) { const i = clamp(Math.round((X - q.x) / 12), 0, q.n - 1), y = Y(i); ctx.save(); ctx.translate(X + Math.sin(t * 0.7 + k * 2) * 2, y + 1); ctx.rotate(Math.sin(t * 1.3 + k) * 0.04); if (k) ctx.scale(-1, 1); ctx.drawImage(QWater.lily(K), -32, -18, 64, 26); ctx.restore(); }
      ctx.restore();
      if (K.lamp) for (let x = q.x + 60; x < q.x + q.w; x += 170) Lumen.lamp(x, q.y - 4, 170, K.lamp, 0.75 + Math.sin(t * 5 + x) * 0.08); else if (q.kind === 'water') Lumen.warp(q.x, q.y + 3, q.w, Math.min(q.h, 240), 0.7, 'water');
    }
  },

  // ---------- what the heroes pick up
  apple(c) {
    const P = Quill.path(g => { g.moveTo(0, -4.6); g.bezierCurveTo(3, -7.6, 9.6, -5.8, 9, 0.4); g.bezierCurveTo(8.6, 5, 5, 8.6, 2.6, 8.2); g.quadraticCurveTo(0, 7.2, -2.6, 8.2); g.bezierCurveTo(-5.6, 8.4, -9, 4.4, -9, 0); g.bezierCurveTo(-9.2, -6, -3, -7.4, 0, -4.6); g.closePath(); }), ink = '#3a1613';
    Quill.fill(c, P, '#b83a2c'); c.save(); P.on(c); c.clip(); c.fillStyle = '#7d2422'; c.beginPath(); c.ellipse(-6, 6, 9, 8, 0.5, 0, 6.3); c.fill(); c.fillStyle = '#d9694040'; Quill.dabs(c, [-2, -6, 10, 12], ['#dd6a3e', '#e59a55', '#b83a2c'], 9, { size: [7, 13], ang: 1.4, a: 0.55, seed: 3 });
    const L = []; for (let i = 0; i < 6; i++) L.push([-7.6 + i * 1.5, 1 + i * 0.7, -6.8 + i * 1.5, 4.6 + i * 0.7, -5 + i * 1.4, 7.4]); Quill.lines(c, L, 0.7, rgbaOf(ink, 0.6), { smooth: true, wob: 0.1 }); c.fillStyle = 'rgba(255,240,210,0.85)'; c.beginPath(); c.ellipse(5, -2.4, 1.5, 2.3, -0.4, 0, 6.3); c.fill(); c.restore();
    Quill.lines(c, [[-2.6, -5, 0, -3.6, 2.8, -5.2]], 0.9, ink, { smooth: true }); Quill.line(c, [0, -4, -0.4, -7, 1.4, -10], 1.9, '#3b2619', { smooth: true, a: 0, b: 0.1, wob: 0 }); QB.leaf(c, 0.6, -7.4, 9.5, -0.45, '#7d9440'); Quill.ink(c, P, 1.35, ink, { seed: 5, wob: 0.12 });
  },
  // turf on top of a thing: x0..x1 along y = 0, about deepY deep
  turf(c, x0, x1, seed = 1, deepY = 5, leaf = '#8c9440', dark = '#565c2b') {
    c = Quill.raw(c); const G1 = QB.pal({ leaf, dark }), hem = x => deepY + Quill.n1(seed, x * 0.09) * 2.4 + Quill.n1(seed + 3, x * 0.31) * 1.2, R = Brush.rng(seed + 60), band = (k, col) => { c.fillStyle = col; c.beginPath(); c.moveTo(x0, -1); c.lineTo(x1, -1); for (let x = x1; x >= x0; x -= 4) c.lineTo(x, Math.max(0.6, hem(x) * k)); c.closePath(); c.fill(); }; band(1, G1.deep); band(0.7, G1.dark);
    for (const [col, step, at, l] of [[G1.dark, 3, 0.8, 5.4], [G1.mid, 3.4, 0.35, 4.6], [G1.lite, 5, 0.1, 3.8]]) { c.fillStyle = col; c.beginPath(); for (let x = x0 + 1; x < x1 - 1; x += step * R(0.7, 1.3)) QB.leafTo(c, x, hem(x) * at, l * R(0.7, 1.3), 1.57 + R(-0.5, 0.5), 0.32); c.fill(); }
    const L = []; for (let x = x0 + 3; x < x1 - 4; x += R(6, 13)) L.push([x, hem(x) + 1, x + 1.6, hem(x) + 4.6, x + 3.6, hem(x + 3) + 1]); Quill.lines(c, L, 0.9, rgbaOf('#231815', 0.75), { smooth: true, wob: 0.1 });
    c.fillStyle = G1.lite; c.beginPath(); c.moveTo(x0, -1.6); for (let x = x0 + 8; x < x1; x += 8) c.lineTo(x, -1.6 + 0.4 * Quill.n1(seed, x)); c.lineTo(x1, -1.6); c.lineTo(x1, 0.9); c.lineTo(x0, 0.9); c.closePath(); c.fill(); for (const [col, st] of [[G1.dark, 9], [G1.lite, 12]]) { c.fillStyle = col; c.beginPath(); for (let x = x0 + 4; x < x1 - 4; x += st * R(0.5, 1.5)) QB.leafTo(c, x, 0, R(3.4, 7), -1.57 + R(-0.4, 0.4), 0.2); c.fill(); }
  },
  // ivy hanging from (x, y), l long. R: the painter's random numbers
  vine(c, x, y, l, R, cols = ['#66764a', '#7f8f55', '#4f6240', '#98a263']) {
    c = Quill.raw(c); const b = R(-6, 6), e = R(-5, 5), at = u => [x + 2 * u * (1 - u) * b + u * u * e, y + l * u], q = []; for (let i = 0; i <= 8; i++) q.push(...at(i / 8)); Quill.line(c, q, 1.7, '#3b4630', { a: 0, b: 0.6, smooth: true, wob: 0.3 }); const pure = Quill.pure; Quill.pure = true;
    for (let k = 3, d = R.sign(); k < l; k += R(5.5, 9)) { const [X, Y] = at(k / l); d = -d; QB.leaf(c, X, Y, R(6.5, 11) * (1 - 0.35 * k / l), 1.57 - d * R(0.5, 1.3), R.pick(cols)); } Quill.pure = pure;
  },
  // an apple of any size on a picture: r = its radius
  fruit(c, x, y, r, col, leaf = 1) {
    c = Quill.raw(c); if (r < 4) return QB.ball(c, x, y, r, col, 1, true); const k = r / 9, ink = hexOf(Quill.inkOf(col)), n = Math.round(clamp(r * 0.7, 5, 26)), w = v => v / Math.max(1, k * 0.62), P = Quill.path(g => { g.moveTo(0, -4.8); g.bezierCurveTo(3, -8, 10, -6.4, 9.4, 0); g.bezierCurveTo(9, 5.4, 5.4, 9.2, 2.6, 8.8); g.quadraticCurveTo(0, 7.8, -2.6, 8.8); g.bezierCurveTo(-5.8, 9, -9.4, 4.8, -9.4, 0); g.bezierCurveTo(-9.6, -6.4, -3, -7.8, 0, -4.8); g.closePath(); });
    c.save(); c.translate(x, y); c.scale(k, k); Quill.fill(c, P, col); c.save(); P.on(c); c.clip(); c.fillStyle = rgbaOf(hexOf(qMix(col, '#2a1420', 0.55)), 0.62); c.beginPath(); c.ellipse(-6.4, 6, 9.6, 8.6, 0.5, 0, 6.3); c.fill(); Quill.dabs(c, [-2, -7, 11, 13], [qMix(col, '#f0b35c', 0.6), qMix(col, '#ffdf9a', 0.55), col], n + 5, { size: [6, 13], ang: 1.4, turn: 0.3, a: 0.5, seed: n });
    const S = [], L = []; if (r > 12) { for (let i = 0; i < n * 2; i++) { const a = -0.95 + 1.9 * (i + 0.5) / (n * 2), y0 = -5 + (i * 7 % 5); S.push([a * 3, y0, a * 10.4, -1 + (i % 3), a * 8, 4 + (i * 5 % 4)]); } Quill.lines(c, S, w(0.7), rgbaOf(hexOf(qMix(col, '#f7cf86', 0.6)), 0.5), { smooth: true, wob: 0.1 }); } for (let i = 0; i < n; i++) L.push([-8.4 + i * 9 / n, 0.4 + i * 4 / n, -7.4 + i * 9 / n, 4.4 + i * 4 / n, -5.6 + i * 9 / n, 8]); Quill.lines(c, L, w(0.8), rgbaOf(ink, 0.55), { smooth: true, wob: 0.1 });
    if (r > 12) { c.fillStyle = 'rgba(250,226,170,0.65)'; const R = Brush.rng(4); for (let i = 0; i < 46; i++) { c.beginPath(); c.arc(R(-8.6, 8.6), R(-6, 8.6), 0.14 + R() * 0.12, 0, 6.3); c.fill(); } }
    c.fillStyle = 'rgba(48,18,18,0.45)'; c.beginPath(); c.ellipse(0, -5, 3.6, 1.5, 0, 0, 6.3); c.fill(); c.fillStyle = 'rgba(255,242,214,0.85)'; c.beginPath(); c.ellipse(5.4, -2.4, 1.3, 2.3, -0.35, 0, 6.3); c.fill(); c.restore(); Quill.lines(c, [[-2.7, -5.4, 0, -3.8, 2.9, -5.6]], w(1), ink, { smooth: true }); Quill.line(c, [0, -4.4, -0.3, -7.4, 1.6, -10.6], w(2), '#3b2619', { smooth: true, a: 0, b: 0.1, wob: 0 });
    if (leaf) { const u = Quill.pure; Quill.pure = true; QB.leaf(c, 0.6, -8, 9.6, -0.42, '#7f8c3c'); Quill.pure = u; } Quill.ink(c, P, w(1.45), ink, { seed: 5, wob: 0.12 }); c.restore();
  },
  goldapple(c) { this.fruit(c, 0, 0.6, 9.6, '#d9a238'); },
  coin(c) {
    const P = Quill.path(g => g.ellipse(0, 0, 8.6, 8.6, 0, 0, 6.3)), Q = Quill.path(g => g.ellipse(0, 0, 6, 6, 0, 0, 6.3)), ink = '#3f260f';
    c.fillStyle = '#7f531c'; c.beginPath(); c.arc(-0.5, 1.1, 8.7, 0, 6.3); c.fill(); Quill.fill(c, P, '#d9a13c'); c.save(); P.on(c); c.clip(); Quill.dabs(c, [-8, -8, 16, 16], ['#f0cd76', '#b97e2a', '#d9a13c'], 9, { size: [8, 16], ang: 0.8, a: 0.5, seed: 2 }); c.restore(); Quill.shade(c, P, ink, { gap: 1.9, len: 5, a: 0.55, k: 0.42, cross: false });
    c.fillStyle = '#8a5a1f'; c.beginPath(); for (let i = 0; i < 10; i++) { const a = -1.5708 + i * 0.6283, r = i & 1 ? 1.8 : 4.1; c.lineTo(Math.cos(a) * r, Math.sin(a) * r + 0.2); } c.closePath(); c.fill(); Quill.ink(c, Q, 0.7, ink, { seed: 4, wob: 0.1 }); Quill.line(c, [2.6, -7, 5.6, -4.8, 7, -2], 1.3, '#fbeec2', { smooth: true }); Quill.ink(c, P, 1.35, ink, { seed: 6, wob: 0.12 });
  },
  gem(c) {
    const P = Quill.path(g => { g.moveTo(-8, -2); g.lineTo(-4, -7.4); g.lineTo(4, -7.4); g.lineTo(8, -2); g.lineTo(0, 8.6); g.closePath(); }), ink = '#17303a'; for (const [p, col] of [[[-8, -2, -4, -7.4, 4, -7.4, 8, -2, 0, 8.6], '#3c7f90'], [[-4, -7.4, 4, -7.4, 2, -2, -2, -2], '#bfe0d8'], [[4, -7.4, 8, -2, 2, -2], '#8fc6c8'], [[-2, -2, 2, -2, 0, 8.6], '#69a9b2'], [[2, -2, 8, -2, 0, 8.6], '#529aa8']]) { c.fillStyle = col; c.beginPath(); for (let i = 0; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.closePath(); c.fill(); }
    Quill.shade(c, P, ink, { gap: 1.8, len: 5, a: 0.5, k: 0.45, cross: false }); Quill.lines(c, [[-8, -2, 8, -2], [-4, -7.4, -2, -2, 0, 8.6], [4, -7.4, 2, -2, 0, 8.6]], 0.75, ink, { wob: 0.1 }); Quill.ink(c, P, 1.35, ink, { seed: 4, wob: 0.1 });
  },
  star(c) {
    const P = Quill.path(g => { for (let i = 0; i < 10; i++) { const a = -1.5708 + i * 0.6283, r = i & 1 ? 4.6 : 9.4; g[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); }), ink = '#3f260f'; Quill.fill(c, P, '#dfa93f'); c.fillStyle = '#f2d88a'; for (let i = 0; i < 5; i++) { const a = -1.5708 + i * 1.2566; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(a) * 9.4, Math.sin(a) * 9.4); c.lineTo(Math.cos(a + 0.6283) * 4.6, Math.sin(a + 0.6283) * 4.6); c.fill(); }
    Quill.shade(c, P, ink, { gap: 1.8, len: 5, a: 0.5, k: 0.4, cross: false }); Quill.lines(c, [0, 1, 2, 3, 4].map(i => { const a = -1.5708 + i * 1.2566; return [0, 0, Math.cos(a) * 8, Math.sin(a) * 8]; }), 0.7, rgbaOf(ink, 0.7), { wob: 0.1 }); Quill.ink(c, P, 1.35, ink, { seed: 4, wob: 0.1 });
  },
  // (c is the screen, or the HUD's corner)
  pickup(kind, c, t) {
    const sp = this.pic(kind, 26, 28, 13, 14, q => this[kind](q), Math.max(1.6, this.zoom())), k = kind === 'coin' ? Math.max(0.16, Math.abs(Math.cos(t * 3))) : 1; c.save(); if (k !== 1) c.scale(k, 1); if (kind === 'star') c.rotate(Math.sin(t * 2) * 0.18); c.drawImage(sp, -13, -14, 26, 28); c.restore();
  },

  // ---------- buttons
  plate(pl) {
    const x = pl.x * T, y = pl.y * T, col = Quill.tone(LETTER_COL[pl.letter] || C.gold), ink = this.ink;
    const sp = this.pic('plate' + col + (pl.down ? 1 : 0), 40, 24, 5, 18, c => {
      const top = pl.down ? -6.6 : -11.4, cap = Quill.path(g => { g.moveTo(4.6, -4); g.lineTo(5, top + 3); g.quadraticCurveTo(5.4, top, 9, top); g.lineTo(21, top); g.quadraticCurveTo(24.6, top, 25, top + 3); g.lineTo(25.4, -4); g.closePath(); }), base = Quill.path(g => { g.moveTo(0.4, 0.4); g.lineTo(2, -5); g.lineTo(28, -5); g.lineTo(29.6, 0.4); g.closePath(); });
      c.fillStyle = 'rgba(30,20,20,0.3)'; c.beginPath(); c.ellipse(13.5, 0.4, 17, 2.4, 0, 0, 6.3); c.fill();
      Quill.fill(c, cap, col); c.save(); cap.on(c); c.clip(); c.fillStyle = qMix(col, '#231a24', 0.38); c.fillRect(0, top + 4.4, 30, 14); Quill.dabs(c, [4, top, 22, 5], [qMix(col, '#fff0cf', 0.5), col], 6, { size: [9, 20], a: 0.6, seed: 3, turn: 0.1 }); const L = []; for (let i = 0; i < 9; i++) L.push([6 + i * 2.1, -4, 7.4 + i * 2.1, top + 5]); Quill.lines(c, L, 0.7, rgbaOf(ink, 0.55), { wob: 0.1 }); c.restore();
      Quill.line(c, [5.4, top + 4, 15, top + 4.6, 24.8, top + 4], 0.8, ink, { smooth: true }); Quill.line(c, [13, top + 1.4, 21.6, top + 1.4], 1.3, qMix(col, '#fff6e0', 0.75), {}); Quill.ink(c, cap, 1.35, ink, { seed: 5, wob: 0.12 });
      Quill.fill(c, base, '#8d8375'); c.save(); base.on(c); c.clip(); c.fillStyle = '#5a5048'; c.fillRect(0, -2.6, 30, 4); Quill.dabs(c, [0, -5, 30, 5], ['#b5a992', '#6c6257'], 7, { size: [8, 18], a: 0.5, seed: 5, turn: 0.1 }); c.restore(); Quill.lines(c, [[9.6, -5, 9.2, 0], [20, -5, 20.6, 0]], 0.8, ink, {}); Quill.ink(c, base, 1.35, ink, { seed: 9, wob: 0.15 });
    }); ctx.drawImage(sp, x - 5, y + T - 18, 40, 24);
    if (!pl.down && !reduceMotion) { ctx.globalAlpha = 0.16 + 0.12 * Math.sin(G.clock * 3 + x); ctx.drawImage(softPuff('#fff2b8'), x + 1, y + 7, 28, 16); ctx.globalAlpha = 1; }
  },

  // ---------- a gate: iron bars on a band of its colour, that go up into their lintel
  gate(ch, x, y, a) {
    const tx = Math.round(x / T), ty = Math.round(y / T), top = tile(tx, ty - 1) !== ch, bot = tile(tx, ty + 1) !== ch, s = G.level.sw[ch], col = Quill.tone(LETTER_COL[s.plate] || C.gold), ink = this.ink, v = hash(tx, ty) % 3;
    if (a < 0.99) {
      const sp = this.pic('gate' + col + (bot ? 1 : 0) + v, T + 4, T + 6, 2, 1, c => {
        const P = [0, 1, 2].map(i => Quill.path(g => { const X = 4 + i * 8.6; g.moveTo(X, -1); g.lineTo(X + 4.8, -1); g.lineTo(X + 4.8, bot ? 24 : 31); if (bot) g.lineTo(X + 2.4, 30.6); g.lineTo(X, bot ? 24 : 31); g.closePath(); })); c.fillStyle = 'rgba(26,18,22,0.38)'; c.fillRect(2, 0, T - 4, bot ? 24 : 30);
        P.forEach((p, i) => { Quill.fill(c, p, '#6d665f'); const X = 4 + i * 8.6; c.fillStyle = '#a39a8a'; c.fillRect(X + 3, 0, 1.3, bot ? 25 : 30); c.fillStyle = '#453d3b'; c.fillRect(X, 0, 1.5, bot ? 24 : 30); const L = []; for (let k = 0; k < 7; k++) L.push([X + 0.3, 3 + k * 4 + v, X + 2.6, 1.4 + k * 4 + v]); Quill.lines(c, L, 0.6, rgbaOf(ink, 0.6), {}); Quill.ink(c, p, 1.1, ink, { seed: i + v * 5 + 2, wob: 0.15 }); });
        const B = Quill.path(g => g.rect(1.6, 11, T - 3.2, 7)); Quill.fill(c, B, col); c.save(); B.on(c); c.clip(); c.fillStyle = qMix(col, '#231a24', 0.35); c.fillRect(0, 15.4, T, 4); Quill.dabs(c, [0, 10, T, 5], [qMix(col, '#fff0cf', 0.5)], 4, { size: [8, 18], a: 0.6, seed: v + 1, turn: 0.1 }); c.restore(); Quill.ink(c, B, 1.2, ink, { seed: 4 + v, wob: 0.12 });
        for (let i = 0; i < 3; i++) { c.fillStyle = '#3a302c'; c.beginPath(); c.arc(6.4 + i * 8.6, 14.5, 1.7, 0, 6.3); c.fill(); c.fillStyle = '#efe0bd'; c.beginPath(); c.arc(6.9 + i * 8.6, 14, 0.6, 0, 6.3); c.fill(); }
      }); ctx.save(); ctx.beginPath(); ctx.rect(x - 2, y, T + 4, bot ? T + 4 : T); ctx.clip(); ctx.globalAlpha *= 1 - a * 0.5; ctx.drawImage(sp, x - 2, y - 1 - a * (T + 4), T + 4, T + 6); ctx.restore();
    }
    const f = this.pic('gateF' + col + (top ? 1 : 0) + v, T + 4, T, 2, 0, c => {
      for (const X of [0, T - 3]) { const P = Quill.path(g => g.rect(X, -1, 3, T + 2)); Quill.fill(c, P, '#7b4f33'); c.fillStyle = X ? '#a8744a' : '#50321f'; c.fillRect(X + (X ? 1.7 : 0), 0, 1.3, T); Quill.lines(c, [[X, 0, X, T], [X + 3, 0, X + 3, T]], 1, ink, { a: 0, b: 0, seed: X + v, wob: 0.2 }); }
      if (top) { const P = Quill.path(g => g.rect(-0.6, 0.6, T + 1.2, 6.4)); Quill.fill(c, P, '#8a5a38'); c.fillStyle = col; c.fillRect(6, 2, T - 12, 3.6); Quill.ink(c, P, 1.3, ink, { seed: v + 3, wob: 0.15 }); Quill.lines(c, [[6, 2, 6, 5.6], [T - 6, 2, T - 6, 5.6]], 0.8, ink, {}); }
    }); ctx.drawImage(f, x - 2, y, T + 4, T);
  },

  // ---------- the checkpoint: a peeled pole with a cloth on it
  flag(f) {
    const x = f.x + 15, base = f.y + T, ink = this.ink, col = f.on ? '#7f9a45' : '#b9ad98', dk = qMix(col, '#231a24', 0.45);
    const sp = this.pic('pole', 34, 64, 17, 60, c => {
      c.fillStyle = 'rgba(30,20,20,0.28)'; c.beginPath(); c.ellipse(-2, 0, 12, 2.4, 0, 0, 6.3); c.fill(); QB.limb(c, [0, 1, 0.5, -26, 0, -53], 4.4, 3.2, '#a9825a', 5); for (const y of [-13, -34]) { c.fillStyle = '#5a4030'; c.fillRect(-3, y - 2, 6, 4); Quill.lines(c, [[-3, y - 1, 3, y - 2], [-3, y + 1, 3, y], [-3, y + 2.4, 3, y + 1.6]], 0.8, ink, {}); }
      const B = Quill.path(g => g.ellipse(0, -54.4, 3.4, 3.4, 0, 0, 6.3)); Quill.fill(c, B, '#cf9a3a'); c.fillStyle = '#f7e2a4'; c.beginPath(); c.arc(1, -55.6, 1.1, 0, 6.3); c.fill(); Quill.ink(c, B, 1.2, ink, { seed: 3, wob: 0.1 });
      for (const [X, Y, r] of [[-6, -1, 4.2], [5.4, -0.6, 4.8], [0, 0.6, 4]]) QLand.stone(c, X, Y - 1, r, '#a89c8a', X * 9 + 77 | 0, { col: '#8a7a66', deep: '#3a2c2a', stone: '#a89c8a' });
    }); ctx.drawImage(sp, x - 17, base - 60, 34, 64);
    const wv = reduceMotion ? 0 : Math.sin(G.clock * 6) * 2, w2 = reduceMotion ? 0 : Math.sin(G.clock * 6 - 1.2) * 2, top = f.on ? base - 50 : base - 28, P = Quill.path(g => { g.moveTo(x + 1.4, top); g.bezierCurveTo(x + 8, top - 1.6 + w2 * 0.6, x + 15, top + 2.4 + wv * 0.6, x + 25, top + 7 + wv); g.quadraticCurveTo(x + 21, top + 8.4 + wv, x + 24, top + 12 + wv); g.bezierCurveTo(x + 15, top + 13 + wv * 0.6, x + 8, top + 17.4 + w2 * 0.6, x + 1.4, top + 17); g.closePath(); });
    Quill.fill(ctx, P, col); ctx.save(); P.on(ctx); ctx.clip(); ctx.fillStyle = rgbaOf(hexOf(dk), 0.5); ctx.beginPath(); ctx.moveTo(x, top + 11); ctx.quadraticCurveTo(x + 12, top + 9 + w2, x + 27, top + 9.5 + wv); ctx.lineTo(x + 26, top + 22); ctx.lineTo(x, top + 22); ctx.fill(); ctx.fillStyle = 'rgba(255,240,205,0.35)'; ctx.fillRect(x + 6.6, top - 2, 3, 22); const L = []; for (let i = 0; i < 6; i++) L.push([x + 3 + i * 3.2, top + 16.4, x + 5.4 + i * 3.2, top + 11.4 + w2 * 0.3]); Quill.lines(ctx, L, 0.8, rgbaOf(ink, 0.5), { wob: 0 }); ctx.restore();
    if (f.on) { ctx.fillStyle = '#f6eed9'; flagStarPath(x + 13.4, top + 8.6 + wv * 0.4, 4); ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = 0.7; ctx.stroke(); } Quill.ink(ctx, P, 1.3, ink, { seed: 6, wob: 0.15 });
  },

  // ---------- the way out: an old oak door in a stone arch, standing open on warm light (or shut, with a lock on it)
  door(d) {
    const L = G.level, locked = !!(L.key && !L.key.got), { x, y, w, h } = d, ink = this.ink, t = reduceMotion ? 0 : G.clock;
    const arch = (g, m, top) => { g.moveTo(-m, h); g.lineTo(-m, h * 0.36); g.bezierCurveTo(-m, -top * 0.35, w * 0.22, -top, w / 2, -top); g.bezierCurveTo(w * 0.78, -top, w + m, -top * 0.35, w + m, h * 0.36); g.lineTo(w + m, h); g.closePath(); };
    const sp = this.pic('door' + w + 'x' + h + (locked ? 'L' : 'O'), w + 44, h + 30, 22, 24, c => {
      c.fillStyle = 'rgba(30,20,20,0.3)'; c.beginPath(); c.ellipse(w / 2 - 3, h + 0.5, w / 2 + 17, 3.4, 0, 0, 6.3); c.fill();
      // the arch, stone by stone
      const out = Quill.path(g => arch(g, 11, 17)), inn = Quill.path(g => arch(g, 0, 5)), S = ['#b7aa96', '#a1937f', '#c6baa3', '#938673']; Quill.fill(c, out, '#5b5048'); const at = (u, m, top) => { const p = Quill.path(g => arch(g, m, top)).s[0].q, n = p.length / 2; let len = 0; const D = [0]; for (let i = 1; i < n; i++) D.push(len += Math.hypot(p[i * 2] - p[i * 2 - 2], p[i * 2 + 1] - p[i * 2 - 1])); const v = u * len; let i = 1; while (i < n - 1 && D[i] < v) i++; const f = (v - D[i - 1]) / (D[i] - D[i - 1] || 1); return [p[i * 2 - 2] + (p[i * 2] - p[i * 2 - 2]) * f, p[i * 2 - 1] + (p[i * 2 + 1] - p[i * 2 - 1]) * f]; };
      const n = 13; for (let i = 0; i < n; i++) { const a = (i + 0.05) / n, b = (i + 0.95) / n, key = i === (n - 1) / 2, P = Quill.path(g => { const p = [at(a, 1, 6), at(b, 1, 6), at(b, key ? 14 : 10.6, key ? 22 : 16.6), at(a, key ? 14 : 10.6, key ? 22 : 16.6)]; p.forEach((q, j) => (j ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]))); g.closePath(); }), col = S[(i * 7 + 2) % 4]; Quill.fill(c, P, col); c.save(); P.on(c); c.clip(); const bx = P.box(); Quill.dabs(c, bx, [qMix(col, '#fff0cf', 0.4), qMix(col, '#231a24', 0.3)], 5, { size: [8, 18], a: 0.45, seed: i + 2, turn: 1 }); c.restore(); Quill.shade(c, P, ink, { gap: 2.2, a: 0.45, cross: false, seed: i + 1 }); Quill.ink(c, P, 1.15, ink, { seed: i + 3, wob: 0.25 }); }
      c.save(); inn.on(c); c.clip();
      const oak = (x0, x1, sk) => { const N = 4; for (let i = 0; i < N; i++) { const a = x0 + (x1 - x0) * i / N, b = x0 + (x1 - x0) * (i + 1) / N, P = Quill.path(g => { g.moveTo(a, -8 + sk * i); g.lineTo(b, -8 + sk * (i + 1)); g.lineTo(b, h + 2 - sk * (N - i - 1)); g.lineTo(a, h + 2 - sk * (N - i)); g.closePath(); }), col = ['#8c5b38', '#9a6742', '#7f5132', '#95623d'][i]; Quill.fill(c, P, col); c.save(); P.on(c); c.clip(); Quill.dabs(c, [a, -8, b - a, h + 10], ['#b9855a', '#5f3b26', col], 12, { size: [12, 30], ang: 1.57, turn: 0.08, a: 0.45, seed: i + 7 }); const G2 = []; for (let k = 0; k < 3; k++) { const X = a + (b - a) * (0.25 + k * 0.25), y0 = h * (0.1 + k * 0.27); G2.push([X, y0, X + 0.8, y0 + h * 0.14, X - 0.3, y0 + h * 0.3]); } Quill.lines(c, G2, 0.7, rgbaOf(ink, 0.6), { smooth: true, seed: i }); c.restore(); Quill.ink(c, P, 1, ink, { seed: i + 20, wob: 0.2 }); }
        for (const Y of [h * 0.24, h * 0.76]) { Quill.lines(c, [[x0, Y, x0 + (x1 - x0) * 0.82, Y + sk]], 4.2, '#3f3835', { a: 0, b: 0.25, wob: 0 }); for (let k = 0; k < 3; k++) { c.fillStyle = '#b9ab92'; c.beginPath(); c.arc(x0 + (x1 - x0) * (0.14 + k * 0.24), Y - 0.3, 1, 0, 6.3); c.fill(); } } };
      if (locked) { oak(0, w, 0); c.fillStyle = '#2f2927'; c.beginPath(); c.arc(w * 0.78, h * 0.5, 5.4, 0, 6.3); c.fill(); c.fillStyle = '#d0a04a'; c.beginPath(); c.arc(w * 0.78, h * 0.5, 4, 0, 6.3); c.fill(); c.fillStyle = '#2f2927'; c.beginPath(); c.arc(w * 0.78, h * 0.48, 1.4, 0, 6.3); c.fill(); c.fillRect(w * 0.78 - 0.7, h * 0.49, 1.4, 3.4); }
      else {
        const g = c.createRadialGradient(w * 0.6, h * 0.55, 3, w * 0.55, h * 0.6, h * 0.8); g.addColorStop(0, '#fff7dc'); g.addColorStop(0.4, '#f9dd97'); g.addColorStop(1, '#c98a3e'); c.fillStyle = g; c.fillRect(-4, -14, w + 8, h + 20); Quill.dabs(c, [0, -6, w, h + 6], ['#fff3cf', '#e9b85f', '#f6d68c'], 26, { size: [16, 40], ang: 1.2, turn: 0.3, a: 0.4, seed: 5 });
        const Z = []; for (let i = 0; i < 9; i++) { const a = -2.7 + i * 0.29; Z.push([w * 0.58 + Math.cos(a) * h * 0.28, h * 0.56 + Math.sin(a) * h * 0.28, w * 0.58 + Math.cos(a) * h * 0.7, h * 0.56 + Math.sin(a) * h * 0.7]); } Quill.lines(c, Z, 1, 'rgba(150,84,32,0.4)', { a: 0.4, b: 0.5 });
        oak(0, w * 0.26, 2.2); c.fillStyle = 'rgba(40,22,20,0.3)'; c.fillRect(w * 0.26, -10, 3.4, h + 12); c.fillStyle = '#d0a04a'; c.beginPath(); c.arc(w * 0.21, h * 0.54, 2.2, 0, 6.3); c.fill(); c.strokeStyle = ink; c.lineWidth = 0.8; c.stroke();
      } c.restore(); Quill.ink(c, inn, 1.5, ink, { seed: 31, wob: 0.2 }); Quill.ink(c, out, 1.4, ink, { seed: 33, wob: 0.3 });
      // a worn step, and a little moss
      const st = Quill.path(g => { g.moveTo(-8, h - 3.4); g.lineTo(w + 8, h - 3.4); g.lineTo(w + 11, h + 1); g.lineTo(-11, h + 1); g.closePath(); }); Quill.fill(c, st, '#a89b86'); Quill.shade(c, st, ink, { gap: 2.4, a: 0.4, cross: false }); Quill.ink(c, st, 1.2, ink, { seed: 8, wob: 0.2 });
      const R = Brush.rng(9); for (const [X, Y, n2] of [[-9, h * 0.5, 9], [w + 8, h * 0.74, 8], [w * 0.2, -13, 7], [w + 9, h - 3, 6]]) for (let i = 0; i < n2; i++) { c.fillStyle = R.pick(['#4f6a38', '#728a45', '#93a552']); c.beginPath(); QB.leafTo(c, X + R(-4, 4), Y + R(-6, 6), R(3.4, 6), R(0, 6.28), 0.45); c.fill(); }
    }); ctx.globalAlpha *= 0.55 + 0.12 * Math.sin(t * 2.5); ctx.drawImage(softPuff('#ffd98a'), x - 26, y - 26, w + 52, h + 46); ctx.globalAlpha = 1; ctx.drawImage(sp, x - 22, y - 24, w + 44, h + 30);
    if (!locked) { ctx.fillStyle = 'rgba(255,248,222,0.9)'; for (let i = 0; i < 4; i++) { const u = (t * 0.35 + i * 0.27) % 1; ctx.globalAlpha = Math.sin(u * 3.14) * 0.9; ctx.beginPath(); ctx.arc(x + w * (0.4 + 0.45 * ((i * 0.37) % 1)) + Math.sin(u * 5 + i) * 3, y + h * (0.95 - u * 0.8), 0.9, 0, 6.3); ctx.fill(); } ctx.globalAlpha = 1; }
    for (let i = 0; i < 2; i++) { const cx = x + w / 2 + (i ? 9.5 : -9.5), cy = y - 33, P = Quill.path(g => g.ellipse(cx, cy, 6, 6, 0, 0, 6.3)); Quill.fill(ctx, P, G.doorIn[i] ? PCOL[i] : 'rgba(246,238,217,0.85)'); if (!G.doorIn[i]) { ctx.strokeStyle = PCOL[i]; ctx.lineWidth = 2; circle(cx, cy, 4.4); ctx.stroke(); } Quill.ink(ctx, P, 1.2, ink, { seed: i + 2, wob: 0.1 }); }
  },

  // ---------- butterflies: each has a patch of grass of its own in the level and stays over it, low down. Never over water
  flies(t) {
    const L = G.level, z = Cam.on ? Cam.z : 1, vx = Cam.on ? Cam.x : G.camX || 0, vy = Cam.on ? Cam.y : 0, vw = W / z, vh = H / z, P = 330; if (!L || !L.grid) return;
    for (let k = Math.floor((vx - 80) / P); k * P < vx + vw + 80; k++) {
      const h = hash(k, 733); if (h % 5 > 2) continue; const hx = k * P + 40 + h % 250, c = Math.floor(hx / T), at = (a, b) => (L.grid[b] || [])[a]; if (at(c, 0) === undefined) continue;
      let r = Math.max(1, Math.floor(vy / T)); while (r < L.grid.length && (at(c, r) !== '#' || [-2, -1, 0, 1, 2].some(d => at(c + d, r - 1) !== ' ' || at(c + d, r) !== '#'))) r++; if (r >= L.grid.length || r * T > vy + vh + 60) continue;
      const u = t + k * 7.3, x = hx + Math.sin(u * 0.37) * 34 + Math.sin(u * 1.3) * 8, y = r * T - 46 - (h >>> 8) % 34 + Math.cos(u * 0.5) * 15 + Math.sin(u * 2.2) * 4; this.butterfly((x - vx) * z, (y - vy) * z, h >>> 5, Math.abs(Math.sin(u * 11)), 1.7 * z);
    }
  },
  // a wing is one picture, folded by squashing it
  butterfly(x, y, i, fl, s = 1.7) {
    const col = ['#e0a83c', '#d0694a', '#f2e6c4', '#8fb4cc', '#e8c765'][i % 5], ink = this.ink, w = this.pic('fly' + col, 13, 18, 1, 9, c => {
      const A = Quill.path(g => { g.moveTo(0, -1); g.bezierCurveTo(2, -8.6, 9.6, -9, 10.6, -5.4); g.bezierCurveTo(11, -2, 5, 0.6, 0, 0.6); g.closePath(); }), B = Quill.path(g => { g.moveTo(0, 0.4); g.bezierCurveTo(5, 0, 9, 2.4, 7.6, 5.4); g.bezierCurveTo(6, 8.4, 1.6, 6, 0, 1.6); g.closePath(); });
      for (const [P, k] of [[B, 0.75], [A, 1]]) { Quill.fill(c, P, qMix(col, '#5a3520', (1 - k) * 0.6)); c.save(); P.on(c); c.clip(); c.strokeStyle = rgbaOf(ink, 0.75); c.lineWidth = 2; P.on(c); c.stroke(); c.restore(); Quill.ink(c, P, 0.8, ink, { seed: 3, wob: 0.05 }); }
      Quill.lines(c, [[0.4, 0, 7.6, -5.4], [0.4, 0, 8, -3.2], [0.4, 0, 4.8, -6.6], [0.4, 1.4, 5.6, 4.2]], 0.5, rgbaOf(ink, 0.8), {}); c.fillStyle = '#f6eed9'; for (const [X, Y] of [[8.6, -6.2], [9.2, -4], [6, 5.4]]) { c.beginPath(); c.arc(X, Y, 0.6, 0, 6.3); c.fill(); }
    }, 2); ctx.save(); ctx.translate(x, y); ctx.scale(s * 0.62, s * 0.62); ctx.rotate(Math.sin(G.clock * 0.9 + i) * 0.35); for (const sd of [-1, 1]) { ctx.save(); ctx.scale(sd * (0.18 + 0.82 * fl), 1); ctx.drawImage(w, -1, -9, 13, 18); ctx.restore(); }
    ctx.fillStyle = ink; ctx.beginPath(); ctx.ellipse(0, 0.4, 0.95, 4.2, 0, 0, 6.3); ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = 0.55; ctx.beginPath(); ctx.moveTo(0, -3.4); ctx.quadraticCurveTo(-1, -6, -2.6, -7); ctx.moveTo(0, -3.4); ctx.quadraticCurveTo(1, -6, 2.6, -7); ctx.stroke(); ctx.restore();
  },
};

// ---------- furniture that more than one level uses
Object.assign(QThings, {
  // a box of flowers under a window: x = its middle, y = the sill it stands on, w = how wide
  windowBox(c, x, y, w, seed = 1, cols = ['#b5493c', '#e6dcc4', '#c98a86']) {
    c = Quill.raw(c); const R = Brush.rng(seed + 60), ink = this.ink, h = Math.max(6, w * 0.24), P = Quill.path(g => { g.moveTo(x - w / 2, y - h); g.lineTo(x + w / 2, y - h); g.lineTo(x + w / 2 - 1.6, y); g.lineTo(x - w / 2 + 1.6, y); g.closePath(); }), pal = [['#3f5a34', 1], ['#5f7d3f', 0], ['#8fa552', 0]];
    for (const [col, k] of pal) { c.fillStyle = col; c.beginPath(); for (let i = 0; i < w * 0.9; i++) { const X = x + R(-0.5, 0.5) * w, up = R(0, h * 1.3); QB.leafTo(c, X, y - h - up * (k ? 0.6 : 1) + 2, R(3.4, 5.6), R(-3, 0.1), 0.42); } c.fill(); }
    c.fillStyle = '#4d6b38'; c.beginPath(); for (let i = 0; i < w * 0.32; i++) { const X = x + R(-0.46, 0.46) * w, l = R(4, h * 1.5); for (let k = 0; k < l; k += 2.6) QB.leafTo(c, X + Math.sin(k) * 1.2, y - h + k, 3.4, 1.57 + (k % 2 ? 0.8 : -0.8), 0.45); } c.fill();
    for (let i = 0; i < w / 5; i++) { const X = x - w * 0.44 + i * 5.1 + R(-1, 1), Y = y - h - R(1, h * 1.2), r = R(1.7, 2.7), col = R.pick(cols); for (let k = 0; k < 5; k++) { const a = k * 1.257 + i; c.fillStyle = k & 1 ? col : qMix(col, '#fff0d8', 0.3); c.beginPath(); c.ellipse(X + Math.cos(a) * r * 0.8, Y + Math.sin(a) * r * 0.8, r * 0.75, r * 0.55, a, 0, 6.3); c.fill(); } c.fillStyle = rgbaOf(ink, 0.75); c.beginPath(); c.arc(X, Y, r * 0.3, 0, 6.3); c.fill(); }
    Quill.fill(c, P, '#8a5c3c'); c.save(); P.on(c); c.clip(); Quill.dabs(c, [x - w / 2, y - h, w, h], ['#a97a50', '#5f3d28'], Math.round(w / 5), { size: [w * 0.2, w * 0.5], a: 0.5, turn: 0.06, seed }); c.restore(); Quill.shade(c, P, ink, { gap: 2, a: 0.45, cross: false }); Quill.ink(c, P, 1.1, ink, { seed, wob: 0.15 });
  },
  // a torch in an iron ring on a wall; x, y = the root of the flame. Drawn every frame
  torch(x, y, s = 1, seed = 0) {
    const ink = this.ink, sp = this.pic('torch', 20, 34, 10, 6, c => { QB.limb(c, [0, 24, 0.4, 12, 0, 0], 2.6, 4.4, '#7b5236', 4); for (const Y of [1.5, 4.6]) { c.fillStyle = '#c9b48a'; c.fillRect(-3.4, Y - 1.2, 6.8, 2.2); Quill.lines(c, [[-3.4, Y - 1.2, 3.4, Y - 0.6], [-3.4, Y + 1, 3.4, Y + 1.5]], 0.6, ink, {}); } Quill.lines(c, [[-6, 13, 6, 13], [-6, 13, -6.4, 17, -3, 19]], 2.4, '#4a4440', { a: 0, b: 0.2, wob: 0 }); Quill.lines(c, [[-6, 12, 6, 12], [-6, 14.4, 6, 14.4]], 0.7, ink, {}); });
    const t = reduceMotion ? 0 : G.clock, f = 0.88 + 0.12 * Math.sin(t * 11 + x), lick = (w, h, dx, col) => { const b = Math.sin(t * 7.3 + x + h) * 1.7, k = Math.sin(t * 5.1 + h * 3 + seed) * 1.2; ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(dx - w * 0.4, 1); ctx.bezierCurveTo(dx - w * 1.15, -h * 0.28, dx - w * 0.35 + k, -h * 0.5, dx + b, -h * f); ctx.bezierCurveTo(dx + w * 0.5 + k, -h * 0.55, dx + w * 1.2, -h * 0.3, dx + w * 0.4, 1); ctx.closePath(); };
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.drawImage(sp, -10, -6, 20, 34); lick(5.4, 17, 0, '#c9572a'); ctx.fill(); ctx.strokeStyle = 'rgba(74,28,18,0.75)'; ctx.lineWidth = 0.9; ctx.stroke(); lick(3.4, 9, -2.2, '#e08a35'); ctx.fill(); lick(4, 12.4, 0.6, '#f0ae48'); ctx.fill(); lick(2.2, 7.4, 0.2, '#fff0c4'); ctx.fill();
    ctx.fillStyle = 'rgba(240,174,72,0.85)'; for (let i = 0; i < 3; i++) { const u = (t * 0.8 + i * 0.37 + x * 0.01) % 1; ctx.globalAlpha = 1 - u; ctx.beginPath(); ctx.arc(Math.sin(u * 7 + i * 2 + x) * 4, -10 - u * 24, 0.8, 0, 6.3); ctx.fill(); } ctx.restore();
  },
  // a campfire: x, y = the ground under it. Drawn every frame
  campfire(x, y, s = 1) {
    const sp = this.pic('logs', 64, 30, 32, 24, c => { QB.shadow(c, 0, 1, 26, 0.35); for (const [i, a] of [[0, -0.42], [1, 0.42], [2, 0.03]]) { c.save(); c.translate(0, i === 2 ? -3 : -6); c.rotate(a); QB.beam(c, -21, 0, 21, 0, 8, i === 2 ? '#6b4a34' : '#7d573c', i + 2); c.restore(); } for (let i = 0; i < 9; i++) QB.rock(c, -26 + i * 6.5, 3.4, 8, { mid: '#8b857a' }, i); });
    const t = reduceMotion ? 0 : G.clock, lick = (w, h, dx, col, i) => { const b = Math.sin(t * 7.3 + x + i * 2) * 5, k = Math.sin(t * 5.1 + i * 3) * 3.4, f = 0.9 + 0.1 * Math.sin(t * 11 + i); ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(dx - w * 0.45, -5); ctx.bezierCurveTo(dx - w * 1.2, -h * 0.34, dx - w * 0.3 + k, -h * 0.55, dx + b, -h * f); ctx.bezierCurveTo(dx + w * 0.45 + k, -h * 0.55, dx + w * 1.2, -h * 0.3, dx + w * 0.45, -5); ctx.closePath(); ctx.fill(); };
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.drawImage(sp, -32, -24, 64, 30); lick(15, 52, 0, '#4a1c12', 0); lick(8.4, 34, -10, '#4a1c12', 1); lick(8, 30, 11, '#4a1c12', 2); lick(13.4, 48.6, 0, '#c9572a', 0); lick(7, 30.6, -10, '#c9572a', 1); lick(6.6, 26.6, 11, '#c9572a', 2); lick(9.4, 35, 0.6, '#e6963c', 0); lick(4.4, 19, -9, '#e6963c', 1); lick(5.6, 21, 0.4, '#fbe7b0', 0);
    for (let i = 0; i < 7; i++) { const u = (t * 0.55 + i * 0.149 + x * 0.01) % 1; ctx.fillStyle = `rgba(240,174,72,${0.9 * (1 - u)})`; ctx.beginPath(); ctx.arc(Math.sin(u * 6 + i * 2.4) * 11, -28 - u * 52, 1.4 - u * 0.6, 0, 6.3); ctx.fill(); } ctx.restore();
  },
  // an iron grille with spikes: w wide, h high, its foot at 0
  grille(c, w, h, n = 3, every = 24) {
    c = Quill.raw(c); const ink = this.ink, X = i => -w / 2 + 3 + (w - 6) * i / (n - 1), bars = []; for (let i = 0; i < n; i++) bars.push(Quill.path(g => { g.moveTo(X(i) - 2.6, -h - 4); g.lineTo(X(i) + 2.6, -h - 4); g.lineTo(X(i) + 2.4, -9); g.lineTo(X(i) + 3.6, -9); g.lineTo(X(i), 0); g.lineTo(X(i) - 3.6, -9); g.lineTo(X(i) - 2.4, -9); g.closePath(); }));
    const across = (y, k) => { const P = Quill.path(g => g.rect(-w / 2, y - 2.8, w, 5.6)); Quill.fill(c, P, '#5f5852'); c.fillStyle = '#978c7c'; c.fillRect(-w / 2, y - 2.4, w, 1.5); Quill.ink(c, P, 1.1, ink, { seed: k + 40, wob: 0.15 }); };
    let k = 0; for (let y = -h + 8; y < -10; y += every) across(y, k++);
    bars.forEach((P, i) => { Quill.fill(c, P, '#6b645d'); c.save(); P.on(c); c.clip(); c.fillStyle = '#a69a88'; c.fillRect(X(i) + 0.7, -h - 4, 1.3, h); c.fillStyle = '#3d3634'; c.fillRect(X(i) - 3, -h - 4, 1.9, h); const L = [], R = Brush.rng(i + 5); for (let y = -h; y < -8; y += 5) L.push([X(i) - 2.4, y + R(0, 3), X(i) + 0.4, y - 1.6 + R(0, 3)]); Quill.lines(c, L, 0.6, rgbaOf(ink, 0.65), {}); for (let q = 0; q < 5; q++) { c.fillStyle = 'rgba(150,84,44,0.45)'; c.beginPath(); c.ellipse(X(i) + R(-2, 2), -R(10, h), 1.4, R(2, 5), 0, 0, 6.3); c.fill(); } c.restore(); Quill.ink(c, P, 1.25, ink, { seed: i * 3 + 2, wob: 0.2 }); });
    for (let y = -h + 8; y < -10; y += every) for (let i = 0; i < n; i++) { c.fillStyle = '#2f2927'; c.beginPath(); c.arc(X(i), y, 2.2, 0, 6.3); c.fill(); c.fillStyle = '#c4b8a2'; c.beginPath(); c.arc(X(i) + 0.5, y - 0.6, 0.8, 0, 6.3); c.fill(); }
  },
  // a leather bellows between a board above and one below: w wide, from y0 down to y1. Drawn every frame
  bellows(x, y0, y1, w, col = '#8b4038') {
    const ink = this.ink, n = 3, h = (y1 - y0) / n; for (let i = 0; i < n; i++) { const a = y0 + i * h, P = Quill.path(g => { g.moveTo(x + 7, a); g.quadraticCurveTo(x - 2, a + h / 2, x + 7, a + h); g.lineTo(x + w - 7, a + h); g.quadraticCurveTo(x + w + 2, a + h / 2, x + w - 7, a); g.closePath(); }); Quill.fill(ctx, P, i & 1 ? qMix(col, '#231a24', 0.2) : col); ctx.save(); P.on(ctx); ctx.clip(); ctx.fillStyle = 'rgba(30,16,20,0.4)'; ctx.fillRect(x - 4, a + h * 0.62, w + 8, h); ctx.fillStyle = 'rgba(255,214,170,0.3)'; ctx.fillRect(x, a + h * 0.16, w, h * 0.16); const L = []; for (let k = 0; k < w / 4.4; k++) L.push([x + 3 + k * 4.4, a + h, x + 4.6 + k * 4.4, a + h * 0.5]); Quill.lines(ctx, L, 0.8, rgbaOf(ink, 0.55), { wob: 0 }); ctx.restore(); Quill.ink(ctx, P, 1.2, ink, { seed: i + 3, wob: 0.15 }); }
    for (let k = 0; k <= 5; k++) { ctx.fillStyle = '#c99a4a'; ctx.beginPath(); ctx.arc(x + 9 + k * (w - 18) / 5, y1 - 1.6, 1.1, 0, 6.3); ctx.fill(); }
  },
  scarecrow(c) {
    // foot of its pole at 0, 0; 112 high
    c = Quill.raw(c); const ink = this.ink, R = Brush.rng(12), straw = ['#d3aa52', '#b98a3a', '#e8cd86'], tuft = (x, y, a, n, l) => { for (let i = 0; i < n; i++) { const b = a + R(-0.5, 0.5), q = l * R(0.6, 1.1); Quill.line(c, [x, y, x + Math.cos(b) * q * 0.5, y + Math.sin(b) * q * 0.5, x + Math.cos(b + 0.15) * q, y + Math.sin(b + 0.15) * q], 1.7, i % 4 === 3 ? ink : R.pick(straw), { a: 0, b: 0.8, wob: 0, smooth: true }); } };
    const T1 = (P, col, sd) => { Quill.fill(c, P, col); c.save(); P.on(c); c.clip(); const b = P.box(); Quill.dabs(c, b, [qMix(col, '#ffe6b8', 0.35), qMix(col, '#231a24', 0.35), col], 14, { size: [10, 24], a: 0.4, ang: 1.4, seed: sd }); c.restore(); Quill.shade(c, P, ink, { gap: 2.4, a: 0.5, seed: sd }); Quill.ink(c, P, 1.3, ink, { seed: sd, wob: 0.35 }); };
    QB.beam(c, 0, 2, 0, -88, 6, '#80573a', 2); tuft(-1, -22, 1.7, 9, 11); tuft(9, -23, 1.4, 6, 9); QB.beam(c, -42, -57, 42, -61, 4.6, '#80573a', 3); tuft(-38, -57, 3, 9, 12); tuft(-38, -57, 2.1, 6, 11); tuft(38, -60, 0.1, 9, 12); tuft(38, -60, 1, 6, 11);
    // the shirt with its sleeves, and a waistcoat over it
    T1(Quill.path(g => { g.moveTo(-12, -68); g.quadraticCurveTo(-24, -68, -36, -64); g.lineTo(-37, -50); g.quadraticCurveTo(-25, -50, -17, -51); g.lineTo(-19, -24); g.lineTo(-11, -20); g.lineTo(-4, -25); g.lineTo(5, -20); g.lineTo(12, -25); g.lineTo(20, -22); g.lineTo(17, -53); g.quadraticCurveTo(27, -52, 37, -54); g.lineTo(36, -67); g.quadraticCurveTo(24, -71, 12, -69); g.closePath(); }), '#a9593c', 4);
    c.strokeStyle = rgbaOf('#e9c99a', 0.3); c.lineWidth = 1.6; c.beginPath(); for (const x of [-32, -27, 26, 31]) { c.moveTo(x, -67); c.lineTo(x - 1, -52); } c.stroke(); T1(Quill.path(g => { g.moveTo(-10, -68); g.lineTo(-16, -66); g.quadraticCurveTo(-14, -44, -17, -27); g.lineTo(-3, -27); g.lineTo(-1, -52); g.closePath(); }), '#54637a', 7); T1(Quill.path(g => { g.moveTo(9, -69); g.lineTo(16, -67); g.quadraticCurveTo(14, -44, 17, -28); g.lineTo(5, -26); g.lineTo(1, -52); g.closePath(); }), '#54637a', 8);
    T1(Quill.path(g => { g.moveTo(7, -45); g.lineTo(14, -46); g.lineTo(14.6, -38); g.lineTo(7.6, -37); g.closePath(); }), '#b08f55', 9); Quill.lines(c, [[6, -46.6, 8, -44], [13, -47.6, 15.4, -45], [6.6, -35.6, 8.6, -38], [13.4, -36.4, 15.6, -39]], 0.9, ink, {}); for (const y of [-46, -36]) { c.fillStyle = '#d9b36a'; c.beginPath(); c.arc(-4.8, y, 1.6, 0, 6.3); c.fill(); c.strokeStyle = ink; c.lineWidth = 0.7; c.stroke(); }
    // a sack for a head: stitched mouth, button eyes, one not like the other; a rope round the neck
    tuft(-7, -70, 1.9, 5, 8); tuft(7, -70, 1.2, 5, 8); T1(Quill.path(g => { g.moveTo(-7, -69); g.bezierCurveTo(-17, -74, -16, -96, -2, -97); g.bezierCurveTo(14, -98, 17, -76, 7, -69); g.closePath(); }), '#cfae7a', 5); Quill.lines(c, [[-8, -70, 0, -68, 8, -70.4], [-8, -68, 0, -66, 8, -68.4]], 1.7, '#8a6a42', { smooth: true, a: 0, b: 0 });
    c.fillStyle = '#2f2623'; c.beginPath(); c.arc(-4.6, -84, 2.5, 0, 6.3); c.fill(); c.fillStyle = '#6d4a38'; c.beginPath(); c.arc(5, -84.6, 2, 0, 6.3); c.fill(); c.strokeStyle = ink; c.lineWidth = 0.8; c.stroke(); c.fillStyle = '#e9dcc0'; for (const [x, y] of [[-5.2, -84.6], [-4, -83.4]]) { c.beginPath(); c.arc(x, y, 0.45, 0, 6.3); c.fill(); }
    Quill.lines(c, [[-7, -77, -2, -74.6, 3, -75, 7.6, -78.6], [-5, -77.6, -4.6, -74], [-1.6, -76.4, -1.4, -73], [2, -77, 2.4, -73.4], [5.4, -78.6, 6, -75.4], [-8, -89.6, -2.6, -88.6], [2.6, -89, 7.6, -90.4]], 0.95, ink, { smooth: true, wob: 0.1 });
    // the hat, that has seen some weather
    tuft(-13, -91, 2.4, 5, 8); tuft(13, -91, 0.8, 5, 8); T1(Quill.path(g => { g.moveTo(-24, -89); g.quadraticCurveTo(-12, -94, 0, -92); g.quadraticCurveTo(14, -92, 25, -96); g.quadraticCurveTo(16, -86, 0, -87); g.quadraticCurveTo(-14, -86, -24, -89); g.closePath(); }), '#6f4b31', 6); T1(Quill.path(g => { g.moveTo(-13, -91); g.quadraticCurveTo(-12, -104, -8, -111); g.quadraticCurveTo(0, -107, 6, -113); g.quadraticCurveTo(12, -104, 13, -92); g.quadraticCurveTo(0, -89, -13, -91); g.closePath(); }), '#7c5638', 3);
    T1(Quill.path(g => { g.moveTo(-13, -93.6); g.quadraticCurveTo(0, -91.4, 13, -94.6); g.lineTo(12.4, -99); g.quadraticCurveTo(0, -96, -12.6, -98); g.closePath(); }), '#a9493a', 2); Quill.line(c, [11, -98, 17, -106, 19, -115], 2, '#d9cdb2', { smooth: true, a: 0, b: 0.7 }); Quill.line(c, [11, -98, 17, -106, 19, -115], 0.7, ink, { smooth: true });
  },
});

// each of them draws on the game's own ctx, also when they are called from inside Quill.live
for (const k of ['water', 'plate', 'gate', 'flag', 'door', 'flies', 'butterfly', 'torch', 'campfire', 'bellows']) { const f = QThings[k]; QThings[k] = function (...a) { return Quill.bare(() => f.apply(QThings, a)); }; }
for (const k in PICKUP_ART) { const old = PICKUP_ART[k]; if (QThings[k]) PICKUP_ART[k] = (c, t) => (Quill.on() ? QThings.pickup(k, c, t || 0) : old(c, t)); }
