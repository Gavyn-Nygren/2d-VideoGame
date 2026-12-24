/* Pip & Bo - 20-1 Volcano Dragon: everything that glows and flows, drawn with the pen (Dec 2026).

     VDF.top(x)                  where the lava's surface is on the way home: the land itself, but level in the pits behind the jumps
     VDF.river(x0, x1, V, t)     the lava they ride home on: over every jump it falls into a pool and runs on from there
     VDF.level(x0, x1, y, d, t)  lava that stands (a pool), d deep
     VDF.sheet(a, b, t)          lava that runs in over the floor of the den from a, its front at b
     VDF.fountain(x, y, h, t)    lava thrown up out of a vent, h high
     VDF.wave(w, F, h, t, V)     the big one: a hill of half cooled lava that breaks at w, h high
   Painted sheets, made once and slid along (as js/quill-water.js does it), with a few live strokes over them. */
'use strict';

const VDF = {
  K: { hot: '#fff2bd', lite: '#ffd05e', mid: '#fb9330', low: '#dd5a22', deep: '#8f2c1a', crust: '#3b2022', crust2: '#6e4238', line: '#2c0f0c' },
  FALL: { deep: '#c04a20', mid: '#f5882c', lite: '#ffc956', foam: '#fff0b8', line: '#4a160e' },
  WATER: { deep: '#7d98a6', mid: '#a9bdc6', lite: '#dfe6e4', foam: '#f4efe4', line: '#41525e' }, // the pond at the end
  LEN: 640,
  tile(x, l, f) { for (const d of [-this.LEN, 0, this.LEN]) if (x + d + l > -4 && x + d - l < this.LEN + 36) f(x + d); },
  ramp(u) { const K = this.K, S = [K.hot, K.lite, K.mid, K.low, K.deep, K.crust], v = clamp(u, 0, 0.999) * 5, i = Math.floor(v); return hexOf(qMix(S[i], S[i + 1], v - i)); },
  // the running body, 640 long and 100 deep; 32 px of it twice, so that a slice never meets the seam
  body() {
    return QThings.pic('vdLava', this.LEN + 32, 104, 0, 0, c => {
      const R = Brush.rng(23), K = this.K, L2 = this.LEN + 32; const g = c.createLinearGradient(0, 0, 0, 100); for (const [u, k] of [[0, 0.06], [0.14, 0.2], [0.36, 0.38], [0.62, 0.58], [0.86, 0.8], [1, 0.92]]) g.addColorStop(u, this.ramp(k)); c.fillStyle = g; c.fillRect(0, 0, L2, 100);
      for (let i = 0; i < 560; i++) { const u = Math.pow(R(), 1.25), y = 3 + u * 94, l = R(34, 130) * (1 - u * 0.3), x = R(0, this.LEN), q = this.ramp(clamp(0.02 + u * 0.8 + R(-0.18, 0.18), 0, 0.86)), v = R.int(1, 4), a = R(0.3, 0.75), k = R(0.07, 0.13), r = R(-0.03, 0.03); this.tile(x, l / 2, X => { c.save(); c.translate(X, y); c.rotate(r); c.globalAlpha = a; c.drawImage(Quill.stamp(q, v), -l / 2, -l * k / 2, l, l * k); c.restore(); }); }
      // the pen: long threads that swing a little, closer and darker the deeper it runs; pale ones near the top
      const D = [], H1 = [], M = [], thr = (y, l, x, f) => { const p = R(0, 6), z = R(0.8, 2.6); this.tile(x, l / 2, X => { const q = []; for (let i = 0; i <= 6; i++) q.push(X + (i / 6 - 0.5) * l, y + Math.sin(i * 1.1 + p) * z); f.push(q); }); };
      for (let i = 0; i < 64; i++) { const u = Math.pow(R(), 0.55); thr(20 + u * 74, R(30, 120), R(0, this.LEN), i % 3 ? D : M); } for (let i = 0; i < 46; i++) thr(4 + 40 * Math.pow(R(), 1.5), R(30, 110), R(0, this.LEN), H1);
      Quill.lines(c, D, 1.1, rgbaOf(K.deep, 0.75), { smooth: true, wob: 0.2, seed: 3, a: 0.5, b: 0.5 }); Quill.lines(c, M, 2.6, rgbaOf(K.low, 0.5), { smooth: true, wob: 0.3, seed: 5, a: 0.5, b: 0.5 }); Quill.lines(c, H1, i => 1 + i % 4 * 0.5, rgbaOf(K.hot, 0.8), { smooth: true, wob: 0.2, seed: 7, a: 0.4, b: 0.6 });
      // at the bottom it has gone stiff: a torn dark crust, and under it nothing
      const T1 = [], e = X => 82 + 7 * Quill.n1(3, X * 20 / this.LEN % 20) + 4 * Quill.n1(5, X * 60 / this.LEN % 60); c.fillStyle = K.crust; c.beginPath(); for (let X = 0; X <= L2; X += 6) c.lineTo(X, e(X)); c.lineTo(L2, 104); c.lineTo(0, 104); c.fill(); for (let X = 0; X <= L2; X += 6) T1.push(X, e(X)); Quill.line(c, T1, 1.8, K.line, { wob: 0, a: 0, b: 0 }); c.globalCompositeOperation = 'destination-out'; c.beginPath(); for (let X = 0; X <= L2; X += 5) c.lineTo(X, 94 + 5 * Quill.n1(7, X * 40 / this.LEN % 40)); c.lineTo(L2, 110); c.lineTo(0, 110); c.fill();
    }, 1.35);
  },
  // the skin that rides on it: plates of black crust with a lit edge, hot where they are cracked. Two rows, and never one plate
  // over another: `plates` says from where to where each of them lies in the picture, so that one can be laid down by itself
  ROWS: [[0, 28], [28, 44]],
  plates() {
    if (this._pl) return this._pl; const R = Brush.rng(61), L = this.LEN, out = [];
    for (const row of [0, 1]) {
      const W = [], G = []; for (let i = 0; i < (row ? 11 : 9); i++) { W.push(row ? R(16, 46) : R(30, 88)); G.push(R(0.15, 1)); } const over = i => W[i] * 0.09 + 6, free = L - W.reduce((q, w, i) => q + w + over(i), 0), all = G.reduce((q, v) => q + v, 0); let x = 0;
      W.forEach((w, i) => { x += free * G[i] / all; const a = x, m = w + over(i); x += m; out.push({ row, a, m, x: a + m / 2, y: row ? R(24, 48) : R(0, 3), w, h: row ? R(6, 11) : R(10, 17), s: out.length * 5 + 3 }); });
    }
    return (this._pl = out);
  },
  skin() {
    return QThings.pic('vdSkin', this.LEN, 72, 0, 12, c => {
      const R = Brush.rng(62), K = this.K; for (const { row, x, y, w, h, s } of this.plates()) {
        const n = Math.max(5, Math.round(w / 9)), U = [], D = []; for (let k = 0; k <= n; k++) { const u = k / n, e = Math.sin(u * 3.1416); U.push([(u - 0.5) * w, -h * 0.5 * Math.pow(e, 0.8) + (k % n ? R(-1.5, 1.5) : 0)]); D.push([(u - 0.5) * w * 0.94, h * 0.46 * Math.pow(e, 0.75) + (k % n ? R(-1.2, 1.2) : 0)]); }
        const cr = [[R(-0.3, 0.1) * w, -h * 0.4], [R(-0.1, 0.2) * w, h * 0.5]];
        c.save(); c.translate(x, y); if (row) c.globalAlpha = 0.75; const P = Quill.path(g => { U.forEach((p, k) => (k ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); D.slice().reverse().forEach(p => g.lineTo(p[0], p[1])); g.closePath(); });
        c.save(); c.translate(0, 2.4); c.scale(1.07, 1.24); Quill.fill(c, P, rgbaOf(K.hot, 0.75)); c.restore(); Quill.fill(c, P, K.crust); c.save(); P.on(c); c.clip(); c.fillStyle = K.crust2; c.beginPath(); U.forEach(p => c.lineTo(p[0], p[1] - 1)); U.slice().reverse().forEach((p, k) => c.lineTo(p[0], p[1] + h * (0.24 + 0.1 * Math.sin(k * 2 + s)))); c.fill(); Quill.lines(c, [0, 1, 2, 3, 4].map(k => [(-0.4 + k * 0.17) * w, h * 0.55, (-0.34 + k * 0.17) * w, -h * 0.1]), 0.8, rgbaOf(K.line, 0.8), {}); c.restore();
        if (w > 44) { Quill.lines(c, [[cr[0][0], cr[0][1], (cr[0][0] + cr[1][0]) / 2 + 4, 0, cr[1][0], cr[1][1]]], 2.6, K.mid, { a: 0.1, b: 0.1 }); Quill.lines(c, [[cr[0][0], cr[0][1], (cr[0][0] + cr[1][0]) / 2 + 4, 0, cr[1][0], cr[1][1]]], 1.1, K.hot, { a: 0.1, b: 0.1 }); } Quill.ink(c, P, row ? 1.1 : 1.6, K.line, { seed: s, wob: 0.3 }); c.restore();
      }
    }, 1.35);
  },
  // the plates from p to q along y(x), run on by off. from = where the river leaves a pool: there each one cools into sight as a
  // whole. to = where a pool ends: they melt before they get there
  drift(p, q, y, off, from, to) {
    const sp = this.skin(), L = this.LEN, k = sp.width / L, kh = sp.height / 72, g = ctx.globalAlpha;
    for (const pl of this.plates()) for (let X = pl.a + off - Math.ceil((pl.a + off - p + pl.m) / L) * L; X < q; X += L) {
      const al = (from === undefined ? 1 : clamp((X - from - 2) / 34, 0, 1)) * (to === undefined ? 1 : clamp((to - X - pl.m) / 34, 0, 1)), x0 = Math.max(X, p), x1 = Math.min(X + pl.m, q); if (al <= 0 || x1 - x0 < 0.5) continue; ctx.globalAlpha = g * al; const n = Math.ceil((x1 - x0) / 32), w = (x1 - x0) / n, [ry, rh] = this.ROWS[pl.row];
      for (let i = 0; i < n; i++) { const a = x0 + i * w, ya = y(a), o = i < n - 1 ? 0.7 : 0; ctx.save(); ctx.transform(1, (y(a + w) - ya) / w, 0, 1, a, ya - 13); ctx.drawImage(sp, (pl.a + a - X) * k, ry * kh, (w + o) * k, rh * kh, 0, ry, w + o, rh); ctx.restore(); }
    }
    ctx.globalAlpha = g;
  },
  // lays a sheet along y(x), sheared piece by piece. off = how far it has run, dy = how far below the surface its top is
  slide(sp, x0, x1, y, off, dy, hgt) {
    const st = 32, k = sp.width / (this.LEN + 32), L = this.LEN; for (let x = Math.floor(x0 / st) * st; x < x1; x += st) { const a = Math.max(x, x0), b = Math.min(x + st, x1), w = b - a; if (w < 0.5) continue; const ya = y(a), s = (y(b) - ya) / w, src = (((a - off) % L) + L) % L; ctx.save(); ctx.transform(1, s, 0, 1, a, ya + dy); ctx.drawImage(sp, src * k, 0, (w + 0.7) * k, sp.height, 0, 0, w + 0.7, hgt); ctx.restore(); }
  },
  // ... where it runs on out of a pool: twelve thin coats, each beginning a little further on, so that no seam shows (the pool
  // goes on under them, see `pits`)
  into(sp, x0, x1, y, off, dy, hgt) {
    const g = ctx.globalAlpha, n = 12, d = 12, Y = y(x0) + dy; ctx.save(); ctx.beginPath(); ctx.moveTo(x0 - 4, Y - 60); ctx.lineTo(x0 - 4, Y + 58); for (let i = 1; i <= 12; i++) { const x = x0 + i * 13; ctx.lineTo(x, y(x) + dy + 58 + 52 * Math.min(1, i / 9) + 2.4 * Math.sin(i * 2.3)); } ctx.lineTo(x0 + 156, 1e5); ctx.lineTo(1e5, 1e5); ctx.lineTo(1e5, Y - 900); ctx.lineTo(x0 - 4, Y - 900); ctx.closePath(); ctx.clip(); // (its dark underside begins as a point)
    for (let i = 0; i < n; i++) { const a = x0 + i * d, S = k => { const u = k / n; return u * u * (3 - 2 * u); }; if (a >= x1) break; ctx.globalAlpha = g * (S(i + 1) - S(i)) / (1 - S(i)); this.slide(sp, a, i < n - 1 ? Math.min(x1, x0 + n * d) : x1, y, off, dy, hgt); }
    ctx.restore(); ctx.globalAlpha = g;
  },
  // its upper edge: a hot lip, the pen over it, small tongues that lick up
  lip(x0, x1, y, t, spd) {
    const n1 = Quill.n1, P = [], K = this.K; for (let x = x0; ; x += 10) { const X = Math.min(x, x1); P.push(X, y(X)); if (X >= x1) break; } if (P.length < 4) return; ctx.fillStyle = K.lite; ctx.beginPath(); for (let i = 0; i < P.length; i += 2) ctx.lineTo(P[i], P[i + 1] - 1.4); for (let i = P.length - 2; i >= 0; i -= 2) ctx.lineTo(P[i], P[i + 1] + 4.4 + 3 * n1(7, (P[i] - t * spd) * 0.03)); ctx.fill();
    ctx.fillStyle = K.hot; ctx.beginPath(); for (let i = 0; i < P.length; i += 2) ctx.lineTo(P[i], P[i + 1] - 1.6); for (let i = P.length - 2; i >= 0; i -= 2) ctx.lineTo(P[i], P[i + 1] + 1.2 + 1.6 * n1(9, (P[i] - t * spd) * 0.05)); ctx.fill();
    const E = []; let L = []; for (let i = 0; i < P.length; i += 2) { const k = Math.floor((P[i] - t * spd) / 60); if (hash(k + 9000, 7) % 5) L.push(P[i], P[i + 1] - 2); else { if (L.length > 3) E.push(L); L = []; } } if (L.length > 3) E.push(L); Quill.lines(ctx, E, 1.7, K.line, { wob: 0, seed: 3, a: 0.1, b: 0.1 });
  },
  // the bend where the river goes over the edge of a jump at x: the same sheet, turned piece by piece until it hangs
  over(x, y, t) {
    const sp = this.body(), L = this.LEN, k = sp.width / (L + 32), R = 48, n = 16, st = 1.5708 / n, g = ctx.globalAlpha, w = R * st + 1.6, y0 = y(x), E = [];
    for (let i = n - 1; i >= 0; i--) { const q = (i + 0.5) * st, src = (((x + R * (q - st / 2) - t * 190) % L) + L) % L; ctx.save(); ctx.globalAlpha = g * clamp((n - i) / 5, 0, 1); ctx.translate(x, y0 - 1 + R); ctx.rotate(q); ctx.drawImage(sp, src * k, 0, w * k, sp.height * R / 104, -w / 2, -R, w, R + 0.5); ctx.restore(); }
    for (let i = 0; i <= 9; i++) { const q = i / 9 * 1.5; E.push(x + Math.sin(q) * (R + 0.6), y0 - 1 + R - Math.cos(q) * (R + 0.6)); } Quill.line(ctx, E.map((v, i) => (i & 1 ? v + 1.6 : v - 0.8)), 3.4, this.K.hot, { smooth: true, wob: 0, a: 0.6, b: 0.4 }); Quill.line(ctx, E, 1.7, this.K.line, { smooth: true, wob: 0, seed: 2, a: 0.7, b: 0.7 });
  },
  still: (x, y, t) => y + Math.sin(x * 0.02 + t * 1.6) * 1.8 + Math.sin(x * 0.05 - t * 1.1) * 1.2, // how it lies in a pool
  top(x) { const Q = VDW(); for (const r of Q.ramps) if (x > r[0] && x < r[1] + 8 && r[0] !== VDX.lip) return Math.min(x < r[0] + 9 ? Q.f(r[0]) : 1e9, Q.f(r[1] + 8) + 3); return Q.f(x); },
  // where the running river's surface is; e, L: behind a pool that ends at e and lies at L
  waves: (x, t) => Math.sin(x * 0.031 - t * 5.2) * 1.9 + Math.sin(x * 0.013 - t * 3.1) * 2.3,
  run(x, t, e, L) { const r = VDW().f(x) + this.waves(x, t), u = e === undefined ? 1 : clamp((x - e) / 130, 0, 1); return u < 1 ? r + (this.still(x, L, t) - r) * (1 - u * u * (3 - 2 * u)) : r; },
  river(x0, x1, V, t) {
    const Q = VDW(), a = Math.max(x0, V.x - 40), b = Math.min(x1, V.x + V.w + 40); if (b <= a) return; const w = x => this.waves(x, t);
    ctx.save(); ctx.lineCap = ctx.lineJoin = 'round'; let from = a; const cuts = Q.ramps.filter(r => r[0] > a - 420 && r[0] < b), source = () => { // where it wells up out of the floor of the den: thin at first
      const P = []; for (let x = x0; x <= x0 + 200; x += 8) P.push(x, Q.f(x) + 98 * Math.pow((x - x0) / 200, 0.6)); ctx.beginPath(); ctx.moveTo(x0, Q.f(x0) - 40); for (let i = 0; i < P.length; i += 2) ctx.lineTo(P[i], P[i + 1]); ctx.lineTo(P[P.length - 2], 1e5); ctx.lineTo(1e5, 1e5); ctx.lineTo(1e5, Q.f(x0) - 400); ctx.lineTo(x0, Q.f(x0) - 400); ctx.closePath(); return P;
    }, part = (p, q, o) => {
      if (q - p < 1) return; const e = o.over, y = x => this.run(x, t, e, o.L), lay = (sp, off, dy, h) => { if (e !== undefined && p < e + 60) this.into(sp, e, q, y, off, dy, h); else this.slide(sp, p, q, y, off, dy, h); }; let S = null; if (o.thin && p < x0 + 200) { ctx.save(); S = source(); ctx.clip(); }
      lay(this.body(), t * 190, -1, 104); if (S) { this.drift(p, q, y, t * 300, e); ctx.restore(); Quill.line(ctx, S, 6, this.K.crust, { wob: 0.6, seed: 4, a: 0.3, b: 0.2 }); Quill.line(ctx, S.map((v, i) => (i & 1 ? v - 3 : v)), 1.6, this.K.line, { wob: 0.4, seed: 5, a: 0.3, b: 0.3 }); } this.lip(p, q, y, t, 300); if (!S) this.drift(p, q, y, t * 300, e);
    }; let how = { thin: 1 };
    for (const r of cuts) {
      const last = r[0] === VDX.lip, L = last ? Q.home + 16 : Q.f(r[1] + 8) + 3, e = r[1] + 8, y0 = Q.f(r[0] - 8);
      QWater.fall(r[0] + 20, y0 + 32, L + 4, 62, t, this.FALL, { rings: false, splash: !last }); if (r[0] + 40 > a && r[0] < b) Lumen.lamp(r[0] + 30, L - 40, 230, '#ff9a4a', 0.8);
      part(Math.max(from, a), Math.min(r[0] - 5, b), how); if (r[0] + 60 > a && r[0] < b) this.over(r[0] - 5, x => Q.f(Math.min(x, r[0] - 6)) + w(x), t); how = { over: e, L }; from = last ? b : e; if (last) break;
    }
    part(Math.max(from, a), b, how); this.spit(a, b, x => this.top(x), t); ctx.restore(); for (let x = Math.ceil(a / 240) * 240; x < b; x += 240) Lumen.lamp(x, this.top(x) - 10, 250, '#ff8a3c', 0.6);
  },
  // the pools behind the jumps, before the land is drawn: they lie in it, and go on for a stretch under the river that leaves them
  pits(V, t) { const Q = VDW(); for (const r of Q.ramps) if (r[0] !== VDX.lip && r[1] > V.x - 60 && r[0] < V.x + V.w + 60) { const e = r[1] + 8, L = Q.f(e) + 3, d = Q.f((r[0] + r[1]) / 2) + 90 - L; ctx.save(); ctx.lineCap = ctx.lineJoin = 'round'; this.slide(this.body(), e - 2, e + 170, x => this.run(x, t, e, L), t * 34, -1, d < 230 ? Math.max(104, d + 16) : 150); this.level(r[0] - 30, e, L, d, t); ctx.restore(); } },
  level(x0, x1, y, d, t) {
    const f = x => this.still(x, y, t); if (d >= 230) { ctx.fillStyle = this.K.deep; ctx.fillRect(x0, y + 40, x1 - x0, d - 40); } this.slide(this.body(), x0, x1, f, t * 34, -1, d < 230 ? Math.max(104, d + 16) : 150); if (d >= 230) { const g = ctx.createLinearGradient(0, y + 50, 0, y + 110); g.addColorStop(0, rgbaOf(this.K.deep, 0)); g.addColorStop(1, this.K.deep); ctx.fillStyle = g; ctx.fillRect(x0, y + 50, x1 - x0, d - 50); } this.lip(x0, x1, f, t, 46); this.drift(x0, x1, f, 90 + t * 46, undefined, x1 - 20);
    // slow bubbles that swell and burst
    const V = Cam.view(); for (let k = Math.floor(x0 / 74); k * 74 < x1; k++) { const h = hash(k, 171), x = k * 74 + 12 + h % 50, u = (t * (0.35 + (h >>> 8) % 20 * 0.01) + (h >>> 13) % 100 / 100) % 1; if (x < x0 + 16 || x > x1 - 16 || x < V.x - 20 || x > V.x + V.w + 20) continue; const r = (5 + (h >>> 4) % 7) * Math.min(1, u * 1.5), yy = f(x); if (u < 0.78) { ctx.fillStyle = this.K.mid; ctx.beginPath(); ctx.arc(x, yy + 1, r, Math.PI, 0); ctx.fill(); ctx.fillStyle = this.K.hot; ctx.beginPath(); ctx.ellipse(x + r * 0.35, yy - r * 0.45, r * 0.3, r * 0.2, 0.6, 0, 6.3); ctx.fill(); ctx.strokeStyle = this.K.line; ctx.lineWidth = 1.3; ctx.beginPath(); ctx.arc(x, yy + 1, r, Math.PI, 0); ctx.stroke(); } else { const e = (u - 0.78) / 0.22; ctx.fillStyle = this.K.lite; ctx.beginPath(); for (let i = 0; i < 5; i++) { const q = 3.6 + i * 0.52, X = x + Math.cos(q) * r * (1 + e), Y = yy + Math.sin(q) * r * (1 + e * 1.3) + e * e * 12, z = 1.8 * (1 - e * 0.6); ctx.moveTo(X + z, Y); ctx.arc(X, Y, z, 0, 6.3); } ctx.fill(); } }
  },
  // a thin sheet with a round front that creeps over the floor and joins the river where that wells up (the floor stays what it is)
  sheet(a, b, t) {
    const Q = VDW(), V = Cam.view(), end = 11712, x0 = Math.max(a, V.x - 40), x1 = Math.min(b, end, V.x + V.w + 40); if (x1 - x0 < 12) return; const K = this.K, h = x => 17 * Math.sqrt(clamp((b - x) / 46, 0, 1)) * Math.min(1, (end - x) / 90), y = x => { const H1 = h(x); return Q.f(x) + 4 - H1 + Math.sin(x * 0.045 - t * 6) * H1 * 0.09; }, T = [], B = []; for (let x = x0; ; x += 6) { const X = Math.min(x, x1); T.push(X, y(X)); B.push(X, Q.f(X) + 5); if (X >= x1) break; }
    ctx.save(); ctx.lineCap = ctx.lineJoin = 'round'; ctx.save(); ctx.beginPath(); for (let i = 0; i < T.length; i += 2) ctx.lineTo(T[i], T[i + 1]); for (let i = B.length - 2; i >= 0; i -= 2) ctx.lineTo(B[i], B[i + 1]); ctx.closePath(); ctx.fillStyle = K.mid; ctx.fill(); ctx.clip(); this.slide(this.body(), x0, x1, x => Q.f(x) - 14, t * 190, 0, 104); this.drift(x0, x1, x => Q.f(x) - 12, t * 300, undefined, x1 - 20); ctx.restore();
    this.lip(x0, x1, y, t, 300); Quill.line(ctx, B, 2, K.line, { wob: 0.3, seed: 5, a: 0.4, b: 0.2 }); if (b < end) Quill.line(ctx, [b - 20, y(b - 20), b - 7, y(b - 7), b - 1, y(b - 1), b, Q.f(b) + 5], 1.8, K.line, { smooth: true, wob: 0, a: 0.4, b: 0.2 }); this.spit(x0, x1 - 30, y, t); ctx.restore(); for (let x = Math.ceil(x0 / 240) * 240; x < x1; x += 240) Lumen.lamp(x, y(x) - 10, 230, '#ff9a4a', 0.8);
  },
  // drops that jump out of it here and there
  spit(a, b, y, t) {
    const K = this.K, L = []; for (let k = Math.floor(a / 86); k * 86 < b; k++) { const h = hash(k, 91), u = (t * (0.8 + (h % 40) / 100) + (h >>> 6) % 100 / 100) % 1, x = k * 86 + (h >>> 12) % 80 + u * 46, H1 = 24 + (h >>> 18) % 30, up = H1 * Math.sin(u * 3.1416); if (x < a || x > b || (h >>> 24) % 3 === 0) continue; L.push([x, y(x) - up, (2 + h % 3 * 0.8) * (1 - u * 0.4), Math.atan2(-Math.cos(u * 3.1416) * H1 * 3.1416, 46)]); }
    for (const [m, col, d] of [[1.3, K.deep, 0], [1, K.mid, 0], [0.62, K.lite, 0.2]]) { ctx.fillStyle = col; ctx.beginPath(); for (const [x, Y, r, an] of L) { const z = r * m, c = Math.cos(an), s = Math.sin(an), at = (p, q) => [x + p * c - q * s, Y + p * s + q * c]; ctx.moveTo(...at(z * (1.1 - d), 0)); ctx.quadraticCurveTo(...at(z * 0.9, z), ...at(-z * 0.3, z * 0.8)); ctx.quadraticCurveTo(...at(-z * 1.6, z * 0.3), ...at(-z * (3.4 - d * 4), 0)); ctx.quadraticCurveTo(...at(-z * 1.6, -z * 0.3), ...at(-z * 0.3, -z * 0.8)); ctx.quadraticCurveTo(...at(z * 0.9, -z), ...at(z * (1.1 - d), 0)); } ctx.fill(); }
  },

  // a clot of lava in the air, three of them, 60 px big
  clot(i) { return QThings.pic('vdClot' + i, 64, 64, 32, 32, c => { const R = Brush.rng(i * 7 + 3), K = this.K, q = []; for (let k = 0; k < 11; k++) { const a = k / 11 * 6.283, r = 22 * R(0.78, 1.16); q.push(Math.cos(a) * r, Math.sin(a) * r); } const e = Quill.curve(q, true), P = Quill.path(g => { for (let k = 0; k < e.length; k += 2) k ? g.lineTo(e[k], e[k + 1]) : g.moveTo(e[0], e[1]); g.closePath(); }); Quill.fill(c, P, K.low); c.save(); P.on(c); c.clip(); for (const [r, col, d] of [[19, K.mid, 2], [14, K.lite, 4], [8, K.hot, 6]]) { c.fillStyle = col; c.beginPath(); c.ellipse(d, -d, r, r * 0.86, 0.6, 0, 6.3); c.fill(); } c.fillStyle = K.crust; for (let k = 0; k < 3; k++) { const a = 1.9 + k * 0.9, x = Math.cos(a) * 16, y = Math.sin(a) * 16; c.beginPath(); c.moveTo(x - 8, y - 3); c.lineTo(x + 2, y - 7); c.lineTo(x + 8, y + 1); c.lineTo(x, y + 7); c.fill(); } c.restore(); Quill.ink(c, P, 2.6, K.line, { seed: i, wob: 0.6 }); }, 1.6); },
  fountain(x, y, h, t) {
    if (h < 6) return; const K = this.K, n1 = Quill.n1, w = 9 + h * 0.05, V = Cam.view(); if (x < V.x - 200 || x > V.x + V.w + 200) return; ctx.save(); ctx.lineCap = ctx.lineJoin = 'round';
    // the jet: it thins out as it climbs, opens like a tree at the top and falls back to both sides
    if (h > 64) {
      const K2 = this.FALL, K3 = { deep: '#b8421e', mid: '#ee7a2a', lite: '#f9a03c', foam: '#ffc050', line: '#4a160e' }, bend = Math.min(60, h * 0.3), up = h - bend, sway = Math.sin(t * 3) * 3; for (const s of [-1, 0, 1]) {
        const len = s ? up + bend * 2.7 : h * 0.99, at = (d, o) => { if (d < up || !s) { const u = d / h; return [x + s * w * 0.42 * u + sway * u * u + o, y + 6 - d]; } const a = Math.min(2.7, (d - up) / bend), r = bend * 0.62, X = x + s * w * 0.42 * up / h + sway * up * up / h / h, c = Math.cos(a), q = Math.sin(a); return [X + s * r * (1 - c) + o * c, y + 6 - up - r * 1.25 * q + Math.max(0, a - 1.571) * bend * 0.5 + o * q * s]; };
        QWater.stream(at, d => (s ? w * (d < up ? Math.min(0.62 - 0.12 * d / up, 0.4 + d / 220) : 0.56 * Math.pow(Math.max(0.02, 1 - (d - up) / (len - up)), 0.8)) : w * Math.min(1.05 - 0.4 * d / h, 0.62 + d / 160)), 0, len, t + s * 0.37 + 2, s ? K3 : K2, { speed: 420, strands: 16 });
        if (s) for (const [q, r] of [[len - 9, 0.34], [len + 3, 0.42]]) { const p = at(q, 0), z = w * r * (1 + 0.1 * Math.sin(t * 11 + q)); ctx.drawImage(this.clot(s > 0 ? 1 : 2), p[0] - z, p[1] - z, z * 2, z * 2.3); } // (it ends in drops)
      }
      for (let i = 0; i < 4; i++) QWater.foam(x + (i - 1.5) * w * 0.5, y + 3 - (i % 3 ? 5 : 0) - 2 * Math.sin(t * 8 + i * 2), w * 0.42, i + 2, K2, 1, 0); // (at the mouth)
      for (let i = 0; i < 7; i++) { const q = hash(i, 83), a = (i - 3) * 0.36, r = w * (0.62 + (q % 100) / 300) * (1 + 0.12 * Math.sin(t * 9 + i * 2)); QWater.foam(x + sway + Math.sin(a) * bend * 0.72, y - h + 4 + (1 - Math.cos(a)) * bend * 0.8 - 3 * Math.sin(t * 7 + i), r, i, K2, 1, a); }
    } else { const N = Math.max(5, Math.round(h / 14)), side = (u, s, k) => x + s * w * k * (0.75 + 0.7 * u) + (n1(s + 5, u * h * 0.03 - t * 9) * 5 + n1(s + 9, u * h * 0.09 - t * 15) * 3) * (0.3 + u) * k; for (const [k, col, e] of [[1.24, K.line, 1.015], [1, K.low, 1], [0.78, K.mid, 0.96], [0.5, K.lite, 0.9], [0.22, K.hot, 0.8]]) { ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(side(0, -1, k), y + 4); for (let i = 1; i <= N; i++) ctx.lineTo(side(i / N, -1, k), y - h * e * i / N + (i === N ? 10 * k : 0)); ctx.lineTo(x + n1(3, t * 8) * 6, y - h * e - 8 * k); for (let i = N; i >= 0; i--) ctx.lineTo(side(i / N, 1, k), y - h * e * i / N + (i === N ? 6 * k : 0)); ctx.closePath(); ctx.fill(); } }
    // clots that go up with it and fall to both sides
    const n = Math.round(clamp(h / 12, 6, 22)); for (let i = 0; i < n; i++) { const q = hash(i, 57), T0 = 0.7 + h / 420, u = (t / T0 + (q % 100) / 100) % 1, d = ((q >>> 7) % 200 / 100 - 1), X = x + d * u * (24 + h * 0.36), Y = y - (h * (1.02 + (q >>> 15) % 20 / 100)) * 4 * u * (1 - u), s = (7 + (q >>> 20) % 9) * (0.5 + 0.5 * Math.min(1, h / 160)) * (1 - 0.35 * u); if (Y > y + 2) continue; ctx.save(); ctx.translate(X, Y); ctx.rotate(u * 7 * d); ctx.drawImage(this.clot(i % 3), -s, -s, s * 2, s * 2); ctx.restore(); }
    ctx.restore(); Lumen.lamp(x, y - h * 0.5, 120 + h * 0.6, '#ffa04a', 0.9);
  },

  // the side of the hill of lava that follows them: plates of crust as broad as houses, heat in every gap. 640 long, 460 high
  hill() {
    return QThings.pic('vdHill', this.LEN + 32, 460, 0, 0, c => {
      const K = this.K, L = this.LEN, R = Brush.rng(9); const g = c.createLinearGradient(0, 0, 0, 460); g.addColorStop(0, K.lite); g.addColorStop(0.2, K.mid); g.addColorStop(0.7, K.low); g.addColorStop(1, K.deep); c.fillStyle = g; c.fillRect(0, 0, L + 32, 460); for (let i = 0; i < 500; i++) { const y = R(0, 460), l = R(40, 130), x = R(0, L), q = this.ramp(clamp(0.16 + y / 640 + R(-0.18, 0.18), 0, 1)), v = R.int(1, 4), a = R(0.25, 0.6); this.tile(x, l / 2, X => { c.save(); c.translate(X, y); c.rotate(R(0.1, 0.3) * 0 + 0.16); c.globalAlpha = a; c.drawImage(Quill.stamp(q, v), -l / 2, -l * 0.08, l, l * 0.16); c.restore(); }); }
      const cx = 80, cy = 54, pt = (i, j) => { const h = hash(((i % 8) + 8) % 8 + 3, j + 9); return [(i + 0.5 * (j & 1)) * cx + (h % 100 / 100 - 0.5) * cx * 0.5, j * cy + ((h >>> 8) % 100 / 100 - 0.5) * cy * 0.5]; }, Lines = [], Hot = [];
      for (let j = -1; j < 9; j++) for (let i = -2; i < 10; i++) { const h = hash(((i % 8) + 8) % 8, j + 31), o = j & 1 ? 1 : 0, q = [pt(i, j), pt(i + 1, j), pt(i + 1 - (o ? 0 : 0), j + 1), pt(i + (o ? 1 : 0) - (o ? 0 : 0), j + 1)]; if (o) q[2] = pt(i + 2, j + 1); if (h % 7 === 0) continue; const mx = (q[0][0] + q[1][0] + q[2][0] + q[3][0]) / 4, my = (q[0][1] + q[1][1] + q[2][1] + q[3][1]) / 4, sh = 0.84 - (h >>> 5) % 12 / 100 - (j < 1 ? 0.2 : 0), Z = []; q.forEach((p, k) => { const r = q[(k + 1) % 4]; for (let m = 0; m < 3; m++) { const u = m / 3, e = 1 + ((hash(h, k * 3 + m) % 100) / 100 - 0.5) * 0.16; Z.push([mx + (p[0] + (r[0] - p[0]) * u - mx) * sh * e, my + (p[1] + (r[1] - p[1]) * u - my) * sh * e]); } }); const P = Quill.path(g2 => { Z.forEach((p, k) => (k ? g2.lineTo(p[0], p[1]) : g2.moveTo(p[0], p[1]))); g2.closePath(); }), col = qMix(K.crust, K.crust2, (h >>> 11) % 60 / 100);
        c.save(); c.translate(-2, 6); Quill.fill(c, P, rgbaOf(K.line, 0.5)); c.restore(); Quill.fill(c, P, hexOf(col)); c.fillStyle = rgbaOf('#9a6a58', 0.5); c.beginPath(); [0, 1, 2, 3, 4, 5].forEach(k => c.lineTo(Z[k][0], Z[k][1])); [5, 4, 3, 2, 1, 0].forEach(k => c.lineTo(Z[k][0] + (mx - Z[k][0]) * 0.2, Z[k][1] + (my - Z[k][1]) * 0.26)); c.fill(); for (let k = 0; k < 7; k++) Lines.push([mx + (k - 4.4) * 6, my + 13, mx + (k - 3.6) * 6, my + 2 - k % 3 * 3]); Quill.ink(c, P, 1.9, K.line, { seed: h & 63, wob: 0.5 }); Hot.push([Z[7][0], Z[7][1] + 5, Z[8][0], Z[8][1] + 6, Z[9][0], Z[9][1] + 5]); if ((h >>> 9) % 3 === 0) { const a = Z[(h >>> 13) % 12]; Lines.push([a[0], a[1], (a[0] + mx) / 2 + 4, (a[1] + my) / 2 - 3, mx, my]); } }
      Quill.lines(c, Lines, 1.1, rgbaOf(K.line, 0.75), { wob: 0.3, seed: 4 }); Quill.lines(c, Hot, 2.4, rgbaOf(K.hot, 0.85), { smooth: true, wob: 0.3, seed: 6 });
    }, 1.1);
  },
  // the breaker itself: how it runs, from its foot up the hollow face and over (inner), and over its back (outer)
  FLOW: [[[170, 34], [96, -2], [34, -54], [4, -124], [18, -196], [62, -246], [116, -252], [150, -214]], [[-330, 40], [-300, -120], [-230, -236], [-130, -306], [-20, -344], [84, -336], [146, -290], [158, -212]]],
  flow(v, u) { const at = P => { const z = clamp(u, 0, 0.9999) * 7, i = Math.floor(z), f = z - i, p = k => P[clamp(k, 0, 7)], h = k => 0.5 * (2 * p(i)[k] + (p(i + 1)[k] - p(i - 1)[k]) * f + (2 * p(i - 1)[k] - 5 * p(i)[k] + 4 * p(i + 1)[k] - p(i + 2)[k]) * f * f + (3 * p(i)[k] - p(i - 1)[k] - 3 * p(i + 1)[k] + p(i + 2)[k]) * f * f * f); return [h(0), h(1)]; }, a = at(this.FLOW[0]), b = at(this.FLOW[1]); return [a[0] + (b[0] - a[0]) * v, a[1] + (b[1] - a[1]) * v]; },
  crest() {
    return QThings.pic('vdCrest', 640, 480, 390, 420, c => {
      const K = this.K, R = Brush.rng(41), run = (v, a = 0, b = 1, n = 40) => { const q = []; for (let i = 0; i <= n; i++) q.push(...this.flow(v, a + (b - a) * i / n)); return q; }, inn = run(0), out = run(1), P = Quill.path(g => { g.moveTo(inn[0], inn[1]); for (let i = 2; i < inn.length; i += 2) g.lineTo(inn[i], inn[i + 1]); for (let i = out.length - 2; i >= 0; i -= 2) g.lineTo(out[i], out[i + 1]); g.closePath(); });
      let d = Quill.cut(c, P); d.fillStyle = K.mid; d.fillRect(-400, -420, 640, 480); const B = Quill.brush(d); for (let i = 0; i < 900; i++) { const v = R(), u = R(), [x, y] = this.flow(v, u), [x2, y2] = this.flow(v, Math.min(1, u + 0.02)), l = R(30, 90); B.dab(x, y, Math.atan2(y2 - y, x2 - x), l, 0.17, this.ramp(clamp(0.06 + v * 0.62 + (1 - u) * 0.2 + R(-0.16, 0.16), 0, 1)), R.int(1, 4), R(0.4, 0.8)); } B.done();
      const D = [], H1 = [], M = []; for (let i = 0; i < 110; i++) { const v = R(0.02, 0.98), u = R(-0.1, 0.8), l = R(0.12, 0.42); (i % 3 === 0 ? H1 : i % 3 === 1 ? D : M).push(run(v, Math.max(0, u), Math.min(1, u + l), 14)); } Quill.lines(d, M, 4.6, rgbaOf(K.low, 0.5), { wob: 0.4, seed: 2, a: 0.5, b: 0.5 }); Quill.lines(d, D, 1.6, rgbaOf(K.line, 0.7), { wob: 0.4, seed: 3, a: 0.4, b: 0.6 }); Quill.lines(d, H1, i => 1.6 + i % 4 * 0.9, rgbaOf(K.hot, 0.85), { wob: 0.4, seed: 5, a: 0.4, b: 0.6 });
      // crust breaks up on its back and is carried over
      for (let i = 0; i < 34; i++) { const v = R(0.52, 1), u = R(0.04, 0.84), [x, y] = this.flow(v, u), [x2, y2] = this.flow(v, u + 0.02), s = R(9, 26) * (1.15 - u * 0.7), q = []; for (let k = 0; k < 7; k++) { const a = k / 7 * 6.283, r = s * R(0.7, 1.15); q.push([Math.cos(a) * r * 1.5, Math.sin(a) * r * 0.62]); } d.save(); d.translate(x, y); d.rotate(Math.atan2(y2 - y, x2 - x)); const Z = Quill.path(g => { q.forEach((p, k) => (k ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.closePath(); }); Quill.fill(d, Z, R() < 0.5 ? K.crust : K.crust2); Quill.shade(d, Z, K.line, { gap: 3, a: 0.6 }); Quill.ink(d, Z, 1.7, K.line, { seed: i, wob: 0.4 }); d.restore(); }
      c = Quill.glue(d); Quill.lines(c, [run(0, 0.06, 1)], 5, K.hot, { wob: 0.6, seed: 2, a: 0.2, b: 0.2 }); Quill.lines(c, [run(0, 0.04, 1)], 2.2, K.line, { wob: 0.6, seed: 4, a: 0.2, b: 0.1 }); Quill.lines(c, [run(1, 0.12, 1)], 3.4, K.line, { wob: 0.7, seed: 7, a: 0.1, b: 0.1 });
      // fingers that let go of its edge
      for (let i = 0; i < 13; i++) { const u = 0.62 + i * 0.031, [x, y] = this.flow(1, u), a = -1.2 + (u - 0.62) * 4.6 + R(-0.3, 0.3), l = R(12, 34), ex = x + Math.cos(a) * l, ey = y + Math.sin(a) * l, F = Quill.path(g => { const nx = -Math.sin(a) * 7, ny = Math.cos(a) * 7; g.moveTo(x - nx - Math.cos(a) * 5, y - ny - Math.sin(a) * 5); g.quadraticCurveTo(x - nx * 0.2 + Math.cos(a) * l * 0.6, y - ny * 0.2 + Math.sin(a) * l * 0.6, ex - nx * 0.24, ey - ny * 0.24); g.quadraticCurveTo(ex + Math.cos(a) * 4, ey + Math.sin(a) * 4, ex + nx * 0.24, ey + ny * 0.24); g.quadraticCurveTo(x + nx * 0.2 + Math.cos(a) * l * 0.6, y + ny * 0.2 + Math.sin(a) * l * 0.6, x + nx - Math.cos(a) * 5, y + ny - Math.sin(a) * 5); g.closePath(); }); Quill.fill(c, F, i % 3 ? K.lite : K.mid); Quill.ink(c, F, 1.5, K.line, { seed: i, wob: 0.3 }); }
    }, 1.2);
  },
  wave(w, F, h, t, V) {
    const k = h / 344, y0 = F(w), up = x => { const d = w - x; return F(x) - h * (0.78 + 0.05 * Math.sin(x * 0.011 + t * 2.1) + 0.03 * Math.sin(x * 0.027 - t * 3)) + Math.max(0, d - 260) * 0.05; }, x1 = w - 150 * k, x0 = V.x - 30; ctx.save(); ctx.beginPath(); ctx.moveTo(x0, y0 - 2000); for (let x = x0; x < w + 330; x += 30) ctx.lineTo(x, F(x) + 46); ctx.lineTo(w + 330, y0 - 2000); ctx.closePath(); ctx.clip(); if (x1 > x0) { this.slide(this.hill(), x0, x1, up, w * 0.86 + t * 60, 0, 460 * k); this.lip(x0, x1, up, t, 200); }
    ctx.save(); ctx.translate(w, y0 + 6); ctx.scale(k, k * (1 + 0.012 * Math.sin(t * 3))); ctx.rotate(0.012 * Math.sin(t * 2.3)); ctx.drawImage(this.crest(), -390, -420, 640, 480);
    // strokes that run up its face and over
    ctx.lineCap = ctx.lineJoin = 'round'; const L = [], D = []; for (let i = 0; i < 16; i++) { const q = hash(i, 23), v = 0.03 + (q % 100) / 100 * 0.6, u = (t * (0.5 + (q >>> 8) % 30 / 100) + i * 0.173) % 1.2 - 0.2, z = []; for (let m = 0; m <= 8; m++) { const s = u + 0.2 * m / 8; if (s > 0 && s < 1) z.push(...this.flow(v, s)); } if (z.length > 5) (i % 4 ? L : D).push(z); } Quill.lines(ctx, L, 3, rgbaOf(this.K.hot, 0.9), { wob: 0, seed: 2, a: 0.5, b: 0.5 }); Quill.lines(ctx, D, 2, rgbaOf(this.K.line, 0.6), { wob: 0, seed: 2, a: 0.5, b: 0.5 }); ctx.restore(); ctx.restore();
    // what drips from its lip, and the spray where it comes down
    for (let i = 0; i < 9; i++) { const q = hash(i, 67), u = (t * (0.9 + (q % 30) / 100) + i * 0.29) % 1, s = (6 + (q >>> 9) % 8) * k * (1 - 0.3 * u), x = w + (134 + ((q >>> 5) % 40)) * k + u * 40, y = y0 + (-226 + u * u * 236) * k; ctx.drawImage(this.clot(i % 3), x - s, y - s, s * 2, s * 2); } QWater.splash(w + 120 * k, F(w + 120 * k) + 2, 90 * k, t, this.FALL, { rings: false });
  },
};
