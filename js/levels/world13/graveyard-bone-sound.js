/* Pip & Bo - 13-2 Graveyard Bone Hunt: the band's clothes, the sounds, and the music.
   'gbband' grows as you dig: a double bass and a few plucked notes at first; Mr. Bones brings the whistle, Rattles the drums,
   Ribsy her ribs, Slide the trombone. (The rows are getters: the music reads them bar by bar.) 'gbbert' is the giant's
   walk with him on the tuba, 'gbtrain' the chase over the roofs, 'gbshow' the concert with everybody. */
'use strict';

/* ---------- bandsmen: a shako with a plume, a bearskin with a gold chain; coats with gold cords ---------- */
defineOutfitPart('gbShako', { layer: 'head', lift: 13, draw(c, o, k) {
  const g = c.g, f = c.face >= 0 ? 1 : -1, ink = OF_INK, col = k(o.col, c); g.save(); g.translate(0, -24.4); g.rotate(f * 0.05);
  g.beginPath(); g.moveTo(f * 1, -13); g.bezierCurveTo(-f * 2, -19, f * 1, -25, f * 5, -24); g.bezierCurveTo(f * 8, -20, f * 5, -16, f * 3, -12); g.closePath(); ofFillStroke(g, k(o.plume, c), ink, 1.2);
  g.beginPath(); g.moveTo(-9.6, 0); g.lineTo(-10.4, -13.4); g.lineTo(10.4, -13.4); g.lineTo(9.6, 0); g.closePath(); ofFillStroke(g, col, ink, 1.4); g.fillStyle = 'rgba(255,255,255,0.22)'; g.fillRect(f > 0 ? 4 : -7.6, -12, 3.6, 11); g.fillStyle = '#ffd45e'; g.fillRect(-10, -13.4, 20, 2.4); g.fillRect(-9.4, -2.6, 18.8, 2);
  g.strokeStyle = '#ffd45e'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(-9.4, -10.4); g.quadraticCurveTo(0, -4, 9.4, -10.4); g.stroke(); ofStar(g, f * 1.4, -7.4, 3.4); g.fillStyle = '#fff2b8'; g.fill(); g.beginPath(); g.ellipse(f * 4, 0.4, 9.4, 2.2, 0, 0, Math.PI * 2); ofFillStroke(g, '#2b2030', ink, 1.1); g.restore();
} });
defineOutfitPart('gbBusby', { layer: 'head', lift: 12, draw(c, o, k) {
  const g = c.g, f = c.face >= 0 ? 1 : -1, ink = OF_INK; g.save(); g.translate(0, -24);
  g.beginPath(); g.moveTo(-10.6, 1); g.bezierCurveTo(-13.6, -10, -9, -17.4, 0, -17.4); g.bezierCurveTo(9, -17.4, 13.6, -10, 10.6, 1); g.quadraticCurveTo(0, -2.4, -10.6, 1); g.closePath(); ofFillStroke(g, k(o.col, c), ink, 1.4);
  g.save(); g.clip(); g.strokeStyle = 'rgba(190,216,255,0.5)'; g.lineWidth = 0.9; for (let i = 0; i < 16; i++) { const x = -11 + (i * 7) % 23, y = -15 + (i * 5) % 14; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 1.4, y + 3.4); g.stroke(); } g.restore();
  g.beginPath(); g.moveTo(-f * 8, -4); g.bezierCurveTo(-f * 16, -8, -f * 15, -17, -f * 10, -20); g.bezierCurveTo(-f * 6, -16, -f * 7, -10, -f * 8, -4); g.closePath(); ofFillStroke(g, k(o.plume, c), ink, 1.1); g.strokeStyle = '#ffd45e'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(-10.8, -3); g.quadraticCurveTo(0, 2, 10.8, -3); g.stroke(); ofCircle(g, f * 3, -9, 2.7); ofFillStroke(g, '#ffd45e', ink, 0.9); g.restore();
} });
defineOutfitPart('gbCoat', { draw(c, o, k) {
  const g = c.g, col = k(o.col, c), dk = k(o.dark, c), au = o.cord || '#ffd45e'; g.save(); ofBodyClip(g); g.fillStyle = col; g.fillRect(-12, -9.4, 24, 12); g.fillStyle = dk; g.fillRect(-12, -1.6, 24, 3); g.fillRect(-1, -9.4, 2, 9); g.strokeStyle = au; g.lineWidth = 1.3; for (const y of [-7.4, -5, -2.7]) { g.beginPath(); g.moveTo(-6.4, y); g.lineTo(6.4, y); g.stroke(); } g.fillStyle = au; for (const y of [-7.4, -5, -2.7]) for (const x of [-6.4, 0, 6.4]) { ofCircle(g, x, y, 1); g.fill(); } g.fillStyle = 'rgba(255,255,255,0.18)'; g.fillRect(4, -9.4, 5, 8); g.strokeStyle = 'rgba(28,26,54,0.5)'; g.lineWidth = 1; g.beginPath(); g.moveTo(-12, -9.6); g.lineTo(12, -9.6); g.stroke(); g.restore();
  for (const e of [-1, 1]) { g.beginPath(); g.ellipse(e * 10.4, -9.6, 3.6, 1.9, 0, 0, Math.PI * 2); ofFillStroke(g, au, OF_INK, 0.9); g.strokeStyle = au; g.lineWidth = 1; for (const q of [-2, 0, 2]) { g.beginPath(); g.moveTo(e * 10.4 + q, -8.4); g.lineTo(e * 10.4 + q + e * 0.4, -5.8); g.stroke(); } }
} });
defineOutfit('gbband', {
  pip: [['gbCoat', { col: '#c22f36', dark: '#7a1a28' }], ['gbShako', { col: '#c22f36', plume: '#fff6e4' }]],
  bo: [['gbCoat', { col: '#f0f5ff', dark: '#2f5fc4' }], ['gbBusby', { col: '#22305e', plume: '#8fd0ff' }]],
});

/* ---------- sounds: wood, bone, brass, old ghosts ---------- */
{
  const X = Sfx.extra, bone = (S, f, v = 0.05, d = 0) => { S.tone(f, 0.05, 'triangle', v, f * 0.86, d); S.tone(f * 2.76, 0.03, 'sine', v * 0.6, null, d); S.noise(0.025, { f: 3200, vol: v * 0.3, delay: d }); }, NOTE = i => 392 * Math.pow(2, [0, 2, 3, 5, 7, 9, 10, 12, 14][i % 9] / 12);
  X.gbPop = function () { this.tone(180, 0.12, 'sine', 0.09, 620); this.noise(0.1, { f: 700, to: 2400, vol: 0.05 }); };
  X.gbDig = function () { this.noise(0.09, { f: 520 + Math.random() * 260, to: 240, vol: 0.09, q: 0.6 }); this.tone(130 + Math.random() * 30, 0.06, 'triangle', 0.05, 80); };
  X.gbLid = function () { this.noise(0.12, { f: 300, to: 180, vol: 0.1, q: 1.2 }); bone(this, 220 + Math.random() * 60, 0.05); };
  X.gbBark = function () { for (const d of [0, 0.16]) { this.tone(420, 0.09, 'square', 0.035, 250, d); bone(this, 760, 0.03, d); this.noise(0.05, { f: 1200, vol: 0.035, delay: d }); } };
  X.gbWhine = function () { this.tone(760, 0.3, 'sine', 0.05, 520); this.tone(600, 0.26, 'sine', 0.05, 880, 0.3); };
  X.gbRoll = function () { this.noise(0.2, { f: 220, to: 130, vol: 0.09, q: 0.7 }); this.tone(90, 0.12, 'sine', 0.07, 60); };
  X.gbSplat = function () { this.noise(0.2, { f: 900, to: 260, vol: 0.12, q: 0.5 }); this.tone(210, 0.12, 'sine', 0.08, 70); };
  [0, 1, 2].forEach(i => { X['gbStone' + i] = function () { this.noise(0.2, { f: 260 + i * 60, to: 420 + i * 60, vol: 0.055, q: 0.8 }); this.tone([98, 123, 147][i], 0.14, 'triangle', 0.075, null, 0.03); }; });
  X.gbDrum = function () { this.tone(170, 0.16, 'sine', 0.13, 74); this.noise(0.04, { f: 1500, vol: 0.05 }); };
  X.gbHush = function () { this.tone(196, 0.5, 'sine', 0.07, 147); this.tone(233, 0.5, 'triangle', 0.03, 175); this.noise(0.4, { f: 900, to: 400, vol: 0.03 }); };
  X.gbWarn = function () { this.tone(988, 0.12, 'triangle', 0.05); this.tone(740, 0.2, 'triangle', 0.05, null, 0.14); };
  X.gbShh = function () { this.noise(0.42, { type: 'highpass', f: 3400, to: 5200, vol: 0.075, q: 0.6 }); };
  X.gbCrash = function () { this.noise(0.9, { f: 500, to: 90, vol: 0.2, q: 0.4 }); this.tone(90, 0.7, 'sine', 0.16, 36); for (let i = 0; i < 6; i++) bone(this, 300 + Math.random() * 500, 0.03, 0.15 + i * 0.09); };
  X.gbNote = function (i = 0) { const f = NOTE(i); this.tone(f, 0.4, 'sine', 0.11); this.tone(f * 4, 0.1, 'sine', 0.04); this.tone(f * 1.5, 0.3, 'triangle', 0.03, null, 0.02); bone(this, f, 0.03); };
  X.gbHorn = function (i = 0) { const f = [147, 175, 220][i % 3]; this.tone(f * 0.94, 0.7, 'sawtooth', 0.05, f); this.tone(f * 1.5, 0.6, 'sawtooth', 0.022, null, 0.04); this.noise(0.7, { f: 700, to: 1400, vol: 0.035 }); };
  X.gbRumble = function () { this.noise(2.4, { type: 'lowpass', f: 160, to: 90, vol: 0.22 }); this.tone(46, 2.2, 'sine', 0.13, 62); };
  X.gbGiant = function () { this.tone(82, 0.9, 'sawtooth', 0.06, 123); this.tone(123, 0.8, 'triangle', 0.09, 98, 0.1); this.tone(62, 0.9, 'sine', 0.12, 82); };
  X.gbStomp = function () { this.tone(72, 0.3, 'sine', 0.17, 34); this.noise(0.24, { type: 'lowpass', f: 320, to: 120, vol: 0.11 }); };
  X.gbSnap = function () { this.noise(0.06, { f: 2600, vol: 0.09 }); this.tone(520, 0.24, 'triangle', 0.06, 140); };
  X.gbCaw = function () { for (const d of [0, 0.17]) { this.tone(640, 0.11, 'sawtooth', 0.028, 480, d); this.noise(0.1, { f: 1600, vol: 0.025, delay: d }); } };
  X.gbStar = function () { [784, 659, 523].forEach((f, i) => this.tone(f, 0.3, 'sine', 0.034, null, i * 0.12)); };
  X.gbSwat = function () { bone(this, 520, 0.08); this.tone(1320, 0.18, 'triangle', 0.05, 1760); this.noise(0.05, { f: 1800, vol: 0.06 }); };
  X.gbYawn = function () { this.tone(150, 0.9, 'triangle', 0.07, 92); this.tone(226, 0.8, 'sine', 0.05, 130, 0.05); };
  X.gbBong = function (v = 1) { for (const [q, a, d] of [[1, 0.13, 1.8], [2.01, 0.06, 1.3], [2.76, 0.05, 0.9], [5.4, 0.02, 0.4]]) this.tone(110 * q, d, 'sine', a * v); this.noise(0.05, { f: 900, vol: 0.05 * v }); };
  X.gbHeave = function () { this.noise(0.14, { f: 420, to: 700, vol: 0.07 }); this.tone(196, 0.14, 'triangle', 0.07, 262); };
  X.gbWhistle = function () { for (const f of [523, 622, 784]) { this.tone(f * 0.97, 0.75, 'triangle', 0.036, f); this.tone(f, 0.5, 'square', 0.011, null, 0.05); } this.noise(0.8, { f: 2600, vol: 0.03 }); };
  X.gbSteam = function () { this.noise(0.8, { type: 'highpass', f: 2200, to: 1200, vol: 0.09 }); };
  X.gbChug = function () { this.noise(0.09, { f: 420, to: 260, vol: 0.05, q: 0.6 }); };
  X.gbBat = function () { for (const d of [0, 0.08, 0.16]) this.tone(1900, 0.05, 'triangle', 0.024, 1400, d); };
  X.gbPlay = function (k = 0, n = 0) { const f = NOTE(((n * 3) % 5) + (k ? 2 : 0)); if (k) { this.tone(f * 0.985, 0.34, 'sawtooth', 0.045, f); this.tone(f * 2, 0.26, 'triangle', 0.04); } else { this.tone(f * 2, 0.4, 'sine', 0.09); this.tone(f * 8, 0.08, 'sine', 0.025); bone(this, f * 2, 0.03); } };
  X.gbClonk = function () { bone(this, 190, 0.06); };
  X.gbFanfare = function () { [392, 494, 587, 784].forEach((f, i) => { this.tone(f, i === 3 ? 0.8 : 0.16, 'sawtooth', 0.04, null, i * 0.14); this.tone(f * 1.5, i === 3 ? 0.8 : 0.14, 'triangle', 0.05, null, i * 0.14); }); this.noise(0.9, { type: 'highpass', f: 5200, vol: 0.05, delay: 0.42 }); };
  X.gbClack = function () { bone(this, 640 + Math.random() * 240, 0.045); bone(this, 480 + Math.random() * 160, 0.03, 0.05); };
  X.gbGate = function () { for (let i = 0; i < 7; i++) this.noise(0.05, { f: 1500, vol: 0.05, delay: i * 0.13 }); this.tone(98, 0.9, 'sawtooth', 0.02, 130); };
}

/* ---------- the music ---------- */
{
  // who is in the band by now (everybody, when the song is played outside the level)
  const has = id => { const b = G.level && G.level.def.mode === 'bonehunt' && G.mst && G.mst.band; return !b || b.some(q => q.id === id); }, rest = a => a.map(() => '. . . . . . . .'), sec = (ch, lead, lead2, o) => ({ ch, get lead() { return has('bones') ? lead : rest(lead); }, get lead2() { return has('horn') ? lead2 : rest(lead2); }, ...o });
  SONGS.gbband = {
    bpm: 120, vol: 0.29, root: 62, scale: 'dorian', swing: 0.2, form: ['A', 'A2', 'B', 'A', 'C', 'B'], inst: { lead: 'whistle', lead2: 'brass', bass: 'upright', arp: 'marimba', comp: 'pizz' }, oct: { lead2: -1 }, bass: '0 . 2 . 0 . 1 2', comp: '. x . x . x . x',
    get arp() { return has('xylo') ? '0 2 3 2 1 3 2 0' : '. . . . . . 2 .'; }, get drums() { return has('drum') ? { k: 'x.....x.x.....x.', s: '....x..o....x.oo', h: 'x.xxx.xxx.xxx.xx', w: '......x.......x.' } : has('bones') ? { w: 'x.......x.......', h: '....x.......x...' } : { h: '....o.......o...' }; },
    sec: {
      A: sec([0, 0, 3, 4], ['0 - 4 - 2 4 7 -', '6 - 4 2 0 - . .', '5 - 7 - 5 3 2 -', '1 - 3 4 1 - . .'], ['. . . . . . 0 4', '7 - - - 4 - 2 .', '. . . . . . 3 5', '8 - 6 - 4 - . .']),
      A2: sec([0, 6, 5, 4], ['7 - 9 7 4 - 7 -', '6 - 8 6 3 - 6 -', '5 7 5 3 2 - 5 -', '4 - 1 - 4 - . .'], ['4 - - - 2 - 0 -', '3 - - - 1 - -1 -', '2 - - - 0 - 2 -', '1 - 4 6 8 - . .']),
      B: sec([3, 0, 3, 4], ['7 7 . 5 7 - 10 -', '9 - 7 4 2 - . .', '10 9 7 5 7 - 5 -', '4 6 8 - 4 - . .'], ['. . 3 5 . . 7 5', '. . 2 4 . . 7 4', '. . 3 5 . . 7 5', '. . 1 4 8 - 6 4']),
      C: sec([5, 6, 0, 4], ['9 - 7 5 9 - 12 -', '10 - 8 6 10 - 13 -', '11 9 7 9 11 - 14 -', '11 - 8 - 6 4 1 .'], ['5 - 5 5 - 7 5 -', '6 - 6 6 - 8 6 -', '7 - 7 7 - 9 7 -', '8 6 4 6 8 - . .']),
    },
  };
  const all = o => ({ k: 'x...x...x...x...', s: '....x..o....x.oo', h: 'x.xxx.xxx.xxx.xx', j: '..x...x...x...x.', ...o });
  SONGS.gbbert = {
    bpm: 104, vol: 0.33, root: 50, scale: 'minor', swing: 0.12, form: ['A', 'B', 'A2', 'B'], inst: { lead: 'brass', lead2: 'whistle', bass: 'tuba', arp: 'marimba', comp: 'pizz', pad: 'strings' }, oct: { lead2: 1 }, bass: '0 . . . 2 . . .', arp: '. 2 . 3 . 2 . 1', comp: '. . x . . . x .', drums: { m: 'x.......x.......', k: 'x.......x.......', s: '....x.o.....x.oo', h: 'x.x.x.x.x.x.x.x.', b: '..............x.' },
    sec: { A: { ch: [0, 0, 5, 4], lead: ['0 - - 2 4 - 2 -', '0 - 2 4 7 - - .', '5 - - 4 2 - 5 -', '4 - 6 - 4 - . .'], lead2: ['. . . . 7 9 11 9', '. . . . 14 - 11 .', '. . . . 9 12 9 7', '. . . . 11 - 8 .'] }, A2: { ch: [0, 6, 5, 4], lead: ['7 - 4 2 0 - 4 -', '6 - 3 1 -1 - 3 -', '5 - 7 5 2 - 5 -', '4 - 6 8 11 - . .'], lead2: ['11 - 9 7 11 - 14 -', '10 - 8 6 10 - 13 -', '9 - 12 9 7 - 9 -', '8 - 11 - 13 - . .'] }, B: { ch: [3, 0, 3, 4], lead: ['3 - 5 7 5 - 3 -', '2 - 4 7 4 - 2 -', '5 - 7 10 7 - 5 -', '4 - 6 8 6 - 4 -'], lead2: ['10 9 7 5 7 - 10 -', '9 7 4 7 9 - 11 -', '12 10 7 10 12 - 14 -', '13 - 11 - 8 6 4 .'] } },
  };
  SONGS.gbtrain = {
    bpm: 172, vol: 0.30, root: 57, scale: 'minor', swing: 0.08, form: ['A', 'A2', 'B', 'A', 'C', 'B'], inst: { lead: 'fiddle', lead2: 'brass', bass: 'upright', arp: 'banjo', comp: 'organ', pad: 'strings' }, oct: { lead2: -1 }, bass: '0 . 2 . 0 . 2 1', arp: '0 2 3 2 1 2 3 2', comp: '. x . x . x . x', drums: { k: 'x...x...x...x...', s: '..x...x...x...xo', h: 'x.xxx.xxx.xxx.xx', z: 'xxxxxxxxxxxxxxxx' },
    sec: { A: { ch: [0, 0, 6, 0], lead: ['0 2 4 2 7 - 4 2', '4 7 9 7 11 - 7 -', '6 8 6 3 1 3 6 8', '7 - 4 - 0 - . .'], lead2: ['7 - - - 4 - - -', '7 - - - 9 - - -', '6 - - - 8 - - -', '7 - . . 7 7 . .'] }, A2: { ch: [0, 5, 6, 4], lead: ['7 9 11 9 7 4 7 9', '9 7 5 7 9 - 12 -', '10 8 6 8 10 - 13 -', '11 - 8 6 4 - . .'], lead2: ['4 - - - 7 - - -', '5 - - - 9 - - -', '6 - - - 10 - - -', '8 - 6 - 4 - . .'] }, B: { ch: [3, 0, 3, 4], lead: ['10 - 7 5 10 - 12 10', '9 - 7 4 9 - 11 9', '12 10 7 10 12 - 14 -', '11 8 6 8 11 - . .'], lead2: ['3 . 3 5 7 - 5 -', '2 . 2 4 7 - 4 -', '3 . 5 7 10 - 7 -', '8 - 6 - 4 6 8 -'] }, C: { ch: [5, 6, 0, 0], lead: ['12 - 9 7 5 7 9 12', '13 - 10 8 6 8 10 13', '14 - 11 9 7 9 11 14', '14 - - - 11 - 7 .'], lead2: ['5 5 . 5 . 5 7 9', '6 6 . 6 . 6 8 10', '7 7 . 7 . 7 9 11', '7 - 4 - 0 - . .'] } },
  };
  SONGS.gbshow = Object.assign({}, { bpm: 126, vol: 0.26, root: 62, scale: 'dorian', swing: 0.2, form: ['C', 'A', 'B', 'A2', 'C', 'B'], inst: { lead: 'whistle', lead2: 'brass', bass: 'tuba', arp: 'marimba', comp: 'banjo', pad: 'accordion' }, oct: { lead2: -1 }, bass: '0 . 2 . 0 . 1 2', arp: '0 2 3 2 1 3 2 0', comp: '. x . x . x . x', drums: all({ c: '....x.......x...' }), sec: SONGS.gbband.sec });
  MUSIC_BY_LEVEL['Graveyard Bone Hunt'] = 'gbband';
  MODES.bonehunt.music = () => { const p = G.mst && G.mst.ph; return { song: ['rise', 'stride', 'tower'].includes(p) ? 'gbbert' : ['midnight', 'board', 'depart', 'train'].includes(p) ? 'gbtrain' : ['show', 'bow'].includes(p) ? 'gbshow' : 'gbband' }; };
}
