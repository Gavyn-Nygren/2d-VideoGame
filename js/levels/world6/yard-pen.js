/* Pip & Bo - World 6's own pen (Dec 2026): what the hand-drawn Backyard Bash is painted with, on top of js/quill*.js. Coats of fur
   and scaly hides with real volume, eyes, jaws, horns and claws of grown-up beasts, timber and iron.

     YP.sp(key, [x0, y0, x1, y1], paint, k)     a painted picture; paint(c) gets the bare pen (Quill.pure), 0, 0 is its origin
     YP.path([[x, y], [cx, cy, x, y], [a, b, c, d, x, y], ...])   a closed shape: straight, bent, or a full curve to each point
     YP.form(c, pts or path, col, o)            Quill.form with this world's ink
     YP.pelt(c, B, box, ramp, o)                a coat of fur over the balls B = [[x, y, r, z], ...] (see QForm.heap): lock by lock, lit
                                                from the upper right. ramp: dark .. light. o: { l: length of a lock, dir(x, y), seed,
                                                ramp2 + where(x, y) 0..1: another coat in places, w: ink }
     YP.hide(c, B, box, ramp, o)                the same body in scales. o: { s: size of a scale, dir(x, y), ramp2 + where }
     YP.eye(x, y, r, look, lid, brow, side, o)  a live eye. lid 0 wide .. 1 shut, brow angry + / worried -, side 1 = the left one
                                                o: { iris, skin, pupil: 'round' | 'slit' | 'bar', sad }
     YP.maw(key, w, open, smile, o)             a live mouth round 0, 0: w = half its width. o: { teeth: [[u, size, up], ...], lip,
                                                deep, in, tongue, glow }
     YP.horn(c, q, w0, w1, col, seed)           a ridged horn along the curve q = [a, b, c, d]     YP.claw(c, x, y, l, a, w)
     YP.planks / YP.iron / YP.rope              boards in a frame, a strap of iron with rivets, a twisted rope
     YP.crag(c, P, box, t, o)                   a mass of living rock in the shape P. t { col, col2, deep, stone }, o as in QRock.cliff
     YP.bend(x0, y0, x1, y1, a, b, side)        where the elbow of a limb with bones a and b is, and how its two parts are turned
     YP.live(fn)                                draw with the bare pen in the middle of a level's own drawing */
'use strict';

const YP = {
  ink: '#241b1f', wood: '#8a5d3c', dark: '#5b3d2c', metal: '#6f7480', brass: '#c59a48',
  sp(key, b, paint, k = 0) {
    const K = k || (Cam.on ? Math.max(1.01, Cam.art()) : 1.01); if (PV.paced === true && performance.now() > PV.until && !_sprites.has('Q|yp' + key + '|x' + K)) { PV.busy = true; return Quill.none; }   // (the preview cards on the menus: a few paintings a frame)
    return artSprite('yp' + key, b[2] - b[0], b[3] - b[1], -b[0], -b[1], c => { const u = Quill.pure; Quill.pure = true; try { paint(Quill.raw(c)); } finally { Quill.pure = u; } }, K);
  },
  pic(key, b, paint, x = 0, y = 0, k) { blitSprite(this.sp(key, b, paint, k), x, y); },
  put(sp, x, y, a = 0, sx = 1, sy = sx) { ctx.save(); ctx.translate(x, y); if (a) ctx.rotate(a); if (sx !== 1 || sy !== 1) ctx.scale(sx, sy); blitSprite(sp, 0, 0); ctx.restore(); },
  path(pts, open) { return Quill.path(g => { pts.forEach((p, i) => (!i ? g.moveTo(p[0], p[1]) : p.length > 4 ? g.bezierCurveTo(p[0], p[1], p[2], p[3], p[4], p[5]) : p.length > 2 ? g.quadraticCurveTo(p[0], p[1], p[2], p[3]) : g.lineTo(p[0], p[1]))); if (!open) g.closePath(); }); },
  oval(x, y, rx, ry = rx, rot = 0) { return Quill.path(g => g.ellipse(x, y, rx, ry, rot, 0, 6.3)); },
  box(x, y, w, h, r = 0) { return Quill.path(g => (r ? g.roundRect(x, y, w, h, r) : g.rect(x, y, w, h))); },
  form(c, pts, col, o) { const P = pts.s ? pts : this.path(pts); Quill.form(c, P, col, Object.assign({ ink: this.ink }, o)); return P; },
  e(c, x, y, rx, ry, col, rot = 0) { c.fillStyle = col; c.beginPath(); c.ellipse(x, y, Math.max(0.01, rx), Math.max(0.01, ry), rot, 0, 6.2832); c.fill(); },
  shadow(x, y, rx, a = 0.3) { ctx.fillStyle = `rgba(30,20,26,${a * 0.45})`; ctx.beginPath(); ctx.ellipse(x - rx * 0.05, y, rx, Math.max(2, rx * 0.11), 0, 0, 6.3); ctx.fill(); ctx.fillStyle = `rgba(30,20,26,${a})`; ctx.beginPath(); ctx.ellipse(x - rx * 0.04, y, rx * 0.72, Math.max(1.4, rx * 0.065), 0, 0, 6.3); ctx.fill(); },

  // ---------- coats and hides
  _tones(ramp, n = 9) { const m = ramp.length - 1, o = []; for (let i = 0; i < n; i++) { const t = i / (n - 1) * m, a = Math.min(m - 1, Math.floor(t)); o.push(qMix(ramp[a], ramp[a + 1], t - a)); } return o; },
  pelt(c, B, box, ramp, o = {}) {
    const [x0, y0, w, h] = box, l = o.l || 13, R = Brush.rng((o.seed || 1) + 17), ink = o.ink || this.ink, mean = o.mean || B.reduce((a, b) => a + b[2], 0) / B.length, T1 = this._tones(ramp), T2 = o.ramp2 ? this._tones(o.ramp2) : null, last = T1.length - 1, wh = o.where || (() => 0);
    const H = QForm.heap(B, box, clamp(9 / l, 0.5, 1.6), { mean, big: o.big === undefined ? 0.66 : o.big, dim: 0.5, deep: o.deep === undefined ? 0.3 : o.deep, fine: 0.24, wide: 0.9, flat: o.flat, warp: [l * 0.5, l * 3.4] }), dir = o.dir || ((X, Y, b) => 1.57 + clamp((b[0] - X) / b[2], -1, 1) * 0.75 * clamp(1.4 - (Y - b[1] + b[2]) / b[2], 0.25, 1.4));
    QForm.wash(c, H, T1.slice(0, 7), { seed: o.seed, grain: 0.05, rag: 0.8, soft: 0.4 });
    // locks, from the bottom up: every row lies over the one below it. dark ones first in a row, so that light catches the tips
    const st = l * (o.step || 0.42), E = [], S = []; for (let y = y0 + h; y > y0; y -= st) {
      const G = T1.map(() => []), G2 = T1.map(() => []); for (let x = x0; x < x0 + w; x += st * 0.86) {
        const X = x + R(-0.5, 0.5) * st, Y = y + R(-0.5, 0.5) * st, v = H.at(X, Y); if (v < 0) continue; const b = B[H.who(X, Y)] || B[0], t = clamp(v * 1.02 + (QForm.n2(X * 0.09 + 5, Y * 0.05) - 0.5) * 0.36 + R(-0.08, 0.08), 0, 1), a = dir(X, Y, b) + R(-0.24, 0.24) + (QForm.n2(X * 0.05, Y * 0.05 + 9) - 0.5) * 0.9, L = l * R(0.7, 1.35), W2 = L * R(0.13, 0.2), bow = R(-0.22, 0.22) * L;
        (T2 && R() < wh(X, Y) ? G2 : G)[Math.round(t * last)].push([X, Y, a, L, W2, bow]); if (t < 0.62 ? R() < 0.36 : R() < 0.15) E.push([X, Y, a, L, W2, bow, t]);
      }
      for (const [L2, TT] of [[G, T1], [G2, T2]]) L2.forEach((g, k) => { if (!g.length) return; c.fillStyle = TT[k]; c.beginPath(); for (const [X, Y, a, L, W2, bow] of g) { const co = Math.cos(a), si = Math.sin(a), at = (u, v) => [X + co * u - si * v, Y + si * u + co * v], p0 = at(-L * 0.12, -W2), p1 = at(L * 0.5, -W2 * 1.1 + bow * 0.6), p2 = at(L, bow), p3 = at(L * 0.42, W2 * 1.2 + bow * 0.5), p4 = at(-L * 0.12, W2); c.moveTo(p0[0], p0[1]); c.quadraticCurveTo(p1[0], p1[1], p2[0], p2[1]); c.quadraticCurveTo(p3[0], p3[1], p4[0], p4[1]); } c.fill(); });
      for (const [X, Y, a, L, W2, bow] of E.splice(0)) { const co = Math.cos(a), si = Math.sin(a), at = (u, v) => [X + co * u - si * v, Y + si * u + co * v]; S.push([...at(L * 0.12, W2 * 0.9), ...at(L * 0.5, W2 + bow * 0.5), ...at(L, bow)]); }
      if (S.length > 60) { Quill.lines(c, S.splice(0), clamp(l * 0.05, 0.5, 1.1), rgbaOf(ink, o.pen === undefined ? 0.5 : o.pen), { smooth: true, wob: 0, a: 0.2, b: 0.4, seed: 3 }); }
    }
    if (S.length) Quill.lines(c, S, clamp(l * 0.05, 0.5, 1.1), rgbaOf(ink, 0.5), { smooth: true, wob: 0, a: 0.2, b: 0.4, seed: 3 });
    // the pen goes round it lock by lock, and into the folds where one mass lies over another
    const K = [], w1 = o.w || clamp(0.9 + l * 0.05, 1, 2.1); for (const [q, d, i] of QForm.creases(B, H, { min: 0.16, step: Math.max(2, l * 0.42), flat: o.flat })) { const b = B[i]; for (let k = 2; k < q.length; k += 2) { if (d < 0.5 && R() < 0.45) continue; const X = q[k], Y = q[k + 1], n = Math.atan2(Y - b[1], X - b[0]), f = dir(X, Y, b), a = Math.atan2(Math.sin(n) * 0.75 + Math.sin(f), Math.cos(n) * 0.75 + Math.cos(f)), L = l * R(0.55, 1.05), s = R.sign() * 0.16; K.push([X - Math.cos(n) * 1.5, Y - Math.sin(n) * 1.5, X + Math.cos(a - s) * L * 0.55, Y + Math.sin(a - s) * L * 0.55, X + Math.cos(a) * L, Y + Math.sin(a) * L]); } }
    Quill.lines(c, K, w1, ink, { smooth: true, wob: 0.06, a: 0.12, b: 0.35, seed: 9 });
    Quill.hatch(c, box, { ang: -0.95, gap: clamp(l * 0.34, 3, 6), len: l * 1.3, w: clamp(l * 0.07, 0.6, 1.2), col: ink, a: 0.42, dens: (X, Y) => { const v = H.at(X, Y); return v < 0 ? 0 : clamp((0.4 - v) * 2.4, 0, 0.85); }, seed: 11 });
    return H;
  },
  hide(c, B, box, ramp, o = {}) {
    const [x0, y0, w, h] = box, s = o.s || 9, R = Brush.rng((o.seed || 1) + 29), ink = o.ink || this.ink, mean = o.mean || B.reduce((a, b) => a + b[2], 0) / B.length, T1 = this._tones(ramp), T2 = o.ramp2 ? this._tones(o.ramp2) : null, last = T1.length - 1, wh = o.where || (() => 0);
    const H = QForm.heap(B, box, clamp(12 / s, 0.7, 1.8), { mean, big: 0.72, dim: 0.5, deep: o.deep === undefined ? 0.25 : o.deep, fine: 0.22, wide: 0.9, flat: o.flat }); c = Quill.cut(c, Quill.path(g => { for (const b of B) { g.moveTo(b[0] + b[2], b[1]); g.ellipse(b[0], b[1], b[2], b[2], 0, 0, 6.2832); } })); QForm.wash(c, H, T1, { seed: o.seed, grain: 0.05, rag: 0.5, soft: 0.5 });
    const lay = o.dir || (() => 1.57), arcs = [], hi = []; for (let r = 0, y = y0; y < y0 + h; y += s * 0.62, r++) for (let x = x0 + (r & 1 ? s * 0.55 : 0); x < x0 + w; x += s * 1.1) {
      const X = x + R(-0.08, 0.08) * s, Y = y + R(-0.08, 0.08) * s, v = H.at(X, Y); if (v < 0) continue; const two = T2 && wh(X, Y) > 0.5; if (two && o.plain2) continue; const t = clamp(v + R(-0.1, 0.12) + (QForm.n2(X * 0.05 + 3, Y * 0.05) - 0.5) * 0.3, 0, 1), a = lay(X, Y), k = s * (0.52 + 0.1 * R()), co = Math.cos(a), si = Math.sin(a), at = (u, q) => [X + co * u - si * q, Y + si * u + co * q];
      c.fillStyle = (two ? T2 : T1)[Math.round(t * last)]; c.beginPath(); c.moveTo(...at(-k * 0.5, -k)); c.quadraticCurveTo(...at(k * 0.75, -k * 1.02), ...at(k * 1.12, 0)); c.quadraticCurveTo(...at(k * 0.75, k * 1.02), ...at(-k * 0.5, k)); c.fill();
      if (R() < 0.5 + (0.6 - t)) arcs.push([...at(k * 0.1, -k), ...at(k * 0.8, -k * 0.8), ...at(k * 1.12, 0), ...at(k * 0.8, k * 0.8), ...at(k * 0.1, k)]); if (t > 0.55 && R() < 0.5) hi.push([...at(-k * 0.05, -k * 0.55), ...at(k * 0.4, -k * 0.6), ...at(k * 0.62, -k * 0.2)]);
    }
    Quill.lines(c, arcs, clamp(s * 0.085, 0.5, 1.1), rgbaOf(ink, 0.62), { smooth: true, wob: 0, a: 0.35, b: 0.35, seed: 2 }); Quill.lines(c, hi, clamp(s * 0.1, 0.5, 1.2), rgbaOf(T1[last], 0.55), { smooth: true, wob: 0, a: 0.3, b: 0.4 });
    Quill.hatch(c, box, { ang: -0.95, gap: 3.6, len: 14, w: 0.9, col: ink, a: 0.45, dens: (X, Y) => { const v = H.at(X, Y); return v < 0 ? 0 : clamp((0.42 - v) * 2.4, 0, 0.85); }, seed: 11 }); c = Quill.glue(c);
    const w1 = o.w || 1.8; for (const [q, d] of QForm.creases(B, H, { min: 0.14, step: 3, flat: o.flat })) Quill.line(c, q, w1 * (0.55 + 0.45 * d), ink, { smooth: true, wob: 0.2, a: 0.12, b: 0.16, seed: Math.round(q[0]) });
    return H;
  },

  // a clipped hedge or any mass of leaves over the balls B: leaf by leaf, lit like a coat. o: { l, seed, rose: [colours], n, flat, edge: the pen's rim }
  topiary(c, B, box, ramp, o = {}) {
    const [x0, y0, w, h] = box, l = o.l || 9, R = Brush.rng((o.seed || 1) + 31), T1 = this._tones(ramp), last = T1.length - 1, H = QForm.heap(B, box, clamp(9 / l, 0.5, 1.4), { mean: B.reduce((a, b) => a + b[2], 0) / B.length, big: 0.5, dim: 0.5, deep: 0.32, fine: 0.3, wide: 0.9, flat: o.flat, warp: [l * 0.8, l * 3] }); QForm.wash(c, H, T1.slice(0, 5), { seed: o.seed, grain: 0.07, rag: 1.1, soft: 0.3 });
    const st = l * 0.62, G = T1.map(() => []), K = []; for (let y = y0 + h; y > y0; y -= st) for (let x = x0; x < x0 + w; x += st) { const X = x + R(-0.6, 0.6) * st, Y = y + R(-0.6, 0.6) * st, v = H.at(X, Y); if (v < 0) continue; const t = clamp(v * 1.1 + R(-0.2, 0.2) - 0.04, 0, 1); G[Math.round(t * last)].push([X, Y, l * R(0.7, 1.25), R(0, 6.28)]); }
    G.forEach((L, i) => { c.fillStyle = T1[i]; c.beginPath(); for (const [X, Y, q, a] of L) { QB.leafTo(c, X, Y, q, a, 0.36); if (R() < 0.16 + (0.3 - i * 0.03)) K.push([X, Y, X + Math.cos(a) * q, Y + Math.sin(a) * q]); } c.fill(); }); Quill.lines(c, K, clamp(l * 0.08, 0.6, 1), rgbaOf(this.ink, 0.5), { wob: 0.1 });
    const E = [], F = []; for (const [q, d, i] of QForm.creases(B, H, { min: 0.18, step: Math.max(2, l * 0.5), flat: o.flat })) { const b = B[i]; for (let k = 2; k < q.length; k += 2) { if (d < 0.5 && R() < 0.5) continue; const X = q[k], Y = q[k + 1], a = Math.atan2(Y - b[1], X - b[0]) + R(-0.8, 0.8), L = l * R(0.6, 1.1), n = a + 1.57; F.push([X, Y, L, a, clamp(0.55 - Math.sin(a) * 0.25 + Math.cos(a) * 0.2 + R(-0.15, 0.15), 0, 1)]); E.push([X, Y, X + Math.cos(a) * L * 0.5 + Math.cos(n) * L * 0.3, Y + Math.sin(a) * L * 0.5 + Math.sin(n) * L * 0.3, X + Math.cos(a) * L, Y + Math.sin(a) * L], [X, Y, X + Math.cos(a) * L * 0.5 - Math.cos(n) * L * 0.3, Y + Math.sin(a) * L * 0.5 - Math.sin(n) * L * 0.3, X + Math.cos(a) * L, Y + Math.sin(a) * L]); } } for (const [X, Y, L, a, t] of F) { c.fillStyle = T1[Math.round(t * last)]; c.beginPath(); QB.leafTo(c, X, Y, L, a, 0.5); c.fill(); } Quill.lines(c, E, o.w || 1.2, this.ink, { smooth: true, wob: 0.05 });
    for (let i = 0; i < (o.n || 0); i++) { const X = R(x0 + w * 0.05, x0 + w * 0.95), Y = R(y0 + h * 0.08, y0 + h * 0.9); if (H.at(X, Y) < 0.2) continue; this.rose(c, X, Y, R(0.52, 0.78) * l, R.pick(o.rose), i); } return H;
  },
  rose(c, X, Y, r, col, i = 1) { for (const a of [0.4, 2.6]) QB.leaf(c, X, Y, r * 1.9, a, '#7c8f46'); this.form(c, this.oval(X, Y, r, r * 0.94), col, { seed: i, w: 1.1, size: [1, 4] }); Quill.lines(c, [[X - r * 0.5, Y, X, Y - r * 0.6, X + r * 0.5, Y, X, Y + r * 0.4, X - r * 0.2, Y], [X - r * 0.8, Y + r * 0.2, X, Y + r * 0.8, X + r * 0.8, Y + r * 0.1]], 0.9, 'rgba(70,20,30,0.75)', { smooth: true, wob: 0 }); },

  // ---------- parts of a beast
  horn(c, q, w0, w1, col, seed = 1, rings = 0.5) {
    const n = 18, [a, b, d, e] = q, at = u => { const v = 1 - u; return [v * v * v * a[0] + 3 * v * v * u * b[0] + 3 * v * u * u * d[0] + u * u * u * e[0], v * v * v * a[1] + 3 * v * v * u * b[1] + 3 * v * u * u * d[1] + u * u * u * e[1]]; }, L = [], M = [], K = []; for (let i = 0; i <= n; i++) { const u = i / n, [x, y] = at(u), [x1, y1] = at(Math.min(1, u + 0.02)), [x0, y0] = at(Math.max(0, u - 0.02)), l = Math.hypot(x1 - x0, y1 - y0) || 1, tx = (x1 - x0) / l, ty = (y1 - y0) / l, w = (w0 + (w1 - w0) * Math.pow(u, 0.85)) / 2 + (i & 1 && u < 0.9 ? w0 * 0.03 : 0); L.push([x - ty * w, y + tx * w]); M.push([x + ty * w, y - tx * w]); if (i && u < rings + 0.4) K.push([x - ty * w * 0.94, y + tx * w * 0.94, x + tx * w * 0.4, y + ty * w * 0.4, x + ty * w * 0.94, y - tx * w * 0.94]); }
    const P = this.path([...L, ...M.reverse()]); this.form(c, P, col, { seed, w: clamp(w0 * 0.1, 1.1, 2), size: [w0 * 0.3, w0 * 1.1], cross: false, a: 0.45 }); Quill.carve(c, K, clamp(w0 * 0.055, 0.7, 1.2), rgbaOf(this.ink, 0.75), { a: 0, b: 0.1, wob: 0.05 }); return P;
  },
  claw(c, x, y, l, a, w = l * 0.5, col = '#d9cba8') { const co = Math.cos(a), si = Math.sin(a), at = (u, v) => [x + co * u - si * v, y + si * u + co * v], P = Quill.path(g => { g.moveTo(...at(-l * 0.1, -w / 2)); g.quadraticCurveTo(...at(l * 0.7, -w * 0.6), ...at(l, w * 0.25)); g.quadraticCurveTo(...at(l * 0.5, w * 0.35), ...at(-l * 0.1, w / 2)); g.closePath(); }); Quill.fill(c, P, col); Quill.lines(c, [[...at(l * 0.05, w * 0.22), ...at(l * 0.5, w * 0.12), ...at(l * 0.85, w * 0.18)]], Math.max(0.6, w * 0.16), 'rgba(84,62,48,0.6)', { smooth: true, wob: 0 }); Quill.ink(c, P, clamp(w * 0.16, 0.8, 1.6), this.ink, { seed: 3, wob: 0.05 }); },
  tooth(c, x, y, s, up, seed = 1, col = '#ece0c2') { const d = up ? -1 : 1, P = Quill.path(g => { g.moveTo(x - s * 0.44, y); g.quadraticCurveTo(x - s * 0.34, y + d * s * 0.6, x + s * 0.06, y + d * s * 1.08); g.quadraticCurveTo(x + s * 0.4, y + d * s * 0.5, x + s * 0.44, y); g.closePath(); }); Quill.fill(c, P, col); c.save(); P.on(c); c.clip(); c.fillStyle = 'rgba(120,84,52,0.38)'; c.fillRect(x - s, y + (up ? -s * 0.3 : 0), s * 2, s * 0.3); c.fillStyle = 'rgba(60,34,34,0.22)'; c.fillRect(x - s, y - s * 1.2, s * 0.8, s * 2.4); c.restore(); Quill.ink(c, P, clamp(s * 0.11, 0.7, 1.4), this.ink, { seed, wob: 0.05 }); },

  // an iris: rings and rays. pupil 'round', 'slit' (standing), 'bar' (lying)
  iris(r, col, pupil) {
    return this.sp('iris' + r + col + pupil, [-r - 2, -r - 2, r + 2, r + 2], c => {
      const lite = qMix(col, '#fff0b8', 0.5), dark = qMix(col, '#1c1216', 0.62), L = [], M = [], R = Brush.rng(5); this.e(c, 0, 0, r, r, dark); this.e(c, 0, 0, r * 0.9, r * 0.9, col); const g = c.createRadialGradient(-r * 0.2, r * 0.36, 1, 0, 0, r); g.addColorStop(0, rgbaOf(lite, 0.9)); g.addColorStop(0.6, rgbaOf(lite, 0.15)); g.addColorStop(1, rgbaOf(dark, 0.55)); c.fillStyle = g; c.beginPath(); c.arc(0, 0, r * 0.92, 0, 6.3); c.fill();
      const n = Math.round(14 + r); for (let i = 0; i < n; i++) { const a = i / n * 6.283 + R(-0.05, 0.05); L.push([Math.cos(a) * r * R(0.36, 0.5), Math.sin(a) * r * R(0.36, 0.5), Math.cos(a) * r * 0.88, Math.sin(a) * r * 0.88]); if (i & 1) M.push([Math.cos(a + 0.12) * r * 0.42, Math.sin(a + 0.12) * r * 0.42, Math.cos(a + 0.12) * r * R(0.6, 0.78), Math.sin(a + 0.12) * r * R(0.6, 0.78)]); } Quill.lines(c, L, Math.max(0.5, r * 0.055), rgbaOf(dark, 0.6), { wob: 0, a: 0.1, b: 0.5 }); Quill.lines(c, M, Math.max(0.5, r * 0.06), rgbaOf(lite, 0.75), { wob: 0, a: 0.1, b: 0.5 });
      c.fillStyle = '#150f13'; c.beginPath(); if (pupil === 'slit') { c.moveTo(0, -r * 0.86); c.quadraticCurveTo(r * 0.42, 0, 0, r * 0.86); c.quadraticCurveTo(-r * 0.42, 0, 0, -r * 0.86); } else if (pupil === 'bar') c.ellipse(0, 0, r * 0.62, r * 0.27, 0, 0, 6.3); else c.arc(0, 0, r * 0.5, 0, 6.3); c.fill();
    });
  },
  ball(r) {
    return this.sp('eyeball' + r, [-r - 3, -r * 1.05 - 3, r + 3, r * 1.05 + 3], c => {
      const P = this.oval(0, 0, r, r * 1.02), g = c.createLinearGradient(r * 0.4, r, -r * 0.3, -r); g.addColorStop(0, '#fbf6e6'); g.addColorStop(0.55, '#ede4cf'); g.addColorStop(1, '#a8988c'); Quill.fill(c, P, g); c.save(); P.on(c); c.clip(); const V = [], R = Brush.rng(3); for (let i = 0; i < 9; i++) { const a = (i & 1 ? 0 : 3.14) + R(-0.7, 0.7), x = Math.cos(a) * r, y = Math.sin(a) * r; V.push([x, y, x * 0.82 + R(-2, 2), y * 0.8 + R(-2, 2), x * R(0.6, 0.72), y * 0.66 + R(-2, 2)]); } Quill.lines(c, V, Math.max(0.4, r * 0.03), 'rgba(168,70,60,0.5)', { smooth: true, a: 0, b: 0.8 });
      Quill.hatch(c, [-r, -r, r * 2, r * 1.1], { ang: 0.2, gap: Math.max(1.6, r * 0.11), len: r * 0.7, w: Math.max(0.5, r * 0.04), col: this.ink, a: 0.35, dens: (x, y) => clamp((-y - r * 0.35) / r * 1.6, 0, 0.8), seed: 4 }); c.restore();
    });
  },
  eye(x, y, r, look, lid, brow, side, o = {}) {
    const skin = o.skin || '#7a5fa0', ink = this.ink, c = ctx, fold = qMix(skin, ink, 0.5); c.save(); c.translate(x, y);
    if (lid > 0.94) { // shut: a full lid with its lashes, bent up when it laughs, down when it sleeps
      const s = o.sleep ? 1 : -1; blitSprite(this.sp('lid' + r + skin, [-r * 1.4, -r * 1.4, r * 1.4, r * 1.4], k => { const g = k.createRadialGradient(r * 0.2, -r * 0.2, r * 0.3, 0, 0, r * 1.3); g.addColorStop(0, qMix(skin, '#ffe9c8', 0.22)); g.addColorStop(0.7, skin); g.addColorStop(1, rgbaOf(skin, 0)); k.fillStyle = g; k.fillRect(-r * 1.4, -r * 1.4, r * 2.8, r * 2.8); Quill.hatch(k, [-r, -r, r * 2, r * 2], { ang: 0.1, gap: 3, len: r, w: 0.8, col: this.ink, a: 0.4, dens: (X, Y) => (Math.hypot(X, Y) > r * 0.96 ? 0 : clamp((-Y / r - 0.1) * 0.9, 0, 0.8)), seed: 5 }); }), 0, 0); Quill.line(c, [-r * 1.05, r * (0.1 - s * 0.24), -r * 0.5, r * (0.1 + s * 0.24), 0, r * (0.1 + s * 0.36), r * 0.5, r * (0.1 + s * 0.24), r * 1.05, r * (0.1 - s * 0.24)], Math.max(1.8, r * 0.19), ink, { smooth: true, a: 0.16, b: 0.2, wob: 0.08 }); Quill.lines(c, [[-r * 0.8, -r * 0.5, 0, -r * 0.82, r * 0.8, -r * 0.46], [-r * 0.6, r * 0.66, 0, r * 0.86, r * 0.6, r * 0.62]], Math.max(0.8, r * 0.06), rgbaOf(ink, 0.6), { smooth: true, wob: 0 }); c.restore(); return;
    }
    blitSprite(this.ball(r), 0, 0); c.save(); c.beginPath(); c.ellipse(0, 0, r, r * 1.02, 0, 0, 6.3); c.clip(); const ir = Math.round(r * (o.size || 0.62)), px = look[0] * r * 0.4, py = look[1] * r * 0.36; blitSprite(this.iris(ir, o.iris || '#c9973a', o.pupil || 'round'), px, py);
    this.e(c, px + ir * 0.36, py - ir * 0.44, ir * 0.24, ir * 0.28, '#fffaf0', 0.4); this.e(c, px - ir * 0.4, py + ir * 0.42, ir * 0.11, ir * 0.11, 'rgba(255,250,240,0.75)');
    // the upper lid with its crease, the shade it throws, the lower one
    const h = -r * 1.04 + r * 2 * lid, b = brow * r * 0.42 * side, up = d => [[-r * 1.3, -r * 1.4], [r * 1.3, -r * 1.4], [r * 1.3, h + d - b * 1.1 + r * 0.24], [0, h + d - r * 0.2, -r * 1.3, h + d + b * 1.1 + r * 0.24]]; Quill.fill(c, this.path(up(r * 0.24)), 'rgba(40,24,34,0.28)'); Quill.fill(c, this.path(up(0)), skin);
    Quill.line(c, [-r * 1.05, h - r * 0.3 + b, 0, h - r * 0.5, r * 1.05, h - r * 0.3 - b], Math.max(0.8, r * 0.06), fold, { smooth: true, wob: 0 }); Quill.line(c, [-r * 1.2, h + b * 1.05 + r * 0.22, 0, h + r * 0.0, r * 1.2, h - b * 1.05 + r * 0.22], Math.max(1.6, r * 0.15), ink, { smooth: true, a: 0.02, b: 0.02, wob: 0.05 });
    if (o.low !== 0) { const q = r * (1.02 - (o.low || 0.16) * 1.4); Quill.fill(c, this.path([[-r * 1.2, r * 1.3], [-r * 1.2, q - r * 0.2], [0, q + r * 0.24, r * 1.2, q - r * 0.2], [r * 1.2, r * 1.3]]), skin); Quill.line(c, [-r, q - r * 0.12, 0, q + r * 0.06, r, q - r * 0.12], Math.max(0.9, r * 0.07), ink, { smooth: true, wob: 0 }); }
    c.restore(); Quill.ink(c, this.oval(0, 0, r, r * 1.02), Math.max(1.5, r * 0.11), ink, { seed: 4, wob: 0.12 }); if (!o.bare) Quill.lines(c, [[-r * 0.9, r * 0.86, -r * 0.1, r * 1.3, r * 0.8, r * 0.98], [-r * 0.5, r * 1.3, r * 0.1, r * 1.5, r * 0.6, r * 1.3]], Math.max(0.8, r * 0.055), rgbaOf(ink, 0.55), { smooth: true, wob: 0 }); c.restore();
  },

  // a mouth, painted for each of its shapes: how far open in 8 steps, how merry in 5
  maw(key, w, open, smile, o = {}) {
    const op = Math.round(clamp(open, 0, 1) * 8) / 8, sm = Math.round(clamp(smile, -1, 1) * 2) / 2, H = w * (o.tall || 0.95), s = sm * w * 0.36, ink = this.ink; blitSprite(this.sp('maw' + key + w + '|' + op + '|' + sm, [-w * 1.35 - 6, -w * 0.75 - 8, w * 1.35 + 6, H * 1.55 + 22], c => {
      const T2 = o.teeth || []; if (op < 0.06) {
        const at = u => -s * 0.6 + (1 - u * u) * s * 1.3; for (const [u, q, up] of T2) if (up ? q > 8 : q > 7) this.tooth(c, u * w, at(u) + (up ? 1.5 : -1), q * (up ? 0.9 : 0.8), up, 3); Quill.line(c, [-w, at(-1), -w * 0.5, at(-0.5), 0, at(0), w * 0.5, at(0.5), w, at(1)], clamp(w * 0.075, 1.8, 4.4), ink, { smooth: true, a: 0.12, b: 0.14, wob: 0.3 });
        Quill.lines(c, [[-w - 1, at(1) - w * 0.12, -w * 1.1, at(1) + w * 0.04, -w * 0.98, at(1) + w * 0.18], [w + 1, at(1) - w * 0.12, w * 1.1, at(1) + w * 0.04, w * 0.98, at(1) + w * 0.18], [-w * 0.34, at(0) + w * 0.2, 0, at(0) + w * 0.26, w * 0.34, at(0) + w * 0.18]], clamp(w * 0.036, 1, 2), rgbaOf(ink, 0.7), { smooth: true, wob: 0.1 }); return;
      }
      const h = op * H, top = u => -s * 0.6 + (1 - u * u) * (s * 0.7 - h * 0.14), P = Quill.path(g => { g.moveTo(-w, -s * 0.6); g.quadraticCurveTo(0, s * 0.8 - h * 0.28 - s * 0.6, w, -s * 0.6); g.bezierCurveTo(w * 1.04, h * 0.7, w * 0.62, h * 1.2, 0, h * 1.22); g.bezierCurveTo(-w * 0.62, h * 1.2, -w * 1.04, h * 0.7, -w, -s * 0.6); g.closePath(); }), low = u => { const v = clamp(Math.abs(u), 0, 1); return h * 1.2 * Math.pow(1 - Math.pow(v, 2.6), 0.62); };
      // the lip round it, the dark, the gums, the tongue
      c.save(); c.lineJoin = 'round'; c.strokeStyle = o.lip || '#4a3048'; c.lineWidth = clamp(w * 0.16, 4, 11); P.on(c); c.stroke(); c.restore(); const g = c.createLinearGradient(0, -h * 0.3, 0, h * 1.2); g.addColorStop(0, o.deep || '#220d17'); g.addColorStop(1, o.in || '#7a2f3c'); Quill.fill(c, P, g); c.save(); P.on(c); c.clip();
      Quill.hatch(c, [-w, -h * 0.4, w * 2, h * 1.2], { ang: 0.12, gap: Math.max(3, w * 0.08), len: w * 0.5, w: 1, col: '#14080e', a: 0.5, dens: (x, y) => clamp(0.8 - y / h, 0, 0.8), seed: 5 }); const Tg = this.path([[-w * 0.52, h * 1.4], [-w * 0.6, h * 0.72, -w * 0.1, h * 0.66], [w * 0.02, h * 0.74, w * 0.14, h * 0.66], [w * 0.66, h * 0.72, w * 0.6, h * 1.4]]); Quill.form(c, Tg, o.tongue || '#b45a5c', { ink: '#43161f', seed: 4, w: 1.3, size: [w * 0.1, w * 0.4], cross: false }); Quill.lines(c, [[w * 0.02, h * 0.76, w * 0.05, h * 1, w * 0.03, h * 1.3]], Math.max(1, w * 0.04), 'rgba(70,20,30,0.7)', { smooth: true }); this.e(c, w * 0.24, h * 0.86, w * 0.13, h * 0.05, 'rgba(255,226,206,0.5)', -0.2);
      if (o.glow) { const q = c.createRadialGradient(0, h * 0.9, 2, 0, h * 0.6, w); q.addColorStop(0, rgbaOf(o.glow, 0.95)); q.addColorStop(1, rgbaOf(o.glow, 0)); c.fillStyle = q; c.fillRect(-w, -h, w * 2, h * 3); } c.restore();
      for (const [u, q, up] of T2) if (!up) this.tooth(c, u * w, top(u) - 1.5, q, 0, 4); Quill.ink(c, P, clamp(w * 0.06, 1.6, 3.6), ink, { seed: 7, wob: 0.3 }); for (const [u, q, up] of T2) if (up) this.tooth(c, u * w, low(u) + 1.5, q, 1, 5);
      Quill.lines(c, [[-w * 0.5, h * 1.3 + w * 0.1, 0, h * 1.36 + w * 0.13, w * 0.5, h * 1.3 + w * 0.08]], clamp(w * 0.036, 1, 2), rgbaOf(ink, 0.6), { smooth: true });
    }), 0, 0);
  },

  // paint into any picture with the bare pen, colours as given
  on(c, fn) { const u = Quill.pure; Quill.pure = true; try { fn(Quill.raw(c)); } finally { Quill.pure = u; } },
  live(fn) { const u = Quill.pure; Quill.pure = true; try { return Quill.bare(fn); } finally { Quill.pure = u; } },
  // The painters in the background (js/painters.js) see a level once, as it stands when it opens. What comes later (another
  // place, a prize, a face) they know nothing of, and the page would stop to paint it. fn shows them all of that: call this
  // at the start of draw(); it runs once, only in a painter, with the last of the looks (js/painter-worker.js) it takes at the level
  show(st, fn) {
    if (st._shown || !Quill.scouting || typeof importScripts !== 'function') return;
    if (st._looks === undefined) { st._looks = 1; if (Cam.on) for (let y = 0; y < Cam.mapH(); y += H / Cam.cfg.min) for (let x = 0; x < Cam.mapW(); x += W / Cam.cfg.min) st._looks++; }
    if (--st._looks > 0) return; st._shown = true; try { fn(); } catch (e) { console.warn('painter: show: ' + e.message); }
  },
  bend(x0, y0, x1, y1, a, b, side) { const dx = x1 - x0, dy = y1 - y0, d = clamp(Math.hypot(dx, dy), Math.abs(a - b) + 1, a + b - 0.5), u = Math.atan2(dy, dx), h = Math.acos(clamp((a * a + d * d - b * b) / (2 * a * d), -1, 1)) * side, x = x0 + Math.cos(u + h) * a, y = y0 + Math.sin(u + h) * a, ex = x0 + Math.cos(u) * d, ey = y0 + Math.sin(u) * d; return { x, y, a: u + h - Math.PI / 2, b: Math.atan2(ey - y, ex - x) - Math.PI / 2, ex, ey }; },
  crag(c, P, box, t, o = {}) {
    const [x, y, w, h] = box, ink = o.ink || QLand.ink(t); c = Quill.cut(c, P); for (const _ of QRock.cliff(c, t, x, y, x + w, y + h, Object.assign({ B: 60, W: 40 }, o))); // eslint-disable-line no-unused-vars
    const g = c.createLinearGradient(x + w * 0.9, y, x + w * 0.1, y + h * 0.8); g.addColorStop(0, 'rgba(255,238,200,0.2)'); g.addColorStop(0.45, 'rgba(255,238,200,0)'); g.addColorStop(1, rgbaOf(hexOf(t.deep), o.shade === undefined ? 0.55 : o.shade)); c.fillStyle = g; c.fillRect(x - 5, y - 5, w + 10, h + 10); if (o.over) o.over(c); c = Quill.glue(c); Quill.ink(c, P, o.w || 2.6, ink, { seed: o.seed || 1, wob: 0.8 }); return P;
  },

  // ---------- timber, iron, cord
  // boards side by side in a box, each with its own shade, nails at the ends. o: { up: standing, row: how wide, seed, nails }
  planks(c, x, y, w, h, col, o = {}) {
    const P = o.path || this.box(x, y, w, h), sd = o.seed || 1, R = Brush.rng(sd + 3), up = o.up, row = o.row || 12, N = Math.max(1, Math.round((up ? w : h) / row)), q = (up ? w : h) / N, ink = o.ink || this.ink; Quill.fill(c, P, col); c.save(); P.on(c); c.clip(); const G1 = [], G2 = [], J = [];
    for (let i = 0; i < N; i++) {
      const a = i * q, t = R(-0.16, 0.16), cl = qMix(col, t < 0 ? '#241a1c' : '#f0d3a0', Math.abs(t) * 1.4), X = up ? x + a : x, Y = up ? y : y + a, W2 = up ? q : w, H2 = up ? h : q; c.fillStyle = cl; c.fillRect(X, Y, W2 + 0.4, H2 + 0.4); c.fillStyle = 'rgba(255,232,190,0.26)'; if (up) c.fillRect(X + q - 1.8, Y, 1.4, H2); else c.fillRect(X, Y + 0.6, W2, 1.3); c.fillStyle = 'rgba(30,16,18,0.26)'; if (up) c.fillRect(X, Y, q * 0.22, H2); else c.fillRect(X, Y + q * 0.78, W2, q * 0.22);
      const L = up ? h : w, m = Math.max(2, Math.round(q / 3.2)); for (let k = 0; k < m; k++) { const s0 = R(0, L * 0.5), s1 = s0 + R(L * 0.2, L * 0.6), v = (k + R(0.2, 0.8)) / m * q, b = R(-1.2, 1.2), p = up ? [X + v, Y + s0, X + v + b, Y + (s0 + s1) / 2, X + v, Y + Math.min(L, s1)] : [X + s0, Y + v, X + (s0 + s1) / 2, Y + v + b, X + Math.min(L, s1), Y + v]; (R() < 0.7 ? G1 : G2).push(p); }
      if (L > 46 && R() < 0.5) { const s0 = R(0.2, 0.8) * L, kx = up ? X + q / 2 : X + s0, ky = up ? Y + s0 : Y + q / 2; for (const z of [1, 0.55]) G1.push(...[0].map(() => { const e = []; for (let g = 0; g <= 9; g++) { const a2 = g * 0.7; e.push(kx + Math.cos(a2) * q * (up ? 0.2 : 0.34) * z, ky + Math.sin(a2) * q * (up ? 0.34 : 0.2) * z); } return e; })); } if (i) J.push(up ? [X, y, X, y + h] : [x, Y, x + w, Y]);
      if (o.nails !== 0) for (const s0 of [4, L - 4]) { const nx = up ? X + q / 2 : X + s0, ny = up ? Y + s0 : Y + q / 2; this.e(c, nx, ny, 1.3, 1.3, rgbaOf(ink, 0.8)); this.e(c, nx + 0.4, ny - 0.4, 0.5, 0.5, 'rgba(255,240,214,0.7)'); }
    }
    Quill.lines(c, G1, 0.8, rgbaOf(ink, 0.42), { smooth: true, wob: 0.2, seed: sd }); Quill.lines(c, G2, 0.8, 'rgba(255,228,180,0.34)', { smooth: true, wob: 0.2, seed: sd + 3 }); Quill.lines(c, J, 1.2, rgbaOf(ink, 0.85), { wob: 0.25, seed: sd + 5, a: 0.02, b: 0.03 });
    if (o.shade !== 0) Quill.hatch(c, [x, y, w, h], { ang: -0.95, gap: 3.8, len: 13, w: 0.85, col: ink, a: 0.4, dens: (X, Y) => clamp((-(X - x) / w * 0.5 + (Y - y) / h * 0.9 - 0.28) * 1.2, 0, 0.7), seed: sd + 7 }); c.restore(); if (o.line !== 0) Quill.ink(c, P, o.w || 1.6, ink, { seed: sd + 9, wob: 0.2 });
  },
  // a flat strap of iron from (x, y), l long, t high, with rivets
  iron(c, x, y, l, t, a = 0, o = {}) { c.save(); c.translate(x, y); c.rotate(a); const P = o.tip ? this.path([[0, -t / 2], [l - t, -t / 2], [l - t * 0.3, -t, l, 0], [l - t * 0.3, t, l - t, t / 2], [0, t / 2]]) : this.box(0, -t / 2, l, t); this.form(c, P, o.col || '#4c4a50', { seed: o.seed || 3, w: 1.1, size: [t * 0.5, t * 2], cross: false, a: 0.4 }); Quill.lines(c, [[1, -t * 0.28, l - (o.tip ? t : 1), -t * 0.28]], 0.8, 'rgba(236,226,206,0.5)', { wob: 0.1 }); const n = o.n || Math.max(2, Math.round(l / 16)); for (let i = 0; i < n; i++) { const X = t * 0.5 + (l - t * (o.tip ? 2 : 1)) * i / (n - 1); this.e(c, X, 0, t * 0.22, t * 0.22, this.ink); this.e(c, X + 0.3, -0.4, t * 0.13, t * 0.13, '#a9a294'); } c.restore(); },
  // a rope through the points q, w thick
  rope(c, q, w, col = '#b3925f', seed = 1) { const e = Quill.dense(Quill.curve(q), Math.max(2, w * 0.7)), n = e.length / 2, S = []; c.lineCap = c.lineJoin = 'round'; for (const [k, cl] of [[w + 1.8, this.ink], [w, col]]) { c.strokeStyle = cl; c.lineWidth = k; c.beginPath(); c.moveTo(e[0], e[1]); for (let i = 1; i < n; i++) c.lineTo(e[i * 2], e[i * 2 + 1]); c.stroke(); } for (let i = 1; i < n - 1; i++) { const tx = e[i * 2 + 2] - e[i * 2 - 2], ty = e[i * 2 + 3] - e[i * 2 - 1], l = Math.hypot(tx, ty) || 1, x = e[i * 2], y = e[i * 2 + 1], a = tx / l * w * 0.5, b = ty / l * w * 0.5; S.push([x - a + b, y - b - a, x + a - b, y + b + a]); } Quill.lines(c, S, Math.max(0.7, w * 0.15), rgbaOf(this.ink, 0.6), { wob: 0, seed }); },
};
