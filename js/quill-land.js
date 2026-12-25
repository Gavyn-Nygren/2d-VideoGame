/* Pip & Bo - Quill's ground: what js/terrain.js paints, drawn by hand (Dec 2026).

   Same tiles, same looks (TERRAINS and theme.terrain), same pictures of 16 x 9 tiles; only the painting is another. The soil
   is brushed on in layers, with stones, roots and old things in it, hatching where it goes down into the dark, an ink line
   round every cliff, and a turf whose blades hang over the edge. Colours go through Quill.tone, or are taken as they are
   with  theme.terrain.pure: true.
   Everything is placed by the hash of the spot it sits on, never by the piece it is painted in, so pieces join. */
'use strict';

const QLand = {
  look(t) {
    if (t.pure) return t; const o = Object.assign({}, t); for (const k of ['col', 'col2', 'deep', 'stone', 'grass', 'grass2']) if (o[k]) o[k] = Quill.tone(hexOf(o[k])); o.flowers = (t.flowers || []).map(q => Quill.tone(q)); return o;
  },
  *paint(c, X0, Y0, t, sharp) {
    // (a seam: a slope runs on into the ground there, so the ground is not open on that side)
    const S = this.solid, S2 = t.seams ? (x, y) => S(x, y) || t.seams.some(q => (x < q && x > q - 8 && S(q, y)) || (x >= q && x < q + 8 && S(q - 1, y))) : S, a = X0 - 2, b = X0 + this.CW + 1, e = Y0 - 2, f = Y0 + this.CH + 1, r = t.body === 'metal' || t.body === 'wood' ? 3 : 8;
    c.lineCap = 'round'; c.lineJoin = 'round'; this.outline(c, a, e, b, f, S, r, 0); c.fillStyle = t.col; c.fill(); c.globalCompositeOperation = 'source-atop'; yield;
    const D = this.depth(X0, Y0, S2, 4.6), at = (x, y) => { const i = Math.floor((x / T - X0 + D.m) * D.n), j = Math.floor((y / T - Y0 + D.m) * D.n); return i < 0 || j < 0 || i >= D.w || j >= D.h ? 0 : D.D[j * D.w + i]; };
    yield* QLand.body(c, t, a, e, b, f, S, at);
    this.depthPic(X0, Y0, S2, t.deep, 0.62, 0.7, 4.8)(c); yield; QLand.dark(c, t, a, e, b, f, at); yield;
    QLand.edges(c, t, a, e, b, f, S); yield; c.globalCompositeOperation = 'source-over';
    QLand.contour(c, t, a, e, b, f, S); this.under(c, t, a, e, b, f, S); yield; this.cover(c, t, a, e, b, f, S);
    if (t.joint) QLand.joint.call(this, c, X0, Y0, S);
  },
  // terrain.joint: true, where one look ends against another (`by`): each piece stops dead at the line wherever the other side
  // is solid too. (Pieces overlap by the turf's reach; without this the earth next to a wall is painted over the wall's stones)
  joint(c, X0, Y0, S) {
    const z = this.look(), cx = X0 / this.CW, P = this.PAD + 2, me = this.zone(z, cx);
    for (const [n, x, far] of [[cx - 1, X0, X0 - 1], [cx + 1, X0 + this.CW, X0 + this.CW]]) { if (n < 0 || this.zone(z, n) === me) continue; for (let y = Y0 - 1; y <= Y0 + this.CH; y++) if (S(far, y)) c.clearRect(far < X0 ? x * T - P : x * T, y * T, P, T); }
  },
  ink(t) { return Quill.inkOf(hexOf(tMix(t.col, t.deep, 0.5))); },
  each(a, e, b, f, nx, ny, fn) { for (let y = Math.floor(e / ny) * ny - ny; y <= f + ny; y += ny) for (let x = Math.floor(a / nx) * nx - nx; x <= b + nx; x += nx) fn(x * T, y * T, hash(x * 13 + 7, y * 17 + 3), x, y); },
  // a stone lying in the soil
  stone(c, x, y, r, col, h, t) {
    const R = Brush.rng(h & 0xffff), q = [], n = 7; for (let i = 0; i < n; i++) { const a = i / n * 6.283 + R(-0.25, 0.25), k = r * R(0.8, 1.15); q.push([x + Math.cos(a) * k, y + Math.sin(a) * k * 0.74]); } const P = Quill.path(g => { q.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.closePath(); }), ink = QLand.ink(t);
    c.save(); c.translate(-r * 0.12, r * 0.22); Quill.fill(c, P, rgbaOf(hexOf(t.deep), 0.55)); c.restore(); const m = qMix(col, t.col, R(0.05, 0.45)); Quill.fill(c, P, m);
    c.fillStyle = qMix(m, '#fff0cf', 0.32); c.beginPath(); c.moveTo(q[5][0], q[5][1]); c.lineTo(q[6][0], q[6][1]); c.lineTo(q[0][0], q[0][1]); c.lineTo(x + r * 0.15, y - r * 0.05); c.closePath(); c.fill(); c.fillStyle = qMix(m, '#231a24', 0.34); c.beginPath(); c.moveTo(q[2][0], q[2][1]); c.lineTo(q[3][0], q[3][1]); c.lineTo(q[4][0], q[4][1]); c.lineTo(x - r * 0.1, y + r * 0.1); c.closePath(); c.fill();
    if (r > 6) { const L = [[q[5][0], q[5][1], x - r * 0.05, y + r * 0.02, x - r * 0.1, y + r * 0.4], [x + r * 0.05, y, q[0][0], q[0][1]]]; for (let i = 0; i < 4; i++) L.push([x - r * (0.75 - i * 0.16), y + r * 0.02 + i * 1.2, x - r * (0.6 - i * 0.16), y + r * 0.34 + i * 0.5]); Quill.lines(c, L, 0.8, ink, { seed: h & 255, wob: 0.2 }); }
    Quill.ink(c, P, clamp(r * 0.15, 0.7, 1.7), ink, { seed: h & 255, wob: 0.2 });
  },
  // (top: how high a slope's ground lies at x, where js/slope.js asks)
  *body(c, t, a, e, b, f, S, at, top) {
    c = Quill.raw(c);
    const x0 = a * T, x1 = (b + 1) * T, y0 = e * T, y1 = (f + 1) * T, kind = t.body, each = (nx, ny, fn) => QLand.each(a, e, b, f, nx, ny, fn), ink = QLand.ink(t), lt = qMix(t.col, '#f6dfb4', 0.26), lt2 = qMix(t.col, t.stone || t.col, 0.45), dk = t.col2, inkA = k => rgbaOf(hexOf(ink), k);
    if (TERRAIN_BODIES[kind]) { TERRAIN_BODIES[kind](Quill.wrap(c), t, (nx, ny, fn) => each(nx, ny, fn), [x0, y0, x1, y1]); return; }
    if (kind === 'earth') { yield* QRock.earth(c, t, a, e, b, f, S, top); return; }
    if (kind === 'rock' && t.cut) { yield* QRock[t.cut](c, t, x0, y0, x1, y1, QLand.cutOf(t)); return; }
    // laid on with the brush: strokes along the ground, each cell of land its own
    const cols = [lt, dk, lt2, qMix(t.col, t.deep, 0.4)], brush = (n, l0, l1, al, turn) => each(2, 1, (x, y, h) => { const R = Brush.rng(h & 0xfffff); for (let i = 0; i < n; i++) { const l = R(l0, l1); c.save(); c.translate(x + R(0, 60), y + R(0, 30)); c.rotate(R(-turn, turn)); c.globalAlpha = R(al * 0.6, al * 1.3); c.drawImage(Quill.stamp(R.pick(cols), R.int(1, 4)), -l / 2, -l * 0.16, l, l * 0.32); c.restore(); } });
    brush(kind === 'rock' ? 5 : 6, 30, 86, 0.42, kind === 'rock' ? 1.1 : 0.2); yield;
    if (kind === 'earth' || kind === 'sand' || kind === 'snow') {
      const B1 = [], B2 = []; for (let k = Math.floor(y0 / 34); k <= Math.ceil(y1 / 34); k++) { // layers, with a pen line under each
        const h = hash(k, 977), y = k * 34 + h % 16, w = 3 + (h >>> 5) % 9, up = X => Math.sin(X * 0.011 + k * 1.7) * 9 + Math.sin(X * 0.037 + k) * 3.2, c0 = Math.floor(x0 / 26) * 26 - 26;
        c.beginPath(); for (let X = x0 - 20; X <= x1 + 20; X += 13) c.lineTo(X, y + up(X)); for (let X = x1 + 20; X >= x0 - 20; X -= 13) c.lineTo(X, y + w + up(X) + Math.sin(X * 0.05 + k * 3) * 2.6); c.closePath(); c.fillStyle = h & 64 ? rgbaOf(lt, 0.3) : rgbaOf(hexOf(dk), 0.5); c.fill();
        for (let X = c0; X < x1 + 26; X += 26) { const q = hash(X, k * 7 + 1); if (q % 5 < 2) continue; const l = 14 + q % 22, z = []; for (let i = 0; i <= 4; i++) { const u = X + l * i / 4; z.push(u, y + w + up(u) + Math.sin(u * 0.05 + k * 3) * 2.6); } (q % 7 === 0 ? B2 : B1).push(z); }
      }
      Quill.lines(c, B1, 0.9, inkA(0.45), { wob: 0.4, seed: 1 }); Quill.lines(c, B2, 1.4, inkA(0.6), { wob: 0.4, seed: 2 }); yield;
      // crumbs, and little fans of pen strokes
      const lite = [], dark = []; each(1, 1, (x, y, h) => { for (let i = 0; i < 5; i++) { const q = hash(h & 0xffff, i); (q & 1 ? lite : dark).push([x + q % 30, y + (q >>> 6) % 30, 0.6 + (q >>> 12) % 3 * 0.55, ((q >>> 15) % 7 - 3) * 0.2]); } }); for (const [L, col] of [[lite, rgbaOf(lt, 0.75)], [dark, inkA(0.55)]]) { c.fillStyle = col; c.beginPath(); for (const [x, y, r, w] of L) { c.moveTo(x + r * 1.3, y); c.ellipse(x, y, r * 1.3, r * 0.8, w, 0, 6.3); } c.fill(); }
      const F = []; each(2, 1, (x, y, h) => { if (h % 3) return; const X = x + h % 44, Y = y + (h >>> 7) % 22, n = 3 + (h >>> 12) % 3, d = (h >>> 4) & 1 ? 1 : -1; for (let i = 0; i < n; i++) F.push([X + i * 3.4, Y - i * 0.5 * d, X + i * 3.4 + 4 * d, Y + 6 + (h >>> i) % 4]); }); Quill.lines(c, F, 0.75, inkA(0.42), { wob: 0.2, seed: 5 }); yield;
      if (kind === 'earth') {
        const N = []; each(2, 2, (x, y, h) => { if (h % 3) N.push([x + 6 + (h >>> 4) % 44, y + 6 + (h >>> 9) % 44, 3.6 + (h >>> 14) % 7, h]); if (h % 11 === 0) for (let i = 0; i < 4; i++) N.push([x + 6 + (h >>> 4) % 44 + 9 * Math.cos(i * 1.7 + h), y + 6 + (h >>> 9) % 44 + 7 * Math.sin(i * 1.7 + h), 2 + i % 3, h + i * 77]); });
        for (const [x, y, r, h] of N) QLand.stone(c, x, y, r, t.stone, h, t); yield; each(9, 7, (x, y, h) => QLand.buried(c, x + 20 + h % 200, y + 20 + (h >>> 8) % 150, h, t));
        // roots of what grows on top, feeling their way down between the stones
        for (let ty = e - 2; ty <= f; ty++) for (let tx = a - 1; tx <= b + 1; tx++) { if (!S(tx, ty) || S(tx, ty - 1) || t.top !== 'grass') continue; const h = hash(tx * 7 + 1, ty * 13 + 9); if (h % 3 === 0) continue; const R = Brush.rng(h & 0xffff), X = tx * T + R(4, 26), Y = ty * T + 7, l = R(12, h % 7 === 0 ? 62 : 32), col = qMix(t.col, '#cfa877', R(0.15, 0.4)), g = (x, y, l2, d, w, n) => { const z = [x, y]; for (let i = 1; i <= 4; i++) { x += Math.sin(i * 1.3 + d) * l2 * 0.09 + d * l2 * 0.05; y += l2 / 4; z.push(x, y); if (n && i === 2) g(x, y, l2 * 0.5, -d + 0.4, w * 0.6, n - 1); } const e2 = Quill.curve(z); Quill.line(c, e2, w + 0.9, inkA(0.75), { a: 0, b: 0.9, seed: tx, wob: 0 }); Quill.line(c, e2, w * 0.8, col, { a: 0, b: 0.9, seed: tx, wob: 0 }); }; g(X, Y, l, R(-1.6, 1.6), l > 40 ? 2.4 : 1.5, 2); }
      } else each(3, 2, (x, y, h) => { if (h % 4 === 0) QLand.stone(c, x + 8 + h % 60, y + 8 + (h >>> 8) % 40, 2.4 + (h >>> 14) % 5, t.stone, h, t); });
      yield;
    } else if (kind === 'rock') {
      // slabs of rock with their own light, cracks between them, chips and hatching
      const K = [], C1 = [], C2 = [], W2 = [], hs = []; each(2, 1.5, (x, y, h) => {
        const ox = (Math.round(y / T / 1.5) & 1) * 30, X = x + ox + h % 12, Y = y + (h >>> 4) % 10, w = 48 + (h >>> 7) % 22, hh = 34 + (h >>> 11) % 15, j = i => ((h >>> (i * 3)) % 9) - 4, P = [[X + 6 + j(1), Y + j(2)], [X + w * 0.34, Y - 2 + j(6) * 0.5], [X + w * 0.66, Y - 3 + j(3)], [X + w + j(4), Y + 7 + j(5)], [X + w - 2 + j(6), Y + hh * 0.62], [X + w * 0.74, Y + hh * 0.96 + j(2)], [X + w * 0.36 + j(7), Y + hh + j(1)], [X + 2 + j(3), Y + hh * 0.72], [X + j(5) * 0.6, Y + hh * 0.34]];
        const m = h & 2 ? qMix(t.col, t.stone, 0.34) : h & 4 ? qMix(t.col, t.col2, 0.42) : h & 8 ? qMix(t.col, '#8a7a66', 0.24) : t.col, poly = Q => { c.beginPath(); Q.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.closePath(); };
        poly(P); c.fillStyle = m; c.fill(); const mx = X + w * 0.5 + j(2) * 1.6, my = Y + hh * 0.42 + j(4) * 1.2; poly([P[1], P[2], P[3], P[4], [mx, my]]); c.fillStyle = rgbaOf(qMix(m, '#fff0cf', 0.36), 0.62); c.fill(); poly([P[6], P[7], P[8], P[0], [mx, my]]); c.fillStyle = rgbaOf(qMix(m, '#231a2c', 0.5), 0.5); c.fill(); poly([P[4], P[5], P[6], [mx, my]]); c.fillStyle = rgbaOf(qMix(m, '#231a2c', 0.4), 0.3); c.fill();
        const Q = [...P, P[0]]; for (let i = 0; i < P.length; i++) if (hash(h & 0xffff, i) % 6) K.push([Q[i][0], Q[i][1], (Q[i][0] + Q[i + 1][0]) / 2 + j(i % 7) * 0.4, (Q[i][1] + Q[i + 1][1]) / 2 + j((i + 3) % 7) * 0.4, Q[i + 1][0], Q[i + 1][1]]);
        C1.push([P[1][0], P[1][1], mx, my]); C1.push([mx, my, P[6][0], P[6][1]]); if (h & 16) C1.push([mx, my, P[4][0], P[4][1]]); if (h & 32) { C2.push([X + w * 0.7, Y + 4, X + w * 0.62 + j(1), Y + hh * 0.3, X + w * 0.72 + j(3), Y + hh * 0.5, X + w * 0.64, Y + hh * 0.74]); }
        W2.push([P[2][0] - 6, P[2][1] + 2.4, P[3][0] - 3, P[3][1] + 2]); for (let i = 0; i < 9; i++) { const u = i / 9; hs.push([P[8][0] + 3 + u * w * 0.36, P[8][1] + 2 + i * 2 + j(i % 7) * 0.4, P[8][0] - 1 + u * w * 0.4 + 8, P[8][1] - 7 + i * 2.4]); }
      });
      Quill.lines(c, hs, 0.8, inkA(0.36), { wob: 0.2, seed: 9 }); yield; Quill.lines(c, C1, 0.9, inkA(0.42), { wob: 0.7, seed: 3 }); Quill.lines(c, C2, 1.2, inkA(0.7), { wob: 0.5, seed: 4, a: 0, b: 0.8 }); Quill.lines(c, K, i => 1.1 + (i * 7 % 5) * 0.22, inkA(0.82), { wob: 0.6, seed: 5, a: 0.12, b: 0.18 }); Quill.lines(c, W2, 1.1, rgbaOf(qMix(t.stone, '#fff4d8', 0.6), 0.5), { wob: 0.3, seed: 6 }); yield;
      const dots = []; each(1, 1, (x, y, h) => { for (let i = 0; i < 4; i++) { const q = hash(h & 0xffff, i + 3); dots.push([x + q % 30, y + (q >>> 6) % 30, 0.45 + (q >>> 12) % 3 * 0.35]); } }); c.fillStyle = inkA(0.42); c.beginPath(); for (const [x, y, r] of dots) { c.moveTo(x + r, y); c.arc(x, y, r, 0, 6.3); } c.fill();
      // lichen
      each(3, 2, (x, y, h) => { if (h % 3) return; const R = Brush.rng(h & 0xffff), X = x + R(10, 80), Y = y + R(8, 50), col = R.pick(['#8f9a5c', '#b08a4a', '#a3a88c']); for (let i = 0; i < 5; i++) { c.fillStyle = rgbaOf(col, R(0.3, 0.6)); const r = R(1.4, 4.6), q = Quill.path(g => { for (let k = 0; k < 8; k++) { const a = k * 0.785, z = r * R(0.6, 1.2); k ? g.lineTo(X + i * 5 - 10 + Math.cos(a) * z, Y + Math.sin(i * 2) * 5 + Math.sin(a) * z * 0.8) : g.moveTo(X + i * 5 - 10 + z, Y + Math.sin(i * 2) * 5); } g.closePath(); }); q.on(c); c.fill(); } }); yield;
    } else { QLand.asIs(c, t, a, e, b, f, S); yield; }
  },
  cutOf(t) { if (!t._cut) { const G = t.grass && t.top !== 'none' && QB.pal({ leaf: t.grass, dark: t.grass2 }); Object.defineProperty(t, '_cut', { value: Object.assign({ tuft: t.top === 'snow' ? 'snow' : G ? [G.dark, G.mid, G.lite] : null, moss: t.grass }, t.cutting), enumerable: false }); } return t._cut; },
  // kinds without a drawing of their own (metal, wood, candy ...): the old painting, inked
  asIs(c, t, a, e, b, f, S) { QLand._body.call(Terra, Quill.wrap(c), t, a, e, b, f, S); },
  // hatching that gets closer the deeper the ground goes
  dark(c, t, a, e, b, f, at) {
    const G = [], G2 = []; QLand.each(a, e, b, f, 1, 1, (x, y, h) => { for (let i = 0; i < 6; i++) { const q = hash(h & 0xffff, i + 40), X = x + (i % 3) * 10 + q % 8, Y = y + (i > 2 ? 15 : 0) + (q >>> 5) % 13, d = clamp((at(X, Y) - 0.5) / 3.2, 0, 1); if ((q >>> 9) % 100 < d * 86) G.push([X - 5, Y + 6.5, X + 1, Y + 0.4, X + 6, Y - 6.5]); if (i < 4 && (q >>> 16) % 100 < (d - 0.55) * 150) G2.push([X - 6, Y - 3, X, Y + 0.6, X + 6, Y + 3]); } });
    const ink = hexOf(QLand.ink(t)); Quill.lines(c, G, 0.95, rgbaOf(ink, 0.36), { wob: 0.3, seed: 3, a: 0.4, b: 0.5 }); Quill.lines(c, G2, 0.85, rgbaOf(ink, 0.32), { wob: 0.3, seed: 8, a: 0.4, b: 0.5 });
  },
  // runs of open edges: [side, fixed, from, to] in tiles. seams: columns whose side has no edge, where a slope
  // (js/slope.js) runs on into the ground
  runs(a, e, b, f, S, seams) {
    const o = []; for (let x = a; x <= b; x++) for (const [d, side] of [[-1, 'l'], [1, 'r']]) for (let y = e; y <= f; y++) { if (!(S(x, y) && !S(x + d, y)) || seams && seams.includes(x + (d > 0 ? 1 : 0))) continue; let y2 = y; while (y2 < f && S(x, y2 + 1) && !S(x + d, y2 + 1)) y2++; o.push([side, x + (d > 0 ? 1 : 0), y, y2 + 1, S(x + d, y - 1), S(x + d, y2 + 1)]); y = y2; }
    for (let y = e; y <= f; y++) for (const [d, side] of [[-1, 'u'], [1, 'd']]) for (let x = a; x <= b; x++) { if (!(S(x, y) && !S(x, y + d))) continue; let x2 = x; while (x2 < b && S(x2 + 1, y) && !S(x2 + 1, y + d)) x2++; o.push([side, y + (d > 0 ? 1 : 0), x, x2 + 1, S(x - 1, y + d), S(x2 + 1, y + d)]); x = x2; } return o;
  },
  // light on the edges that face it, shade and hatching along the others
  edges(c, t, a, e, b, f, S) {
    const ink = hexOf(QLand.ink(t)), H1 = [], lite = rgbaOf(qMix(t.col, '#ffe2b0', 0.42), 0.5), dark = rgbaOf(hexOf(t.deep), 0.42), n = Quill.n1.bind(Quill);
    for (const [s, k, p, q] of QLand.runs(a, e, b, f, S, t.seams)) {
      const K = k * T; if (s === 'r') { c.fillStyle = lite; c.beginPath(); c.moveTo(K, p * T); for (let y = p * T; y <= q * T; y += 6) c.lineTo(K - 2.2 - 1.5 * n(k, y * 0.07), y); c.lineTo(K + 2, q * T); c.lineTo(K + 2, p * T); c.fill(); }
      if (s === 'l') { c.fillStyle = dark; c.beginPath(); c.moveTo(K - 2, p * T); for (let y = p * T; y <= q * T; y += 6) c.lineTo(K + 6.5 + 3 * n(k + 9, y * 0.06), y); c.lineTo(K - 2, q * T); c.fill(); for (let y = Math.ceil(p * T / 3.6); y * 3.6 < q * T; y++) { const h = hash(y, k * 5 + 1); if (h % 6 === 0) continue; const Y = y * 3.6, l = 6 + h % 8; H1.push([K - 0.5, Y + l * 0.55, K + l * 0.5, Y, K + l, Y - l * 0.75]); } }
      if (s === 'd') { c.fillStyle = dark; c.beginPath(); c.moveTo(p * T, K + 2); for (let x = p * T; x <= q * T; x += 6) c.lineTo(x, K - 7 - 3 * n(k + 5, x * 0.06)); c.lineTo(q * T, K + 2); c.fill(); for (let x = Math.ceil(p * T / 3.6); x * 3.6 < q * T; x++) { const h = hash(x, k * 3 + 2); if (h % 6 === 0) continue; const X = x * 3.6, l = 6 + h % 7; H1.push([X - l * 0.3, K, X, K - l * 0.5, X + l * 0.5, K - l]); } }
    }
    Quill.lines(c, H1, 0.9, rgbaOf(ink, 0.6), { wob: 0.2, seed: 4, a: 0, b: 0.7 });
  },
  // the pen goes round the cliff. Its wobble comes from the place, so the line runs on from piece to piece
  contour(c, t, a, e, b, f, S) {
    const ink = hexOf(QLand.ink(t)), n = Quill.n1.bind(Quill); c.fillStyle = ink; c.beginPath();
    for (const [s, k, p, q, in0, in1] of QLand.runs(a, e, b, f, S, t.seams)) {
      if (s === 'u' && t.top !== 'none') continue; const v = s === 'l' || s === 'r', r0 = in0 ? 2 : 5, r1 = in1 ? 2 : 5, A = p * T + r0, B = q * T - r1, base = s === 'l' || s === 'd' ? 2.3 : 1.5, L = [], M = []; if (B - A < 4) continue;
      for (let u = Math.floor(A / 6) * 6; ; u += 6) { const z = clamp(u, A, B), end = Math.min(1, 0.25 + Math.min(z - A, B - z) / 9), w = base * (0.78 + 0.42 * n(k + 31, z * 0.045)) * end * 0.5, d = 0.7 * n(k + 77, z * 0.07) + (z - A < 7 ? (7 - (z - A)) * 0.16 : B - z < 7 ? (7 - (B - z)) * 0.16 : 0) * (s === 'l' || s === 'u' ? 1 : -1); L.push([z, k * T + d - w]); M.push([z, k * T + d + w]); if (z >= B) break; }
      const pt = ([z, o]) => (v ? [o, z] : [z, o]); L.forEach((q2, i) => { const g = pt(q2); i ? c.lineTo(g[0], g[1]) : c.moveTo(g[0], g[1]); }); M.reverse().forEach(q2 => { const g = pt(q2); c.lineTo(g[0], g[1]); }); c.closePath();
    }
    c.fill();
    if (t.rim && QRock[t.rim + 'Rim']) for (const [s, k, p, q] of QLand.runs(a, e, b, f, S, t.seams)) if (s === 'l' || s === 'r') { const x = k - (s === 'r' ? 1 : 0), d = s === 'r' ? 1 : -1; QRock[t.rim + 'Rim'](c, t, k * T, QLand.up(x, p, S, d) * T, QLand.down(x, q - 1, S, d) * T, d, QLand.cutOf(t)); } // (a world's own ledges)
    if (t.body === 'rock' && t.cut === 'cliff') for (const [s, k, p, q] of QLand.runs(a, e, b, f, S, t.seams)) if (s === 'l' || s === 'r') QRock.lips(c, t, k * T, QLand.up(k - (s === 'r' ? 1 : 0), p, S, s === 'r' ? 1 : -1) * T, QLand.down(k - (s === 'r' ? 1 : 0), q - 1, S, s === 'r' ? 1 : -1) * T, s === 'r' ? 1 : -1, QLand.cutOf(t));
  },
  // a slope's ground (js/slope.js): it gets as dark with depth as the level ground beside it, in soft steps along the hill
  sink(c, f, t, L, R, hi) { c = Quill.raw(c); const n = 16; for (let k = 0; k < n; k++) { const d = (0.7 + 4.1 * (k + 0.5) / n) * T; c.beginPath(); for (let x = L - 6; x <= R + 6; x += 6) c.lineTo(x, f(x) + d + Quill.n1(k, x * 0.02) * 3); c.lineTo(R + 6, hi + 6); c.lineTo(L - 6, hi + 6); c.closePath(); c.fillStyle = rgbaOf(hexOf(t.deep), 1 - Math.pow(1 - 0.62, 1 / n)); c.fill(); } const G = []; for (let i = Math.floor(L / 9) - 1; i * 9 < R + 9; i++) for (let j = 0; j < 40; j++) { const h = hash(i, j * 7 + 3), x = i * 9 + h % 8, y = f(x) + 24 + j * 12 + (h >>> 4) % 9; if (y < hi && (h >>> 9) % 100 < clamp((y - f(x)) / 130 - 0.2, 0, 0.8) * 100) G.push([x - 5, y + 6.5, x + 1, y + 0.4, x + 6, y - 6.5]); } Quill.lines(c, G, 0.95, rgbaOf(hexOf(QLand.ink(t)), 0.36), { wob: 0.3, seed: 3, a: 0.4, b: 0.5 }); },
  // and its turf: a dark hem, blades that hang over it and blades that stand up, all placed by where they grow, so pieces join
  hillGrass(c, f, t, L, R, openL, openR) {
    c = Quill.raw(c); const G = QB.pal({ leaf: t.grass, dark: t.grass2 }), hem = x => 7 + Quill.n1(7, x * 0.07) * 3 + Quill.n1(9, x * 0.23) * 1.6, x0 = L - (openL ? 5 : 0), x1 = R + (openR ? 5 : 0); for (const [k, col] of [[1, G.deep], [0.72, G.dark]]) { c.fillStyle = hexOf(col); c.beginPath(); for (let x = x0; x <= x1 + 3; x += 4) c.lineTo(x, f(x) - 1.2); for (let x = x1 + 3; x >= x0; x -= 4) c.lineTo(x, f(x) + hem(x) * k); c.closePath(); c.fill(); }
    const rows = [[G.deep, 2.6, 0.95, 8, 1], [G.dark, 2.8, 0.55, 8, 1], [G.mid, 3, 0.25, 7, 1], [G.lite, 5, 0, 5.5, 1], [G.dark, 2.8, 0, 9, -1], [G.mid, 3.2, 0, 8.5, -1], [G.lite, 6, 0, 6.5, -1]]; rows.forEach(([col, st, at, l, up], r) => { c.fillStyle = hexOf(col); c.beginPath(); for (let i = Math.ceil(x0 / st); i * st < x1; i++) { const h = hash(i, r * 31 + 11), x = i * st + h % 10 * 0.14; if (h % 9 === 0) continue; QB.leafTo(c, x, f(x) + hem(x) * at + (up > 0 ? 0 : 1.6), l * (0.6 + (h >>> 5) % 60 / 80) * (0.8 + 0.35 * Quill.n1(r, x * 0.06)), up * 1.57 + ((h >>> 11) % 100 / 100 - 0.5) * 1.3, up > 0 ? 0.24 : 0.18); } c.fill(); });
    const S = []; for (let i = Math.ceil(x0 / 9); i * 9 < x1; i++) { const h = hash(i, 71), x = i * 9 + h % 7; if (h % 3) S.push([x, f(x) + hem(x) + 1, x + 1.4, f(x) + hem(x) + 4 + (h >>> 4) % 3, x + 3.4, f(x + 3) + hem(x + 3) + 1]); } Quill.lines(c, S, 0.9, 'rgba(35,24,21,0.7)', { smooth: true, wob: 0, seed: 2 });
    if (t.flowers && t.flowers.length) for (let i = Math.ceil(x0 / 27); i * 27 < x1; i++) { const h = hash(i, 97), x = i * 27 + h % 22; if (x < x0 + 6 || x > x1 - 6 || (h >>> 6) % 10 > 4) continue; QB.bloom(c, x, f(x), 7 + (h >>> 9) % 6, (h >>> 12) % 6 - 3, t.flowers[(h >>> 15) % t.flowers.length], (h >>> 18) % 3, h & 255); }
  },
  // the whole height of an open side, beyond the piece that is being painted
  up(x, y, S, d) { while (y > 0 && S(x, y - 1) && !S(x + d, y - 1)) y--; return y; }, down(x, y, S, d) { const m = G.level.grid.length + 2; while (y < m && S(x, y + 1) && !S(x + d, y + 1)) y++; return y + 1; },
  buried(c, x, y, h, t) {
    const ink = hexOf(QLand.ink(t)), w = qMix('#e9dcc0', t.col, 0.24), k = (h >>> 12) % 6, ln = (P, fw) => Quill.ink(c, P, fw || 1.1, ink, { seed: h & 255, wob: 0.2 }); c.save(); c.translate(x, y); c.rotate(((h >>> 3) % 20 - 10) * 0.07);
    if (k === 0) { const P = Quill.path(g => { g.moveTo(-9, -1.8); g.quadraticCurveTo(0, -0.8, 9, -1.8); g.quadraticCurveTo(10, -6, 13, -4); g.quadraticCurveTo(15, -1.6, 12.6, 0); g.quadraticCurveTo(15, 2, 13, 4.2); g.quadraticCurveTo(10, 5.4, 9, 1.8); g.quadraticCurveTo(0, 1.4, -9, 1.8); g.quadraticCurveTo(-10, 5.4, -13, 4.2); g.quadraticCurveTo(-15, 2, -12.6, 0); g.quadraticCurveTo(-15, -1.6, -13, -4); g.quadraticCurveTo(-10, -6, -9, -1.8); g.closePath(); }); Quill.fill(c, P, w); Quill.shade(c, P, ink, { gap: 2, a: 0.5 }); ln(P); }
    else if (k === 1) { const P = Quill.path(g => g.ellipse(0, 0, 11, 10, 0, 0, 6.3)); Quill.fill(c, P, w); const q = []; for (let i = 0; i < 44; i++) { const a = i * 0.36, r = 0.8 + i * 0.235; q.push(Math.cos(a) * r, Math.sin(a) * r * 0.92); } Quill.line(c, q, 1.3, ink, { a: 0.1, b: 0.02 }); const L = []; for (let i = 0; i < 26; i++) { const a = i * 0.242; L.push([Math.cos(a) * 7.4, Math.sin(a) * 6.8, Math.cos(a + 0.1) * 10.6, Math.sin(a + 0.1) * 9.8]); } Quill.lines(c, L, 0.7, rgbaOf(ink, 0.75), {}); ln(P, 1.4); }
    else if (k === 2) for (const [dx, s, col] of [[-6, 0.8, '#7fa5a8'], [2, 1.15, '#9d8cae'], [9, 0.7, '#8fb09a']]) { const P = Quill.path(g => { g.moveTo(dx - 4 * s, 7); g.lineTo(dx - 4 * s, -4 * s); g.lineTo(dx, -11 * s); g.lineTo(dx + 4 * s, -4 * s); g.lineTo(dx + 4 * s, 7); g.closePath(); }); Quill.fill(c, P, qMix(col, t.col, 0.15)); c.fillStyle = 'rgba(255,246,222,0.45)'; c.beginPath(); c.moveTo(dx + 4 * s, 7); c.lineTo(dx + 4 * s, -4 * s); c.lineTo(dx, -11 * s); c.lineTo(dx + 0.8 * s, 7); c.fill(); Quill.lines(c, [[dx, -11 * s, dx + 0.8 * s, 7]], 0.8, ink, {}); ln(P); }
    else if (k === 3) { const P = Quill.path(g => { g.moveTo(-7, 8); g.lineTo(-7, 5); g.bezierCurveTo(-15, 3, -13, -9, -1, -9); g.bezierCurveTo(10, -9, 13, 2, 6, 4.5); g.lineTo(5, 8); g.closePath(); }); Quill.fill(c, P, w); c.fillStyle = ink; for (const ex of [-5.4, 2.6]) { c.beginPath(); c.ellipse(ex, -1, 2.5, 3, 0.1, 0, 6.3); c.fill(); } Quill.lines(c, [[-1.6, 3, -1, 5], [-4.6, 5.4, -4.6, 8], [-1.8, 5.8, -1.8, 8], [1.2, 5.6, 1.2, 8]], 1, ink, {}); Quill.shade(c, P, ink, { gap: 2.2, a: 0.5 }); ln(P, 1.4); }
    else if (k === 4) { const P = Quill.path(g => { g.moveTo(-5, 9); g.bezierCurveTo(-10, 4, -8, -3, -3, -4); g.lineTo(-3.4, -9); g.lineTo(3.4, -9); g.lineTo(3, -4); g.bezierCurveTo(8, -3, 10, 4, 5, 9); g.closePath(); }); Quill.fill(c, P, qMix('#a8694a', t.col, 0.15)); Quill.lines(c, [[-7.4, 1, 0, 2.2, 7.4, 1], [-7.6, 3.4, 0, 4.6, 7.6, 3.4]], 1, rgbaOf('#e9dcc0', 0.8), {}); Quill.lines(c, [[1, -9, 2.6, -5, 0.6, -2, 3, 1]], 1, ink, {}); Quill.shade(c, P, ink, { gap: 2.1, a: 0.6 }); ln(P, 1.4); }
    else { const L = [[-13, 0, 11, 0]]; for (let i = 0; i < 8; i++) { const X = -9 + i * 2.6, r = 6.5 - Math.abs(i - 3) * 0.9; L.push([X, 0, X - 2, -r * 0.6, X - 3.4, -r], [X, 0, X - 2, r * 0.6, X - 3.4, r]); } L.push([-13, 0, -17, -5], [-13, 0, -17, 5], [-17, -5, -15, 0, -17, 5]); Quill.lines(c, L, 2, w, {}); Quill.lines(c, L, 0.6, rgbaOf(ink, 0.8), { seed: 4 }); const P = Quill.path(g => { g.moveTo(11, -5); g.quadraticCurveTo(19, -4, 20, 0.6); g.quadraticCurveTo(17, 5, 11, 4.6); g.closePath(); }); Quill.fill(c, P, w); c.fillStyle = ink; c.beginPath(); c.arc(15, -0.8, 1.1, 0, 6.3); c.fill(); ln(P); }
    c.restore();
  },
  under(c, t, a, e, b, f, S) {
    if (!t.under) return; const ink = hexOf(QLand.ink(t)), lf = QB.pal({ leaf: t.grass, dark: t.grass2 }); for (let y = e; y <= f; y++) for (let x = a; x <= b; x++) {
      if (y < 0 || !S(x, y) || S(x, y + 1)) continue; const h = hash(x * 3 + 1, y * 5 + 2), R = Brush.rng(h & 0xffff), Y = (y + 1) * T; for (let i = 0; i < 2; i++) {
        const X = x * T + R(3, 27), k = R(); if (t.under === 'icicles') { const l = R(5, 19), P = Quill.path(g => { g.moveTo(X - 2.6, Y - 1); g.quadraticCurveTo(X - 1.4, Y + l * 0.4, X, Y + l); g.quadraticCurveTo(X + 1.4, Y + l * 0.4, X + 2.8, Y - 1); g.closePath(); }); Quill.fill(c, P, '#dbe6ea'); Quill.ink(c, P, 0.9, rgbaOf(hexOf(Quill.inkOf('#6d86a8')), 0.8), { seed: h & 63, wob: 0.1 }); continue; }
        if (t.under === 'moss' || k < 0.4) { const l = R(6, t.under === 'moss' ? 30 : 17), q = [X, Y - 1, X + R(-2, 2), Y + l * 0.5, X + R(-3, 3), Y + l]; Quill.line(c, q, 1, qMix(lf.dark, '#1f2a24', 0.3), { smooth: true, a: 0, b: 0.6, seed: h & 63 }); for (const [col, o] of [[lf.dark, 0], [lf.mid, 1]]) { c.fillStyle = col; c.beginPath(); for (let v = 0.1; v < 1; v += 3 / l) QB.leafTo(c, q[0] + (q[4] - q[0]) * v, Y + l * v, R(3, 5.4), (((v * l / 3) | 0) + o) & 1 ? 0.6 : 2.5, 0.42); c.fill(); } continue; }
        const l = R(7, 24), z = Quill.curve([X, Y - 2, X + R(-3, 3), Y + l * 0.35, X + R(-5, 5), Y + l * 0.7, X + R(-7, 7), Y + l]), w = R(1.2, 2.4); Quill.line(c, z, w + 1, ink, { a: 0, b: 0.9, seed: h & 63, wob: 0 }); Quill.line(c, z, w * 0.7, qMix(t.col, '#cfa877', 0.3), { a: 0, b: 0.9, seed: h & 63, wob: 0 }); if (l > 13) Quill.line(c, [z[8], z[9], z[8] + R(-7, 7), z[9] + l * 0.4], 0.9, ink, { a: 0, b: 0.8, wob: 0 }); }
    }
  },
  strip(c, t, X0, X1, Y, openL, openR) {
    const kind = t.top, ink = hexOf(QLand.ink(t)), n = Quill.n1.bind(Quill), sd = Y & 1023;
    if (kind === 'slab') { for (let k = Math.floor(X0 / 34); k <= X1 / 34; k++) { const h = hash(k, Y), a = Math.max(X0, k * 34 + h % 7), b = Math.min(X1, (k + 1) * 34 + hash(k + 1, Y) % 7); if (b - a < 3) continue; const R = Brush.rng(h & 0xffff), P = Quill.path(g => { g.moveTo(a + 1.5, Y - 0.6 + R(-0.4, 0.4)); g.lineTo((a + b) / 2, Y - 0.5 + R(-0.4, 0.4)); g.lineTo(b - 1.5, Y - 0.6 + R(-0.4, 0.4)); g.lineTo(b - 0.5, Y + 7 + R(-1, 1)); g.lineTo((a + b) / 2, Y + 9 + R(-0.8, 0.8)); g.lineTo(a + 0.5, Y + 7.6 + R(-1, 1)); g.closePath(); }), m = qMix(t.grass, t.grass2, 0.1 + h % 4 * 0.12); Quill.fill(c, P, m); c.save(); c.clip(); Quill.dabs(c, [a, Y, b - a, 9], [qMix(m, '#fff0cf', 0.4), qMix(m, '#231a24', 0.3)], 5, { size: [10, 28], a: 0.35, seed: h & 1023, turn: 0.1 }); c.fillStyle = 'rgba(255,244,214,0.5)'; c.fillRect(a, Y - 1, b - a, 1.8); c.restore(); Quill.ink(c, P, 1.2, ink, { seed: h & 255, wob: 0.2 }); if (h % 3 === 0) Quill.line(c, [a + (b - a) * 0.4, Y, a + (b - a) * 0.46, Y + 4, a + (b - a) * 0.4, Y + 8], 0.9, ink, { wob: 0.3 }); } return; }
    if (kind === 'snow' || kind === 'sand' || kind === 'icing') return QLand.drift(c, t, X0, X1, Y, openL, openR);
    const moss = kind === 'moss', deepY = moss ? 4 : 6.5, G = QB.pal({ leaf: t.grass, dark: t.grass2 }), hem = X => { const i = Math.floor(X / 13), h = hash(i, Y), u = X / 13 - i; return deepY + Math.sin(u * 3.1416) * (1.5 + (h % 10) * (moss ? 0.55 : 0.5)) + n(sd, X * 0.05) * 1.6; };
    const band = (off, up, x0 = X0, x1 = X1) => { c.beginPath(); c.moveTo(x0, Y + 3); if (openL) c.quadraticCurveTo(x0 - 0.5, Y - up, x0 + 5, Y - up); else c.lineTo(x0, Y - up); if (openR) { c.lineTo(x1 - 5, Y - up); c.quadraticCurveTo(x1 + 0.5, Y - up, x1, Y + 3); } else c.lineTo(x1, Y - up); for (let X = x1; X >= x0; X -= 2.4) c.lineTo(X, Y + hem(X) - off); c.closePath(); };
    c.fillStyle = rgbaOf(hexOf(t.deep), 0.5); band(-4.5, 0); c.fill(); c.fillStyle = G.deep; band(0, 1); c.fill(); c.fillStyle = G.dark; band(2, 1.2); c.fill();
    // blades that hang over the edge: dark ones low, light ones from the top
    const tall = moss ? 0.5 : t.mown ? 0.6 : 1, sets = [[G.deep, 2.9, 0.9, 1.3, 0], [G.dark, 2.5, 0.72, 1.2, 1], [G.mid, 2.3, 0.42, 1, 2], [G.lite, 4, 0.16, 0.8, 3]];
    for (const [col, step, at, ln, row] of sets) { c.fillStyle = col; c.beginPath(); for (let k = Math.floor(X0 / step); k * step < X1; k++) { const h = hash(k * 7 + row, Y + 71), X = k * step + h % 3; if (X < X0 + 1 || X > X1 - 1) continue; const l = (3.4 + (h >>> 5) % 5) * ln * (moss ? 0.8 : 1); QB.leafTo(c, X, Y - 0.5 + hem(X) * at * 0.9, l, 1.57 + ((h >>> 9) % 9 - 4) * 0.13, 0.3); } c.fill(); }
    // the pen under the turf, in scallops with gaps
    const Z = []; for (let k = Math.floor(X0 / 6.5); k * 6.5 < X1; k++) { const h = hash(k, Y + 5); if (h % 4 === 0) continue; const X = k * 6.5 + h % 3, y0 = Y + hem(X); if (X < X0 + 1 || X > X1 - 5) continue; Z.push([X, y0 + 0.5, X + 1.8, y0 + 4 + h % 3, X + 3.8, Y + hem(X + 4) + 0.5]); if (h % 5 === 1) Z.push([X + 1, Y + 2.5, X + 1.6, Y + 5, X + 1 + h % 3, Y + 7]); } Quill.lines(c, Z, 0.95, rgbaOf(hexOf(QB.ink(G.dark)), 0.85), { smooth: true, seed: 3, wob: 0.1 });
    // the ground you run on: one bright brushed line
    c.fillStyle = G.lite; c.beginPath(); c.moveTo(X0 + (openL ? 4 : 0), Y - 1.7); for (let X = Math.ceil(X0 / 8) * 8; X < X1 - 4; X += 8) c.lineTo(X, Y - 1.7 + 0.4 * n(sd + 3, X * 0.1)); c.lineTo(X1 - (openR ? 4 : 0), Y - 1.7); for (let X = Math.floor(X1 / 8) * 8; X > X0 + 4; X -= 8) c.lineTo(X, Y + 0.9 + 0.9 * n(sd + 7, X * 0.13)); c.closePath(); c.globalAlpha = 0.9; c.fill(); c.globalAlpha = 1;
    // standing blades: ink ones behind, then paint
    const I = []; for (let k = Math.floor(X0 / 7); k * 7 < X1; k++) { const h = hash(k * 11 + 1, Y + 43), X = k * 7 + h % 6; if (X < X0 + 3 || X > X1 - 3 || h % 5 === 0) continue; const l = (4 + (h >>> 5) % 7) * tall, b = ((h >>> 9) % 9 - 4) * 0.8; I.push([X, Y, X + b * 0.3, Y - l * 0.6, X + b, Y - l]); } Quill.lines(c, I, 0.9, rgbaOf(hexOf(QB.ink(G.dark)), 0.8), { smooth: true, seed: 6, a: 0, b: 0.8, wob: 0 });
    for (let row = 0; row < 3; row++) { const step = [2.6, 2.9, 4.1][row]; c.fillStyle = [G.dark, G.mid, G.lite][row]; c.beginPath(); for (let k = Math.floor(X0 / step); k * step < X1; k++) { const h = hash(k * 3 + row, Y + 17), X = k * step + (h % 5) * 0.5; if (X < X0 + 2 || X > X1 - 2 || h % 7 === 0) continue; const l = (3 + (h >>> 4) % 6 + (row ? 0 : 2)) * tall * (0.75 + 0.45 * n(sd + 11, X * 0.03)), b = n(sd + row, X * 0.02) * 2.6 + ((h >>> 8) % 7 - 3) * 0.8, w = 1.05; c.moveTo(X - w, Y + 1); c.quadraticCurveTo(X - w * 0.3 + b * 0.25, Y - l * 0.6, X + b, Y - l); c.quadraticCurveTo(X + w * 0.8 + b * 0.3, Y - l * 0.45, X + w, Y + 1); } c.fill(); }
    if (moss) { for (let k = Math.floor(X0 / 41); k * 41 < X1; k++) { const h = hash(k, Y + 77), X = k * 41 + h % 30; if (X < X0 + 8 || X > X1 - 8 || h % 3) continue; for (let i = 0; i < 5; i++) QB.frond(c, X, Y + 1, 9 + h % 5, -2.6 + i * 0.52, i & 1 ? G.mid : G.dark, i, true); } }
    // what grows in it
    if (kind === 'grass' && t.flowers.length) for (let k = Math.floor(X0 / 21); k * 21 < X1; k++) {
      const h = hash(k * 5 + 2, Y + 31), X = k * 21 + h % 16; if (X < X0 + 8 || X > X1 - 8) continue; const pick = (h >>> 6) % 10, col = t.flowers[(h >>> 10) % t.flowers.length];
      if (pick < 4) QB.bloom(c, X, Y, 6 + (h >>> 13) % 6, ((h >>> 4) % 5 - 2), col, (h >>> 7) % 3, h & 255); else if (pick === 4) { c.fillStyle = G.dark; c.beginPath(); for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { const a = -1.57 + j * 2.09; QB.leafTo(c, X + i * 4 - 4, Y - 3 - (i & 1) * 2, 2.8, a, 0.9); } c.fill(); }
      else if (pick === 5 && !t.mown) for (let i = 0; i < 5; i++) QB.frond(c, X, Y + 1, 9 + h % 6, -2.7 + i * 0.56, i & 1 ? G.mid : G.dark, i, true); else if (pick === 6 && h % 2) for (const [dx, s] of [[-3, 7], [3, 10]]) QB.mushroom(c, X + dx, Y + 1, s, { cap: h & 32 ? '#a9492f' : '#b98a55' }, h & 63); else if (pick === 7) QLand.stone(c, X, Y - 0.5, 3 + h % 3, t.stone || t.col, h, t);
    }
  },
  drift(c, t, X0, X1, Y, openL, openR) {
    const snow = t.top === 'snow', sh = qMix(t.grass, t.grass2, 0.75), n = Quill.n1.bind(Quill), sd = Y & 1023, ink = hexOf(Quill.inkOf(snow ? '#5f7796' : t.grass2)), top = X => Y - 1.6 - 1.6 * Math.max(0, n(sd, X * 0.03)) * (Math.min(1, (X - X0) / 14, (X1 - X) / 14)), hem = X => { const i = Math.floor(X / 17), h = hash(i, Y), u = X / 17 - i; return 8 + Math.sin(u * 3.1416) * (2 + (h % 10) * 0.7) + n(sd + 4, X * 0.05) * 1.6; };
    const P = d => Quill.path(g => { g.moveTo(X0, Y + 3); if (openL) g.quadraticCurveTo(X0 - 1, top(X0 + 6), X0 + 6, top(X0 + 6)); else g.lineTo(X0, top(X0)); for (let X = Math.ceil(X0 / 7) * 7 + (openL ? 7 : 0); X < X1 - (openR ? 6 : 0); X += 7) g._add(X, top(X), 0); if (openR) g.quadraticCurveTo(X1 + 1, top(X1 - 6), X1, Y + 3); else g.lineTo(X1, top(X1)); for (let X = Math.floor(X1 / 3) * 3; X > X0; X -= 3) g._add(X, Y + hem(X) - d, 0); g.lineTo(X0, Y + hem(X0) - d); g.closePath(); });
    const A = P(0); c.save(); c.translate(-1, 3.5); Quill.fill(c, A, rgbaOf(hexOf(t.deep), 0.45)); c.restore(); Quill.fill(c, A, sh); Quill.fill(c, P(3.4), t.grass); const H1 = []; for (let k = Math.floor(X0 / 3.4); k * 3.4 < X1; k++) { const h = hash(k, Y + 19), X = k * 3.4; if (h % 4 === 0 || X < X0 + 2 || X > X1 - 4) continue; const y0 = Y + hem(X); H1.push([X - 1, y0 - 0.6, X + 2.4, y0 - 4 - h % 4]); } Quill.lines(c, H1, 0.8, rgbaOf(ink, 0.5), { wob: 0.1, seed: 2 });
    const e0 = []; for (let X = X0; X < X1; X += 3) e0.push(X, Y + hem(X)); if (e0.length > 5) Quill.line(c, e0, 1.3, rgbaOf(ink, 0.85), { a: 0.01, b: 0.01, seed: sd }); const e1 = []; for (let X = X0 + (openL ? 5 : 0); X <= X1 - (openR ? 5 : 0); X += 6) e1.push(X, top(X)); if (e1.length > 5) Quill.line(c, e1, 1, rgbaOf(ink, 0.6), { a: 0.01, b: 0.01, seed: sd + 1 });
    c.fillStyle = rgbaOf(ink, 0.35); c.beginPath(); for (let k = Math.floor(X0 / 15); k * 15 < X1; k++) { const h = hash(k, Y + 3), X = k * 15 + h % 13; if (X < X0 + 4 || X > X1 - 6) continue; c.moveTo(X + 3, Y + 1.6 + h % 4); c.ellipse(X, Y + 1.6 + h % 4, 1.4 + h % 3, 0.6, 0, 0, 6.3); } c.fill();
  },
  live() {
    const t = this.look(); if ((t.top !== 'grass' && !t.by) || t.mown) return; const V = Cam.view(), clock = reduceMotion ? 0 : G.clock, x0 = Math.floor(V.x / T), x1 = Math.ceil((V.x + V.w) / T), y0 = Math.max(1, Math.floor(V.y / T)), y1 = Math.min((G.level.rows || ROWS) - 1, Math.ceil((V.y + V.h) / T)), g0 = qMix(t.grass2, '#1f2a24', 0.35), cols = [t.grass2, qMix(t.grass, t.grass2, 0.4), t.grass, qMix(t.grass, '#f0dc8c', 0.4)], P = [[], [], [], [], []];
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const h = hash(x * 31 + 5, y * 7 + 2); if (h % 5 || !this.solid(x, y) || tile(x, y - 1) !== '.' || (t.by && this.zone(t, Math.floor(x / this.CW)).top !== 'grass')) continue; const X = x * T + 6 + (h >>> 5) % 18, Y = y * T; let push = 0;
      if (Pools.list.some(q => q.kind !== 'water' && X > q.x && X < q.x + q.w && q.y < Y && q.y + q.h > Y)) continue; // (nothing grows in lava or wet concrete)
      for (const p of G.players) if (p.alive) { const d = X - (p.x + p.w / 2); if (Math.abs(d) < 20 && Math.abs(p.y + p.h - Y) < 14) push += (d >= 0 ? 1 : -1) * (1 - Math.abs(d) / 20) * 9; }
      const sway = Math.sin(clock * 1.7 + X * 0.03) * 1.8 + Math.sin(clock * 3.1 + X * 0.11) * 0.7 + push; for (let i = 0; i < 7; i++) { const l = 7 + ((h >>> (i * 3)) % 8), dx = (i - 3) * 1.7, lean = (i - 3) * 1.5 + sway * (0.8 + i % 3 * 0.15); P[i % 4].push([X + dx, Y, l, lean, 1.15]); if (i % 3 === 0) P[4].push([X + dx + 0.8, Y, l + 2.4, lean * 1.1, 0.55]); }
    }
    [4, 0, 1, 2, 3].forEach(k => { if (!P[k].length) return; ctx.fillStyle = k === 4 ? g0 : cols[k]; ctx.beginPath(); for (const [X, Y, l, b, w] of P[k]) { ctx.moveTo(X - w, Y + 1); ctx.quadraticCurveTo(X + b * 0.25 - w * 0.3, Y - l * 0.6, X + b, Y - l); ctx.quadraticCurveTo(X + w * 0.8 + b * 0.25, Y - l * 0.4, X + w, Y + 1); } ctx.fill(); });
  },
};
{
  const swap = (k, fn) => { const old = Terra[k]; Terra[k] = function (...a) { if (!Quill.on()) return old.apply(this, a); const u = Quill.pure; Quill.pure = true; try { return fn.apply(this, a); } finally { Quill.pure = u; } }; };
  QLand._body = Terra.body; for (const k of ['paint', 'under', 'strip', 'live']) swap(k, QLand[k]);
  const look = Terra.look, id = Terra.id, zone = Terra.zone; Terra.look = function (n) { const w = n !== undefined && Quill.on() && C.terrain && C.terrain.walls && C.terrain.walls[n], t = look.call(this, w ? Object.assign({ base: n }, w) : n); return Quill.on() ? QLand.look(t) : t; }; Terra.id = function (t) { return id.call(this, t) + (Quill.on() ? '|Q' : ''); };
  Terra.bodySteps = function* (c, t, a, e, b, f, S) { if (Quill.on()) yield* QLand.body(c, t, a, e, b, f, S); else this.body(c, t, a, e, b, f, S); };
  Terra.body = function (c, t, a, e, b, f, S, top) { if (!Quill.on()) return QLand._body.call(this, c, t, a, e, b, f, S); for (const _ of QLand.body(c, t, a, e, b, f, S, null, top)); }; // (the wall behind)
}
