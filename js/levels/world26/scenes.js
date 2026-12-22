/* Pip & Bo - World 26 Circus Big Top: scenery (backdrops, ground looks and painters shared by its levels, Dec 2026).
   P26 paints on any canvas c, like js/brush.js; paint once into a picture (Props.add, artSprite, a backdrop layer).
   Backdrop w26top is the inside of the big top. P26.cheer (0..1, set by the mode every frame) is how wild the crowd is. */
'use strict';

/* ---------- ground ---------- */
TERRAINS.w26saw = { body: 'sand', col: '#c98d50', col2: '#a5693a', deep: '#4a2430', stone: '#ecc48a', top: 'sand', grass: '#f0cb8c', grass2: '#c9914f', flowers: [], under: '' };
TERRAINS.w26canvas = { body: 'w26canvas', col: '#a33238', col2: '#6f1f31', deep: '#2a0f22', stone: '#e4c9a0', top: 'none', grass: '#d8a24a', grass2: '#8f5a2c', flowers: [], under: '', round: 2 };
TERRAIN_BACKS.C = 'w26canvas';
// heavy canvas in broad stripes, with folds and stitched seams
TERRAIN_BODIES.w26canvas = (c, t, each) => {
  each(2, 1, (x, y, h, tx) => {
    const lite = (tx >> 1) & 1, a = lite ? '#c7a582' : t.col, b = lite ? '#8c6a5c' : t.col2, g = c.createLinearGradient(x, 0, x + 60, 0); g.addColorStop(0, b); g.addColorStop(0.3, a); g.addColorStop(0.62, tMix(a, b, 0.35)); g.addColorStop(0.8, a); g.addColorStop(1, b); c.fillStyle = g; c.fillRect(x - 0.4, y - 0.4, 61, 31);
    c.strokeStyle = 'rgba(40,10,30,0.35)'; c.lineWidth = 1; c.beginPath(); c.moveTo(x + 0.5, y); c.lineTo(x + 0.5, y + 30); c.stroke(); c.strokeStyle = 'rgba(255,240,210,0.3)'; c.setLineDash([4, 4]); c.beginPath(); c.moveTo(x + 3.5, y); c.lineTo(x + 3.5, y + 30); c.stroke(); c.setLineDash([]);
  });
};

/* ---------- painters ---------- */
const P26 = {
  cheer: 0,
  RED: '#d8393c', CREAM: '#fff0d4', GOLD: '#f2b63c', TEAL: '#2f9aa6',
  // someone in the crowd, seen from the chest up; s = height of the head
  person(c, x, y, s, R, o = {}) {
    const skin = R.pick(['#f2c79c', '#d99f72', '#a86b45', '#7a4a32', '#f7d9b8', '#c68a5e']), top = R.pick(['#e0574a', '#4a90d9', '#f2b63c', '#5fb36a', '#a86bd0', '#ef8a3c', '#f0e6d8', '#3fb0a8', '#e87fa8']), hair = R.pick(['#2f2130', '#5a3826', '#a8662e', '#e0b25a', '#8a8a94', '#c4502f']);
    c.fillStyle = Brush.dark(top, 0.12); c.beginPath(); c.ellipse(x, y + s * 0.95, s * 0.86, s * 0.78, 0, Math.PI, 0); c.fill(); c.fillStyle = top; c.beginPath(); c.ellipse(x - s * 0.08, y + s * 0.98, s * 0.72, s * 0.68, 0, Math.PI, 0); c.fill();
    c.fillStyle = skin; circleOn(c, x, y, s * 0.46); c.fill(); c.fillStyle = hair; const k = R(); if (k < 0.3) { c.beginPath(); c.arc(x, y - s * 0.06, s * 0.5, Math.PI * 1.02, -0.05); c.fill(); } else if (k < 0.55) { c.beginPath(); c.arc(x, y - s * 0.04, s * 0.52, Math.PI * 0.8, Math.PI * 0.2); c.fill(); c.fillStyle = skin; c.beginPath(); c.ellipse(x, y + s * 0.1, s * 0.36, s * 0.38, 0, 0, 6.3); c.fill(); } else if (k < 0.8) { c.fillStyle = R.pick(['#e0574a', '#4a90d9', '#f2b63c', '#fff0d4', '#2f2130']); rrOn(c, x - s * 0.55, y - s * 0.32, s * 1.1, s * 0.14, s * 0.06); c.fill(); rrOn(c, x - s * 0.36, y - s * 0.72, s * 0.72, s * 0.46, s * 0.14); c.fill(); } else { c.beginPath(); c.arc(x, y - s * 0.1, s * 0.46, Math.PI, 0); c.fill(); circleOn(c, x + s * 0.02, y - s * 0.6, s * 0.17); c.fill(); }
    if (s > 7) { c.fillStyle = '#2a1626'; circleOn(c, x - s * 0.15, y + s * 0.04, s * 0.055); c.fill(); circleOn(c, x + s * 0.17, y + s * 0.04, s * 0.055); c.fill(); if (R() < 0.6) { c.fillStyle = '#7a2632'; c.beginPath(); c.arc(x + s * 0.01, y + s * 0.18, s * 0.13, 0, Math.PI); c.fill(); } else { c.strokeStyle = '#7a3a2a'; c.lineWidth = s * 0.05; c.beginPath(); c.arc(x, y + s * 0.13, s * 0.13, 0.3, 2.84); c.stroke(); } }
    if (o.arms) { c.strokeStyle = skin; c.lineWidth = s * 0.24; c.lineCap = 'round'; for (const d of [-1, 1]) { c.beginPath(); c.moveTo(x + d * s * 0.6, y + s * 0.7); c.lineTo(x + d * s * 0.74, y - s * 0.5); c.stroke(); } }
  },
  // rows of seats full of people between x0 and x1; y = the lowest row, going up and back
  stands(c, x0, x1, y, rows, s, seed = 1, gap = 1.7) {
    const R = Brush.rng(seed); for (let r = rows - 1; r >= 0; r--) { const Y = y - r * s * gap, k = 1 - r * 0.05; for (let x = x0 + (r & 1 ? s * 0.8 : 0); x < x1; x += s * 1.56) if (R() < 0.94) this.person(c, x + R(-1.5, 1.5), Y + R(-1.5, 1.5), s * k, R, { arms: R() < 0.1 }); c.fillStyle = '#5a2a34'; c.fillRect(x0 - s, Y + s * 0.72, x1 - x0 + s * 2, s * 0.6); c.fillStyle = '#8a4a40'; c.fillRect(x0 - s, Y + s * 0.72, x1 - x0 + s * 2, s * 0.16); }
  },
  // a little flag line from (x0, y0) to (x1, y1), hanging `sag`
  bunting(c, x0, y0, x1, y1, sag, n, s = 12, cols = ['#d8393c', '#fff0d4', '#f2b63c', '#2f9aa6']) {
    const P = u => [x0 + (x1 - x0) * u, y0 + (y1 - y0) * u + Math.sin(u * Math.PI) * sag]; c.strokeStyle = '#f0dcb0'; c.lineWidth = Math.max(1, s * 0.1); c.beginPath(); for (let i = 0; i <= 24; i++) c.lineTo(...P(i / 24)); c.stroke();
    for (let i = 0; i < n; i++) { const [x, y] = P((i + 0.5) / n); c.fillStyle = cols[i % cols.length]; c.beginPath(); c.moveTo(x - s * 0.5, y); c.lineTo(x + s * 0.5, y + 0.6); c.lineTo(x, y + s * 1.15); c.closePath(); c.fill(); c.fillStyle = 'rgba(255,255,255,0.22)'; c.beginPath(); c.moveTo(x - s * 0.5, y); c.lineTo(x - s * 0.1, y); c.lineTo(x, y + s * 1.15); c.closePath(); c.fill(); }
  },
  // small round bulbs along the same kind of line, for painting
  bulbs(c, x0, y0, x1, y1, sag, n, r = 2.4, col = '#ffe3a0') { const P = u => [x0 + (x1 - x0) * u, y0 + (y1 - y0) * u + Math.sin(u * Math.PI) * sag]; c.strokeStyle = 'rgba(40,20,40,0.7)'; c.lineWidth = 1.1; c.beginPath(); for (let i = 0; i <= 24; i++) c.lineTo(...P(i / 24)); c.stroke(); for (let i = 0; i < n; i++) { const [x, y] = P((i + 0.5) / n); c.fillStyle = Brush.a(col, 0.18); circleOn(c, x, y + r, r * 3); c.fill(); c.fillStyle = col; circleOn(c, x, y + r, r); c.fill(); c.fillStyle = '#fffbe8'; circleOn(c, x - r * 0.3, y + r * 0.7, r * 0.45); c.fill(); } },
  // a tall striped tent pole with bulbs winding round it, foot at (x, y)
  pole(c, x, y, h, w, o = {}) {
    const g = c.createLinearGradient(x - w / 2, 0, x + w / 2, 0), a = o.a || '#c9343c', b = o.b || '#f6e2c0'; c.save(); c.beginPath(); c.rect(x - w / 2, y - h, w, h); c.clip(); c.fillStyle = b; c.fillRect(x - w / 2, y - h, w, h); c.fillStyle = a; for (let i = -1; i < h / (w * 1.6); i++) { const Y = y - h + i * w * 1.6; c.beginPath(); c.moveTo(x - w / 2, Y + w); c.lineTo(x + w / 2, Y); c.lineTo(x + w / 2, Y + w * 0.8); c.lineTo(x - w / 2, Y + w * 1.8); c.closePath(); c.fill(); }
    g.addColorStop(0, 'rgba(30,8,34,0.62)'); g.addColorStop(0.35, 'rgba(255,250,230,0.12)'); g.addColorStop(0.6, 'rgba(30,8,34,0.06)'); g.addColorStop(1, 'rgba(30,8,34,0.6)'); c.fillStyle = g; c.fillRect(x - w / 2, y - h, w, h); c.restore();
    for (let i = 0; i < h / (w * 2.4); i++) { const Y = y - i * w * 2.4 - w, X = x + Math.sin(i * 1.7) * w * 0.42; c.fillStyle = 'rgba(255,220,140,0.3)'; circleOn(c, X, Y, w * 0.3); c.fill(); c.fillStyle = '#ffedb8'; circleOn(c, X, Y, w * 0.12); c.fill(); }
    c.fillStyle = '#e0a83c'; rrOn(c, x - w * 0.8, y - w * 0.7, w * 1.6, w * 0.7, w * 0.12); c.fill(); c.fillStyle = '#fff0b8'; c.fillRect(x - w * 0.74, y - w * 0.66, w * 1.48, w * 0.12);
  },
  // the drum animals stand on: w wide, h high, its foot at (x, y)
  drum(c, x, y, w, h, o = {}) {
    const a = o.a || '#d8393c', b = o.b || '#f7e3bd', top = w * 0.8, n = o.n || 6; c.fillStyle = 'rgba(30,10,30,0.3)'; c.beginPath(); c.ellipse(x, y, w * 0.56, 6, 0, 0, 6.3); c.fill();
    for (let i = 0; i < n; i++) { const u0 = -Math.cos(i / n * Math.PI), u1 = -Math.cos((i + 1) / n * Math.PI); c.fillStyle = i & 1 ? b : a; c.beginPath(); c.moveTo(x + u0 * top / 2, y - h); c.lineTo(x + u1 * top / 2, y - h); c.lineTo(x + u1 * w / 2, y); c.lineTo(x + u0 * w / 2, y); c.closePath(); c.fill(); if (i & 1) { const X = x + (u0 + u1) * w * 0.225, r = (u1 - u0) * w * 0.13; this.star(c, X, y - h * 0.48, r, this.TEAL); } }
    const g = c.createLinearGradient(x - w / 2, 0, x + w / 2, 0); g.addColorStop(0, 'rgba(40,8,34,0.5)'); g.addColorStop(0.4, 'rgba(255,250,230,0.16)'); g.addColorStop(1, 'rgba(40,8,34,0.45)'); c.fillStyle = g; c.beginPath(); c.moveTo(x - top / 2, y - h); c.lineTo(x + top / 2, y - h); c.lineTo(x + w / 2, y); c.lineTo(x - w / 2, y); c.closePath(); c.fill();
    for (const [Y, W2] of [[y - h, top + 10], [y - 7, w + 8]]) { c.fillStyle = '#9a6420'; rrOn(c, x - W2 / 2, Y, W2, 9, 4); c.fill(); c.fillStyle = this.GOLD; rrOn(c, x - W2 / 2, Y, W2, 6.4, 3); c.fill(); c.fillStyle = 'rgba(255,250,215,0.75)'; c.fillRect(x - W2 / 2 + 5, Y + 1, W2 - 10, 1.5); }
  },
  star(c, x, y, r, col, rot = 0) { c.fillStyle = col; c.beginPath(); for (let i = 0; i < 10; i++) { const a = -1.5708 + rot + i * 0.6283, q = i & 1 ? r * 0.46 : r; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.closePath(); c.fill(); },
  // a velvet curtain half: w x h, origin its top left
  drape(c, w, h, col = '#b8232f') {
    const n = Math.max(3, Math.round(w / 26)); for (let i = 0; i < n; i++) { const x = i * w / n, g = c.createLinearGradient(x, 0, x + w / n, 0); g.addColorStop(0, Brush.dark(col, 0.55)); g.addColorStop(0.35, Brush.lite(col, 0.16)); g.addColorStop(0.6, col); g.addColorStop(1, Brush.dark(col, 0.6)); c.fillStyle = g; c.beginPath(); c.moveTo(x, 0); c.lineTo(x + w / n + 0.6, 0); c.lineTo(x + w / n + 0.6, h - 6); c.quadraticCurveTo(x + w / n / 2, h + 7, x, h - 6); c.closePath(); c.fill(); }
    const s = c.createLinearGradient(0, 0, 0, h); s.addColorStop(0, 'rgba(30,4,24,0.6)'); s.addColorStop(0.3, 'rgba(30,4,24,0)'); s.addColorStop(1, 'rgba(30,4,24,0.35)'); c.fillStyle = s; c.fillRect(0, 0, w, h - 5); c.fillStyle = this.GOLD; c.fillRect(0, h - 26, w, 7); c.fillStyle = 'rgba(255,250,215,0.6)'; c.fillRect(0, h - 26, w, 1.6); for (let x = 2; x < w; x += 5) { c.fillStyle = (x / 5) & 1 ? '#d99a2e' : '#f6cf6a'; c.fillRect(x, h - 19, 3.4, 13); }
  },
  // the scalloped cloth along the front edge of a stage, w wide, origin its top left
  valance(c, w, d = 26) { const n = Math.max(2, Math.round(w / 36)), s = w / n; for (let i = 0; i < n; i++) { c.fillStyle = i & 1 ? '#f6e2bd' : '#cf3239'; c.beginPath(); c.moveTo(i * s, 0); c.lineTo((i + 1) * s, 0); c.lineTo((i + 1) * s, d * 0.5); c.quadraticCurveTo((i + 0.5) * s, d * 1.5, i * s, d * 0.5); c.closePath(); c.fill(); c.strokeStyle = this.GOLD; c.lineWidth = 2.4; c.beginPath(); c.moveTo(i * s, d * 0.5); c.quadraticCurveTo((i + 0.5) * s, d * 1.5, (i + 1) * s, d * 0.5); c.stroke(); c.fillStyle = '#ffe9a8'; circleOn(c, (i + 0.5) * s, d * 1.02, 2.4); c.fill(); } const g = c.createLinearGradient(0, 0, 0, d); g.addColorStop(0, 'rgba(40,8,30,0.4)'); g.addColorStop(1, 'rgba(40,8,30,0)'); c.fillStyle = g; c.fillRect(0, 0, w, d); },
  // a high platform on lattice legs: w wide, legs `leg` long; origin the top left of its deck
  deck(c, w, leg, o = {}) {
    const post = (x, W2) => { const g = c.createLinearGradient(x, 0, x + W2, 0); g.addColorStop(0, '#5a2434'); g.addColorStop(0.4, '#c98f5a'); g.addColorStop(1, '#6a2c38'); c.fillStyle = g; c.fillRect(x, 26, W2, leg - 26); };
    for (const x of [14, w - 64]) { c.strokeStyle = '#6a3440'; c.lineWidth = 4; for (let y = 34; y < leg - 40; y += 50) { c.beginPath(); c.moveTo(x + 4, y); c.lineTo(x + 46, y + 50); c.moveTo(x + 46, y); c.lineTo(x + 4, y + 50); c.stroke(); } c.strokeStyle = 'rgba(255,220,170,0.4)'; c.lineWidth = 1.2; for (let y = 34; y < leg - 40; y += 50) { c.beginPath(); c.moveTo(x + 4, y - 1.5); c.lineTo(x + 46, y + 48.5); c.moveTo(x + 46, y - 1.5); c.lineTo(x + 4, y + 48.5); c.stroke(); } post(x, 8); post(x + 42, 8); }
    if (o.ladder !== false) { const x = w / 2 - 11; for (let y = 40; y < leg; y += 15) { c.fillStyle = '#e0b878'; c.fillRect(x, y, 22, 3.4); c.fillStyle = 'rgba(50,16,30,0.5)'; c.fillRect(x, y + 3.4, 22, 1.6); } c.fillStyle = '#b57a48'; c.fillRect(x - 3, 28, 4, leg - 28); c.fillRect(x + 21, 28, 4, leg - 28); }
    c.save(); c.translate(0, 13); this.valance(c, w, 27); c.restore(); Brush.boards(c, 0, 4, w, 12, '#b8743c', 7, {}); c.fillStyle = '#c42f3a'; rrOn(c, -3, -1, w + 6, 8, 3); c.fill(); c.fillStyle = '#ee6a5c'; c.fillRect(0, -0.6, w, 2.4); c.fillStyle = this.GOLD; c.fillRect(-3, 6.4, w + 6, 3);
    for (const x of [-1, w + 1]) { c.fillStyle = '#a8742c'; c.fillRect(x - 3, -44, 6, 50); c.fillStyle = this.GOLD; circleOn(c, x, -47, 6); c.fill(); c.fillStyle = '#fff3c4'; circleOn(c, x - 1.6, -49, 2); c.fill(); }
  },
  // a ring hung with lamps where the ropes of a trapeze are tied: origin the middle of its underside
  rig(c, w = 120) { c.fillStyle = '#3a1d34'; rrOn(c, -w / 2, -18, w, 18, 4); c.fill(); c.fillStyle = '#6a4058'; rrOn(c, -w / 2, -18, w, 5, 2); c.fill(); c.strokeStyle = '#8a6078'; c.lineWidth = 2; for (let x = -w / 2 + 6; x < w / 2 - 8; x += 14) { c.beginPath(); c.moveTo(x, -2); c.lineTo(x + 7, -14); c.lineTo(x + 14, -2); c.stroke(); } for (const x of [-w * 0.36, w * 0.36]) { c.fillStyle = '#241024'; c.beginPath(); c.moveTo(x - 9, 0); c.lineTo(x + 9, 0); c.lineTo(x + 13, 14); c.lineTo(x - 13, 14); c.closePath(); c.fill(); c.fillStyle = '#ffeab0'; c.beginPath(); c.ellipse(x, 14, 11, 4, 0, 0, 6.3); c.fill(); } },
  // the elephant, live: feet middle at (0, 0), about 170 high, looking left. o: trunk 0 down .. 1 up, sq squash, hat, leg phase
  elephant(c, t, o = {}) {
    const col = o.col || '#8e93b8', dk = Brush.dark(col, 0.34), lt = Brush.lite(col, 0.28), sq = o.sq || 0, up = o.trunk || 0, ph = o.walk, ln = '#3a3558'; c.save(); c.scale(1 + sq * 0.16, 1 - sq * 0.16); c.lineJoin = c.lineCap = 'round';
    const leg = (x, k, far) => { const a = ph === undefined ? 0 : Math.sin(ph + k) * 0.32, y = ph === undefined ? 0 : -Math.max(0, Math.cos(ph + k)) * 9; c.save(); c.translate(x, -66); c.rotate(a); c.fillStyle = far ? dk : col; c.strokeStyle = ln; c.lineWidth = 3; rrOn(c, -16, 0, 32, 66 + y, 11); c.fill(); c.stroke(); c.fillStyle = '#f4e2c4'; for (const q of [-9, 0, 9]) { c.beginPath(); c.ellipse(q, 62 + y, 4.2, 3.6, 0, Math.PI, 0); c.fill(); } c.restore(); };
    leg(-34, 1.6, 1); leg(52, 4.4, 1); c.strokeStyle = ln; c.lineWidth = 7; c.beginPath(); c.moveTo(84, -106); c.quadraticCurveTo(106, -92, 100 + Math.sin(t * 3) * 8, -62); c.stroke(); c.strokeStyle = col; c.lineWidth = 3.6; c.stroke();
    const g = c.createLinearGradient(0, -160, 0, -46); g.addColorStop(0, lt); g.addColorStop(0.45, col); g.addColorStop(1, dk); c.fillStyle = g; c.strokeStyle = ln; c.lineWidth = 3.4; c.beginPath(); c.ellipse(16, -102, 76, 56, -0.04, 0, 6.3); c.fill(); c.stroke(); leg(-14, 0); leg(70, 3);
    // blanket
    c.fillStyle = '#d8393c'; c.beginPath(); c.moveTo(-18, -152); c.quadraticCurveTo(22, -168, 58, -148); c.lineTo(66, -84); c.quadraticCurveTo(22, -72, -24, -84); c.closePath(); c.fill(); c.stroke(); c.strokeStyle = this.GOLD; c.lineWidth = 5; c.beginPath(); c.moveTo(62, -90); c.quadraticCurveTo(22, -78, -21, -90); c.stroke(); this.star(c, 21, -116, 19, this.GOLD); this.star(c, 21, -116, 10, '#fff3c4'); for (let i = 0; i < 9; i++) { c.fillStyle = i & 1 ? '#fff3c4' : this.GOLD; circleOn(c, -20 + i * 10.4, -79 + Math.sin(i / 8 * 3.14) * 5, 3.4); c.fill(); }
    // head, trunk, ear
    const bob = Math.sin(t * 2.2) * 2; c.translate(0, bob); c.fillStyle = g; c.strokeStyle = ln; c.lineWidth = 3.4;
    const tx = up > 0.5 ? -128 : -112, ty = -96 - up * 116 + Math.sin(t * 3) * 6; c.lineWidth = 25; c.strokeStyle = ln; c.beginPath(); c.moveTo(-86, -112); c.quadraticCurveTo(-128 - up * 14, -84 + up * 22, tx, ty + 34 - up * 26); c.quadraticCurveTo(tx + 4, ty + 48 - up * 60, tx + 16, ty + 46 - up * 66); c.stroke(); c.lineWidth = 19; c.strokeStyle = col; c.stroke(); c.lineWidth = 6; c.strokeStyle = Brush.a(lt, 0.6); c.stroke();
    c.lineWidth = 3.4; c.strokeStyle = ln; c.fillStyle = g; c.beginPath(); c.ellipse(-66, -124, 37, 36, 0, 0, 6.3); c.fill(); c.stroke(); c.fillStyle = '#f7ead0'; c.beginPath(); c.moveTo(-86, -98); c.quadraticCurveTo(-104, -90, -108, -74); c.quadraticCurveTo(-92, -80, -78, -92); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#fff'; c.beginPath(); c.ellipse(-79, -132, 6.4, 7.6, 0, 0, 6.3); c.fill(); c.fillStyle = '#2a1c3a'; circleOn(c, -80.6, -131, 3.8); c.fill(); c.fillStyle = '#fff'; circleOn(c, -82, -133, 1.3); c.fill(); c.strokeStyle = ln; c.lineWidth = 2.4; c.beginPath(); c.moveTo(-88, -143); c.quadraticCurveTo(-80, -148, -71, -143); c.stroke(); c.fillStyle = 'rgba(240,120,130,0.4)'; circleOn(c, -72, -114, 7); c.fill();
    const e = 1 + Math.sin(t * 2.6) * 0.1 + (o.ear || 0); c.save(); c.translate(-46, -136); c.scale(e, 1); c.fillStyle = col; c.strokeStyle = ln; c.lineWidth = 3.2; c.beginPath(); c.moveTo(0, -20); c.quadraticCurveTo(48, -34, 48, 14); c.quadraticCurveTo(44, 54, 14, 42); c.quadraticCurveTo(-4, 30, -2, 8); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#d9a0b4'; c.beginPath(); c.moveTo(7, -10); c.quadraticCurveTo(39, -20, 39, 12); c.quadraticCurveTo(35, 42, 14, 32); c.quadraticCurveTo(4, 20, 7, -10); c.closePath(); c.fill(); c.restore();
    if (o.hat !== false) { c.fillStyle = '#2f9aa6'; c.strokeStyle = ln; c.lineWidth = 2.6; c.beginPath(); c.moveTo(-94, -152); c.quadraticCurveTo(-66, -170, -40, -154); c.lineTo(-44, -146); c.quadraticCurveTo(-66, -158, -90, -143); c.closePath(); c.fill(); c.stroke(); c.strokeStyle = '#f7e3bd'; c.lineWidth = 6; c.beginPath(); c.moveTo(-66, -160); c.quadraticCurveTo(-60 + Math.sin(t * 4) * 3, -188, -46 + Math.sin(t * 4) * 6, -192); c.stroke(); this.star(c, -67, -156, 8, this.GOLD); } c.restore();
  },
};

/* ---------- the inside of the big top ---------- */
Backdrop.scene('w26top', {
  sky(c, w, h, R) {
    // canvas in long stripes from the top of the tent, each one billowing
    const ax = w * 0.5, ay = -190, n = 30; c.fillStyle = '#1c1636'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < n; i++) { const a0 = i / n * Math.PI, a1 = (i + 1) / n * Math.PI, D = 1500, p = a => [ax + Math.cos(a) * D, ay + Math.sin(a) * D], [x0, y0] = p(a0), [x1, y1] = p(a1), lite = i & 1, g = c.createLinearGradient(ax + Math.cos(a0) * 500, ay + Math.sin(a0) * 500, ax + Math.cos(a1) * 500, ay + Math.sin(a1) * 500); const A = lite ? '#35639a' : '#8e2438', B = lite ? '#16264e' : '#3c102c'; /* red and midnight blue */ g.addColorStop(0, B); g.addColorStop(0.35, A); g.addColorStop(0.7, Brush.mix(A, B, 0.45)); g.addColorStop(1, B); c.fillStyle = g; c.beginPath(); c.moveTo(ax, ay); c.lineTo(x0, y0); c.lineTo(x1, y1); c.closePath(); c.fill(); c.strokeStyle = 'rgba(30,6,30,0.45)'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(ax, ay); c.lineTo(x0, y0); c.stroke(); }
    let g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(10,10,40,0.78)'); g.addColorStop(0.4, 'rgba(12,10,44,0.4)'); g.addColorStop(0.75, 'rgba(20,18,60,0.3)'); g.addColorStop(1, 'rgba(60,70,130,0.3)'); c.fillStyle = g; c.fillRect(0, 0, w, h);
    // the lamp ring near the top, and lines of bulbs swinging down from it
    for (const [x0, y0, x1, y1, s] of [[-40, 170, ax - 60, 20, 70], [ax + 60, 20, w + 40, 170, 70], [-40, 280, ax - 100, 40, 120], [ax + 100, 40, w + 40, 280, 120]]) P26.bulbs(c, x0, y0, x1, y1, s, 20, 2.2, '#ffd88a');
    c.strokeStyle = '#2a1028'; c.lineWidth = 9; c.beginPath(); c.ellipse(ax, 16, 150, 26, 0, 0, 6.3); c.stroke(); c.strokeStyle = '#7a4a58'; c.lineWidth = 2; c.stroke(); for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283; c.fillStyle = 'rgba(255,225,150,0.35)'; circleOn(c, ax + Math.cos(a) * 150, 18 + Math.sin(a) * 26, 7); c.fill(); c.fillStyle = '#ffefc0'; circleOn(c, ax + Math.cos(a) * 150, 18 + Math.sin(a) * 26, 2.8); c.fill(); }
  },
  layers: [
    { par: 0.06, w: 1.5, blur: 1.1, paint(c, w, h, R, p) {
      // the far side of the ring: high stands lost in the dark, with archways for the acts
      c.fillStyle = '#181534'; c.beginPath(); c.moveTo(0, h); for (let x = 0; x <= w; x += 20) c.lineTo(x, 296 + Math.sin(x / w * 12.566) * 6); c.lineTo(w, h); c.closePath(); c.fill(); P26.stands(c, -10, w + 10, 456, 10, 10, 31, 1.62); const g = c.createLinearGradient(0, 280, 0, 470); g.addColorStop(0, 'rgba(12,12,44,0.88)'); g.addColorStop(1, 'rgba(18,18,58,0.62)'); c.globalCompositeOperation = 'source-atop'; c.fillStyle = g; c.fillRect(0, 0, w, h); c.globalCompositeOperation = 'source-over';
      for (const u of [0.17, 0.5, 0.83]) p(u * w, 90, X => { c.fillStyle = '#2a0f24'; c.beginPath(); c.moveTo(X - 50, 476); c.lineTo(X - 50, 398); c.quadraticCurveTo(X, 346, X + 50, 398); c.lineTo(X + 50, 476); c.closePath(); c.fill(); c.save(); c.translate(X - 42, 384); P26.drape(c, 38, 92, '#8f2030'); c.translate(46, 0); P26.drape(c, 38, 92, '#8f2030'); c.restore(); c.strokeStyle = '#c98f3a'; c.lineWidth = 5; c.beginPath(); c.moveTo(X - 50, 476); c.lineTo(X - 50, 398); c.quadraticCurveTo(X, 346, X + 50, 398); c.lineTo(X + 50, 476); c.stroke(); for (let i = 0; i <= 8; i++) { const v = i / 8 * 2 - 1; c.fillStyle = '#ffe2a0'; circleOn(c, X + v * 50, 372 + v * v * 26, 2.6); c.fill(); } });
      c.fillStyle = '#3a2648'; c.fillRect(0, 462, w, h); c.fillStyle = '#9a3f4a'; c.fillRect(0, 462, w, 6);
    } },
    { par: 0.13, w: 1.7, blur: 0.5, paint(c, w, h, R, p) {
      for (let i = 0; i < 5; i++) p((i + 0.5) / 5 * w, 40, X => { P26.pole(c, X, 508, 560, 19); });
      for (let i = 0; i < 5; i++) { const x0 = (i + 0.5) / 5 * w, x1 = (i + 1.5) / 5 * w; for (const d of [0, -w]) { P26.bunting(c, x0 + d, 96, x1 + d, 96, 46, 13, 13); P26.bulbs(c, x0 + d, 190, x1 + d, 190, 60, 15, 2.6); } }
      c.fillStyle = '#20183a'; c.fillRect(0, 428, w, h - 428); P26.stands(c, -10, w + 10, 494, 3, 17, 47, 1.5); const g = c.createLinearGradient(0, 420, 0, 520); g.addColorStop(0, 'rgba(14,12,48,0.7)'); g.addColorStop(1, 'rgba(24,18,56,0.34)'); c.globalCompositeOperation = 'source-atop'; c.fillStyle = g; c.fillRect(0, 410, w, 130); c.globalCompositeOperation = 'source-over';
      const n = Math.round(w / 64); for (let i = 0; i < n; i++) { const x = i * w / n; c.fillStyle = i & 1 ? '#e8d0a8' : '#b02c38'; c.fillRect(x, 510, w / n + 1, 40); if (i & 1) P26.star(c, x + w / n / 2, 526, 10, '#b02c38'); } c.fillStyle = '#d9a03c'; c.fillRect(0, 506, w, 5); c.fillStyle = 'rgba(255,245,200,0.6)'; c.fillRect(0, 506, w, 1.4);
    } },
  ],
  live(t, k, at) {
    const ch = P26.cheer, q0 = reduceMotion ? 0 : 1;
    if (k === 0) { // little flashes in the dark stands
      for (let i = 0; i < 9 + ch * 16; i++) { const h = hash(i, Math.floor(t * 1.7 + i * 0.37)), u = (t * 1.7 + i * 0.37) % 1, q = at(h % 1440, 300 + (h >>> 12) % 150); if (q.on && u < 0.14) { ctx.fillStyle = `rgba(255,255,240,${0.9 - u * 5})`; circle(q.x, q.y, 2.6); ctx.fill(); ctx.fillStyle = 'rgba(255,250,230,0.18)'; circle(q.x, q.y, 9); ctx.fill(); } }
      // two slow beams from the roof
      for (let i = 0; i < 3; i++) { const a = Math.sin(t * 0.35 * q0 + i * 2.1) * 0.3 + (i - 1) * 0.42, x0 = W / 2 + (i - 1) * 130, y0 = 18, L = 640; const g = ctx.createLinearGradient(x0, y0, x0 + Math.sin(a) * L, y0 + Math.cos(a) * L); g.addColorStop(0, 'rgba(255,240,200,0.2)'); g.addColorStop(0.8, 'rgba(255,240,200,0.03)'); g.addColorStop(1, 'rgba(255,240,200,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x0 - 5, y0); ctx.lineTo(x0 + Math.sin(a - 0.09) * L, y0 + Math.cos(a - 0.09) * L); ctx.lineTo(x0 + Math.sin(a + 0.09) * L, y0 + Math.cos(a + 0.09) * L); ctx.lineTo(x0 + 5, y0); ctx.closePath(); ctx.fill(); }
    }
    if (k === 1) for (let i = 0; i < 26; i++) { // people who jump up and wave
      const h = hash(i, 911), q = at(h % 1632, 478 - (i % 3) * 25), v = Math.max(0, Math.sin(t * (7 + h % 4) * q0 + i)) * (0.25 + ch), r = [['#f2c79c', '#e0574a'], ['#a86b45', '#4a90d9'], ['#d99f72', '#f2b63c'], ['#7a4a32', '#5fb36a']][h % 4]; if (!q.on || (ch < 0.15 && i > 9)) continue; const y = q.y - v * 9; ctx.strokeStyle = r[0]; ctx.lineWidth = 4 * q.s; ctx.lineCap = 'round'; for (const d of [-1, 1]) { ctx.beginPath(); ctx.moveTo(q.x + d * 9, y + 9); ctx.lineTo(q.x + d * (12 + v * 3), y - 9 - v * 9); ctx.stroke(); } ctx.fillStyle = r[1]; ctx.beginPath(); ctx.ellipse(q.x, y + 17, 13, 12, 0, Math.PI, 0); ctx.fill(); ctx.fillStyle = r[0]; circle(q.x, y, 7.6); ctx.fill(); ctx.fillStyle = '#7a2632'; ctx.beginPath(); ctx.arc(q.x, y + 2, 3, 0, Math.PI); ctx.fill(); ctx.fillStyle = 'rgba(40,12,44,0.26)'; circle(q.x, y, 7.6); ctx.fill();
      if (h % 5 === 0) { ctx.fillStyle = '#ffd86e'; P26.star(ctx, q.x + 14, y - 22 - v * 9, 6, '#ffd86e', t); } }
  },

});
