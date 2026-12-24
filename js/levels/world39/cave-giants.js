/* Pip & Bo - World 39 Crystal Caverns: the two giants, drawn by hand (Dec 2026). Loads after cave-art.js; everything is on CAVE.art (A).

   THE WORM faces right at angle 0. r = the radius of its maw. All live (their parts are kept pictures).
     A.wormHead(x, y, r, t, o)    x, y = the middle of the maw. o: ang, open 0..1 (the maw), spin (ring speed), look [x, y] -1..1,
                                  mood 'hungry' 'roar' 'dazed' 'glad' (a gem in the mouth) 'cough', feel 0..1 (feelers forward)
     A.wormBody(path, r, t, o)    path: [[x, y, ang], ...] from the neck back, one every A.SEG * r px; o.tail: the last ones thin out
     A.wormAlong(f, d0, n, r)     a path for it: f(d) -> [x, y] at distance d along its way, n segments from d0 backwards
   THE GOLEM is made of standing stones; where two of them meet turns a ball of crystal, and its colour is the golem's mood.
     A.stone(c, pts, seed, o)     one block of it from a list of corners: o.pal, o.moss 0..1, o.rune, o.gems [[x, y, s, ang, col], ...]
     A.golemHand(x, y, s, t, o)   its hand (about 200 px at s = 1): o: ang, flip, open 0..1 (a fist to a flat palm), calm 0..1, up (palm up)
     A.golemHead(x, y, s, t, o)   its head front on (about 240 px wide): o: calm, look [x, y], blink 0..1, open 0..1 (mouth), sleep 0..1, mood */
'use strict';

(() => {
  const A = CAVE.art, TAU = Math.PI * 2, mix = (a, b, t) => hexOf(qMix(hexOf(a), hexOf(b), t)), a_ = (c, a) => rgbaOf(hexOf(c), a), G_ = A.GEM, raw = () => Quill.raw(ctx), ink_ = (c, k) => hexOf(Quill.inkOf(hexOf(c), k)), rng = q => Brush.rng(q);
  const at = (x, y, ang, k, fn) => { ctx.save(); ctx.translate(x, y); if (ang) ctx.rotate(ang); if (k !== 1) ctx.scale(k, k); fn(); ctx.restore(); };
  // (kept pictures at R = 150 px; k = the closest they are seen at)
  const pic = (key, box, paint, k = 1.5) => Lens.pic('giant' + key, 0, 0, box, c => { const u = Quill.pure; Quill.pure = true; try { paint(Quill.raw(c)); } finally { Quill.pure = u; } }, k);
  const oval = (x, y, rx, ry, n = 14, R = null, k = 0) => { const p = []; for (let i = 0; i < n; i++) { const a = i / n * TAU, z = R ? R(1 - k, 1 + k) : 1; p.push([x + Math.cos(a) * rx * z, y + Math.sin(a) * ry * z]); } return p; };

  /* ---------- the worm: a hide like an old boot, plates like a beetle's back, and stones it never got out of them ---------- */
  const SK = { hide: '#a9614c', belly: '#d9ac84', plate: '#75655a', horn: '#c7ad86', ink: '#2a1a18' }; A.SKIN = SK;
  A.SEG = 0.56;
  const bead = (c, x, y, s) => { const P = DPEN.shape(oval(x, y, s * 0.82, s)); Quill.fill(c, P, '#d98a36'); const g = c.createRadialGradient(x + s * 0.25, y - s * 0.3, 0, x, y, s); g.addColorStop(0, '#fff0b8'); g.addColorStop(0.5, 'rgba(246,190,92,0.8)'); g.addColorStop(1, 'rgba(180,90,40,0)'); c.fillStyle = g; P.on(c); c.fill(); Quill.ink(c, P, 1.8, SK.ink, { seed: s | 0, wob: 0.2 }); c.fillStyle = '#fffbea'; c.beginPath(); c.arc(x + s * 0.28, y - s * 0.4, s * 0.17, 0, TAU); c.fill(); };
  // one armoured ring of the body, 150 px maw size: top at -178, belly at 170
  const ring = (c, x0, x1, h0, h1, seed, o = {}) => {
    const R = rng(seed + 5), top = -h0, bot = h1, bow = o.bow === undefined ? 30 : o.bow, b = v => 2 * v * (1 - v) * bow, xm = (x0 + x1) / 2, Y = v => top + (bot - top) * v;
    if (o.spikes !== 0) { const cols = [G_.amber, G_.gold, G_.teal]; for (let i = 0; i < 3; i++) A.crystal(c, x0 + (x1 - x0) * (0.2 + i * 0.3) + R(-6, 6), top + 16, R(34, 74) * (o.spikes || 1), R(-0.55, 0.05), cols[(seed + i) % 3], seed * 7 + i); }
    const V = [0.14, 0.3, 0.5, 0.7, 0.86], P = DPEN.shape([[x0, top + 8, 1], [xm, top - 1], [x1, top, 1], ...V.map(v => [x1 + b(v), Y(v)]), [x1, bot, 1], [xm, bot + 1], [x0, bot - 8, 1], ...V.slice().reverse().map(v => [x0 + b(v), Y(v)])]), F = [];
    for (let i = 0; i < 5; i++) { const v = 0.62 + i * 0.075; F.push([x0 + b(v), Y(v) - 4, xm + b(v), Y(v) + 5, x1 + b(v), Y(v) - 2]); } for (let i = 0; i < 4; i++) { const u = R(0.15, 0.9), v0 = R(0.42, 0.55), q = []; for (let j = 0; j < 4; j++) { const v = v0 + j * 0.06; q.push(x0 + (x1 - x0) * u + b(v), Y(v)); } F.push(q); }
    const belly = Quill.path(g => { g.moveTo(x0 - 10, Y(0.66)); g.quadraticCurveTo(xm + bow * 0.5, Y(0.71), x1 + bow, Y(0.65)); g.lineTo(x1 + bow, bot + 20); g.lineTo(x0 - 10, bot + 20); g.closePath(); });
    DPEN.skin(c, P, SK.hide, { seed, scale: 0, belly: SK.belly, bellyP: belly, folds: F, foldW: 3, foldD: 4, cool: '#2c1a20', warm: '#ffd9a4', n: 0.8, rag: 0.22, w: 3, over: (g, H, ik) => { Quill.lines(g, F, 1.5, a_(ik, 0.7), { smooth: true, wob: 0.5, seed, a: 0.2, b: 0.5 }); const D = []; for (let i = 0; i < 26; i++) { const x = R(x0, x1 + bow), y = Y(R(0.42, 0.96)); D.push([x, y, x + R(3, 8), y + R(-2, 3)]); } Quill.lines(g, D, 1.2, a_(ik, 0.5), { wob: 0.2, seed: seed + 3 }); } });
    // the plate on its back, its rim worn into scallops
    const low = [], n = 5; for (let i = 0; i <= n; i++) { const u = 1 - i / n, v = 0.4 + (i % 2 ? 0.045 : 0) + R(-0.012, 0.012); low.push([x0 + 2 + (x1 - x0 - 3) * u + b(v), Y(v), i === 0 || i === n ? 1 : 0]); }
    const Q = DPEN.shape([[x0 + 1, top + 4, 1], [xm, top - 6], [x1 + 1, top - 4, 1], [x1 + b(0.14) + 3, Y(0.14)], [x1 + b(0.28) + 3, Y(0.28)], ...low, [x0 + b(0.28) + 1, Y(0.28)], [x0 + b(0.14) + 1, Y(0.14)]]), L = []; for (let i = 1; i < 6; i++) { const u = i / 6, q = []; for (let j = 0; j <= 5; j++) { const v = 0.01 + j * 0.075 * R(0.96, 1.03); q.push(x0 + (x1 - x0) * u + b(v), Y(v)); } L.push(q); }
    DPEN.skin(c, Q, mix(SK.plate, ['#8a7a5e', '#6a6460', '#7d5f50'][seed % 3], 0.4), { seed: seed + 1, scale: 0, folds: L, foldW: 4, foldD: 3, cool: '#241c20', warm: '#ffe6bc', n: 0.9, rag: 0.24, w: 2.8, over: (g, H, ik) => { Quill.lines(g, L, 1.7, a_(ik, 0.6), { smooth: true, wob: 0.6, seed: seed + 2, a: 0.1, b: 0.4 }); Quill.dabs(g, [x0, top, x1 - x0 + bow, Y(0.4) - top], ['#a3927a', '#4d4340', '#8d9a80'], 14, { size: [8, 26], ang: 1.4, turn: 0.4, a: 0.32, seed }); const S = []; for (let i = 0; i < 4; i++) { const x = R(x0 + 4, x1), y = R(top + 16, Y(0.32)); S.push([x, y, x + R(8, 20), y + R(6, 18), x + R(16, 30), y + R(20, 34)]); } Quill.lines(g, S, 1.8, a_(ik, 0.75), { wob: 0.6, seed: seed + 9, a: 0.1, b: 0.7 }); Quill.lines(g, S.map(q => q.map((z, i) => z + (i & 1 ? 1.6 : -1.6))), 0.9, 'rgba(255,240,208,0.4)', { wob: 0.6, seed: seed + 9 }); } });
    Quill.lines(c, [[x1 - 5 + b(0.05), Y(0.03), x1 - 4 + b(0.2), Y(0.2), x1 - 5 + b(0.36), Y(0.36)]], 2.6, 'rgba(255,240,210,0.6)', { smooth: true, a: 0.3, b: 0.3, wob: 0.4 });
    // the ring before it throws its shadow on this one
    const g = c.createLinearGradient(x0, 0, x0 + 52, 0); g.addColorStop(0, 'rgba(26,14,20,0.72)'); g.addColorStop(1, 'rgba(26,14,20,0)'); const cut = Quill.cut(c, P); cut.fillStyle = g; cut.beginPath(); cut.moveTo(x0 - 6, top - 10); cut.lineTo(x0 + 34, top - 10); for (const v of V) cut.lineTo(x0 + 36 + b(v), Y(v)); cut.lineTo(x0 + 34, bot + 10); cut.lineTo(x0 - 6, bot + 10); cut.fill(); Quill.glue(cut);
    if (o.lamps !== 0) for (const [v, s] of [[0.485, 10], [0.57, 6]]) bead(c, xm + 4 + b(v), Y(v), s);
    for (const [i, d] of [[0, 0], [1, 1]]) if (o.spikes !== 0) A.matrix(c, x0 + (x1 - x0) * (0.32 + i * 0.4), top + 7, 34, '#7d6d5c', seed + d);
  };
  const segPic = v => pic('seg' + v, [-90, -270, 90, 200], c => ring(c, -50, 44, 172, 166, 40 + v, { bow: 26, spikes: [1, 0.7, 1.25][v] }));
  A.wormAlong = (f, d0, n, r) => { const out = []; for (let i = 0; i < n; i++) { const d = d0 - i * A.SEG * r, a = f(d + 8), b = f(d - 8), m = f(d); out.push([m[0], m[1], Math.atan2(a[1] - b[1], a[0] - b[0])]); } return out; };
  A.wormBody = (path, r, t, o = {}) => {
    const V = o.view, n = path.length, c = raw(); c.save(); c.lineCap = 'butt'; c.lineJoin = 'round'; c.strokeStyle = '#3a2220'; c.lineWidth = r * 1.95; c.beginPath(); path.slice(0, o.tail ? Math.max(2, n - o.tail) : n).forEach((p, i) => (i && Math.hypot(p[0] - path[i - 1][0], p[1] - path[i - 1][1]) < r * A.SEG * 2.5 ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.stroke(); c.restore();
    for (let i = n - 1; i >= 0; i--) { const [x, y, a] = path[i]; if (V && (x < V.x - r * 2 || x > V.x + V.w + r * 2 || y < V.y - r * 2 || y > V.y + V.h + r * 2)) continue; const taper = o.tail ? clamp((n - i) / o.tail, 0.12, 1) : 1, k = r / 150 * taper * (1 + Math.sin(t * 7 - i * 0.9) * 0.018); at(x, y, a, k, () => segPic(i % 3)); }
  };
  const tooth = v => pic('tooth' + v, [-22, -84, 22, 10], c => A.crystal(c, 0, 4, 82, 0, ['#dfe6dc', '#ecd9b4', '#c6ded6'][v], 60 + v * 3, { w: 0.36 }), 1.2);
  const hook = () => pic('hook', [-34, -152, 90, 26], c => {
    const P = DPEN.shape([[-21, 14, 1], [-26, -30], [-16, -78], [14, -116], [68, -140, 1], [38, -98], [26, -52], [25, 14, 1]]), L = []; for (let i = 0; i < 7; i++) L.push([-32, -i * 17 + 4, 2, -i * 18 - 7, 34, -i * 17 + 3]);
    DPEN.skin(c, P, SK.horn, { seed: 5, scale: 0, folds: L, foldW: 2.5, foldD: 2, cool: '#3a2420', warm: '#fff0cc', w: 2.8, rag: 0.18, over: (g, H, ik) => { const k = g.createLinearGradient(0, 14, 0, -70); k.addColorStop(0, 'rgba(96,48,40,0.7)'); k.addColorStop(1, 'rgba(96,48,40,0)'); g.fillStyle = k; g.fillRect(-40, -90, 120, 110); Quill.lines(g, L, 1.2, a_(ik, 0.45), { smooth: true, wob: 0.4, a: 0.3, b: 0.3 }); } });
  }, 1.2);
  const collar = () => pic('collar', [-190, -290, 116, 230], c => {
    ring(c, -150, -86, 182, 176, 71, { bow: 34, spikes: 1.2, lamps: 0 }); ring(c, -98, -36, 192, 186, 72, { bow: 38, spikes: 1.45, lamps: 0 }); ring(c, -50, 8, 188, 182, 73, { bow: 44, spikes: 0, lamps: 0 });
    // the lip: a roll of thick, wrinkled hide round the maw
    const R = rng(9), P = DPEN.shape(oval(4, 0, 98, 184, 22, R, 0.018)), F = []; for (let i = 0; i < 40; i++) { const a = i / 40 * TAU + R(-0.04, 0.04), k0 = R(0.78, 0.84), k1 = R(0.95, 1.01); F.push([4 + Math.cos(a) * 98 * k0, Math.sin(a) * 184 * k0, 4 + Math.cos(a + 0.03) * 98 * (k0 + k1) / 2, Math.sin(a + 0.03) * 184 * (k0 + k1) / 2, 4 + Math.cos(a + 0.02) * 98 * k1, Math.sin(a + 0.02) * 184 * k1]); }
    DPEN.skin(c, P, mix(SK.hide, '#d08a68', 0.4), { seed: 12, scale: 0, folds: F, foldW: 4, foldD: 5, cool: '#341c20', warm: '#ffe0b0', w: 3.4, rag: 0.2, round: 0.9, over: (g, H, ik) => Quill.lines(g, F, 2, a_(ik, 0.7), { smooth: true, wob: 0.4, seed: 4, a: 0.2, b: 0.5 }) });
  }, 1.5);
  const throat = () => pic('throat', [-90, -166, 90, 166], c => {
    const P = DPEN.shape(oval(4, 0, 78, 156, 20)), g = c.createRadialGradient(-26, 6, 4, -8, 0, 162); g.addColorStop(0, '#f2b45c'); g.addColorStop(0.12, '#c9693a'); g.addColorStop(0.34, '#8a3530'); g.addColorStop(0.66, '#4a1e24'); g.addColorStop(1, '#25121a'); c.fillStyle = g; P.on(c); c.fill(); const cut = Quill.cut(c, P); [[0.86, 2], [0.63, -8], [0.42, -17], [0.25, -23]].forEach(([f, x], i) => { const E = DPEN.shape(oval(x, 0, 78 * f, 156 * f, 18, rng(i + 3), 0.03)); Quill.ink(cut, E, 11 * f + 2, 'rgba(28,10,18,0.6)', { seed: i, wob: 0.6 }); cut.save(); cut.translate(-3 * f, 4 * f); Quill.ink(cut, E, 5 * f + 1, 'rgba(214,122,92,0.75)', { seed: i, wob: 0.6 }); cut.restore(); });
    const H = []; for (let i = 0; i < 70; i++) { const a = i / 70 * TAU, k = 0.7 + (i % 3) * 0.08; H.push([4 + Math.cos(a) * 78 * k, Math.sin(a) * 156 * k, 4 + Math.cos(a) * 78, Math.sin(a) * 156]); } Quill.lines(cut, H, 1.6, 'rgba(16,6,12,0.55)', { wob: 0.5, a: 0.5, b: 0 }); Quill.glue(cut); Quill.ink(c, P, 3, SK.ink, { wob: 0.4 });
  }, 1.4);
  // an eye of the worm (the pupil is put on live), and the lid that makes it cross
  const eye = (s, big) => pic('eye' + s, [-s * 1.5, -s * 1.5, s * 1.5, s * 1.5], c => { const R = rng(s), P = DPEN.shape(oval(0, 0, s * 1.3, s * 1.24, 12, R, 0.05)); DPEN.skin(c, P, mix(SK.hide, '#5a3430', 0.4), { seed: s, scale: 0, cool: '#241418', w: 2 }); const E = DPEN.shape(oval(0, 0, s, s, 12)), g = c.createRadialGradient(s * 0.1, -s * 0.1, 1, 0, 0, s); g.addColorStop(0, '#fff0b0'); g.addColorStop(0.55, '#eebf4e'); g.addColorStop(1, '#b8692c'); c.fillStyle = g; E.on(c); c.fill(); const L = []; for (let i = 0; i < 22; i++) { const a = i / 22 * TAU; L.push([Math.cos(a) * s * 0.5, Math.sin(a) * s * 0.5, Math.cos(a) * s * 0.92, Math.sin(a) * s * 0.92]); } Quill.lines(c, L, 0.9, 'rgba(120,64,28,0.6)', { wob: 0.2 }); Quill.ink(c, E, 2.2, SK.ink, { wob: 0.15 }); });
  const lid = s => pic('lid' + s, [-s * 1.8, -s * 1.9, s * 1.8, s * 0.4], c => DPEN.skin(c, DPEN.shape([[-s * 1.45, -s * 1.3, 1], [0, -s * 1.42], [s * 1.5, -s * 0.72, 1], [s * 1.32, -s * 0.14], [0, -s * 0.5], [-s * 1.3, -s * 0.78, 1]]), mix(SK.plate, SK.hide, 0.4), { seed: s + 3, scale: 0, cool: '#241418', w: 2.2 }));
  const bulb = () => pic('bulb', [-14, -14, 14, 14], c => bead(c, 0, 0, 10));
  A.wormHead = (x, y, r, t, o = {}) => {
    const open = o.open === undefined ? 0.8 : o.open, mood = o.mood || 'hungry', look = o.look || [1, 0], sp = (o.spin === undefined ? 1 : o.spin) * t, cough = mood === 'cough' ? Math.sin(t * 40) * 3 : 0, br = Math.sin(t * 5) * 0.012;
    at(x + cough, y, o.ang || 0, r / 150 * (1 + br), () => {
      // feelers on the far side, then the head
      const feel = (side, far) => { const c = raw(), f = o.feel === undefined ? 0.5 : o.feel, x0 = -26 + (far ? -14 : 16), y0 = -174 * side, w = Math.sin(t * 3.1 + side + (far ? 1 : 0)), x1 = x0 + 46 + f * 34, y1 = y0 - side * (54 - f * 30) + w * 8, x2 = x0 + 118 + f * 70, y2 = y0 - side * (26 - f * 60) + w * 16, X = u => (1 - u) * (1 - u) * x0 + 2 * u * (1 - u) * x1 + u * u * x2, Y = u => (1 - u) * (1 - u) * y0 + 2 * u * (1 - u) * y1 + u * u * y2; c.save(); c.lineCap = 'round'; for (const [d, col] of [[2.6, SK.ink], [0, far ? '#7d4a3e' : '#b87058']]) { c.fillStyle = col; c.beginPath(); for (let i = 0; i <= 12; i++) { const u = i / 12, dx = X(u + 0.02) - X(u), dy = Y(u + 0.02) - Y(u), l = Math.hypot(dx, dy), q = 7.6 - u * 4.6 + d; c.lineTo(X(u) - dy / l * q, Y(u) + dx / l * q); } for (let i = 12; i >= 0; i--) { const u = i / 12, dx = X(u + 0.02) - X(u), dy = Y(u + 0.02) - Y(u), l = Math.hypot(dx, dy), q = 7.6 - u * 4.6 + d; c.lineTo(X(u) + dy / l * q, Y(u) - dx / l * q); } c.fill(); }
        c.strokeStyle = 'rgba(42,24,22,0.55)'; c.lineWidth = 1.5; for (let i = 1; i < 11; i++) { const u = i / 11, dx = X(u + 0.02) - X(u), dy = Y(u + 0.02) - Y(u), l = Math.hypot(dx, dy), q = 7 - u * 4.4; c.beginPath(); c.moveTo(X(u) - dy / l * q, Y(u) + dx / l * q); c.lineTo(X(u) + dy / l * q * 0.3, Y(u) - dx / l * q * 0.3); c.stroke(); } c.restore(); A.glow(x2, y2, 30, '#ffc45a', mood === 'glad' ? 0.8 : 0.5 + 0.2 * Math.sin(t * 6 + side)); at(x2, y2, 0, 1, bulb); };
      feel(1, true); collar();
      // the maw and its three rings of teeth, turning against each other
      const m = 0.34 + open * 0.66; ctx.save(); ctx.scale(0.72 + open * 0.28, m); throat(); ctx.restore();
      [[0.98, 17, 0.62, 4], [0.7, 13, 0.52, -6], [0.44, 9, 0.38, -15]].forEach(([f, n, l, ox], j) => {
        for (let i = 0; i < n; i++) { const q = i / n * TAU + sp * (j & 1 ? -1.5 : 1.1) + j, cx = Math.cos(q), sy = Math.sin(q), ex = 78 * f * (0.72 + open * 0.28), ey = 156 * f * m, px = ox + cx * ex, py = sy * ey; const dx = -cx * 78, dy = -sy * 156, a = Math.atan2(dy, dx) + Math.PI / 2, wide = 0.55 + 0.45 * Math.abs(cx); ctx.save(); ctx.translate(px, py); ctx.rotate(a); ctx.scale(wide * l * 1.2, l * (0.62 + 0.38 * Math.abs(sy)) * (0.75 + 0.35 * m)); tooth((i + j) % 3); ctx.restore(); }
      });
      A.glow(-14, 0, 104, '#ff9a4a', 0.24 + 0.1 * Math.sin(t * 9));
      // four hooked jaws that close over it
      for (const [q, s] of [[-2.35, 1], [2.35, -1], [-0.72, 1], [0.72, -1]]) { const px = 4 + Math.cos(q) * 90, py = Math.sin(q) * 176, near = q > -1 && q < 1; ctx.save(); ctx.translate(px, py); ctx.scale(near ? 0.95 : 0.8, s * (near ? 0.95 : 0.8)); ctx.rotate(near ? 0.9 - open * 0.75 + Math.sin(t * 6 + q) * 0.04 : 0.55 - open * 0.7); hook(); ctx.restore(); }
      feel(1, false); feel(-1, false);
      // its small, cross eyes on the brow
      for (const [ex, ey, s] of [[-30, -196, 17], [14, -190, 21], [-66, -186, 11]]) at(ex, ey, 0, 1, () => {
        eye(s); const c = raw(); c.save(); c.lineCap = 'round';
        if (mood === 'dazed') { c.strokeStyle = SK.ink; c.lineWidth = 3; c.beginPath(); for (let k = 0; k < 26; k++) { const q = k * 0.55 + t * 6, z = k / 26 * s * 0.8; c.lineTo(Math.cos(q) * z, Math.sin(q) * z); } c.stroke(); }
        else { const px = clamp(look[0], -1, 1) * s * 0.4, py = clamp(look[1], -1, 1) * s * 0.4, big = mood === 'glad' ? 0.62 : 0.4; c.fillStyle = SK.ink; c.beginPath(); c.ellipse(px, py, s * big * (mood === 'glad' ? 1 : 0.62), s * big * 1.45, 0, 0, TAU); c.fill(); c.fillStyle = '#fffdf4'; c.beginPath(); c.arc(px + s * 0.16, py - s * 0.28, s * 0.15, 0, TAU); c.fill(); }
        c.restore(); if (mood === 'hungry' || mood === 'roar') lid(s);
      });
    });
  };

  /* ---------- the golem ---------- */
  A.STONE = { lit: '#c4bda0', mid: '#8f8b76', dark: '#2b2c28', rim: '#f4efd4' };
  // moss lying on everything that looks up between x0 and x1; top(x) = where the stone begins there
  const mossOn = (c, top, x0, x1, much, seed, all) => { // (all: without a gap)
    const R = rng(seed + 17), col = ['#7f9a4e', '#6f8f56', '#8a9c4c'][seed % 3], ink = ink_('#4d6238'), n = Math.max(6, Math.round((x1 - x0) / 7)), up = [], low = []; let run = all || R(0, 1) < 0.8;
    const lay = () => { if (up.length < 4) { up.length = low.length = 0; return; } const P = Quill.path(g => { up.forEach(p => g.lineTo(p[0], p[1])); low.slice().reverse().forEach(p => g.lineTo(p[0], p[1])); g.closePath(); }), b = P.box(); Quill.fill(c, P, col); const g = Quill.cut(c, P); Quill.dabs(g, b, ['#a9bd68', '#4f6d3c', '#8fa657'], Math.round(up.length * 2.4), { size: [5, 14], ang: 1.4, turn: 0.6, a: 0.7, seed }); const L = []; for (const [x, y] of low) for (let k = 0; k < 3; k++) { const X = x + R(-4, 4), Y = y - R(0, 9); L.push([X, Y - 4, X + R(-1, 1), Y + 2]); } Quill.lines(g, L, 1, a_(ink, 0.6), { wob: 0.2, seed }); Quill.glue(g); Quill.ink(c, P, 1.2, ink, { seed, wob: 0.5 }); const T = []; for (const [x, y] of up) if (R() < 0.6) T.push([x, y + 1, x + R(-3, 3), y - R(3, 8)]); Quill.lines(c, T, 1.1, mix(col, '#d8dc96', 0.3), { a: 0, b: 0.8, wob: 0.1 }); up.length = low.length = 0; };
    for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n, y = top(x); if (!all && R() < 0.12) run = !run; if (!run || y === null) { lay(); continue; } up.push([x, y - 1.5]); low.push([x, y + (5 + Math.pow(R(), 1.6) * 24) * (0.5 + much)]); } lay();
  };
  A.mossOn = mossOn;
  // a block from its corners: hewn, chipped and cracked, mossy on top. It is a rounded thing with weight, light from the upper right
  A.stone = (c, pts, seed = 1, o = {}) => {
    const u = Quill.pure; Quill.pure = true; c = Quill.raw(c); try {
      const R = rng(seed + 91), pal = Object.assign({}, A.STONE, o.pal), n = pts.length; let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const [x, y] of pts) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
      const w = x1 - x0, h = y1 - y0, s = Math.min(w, h), big = Math.max(w, h), tint = mix(pal.mid, ['#9a8c6e', '#7f8578', '#939070'][Math.abs(seed) % 3], o.pal ? 0.14 : 0.4), ro = o.round === undefined ? 0.16 : o.round * 0.8, V = [];
      // every corner is cut off a little, now and then with a bite out of it
      for (let i = 0; i < n; i++) { const a = pts[i], z = pts[(i + n - 1) % n], b = pts[(i + 1) % n], k = clamp(ro * R(0.6, 1.2), 0.04, 0.34); V.push([a[0] + (z[0] - a[0]) * k, a[1] + (z[1] - a[1]) * k, 1], [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, 1]); const l = Math.hypot(b[0] - a[0], b[1] - a[1]); const M = Math.round(l * (1 - 2 * ro) / 60); for (let m = 1; m < M; m++) { const t = m / M * (1 - ro * 2) + ro, nx = (b[1] - a[1]) / l, ny = -(b[0] - a[0]) / l, d = -R(0, 0.035) * s; V.push([a[0] + (b[0] - a[0]) * t + nx * d, a[1] + (b[1] - a[1]) * t + ny * d, 1]); } }
      const P = DPEN.shape(V), lw = clamp(s * 0.02, 1.1, 3.2);
      DPEN.skin(c, P, tint, { seed, scale: 0, round: 0.8, cool: pal.dark, warm: pal.rim, n: clamp(230 / big, 0.45, 1.8), rag: 0.24, w: lw, lift: 0.03, over: (g, H, ik) => {
        Quill.dabs(g, [x0, y0, w, h], [mix(tint, pal.lit, 0.6), mix(tint, pal.dark, 0.28), mix(tint, '#a08c6c', 0.35)], Math.round(10 + w * h / 2600), { size: [s * 0.12, s * 0.4], ang: -0.3, turn: 0.5, a: 0.3, seed });
        // cracks with a lit lower lip, chips, and the marks of the chisel
        const K = [], C = []; for (let i = 0; i < 2 + big / 90; i++) { let x = R(x0, x1), y = R(y0, y1), a = R(0, TAU); const q = [x, y]; for (let j = 0; j < 5; j++) { a += R(-0.8, 0.8); x += Math.cos(a) * s * R(0.05, 0.13); y += Math.sin(a) * s * R(0.05, 0.13); q.push(x, y); if (R() < 0.3) K.push([x, y, x + Math.cos(a + 1.2) * s * 0.08, y + Math.sin(a + 1.2) * s * 0.08]); } K.push(q); }
        Quill.lines(g, K.map(q => q.map((z, i) => z + (i & 1 ? lw * 0.9 : -lw * 0.6))), lw * 0.8, a_(pal.rim, 0.35), { wob: 0.5, seed, a: 0.2, b: 0.6 }); Quill.lines(g, K, lw * 0.95, a_(ik, 0.8), { wob: 0.5, seed, a: 0.2, b: 0.7 });
        for (let i = 0; i < w * h / 1500; i++) { const x = R(x0, x1), y = R(y0, y1), l = R(3, 9); C.push([x, y, x + l, y - l * 0.5]); } Quill.lines(g, C, 1, a_(ik, 0.34), { wob: 0.2, seed: seed + 5 }); } });
      let area = 0; for (let j = 0; j < n; j++) { const a = pts[j], b = pts[(j + 1) % n]; area += a[0] * b[1] - b[0] * a[1]; } if (o.moss) mossOn(c, x => { let ty = null; for (let j = 0; j < n; j++) { const a = pts[j], b = pts[(j + 1) % n]; if ((a[0] - x) * (b[0] - x) <= 0 && (b[0] - a[0]) * area > 0 && Math.abs(a[0] - b[0]) > 1) { const y = a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0]); if (Math.abs((b[1] - a[1]) / (b[0] - a[0])) < 1.5) ty = ty === null ? y : Math.min(ty, y); } } return ty; }, x0 + w * 0.05, x1 - w * 0.05, o.moss, Math.abs(seed));
      if (o.rune) for (const [x, y, q, k] of o.rune) A.rune(c, x, y, q, k);
      if (o.gems) o.gems.forEach(([x, y, q, a, col], i) => { A.crystal(c, x, y, q, a || 0, col || G_.teal, seed + i * 5); A.matrix(c, x, y + 3, q * 0.5, tint, seed + i); });
    } finally { Quill.pure = u; }
  };
  // carved signs: a spiral, a sun, water, an eye
  const arcL = (r, a0, a1, m, ox = 0, oy = 0) => { const q = []; for (let i = 0; i <= m; i++) { const a = a0 + (a1 - a0) * i / m; q.push(ox + Math.cos(a) * r, oy + Math.sin(a) * r); } return q; };
  const RUNES = [(() => { const q = []; for (let i = 0; i <= 40; i++) { const a = i / 40 * 11, r = 0.1 + 0.9 * i / 40; q.push(Math.cos(a) * r, Math.sin(a) * r); } return [q]; })(), (() => { const L = [arcL(0.42, 0, TAU, 20)]; for (let i = 0; i < 8; i++) { const q = i / 8 * TAU; L.push([Math.cos(q) * 0.68, Math.sin(q) * 0.68, Math.cos(q), Math.sin(q)]); } return L; })(), [-0.55, 0, 0.55].map(y => { const q = []; for (let i = 0; i <= 20; i++) q.push(i / 10 - 1, y + Math.sin(i * 0.63) * 0.2); return q; }), [(() => { const q = []; for (let i = 0; i <= 12; i++) { const u = i / 12; q.push(-1 + 2 * u, -2 * u * (1 - u) * 1.1); } for (let i = 1; i <= 12; i++) { const u = i / 12; q.push(1 - 2 * u, 2 * u * (1 - u) * 1.1); } return q; })(), arcL(0.26, 0, TAU, 14)]];
  A.rune = (c, x, y, s, k = 0, col = '#2c3734', w = 0.13) => { c = Quill.raw(c); const L = RUNES[k % 4], put = (d, lw, cl) => Quill.lines(c, L.map(q => q.map((z, i) => (i & 1 ? y + d : x - d) + z * s)), Math.max(1, s * lw), cl, { wob: Math.min(0.5, s * 0.014), a: 0.4, b: 0.4, seed: k + 1 }); put(Math.max(0.8, s * 0.045), w * 1.05, 'rgba(255,250,222,0.45)'); put(0, w * 1.1, col); };
  // its mood as a colour: red when it hurts, gold when it wonders, teal when it is well
  A.calmCol = c => (c < 0.5 ? mix('#dc4f38', '#e8b257', clamp(c, 0, 1) * 2) : mix('#e8b257', '#5cc0ae', clamp(c, 0, 1) * 2 - 1));
  // the ball of crystal two stones turn on, r = its light's reach (the ball is about half as big)
  A.heart = (x, y, r, calm, t) => { const n = Math.round(clamp(calm, 0, 1) * 8), col = A.calmCol(n / 8), k = 0.75 + 0.25 * Math.sin(t * (4 - calm * 2.4)); A.glow(x, y, r * 1.9, col, 0.34 * k); at(x, y, 0, r / 50, () => pic('joint' + n, [-40, -40, 40, 40], c => {
    DPEN.skin(c, DPEN.shape(oval(0, 0, 33, 33, 13, rng(4), 0.05)), '#5d6862', { seed: 6, scale: 0, cool: '#1f2826', warm: '#eef0d6', w: 2 }); const P = DPEN.shape(oval(1, -1, 23, 23, 9).map(p => [...p, 1])), ink = ink_(col), g = c.createRadialGradient(7, -9, 1, 0, 0, 25); g.addColorStop(0, mix(col, '#fffbe6', 0.75)); g.addColorStop(0.45, mix(col, '#fff4d0', 0.15)); g.addColorStop(1, mix(col, '#2a2230', 0.42)); c.fillStyle = g; P.on(c); c.fill();
    const L = []; for (let i = 0; i < 9; i++) { const a = i / 9 * TAU, b = (i + 0.5) / 9 * TAU; L.push([1 + Math.cos(a) * 23, -1 + Math.sin(a) * 23, 4 + Math.cos(b) * 11, -4 + Math.sin(b) * 11, 1 + Math.cos(a + TAU / 9) * 23, -1 + Math.sin(a + TAU / 9) * 23]); L.push([4 + Math.cos(b) * 11, -4 + Math.sin(b) * 11, 4 + Math.cos(b + TAU / 9) * 11, -4 + Math.sin(b + TAU / 9) * 11]); } Quill.lines(c, L, 0.9, a_(ink, 0.6), { wob: 0.1 }); Quill.ink(c, P, 1.8, ink, { wob: 0.15 }); Quill.lines(c, [[3, -11, 10, -8]], 2.2, '#fffdf0', { wob: 0 }); }, 2)); };

  const fing = (i, v) => pic('fing' + i + v, [-36, -80, 36, 16], c => A.stone(c, i === 0 ? [[-24, 8], [-27, -44], [-16, -62], [15, -64], [26, -46], [24, 8]] : i === 1 ? [[-22, 8], [-24, -40], [-14, -54], [14, -56], [23, -40], [22, 8]] : [[-20, 8], [-21, -30], [-9, -56], [9, -58], [20, -32], [20, 8]], 120 + i * 3 + v * 11, { moss: v & 1 && i === 0 ? 0.2 : 0, rune: i === 0 ? [[0, -26, 8, v]] : null }), 1.5);
  const palm = () => pic('palm', [-112, -116, 120, 110], c => { A.bunch(c, 66, 82, 34, G_.teal, 4, { n: 4, stone: 0 }); A.stone(c, [[-88, 74], [-98, -30], [-78, -88], [-22, -100], [44, -98], [88, -70], [94, 10], [72, 84], [-20, 94]], 131, { moss: 0.3, rune: [[-4, -8, 30, 2]] }); });
  // a finger: three stones on two joints, bent by k (0 straight .. 1 closed)
  const finger = (x, y, a, k, s, v, calm, t) => { ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.scale(s, s); for (const top of [0, 1]) { ctx.save(); for (let i = 0; i < 3; i++) { ctx.rotate(k * [0.75, 1.25, 1.05][i]); if (top) A.heart(0, 0, [21, 18, 16][i], calm, t); else fing(i, v); ctx.translate(0, [-58, -50, 0][i]); } ctx.restore(); } ctx.restore(); };
  A.golemHand = (x, y, s, t, o = {}) => at(x, y, o.ang || 0, s, () => {
    if (o.flip) ctx.scale(-1, 1); const calm = o.calm === undefined ? 1 : o.calm, k = 1 - (o.open === undefined ? 1 : o.open);
    if (o.arm !== 0) { pic('arm', [-110, 78, 84, 330], c => { c.save(); c.translate(-48, 214); c.rotate(-1.25); A.bunch(c, 0, 0, 70, G_.teal, 8, { n: 5, stone: 0 }); c.restore(); A.stone(c, [[-52, 96], [-66, 190], [-58, 310], [54, 316], [66, 196], [50, 98]], 141, { moss: 0.2, rune: [[-2, 190, 22, 1]] }); }); A.heart(0, 92, 52, calm, t); }
    finger(-104, 20, -1.0 + k * 0.5, k * 0.7, 0.95, 4, calm, t); palm();
    [[-66, -86, -0.2, 1], [-20, -100, -0.05, 1.08], [30, -98, 0.08, 1.04], [74, -72, 0.26, 0.88]].forEach(([fx, fy, a, z], i) => finger(fx, fy, a * (1 - k), k, z, i, calm, t));
  });
  const golemEye = n => pic('geye' + n, [-24, -22, 24, 22], c => { const col = A.calmCol(n / 8), P = DPEN.shape(oval(0, 0, 20, 17, 12)), ink = ink_(col), g = c.createRadialGradient(3, -4, 1, 0, 0, 20); g.addColorStop(0, '#fffdf0'); g.addColorStop(0.4, mix(col, '#fff8e0', 0.6)); g.addColorStop(1, mix(col, '#2a2a30', 0.12)); c.fillStyle = g; P.on(c); c.fill(); const L = []; for (let i = 0; i < 18; i++) { const a = i / 18 * TAU; L.push([Math.cos(a) * 11, Math.sin(a) * 9, Math.cos(a) * 18, Math.sin(a) * 15]); } Quill.lines(c, L, 0.8, a_(ink, 0.45), { wob: 0.1 }); Quill.ink(c, P, 1.8, ink, { wob: 0.15 }); }, 2.4);
  A.golemHead = (x, y, s, t, o = {}) => at(x, y, o.ang || 0, s, () => {
    const calm = o.calm === undefined ? 1 : o.calm, sl = o.sleep || 0, op = o.open || 0, look = o.look || [0, 0], n = Math.round(clamp(calm, 0, 1) * 8), eyeC = A.calmCol(n / 8), blink = Math.max(o.blink || 0, sl * 0.88), mood = o.mood || (calm > 0.6 ? 'kind' : 'cross'), arc = (c, X, Y, r, a0, a1, w) => { c.lineCap = 'round'; for (const [lw, col] of [[w + 4, '#26302f'], [w, eyeC], [w * 0.4, '#fbfff0']]) { c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); c.arc(X, Y, r, a0, a1); c.stroke(); } };
    if (op > 0.02) pic('mouth', [-90, 10, 90, 120], c => { const P = DPEN.shape(oval(0, 62, 82, 50, 14)), g = c.createLinearGradient(0, 60, 0, 110); g.addColorStop(0, '#141a1a'); g.addColorStop(1, '#33403d'); c.fillStyle = g; P.on(c); c.fill(); Quill.ink(c, P, 2, '#1a2020'); });
    ctx.save(); ctx.translate(0, op * 30); pic('jaw', [-124, -34, 124, 134], c => { for (let i = 0; i < 6; i++) A.crystal(c, -55 + i * 22, 66, 20 + (i * 7 % 9), 0, '#c6ded6', i + 3); A.stone(c, [[-112, -24], [-114, 52], [-76, 106], [0, 124], [76, 106], [114, 52], [112, -24], [88, -24], [80, 60], [-80, 60], [-88, -24]], 161, { round: 0.12 }); }); ctx.restore();
    if (op > 0.05) A.glow(0, 62 + op * 10, 50 + op * 40, eyeC, 0.1 + op * 0.25);
    pic('skull', [-150, -214, 150, 84], c => {
      A.bunch(c, -70, -96, 92, G_.teal, 21, { n: 6, lean: -0.35, stone: 0 }); A.bunch(c, 66, -100, 104, G_.teal, 23, { n: 6, lean: 0.3, stone: 0 }); A.bunch(c, 0, -114, 84, G_.ice, 22, { n: 5, stone: 0 });
      A.stone(c, [[-120, -30], [-112, 26], [-86, 48], [-74, -34]].reverse(), 151, { rune: [[-98, 4, 10, 1]] }); A.stone(c, [[120, -30], [112, 26], [86, 48], [74, -34]], 152, { rune: [[98, 4, 10, 1]] });
      A.stone(c, [[-108, -60], [-86, -116], [-30, -134], [32, -134], [88, -114], [108, -58], [98, 26], [66, 62], [0, 72], [-68, 60], [-98, 24]], 153, { moss: 0.5, round: 0.26, rune: [[0, -88, 17, 2]] });
      // deep sockets, a nose like a standing stone
      for (const q of [-1, 1]) { const P = DPEN.shape(oval(q * 46, -13, 36, 25, 13, rng(q + 5), 0.05)); Quill.fill(c, P, '#1d2524'); Quill.hatch(c, [q * 46 - 44, -46, 88, 26], { gap: 3, len: 10, w: 1, col: '#26302f', a: 0.7, dens: 0.7, seed: q + 3 }); Quill.ink(c, P, 2.4, '#1a2020', { wob: 0.4, seed: q + 4 }); Quill.lines(c, [[q * 46 - 26, 8, q * 46, 14, q * 46 + 28, 5]], 2.2, 'rgba(240,242,214,0.5)', { smooth: true, a: 0.4, b: 0.4 }); }
      A.stone(c, [[-15, -34], [15, -34], [24, 26], [0, 38], [-24, 26]], 155, { round: 0.3 });
    });
    // the eyes: lamps in the sockets with a lid of stone
    if (mood === 'happy') { const c = raw(); c.save(); for (const q of [-1, 1]) arc(c, q * 46, -2, 18, Math.PI + 0.3, TAU - 0.3, 7); c.lineCap = 'round'; for (const [w, col] of [[7, '#26302f'], [2.6, eyeC]]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.arc(0, 22, 35, 0.6, Math.PI - 0.6); c.stroke(); } c.restore(); }
    for (const q of [-1, 1]) { const ex = q * 46 + look[0] * 6, ey = -13 + look[1] * 5; if (blink < 0.95 && mood !== 'happy') { A.glow(ex, ey, 40, eyeC, 0.35 * (1 - blink)); ctx.save(); ctx.beginPath(); ctx.rect(ex - 40, ey - 22 + blink * 38, 80, 60); ctx.clip(); at(ex, ey, 0, 1, () => golemEye(n)); const c = raw(); c.fillStyle = '#1c2a2a'; c.beginPath(); c.ellipse(ex + look[0] * 5, ey + look[1] * 4, 6.5, 9, 0, 0, TAU); c.fill(); c.fillStyle = '#fffef4'; c.beginPath(); c.arc(ex + look[0] * 5 + 2.6, ey + look[1] * 4 - 4, 2.4, 0, TAU); c.fill(); ctx.restore(); }
      if (sl > 0.3) { const c = raw(); c.save(); c.globalAlpha *= clamp((sl - 0.3) * 2, 0, 1); arc(c, q * 46, -20, 18, 0.35, Math.PI - 0.35, 3); c.restore(); } }
    const br = mood === 'happy' ? -0.16 : mood === 'cross' ? 0.3 : mood === 'sad' ? -0.24 : mood === 'wow' ? 0 : -0.06, up = mood === 'wow' ? -14 : mood === 'happy' ? -10 : mood === 'cross' ? 5 : 0;
    for (const q of [-1, 1]) at(q * 47, -44 + up + blink * 10, -br * q, 1, () => { ctx.scale(q, 1); pic('brow', [-52, -26, 52, 24], c => A.stone(c, [[-42, -10], [34, -14], [45, 0], [36, 15], [-38, 12]], 157, { moss: 0.35, round: 0.3 })); });
  });
})();
