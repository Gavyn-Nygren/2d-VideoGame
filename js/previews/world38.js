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
const pw38Pics = {};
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
  blurb: 'Climb the glass tower together: clamp when the searchlight passes, swing across the gaps.',
  loop: 5, still: 2.2,
  draw(v, t) {
    const c = v.ctx;
    pw38Night(v, { mx: 40, my: 30 });
    pw38City(v, 180, 0.5);
    // the tower: two glass columns with a gap (the neon "0") between
    for (const [x0, w] of [[40, 110], [196, 110]]) {
      c.fillStyle = '#1d4b5c'; c.fillRect(x0, 0, w, v.H);
      c.strokeStyle = '#9fb6be'; c.lineWidth = 1; for (let x = x0; x <= x0 + w; x += 22) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, v.H); c.stroke(); } for (let y = 6; y < v.H; y += 26) { c.beginPath(); c.moveTo(x0, y); c.lineTo(x0 + w, y); c.stroke(); }
      c.fillStyle = 'rgba(255,207,106,0.35)'; c.fillRect(x0 + 44, 58, 21, 25);
    }
    const ng = 0.6 + 0.4 * Math.sin(t * 6); c.strokeStyle = 'rgba(255,60,90,' + ng + ')'; c.lineWidth = 3; c.beginPath(); c.ellipse(173, 40, 12, 18, 0, 0, pw38TAU); c.stroke();
    // the searchlight sweeping across the left column
    const sx = 40 + 110 * v.pingpong(v.phase(t, 5)), on = Math.abs(sx - 92) < 26;
    c.fillStyle = 'rgba(255,250,210,0.18)'; c.beginPath(); c.moveTo(160, v.H + 20); c.lineTo(sx - 18, 95); c.lineTo(sx + 18, 95); c.fill();
    c.fillStyle = 'rgba(255,250,210,0.28)'; c.beginPath(); c.ellipse(sx, 100, 20, 14, 0, 0, pw38TAU); c.fill();
    // Pip clamped flat under it
    v.hero(0, 92, 116, { s: 1.1, face: 1, mood: on ? 'grit' : 'happy', sq: on ? 0.2 : 0 });
    if (on) v.pill('clamp!', 92, 82, { size: 9 });
    // Bo swinging across the gap on the rope
    const a = Math.sin(t * 1.26) * 0.9, ax = 150, ay = 70, L = 54, bx = ax + Math.sin(a) * L + 20, by = ay + Math.cos(a) * L;
    c.strokeStyle = '#d8a640'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(96, 104); c.quadraticCurveTo(130, 110, ax, ay); c.lineTo(bx, by - 26); c.stroke();
    v.hero(1, bx, by, { s: 1.1, face: 1, rot: -a * 0.5, mood: 'joy' });
  },
});
// ===== END 38-1 Skyscraper Window Climb =====

// ===== BEGIN 38-2 Laser Vault Heist =====
definePreview('Laser Vault Heist', {
  blurb: 'One bends the beams with a brass mirror, the other slides under them to the diamond.',
  loop: 4.5, still: 2.6,
  draw(v, t) {
    const c = v.ctx, fy = 150;
    c.fillStyle = '#10161c'; c.fillRect(0, 0, v.W, v.H);
    c.fillStyle = '#1a222a'; for (let x = 0; x < v.W; x += 40) c.fillRect(x, 20, 36, 120);
    c.fillStyle = '#e8e8e8'; for (let x = 0; x < v.W; x += 20) { c.fillStyle = (x / 20) % 2 ? '#1a1c20' : '#d8d8d8'; c.fillRect(x, fy, 20, 30); }
    // the green lens up on the wall
    c.fillStyle = '#5dff9a'; v.circle(64, 34, 6); c.fill(); c.fillStyle = 'rgba(93,255,154,0.25)'; v.circle(64, 34, 12); c.fill();
    // the beam from the left wall, bent up into the lens by Bo's mirror
    const flash = Math.sin(t * 10) > 0;
    pw38Beam(v, 0, 104, 64, 104); pw38Beam(v, 64, 104, 64, 40, '93,255,154');
    v.hero(1, 56, fy, { s: 1.2, face: 1, mood: 'grit' });
    c.save(); c.translate(64, 104); c.rotate(-Math.PI / 4); c.fillStyle = flash ? '#fff1c0' : '#d8a640'; c.fillRect(-7, -1.5, 14, 3); c.restore();
    c.strokeStyle = '#8a6420'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(60, 120); c.lineTo(64, 106); c.stroke();
    // waist-high beams and Pip sliding under them
    for (const x of [140, 190]) pw38Beam(v, x - 30, 128, x + 30, 128);
    pw38Beam(v, 120, 60, 260, 60);
    const k = v.seg(v.phase(t, 4.5), 0.1, 0.85), px = 100 + 150 * v.ease.inOut(k);
    v.hero(0, px, fy, { s: 1.2, face: 1, sq: k > 0.15 && k < 0.85 ? 0.55 : 0, rot: k > 0.15 && k < 0.85 ? -0.25 : 0, mood: 'wow' });
    // the diamond on its pillar
    c.fillStyle = '#4e5960'; c.fillRect(276, 112, 22, 38);
    c.fillStyle = '#7ee0ff'; c.beginPath(); c.moveTo(279, 104); c.lineTo(283, 98); c.lineTo(291, 98); c.lineTo(295, 104); c.lineTo(287, 112); c.fill();
    v.sparkle(287, 100, v.phase(t, 1.2));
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
  blurb: 'One steers, one works the gadgets: smoke, oil and Boost to shake Count Zero\'s fleet.',
  loop: 4, still: 1.6,
  draw(v, t) {
    const c = v.ctx, wy = 112;
    pw38Night(v, { mx: 280, my: 26 });
    pw38City(v, wy, 0.45, t * 20);
    // Zero Tower, small in the distance
    c.fillStyle = '#081c24'; c.fillRect(30, wy - 60, 10, 60); c.fillStyle = '#ff3a4a'; c.fillRect(34, wy - 64, 2, 3);
    const g = c.createLinearGradient(0, wy, 0, v.H); g.addColorStop(0, '#0f3a48'); g.addColorStop(1, '#05151c');
    c.fillStyle = g; c.fillRect(0, wy, v.W, v.H - wy);
    for (let i = 0; i < 24; i++) { const x = ((v.rand(i) * 400 - t * 160) % 400 + 400) % 400 - 40; c.fillStyle = 'rgba(160,210,230,0.12)'; c.fillRect(x, wy + 6 + v.rand(i + 9) * 60, 14, 1); }
    // the helicopter's light on the water
    const hx = 250 + Math.sin(t * 1.5) * 10;
    c.fillStyle = 'rgba(255,250,210,0.14)'; c.beginPath(); c.moveTo(hx, 26); c.lineTo(hx - 50, 150); c.lineTo(hx + 10, 150); c.fill();
    c.fillStyle = 'rgba(255,250,220,0.22)'; c.beginPath(); c.ellipse(hx - 20, 150, 32, 7, 0, 0, pw38TAU); c.fill();
    c.fillStyle = '#1a1c20'; c.beginPath(); c.ellipse(hx, 22, 18, 8, 0, 0, pw38TAU); c.fill(); c.fillRect(hx + 12, 19, 26, 3);
    const r = Math.sin(t * 40) * 26; c.strokeStyle = '#3a3e44'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(hx - r, 12); c.lineTo(hx + r, 12); c.stroke();
    pw38Zero(v, hx - 8, 30, { s: 0.4, face: -1, fist: true });
    // the smoke cloud and a spinning black boat behind
    for (let i = 0; i < 7; i++) { c.fillStyle = 'rgba(206,210,216,0.6)'; v.circle(40 + i * 14 + Math.sin(t * 2 + i) * 3, 132 - (i % 3) * 7, 12 + (i % 2) * 4); c.fill(); }
    c.save(); c.translate(30, 152); c.rotate(t * 5); c.fillStyle = '#121418'; c.beginPath(); c.moveTo(-22, 0); c.lineTo(20, 0); c.lineTo(24, -6); c.lineTo(-20, -6); c.fill(); c.restore();
    // the speedboat in mid-air off the ramp
    c.fillStyle = '#5a4a3a'; c.beginPath(); c.moveTo(100, 150); c.lineTo(140, 132); c.lineTo(140, 150); c.fill();
    const k = v.phase(t, 4), air = Math.sin(k * Math.PI), bx = 168, by = 140 - air * 34;
    c.save(); c.translate(bx, by); c.rotate(-0.2 + 0.3 * k);
    c.save(); c.beginPath(); c.rect(-40, -60, 90, 54); c.clip();
    v.hero(1, 8, 0, { s: 1, face: 1, mood: 'joy', vx: 260 });
    v.hero(0, -16, 0, { s: 1, face: -1, mood: 'grit', vx: 260 });
    c.restore();
    pw38Case(v, -4, -6, 0.6);
    c.fillStyle = '#7a1e24'; c.beginPath(); c.moveTo(-30, 0); c.lineTo(26, 0); c.lineTo(38, -10); c.lineTo(-28, -10); c.fill();
    c.fillStyle = '#f4f2ea'; c.fillRect(-28, -11, 64, 2);
    c.restore();
    for (let i = 0; i < 6; i++) { c.fillStyle = 'rgba(220,240,255,0.8)'; v.circle(bx - 34 - i * 5, by + 4 + Math.sin(t * 12 + i) * 3, 1.5); c.fill(); }
  },
});
// ===== END 38-4 Speedboat Getaway =====
