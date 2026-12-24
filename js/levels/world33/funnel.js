/* Pip & Bo - World 33: a real tornado for 33-1 and 33-4 (Dec 2026).
   The tube is a strip of torn smoke wrapped round a cylinder and turned a few degrees at a time: 24 pictures per colour,
   made on the first use. Drawing one funnel copies about forty thin slices of them, each as wide, as far over and as far
   round as that height of the funnel is, so it bends, snakes and spins like one body.
     FUNNEL.draw(x, y, h, t, o)     a funnel standing on (x, y), h px tall. o: foot, top (widths in px), lean (px the top is
                                    ahead of the foot), snake (px it wriggles), pal ('pip' 'bo' 'water' 'fire' 'storm' 'night'),
                                    spin (turns per second), a (alpha), veil (0..1 the thin outer skin), mouth (true: you look
                                    down into the open top), fine (true: thinner slices, for a giant one)
     FUNNEL.at(v, x, y, h, t, o)    { x, y, r } of the tube at height v (0 the ground .. 1 the top), to hang things round it
     FUNNEL.skirt(x, y, r, t, o)    the dust boiling round its foot: o.col, o.front (true: the near half), o.n, o.k
     FUNNEL.bits(x, y, h, t, o)     small stuff going round: o.n, o.cols, o.front, o.seed
     FUNNEL.PAL                     dark, middle and light of each colour */
'use strict';

const FUNNEL = {
  N: 24, FW: 128, FH: 256, _reel: {}, _n: null, _m: {},
  PAL: {
    pip: [[58, 38, 34], [158, 112, 78], [255, 222, 168]], bo: [[34, 40, 62], [104, 122, 152], [224, 238, 255]],
    water: [[24, 62, 88], [92, 160, 186], [236, 252, 255]], fire: [[96, 18, 8], [240, 104, 24], [255, 238, 150]],
    storm: [[26, 30, 34], [92, 98, 96], [206, 208, 190]], night: [[18, 20, 40], [70, 76, 112], [178, 190, 230]],
  },
  // torn smoke: a height field that closes on itself every third of a turn
  noise() {
    if (this._n) return this._n; const U = 192, V = 256, out = new Float32Array(U * V), sm = x => x * x * (3 - 2 * x);
    const lat = (fu, fv, seed) => { const g = []; for (let i = 0; i < fu * (fv + 1); i++) { const s = Math.sin(i * 127.1 + seed * 311.7) * 43758.5453; g.push(s - Math.floor(s)); } return (u, v) => { const a = u * fu, b = v * fv, i = Math.floor(a), j = Math.floor(b), x = sm(a - i), y = sm(b - j), q = (m, n) => g[((m % fu) + fu) % fu + n * fu], n2 = Math.min(j + 1, fv); return (q(i, j) * (1 - x) + q(i + 1, j) * x) * (1 - y) + (q(i, n2) * (1 - x) + q(i + 1, n2) * x) * y; }; };
    const A = lat(3, 8, 1), B = lat(6, 19, 2), C2 = lat(12, 44, 3), D = lat(24, 90, 4);
    for (let j = 0; j < V; j++) for (let i = 0; i < U; i++) { const v = j / V, u = i / U + v * 2; out[j * U + i] = clamp((A(u, v) * 0.46 + B(u, v) * 0.32 + C2(u, v) * 0.16 + D(u, v) * 0.06 - 0.24) * 1.9, 0, 1); }
    return (this._n = out);
  },
  reel(pal) {
    if (this._reel[pal]) return this._reel[pal];
    const { N, FW, FH } = this, n = this.noise(), P = this.PAL[pal], cv = document.createElement('canvas'); cv.width = N * FW; cv.height = FH;
    const c = cv.getContext('2d'), im = c.createImageData(N * FW, FH), d = im.data, U = 192;
    for (let i = 0; i < FW; i++) {
      const X = (i + 0.5) / FW * 2 - 1, th = Math.asin(X) / 6.283185 * 3, z = Math.sqrt(1 - X * X), lit = clamp(0.3 + z * 0.42 + X * 0.4, 0.16, 1), e = clamp((1 - Math.abs(X)) / 0.34, 0, 1), edge = e * e * (3 - 2 * e);
      for (let f = 0; f < N; f++) {
        const u0 = Math.floor((((th + f / N) % 1 + 1) % 1) * U);
        for (let j = 0; j < FH; j++) {
          const k = n[j * U + u0], q = clamp(k * 0.75 + lit * 0.62 - 0.22, 0, 1), a = q < 0.5 ? P[0] : P[1], b = q < 0.5 ? P[1] : P[2], w = q < 0.5 ? q * 2 : q * 2 - 1, o = (j * N * FW + f * FW + i) * 4;
          d[o] = a[0] + (b[0] - a[0]) * w; d[o + 1] = a[1] + (b[1] - a[1]) * w; d[o + 2] = a[2] + (b[2] - a[2]) * w; d[o + 3] = 255 * edge * clamp(0.7 + k * 0.42, 0, 1) * clamp(e * 1.4 + k - 0.5, 0, 1);
        }
      }
    }
    c.putImageData(im, 0, 0); return (this._reel[pal] = cv);
  },
  at(v, x, y, h, t, o) {
    const foot = o.foot || 30, top = o.top || 160, g = 0.22 * v + 0.78 * Math.pow(v, 2.1), wob = 1 + 0.05 * Math.sin(v * 11 - t * 6) + 0.03 * Math.sin(v * 23 - t * 9);
    return { x: x + (o.lean || 0) * Math.pow(v, 1.35) + (o.snake || 0) * Math.sin(v * 4.4 + t * 1.9 + (o.seed || 0)) * v * (1.15 - v) * 2.2, y: y - h * v, r: (foot + (top - foot) * g) * wob / 2 };
  },
  // (put together on a canvas of its own first, on whole pixels, so no seam shows between the slices)
  draw(x, y, h, t, o = {}) {
    const reel = this.reel(o.pal || 'storm'), { N, FW, FH } = this, q = clamp((ctx.getTransform().a || 1), 0.3, 1.6), top = o.top || 160, half = top * 0.75 + Math.abs(o.lean || 0) + (o.snake || 0) + 20;
    const w = Math.ceil(half * 2 * q), hh = Math.ceil((h + 4) * q), cv = this._cv || (this._cv = document.createElement('canvas'));
    if (cv.width < w || cv.height < hh) { cv.width = Math.max(cv.width, w); cv.height = Math.max(cv.height, hh); }
    const c = cv.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, w, hh); c.imageSmoothingEnabled = true;
    const n = clamp(Math.round(hh / 7), 18, o.fine ? 150 : 54), spin = o.spin || 1.2, layer = (k, alpha, sp, off) => {
      c.globalAlpha = alpha; let y0 = hh;
      for (let i = 0; i < n; i++) {
        const y1 = Math.round(hh * (1 - (i + 1) / n)), v = (i + 0.5) / n, p = this.at(v, 0, 0, h, t, o), r = p.r * k * q, f = ((Math.floor((t * sp + off) * N) % N) + N) % N;
        c.drawImage(reel, f * FW, (1 - v) * (FH - 8), FW, FH / n, (half + p.x) * q - r, y1, r * 2, y0 - y1); y0 = y1;
      }
    };
    if (o.veil !== 0) layer(1.34, 0.34 * (o.veil || 1), spin * 1.7, 0.4);
    layer(1, 1, spin * 3, 0);
    if (o.veil !== 0) layer(0.62, 0.4, spin * 4.4, 0.7);
    ctx.save(); ctx.globalAlpha *= o.a === undefined ? 0.96 : o.a; ctx.imageSmoothingEnabled = true; ctx.drawImage(cv, 0, 0, w, hh, x - half, y - hh / q, w / q, hh / q); ctx.restore();
    if (o.mouth) this.mouth(x, y, h, t, o);
  },
  mouth(x, y, h, t, o) {
    const p = this.at(1, x, y, h, t, o), pal = o.pal || 'storm', s = this.swirl(pal), r = p.r * 1.16;
    ctx.save(); ctx.translate(p.x, p.y + 2); ctx.scale(1, 0.34); ctx.imageSmoothingEnabled = true; ctx.rotate(t * 5.2 * (o.spin || 1.2)); ctx.drawImage(s, -r, -r, r * 2, r * 2); ctx.restore();
  },
  // the open top from above: arms of cloud turning into the dark
  swirl(pal) {
    if (this._m[pal]) return this._m[pal]; const S = 256, cv = document.createElement('canvas'); cv.width = cv.height = S; const c = cv.getContext('2d'), im = c.createImageData(S, S), d = im.data, n = this.noise(), P = this.PAL[pal];
    for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) {
      const X = (i + 0.5) / S * 2 - 1, Y = (j + 0.5) / S * 2 - 1, r = Math.hypot(X, Y), o = (j * S + i) * 4; if (r >= 1) continue;
      const th = Math.atan2(Y, X) / 6.283185, u = ((th * 3 + 6 + Math.log(r + 0.08) * 1.5) % 1 + 1) % 1, k = n[Math.min(255, Math.floor(r * 200)) * 192 + Math.floor(u * 192)], arm = 0.5 + 0.5 * Math.sin(u * 6.283185);
      const q = clamp((k * 0.5 + arm * 0.4 + 0.15) * clamp(r * 1.7 - 0.28, 0, 1.15), 0, 1), a = q < 0.5 ? P[0] : P[1], b = q < 0.5 ? P[1] : P[2], w = q < 0.5 ? q * 2 : q * 2 - 1, dk = clamp(r * 1.8, 0.35, 1);
      d[o] = (a[0] + (b[0] - a[0]) * w) * dk; d[o + 1] = (a[1] + (b[1] - a[1]) * w) * dk; d[o + 2] = (a[2] + (b[2] - a[2]) * w) * dk; d[o + 3] = 255 * clamp((1 - r) * 2.6 - (1 - k) * 0.5, 0, 1) * clamp(0.6 + k * 0.6 + (r < 0.6 ? 0.4 : 0), 0, 1);
    }
    c.putImageData(im, 0, 0); return (this._m[pal] = cv);
  },
  skirt(x, y, r, t, o = {}) {
    const n = o.n || 11, sp = softPuff(o.col || 'rgba(150,120,84,0.9)'), k = o.k || 1;
    ctx.save();
    for (let i = 0; i < n; i++) {
      const a = ((i + 0.3 * Math.sin(i * 7.3)) / n) * 6.283 - t * (3.1 + (i % 3) * 0.5), s = Math.sin(a); if (o.front ? s < 0 : s >= 0) continue;
      const w = 0.86 + 0.3 * Math.sin(i * 5.1 + t * 3), R = r * (0.62 + 0.3 * ((i * 37 % 10) / 10)) * w * k, X = x + Math.cos(a) * r * 1.02 * w, Y = y + s * r * 0.4 - R * 0.42;
      ctx.globalAlpha = 0.55 + 0.25 * Math.sin(i * 3.7); ctx.drawImage(sp, X - R, Y - R * 0.86, R * 2, R * 1.72);
    }
    ctx.restore();
  },
  bits(x, y, h, t, o = {}) {
    const n = o.n || 20, cols = o.cols || ['#5e4a34', '#8a7a4a', '#c8b06a'];
    ctx.save();
    for (let i = 0; i < n; i++) {
      const h1 = Math.abs(Math.sin(i * 12.99 + (o.sd || 0))) % 1, h2 = Math.abs(Math.sin(i * 78.2 + 1.3)) % 1, v = (h1 + t * (0.05 + h2 * 0.09)) % 1, p = this.at(v, x, y, h, t, o), a = i * 2.4 - t * (5.2 - v * 2.6) * (0.8 + h2 * 0.4), s = Math.sin(a);
      if (o.front ? s < 0 : s >= 0) continue;
      const R = p.r * (1.04 + h2 * 0.5) + 5, sz = (2 + h2 * 5) * (o.s || 1); ctx.globalAlpha = Math.min(1, v * 7, (1 - v) * 6) * 0.95; ctx.fillStyle = cols[i % cols.length];
      ctx.save(); ctx.translate(p.x + Math.cos(a) * R, p.y + s * R * 0.3); ctx.rotate(t * (4 + h2 * 9) + i); ctx.fillRect(-sz, -sz * 0.35, sz * 2, sz * 0.7); ctx.restore();
    }
    ctx.restore();
  },
};
KEPT.push(() => { FUNNEL._reel = {}; });
LOST.push(() => { FUNNEL._m = {}; });
