/* Pip & Bo - World 14 kit (Dec 2026): the dinosaurs, big plants and jungle backdrops that Dino Valley's levels share.
     DINO.tube(c, pts, col, o)   a rounded, shaded body part along a curve: pts [[x, y, r], ...]; o: { line, belly, n }
     DINO.bronto(c, s, o)        a long-neck, feet at 0, 0, facing right. o: { col, belly, spot, neck: [[x, y, r]...], t, mood }
     DINO.brontoHead(c, o)       its head alone, the neck joint at 0, 0
     DINO.trike(c, o)            a baby triceratops, feet at 0, 0, facing right. o: { run (phase) | null, head (tilt), mood, col }
     DINO.trikeBig(c, o)         her mother: only the front half, peeking in from the side
     DINO.ptero(c, o)            a pterodactyl, its back at 0, 0. o: { flap -1..1, col, wing }
     DINO.trunk / horsetail / cycad / bones / vines    plants and leftovers, painted once
   Scenes: 'tarjungle' (14-3). */
'use strict';

const DINO = {
  spline(pts, n) {
    const out = [], P = i => pts[clamp(i, 0, pts.length - 1)], m = pts.length - 1;
    for (let k = 0; k <= n; k++) { const u = k / n * m, i = Math.min(m - 1, Math.floor(u)), t = u - i, a = P(i - 1), b = P(i), c = P(i + 1), d = P(i + 2); out.push([0, 1, 2].map(q => 0.5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t * t + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t * t * t))); }
    return out;
  },
  // the outline of a tube, grown by g and moved by (dx, dy)
  path(c, S, g = 0, k = 1, dx = 0, dy = 0) {
    c.beginPath(); const N = S.length, nor = i => { const a = S[Math.max(0, i - 1)], b = S[Math.min(N - 1, i + 1)], x = b[0] - a[0], y = b[1] - a[1], l = Math.hypot(x, y) || 1; return [-y / l, x / l]; };
    for (let i = 0; i < N; i++) { const [nx, ny] = nor(i), r = Math.max(0.3, S[i][2] * k + g); c.lineTo(S[i][0] + nx * r + dx, S[i][1] + ny * r + dy); }
    { const e = S[N - 1], [nx, ny] = nor(N - 1), r = Math.max(0.3, e[2] * k + g), a = Math.atan2(ny, nx); c.arc(e[0] + dx, e[1] + dy, r, a, a - Math.PI, true); }
    for (let i = N - 1; i >= 0; i--) { const [nx, ny] = nor(i), r = Math.max(0.3, S[i][2] * k + g); c.lineTo(S[i][0] - nx * r + dx, S[i][1] - ny * r + dy); }
    { const e = S[0], [nx, ny] = nor(0), r = Math.max(0.3, e[2] * k + g), a = Math.atan2(-ny, -nx); c.arc(e[0] + dx, e[1] + dy, r, a, a - Math.PI, true); }
    c.closePath();
  },
  tube(c, pts, col, o = {}) {
    const S = this.spline(pts, o.n || 22), R = Math.max(...pts.map(p => p[2])), q = o.soft === undefined ? 1 : o.soft;
    if (o.line !== 0) { c.fillStyle = o.line || Brush.dark(col, 0.55); this.path(c, S, o.lw || 1.7); c.fill(); }
    c.fillStyle = Brush.dark(col, 0.26); this.path(c, S); c.fill();
    c.save(); c.clip();
    if (o.belly) { c.fillStyle = o.belly; this.path(c, S, 0, 0.75, R * 0.06, R * 0.5); c.fill(); }
    c.fillStyle = col; this.path(c, S, 0, 0.9, R * 0.12, -R * 0.17); c.fill();
    c.fillStyle = Brush.a(Brush.lite(col, 0.3), 0.55 * q); this.path(c, S, 0, 0.55, R * 0.24, -R * 0.36); c.fill();
    c.fillStyle = Brush.a('#fffbe6', 0.24 * q); this.path(c, S, 0, 0.2, R * 0.3, -R * 0.56); c.fill();
    if (o.over) o.over(c, S);
    c.restore(); return S;
  },
  spots(c, S, col, seed, n, k = 0.34) { const R = Brush.rng(seed); c.fillStyle = col; for (let i = 0; i < n; i++) { const p = S[Math.floor(R(2, S.length - 2))], r = p[2] * R(0.12, k); c.beginPath(); c.ellipse(p[0] + R(-0.5, 0.5) * p[2], p[1] - p[2] * R(0.25, 0.85), r * 1.25, r, R(-0.4, 0.4), 0, 6.3); c.fill(); } },
  eye(c, x, y, r, o = {}) { const g = o.gaze || [0.25, 0]; if (o.shut) { c.strokeStyle = '#2a1c2e'; c.lineWidth = r * 0.36; c.lineCap = 'round'; c.beginPath(); c.arc(x, y - r * 0.2, r * 0.8, 0.3, 2.84); c.stroke(); return; } c.fillStyle = 'rgba(30,16,36,0.45)'; circleOn(c, x, y, r * 1.14); c.fill(); c.fillStyle = '#fffdf4'; circleOn(c, x, y, r); c.fill(); c.fillStyle = o.iris || '#6b3f1c'; circleOn(c, x + g[0] * r * 0.4, y + g[1] * r * 0.4, r * 0.7); c.fill(); c.fillStyle = '#20131f'; circleOn(c, x + g[0] * r * 0.45, y + g[1] * r * 0.45, r * 0.48); c.fill(); c.fillStyle = '#fff'; circleOn(c, x + g[0] * r * 0.4 + r * 0.24, y - r * 0.3, r * 0.22); c.fill(); if (o.lid) { const l = o.sad ? [-0.1, -0.75] : o.sleepy ? [0.05, -0.05] : [0.62, -0.5]; c.fillStyle = o.lid; c.beginPath(); c.arc(x, y, r * 1.16, Math.PI + l[0], Math.PI * 2 + l[1]); c.closePath(); c.fill(); } },

  brontoHead(c, o = {}) {
    const col = o.col || '#5fa88a', belly = o.belly || '#cfe3b4'; // about 60 long, neck joint at 0, 0
    this.tube(c, [[-8, 6, 13], [8, -2, 15], [24, 0, 13], [40, 5, 10], [47, 7, 8]], col, { belly, n: 18 });
    c.strokeStyle = Brush.dark(col, 0.6); c.lineWidth = 1.8; c.lineCap = 'round'; c.beginPath(); c.moveTo(51, 11); c.quadraticCurveTo(34, 17 + (o.smile === false ? -3 : 1), 21, 9); c.stroke(); if (o.chew) { c.strokeStyle = '#4e8b3f'; c.lineWidth = 2; for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(48, 11); c.quadraticCurveTo(56 + i * 3, 12 + i * 4, 60 + i * 2, 20 + i * 4); c.stroke(); } }
    c.fillStyle = Brush.dark(col, 0.6); c.beginPath(); c.ellipse(46, 0, 2.2, 1.4, 0.5, 0, 6.3); c.fill(); c.fillStyle = 'rgba(255,140,120,0.3)'; c.beginPath(); c.ellipse(16, 8, 6, 3.4, 0, 0, 6.3); c.fill();
    this.eye(c, 14, -6, 6.4, { lid: Brush.dark(col, 0.18), shut: o.shut, gaze: o.gaze, iris: '#3f6b2c' });
    for (let i = 0; i < 3; i++) { c.fillStyle = Brush.dark(col, 0.3); c.beginPath(); c.moveTo(-12 + i * 9, -9 - i * 2.6); c.lineTo(-6 + i * 9, -18 - i * 2); c.lineTo(-2 + i * 9, -10 - i * 2.6); c.closePath(); c.fill(); }
  },
  bronto(c, s, o = {}) {
    // s = the height of its back; about 3.2 s long with the tail. The head is painted at the end of the neck
    const col = o.col || '#5fa88a', belly = o.belly || '#cfe3b4', k = s / 100, t = o.t || 0, neck = o.neck || [[46, -86, 22], [84, -118, 15], [106, -166, 11], [128, -206, 9.5]]; c.save(); c.scale(k, k);
    const leg = (x, far, ph) => { const w = far ? Brush.dark(col, 0.24) : col, d = o.walk ? Math.sin(t * 2 + ph) * 9 : 0; this.tube(c, [[x, -58, 17], [x + d * 0.4, -30, 13], [x + d, -6, 13.5]], w, { n: 10 }); c.fillStyle = Brush.lite(w, 0.45); for (let i = 0; i < 3; i++) { c.beginPath(); c.ellipse(x + d - 7 + i * 8, -3.4, 3.4, 3, 0, 0, 6.3); c.fill(); } };
    leg(-26, true, 1); leg(40, true, 3);
    const tail = o.tail || [[-196, -26, 2], [-150, -34, 5], [-104, -56, 12], [-66, -72, 24]];
    const S = this.tube(c, tail.concat([[-26, -74, 36], [14, -74, 37]], neck), col, { belly, n: 60, over: (q, P) => { this.spots(q, P.slice(10, 46), Brush.a(o.spot || Brush.dark(col, 0.24), 0.55), 5, 20, 0.3); } });
    leg(-40, false, 4); leg(24, false, 0);
    // plates along the back of the neck and tail
    c.fillStyle = o.crest || Brush.dark(col, 0.32); for (let i = 5; i < S.length - 3; i += 3) { const [x, y, r] = S[i], a = Math.atan2(S[i + 1][1] - S[i - 1][1], S[i + 1][0] - S[i - 1][0]) - Math.PI / 2, h = 5 + r * 0.16; c.save(); c.translate(x + Math.cos(a) * r, y + Math.sin(a) * r); c.rotate(a); c.beginPath(); c.moveTo(-2, -4); c.quadraticCurveTo(h, -3, h + 2, 0); c.quadraticCurveTo(h * 0.6, 3, -2, 4); c.closePath(); c.fill(); c.restore(); }
    const e = S[S.length - 1]; c.save(); c.translate(e[0], e[1]); c.rotate(o.headA || 0); c.scale(0.82, 0.82); this.brontoHead(c, o); c.restore(); c.restore();
  },

  trike(c, o = {}) {
    // about 112 long and 74 high; her back is at -46
    const col = o.col || '#e08a4a', dk = Brush.dark(col, 0.24), belly = '#f6dcb0', r = o.run, frill = o.frill || '#c95a44';
    const leg = (x, far, ph) => { const w = far ? Brush.dark(col, 0.3) : col, a = r == null ? 0 : Math.sin(r + ph), lift = r == null ? 0 : Math.max(0, Math.cos(r + ph)) * 7; this.tube(c, [[x, -24, 9.5], [x + a * 7, -13 - lift * 0.4, 7.4], [x + a * 13, -5.4 - lift, 7]], w, { n: 8 }); c.fillStyle = '#fff0d2'; for (let i = 0; i < 3; i++) { c.beginPath(); c.ellipse(x + a * 13 - 3 + i * 4, -2.2 - lift, 1.9, 2, 0, 0, 6.3); c.fill(); } };
    leg(-19, true, 2.2); leg(17, true, 5.2);
    this.tube(c, [[-56, -13 - (r == null ? 0 : Math.sin(r * 0.5) * 4), 1.6], [-44, -20, 5], [-28, -27, 14], [-6, -29, 18], [14, -30, 17], [28, -34, 12]], col, { belly, n: 30, over: (q, P) => { this.spots(q, P, Brush.a(dk, 0.7), 9, 13, 0.3); } });
    leg(-26, false, 0); leg(10, false, 3.14);
    c.save(); c.translate(27, -39); c.rotate(o.head || 0);
    // the frill behind her face
    c.fillStyle = Brush.dark(frill, 0.5); c.beginPath(); for (let i = 0; i <= 9; i++) { const a = -2.9 + i * 0.36, q = 27 + (i & 1 ? 0 : 3.6); c.lineTo(3 + Math.cos(a - 0.6) * q, -4 + Math.sin(a - 0.6) * q); } c.lineTo(8, 12); c.closePath(); c.fill();
    c.fillStyle = frill; c.beginPath(); c.arc(3, -4, 24.5, -3.5, -0.3); c.lineTo(8, 10); c.closePath(); c.fill(); c.fillStyle = Brush.lite(frill, 0.3); c.beginPath(); c.arc(4, -5, 18.5, -3.4, -0.45); c.lineTo(8, 8); c.closePath(); c.fill(); c.fillStyle = Brush.dark(frill, 0.1); for (let i = 0; i < 5; i++) { const a = -3.2 + i * 0.5; c.beginPath(); c.ellipse(3 + Math.cos(a) * 14.5, -4 + Math.sin(a) * 14.5, 3.4, 5, a + 1.57, 0, 6.3); c.fill(); } for (let i = 0; i < 6; i++) { const a = -3.3 + i * 0.5; c.fillStyle = '#fff0d2'; c.beginPath(); c.arc(3 + Math.cos(a) * 25.5, -4 + Math.sin(a) * 25.5, 3, 0, 6.3); c.fill(); }
    // brow horn at the back, face, beak, horns
    const horn = (x, y, a, l, w) => { c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = '#6b4632'; c.beginPath(); c.moveTo(-1, -w - 1); c.quadraticCurveTo(l * 0.6, -w, l + 2, -l * 0.18); c.quadraticCurveTo(l * 0.55, w * 0.9, -1, w + 1); c.closePath(); c.fill(); const g = c.createLinearGradient(0, 0, l, 0); g.addColorStop(0, '#d9b98a'); g.addColorStop(1, '#fffbe8'); c.fillStyle = g; c.beginPath(); c.moveTo(0, -w); c.quadraticCurveTo(l * 0.6, -w + 0.6, l, -l * 0.17); c.quadraticCurveTo(l * 0.5, w * 0.6, 0, w); c.closePath(); c.fill(); c.restore(); };
    horn(9, -14, -0.62, 20, 3);
    this.tube(c, [[4, 2, 13], [16, 3, 13.5], [27, 7, 10], [35, 11, 5.4]], col, { belly, n: 16 });
    c.fillStyle = '#6b4632'; c.beginPath(); c.moveTo(31, 1); c.quadraticCurveTo(45, 5, 41, 18); c.quadraticCurveTo(35, 18, 30, 14); c.closePath(); c.fill(); c.fillStyle = '#e3c08e'; c.beginPath(); c.moveTo(32, 2.6); c.quadraticCurveTo(43, 6, 40, 16); c.quadraticCurveTo(35, 16, 31.6, 13); c.closePath(); c.fill();
    c.strokeStyle = '#6b3524'; c.lineWidth = 1.7; c.lineCap = 'round'; c.beginPath(); if (o.mood === 'sad') { c.moveTo(33, 16); c.quadraticCurveTo(24, 11, 17, 15); } else { c.moveTo(34, 14); c.quadraticCurveTo(25, 19, 16, 13); } c.stroke();
    horn(24, -3, -1.0, 10, 3.2); horn(14, -9, -0.55, 23, 3.6);
    c.fillStyle = 'rgba(255,110,90,0.35)'; c.beginPath(); c.ellipse(15, 9.5, 4.6, 2.8, 0, 0, 6.3); c.fill();
    this.eye(c, 17.5, -1.4, 7, { lid: dk, sad: o.mood === 'sad', shut: o.mood === 'joy', iris: '#7a4a1c', gaze: o.gaze }); if (o.mood === 'sad') { c.fillStyle = '#9fe0ff'; c.beginPath(); c.ellipse(20, 8, 1.8, 2.8, 0, 0, 6.3); c.fill(); }
    c.restore();
  },
  trikeBig(c, o = {}) { c.save(); c.scale(3.1, 3.1); this.trike(c, Object.assign({ col: '#b8674a', frill: '#8f3f4f' }, o)); c.restore(); },

  ptero(c, o = {}) {
    const col = o.col || '#4fb0a8', w = o.wing || Brush.lite(col, 0.2), f = o.flap || 0, dk = Brush.dark(col, 0.5);
    const wing = (far) => { const s = far ? 0.86 : 1, y1 = -34 * f * s, y2 = (-46 * f + 8 * (1 - Math.abs(f))) * s, x0 = far ? 8 : 2; c.fillStyle = dk; const P = q => { c.beginPath(); c.moveTo(x0 + 9 + q, 0); c.quadraticCurveTo(x0 + 6, y1 * 0.7 - q, x0 - 12, y1 - q); c.quadraticCurveTo(x0 - 40, y2 - 6 * f - q, x0 - 74 * s - q, y2 + 12); c.quadraticCurveTo(x0 - 50, y2 * 0.62 + 16, x0 - 42, y2 * 0.5 + 24 + q); c.quadraticCurveTo(x0 - 30, y1 * 0.45 + 14, x0 - 22, 12 + q); c.lineTo(x0 - 6, 7 + q); c.closePath(); }; P(1.6); c.fill(); c.fillStyle = far ? Brush.dark(w, 0.28) : w; P(0); c.fill(); if (!far) { c.save(); c.clip(); c.fillStyle = Brush.a(Brush.lite(w, 0.4), 0.55); c.beginPath(); c.moveTo(x0 + 9, 0); c.quadraticCurveTo(x0 + 6, y1 * 0.7, x0 - 12, y1); c.quadraticCurveTo(x0 - 40, y2 - 6 * f, x0 - 74, y2 + 12); c.quadraticCurveTo(x0 - 36, y2 * 0.8 + 11, x0 - 6, 5); c.closePath(); c.fill(); c.strokeStyle = Brush.a(dk, 0.5); c.lineWidth = 1.2; for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(x0 - 12, y1); c.quadraticCurveTo(x0 - 26 + i * 6, y1 * 0.6 + 8, x0 - 44 + i * 14, y2 * 0.5 + 24); c.stroke(); } c.restore(); } };
    wing(true);
    this.tube(c, [[-40, 4, 1.4], [-24, 3, 6], [0, 3, 10.5], [18, 0, 7.4], [28, -7, 5]], col, { belly: '#f4e2bd', n: 20 });
    c.save(); c.translate(31, -10); c.rotate(o.head || 0); c.fillStyle = dk; c.beginPath(); c.moveTo(-4, -7); c.lineTo(-27, -20); c.lineTo(-4, 5); c.closePath(); c.fill(); c.fillStyle = '#e8743f'; c.beginPath(); c.moveTo(-3, -6); c.lineTo(-24, -18); c.lineTo(-4, 3); c.closePath(); c.fill(); this.tube(c, [[-3, 0, 6.4], [6, 0, 6.6], [13, 1, 4.6]], col, { n: 8 }); c.fillStyle = '#7a4320'; c.beginPath(); c.moveTo(11, -4.4); c.lineTo(42, 2.6); c.lineTo(11, 7.4); c.closePath(); c.fill(); c.fillStyle = '#f2a84c'; c.beginPath(); c.moveTo(11.6, -3.2); c.lineTo(39, 2.2); c.lineTo(11.6, 2); c.closePath(); c.fill(); c.fillStyle = '#d98434'; c.beginPath(); c.moveTo(11.6, 2.8); c.lineTo(34, 3.2); c.lineTo(11.6, 6.2); c.closePath(); c.fill(); this.eye(c, 5, -1.8, 3.6, { gaze: o.gaze, lid: Brush.dark(col, 0.2) }); c.restore();
    wing(false); c.strokeStyle = '#d98434'; c.lineWidth = 2.2; c.lineCap = 'round'; for (const x of [-10, -4]) { c.beginPath(); c.moveTo(x, 11); c.lineTo(x - 7, 17); c.stroke(); }
  },

  // ----- plants
  trunk(c, x, y, w, h, o = {}) {
    // a giant tree going up out of the picture: foot at (x, y), w wide, h high
    const col = o.col || '#6d4a3a', R = Brush.rng(o.seed || 1), S = [[x - w * 0.02, y - h, w * 0.4], [x + w * 0.03, y - h * 0.6, w * 0.42], [x, y - h * 0.24, w * 0.47], [x - w * 0.02, y + 6, w * 0.6]];
    for (const s of [-1, 1]) this.tube(c, [[x + s * w * 0.3, y - w * 0.95, w * 0.16], [x + s * w * 0.62, y - w * 0.32, w * 0.15], [x + s * w * 1.02, y + 4, w * 0.1]], Brush.dark(col, 0.1), { n: 12, line: Brush.dark(col, 0.6) });
    this.tube(c, S, col, { n: 26, line: Brush.dark(col, 0.6), over: (q, P) => { for (let i = 0; i < 26; i++) { const u = R(-0.9, 0.9), a = Math.floor(R(0, 18)); q.strokeStyle = R() < 0.6 ? Brush.a(Brush.dark(col, 0.5), 0.5) : Brush.a(Brush.lite(col, 0.35), 0.4); q.lineWidth = R(1.4, 3.6); q.beginPath(); for (let k = a; k < Math.min(P.length, a + R(5, 11)); k++) q.lineTo(P[k][0] + u * P[k][2] + Math.sin(k * 1.3 + i) * 2, P[k][1]); q.stroke(); } if (o.moss !== 0) for (let i = 0; i < 34; i++) { const p = P[Math.floor(R(4, P.length))], u = R(-1, 0.6); q.fillStyle = Brush.a(R.pick(o.mossCols || ['#5f9a4a', '#7fb558', '#457a3f']), 0.85); q.beginPath(); q.ellipse(p[0] + u * p[2], p[1] + R(-10, 10), R(6, 15), R(3, 7), R(-0.3, 0.3), 0, 6.3); q.fill(); } } });
    if (o.vine !== 0) { c.lineWidth = 3.4; c.strokeStyle = '#3f7a3c'; c.beginPath(); for (let i = 0; i <= 30; i++) { const u = i / 30; c.lineTo(x + Math.sin(u * 9) * w * 0.42, y - u * h); } c.stroke(); for (let i = 0; i < 26; i++) { const u = R(); Brush.leaf(c, x + Math.sin(u * 9) * w * 0.42, y - u * h, R(9, 16), R(0, 6.28), R.pick(['#5fae4c', '#7cc94e', '#3f8f3c'])); } }
  },
  horsetail(c, x, y, s, pal, seed) { const R = Brush.rng(seed || 2), P = Object.assign({ stem: '#5f9a55', ring: '#d9c98a', leaf: '#7fbf5c' }, pal); for (let k = 0; k < 4; k++) { const X = x + (k - 1.5) * s * 0.17 + R(-2, 2), h = s * R(0.62, 1), lean = R(-0.08, 0.08) * h; c.strokeStyle = Brush.dark(P.stem, 0.4); c.lineWidth = s * 0.055 + 1.6; c.lineCap = 'round'; c.beginPath(); c.moveTo(X, y); c.quadraticCurveTo(X, y - h * 0.6, X + lean, y - h); c.stroke(); c.strokeStyle = P.stem; c.lineWidth = s * 0.055; c.stroke(); for (let i = 1; i < 7; i++) { const u = i / 7, yy = y - h * u, xx = X + lean * u * u, l = s * 0.2 * (1 - u * 0.65); for (let j = -3; j <= 3; j++) if (j) { c.strokeStyle = j & 1 ? P.leaf : Brush.dark(P.leaf, 0.22); c.lineWidth = 1.7; c.beginPath(); c.moveTo(xx, yy); c.quadraticCurveTo(xx + j * l * 0.24, yy - l * 0.45, xx + j * l * 0.36, yy - l * 0.2 - Math.abs(3 - Math.abs(j)) * l * 0.28); c.stroke(); } c.fillStyle = P.ring; c.fillRect(xx - s * 0.03, yy - 1, s * 0.06, 2.2); } c.fillStyle = '#d98f4a'; c.beginPath(); c.ellipse(X + lean, y - h - s * 0.05, s * 0.035, s * 0.07, 0, 0, 6.3); c.fill(); } },
  cycad(c, x, y, s, pal, seed) { const col = '#7a5238'; for (let i = 0; i < 5; i++) { c.fillStyle = Brush.dark(col, 0.4); rrOn(c, x - s * 0.13 - 1, y - i * s * 0.085 - s * 0.1 - 1, s * 0.26 + 2, s * 0.1 + 2, 4); c.fill(); c.fillStyle = i & 1 ? col : Brush.lite(col, 0.12); rrOn(c, x - s * 0.13, y - i * s * 0.085 - s * 0.1, s * 0.26, s * 0.1, 4); c.fill(); } Brush.fern(c, x, y - s * 0.4, s * 0.85, pal || { leaf: '#5fae4c' }, seed || 1); c.fillStyle = '#e8743f'; c.beginPath(); c.ellipse(x, y - s * 0.52, s * 0.06, s * 0.11, 0, 0, 6.3); c.fill(); },
  // a rib cage and skull, half in the ground
  bones(c, x, y, s) { const w = '#efe2c4', d = '#a08c70'; const rib = (X, h, b) => { for (const [col, q] of [[d, 7], [w, 4.4]]) { c.strokeStyle = col; c.lineWidth = q * s / 100; c.lineCap = 'round'; c.beginPath(); c.moveTo(X, y + 4); c.quadraticCurveTo(X - b, y - h, X + b * 0.7, y - h * 0.98); c.stroke(); } }; for (let i = 0; i < 6; i++) rib(x - s * 0.7 + i * s * 0.22, s * (0.5 + Math.sin(i / 5 * 3.1) * 0.24), s * 0.12); for (const [col, q] of [[d, 11], [w, 7.6]]) { c.strokeStyle = col; c.lineWidth = q * s / 100; c.beginPath(); c.moveTo(x - s * 0.72, y - s * 0.46); c.quadraticCurveTo(x - s * 0.1, y - s * 0.86, x + s * 0.52, y - s * 0.42); c.stroke(); } c.save(); c.translate(x + s * 0.82, y - s * 0.12); c.scale(s / 100, s / 100); c.fillStyle = d; c.beginPath(); c.ellipse(0, -8, 27, 20, 0.1, 0, 6.3); c.fill(); c.fillStyle = w; c.beginPath(); c.ellipse(0, -9, 25, 18, 0.1, 0, 6.3); c.fill(); rrOn(c, 8, -12, 34, 17, 7); c.fill(); c.fillStyle = '#4b3a34'; circleOn(c, -3, -12, 6.4); c.fill(); c.beginPath(); c.ellipse(34, -8, 3, 2, 0, 0, 6.3); c.fill(); for (let i = 0; i < 5; i++) { c.fillStyle = w; c.beginPath(); c.moveTo(12 + i * 6, 4); c.lineTo(18 + i * 6, 4); c.lineTo(15 + i * 6, 11); c.closePath(); c.fill(); } c.restore(); },
  // a curtain of leaves and creepers along the top edge
  canopy(c, w, y, cols, seed, n = 60, len = 90) { const R = Brush.rng(seed); for (let i = 0; i < n; i++) { const x = R(0, w), r = R(26, 62), col = R.pick(cols); Brush.wrap(w, x, r, X => { c.fillStyle = Brush.dark(col, 0.2); c.beginPath(); c.ellipse(X, y - r * 0.3 + 4, r, r * 0.55, 0, 0, 6.3); c.fill(); c.fillStyle = col; c.beginPath(); c.ellipse(X + 3, y - r * 0.36, r * 0.92, r * 0.48, 0, 0, 6.3); c.fill(); }); } for (let i = 0; i < n * 0.6; i++) { const x = R(0, w), l = R(0.3, 1) * len, col = R.pick(cols); c.strokeStyle = Brush.dark(col, 0.15); c.lineWidth = R(1.6, 3.4); c.beginPath(); c.moveTo(x, y - 8); c.quadraticCurveTo(x + R(-10, 10), y + l * 0.6, x + R(-6, 6), y + l); c.stroke(); for (let k = 0; k < 5; k++) Brush.leaf(c, x + R(-4, 4), y + l * k / 5, R(8, 14), R(0.6, 2.5), Brush.lite(col, 0.15)); } },
};
POOL_KINDS.tar = { top: '#6a4a44', mid: '#33222a', deep: '#120b14', foam: '#d99a5c', drop: '#2c1c24', a: 1 };

/* ---------- 'tarjungle' (14-3): deep swamp jungle on a hazy golden evening, a volcano smoking behind the trees ---------- */
Backdrop.scene('tarjungle', {
  sky(c, w, h) { Brush.sky(c, w, h, [[0, '#1f5a68'], [0.3, '#4f9488'], [0.58, '#c9bf7c'], [0.78, '#f6cf86'], [1, '#f2b56a']], { sun: [770, 210, 40, '#ffe7a0'], seed: 9 }); },
  clouds: { n: 5, y: [70, 190], w: [120, 300], pal: { lite: '#fff0c8', mid: '#e6c896', dark: '#8fa58c' }, speed: 4, par: 0.03 },
  layers: [
    { par: 0.05, w: 1.6, blur: 0.8, paint(c, w, h, R, p) {
      Brush.range(c, w, h, { base: 392, amp: 96, n: 9, col: '#7f9f88', lite: '#a9bd94', dark: '#66877c', haze: '#d9c78c', seed: 12 });
      // the volcano
      p(w * 0.36, 260, X => { const g = c.createLinearGradient(0, 150, 0, 420); g.addColorStop(0, '#7a5a5c'); g.addColorStop(1, '#8f9580'); c.fillStyle = g; c.beginPath(); c.moveTo(X - 240, 430); c.quadraticCurveTo(X - 90, 330, X - 46, 160); c.quadraticCurveTo(X - 20, 172, X, 164); c.quadraticCurveTo(X + 24, 174, X + 44, 158); c.quadraticCurveTo(X + 96, 330, X + 250, 430); c.closePath(); c.fill(); c.save(); c.clip(); c.fillStyle = 'rgba(255,214,150,0.28)'; c.beginPath(); c.moveTo(X + 20, 150); c.lineTo(X + 60, 150); c.lineTo(X + 260, 430); c.lineTo(X + 120, 430); c.closePath(); c.fill(); for (let i = 0; i < 9; i++) { c.strokeStyle = 'rgba(70,46,60,0.28)'; c.lineWidth = 5; c.beginPath(); c.moveTo(X - 36 + i * 9, 170); c.quadraticCurveTo(X - 70 + i * 18, 300, X - 200 + i * 46, 430); c.stroke(); } c.restore(); c.strokeStyle = '#ff9a45'; c.lineWidth = 4; for (const [d, l] of [[-14, 90], [8, 130], [26, 64]]) { c.beginPath(); c.moveTo(X + d, 166); c.quadraticCurveTo(X + d * 1.5 - 5, 166 + l * 0.5, X + d * 2 + 4, 166 + l); c.stroke(); } c.fillStyle = '#ffd27a'; c.beginPath(); c.ellipse(X, 164, 40, 6, 0, 0, 6.3); c.fill(); });
    } },
    { par: 0.12, w: 1.7, blur: 0.6, paint(c, w, h, R, p) {
      const f = Brush.ridge(14, w, 372, 20, 4); for (let i = 0; i < 70; i++) { const x = R(0, w); p(x, 60, X => Brush.tree(c, X, f(x) + 10, R(50, 104), { leaf: R.pick(['#7fa582', '#8fb087', '#72997c']), trunk: '#6f8474' }, i, R.pick(['palm', 'oak', 'willow', 'poplar']))); }
      Brush.hill(c, w, h, f, { top: '#8fb287', bot: '#a7b780', rim: '#dcdc9c', seed: 3 });
    } },
    { par: 0.25, w: 1.9, blur: 0.3, tall: 200, paint(c, w, h, R, p) {
      const f = Brush.ridge(34, w, 420, 18, 3);
      for (let i = 0; i < 7; i++) { const x = (i + R(0.1, 0.9)) / 7 * w; p(x, 90, X => DINO.trunk(c, X, f(x) + 14, R(34, 54), 660, { col: R.pick(['#5f7a68', '#6b7f66', '#557465']), seed: i + 3, mossCols: ['#7fa56c', '#8fb374', '#6b9465'], vine: 0 })); }
      for (let i = 0; i < 34; i++) { const x = R(0, w); p(x, 80, X => (i % 3 ? Brush.fern(c, X, f(x) + 8, R(34, 70), { leaf: R.pick(['#6fa06a', '#7fae6c', '#5f9466']) }, i) : Brush.tree(c, X, f(x) + 8, R(110, 190), { leaf: R.pick(['#6fa06a', '#639668']), trunk: '#5c6f58' }, i, R.pick(['palm', 'palm', 'willow'])))); }
      Brush.hill(c, w, h, f, { top: '#7fa766', bot: '#5f8b5c', rim: '#d6dc8c', tex: 'grass', seed: 5 });
      DINO.canopy(c, w, -150, ['#5f8f68', '#6fa070', '#53825f'], 4, 46, 80);
    } },
    { par: 0.46, w: 2.1, tall: 260, paint(c, w, h, R, p) {
      const f = Brush.ridge(54, w, 470, 18, 3);
      for (let i = 0; i < 5; i++) { const x = (i + R(0.15, 0.85)) / 5 * w; p(x, 170, X => DINO.trunk(c, X, f(x) + 18, R(62, 96), 800, { col: R.pick(['#5a4438', '#634a3a', '#4f4038']), seed: i + 11 })); }
      for (let i = 0; i < 10; i++) { const x = (i + R(0, 0.9)) / 10 * w; p(x, 110, X => (i % 3 === 0 ? DINO.cycad(c, X, f(x) + 10, R(70, 110), { leaf: '#4f9a48' }, i + 2) : i % 3 === 1 ? DINO.horsetail(c, X, f(x) + 10, R(80, 130), { stem: '#4a8a50', leaf: '#63ab52' }, i) : Brush.tree(c, X, f(x) + 10, R(170, 230), { leaf: '#4c9a4a', trunk: '#6b4a36' }, i, 'palm'))); }
      for (let i = 0; i < 26; i++) { const x = R(0, w); p(x, 60, X => (i % 4 ? Brush.fern(c, X, f(x) + 8, R(34, 62), { leaf: R.pick(['#3f8a45', '#57a24c', '#4a9450']) }, i + 7) : Brush.mushroom(c, X, f(x) + 6, R(16, 28), { mid: '#d97a4a' }, i))); }
      Brush.hill(c, w, h, f, { top: '#5a9a48', bot: '#2f5f3c', rim: '#c5e07c', tex: 'grass', seed: 8 });
      DINO.canopy(c, w, -190, ['#2f6b41', '#3f8248', '#27583a'], 9, 54, 130);
    } },
  ],
  liveSky(t) { ctx.globalAlpha = 0.9; },
  live(t, k, at) {
    const w1 = W * 1.6, dim = DINO.shade || 0;
    // DINO.shade 0..1: under the thick leaves. The sky goes out behind a teal gloom, and shafts of light fall through it
    if (dim > 0) {
      ctx.save(); const g = ctx.createLinearGradient(0, 0, 0, H * 0.86), A = [0.97, 0.5, 0.46, 0.42][k] || 0;
      if (k) ctx.globalCompositeOperation = 'multiply'; ctx.globalAlpha = A * dim;
      for (const [u, a, b] of [[0, '#0d3440', '#2f8a92'], [0.55, '#2c7f83', '#58b8b0'], [1, '#8fd6bd', '#bdeede']]) g.addColorStop(u, k ? b : a); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      if (k === 1 || k === 3) { ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 4; i++) { const q = at(k === 1 ? 180 + i * 390 : 90 + i * 520, 0); if (!q.on && k > 3) continue; const x = q.x, wd = 46 + i % 2 * 34, sg = ctx.createLinearGradient(0, 0, 0, H * 0.84); sg.addColorStop(0, 'rgba(190,255,220,0.34)'); sg.addColorStop(1, 'rgba(190,255,220,0)'); ctx.globalAlpha = dim * (0.62 + Math.sin(t * 0.6 + i * 2) * 0.24) * (k === 1 ? 1 : 0.55); ctx.fillStyle = sg; ctx.beginPath(); ctx.moveTo(x, -10); ctx.lineTo(x + wd, -10); ctx.lineTo(x + wd * 2.3 - 190, H * 0.84); ctx.lineTo(x - 250, H * 0.84); ctx.fill(); } }
      ctx.restore();
    }
    if (k === 0) { const q = at(Math.round(w1) * 0.36, 160); if (q.on) { BackLife.smoke(t, q.x, q.y, 3.2, '96,78,84'); BackLife.smoke(t + 3, q.x - 12, q.y, 2.6, '150,120,104'); const e = DINO.erupt || 0; if (e > 0) { ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.globalAlpha = e * 0.9; const sg = ctx.createLinearGradient(0, 0, 0, H * 0.8); sg.addColorStop(0, '#6a2c4c'); sg.addColorStop(0.5, '#e0644a'); sg.addColorStop(1, '#ffa468'); ctx.fillStyle = sg; ctx.fillRect(0, 0, W, H); ctx.restore(); for (let i = 0; i < 26; i++) { const u = (t * 0.55 + i / 26) % 1, a = -1.57 + Math.sin(i * 7.3) * 0.7, v = 150 + (i * 37 % 90); ctx.fillStyle = i % 3 ? 'rgba(255,150,60,' + (1 - u) * e + ')' : 'rgba(255,226,140,' + (1 - u) * e + ')'; circle(q.x + Math.cos(a) * v * u, q.y + Math.sin(a) * v * u + 170 * u * u, 4.4 - u * 2.4); ctx.fill(); } Lumen.lamp(q.x, q.y - 20, 260, '#ff8a3c', 0.9 * e); } } BackLife.birds(t, 5, 120, 11, 'rgba(50,60,60,0.5)', 1.2); }
    if (k === 1) for (const [u, s, d] of [[0.2, 0.8, 0], [0.62, 1, 2], [0.7, 0.62, 4]]) { const q = at(Math.round(W * 1.7) * u, 386); if (!q.on) continue; const n = Math.sin(t * 0.4 + d) * 7; ctx.save(); ctx.translate(q.x, q.y); ctx.scale(q.s, q.s); DINO.bronto(ctx, 58 * s, { col: '#7f9f90', belly: '#b9c49a', spot: '#6b8a80', crest: '#6b8a80', neck: [[46, -86, 22], [84, -118, 15], [106 + n * 0.5, -166, 11], [128 + n, -206 + n * 0.6, 9.5]] }); ctx.restore(); }
  },
  front: [{ par: 1.5, w: 2.8, blur: 2.6, paint(c, w, h, R, p) { for (let i = 0; i < 5; i++) { const x = (i + R(0.2, 0.8)) / 5 * w; p(x, 130, X => { for (let k = 0; k < 7; k++) Brush.frond(c, X + (k - 3) * 6, h + 22, R(62, 108), -1.57 + (k - 3) * 0.3, R.pick(['#123f2c', '#1a4d33', '#0f3626']), i + k); }); } } }],
});
