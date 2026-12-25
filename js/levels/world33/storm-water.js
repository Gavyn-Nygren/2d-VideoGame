/* Pip & Bo - World 33: water that runs wild, seen from the side (33-1's creeks, the flood of 33-2, the lake of 33-3).
   The body of it is one painted sheet that slides along under a moving surface; foam rides on top (QWater.foam).
     GALE.K        its colours in each place: creek, town, flood, clear, ice. As QWater wants them: deep, mid, lite, foam, line
     GALE.water(x0, x1, at, y1, t, K, o)   from x0 to x1, at(x) = the height of its surface, y1 = how far down it is seen.
                   o: flow (px a second, to the right), foam (px between two lumps of it, 0 = none), size (of the lumps),
                   a (how much hides what stands in it: 1 = all), glint
     GALE.jet(x, y, a, l, w, t, K)         water that shoots out of a wall from (x, y) at the angle a, l px far, and falls
     GALE.spray(x, y, w, h, t, K, n)       drops that leap up from a spot */
'use strict';

Object.assign(GALE, {
  K: {
    creek: { deep: '#3a5a60', mid: '#6b9088', lite: '#a9c8b8', foam: '#f4f2e2', line: '#1f343a' },
    town: { deep: '#2e4c6c', mid: '#5f8a9e', lite: '#a8c9d0', foam: '#f2f4ee', line: '#1a2a40' },
    flood: { deep: '#5a3f34', mid: '#98704f', lite: '#cda77a', foam: '#f6ead0', line: '#33211c' },
    clear: { deep: '#2f5e6c', mid: '#5f9a9c', lite: '#a6cfc6', foam: '#f7f5e8', line: '#1c3c46' },
    ice: { deep: '#24486a', mid: '#5a8fb0', lite: '#a9d2e0', foam: '#f6fbfa', line: '#1b2f4c' },
  },
  // the sheet: 640 wide (it repeats), 340 deep. Long folds of water behind each other, lit on their backs, foam drawn out in arcs
  sea(K) {
    return this.sp('sea' + K.mid + K.deep, [1, 0, 641, 340], c => {
      const w = 640, h = 340, R = Brush.rng(41), g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, K.mid); g.addColorStop(0.28, this.mix(K.mid, K.deep, 0.55)); g.addColorStop(1, this.mix(K.deep, '#10141e', 0.35)); c.fillStyle = g; c.fillRect(-1, 0, w + 2, h);
      const wrap = (x, r, f) => { f(x); if (x - r < 0) f(x + w); if (x + r > w) f(x - w); }, B = Quill.brush(c), sw = (x, y) => Math.sin(x / w * 6.28318 * 3 + y * 0.05) * 7 + Math.sin(x / w * 6.28318 * 7 + y * 0.11) * 3, ta = (x, y) => (sw(x + 8, y) - sw(x - 8, y)) / 16;
      for (let i = 0; i < 620; i++) { const u = Math.pow(R(), 1.3), y = u * h, x = R(0, w), l = R(30, 110) * (1 - u * 0.3), q = u < 0.3 ? R.pick([K.lite, K.mid, K.mid, K.deep, K.lite]) : u < 0.62 ? R.pick([K.mid, K.deep, K.deep]) : R.pick([K.deep, this.mix(K.deep, '#10141e', 0.4)]); wrap(x, l, X => B.dab(X, y + sw(x, y), ta(x, y), l, 0.13, q, 1 + i % 4, 0.42 * (1 - u * 0.4))); } B.done();
      const D = [], L = [], F = []; for (let i = 0; i < 230; i++) { const u = Math.pow(R(), 1.5), y = u * h + 3, x = R(0, w), l = R(26, 120), q = []; for (let k = 0; k <= 6; k++) { const X = x + l * (k / 6 - 0.5); q.push(X, y + sw(X, y) + R(-0.8, 0.8)); } (i % 5 < 2 ? D : u < 0.5 && i % 5 < 4 ? F : L).push([q, l]); }
      const all = (S, wd, col, seed) => { const O = []; for (const [q, l] of S) wrap(q[6], l, X => O.push(q.map((v, i) => (i & 1 ? v : v + X - q[6])))); Quill.lines(c, O, wd, col, { smooth: true, seed, wob: 0, a: 0.4, b: 0.5 }); };
      all(D, 1.5, rgbaOf(K.line, 0.55), 2); all(L, 1, rgbaOf(K.line, 0.4), 3); all(F, i => 1.5 + (i % 3) * 0.6, rgbaOf(K.foam, 0.55), 4);
      // broken loops of foam near the top
      const N = []; for (let i = 0; i < 34; i++) { const x = R(0, w), y = 12 + R(0, 74), a = R(9, 24), q = []; for (let k = 0; k <= 8; k++) { const t = 0.4 + k / 8 * R(3.4, 5); q.push(x + Math.cos(t) * a * 1.7, y + Math.sin(t) * a * 0.42); } N.push([q, a * 2]); } all(N, 1.3, rgbaOf(K.foam, 0.6), 7);
    }, 1);
  },
  water(x0, x1, at, y1, t, K, o = {}) {
    const V = Cam.on ? Cam.view() : { x: 0, y: 0, w: W, h: H }, a = Math.max(x0, V.x - 30), b = Math.min(x1, V.x + V.w + 30); if (b <= a) return; const P = []; let top = 1e9; for (let x = a; x < b + 12; x += 12) { const X = Math.min(x, b), y = at(X); P.push(X, y); top = Math.min(top, y); } y1 = Math.min(y1, V.y + V.h + 20); if (top > y1) return;
    const sp = this.sea(K), flow = (o.flow === undefined ? 60 : o.flow) * t, q = _spriteScale * sp.k; ctx.save(); ctx.pen = 0; if (o.a !== undefined) ctx.globalAlpha *= o.a; ctx.beginPath(); ctx.moveTo(P[0], y1); for (let i = 0; i < P.length; i += 2) ctx.lineTo(P[i], P[i + 1]); ctx.lineTo(b, y1); ctx.closePath(); ctx.save(); ctx.clip();
    const y0 = top - 2; ctx.fillStyle = this.mix(K.deep, '#10141e', 0.35); ctx.fillRect(a, y0, b - a, y1 - y0);
    if (sp !== Quill.none) for (const [f, dy, al, sx] of [[1, 0, 1, 1], [1.6, 9, 0.42, -1]]) { ctx.globalAlpha = al * (o.a === undefined ? 1 : o.a); const off = (((a - x0) * 1 - flow * f) % 640 + 640) % 640; void sx; for (let x = a - off; x < b; x += 640) blitSprite(sp, x, y0 + dy); } ctx.globalAlpha = o.a === undefined ? 1 : o.a; void q;
    // the light that lies on it, just under the surface
    ctx.lineJoin = 'round'; const S = (d, w, col) => { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); for (let i = 0; i < P.length; i += 2) ctx.lineTo(P[i], P[i + 1] + d); ctx.stroke(); }; S(9, 13, rgbaOf(K.lite, 0.42)); S(3, 5, rgbaOf(K.foam, 0.62)); ctx.restore();
    const E = []; { let r = []; for (let i = 0; i < P.length; i += 2) { const k = Math.floor((P[i] - flow) / 46); if (hash(k + 9000, 5) % 5) r.push(P[i], P[i + 1] - 0.6); else { if (r.length > 3) E.push(r); r = []; } } if (r.length > 3) E.push(r); } Quill.lines(ctx, E, 1.7, rgbaOf(K.line, 0.85), { smooth: true, wob: 0, seed: 2 });
    if (o.foam !== 0) { const g = o.foam || 34, z = o.size || 9, off = flow * 0.9; for (let k = Math.floor((a - off) / g); k * g + off < b + g; k++) { const h1 = hash(k + 5000, 31), x = k * g + off + h1 % (g * 0.7); if (x < x0 + 2 || x > x1 - 2) continue; QWater.foam(x, at(x) + 2.5 + Math.sin(t * 3 + k) * 1.2, z * (0.7 + (h1 % 7) * 0.1) + Math.sin(t * 4 + k * 2) * 0.8, h1 % 12, K, 0.95, Math.sin(t + k) * 0.25); } } ctx.restore();
  },
  jet(x, y, a, l, w, t, K, o = {}) {
    const n = 11, vx = Math.cos(a), vy = Math.sin(a), P = i => { const u = i / n; return [x + vx * l * u, y + vy * l * u + (o.fall === undefined ? 0.34 : o.fall) * l * u * u, w * (0.5 + 0.6 * u) * (1 + 0.1 * Math.sin(u * 9 - t * 22))]; }, A = [], B = []; for (let i = 0; i <= n; i++) { const [X, Y, r] = P(i), [X2, Y2] = P(i + 0.1), q = Math.atan2(Y2 - Y, X2 - X), s = r / 2; A.push([X + Math.sin(q) * s, Y - Math.cos(q) * s]); B.push([X - Math.sin(q) * s, Y + Math.cos(q) * s]); }
    const all = A.concat(B.slice().reverse()); ctx.save(); ctx.pen = 0; ctx.fillStyle = K.mid; ctx.beginPath(); all.forEach(q => ctx.lineTo(...q)); ctx.closePath(); ctx.fill(); const mid = k => A.map((q, i) => [q[0] + (B[i][0] - q[0]) * k, q[1] + (B[i][1] - q[1]) * k]).flat(); Quill.lines(ctx, [mid(0.24), mid(0.5)], w * 0.17, rgbaOf(K.foam, 0.85), { smooth: true, wob: 0, seed: 1, a: 0, b: 0.4 }); Quill.lines(ctx, [mid(0.78)], w * 0.2, rgbaOf(K.deep, 0.6), { smooth: true, wob: 0, seed: 2, a: 0, b: 0.5 });
    const D = []; for (let i = 0; i < 9; i++) { const u = (t * 2.6 + i * 0.37) % 1, k = 0.12 + 0.76 * ((i * 0.618) % 1), q = []; for (let j = 0; j < 4; j++) { const v = clamp(u + j * 0.05, 0, 1) * n, m = Math.min(n - 1, Math.floor(v)), f = v - m; q.push(A[m][0] + (B[m][0] - A[m][0]) * k + (A[m + 1][0] - A[m][0]) * f, A[m][1] + (B[m][1] - A[m][1]) * k + (A[m + 1][1] - A[m][1]) * f); } D.push(q); } Quill.lines(ctx, D, 2, K.foam, { smooth: true, wob: 0, seed: 3 }); Quill.lines(ctx, [A.flat(), B.flat()], 1.5, rgbaOf(K.line, 0.85), { smooth: true, wob: 0, seed: 4, a: 0, b: 0.6 });
    const [ex, ey, r] = P(n); for (let i = 0; i < 6; i++) { const u = (t * 1.7 + i / 6) % 1; QWater.foam(ex + vx * u * 26 + (i % 3 - 1) * r * 0.3, ey + u * u * 34 + (i % 2 - 0.5) * r * 0.5, r * (0.42 + u * 0.3), i, K, (1 - u) * 1.2 > 1 ? 1 : (1 - u) * 1.2, i); } for (let i = 0; i < 3; i++) QWater.foam(x + vx * 6, y + (i - 1) * w * 0.32, w * 0.3 + Math.sin(t * 17 + i * 2) * 1.5, i + 2, K, 0.95); ctx.restore();
  },
  spray(x, y, w, h, t, K, n = 16) { ctx.save(); ctx.pen = 0; ctx.fillStyle = K.foam; ctx.strokeStyle = rgbaOf(K.line, 0.6); ctx.lineWidth = 0.8; ctx.beginPath(); for (let i = 0; i < n; i++) { const a = hash(i, 17) % 100 / 100, b = hash(i, 23) % 100 / 50 - 1, u = (t * (0.8 + a * 0.6) + a * 3) % 1, X = x + b * w * (0.3 + u * 0.6), Y = y - Math.sin(u * 3.14) * h * (0.5 + 0.5 * (hash(i, 29) % 100 / 100)), r = (1.2 + 1.8 * a) * (1 - u * 0.4); ctx.moveTo(X + r, Y); ctx.ellipse(X, Y, r, r * 1.3, 0, 0, 6.3); } ctx.fill(); ctx.stroke(); ctx.restore(); },
});
