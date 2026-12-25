/* Pip & Bo - Quill's sense of volume (Dec 2026): clouds and tree crowns as one lit mass instead of a pile of discs.

     const H = QForm.heap(B, [x, y, w, h], n)   B = [[x, y, r, z, lump], ...]: balls, nearer ones with a higher z. n = cells to a px.
                                                lump = the bigger ball this one sits on: it is lit as part of that one
     H.at(x, y)    how light it is there, 0..1; -1 = nothing there. In the creases and underneath it is dark
     H.who(x, y)   which ball one sees there, -1 = none
                   o: warp: [how far, over how many px] pulls it out of shape, big: 0..1 how much the great shapes count
     QForm.wash(c, H, [dark ... light], o)      lays it on like gouache: a few tones with ragged borders. Clip first
     QForm.creases(B, H, o)                     where a pen would go: the rims one can see, cut where another ball covers them:
                                                [[points, how deep the step behind it is 0..1], ...]
   Light from the upper right, as everywhere (Quill.LIGHT). */
'use strict';

const QForm = {
  _n2: null,
  // smooth noise in two directions, 0..1, the same everywhere for the same place
  n2(x, y) {
    if (!this._n2) { this._n2 = new Float32Array(4096); for (let i = 0; i < 4096; i++) this._n2[i] = (hash(i * 7 + 3, i * 13 + 5) % 1000) / 999; }
    const N = this._n2, i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g), a = (i & 63) + (j & 63) * 64, b = (i + 1 & 63) + (j & 63) * 64, c = (i & 63) + (j + 1 & 63) * 64, d = (i + 1 & 63) + (j + 1 & 63) * 64;
    return (N[a] * (1 - u) + N[b] * u) * (1 - v) + (N[c] * (1 - u) + N[d] * u) * v;
  },
  blur(A, w, h, r) {   // twice a box, both ways
    r = Math.max(1, Math.round(r)); const B = new Float32Array(A.length), k = 1 / (2 * r + 1); for (let q = 0; q < 2; q++) {
      for (let y = 0; y < h; y++) { const o = y * w; let s = A[o] * (r + 1); for (let i = 1; i <= r; i++) s += A[o + Math.min(w - 1, i)]; for (let x = 0; x < w; x++) { B[o + x] = s * k; s += A[o + Math.min(w - 1, x + r + 1)] - A[o + Math.max(0, x - r)]; } }
      for (let x = 0; x < w; x++) { let s = B[x] * (r + 1); for (let i = 1; i <= r; i++) s += B[x + Math.min(h - 1, i) * w]; for (let y = 0; y < h; y++) { A[x + y * w] = s * k; s += B[x + Math.min(h - 1, y + r + 1) * w] - B[x + Math.max(0, y - r) * w]; } }
    } return A;
  },
  heap(B, box, n = 1, o = {}) {
    const [x0, y0, bw, bh] = box, w = Math.max(2, Math.ceil(bw * n)), h = Math.max(2, Math.ceil(bh * n)), Z = new Float32Array(w * h).fill(-1e9), I = new Int16Array(w * h).fill(-1), fl = o.flat || 0.94; let lo = 1e9, sum = 0;
    B.forEach(([bx, by, r, z = 0], i) => { sum += r; lo = Math.min(lo, z); const cx = (bx - x0) * n, cy = (by - y0) * n, R = r * n, R2 = R * R, ry = R * fl; for (let y = Math.max(0, Math.ceil(cy - ry)); y <= Math.min(h - 1, cy + ry); y++) { const dy = (y - cy) / fl, m = R2 - dy * dy; if (m <= 0) continue; const e = Math.sqrt(m); for (let x = Math.max(0, Math.ceil(cx - e)); x <= Math.min(w - 1, cx + e); x++) { const dx = x - cx, q = z + Math.sqrt(m - dx * dx) / n, k = y * w + x; if (q > Z[k]) { Z[k] = q; I[k] = i; } } } });
    // the light comes from how the surface leans: once with its small bumps, once only the great shapes
    const mean = o.mean || sum / B.length, far = lo - mean * 0.2, S1 = new Float32Array(w * h), S2 = new Float32Array(w * h), V = new Float32Array(w * h).fill(-1); for (let k = 0; k < w * h; k++) S1[k] = S2[k] = I[k] < 0 ? far : Z[k]; this.blur(S1, w, h, mean * n * (o.fine || 0.2)); this.blur(S2, w, h, mean * n * (o.wide || 1.1));
    const big = o.big === undefined ? 0.5 : o.big, dim = o.dim === undefined ? 0.5 : o.dim, deep = o.deep === undefined ? 0.2 : o.deep, lean = (S, k, x, y) => { const gx = (S[k + (x < w - 1 ? 1 : 0)] - S[k - (x > 0 ? 1 : 0)]) * n / 2, gy = (S[k + (y < h - 1 ? w : 0)] - S[k - (y > 0 ? w : 0)]) * n / 2; return (-gx * 0.5 + gy * 0.76 + 0.42) / Math.sqrt(1 + gx * gx + gy * gy); };
    for (let y = 0, k = 0; y < h; y++) for (let x = 0; x < w; x++, k++) if (I[k] >= 0) V[k] = clamp(0.35 + (lean(S1, k, x, y) * (1 - big) + lean(S2, k, x, y) * big) * 0.6 - dim * clamp((S2[k] - S1[k]) / (mean * 0.8), -0.25, 1) - deep * clamp(y / h * 1.4 - 0.4, 0, 1), 0, 1);
    // nothing in nature is a circle: the whole of it is pulled out of shape a little. A point p is seen at from(p)
    const q = o.warp, f1 = q ? 1 / q[1] : 0, W = (X, Y) => (q ? [((this.n2(X * f1 + 7, Y * f1) - 0.5) * 2 + (this.n2(X * f1 * 3.7, Y * f1 * 3.7 + 9) - 0.5) * 0.7) * q[0], ((this.n2(X * f1, Y * f1 + 31) - 0.5) * 2 + (this.n2(X * f1 * 3.7 + 17, Y * f1 * 3.7) - 0.5) * 0.7) * q[0]] : [0, 0]);
    let V2 = V, I2 = I; if (q) { V2 = new Float32Array(w * h).fill(-1); I2 = new Int16Array(w * h).fill(-1); for (let y = 0, k = 0; y < h; y++) for (let x = 0; x < w; x++, k++) { const d = W(x0 + x / n, y0 + y / n), i = Math.round(x + d[0] * n), j = Math.round(y + d[1] * n); if (i < 0 || j < 0 || i >= w || j >= h) continue; V2[k] = V[j * w + i]; I2[k] = I[j * w + i]; } }
    const ix = (X, Y) => { const i = Math.round((X - x0) * n), j = Math.round((Y - y0) * n); return i < 0 || j < 0 || i >= w || j >= h ? -1 : j * w + i; };
    return { w, h, n, x0, y0, V: V2, I: I2, mean, from: (X, Y) => { const d = W(X, Y), e = W(X - d[0], Y - d[1]); return [X - e[0], Y - e[1]]; }, at: (X, Y) => { const k = ix(X, Y); return k < 0 ? -1 : V2[k]; }, who: (X, Y) => { const k = ix(X, Y); return k < 0 ? -1 : I2[k]; }, own: (X, Y) => { const k = ix(X, Y); return k < 0 ? -1 : I[k]; }, z: (X, Y) => { const k = ix(X, Y); return k < 0 || I[k] < 0 ? -1e9 : Z[k]; } };
  },
  // only the largest piece of a heap stays: no scrap floats beside it on its own
  oneOf(H) {
    const { w, h, V, I } = H, of = new Int32Array(w * h), Q = new Int32Array(w * h), n = [0]; let best = 0;
    for (let s = 0; s < w * h; s++) {
      if (V[s] < 0 || of[s]) continue; const id = n.length; let a = 0, b = 0; of[s] = id; Q[b++] = s;
      while (a < b) { const k = Q[a++], x = k % w; for (const q of [x > 0 ? k - 1 : -1, x < w - 1 ? k + 1 : -1, k - w, k + w]) if (q >= 0 && q < w * h && V[q] >= 0 && !of[q]) { of[q] = id; Q[b++] = q; } }
      n.push(b); if (b > n[best]) best = id;
    }
    for (let k = 0; k < w * h; k++) if (of[k] && of[k] !== best) { V[k] = -1; I[k] = -1; }
    return H;
  },
  wash(c, H, ramp, o = {}) {
    const { w, h, V, n } = H, cv = document.createElement('canvas'); cv.width = w; cv.height = h; const g = cv.getContext('2d'), im = g.createImageData(w, h), d = im.data, cols = ramp.map(q => qRgba(hexOf(q))), m = cols.length - 1, rag = o.rag === undefined ? 0.9 : o.rag, soft = o.soft === undefined ? 0.2 : o.soft, s1 = (o.grain || 0.055) / n, s2 = s1 * 3.1, sd = (o.seed || 1) * 5.3;
    for (let y = 0, k = 0; y < h; y++) for (let x = 0; x < w; x++, k++) {
      if (V[k] < 0) continue; const N = this.n2((x + y * 0.5) * s1 + sd, (y - x * 0.35) * s1 * 1.9 + sd) * 0.65 + this.n2((x + y * 0.6) * s2, (y - x * 0.4) * s2 * 2 + sd) * 0.35 - 0.5, t = clamp(V[k] * m + N * rag, 0, m), i = Math.min(m - 1, Math.floor(t)), f = clamp((t - i - 0.5 + soft) / (2 * soft), 0, 1), a = cols[i], b = cols[i + 1], j = k * 4, u = f * f * (3 - 2 * f) * 0.72 + (t - i) * 0.28;
      d[j] = a[0] + (b[0] - a[0]) * u; d[j + 1] = a[1] + (b[1] - a[1]) * u; d[j + 2] = a[2] + (b[2] - a[2]) * u; d[j + 3] = 255;
    }
    g.putImageData(im, 0, 0); c.drawImage(cv, H.x0, H.y0, w / n, h / n);
  },
  creases(B, H, o = {}) {
    const out = [], fl = o.flat || 0.94, min = o.min || 0.12; B.forEach(([bx, by, r], i) => {
      const m = Math.max(10, Math.min(56, Math.round(r * 6.283 / (o.step || 3.4)))); let run = [], big = 0; const end = () => { if (run.length >= 6) out.push([run, clamp(big, 0, 1), i]); run = []; big = 0; }, start = Math.round(m * 0.25);
      for (let k = 0; k <= m; k++) { const a = (k + start) / m * 6.283, co = Math.cos(a), si = Math.sin(a) * fl, own = H.own(bx + co * r * 0.95, by + si * r * 0.95) === i, z = H.z(bx + co * r * 1.05, by + si * r * 1.05), gap = z < -1e8 ? 1 : (H.z(bx + co * r * 0.95, by + si * r * 0.95) - z) / H.mean; if (own && gap > min) { run.push(...H.from(bx + co * r, by + si * r)); big = Math.max(big, gap); } else end(); } end();
    }); return out;
  },
};
