/* Pip & Bo - Lucky kit: painters the four Lucky Casino levels share (Dec 2026): a big old amusement palace on its best
   night. Brass, velvet, painted glass, light bulbs. Everything here paints once on any canvas `c` (backdrops, artSprite).
     LUCKY.tube(c, path, col, w, on)     a neon tube along path(c)          LUCKY.bulbs(c, pts, r, on)   a row of light bulbs
     LUCKY.sign(c, text, size, col, o)   big raised letters round 0, 0      LUCKY.brass(c, x, y, w, h, r)   a brass bar or plate
     LUCKY.city(c, w, h, o)              houses, towers, domes by night     LUCKY.paper(c, x, y, w, h, o)   wallpaper
     LUCKY.curtain(c, x, y, w, h, col)   velvet folds                       LUCKY.wain(c, x, y, w, h, col)  wooden panels
     LUCKY.column / chandelier / sconce / palm / rope / machine / mirrorball / coins / chip / ticket / coin / star */
'use strict';

const LUCKY = {
  BRASS: '#d9a441', RED: '#b8323a', GREEN: '#1f7a5c', NAVY: '#20314f', CREAM: '#fbeed0', TEAL: '#2aa79b', INK: '#2a1a2c',
  FONT: '"Lilita One", "Fredoka", system-ui, sans-serif',
  tube(c, path, col, w = 5, on = 1) {
    c.save(); c.lineCap = 'round'; c.lineJoin = 'round'; c.translate(w * 0.5, w * 0.8); c.strokeStyle = 'rgba(10,6,20,0.45)'; c.lineWidth = w * 1.2; c.beginPath(); path(c); c.stroke(); c.translate(-w * 0.5, -w * 0.8);
    if (on > 0) { c.strokeStyle = Brush.a(col, 0.16 * on); c.lineWidth = w * 3.4; c.beginPath(); path(c); c.stroke(); c.strokeStyle = Brush.a(col, 0.22 * on); c.lineWidth = w * 2.1; c.beginPath(); path(c); c.stroke(); }
    c.strokeStyle = Brush.mix(Brush.mix(col, '#2c2436', 0.62), col, on); c.lineWidth = w; c.beginPath(); path(c); c.stroke();
    c.strokeStyle = Brush.mix(Brush.mix(col, '#8a8296', 0.7), '#ffffff', 0.72 * on); c.lineWidth = w * 0.36; c.beginPath(); path(c); c.stroke(); c.restore();
  },
  bulb(c, x, y, r, on = 1, col = '#ffdf8a') {
    c.fillStyle = '#7a4a20'; circleOn(c, x, y + r * 0.2, r * 1.35); c.fill(); c.fillStyle = '#e6b45a'; circleOn(c, x, y, r * 1.2); c.fill();
    c.fillStyle = on ? col : Brush.mix(col, '#6b5548', 0.62); circleOn(c, x, y, r); c.fill(); c.fillStyle = on ? '#fffbe6' : 'rgba(255,255,255,0.4)'; circleOn(c, x - r * 0.25, y - r * 0.3, r * (on ? 0.55 : 0.3)); c.fill();
  },
  bulbs(c, pts, r = 4, on = () => 1, col) { pts.forEach(([x, y], i) => this.bulb(c, x, y, r, on(i), col)); },
  // points along the edge of a box, about every `gap` px
  edge(x, y, w, h, gap) { const P = [], nx = Math.max(1, Math.round(w / gap)), ny = Math.max(1, Math.round(h / gap)); for (let i = 0; i < nx; i++) P.push([x + i * w / nx, y]); for (let i = 0; i < ny; i++) P.push([x + w, y + i * h / ny]); for (let i = 0; i < nx; i++) P.push([x + w - i * w / nx, y + h]); for (let i = 0; i < ny; i++) P.push([x, y + h - i * h / ny]); return P; },
  brass(c, x, y, w, h, r = 4, col = '#d9a441') {
    const up = h > w, g = up ? c.createLinearGradient(x, 0, x + w, 0) : c.createLinearGradient(0, y, 0, y + h), dk = Brush.dark(col, 0.5);
    g.addColorStop(0, Brush.lite(col, 0.25)); g.addColorStop(0.22, Brush.lite(col, 0.62)); g.addColorStop(0.45, col); g.addColorStop(0.8, Brush.dark(col, 0.3)); g.addColorStop(1, Brush.dark(col, 0.12));
    c.fillStyle = dk; rrOn(c, x - 1.4, y - 1.4, w + 2.8, h + 2.8, r + 1); c.fill(); c.fillStyle = g; rrOn(c, x, y, w, h, r); c.fill();
  },
  sign(c, text, size, col = '#ffe2a0', o = {}) {
    c.save(); c.font = `${size}px ${this.FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; const d = o.deep || size * 0.09;
    c.strokeStyle = '#1d1020'; c.lineWidth = size * 0.26; for (let i = d; i >= 0; i -= 1.5) c.strokeText(text, 0, i); c.fillStyle = Brush.dark(o.side || col, 0.55); for (let i = d; i > 0; i -= 1) c.fillText(text, 0, i);
    c.strokeStyle = o.rim || '#8a3a1c'; c.lineWidth = size * 0.1; c.strokeText(text, 0, 0); const g = c.createLinearGradient(0, -size * 0.45, 0, size * 0.45); g.addColorStop(0, Brush.lite(col, 0.55)); g.addColorStop(0.5, col); g.addColorStop(0.52, Brush.dark(col, 0.14)); g.addColorStop(1, Brush.lite(col, 0.1)); c.fillStyle = g; c.fillText(text, 0, 0);
    c.restore();
  },
  star(c, x, y, r, n = 5, k = 0.45, rot = -1.5708) { c.beginPath(); for (let i = 0; i < n * 2; i++) { const a = rot + i * Math.PI / n, q = i & 1 ? r * k : r; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.closePath(); },
  suit(c, kind, x, y, s) {
    c.beginPath(); if (kind === 'diamond') { c.moveTo(x, y - s); c.quadraticCurveTo(x + s * 0.2, y - s * 0.3, x + s * 0.72, y); c.quadraticCurveTo(x + s * 0.2, y + s * 0.3, x, y + s); c.quadraticCurveTo(x - s * 0.2, y + s * 0.3, x - s * 0.72, y); c.quadraticCurveTo(x - s * 0.2, y - s * 0.3, x, y - s); }
    else if (kind === 'heart') { c.moveTo(x, y + s * 0.9); c.bezierCurveTo(x - s * 1.5, y - s * 0.1, x - s * 0.7, y - s * 1.2, x, y - s * 0.4); c.bezierCurveTo(x + s * 0.7, y - s * 1.2, x + s * 1.5, y - s * 0.1, x, y + s * 0.9); }
    else if (kind === 'club') { for (const [a, b] of [[0, -0.5], [-0.5, 0.15], [0.5, 0.15]]) { c.moveTo(x + a * s + s * 0.44, y + b * s); c.arc(x + a * s, y + b * s, s * 0.44, 0, 6.3); } c.moveTo(x - s * 0.1, y); c.lineTo(x - s * 0.34, y + s); c.lineTo(x + s * 0.34, y + s); c.lineTo(x + s * 0.1, y); }
    else this.star(c, x, y, s);
    c.fill();
  },
  chip(c, r, col, col2 = '#fbeed0', o = {}) {
    c.fillStyle = Brush.dark(col, 0.6); circleOn(c, 0, 0, r * 1.05); c.fill(); const g = c.createRadialGradient(-r * 0.3, -r * 0.4, r * 0.1, 0, 0, r); g.addColorStop(0, Brush.lite(col, 0.3)); g.addColorStop(0.7, col); g.addColorStop(1, Brush.dark(col, 0.25)); c.fillStyle = g; circleOn(c, 0, 0, r); c.fill();
    c.fillStyle = col2; const n = o.n || 8; for (let i = 0; i < n; i++) { const a = i / n * 6.2832; c.beginPath(); c.arc(0, 0, r * 0.99, a - 0.19, a + 0.19); c.arc(0, 0, r * 0.74, a + 0.2, a - 0.2, true); c.fill(); }
    c.strokeStyle = Brush.a(col2, 0.85); c.lineWidth = Math.max(1, r * 0.05); circleOn(c, 0, 0, r * 0.66); c.stroke(); c.strokeStyle = Brush.a(Brush.dark(col, 0.6), 0.5); circleOn(c, 0, 0, r * 0.73); c.stroke();
    if (o.suit) { c.fillStyle = col2; this.suit(c, o.suit, 0, 0, r * 0.36); } c.strokeStyle = 'rgba(255,255,255,0.45)'; c.lineWidth = Math.max(1, r * 0.06); c.beginPath(); c.arc(0, 0, r * 0.92, 3.5, 5); c.stroke();
  },
  ticket(c, s, col = '#ff8a5c', txt = '') {
    const w = s, h = s * 0.58, p = d => { c.beginPath(); c.moveTo(-w / 2 - d, -h / 2 - d); c.lineTo(w / 2 + d, -h / 2 - d); c.lineTo(w / 2 + d, -h * 0.2); c.arc(w / 2, 0, h * 0.2 - d * 0.5, -1.5708, 1.5708, true); c.lineTo(w / 2 + d, h / 2 + d); c.lineTo(-w / 2 - d, h / 2 + d); c.lineTo(-w / 2 - d, h * 0.2); c.arc(-w / 2, 0, h * 0.2 - d * 0.5, 1.5708, -1.5708, true); c.closePath(); };
    p(s * 0.07); c.fillStyle = Brush.dark(col, 0.6); c.fill(); p(0); const g = c.createLinearGradient(0, -h / 2, 0, h / 2); g.addColorStop(0, Brush.lite(col, 0.35)); g.addColorStop(1, col); c.fillStyle = g; c.fill();
    c.strokeStyle = 'rgba(255,250,225,0.9)'; c.lineWidth = s * 0.045; rrOn(c, -w * 0.32, -h * 0.34, w * 0.64, h * 0.68, s * 0.05); c.stroke(); c.fillStyle = '#fff6d8'; if (txt) { c.font = `${s * 0.36}px ${this.FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(txt, 0, s * 0.02); } else { this.star(c, 0, 0, s * 0.16); c.fill(); }
  },
  coin(c, r, face = 'star') {
    c.fillStyle = '#7a4310'; circleOn(c, 0, r * 0.06, r * 1.08); c.fill(); const g = c.createLinearGradient(-r, -r, r, r); g.addColorStop(0, '#fff1a8'); g.addColorStop(0.45, '#ffc83a'); g.addColorStop(1, '#d58a1c'); c.fillStyle = g; circleOn(c, 0, 0, r); c.fill();
    c.strokeStyle = '#b56f14'; c.lineWidth = r * 0.12; circleOn(c, 0, 0, r * 0.74); c.stroke(); c.strokeStyle = 'rgba(255,250,210,0.8)'; c.lineWidth = r * 0.07; circleOn(c, -r * 0.03, -r * 0.04, r * 0.76); c.stroke(); c.fillStyle = '#b56f14'; this.star(c, r * 0.03, r * 0.05, r * 0.46); c.fill(); c.fillStyle = '#ffe98f'; this.star(c, 0, 0, r * 0.44); c.fill();
  },
  // a heap of coins and tickets on y = 0, w wide and h high
  coins(c, w, h, seed = 1, o = {}) {
    const R = Brush.rng(seed), f = x => h * Math.pow(Math.max(0, 1 - Math.abs(x / (w / 2)) ** 1.7), 0.8); c.fillStyle = '#a8661a'; c.beginPath(); c.moveTo(-w / 2, 0); for (let i = 0; i <= 30; i++) { const x = -w / 2 + i * w / 30; c.lineTo(x, -f(x)); } c.lineTo(w / 2, 0); c.fill();
    const n = Math.round(w * h / (o.gap || 70)); for (let i = 0; i < n; i++) { const x = R(-0.5, 0.5) * w * 0.98, top = f(x), y = -top * (1 - i / n) - R(-1, 3), k = R(4.2, 6.6), q = R(0.35, 0.9), lit = 0.35 + 0.65 * (-y / h); c.save(); c.translate(x, y); c.rotate(R(-0.7, 0.7)); c.scale(1, q); c.fillStyle = '#8a4f12'; circleOn(c, 0, 1.4 / q, k); c.fill(); c.fillStyle = Brush.mix('#d8912a', '#ffdc6a', clamp(lit + R(-0.25, 0.25), 0, 1)); circleOn(c, 0, 0, k); c.fill(); c.strokeStyle = 'rgba(150,88,20,0.75)'; c.lineWidth = 0.9; circleOn(c, 0, 0, k * 0.66); c.stroke(); c.fillStyle = 'rgba(255,250,215,0.75)'; c.beginPath(); c.arc(0, 0, k * 0.86, 3.6, 4.9); c.lineTo(0, -k * 0.6); c.fill(); c.restore(); }
    if (o.tickets) for (let i = 0; i < o.tickets; i++) { const x = R(-0.42, 0.42) * w; c.save(); c.translate(x, -f(x) * R(0.45, 1)); c.rotate(R(-0.8, 0.8)); this.ticket(c, 20, R.pick(['#ff8a5c', '#5cc0b4', '#f0637a', '#f7c64a'])); c.restore(); }
  },
  curtain(c, x, y, w, h, col = '#b8323a', o = {}) {
    const n = o.n || Math.max(3, Math.round(w / 26)); for (let i = 0; i < n; i++) { const x0 = x + i * w / n, x1 = x0 + w / n + 0.6, g = c.createLinearGradient(x0, 0, x1, 0); g.addColorStop(0, Brush.dark(col, 0.5)); g.addColorStop(0.3, Brush.lite(col, 0.08)); g.addColorStop(0.46, Brush.lite(col, 0.28)); g.addColorStop(0.62, col); g.addColorStop(1, Brush.dark(col, 0.55)); c.fillStyle = g; const d = Math.sin(i * 2.3) * 3; c.beginPath(); c.moveTo(x0, y); c.lineTo(x1, y); c.lineTo(x1, y + h + d); c.quadraticCurveTo((x0 + x1) / 2, y + h + 7 + d, x0, y + h + d); c.fill(); }
    if (o.fringe !== false) for (let i = 0; i < w / 5; i++) { const yy = y + h + 1 + Math.sin(Math.floor(i * 5 / (w / n)) * 2.3) * 3; c.fillStyle = i & 1 ? '#f2c65a' : '#c98a28'; c.fillRect(x + i * 5, yy, 3.4, 9); }
    if (o.swag) { const m = Math.max(1, Math.round(w / 150)), sw = w / m; for (let i = 0; i < m; i++) for (let k = 5; k >= 0; k--) { c.strokeStyle = k & 1 ? Brush.dark(col, 0.42) : Brush.lite(col, 0.16); c.lineWidth = 9; c.beginPath(); c.moveTo(x + i * sw, y + 4 + k * 3); c.quadraticCurveTo(x + (i + 0.5) * sw, y + 22 + k * 17, x + (i + 1) * sw, y + 4 + k * 3); c.stroke(); } }
  },
  wain(c, x, y, w, h, col = '#6e3a2a', pw = 74) {
    Brush.boards(c, x, y, w, h, col, 5, { up: true, row: 40 }); const n = Math.max(1, Math.round(w / pw)), p = w / n; for (let i = 0; i < n; i++) { const X = x + i * p + 7, W2 = p - 14, Y = y + 12, H2 = h - 22; c.fillStyle = Brush.dark(col, 0.45); rrOn(c, X, Y, W2, H2, 3); c.fill(); c.fillStyle = Brush.lite(col, 0.12); rrOn(c, X + 2.5, Y + 2.5, W2 - 3.5, H2 - 3.5, 2); c.fill(); c.fillStyle = Brush.dark(col, 0.12); rrOn(c, X + 7, Y + 7, W2 - 13, H2 - 13, 2); c.fill(); c.fillStyle = 'rgba(255,230,200,0.16)'; c.fillRect(X + 7, Y + H2 - 7.5, W2 - 13, 1.6); }
    this.brass(c, x, y, w, 5, 1);
  },
  paper(c, x, y, w, h, o = {}) {
    const a = o.col || '#7a1f33', b = o.ink || Brush.lite(a, 0.16), s = o.s || 58, kind = o.kind || 'damask'; c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.fillStyle = a; c.fillRect(x, y, w, h);
    if (kind === 'stripe') for (let i = 0; i * s < w; i++) { if (i & 1) { c.fillStyle = b; c.fillRect(x + i * s, y, s, h); } c.fillStyle = Brush.a('#ffe2a0', 0.18); c.fillRect(x + i * s - 1, y, 1.6, h); }
    for (let j = 0, k = 0; j * s * 0.86 < h + s; j++) for (let i = 0; i * s < w + s; i++, k++) {
      const X = x + i * s + (j & 1 ? s / 2 : 0), Y = y + j * s * 0.86; if (kind === 'stripe' && (i & 1 || j & 1)) continue; c.fillStyle = kind === 'stripe' ? Brush.a('#ffe2a0', 0.2) : b; c.strokeStyle = c.fillStyle;
      if (kind === 'fan') { c.lineWidth = 1.8; for (let q = 1; q <= 4; q++) { c.beginPath(); c.arc(X, Y, s * 0.12 * q, 3.3, 6.13); c.stroke(); } c.beginPath(); for (let q = 0; q < 5; q++) { const an = 3.5 + q * 0.6; c.moveTo(X, Y); c.lineTo(X + Math.cos(an) * s * 0.48, Y + Math.sin(an) * s * 0.48); } c.stroke(); }
      else if (kind === 'suits') this.suit(c, ['diamond', 'club', 'heart', 'star'][(i + j * 3) % 4], X, Y, s * 0.17);
      else { this.suit(c, 'diamond', X, Y, s * 0.24); c.lineWidth = 2; for (const d of [-1, 1]) { c.beginPath(); c.moveTo(X, Y - s * 0.4); c.bezierCurveTo(X + d * s * 0.44, Y - s * 0.36, X + d * s * 0.2, Y + s * 0.1, X + d * s * 0.36, Y + s * 0.3); c.stroke(); circleOn(c, X + d * s * 0.3, Y - s * 0.16, s * 0.05); c.fill(); } }
    }
    const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, 'rgba(20,8,24,0.34)'); g.addColorStop(0.35, 'rgba(20,8,24,0)'); g.addColorStop(1, 'rgba(20,8,24,0.22)'); c.fillStyle = g; c.fillRect(x, y, w, h); c.restore();
  },
  column(c, x, y, w, h, col = '#e9d9bd') {
    // y = its foot
    const g = c.createLinearGradient(x - w / 2, 0, x + w / 2, 0); g.addColorStop(0, Brush.dark(col, 0.42)); g.addColorStop(0.35, col); g.addColorStop(0.62, Brush.lite(col, 0.4)); g.addColorStop(1, Brush.dark(col, 0.3)); c.fillStyle = 'rgba(16,8,24,0.28)'; c.fillRect(x - w / 2 + 7, y - h, w, h);
    c.fillStyle = g; c.fillRect(x - w / 2, y - h, w, h); c.fillStyle = 'rgba(70,40,40,0.2)'; for (let i = 1; i < 6; i++) c.fillRect(x - w / 2 + i * w / 6 - 0.8, y - h + 24, 1.8, h - 46); for (const [yy, k, hh] of [[y - h, 1.5, 11], [y - h + 11, 1.24, 8], [y - 12, 1.5, 12], [y - 21, 1.22, 9]]) this.brass(c, x - w * k / 2, yy, w * k, hh, 2);
  },
  chandelier(c, s, seed = 1) {
    // hangs from 0, 0
    c.strokeStyle = '#6a4418'; c.lineWidth = s * 0.02; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, s * 0.34); c.stroke(); for (const [y, r, n] of [[0.36, 0.26, 5], [0.56, 0.5, 9]]) {
      c.strokeStyle = '#8a5a1e'; c.lineWidth = s * 0.05; c.beginPath(); c.ellipse(0, s * y, s * r, s * r * 0.22, 0, 0, 6.3); c.stroke(); c.strokeStyle = '#f0c25c'; c.lineWidth = s * 0.026; c.beginPath(); c.ellipse(0, s * y - 1, s * r, s * r * 0.22, 0, 0, 6.3); c.stroke();
      for (let i = 0; i < n; i++) { const a = i / n * 6.2832 + 0.3, x = Math.cos(a) * s * r, Y = s * y + Math.sin(a) * s * r * 0.22; c.fillStyle = '#fff6dc'; c.fillRect(x - s * 0.012, Y - s * 0.1, s * 0.024, s * 0.09); c.fillStyle = '#ffb84a'; c.beginPath(); c.ellipse(x, Y - s * 0.125, s * 0.018, s * 0.035, 0, 0, 6.3); c.fill(); c.fillStyle = '#fffbe0'; c.beginPath(); c.ellipse(x, Y - s * 0.118, s * 0.009, s * 0.02, 0, 0, 6.3); c.fill(); for (let q = 0; q < 3; q++) { c.fillStyle = q & 1 ? 'rgba(214,240,255,0.95)' : 'rgba(255,255,255,0.8)'; this.suit(c, 'diamond', x, Y + s * (0.04 + q * 0.04), s * 0.02); } }
    }
    c.strokeStyle = 'rgba(226,242,255,0.8)'; c.lineWidth = s * 0.012; for (let i = 0; i < 9; i++) { const u = (i - 4) / 4; c.setLineDash([s * 0.012, s * 0.02]); c.beginPath(); c.moveTo(u * s * 0.24, s * 0.38); c.quadraticCurveTo(u * s * 0.3, s * 0.56, u * s * 0.48, s * 0.57); c.stroke(); c.beginPath(); c.moveTo(u * s * 0.46, s * 0.6); c.quadraticCurveTo(u * s * 0.2, s * 0.8, 0, s * 0.82); c.stroke(); } c.setLineDash([]); c.fillStyle = '#ffffff'; this.suit(c, 'diamond', 0, s * 0.86, s * 0.045);
  },
  sconce(c, s) {
    this.brass(c, -s * 0.08, 0, s * 0.16, s * 0.5, 3); c.strokeStyle = '#d9a441'; c.lineWidth = s * 0.07; c.beginPath(); c.arc(0, s * 0.1, s * 0.2, 0.3, 2.84); c.stroke(); const g = c.createLinearGradient(0, -s * 0.42, 0, s * 0.02); g.addColorStop(0, '#fff3c4'); g.addColorStop(1, '#ffa94a'); c.fillStyle = g; c.beginPath(); c.moveTo(-s * 0.26, -s * 0.36); c.quadraticCurveTo(0, -s * 0.5, s * 0.26, -s * 0.36); c.lineTo(s * 0.14, 0); c.lineTo(-s * 0.14, 0); c.fill(); c.strokeStyle = '#8a5a1e'; c.lineWidth = 1.4; c.stroke();
  },
  palm(c, s, seed = 1) {
    const R = Brush.rng(seed); c.fillStyle = 'rgba(16,8,24,0.3)'; c.beginPath(); c.ellipse(3, 0, s * 0.24, s * 0.05, 0, 0, 6.3); c.fill(); this.brass(c, -s * 0.17, -s * 0.28, s * 0.34, s * 0.28, 5); c.fillStyle = '#7a4a18'; c.fillRect(-s * 0.17, -s * 0.2, s * 0.34, 2); c.fillStyle = '#4a2a1a'; c.beginPath(); c.ellipse(0, -s * 0.28, s * 0.16, s * 0.035, 0, 0, 6.3); c.fill();
    for (let i = 0; i < 11; i++) Brush.frond(c, R(-3, 3), -s * 0.3, s * R(0.42, 0.66), -1.5708 + (i - 5) * 0.27 + R(-0.08, 0.08), i & 1 ? '#3f9a5c' : '#5fb86c', seed + i);
  },
  rope(c, w, h, col = '#b8323a') { for (const x of [0, w]) { this.brass(c, x - 2.4, -h, 4.8, h, 2); this.brass(c, x - 9, -4, 18, 5, 2); c.fillStyle = '#ffe08a'; circleOn(c, x, -h - 4, 5); c.fill(); } for (const [d, k, l] of [[1.5, Brush.dark(col, 0.5), 8], [0, col, 6], [-1.4, Brush.lite(col, 0.35), 1.6]]) { c.strokeStyle = k; c.lineWidth = l; c.lineCap = 'round'; c.beginPath(); c.moveTo(3, -h + 5 + d); c.quadraticCurveTo(w / 2, -h * 0.3 + d, w - 3, -h + 5 + d); c.stroke(); } },
  // an old picture machine: its foot at 0, 0
  machine(c, s, col = '#c23a3a', seed = 1) {
    const w = s * 0.6, R = Brush.rng(seed); c.fillStyle = 'rgba(16,8,24,0.32)'; c.beginPath(); c.ellipse(4, 0, w * 0.62, s * 0.05, 0, 0, 6.3); c.fill(); c.fillStyle = Brush.dark(col, 0.6); rrOn(c, -w / 2 - 2, -s * 0.74 - 2, w + 4, s * 0.74 + 2, 6); c.fill();
    const g = c.createLinearGradient(-w / 2, 0, w / 2, 0); g.addColorStop(0, Brush.dark(col, 0.35)); g.addColorStop(0.6, col); g.addColorStop(0.8, Brush.lite(col, 0.4)); g.addColorStop(1, Brush.dark(col, 0.2)); c.fillStyle = g; rrOn(c, -w / 2, -s * 0.74, w, s * 0.74, 5); c.fill();
    c.fillStyle = Brush.dark(col, 0.55); c.beginPath(); c.moveTo(-w / 2, -s * 0.7); c.quadraticCurveTo(0, -s * 1.16, w / 2, -s * 0.7); c.fill(); c.fillStyle = '#ffcf5a'; c.beginPath(); c.moveTo(-w * 0.42, -s * 0.72); c.quadraticCurveTo(0, -s * 1.06, w * 0.42, -s * 0.72); c.fill(); c.fillStyle = Brush.dark(col, 0.2); this.suit(c, R.pick(['star', 'club', 'heart', 'diamond']), 0, -s * 0.82, s * 0.07);
    this.brass(c, -w * 0.43, -s * 0.67, w * 0.86, s * 0.24, 3); for (let i = 0; i < 3; i++) { const x = -w * 0.38 + i * w * 0.265; c.fillStyle = '#fff8e6'; rrOn(c, x, -s * 0.645, w * 0.23, s * 0.19, 2); c.fill(); c.save(); c.translate(x + w * 0.115, -s * 0.55); this.fruit(c, R.pick(['cherry', 'lemon', 'bell', 'melon', 'seven']), s * 0.06); c.restore(); }
    c.fillStyle = Brush.dark(col, 0.45); rrOn(c, -w * 0.4, -s * 0.36, w * 0.8, s * 0.1, 3); c.fill(); for (let i = 0; i < 4; i++) { c.fillStyle = ['#ffd34a', '#5cc0b4', '#ff8a5c', '#fff3d0'][i]; circleOn(c, -w * 0.27 + i * w * 0.18, -s * 0.315, s * 0.026); c.fill(); } this.brass(c, -w * 0.3, -s * 0.17, w * 0.6, s * 0.1, 4); c.fillStyle = '#3a2028'; rrOn(c, -w * 0.25, -s * 0.15, w * 0.5, s * 0.06, 3); c.fill();
    c.strokeStyle = '#c9c2cf'; c.lineWidth = s * 0.035; c.beginPath(); c.moveTo(w / 2, -s * 0.42); c.lineTo(w / 2 + s * 0.09, -s * 0.44); c.lineTo(w / 2 + s * 0.1, -s * 0.68); c.stroke(); c.fillStyle = '#ff5a4a'; circleOn(c, w / 2 + s * 0.1, -s * 0.71, s * 0.05); c.fill(); c.fillStyle = 'rgba(255,255,255,0.7)'; circleOn(c, w / 2 + s * 0.085, -s * 0.725, s * 0.015); c.fill();
  },
  fruit(c, kind, s) {
    // round 0, 0, about 2 s across
    const ink = '#3a1a24', lw = Math.max(1, s * 0.13); c.lineJoin = c.lineCap = 'round'; c.strokeStyle = ink; c.lineWidth = lw; const ball = (x, y, r, a, b) => { c.fillStyle = a; circleOn(c, x, y, r); c.fill(); c.strokeStyle = ink; c.lineWidth = lw; c.stroke(); c.fillStyle = b; circleOn(c, x - r * 0.3, y - r * 0.35, r * 0.28); c.fill(); };
    if (kind === 'cherry') { c.strokeStyle = '#3f8a3a'; c.lineWidth = lw * 1.3; c.beginPath(); c.moveTo(-s * 0.45, s * 0.2); c.quadraticCurveTo(-s * 0.2, -s * 0.6, s * 0.35, -s * 0.9); c.moveTo(s * 0.45, s * 0.3); c.quadraticCurveTo(s * 0.5, -s * 0.4, s * 0.35, -s * 0.9); c.stroke(); Brush.leaf(c, s * 0.35, -s * 0.85, s * 0.7, -0.1, '#5fb84e'); ball(-s * 0.48, s * 0.4, s * 0.48, '#e2303c', '#ff9aa0'); ball(s * 0.46, s * 0.5, s * 0.48, '#e2303c', '#ff9aa0'); }
    else if (kind === 'lemon') { c.save(); c.rotate(-0.4); c.fillStyle = '#ffd93a'; c.beginPath(); c.moveTo(-s * 1.05, 0); c.quadraticCurveTo(-s * 0.7, -s * 0.72, 0, -s * 0.7); c.quadraticCurveTo(s * 0.7, -s * 0.72, s * 1.05, 0); c.quadraticCurveTo(s * 0.7, s * 0.72, 0, s * 0.7); c.quadraticCurveTo(-s * 0.7, s * 0.72, -s * 1.05, 0); c.fill(); c.stroke(); c.fillStyle = '#fff4a8'; c.beginPath(); c.ellipse(-s * 0.3, -s * 0.32, s * 0.3, s * 0.13, -0.3, 0, 6.3); c.fill(); c.restore(); }
    else if (kind === 'melon') { c.fillStyle = '#2f8a4a'; c.beginPath(); c.arc(0, -s * 0.35, s * 1.02, 0, Math.PI); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#d8f0b0'; c.beginPath(); c.arc(0, -s * 0.35, s * 0.86, 0, Math.PI); c.fill(); c.fillStyle = '#f2525c'; c.beginPath(); c.arc(0, -s * 0.35, s * 0.74, 0, Math.PI); c.fill(); c.fillStyle = ink; for (const [x, y] of [[-0.4, 0], [0, 0.12], [0.4, 0], [-0.2, -0.16], [0.2, -0.16]]) { c.beginPath(); c.ellipse(x * s, y * s, s * 0.05, s * 0.09, 0, 0, 6.3); c.fill(); } }
    else if (kind === 'bell') { c.fillStyle = '#ffc22e'; c.beginPath(); c.moveTo(-s * 0.85, s * 0.5); c.quadraticCurveTo(-s * 0.55, s * 0.2, -s * 0.52, -s * 0.2); c.bezierCurveTo(-s * 0.5, -s * 1.05, s * 0.5, -s * 1.05, s * 0.52, -s * 0.2); c.quadraticCurveTo(s * 0.55, s * 0.2, s * 0.85, s * 0.5); c.closePath(); c.fill(); c.stroke(); ball(0, s * 0.62, s * 0.2, '#d9861c', '#ffd98a'); c.strokeStyle = '#fff0b0'; c.lineWidth = lw * 1.4; c.beginPath(); c.moveTo(-s * 0.26, s * 0.2); c.quadraticCurveTo(-s * 0.3, -s * 0.4, -s * 0.1, -s * 0.58); c.stroke(); }
    else if (kind === 'seven') { c.fillStyle = '#e2303c'; c.beginPath(); c.moveTo(-s * 0.7, -s * 0.85); c.lineTo(s * 0.75, -s * 0.85); c.lineTo(s * 0.75, -s * 0.45); c.quadraticCurveTo(s * 0.1, s * 0.1, s * 0.05, s * 0.9); c.lineTo(-s * 0.45, s * 0.9); c.quadraticCurveTo(-s * 0.35, s * 0.1, s * 0.12, -s * 0.38); c.lineTo(-s * 0.7, -s * 0.38); c.closePath(); c.fill(); c.stroke(); c.strokeStyle = '#ffd34a'; c.lineWidth = lw * 0.7; c.stroke(); }
    else { c.fillStyle = '#ffd34a'; this.star(c, 0, 0, s, 5, 0.5); c.fill(); c.stroke(); }
  },
  mirrorball(c, r, seed = 1) { c.save(); circleOn(c, 0, 0, r); c.clip(); for (let j = 0; j < 11; j++) { const v0 = -1.5708 + j * 0.2856, v1 = v0 + 0.2856, y0 = Math.sin(v0) * r, y1 = Math.sin(v1) * r, n = 14, k = Math.cos((v0 + v1) / 2) * r; for (let i = 0; i < n; i++) { const a0 = -1.5708 + i * 3.1416 / n, a1 = a0 + 3.1416 / n, h = hash(i + j * 31, seed) % 100; c.fillStyle = h > 86 ? '#ffffff' : h > 66 ? '#d8e6f4' : h > 40 ? '#93a6c4' : h > 20 ? '#5f6f94' : '#e6b0c4'; c.fillRect(Math.sin(a0) * k, y0, (Math.sin(a1) - Math.sin(a0)) * k - 0.8, y1 - y0 - 0.8); } } const g = c.createRadialGradient(-r * 0.4, -r * 0.4, r * 0.1, 0, 0, r); g.addColorStop(0, 'rgba(255,255,255,0.35)'); g.addColorStop(0.6, 'rgba(20,16,50,0)'); g.addColorStop(1, 'rgba(20,16,50,0.55)'); c.fillStyle = g; c.fillRect(-r, -r, r * 2, r * 2); c.restore(); },
  // a town at night on the line y = h: many kinds of houses, few windows lit. o: { seed, col, far (0..1 haze), haze, top (0..1 how high) }
  city(c, w, h, o = {}) {
    const R = Brush.rng(o.seed || 3), far = o.far || 0, haze = o.haze || '#5a6a92', top = o.top || 0.7; let x = -20;
    const cols = o.cols || ['#4a4560', '#5a4a58', '#3f5266', '#6a4e4c', '#46506e', '#54606a', '#6b5a50']; const win = (X, Y, ww, hh, k) => { c.fillStyle = k < 0.22 ? R.pick(['#ffd98a', '#ffc56a', '#ffe9b8', '#c8e6ff']) : k < 0.5 ? Brush.mix('#2c3048', haze, far * 0.6) : Brush.mix('#3a4260', haze, far * 0.6); c.fillRect(X, Y, ww, hh); if (k < 0.1 && ww > 4) { c.fillStyle = 'rgba(90,50,40,0.55)'; c.fillRect(X, Y, ww * 0.35, hh); } };
    while (x < w + 20) {
      const kind = R.int(0, 7), bw = kind === 3 ? R(26, 40) : kind === 5 ? R(80, 120) : R(42, 86), bh = h * top * (kind === 3 ? R(0.7, 1) : kind === 5 ? R(0.3, 0.45) : R(0.35, 0.85)), col = Brush.mix(R.pick(cols), haze, far), Y = h - bh, X = x, g = c.createLinearGradient(X, 0, X + bw, 0);
      g.addColorStop(0, Brush.dark(col, 0.28)); g.addColorStop(0.7, col); g.addColorStop(1, Brush.lite(col, 0.16)); c.fillStyle = g; c.fillRect(X, Y, bw, bh + 4);
      if (kind === 0) { c.beginPath(); c.moveTo(X - 3, Y + 1); c.lineTo(X + bw / 2, Y - bw * 0.5); c.lineTo(X + bw + 3, Y + 1); c.fill(); }
      else if (kind === 1) { c.beginPath(); c.ellipse(X + bw / 2, Y + 2, bw * 0.42, bw * 0.42, 0, Math.PI, 0); c.fill(); c.fillRect(X + bw / 2 - 1.5, Y - bw * 0.62, 3, bw * 0.3); }
      else if (kind === 2) { for (let i = 1; i < 4; i++) c.fillRect(X + bw * 0.13 * i, Y - i * 13, bw * (1 - 0.26 * i), 14); c.fillRect(X + bw / 2 - 1.2, Y - 66, 2.4, 30); }
      else if (kind === 3) { c.beginPath(); c.moveTo(X, Y + 1); c.lineTo(X + bw / 2, Y - bw * 1.5); c.lineTo(X + bw, Y + 1); c.fill(); c.fillStyle = '#fff0c8'; circleOn(c, X + bw / 2, Y + 22, bw * 0.24); c.fill(); c.strokeStyle = '#4a3040'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(X + bw / 2, Y + 22 - bw * 0.16); c.lineTo(X + bw / 2, Y + 22); c.lineTo(X + bw / 2 + bw * 0.12, Y + 25); c.stroke(); }
      else if (kind === 4) { c.fillRect(X + bw * 0.62, Y - 30, 12, 32); c.fillStyle = Brush.mix('#6a4a3a', haze, far); rrOn(c, X + bw * 0.14, Y - 27, 24, 20, 3); c.fill(); c.beginPath(); c.moveTo(X + bw * 0.14 - 2, Y - 26); c.lineTo(X + bw * 0.14 + 12, Y - 37); c.lineTo(X + bw * 0.14 + 26, Y - 26); c.fill(); c.fillRect(X + bw * 0.14 + 3, Y - 8, 2, 9); c.fillRect(X + bw * 0.14 + 19, Y - 8, 2, 9); }
      else if (kind === 5) { c.fillStyle = Brush.dark(col, 0.2); for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(X + i * bw / 3, Y + 1); c.lineTo(X + i * bw / 3, Y - 16); c.lineTo(X + (i + 1) * bw / 3, Y + 1); c.fill(); } }
      else if (kind === 6) { c.beginPath(); c.moveTo(X, Y + 1); c.lineTo(X, Y - bw * 0.36); c.lineTo(X + bw, Y + 1); c.fill(); }
      else { c.fillStyle = Brush.dark(col, 0.3); c.fillRect(X - 3, Y - 5, bw + 6, 7); }
      const cw = kind === 3 ? 9 : R(11, 17), ch = R(15, 23), style = R.int(0, 3); for (let yy = Y + (kind === 3 ? 48 : 13); yy < h - 8; yy += ch) for (let xx = X + 7; xx < X + bw - 9; xx += cw) { const k = R(0, 1); if (style === 3) win(xx - 1, yy, cw - 2, 5, k); else if (style === 2) { win(xx, yy, 5, ch * 0.6, k); } else { win(xx, yy, cw * 0.5, ch * 0.48, k); c.fillStyle = 'rgba(255,240,230,0.1)'; c.fillRect(xx - 1, yy + ch * 0.48, cw * 0.5 + 2, 1.3); } }
      c.fillStyle = 'rgba(12,8,28,0.25)'; c.fillRect(X, Y, 4, bh); x += bw + R(-4, 9);
    }
  },
};

/* ---------- the bellhop and the chip rider (8-1) ---------- */
defineOutfitPart('pillbox', { layer: 'head', lift: 7, draw(c, o, k) { const g = c.g, col = k(o.col, c); g.strokeStyle = OF_INK; g.lineWidth = 1.2; g.fillStyle = col; g.beginPath(); g.moveTo(-7.4, -25.4); g.lineTo(-6.8, -33); g.quadraticCurveTo(0, -35.4, 6.8, -33); g.lineTo(7.4, -25.4); g.quadraticCurveTo(0, -23.4, -7.4, -25.4); g.fill(); g.stroke(); g.fillStyle = o.band; g.fillRect(-7.2, -28, 14.4, 2); g.fillStyle = 'rgba(255,255,255,0.35)'; g.beginPath(); g.ellipse(0, -33.2, 5.6, 1.3, 0, 0, 6.3); g.fill(); g.fillStyle = o.band; g.beginPath(); g.arc(0, -34.6, 1.3, 0, 6.3); g.fill(); } });
defineOutfitPart('bellcoat', { draw(c, o, k) { const g = c.g; g.save(); ofBodyClip(g); g.fillStyle = k(o.col, c); g.fillRect(-13, -9.4, 26, 11); g.fillStyle = 'rgba(255,255,255,0.14)'; g.fillRect(-13, -9.4, 26, 1.6); g.fillStyle = o.trim; g.fillRect(-13, -1.4, 26, 1.6); for (const x of [-3.4, 3.4]) for (let i = 0; i < 3; i++) { g.beginPath(); g.arc(x, -7.4 + i * 2.6, 0.85, 0, 6.3); g.fill(); } g.strokeStyle = o.trim; g.lineWidth = 0.7; for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(-3.4, -7.4 + i * 2.6); g.lineTo(3.4, -7.4 + i * 2.6); g.stroke(); } g.restore(); } });
defineOutfit('bellhop', { pip: [['goggles', { frame: '#7a4a18', lens: 'rgba(255,240,190,0.4)', up: true }], ['neckerchief', { col: '#ffd23f' }]], bo: [['pillbox', { col: '#1f9a7c', band: '#ffd873' }], ['bellcoat', { col: '#1f9a7c', trim: '#ffd873' }]] });
