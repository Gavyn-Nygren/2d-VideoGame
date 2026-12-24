/* Pip & Bo - 18-4 Plank Duel (rebuilt Dec 2026, versus, best of 5): a sword fight all over a sinking treasure ship while
   the two pirate ships of Pip and Bo shoot at it from both sides. Gavyn's rule is the heart of it: swing high or low,
   block by guarding the same height, every bonk pushes the other back, and off the end is a splash.
     stand = high guard, hold ▼ = low guard. A swing comes down at the height you hold; you can still change your mind
     early in the wind-up. Blocked: the swinger wobbles, the blocker's next swing is a quick one.
     hop    over a low swing, or right over the other's head to get out of a corner. A swing in the air chops down.
     lunge  hold the swing to charge, let go to dash. A big push; blocked, the lunger is open for a moment.
     lock   two swings at the same height at the same moment: the swords lock, tap the swing to shove the other away.
     edge   the first time you are pushed off you catch the edge (hop to climb back, a low swing knocks you off).
   Every round is another place, higher up as the ship goes down: a plank lashed across the longboat, which rolls under it
   while sharks bite it shorter; the deck between two holes, with a wall of guns at each end (hop the low balls, duck the
   high ones, bat them back into the gun); the cargo floor that swings from the main yard; the cabin roof, where the fire
   below throws powder kegs up through the hatch; and the topsail yard in a thunderstorm, all that is left above the sea. After 40 s the swords turn gold and one bonk sends you flying, so a round always ends.
   ownStep: both duellists are this file's own (st.q). They move along the platform st.P: u = px from its middle,
   h = px above it; pduelPos turns that into a spot in the world. Random numbers of the rules come from MODES.plankduel.rand.
   Its picture is in plank-duel-art.js. Every global is prefixed pduel / PDUEL. */
'use strict';

const PDUEL = { W: 3900, H: 2400, S: 2, g: 1700, jump: 610, walk: 240, low: 95, acc: 2000, wind: 0.34, quick: 0.19, reach: 114, dashV: 650, dashT: 0.27, charge: 0.24, stun: 0.42, gold: 40 };
const PDUEL_PLACES = {
  plank: { name: 'The Shark Plank', sub: 'Every bite makes it shorter', x: 690, y: 1950, E: 300, sea: 2070, look: 'noon' },
  deck: { name: 'Cannon Alley', sub: 'Hop the low ones, duck the high ones', x: 1800, y: 1640, E: 345, sea: 2050, look: 'gold' },
  swing: { name: 'The Cargo Swing', sub: 'It swings further and further', x: 1770, y: 1400, E: 236, sea: 1540, look: 'dusk', top: 1110 },
  kegs: { name: 'Hot Kegs', sub: 'Bat them over before they blow', x: 2588, y: 1330, E: 300, sea: 1436, look: 'fire' },
  mast: { name: 'The Last Mast', sub: 'She is going down!', x: 2060, y: 520, E: 300, sea: 656, look: 'storm' },
};
const PDUEL_ORDER = ['plank', 'deck', 'swing', 'kegs', 'mast'];

/* ---------- sound ---------- */
Object.assign(Sfx.extra, {
  pduelWind(p) { this.noise(0.16, { f: 500 * p, to: 1500 * p, vol: 0.035 }); }, pduelSwish(p) { this.noise(0.13, { f: 2600 * p, to: 700, vol: 0.085 }); }, pduelBonk(p) { this.tone(240 * p, 0.13, 'triangle', 0.13, 90); this.noise(0.09, { f: 1300, to: 300, vol: 0.13 }); }, pduelThwack(p) { this.tone(180 * p, 0.24, 'sine', 0.2, 52); this.noise(0.2, { f: 2000, to: 180, vol: 0.2 }); },
  pduelClack(p) { this.tone(1500 * p, 0.05, 'square', 0.045, 900); this.tone(2300 * p, 0.12, 'triangle', 0.05, 1900); this.noise(0.05, { f: 4000, to: 2000, vol: 0.09 }); }, pduelLock() { [1900, 2500, 3100].forEach((f, i) => this.tone(f, 0.22, 'triangle', 0.035, f * 0.96, i * 0.02)); }, pduelGrind(p) { this.tone(1300 * p, 0.05, 'sawtooth', 0.02, 1700); this.noise(0.04, { f: 5200, to: 3600, vol: 0.05 }); },
  pduelHop(p) { this.tone(260 * p, 0.16, 'sine', 0.06, 520 * p); }, pduelLand() { this.noise(0.08, { f: 380, to: 120, vol: 0.09 }); }, pduelCharge(p) { this.tone(220 * p, 0.3, 'sine', 0.05, 620 * p); }, pduelDash(p) { this.noise(0.26, { f: 600, to: 3400, vol: 0.11 }); this.tone(300 * p, 0.2, 'sawtooth', 0.03, 800 * p); }, pduelGrab(p) { this.tone(420 * p, 0.09, 'triangle', 0.07, 300 * p); this.noise(0.1, { f: 900, to: 400, vol: 0.08 }); }, pduelWhoa(p) { this.tone(720 * p, 0.7, 'triangle', 0.06, 170 * p); },
  pduelSplash() { this.noise(0.6, { f: 1400, to: 200, vol: 0.2 }); this.tone(190, 0.3, 'sine', 0.1, 50); }, pduelCrash() { this.noise(0.4, { f: 1700, to: 140, vol: 0.2 }); for (let i = 0; i < 5; i++) this.tone(300 - i * 34, 0.07, 'square', 0.035, 120, i * 0.06); }, pduelChomp() { this.tone(150, 0.1, 'square', 0.08, 60); this.noise(0.1, { f: 2600, to: 500, vol: 0.17 }); this.noise(0.24, { f: 900, to: 200, vol: 0.12 }); }, pduelPtoo() { this.tone(200, 0.18, 'sine', 0.12, 700); },
  pduelCannon() { this.tone(70, 0.5, 'sine', 0.26, 32); this.noise(0.4, { f: 900, to: 80, vol: 0.22 }); }, pduelWhistle(p) { this.tone(1500 * p, 0.8, 'sine', 0.035, 700 * p); }, pduelBat(p) { this.tone(520 * p, 0.12, 'square', 0.06, 1200 * p); this.noise(0.08, { f: 2400, to: 700, vol: 0.14 }); }, pduelBoom() { this.tone(58, 0.8, 'sine', 0.32, 26); this.noise(0.7, { f: 1400, to: 60, vol: 0.32 }); }, pduelFuse() { this.noise(0.3, { f: 6000, to: 4800, vol: 0.03 }); },
  pduelThunder() { this.noise(0.12, { f: 6000, to: 1200, vol: 0.24 }); this.noise(1.6, { f: 400, to: 60, vol: 0.24 }); this.tone(50, 1.2, 'sine', 0.2, 30); }, pduelCreak() { this.tone(150, 0.3, 'sawtooth', 0.02, 95); this.tone(210, 0.2, 'sawtooth', 0.014, 140, 0.16); }, pduelSquawk() { [900, 1250, 820].forEach((f, i) => this.tone(f, 0.08, 'square', 0.028, f * 1.25, i * 0.08)); }, pduelGold() { [523, 659, 784, 1046].forEach((f, i) => this.tone(f, 0.16, 'triangle', 0.06, null, i * 0.07)); },
});
SONGS.boarding = {
  bpm: 148, vol: 0.20, root: 45, scale: 'minor', swing: 0, form: ['A', 'B', 'A2', 'B', 'C', 'A2'],
  inst: { lead: 'brass', bass: 'bass', arp: 'pizz', comp: 'strings' }, oct: { lead: 1 },
  bass: '0 . 0 4 0 . 4 2', comp: 'x . . x . . x .', arp: '0 2 4 2 5 4 2 4',
  drums: { k: 'x..x..x.x..x..x.', s: '....x.......x.xx', z: 'x.x.x.x.x.x.x.x.', D: 'x.....x...x.....' },
  sec: {
    A: { ch: [0, 5, 6, 0], lead: ['0 . 0 2 4 - 4 2', '5 - 4 2 4 - - .', '6 . 6 5 4 - 2 1', '0 - 2 1 0 - - .'] },
    A2: { ch: [0, 5, 6, 0], lead: ['7 . 7 9 11 - 11 9', '12 - 11 9 11 - - .', '10 . 9 8 6 - 8 10', '9 - 8 6 7 - - .'] },
    B: { ch: [3, 0, 3, 4], lead: ['7 5 3 5 7 - 5 -', '4 2 0 2 4 - 2 -', '7 5 3 5 7 - 9 -', '8 - 6 - 4 - - .'], drums: { k: 'x...x...x...x...', s: '..x...x...x...x.', z: 'xxxxxxxxxxxxxxxx' } },
    C: { ch: [5, 6, 0, 4], lead: ['9 - 7 - 5 - 7 -', '10 - 8 - 6 - 8 -', '11 - 9 7 4 - 7 -', '8 . 8 9 8 6 4 .'], drums: { k: 'x.......x.......', D: 'x..x..x.x..x..xx', s: '............x.xx' } },
  },
};

(() => { // the level's own entry (js/levels/level-list.js keeps only its name)
  const LV = LEVELS.find(l => l.name === 'Plank Duel'); if (!LV) return;
  Object.assign(LV, {
    kind: 'versus', mode: 'plankduel', ownStep: true, big: true, match: { bestOf: 5 }, music: 'boarding',
    cam: { zoom: 1.3, min: 0.7, look: 0, pad: [100, 100] }, act: { label: 'swing' }, theme: { scene: 'pdNoon', stoneLook: 'none', life: '', motes: '' }, loadScene: 'pdNoon',
    legend: { pip: '<kbd>A</kbd><kbd>D</kbd> step <kbd>W</kbd> hop <kbd>S</kbd> guard low', bo: '<kbd>←</kbd><kbd>→</kbd> step <kbd>↑</kbd> hop <kbd>↓</kbd> guard low', pad: 'stick ◀ ▶ step, <span data-glyph="a"></span> hop, down guards low,' },
    tip: 'Swing high, or hold ▼ to swing low. Guard the same height to block. Bonk them off the end!',
    howTo: ['Hold swing to charge a lunge, then let go.'],
    switches: {}, signs: [], map: Array.from({ length: PDUEL.H / 30 }, (_, y) => (y === 60 ? '.'.repeat(18) + '1....2'.padEnd(PDUEL.W / 30 - 18, '.') : '.'.repeat(PDUEL.W / 30))),
  });
})();

/* ---------- the rules ---------- */
const pduelR = (a, b) => a + (b - a) * MODES.plankduel.rand(), pduelP = k => (k ? 0.84 : 1.12);
function pduelPos(st, u, h) { const P = st.P, c = Math.cos(P.a), s = Math.sin(P.a); return [P.x + u * c + h * s, P.y + u * s - h * c]; }
function pduelNew(k, saves) { return { k, u: k ? 105 : -105, h: 0, v: 0, vh: 0, s: 'stand', face: k ? -1 : 1, low: false, sw: null, stun: 0, wob: 0, safe: 0, rip: 0, hits: 0, bonks: 0, saves, boots: saves > 1, knock: false, t: 0, sa: -1.15, hx: 13, hy: -15, sq: 0, arc: null, x: 0, y: 0, mood: 0, ph: 0 }; }
function pduelPlace(key) {
  const D = PDUEL_PLACES[key], P = { key, D, x: D.x, y: D.y, a: 0, va: 0, E: D.E, t: 0, balls: [], kegs: [], bolts: [], mute: [0, 0], bite: null, next: 0, sw: 0 };
  P.next = key === 'plank' ? 6 : key === 'deck' ? 2.4 : key === 'kegs' ? 1.4 : key === 'mast' ? 4 : 0; return P;
}
const pduelFree = q => q.s === 'stand' && q.stun <= 0 && q.wob <= 0, pduelWord = (st, q, w, col = '#fff6e2', size = 22, up = 88) => { const [x, y] = pduelPos(st, q.u, q.h + up); FX.word(w, x, y, col, size); };
// one bonk: o flies off the way d
function pduelBonk(st, q, o, d, pow, o2 = {}) {
  const gold = st.gold ? 1.8 : 1; o.v = d * (pow + 24 * Math.min(o.hits, 8)) * gold * (o.boots ? 0.84 : 1); o.vh = (o2.up || 190) * (st.gold ? 1.3 : 1); o.h = Math.max(o.h, 0.1); o.stun = o2.stun || PDUEL.stun; o.sw = null; o.low = false; o.hits++; o.knock = true; o.sq = 0.7; const big = pow > 380 || st.gold;
  if (q) { q.bonks++; st.stat.bonks[q.k]++; q.mood = 1; } const [x, y] = pduelPos(st, o.u - d * 14, o.h + (o2.lo ? 16 : 46)); FX.hit(x, y, { col: '#fff0b0' }); FX.sparks(x, y, big ? 16 : 8, q ? PCOL[q.k] : '#ffd76a', d > 0 ? -0.5 : 3.6, 1.1, 340); hitStop(big ? 0.09 : 0.05); Cam.punch(big ? 0.05 : 0.02); Cam.kick(d * (big ? 9 : 5), 0); Sfx.play(big ? 'pduelThwack' : 'pduelBonk', pduelP(o.k)); rumble(o.k, 0.4, 0.5, 130); pduelWord(st, o, o2.word || (big ? 'THWACK!' : 'Bonk!'), big ? C.gold : '#ffffff', big ? 30 : 23);
}
// q's sword meets o; true when it touched something
function pduelMeet(st, q, o, sw) {
  const K = PDUEL, d = Math.sign(o.u - q.u) || q.face, dist = Math.abs(o.u - q.u), kind = sw.kind; if (o.s === 'fall' || dist > (kind === 'dash' ? 74 : K.reach) || Math.sign(o.u - q.u) === -q.face && dist > 20) return false;
  if (o.s === 'hang') { if (sw.h !== 'lo' && kind !== 'air' || o.t < 0.3) return false; o.s = 'fall'; pduelFall(st, o, d * 120, -160); q.bonks++; st.stat.bonks[q.k]++; pduelWord(st, o, 'Let go!', C.gold, 24); Sfx.play('pduelBonk', pduelP(o.k)); hitStop(0.05); return true; }
  if (o.safe > 0) return false; if (kind === 'air' && Math.abs(q.h - o.h) > 100) return false;
  if (o.h > 20 && sw.h === 'lo') { if (!sw.miss) { sw.miss = 1; pduelWord(st, o, 'Hop!', '#d9ff9a', 21); st.stat.hops[o.k]++; } return false; } if (o.h > 122) return false;
  const e = o.sw, soon = e && !e.done && (e.s === 'hit' || e.s === 'dash' || e.s === 'wind' && e.w - e.t < 0.085);
  if (soon && kind !== 'air' && e.kind !== 'air' && e.h === sw.h) { // the swords lock
    st.lock = { t: 0, s: 0, h: sw.h, n: [0, 0] }; st.stat.locks++; for (const m of [q, o]) { m.sw = null; m.v = 0; m.face = Math.sign((m === q ? o.u - q.u : q.u - o.u)) || m.face; } Sfx.play('pduelLock'); hitStop(0.08); fxShake(0.15); const c = (q.u + o.u) / 2; q.u = c - d * 47; o.u = c + d * 47; const [x, y] = pduelPos(st, c, sw.h === 'hi' ? 52 : 24); FX.sparks(x, y, 18, '#fff3b0', null, 0.7, 300); FX.flash(x, y, 60); pduelSay(st, 'Swords locked!'); return true;
  }
  const guard = o.h <= 0 && pduelFree(o) && !o.sw ? (o.low ? 'lo' : 'hi') : null, [x, y] = pduelPos(st, (q.u + o.u) / 2 + d * 14, (sw.h === 'hi' ? 48 : 20) + (o.h + q.h) / 2);
  if (guard === sw.h) { // blocked
    q.v = -d * (kind === 'dash' ? 260 : 170); q.wob = kind === 'dash' ? 0.85 : 0.3; q.sw = null; o.v = d * (kind === 'dash' ? 190 : 110); o.rip = 0.6; o.fl = 0.3; st.stat.blocks[o.k]++; FX.sparks(x, y, 12, '#ffffff', d > 0 ? 3.4 : -0.3, 0.9, 300); FX.ring(x, y, 34, '#ffffff', 4, 0.24); Sfx.play('pduelClack', pduelP(o.k)); hitStop(0.04); rumble(o.k, 0.15, 0.25, 70); rumble(q.k, 0.2, 0.2, 90); pduelWord(st, o, kind === 'dash' ? 'Big block!' : 'Clang!', '#bfe9ff', kind === 'dash' ? 26 : 21); return true;
  }
  if (soon && e.h !== sw.h) { o.sw.done = true; pduelBonk(st, o, q, -d, 250); } // both land at once
  pduelBonk(st, q, o, d, kind === 'dash' ? 400 : kind === 'air' ? 270 : 255, { up: kind === 'dash' ? 270 : 190, stun: kind === 'dash' ? 0.6 : 0, lo: sw.h === 'lo' }); return true;
}
function pduelFall(st, q, vx, vy) { q.s = 'fall'; q.t = 0; q.sw = null; q.fx = vx; q.fy = vy; [q.x, q.y] = pduelPos(st, q.u, q.h); q.rot = 0; q.down = 0; if (st.P.key === 'deck') q.fx = (st.P.x + Math.sign(q.u) * (st.P.E + 58) - q.x) / 0.34; if (st.lock) st.lock = null; Sfx.play('pduelWhoa', pduelP(q.k)); if (st.lost < 0) { st.lost = q.k; st.lostT = 0; } }
function pduelSay(st, w) { st.polly.say = w; st.polly.t = 0; Sfx.play('pduelSquawk'); }
function pduelMan(st, q, o, inp, dt, live) {
  const K = PDUEL, P = st.P; q.t += dt; for (const k of ['stun', 'wob', 'safe', 'rip', 'fl', 'sq', 'mood']) q[k] = Math.max(0, (q[k] || 0) - dt * (k === 'sq' ? 3 : 1));
  if (q.s === 'fall') { q.fy += 1500 * dt; q.x += q.fx * dt; if (st.P.key === 'deck' && q.t > 0.34) q.fx = 0; q.y += q.fy * dt; q.rot += dt * (q.k ? -7 : 7); const hole = P.key === 'deck', fl = hole ? P.y + 250 : st.sea; if (!q.down && q.y > fl) { q.down = 1; q.t = 0; st.wet = { k: q.k, x: q.x, t: 0, hole }; Cam.kick(0, 8); if (hole) { Sfx.play('pduelCrash'); FX.smoke(q.x, P.y + 10, 16, 'rgba(224,210,184,0.9)', 20); FX.shards(q.x, P.y, 14, ['#c98a58', '#e8b078', '#8a5230'], 330); } else { Sfx.play('pduelSplash'); FX.splash(q.x, st.sea, 3.4);  } } return; }
  if (q.s === 'hang') { q.u = q.side * P.E; q.h = -30; if (live && (inp.hop || inp.up && q.t > 0.4) && q.t > 0.22) { q.s = 'stand'; q.h = 1; q.vh = 470; q.v = -q.side * 165; q.safe = 0.6; q.knock = false; q.t = 0; Sfx.play('pduelHop', pduelP(q.k)); pduelWord(st, q, 'Phew!', '#d9ff9a', 23); } else if (live && q.t > 2.6) pduelFall(st, q, q.side * 60, 0); return; }
  const gnd = q.h <= 0 && q.vh <= 0, free = pduelFree(q); if (st.lock) return;
  if (free && gnd) q.low = inp.down; if (!gnd) q.low = false; const sw = q.sw; if (free && (!sw || sw.s === 'wind' || sw.s === 'charge') && Math.abs(o.u - q.u) > 6 && o.s !== 'fall') q.face = Math.sign(o.u - q.u);
  if (inp.act && free && !sw) { q.sw = gnd ? { s: 'wind', t: 0, w: q.rip > 0 ? K.quick : K.wind, h: q.low ? 'lo' : 'hi', kind: '' } : { s: 'wind', t: 0, w: 0.1, h: 'hi', kind: 'air' }; q.rip = 0; Sfx.play('pduelWind', pduelP(q.k)); }
  if (sw) {
    sw.t += dt; if (sw.s === 'wind' && sw.kind === '' && sw.w - sw.t > 0.15) sw.h = q.low ? 'lo' : 'hi';
    if (sw.s === 'wind' && sw.t >= sw.w) { if (inp.hold && sw.kind === '' && sw.w === K.wind) { sw.s = 'charge'; sw.t = 0; Sfx.play('pduelCharge', pduelP(q.k)); } else { sw.s = 'hit'; sw.t = 0; Sfx.play('pduelSwish', pduelP(q.k)); } }
    else if (sw.s === 'charge') { sw.h = q.low ? 'lo' : 'hi'; if (!inp.hold || sw.t > 1.6) { if (sw.t >= K.charge) { sw.s = 'dash'; sw.t = 0; sw.kind = 'dash'; q.v = q.face * K.dashV; Sfx.play('pduelDash', pduelP(q.k)); FX.dust(q.x, q.y, -q.face, 9); } else { sw.s = 'hit'; sw.t = 0; Sfx.play('pduelSwish', pduelP(q.k)); } } }
    else if (sw.s === 'hit') { if (!sw.done && pduelMeet(st, q, o, sw)) sw.done = true; if (q.sw === sw && sw.t > 0.1) { sw.s = 'rec'; sw.rec = sw.done ? 0.14 : 0.27; sw.t = 0; } }
    else if (sw.s === 'dash') { if (!sw.done && pduelMeet(st, q, o, sw)) sw.done = true; if (q.sw === sw && (sw.t > K.dashT || sw.done)) { sw.s = 'rec'; sw.rec = sw.done ? 0.2 : 0.5; sw.t = 0; q.v *= 0.3; } }
    else if (sw.s === 'rec' && sw.t > sw.rec) q.sw = null;
  }
  // steps
  const s = q.sw && q.sw.s, d = live && q.stun <= 0 && q.wob <= 0 ? (inp.right ? 1 : 0) - (inp.left ? 1 : 0) : 0, top = K.walk * (q.low ? K.low / K.walk : 1) * (s === 'wind' || s === 'charge' ? 0.4 : s === 'rec' ? 0.55 : 1), slope = Math.sin(P.a) * (P.key === 'plank' ? 260 : 640);
  if (gnd) { if (q.knock && Math.abs(q.v) < 130) q.knock = false; if (s === 'dash') { /* keeps its speed */ } else if (q.stun > 0 || q.wob > 0 || q.knock) q.v -= Math.sign(q.v) * Math.min(Math.abs(q.v), 1000 * dt); else { const to = d * top + slope * 0.6; q.v += clamp(to - q.v, -K.acc * dt, K.acc * dt); } q.v += slope * dt; if (inp.hop && free && (!q.sw || s === 'rec')) { q.vh = K.jump; q.h = 0.1; q.sw = null; q.hopT = 0; Sfx.play('pduelHop', pduelP(q.k)); } }
  else if (q.stun <= 0) q.v += clamp(d * K.walk * 1.08 - q.v, -1100 * dt, 1100 * dt);
  const u0 = q.u; q.u += q.v * dt; if (q.h > 0 || q.vh > 0) { q.vh -= K.g * dt; q.h += q.vh * dt; if (q.h <= 0 && Math.abs(q.u) <= P.E + 8) { q.h = 0; if (q.vh < -200) { q.sq = 0.5; Sfx.play('pduelLand'); FX.dust(q.x, pduelPos(st, q.u, 0)[1], 0, 4); } q.vh = 0; } }
  // the end of the platform: you never walk off by yourself
  if (q.h <= 0) { const L = P.E - 5; if (!q.knock && Math.abs(q.u) > L && Math.abs(u0) <= L + 30) { q.u = Math.sign(q.u) * L; if (q.v * q.u > 0) q.v = 0; q.h = 0; q.vh = 0; } if (Math.abs(q.u) > P.E + 8) { q.side = Math.sign(q.u); if (q.saves > 0 && q.h > -70 && !st.gold && live) { q.saves--; q.s = 'hang'; q.t = 0; q.h = -30; q.vh = 0; q.v = 0; q.sw = null; q.stun = 0; Sfx.play('pduelGrab', pduelP(q.k)); st.stat.saves[q.k]++; pduelWord(st, q, 'Hang on!', '#ffd98a', 24, 100); FX.dust(q.x, q.y, 0, 6); } else if (q.h <= 0 && live) pduelFall(st, q, q.side * clamp(Math.abs(q.v), 90, 420), -60); else if (!live) { q.u = clamp(q.u, -L, L); q.h = 0; } } }
}
function pduelApart(st) { // they cannot walk through each other, but hop over
  const [a, b] = st.q; if (a.s !== 'stand' || b.s !== 'stand') return; const dx = b.u - a.u, dh = Math.abs(a.h - b.h), m = 46; if (Math.abs(dx) >= m || dh > 50) return;
  if (dh > 26) { const t = a.h > b.h ? a : b, w = t === a ? b : a; if (t.vh < 0 && t.stun <= 0) { t.vh = 430; t.v = (Math.sign(t.v) || t.face) * 250; w.sq = 0.6; Sfx.play('pduelHop', pduelP(t.k)); pduelWord(st, w, 'Boing!', '#ffd98a', 20, 64); } return; }
  const s = Math.sign(dx) || 1, o = (m - Math.abs(dx)) / 2; a.u -= s * o; b.u += s * o; if ((b.v - a.v) * s < 0 && !a.knock && !b.knock) { const v = (a.v + b.v) / 2 * 0.2; a.v = b.v = v; }
}
// what each place does to them
function pduelHazard(st, dt) {
  const P = st.P, Q = st.q, M = MODES.plankduel; P.t += dt; const [a, b] = Q, load = (a.s === 'fall' ? 0 : a.u) + (b.s === 'fall' ? 0 : b.u);
  if (P.key === 'plank') {
    const to = clamp(load / 600 * 0.17, -0.12, 0.12) + Math.sin(st.t * 1.3) * 0.02; P.va += ((to - P.a) * 26 - P.va * 5) * dt; P.a += P.va * dt; P.y = P.D.y + Math.sin(st.t * 1.7) * 5;
    if (!P.bite && P.t > P.next && P.E > 135) { P.bite = { t: 0 }; pduelSay(st, 'Mind the ends!'); }
    if (P.bite) { const B = P.bite; B.t += dt; if (B.t > 1.7 && !B.done) { B.done = 1; const E0 = P.E; P.E = Math.max(130, P.E - 46); Sfx.play('pduelChomp'); fxShake(0.26); Cam.kick(0, -7); for (const s of [-1, 1]) { const [x, y] = pduelPos(st, s * (P.E + 20), 0); FX.shards(x, y, 14, ['#d9a066', '#8a5230', '#f0c890'], 340); FX.splash(x, st.sea, 1.6); } for (const q of Q) if (q.s !== 'fall' && Math.abs(q.u) > P.E - 16 && q.h < 60) { const s = Math.sign(q.u); if (q.s === 'hang') { q.s = 'stand'; q.h = 2; } q.u = s * (P.E - 18); pduelBonk(st, null, q, -s, 170, { up: 520, stun: 0.5, word: 'CHOMP!' }); q.knock = false; } P.E0 = E0; } if (B.t > 2.5) { P.bite = null; P.next = P.t + 4.2; } }
  } else if (P.key === 'deck') {
    P.mute = P.mute.map(v => Math.max(0, v - dt)); if (P.t > P.next) { const fast = clamp(P.t / 34, 0, 1), d = P.mute[0] > 0 ? -1 : P.mute[1] > 0 ? 1 : M.rand() < 0.5 ? 1 : -1, h = M.rand() < 0.5 ? 'hi' : 'lo'; P.balls.push({ d, h, t: 0, wait: 1.15 - 0.3 * fast, u: -d * 440, v: d * (800 + 260 * fast), hit: [0, 0], y: h === 'hi' ? 68 : 17 }); P.next = P.t + pduelR(3.1, 3.9) - 1.5 * fast; Sfx.play('pduelFuse'); }
    for (const B of P.balls) { B.t += dt; if (B.t < B.wait) continue; if (!B.shot) { B.shot = 1; const g = B.d > 0 ? 0 : 1; st.gun[g] = 1; st.gunH[g] = B.h; Sfx.play('pduelCannon'); Sfx.play('pduelWhistle', B.h === 'hi' ? 1.2 : 0.8); Cam.kick(B.d * 5, 0); }
      B.u += B.v * dt; if (Math.abs(B.u) > 474 && B.u * B.v > 0) { // into the wall at the other end; one that was batted back silences the gun it came from
        B.off = 1; const g = B.v > 0 ? 1 : 0, x = P.x + B.u, y = P.y - B.y; FX.shards(x, y, 9, ['#c98a58', '#8a5230', '#5c6266'], 280); FX.smoke(x, y, 7, 'rgba(200,190,178,0.8)', 18); Sfx.play('pduelCrash'); if (B.by !== undefined && g === (B.d > 0 ? 0 : 1)) { P.mute[g] = 5; P.balls.forEach(q => { if (q.t < q.wait && q.d === B.d) q.off = 1; }); pduelSay(st, 'Good shot!'); } continue; } for (const q of Q) { if (B.hit[q.k] || q.s !== 'stand') continue; const du = q.u - B.u, s = Math.sign(B.v); if (q.sw && (q.sw.s === 'hit' || q.sw.s === 'dash') && q.sw.h === B.h && du * s > 0 && du * s < 92 && q.face === -s) { B.v = -B.v * 1.12; B.hit = [0, 0]; B.hit[q.k] = 1; B.by = q.k; st.stat.bats[q.k]++; const [x, y] = pduelPos(st, B.u, B.y); FX.hit(x, y, { col: '#ffffff' }); Sfx.play('pduelBat', pduelP(q.k)); hitStop(0.05); pduelWord(st, q, 'Smash!', C.gold, 27); continue; }
      if (Math.abs(du) < 34 && q.safe <= 0) { const y0 = q.h, y1 = q.h + (q.low ? 42 : 62); if (B.y + 15 > y0 && B.y - 15 < y1) { B.hit[q.k] = 1; pduelBonk(st, B.by === undefined ? null : Q[B.by], q, s, 300, { word: 'BOOF!', up: 230 }); } else if (!B['ok' + q.k] && du * s < 6) { B['ok' + q.k] = 1; if (q.k === 0 || !Q[0].h) pduelWord(st, q, B.h === 'hi' ? 'Duck!' : 'Hop!', '#d9ff9a', 20); } } } }
    P.balls = P.balls.filter(B => !B.off);
  } else if (P.key === 'swing') {
    const amp = 0.14 + 0.42 * clamp(P.t / 30, 0, 1); P.sw += dt * 1.75; const w = Math.sin(P.sw) * amp, L = P.D.y - P.D.top; P.x = P.D.x + Math.sin(w) * L; P.y = P.D.top + Math.cos(w) * L; const to = -w * 0.45 + load / 600 * 0.08; P.a += (to - P.a) * Math.min(1, dt * 7); if (Math.floor(P.sw / 3.14159) !== P.swN) { P.swN = Math.floor(P.sw / 3.14159); Sfx.play('pduelCreak'); }
  } else if (P.key === 'kegs') {
    if (P.t > P.next && P.kegs.length < 2) { P.kegs.push({ u: pduelR(-30, 30), h: 10, v: pduelR(-70, 70), vh: 620, f: 4.2 - clamp(P.t / 40, 0, 1), a: 0, by: -1 }); P.next = P.t + pduelR(3.4, 4.4) - clamp(P.t / 30, 0, 1.4); Sfx.play('pduelHop', 0.7); st.lid = 0.5; }
    for (const B of P.kegs) { B.f -= dt; B.fz = (B.fz || 0) - dt; if (B.fz <= 0) { B.fz = 0.26; Sfx.play('pduelFuse'); } if (B.h > 0 || B.vh > 0) { B.vh -= 1500 * dt; B.h += B.vh * dt; if (B.h <= 0) { B.h = 0; B.vh = B.vh < -160 ? -B.vh * 0.34 : 0; Sfx.play('pduelLand'); } } else B.v -= Math.sign(B.v) * Math.min(Math.abs(B.v), 420 * dt); B.u += B.v * dt; B.a += B.v / 24 * dt; B.lock = Math.max(0, (B.lock || 0) - dt);
      for (const q of Q) { if (q.s !== 'stand') continue; const du = B.u - q.u; if (q.sw && (q.sw.s === 'hit' || q.sw.s === 'dash') && Math.sign(du) === q.face && Math.abs(du) < 104 && B.h < 80 && Math.abs(q.h - B.h) < 90 && B.by !== q.k + 2 && B.lock <= 0) { B.v = q.face * 600; B.vh = 120; B.h = Math.max(B.h, 1); B.by = q.k; B.lock = 0.2; B.f = Math.max(B.f, 0.9); st.stat.bats[q.k]++; Sfx.play('pduelBat', pduelP(q.k)); const [x, y] = pduelPos(st, B.u, B.h + 24); FX.hit(x, y, { col: '#ffe08a' }); hitStop(0.04); }
        else if (Math.abs(du) < 44 && B.h < 46 && q.h < 40 && Math.abs(B.v) > 190 && Math.sign(B.v) === -Math.sign(du) && B.by !== q.k) { const g = pduelFree(q) && !q.sw; if (g) { B.v *= -0.45; B.by = q.k; q.v = -Math.sign(du) * 130; Sfx.play('pduelClack', pduelP(q.k)); } else { pduelBonk(st, B.by >= 0 ? Q[B.by] : null, q, Math.sign(B.v), 190, { word: 'Oof!' }); B.v *= -0.2; } } }
      if (Math.abs(B.u) > P.E + 14) { B.off = 1; const [x, y] = pduelPos(st, B.u, 0); st.fly.push({ x, y, vx: B.v * 0.7, vy: -60, a: B.a, t: 0 }); } else if (B.f <= 0) { B.off = 1; const [x, y] = pduelPos(st, B.u, B.h + 24); FX.boom(x, y, 2.2); FX.smoke(x, y, 16, 'rgba(90,80,96,0.8)', 26); fxShake(0.48); Cam.punch(0.08); Sfx.play('pduelBoom'); hitStop(0.06); for (const q of Q) { const d = Math.abs(q.u - B.u); if (q.s === 'stand' && q.safe <= 0 && d < 165 && q.h < 160) pduelBonk(st, B.by >= 0 && B.by !== q.k ? Q[B.by] : null, q, Math.sign(q.u - B.u) || (q.k ? 1 : -1), 470 - d * 1.1, { up: 430, stun: 0.62, word: 'KABOOM!' }); else if (q.s === 'hang' && d < 120) pduelFall(st, q, q.side * 200, -300); } } }
    P.kegs = P.kegs.filter(B => !B.off);
  } else if (P.key === 'mast') {
    const amp = 0.07 + 0.12 * clamp(P.t / 26, 0, 1); P.a = amp * Math.sin(P.t * 1.05) + 0.012 * Math.sin(P.t * 2.7); P.x = P.D.x + Math.sin(P.a) * 330; P.y = P.D.y + (1 - Math.cos(P.a)) * 330; if (P.t > P.next) { const t = Q[Math.floor(M.rand() * 2)], u = clamp(M.rand() < 0.62 && t.s === 'stand' ? t.u : pduelR(-1, 1) * P.E, -P.E + 20, P.E - 20); P.bolts.push({ u, t: 0 }); P.next = P.t + pduelR(3.4, 4.6) - clamp(P.t / 24, 0, 1.6); }
    for (const B of P.bolts) { B.t += dt; if (B.t > 1.35 && !B.done) { B.done = 1; const [x, y] = pduelPos(st, B.u, 0); Sfx.play('pduelThunder'); fxShake(0.37); st.white = 0.32; st.flash = 1; FX.sparks(x, y, 26, '#e8f4ff', null, 0.7, 430);  if (Math.abs(B.u) > P.E - 80 && P.E > 180) { P.E -= 36; for (const s of [-1, 1]) { const [X, Y] = pduelPos(st, s * (P.E + 18), 0); FX.shards(X, Y, 10, ['#c98a58', '#7a4a30'], 300); } } for (const q of Q) if (q.s === 'stand' && q.safe <= 0 && Math.abs(q.u - B.u) < 74 && q.h < 120) { pduelBonk(st, null, q, Math.sign(q.u - B.u) || (M.rand() < 0.5 ? 1 : -1), 300, { up: 380, stun: 0.6, word: 'ZAP!' }); q.zap = 0.7; } } } P.bolts = P.bolts.filter(B => B.t < 1.8);
  }
}
function pduelLock(st, I, dt) {
  const L = st.lock, [a, b] = st.q; if (!L) return; L.t += dt; for (const q of st.q) if (I[q.k].act) { L.n[q.k]++; L.s += Math.sign(b.u - a.u) * (q.k ? -1 : 1); Sfx.play('pduelGrind', pduelP(q.k)); const [x, y] = pduelPos(st, (a.u + b.u) / 2, L.h === 'hi' ? 54 : 26); FX.sparks(x, y, 4, '#fff3b0', null, 0.7, 240); }
  const c = (a.u + b.u) / 2 + L.s * dt * 10, d = Math.sign(b.u - a.u) || 1; a.u = c - d * 47; b.u = c + d * 47; if (Math.abs(L.s) >= 5 || L.t > 1.7) { st.lock = null; const w = L.s * d > 0 ? a : L.s * d < 0 ? b : null; if (!w) { a.v = -d * 200; b.v = d * 200; a.wob = b.wob = 0.25; pduelSay(st, 'Even!'); return; } const o = w === a ? b : a; pduelBonk(st, w, o, Math.sign(o.u - w.u), 330, { word: 'SHOVE!', up: 210 }); st.stat.won[w.k]++; }
}
function pduelTick(st, dt, live) {
  const I = G.players.map(p => { const i = p.input, r = { left: !!i.left, right: !!i.right, down: !!i.down, up: !!(i.up || i.jump), hold: !!i.act, act: live && !!p.pendingAct, hop: live && !!p.pendingJump }; p.pendingAct = p.pendingJump = false; return live ? r : {}; });
  st.t += dt; st.sea += (st.P.D.sea - st.sea) * Math.min(1, dt * 1.6); st.white = Math.max(0, (st.white || 0) - dt); st.flash = Math.max(0, (st.flash || 0) - dt * 2.4); st.lid = Math.max(0, st.lid - dt); st.gun[0] = Math.max(0, st.gun[0] - dt * 1.6); st.gun[1] = Math.max(0, st.gun[1] - dt * 1.6); st.polly.t += dt;
  if (live) { st.age += dt; if (!st.gold && st.age > PDUEL.gold) { st.gold = true; Sfx.play('pduelGold'); pduelSay(st, 'Golden swords!'); HUD.say('Golden swords! One bonk sends them flying!', 2.6); fxShake(0.19); } }
  if (live || st.lost >= 0) pduelHazard(st, live ? dt : 0); pduelLock(st, I, dt); for (const q of st.q) pduelMan(st, q, st.q[1 - q.k], I[q.k], dt, live); pduelApart(st);
  for (const f of st.fly) { f.t += dt; f.vy += 1400 * dt; f.x += f.vx * dt; f.y += f.vy * dt; f.a += dt * 6; if (f.y > st.sea && !f.off) { f.off = 1; FX.splash(f.x, st.sea, 2); Sfx.play('pduelSplash'); } } st.fly = st.fly.filter(f => !f.off); if (st.wet) st.wet.t += dt;
  for (const q of st.q) { if (q.s !== 'fall') [q.x, q.y] = pduelPos(st, q.u, q.h); q.ph += dt; Object.assign(G.players[q.k], { x: q.x - 11, y: q.y - 60, vx: q.v }); }
  if (live && st.lost >= 0) { st.lostT += dt; const f = st.q[st.lost]; if (f.down || st.lostT > 0.7) { const k = st.lost, P = st.P.key; matchRoundEnd(1 - k, P === 'deck' ? NAMES[k] + ' went through the hatch!' : P === 'mast' ? NAMES[k] + ' went overboard!' : 'Splash! The sharks say hello, ' + NAMES[k] + '!'); st.q[1 - k].win = 1; } }
  pduelCam(st, dt);
}
function pduelCam(st, dt, snap) {
  const P = st.P, D = P.D, [a, b] = st.q, m = G.match, live = m && m.phase === 'live', fall = st.lost >= 0 ? st.q[st.lost] : null, base = { plank: 930, deck: 1050, swing: 960, kegs: 940, mast: 980 }[P.key], ax = a.s === 'fall' ? b.x : a.x, bx = b.s === 'fall' ? a.x : b.x; let w = live ? clamp(Math.abs(ax - bx) + 560, 820, base) : base, cx = (ax + bx) / 2 * 0.62 + P.x * 0.38; const low = { plank: 176, deck: 134, swing: 176, kegs: 152, mast: 186 }[P.key]; let cy = P.y + low - w * 0.28125;
  if (!live && !fall) { cx = P.x; } if (fall) { cx = cx * 0.7 + fall.x * 0.3; cy += 46; w = base * 0.96; } Cam.show(cx - w / 2, cy - w * 0.28125, w, w * 0.5625, 0.4); if (snap) { const t = Cam.want(); Cam.cx = t.cx; Cam.cy = t.cy; Cam._z = t.z; Cam.place(); }
}

MODES.plankduel = {
  rand: Math.random,
  setup(st, L) { for (const row of L.grid) row.fill('.'); const z = () => [0, 0]; st.stat = { bonks: z(), blocks: z(), hops: z(), saves: z(), bats: z(), won: z(), locks: 0 }; st.t = 0; st.sea = PDUEL_PLACES.plank.sea; st.gun = [0, 0]; st.gunH = ['lo', 'lo']; st.polly = { say: '', t: 9 }; st.fly = []; st.lid = 0; },
  resetRound(n, info) {
    const st = G.mst, w = info.wins, from = st.P; if (from) { st.look0 = from.D.look; st.look0T = st.t; } st.n = n; st.P = pduelPlace(this.testPlace || PDUEL_ORDER[Math.min(n, 5) - 1]); st.q = [0, 1].map(k => pduelNew(k, w[1 - k] > w[k] ? 2 : 1)); st.age = 0; st.gold = false; st.lock = null; st.lost = -1; st.wet = null; st.fly = []; st.intro = 0; const lk = PDUEL_LOOKS[st.P.D.look]; G.level.def.scenes = [lk.scene, PDUEL_LOOKS[PDUEL_PLACES[PDUEL_ORDER[Math.min(n, 4)]].look].scene]; C.scene = lk.scene; C.motes = '';
    for (const p of G.players) Object.assign(p, { alive: false, respawnT: Infinity }); for (const q of st.q) [q.x, q.y] = pduelPos(st, q.u, 0); if (!from || from.key === st.P.key) { st.sea = st.P.D.sea; pduelCam(st, 0, true); } st.goT = 0;
  },
  go() { const st = G.mst; for (const q of st.q) { q.h = 0; q.vh = 0; } pduelSay(st, ['En garde!', 'Have at it!', 'Fight!', 'Arrr!'][st.n % 4]); },
  roundLines() { const st = G.mst, w = G.match.wins, k = w[0] === w[1] ? -1 : w[0] < w[1] ? 0 : 1; return st.P ? [st.P.D.name, st.P.D.sub, k < 0 ? '' : NAMES[k] + ' gets heavy boots and one more grab', k] : null; },
  step(dt) { pduelTick(G.mst, dt, true); },
  idle(dt) { const st = G.mst, m = G.match; if (!st.q) return; if (m.phase === 'end' || m.phase === 'over') return pduelTick(st, dt, false); st.intro += dt; for (const p of G.players) p.pendingAct = p.pendingJump = false; st.t += dt; st.sea += (st.P.D.sea - st.sea) * Math.min(1, dt * 1.7); st.polly.t += dt; for (const q of st.q) { [q.x, q.y] = pduelPos(st, q.u, 0); q.ph += dt; } if (st.P.key === 'plank') st.P.y = st.P.D.y + Math.sin(st.t * 1.7) * 5; if (st.n === 5 && st.intro < 2.2 && Math.random() < dt * 14) fxShake(0.15); pduelCam(st, dt); },
  stats() { const s = G.mst.stat, out = [{ label: 'Bonks', values: s.bonks.slice() }, { label: 'Blocks', values: s.blocks.slice() }, { label: 'Hung on', values: s.saves.slice() }]; if (s.bats[0] + s.bats[1]) out.push({ label: 'Batted back', values: s.bats.slice() }); if (s.locks) out.push({ label: 'Sword locks won', values: s.won.slice() }); return out; },
  test: { PDUEL, pos: pduelPos, free: pduelFree },

  // ---------- pictures
  backdrop() { if (artPlain()) return false; return pduelBack(G.mst); },
  draw() { pduelDraw(G.mst); },
  drawTop() { pduelTop(G.mst); pduelLater(); },
  hud() { pduelHud(G.mst); },
};
