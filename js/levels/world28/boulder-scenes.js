/* Pip & Bo - World 28 Pyramid Sands: the places of 28-1 Rolling Boulder Run (Dec 2026).
   Backdrops: brhall (the painted hall, braziers and shafts of light), brstair (a stairwell of giants in the moonlight),
   brtombs (green catacombs: coffins in the walls that peep), brscales (a round temple of teal and gold, a hundred stone
   cats), brcaves (caves of crystal with the bones of something huge), brsunset (the river valley at dusk).
   P28 gets more painters here: arch, niche (a painted coffin standing in the wall), stonecat, crystal, shaft, ribs, felucca. */
'use strict';

Object.assign(P28, {
  // a round-headed doorway cut in the wall, foot at (x, y); fill = the light behind it
  arch(c, x, y, w, h, fill, col = '#8a5638', keys = 7) {
    const B = Brush, r = w / 2; c.fillStyle = B.dark(col, 0.35); c.beginPath(); c.moveTo(x - r - 11, y); c.lineTo(x - r - 11, y - h + r); c.arc(x, y - h + r, r + 11, Math.PI, 0); c.lineTo(x + r + 11, y); c.closePath(); c.fill();
    for (let i = 0; i < keys; i++) { const a = Math.PI + (i + 0.5) / keys * Math.PI, X = x + Math.cos(a) * (r + 5), Y = y - h + r + Math.sin(a) * (r + 5); c.save(); c.translate(X, Y); c.rotate(a + 1.571); c.fillStyle = i === (keys - 1) / 2 ? '#e0a840' : B.mix(col, i & 1 ? '#f0cc94' : '#c4905c', 0.4); rrOn(c, -r * 1.35 / keys, -6, r * 2.7 / keys, 12, 2); c.fill(); c.restore(); }
    for (let yy = y - 9; yy > y - h + r; yy -= 18) for (const s of [-1, 1]) { c.fillStyle = B.mix(col, '#e8c088', (yy / 18 | 0) % 2 ? 0.34 : 0.2); c.fillRect(x + s * (r + 5) - 6, yy - 8, 12, 16); }
    c.fillStyle = fill; c.beginPath(); c.moveTo(x - r, y); c.lineTo(x - r, y - h + r); c.arc(x, y - h + r, r, Math.PI, 0); c.lineTo(x + r, y); c.closePath(); c.fill();
  },
  // a painted coffin with a calm face, standing, foot at (x, y), s high
  niche(c, x, y, s, seed = 1, pal = {}) {
    const B = Brush, go = pal.gold || '#d8a23a', bl = pal.blue || '#2f7a80', E = B.dark(go, 0.62), a = [bl, '#b5503a', '#3f6fa0', '#6d8a3a'][seed % 4]; c.save(); c.translate(x, y); c.scale(s, s); c.lineJoin = 'round';
    const body = k => { c.beginPath(); c.moveTo(-0.13 * k, 0); c.lineTo(-0.2 * k, -0.62); c.quadraticCurveTo(-0.2 * k, -0.74, -0.12 * k, -0.76); c.quadraticCurveTo(-0.13 * k, -1, 0, -1); c.quadraticCurveTo(0.13 * k, -1, 0.12 * k, -0.76); c.quadraticCurveTo(0.2 * k, -0.74, 0.2 * k, -0.62); c.lineTo(0.13 * k, 0); c.closePath(); };
    c.fillStyle = E; body(1.13); c.fill(); const g = c.createLinearGradient(-0.2, 0, 0.2, 0); g.addColorStop(0, B.dark(go, 0.42)); g.addColorStop(0.62, go); g.addColorStop(1, B.lite(go, 0.4)); c.fillStyle = g; body(1); c.fill(); c.save(); body(1); c.clip();
    for (let i = 0; i < 6; i++) { c.fillStyle = i % 2 ? a : B.mix(go, '#fff0c0', 0.4); c.fillRect(-0.3, -0.5 + i * 0.085, 0.6, 0.038); } c.fillStyle = a; c.beginPath(); c.moveTo(-0.13, -0.6); c.lineTo(-0.15, -0.88); c.quadraticCurveTo(0, -1.08, 0.15, -0.88); c.lineTo(0.13, -0.6); c.lineTo(0.07, -0.6); c.lineTo(0.075, -0.8); c.lineTo(-0.075, -0.8); c.lineTo(-0.07, -0.6); c.fill(); for (let i = 0; i < 4; i++) { c.fillStyle = go; c.fillRect(-0.16, -0.66 - i * 0.06, 0.32 * (i < 2 ? 1 : 1), 0.012); }
    c.fillStyle = B.lite(go, 0.24); c.beginPath(); c.ellipse(0, -0.8, 0.072, 0.09, 0, 0, 6.3); c.fill(); c.restore(); c.strokeStyle = '#3a2016'; c.lineWidth = 0.014; for (const d of [-1, 1]) { c.beginPath(); c.moveTo(d * 0.05, -0.81); c.quadraticCurveTo(d * 0.03, -0.795, d * 0.012, -0.81); c.stroke(); } c.beginPath(); c.moveTo(-0.02, -0.752); c.quadraticCurveTo(0, -0.742, 0.02, -0.752); c.stroke();
    c.strokeStyle = E; c.lineWidth = 0.03; c.beginPath(); c.moveTo(-0.12, -0.53); c.lineTo(0.08, -0.6); c.moveTo(0.12, -0.53); c.lineTo(-0.08, -0.6); c.stroke(); c.restore();
  },
  // a sitting stone cat, seen from the front, s high
  stonecat(c, x, y, s, col = '#8a7a5a', o = {}) {
    const B = Brush, g = c.createLinearGradient(-0.3, 0, 0.3, 0), E = B.dark(col, 0.6); g.addColorStop(0, B.dark(col, 0.48)); g.addColorStop(0.6, col); g.addColorStop(1, B.lite(col, 0.26)); c.save(); c.translate(x, y); c.scale(s, s); c.fillStyle = g; c.strokeStyle = E; c.lineWidth = 0.012; c.lineJoin = 'round';
    c.beginPath(); c.moveTo(-0.24, 0); c.bezierCurveTo(-0.34, -0.28, -0.2, -0.5, -0.12, -0.62); c.lineTo(0.12, -0.62); c.bezierCurveTo(0.2, -0.5, 0.34, -0.28, 0.24, 0); c.closePath(); c.fill(); c.stroke(); c.beginPath(); c.moveTo(-0.17, -0.7); c.lineTo(-0.17, -1); c.lineTo(-0.05, -0.87); c.lineTo(0.05, -0.87); c.lineTo(0.17, -1); c.lineTo(0.17, -0.7); c.quadraticCurveTo(0.14, -0.57, 0, -0.56); c.quadraticCurveTo(-0.14, -0.57, -0.17, -0.7); c.closePath(); c.fill(); c.stroke();
    for (const d of [-1, 1]) { c.fillStyle = B.lite(col, 0.1); c.beginPath(); c.ellipse(d * 0.09, -0.02, 0.075, 0.04, 0, 0, 6.3); c.fill(); c.stroke(); c.beginPath(); c.moveTo(d * 0.03, -0.05); c.lineTo(d * 0.05, -0.4); c.stroke(); c.fillStyle = o.eye || E; c.beginPath(); c.ellipse(d * 0.075, -0.74, 0.034, 0.02, d * 0.2, 0, 6.3); c.fill(); }
    c.fillStyle = o.gold || '#e0a840'; c.fillRect(-0.15, -0.6, 0.3, 0.035); c.beginPath(); c.arc(0, -0.53, 0.04, 0, 6.3); c.fill(); c.fillStyle = E; c.beginPath(); c.moveTo(-0.022, -0.69); c.lineTo(0.022, -0.69); c.lineTo(0, -0.665); c.fill(); c.restore();
  },
  // a cluster of crystals, foot at (x, y), s high
  crystal(c, x, y, s, col, seed = 1, n = 6) {
    const R = Brush.rng(seed + 40), B = Brush; for (const [i, k] of [...Array(n)].map((q, i) => [i, 1 - Math.abs(i - (n - 1) / 2) / n * 1.5]).sort((a, b) => a[1] - b[1])) { const a = (i - (n - 1) / 2) * 0.24 + R(-0.08, 0.08), l = s * k * R(0.75, 1.05), w = s * R(0.09, 0.15) * (0.6 + k * 0.6); c.save(); c.translate(x + (i - (n - 1) / 2) * s * 0.08, y); c.rotate(a);
      const P = (f, ...q) => { c.fillStyle = f; c.beginPath(); for (let j = 0; j < q.length; j += 2) c.lineTo(q[j], q[j + 1]); c.closePath(); c.fill(); }; P(B.dark(col, 0.45), -w, 4, -w, -l * 0.78, 0, -l, 0, 4); P(B.mix(col, '#ffffff', 0.12), 0, 4, 0, -l, w * 0.35, -l * 0.8, w * 0.35, 4); P(B.dark(col, 0.18), w * 0.35, 4, w * 0.35, -l * 0.8, 0, -l, w, -l * 0.74, w, 4); P(B.lite(col, 0.55), -w * 0.06, 0, -w * 0.06, -l * 0.92, w * 0.1, -l * 0.9, w * 0.1, 0); c.restore(); }
  },
  // a slanting shaft of light, top at (x, y)
  shaft(c, x, y, w0, w1, h, dx, col, a) { const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, Brush.a(col, a)); g.addColorStop(1, Brush.a(col, 0)); c.fillStyle = g; c.beginPath(); c.moveTo(x - w0 / 2, y); c.lineTo(x + w0 / 2, y); c.lineTo(x + dx + w1 / 2, y + h); c.lineTo(x + dx - w1 / 2, y + h); c.closePath(); c.fill(); },
  // the ribs and backbone of something that lived here long ago: head right
  ribs(c, x, y, s, col = '#e0c8a8') {
    const B = Brush, D = B.dark(col, 0.42); c.save(); c.translate(x, y); c.scale(s, s); c.lineCap = 'round'; const spine = u => [-0.9 + u * 1.5, -0.62 - Math.sin(u * 3.14) * 0.16]; for (const [w, k] of [[0.05, D], [0.03, col]]) { c.strokeStyle = k; c.lineWidth = w; for (let i = 0; i < 11; i++) { const u = 0.2 + i * 0.07, [a, b] = spine(u), l = 0.52 * Math.sin((i + 1.4) / 12.6 * 3.14) + 0.1; c.beginPath(); c.moveTo(a, b); c.bezierCurveTo(a + 0.1, b + l * 0.3, a + 0.08, b + l * 0.8, a - 0.06, b + l); c.stroke(); } }
    for (let i = 0; i <= 26; i++) { const [a, b] = spine(i / 26), r = 0.022 + 0.022 * Math.sin(i / 26 * 3.14); c.fillStyle = D; c.beginPath(); c.arc(a, b, r + 0.01, 0, 6.3); c.fill(); c.fillStyle = col; c.beginPath(); c.arc(a, b - 0.004, r, 0, 6.3); c.fill(); }
    c.fillStyle = D; c.beginPath(); c.moveTo(0.56, -0.68); c.bezierCurveTo(0.66, -0.94, 0.96, -0.86, 1.22, -0.5); c.lineTo(1.12, -0.42); c.lineTo(0.72, -0.44); c.closePath(); c.fill(); c.fillStyle = col; c.beginPath(); c.moveTo(0.58, -0.67); c.bezierCurveTo(0.68, -0.91, 0.94, -0.83, 1.19, -0.5); c.lineTo(1.1, -0.45); c.lineTo(0.73, -0.47); c.closePath(); c.fill(); c.fillStyle = B.dark(col, 0.7); c.beginPath(); c.ellipse(0.8, -0.67, 0.07, 0.055, 0.4, 0, 6.3); c.fill(); c.fillStyle = D; c.beginPath(); c.moveTo(0.7, -0.4); c.quadraticCurveTo(0.9, -0.26, 1.14, -0.36); c.lineTo(1.1, -0.4); c.lineTo(0.74, -0.44); c.closePath(); c.fill(); for (let i = 0; i < 7; i++) { c.fillStyle = '#fff4dc'; c.beginPath(); c.moveTo(0.78 + i * 0.05, -0.45); c.lineTo(0.8 + i * 0.05, -0.39); c.lineTo(0.82 + i * 0.05, -0.45); c.fill(); }
    c.restore();
  },
  // a golden crown with stones, foot at (x, y)
  crown(c, x, y, s) { c.save(); c.translate(x, y); c.scale(s, s); c.fillStyle = '#8a5a14'; c.beginPath(); c.moveTo(-23, 1); c.lineTo(-28, -28); c.lineTo(-14, -14); c.lineTo(0, -36); c.lineTo(14, -14); c.lineTo(28, -28); c.lineTo(23, 1); c.closePath(); c.fill(); c.fillStyle = '#ffc93d'; c.beginPath(); c.moveTo(-20, -1.6); c.lineTo(-24, -22); c.lineTo(-13, -10); c.lineTo(0, -30); c.lineTo(13, -10); c.lineTo(24, -22); c.lineTo(20, -1.6); c.closePath(); c.fill(); c.fillStyle = '#fff0a8'; c.fillRect(-19, -8, 38, 2); for (const [a, b, q] of [[-11, -4.6, '#e8483a'], [0, -4.6, '#3fc4d0'], [11, -4.6, '#e8483a'], [0, -30, '#ff9a4a'], [-24, -22, '#3fc4d0'], [24, -22, '#3fc4d0']]) { c.fillStyle = '#7a3a14'; circleOn(c, a, b, 3.6); c.fill(); c.fillStyle = q; circleOn(c, a, b, 2.7); c.fill(); } c.restore(); },
  // a river boat with one slanting sail
  felucca(c, x, y, s, sail = '#fff0d0', hull = '#6a3a3a') { c.fillStyle = hull; c.beginPath(); c.moveTo(x - s * 0.5, y - s * 0.12); c.quadraticCurveTo(x, y + s * 0.12, x + s * 0.5, y - s * 0.16); c.lineTo(x + s * 0.4, y + s * 0.02); c.quadraticCurveTo(x, y + s * 0.14, x - s * 0.38, y + s * 0.02); c.closePath(); c.fill(); c.strokeStyle = hull; c.lineWidth = Math.max(0.8, s * 0.03); c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - s * 0.6); c.moveTo(x - s * 0.36, y - s * 0.2); c.lineTo(x + s * 0.3, y - s * 1.12); c.stroke(); c.fillStyle = sail; c.beginPath(); c.moveTo(x - s * 0.34, y - s * 0.2); c.quadraticCurveTo(x + s * 0.2, y - s * 0.46, x + s * 0.3, y - s * 1.1); c.closePath(); c.fill(); },
});

{
  const B = Brush, grad = (c, y0, y1, st) => { const g = c.createLinearGradient(0, y0, 0, y1); for (const [k, q] of st) g.addColorStop(k, q); return g; };
  // paint fn on its own sheet, light its edges from the upper right, then lay it down
  const lit = (c, w, h, col, k, fn, top = 0) => { const T = c.getTransform(), cv = document.createElement('canvas'); cv.width = Math.ceil(w * T.a); cv.height = Math.ceil((h + top) * T.d); const q = cv.getContext('2d'); q.setTransform(T.a, 0, 0, T.d, 0, top * T.d); fn(q); const e = document.createElement('canvas'); e.width = cv.width; e.height = cv.height; const z = e.getContext('2d'); z.drawImage(cv, 0, 0); z.globalCompositeOperation = 'source-in'; z.fillStyle = col; z.fillRect(0, 0, e.width, e.height); z.globalCompositeOperation = 'destination-out'; z.drawImage(cv, -k * T.a, k * T.d); c.drawImage(cv, 0, -top, w, h + top); c.globalAlpha = 0.6; c.drawImage(e, 0, -top, w, h + top); c.globalAlpha = 1; };
  // courses of old stone over the whole strip
  const blocks = (c, w, y0, y1, col, seed, bh = 34, a = 0.5) => { const R = B.rng(seed); for (let j = 0, y = y0; y < y1; y += bh, j++) { let x = -(j % 2) * 40; while (x < w) { const bw = Math.min(R(54, 104), w - x < 150 ? w - x : 999); c.fillStyle = B.a(B.mix(col, R() < 0.5 ? '#000000' : '#ffe0b0', R(0, 0.18)), a); c.fillRect(x + 1, y + 1, bw - 2, bh - 2); c.fillStyle = 'rgba(255,236,200,0.09)'; c.fillRect(x + 1, y + 1, bw - 2, 2); c.fillStyle = 'rgba(0,0,0,0.16)'; c.fillRect(x + 1, y + bh - 4, bw - 2, 3); if (R() < 0.16) { c.strokeStyle = 'rgba(0,0,0,0.24)'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(x + bw * 0.3, y); c.lineTo(x + bw * 0.42, y + bh * 0.5); c.lineTo(x + bw * 0.36, y + bh); c.stroke(); } x += bw; } } };
  // light that falls through the air of a room: drawn live, so it breathes
  const beam = (x, y, w0, w1, h, dx, col, a) => { const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, `rgba(${col},${a})`); g.addColorStop(1, `rgba(${col},0)`); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x - w0 / 2, y); ctx.lineTo(x + w0 / 2, y); ctx.lineTo(x + dx + w1 / 2, y + h); ctx.lineTo(x + dx - w1 / 2, y + h); ctx.closePath(); ctx.fill(); };
  const motes = (t, n, col, sp, seed) => { ctx.fillStyle = col; for (let i = 0; i < n; i++) { const h = hash(i, seed), x = ((h % 997) / 997 * (W + 80) + t * sp * (0.4 + h % 5 * 0.2) - G.camX * 0.24) % (W + 80), y = ((h >> 8) % 541 + Math.sin(t * 0.5 + i) * 18 + t * 5) % 560; ctx.globalAlpha = 0.25 + 0.5 * Math.abs(Math.sin(t * 0.9 + i * 2.1)); ctx.fillRect(x < -40 ? x + W + 80 : x, y, 2.2, 2.2); } ctx.globalAlpha = 1; };
  const sandfall = (q, w, h, t, a, b) => { const g = ctx.createLinearGradient(q.x - w / 2, 0, q.x + w / 2, 0); g.addColorStop(0, B.a(a, 0)); g.addColorStop(0.3, B.a(a, 0.85)); g.addColorStop(0.6, B.a(b, 0.95)); g.addColorStop(1, B.a(a, 0)); ctx.fillStyle = g; ctx.fillRect(q.x - w / 2, q.y, w, h); ctx.fillStyle = B.a(b, 0.7); for (let i = 0; i < 9; i++) { const u = (t * (0.6 + (i % 4) * 0.14) + i * 0.37) % 1; ctx.fillRect(q.x + (h01(i, 6) - 0.5) * w * 0.8, q.y + u * h, 1.8, 18); } for (let i = 0; i < 4; i++) { const u = (t * 0.5 + i / 4) % 1; ctx.fillStyle = B.a(b, 0.28 * (1 - u)); circle(q.x + (i - 1.5) * 16 * u * 2, q.y + h - u * 16, 8 + u * 18); ctx.fill(); } };
  const h01 = (a, b) => (hash(a, b) % 1000) / 1000;
  const bats = (t, n, y0, col, seed) => { ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.beginPath(); for (let i = 0; i < n; i++) { const x = ((t * (46 + i * 5) + i * 211 + seed * 90) % (W + 200)) - 100, y = y0 + Math.sin(t * 2.1 + i * 1.7) * 26 + i * 15, f = Math.sin(t * 17 + i * 2) * 6; ctx.moveTo(x - 11, y - f); ctx.quadraticCurveTo(x - 5, y - 4, x, y + 1); ctx.quadraticCurveTo(x + 5, y - 4, x + 11, y - f); } ctx.stroke(); };

  /* ---------- 1 the painted hall ---------- */
  Backdrop.scene('brhall', {
    sky(c, w, h) { c.fillStyle = grad(c, 0, h, [[0, '#10222e'], [0.45, '#27424a'], [0.72, '#8a5a3a'], [1, '#e0944a']]); c.fillRect(0, 0, w, h); },
    layers: [
      { par: 0.06, w: 1.7, blur: 0.9, tall: 160, below: 320, paint(c, w, h, R, p) {
        c.fillStyle = grad(c, -160, 700, [[0, '#142a38'], [0.36, '#2f4f56'], [0.62, '#a06a44'], [0.8, '#d8924e'], [1, '#6a3626']]); c.fillRect(0, -160, w, 860); blocks(c, w, 0, 470, '#a8714a', 11, 36, 0.34);
        c.fillStyle = '#123a52'; c.fillRect(0, -160, w, 170); for (let i = 0; i < 150; i++) { const x = R(0, w), y = R(-150, 2); c.fillStyle = B.a('#ffd98a', R(0.5, 1)); c.beginPath(); for (let k = 0; k < 10; k++) { const a = k * 0.628, r = k & 1 ? 1.4 : 3.6; c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } c.fill(); }
        c.fillStyle = '#c4873c'; c.fillRect(0, 8, w, 8); c.fillStyle = '#7a3a2a'; c.fillRect(0, 16, w, 5);
        // a sun with wings, and a procession under it
        for (const u of [0.25, 0.75]) p(u * w, 330, X => { for (const d of [-1, 1]) for (let k = 0; k < 3; k++) for (let i = 0; i < 13; i++) { c.fillStyle = ['#2f8f96', '#d9593c', '#e9b949'][k]; c.save(); c.translate(X + d * (34 + i * 13 - k * 5), 92 + k * 15); c.rotate(-d * 0.1); rrOn(c, -4.8, 0, 9.6, 30 - i * 1.1 - k * 3, 4); c.fill(); c.restore(); } c.fillStyle = '#7a2f1e'; circleOn(c, X, 102, 31); c.fill(); c.fillStyle = '#e8743a'; circleOn(c, X, 102, 27); c.fill(); c.fillStyle = '#ffd070'; circleOn(c, X + 5, 96, 15); c.fill(); });
        P28.frieze(c, 0, 172, w, 78, 21, { bg: '#d8a468', a: '#1f6a72', b: '#b8452f' });
        for (let i = 0; i < 6; i++) p((i + 0.5) / 6 * w, 80, X => P28.arch(c, X, 472, 82, 176, grad(c, 300, 472, [[0, '#ffe2a0'], [0.6, '#ffb45a'], [1, '#e07a34']]), '#8a5236')); for (let i = 0; i < 6; i++) p((i + 0.5) / 6 * w, 60, X => { c.fillStyle = 'rgba(122,54,30,0.8)'; if (i % 2) P28.stonecat(c, X, 472, 92, '#8a4a2c'); else { P28.jar(c, X - 14, 472, 58, i); P28.jar(c, X + 18, 472, 40, i + 7); } });
        c.fillStyle = grad(c, 468, 700, [[0, '#d89452'], [0.2, '#8a4a30'], [1, '#3a1c1a']]); c.fillRect(0, 468, w, 240); c.fillStyle = 'rgba(255,226,160,0.5)'; c.fillRect(0, 468, w, 2.4);
      } },
      { par: 0.15, w: 1.8, blur: 0.3, tall: 160, below: 320, paint(c, w, h, R, p) {
        lit(c, w, h + 160, '#ffd08a', 1.8, q => { const pp = (x, half, fn) => B.wrap(w, x, half, fn, R); q.fillStyle = '#5a3a34'; q.fillRect(0, -160, w, 150); P28.frieze(q, 0, -62, w, 54, 8, { bg: '#a87648', a: '#1f5a62', b: '#a8402c' });
          for (let i = 0; i < 6; i++) pp((i + 0.5) / 6 * w, 110, X => P28.column(q, X, 506, 580, 74, i + 40, { col: '#c4854e', bands: ['#1f7f88', '#cf4f34', '#e8b040'] })); for (let i = 0; i < 6; i++) pp((i + 1) / 6 * w, 130, X => { if (i % 3 === 0) P28.guardian(q, X, 508, 268, { col: '#b0784a', gold: '#e8b040', blue: '#1f7f88' }, i); else if (i % 3 === 1) { P28.treasure(q, X, 508, 190, i + 3); P28.jar(q, X - 74, 508, 66, i); P28.jar(q, X + 72, 508, 52, i + 2); P28.crown(q, X, 446, 1); } else { P28.obelisk(q, X - 34, 508, 236, i, { col: '#a86a40' }); P28.rubble(q, X + 44, 508, 110, i, '#b07c50'); } });
          q.fillStyle = grad(q, 502, 700, [[0, '#a8683c'], [0.12, '#6a382a'], [1, '#2a1416']]); q.fillRect(0, 502, w, 240); q.fillStyle = 'rgba(255,224,160,0.55)'; q.fillRect(0, 502, w, 2.6); }, 160);
      } },
    ],
    live(t, k, at) {
      if (k === 0) for (let i = 0; i < 6; i++) { const q = at((i + 0.5) / 6 * W * 1.7, 300); if (q.on) { beam(q.x, q.y + 170 * q.s, 78 * q.s, 190 * q.s, 90, 30, '255,206,130', 0.2 + 0.04 * Math.sin(t * 2 + i)); } }
      if (k === 1) { for (const [u, dx] of [[0.2, 190], [0.56, 210], [0.88, 170]]) { const q = at(u * W * 1.8, -40); if (q.on) beam(q.x - 60, q.y, 40, 170, 560, dx, '255,226,160', 0.15 + 0.03 * Math.sin(t * 0.7 + u * 9)); }
        for (let i = 0; i < 6; i++) { const q = at((i + 0.5) / 6 * W * 1.8 + 52, 250); if (!q.on) continue; ctx.save(); ctx.translate(q.x, q.y); ctx.scale(q.s, q.s); P28.bracket(ctx); ctx.restore(); P28.flame(q.x, q.y - 4 * q.s, 1.25 * q.s, i + 2, 190, 0.7); } motes(t, 34, '#ffe6b0', 9, 3); }
    },
  });

  /* ---------- 2 the stairwell, by moonlight ---------- */
  Backdrop.scene('brstair', {
    sky(c, w, h, R) { c.fillStyle = grad(c, 0, h, [[0, '#0c1638'], [0.4, '#23407e'], [0.75, '#5a7cb8'], [1, '#a8b8d8']]); c.fillRect(0, 0, w, h); for (let i = 0; i < 220; i++) { c.fillStyle = B.a('#ffffff', R(0.3, 1)); circleOn(c, R(0, w), R(0, 300), R(0.5, 1.6)); c.fill(); } const g = c.createRadialGradient(676, 118, 30, 676, 118, 210); g.addColorStop(0, 'rgba(226,236,255,0.55)'); g.addColorStop(1, 'rgba(160,190,255,0)'); c.fillStyle = g; c.fillRect(0, 0, w, h); c.fillStyle = '#fbf6e2'; circleOn(c, 676, 118, 47); c.fill(); c.fillStyle = 'rgba(190,196,210,0.6)'; for (const [x, y, r] of [[660, 108, 9], [690, 130, 12], [682, 96, 6], [656, 134, 6], [704, 108, 5]]) { circleOn(c, x, y, r); c.fill(); } },
    layers: [
      { par: 0.07, w: 1.6, blur: 0.8, tall: 260, below: 320, paint(c, w, h, R, p) {
        lit(c, w, h + 200, '#cfe0ff', 2, q => { const pp = (x, half, fn) => B.wrap(w, x, half, fn, R);
          for (let i = 0; i < 4; i++) pp((i + 0.5) / 4 * w, 200, X => { for (let j = 0; j < 9; j++) { const hh = 700 - j * 66, ww = 330 - j * 30; q.fillStyle = B.mix('#1c3060', '#4f6aa4', j / 11); q.fillRect(X - ww / 2, 640 - hh, ww, 70); q.fillStyle = 'rgba(206,224,255,0.3)'; q.fillRect(X - ww / 2, 640 - hh, ww, 2.4); for (let m = 0, n = Math.max(1, Math.round(ww / 62)); m < n; m++) P28.glyph(q, P28.G[(m * 2 + j + i) % 9], X - ww / 2 + (m + 0.5) * ww / n, 640 - hh + 37, 1.25, 'rgba(160,188,240,0.42)', 2.4); } });
          for (const [u, d] of [[0.02, 1], [0.27, -1], [0.52, 1], [0.77, -1]]) pp(u * w, 220, X => { q.save(); q.translate(X, 560); q.scale(d, 1); P28.guardian(q, 0, 0, 470, { col: '#5a78b0', gold: '#c4d4f4', blue: '#2c4a86', eye: '#bfe6ff' }, u * 30); q.restore(); }); }, 260);
        c.fillStyle = grad(c, 300, 700, [[0, 'rgba(120,150,210,0)'], [1, 'rgba(120,150,210,0.5)']]); c.fillRect(0, 300, w, 400);
      } },
      { par: 0.17, w: 1.8, blur: 0.2, tall: 320, below: 320, paint(c, w, h, R, p) {
        lit(c, w, h + 200, '#dce8ff', 2, q => { const pp = (x, half, fn) => B.wrap(w, x, half, fn, R); for (let i = 0; i < 5; i++) pp((i + 0.5) / 5 * w, 130, X => P28.column(q, X, 640, i % 2 ? 900 : 620 - (i % 3) * 90, 92, i + 60, { col: '#4c68a4', bands: ['#8fb4e8', '#b0607a', '#d8c48a'] })); for (let i = 0; i < 5; i += 2) pp((i + 1) / 5 * w, 160, X => { const y = 430; q.fillStyle = '#2a4076'; q.fillRect(X - 120, y, 240, 22); q.fillStyle = 'rgba(214,228,255,0.6)'; q.fillRect(X - 120, y, 240, 2.4); q.fillStyle = '#223464'; for (const d of [-1, 1]) { q.beginPath(); q.moveTo(X + d * 100, y + 22); q.lineTo(X + d * 120, y + 22); q.lineTo(X + d * 120, y + 90); q.closePath(); q.fill(); } P28.stonecat(q, X - 52, y, 96, '#6a86bc', { gold: '#e0d0a0', eye: '#c8f0ff' }); P28.jar(q, X + 34, y, 56, i); P28.jar(q, X + 76, y, 40, i + 4); }); }, 320);
      } },
    ],
    live(t, k, at) {
      if (k === 0) { for (const [u, w] of [[0.145, 30], [0.4, 22], [0.645, 34], [0.9, 22]]) { const q = at(u * W * 1.6, -60); if (q.on) sandfall(q, w, 640, t, '#a8b8dc', '#eef2ff'); } bats(t, 6, 130, 'rgba(10,18,48,0.75)', 1); }
      if (k === 1) { beam(660, -20, 90, 330, 620, -330, '206,224,255', 0.2 + 0.03 * Math.sin(t * 0.6)); beam(790, -20, 50, 200, 620, -330, '206,224,255', 0.14); motes(t, 40, '#e6eeff', -6, 9); }
    },
  });

  /* ---------- 3 the old tombs ---------- */
  Backdrop.scene('brtombs', {
    sky(c, w, h) { c.fillStyle = grad(c, 0, h, [[0, '#071a18'], [0.5, '#12453c'], [0.8, '#2f7a5a'], [1, '#8ab868']]); c.fillRect(0, 0, w, h); },
    layers: [
      { par: 0.07, w: 1.6, blur: 0.8, tall: 160, below: 320, paint(c, w, h, R, p) {
        c.fillStyle = grad(c, -160, 660, [[0, '#0a2220'], [0.5, '#1c5448'], [0.85, '#4a8a62'], [1, '#1a3a30']]); c.fillRect(0, -160, w, 860); blocks(c, w, -160, 500, '#3f7a62', 31, 38, 0.36);
        for (let row = 0; row < 2; row++) for (let i = 0; i < 12; i++) p((i + 0.5 + row * 0.5) / 12 * w, 60, X => { const y = 236 + row * 222, hh = 156; c.fillStyle = '#0c2a26'; c.beginPath(); c.moveTo(X - 38, y); c.lineTo(X - 38, y - hh + 34); c.quadraticCurveTo(X, y - hh - 24, X + 38, y - hh + 34); c.lineTo(X + 38, y); c.fill(); c.strokeStyle = '#6fae80'; c.lineWidth = 3; c.stroke(); c.fillStyle = '#5a9a74'; c.fillRect(X - 46, y, 92, 9); if ((i * 5 + row * 3) % 7 !== 2) P28.niche(c, X, y, 142, i * 3 + row, { gold: '#a8a04a', blue: '#1f6a68' }); else { P28.jar(c, X - 12, y, 46, i); P28.jar(c, X + 16, y, 34, i + 3); } });
        c.fillStyle = grad(c, 456, 700, [[0, '#4a8a5e'], [0.2, '#23503e'], [1, '#0c201c']]); c.fillRect(0, 470, w, 240);
      } },
      { par: 0.16, w: 1.8, blur: 0.2, tall: 160, below: 320, paint(c, w, h, R, p) {
        lit(c, w, h + 160, '#c8f0a0', 1.8, q => { const pp = (x, half, fn) => B.wrap(w, x, half, fn, R); q.fillStyle = '#133a34'; q.fillRect(0, -160, w, 190); for (let i = 0; i < 5; i++) pp((i + 0.5) / 5 * w, 170, X => { q.fillStyle = '#1c4c42'; q.fillRect(X - 40, -10, 80, 540); for (let y = 20, j = 0; y < 520; y += 30, j++) for (const [a, b] of j & 1 ? [[0, 46], [46, 34]] : [[0, 30], [30, 50]]) { q.fillStyle = B.mix('#3a7a62', '#0c2a26', R(0.1, 0.5)); q.fillRect(X - 39 + a, y + 1, b - 2, 28); } q.fillStyle = '#133a34'; for (const d of [-1, 1]) { q.beginPath(); q.moveTo(X + d * 40, 30); q.lineTo(X + d * 170, 30); q.quadraticCurveTo(X + d * 60, 40, X + d * 40, 170); q.closePath(); q.fill(); } P28.glyph(q, P28.G[i % 9], X, 200, 1.5, 'rgba(200,232,150,0.6)', 2.4); P28.glyph(q, P28.G[(i + 4) % 9], X, 266, 1.5, 'rgba(200,232,150,0.6)', 2.4); q.fillStyle = '#3f7a5c'; q.fillRect(X - 48, 334, 96, 10); });
          // roots that came down through the roof
          q.lineCap = 'round'; for (let i = 0; i < 26; i++) pp(R(0, w), 80, X => { let x = X, y = 20; const l = R(60, 260); q.strokeStyle = '#4a6a3a'; for (let k = 0; k < 8; k++) { q.lineWidth = 7 - k * 0.8; q.beginPath(); q.moveTo(x, y); x += R(-16, 16); y += l / 8; q.lineTo(x, y); q.stroke(); } });
          for (let i = 0; i < 5; i++) pp((i + 1) / 5 * w, 110, X => { q.fillStyle = '#28584a'; rrOn(q, X - 74, 456, 148, 56, 5); q.fill(); q.fillStyle = '#4a8a6a'; rrOn(q, X - 82, 446, 164, 14, 4); q.fill(); for (let k = 0; k < 3; k++) P28.glyph(q, P28.G[(i * 2 + k) % 9], X - 44 + k * 44, 485, 0.9, '#a8d08a', 2.2); if (i % 2) P28.stonecat(q, X + 6, 446, 70, '#5a9a74', { gold: '#c8c860' }); });
          q.fillStyle = grad(q, 506, 700, [[0, '#3f7a56'], [0.14, '#1c443a'], [1, '#081a18']]); q.fillRect(0, 508, w, 240); }, 160);
      } },
    ],
    live(t, k, at) {
      if (k === 0) for (let row = 0; row < 2; row++) for (let i = 0; i < 12; i++) { if ((i * 5 + row * 3) % 7 === 2) continue; const q = at((i + 0.5 + row * 0.5) / 12 * W * 1.6, 236 + row * 222 - 115); if (!q.on) continue; const u = (t * 0.14 + h01(i, row + 5)) % 1; if (u < 0.3) { const o = Math.min(1, u * 20, (0.3 - u) * 20); ctx.fillStyle = '#e8ffb0'; for (const d of [-1, 1]) { ctx.beginPath(); ctx.ellipse(q.x + d * 4.6 * q.s, q.y, 3 * q.s, 3.2 * q.s * o * (Math.sin(t * 2 + i) > 0.97 ? 0.1 : 1), 0, 0, 6.3); ctx.fill(); } ctx.fillStyle = '#123'; for (const d of [-1, 1]) { circle(q.x + (d * 4.6 + Math.sin(t + i) * 1.4) * q.s, q.y, 1.4 * q.s * o); ctx.fill(); } } }
      if (k === 1) { for (let i = 0; i < 5; i++) for (const [dx, y, s] of [[-52, 446, 0.62], [-36, 446, 0.44], [58, 446, 0.56]]) { const q = at((i + 1) / 5 * W * 1.8 + dx, y); if (!q.on) continue; ctx.fillStyle = '#efe6c0'; ctx.fillRect(q.x - 4 * q.s, q.y - 24 * s * q.s, 8 * q.s, 24 * s * q.s); P28.flame(q.x, q.y - 24 * s * q.s, 0.6 * q.s, i + dx, dx === -52 ? 170 : 0, 0.7); }
        for (let i = 0; i < 4; i++) { const q = at((0.13 + i * 0.25) * W * 1.8, 30); if (!q.on) continue; const l = 110 + 80 * Math.sin(t * 0.5 + i * 2); ctx.strokeStyle = 'rgba(220,240,210,0.5)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(q.x, q.y); ctx.lineTo(q.x, q.y + l); ctx.stroke(); ctx.fillStyle = '#0c1f1c'; circle(q.x, q.y + l, 7); ctx.fill(); ctx.strokeStyle = '#0c1f1c'; ctx.lineWidth = 1.6; ctx.beginPath(); for (let j = 0; j < 8; j++) { const d = j < 4 ? -1 : 1, a = (j % 4) * 5 - 8, w = Math.sin(t * 5 + j) * 1.5; ctx.moveTo(q.x, q.y + l); ctx.quadraticCurveTo(q.x + d * 10, q.y + l + a - 5, q.x + d * 14, q.y + l + a + 5 + w); } ctx.stroke(); ctx.fillStyle = '#ffe27a'; circle(q.x - 2.4, q.y + l + 2, 1.5); ctx.fill(); circle(q.x + 2.4, q.y + l + 2, 1.5); ctx.fill(); }
        for (let i = 0; i < 7; i++) { const x = ((i * 190 + t * (10 + i) - G.camX * 0.2) % (W + 400) + W + 400) % (W + 400) - 200; ctx.fillStyle = 'rgba(178,226,160,0.10)'; ctx.beginPath(); ctx.ellipse(x, 500 - (i % 3) * 16, 170, 26, 0, 0, 6.3); ctx.fill(); } motes(t, 30, '#d8ff9a', 5, 21); }
    },
  });

  /* ---------- 4 the round temple of the scales ---------- */
  Backdrop.scene('brscales', {
    sky(c, w, h) { c.fillStyle = grad(c, 0, h, [[0, '#0b2c3c'], [0.5, '#14606a'], [1, '#e8b860']]); c.fillRect(0, 0, w, h); },
    layers: [
      { par: 0.06, w: 1.4, blur: 0.8, tall: 160, below: 320, paint(c, w, h, R, p) {
        c.fillStyle = grad(c, -160, 640, [[0, '#0a2836'], [0.4, '#176068'], [0.75, '#2f8a84'], [1, '#c89a4a']]); c.fillRect(0, -160, w, 860);
        for (let i = 0; i < 10; i++) p((i + 0.5) / 10 * w, 90, X => { c.strokeStyle = '#d8a23a'; c.lineWidth = 9; c.beginPath(); c.moveTo(X - 66, 660); c.lineTo(X - 66, 60); c.quadraticCurveTo(X - 60, -70, X, -140); c.stroke(); c.strokeStyle = '#ffe6a0'; c.lineWidth = 2; c.stroke(); });
        for (const y of [96, 262, 428]) { for (let i = 0; i < 20; i++) p((i + 0.5) / 20 * w, 34, X => { P28.arch(c, X, y, 38, 88, '#0c3640', '#b8893e', 5); P28.stonecat(c, X, y, 66, (i + y) % 3 ? '#e0b050' : '#4a9a94', { gold: '#fff0b0', eye: '#123' }); }); c.fillStyle = grad(c, y, y + 26, [[0, '#ffe29a'], [0.2, '#d8a23a'], [1, '#6a4418']]); c.fillRect(0, y, w, 26); for (let x = 0; x < w; x += 24) { c.fillStyle = ['#1f7f88', '#cf4f34'][(x / 24) & 1]; rrOn(c, x + 3, y + 8, 18, 11, 3); c.fill(); } }
      } },
      { par: 0.15, w: 1.7, blur: 0.2, tall: 160, below: 320, paint(c, w, h, R, p) { lit(c, w, h + 160, '#fff0b0', 2, q => { const pp = (x, half, fn) => B.wrap(w, x, half, fn, R); for (let i = 0; i < 4; i++) pp((i + 0.5) / 4 * w, 130, X => P28.column(q, X, 700, 900, 88, i + 80, { col: '#2f7a78', bands: ['#ffd05a', '#d9593c', '#ffd05a'] })); for (let i = 0; i < 4; i++) pp((i + 1) / 4 * w, 150, X => { P28.treasure(q, X, 610, 300, i + 9); P28.jar(q, X - 100, 600, 80, i); P28.crown(q, X + 40, 508, 1.3); }); }, 160); } },
    ],
    live(t, k, at) {
      if (k === 0) { beam(W / 2, -30, 130, 560, 640, 0, '255,240,190', 0.22 + 0.03 * Math.sin(t)); for (let i = 0; i < 16; i++) { const h = hash(i, 91), q = at((h % 1000) / 1000 * W * 1.4, 90 + (h >> 10) % 330), u = (t * 0.5 + i * 0.17) % 1; if (u < 0.24) { const r = Math.sin(u / 0.24 * 3.14) * 9; ctx.fillStyle = '#fffbe0'; ctx.beginPath(); ctx.moveTo(q.x - r, q.y); ctx.lineTo(q.x, q.y - 1.4); ctx.lineTo(q.x + r, q.y); ctx.lineTo(q.x, q.y + 1.4); ctx.moveTo(q.x, q.y - r); ctx.lineTo(q.x + 1.4, q.y); ctx.lineTo(q.x, q.y + r); ctx.lineTo(q.x - 1.4, q.y); ctx.fill(); } } }
      if (k === 1) { for (const u of [0.25, 0.75]) { const q = at(u * W * 1.7 + 110, -120); if (q.on) for (let i = 0; i < 26; i++) { const v = (t * (0.32 + (i % 5) * 0.03) + i * 0.083) % 1; ctx.fillStyle = i % 3 ? '#ffc53d' : '#fff0a8'; ctx.beginPath(); ctx.ellipse(q.x + Math.sin(i * 7) * 13, q.y + v * v * 720, 4 * Math.abs(Math.sin(t * 9 + i)) + 0.7, 4, 0, 0, 6.3); ctx.fill(); } } motes(t, 24, '#fff2b8', 4, 41); }
    },
  });

  /* ---------- 5 the caves of crystal ---------- */
  const cols = ['#e2589a', '#f0913a', '#8a6cf0', '#3fb8d0'];
  Backdrop.scene('brcaves', {
    sky(c, w, h) { c.fillStyle = grad(c, 0, h, [[0, '#1c1030'], [0.4, '#4a2456'], [0.7, '#b0503f'], [1, '#ffb45a']]); c.fillRect(0, 0, w, h); const g = c.createRadialGradient(480, 420, 20, 480, 420, 460); g.addColorStop(0, 'rgba(255,214,130,0.75)'); g.addColorStop(1, 'rgba(255,150,80,0)'); c.fillStyle = g; c.fillRect(0, 0, w, h); },
    layers: [
      { par: 0.04, w: 1.7, blur: 1, tall: 160, below: 320, paint(c, w, h, R, p) {
        const f = B.ridge(5, w, 408, 40, 5), g2 = B.ridge(8, w, 110, 60, 6); c.fillStyle = '#8a3f4e'; c.beginPath(); c.moveTo(0, -160); for (let x = 0; x <= w; x += 6) c.lineTo(x, g2(x) + (Math.abs((x * 0.031) % 2 - 1) ** 5) * 90); c.lineTo(w, -160); c.fill(); c.fillStyle = grad(c, 370, 640, [[0, '#a84c4a'], [1, '#5a2444']]); c.beginPath(); c.moveTo(0, 860); for (let x = 0; x <= w; x += 6) c.lineTo(x, f(x)); c.lineTo(w, 860); c.fill();
        p(w * 0.32, 330, X => P28.ribs(c, X, 520, 250, '#f0c89a')); for (const [u, s, k] of [[0.08, 120, 0], [0.56, 150, 1], [0.7, 96, 3], [0.93, 130, 2]]) p(u * w, 120, X => P28.crystal(c, X, f(u * w) + 16, s, B.mix(cols[k], '#ffb48a', 0.3), k + 3, 7));
        p(w * 0.78, 180, X => { P28.pyramid(c, X, 440, 230, 150, { lite: '#ffce7a', dark: '#b0584a', cap: '#fff0b0' }); });
      } },
      { par: 0.12, w: 1.8, blur: 0.4, tall: 200, below: 320, paint(c, w, h, R, p) {
        lit(c, w, h + 160, '#ffc48a', 2, q => { const pp = (x, half, fn) => B.wrap(w, x, half, fn, R), f = B.ridge(15, w, 468, 34, 4); for (let i = 0; i < 24; i++) pp((i + R(0, 0.8)) / 24 * w, 70, X => { const l = R(60, 250), ww = R(26, 58); q.fillStyle = B.mix('#4a2050', '#6a2c54', R()); q.beginPath(); q.moveTo(X - ww, -200); q.lineTo(X - ww, 0); q.quadraticCurveTo(X - ww * 0.2, l * 0.5, X, l); q.quadraticCurveTo(X + ww * 0.2, l * 0.5, X + ww, 0); q.lineTo(X + ww, -200); q.fill(); });
          q.fillStyle = grad(q, 440, 700, [[0, '#6a2c50'], [1, '#2a1230']]); q.beginPath(); q.moveTo(0, 860); for (let x = 0; x <= w; x += 6) q.lineTo(x, f(x)); q.lineTo(w, 860); q.fill(); for (let i = 0; i < 9; i++) pp((i + 0.4) / 9 * w, 110, X => { if (i % 3 === 2) { q.fillStyle = '#5a2650'; q.beginPath(); q.moveTo(X - 50, 560); q.quadraticCurveTo(X - 14, 340, X - 4, 270 + i * 6); q.quadraticCurveTo(X + 16, 350, X + 54, 560); q.fill(); } else P28.crystal(q, X, f((i + 0.4) / 9 * w) + 12, 70 + (i * 37) % 70, cols[i % 4], i + 11, 6); }); }, 200);
      } },
    ],
    live(t, k, at) {
      if (k === 0) { for (const [u, w] of [[0.2, 34], [0.63, 26], [0.86, 20]]) { const q = at(u * W * 1.7, 20); if (q.on) sandfall(q, w, 430, t, '#e8944a', '#ffe0a0'); } bats(t, 7, 200, 'rgba(60,18,50,0.7)', 4);
        // little carts run on a far bridge
        const y = 330; for (let i = 0; i < 3; i++) { const q = at((t * 54 + i * 460) % (W * 1.7), y); if (q.on) { ctx.fillStyle = '#5a2444'; ctx.fillRect(q.x - 11, q.y - 13, 22, 10); circle(q.x - 6, q.y - 1.6, 3); ctx.fill(); circle(q.x + 6, q.y - 1.6, 3); ctx.fill(); ctx.fillStyle = '#ffd05a'; circle(q.x - 4, q.y - 14, 4); ctx.fill(); circle(q.x + 4, q.y - 14, 4.6); ctx.fill(); } } const s = at(0, y); ctx.fillStyle = '#5a2444'; ctx.fillRect(0, s.y, W, 3.4); for (let i = 0; i < 24; i++) { const q = at(i * W * 1.7 / 24, y); ctx.fillRect(q.x - 2, q.y, 4, 170); } }
      if (k === 1) { for (let i = 0; i < 30; i++) { const h = hash(i, 55), q = at((h % 1000) / 1000 * W * 1.8, 20 + (h >> 10) % 170), a = 0.5 + 0.5 * Math.sin(t * 1.6 + i); ctx.fillStyle = `rgba(170,250,230,${0.35 + 0.5 * a})`; circle(q.x, q.y, 1.8 + a); ctx.fill(); } motes(t, 40, '#ffd9a0', 16, 31); }
    },
  });

  /* ---------- 6 outside: the river at sunset ---------- */
  Backdrop.scene('brsunset', {
    sky(c, w, h, R) { c.fillStyle = grad(c, 0, 420, [[0, '#4a3f94'], [0.26, '#a4569c'], [0.52, '#f0707a'], [0.76, '#ffa65c'], [1, '#ffe08a']]); c.fillRect(0, 0, w, h); for (let i = 0; i < 60; i++) { c.fillStyle = B.a('#fff', R(0.2, 0.8)); circleOn(c, R(0, w), R(0, 120), R(0.5, 1.4)); c.fill(); } const g = c.createRadialGradient(640, 318, 20, 640, 318, 430); g.addColorStop(0, 'rgba(255,248,206,1)'); g.addColorStop(0.14, 'rgba(255,238,170,0.75)'); g.addColorStop(0.4, 'rgba(255,190,110,0.32)'); g.addColorStop(1, 'rgba(255,150,100,0)'); c.fillStyle = g; c.fillRect(0, 0, w, h); c.fillStyle = '#fff6d0'; circleOn(c, 640, 318, 62); c.fill(); c.lineCap = 'round'; for (let i = 0; i < 26; i++) { c.strokeStyle = B.a(R() < 0.5 ? '#ffd8a8' : '#c0588a', R(0.2, 0.5)); c.lineWidth = R(2, 8); const x = R(-60, w), y = R(120, 300), l = R(60, 260); c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + l / 2, y - R(0, 8), x + l, y + R(-3, 3)); c.stroke(); } },
    clouds: { n: 6, y: [70, 210], w: [160, 340], pal: { lite: '#ffe0b8', mid: '#f09a8a', dark: '#a0568a' }, speed: 6, par: 0.02, seed: 33 },
    layers: [
      { par: 0.03, w: 1.5, blur: 0.5, tall: 60, below: 320, paint(c, w, h, R, p) {
        const f = B.ridge(3, w, 352, 14, 5); c.fillStyle = '#c4648a'; c.beginPath(); c.moveTo(0, 700); for (let x = 0; x <= w; x += 6) c.lineTo(x, f(x)); c.lineTo(w, 700); c.fill(); for (const [u, ww, hh] of [[0.12, 260, 166], [0.27, 150, 92], [0.62, 200, 124], [0.9, 120, 74]]) p(u * w, ww, X => P28.pyramid(c, X, 372, ww, hh, { lite: '#ffbe7a', dark: '#a04c84', haze: 'rgba(255,176,130,0.4)', cap: '#fff0b8' }));
        c.fillStyle = grad(c, 366, 470, [[0, '#ffd890'], [0.4, '#f09a7a'], [1, '#a85a92']]); c.fillRect(0, 370, w, 330); for (let i = 0; i < 160; i++) { const y = 374 + R() ** 1.6 * 100; c.fillStyle = B.a(R() < 0.6 ? '#fff4c8' : '#9a4c8a', R(0.25, 0.6)); c.fillRect(R(0, w), y, R(10, 60) * (0.4 + (y - 370) / 90), 1.6); }
      } },
      { par: 0.09, w: 1.7, blur: 0.2, tall: 60, below: 320, paint(c, w, h, R, p) {
        lit(c, w, h + 160, '#ffe0a0', 1.8, q => { const pp = (x, half, fn) => B.wrap(w, x, half, fn, R), f = B.ridge(9, w, 452, 12, 4); q.fillStyle = grad(q, 440, 640, [[0, '#8a5a7a'], [0.3, '#5a7a5c'], [1, '#34466a']]); q.beginPath(); q.moveTo(0, 860); for (let x = 0; x <= w; x += 6) q.lineTo(x, f(x)); q.lineTo(w, 860); q.fill();
          for (let i = 0; i < 26; i++) pp((i + R(0, 0.7)) / 26 * w, 60, X => { const y = f(X) + R(2, 30); if (i % 6 === 2) { for (let k = 0; k < 3; k++) { const ww = 30 + k * 7, hh = 24 + (k * 13) % 20, x = X + k * 26; q.fillStyle = ['#c87a6a', '#d8926a', '#b0688a'][k]; q.fillRect(x - ww / 2, y - hh, ww, hh + 6); q.fillStyle = '#ffe49a'; q.fillRect(x - 6, y - hh + 8, 5, 7); q.fillRect(x + 4, y - hh + 8, 5, 7); q.fillStyle = '#7a3f62'; q.fillRect(x - ww / 2 - 2, y - hh - 3, ww + 4, 4); } } else B.tree(q, X, y, 50 + R(0, 40), { leaf: '#3f7a5a', trunk: '#7a4a4a' }, i, 'palm'); });
          pp(w * 0.44, 170, X => { const y = 470; q.fillStyle = '#a85f6a'; q.fillRect(X - 130, y - 96, 260, 100); for (let i = 0; i < 6; i++) P28.column(q, X - 105 + i * 42, y, 84, 20, i, { col: '#d88a6a', bands: ['#5a7aa0', '#c84f4a', '#ffd070'] }); q.fillStyle = '#c8785f'; q.fillRect(X - 138, y - 112, 276, 20); q.fillStyle = '#ffe0a0'; q.fillRect(X - 138, y - 112, 276, 2.4); for (const d of [-1, 1]) P28.obelisk(q, X + d * 168, y + 4, 150, 3, { col: '#c8785f' }); }); }, 60);
      } },
    ],
    live(t, k, at) {
      if (k === 0) { for (let i = 0; i < 5; i++) { const q = at((i * 330 + t * (7 + i * 1.6)) % (W * 1.5), 394 + (i * 17) % 44); if (q.on) P28.felucca(ctx, q.x, q.y + Math.sin(t * 1.3 + i), (34 + (i * 17) % 44) * q.s, i % 2 ? '#fff0d0' : '#ffc8a0', '#6a2f5a'); } const s = at(0, 372); ctx.fillStyle = '#fff6cc'; for (let i = 0; i < 40; i++) { const h = hash(i, 14), y = s.y + 4 + (h % 90), a = Math.sin(t * 3 + i * 1.9); if (a > 0.1) { ctx.globalAlpha = a * 0.8; ctx.fillRect(640 + ((h >> 8) % 200 - 100) * (0.4 + (y - s.y) / 60), y, 16, 1.8); } } ctx.globalAlpha = 1; }
      if (k === 1) { ctx.strokeStyle = 'rgba(90,40,90,0.85)'; ctx.lineWidth = 2; ctx.beginPath(); for (let i = 0; i < 11; i++) { const g = Math.floor(i / 6), j = i % 6, x = ((t * 26 + g * 520 - Math.abs(j - 2.5) * 24) % 1200) - 120, y = 110 + g * 74 + j * 13 + Math.sin(t + i) * 5, f = Math.sin(t * 6 + i) * 5; ctx.moveTo(x - 10, y - f); ctx.quadraticCurveTo(x - 4, y - 4, x, y); ctx.quadraticCurveTo(x + 4, y - 4, x + 10, y - f); } ctx.stroke(); for (const u of [0.12, 0.7]) { const q = at(u * W * 1.7, 440); if (q.on) for (let i = 0; i < 4; i++) { const v = (t * 0.09 + i / 4) % 1; ctx.fillStyle = `rgba(255,224,214,${0.3 * (1 - v)})`; circle(q.x + Math.sin(v * 5 + i) * 9 + v * 16, q.y - v * 90, 4 + v * 13); ctx.fill(); } } }
    },
  });
}
