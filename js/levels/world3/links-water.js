/* Pip & Bo - World 3 Fairway Fun: the sea and the lakes round the golf courses, drawn by hand (Dec 2026).

     LKW.sea(K, key, hy, seaY, cam, t, sun, things)   open water from its horizon hy to the shore line seaY on the screen: a brushed
                                              sheet, and on it rows of waves that get bigger as they come nearer. sun: [x, how strong].
                                              things: [[p, () => ...], ...] what stands in it at depth p, drawn between the rows
     LKW.near(K, key, line, y, t, v)          the water in front of what stands in it, from line(x, t) down, in course px; v = the view
     LKW.shore(K, x, y, s, t)                 where it washes against something (s: which way it runs off)
   K, the colours: { far, mid, near, deep, lite, foam, line }; key names them in the picture store, so one key = one set.
   All of it is painted once and slid along; only the line of the surface itself is drawn anew each frame. */
'use strict';

const LKW = {
  DEPTH: [0.035, 0.07, 0.115, 0.17, 0.24, 0.33, 0.44, 0.58, 0.76, 0.96],
  // While the next weather's water is still being painted, the water that was there stays: OLD holds the last one shown.
  OLD: wipeable({}),
  pic(key, w, h, ox, oy, fn, k) { const sp = artSprite('lkw' + key, w, h, ox, oy, c => LKW_PENS[fn[0]](c, ...fn.slice(1)), k), o = key.replace(/\d+$/, ''); if (sp !== Quill.none) return this.OLD[o] = sp; const old = this.OLD[o]; return old && old.width ? old : sp; },
  sea(K, key, hy, seaY, cam, t, sun, things = []) {
    const bot = Math.max(H, 0) + 2, z0 = Cam.z, hh = Math.max(120, Math.min(seaY, bot + 260) - hy); if (hy > H) return; ctx.drawImage(this.pic('sheet' + key, 480, 270, 0, 0, ['sheet', K, 480, 270], 2), 0, hy, W, Math.max(bot - hy, hh)); let n = 0; const upto = p => { while (n < things.length && things[n][0] <= p) things[n++][1](); };
    this.DEPTH.forEach((p, i) => { upto(p); const s = (1 + (z0 - 1) * p) * (0.5 + 0.5 * p), w = 760, y = hy + (seaY - hy) * p + Math.sin(t * (1.3 - p * 0.4) + i * 1.9) * 2.6 * p, up = 6 + 12 * p, h = 44 + 150 * p; if (y - up * s > H || y + h * s < 0) return; const sp = this.pic('row' + i + key, w, h + up, 0, up, ['row', K, p, w, h, i], 1.6), W1 = w * s; let x = -((((cam * p * (1 + (z0 - 1) * p) - t * (3 + 13 * p) * (i & 1 ? 1 : 0.6) + i * 211) % W1) + W1) % W1); ctx.imageSmoothingEnabled = true; for (; x < W; x += W1) ctx.drawImage(sp, x, y - up * s, W1 + 0.5, (h + up) * s); }); upto(9);
    if (sun && sun[1] > 0.02) { const L = [[], []]; for (let i = 0; i < 64; i++) { const u = i / 64, y = hy + 3 + (Math.min(H, seaY) - hy) * u * u, w = (9 + 74 * u) * (0.4 + 0.6 * lkHash(i, 2)), x = sun[0] + (lkHash(i, 7) - 0.5) * (26 + 210 * u) + Math.sin(t * 1.4 + i) * 4, q = Math.sin(t * (1.6 + lkHash(i, 3) * 2.4) + i * 2.1); if (q > -0.1) L[q > 0.5 ? 1 : 0].push([x, y, w * (0.5 + 0.5 * q) * 0.5, 0.7 + 1.9 * u]); }
      L.forEach((A, k) => { ctx.fillStyle = rgbaOf(hexOf(K.glint || '#fff3cf'), (k ? 0.85 : 0.5) * sun[1]); ctx.beginPath(); for (const [x, y, w, h] of A) { ctx.moveTo(x - w, y); ctx.quadraticCurveTo(x, y - h, x + w, y); ctx.quadraticCurveTo(x, y + h, x - w, y); } ctx.fill(); }); }
  },
  // x moved onto the nearest edge between two of the screen's own pixels: see-through pieces that meet there show no line
  snap(x) { const m = ctx.getTransform(); return m.a ? (Math.round(x * m.a + m.e) - m.e) / m.a : x; },
  near(K, key, line, y, t, v, o = {}) {
    if (v.y + v.h < y - 30) return; const a = v.x - 20, b = v.x + v.w + 20, w = 720, h = o.h || 300, sp = this.pic('near' + key, w, h, 0, 0, ['near', K, w, h], 1.7), gl = this.pic('nearl' + key, w, 150, 0, 0, ['light', K, w, 150], 1.7), bot = v.y + v.h, off = o.run || 7; ctx.imageSmoothingEnabled = true;
    const lay = (pic, y0, hh, run) => { for (let x = Math.floor((a - run) / w) * w + run; x < b; x += w) { const l = this.snap(x); ctx.drawImage(pic, l, y0, this.snap(x + w) - l, hh); } }; lay(sp, y + 1, h, t * off); if (bot > y + h) { ctx.fillStyle = hexOf(K.deep); ctx.fillRect(a, y + h, b - a, bot - y - h + 4); } lay(gl, y + 3 + Math.sin(t * 1.1) * 1.5, 150, t * off * 2.6);
    // the surface: a torn white edge, a pen line that comes and goes
    const n = Quill.n1, P = [], x0 = Math.floor(a / 9) * 9, th = x => 1 + 3.4 * Math.max(0, 0.4 + n(15, (x - t * off * 3) * 0.028)) + 1.1 * n(25, (x - t * off * 3) * 0.11); for (let x = x0; x <= b + 9; x += 9) P.push(x); ctx.fillStyle = hexOf(K.foam); ctx.beginPath(); for (const x of P) ctx.lineTo(x, line(x, t) - 1); for (let i = P.length - 1; i >= 0; i--) ctx.lineTo(P[i], line(P[i], t) + Math.max(0.6, th(P[i]))); ctx.closePath(); ctx.fill();
    const E = [], F = []; let L = [], M = []; for (const x of P) { const k = Math.floor((x - t * off * 3) / 63); if (hash(k + 9000, 7) % 6) L.push(x, line(x, t) - 1.5); else { if (L.length > 3) E.push(L); L = []; } if (hash(k + 9000, 17) % 3 === 0) M.push(x, line(x, t) + th(x) + 4); else { if (M.length > 3) F.push(M); M = []; } } if (L.length > 3) E.push(L); if (M.length > 3) F.push(M); Quill.lines(ctx, F, 1.5, rgbaOf(hexOf(K.foam), 0.8), { smooth: true, wob: 0, seed: 5 }); Quill.lines(ctx, E, 1.5, rgbaOf(hexOf(K.line), 0.85), { smooth: true, wob: 0, seed: 3 });
  },
  shore(K, x, y, s, t) {
    if (!Cam.see(x, y, 80)) return; const L = []; for (let i = 0; i < 3; i++) { const u = (t * 0.32 + i / 3) % 1, P = [], r = 16 + u * 44; for (let j = 0; j <= 7; j++) { const a = -0.25 + j / 7 * 1.75; P.push(x + s * (Math.cos(a) * r), y + 2 + Math.sin(a) * (3 + u * 7)); } L.push(P); } Quill.lines(ctx, L, 1.4, rgbaOf(hexOf(K.foam), 0.75), { smooth: true, wob: 0, seed: 1, a: 0.4, b: 0.5 }); const F = { deep: hexOf(K.near), mid: hexOf(K.mid), lite: hexOf(K.lite), foam: hexOf(K.foam), line: hexOf(K.line) };
    for (let i = 0; i < 5; i++) { const q = lkHash(i, 91 + Math.round(x) % 50), b = Math.sin(t * (1.5 + q) + i * 2); QWater.foam(x + s * (i * 7.5 - 6 + b * 2), y + 2 - Math.max(0, b) * 2.4 * (1 - i / 6), (9.5 - i * 1.15) * (0.85 + 0.3 * q), i, F, 0.95, Math.sin(i + t * 0.6) * 0.2); }
  },
};
const LKW_PENS = Quill.pens({
  // the far sheet: pale at the horizon, darker as it comes; every stroke lies flat
  sheet(c, K, w, h) {
    const R = Brush.rng(5), at = y => { const u = clamp(y / h, 0, 1); return hexOf(u < 0.3 ? qMix(K.far, K.mid, u / 0.3) : qMix(K.mid, K.near, (u - 0.3) / 0.7)); }, g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, hexOf(K.far)); g.addColorStop(0.3, hexOf(K.mid)); g.addColorStop(1, hexOf(K.near)); c.fillStyle = g; c.fillRect(0, 0, w, h);
    const B = Quill.brush(c); for (let i = 0; i < 620; i++) { const v = Math.pow(R(), 1.7), y = v * h, l = 14 + R(0.3, 1) * 150 * (0.12 + v), k = R(), col = k < 0.45 ? at(y + R(-40, 40)) : k < 0.75 ? hexOf(qMix(at(y), K.lite, 0.4)) : hexOf(qMix(at(y), K.deep, 0.3)); B.dab(R(-20, w + 20), y, R(-0.015, 0.015), l, 0.08 + 0.05 * (1 - v), col, R.int(1, 4), R(0.25, 0.6)); } B.done();
    const L = []; for (let i = 0; i < 90; i++) { const v = Math.pow(R(), 2.2) * 0.5, y = 1 + v * h, l = 5 + v * 70, x = R(0, w); L.push([x, y, x + l * 0.5, y - v * 3, x + l, y]); } Quill.lines(c, L, 0.6, rgbaOf(hexOf(K.line), 0.22), { smooth: true, seed: 3 }); c.fillStyle = rgbaOf(hexOf(K.lite), 0.8); c.fillRect(0, 0, w, 0.8);
  },
  // one row of waves, p = how near (0..1): they lie over the row behind and fade out below
  row(c, K, p, w, h, i) {
    const R = Brush.rng(41 + i * 7), T2 = 6.283 / w, A = 2.2 + 8 * p, f = x => Math.sin(x * T2 * 5 + i) * A * 0.4 + Math.sin(x * T2 * 11 + i * 3) * A * 0.3 + Math.sin(x * T2 * 23 + i * 5) * A * 0.18, base = hexOf(p < 0.3 ? qMix(K.far, K.mid, p / 0.3) : qMix(K.mid, K.near, (p - 0.3) / 0.7)), dark = hexOf(qMix(base, K.deep, 0.42)), lite = hexOf(qMix(base, K.lite, 0.55)), line = hexOf(qMix(K.line, base, 0.45 * (1 - p)));
    c.fillStyle = base; c.beginPath(); for (let x = -4; x <= w + 4; x += 6) c.lineTo(x, f(x)); c.lineTo(w + 4, h); c.lineTo(-4, h); c.fill(); c.save(); c.globalCompositeOperation = 'source-atop';
    const B = Quill.brush(c), n = Math.round(90 + 170 * p); for (let k = 0; k < n; k++) { const x = R(0, w), d = Math.pow(R(), 1.3) * h * 0.8, l = R(24, 70) + 120 * p * R(), col = R.pick([lite, dark, base, lite]), v = R.int(1, 4), al = R(0.25, 0.6), tn = R(-0.03, 0.03); Brush.wrap(w, x, l / 2, X => B.dab(X, f(x) + d, tn, l, 0.13, col, v, al)); } B.done();
    // light in the back of each crest, shade in the trough below
    c.fillStyle = rgbaOf(lite, 0.55); c.beginPath(); for (let x = 0; x <= w; x += 6) c.lineTo(x, f(x)); for (let x = w; x >= 0; x -= 6) c.lineTo(x, f(x) + (2.5 + 9 * p) * (0.7 + 0.5 * Math.sin(x * T2 * 17 + i * 2))); c.fill(); c.restore();
    const wav = [], dk = [], fo = []; for (let k = 0; k < 20 + 26 * p; k++) { const x = R(0, w), d = (0.06 + Math.pow(R(), 1.2) * 0.6) * h, l = (6 + 34 * p) * R(0.6, 1.5), u = (1.2 + 4.5 * p) * R(0.6, 1.2), y = f(x) + d; Brush.wrap(w, x, l * 1.2, X => { wav.push([X - l, y + u * 0.6, X - l * 0.45, y - u * 0.5, X, y - u * 0.7, X + l * 0.5, y - u * 0.4, X + l, y + u * 0.7]); if (k % 2) dk.push([X - l * 0.8, y + u * 1.5, X, y + u * 0.5, X + l * 0.85, y + u * 1.6]); if (k % 3 === 0) fo.push([X - l * 0.7, y - u * 0.4, X, y - u * 1.1, X + l * 0.6, y - u * 0.4]); }); }
    Quill.lines(c, dk, 0.8 + 1.4 * p, rgbaOf(hexOf(K.deep), 0.4 + 0.15 * p), { smooth: true, wob: 0.2, seed: 4, a: 0.4, b: 0.5 }); Quill.lines(c, wav, 0.6 + 0.7 * p, rgbaOf(line, 0.3 + 0.4 * p), { smooth: true, wob: 0.2, seed: 2, a: 0.4, b: 0.5 }); Quill.lines(c, fo, 0.8 + 1.7 * p, rgbaOf(hexOf(K.foam), 0.45 + 0.35 * p), { smooth: true, wob: 0.3, seed: 6, a: 0.4, b: 0.6 });
    // foam on some crests, the pen along the others
    const C1 = [], C2 = []; let q = [], o = []; for (let x = 0; x <= w; x += 6) { const s = Math.sin(x * T2 * 7 + i * 2.3) + 0.6 * Math.sin(x * T2 * 19 + i); if (s > 0.55) q.push(x, f(x) - 0.3); else { if (q.length > 5) C1.push(q); q = []; } if (s < 0.75 && Math.floor(x / 42) % 4) o.push(x, f(x)); else { if (o.length > 5) C2.push(o); o = []; } } if (q.length > 5) C1.push(q); if (o.length > 5) C2.push(o); Quill.lines(c, C2, 0.7 + 0.7 * p, rgbaOf(line, 0.35 + 0.4 * p), { wob: 0.2, seed: 9 }); Quill.lines(c, C1, 1 + 2.6 * p, rgbaOf(hexOf(K.foam), 0.6 + 0.35 * p), { wob: 0.4, seed: 8, a: 0.3, b: 0.3 });
    c.fillStyle = rgbaOf(hexOf(K.foam), 0.8); c.beginPath(); for (const L of C1) for (let k = 0; k < L.length / 3; k++) { const j = R.int(0, L.length / 2 - 1) * 2, r = (0.4 + 1.1 * p) * R(0.5, 1.2), X = L[j] + R(-5, 5), Y = L[j + 1] + R(-1, 4) * (0.4 + p); c.moveTo(X + r, Y); c.arc(X, Y, r, 0, 6.3); } c.fill();
    c.globalCompositeOperation = 'destination-out'; const g = c.createLinearGradient(0, h * 0.35, 0, h - 1); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,1)'); c.fillStyle = g; c.fillRect(-4, h * 0.35, w + 8, h); c.globalCompositeOperation = 'source-over';
  },
  // water one looks into from the side: what stands in it shows through near the top
  near(c, K, w, h) {
    const R = Brush.rng(23), T2 = 6.283 / w, g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, hexOf(K.mid)); g.addColorStop(0.22, hexOf(K.near)); g.addColorStop(1, hexOf(K.deep)); c.fillStyle = g; c.fillRect(0, 0, w, h); const B = Quill.brush(c); for (let i = 0; i < 460; i++) { const v = Math.pow(R(), 1.25), y = v * h, x = R(0, w), l = R(50, 190), k = R(), at = hexOf(v < 0.22 ? qMix(K.mid, K.near, v / 0.22) : qMix(K.near, K.deep, (v - 0.22) / 0.78)), col = k < 0.4 ? hexOf(qMix(at, K.lite, 0.28 * (1 - v))) : k < 0.75 ? hexOf(qMix(at, K.deep, 0.4)) : at, m = R.int(1, 4), al = R(0.2, 0.5), tn = Math.cos(x * T2 * 3 + y * 0.03) * 0.05; Brush.wrap(w, x, l / 2, X => B.dab(X, y, tn, l, 0.14, col, m, al)); } B.done();
    // the pen: long loose strokes that follow the swell, closer together in the deep
    const D = [], L = []; for (let i = 0; i < 150; i++) { const v = R(0.05, 1), y = v * h, x = R(0, w), l = R(16, 60), y2 = X => y + Math.sin(X * T2 * 3 + v * 5) * 5 + Math.sin(X * T2 * 8 + v * 9) * 1.6; Brush.wrap(w, x, l, X => { const q = []; for (let k = 0; k <= 5; k++) q.push(X + l * (k / 5 - 0.5) * 1.6, y2(x + l * (k / 5 - 0.5) * 1.6)); (i % 5 < 2 && v < 0.6 ? L : D).push(q); }); } Quill.lines(c, D, 1, rgbaOf(hexOf(K.line), 0.3), { wob: 0.2, seed: 3, a: 0.4, b: 0.5 }); Quill.lines(c, L, 1.3, rgbaOf(hexOf(K.lite), 0.4), { wob: 0.2, seed: 4, a: 0.4, b: 0.5 });
    c.globalCompositeOperation = 'destination-in'; const m = c.createLinearGradient(0, 0, 0, h); m.addColorStop(0, 'rgba(0,0,0,0.6)'); m.addColorStop(0.18, 'rgba(0,0,0,0.76)'); m.addColorStop(0.75, 'rgba(0,0,0,0.97)'); m.addColorStop(1, 'rgba(0,0,0,1)'); c.fillStyle = m; c.fillRect(-2, 0, w + 4, h); c.globalCompositeOperation = 'source-over';
  },
  // the light on it, which moves faster
  light(c, K, w, h) {
    const R = Brush.rng(31), L = [], D = []; for (let i = 0; i < 34; i++) { const v = Math.pow(R(), 1.6), y = 8 + v * (h - 22), x = R(0, w), l = R(12, 34) * (0.8 + v * 0.6), u = R(2.4, 5); Brush.wrap(w, x, l * 1.2, X => { L.push([X - l, y + u * 0.5, X - l * 0.4, y - u * 0.6, X + l * 0.2, y - u * 0.7, X + l, y + u * 0.6]); if (i % 2) D.push([X - l * 0.8, y + u * 1.4, X, y + u * 0.3, X + l * 0.9, y + u * 1.5]); }); } Quill.lines(c, D, 1.1, rgbaOf(hexOf(K.line), 0.4), { smooth: true, wob: 0.2, seed: 3, a: 0.4, b: 0.5 }); Quill.lines(c, L, i => 1.3 + (i * 7 % 5) * 0.35, rgbaOf(hexOf(K.foam), 0.6), { smooth: true, wob: 0.2, seed: 5, a: 0.35, b: 0.6 });
  },
}, ['sheet', 'row', 'near', 'light']);
