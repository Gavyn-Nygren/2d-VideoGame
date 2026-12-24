/* Pip & Bo - Level 5-4 Rising Lava: what lies behind the climb, one painted scene for each part.
     lava1 the great hall under the volcano    lava2 the cavern of stone faces    lava3 the works    lava4 the cracked chimney
     lava5 the crater under the night sky      lava6 high over the volcano        lava7 the coast at sunrise
   Inside the volcano the light comes from two sides: warm from the lava far below, cool from the crater far above. One sees
   the first three through windows in the temple wall and the fourth through its holes; from the crater on they are the whole
   picture. LAVA_FAR has the pen for them: the stone of the temple, seen through a lot of warm air. */
'use strict';

const LAVA_FAR = {
  // the stone of part i, far away: everything goes over into the colour of the air (haze) by k
  pal(i, haze, k, near) { const p = near ? LAVA_PAL[i] : LAVA_PAL[i].wall, q = {}; for (const n of ['col', 'col2', 'deep', 'stone', 'lite', 'trim']) q[n] = hexOf(qMix(p[n], haze, k)); q.ink = hexOf(qMix(p.ink, haze, k * 0.62)); q.warm = p.warm.map(v => hexOf(qMix(v, haze, k))); return q; },
  // the inside of the mountain: cool light from the crater above, the glow of the lava far below, brushed on
  cave(top, mid, low, glow) {
    return (c, w, h) => {
      Brush.sky(c, w, h, [[0, top], [0.42, mid], [0.8, low], [1, glow]], { seed: 6 }); const r = Quill.raw(c);
      for (const [x, y, q, a] of [[w * 0.5, -60, 420, 0.42], [w * 0.62, -40, 240, 0.36]]) { const s = r.createRadialGradient(x, y, 0, x, y, q); s.addColorStop(0, `rgba(176,204,214,${a})`); s.addColorStop(1, 'rgba(150,190,210,0)'); r.fillStyle = s; r.fillRect(0, 0, w, h); }
      const s = r.createRadialGradient(w / 2, h + 80, 40, w / 2, h + 80, 620); s.addColorStop(0, 'rgba(255,170,84,0.7)'); s.addColorStop(0.5, 'rgba(224,96,48,0.3)'); s.addColorStop(1, 'rgba(200,80,40,0)'); r.fillStyle = s; r.fillRect(0, 0, w, h);
    };
  },
  // the back wall of a cave: great blocks of rock, barely darker or lighter than the air in front of them
  behind: (dark, lite, ink, seed) => ({ par: 0.03, w: 1.3, tall: 130, paint(c, w, h, R, p) { const r = Quill.raw(c); r.globalAlpha = 0.34; LAVA_FAR.crags(c, w, () => -190, h + 10, { W: 92, B: 104, seed, col: qMix(dark, lite, 0.4), dark, lite, low: '#a0533a', ink }); r.globalAlpha = 1; LAVA_FAR.cracks(c, w, () => 0, R, p, 9, 120, 460); } }),
  shafts(t) { const sp = artSprite('lavashaft', 200, 440, 60, 0, c0 => { const c = Quill.raw(c0); for (let i = 0; i < 30; i++) { const u = i / 29, a = 0.016 * Math.sin(3.1416 * u) ** 2, g = c.createLinearGradient(0, 0, 0, 430); g.addColorStop(0, `rgba(196,222,226,${a})`); g.addColorStop(1, 'rgba(196,222,226,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(-20 + 44 * u - 9, 0); c.lineTo(-20 + 44 * u + 9, 0); c.lineTo(-40 + 160 * u + 34, 430); c.lineTo(-40 + 160 * u - 34, 430); c.fill(); } }, 0.6); ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 4; i++) { ctx.globalAlpha = 0.8 + 0.2 * Math.sin(t * 0.4 + i * 1.7); blitSprite(sp, W * (0.36 + i * 0.1) + Math.sin(t * 0.13 + i * 2) * 14, 0); } ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; },
  // rock hanging from the top (dir 1) or standing on the bottom (dir -1): teeth of all sizes, facets, the light from the right.
  // o: { n, y, dir, bw: [narrow, wide], len: [short, long], col, dark, lite, ink, glow: the colour at the end by the fire }
  teeth(c0, w, R, p, o) {
    const c = Quill.raw(c0), n = o.n || 14, L = []; for (let i = 0; i < n; i++) L.push([(i + R(0.05, 0.95)) / n * w, R(o.bw[0], o.bw[1]), R(o.len[0], o.len[1]), R.int(1, 1e6)]); L.sort((a, b) => a[2] * a[1] - b[2] * b[1]).reverse();
    for (const [x, bw, len, s] of L) p(x, bw, X => {
      const Q = Brush.rng(s), y0 = o.y, d = o.dir, m = 8, at = (u, v) => { const e = Math.pow(1 - v, 1.25) * (1 - 0.12 * Math.sin(v * 9 + s)); return [X + u * bw / 2 * e + Quill.n1(s % 50, v * 6 + u * 2) * bw * 0.05 + Quill.n1(s % 31, v * 3) * bw * 0.12 * v, y0 + d * len * v]; }, side = u => { const q = []; for (let k = 0; k <= m; k++) q.push(at(u, k / m)); return q; }, poly = (a, b, col) => { c.fillStyle = col; c.beginPath(); for (const q of side(a)) c.lineTo(q[0], q[1]); for (const q of side(b).reverse()) c.lineTo(q[0], q[1]); c.closePath(); c.fill(); };
      const e1 = Q(-0.35, -0.05), e2 = Q(0.3, 0.6), col = qMix(o.col, o.dark, Q(0, 0.35)); poly(-1, 1, col); poly(-1, e1, Brush.a(o.dark, 0.6)); poly(e2, 1, Brush.a(o.lite, 0.4)); poly(e1, e1 + 0.16, Brush.a(o.lite, 0.16));
      const g = c.createLinearGradient(0, y0, 0, y0 + d * len); g.addColorStop(0, Brush.a(o.dark, 0.5)); g.addColorStop(0.5, Brush.a(o.dark, 0)); if (o.glow) { g.addColorStop(0.6, Brush.a(o.glow, 0)); g.addColorStop(1, Brush.a(o.glow, 0.5)); } poly(-1, 1, g);
      const K = [], HA = [], f = u => side(u).slice(0, m).flat(); K.push(f(e1), f(e2)); for (let k = 0; k < 4; k++) { const v = Q(0.1, 0.8), a = at(-1, v), b = at(Q(-0.2, 0.9), v + Q(-0.03, 0.06)); K.push([a[0], a[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + Q(-5, 5), b[0], b[1]]); } for (let k = 0; k < len / 9; k++) { const v = 0.03 + k * 9 / len; if (v > 0.9) break; const a = at(-0.96, v), b = at(Q(-0.7, -0.2), v + 0.03 * d); HA.push([a[0], a[1], b[0], b[1] - 5]); }
      Quill.lines(c, HA, 0.8, Brush.a(o.ink, 0.45), { wob: 0.2, seed: 4, a: 0, b: 0.7 }); Quill.lines(c, K, 0.9, Brush.a(o.ink, 0.6), { wob: 0.4, seed: 5 }); Quill.lines(c, [side(-1).flat()], clamp(bw * 0.016, 1, 2.2), o.ink, { wob: 0.4, seed: 6, a: 0, b: 0.2 }); Quill.lines(c, [side(1).flat()], clamp(bw * 0.012, 0.8, 1.7), Brush.a(o.ink, 0.85), { wob: 0.4, seed: 7, a: 0, b: 0.2 });
    });
  },
  // a temple column of cut drums, with a carved ring, a foot and a capital
  column(c0, x, y0, y1, w, p, seed) {
    const c = Quill.raw(c0), L = [], F = [], R = Brush.rng(seed), n = Math.max(2, Math.round((y1 - y0) / (w * 0.8))), dh = (y1 - y0) / n, ring = (y, h, k) => { const m = Math.max(2, Math.round(w * k / 26)); for (let i = 0; i < m; i++) F.push([x - w * k / 2 + i * w * k / m, y, x - w * k / 2 + (i + 1) * w * k / m, y + h, i * 3 + seed, Math.round(y / 9)]); };
    for (let i = 0; i < n; i++) { const y = y0 + i * dh; if (R() < 0.4) { const u = R(0.35, 0.65); L.push([x - w / 2, y, x - w / 2 + w * u, y + dh, seed + i * 3, i], [x - w / 2 + w * u, y, x + w / 2, y + dh, seed + i * 3 + 1, i]); } else L.push([x - w / 2, y, x + w / 2, y + dh, seed + i * 3, i]); } LAVA_INK.stones(c, L, p, { glyphs: 0.12, seed, gap: 1 });
    const g = c.createLinearGradient(x - w / 2, 0, x + w / 2, 0); g.addColorStop(0, Brush.a(p.deep, 0.75)); g.addColorStop(0.38, Brush.a(p.deep, 0.15)); g.addColorStop(0.72, Brush.a(p.lite, 0.18)); g.addColorStop(1, Brush.a(p.deep, 0.32)); c.fillStyle = g; c.fillRect(x - w / 2, y0, w, y1 - y0);
    const FL = []; for (let i = 1; i < 6; i++) for (let y = y0; y < y1; y += 70) FL.push([x - w / 2 + i * w / 6, y + R(0, 14), x - w / 2 + i * w / 6, y + R(44, 66)]); Quill.lines(c, FL, 1, Brush.a(p.ink, 0.42), { wob: 0.3, seed: 4 });
    ring(y0, w * 0.3, 1.36); ring(y0 + w * 0.3, w * 0.16, 1.18); ring(y1 - w * 0.36, w * 0.36, 1.32); ring((y0 + y1) / 2, w * 0.34, 1.12); LAVA_INK.stones(c, F, Object.assign({}, p, { col: p.trim, col2: qMix(p.trim, p.col2, 0.5) }), { glyphs: 1, seed: seed + 3, gap: 0.8 });
    Quill.lines(c, [[x - w / 2, y0, x - w / 2, y1]], 2, p.ink, { wob: 0.4, seed: 5, a: 0, b: 0 }); Quill.lines(c, [[x + w / 2, y0, x + w / 2, y1]], 1.5, p.ink, { wob: 0.4, seed: 6, a: 0, b: 0 });
  },
  // a temple of steps, s wide, its foot at y: stairs up the middle to a shrine with a fire in it
  temple(c0, x, y, s, p, seed) {
    const c = Quill.raw(c0), n = 5, h = s * 0.15, R = Brush.rng(seed); c.fillStyle = Brush.a(p.deep, 0.4); c.beginPath(); c.ellipse(x - s * 0.04, y, s * 0.6, s * 0.05, 0, 0, 6.3); c.fill();
    for (let k = 0; k < n; k++) { const b = s * (1 - k * 0.17), y1 = y - k * h, m = Math.max(3, Math.round(b / (s * 0.115))), L = []; for (let r = 0; r < 2; r++) for (let i = 0; i < m; i++) { const j = r ? 0.5 : 0, a = x - b / 2 + clamp((i - j) / m, 0, 1) * b, e = x - b / 2 + clamp((i + 1 - j) / m, 0, 1) * b; if (e - a > 3) L.push([a, y1 - h + r * h / 2, e, y1 - h / 2 + r * h / 2, i * 3 + k, r + k * 2 + seed]); } LAVA_INK.stones(c, L, p, { glyphs: 0, gap: 0.6, seed: seed + k }); const g = c.createLinearGradient(x - b / 2, 0, x + b / 2, 0); g.addColorStop(0, Brush.a(p.deep, 0.6)); g.addColorStop(0.5, Brush.a(p.deep, 0.1)); g.addColorStop(1, Brush.a(p.lite, 0.16)); c.fillStyle = g; c.fillRect(x - b / 2, y1 - h, b, h); c.fillStyle = Brush.a(p.trim, 0.9); c.fillRect(x - b / 2 - 2, y1 - h - 1, b + 4, h * 0.16); Quill.lines(c, [[x - b / 2 - 2, y1 - h - 1, x + b / 2 + 2, y1 - h - 1], [x - b / 2 - 2, y1 - h * 0.85, x + b / 2 + 2, y1 - h * 0.85], [x - b / 2, y1 - h, x - b / 2, y1], [x + b / 2, y1 - h, x + b / 2, y1]], 1.3, p.ink, { wob: 0.3, seed: k + 3, a: 0, b: 0 }); }
    const T1 = y - n * h, sw = s * 0.11, S = []; Quill.fill(c, Quill.path(g => { g.moveTo(x - sw * 1.25, y); g.lineTo(x - sw * 0.8, T1); g.lineTo(x + sw * 0.8, T1); g.lineTo(x + sw * 1.25, y); g.closePath(); }), p.trim); for (let i = 0; i < 22; i++) { const u = i / 22, w = sw * (1.25 - 0.45 * u) * 0.82; S.push([x - w, y - n * h * u, x + w, y - n * h * u]); } Quill.lines(c, S, 0.9, Brush.a(p.ink, 0.7), { wob: 0.2, seed: 4 }); Quill.lines(c, [-1, 1].flatMap(q => [[x + q * sw * 1.25, y, x + q * sw * 0.8, T1], [x + q * sw * 0.98, y, x + q * sw * 0.62, T1]]), 1.2, p.ink, { wob: 0.3, seed: 6, a: 0, b: 0 });
    // the shrine
    const b = s * 0.27, hh = s * 0.2; LAVA_INK.stones(c, [[x - b / 2, T1 - hh, x - b * 0.2, T1, 1, seed], [x + b * 0.2, T1 - hh, x + b / 2, T1, 2, seed], [x - b / 2 - 3, T1 - hh * 1.3, x + b / 2 + 3, T1 - hh * 0.92, 3, seed]], p, { glyphs: 0.6, gap: 0.6 }); const D = Quill.path(g => g.rect(x - b * 0.2, T1 - hh * 0.92, b * 0.4, hh * 0.92)); const g = c.createRadialGradient(x, T1 - hh * 0.2, 0, x, T1 - hh * 0.3, b * 0.5); g.addColorStop(0, '#ffe0a0'); g.addColorStop(0.5, '#f0913f'); g.addColorStop(1, '#7c3426'); Quill.fill(c, D, g); Quill.ink(c, D, 1.2, p.ink, {}); const g2 = c.createRadialGradient(x, T1 - hh * 0.4, 0, x, T1 - hh * 0.4, s * 0.34); g2.addColorStop(0, 'rgba(255,190,110,0.4)'); g2.addColorStop(1, 'rgba(255,170,90,0)'); c.fillStyle = g2; c.fillRect(x - s * 0.4, T1 - s * 0.45, s * 0.8, s * 0.7);
    for (const q of [-1, 1]) if (R() < 0.8) { const X = x + q * s * 0.3, Y = y - h; c.fillStyle = '#ffc070'; c.beginPath(); c.ellipse(X, Y - s * 0.035, s * 0.012, s * 0.024, 0, 0, 6.3); c.fill(); }
  },
  // the lake of lava far below: brushed, with rafts of crust and the pen
  lake(c0, w, y, h, R, p, dim) {
    const c = Quill.raw(c0), g = c.createLinearGradient(0, y, 0, y + (h - y) * 1.1); g.addColorStop(0, dim[0]); g.addColorStop(0.35, dim[1]); g.addColorStop(1, dim[2]); c.fillStyle = g; c.fillRect(0, y, w, h - y + 10); const B = Quill.brush(c); for (let i = 0; i < w / 6; i++) { const u = R(), Y = y + 3 + u * (h - y), x = R(0, w), l = R(30, 90) * (0.5 + u), z = R(); p(x, l, X => B.dab(X, Y, 0, l, 0.12, z < 0.4 ? dim[2] : z < 0.7 ? dim[3] : dim[0], 1 + (i & 3), 0.5)); } B.done();
    const L = []; for (let i = 0; i < w / 30; i++) { const u = Math.pow(R(), 0.8), Y = y + 5 + u * (h - y), x = R(0, w), l = R(12, 34) * (0.5 + u); p(x, l, X => L.push([X - l, Y, X, Y - 1 - u * 2, X + l, Y + 1])); } Quill.lines(c, L, 1.3, Brush.a(dim[3], 0.8), { smooth: true, wob: 0.3, seed: 4, a: 0.4, b: 0.5 }); Quill.line(c, [0, y, w / 2, y, w, y], 1.4, Brush.a(dim[3], 0.8), { wob: 0.5 });
  },
  // a bowl of fire on chains from y0 down to y, s wide (the flame itself is live)
  chainBowl(c0, x, y0, y, s, ink, col) {
    const c = Quill.raw(c0), L = []; for (let Y = y0; Y < y - s * 1.5; Y += 6) L.push([x, Y, x, Y + 4.4]); for (const d of [-1, 1]) for (let i = 0; i < 6; i++) { const u = i / 6, v = u + 0.12; L.push([x + d * s * u, y - s * 1.5 + s * 1.44 * u, x + d * s * v, y - s * 1.5 + s * 1.44 * v]); } Quill.lines(c, L, 2.4, ink, { wob: 0.1, a: 0, b: 0 }); Quill.lines(c, L.map(q => [q[0] + 0.6, q[1], q[2] + 0.6, q[3]]), 0.8, 'rgba(255,214,160,0.55)', { wob: 0.1, a: 0, b: 0 });
    Quill.form(c, Quill.path(g => { g.moveTo(x - s, y); g.lineTo(x + s, y); g.quadraticCurveTo(x + s * 0.8, y + s * 0.62, x, y + s * 0.64); g.quadraticCurveTo(x - s * 0.8, y + s * 0.62, x - s, y); g.closePath(); }), col, { size: [6, 16], ink, seed: 4, shade: 0.55, w: 1.5 }); Quill.form(c, Quill.path(g => g.roundRect(x - s * 1.08, y - 3, s * 2.16, 5, 2)), qMix(col, '#ffd9a0', 0.35), { size: [4, 10], ink, seed: 5, shade: 0.3, w: 1.2 });
  },
  // the painted bed of a lava fall, w wide; what runs in it is slid along in live()
  fall(c0, x, y0, y1, w) { const c = Quill.raw(c0), s = c.createRadialGradient(x, y1, 0, x, y1, w * 3.4); s.addColorStop(0, 'rgba(255,150,70,0.5)'); s.addColorStop(1, 'rgba(255,120,50,0)'); c.fillStyle = s; c.fillRect(x - w * 4, y1 - w * 4, w * 8, w * 8); const P = Quill.path(g => { for (let y = y0; y <= y1; y += 14) g.lineTo(x - w * 0.55 + Quill.n1(3, y * 0.02) * w * 0.07, y); for (let y = y1; y >= y0; y -= 14) g.lineTo(x + w * 0.55 + Quill.n1(5, y * 0.02) * w * 0.07, y); g.closePath(); }); Quill.fill(c, P, '#c8431f'); Quill.ink(c, P, 3, '#3f1512', { seed: 3, wob: 0.4 }); },
  run(t, q, w, len) { if (!q.on) return; const c = Quill.raw(ctx), sp = QWater.sheet(32, LAVA_K), ky = sp.height / 288, W2 = w * q.s * 0.98, L = len * q.s, o = ((-(reduceMotion ? 0 : t) * 150) % 256 + 256) % 256; for (let y = 0, s = o; y < L;) { const h = Math.min(256 - s, (L - y) / q.s); c.drawImage(sp, 0, s * ky, sp.width, h * ky, q.x - W2 / 2, q.y + y, W2, h * q.s + 0.6); y += h * q.s; s = 0; } },
  // a wall of broken rock below the line f: beds of blocks, each lit on its right. It repeats every w px
  crags(c0, w, f, bot, o) {
    const c = Quill.raw(c0), h = InkLand.h, n = Math.max(3, Math.round(w / (o.W || 44))), W1 = w / n, B = o.B || 46, sd = o.seed || 1, K = [], K2 = [], HA = [], HI = [], m = Math.ceil((bot - 0) / B), DB = []; let low = 1e9; for (let x = 0; x < w; x += 20) low = Math.min(low, f(x));
    c.fillStyle = o.dark; c.beginPath(); c.moveTo(-60, bot); for (let x = -60; x <= w + 60; x += 8) c.lineTo(x, f(((x % w) + w) % w) + 3); c.lineTo(w + 60, bot); c.fill();
    const X = (j, k) => (j + (h(((j % n) + n) % n + 40, k * 7 + sd) - 0.5) * 0.6 + (k & 1) * 0.5) * W1, Y = (x, k) => f(((x % w) + w) % w) + k * B * (0.8 + 0.05 * k) + (k ? (h(Math.round((((x % w) + w) % w) / W1), k + sd * 3) - 0.5) * B * 0.5 : 0);
    for (let k = 0; k < m; k++) for (let j = -1; j <= n; j++) { const a = X(j, k), b = X(j + 1, k), i = ((j % n) + n) % n, q = h(i, k + sd), u = h(i + 90, k + sd), y0 = Y(a, k), y1 = Y(b, k), z0 = Y(a, k + 1), z1 = Y(b, k + 1); if (Math.min(y0, y1) > bot) continue; const e = v => (h(i * 5 + v, k * 3 + sd) - 0.5), mid = a + (b - a) * (0.3 + 0.35 * u), my = Math.min(y0, y1) - B * (0.05 + 0.2 * q) * (k ? 1 : 0.8), fade = clamp((Math.min(y0, y1) - low) / (bot - low), 0, 1), col = qMix(qMix(o.col, q < 0.4 ? o.dark : o.lite, 0.08 + 0.3 * u), o.low || o.dark, fade * 0.7);
      const poly = (P, cc) => { c.fillStyle = cc; c.beginPath(); for (const p of P) c.lineTo(p[0], p[1]); c.closePath(); c.fill(); }, tip = [mid + e(1) * 8, my], foot = [mid + e(2) * 14, (z0 + z1) / 2 + 2]; poly([[a, y0], tip, [b, y1], [b + e(3) * 4, z1 + 2], foot, [a + e(4) * 4, z0 + 2]], col); poly([[a, y0], tip, foot, [a + e(4) * 4, z0 + 2]], Brush.a(o.dark, 0.5)); poly([tip, [b, y1], [b - 2, y1 + B * 0.24], [tip[0] + 3, tip[1] + B * 0.2]], Brush.a(o.lite, 0.5));
      DB.push([(mid + b) / 2, (y1 + z1) / 2, 1.4, B * 0.7, 0.4, u < 0.5 ? qMix(col, o.lite, 0.3) : qMix(col, o.dark, 0.3), 1 + (j + k & 3), 0.4]); K.push([a, y0, tip[0], tip[1], b, y1]); if (q < 0.8) K2.push([a, y0, a + e(5) * 7, (y0 + z0) / 2, a + e(4) * 4, z0]); if (u < 0.7) K2.push([tip[0], tip[1], (tip[0] + foot[0]) / 2 + e(6) * 12, (tip[1] + foot[1]) / 2, foot[0], foot[1]]); HI.push([tip[0] + 2, tip[1] + 2, b - 2, y1 + 2]); for (let v = 0; v < B / 7; v++) { const yy = y0 + 5 + v * 6, l = (mid - a) * (0.4 + 0.5 * h(i + v, k)); HA.push([a + 1, yy + l * 0.5, a + l, yy]); } }
    const Q = Quill.brush(c); for (const d of DB) Q.dab(...d); Q.done(); Quill.lines(c, HA, 0.8, Brush.a(o.ink, 0.42), { wob: 0.2, seed: 4, a: 0, b: 0.6 }); Quill.lines(c, HI, 1.5, Brush.a(o.lite, 0.5), { wob: 0.3, seed: 3 }); Quill.lines(c, K2, 1.1, Brush.a(o.ink, 0.75), { wob: 0.4, seed: 5 }); Quill.lines(c, K, 1.6, Brush.a(o.ink, 0.9), { wob: 0.4, seed: 6 });
  },
  // a table of rock that stands in the lava: X, y = the middle of its top, q = half as wide, down to bot
  mesa(c0, X, y, q, bot, o) {
    const c = Quill.raw(c0), n = Quill.n1, k = 2, W2 = q * 2.4, H2 = bot - y + 20, cv = document.createElement('canvas'); cv.width = Math.round(W2 * k); cv.height = Math.round(H2 * k); const e = cv.getContext('2d'); e.setTransform(k, 0, 0, k, 0, (10 - y) * k); this.crags(e, W2, () => y + 6, bot + 10, Object.assign({ W: q * 0.34, B: 44 }, o));
    const side = (v, d) => { const z = (v - y) / (bot - y); return W2 / 2 + d * (q * (1 - 0.34 * Math.sin(Math.min(1, z * 1.5) * 1.5708) + 0.16 * Math.max(0, z - 0.7) / 0.3) + 7 * n(o.seed + d, v * 0.03) + 4 * n(o.seed + 5 + d, v * 0.09)); }, P = Quill.path(g => { g.moveTo(side(y, -1), y); for (let x = side(y, -1) + 12; x < side(y, 1); x += 12) g.lineTo(x, y + n(o.seed, x * 0.07) * 1.6); for (let v = y; v <= bot + 10; v += 12) g.lineTo(side(v, 1), v); for (let v = bot + 10; v >= y; v -= 12) g.lineTo(side(v, -1), v); g.closePath(); });
    e.globalCompositeOperation = 'destination-in'; P.on(e); e.fill(); e.globalCompositeOperation = 'source-over'; Quill.ink(e, P, 1.9, o.ink, { seed: o.seed, wob: 0.4 }); c.drawImage(cv, X - W2 / 2, y - 10, W2, H2);
  },
  // fire that shows through cracks in the rock
  cracks(c0, w, f, R, p, n, d0, d1) { const L = []; for (let i = 0; i < n; i++) { const x = R(0, w), y = f(x) + R(d0, d1), q = [0, 0]; let X = 0, Y = 0; for (let k = 0; k < 5; k++) { X += R(-9, 9); Y += R(7, 14); q.push(X, Y); } p(x, 40, X0 => L.push([q.map((v, j) => v + (j & 1 ? y : X0)), 0.8])); } LAVA_INK.hot(Quill.raw(c0), L); },
  // a pole with a torn banner of the old temple on it: x, y = its foot
  pole(c0, x, y, h, col, seed, ink) {
    const c = Quill.raw(c0), R = Brush.rng(seed), lean = R(-0.05, 0.05) * h; QB.limb(c, [x, y + 6, x + lean * 0.5, y - h * 0.5, x + lean, y - h], 5.5, 3.6, '#6d5448', seed); const X = x + lean * 0.9, Y = y - h + 6, P = Quill.path(g => { g.moveTo(X, Y); g.quadraticCurveTo(X + 13, Y - 5, X + 25, Y + 1); g.quadraticCurveTo(X + 36, Y + 6, X + 46, Y + 1); g.lineTo(X + 39, Y + 11); g.lineTo(X + 47, Y + 17); g.lineTo(X + 34, Y + 19); g.lineTo(X + 37, Y + 28); g.quadraticCurveTo(X + 22, Y + 21, X + 12, Y + 22); g.quadraticCurveTo(X + 5, Y + 24, X, Y + 30); g.closePath(); }); Quill.form(c, P, col, { size: [8, 22], ink, seed, shade: 0.5, w: 1.5 }); Quill.lines(c, [[X + 12, Y - 2, X + 11, Y + 20], [X + 26, Y + 3, X + 25, Y + 19], [X + 3, Y + 6, X + 40, Y + 6]], 0.9, Brush.a(ink, 0.55), { wob: 0.5, seed }); LAVA_INK.glyph(c, X + 18, Y + 11, seed % 4, 5, { ink, lite: '#ffeec6' }, '#e8d2a0', 0.8); LAVA_INK.rope(c, X, Y + 3, 5, 2, 1.57, seed); LAVA_INK.rope(c, X, Y + 25, 5, 2, 1.57, seed + 1); for (let i = 0; i < 3; i++) QB.rock(c, x - 9 + i * 9, y + 5, 12, { mid: '#5d5068' }, seed + i);
  },
};

/* ---------- 1: the great hall ---------- */
Backdrop.scene('lava1', {
  sky: LAVA_FAR.cave('#33424f', '#443f54', '#7a4a4a', '#cf6a36'),
  liveSky: t => LAVA_FAR.shafts(t),
  layers: [
    LAVA_FAR.behind('#37354a', '#7d8794', '#1e1c2e', 3),
    { par: 0.08, w: 1.4, tall: 120, paint(c, w, h, R, p) {
      const P = LAVA_FAR.pal(0, '#6a5562', 0.45); LAVA_FAR.teeth(c, w, R, p, { n: 13, y: -120, dir: 1, bw: [90, 170], len: [150, 300], col: '#50495e', dark: '#33324a', lite: '#8b98a4', ink: '#262338' });
      for (const [k, y, q] of [[0.09, 250, 130], [0.42, 190, 150], [0.75, 230, 120]]) p(k * w, 170, X => { LAVA_FAR.mesa(c, X, y, q, 470, { seed: Math.round(y), col: '#5f5264', dark: '#383048', lite: '#9d93a4', low: '#94503c', ink: '#262338' }); LAVA_FAR.temple(c, X, y, q, P, Math.round(k * 50)); });
      // a city of steps on the shore of the lake, with fires in its shrines
      LAVA_FAR.lake(c, w, 440, h, R, p, ['#b85a38', '#dd7538', '#ffb256', '#8a3a2e']); for (let i = 0; i < 6; i++) p((i + 0.5) / 6 * w, 150, X => LAVA_FAR.temple(c, X, 452 + (i & 1) * 16, [196, 168, 210][i % 3], P, i * 5 + 2)); } },
    { par: 0.2, w: 1.7, tall: 220, paint(c, w, h, R, p) {
      const P = LAVA_FAR.pal(0, '#6b4e52', 0.16), ink = P.ink; for (let i = 0; i < 7; i++) p((i + 0.5) / 7 * w, 110, X => { LAVA_FAR.column(c, X, -220, 480, 54, P, i + 3); });
      for (let i = 0; i < 9; i++) p(R(0, w), 70, X => Brush.rock(c, X, 512, R(60, 120), { mid: '#6a4f52' }, i + 4)); const g = Quill.raw(c).createLinearGradient(0, 470, 0, h); g.addColorStop(0, 'rgba(150,74,50,0)'); g.addColorStop(1, '#a34c34'); Quill.raw(c).fillStyle = g; Quill.raw(c).fillRect(0, 470, w, h);
      for (const k of [0.21, 0.5, 0.79]) p(k * w, 30, X => LAVA_FAR.chainBowl(c, X, -220, 208, 19, ink, '#8a6040')); } },
  ],
  live(t, k, at) { if (k === 2) for (const f of [0.21, 0.5, 0.79]) { const q = at(f * W * 1.7, 207); if (q.on) lavaFlame(q.x, q.y, 18 * q.s, t + f * 9); } },
});

/* ---------- 2: the cavern of faces ---------- */
const LAVA_TOTEM = i => ({ x: (i + 0.5) / 7 * W * 1.5, s: i & 1 ? 104 : 128, y0: i & 1 ? 30 : -30 });
Backdrop.scene('lava2', {
  sky: LAVA_FAR.cave('#2c3d46', '#40394a', '#764440', '#c45e32'),
  liveSky: t => LAVA_FAR.shafts(t + 40),
  layers: [
    LAVA_FAR.behind('#302c40', '#7c8890', '#1c1828', 5),
    { par: 0.08, w: 1.4, tall: 120, paint(c, w, h, R, p) {
      LAVA_FAR.teeth(c, w, R, p, { n: 13, y: -120, dir: 1, bw: [100, 200], len: [190, 400], col: '#4f4656', dark: '#302c40', lite: '#8a9aa0', ink: '#231e30' }); LAVA_FAR.lake(c, w, 470, h, R, p, ['#a04c34', '#cf6836', '#f39a48', '#6f2c28']); LAVA_FAR.teeth(c, w, R, p, { n: 11, y: h + 10, dir: -1, bw: [110, 210], len: [60, 190], col: '#8a4c42', dark: '#4c2c38', lite: '#e09058', ink: '#2c1824' });
    } },
    { par: 0.17, w: 1.5, tall: 200, paint(c, w, h, R, p) { // pillars of stone faces, one on the head of the other
      for (let i = 0; i < 7; i++) { const q = LAVA_TOTEM(i), P = LAVA_FAR.pal(1, i & 1 ? '#5a4350' : '#6a4a4c', i & 1 ? 0.4 : 0.14); p(q.x, 100, X => { const c2 = Quill.raw(c), s = q.s, L = [], m = Math.ceil((h + 210) / 30); for (let k = 0; k < m; k++) { const b = s * 0.44, y = -205 + k * 30; L.push([X - b, y, X - b * 0.1, y + 30, k * 3 + i, k], [X - b * 0.1, y, X + b, y + 30, k * 3 + 1 + i, k]); } LAVA_INK.stones(c2, L, P, { glyphs: 0.1, seed: i + 2 }); LAVA_INK.gloom(c2, X - s * 0.44, -205, s * 0.5, h + 215, 'l', P.deep, 0.6); Quill.lines(c2, [[X - s * 0.44, -205, X - s * 0.44, h], [X + s * 0.44, -205, X + s * 0.44, h]], 1.8, P.ink, { wob: 0.4 }); for (let y = q.y0 - s * 1.45, k = 0; y < h + 60; y += s * 1.45, k++) LAVA_INK.face(c2, X, y, s, P, i * 7 + k + 3, { glow: 0.45, plumes: k & 1 ? 0 : 1 }); }); }
      const r = Quill.raw(c), g = r.createLinearGradient(0, 420, 0, h); g.addColorStop(0, 'rgba(150,70,50,0)'); g.addColorStop(1, 'rgba(186,86,48,0.75)'); r.globalCompositeOperation = 'source-atop'; r.fillStyle = g; r.fillRect(0, 410, w, h); r.globalCompositeOperation = 'source-over';
    } },
    { par: 0.3, w: 1.6, tall: 300, paint(c, w, h, R, p) { for (const k of [0.16, 0.52, 0.84]) p(k * w, 30, X => LAVA_FAR.chainBowl(c, X, -300, 128 + k * 60, 24, '#1f141c', '#9a6a40')); } },
  ],
  live(t, k, at) { if (k === 3) for (const f of [0.16, 0.52, 0.84]) { const q = at(f * W * 1.6, 127 + f * 60); if (q.on) lavaFlame(q.x, q.y, 22 * q.s, t + f * 9); } },
});

/* ---------- 3: the works ---------- */
Backdrop.scene('lava3', {
  sky: LAVA_FAR.cave('#34464c', '#414a50', '#66504e', '#bf643a'),
  liveSky: t => LAVA_FAR.shafts(t + 80),
  layers: [
    LAVA_FAR.behind('#323c46', '#86969a', '#1c222a', 7),
    { par: 0.08, w: 1.4, tall: 120, paint(c, w, h, R, p) {
      LAVA_FAR.teeth(c, w, R, p, { n: 12, y: -120, dir: 1, bw: [90, 190], len: [120, 280], col: '#4e5660', dark: '#323a46', lite: '#94a8aa', ink: '#242a34' });
      const r = Quill.raw(c); for (let i = 0; i < 7; i++) { const x = (i + R(0.2, 0.8)) / 7 * w, q = [92, 58, 74][i % 3], y = [330, 170, 250][i % 3] + R(-30, 30), a = R(0, 1); p(x, q * 1.2, X => { LAVA_INK.pipe(r, X, y, h + 10, 16, i + 3); r.save(); r.translate(X, y); r.rotate(a); LAVA_CAST.cog(r, q, 14); r.restore(); r.save(); r.translate(X, y); LAVA_CAST.hub(r); r.restore(); }); }
      r.globalCompositeOperation = 'source-atop'; r.fillStyle = 'rgba(84,80,86,0.5)'; r.fillRect(0, -120, w, h + 130); r.globalCompositeOperation = 'source-over';
      LAVA_FAR.teeth(c, w, R, p, { n: 10, y: h + 10, dir: -1, bw: [120, 220], len: [50, 130], col: '#8a4c42', dark: '#4c2c38', lite: '#e09058', ink: '#2c1824' });
    } },
    { par: 0.2, w: 1.7, tall: 220, paint(c, w, h) { LAVA_FAR.fall(c, w * 0.25, -220, h + 10, 44); LAVA_FAR.fall(c, w * 0.76, -220, h + 10, 30); } },
    { par: 0.2, w: 1.7, tall: 220, paint(c, w, h, R, p) {
      const r = Quill.raw(c);
      for (let i = 0; i < 6; i++) p((i + 0.02) / 6 * w, w / 6 + 20, X => { for (const y of [-120, 70, 260, 430]) { LAVA_INK.timber(r, X, y, X + w / 6, y, 17, '#80624c', i * 4 + 3); LAVA_INK.timber(r, X + 6, y + 72, X + 74, y + 8, 10, '#6d5344', i + 9); } }); for (let i = 0; i < 6; i++) p((i + 0.02) / 6 * w, 40, X => { LAVA_INK.timber(r, X, -220, X, h + 10, 24, '#7a5c48', i + 2); for (const y of [-120, 70, 260, 430]) LAVA_INK.rope(r, X, y, 26, 4, 1.57, i + 5); });
      for (const [k, y, q] of [[0.42, 175, 84], [0.585, 176, 56], [0.94, 174, 66]]) p(k * w, q * 1.2, X => { LAVA_INK.timber(r, X, y, X, y > 200 ? 430 : 260, 15, '#6d5344', 4); r.save(); r.translate(X, y); r.rotate(k * 7); LAVA_CAST.cog(r, q, 14); r.restore(); r.save(); r.translate(X, y); LAVA_CAST.hub(r); r.restore(); });
      const g = r.createLinearGradient(0, 440, 0, h); g.addColorStop(0, 'rgba(150,74,56,0)'); g.addColorStop(1, 'rgba(186,90,52,0.7)'); r.globalCompositeOperation = 'source-atop'; r.fillStyle = g; r.fillRect(0, 430, w, h); r.globalCompositeOperation = 'source-over';
    } },
  ],
  live(t, k, at) { if (k !== 2) return; LAVA_FAR.run(t, at(W * 1.7 * 0.25, -218), 44, 780); LAVA_FAR.run(t + 3, at(W * 1.7 * 0.76, -218), 30, 780); },
});

/* ---------- 4: the cracked chimney ---------- */
const LAVA_FALLS = [[0.12, 40], [0.37, 58], [0.66, 34], [0.88, 62]];
Backdrop.scene('lava4', {
  sky: LAVA_FAR.cave('#44525e', '#54475a', '#94483c', '#f0843c'),
  liveSky: t => LAVA_FAR.shafts(t + 10),
  layers: [
    LAVA_FAR.behind('#3c3448', '#8e95a2', '#1e1828', 9),
    { par: 0.1, w: 1.3, tall: 120, paint(c, w, h, R, p) {
      LAVA_FAR.teeth(c, w, R, p, { n: 14, y: -120, dir: 1, bw: [90, 170], len: [160, 400], col: '#5d5066', dark: '#3a3248', lite: '#a0a8b4', ink: '#271f30' }); LAVA_FAR.lake(c, w, 480, h, R, p, ['#c4562f', '#ea8038', '#ffc060', '#7c2e26']);
      LAVA_FAR.teeth(c, w, R, p, { n: 13, y: h + 10, dir: -1, bw: [90, 190], len: [120, 320], col: '#8f5048', dark: '#54303c', lite: '#f0a060', ink: '#301a26', glow: null });
    } },
    { par: 0.22, w: 1.5, tall: 240, paint(c, w, h, R, p) { for (const [k, ww] of LAVA_FALLS) p(k * w, 80, X => LAVA_FAR.fall(c, X, -240, h + 10, ww)); } },
    { par: 0.22, w: 1.5, tall: 240, paint(c, w, h, R, p) {
      LAVA_FAR.teeth(c, w, R, p, { n: 8, y: -240, dir: 1, bw: [80, 150], len: [150, 380], col: '#5a4452', dark: '#322836', lite: '#b48e86', ink: '#1c121c' }); LAVA_FAR.teeth(c, w, R, p, { n: 9, y: h + 10, dir: -1, bw: [80, 170], len: [80, 240], col: '#6b4044', dark: '#3a2430', lite: '#f59a58', ink: '#1e1018' });
    } },
  ],
  live(t, k, at) { if (k === 2) for (const [f, w] of LAVA_FALLS) LAVA_FAR.run(t * 1.3 + f * 5, at(W * 1.5 * f, -238), w, 780); },
});

/* ---------- 5: the crater at night ---------- */
const lavaNight = (c, w, h, seed) => Brush.sky(c, w, h, [[0, '#13213f'], [0.4, '#2a446c'], [0.72, '#5f6288'], [0.9, '#a96a62'], [1, '#e08a52']], { stars: 170, moon: [790, 92, 27, '#e8eefc'], streaks: 5, seed });
Backdrop.scene('lava5', {
  sky: (c, w, h) => lavaNight(c, w, h, 5),
  clouds: { n: 5, y: [90, 250], w: [140, 330], pal: { lite: '#8f94b4', mid: '#5d678e', dark: '#38466e' }, speed: 4, par: 0.03 },
  layers: [
    { par: 0.1, w: 1.5, paint(c, w, h, R, p) { // the far rim of the crater: broken beds of rock with the glow of the lava on their feet
      const f = Brush.ridge(12, w, 318, 82, 6); LAVA_FAR.crags(c, w, f, h + 10, { W: 40, B: 40, seed: 3, col: '#665c7a', dark: '#433c5c', lite: '#a19cba', low: '#8a4c4a', ink: '#292440' }); LAVA_FAR.cracks(c, w, f, R, p, 14, 40, 170); const r = Quill.raw(c), g = r.createLinearGradient(0, 330, 0, h); g.addColorStop(0, 'rgba(220,120,70,0)'); g.addColorStop(1, 'rgba(232,124,66,0.7)'); r.globalCompositeOperation = 'source-atop'; r.fillStyle = g; r.fillRect(0, 320, w, h); r.globalCompositeOperation = 'source-over';
    } },
    { par: 0.24, w: 1.7, tall: 60, paint(c, w, h, R, p) { // the near rim; the poles of the old temple still stand on it
      const f = Brush.ridge(33, w, 432, 78, 7); for (let i = 0; i < 8; i++) { const x = (i + R(0.2, 0.8)) / 8 * w, H2 = R(84, 138); p(x, 60, X => LAVA_FAR.pole(c, X, f(x) + 6, H2, ['#a8503a', '#3f7f7c', '#bd8c42'][i % 3], i + 3, '#1d1626')); }
      LAVA_FAR.crags(c, w, f, h + 10, { W: 58, B: 52, seed: 8, col: '#4f4660', dark: '#2f2844', lite: '#8a82a4', low: '#7a3c38', ink: '#181224' }); LAVA_FAR.cracks(c, w, f, R, p, 16, 24, 110);
    } },
  ],
  live(t, k) { if (k === 0) lavaPlume(t, W * 0.3, 300, 1); },
});

/* ---------- 6: high over the volcano ---------- */
// the sea far below or beside one: from y0 to the foot of the picture, brushed, with small waves, and the path of light under
// the moon or the sun at x
function lavaFarSea(c0, w, h, y0, cols, x, lite, ink, seed) {
  const c = Quill.raw(c0), T1 = v => Quill.tone(v), q = cols.map(T1), R = Brush.rng(seed), g = c.createLinearGradient(0, y0, 0, h); g.addColorStop(0, q[0]); g.addColorStop(0.24, q[1]); g.addColorStop(1, q[2]); c.fillStyle = g; c.fillRect(0, y0, w, h - y0); const B = Quill.brush(c); for (let i = 0; i < 260; i++) { const u = R(), y = y0 + 3 + u * u * (h - y0), z = R(); B.dab(R(0, w), y, 0, R(50, 150) * (0.5 + u), 0.08, z < 0.4 ? q[1] : z < 0.75 ? q[2] : q[0], 1 + (i & 3), 0.45); }
  const GL = [], D = []; for (let i = 0; i < 150; i++) { const u = R(), y = y0 + 3 + u * u * (h - y0), W1 = 12 + u * 105, X = x + (R() - 0.5) * W1 * 1.6, l = R(4, 13) * (0.6 + u * 1.4); GL.push([X - l, y, X, y - 0.6, X + l, y]); if (i % 3 === 0) B.dab(X, y, 0, l * 4, 0.12, lite, 1 + (i & 3), 0.4); } B.done(); Quill.lines(c, GL, i => 1 + (i % 4) * 0.35, Brush.a(lite, 0.85), { smooth: true, wob: 0, a: 0.5, b: 0.5, each: true });
  for (let i = 0; i < 130; i++) { const u = R(), y = y0 + 6 + Math.pow(u, 1.5) * (h - y0), X = R(0, w), l = R(6, 18) * (0.5 + u * 1.3); D.push([X - l, y + 1, X - l * 0.3, y - 1 - u, X + l * 0.2, y, X + l, y + 1]); } Quill.lines(c, D, 1, Brush.a(ink, 0.5), { smooth: true, wob: 0, a: 0.4, b: 0.5, each: true }); Quill.line(c, [0, y0, w, y0], 1.2, Brush.a(ink, 0.55), { wob: 0.3, a: 0, b: 0 });
}
// an island on the horizon: x, y = the middle of its foot; o: { col, dark, lite, ink }
function lavaIsle(c0, x, y, w, hh, o, seed) {
  const c = Quill.raw(c0), n1 = Quill.n1, f = u => y - hh * Math.pow(Math.sin(3.1416 * u), 0.7) * (0.72 + 0.4 * n1(seed, u * 3.2 + seed)), P = Quill.path(g => { g.moveTo(x - w / 2, y); for (let i = 1; i < 24; i++) g.lineTo(x - w / 2 + w * i / 24, f(i / 24)); g.lineTo(x + w / 2, y); g.closePath(); }); Quill.fill(c, P, o.col); const L = [], H1 = []; for (let i = 0; i < w / 7; i++) { const u = (i + 0.5) / (w / 7), X = x - w / 2 + u * w, Y = f(u); const e = Y + (y - Y) * (0.35 + 0.6 * InkLand.h(i, seed)), b = Y + 2 + (y - Y) * 0.25 * InkLand.h(i, seed + 4); if (InkLand.h(i, seed + 9) < 0.3) continue; (n1(seed + 2, u * 5) < 0.25 ? L : H1).push([X, b, X - 3, (b + e) / 2, X - 6, e]); } Quill.lines(c, L, 1.3, Brush.a(o.dark, 0.6), { wob: 0.4, seed, b: 0.6 }); Quill.lines(c, H1, 2.4, Brush.a(o.lite, 0.3), { wob: 0.4, seed, b: 0.6 }); Quill.ink(c, P, 1.2, o.ink, { seed, wob: 0.3 }); return f;
}
Backdrop.scene('lava6', {
  sky(c, w, h) {
    Brush.sky(c, w, h, [[0, '#101b38'], [0.35, '#223962'], [0.58, '#4d5d8a'], [0.7, '#8d7c94'], [0.74, '#2b4468'], [1, '#16284a']], { stars: 230, moon: [790, 82, 30, '#eef2ff'], streaks: 6, seed: 8 });
    // the sea to the horizon, the moon on it, islands
    lavaFarSea(c, w, h, 392, ['#6a7f9e', '#34517a', '#18294a'], 790, '#e6ecf4', '#141d36', 8);
    for (const [x, ww, hh, s] of [[120, 170, 26, 3], [330, 90, 14, 5], [920, 150, 22, 7], [560, 70, 10, 9]]) { const f = lavaIsle(c, x, 399, ww, hh, { col: '#3a4568', dark: '#222c4c', lite: '#7886a8', ink: '#161c34' }, s), r = Quill.raw(c); if (ww > 100) for (let i = 0; i < 4; i++) { r.fillStyle = '#ffd890'; r.fillRect(x - ww * 0.2 + i * 11, f(0.3 + i * 0.07) + 8, 2.2, 2.2); } }
  },
  clouds: { n: 6, y: [330, 470], w: [170, 380], pal: { lite: '#9aa6c8', mid: '#62719c', dark: '#3a4a76' }, speed: 9, par: 0.1 },
  layers: [
    { par: 0.12, w: 1.6, paint(c, w, h, R, p) { // the land round the mountain: fields, a road, woods, villages with their lamps lit
      const f = Brush.ridge(21, w, 468, 18, 5), r = Quill.raw(c), ink = '#141e30'; Brush.hill(c, w, h, f, { top: '#3a5564', bot: '#1f3444', rim: '#7d98a4', tex: 'field', seed: 5 });
      const road = []; for (let x = -10; x <= w + 10; x += 12) road.push(x, f(((x % w) + w) % w) + 36 + Math.sin(x / w * 12.566) * 14); Quill.line(r, road, 6, 'rgba(150,160,166,0.55)', { a: 0, b: 0, wob: 0.6 }); Quill.lines(r, [road.map((v, i) => (i & 1 ? v - 3.4 : v)), road.map((v, i) => (i & 1 ? v + 3.4 : v))], 1, Brush.a(ink, 0.7), { a: 0, b: 0, wob: 0.5 });
      const V = [0.14, 0.47, 0.8], wood = []; for (let i = 0; i < 26; i++) { const x0 = R(0, w), d = R(4, 70), m = R.int(4, 9); if (V.some(v => Math.abs(v * w - x0) < 90)) continue; for (let k = 0; k < m; k++) wood.push([x0 + R(-46, 46), d + R(-6, 10), R(17, 32)]); } wood.sort((a, b) => a[1] - b[1]);
      const road2 = x => 36 + Math.sin(x / w * 12.566) * 14; for (const [x, d, s] of wood) { const x1 = ((x % w) + w) % w; if (Math.abs(d - road2(x1)) < 9) continue; p(x1, 16, X => Brush.tree(c, X, f(x1) + d, s, { leaf: '#3c6068', dark: '#1c3440', trunk: '#2c3440' }, Math.round(x + s), 'pine')); }
      for (const v of V) for (let i = 0; i < 9; i++) { const x = v * w + (i - 4) * 16 + R(-9, 9), y = f(x) + (i % 3 === 0 ? 18 : i % 3 === 1 ? 57 : 68) + R(-4, 5), s = R(14, 23); p(x, 20, X => { Brush.house(c, X, y, s, { roof: ['#6a5560', '#58606e', '#74584e'][i % 3], wall: '#8a8a94', trim: '#3a3c4c' }, i + 3); if (i % 4 !== 3) { r.fillStyle = '#ffd68a'; r.fillRect(X - s * 0.22, y - s * 0.3, s * 0.16, s * 0.17); r.fillRect(X + s * 0.08, y - s * 0.3, s * 0.16, s * 0.17); const g = r.createRadialGradient(X, y - s * 0.2, 0, X, y - s * 0.2, s); g.addColorStop(0, 'rgba(255,206,120,0.32)'); g.addColorStop(1, 'rgba(255,200,110,0)'); r.fillStyle = g; r.fillRect(X - s, y - s * 1.2, s * 2, s * 2); } }); }
    } },
  ],
});

/* ---------- 7: the coast at sunrise ---------- */
Backdrop.scene('lava7', {
  sky(c, w, h) {
    Brush.sky(c, w, h, [[0, '#3f6fae'], [0.35, '#88a9cf'], [0.6, '#f3c7a4'], [0.72, '#ffd99a'], [1, '#ffe7b8']], { sun: [250, 372, 30, '#ffe08a'], streaks: 10, seed: 6 }); lavaFarSea(c, w, h, 392, ['#e9c9a2', '#86b3bd', '#3c8ba3'], 250, '#fff2cf', '#2c4f66', 5);
  },
  clouds: { n: 7, y: [90, 300], w: [130, 330], pal: { lite: '#fff3e2', mid: '#f4cdb8', dark: '#b79ab4' }, speed: 6, par: 0.05 },
  layers: [{ par: 0.05, w: 1.6, paint(c0, w, h, R, p) {
    const c = Quill.raw(c0); p(w * 0.42, 290, X => { // the volcano we came from, still smoking
      const n1 = Quill.n1, ink = '#4a3a58', at = (a, v) => { const e = Math.pow(v, 1.9); return [X + a * (44 + 236 * (v * 0.3 + e * 0.7)) + n1(7 + Math.round(a * 14), v * 4) * 5 * v, 230 + v * 172 + n1(3, a * 7) * 3 * (1 - v)]; }, rib = (a, v0, v1, m = 9) => { const q = []; for (let i = 0; i <= m; i++) q.push(...at(a, v0 + (v1 - v0) * i / m)); return q; }, P = Quill.path(g => { const l = rib(-1, 1, 0, 16), t = rib(1, 0, 1, 16); for (let i = 0; i < l.length; i += 2) g.lineTo(l[i], l[i + 1]); g.lineTo(X - 20, 225); g.lineTo(X - 6, 230); g.lineTo(X + 14, 226); g.lineTo(X + 30, 231); for (let i = 0; i < t.length; i += 2) g.lineTo(t[i], t[i + 1]); g.closePath(); });
      const e = Quill.cut(c, P), g = e.createLinearGradient(X - 200, 230, X + 180, 380); g.addColorStop(0, '#dcae9f'); g.addColorStop(0.4, '#a98c9f'); g.addColorStop(1, '#77739a'); e.fillStyle = g; e.fillRect(X - 290, 215, 580, 200); const B = Quill.brush(e), n = 30;
      // (the sun is low on its left)
      for (let i = 0; i < n; i++) { if (R() < 0.3) continue; const a = -1 + 2 * i / n + R(-0.02, 0.02), m = R(0.25, 0.75), q = [rib(a, 0, 1), rib(a + 2 / n * m, 0, 1), rib(a + 2 / n, 0, 1)]; for (const [k, z, al] of [[0, '#ffdcb4', 0.26 * (1 - (a + 1) * 0.36)], [1, '#4f4670', 0.12 + 0.18 * (a + 1) / 2]]) { e.fillStyle = Brush.a(z, al); e.beginPath(); for (let j = 0; j < q[k].length; j += 2) e.lineTo(q[k][j], q[k][j + 1]); for (let j = q[k + 1].length - 2; j >= 0; j -= 2) e.lineTo(q[k + 1][j], q[k + 1][j + 1]); e.fill(); } } for (let i = 0; i < 200; i++) { const a = R(-1, 1), v = R(), q = at(a, v), q2 = at(a, Math.min(1, v + 0.06)); B.dab(q[0], q[1], Math.atan2(q2[1] - q[1], q2[0] - q[0]), R(20, 46), 0.16, a < R(-0.5, 0.6) ? '#eec4a6' : '#6d6590', 1 + (i & 3), 0.4); } B.done();
      const G = [], HA = []; for (let i = 0; i <= n; i++) { const a = -1 + 2 * i / n; if (R() < 0.8) G.push(rib(a, R(0, 0.1), R(0.4, 0.95))); if (a > -0.2) for (let k = 0; k < 9; k++) { const v = 0.06 + k * 0.1, q = at(a, v), q2 = at(a + 0.05, v + 0.03); HA.push([q[0], q[1], q2[0], q2[1] + 3]); } } Quill.lines(e, HA, 0.8, Brush.a(ink, 0.4), { wob: 0.2, seed: 6, a: 0, b: 0.7 }); Quill.lines(e, G, 1.1, Brush.a(ink, 0.55), { wob: 0.5, seed: 5, a: 0.05, b: 0.6 });
      for (const [a, v1, k] of [[0.02, 0.66, 6], [-0.5, 0.46, 4.4], [0.62, 0.4, 4]]) { const q = rib(a, 0, v1, 10); for (const [z, m, al] of [['#ff9a50', 2.2, 0.25], [ink, 1.35, 0.8], ['#c8502f', 1, 1], ['#ffb45c', 0.5, 1]]) Quill.line(e, q, k * m, Brush.a(z, al), { smooth: true, seed: 3, wob: 0.5, a: 0, b: 0.5 }); }
      // woods round its foot, and mist where it meets the sea
      const L = []; for (let i = 0; i < 260; i++) L.push([R(), R()]); L.sort((q, z) => z[1] - q[1]); for (const [u, z] of L) { const xx = X - 262 + u * 524, y = 404 - z * 46 * (1 - Math.abs(u - 0.5) * 1.1), s = R(4.5, 10), lit = u < 0.5; e.fillStyle = Brush.a('#3c4a58', 0.75); e.beginPath(); e.ellipse(xx, y, s, s * 0.62, 0, 0, 6.3); e.fill(); e.fillStyle = lit ? '#98a07c' : '#627f7c'; e.beginPath(); e.ellipse(xx - 1, y - 1.8, s * 0.86, s * 0.46, 0, 0, 6.3); e.fill(); e.fillStyle = lit ? 'rgba(250,224,172,0.6)' : 'rgba(160,190,176,0.5)'; e.beginPath(); e.ellipse(xx - s * 0.3, y - 3.4, s * 0.4, s * 0.2, 0, 0, 6.3); e.fill(); }
      const m = e.createLinearGradient(0, 368, 0, 402); m.addColorStop(0, 'rgba(255,230,196,0)'); m.addColorStop(1, 'rgba(255,230,196,0.7)'); e.fillStyle = m; e.fillRect(X - 290, 360, 580, 44); Quill.glue(e); Quill.line(c, rib(-1, 0, 0.98, 14), 1.3, Brush.a(ink, 0.8), { seed: 4, wob: 0.4, a: 0, b: 0.2 }); Quill.line(c, rib(1, 0, 0.98, 14), 1.8, Brush.a(ink, 0.9), { seed: 5, wob: 0.4, a: 0, b: 0.2 }); const K = Quill.path(q => q.ellipse(X - 1, 230, 43, 4.6, 0.01, 0, 6.3)); Quill.fill(c, K, '#5c3a48'); Quill.fill(c, Quill.path(q => q.ellipse(X - 1, 231, 34, 2.6, 0.01, 0, 6.3)), '#ffb56a'); Quill.ink(c, K, 1.4, ink, { seed: 4, wob: 0.4 }); });
    for (const [k, ww, hh, s] of [[0.1, 190, 44, 3], [0.72, 230, 54, 5], [0.93, 110, 24, 8]]) p(k * w, ww * 0.6, X => { const f = lavaIsle(c, X, 401, ww, hh, { col: '#8d9f9c', dark: '#5c7484', lite: '#f0d6ae', ink: '#3c4c60' }, s); for (let i = 0; i < ww / 24; i++) { const u = 0.2 + 0.6 * (i + 0.5) / (ww / 24); QB.tree(c, X - ww / 2 + ww * u, f(u) + 3, 20 + (i * 7 % 5) * 4, { leaf: '#6f9478', trunk: '#6a5a58' }, i + s, 'palm'); } });
  } }],
  live(t, k, at) { if (k !== 0) return; const q = at(W * 1.6 * 0.42, 230); if (q.on !== false) lavaPlume(t, q.x, q.y, 0.42, true); BackLife.birds(t, 8, 200, 16, 'rgba(70,60,90,0.6)'); },
});
