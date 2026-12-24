/* Pip & Bo - World 33's own pen (Dec 2026): wild weather, drawn by hand with js/quill.js. What the four levels of Storm Chasers
   share: the undersides of storms, curtains of rain, twisters, water that runs wild, and small helpers for their pictures.

     GALE.deck(c, w, o)          a storm cloud from below, over the whole width: heavy folds lying behind each other, each darker
                                 above and lit along its torn lower edge. o: { y: where its last fold hangs, n: folds, pal: [dark ..
                                 light, 7 colours], ink, seed, x, k: how deep the bags are that hang from it }
     GALE.rain(c, x, y0, y1, w, col, seed, o)   a shaft of rain under it, slanting. o: { lean, a }
     GALE.rag / GALE.rags        a torn rag of low cloud, and many of them racing by (a scene's liveSky)
     GALE.bolt(c, x0, y0, x1, y1, seed, w)      lightning with its branches
     GALE.funnel(pal, f)         one picture of the turning tube of a twister (js/levels/world33/funnel.js lays it along its bends)
     GALE.swirl(pal)             the open top of one, seen from above
     GALE.sp(key, box, fn, k)    a picture painted once: box = [left, up, right, down] round its 0, 0
     GALE.put(sp, x, y, s, rot)  copy it           GALE.poly, blob, ell   shapes      GALE.box, pane, planks ...   parts of things
   Colours are taken as they are. Light comes from the upper right, as everywhere. */
'use strict';

const GALE = {
  INK: '#2a1f1a',
  // ---------- helpers
  pure(fn) { const u = Quill.pure; Quill.pure = true; try { return fn(); } finally { Quill.pure = u; } },
  sp(key, b, fn, k = 1.4) { return artSprite('gale' + key, b[0] + b[2], b[1] + b[3], b[0], b[1], c => this.pure(() => Quill.with(() => fn(Quill.raw(c)))), k); },
  put(sp, x, y, s = 1, rot = 0, sx = s) { if (s === 1 && sx === 1 && !rot) { blitSprite(sp, x, y); return; } ctx.save(); ctx.translate(x, y); if (rot) ctx.rotate(rot); if (s !== 1 || sx !== 1) ctx.scale(sx, s); blitSprite(sp, 0, 0); ctx.restore(); },
  ell: (x, y, a, b, r = 0) => Quill.path(g => g.ellipse(x, y, a, b === undefined ? a : b, r, 0, 6.3)),
  rect: (x, y, w, h, r = 0) => Quill.path(g => (r ? g.roundRect(x, y, w, h, r) : g.rect(x, y, w, h))),
  poly: q => Quill.path(g => { g.moveTo(q[0], q[1]); for (let i = 2; i < q.length; i += 2) g.lineTo(q[i], q[i + 1]); g.closePath(); }),
  blob: q => Quill.path(g => { const e = Quill.curve(q, true); g.moveTo(e[0], e[1]); for (let i = 2; i < e.length; i += 2) g._add(e[i], e[i + 1], 0); g.closePath(); }),
  // a shape from an SVG-like string: M L Q C Z with absolute numbers
  d(s) { const t = s.match(/[MLQCZ]|-?[\d.]+(?:e-?\d+)?/g); let i = 0, op = 'M'; return Quill.path(g => { const n = () => +t[i++]; while (i < t.length) { if (/[A-Z]/.test(t[i])) op = t[i++]; if (op === 'M') { g.moveTo(n(), n()); op = 'L'; } else if (op === 'L') g.lineTo(n(), n()); else if (op === 'Q') g.quadraticCurveTo(n(), n(), n(), n()); else if (op === 'C') g.bezierCurveTo(n(), n(), n(), n(), n(), n()); else g.closePath(); } }); },
  ink: (col, a = 0) => hexOf(Quill.inkOf(hexOf(col), Math.max(a, Quill.air))),
  mix: (a, b, t) => hexOf(qMix(a, b, t)),
  foot(c, x, y, r, a = 0.3) { if (this.aloft) return; c.fillStyle = `rgba(28,20,30,${a})`; c.beginPath(); c.ellipse(x, y, r, Math.max(2, r * 0.13), 0, 0, 6.3); c.fill(); },

  // ---------- the underside of a storm
  // a height for every spot: how light it is there. Folds lie one behind the other, the last one lowest
  deck(c, w, o = {}) {
    const n = o.n || 5, y1 = o.y || 200, sd = o.seed || 1, res = o.res || 1.25, x0 = o.x || 0, up = o.top || 0, N2 = (x, y) => QForm.n2(x + sd * 3.7, y + sd * 1.9), hh = y1 + 90 + up, W1 = Math.ceil(w * res), H1 = Math.ceil(hh * res), V = new Float32Array(W1 * H1).fill(-1), bag = o.k === undefined ? 1 : o.k;
    const lowest = o.arc || (x => Math.sin((x / w - 0.5) * 2.6) * 10), E = [], LT = [];
    for (let i = 0; i < n; i++) { const u = Math.pow((i + 1) / n, 0.8), row = new Float32Array(W1), lt = new Float32Array(W1), a = 15 + 15 * u; for (let k = 0; k < W1; k++) { const x = k / res, big = (N2(x * 0.0036 + i * 5.1, i * 9.7) - 0.5) * 2, mid = (N2(x * 0.013 + i * 3, i * 7 + 40) - 0.5) * 2, lobe = Math.abs(Math.sin(x * 0.034 + 7 * N2(x * 0.007, i * 5 + 11))), rag = Math.pow(N2(x * 0.045 + i * 11, 60 + i), 3) * (i === n - 1 ? 30 : 10); row[k] = -up + (y1 + up) * u + lowest(x) * u + big * a * 1.6 + mid * a * 0.5 + lobe * (6 + 5 * u) + (N2(x * 0.09, i * 13 + 5) - 0.5) * 6 + rag; lt[k] = 0.16 + 0.84 * clamp((N2(x * 0.009 + i * 4, i * 3 + 70) - 0.26) * 1.9, 0, 1); } E.push(row); LT.push(lt); }
    for (let k = 0; k < W1; k++) for (let j = 0; j < H1; j++) {
      const x = k / res, y = j / res - up; let i = 0; while (i < n && y > E[i][k]) i++; if (i >= n) { if (y < E[n - 1][k] + 6) V[j * W1 + k] = 0.2; continue; }
      const a = i ? E[i - 1][k] : -up - 50, b = E[i][k], v = clamp((y - a) / Math.max(6, b - a), 0, 1), lip = b - y;
      // wind has combed it along the fold; bags hang in the upper ones
      const comb = N2(x * 0.009 + v * 1.4 + i * 9, v * 4.2 + i * 17), roll = N2(x * 0.022 + i * 4 + v * 0.8, v * 2.2 + i * 31), fine = N2(x * 0.06 + v * 3, v * 9 + i * 7), bg = Math.sin(x * 0.05 + 6 * N2(x * 0.012, i * 7)) * 0.5 + 0.5, sh = i ? Math.exp(-(y - a) / 13) : 0;
      let l = 0.13 + 0.28 * v * v + (comb - 0.5) * 0.4 + (roll - 0.5) * 0.42 + (fine - 0.5) * 0.12 + 0.12 * (i / n) + bag * 0.16 * (bg - 0.5) * Math.sin(v * 3.14);
      l += Math.exp(-lip / 15) * 0.42 * LT[i][k] - sh * 0.3 - Math.exp(-lip / 2.6) * 0.3; V[j * W1 + k] = clamp(l, 0, 1);
    }
    const H0 = { w: W1, h: H1, V, n: res, x0, y0: -up, at: (X, Y) => { const i = Math.round((X - x0) * res), j = Math.round((Y + up) * res); return i < 0 || j < 0 || i >= W1 || j >= H1 ? -1 : V[j * W1 + i]; } }, foot = [x0 - 4, -up - 4]; for (let k = 0; k < W1; k += 2) foot.push(x0 + k / res, E[n - 1][k]); foot.push(x0 + w + 4, E[n - 1][W1 - 1], x0 + w + 4, -up - 4);
    c.save(); { const q = Quill.cut(c, this.poly(foot)); QForm.wash(q, H0, o.pal, { seed: sd, grain: 0.03, rag: 0.7, soft: 0.4 }); Quill.glue(q); }
    const ink = o.ink || this.ink(o.pal[0]), R = Brush.rng(sd * 7 + 3), L = [], L2 = [], F = [], at = (i, x) => E[i][clamp(Math.round(x * res), 0, W1 - 1)];
    // brush strokes that follow the folds
    const br = Quill.brush(c); for (let q = 0; q < w * (y1 + up) / 1500; q++) { const i = R.int(0, n - 1), x = R(0, w), a = i ? at(i - 1, x) : -up, b = at(i, x), y = a + (b - a) * R(0.12, 0.9), s = Math.atan2(at(i, x + 14) - at(i, x - 14), 28), v = H0.at(x0 + x, y); if (v < 0 || H0.at(x0 + x, y + 9) < 0) continue; const m = o.pal[clamp(Math.round(v * 6 + R(-0.6, 1.4)), 0, 6)]; br.dab(x0 + x, y, s, R(26, 90), 0.13, m, 1 + q % 4, 0.34); } br.done();
    // the pen: along the lips, broken where the light swallows it; finer lines inside, along the way the wind goes
    for (let i = 0; i < n; i++) { for (let x = R(0, 30); x < w;) { const l = R(30, 150), q = []; for (let u = 0; u <= l && x + u <= w; u += 6) q.push(x0 + x + u, at(i, x + u) - 0.6); if (q.length > 6) L.push(q); x += l + R(4, 34); }
      for (let k = 0; k < w / 34; k++) { const x = R(0, w), v = R(0.15, 0.92), l = R(24, 110), q = []; for (let u = 0; u <= l && x + u <= w; u += 8) { const a = i ? at(i - 1, x + u) : -up, b = at(i, x + u); q.push(x0 + x + u, a + (b - a) * (v + 0.05 * Math.sin(u * 0.05 + k))); } if (q.length > 6) L2.push(q); }
      if (i === n - 1) for (let k = 0; k < w / 13; k++) { const x = R(0, w), y = at(i, x), l = R(5, 20); F.push([x0 + x, y - 2, x0 + x - l * 0.2, y + l * 0.5, x0 + x - l * 0.5, y + l]); } }
    Quill.lines(c, L2, 0.8, rgbaOf(ink, 0.36), { smooth: true, wob: 0.5, seed: sd + 3, a: 0.4, b: 0.5 }); Quill.lines(c, L, i => 1.1 + (i % 3) * 0.3, rgbaOf(ink, 0.62), { smooth: true, wob: 0.5, seed: sd, a: 0.35, b: 0.45 }); Quill.lines(c, F, 1.5, rgbaOf(o.pal[3], 0.5), { smooth: true, seed: sd + 5, a: 0.1, b: 0.8 });
    Quill.hatch(c, [x0, -up, w, hh], { ang: 0.12, gap: 4.4, len: 20, w: 0.8, col: ink, a: 0.4, dens: (X, Y) => { const v = H0.at(X, Y); return v < 0 ? 0 : clamp((0.36 - v) * 2.6, 0, 0.8); }, seed: sd + 9 }); c.restore(); return H0;
  },
  // rain seen from far off: a slanting grey shaft, denser in the middle, drawn with long dry strokes
  rain(c, x, y0, y1, w, col, seed = 1, o = {}) {
    const R = Brush.rng(seed + 60), lean = o.lean === undefined ? -0.24 : o.lean, a = o.a || 0.5, h = y1 - y0, B = Quill.brush(c), L = [];
    for (let i = 0; i < w / 2.2; i++) { const u = (R() + R()) / 2, v = R(0, 0.9), l = h * R(0.2, 0.5), X = x + (u - 0.5) * w + lean * v * h, Y = y0 + v * h; B.dab(X, Y, 1.571 - lean, l, 0.09, hexOf(qMix(col, '#ffffff', R(0, 0.14))), 1 + i % 4, a * (1 - Math.abs(u - 0.5) * 1.5) * 0.5); } B.done();
    for (let i = 0; i < w / 7; i++) { const u = (R() + R()) / 2, v = R(0, 0.8), l = h * R(0.08, 0.3), X = x + (u - 0.5) * w + lean * v * h, Y = y0 + v * h; L.push([X, Y, X + lean * l, Y + l]); } Quill.lines(c, L, 0.8, rgbaOf(this.ink(col, 0.3), a * 0.5), { seed, a: 0.3, b: 0.4, wob: 0.2 });
  },
  // a rag of low cloud, w wide, torn along its lower edge and drawn out by the wind
  rag(c, w, pal, seed) {
    const R = Brush.rng(seed * 9 + 2), L = [], n = R.int(4, 6); for (let i = 0; i < n; i++) { const u = (i + R(0.3, 0.7)) / n; L.push([(u - 0.5) * w * 0.8, R(-0.03, 0.03) * w, w * (0.05 + 0.055 * Math.sin(u * 3.14)) * R(0.8, 1.2)]); L.push([(u - 0.5) * w * 0.8 + R(-0.05, 0.05) * w, R(-0.08, -0.02) * w, w * 0.05 * R(0.8, 1.3)]); }
    c.save(); c.scale(1.25, 0.8); QB.billow(c, L, pal, seed, {}); c.restore(); const B = Quill.brush(c), T1 = []; for (let i = 0; i < w / 5; i++) { const x = R(-0.55, 0.5) * w, y = R(0, 0.09) * w, l = R(0.08, 0.24) * w; B.dab(x, y, 0.12 + R(-0.1, 0.16), l, 0.14, R.pick([pal.mid, pal.dark, pal.lite]), 1 + i % 4, 0.5); if (i % 3 === 0) T1.push([x, y, x - l * 0.4, y + l * 0.16, x - l * 0.7, y + l * 0.22]); } B.done(); Quill.lines(c, T1, 0.9, rgbaOf(pal.ink, 0.4), { smooth: true, seed, b: 0.6 });
  },
  rags(key, o) {
    const wide = W + o.w[1] * 1.4, L = Array.from({ length: o.n }, (_, i) => { const R = Brush.rng(i * 17 + (o.seed || 5)), w = R(o.w[0], o.w[1]); return { w, x: (i + R(0.1, 0.9)) / o.n * wide, y: R(o.y[0], o.y[1]), v: o.speed * R(0.7, 1.4), k: i % 5 }; });
    return t => { for (const q of L) { const u = 190, s = q.w / u, x = ((q.x - t * q.v - (G.camX || 0) * (o.par || 0.05)) % wide + wide) % wide - o.w[1] * 0.7; this.put(this.sp('rag' + key + q.k, [150, 60, 150, 50], c => this.rag(c, u, o.pal, q.k + 3), 1.6), x, q.y + Math.sin(t * 0.4 + q.x) * 4 + Backdrop.spot(o.par || 0.05, 1e6).oy, s, 0); } };
  },
  // a flash: the crooked main stroke, its branches, a soft glow under them
  bolt(c, x0, y0, x1, y1, seed = 1, w = 3) {
    const R = Brush.rng(seed * 5 + 1), run = (ax, ay, bx, by, d) => { let q = [[ax, ay], [bx, by]]; for (let k = 0; k < 5; k++) { const o = [q[0]]; for (let i = 1; i < q.length; i++) { const [a, b] = q[i - 1], [e, f] = q[i], l = Math.hypot(e - a, f - b), m = R(-1, 1) * l * d; o.push([(a + e) / 2 - (f - b) / l * m, (b + f) / 2 + (e - a) / l * m], q[i]); } q = o; } return q.flat(); };
    const M = run(x0, y0, x1, y1, 0.2), S = [], n = M.length / 2; for (let k = 0; k < 6; k++) { const i = R.int(4, n - 8) * 2, a = Math.atan2(y1 - y0, x1 - x0) + R(0.3, 0.9) * (k & 1 ? 1 : -1), l = Math.hypot(x1 - x0, y1 - y0) * R(0.14, 0.34); S.push(run(M[i], M[i + 1], M[i] + Math.cos(a) * l, M[i + 1] + Math.sin(a) * l, 0.2)); }
    Quill.lines(c, [M], w * 4.4, 'rgba(196,216,255,0.22)', { a: 0, b: 0.3, wob: 0 }); Quill.lines(c, S, w * 0.6, '#dfe9ff', { a: 0, b: 0.9, wob: 0 }); Quill.lines(c, [M], w, '#fffdf2', { a: 0, b: 0.5, wob: 0 });
  },

  // ---------- twisters
  // [deep shade, shade, body, light, brightest, ink]
  TUBE: {
    pip: ['#4e2f22', '#8a5636', '#bd8150', '#e4b27a', '#ffe6bd', '#2f1a14'], bo: ['#2c3a56', '#53698c', '#8198b8', '#b6c8de', '#eef5ff', '#1a2136'],
    water: ['#1d4c66', '#3a7d96', '#6fb0bf', '#acd8dc', '#f2fcfa', '#123242'], fire: ['#6e1e10', '#b23c14', '#e87424', '#ffb44a', '#fff0b4', '#3a0e0a'],
    storm: ['#33383a', '#5c6361', '#868b83', '#b3b5a5', '#e2e0cc', '#1c1f22'], night: ['#1c2140', '#3d4668', '#646e96', '#97a2c6', '#dbe2f6', '#10122a'],
  },
  FN: 12, FW: 176, FH: 420,
  // one of FN pictures of the tube, FW wide and FH tall, 0, 0 = the middle of its foot. It narrows downwards as every twister
  // does (prof), and comes round again after a third of a turn. Bands of torn cloud wind up round it
  prof: v => 0.24 + 0.76 * (0.22 * v + 0.78 * Math.pow(v, 2.1)),
  funnel(pal, f) { return this.sp('tube' + pal + '|' + f, [this.FW * 0.62, this.FH + 8, this.FW * 0.62, 10], c => this.tube(c, this.TUBE[pal], f / this.FN, this.FW, this.FH, this.prof, 1), 1); },
  // the great wedge of 33-1, once in grey (FUNNEL.draw gives it the colour of the place)
  WN: 8, WW: 440, WH: 470, profW: v => 0.14 + 0.86 * (0.22 * v + 0.78 * Math.pow(v, 2.1)),
  TINT: { pip: ['#ffca94', '#a0603a'], bo: ['#cfe2ff', '#5a7296'], night: ['#c2c0f4', '#4c4c84'], water: ['#b4ecf0', '#2a6a84'], storm: ['#f2f2dc', '#6c7264'] },
  wedge(f) { return this.sp('wedge' + f, [this.WW * 0.6, this.WH + 8, this.WW * 0.6, 10], c => this.tube(c, this.TUBE.storm, f / this.WN, this.WW, this.WH, this.profW, 1.9), 1); },
  tube(c, P, u0, FW, H1, prof, big) {
      const R0 = FW / 2, R = Brush.rng(77), TW = 6.28318 / 3, ph = u0 * TW, rr = v => R0 * prof(Math.max(v, 0)), at = (th, v) => [Math.sin(th) * rr(v), -H1 * v + Math.cos(th) * rr(v) * 0.2];
      // its body: dark on the left, light on the right, the edge torn
      const edge = s => { const q = []; for (let i = 0; i <= 60; i++) { const v = i / 60; q.push([s * rr(v) * (0.95 + 0.05 * Math.sin(v * 38 - ph * 3 * s + s) + 0.03 * Math.sin(v * 83 + ph * 6)), -H1 * v]); } return q; }, A = edge(-1), B = edge(1).reverse(), S = Quill.path(g => { A.concat(B).forEach((q, i) => (i ? g._add(q[0], q[1], 0) : g.moveTo(q[0], q[1]))); g.closePath(); });
      for (let i = 0; i < 26; i++) { const v0 = i / 26, v1 = (i + 1.3) / 26, a = rr(v0), b = rr(v1), g = c.createLinearGradient(-b, 0, b, 0); g.addColorStop(0, P[1]); g.addColorStop(0.16, P[0]); g.addColorStop(0.42, P[1]); g.addColorStop(0.66, P[2]); g.addColorStop(0.86, P[3]); g.addColorStop(1, P[2]); c.fillStyle = g; c.beginPath(); c.moveTo(-a * 0.94, -H1 * v0); c.lineTo(-b * 0.94, -H1 * v1); c.lineTo(b * 0.94, -H1 * v1); c.lineTo(a * 0.94, -H1 * v0); c.fill(); }
      // bands: [where it starts round the tube, its height, how far round, how steep, how thick, colour]
      const K = [[], [], [], [], []], I1 = [], I2 = [], W1 = [], band = (th0, v0, len, up, th, cl, out) => { for (let k = 0; k < 3; k++) { let run = []; const end = () => { if (run.length > 5) { const m = run.length, T = [], U = []; run.forEach(([x, y, z, u, r], i) => { const e = Math.sin(3.1416 * clamp(u, 0, 1)), t = th * e * (0.45 + 0.55 * z) * (0.35 + r / R0 * 0.65); T.push([x * out, y - t / 2]); U.push([x * out, y + t / 2]); void m; void i; }); K[cl].push(T.concat(U.reverse())); if (cl < 2 || cl === 4) (R.k = (R.k || 0) + 1) % 2 && I1.push(U.flat()); } run = []; };
        for (let i = 0; i <= 26; i++) { const u = i / 26, a = th0 + k * TW - ph + len * u, z = Math.cos(a), v = v0 + up * u; if (z > 0.02 && v > -0.03 && v < 1.3) { const [x, y] = at(a, v); run.push([x, y, z, u, rr(v)]); } else end(); } end(); } };
      const D = []; const nb = Math.round(98 * big); for (let i = 0; i < nb; i++) { const v = -0.02 + 1.24 * (i + R(0, 0.9)) / nb; D.push([R(0, TW), v, R(0.7, 2.3), R(0.012, 0.055), R(7, 26) * (big > 1 ? 1.15 : 1), R.pick([0, 0, 1, 1, 2, 3, 3, 4]), 1]); } for (const q of D) band(...q);
      c.save(); S.on(c); c.clip(); [1, 0, 2, 3, 4].forEach(j => { c.fillStyle = rgbaOf(P[j], j === 4 ? 0.8 : j === 0 ? 0.72 : 0.78); c.beginPath(); for (const q of K[j]) { c.moveTo(q[0][0], q[0][1]); for (let i = 1; i < q.length; i++) c.lineTo(q[i][0], q[i][1]); c.closePath(); } c.fill(); });
      { const br = Quill.brush(c); for (let i = 0; i < 150 * big; i++) { const v = R(), th = R(0, TW), l = R(0.2, 0.5), cl = R.pick([0, 1, 3, 3, 4]); for (let k = 0; k < 3; k++) { const a = th + k * TW - ph, z = Math.cos(a); if (z < 0.15) continue; const [x, y] = at(a, v), r = rr(v); br.dab(x, y, -Math.sin(a) * 0.2 - 0.05, r * l * z * 2 + 6, 0.16, P[cl], 1 + i % 4, 0.34 * z); } } br.done(); }
      c.restore();
      // the pen: along the bands, thin and quick; wisps that fly off its sides
      for (let i = 0; i < 46 * big; i++) { const v = 1.2 * (i + 0.5) / 46 / big, th0 = R(0, TW), len = R(0.5, 1.7), up = R(0.01, 0.04); for (let k = 0; k < 3; k++) { let q = []; const end = () => { if (q.length > 7) I2.push(q); q = []; }; for (let j = 0; j <= 14; j++) { const a = th0 + k * TW - ph + len * j / 14, w = v + up * j / 14; if (Math.cos(a) > 0.04 && w < 1.2) q.push(...at(a, w)); else end(); } end(); } }
      for (let i = 0; i < 15; i++) { const v = (i + R(0.1, 0.9)) / 15, s = i & 1 ? 1 : -1, pp = ((ph / TW + R()) % 1), r = rr(v), l = r * R(0.2, 0.34) * Math.sin(3.14 * pp), y = -H1 * v; if (l < 3) continue; W1.push([s * r * 0.6, y + 7, s * r * 0.92, y + 5, s * (r + l * 0.5), y + 1, s * (r + l), y - 3]); }
      Quill.lines(c, W1, i => 4 + (i % 3) * 2, rgbaOf(P[2], 0.85), { smooth: true, seed: 3, a: 0.5, b: 0.9, wob: 0 }); Quill.lines(c, W1.map(q => q.map((v, i) => v + (i & 1 ? 2.4 : 0))), 0.9, rgbaOf(P[5], 0.6), { smooth: true, seed: 3, a: 0.5, b: 0.7, wob: 0 });
      Quill.lines(c, I1, i => 1 + (i % 3) * 0.35, rgbaOf(P[5], 0.72), { smooth: false, wob: 0.15, seed: 5, a: 0.4, b: 0.5 }); Quill.lines(c, I2, 0.75, rgbaOf(P[5], 0.42), { wob: 0.1, seed: 9, a: 0.3, b: 0.6 });
      for (const q of [A, B]) { const L = []; for (let i = 0; i + 7 < q.length; i += 7) if (q === A || i % 14) L.push(q.slice(i, i + 9).flat()); Quill.lines(c, L, q === A ? 1.7 : 1.1, rgbaOf(P[5], 0.85), { wob: 0.2, seed: 11, a: 0.3, b: 0.4 }); }
  },
  // dust, as QWater.foam wants its colours
  dust(col) { const m = this._d || (this._d = {}); if (m[col]) return m[col]; const v = qRgba(col), q = '#' + v.slice(0, 3).map(n => Math.round(n).toString(16).padStart(2, '0')).join(''); return (m[col] = { deep: this.mix(q, '#2c2230', 0.5), mid: this.mix(q, '#4a3a38', 0.18), lite: this.mix(q, '#fff0d0', 0.22), foam: this.mix(q, '#fff4dc', 0.55), line: this.mix(q, '#241a1e', 0.78), dry: true }); },
  // a roll of dust, about 120 px wide, its foot at 0: heads that boil up and a tail the wind draws out to the left
  puff(i, K) {
    return this.sp('puff' + i + K.mid, [84, 62, 74, 18], c => {
      const R = Brush.rng(i * 13 + 4), L = [], n = 4 + i % 2; for (let k = 0; k < n; k++) { const u = (k + 0.5) / n; L.push([-30 + 72 * u + R(-5, 5), -9 - 20 * Math.sin(3.14 * (0.15 + 0.7 * u)) * R(0.6, 1.1), 12 + 9 * Math.sin(3.14 * u) * R(0.7, 1.2)]); }
      const B = Quill.brush(c); for (let k = 0; k < 26; k++) B.dab(-46 + R(-22, 34), -4 - R(0, 26), R(-0.24, 0.1), R(26, 54), 0.18, R.pick([K.mid, K.lite, K.foam, K.deep]), 1 + k % 4, 0.5); B.done(); QB.billow(c, L, { lite: K.foam, mid: K.lite, dark: this.mix(K.deep, K.mid, 0.5), ink: K.line }, i + 2, { flat: 6 });
      const T1 = []; for (let k = 0; k < 9; k++) { const y = -3 - R(0, 30), x = R(-40, 0); T1.push([x, y, x - 20, y + R(-3, 2), x - R(28, 40), y + R(-5, 6)]); } Quill.lines(c, T1, 0.9, rgbaOf(K.line, 0.5), { smooth: true, seed: i, a: 0.2, b: 0.6 });
    }, 1.3);
  },
  // For a level's hook pictures() (js/painters.js): the painters in the background only see how a level starts. scenes = the skies that
  // come later; moments(see) shows them the rest: see(o, x, y, z) looks at the place round (x, y), z near, as if G.mst had in it what is
  // in o. Opened from a file the page runs this itself, in the middle of play: nothing of the real game may be left changed
  scout(M, scenes, moments) {
    const st = G.mst, was = [G.clock, st], cam = Object.assign({}, Cam); try {
      for (const n of scenes) { const S = Backdrop.get(n).S; if (S.liveSky) { ctx.save(); S.liveSky(0); ctx.restore(); } }
      moments((o, x, y, z = Cam.cfg.zoom || 1) => {
        const h1 = H / z, w1 = W / z; G.mst = Object.assign({}, st, typeof o === 'function' ? o(st) : o); if (Cam.on) { Cam.z = z; Cam.x = clamp(x - w1 / 2, 0, Math.max(0, Cam.mapW() - w1)); Cam.y = clamp(y - h1 / 2, 0, Math.max(0, Cam.mapH() - h1)); }
        for (const k of ['back', 'draw', 'drawTop']) if (M[k]) { ctx.save(); try { M[k](); } catch (e) { console.warn('painter: 33 ' + k + ': ' + e.message); } ctx.restore(); } G.mst = st;
      });
    } finally { [G.clock, G.mst] = was; Object.assign(Cam, cam); }
  },
  // water thrown up: drops with a tail, and heads of spray that fan out. k: 0.3 a drip .. 1 a jump into it .. 4 a wall that falls in
  splash(x, y, k = 1) {
    const z = Math.sqrt(k), n = Math.round(12 * k), m = Math.round(3 + 3 * k); for (let i = 0; i < n; i++) { const a = -1.5708 + _fxR(-0.9, 0.9), s = _fxR(130, 370) * z; fxAdd({ kind: 'soft', tail: _fxR(1.3, 2.9), x: x + _fxR(-11, 11) * k, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: _fxR(0.4, 0.85), col: '#ffffff', size: 3, grav: 1100 }); }
    if (k > 0.35) for (let i = 0; i < m; i++) { const u = (i + 0.5) / m * 2 - 1; fxAdd({ kind: 'soft', x: x + u * 20 * k + _fxR(-5, 5), y: y - (1 - u * u) * 10 * z, vx: u * _fxR(50, 110) * z, vy: -(1.2 - Math.abs(u)) * _fxR(50, 130) * z, life: _fxR(0.4, 0.8), col: 'rgba(235,250,255,0.6)', size: _fxR(11, 15) * (0.7 + 0.3 * z), grow: 12, grav: 160, drag: 2.2, rot: 0, vr: 0 }); }
  },
  drop(q, u) {
    const v = Math.hypot(q.vx, q.vy) || 1, r = q.tail, l = r + Math.min(13, v * 0.03), a = q.vx / v, b = q.vy / v; ctx.globalAlpha *= Math.min(1, u * 2.4); ctx.beginPath(); ctx.moveTo(q.x - a * l, q.y - b * l); ctx.quadraticCurveTo(q.x - b * r * 1.1, q.y + a * r * 1.1, q.x + a * r, q.y + b * r); ctx.quadraticCurveTo(q.x + b * r * 1.1, q.y - a * r * 1.1, q.x - a * l, q.y - b * l); ctx.fillStyle = '#eef6ee'; ctx.fill(); ctx.strokeStyle = 'rgba(28,50,62,0.55)'; ctx.lineWidth = 0.6; ctx.stroke();
  },
  // how the smoke and dust of js/fx.js look in this world (every level's softOf)
  soft(q, u) {
    if (q.tail) return this.drop(q, u); const r = q.size; if (q.grow < 0 || r < 4.5) { const k = q.grow < 0 ? 1 : 1.25; ctx.drawImage(softPuff(q.col), q.x - r * k, q.y - r * k, r * 2 * k, r * 2 * k); return; } const i = q.nth || (q.nth = this._nth = (this._nth || 0) % 997 + 1), K = this.dust(q.col), s = Math.min(r, 24 + r * 0.24) / 17;
    const sp = this.sp('soft' + i % 4 + K.mid, [22, 20, 22, 20], c => { const R = Brush.rng(i % 4 + 3), n = 5 + (i & 1), q = []; for (let k = 0; k < n; k++) { const a = k / n * 6.283 + R(-0.25, 0.25), b = a + 3.1416 / n; q.push([Math.cos(a) * 9.5, Math.sin(a) * 8, Math.cos(b) * R(14.5, 17.5), Math.sin(b) * R(12, 15)]); } const S = Quill.path(g => { g.moveTo(q[0][0], q[0][1]); q.forEach((p, k) => { const e = q[(k + 1) % n]; g.quadraticCurveTo(p[2], p[3], e[0], e[1]); }); g.closePath(); }); Quill.fill(c, S, K.lite); const H = Quill.cut(c, S); H.fillStyle = rgbaOf(K.deep, 0.34); H.beginPath(); H.ellipse(-4, 7, 17, 10, 0.3, 0, 6.3); H.fill(); Quill.glue(H); Quill.ink(c, S, 1.1, rgbaOf(K.line, 0.7), { seed: i % 4 + 1 }); Quill.lines(c, [[-5, 2, 0, -3, 5, 1], [3, 6, 8, 5, 9, 1]], 1, rgbaOf(K.line, 0.5), { smooth: true }); }, 1);
    const g = ctx.globalAlpha; ctx.globalAlpha = g * 0.85; this.put(sp, q.x, q.y, s, i * 2.4 + (1 - u) * (i & 2 ? 0.5 : -0.5)); ctx.globalAlpha = g;
  },
  // (a level's pictures() names the colours of its smoke; the first five are those of js/fx.js: steam, spray, the three of a BOOM)
  softs(cols) { for (const col of ['#ffffff', 'rgba(235,250,255,0.6)', 'rgba(255,214,110,0.95)', 'rgba(255,140,60,0.9)', 'rgba(230,80,50,0.85)', ...cols]) for (let i = 1; i < 5; i++) this.soft({ col, size: 20, grow: 1, nth: i, x: -1e4, y: 0 }, 1); },
  // small stuff on the wind, about 30 px long: 0 straw, 1 leaf, 2 shingle, 3 board, 4 twig, 5 newspaper, 6 green leaf, 7 tin
  scrap(k) {
    return this.sp('scrap' + k, [22, 14, 22, 14], c => {
      const F = (P, col, w = 1.2) => Quill.form(c, P, col, { w, seed: k + 2, shade: 0.5, per: 26 }), E = this.ink('#6a4a30');
      if (k === 0) Quill.lines(c, [[-17, 3, 0, 0, 16, -4], [-12, -3, 2, 2, 15, 5], [-8, 5, 3, -2, 12, -6]], 2, '#d9b458', { smooth: true, a: 0.1, b: 0.5 }), Quill.lines(c, [[-17, 4, 0, 1.2, 16, -3]], 0.8, E, { smooth: true });
      else if (k === 1 || k === 6) { const P = this.d('M-15 2 Q-6 -10 6 -7 Q13 -5 17 0 Q8 9 -3 8 Q-10 7 -15 2 Z'); F(P, k === 1 ? '#b5722e' : '#7f9a3c'); Quill.lines(c, [[-20, 3, -8, 1.5, 15, 0], [-5, 1, 1, -5], [1, 1, 6, 5]], 0.9, E, { smooth: true }); }
      else if (k === 2) { F(this.poly([-12, -8, 11, -9, 13, 6, 4, 8, -3, 6, -13, 8]), '#7a5a4c'); Quill.lines(c, [[-10, -2, 10, -3], [-4, -8, -5, 7], [5, -8, 5, 7]], 0.8, E, {}); }
      else if (k === 3) { F(this.poly([-19, -3, 14, -6, 19, -2, 15, 0, 18, 3, -18, 5, -14, 1]), '#a4713f', 1.3); Quill.lines(c, [[-14, 0, 12, -2], [-10, 3, 10, 1]], 0.7, E, {}); }
      else if (k === 4) Quill.lines(c, [[-19, 3, -4, 0, 18, -5], [-4, 0, 5, 7], [3, -1, 9, -9]], i => 2.6 - i * 0.7, '#5a3f2c', { smooth: true, a: 0, b: 0.5 });
      else if (k === 5) { F(this.d('M-17 -5 Q-8 -11 -1 -5 Q8 -11 17 -6 L15 8 Q7 3 0 8 Q-8 3 -16 8 Z'), '#e6dcc2'); Quill.lines(c, [[-1, -5, 0, 8], [-13, -4, -4, -5], [-13, 0, -4, -1], [-12, 4, -4, 3], [4, -6, 13, -5], [4, -1, 13, -1], [4, 3, 12, 3]], 0.8, E, {}); }
      else { F(this.d('M-17 0 Q-12 -9 -6 -3 Q0 -11 6 -3 Q12 -9 17 -2 L13 5 Q6 0 1 5 Q-5 0 -10 6 Z'), '#aab4b4'); }
    }, 1.6);
  },
  // the open top from above: arms of cloud that wind into the dark. 256 across
  swirl(pal) {
    return this.sp('swirl' + pal, [130, 130, 130, 130], c => {
      const P = this.TUBE[pal], R = Brush.rng(31), g = c.createRadialGradient(0, 0, 8, 0, 0, 122); g.addColorStop(0, P[5]); g.addColorStop(0.32, P[0]); g.addColorStop(0.62, P[1]); g.addColorStop(0.9, P[2]); g.addColorStop(1, P[1]); const S = Quill.path(q => { for (let i = 0; i <= 90; i++) { const a = i / 90 * 6.2832, r = 119 + 5 * Math.sin(a * 9 + 1) + 3 * Math.sin(a * 23); i ? q._add(Math.cos(a) * r, Math.sin(a) * r, 0) : q.moveTo(Math.cos(a) * r, Math.sin(a) * r); } q.closePath(); }); Quill.fill(c, S, g);
      const arm = (a0, r0, len, th, fall) => { const T = [], U = []; for (let i = 0; i <= 20; i++) { const u = i / 20, a = a0 + len * u, r = r0 * Math.exp(-fall * u), t = th * Math.sin(3.1416 * u) * (0.35 + r / 120 * 0.65); T.push([Math.cos(a) * (r + t), Math.sin(a) * (r + t)]); U.push([Math.cos(a) * (r - t), Math.sin(a) * (r - t)]); } return [T, U]; }, I = [];
      for (let i = 0; i < 62; i++) { const r = 30 + 88 * Math.pow(R(), 0.6), [T, U] = arm(R(0, 6.28), r, R(0.9, 2.4), R(2, 7), R(0.25, 0.8)), cl = r < 60 ? R.pick([0, 0, 1, 2]) : R.pick([1, 2, 3, 3, 4]); c.fillStyle = rgbaOf(P[cl], 0.8); c.beginPath(); T.concat(U.slice().reverse()).forEach(q => c.lineTo(q[0], q[1])); c.fill(); if (i % 2) I.push(U.flat()); }
      Quill.lines(c, I, 1.1, rgbaOf(P[5], 0.7), { wob: 0.1, seed: 4, a: 0.4, b: 0.5 }); Quill.ink(c, S, 1.6, P[5], { seed: 2 });
    }, 1.6);
  },
};

