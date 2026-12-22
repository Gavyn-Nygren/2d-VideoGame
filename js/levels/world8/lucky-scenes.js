/* Pip & Bo - World 8 scenery that slides behind a moving camera (js/backdrop.js): the hall of the Lucky Palace and the inside of
   its biggest slot machine (8-3). Painted with LUCKY (lucky-kit.js), CASTLE.gear and the brushes. */
'use strict';

Backdrop.scene('slothall', {
  sky(c, w, h) { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#4a1a2c'); g.addColorStop(0.7, '#8a3a3c'); g.addColorStop(1, '#5a2430'); c.fillStyle = g; c.fillRect(0, 0, w, h); },
  layers: [
    { par: 0.1, w: 1.5, tall: 200, blur: 0.5, paint(c, w, h) { // the far wall: windows on the town, columns, a gallery
      LUCKY.paper(c, 0, -200, w, h + 200, { col: '#84303f', ink: '#9a4250', s: 58 }); for (let i = 0; i < 5; i++) { const x = (i + 0.5) / 5 * w; c.save(); c.translate(x, 400); c.fillStyle = '#3a1420'; rrOn(c, -62, -300, 124, 300, 60); c.fill(); c.fillStyle = '#d9a441'; rrOn(c, -57, -295, 114, 292, 56); c.fill(); c.save(); rrOn(c, -50, -288, 100, 280, 50); c.clip(); const n = c.createLinearGradient(0, -290, 0, 0); n.addColorStop(0, '#1c2c56'); n.addColorStop(0.7, '#8a6a92'); n.addColorStop(1, '#e8a07a'); c.fillStyle = n; c.fillRect(-60, -300, 120, 300); c.translate(-60, -150); LUCKY.city(c, 120, 146, { seed: i * 7 + 3, far: 0.35, haze: '#7a6a92', top: 0.8 }); c.restore(); LUCKY.brass(c, -2, -288, 4, 280, 1); LUCKY.brass(c, -50, -150, 100, 4, 1); LUCKY.curtain(c, -78, -304, 34, 304, '#a82c3c', { fringe: false }); LUCKY.curtain(c, 44, -304, 34, 304, '#a82c3c', { fringe: false }); c.restore(); }
      for (let i = 0; i < 5; i++) LUCKY.column(c, i / 5 * w + (i ? 0 : 4), 430, 34, 560); LUCKY.wain(c, 0, 400, w, 60, '#6a3428', 60); c.fillStyle = '#4a2028'; c.fillRect(0, 456, w, h - 456); LUCKY.brass(c, 0, 60, w, 10, 3); for (let x = 8; x < w; x += 26) LUCKY.brass(c, x, 30, 5, 32, 1, '#b8762e'); LUCKY.brass(c, 0, 24, w, 7, 3);
    } },
    { par: 0.24, w: 1.7, tall: 200, paint(c, w, h, R, p) { // chandeliers, rows of machines, palms, guests
      for (const u of [0.18, 0.52, 0.86]) { c.save(); c.translate(u * w, 70); LUCKY.chandelier(c, 150, u * 10 | 0); c.restore(); c.strokeStyle = '#8a5a2a'; c.lineWidth = 3; c.beginPath(); c.moveTo(u * w, -200); c.lineTo(u * w, 0); c.stroke(); } const f = c.createLinearGradient(0, 440, 0, h); f.addColorStop(0, '#8a2c3c'); f.addColorStop(1, '#4a1626'); c.fillStyle = f; c.fillRect(0, 446, w, h - 446); c.fillStyle = 'rgba(255,214,140,0.3)'; for (let x = 0; x < w; x += 68) { c.save(); c.translate(x + 34, 478); c.scale(1, 0.4); LUCKY.suit(c, ['diamond', 'club', 'heart'][(x / 68) % 3 | 0], 0, 0, 12); c.restore(); }
      for (let i = 0; i < 12; i++) { const x = (i + 0.5) / 12 * w; if (i % 6 === 5) { p(x, 70, X => { c.save(); c.translate(X, 462); LUCKY.palm(c, 170, i); c.restore(); }); continue; } p(x, 60, X => { c.save(); c.translate(X, 460); LUCKY.machine(c, 150, ['#b8404a', '#2f7a72', '#c98236', '#4a5a9a'][i % 4], i + 2); c.restore(); }); }
    } },
  ],
});

Backdrop.scene('slotalley', { // behind the glass front: warm light, the hall blurred beyond it
  sky(c, w, h, R) { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#6a2438'); g.addColorStop(0.45, '#d87a52'); g.addColorStop(0.75, '#e8a868'); g.addColorStop(1, '#7a3038'); c.fillStyle = g; c.fillRect(0, 0, w, h); for (let i = 0; i < 90; i++) { const x = R(0, w), y = R(20, h * 0.85), r = R(8, 34); c.fillStyle = Brush.a(['#ffe0a0', '#ffc27a', '#ff9a7a', '#a8e0d0', '#ffd0b0'][i % 5], R(0.08, 0.26)); circleOn(c, x, y, r); c.fill(); c.strokeStyle = 'rgba(255,244,214,0.16)'; c.lineWidth = 1.4; c.stroke(); } },
  layers: [
    { par: 0.07, w: 1.4, tall: 160, blur: 1.2, paint(c, w, h) { // the painted glass, seen from behind: the letters run the wrong way
      c.save(); c.translate(w * 0.5, 170); c.scale(-1, 1); c.globalAlpha = 0.5; c.font = '190px ' + LUCKY.FONT; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#c23a48'; c.fillText('SEVENS', 0, 0); c.globalAlpha = 0.7; c.strokeStyle = '#ffe9b8'; c.lineWidth = 6; c.strokeText('SEVENS', 0, 0); c.restore(); for (let i = 0; i < 9; i++) { const x = i / 9 * w; LUCKY.brass(c, x - 6, -160, 12, h + 200, 3, '#9a5a2c'); } for (const y of [-60, 300, 470]) LUCKY.brass(c, 0, y, w, 12, 3, '#9a5a2c');
    } },
    { par: 0.17, w: 1.6, tall: 260, blur: 0.7, paint(c, w, h, R) { // more reels, row behind row
      for (let i = 0; i < 9; i++) { const x = (i + 0.5) / 9 * w, y0 = -260 + (i % 3) * 60, y1 = h - 40 - (i % 4) * 34, hw = 46; c.fillStyle = '#4a1c28'; c.fillRect(x - hw - 8, y0, hw * 2 + 16, y1 - y0); for (let y = y0; y < y1; y += 84) { c.fillStyle = '#e8c8a0'; c.fillRect(x - hw, y + 2, hw * 2, 80); c.save(); c.translate(x, y + 42); LUCKY.fruit(c, R.pick(['cherry', 'lemon', 'bell', 'melon', 'seven', 'star']), 25); c.restore(); c.fillStyle = '#a8702c'; c.fillRect(x - hw - 3, y, hw * 2 + 6, 6); } const g = c.createLinearGradient(x - hw, 0, x + hw, 0); g.addColorStop(0, 'rgba(90,30,40,0.6)'); g.addColorStop(0.5, 'rgba(160,70,60,0.28)'); g.addColorStop(1, 'rgba(90,30,40,0.6)'); c.fillStyle = g; c.fillRect(x - hw, y0, hw * 2, y1 - y0); for (const s of [-1, 1]) LUCKY.brass(c, x + s * (hw + 6) - 5, y0, 10, y1 - y0, 3, '#8a4a24'); LUCKY.brass(c, x - hw - 16, y1 - 6, hw * 2 + 32, 22, 6, '#8a4a24'); }
      const v = c.createLinearGradient(0, h * 0.55, 0, h); v.addColorStop(0, 'rgba(60,18,34,0)'); v.addColorStop(1, 'rgba(60,18,34,0.85)'); c.fillStyle = v; c.fillRect(0, 0, w, h);
    } },
    { par: 0.36, w: 1.8, tall: 260, paint(c, w, h, R) { // rods, rollers, cables, lamps close by
      for (const y of [-190, -20]) { LUCKY.brass(c, 0, y, w, 15, 4, '#8a5230'); for (let x = 30; x < w; x += 150) { c.save(); c.translate(x, y + 8); CASTLE.gear(c, 27, 12, '#a86a34'); c.restore(); } } for (let i = 0; i < 6; i++) { const x = (i + 0.3) / 6 * w; LUCKY.brass(c, x - 7, -260, 14, h + 260, 4, '#6a3a2c'); for (let y = -200; y < h; y += 110) { c.fillStyle = '#4a2420'; rrOn(c, x - 13, y, 26, 18, 5); c.fill(); } } for (let i = 0; i < 9; i++) { const x0 = R(0, w * 0.85), l = R(90, 260), y = R(-40, 80), d = R(50, 150); c.strokeStyle = ['#5a1e30', '#3f5a62', '#7a4a24'][i % 3]; c.lineWidth = R(4, 8); c.beginPath(); c.moveTo(x0, y); c.quadraticCurveTo(x0 + l / 2, y + d, x0 + l, y - 8); c.stroke(); }
      c.fillStyle = '#4a1a2a'; c.beginPath(); c.moveTo(0, h); for (let i = 0; i <= 40; i++) c.lineTo(i / 40 * w, h - 46 - Math.abs(Math.sin(i / 40 * 9.42)) * 34); c.lineTo(w, h); c.fill();
    } },
  ],
});

Backdrop.scene('slotworks', { // the engine room: steel, oil, brass wheels
  sky(c, w, h) { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#16202f'); g.addColorStop(0.5, '#33566a'); g.addColorStop(0.75, '#4a6f78'); g.addColorStop(1, '#1c2a3a'); c.fillStyle = g; c.fillRect(0, 0, w, h); const r = c.createRadialGradient(w * 0.62, h * 0.5, 10, w * 0.62, h * 0.5, 420); r.addColorStop(0, 'rgba(255,214,150,0.5)'); r.addColorStop(1, 'rgba(255,214,150,0)'); c.fillStyle = r; c.fillRect(0, 0, w, h); },
  layers: [
    { par: 0.07, w: 1.4, tall: 200, blur: 1.4, paint(c, w, h, R, p) { for (let i = 0; i < 11; i++) { const x = R(0, w), y = R(-60, h - 60), r = R(50, 130), col = R.pick(['#3f6474', '#4a7280', '#5a7a7c', '#6a6a5c']); p(x, r + 6, X => { c.save(); c.translate(X, y); c.rotate(R(0, 1)); CASTLE.gear(c, r, Math.round(r / 6), col, { spokes: 5 }); c.restore(); }); } for (let i = 0; i < 8; i++) { const x = (i + 0.5) / 8 * w; c.fillStyle = 'rgba(20,34,48,0.5)'; c.fillRect(x - 12, -200, 24, h + 200); } } },
    { par: 0.18, w: 1.6, tall: 240, blur: 0.4, paint(c, w, h, R, p) { // pipes with bends, tanks, ladders, a few lamps
      const pipe = (pts, r, col) => { for (const [k, l] of [['#141c2a', r * 2 + 4], [col, r * 2], [Brush.lite(col, 0.35), r * 0.7]]) { c.strokeStyle = k; c.lineWidth = l; c.lineJoin = 'round'; c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.stroke(); } }; for (let i = 0; i < 9; i++) { const x = (i + R(0.1, 0.8)) / 9 * w, y = R(60, 400), x1 = Math.min(w - 10, x + R(60, 220)); pipe([[x, -240], [x, y], [x1, y], [x1, h + 20]], R(8, 17), R.pick(['#4f6a80', '#7a6a4c', '#5a7a86', '#8a5a3c'])); LUCKY.brass(c, x - 20, y - 60, 40, 12, 3, '#6a7a8c'); }
      for (const [u, s] of [[0.14, 1], [0.46, 1.2], [0.78, 0.95]]) p(u * w, 90, X => { c.save(); c.translate(X, h - 40); c.scale(s, s); const g = c.createLinearGradient(-60, 0, 60, 0); g.addColorStop(0, '#2c4050'); g.addColorStop(0.65, '#7a96a4'); g.addColorStop(1, '#3a5262'); c.fillStyle = g; rrOn(c, -60, -190, 120, 230, 40); c.fill(); for (const y of [-150, -90, -30]) LUCKY.brass(c, -62, y, 124, 8, 3, '#8a7a5c'); c.fillStyle = '#fff3d8'; circleOn(c, 8, -118, 17); c.fill(); c.strokeStyle = '#3a2c34'; c.lineWidth = 3; c.stroke(); c.beginPath(); c.moveTo(8, -118); c.lineTo(18, -126); c.stroke(); c.restore(); }); for (let i = 0; i < 7; i++) { const x = R(20, w - 20), y = R(40, 380); LUCKY.bulb(c, x, y, 7); }
    } },
    { par: 0.36, w: 1.8, tall: 260, paint(c, w, h, R, p) { // beams, chains, big cogs near
      for (const y of [-150, 0]) { c.fillStyle = '#1c2636'; c.fillRect(0, y, w, 26); c.fillStyle = '#3f5264'; c.fillRect(0, y + 2, w, 9); c.fillStyle = '#6a7f92'; for (let x = 14; x < w; x += 40) { circleOn(c, x, y + 17, 3); c.fill(); } } for (let i = 0; i < 5; i++) { const x = (i + 0.5) / 5 * w; c.strokeStyle = '#18202e'; c.lineWidth = 7; c.setLineDash([9, 5]); c.beginPath(); c.moveTo(x, -260); c.lineTo(x, 90 + i % 3 * 60); c.stroke(); c.setLineDash([]); p(x + 80, 90, X => { c.save(); c.translate(X, h + 6 - (i % 2) * 20); CASTLE.gear(c, 78, 17, i & 1 ? '#7a5a34' : '#55677a', { spokes: 5 }); c.restore(); }); }
    } },
  ],
  live(t, k, at) { if (k !== 1) return; for (const [x, y, r, n, col, w] of [[260, 170, 62, 14, '#a8814a', 0.5], [345, 236, 40, 9, '#7f93a6', -0.78], [900, 130, 74, 16, '#8a9aac', -0.4], [1260, 260, 56, 12, '#b08a4a', 0.6], [1330, 190, 38, 8, '#7f93a6', -0.9]]) { const q = at(x, y); if (!q.on) continue; ctx.save(); ctx.translate(q.x, q.y); ctx.scale(q.s, q.s); ctx.rotate(t * w); blitSprite(artSprite('swork' + r, r * 2.4, r * 2.4, r * 1.2, r * 1.2, c => CASTLE.gear(c, r, n, col, { spokes: 5 }), 1.2), 0, 0); ctx.restore(); } },
});

Backdrop.scene('slotchute', { // the way to the mouth: copper and gold light
  sky(c, w, h) { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#4a2018'); g.addColorStop(0.45, '#c97a34'); g.addColorStop(0.7, '#f0b85a'); g.addColorStop(1, '#6a2c1c'); c.fillStyle = g; c.fillRect(0, 0, w, h); },
  layers: [
    { par: 0.08, w: 1.4, tall: 200, blur: 1.2, paint(c, w, h, R) { for (let i = 0; i < 7; i++) { const x = (i + 0.5) / 7 * w, ww = R(34, 80), g = c.createLinearGradient(x - ww, 0, x + ww, 0); g.addColorStop(0, 'rgba(255,214,110,0)'); g.addColorStop(0.5, 'rgba(255,226,140,0.7)'); g.addColorStop(1, 'rgba(255,214,110,0)'); c.fillStyle = g; c.fillRect(x - ww, -200, ww * 2, h + 200); for (let k = 0; k < 40; k++) { c.fillStyle = R() < 0.5 ? 'rgba(255,240,170,0.8)' : 'rgba(200,130,40,0.7)'; c.beginPath(); c.ellipse(x + R(-ww, ww) * 0.6, R(-190, h), R(4, 8), R(2, 7), R(0, 3), 0, 6.3); c.fill(); } } } },
    { par: 0.2, w: 1.6, tall: 220, paint(c, w, h, R, p) { // ribs of the big copper pipe, hills of coins
      for (let i = 0; i < 8; i++) { const x = i / 8 * w + 20, g = c.createLinearGradient(x, 0, x + 34, 0); g.addColorStop(0, '#5a2816'); g.addColorStop(0.5, '#e09a52'); g.addColorStop(1, '#7a3a1c'); c.fillStyle = g; c.fillRect(x, -220, 34, h + 220); c.fillStyle = '#4a2010'; for (let y = -200; y < h; y += 46) { circleOn(c, x + 17, y, 4.4); c.fill(); c.fillStyle = '#ffcf8a'; circleOn(c, x + 16, y - 1, 2); c.fill(); c.fillStyle = '#4a2010'; } } for (let i = 0; i < 6; i++) p((i + 0.5) / 6 * w, 190, X => { c.save(); c.translate(X, h + 8); LUCKY.coins(c, 340, 90 + (i * 37) % 80, i + 4); c.restore(); });
    } },
    { par: 0.4, w: 1.8, tall: 220, paint(c, w, h, R) { for (const y of [-120, 16]) { for (const [k, l] of [['#3a180e', 32], ['#a85a2c', 26], ['#f0b070', 8]]) { c.strokeStyle = k; c.lineWidth = l; c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); } for (let x = 60; x < w; x += 190) LUCKY.brass(c, x, y - 20, 22, 40, 5); } for (let i = 0; i < 7; i++) { const x = (i + 0.4) / 7 * w; LUCKY.bulb(c, x, 44, 10); c.strokeStyle = '#3a180e'; c.lineWidth = 3; c.beginPath(); c.moveTo(x, 20); c.lineTo(x, 34); c.stroke(); } } },
  ],
});

// The body of the great slot machine (theme.terrain body 'slotbox'): panels of 3 x 3 tiles with vents, gear windows, gauges,
// cables and painted suits; every part of the machine has its own wood or steel
const SLOTBOX = [
  [27, { a: '#6a2a38', b: '#551f2e', line: '#2c0f1a', trim: '#b8762e', dark: '#1f0a14', art: '#8a3a46' }],   // the hall
  [98, { a: '#6d4032', b: '#5b3329', line: '#2e1614', trim: '#b8762e', dark: '#1d0c10', art: '#87523c' }],   // reel alley: mahogany
  [172, { a: '#4b5a6c', b: '#3f4c5e', line: '#1b2230', trim: '#7f8ea8', dark: '#121826', art: '#63748a' }],  // the works: steel
  [201, { a: '#64283a', b: '#53202f', line: '#2a0d1a', trim: '#b8762e', dark: '#1c0912', art: '#7d3648' }],  // the sevens: red leather
  [384, { a: '#7a4a2c', b: '#683d25', line: '#331a10', trim: '#c98f3a', dark: '#210f0c', art: '#946038' }],  // the run: copper
  [999, { a: '#6a2a38', b: '#551f2e', line: '#2c0f1a', trim: '#b8762e', dark: '#1f0a14', art: '#8a3a46' }],
];
TERRAIN_BODIES.slotbox = (c, t, each) => {
  each(3, 3, (x, y, h, tx, ty) => {
    const z = SLOTBOX.find(q => tx < q[0])[1], i = SLOTBOX.findIndex(q => tx < q[0]), k = (h >>> 4) % 11, s = 90;
    c.fillStyle = z.line; c.fillRect(x, y, s + 0.5, s + 0.5); const g = c.createLinearGradient(x, y, x + 24, y + s); g.addColorStop(0, h & 1 ? z.a : z.b); g.addColorStop(1, Brush.mix(z.b, z.line, 0.28)); c.fillStyle = g; rrOn(c, x + 2, y + 2, s - 4, s - 4, 6); c.fill(); c.strokeStyle = 'rgba(255,230,200,0.13)'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(x + 4, y + s - 8); c.lineTo(x + 4, y + 8); c.quadraticCurveTo(x + 4, y + 4, x + 8, y + 4); c.lineTo(x + s - 8, y + 4); c.stroke();
    if (i === 1) { c.strokeStyle = 'rgba(30,10,8,0.2)'; c.lineWidth = 1.2; for (let q = 0; q < 6; q++) { const yy = y + 12 + q * 13 + (h >>> q) % 5; c.beginPath(); c.moveTo(x + 5, yy); c.bezierCurveTo(x + 30, yy + 5, x + 60, yy - 5, x + s - 5, yy + 2); c.stroke(); } }
    if (i === 3) { c.fillStyle = z.trim; for (const [dx, dy] of [[45, 45]]) { c.strokeStyle = 'rgba(20,4,12,0.4)'; c.lineWidth = 2; for (const [ex, ey] of [[0, 0], [s, 0], [0, s], [s, s]]) { c.beginPath(); c.moveTo(x + dx, y + dy); c.lineTo(x + ex, y + ey); c.stroke(); } circleOn(c, x + dx, y + dy, 4); c.fill(); } return; }
    for (const [dx, dy] of [[9, 9], [s - 9, 9], [9, s - 9], [s - 9, s - 9]]) { c.fillStyle = z.line; circleOn(c, x + dx, y + dy + 0.8, 3.4); c.fill(); c.fillStyle = z.trim; circleOn(c, x + dx, y + dy, 2.7); c.fill(); c.fillStyle = 'rgba(255,245,220,0.55)'; circleOn(c, x + dx - 0.8, y + dy - 0.9, 0.9); c.fill(); }
    c.save(); c.translate(x + 45, y + 45);
    if (k === 0 || k === 7) { for (let q = -2; q <= 2; q++) { c.fillStyle = z.dark; rrOn(c, -26, q * 11 - 3, 52, 6, 3); c.fill(); c.fillStyle = 'rgba(255,240,210,0.12)'; rrOn(c, -25, q * 11 + 2.2, 50, 1.6, 0.8); c.fill(); } }
    else if (k === 1 || k === 8) { c.fillStyle = Brush.dark(z.trim, 0.3); circleOn(c, 0, 0, 31); c.fill(); c.fillStyle = z.trim; circleOn(c, 0, -0.8, 29.4); c.fill(); c.fillStyle = z.dark; circleOn(c, 0, 0, 25); c.fill(); c.save(); circleOn(c, 0, 0, 25); c.clip(); c.save(); c.translate(-7, 5); c.rotate(h % 7); CASTLE.gear(c, 19, 10, Brush.mix(z.trim, z.dark, 0.3)); c.restore(); c.save(); c.translate(17, -13); CASTLE.gear(c, 13, 8, Brush.mix(z.trim, z.dark, 0.5)); c.restore(); c.fillStyle = 'rgba(255,255,255,0.09)'; c.beginPath(); c.moveTo(-30, 4); c.lineTo(6, -30); c.lineTo(18, -30); c.lineTo(-30, 18); c.fill(); c.restore(); }
    else if (k === 2) { c.fillStyle = Brush.dark(z.trim, 0.3); circleOn(c, 0, 0, 22); c.fill(); c.fillStyle = z.trim; circleOn(c, 0, -0.8, 20.6); c.fill(); c.fillStyle = '#d8ccb0'; circleOn(c, 0, 0, 16.6); c.fill(); c.strokeStyle = '#4a3040'; c.lineWidth = 1.5; for (let q = 0; q < 7; q++) { const a = 2.5 + q * 0.7; c.beginPath(); c.moveTo(Math.cos(a) * 15, Math.sin(a) * 15); c.lineTo(Math.cos(a) * 11.5, Math.sin(a) * 11.5); c.stroke(); } const a = 2.6 + (h >>> 9) % 40 * 0.1; c.strokeStyle = '#b8402f'; c.lineWidth = 2.2; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(a) * 12, Math.sin(a) * 12); c.stroke(); }
    else if (k === 3 || k === 9) { c.fillStyle = z.art; LUCKY.suit(c, ['club', 'heart', 'diamond', 'star'][(h >>> 9) % 4], 0, 0, 25); c.strokeStyle = z.art; c.lineWidth = 2; rrOn(c, -34, -34, 68, 68, 8); c.stroke(); }
    else if (k === 4) { c.lineCap = 'round'; [['#2c1a24', 7], [Brush.mix('#c23a48', z.a, 0.45), 4]].forEach(([col, w]) => { c.strokeStyle = col; c.lineWidth = w; for (const o of [-16, 0, 16]) { c.beginPath(); c.moveTo(o, -43); c.bezierCurveTo(o, -10, o + 14, 0, o * 0.5, 43); c.stroke(); } }); c.fillStyle = z.dark; rrOn(c, -30, -8, 60, 14, 4); c.fill(); c.fillStyle = z.trim; rrOn(c, -29, -8, 58, 10, 4); c.fill(); }
    else if (k === 5) { c.fillStyle = z.dark; rrOn(c, -32, -14, 64, 28, 6); c.fill(); for (const [q, col] of [[-20, '#ff8a4a'], [0, '#ffdf8a'], [20, '#5b95ff']]) { c.fillStyle = Brush.dark(col, (h >>> (q + 20)) & 1 ? 0.5 : 0.1); circleOn(c, q, 0, 6.4); c.fill(); c.fillStyle = 'rgba(255,255,255,0.5)'; circleOn(c, q - 2, -2, 1.7); c.fill(); } }
    else { c.strokeStyle = 'rgba(20,8,14,0.22)'; c.lineWidth = 2; c.beginPath(); c.moveTo(-30, -20 + h % 9); c.lineTo(-6 + h % 12, -18 + h % 9); c.moveTo(4, 22); c.lineTo(28, 20); c.stroke(); }
    c.restore();
  });
  // hazard stripes at the mouths of the machine's rooms are the level's own
};
