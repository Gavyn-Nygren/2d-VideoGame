/* Pip & Bo - World 16's clothes, drawn with the pen (Dec 2026): what the people of a confectionery works of about 1900 wear.
   Frame and layers as in js/outfits.js (the body: x -11 to 11, y -26 to 0, eyes at y -16). Each piece is one small kept picture
   in three takes that swap a few times a second, like the heroes themselves (js/quill-hero.js), so it costs a copy a frame.

   sw16.wear(c, key, paint, { lean })  puts a piece on: paint(c, seed, col) draws it for a hero that looks to the right.
   Pieces: swSidecap (folded paper cap), swNewsboy, swToque, swBoater, swSouwester, swGoggles, swApron, swVest, swCork, swBow. */
'use strict';

const sw16 = {
  INK: '#2b1b1a',
  wear(c, key, paint, o = {}) {
    const v = QHero.take(c.id), sp = QHero.pic('W16' + key + v, 52, 60, 26, 48, d => paint(d, v * 7 + 3)); if (sp === Quill.none) return;
    const g = Quill.raw(c.g), f = c.face < 0 ? -1 : 1, z = _spriteScale * sp.k; g.save(); g.scale(f, 1); if (o.lean) g.rotate(o.lean); g.drawImage(sp, -sp.px / z, -sp.py / z, sp.width / z, sp.height / z); g.restore();
  },
  // a piece of cloth: colour, folds in brush and pen, a dark side to the left, the line round it
  cloth(c, P, col, seed, { folds = [], w = 1.1, hatch = 0.55, ang = 1.2 } = {}) {
    Quill.fill(c, P, col); c.save(); P.on(c); c.clip(); Quill.dabs(c, [-15, -46, 30, 48], [hexOf(qMix(col, '#fff4dc', 0.35)), hexOf(qMix(col, '#3a2030', 0.24)), col], 60, { size: [3, 9], ang, turn: 0.4, a: 0.34, seed });
    c.fillStyle = 'rgba(50,24,44,0.2)'; c.fillRect(-16, -46, 9.5, 48); Quill.hatch(c, [-15, -46, 30, 48], { ang: -0.95, gap: 1.35, len: 4, w: 0.42, col: this.INK, a: hatch, dens: X => clamp((-X - 2) / 9, 0, 0.8), seed }); if (folds.length) { Quill.lines(c, folds.map(q => q.map((v, i) => (i & 1 ? v : v + 0.7))), 0.8, 'rgba(255,248,230,0.6)', { smooth: true, a: 0.1, b: 0.5, wob: 0 }); Quill.lines(c, folds, 0.6, rgbaOf(this.INK, 0.8), { smooth: true, a: 0, b: 0.6, wob: 0.1, seed }); } c.restore(); Quill.ink(c, P, w, this.INK, { seed, wob: 0.18 });
  },
  btn(c, x, y, r = 0.9) { c.fillStyle = this.INK; c.beginPath(); c.arc(x, y, r + 0.45, 0, 6.3); c.fill(); c.fillStyle = '#d8ac52'; c.beginPath(); c.arc(x, y, r, 0, 6.3); c.fill(); c.fillStyle = '#fff2cc'; c.beginPath(); c.arc(x + r * 0.3, y - r * 0.35, r * 0.35, 0, 6.3); c.fill(); },
};

defineOutfitPart('swSidecap', { layer: 'head', lift: 5, draw(c, o) { // a sweet maker's folded paper cap, worn a little to one side
  sw16.wear(c, 'side' + o.band, (d, s) => {
    const back = Quill.path(g => { g.moveTo(-8.6, -25); g.quadraticCurveTo(-7.4, -31, 1.4, -33.4); g.quadraticCurveTo(6.8, -30.4, 9.4, -25); g.closePath(); }), front = Quill.path(g => { g.moveTo(-10.6, -23.2); g.quadraticCurveTo(-9.6, -27.8, -7.2, -30.2); g.quadraticCurveTo(0.4, -27.4, 8.4, -30.6); g.quadraticCurveTo(10.6, -27.4, 10.8, -23.4); g.quadraticCurveTo(0, -21.2, -10.6, -23.2); g.closePath(); });
    sw16.cloth(d, back, '#cdbb9a', s, { folds: [[1.4, -33, 0.6, -27]] }); sw16.cloth(d, front, '#f1e6cd', s + 1, { folds: [[-6.8, -29.4, -5.4, -25.6], [7.6, -29.8, 6.6, -26]] });
    d.save(); front.on(d); d.clip(); d.fillStyle = o.band; d.beginPath(); d.moveTo(-12, -25.6); d.quadraticCurveTo(0, -23.4, 12, -25.8); d.lineTo(12, -24.2); d.quadraticCurveTo(0, -21.8, -12, -24); d.fill(); d.restore(); Quill.line(d, [-10.2, -25.5, 0, -24.3, 10.4, -25.7], 0.6, sw16.INK, { smooth: true, a: 0, b: 0, wob: 0.1 });
    d.fillStyle = sw16.INK; d.beginPath(); d.arc(3.4, -27, 1.95, 0, 6.3); d.fill(); d.fillStyle = '#f6ecd6'; d.beginPath(); d.arc(3.4, -27, 1.5, 0, 6.3); d.fill(); d.fillStyle = o.band; for (let i = 0; i < 3; i++) { d.beginPath(); d.moveTo(3.4, -27); d.arc(3.4, -27, 1.5, i * 2.09, i * 2.09 + 1); d.fill(); }
  }, { lean: -0.05 });
} });
defineOutfitPart('swNewsboy', { layer: 'head', lift: 6, draw(c, o) { // a soft cap in eight pieces with a button on top
  sw16.wear(c, 'news' + o.col, (d, s) => {
    const peak = Quill.path(g => { g.moveTo(1.6, -24.4); g.quadraticCurveTo(9, -26.6, 14.6, -22.6); g.quadraticCurveTo(12, -20.6, 7.6, -21.6); g.quadraticCurveTo(4, -22.4, 1.6, -22.2); g.closePath(); }), crown = Quill.path(g => { g.moveTo(-10.4, -23.4); g.bezierCurveTo(-15.2, -26.4, -11.6, -33.4, -3.4, -33.6); g.bezierCurveTo(4.4, -34, 12.8, -31, 10.8, -24.4); g.quadraticCurveTo(0, -21.6, -10.4, -23.4); g.closePath(); });
    sw16.cloth(d, peak, hexOf(qMix(o.col, '#2b1b1a', 0.35)), s); sw16.cloth(d, crown, o.col, s + 2, { folds: [[-1, -33.4, -5.6, -29.4, -7.6, -24], [-0.6, -33.4, 0.4, -28, 0, -23.2], [0, -33.4, 5.4, -30, 7.4, -24.2]] });
    d.save(); crown.on(d); d.clip(); const K = []; for (let i = -6; i < 7; i++) { K.push([i * 2.6 - 4, -35, i * 2.6 + 3, -21]); K.push([i * 2.6 + 4, -35, i * 2.6 - 3, -21]); } Quill.lines(d, K, 0.35, 'rgba(255,240,214,0.42)', { a: 0, b: 0, wob: 0.1, seed: s }); d.restore(); Quill.line(d, [-10.2, -24.8, 0, -23.2, 10.6, -25.6], 0.6, sw16.INK, { smooth: true, a: 0, b: 0 }); sw16.btn(d, -0.8, -33.6, 0.9);
  });
} });
defineOutfitPart('swToque', { layer: 'head', lift: 14, draw(c, o) { // the tall pleated hat of the head confectioner
  sw16.wear(c, 'toque' + o.band, (d, s) => {
    const top = Quill.path(g => { g.moveTo(-7.4, -30); g.bezierCurveTo(-13.6, -31, -13.4, -38.6, -7.6, -38.6); g.bezierCurveTo(-5.6, -43.4, 2.2, -43.6, 3.8, -40.4); g.bezierCurveTo(9.6, -42.2, 14, -35.6, 9.4, -32.6); g.quadraticCurveTo(8.6, -30.6, 7.4, -30); g.closePath(); }), band = Quill.path(g => { g.moveTo(-8.2, -23.6); g.lineTo(-7.6, -31.2); g.quadraticCurveTo(0, -29.4, 7.6, -31.2); g.lineTo(8.2, -23.6); g.quadraticCurveTo(0, -21.6, -8.2, -23.6); g.closePath(); });
    sw16.cloth(d, top, '#f3ead6', s, { folds: [[-6.4, -31, -8.6, -34.4, -8, -37], [-2.6, -30.6, -3.4, -35, -1.6, -39], [2, -30.6, 2.6, -34.6, 5, -38], [6, -31, 8, -33.6, 8.6, -36.6]] }); sw16.cloth(d, band, '#efe3ca', s + 1, { folds: [[-5, -30, -5.2, -25.6], [-1.6, -29.6, -1.6, -25.2], [1.8, -29.6, 1.8, -25.2], [5, -30, 5.2, -25.6]] });
    d.save(); band.on(d); d.clip(); d.fillStyle = o.band; d.beginPath(); d.moveTo(-10, -26.2); d.quadraticCurveTo(0, -24, 10, -26.2); d.lineTo(10, -22); d.lineTo(-10, -22); d.fill(); d.restore(); Quill.line(d, [-8, -26, 0, -24.4, 8, -26], 0.6, sw16.INK, { smooth: true, a: 0, b: 0 }); Quill.ink(d, band, 1.1, sw16.INK, { seed: s + 1, wob: 0.18 });
  });
} });
defineOutfitPart('swGoggles', { layer: 'head', lift: 4, draw(c, o) { // a leather cap with brass goggles pushed up on it
  sw16.wear(c, 'gogg' + o.col + o.glass, (d, s) => {
    const cap = Quill.path(g => { g.moveTo(-10.8, -22.6); g.bezierCurveTo(-11.6, -32.4, 11.6, -32.4, 10.8, -22.6); g.quadraticCurveTo(0, -25, -10.8, -22.6); g.closePath(); }); sw16.cloth(d, cap, o.col, s, { folds: [[0, -29.8, 0, -24.4], [-6, -28.6, -6.6, -24], [6, -28.6, 6.6, -24]] });
    Quill.line(d, [-10.8, -25.6, 0, -27.4, 10.8, -25.6], 2, '#4a3028', { smooth: true, a: 0, b: 0, wob: 0 }); for (const x of [-4.2, 4.6]) { d.fillStyle = sw16.INK; d.beginPath(); d.arc(x, -27, 4.1, 0, 6.3); d.fill(); d.fillStyle = '#c0913f'; d.beginPath(); d.arc(x, -27, 3.5, 0, 6.3); d.fill(); d.fillStyle = sw16.INK; d.beginPath(); d.arc(x, -27, 2.7, 0, 6.3); d.fill(); d.fillStyle = o.glass; d.beginPath(); d.arc(x, -27, 2.3, 0, 6.3); d.fill(); d.fillStyle = 'rgba(255,255,246,0.8)'; d.beginPath(); d.ellipse(x + 0.8, -28, 0.9, 0.5, -0.6, 0, 6.3); d.fill(); }
  });
} });
defineOutfitPart('swBoater', { layer: 'head', lift: 6, draw(c, o) { // a hard straw hat with a ribbon
  sw16.wear(c, 'boat' + o.band, (d, s) => {
    const brim = Quill.path(g => { g.ellipse(0, -24.6, 14, 3, 0, 0, 6.2832); }), top = Quill.path(g => { g.moveTo(-8.2, -25.4); g.lineTo(-7.8, -31.6); g.quadraticCurveTo(0, -33.4, 7.8, -31.6); g.lineTo(8.2, -25.4); g.quadraticCurveTo(0, -23.4, -8.2, -25.4); g.closePath(); });
    sw16.cloth(d, brim, '#dcb968', s, { folds: [[-12, -24.6, 0, -22.8, 12, -24.6]] }); sw16.cloth(d, top, '#e3c274', s + 1, { folds: [[-7.4, -30, 0, -28.6, 7.4, -30]] }); d.save(); top.on(d); d.clip(); d.fillStyle = o.band; d.beginPath(); d.moveTo(-9, -28.6); d.quadraticCurveTo(0, -26.6, 9, -28.6); d.lineTo(9, -24.6); d.quadraticCurveTo(0, -22.6, -9, -24.6); d.fill(); d.fillStyle = '#f1e6cd'; d.beginPath(); d.moveTo(-9, -27); d.quadraticCurveTo(0, -25, 9, -27); d.lineTo(9, -26.2); d.quadraticCurveTo(0, -24.2, -9, -26.2); d.fill(); d.restore(); Quill.ink(d, top, 1.1, sw16.INK, { seed: s + 1, wob: 0.18 });
  });
} });
defineOutfitPart('swSouwester', { layer: 'head', lift: 6, draw(c, o) { // an oilskin hat, long at the back
  sw16.wear(c, 'souw' + o.col, (d, s) => {
    const brim = Quill.path(g => { g.moveTo(-15.4, -19.6); g.quadraticCurveTo(-12.6, -25.6, -8, -26.4); g.lineTo(8.6, -26.4); g.quadraticCurveTo(12, -25.4, 13.6, -22.6); g.quadraticCurveTo(3, -21.4, -4, -22.4); g.quadraticCurveTo(-10.6, -21.8, -15.4, -19.6); g.closePath(); }), crown = Quill.path(g => { g.moveTo(-9, -24.6); g.bezierCurveTo(-9.6, -34.8, 9.8, -34.8, 9.4, -24.8); g.quadraticCurveTo(0, -23, -9, -24.6); g.closePath(); });
    sw16.cloth(d, brim, hexOf(qMix(o.col, '#4a2a20', 0.14)), s, { folds: [[-13, -20.8, -8, -23.6, 0, -23.2, 9, -23.4]] }); sw16.cloth(d, crown, o.col, s + 1, { folds: [[0, -32, -0.4, -24.4], [-4.8, -31, -6, -25], [4.8, -31, 6.2, -25]] }); Quill.line(d, [5, -31, 7, -28.4], 1.2, 'rgba(255,252,236,0.8)', { smooth: true, a: 0.3, b: 0.3 }); sw16.btn(d, 0, -32.2, 0.8);
  });
} });
defineOutfitPart('swApron', { draw(c, o) { // a long apron tied round the middle; pocket: what looks out of it
  sw16.wear(c, 'apron' + o.col + o.trim + (o.pocket || ''), (d, s) => {
    const tie = Quill.path(g => { g.moveTo(-11.2, -7.4); g.quadraticCurveTo(0, -4.6, 11.2, -7.4); g.lineTo(11.4, -5.8); g.quadraticCurveTo(0, -3, -11.4, -5.8); g.closePath(); }), P = Quill.path(g => { g.moveTo(-5.6, -9.4); g.quadraticCurveTo(0, -8.2, 5.6, -9.4); g.lineTo(7, -5.4); g.quadraticCurveTo(9.4, -3.6, 8.8, 0.6); g.quadraticCurveTo(0, 2.4, -8.8, 0.6); g.quadraticCurveTo(-9.4, -3.6, -7, -5.4); g.closePath(); });
    sw16.cloth(d, tie, o.trim, s, { w: 0.8 }); sw16.cloth(d, P, o.col, s + 1, { folds: [[-6, -4.4, -7.2, 0], [-3.4, -4, -3.8, 0.6], [6, -4.4, 7, 0], [4, -4, 4.8, 0.8]] }); Quill.line(d, [-8.6, -0.4, 0, 1.2, 8.6, -0.4], 0.9, o.trim, { smooth: true, a: 0, b: 0 });
    if (o.pocket === 'cane') { d.lineCap = 'round'; for (const [w, q] of [[2.4, sw16.INK], [1.5, '#f3e8d2']]) { d.strokeStyle = q; d.lineWidth = w; d.beginPath(); d.moveTo(1.6, -3.6); d.lineTo(1.6, -7.4); d.arc(3, -7.4, 1.4, 3.14, 6.2); d.stroke(); } d.strokeStyle = '#b5434f'; d.lineWidth = 0.7; d.beginPath(); for (const y of [-4.6, -6.2]) { d.moveTo(0.9, y); d.lineTo(2.3, y - 0.8); } d.stroke(); }
    if (o.pocket) { const K = Quill.path(g => { g.moveTo(-3.2, -4.2); g.lineTo(3.4, -4.2); g.lineTo(3, -0.8); g.quadraticCurveTo(0, 0, -2.8, -0.8); g.closePath(); }); Quill.fill(d, K, o.col); Quill.ink(d, K, 0.7, sw16.INK, { seed: s, wob: 0.1 }); }
  });
} });
defineOutfitPart('swVest', { draw(c, o) { // a striped waistcoat with brass buttons and a watch chain
  sw16.wear(c, 'vest' + o.col, (d, s) => {
    d.save(); const B = Quill.path(g => QHero.outline(g, 22.4, 26)); B.on(d); d.clip(); for (const k of [-1, 1]) { const P = Quill.path(g => { g.moveTo(k * 12, -9.6); g.lineTo(k * 6.8, -9.4); g.quadraticCurveTo(k * 3.8, -7.4, k * 0.3, -3.8); g.lineTo(k * 0.3, -0.8); g.lineTo(k * 3.4, 1.4); g.lineTo(k * 12, 0.6); g.closePath(); }); sw16.cloth(d, P, o.col, s + k, {}); d.save(); P.on(d); d.clip(); const L = []; for (let x = 1.6; x < 12; x += 1.9) L.push([k * x, -12, k * x, 1.6]); Quill.lines(d, L, 0.45, 'rgba(255,238,206,0.55)', { a: 0, b: 0, wob: 0.06 }); d.restore(); Quill.line(d, [k * 6.6, -9, k * 3.8, -7, k * 0.8, -3.8], 0.8, rgbaOf('#fff0d6', 0.5), { smooth: true }); Quill.ink(d, P, 1, sw16.INK, { seed: s + k, wob: 0.14 }); }
    d.restore(); sw16.btn(d, 0.4, -2.8, 0.6); sw16.btn(d, 0.4, -0.8, 0.6); Quill.line(d, [0.6, -2.4, 3.4, -0.9, 6.4, -3.2], 0.7, '#e0b458', { smooth: true, a: 0, b: 0 });
  });
} });
defineOutfitPart('swCork', { draw(c, o) { // a cork life jacket: blocks of cork sewn on canvas
  sw16.wear(c, 'cork' + o.col, (d, s) => {
    d.save(); const B = Quill.path(g => QHero.outline(g, 23, 26)); B.on(d); d.clip(); d.fillStyle = o.col; d.fillRect(-13, -8.8, 26, 10.4); for (const x of [-10.8, -6.2, 1.8, 6.4]) { const P = Quill.path(g => { g.moveTo(x, -8.2); g.lineTo(x + 4.2, -8.2); g.lineTo(x + 4.2, -0.6); g.lineTo(x, -0.6); g.closePath(); }); sw16.cloth(d, P, '#c69660', s + x, { w: 0.9 }); d.fillStyle = 'rgba(80,44,24,0.55)'; const R = Brush.rng(x * 7 + 90); for (let i = 0; i < 9; i++) { d.beginPath(); d.ellipse(x + R(0.7, 3.5), R(-7.8, -1.2), 0.38, 0.24, R(0, 3), 0, 6.3); d.fill(); } }
    for (const y of [-6.4, -2.6]) { d.fillStyle = sw16.INK; d.fillRect(-13, y - 1, 26, 2); d.fillStyle = o.col; d.fillRect(-13, y - 0.6, 26, 1.2); } d.restore(); for (const y of [-6.4, -2.6]) sw16.btn(d, 0, y, 0.9);
  });
} });
defineOutfitPart('swBow', { draw(c, o) { // a tied bow
  sw16.wear(c, 'bow' + o.col, (d, s) => { d.translate(0, 2.5); for (const k of [-1, 1]) sw16.cloth(d, Quill.path(g => { g.moveTo(0, -9); g.quadraticCurveTo(k * 2.6, -11.4, k * 5, -10.9); g.quadraticCurveTo(k * 5.7, -8.8, k * 4.8, -6.6); g.quadraticCurveTo(k * 2.4, -6.6, 0, -8.4); g.closePath(); }), o.col, s + k, { w: 0.8, folds: [[k * 0.8, -8.8, k * 3, -8.9]] }); sw16.cloth(d, Quill.path(g => g.ellipse(0, -8.7, 1.3, 1.5, 0, 0, 6.2832)), o.col, s, { w: 0.8 }); });
} });

defineOutfit('sweetworks', { // Conveyor Belt Chaos: flat hats, because sweets ride on them
  pip: [['swApron', { col: '#efe3ca', trim: '#a83c48', pocket: 'cane' }], ['swBow', { col: '#a83c48' }], ['swSidecap', { band: '#a83c48' }]],
  bo: [['swVest', { col: '#6a4a72' }], ['swBow', { col: '#d0a24a' }], ['swNewsboy', { col: '#7d5f86' }]],
});
defineOutfit('candy', { // Gumball Machine Puzzle: the head confectioner, and the one who mends the machine
  pip: [['swApron', { col: '#efe3ca', trim: '#4f8a72', pocket: 'plain' }], ['swBow', { col: '#4f8a72' }], ['swToque', { band: '#4f8a72' }]],
  bo: [['swApron', { col: '#a87a4e', trim: '#5a3a28', pocket: 'plain' }], ['swGoggles', { col: '#7a5238', glass: '#d8c070' }]],
});
defineOutfit('candyraft', { // Chocolate River Raft: a Sunday boater, an oilskin, and cork life jackets
  pip: [['swCork', { col: '#efe3ca' }], ['swBoater', { band: '#a83c48' }]],
  bo: [['swCork', { col: '#efe3ca' }], ['swSouwester', { col: '#d8b04a' }]],
});
defineOutfit('sprinkles', { // Sprinkle Catch (versus): the level puts a catching basket on each head, so aprons and bows only
  pip: [['swApron', { col: '#efe3ca', trim: '#5f8a4e', pocket: 'cane' }], ['swBow', { col: '#5f8a4e' }]],
  bo: [['swApron', { col: '#efe3ca', trim: '#7d4a78', pocket: 'plain' }], ['swBow', { col: '#7d4a78' }]],
});
