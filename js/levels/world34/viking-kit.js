/* Pip & Bo - World 34 Viking Voyage: what the four levels share.
   VIKING.defs.<mode>   the level definitions (each at the bottom of its own level file; world.js puts them in order)
   VIKING.quiet(id)     true for the computer's half of a one-player game (no prompts over that hero)
   and the viking* sounds: Sfx.play('vikingCheer') ... Levels add their own as Sfx.extra.<name>.
   Pip and Bo are Vikings on a voyage north. Not a toddler world (Gavyn): the serpent is huge and has teeth, the fortress rains
   arrows, the hall is a riot. Nobody gets hurt on screen: a failure is a dunking, a knock-back, a mess or a restart of the
   stretch. The pictures: sea-art.js, sea-places.js, race-art.js (NORSE), fortress-art.js (FORT), hall-art.js (HALL). */
'use strict';

const VIKING = { defs: {}, quiet: id => SHRUNK.quiet(id) };

// Three hats of the north (js/outfits.js knows a horned helmet only, and nobody wears the same hat twice in a world).
// The hood of a wolf's pelt: the wolf's head with its ears, a row of teeth along the brow, the pelt down both sides of the face
defineOutfitPart('wolfhood', { layer: 'head', lift: 6, draw(c, o, k) {
  const g = c.g, col = k(o.col || '#8d857c', c), dark = k(o.dark || '#5f5750', c), pale = k(o.pale || '#d8cdb8', c), ink = o.ink || OF_INK, f = c.face >= 0 ? 1 : -1;
  for (const s of [-1, 1]) { // the ears, pale inside
    g.beginPath(); g.moveTo(s * 9.6, -28); g.quadraticCurveTo(s * 11.6, -33, s * 11, -38.4); g.quadraticCurveTo(s * 6.4, -36, s * 3.8, -31.6); g.closePath(); ofFillStroke(g, col, ink, 1.3); g.beginPath(); g.moveTo(s * 8.8, -30.4); g.quadraticCurveTo(s * 10, -33, s * 9.8, -35.8); g.quadraticCurveTo(s * 7, -34, s * 5.8, -31.8); g.closePath(); g.fillStyle = pale; g.fill();
  }
  for (const s of [-1, 1]) { // the pelt that hangs down beside the face, with a ragged edge
    g.beginPath(); g.moveTo(s * 9.4, -27); g.lineTo(s * 12.6, -24.4); g.lineTo(s * 12.2, -20.4); g.lineTo(s * 13.6, -18.6); g.lineTo(s * 12.2, -15.6); g.lineTo(s * 12.8, -12.8); g.lineTo(s * 10.6, -11.4); g.lineTo(s * 10.2, -15); g.lineTo(s * 9, -22); g.closePath(); ofFillStroke(g, col, ink, 1.2);
  }
  g.beginPath(); g.moveTo(-11.4, -22.8); g.lineTo(-12.2, -25.4); g.bezierCurveTo(-11, -34.4, 11, -34.4, 12.2, -25.4); g.lineTo(11.4, -22.8); g.quadraticCurveTo(0, -25.6, -11.4, -22.8); g.closePath(); ofFillStroke(g, col, ink, 1.4);
  g.fillStyle = pale; for (let i = -4; i <= 4; i++) { const x = i * 2.3, y = -24.3 + Math.abs(i) * 0.24; g.beginPath(); g.moveTo(x - 0.9, y); g.lineTo(x + 0.9, y); g.lineTo(x, y + 2.3); g.closePath(); g.fill(); g.strokeStyle = ink; g.lineWidth = 0.5; g.stroke(); }
  // the muzzle on the brow, its nose, the shut eyes, strokes of fur
  g.beginPath(); g.moveTo(f - 4.6, -28.8); g.quadraticCurveTo(f, -31, f + 4.6, -28.8); g.quadraticCurveTo(f + 4, -25, f, -24.4); g.quadraticCurveTo(f - 4, -25, f - 4.6, -28.8); g.closePath(); g.fillStyle = pale; g.fill(); g.fillStyle = ink; g.beginPath(); g.ellipse(f, -25.6, 1.9, 1.2, 0, 0, 6.3); g.fill();
  g.strokeStyle = ink; g.lineWidth = 1; g.lineCap = 'round'; g.beginPath(); for (const s of [-1, 1]) { g.moveTo(f + s * 4.4, -29.4); g.quadraticCurveTo(f + s * 6, -28.6, f + s * 7.4, -29.6); } g.stroke();
  g.strokeStyle = dark; g.lineWidth = 0.7; g.beginPath(); for (const [x, y] of [[-9.6, -26.6], [-7.4, -31], [7.4, -31], [9.6, -26.6], [-2.6, -32.4], [2.8, -32.4], [-11.8, -19], [11.8, -19], [-11.6, -14.6], [11.6, -14.6]]) { g.moveTo(x, y); g.lineTo(x + Math.sign(x) * 0.8, y + 2.1); } g.stroke();
} });
// A pointed helmet: four plates of iron riveted into a cross of bronze, a guard over the nose, mail at the sides
defineOutfitPart('spangen', { layer: 'head', lift: 9, draw(c, o, k) {
  const g = c.g, col = k(o.col || '#8f9aa4', c), dark = k(o.dark || '#66717c', c), band = k(o.band || '#c9973e', c), mail = k(o.mail || '#7c868f', c), ink = o.ink || OF_INK, f = c.face >= 0 ? 1 : -1;
  for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * 8.6, -23.4); g.lineTo(s * 12, -23); g.lineTo(s * 12.4, -13.6); g.lineTo(s * 9.4, -12); g.closePath(); ofFillStroke(g, mail, ink, 1.1); g.strokeStyle = 'rgba(20,26,34,0.55)'; g.lineWidth = 0.6; for (let y = -21.4; y < -13; y += 1.9) { g.beginPath(); for (let x = 9.2; x < 12; x += 1.5) { g.moveTo(s * x, y); g.arc(s * x, y, 0.7, 0, 3.2); } g.stroke(); } }
  const dome = () => { g.beginPath(); g.moveTo(-11, -23.2); g.bezierCurveTo(-10.6, -31, -4.4, -35.4, 0, -39); g.bezierCurveTo(4.4, -35.4, 10.6, -31, 11, -23.2); g.closePath(); };
  dome(); ofFillStroke(g, col, ink, 1.4); g.save(); dome(); g.clip(); g.fillStyle = dark; g.beginPath(); g.moveTo(-f * 12, -40); g.lineTo(-f * 5.4, -40); g.quadraticCurveTo(-f * 7.6, -31, -f * 5.6, -22); g.lineTo(-f * 12, -22); g.closePath(); g.fill(); g.fillStyle = 'rgba(255,255,255,0.34)'; g.beginPath(); g.ellipse(f * 5.8, -29.6, 1.4, 3.2, -f * 0.5, 0, 6.3); g.fill(); g.restore();
  g.beginPath(); g.moveTo(f * 1.4 - 1.9, -24); g.quadraticCurveTo(f * 1.4 - 1.5, -33, -0.5, -38.4); g.lineTo(0.5, -38.4); g.quadraticCurveTo(f * 1.4 + 1.5, -33, f * 1.4 + 1.9, -24); g.closePath(); ofFillStroke(g, band, ink, 0.9);
  ofRR(g, -11.6, -25.2, 23.2, 3.2, 1.1); ofFillStroke(g, band, ink, 1.1); g.beginPath(); g.moveTo(f * 2.4 - 1.5, -22.4); g.lineTo(f * 2.4 + 1.5, -22.4); g.lineTo(f * 2.4 + 1.1, -18.2); g.lineTo(f * 2.4 - 1.1, -18.2); g.closePath(); ofFillStroke(g, band, ink, 0.9);
  g.fillStyle = ink; for (const x of [-9.2, -6, -2.8, 6, 9.2]) { g.beginPath(); g.arc(x, -23.6, 0.6, 0, 6.3); g.fill(); } g.fillStyle = band; g.strokeStyle = ink; g.lineWidth = 0.9; g.beginPath(); g.arc(0, -39.2, 1.5, 0, 6.3); g.fill(); g.stroke();
} });
// A helmet with a raven's (or a swan's) wing on each side
defineOutfitPart('winghelm', { layer: 'head', lift: 6, draw(c, o, k) {
  const g = c.g, col = k(o.col || '#c8372c', c), wing = k(o.wing || '#f8f3e6', c), tip = k(o.tip || '#b9ae96', c), trim = k(o.trim || '#ffd24a', c), ink = o.ink || OF_INK, w = Math.sin(c.t * 3) * 0.05 - Math.min(0.3, Math.abs(c.vx || 0) * 0.0008);
  for (const s of [-1, 1]) { // a spread wing: a strong front edge, three rows of feathers behind it, each a little shorter
    g.save(); g.translate(s * 8.6, -25.6); g.scale(s, 1); g.rotate(w); g.beginPath(); g.moveTo(-1, -2.4); g.bezierCurveTo(2.6, -3.4, 5.6, -7.4, 12.4, -12.4); g.quadraticCurveTo(12.6, -9.6, 10.4, -7.6); g.quadraticCurveTo(13.4, -8, 14.4, -7.4); g.quadraticCurveTo(13.2, -4.6, 10, -3.8); g.quadraticCurveTo(12, -3.4, 12.8, -2.6); g.quadraticCurveTo(10.6, -0.4, 7.4, -0.8); g.quadraticCurveTo(8.6, 0.2, 8.6, 1); g.quadraticCurveTo(4, 2.8, -1, 1.6); g.closePath(); ofFillStroke(g, wing, ink, 1.2);
    g.strokeStyle = tip; g.lineWidth = 0.9; g.lineCap = 'round'; g.beginPath(); for (const [x0, y0, x1, y1, x2, y2] of [[2.6, -2.2, 6, -5.4, 10.2, -9.2], [2.8, -1.2, 7, -3.8, 12, -6.6], [2.8, -0.2, 6, -1.8, 10.6, -2.6]]) { g.moveTo(x0, y0); g.quadraticCurveTo(x1, y1, x2, y2); } g.stroke(); g.restore();
  }
  g.beginPath(); g.moveTo(-10.5, -22.5); g.bezierCurveTo(-10.5, -34, 10.5, -34, 10.5, -22.5); g.closePath(); ofFillStroke(g, col, ink, 1.4); g.fillStyle = 'rgba(255,255,255,0.3)'; g.beginPath(); g.ellipse(-4, -29.5, 2.4, 1.4, -0.4, 0, 6.3); g.fill();
  g.strokeStyle = ink; g.lineWidth = 3; g.beginPath(); g.moveTo(0, -31); g.lineTo(0, -24); g.stroke(); g.strokeStyle = trim; g.lineWidth = 1.6; g.stroke(); g.fillStyle = trim; ofRR(g, -11, -24.4, 22, 2.8, 1.2); g.fill(); g.strokeStyle = ink; g.lineWidth = 1; g.stroke(); for (const s of [-1, 1]) { g.beginPath(); g.arc(s * 9.2, -26.6, 1.9, 0, 6.3); g.fillStyle = trim; g.fill(); g.stroke(); }
} });

Sfx.extra.vikingHorn = function () { this.tone(147, 0.7, 'sawtooth', 0.03, 165); this.tone(220, 0.6, 'triangle', 0.03, 247, 0.05); };
Sfx.extra.vikingDrum = function (p) { p = p || 1; this.tone(90 * p, 0.12, 'sine', 0.09, 50); this.tone(180 * p, 0.03, 'square', 0.015, 120); };
Sfx.extra.vikingOar = function (p) { p = p || 1; this.tone(160 * p, 0.12, 'triangle', 0.03, 110 * p); this.tone(600 * p, 0.06, 'sawtooth', 0.006, 300 * p, 0.03); };
Sfx.extra.vikingWave = function () { this.tone(300, 0.5, 'sawtooth', 0.01, 80); this.tone(1400, 0.4, 'square', 0.004, 600, 0.05); };
Sfx.extra.vikingHiss = function () { this.tone(2200, 0.6, 'sawtooth', 0.008, 3000); this.tone(1800, 0.5, 'square', 0.005, 2600, 0.1); };
Sfx.extra.vikingRoar = function () { this.tone(110, 0.8, 'sawtooth', 0.05, 60); this.tone(160, 0.6, 'square', 0.025, 80, 0.05); };
Sfx.extra.vikingChop = function (p) { p = p || 1; this.tone(900 * p, 0.04, 'square', 0.03, 400 * p); this.tone(220 * p, 0.06, 'triangle', 0.04, 140); };
Sfx.extra.vikingThunk = function () { this.tone(420, 0.05, 'square', 0.03, 200); this.tone(130, 0.08, 'triangle', 0.04, 90, 0.01); };
Sfx.extra.vikingCheer = function () { [392, 494, 587, 784, 587, 784, 988].forEach((f, i) => this.tone(f, 0.13, 'square', 0.03, null, i * 0.08)); };
Sfx.extra.vikingHelp = function () { [523, 659, 784, 1047, 1319].forEach((f, i) => this.tone(f, 0.12, 'triangle', 0.05, null, i * 0.07)); };
Sfx.extra.vikingPop = function (p) { p = p || 1; this.tone(880 * p, 0.05, 'triangle', 0.035, 1320 * p); this.tone(1320 * p, 0.08, 'sine', 0.025, null, 0.04); };
Sfx.extra.vikingSplash = function () { this.tone(500, 0.25, 'sawtooth', 0.012, 120); this.tone(1600, 0.2, 'square', 0.004, 500, 0.02); };
Sfx.extra.vikingClang = function () { this.tone(1200, 0.08, 'square', 0.025, 900); this.tone(600, 0.2, 'triangle', 0.03, 560, 0.02); };
