/* Pip & Bo - Quill's rock and soil: what the ground of a drawn level is made of, seen from the side (Dec 2026).

     terrain: { body: 'rock', cut: 'cliff' }     a mountain's own rock: tall broken blocks standing in beds, each with a lit and a
                                                 shaded face, ledges with grass or snow on them, cracks, thin slaty layers between
     terrain: { body: 'rock', cut: 'masonry' }   the work of old builders: courses of cut stone, worn round, some carved, some
                                                 gone, moss in the joints
     terrain: { body: 'earth' }                  dark mould under the turf, loam with roots, a line of stones, clay, then the rock

   As in js/quill-land.js everything is placed by the hash of its spot in the level, never by the piece it is painted in, so
   the pieces join; and the painters are generators that `yield` between steps, so no single frame has to do it all. */
'use strict';

const QRock = {
  h: (a, b, n) => (hash(a * 13 + 5, b * 17 + n) % 1000) / 999,

  // ----- the mountain's rock. o: { B: how high a bed is, W: how wide a block is, seed, tuft: colours of the grass on its ledges
  // [dark, mid, light], or 'snow' }
  bedY(k, X, B, s) { return k * B + (this.h(k, s, 311) - 0.5) * B * 0.55 + Math.sin(X * 0.0052 + k * 1.1) * B * 0.12 + Quill.n1(k * 3 + s, X * 0.019) * B * 0.1; },
  *cliff(c, t, x0, y0, x1, y1, o = {}) {
    const B = o.B || 82, W2 = o.W || 47, s = o.seed || 1, ink = QLand.ink(t), inkA = a => rgbaOf(hexOf(ink), a), n1 = Quill.n1.bind(Quill), h = this.h, warm = ['#8d7a63', '#76838e', '#a08c6c', '#6d7472', '#8b7f7a'], base = hexOf(t.col), K = [], K2 = [], R1 = [], CR = [], HI = [], HA = [], LA = [], LL = [], ledges = [], casts = [];
    c.fillStyle = hexOf(qMix(t.deep, t.col2, 0.35)); c.fillRect(x0, y0, x1 - x0, y1 - y0); const k0 = Math.floor(y0 / B) - 2, k1 = Math.ceil(y1 / B) + 1, poly = P => { c.beginPath(); for (let i = 0; i < P.length; i += 2) c.lineTo(P[i], P[i + 1]); c.closePath(); };
    for (let k = k0; k <= k1; k++) {
      // a slaty bed: thin layers lying on each other, set back under the bed above
      const thin = h(k, s, 7) < 0.3, th = B * (0.16 + 0.14 * h(k, s, 9)), top = X => this.bedY(k, X, B, s), bot = X => this.bedY(k + 1, X, B, s), tone = qMix(base, warm[Math.floor(h(k, s, 21) * 5)], 0.16 + 0.22 * h(k, s, 23));
      if (thin) { const m = qMix(tone, t.col2, 0.45); c.beginPath(); for (let X = x0 - 20; X <= x1 + 20; X += 12) c.lineTo(X, top(X) - 1); for (let X = x1 + 20; X >= x0 - 20; X -= 12) c.lineTo(X, top(X) + th + 1); c.closePath(); c.fillStyle = m; c.fill(); for (let i = 0; i < 4; i++) for (let X = Math.floor(x0 / 34) * 34 - 34; X < x1 + 34; X += 34) { const q = h(X, k * 9 + i, 3); if (q < 0.3) continue; const l = 16 + q * 30, y = v => top(v) + th * (i + 0.6) / 4.4 + n1(k + i, v * 0.05) * 1.6; (i & 1 ? LA : LL).push([X, y(X), X + l * 0.5, y(X + l * 0.5), X + l, y(X + l)]); } }
      const up = X => top(X) + (thin ? th : 0), jx = j => (j + (h(j, k, s + 40) - 0.5) * 0.72) * W2 + (k & 1) * W2 * 0.5;
      for (let j = Math.floor(x0 / W2) - 3; j * W2 < x1 + W2 * 2; j++) {
        const a = jx(j), b = jx(j + 1), q = h(j, k, s + 50), out = h(j, k, s + 60), w = b - a; if (w < 9) continue; const lean = (h(j, k, s + 61) - 0.5) * 9, lean2 = (h(j + 1, k, s + 61) - 0.5) * 9, step = (h(j, k, s + 62) - 0.4) * B * 0.16, ya = up(a) + step, yb = up(b) + step * 0.7, za = bot(a), zb = bot(b);
        // its outline, chipped: over the top, down the right side, back along the foot, up the left
        const P = [], e = (i, m) => (h(j * 9 + i, k * 7 + m, s) - 0.5), T1 = []; for (let i = 0; i <= 4; i++) { const u = i / 4, x = a + w * u; T1.push(x + (i % 4 ? e(i, 1) * w * 0.12 : 0), ya + (yb - ya) * u + (i % 4 ? e(i, 2) * 7 : i ? 3 : 2)); } P.push(...T1); const Rr = [], Ll = []; for (let i = 1; i < 5; i++) { const v = i / 5; Rr.push(b + lean2 * v + n1(j + 1 + k * 31, v * 4) * 2.6, yb + (zb - yb) * v); Ll.push(a + lean * v + n1(j + k * 31, v * 4) * 2.6, ya + (za - ya) * v); } P.push(...Rr, b + lean2, zb - 1, (a + b) / 2, (za + zb) / 2 + e(7, 3) * 4, a + lean, za - 1); for (let i = 3; i >= 0; i--) P.push(Ll[i * 2], Ll[i * 2 + 1]);
        const m = qMix(tone, q < 0.33 ? t.stone : q < 0.66 ? t.col2 : base, 0.3 + 0.3 * h(j, k, s + 63)), sunk = out < 0.24, prow = out > 0.7; poly(P); c.fillStyle = sunk ? qMix(m, t.deep, 0.28) : m; c.fill();
        // the ridge down its face: to the left of it shade, to the right light
        const rx = a + w * (0.3 + 0.34 * h(j, k, s + 64)), G = []; for (let i = 0; i <= 5; i++) { const v = i / 5; G.push(rx + (lean + lean2) * 0.5 * v + (i ? e(i, 11) * w * 0.26 : 0), ya + (yb - ya) * (rx - a) / w + e(0, 2) + ((za + zb) / 2 - (ya + yb) / 2) * v * (0.74 + 0.26 * h(j, k, 66))); }
        poly([T1[0], T1[1], G[0], G[1], ...G.slice(2), ...Ll.slice(4), Ll[2], Ll[3], Ll[0], Ll[1]]); c.fillStyle = rgbaOf(qMix(m, t.deep, 0.55), sunk ? 0.4 : 0.5); c.fill(); poly([...G.slice(0, 8), ...Rr.slice(2, 6).reverse().reduce((A, v, i, z) => (i & 1 ? A : [...A, z[i + 1], v]), []), Rr[0], Rr[1], T1[8], T1[9]]); c.fillStyle = rgbaOf(qMix(m, '#fff0cf', 0.42), sunk ? 0.26 : 0.6); c.fill();
        if (!sunk) { poly([...T1, T1[8] - 2, T1[9] + 8 + 5 * q, (T1[4] + T1[8]) / 2, T1[5] + 7 + 3 * q, T1[4], T1[5] + 8, T1[0] + 3, T1[1] + 6]); c.fillStyle = rgbaOf(qMix(m, '#fff4d8', 0.55), 0.5); c.fill(); HI.push(T1.slice(2, 10).map((v, i) => v + (i & 1 ? 1.9 : 0))); }
        R1.push(G); K.push(T1); (h(j, k, 67) < 0.75 ? K : K2).push([T1[8], T1[9], ...Rr, b + lean2, zb]); if (h(j, k, 68) < 0.5) K2.push([a + lean, za, (a + b) / 2, (za + zb) / 2 + e(7, 3) * 4, b + lean2, zb]);
        for (let i = 0; i < 7; i++) { const v = 0.06 + i * 0.13 * (0.7 + 0.5 * q), X = a + 2 + lean * v, Y = ya + (za - ya) * v, l = (rx - a) * (0.55 + 0.45 * h(i, j, k)); if (v < 0.95) HA.push([X, Y + l * 0.75, X + l * 0.5, Y + l * 0.3, X + l, Y - l * 0.15]); }
        if (h(j, k, 69) < 0.42) { const X = a + w * (0.55 + 0.3 * q), Y = ya + 6; CR.push([X, Y, X + e(1, 5) * 9, Y + 12, X + e(2, 5) * 15, Y + 22 + 9 * q, X + e(3, 5) * 13, Y + 36 + 14 * q]); if (q > 0.5) CR.push([X + e(2, 5) * 15, Y + 22 + 9 * q, X + 8, Y + 29 + 9 * q, X + 13, Y + 38]); }
        if (prow) { casts.push([a + lean, za, b + lean2, zb, w]); if (h(j, k, s + 70) < (o.tufts === undefined ? 0.6 : o.tufts)) ledges.push([T1, w, j, k]); }
      }
      if ((k - k0) % 2) yield;
    }
    // under what stands out it is dark
    c.fillStyle = rgbaOf(hexOf(t.deep), 0.5); c.beginPath(); for (const [a, ya, b, yb, w] of casts) { c.moveTo(a - 5, ya - 1); c.lineTo(b - 1, yb - 1); c.lineTo(b - 4, yb + 7); c.lineTo((a + b) / 2, (ya + yb) / 2 + 12); c.lineTo(a - 7, ya + 9); c.closePath(); for (let i = 0; i < w / 5; i++) { const X = a + i * 5, Y = ya + (yb - ya) * i * 5 / w; HA.push([X - 5, Y + 15, X, Y + 7, X + 4, Y]); } } c.fill();
    Quill.dabs(c, [x0, y0, x1 - x0, y1 - y0], [qMix(base, '#fff0cf', 0.3), t.col2, qMix(base, '#8a7a5c', 0.4)], 0, {}); yield;
    Quill.lines(c, LA, 1, inkA(0.62), { smooth: true, wob: 0.4, seed: 11 }); Quill.lines(c, LL, 1.3, rgbaOf(qMix(base, '#fff0cf', 0.45), 0.6), { smooth: true, wob: 0.4, seed: 12 }); Quill.lines(c, HA, 0.85, inkA(0.42), { wob: 0.25, seed: 9, a: 0.1, b: 0.6 }); yield; Quill.lines(c, HI, 1.7, rgbaOf(qMix(t.stone, '#fff6de', 0.6), 0.62), { wob: 0.3, seed: 6 }); Quill.lines(c, R1, 1, inkA(0.5), { smooth: false, wob: 0.5, seed: 3, b: 0.6 }); yield;
    Quill.lines(c, K2, 1, inkA(0.66), { wob: 0.5, seed: 4 }); Quill.lines(c, K, i => 1.3 + (i * 7 % 5) * 0.24, inkA(0.86), { wob: 0.5, seed: 5, a: 0.1, b: 0.2 }); Quill.lines(c, CR, 1.4, inkA(0.8), { wob: 0.5, seed: 8, a: 0, b: 0.8 }); yield;
    // grit, lichen, and what has found a hold on the ledges
    const dots = []; QLand.each(x0 / T, y0 / T, x1 / T, y1 / T, 1, 1, (x, y, q0) => { for (let i = 0; i < 3; i++) { const q = hash(q0 & 0xffff, i + 3); dots.push([x + q % 30, y + (q >>> 6) % 30, 0.4 + (q >>> 12) % 3 * 0.35]); } }); c.fillStyle = inkA(0.4); c.beginPath(); for (const [x, y, r] of dots) { c.moveTo(x + r, y); c.arc(x, y, r, 0, 6.3); } c.fill();
    if (o.lichen !== false) QLand.each(x0 / T, y0 / T, x1 / T, y1 / T, 4, 3, (x, y, q0) => { if (q0 % 3) return; const R = Brush.rng(q0 & 0xffff), X = x + R(10, 110), Y = y + R(8, 80), col = R.pick(['#8f9a5c', '#b08a4a', '#a3a88c']); c.fillStyle = rgbaOf(col, R(0.3, 0.5)); c.beginPath(); for (let i = 0; i < 9; i++) { const r = R(0.8, 3.4), a = X + R(-12, 12), b = Y + R(-7, 7); c.moveTo(a + r, b); c.ellipse(a, b, r, r * R(0.6, 0.9), R(0, 3), 0, 6.3); } c.fill(); });
    if (o.tuft === 'snow') for (const [T1, w] of ledges) { const f = d => { c.beginPath(); c.moveTo(T1[0], T1[1] + 1 + d); for (let i = 0; i < 10; i += 2) c.lineTo(T1[i], T1[i + 1] - 3.4 + d); c.lineTo(T1[8] + 1, T1[9] + 2 + d); for (let i = 5; i >= 0; i--) c.quadraticCurveTo(T1[0] + w * (i + 0.6) / 6, T1[5] + 7 + (i * 5 + w) % 5 + d, T1[0] + w * i / 6, T1[5] + 3 + d); c.closePath(); }; f(2.6); c.fillStyle = rgbaOf(hexOf(t.deep), 0.5); c.fill(); f(0); c.fillStyle = '#c3d0da'; c.fill(); f(-1.6); c.fillStyle = '#f6f4ea'; c.fill(); }
    else if (o.tuft) for (const [T1, w, j, k] of ledges) { const R = Brush.rng(hash(j, k)), xs = T1[0] + w * R(0, 0.3), xe = xs + w * R(0.4, 0.8); for (const [i, m, l0] of [[0, 1.5, 7], [1, 1.8, 6.5], [2, 3.4, 5]]) { c.fillStyle = o.tuft[i]; c.beginPath(); for (let X = xs; X < xe; X += m) { const u = clamp((X - T1[0]) / w, 0, 0.999) * 4, z = Math.floor(u), Y = T1[z * 2 + 1] + (T1[z * 2 + 3] - T1[z * 2 + 1]) * (u - z); QB.leafTo(c, X, Y + 1.5, l0 * R(0.6, 1.3), i === 0 && R() < 0.5 ? R(0.8, 2.3) : -1.57 + R(-0.8, 0.8), 0.2); } c.fill(); } }
    yield;
  },
  // ledges that stick out of the side of a cliff, a few pixels: s = -1 its left side, 1 its right
  lips(c, t, K, ya, yb, s, o = {}) {
    const B = o.B || 82, sd = o.seed || 1, ink = QLand.ink(t), L = [], H1 = []; for (let k = Math.floor(ya / B) - 1; k <= yb / B + 1; k++) {
      const q = this.h(Math.round(K / T), k, 91 + s), y0 = this.bedY(k, K, B, sd) + (this.h(k, sd, 7) < 0.3 ? B * 0.22 : 0), y1 = this.bedY(k + 1, K, B, sd); if (q < 0.2 || y0 < ya + 12 || y1 > yb - 3) continue; const d = s * (3 + q * 6.5), v = z => y0 + (y1 - y0) * z, P = Quill.path(g => { g.moveTo(K - s * 3, y0 - 1); g.lineTo(K + d * 0.8, y0 + 1); g.lineTo(K + d, v(0.12)); g.lineTo(K + d * 0.62, v(0.34)); g.lineTo(K + d * 0.74, v(0.6)); g.lineTo(K + d * 0.2, v(0.86)); g.lineTo(K - s * 3, v(0.96)); g.closePath(); }), m = hexOf(t.col);
      Quill.fill(c, P, s > 0 ? qMix(m, '#fff0cf', 0.3) : qMix(m, t.deep, 0.42)); L.push([K - s * 3, y0 - 1, K + d * 0.8, y0 + 1, K + d, v(0.12), K + d * 0.62, v(0.34), K + d * 0.74, v(0.6), K + d * 0.2, v(0.86), K, v(0.96)]); H1.push([K, y0 + 1, K + d * 0.8, y0 + 2.6]); if (s < 0) for (let i = 0; i < 5; i++) L.push([K + d * 0.7, v(0.2 + i * 0.13), K, v(0.12 + i * 0.13)]);
      if (o.tuft && o.tuft !== 'snow' && q > 0.5) { const R = Brush.rng(hash(k, Math.round(K))); for (const [i, m2] of [[0, 9], [1, 8], [2, 4]]) { c.fillStyle = o.tuft[i]; c.beginPath(); for (let z = 0; z < m2; z++) QB.leafTo(c, K + s * R(-3, Math.abs(d) * 0.9), y0 + 1.5, R(4, 8), -1.57 + R(-0.8, 0.8), 0.22); c.fill(); } } else if (o.tuft === 'snow') { c.fillStyle = '#f6f4ea'; c.beginPath(); c.moveTo(K - s * 3, y0 - 3); c.lineTo(K + d * 0.9, y0 - 1.6); c.quadraticCurveTo(K + d * 1.15, y0 + 3, K + d * 0.6, y0 + 3); c.lineTo(K - s * 3, y0 + 2); c.fill(); }
    }
    Quill.lines(c, H1, 1.6, rgbaOf(qMix(t.stone, '#fff6de', 0.6), 0.7), { wob: 0.2 }); Quill.lines(c, L, 1.2, rgbaOf(hexOf(ink), 0.9), { wob: 0.3, seed: 7 });
  },

  // ----- cut stone. o: { row: how high a course is, plain: no carvings, dark: 0..1 }
  *masonry(c, t, x0, y0, x1, y1, o = {}) {
    const H2 = o.row || 30, s = o.seed || 1, h = this.h, ink = QLand.ink(t), inkA = a => rgbaOf(hexOf(ink), a), base = hexOf(t.col), gap = hexOf(qMix(t.deep, t.col2, 0.22)), moss = QB.pal({ leaf: o.moss || '#6d8246' }), K = [], CR = [], HA = [], HI = [], AR = [], AL = [], tufts = [], tint = ['#a08e70', '#7d8a92', '#97907c', '#6f7674', '#a99a84'];
    c.fillStyle = gap; c.fillRect(x0, y0, x1 - x0, y1 - y0); const rowY = k => k * H2 + (h(k, s, 13) - 0.5) * H2 * 0.24; let n = 0;
    for (let k = Math.floor(y0 / H2) - 1; k * H2 < y1 + H2; k++) {
      const Y0 = rowY(k) + 1.1, Y1 = rowY(k + 1) - 1.1, hh = Y1 - Y0, frieze = !o.plain && ((k % 9) + 9) % 9 === 4, W2 = frieze ? 60 : H2 * 1.9; for (let j = Math.floor(x0 / W2) - 2; j * W2 < x1 + W2 * 2; j++) {
        const at = i => (frieze ? i * W2 : (i + (h(i, k, s + 5) - 0.5) * 0.62 + (k & 1) * 0.5) * W2), a = at(j) + 1.1, b = at(j + 1) - 1.1, w = b - a, q = h(j, k, s + 15), z = h(j, k, s + 25), sd = hash(j + 7, k * 3 + s) & 1023; if (w < 6) continue; const R = Brush.rng(sd + 1), worn = 2.4 + z * 3.4, j2 = m => R(-m, m);
        const gone = !frieze && q < (o.gone === undefined ? 0.022 : o.gone), P = Quill.path(g => { g.moveTo(a + worn, Y0 + j2(0.8)); g.lineTo(a + w * 0.36, Y0 + j2(1.1)); g.lineTo(a + w * 0.7, Y0 + j2(1.1)); g.lineTo(b - worn, Y0 + j2(0.8)); g.quadraticCurveTo(b, Y0, b + j2(0.4), Y0 + worn); g.lineTo(b + j2(0.8), Y0 + hh * 0.55); g.lineTo(b + j2(0.4), Y1 - worn); g.quadraticCurveTo(b, Y1, b - worn, Y1 + j2(0.6)); g.lineTo(a + w * 0.5, Y1 + j2(1.1)); g.lineTo(a + worn, Y1 + j2(0.6)); g.quadraticCurveTo(a, Y1, a + j2(0.4), Y1 - worn); g.lineTo(a + j2(0.8), Y0 + hh * 0.5); g.lineTo(a + j2(0.4), Y0 + worn); g.quadraticCurveTo(a, Y0, a + worn, Y0); g.closePath(); }), e = P.s[0].q;
        if (gone) { P.on(c); c.fillStyle = qMix(t.deep, '#0e1014', 0.35); c.fill(); HI.push([a + 3, Y1 - 1.5, b - 3, Y1 - 1.5]); K.push([...e, e[0], e[1]]); for (let i = 0; i < 6; i++) HA.push([a + 2 + i * w / 7, Y0 + 9 + i % 3 * 3, a + 6 + i * w / 7, Y0 + 1]); tufts.push([a + w * 0.5, Y1 - 1, w * 0.4, sd]); continue; }
        const m = qMix(qMix(base, tint[Math.floor(z * 4.99)], 0.12 + 0.3 * q), q > 0.86 ? t.stone : q < 0.2 ? t.col2 : base, 0.4); P.on(c); c.fillStyle = m; c.fill();
        // light along its top and right, shade along its foot and left; the hollows of an old face
        c.save(); c.clip(); c.fillStyle = rgbaOf(qMix(m, '#fff2d4', 0.6), 0.5); c.beginPath(); c.moveTo(a, Y0); c.lineTo(b, Y0); c.lineTo(b, Y1 - 3); c.lineTo(b - 3.4, Y1 - 7); c.lineTo(b - 4.6, Y0 + 5.4); c.lineTo(a + 6, Y0 + 3.6); c.closePath(); c.fill(); c.fillStyle = rgbaOf(hexOf(t.deep), 0.4); c.beginPath(); c.moveTo(a, Y0 + 3); c.lineTo(a, Y1); c.lineTo(b - 2, Y1); c.lineTo(b - 9, Y1 - 4.4); c.lineTo(a + 7, Y1 - 5.6); c.lineTo(a + 4.6, Y0 + 9); c.closePath(); c.fill();
        for (let i = 0; i < 3; i++) { const l = R(14, 40); c.save(); c.translate(R(a, b), R(Y0, Y1)); c.rotate(R(-0.5, 0.5)); c.globalAlpha = R(0.16, 0.38); c.drawImage(Quill.stamp(hexOf(R.pick([qMix(m, '#fff0cf', 0.4), qMix(m, t.deep, 0.45), qMix(m, '#7f8a5c', 0.4)])), 1 + i), -l / 2, -l * 0.17, l, l * 0.34); c.restore(); } c.restore();
        K.push([...e, e[0], e[1]]); for (let i = 0; i < 5; i++) if (R() < 0.8) HA.push([a + 2 + i * w * 0.16, Y1 - 1, a + 6 + i * w * 0.16, Y1 - 5 - R(0, 5)]); for (let i = 0; i < 3; i++) HA.push([a + 1, Y0 + 9 + i * hh * 0.22, a + 5 + R(0, 4), Y0 + 4 + i * hh * 0.22]);
        if (z > 0.72 && !frieze) { let x = a + R(0.2, 0.8) * w, y = Y0 + 1; const L = [x, y]; for (let i = 0; i < 4; i++) L.push(x += R(-6, 6), y += hh * R(0.14, 0.3)); CR.push(L); }
        // carving: a band of it now and then, single stones here and there
        const cx = (a + b) / 2, cy = (Y0 + Y1) / 2; if (frieze) { const kind = ((k % 27) + 27) % 27 / 9 | 0, r = hh * 0.32; if (kind === 0) { for (let i = 0; i < 3; i++) AR.push([a + w * (i + 0.1) / 3, cy + r, a + w * (i + 0.5) / 3, cy - r, a + w * (i + 0.9) / 3, cy + r]); } else if (kind === 1) for (const d of [-0.24, 0.24]) { const L = []; for (let i = 0; i <= 14; i++) { const v = i * 0.72 + (d > 0 ? 3.14 : 0), f = r * (1 - i / 17); L.push(cx + d * w + Math.cos(v) * f, cy + Math.sin(v) * f); } AR.push(L); } else for (const d of [-1, 0, 1]) { const L = []; for (let i = 0; i <= 12; i++) L.push(cx + d * w * 0.31 + Math.cos(i * 0.524) * r * 0.72, cy + Math.sin(i * 0.524) * r * 0.72); AR.push(L); if (d) AR.push([cx + d * w * 0.31 - r * 0.25, cy, cx + d * w * 0.31 + r * 0.25, cy]); } AR.push([a + 1, Y0 + 3.4, b - 1, Y0 + 3.4], [a + 1, Y1 - 3.4, b - 1, Y1 - 3.4]); }
        else if (!o.plain && w > H2 * 1.5 && h(j, k, s + 35) < 0.07) { const r = hh * 0.3, L = []; for (let i = 0; i <= 14; i++) L.push(cx + Math.cos(i * 0.449) * r, cy + Math.sin(i * 0.449) * r); AR.push(L); if (sd & 1) for (let i = 0; i < 8; i++) { const v = i * 0.785; AR.push([cx + Math.cos(v) * r * 1.12, cy + Math.sin(v) * r * 1.12, cx + Math.cos(v) * r * 1.42, cy + Math.sin(v) * r * 1.42]); } else { const M = []; for (let i = 0; i <= 9; i++) M.push(cx + r * 0.36 + Math.cos(1.9 + i * 0.27) * r * 0.86, cy + Math.sin(1.9 + i * 0.27) * r * 0.86); AR.push(M); } }
        if (h(j, k, s + 45) < (o.weeds === undefined ? 0.13 : o.weeds)) tufts.push([a + w * R(0.1, 0.9), Y1 + 1, R(8, 20), sd]);
      }
      if (++n % 3 === 0) yield;
    }
    Quill.lines(c, HA, 0.85, inkA(0.45), { wob: 0.2, seed: 9 }); Quill.lines(c, K, 1.15, inkA(0.82), { wob: 0.3, seed: 5, a: 0.02, b: 0.03 }); yield; Quill.lines(c, CR, 1.1, inkA(0.74), { wob: 0.5, seed: 4, a: 0, b: 0.7 }); Quill.carve(c, AR, 1.7, inkA(0.72), { smooth: false, seed: 3, lite: 'rgba(255,240,208,0.4)' }); yield;
    // moss and small weeds in the joints
    for (const [x, y, w, sd] of tufts) { const R = Brush.rng(sd + 3); for (const [cl, m, d] of [[moss.dark, 12, 0], [moss.mid, 11, -1], [moss.lite, 5, -2]]) { c.fillStyle = cl; c.beginPath(); for (let i = 0; i < m; i++) QB.leafTo(c, x + R(-0.6, 0.6) * w, y + d + R(-1.5, 1.5), R(2.6, 5.4), R(0.5, 2.6) * (R() < 0.35 ? -1 : 1), 0.5); c.fill(); } if (sd % 4 === 0) { const l = R(10, 26); Quill.line(c, [x, y, x + R(-3, 3), y + l * 0.5, x + R(-4, 4), y + l], 1.1, moss.dark, { smooth: true, a: 0, b: 0.7, wob: 0 }); c.fillStyle = moss.mid; c.beginPath(); for (let v = 0.15; v < 1; v += 0.17) QB.leafTo(c, x, y + l * v, 4, v * 20 % 2 < 1 ? 0.5 : 2.6, 0.5); c.fill(); } }
    yield;
  },

  // ----- soil. top(x): how high the grass lies over that spot
  surface(tx, S) { const g = G.level.grid; let y = g.length - 1; while (y > 0 && S(tx, y)) y--; return y + 1; },
};
