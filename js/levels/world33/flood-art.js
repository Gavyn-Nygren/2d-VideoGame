/* Pip & Bo - 33-2 Flash Flood Climb: the flood, and the view behind it (js/levels/world33/flash-flood-climb.js is the level).
     FLOOD.scenes()         'w33canyon' (red buttes under a storm that lets the sunset through) and 'w33dam' (the hills behind the
                            crest, up at the top)
     FLOOD.sea(y, t)        the flood, in every open cell below y; FLOOD.breaker(...) its front, rolling along the wash
     FLOOD.debris(...)      what it carries: logs, crates, the storm bus, a goat on a door
     FLOOD.fall, FLOOD.geyser, FLOOD.jet, FLOOD.rope, FLOOD.dark
   The things that stand about are in flood-things.js and flood-mine.js, what the rock hides in flood-deep.js. */
'use strict';

const FLOOD = {
  // the flood is grey and green, so it stands out against the red rock; what falls out of the rock is clearer
  K: { deep: '#2f4a4c', mid: '#6b8878', lite: '#b7c3a0', foam: '#f6edd6', line: '#1e2f33' }, SPILL: { deep: '#48706f', mid: '#88aca0', lite: '#c8d8c4', foam: '#f8f3e2', line: '#243c3e' }, LAKE: { deep: '#3a6474', mid: '#7ba3a4', lite: '#d2dcc8', foam: '#fbf4e2', line: '#203a48' },

  // pen lines on the picture itself, for things that move: taken as they are, without a second line round them
  lines(L, w, col, o) { GALE.pure(() => Quill.lines(Quill.raw(ctx), L, w, col, o)); }, line(q, w, col, o) { GALE.pure(() => Quill.line(Quill.raw(ctx), q, w, col, o)); },

  // the open cells from y down, as a path to clip to: water never shows through rock
  cells(y) {
    const V = Cam.view(), g = G.level.grid, r0 = Math.max(0, Math.floor((y - 26) / T)), r1 = Math.min(g.length - 1, Math.floor((V.y + V.h) / T)), c0 = Math.max(0, Math.floor(V.x / T) - 1), c1 = Math.min(g[0].length - 1, Math.floor((V.x + V.w) / T) + 1); ctx.beginPath(); let any = false;
    for (let r = r0; r <= r1; r++) { let s = -1; for (let c = c0; c <= c1 + 1; c++) { const open = c <= c1 && g[r][c] !== '#'; if (open && s < 0) s = c; if (!open && s >= 0) { ctx.rect(s * T - (s > c0 ? 5 : 0), r * T - 1, (c - s) * T + 10, T + 2); s = -1; any = true; } } }
    if (V.x < 0) ctx.rect(V.x, Math.floor(y / T) * T - 30, -V.x + 4, 9999); return any;
  },
  wave: (x, t) => Math.sin(x * 0.021 + t * 2.3) * 4.5 + Math.sin(x * 0.047 - t * 3.1) * 2.6 + Math.sin(x * 0.009 + t * 1.1) * 4,
  // the flood: surf(x) is its surface there (or a number)
  sea(surf, t, x1 = 1e9, K = this.K) {
    const V = Cam.view(), at = typeof surf === 'function' ? surf : () => surf, top = at(Math.min(x1 - 4, V.x + V.w / 2)), a = V.x - 20, b = Math.min(V.x + V.w + 20, x1), y0 = Math.min(top, at(b - 2)); if (y0 > V.y + V.h + 30 || b < a) return;
    ctx.save(); if (!this.cells(y0)) { ctx.restore(); return; } ctx.clip(); GALE.water(-900, x1 > 1e8 ? G.level.grid[0].length * T + 900 : x1, x => at(x) + this.wave(x, t), V.y + V.h + 40, t, K, { flow: 150, foam: 27, size: 11 });
    // it boils up white where it meets the rock
    const r = Math.floor((y0 + 8) / T), c0 = Math.max(1, Math.floor(a / T)), c1 = Math.min(G.level.grid[0].length - 2, Math.ceil(b / T)); if (r > 0 && r < G.level.grid.length) for (let c = c0; c <= c1; c++) if (tile(c, r) !== '#') for (const s of [-1, 1]) if (tile(c + s, r) === '#') { const x = (c + (s > 0 ? 1 : 0)) * T; if (x > x1 - 8) continue; for (let i = 0; i < 4; i++) { const u = (t * 0.9 + i * 0.27 + c * 0.13) % 1; QWater.foam(x - s * (3 + i * 8 + u * 8), at(x) + this.wave(x, t) - Math.sin(u * 3.1) * (13 - i * 2.4), (13 - i * 1.8) * (0.8 + 0.4 * Math.sin(u * 3.1)), c + i, K, Math.min(1, (1 - u) * 4), s * u); } }
    ctx.restore();
  },
  // the front of the flood: a wall that leans over and keeps falling on itself. Four drawings, one after the other; 0, 0 is the
  // foot of it; behind, on the left, it fades into the water that follows
  wall(i) {
    return GALE.sp('ffwall' + i, [250, 262, 118, 16], c => {
      const K = this.K, mix = GALE.mix, R = Brush.rng(7), ph = i / 4, dk = mix(K.deep, '#10181c', 0.3), S = GALE.d('M-250 14 L-250 -112 Q-180 -124 -132 -150 Q-86 -196 -34 -206 Q22 -214 58 -186 Q84 -164 82 -132 Q66 -156 40 -156 Q10 -152 -4 -116 Q-14 -78 6 -44 Q22 -18 44 14 Z');
      const g = c.createLinearGradient(-80, -206, -20, 14); g.addColorStop(0, K.lite); g.addColorStop(0.24, K.mid); g.addColorStop(0.62, mix(K.mid, K.deep, 0.6)); g.addColorStop(1, dk); Quill.fill(c, S, g); c.save(); S.on(c); c.clip();
      // it is drawn up from the ground and thrown forward: strands on the way from the foot to the crest
      const way = (k, v) => { // k 0 = the face of it .. 1 = far behind; v 0 = foot .. 1 = the tip that falls over
        const x = [10 - k * 210, -34 - k * 170, -30 - k * 120, 24 - k * 100, 72 - k * 96], y = [14, -70 + k * 10, -168 + k * 50, -196 + k * 72, -146 + k * 50], m = Math.min(3, Math.floor(v * 4)), f = v * 4 - m, p = j => clamp(j, 0, 4), cr = (a, b, c2, d2) => b + 0.5 * f * (c2 - a + f * (2 * a - 5 * b + 4 * c2 - d2 + f * (3 * (b - c2) + d2 - a))); return [cr(x[p(m - 1)], x[m], x[m + 1], x[p(m + 2)]), cr(y[p(m - 1)], y[m], y[m + 1], y[p(m + 2)])]; };
      const D = [], L = [], F = [], N = []; for (let n = 0; n < 128; n++) { const k = Math.pow(R(), 0.8), l = R(0.16, 0.4), v0 = (R() + ph) % 1.2 - 0.18, q = []; for (let j = 0; j <= 7; j++) { const v = v0 + l * j / 7; if (v >= 0 && v <= 1) q.push(...way(k, v)); } if (q.length > 5) [D, L, F, N][n % 4].push(q); }
      Quill.lines(c, D, 8, rgbaOf(dk, 0.5), { smooth: true, a: 0.4, b: 0.6, wob: 0 }); Quill.lines(c, N, 6, rgbaOf(K.lite, 0.55), { smooth: true, a: 0.4, b: 0.6, wob: 0 }); Quill.lines(c, L, 1.4, rgbaOf(K.line, 0.7), { smooth: true, a: 0.3, b: 0.5, wob: 0 }); Quill.lines(c, F, n => 2 + n % 3, rgbaOf(K.foam, 0.9), { smooth: true, a: 0.4, b: 0.6, wob: 0 });
      // the hollow under its lip is dark
      const H1 = GALE.d('M82 -132 Q66 -156 40 -156 Q10 -152 -4 -116 Q-14 -78 6 -44 L44 14 L-20 14 Q-46 -60 -30 -120 Q-10 -176 44 -176 Q74 -172 82 -132 Z'); Quill.fill(c, H1, rgbaOf(dk, 0.42)); Quill.hatch(c, [-50, -180, 130, 196], { ang: -1.0, gap: 4, len: 15, w: 1, col: K.line, a: 0.5, dens: (x, y) => clamp(1.1 - Math.hypot(x - 22, (y + 96) * 0.6) / 62, 0, 0.8), seed: 3 }); c.restore(); Quill.ink(c, S, 2.2, K.line, { seed: 4, wob: 0.6, even: true });
      // the crest breaks up: heads of foam on it, fingers of foam that reach down in front
      const B = Brush.rng(20 + i), heads = (list, sd) => QB.billow(c, list, { lite: K.foam, mid: mix(K.foam, K.lite, 0.45), dark: mix(K.lite, K.mid, 0.6), ink: mix(K.line, K.mid, 0.25) }, sd, { flat: 9 });
      heads([[-176, -128, 20], [-140, -152, 24], [-108, -178, 27], [-74, -196, 30], [-38, -206, 33], [0, -208, 32], [34, -196, 29], [62, -172, 23]].map(([x, y, r]) => [x + B(-5, 5), y + B(-5, 5), r * B(0.86, 1.1)]), 3 + i); const T1 = []; for (let n = 0; n < 9; n++) { const x = -14 + n * 11.5 + B(-3, 3), y = -178 + Math.pow(Math.abs(n - 3) / 6, 2) * 40 + (n > 6 ? 16 : 0), l = B(18, 48) * (0.6 + n * 0.07); T1.push([x, y, x + 3 + n * 0.8, y + l * 0.5, x + B(-3, 5) + n * 1.2, y + l]); }
      Quill.lines(c, T1, 11, mix(K.line, K.mid, 0.25), { smooth: true, a: 0, b: 0.7, wob: 0 }); Quill.lines(c, T1, 8.4, K.foam, { smooth: true, a: 0, b: 0.7, wob: 0 }); for (const q of T1) { const r = B(2.4, 5), Q = GALE.ell(q[4] + B(-2, 5), q[5] + B(6, 15), r); Quill.fill(c, Q, K.foam); Quill.ink(c, Q, 0.9, mix(K.line, K.mid, 0.25), {}); }
      // and its foot, where it eats the ground: earth and foam
      heads(Array.from({ length: 9 }, (_, n) => [-60 + n * 17 + B(-5, 5), 2 - 16 * Math.sin(n / 8 * 3.1) * B(0.6, 1.2), B(13, 22)]), 9 + i);
      // behind, it goes over into the water that follows
      c.globalCompositeOperation = 'destination-out'; const e = c.createLinearGradient(-250, 0, -130, 0); e.addColorStop(0, 'rgba(0,0,0,1)'); e.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = e; c.fillRect(-256, -266, 130, 290); c.globalCompositeOperation = 'source-over';
    }, 1.2);
  },
  breaker(x, foot, h, t) {
    const V = Cam.view(); if (x < V.x - 140 || x > V.x + V.w + 270) return; const K = this.K, s = h / 208; for (let i = 0; i < 10; i++) { const u = (t * 0.8 + i / 10) % 1; QWater.foam(x - 236 + i * 25 + u * 20, foot - h * (0.55 + i * 0.045) - Math.sin(u * 3.1) * 12, 17 * Math.sin(u * 3.14) + 3, i, K, 1, u); }
    GALE.put(this.wall(Math.floor(t * 9) & 3), x, foot, s * (1 + Math.sin(t * 5) * 0.012)); for (let i = 0; i < 8; i++) { const u = (i / 8 + t * 1.5) % 1; QWater.foam(x + 6 + u * 74, foot - 6 - Math.sin(u * 3.14) * (22 + i % 3 * 10), 8 + 9 * Math.sin(u * 3.14), i + 2, K, Math.min(1, (1 - u) * 3), u * 2); } GALE.spray(x + 66, foot - h * 0.62, 90, 54, t, K, 18); GALE.spray(x + 60, foot, 80, 60, t * 1.2, K, 14);
  },
  // the things it carries. Each of them is heavy enough to wet its feet: the water is drawn over them
  LOAD: [['f-log', 70, 26], ['f-goat', 322, 10], ['f-crate', 124, 40], ['f-sign', 262, 24], ['f-log', 430, 12], ['f-barrel', 500, 10], ['f-canoe', 620, 8], ['f-outhouse', 730, 10], ['f-crate', 820, 8]],
  debris(st, t, surf) {
    const V = Cam.view(), W_ = st.W;
    if (W_.mode === 'front') { for (const [k, d, up] of this.LOAD) { const x = W_.front - d - Math.sin(t * 1.3 + d) * 16; if (x > V.x - 130) this.put(k, x, surf(x) - 2 - up * 0.4 + Math.sin(t * 4 + d) * 7, { rot: Math.sin(t * 2.4 + d) * 0.24 }); } const x = W_.front - 190 - Math.sin(t * 1.3) * 16; if (x > V.x - 200) ALLEY.bus(x, surf(x) + 34 + Math.sin(t * 4) * 7, { rot: -0.1 + Math.sin(t * 2.1) * 0.16, spin: t * 5, hurt: 2 }); return; }
    ctx.save(); if (!this.cells(surf(V.x + V.w / 2) - 90)) { ctx.restore(); return; } ctx.clip(); const K = ['f-log', 'f-crate', 'f-goat', 'f-barrel', 'f-canoe', 'f-tire', 'f-log', 'f-sign'], w = 1700; for (let i = 0; i < K.length; i++) { const x0 = i * 212 + 60 + t * (16 + i % 3 * 5), x = V.x + ((((x0 - V.x) % w) + w) % w) - 200, y = surf(x) + this.wave(x, t), c = Math.floor(x / T), r = Math.floor((y - 12) / T); if (x > V.x + V.w + 100 || y > V.y + V.h + 60 || tile(c, r) === '#' || tile(c - 2, r) === '#' || tile(c + 2, r) === '#') continue; this.put(K[i], x, y - 1, { rot: Math.sin(t * 1.7 + i * 2) * 0.14 }); } ctx.restore();
  },
  // (ctx.pen = 0 in all of these: what is painted live gets no pen marks of its own, they cost a third of the frame)
  // water that comes out of a crack at (x, y0) and falls to y1, w wide
  fall(x, y0, y1, w, t, seed = 1, o = {}) { if (o.crack !== false) this.put('crack', x, y0, { s: Math.max(0.5, w / 44) }); ctx.save(); ctx.pen = 0; QWater.fall(x, y0 - 3, y1, w, t + seed * 1.7, o.K || this.SPILL, { rings: false }); ctx.restore(); },
  // the lake that comes over a broken crest: one wide sheet of water from x0 to x1, faster and thinner on the way down
  curtain(x0, x1, y0, y1, t, seed = 1, K = this.LAKE) {
    const V = Cam.view(), a = Math.max(y0, V.y - 30), b = Math.min(y1, V.y + V.h + 30); if (b <= a || x1 < V.x || x0 > V.x + V.w) return; const n = Math.max(1, Math.round((x1 - x0) / 60)), w = (x1 - x0) / n, sp = QWater.sheet(80, K), ve = QWater.veil(80, K), ky = sp.height / 288, tf = y => Math.sqrt(2 * (y - y0) + 200) * 17, Y = []; for (let y = a; y < b; y += 12) Y.push(y); Y.push(b);
    ctx.save(); ctx.pen = 0; ctx.fillStyle = K.mid; ctx.fillRect(x0, a, x1 - x0, b - a); for (let k = 0; k < n; k++) { const x = x0 + k * w, off = hash(k + 3, seed + 40) % 256, m = (k + seed) & 1; ctx.save(); if (m) { ctx.translate(2 * x + w, 0); ctx.scale(-1, 1); } for (let i = 0; i < Y.length - 1; i++) { const s = (((tf(Y[i]) - t * 250 + off) % 256) + 256) % 256, l = Math.max(1, tf(Y[i + 1]) - tf(Y[i])); ctx.drawImage(sp, 0, s * ky, sp.width, l * ky, x - 1, Y[i], w + 2, Y[i + 1] - Y[i] + 0.8); } const vh = 340, o = ((t * 437 + off) % vh + vh) % vh; for (let y = y0 - vh + o; y < b; y += vh) { const c = Math.max(y, a), d = Math.min(y + vh, b); if (d > c) ctx.drawImage(ve, 0, (c - y) / vh * ve.height, ve.width, (d - c) / vh * ve.height, x - 1, c, w + 2, d - c); } ctx.restore(); }
    // strands that hang down over it, thick at the top; the lip in the light
    const S = []; for (let i = 0; i < (x1 - x0) / 20; i++) { const h = hash(i, seed + 61), x = x0 + (h % 1000) / 1000 * (x1 - x0), u = (t * (0.5 + (h >>> 9) % 5 * 0.08) + (h >>> 5) % 100 / 100) % 1, y = y0 + u * u * 620, l = 40 + 150 * u; if (y > b) continue; S.push([x, y, x + 1.5, y + l * 0.5, x, y + l]); } FLOOD.lines(S, i => 2 + i % 3, rgbaOf(hexOf(K.foam), 0.85), { smooth: true, wob: 0, a: 0.3, b: 0.7 }); ctx.restore();
  },
  // the column of water under the tub: three ropes of water that go up, a crown of foam that falls over at the top
  geyser(x, top, bot, t) {
    const K = this.SPILL, V = Cam.view(), t2 = 4000 - t * 2.4; ctx.save(); ctx.pen = 0; for (const [d, w, k] of [[-44, 74, 0], [46, 74, 3], [0, 88, 7]]) QWater.fall(x + d + Math.sin(t * 9 + k) * 3, top, bot, w, t2 + k * 1.3, K, { splash: false });
    for (let i = 0; i < 14; i++) { const u = (t * 1.5 + i / 14) % 1, s = i & 1 ? 1 : -1, X = x + s * (52 + u * 74 + (i % 3) * 5), Y = top + 12 - Math.sin(u * 3.1) * 30 + u * u * 130; QWater.foam(X, Y, 24 - u * 11, i, K, Math.min(1, (1 - u) * 2.6), s * u * 2); } for (let i = 0; i < 7; i++) QWater.foam(x - 66 + i * 22, top + 6 + Math.sin(t * 19 + i * 2) * 5, 21 + Math.sin(t * 13 + i) * 3, i + 3, K, 1, i); GALE.spray(x, top + 6, 190, 90, t, K, 26); if (bot < V.y + V.h + 40) QWater.splash(x, bot, 150, t, K, { rings: false }); ctx.restore();
  },
  // a rope with its lay: from here to there, hanging through by sag
  rope(x0, y0, x1, y1, sag = 0, w = 3.4) {
    const q = [], L = [], n = 8; for (let i = 0; i <= n; i++) { const u = i / n; q.push(x0 + (x1 - x0) * u, y0 + (y1 - y0) * u + sag * 2 * u * (1 - u)); } const l = Math.hypot(x1 - x0, y1 - y0) + Math.abs(sag) * 0.6, m = Math.min(90, Math.floor(l / 5)), a = Math.atan2(y1 - y0, x1 - x0) + 0.75, dx = Math.cos(a) * w * 0.62, dy = Math.sin(a) * w * 0.62; for (let i = 1; i < m; i++) { const u = i / m, X = x0 + (x1 - x0) * u, Y = y0 + (y1 - y0) * u + sag * 2 * u * (1 - u); L.push([X - dx, Y - dy, X + dx, Y + dy]); }
    const o = { smooth: true, a: 0, b: 0, wob: 0 }; FLOOD.line(q, w + 2, '#33241c', o); FLOOD.line(q, w, '#d8bb80', o); FLOOD.lines(L, 0.9, 'rgba(94,62,36,0.85)', { a: 0, b: 0, wob: 0 });
  },
};

/* ---------- the scenes (js/backdrop.js loads after the levels, so they are made on the first look) ---------- */
FLOOD.scenes = () => {
  FLOOD.scenes = () => {}; const ridge = Brush.ridge.bind(Brush), rgba = (c, a) => rgbaOf(hexOf(c), a), pure = f => (...a) => DrawnKit.pure(() => f(...a))();
  const air = (c, w, h, y0, y1, col, a, b) => { c.save(); c.globalCompositeOperation = 'source-atop'; const g = c.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, rgba(col, a)); g.addColorStop(1, rgba(col, b)); c.fillStyle = g; c.fillRect(-9, -300, w + 18, h + 600); c.restore(); };
  // water that falls down a cliff, far away
  const pour = (c, x, y0, y1, w, seed) => { const R = Brush.rng(seed + 3), L = [], S = Quill.path(g => { g.moveTo(x - w * 0.5, y0); g.lineTo(x + w * 0.5, y0 + 1); g.quadraticCurveTo(x + w * 0.62, (y0 + y1) / 2, x + w * 0.84, y1); g.lineTo(x - w * 0.8, y1); g.quadraticCurveTo(x - w * 0.6, (y0 + y1) / 2, x - w * 0.5, y0); g.closePath(); }); Quill.fill(c, S, '#cfdccb'); for (let i = 0; i < w * 1.6; i++) { const u = R(-0.45, 0.45), a = R(y0, y1 - 14), b = Math.min(y1, a + R(12, 60)); L.push([x + u * w, a, x + u * w * 1.3, b]); } Quill.lines(c, L, 0.9, 'rgba(70,104,106,0.7)', { b: 0.5, wob: 0.2 }); Quill.lines(c, L.map(q => q.map((v, i) => v + (i & 1 ? 0 : 1.4))), 1, 'rgba(252,248,232,0.9)', { b: 0.5, wob: 0.2 }); for (let i = 0; i < 7; i++) { const Q = GALE.ell(x + (i - 3) * w * 0.36, y1 - (i & 1) * w * 0.12, w * 0.34, w * 0.24); Quill.fill(c, Q, i & 1 ? '#f4efdc' : '#dbe2d0'); Quill.ink(c, Q, 0.8, 'rgba(60,84,88,0.8)', { seed: i }); } };
  const ROCK = WestLand.ROCK, junipers = (c, x, y, w, n, s, col, seed) => { const R = Brush.rng(seed); for (let i = 0; i < n; i++) QB.tree(c, x + (i / Math.max(1, n - 1) - 0.5) * w + R(-6, 6), y + R(0, 4), s * R(0.7, 1.2), { leaf: col, trunk: '#5a4036' }, seed + i, i % 3 ? 'oak' : 'pine'); };
  Backdrop.scene('w33canyon', {
    sky: pure((c, w, h) => { QB.sky(c, w, h, [[0, '#1e2b44'], [0.36, '#5a687e'], [0.5, '#a8959a'], [0.6, '#eab088'], [0.67, '#fbd09a'], [1, '#d58f68']], { sun: [742, 330, 27, '#ffb878'], seed: 5 }); GALE.rain(c, 150, 170, 372, 210, '#3f5168', 3); GALE.rain(c, 470, 176, 372, 150, '#6b6f82', 4, { a: 0.4 }); GALE.rain(c, 900, 170, 372, 90, '#4a5a70', 5); GALE.deck(c, w, { y: 172, n: 5, seed: 22, pal: ['#141a2a', '#202a40', '#33415a', '#525f76', '#7f8292', '#b89e98', '#f0c396'] }); }),
    liveSky(t) { FLOOD.rags(t); FLOOD.bolt(t); },
    layers: [
      { par: 0.04, w: 1.5, paint: pure((c, w, h, R, p) => { const P = WestLand.far(ROCK, 0.56, '#c79c98'); for (let i = 0; i < 8; i++) { const x = (i + R(0.1, 0.9)) / 8 * w, q = R(70, 200), hh = R(60, 128); p(x, q, X => WestLand.butte(c, X, 440, q, hh, 30 + i, { P })); } const f = ridge(7, w, 434, 5, 3); WestLand.plain(c, w, h, f, { top: '#d3a08c', bot: '#a87472', seed: 3 }); air(c, w, h, 300, 450, '#dca994', 0.2, 0.42); }) },
      { par: 0.1, w: 1.8, paint: pure((c, w, h, R, p) => { const P = WestLand.far(ROCK, 0.22, '#c08a86'); for (let i = 0; i < 6; i++) { const x = (i + R(0.15, 0.85)) / 6 * w, q = R(170, 330), hh = R(130, 214); p(x, q * 0.8, X => { WestLand.butte(c, X, 484, q, hh, 60 + i, { P }); if (i % 2) pour(c, X - q * 0.08, 486 - hh, 476, 9, i); }); } const f = ridge(17, w, 476, 7, 3); WestLand.plain(c, w, h, f, { top: '#c07f62', bot: '#7f4c4c', seed: 8, brush: 0.8 }); air(c, w, h, 300, 490, '#c98f86', 0.1, 0.3); }) },
      { par: 0.22, w: 2.1, paint: pure((c, w, h, R, p) => {
        for (let i = 0; i < 5; i++) { if (i === 2) continue; const x = (i + R(0.3, 0.7)) / 5 * w, q = R(280, 420), hh = R(170, 290); p(x, q * 0.8, X => { junipers(c, X, 542 - hh, q * 0.42, 5, 34, '#4f6448', i * 9 + 2); WestLand.butte(c, X, 536, q, hh, 90 + i, { cap: 0.6 }); if (i % 2 === 0) pour(c, X + q * 0.1, 538 - hh, 528, 15, i + 20); for (let k = 0; k < 6; k++) QB.rock(c, X + R(-0.6, 0.6) * q, 536 + R(0, 8), R(12, 26), { mid: '#8f4e3c' }, k + i * 7); }); }
        p(w * 0.5, 260, X => WestLand.arch(c, X, 538, 330, 214, 7)); const f = ridge(27, w, 530, 9, 4); WestLand.plain(c, w, h, f, { top: '#a8644a', bot: '#6a3a3a', seed: 12, brush: 1.6 }); for (const [u, s, k] of [[0.05, 0.5, '1503'], [0.23, 0.42, '1204'], [0.43, 0.46, '1807'], [0.61, 0.4, '1306'], [0.77, 0.5, '1705'], [0.93, 0.44, '1204']]) p(u * w, 50, X => { const q = FLOOD.P['cactus' + (k === '1306' ? '1106' : k)]; c.save(); c.translate(X, f(u * w) + 8); c.scale(s, s); q.paint(c); c.restore(); }); air(c, w, h, 340, 540, '#b0706a', 0.02, 0.12);
      }) },
    ],
  });
  Backdrop.scene('w33dam', {
    sky: pure((c, w, h) => { QB.sky(c, w, h, [[0, '#2c4264'], [0.34, '#6b86a0'], [0.52, '#c4bcb6'], [0.64, '#ffd6a0'], [0.72, '#ffc083'], [1, '#f0a070']], { sun: [650, 328, 32, '#ffc88a'], seed: 12 }); GALE.rain(c, 130, 150, 380, 170, '#5a708a', 6, { a: 0.5 }); GALE.deck(c, w, { y: 130, n: 4, seed: 57, pal: ['#233350', '#334864', '#51677f', '#7a8a9a', '#a8aaae', '#dcc4ae', '#ffe0b0'] }); }),
    liveSky(t) { FLOOD.rags(t, 1); FLOOD.bolt(t); },
    layers: [
      { par: 0.05, w: 1.5, paint: pure((c, w, h) => { QB.range(c, w, h, { base: 414, amp: 140, n: 6, col: '#8a7f98', lite: '#e8c0a8', dark: '#65638a', haze: '#c9a8a0', snow: '#f6e8de', snowTo: 0.34, seed: 15 }); air(c, w, h, 270, 430, '#f0c4a4', 0.08, 0.46); }) },
      { par: 0.1, w: 1.7, paint: pure((c, w, h, R, p) => { const f = ridge(21, w, 420, 22, 3); for (let i = 0; i < 74; i++) { const x = R(0, w); p(x, 20, X => QB.tree(c, X, f(x) + 7, R(26, 54), { leaf: ['#4a6660', '#55705e', '#3f5a58'][i % 3], trunk: '#3a3440' }, i, 'pine')); } QB.hill(c, w, h, f, { top: '#75806c', bot: '#46586a', rim: '#ecc79a', seed: 4 }); air(c, w, h, 380, 540, '#d8a890', 0.16, 0.3); }) },
      { par: 0.18, w: 1.9, paint: pure((c, w, h, R, p) => { const P = WestLand.far(ROCK, 0.12, '#c08a86'); for (let i = 0; i < 5; i++) { const x = (i + R(0.2, 0.8)) / 5 * w, q = R(240, 380), hh = R(80, 150); p(x, q * 0.8, X => { junipers(c, X, 540 - hh, q * 0.5, 6, 40, '#4c6650', i * 5 + 60); WestLand.butte(c, X, 534, q, hh, 130 + i, { P, cap: 0.7 }); }); } const f = ridge(31, w, 520, 12, 3); for (let i = 0; i < 26; i++) { const x = R(0, w); p(x, 40, X => QB.tree(c, X, f(x) + 9, R(50, 86), { leaf: ['#46624e', '#54704f'][i & 1], trunk: '#453a3c' }, i + 40, 'pine')); } QB.hill(c, w, h, f, { top: '#6f7a58', bot: '#3f4c50', rim: '#e8c084', tex: 'grass', seed: 9 }); }) },
    ],
  });
  const R1 = GALE.rags('canyon', { n: 6, y: [146, 236], w: [140, 300], speed: 40, seed: 5, pal: { lite: '#8f8c98', mid: '#535f78', dark: '#2a354c', ink: '#121828' } }), R2 = GALE.rags('dam', { n: 5, y: [120, 210], w: [130, 280], speed: 46, seed: 8, pal: { lite: '#e0c8b4', mid: '#8f98a6', dark: '#566a84', ink: '#26344e' } }); FLOOD.rags = (t, k) => (k ? R2 : R1)(t);
  FLOOD.bolt = () => { const l = G.mst && G.mst.lightning; if (!l || l.t > 0.34 || G.mst.dk > 0.3) return; const k = l.t < 0.06 ? 1 : l.t < 0.1 ? 0.35 : l.t < 0.16 ? 0.9 : (0.34 - l.t) * 4; ctx.save(); ctx.fillStyle = `rgba(214,226,246,${0.26 * k})`; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = k; GALE.put(ALLEY.bolt(l.seed & 3), l.x * W, 128, 0.72); ctx.restore(); };
};

// the dark of the mine, with a hole round every light: [x, y, r]
FLOOD.dark = (k, lights) => {
  if (k < 0.02) return; const w = 240, h = 135, F = FLOOD._dark || (FLOOD._dark = Object.assign(document.createElement('canvas'), { width: w, height: h })), c = F.getContext('2d'), q = w / W; c.globalCompositeOperation = 'copy'; c.fillStyle = `rgba(12,9,24,${k})`; c.fillRect(0, 0, w, h); c.globalCompositeOperation = 'destination-out';
  for (const [x, y, r, s = 1] of lights) { const X = Cam.sx(x) * q, Y = Cam.sy(y) * q, R = r * (Cam.on ? Cam.z : 1) * q; if (X < -R || X > w + R || Y < -R || Y > h + R) continue; const e = c.createRadialGradient(X, Y, 0, X, Y, R); e.addColorStop(0, `rgba(0,0,0,${s})`); e.addColorStop(0.5, `rgba(0,0,0,${s * 0.6})`); e.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = e; c.fillRect(X - R, Y - R, R * 2, R * 2); }
  c.globalCompositeOperation = 'source-over'; ctx.save(); const s = canvas.width / W; ctx.setTransform(s, 0, 0, s, 0, 0); ctx.imageSmoothingEnabled = true; ctx.drawImage(F, 0, 0, W, H); ctx.restore();
};
