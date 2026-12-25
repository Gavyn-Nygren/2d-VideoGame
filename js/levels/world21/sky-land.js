/* Pip & Bo - World 21, the Sky Kingdom as a pen and a brush draw it (Dec 2026): the far lands of all four levels and the painters
   they share. (js/levels/world21/sky-kit.js has the old ones; World 25 still paints with some of them.)

     SkyLand.draw(a, b, e, camX, up, live)   the far land; everything as in WestVista (js/levels/world19/west-land.js), whose engine
                       this is: a, b = [set, look], e = 0..1 from a to b
        sets, looks    further down. SkyLand.light: the same names for the game's light (Lumen.look)
     SkyInk.*          painters with the bare pen, colours taken as they are. Origin and size are noted at each:
        isle     a piece of a mountain that hangs in the sky: broken rock, soil with roots, turf on top
        seaTop   a row of a sea of clouds, for a strip that repeats
        gem      crystals that grow out of rock,  rope a rope with its twist,  bunting, temple, tower, balloon ...
     SkyFolk (js/levels/world21/sky-folk.js) are the birds who live here */
'use strict';

WORLDS[20].kits = ['backdrops/world1-drawn.js', 'world19/west-land.js', 'world19/west-kit.js'];   // (the background painters load them too: js/painters.js)

const SkyInk = {
  // rock, by the light it stands in: { col, col2 (the darker beds), deep, stone (the lit ones), soil, turf, moss }
  ROCK: {
    meadow: { col: '#a3937c', col2: '#7d7168', deep: '#3f3a40', stone: '#cbb893', soil: '#6d4e38', turf: '#7f9a4a', tuft: ['#54702f', '#7f9a4a', '#b5bd68'] },
    storm: { col: '#77797c', col2: '#575c66', deep: '#272b35', stone: '#9b9a94', soil: '#4c4240', turf: '#6a7d4c', tuft: ['#435834', '#6a7d4c', '#97a066'] },
    moon: { col: '#7f8494', col2: '#5c6379', deep: '#272c42', stone: '#a9aab0', soil: '#4d4650', turf: '#6c8266', tuft: ['#435846', '#6c8266', '#9caa84'] },
    dawn: { col: '#b08e7a', col2: '#8a6a66', deep: '#46343e', stone: '#dcb692', soil: '#74503c', turf: '#93984c', tuft: ['#64702f', '#93984c', '#ccba66'] },
    frost: { col: '#93a0ac', col2: '#6d7c8f', deep: '#2f3b4e', stone: '#c3ccd0', soil: '#5b5a62', turf: '#f2f1ea', snow: true, tuft: 'snow' },
    dusk: { col: '#a37a68', col2: '#7c5860', deep: '#3b2937', stone: '#d6a47c', soil: '#64443a', turf: '#8f8a46', tuft: ['#5c622f', '#8f8a46', '#c9ab58'] },
  },
  poly: (...q) => WPen.poly(...q), soft: (...q) => WPen.soft(...q),

  // an island in the air. Origin: the middle of the ground one stands on; w wide, its longest point h below. o: { P: ROCK or its
  // name, seed, tips: [[where -1..1, how deep 0..1, how wide], ...], grass: how long, flowers: colours, vines: 0.., bare: no turf }
  isle(c, w, h, o = {}) {
    const P = typeof o.P === 'object' ? o.P : this.ROCK[o.P || 'meadow'], sd = o.seed || 1, R = Brush.rng(sd * 7 + 3), hw = w / 2, B = clamp(h * 0.26, 12, 74), W2 = B * 0.62, ink = QB.ink(P.col), lw = clamp(Math.sqrt(w) * 0.1, 0.7, 1.9);
    // it hangs in a few great teeth, each broken off in columns
    const T0 = o.tips || [[R(-0.16, 0.2), 1, R(0.8, 1.05)], [-R(0.46, 0.62), R(0.5, 0.66), R(0.36, 0.5)], [R(0.5, 0.64), R(0.44, 0.64), R(0.34, 0.5)]], env = u => { let d = 0; for (const [a, k, ww] of T0) { const v = Math.abs(u - a) / ww; if (v < 1) d = Math.max(d, k * Math.pow(1 - Math.pow(v, 1.25), 0.9)); } return Math.max(d, 0.2 * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(u), 5)), 0.6)); };
    const q = [-hw - 2, 0, -hw - 3, h * 0.05]; let x = -hw; const cols = []; while (x < hw - 2) { const ww = Math.min(hw - x, Math.max(4, W2 * R(0.4, 1.05))), u = (x + ww / 2) / hw, d = Math.max(h * 0.1, h * env(clamp(u, -1, 1)) * R(0.84, 1.04)); cols.push([x, ww, d]); x += ww; }
    cols.forEach(([a, ww, d], i) => { const p = i ? cols[i - 1][2] : 0, n = i < cols.length - 1 ? cols[i + 1][2] : 0, tip = d > p && d > n; if (tip) q.push(a + ww * R(0.05, 0.2), p + (d - p) * R(0.45, 0.8), a + ww * R(0.4, 0.66), d + ww * R(0.1, 0.35), a + ww * 0.94, n + (d - n) * R(0.5, 0.85)); else if (d > p) q.push(a + ww * 0.1, p + (d - p) * R(0.4, 0.7), a + ww * 0.55, d - R(0, 0.06) * h, a + ww, d); else q.push(a, d + (p - d) * R(0.1, 0.4), a + ww * 0.45, d + R(0, 0.05) * h, a + ww, d - R(0, 0.05) * h); });
    q.push(hw + 3, h * 0.05, hw + 2, 0); const S = Quill.path(g => { g.moveTo(q[0], q[1]); for (let i = 2; i < q.length; i += 2) g.lineTo(q[i], q[i + 1]); g.closePath(); });
    const d = Quill.cut(c, S), box = [-hw - 6, -4, w + 12, h * 1.2]; for (const z of QRock.cliff(d, P, -hw - 8, -6, hw + 8, h * 1.15, { B, W: W2, seed: sd, tuft: o.bare ? null : P.tuft, tufts: 0.3, lichen: w > 150 })) void z;
    // darker the farther under it; the light comes over its right shoulder; the great teeth stand in front of each other
    const g = d.createLinearGradient(0, 0, 0, h * 1.05); g.addColorStop(0, rgbaOf(P.deep, 0.05)); g.addColorStop(0.4, rgbaOf(P.deep, 0.24)); g.addColorStop(1, rgbaOf(P.deep, 0.74)); d.fillStyle = g; d.fillRect(...box); const g2 = d.createLinearGradient(-hw, h * 0.2, hw, -h * 0.1); g2.addColorStop(0, rgbaOf(P.deep, 0.5)); g2.addColorStop(0.42, rgbaOf(P.deep, 0.08)); g2.addColorStop(0.7, 'rgba(255,232,190,0.05)'); g2.addColorStop(1, 'rgba(255,232,190,0.4)'); d.fillStyle = g2; d.fillRect(...box);
    const F = []; for (const [a, k, ww] of T0.slice().sort((m, n) => n[1] - m[1]).slice(1)) { const s = a < T0[0][0] ? 1 : -1, X = (a + s * ww * 0.7) * hw; const L = [X, h * 0.16]; for (let i = 1; i < 6; i++) L.push(X - s * i * ww * hw * 0.08 + R(-3, 3), h * (0.16 + i * k * 0.14)); F.push(L); d.fillStyle = rgbaOf(P.deep, 0.4); d.beginPath(); for (let i = 0; i < L.length; i += 2) d.lineTo(L[i], L[i + 1]); for (let i = L.length - 2; i >= 0; i -= 2) d.lineTo(L[i] + s * hw * 0.16 * (1 - i / L.length), L[i + 1]); d.fill(); }
    Quill.hatch(d, box, { ang: -1.05, gap: clamp(h * 0.022, 2.2, 4.4), len: clamp(h * 0.08, 5, 18), w: lw * 0.6, col: ink, a: 0.5, dens: (X, Y) => clamp((Y / h) * 0.75 - X / hw * 0.45 - 0.1, 0, 0.85), seed: sd + 3 }); if (w > 130) Quill.lines(d, F, lw, rgbaOf(hexOf(ink), 0.7), { wob: 0.5, seed: sd });
    // soil under the turf: dark, with stones in it and roots that come out below
    const so = clamp(h * 0.12, 5, 22), sy = X => so * (0.8 + 0.3 * Quill.n1(sd + 5, X * 0.045) + 0.12 * Quill.n1(sd + 9, X * 0.2)); if (!o.bare) {
      d.fillStyle = P.soil; d.beginPath(); d.moveTo(-hw - 8, -6); for (let X = -hw - 8; X <= hw + 8; X += 5) d.lineTo(X, sy(X)); d.lineTo(hw + 8, -6); d.fill(); Quill.dabs(d, [-hw, 0, w, so], [qMix(P.soil, P.deep, 0.5), qMix(P.soil, P.stone, 0.35), P.soil], Math.round(w / 8), { size: [so * 0.6, so * 2], ang: 0, turn: 0.2, a: 0.5, seed: sd }); d.fillStyle = rgbaOf(P.deep, 0.5); d.fillRect(-hw - 8, -4, w + 16, so * 0.42);
      for (let i = 0; i < w / 13; i++) { const X = R(-hw, hw), Y = so * R(0.4, 0.86), r = R(0.8, 2.6) * clamp(so / 14, 0.5, 1.1); d.fillStyle = hexOf(qMix(P.stone, P.col2, R(0, 0.7))); d.beginPath(); d.ellipse(X, Y, r * 1.3, r, R(-0.4, 0.4), 0, 6.3); d.fill(); } const E = []; for (let X = -hw - 4; X <= hw + 4; X += 6) E.push(X, sy(X) + 0.5); Quill.line(d, E, lw * 0.8, rgbaOf(hexOf(ink), 0.7), { a: 0, b: 0, wob: 0.4, seed: sd });
    }
    c = Quill.glue(d); Quill.ink(c, S, lw * 1.25, ink, { seed: sd, wob: 0.25, over: 0.4 });
    if (!o.bare) {
      const RT = [], n = Math.round(w / 26 * (o.roots === undefined ? 1 : o.roots)); for (let i = 0; i < n; i++) { const X = R(-0.94, 0.94) * hw, y0 = so * R(0.7, 1.05), l = R(0.5, 1.6) * clamp(h * 0.12, 7, 30), b = R(-0.5, 0.5) * l, L = [X, y0, X + b * 0.4 + R(-2, 2), y0 + l * 0.4, X + b, y0 + l]; RT.push(L); if (i % 2) RT.push([L[2], L[3], X - b * 0.6, y0 + l * 0.8]); } Quill.lines(c, RT, lw * 1.5, rgbaOf(hexOf(qMix(P.soil, P.deep, 0.55)), 0.95), { smooth: true, a: 0, b: 0.9, wob: 0.6, seed: sd + 2 }); Quill.lines(c, RT.map(L => L.map((v, i) => v + (i & 1 ? 0 : lw * 0.5))), lw * 0.5, rgbaOf(hexOf(qMix(P.soil, P.stone, 0.5)), 0.7), { smooth: true, a: 0, b: 0.9, wob: 0.6, seed: sd + 2 });
      if (o.vines) for (let i = 0; i < o.vines; i++) this.vine(c, (i + R(0.2, 0.8)) / o.vines * w - hw, 2, h * R(0.2, 0.5), P, sd + i);
      this.turf(c, -hw - 3, hw + 3, () => 0, P, sd, { grass: o.grass, flowers: o.flowers, hang: clamp(h * 0.05, 3, 9) });
    }
  },
  // turf along the line f: a lip that hangs over the edge in tufts, grass on top. o: { grass, hang, flowers, every }
  turf(c, x0, x1, f, P, seed = 1, o = {}) {
    const R = Brush.rng(seed * 5 + 1), hg = o.hang || 6, gl = o.grass === undefined ? 9 : o.grass; if (P.snow) {
      const S = Quill.path(g => { g.moveTo(x0, f(x0) + 1); for (let X = x0 + 4; X <= x1; X += 8) g._add(X, f(X) - 3 - 2.4 * (Quill.n1(seed, X * 0.03) + 0.6), 0); g.lineTo(x1, f(x1) + 1); for (let X = x1; X > x0; ) { const s = R(6, 16); g.quadraticCurveTo(X - s / 2, f(X - s / 2) + hg * R(1, 2.4), Math.max(x0, X - s), f(X) + R(1, 3)); X -= s; } g.closePath(); });
      Quill.fill(c, S, '#eef0ec'); const d = Quill.cut(c, S); Quill.dabs(d, [x0, f(x0) - 6, x1 - x0, 20], ['#fffdf6', '#c3d0d8', '#dfe6e6'], Math.round((x1 - x0) / 9), { size: [10, 34], ang: 0, turn: 0.1, a: 0.5, seed }); d.fillStyle = 'rgba(120,146,170,0.4)'; d.fillRect(x0, f(x0) + 3, x1 - x0, 20); Quill.glue(d); Quill.ink(c, S, 1.1, '#46566a', { seed, wob: 0.3 }); return;
    }
    const [dk, md, lt] = P.tuft; for (const [col, k, dy] of [[dk, 1.5, 2], [md, 1, 0], [lt, 0.55, -1]]) { c.fillStyle = col; c.beginPath(); c.moveTo(x0, f(x0) - 2 + dy); for (let X = x0; X <= x1; X += 6) c.lineTo(X, f(X) - 2 + dy * 0.5); c.lineTo(x1, f(x1) - 1); for (let X = x1; X >= x0; X -= 6) c.lineTo(X, f(X) + hg * 0.42 * k); c.fill(); c.beginPath(); for (let X = x0; X < x1; X += R(2, 3.6)) QB.leafTo(c, X, f(X) + R(-1, 1), hg * R(0.7, 1.9) * k, 1.57 + R(-0.45, 0.45), 0.24); c.fill(); }
    const E = []; for (let X = x0 + 2; X < x1; X += R(7, 18)) E.push([X, f(X) + hg * R(0.4, 0.8), X + R(-2, 2), f(X) + hg * R(1.1, 1.9)]); Quill.lines(c, E, 0.8, rgbaOf(hexOf(qMix(dk, '#1c2018', 0.5)), 0.8), { b: 0.7, seed });
    if (gl) QB.grass(c, x0 + 1, x1 - 1, X => f(X) + 1, gl, [dk, md, lt], seed + 2); if (o.flowers) QB.flowers(c, x0 + 6, x1 - 6, X => f(X), o.flowers, seed + 5, o.every || 44);
  },
  // ivy that hangs down from (x, y), l long
  vine(c, x, y, l, P, seed = 1) {
    const R = Brush.rng(seed + 41), L = [x, y]; let X = x; for (let i = 1; i <= 6; i++) L.push(X += R(-0.09, 0.09) * l, y + l * i / 6); const Q = Quill.curve(L), T3 = Array.isArray(P.tuft) ? P.tuft : ['#4a6640', '#6f8a56', '#a8b27a']; Quill.line(c, L, 1.5, hexOf(qMix(P.soil, P.deep, 0.4)), { smooth: true, a: 0, b: 0.7, seed }); for (const [col, dx, dy] of [[T3[0], 1.2, 1.2], [T3[1], 0, 0], [T3[2], 0.8, -1]]) { c.fillStyle = col; c.beginPath(); const S = Brush.rng(seed); for (let i = 0; i < Q.length - 2; i += 2) { if (col === T3[2] && i % 6) continue; const s = S() < 0.5 ? 1 : -1; QB.leafTo(c, Q[i] + dx, Q[i + 1] + dy, S(3.4, 7) * (1 - i / Q.length * 0.5), 1.57 - s * S(0.3, 1.1), 0.62); } c.fill(); }
  },
  // a row of a sea of clouds for a strip w wide that repeats: heads about s wide, their feet round y, solid below. pal { lite, mid, dark }
  seaTop(c, w, h, y, s, pal, seed, p, o = {}) {
    const R = Brush.rng(seed), n = Math.ceil(w / (s * (o.gap || 0.5))), low = hexOf(qMix(pal.mid, pal.dark, 0.42)); const g = c.createLinearGradient(0, y - s * 0.06, 0, y + s * 0.16); g.addColorStop(0, rgbaOf(low, 0)); g.addColorStop(1, low); c.fillStyle = g; c.fillRect(0, y - s * 0.06, w, h); Quill.dabs(c, [0, y + s * 0.02, w, h - y], [pal.mid, pal.dark, low], Math.round(w * (h - y) / 2600), { size: [s * 0.3, s * 0.9], ang: 0, turn: 0.06, a: 0.4, seed });
    const L = []; for (let i = 0; i < n; i++) L.push([(i + R(0.1, 0.9)) / n * w, y + s * R(-0.05, 0.13), s * R(0.7, 1.3), i]); L.sort((a, b) => a[1] - b[1]); for (const [x, yy, ww, i] of L) p(x, ww * 0.75, X => QB.cloud(c, X, yy + ww * 0.05, ww, pal, seed + i * 3, { foot: false, tall: o.tall }));
    // their feet are lost in the haze between the rows
    const g2 = c.createLinearGradient(0, y + s * 0.02, 0, y + s * 0.3); g2.addColorStop(0, rgbaOf(low, 0)); g2.addColorStop(1, rgbaOf(low, 0.85)); c.fillStyle = g2; c.fillRect(0, y + s * 0.02, w, h);
  },
};

Object.assign(SkyInk, {
  // water that leaves an edge at (0, 0) and is mist before it lands: a still one, for the far land. w wide, h long
  thread(c, w, h, seed = 1, col = '#eef0e6') {
    const R = Brush.rng(seed + 60), g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, rgbaOf(col, 0.95)); g.addColorStop(0.6, rgbaOf(col, 0.62)); g.addColorStop(1, rgbaOf(col, 0)); const P = Quill.path(q => { q.moveTo(-w * 0.5, -1); q.quadraticCurveTo(-w * 0.56, h * 0.4, -w * 0.95, h); q.lineTo(w * 0.95, h); q.quadraticCurveTo(w * 0.56, h * 0.4, w * 0.5, -1); q.closePath(); }); Quill.fill(c, P, g);
    const L = [], D = []; for (let i = 0; i < 5 + w * 0.6; i++) { const x = R(-0.45, 0.45) * w, y = h * R(0, 0.5), l = h * R(0.12, 0.4); (i % 3 ? L : D).push([x * (1 + y / h * 0.6), y, x * (1 + (y + l) / h * 0.7), y + l]); } Quill.lines(c, D, clamp(w * 0.1, 0.6, 1.6), 'rgba(92,128,140,0.5)', { a: 0.4, b: 0.7, seed }); Quill.lines(c, L, clamp(w * 0.12, 0.7, 2), 'rgba(255,253,244,0.85)', { a: 0.4, b: 0.7, seed: seed + 3 });
  },
  // a fluted column, broken off at the top if o.broken. Origin: the middle of its foot; h high, w thick
  column(c, h, w, col = '#d8cdb4', seed = 1, broken) {
    const R = Brush.rng(seed), ink = QB.ink(col), S = broken ? this.poly(-w * 0.44, -w * 0.4, -w * 0.4, -h + R(0, w * 0.6), -w * 0.12, -h - R(0, w * 0.5), w * 0.1, -h + R(0, w * 0.5), w * 0.4, -h + R(-w * 0.3, w * 0.3), w * 0.44, -w * 0.4) : this.poly(-w * 0.46, -w * 0.4, -w * 0.38, -h + w * 0.7, w * 0.38, -h + w * 0.7, w * 0.46, -w * 0.4);
    Quill.form(c, S, col, { ang: 1.57, w: clamp(w * 0.09, 0.7, 1.5), seed }); if (w > 6) Quill.lines(c, [-0.24, -0.08, 0.1, 0.25].map(u => [u * w, -w * 0.5, u * w * 0.88, -h + w * 0.9]), clamp(w * 0.05, 0.5, 1.1), rgbaOf(hexOf(ink), 0.5), { wob: 0.2, seed }); for (const [y, k, t] of broken ? [[0, 1.2, 0.4]] : [[0, 1.2, 0.4], [-h + w * 0.72, 1.14, 0.3], [-h + w * 0.42, 1.36, 0.42]]) { const B = WPen.box(-w * k / 2, y - w * t, w * k, w * t); Quill.form(c, B, hexOf(qMix(col, '#fff4da', 0.16)), { w: clamp(w * 0.08, 0.6, 1.3), ang: 0, seed: seed + 2 }); }
  },
  // a small round temple with a dome. Origin: the middle of its foot; s = its height
  temple(c, s, o = {}) {
    const col = o.col || '#dccfb2', dome = o.dome || '#6f8f86', gold = '#c9993f', w = s * 0.78, ink = QB.ink(col), lw = clamp(s * 0.012, 0.7, 1.8), y1 = -s * 0.12, y2 = -s * 0.56; for (let i = 0; i < 3; i++) { const B = WPen.box(-w * (0.62 - i * 0.05), -s * 0.04 * (i + 1), w * (1.24 - i * 0.1), s * 0.042); Quill.form(c, B, hexOf(qMix(col, '#8d8478', 0.12 * i)), { ang: 0, w: lw * 0.8, seed: i + 3 }); }
    const I = WPen.box(-w * 0.4, y2, w * 0.8, y1 - y2); Quill.fill(c, I, hexOf(qMix(col, '#3c3440', 0.62))); Quill.shade(c, I, '#241c24', { a: 0.5 }); if (o.lit) { const g = c.createRadialGradient(0, y1 - s * 0.14, 1, 0, y1 - s * 0.14, s * 0.3); g.addColorStop(0, 'rgba(255,206,120,0.9)'); g.addColorStop(1, 'rgba(255,170,80,0)'); c.fillStyle = g; c.fillRect(-w * 0.4, y2, w * 0.8, y1 - y2); } const n = o.n || 5; for (let i = 0; i < n; i++) { c.save(); c.translate((i / (n - 1) - 0.5) * w * 0.94, y1 + s * 0.005); this.column(c, y1 - y2, s * 0.075, col, i + 2); c.restore(); }
    const E = WPen.box(-w * 0.56, y2 - s * 0.075, w * 1.12, s * 0.08); Quill.form(c, E, col, { ang: 0, w: lw, seed: 5 }); const Z = []; for (let x = -w * 0.52; x < w * 0.52; x += s * 0.05) Z.push([x, y2 - s * 0.018, x + s * 0.026, y2 - s * 0.018, x + s * 0.026, y2 - s * 0.052]); Quill.lines(c, Z, lw * 0.6, rgbaOf(hexOf(ink), 0.55), {});
    const D = Quill.path(g => { g.moveTo(-w * 0.46, y2 - s * 0.075); g.bezierCurveTo(-w * 0.46, y2 - s * 0.3, -w * 0.2, y2 - s * 0.38, 0, y2 - s * 0.4); g.bezierCurveTo(w * 0.2, y2 - s * 0.38, w * 0.46, y2 - s * 0.3, w * 0.46, y2 - s * 0.075); g.closePath(); }); Quill.form(c, D, dome, { ang: 1.2, w: lw * 1.1, seed: 7, shade: 0.55 }); Quill.lines(c, [-0.32, -0.17, 0, 0.17, 0.32].map(u => [u * w * 1.36, y2 - s * 0.08, u * w * 1.1, y2 - s * 0.24, u * w * 0.2, y2 - s * 0.39]), lw * 0.7, 'rgba(34,40,44,0.5)', { smooth: true }); Quill.line(c, [w * 0.3, y2 - s * 0.13, w * 0.24, y2 - s * 0.27, w * 0.1, y2 - s * 0.35], lw * 2.4, 'rgba(255,248,220,0.5)', { smooth: true, a: 0.4, b: 0.5 });
    QB.ball(c, 0, y2 - s * 0.42, s * 0.026, gold, 3); Quill.line(c, [0, y2 - s * 0.43, 0, y2 - s * 0.52], lw * 1.5, gold, { b: 0.7 });
  },
  // a round tower with a pointed roof. Origin: foot; h high, w thick. o: { col, roof, lit: 0..1, flag }
  spire(c, h, w, o = {}) {
    const col = o.col || '#d6c8aa', roof = o.roof || '#8a5a4c', ink = QB.ink(col), lw = clamp(w * 0.035, 0.6, 1.6), yt = -h * 0.72, S = Quill.path(g => { g.moveTo(-w * 0.54, 2); g.lineTo(-w * 0.46, yt); g.lineTo(w * 0.46, yt); g.lineTo(w * 0.54, 2); g.closePath(); }); Quill.form(c, S, col, { ang: 1.57, w: lw, seed: o.seed || 2, shade: 0.55, mark: () => { const L = [], R = Brush.rng(o.seed || 4); for (let i = 0; i < h * w / 90; i++) { const x = R(-0.5, 0.5) * w, y = -R(0, 0.72) * h; L.push([x, y, x + w * 0.12, y]); } Quill.lines(c, L, lw * 0.7, rgbaOf(hexOf(ink), 0.35), {}); } });
    const K = WPen.box(-w * 0.56, yt - w * 0.12, w * 1.12, w * 0.16); Quill.form(c, K, hexOf(qMix(col, '#fff2d0', 0.2)), { ang: 0, w: lw * 0.9 }); const Rf = Quill.path(g => { g.moveTo(-w * 0.66, yt - w * 0.1); g.quadraticCurveTo(-w * 0.24, yt - h * 0.12, 0, -h); g.quadraticCurveTo(w * 0.24, yt - h * 0.12, w * 0.66, yt - w * 0.1); g.closePath(); }); if (w > 12) QB.tiles(c, Rf, -h, yt - w * 0.1, -w * 0.7, w * 0.7, Math.max(4, w * 0.16), roof, 3); else Quill.fill(c, Rf, roof); Quill.shade(c, Rf, '#2a1c20', { a: 0.55 }); Quill.ink(c, Rf, lw * 1.1, '#2a1c20', { seed: 4 });
    const N = Math.max(1, Math.round(h / (w * 1.6))); for (let i = 0; i < N; i++) { const x = (i & 1 ? 0.12 : -0.14) * w, y = yt * (0.28 + 0.62 * i / N) - w * 0.2, W0 = w * 0.16, H0 = w * 0.34, P = Quill.path(g => { g.moveTo(x - W0 / 2, y); g.lineTo(x - W0 / 2, y - H0 * 0.6); g.quadraticCurveTo(x, y - H0 * 1.1, x + W0 / 2, y - H0 * 0.6); g.lineTo(x + W0 / 2, y); g.closePath(); }); Quill.fill(c, P, o.lit ? '#f4c56c' : '#3b3036'); Quill.ink(c, P, lw * 0.7, '#2a1c20', {}); }
    if (o.flag) { Quill.line(c, [0, -h + 1, 0, -h - w * 0.8], lw * 1.2, '#3a2c28', { a: 0, b: 0 }); const F = Quill.path(g => { g.moveTo(0, -h - w * 0.8); g.quadraticCurveTo(w * 0.4, -h - w * 0.95, w * 0.95, -h - w * 0.6); g.quadraticCurveTo(w * 0.4, -h - w * 0.55, 0, -h - w * 0.38); g.closePath(); }); Quill.form(c, F, o.flag, { w: lw * 0.8 }); }
  },
  // an island of the high country with what stands on it: 'mill', 'hamlet', 'ruin', 'grove', 'falls', 'light', 'chapel'. Origin as isle()
  outpost(c, kind, w, h, seed, o = {}) {
    const P = typeof o.P === 'object' ? o.P : this.ROCK[o.P || 'meadow'], R = Brush.rng(seed * 3 + 5), u = w / 200, leaf = o.leaf || (P.snow ? '#7d9488' : hexOf(qMix(P.turf, '#4c5f34', 0.45))), tree = (x, s, k = 'oak') => QB.tree(c, x * w, 3, s * u, { leaf, trunk: '#6b523e', snow: P.snow ? '#f2f1ea' : undefined }, seed + Math.round(x * 90), k), house = (x, s, col = '#a05f48') => QB.house(c, x * w, 2, s * u, { wall: '#e2d2ae', roof: P.snow ? '#e8ebea' : col }, seed + Math.round(x * 50));
    const fall = (x, l, ww) => { c.save(); c.translate(x * w, 1); this.thread(c, ww * u, l * u, seed + 2); c.restore(); }, back = [], front = [];
    if (kind === 'falls') back.push(() => fall(0.5, 250, 13)); for (const f of back) f(); this.isle(c, w, h, Object.assign({ seed, vines: Math.round(w / 90), grass: clamp(6 * u, 2.5, 9) }, o, { P }));
    if (kind === 'mill') { tree(-0.36, 74, 'poplar'); house(-0.2, 46); QB.windmill(c, w * 0.12, 3, 124 * u, { roof: '#8f5444' }, 0.4 + seed); tree(0.36, 56); QB.fence(c, w * 0.24, w * 0.46, () => 2, 12 * u, '#8f6f50', 3); }
    else if (kind === 'hamlet') { tree(-0.4, 60); house(-0.24, 52, '#8f5444'); house(0.04, 62); c.save(); c.translate(w * 0.24, 2); this.spire(c, 104 * u, 19 * u, { roof: '#7c5a50', seed }); c.restore(); tree(0.4, 66, 'poplar'); QB.bush(c, -w * 0.09, 3, 20 * u, { leaf }, seed); }
    else if (kind === 'ruin') { tree(-0.34, 84); [[-0.12, 60, 0], [0.02, 60, 0], [0.16, 38, 1], [0.34, 18, 1]].forEach(([x, hh, b], i) => { c.save(); c.translate(x * w, 2); this.column(c, hh * u, 10 * u, '#cfc4aa', i + seed, b); c.restore(); }); const B = WPen.box(-0.17 * w, -66 * u, 0.24 * w, 8 * u); Quill.form(c, B, '#cfc4aa', { ang: 0 }); QB.rock(c, w * 0.26, 3, 16 * u, { mid: '#b9ae96' }, seed); QB.bush(c, w * 0.42, 3, 24 * u, { leaf }, seed + 2); }
    else if (kind === 'light') { house(-0.18, 44); c.save(); c.translate(w * 0.1, 2); this.spire(c, 150 * u, 30 * u, { col: '#e6dac0', roof: '#8f4a3c', seed, lit: 1 }); c.restore(); tree(0.36, 44); }
    else if (kind === 'chapel') { c.save(); c.translate(0, 2); this.temple(c, 104 * u, {}); c.restore(); tree(-0.38, 76, 'poplar'); tree(0.38, 70, 'poplar'); }
    else { tree(-0.3, 92); tree(0.02, 66, 'birch'); tree(0.28, 104); QB.bush(c, w * 0.42, 3, 26 * u, { leaf }, seed + 2); QB.rock(c, -w * 0.12, 3, 18 * u, { mid: P.col }, seed); }
    if (kind === 'falls') { c.fillStyle = 'rgba(230,240,238,0.9)'; c.beginPath(); c.ellipse(w * 0.4, 0, w * 0.12, 3.4 * u, 0, 0, 6.3); c.fill(); } for (const f of front) f(); void R;
  },
});
// (each with the plain context and colours as they are)
Quill.pens(SkyInk, ['isle', 'turf', 'vine', 'seaTop', 'thread', 'column', 'temple', 'spire', 'outpost']);

const SkyLand = Object.assign(Object.create(WestVista), {
  LOOK: {
    morning: { sky: [[0, '#4a7a8e'], [0.32, '#86aeb0'], [0.58, '#cfd8bf'], [0.8, '#f1dfb0'], [1, '#ecc594']], sun: [716, 196, 32, '#f6cf83'], cloud: { lite: '#fff8e6', mid: '#e2ddd0', dark: '#9fabb0' }, haze: '#dfdabf', fog: 0.3 },
    midday: { sky: [[0, '#376a80'], [0.34, '#6d9dA8'], [0.64, '#b3cbc1'], [0.86, '#e3dec2'], [1, '#e8d2a6']], sun: [680, 92, 28, '#f7dc96'], cloud: { lite: '#fffaec', mid: '#dfe0d8', dark: '#94a5ae' }, haze: '#d3dacb', fog: 0.3 },
    storm: { sky: [[0, '#2b3742'], [0.26, '#43515b'], [0.46, '#767b72'], [0.6, '#b3a072'], [1, '#a8875c']], sun: null, cloud: { lite: '#aeb0ab', mid: '#6d7680', dark: '#363f4b' }, high: { lite: '#7f878a', mid: '#525d68', dark: '#28313c' }, wash: '#a0a7aa', haze: '#6d7776', fog: 0.44, lit: 0.7 },
    deep: { sky: [[0, '#1b232d'], [0.4, '#28323d'], [0.74, '#3a4650'], [1, '#4a5355']], sun: null, cloud: { lite: '#7d8792', mid: '#475260', dark: '#212936' }, high: { lite: '#525e6a', mid: '#36414d', dark: '#1b232d' }, wash: '#6b7686', haze: '#36424d', fog: 0.5, lit: 0.8 },
    moonlit: { sky: [[0, '#0f182e'], [0.36, '#1c2d50'], [0.62, '#39507a'], [0.82, '#6a7896'], [1, '#928d9e']], moon: [236, 118, 34, '#e9e2cc'], cloud: { lite: '#8a94b2', mid: '#505c86', dark: '#28335c' }, stars: 190, wash: '#8f9ccb', haze: '#46588c', fog: 0.4, tint: 0.06, lit: 1 },
    firstlight: { sky: [[0, '#41597a'], [0.3, '#8d8f9e'], [0.54, '#dcac92'], [0.76, '#f0c287'], [1, '#e79c66']], sun: [600, 330, 44, '#f8d28c'], cloud: { lite: '#fde6c4', mid: '#dfae9c', dark: '#8d7288' }, wash: '#f2d3bc', haze: '#e9b790', fog: 0.36, stars: 14, lit: 0.6 },
    amber: { sky: [[0, '#4e7384'], [0.3, '#9dad9e'], [0.55, '#e6cb92'], [0.78, '#e7ab6c'], [1, '#d58a58']], sun: [640, 262, 38, '#f6c86c'], cloud: { lite: '#fff0cc', mid: '#ebc9a0', dark: '#a27f7e' }, wash: '#f6dfc0', haze: '#e6bb88', fog: 0.34, lit: 0.3 },
    sunset: { sky: [[0, '#2f3558'], [0.28, '#644e6e'], [0.52, '#b0656a'], [0.76, '#e0925e'], [1, '#eebb70']], sun: [600, 340, 48, '#f2a656'], cloud: { lite: '#f6c094', mid: '#bd7c7c', dark: '#5f4768' }, stars: 34, wash: '#c4929a', haze: '#cf8468', fog: 0.34, lit: 0.9 },
    frosty: { sky: [[0, '#55788e'], [0.34, '#8dabb8'], [0.62, '#c2d0d0'], [0.84, '#e6e2d2'], [1, '#e4d3bc']], sun: [250, 120, 26, '#f7ecc4'], cloud: { lite: '#fbfaf2', mid: '#d3dadc', dark: '#8fa2b2' }, wash: '#dfe8ee', haze: '#cfdadd', fog: 0.42 },
  },
  sets: {}, kept: new Map(),
  // clouds in a strip are given in the light they already stand in: take the wash off that the strip gets afterwards.
  // (A sea of them is seen from above, so it shows more of its hollows than a cloud up in the sky.) dim: 0..1 darker, for the far ones
  pal(K, dim = 0) { const q = K.cloud, o = {}, w = qRgba(K.wash || '#ffffff'), P = { lite: q.lite, mid: qMix(q.mid, q.dark, 0.26), dark: qMix(q.dark, '#343a4c', 0.2) }; for (const k in P) { const v = qRgba(hexOf(dim ? qMix(P[k], P.dark, dim) : P[k])); o[k] = '#' + [0, 1, 2].map(i => clamp(Math.round(v[i] * 255 / w[i]), 0, 255).toString(16).padStart(2, '0')).join(''); } return o; },
  clouds(c, w, K) { WestVista.clouds.call(this, c, w, K.high ? { cloud: K.high } : K); },
  soon(list) { for (const [set, look] of list) if (!this.sets[set] || !this.LOOK[look]) throw new Error('SkyLand: no ' + set + ' / ' + look); return WestVista.soon.call(this, list); },
});
KEPT.push(SkyLand.kept); Pictures.stores.push(() => { let n = 0; for (const q of SkyLand.kept.values()) n += q.width * q.height; return n; });

SkyLand.light = {
  morning: { day: 1, dayCol: '#fff2dc', sun: [716, 196], sunCol: '#ffe0a8', rays: 0.24, mist: 0, haze: 0.015, hazeCol: '#efdcb8', shadowTint: '#2c3040', vignette: 0.24, caustics: 0 },
  midday: { day: 1, dayCol: '#fffaf0', sun: [680, 92], sunCol: '#fff0c4', rays: 0.16, mist: 0, haze: 0.01, hazeCol: '#e8e4cc', shadowTint: '#2c3444', vignette: 0.2, caustics: 0 },
  storm: { day: 0.92, dayCol: '#d3dadb', sun: [600, 60], sunCol: '#d8d6c0', rays: 0.04, mist: 0.03, mistCol: '#6f7a7c', haze: 0.02, hazeCol: '#6f7a7c', shadowTint: '#1a2230', vignette: 0.36, caustics: 0 },
  deep: { day: 0.82, dayCol: '#b4c0cc', sun: [480, 60], sunCol: '#a8b8c8', rays: 0.02, mist: 0.04, mistCol: '#4a5660', haze: 0.02, hazeCol: '#3a4650', shadowTint: '#10161f', vignette: 0.42, caustics: 0 },
  moonlit: { day: 0.88, dayCol: '#bcc8ec', sun: [236, 118], sunCol: '#cdd8ff', rays: 0.06, mist: 0.02, mistCol: '#46588c', haze: 0.01, hazeCol: '#28386a', shadowTint: '#0e142c', vignette: 0.4, caustics: 0 },
  firstlight: { day: 0.98, dayCol: '#ffe6cc', sun: [600, 330], sunCol: '#ffcf90', rays: 0.26, mist: 0, haze: 0.02, hazeCol: '#efb68c', shadowTint: '#33243a', vignette: 0.28, caustics: 0 },
  amber: { day: 1, dayCol: '#ffecd0', sun: [640, 262], sunCol: '#ffcf80', rays: 0.26, mist: 0, haze: 0.02, hazeCol: '#eab87c', shadowTint: '#362838', vignette: 0.28, caustics: 0 },
  sunset: { day: 0.9, dayCol: '#f4ccc0', sun: [600, 340], sunCol: '#ffa064', rays: 0.24, mist: 0, haze: 0.02, hazeCol: '#d8785e', shadowTint: '#281a36', vignette: 0.34, caustics: 0 },
  frosty: { day: 1, dayCol: '#f2f8fc', sun: [250, 120], sunCol: '#fff6d8', rays: 0.14, mist: 0.02, mistCol: '#d6e0e4', haze: 0.02, hazeCol: '#dce4e6', shadowTint: '#26334a', vignette: 0.24, caustics: 0 },
};

{
  const I = SkyInk, at = (c, x, y, fn) => { c.save(); c.translate(x, y); fn(); c.restore(); }, far = (n, k) => WestLand.far(Object.assign({}, I.ROCK[n], { tuft: null }), k, '#c3cdc6'), soft = (n, k) => { const P = Object.assign({}, I.ROCK[n]), h = '#c3cdc6'; for (const m of ['col', 'col2', 'deep', 'stone', 'soil', 'turf']) P[m] = hexOf(qMix(P[m], h, k)); if (Array.isArray(P.tuft)) P.tuft = P.tuft.map(q => hexOf(qMix(q, h, k))); return P; };
  void far;
  // peaks that look out of a sea of clouds, and the sea in front of them
  const peaks = (y, amp, seed, s = 210) => ({ par: 0.03, up: 0.05, w: 1.6, air: 0.42, res: 0.85, fog: 0.62, paint(c, w, h, R, p, K) { const C = SkyLand.pal(K, 0.12); QB.range(c, w, h, { base: y + 30, amp, n: 6, col: '#8b9ca6', lite: '#c3c8bc', dark: '#6c8292', haze: '#cdd4c8', snow: '#f7f1e2', seed }); I.seaTop(c, w, h, y + 18, s, C, seed + 3, p, { gap: 0.6 }); } });
  const isles = (par, list, seed, air, k) => ({ par, up: par * 0.9, w: 1.8, air, paint(c, w, h, R, p, K) { for (const [x, y, kind, ww, hh, rock, sd] of list) p(x * w, ww * 0.8, X => at(c, X, y, () => I.outpost(c, kind, ww, hh, sd, { P: soft(rock || 'meadow', k) }))); void seed; void K; } });
  const sea = (par, y, s, seed, o = {}) => ({ par, up: o.up === undefined ? par * 1.1 : o.up, w: o.w || 1.9, air: 0.04, fog: o.fog === undefined ? 0.4 : o.fog, paint(c, w, h, R, p, K) { I.seaTop(c, w, h, y, s, SkyLand.pal(K, o.dim || 0), seed, p, o); } });

  Object.assign(SkyLand.sets, {
    // farmland between the mountains, seen from a meadow on a hill
    valley: [
      { par: 0.03, up: 0.03, w: 1.6, air: 0.46, res: 0.85, paint(c, w, h, R, p) { QB.range(c, w, h, { base: 396, amp: 190, n: 7, col: '#96a9b0', lite: '#c9cfbf', dark: '#768d9b', haze: '#d5dccb', snow: '#fbf5e6', seed: 21 }); const f = Brush.ridge(16, w, 392, 22, 4); QB.hill(c, w, h, f, { top: '#a3b293', bot: '#b9c39d', rim: '#d5dcb4', seed: 3 }); for (let i = 0; i < 80; i++) { const x = R(0, w); p(x, 30, X => QB.tree(c, X, f(x) + 4, R(22, 40), { leaf: '#7d947c', trunk: '#7d7a6e' }, i, i % 5 ? 'pine' : 'oak')); } } },
      { par: 0.09, up: 0.1, w: 1.7, air: 0.24, paint(c, w, h, R, p) {
        const f = Brush.ridge(26, w, 428, 18, 3); QB.hill(c, w, h, f, { top: '#a3b27a', bot: '#a4ac74', rim: '#dadda9', seed: 4 }); DrawnKit.fields(c, w, f, [[8, 22], [24, 42], [44, 70]], ['#cdbd70', '#a5b368', '#bda862', '#8fa35e', '#c7b264'], 5, p, '#6d8450');
        p(w * 0.22, 80, X => { for (const [d, s, r] of [[-46, 30, '#97503c'], [-14, 36, '#a05a42'], [24, 30, '#8a6a52'], [54, 34, '#97503c']]) QB.house(c, X + d, f(w * 0.22 + d) + 7, s, { roof: r, wall: '#e0d0aa' }, d + 50); at(c, X + 4, f(w * 0.22) + 5, () => I.spire(c, 66, 13, { roof: '#7c5a50' })); });
        p(w * 0.66, 70, X => QB.windmill(c, X, f(w * 0.66) + 5, 82, {}, 0.5)); for (let i = 0; i < 60; i++) { const x = R(0, w); if (Math.abs(x - w * 0.22) < 90 || Math.abs(x - w * 0.66) < 40) continue; p(x, 30, X => QB.tree(c, X, f(x) + 5 + (i % 4) * 9, R(24, 44), { leaf: R.pick(['#728a52', '#7f945a']), trunk: '#75695a' }, i + 200, i % 4 ? 'oak' : 'poplar')); }
      } },
      { par: 0.2, up: 0.24, w: 1.9, air: 0.08, paint(c, w, h, R, p) {
        const f = Brush.ridge(37, w, 474, 24, 3); QB.hill(c, w, h, f, { top: '#93a254', bot: '#637a40', rim: '#d5d488', tex: 'grass', seed: 7 }); DrawnKit.fields(c, w, f, [[16, 40], [44, 84]], ['#c9b258', '#8b9f4e', '#b89f52', '#a3ad57'], 8, p, '#55703a'); p(w * 0.3, 80, X => { QB.house(c, X, f(w * 0.3) + 10, 74, { roof: '#a05a42' }, 3); QB.house(c, X + 62, f(w * 0.3 + 62) + 12, 52, { roof: '#8a6a52', wall: '#e0cda6' }, 5); });
        for (let i = 0; i < 24; i++) { const x = R(0, w); if (Math.abs(x - w * 0.31) < 110) continue; p(x, 70, X => (i % 4 ? QB.tree(c, X, f(x) + 8 + (i % 3) * 8, R(66, 118), { leaf: R.pick(['#66803f', '#76904a', '#5d783e']), trunk: '#6b523e' }, i + 60, R.pick(['oak', 'poplar', 'birch', 'oak'])) : QB.bush(c, X, f(x) + 9, R(30, 50), { leaf: '#66803f' }, i))); } QB.fence(c, w * 0.42, w * 0.58, x => f(x) + 16, 18, '#8f6f50', 2);
      } },
    ],
    // over the clouds: far peaks, the islands of the high country, the sea of clouds itself
    seas: [
      peaks(424, 170, 5),
      isles(0.07, [[0.1, 250, 'mill', 116, 84, 0, 3], [0.3, 336, 'grove', 90, 60, 0, 8], [0.46, 214, 'falls', 128, 92, 0, 5], [0.68, 300, 'hamlet', 120, 80, 0, 11], [0.86, 192, 'ruin', 96, 72, 0, 14]], 1, 0.3, 0.32),
      sea(0.13, 486, 250, 9),
    ],
    // the same with nothing in the way, for a level that has islands of its own
    open: [peaks(438, 130, 9, 230), sea(0.1, 498, 250, 14)],
    // the high frozen isles: the great peaks are near
    snows: [
      peaks(436, 270, 23, 220),
      isles(0.07, [[0.12, 268, 'grove', 116, 88, 'frost', 4], [0.36, 344, 'ruin', 92, 66, 'frost', 9], [0.6, 224, 'falls', 128, 98, 'frost', 6], [0.86, 312, 'light', 98, 74, 'frost', 12]], 1, 0.26, 0.2),
      sea(0.13, 490, 250, 27),
    ],
    // a storm piles up: towers of cloud behind each other
    tempest: [
      { par: 0.03, up: 0.05, w: 1.6, air: 0.2, res: 0.8, fog: 0.6, paint(c, w, h, R, p, K) { const C = SkyLand.pal(K, 0.35); for (const [x, y, s, t] of [[0.12, 380, 420, 1.9], [0.44, 400, 340, 2.2], [0.74, 372, 460, 1.7]]) p(x * w, s * 0.8, X => QB.cloud(c, X, y, s, C, Math.round(x * 50), { foot: false, tall: t })); I.seaTop(c, w, h, 410, 230, C, 4, p); } },
      { par: 0.08, up: 0.09, w: 1.8, air: 0.08, fog: 0.5, paint(c, w, h, R, p, K) { const C = SkyLand.pal(K, 0.12); for (const [x, y, s, t] of [[0.02, 470, 300, 1.7], [0.3, 480, 380, 2], [0.62, 462, 320, 1.6]]) p(x * w, s * 0.8, X => QB.cloud(c, X, y, s, C, Math.round(x * 50) + 5, { foot: false, tall: t })); I.seaTop(c, w, h, 484, 240, C, 24, p); } },
      sea(0.16, 536, 280, 33),
    ],
    // the city in the clouds
    palace: [
      peaks(436, 120, 17, 240),
      { par: 0.07, up: 0.08, w: 1.8, air: 0.26, paint(c, w, h, R, p) {
        for (const [x, y, s, sd] of [[0.2, 330, 1, 3], [0.7, 296, 1.25, 7]]) p(x * w, 280 * s, X => at(c, X, y, () => SkyInk.city(c, 300 * s, 150 * s, soft('dawn', 0.26), sd))); for (const [x, y, k, ww, hh, sd] of [[0.44, 236, 'chapel', 104, 78, 4], [0.95, 214, 'falls', 96, 70, 9]]) p(x * w, ww, X => at(c, X, y, () => I.outpost(c, k, ww, hh, sd, { P: soft('dawn', 0.24) })));
      }, lit(c, w, h, R, p, k) { c.save(); c.globalAlpha = k; for (const [x, y, s, sd] of [[0.2, 330, 1, 3], [0.7, 296, 1.25, 7]]) p(x * w, 280 * s, X => at(c, X, y, () => SkyInk.cityLights(c, 300 * s, sd))); c.restore(); } },
      sea(0.13, 480, 250, 19),
    ],
  });
}
// a city on its island: towers, domes and terraces, w wide; the rock h below. Its windows at night
SkyInk.CITY = (w, sd) => { const R = Brush.rng(sd * 13 + 1), L = []; for (let i = 0; i < 11; i++) { const u = (i + R(0.2, 0.8)) / 11 * 2 - 1, k = 1 - Math.pow(Math.abs(u), 1.4); L.push([u * 0.44 * w, w * (0.16 + 0.5 * k * R(0.6, 1)), w * R(0.05, 0.085), i % 4, R(0, 1)]); } return L.sort((a, b) => b[1] - a[1]); };
SkyInk.city = (c, w, h, P, sd) => {
  const wall = ['#ddd0b4', '#d3c2a2', '#e6dac0'], roofs = ['#8a5f58', '#6f8783', '#96694e', '#7a6f80']; for (const [x, l] of [[-0.36, 0.7], [0.34, 0.9]]) { c.save(); c.translate(x * w, 2); SkyInk.thread(c, w * 0.04, h * 1.6 * l, sd + 3); c.restore(); } SkyInk.isle(c, w, h, { P, seed: sd, vines: 3, grass: 5 });
  for (const [x, hh, ww, k, z] of SkyInk.CITY(w, sd)) { c.save(); c.translate(x, 1); if (k === 1 && hh < w * 0.5) SkyInk.temple(c, hh * 0.62, { dome: roofs[1], col: wall[Math.floor(z * 2.9)] }); else SkyInk.spire(c, hh, ww, { col: wall[Math.floor(z * 2.9)], roof: roofs[Math.floor(z * 3.9)], seed: Math.round(z * 90) + 1, flag: z > 0.6 ? '#b8604c' : null }); c.restore(); }
  QB.stones(c, -w * 0.47, -w * 0.07, w * 0.94, w * 0.075, '#cbbd9e', sd, { row: w * 0.024, moss: 0.2 }); Quill.ink(c, WPen.box(-w * 0.47, -w * 0.07, w * 0.94, w * 0.075), 0.9, QB.ink('#cbbd9e'), {}); for (let i = 0; i < 9; i++) QB.tree(c, (i / 8 - 0.5) * w * 0.92, 2, w * 0.07 + (i * 7 % 5) * 2, { leaf: P.turf, trunk: '#6b523e' }, i + sd, i % 3 ? 'poplar' : 'oak');
};
SkyInk.cityLights = (c, w, sd) => { c.fillStyle = 'rgba(255,214,128,0.95)'; for (const [x, hh, ww, k] of SkyInk.CITY(w, sd)) { if (k === 1 && hh < w * 0.5) { c.fillRect(x - hh * 0.05, -hh * 0.22, hh * 0.1, hh * 0.14); continue; } const n = Math.max(1, Math.round(hh / (ww * 1.6))); for (let i = 0; i < n; i++) c.fillRect(x + (i & 1 ? 0.12 : -0.14) * ww - ww * 0.07, 1 - hh * 0.72 * (0.28 + 0.62 * i / n) - ww * 0.48, ww * 0.14, ww * 0.26); } };
Quill.pens(SkyInk, ['city', 'cityLights']);

// a painter of the game's own kit (QB.tree, QB.house ...) with its colours taken as they are: SkyInk.qb(c, 'tree', x, y, ...)
SkyInk.qb = (c, name, ...q) => QB[name](c, ...q); Quill.pens(SkyInk, ['qb']);

// ---------- for a level that goes up through the sky, and for clouds that go by
Object.assign(SkyLand, {
  // From one stage of a climb to the next, e = 0..1. a, b: [set, look]; ua, ub: how far the land of each has sunk (px, times the
  // strip's own up). Skies, clouds and lands melt into each other, the sun travels. (In draw() a new land rises from below, which
  // is what a road does; somebody who climbs sees the old one sink and the new one come out of the clouds.)
  climb(a, ua, b, ub, e, camX) {
    if (e <= 0) b = null; else if (e >= 1) { a = b; ua = ub; b = null; } const A = this.LOOK[a[1]], B = b && this.LOOK[b[1]], t = reduceMotion ? 0 : G.clock, z0 = Cam.on ? Cam.z - 1 : 0, ga = ctx.globalAlpha, al = k => { ctx.globalAlpha = ga * clamp(k, 0, 1); }, same = b && a[0] === b[0], ease = u => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); };
    const row = (cv, off, dy, z) => { const w = cv.w * z, y = H - H * z + dy; if (y > H) return; let x = W / 2 + (-((off % cv.w + cv.w) % cv.w) - W / 2) * z; while (x > -20) x -= w; for (; x < W + 20; x += w) if (x + w > -20) ctx.drawImage(cv, x, y, w + 0.5, cv.h * z); };
    ctx.save(); ctx.imageSmoothingEnabled = true; const sky = (q, k, K) => { const cv = this.pic(q[0], q[1], -1); al(k); if (cv) ctx.drawImage(cv, -14, -14, W + 28, H + 28); else { const g = ctx.createLinearGradient(0, 0, 0, H); for (const [u, col] of K.sky) g.addColorStop(u, col); ctx.fillStyle = g; ctx.fillRect(-20, -20, W + 40, H + 40); } }; sky(a, 1, A); if (b) sky(b, e, B);
    const orb = (q, k, x, y) => { const cv = k > 0.01 && this.pic(q[0], q[1], -3); if (cv) { al(k); ctx.drawImage(cv, x - cv.w / 2, y - cv.h / 2, cv.w, cv.h); } }, p = A.sun || A.moon, q = b && (B.sun || B.moon), kind = K => (K.sun ? 1 : K.moon ? 2 : 0);
    if (!b) { if (p) orb(a, 1, p[0], p[1]); } else if (p && q && kind(A) === kind(B)) { const x = p[0] + (q[0] - p[0]) * e, y = p[1] + (q[1] - p[1]) * e; orb(a, Math.min(1, 2 - 2 * e), x, y); orb(b, e, x, y); } else { if (p) orb(a, 1 - ease(e * 1.6), p[0], p[1] + 200 * e); if (q) orb(b, ease(e * 1.8 - 0.8), q[0], q[1] + 150 * (1 - e)); }
    const clouds = (u, k, K, up) => { const cv = K.cloud && this.pic(u[0], u[1], -2); if (cv) { al(k); row(cv, camX * 0.015 + t * 4, up * 0.02, 1); } }; clouds(a, b ? 1 - ease(e * 1.4 - 0.4) : 1, A, ua); if (b) clouds(b, ease(e * 1.4), B, ub);
    const strip = ([set, look], i, k, up) => { const L = this.sets[set][i], z = 1 + z0 * Math.min(1, L.par) * 0.7, dy = up * (L.up === undefined ? L.par : L.up); if (k < 0.004 || H - H * z + dy > H) return; const cv = this.pic(set, look, i); al(k); if (cv) row(cv, camX * L.par, dy, z); };
    if (!b) this.sets[a[0]].forEach((L, i) => strip(a, i, 1, ua)); else if (same) this.sets[a[0]].forEach((L, i) => { strip(a, i, 1, ua); strip(b, i, e, ub); }); else { this.sets[a[0]].forEach((L, i) => strip(a, i, 1 - ease(e * 1.5 - 0.5), ua)); this.sets[b[0]].forEach((L, i) => strip(b, i, ease(e * 1.5), ub)); }
    ctx.restore();
  },
  // loose clouds that go by at a depth of their own (par), strewn by chance over the whole sky: name = whose colours (pal), n: how
  // many of ten places have one, a: how solid. o: { cell: [w, h], size, tall, seed, foot, lit: (i, j) => 0..1 lightning inside }
  PUFFS: [1, 0.66, 1.3, 0.5, 0.84],
  puff(name, pal, k, size, o) { const w = size * this.PUFFS[k]; return artSprite('skPuff' + name + size + k, w * 1.3, w * 0.86, w * 0.65, w * 0.66, c => QB.cloud(Quill.raw(c), 0, 0, w, pal, k * 3 + (o.seed || 2), { foot: o.foot, tall: o.tall }), 1); },
  puffs(name, pal, camX, camY, par, n, a, o = {}) {
    if (a <= 0.01) return; const z = Cam.on ? 1 + (Cam.z - 1) * par : 1, [cw, ch] = o.cell || [340, 210], size = o.size || 240, X = camX * par + (reduceMotion ? 0 : G.clock * (o.drift || 0)), Y = camY * par, sd = o.seed || 2, m = size * 0.75; if (this.listing()) for (let k = 0; k < 5; k++) { this.puff(name, pal, k, size, o); if (o.lit) this.puff(name + 'L', o.litPal, k, size, o); }
    Quill.bare(() => { ctx.save(); const ga = ctx.globalAlpha * a; ctx.scale(z, z); for (let j = Math.floor((Y - m) / ch); j <= (Y + H / z + m) / ch; j++) for (let i = Math.floor((X - m) / cw); i <= (X + W / z + m) / cw; i++) {
      const h = hash(i * 7 + j * 131 + 5000, sd); if (h % 10 >= n) continue; const k = (h >>> 5) % 5, x = (i + 0.15 + ((h >>> 9) % 100) / 142) * cw - X, y = (j + 0.15 + ((h >>> 17) % 100) / 142) * ch - Y; ctx.globalAlpha = ga; blitSprite(this.puff(name, pal, k, size, o), x, y); const L = o.lit ? o.lit(i, j, h) : 0; if (L > 0.02) { ctx.globalAlpha = ga * L; blitSprite(this.puff(name + 'L', o.litPal, k, size, o), x, y); }
    } ctx.restore(); });
  },
  // a layer of cloud right across the way, 1000 px of it, thick in the middle: one flies through. Origin: its middle
  bank(name, pal) {
    return artSprite('skBank' + name, 1000, 470, 0, 235, g => { const c = Quill.raw(g), w = 1000, p = (x, m, fn) => { for (const d of [-w, 0, w]) if (x + d > -m && x + d < w + m) fn(x + d); }, R = Brush.rng(name.length + 5), D = hexOf(qMix(pal.mid, pal.dark, 0.45)); const b = c.createLinearGradient(0, -90, 0, 130); b.addColorStop(0, rgbaOf(D, 0)); b.addColorStop(0.3, D); b.addColorStop(0.7, D); b.addColorStop(1, rgbaOf(D, 0)); c.fillStyle = b; c.fillRect(0, -90, w, 220);
      for (let i = 0; i < 70; i++) { const x = R(0, w), y = R(-70, 150), l = R(120, 320); p(x, l, X => { c.save(); c.globalAlpha = R(0.25, 0.6); c.translate(X, y); c.drawImage(Quill.stamp(hexOf(i % 3 ? pal.dark : pal.mid), 1 + i % 4), -l / 2, -l * 0.07, l, l * 0.14); c.restore(); }); }
      for (const [x, y, s, k] of [[90, -40, 330, 3], [380, -62, 400, 8], [690, -34, 350, 12], [930, -58, 300, 5], [230, 34, 420, 14], [560, 48, 460, 7], [850, 30, 400, 9], [40, 104, 360, 6], [400, 118, 380, 15], [730, 112, 420, 4]]) p(x, s * 0.7, X => QB.cloud(c, X, y, s, pal, k, { foot: y > 90 ? undefined : false })); }, 1);
  },
  banks(list, V, t, al) { for (const [y, name, pal] of list) { if (this.listing()) this.bank(name, pal); if (y < V.y - 240 || y > V.y + V.h + 240) continue; const sp = this.bank(name, pal), o = (reduceMotion ? 0 : t * 12) % 1000; ctx.save(); ctx.globalAlpha *= al(y); for (let x = Math.floor((V.x + o) / 1000) * 1000 - o; x < V.x + V.w; x += 999.6) blitSprite(sp, x, y); ctx.restore(); } },
  // northern lights: two curtains that hang in folds and drift past each other. y: their lower hem on the screen
  curtain(k) {
    return artSprite('skAur' + k, 1500, 330, 0, 0, g => { const c = Quill.raw(g), R = Brush.rng(k * 9 + 3), hem = x => 236 + 32 * Math.sin(x * 6.2832 / 1500 * 2 + k * 2) + 17 * Math.sin(x * 6.2832 / 1500 * 5 + k) + 7 * Math.sin(x * 6.2832 / 1500 * 13), Q = [['#8fdcae', '#5fb8a6', '#5f7fb8'], ['#7fc8b8', '#5b9cb4', '#6f78b0']][k], px = 1 / (c.getTransform().a || 1), on = x => 0.45 + 0.55 * Math.max(0, Math.sin(x * 6.2832 / 1500 * 3 + k * 1.4 + 0.6)); c.globalCompositeOperation = 'lighter';
      for (let x = 0; x < 1500; x += px) { const n = 0.5 + 0.45 * Quill.n1(k + 5, x * 0.045), f = on(x), l = (70 + 150 * n) * (0.55 + 0.45 * f), y = hem(x), q = c.createLinearGradient(0, y - l, 0, y + 50); q.addColorStop(0, rgbaOf(Q[2], 0)); q.addColorStop(0.3, rgbaOf(Q[2], 0.1 * f)); q.addColorStop(0.58, rgbaOf(Q[1], 0.2 * f)); q.addColorStop(0.76, rgbaOf(Q[0], 0.4 * f)); q.addColorStop(0.86, rgbaOf(Q[0], 0.15 * f)); q.addColorStop(1, rgbaOf(Q[0], 0)); c.fillStyle = q; c.fillRect(x, y - l, px, l + 50); }
      for (let i = 0; i < 260; i++) { const x = R(0, 1500), y = hem(x), l = R(40, 150); c.save(); c.translate(x, y - l * 0.42); c.rotate(1.57 + R(-0.05, 0.05)); c.globalAlpha = R(0.05, 0.2) * Math.max(0.15, on(x) * 1.8 - 0.8); c.drawImage(Quill.stamp(Q[R() < 0.6 ? 0 : 1], R.int(1, 4)), -l / 2, -l * 0.05, l, l * 0.1); c.restore(); } }, 0.6);
  },
  aurora(t, y, a, camX = 0) { if (reduceMotion) t = 4; if (a <= 0.01) return; Quill.bare(() => { ctx.save(); const ga = ctx.globalAlpha * a; ctx.globalCompositeOperation = 'lighter'; for (const k of [0, 1]) { const sp = this.curtain(k), o = (((t * (k ? -5 : 7) + camX * (k ? 0.02 : 0.03) + k * 600) % 1500) + 1500) % 1500; ctx.globalAlpha = clamp(ga * (0.78 + 0.22 * Math.sin(t * 0.5 + k * 2)), 0, 1); for (let x = -o; x < W; x += 1500) blitSprite(sp, x, y - 240 + k * 46); } ctx.restore(); }); },
  // water that falls off an isle into the open sky: it thins out on the way and is gone (QWater.fall ends in a splash). x, y: the
  // edge, w wide, h: how far down one still sees it. Drawn on a loose sheet, so that its end can be brushed away
  fall(x, y, w, h, t) {
    if (Quill.scouting) { QWater.fall(x, y, y + h + 60, w, t, QWater.FALL, { splash: false }); return; }   // (only its pictures are wanted)
    const V = Cam.view(), m = ctx.getTransform(); if (x + w * 2 < V.x || x - w * 2 > V.x + V.w || y > V.y + V.h || y + h < V.y) return; const L = Math.floor(m.a * (x - w * 1.7) + m.e), T0 = Math.max(0, Math.floor(m.d * (y - 4) + m.f)), LW = Math.ceil(m.a * w * 3.4) + 1, LH = Math.min(canvas.height, Math.ceil(m.d * (y + h) + m.f)) - T0; if (LH < 2) return;
    const cv = this._loose || (this._loose = document.createElement('canvas')); if (cv.width < LW || cv.height < LH) { cv.width = Math.max(cv.width, Math.ceil(LW / 64) * 64); cv.height = Math.max(cv.height, Math.ceil(LH / 128) * 128); } const g = this._pen || (this._pen = Pictures.tend(cv.getContext('2d'))), k = ctx;
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height); g.imageSmoothingQuality = k.imageSmoothingQuality; g.setTransform(m.a, 0, 0, m.d, m.e - L, m.f - T0); ctx = g; try { QWater.fall(x, y, y + h + 60, w, t, QWater.FALL, { splash: false }); } finally { ctx = k; }
    g.globalCompositeOperation = 'destination-in'; const q = g.createLinearGradient(0, y, 0, y + h); q.addColorStop(0, '#000'); q.addColorStop(0.36, 'rgba(0,0,0,0.94)'); q.addColorStop(0.7, 'rgba(0,0,0,0.45)'); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(x - w * 2, y - 10, w * 4, h + 14); g.restore();
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(cv, 0, 0, LW, LH, L, T0, LW, LH); ctx.restore();
  },
  // For a mode's hook pictures(): the painters in the background see a level as it begins. Here it acts out for them what comes
  // later, on a copy of its state. views: [x, y the middle of the picture, zoom, (st) => how things stand then, [clock, ...]]
  later(M, views, hooks = ['backdrop', 'back', 'draw', 'drawTop']) {
    if (!this.listing()) return; const was = [G.mst, G.clock, Cam.x, Cam.y, Cam.z, Cam.cx, Cam.cy], copy = (o, m = new Map()) => { if (!o || typeof o !== 'object') return o; if (m.has(o)) return m.get(o); const n = Array.isArray(o) ? [] : {}; m.set(o, n); for (const k in o) n[k] = copy(o[k], m); return n; };
    try { for (const [x, y, z, set, clocks = [0.3]] of views) { const st = copy(was[0]); if (set) set(st); for (const t of clocks) { G.mst = st; G.clock = t; Object.assign(Cam, { x: x - W / z / 2, y: y - H / z / 2, z, cx: x, cy: y }); for (const k of hooks) if (M[k]) try { ctx.save(); M[k](); ctx.restore(); } catch (e) { console.warn('painter: later: ' + k + ': ' + e.message); } } }
    } finally { [G.mst, G.clock, Cam.x, Cam.y, Cam.z, Cam.cx, Cam.cy] = was; }
  },
  // two lights of the game mixed (SkyLand.light), for Lumen.look
  mixLight(a, b, e) { const p = this.light[a], q = this.light[b], o = {}; for (const n of new Set([...Object.keys(p), ...Object.keys(q)])) { const u = p[n] === undefined ? q[n] : p[n], v = q[n] === undefined ? p[n] : q[n]; o[n] = typeof v === 'number' ? u + (v - u) * e : Array.isArray(v) ? v.map((w, i) => u[i] + (w - u[i]) * e) : tMix(u, v, Math.round(e * 30) / 30); } return o; },
});

// ---------- the hill town of the kite festival (21-2): houses piled up a hillside. The same list gives the houses and, at night, their lights
SkyInk.HOUSES = (w, o) => {
  const R = Brush.rng(o.seed), f = Brush.ridge(o.seed + 2, w, o.base, o.amp, o.n || 2), L = []; for (let row = 0; row < o.rows; row++) for (let x = R(0, o.s); x < w - o.s * 0.3; x += o.s * (R() < 0.12 ? R(1.7, 2.6) : R(0.84, 1.4))) {
    const s = o.s * (0.8 + row * 0.13), ww = s * R(0.8, 1.2), hh = s * R(0.7, 1.7), y = f(x) + 10 + row * o.s * 0.98 + R(-0.12, 0.12) * o.s, z = R(), kind = z < 0.05 ? 'spire' : z < 0.09 ? 'dome' : z < 0.31 ? 'tree' : z < 0.48 ? 'flat' : z < 0.72 ? 'gable' : 'hip', win = [];
    for (let j = 0; j < Math.floor(hh / (s * 0.44)); j++) for (const u of [-0.24, 0.2]) win.push([ww * u, -hh + s * 0.26 + j * s * 0.44, R() < 0.6]); L.push({ x, y, s, ww, hh, kind, wall: o.walls[R.int(0, o.walls.length - 1)], roof: o.roofs[R.int(0, o.roofs.length - 1)], win, k: R.int(1, 60) });
  }
  // (a window that a house in front hides must not shine through it)
  L.forEach((q, i) => { q.win = q.win.map(([dx, dy, on]) => { if (on) for (let j = i + 1; j < L.length && on; j++) { const b = L[j], d = Math.abs(((q.x + dx - b.x) % w + w * 1.5) % w - w / 2), t = b.kind === 'spire' ? b.y - b.s * 2.2 : b.y - b.hh; if (b.kind !== 'tree' && q.y + dy > t - b.s * 0.5 && d < b.ww * (q.y + dy > t - b.s * 0.1 ? 0.62 : 0.3)) on = false; } return [dx, dy, on]; }); }); return { L, f };
};
SkyInk.town = (c, w, h, p, o) => {
  const { L, f } = SkyInk.HOUSES(w, o), D = '#4a3a3c'; QB.hill(c, w, h, f, { top: o.top, bot: o.bot, rim: o.rim, seed: o.seed });
  for (const q of L) p(q.x, q.s * 1.7, X => {
    const { y, s, ww, hh } = q, lw = clamp(s * 0.022, 0.45, 1.1); if (q.kind === 'tree') { QB.tree(c, X, y + s * 0.5, s * (1 + q.k % 5 * 0.12), { leaf: q.k & 1 ? '#66803f' : '#7a8f4c', trunk: '#6b523e' }, q.k, q.k % 3 ? 'poplar' : 'oak'); return; } if (q.kind === 'spire') { c.save(); c.translate(X, y + s * 0.6); SkyInk.spire(c, s * 3.1, s * 0.62, { col: q.wall, roof: q.roof, seed: q.k, flag: q.k & 1 ? '#b8604c' : null }); c.restore(); return; }
    const x0 = X - ww / 2, top = y - hh, W0 = WPen.box(x0, top, ww, hh + s * 0.9), rh = s * 0.44; Quill.fill(c, W0, q.wall); c.fillStyle = 'rgba(58,38,52,0.26)'; c.fillRect(x0, top, ww * 0.3, hh + s * 0.9); c.fillStyle = 'rgba(255,240,206,0.3)'; c.fillRect(x0 + ww * 0.72, top, ww * 0.28, hh + s * 0.9); const S = []; for (let i = 0; i < 5; i++) S.push([x0 + ww * 0.03 + i * ww * 0.055, top + hh * (0.1 + i * 0.13), x0 + ww * 0.12 + i * ww * 0.05, top + hh * (0.24 + i * 0.14)]); Quill.lines(c, S, lw * 0.7, 'rgba(60,40,46,0.45)', {}); Quill.ink(c, W0, lw, D, { seed: q.k });
    for (const [dx, dy] of q.win) { c.fillStyle = '#4d5560'; c.fillRect(X + dx - ww * 0.08, y + dy, ww * 0.17, s * 0.21); c.fillStyle = 'rgba(255,240,206,0.7)'; c.fillRect(X + dx - ww * 0.1, y + dy + s * 0.21, ww * 0.21, s * 0.03); }
    if (q.kind === 'dome') { const P = Quill.path(g => { g.moveTo(X - ww * 0.5, top + 1); g.bezierCurveTo(X - ww * 0.5, top - s * 0.4, X - ww * 0.16, top - s * 0.56, X, top - s * 0.6); g.bezierCurveTo(X + ww * 0.16, top - s * 0.56, X + ww * 0.5, top - s * 0.4, X + ww * 0.5, top + 1); g.closePath(); }); Quill.form(c, P, '#6f8c84', { w: lw * 1.2, ang: 1.2 }); Quill.line(c, [X, top - s * 0.58, X, top - s * 0.86], lw * 1.4, '#a8843e', { a: 0, b: 0.5 }); }
    else if (q.kind === 'flat') { const P = WPen.box(x0 - s * 0.05, top - s * 0.09, ww + s * 0.1, s * 0.12); Quill.form(c, P, hexOf(qMix(q.wall, '#fff2d0', 0.25)), { w: lw, ang: 0 }); if (q.k % 3 === 0) QB.bush(c, X + ww * 0.2, top - s * 0.06, s * 0.3, { leaf: '#728a4a' }, q.k); else if (q.k % 3 === 1) QB.stones(c, X - ww * 0.28, top - s * 0.4, s * 0.16, s * 0.34, '#a08470', q.k, { row: s * 0.07, moss: 0 }); }
    else { const u = q.kind === 'hip' ? 0.26 : 0, P = WPen.poly(x0 - s * 0.08, top + s * 0.03, X - ww * u, top - rh, X + ww * u, top - rh, x0 + ww + s * 0.08, top + s * 0.03); if (s > 30) { QB.tiles(c, P, top - rh, top + s * 0.04, x0 - s * 0.1, x0 + ww + s * 0.1, Math.max(3, s * 0.1), q.roof, q.k); Quill.shade(c, P, '#33222a', { a: 0.4 }); } else { Quill.form(c, P, q.roof, { w: lw * 0.6, ang: 1.2, shade: 0.4 }); Quill.lines(c, [0.35, 0.68].map(v => [X - ww * (u + (0.54 - u) * v), top - rh * (1 - v), X + ww * (u + (0.54 - u) * v), top - rh * (1 - v)]), lw * 0.7, 'rgba(50,30,34,0.5)', {}); } Quill.ink(c, P, lw * 1.2, D, { seed: q.k + 1 }); }
  });
};
SkyInk.townLights = (c, w, p, o) => { const { L } = SkyInk.HOUSES(w, o); for (const q of L) { if (q.kind === 'tree' || q.kind === 'spire') continue; p(q.x, q.s * 1.7, X => { for (const [dx, dy, on] of q.win) if (on) { c.fillStyle = 'rgba(255,184,92,0.24)'; c.fillRect(X + dx - q.ww * 0.15, q.y + dy - q.s * 0.06, q.ww * 0.31, q.s * 0.33); c.fillStyle = 'rgba(255,212,126,0.96)'; c.fillRect(X + dx - q.ww * 0.08, q.y + dy, q.ww * 0.17, q.s * 0.21); } }); } };
Quill.pens(SkyInk, ['town', 'townLights']);
{
  const WL = ['#dfcba4', '#d2ab88', '#c79a82', '#bcc4b0', '#d3bcb0', '#e6d8b8'], RF = ['#9c5440', '#8a4a3c', '#a8703f', '#5f7884', '#74525a'], T1 = { seed: 11, base: 322, amp: 70, rows: 6, s: 25, top: '#8f9f68', bot: '#a3a878', rim: '#cfd29a', walls: WL, roofs: RF }, T2 = { seed: 23, base: 416, amp: 46, rows: 4, s: 46, n: 3, top: '#82934e', bot: '#6d7f44', rim: '#c4c67c', walls: WL, roofs: RF };
  SkyLand.TOWN = T2;   // (the festival's kites are tied to its roofs: MODES.kite.backdrop)
  SkyLand.sets.town = [
    { par: 0.03, up: 0.03, w: 1.6, air: 0.44, res: 0.85, fog: 0.62, paint(c, w, h, R, p, K) { QB.range(c, w, h, { base: 352, amp: 170, n: 6, col: '#8b9ca6', lite: '#c3c8bc', dark: '#6c8292', haze: '#cdd4c8', snow: '#f7f1e2', seed: 31 }); SkyInk.seaTop(c, w, h, 346, 190, SkyLand.pal(K, 0.12), 8, p, { gap: 0.6 }); } },
    { par: 0.11, up: 0.06, w: 1.6, air: 0.3, paint(c, w, h, R, p) { SkyInk.town(c, w, h, p, T1); }, lit(c, w, h, R, p, k) { c.save(); c.globalAlpha = k; SkyInk.townLights(c, w, p, T1); c.restore(); } },
    { par: 0.24, up: 0.11, w: 1.8, air: 0.1, fog: 0.8, paint(c, w, h, R, p) { SkyInk.town(c, w, h, p, T2); }, lit(c, w, h, R, p, k) { c.save(); c.globalAlpha = k; SkyInk.townLights(c, w, p, T2); c.restore(); } },
  ];
}

// the same lands for the loading screen (loadScene in a level's definition)
SkyLand.scene = (name, set, look) => {
  const K = SkyLand.LOOK[look], S = SkyLand.sets[set], as = (air, fn) => { const a = Quill.air, u = Quill.pure; Quill.pure = true; Quill.air = air; try { fn(); } finally { Quill.air = a; Quill.pure = u; } };
  Backdrop.scene(name, { sky: c => as(0, () => SkyLand.sky(c, K)), clouds: { n: 6, y: [90, 240], w: [170, 330], pal: K.cloud, speed: 5 }, layers: S.map((L, i) => ({ par: L.par, w: L.w, paint: (c, w, h) => as(L.air || 0, () => SkyLand.land(c, [w, h], L, K, i, S.length)) })) });
};
SkyLand.scene('w21morning', 'valley', 'morning'); SkyLand.scene('w21town', 'town', 'midday'); SkyLand.scene('w21seas', 'seas', 'morning');
