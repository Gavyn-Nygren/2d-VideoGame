/* Pip & Bo - Level previews for World 38 Operation Midnight. Helpers are prefixed pw38. Each level's preview sits
   between its own BEGIN/END lines. v.hero draws Pip and Bo in each level's own outfit. */
'use strict';

// shared: the night sky and city, a Zero goon, the briefcase, a red beam
const pw38TAU = Math.PI * 2;
const pw38Night = (v, o = {}) => {
  const c = v.ctx, g = c.createLinearGradient(0, 0, 0, v.H);
  g.addColorStop(0, '#061820'); g.addColorStop(0.7, '#0b2430'); g.addColorStop(1, '#174a58');
  c.fillStyle = g; c.fillRect(0, 0, v.W, v.H);
  for (let i = 0; i < 40; i++) { c.fillStyle = 'rgba(255,255,240,' + (0.3 + 0.4 * Math.abs(Math.sin(v.t * 1.3 + i))) + ')'; c.fillRect(v.rand(i) * v.W, v.rand(i + 50) * v.H * 0.6, 1.2, 1.2); }
  if (o.moon !== false) { c.fillStyle = 'rgba(255,250,220,0.15)'; v.circle(o.mx || 268, o.my || 32, 22); c.fill(); c.fillStyle = '#f6f0d6'; v.circle(o.mx || 268, o.my || 32, 12); c.fill(); }
};
const pw38City = (v, base, s = 1, scroll = 0) => {
  const c = v.ctx;
  // a dimmer far row first, then the near towers with a moonlit edge, rooftop bits and lit windows
  c.fillStyle = 'rgba(14,52,64,0.7)';
  for (let i = 0; i < 12; i++) { const w = (18 + v.rand(i + 101) * 20) * s, h = (16 + v.rand(i + 107) * 40) * s, x = ((i * 30 * s - scroll * 0.5) % (12 * 30 * s) + 12 * 30 * s) % (12 * 30 * s) - 20; c.fillRect(x, base - h, w, h); }
  for (let i = 0; i < 16; i++) {
    const w = (14 + v.rand(i + 3) * 22) * s, h = (24 + v.rand(i + 7) * 60) * s;
    let x = ((i * 24 * s - scroll) % (16 * 24 * s) + 16 * 24 * s) % (16 * 24 * s) - 20;
    c.fillStyle = '#0a2a34'; c.fillRect(x, base - h, w, h);
    c.fillStyle = 'rgba(150,220,230,0.18)'; c.fillRect(x, base - h, 1.2 * s, h); c.fillRect(x, base - h, w, 1);
    const top = v.rand(i + 13);
    c.fillStyle = '#0a2a34';
    if (top > 0.75) { c.fillRect(x + w / 2 - 0.6, base - h - 8 * s, 1.2, 8 * s); c.fillStyle = 'rgba(255,60,60,' + (0.5 + 0.5 * Math.sin(v.t * 3 + i)) + ')'; c.fillRect(x + w / 2 - 1, base - h - 9 * s, 2, 2); }
    else if (top > 0.5) c.fillRect(x + 2 * s, base - h - 4 * s, 6 * s, 4 * s);
    c.fillStyle = 'rgba(255,207,106,0.75)';
    for (let wy = base - h + 4 * s; wy < base - 3; wy += 6 * s) for (let wx = x + 3 * s; wx < x + w - 3; wx += 5 * s) if (v.rand(wx * 0.7 + wy * 1.3) > 0.6) c.fillRect(wx, wy, 1.6 * s, 2.4 * s);
  }
};
const pw38Zero = (v, x, y, o = {}) => {
  const c = v.ctx, s = o.s || 1;
  c.save(); c.translate(x, y); c.scale(s * (o.face || 1), s);
  c.fillStyle = '#23272e'; c.beginPath(); c.ellipse(0, -10, 7, 8, 0, 0, pw38TAU); c.fill();
  c.fillStyle = '#f2f2f2'; c.beginPath(); c.moveTo(-2, -17); c.lineTo(2, -17); c.lineTo(0, -9); c.fill();
  c.fillStyle = '#f0c8a0'; v.circle(0, -21, 4.5); c.fill();
  c.fillStyle = '#0c0e10'; c.fillRect(-3.5, -23, 7, 2.4);
  c.fillStyle = '#111316'; c.beginPath(); c.ellipse(0, -25, 6, 1.4, 0, 0, pw38TAU); c.fill(); c.beginPath(); c.ellipse(0, -26, 4, 3.5, 0, Math.PI, pw38TAU); c.fill();
  if (o.fist) { c.strokeStyle = '#23272e'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(-5, -14); c.lineTo(-9, -22 + Math.sin(v.t * 14) * 2); c.stroke(); }
  c.restore();
};
const pw38Case = (v, x, y, s = 1, open = 0) => {
  const c = v.ctx;
  c.fillStyle = 'rgba(255,214,90,' + (0.2 + 0.1 * Math.sin(v.t * 3)) + ')'; v.circle(x, y - 4 * s, 9 * s); c.fill();
  c.fillStyle = '#1a1c20'; v.rr(x - 6 * s, y - 8 * s, 12 * s, 8 * s, 1.5 * s); c.fill();
  c.fillStyle = 'rgba(255,214,90,0.9)'; c.fillRect(x - 5.5 * s, y - 4.6 * s, 11 * s, 0.7 * s);
  if (open) { c.fillStyle = 'rgba(255,230,140,' + 0.7 * open + ')'; c.beginPath(); c.moveTo(x - 5 * s, y - 5 * s); c.lineTo(x + 5 * s, y - 5 * s); c.lineTo(x + 12 * s, y - 20 * s * open); c.lineTo(x - 12 * s, y - 20 * s * open); c.fill(); }
};
const pw38Beam = (v, x0, y0, x1, y1, col = '255,42,58') => {
  const c = v.ctx;
  c.strokeStyle = 'rgba(' + col + ',0.3)'; c.lineWidth = 5; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke();
  c.strokeStyle = 'rgba(' + col + ',0.95)'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke();
};

// a painting kept as a picture (three times as sharp as the 320 x 180 scene), drawn at x, y
const pw38Pics = wipeable({});
const pw38Pic = (v, key, x, y, w, h, paint) => {
  let q = pw38Pics[key];
  if (!q) { q = pw38Pics[key] = document.createElement('canvas'); q.width = Math.ceil(w * 3); q.height = Math.ceil(h * 3); const c = q.getContext('2d'); c.scale(3, 3); c.lineJoin = 'round'; paint(c); }
  v.ctx.drawImage(q, x, y, w, h);
};
// a row of Zero Tower's rooms (js/levels/world38/spy-art.js), s = size; and one of his guards
const pw38Rooms = (v, key, kinds, x, y, w, h, s, lit) => kinds.forEach((k, i) => { const X = x + i * w * s; if (X < v.W && X + w * s > 0) pw38Pic(v, key + k + i, X, y, w * s, h * s, c => { c.scale(s, s); SPY.art.room(c, 2, 0, w - 4, h, k, i + 3, { lit: lit(i) }); }); });
const pw38Goon = (v, x, y, o) => SPY.art.goon(x, y, o, v.ctx);

// ===== BEGIN 38-1 Skyscraper Window Climb =====
definePreview('Skyscraper Window Climb', {
  blurb: 'Up the glass tower on suction cups: one holds the rope, the other swings across the neon sign.',
  loop: 5.2, still: 1.55,
  draw(v, t) {
    const c = v.ctx, P = SPY.tower, k = 0.42, X = x => 154 + x * k, Y = h => 164 - (h - 2800) * k, u = v.phase(t, 5.2) * 5.2, go = v.ease.inOut(v.seg(u, 0.7, 1.9)) - v.ease.inOut(v.seg(u, 3.3, 4.5)), q0 = -0.02 + go * 1.1, L = 222;
    v.pic('tw1pan', [0, -620, 1280, 200], q => P.panorama(q), -70, 118, 0.33); v.glow(286, 42, 40, '#bfe8ff', 0.5); c.fillStyle = '#f3ead0'; v.circle(286, 42, 14); c.fill(); c.fillStyle = 'rgba(176,164,150,0.45)'; for (const [x, y, r] of [[281, 44, 3], [290, 38, 2.2], [291, 47, 3.4]]) { v.circle(x, y, r); c.fill(); }
    for (let i = -1; i < 2; i++) v.pic('tw1cl' + (i & 1), [-60, -90, 760, 170], q => P.cloud(q, 700, 3 + (i & 1)), i * 190 + (t * 4) % 190, 152, 0.27);
    // the tower with its rooms, the glass, the stone bands and the neon sign
    for (let f = 19; f < 23; f++) { v.pic('tw1fl' + f, [-320, -144, 320, 0], q => P.floor(q, 320, 'x', f - 8), X(0), Y(f * 144), k); v.pic('tw1gl' + f, [-320, -146, 320, 2], q => P.glass(q, 320, f - 18), X(0), Y(f * 144), k); for (const s of [-1, 1]) v.pic('tw1ed' + s, [-24, -144, 50, 0], q => P.edge(q, 144, s), X(s > 0 ? 320 : -346), Y(f * 144), k); }
    for (const [x0, h1] of [[75, 2910], [-320, 3156]]) v.pic('tw1ba', [-6, -6, 251, 72], q => P.band(q, 245, 60, 'stone'), X(x0), Y(h1), k); c.fillStyle = '#17131a'; c.fillRect(X(-13), 0, 26 * k, 180);
    [['O', 2676], ['R', 2916], ['E', 3156]].forEach(([ch, h], i) => { const on = !(i === 1 && u > 1.96 && u < 2.12); v.pic('tw1L' + ch + on, [-110, -146, 110, 150], q => P.letter(q, ch, 150, 232, on), X(0), Y(h), k); if (on) v.glow(X(0), Y(h), 84, '#ff4a78', 0.3); });
    // the searchlight over the glass
    const lx = X(-150 + Math.sin(t * Math.PI * 2 / 5.2 + 0.6) * 190), ly = Y(3010), near = Math.abs(lx - X(-112)) < 34; c.save(); c.globalCompositeOperation = 'lighter'; const g = c.createLinearGradient(20, 210, lx, ly); g.addColorStop(0, 'rgba(210,236,255,0.04)'); g.addColorStop(1, 'rgba(226,244,255,0.24)'); c.save(); c.beginPath(); c.rect(0, 0, v.W, v.H); c.ellipse(lx, ly, 34, 30, 0, 0, Math.PI * 2); c.clip('evenodd'); c.fillStyle = g; c.beginPath(); c.moveTo(14, 220); c.lineTo(lx - 30, ly - 8); c.lineTo(lx + 30, ly + 10); c.lineTo(30, 220); c.fill(); c.restore(); c.fillStyle = 'rgba(226,244,255,0.26)'; c.beginPath(); c.ellipse(lx, ly, 34, 30, 0, 0, Math.PI * 2); c.fill(); c.restore(); c.strokeStyle = 'rgba(255,255,255,0.75)'; c.lineWidth = 1.2; c.beginPath(); c.ellipse(lx, ly, 34, 30, 0, 0, Math.PI * 2); c.stroke();
    // Pip holds, Bo swings on the rope to the other side and back
    const ax = X(-112), ay = Y(3030), bx = ax + Math.sin(q0) * L * k, by = ay + Math.cos(q0) * L * k, off = go > 0.02 && go < 0.98, cup = (x, y, r) => { c.fillStyle = '#17131a'; v.circle(x, y, r + 0.9); c.fill(); c.fillStyle = '#eef4f4'; v.circle(x, y, r); c.fill(); c.fillStyle = 'rgba(90,110,120,0.4)'; v.circle(x, y, r * 0.45); c.fill(); };
    for (const [w, col] of [[3, '#17131a'], [1.7, '#f0d080']]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(ax, ay + 2); c.lineTo(bx, by - 2); c.stroke(); }
    v.hero(0, ax, ay + 14, { s: 0.92, face: 1, pose: 'climb', air: true, hands: [[13, -30], [-13, -30]], mood: near ? 'fierce' : 'happy', shadow: false }); for (const s of [-1, 1]) cup(ax + s * 12, ay - 14, 3.8);
    v.hero(1, bx, by + 14, { s: 0.92, face: go > 0.5 && u > 3 ? -1 : 1, pose: off ? 'hang' : 'climb', air: true, rot: off ? -q0 * 0.7 : 0, hands: off ? [[3, -42], [-3, -46]] : [[13, -30], [-13, -30]], mood: off ? 'joy' : 'happy', shadow: false }); if (!off) for (const s of [-1, 1]) cup(bx + s * 12, by - 14, 3.8);
    if (near) { c.strokeStyle = 'rgba(255,233,160,0.9)'; c.lineWidth = 1.4; v.circle(ax, ay, 20); c.stroke(); } if (off) { c.strokeStyle = 'rgba(230,246,255,0.5)'; c.lineWidth = 1.2; for (let i = 1; i < 4; i++) { const p = q0 - i * 0.12 * (u < 2.6 ? 1 : -1); c.beginPath(); c.moveTo(ax + Math.sin(p) * L * k * (0.9 + i * 0.05), ay + Math.cos(p) * L * k * (0.9 + i * 0.05)); c.lineTo(ax + Math.sin(p - 0.08 * (u < 2.6 ? 1 : -1)) * L * k * (0.9 + i * 0.05), ay + Math.cos(p - 0.08 * (u < 2.6 ? 1 : -1)) * L * k * (0.9 + i * 0.05)); c.stroke(); } }
  },
});
// ===== END 38-1 Skyscraper Window Climb =====

// ===== BEGIN 38-2 Laser Vault Heist =====
definePreview('Laser Vault Heist', {
  blurb: 'One bends the lasers with a mirror, the other slides, sneaks and grabs. Then the vault looks back at you.',
  loop: 4.8, still: 1.9,
  draw(v, t) {
    const c = v.ctx, P = SPY.halls.props, k = 0.55, X = x => (x - 1310) * k, Y = y => y * k - 92, fy = 150, u = v.phase(t, 4.8) * 4.8, fire = u > 1.25 && u < 2.7, wind = u < 1.25 ? u / 1.25 : 0, open = v.seg(u, 2.0, 2.9) * (1 - v.seg(u, 4.4, 4.8)), ex = X(1596) + Math.sin(t * 1.3) * 5, ey = Y(236), lx = X(1440), ly = Y(204);
    const put = (key, x, y, bx, fn, o = {}) => { c.save(); c.translate(x, y); if (o.rot) c.rotate(o.rot); c.scale((o.sx || 1) * (o.k || k), (o.sy || 1) * (o.k || k)); pw38Pic(v, 'pv2' + key, bx[0], bx[1], bx[2] - bx[0], bx[3] - bx[1], q => { q.translate(-bx[0], -bx[1]); fn(q); }); c.restore(); };
    pw38Pic(v, 'pv2hall', 0, 0, v.W, v.H, q => { q.translate(0, -92); q.scale(k, k); q.translate(-1310, 0); SPY.halls.diamond(q, 1310, 1895, 6200); });
    // the vault opens like a flower
    const fx = X(1600), fyy = Y(300); c.save(); c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 10; i++) { const a = i * 0.628 + t * 0.2, g = c.createRadialGradient(fx, fyy, 4, fx, fyy, 130); g.addColorStop(0, 'rgba(255,214,120,' + 0.5 * open + ')'); g.addColorStop(1, 'rgba(255,190,90,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(fx, fyy); c.lineTo(fx + Math.cos(a - 0.13) * 130, fyy + Math.sin(a - 0.13) * 130); c.lineTo(fx + Math.cos(a + 0.13) * 130, fyy + Math.sin(a + 0.13) * 130); c.fill(); } c.restore();
    if (open > 0) put('dia', fx, fyy + Math.sin(t * 3), [-27, -18, 27, 29], P.diamond, { k: 0.8 });
    for (let i = 0; i < 8; i++) { const e = v.ease.inOut(open), a = i * Math.PI / 4 + e * 0.35; put('petal', fx + Math.cos(a) * e * 60, fyy + Math.sin(a) * e * 60, [-1, -48, 124, 48], P.petal, { rot: a, sx: 1 - e * 0.58 }); }
    // the lens, the cat, the lever
    const lit = fire && u > 1.4; put(lit ? 'lens1' : 'lens0', lx, ly, [-92, -92, 92, 92], P.lens(lit, 21)); put('cush', X(1815), fy, [-46, -34, 46, 8], P.cushion); c.save(); c.translate(X(1815), fy - 14); c.scale(k, k); SPY.halls.cat(c, 0, 0, t, 0, 0); c.restore(); put('alarm', X(1868), fy, [-15, -56, 15, 3], P.alarm(false));
    put('lever', X(1735), fy, [-19, -16, 19, 2], P.lever); c.save(); c.translate(X(1735), fy - 5); c.rotate(0.7); c.fillStyle = '#b9c7ce'; c.fillRect(-1.2, -18, 2.4, 18); c.fillStyle = '#5dff9a'; v.circle(0, -19, 3.6); c.fill(); c.restore();
    // the Eye
    const px = X(1440), my = fy - 41, beam = (x0, y0, x1, y1, col, w) => { c.save(); c.globalCompositeOperation = 'lighter'; c.strokeStyle = col; for (const [q, al] of [[9, 0.14], [5, 0.3]]) { c.globalAlpha = al; c.lineWidth = q * w; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); } c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; c.lineWidth = 2.6 * w; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); c.strokeStyle = '#fff4ea'; c.lineWidth = w; c.stroke(); c.restore(); };
    c.fillStyle = '#e3b03c'; c.fillRect(ex - 13, Y(156), 26, 9); c.strokeStyle = '#8697a2'; c.lineWidth = 5; c.beginPath(); c.moveTo(ex, Y(170)); c.lineTo(ex, ey - 20); c.stroke();
    const jx = wind * Math.sin(t * 70) * 1.2, an = Math.atan2(my - ey, px - ex); put('eye', ex + jx, ey, [-50, -50, 50, 50], P.eye(open > 0.3 ? 2 : 0)); c.save(); v.circle(ex + jx, ey, 13.4); c.clip(); put('iris', ex + jx + Math.cos(an) * 4, ey + Math.sin(an) * 4, [-23, -23, 23, 23], P.iris); c.fillStyle = '#93a4af'; c.fillRect(ex - 18, ey - 18, 36, 7 + wind * 3); c.restore();
    if (wind > 0.1) { c.strokeStyle = 'rgba(255,140,120,' + wind + ')'; c.lineWidth = 0.9; c.setLineDash([4, 4]); c.beginPath(); c.moveTo(ex, ey); c.lineTo(px, my); c.stroke(); c.setLineDash([]); }
    if (fire) { beam(ex, ey, px, my, '#ff3f3a', 1.5); beam(px, my, lx, ly, '#5dff9a', 1.5); }
    // Pip with the mirror up, Bo at the lever
    v.hero(0, px, fy, { s: 0.86, face: 1, mood: 'grit', sq: fire ? 0.08 : 0 }); c.strokeStyle = '#ffd87a'; c.lineWidth = 2; c.beginPath(); c.moveTo(px + 1, fy - 22); c.lineTo(px, my + 2); c.stroke(); put('glass', px, my, [-20, -8, 20, 8], P.glass(), { k: 0.72, rot: -0.1 });
    v.hero(1, X(1735) - 12, fy, { s: 0.86, face: 1, rot: -0.12, mood: 'grit' }); if (fire) for (let i = 0; i < 3; i++) v.sparkle(px + (i - 1) * 8, my - 3, v.phase(t, 0.4, i * 0.3));
  },
});
// ===== END 38-2 Laser Vault Heist =====

// ===== BEGIN 38-3 Air Vent Crawl =====
definePreview('Air Vent Crawl', {
  blurb: 'Crawl down through the walls of the tower: one torch, one hacker, and a fire right behind you.',
  loop: 4, still: 1.4,
  draw(v, t) {
    const c = v.ctx, sc = v.phase(t, 4) * 3 * 178, bob = Math.sin(t * 16);
    c.fillStyle = '#10161b'; c.fillRect(0, 0, v.W, v.H);
    // the tower's rooms slide by above and below the duct
    for (const q of [0, 1]) for (const o of [0, 534]) pw38Rooms(v, 'vent' + q, q ? ['boiler', 'kitchen', 'laundry'] : ['gallery', 'server', 'office'], -sc + o, q ? 104 : -47, 212, 120, 0.84, i => (i + q) % 2 === 0);
    for (const o of [0, 534]) { pw38Goon(v, 110 - sc + o, 200, { s: 0.92, pose: 'startle', t }); pw38Goon(v, 470 - sc + o, 200, { s: 0.92, pose: 'startle', t: t + 1, face: -1 }); }
    // the duct
    const g = c.createLinearGradient(0, 54, 0, 106); g.addColorStop(0, '#1b242b'); g.addColorStop(0.5, '#4a5963'); g.addColorStop(1, '#2c373f'); c.fillStyle = '#0a0e12'; c.fillRect(0, 51, v.W, 58); c.fillStyle = g; c.fillRect(0, 57, v.W, 46);
    for (const y of [53, 102]) { const q = c.createLinearGradient(0, y, 0, y + 6); q.addColorStop(0, '#dbe6ec'); q.addColorStop(1, '#55636e'); c.fillStyle = q; c.fillRect(0, y, v.W, 5.4); }
    for (let i = -1; i < 9; i++) { const x = i * 44.5 - sc % 44.5; c.fillStyle = 'rgba(0,0,0,0.35)'; c.fillRect(x, 58, 1.2, 44); c.fillStyle = '#c3d0d8'; c.fillRect(x - 3, 50.5, 7, 9); c.fillRect(x - 3, 101, 7, 9); c.fillStyle = '#2b343c'; v.circle(x + 0.5, 55, 1.2); c.fill(); v.circle(x + 0.5, 105.5, 1.2); c.fill(); }
    // dark ahead but for the torch
    c.save(); c.beginPath(); c.rect(0, 58, v.W, 44); c.clip(); c.fillStyle = 'rgba(4,10,20,0.55)'; c.fillRect(0, 58, v.W, 44);
    const b = c.createLinearGradient(196, 0, 318, 0); b.addColorStop(0, 'rgba(255,238,180,0.85)'); b.addColorStop(1, 'rgba(255,238,180,0)'); c.fillStyle = b; c.beginPath(); c.moveTo(196, 82); c.lineTo(320, 44); c.lineTo(320, 118); c.fill();
    // the fire
    for (let k = 0; k < 4; k++) { c.fillStyle = ['#8f1f12', '#f4601c', '#ffab2e', '#fff0a8'][k]; for (let i = 0; i < 7; i++) { const u = v.phase(t, 0.5, i * 0.17 + k * 0.1), x = 8 + i * 13 - k * 9 + u * 16 - (k > 2 ? 14 : 0); v.circle(x, 80 + Math.sin(i * 2.4 + t * 11 + k) * (16 - k * 2), (17 - k * 3.4) * (1.1 - u * 0.4)); c.fill(); } }
    c.restore();
    // the heroes, going as fast as they can
    v.hero(1, 146, 102 - Math.abs(bob) * 2, { s: 1.12, face: 1, sq: 0.18, rot: 0.2, mood: 'wow' }); pw38Case(v, 131, 90 - Math.abs(bob), 1);
    v.hero(0, 184, 102 - Math.abs(Math.cos(t * 16)) * 2, { s: 1.12, face: 1, sq: 0.18, rot: 0.2, mood: 'grit' }); c.fillStyle = '#c9d4dc'; v.rr(190, 80, 10, 5, 1.5); c.fill(); c.fillStyle = '#fffbe0'; c.fillRect(199, 79, 2.4, 7);
    c.fillStyle = 'rgba(255,190,90,0.9)'; for (let i = 0; i < 9; i++) { const u = v.phase(t, 1, i * 0.13); v.circle(70 + u * 130, 66 + v.rand(i) * 34, 1.2 * (1 - u)); c.fill(); }
    c.fillStyle = 'rgba(255,110,30,' + (0.1 + 0.03 * bob) + ')'; c.fillRect(0, 0, v.W, v.H);
  },
});
// ===== END 38-3 Air Vent Crawl =====

// ===== BEGIN 38-4 Speedboat Getaway =====
definePreview('Speedboat Getaway', {
  blurb: 'Pip drives Count Zero\'s own speedboat, Bo fires fireworks at everyone who wants it back.',
  loop: 5, still: 2.9,
  draw(v, t) {
    const u = v.phase(t, 5) * 5, S = SPY.sea, V = S.V, keep = Object.assign({}, V), d = u * 1050, TAU = Math.PI * 2;
    // the boat: a run, a jet ski on its right that a rocket hits, a ramp and a jump over the footbridge
    const R0 = 2150, len = 430, R1 = R0 + len, up = d > R0 && d < R1, a = (d - R1) / 1050, y = up ? 125 * (d - R0) / len : a > 0 ? Math.max(0, 125 + 640 * a - 750 * a * a) : 0, air = a > 0 && y > 0, x = Math.sin(u * 1.25) * 70, st = Math.cos(u * 1.25), hit = 1.15, ski = { x: x + 250, z: 90 };
    v.game(() => {
      ctx.save(); ctx.scale(v.W / 960, v.W / 960); ctx.beginPath(); ctx.rect(0, 0, 960, 540); ctx.clip(); Object.assign(V, { d, x: x * 0.7, H: 236 + y * 0.72, D: 520, hor: 196 + y * 0.1, yaw: 0 }); S.sky('town', 1, 0); S.begin();
      const put = (k, bx, fn, at, X, Y, o) => S.put('pv4' + k, bx, fn, at, X, Y, o); for (const [at, X] of [[1300, -300], [1300, 300], [3900, -300], [3900, 300]]) put('pole', [-40, -192, 40, 16], c => S.pole(c, 1), at, X, 0); put('gon', [-100, -172, 76, 18], c => S.gondola(c, 1), 1750, -230, 0, { k: 1.25 });
      put('arch', [-428, -468, 430, 16], c => S.arch(c, 360, 1), 4700, 0, 0); put('low', [-416, -138, 406, 14], c => S.lowBridge(c, 360, 1), R1 + 230, 0, 0); for (let i = 0; i < 3; i++) if (R1 + 100 + i * 230 > d + 60) put('btl', [-62, -88, 62, 36], S.bottle, R1 + 100 + i * 230, 0, [225, 275, 215][i], { k: 1.5 });
      for (let i = 0; i < 7; i++) { const p = R0 + i * len / 7, q = p + len / 7, h = e => 125 * (e - R0) / len; S.add(q, () => { S.quad([[-150, h(p), p], [150, h(p), p], [150, h(q), q], [-150, h(q), q]], i % 2 ? '#c08a58' : '#a8744a', '#1a1220', 4); S.quad([[-60, h(p) + 1, p], [0, h(q) + 1, q], [60, h(p) + 1, p], [20, h(p) + 1, p], [0, h((p + q) / 2) + 1, (p + q) / 2], [-20, h(p) + 1, p]], '#f0c890'); }); }
      if (u < hit) S.add(d + ski.z, z => S.at(z, ski.x, 0, () => S.ski({ t, roll: -st * 0.1, hot: u > 0.7 }), 1.25)); else if (u < hit + 0.8) { S.add(d + 200, z => S.at(z, ski.x + 40, 90, () => S.burst((u - hit) / 0.8, 210, ['#ff5a7a', '#ffd25a', '#fff2c0'], 1))); S.add(d + 60, z => S.at(z, ski.x + (u - hit) * 160, 90 + 620 * (u - hit) - 700 * (u - hit) * (u - hit), () => { ctx.rotate((u - hit) * 5); SPY.art.goon(0, 40, { s: 1.6, t, pose: 'startle' }); })); }
      S.add(d + 2, () => { for (const s of [-1, 1]) for (const [w, al] of [[22, 0.3], [9, 0.6]]) { ctx.globalAlpha = al * (air || up ? 0 : 1); S.quad([[x + s * 84 - w, 1, d], [x + s * 84 + w, 1, d], [x + s * 240 + w * 1.4, 1, d - 380], [x + s * 240 - w * 1.4, 1, d - 380]], '#f4fbff'); } ctx.globalAlpha = 1; });
      S.add(d - 1, z => S.at(z, x, y, () => {
        if (!air && !up) for (const s of [-1, 1]) { ctx.fillStyle = 'rgba(246,252,255,0.92)'; for (let i = 0; i < 9; i++) { const q = i / 8; ctx.beginPath(); ctx.arc(s * (76 + q * 95), 9 - Math.sin(q * 2.5) * 30 + Math.sin(t * 29 + i * 1.9 + s) * 3, 15 - q * 9, 0, TAU); ctx.fill(); } }
        const shot = u > 0.85 && u < hit ? 1 - (u - 0.85) / 0.3 : 0; S.boat({ t, jet: d > 1700 && u < 3.9 ? 1 : 0.35, steer: st * 0.7, roll: air ? Math.sin(a * 4) * 0.08 : st * 0.09, paint() { if (air) { v.hero(0, -46, -60, { s: 2.2, face: 1, mood: 'joy', air: true, shadow: false }); v.hero(1, 47, -58, { s: 2.2, face: -1, mood: 'joy', air: true, shadow: false }); } else { S.hero(0, -46, -62, { s: 2.25, look: st, hands: [[-13, -20 - st * 4], [13, -20 + st * 4]], wind: 0.3 }); const an = u < 1.6 ? 0.95 : 0.2; S.launcher(76, -120, an, shot, 1.06); S.hero(1, 47, -58, { s: 2.25, look: u < 1.6 ? 1 : 0, hands: [[4, -24], [14, -27]], wind: 0.3 }); } } });
      }));
      S.scene({ w: () => 360, c: () => 0, walls: [{ off: 0, h: 432, res: 1, tex: (i, side) => { const n = Math.floor(S.hash(i + 3, side) * 8); return { key: 'h' + n, paint: c => S.house(c, n) }; } }], sea: { far: '#3c4066', mid: '#1c2a52', near: '#0c1636', crest: '#8fb0ff', glint: '#ffd9a0' }, haze: '#6a5a8a', hz: 0.2, wave: null, foam: 0, moon: [810, 0.7, '#ffe6b8'] });
      ctx.restore();
    });
    Object.assign(V, keep);
  },
});
// ===== END 38-4 Speedboat Getaway =====
