/* Pip & Bo - World 15 kit: planets, stations, satellites and rocks that Orbit Outpost's levels share, drawn with pen and
   brush (js/quill.js; redrawn Dec 2026). Think of the plates in an old book about space travel: gouache in broken colours,
   planets shaded with engraver's lines, machines with every seam and bolt.
     SPACE.globe(o)              a planet as a picture: worked out pixel by pixel on a real ball, laid on in ragged washes, its
                                 shadow engraved. o: { w, h (picture size), cx, cy, r (the ball in it), kind (SPACE.KINDS),
                                 seed, rot, tilt, zoom (finer land), sun: [x, y, z], res, air: '#rrggbb' (glow round it),
                                 pit: craters (kind 'moon' has some by itself), pen: 0..1 how strong the lines are }
     SPACE.sky(c, w, h, R, o)    a night sky with a river of gas and stars. o: { top, mid, bot, gas: [colours], dust, stars }
     SPACE.hull / foil / truss / tubes / window / glass / cell / dish      parts of stations, painted on any canvas
     SPACE.sat(c, kind, on)      a satellite, 0, 0 in its middle, asleep or awake
     SPACE.rock(c, r, seed, pal) an asteroid      SPACE.comet(c, r)   its icy head      SPACE.plate(c, w, h, seed)  torn hull
     SPACE.crystal(c, x, y, l, w, a, col)          one crystal of ice or stone, growing from (x, y) along the angle a
     SPACE.grip(c) SPACE.socket(c, live)           a handrail, a power socket
     SPACE.bleep(c, t)           the tow robot (drawn live)
     SPACE.zap(x0, y0, x1, y1, k)  lightning along a cable      SPACE.flame(g, x, y, a, l, w, t)  an engine's fire (live)
     SPACE.boom(x, y, k)  SPACE.smoke(x, y, n, tone, size)  SPACE.waft({..})   explosions, clouds and single puffs, drawn with
                                 the pen (the soft ones of js/fx.js look like blots in a drawn picture). tone: fire, smoke,
                                 steam, sand. A level draws them with SPACE.puffs() in its top layer
     SPACE.sun (0..1)            how far the sun has come up in the scene 'orbit'
   All painters are written with the bare pen (Quill.pens): the colours are taken as they are.
   World 15 uses nothing of other worlds' files: the painters in the background load only its own (js/painters.js).
   Scenes: 'orbit' (15-1): the night side of a blue planet, and a sunrise. */
'use strict';

const SPACE = {
  sun: 0, INK: '#1c1a20',
  // a layer of a backdrop with this much air in front of it, its colours taken as they are
  at(air, fn) { return (c, w, h, R, p) => { const a = Quill.air, u = Quill.pure; Quill.air = air; Quill.pure = true; try { fn(c, w, h, R, p); } finally { Quill.air = a; Quill.pure = u; } }; },
  // ---------- noise on a ball
  n3(x, y, z, s = 0) {
    const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z), h = (a, b, c) => { let q = Math.imul(a, 374761393) + Math.imul(b, 668265263) + Math.imul(c, 2147483647 - 1013) + Math.imul(s, 1274126177) | 0; q = Math.imul(q ^ (q >>> 13), 1274126177); return ((q ^ (q >>> 16)) >>> 0) / 4294967296; };
    let u = x - X, v = y - Y, w = z - Z; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); w = w * w * (3 - 2 * w);
    const L = (a, b, t) => a + (b - a) * t; return L(L(L(h(X, Y, Z), h(X + 1, Y, Z), u), L(h(X, Y + 1, Z), h(X + 1, Y + 1, Z), u), v), L(L(h(X, Y, Z + 1), h(X + 1, Y, Z + 1), u), L(h(X, Y + 1, Z + 1), h(X + 1, Y + 1, Z + 1), u), v), w);
  },
  fbm(x, y, z, o, s) { let a = 0.5, v = 0, t = 0; for (let i = 0; i < o; i++) { v += a * this.n3(x, y, z, s + i); t += a; x *= 2.03; y *= 2.03; z *= 2.03; a *= 0.52; } return v / t; },
  ss: (a, b, x) => { const u = clamp((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); },
  // each kind: (x, y, z on the ball, seed) -> [r, g, b, glow] (0..255; glow = its own light: lava, cities)
  KINDS: {
    earth(x, y, z, s, S, lat) { // seas, woods, dry land and bare hills, a pen line along every coast, clouds with a lit and a shaded side; towns are many small lights (larger ones read as signs written on the ground)
      const h = S.fbm(x * 2.1 + 3, y * 2.1, z * 2.1, 6, s), land = S.ss(0.52, 0.53, h), wet = S.fbm(x * 3.3, y * 3.3 + 9, z * 3.3, 4, s + 20), cap = S.ss(0.8, 0.88, Math.abs(lat) + (h - 0.5) * 0.4), deep = S.ss(0.36, 0.52, h), T = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
      let p = T(T([24, 56, 96], [44, 112, 138], deep), [116, 172, 168], S.ss(0.497, 0.522, h) * 0.7); if (land > 0) { let g = T([82, 108, 62], [190, 156, 96], S.ss(0.44, 0.56, wet)); const hill = S.ss(0.6, 0.66, h + (S.n3(x * 19, y * 19, z * 19, s + 31) - 0.5) * 0.09); g = T(g, [122, 88, 62], hill * 0.8); g = T(g, [226, 212, 184], S.ss(0.68, 0.72, h)); const m = (S.n3(x * 34, y * 34, z * 34, s + 33) - 0.5) * 34; p = T(p, [g[0] + m, g[1] + m, g[2] + m * 0.8], land); } const coast = 1 - S.ss(0.0012, 0.0055, Math.abs(h - 0.5255)); p = T(p, [34, 34, 42], coast * 0.62); p = T(p, [236, 232, 220], cap);
      const w = S.fbm(x * 1.4 + 7, y * 2.6, z * 1.4, 3, s + 40), C = (dx, dy) => S.fbm(x * 2.6 + w * 2.2 + dx, y * 5 + w + dy, z * 2.6, 6, s + 50), c0 = C(0, 0), cl = S.ss(0.55, 0.585, c0); let glow = 1; if (cl > 0) { const li = S.ss(-0.035, 0.03, c0 - C(0.09, -0.16)); p = T(p, T([158, 170, 182], [246, 240, 224], li), cl * (0.62 + 0.36 * S.ss(0.57, 0.66, c0))); glow = 1 - cl * 0.7; } else if (c0 > 0.515) p = T(p, [26, 44, 66], S.ss(0.515, 0.55, c0) * 0.28);
      const city = land * (1 - cap) * S.ss(0.6, 0.78, S.n3(x * 118, y * 118, z * 118, s + 70)) * S.ss(0.44, 0.62, S.fbm(x * 9, y * 9, z * 9, 3, s + 80)); return [p[0], p[1], p[2], city * glow];
    },
    gas(x, y, z, s, S) { const w = S.fbm(x * 2, y * 5, z * 2, 4, s), l = y * 7 + (w - 0.5) * 2.4, k = 0.5 + 0.5 * Math.sin(l * 2.1 + s), q = 0.5 + 0.5 * Math.sin(l * 5.3 + s * 3); return [186 + k * 40 - q * 26, 136 + k * 62 - q * 24, 98 + k * 56 - q * 12, 0]; },
    moon(x, y, z, s, S) { const h = S.fbm(x * 3, y * 3, z * 3, 5, s), sea = S.ss(0.42, 0.52, S.fbm(x * 1.5 + 4, y * 1.5, z * 1.5, 3, s + 9)); const v = 124 + h * 96 - sea * 46; return [v * 1.02, v * 0.985, v * 0.92, 0]; },
  },
  globe(o) {
    const q = Object.assign({ w: 200, h: 200, cx: 100, cy: 100, r: 90, kind: 'earth', seed: 3, rot: 0, tilt: 0.3, sun: [0.55, -0.5, 0.65], res: 1, air: '#8fc4e0', airR: 0.05, amb: 0.03, zoom: 1, pen: 1 }, o), W0 = Math.ceil(q.w * q.res), H0 = Math.ceil(q.h * q.res), cv = document.createElement('canvas'); cv.width = W0; cv.height = H0;
    const c = cv.getContext('2d'), im = c.createImageData(W0, H0), D = im.data, f = this.KINDS[q.kind], l = Math.hypot(...q.sun), S = q.sun.map(v => v / l), [sx, sy, sz] = S, a = [1, 3, 5].map(i => parseInt(q.air.slice(i, i + 2), 16)), cr = Math.cos(q.rot), sr = Math.sin(q.rot), ct = Math.cos(q.tilt), st = Math.sin(q.tilt), n2 = QForm.n2.bind(QForm), T0 = 6;
    for (let j = 0; j < H0; j++) for (let i = 0; i < W0; i++) {
      const X0 = i / q.res, Y0 = j / q.res, x = (X0 - q.cx) / q.r, y = (Y0 - q.cy) / q.r, d = x * x + y * y, k = (j * W0 + i) * 4;
      if (d < 1) {
        const z = Math.sqrt(1 - d), x1 = x * ct + y * st, y1 = -x * st + y * ct, X = x1 * cr + z * sr, Z = -x1 * sr + z * cr, lam = x * sx + y * sy + z * sz, day = this.ss(-0.14, 0.3, lam), p = f(X * q.zoom, y1 * q.zoom, Z * q.zoom, q.seed, this, q.zoom > 1 ? 0 : y1);
        // the light is laid on in a few tones with ragged borders, as with a brush
        const N = (n2(X0 * 0.055 + Y0 * 0.03 + 9, Y0 * 0.1 - X0 * 0.02) - 0.5) * 0.9 + (n2(X0 * 0.21, Y0 * 0.34 + 5) - 0.5) * 0.5, L0 = q.amb + day * (0.34 + 0.66 * Math.max(0, lam)), t = clamp(L0 * T0 + N * clamp(L0 * 4, 0, 1), 0, T0), b = Math.floor(t), e = this.ss(0.3, 0.7, t - b), li = (b + e) / T0 * 0.75 + L0 * 0.25, rim = Math.pow(1 - z, 3.4), ar = Math.min(1, rim * (0.12 + day * 0.7)), glow = (1 - day) * p[3], dk = (1 - li) * 0.3;
        for (let n = 0; n < 3; n++) { let v = p[n] * (0.1 + li * 0.94); v += ([26, 30, 46][n] - v) * dk; v += ([255, 242, 214][n] - v) * 0.1 * li; v += (a[n] - v) * ar; D[k + n] = Math.min(255, v + glow * [246, 186, 92][n]); } D[k + 3] = Math.max(200, Math.min(255, (1 - Math.sqrt(d)) * q.r * q.res * 255));
      } else { const e = Math.sqrt(d) - 1, g = Math.exp(-e / q.airR) * (0.08 + 0.7 * this.ss(-0.35, 0.5, (x * sx + y * sy) / Math.sqrt(d) * 0.94 + 0.1)) * (0.8 + 0.4 * n2(X0 * 0.09, Y0 * 0.16)); D[k] = a[0]; D[k + 1] = a[1]; D[k + 2] = a[2]; D[k + 3] = 190 * g; }
    }
    c.putImageData(im, 0, 0); if (q.pen) { c.scale(q.res, q.res); this.engrave(c, q, S); } return cv;
  },
  // the pen on a ball: rings round the light, closer and heavier the darker it gets, crossed where it is darkest; craters; its edge
  engrave(c, q, S) {
    const R = Brush.rng(q.seed * 13 + 7), [sx, sy, sz] = S, r = q.r, ink = this.INK, big = clamp(r / 90, 0.35, 1.5), gap = clamp(2.1 + r * 0.011, 2.2, 4), len = clamp(r * 0.16, 7, 26), k = Math.hypot(sx, sy) || 1, U = [-sy / k, sx / k, 0], V = [sy * U[2] - sz * U[1], sz * U[0] - sx * U[2], sx * U[1] - sy * U[0]], x0 = (0 - q.cx) / r, x1 = (q.w - q.cx) / r, y0 = (0 - q.cy) / r, y1 = (q.h - q.cy) / r, m = 0.02;
    const at = (th, ps) => { const a = Math.cos(th), b = Math.sin(th), u = Math.cos(ps) * b, v = Math.sin(ps) * b; return [a * sx + u * U[0] + v * V[0], a * sy + u * U[1] + v * V[1], a * sz + u * U[2] + v * V[2]]; }, sees = p => p[2] > 0.05 && p[0] > x0 - m && p[0] < x1 + m && p[1] > y0 - m && p[1] < y1 + m, xy = p => [q.cx + p[0] * r, q.cy + p[1] * r];
    const dens = lam => clamp((0.5 - lam) * 1.5, 0, 1) * clamp((lam + 0.42) * 3.4, 0, 1), A = [], B = [], C0 = [];
    for (let th = 0.9; th < 2.05; th += gap / r) { const lam = Math.cos(th), d = dens(lam); if (d < 0.03) continue; const n = Math.max(3, Math.ceil(6.283 * Math.sin(th) * r / len)), off = R(0, 6.28); for (let i = 0; i < n; i++) { if (R() > d * 1.35) continue; const p0 = off + i / n * 6.283, w = 6.283 / n * R(0.45, 1.05), P = [0, 0.33, 0.67, 1].map(u => at(th + R(-0.1, 0.1) * gap / r, p0 + w * u)); if (P.every(sees)) A.push(P.flatMap(xy)); } }
    // the second set runs away from the light
    for (let ps = 0; ps < 6.283; ps += gap * 1.25 / r) for (let th = 1.36; th < 1.95; th += len * 0.8 / r) { const lam = Math.cos(th), d = dens(lam) - 0.55; if (d < 0 || R() > d * 2.2) continue; const w = len * R(0.5, 0.9) / r, P = [0, 0.5, 1].map(u => at(th + w * u, ps)); if (P.every(sees)) B.push(P.flatMap(xy)); }
    c.save(); c.globalAlpha = q.pen; Quill.lines(c, A, 0.8 * big + 0.25, rgbaOf(ink, 0.5), { wob: 0.15, seed: q.seed, a: 0.3, b: 0.5 }); Quill.lines(c, B, 0.7 * big + 0.2, rgbaOf(ink, 0.42), { wob: 0.15, seed: q.seed + 3, a: 0.3, b: 0.5 });
    // craters lie flatter the nearer they are to the edge
    const n = q.pit === undefined ? (q.kind === 'moon' ? Math.round(clamp(r * 0.7, 9, 60)) : 0) : q.pit; for (let i = 0; i < n; i++) {
      const X = R(Math.max(-1, x0), Math.min(1, x1)), Y = R(Math.max(-1, y0), Math.min(1, y1)), d = X * X + Y * Y; if (d > 0.93) continue; const z = Math.sqrt(1 - d), lam = X * sx + Y * sy + z * sz; if (lam < -0.12) continue; const s = r * Math.pow(R(0.1, 1), 2.6) * (q.pitR || 0.17) + r * 0.012 + 0.5, [px, py] = xy([X, Y, z]), an = Math.atan2(Y, X), li = clamp(lam * 1.4 + 0.2, 0.15, 1); this.pit(c, px, py, s, z, an, Math.atan2(sy, sx), li, q.pitCol);
    }
    // its edge: a fine line, heavier away from the light
    const E = []; for (let i = 0; i <= 90; i++) { const an = i / 90 * 6.2832, X = q.cx + Math.cos(an) * r, Y = q.cy + Math.sin(an) * r; if (X < -8 || X > q.w + 8 || Y < -8 || Y > q.h + 8) { if (E.length && E[E.length - 1].length) E.push([]); continue; } if (!E.length) E.push([]); E[E.length - 1].push(X, Y); } for (const e of E) if (e.length > 4) Quill.line(c, e, clamp(r * 0.013, 0.7, 1.7), rgbaOf(ink, 0.55), { wob: 0.3, seed: q.seed + 9, a: 0.04, b: 0.04 }); c.restore();
  },
  // one crater: s its radius, sq how flat it is seen, an which way it is squeezed, la where the light comes from, li how much of it
  pit(c, x, y, s, sq, an, la, li, col) {
    const ink = this.INK; c.save(); c.translate(x, y); c.rotate(an); c.scale(Math.max(0.22, sq), 1); c.rotate(-an); const dx = Math.cos(la), dy = Math.sin(la); c.fillStyle = rgbaOf(col || '#4b4850', 0.34 + 0.2 * (1 - li)); c.beginPath(); c.arc(0, 0, s, 0, 6.3); c.fill();
    c.save(); c.beginPath(); c.arc(0, 0, s, 0, 6.3); c.clip(); c.fillStyle = rgbaOf(ink, 0.42); c.beginPath(); c.arc(0, 0, s, 0, 6.3); c.arc(-dx * s * 0.42, -dy * s * 0.42, s * 0.98, 6.3, 0, true); c.fill('evenodd'); c.fillStyle = `rgba(250,240,214,${0.5 * li})`; c.beginPath(); c.arc(0, 0, s, 0, 6.3); c.arc(dx * s * 0.3, dy * s * 0.3, s * 0.99, 6.3, 0, true); c.fill('evenodd'); if (s > 5) { c.fillStyle = rgbaOf(ink, 0.3); c.beginPath(); c.arc(-dx * s * 0.05, -dy * s * 0.05, s * 0.12, 0, 6.3); c.fill(); } c.restore();
    const arc = (a0, a1, w, cl, k = 1) => { const q = []; for (let i = 0; i <= 10; i++) { const a = a0 + (a1 - a0) * i / 10; q.push(Math.cos(a) * s * k, Math.sin(a) * s * k); } Quill.line(c, q, w, cl, { wob: Math.min(0.5, s * 0.03), a: 0.35, b: 0.35, seed: Math.round(x + y) & 255 }); }; const w = clamp(s * 0.14, 0.6, 1.8); arc(la - 1.7, la + 1.7, w * 1.1, rgbaOf(ink, 0.78)); arc(la + 1.8, la + 4.4, w * 0.6, rgbaOf(ink, 0.5)); arc(la + 2.1, la + 4.1, w * 0.9, `rgba(252,244,220,${0.7 * li})`, 1.1);
    if (s > 7) { const L = []; for (let i = 0; i < s * 0.9; i++) { const a = la + (i / (s * 0.9) - 0.5) * 2.6; L.push([Math.cos(a) * s * 0.95, Math.sin(a) * s * 0.95, Math.cos(a) * s * 0.62, Math.sin(a) * s * 0.62]); } Quill.lines(c, L, 0.7, rgbaOf(ink, 0.6), { wob: 0.1, a: 0, b: 0.6 }); } c.restore();
  },

  // ---------- the deep sky: a wash of ink blue, a river of gas laid on in ragged tones, stars put in with the pen
  sky(c, w, h, R, o = {}) {
    const T1 = k => k, stops = [[0, T1(o.top || '#0b0f1c')], [0.6, T1(o.mid || '#131f38')], [1, T1(o.bot || '#22405a')]], g = c.createLinearGradient(0, 0, w * 0.4, h); for (const [k, col] of stops) g.addColorStop(k, col); c.fillStyle = g; c.fillRect(0, 0, w, h); const at = u => (u < 0.6 ? qMix(stops[0][1], stops[1][1], u / 0.6) : qMix(stops[1][1], stops[2][1], (u - 0.6) / 0.4));
    // broad strokes of the wash
    const B0 = Quill.brush(c); for (let i = 0; i < 300; i++) { const x = R(-60, w + 60), y = R(-20, h + 20), u = clamp((x * 0.4 * w / (w * w) + y / h) / 1.16, 0, 1), k = R(); B0.dab(x, y, R(-0.62, -0.28), R(120, 330), R(0.08, 0.16), hexOf(k < 0.5 ? at(clamp(u + R(-0.24, 0.24), 0, 1)) : k < 0.72 ? qMix(at(u), '#6b7f96', 0.22) : qMix(at(u), '#07080f', 0.5)), R.int(1, 4), R(0.16, 0.42)); } B0.done();
    // the river of gas: how much of it is where, bent by noise, with dark lanes of dust in it
    const n2 = QForm.n2.bind(QForm), sd = R(0, 60), gas = (o.gas || ['#24465c', '#3d6a74', '#4d5a80', '#8a6256', '#33586a']).map(v => qRgba(hexOf(v))), fb = (x, y) => n2(x, y) * 0.5 + n2(x * 2.1 + 7, y * 2.1) * 0.28 + n2(x * 4.3, y * 4.3 + 3) * 0.15 + n2(x * 9, y * 9) * 0.07, mid = X => h * (0.62 - X / w * 0.5), wide = o.wide || 1;
    const V = (X, Y) => { const wx = (fb(X * 0.006 + sd, Y * 0.006) - 0.5) * 150, wy = (fb(X * 0.006, Y * 0.006 + sd) - 0.5) * 150, d = (Y + wy - mid(X)) / (120 * wide), e = Math.exp(-d * d), m = fb((X + wx) * 0.011 + sd, (Y + wy) * 0.013), lane = Math.exp(-Math.pow((Y + wy * 1.5 - mid(X) - 14) / 26, 2)) * (o.dust === 0 ? 0.35 : 0.8) * n2(X * 0.012 + 3, Y * 0.02 + sd); return clamp(e * (0.25 + m * 1.35) + (m - 0.55) * 0.5 - lane, 0, 1); }, hue = (X, Y) => clamp(fb(X * 0.004 + 21, Y * 0.005 + sd) * 1.9 - 0.45, 0, 0.999) * (gas.length - 1);
    const N = 0.5, W0 = Math.ceil(w * N), H0 = Math.ceil(h * N), cv = document.createElement('canvas'); cv.width = W0; cv.height = H0; const x2 = cv.getContext('2d'), im = x2.createImageData(W0, H0), D = im.data, colAt = (X, Y, v) => { const u = hue(X, Y), i = Math.floor(u), f = u - i, a = gas[i], b = gas[Math.min(gas.length - 1, i + 1)], lt = 0.55 + v * 0.75, wm = v * v * 0.35; return [0, 1, 2].map(n => Math.min(255, (a[n] + (b[n] - a[n]) * f) * lt + ([255, 226, 190][n] - 90) * wm)); };
    for (let j = 0, k = 0; j < H0; j++) for (let i = 0; i < W0; i++, k += 4) { const X = i / N, Y = j / N, v0 = V(X, Y); if (v0 < 0.02) continue; const t = v0 * 5 + (n2(X * 0.1 + Y * 0.05, Y * 0.16) - 0.5) * 1.3, b = Math.floor(Math.max(0, t)), v = clamp((b + this.ss(0.25, 0.75, t - b)) / 5, 0, 1) * 0.7 + v0 * 0.3, p = colAt(X, Y, v); D[k] = p[0]; D[k + 1] = p[1]; D[k + 2] = p[2]; D[k + 3] = 255 * clamp(v * 1.15, 0, 0.86); }
    x2.putImageData(im, 0, 0); const sm = c.imageSmoothingEnabled; c.imageSmoothingEnabled = true; c.drawImage(cv, 0, 0, w, h); c.imageSmoothingEnabled = sm;
    const B1 = Quill.brush(c); for (let i = 0; i < 620; i++) { const u = R(-0.05, 1.05), X = u * w, Y = mid(X) + (R() + R() - 1) * 210 * wide, v = V(X, Y); if (v < 0.12) continue; const p = colAt(X, Y, clamp(v + R(-0.25, 0.3), 0, 1)), a = -0.5 + (fb(X * 0.007 + 5, Y * 0.007) - 0.5) * 5; B1.dab(X, Y, a, R(16, 70), R(0.14, 0.3), '#' + p.map(n => Math.round(n).toString(16).padStart(2, '0')).join(''), R.int(1, 4), R(0.2, 0.5) * Math.min(1, v * 2)); } B1.done();
    // stars: dots of white, never quite round; the bright ones with a pen's cross of light
    for (let i = 0; i < (o.stars || 620); i++) { const band = i % 3 === 0, u = R(), x = band ? u * w : R(0, w), y = band ? mid(x) + (R() + R() - 1) * 110 : R(0, h), r = Math.pow(R(), 5) * 1.35 + 0.35; c.fillStyle = Brush.a(R.pick(['#fff8ea', '#dfe6ee', '#ffe6bd', '#f4c8a2', '#cfe0e6']), R(0.35, 0.95)); c.beginPath(); c.ellipse(x, y, r, r * R(0.75, 1), R(0, 3), 0, 6.3); c.fill(); }
    for (let i = 0; i < 11; i++) { const x = R(0, w), y = R(0, h * 0.72), r = R(1.2, 2.3), col = R.pick(['#fff6e2', '#dbe8f0', '#ffdfae']), q = c.createRadialGradient(x, y, 0, x, y, r * 5); q.addColorStop(0, Brush.a(col, 0.34)); q.addColorStop(1, Brush.a(col, 0)); c.fillStyle = q; c.fillRect(x - r * 5, y - r * 5, r * 10, r * 10); this.star(c, x, y, r, col); }
  },
  // the morning sun: a disc of broken yellows, strokes of light round it
  disc(c) { const P = Quill.path(g => g.arc(0, 0, 27, 0, 6.2832)), R = Brush.rng(4), L = []; for (let i = 0; i < 54; i++) { const a = i / 54 * 6.2832 + R(-0.05, 0.05), r = R(31, 36), l = R(5, i % 3 ? 14 : 32); L.push([Math.cos(a) * r, Math.sin(a) * r, Math.cos(a) * (r + l), Math.sin(a) * (r + l)]); } Quill.lines(c, L, 1.5, 'rgba(255,238,200,0.55)', { a: 0.1, b: 0.9, wob: 0.2, seed: 3 }); Quill.fill(c, P, '#fbe6b4'); c.save(); P.on(c); c.clip(); Quill.dabs(c, [-27, -27, 54, 54], ['#fff6da', '#f3c777', '#fdeec4'], 26, { size: [14, 34], ang: -0.6, turn: 0.4, a: 0.5, seed: 5 }); c.restore(); Quill.ink(c, P, 1.1, 'rgba(150,84,40,0.7)', { seed: 2, wob: 0.2 }); },
  // a bright star: four tapering strokes and a dot
  star(c, x, y, r, col) { const L = []; for (const [dx, dy, l] of [[1, 0, 4.4], [-1, 0, 3.8], [0, 1, 4.8], [0, -1, 5.4], [0.7, 0.7, 1.9], [-0.7, 0.7, 1.7], [0.7, -0.7, 1.8], [-0.7, -0.7, 2]]) L.push([x, y, x + dx * r * l, y + dy * r * l]); Quill.lines(c, L, r * 0.6, Brush.a(col, 0.9), { a: 0, b: 1, wob: 0.05 }); c.fillStyle = '#fffaf0'; c.beginPath(); c.arc(x, y, r * 0.72, 0, 6.3); c.fill(); },

  // ---------- parts of machines
  metal(c, x0, y0, x1, y1, col = '#c9c4b6') { const g = c.createLinearGradient(x0, y0, x1, y1); g.addColorStop(0, Brush.lite(col, 0.2)); g.addColorStop(0.18, Brush.lite(col, 0.5)); g.addColorStop(0.42, col); g.addColorStop(0.78, Brush.dark(col, 0.42)); g.addColorStop(1, Brush.dark(col, 0.58)); return g; },
  // steel tubes, all of one size: [[x0, y0, x1, y1], ...], w thick. Ink on both sides, a shaded and a lit side
  tubes(c, list, w, col = '#a9a497', seed = 1, ink = 2) {
    const O = { a: 0, b: 0, wob: 0.12, seed }, dk = [], li = []; for (const [x0, y0, x1, y1] of list) { const l = Math.hypot(x1 - x0, y1 - y0) || 1, nx = -(y1 - y0) / l, ny = (x1 - x0) / l, s = nx * 0.53 - ny * 0.85 > 0 ? 1 : -1, off = k => [x0 + nx * s * w * k, y0 + ny * s * w * k, x1 + nx * s * w * k, y1 + ny * s * w * k]; dk.push(off(-0.27)); li.push(off(0.2)); }
    Quill.lines(c, list, w + ink, this.INK, O); Quill.lines(c, list, w, col, O); if (w > 1.8) { Quill.lines(c, dk, w * 0.46, hexOf(qMix(col, '#1e1b28', 0.5)), O); Quill.lines(c, li, Math.max(0.6, w * 0.24), hexOf(qMix(col, '#fff4d8', 0.62)), Object.assign({}, O, { wob: 0.25, seed: seed + 5 })); }
  },
  // a lattice girder, w wide, with a plate and a bolt where its members meet
  truss(c, x0, y0, x1, y1, w = 22, col = '#a9a497') {
    col = hexOf(col); const l = Math.hypot(x1 - x0, y1 - y0), n = Math.max(1, Math.round(l / w)), ux = (x1 - x0) / l, uy = (y1 - y0) / l, at = (u, v) => [x0 + ux * u - uy * v, y0 + uy * u + ux * v], k = clamp(w / 22, 0.55, 1.7), dim = hexOf(qMix(col, '#241f2c', 0.36)), D = [], V = [], H2 = w / 2, sd = Math.round(l + w);
    for (let i = 0; i <= n; i++) { const u = i / n * l; V.push([...at(u, -H2), ...at(u, H2)]); if (i < n) D.push(i & 1 ? [...at(u, H2), ...at(u + l / n, -H2)] : [...at(u, -H2), ...at(u + l / n, H2)]); }
    this.tubes(c, D, 1.9 * k, dim, sd, 1.7); this.tubes(c, V, 2.1 * k, col, sd + 1, 1.8); this.tubes(c, [[...at(-1, H2), ...at(l + 1, H2)], [...at(-1, -H2), ...at(l + 1, -H2)]], 3.7 * k, col, sd + 2, 2.2);
    const g = 3.1 * k, P = Quill.path(q => { for (let i = 0; i <= n; i++) for (const s of [-1, 1]) { const u = i / n * l, a = at(u - g, s * H2 - s * g * 0.2), b = at(u + g, s * H2 - s * g * 0.2), d = at(u + g * 0.55, s * (H2 - g * 1.5)), e = at(u - g * 0.55, s * (H2 - g * 1.5)); q.moveTo(...a); q.lineTo(...b); q.lineTo(...d); q.lineTo(...e); q.closePath(); } }); Quill.fill(c, P, hexOf(qMix(col, '#3a3440', 0.3))); Quill.ink(c, P, 0.8, this.INK, { seed: sd, wob: 0.1, over: 0 });
    c.fillStyle = this.INK; c.beginPath(); for (let i = 0; i <= n; i++) for (const s of [-1, 1]) { const [X, Y] = at(i / n * l, s * (H2 - g * 0.5)); c.moveTo(X + 0.9 * k, Y); c.arc(X, Y, 0.9 * k, 0, 6.3); } c.fill();
  },
  // a round module lying on its side (or standing: o.up). o: { col, stripe, seam: px between ribs, win: n windows, wr, lit, name }
  hull(c, x, y, w, h, o = {}) {
    const col = hexOf(o.col || '#c9c4b6'), up = !!o.up, m = Math.min(w, h), r = Math.min(o.r === undefined ? m * 0.18 : o.r, m / 2), sd = (o.seed || 3) * 7 + Math.round(w + h * 3), R = Brush.rng(sd), ink = this.INK, L = up ? h : w, D = up ? w : h, seam = o.seam || 46, P = Quill.path(g => g.roundRect(x, y, w, h, r)), at = (u, v) => (up ? [x + w - v, y + u] : [x + u, y + v]); // u along it, v from its lit side to its dark one
    const tone = v => hexOf(v < 0.2 ? qMix(col, '#fff6e0', 0.22 + v * 2.1) : v < 0.52 ? qMix(col, '#fff6e0', 0.64 - (v - 0.2) * 2) : v < 0.88 ? qMix(col, '#262330', (v - 0.52) * 1.7) : qMix(col, '#262330', 0.61 - (v - 0.88) * 1.6));
    Quill.fill(c, P, col); c.save(); P.on(c); c.clip(); const rows = Math.max(3, Math.ceil(D / 5)); for (let i = 0; i < rows; i++) { c.fillStyle = tone((i + 0.5) / rows); const [a, b] = at(0, D * (up ? (i + 1) : i) / rows); if (up) c.fillRect(a, y, D / rows + 0.7, h); else c.fillRect(x, b, w, D / rows + 0.7); }
    const box = [x, y, w, h], big = m > 24; const n = clamp(w * h / 210, 4, 260), B = Quill.brush(c, n > 7 ? box : null); for (let i = 0; i < n; i++) { const v = R(), u = R(-0.05, 1.05), [X, Y] = at(u * L, v * D), l = clamp(R(0.5, 1.3) * D * 0.6, 8, 62); B.dab(X, Y, (up ? 1.57 : 0) + R(-0.05, 0.05), l, R(0.1, 0.2), tone(clamp(v + R(-0.16, 0.16), 0, 1)), R.int(1, 4), R(0.3, 0.7)); } B.done();
    const seams = [], lips = [], rows2 = [], bolts = []; for (let k = 0; k * seam < L; k++) {
      const a = k * seam, b = Math.min(L, a + seam); if (k) { seams.push([...at(a, 0), ...at(a, D)]); lips.push([...at(a + 1.3, 0), ...at(a + 1.3, D * 0.7)]); if (big) for (let q = 5; q < D - 3; q += 8.5) bolts.push(at(a - 4, q)); }
      if (!big) continue; let v = 0; while (v < D) { const d = D * R(0.22, 0.5), e = Math.min(D, v + d), [X, Y] = at(a, up ? e : v), t = R(); c.fillStyle = t < 0.4 ? 'rgba(255,240,206,0.13)' : t < 0.75 ? 'rgba(44,42,62,0.13)' : 'rgba(150,104,70,0.1)'; if (up) c.fillRect(X, Y, e - v, b - a); else c.fillRect(X, Y, b - a, e - v); if (e < D - 5) { rows2.push([...at(a, e), ...at(b, e)]); if (R() < 0.6) for (let q = a + 8; q < b - 6; q += 8.5) bolts.push(at(q, e - 3.4)); } v = e; }
    }
    if (o.stripe) { const st = hexOf(o.stripe), a = D * 0.64, d = Math.max(3, D * 0.09), [X, Y] = at(0, up ? a + d : a); c.fillStyle = hexOf(qMix(st, '#262330', 0.16)); if (up) c.fillRect(X, y, d, h); else c.fillRect(x, Y, w, d); const S = [], N = []; for (let i = 0; i < L / 7; i++) { const u = R(0, L), v = a + R(0.1, 0.9) * d, l = R(4, 16); S.push([...at(u, v), ...at(u + l, v + R(-0.6, 0.6))]); if (i % 3 === 0) { const e = R.sign(); N.push([...at(u, a + (e > 0 ? d : 0)), ...at(u + R(1, 4), a + (e > 0 ? d - R(0.6, 2) : R(0.6, 2)))]); } } Quill.lines(c, S, Math.min(2.4, d * 0.3), Brush.a(hexOf(qMix(st, '#ffe6b8', 0.4)), 0.55), { wob: 0.1, seed: sd }); Quill.lines(c, N, 1.7, Brush.a(tone(0.66), 0.9), { wob: 0.3, seed: sd + 1 }); Quill.lines(c, [[...at(0, a), ...at(L, a)], [...at(0, a + d), ...at(L, a + d)]], 0.8, rgbaOf(ink, 0.7), { a: 0, b: 0, wob: 0.3, seed: sd }); }
    // hatches, grilles and pipes on the longer ones, clear of windows, stripe and name
    if (m > 58 && !o.plain) for (let u = seam * 0.5, i = 0; u < L - 18; u += seam, i++) {
      const t = R(), v = D * 0.85, [X, Y] = at(u, v); if (o.name && up) continue; if (t < 0.36) { const G = []; for (let k = 0; k < 5; k++) G.push(up ? [X - 6 + k * 3, Y - 9, X - 6 + k * 3, Y + 9] : [X - 9, Y - 6 + k * 3, X + 9, Y - 6 + k * 3]); const q = Quill.path(g => g.roundRect(X - (up ? 9 : 12), Y - (up ? 12 : 9), up ? 18 : 24, up ? 24 : 18, 2.5)); Quill.fill(c, q, hexOf(qMix(col, '#2a2630', 0.55))); Quill.lines(c, G, 1.5, ink, { wob: 0.1, seed: i }); Quill.ink(c, q, 1, ink, { seed: i, wob: 0.15 }); }
      else if (t < 0.62) { const q = Quill.path(g => g.roundRect(X - 11, Y - 7, 22, 14, 3)); Quill.fill(c, q, hexOf(qMix(col, '#5b4a3c', 0.4))); Quill.shade(c, q, ink, { a: 0.5, gap: 2.4, seed: i }); Quill.ink(c, q, 1, ink, { seed: i, wob: 0.15 }); Quill.lines(c, [[X - 4, Y, X + 4, Y]], 1.6, ink, {}); }
    }
    Quill.lines(c, rows2, 0.7, rgbaOf(ink, 0.45), { wob: 0.2, a: 0, b: 0, seed: sd + 2 }); Quill.lines(c, seams, big ? 1.1 : 0.8, rgbaOf(ink, 0.72), { wob: 0.2, a: 0, b: 0, seed: sd + 3 }); if (big) Quill.lines(c, lips, 0.9, 'rgba(255,246,222,0.5)', { wob: 0.2, seed: sd + 4 });
    c.fillStyle = rgbaOf(ink, 0.6); c.beginPath(); for (const [X, Y] of bolts) { c.moveTo(X + 0.9, Y); c.arc(X, Y, 0.9, 0, 6.3); } c.fill(); c.fillStyle = 'rgba(255,246,222,0.4)'; c.beginPath(); for (const [X, Y] of bolts) { c.moveTo(X + 1.1, Y - 0.8); c.arc(X + 0.6, Y - 0.8, 0.5, 0, 6.3); } c.fill();
    // where dust and pebbles have hit it
    if (big) for (let i = 0; i < w * h / 2600; i++) { const X = x + R(4, w - 4), Y = y + R(4, h - 4), s = R(0.7, 1.9); c.fillStyle = rgbaOf(ink, 0.5); c.beginPath(); c.ellipse(X, Y, s, s * 0.8, 0, 0, 6.3); c.fill(); const K = []; for (let k = 0; k < 4; k++) { const a = R(0, 6.28); K.push([X + Math.cos(a) * s, Y + Math.sin(a) * s, X + Math.cos(a) * s * 2.6, Y + Math.sin(a) * s * 2.6]); } Quill.lines(c, K, 0.5, rgbaOf(ink, 0.45), {}); }
    // its shadow: lines along it, crossed underneath; and round both ends
    const vOf = (X, Y) => (up ? (x + w - X) / w : (Y - y) / h), uOf = (X, Y) => (up ? Y - y : X - x), gp = clamp(m * 0.045, 1.9, 3.4), end = Math.min(L * 0.16, r * 0.9 + 6);
    Quill.hatch(c, box, { ang: up ? 1.57 : 0, gap: gp, len: clamp(m * 0.4, 6, 26), w: clamp(gp * 0.3, 0.5, 0.95), col: ink, a: 0.5, bow: 0.02, seed: sd + 5, dens: (X, Y) => clamp((vOf(X, Y) - 0.5) * 2.1, 0, 0.9) }); if (big) Quill.hatch(c, box, { ang: -0.95, gap: gp * 1.3, len: clamp(m * 0.2, 6, 17), w: 0.8, col: ink, a: 0.42, seed: sd + 6, dens: (X, Y) => Math.max(clamp((vOf(X, Y) - 0.74) * 3, 0, 0.8), clamp(1 - Math.min(uOf(X, Y), L - uOf(X, Y)) / end, 0, 0.75)) });
    if (o.name) { c.fillStyle = 'rgba(40,36,46,0.78)'; c.font = '900 ' + (o.nameSize || 13) + 'px Overlock, sans-serif'; if ('letterSpacing' in c) c.letterSpacing = '1.5px'; c.textAlign = 'left'; const tx = x + (o.nameX || 14), ty = y + (o.nameY || h * 0.6); c.fillText(o.name, tx, ty); const tw = c.measureText(o.name).width, K = []; for (let i = 0; i < tw / 6; i++) { const X = tx + R(0, tw), Y = ty - R(0, 0.75) * (o.nameSize || 13); K.push([X, Y, X + R(2, 7), Y + R(-1, 1)]); } Quill.lines(c, K, 0.9, Brush.a(tone(0.78), 0.8), { seed: sd }); if ('letterSpacing' in c) c.letterSpacing = '0px'; }
    c.restore(); Quill.ink(c, P, clamp(0.75 + Math.sqrt(m) * 0.13, 1, 2.3), ink, { seed: sd, wob: clamp(m * 0.008, 0.08, 0.3) });
    for (let i = 0; i < (o.win || 0); i++) this.window(c, ...at(L * (i + 0.5) / o.win, D * (up ? 0.5 : 0.36)), o.wr || 9, o.lit);
  },
  // a porthole: a bolted collar and the glass in it
  window(c, x, y, r, lit) {
    const P = Quill.path(g => g.arc(x, y, r + 3.2, 0, 6.2832)), ink = this.INK; Quill.fill(c, P, '#9b9486'); c.save(); P.on(c); c.clip(); c.fillStyle = '#d9d0ba'; c.beginPath(); c.arc(x + r * 0.16, y - r * 0.22, r + 3.2, 0, 6.3); c.fill(); c.fillStyle = '#6e685f'; c.beginPath(); c.arc(x, y, r + 1.2, 0, 6.3); c.fill(); c.restore(); Quill.ink(c, P, clamp(r * 0.13, 0.9, 1.8), ink, { seed: Math.round(x) & 63, wob: 0.15 });
    if (r > 7) { c.fillStyle = ink; c.beginPath(); for (let i = 0; i < 8; i++) { const a = i * 0.785 + 0.4, X = x + Math.cos(a) * (r + 2.1), Y = y + Math.sin(a) * (r + 2.1); c.moveTo(X + 0.7, Y); c.arc(X, Y, 0.7, 0, 6.3); } c.fill(); } c.save(); c.translate(x, y); this.glass(c, r, lit, Math.round(x * 3 + y)); c.restore();
  },
  // the pane alone, round 0, 0: dark with the sky in it, or somebody at home
  glass(c, r, lit, seed = 1) {
    const P = Quill.path(g => g.arc(0, 0, r, 0, 6.2832)), R = Brush.rng(seed + 3), ink = this.INK, b = [-r, -r, r * 2, r * 2]; Quill.fill(c, P, lit ? '#e3ae5e' : '#2b3342'); c.save(); P.on(c); c.clip(); Quill.dabs(c, b, lit ? ['#f6d48c', '#d6964a', '#ffe9b4'] : ['#3b4a5e', '#1e2430', '#33404f'], 9, { size: [r * 0.8, r * 1.7], ang: -0.7, turn: 0.3, a: 0.5, seed });
    if (lit) { c.fillStyle = 'rgba(255,244,208,0.75)'; c.beginPath(); c.arc(r * 0.2, -r * 0.35, r * 0.42, 0, 6.3); c.fill(); if (r > 8) { c.fillStyle = 'rgba(84,48,30,0.7)'; const k = R.int(0, 2); c.beginPath(); if (k === 0) { c.rect(-r, r * 0.42, r * 2, r); c.rect(-r * 0.5, r * 0.1, r * 0.22, r * 0.4); c.rect(-r * 0.1, r * 0.2, r * 0.16, r * 0.3); } else if (k === 1) { c.rect(-r * 0.62, r * 0.38, r * 0.5, r * 0.5); for (const a of [-2.3, -1.7, -1.1]) { c.moveTo(-r * 0.37, r * 0.4); c.lineTo(-r * 0.37 + Math.cos(a) * r * 0.6, r * 0.4 + Math.sin(a) * r * 0.6); c.lineTo(-r * 0.27, r * 0.4); } } else { c.rect(r * 0.1, -r, r * 0.06, r * 0.7); c.moveTo(r * 0.4, -r * 0.1); c.lineTo(r * 0.13, -r * 0.42); c.lineTo(-r * 0.14, -r * 0.1); c.rect(-r, r * 0.55, r * 2, r); } c.fill(); } }
    Quill.hatch(c, b, { ang: -0.95, gap: clamp(r * 0.2, 1.6, 3), len: r * 0.8, w: 0.6, col: lit ? '#6b3a20' : '#0f131c', a: 0.55, dens: (X, Y) => clamp(0.45 + (-X * 0.53 + Y * 0.85) / r * 0.6, 0, 0.9), seed }); const g = []; for (let i = 0; i <= 6; i++) { const a = -1.15 + i * 0.16; g.push(Math.cos(a) * r * 0.72, Math.sin(a) * r * 0.72); } Quill.line(c, g, Math.max(0.8, r * 0.14), lit ? 'rgba(255,252,234,0.9)' : 'rgba(214,226,232,0.75)', { a: 0.4, b: 0.4 }); c.restore(); Quill.ink(c, P, clamp(r * 0.1, 0.8, 1.5), ink, { seed, wob: 0.1 });
  },
  // gold foil, crumpled round something that must not get cold
  foil(c, x, y, w, h, seed = 1, cols) {
    const R = Brush.rng(seed + 20), base = (cols && hexOf(cols[0])) || '#b98a3f', ink = '#2c1c12', st = clamp(Math.min(w, h) / 5, 5, 13), nx = Math.max(2, Math.round(w / st)), ny = Math.max(2, Math.round(h / st)), G = []; for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) G.push([x + w * i / nx + (i && i < nx ? R(-0.42, 0.42) * st : R(-0.8, 0.8)), y + h * j / ny + (j && j < ny ? R(-0.42, 0.42) * st : R(-0.8, 0.8)), R()]);
    const at = (i, j) => G[j * (nx + 1) + i], CR = []; for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const a = at(i, j), b = at(i + 1, j), d = at(i + 1, j + 1), e = at(i, j + 1), f = R() < 0.5; for (const T3 of f ? [[a, b, d], [a, d, e]] : [[a, b, e], [b, d, e]]) { const sl = (T3[1][2] - T3[0][2]) * 0.5 - (T3[2][2] - T3[0][2]) * 0.8 + 0.1 - (j / ny - 0.4) * 0.3, col = hexOf(sl > 0 ? qMix(base, '#ffeab4', clamp(sl * 1.1, 0, 0.85)) : qMix(base, '#3c2218', clamp(-sl * 1.1, 0, 0.7))); c.fillStyle = col; c.strokeStyle = col; c.lineWidth = 0.7; c.beginPath(); for (const q of T3) c.lineTo(q[0], q[1]); c.closePath(); c.fill(); c.stroke(); } if (R() < 0.55) CR.push(f ? [a[0], a[1], d[0], d[1]] : [b[0], b[1], e[0], e[1]]); if (R() < 0.3) CR.push([a[0], a[1], b[0], b[1]]); }
    Quill.lines(c, CR, 0.7, rgbaOf(ink, 0.6), { seed, wob: 0.3 }); Quill.lines(c, CR.filter((q, i) => i % 3 === 0).map(q => [q[0] + 0.9, q[1] - 0.9, q[2] + 0.9, q[3] - 0.9]), 0.8, 'rgba(255,244,206,0.7)', { seed: seed + 1 });
    const P = Quill.path(g => { for (let i = 0; i <= nx; i++) { const q = at(i, 0); i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]); } for (let j = 1; j <= ny; j++) g.lineTo(at(nx, j)[0], at(nx, j)[1]); for (let i = nx - 1; i >= 0; i--) g.lineTo(at(i, ny)[0], at(i, ny)[1]); for (let j = ny - 1; j > 0; j--) g.lineTo(at(0, j)[0], at(0, j)[1]); g.closePath(); }); Quill.shade(c, P, ink, { seed, a: 0.4, k: 0.55 }); Quill.ink(c, P, 1.3, ink, { seed, wob: 0.3 });
  },
  cell(c, x, y, w, h, seed = 1, on = true) { // a sheet of solar cells in its frame
    const R = Brush.rng(seed * 5 + 2), ink = this.INK, base = on ? '#3a588a' : '#2c3444', nx = Math.max(2, Math.round(w / 13)), ny = Math.max(2, Math.round(h / 13)), cw = w / nx, ch = h / ny, F = Quill.path(g => g.rect(x - 1.8, y - 1.8, w + 3.6, h + 3.6)); Quill.fill(c, F, '#a08c62'); c.fillStyle = hexOf(qMix(base, '#10131f', 0.5)); c.fillRect(x, y, w, h);
    for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) { const u = (i + 0.5) / nx, v = (j + 0.5) / ny, t = (u - v) * 0.36 + R(-0.12, 0.12), col = t > 0 ? qMix(base, on ? '#9fc0d6' : '#6c7a8a', t * 1.3) : qMix(base, '#11131f', -t * 1.5); c.fillStyle = hexOf(col); c.fillRect(x + i * cw + 0.5, y + j * ch + 0.5, cw - 1, ch - 1); }
    c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); if (on) { const B = [], n = Math.round(h / 5); for (let i = 0; i < n; i++) { const v = i / n, X = x + w * (0.78 - v * 0.36); B.push([X - w * 0.13 + R(-2, 2), y + v * h, X + w * 0.13 + R(-3, 3), y + v * h - 1]); } Quill.lines(c, B, 3.4, 'rgba(226,238,236,0.2)', { seed, wob: 0.3 }); } Quill.dabs(c, [x, y, w, h], [hexOf(qMix(base, '#cfe0e4', 0.4)), '#161a28'], clamp(w * h / 420, 3, 26), { size: [10, 34], ang: -0.8, a: 0.22, seed });
    const G = [], F2 = []; for (let i = 1; i < nx; i++) G.push([x + i * cw, y, x + i * cw, y + h]); for (let j = 1; j < ny; j++) G.push([x, y + j * ch, x + w, y + j * ch]); for (let i = 0; i < nx; i++) F2.push([x + (i + 0.5) * cw, y, x + (i + 0.5) * cw, y + h]); Quill.lines(c, F2, 0.45, 'rgba(214,214,196,0.35)', { a: 0, b: 0, wob: 0.1, seed }); Quill.lines(c, G, 0.85, 'rgba(206,204,186,0.62)', { a: 0, b: 0, wob: 0.15, seed: seed + 1 }); Quill.hatch(c, [x, y, w, h], { ang: -0.95, gap: 3.2, len: 13, w: 0.7, col: ink, a: 0.5, seed, dens: (X, Y) => clamp((Y - y) / h - (X - x) / w * 0.7 + 0.12, 0, 0.75) }); c.restore();
    Quill.ink(c, Quill.path(g => g.rect(x, y, w, h)), 0.7, ink, { seed, wob: 0.1 }); Quill.ink(c, F, 1.3, ink, { seed, wob: 0.15 });
  },
  dish(c, r, ang = -0.6) { // an aerial that looks where `ang` points it, on its foot
    const ink = this.INK, T0 = -r * 0.08; c.save(); c.rotate(ang); this.tubes(c, [[0, 0, 0, r * 0.95]], r * 0.15 + 1, '#8c877c', 3); const b = Quill.path(g => { g.moveTo(-r, T0); g.bezierCurveTo(-r * 0.86, r * 0.5, -r * 0.36, r * 0.64, 0, r * 0.64); g.bezierCurveTo(r * 0.36, r * 0.64, r * 0.86, r * 0.5, r, T0); g.closePath(); }); Quill.fill(c, b, '#8f897d'); Quill.shade(c, b, ink, { a: 0.6, k: 0.75, seed: 4 }); Quill.ink(c, b, clamp(r * 0.05, 0.9, 1.7), ink, { seed: 3, wob: 0.15 });
    const e = Quill.path(g => g.ellipse(0, T0, r, r * 0.42, 0, 0, 6.2832)); Quill.fill(c, e, '#d9d2c0'); c.save(); e.on(c); c.clip(); c.fillStyle = '#aaa496'; c.beginPath(); c.ellipse(r * 0.16, T0 - r * 0.1, r * 0.92, r * 0.36, 0, 0, 6.3); c.fill(); Quill.dabs(c, [-r, T0 - r * 0.42, r * 2, r * 0.84], ['#efe8d4', '#8f897d', '#cfc7b4'], clamp(r / 2, 5, 22), { size: [r * 0.4, r * 0.9], ang: 0, turn: 0.2, a: 0.4, seed: 5 }); const L = []; for (let i = 0; i < 12; i++) { const a = i * 0.5236 + 0.2; L.push([Math.cos(a) * r * 0.14, T0 + r * 0.05 + Math.sin(a) * r * 0.06, Math.cos(a) * r, T0 + Math.sin(a) * r * 0.42]); } Quill.lines(c, L, 0.8, rgbaOf(ink, 0.5), { wob: 0.1, a: 0, b: 0.1 }); Quill.ink(c, Quill.path(g => g.ellipse(0, T0 + r * 0.02, r * 0.55, r * 0.22, 0, 0, 6.2832)), 0.7, rgbaOf(ink, 0.45), {}); Quill.hatch(c, [-r, T0 - r * 0.42, r * 2, r * 0.84], { ang: -0.6, gap: 2.4, len: r * 0.4, w: 0.7, col: ink, a: 0.5, dens: (X, Y) => clamp(0.35 + X / r * 0.5 - (Y - T0) / r * 1.2, 0, 0.8), seed: 7 }); c.restore();
    Quill.ink(c, e, clamp(r * 0.06, 1, 2), ink, { seed: 5, wob: 0.15 }); this.tubes(c, [[-r * 0.62, T0 + r * 0.08, 0, -r * 0.86], [r * 0.62, T0 + r * 0.08, 0, -r * 0.86], [0, T0 + r * 0.3, 0, -r * 0.86]], clamp(r * 0.04, 0.9, 1.7), '#bdb6a6', 8, 1.5); const k = Quill.path(g => { g.moveTo(-r * 0.1, -r * 0.9); g.lineTo(r * 0.1, -r * 0.9); g.lineTo(r * 0.15, -r * 0.68); g.lineTo(-r * 0.15, -r * 0.68); g.closePath(); }); Quill.fill(c, k, '#b5583a'); Quill.ink(c, k, 1, ink, { seed: 2, wob: 0.1 }); c.restore();
  },
  // a satellite with a face on its screen. kind 0: a box in gold foil, two wings. 1: a white drum, dish on top. 2: a ball with aerials
  sat(c, kind, on) {
    const ink = this.INK, tb = l => this.tubes(c, l, 3, '#a9a497', 5); this.tubes(c, [[-110, 0, 110, 0]], 4.6, '#8f897d', 7); tb([[-11, 30, -11, 46], [11, 30, 11, 46]]); // (a spar out to the sockets of 15-1, two legs for the handle under it)
    if (kind === 0) {
      for (const s of [-1, 1]) { tb([[s * 26, 0, s * 46, -13], [s * 26, 0, s * 46, 13], [s * 46, -20, s * 46, 20]]); for (let i = 0; i < 2; i++) this.cell(c, s > 0 ? 48 + i * 34 : -78 - i * 34, -24, 30, 48, 3 + i, on); }
      tb([[14, -36, 14, -58], [14, -58, 22, -64]]); this.foil(c, -27, -31, 54, 62, 4); this.hull(c, -31, -38, 62, 12, { r: 3, seam: 14 }); this.hull(c, -31, 27, 62, 12, { r: 3, seam: 14 }); c.save(); c.translate(-10, -50); this.dish(c, 15, -0.3); c.restore();
    }
    if (kind === 1) { for (const s of [-1, 1]) { tb([[s * 26, 0, s * 47, -11], [s * 26, 0, s * 47, 11]]); this.cell(c, s > 0 ? 48 : -108, -18, 60, 36, 9, on); } c.save(); c.translate(0, -58); this.dish(c, 24, -0.35); c.restore(); this.hull(c, -30, -40, 60, 80, { r: 11, seam: 26, stripe: '#b95f38', up: true, plain: true }); this.foil(c, -18, 38, 36, 13, 7); }
    if (kind === 2) {
      for (const s of [-1, 1]) { tb([[s * 34, 0, s * 52, s * 9]]); c.save(); c.translate(s * 68, 0); c.rotate(s * 0.5); this.cell(c, -20, -32, 40, 64, 12, on); c.restore(); } tb([2.2, 2.7, 0.44, 0.94].map(a => [Math.cos(a) * 32, Math.sin(a) * 32, Math.cos(a) * 60, Math.sin(a) * 60]));
      const P = Quill.path(g => g.arc(0, 0, 37, 0, 6.2832)), H = this.lit([-38, -38, 76, 76], 2, (X, Y) => { const d = X * X + Y * Y; if (d > 37 * 37) return -1; const z = Math.sqrt(37 * 37 - d) / 37; return clamp(0.16 + 0.84 * Math.max(0, X / 37 * 0.42 - Y / 37 * 0.62 + z * 0.62), 0, 1); }); c.save(); P.on(c); c.clip(); QForm.wash(c, H, ['#3c4a50', '#5e7277', '#8ba09f', '#b9c4bb', '#dcdccb', '#f3eeda'], { rag: 0.4, soft: 0.3 });
      const L = [-20, 0, 20].map(y => { const q = [], a = Math.sqrt(37 * 37 - y * y); for (let i = 0; i <= 12; i++) { const u = -1 + i / 6; q.push(u * a, y + Math.sqrt(1 - u * u) * 7); } return q; }); Quill.lines(c, L, 1, rgbaOf(ink, 0.6), { wob: 0.15, a: 0, b: 0 }); c.fillStyle = rgbaOf(ink, 0.55); for (const q of L) for (let i = 2; i < q.length - 2; i += 4) { c.beginPath(); c.arc(q[i], q[i + 1] - 3, 0.9, 0, 6.3); c.fill(); }
      Quill.hatch(c, [-38, -38, 76, 76], { ang: -0.95, gap: 2.8, len: 12, w: 0.8, col: ink, a: 0.55, dens: (X, Y) => { const v = H.at(X, Y); return v < 0 ? 0 : clamp((0.55 - v) * 2.4, 0, 0.9); }, seed: 6 }); c.restore(); Quill.ink(c, P, 1.9, ink, { seed: 4, wob: 0.2 });
    }
    // its face: a round-cornered tube, asleep or with a smile of phosphor on it
    const F = Quill.path(g => g.roundRect(-20, -15, 40, 28, 6)), G2 = Quill.path(g => g.roundRect(-16.6, -11.6, 33.2, 21.2, 5)); Quill.fill(c, F, '#8a8478'); Quill.shade(c, F, ink, { a: 0.5, gap: 2.2, seed: 3 }); Quill.ink(c, F, 1.4, ink, { seed: 3, wob: 0.15 }); Quill.fill(c, G2, on ? '#1c4146' : '#20242c'); c.save(); G2.on(c); c.clip(); if (on) { const g = c.createRadialGradient(0, -1, 2, 0, -1, 20); g.addColorStop(0, 'rgba(136,220,196,0.4)'); g.addColorStop(1, 'rgba(136,220,196,0)'); c.fillStyle = g; c.fillRect(-20, -15, 40, 30); } const S = []; for (let y = -11; y < 10; y += 2) S.push([-17, y, 17, y]); Quill.lines(c, S, 0.5, on ? 'rgba(10,30,34,0.5)' : 'rgba(120,130,140,0.16)', { a: 0, b: 0, wob: 0.05 });
    const arc = (x, y, r, a0, a1) => { const q = []; for (let i = 0; i <= 7; i++) { const a = a0 + (a1 - a0) * i / 7; q.push(x + Math.cos(a) * r, y + Math.sin(a) * r); } return q; }; if (on) for (const [w, col] of [[4.4, 'rgba(120,220,190,0.28)'], [2.1, '#c5f0da']]) Quill.lines(c, [arc(-7.6, -1.4, 3.6, 3.5, 5.9), arc(7.6, -1.4, 3.6, 3.5, 5.9), arc(0, 2.6, 4.4, 0.35, 2.8)], w, col, { a: 0.1, b: 0.1, wob: 0.1 }); else Quill.lines(c, [[-11, -1, -5, -0.4], [5, -0.4, 11, -1], [-2, 5, 2, 5]], 1.8, '#5f6875', { a: 0.1, b: 0.1 }); Quill.line(c, [-14, -6, -11.6, -9.4, -6, -10], 1.4, 'rgba(255,255,240,0.35)', { smooth: true }); c.restore(); Quill.ink(c, G2, 1, ink, { seed: 5, wob: 0.1 });
  },
  // light on a surface, cell by cell, in the shape QForm.wash wants it: f(x, y) -> 0..1, or -1 = nothing there
  lit([x0, y0, bw, bh], n, f) { const w = Math.ceil(bw * n), h = Math.ceil(bh * n), V = new Float32Array(w * h); for (let j = 0, k = 0; j < h; j++) for (let i = 0; i < w; i++, k++) V[k] = f(x0 + i / n, y0 + j / n); return { w, h, n, x0, y0, V, at: (X, Y) => { const i = Math.round((X - x0) * n), j = Math.round((Y - y0) * n); return i < 0 || j < 0 || i >= w || j >= h ? -1 : V[j * w + i]; } }; },
  // an asteroid: a lump worked out as a surface, with hollows and craters in it, washed in broken tones and gone over with the pen
  rock(c, r, seed = 1, pal = {}) {
    const R = Brush.rng(seed + 60), base = hexOf(pal.mid || '#8b8378'), ink = this.INK, sd = seed * 3.7, n = clamp(1.6 * Math.sqrt(40 / Math.max(10, r)), 1, 2.6), n2 = QForm.n2.bind(QForm), lobes = [0, 1, 2, 3].map(i => [R(0, 6.28), R(0.05, 0.13) / (i * 0.5 + 1), i + 2]);
    const rad = a => { let k = 0.9; for (const [p, m, f] of lobes) k += Math.sin(a * f + p) * m; return r * k; }, CR = []; for (let i = 0; i < 4 + r / 9; i++) { const a = R(0, 6.28), d = Math.sqrt(R()) * 0.8, s = r * (i < 2 ? R(0.2, 0.3) : R(0.05, 0.16)); if (CR.some(q => Math.hypot(q[0] - Math.cos(a) * d * r, q[1] - Math.sin(a) * d * r) < (q[2] + s) * 1.1)) continue; CR.push([Math.cos(a) * d * r, Math.sin(a) * d * r, s, Math.sqrt(1 - d * d * 0.86), a]); }
    const Z = (X, Y) => { const q = Math.hypot(X, Y) / rad(Math.atan2(Y, X)); if (q >= 1) return -1e9; let z = Math.sqrt(1 - q * q) * r * 0.9 + (n2(X * 3.4 / r + sd, Y * 3.4 / r + 9) - 0.5) * r * 0.42 + (Math.abs(n2(X * 7 / r + 3, Y * 7 / r + sd) - 0.5) - 0.25) * r * 0.2; return z; };
    const e = 0.7, H = this.lit([-r * 1.25, -r * 1.25, r * 2.5, r * 2.5], n, (X, Y) => { const z = Z(X, Y); if (z < -1e8) return -1; let zx = Z(X + e, Y), zy = Z(X, Y + e); if (zx < -1e8) zx = z - 2; if (zy < -1e8) zy = z - 2; const gx = (z - zx) / e, gy = (z - zy) / e, l = Math.sqrt(gx * gx + gy * gy + 1); return clamp(0.1 + 0.95 * Math.max(0, (gx * 0.5 - gy * 0.62 + 0.6) / l), 0, 1); });
    const ramp = [qMix(base, '#17151f', 0.8), qMix(base, '#1d1b28', 0.6), qMix(base, '#262334', 0.3), base, qMix(base, '#fff0d0', 0.26), qMix(base, '#fff0d0', 0.5), qMix(base, '#fff6e2', 0.68)].map(hexOf); QForm.wash(c, H, ramp, { rag: 0.8, soft: 0.22, grain: clamp(1.8 / r, 0.03, 0.12), seed });
    const pts = []; for (let i = 0; i < 40; i++) { const a = i / 40 * 6.2832, q = rad(a) * (1 + 0.018 * Quill.n1(seed, i * 0.9)); pts.push(Math.cos(a) * q, Math.sin(a) * q); } const P = Quill.path(g => { const q = Quill.curve(pts, true); g.moveTo(q[0], q[1]); for (let i = 2; i < q.length; i += 2) g._add(q[i], q[i + 1], 0); g.closePath(); });
    c.save(); P.on(c); c.clip(); for (const [x, y, s, sq, a] of CR) this.pit(c, x, y, s, sq, a, -1.0, clamp((H.at(x, y) + 0.1), 0.15, 1), hexOf(qMix(base, '#1d1b28', 0.6)));
    Quill.hatch(c, [-r * 1.2, -r * 1.2, r * 2.4, r * 2.4], { ang: -0.95, gap: clamp(r * 0.085, 1.9, 4), len: clamp(r * 0.36, 5, 18), w: clamp(r * 0.024, 0.55, 1.1), col: ink, a: 0.6, dens: (X, Y) => { const v = H.at(X, Y); return v < 0 ? 0 : clamp((0.52 - v) * 2.3, 0, 0.95); }, seed }); if (r > 14) Quill.hatch(c, [-r * 1.2, -r * 1.2, r * 2.4, r * 2.4], { ang: 0.4, gap: clamp(r * 0.1, 2.3, 5), len: clamp(r * 0.28, 5, 14), w: 0.7, col: ink, a: 0.5, dens: (X, Y) => { const v = H.at(X, Y); return v < 0 ? 0 : clamp((0.3 - v) * 3, 0, 0.9); }, seed: seed + 4 });
    // cracks
    const K = []; for (let i = 0; i < r / 14; i++) { let x = R(-0.6, 0.6) * r, y = R(-0.6, 0.6) * r, a = R(0, 6.28); const q = [x, y]; for (let k = 0; k < 4; k++) { a += R(-0.7, 0.7); x += Math.cos(a) * r * 0.13; y += Math.sin(a) * r * 0.13; q.push(x, y); } K.push(q); } Quill.lines(c, K, clamp(r * 0.022, 0.6, 1.2), rgbaOf(ink, 0.65), { a: 0.1, b: 0.7, wob: 0.4, seed }); c.restore();
    if (pal.ice) for (let i = 0; i < 6; i++) { const a = R(-2.2, 1.9), d = rad(a) * R(0.5, 0.86); this.crystal(c, Math.cos(a) * d, Math.sin(a) * d, r * R(0.2, 0.42), r * R(0.09, 0.15), a + R(-0.4, 0.4), pal.ice, seed + i); }
    Quill.ink(c, P, clamp(0.7 + r * 0.02, 0.9, 2.3), ink, { seed, wob: clamp(r * 0.012, 0.1, 0.5) });
  },
  // one crystal: l long, w wide, growing from (x, y) along a
  crystal(c, x, y, l, w, a, col, seed = 1) {
    col = hexOf(col); const co = Math.cos(a), si = Math.sin(a), at = (u, v) => [x + co * u - si * v, y + si * u + co * v], b = [at(0, -w * 0.42), at(l * 0.7, -w * 0.5), at(l, w * 0.06), at(l * 0.76, w * 0.5), at(0, w * 0.42)], m = [at(0, w * 0.08), at(l * 0.7, w * 0.1)], up = si * 0.53 + co * 0.85 > -0.1 ? 1 : -1, ink = '#1b2b36', f = (p, cl) => { c.fillStyle = cl; c.beginPath(); for (const q of p) c.lineTo(q[0], q[1]); c.closePath(); c.fill(); };
    const A = hexOf(qMix(col, '#fffdf2', 0.45)), B = hexOf(qMix(col, '#1f4256', 0.42)); f(b, col); f([b[0], b[1], m[1], m[0]], up > 0 ? A : B); f([m[0], m[1], b[3], b[4]], up > 0 ? B : A); f([b[1], b[2], m[1]], hexOf(qMix(col, '#fffdf2', 0.68))); const P = Quill.path(g => { b.forEach((q, i) => (i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]))); g.closePath(); }); if (l > 11) Quill.shade(c, P, ink, { a: 0.45, k: 0.5, gap: clamp(w * 0.16, 1.7, 3), seed, cross: false });
    Quill.lines(c, [[...m[0], ...m[1], ...b[2]], [...m[1], ...b[1]], [...m[1], ...b[3]]], clamp(w * 0.05, 0.5, 1.1), rgbaOf(ink, 0.7), { wob: 0.1, a: 0, b: 0, seed }); if (l > 14) Quill.lines(c, [[...at(l * 0.12, -w * 0.24), ...at(l * 0.5, -w * 0.27)], [...at(l * 0.58, -w * 0.26), ...at(l * 0.66, -w * 0.26)]], clamp(w * 0.08, 0.7, 1.8), 'rgba(255,255,246,0.75)', { seed }); Quill.ink(c, P, clamp(w * 0.09, 0.8, 1.8), ink, { seed, wob: 0.12 });
  },
  comet(c, r) { // the head only; its tail is alive (15-1 draws it)
    const R = Brush.rng(8), K = []; for (let i = 0; i < 13; i++) { const a = -1.9 + 3.6 * i / 12 + R(-0.12, 0.12), d = r * R(0.66, 0.84); K.push([Math.cos(a) * d, Math.sin(a) * d, r * R(0.32, 0.62), r * R(0.13, 0.2), a + R(-0.35, 0.35), R.pick(['#a9d3da', '#8fc0cf', '#c4e2df']), i]); } for (const q of K) if (q[6] % 2) this.crystal(c, ...q); this.rock(c, r, 5, { mid: '#7d97a0', ice: '#b7dade' }); for (const q of K) if (q[6] % 2 === 0) this.crystal(c, ...q);
  },
  plate(c, w, h, seed = 1, col = '#a7a294') { // a torn piece of an old ship, 0, 0 at its middle
    const R = Brush.rng(seed + 5), ink = this.INK, base = hexOf(col), n = 9, top = [], bot = [], TL2 = [], TR = []; for (let i = 0; i <= n; i++) { const x = -w / 2 + w * i / n; top.push([x, -h / 2 + (i % n ? R(-2.5, 2.5) : 0)]); bot.push([x, h / 2 + (i % n ? R(-2.5, 2.5) : 0)]); } const m = Math.max(4, Math.round(h / 9)); for (let i = 1; i < m; i++) { TL2.push([-w / 2 + (i & 1 ? R(5, 15) : R(-15, -4)), h / 2 - h * i / m]); TR.push([w / 2 + (i & 1 ? R(-15, -5) : R(4, 15)), -h / 2 + h * i / m]); }
    // the ribs and wires inside it stick out where it tore
    const ribs = []; for (const s of [-1, 1]) for (const v of [-0.28, 0.02, 0.3]) ribs.push([s * w * 0.36, h * v, s * (w / 2 + R(12, 26)), h * v + R(-3, 3)]); this.tubes(c, ribs, 3.6, '#7f7668', seed); for (const s of [-1, 1]) for (const k of [0, 1]) { const y = h * (k ? 0.14 : -0.12), x = s * w * 0.46; const q = [x, y, x + s * 18, y + R(-6, 6), x + s * 27, y + R(6, 15) * (k ? 1 : -1), x + s * 34, y + R(4, 11) * (k ? 1 : -1)]; Quill.line(c, q, 3.4, ink, { smooth: true, a: 0, b: 0.2, seed: k }); Quill.line(c, q, 1.6, ['#b9793a', '#8f3f34'][k], { smooth: true, a: 0, b: 0.2, seed: k }); }
    const P = Quill.path(g => { [...top, ...TR, ...bot.reverse(), ...TL2].forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); }); Quill.fill(c, P, base); const g0 = Quill.cut(c, P); { const c = g0, box = [-w / 2 - 20, -h / 2 - 6, w + 40, h + 12]; // (many strokes: on a loose sheet)
      for (let x = -w / 2; x < w / 2; x += 38) { const t = R(); c.fillStyle = t < 0.4 ? 'rgba(255,240,206,0.2)' : t < 0.75 ? 'rgba(44,42,62,0.2)' : 'rgba(150,96,60,0.16)'; c.fillRect(x, -h, 38, h * 2); } Quill.dabs(c, box, [hexOf(qMix(base, '#fff2d2', 0.45)), hexOf(qMix(base, '#262330', 0.42)), base, hexOf(qMix(base, '#8a5a3a', 0.35))], clamp(w * h / 230, 10, 220), { size: [14, 60], ang: 0, turn: 0.12, a: 0.36, seed });
      const s0 = h * 0.06, s1 = h * 0.2; c.fillStyle = '#a9532f'; c.fillRect(-w / 2 - 20, s0, w + 40, s1 - s0); c.fillStyle = '#e2d6ba'; c.fillRect(-w / 2 - 20, s1, w + 40, h * 0.045); const W2 = []; for (let i = 0; i < w / 4; i++) W2.push([R(-w / 2, w / 2), R(s0, s1 + 3), 0, 0]); Quill.lines(c, W2.map(q => [q[0], q[1], q[0] + R(3, 12), q[1] + R(-1, 1)]), 1.6, Brush.a(base, 0.8), { seed });
      const S = [], Lp = [], B = []; for (let x = -w / 2 + 38; x < w / 2; x += 38) { S.push([x, -h, x, h]); Lp.push([x + 1.4, -h, x + 1.4, h]); for (let y = -h / 2 + 5; y < h / 2; y += 8.5) B.push([x - 4.4, y], [x + 5, y]); } for (const v of [-0.22, 0.34]) S.push([-w, h * v, w, h * v + 1]); Quill.lines(c, S, 1.1, rgbaOf(ink, 0.7), { a: 0, b: 0, wob: 0.25, seed }); Quill.lines(c, Lp, 0.9, 'rgba(255,246,222,0.5)', { a: 0, b: 0, wob: 0.25, seed: seed + 1 }); c.fillStyle = rgbaOf(ink, 0.6); c.beginPath(); for (const [x, y] of B) { c.moveTo(x + 1, y); c.arc(x, y, 1, 0, 6.3); } c.fill();
      // scorched, scratched and shot through
      for (let i = 0; i < w / 26; i++) { const x = R(-w / 2, w / 2), y = R(-h / 2, h / 2), s = R(7, 20); Quill.dabs(c, [x - s, y - s * 0.7, s * 2, s * 1.4], ['#2a2220', '#3b2c26', '#1f1a1e'], 9, { size: [s * 0.7, s * 1.6], ang: 0.2, turn: 0.6, a: 0.42, seed: seed + i }); } const K = []; for (let i = 0; i < w / 9; i++) { const x = R(-w / 2, w / 2), y = R(-h / 2, h / 2); K.push([x, y, x + R(-18, 18), y + R(-6, 6)]); } Quill.lines(c, K, 0.8, 'rgba(255,246,222,0.45)', { seed: seed + 4 });
      for (let i = 0; i < 3; i++) { const x = R(-0.4, 0.4) * w, y = R(-0.36, -0.05) * h, s = R(3, 6), q = Quill.path(g => { for (let k = 0; k < 9; k++) { const a = k * 0.698, d = s * (k & 1 ? 0.75 : 1.2); g[k ? 'lineTo' : 'moveTo'](x + Math.cos(a) * d, y + Math.sin(a) * d); } g.closePath(); }); Quill.fill(c, q, '#15131a'); Quill.ink(c, q, 1.2, ink, { seed: i }); }
      Quill.hatch(c, box, { ang: -0.95, gap: 3.4, len: 17, w: 0.95, col: ink, a: 0.52, seed, dens: (X, Y) => Math.max(clamp((Y / h + 0.12) * 1.7 - X / w * 0.35, 0, 0.9), clamp((Math.abs(X) - w * 0.4) / (w * 0.12), 0, 0.7)) }); } Quill.glue(g0);
    Quill.ink(c, P, clamp(1.1 + h * 0.012, 1.3, 2.4), ink, { seed, wob: 0.3 });
  },
  grip(c, hot) { // a handrail 30 px wide round 0, 0: its two feet stand on y = 11
    const ink = this.INK; for (const x of [-11, 11]) { this.tubes(c, [[x, -3, x, 9]], 4, '#8f897d', 3, 1.8); const P = Quill.path(g => { g.moveTo(x - 5, 11); g.lineTo(x - 4, 7); g.lineTo(x + 4, 7); g.lineTo(x + 5, 11); g.closePath(); }); Quill.fill(c, P, '#6f6a62'); Quill.ink(c, P, 1, ink, { seed: 4, wob: 0.1 }); } const O = { a: 0.02, b: 0.02, wob: 0.15, seed: 5 };
    Quill.line(c, [-14.5, -3, 14.5, -3], 9, ink, O); Quill.line(c, [-13.6, -3, 13.6, -3], 6.4, hot ? '#f6dc92' : '#d9a03c', O); Quill.line(c, [-13, -1.2, 13, -1.2], 2.6, hot ? '#d9a03c' : '#9c6424', O); Quill.line(c, [-12, -5, 12, -5], 1.4, '#ffeebf', { seed: 7 }); c.fillStyle = rgbaOf(ink, 0.75); c.beginPath(); for (const x of [-6, 0, 6]) { c.moveTo(x - 1.6, 0); c.lineTo(x + 0.4, -6); c.lineTo(x + 1.6, -6); c.lineTo(x - 0.4, 0); c.closePath(); } c.fill(); Quill.lines(c, [[4, -4, 6.4, -3.6], [-9, -2.4, -7, -2]], 0.9, '#cfc6b2', {});
  },
  socket(c, live) { // a power socket round 0, 0, r 17
    const ink = this.INK, O = r => Quill.path(g => g.arc(0, 0, r, 0, 6.2832)), P = O(16.6); Quill.fill(c, P, '#b0a999'); c.save(); P.on(c); c.clip(); c.fillStyle = '#e2dac6'; c.beginPath(); c.arc(4, -5, 14.4, 0, 6.3); c.fill(); Quill.dabs(c, [-17, -17, 34, 34], ['#8b8579', '#efe6d0', '#b0a999'], 12, { size: [9, 22], ang: -0.8, a: 0.4, seed: 4 }); c.restore(); Quill.shade(c, P, ink, { a: 0.55, gap: 2.3, seed: 5 }); Quill.ink(c, P, 1.8, ink, { seed: 5, wob: 0.15 });
    c.fillStyle = ink; for (let i = 0; i < 6; i++) { const a = i * 1.047 + 0.5, X = Math.cos(a) * 13.9, Y = Math.sin(a) * 13.9; c.beginPath(); c.arc(X, Y, 1.7, 0, 6.3); c.fill(); c.fillStyle = '#e8dfc8'; c.beginPath(); c.arc(X + 0.3, Y - 0.4, 0.8, 0, 6.3); c.fill(); c.fillStyle = ink; }
    Quill.fill(c, O(11), '#1c1a20'); const glow = live ? '#9fdcc8' : '#c9713c'; Quill.ink(c, O(9.2), 2.6, glow, { even: true, seed: 2, wob: 0.15 }); if (live) Quill.ink(c, O(9.2), 0.9, '#effff4', { even: true, seed: 3, wob: 0.15 }); c.fillStyle = live ? '#e6fff2' : '#57413a'; for (const [x, y] of [[-3.5, -2], [3.5, -2], [0, 3.4]]) { c.beginPath(); c.arc(x, y, 1.9, 0, 6.3); c.fill(); } Quill.ink(c, O(11), 1, ink, { seed: 8, wob: 0.1 });
  },
  // the little tow robot, 0, 0 in its middle: painted once, only its flames, eyes and lamp live
  tow(c) {
    const ink = this.INK; for (const s of [-1, 1]) this.hull(c, s * 13 - 5, 3, 10, 12, { r: 2.5, seam: 99, col: '#8f897d' }); this.tubes(c, [[0, -13, 0, -21]], 1.6, '#a9a497'); const P = Quill.path(g => { g.moveTo(-17, -3); g.quadraticCurveTo(-17, -14, -6, -14); g.lineTo(6, -14); g.quadraticCurveTo(17, -14, 17, -3); g.lineTo(17, 5); g.quadraticCurveTo(17, 13, 8, 13); g.lineTo(-8, 13); g.quadraticCurveTo(-17, 13, -17, 5); g.closePath(); }); Quill.form(c, P, '#d3a24a', { seed: 5, w: 1.6, per: 60 }); Quill.lines(c, [[-15, 9, 15, 9], [-8, 9, -8, 13], [8, 9, 8, 13]], 0.8, rgbaOf(ink, 0.7), {});
    const F = Quill.path(g => g.roundRect(-12, -8.6, 24, 15.6, 5)); Quill.fill(c, F, '#20262c'); Quill.ink(c, F, 1.3, ink, { seed: 2, wob: 0.1 }); Quill.line(c, [-9, -5, -6, -6.8, -2, -7], 1, 'rgba(255,255,240,0.4)', { smooth: true }); Quill.lines(c, [[0, 13, 0, 18, 3, 21, 5, 18]], 2.2, ink, { smooth: true, a: 0, b: 0.2 });
  },
  bleep(c, t) {
    const f = Math.sin(t * 30) * 2, g = Quill.raw(c); for (const s of [-1, 1]) for (const [w, l, col] of [[4, 26, 'rgba(150,206,214,0.6)'], [2, 20, 'rgba(250,250,230,0.9)']]) { g.fillStyle = col; g.beginPath(); g.moveTo(s * 13 - w, 14); g.quadraticCurveTo(s * 13 - w * 0.6, 20, s * 13, l + f); g.quadraticCurveTo(s * 13 + w * 0.6, 20, s * 13 + w, 14); g.fill(); }
    const k = ctx; ctx = g; blitSprite(artSprite('spBleep', 44, 50, 22, 26, q => SPACE.tow(q), 1.6), 0, 0); ctx = k; const b = Math.sin(t * 1.3) > 0.96 ? 0.6 : 3; g.fillStyle = '#c5f0da'; for (const x of [-5, 5]) { g.beginPath(); g.ellipse(x, -0.8, 2.2, b, 0, 0, 6.3); g.fill(); } g.fillStyle = Math.sin(t * 6) > 0 ? '#d9553c' : '#6d2a22'; g.beginPath(); g.arc(0, -22, 2.8, 0, 6.3); g.fill(); g.strokeStyle = this.INK; g.lineWidth = 1; g.stroke();
  },
  // fire of an engine or a burning stone, alive: from (x, y) along a, l long, w wide at its root. cols: outside, middle, heart
  flame(g, x, y, a, l, w, t, cols = ['#5b8fa6', '#a9d4d6', '#fbf6e2'], k = 1, plain = false) {
    const ca = Math.cos(a), sa = Math.sin(a), at = (u, v) => [x + ca * u - sa * v, y + sa * u + ca * v], ga = g.globalAlpha, n = 7;
    for (let j = 0; j < 3; j++) { const L = l * (1 - j * 0.27) * (1 + 0.06 * Math.sin(t * 37 + j * 2)), H2 = w / 2 * (1 - j * 0.27), half = u => H2 * Math.pow(1 - u, 0.62) * (1 + 0.35 * Math.sin(u * 3.1)), wv = (u, s) => Math.sin(t * 29 + u * 9 * s + j * 1.7) * w * 0.09 * u; g.globalAlpha = ga * k * [0.55, 0.8, 1][j]; g.fillStyle = cols[j]; g.beginPath(); for (let i = 0; i <= n; i++) { const u = i / n; g.lineTo(...at(u * L, half(u) + wv(u, 1))); } for (let i = n - 1; i >= 0; i--) { const u = i / n; g.lineTo(...at(u * L, -half(u) + wv(u, -1))); } g.closePath(); g.fill(); }
    g.globalAlpha = ga; if (plain) return; g.globalAlpha = ga * k * 0.7; const S = []; for (let i = 0; i < 4; i++) { const u = (t * 3.1 + i * 0.27) % 1, v = (i - 1.5) * w * 0.3 * (1 - u * 0.6); S.push([...at(u * l * 0.9, v), ...at((u * 0.9 + 0.24) * l, v * 0.8)]); } Quill.lines(g, S, clamp(w * 0.09, 0.8, 2.2), cols[2], { a: 0.3, b: 0.7, wob: 0.1 }); g.globalAlpha = ga;
  },
  // lightning, drawn as three strokes of a broad pen
  zap(x0, y0, x1, y1, k = 1, bend = null) {
    const n = 11, dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy) || 1, f = Math.floor(G.clock * 22), c = Quill.raw(ctx), Q = m => { const q = []; for (let i = 0; i <= n; i++) { const u = i / n, j = i && i < n ? Math.sin(i * 12.9 + f * 7.7 + m) * Math.min(12, l * 0.09) : 0, b = bend ? bend(u) : [x0 + dx * u, y0 + dy * u]; q.push(b[0] - dy / l * j, b[1] + dx / l * j); } return q; }, A = Q(0), S = [A];
    for (let i = 2; i < n; i += 3) { const a = Math.sin(i * 5.1 + f * 3.3) * 1.4 + Math.atan2(dy, dx), m = 12 + 8 * Math.sin(i + f); S.push([A[i * 2], A[i * 2 + 1], A[i * 2] + Math.cos(a) * m, A[i * 2 + 1] + Math.sin(a) * m, A[i * 2] + Math.cos(a + 0.5) * m * 1.7, A[i * 2 + 1] + Math.sin(a + 0.5) * m * 1.7]); } const ga = c.globalAlpha; for (const [w, col, a] of [[8, '#5fa9c4', 0.3], [4, '#bfe6ea', 0.85], [1.8, '#fffdf0', 1]]) { c.globalAlpha = ga * a * k; Quill.lines(c, S, i => (i ? w * 0.5 : w), col, { a: 0.05, b: 0.3, wob: 0.2, seed: 3 }); } c.globalAlpha = ga;
  },
};
Quill.pens(SPACE, ['sky', 'star', 'disc', 'tubes', 'truss', 'hull', 'window', 'glass', 'foil', 'cell', 'dish', 'sat', 'rock', 'crystal', 'comet', 'plate', 'grip', 'socket', 'tow', 'pit', 'puffArt']);

/* ---------- from one backdrop to the next: SPACE.toScene(name), and SPACE.fade() first thing in the draw hook ---------- */
SPACE._fade = null; LOST.push(() => { if (SPACE._fade && SPACE._fade.cv) SPACE._fade = null; }); // (its picture is lost: the new scene just stands there)
SPACE.toScene = name => { if (C.scene !== name && SCENES[name]) SPACE._fade = { name, cv: null }; };
SPACE.fade = (secs = 1.3) => {
  const f = SPACE._fade; if (!f || Quill.scouting) return; if (f.lv !== undefined && f.lv !== G.level) { SPACE._fade = null; return; } f.lv = G.level;
  if (!f.cv) { f.cv = document.createElement('canvas'); f.cv.width = canvas.width; f.cv.height = canvas.height; f.cv.getContext('2d').drawImage(canvas, 0, 0); C.scene = f.name; f.t = G.clock; return; }
  const a = 1 - (G.clock - f.t) / secs; if (a <= 0) { SPACE._fade = null; return; }
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = a * a * (3 - 2 * a); ctx.drawImage(f.cv, 0, 0); ctx.restore();
};

// A level that goes from scene to scene (def.scenes, in the order they come) calls SPACE.scenes() in its draw hook: the painters in
// the background write down the pictures of all of them, and the next scene and the last one are fetched while this one is up.
// Without it the page paints them itself the moment they come (js/backdrop.js, warm() and get()), and play stands still.
// hold: something else is more urgent just now. (Skies are the largest pictures there are: they are only painted when it is their
// turn, never in between the things on the screen.)
SPACE.scenes = hold => {
  const L = G.level.def.scenes, B = Backdrop, now = C.scene;
  if (Quill.scouting) {
    if (!Painters.on || SPACE._told === G.level) return; SPACE._told = G.level;
    for (const n of L) if (SCENES[n]) { C.scene = n; B.sent(B.begin(n, B.key(n))); B.soon(); } C.scene = now; B.job = null; return;
  }
  const P = Painters, i = L.indexOf(now), J = B.job; if (!P.on || !P.listed) return;
  if (SPACE._list !== P.list) { const mine = 'B|' + B.key(now); P.list = SPACE._list = P.list.filter(t => !t.key.startsWith('B|') || t.key.startsWith(mine)); P._next = 0; }
  if (hold) { if (!J) B.job = { k: '', parts: [] }; return; }   // (a job of nothing: or warm() would paint the next sky on the page)
  if (i < 0 || J && J.k === B.key(now)) return;
  for (const n of [L[i + 1], L[i - 1]]) {
    const k = n && SCENES[n] && B.key(n); if (!k || B.cache.has(k)) continue;
    const here = P._here, w = P.now.length; B.sent(J && J.k === k ? J : B.begin(n, k)); P._here = here; P.soon.push(...P.now.splice(w)); if (!B.cache.has(k)) return;   // (behind what is on the screen, and no loading screen waits for it)
  }
};

// Ground in square pieces of S px (15-2's walls, 15-3's road): how many columns ahead to ask for. As much as fits in 120 MB: on a small
// screen that is most of a level, on one of 3200 px six columns. A loading screen only waits for the first three
SPACE.reach = (S, res, rows) => (Loading.on ? 3 : clamp(Math.floor(3e7 / ((S * res) ** 2 * rows)), 3, 30));
// pieces that were painted ahead of time and then left behind unseen (name: 'L|mbl|', column i is in the middle of the picture)
SPACE.tidy = (name, i) => {
  if (Pictures.frame % 60) return; for (const [k, cv] of Painters.ready) if (k.startsWith(name)) { const m = /(-?\d+)\|-?\d+\|[^|]*$/.exec(k); if (m && (m[1] < i - 5 || m[1] > i + 34)) { Painters.ready.delete(k); Pictures.free(cv); } }
};

/* ---------- smoke, steam, sand and fire as drawn puffs ----------
   They are effects like any other (G.particles: js/fx.js moves them and lets them go), but SPACE.puffs() draws them. */
SPACE.TONE = {
  fire: { lite: '#fbdf94', mid: '#e8882f', dark: '#a8351f', ink: '#3a1410' }, smoke: { lite: '#8a7a74', mid: '#544a4c', dark: '#332c32', ink: '#161218' },
  steam: { lite: '#f2efe4', mid: '#cbd0cb', dark: '#8d999c', ink: '#3a444a' }, sand: { lite: '#f2d6a4', mid: '#d6a468', dark: '#9a683e', ink: '#4a2e1e' },
};
SPACE.puffArt = (c, k, tone) => { const R = Brush.rng(k * 7 + 3), L = []; for (let i = 0; i < 5; i++) { const a = i * 1.2566 + R(-0.3, 0.3); L.push([Math.cos(a) * 20, Math.sin(a) * 17, R(15, 22)]); } L.push([0, 0, 24]); QB.billow(c, L, SPACE.TONE[tone], k + 3); };
SPACE.puff = (k, tone) => artSprite('spPuff' + tone + k, 120, 110, 60, 58, c => SPACE.puffArt(c, k, tone), 1.2);
SPACE.waft = o => fxAdd({ vx: 0, vy: 0, life: 0.8, size: 10, grow: 14, grav: -20, drag: 1.4, tone: 'steam', thin: 1, ...o, kind: 'puff', col: 'rgba(0,0,0,0)', v: Math.random() * 4 | 0, rot: _fxR(0, 6.283), vr: _fxR(-0.9, 0.9) });
SPACE.smoke = (x, y, n, tone = 'steam', size = 12, thin = 0.9) => { for (let i = 0; i < n; i++) { const a = _fxR(0, 6.283), s = _fxR(12, 60) * Math.sqrt(size / 10); SPACE.waft({ x: x + Math.cos(a) * size * 0.4, y: y + Math.sin(a) * size * 0.4, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 18, life: _fxR(0.45, 0.95), tone, size: size * _fxR(0.6, 1.1), grow: size * 1.1, thin }); } };
SPACE.boom = (x, y, k = 1) => {
  FX.ring(x, y, 110 * k, '#ffd98a', 9 * k, 0.42); FX.ring(x, y, 70 * k, '#fff6e0', 5 * k, 0.28); const q = Math.sqrt(k), add = (n, tone, s0, s1, l0, l1, z0, z1, up) => { for (let i = 0; i < n; i++) { const a = i / n * 6.283 + _fxR(-0.4, 0.4), s = _fxR(s0, s1) * k; SPACE.waft({ x: x + Math.cos(a) * 8 * k, y: y + Math.sin(a) * 8 * k, vx: Math.cos(a) * s, vy: Math.sin(a) * s - up, life: _fxR(l0, l1), tone, size: _fxR(z0, z1) * k, grow: 26 * k, grav: -50, drag: 3 }); } };
  add(Math.round(7 * q), 'smoke', 60, 150, 0.6, 1.1, 14, 22, 20); add(Math.round(7 * q), 'fire', 30, 120, 0.28, 0.5, 16, 24, 10);
  FX.sparks(x, y, Math.round(26 * k), '#ffcf5a', null, 0, 520 * q); Lumen.flash('#ffe2a8', 0.34 * k); fxShake(0.26 + 0.14 * k); hitStop(0.07); Cam.punch(0.08 * k);
};
// smoke lies behind, fire on top of it
SPACE.puffs = () => {
  if (Quill.scouting) { for (const t in SPACE.TONE) for (let k = 0; k < 4; k++) SPACE.puff(k, t); return; }
  for (const pass of [0, 1]) for (const q of G.particles) { if (q.kind !== 'puff' || (q.tone === 'fire') !== !!pass || !Cam.see(q.x, q.y, q.size + 20)) continue; const s = q.size / 40; ctx.save(); ctx.globalAlpha *= Math.min(1, q.life / q.max * 2.4) * q.thin; ctx.translate(q.x, q.y); ctx.rotate(q.rot); ctx.scale(s, s); blitSprite(SPACE.puff(q.v, q.tone), 0, 0); ctx.restore(); }
};

/* ---------- 'orbit': high over a blue planet. SPACE.sun brings the morning ---------- */
// the planet's edge filling the bottom of the picture: night, and the day that spreads over it
SPACE.limb = day => artSprite('spLimb' + (day ? 1 : 0), 960, 252, 0, 0, c => { const o = { w: 960, h: 252, cx: 400, cy: 1292, r: 1240, kind: 'earth', seed: 5, rot: 0.9, tilt: 0.35, airR: 0.011, zoom: 3.4, res: Math.min(2, Pictures.finest) }, u = Quill.raw(c); u.drawImage(SPACE.globe({ ...o, sun: day ? [0.6, -0.62, 0.42] : [0.8, -0.12, -0.62], air: day ? '#bfe0e2' : '#5f8fb4', amb: day ? 0.06 : 0.07 }), 0, 0, 960, 252); });
Backdrop.scene('orbit', {
  sky(c, w, h, R) { SPACE.sky(c, w, h, R, { top: '#0a0e1a', mid: '#13203a', bot: '#234058' }); },
  liveSky(t) {
    const s = Quill.scouting ? 1 : SPACE.sun, y = H - 252, c = Quill.raw(ctx); if (!reduceMotion) for (let i = 0; i < 26; i++) { const a = 0.5 + 0.5 * Math.sin(t * (1 + i % 5 * 0.4) + i * 2.1); ctx.fillStyle = 'rgba(255,248,228,' + a * 0.8 * (1 - s * 0.6) + ')'; circle((i * 211) % W, (i * 83) % 280, 0.7 + i % 3 * 0.35); ctx.fill(); }
    if (s > 0) { const X = 800 - 206 * s * s, Y = 462 - s * 118 - 106 * s ** 4, g = ctx.createRadialGradient(X, Y, 6, X, Y, 560); g.addColorStop(0, 'rgba(255,232,186,' + 0.85 * s + ')'); g.addColorStop(0.12, 'rgba(246,184,112,' + 0.46 * s + ')'); g.addColorStop(0.4, 'rgba(214,122,86,' + 0.2 * s + ')'); g.addColorStop(1, 'rgba(110,120,180,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.save(); ctx.globalAlpha *= Math.min(1, s * 5); blitSprite(artSprite('spSun', 150, 150, 75, 75, q => SPACE.disc(q)), X, Y); ctx.restore(); }
    blitSprite(SPACE.limb(0), 0, y); if (s > 0.004) { ctx.save(); ctx.globalAlpha *= s; blitSprite(SPACE.limb(1), 0, y); ctx.restore(); }
    // a satellite going by, and now and then a shooting star
    const u = (t * 0.021) % 1.4; if (u < 1) { ctx.fillStyle = '#fff8e6'; circle(W * (1 - u), 70 + Math.sin(u * 3) * 40, 1.3); ctx.fill(); } const m = (t % 9) / 0.7; if (m < 1 && !reduceMotion) { const a = Math.floor(t / 9) * 331 % 700; Quill.line(c, [a + m * 190, 40 + m * 90, a + m * 190 - 54, 40 + m * 90 - 26], 2, 'rgba(255,248,228,' + (1 - m) * 0.9 + ')', { a: 0.05, b: 0.95, wob: 0 }); }
  },
  layers: [
    { par: 0.08, w: 2.2, paint: SPACE.at(0.2, (c, w, h, R, p) => {
      p(w * 0.2 + 60, 70, X => c.drawImage(SPACE.globe({ w: 128, h: 128, cx: 64, cy: 64, r: 47, kind: 'moon', seed: 4, sun: [0.8, -0.2, 0.5], res: 3, air: '#aebcc4', airR: 0.02 }), X - 64, 56, 128, 128));
      for (const [x, y, s, a] of [[0.62, 210, 0.22, -0.12], [0.9, 130, 0.16, 0.2]]) { c.save(); c.translate(w * x, y); c.rotate(a); c.scale(s, s); c.globalAlpha = 0.86; SPACE.truss(c, -300, 0, 300, 0, 26); for (const k of [-1, 1]) for (let i = 0; i < 4; i++) SPACE.cell(c, k > 0 ? 160 + i * 34 : -190 - i * 34, -110, 30, 90, i), SPACE.cell(c, k > 0 ? 160 + i * 34 : -190 - i * 34, 20, 30, 90, i + 4); SPACE.hull(c, -90, -34, 180, 68, { win: 4, lit: true, plain: true }); c.restore(); }
    }) },
    { par: 0.26, w: 2.4, paint: SPACE.at(0.3, (c, w, h, R, p) => { for (let i = 0; i < 24; i++) { const x = R(0, w), y = R(40, h - 130), r = R(4, 15), a = R(0, 6), k = i; p(x, 30, X => { c.save(); c.translate(X, y); c.rotate(k % 5 ? 0 : a); c.globalAlpha = 0.8; if (k % 5 === 0) SPACE.cell(c, -r, -r * 0.6, r * 2, r * 1.2, k, false); else SPACE.rock(c, r, k, { mid: '#5f6672' }); c.restore(); }); } }) },
  ],
});
