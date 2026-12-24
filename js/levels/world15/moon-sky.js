/* Pip & Bo - 15-3 Moon Buggy Crew: what is behind the road, drawn with pen and brush, and the songs (Dec 2026).
     'mooncamp'   the grey plains: crater rims under the ringed giant, wrecks, the domes of the first people here
     'mooncave'   the old mine: columns of wet rock, crystals in the gaps between them
     'moondune'   the dunes at sunset: table mountains, and ribs of worms that died long ago
     'moonport'   the base at night: towers, sheds, a shuttle on its pad
     'moonhome'   the way home: the moon curves away below, a blue planet ahead
   MOONsky holds the painters they share. The map of this level is 3300 px tall and the road runs in the middle of it, so on the
   road each layer sits lower than it is painted (Backdrop.spot): 45 px at par .04, 112 at .1, 270 at .24. */
'use strict';

const MOONsky = {
  ink: '#1c1a20',
  // the ringed giant 15-2 flew round, r = its ball
  giant(c, X, Y, r, sun, tilt = -0.34, res = 2) {
    const R = Brush.rng(8), ring = front => {
      c.save(); c.translate(X, Y); c.rotate(tilt); const L = [], O = []; for (let i = 0; i < 60; i++) { const u = i / 60, q = 1.27 + u * 0.98; if (Math.abs(u - 0.42) < 0.03 || Math.abs(u - 0.76) < 0.014) continue; const a = clamp((0.5 + 0.28 * Math.sin(u * 23) + 0.16 * Math.sin(u * 61 + 1)) * (1.1 - u * 0.7), 0.06, 0.85), col = hexOf(qMix('#e8d3a4', '#9a7650', 0.5 + 0.5 * Math.sin(u * 15))); let a0 = front ? 0 : Math.PI; const a1 = a0 + Math.PI; while (a0 < a1) { const b = Math.min(a1, a0 + R(0.5, 1.5)), p = []; for (let k = 0; k <= 14; k++) { const v = a0 + (b - a0) * k / 14; p.push(Math.cos(v) * r * q, Math.sin(v) * r * q * 0.2); } L.push(p); O.push([a * R(0.75, 1), col]); a0 = b + R(-0.02, 0.02); } }
      L.forEach((p, i) => Quill.line(c, p, r * 0.017, rgbaOf(O[i][1], O[i][0]), { a: 0.03, b: 0.03, wob: 0.15, seed: i })); const E = []; for (const q of [1.262, 1.67, 1.70, 2.255]) { const p = []; for (let k = 0; k <= 40; k++) { const v = (front ? 0 : Math.PI) + Math.PI * k / 40; p.push(Math.cos(v) * r * q, Math.sin(v) * r * q * 0.2); } E.push(p); } Quill.lines(c, E, 0.9, 'rgba(28,26,32,0.55)', { a: 0, b: 0, wob: 0.3 }); c.restore();
    }, s = Math.ceil(r * 2.4);
    ring(false); c.drawImage(SPACE.globe({ w: s, h: s, cx: s / 2, cy: s / 2, r, kind: 'jade', seed: 4, tilt, sun, res, air: '#cfe2b8', airR: 0.03, amb: 0.05 }), X - s / 2, Y - s / 2, s, s); c.save(); c.beginPath(); c.arc(X, Y, r, 0, 6.3); c.clip(); c.translate(X, Y); c.rotate(tilt); const S = []; for (let i = 0; i < 6; i++) { const p = []; for (let k = 0; k <= 30; k++) { const v = 0.1 + 2.94 * k / 30; p.push(Math.cos(v) * r * 1.4, -r * (0.36 - i * 0.02) + Math.sin(v) * r * 0.3); } S.push(p); } Quill.lines(c, S, r * 0.018, 'rgba(24,34,36,0.34)', { a: 0, b: 0, wob: 0.8 }); c.restore(); ring(true);
  },
  ball(c, X, Y, r, kind, seed, sun, air = '#c4c8c0') { const s = Math.ceil(r * 3); c.drawImage(SPACE.globe({ w: s, h: s, cx: s / 2, cy: s / 2, r, kind, seed, sun, res: 2, air, airR: 0.04 }), X - s / 2, Y - s / 2, s, s); },
  twinkle(t, n, y1) { if (reduceMotion) return; for (let i = 0; i < n; i++) { const a = 0.5 + 0.5 * Math.sin(t * (1 + i % 5 * 0.4) + i * 2.1); ctx.fillStyle = 'rgba(255,248,228,' + a * 0.8 + ')'; circle((i * 211) % W, (i * 83) % y1, 0.7 + i % 3 * 0.35); ctx.fill(); } const m = (t % 8) / 0.7; if (m < 1) { const a = Math.floor(t / 8) * 331 % 700; Quill.line(Quill.raw(ctx), [a + m * 190, 30 + m * 80, a + m * 190 - 50, 30 + m * 80 - 21], 1.8, 'rgba(255,248,228,' + (1 - m) * 0.9 + ')', { a: 0.05, b: 0.95, wob: 0 }); } },

  // open ground from the line f down: laid on along its lie, craters in it, stones on it. q: { top, bot, lite, n: craters, r: [their sizes], stones, seed, ripples }
  ground(c, w, h, f, q, p) {
    const R = Brush.rng(q.seed), ink = hexOf(Quill.inkOf(q.top, Quill.air)); let y0 = 1e9; for (let x = 0; x < w; x += 20) y0 = Math.min(y0, f(x)); const D = h - y0;
    c.save(); c.beginPath(); c.moveTo(-6, h + 6); for (let x = -6; x <= w + 10; x += 5) c.lineTo(x, f(x)); c.lineTo(w + 10, h + 6); c.closePath(); const g = c.createLinearGradient(0, y0, 0, h); g.addColorStop(0, q.top); g.addColorStop(1, q.bot); c.fillStyle = g; c.fill(); c.clip();
    const B = Quill.brush(c), sl = x => Math.atan2(f(x + 14) - f(x - 14), 28); for (let i = 0; i < w * D / 520; i++) { const x = R(0, w), d = Math.pow(R(), 1.3) * D, l = R(26, 120) * (0.6 + d / D), k = R(), col = hexOf(k < 0.4 ? qMix(q.top, q.lite, 0.5) : k < 0.75 ? qMix(q.top, q.bot, 0.7) : qMix(q.bot, '#1e1c26', 0.2)); Brush.wrap(w, x, l / 2, X => B.dab(X, f(x) + d, sl(x) * (1 - d / D * 0.7), l, 0.16, col, 1 + i % 4, 0.36)); } B.done();
    const L = []; for (let i = 0; i < w * D / 700; i++) { const x = R(0, w), d = 3 + Math.pow(R(), 1.5) * D * 0.9, l = R(14, 60), s = []; for (let k = 0; k <= 4; k++) { const X = x + l * k / 4; if (X > w) break; s.push(X, f(X) + d + (q.ripples ? Math.sin(X * 0.09 + d * 0.3) * 1.6 : 0)); } if (s.length > 3) L.push(s); } Quill.lines(c, L, 0.8, rgbaOf(ink, 0.32), { wob: 0.4, seed: q.seed }); c.restore();
    const C0 = []; for (let i = 0; i < (q.n || 0); i++) { const d = Math.pow((i + R(0.2, 0.9)) / q.n, 1.2) * D * 0.72 + 8; C0.push([R(0, w), d, R(q.r[0], q.r[1]) * (0.5 + d / D * 1.4)]); } for (const [x, d, r] of C0) p(x, r * 1.6, X => this.crater(c, X, f(x) + d, r, q));
    const E = []; for (let x = -6; x <= w + 6; x += 6) E.push(x, f(x)); Quill.line(c, E, 1.6, rgbaOf(q.lite, 0.8), { a: 0, b: 0, wob: 0.3, seed: q.seed }); Quill.line(c, E.map((v, i) => (i & 1 ? v - 0.9 : v)), 1, ink, { a: 0, b: 0, wob: 0.4, seed: q.seed + 1 });
    for (let i = 0; i < (q.stones || 0); i++) { const x = R(0, w), d = R(2, D * 0.6), r = R(3, 9) * (0.6 + d / D * 1.6); p(x, r * 2, X => { c.save(); c.translate(X, f(x) + d - r * 0.3); SPACE.rock(c, r, i, { mid: hexOf(qMix(q.top, q.bot, 0.4)) }); c.restore(); }); }
  },
  // a crater seen from the side: a lip all round, its left wall in the light, the right one dark
  crater(c, x, y, r, q) {
    const k = 0.24, ink = hexOf(Quill.inkOf(q.top, Quill.air)), O = Quill.path(g => g.ellipse(x, y, r * 1.22, r * k * 1.3, 0, 0, 6.2832)), I = Quill.path(g => g.ellipse(x, y + r * 0.02, r * 0.94, r * k * 0.86, 0, 0, 6.2832)); Quill.fill(c, O, hexOf(qMix(q.top, q.lite, 0.34)));
    c.save(); O.on(c); c.clip(); Quill.hatch(c, [x - r * 1.3, y, r * 1.5, r * k * 1.4], { ang: 0.2, gap: 2.4, len: 7, w: 0.7, col: ink, a: 0.4, seed: 3 }); c.restore(); const g = c.createLinearGradient(x - r, 0, x + r, 0); g.addColorStop(0, hexOf(qMix(q.top, q.lite, 0.5))); g.addColorStop(0.45, hexOf(qMix(q.top, q.bot, 0.7))); g.addColorStop(1, hexOf(qMix(q.bot, '#16141c', 0.55))); Quill.fill(c, I, g);
    const L = []; for (let i = 0; i < r / 2.2; i++) { const a = -1.4 + 2.8 * i / (r / 2.2); L.push([x + Math.cos(a) * r * 0.92, y + Math.sin(a) * r * k * 0.82, x + Math.cos(a) * r * 0.5 + r * 0.1, y + Math.sin(a) * r * k * 0.5 + r * k * 0.2]); } Quill.lines(c, L, 0.8, rgbaOf(ink, 0.6), { a: 0.05, b: 0.9, wob: 0.3 }); Quill.ink(c, I, 0.9, ink, { seed: 2, wob: 0.4 });
    const T = []; for (let i = 0; i <= 16; i++) { const a = Math.PI * 1.05 + Math.PI * 0.95 * i / 16; T.push(x + Math.cos(a) * r * 1.02, y + Math.sin(a) * r * k * 0.98 - 1); } Quill.line(c, T, 1.7, rgbaOf(q.lite, 0.85), { a: 0.3, b: 0.3, wob: 0.3 });
  },
  // the rim of a great crater on the horizon: a low, broken, terraced wall
  rim(c, x, base, w, hh, q, seed) {
    const R = Brush.rng(seed), n = 22, T = []; let o = 0; for (let i = 0; i <= n; i++) { const u = i / n; o = o * 0.5 + R(-1, 1) * 0.08; T.push([x + (u - 0.5) * w, base - hh * clamp(Math.pow(Math.sin(3.1416 * clamp(u * 1.02 - 0.01, 0, 1)), 0.62) * (0.8 + o + 0.16 * Math.sin(u * 7 + seed)), 0, 1.1)]); }
    const P = Quill.path(g => { g.moveTo(x - w / 2, base + 30); T.forEach(v => g.lineTo(v[0], v[1])); g.lineTo(x + w / 2, base + 30); g.closePath(); }), ink = hexOf(Quill.inkOf(q.top, Quill.air)), top = X => { const u = clamp((X - x) / w + 0.5, 0, 0.9999) * n, i = Math.floor(u); return T[i][1] + (T[i + 1][1] - T[i][1]) * (u - i); }; Quill.fill(c, P, q.top); c.save(); P.on(c); c.clip();
    // faces: every step of the edge throws a plane down the slope, lit on its right
    for (let i = 0; i < n; i++) { const a = T[i], b = T[i + 1], lit = b[1] > a[1] ? 1 : -1, k = clamp(Math.abs(b[1] - a[1]) / (w / n) * 1.3 + 0.2, 0.2, 0.75), H2 = base + 30 - a[1], d = R(-0.2, 0.5) * w / n * 2; c.fillStyle = lit > 0 ? rgbaOf(q.lite, k) : rgbaOf(qMix(q.bot, '#1a1824', 0.25), k); c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.lineTo(b[0] + d + R(4, 14), b[1] + H2 * R(0.4, 0.9)); c.lineTo(a[0] + d - R(0, 8), a[1] + H2 * R(0.5, 1)); c.fill(); }
    Quill.dabs(c, [x - w / 2, base - hh, w, hh + 30], [q.top, hexOf(qMix(q.top, q.lite, 0.5)), hexOf(qMix(q.top, q.bot, 0.6))], Math.round(w * hh / 900), { size: [14, 44], a: 0.36, ang: 0.9, turn: 0.5, seed }); const L = []; for (let i = 0; i < w / 5; i++) { const X = x + R(-0.48, 0.48) * w, y0 = top(X), s = X > x ? 1 : -1, l = R(8, hh * 0.4), y = y0 + R(0, 0.5) * hh; L.push([X, y, X + s * l * 0.35, y + l * 0.6, X + s * l * 0.5, y + l]); } Quill.lines(c, L, 0.8, rgbaOf(ink, 0.55), { a: 0.1, b: 0.7, wob: 0.6, seed });
    const S = []; for (let k = 1; k < 4; k++) { let s = []; for (let X = x - w * 0.46; X < x + w * 0.46; X += 9) { const y = top(X) + hh * k * 0.21 + Math.sin(X * 0.05 + k) * 3; if (y < base + 20 && R() > 0.12) s.push(X, y); else { if (s.length > 5) S.push(s); s = []; } } if (s.length > 5) S.push(s); } Quill.lines(c, S, 0.8, rgbaOf(ink, 0.4), { wob: 0.6, seed: seed + 3 }); c.restore(); Quill.line(c, T.flat(), 1.1, ink, { a: 0.2, b: 0.2, wob: 0.5, seed });
  },
  // a table mountain of the dunes: a hard cap, banded cliffs, heaps of rubble at its foot
  mesa(c, x, base, w, hh, q, seed) {
    const R = Brush.rng(seed), n = Math.max(5, Math.round(w / 26)), T = [], ink = hexOf(Quill.inkOf(q.top, Quill.air)); for (let i = 0; i <= n; i++) { const u = i / n; T.push([x + (u - 0.5) * w * 0.72, base - hh + (i === 0 || i === n ? 9 : R(-3, 5)) + (u > 0.7 ? 8 : 0)]); }
    const cut = base - hh * 0.36, l = T[0], r = T[n], P = Quill.path(g => { g.moveTo(x - w * 0.62, base + 30); g.lineTo(x - w * 0.5, base); g.lineTo(l[0] - w * 0.03, cut); g.lineTo(l[0] - 2, l[1] + hh * 0.2); T.forEach(v => g.lineTo(v[0], v[1])); g.lineTo(r[0] + 3, r[1] + hh * 0.16); g.lineTo(r[0] + w * 0.02, cut); g.lineTo(x + w * 0.52, base); g.lineTo(x + w * 0.64, base + 30); g.closePath(); }); Quill.fill(c, P, q.top); c.save(); P.on(c); c.clip();
    // blocks of the cliff, each with a lit and a dark side
    const dk = hexOf(qMix(q.bot, '#1e1620', 0.4)), K = [], W2 = []; c.fillStyle = rgbaOf(dk, 0.28); c.beginPath(); c.moveTo(l[0] - 20, base - hh - 9); c.lineTo(x - w * 0.12, base - hh - 9); c.lineTo(x - w * 0.16, cut + 9); c.lineTo(l[0] - w * 0.12, cut + 9); c.fill();
    for (let X = l[0] - 8, k = 0; X < r[0] + 8; k++) { const b = R(14, 44) * w / 200, y0 = base - hh + R(-6, hh * 0.1), y1 = cut + R(-hh * 0.1, 12), u = (X - x) / w, s = b * R(0.3, 0.6); c.fillStyle = rgbaOf(q.lite, clamp(0.26 + u * 0.5, 0.04, 0.5)); c.beginPath(); c.moveTo(X + s, y0); c.lineTo(X + b, y0 + R(0, 9)); c.lineTo(X + b + R(-4, 2), y1); c.lineTo(X + s * 0.8 + R(-3, 3), y1 + 5); c.fill(); c.fillStyle = rgbaOf(dk, 0.42); c.beginPath(); c.moveTo(X, y0); c.lineTo(X + s * 0.55, y0 + 4); c.lineTo(X + s * R(0.3, 0.7), y1); c.lineTo(X - R(0, 3), y1 - 4); c.fill(); K.push([X, y0, X + R(-2, 2), (y0 + y1) / 2, X + R(-4, 3), y1]); X += b; }
    // a few beds of harder stone, broken off here and there
    for (const v of [0.17, 0.4, 0.46, 0.78]) { let s = []; const y = base - hh + (cut - base + hh) * v; for (let X = x - w * 0.42; X <= x + w * 0.42; X += 7) { if (R() < 0.1) { if (s.length > 5) W2.push(s); s = []; X += R(2, 16); } s.push(X, y + Math.sin(X * 0.03 + seed) * 2.4 + R(-0.8, 0.8)); } if (s.length > 5) W2.push(s); } Quill.lines(c, W2.map(s => s.map((v, i) => (i & 1 ? v + 2.4 : v))), 2.6, rgbaOf(dk, 0.3), { wob: 0.6, seed }); Quill.lines(c, W2, 1, rgbaOf(q.lite, 0.6), { wob: 0.5, seed }); Quill.lines(c, K, 1.2, rgbaOf(ink, 0.7), { a: 0.1, b: 0.4, wob: 0.8, seed });
    Quill.dabs(c, [x - w * 0.6, cut, w * 1.2, base + 20 - cut], [q.top, q.lite, hexOf(qMix(q.top, q.bot, 0.7))], Math.round(w / 5), { size: [16, 44], a: 0.42, ang: 0.6, turn: 0.7, seed }); const L = []; for (let i = 0; i < w / 5; i++) { const X = x + R(-0.37, 0.37) * w, y = base - hh + R(0, 0.5) * hh; L.push([X, y, X + R(-1.5, 1.5), y + R(8, hh * 0.3)]); } for (let i = 0; i < w / 4; i++) { const X = x + R(-0.5, 0.5) * w, s = Math.sign(X - x), y = cut + R(0, 0.7) * hh * 0.36, d = R(8, 22); L.push([X, y, X + s * d * 0.7, y + d]); } Quill.lines(c, L, 0.8, rgbaOf(ink, 0.55), { a: 0.1, b: 0.6, wob: 0.6, seed }); c.restore(); Quill.ink(c, P, 1.1, ink, { seed, wob: 0.5, over: 0 }); const E = T.slice(1).flat(); Quill.line(c, E.map((v, i) => (i & 1 ? v + 1.6 : v)), 1.8, rgbaOf(q.lite, 0.9), { a: 0.2, b: 0.2 });
  },
  // a column of wet cave rock, from y0 down to y1: wide at both ends where it grew, folds of flowstone down it. tip = 1: it hangs and ends in a point at y1; 2: it stands, its point at y0
  column(c, x, y0, y1, w, q, seed, tip = 0) {
    const R = Brush.rng(seed), H1 = y1 - y0, a = seed * 1.7, wd = (u, s) => { const e = tip === 1 ? Math.pow(1 - u, 0.8) : tip === 2 ? Math.pow(u, 0.8) : 0.42 + 0.58 * Math.pow(Math.abs(u * 2 - 1), 2.2); return w * 0.5 * Math.max(0.012, e) * (1 + 0.15 * Math.sin(u * H1 * 0.03 + a + s) + 0.07 * Math.sin(u * H1 * 0.09 + a * 2 + s * 2)); }, bend = u => Math.sin(u * 2.6 + a) * w * 0.12, L = [], Rr = [], n = Math.max(8, Math.round(H1 / 14)); for (let i = 0; i <= n; i++) { const u = i / n; L.push([x + bend(u) - wd(u, 0), y0 + H1 * u]); Rr.push([x + bend(u) + wd(u, 1.3), y0 + H1 * u]); }
    const P = Quill.path(g => { const e = Quill.curve(L.flat()), r = Quill.curve(Rr.slice().reverse().flat()); g.moveTo(e[0], e[1]); for (let i = 2; i < e.length; i += 2) g.lineTo(e[i], e[i + 1]); for (let i = 0; i < r.length; i += 2) g.lineTo(r[i], r[i + 1]); g.closePath(); }), ink = hexOf(Quill.inkOf(q.top, Quill.air)); const g = c.createLinearGradient(x - w * 0.5, 0, x + w * 0.5, 0); g.addColorStop(0, q.bot); g.addColorStop(0.5, q.top); g.addColorStop(0.85, hexOf(qMix(q.top, q.lite, 0.5))); g.addColorStop(1, hexOf(qMix(q.top, q.bot, 0.4))); Quill.fill(c, P, g); c.save(); P.on(c); c.clip();
    const F = [], F2 = []; for (let k = 0; k < w / 6; k++) { const v = (k + R(0.2, 0.8)) / (w / 6) * 2 - 1, u0 = R(0, 0.5), u1 = u0 + R(0.2, 0.6), s = []; for (let i = 0; i <= 8; i++) { const u = Math.min(1, u0 + (u1 - u0) * i / 8); s.push(x + bend(u) + v * wd(u, 0.6) * 0.95, y0 + H1 * u); } (v > 0.15 && k % 2 ? F2 : F).push(s); } Quill.dabs(c, [x - w * 0.6, y0, w * 1.2, H1], [q.top, hexOf(qMix(q.top, q.bot, 0.6)), hexOf(qMix(q.top, q.lite, 0.3))], Math.round(w * H1 / 1500), { size: [w * 0.12, w * 0.34], a: 0.32, ang: 1.57, turn: 0.2, seed });
    Quill.lines(c, F, clamp(w * 0.02, 1, 2.2), rgbaOf(ink, 0.55), { a: 0.3, b: 0.6, wob: 0.6, seed }); Quill.lines(c, F2, clamp(w * 0.022, 1.2, 2.6), rgbaOf(q.lite, 0.5), { a: 0.4, b: 0.6, wob: 0.6, seed: seed + 1 });
    // the skirts of the flowstone, one over the other
    const S = []; for (let y = y0 + R(20, 50); y < y1 - 10; y += R(26, 64)) { const u = (y - y0) / H1, s = [], W1 = wd(u, 0.5); for (let k = 0; k <= 10; k++) { const v = k / 5 - 1; s.push(x + bend(u) + v * W1 * 1.04, y + (1 - v * v) * W1 * 0.24 + Math.abs(Math.sin(k * 1.9 + y)) * 5); } S.push(s); } Quill.lines(c, S, clamp(w * 0.016, 0.9, 1.7), rgbaOf(ink, 0.6), { a: 0.3, b: 0.3, wob: 0.5, seed }); Quill.lines(c, S.map(s => s.slice(8, 20).map((v, i) => (i & 1 ? v - 2.6 : v))), clamp(w * 0.016, 0.9, 1.7), rgbaOf(q.lite, 0.55), { a: 0.4, b: 0.5 }); c.restore(); Quill.ink(c, P, clamp(w * 0.014, 1, 2), ink, { seed, wob: 0.4 });
  },
  // a bunch of crystals growing out of a hump of rock
  cluster(c, x, y, s, col, q, seed) {
    const R = Brush.rng(seed), g = c.createRadialGradient(x, y - s * 0.4, 0, x, y - s * 0.4, s * 1.2); g.addColorStop(0, rgbaOf(col, 0.26)); g.addColorStop(1, rgbaOf(col, 0)); c.fillStyle = g; c.fillRect(x - s * 1.3, y - s * 1.7, s * 2.6, s * 2.5); const L = []; for (let i = 0; i < 7; i++) { const u = i / 3 - 1; L.push([x + u * s * 0.36 + R(-4, 4), s * (1 - Math.abs(u) * 0.5) * R(0.75, 1.1), u * 0.5 + R(-0.1, 0.1), i]); } L.sort((a, b) => b[1] - a[1]); for (const [X, l, a, i] of L) SPACE.crystal(c, X, y + 8, l, s * 0.15, a - 1.571, hexOf(qMix(col, q.top, 0.16 + (i % 3) * 0.08)), seed + i);
    for (let i = 0; i < 5; i++) { c.save(); c.translate(x + (i / 2 - 1) * s * 0.5, y + 8 + R(0, 5)); SPACE.rock(c, s * R(0.13, 0.2), seed + i, { mid: q.top }); c.restore(); }
  },
  // the base from afar: s = its size, lit windows and all
  hut(c, x, y, r, col, seed) { c.save(); c.translate(x, y); c.scale(r / 100, r / 100); MBUGpen.dome(c, 100, seed); c.restore(); },
  shuttle(c, x, y, s) { // on its pad, held by a tower
    c.save(); c.translate(x, y); c.scale(s, s); const ink = this.ink, P = Quill.path(g => { g.moveTo(-26, 0); g.lineTo(-24, -120); g.quadraticCurveTo(-22, -176, 0, -196); g.quadraticCurveTo(22, -176, 24, -120); g.lineTo(26, 0); g.closePath(); }), W1 = Quill.path(g => { g.moveTo(22, -78); g.lineTo(74, -8); g.lineTo(74, 6); g.lineTo(22, 2); g.closePath(); }), W2 = Quill.path(g => { g.moveTo(-22, -78); g.lineTo(-74, -8); g.lineTo(-74, 6); g.lineTo(-22, 2); g.closePath(); }); SPACE.truss(c, -104, 12, -104, -214, 24, '#8f897d'); SPACE.tubes(c, [[-92, -150, -24, -150], [-92, -60, -30, -60]], 6, '#a39b8c', 4); for (const q of [W2, W1]) { Quill.form(c, q, '#b9b3a5', { seed: 3 }); Quill.ink(c, q, 1.8, ink, { seed: 2 }); } Quill.form(c, P, '#cfc9ba', { seed: 5 }); c.save(); P.on(c); c.clip(); c.fillStyle = '#a5532f'; c.fillRect(-30, -64, 60, 13); c.fillStyle = '#2c3a44'; c.fillRect(-12, -160, 24, 12); const L = []; for (let i = 0; i < 6; i++) L.push([-28, -20 - i * 24, 28, -20 - i * 24]); Quill.lines(c, L, 0.9, 'rgba(28,26,32,0.45)', { a: 0, b: 0 }); c.restore(); Quill.ink(c, P, 2, ink, { seed: 4 }); SPACE.tubes(c, [[-120, 13, 90, 13]], 12, '#8f897d', 5); c.restore();
  },
};

{
  const M = MOONsky, SUN = [0.62, -0.42, 0.62];
  Backdrop.scene('mooncamp', {
    sky(c, w, h, R) { SPACE.sky(c, w, h, R, { top: '#0b0f19', mid: '#17242f', bot: '#31474c', dust: 0, gas: ['#2c5450', '#46665a', '#6a6250', '#7a5a3c', '#2a4a58'] }); M.giant(c, 640, 176, 118, SUN); M.ball(c, 236, 92, 21, 'moon', 8, SUN); M.ball(c, 338, 196, 9, 'gas', 2, SUN, '#e8c8a8'); },
    liveSky(t) { M.twinkle(t, 26, 280); },
    layers: [
      { par: 0.04, w: 1.7, paint: DrawnKit.at(0.42, (c, w, h, R, p) => { const q = { top: '#8f9698', bot: '#5f6a70', lite: '#e2ded0' }; for (let i = 0; i < 6; i++) { const x = (i + R(0.1, 0.9)) / 6 * w, W1 = R(280, 480); p(x, W1 * 0.6, X => M.rim(c, X, 312, W1, R(60, 112), q, i + 1)); } M.ground(c, w, h, Brush.ridge(3, w, 306, 9, 3), { ...q, n: 22, r: [9, 22], stones: 20, seed: 3 }, p); }) },
      { par: 0.1, w: 1.9, paint: DrawnKit.at(0.26, (c, w, h, R, p) => {
        const q = { top: '#86878a', bot: '#4c505a', lite: '#ddd6c6' }, f = Brush.ridge(8, w, 300, 13, 3); for (let i = 0; i < 4; i++) { const x = (i + R(0.25, 0.75)) / 4 * w, W1 = R(230, 420); p(x, W1 * 0.6, X => M.rim(c, X, f(x) + 6, W1, R(40, 80), q, i + 20)); } M.ground(c, w, h, f, { ...q, n: 18, r: [14, 34], stones: 26, seed: 11 }, p);
        p(w * 0.14, 90, X => { c.save(); c.translate(X, f(w * 0.14) + 10); c.scale(0.46, 0.46); c.rotate(0.24); SPACE.hull(c, -100, -50, 200, 62, { win: 5, wr: 7, lit: false, seed: 3, col: '#b7b0a0', stripe: '#a5532f' }); for (let k = 0; k < 3; k++) SPACE.cell(c, -80 + k * 58, -128, 50, 76, k, false); c.restore(); });
        p(w * 0.47, 90, X => { c.save(); c.translate(X, f(w * 0.47) + 14); c.scale(0.5, 0.5); MBUGpen.dishOn(c, 150, 60, -0.8); c.restore(); }); p(w * 0.8, 120, X => { const y = f(w * 0.8) + 12; M.hut(c, X - 62, y, 26, 0, 3); M.hut(c, X + 56, y + 3, 30, 0, 5); M.hut(c, X, y + 8, 42, 0, 4); });
      }) },
      { par: 0.24, w: 2.1, paint: DrawnKit.at(0.12, (c, w, h, R, p) => { const q = { top: '#6f7076', bot: '#33353f', lite: '#cbc4b6' }, f = Brush.ridge(15, w, 196, 15, 3); for (let i = 0; i < 9; i++) { const x = R(0, w), r = R(20, 52); p(x, r * 1.4, X => { c.save(); c.translate(X, f(x) + 4); SPACE.rock(c, r, i, { mid: '#7d7c80' }); c.restore(); }); } M.ground(c, w, h, f, { ...q, n: 12, r: [24, 52], stones: 24, seed: 21 }, p); }) },
    ],
    live(t, k, at) { if (k !== 1) return; const q = at(1, 0.47 * 1824, 222); if (q.on && Math.sin(t * 3) > 0) { ctx.fillStyle = 'rgba(226,92,70,0.95)'; circle(q.x, q.y, 2.4); ctx.fill(); } },
  });

  const wall = (c, w, h, top, bot, R) => { c.fillStyle = top; c.fillRect(0, 0, w, h); Quill.dabs(c, [0, 0, w, h], [top, bot, hexOf(qMix(top, '#8fb4a4', 0.16))], 260, { size: [90, 300], a: 0.4, ang: 1.4, turn: 0.4, seed: 4 }); };
  Backdrop.scene('mooncave', {
    sky(c, w, h, R) {
      wall(c, w, h, '#22383c', '#152429', R); for (const [x, y, r, col] of [[330, 230, 330, '#6f9e8c'], [760, 170, 260, '#9a8a62'], [600, 440, 280, '#5f8c8a'], [90, 420, 240, '#8a6a5c']]) { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, rgbaOf(col, 0.5)); g.addColorStop(1, rgbaOf(col, 0)); c.fillStyle = g; c.fillRect(0, 0, w, h); }
      // the far wall: beds of rock that dip to the left, and seams of crystal in them
      const L = []; for (let i = 0; i < 90; i++) { const x = R(-60, w), y = R(-20, h + 60), l = R(60, 260), s = []; for (let k = 0; k <= 6; k++) s.push(x + l * k / 6, y - l * k / 6 * 0.16 + R(-3, 3)); L.push(s); } Quill.lines(c, L, 1.1, 'rgba(14,24,28,0.42)', { a: 0.3, b: 0.5, wob: 0.8, seed: 3 }); Quill.hatch(c, [0, 0, w, h], { ang: -0.95, gap: 6, len: 18, w: 0.8, col: '#0e181c', a: 0.34, dens: (X, Y) => clamp(0.6 - Math.exp(-Math.pow((X - 420) / 300, 2) - Math.pow((Y - 250) / 170, 2)), 0, 1), seed: 6 });
      for (let i = 0; i < 40; i++) { const x = R(0, w), y = R(0, h), l = R(8, 24); SPACE.crystal(c, x, y, l, l * 0.28, R(-2.2, -0.9), hexOf(qMix(R.pick(['#a9d8c4', '#e0b4a8', '#e6cc92']), '#3a5654', 0.5)), i); }
    },
    layers: [
      { par: 0.07, w: 1.8, tall: 140, paint: DrawnKit.at(0.44, (c, w, h, R, p) => {
        const q = { top: '#5f7c76', bot: '#38514f', lite: '#c4dcc8' }; for (let i = 0; i < 8; i++) { const x = (i + R(0.15, 0.85)) / 8 * w, W1 = R(70, 130); p(x, 130, X => { if (i % 3 === 1) { M.column(c, X, -150, R(60, 190), W1, q, i + 3, 1); M.column(c, X + 14, R(300, 380), h + 20, W1 * 1.2, q, i + 13, 2); } else M.column(c, X, -150, h + 20, W1, q, i + 3); }); } for (let i = 0; i < 14; i++) { const x = R(0, w); p(x, 40, X => M.column(c, X, -150, R(-60, 90), R(16, 36), q, i + 40, 1)); }
        M.ground(c, w, h, Brush.ridge(4, w, 420, 20, 3), { ...q, seed: 5, stones: 26 }, p); for (let i = 0; i < 5; i++) { const x = (i + R(0.2, 0.8)) / 5 * w; p(x, 120, X => M.cluster(c, X, 432, R(60, 110), ['#a9d8c4', '#e0a49a', '#e6cc92', '#b4c8d8'][i % 4], q, i + 7)); }
      }) },
      { par: 0.17, w: 2, tall: 270, paint: DrawnKit.at(0.24, (c, w, h, R, p) => {
        const q = { top: '#48635f', bot: '#22383a', lite: '#a9c8b4' }; for (let i = 0; i < 5; i++) { const x = (i + R(0.2, 0.8)) / 5 * w, W1 = R(110, 190); p(x, 200, X => (i % 2 ? (M.column(c, X, -280, R(-20, 60), W1, q, i + 60, 1), M.column(c, X - 20, R(260, 330), h + 20, W1 * 1.1, q, i + 70, 2)) : M.column(c, X, -280, h + 20, W1, q, i + 60))); } for (let i = 0; i < 12; i++) { const x = R(0, w); p(x, 40, X => M.column(c, X, -280, R(-190, -40), R(22, 50), q, i + 90, 1)); }
        M.ground(c, w, h, Brush.ridge(9, w, 366, 26, 3), { ...q, seed: 15, stones: 30 }, p); for (let i = 0; i < 5; i++) { const x = (i + R(0.1, 0.9)) / 5 * w; p(x, 170, X => M.cluster(c, X, 380, R(80, 140), ['#e0a49a', '#a9d8c4', '#e6cc92'][i % 3], q, i + 27)); }
      }) },
      { par: 0.38, w: 2.1, tall: 380, paint: DrawnKit.at(0.06, (c, w, h, R, p) => { const q = { top: '#2c4042', bot: '#131f24', lite: '#7fa294' }; for (let i = 0; i < 3; i++) { const x = (i + R(0.2, 0.8)) / 3 * w, W1 = R(150, 230); p(x, 220, X => M.column(c, X, -400, h + 20, W1, q, i + 120)); } for (let i = 0; i < 9; i++) { const x = R(0, w); p(x, 60, X => M.column(c, X, -400, R(-330, -180), R(30, 70), q, i + 130, 1)); } M.ground(c, w, h, Brush.ridge(14, w, 280, 26, 3), { ...q, seed: 25, stones: 22 }, p); }) },
    ],
    live(t, k) { if (k !== 1 || reduceMotion) return; for (let i = 0; i < 14; i++) { const a = t * 0.3 + i * 2.1, x = (i * 173 + Math.sin(a) * 50) % W, y = 80 + (i * 71) % 400 + Math.cos(a * 1.3) * 26, u = 0.5 + 0.5 * Math.sin(t * 2 + i * 1.7); ctx.fillStyle = `rgba(222,238,206,${0.7 * u})`; circle(x, y, 1.6); ctx.fill(); } },
  });

  Backdrop.scene('moondune', {
    sky(c, w, h, R) {
      SPACE.sky(c, w, h, R, { top: '#1c2434', mid: '#5c5058', bot: '#d08a5a', dust: 0, gas: ['#3a4a58', '#6a5a5a', '#8a6250', '#4a5a68'] }); const D = [0.8, 0.44, 0.1]; M.giant(c, 214, 150, 74, D, -0.3); M.ball(c, 420, 78, 15, 'moon', 8, D);
      const X = 700, Y = 312; let g = c.createLinearGradient(0, 120, 0, 420); g.addColorStop(0, 'rgba(224,146,96,0)'); g.addColorStop(0.7, 'rgba(236,174,112,0.72)'); g.addColorStop(1, 'rgba(246,208,146,0.92)'); c.fillStyle = g; c.fillRect(0, 120, w, h); QB.orb(c, X, Y, 54, '#f6cc84'); const B = Quill.brush(c); // bars of dust across the sun
      for (let i = 0; i < 46; i++) { const y = R(170, 400), k = R(); B.dab(R(-60, w + 60), y, R(-0.04, 0.03), R(140, 420), R(0.03, 0.07), hexOf(k < 0.5 ? '#f6dcaa' : k < 0.8 ? '#c98a66' : '#8a6262'), 1 + i % 4, R(0.2, 0.5)); } B.done();
    },
    liveSky(t) { M.twinkle(t, 14, 130); },
    layers: [
      { par: 0.04, w: 1.8, paint: DrawnKit.at(0.4, (c, w, h, R, p) => { const q = { top: '#b8816a', bot: '#8a5a56', lite: '#f2cf9c' }; for (let i = 0; i < 6; i++) { const x = (i + R(0.1, 0.9)) / 6 * w, W1 = R(120, 280); p(x, W1 * 0.7, X => M.mesa(c, X, 316, W1, R(56, 142), q, i + 3)); } M.ground(c, w, h, Brush.ridge(5, w, 312, 10, 3), { top: '#d09c72', bot: '#a06a56', lite: '#fae2b4', seed: 3, ripples: 1, stones: 10 }, p); }) },
      { par: 0.1, w: 1.9, paint: DrawnKit.at(0.24, (c, w, h, R, p) => {
        const f = Brush.ridge(9, w, 304, 20, 3); for (let i = 0; i < 2; i++) { const x = w * (0.2 + i * 0.48); p(x, 260, X => { for (let j = -3; j <= 3; j++) { c.save(); c.translate(X + j * 54, f(x) + 16); const s = (0.86 - Math.abs(j) * 0.13) * (i ? 0.8 : 1); c.scale(s, s); MBUGpen.rib(c, 150); c.restore(); } }); } for (let i = 0; i < 3; i++) { const x = w * (0.02 + i * 0.36), W1 = R(150, 230); p(x, W1, X => M.mesa(c, X, f(x) + 12, W1, R(70, 120), { top: '#a86e56', bot: '#744640', lite: '#ecc08a' }, i + 33)); }
        M.ground(c, w, h, f, { top: '#c48c60', bot: '#8a5646', lite: '#f6d8a4', seed: 8, ripples: 1, stones: 14 }, p);
      }) },
      { par: 0.24, w: 2.1, paint: DrawnKit.at(0.1, (c, w, h, R, p) => { const f = Brush.ridge(12, w, 196, 22, 3); for (let i = 0; i < 3; i++) { const x = (i + R(0.2, 0.8)) / 3 * w, W1 = R(190, 300); p(x, W1, X => M.mesa(c, X, f(x) + 14, W1, R(80, 130), { top: '#8a5646', bot: '#523036', lite: '#d8a274' }, i + 53)); } M.ground(c, w, h, f, { top: '#a66e4e', bot: '#5a3638', lite: '#eac08a', seed: 14, ripples: 1, stones: 20 }, p); }) },
    ],
    live(t, k, at) { if (k !== 1 || reduceMotion) return; for (let i = 0; i < 2; i++) { const x = ((t * (12 + i * 5) + i * 520) % 1200) - 120, y = 420 + i * 14, S = []; for (let j = 0; j < 12; j++) { const u = j / 12, a = t * 5 + j * 1.3 + i, r = 5 + j * 2.6; S.push([x + Math.sin(t * 2 + j * 0.5) * j - r, y - j * 11, x + Math.sin(t * 2 + j * 0.5) * j + Math.cos(a) * r, y - j * 11 + 3, x + Math.sin(t * 2 + j * 0.5) * j + r, y - j * 11 - 2]); } Quill.lines(Quill.raw(ctx), S, 2, 'rgba(250,226,180,0.34)', { smooth: true, a: 0.6, b: 0.6, wob: 0 }); } }, // dust devils
  });

  Backdrop.scene('moonport', {
    sky(c, w, h, R) { SPACE.sky(c, w, h, R, { top: '#0a0e17', mid: '#152430', bot: '#3a4a4c', dust: 0, gas: ['#2c5450', '#46665a', '#6a6250', '#7a5a3c', '#2a4a58'] }); M.giant(c, 300, 150, 100, SUN); M.ball(c, 760, 96, 26, 'moon', 8, SUN); },
    liveSky(t) { M.twinkle(t, 28, 280); },
    layers: [
      { par: 0.04, w: 1.7, paint: DrawnKit.at(0.42, (c, w, h, R, p) => { const q = { top: '#7f8890', bot: '#525c66', lite: '#d6d4c8' }; for (let i = 0; i < 6; i++) { const x = (i + R(0.1, 0.9)) / 6 * w, W1 = R(280, 460); p(x, W1 * 0.6, X => M.rim(c, X, 302, W1, R(50, 96), q, i + 41)); } M.ground(c, w, h, Brush.ridge(3, w, 298, 8, 3), { ...q, n: 16, r: [9, 20], stones: 14, seed: 33 }, p); }) },
      { par: 0.1, w: 1.9, paint: DrawnKit.at(0.26, (c, w, h, R, p) => {
        const q = { top: '#767a80', bot: '#40444e', lite: '#cfcabc' }, f = Brush.ridge(8, w, 282, 9, 3), at = (u, half, fn, s, d = 8) => p(w * u, half, X => { c.save(); c.translate(X, f(w * u) + d); c.scale(s, s); fn(); c.restore(); });
        at(0.1, 130, () => M.shuttle(c, 0, 0, 1), 0.62); at(0.27, 120, () => MBUGpen.hangar(c, 'BAY 1'), 0.42); at(0.4, 60, () => MBUGpen.radar(c), 0.42); at(0.55, 130, () => { M.hut(c, -130, 0, 60, 0, 3); M.hut(c, 120, 0, 76, 0, 5); M.hut(c, 0, 8, 104, 0, 4); }, 0.44); at(0.72, 60, () => MBUGpen.tank(c), 0.46); at(0.77, 60, () => MBUGpen.tank(c), 0.4); at(0.9, 130, () => M.shuttle(c, 0, 0, 1), 0.5);
        M.ground(c, w, h, x => f(x) + 6, { ...q, n: 12, r: [14, 30], stones: 18, seed: 35 }, p); const L = []; for (let i = 0; i < 26; i++) { const x = w * i / 26, y = f(x) + 18; L.push([x, y, x, y - 10]); } Quill.lines(c, L, 1.6, '#1c1a20', { a: 0, b: 0 }); for (const l of L) { c.fillStyle = 'rgba(255,214,140,0.3)'; c.beginPath(); c.arc(l[2], l[3], 6, 0, 6.3); c.fill(); c.fillStyle = '#ffe2a4'; c.beginPath(); c.arc(l[2], l[3], 1.9, 0, 6.3); c.fill(); }
      }) },
      { par: 0.24, w: 2.1, paint: DrawnKit.at(0.12, (c, w, h, R, p) => { const q = { top: '#5f6168', bot: '#2a2c36', lite: '#bcb6a8' }, f = Brush.ridge(15, w, 168, 12, 3); for (let i = 0; i < 8; i++) { const x = R(0, w), r = R(18, 44); p(x, r * 1.4, X => { c.save(); c.translate(X, f(x) + 4); SPACE.rock(c, r, i, { mid: '#6d6d72' }); c.restore(); }); } M.ground(c, w, h, f, { ...q, n: 10, r: [24, 46], stones: 18, seed: 41 }, p); }) },
    ],
    live(t, k, at) { if (k !== 1) return; for (const [u, y] of [[0.4, 178], [0.1, 146]]) { const q = at(1, u * 1824, y); if (q.on && Math.sin(t * 3 + u * 9) > 0) { ctx.fillStyle = 'rgba(226,92,70,0.95)'; circle(q.x, q.y, 2.4); ctx.fill(); } } },
  });

  // the way home: the moon curves away below, home shines ahead
  Backdrop.scene('moonhome', {
    sky(c, w, h, R) { SPACE.sky(c, w, h, R, { top: '#0a0e17', mid: '#13212e', bot: '#26443f', gas: ['#2c5450', '#46665a', '#6a6250', '#7a5a3c', '#2a4a58'] }); M.giant(c, 150, 250, 104, SUN); const g = c.createRadialGradient(760, 146, 60, 760, 146, 220); g.addColorStop(0, 'rgba(150,204,216,0.34)'); g.addColorStop(1, 'rgba(150,204,216,0)'); c.fillStyle = g; c.fillRect(540, 0, 420, 370); c.drawImage(SPACE.globe({ w: 200, h: 200, cx: 100, cy: 100, r: 78, kind: 'earth', seed: 5, sun: SUN, res: 2.4 }), 660, 46, 200, 200); },
    liveSky(t) { M.twinkle(t, 34, 380); },
    layers: [{ par: 0, w: 1, paint: DrawnKit.at(0.1, (c, w, h) => c.drawImage(SPACE.globe({ w: 960, h: 190, cx: 480, cy: 1010, r: 960, kind: 'moon', seed: 8, zoom: 3.2, sun: [0.55, -0.62, 0.5], res: 1.6, air: '#c4c8c0', airR: 0.008, pit: 60 }), 0, 350, 960, 190)) }],
  });
}

/* ---------- the music: a loping low-gravity shuffle, something bigger for the worm ---------- */
{
  const d1 = { k: 'x..x....x.x.....', s: '....x.......x...', h: 'x.xxx.xxx.xxx.xx', c: '..........x.....' }, d2 = { k: 'x...x...x...x...', s: '....x.......x.x.', h: 'xxxxxxxxxxxxxxxx', t: 'x..x..x.....xx..' };
  SONGS.moonbuggy = { bpm: 116, vol: 0.22, root: 55, scale: 'mixo', form: ['A', 'B', 'A', 'C'], inst: { lead: 'whistle', bass: 'bass', arp: 'pluck', comp: 'vibes', pad: 'softpad' }, oct: { arp: 1 }, bass: '0 . 0 . 4 . 6 .', arp: '0 . 2 3 . 2 1 .', comp: '. . x . . x . .', drums: d1,
    sec: { A: { ch: [0, 6, 3, 0], lead: ['4 - . 7 - 4 2 .', '3 - . 6 - 8 6 .', '7 - 5 3 - 5 7 .', '4 - - 2 0 - . .'] }, B: { ch: [3, 0, 4, 6], lead: ['7 . 9 10 - 9 7 -', '4 . 7 9 - 7 4 -', '8 . 6 4 - 6 8 11', '10 - 8 6 - - . .'] }, C: { ch: [5, 3, 0, 4], lead: ['9 - 11 - 12 11 9 -', '10 - 7 - 5 7 10 -', '11 - 9 7 4 - 7 -', '8 - - 6 - 4 . .'] } } };
  SONGS.moonworm = { bpm: 152, vol: 0.28, root: 50, scale: 'minor', form: ['A', 'A2', 'B', 'A'], inst: { lead: 'brass', bass: 'sawbass', arp: 'strings', comp: 'marimba', pad: 'softpad' }, oct: { arp: 0 }, bass: '0 0 . 0 . 0 4 6', arp: '0 2 4 2 0 2 4 7', comp: 'x . x . . x . x', drums: d2,
    sec: { A: { ch: [0, 0, 5, 6], lead: ['0 - 4 - 7 - 4 2', '0 - 4 - 9 - 7 4', '5 - 9 7 5 - 4 2', '6 - 8 - 6 4 2 .'] }, A2: { ch: [0, 3, 5, 4], lead: ['7 - 4 7 11 - 9 7', '10 - 7 - 5 3 5 7', '9 - 12 - 9 7 5 -', '8 - 11 - - . . .'] }, B: { ch: [3, 6, 0, 5], lead: ['10 12 10 7 - 5 7 -', '8 10 8 6 - 4 6 -', '7 9 11 9 7 4 2 0', '9 - 7 - 5 - . .'] } } };
  MUSIC_BY_LEVEL['Moon Buggy Crew'] = 'moonbuggy';
  MODES.buggy.music = () => { const w = G.mst && G.mst.worm && G.mst.worm.m; return { song: w && ['rise', 'chase', 'chew', 'pier', 'play', 'dock'].includes(w) && !(G.mst.ride && G.mst.ride.end) && G.mst.b.x < G.mst.C.sea.x1 ? 'moonworm' : 'moonbuggy' }; };
}
