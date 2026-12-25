/* Pip & Bo - Outfits, more costume parts: hats and clothes for the levels of Worlds 2 to 31 that used to share one look
   (the system, the frame each part draws in and the first parts are in js/outfits.js; who wears what is in
   js/outfits-worlds.js). See them all with `node tools/outfits/sheet.js`. */
'use strict';

/* ---------- hats ---------- */
defineOutfitPart('wingcap', { layer: 'head', lift: 5, draw(c, o, k) {
  // a messenger's round cap with a feathered wing on each side that flutters
  const g = c.g, col = k(o.col || '#ffd23f', c), ink = o.ink || OF_INK, w = Math.sin(c.t * 8) * 0.16;
  for (const s of [-1, 1]) {
    g.save(); g.translate(s * 9.6, -26); g.rotate(s * (w - 0.15));
    for (const [l, a] of [[13, -0.95], [11.4, -0.5], [9, -0.05]]) { g.save(); g.scale(s, 1); g.rotate(a); g.beginPath(); g.moveTo(0, -1.8); g.quadraticCurveTo(l * 0.6, -4.2, l, -0.4); g.quadraticCurveTo(l * 0.6, 2.6, 0, 1.8); g.closePath(); ofFillStroke(g, k(o.wing || '#fff', c), ink, 0.9); g.restore(); }
    g.restore();
  }
  g.beginPath(); g.moveTo(-11.6, -23); g.bezierCurveTo(-11.6, -33.4, 11.6, -33.4, 11.6, -23); g.quadraticCurveTo(0, -25.6, -11.6, -23); g.closePath(); ofFillStroke(g, col, ink, 1.3);
  g.strokeStyle = 'rgba(255,255,255,0.6)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(-7.4, -27.6); g.quadraticCurveTo(-5, -30, -1.6, -30.2); g.stroke();
  g.strokeStyle = k(o.trim || '#c8862a', c); g.lineWidth = 1.5; g.beginPath(); g.moveTo(-10.8, -24.2); g.quadraticCurveTo(0, -26.8, 10.8, -24.2); g.stroke();
} });
defineOutfitPart('sailorhat', { layer: 'head', lift: 6, draw(c, o, k) {
  // a deckhand's round white cap with a turned-up brim and two ribbons behind
  const g = c.g, ink = o.ink || OF_INK, b = c.face >= 0 ? -1 : 1, w = Math.sin(c.t * 7) * 1.2, r = k(o.ribbon || '#2f5fc4', c);
  g.strokeStyle = r; g.lineWidth = 1.8; for (const d of [0, 2.6]) { g.beginPath(); g.moveTo(b * 9, -25); g.quadraticCurveTo(b * (13 + d), -22 + w, b * (13.6 + d), -17 - w); g.stroke(); }
  g.beginPath(); g.moveTo(-8.6, -27); g.quadraticCurveTo(-9.4, -34, 0, -34); g.quadraticCurveTo(9.4, -34, 8.6, -27); g.closePath(); ofFillStroke(g, k(o.col || '#fff', c), ink, 1.3);
  g.beginPath(); g.moveTo(-12, -29.6); g.quadraticCurveTo(0, -26.6, 12, -29.6); g.lineTo(11, -23.8); g.quadraticCurveTo(0, -21.6, -11, -23.8); g.closePath(); ofFillStroke(g, k(o.col || '#fff', c), ink, 1.3);
  g.strokeStyle = r; g.lineWidth = 1.3; g.beginPath(); g.moveTo(-11, -26.4); g.quadraticCurveTo(0, -23.8, 11, -26.4); g.stroke();
} });
defineOutfitPart('jester', { layer: 'head', lift: 5, draw(c, o, k) {
  // a fool's cap: three floppy horns in two colours, each with a bell that swings
  const g = c.g, ink = o.ink || OF_INK, A = k((o.cols || ['#e8483a', '#ffd23f'])[0], c), B = k((o.cols || ['#e8483a', '#ffd23f'])[1], c), w = Math.sin(c.t * 6) * 1.6;
  for (const [s, col] of [[-1, A], [1, B]]) { g.beginPath(); g.moveTo(s * 11.4, -21.6); g.bezierCurveTo(s * 13, -33, s * 17, -34, s * (18 + w * 0.4), -25 + w); g.quadraticCurveTo(s * 14, -27.4, s * 9, -25); g.lineTo(0, -27); g.lineTo(0, -24.4); g.quadraticCurveTo(s * 6, -24, s * 11.4, -21.6); g.closePath(); ofFillStroke(g, col, ink, 1.2); }
  if (!o.two) { g.beginPath(); g.moveTo(-8, -25); g.quadraticCurveTo(-5, -34, w, -39); g.quadraticCurveTo(5, -34, 8, -25); g.quadraticCurveTo(0, -26.6, -8, -25); g.closePath(); g.save(); g.fillStyle = B; g.fill(); g.clip(); g.fillStyle = A; g.fillRect(0, -42, 12, 20); g.restore(); g.strokeStyle = ink; g.lineWidth = 1.2; g.stroke(); }
  for (const [x, y] of [[-18 - w * 0.4, -23.4 + w], [18 + w * 0.4, -23.4 + w], ...(o.two ? [] : [[w, -40.4]])]) { ofCircle(g, x, y, 2.2); ofFillStroke(g, '#ffe07a', ink, 0.9); g.fillStyle = ink; g.fillRect(x - 0.3, y + 0.2, 0.7, 1.5); }
} });
defineOutfitPart('headset', { layer: 'front', draw(c, o, k) {
  // an operator's headset: a band, two ear cups and a microphone in front of the mouth
  const g = c.g, ink = o.ink || OF_INK, col = k(o.col || '#39405a', c), f = c.face >= 0 ? 1 : -1;
  g.strokeStyle = ink; g.lineWidth = 4; g.beginPath(); g.moveTo(-11.4, -17); g.bezierCurveTo(-13, -31, 13, -31, 11.4, -17); g.stroke(); g.strokeStyle = col; g.lineWidth = 2.2; g.stroke();
  g.strokeStyle = ink; g.lineWidth = 1.3; g.beginPath(); g.moveTo(-f * 0 + f * 11.6, -13); g.quadraticCurveTo(f * 12.6, -7, f * 7, -7.2); g.stroke(); ofCircle(g, f * 6.4, -7.2, 1.5); ofFillStroke(g, k(o.mic || '#7dffb0', c), ink, 0.8);
  for (const s of [-1, 1]) { ofRR(g, s * 11.6 - 2.5, -19.4, 5, 7.4, 2.2); ofFillStroke(g, k(o.cup || '#ffc53d', c), ink, 1.1); }
} });
defineOutfitPart('botbox', { layer: 'head', lift: 8, draw(c, o, k) {
  // a home-made robot head: a box with a bolt on each side, a dial and a lamp that blinks (size 0.74: a small one that sits between Bo's ears)
  const g = c.g, ink = o.ink || OF_INK, col = k(o.col || '#c9d0da', c), on = Math.sin(c.t * 5 + c.id * 2) > 0, z = o.size || 1; g.save(); g.translate(0, -23); g.scale(z, z); g.translate(0, 23);
  for (const s of [-1, 1]) { ofRR(g, s * 12.2 - 1.8, -29.6, 3.6, 4.6, 1); ofFillStroke(g, k(o.bolt || '#8a94a4', c), ink, 0.9); }
  ofRR(g, -11.4, -34.4, 22.8, 12, 2.2); ofFillStroke(g, col, ink, 1.4);
  g.fillStyle = 'rgba(255,255,255,0.45)'; g.fillRect(-9.6, -33, 19, 1.4); g.fillStyle = 'rgba(28,26,54,0.18)'; g.fillRect(-11, -25.4, 22, 2.6);
  ofRR(g, -8, -30.6, 7, 4.2, 1); ofFillStroke(g, '#2b3040', null); g.strokeStyle = '#7dffb0'; g.lineWidth = 0.9; g.beginPath(); g.moveTo(-7.2, -28.4); for (let i = 0; i < 6; i++) g.lineTo(-7.2 + (i + 1) * 0.92, -28.5 + Math.sin(c.t * 9 + i * 1.7) * 1.2); g.stroke();
  ofCircle(g, 4.6, -28.6, 2.3); ofFillStroke(g, '#fff4dc', ink, 0.8); const a = -1.5 + Math.sin(c.t * 2.3 + c.id) * 0.9; g.strokeStyle = '#e8483a'; g.lineWidth = 0.9; g.beginPath(); g.moveTo(4.6, -28.6); g.lineTo(4.6 + Math.cos(a) * 1.9, -28.6 + Math.sin(a) * 1.9); g.stroke();
  if (c.id) { g.strokeStyle = ink; g.lineWidth = 1.2; g.beginPath(); g.moveTo(0, -34.4); g.lineTo(0, -38); g.stroke(); ofCircle(g, 0, -39.4, 2); ofFillStroke(g, on ? '#ff6b5a' : '#a83a3a', ink, 0.9); }
  g.restore();
} });
defineOutfitPart('boilercap', { layer: 'head', lift: 8, draw(c, o, k) {
  // the lid of a little boiler worn as a helmet: a riveted brass dome on a broad rim, a valve on each side, a gauge in front
  const g = c.g, ink = o.ink || OF_INK, col = k(o.col || '#d2a548', c), dark = k(o.rim || '#8a5f2c', c);
  for (const s of [-1, 1]) { ofRR(g, s * 12.6 - 2, -29.4, 4, 3.4, 1); ofFillStroke(g, dark, ink, 0.9); g.beginPath(); g.ellipse(s * 15, -27.7, 1.3, 3, 0, 0, 6.3); ofFillStroke(g, '#c9d0da', ink, 0.8); }
  g.beginPath(); g.moveTo(-11.4, -24.6); g.bezierCurveTo(-11.8, -31.6, -6.6, -35.6, 0, -35.6); g.bezierCurveTo(6.6, -35.6, 11.8, -31.6, 11.4, -24.6); g.closePath(); ofFillStroke(g, col, ink, 1.4);
  g.strokeStyle = 'rgba(28,26,54,0.38)'; g.lineWidth = 0.9; g.beginPath(); g.moveTo(-6.4, -24.6); g.quadraticCurveTo(-6.6, -31.6, -2.4, -35.2); g.moveTo(6.4, -24.6); g.quadraticCurveTo(6.6, -31.6, 2.4, -35.2); g.stroke();
  g.strokeStyle = 'rgba(255,255,255,0.6)'; g.lineWidth = 1.5; g.lineCap = 'round'; g.beginPath(); g.moveTo(-9.2, -27.4); g.quadraticCurveTo(-8.8, -31.2, -5.6, -33.2); g.stroke();
  ofRR(g, -13, -26.6, 26, 4.2, 1.6); ofFillStroke(g, dark, ink, 1.2); g.fillStyle = 'rgba(255,240,200,0.75)'; for (let i = 0; i < 6; i++) ofCircle(g, -10.5 + i * 4.2, -24.5, 0.75), g.fill();
  const x = c.face >= 0 ? 6 : -6, a = -2.2 + Math.sin(c.t * 2.3) * 0.8; ofCircle(g, x, -29.2, 2.7); ofFillStroke(g, '#fff4dc', ink, 1); g.strokeStyle = '#b8402e'; g.lineWidth = 0.9; g.beginPath(); g.moveTo(x, -28.9); g.lineTo(x + Math.cos(a) * 2, -28.9 + Math.sin(a) * 2); g.stroke();
} });
defineOutfitPart('fedora', { layer: 'head', lift: 7, draw(c, o, k) {
  // an adventurer's felt hat: a pinched crown, a dark band and a wide brim that dips in front
  const g = c.g, ink = o.ink || OF_INK, col = k(o.col || '#8a5a32', c), f = c.face >= 0 ? 1 : -1;
  g.save(); g.scale(f, 1); g.beginPath(); g.moveTo(-9, -25); g.bezierCurveTo(-9.6, -34, -6, -35.6, -1.4, -33.6); g.bezierCurveTo(3, -36, 8.6, -34, 9, -25); g.closePath(); ofFillStroke(g, col, ink, 1.3);
  g.strokeStyle = 'rgba(28,26,54,0.4)'; g.lineWidth = 1; g.beginPath(); g.moveTo(-1.4, -33.4); g.quadraticCurveTo(0.4, -31.4, 0, -29); g.stroke();
  g.fillStyle = k(o.band || '#4a2c18', c); g.beginPath(); g.moveTo(-9.1, -28.2); g.quadraticCurveTo(0, -26.6, 9.1, -28.2); g.lineTo(9, -25); g.lineTo(-9, -25); g.closePath(); g.fill();
  g.beginPath(); g.moveTo(-15.4, -25.4); g.quadraticCurveTo(-8, -27.4, 0, -25.6); g.quadraticCurveTo(9, -26.6, 16.4, -22.6); g.quadraticCurveTo(8, -21.4, 0, -22.6); g.quadraticCurveTo(-9, -22, -15.4, -25.4); g.closePath(); ofFillStroke(g, col, ink, 1.3); g.restore();
} });
defineOutfitPart('pschent', { layer: 'head', lift: 13, draw(c, o, k) {
  // the double crown of Egypt: a tall white crown standing in a red one, with a gold cobra in front
  const g = c.g, ink = o.ink || OF_INK, f = c.face >= 0 ? 1 : -1;
  g.save(); g.scale(f, 1);
  g.beginPath(); g.moveTo(-6.4, -26); g.bezierCurveTo(-7, -36, -3.4, -38, -2.6, -41); g.bezierCurveTo(-2.4, -44, 2.6, -44, 2.8, -41); g.bezierCurveTo(3.6, -37.4, 7, -35, 6.6, -26); g.closePath(); ofFillStroke(g, k(o.inner || '#fff6e2', c), ink, 1.2);
  g.beginPath(); g.moveTo(-11.4, -22.6); g.lineTo(-12.4, -41); g.lineTo(-8.6, -41); g.lineTo(-7, -30.6); g.quadraticCurveTo(2, -28.6, 10.6, -31); g.lineTo(11.4, -22.6); g.quadraticCurveTo(0, -25, -11.4, -22.6); g.closePath(); ofFillStroke(g, k(o.col || '#d8402f', c), ink, 1.3);
  g.strokeStyle = '#ffd23f'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(-11, -24); g.quadraticCurveTo(0, -26.4, 11, -24); g.stroke();
  g.lineWidth = 2; g.beginPath(); g.moveTo(8.4, -25); g.quadraticCurveTo(12.6, -26, 10.4, -28.8); g.quadraticCurveTo(9.4, -31.6, 12.4, -31.8); g.stroke(); g.fillStyle = '#e8483a'; ofCircle(g, 12.4, -31.8, 0.8); g.fill();
  g.restore();
} });
defineOutfitPart('leafhat', { layer: 'head', lift: 3, draw(c, o, k) {
  // a green leaf folded into a pointed hat, its stalk curling up behind
  const g = c.g, ink = o.ink || OF_INK, col = k(o.col || '#6fbf4a', c), f = c.face >= 0 ? 1 : -1, w = Math.sin(c.t * 4) * 0.8;
  g.save(); g.scale(f, 1); g.strokeStyle = '#4a7a2a'; g.lineWidth = 2; g.beginPath(); g.moveTo(-9, -28); g.quadraticCurveTo(-14, -31, -13 + w, -36); g.stroke();
  g.beginPath(); g.moveTo(-13, -22.4); g.quadraticCurveTo(-11, -32.6, -1, -32); g.quadraticCurveTo(10, -31.4, 18, -21); g.quadraticCurveTo(12, -22.8, 8, -22); g.quadraticCurveTo(0, -25, -6, -22.4); g.quadraticCurveTo(-10, -21, -13, -22.4); g.closePath(); ofFillStroke(g, col, ink, 1.3);
  g.strokeStyle = 'rgba(255,255,255,0.55)'; g.lineWidth = 1; g.beginPath(); g.moveTo(-10, -26.6); g.quadraticCurveTo(3, -30.4, 14, -23); g.moveTo(-4, -28.2); g.lineTo(-5.4, -24.4); g.moveTo(1.4, -28.4); g.lineTo(1.4, -24.8); g.moveTo(6.6, -27); g.lineTo(7.6, -23.6); g.stroke();
  g.fillStyle = 'rgba(255,255,255,0.75)'; ofCircle(g, 4, -30, 1.3); g.fill(); g.restore();
} });
defineOutfitPart('bottlecap', { layer: 'head', lift: 5, draw(c, o, k) {
  // a crown cap from a lemonade bottle as a helmet: a crimped edge and a star on the front
  const g = c.g, ink = o.ink || OF_INK, col = k(o.col || '#ffd23f', c);
  g.beginPath(); g.moveTo(-10, -30.6); g.quadraticCurveTo(0, -33.4, 10, -30.6); g.lineTo(12.6, -22.8);
  for (let i = 0; i < 8; i++) { const x = 12.6 - (i + 1) * 3.15; g.quadraticCurveTo(x + 1.6, -19.8, x, -22.8); }
  g.closePath(); ofFillStroke(g, col, ink, 1.3);
  g.strokeStyle = 'rgba(28,26,54,0.35)'; g.lineWidth = 0.9; for (let i = 1; i < 8; i++) { const u = i / 8 * 2 - 1; g.beginPath(); g.moveTo(u * 10, -28.6); g.lineTo(u * 12.4, -23); g.stroke(); }
  g.fillStyle = 'rgba(255,255,255,0.5)'; g.beginPath(); g.ellipse(-4, -30.6, 4.4, 0.9, -0.12, 0, Math.PI * 2); g.fill(); g.fillStyle = k(o.star || '#fff', c); ofStar(g, 0, -26.8, 3.2); g.fill(); g.strokeStyle = ink; g.lineWidth = 0.6; g.stroke();
} });
defineOutfitPart('daisyhat', { layer: 'head', lift: 3, draw(c, o, k) {
  // a daisy worn upside down: white petals all round, the yellow middle as the crown
  const g = c.g, ink = o.ink || OF_INK, w = Math.sin(c.t * 5) * 0.5;
  for (let i = 0; i < 9; i++) { const u = i / 8 * 2 - 1, x = u * 11.4; g.save(); g.translate(x * 0.55, -26.6); g.rotate(-u * 1.25 + w * 0.05); g.beginPath(); g.ellipse(0, 4 + (1 - Math.abs(u)) * 0.2, 2.9, 6.2 - (1 - Math.abs(u)) * 2.6, 0, 0, Math.PI * 2); ofFillStroke(g, k(o.col || '#fff', c), ink, 0.9); g.restore(); }
  g.beginPath(); g.ellipse(0, -28, 8, 4.4, 0, 0, Math.PI * 2); ofFillStroke(g, k(o.mid || '#ffc53d', c), ink, 1.2); g.fillStyle = 'rgba(200,110,20,0.55)'; for (const [x, y] of [[-4, -28.4], [-1, -26.6], [2, -29], [4.6, -27.4], [-2, -30], [0.6, -28]]) { ofCircle(g, x, y, 0.6); g.fill(); }
} });
defineOutfitPart('bellflower', { layer: 'head', lift: 8, draw(c, o, k) {
  // a bluebell pulled down over the ears: a bell with curled tips and a little green cap on top
  const g = c.g, ink = o.ink || OF_INK, col = k(o.col || '#9a8af0', c), w = Math.sin(c.t * 4 + 1) * 0.8;
  g.strokeStyle = '#4a8a3a'; g.lineWidth = 2; g.beginPath(); g.moveTo(0, -36); g.quadraticCurveTo(1 + w, -40, 5 + w, -41); g.stroke();
  g.beginPath(); g.moveTo(-6, -35); g.bezierCurveTo(-11, -32, -9.4, -25, -15, -21.4); g.quadraticCurveTo(-11, -20, -8.6, -23); g.quadraticCurveTo(-5, -20, -2.6, -23.4); g.quadraticCurveTo(0, -20.6, 2.6, -23.4); g.quadraticCurveTo(5, -20, 8.6, -23); g.quadraticCurveTo(11, -20, 15, -21.4); g.bezierCurveTo(9.4, -25, 11, -32, 6, -35); g.closePath(); ofFillStroke(g, col, ink, 1.3);
  g.strokeStyle = 'rgba(255,255,255,0.5)'; g.lineWidth = 1.1; g.beginPath(); g.moveTo(-4.4, -33); g.quadraticCurveTo(-7, -29, -7, -25.4); g.moveTo(0, -33.6); g.lineTo(0, -25); g.stroke();
  g.beginPath(); g.moveTo(-7, -33.4); g.quadraticCurveTo(0, -39.4, 7, -33.4); g.quadraticCurveTo(3.4, -34.4, 0, -32.6); g.quadraticCurveTo(-3.4, -34.4, -7, -33.4); g.closePath(); ofFillStroke(g, '#6fbf4a', ink, 1.1);
} });

defineOutfitPart('dicehat', { layer: 'head', lift: 9, draw(c, o, k) {
  // a big die for a hat: the front shows a five, the top and the side catch the light
  const g = c.g, ink = o.ink || OF_INK, col = k(o.col || '#fff', c), pip = k(o.dots || '#2b2840', c), f = c.face >= 0 ? 1 : -1;
  g.save(); g.scale(f, 1); g.rotate(-0.06);
  ofPoly(g, [-9, -34.6, -5, -38, 11.6, -38, 8, -34.6]); ofFillStroke(g, '#fff', ink, 1.2); ofPoly(g, [8, -34.6, 11.6, -38, 11.6, -25.4, 8, -22.4]); ofFillStroke(g, '#c9cfe0', ink, 1.2);
  ofRR(g, -9.6, -35, 18, 12.8, 2.2); ofFillStroke(g, col, ink, 1.4); g.fillStyle = pip; for (const [x, y] of [[-5.8, -32], [4.6, -32], [-0.6, -28.6], [-5.8, -25.2], [4.6, -25.2]]) { ofCircle(g, x, y, 1.45); g.fill(); }
  g.beginPath(); g.ellipse(2.6, -36.4, 1.7, 0.8, 0, 0, Math.PI * 2); g.fill(); g.restore();
} });
defineOutfitPart('coinhat', { layer: 'head', lift: 11, draw(c, o, k) {
  // a leaning stack of gold coins that wobbles, a star on the top one
  const g = c.g, ink = o.ink || OF_INK, w = Math.sin(c.t * 5) * 0.7, n = o.n || 4;
  for (let i = 0; i < n; i++) { const y = -25 - i * 3.1, x = Math.sin(i * 1.9) * 1.3 + w * i * 0.3; g.beginPath(); g.ellipse(x, y + 1.4, 10 - i * 0.5, 2.9, 0, 0, Math.PI); g.lineTo(x - 10 + i * 0.5, y - 1); g.ellipse(x, y - 1, 10 - i * 0.5, 2.9, 0, Math.PI, 0); g.closePath(); ofFillStroke(g, i & 1 ? '#ffb42e' : '#ffc93f', ink, 1.1); g.strokeStyle = 'rgba(140,80,10,0.55)'; g.lineWidth = 0.7; for (let j = -3; j <= 3; j++) { g.beginPath(); g.moveTo(x + j * 2.7, y + 1.4 + (9 - j * j) * 0.12); g.lineTo(x + j * 2.7, y + 3.2 + (9 - j * j) * 0.1); g.stroke(); } if (i === n - 1) { g.beginPath(); g.ellipse(x, y - 1, 9 - i * 0.5, 2.6, 0, 0, Math.PI * 2); ofFillStroke(g, '#ffe07a', ink, 0.9); g.save(); g.translate(x, y - 1); g.scale(1, 0.4); g.fillStyle = '#d8902a'; ofStar(g, 0, 0, 4.6); g.fill(); g.restore(); } }
} });
defineOutfitPart('piggyhat', { layer: 'head', lift: 6, draw(c, o, k) {
  // half a piggy bank: pink with two ears, a slot on top and a coin that pops in and out
  const g = c.g, ink = o.ink || OF_INK, col = k(o.col || '#ff9fb8', c), f = c.face >= 0 ? 1 : -1, up = Math.max(0, Math.sin(c.t * 2.4 + c.id)) * 4.4;
  g.save(); g.scale(f, 1); g.beginPath(); g.ellipse(0, -34.6 - up, 3.6, 3.6, 0, 0, Math.PI * 2); ofFillStroke(g, '#ffd23f', ink, 1); g.fillStyle = '#d8902a'; g.fillRect(-0.6, -36.4 - up, 1.2, 3.6);
  g.beginPath(); g.moveTo(-12, -22.4); g.bezierCurveTo(-13, -36, 13, -36, 12, -22.4); g.quadraticCurveTo(0, -25.4, -12, -22.4); g.closePath(); ofFillStroke(g, col, ink, 1.3);
  for (const s of [-1, 1]) { ofPoly(g, [s * 5.4, -31, s * 11.6, -36.4, s * 11.8, -27]); ofFillStroke(g, col, ink, 1.2); ofPoly(g, [s * 7.6, -30.6, s * 10.8, -33.6, s * 10.9, -28.4]); g.fillStyle = '#e86a8e'; g.fill(); }
  g.fillStyle = ink; ofRR(g, -4, -32.6, 8, 1.6, 0.8); g.fill(); g.beginPath(); g.ellipse(1, -26.6, 4, 2.6, 0, 0, Math.PI * 2); ofFillStroke(g, '#ffc2d2', ink, 0.9); g.fillStyle = ink; for (const x of [-0.6, 2.6]) { ofCircle(g, x, -26.6, 0.6); g.fill(); }
  g.fillStyle = 'rgba(255,255,255,0.5)'; g.beginPath(); g.ellipse(-6.6, -29, 2, 1, -0.6, 0, Math.PI * 2); g.fill(); g.restore();
} });
defineOutfitPart('eggshell', { layer: 'head', lift: 5, draw(c, o, k) {
  // half an eggshell from a dinosaur's nest: a zigzag edge and coloured spots
  const g = c.g, ink = o.ink || OF_INK;
  const shell = () => { g.beginPath(); g.moveTo(-12, -25); g.bezierCurveTo(-11, -38, 11, -38, 12, -25); for (let i = 0; i < 6; i++) { const x = 12 - (i + 0.5) * 4; g.lineTo(x, i & 1 ? -24.6 : -20.8); } g.closePath(); };
  shell();
  g.save(); g.fillStyle = k(o.col || '#fff4dc', c); g.fill(); g.clip(); g.fillStyle = k(o.spots || '#4fc0b0', c); for (const [x, y, r] of [[-6.6, -29, 2.4], [1, -32.4, 2], [7.4, -28.4, 2.6], [-1.4, -26.4, 1.6], [-9.6, -24.4, 1.4], [4, -25, 1.1]]) { ofCircle(g, x, y, r); g.fill(); } g.fillStyle = 'rgba(255,255,255,0.6)'; g.beginPath(); g.ellipse(-5, -32, 3, 1.1, -0.5, 0, Math.PI * 2); g.fill(); g.restore();
  shell(); g.strokeStyle = ink; g.lineWidth = 1.3; g.stroke();
} });
defineOutfitPart('pterohood', { layer: 'head', lift: 5, earsOver: true, draw(c, o, k) {
  // a flying dinosaur's hood: a long crest behind, a beak for a peak and two painted eyes
  const g = c.g, ink = o.ink || OF_INK, col = k(o.col || '#5cc8c0', c), f = c.face >= 0 ? 1 : -1, w = Math.sin(c.t * 4) * 0.6;
  g.save(); g.scale(f, 1); g.beginPath(); g.moveTo(-3, -31); g.quadraticCurveTo(-13, -37, -21, -36 + w); g.quadraticCurveTo(-15, -30, -8, -25.4); g.closePath(); ofFillStroke(g, k(o.crest || '#ff9a4a', c), ink, 1.2);
  g.beginPath(); g.moveTo(-12, -15); g.lineTo(-12, -24); g.bezierCurveTo(-11.6, -33.4, 9, -34, 11, -26.6); g.quadraticCurveTo(17, -25.6, 21, -21.6); g.quadraticCurveTo(13, -21.2, 8.8, -22.4); g.quadraticCurveTo(0, -25, -8.8, -21.6); g.lineTo(-9, -15); g.closePath(); ofFillStroke(g, col, ink, 1.3);
  g.strokeStyle = 'rgba(28,26,54,0.5)'; g.lineWidth = 0.9; g.beginPath(); g.moveTo(10, -24.4); g.quadraticCurveTo(15, -24, 19, -22); g.stroke(); ofCircle(g, 4.6, -28, 1.9); ofFillStroke(g, '#fff', ink, 0.8); g.fillStyle = ink; ofCircle(g, 5.2, -28, 0.9); g.fill(); g.restore();
} });
defineOutfitPart('tricera', { layer: 'head', lift: 5, draw(c, o, k) {
  // a triceratops hat: a frill with knobs all round, two long horns and a short one
  const g = c.g, ink = o.ink || OF_INK, col = k(o.col || '#7cc46a', c), rim = k(o.rim || '#ffd23f', c);
  for (let i = 0; i < 7; i++) { const a = Math.PI * (1.08 + i * 0.14); ofPoly(g, [Math.cos(a - 0.12) * 13.4, -23 + Math.sin(a - 0.12) * 12, Math.cos(a) * 17.6, -23 + Math.sin(a) * 15.6, Math.cos(a + 0.12) * 13.4, -23 + Math.sin(a + 0.12) * 12]); ofFillStroke(g, rim, ink, 0.9); }
  g.beginPath(); g.moveTo(-14.4, -21.6); g.bezierCurveTo(-15, -39.4, 15, -39.4, 14.4, -21.6); g.quadraticCurveTo(0, -26, -14.4, -21.6); g.closePath(); ofFillStroke(g, col, ink, 1.3);
  g.fillStyle = 'rgba(28,26,54,0.16)'; for (const x of [-7.4, 7.4]) { g.beginPath(); g.ellipse(x, -29.4, 2.8, 3.6, x * 0.05, 0, Math.PI * 2); g.fill(); }
  for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * 3.6, -25); g.quadraticCurveTo(s * 7, -31, s * 11.6, -31.6); g.quadraticCurveTo(s * 9.6, -27.4, s * 7.6, -24.2); g.closePath(); ofFillStroke(g, '#fff4dc', ink, 1.1); }
  ofPoly(g, [-2, -24.4, 0, -29.6, 2, -24.4]); ofFillStroke(g, '#fff4dc', ink, 1);
} });

/* ---------- clothes ---------- */
defineOutfitPart('diamonds', { draw(c, o, k) {
  // a harlequin's suit: rows of diamonds in two colours
  const g = c.g, top = o.top != null ? o.top : -8.4; ofLower(c, top, k((o.cols || ['own', '#fff'])[0], c));
  g.save(); g.beginPath(); g.rect(-12, top, 24, 30); g.clip(); ofBodyClip(g); g.fillStyle = k((o.cols || ['own', '#fff'])[1], c);
  for (let r = 0; r < 3; r++) for (let x = -11.2; x < 14; x += 5.6) { const y = top - 1.6 + r * 5; ofPoly(g, [x, y, x + 2.8, y + 2.5, x, y + 5, x - 2.8, y + 2.5]); g.fill(); }
  g.restore(); ofHem(c, top);
} });
defineOutfitPart('collar', { draw(c, o, k) {
  // a broad Egyptian collar: rows of beads round the neck
  const g = c.g, cols = o.cols || ['#ffd23f', '#2fbf9f', '#ffd23f', '#e8483a'];
  g.save(); ofBodyClip(g); cols.forEach((q, i) => { g.strokeStyle = k(q, c); g.lineWidth = 1.7; g.beginPath(); g.moveTo(-13, -9.6 + i * 1.2); g.quadraticCurveTo(0, -3.8 + i * 1.75, 13, -9.6 + i * 1.2); g.stroke(); });
  g.strokeStyle = 'rgba(28,26,54,0.5)'; g.lineWidth = 0.7; for (const d of [-0.9, 4.6]) { g.beginPath(); g.moveTo(-13, -9.6 + d); g.quadraticCurveTo(0, -3.8 + d * 1.2, 13, -9.6 + d); g.stroke(); }
  g.fillStyle = 'rgba(255,255,255,0.75)'; for (let i = -4; i <= 4; i++) { ofCircle(g, i * 2.5, -5.2 - i * i * 0.2, 0.5); g.fill(); } g.restore();
} });
defineOutfitPart('happi', { draw(c, o, k) {
  // a festival coat: open in front, a pale collar band, a pattern along the hem and a cloth belt
  const g = c.g, col = k(o.col || '#c8202a', c), trim = k(o.trim || '#fff4e2', c);
  g.save(); ofBodyClip(g); g.fillStyle = col; ofPoly(g, [-12, -10.4, -7, -10.4, -2.4, 0, -12, 0]); g.fill(); ofPoly(g, [12, -10.4, 7, -10.4, 2.4, 0, 12, 0]); g.fill();
  g.fillStyle = trim; for (let x = -11; x < 12; x += 4) if (Math.abs(x + 1) > 3) { ofPoly(g, [x, 0, x + 1.7, -2.4, x + 3.4, 0]); g.fill(); }
  g.strokeStyle = trim; g.lineWidth = 2; g.beginPath(); g.moveTo(-7, -10.8); g.lineTo(-2.2, 0); g.moveTo(7, -10.8); g.lineTo(2.2, 0); g.stroke();
  g.strokeStyle = 'rgba(28,26,54,0.5)'; g.lineWidth = 0.7; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * 8.1, -10.8); g.lineTo(s * 3.3, 0); g.moveTo(s * 5.9, -10.8); g.lineTo(s * 1.1, 0); g.stroke(); }
  g.fillStyle = k(o.belt || '#2b2840', c); g.fillRect(-12, -5.2, 24, 1.9); ofRR(g, 1.4, -6.2, 3.6, 3.6, 1); g.fill(); g.restore();
} });
defineOutfitPart('lamellar', { draw(c, o, k) {
  // a samurai's laced chest plate: rows of small plates tied with bright cord, a shoulder strap on each side
  const g = c.g, col = k(o.col || '#2b2840', c), cord = k(o.cord || '#ffd23f', c);
  g.save(); ofBodyClip(g); g.fillStyle = col; g.fillRect(-9.6, -26, 2.8, 17); g.fillRect(6.8, -26, 2.8, 17); g.fillRect(-12, -9.6, 24, 10);
  g.fillStyle = 'rgba(255,255,255,0.16)'; for (const y of [-9.6, -6.4, -3.2]) g.fillRect(-12, y, 24, 1);
  g.strokeStyle = cord; g.lineWidth = 1; for (const y of [-7, -3.8]) for (let x = -9.6; x < 11; x += 3.2) { g.beginPath(); g.moveTo(x - 0.9, y - 0.9); g.lineTo(x + 0.9, y + 0.9); g.moveTo(x + 0.9, y - 0.9); g.lineTo(x - 0.9, y + 0.9); g.stroke(); }
  g.strokeStyle = 'rgba(28,26,54,0.7)'; g.lineWidth = 0.8; for (const y of [-9.6, -5.4, -2.2]) { g.beginPath(); g.moveTo(-12, y); g.lineTo(12, y); g.stroke(); }
  g.fillStyle = cord; ofCircle(g, 0, -9.4, 1.6); g.fill(); g.restore();
} });
defineOutfitPart('kimono', { draw(c, o, k) {
  // a fencer's jacket, one side folded over the other, and wide pleated trousers
  const g = c.g, col = k(o.col || '#fff6e8', c), leg = k(o.legs || '#5a3048', c);
  g.save(); ofBodyClip(g); g.fillStyle = col; ofPoly(g, [-12, -11, -6, -11, 1.4, -6, 6, -11, 12, -11, 12, -4, -12, -4]); g.fill();
  g.strokeStyle = k(o.trim || '#c8202a', c); g.lineWidth = 1.5; g.beginPath(); g.moveTo(6.4, -11.4); g.lineTo(-3.4, -4); g.moveTo(-6.4, -11.4); g.lineTo(0.6, -6.6); g.stroke();
  g.fillStyle = leg; g.fillRect(-12, -4.6, 24, 6); g.strokeStyle = 'rgba(28,26,54,0.45)'; g.lineWidth = 0.7; for (const x of [-7, -3.6, 0, 3.6, 7]) { g.beginPath(); g.moveTo(x * 0.8, -3.4); g.lineTo(x, 1); g.stroke(); }
  g.fillStyle = k(o.belt || o.trim || '#c8202a', c); g.fillRect(-12, -5.2, 24, 1.7); g.restore();
} });
defineOutfitPart('botpanel', { draw(c, o, k) {
  // the front of a home-made robot: a metal plate with three buttons, a slot and rivets
  const g = c.g, col = k(o.col || '#c9d0da', c), ink = 'rgba(28,26,54,0.6)';
  ofLower(c, -8, col); g.save(); ofBodyClip(g); g.fillStyle = 'rgba(255,255,255,0.35)'; g.fillRect(-12, -7.8, 24, 1); g.fillStyle = 'rgba(28,26,54,0.35)'; for (const x of [-9.4, 9.4]) for (const y of [-6.2, -1.6]) { ofCircle(g, x, y, 0.7); g.fill(); }
  [['#ff6b5a', 0], ['#ffd23f', 1.3], ['#7dffb0', 2.6]].forEach(([q, d], i) => { ofCircle(g, -4.6 + i * 3.4, -4.8, 1.2); g.globalAlpha = Math.sin(c.t * 4 + d) > -0.2 ? 1 : 0.45; g.fillStyle = q; g.fill(); g.globalAlpha = 1; g.strokeStyle = ink; g.lineWidth = 0.6; g.stroke(); });
  g.fillStyle = '#2b3040'; ofRR(g, -5.6, -2.6, 9, 1.5, 0.7); g.fill(); g.restore(); ofHem(c, -8);
} });

// a coil of rope over the shoulder, a hook ring at its end (`ring`)
defineOutfitPart('ropecoil', { layer: 'body', draw(c, o) {
  const g = c.g; g.lineCap = 'round'; for (const [w, q] of [[6, '#5a3230'], [4, '#dcb074']]) { g.lineWidth = w; g.strokeStyle = q; g.beginPath(); g.moveTo(-9.6, -8.8); g.quadraticCurveTo(-1, -7.4, 8.4, -1.6); g.stroke(); } g.lineWidth = 1; g.strokeStyle = '#8a5a35'; g.beginPath(); for (let i = 0; i < 7; i++) { const u = (i + 0.5) / 7, x = -9.4 + u * 17.8, y = -8.8 + u * u * 5 + u * 2.2; g.moveTo(x - 0.9, y + 1.9); g.lineTo(x + 0.9, y - 1.9); } g.stroke(); g.lineWidth = 2; g.strokeStyle = '#2b2840'; g.beginPath(); g.arc(7.4, -1.8, 2.1, 0, 6.3); g.stroke(); g.lineWidth = 1; g.strokeStyle = o.ring || '#c4cce0'; g.stroke();
} });
defineOutfitPart('lasso', { draw(c, o, k) {
  // a coiled rope hanging at the hip, its loop swinging a little
  const g = c.g, col = k(o.col || '#e8c078', c), f = c.face >= 0 ? 1 : -1, w = Math.sin(c.t * 5) * 0.06;
  g.save(); g.translate(-f * 7.4, -5.4); g.rotate(w); for (const [rx, ry, d] of [[4.2, 5.4, 0], [3.2, 4.6, 0.5], [4.6, 4.2, 1]]) { g.beginPath(); g.ellipse(d * 0.5, 1 + d, rx, ry, 0.3 * f, 0, Math.PI * 2); g.strokeStyle = OF_INK; g.lineWidth = 2.3; g.stroke(); g.strokeStyle = col; g.lineWidth = 1.3; g.stroke(); }
  g.fillStyle = '#8a5a32'; ofRR(g, -1.6, -5.6, 3.4, 2.6, 0.8); g.fill(); g.restore();
} });

/* ---------- on the back ---------- */
defineOutfitPart('kitetail', { layer: 'back', draw(c, o, k) {
  // the tail of a kite tied round the waist: a string with bows that ripples behind
  const g = c.g, ink = o.ink || OF_INK, b = c.face >= 0 ? -1 : 1, run = Math.min(1, Math.abs(c.vx) / 220), cols = o.cols || ['#ffd23f', '#e8483a', '#7dd89f'];
  const at = u => [b * (9 + u * (15 + run * 13)), -6 + u * (6 - run * 7) + Math.sin(c.t * 8 - u * 5) * (1 + u * 2.4)];
  g.strokeStyle = ink; g.lineWidth = 1.1; g.beginPath(); g.moveTo(b * 6, -6); for (let i = 1; i <= 10; i++) g.lineTo(...at(i / 10)); g.stroke();
  cols.forEach((q, i) => { const [x, y] = at((i + 1) / cols.length * 0.94); g.save(); g.translate(x, y); g.rotate(Math.sin(c.t * 8 - i * 1.6) * 0.5 + 1.2 * b); for (const s of [-1, 1]) { ofPoly(g, [0, 0, s * 4.4, -2.6, s * 4.4, 2.6]); ofFillStroke(g, k(q, c), ink, 0.8); } g.restore(); });
} });
defineOutfitPart('matchstick', { layer: 'back', draw(c, o, k) {
  // a match carried on the back like a spear
  const g = c.g, b = c.face >= 0 ? -1 : 1; g.save(); g.translate(b * 7, -10); g.rotate(b * 0.42); ofRR(g, -1.2, -22, 2.4, 30, 0.8); ofFillStroke(g, k(o.col || '#f0d8a0', c), OF_INK, 0.9); g.beginPath(); g.ellipse(0, -22.6, 2.3, 3.2, 0, 0, Math.PI * 2); ofFillStroke(g, k(o.tip || '#e8483a', c), OF_INK, 1); g.restore();
} });
