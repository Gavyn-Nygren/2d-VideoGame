/* Pip & Bo - World 14 kit, part 2 (Dec 2026): the hunters, the egg, and the four big views that Egg Rescue, Pterodactyl
   Express and Raptor Race share. Adds to DINO (dino-kit.js):
     DINO.raptor(c, o)     a feathered raptor, feet at 0, 0, facing right, about 120 long and 78 high; her back is at -48.
                           o: { run: phase | null, crouch 0..1, leap 0..1, jaw 0..1, head: tilt, col, belly, feather, tip, stripe, mask, mood, t }
     DINO.rex(c, o)        a T. rex, feet at 0, 0, about 560 long and 320 high. o: { run, jaw, head, col, mood: 'mad' | 'sad' | 'wow', t }
     DINO.egg(c, r, o)     a big spotted egg round 0, 0, r = half its width. o: { crack 0..5, col, spot }
     DINO.nest(c, w, o)    a nest of twigs, w wide, its rim at 0, 0. o: { part: -1 back, 1 front }
     DINO.toScene(name)    change the backdrop with a soft fade: call it whenever, and DINO.fade() first thing in the draw hook
   Scenes: 'dinovalley' (morning: lakes, waterfalls and herds of long necks), 'dinocanyon' (red rock, steam and bones),
   'dinoplain' (sunset over the savanna, a volcano awake: DINO.erupt 0..1), 'dinonight' (first stars over the nests). */
'use strict';

Object.assign(DINO, {
  // where a leg's joints are: from the hip to the foot, bent like a bird's
  leg3(hx, hy, fx, fy, k) { const ax = hx + (fx - hx) * 0.66 - 11 * k, ay = hy + (fy - hy) * 0.66 + 1 * k; return [[hx, hy], [hx + (ax - hx) * 0.44 + 12 * k, hy + (ay - hy) * 0.5], [ax, ay], [fx, fy]]; },
  plume(c, x, y, len, ang, col, tip) { c.save(); c.translate(x, y); c.rotate(ang); for (const [k, q] of [[1, Brush.dark(col, 0.5)], [0.86, col]]) { c.fillStyle = q; c.beginPath(); c.moveTo(0, -len * 0.05); c.quadraticCurveTo(len * 0.5, -len * 0.2 * k, len * k, 0); c.quadraticCurveTo(len * 0.5, len * 0.2 * k, 0, len * 0.05); c.fill(); } if (tip) { c.fillStyle = tip; c.beginPath(); c.moveTo(len * 0.62, -len * 0.09); c.quadraticCurveTo(len * 0.8, -len * 0.08, len * 0.87, 0); c.quadraticCurveTo(len * 0.8, len * 0.08, len * 0.62, len * 0.09); c.quadraticCurveTo(len * 0.7, 0, len * 0.62, -len * 0.09); c.fill(); } c.restore(); },
  raptor(c, o = {}) {
    const col = o.col || '#3f8f8a', belly = o.belly || '#f1dfb4', fe = o.feather || '#e2574c', tip = o.tip || '#ffd35c', st = o.stripe || Brush.dark(col, 0.42), t = o.t || 0, r = o.run, cr = o.crouch || 0, lp = o.leap || 0, dy = cr * 12, bob = r == null ? Math.sin(t * 2.4) * 0.8 : Math.sin(r * 2) * 2.2;
    c.save(); c.translate(0, dy + bob); c.rotate((o.tilt || 0) - lp * 0.12);
    const foot = ph => (lp ? [(ph > 2 ? 23 : -1), -14 * lp - 2 - dy] : r == null ? [ph > 2 ? 11 : -5, -dy - bob] : [Math.sin(r + ph) * 27 + 3, -Math.max(0, Math.cos(r + ph)) * 19 - dy - bob]);
    const leg = (hx, far, ph) => {
      const [fx, fy] = foot(ph), L = this.leg3(hx, -33, fx, fy - 4, 1), w = far ? Brush.dark(col, 0.32) : col;
      this.tube(c, [[L[0][0], L[0][1], 11], [L[1][0], L[1][1], 8], [L[2][0], L[2][1], 4], [L[3][0], L[3][1], 3.6]], w, { n: 12 });
      c.lineCap = 'round'; for (const [W2, q] of [[5.4, Brush.dark(col, 0.62)], [2.8, far ? '#a98f5e' : '#d9b978']]) { c.strokeStyle = q; c.lineWidth = W2; c.beginPath(); c.moveTo(fx - 1, fy - 2); c.lineTo(fx + 9, fy - 1.4); c.moveTo(fx + 1, fy - 2.4); c.lineTo(fx + 6, fy - 4.4); c.stroke(); }
      c.strokeStyle = '#2a2330'; c.lineWidth = 2; c.beginPath(); c.moveTo(fx + 6, fy - 5); c.quadraticCurveTo(fx + 11, fy - 9, fx + 9.6, fy - 3.6); c.stroke();
    };
    leg(-5, true, 3.14);
    const wag = Math.sin(r == null ? t * 1.7 : r) * 3.4, ty = -40 + wag;
    // the fan at the end of the tail
    for (let i = 0; i < 5; i++) this.plume(c, -58, ty + 1, 25 - Math.abs(i - 2) * 3, 3.1416 + (i - 2) * 0.24 - wag * 0.03, i % 2 ? fe : Brush.lite(fe, 0.12), tip);
    const nk = o.neck || 0;
    this.tube(c, [[-64, ty, 1.8], [-46, -39 + wag * 0.6, 4.6], [-26, -38, 8.6], [-6, -36, 13.4], [11, -38, 12.6], [22 + nk, -47, 8.6], [29 + nk, -58, 7]], col, { belly, n: 34, over: (q, S) => { q.strokeStyle = st; q.lineCap = 'round'; for (let i = 5; i < 27; i += 3) { const [x, y, R] = S[i]; q.lineWidth = Math.max(1.2, R * 0.3); q.beginPath(); q.moveTo(x + R * 0.1, y - R); q.quadraticCurveTo(x - R * 0.35, y - R * 0.4, x + R * 0.05, y + R * 0.1); q.stroke(); } } });
    leg(-7, false, 0);
    // the arm with its feathers
    c.save(); c.translate(13, -33); c.rotate((r == null ? 0.5 + Math.sin(t * 2) * 0.06 : 0.35 + Math.sin(r) * 0.2) - lp * 1.0); for (let i = 0; i < 4; i++) this.plume(c, 1 + i * 3, 1.5, 17 - i * 2, 1.9 - i * 0.22, i % 2 ? Brush.lite(fe, 0.1) : fe, tip); this.tube(c, [[0, 0, 4.6], [8, 3, 3.4], [15, 1, 2.6]], col, { n: 8 }); c.strokeStyle = '#2a2330'; c.lineWidth = 1.7; for (const a of [-1, 0, 1]) { c.beginPath(); c.moveTo(16, 1 + a * 1.4); c.lineTo(20.4, 2 + a * 3); c.stroke(); } c.restore();
    // head
    c.save(); c.translate(30 + nk, -62); c.rotate((o.head || 0) - (r == null ? 0 : Math.sin(r * 2 + 1) * 0.04)); const j = o.jaw || 0;
    for (let i = 0; i < 5; i++) this.plume(c, -3 - i * 0.6, -4 + i * 2.6, 22 - i * 2.4, 3.55 - i * 0.3 + Math.sin(t * 5 + i) * 0.05, i % 2 ? Brush.lite(fe, 0.12) : fe, tip);
    c.save(); c.translate(2, 4); c.rotate(j * 0.5); this.tube(c, [[0, 0, 4.4], [13, 1.6, 3.4], [24, 1, 2.2]], Brush.dark(col, 0.08), { belly, n: 8 }); c.restore();
    if (j > 0.05) { c.fillStyle = '#8f2f3c'; c.beginPath(); c.moveTo(4, 3); c.lineTo(28, 3); c.lineTo(4 + Math.cos(j * 0.5) * 22, 4 + Math.sin(j * 0.5) * 22 - 1); c.closePath(); c.fill(); }
    this.tube(c, [[-5, 0, 7.6], [6, -2, 9], [18, 1, 6.6], [29, 3.6, 4.2]], col, { n: 16, over: (q, S) => { if (o.mask) { q.fillStyle = o.mask; q.beginPath(); q.ellipse(9, -2.6, 12, 4.8, 0.1, 0, 6.3); q.fill(); } } });
    if (j > 0.05) { c.fillStyle = '#fffbe8'; c.beginPath(); for (let i = 0; i < 5; i++) { const x = 11 + i * 4; c.moveTo(x, 5.2); c.lineTo(x + 1.6, 9); c.lineTo(x + 3.2, 5.6); } c.fill(); } else { c.strokeStyle = Brush.dark(col, 0.6); c.lineWidth = 1.5; c.beginPath(); c.moveTo(31, 6); c.quadraticCurveTo(18, 9 + (o.mood === 'sad' ? -4 : 1), 8, 5); c.stroke(); }
    c.fillStyle = Brush.dark(col, 0.6); circleOn(c, 28.4, 1.4, 1.1); c.fill();
    this.eye(c, 8.6, -3.4, 4.9, { lid: Brush.dark(col, 0.2), iris: o.iris || '#f0a020', shut: o.mood === 'joy', sad: o.mood === 'sad', gaze: o.gaze }); if (!o.mood || o.mood === 'fierce') { c.strokeStyle = Brush.dark(col, 0.6); c.lineWidth = 2.4; c.lineCap = 'round'; c.beginPath(); c.moveTo(3, -9.6); c.lineTo(14, -6.4); c.stroke(); }
    if (o.mood === 'dizzy') { for (let i = 0; i < 3; i++) { const a = t * 5 + i * 2.1; c.fillStyle = '#ffd35c'; circleOn(c, 8 + Math.cos(a) * 14, -15 + Math.sin(a) * 4, 2); c.fill(); } }
    c.restore(); c.restore();
  },
  rex(c, o = {}) {
    const col = o.col || '#8c4a3a', belly = '#e9c69a', st = Brush.dark(col, 0.45), r = o.run, t = o.t || 0, j = o.jaw || 0, bob = r == null ? Math.sin(t * 1.6) * 3 : Math.sin(r * 2) * 9;
    c.save(); c.translate(0, bob);
    const foot = ph => (r == null ? [ph > 2 ? 34 : -52, -bob] : [Math.sin(r + ph) * 104 - 6, -Math.max(0, Math.cos(r + ph)) * 66 - bob]);
    const leg = (hx, far, ph) => {
      const [fx, fy] = foot(ph), L = this.leg3(hx, -146, fx, fy - 15, 3.2), w = far ? Brush.dark(col, 0.32) : col;
      this.tube(c, [[L[0][0], L[0][1], 50], [L[1][0], L[1][1], 34], [L[2][0], L[2][1], 17], [L[3][0], L[3][1], 15]], w, { n: 18, lw: 3, over: far ? null : (q, S) => { q.strokeStyle = Brush.a(st, 0.7); q.lineCap = 'round'; for (let i = 1; i < 9; i += 2) { const [x, y, R] = S[i]; q.lineWidth = 7; q.beginPath(); q.moveTo(x - R, y - 8); q.quadraticCurveTo(x - R * 0.3, y + 6, x - R * 0.2, y + 16); q.stroke(); } } });
      this.tube(c, [[fx - 12, fy - 9, 9], [fx + 14, fy - 9, 11], [fx + 38, fy - 6, 7]], w, { n: 8, lw: 3 }); c.fillStyle = '#efe2c4'; for (const d of [18, 30, 42]) { c.beginPath(); c.moveTo(fx + d - 5, fy - 10); c.lineTo(fx + d + 9, fy + 0.5); c.lineTo(fx + d - 6, fy + 0.5); c.fill(); }
    };
    leg(6, true, 3.14); const wag = Math.sin(r == null ? t : r) * 14;
    const sp = this.tube(c, [[-330, -190 + wag, 3], [-250, -186 + wag * 0.6, 14], [-160, -176, 34], [-64, -176, 62], [26, -184, 68], [92, -216, 48], [128, -250, 41]], col, { belly, n: 46, lw: 3, over: (q, S) => { q.strokeStyle = Brush.a(st, 0.8); q.lineCap = 'round'; for (let i = 5; i < 42; i += 3) { const [x, y, R] = S[i]; q.lineWidth = Math.max(3, R * 0.22); q.beginPath(); q.moveTo(x + R * 0.1, y - R * 1.02); q.quadraticCurveTo(x - R * 0.4, y - R * 0.4, x + R * 0.06, y + R * 0.12); q.stroke(); } } });
    c.fillStyle = Brush.dark(st, 0.2); for (let i = 6; i < 40; i += 2.6) { const k = Math.floor(i), [x, y, R] = sp[k], n = sp[k + 1], q = Math.hypot(n[0] - x, n[1] - y) || 1, nx = (n[1] - y) / q, ny = -(n[0] - x) / q, h = 7 + R * 0.2, X = x + nx * (R - 2), Y = y + ny * (R - 2); c.beginPath(); c.moveTo(X - ny * -8, Y - nx * 8 * -1 + 2); c.lineTo(X + nx * h - 5, Y + ny * h); c.lineTo(X + ny * -9, Y + nx * 9 + 2); c.fill(); }
    leg(-26, false, 0);
    this.tube(c, [[78, -164, 13], [98, -144, 9], [112, -152 + Math.sin(t * 9) * 4, 6]], col, { n: 10, lw: 3 }); c.strokeStyle = '#efe2c4'; c.lineWidth = 4; c.lineCap = 'round'; for (const d of [-4, 4]) { c.beginPath(); c.moveTo(116, -152 + d + Math.sin(t * 9) * 4); c.lineTo(126, -147 + d + Math.sin(t * 9) * 4); c.stroke(); }
    // the head, its jaw hinged under the eye
    c.save(); c.translate(140, -262); c.rotate((o.head || 0) - j * 0.16);
    c.save(); c.translate(2, 18); c.rotate(j * 0.62); this.tube(c, [[-8, 2, 22], [40, 9, 18], [84, 8, 14], [108, 4, 9]], Brush.dark(col, 0.06), { belly, n: 16, lw: 3 }); c.fillStyle = '#fffbe8'; if (j > 0.05) for (let i = 0; i < 7; i++) { const x = 30 + i * 12; c.beginPath(); c.moveTo(x - 5, -6 + i * 0.4); c.lineTo(x, -19 + i * 0.6); c.lineTo(x + 5, -6 + i * 0.4); c.fill(); } c.restore();
    if (j > 0.05) { c.fillStyle = '#7d2532'; c.beginPath(); c.moveTo(6, 6); c.lineTo(112, 14); c.lineTo(6 + Math.cos(j * 0.62) * 104, 20 + Math.sin(j * 0.62) * 104); c.lineTo(0, 30); c.closePath(); c.fill(); c.fillStyle = '#d9606a'; c.beginPath(); c.ellipse(44, 22 + j * 20, 34, 9, j * 0.4, 0, 6.3); c.fill(); }
    this.tube(c, [[-20, 2, 34], [18, -12, 40], [66, -2, 32], [110, 6, 21]], col, { n: 22, lw: 3, over: (q, S) => { q.strokeStyle = Brush.a(st, 0.7); q.lineWidth = 7; q.lineCap = 'round'; for (let i = 2; i < 12; i += 3) { const [x, y, R] = S[i]; q.beginPath(); q.moveTo(x - R * 0.2, y - R); q.lineTo(x - R * 0.35, y - R * 0.35); q.stroke(); } } });
    c.fillStyle = '#fffbe8'; for (let i = 0; i < 8; i++) { const x = 28 + i * 11.6; c.beginPath(); c.moveTo(x - 5.4, 22 - i * 0.2); c.lineTo(x, 22 + (j > 0.05 ? 15 : 7) - (i & 1) * 3); c.lineTo(x + 5.4, 22 - i * 0.2); c.fill(); }
    c.fillStyle = Brush.dark(col, 0.6); c.beginPath(); c.ellipse(118, -4, 5, 3.4, 0.5, 0, 6.3); c.fill(); c.fillStyle = Brush.dark(col, 0.2); c.beginPath(); c.moveTo(8, -36); c.quadraticCurveTo(34, -58, 58, -30); c.lineTo(50, -20); c.quadraticCurveTo(30, -34, 12, -26); c.fill();
    this.eye(c, 34, -20, 11.5, { lid: Brush.dark(col, 0.25), iris: o.mood === 'sad' ? '#c98a3a' : '#ffb400', sad: o.mood === 'sad', gaze: o.gaze }); if (o.mood !== 'sad' && o.mood !== 'wow') { c.strokeStyle = Brush.dark(col, 0.62); c.lineWidth = 7; c.lineCap = 'round'; c.beginPath(); c.moveTo(20, -36); c.lineTo(50, -25); c.stroke(); }
    c.restore(); c.restore();
  },
  egg(c, r, o = {}) {
    const col = o.col || '#f3e3b8', sp = o.spot || '#5fa88a', R = Brush.rng(o.seed || 4), E = (k = 1) => { c.beginPath(); c.moveTo(0, -r * 1.28 * k); c.bezierCurveTo(r * 0.72 * k, -r * 1.28 * k, r * 1.02 * k, -r * 0.2 * k, r * k, r * 0.24 * k); c.bezierCurveTo(r * 0.96 * k, r * 0.92 * k, r * 0.5 * k, r * 1.16 * k, 0, r * 1.16 * k); c.bezierCurveTo(-r * 0.5 * k, r * 1.16 * k, -r * 0.96 * k, r * 0.92 * k, -r * k, r * 0.24 * k); c.bezierCurveTo(-r * 1.02 * k, -r * 0.2 * k, -r * 0.72 * k, -r * 1.28 * k, 0, -r * 1.28 * k); c.closePath(); };
    E(1.09); c.fillStyle = Brush.dark(sp, 0.62); c.fill(); E(); const g = c.createRadialGradient(r * 0.34, -r * 0.5, r * 0.08, 0, 0, r * 1.5); g.addColorStop(0, '#fffdf0'); g.addColorStop(0.34, col); g.addColorStop(0.8, Brush.dark(col, 0.24)); g.addColorStop(1, Brush.dark(col, 0.44)); c.fillStyle = g; c.fill();
    c.save(); E(); c.clip(); for (const [x, y, q] of [[-0.5, -0.45, 0.3], [0.42, -0.75, 0.2], [0.62, 0.16, 0.32], [-0.12, 0.16, 0.24], [-0.72, 0.5, 0.28], [0.16, 0.84, 0.3], [-0.2, -0.98, 0.16], [0.18, -0.34, 0.13]]) { c.fillStyle = Brush.dark(sp, 0.12); c.beginPath(); c.ellipse(x * r, y * r, q * r * 1.1, q * r * 0.9, R(0, 3), 0, 6.3); c.fill(); c.fillStyle = Brush.a(Brush.lite(sp, 0.25), 0.8); c.beginPath(); c.ellipse(x * r + r * 0.03, y * r - r * 0.04, q * r * 0.84, q * r * 0.66, 0, 0, 6.3); c.fill(); }
    c.fillStyle = 'rgba(20,16,40,0.2)'; c.beginPath(); c.ellipse(-r * 0.5, r * 0.62, r * 0.9, r * 0.7, 0.6, 0, 6.3); c.fill(); c.fillStyle = 'rgba(255,255,255,0.75)'; c.beginPath(); c.ellipse(r * 0.42, -r * 0.62, r * 0.13, r * 0.26, 0.5, 0, 6.3); c.fill();
    const K = [[[0.1, -1.2], [0.24, -0.9], [0.02, -0.72], [0.2, -0.46]], [[-0.9, -0.3], [-0.6, -0.2], [-0.52, -0.42], [-0.26, -0.22]], [[0.98, 0], [0.66, -0.1], [0.56, 0.14], [0.3, 0]], [[0.02, -0.72], [-0.24, -0.56], [-0.26, -0.22], [-0.08, 0.02], [-0.2, 0.3]], [[0.2, -0.46], [0.4, -0.22], [0.3, 0], [0.42, 0.34], [0.24, 0.6]]];
    for (const [w, q] of [[3, '#6b5230'], [1.2, '#fffbe6']]) { c.strokeStyle = q; c.lineWidth = w; c.lineJoin = c.lineCap = 'round'; for (let i = 0; i < Math.min(5, o.crack || 0); i++) { c.beginPath(); K[i].forEach(([x, y], k) => c.lineTo(x * r + (w < 2 ? 1 : 0), y * r)); c.stroke(); } } c.restore();
  },
  nest(c, w, o = {}) {
    const R = Brush.rng(9), h = w * 0.3, n = Math.round(w * 0.9), front = (o.part || 1) > 0; c.lineCap = 'round';
    if (!front) { c.fillStyle = '#3a2618'; c.beginPath(); c.ellipse(0, 2, w * 0.48, h * 0.4, 0, 0, 6.3); c.fill(); c.fillStyle = '#c9a45e'; c.beginPath(); c.ellipse(0, 7, w * 0.4, h * 0.26, 0, 0, 6.3); c.fill(); }
    else { c.fillStyle = '#4a3020'; c.beginPath(); c.moveTo(-w * 0.52, 0); c.quadraticCurveTo(0, h * 0.5, w * 0.52, 0); c.quadraticCurveTo(w * 0.44, h, 0, h * 1.04); c.quadraticCurveTo(-w * 0.44, h, -w * 0.52, 0); c.fill(); }
    for (let i = 0; i < n; i++) { const u = R(-1, 1), v = front ? R(0, 1) : 0, x = u * w * 0.5 * (1 - v * v * 0.24), y = front ? (1 - u * u) * h * 0.26 + v * h * 0.72 * (1 - u * u * 0.4) : -(1 - u * u) * h * 0.34 + R(-3, 3), a = R(-0.5, 0.5) + u * (front ? -0.5 : 0.4), l = R(0.05, 0.12) * w, q = R.pick(['#8a5f38', '#a87a48', '#6f4a2c', '#c39a5e']); for (const [W2, k] of [[w * 0.02 + 1.6, '#2f1e12'], [w * 0.02, q]]) { c.strokeStyle = k; c.lineWidth = W2; c.beginPath(); c.moveTo(x - Math.cos(a) * l, y - Math.sin(a) * l); c.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); c.stroke(); } }
    for (let i = 0; i < 9; i++) { const u = R(-0.9, 0.9); Brush.leaf(c, u * w * 0.5, front ? (1 - u * u) * h * 0.24 : -4, w * R(0.07, 0.11), R(-2.6, -0.5), R.pick(['#7cb64c', '#5a9a44', '#c9b85a'])); }
  },
  // a long neck seen far away, painted once: s = her height at the back
  farBronto(c, x, y, s, col, flip, down) { c.save(); c.translate(x, y); c.scale(flip ? -s / 100 : s / 100, s / 100); const f = Brush.lite(col, 0.16); for (const lx of [-26, 40]) this.tube(c, [[lx, -56, 17], [lx, -6, 13]], Brush.dark(col, 0.16), { n: 6, line: 0 }); this.tube(c, [[-196, -26, 2], [-104, -56, 12], [-66, -72, 24], [-26, -74, 36], [14, -74, 37]].concat(down ? [[62, -60, 22], [104, -30, 13], [136, -10, 10], [152, -6, 13], [170, -2, 8]] : [[50, -96, 21], [82, -140, 14], [104, -196, 10], [120, -222, 13], [140, -216, 8]]), col, { n: 44, line: 0, soft: 0.6, belly: f }); for (const lx of [-40, 24]) this.tube(c, [[lx, -56, 17], [lx, -6, 14]], col, { n: 6, line: 0, soft: 0.4 }); c.restore(); },
  // ----- from one backdrop to the next
  // The background painters (js/painters.js) only see how a level starts. In its hook pictures() a level names the rest: the skies
  // that come later, and moments: see(what is different in G.mst then, x, y, zoom) looks at the place round x, y as it is then
  scout(M, scenes, moments) {
    const st = G.mst, was = this.erupt; for (const n of scenes) { const S = Backdrop.get(n).S; if (S.liveSky) { ctx.save(); S.liveSky(0); ctx.restore(); } if (S.live) for (this.erupt of [0, 1]) (S.layers || []).forEach((L, k) => { ctx.save(); S.live(0, k, (x, y) => ({ x, y, s: 1, on: true })); ctx.restore(); }); }
    this.erupt = was; for (const k of DPEN.PUFFS) for (let i = 0; i < 6; i++) QWater.foam(0, 0, 9, i, DPEN[k], 1);
    moments((o, x, y, z = Cam.cfg.min) => {
      const was = Object.assign({}, st), w = W / z, h = H / z; Object.assign(st, typeof o === 'function' ? o(st) : o); Cam.z = z; Cam.x = clamp(x - w / 2, 0, Math.max(0, Cam.mapW() - w)); Cam.y = clamp(y - h / 2, 0, Math.max(0, Cam.mapH() - h));
      for (const k of ['back', 'draw', 'drawTop']) try { ctx.save(); M[k](); ctx.restore(); } catch (e) { console.warn('painter: ' + k + ': ' + e.message); } for (const k in st) if (!(k in was)) delete st[k]; Object.assign(st, was);
    });
  },
  _fade: null,
  toScene(name) { if (C.scene === name || !SCENES[name]) return; this._fade = { name, a: 1, cv: null }; },
  fade(secs = 1.3) {
    const f = this._fade; if (!f) return; if (f.lv !== undefined && f.lv !== G.level) { this._fade = null; return; } f.lv = G.level;
    if (!f.cv) { f.cv = document.createElement('canvas'); f.cv.width = canvas.width; f.cv.height = canvas.height; f.cv.getContext('2d').drawImage(canvas, 0, 0); C.scene = f.name; f.t = G.clock; return; }
    f.a = 1 - (G.clock - f.t) / secs; if (f.a <= 0) { this._fade = null; return; }
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = f.a * f.a * (3 - 2 * f.a); ctx.drawImage(f.cv, 0, 0); ctx.restore();
  },
});

/* ---------- 'dinovalley': a bright morning. Snow far off, table mountains with waterfalls, herds in the lakes ---------- */
Backdrop.scene('dinovalley', {
  sky(c, w, h) { Brush.sky(c, w, h, [[0, '#2f8fd0'], [0.34, '#74c1e6'], [0.62, '#c2e8ea'], [0.84, '#fdf1cc'], [1, '#ffe2a6']], { sun: [180, 120, 38, '#ffe493'], seed: 14 }); },
  clouds: { n: 7, y: [80, 240], w: [150, 380], pal: { lite: '#ffffff', mid: '#dcecf2', dark: '#94bcd0' }, speed: 5, par: 0.04 },
  layers: [
    { par: 0.05, w: 1.6, blur: 0.8, tall: 120, paint(c, w, h, R, p) {
      Brush.range(c, w, h, { base: 392, amp: 150, n: 9, col: '#86b4cf', lite: '#b4d6e2', dark: '#6b9cc0', haze: '#d3ebe4', snow: '#ffffff', seed: 22 });
      for (const [u, tw, th] of [[0.16, 150, 210], [0.55, 210, 250], [0.84, 120, 180]]) p(w * u, 170, X => { const top = 430 - th, g = c.createLinearGradient(X - tw / 2, 0, X + tw / 2, 0); g.addColorStop(0, '#6f9f9c'); g.addColorStop(0.6, '#9fc0a4'); g.addColorStop(1, '#c0d2a4'); c.fillStyle = g; c.beginPath(); c.moveTo(X - tw * 0.72, 440); c.lineTo(X - tw * 0.5, top + 26); c.quadraticCurveTo(X - tw * 0.46, top, X - tw * 0.3, top); c.lineTo(X + tw * 0.34, top + 4); c.quadraticCurveTo(X + tw * 0.47, top + 6, X + tw * 0.5, top + 40); c.lineTo(X + tw * 0.76, 440); c.fill(); c.strokeStyle = 'rgba(74,118,124,0.35)'; for (let i = 0; i < 16; i++) { const x = X + R(-0.5, 0.5) * tw, y = R(top + 20, 380); c.lineWidth = R(1.5, 4); c.beginPath(); c.moveTo(x, y); c.lineTo(x + R(-5, 5), y + R(20, 60)); c.stroke(); } c.fillStyle = '#8fbf7c'; c.beginPath(); c.moveTo(X - tw * 0.5, top + 24); for (let i = 0; i <= 14; i++) c.lineTo(X - tw * 0.46 + tw * 0.94 * i / 14, top - 5 + (i % 2) * 9 + (i > 12 ? 16 : 0)); c.quadraticCurveTo(X, top + 32, X - tw * 0.5, top + 24); c.fill();
        // its waterfall
        const wx = X + tw * 0.1, wg = c.createLinearGradient(0, top, 0, 440); wg.addColorStop(0, '#ffffff'); wg.addColorStop(1, 'rgba(236,250,255,0.55)'); c.fillStyle = wg; c.beginPath(); c.moveTo(wx - 5, top + 4); c.lineTo(wx + 7, top + 4); c.lineTo(wx + 13, 440); c.lineTo(wx - 11, 440); c.fill(); });
    } },
    { par: 0.12, w: 1.7, blur: 0.5, paint(c, w, h, R, p) {
      const f = Brush.ridge(24, w, 402, 16, 3); for (let i = 0; i < 60; i++) { const x = R(0, w); p(x, 60, X => Brush.tree(c, X, f(x) + 8, R(34, 76), { leaf: R.pick(['#86b98a', '#97c28a', '#74ab84']), trunk: '#8a8f74' }, i, R.pick(['palm', 'oak', 'palm']))); }
      Brush.hill(c, w, h, f, { top: '#a6cf92', bot: '#bcd894', rim: '#eef0b4', seed: 3 });
      // a lake that shines, with a herd in it
      p(w * 0.42, 320, X => { const g = c.createLinearGradient(0, 432, 0, 500); g.addColorStop(0, '#eafaf2'); g.addColorStop(1, '#7cc8d6'); c.fillStyle = g; c.beginPath(); c.ellipse(X, 462, 290, 26, 0, 0, 6.3); c.fill(); c.strokeStyle = 'rgba(255,255,255,0.8)'; c.lineWidth = 1.5; for (let i = 0; i < 18; i++) { const x = X + R(-240, 240), y = R(448, 478); c.beginPath(); c.moveTo(x, y); c.lineTo(x + R(14, 40), y); c.stroke(); } });
      for (const [u, s, fl, dn, y] of [[0.3, 66, 0, 0, 466], [0.41, 84, 1, 1, 474], [0.52, 56, 0, 0, 462], [0.84, 74, 1, 0, 424]]) p(w * u, 160, X => DINO.farBronto(c, X, y, s, '#6f9f94', fl, dn));
    } },
    { par: 0.27, w: 1.9, blur: 0.2, tall: 120, paint(c, w, h, R, p) {
      const f = Brush.ridge(34, w, 452, 20, 3);
      for (let i = 0; i < 9; i++) { const x = (i + R(0.1, 0.9)) / 9 * w; p(x, 130, X => (i % 3 === 1 ? DINO.horsetail(c, X, f(x) + 8, R(110, 170), { stem: '#6aa65e', leaf: '#8cc86a' }, i + 4) : Brush.tree(c, X, f(x) + 8, R(150, 230), { leaf: R.pick(['#6fb45c', '#7fbf62']), trunk: '#8a6a4a' }, i + 9, 'palm'))); }
      for (let i = 0; i < 30; i++) { const x = R(0, w); p(x, 70, X => (i % 4 ? Brush.fern(c, X, f(x) + 8, R(30, 62), { leaf: R.pick(['#6fb05c', '#86c06a', '#5f9f58']) }, i) : Brush.rock(c, X, f(x) + 8, R(18, 40), { mid: '#a9a48c' }, i))); }
      Brush.hill(c, w, h, f, { top: '#8cc46a', bot: '#6aa65c', rim: '#e3ee9c', tex: 'grass', seed: 5 });
    } },
    { par: 0.48, w: 2.1, tall: 160, paint(c, w, h, R, p) {
      const f = Brush.ridge(57, w, 496, 14, 3);
      for (let i = 0; i < 7; i++) { const x = (i + R(0.15, 0.85)) / 7 * w; p(x, 170, X => (i % 3 === 0 ? DINO.cycad(c, X, f(x) + 10, R(110, 150), { leaf: '#4fa04c' }, i + 2) : i % 3 === 1 ? Brush.tree(c, X, f(x) + 10, R(240, 330), { leaf: '#5aa84c', trunk: '#7a5638' }, i + 21, 'palm') : DINO.horsetail(c, X, f(x) + 10, R(150, 210), {}, i + 5))); }
      for (let i = 0; i < 26; i++) { const x = R(0, w); p(x, 70, X => (i % 5 ? Brush.fern(c, X, f(x) + 8, R(34, 66), { leaf: R.pick(['#4a9a48', '#62ae50', '#3f8a48']) }, i + 7) : Brush.rock(c, X, f(x) + 8, R(26, 50), { mid: '#8f8c7c' }, i))); }
      Brush.hill(c, w, h, f, { top: '#66ab4e', bot: '#34683f', rim: '#d3ea84', tex: 'grass', seed: 8 });
    } },
  ],
  live(t, k, at) {
    if (k === 0) { BackLife.birds(t, 5, 150, 22, 'rgba(60,84,110,0.7)', 1.7); for (const u of [0.565, 0.17, 0.85]) { const q = at(Math.round(W * 1.6) * u + 8, 440); if (q.on) BackLife.smoke(t * 0.7, q.x, q.y, 1.6, '255,255,255'); } }
    if (k === 1) for (const [u, s, d, y] of [[0.66, 78, 0, 446], [0.09, 58, 2, 430]]) { const q = at(Math.round(W * 1.7) * u, y); if (!q.on) continue; const n = Math.sin(t * 0.5 + d) * 12; ctx.save(); ctx.translate(q.x, q.y); DINO.bronto(ctx, s * q.s, { col: '#7fae96', belly: '#d9e8bc', t: t + d, neck: [[46, -86, 22], [84, -122 + n * 0.3, 15], [104 + n * 0.4, -168 + n * 0.7, 11], [124 + n, -204 + n, 9.5]] }); ctx.restore(); }
    if (k === 2) for (let i = 0; i < 3; i++) { const u = (t * 0.02 + i * 0.37) % 1, x = -120 + u * (W + 240), y = 110 + i * 46 + Math.sin(t * 0.6 + i * 2) * 14; ctx.save(); ctx.translate(x, y); const s = 0.42 + i * 0.1; ctx.scale(s, s); DINO.ptero(ctx, { flap: Math.sin(t * (2.2 + i * 0.3) + i), col: ['#5f9fae', '#c98a5a', '#7f9fc0'][i] }); ctx.restore(); }
  },
  front: [{ par: 1.5, w: 2.9, blur: 2.4, paint(c, w, h, R, p) { for (let i = 0; i < 5; i++) { const x = (i + R(0.2, 0.8)) / 5 * w; p(x, 130, X => { for (let k = 0; k < 7; k++) Brush.frond(c, X + (k - 3) * 6, h + 16, R(74, 116), -1.57 + (k - 3) * 0.3, '#2f7a40', i * 7 + k); }); } } }],
});

/* ---------- 'dinocanyon': red rock walls in hot light, arches, steam, old bones in the stone ---------- */
Backdrop.scene('dinocanyon', {
  sky(c, w, h) { Brush.sky(c, w, h, [[0, '#3f7fb0'], [0.3, '#8fb9c0'], [0.55, '#f3d9a0'], [0.8, '#f9b978'], [1, '#f09a5e']], { sun: [640, 150, 40, '#ffe3a0'], seed: 31 }); },
  clouds: { n: 5, y: [70, 190], w: [140, 330], pal: { lite: '#fff2d6', mid: '#f0cfa4', dark: '#c99a80' }, speed: 5, par: 0.03 },
  layers: [
    { par: 0.06, w: 1.6, blur: 0.9, tall: 160, paint(c, w, h, R, p) { for (let i = 0; i < 7; i++) { const x = (i + R(0.1, 0.9)) / 7 * w, tw = R(120, 240), top = R(150, 270); p(x, 200, X => DINO.mesa(c, X, 440, tw, 440 - top, '#d99a74', R.int(1, 99))); } Brush.hill(c, w, h, Brush.ridge(4, w, 420, 14, 3), { top: '#e0a67c', bot: '#e8b486', rim: '#ffdca4', seed: 3 }); } },
    { par: 0.14, w: 1.8, blur: 0.4, tall: 220, paint(c, w, h, R, p) {
      for (const [u, tw, th] of [[0.12, 230, 330], [0.4, 170, 260], [0.86, 260, 380]]) p(w * u, 220, X => DINO.mesa(c, X, 480, tw, th, '#c06f4c', Math.round(u * 100)));
      p(w * 0.62, 260, X => { // a stone arch
        c.fillStyle = '#b8653f'; c.beginPath(); c.moveTo(X - 210, 490); c.quadraticCurveTo(X - 190, 210, X - 20, 190); c.quadraticCurveTo(X + 170, 196, X + 200, 490); c.lineTo(X + 104, 490); c.quadraticCurveTo(X + 96, 300, X - 6, 290); c.quadraticCurveTo(X - 92, 300, X - 104, 490); c.closePath(); c.fill(); c.save(); c.clip(); for (let i = 0; i < 14; i++) { c.fillStyle = Brush.a(i % 2 ? '#8f4634' : '#e39a68', 0.3); c.fillRect(X - 230, 190 + i * 22 + R(-5, 5), 460, R(5, 12)); } c.fillStyle = 'rgba(255,210,150,0.35)'; c.beginPath(); c.moveTo(X - 20, 186); c.quadraticCurveTo(X + 170, 196, X + 204, 490); c.lineTo(X + 170, 490); c.quadraticCurveTo(X + 140, 236, X - 30, 212); c.fill(); c.restore(); });
      Brush.hill(c, w, h, Brush.ridge(9, w, 462, 14, 3), { top: '#cf8558', bot: '#b86a4a', rim: '#f6bc84', seed: 6 });
    } },
    { par: 0.3, w: 1.9, blur: 0.2, tall: 260, paint(c, w, h, R, p) {
      for (const [u, tw, th] of [[0.06, 190, 520], [0.34, 250, 300], [0.7, 210, 560]]) p(w * u, 240, X => { DINO.mesa(c, X, 520, tw, th, '#a34f3a', Math.round(u * 91) + 3); });
      p(w * 0.35, 160, X => { c.save(); c.globalAlpha = 0.85; DINO.bones(c, X, 420, 120); c.restore(); });
      const f = Brush.ridge(35, w, 496, 14, 3); for (let i = 0; i < 16; i++) { const x = R(0, w); p(x, 60, X => (i % 3 ? Brush.rock(c, X, f(x) + 8, R(24, 60), { mid: '#a85c42' }, i) : DINO.cycad(c, X, f(x) + 8, R(50, 80), { leaf: '#7d9a50' }, i))); }
      Brush.hill(c, w, h, f, { top: '#b0603f', bot: '#7c3a30', rim: '#f0a870', tex: 'sand', seed: 5 });
    } },
    { par: 0.5, w: 2.1, tall: 120, paint(c, w, h, R, p) {
      const f = Brush.ridge(52, w, 520, 12, 3); for (let i = 0; i < 18; i++) { const x = R(0, w); p(x, 80, X => (i % 4 === 0 ? DINO.cycad(c, X, f(x) + 10, R(80, 120), { leaf: '#6f9446' }, i + 3) : i % 4 === 1 ? Brush.fern(c, X, f(x) + 8, R(34, 56), { leaf: '#8a9a4a' }, i) : Brush.rock(c, X, f(x) + 10, R(34, 84), { mid: '#8a4636' }, i + 40))); }
      Brush.hill(c, w, h, f, { top: '#93492f', bot: '#5a2a28', rim: '#e08f58', tex: 'sand', seed: 8 });
    } },
  ],
  live(t, k, at) { if (k === 0) BackLife.birds(t, 4, 130, 18, 'rgba(90,50,50,0.6)', 1.6); if (k === 1) for (const u of [0.25, 0.52, 0.96]) { const q = at(Math.round(W * 1.8) * u, 466); if (q.on) BackLife.smoke(t + u * 9, q.x, q.y, 2.2, '255,240,220'); } if (k === 2) for (const u of [0.2, 0.52]) { const q = at(Math.round(W * 1.9) * u, 500); if (q.on) BackLife.smoke(t + u * 5, q.x, q.y, 2.8, '255,236,214'); } },
  front: [{ par: 1.5, w: 2.9, blur: 2.4, paint(c, w, h, R, p) { for (let i = 0; i < 4; i++) { const x = (i + R(0.2, 0.8)) / 4 * w; p(x, 150, X => { Brush.rock(c, X, h + 26, 90, { mid: '#5e2c2a' }, i + 2); for (let k = 0; k < 4; k++) Brush.frond(c, X + 50 + k * 6, h + 14, R(50, 80), -1.57 + (k - 1.5) * 0.4, '#4a5a34', i * 7 + k); }); } } }],
});
// a table mountain of layered rock: foot at (x, y), w wide, h high
DINO.mesa = (c, x, y, w, h, col, seed) => {
  const R = Brush.rng(seed + 3), n = 9, L = [], r = []; for (let i = 0; i <= n; i++) { const u = i / n; L.push([x - w * (0.5 + 0.1 * u) + R(-0.03, 0.03) * w - (i === n ? w * 0.08 : 0), y - h + h * u]); r.push([x + w * (0.5 + 0.1 * u) + R(-0.03, 0.03) * w + (i === n ? w * 0.08 : 0), y - h + h * u]); }
  const P = () => { c.beginPath(); c.moveTo(x - w * 0.42, y - h - R(2, 8)); for (const [a, b] of r) c.lineTo(a, b); for (const [a, b] of L.slice().reverse()) c.lineTo(a, b); c.closePath(); };
  const g = c.createLinearGradient(x - w / 2, 0, x + w / 2, 0); g.addColorStop(0, Brush.dark(col, 0.32)); g.addColorStop(0.55, col); g.addColorStop(1, Brush.mix(col, '#ffd8a0', 0.34)); c.fillStyle = g; P(); c.fill(); c.save(); c.clip();
  for (let k = y - h; k < y; k += R(12, 30)) { c.fillStyle = Brush.a(R() < 0.5 ? Brush.dark(col, 0.5) : Brush.lite(col, 0.45), R(0.12, 0.3)); c.fillRect(x - w, k, w * 2, R(3, 13)); }
  for (let i = 0; i < w / 9; i++) { const X = x + R(-0.55, 0.55) * w, Y = y - R(0.1, 1) * h; c.strokeStyle = Brush.a(Brush.dark(col, 0.6), R(0.15, 0.4)); c.lineWidth = R(1, 4); c.beginPath(); c.moveTo(X, Y); c.lineTo(X + R(-5, 5), Y + R(20, 80)); c.stroke(); }
  c.fillStyle = Brush.a('#ffe2b0', 0.5); c.fillRect(x - w, y - h - 9, w * 2, 6); c.restore();
};

/* ---------- 'dinoplain': the sun going down over tall grass, the volcano awake ---------- */
Backdrop.scene('dinoplain', {
  sky(c, w, h) { Brush.sky(c, w, h, [[0, '#33305e'], [0.3, '#8a4560'], [0.56, '#e5703f'], [0.78, '#ffb84e'], [1, '#ffe19a']], { sun: [300, 372, 62, '#fff0b0'], seed: 41, streaks: 14 }); },
  clouds: { n: 7, y: [80, 240], w: [180, 460], pal: { lite: '#ffc27a', mid: '#c9636a', dark: '#5c3a62' }, speed: 7, par: 0.03 },
  layers: [
    { par: 0.05, w: 1.6, blur: 0.7, tall: 60, paint(c, w, h, R, p) {
      Brush.range(c, w, h, { base: 420, amp: 80, n: 10, col: '#b0605c', lite: '#e08a62', dark: '#8a4a5a', haze: '#ffb868', seed: 42 });
      p(w * 0.6, 360, X => { const g = c.createLinearGradient(X - 260, 0, X + 260, 0); g.addColorStop(0, '#c4684e'); g.addColorStop(0.4, '#7c4152'); g.addColorStop(1, '#54304c'); c.fillStyle = g; c.beginPath(); c.moveTo(X - 330, 450); c.bezierCurveTo(X - 190, 400, X - 110, 230, X - 56, 158); c.lineTo(X - 20, 170); c.lineTo(X + 20, 160); c.lineTo(X + 58, 156); c.bezierCurveTo(X + 120, 240, X + 200, 400, X + 340, 450); c.fill(); for (const [a, b, q, r] of [[-20, 168, -70, 420], [24, 164, 40, 430], [40, 160, 130, 400]]) for (const [W2, col] of [[9, 'rgba(255,90,30,0.35)'], [4, '#ff7a2e'], [1.6, '#ffe08a']]) { c.strokeStyle = col; c.lineWidth = W2; c.lineCap = 'round'; c.beginPath(); c.moveTo(X + a, b); c.quadraticCurveTo(X + a + 14, (b + r) / 2 - 30, X + (a + q) / 2, (b + r) / 2); c.quadraticCurveTo(X + q + 14, r - 60, X + q, r); c.stroke(); } });
    } },
    { par: 0.13, w: 1.8, blur: 0.4, paint(c, w, h, R, p) {
      const f = Brush.ridge(44, w, 436, 12, 3); for (let i = 0; i < 26; i++) { const x = R(0, w); p(x, 70, X => Brush.tree(c, X, f(x) + 6, R(40, 86), { leaf: R.pick(['#8f5a4a', '#a3654a', '#7c4c4c']), trunk: '#5c3a44' }, i, i % 3 ? 'oak' : 'palm')); }
      for (const [u, s, fl] of [[0.2, 58, 0], [0.31, 76, 0], [0.45, 48, 0], [0.72, 66, 0]]) p(w * u, 150, X => DINO.farBronto(c, X, f(w * u) + 10, s, '#7c4a54', fl, 0));
      Brush.hill(c, w, h, f, { top: '#c07048', bot: '#d98a50', rim: '#ffd07a', tex: 'field', seed: 3 });
    } },
    { par: 0.3, w: 1.9, blur: 0.2, tall: 60, paint(c, w, h, R, p) {
      const f = Brush.ridge(45, w, 474, 14, 3); for (let i = 0; i < 8; i++) { const x = (i + R(0.1, 0.9)) / 8 * w; p(x, 130, X => DINO.umbrella(c, X, f(x) + 8, R(110, 190), i % 2 ? '#8a5a3a' : '#9c6a3c', i)); }
      Brush.hill(c, w, h, f, { top: '#c98440', bot: '#8a4a38', rim: '#ffd884', tex: 'grass', seed: 5 }); Brush.grass(c, 0, w, x => f(x) + 4, 18, ['#e0a04c', '#c9803c', '#f0bc64'], 4);
    } },
    { par: 0.52, w: 2.1, tall: 60, paint(c, w, h, R, p) {
      const f = Brush.ridge(47, w, 508, 10, 3); for (let i = 0; i < 5; i++) { const x = (i + R(0.15, 0.85)) / 5 * w; p(x, 190, X => (i % 2 ? DINO.umbrella(c, X, f(x) + 10, R(210, 280), '#6b4030', i + 9) : DINO.cycad(c, X, f(x) + 10, R(100, 140), { leaf: '#8f7a3c' }, i))); }
      Brush.hill(c, w, h, f, { top: '#a8622f', bot: '#55292c', rim: '#ffc668', tex: 'grass', seed: 8 }); Brush.grass(c, 0, w, x => f(x) + 6, 30, ['#c9803a', '#a8602f', '#e8a850'], 6);
    } },
  ],
  live(t, k, at) {
    const e = DINO.erupt || 0, w1 = Math.round(W * 1.6);
    if (k === 0) { const q = at(w1 * 0.6, 160); if (q.on) { BackLife.smoke(t, q.x, q.y, 3.6, '84,56,72'); BackLife.smoke(t + 3, q.x + 14, q.y, 3, '120,74,76'); if (e > 0) { ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 26; i++) { const u = (t * 0.7 + i * 0.618) % 1, a = -1.57 + ((i * 0.37) % 1 - 0.5) * 1.5, v = 150 + (i * 53) % 130; ctx.fillStyle = `rgba(255,${150 + (i * 31) % 90},60,${(1 - u) * e})`; circle(q.x + Math.cos(a) * v * u, q.y + Math.sin(a) * v * u + 210 * u * u, 2.4 + (i % 3) * 1.6); ctx.fill(); } const g = ctx.createRadialGradient(q.x, q.y, 4, q.x, q.y, 190); g.addColorStop(0, `rgba(255,150,60,${0.6 * e})`); g.addColorStop(1, 'rgba(255,90,40,0)'); ctx.fillStyle = g; ctx.fillRect(q.x - 190, q.y - 190, 380, 380); } } BackLife.birds(t, 6, 170, 60, 'rgba(60,26,50,0.8)', 1.8); }
    if (k === 1) for (let i = 0; i < 5; i++) { const x = ((i * 150 + t * 60 - (G.camX || 0) * 0.13) % (W + 500) + W + 500) % (W + 500) - 200; ctx.save(); ctx.translate(x, 470 + (i % 2) * 5); ctx.scale(0.3, 0.3); DINO.trike(ctx, { run: t * 11 + i * 2, col: '#8a5048', frill: '#6d3a48' }); ctx.restore(); }
  },
  front: [{ par: 1.55, w: 2.9, blur: 2.6, paint(c, w, h, R, p) { for (let i = 0; i < 6; i++) { const x = (i + R(0.1, 0.9)) / 6 * w; p(x, 130, X => { for (let k = 0; k < 16; k++) { c.strokeStyle = R.pick(['#5a2c24', '#6e3826', '#47222a']); c.lineWidth = R(3, 7); c.lineCap = 'round'; const a = R(-0.5, 0.5); c.beginPath(); c.moveTo(X + k * 7 - 56, h + 10); c.quadraticCurveTo(X + k * 7 - 56 + a * 20, h - 30, X + k * 7 - 56 + a * 70, h - R(40, 84)); c.stroke(); } }); } } }],
});
// a flat-topped tree of the plains
DINO.umbrella = (c, x, y, s, col, seed) => {
  const R = Brush.rng(seed + 5), b = R(-0.12, 0.12) * s; c.lineCap = 'round'; for (const [k, q] of [[1, '#3a2030'], [0.7, '#6b4436']]) { c.strokeStyle = q; c.lineWidth = s * 0.06 * k; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + b * 0.3, y - s * 0.4, x + b, y - s * 0.62); c.stroke(); c.lineWidth = s * 0.034 * k; for (const d of [-0.34, -0.14, 0.12, 0.36]) { c.beginPath(); c.moveTo(x + b * 0.7, y - s * 0.5); c.quadraticCurveTo(x + b + d * s * 0.5, y - s * 0.7, x + b + d * s, y - s * 0.84); c.stroke(); } }
  for (const [k, q, dy] of [[1, Brush.dark(col, 0.46), 0.02], [0.96, col, 0], [0.8, Brush.mix(col, '#ffd07a', 0.36), -0.03]]) { c.fillStyle = q; for (let i = 0; i < 9; i++) { const u = (i - 4) / 4; c.beginPath(); c.ellipse(x + b + u * s * 0.5 * k, y - s * (0.87 + dy * -1) + u * u * s * 0.05 + (i % 2) * s * 0.02, s * 0.13 * k, s * 0.062 * k, 0, 0, 6.3); c.fill(); } }
};

/* ---------- 'dinonight': the nesting hills at blue hour ---------- */
Backdrop.scene('dinonight', {
  sky(c, w, h) { Brush.sky(c, w, h, [[0, '#0b1838'], [0.36, '#1f3f6e'], [0.64, '#4a7a92'], [0.84, '#c79a86'], [1, '#f0b07c']], { stars: 170, moon: [730, 130, 52, '#fff2c8'], seed: 51 }); },
  clouds: { n: 5, y: [150, 280], w: [160, 380], pal: { lite: '#8fa8bc', mid: '#4f6c8c', dark: '#2a3f62' }, speed: 4, par: 0.03 },
  layers: [
    { par: 0.05, w: 1.6, blur: 0.7, paint(c, w, h) { Brush.range(c, w, h, { base: 410, amp: 120, n: 8, col: '#3f5f80', lite: '#6a88a0', dark: '#2f4a6c', haze: '#a08c90', seed: 52 }); } },
    { par: 0.14, w: 1.8, blur: 0.4, paint(c, w, h, R, p) { const f = Brush.ridge(54, w, 430, 24, 3); for (let i = 0; i < 36; i++) { const x = R(0, w); p(x, 70, X => Brush.tree(c, X, f(x) + 6, R(40, 96), { leaf: R.pick(['#31566a', '#3b6472', '#294a60']), trunk: '#2a3a50' }, i, i % 3 ? 'oak' : 'palm')); } for (const [u, s, fl] of [[0.3, 96, 0], [0.62, 72, 1]]) p(w * u, 190, X => DINO.farBronto(c, X, f(w * u) + 8, s, '#34586c', fl, 0)); Brush.hill(c, w, h, f, { top: '#3f6a72', bot: '#4f7a78', rim: '#8fb8a8', seed: 3 }); } },
    { par: 0.3, w: 1.9, tall: 80, paint(c, w, h, R, p) { const f = Brush.ridge(55, w, 474, 16, 3); for (let i = 0; i < 9; i++) { const x = (i + R(0.1, 0.9)) / 9 * w; p(x, 130, X => (i % 2 ? Brush.tree(c, X, f(x) + 8, R(150, 220), { leaf: '#2f5f5c', trunk: '#2c3a48' }, i, 'palm') : DINO.cycad(c, X, f(x) + 8, R(80, 120), { leaf: '#3a6e5c' }, i))); } for (let i = 0; i < 24; i++) { const x = R(0, w); p(x, 60, X => Brush.fern(c, X, f(x) + 8, R(30, 56), { leaf: R.pick(['#2f6458', '#3a7460']) }, i)); } Brush.hill(c, w, h, f, { top: '#366a5c', bot: '#1f4048', rim: '#7cc0a0', tex: 'grass', seed: 5 }); } },
    { par: 0.5, w: 2.1, paint(c, w, h, R, p) { const f = Brush.ridge(57, w, 512, 10, 3); for (let i = 0; i < 24; i++) { const x = R(0, w); p(x, 70, X => (i % 5 === 0 ? Brush.mushroom(c, X, f(x) + 8, R(20, 34), { cap: '#4fc0b0' }, i) : Brush.fern(c, X, f(x) + 8, R(36, 70), { leaf: R.pick(['#245048', '#2c5f50']) }, i + 3))); } Brush.hill(c, w, h, f, { top: '#285448', bot: '#12282e', rim: '#6cb890', tex: 'grass', seed: 8 }); } },
  ],
  live(t, k, at) { if (k === 3 || k === 2) { ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 16; i++) { const q = at(i * 127 + k * 40, 380 + (i * 53) % 110 + Math.sin(t * 0.8 + i) * 16), a = Math.max(0, Math.sin(t * 1.5 + i * 2.4)); if (!q.on || !a) continue; ctx.fillStyle = `rgba(200,255,140,${0.22 * a})`; circle(q.x, q.y, 6); ctx.fill(); ctx.fillStyle = `rgba(244,255,190,${0.9 * a})`; circle(q.x, q.y, 1.6); ctx.fill(); } } },
  front: [{ par: 1.5, w: 2.9, blur: 2.4, paint(c, w, h, R, p) { for (let i = 0; i < 5; i++) { const x = (i + R(0.2, 0.8)) / 5 * w; p(x, 130, X => { for (let k = 0; k < 7; k++) Brush.frond(c, X + (k - 3) * 6, h + 16, R(70, 110), -1.57 + (k - 3) * 0.3, '#16363a', i * 7 + k); }); } } }],
});
// (a fade that is on its way has lost the picture it fades from: the new scene just stands there)
LOST.push(() => { if (DINO._fade && DINO._fade.cv) DINO._fade = null; });
