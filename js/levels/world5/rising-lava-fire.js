/* Pip & Bo - Level 5-4 Rising Lava: all that flows, burns and smokes in it, drawn with the pen (js/quill.js), and the coast
   where the ride ends.
     LAVA_FIRE.bed / crest / drop / gob   the lava: a painted bed that is slid along, its bright lip, what flies off it
     LAVA_FIRE.jet / arc / crown          lava that shoots up, runs off in a curve, boils where it breaks on a stone
     LAVA_FIRE.breath                     fire out of a stone mouth
     lavaFlame, lavaPuff, lavaPlume       a flame, one ball of smoke, a column of it
     LAVA_FIRE.cone                       the volcano from above
     LAVA_COAST                           the sea, the beach and the car of 5-1 that is parked there
   What moves is a kept picture that is slid, turned or scaled, or a shape filled a few times over: dark first, then red,
   orange and cream, each a little smaller. So a whole heap of flames has one pen line round it. */
'use strict';

// lava as a kind of water: the colours js/quill-water.js asks for
const LAVA_K = { deep: '#a5311c', mid: '#e0602a', lite: '#ffab45', foam: '#ffe59c', line: '#4d1711' };
const LAVA_HEAT = ['#4a1711', '#cf4524', '#f38d32', '#ffd46a', '#fff4c8'];

const LAVA_FIRE = {
  h: (i, n) => hash(i, n) % 1000 / 1000,
  c() { return Quill.raw(ctx); },
  t() { return reduceMotion ? 0.4 : G.clock; },

  /* ---------- the lava itself ---------- */
  // what lies under its skin: 480 px wide, repeats sideways; bright at the top, dark in the deep, in brushed bands
  bed(cold) {
    return artSprite('lavabed' + (cold ? 'c' : ''), 482, 342, 1, 0, c0 => {
      const c = Quill.raw(c0), q = cold ? ['#c5dbe0', '#86a7b6', '#56778c', '#33485e'] : ['#ffc255', '#f0852f', '#c8431f', '#7c221b'], ink = cold ? '#1f2f40' : '#52160f', lite = cold ? '#eef6f4' : '#ffdc86', R = Brush.rng(17), g = c.createLinearGradient(0, 0, 0, 340), n1 = Quill.n1;
      g.addColorStop(0, q[0]); g.addColorStop(0.09, q[1]); g.addColorStop(0.4, q[2]); g.addColorStop(1, q[3]); c.fillStyle = g; c.fillRect(-1, 0, 482, 342);
      const put = (x, f) => { f(x); f(x - 480); f(x + 480); }, sway = (x, y) => Math.sin(x * 0.01309 + y * 0.03) * (3 + y * 0.03) + Math.sin(x * 0.03927 + y * 0.07) * 2.4, lean = (x, y) => Math.cos(x * 0.01309 + y * 0.03) * 0.09, B = Quill.brush(c);
      for (let i = 0; i < 520; i++) { const y = 342 * Math.pow(R(), 1.25), k = y / 342, x = R(0, 480), l = R(38, 130) * (0.7 + k), z = R(), m = k < 0.12 ? qMix(q[0], z < 0.6 ? lite : q[1], R(0.2, 0.8)) : k < 0.45 ? qMix(q[1], z < 0.35 ? q[0] : q[2], R(0.2, 1)) : qMix(q[2], z < 0.3 ? q[1] : q[3], R(0.2, 1)), v = 1 + (i & 3), al = 0.62 - k * 0.2; put(x, X => B.dab(X, y + sway(X, y), lean(X, y), l, 0.13, m, v, al)); } B.done();
      // it folds as it creeps along: long pen lines that come and go, a bright edge under each
      const D = [], L = [], HA = []; for (let i = 0; i < 46; i++) { const u = i / 46, y = 12 + 320 * Math.pow(u, 1.4), x = R(0, 480), l = R(26, 74) * (1 + u), P = []; for (let k = 0; k <= 6; k++) { const s = (k / 6 - 0.5) * 2 * l; P.push([s, 3.6 * n1(i + 3, k * 0.9)]); } put(x, X => { const f = d => P.flatMap(p => [X + p[0], y + p[1] + sway(X + p[0], y) + d]); D.push(f(0)); if (i % 3) L.push(f(2.6 + u * 2)); for (let k = 0; k < l / 7; k++) { const s = -l * 0.7 + k * 9.5; if (n1(i, k * 0.7) > -0.2) HA.push([X + s, y + sway(X + s, y) + 1, X + s - 4, y + sway(X + s, y) - 6 - 5 * u]); } }); }
      Quill.lines(c, L, 2.2, Brush.a(lite, 0.6), { smooth: true, wob: 0.3, seed: 6, a: 0.5, b: 0.5 }); Quill.lines(c, HA, 0.9, Brush.a(ink, 0.42), { wob: 0.1, seed: 8, a: 0, b: 0.7 }); Quill.lines(c, D, 1.6, Brush.a(ink, 0.72), { smooth: true, wob: 0.4, seed: 7, a: 0.4, b: 0.5 });
    }, 1.4);
  },
  // lava in the shape of the closed path P (a QuillPath), its bed starting at y; o: how far it has slid
  pool(P, x0, x1, y, bot, o, cold) {
    const c = this.c(), sp = this.bed(cold); c.save(); P.on(c); c.fillStyle = cold ? '#33485e' : '#7c221b'; c.fill(); if (!cold) { c.save(); c.clip(); c.fillStyle = '#ef8d33'; c.fillRect(x0, y - 90, x1 - x0, 94); c.restore(); } c.clip(); for (let X = Math.floor((x0 - o) / 480) * 480 + o; X < x1; X += 480) blitSprite(sp, X, y); if (bot > y + 340) { c.fillStyle = cold ? '#33485e' : '#7c221b'; c.fillRect(x0, y + 340, x1 - x0, bot - y - 340); } c.restore();
  },
  // the lip of it along q = [x, y, x, y, ...]: a bright band, thick and thin, and the pen on top
  crest(q, cold, col, lw = 1.9) {
    const c = this.c(), n1 = Quill.n1; for (const [k, a, m] of [[7.5, cold ? 'rgba(240,250,250,0.5)' : 'rgba(255,226,130,0.55)', 0], [3.8, col, 0.6]]) { c.fillStyle = a; c.beginPath(); for (let i = 0; i < q.length; i += 2) c.lineTo(q[i], q[i + 1] + m); for (let i = q.length - 2; i >= 0; i -= 2) c.lineTo(q[i], q[i + 1] + Math.max(1.2, k * (0.75 + 0.7 * n1(7, q[i] * 0.03)))); c.closePath(); c.fill(); }
    Quill.line(c, q, lw, cold ? '#1f2f40' : '#4a1711', { a: 0, b: 0, seed: 5, wob: 0 });
  },
  // a piece that flies: torn off, its tail at the top, 20 px long
  drop(i) {
    return artSprite('lavadrop' + i, 30, 38, 15, 23, c0 => {
      const c = Quill.raw(c0), S = [[[1, -17], [2.6, -9], [5.8, -4], [6.8, 1.6], [3.4, 6.2], [-2.6, 5.4], [-6, 1], [-3.6, -4], [-2, -9]], [[-3, -14], [0.6, -7], [6, -5], [5.4, 1], [6.4, 4.6], [0.4, 6.6], [-5, 4], [-6.4, -1.4], [-3.4, -6]], [[3, -18], [2.4, -10], [4.4, -5], [4, 1], [1, 5.8], [-3.6, 4.4], [-4.8, -0.6], [-1.8, -6], [0.6, -12]], [[-1, -11], [5, -7], [7, -1], [4.6, 5], [-1, 6.8], [-6.6, 4], [-7, -2], [-4.4, -7.4]]][i], q = Quill.curve(S.flat(), true), P = Quill.path(g => { g.moveTo(q[0], q[1]); for (let k = 2; k < q.length; k += 2) g._add(q[k], q[k + 1], 0); g.closePath(); }), sc = (k, x, y) => { c.save(); c.translate(x, y); c.scale(k, k); P.on(c); c.restore(); };
      Quill.fill(c, P, '#cf4524'); sc(0.78, 0.7, -0.4); c.fillStyle = '#f0822c'; c.fill(); sc(0.52, 1.2, -0.6); c.fillStyle = '#ffcb5e'; c.fill(); sc(0.24, 1.8, -1); c.fillStyle = '#fff4c8'; c.fill(); Quill.ink(c, P, 1.6, '#4a1711', { seed: i + 2, wob: 0.2 });
    }, 2);
  },
  // drops: [x, y, vx, vy, r]
  drops(L) { L.forEach(([x, y, vx, vy, r], i) => { if (r < 0.6) return; ctx.save(); ctx.translate(x, y); ctx.rotate(Math.atan2(vy, vx) - 1.5708); const s = r / 6.4; ctx.scale(s, s * (0.75 + Math.min(0.6, Math.hypot(vx, vy) / 900))); blitSprite(this.drop(i % 4), 0, 0); ctx.restore(); }); },
  // a gob of lava, r big: a lump with a torn rim, cooling where it is far from the light
  gob(x, y, r, i, a = 1, turn = 0) { QWater.foam(x, y, r, i, LAVA_K, a, turn); },
  // a bubble that rises in it
  bubble(x, y, r) { const s = r / 10; ctx.save(); ctx.translate(x, y); ctx.scale(s, s); blitSprite(artSprite('lavabubble', 28, 28, 14, 14, c0 => { const c = Quill.raw(c0), P = Quill.path(g => g.ellipse(0, 0, 10, 9.4, 0, 0, 6.3)); Quill.fill(c, P, '#c9441f'); const e = Quill.cut(c, P); for (const [x, y, r, col] of [[1.2, -1.2, 8.6, '#e4682a'], [2, -2, 6.8, '#f0892f'], [2.6, -2.8, 4.6, '#f9ae45']]) { e.fillStyle = col; e.beginPath(); e.ellipse(x, y, r, r * 0.92, 0, 0, 6.3); e.fill(); } Quill.lines(e, [[-8, 1, -5.6, 5], [-6.4, 3.4, -3.4, 7], [-4, 5.4, -1, 8.2]], 0.9, 'rgba(90,27,18,0.6)', { wob: 0.1 }); Quill.glue(e); Quill.ink(c, P, 1.7, '#5a1b12', { seed: 4, wob: 0.2 }); Quill.line(c, [1.5, -6, 5, -4.4, 6.6, -1], 2, '#fff2c0', { smooth: true, wob: 0 }); c.fillStyle = '#fff2c0'; c.beginPath(); c.arc(3, -2.4, 1.1, 0, 6.3); c.fill(); }, 2), 0, 0); ctx.restore(); },

  /* ---------- lava that shoots up ---------- */
  // from (x, yb) up to y; half(u) = half its width there, u = 0 at the foot .. 1 at the top; bend(u): how far it leans
  jet(x, y, yb, half, bend, t, spd = 430, ta = 0) {
    if (yb - y < 12) return; const c = this.c(), n1 = Quill.n1, W2 = 80, sp = QWater.sheet(W2, LAVA_K), ky = sp.height / 288, len = yb - y, V = Cam.view(), up = Math.abs(ta) * half(1) * 1.1, a = Math.max(y - up, V.y - 20), b = Math.min(yb, V.y + V.h + 20), u = Y => clamp((yb - Y) / len, 0, 1), run = Y => Y + t * spd, side = (Y, s) => { const k = u(Y); return x + bend(k) + s * half(k) * (1 + 0.07 * n1(s + 5, run(Y) * 0.021) + 0.045 * n1(s + 9, run(Y) * 0.06)); };
    // slices of running lava, each as wide as the jet is there
    const st = 1; for (let Y = Math.floor(a / st) * st; Y < b; Y += st) { let l = side(Y, -1) + 1, r = side(Y, 1) - 1; if (Y < y) { const e = x + (Y - y) / ta; if (ta > 0) r = Math.min(r, e); else l = Math.max(l, e); if (r - l < 1) continue; } const src = ((run(Y) % 256) + 256) % 256; c.drawImage(sp, 0, src * ky, sp.width, st * ky, l, Y, r - l, st + 0.7); }
    // a cooler skin at both sides, streaks that overtake it, and the pen
    const E = [], S = []; for (const s of [-1, 1]) { const a = Math.max(ta * s > 0 ? y : y - up, V.y - 20); for (const [col, k] of [['rgba(207,69,36,0.92)', 1], ['rgba(243,141,50,0.8)', 0.45]]) { const L = [], M = []; for (let Y = a; Y <= b; Y += 12) { const X = side(Y, s), w = (k === 1 ? 5 : 11) + (k === 1 ? 9 : 5) * Math.max(0, n1(s + 15, run(Y) * 0.03) + 0.3); L.push([X, Y]); M.push([X - s * w * 1, Y]); } c.fillStyle = col; if (k < 1) { c.globalAlpha *= 0.55; } c.beginPath(); for (const [X, Y] of L) c.lineTo(X, Y); for (const [X, Y] of M.reverse()) c.lineTo(X, Y); c.fill(); if (k < 1) c.globalAlpha /= 0.55; } const q = []; for (let Y = a; Y <= b; Y += 10) q.push(side(Y, s), Y); E.push(q); }
    for (let i = 0; i < 26; i++) { const h = this.h(i, 31), off = (h * 2 - 1) * 0.8, l = 40 + 90 * this.h(i, 37), Y = yb + 60 - ((this.h(i, 41) * (len + 160) + t * spd * (1.3 + h * 0.4)) % (len + 160)), q = []; for (let k = 0; k <= 4; k++) { const z = Y + l * k / 4; if (z < y || z > yb) continue; q.push(x + bend(u(z)) + off * half(u(z)), z); } if (q.length > 5) S.push(q); }
    Quill.lines(c, S.filter((_, i) => i % 3), i => 1.6 + i % 3, 'rgba(255,240,190,0.8)', { smooth: true, wob: 0, a: 0.5, b: 0.5, each: true }); Quill.lines(c, S.filter((_, i) => i % 3 === 0), 1.8, 'rgba(120,34,20,0.55)', { smooth: true, wob: 0, a: 0.5, b: 0.5, each: true });
    for (const q of E) if (q.length > 3) Quill.line(c, q, 2, LAVA_HEAT[0], { smooth: true, wob: 0, a: 0, b: 0, seed: 4 });
  },
  // off an edge and down in a curve: from (x, y), out to side s, far px wide and fall px deep, w wide where it begins; it
  // breaks up into drops on its way down
  arc(x, y, s, far, fall, w, t, seed = 0) {
    const c = this.c(), n1 = Quill.n1, m = reduceMotion ? 0 : 1, f = q => [x + s * far * q + m * Math.sin(q * 6 - t * 7 + seed) * 5 * q, y - Math.sin(Math.min(1, q * 2.6) * 1.57) * far * 0.12 + q * q * fall], N = 26, A = []; for (let i = 0; i <= N; i++) { const q = i / N, a = f(q), b = f(Math.min(1, q + 0.02)), e = f(Math.max(0, q - 0.02)), dx = b[0] - e[0], dy = b[1] - e[1], l = Math.hypot(dx, dy) || 1, z = q * 9 - t * 6.4; A.push([a[0], a[1], -dy / l, dx / l, w * Math.pow(1 - q, 0.8) * (0.86 + 0.42 * n1(seed + 3, z) * Math.min(1, q * 4) + 0.2 * n1(seed + 7, z * 2.7)), 0.4 * n1(seed + 11, z * 0.8)]); }
    LAVA_HEAT.forEach((col, i) => { const k = [1, 0.98, 0.68, 0.4, 0.18][i], g = i ? 0 : 1.8; c.fillStyle = col; c.beginPath(); for (const [X, Y, nx, ny, h, o] of A) { const v = Math.max(0, h * k + (i < 4 ? 0 : -0.6)) + g, z = o * h * (1 - k); c.lineTo(X + nx * (v + z), Y + ny * (v + z)); } for (let j = A.length - 1; j >= 0; j--) { const [X, Y, nx, ny, h, o] = A[j], v = Math.max(0, h * k + (i < 4 ? 0 : -0.6)) + g, z = o * h * (1 - k); c.lineTo(X - nx * (v - z), Y - ny * (v - z)); } c.closePath(); c.fill(); });
    const L = []; for (let i = 0; i < 7; i++) { const q = this.h(i + seed * 7 + 40, 3), u = (t * 0.9 * m + i / 7) % 1, v = 0.45 + u * 0.7, a = f(v), b = f(v + 0.02), k = this.h(i + seed * 5 + 60, 9) - 0.5; L.push([a[0] + k * 26 * v, a[1] + k * 12, (b[0] - a[0]) * 60, (b[1] - a[1]) * 60, (2.2 + 3.6 * q) * Math.min(1, u * 5) * Math.min(1, (1 - u) * 3)]); } this.drops(L);
  },
  // where it breaks: gobs that boil along a line from (x0, y0) to (x1, y1), r big, dy = up or down they go
  crown(x0, y0, x1, y1, r, n, t, dy = 1, seed = 0) { for (let i = 0; i < n; i++) { const q = this.h(i + seed, 91), u = (t * (0.9 + q * 0.5) + i / n) % 1, v = (i + 0.5) / n, k = Math.sin(Math.min(1, u * 1.6) * 1.57); this.gob(x0 + (x1 - x0) * v + (q - 0.5) * r * 0.8, y0 + (y1 - y0) * v + dy * (u * r * 0.9 - r * 0.2), r * (0.5 + 0.5 * k) * (0.8 + 0.4 * q) * (1 - u * u * 0.5), i + seed, Math.min(1, (1 - u) * 4), Math.sin(i * 2 + u * 2) * 0.7); } },

  // it heaves up on this side: a gust is coming. k: how far along it is, 0..1
  swell(x, y, k, t) {
    const n = 7; for (let i = 0; i < n; i++) { const v = i / (n - 1) * 2 - 1, q = this.h(i, 53); this.gob(x + v * (34 + 10 * k), y + 20 - (12 + 26 * k) * (1 - v * v) + Math.sin(t * 9 + i * 2) * 2, (15 + 9 * k) * (0.9 + 0.3 * q), i, 1, Math.sin(i * 3 + t) * 0.5); }
    for (let i = 0; i < 6; i++) { const q = this.h(i, 57), u = (t * (1.1 + q) + i / 6) % 1, v = (i + 0.5) / 3 - 1; this.bubble(x + v * (30 + 8 * k), y + 14 - (10 + 24 * k) * (1 - v * v) - u * 9, (4 + 6 * q) * (0.4 + 0.6 * k) * Math.sin(Math.min(1, u * 1.2) * 1.5708) * (u > 0.92 ? 0.5 : 1)); }
  },

  // something fell in: a crown of drops, the lava that closes over it, smoke. s: seconds since, k: how big
  plop(x, y, s, k, seed) {
    if (s < 0.75) { const D = [], n = 8 + Math.round(5 * k); for (let i = 0; i < n; i++) { const q = this.h(i + seed, 61), v = (i + 0.5) / n * 2 - 1, vx = v * (90 + 70 * q) * k, vy = -(250 + 190 * this.h(i + seed, 67)) * Math.sqrt(k) * (1 - 0.35 * v * v), Y = vy * s + 560 * s * s; if (Y < 6) D.push([x + v * 9 * k + vx * s, y + Y, vx, vy + 1120 * s, (2.6 + 4.2 * q) * k * Math.min(1, (0.75 - s) * 4)]); }
      const u = s / 0.75, r = 12 * k * (0.5 + 0.7 * Math.sin(Math.min(1, u * 2.4) * 1.57)); for (let i = 0; i < 4; i++) this.gob(x + (i - 1.5) * 13 * k * (0.6 + u), y + 1 - 7 * k * Math.sin(u * 3.14) * (i % 3 ? 1 : 0.5), r * (i % 3 ? 1 : 0.75), i + seed, Math.min(1, (1 - u) * 3), i); this.drops(D); }
    for (let i = 0; i < 4; i++) { const u = (s - 0.1 - i * 0.09) / 1.1; if (u > 0 && u < 1) lavaPuff(x + (this.h(i + seed, 71) - 0.5) * 34 * k * (0.5 + u), y - 12 * k - 58 * u * (0.7 + 0.5 * this.h(i + seed, 73)), (7 + 11 * u) * k, 0, 0.7 * Math.min(1, u * 6) * (1 - u), i + seed); }
  },

  /* ---------- fire ---------- */
  // tongues of flame as one mass: L = [[x, y, length, width, angle], ...], heat: how many of the colours, from the dark rim up
  tongues(L, k = 1, o = {}) {
    const c = this.c(); for (const [i, s, w] of o.few ? [[0, 1, 1.5], [1, 0.95, 0], [2, 0.66, 0], [4, 0.34, 0]] : [[0, 1, 1.6], [1, 0.97, 0], [2, 0.76, 0], [3, 0.52, 0], [4, 0.3, 0]]) {
      c.fillStyle = LAVA_HEAT[i]; c.globalAlpha = k; c.beginPath(); if (o.body) o.body(c, s, w); for (const [x, y, l0, w0, a, b = 0] of L) { const l = l0 * s + w * 1.2, h = w0 * (0.3 + 0.7 * s) + w, co = Math.cos(a), si = Math.sin(a), p = (u, v) => [x + co * u - si * v, y + si * u + co * v], q = [p(-h * 0.5, 0), p(-h * 0.5, -h), p(l * 0.3, -h * 1.15), p(l * 0.46, -h * 0.42 + b), p(l, b * 1.6), p(l * 0.52, h * 0.34 + b), p(l * 0.34, h * 1.15), p(-h * 0.5, h)]; c.moveTo(q[0][0], q[0][1]); c.bezierCurveTo(q[1][0], q[1][1], q[2][0], q[2][1], q[3][0], q[3][1]); c.quadraticCurveTo((q[3][0] + q[4][0]) / 2, (q[3][1] + q[4][1]) / 2, q[4][0], q[4][1]); c.quadraticCurveTo(q[5][0], q[5][1], q[6][0], q[6][1]); c.bezierCurveTo(q[6][0], q[6][1], q[7][0], q[7][1], q[0][0], q[0][1]); c.closePath(); } c.fill();
    } c.globalAlpha = 1;
  },
  // fire that a stone mouth breathes out: from (x, y) to side d, len long
  breath(x, y, d, len, t, k) {
    if (len < 8) return; const L = [], n = 15; for (let i = 0; i < n; i++) { const q = this.h(i, 31), u = (t * (1.5 + q * 0.5) + i / n) % 1, X = x + d * len * u * 0.86, w = (5 + 11 * Math.sin(Math.min(1, u * 1.25 + 0.16) * 1.75)) * (0.8 + q * 0.4), side = (q - 0.5) * 2; L.push([X, y + side * (2 + 7 * u) - u * u * 5, Math.min(len * 1.02 - len * u * 0.86, 26 + 50 * q * (0.5 + u)) + 6, w, (d > 0 ? 0 : 3.1416) + d * (side * 0.2 - u * 0.12), Math.sin(t * 21 + i * 2) * 3 * u]); } L.push([x, y, Math.min(len, 54), 7, d > 0 ? 0 : 3.1416, 0]);
    // the body of the flame, from the mouth to its tip; the tongues lick out of it
    const n1 = Quill.n1, m = Math.max(5, Math.round(len / 14)); this.tongues(L, k, { body: (c, s, w) => {
      const edge = v => { const out = []; for (let j = 0; j <= m; j++) { const u = j / m, h = (6 + 13 * Math.sin(Math.min(1, u * 1.15 + 0.1) * 2.6)) * (0.24 + 0.76 * s) * (1 + 0.38 * n1(21 + v, u * len * 0.022 - t * 6)) + w; out.push([x + d * len * u * (0.72 + 0.26 * s), y - u * u * 6 + v * (j === m ? 0 : h) + 5 * u * n1(33, u * 3 - t * 5)]); } return out; };
      const A = edge(-d), B = edge(d).reverse(); [...A, ...B].forEach((q, i) => (i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]))); c.closePath(); } });
  },

  /* ---------- the volcano from above ---------- */
  cone() {
    return artSprite('lavacone', 1140, 300, 570, 70, c0 => {
      const c = Quill.raw(c0), R = Brush.rng(12), ink = '#1d1426', n1 = Quill.n1, col = '#5d4f6a', dark = '#3a3050', lite = '#a593ac';
      // how the flank falls away from a spot on the rim (a: -1 left .. 1 right) at v = 0 the rim .. 1 the foot
      const at = (a, v) => { const e = Math.pow(v, 1.35), x0 = a * 134, x1 = a * 575; return [x0 + (x1 - x0) * (v * 0.62 + e * 0.38) + n1(9 + Math.round(a * 20), v * 5) * 9 * v, 13 - Math.abs(a) * 13 + v * (212 - 24 * a * a) + n1(3, a * 9 + v * 4) * 3]; }, rib = (a, v0, v1, m = 9) => { const q = []; for (let i = 0; i <= m; i++) q.push(...at(a, v0 + (v1 - v0) * i / m)); return q; };
      const P = Quill.path(g => { for (let i = 0; i <= 14; i++) { const p = at(-1, 1 - i / 14); i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]); } for (let i = 0; i <= 20; i++) { const a = 3.1416 - i / 20 * 3.1416; g.lineTo(Math.cos(a) * 134, Math.sin(a) * 26); } for (let i = 0; i <= 14; i++) { const p = at(1, i / 14); g.lineTo(p[0], p[1]); } g.lineTo(570, 232); g.lineTo(-570, 232); g.closePath(); });
      const e = Quill.cut(c, P), g = e.createLinearGradient(-400, 0, 420, 0); g.addColorStop(0, '#372c4a'); g.addColorStop(0.45, col); g.addColorStop(0.8, '#84748f'); g.addColorStop(1, '#6b5e7c'); e.fillStyle = g; e.fillRect(-580, -10, 1160, 250);
      // ridges and gullies: strips that lean to the light or away from it, brushed downhill
      const n = 40, B = Quill.brush(e); for (let i = 0; i < n; i++) { const a = -1 + 2 * i / n, b = a + 2 / n, m = R(0.3, 0.7), q = [rib(a, 0, 1), rib(a + (b - a) * m, 0.02, 1), rib(b, 0, 1)]; for (const [k, z, al] of [[0, dark, 0.62], [1, qMix(lite, '#cbbccd', clamp(a, 0, 1)), 0.42]]) { e.fillStyle = Brush.a(z, al * (k ? 0.55 + 0.45 * (a + 1) / 2 : 1 - 0.3 * (a + 1) / 2)); e.beginPath(); const l = q[k], r = q[k + 1]; for (let j = 0; j < l.length; j += 2) e.lineTo(l[j], l[j + 1]); for (let j = r.length - 2; j >= 0; j -= 2) e.lineTo(r[j], r[j + 1]); e.fill(); } }
      for (let i = 0; i < 420; i++) { const a = R(-1, 1), v = Math.pow(R(), 0.8), p = at(a, v), q = at(a, Math.min(1, v + 0.05)), z = R(); B.dab(p[0], p[1], Math.atan2(q[1] - p[1], q[0] - p[0]), R(26, 70), 0.16, z < 0.4 ? dark : z < 0.7 ? col : qMix(lite, '#e0a58c', 0.3 * (1 - v)), 1 + (i & 3), 0.42); } B.done();
      const G = [], G2 = [], HA = [], BL = []; for (let i = 0; i <= n; i++) { const a = -1 + 2 * i / n; if (R() < 0.85) G.push(rib(a, R(0, 0.06), R(0.4, 1))); if (R() < 0.6) { const v = R(0.2, 0.6); G2.push(rib(a + 0.02, v, v + R(0.1, 0.3), 5)); } for (let k = 0; k < 13; k++) { const v = 0.05 + k * 0.074 + R(-0.02, 0.02), p = at(a, v), q = at(a + 0.026, v + 0.03); if (R() < 0.85 - a * 0.35) HA.push([p[0], p[1], q[0], q[1] + 4]); } }
      for (let i = 0; i < 60; i++) { const p = at(R(-1, 1), R(0.25, 1)); BL.push([p[0], p[1], R(3, 9)]); } Quill.lines(e, HA, 0.95, Brush.a(ink, 0.45), { wob: 0.2, seed: 6, a: 0, b: 0.7 }); Quill.lines(e, G2, 1, Brush.a('#e8d6de', 0.35), { wob: 0.4, seed: 4 }); Quill.lines(e, G, 1.5, Brush.a(ink, 0.66), { wob: 0.6, seed: 5, a: 0.05, b: 0.6 });
      for (const [x, y, r] of BL) { const Q = Quill.path(q => { for (let k = 0; k < 7; k++) q.lineTo(x + Math.cos(k * 0.9) * r * R(0.75, 1.1), y - Math.abs(Math.sin(k * 0.9 * 0.5)) * r * R(0.6, 0.9)); q.closePath(); }); Quill.fill(e, Q, qMix(col, lite, 0.45)); Quill.ink(e, Q, 1, ink, { seed: 3, wob: 0.1 }); }
      // rivers of lava down the gullies, each in its own banks
      for (const [a, v1, w] of [[-0.74, 0.95, 11], [-0.31, 1, 15], [-0.24, 0.42, 7], [0.13, 0.72, 9], [0.42, 1, 13], [0.86, 0.86, 9]]) { const q = []; for (let i = 0; i <= 12; i++) { const v = v1 * i / 12, p = at(a + 0.03 * Math.sin(v * 9 + a * 7), v); q.push(p[0], p[1] - 2); } for (const [k, z, al] of [[3.4, '#ff7a30', 0.16], [2, '#ff8a3a', 0.2], [1.25, ink, 0.9], [1, '#b8371d', 1], [0.66, '#ee7a2c', 1], [0.3, '#ffd87c', 1]]) Quill.line(e, q, w * k, Brush.a(z, al), { smooth: true, seed: 3, wob: 0.6, a: 0, b: 0.5 }); } Quill.glue(e);
      Quill.line(c, rib(-1, 0, 1, 14), 2.2, ink, { seed: 4, wob: 0.6, a: 0, b: 0 }); Quill.line(c, rib(1, 0, 1, 14), 1.8, ink, { seed: 5, wob: 0.6, a: 0, b: 0 });
      // the crater: its far wall inside, the lake of fire, then broken blocks all round the rim
      const el = (rx, ry, y) => Quill.path(q => q.ellipse(0, y, rx, ry, 0, 0, 6.3)), I = el(120, 22, 1); Quill.fill(c, el(135, 28, 0), '#6d5d74'); Quill.fill(c, I, '#4a2430'); const f = Quill.cut(c, I), W1 = []; for (let i = 0; i < 46; i++) { const a = 3.1416 + i / 45 * 3.1416, x = Math.cos(a) * 119, y = 1 + Math.sin(a) * 22; W1.push([x, y, x * 0.94, y + 7 + 6 * R()]); } Quill.lines(f, W1, 1.3, 'rgba(24,10,18,0.7)', { wob: 0.2 });
      const g2 = f.createRadialGradient(0, 9, 4, 0, 9, 112); g2.addColorStop(0, '#fff3b8'); g2.addColorStop(0.35, '#ffb64a'); g2.addColorStop(1, '#d9481f'); Quill.fill(f, el(112, 17.5, 8), g2); const S = [], Q = Quill.brush(f); for (let i = 0; i < 60; i++) { const a = R(0, 6.28), r = R(0.1, 1), x = Math.cos(a) * 104 * r, y = 8 + Math.sin(a) * 15 * r; Q.dab(x, y, 0, R(14, 40), 0.16, R.pick(['#ffe08a', '#e2602a', '#ff9c3c']), 1 + (i & 3), 0.5); if (r > 0.55 && i % 2) { const w = R(7, 15); S.push(Quill.path(q => { for (let k = 0; k < 7; k++) q.lineTo(x + Math.cos(k * 0.9) * w * R(0.7, 1), y + Math.sin(k * 0.9) * w * 0.24 * R(0.7, 1)); q.closePath(); })); } } Q.done(); for (const p of S) { Quill.fill(f, p, '#6b2a22'); Quill.ink(f, p, 0.9, ink, { seed: 2, wob: 0.1 }); } Quill.ink(f, el(112, 17.5, 8), 1.8, '#fff0b0', { seed: 5, wob: 0.3 }); Quill.glue(f); Quill.ink(c, I, 1.6, ink, { seed: 5, wob: 0.4 });
      const K = []; for (let i = 0; i < 44; i++) K.push([i / 44 * 6.283 + R(-0.03, 0.03), R(0.8, 1.35), R()]); K.sort((p, q) => Math.sin(p[0]) - Math.sin(q[0])); for (const [a, r, z] of K) { const x = Math.cos(a) * 128, y = Math.sin(a) * 25, w = 11.5 * r, h = (8 + 6 * (Math.sin(a) + 1) / 2) * r, Q2 = Quill.path(q => { q.moveTo(x - w * 0.95, y + h * 0.35); q.lineTo(x - w * 0.8, y - h * 0.4); q.lineTo(x - w * 0.2, y - h * (0.75 + 0.3 * z)); q.lineTo(x + w * 0.6, y - h * 0.6); q.lineTo(x + w, y + h * 0.1); q.lineTo(x + w * 0.7, y + h * 0.5); q.closePath(); }); Quill.fill(c, Q2, qMix('#74637a', '#a893a6', z * 0.7)); c.fillStyle = 'rgba(30,18,36,0.4)'; c.beginPath(); c.moveTo(x - w * 0.95, y + h * 0.35); c.lineTo(x - w * 0.8, y - h * 0.4); c.lineTo(x - w * 0.3, y - h * 0.2); c.lineTo(x - w * 0.1, y + h * 0.4); c.fill(); if (Math.sin(a) < 0.1) { c.fillStyle = 'rgba(255,140,60,0.5)'; c.beginPath(); c.moveTo(x - w * 0.9, y + h * 0.3); c.lineTo(x + w * 0.9, y + h * 0.1); c.lineTo(x + w * 0.7, y + h * 0.5); c.fill(); } Quill.ink(c, Q2, 1.4, ink, { seed: 3, wob: 0.2 }); }
      // its foot is lost in the haze of the night
      c.globalCompositeOperation = 'destination-out'; const m = c.createLinearGradient(0, 150, 0, 226); m.addColorStop(0, 'rgba(0,0,0,0)'); m.addColorStop(1, 'rgba(0,0,0,0.75)'); c.fillStyle = m; c.fillRect(-570, 150, 1140, 84); c.globalCompositeOperation = 'source-over';
    }, 1);
  },
};

function lavaPlop(x, y, k) { const L = G.mst.plops || (G.mst.plops = []); L.push({ x, y, k, at: G.clock, n: Math.round(x) % 50 }); if (L.length > 10) L.shift(); }
function lavaPlops() { for (const q of G.mst.plops || []) { const s = G.clock - q.at; if (s >= 0 && s < 1.6 && Cam.see(q.x, q.y, 120)) LAVA_FIRE.plop(q.x, q.y, s, q.k, q.n); } }

/* ---------- fire and smoke that move ---------- */
function lavaFlame(x, y, s, t) {
  if (reduceMotion) t = 0.6; const f = 0.92 + 0.08 * Math.sin(t * 11 + x), L = []; for (const [dx, l, w, p] of [[-0.34, 0.82, 0.2, 0], [0.33, 0.9, 0.21, 2], [0, 1.62, 0.34, 4]]) L.push([x + dx * s, y - s * 0.1, s * l * f * (1 + 0.12 * Math.sin(t * 8.3 + p + x)), s * w, -1.5708 + dx * 0.24 + Math.sin(t * 5.1 + p + x) * 0.09, Math.sin(t * 7.3 + p * 2 + x) * s * 0.09]);
  LAVA_FIRE.tongues(L, 1, { few: s < 18 }); if (reduceMotion) return; const c = Quill.raw(ctx); c.fillStyle = '#ffc25c'; for (let i = 0; i < 2; i++) { const u = (t * 0.8 + i * 0.47 + x * 0.013) % 1, r = s * 0.055 * (1 - u); c.beginPath(); c.arc(x + Math.sin(u * 6 + i * 3 + x) * s * 0.34, y - s * (1 + u * 1.6), r, 0, 6.3); c.fill(); }
}
// one ball of smoke, r big. kinds: 0 night, 1 lit by fire, 2 morning, 3 steam
function lavaPuff(x, y, r, kind, a, turn = 0) {
  const v = Math.abs(Math.round(turn * 10)) % 3, sp = artSprite('lavapuff' + kind + v, 216, 200, 108, 104, c0 => {
    const c = Quill.raw(c0), pal = [{ lite: '#a3a7c4', mid: '#6d7296', dark: '#454a70', ink: '#24264a' }, { lite: '#ffc079', mid: '#cf7450', dark: '#7e4450', ink: '#3d1c2c' }, { lite: '#fbe6d2', mid: '#cdb2bb', dark: '#937f99', ink: '#54465f' }, { lite: '#ffffff', mid: '#dcebec', dark: '#a9c5cf', ink: '#4e7080' }][kind], R = Brush.rng(kind * 5 + v + 3);
    QB.billow(c, [[-40 + R(-6, 6), 18, R(25, 32)], [40 + R(-6, 6), 16, R(25, 32)], [0, 26, 34], [-20 + R(-6, 6), -18, R(30, 36)], [24 + R(-6, 6), -12, R(28, 34)], [R(-4, 8), -40, R(20, 26)]], pal, kind * 3 + v + 1);
  }, 1.2);
  ctx.save(); ctx.globalAlpha *= clamp(a * 1.25, 0, 1); ctx.translate(x, y); if (turn) ctx.rotate(Math.sin(turn) * 0.5); ctx.scale(r / 74, r / 74); blitSprite(sp, 0, 0); ctx.restore();
}
// a column of smoke, lit from below
function lavaPlume(t, x, y, k, day) {
  for (let i = 15; i >= 0; i--) { const u = (i + (t * 0.24) % 1) / 16, n = i - Math.floor(t * 0.24), r = (20 + u * 96) * k, X = x + Math.sin(n * 1.9 + t * 0.2) * (6 + 30 * u) * k + u * u * 150 * k, Y = y - Math.pow(u, 0.85) * 330 * k, w = Math.max(0, 1 - u * 2.1), a = Math.min(1, u * 14); lavaPuff(X, Y, r, day ? 2 : 0, 0.9 * Math.min(1, (1 - u) * 1.5) * a, n * 1.3); if (w > 0) lavaPuff(X, Y + r * 0.2, r * 0.86, 1, 0.75 * w * (day ? 0.5 : 1) * a, n * 0.7); }
}

/* ---------- the coast at the end of the ride ---------- */
const LAVA_COAST = {
  SPRAY: { deep: '#5f97a3', mid: '#a9cdcd', lite: '#dcece4', foam: '#fbf8ea', line: '#2f5866' },   // white water, for QWater.foam
  sea() {
    return artSprite('lavasea', 482, 252, 1, 0, c0 => {
      const c = Quill.raw(c0), q = ['#9ed0cb', '#4d9fae', '#23677f'], R = Brush.rng(23), g = c.createLinearGradient(0, 0, 0, 250); g.addColorStop(0, q[0]); g.addColorStop(0.24, q[1]); g.addColorStop(1, q[2]); c.fillStyle = g; c.fillRect(-1, 0, 482, 252); const put = (x, f) => { f(x); f(x - 480); f(x + 480); }, B = Quill.brush(c);
      for (let i = 0; i < 300; i++) { const y = 252 * Math.pow(R(), 1.2), k = y / 252, x = R(0, 480), l = R(34, 110) * (0.7 + k * 0.7), z = R(), m = k < 0.22 ? qMix(q[0], z < 0.5 ? '#ffe6bf' : q[1], R(0.1, 0.6)) : qMix(q[1], z < 0.35 ? q[0] : q[2], R(0.2, 1)), v = 1 + (i & 3); put(x, X => B.dab(X, y, Math.sin(x * 0.02) * 0.05, l, 0.12, m, v, 0.5)); } B.done();
      // small waves: a dark hollow, a light back, the glitter of the low sun
      const D = [], L = [], F = []; for (let i = 0; i < 62; i++) { const u = i / 62, y = 12 + 232 * Math.pow(u, 1.3), x = R(0, 480), l = R(12, 30) * (1 + u * 1.6), s = [[-l, 1.6], [-l * 0.45, -1.8 - u * 3], [0, -0.4], [l * 0.45, -1.6 - u * 2], [l, 1.4]]; put(x, X => { D.push(s.flatMap(p => [X + p[0], y + p[1]])); L.push(s.slice(0, 3).flatMap(p => [X + p[0] + 3, y + p[1] + 2.6 + u * 2])); if (i % 3 === 0) F.push([X - l * 0.3, y + 7, X + l * 0.4, y + 6.6]); }); } Quill.lines(c, L, 2, 'rgba(236,246,232,0.6)', { smooth: true, wob: 0, a: 0.5, b: 0.5 }); Quill.lines(c, F, 1.6, 'rgba(255,226,170,0.55)', { wob: 0, a: 0.5, b: 0.5 }); Quill.lines(c, D, 1.25, 'rgba(18,48,66,0.7)', { smooth: true, wob: 0, a: 0.4, b: 0.5 });
    }, 1.4);
  },
  // sea in the shape of P, from x0 to x1, its top at y, slid by o, a: how clear it is
  water(P, x0, x1, y, bot, o, a = 1) { const c = Quill.raw(ctx), sp = this.sea(); c.save(); c.globalAlpha = a; P.on(c); c.clip(); c.fillStyle = '#23677f'; if (bot > y + 249) c.fillRect(x0, y + 249, x1 - x0, bot - y); for (let X = Math.floor((x0 - o) / 480) * 480 + o; X < x1; X += 480) blitSprite(sp, X, y); c.restore(); },
  // white water along q, k thick
  foam(q, k, seed = 1, line = 0.8) { const c = Quill.raw(ctx), n1 = Quill.n1; c.fillStyle = '#f6f3e6'; c.beginPath(); for (let i = 0; i < q.length; i += 2) c.lineTo(q[i], q[i + 1] - k * 0.35); for (let i = q.length - 2; i >= 0; i -= 2) c.lineTo(q[i], q[i + 1] + k * (0.55 + 0.55 * n1(seed, q[i] * 0.022 + q[i + 1] * 0.03) + 0.25 * n1(seed + 3, q[i] * 0.06))); c.closePath(); c.fill(); Quill.line(c, q.map((v, i) => (i & 1 ? v - k * 0.35 : v)), 1.4, `rgba(24,58,76,${line})`, { a: 0, b: 0, seed, wob: 0 }); },

  /* the beach: 0, 0 = where the sand comes out of the water. The land rises to the right */
  top: x => (x < 0 ? -6 - x * 0.16 + x * x * 0.0011 : -6 - 30 * (1 - Math.exp(-x / 130)) - x * 0.022) + 2.6 * Quill.n1(5, x * 0.02),
  sand() {
    return artSprite('lavasand', 1190, 330, 420, 80, c0 => {
      const c = Quill.raw(c0), f = this.top, ink = '#5a3c28', R = Brush.rng(14), P = Quill.path(g => { g.moveTo(-416, 246); for (let x = -416; x <= 766; x += 8) g.lineTo(x, f(x)); g.lineTo(766, 246); g.closePath(); }), e = Quill.cut(c, P), g = e.createLinearGradient(0, -60, 0, 240); g.addColorStop(0, '#f1d9a6'); g.addColorStop(0.32, '#dcb67c'); g.addColorStop(1, '#a87850'); e.fillStyle = g; e.fillRect(-420, -80, 1190, 330);
      const slope = x => Math.atan2(f(x + 10) - f(x - 10), 20), B = Quill.brush(e); for (let i = 0; i < 620; i++) { const x = R(-420, 770), u = Math.pow(R(), 1.2), d = u * 270, z = R(); B.dab(x, f(x) + d, slope(x) * (1 - u * 0.5) + R(-0.06, 0.06), R(40, 130), 0.14, z < 0.4 ? '#fbeac2' : z < 0.75 ? '#c99c66' : '#e6c48c', 1 + (i & 3), 0.4 - u * 0.12); }
      // wet and dark where the waves reach
      for (let i = 0; i < 150; i++) { const x = -420 + 470 * R(), d = R(0, 250); B.dab(x + d * 0.35, f(x) + d, slope(x) * 0.7, R(50, 120), 0.2, R() < 0.5 ? '#8d6b52' : '#a08566', 1 + (i & 3), 0.42); } B.done();
      const L = [], L2 = [], HA = [], D = []; for (let k = 0; k < 13; k++) { const d0 = 10 + k * 17 + k * k * 0.6; for (let x = R(-60, 20); x < 760; x += R(90, 200)) { const l = R(50, 150), q = [], q2 = []; for (let X = x; X < Math.min(764, x + l); X += 11) { const Y = f(X) + d0 + Math.sin(X * 0.021 + k * 1.8) * 5; q.push(X, Y); q2.push(X + 1, Y + 2.4); if (R() < 0.5) HA.push([X, Y + 1, X - 4, Y + 6]); } if (q.length > 5) { L.push(q); L2.push(q2); } } } Quill.lines(e, L2, 2, 'rgba(255,246,216,0.6)', { smooth: true, wob: 0.3, seed: 4 }); Quill.lines(e, HA, 0.8, Brush.a(ink, 0.4), { wob: 0.1, seed: 8, a: 0, b: 0.7 }); Quill.lines(e, L, 1.1, Brush.a(ink, 0.5), { smooth: true, wob: 0.4, seed: 5 });
      for (let i = 0; i < 900; i++) { const x = R(-420, 766), d = 2 + 240 * Math.pow(R(), 1.3); D.push([x, f(x) + d, R(0.4, 1.2)]); } e.fillStyle = Brush.a(ink, 0.45); e.beginPath(); for (const [x, y, r] of D) { e.moveTo(x + r, y); e.arc(x, y, r, 0, 6.3); } e.fill();
      // tyre tracks from the right, up to the car
      for (const o of [30, 52]) { const q = [], T1 = []; for (let x = 330; x < 770; x += 9) { q.push(x, f(x) + o + (x - 330) * 0.05); T1.push([x, f(x) + o - 2.6 + (x - 330) * 0.05, x + 3, f(x) + o + 2.6 + (x - 330) * 0.05]); } Quill.line(e, q, 6, 'rgba(120,82,54,0.4)', { a: 0.02, b: 0, wob: 0.3 }); Quill.lines(e, T1, 1, Brush.a(ink, 0.6), { wob: 0.1 }); } Quill.glue(e);
      const T1 = []; for (let x = -416; x <= 766; x += 8) T1.push(x, f(x)); Quill.line(c, T1, 1.7, Brush.a(ink, 0.85), { a: 0, b: 0, seed: 5, wob: 0.4 });
      // what the sea left: shells, pebbles, a starfish, weed; each half in the sand with its own shadow
      const put = (x, d, fn) => { c.save(); c.translate(x, f(x) + d); c.fillStyle = 'rgba(84,52,36,0.35)'; c.beginPath(); c.ellipse(-2, 2.4, 9, 2.6, 0, 0, 6.3); c.fill(); fn(); c.restore(); }, shell = (col, s) => () => { const q = Quill.path(g2 => { g2.moveTo(-1.6 * s, 2 * s); g2.lineTo(1.6 * s, 2 * s); g2.lineTo(6 * s, -2.4 * s); g2.quadraticCurveTo(4 * s, -7 * s, 0, -7.4 * s); g2.quadraticCurveTo(-4 * s, -7 * s, -6 * s, -2.4 * s); g2.closePath(); }); Quill.form(c, q, col, { size: [4, 8], ink: '#5a3630', seed: 3, w: 1.2 }); Quill.lines(c, [-3.6, -1.8, 0, 1.8, 3.6].map(v => [v * 0.2 * s, 1.6 * s, v * s, -5.6 * s]), 0.7, 'rgba(90,54,48,0.8)', { wob: 0.1 }); }, stone = (r, i) => () => { const q = Quill.path(g2 => { for (let k = 0; k < 8; k++) g2.lineTo(Math.cos(k * 0.785) * r * (0.86 + 0.2 * InkLand.h(k, i)), Math.sin(k * 0.785) * r * 0.6 - r * 0.2); g2.closePath(); }); Quill.form(c, q, ['#a39a92', '#8a7f86', '#c0a890'][i % 3], { size: [4, 10], ink: '#4a3a38', seed: i, w: 1.2 }); };
      put(64, 26, shell('#e8a990', 1)); put(150, 62, shell('#f0dcc0', 0.8)); put(18, 58, shell('#d9b5c0', 0.9)); put(250, 88, stone(7, 1)); put(262, 92, stone(4.6, 2)); put(96, 84, stone(8.4, 3)); put(108, 90, stone(5, 4)); put(560, 70, stone(8, 5)); put(30, 100, stone(6, 7));
      put(196, 34, () => { const q = Quill.path(g2 => { for (let i = 0; i < 10; i++) { const a = -1.4 + i * 0.6283, r = i & 1 ? 3.4 : 9; g2.lineTo(Math.cos(a) * r, Math.sin(a) * r * 0.62); } g2.closePath(); }); Quill.form(c, q, '#d9734a', { size: [4, 9], ink: '#5a2a20', seed: 4, w: 1.3 }); c.fillStyle = '#f5c9a0'; for (let i = 0; i < 5; i++) { const a = -1.4 + i * 1.2566; for (const r of [2, 4.6]) { c.beginPath(); c.arc(Math.cos(a) * r, Math.sin(a) * r * 0.62, 0.7, 0, 6.3); c.fill(); } } });
      // grass on the dune at the back
      for (let i = 0; i < 26; i++) { const x = i < 9 ? 300 + R(0, 60) : R(420, 766), y = f(x) + 1; c.fillStyle = 'rgba(84,60,40,0.3)'; c.beginPath(); c.ellipse(x, y + 1, 9, 2, 0, 0, 6.3); c.fill(); for (const [col, k] of [['#5f6d3e', 1], ['#8d9a55', 0.9], ['#c0bd78', 0.7]]) { c.fillStyle = col; c.beginPath(); for (let j = 0; j < 5; j++) QB.leafTo(c, x + R(-5, 5), y + 1, R(13, 27) * k, -1.57 + R(-0.6, 0.6), 0.08); c.fill(); } }
      // its left end goes down into the deep and is lost there
      c.globalCompositeOperation = 'destination-out'; const m = c.createLinearGradient(-400, 40, -150, -60); m.addColorStop(0, 'rgba(0,0,0,1)'); m.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = m; c.fillRect(-420, -80, 420, 330); c.globalCompositeOperation = 'source-over';
    }, 1.2);
  },
  palm(i) { return artSprite('lavapalm' + i, 300, 320, 150, 290, c0 => { const c = Quill.raw(c0); Quill.whole(() => QB.tree(c, 0, 0, [226, 262][i], { leaf: ['#5f8f4c', '#6f9a4e'][i], trunk: '#94704c' }, [3, 8][i], 'palm')); }, 1.3); },
  // the open car from the road trip (5-1), seen from the side: 0, 0 = the ground under its middle; it looks to the left, to the sea
  car() { return artSprite('lavacar', 196, 112, 98, 96, c0 => this.carPaint(c0), 1.4); },
  // its top closed, with snow on it: in the winter camp
  carSnow() { return artSprite('icecar', 196, 118, 98, 102, c0 => this.carPaint(c0, true), 1.4); },
  carPaint(c0, snow) {
    const c = Quill.raw(c0), ink = '#2a1e1c', body = '#e2ab35', F = (P, col, o = {}) => Quill.form(c, P, col, Object.assign({ size: [8, 26], ink, seed: 4, w: 1.8 }, o));
    c.fillStyle = snow ? 'rgba(20,40,80,0.34)' : 'rgba(70,44,34,0.42)'; c.beginPath(); c.ellipse(-3, 0, 84, 7, 0, 0, 6.3); c.fill();
    // bags strapped on behind, the seats, the wheel and the windscreen, then the body in front of them
    F(Quill.path(g => g.roundRect(44, -64, 27, 21, 3)), '#8a5a38', { seed: 6 }); Quill.lines(c, [[50, -64, 50, -43], [65, -64, 65, -43]], 2.4, '#d8b27a', { wob: 0.1, a: 0, b: 0 }); F(Quill.path(g => g.roundRect(47, -79, 23, 15, 6)), '#3f7f80', { seed: 7 }); Quill.lines(c, [[54, -79, 54, -64], [63, -79, 63, -64]], 1.6, ink, { wob: 0.1 });
    for (const [x, k] of [[6, 1], [30, 0]]) F(Quill.path(g => { g.moveTo(x, -34); g.lineTo(x + 3, -58); g.quadraticCurveTo(x + 5, -64, x + 11, -63); g.quadraticCurveTo(x + 17, -62, x + 15, -54); g.lineTo(x + 13, -34); g.closePath(); }), k ? '#a5533c' : '#8f4634', { seed: 8 + k });
    Quill.line(c, [-6, -40, -15, -52], 2.4, ink, { a: 0, b: 0, wob: 0 }); c.strokeStyle = ink; c.lineWidth = 3.4; c.beginPath(); c.ellipse(-16, -54, 3.6, 9.4, -0.5, 0, 6.3); c.stroke(); Quill.fill(c, Quill.path(g => { g.moveTo(-26, -42); g.lineTo(-15, -68); g.lineTo(-10, -68); g.lineTo(-19, -42); g.closePath(); }), 'rgba(196,224,224,0.65)'); Quill.lines(c, [[-26, -42, -15, -68, -10, -68, -19, -42]], 2, ink, { wob: 0.1, a: 0, b: 0 });
    if (snow) { const H = Quill.path(g => { g.moveTo(-14, -67); g.quadraticCurveTo(6, -74, 28, -69); g.quadraticCurveTo(40, -62, 45, -40); g.lineTo(-4, -38); g.quadraticCurveTo(-12, -54, -14, -67); g.closePath(); }); F(H, '#6b4a3c', { size: [10, 34], seed: 12 }); F(Quill.path(g => { g.moveTo(-9, -62); g.quadraticCurveTo(2, -66, 11, -65); g.lineTo(14, -43); g.lineTo(-1, -42); g.closePath(); }), '#2f3f5c', { seed: 13, w: 1.5 }); Quill.lines(c, [[18, -70, 26, -42], [30, -67, 40, -42]], 1.2, Brush.a(ink, 0.6), { wob: 0.3 }); }
    const B = Quill.path(g => { g.moveTo(-84, -20); g.quadraticCurveTo(-86, -34, -72, -38); g.quadraticCurveTo(-48, -45, -26, -44); g.lineTo(-20, -41); g.quadraticCurveTo(8, -36, 40, -42); g.quadraticCurveTo(66, -47, 78, -41); g.quadraticCurveTo(87, -36, 85, -20); g.lineTo(82, -13); g.lineTo(-81, -13); g.closePath(); }); F(B, body, { size: [16, 60], ang: 0, per: 100, w: 2.2 });
    c.fillStyle = 'rgba(255,240,196,0.7)'; c.beginPath(); c.moveTo(-74, -36); c.quadraticCurveTo(-48, -43, -26, -42); c.lineTo(-20, -39); c.quadraticCurveTo(8, -34, 40, -40); c.quadraticCurveTo(64, -45, 76, -39); c.lineTo(76, -36); c.quadraticCurveTo(40, -36, 8, -31); c.quadraticCurveTo(-40, -39, -74, -33); c.closePath(); c.fill(); F(Quill.path(g => { g.moveTo(-83, -22); g.lineTo(84, -22); g.lineTo(82, -14); g.lineTo(-81, -14); g.closePath(); }), '#f1e4c4', { size: [10, 30], ang: 0, w: 1.4, seed: 9 });
    Quill.lines(c, [[-20, -40, -22, -14], [38, -40, 41, -14], [-20, -30, 8, -28, 38, -31], [28, -33, 34, -33]], 1.3, ink, { wob: 0.3 }); F(Quill.path(g => g.ellipse(-79, -30, 5, 6, 0, 0, 6.3)), '#fff0bc', { size: [3, 6], w: 1.6 }); F(Quill.path(g => g.roundRect(80, -33, 5, 8, 2)), '#c0452f', { size: [3, 6], w: 1.3 }); F(Quill.path(g => g.roundRect(-92, -19, 12, 6, 3)), '#c9c2b4', { size: [4, 9], w: 1.4 }); F(Quill.path(g => g.roundRect(80, -19, 12, 6, 3)), '#c9c2b4', { size: [4, 9], w: 1.4 });
    for (const x of [-52, 54]) { c.fillStyle = '#2f2426'; c.beginPath(); c.arc(x, -13, 18.4, 3.1416, 0); c.fill(); F(Quill.path(g => g.ellipse(x, -13, 14.6, 14.4, 0, 0, 6.3)), '#46403f', { size: [6, 14], seed: 5, w: 2.2 }); F(Quill.path(g => g.ellipse(x, -13, 8.4, 8.4, 0, 0, 6.3)), '#d9d0bc', { size: [4, 9], seed: 6, w: 1.4 }); Quill.lines(c, Array.from({ length: 6 }, (_, i) => [x + Math.cos(i * 1.047) * 2.4, -13 + Math.sin(i * 1.047) * 2.4, x + Math.cos(i * 1.047) * 7.4, -13 + Math.sin(i * 1.047) * 7.4]), 1, Brush.a(ink, 0.8), { wob: 0 }); c.fillStyle = ink; c.beginPath(); c.arc(x, -13, 1.8, 0, 6.3); c.fill(); }
    if (snow) { const S = ICE_ROCK[0].snow; for (const [q, d] of [[[[-15, -66], [6, -72], [28, -68], [38, -59]], 7], [[[-74, -37], [-50, -43], [-28, -43]], 5], [[[46, -78], [71, -78]], 5]]) InkLand.snow(c, q, Object.assign({}, S, { d, seed: 5 + d })); for (const x of [-52, 54]) InkLand.snow(c, [[x - 22, -1], [x, -4], [x + 22, -1]], Object.assign({}, S, { d: 6, seed: x })); return; }
    c.fillStyle = 'rgba(214,176,118,0.95)'; for (const x of [-52, 54]) { c.beginPath(); c.moveTo(x - 20, 3); c.quadraticCurveTo(x, -5, x + 20, 3); c.fill(); } Quill.lines(c, [[-71, 2, -52, -1.6, -33, 2], [35, 2, 54, -1.6, 73, 2]], 1, 'rgba(90,60,40,0.7)', { smooth: true, wob: 0.2 });
  },
  // a parasol stuck in the sand, a towel under it, a basket
  camp() {
    return artSprite('lavacamp', 190, 170, 84, 150, c0 => {
      const c = Quill.raw(c0), ink = '#2a2430'; c.fillStyle = 'rgba(84,52,36,0.32)'; c.beginPath(); c.ellipse(-22, 8, 62, 8, 0, 0, 6.3); c.fill(); const W1 = Quill.path(g => { g.moveTo(-60, 4); g.quadraticCurveTo(-30, 1, 22, 4); g.lineTo(38, 15); g.quadraticCurveTo(-10, 12, -50, 15.6); g.closePath(); }); Quill.form(c, W1, '#d9674a', { size: [10, 30], ink, seed: 3, w: 1.6 }); for (const u of [0.18, 0.5, 0.82]) Quill.line(c, [-60 + 82 * u, 4, -50 + 88 * u, 14.4], 5, '#f4e7ca', { a: 0, b: 0, wob: 0.2 }); Quill.ink(c, W1, 1.6, ink, { seed: 3 });
      Quill.form(c, Quill.path(g => { g.moveTo(44, 8); g.lineTo(47, -10); g.lineTo(77, -10); g.lineTo(80, 8); g.closePath(); }), '#b98a4e', { size: [6, 14], ink, seed: 5, w: 1.6 }); const K = []; for (let i = 0; i < 4; i++) K.push([45, -6 + i * 4.4, 79, -6 + i * 4.4]); for (let i = 0; i < 6; i++) K.push([48 + i * 5.6, -9, 47 + i * 6, 7]); Quill.lines(c, K, 0.9, 'rgba(60,36,24,0.7)', { wob: 0.3 }); c.strokeStyle = ink; c.lineWidth = 4; c.beginPath(); c.arc(62, -10, 11, 3.14, 0); c.stroke(); c.strokeStyle = '#c89a5c'; c.lineWidth = 2; c.stroke(); Quill.form(c, Quill.path(g => { g.moveTo(50, -10); g.quadraticCurveTo(62, -17, 74, -10); g.closePath(); }), '#e8dcc0', { size: [4, 10], ink, w: 1.2 });
      c.save(); c.rotate(0.12); QB.limb(c, [0, 6, 0, -60, 0, -124], 4.4, 3.4, '#d8c6a4', 3); const n = 6, top = -134, X = i => -68 + 136 * i / n, mid = []; for (let i = 0; i < n; i++) { const a = X(i), b = X(i + 1), y = v => -92 + 10 * Math.pow(Math.abs(v) / 68, 2), P = Quill.path(g => { g.moveTo(0, top); g.quadraticCurveTo(a * 0.92, top + 6, a, y(a)); g.quadraticCurveTo((a + b) / 2, y((a + b) / 2) + 8, b, y(b)); g.quadraticCurveTo(b * 0.92, top + 6, 0, top); g.closePath(); }); Quill.form(c, P, i & 1 ? '#f2e6cc' : '#3f8f94', { size: [10, 26], ang: 1.4, ink, seed: i + 2, w: 1.5, shade: i < 3 ? 0.6 : 0.35 }); mid.push(P); } Quill.form(c, Quill.path(g => g.ellipse(0, top - 2, 3.6, 4.4, 0, 0, 6.3)), '#d9674a', { size: [2, 5], ink, w: 1.2 }); c.restore();
      c.fillStyle = '#dcb880'; c.beginPath(); c.moveTo(-13, 9); c.quadraticCurveTo(0, 0, 13, 9); c.fill(); Quill.line(c, [-13, 8, 0, 3.6, 13, 8], 1, 'rgba(90,60,40,0.7)', { smooth: true, wob: 0.2 });
    }, 1.4);
  },
  // all of it, (x, y) = where the sand comes out of the sea
  beach(x, y) { const f = X => y + this.top(X), g = (sp, X, d) => blitSprite(sp, x + X, f(X) + d); g(this.palm(1), 520, 6); blitSprite(this.sand(), x, y); g(this.palm(0), 178, 12); g(this.car(), 318, 26); g(this.camp(), 468, 34); },
};
