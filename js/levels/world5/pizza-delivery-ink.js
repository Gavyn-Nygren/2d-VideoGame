/* Pip & Bo - Level 5-2 Pizza Delivery: the parts of the town that are drawn with the pen itself (js/quill.js) instead of
   getting their ink by themselves: the water of the harbour, the terraced vineyards under the tram, the side walls of the
   stairs, the corner where one wall ends, the pizza boxes, the big lanterns and the gargoyles.
   What lies in the land is placed by where it lies in the level (PIZ_INK.h), so the pieces it is painted in join. */
'use strict';

const PIZ_INK = {
  h: (i, j) => ((hash(i * 7 + 3, j * 13 + 5) >>> 0) % 9973) / 9973,
  T: v => Quill.tone(v),
  // the lie of the land, evened out: what grows deeper down the slope does not follow every step
  slope(x) { const R = PIZ_ROUND.R, G = q => pizG(R, clamp(q, 0, R.len - 1)); return (G(x - 34) + G(x - 14) + G(x + 14) + G(x + 34)) / 4; },

  /* ----- the harbour's water, from the foot of the quay down ----- */
  water(c0, x0, x1, sea, yb) {
    const c = Quill.raw(c0), h = this.h, T = this.T, D = yb + 60 - sea, g = c.createLinearGradient(0, sea, 0, sea + 210);
    ['#7fb0a4', '#4f938f', '#2f6e78', '#1f4c60'].forEach((q, i) => g.addColorStop([0, 0.16, 0.5, 1][i], T(q))); c.fillStyle = g; c.fillRect(x0 - 1, sea, x1 - x0 + 2, D);
    // the quay standing on its head in it, then level strokes of the brush, longer the nearer they are
    const B = Quill.brush(c); for (let i = Math.floor(x0 / 9) - 6; i * 9 < x1 + 60; i++) { const u = h(i, 3), v = h(i, 9); if (u < 0.7) B.dab(i * 9 + u * 8, sea + 5 + v * v * 40, 0, 16 + 26 * v, 0.14, T(u < 0.3 ? '#5a5a48' : u < 0.5 ? '#7a6a50' : '#3f5f58'), 1 + (i & 3), 0.42); }
    for (let j = 0, d = 4; d < D; j++, d += 6 + j * 0.8) for (let i = Math.floor(x0 / 30) - 4; i * 30 < x1 + 90; i++) { const u = h(i, j * 3 + 40), v = h(i + 9, j * 5 + 60), k = clamp(d / 190, 0, 1); if (u > 0.82) continue; B.dab(i * 30 + v * 30, sea + d + u * 7, 0, 34 + 60 * v * (0.6 + k), 0.13, T([qMix('#a8cdb8', '#4a8590', k), qMix('#4f8f8c', '#23566a', k), qMix('#d9d2a4', '#7fa39a', k), qMix('#3c7680', '#183f54', k)][(u * 97 | 0) % 4]), 1 + (v * 4 | 0), 0.42); } B.done();
    // the pen: flat waves that start and stop, light on their backs
    const dark = [], lite = [], fat = []; for (let j = 0, d = 7; d < D; j++, d += 8 + j * 1.1) for (let i = Math.floor(x0 / 46) - 3; i * 46 < x1 + 60; i++) { const u = h(i, j * 7 + 5), v = h(i + 3, j * 11 + 1); if (u > 0.62) continue; const l = 14 + 26 * v + d * 0.1, x = i * 46 + v * 40, y = sea + d + u * 6; dark.push([x - l, y + 0.6, x - l * 0.4, y - 1.4, x, y, x + l * 0.45, y - 1.1, x + l, y + 0.8]); if (v > 0.45) (v > 0.8 ? fat : lite).push([x - l * 0.6, y - 2.8, x, y - 3.4, x + l * 0.5, y - 2.6]); }
    const o = { smooth: true, wob: 0, a: 0.5, b: 0.5 }; Quill.lines(c, dark, 1.2, T('#143645'), o); Quill.lines(c, lite, 1.3, Brush.a('#efe6bd', 0.7), o); Quill.lines(c, fat, 2.2, Brush.a('#f6ecc6', 0.75), o);
    // foam along the stones
    const foam = []; for (let i = Math.floor(x0 / 24) - 1; i * 24 < x1 + 24; i++) { const u = h(i, 77); if (u < 0.75) foam.push([i * 24 + u * 8, sea + 1 + u * 2, i * 24 + 10 + u * 8, sea + 0.4, i * 24 + 20 + u * 6, sea + 1.6]); } Quill.lines(c, foam, 2.2, Brush.a('#f4f0dc', 0.8), o);
  },
  // what runs out of a drain in the quay
  drain(c0, x, y, sea) { const c = Quill.raw(c0), T = this.T, P = Quill.path(g => { g.moveTo(x - 5, y); g.quadraticCurveTo(x - 7, y + 14, x - 6.4, sea + 3); g.lineTo(x + 6.6, sea + 3); g.quadraticCurveTo(x + 5, y + 14, x + 5.4, y); g.closePath(); }); Quill.fill(c, P, T('#a9cdc6')); const L = [], M = []; for (let i = 0; i < 5; i++) { const q = x - 4 + i * 2.1, u = this.h(i, x | 0); L.push([q, y + 2 + u * 6, q + (i - 2) * 0.3, y + 12 + u * 8]); M.push([q + 0.8, y + 10 - u * 6, q + 0.8 + (i - 2) * 0.3, y + 18 + u * 6]); } Quill.lines(c, L, 1, T('#3a6a70'), { wob: 0.2, seed: 3 }); Quill.lines(c, M, 1.4, '#f6f4e4', { wob: 0.2, seed: 5 }); Quill.ink(c, P, 1.1, T('#234a52'), { seed: 4, wob: 0.4 }); for (let i = 0; i < 9; i++) { const a = i / 8 * 3.14; c.fillStyle = '#f6f4e4'; circleOn(c, x + Math.cos(a) * 12, sea + 2 - Math.sin(a) * 3, 1.6 + 1.6 * this.h(i, 5)); c.fill(); } },

  /* ----- vineyards in terraces on the slope below the tram ----- */
  ROWS: [56, 120, 186, 254],
  meadow(c0, x0, x1, yb) {
    const c = Quill.raw(c0), h = this.h, T = this.T, S = x => this.slope(x), g = c.createLinearGradient(0, 0, 0, PIZ_STREET.deep); ['#c3b765', '#a3a152', '#7c8345', '#55613a'].forEach((q, i) => g.addColorStop([0, 0.25, 0.6, 1][i], T(q)));
    c.fillStyle = g; for (let x = x0; x < x1; x += 2) { const y = (S(x) + pizG(PIZ_ROUND.R, clamp(x, 0, PIZ_ROUND.R.len - 1))) / 2; c.save(); c.translate(0, y); c.fillRect(x, -30, Math.min(2.6, x1 - x + 0.6), yb - y + 90); c.restore(); }
    const B = Quill.brush(c), lean = x => Math.atan2(S(x + 20) - S(x - 20), 40);
    for (let j = 0; j < 22; j++) for (let i = Math.floor(x0 / 24) - 3; i * 24 < x1 + 70; i++) { const u = h(i, j + 200), v = h(i + 50, j * 3 + 11), x = i * 24 + u * 24, d = 10 + j * 12.5 + v * 10; B.dab(x, S(x) + d, lean(x) + (u - 0.5) * 0.3, 26 + 44 * v, 0.3, T(['#d2c472', '#8d9148', '#b3ab58', '#6d7a40', '#c9b06a'][(u * 97 | 0) % 5]), 1 + (v * 4 | 0), 0.34); } B.done();
    // grass in tufts, three greens, thicker at the foot of the walls
    const G = [[], [], []]; for (let j = 0; j < 17; j++) for (let i = Math.floor(x0 / 19) - 1; i * 19 < x1 + 20; i++) { const u = h(i, j + 400), v = h(i * 3 + 1, j + 300); if (u > 0.5) continue; const x = i * 19 + v * 19, y = S(x) + 22 + j * 15 + u * 22; for (let q = 0; q < 6; q++) G[q % 3].push([x + (q - 2.5) * 1.9, y, 5 + 6 * h(i + q, j), -1.57 + (q - 2.5) * 0.24]); }
    [['#4f5e30', 0], ['#7d8a3f', 1], ['#d0c56c', 2]].forEach(([col, k]) => { c.fillStyle = T(col); c.beginPath(); for (const [x, y, l, a] of G[k]) QB.leafTo(c, x, y, l, a, 0.13); c.fill(); });
    this.ROWS.forEach((d, j) => { for (let b = Math.floor((x0 + j * 137) / 320) - 1; b * 320 - j * 137 < x1 + 40; b++) { if (h(b, j * 31 + 7) > 0.74) continue; const a = b * 320 - j * 137 + 14 + 40 * h(b, j), e = a + 250 + 46 * h(b, j + 9); if (e > x0 - 20 && a < x1 + 20) this.terrace(c, a, e, d, x0, x1, b * 5 + j); } });
  },
  // one terrace: a dry-stone wall that follows the slope, a row of vines on the earth above it
  terrace(c, a, e, d, x0, x1, sd) {
    const h = this.h, T = this.T, S = x => this.slope(x) + d, n = Math.round((e - a) / 11), ink = T('#33261c'), see = x => x > x0 - 30 && x < x1 + 30, bite = x => Math.min(1, (x - a) / 26, (e - x) / 26);   // (its ends sink into the slope)
    // earth above, shade below
    c.fillStyle = T('#8a6a44'); c.beginPath(); for (let x = a; x <= e; x += 8) c.lineTo(x, S(x) - 8 * bite(x)); for (let x = e; x >= a; x -= 8) c.lineTo(x, S(x) + 2); c.fill(); c.fillStyle = 'rgba(38,28,24,0.34)'; c.beginPath(); for (let x = a; x <= e; x += 8) c.lineTo(x - 3, S(x) + 13 * bite(x)); for (let x = e; x >= a; x -= 8) c.lineTo(x - 8, S(x) + 19 * bite(x)); c.fill();
    const cracks = [], lit = []; for (let r = 0; r < 2; r++) for (let i = 0; i < n; i++) { const w = (e - a) / n, x = a + (i + (r ? 0.5 : 0) + (h(i, sd + r) - 0.5) * 0.3) * w; if (!see(x) || x > e - 5) continue; const k = bite(x + w / 2); if (k < 0.2) continue; const u = h(i + r * 40, sd + 3), y = S(x + w / 2) + (r ? 6.6 : 0) * k, H = 7.4 * k, P = Quill.path(g => { g.moveTo(x + 1, y + 1.4 * u); g.lineTo(x + w - 0.6, y + 1.2 * (1 - u)); g.lineTo(x + w - 0.2 - u, y + H - 0.6); g.lineTo(x + 0.4 + u, y + H); g.closePath(); }); Quill.fill(c, P, T(qMix(u < 0.5 ? '#c2ab88' : '#a8957c', u < 0.3 ? '#7d6e62' : '#dcc89e', h(i, sd + 9) * 0.5))); Quill.ink(c, P, 0.9, ink, { seed: i + r * 50, wob: 0.4 }); lit.push([x + 2, y + 2, x + w - 2.4, y + 1.8]); if (u > 0.6) cracks.push([x + 2, y + H - 1.4, x + 4.4, y + H - 4], [x + 4.4, y + H - 1.2, x + 7, y + H - 4.2]); }
    Quill.lines(c, lit, 0.9, 'rgba(255,240,206,0.5)', { wob: 0.2, seed: sd }); Quill.lines(c, cracks, 0.7, ink, { wob: 0.1, seed: sd + 1 });
    // the vines: a stake, a gnarled stem, leaves in three greens, grapes
    const L = [[], [], []], stakes = [], stems = [], grapes = []; for (let i = 0, x = a + 26; x < e - 22; i++, x += 19) { if (!see(x)) continue; const y = S(x) - 6, u = h(i, sd + 60), H = 23 + 5 * u; stakes.push([x + 1, y + 1, x + 1.6, y - H]); stems.push([x - 2, y + 1, x - 0.4, y - 6, x + 2 * u - 2, y - 11, x + 1, y - 17]); for (let q = 0; q < 26; q++) { const s = h(i * 40 + q, sd), v = h(i * 40 + q, sd + 5), t = q / 26, X = x + (s - 0.5) * 21, Y = y - 9 - v * (H - 7); L[Y - y < -H * 0.72 && s > 0.35 ? 2 : t < 0.42 ? 0 : 1].push([X, Y, 4.6 + 3.4 * v, -1.2 + (s - 0.5) * 4]); } if (u < 0.75) for (const s of [-5, 4]) if (h(i, sd + s + 20) < 0.7) for (let q = 0; q < 8; q++) grapes.push([x + s + (q % 3 - 1) * 1.8 + (q > 5 ? 0.9 : 0), y - 8 + Math.floor(q / 3) * 1.9]); }
    Quill.lines(c, stakes, 2, T('#7a5a3c'), { wob: 0.2, seed: 5 }); Quill.lines(c, stems, 2.6, T('#4b3324'), { smooth: true, wob: 0.4, seed: 6 });
    [['#3f4d29', 1.16], ['#6b7f38', 1], ['#a9ad4c', 0.92]].forEach(([col, k], q) => { c.fillStyle = T(col); c.beginPath(); for (const [x, y, l, an] of L[q]) QB.leafTo(c, x, y, l * k, an, 0.42); c.fill(); });
    const ve = []; for (let i = 0; i < L[1].length; i += 2) { const [x, y, l, an] = L[1][i]; ve.push([x, y, x + Math.cos(an) * l * 0.9, y + Math.sin(an) * l * 0.9]); } Quill.lines(c, ve, 0.6, T('#2f3a20'), { wob: 0, seed: 3 });
    c.fillStyle = T('#3b2040'); c.beginPath(); for (const [x, y] of grapes) { c.moveTo(x + 1.6, y); c.arc(x, y, 1.6, 0, 6.3); } c.fill(); c.fillStyle = T('#8a5a8c'); c.beginPath(); for (const [x, y] of grapes) { c.moveTo(x + 1, y - 0.4); c.arc(x + 0.4, y - 0.5, 0.7, 0, 6.3); } c.fill();
  },

  /* ----- stairs: the wall at their side, down to the lower street, with a store room under the high end ----- */
  flank(c, s, o) {
    const up = s.rise > 0, lx = up ? s.x0 : s.x1, hx = up ? s.x1 : s.x0, yl = up ? s.y0 : s.y1, yh = up ? s.y1 : s.y0, D = up ? 1 : -1, foot = yl + 22, tall = foot - yh, a = Math.min(lx - D * 5, hx + D * 11), b = Math.max(lx - D * 5, hx + D * 11), ink = PIZ_INK.T('#33231d');
    const P = Quill.path(g => { g.moveTo(lx - D * 5, foot); g.lineTo(lx - D * 5, yl + 5); for (const t of up ? s.tread : s.tread.slice().reverse()) { g.lineTo(up ? t.x : t.x + s.run, t.y + 4); g.lineTo(up ? t.x + s.run : t.x, t.y + 4); } g.lineTo(hx + D * 11, yh + 4); g.lineTo(hx + D * 11, foot); g.closePath(); });
    c.save(); P.on(c); c.clip(); PIZ_STREET.wall(c, a, b, yh, foot, { col: o.side, rh: 10.5, rw: 21, seed: Math.round(s.x0) }); const g = c.createLinearGradient(0, yh, 0, foot); g.addColorStop(0, 'rgba(50,28,40,0.02)'); g.addColorStop(1, 'rgba(50,28,40,0.3)'); c.fillStyle = g; c.fillRect(a, yh, b - a, tall);
    c.strokeStyle = 'rgba(44,24,34,0.4)'; c.lineWidth = 9; c.beginPath(); c.moveTo(lx, yl + 6); c.lineTo(hx, yh + 14); c.stroke(); c.restore();
    // the store room
    if (tall > 70 && !o.plain) { const m = hx - D * 34, H = Math.min(44, tall - 34), r = 15, top = foot - H + r, hole = k => Quill.path(q => { q.moveTo(m - r - k, foot); q.lineTo(m - r - k, top); q.arc(m, top, r + k, Math.PI, 0); q.lineTo(m + r + k, foot); q.closePath(); }), c1 = Quill.raw(c); const A = hole(5); Quill.fill(c1, A, PIZ_INK.T(o.trim)); Quill.ink(c1, A, 1.3, ink, { seed: 3, wob: 0.5 }); const E = []; for (let i = 0; i <= 7; i++) { const q = Math.PI + i / 7 * Math.PI; E.push([m + Math.cos(q) * r, top + Math.sin(q) * r, m + Math.cos(q) * (r + 5), top + Math.sin(q) * (r + 5)]); } Quill.lines(c1, E, 1, ink, { wob: 0.1 }); const I = hole(0); Quill.fill(c1, I, PIZ_INK.T('#2b1d24')); Quill.ink(c1, I, 1.2, ink, { seed: 5, wob: 0.4 }); c.save(); I.on(c); c.clip(); if ((s.x0 | 0) % 2) { Brush.barrel(c, m - 6, foot, 22, {}); Brush.barrel(c, m + 9, foot, 18, {}); } else { Brush.crate(c, m - 5, foot, 18, {}); Brush.crate(c, m + 10, foot, 13, {}); Brush.crate(c, m - 4, foot - 18, 13, {}); } c.restore(); }
    Quill.ink(Quill.raw(c), P, 1.8, ink, { seed: 7, wob: 0.5 });
    // the ledge it stands on
    const L = Quill.path(q => q.rect(a - 5, foot - 1, b - a + 10, 7)), c1 = Quill.raw(c); Quill.fill(c1, L, PIZ_INK.T(o.trim)); Quill.lines(c1, [[a - 3, foot + 1, b + 3, foot + 1]], 1.2, 'rgba(255,244,214,0.6)', { wob: 0.3 }); Quill.ink(c1, L, 1.3, ink, { seed: 9, wob: 0.4, even: true }); c1.fillStyle = 'rgba(44,24,34,0.35)'; c1.fillRect(a - 7, foot + 6, b - a + 10, 5);
  },

  /* ----- the corner where a wall of the town ends: a pier of big cut stones, from under the kerb to the bottom ----- */
  corner(c, x, yb, col) {
    const y0 = pizG(PIZ_ROUND.R, x) + 16, c1 = Quill.raw(c), T = PIZ_INK.T, ink = T('#33231d'); c1.fillStyle = 'rgba(40,22,34,0.34)'; c1.fillRect(x - 27, y0, 12, yb - y0 + 60);
    for (let j = 0; y0 + j * 21 < yb + 60; j++) { const w = j & 1 ? 15 : 20, y = y0 + j * 21, u = this.h(j, x | 0), P = Quill.path(g => { g.moveTo(x - w + u, y + 0.6); g.lineTo(x + w - u, y + 1); g.lineTo(x + w, y + 20.2); g.lineTo(x - w, y + 20.4); g.closePath(); }), k = Math.min(0.5, j * 0.05), q = qMix(qMix(col, u < 0.5 ? '#8d7a68' : '#f0dcb4', u * 0.5), '#3a2a34', k); Quill.fill(c1, P, T(q)); Quill.hatch(c1, [x - w, y + 3, w * 0.9, 17], { ang: -0.95, gap: 3.4, len: 9, w: 0.8, col: ink, a: 0.4, seed: j + 3 }); Quill.lines(c1, [[x - w + 3, y + 2.6, x + w - 3, y + 2.8], [x + w - 2, y + 4, x + w - 1.6, y + 17]], 1.2, 'rgba(255,244,212,0.5)', { wob: 0.3 }); if (u > 0.7) Quill.lines(c1, [[x - 3, y + 1, x - 1, y + 8, x - 5, y + 13]], 1, ink, { wob: 0.5, a: 0, b: 0.8 }); Quill.ink(c1, P, 1.5, ink, { seed: j * 3 + 1, wob: 0.5 }); }
    const cap = Quill.path(g => g.rect(x - 24, y0 - 6, 48, 8)); Quill.fill(c1, cap, T(qMix(col, '#f6e4bc', 0.4))); Quill.ink(c1, cap, 1.4, ink, { seed: 4, wob: 0.4 });
  },

  // what one sees through the arches of the viaduct: a brook between fields and poplars, far down in the haze
  valley(c0, b, x0, x1, yb) {
    const c = Quill.raw(c0), h = this.h, T = this.T, a = Math.max(x0, b.x0 - 6), e = Math.min(x1, b.x1 + 6), y0 = Math.min(b.y, pizG(PIZ_ROUND.R, (b.x0 + b.x1) / 2)) + 8, base = b.y + 74, brook = x => base + 34 + 9 * Math.sin(x / 47) + 4 * Math.sin(x / 19); if (e <= a) return; c.save(); c.beginPath(); c.moveTo(a, yb + 60); for (let x = a; x <= e; x += 4) c.lineTo(x, pizG(PIZ_ROUND.R, clamp(x, 0, PIZ_ROUND.R.len - 1)) + 8); c.lineTo(e, yb + 60); c.closePath(); c.clip();
    const g = c.createLinearGradient(0, y0, 0, yb); ['#f3d9a4', '#dcc489', '#a7a567', '#6f7d4c'].forEach((q, i) => g.addColorStop([0, 0.3, 0.55, 1][i], T(q))); c.fillStyle = g; c.fillRect(a, y0 - 40, e - a, yb - y0 + 110);
    const B = Quill.brush(c); for (let j = 0; j < 14; j++) for (let i = Math.floor(a / 26) - 2; i * 26 < e + 50; i++) { const u = h(i, j + 700), v = h(i + 5, j + 730); B.dab(i * 26 + u * 26, base - 24 + j * 10 + v * 8, (u - 0.5) * 0.12, 30 + 40 * v, 0.24, T(['#c9bd74', '#8f9855', '#b5ab62', '#79864a'][(u * 97 | 0) % 4]), 1 + (v * 4 | 0), 0.36); } B.done();
    c.fillStyle = T('#8fb7b4'); c.beginPath(); for (let x = a - 4; x <= e + 4; x += 6) c.lineTo(x, brook(x)); for (let x = e + 4; x >= a - 4; x -= 6) c.lineTo(x, brook(x) + 11 + 2 * Math.sin(x / 13)); c.fill(); const L = [], M = []; for (const d of [0, 11]) { const q = []; for (let x = Math.floor(a / 12) * 12 - 12; x <= e + 12; x += 12) q.push(x, brook(x) + d + (d ? 2 * Math.sin(x / 13) : 0)); L.push(q); } for (let i = Math.floor(a / 22) - 1; i * 22 < e + 22; i++) { const u = h(i, 760), x = i * 22 + u * 20; if (u < 0.7) M.push([x - 6, brook(x) + 3 + u * 5, x + 7, brook(x + 8) + 3 + u * 5]); } Quill.lines(c, L, 1.1, T('#4a5a4a'), { wob: 0 }); Quill.lines(c, M, 1.1, '#eef0de', { wob: 0 });
    for (let i = Math.floor(b.x0 / 27); i * 27 < b.x1; i++) { const u = h(i, 780), x = i * 27 + u * 18, f = brook(x) + (u < 0.45 ? -7 : 26 + 26 * u); if (x > a - 30 && x < e + 30) Brush.tree(c0, x, f, 30 + 26 * h(i, 781), { leaf: Brush.mix(['#75854a', '#8a9152', '#66794a'][i % 3 < 0 ? 0 : i % 3], '#e2c58a', 0.2) }, i & 31, u < 0.6 ? 'poplar' : 'oak'); } c.restore();
  },
  /* ----- signs: capitals of brush strokes, no font needed (the background painters have none) ----- */
  ABC: { A: ['0,6 2,0 4,6', '.8,4 3.2,4'], B: ['0,0 0,6', '~0,0 2.6,.2 3,1.5 2.4,2.7 0,2.9', '~0,2.9 3,3.1 3.6,4.5 2.8,5.8 0,6'], C: ['~4,1.1 2.6,0 .8,.7 0,3 .8,5.3 2.6,6 4,4.9'], D: ['0,0 0,6', '~0,0 2.6,.4 4,3 2.6,5.6 0,6'], E: ['3.4,0 0,0 0,6 3.6,6', '0,2.9 2.8,2.9'], F: ['3.5,0 0,0 0,6', '0,2.9 2.7,2.9'], G: ['~4,1.1 2.6,0 .8,.7 0,3 .8,5.3 2.6,6 4,5.2', '4,5.4 4,3.3 2.5,3.3'], H: ['0,0 0,6', '4,0 4,6', '0,3 4,3'], I: ['.6,0 .6,6'], J: ['~3,0 3,4.6 2,6 .3,5.4'], K: ['0,0 0,6', '3.8,0 0,3.4', '1.2,2.5 4,6'], L: ['0,0 0,6 3.4,6'], M: ['0,6 .5,0 2.5,4 4.5,0 5,6'], N: ['0,6 0,0 4,6 4,0'], O: ['~2.2,0 .5,1 0,3 .5,5 2.2,6 3.9,5 4.4,3 3.9,1 2.2,0'], P: ['0,0 0,6', '~0,0 2.8,.2 3.5,1.7 2.7,3.2 0,3.4'], Q: ['~2.2,0 .5,1 0,3 .5,5 2.2,6 3.9,5 4.4,3 3.9,1 2.2,0', '2.6,4.4 4.4,6.4'], R: ['0,0 0,6', '~0,0 2.8,.2 3.5,1.6 2.7,3 0,3.2', '1.6,3.2 3.9,6'], S: ['~3.6,.9 2.2,0 .5,.6 .4,2.1 2,2.9 3.6,3.9 3.4,5.4 1.8,6 0,5.1'], T: ['0,0 4.2,0', '2.1,0 2.1,6'], U: ['~0,0 0,4 .8,5.6 2,6 3.2,5.6 4,4 4,0'], V: ['0,0 2,6 4,0'], W: ['0,0 1.2,6 2.7,1.6 4.2,6 5.4,0'], X: ['0,0 4,6', '4,0 0,6'], Y: ['0,0 2,3 4,0', '2,3 2,6'], Z: ['0,0 3.8,0 0,6 4,6'], 0: ['~1.9,0 .3,1.2 0,3 .3,4.8 1.9,6 3.5,4.8 3.8,3 3.5,1.2 1.9,0'], 1: ['0,1.4 1.8,0 1.8,6'], 2: ['~.2,1.4 1.6,0 3.4,.6 3.3,2.4 1.6,4.2 .1,6 .1,6', '.1,6 3.8,6'], 4: ['3,6 3,0 0,4.2 4,4.2'], ',': ['.6,5.4 .7,6 .1,7.2'], 5: ['3.4,0 .6,0 .3,2.6', '~.3,2.6 2.4,2.2 3.7,3.9 2.9,5.6 1.4,6 0,5.2'], "'": ['.4,0 .2,1.4'], '&': ['~4,6 1,2.2 1.2,.4 2.4,.4 2.4,1.8 .3,4 .8,5.7 2.4,5.8 4,3.6'] },
  // text in the middle of (x, y), hh px high; o: { w: the brush, gap: between letters, tip: how long a stroke thins at its ends }
  word(c0, text, x, y, hh, col, o = {}) {
    const c = Quill.raw(c0), k = hh / 6, gap = o.gap || 1.7, L = []; let w = 0;
    for (const ch of text.toUpperCase()) { const G = this.ABC[ch]; if (!G) { w += 2.4; continue; } let e = 0; for (const s of G) { const P = s.replace('~', '').trim().split(' ').flatMap(q => q.split(',').map(Number)); for (let i = 0; i < P.length; i += 2) e = Math.max(e, P[i]); L.push([w, P, s[0] === '~']); } w += e + gap; } w -= gap;
    for (const [a, P, smooth] of L) Quill.line(c, P.map((v, i) => (i & 1 ? y + (v - 3) * k : x + (a + v - w / 2) * k)), o.w || Math.max(1.5, hh * 0.24), col, { smooth, wob: 0, a: o.tip === undefined ? 0.9 : o.tip, b: o.tip === undefined ? 0.8 : o.tip });
  },
  /* ----- small things ----- */
  // a pizza box from the side: white card, the lid's lip, a red checked band, the baker's mark
  box(c0) {
    const c = Quill.raw(c0), T = PIZ_INK.T, ink = '#3a2420', B = Quill.path(g => { g.moveTo(-19.4, -2.4); g.lineTo(19.4, -2.4); g.lineTo(19, 5); g.lineTo(-19, 5); g.closePath(); }), L = Quill.path(g => { g.moveTo(-20.4, -5); g.lineTo(20.4, -5); g.lineTo(20.2, -1.6); g.lineTo(-20.2, -1.6); g.closePath(); });
    Quill.fill(c, B, '#efe2c6'); c.save(); B.on(c); c.clip(); c.fillStyle = 'rgba(150,104,62,0.3)'; c.fillRect(-20, -2, 7, 8); c.fillStyle = T('#c23b2a'); for (let i = 0; i < 14; i++) for (let j = 0; j < 2; j++) if ((i + j) & 1) c.fillRect(-19.6 + i * 2.8, 0.1 + j * 2.4, 2.8, 2.4); c.restore();
    Quill.fill(c, L, '#fbf3dd'); Quill.lines(c, [[-19, -4, 19, -4.1]], 0.7, '#ffffff', { wob: 0.1 }); Quill.lines(c, [[-19.6, -1.3, 19.6, -1.2]], 0.9, ink, { wob: 0.2, seed: 3 }); Quill.lines(c, [[-15.6, -4.6, -15.4, -1.8], [15.6, -4.6, 15.4, -1.8], [-13, 5, -13, 4]], 0.7, 'rgba(90,56,40,0.7)', { wob: 0.1 });
    c.fillStyle = '#fbf3dd'; circleOn(c, 0, 1, 4.2); c.fill(); const M = Quill.path(g => { g.moveTo(-2.7, -1.2); g.quadraticCurveTo(0, -2.6, 2.7, -1.2); g.lineTo(0, 4); g.closePath(); }); Quill.fill(c, M, T('#e9b23c')); c.fillStyle = T('#b83324'); circleOn(c, -0.6, -0.4, 0.8); c.fill(); circleOn(c, 0.8, 0.9, 0.7); c.fill(); Quill.ink(c, M, 0.6, ink, { seed: 2, wob: 0.1 }); const O = Quill.path(g => g.ellipse(0, 1, 4.2, 4.2, 0, 0, 6.3)); Quill.ink(c, O, 0.7, T('#c23b2a'), { seed: 5, wob: 0.1, even: true });
    Quill.ink(c, B, 1.2, ink, { seed: 7, wob: 0.25 }); Quill.ink(c, L, 1.2, ink, { seed: 11, wob: 0.25 });
  },
  // a tall paper lantern: its ring at 0,0, hh high, a tassel that ends `tail` below it
  lantern(col, hh, tail) {
    return artSprite('pzbig' + col + '|' + Math.round(hh) + '|' + Math.round(tail), 48, hh + tail + 16, 24, 4, c0 => {
      const c = Quill.raw(c0), T = PIZ_INK.T, ink = '#3a2420', m = hh / 2 + 4, P = Quill.path(g => { g.moveTo(-6, 4); g.bezierCurveTo(-22, 4 + hh * 0.2, -22, 4 + hh * 0.8, -6, 4 + hh); g.lineTo(6, 4 + hh); g.bezierCurveTo(22, 4 + hh * 0.8, 22, 4 + hh * 0.2, 6, 4); g.closePath(); }), gr = c.createRadialGradient(1, m + 4, 3, 0, m, hh * 0.56); gr.addColorStop(0, '#fff3c4'); gr.addColorStop(0.45, T(Brush.lite(col, 0.3))); gr.addColorStop(1, T(col)); Quill.fill(c, P, gr);
      const L = [], w = y => { const u = (y - 4) / hh; return 6 + 12.4 * Math.pow(Math.sin(Math.PI * clamp(u, 0, 1)), 0.7); }; for (let y = 9; y < hh + 2; y += 5.4) L.push([-w(y), y, -w(y) * 0.5, y + 1.6, 0, y + 2.2, w(y) * 0.5, y + 1.6, w(y), y]); Quill.lines(c, L, 0.8, T(Brush.dark(col, 0.42)), { smooth: true, wob: 0.2, seed: 3, a: 0.2, b: 0.2 });
      c.save(); P.on(c); c.clip(); Quill.hatch(c, [-20, m - 4, 17, hh / 2 + 6], { ang: -1, gap: 3.6, len: 12, w: 0.8, col: T(Brush.dark(col, 0.5)), a: 0.5, seed: 4 }); c.restore(); Quill.ink(c, P, 1.5, ink, { seed: 6, wob: 0.4 });
      for (const y of [2, 3 + hh]) { const R = Quill.path(g => g.rect(-7.4, y - 1, 14.8, 4.6)); Quill.fill(c, R, T('#6a4430')); Quill.ink(c, R, 1, ink, { seed: 3, wob: 0.2 }); }
      // the tassel: a cord, a knot, threads
      const y = hh + 7; Quill.line(c, [0, y - 1, 0.4, y + tail * 0.4], 1.3, T('#b98a35')); c.fillStyle = T('#e8b84a'); circleOn(c, 0.4, y + tail * 0.4, 2.2); c.fill(); const F = []; for (let i = -3; i < 4; i++) F.push([i * 0.4, y + tail * 0.4 + 1, i * 1.15, y + tail - 3 + (i & 1)]); Quill.lines(c, F, 1.3, T('#d9a23c'), { wob: 0.2, seed: 5 });
    }, 2);
  },
  // a gargoyle: a stone lion on a bracket that spits out of an iron pipe
  gargoyle() { return pizSprite('gargoyle', 84, 90, 42, 56, 4, c0 => {
    const c = Quill.raw(c0), T = PIZ_INK.T, ink = '#2a2226', col = '#a99f90', dk = '#776d66', body = (fn, q, o) => { const P = Quill.path(fn); Quill.form(c, P, T(q), Object.assign({ seed: 5, size: [6, 15] }, o)); return P; };
    // the bracket, then the mane in curls round the face
    body(g => { g.moveTo(-26, 8); g.lineTo(26, 8); g.lineTo(20, 15); g.quadraticCurveTo(14, 26, 0, 29); g.quadraticCurveTo(-14, 26, -20, 15); g.closePath(); }, dk, { seed: 3 }); body(g => g.rect(-29, 3, 58, 7), col, { seed: 4 });
    for (let ring = 0; ring < 2; ring++) for (let i = 0; i < 13; i++) { const a = -3.6 + i / 12 * 4.1, r = ring ? 23 : 29, x = Math.cos(a) * r * 0.98, y = -12 + Math.sin(a) * r * 0.9; if (y > 5) continue; body(g => g.ellipse(x, y, 6.6 - ring, 6 - ring, a, 0, 6.3), ring ? col : dk, { seed: i + ring * 20 }); Quill.lines(c, [[x - 2.4, y + 1.4, x - 1.6, y - 2, x + 1.8, y - 2, x + 2, y + 1]], 0.9, ink, { smooth: true, wob: 0.1 }); }
    body(g => { g.moveTo(-17, -22); g.quadraticCurveTo(0, -32, 17, -22); g.quadraticCurveTo(21, -6, 13, 3); g.lineTo(-13, 3); g.quadraticCurveTo(-21, -6, -17, -22); g.closePath(); }, '#b9ae9c', { seed: 9 });
    // brows, eyes in the shade, a broad nose, cheeks
    for (const s of [-1, 1]) { c.fillStyle = '#2f2728'; c.beginPath(); c.ellipse(s * 8, -14, 4.6, 3.4, s * 0.25, 0, 6.3); c.fill(); c.fillStyle = '#e6c77a'; circleOn(c, s * 7.6, -13.6, 1.7); c.fill(); body(g => { g.moveTo(s * 2.4, -15); g.quadraticCurveTo(s * 8, -23, s * 15, -18); g.quadraticCurveTo(s * 9, -18, s * 2.4, -12.6); g.closePath(); }, col, { seed: 12 + s }); }
    body(g => { g.moveTo(-3, -15); g.lineTo(3, -15); g.quadraticCurveTo(7, -7, 5, -5); g.lineTo(-5, -5); g.quadraticCurveTo(-7, -7, -3, -15); g.closePath(); }, '#c4b9a6', { seed: 15 }); Quill.lines(c, [[-12, -8, -8, -5, -4, -4], [12, -8, 8, -5, 4, -4], [-10, 0, -13, -4], [10, 0, 13, -4]], 1.1, ink, { smooth: true, wob: 0.2 });
    // the mouth and the pipe in it
    c.fillStyle = '#241c1e'; c.beginPath(); c.ellipse(0, 1.6, 10.4, 6, 0, 0, 6.3); c.fill(); c.fillStyle = '#e3d8c2'; for (const x of [-8, 5.4]) { c.beginPath(); c.moveTo(x, -3); c.lineTo(x + 2.8, -3.4); c.lineTo(x + 1.4, 1.4); c.fill(); } body(g => { g.moveTo(-6, 0); g.lineTo(6, 0); g.lineTo(7, 7); g.lineTo(-7, 7); g.closePath(); }, '#5d5a5c', { seed: 21 }); c.fillStyle = '#1c181a'; c.beginPath(); c.ellipse(0, 7, 6.4, 2.2, 0, 0, 6.3); c.fill();
  }); },
};

// the far towns, hills and boats behind the round are inked too: thinner the farther away they stand
for (const [n, pen] of [[1, [0.5, 0.42, 0.62]], [2, [0.5, 0.5, 0.7]], [3, [0.5, 0.5, 0.72]], [4, [0.5, 0.5, 0.72]], [5, [0.42, 0.5]]]) {
  const S = SCENES['pizza' + n]; Backdrop.scene('pizza' + n + '*', Object.assign({}, S, { layers: S.layers.map((L, k) => Object.assign({}, L, { blur: 0, paint(c, w, h, R, p) { const q = Quill.wrap(c); q.pen = pen[k]; L.paint(q, w, h, R, p); } })) }));
}
