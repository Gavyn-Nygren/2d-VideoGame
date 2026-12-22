/* Pip & Bo - Level 19-4 Quick-Draw Showdown (versus, World 19 Tumbleweed Gulch). Rebuilt Dec 2026. */
'use strict';

/* Best of 7, and every round is another duel in another part of town, from high noon to midnight.
   Hats are lives: a cork that hits you, or a shot of your own before DRAW!, costs a hat. No hat left = the round is lost.

     High Noon        Main Street. Three paces, turn, wait for the gold DRAW!, fire first. 2 hats
     Bottles Up       the saloon. The barkeep tosses bottles through a ring: fire while one is in it. Not at the pies! First to 5
     Tricky Words     the railway station, late sun. DRAWER! DRAGON! A whistle, a crow... only the gold DRAW! counts. 2 hats
     Three Hats       the corral at sunset. Corks fly at a speed you can see: high ones to duck, low ones to hop. 3 hats
     Bandit Alley     dusk. Cardboard bandits pop up everywhere: move your sights and fire. Not at Granny! First to 7
     Night Express    on the roof of a moving train: duck under the low bridges, and still be first at the DRAW!. 2 hats
     Twelve Strokes   midnight. The town clock strikes, and DRAW! comes with the twelfth. 1 hat
   A tied match point goes to the clock square again for one quick draw.

   `def.ownStep`: the mode runs the whole tick. A round's state is in G.mst (st): st.def (the round), st.ph (phase), st.T
   (seconds in it), st.pl[k] (a duelist). Draw rounds go set, pace, wait, draw, shot, hit / foul, again, over; the others set,
   play, fin, over. `qdPress`: within QD.tie seconds of each other the corks meet in the air ("Clash!") and they draw again.
   Behind by two rounds or more: a golden lucky hat (one more hat), or a point ahead where points count.
   Rule randomness only from MODES.quickdraw.rand. The places and painters are in quick-draw-places.js. */
const QD = {
  W: 1620, H: 900, GY: 620, CX: 810, S: 2.1, gap: 250,
  paceT: 0.5, paces: 3, turnT: 0.4, tie: 0.018, guard: 6, corkV: 1500,
  // Three Hats
  hop: 0.62, hopH: 74, hi: 56, lo: 14, fly: 540, flyUp: 11, flyMax: 840, reload: 0.72,
  // Bottles Up
  ring: [810, 424], ringR: 37, g: 700, bottles: 5, lock: 0.6,
  // Bandit Alley
  aimV: 640, aimA: 5200, bandits: 7, shot: 0.34,
  // Night Express
  beamV: 440, beam: 44,
};
const QD_ROUNDS = [
  { k: 'noon', kind: 'duel', place: 'main', name: 'High Noon', sub: 'Wait for the gold DRAW!', hats: 2, fakes: [[0, 0], [1, 1], [1, 2]], kinds: ['caw', 'clonk', 'doors'] },
  { k: 'toss', kind: 'toss', place: 'saloon', name: 'Bottles Up', sub: 'Fire while a bottle is in the ring. Not at the pies!', hats: 1 },
  { k: 'words', kind: 'duel', place: 'station', name: 'Tricky Words', sub: 'Only the gold DRAW! counts', hats: 2, fakes: [[2, 2], [2, 3], [2, 4]], kinds: ['word', 'word', 'word', 'toot', 'steam', 'achoo', 'caw'] },
  { k: 'hats', kind: 'hats', place: 'corral', name: 'Three Hats', sub: 'Duck the high ones, hop the low ones', hats: 3 },
  { k: 'bandits', kind: 'bandits', place: 'alley', name: 'Bandit Alley', sub: 'Hit the bandits. Not Granny!', hats: 1 },
  { k: 'train', kind: 'duel', place: 'train', name: 'Night Express', sub: 'Duck under the bridges, and still draw first', hats: 2, fakes: [[0, 1], [1, 1], [1, 2]], kinds: ['word', 'hoot', 'toot'] },
  { k: 'midnight', kind: 'duel', place: 'square', name: 'Twelve Strokes', sub: 'DRAW! comes with the twelfth. Count!', hats: 1, fakes: [[1, 2]], kinds: ['hoot', 'achoo', 'caw'] },
];
const QD_SUDDEN = { k: 'sudden', kind: 'duel', place: 'square', name: 'One Last Draw', sub: 'Wait for the gold DRAW!', hats: 1, fakes: [[1, 1]], kinds: ['word', 'hoot', 'achoo'] };
const QD_WORDS = ['DRAWER!', 'DRAGON!', 'DRUMSTICK!', 'DRAWBRIDGE!', 'DRAMA!', 'DRIZZLE!', 'DRAPES!', 'DRAFTY!'];
const QD_SOUND = { caw: ['CAW!', 'qdCaw'], clonk: ['CLONK!', 'qdClonk'], doors: ['WHAP!', 'qdDoors'], achoo: ['ACHOO!', 'qdAchoo'], toot: ['TOOT!', 'qdToot'], steam: ['PSSSH!', 'qdSteam'], hoot: ['HOO-HOO!', 'qdHoot'] };
const QD_FRIENDS = { granny: 'Sorry, Granny!', sheriff: 'Sorry, Sheriff!', cow: 'Sorry, Daisy!' };
// where cardboard can pop up in the alley: [x, bottom, kind of opening] from the middle and the ground
const QD_SLOTS = [[-336, -210, 'win'], [-168, -210, 'win'], [0, -210, 'win'], [168, -210, 'win'], [336, -210, 'win'], [-206, -70, 'win'], [0, -36, 'door'], [206, -70, 'win'], [-252, -344, 'roof'], [84, -344, 'roof'], [-104, -4, 'barrel'], [106, -4, 'barrel']];

(() => {
  const LV = LEVELS.find(l => l.name === 'Quick-Draw Showdown');
  for (const k of ['map', 'rooms', 'signs', 'howTo', 'legend', 'switches', 'tip']) delete LV[k];
  Object.assign(LV, {
    mode: 'quickdraw', ownStep: true, noTiles: true, big: true, noFalls: true, outfit: 'qd1', recordName: 'Quick-Draw Showdown 2', tagLift: 34,
    cam: { zoom: 1.5, min: 0.56, leash: false }, match: { bestOf: 7 }, act: { label: 'fire' },
    map: Array.from({ length: 30 }, (_, y) => (y === 19 ? '.'.repeat(25) + '1..2' + '.'.repeat(25) : '.'.repeat(54))),
    legend: { pip: '<kbd>W</kbd><kbd>S</kbd> hop, duck, aim <kbd>A</kbd><kbd>D</kbd> aim', bo: '<kbd>↑</kbd><kbd>↓</kbd> hop, duck, aim <kbd>←</kbd><kbd>→</kbd> aim', pad: 'stick hop, duck, aim,' },
    howTo: ['Wait for the gold DRAW!, then fire first.', 'Too early costs you a hat. No hats left: you lose the round.', 'Seven rounds, seven different duels.'],
    tip: 'Only the gold DRAW! counts. DRAWER! is a trick.', signs: [], switches: {},
  });
})();
// a duelist's hat: brim, dented crown, band. (0, 0) = where it sits on the head. col '#ffd23f' = the lucky one
function qdHat(g, col, band) {
  const d = Brush.dark(col, 0.32), l = Brush.lite(col, 0.32); g.lineJoin = 'round'; g.strokeStyle = '#2a1830'; g.lineWidth = 1.2;
  g.fillStyle = d; g.beginPath(); g.moveTo(-17, -3.4); g.quadraticCurveTo(-13, 2.4, 0, 1.6); g.quadraticCurveTo(13, 2.4, 17, -3.4); g.quadraticCurveTo(12, -0.6, 0, -1.2); g.quadraticCurveTo(-12, -0.6, -17, -3.4); g.closePath(); g.fill(); g.stroke();
  const q = g.createLinearGradient(-8, 0, 9, 0); q.addColorStop(0, d); q.addColorStop(0.5, col); q.addColorStop(1, l); g.fillStyle = q; g.beginPath(); g.moveTo(-8.6, -0.4); g.bezierCurveTo(-9, -6, -7.6, -10.4, -5, -10.6); g.quadraticCurveTo(-2.4, -10.6, 0, -8.6); g.quadraticCurveTo(2.4, -10.6, 5, -10.6); g.bezierCurveTo(7.6, -10.4, 9, -6, 8.6, -0.4); g.quadraticCurveTo(0, 1.8, -8.6, -0.4); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = band; g.beginPath(); g.moveTo(-8.7, -0.8); g.lineTo(-8.6, -3.4); g.quadraticCurveTo(0, -1.2, 8.6, -3.4); g.lineTo(8.7, -0.8); g.quadraticCurveTo(0, 1.4, -8.7, -0.8); g.fill(); g.strokeStyle = Brush.a('#fff6dc', 0.5); g.lineWidth = 0.8; g.beginPath(); g.moveTo(-15.6, -2.8); g.quadraticCurveTo(-11, 0.4, -9, 0.2); g.stroke();
}
const QD_HATS = [[['#b07a44', '#5a2e16'], ['#e8dcc0', '#c8503f'], ['#8a4f34', '#ffd98a'], ['#ffd23f', '#c8503f']], [['#4a3f52', '#ffd23f'], ['#dfe6f0', '#3a6fe0'], ['#3f7f8a', '#ffffff'], ['#ffd23f', '#3a6fe0']]];
defineOutfitPart('duelhat', { layer: 'head', lift: 9, draw(c, o) { const g = c.g; g.translate(0, -25.4 - 8.4 * o.i); g.rotate((o.i ? (o.i % 2 ? 0.05 : -0.05) : 0) + Math.sin(c.t * 2 + o.i) * 0.008 * o.i); qdHat(g, ...QD_HATS[c.id][o.i]); } });
// a striped blanket with a hole for the head
defineOutfitPart('poncho', { draw(c, o) {
  const g = c.g, sw = Math.sin(c.t * 2.4) * 0.5; g.beginPath(); g.moveTo(-8, -9.4); g.quadraticCurveTo(0, -6.6, 8, -9.4); g.lineTo(13.4, -2.6 + sw); g.quadraticCurveTo(7, -0.4, 0, 0.6 - sw); g.quadraticCurveTo(-7, -0.4, -13.4, -2.6 - sw); g.closePath(); g.fillStyle = o.col; g.fill(); g.save(); g.clip(); g.lineWidth = 1.3;
  for (const [y, col] of [[-6.4, o.a], [-4.2, o.b], [-2.4, o.a]]) { g.strokeStyle = col; g.beginPath(); g.moveTo(-14, y + 1.4); g.quadraticCurveTo(0, y + 3.4, 14, y + 1.4); g.stroke(); } g.restore(); g.strokeStyle = '#2a1830'; g.lineWidth = 1.1; g.stroke();
} });
// nobody's hats are part of the clothes: they stack up and fly off, so each number of them is an outfit
for (let n = 0; n <= 4; n++) { const hats = Array.from({ length: n }, (_, i) => ['duelhat', { i, lift: 1 + 8.4 * (i + 1) }]); defineOutfit('qd' + n, { pip: [['poncho', { col: '#c8503f', a: '#ffd98a', b: '#5fb8a8' }], ...hats], bo: [['vest', { col: '#4a4458', star: true }], ['neckerchief', { col: '#ffd23f' }], ['belt', { col: '#6b4432', buckle: '#ffd23f' }], ...hats] }); }

Object.assign(Sfx.extra, {
  qdStep() { this.noise(0.05, { f: 420, to: 180, vol: 0.05 }); this.tone(2300, 0.05, 'sine', 0.012, 2700); this.tone(2900, 0.06, 'sine', 0.01, null, 0.05); },
  qdTheme() { [[440, 0], [587, 0.16], [440, 0.32], [587, 0.48], [440, 0.64], [349, 0.98], [392, 1.3], [294, 1.62]].forEach(([f, at]) => { this.tone(f * 2, at > 0.6 ? 0.34 : 0.15, 'sine', 0.04, null, at); this.tone(f * 2.01, at > 0.6 ? 0.34 : 0.15, 'triangle', 0.012, null, at); }); },
  qdHeart(v = 1) { this.tone(62, 0.1, 'sine', 0.16 * v, 44); this.tone(54, 0.12, 'sine', 0.12 * v, 38, 0.15); },
  qdWind() { this.noise(1.6, { f: 380, to: 760, vol: 0.02 }); },
  qdDraw() { for (const [f, at] of [[1175, 0], [1568, 0], [1175, 0.11], [1568, 0.11]]) this.tone(f, 0.5, 'triangle', 0.075, null, at); this.noise(0.05, { f: 5200, vol: 0.06 }); this.tone(110, 0.3, 'triangle', 0.12, 80); },
  qdPop(k) { this.tone(k ? 520 : 440, 0.06, 'square', 0.05, 130); this.noise(0.07, { f: 1500, to: 500, vol: 0.14 }); this.tone(900, 0.05, 'triangle', 0.06, 300, 0.01); },
  qdHat() { this.tone(300, 0.26, 'triangle', 0.08, 1100); this.noise(0.09, { f: 900, to: 260, vol: 0.12 }); this.tone(140, 0.14, 'triangle', 0.1, 70); },
  qdFoul() { this.tone(230, 0.42, 'sawtooth', 0.04, 90); this.noise(0.4, { f: 1400, to: 300, vol: 0.05 }); this.tone(160, 0.3, 'triangle', 0.06, 100, 0.18); },
  qdClash() { this.tone(1760, 0.3, 'triangle', 0.07); this.tone(2637, 0.4, 'triangle', 0.05, null, 0.03); this.noise(0.1, { f: 3200, vol: 0.09 }); },
  qdWord() { for (const [f, at] of [[330, 0], [294, 0.1], [262, 0.2]]) this.tone(f, 0.1, 'sawtooth', 0.028, f * 0.94, at); },
  qdCaw() { for (const at of [0, 0.22]) { this.tone(720, 0.17, 'sawtooth', 0.045, 480, at); this.noise(0.15, { f: 1500, vol: 0.03, at }); } },
  qdClonk() { this.tone(640, 0.2, 'square', 0.035, 600); this.tone(415, 0.28, 'triangle', 0.07, 400); },
  qdDoors() { for (const [at, v] of [[0, 0.13], [0.16, 0.08], [0.3, 0.05]]) { this.noise(0.06, { f: 460, to: 160, vol: v, at }); this.tone(120, 0.06, 'triangle', v * 0.6, 80, at); } },
  qdAchoo() { this.tone(420, 0.24, 'triangle', 0.045, 640); this.noise(0.28, { f: 2400, to: 700, vol: 0.1, at: 0.24 }); },
  qdToot() { for (const f of [392, 494, 587]) this.tone(f, 0.5, 'square', 0.017, f * 0.98); this.noise(0.5, { f: 1500, vol: 0.03 }); },
  qdSteam() { this.noise(0.7, { f: 4200, to: 2600, vol: 0.07 }); },
  qdHoot() { this.tone(392, 0.2, 'sine', 0.08, 370); this.tone(392, 0.34, 'sine', 0.08, 350, 0.28); },
  qdDing() { this.tone(1568, 0.5, 'triangle', 0.05); this.tone(2350, 0.4, 'sine', 0.02); },
  qdGlass() { this.noise(0.24, { f: 5200, to: 3000, vol: 0.1 }); for (let i = 0; i < 4; i++) this.tone(2100 + i * 460, 0.12, 'sine', 0.022, null, 0.02 + i * 0.035); },
  qdMiss() { this.noise(0.18, { f: 2600, to: 800, vol: 0.04 }); this.tone(330, 0.12, 'triangle', 0.03, 220); },
  qdPie() { this.noise(0.24, { f: 700, to: 160, vol: 0.16 }); this.tone(200, 0.22, 'triangle', 0.06, 70); },
  qdToss() { this.tone(300, 0.2, 'triangle', 0.028, 620); this.noise(0.14, { f: 800, to: 1600, vol: 0.025 }); },
  qdUp() { this.tone(260, 0.07, 'triangle', 0.035, 420); this.noise(0.04, { f: 1200, vol: 0.03 }); },
  qdBoard() { this.noise(0.08, { f: 1100, to: 300, vol: 0.13 }); this.tone(330, 0.12, 'triangle', 0.06, 170); this.tone(880, 0.14, 'triangle', 0.035, 1320, 0.05); },
  qdSorry() { this.tone(330, 0.16, 'triangle', 0.06, 262); this.tone(247, 0.3, 'triangle', 0.06, 196, 0.17); },
  qdBong(n) { const f = n >= 12 ? 98 : 110; this.tone(f, 1.6, 'triangle', 0.16); this.tone(f * 2.76, 1.1, 'sine', 0.05); this.tone(f * 5.4, 0.5, 'sine', 0.02); this.noise(0.04, { f: 900, vol: 0.05 }); },
  qdWhoosh() { this.noise(0.3, { f: 300, to: 1500, vol: 0.08 }); },
  qdWarn() { for (const at of [0, 0.13]) this.tone(988, 0.1, 'square', 0.022, null, at); },
  qdBonk() { this.tone(170, 0.14, 'triangle', 0.12, 70); this.noise(0.1, { f: 700, to: 200, vol: 0.09 }); },
  qdCrate() { this.noise(0.18, { f: 700, to: 180, vol: 0.14 }); for (const at of [0.02, 0.07, 0.13]) this.noise(0.04, { f: 1300, to: 400, vol: 0.06, at }); },
  qdTwirl() { for (let i = 0; i < 5; i++) this.noise(0.05, { f: 1200 + i * 200, vol: 0.02, at: i * 0.07 }); },
});

const qdEase = k => { k = clamp(k, 0, 1); return k * k * (3 - 2 * k); };
const qdMs = s => Math.round(s * 1000) + ' ms';

MODES.quickdraw = {
  rand() { return Math.random(); },
  D: () => QD,
  // the band goes quiet while they stare at each other
  music() { const st = G.mst; return st && G.mode === 'play' && st.def && st.def.kind === 'duel' && ['wait', 'draw', 'shot'].includes(st.ph) ? { duck: 0.14 } : {}; },
  setup(st, L) {
    let rec = null; try { rec = store.get('quickdrawbest:' + L.def.name); } catch (e) { rec = null; }
    Object.assign(st, { t: 0, T: 0, ph: 'set', force: this.testRound || '', stat: { react: [[], []], best: [Infinity, Infinity], fouls: [0, 0], hats: [0, 0], hits: [0, 0] }, record: rec && typeof rec.ms === 'number' ? rec : null, newRecord: null, look: '' });
  },
  resetRound(n, info) {
    const st = G.mst, def = st.force ? QD_ROUNDS.find(r => r.k === st.force) : info.suddenDeath ? QD_SUDDEN : QD_ROUNDS[(n - 1) % QD_ROUNDS.length];
    G.slow = 1; G.particles.length = 0;
    Object.assign(st, { def, P: QDP[def.place], ph: 'set', T: 0, rt: 0, n: 0, first: -1, corks: [], hats: [], say: null, sounds: [], fakes: [], drawT: 99, drawN: 0, flash: 0, banner: 9, eyes: 9, eyeKind: 'eyes', clash: 0, guards: 0, winner: -1, reason: '', beams: [], strokes: [], struck: 0, items: [], cuts: [], weeds: [], mid: { hi: 1, lo: 2, shake: 0 }, next: 0.9, made: 0, beat: 0, vis: {}, duck: 0, speed: 0, shotAt: -1, scroll: st.scroll || 0, tunnel: 0 });
    st.pl = [0, 1].map(k => { const behind = info.suddenDeath ? 0 : info.wins[1 - k] - info.wins[k], lucky = behind >= 2; return { k, hats: def.hats + (lucky && def.kind !== 'toss' && def.kind !== 'bandits' ? 1 : 0), lucky, pts: lucky && (def.kind === 'toss' || def.kind === 'bandits') ? 1 : 0, x: QD.CX + (k ? 24 : -24), y: 0, face: k ? 1 : -1, vx: 0, gun: 0, aim: 0, kick: 0, twirl: 0, mood: '', moodT: 0, stun: 0, hop: 0, duck: 0, inv: 0, cool: 0, raw: null, late: false, foul: false, sit: 0, cx: QD.CX + (k ? 90 : -90), cy: QD.GY - 190, cvx: 0, cvy: 0, msT: 9, ms: '' }; });
    if (def.kind !== 'duel') for (const P of st.pl) { P.x = QD.CX + (P.k ? 1 : -1) * (def.kind === 'hats' ? 290 : def.kind === 'bandits' ? 350 : 264); P.face = P.k ? -1 : 1; }
    this.light(st); this.camera(st, 0, true); this.mirror(st);
  },
  roundLines() { const d = G.mst.def; return d ? [d.name, d.sub] : null; },
  go() { const st = G.mst; st.ph = st.def.kind === 'duel' ? 'pace' : 'play'; st.T = 0; if (G.match) G.match.goT = st.def.kind === 'duel' ? 0 : 0.4; if (st.def.kind === 'duel') Sfx.play('qdTheme'); },
  light(st) { const l = st.P.light(st); if (st.look !== st.P.key) { st.look = st.P.key; Lumen.look(l); } },
  mirror(st) { for (const p of G.players) { const P = st.pl[p.id]; p.x = P.x - p.w / 2; p.y = QD.GY - P.y - p.h * QD.S; p.vx = P.vx; p.vy = 0; p.alive = false; p.respawnT = Infinity; } },
  mood(P, m, secs) { P.mood = m; P.moodT = secs; },

  idle(dt) {
    const st = G.mst; if (!st.pl) return; st.t += dt; st.T += dt; if (st.ph === 'set') { st.scroll += dt * 620; for (const P of st.pl) P.mood = 'fierce'; } else if (G.match && G.match.phase === 'end') { this.live(st, dt); const e = G.match.end; if (e && e.final && !st.party) { st.party = true; const P = st.pl[Math.max(0, e.matchWinner)]; for (let i = 0; i < 90; i++) confetti(P.x + _fxR(-120, 120), QD.GY - _fxR(60, 260)); } }
    this.camera(st, dt, false); this.mirror(st);
  },
  step(dt) {
    const st = G.mst, press = [0, 1].map(k => { const p = G.players[k], a = p.pendingAct, j = p.pendingJump; p.pendingAct = p.pendingJump = false; return { act: a, jump: j, inp: p.input }; });
    st.t += dt; st.T += dt; st.rt += dt;
    if (st.def.kind === 'duel') this.duel(st, dt, press); else if (st.ph === 'play') this[st.def.kind](st, dt, press); else this.fin(st, dt);
    this.live(st, dt); this.camera(st, dt, false); this.mirror(st);
  },
  // everything that only moves: hats and corks in the air, moods, guns going up and down
  live(st, dt) {
    st.scroll += dt * 620; st.banner += dt; st.eyes += dt; st.flash = Math.max(0, st.flash - dt * 2.4); st.mid.shake = Math.max(0, st.mid.shake - dt * 4); if (st.say && (st.say.t += dt) > 1.15) st.say = null; for (const s of st.sounds) s.t += dt; st.sounds = st.sounds.filter(s => s.t < 1.4);
    for (const P of st.pl) {
      P.moodT -= dt; if (P.moodT <= 0) P.mood = ''; P.stun = Math.max(0, P.stun - dt); P.inv = Math.max(0, P.inv - dt); P.cool = Math.max(0, P.cool - dt); P.kick = Math.max(0, P.kick - dt * 7); P.twirl = Math.max(0, P.twirl - dt); P.msT += dt;
      P.gun = approach(P.gun, P.out || P.twirl > 0 ? 1 : 0, dt * (P.out ? 26 : 5));
    }
    for (const h of st.hats) { if (h.rest) continue; h.t += dt; h.vy += 640 * dt; h.x += h.vx * dt; h.y += h.vy * dt; h.rot += h.w * dt; if (h.y > QD.GY + h.dy) { h.y = QD.GY + h.dy; if (h.vy > 160) { h.vy *= -0.34; h.vx *= 0.5; h.w *= 0.4; FX.dust(h.x, h.y, 0, 2); } else { h.rest = true; h.rot = Math.round(h.rot / 6.2832) * 6.2832 + (h.vx > 0 ? 0.12 : -0.12); } } }
    for (const c of st.corks) { c.t += dt; if (c.loose) { c.vy += 700 * dt; c.x += c.vx * dt; c.y += c.vy * dt; if (c.y > QD.GY + 6) { c.y = QD.GY + 6; c.vy *= -0.4; c.vx *= 0.5; } } } st.corks = st.corks.filter(c => c.t < (c.life || 3));
  },
  hatOff(st, k, dir, up = 0) {
    const P = st.pl[k], n = P.hats, top = QD.GY - P.y - (PH + 4 + 8.4 * (n - 1)) * QD.S * (1 - P.duck * 0.36); if (n <= 0) return; P.hats--;
    st.hats.push({ k, i: n - 1, x: P.x, y: top, vx: dir * _fxR(90, 150), vy: -_fxR(330, 400) - up, w: dir * _fxR(6, 11), rot: 0, t: 0, dy: _fxR(10, 42), rest: false });
    FX.hit(P.x, top, { k: 0.9, col: '#ffe08a', dir: dir > 0 ? 0 : 3.14 }); Sfx.play('qdHat', k); rumble(k, 0.8, 0.8, 220);
  },
  muzzle(P) { const s = QD.S, f = P.face, a = P.aim, x = P.x + f * 19 * s, y = QD.GY - P.y - (21.5 - P.duck * 9) * s; return { x: x + Math.cos(a) * f * 24 * s, y: y - Math.sin(a) * 24 * s }; },
  fire(st, P, o = {}) {
    P.out = true; P.gun = Math.max(P.gun, 0.9); P.kick = 1; const m = this.muzzle(P); FX.smoke(m.x, m.y, 5, 'rgba(255,255,255,0.85)', 9); FX.flash(m.x, m.y, 26, '#fff2c0', 0.1); FX.sparks(m.x, m.y, 5, '#ffe08a', P.face > 0 ? -P.aim : 3.14 + P.aim, 0.4, 260); Sfx.play('qdPop', P.k); rumble(P.k, 0.4, 0.3, 90); if (!o.quiet) fxShake(0.05); return m;
  },
  sound(st, kind, x, y) { const q = QD_SOUND[kind]; st.sounds.push({ kind, str: q[0], x, y, t: 0 }); Sfx.play(q[1]); st.vis[kind] = st.t; },

  /* ----- the draw ----- */
  duel(st, dt, press) {
    const D = QD, R = () => this.rand();
    if (st.ph === 'pace') {
      const T = st.T, all = D.paces * D.paceT; for (const P of st.pl) { const s = P.k ? 1 : -1, i = Math.floor(T / D.paceT), f = (T % D.paceT) / D.paceT; if (T < all) { const x = D.CX + s * (24 + (D.gap - 24) * (i + qdEase(f * 1.3)) / D.paces); P.vx = (x - P.x) / Math.max(dt, 1e-4); P.x = x; P.face = s; } else { P.vx = 0; P.x = D.CX + s * D.gap; P.face = T > all + D.turnT * 0.5 ? -s : s; } P.mood = 'fierce'; P.moodT = 1; }
      const n = Math.floor(T / D.paceT); if (n !== st.beat && n > 0 && n <= D.paces) { Sfx.play('qdStep'); for (const P of st.pl) FX.dust(P.x, D.GY, P.k ? 1 : -1, 3); } st.beat = n;
      if (T > all + D.turnT) this.wait(st, true); return;
    }
    if (st.ph === 'wait') { this.waiting(st, dt, press); return; }
    if (st.ph === 'draw') {
      this.ducks(st, dt, press); const hit = [0, 1].filter(k => press[k].act && this.canDraw(st, k));
      if (hit.length === 2) { for (const k of hit) this.quick(st, k); this.clashing(st); } else if (hit.length) { this.quick(st, hit[0]); st.ph = 'shot'; st.first = hit[0]; st.T = 0; }
      else if (st.T > D.guard) { st.guards++; if (st.guards > 2) { matchRoundEnd(-1, 'Nobody fired!'); return; } FX.word('Too polite!', D.CX, D.GY - 200, '#ffffff', 30); this.again(st, 1.1); } return;
    }
    if (st.ph === 'shot') {
      const w = st.first, A = st.pl[w], B = st.pl[1 - w], c = st.corks.find(q => q.main);
      if (press[1 - w].act && B.raw === null && this.canDraw(st, 1 - w)) { this.quick(st, 1 - w, st.T >= D.tie); if (st.T < D.tie) { this.clashing(st); return; } }
      if (st.T > D.tie && !G.manual) G.slow = Math.abs(c.x - B.x) > 60 ? 0.3 : 0.55;
      c.x += c.vx * dt; if (Math.random() < dt * 90) FX.ring(c.x, c.y, 10, 'rgba(255,255,255,0.5)', 1.4, 0.3);
      if ((c.x - B.x) * A.face >= -8) { st.corks.splice(st.corks.indexOf(c), 1); this.struckHat(st, 1 - w, A.face, B.raw === null ? 'Drew in ' + qdMs(A.raw) + '!' : 'Quicker by ' + qdMs(B.raw - A.raw) + '!'); st.stat.hits[w]++; }
      return;
    }
    if (st.ph === 'clash') { const [a, b] = st.corks.filter(q => q.main); if (a && b) { a.x += a.vx * dt; b.x += b.vx * dt; if (!G.manual) G.slow = 0.35; if (a.x >= b.x) { FX.hit((a.x + b.x) / 2, a.y, { k: 1.3, col: '#ffe08a' }); FX.word('CLASH!', D.CX, a.y - 60, C.gold, 44); Sfx.play('qdClash'); for (const [q, s] of [[a, -1], [b, 1]]) Object.assign(q, { main: false, loose: true, vx: s * 180, vy: -330, t: 0, life: 2 }); st.T = 0; } } else { G.slow = 1; if (st.T > 0.7) this.again(st, 0.9); } return; }
    if (st.ph === 'hit' || st.ph === 'foul') { if (!G.manual) G.slow = st.T < 0.22 ? 0.4 : 1; if (st.T > 1.15) { G.slow = 1; const lost = st.pl.findIndex(P => P.hats <= 0); if (lost >= 0) this.over(st, 1 - lost); else this.again(st, 0.75); } return; }
    if (st.ph === 'again') { for (const P of st.pl) { P.out = false; P.raw = null; } if (st.T > st.pause) this.wait(st, false); return; }
    if (st.ph === 'over' && st.T > 0.9) matchRoundEnd(st.winner, st.reason);
  },
  canDraw(st, k) { const P = st.pl[k]; return P.stun <= 0 && P.duck < 0.35; },
  again(st, pause) { st.ph = 'again'; st.T = 0; st.pause = pause; st.n++; G.slow = 1; },
  over(st, w, reason) { st.ph = 'over'; st.T = 0; st.winner = w; if (reason) st.reason = reason; const A = st.pl[w], B = st.pl[1 - w]; A.twirl = 1.3; A.out = false; this.mood(A, 'happy', 9); this.mood(B, 'sad', 9); B.sit = 1; Sfx.play('qdTwirl'); },
  struckHat(st, k, dir, why) { const P = st.pl[k]; this.hatOff(st, k, dir); st.stat.hats[1 - k]++; P.stun = 0.9; P.kickBack = dir; st.ph = 'hit'; st.T = 0; st.reason = why; this.mood(st.pl[1 - k], 'happy', 1.4); hitStop(0.07); },
  // a shot in time: note how quick it was
  quick(st, k, late) {
    const P = st.pl[k], D = QD; P.raw = st.T + (late ? st.shotAt : 0); P.aim = late ? 0.5 : 0; const m = this.fire(st, P); P.ms = qdMs(P.raw); P.msT = 0; st.stat.react[k].push(P.raw); st.stat.best[k] = Math.min(st.stat.best[k], P.raw);
    const ms = Math.round(P.raw * 1000); if (st.def.k !== 'midnight' && !(G.cpuOn && G.cpuOn[k]) && ms > 60 && (!st.record || ms < st.record.ms)) { st.record = { ms, who: k }; st.newRecord = { k, ms }; try { store.set('quickdrawbest:' + LEVELS[G.levelIndex].name, st.record); } catch (e) { /* storage off */ } }
    if (!late) { st.shotAt = P.raw; st.corks.push({ k, x: m.x, y: m.y, vx: P.face * D.corkV, vy: 0, t: 0, main: true }); this.mood(P, 'fierce', 1); } else { st.corks.push({ k, x: m.x, y: m.y, vx: P.face * 760, vy: -420, t: 0, loose: true, life: 2 }); st.vis.ding = st.t; Sfx.play('qdDing'); }
  },
  clashing(st) { st.ph = 'clash'; st.T = 0; st.clash++; if (st.clash > 2) { const w = Math.abs(st.pl[0].raw - st.pl[1].raw) < 1e-6 ? -1 : st.pl[0].raw < st.pl[1].raw ? 0 : 1; if (w >= 0) { st.corks = st.corks.filter(c => !c.main || c.k === w); st.ph = 'shot'; st.first = w; st.T = QD.tie; } } },

  // set up the next wait: when DRAW! comes, and everything that happens before it
  wait(st, first) {
    const D = QD, R = (a, b) => a + (b - a) * this.rand(), def = st.def, f = def.fakes[Math.min(st.n, def.fakes.length - 1)], lone = st.pl.some(P => P.hats === 1); let nf = f[0] + Math.floor(R(0, f[1] - f[0] + 0.999));
    Object.assign(st, { ph: 'wait', T: 0, fakes: [], beams: [], strokes: [], struck: 0, first: -1, tunnel: 0, heart: 0.4 }); for (const P of st.pl) { P.raw = null; P.out = false; P.foul = false; P.vx = 0; P.aim = 0; }
    st.eyes = first || lone ? -0.25 : 9; st.eyeKind = first ? 'eyes' : 'hands'; let t0 = st.eyes < 0 ? 1.75 : 0.7, end = t0 + R(0.5, 2.6);
    if (def.k === 'midnight') { let t = first ? 1.5 : 0.8; for (let i = 0; i < 12; i++) { st.strokes.push(t); t += i > 8 ? R(0.6, 1.5) : R(0.5, 0.82); } end = st.strokes[11]; t0 = st.strokes[6]; }
    else if (def.k === 'train') {
      const inn = st.n % 2 === 1; if (inn) { st.tunnel = t0 + 0.1; end = t0 + 1.1 + R(0.7, 2.6); t0 += 1; }
      else { let t = t0 + 0.5; const n = 2 + Math.floor(R(0, 2.99)); for (let i = 0; i < n; i++) { st.beams.push({ t, hit: [0, 0], warn: false, v: Math.floor(R(0, 3)) }); t += R(1.25, 2.3); } end = t - 0.35 + R(0, 1); }
    } else end = Math.max(end, t0 + 0.35 + nf * 0.85);
    st.drawT = end; const a = t0, b = end - 0.42; let last = ''; for (let i = 0; i < nf && b > a; i++) { const u0 = a + (b - a) * i / nf, u1 = a + (b - a) * (i + 1) / nf - 0.22; let kind = def.kinds[Math.floor(R(0, def.kinds.length - 0.001))]; if (kind === last && kind !== 'word') kind = def.kinds[0]; last = kind; st.fakes.push({ id: i, t: R(u0, Math.max(u0, u1)), kind, word: QD_WORDS[Math.floor(R(0, QD_WORDS.length - 0.001))], done: false }); }
  },
  waiting(st, dt, press) {
    const D = QD, P0 = st.P; for (const P of st.pl) { P.mood = P.stun > 0 ? 'dizzy' : 'fierce'; P.moodT = 0.2; }
    st.heart -= dt; if (st.heart <= 0) { st.heart = Math.max(0.42, 0.95 - st.T * 0.1); Sfx.play('qdHeart', Math.min(1, 0.5 + st.T * 0.14)); } if (Math.random() < dt * 0.35) Sfx.play('qdWind');
    this.ducks(st, dt, press);
    for (const f of st.fakes) if (!f.done && st.T >= f.t) { f.done = true; if (f.kind === 'word') { const c = P0.caller; st.say = { str: f.word, t: 0, x: c[0], y: c[1] }; Sfx.play('qdWord'); st.vis.word = st.t; } else { const n = (P0.noise && P0.noise[f.kind]) || P0.caller; this.sound(st, f.kind, n[0], n[1]); } }
    while (st.struck < st.strokes.length && st.T >= st.strokes[st.struck]) { st.struck++; st.vis.bong = st.t; Sfx.play('qdBong', st.struck); const [x, y] = P0.clock; FX.ring(x, y, 120, 'rgba(255,226,150,0.8)', 4, 0.6); fxShake(0.04 + 0.01 * st.struck); if (st.struck === 9) HUD.say('Keep counting!', 1.6); }
    // too early?
    const early = [0, 1].filter(k => press[k].act && st.pl[k].stun <= 0);
    if (early.length === 2) { FX.word('Both too early!', D.CX, D.GY - 210, '#ffffff', 32); for (const k of early) this.fizz(st, k); this.again(st, 1.3); return; }
    if (early.length) { const k = early[0], P = st.pl[k]; this.fizz(st, k); P.foul = true; st.stat.fouls[k]++; this.hatOff(st, k, k ? 1 : -1, 90); this.mood(P, 'wow', 1.2); this.mood(st.pl[1 - k], 'happy', 1.2); st.ph = 'foul'; st.T = 0; st.first = 1 - k; st.reason = 'Too early, ' + NAMES[k] + '!'; FX.word('Too early!', P.x, D.GY - 170, '#ff9a7a', 32); return; }
    if (st.T >= st.drawT) { st.ph = 'draw'; st.T = 0; st.banner = 0; st.flash = 1; st.drawN++; st.vis.bell = st.t; st.eyes = 9; HUD.title = null; Sfx.play('qdDraw'); Lumen.flash('#fff2c4', 0.5); Cam.punch(0.07); fxShake(0.12); rumble(0, 0.3, 0.6, 110); rumble(1, 0.3, 0.6, 110); }
  },
  fizz(st, k) { const P = st.pl[k]; P.out = true; P.gun = 1; P.aim = -0.5; P.stun = 0; const m = this.muzzle(P); FX.smoke(m.x, m.y, 9, 'rgba(120,110,120,0.8)', 11); st.corks.push({ k, x: m.x, y: m.y, vx: P.face * 60, vy: -120, t: 0, loose: true, life: 1.4 }); Sfx.play('qdFoul'); },
  // the train's low bridges: down, or bonk
  ducks(st, dt, press) {
    const D = QD, on = st.def.k === 'train'; for (const P of st.pl) P.duck = approach(P.duck, on && press[P.k].inp.down && P.stun <= 0 ? 1 : 0, dt * 11);
    for (const b of st.beams) {
      if (!b.warn && b.t - st.T < 1.15) { b.warn = true; Sfx.play('qdWarn'); } for (const P of st.pl) { const x = this.beamX(st, b); if (b.hit[P.k] || Math.abs(x - P.x) > 15) continue; if (!b.woosh) { b.woosh = true; Sfx.play('qdWhoosh'); fxShake(0.06); } if (P.duck > 0.55) { continue; } b.hit[P.k] = 1; P.stun = 1.5; this.mood(P, 'dizzy', 1.5); FX.hit(P.x, D.GY - 62, { k: 0.8, col: '#ffffff', dir: 3.14 }); FX.word('Bonk!', P.x, D.GY - 130, '#ffffff', 28); Sfx.play('qdBonk', P.k); rumble(P.k, 0.7, 0.7, 200); }
    }
  },
  beamX(st, b) { const D = QD; return D.CX + D.gap + (b.t - (st.ph === 'wait' ? st.T : st.drawT + (st.ph === 'draw' ? st.T : 1))) * D.beamV; },

  /* ----- Bottles Up ----- */
  toss(st, dt, press) {
    const D = QD, R = (a, b) => a + (b - a) * this.rand(), [rx, ry] = D.ring; for (const P of st.pl) { P.aim = 0.6; P.out = true; }
    st.next -= dt;
    if (st.next <= 0) { // (the first two are easy ones, later they come faster, and two at a time)
      const n = st.made++, u = this.rand(), kind = n < 2 ? 'bottle' : n % 5 === 4 ? 'gold' : u < 0.27 ? 'pie' : u < 0.4 ? 'mug' : 'bottle', up = kind === 'gold' ? R(130, 170) : n < 2 ? 46 : R(34, 120), x0 = rx + (n < 2 ? 0 : R(-130, 130)), y0 = D.GY - 118, v = Math.sqrt(2 * D.g * (y0 - ry + up));
      st.items.push({ id: n, kind, x0, y0, v, tc: (v + Math.sqrt(2 * D.g * up)) / D.g, t: 0, col: Math.floor(R(0, 3.99)), w: R(3, 8) * (this.rand() < 0.5 ? -1 : 1), gone: 0, x: x0, y: y0 }); st.vis.toss = st.t; st.vis.tossX = x0; Sfx.play('qdToss'); st.next = n > 3 && this.rand() < 0.28 ? 0.42 : Math.max(0.95, R(1.35, 1.95) - n * 0.035);
    }
    let inn = null; for (const q of st.items) { if (q.gone) { q.gone += dt; continue; } q.t += dt; q.x = q.x0 + (rx - q.x0) * q.t / q.tc; q.y = q.y0 - q.v * q.t + D.g * q.t * q.t / 2; q.in = Math.hypot(q.x - rx, q.y - ry) < D.ringR; if (q.in && (!inn || q.kind !== 'pie')) inn = q; if (q.y > D.GY - 90 && q.t > 0.5) { q.gone = 0.01; q.low = true; } } st.items = st.items.filter(q => q.gone < 1);
    const act = [0, 1].filter(k => press[k].act && st.pl[k].cool <= 0 && st.pl[k].stun <= 0); if (act.length === 2 && this.rand() < 0.5) act.reverse();
    for (const k of act) {
      const P = st.pl[k], m = this.fire(st, P, { quiet: true }); st.corks.push({ k, x: m.x, y: m.y, x1: rx, y1: ry, line: true, t: 0, life: 0.16 }); if (!inn || inn.gone) { P.cool = D.lock; Sfx.play('qdMiss'); FX.word('Miss', P.x, D.GY - 140, '#ffffff', 20); this.mood(P, 'wow', 0.5); continue; }
      const q = inn; inn.gone = 0.01; inn.by = k;
      if (q.kind === 'pie') { P.pts = Math.max(0, P.pts - 1); P.stun = 1.3; P.pie = st.t; this.mood(P, 'dizzy', 1.3); Sfx.play('qdPie'); FX.splash(P.x, D.GY - 46, 1.3, '#fff2d8'); FX.word('PIE!', P.x, D.GY - 150, '#ffb0c0', 34); FX.shards(q.x, q.y, 8, ['#e8b878', '#c8503f', '#fff2d8'], 200); fxShake(0.12); }
      else { const v = q.kind === 'gold' ? 2 : 1; P.pts += v; st.stat.hits[k]++; FX.hit(q.x, q.y, { k: v * 0.5, col: q.kind === 'gold' ? '#ffd447' : '#e8fbff' }); FX.shards(q.x, q.y, 14 * v, q.kind === 'gold' ? ['#ffd447', '#fff2b0', '#e8a030'] : q.kind === 'mug' ? ['#a8642c', '#fff2d8', '#8a4a20'] : ['#bfeee0', '#5fae7c', '#ffffff'], 300); if (q.kind === 'mug') FX.splash(q.x, q.y, 1, '#a8642c'); Sfx.play('qdGlass'); FX.word('+' + v, q.x, q.y - 50, PCOL[k], 30 + v * 6); this.mood(P, 'happy', 0.8); P.cool = 0.3; if (q.kind === 'gold') Lumen.flash('#ffe08a', 0.3); }
    }
    const [a, b] = st.pl, w = a.pts >= D.bottles || b.pts >= D.bottles ? (a.pts > b.pts ? 0 : 1) : st.rt > 38 && a.pts !== b.pts ? (a.pts > b.pts ? 0 : 1) : -1; if (w >= 0) this.finish(st, w, `${st.pl[w].pts} bottles to ${st.pl[1 - w].pts}!`); else if (st.rt > 60) matchRoundEnd(-1, 'Nobody could win that one!');
  },
  // a round on points ends with the winner popping the other's hat
  finish(st, w, reason) { st.ph = 'fin'; st.T = 0; st.winner = w; st.reason = reason; st.shot = false; const A = st.pl[w]; A.aim = 0; A.out = true; A.cool = 0; A.stun = 0; A.hop = 0; A.duck = 0; this.mood(A, 'fierce', 1); this.mood(st.pl[1 - w], 'scared', 1.5); },
  fin(st, dt) {
    if (st.ph === 'fin') { const w = st.winner, A = st.pl[w], B = st.pl[1 - w]; A.face = w ? -1 : 1; B.face = -A.face; A.aim = 0.04; A.duck = approach(A.duck, 0, dt * 8); B.duck = approach(B.duck, 0, dt * 8); B.y = approach(B.y, 0, dt * 400); A.y = approach(A.y, 0, dt * 400); if (st.T > 0.75 && !st.shot) { st.shot = true; const m = this.fire(st, A); st.corks.push({ k: w, x: m.x, y: m.y, vx: A.face * QD.corkV, vy: 0, t: 0, main: true }); } const c = st.corks.find(q => q.main); if (c) { if (!G.manual) G.slow = 0.35; c.x += c.vx * dt; if ((c.x - B.x) * A.face >= -8) { st.corks.splice(st.corks.indexOf(c), 1); G.slow = 1; this.hatOff(st, 1 - w, A.face); B.stun = 0.8; this.over(st, w); } } return; }
    if (st.ph === 'over' && st.T > 1.1) matchRoundEnd(st.winner, st.reason);
  },

  /* ----- Three Hats ----- */
  hats(st, dt, press) {
    const D = QD, V = Math.min(D.flyMax, D.fly + st.rt * D.flyUp); if (st.rt < 0.75) return; if (!st.drawN) { st.drawN = 1; st.banner = 0; st.flash = 0.8; Sfx.play('qdDraw'); Lumen.flash('#fff2c4', 0.4); }
    for (const P of st.pl) {
      const q = press[P.k], ok = P.stun <= 0; if (P.hop > 0) { P.hop -= dt; const u = 1 - Math.max(0, P.hop) / D.hop; P.y = Math.sin(u * Math.PI) * D.hopH; if (P.hop <= 0) { P.y = 0; P.hop = 0; FX.dust(P.x, D.GY, 0, 3); } } else if (q.jump && ok) { P.hop = D.hop; P.duck = 0; Sfx.play('jump', P.k); }
      P.duck = approach(P.duck, ok && q.inp.down && P.hop <= 0 ? 1 : 0, dt * 12); P.aim = 0; P.out = true;
      if (q.act && ok && P.cool <= 0) { P.cool = D.reload; const low = P.duck > 0.5, m = this.fire(st, P, { quiet: true }); st.corks.push({ k: P.k, x: m.x, y: D.GY - (low ? D.lo : D.hi), low, vx: P.face * V, vy: 0, t: 0, live: true, life: 9 }); }
    }
    st.next -= dt; if (st.rt > 11 && st.next < 0) { const s = this.rand() < 0.5 ? 1 : -1; st.weeds.push({ x: D.CX - s * 640, v: s * (230 + this.rand() * 60), hit: [0, 0], i: st.made++ }); st.next = 5 + this.rand() * 3; }
    for (const w of st.weeds) { w.x += w.v * dt; for (const P of st.pl) if (!w.hit[P.k] && Math.abs(w.x - P.x) < 20) { w.hit[P.k] = 1; if (P.y > 16) continue; P.stun = 0.55; P.duck = 0; this.mood(P, 'dizzy', 0.6); FX.leaves(P.x, D.GY - 26, 14, ['#c8a058', '#a87c3c', '#e8c884']); FX.word('Oof!', P.x, D.GY - 130, '#ffffff', 24); Sfx.play('qdBonk', P.k); } } st.weeds = st.weeds.filter(w => Math.abs(w.x - D.CX) < 700);
    const live = st.corks.filter(c => c.live); for (const c of live) {
      if (!c.live) continue; const x0 = c.x; c.x += c.vx * dt; const lane = c.low ? 'lo' : 'hi';
      if ((x0 - D.CX) * (c.x - D.CX) <= 0 && st.mid[lane] > 0) { st.mid[lane]--; st.mid.shake = 1; this.dead(c); Sfx.play('qdCrate'); FX.shards(D.CX, c.y, 14, ['#c88a50', '#8a5a35', '#e8c08a'], 300); FX.dust(D.CX, D.GY, 0, 6); fxShake(0.1); if (!st.mid[lane]) FX.word('CRASH!', D.CX, c.y - 50, C.gold, 28); continue; }
      const o = live.find(q => q !== c && q.live && q.k !== c.k && q.low === c.low && (c.vx > 0 ? c.x >= q.x && x0 <= q.x + 20 : c.x <= q.x && x0 >= q.x - 20)); if (o) { FX.hit(c.x, c.y, { k: 0.6, col: '#ffe08a' }); FX.word('Clash!', c.x, c.y - 40, C.gold, 26); Sfx.play('qdClash'); this.dead(c); this.dead(o); continue; }
      if (c.low && st.weeds.some(w => Math.abs(w.x - c.x) < 16)) { this.dead(c); FX.leaves(c.x, c.y, 8, ['#c8a058', '#e8c884']); continue; }
      const B = st.pl[1 - c.k]; if ((c.x - B.x) * c.vx >= 0 && (x0 - B.x) * c.vx < 0 && B.inv <= 0) {
        if (c.low ? B.y > 14 : B.duck > 0.5) { FX.word(c.low ? 'Hop!' : 'Whew!', B.x, D.GY - 150, '#ffffff', 20); this.mood(B, 'happy', 0.4); continue; }
        this.dead(c); this.hatOff(st, B.k, Math.sign(c.vx)); st.stat.hats[c.k]++; st.stat.hits[c.k]++; B.stun = 0.5; B.inv = 1.2; B.hop = 0; B.y = 0; this.mood(B, 'wow', 0.8); this.mood(st.pl[c.k], 'happy', 0.8); FX.word(B.hats ? B.hats === 1 ? 'Last hat!' : 'Hat off!' : 'No hats!', B.x, D.GY - 190, C.gold, 30);
        if (B.hats <= 0) { this.over(st, c.k, `With ${st.pl[c.k].hats} hat${st.pl[c.k].hats === 1 ? '' : 's'} to spare!`); return; }
      }
      if (Math.abs(c.x - D.CX) > 640) c.t = 99;
    }
    const [a, b] = st.pl; if (st.rt > 45 && a.hats !== b.hats) { this.over(st, a.hats > b.hats ? 0 : 1, 'More hats!'); } else if (st.rt > 75) matchRoundEnd(-1, 'Too good for each other!');
  },
  dead(c) { c.live = false; c.loose = true; c.vx *= -0.18; c.vy = -220; c.t = 0; c.life = 1; },

  /* ----- Bandit Alley ----- */
  bandits(st, dt, press) {
    const D = QD, R = (a, b) => a + (b - a) * this.rand(); st.next -= dt; const up = st.cuts.filter(c => !c.gone);
    if (st.next <= 0 && up.length < 5) {
      const free = QD_SLOTS.map((_, i) => i).filter(i => i !== st.lastSlot && !st.cuts.some(c => c.slot === i)), slot = free[Math.floor(R(0, free.length - 0.001))], n = st.made++, u = this.rand(), kind = n < 2 ? 'bandit' : n % 6 === 5 ? 'gold' : u < 0.3 ? ['granny', 'sheriff', 'cow'][Math.floor(R(0, 2.99))] : 'bandit';
      st.cuts.push({ id: n, slot, kind, t: 0, life: kind === 'gold' ? 1.25 : R(1.8, 2.5) - Math.min(0.5, st.rt * 0.018), gone: 0 }); st.lastSlot = slot; st.next = Math.max(0.42, R(0.7, 1.05) - st.rt * 0.012); Sfx.play('qdUp');
    }
    for (const c of st.cuts) { c.t += dt; if (c.gone) c.gone += dt; else if (c.t > c.life) { c.gone = 0.01; c.away = true; } } st.cuts = st.cuts.filter(c => c.gone < (c.away ? 0.2 : 0.7));
    const act = []; for (const P of st.pl) {
      const q = press[P.k].inp, ok = P.stun <= 0, wx = ok ? (q.right ? 1 : 0) - (q.left ? 1 : 0) : 0, wy = ok ? (q.down ? 1 : 0) - (q.up || q.jump ? 1 : 0) : 0, n = wx && wy ? 0.75 : 1; P.cvx = approach(P.cvx, wx * D.aimV * n, D.aimA * dt * (wx ? 1 : 1.6)); P.cvy = approach(P.cvy, wy * D.aimV * n * 0.86, D.aimA * dt * (wy ? 1 : 1.6)); P.cx = clamp(P.cx + P.cvx * dt, D.CX - 392, D.CX + 392); P.cy = clamp(P.cy + P.cvy * dt, D.GY - 424, D.GY - 26);
      P.face = P.cx > P.x ? 1 : -1; const dx = Math.abs(P.cx - P.x), dy = D.GY - 34 - P.cy; P.aim = clamp(Math.atan2(dy, Math.max(30, dx)), -0.3, 1.35); P.out = true; if (press[P.k].act && ok && P.cool <= 0) act.push(P.k);
    }
    if (act.length === 2 && this.rand() < 0.5) act.reverse();
    for (const k of act) {
      const P = st.pl[k], m = this.fire(st, P, { quiet: true }); P.cool = D.shot; st.corks.push({ k, x: m.x, y: m.y, x1: P.cx, y1: P.cy, line: true, t: 0, life: 0.14 });
      let c = null, bd = 1e9; for (const q of st.cuts) { if (q.gone || q.t < 0.1) continue; const [x, y] = this.slotAt(q.slot), dx = Math.abs(P.cx - x), dy = Math.abs(P.cy - (y - 44)); if (dx < 38 && dy < 54 && dx + dy < bd) { bd = dx + dy; c = q; } }
      if (!c) { FX.sparks(P.cx, P.cy, 5, '#ffe0a8', null, 0, 170); FX.smoke(P.cx, P.cy, 1, 'rgba(230,200,160,0.7)', 6); Sfx.play('qdMiss'); continue; } c.gone = 0.01; c.by = k; c.dir = P.face; const [x, y] = this.slotAt(c.slot);
      if (QD_FRIENDS[c.kind]) { P.pts = Math.max(0, P.pts - 1); P.stun = 0.8; st.stat.fouls[k]++; this.mood(P, 'sad', 1); Sfx.play('qdSorry'); FX.word(QD_FRIENDS[c.kind], x, y - 110, '#ffb0c0', 28); }
      else { const v = c.kind === 'gold' ? 2 : 1; P.pts += v; st.stat.hits[k]++; Sfx.play('qdBoard'); FX.hit(P.cx, P.cy, { k: 0.4 * v, col: PCOL[k] }); FX.shards(x, y - 40, 8 * v, v > 1 ? ['#ffd447', '#fff2b0'] : ['#e8d0a0', '#c8503f', '#a87c4c'], 240); FX.word('+' + v, x, y - 104, PCOL[k], 28 + v * 6); this.mood(P, 'happy', 0.6); }
    }
    const [a, b] = st.pl, w = a.pts >= D.bandits || b.pts >= D.bandits ? (a.pts > b.pts ? 0 : 1) : st.rt > 36 && a.pts !== b.pts ? (a.pts > b.pts ? 0 : 1) : -1; if (w >= 0) { st.cuts.forEach(c => { if (!c.gone) { c.gone = 0.01; c.away = true; } }); this.finish(st, w, `${st.pl[w].pts} bandits to ${st.pl[1 - w].pts}!`); } else if (st.rt > 60) matchRoundEnd(-1, 'The bandits got away!');
  },
  slotAt(i) { const s = QD_SLOTS[i]; return [QD.CX + s[0], QD.GY + s[1]]; },

  tiebreak() { const b = G.mst.stat.best; return Math.abs(b[0] - b[1]) > 1e-4 && (isFinite(b[0]) || isFinite(b[1])) ? { winner: b[0] < b[1] ? 0 : 1, reason: 'The fastest draw so far wins it!' } : -1; },
  stats() {
    const st = G.mst, s = st.stat, ms = v => (isFinite(v) ? String(Math.round(v * 1000)) : '–'), avg = a => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : Infinity), b = s.best;
    const out = [{ label: 'Best draw (ms)', values: b.map(ms) }, { label: 'Average draw (ms)', values: s.react.map(a => ms(avg(a))) }, { label: 'Hits', values: s.hits.slice() }, { label: 'Too early, or at friends', values: s.fouls.slice() }];
    if (isFinite(b[0]) || isFinite(b[1])) out.push(Math.round(b[0] * 1000) === Math.round(b[1] * 1000) ? 'Fastest draw of the match: both, ' + qdMs(b[0]) + '!' : 'Fastest draw of the match: ' + NAMES[b[0] < b[1] ? 0 : 1] + ', ' + qdMs(Math.min(b[0], b[1])) + '!');
    if (st.newRecord) out.push('New Gulch record: ' + st.newRecord.ms + ' ms by ' + NAMES[st.newRecord.k] + '!'); else if (st.record) out.push('Gulch record: ' + st.record.ms + ' ms.'); return out;
  },
  camera(st, dt, snap) {
    const D = QD, k = st.def.kind, ph = st.ph, main = st.corks.find(c => c.main); let x = D.CX, y = D.GY - 138, z = 1.28, r = 2.6;
    if (ph === 'set') { const m = G.match, u = m && m.phase === 'count' ? 0.3 + m.t / (MATCH.beat * 3) * 0.7 : m && m.phase === 'ready' ? m.t / MATCH.ready * 0.3 : 0, e = qdEase(u); z = 0.66 + (k === 'duel' ? 0.94 : 0.5) * e; y = D.GY - 180 + 70 * e; if (k === 'toss' || k === 'bandits') y -= 60 * e; x += Math.sin(st.t * 0.5) * 30 * (1 - e); r = 5; }
    else if (ph === 'pace') { z = 1.34; } else if (ph === 'wait') { z = 1.24 + Math.min(0.2, st.T * 0.032); if (st.def.k === 'midnight') { z = 1.04 + Math.min(0.14, st.T * 0.014); y = D.GY - 170; } if (st.def.k === 'train') { z = 1.18; x += 40; } }
    else if (ph === 'draw') { z = 1.4; r = 6; } else if (main) { x = clamp(main.x, D.CX - 230, D.CX + 230); y = D.GY - 80; z = 1.95; r = 13; } else if (ph === 'clash') { z = 1.8; y = D.GY - 90; r = 9; }
    else if ((ph === 'hit' || ph === 'foul') && st.T < 0.75) { x = st.pl[1 - st.first].x; y = D.GY - 104; z = 1.8; r = 10; } else if (ph === 'over') { x = st.pl[st.winner].x + (st.winner ? -90 : 90); y = D.GY - 96; z = 1.62; r = 4; }
    else if (k === 'toss') { z = 1.2; y = D.GY - 172; } else if (k === 'bandits') { z = 1.01; y = D.GY - 226; } else if (k === 'hats') { z = 1.2; y = D.GY - 140; }
    if (snap) { Cam.cx = x; Cam.cy = y; Cam._z = z; } else { Cam.cx += (x - Cam.cx) * Math.min(1, dt * r); Cam.cy += (y - Cam.cy) * Math.min(1, dt * r); Cam._z += (z - Cam._z) * Math.min(1, dt * r); }
    Cam.box = { x: 0, y: 0, w: D.W, h: D.H }; Cam.place();
  },
};
