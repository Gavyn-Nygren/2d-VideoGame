/* Pip & Bo - Level 5-3 Ice Slide: the caves and the slopes. A cave is one painted picture of clear ice (iceCavePic), made
   from its map with rounded edges, cracks, bubbles and things frozen into it; gates, buttons, posts, thin ice and the cube
   are drawn over it. A ride is painted land (js/crag.js): the slope, a bank behind it and the mountain above. */
'use strict';

const ICE_PAL = [ // each cave's ice, from its edge to deep inside
  { edge: '#c9d9f2', body: '#7c92c2', deep: '#2c3d74', lite: '#ffffff', cap: '#f4fbff', cap2: '#a9cdf0' },
  { edge: '#8fdcfb', body: '#2f82c8', deep: '#0b2f6a', lite: '#e8fbff', cap: '#f2fdff', cap2: '#8fd8f8' },
  { edge: '#9ff0e2', body: '#2a8fa4', deep: '#0a3c56', lite: '#eafff8', cap: '#f2fffb', cap2: '#92e6dc' },
  { edge: '#b9cdf2', body: '#4c67a6', deep: '#1a2656', lite: '#fff0dc', cap: '#f6faff', cap2: '#a9bfe6' },
];
const ICE_GATE = { A: '#ffcf4a', B: '#54e0b0', C: '#ff9ab0', D: '#ffcf4a' };

/* ---------- the outline of a map: rounded, a little uneven, flat where you stand ---------- */
function iceOutline(is, i0, j0, i1, j1) {
  const sol = (i, j) => i >= i0 && i < i1 && j >= j0 && j < j1 && is(i, j);
  const from = new Map(), add = (a, b, k) => { const id = a.join(); if (!from.has(id)) from.set(id, []); from.get(id).push({ a, b, k, used: false }); };
  for (let j = j0; j < j1; j++) for (let i = i0; i < i1; i++) { if (!sol(i, j)) continue; if (!sol(i, j - 1)) add([i, j], [i + 1, j], 0); if (!sol(i + 1, j)) add([i + 1, j], [i + 1, j + 1], 1); if (!sol(i, j + 1)) add([i + 1, j + 1], [i, j + 1], 2); if (!sol(i - 1, j)) add([i, j + 1], [i, j], 3); }
  const loops = [];
  for (const list of from.values()) for (const e0 of list) {
    if (e0.used) continue; const seg = []; let e = e0;
    while (e && !e.used) { e.used = true; const l = seg[seg.length - 1]; if (l && l.k === e.k) l.b = e.b; else seg.push({ a: e.a, b: e.b, k: e.k }); const next = (from.get(e.b.join()) || []).filter(q => !q.used); e = next.length > 1 ? next.find(q => q.k === (e.k + 1) % 4) || next[0] : next[0]; }
    if (seg.length > 1 && seg[0].k === seg[seg.length - 1].k) { seg[0].a = seg.pop().a; } loops.push(seg);
  }
  return loops;
}
const ICE_IN = [[0, 1], [-1, 0], [0, -1], [1, 0]]; // which way the ice lies from an edge: floor, right wall, ceiling, left wall
function icePts(seg, wob = 5, r = 8) { // the outline as points, px
  const out = [], n = seg.length;
  seg.forEach((s, q) => {
    const ax = s.a[0] * T, ay = s.a[1] * T, bx = s.b[0] * T, by = s.b[1] * T, L = Math.hypot(bx - ax, by - ay), dx = (bx - ax) / L, dy = (by - ay) / L, N = ICE_IN[s.k], rr0 = Math.min(r, L / 2), m = Math.max(1, Math.round((L - 2 * rr0) / 9));
    for (let i = 0; i <= m; i++) { const d = rr0 + (L - 2 * rr0) * i / m, x = ax + dx * d, y = ay + dy * d, e = Math.min(1, Math.min(d, L - d) / 26), w = s.k === 0 ? 0 : wob * e * (0.5 + 0.5 * Math.sin(x * 0.071 + y * 0.093 + s.k) * Math.sin(x * 0.031 - y * 0.047 + 2)); out.push([x + N[0] * w, y + N[1] * w, s.k]); }
    const z = seg[(q + 1) % n], N2 = ICE_IN[z.k], L2 = Math.hypot(z.b[0] - z.a[0], z.b[1] - z.a[1]) * T, r2 = Math.min(r, L2 / 2), px = bx - dx * rr0, py = by - dy * rr0, ex = bx + (z.b[0] - z.a[0]) * T / L2 * r2, ey = by + (z.b[1] - z.a[1]) * T / L2 * r2; for (const u of [0.25, 0.5, 0.75]) { const v = 1 - u; out.push([v * v * px + 2 * u * v * bx + u * u * ex, v * v * py + 2 * u * v * by + u * u * ey, 4]); }
  });
  return out;
}
function icePath(loops) { const P = new Path2D(); for (const l of loops) { l.forEach((p, i) => (i ? P.lineTo(p[0], p[1]) : P.moveTo(p[0], p[1]))); P.closePath(); } return P; }

/* ---------- frozen into the walls ---------- */
const ICE_FROZEN = {
  mammoth(c, s) { // facing right, feet at 0
    c.scale(s, s); const fur = '#7a5140', dk = '#4e3230', lt = '#a87858'; c.lineJoin = 'round'; c.fillStyle = dk; for (const x of [-44, 22]) { rrOn(c, x, -34, 17, 35, 6); c.fill(); }
    c.fillStyle = fur; c.beginPath(); c.moveTo(-70, -40); c.quadraticCurveTo(-74, -86, -34, -92); c.quadraticCurveTo(0, -100, 20, -94); c.quadraticCurveTo(34, -122, 58, -114); c.quadraticCurveTo(82, -106, 80, -78); c.quadraticCurveTo(78, -58, 62, -52); c.lineTo(48, -30); for (let x = 44; x > -66; x -= 11) { c.lineTo(x - 4, -16 - (x & 3)); c.lineTo(x - 9, -26); } c.closePath(); c.fill();
    for (const x of [-60, 34]) { rrOn(c, x, -32, 19, 34, 6); c.fill(); c.fillStyle = '#d8c4a8'; for (let i = 0; i < 3; i++) { circleOn(c, x + 4 + i * 5.5, 0, 2.6); c.fill(); } c.fillStyle = fur; }
    c.strokeStyle = lt; c.lineWidth = 2.4; c.lineCap = 'round'; for (let i = 0; i < 26; i++) { const x = -62 + (i * 37 % 118), y = -84 + (i * 23 % 52); c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x - 1, y + 7, x - 5, y + 11); c.stroke(); }
    c.strokeStyle = fur; c.lineWidth = 13; c.beginPath(); c.moveTo(74, -84); c.quadraticCurveTo(98, -66, 90, -36); c.quadraticCurveTo(86, -22, 98, -20); c.stroke(); c.strokeStyle = lt; c.lineWidth = 1.4; for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(84 + i * 1.4, -66 + i * 7); c.lineTo(97 - i * 0.6, -64 + i * 7); c.stroke(); }
    c.strokeStyle = '#fff0d0'; c.lineWidth = 6.5; c.beginPath(); c.moveTo(68, -62); c.quadraticCurveTo(80, -28, 116, -50); c.stroke(); c.fillStyle = dk; c.beginPath(); c.ellipse(46, -84, 11, 16, 0.3, 0, 6.3); c.fill(); c.fillStyle = '#ffffff'; circleOn(c, 66, -92, 4.6); c.fill(); c.fillStyle = '#2a1c28'; circleOn(c, 67.4, -92, 2.4); c.fill(); c.strokeStyle = dk; c.lineWidth = 3; c.beginPath(); c.moveTo(58, -101); c.lineTo(70, -99); c.stroke(); c.beginPath(); c.moveTo(-70, -70); c.quadraticCurveTo(-84, -60, -80, -42); c.stroke();
  },
  ship(c, s) { // a longship, its keel at 0
    c.scale(s, s); const w = '#8a5a3c', d = '#573628'; c.fillStyle = w; c.beginPath(); c.moveTo(-96, -40); c.quadraticCurveTo(-70, 0, 0, 0); c.quadraticCurveTo(70, 0, 96, -40); c.quadraticCurveTo(108, -62, 102, -84); c.quadraticCurveTo(116, -78, 122, -90); c.quadraticCurveTo(112, -104, 96, -96); c.quadraticCurveTo(90, -60, 72, -42); c.quadraticCurveTo(0, -24, -76, -42); c.quadraticCurveTo(-92, -60, -96, -88); c.quadraticCurveTo(-112, -90, -112, -74); c.quadraticCurveTo(-108, -56, -96, -40); c.fill();
    c.strokeStyle = d; c.lineWidth = 2; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(-84 + i * 12, -34 + i * 9); c.quadraticCurveTo(0, -18 + i * 6, 84 - i * 12, -34 + i * 9); c.stroke(); } c.fillStyle = d; c.fillRect(-3, -120, 6, 92); ['#d9564a', '#f0d9a8', '#3f8f8a', '#d9564a', '#f0d9a8', '#3f8f8a'].forEach((k, i) => { const x = -56 + i * 22; c.fillStyle = k; circleOn(c, x, -32 + Math.abs(i - 2.5) * -1.6, 9.5); c.fill(); c.fillStyle = '#e8d8b8'; circleOn(c, x, -32 + Math.abs(i - 2.5) * -1.6, 3); c.fill(); });
    for (let i = 0; i < 6; i++) { c.fillStyle = i % 2 ? '#f0e2c4' : '#c4574a'; c.fillRect(-48 + i * 16, -116, 16, 58 + (i % 3) * 5); } c.fillStyle = '#ffe9b0'; circleOn(c, 106, -93, 2.4); c.fill();
  },
  cave(c, s) { // somebody who only wanted to take a picture... of a fire, very long ago
    c.scale(s, s); c.fillStyle = '#c88f6a'; rrOn(c, -9, -20, 7, 21, 3); c.fill(); rrOn(c, 3, -20, 7, 21, 3); c.fill(); c.fillStyle = '#b3703a'; c.beginPath(); c.moveTo(-14, -52); c.lineTo(14, -52); c.lineTo(17, -18); c.lineTo(9, -13); c.lineTo(2, -18); c.lineTo(-6, -12); c.lineTo(-16, -18); c.fill(); c.fillStyle = '#5a3428'; for (const [x, y] of [[-8, -44], [6, -38], [-4, -28], [9, -26]]) { circleOn(c, x, y, 2.6); c.fill(); }
    c.strokeStyle = '#d8a07a'; c.lineWidth = 7; c.lineCap = 'round'; c.beginPath(); c.moveTo(12, -48); c.quadraticCurveTo(28, -56, 24, -76); c.moveTo(-12, -48); c.quadraticCurveTo(-24, -38, -20, -26); c.stroke(); c.fillStyle = '#d8a07a'; circleOn(c, 0, -64, 14); c.fill(); c.fillStyle = '#4a2c24'; c.beginPath(); c.arc(0, -68, 16, 3, 6.4); c.quadraticCurveTo(20, -56, 13, -52); c.quadraticCurveTo(15, -64, 8, -70); c.lineTo(-8, -70); c.quadraticCurveTo(-16, -62, -12, -52); c.quadraticCurveTo(-22, -56, -16, -70); c.fill(); c.beginPath(); c.moveTo(-10, -58); c.quadraticCurveTo(0, -38, 11, -58); c.quadraticCurveTo(0, -52, -10, -58); c.fill();
    c.fillStyle = '#ffffff'; for (const x of [-5, 6]) { circleOn(c, x, -66, 4); c.fill(); } c.fillStyle = '#2a1c28'; for (const x of [-4, 7]) { circleOn(c, x, -66, 1.9); c.fill(); } c.strokeStyle = '#2a1c28'; c.lineWidth = 2; c.beginPath(); c.arc(1, -56.5, 3, 0, 6.3); c.stroke(); c.strokeStyle = '#8a5a3c'; c.lineWidth = 6; c.beginPath(); c.moveTo(-20, -26); c.lineTo(-28, -2); c.stroke();
  },
  bones(c, s) { c.scale(s, s); c.strokeStyle = '#e8f0e8'; c.lineCap = 'round'; c.lineWidth = 4; c.beginPath(); c.moveTo(-52, 0); c.quadraticCurveTo(0, -12, 40, 0); c.stroke(); c.lineWidth = 2.6; for (let i = 0; i < 9; i++) { const x = -40 + i * 8, l = 9 + 12 * Math.sin((i + 1) / 10 * 3.14); c.beginPath(); c.moveTo(x - 4, -4 - l); c.quadraticCurveTo(x + 4, -4, x - 4, -4 + l); c.stroke(); } c.fillStyle = '#e8f0e8'; c.beginPath(); c.moveTo(38, -16); c.quadraticCurveTo(74, -8, 70, 2); c.quadraticCurveTo(66, 14, 38, 14); c.closePath(); c.fill(); c.beginPath(); c.moveTo(-52, 0); c.lineTo(-74, -17); c.lineTo(-64, 0); c.lineTo(-74, 17); c.fill(); c.fillStyle = '#12405c'; circleOn(c, 52, -5, 4.6); c.fill(); for (let i = 0; i < 4; i++) c.fillRect(56 + i * 4, 3, 1.6, 6); },
  junk(c, s) { c.scale(s, s); c.fillStyle = '#e8b83a'; c.beginPath(); c.moveTo(-26, 0); c.lineTo(20, 0); c.lineTo(24, -16); c.lineTo(-22, -26); c.fill(); c.fillStyle = '#c48a24'; for (const [x, y, r] of [[-12, -12, 4], [4, -8, 5], [14, -13, 3]]) { circleOn(c, x, y, r); c.fill(); } c.save(); c.translate(56, -8); c.rotate(-0.4); c.fillStyle = '#e8604a'; rrOn(c, -26, -7, 52, 15, 7); c.fill(); c.fillStyle = '#ffd9b8'; rrOn(c, 14, -5, 12, 11, 5); c.fill(); c.restore(); c.fillStyle = '#5fae7a'; rrOn(c, -66, -40, 18, 40, 7); c.fill(); c.fillRect(-61, -50, 8, 12); c.fillStyle = '#f4ecd8'; c.fillRect(-66, -28, 18, 14); },
};
const ICE_INSIDE = [[], [['mammoth', 4.7, 11.35, 0.86], ['ship', 25, 15.5, 1.02], ['cave', 21.2, 5.6, 0]], [['bones', 13.4, 13.3, 1], ['cave', 17.6, 14.2, 0.98], ['bones', 27, 13, 0.7], ['junk', 3.6, 14.4, 1]], [['junk', 3.1, 10.8, 0.86], ['bones', 28, 11.4, 0.9], ['cave', 26, 11.3, 0.7]]];

/* ---------- the picture of a cave ---------- */
const ICE_UP = [300, 480, 480, 480], ICE_DOWN = 560;
function iceCaveSolid(k) { // (the walls, gate frames and way out are drawn on their own)
  const D = ICE_ROOMS[k], m = D.map; return (i, j) => { if (j < 0) return k > 0; if (j >= m.length) return true; const ch = m[j][clamp(i, 0, D.w - 1)]; if (i < 0 && !k) return j > 5; if (k === 0 && j < 6) return false; return ch === '%' || ch === 'n'; };
}
LOST.push(() => { iceCavePic.keep = []; });
function iceCavePic(k) {
  const L = iceCavePic.keep || (iceCavePic.keep = []), sharp = Math.min(2.2, Math.max(1, canvas.width / W)); let q = L.find(v => v.k === k && v.sharp === sharp); if (q) return q;
  const D = ICE_ROOMS[k], m = k ? 0 : 240, w = D.w * T + m, h = ICE_UP[k] + D.h * T + ICE_DOWN, cv = L.length > 1 ? L.shift().cv : document.createElement('canvas'); cv.width = Math.ceil(w * sharp); cv.height = Math.ceil(h * sharp);
  const c = cv.getContext('2d'); c.setTransform(sharp, 0, 0, sharp, m * sharp, ICE_UP[k] * sharp); iceCavePaint(c, k, D);
  // its two sides fade into the slopes that lead in and out
  c.globalCompositeOperation = 'destination-out'; for (const [x, d] of k ? [[0, 1], [D.w * T, -1]] : [[D.w * T, -1]]) { const g = c.createLinearGradient(x, 0, x + d * 34, 0); g.addColorStop(0, '#000000'); g.addColorStop(0.2, 'rgba(0,0,0,0.9)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(Math.min(x, x + d * 34), -ICE_UP[k], 34, h); }
  q = { k, sharp, cv, w, h, x: D.x * T - m, y: D.y * T - ICE_UP[k] }; L.push(q); return q;
}
function iceCavePaint(c, k, D) {
  const P = ICE_PAL[k], R = Brush.rng(31 + k * 17), sol = iceCaveSolid(k), w = D.w * T, y0 = -ICE_UP[k], y1 = D.h * T + ICE_DOWN, loops = iceOutline(sol, k ? -3 : -12, k ? Math.floor(y0 / T) - 2 : 0, D.w + 3, Math.ceil(y1 / T) + 2).map(s => icePts(s, k ? 6 : 3)), path = icePath(loops), B = Brush;
  c.lineCap = 'round'; c.lineJoin = 'round';
  if (k) { c.save(); c.shadowColor = B.a(P.deep, 0.6); c.shadowBlur = 26 * c.getTransform().a; c.fillStyle = P.deep; c.fill(path); c.restore(); } // (its shade on the air beside it)
  c.save(); c.clip(path);
  let g = c.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, B.mix(P.body, P.deep, k ? 0.75 : 0.1)); g.addColorStop(0.45, P.body); g.addColorStop(1, P.deep); c.fillStyle = g; c.fillRect(-240, y0, w + 240, y1 - y0);
  c.globalAlpha = k ? 0.6 : 0.42; iceFacets(c, w, y0, y1, k ? 84 : 58, { deep: P.deep, mid: P.body, lite: P.lite }, R, [], false); c.globalAlpha = 1;
  // slanting sheets of light in the ice
  for (let i = 0; i < 13; i++) { const x = R(-100, w), y = R(y0, D.h * T), l = R(120, 420), a = R(0.04, 0.12); c.save(); c.translate(x, y); c.rotate(0.5 + R(-0.12, 0.12)); g = c.createLinearGradient(0, 0, 0, R(24, 70)); g.addColorStop(0, B.a(P.lite, a * 1.7)); g.addColorStop(1, B.a(P.lite, 0)); c.fillStyle = g; c.fillRect(0, 0, l, 70); c.restore(); }
  // the deep: darker away from every edge
  { const far = document.createElement('canvas'), d = 6; far.width = Math.ceil((w + 240) / d); far.height = Math.ceil((y1 - y0) / d); const e = far.getContext('2d'); e.setTransform(1 / d, 0, 0, 1 / d, 240 / d, -y0 / d); e.fillStyle = B.a(P.deep, k ? 0.86 : 0.7); e.fillRect(-240, y0, w + 240, y1 - y0); e.globalCompositeOperation = 'destination-out'; e.lineJoin = 'round'; for (const [lw, al] of [[270, 0.16], [210, 0.2], [150, 0.26], [100, 0.34], [60, 0.45], [28, 0.5]]) { e.lineWidth = lw; e.strokeStyle = 'rgba(0,0,0,' + al + ')'; e.stroke(path); } c.imageSmoothingQuality = 'high'; c.drawImage(far, -240, y0, w + 240, y1 - y0); }
  // what is frozen into it, seen through the ice
  for (const [kind, x, y, s] of ICE_INSIDE[k]) if (s) { const X = x * T, Y = y * T; g = c.createRadialGradient(X, Y - 40 * s, 10, X, Y - 40 * s, 150 * s); g.addColorStop(0, B.a(P.edge, 0.5)); g.addColorStop(0.6, B.a(P.edge, 0.2)); g.addColorStop(1, B.a(P.edge, 0)); c.fillStyle = g; c.fillRect(X - 170, Y - 200, 340, 340); c.save(); c.translate(X, Y); ICE_FROZEN[kind](c, s); c.restore(); g = c.createRadialGradient(X, Y - 40 * s, 30 * s, X, Y - 40 * s, 170 * s); g.addColorStop(0, B.a(B.mix(P.body, P.edge, 0.3), 0.36)); g.addColorStop(0.7, B.a(B.mix(P.body, P.edge, 0.2), 0.3)); g.addColorStop(1, B.a(P.body, 0)); c.fillStyle = g; c.fillRect(X - 180, Y - 220, 360, 380); for (let i = 0; i < 5; i++) { const a = X + R(-110, 90) * s, b = Y - R(10, 110) * s; c.strokeStyle = B.a('#ffffff', R(0.2, 0.5)); c.lineWidth = R(1, 3); c.beginPath(); c.moveTo(a, b); c.lineTo(a + R(16, 40), b - R(16, 44)); c.stroke(); } }
  // cracks and strings of bubbles
  for (let i = 0; i < (k ? 30 : 12); i++) { let x = R(0, w), y = R(y0 + 100, D.h * T + 200), a = R(0, 6.3); c.strokeStyle = B.a('#ffffff', R(0.12, 0.42)); c.lineWidth = R(0.7, 1.7); c.beginPath(); c.moveTo(x, y); for (let j = 0; j < R.int(3, 7); j++) { a += R(-0.7, 0.7); x += Math.cos(a) * R(9, 26); y += Math.sin(a) * R(9, 26); c.lineTo(x, y); if (R() < 0.35) { const b = a + R.sign() * R(0.5, 1); c.lineTo(x + Math.cos(b) * 12, y + Math.sin(b) * 12); c.moveTo(x, y); } } c.stroke(); }
  if (k) for (let i = 0; i < 26; i++) { const x = R(0, w), y = R(y0 + 200, D.h * T + 260), n = R.int(4, 11); for (let j = 0; j < n; j++) { const r = R(0.8, 3.2) * (1 - j / n * 0.5), X = x + Math.sin(j * 0.8 + i) * 4, Y = y - j * 8; c.strokeStyle = B.a('#ffffff', 0.4); c.lineWidth = 0.8; circleOn(c, X, Y, r); c.stroke(); c.fillStyle = B.a('#ffffff', 0.22); c.fill(); } }
  if (!k) for (let i = 0; i < 30; i++) { const x = R(0, w), y = D.h * T + R(-20, 240); Brush.rock(c, x, y, R(16, 46), { mid: B.mix(P.body, P.deep, R(0, 0.5)) }, i); }
  // a bright skin along the edge
  for (const [lw, al, col] of [[34, 0.1, P.edge], [20, 0.18, P.edge], [10, 0.32, P.edge], [4, 0.6, P.lite]]) { c.lineWidth = lw; c.strokeStyle = B.a(col, al); c.stroke(path); }
  c.restore();
  // ceilings: icicles; walls: frost
  for (const l of loops) { let run = []; const end = () => { if (run.length > 2 && k) { const x1 = run[0][0], x0 = run[run.length - 1][0], y = run[0][1], r = Math.floor(y / T); let clear = 0; while (clear < 9 && !sol(Math.floor((x0 + x1) / 2 / T), r + clear)) clear++; const at = x => { let b = run[0]; for (const p of run) if (Math.abs(p[0] - x) < Math.abs(b[0] - x)) b = p; return b[1]; }; if (x1 - x0 > 20) iceFringe(c, x0 + 6, x1 - 6, at, clear < 4 ? 13 : 34, { mid: P.edge, lite: P.lite, deep: P.deep }, R); } run = []; }; for (const p of l) { if (p[2] === 2) run.push(p); else end(); } end(); }
  // floors: a slick band of ice, or soft snow
  const cells = []; for (let j = 0; j < D.h; j++) for (let i = k ? 0 : -8; i < D.w; i++) if (sol(i, j) && !sol(i, j - 1) && !(j === 0)) cells.push([i, j, i < 1 && !k || D.map[j][i] === 'n']);
  for (const [i, j, snow] of cells) { if (snow) continue; const x = i * T, y = j * T; g = c.createLinearGradient(0, y - 1, 0, y + 13); g.addColorStop(0, P.cap); g.addColorStop(0.35, P.cap2); g.addColorStop(1, B.a(P.cap2, 0)); c.fillStyle = g; c.fillRect(x - 0.4, y - 0.6, T + 0.8, 14); c.fillStyle = '#ffffff'; c.fillRect(x - 0.4, y - 0.8, T + 0.8, 1.8); const h = hash(i + k * 40, j) >>> 0; c.fillStyle = B.a('#ffffff', 0.7); for (const [dx, l] of [[h % 17, 8], [(h >>> 5) % 22, 4]]) { c.beginPath(); c.moveTo(x + dx, y + 3); c.lineTo(x + dx + l, y + 3); c.lineTo(x + dx + l - 5, y + 9); c.lineTo(x + dx - 5, y + 9); c.fill(); } }
  for (let q = 0; q < cells.length; q++) { const [i, j, snow] = cells[q]; if (!snow || (q && cells[q - 1][2] && cells[q - 1][0] === i - 1 && cells[q - 1][1] === j)) continue; let n = 1; while (cells[q + n] && cells[q + n][2] && cells[q + n][0] === i + n && cells[q + n][1] === j) n++; iceSnowCap(c, i * T - 3, (i + n) * T + 3, j * T, R); }
  // snow blown into the corners
  for (const [i, j] of cells) for (const s of [-1, 1]) if (sol(i + s, j - 1) && (i + s >= 0 && i + s < D.w) && k) { const x = (i + (s > 0 ? 1 : 0)) * T, y = j * T; c.fillStyle = B.a(P.cap2, 0.9); c.beginPath(); c.moveTo(x + s * 2, y - 11); c.quadraticCurveTo(x - s * 3, y - 2, x - s * 17, y + 1); c.lineTo(x + s * 2, y + 2); c.fill(); c.fillStyle = '#ffffff'; c.beginPath(); c.moveTo(x + s * 2, y - 12); c.quadraticCurveTo(x - s * 1, y - 4, x - s * 15, y); c.lineTo(x + s * 2, y - 4); c.fill(); }
}
function iceSnowCap(c, x0, x1, y, R) {
  const n = Math.max(3, Math.round((x1 - x0) / 11)); for (const [col, dy, up] of [['#8fb0dc', 11, 0], ['#c4d9f2', 7.5, 1], ['#ffffff', 3.5, 2.6]]) { c.fillStyle = col; c.beginPath(); c.moveTo(x0, y + 1); for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n; c.quadraticCurveTo(x - (x1 - x0) / n * 0.5, y - up - (i % 2 ? 1.4 : 0.4), x, y - up * 0.7); } for (let i = n; i > 0; i--) { const x = x0 + (x1 - x0) * i / n, w = (x1 - x0) / n; c.quadraticCurveTo(x - w * 0.5, y + dy + 4 + (hash(i, Math.round(x0)) >>> 0) % 5, x - w, y + dy * 0.6); } c.closePath(); c.fill(); }
  for (let i = 0; i < (x1 - x0) / 7; i++) { c.fillStyle = i % 2 ? 'rgba(120,160,215,0.5)' : '#ffffff'; circleOn(c, R(x0, x1), y + R(1, 8), R(0.6, 1.3)); c.fill(); }
}

/* ---------- the slopes ---------- */
const ICE_GROUND = [ // what a ride is made of: the slope, the bank behind it, the mountain above
  { col: '#7389b8', deep: '#26356c', stone: '#9fb2d6', rim: '#fff2e4', top: '#fbfdff', top2: '#b9d2f2', cover: 13 }, { col: '#2f82c8', deep: '#0b2f6a', stone: '#6cc0ec', rim: '#dff8ff', top: '#effcff', top2: '#8fd8f8', cover: 9 },
  { col: '#4a66b8', deep: '#161f56', stone: '#8fa8e6', rim: '#e4eeff', top: '#f0f6ff', top2: '#a4c0f4', cover: 9 }, { col: '#4c64a0', deep: '#141d4a', stone: '#8399cc', rim: '#dff4f4', top: '#eef8ff', top2: '#9cc4e4', cover: 12 },
];
function iceLand(k) {
  const L = iceLand.keep || (iceLand.keep = []); if (L[k]) return L[k]; const R = ICE_RIDES[k], G0 = ICE_GROUND[k], line = (c, d) => { const P = [], n = Math.max(2, Math.round((c.x1 - c.x0) / 24)); for (let i = 0; i <= n; i++) { const x = c.x0 + (c.x1 - c.x0) * i / n; P.push([x, iceCurve(c, x) + (d ? d(x) : 0)]); } if (R.lake && c.x1 > R.x1 - 1) for (let x = 24; x <= 900; x += 24) P.push([c.x1 + x, iceCurve(c, c.x1) + (d ? d(c.x1 + x) : 0)]); return P; }; // (the lake goes on past the camp)
 
  // (where a bridge of ice crosses a crevasse there is no land)
  const cut = (P, m = 8) => { const out = []; let run = []; for (const p of P) { if (R.slabs.some(s => p[0] > s.x0 - m && p[0] < s.x1 + m)) { if (run.length > 1) out.push(run); run = []; } else run.push(p); } if (run.length > 1) out.push(run); return out; };
  // where the land ends over a gap: a broken cliff, not a straight cut
  const cliff = P => { const F = P[0], E = P[P.length - 1], n = 13, side = (x, y, s) => { const Q = []; for (let i = 1; i <= n; i++) { const h = (hash(Math.round(x) + i * 7, k * 5 + i) >>> 0) % 100 / 100; Q.push([x - s * (i % 2 ? 2 + 10 * h + i * 2.2 : 13 + 17 * h + i * 2.2), y + 16 + i * 46 + 16 * h]); } return Q; };
    return [...(F[0] > R.land[0].x0 + 2 ? side(F[0], F[1], -1).reverse() : []), ...P, ...(E[0] < R.x1 - 2 ? side(E[0], E[1], 1) : [])]; };
  const out = k === 0 ? 'snow' : k === 3 ? 'dusk' : '', bankCol = { col: Brush.mix(G0.col, G0.deep, 0.34), deep: G0.deep, stone: Brush.mix(G0.stone, G0.col, 0.5), rim: Brush.mix(G0.rim, G0.col, 0.4), top: Brush.mix(G0.top, G0.top2, 0.6), top2: Brush.mix(G0.top2, G0.col, 0.45), cover: G0.cover };
  const bank = c => line(c, x => -24 - 20 * Math.sin(x * 0.0072 + k) - 11 * Math.sin(x * 0.019)), trim = c => { const a = c.x0 + (c === R.land[0] ? 0 : 26), b = c.x1 - (c === R.land[R.land.length - 1] ? 0 : 26); return bank(c).filter(p => p[0] >= a && (p[0] <= b || b >= R.x1 - 1)); };
  const inside = x => (k === 0 ? x > R.mouth - 80 : k === 3 ? x < R.mouth + 80 : true), pines = { leaf: k === 3 ? '#23506a' : '#3a7180', snow: k === 3 ? '#d8ecf8' : '#ffffff', shade: k === 3 ? '#86acd0' : '#a6c0e6', trunk: '#4a3c4c' }, gems = ['#8fe0ff', '#7fc8f4', '#ff9aa8', '#ffcb7a', '#8ff0cc', '#ffe48f'];
  const grow = [{ every: out ? 74 : 9e9, up: 0.55, box: 190, s: [80, 178], paint(c, s, r, q) { if (inside(q.x)) iceCrystals(c, 0, 4, s * 0.45, gems[0], r, 4); else { c.rotate(-q.a); icePine(c, 0, 8, s, Math.round(q.x), pines); } } }, { every: out ? 210 : 96, up: 0.55, box: 90, s: [26, 74], paint(c, s, r, q) { if (inside(q.x)) iceCrystals(c, 0, 5, s, k === 2 ? r.pick(gems) : gems[r.int(0, 1)], r, 3 + r.int(0, 2)); else { Brush.rock(c, 0, 5, s * 0.6, { mid: '#7f8fb6' }, Math.round(q.x)); c.fillStyle = '#ffffff'; c.beginPath(); c.ellipse(0, -s * 0.34, s * 0.24, s * 0.08, 0, 0, 6.3); c.fill(); } } }];
  const q = L[k] = { land: Crag.make({ key: 'iceL' + k, floors: R.land.flatMap(c => cut(line(c))).map(cliff), wob: 0, step: 16, zoom: 1.05, pal: (x, y) => (R.lake && x > R.x1 - 1600 ? { col: '#3f8fc0', deep: '#0e2f66', stone: '#7cc8e4', rim: '#eafff8', top: '#e4fbff', top2: '#8fd8ee', cover: 7 } : G0), seed: 5 + k }), bank: Crag.make({ key: 'iceB' + k, floors: R.land.flatMap(c => cut(trim(c), 64)).filter(p => p.length > 2).map(cliff), wob: 4, step: 20, zoom: 1, pal: () => bankCol, grow, seed: 9 + k }) };
  if (R.roof) q.roof = Crag.make({ key: 'iceR' + k, roofs: [R.roof], wob: 9, step: 20, zoom: 1, pal: () => ({ ...bankCol, col: Brush.mix(G0.col, G0.deep, 0.2), stone: G0.stone, rim: G0.rim, top: '' }), seed: 13 + k, grow: [{ every: 30, up: -0.4, box: 90, s: [16, 62], paint(c, s, r) { iceFringe(c, -9, 10, () => 0, s * -0.9 + s * 1.8, { mid: G0.top2, lite: '#eafaff', deep: G0.deep }, r); } }, { every: 260, up: -0.4, box: 90, s: [40, 80], paint(c, s, r) { iceCrystals(c, 0, 4, s, k === 2 ? r.pick(gems) : gems[r.int(0, 1)], r, 4, 1); } }] });
  return q;
}
// the packed ice you slide on: a shining track along the slope
// where a ride goes into the mountain or comes out of it: the ragged end of the far wall
function iceMouth(k) {
  const R = ICE_RIDES[k], x = R.mouth, V = Cam.view(); if (!x || x < V.x - 160 || x > V.x + V.w + 160) return; const y1 = rideCurveY(k, x) + 30, y0 = y1 - 330, s = k ? -1 : 1, G0 = ICE_GROUND[k]; // s: which way the inside lies
  blitSprite(artSprite('iceMouth' + k, 240, 400, 120, 360, c => {
    const R2 = Brush.rng(5 + k), P = [], Q = []; for (let i = 0; i <= 12; i++) { const u = i / 12; P.push([-s * (16 + R2(0, 22) + 18 * Math.abs(u - 0.5) * 2), -340 + 370 * u]); Q.push([s * (34 + R2(0, 34) + 40 * Math.pow(Math.abs(u - 0.5) * 2, 2)), -340 + 370 * u]); }
    const path = (A, B) => { c.beginPath(); A.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); B.slice().reverse().forEach(p => c.lineTo(p[0], p[1])); c.closePath(); }; const g = c.createLinearGradient(-s * 40, 0, s * 90, 0); g.addColorStop(0, G0.stone); g.addColorStop(0.35, G0.col); g.addColorStop(1, G0.deep); path(P, Q); c.fillStyle = g; c.fill(); c.save(); c.clip(); for (let i = 0; i < 16; i++) { const y = -330 + i * 23; c.fillStyle = Brush.a(i % 2 ? G0.rim : G0.deep, 0.16); c.beginPath(); c.moveTo(-s * 50, y); c.lineTo(s * R2(0, 60), y + R2(-14, 14)); c.lineTo(-s * 30, y + R2(14, 34)); c.fill(); } c.restore();
    c.strokeStyle = Brush.a(G0.rim, 0.85); c.lineWidth = 3; c.lineJoin = 'round'; c.beginPath(); P.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.stroke(); for (let i = 1; i < 12; i += 2) { c.fillStyle = '#ffffff'; c.beginPath(); c.ellipse(P[i][0] + s * 9, P[i][1], 14, 5, s * 0.2, 0, 6.3); c.fill(); }
  }, 1.6), x, y1);
}
function iceTrack(c, x0, x1, R) {
  const V = Cam.view(), a = Math.max(c.x0, V.x - 20, x0), b = Math.min(c.x1, V.x + V.w + 20, x1); if (b <= a) return; const P = []; for (let x = a; x < b; x += 14) P.push([x, iceCurve(c, x)]); P.push([b, iceCurve(c, b)]);
  const st = (dy, lw, col) => { ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.beginPath(); P.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1] + dy) : ctx.moveTo(p[0], p[1] + dy))); ctx.stroke(); }; ctx.lineCap = 'butt'; ctx.lineJoin = 'round'; st(4, 8, 'rgba(120,200,240,0.55)'); st(1.6, 4, '#c8f0ff'); st(0.2, 1.8, '#ffffff');
  ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 1.6; ctx.lineCap = 'round'; for (let x = Math.ceil(a / 46) * 46; x < b - 14; x += 46) { const h = hash(x, 3) >>> 0, l = 8 + h % 16, y = iceCurve(c, x), y2 = iceCurve(c, x + l); ctx.beginPath(); ctx.moveTo(x, y + 5); ctx.lineTo(x + l, y2 + 5); ctx.stroke(); }
}
// Pip's and Bo's own pipes of ice
function iceRails(R) {
  const V = Cam.view(); for (const r of R.rails) { const c = r.c; if (c.x1 < V.x - 40 || c.x0 > V.x + V.w + 40) continue; const a = Math.max(c.x0, V.x - 30), b = Math.min(c.x1, V.x + V.w + 30), col = PCOL[r.who], P = []; for (let x = a; x < b; x += 14) P.push([x, iceCurve(c, x)]); P.push([b, iceCurve(c, b)]);
    // poles of ice down into the dark
    for (let x = Math.ceil(a / 190) * 190; x < b; x += 190) { const y = iceCurve(c, x) + 12, g = ctx.createLinearGradient(0, y, 0, y + 330); g.addColorStop(0, Brush.a('#a9d4ff', 0.85)); g.addColorStop(1, Brush.a('#33509c', 0)); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x - 7, y); ctx.lineTo(x + 7, y); ctx.lineTo(x + 13, y + 330); ctx.lineTo(x - 13, y + 330); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.fillRect(x - 4, y, 2, 150); }
    const st = (dy, lw, k) => { ctx.strokeStyle = k; ctx.lineWidth = lw; ctx.beginPath(); P.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1] + dy) : ctx.moveTo(p[0], p[1] + dy))); ctx.stroke(); }; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; st(11, 26, 'rgba(20,28,80,0.5)'); st(9, 21, Brush.dark(col, 0.5)); st(8, 16, Brush.mix(col, '#dff2ff', 0.24)); st(12, 7, Brush.a(Brush.dark(col, 0.3), 0.8)); st(4, 5, Brush.mix(col, '#ffffff', 0.62)); st(0.6, 2.4, '#ffffff');
    for (let x = Math.ceil(a / 120) * 120; x < b; x += 120) { const y = iceCurve(c, x), s = (iceCurve(c, x + 4) - y) / 4; ctx.save(); ctx.translate(x, y + 9); ctx.rotate(Math.atan(s)); ctx.fillStyle = Brush.mix(col, '#ffffff', 0.35); rr(-4, -10, 8, 21, 3); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,0.7)'; ctx.fillRect(-2.6, -9, 1.6, 17); ctx.restore(); }
  }
}
function iceRideIn(k) { const V = Cam.view(), R = ICE_RIDES[k]; return !!R && R.x0 - 60 < V.x + V.w && R.x1 + 60 > V.x; }
const iceHides = D => [D.x * T + (D.x > 6 ? 34 : -400), (D.x + D.w) * T - 34]; // (from where to where a cave's picture hides all behind it)
function iceOutsideCaves(fn) { // draw fn only where no cave picture is
  const V = Cam.view(); if (ICE_ROOMS.some(D => { const [a, b] = iceHides(D); return a < V.x - 9 && b > V.x + V.w + 9; })) return; ctx.save(); ctx.beginPath(); ctx.rect(V.x - 9, V.y - 9, V.w + 18, V.h + 18); for (const D of ICE_ROOMS) { const [a, b] = iceHides(D); if (b < V.x || a > V.x + V.w) continue; ctx.rect(a, V.y - 9, b - a, V.h + 18); } ctx.clip('evenodd'); fn(); ctx.restore();
}
// the pieces of the land in view. (Not Crag's own draw: three of them lie over each other here, so pieces with nothing in
// them and pieces behind a cave are left out, and only what comes next on the way down is painted ahead)
const ICE_BARE = new Set();
function icePieces(L, R) {
  const V = Cam.view(), CH = Crag.CH, want = Math.min(2.6, Math.max(1, canvas.width / W * (L.o.zoom || 1))), sharp = Math.ceil(want * 4) / 4, x0 = Math.floor(V.x / CH), x1 = Math.floor((V.x + V.w) / CH), y0 = Math.floor(V.y / CH), y1 = Math.floor((V.y + V.h) / CH), H2 = ICE_ROOMS.map(iceHides); let made = 0;
  const get = (x, y, ahead) => { const id = L.id(x, y, sharp); if (ICE_BARE.has(id) || (x + 1) * CH < R.x0 - 60 || x * CH > R.x1 + (R.lake ? 900 : 60) || H2.some(([a, b]) => a <= x * CH && b >= (x + 1) * CH)) return null; const q = L.piece(x, y, sharp, ahead); if (q.steps) return null; if (q.fresh) { q.fresh = false; made++; } if (q.empty) { ICE_BARE.add(id); Crag.cache.delete(id); return null; } return q; };
  ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'low'; for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const q = get(x, y); if (q) ctx.drawImage(q.cv, x * CH - 1, y * CH - 1, CH + 2, CH + 2); }
  if (!made && !Crag.busy()) for (let y = y0; y <= y1 + 1 && !Crag.job; y++) if (!Crag.cache.has(L.id(x1 + 1, y, sharp))) get(x1 + 1, y, true);
}
function iceWaterDraw(x, y, w, h, col = ['#5fc4dc', '#1f6c9c', '#0b2f66']) { // still, dark water with a lit line
  const t = G.clock, g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, Brush.a(col[0], 0.95)); g.addColorStop(0.25, Brush.a(col[1], 0.95)); g.addColorStop(1, col[2]); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x, y + h); for (let i = 0; i <= w; i += 10) ctx.lineTo(x + Math.min(i, w), y + Math.sin(i * 0.06 + t * 2) * 1.4 + Math.sin(i * 0.021 - t * 1.3) * 1.6); ctx.lineTo(x + w, y); ctx.lineTo(x + w, y + h); ctx.fill(); ctx.strokeStyle = 'rgba(235,255,255,0.85)'; ctx.lineWidth = 1.8; ctx.beginPath(); for (let i = 0; i <= w; i += 10) ctx.lineTo(x + Math.min(i, w), y + Math.sin(i * 0.06 + t * 2) * 1.4 + Math.sin(i * 0.021 - t * 1.3) * 1.6); ctx.stroke(); for (let i = 0; i < w / 60; i++) { ctx.fillStyle = 'rgba(200,245,255,' + (0.14 + 0.12 * Math.sin(t * 1.4 + i)).toFixed(2) + ')'; ctx.fillRect(x + ((i * 67 + t * 6) % Math.max(1, w - 30)), y + 9 + (i * 13) % 26, 26, 2); }
}

/* ---------- moving parts of a cave ---------- */
function iceGateDraw(L, ch) { // a grille of icicles in its colour, pulled up out of the way
  const sw = L.sw[ch], V = Cam.view(), t0 = sw.tiles[0], x = t0.x * T, ys = sw.tiles.map(t => t.y), y0 = Math.min(...ys) * T, y1 = (Math.max(...ys) + 1) * T; if (x < V.x - 40 || x > V.x + V.w) return; const col = ICE_GATE[ch], k = sw.anim * sw.anim * (3 - 2 * sw.anim), lift = (y1 - y0 - 9) * k;
  ctx.save(); ctx.beginPath(); ctx.rect(x - 8, y0, T + 16, y1 - y0 + 2); ctx.clip(); ctx.translate(0, -lift);
  for (const dx of [5, 15, 25]) { const g = ctx.createLinearGradient(x + dx - 4.5, 0, x + dx + 4.5, 0); g.addColorStop(0, Brush.mix(col, '#2c4a8c', 0.3)); g.addColorStop(0.35, '#ffffff'); g.addColorStop(1, Brush.mix(col, '#5f8fd0', 0.35)); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x + dx - 4.6, y0 - 2); ctx.lineTo(x + dx + 4.6, y0 - 2); ctx.lineTo(x + dx + 3.6, y1 - 13); ctx.lineTo(x + dx, y1 - 1); ctx.lineTo(x + dx - 3.6, y1 - 13); ctx.fill(); }
  for (let y = y0 + 14; y < y1 - 16; y += 28) { ctx.fillStyle = Brush.dark(col, 0.24); rr(x - 1, y, T + 2, 8, 3); ctx.fill(); ctx.fillStyle = col; rr(x - 1, y, T + 2, 5.4, 2.6); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,0.7)'; ctx.fillRect(x + 2, y + 1, T - 6, 1.4); } ctx.restore();
  if (!sw.on) Lumen.lamp(x + 15, (y0 + y1) / 2, 80, col, 0.2);
}
function iceFrames(k) { // the arches the gates of the first terrace hang in
  if (k) return; const D = ICE_ROOMS[0]; for (const [i, ch] of [[11, 'A'], [20, 'B']]) { const x = (D.x + i) * T, y = (D.y + 2) * T, f = (D.y + 6) * T; for (const s of [-1, 1]) { const X = x + 15 + s * 23; ctx.fillStyle = '#7d9ed0'; ctx.fillRect(X - 6, y + 12, 12, f - y - 12); ctx.fillStyle = '#dff0ff'; ctx.fillRect(X - 6, y + 12, 4, f - y - 12); ctx.fillStyle = 'rgba(40,60,120,0.3)'; for (let q = y + 34; q < f; q += 24) ctx.fillRect(X - 6, q, 12, 1.6); } ctx.fillStyle = '#7d9ed0'; rr(x - 18, y + 2, T + 36, 24, 7); ctx.fill(); ctx.fillStyle = '#cfe4fa'; rr(x - 18, y + 2, T + 36, 12, 6); ctx.fill(); ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.moveTo(x - 22, y + 7); ctx.quadraticCurveTo(x - 20, y - 7, x + 2, y - 7); ctx.quadraticCurveTo(x + 15, y - 14, x + 30, y - 7); ctx.quadraticCurveTo(x + 51, y - 8, x + 52, y + 7); ctx.quadraticCurveTo(x + 42, y + 13, x + 34, y + 6); ctx.quadraticCurveTo(x + 15, y + 13, x + 2, y + 6); ctx.quadraticCurveTo(x - 10, y + 14, x - 22, y + 7); ctx.fill(); ctx.fillStyle = ICE_GATE[ch]; circle(x + 15, y + 17, 5.4); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,0.8)'; circle(x + 13.4, y + 15.4, 1.7); ctx.fill(); }
}
function icePlateDraw(L, pl) {
  const col = ICE_GATE[pl.letter.toUpperCase()], x = pl.x * T, y = (pl.y + 1) * T, d = pl.down ? 4 : 0, sw = L.sw[pl.letter.toUpperCase()];
  // a vein of light through the floor to its gate
  if (sw) { const g = sw.tiles.reduce((a, b) => (b.y > a.y ? b : a)), gx = g.x * T + 15, gy = (g.y + 1) * T; const P = Math.abs(gy - y) < 2 ? [[x + 15, y + 4], [x + 15, y + 17], [gx, y + 17], [gx, y + 3]] : [[x + 15, y + 4], [x + 15, y + 17], [gx, y + 17], [gx, gy + 3]]; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; for (const [lw, a] of [[5, pl.down ? 0.5 : 0.2], [2, pl.down ? 1 : 0.6]]) { ctx.strokeStyle = Brush.a(col, a); ctx.lineWidth = lw; ctx.setLineDash(lw < 3 ? [5, 7] : []); ctx.lineDashOffset = pl.down ? -G.clock * 60 : 0; ctx.beginPath(); P.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.stroke(); } ctx.setLineDash([]); }
  ctx.fillStyle = '#5f7fb8'; rr(x + 1, y - 5, T - 2, 8, 3); ctx.fill(); ctx.fillStyle = '#e8f6ff'; rr(x + 1, y - 5, T - 2, 4, 2); ctx.fill(); ctx.fillStyle = Brush.dark(col, 0.3); rr(x + 5, y - 11 + d, T - 10, 9, 4); ctx.fill(); ctx.fillStyle = pl.down ? Brush.lite(col, 0.5) : col; rr(x + 5, y - 11 + d, T - 10, 6, 3); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,0.75)'; rr(x + 8, y - 10 + d, 9, 1.8, 1); ctx.fill(); Lumen.lamp(x + 15, y - 8, pl.down ? 90 : 46, col, pl.down ? 0.7 : 0.3);
}
function icePostDraw(x, y, who, t) { // a block of ice in Pip's or Bo's colour with a face on it: it only stops that one
  const col = PCOL[who], g = ctx.createLinearGradient(x, y, x + T, y + T); g.addColorStop(0, Brush.lite(col, 0.55)); g.addColorStop(0.45, col); g.addColorStop(1, Brush.dark(col, 0.36)); const p = G.players[who], near = p.alive && Math.abs(p.x + 11 - x - 15) < 34 && Math.abs(p.y - y) < 20;
  ctx.fillStyle = Brush.dark(col, 0.55); rr(x + 0.5, y + 2, T - 1, T - 1.5, 6); ctx.fill(); ctx.fillStyle = g; rr(x + 2, y + 2, T - 4, T - 4, 5); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,0.28)'; ctx.beginPath(); ctx.moveTo(x + 4, y + 22); ctx.lineTo(x + 20, y + 5); ctx.lineTo(x + 25, y + 5); ctx.lineTo(x + 5, y + 26); ctx.fill();
  const bl = near ? 0.25 : Math.sin(t * 0.9 + x) > 0.985 ? 0.15 : 1; ctx.fillStyle = '#ffffff'; for (const dx of [10, 20]) { ctx.beginPath(); ctx.ellipse(x + dx, y + 15, 3.6, 4.2 * bl, 0, 0, 6.3); ctx.fill(); } ctx.fillStyle = '#22204a'; for (const dx of [10, 20]) { ctx.beginPath(); ctx.ellipse(x + dx + clamp((p.x - x) / 60, -1, 1) * 1.4, y + 15.4, 1.9, 2.2 * bl, 0, 0, 6.3); ctx.fill(); } ctx.strokeStyle = '#22204a'; ctx.lineWidth = 1.8; ctx.lineCap = 'round'; ctx.beginPath(); if (near) ctx.arc(x + 15, y + 20, 3.4, 0.2, 2.9); else { ctx.moveTo(x + 11.5, y + 23); ctx.lineTo(x + 18.5, y + 23); } ctx.stroke();
  ctx.fillStyle = '#c4daf4'; rr(x - 1, y - 2, T + 2, 7, 3.5); ctx.fill(); ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.moveTo(x - 2, y + 1); ctx.quadraticCurveTo(x, y - 6, x + 9, y - 5); ctx.quadraticCurveTo(x + 17, y - 9, x + 24, y - 5); ctx.quadraticCurveTo(x + 32, y - 4, x + 32, y + 1); ctx.quadraticCurveTo(x + 25, y + 4, x + 20, y + 1); ctx.quadraticCurveTo(x + 13, y + 5, x + 8, y + 1); ctx.quadraticCurveTo(x + 3, y + 4, x - 2, y + 1); ctx.fill();
}
function iceShelfDraw(x, y, l, r) { // clear ice you can hop up through
  const g = ctx.createLinearGradient(0, y, 0, y + 15); g.addColorStop(0, 'rgba(255,255,255,0.95)'); g.addColorStop(0.3, 'rgba(190,240,255,0.85)'); g.addColorStop(1, 'rgba(120,200,240,0.35)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + T, y); ctx.lineTo(x + T, y + 8); ctx.lineTo(x + 25, y + 16); ctx.lineTo(x + 21, y + 9); ctx.lineTo(x + 15, y + 13); ctx.lineTo(x + 11, y + 9); ctx.lineTo(x + 6, y + 18); ctx.lineTo(x, y + 8); ctx.fill(); ctx.fillStyle = '#ffffff'; ctx.fillRect(x, y - 0.8, T, 2.2);
  const up = (G.clock * 0.8 + x * 0.01) % 1; ctx.strokeStyle = 'rgba(255,255,255,' + (0.75 * Math.sin(up * 3.14)).toFixed(2) + ')'; ctx.lineWidth = 2.4; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(x + 10, y + 36 - up * 14); ctx.lineTo(x + 15, y + 30 - up * 14); ctx.lineTo(x + 20, y + 36 - up * 14); ctx.stroke();
}
function iceThinDraw(st, k) {
  const D = ICE_ROOMS[k]; if (!D.thin.length) return; const now = st.mode === 'room' && st.k === k ? st.thin : null; let run = [];
  const flush = () => { if (!run.length) return; const a = run[0][0] * T, y = run[0][1] * T; let x1 = run[run.length - 1][0] + 1; const m = D.map[run[0][1] - D.y + 1]; let c0 = run[0][0] - D.x, c1 = c0; while (m[c0 - 1] === 'w') c0--; while (m[c1 + 1] === 'w') c1++; iceWaterDraw((D.x + c0) * T - 5, y + 8, (c1 - c0 + 1) * T + 10, 86, ['#6fe0dc', '#1f7c9c', '#0a3a5c']); run = []; x1 = 0; return a; };
  D.thin.forEach((q, i) => { if (run.length && (q[0] !== run[run.length - 1][0] + 1)) flush(); run.push(q); if (i === D.thin.length - 1) flush(); });
  D.thin.forEach(([tx, ty], i) => {
    const q = now && now[i], x = tx * T, y = ty * T, br = q && q.broken > 0, gr = br ? clamp(1 - q.broken / ISLIDE.freeze, 0, 1) : 1;
    if (br) { if (gr > 0.35) { ctx.globalAlpha = (gr - 0.35) * 0.9; ctx.fillStyle = '#dff8ff'; rr(x + 15 - 15 * gr, y + 3, 30 * gr, 6, 2); ctx.fill(); ctx.globalAlpha = 1; } for (const [dx, a] of [[8, 0.3], [22, -0.4]]) { const s = 1 - gr; if (s > 0.1) { ctx.save(); ctx.translate(x + dx, y + 10 + Math.sin(G.clock * 3 + dx) * 1.5); ctx.rotate(a + Math.sin(G.clock * 2 + dx) * 0.14); ctx.globalAlpha = Math.min(1, s * 2); ctx.fillStyle = '#bfeefa'; rr(-6, -2, 12, 4.4, 1.6); ctx.fill(); ctx.fillStyle = '#ffffff'; ctx.fillRect(-5, -2, 10, 1.4); ctx.restore(); } } return; }
    const g = ctx.createLinearGradient(0, y, 0, y + 11); g.addColorStop(0, '#ffffff'); g.addColorStop(0.3, 'rgba(200,250,250,0.92)'); g.addColorStop(1, 'rgba(150,230,240,0.5)'); ctx.fillStyle = g; ctx.fillRect(x - 0.4, y - 0.4, T + 0.8, 10); ctx.strokeStyle = 'rgba(40,120,160,' + (q && q.on ? 0.95 : 0.5) + ')'; ctx.lineWidth = q && q.on ? 1.7 : 1; ctx.beginPath(); const h = (hash(tx, ty) >>> 0) % 7; ctx.moveTo(x + 3 + h, y + 0.5); ctx.lineTo(x + 9 + h, y + 5); ctx.lineTo(x + 7 + h, y + 9); ctx.moveTo(x + 9 + h, y + 5); ctx.lineTo(x + 17 + h, y + 3); ctx.lineTo(x + 21 + h, y + 8); ctx.stroke(); ctx.fillStyle = 'rgba(255,255,255,0.8)'; ctx.fillRect(x + 2, y + 1, 9, 1.6);
  });
}
function iceCubeDraw(x, y, wet, t) { // clear as glass, with somebody's dinner in it
  const b = wet ? Math.sin(t * 2) * 1.2 : 0; ctx.save(); ctx.translate(x, y + b); const g = ctx.createLinearGradient(0, 0, T, T); g.addColorStop(0, 'rgba(240,253,255,0.96)'); g.addColorStop(0.5, 'rgba(160,220,248,0.9)'); g.addColorStop(1, 'rgba(90,160,215,0.95)'); ctx.fillStyle = '#4f86bc'; rr(0, 0, T, T, 5); ctx.fill(); ctx.fillStyle = g; rr(1.4, 1.2, T - 2.8, T - 3, 4); ctx.fill();
  ctx.fillStyle = '#e88a5a'; ctx.beginPath(); ctx.ellipse(14, 17, 8, 5, -0.2, 0, 6.3); ctx.fill(); ctx.beginPath(); ctx.moveTo(20, 15); ctx.lineTo(26, 10); ctx.lineTo(25, 20); ctx.fill(); ctx.fillStyle = '#ffd0a8'; ctx.beginPath(); ctx.ellipse(13, 19, 6, 2, -0.2, 0, 6.3); ctx.fill(); ctx.fillStyle = '#ffffff'; circle(9.6, 16, 1.9); ctx.fill(); ctx.fillStyle = '#22204a'; circle(9.4, 16, 1); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.6)'; ctx.beginPath(); ctx.moveTo(3, 20); ctx.lineTo(18, 3); ctx.lineTo(23, 3); ctx.lineTo(3, 25); ctx.fill(); ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.8; rr(1.4, 1.2, T - 2.8, T - 3, 4); ctx.stroke(); ctx.restore();
}
function iceWayOut(st, k) { // the thin wall at the end of a cave: it breaks when both of you stand before it
  const D = ICE_ROOMS[k], L = G.level; if (!D.open.length) return; const [x0, y0] = D.open[0], shut = L.grid[y0][x0] === '%', y1 = D.open[D.open.length - 1][1] + 1; if (!shut) return; const x = x0 * T, y = y0 * T - (k ? 3 : 0), h = y1 * T - y, u = st.mode === 'room' && st.k === k ? clamp(st.goT / ISLIDE.exitHold, 0, 1) : 0, sh = u > 0 ? Math.sin(G.clock * 60) * 1.6 : 0;
  ctx.save(); ctx.translate(sh, 0); const g = ctx.createLinearGradient(x, 0, x + T, 0); g.addColorStop(0, 'rgba(235,252,255,0.96)'); g.addColorStop(0.5, 'rgba(160,220,248,0.9)'); g.addColorStop(1, 'rgba(110,180,230,0.92)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x + 2, y + h); ctx.lineTo(x, y + h * 0.5); ctx.lineTo(x + 4, y + (k ? 0 : -14)); ctx.lineTo(x + 17, y + (k ? 0 : -26)); ctx.lineTo(x + T + (k ? 0 : 3), y + (k ? 0 : -6)); ctx.lineTo(x + T + (k ? 0 : 2), y + h); ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,0.95)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x + 2, y + h); ctx.lineTo(x, y + h * 0.5); ctx.lineTo(x + 4, y); ctx.stroke();
  const n = 3 + Math.round(u * 5); ctx.strokeStyle = 'rgba(40,110,170,0.75)'; ctx.lineWidth = 1.5; const R = Brush.rng(7 + k); for (let i = 0; i < n; i++) { let X = x + 15, Y = y + h * 0.55, a = i * 2.4; ctx.beginPath(); ctx.moveTo(X, Y); for (let j = 0; j < 4; j++) { a += R(-0.5, 0.5); X = clamp(X + Math.cos(a) * 12, x + 2, x + T - 2); Y = clamp(Y + Math.sin(a) * 17, y + 2, y + h - 2); ctx.lineTo(X, Y); } ctx.stroke(); }
  ctx.restore();
  // two spots to stand on
  if (st.mode === 'room' && st.k === k) { const fy = D.exit[2] * T, on = G.doorIn || [], p = 0.6 + 0.4 * Math.sin(G.clock * 4); [0, 1].forEach(i => { const X = (D.exit[1] - i) * T + 15; ctx.strokeStyle = 'rgba(255,255,255,' + (0.5 + 0.4 * p).toFixed(2) + ')'; ctx.lineWidth = 2.2; ctx.setLineDash([5, 4]); ctx.lineDashOffset = -G.clock * 10; ctx.beginPath(); ctx.ellipse(X, fy - 2, 12, 4, 0, 0, 6.3); ctx.stroke(); ctx.setLineDash([]); }); const X = D.exit[1] * T, Y = fy - 52 - 4 * p; ctx.globalAlpha = on[0] && on[1] ? 0 : 0.9; ctx.fillStyle = '#ffffff'; ctx.strokeStyle = 'rgba(30,50,110,0.6)'; ctx.lineWidth = 3; ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(X - 9, Y - 6); ctx.lineTo(X + 4, Y - 6); ctx.lineTo(X + 4, Y - 13); ctx.lineTo(X + 18, Y); ctx.lineTo(X + 4, Y + 13); ctx.lineTo(X + 4, Y + 6); ctx.lineTo(X - 9, Y + 6); ctx.closePath(); ctx.stroke(); ctx.fill(); ctx.globalAlpha = 1; }
}
function iceWayIn(st, k) { // snow that slid down behind you
  const D = ICE_ROOMS[k]; if (!k || st.k < k || (st.k === k && st.mode !== 'room' && st.mode !== 'ride')) return; const [x0, y0] = D.shut[0], y1 = D.shut[D.shut.length - 1][1] + 1, u = st.k > k ? 1 : clamp((G.clock - (st.shutT || 0)) * 3.2, 0, 1), x = x0 * T, y = y0 * T, h = (y1 - y0) * T, dy = (1 - u * u) * -h;
  ctx.save(); ctx.beginPath(); ctx.rect(x - 120, y - 4, 200, h + 8); ctx.clip(); ctx.translate(0, dy);
  for (const [col, d] of [['#8fb0dc', 0], ['#cfe0f5', -4], ['#ffffff', -10]]) { ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(x - 26 - d, y - 8); ctx.lineTo(x + 18 + d, y - 8); ctx.quadraticCurveTo(x + 34 + d, y + h * 0.2, x + 27 + d, y + h * 0.42); ctx.quadraticCurveTo(x + 44 + d, y + h * 0.56, x + 38 + d, y + h * 0.78); ctx.quadraticCurveTo(x + 58 + d * 1.6, y + h * 0.9, x + 62 + d * 2, y + h + 5); ctx.lineTo(x - 96 - d * 2, y + h + 5); ctx.quadraticCurveTo(x - 78 - d, y + h * 0.84, x - 60 - d, y + h * 0.8); ctx.quadraticCurveTo(x - 58 - d, y + h * 0.5, x - 40 - d, y + h * 0.42); ctx.quadraticCurveTo(x - 44 - d, y + h * 0.16, x - 26 - d, y - 8); ctx.fill(); }
  ctx.fillStyle = 'rgba(120,160,215,0.45)'; for (let i = 0; i < 12; i++) { circle(x - 34 + (i * 23) % 62, y + 14 + i * 6.4, 2 + i % 3); ctx.fill(); } ctx.restore();
}
function iceCaveDraw(st, k) {
  const D = ICE_ROOMS[k], V = Cam.view(), L = G.level, t = G.clock; if (D.x * T > V.x + V.w + 60 || (D.x + D.w) * T < V.x - 60) return; const q = iceCavePic(k);
  iceThinDraw(st, k); ctx.imageSmoothingQuality = 'low';
  { const x0 = Math.max(q.x, V.x - 12), y0 = Math.max(q.y, V.y - 12), x1 = Math.min(q.x + q.w, V.x + V.w + 12), y1 = Math.min(q.y + q.h, V.y + V.h + 12), s = q.sharp; if (x1 > x0 && y1 > y0) ctx.drawImage(q.cv, (x0 - q.x) * s, (y0 - q.y) * s, (x1 - x0) * s, (y1 - y0) * s, x0, y0, x1 - x0, y1 - y0); }
  iceFrames(k); iceWayIn(st, k);
  for (let j = 0; j < D.h; j++) for (let i = 0; i < D.w; i++) { const ch = D.map[j][i], x = (D.x + i) * T, y = (D.y + j) * T; if (ch === '=') iceShelfDraw(x, y); else if (ch === 'o' || ch === 'u') icePostDraw(x, y, ch === 'u' ? 1 : 0, t); }
  for (const pl of L.plates) if (pl.x >= D.x && pl.x < D.x + D.w && pl.y >= D.y && pl.y < D.y + D.h) icePlateDraw(L, pl); for (const ch in L.sw) { const a = L.sw[ch].tiles[0]; if (a && a.x >= D.x && a.x < D.x + D.w && a.y >= D.y && a.y < D.y + D.h) iceGateDraw(L, ch); }
  iceWayOut(st, k); if (D.cube) { const c = st.mode === 'room' && st.k === k ? st.cube : null; if (c) iceCubeDraw(c.x, c.y, c.wet, t); else if (st.k < k) iceCubeDraw(D.cube[0] * T, D.cube[1] * T, false, t); else if (st.cubeAt) iceCubeDraw(st.cubeAt[0], st.cubeAt[1], false, t); }
}
