/* Pip & Bo - Level previews for World 22 Coral Deep (see js/previews/preview-core.js for how to write one).
   Every top-level name starts with pw22. The whole file is skipped when the preview engine isn't loaded yet. */
'use strict';

if (typeof definePreview === 'function') {
  // a painting from the levels' own art files, kept as a picture (k: how sharp)
  const pw22pics = new Map();
  const pw22pic = (c, key, w, h, ox, oy, x, y, s, paint) => { let cv = pw22pics.get(key); if (!cv) { cv = document.createElement('canvas'); cv.width = w * 2; cv.height = h * 2; const q = cv.getContext('2d'); q.scale(2, 2); q.translate(ox, oy); paint(q); pw22pics.set(key, cv); } c.drawImage(cv, x - ox * s, y - oy * s, w * s, h * s); };
  // ----- BEGIN 22-1 Submarine Duo preview -----
  // the giant squid is right behind the little sub; Bo's claw grabs a barrel and throws it: BOOM
  definePreview('Submarine Duo', {
    blurb: 'Pip steers, Bo works the claw: down to the dark, away from the giant squid.',
    loop: 6, still: 1.4,
    draw(v, t) {
      const c = v.ctx, run = t * 90, boom = v.seg(t, 3.1, 3.7), dz = t > 3.1 && t < 5.2; let g = c.createLinearGradient(0, 0, 0, 180); g.addColorStop(0, '#0f2a5a'); g.addColorStop(0.6, '#1b4c86'); g.addColorStop(1, '#122a58'); c.fillStyle = g; c.fillRect(0, 0, 320, 180);
      for (let i = 0; i < 5; i++) { const x = ((i * 90 - run * 0.3) % 450 + 450) % 450 - 60; c.fillStyle = 'rgba(60,110,170,0.35)'; c.beginPath(); c.moveTo(x - 34, 180); c.lineTo(x - 16, 40); c.lineTo(x + 12, 30); c.lineTo(x + 30, 180); c.fill(); }
      for (let i = 0; i < 3; i++) { const x = ((i * 170 + 90 - run) % 510 + 510) % 510 - 90; g = c.createRadialGradient(x, 130, 2, x, 130, 60); g.addColorStop(0, 'rgba(255,150,60,0.6)'); g.addColorStop(1, 'rgba(255,110,40,0)'); c.fillStyle = g; c.fillRect(x - 60, 70, 120, 110); c.fillStyle = '#4a2438'; c.beginPath(); c.moveTo(x - 13, 170); c.lineTo(x - 7, 132); c.lineTo(x + 7, 132); c.lineTo(x + 13, 170); c.fill(); c.fillStyle = '#ffc060'; c.beginPath(); c.ellipse(x, 132, 7, 2.4, 0, 0, 6.3); c.fill(); }
      for (const [f, col, rim, y0] of [[-1, '#1d2350', '#3f4f90', 24], [1, '#2a3064', '#93a4e0', 154]]) { c.beginPath(); c.moveTo(-6, f < 0 ? -5 : 185); for (let x = -6; x <= 330; x += 6) c.lineTo(x, y0 + Math.sin((x + run) * 0.021) * 8 + Math.sin((x + run) * 0.053) * 4); c.lineTo(330, f < 0 ? -5 : 185); c.closePath(); c.fillStyle = col; c.fill(); c.strokeStyle = rim; c.lineWidth = 2.6; c.stroke(); }
      for (let i = 0; i < 6; i++) { const x = ((i * 74 - run) % 444 + 444) % 444 - 40; pw22pic(c, 'cr' + i % 3, 60, 60, 30, 52, x, 154 + Math.sin((x + run) * 0.021) * 8 + 4, 0.42, q => SEA.bit(q, 'crystal', 42, i + 3)); }
      // the squid
      const qx = 74 - (dz ? 16 * v.ease.out(v.seg(t, 3.1, 3.4)) * (1 - v.seg(t, 4.5, 5.6)) : 0) + Math.sin(t * 2.1) * 3 + (dz ? Math.sin(t * 40) * 1.6 : 0), qy = 86 + Math.sin(t * 2.1 + 1) * 4;
      const limb = i => { const a = (i - 3) * 0.3; for (const [w, col] of [[11, '#3a1236'], [7.6, i & 1 ? '#c93c62' : '#e2526a'], [2, '#ff9a94']]) { c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); for (let k = 0; k <= 9; k++) { const u = k / 9; c.lineWidth = w; c.lineTo(qx + 4 + Math.cos(a * (1 - u * 0.5)) * 76 * u, qy + Math.sin(a) * (20 + 40 * Math.sin(u * 2.4)) + Math.sin(t * 6 - u * 4 + i * 1.7) * 12 * u - (w === 2 ? 2 : 0)); } c.stroke(); } };
      for (const i of [0, 1, 2]) limb(i); pw22pic(c, 'mantle', 420, 320, 372, 160, qx - 26, qy, 0.42, q => SUBart.mantle(q)); g = c.createRadialGradient(qx, qy - 14, 3, qx - 4, qy, 40); g.addColorStop(0, '#ff9a94'); g.addColorStop(0.5, '#e2526a'); g.addColorStop(1, '#8f2450'); c.fillStyle = '#3a1236'; c.beginPath(); c.ellipse(qx - 6, qy, 28, 33, 0, 0, 6.3); c.fill(); c.fillStyle = g; c.beginPath(); c.ellipse(qx - 6, qy, 26.4, 31.4, 0, 0, 6.3); c.fill(); for (const i of [5, 6]) limb(i);
      for (const [x, r] of [[-16, 12], [8, 10]]) { v.fillCircle(qx + x, qy - 12, r + 1.6, '#3a1236'); v.fillCircle(qx + x, qy - 12, r, '#ffe9a0'); v.fillCircle(qx + x + (dz ? 0 : 4), qy - 12, dz ? 2.4 : 4.4, '#1a1030'); if (!dz) { c.strokeStyle = '#3a1236'; c.lineWidth = 3; c.beginPath(); c.moveTo(qx + x - r, qy - 23 + (x > 0 ? 8 : 0)); c.lineTo(qx + x + r, qy - 23 + (x > 0 ? 0 : 8)); c.stroke(); } }
      c.fillStyle = '#4a1230'; c.beginPath(); c.ellipse(qx, qy + 12, 10, dz ? 8 : 5 + Math.abs(Math.sin(t * 7)) * 5, 0, 0, 6.3); c.fill();
      // the sub, its lamp and its claw
      const sx = 216 + Math.sin(t * 1.4) * 9, sy = 78 + Math.sin(t * 1.9) * 7, S = 0.62; g = c.createLinearGradient(sx + 40, 0, sx + 130, 0); g.addColorStop(0, 'rgba(255,248,200,0.5)'); g.addColorStop(1, 'rgba(255,248,200,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(sx + 42, sy - 8); c.lineTo(sx + 130, sy - 40); c.lineTo(sx + 130, sy + 28); c.lineTo(sx + 42, sy - 2); c.fill();
      c.fillStyle = '#ffe08a'; for (const k of [0, 2.1, 4.2]) { const h = Math.sin(t * 16 + k) * 13; c.beginPath(); c.ellipse(sx - 46, sy + 2 + h / 2, 2.6, Math.abs(h / 2) + 1, 0, 0, 6.3); c.fill(); }
      c.fillStyle = 'rgba(215,248,255,0.6)'; c.beginPath(); c.moveTo(sx - 23, sy - 16); c.bezierCurveTo(sx - 23, sy - 48, sx + 23, sy - 48, sx + 23, sy - 16); c.fill(); v.hero(1, sx - 10, sy - 13, { s: 0.6, face: 1, mood: 'wow', shadow: false }); v.hero(0, sx + 9, sy - 13, { s: 0.6, face: 1, mood: 'grit', shadow: false }); pw22pic(c, 'hull', 160, 100, 80, 46, sx, sy, S, q => SUBart.hull(q)); c.strokeStyle = '#0f6670'; c.lineWidth = 2.2; c.beginPath(); c.moveTo(sx - 23, sy - 17); c.bezierCurveTo(sx - 23, sy - 48, sx + 23, sy - 48, sx + 23, sy - 17); c.stroke();
      const pick = v.ease.inOut(v.seg(t, 1.2, 1.9)), swing = v.ease.inOut(v.seg(t, 2.1, 2.6)), home = v.ease.inOut(v.seg(t, 2.8, 3.4)); let tx = sx + 56, ty = sy + 36; tx = v.lerp(tx, sx + 44, pick); ty = v.lerp(ty, sy + 60, pick); tx = v.lerp(tx, sx - 60, swing); ty = v.lerp(ty, sy + 26, swing); tx = v.lerp(tx, sx + 56, home); ty = v.lerp(ty, sy + 36, home);
      const bar = (x, y, a) => { c.save(); c.translate(x, y); c.rotate(a); pw22pic(c, 'barrel', 56, 64, 28, 36, 0, 0, 0.6, q => SUBart.barrel(q)); c.restore(); }; if (t < 1.7) bar(v.lerp(sx + 230 - t * 90 + 0, sx + 44, v.seg(t, 1.2, 1.7)), v.lerp(142, sy + 62, v.seg(t, 1.2, 1.7)), 0.2); else if (t < 2.6) bar(tx, ty + 4, 0.2); else if (t < 3.1) { const u = v.seg(t, 2.6, 3.1); bar(v.lerp(sx - 60, qx + 14, u), v.lerp(sy + 28, qy, u) - Math.sin(u * 3.1) * 14, u * 9); }
      const ex = (sx + tx) / 2 + 8, ey = Math.min(sy + 24, (sy + 18 + ty) / 2) + 4; for (const [w, col] of [[8, '#0a3f4a'], [5.4, '#1fa89c'], [1.6, '#8ff5e6']]) { c.strokeStyle = col; c.lineWidth = w; c.lineJoin = 'round'; c.beginPath(); c.moveTo(sx, sy + 18); c.lineTo(ex, ey); c.lineTo(tx, ty); c.stroke(); } v.fillCircle(ex, ey, 4.4, '#ffc933'); v.fillCircle(sx, sy + 18, 4.8, '#ffc933'); v.fillCircle(tx, ty, 5.4, '#2a3346'); v.fillCircle(tx, ty, 4, '#6fa0ff');
      for (let i = 0; i < 5; i++) { const k = v.phase(t, 0.9, i * 0.18); v.circle(sx - 50 - k * 26, sy + 2 - k * 14 + i * 2, 1.4 + k * 2); c.strokeStyle = 'rgba(230,250,255,0.75)'; c.lineWidth = 1; c.stroke(); }
      if (boom > 0 && boom < 1) { for (const [r, col] of [[46, '#ff8a3c'], [32, '#ffd070'], [17, '#fffbe0']]) { c.globalAlpha = 1 - boom; v.fillCircle(qx + 16, qy, r * v.ease.out(boom), col); } c.globalAlpha = 1; } if (t > 3.1 && t < 4.4) v.label('BOOM!', qx + 40, 40 - v.seg(t, 3.1, 4.4) * 8, 20, v.c.gold);
      if (dz) for (let i = 0; i < 3; i++) v.star(qx - 6 + Math.cos(t * 5 + i * 2.1) * 26, qy - 38 + Math.sin(t * 5 + i * 2.1) * 5, 4.4, '#ffe27a', t * 3);
    },
  });
  // ----- END 22-1 Submarine Duo preview -----

  // ----- BEGIN 22-2 Treasure Diver Rope preview -----
  // Old Noodle's eyes light up in a hole; he shoots across the shaft; Bo yoinks the rope and Pip and the chest fly up into
  // his nose: BONK
  definePreview('Treasure Diver Rope', {
    blurb: 'Pip dives on the rope, Bo steers the bell. Mind the longest eel in the sea.',
    loop: 6, still: 3.05,
    draw(v, t) {
      const c = v.ctx, rise = t * 60, hit = t > 3.1, dz = v.seg(t, 3.1, 5.2); let g = c.createLinearGradient(0, 0, 0, 180); g.addColorStop(0, '#d888c8'); g.addColorStop(0.5, '#9a5cb8'); g.addColorStop(1, '#4a3484'); c.fillStyle = g; c.fillRect(0, 0, 320, 180);
      c.fillStyle = 'rgba(255,235,255,0.14)'; for (let k = 0; k < 4; k++) { const x = 70 + k * 56; c.beginPath(); c.moveTo(x, 0); c.lineTo(x + 20, 0); c.lineTo(x - 4, 180); c.lineTo(x - 40, 180); c.fill(); }
      for (let i = 0; i < 7; i++) { const y = ((i * 44 + rise * 0.4) % 260) - 30, x = 78 + (i * 67) % 170; c.fillStyle = 'rgba(110,60,150,0.4)'; c.beginPath(); c.ellipse(x, y, 26, 18, 0.3, 0, 6.3); c.fill(); }
      const wall = (y, s) => 46 + 9 * Math.sin((y - rise) * 0.034 + s * 2) + 5 * Math.sin((y - rise) * 0.09 + s);
      const body = pts => { for (const [w, col, d] of [[27, '#3a1230', 0], [23, '#7a2648', 0], [18, '#e0683f', -1.5], [8, '#ffb35c', -4]]) { c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); pts.forEach(p => c.lineTo(p[0], p[1] + d)); c.stroke(); } c.strokeStyle = '#ffe08a'; c.lineWidth = 4.6; c.lineCap = 'butt'; c.beginPath(); for (let i = 2; i < pts.length - 1; i += 4) { const a = pts[i - 1], b = pts[i + 1], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / d * 11, ny = (b[0] - a[0]) / d * 11; c.moveTo(pts[i][0] - nx, pts[i][1] - ny); c.lineTo(pts[i][0] + nx, pts[i][1] + ny); } c.stroke(); };
      // the loop he left on the way up, sliding down and out
      { const y0 = 150 + rise * 0.5 % 200, P = []; for (let i = 0; i <= 22; i++) { const u = i / 22; P.push([20 + u * 280, y0 + Math.sin(u * 3.14) * 26 - u * 24]); } if (t < 5.6) body(P); }
      // the lunge
      const ly = 112, go = v.seg(t, 2.55, 3.1), back = v.ease.inOut(v.seg(t, 4.5, 5.8)), hx = v.lerp(v.lerp(-60, 118, go), -80, back), hy = ly + (hit ? Math.sin(t * 9) * 5 + 10 * v.ease.out(v.seg(t, 3.1, 3.6)) : 0); if (t > 2.5) { const P = []; for (let i = 0; i <= 14; i++) { const u = i / 14; P.push([-30 + (hx + 24) * u, ly + (hy - ly) * u + Math.sin(u * 5 - t * 6) * 4 * u]); } body(P); }
      // walls with coral on them
      for (const s of [0, 1]) { const X = q => (s ? 320 - q : q); c.beginPath(); c.moveTo(X(-6), -6); for (let y = -6; y <= 186; y += 6) c.lineTo(X(wall(y, s)), y); c.lineTo(X(-6), 186); c.closePath(); g = c.createLinearGradient(X(0), 0, X(60), 0); g.addColorStop(0, '#3a2458'); g.addColorStop(1, '#8a5a9c'); c.fillStyle = g; c.fill(); c.strokeStyle = '#ffc0f0'; c.lineWidth = 2.2; c.stroke(); for (let i = 0; i < 4; i++) { const y = ((i * 62 + s * 30 + rise) % 248) - 30, k = ['anemone', 'stag', 'tube', 'fan'][(i + s) % 4]; c.save(); c.translate(X(wall(y, s) - 2), y); c.rotate(s ? -1.3 : 1.3); pw22pic(c, 'co' + k, 90, 90, 45, 80, 0, 0, 0.42, q => SEA.coral(q, k, 56, 4, { anemone: '#ff8fc0', stag: '#ffb35c', tube: '#7fe8ff', fan: '#c78fff' }[k])); c.restore(); } }
      // his head (over the wall)
      if (t > 2.55) { c.save(); c.translate(hx, hy); c.scale(0.5, 0.5); const jaw = hit ? 0.25 : 0.6; c.fillStyle = '#5a1c4a'; c.beginPath(); c.moveTo(-34, -26); c.quadraticCurveTo(-52, -66, -78, -58); c.quadraticCurveTo(-62, -34, -58, -14); c.fill(); c.save(); c.translate(-14, 12); c.rotate(jaw); c.fillStyle = '#3a1230'; c.beginPath(); c.moveTo(-26, -12); c.lineTo(66, -10); c.quadraticCurveTo(74, 6, 54, 13); c.quadraticCurveTo(10, 28, -28, 18); c.fill(); c.fillStyle = '#ffd6a0'; c.beginPath(); c.moveTo(-24, -8); c.lineTo(63, -6); c.quadraticCurveTo(68, 4, 52, 10); c.quadraticCurveTo(10, 23, -26, 14); c.fill(); c.fillStyle = '#fffdf0'; for (const q of [22, 38, 53]) { c.beginPath(); c.moveTo(q - 5, -7); c.lineTo(q + 1, -20); c.lineTo(q + 6, -7); c.fill(); } c.restore(); c.fillStyle = '#4a0f2a'; c.beginPath(); c.moveTo(-26, 2); c.lineTo(56, 6); c.lineTo(20, 26); c.fill(); c.fillStyle = '#3a1230'; c.beginPath(); c.moveTo(-52, 14); c.bezierCurveTo(-60, -40, 6, -46, 40, -26); c.bezierCurveTo(70, -20, 80, -2, 68, 8); c.quadraticCurveTo(20, 16, -52, 22); c.fill(); g = c.createLinearGradient(0, -38, 0, 14); g.addColorStop(0, '#ffb35c'); g.addColorStop(0.5, '#e0683f'); g.addColorStop(1, '#7a2648'); c.fillStyle = g; c.beginPath(); c.moveTo(-50, 11); c.bezierCurveTo(-55, -35, 6, -41, 38, -22); c.bezierCurveTo(66, -16, 75, -2, 65, 5); c.quadraticCurveTo(20, 12, -50, 18); c.fill(); c.fillStyle = '#fffdf0'; for (const q of [34, 48, 60]) { c.beginPath(); c.moveTo(q - 5, 6); c.lineTo(q + 1, 20); c.lineTo(q + 6, 5); c.fill(); } v.fillCircle(14, -17, 14.6, '#3a1230'); v.fillCircle(14, -17, 12.4, hit ? '#ffffff' : '#fff3a0'); if (hit) { c.strokeStyle = '#3a1230'; c.lineWidth = 2.6; c.beginPath(); for (let q = 0; q < 14; q += 0.5) c.lineTo(14 + Math.cos(q + t * 8) * q * 0.75, -17 + Math.sin(q + t * 8) * q * 0.75); c.stroke(); } else { v.fillCircle(18, -17, 5, '#1c1030'); c.strokeStyle = '#3a1230'; c.lineWidth = 7; c.beginPath(); c.moveTo(-3, -34); c.lineTo(29, -24); c.stroke(); } c.restore(); }
      else if (t > 1.2) { const y = ly + Math.sin(t * 50); c.fillStyle = '#160a1c'; c.beginPath(); c.ellipse(wall(ly, 0) - 6, y, 11, 17, 0, 0, 6.3); c.fill(); for (const d of [-5.5, 5.5]) { v.fillCircle(wall(ly, 0) - 4, y + d, 3.6, '#fff3a0'); v.fillCircle(wall(ly, 0) - 3, y + d, 1.5, '#160a1c'); } const k = 1 + Math.sin(t * 22) * 0.12; v.fillCircle(wall(ly, 0) + 24, y, 9.4 * k, '#ffffff'); v.fillCircle(wall(ly, 0) + 24, y, 8 * k, '#e8483a'); v.label('!', wall(ly, 0) + 24, y + 5, 14, '#ffffff'); }
      // the bell, the rope, Pip and the chest
      const bx = 176 + Math.sin(t * 1.3) * 6, by = 44 + Math.sin(t * 1.9) * 3, yo = v.ease.out(v.seg(t, 2.95, 3.25)) * (1 - v.ease.inOut(v.seg(t, 3.9, 5))), px = v.lerp(bx + 2, bx - 26, yo) + Math.sin(t * 2.1) * 3, py = v.lerp(118, 94, yo); c.strokeStyle = '#2a3546'; c.lineWidth = 2.4; c.beginPath(); c.moveTo(bx, by - 40); c.lineTo(bx, -5); c.stroke();
      c.strokeStyle = '#3a1a1c'; c.lineWidth = 4.6; c.beginPath(); c.moveTo(bx, by + 24); c.quadraticCurveTo(bx + 9 * yo + 5, (by + py) / 2, px, py - 15); c.stroke(); c.strokeStyle = '#e8564a'; c.lineWidth = 3; c.stroke(); c.strokeStyle = '#fff1e0'; c.setLineDash([4, 5]); c.stroke(); c.setLineDash([]);
      pw22pic(c, 'bellin', 90, 90, 45, 45, bx, by, 0.52, q => ROPart.bellIn(q)); v.hero(1, bx, by + 14, { s: 0.66, face: -1, mood: hit ? 'joy' : t > 1.2 ? 'wow' : 'happy', shadow: false }); pw22pic(c, 'bell', 140, 160, 70, 92, bx, by, 0.52, q => ROPart.bell(q));
      c.save(); c.translate(px, py + 4); c.rotate(Math.sin(t * 2.4) * 0.12 - yo * 0.6); pw22pic(c, 'rchest', 110, 84, 55, 72, 2, 33, 0.52, q => ROPart.chest(q, false)); c.restore(); v.hero(0, px, py + 9, { s: 0.66, face: -1, mood: hit ? 'grit' : t > 1.2 ? 'wow' : 'happy', shadow: false }); c.save(); c.translate(px, py); c.scale(-1, 1); pw22pic(c, 'rhelm', 50, 56, 25, 30, 0, 0, 0.66, q => ROPart.helmet(q)); c.restore();
      if (t > 2.9 && t < 3.6) v.label('Yoink!', bx + 62, by + 6 - v.seg(t, 2.9, 3.6) * 6, 15, '#a8e8ff'); if (hit && t < 4.4) { const b = v.seg(t, 3.1, 3.5); if (b < 1) { c.globalAlpha = 1 - b; v.fillCircle(144, 104, 26 * b, '#ffd070'); v.fillCircle(144, 104, 14 * b, '#fffbe0'); c.globalAlpha = 1; } v.label('BONK!', 106, 78 - v.seg(t, 3.1, 4.4) * 6, 21, v.c.gold); }
      if (hit && dz < 1) for (let i = 0; i < 3; i++) v.star(hx + 2 + Math.cos(t * 5 + i * 2.1) * 20, hy - 30 + Math.sin(t * 5 + i * 2.1) * 4, 4.4, '#ffe27a', t * 3);
      for (let i = 0; i < 6; i++) { const k = v.phase(t, 1.6, i * 0.27); c.strokeStyle = 'rgba(255,240,255,0.7)'; c.lineWidth = 1; v.circle(90 + (i * 53) % 160, 180 - k * 190, 1.5 + (i % 3)); c.stroke(); }
    },
  });
  // ----- END 22-2 Treasure Diver Rope preview -----

  // ----- BEGIN 22-3 Shipwreck Lights preview -----
  // Inside the dark sunken ship: Pip swims in carrying Glimmer the lantern fish, and its light shows a hidden lever.
  // Bo pulls it ("Clunk!"), the door slides up; Pip flashes and the grumpy pufferfish behind it says "Eek!" and swims
  // off; Bo grabs the coins the light shows. Confetti.
  const pw22wK = (v, t, a, b) => v.ease.inOut(v.seg(t, a, b));
  // Pip (the lantern) and Bo (the grabber): where they swim
  const pw22wPip = (v, t) => ({ x: v.lerp(v.lerp(v.lerp(30, 150, pw22wK(v, t, 0, 1.4)), 196, pw22wK(v, t, 3.0, 3.6)), 258, pw22wK(v, t, 4.3, 5.0)), y: v.lerp(v.lerp(96, 78, pw22wK(v, t, 0.4, 1.4)), 104, pw22wK(v, t, 4.3, 5.0)) + Math.sin(t * 2.4) * 2 });
  const pw22wBo = (v, t) => ({ x: v.lerp(v.lerp(v.lerp(6, 168, pw22wK(v, t, 0.3, 1.7)), 214, pw22wK(v, t, 3.1, 3.7)), 280, pw22wK(v, t, 4.4, 5.2)), y: v.lerp(v.lerp(130, 100, pw22wK(v, t, 0.8, 1.7)), 136, pw22wK(v, t, 4.4, 5.0)) + Math.sin(t * 2.1 + 1) * 2 });
  const pw22wGlimmer = (v, x, y, t) => {
    const c = v.ctx;
    v.fillCircle(x, y, 13, 'rgba(255,250,200,0.45)');
    c.fillStyle = '#ffc94a'; c.beginPath(); c.moveTo(x - 6, y); c.lineTo(x - 12, y - 4 + Math.sin(t * 9)); c.lineTo(x - 12, y + 4 - Math.sin(t * 9)); c.fill();
    c.fillStyle = '#ffd23f'; c.beginPath(); c.ellipse(x, y, 7, 6, 0, 0, Math.PI * 2); c.fill();
    c.strokeStyle = '#d99a2a'; c.lineWidth = 1; c.beginPath(); c.moveTo(x + 2, y - 5); c.quadraticCurveTo(x + 5, y - 11, x + 9, y - 8); c.stroke();
    v.fillCircle(x + 9, y - 8, 2.4, '#ffffff');
    v.fillCircle(x + 3, y - 1, 2.4, '#ffffff'); v.fillCircle(x + 3.6, y - 1, 1.3, '#1c1a36');
  };
  const pw22wPuffer = (v, x, y, r, mood) => {
    const c = v.ctx;
    c.fillStyle = '#f2a03a'; c.beginPath(); c.moveTo(x + r * 0.8, y); c.lineTo(x + r * 1.4, y - r * 0.4); c.lineTo(x + r * 1.4, y + r * 0.4); c.fill();
    if (mood === 'eek') { c.strokeStyle = '#c87a1a'; c.lineWidth = 1.4; for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2; c.beginPath(); c.moveTo(x + Math.cos(a) * r, y + Math.sin(a) * r); c.lineTo(x + Math.cos(a) * (r + 4), y + Math.sin(a) * (r + 4)); c.stroke(); } }
    v.fillCircle(x, y, r, '#ffd25a');
    v.fillCircle(x - r * 0.35, y - r * 0.2, r * 0.2, '#ffffff'); v.fillCircle(x - r * 0.35, y - r * 0.18, r * 0.1, '#1c1a36');
    c.strokeStyle = '#7a4a10'; c.lineWidth = 1.4;
    if (mood === 'grump') { c.beginPath(); c.moveTo(x - r * 0.62, y - r * 0.5); c.lineTo(x - r * 0.15, y - r * 0.38); c.stroke(); c.beginPath(); c.arc(x - r * 0.3, y + r * 0.45, r * 0.18, Math.PI + 0.3, -0.3); c.stroke(); }
    else if (mood === 'eek') { v.circle(x - r * 0.3, y + r * 0.35, r * 0.12); c.stroke(); }
    else { c.beginPath(); c.arc(x - r * 0.3, y + r * 0.25, r * 0.2, 0.2, Math.PI - 0.2); c.stroke(); }
  };
  definePreview('Shipwreck Lights', {
    blurb: 'One carries a glowing lantern fish, one opens the doors in its light.',
    loop: 6.4, still: 2.2,
    draw(v, t) {
      const c = v.ctx;
      // the ship's hull: planks, ribs, a porthole, the floor
      c.fillStyle = '#5f8fa0'; c.fillRect(0, 0, 320, 180);
      for (let r = 0; r < 7; r++) { c.fillStyle = r % 2 ? '#578797' : '#5f8fa0'; c.fillRect(0, 24 + r * 20, 320, 20); }
      c.fillStyle = '#3f6d7e'; for (let x = 40; x < 320; x += 110) c.fillRect(x, 24, 10, 140);
      c.fillStyle = '#5a3b20'; c.fillRect(0, 0, 320, 24); c.fillStyle = '#77522f'; c.fillRect(0, 16, 320, 8);
      c.fillStyle = '#9c7c48'; c.fillRect(0, 160, 320, 20); c.fillStyle = '#c7a46a'; c.fillRect(0, 160, 320, 4);
      v.fillCircle(96, 60, 12, '#e8c35a'); v.fillCircle(96, 60, 9, '#7fd8ea');
      // the barrel and a sleepy crab
      c.fillStyle = '#9a6a3e'; v.rr(18, 136, 22, 26, 6); c.fill();
      c.fillStyle = '#ff7a5c'; c.beginPath(); c.ellipse(128, 160, 9, 6, 0, Math.PI, Math.PI * 2); c.fill();
      // the bulkhead and its door (slides up once the lever is pulled)
      const open = pw22wK(v, t, 2.3, 3.0);
      c.fillStyle = '#77522f'; c.fillRect(226, 24, 18, 40);
      c.save(); c.beginPath(); c.rect(224, 64, 22, 96); c.clip();
      c.fillStyle = '#8c6440'; c.fillRect(227, 64 - open * 96, 16, 96); c.fillStyle = '#56606c'; c.fillRect(227, 90 - open * 96, 16, 4); c.fillRect(227, 130 - open * 96, 16, 4);
      c.restore();
      // hidden things: the lever, the coins (only seen in the light, see the darkness below)
      const pulled = t > 1.95;
      c.fillStyle = '#56606c'; v.rr(204, 52, 14, 11, 3); c.fill();
      c.save(); c.translate(211, 58); c.rotate(pulled ? 0.7 : -0.7); c.fillStyle = '#d9b45a'; c.fillRect(-1.5, -13, 3, 13); v.fillCircle(0, -14, 3.5, '#ff6b6b'); c.restore();
      const coins = [[262, 120, 4.95], [282, 132, 5.15], [302, 120, 5.35]];
      for (const [x, y, got] of coins) if (t < got) { const sq = Math.abs(Math.cos(t * 3 + x)); c.fillStyle = '#ffd96b'; c.beginPath(); c.ellipse(x, y, 4.5 * (0.3 + 0.7 * sq), 4.5, 0, 0, Math.PI * 2); c.fill(); }
      // the grumpy pufferfish behind the door, shooed by the flash
      const flashT = 3.55, pu = pw22wK(v, t, flashT + 0.35, flashT + 1.3);
      const px = v.lerp(272, 300, pu), py = v.lerp(100, 40, pu) - Math.sin(pu * Math.PI) * 10;
      pw22wPuffer(v, px, py, t > flashT && t < flashT + 0.6 ? 14 : 11, t < flashT ? 'grump' : t < flashT + 1.3 ? 'eek' : 'happy');
      // the darkness: a deep blue all over, with Glimmer's soft light circle (bigger in the flash)
      const pp = pw22wPip(v, t), bp = pw22wBo(v, t), gx = pp.x + 14, gy = pp.y - 16;
      const fl = t > flashT ? Math.max(0, 1 - Math.abs(t - flashT - 0.25) / 0.6) : 0;
      const R = 62 + fl * 90;
      const g = c.createRadialGradient(gx, gy, 0, gx, gy, R);
      g.addColorStop(0, 'rgba(8,18,52,0)'); g.addColorStop(0.55, 'rgba(8,18,52,0)'); g.addColorStop(1, 'rgba(8,18,52,0.8)');
      c.fillStyle = g; c.fillRect(0, 0, 320, 180);
      // plankton specks glow in the dark
      for (let k = 0; k < 12; k++) v.fillCircle((k * 53 + t * 4) % 320, 34 + (k * 37) % 120, 1.2, 'rgba(200,255,245,' + (0.4 + 0.3 * Math.sin(t * 2 + k)) + ')');
      // the players (bright on top of the dark), Glimmer, the claw
      v.hero(1, bp.x, bp.y + 12, { s: 0.85, face: 1, mood: t > 5.4 ? 'joy' : 'happy', shadow: false, rot: Math.sin(t * 2) * 0.05 });
      const reach = t > 1.6 && t < 2.1 ? 6 : 0;
      c.strokeStyle = '#d9b45a'; c.lineWidth = 2.2; c.lineCap = 'round'; c.beginPath(); c.moveTo(bp.x + 5, bp.y + 2); c.lineTo(bp.x + 14 + reach, bp.y); c.stroke();
      v.hero(0, pp.x, pp.y + 12, { s: 0.85, face: 1, mood: t > 5.4 ? 'joy' : 'happy', shadow: false, rot: Math.sin(t * 2.4) * 0.05 });
      pw22wGlimmer(v, gx, gy, t);
      if (fl > 0) v.fillCircle(gx, gy, R * 0.6, 'rgba(255,250,210,' + fl * 0.25 + ')');
      // words
      if (t > 1.95 && t < 2.8) v.label('Clunk!', 211, 36 - v.seg(t, 1.95, 2.8) * 6, 13, v.c.gold);
      if (t > flashT + 0.1 && t < flashT + 1.1) v.label('Eek!', px, py - 18, 13, '#ffe27a');
      if (t > 4.95 && t < 5.9) v.label('+3', 282, 108 - v.seg(t, 4.95, 5.9) * 8, 12, v.c.gold);
      if (t > 5.3) v.confetti(250, 80, v.seg(t, 5.3, 6.3), 16);
      if (t < 1.4) v.pill('Glimmer lights the way', 160, 166, { size: 10, col: '#e6fbff' });
    },
  });
  // ----- END 22-3 Shipwreck Lights preview -----

  // ----- BEGIN 22-4 Dolphin Race preview -----
  // Pip and Bo race their dolphins. Pip dives, then leaps high out of the water through a gold hoop ("Zoom!"); Bo gets
  // tangled in a seaweed patch; Pip swims first through the coral arch: confetti.
  const pw22rLoop = 6.6, pw22rArch = 520, pw22rSurf = 82, pw22rBed = 166, pw22rHoop = { x: 216, y: 42 }, pw22rWeed = 250;
  // (slows down past the arch so Pip stays in the picture for the cheer)
  const pw22rPipX = t => Math.min(30 + 72 * t + 40 * Math.max(0, t - 2.575), pw22rArch + 1 + 18 * Math.max(0, t - 5.3));
  const pw22rPipY = (v, t) => {
    if (t < 1.3) return 100 + 2 * Math.sin(t * 3);
    if (t < 1.9) return v.lerp(100, 138, v.ease.inOut(v.seg(t, 1.3, 1.9)));
    if (t < 2.2) return v.lerp(138, pw22rSurf, Math.pow(v.seg(t, 1.9, 2.2), 1.3));
    if (t < 2.95) { const u = (t - 2.2) / 0.75; return pw22rSurf - 4 * 44 * u * (1 - u); }
    if (t < 3.5) { const k = v.seg(t, 2.95, 3.5); return v.lerp(pw22rSurf, 100, k) + 14 * Math.sin(k * Math.PI); }
    return 100 + 2 * Math.sin(t * 3);
  };
  const pw22rBoX = (v, t) => 18 + 72 * t - 38 * v.clamp(t - 3.2, 0, 0.9);
  const pw22rBoY = t => 128 + 2 * Math.sin(t * 2.6 + 1);
  // a dolphin side-on (nose right) with its rider, at (x, y), tilted a
  const pw22rDolphin = (v, id, x, y, a, mood, t) => {
    const c = v.ctx, main = id ? '#6fb3c8' : '#a9a8dc', dark = id ? '#4f8fa8' : '#8584be', belly = id ? '#e6f7ff' : '#f7ecff';
    c.save(); c.translate(x, y); c.rotate(a); c.scale(0.55, 0.55);
    v.hero(id, -3, -13, { s: 0.8, face: 1, mood, shadow: false });
    const fa = Math.sin(t * 10 + id) * 0.35;
    c.save(); c.translate(-34, -2); c.rotate(fa);
    c.fillStyle = dark; c.beginPath(); c.moveTo(4, 0); c.quadraticCurveTo(-8, -4, -18, -14); c.quadraticCurveTo(-12, 0, -18, 13); c.quadraticCurveTo(-8, 4, 4, 0); c.closePath(); c.fill();
    c.restore();
    c.fillStyle = main; c.beginPath(); c.moveTo(-36, -2); c.bezierCurveTo(-20, -18, 12, -20, 28, -8); c.quadraticCurveTo(38, -4, 46, -1);
    c.quadraticCurveTo(48, 2, 44, 4); c.quadraticCurveTo(36, 6, 28, 8); c.bezierCurveTo(10, 16, -18, 12, -36, 2); c.closePath(); c.fill();
    c.fillStyle = belly; c.beginPath(); c.moveTo(-26, 4); c.bezierCurveTo(-8, 12, 16, 12, 32, 6); c.quadraticCurveTo(14, 6, -26, 4); c.closePath(); c.fill();
    c.fillStyle = dark; c.beginPath(); c.moveTo(-14, -13); c.quadraticCurveTo(-18, -26, -26, -30); c.quadraticCurveTo(-12, -26, -2, -15); c.closePath(); c.fill();
    c.beginPath(); c.moveTo(8, 6); c.quadraticCurveTo(2, 18, -6, 20); c.quadraticCurveTo(0, 12, 0, 6); c.closePath(); c.fill();
    c.fillStyle = id ? v.c.bo : v.c.pip; v.rr(-12, -17, 20, 7, 3.5); c.fill();
    v.fillCircle(30, -5, 2.6, v.c.ink); v.fillCircle(30.8, -5.8, 1, '#fff');
    c.strokeStyle = 'rgba(40,40,70,0.7)'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(32, 3); c.quadraticCurveTo(38, 5, 44, 2); c.stroke();
    c.restore();
  };
  const pw22rAngle = (v, fx, fy, t) => v.clamp(Math.atan2(fy(t + 0.03) - fy(t - 0.03), fx(t + 0.03) - fx(t - 0.03)), -0.8, 0.8);
  definePreview('Dolphin Race', {
    blurb: 'Ride a dolphin! Leap through gold hoops for speed, dodge the seaweed.',
    loop: pw22rLoop,
    still: 2.55,
    draw(v, t) {
      const c = v.ctx, px = pw22rPipX(t), py = pw22rPipY(v, t), bx = pw22rBoX(v, t), by = pw22rBoY(t);
      const cam = v.clamp(px - 140, 0, pw22rArch - 250), sx = x => x - cam;
      // sky, sun, clouds, a palm island
      let g = c.createLinearGradient(0, 0, 0, pw22rSurf); g.addColorStop(0, '#4fc3f0'); g.addColorStop(1, '#c6f0ff');
      c.fillStyle = g; c.fillRect(0, 0, v.W, pw22rSurf);
      v.fillCircle(270, 26, 20, 'rgba(255,248,205,0.5)'); v.fillCircle(270, 26, 12, '#fff7d6');
      for (let i = 0; i < 4; i++) { const x = ((i * 110 - cam * 0.2) % 440 + 440) % 440 - 60; v.cloud(x, 22 + (i % 2) * 18, 0.7); }
      const ix = ((140 - cam * 0.25) % 420 + 420) % 420 - 60;
      c.fillStyle = '#8fd0a0'; c.beginPath(); c.moveTo(ix - 50, pw22rSurf); c.quadraticCurveTo(ix, pw22rSurf - 26, ix + 50, pw22rSurf); c.fill();
      v.line(ix, pw22rSurf - 12, ix + 5, pw22rSurf - 32, '#9a6a3e', 2.5);
      c.fillStyle = '#3fae5a'; for (let k = -2; k <= 2; k++) { c.save(); c.translate(ix + 5, pw22rSurf - 32); c.rotate(-Math.PI / 2 + k * 0.62); c.beginPath(); c.ellipse(8, 0, 9, 2.5, 0.25, 0, Math.PI * 2); c.fill(); c.restore(); }
      // the sea, sunbeams, the seabed
      g = c.createLinearGradient(0, pw22rSurf, 0, v.H); g.addColorStop(0, '#52d9d6'); g.addColorStop(0.5, '#2a9fc4'); g.addColorStop(1, '#17699a');
      c.fillStyle = g; c.fillRect(0, pw22rSurf, v.W, v.H - pw22rSurf);
      c.fillStyle = 'rgba(255,255,240,0.09)';
      for (let i = 0; i < 4; i++) { const x = ((i * 100 - cam * 0.4) % 400 + 400) % 400 - 60; c.beginPath(); c.moveTo(x, pw22rSurf); c.lineTo(x + 22, pw22rSurf); c.lineTo(x + 66, pw22rBed); c.lineTo(x + 30, pw22rBed); c.closePath(); c.fill(); }
      c.fillStyle = '#f6e2a6'; c.fillRect(0, pw22rBed, v.W, v.H - pw22rBed);
      for (let i = -1; i < 9; i++) {
        const n = Math.floor(cam / 44) + i, x = n * 44 - cam, col = ['#ff7f9f', '#ffa25a', '#c88dff'][((n % 3) + 3) % 3];
        if (v.rand(n) < 0.5) { v.line(x, pw22rBed + 2, x, pw22rBed - 5, col, 2.5); for (const k of [-1, 0, 1]) { v.line(x, pw22rBed - 4, x + k * 6, pw22rBed - 11 - (k ? 0 : 3), col, 2.5); v.fillCircle(x + k * 6, pw22rBed - 11 - (k ? 0 : 3), 1.8, col); } }
      }
      // the seaweed patch Bo bumps into
      const wx = sx(pw22rWeed);
      if (wx > -30 && wx < v.W + 30) for (const [dx, col] of [[-5, '#2f8f4a'], [5, '#3fa85a'], [0, '#5fc86a']]) {
        c.strokeStyle = col; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); c.moveTo(wx + dx, pw22rBed + 4);
        for (let k = 1; k <= 6; k++) c.lineTo(wx + dx + Math.sin(t * 1.6 + k * 0.8 + dx) * (1 + k * 0.6), pw22rBed + 4 - (pw22rBed - 102) * k / 6);
        c.stroke(); c.lineCap = 'butt';
      }
      // the coral arch at the finish
      const ax = sx(pw22rArch);
      if (ax < v.W + 60) {
        c.strokeStyle = '#ff8fa8'; c.lineWidth = 9; c.lineCap = 'round';
        c.beginPath(); c.moveTo(ax - 32, pw22rBed); c.quadraticCurveTo(ax - 40, pw22rSurf - 20, ax, pw22rSurf - 62); c.quadraticCurveTo(ax + 40, pw22rSurf - 20, ax + 32, pw22rBed); c.stroke(); c.lineCap = 'butt';
        for (let y = pw22rSurf - 50, k = 0; y < pw22rBed; y += 8, k++) { c.fillStyle = k % 2 ? '#fff' : '#5a4a8a'; c.fillRect(ax - 2, y, 4, 8); }
      }
      // the gold hoop (back half), on its float pole
      const hx = sx(pw22rHoop.x), got = t > 2.575;
      v.line(hx, pw22rHoop.y + 15, hx, pw22rSurf, 'rgba(255,255,255,0.8)', 1);
      c.lineWidth = 3; c.strokeStyle = got ? 'rgba(255,214,90,0.55)' : v.c.gold;
      c.beginPath(); c.ellipse(hx, pw22rHoop.y, 5, 15, 0, Math.PI / 2, Math.PI * 1.5); c.stroke();
      // the dolphins (Bo behind)
      const boBump = t > 3.2 && t < 3.9, boA = boBump ? Math.sin((t - 3.2) * 26) * 0.3 : 0.04 * Math.sin(t * 2);
      pw22rDolphin(v, 1, sx(bx), by, boA, boBump ? 'dizzy' : 'happy', t);
      const pipA = pw22rAngle(v, pw22rPipX, x => pw22rPipY(v, x), t);
      pw22rDolphin(v, 0, sx(px), py, pipA, t > 5.3 ? 'joy' : t > 2.2 && t < 3.0 ? 'wow' : 'happy', t);
      // the hoop's front half, the wavy surface line over everything
      c.lineWidth = 3; c.strokeStyle = got ? 'rgba(255,214,90,0.55)' : v.c.gold;
      c.beginPath(); c.ellipse(hx, pw22rHoop.y, 5, 15, 0, -Math.PI / 2, Math.PI / 2); c.stroke();
      c.strokeStyle = 'rgba(255,255,255,0.85)'; c.lineWidth = 1.5; c.beginPath();
      for (let x = 0; x <= v.W; x += 8) c.lineTo(x, pw22rSurf + Math.sin((x + cam) / 18 + t * 2.4) * 1.2);
      c.stroke();
      // splashes and bubbles
      if (t > 2.15 && t < 2.5) v.puff(sx(pw22rPipX(2.2)), pw22rSurf, v.seg(t, 2.15, 2.5));
      if (t > 2.9 && t < 3.3) v.puff(sx(pw22rPipX(2.95)), pw22rSurf, v.seg(t, 2.9, 3.3));
      for (let i = 0; i < 6; i++) { const ph = (t * 0.8 + i / 6) % 1, x = ((i * 53 - cam * 0.6) % 320 + 320) % 320; c.strokeStyle = 'rgba(255,255,255,' + (0.6 * (1 - ph)).toFixed(2) + ')'; c.lineWidth = 1; v.circle(x, pw22rBed - 6 - ph * 70, 2 + i % 2); c.stroke(); }
      // words
      if (t < 1.2) v.pill('▲ ▼ swim · action: leap!', 160, 160, { size: 9 });
      if (t > 1.3 && t < 1.95) v.label('Dive...', sx(px), py + 22, 10, '#fff');
      if (t > 2.55 && t < 3.2) { v.label('Zoom!', sx(px) + 6, py - 20, 12, v.c.gold); for (let i = 0; i < 4; i++) v.sparkle(hx + Math.cos(i * 1.6) * 10, pw22rHoop.y + Math.sin(i * 1.6) * 14, v.seg(t, 2.57, 3.0), '#fff', 4); }
      if (boBump) v.label('Tangled!', sx(bx), by - 22, 10, '#fff');
      if (t > 5.3) { v.label('Pip wins!', 160, 36, 20, v.c.pip); v.confetti(ax, 40, v.seg(t, 5.3, 6.5)); }
    },
  });
  // ----- END 22-4 Dolphin Race preview -----

}
