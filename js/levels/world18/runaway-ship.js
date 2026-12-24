/* Pip & Bo - 18-1 Runaway Ship (rebuilt Dec 2026, team): the ship tears itself loose and sails off with Pip and Bo on deck
   and nobody at the wheel. One voyage without a break, seen from the side, on a sea with real waves: out through the harbour,
   over the big blue swells, past the guns of Cannon Cliffs, through the black storm, into the arms of a kraken who throws
   the whole ship into the sky, and down onto the home beach while it falls to pieces behind their heels.

   Both have the same job, everywhere on deck:
     their weight steers the ship   both at the back: the bow comes up and she leaps right over the reef on the next big wave.
                                    Both at the front: she noses down and surfs away from the Great Wave.
     the action key                 fires the deck cannon they stand at, hammers a hole shut, or swings the mop (at rolling
                                    barrels and at tentacles)
     jump / hold down               over barrels and sweeping arms / hang on when a wave washes over the deck
   ownStep: the crew are this file's own (st.q), in the ship's own measure: u = px along the deck from its middle (stern
   -300, bow 300), h = px above the deck; rshipPos turns that into a spot in the level. The level's x is the way sailed:
   RSHIP_ZONES says where each part starts, rshipCourse what lies there. To test from a part: MODES.runship.testX = px.
   The picture is in runaway-ship-art.js. Every global is prefixed rship / RSHIP / RSART. */
'use strict';

const RSHIP = { W: 31800, H: 1920, SEA: 1500, G: 520, hg: 1500, run: 246, jump: 540, bow: 306, stern: -292, can: [-126, 78], gap: 640, shore: 29350, end: 30900 };
const RSHIP_ZONES = [
  { k: 'harbor', x: 0, v: 185, name: 'Stop that ship!' }, { k: 'sea', x: 3560, v: 218, name: 'The Big Blue' }, { k: 'stacks', x: 10700, v: 168, name: 'Cannon Cliffs' },
  { k: 'gale', x: 16300, v: 226, name: 'The Black Storm' }, { k: 'kraken', x: 22500, v: 0, name: '' }, { k: 'sky', x: 23000, v: 480, name: '' }, { k: 'cove', x: 27200, v: 400, name: 'Land ho!' },
];
const rshipZone = x => { let k = 0; for (let i = 0; i < RSHIP_ZONES.length; i++) if (x >= RSHIP_ZONES[i].x) k = i; return RSHIP_ZONES[k]; };
const RSHIP_AMP = [[0, 4], [3300, 5], [4000, 20], [10400, 23], [11100, 7], [15900, 7], [16700, 27], [22300, 30], [22900, 15], [27300, 10], [29000, 4], [29350, 0]];
const rshipTab = (T, x) => { for (let i = 1; i < T.length; i++) if (x < T[i][0]) { const a = T[i - 1], b = T[i]; return a[1] + (b[1] - a[1]) * clamp((x - a[0]) / (b[0] - a[0]), 0, 1); } return T[T.length - 1][1]; };
let _rshipC = null;
// everything that lies along the way. W: big waves (leap: she takes off from it), R: what she has to clear, T: targets on the
// cliffs (they slide past at 0.6 of the speed), E: things that happen at a spot
function rshipCourse() {
  if (_rshipC) return _rshipC; const C0 = { W: [], R: [], T: [], E: [], C: [] }, W = (x, amp, w, o) => C0.W.push(Object.assign({ x, amp, w }, o)), leap = (x, amp, w, r) => { W(x, amp, w, { leap: 1 }); if (r) C0.R.push({ x: x + 330, k: r, w: 46 }); }, E = (x, k, o) => C0.E.push(Object.assign({ x, k }, o));
  E(1180, 'crash', { t: 'cart' }); E(1560, 'barrel'); E(1950, 'crash', { t: 'jetty' }); E(2280, 'barrel'); E(2420, 'coins', { n: 6 });
  leap(3130, 66, 250, 'mole'); E(3950, 'barrel');
  leap(5150, 92, 250, 'reef'); E(5900, 'barrel', { n: 2 }); W(6050, 58, 240); leap(6900, 104, 260, 'reef'); E(7550, 'barrel', { n: 2 }); W(7650, 54, 240); E(7980, 'whale'); E(9750, 'barrel', { n: 2 }); leap(10350, 98, 250, 'reef');
  [['gun'], ['flag'], ['gun'], ['gun'], ['store'], ['gun'], ['flag'], ['gun'], ['store'], ['gun'], ['gun'], ['flag']].forEach(([k], i) => C0.T.push({ x: 11450 + i * 370, y: [212, 250, 196, 240, 222, 200, 246, 214, 236, 192, 226, 240][i], k, seed: i }));
  E(13300, 'barrel'); leap(15900, 74, 240, 'chain');
  E(16620, 'thunder'); leap(17150, 118, 270); E(18150, 'wash'); E(18750, 'loose'); W(18950, 70, 250); E(19500, 'mast'); W(20100, 80, 250); E(20150, 'wash'); E(20650, 'great'); W(21150, 66, 260); W(21700, 66, 260);
  E(22500, 'kraken');
  for (const a of ['W', 'R', 'E', 'T']) C0[a].sort((p, q) => p.x - q.x);
  // the coins: over the deck in arcs, and along the flight of whoever stands at the back when she leaps
  const row = (x, y, n, dx, f = () => 0) => { for (let i = 0; i < n; i++) C0.C.push({ x: x + i * dx, y: y + f(i / (n - 1)) }); };
  for (const w of C0.W) if (w.leap) for (let i = 0; i < 11; i++) { const t = 0.2 + i * 0.2, v = 268; for (const [u, h] of i % 5 === 2 ? [[-238, 34], [-238, 104]] : [[-238, 34]]) C0.C.push({ x: w.x - 10 + v * t + u, y: RSHIP.SEA - w.amp - 122 - h - 640 * t + 0.5 * RSHIP.G * t * t }); }
  for (const x of [1350, 2550, 4350, 5750, 7500, 13900, 16500, 18400, 21350]) row(x, RSHIP.SEA - 72 - 78, 5, 40, u => -Math.sin(u * 3.1416) * 40);
  C0.C.sort((a, b) => a.x - b.x); C0.C.forEach((c, i) => { c.i = i; }); return (_rshipC = C0);
}
// the sea at x: rolling swell plus the big waves (px down the level)
function rshipSea(st, x, t = st.t) {
  const A = rshipTab(RSHIP_AMP, x); let y = RSHIP.SEA - A * (Math.sin(x * 0.0083 + t * 0.9) * 0.62 + Math.sin(x * 0.0043 - t * 0.5 + 2) * 0.5 + Math.sin(x * 0.021 + t * 1.8) * 0.12);
  for (const w of st.C.W) { const d = (x - w.x) / w.w; if (d > -2.6 && d < 2.6) y -= w.amp * Math.exp(-d * d); } return y;
}
const rshipSand = x => RSHIP.SEA + 26 - clamp((x - RSHIP.shore) / 700, 0, 1) * 74 - Math.max(0, x - RSHIP.shore - 900) * 0.05 + Math.pow(Math.max(0, RSHIP.shore + 60 - x), 1.35) * 0.06;
// the deck under u, measured up from the waterline: stern castle, steps, main deck, steps, foredeck
const RSHIP_DECK = [[-300, 126], [-198, 126], [-168, 72], [170, 72], [198, 106], [310, 110]];
const rshipDeck = u => rshipTab(RSHIP_DECK, u);
function rshipPos(st, u, h) { const s = st.s, c = Math.cos(s.a), n = Math.sin(s.a), y = rshipDeck(u) + h; return [s.x + u * c + y * n, s.y + u * n - y * c]; }
const rshipP = k => (k ? 0.88 : 1.1);

Object.assign(Sfx.extra, {
  rshipHop(p) { this.tone(270 * p, 0.15, 'sine', 0.06, 530 * p); }, rshipSwing(p) { this.noise(0.14, { f: 700 * p, to: 2300, vol: 0.06 }); }, rshipThwack(p) { this.tone(210 * p, 0.14, 'triangle', 0.12, 80); this.noise(0.1, { f: 1600, to: 300, vol: 0.13 }); },
  rshipHammer(p) { this.tone(520 * p, 0.06, 'square', 0.05, 380); this.noise(0.05, { f: 2600, to: 900, vol: 0.1 }); }, rshipFixed() { [523, 784, 1047].forEach((f, i) => this.tone(f, 0.08, 'triangle', 0.055, null, i * 0.06)); },
  rshipFuse() { this.noise(0.3, { f: 6200, to: 4600, vol: 0.035 }); }, rshipCannon(p) { this.tone(84 * p, 0.5, 'sine', 0.26, 34); this.noise(0.4, { f: 1100, to: 80, vol: 0.22 }); }, rshipFar() { this.tone(64, 0.5, 'sine', 0.13, 36); this.noise(0.4, { f: 420, to: 70, vol: 0.1 }); }, rshipWhistle() { this.tone(1500, 0.9, 'sine', 0.03, 520); },
  rshipBoom() { this.tone(58, 0.8, 'sine', 0.3, 26); this.noise(0.7, { f: 1500, to: 60, vol: 0.3 }); }, rshipCrash() { this.noise(0.45, { f: 1800, to: 130, vol: 0.22 }); for (let i = 0; i < 5; i++) this.tone(300 - i * 34, 0.07, 'square', 0.035, 120, i * 0.06); }, rshipCrunch() { this.tone(90, 0.4, 'sawtooth', 0.09, 40); this.noise(0.6, { f: 900, to: 90, vol: 0.26 }); },
  rshipCoin(p) { this.tone(1046 * p, 0.05, 'triangle', 0.05); this.tone(1568 * p, 0.1, 'triangle', 0.045, null, 0.045); }, rshipSplash(p = 1) { this.noise(0.7, { f: 1200 * p, to: 150, vol: 0.2 }); this.tone(170 * p, 0.3, 'sine', 0.08, 50); }, rshipWhee() { this.tone(320, 1.3, 'triangle', 0.05, 1100); this.noise(1.6, { f: 500, to: 2200, vol: 0.07 }); },
  rshipRoll() { this.noise(0.2, { f: 180, to: 120, vol: 0.08 }); }, rshipOof(p) { this.tone(300 * p, 0.2, 'square', 0.05, 110 * p); this.tone(150 * p, 0.2, 'sine', 0.1, 70, 0.04); }, rshipSnap() { this.noise(0.08, { f: 5200, to: 1500, vol: 0.2 }); this.tone(900, 0.12, 'sawtooth', 0.05, 200); }, rshipCreak(p = 1) { this.tone(150 * p, 0.35, 'sawtooth', 0.022, 92 * p); this.tone(210 * p, 0.24, 'sawtooth', 0.015, 140, 0.18); },
  rshipThunder() { this.noise(0.12, { f: 6000, to: 1200, vol: 0.22 }); this.noise(1.7, { f: 380, to: 60, vol: 0.24 }); this.tone(50, 1.3, 'sine', 0.2, 30); }, rshipWhale() { this.tone(180, 1.1, 'sine', 0.13, 420); this.tone(240, 0.9, 'triangle', 0.05, 560, 0.12); }, rshipSpout() { this.noise(1.6, { f: 700, to: 3000, vol: 0.16 }); }, rshipDot() { [1500, 2100, 1700, 2500].forEach((f, i) => this.tone(f, 0.07, 'sine', 0.05, f * 1.3, i * 0.06)); },
  rshipRoar() { this.tone(110, 1.2, 'sawtooth', 0.1, 50); this.tone(78, 1.3, 'square', 0.045, 42); this.noise(1.1, { f: 620, to: 110, vol: 0.18 }); }, rshipSlam() { this.tone(70, 0.5, 'sine', 0.28, 30); this.noise(0.35, { f: 700, to: 90, vol: 0.22 }); }, rshipYelp() { this.tone(380, 0.3, 'square', 0.06, 900); this.tone(300, 0.3, 'triangle', 0.08, 700, 0.05); }, rshipGulp() { this.tone(90, 1.2, 'sine', 0.12, 260); this.noise(1.4, { f: 200, to: 1500, vol: 0.12 }); },
  rshipPolly() { [900, 1250, 820].forEach((f, i) => this.tone(f, 0.08, 'square', 0.028, f * 1.25, i * 0.08)); }, rshipBell() { [1320, 2640, 3300].forEach(f => this.tone(f, 0.9, 'sine', 0.05, f * 0.995)); }, rshipFlag() { [659, 880, 1175, 1568].forEach((f, i) => this.tone(f, 0.09, 'triangle', 0.05, null, i * 0.05)); }, rshipSand() { this.noise(0.6, { f: 2200, to: 700, vol: 0.14 }); }, rshipWind() { this.noise(1.2, { f: 300, to: 900, vol: 0.05 }); },
});
SONGS.runaway = {
  bpm: 152, vol: 0.22, root: 50, scale: 'dorian', swing: 0.08, form: ['A', 'A2', 'B', 'A2', 'C', 'B'],
  inst: { lead: 'fiddle', bass: 'bass', arp: 'banjo', comp: 'pizz', pad: 'softpad' }, oct: { lead: 1 },
  bass: '0 . 4 . 0 4 . 6', comp: '. x . x x . x x', arp: '0 2 4 2 7 4 2 4 0 2 4 7 9 7 4 2',
  drums: { k: 'x...x...x..xx...', s: '....x.......x.xx', z: 'x.xxx.xxx.xxx.xx' },
  sec: {
    A: { ch: [0, 6, 3, 0], lead: ['7 4 7 9 11 9 7 4', '6 3 6 8 10 - 8 6', '7 5 7 10 12 10 9 7', '9 7 4 2 0 - - .'] },
    A2: { ch: [0, 6, 3, [4, 0]], lead: ['11 . 11 9 7 9 11 14', '13 . 13 10 8 - 6 8', '10 12 10 9 7 5 7 9', '8 6 4 6 7 - - .'] },
    B: { ch: [3, 0, 6, 4], lead: ['10 - 7 10 12 - 10 7', '9 - 7 4 7 - 9 11', '13 11 10 8 6 8 10 -', '11 9 8 6 4 - - .'], drums: { k: 'x...x...x...x...', s: '..x...x...x...xx', z: 'xxxxxxxxxxxxxxxx' } },
    C: { ch: [0, 5, 6, 0], lead: ['0 . 4 . 7 - 4 -', '5 . 7 . 9 - 7 -', '6 . 8 . 10 - 13 -', '14 11 9 7 4 - - .'], drums: { k: 'x.......x.......', D: 'x..x..x.x..x.xxx', s: '............x.xx' } },
  },
};

(() => { // the level's own entry (js/levels/level-list.js keeps only its name)
  const LV = LEVELS.find(l => l.name === 'Runaway Ship'); if (!LV) return; const cols = RSHIP.W / 30, rows = RSHIP.H / 30, row = '.'.repeat(cols);
  Object.assign(LV, {
    kind: 'team', mode: 'runship', ownStep: true, big: true, noFalls: true, recordName: 'Runaway Ship 2', music: 'runaway', theme: { scene: 'rshipHarbor', stoneLook: 'none', life: '', motes: '' },
    cam: { zoom: 1.12, min: 0.6, look: 0, pad: [100, 100], leash: false }, act: { label: 'use' },
    legend: { pip: '<kbd>A</kbd><kbd>D</kbd> run <kbd>W</kbd> jump <kbd>S</kbd> hang on', bo: '<kbd>←</kbd><kbd>→</kbd> run <kbd>↑</kbd> jump <kbd>↓</kbd> hang on', pad: 'stick ◀ ▶ run, <span data-glyph="a"></span> jump, down hangs on,' },
    howTo: ['One button does it all: fire a cannon, hammer a hole shut, swing the mop.'],
    tip: 'Nobody is steering! Run to the back together and the ship leaps. Run to the front and she surfs.',
    switches: {}, signs: [], map: Array.from({ length: rows }, (_, y) => (y === 46 ? '.'.repeat(14) + '1....2'.padEnd(cols - 14, '.') : row)),
  });
})();

/* ---------- the voyage ---------- */
const rshipOn = q => q.s === 'deck', rshipBack = u => clamp((-u - 90) / 100, 0, 1), rshipFront = u => clamp((u - 40) / 100, 0, 1);
function rshipFx(st, u, h, fn) { const [x, y] = rshipPos(st, u, h); fn(x, y); }
function rshipSay(st, w, secs = 1.6) { st.polly.say = w; st.polly.t = secs; Sfx.play('rshipPolly'); }
function rshipCoins(st, u, h, n, o = {}) { for (let i = 0; i < n; i++) st.loot.push({ u: u + _fxR(-14, 14), h: Math.max(8, h), vu: _fxR(-120, 120) + (o.vu || 0), vh: _fxR(260, 520) * (o.k || 1), t: 0, b: 0 }); }
function rshipTake(st, q, n, x, y) { st.coins += n; st.pop = 1; const quick = st.t - (st.runT || -9) < 0.8; st.run = quick ? Math.min(14, (st.run || 0) + 1) : 0; st.runT = st.t; Sfx.play('rshipCoin', 1 + st.run * 0.05); FX.glint(x, y, '#fff2a8', 11); if (q) q.joy = 0.5; }
function rshipTumble(st, q, vu, vh = 260, why = '') { if (!rshipOn(q) || q.safe > 0) return false; q.stun = 0.75; q.vu = vu; q.vh = vh; q.h = Math.max(q.h, 1); q.safe = 1.5; q.face = vu > 0 ? -1 : 1; q.why = why; st.ouch++; rshipFx(st, q.u, 24, (x, y) => { FX.hit(x, y, { k: 0.8, col: '#fff0b0' }); FX.word(why || 'Oof!', x, y - 30, '#fff2c8', 22); }); Sfx.play('rshipOof', rshipP(q.k)); Cam.kick(vu > 0 ? 6 : -6, 0); rumble(q.k, 0.4, 0.4, 120); return true; }
function rshipOver(st, q) { q.s = 'sea'; q.t = 0; [q.x, q.y] = rshipPos(st, q.u, q.h + 10); q.fx = Math.sign(q.vu || 1) * 150 + st.s.vx * 0.5; q.fy = -260; st.dips++; Sfx.play('rshipWhee'); const n = Math.min(4, st.coins); st.coins -= n; for (let i = 0; i < n; i++) FX.sparks(q.x, q.y, 2, '#ffd447'); }
function rshipHole(st, u, big) { u = clamp(u, st.edge + 40, 285); if (st.holes.length > 5 || st.holes.some(h => Math.abs(h.u - u) < 34)) return; st.holes.push({ u, n: big ? 4 : 3, t: 0 }); st.hits++; rshipFx(st, u, 4, (x, y) => { FX.shards(x, y, 16, ['#c98a55', '#7a4a2c', '#f0c890'], 330); FX.dust(x, y, 0, 8); }); }
function rshipJolt(st, n, vy) { const s = st.s; Sfx.play('rshipCrunch'); fxShake(0.37); hitStop(0.06); Cam.punch(0.06); if (n) { rshipHole(st, _fxR(-90, 150)); if (n > 1) rshipHole(st, _fxR(-240, -100)); for (const q of st.q) if (!q.brace) rshipTumble(st, q, _fxR(-160, 160), 330, n > 1 ? 'Crunch!' : 'Scrape!'); st.coins = Math.max(0, st.coins - n * 3); } if (vy) { s.air = 1; s.vy = vy; s.k = 0; } }

function rshipTick(st, dt) {
  const s = st.s, C0 = st.C; st.t += dt; st.pop = Math.max(0, st.pop - dt * 4); st.polly.t -= dt; const was = st.zn, zn = st.zn = rshipZone(s.x);
  if (zn !== was && zn.name) HUD.chapter(zn.name);
  // the start: tied up for a moment, then the rope goes
  if (st.t > 1.5 && !st.loose) { st.loose = st.t; Sfx.play('rshipSnap'); rshipSay(st, 'She\'s loose!'); fxShake(0.19); rshipFx(st, 290, 0, (x, y) => FX.shards(x, y, 10, ['#e8cf98', '#b08a4a'], 260)); for (const q of st.q) { q.vu = -120; q.vh = 160; q.h = 1; } }
  // ---- the ship on the water
  const holes = st.holes.length, back = st.q.reduce((a, q) => a + (rshipOn(q) ? rshipBack(q.u) : 0), 0) / 2, front = st.q.reduce((a, q) => a + (rshipOn(q) ? rshipFront(q.u) : 0), 0) / 2; st.back = back; st.front = front; st.leanV += ((front - back) - st.leanV) * Math.min(1, dt * 5);
  let vt = st.loose ? zn.v * (1 - Math.min(4, holes) * 0.05) * (st.gw && st.gw.on ? 1 + 0.16 * front : 1) : 0; if (st.kr && st.kr.s !== 'gone') vt = clamp((22900 - s.x) * 1.2, 0, 160);
  if (st.sky) rshipSky(st, dt); else if (st.beach) rshipBeach(st, dt);
  else {
    s.vx += (vt - s.vx) * Math.min(1, dt * (st.t < 4 ? 0.8 : 1.3)); if (!s.air) s.fly = 1.24; const ds = s.vx * dt * (s.air ? s.fly : 1); s.x += ds;
    let ya = (rshipSea(st, s.x - 190) + rshipSea(st, s.x - 60) + rshipSea(st, s.x + 60) + rshipSea(st, s.x + 190)) / 4 + holes * 3 + 6, aa = Math.atan2(rshipSea(st, s.x + 170) - rshipSea(st, s.x - 170), 340) * 0.92 + st.leanV * 0.075;
    if (st.lift > 0) ya -= st.lift;
    const w = C0.W[st.wi]; if (w) { // the next wave to leap from: how much weight is at the back in the last moment?
      const T = (w.x - s.x) / Math.max(60, s.vx); st.call = w.leap && T < 3.4 && T > -0.1 && !s.air ? { k: 'back', T } : null; if (w.leap && T < 0.7 && T > 0) st.kW = Math.max(back, (st.kW || 0) - dt * 0.8);
      if (s.x > w.x - 8) { st.wi++; if (w.leap) { const k = Math.max(back, st.kW || 0) * (1 - holes * 0.05); st.kW = 0; st.call = null; s.air = 1; s.k = k; s.vy = -(330 + 330 * k); s.t = 0; s.fly = 1.24;
        // a good leap always carries her over what lies behind the wave, also where she sails slowly, and along the arc of coins (laid out for 268 px a second)
        if (k > 0.7) { const r = C0.R.find(o => !o.done && o.x > s.x && o.x < s.x + 420), T = -2 * s.vy / RSHIP.G; s.fly = Math.max(1.24, 268 / s.vx, r ? (r.x + 296 - s.x) / T / s.vx : 0); }
        Sfx.play(k > 0.7 ? 'rshipWhee' : 'rshipCreak'); if (k > 0.7) { st.leaps++; Cam.punch(0.05); for (const q of st.q) q.joy = 1.6; rshipFx(st, -40, 90, (x, y) => FX.word('Whee!', x, y, '#fff2c8', 34)); } rshipFx(st, -300, -90, (x, y) => FX.splash(x, y, 3, '#e8fbff')); Sfx.play('rshipSplash', 1.2); } }
    } else st.call = null;
    if (s.air) {
      s.t += dt; s.vy += RSHIP.G * dt; s.y += s.vy * dt; const want = clamp(Math.atan2(s.vy, s.vx * s.fly) * 0.55, -0.42, 0.34); s.a += (want - s.a) * Math.min(1, dt * 3.2);
      if (s.vy > 0 && s.y > ya) { const v = s.vy; s.air = 0; s.y = ya + Math.min(18, v * 0.03); s.vy = v * 0.18; Sfx.play('rshipSplash', 0.7); Sfx.play('rshipCreak', 0.8); fxShake(0.22); Cam.kick(0, 9); for (const u of [-270, -90, 110, 290]) rshipFx(st, u, -rshipDeck(u) - 4, (x, y) => FX.splash(x, y, 2.4, '#e8fbff')); for (const b of st.barrels) if (b.h <= 0) b.vh = 240; st.wet = 1; for (const q of st.q) q.sq = 1; }
    } else { s.vy += ((ya - s.y) * 46 - s.vy * 9) * dt; s.y += s.vy * dt; s.va += ((aa - s.a) * 34 - s.va * 8) * dt; s.a += s.va * dt; }
    for (const r of C0.R) if (!r.done) { const d = r.x - s.x; if (d < -300) { r.done = 1; if (!r.hit && r.k !== 'chain') st.clean++; } else if (!r.hit && !s.air && Math.abs(d) < 262) { r.hit = 1; const bad = Math.abs(d) < 170 ? 2 : 1; rshipJolt(st, bad, bad > 1 ? -330 : -200); rshipFx(st, clamp(d, -260, 260), -90, (x, y) => { FX.shards(x, y, 18, ['#8a7a7c', '#5a4a58', '#c98a55'], 380); FX.splash(x, y, 2, '#e8fbff'); }); } }
  }
  st.wet = Math.max(0, st.wet - dt);
  while (st.ei < C0.E.length && s.x > C0.E[st.ei].x) rshipEvent(st, C0.E[st.ei++]);
  rshipThings(st, dt); if (st.kr) rshipKraken(st, dt); for (const q of st.q) rshipCrew(st, q, dt);
  rshipCam(st, dt);
}
// jumping, running, hanging on; and what the action key does where you stand
function rshipCrew(st, q, dt) {
  const s = st.s, p = G.players[q.k], inp = p.input, act = p.pendingAct, hop = p.pendingJump; p.pendingAct = p.pendingJump = false; q.t += dt; q.stun = Math.max(0, q.stun - dt); q.safe = Math.max(0, q.safe - dt); q.joy = Math.max(0, q.joy - dt); q.sq = Math.max(0, q.sq - dt * 4); q.cd -= dt; q.flat = Math.max(0, q.flat - dt); q.ham = Math.max(0, q.ham - dt); if (q.sw > 0) { q.sw += dt; if (q.sw > 0.34) q.sw = 0; }
  if (q.s === 'sea') { // overboard: a splash, and Dot the dolphin throws them back up
    q.x += q.fx * dt; q.fy += 1300 * dt; q.y += q.fy * dt; const f = rshipSea(st, q.x) + 8; if (!q.wet && q.y > f) { q.wet = 1; q.t = 0; FX.splash(q.x, f, 2, '#e8fbff'); Sfx.play('rshipSplash', 1.3); } if (q.wet) { q.y = f + Math.sin(q.t * 6) * 3; q.fx += (s.vx - q.fx) * dt * 5; q.fy = 0; if (q.t > 0.8) { q.s = 'toss'; q.t = 0; q.wet = 0; q.x0 = q.x; q.y0 = q.y; Sfx.play('rshipDot'); FX.splash(q.x, f, 2, '#e8fbff'); } } return;
  }
  if (q.s === 'toss') { const T = q.T || 0.75, u = Math.min(1, q.t / T), [x1, y1] = rshipPos(st, q.to === undefined ? -20 : q.to, 8); q.x0 += s.vx * dt; q.x = q.x0 + (x1 - q.x0) * u; q.y = q.y0 + (y1 - q.y0) * u - Math.sin(u * 3.1416) * 190; if (u >= 1) { q.s = 'deck'; q.u = q.to === undefined ? -20 : q.to; q.h = 6; q.vh = 0; q.vu = 0; q.safe = 1.4; q.to = undefined; q.T = 0; } return; }
  if (q.s === 'fall') { // the deck under them is gone: a bounce in the sand, and up to the bow
    q.fy += 1100 * dt; q.x += q.fx * dt; q.y += q.fy * dt; if (q.y > rshipSand(q.x) - 4) { q.s = 'toss'; q.t = 0; q.T = 0.95; q.to = 215; q.x0 = q.x; q.y0 = q.y; FX.dust(q.x, q.y, 0, 14, '#ffe6b0'); Sfx.play('rshipSand'); } return;
  }
  if (q.s === 'out') return;
  const free = q.stun <= 0 && q.flat <= 0, dir = free ? (inp.right ? 1 : 0) - (inp.left ? 1 : 0) : 0, gnd = q.h <= 0; q.brace = free && gnd && inp.down && !dir; q.dir = dir;
  if (dir) { q.face = dir; q.moved = true; } const lay = st.sky ? 0 : 1, slope = Math.sin(s.a) * 560 * lay, want = q.brace ? 0 : dir * RSHIP.run; q.vu += clamp(want - q.vu, -dt * (gnd ? 2100 : 1000), dt * (gnd ? 2100 : 1000)) * (free || gnd ? 1 : 0.2); if (!q.brace && (dir || q.stun > 0)) q.vu += slope * dt; q.u += q.vu * dt * (q.flat > 0 ? 0 : 1);
  // the rails: they hold you, unless something throws you over them
  if (q.u < st.edge + 14 || q.u > RSHIP.bow) { const lo = q.u < 0; if (q.stun > 0 && Math.abs(q.vu) > 150 && q.h > 16 && !st.beach && !st.sky && st.edge < -290) return rshipOver(st, q); if (!(lo && st.edge > -290 && q.u < st.edge)) { q.u = lo ? Math.max(q.u, st.edge + 14) : RSHIP.bow; q.vu = 0; } }
  const g = st.sky ? 560 : s.air ? RSHIP.hg - RSHIP.G * 1.1 : RSHIP.hg; if (free && hop && q.h < 3) { q.vh = RSHIP.jump * (st.sky ? 0.92 : 1); q.h = 0.1; Sfx.play('rshipHop', rshipP(q.k)); }
  if (q.h > 0 || q.vh > 0) { q.vh -= g * dt * (q.vh > 0 && !(inp.up || inp.jump) && !q.stun && !st.sky ? 1.7 : 1); q.h += q.vh * dt; if (q.h <= 0) { if (q.vh < -200) { q.sq = Math.max(q.sq, 0.6); Sfx.play('rshipCreak', 1.4); } q.h = 0; q.vh = 0; } } if (st.kr && st.kr.s === 'gulp' && !q.brace) q.u += clamp(st.kr.x - q.u, -1, 1) * 60 * dt;
  // use
  const cn = st.cn.findIndex(c => Math.abs(q.u - c.u) < 36), hole = st.kr && st.kr.s === 'gulp' && cn >= 0 ? null : st.holes.find(h => Math.abs(h.u - q.u) < 30), near = st.barrels.some(b => Math.abs(b.u - q.u) < 62 && b.h < 40) || (st.arms || []).some(a => a.s === 'lie' && Math.abs(a.u - q.u) < 72) || (st.kr && st.kr.grab && Math.abs(st.cn[st.kr.grab.i].u - q.u) < 60);
  q.at = near ? 'mop' : hole ? 'hole' : cn >= 0 && st.guns ? 'can' : null;
  if (free && (act || (hole && !near && inp.act && q.cd <= 0)) && q.cd <= 0) {
    if (hole && !near) { q.cd = 0.2; q.ham = 0.16; hole.n--; q.vu = 0; Sfx.play('rshipHammer', rshipP(q.k) * (1.3 - hole.n * 0.1)); rshipFx(st, hole.u, 6, (x, y) => FX.sparks(x, y, 5, '#ffe6a0', -1.57, 1.1, 240)); if (hole.n <= 0) { st.holes.splice(st.holes.indexOf(hole), 1); st.fixed++; st.patch.push(hole.u); if (st.patch.length > 9) st.patch.shift(); Sfx.play('rshipFixed'); rshipFx(st, hole.u, 30, (x, y) => { FX.word('Fixed!', x, y, '#c8ffd8', 20); FX.dust(x, y + 20, 0, 6); }); rshipCoins(st, hole.u, 10, 2); } }
    else if (cn >= 0 && st.guns && !near) { const c = st.cn[cn]; if (c.hot <= 0 && !c.fuse) { c.fuse = 0.22; c.by = q.k; Sfx.play('rshipFuse'); q.cd = 0.25; } }
    else { q.sw = 0.001; q.swn++; q.cd = 0.38; Sfx.play('rshipSwing', rshipP(q.k)); }
  }
  if (q.sw > 0.05 && q.sw < 0.24) for (const b of st.barrels) if (!b.off && Math.abs(b.u - q.u) < 60 && b.h < 46 && (b.u - q.u) * q.face > -20) { b.off = 1; b.t = 0; b.vh = 420; b.vu = q.face * 260; st.whacks++; Sfx.play('rshipThwack', rshipP(q.k)); hitStop(0.03); rshipFx(st, b.u, 24, (x, y) => { FX.hit(x, y, { k: 0.7, col: '#fff0b0' }); }); rshipCoins(st, b.u, 20, 2); }
  // coins on the way
  const [X, Y] = rshipPos(st, q.u, q.h + 18); for (let i = st.ci; i < st.C.C.length; i++) { const c = st.C.C[i]; if (c.x > X + 40) break; if (c.x < X - 460) { st.ci = i + 1; continue; } if (!st.got[c.i] && (c.x - X) * (c.x - X) + (c.y - Y) * (c.y - Y) < 1150) { st.got[c.i] = 1; rshipTake(st, q, 1, c.x, c.y); } }
}
const rshipFar = (st, x) => st.s.x + 60 + (x - st.s.x - 60) * 0.6; // where a spot on the cliffs seems to be
function rshipEvent(st, e) {
  if (e.k === 'barrel') { for (let i = 0; i < (e.n || 1); i++) st.barrels.push({ u: -150 - i * 4, h: 30 + i * 60, vu: 120 + i * 50, vh: 120, a: 0, t: -i * 0.3 }); Sfx.play('rshipCreak', 1.5); }
  else if (e.k === 'coins') rshipCoins(st, 0, 200, e.n);
  else if (e.k === 'crash') { st.crash.push({ x: e.x, k: e.t, t: 0, hit: 0 }); }
  else if (e.k === 'whale') { st.whale = { t: 0 }; }
  else if (e.k === 'thunder') { st.rain = 1; rshipBolt(st, -1); rshipSay(st, 'Storm!'); }
  else if (e.k === 'wash') { st.wash = { t: 0 }; Sfx.play('rshipWind'); }
  else if (e.k === 'loose') { st.barrels.push({ u: -120, h: 0, vu: 160, vh: 0, a: 0, t: 0, gun: 1 }); rshipSay(st, 'Loose cannon!'); fxShake(0.15); Sfx.play('rshipCreak', 0.6); }
  else if (e.k === 'mast') { st.mast = { s: 'wait', t: 0 }; }
  else if (e.k === 'great') { st.gw = { on: 1, d: 340, t: 0, n: 0.6 }; Sfx.play('rshipRoar'); rshipSay(st, 'To the front!', 2.4); fxShake(0.22); }
  else if (e.k === 'kraken') { st.gw = null; st.kr = { s: 'calm', t: 0, x: -30, hits: 0, next: 1.4, n: 0, bump: 0 }; st.arms = []; st.holes.length = Math.min(1, st.holes.length); }
}
function rshipBolt(st, u) { st.bolt = { t: 0, u, seed: Math.floor(_fxR(0, 99)) }; Sfx.play('rshipThunder'); fxShake(0.15); }
function rshipThings(st, dt) {
  const s = st.s, Q = st.q; if (st.bolt && (st.bolt.t += dt) > 0.5) st.bolt = null; if (st.rain && !st.kr && !st.sky && !st.beach && !st.bolt && Math.random() < dt * 0.22) rshipBolt(st, -1);
  // what the ship runs into in the harbour
  for (const c of st.crash) { c.t += dt; if (!c.hit && s.x + 330 > c.x) { c.hit = 1; c.t = 0; fxShake(0.3); Cam.kick(-8, 0); Sfx.play('rshipCrash'); s.vx *= 0.86; const y = RSHIP.SEA - 40; FX.shards(c.x, y, 26, c.k === 'cart' ? ['#ff8a5c', '#ffd447', '#8fcb52', '#c98a55'] : ['#c98a55', '#8a5230', '#f0c890'], 420); FX.dust(c.x, y, 0, 14); rshipCoins(st, 200, 120, 5, { vu: -200 }); st.barrels.push({ u: 120, h: 180, vu: -140, vh: 60, a: 0, t: 0 }); } }
  // the whale: under the ship, up, and the spout
  if (st.whale) { const w = st.whale; w.t += dt; const u = clamp((w.t - 1.1) / 1.3, 0, 1); if (w.t < 4) { st.lift = 150 * u * u * (3 - 2 * u); if (w.t > 1.1 && !w.up) { w.up = 1; Sfx.play('rshipWhale'); fxShake(0.22); for (const x of [-260, 0, 260]) FX.splash(s.x + x, rshipSea(st, s.x + x), 3, '#e8fbff'); } w.x = s.x; }
    else if (!w.blow) { w.blow = 1; w.x = s.x; w.vx = s.vx; st.lift = 0; s.air = 1; s.t = 0; s.k = 1; s.vy = -800; st.leaps++; Sfx.play('rshipSpout'); Sfx.play('rshipWhee'); fxShake(0.33); Cam.punch(0.08); for (const q of Q) q.joy = 3; const v0 = s.vx * 1.24; for (let i = 0; i < 26; i++) { const t = 0.3 + i * 0.1, a = i * 0.9; st.C.C.push({ x: s.x + v0 * t + Math.sin(a) * 210, y: s.y - 800 * t + 0.5 * RSHIP.G * t * t - 130 - (i % 3) * 34, i: 9000 + i, tmp: 1 }); } st.C.C.sort((a, b) => a.x - b.x); st.ci = Math.max(0, st.C.C.findIndex(c => c.x > s.x - 500)); }
    else { w.x += w.vx * 0.5 * dt; if (w.t > 9) st.whale = null; } }
  // barrels (and the loose cannon) roll with the deck
  const great = st.gw && st.gw.on; for (let i = st.barrels.length - 1; i >= 0; i--) { const b = st.barrels[i]; b.t += dt;
    if (b.off) { b.vh -= 1100 * dt; b.h += b.vh * dt; b.u += b.vu * dt; b.a += b.vu * dt * 0.05; if (b.h < -260) st.barrels.splice(i, 1); continue; }
    b.vu += (Math.sin(s.a) * (b.gun ? 620 : 760) + (great ? 120 : 0)) * dt * (s.air ? 0.4 : 1); b.vu *= 1 - dt * 0.35; const mn = b.gun ? 60 : 85; if (b.h <= 0 && Math.abs(b.vu) < mn) b.vu += (b.vu < 0 ? -1 : 1) * 160 * dt; b.vu = clamp(b.vu, -300, 300); b.u += b.vu * dt; b.a += b.vu * dt / (b.gun ? 90 : 19);
    if (b.h > 0 || b.vh > 0) { b.vh -= 1400 * dt; b.h += b.vh * dt; if (b.h <= 0) { b.h = 0; b.vh = b.vh < -160 ? -b.vh * 0.34 : 0; Sfx.play('rshipRoll'); } }
    const L = great ? -320 : -150, Rr = great ? 330 : 152; if (b.u < L) { b.u = L; b.vu = Math.abs(b.vu) * 0.75; Sfx.play('rshipRoll'); } if (b.u > Rr) { if (great) { b.off = 1; b.vh = 160; continue; } b.u = Rr; b.vu = -Math.abs(b.vu) * 0.75; Sfx.play('rshipRoll'); }
    if (b.t > (b.gun ? 60 : 17) || st.kr || st.sky || st.beach) { b.off = 1; b.vh = 360; b.vu = b.u < 0 ? -200 : 200; }
    if (b.t > 0.35) for (const q of Q) if (rshipOn(q) && q.stun <= 0 && q.safe <= 0 && q.h < (b.gun ? 36 : 28) && Math.abs(q.u - b.u) < (b.gun ? 34 : 26) && Math.abs(b.vu) > 40 && rshipTumble(st, q, Math.sign(b.vu) * 230, 330, b.gun ? 'Bonk!' : 'Whoops!') && !b.gun) b.vu *= -0.4;
  }
  // holes spout
  for (const h of st.holes) { h.t += dt; if (Math.floor(h.t * 9) !== Math.floor((h.t - dt) * 9)) rshipFx(st, h.u, 4, (x, y) => fxAdd({ kind: 'drop', x, y, vx: _fxR(-60, 60) + s.vx, vy: _fxR(-320, -200), life: 0.7, col: '#cdf4ff', size: _fxR(2, 4.4), grav: 760 })); }
  // coins that land on deck
  for (let i = st.loot.length - 1; i >= 0; i--) { const c = st.loot[i]; c.t += dt; c.vh -= (st.sky ? 200 : 900) * dt; c.h += c.vh * dt; c.u += c.vu * dt; if (!st.sky && c.h < 9) { c.h = 9; c.vh = c.vh < -90 ? -c.vh * 0.5 : 0; c.vu *= 0.7; } c.u = st.sky ? c.u : clamp(c.u, st.edge + 6, 300); const q = c.t > 0.3 && Q.find(o => rshipOn(o) && Math.abs(o.u - c.u) < 30 && Math.abs(o.h + 14 - c.h) < 34); if (q) { rshipFx(st, c.u, c.h, (x, y) => rshipTake(st, q, 1, x, y)); st.loot.splice(i, 1); } else if (c.t > 9 || c.u < -420) st.loot.splice(i, 1); }
  // the fort's guns and its balls; our own cannons
  st.guns = (s.x > 11050 && s.x < 15650) || (st.kr && st.kr.s !== 'gone' && st.kr.s !== 'calm' && !st.sky);
  for (const t of st.C.T) { const T = st.tg[t.seed]; if (T.hit) { T.hit += dt; continue; } T.see = rshipFar(st, t.x) - s.x; if (t.k === 'gun' && Math.abs(T.see) < 420) { T.t += dt; const at = T.shots ? -70 : 260; if (T.see < at && T.shots < 2) { T.shots++; T.flash = 0.3; const q = Q[(t.seed + T.shots) % 2]; st.balls.push({ u: clamp(rshipOn(q) ? q.u : 0, -150, 270), t: 0, T: 1.35, x: t.x, y: t.y }); Sfx.play('rshipFar'); Sfx.play('rshipWhistle'); } T.flash = Math.max(0, (T.flash || 0) - dt); } }
  for (let i = st.balls.length - 1; i >= 0; i--) { const b = st.balls[i]; b.t += dt; if (b.t >= b.T) { st.balls.splice(i, 1); Sfx.play('rshipBoom'); fxShake(0.26); Cam.kick(0, 7); rshipFx(st, b.u, 10, (x, y) => { FX.boom(x, y, 1.3); FX.smoke(x, y, 8, 'rgba(120,110,120,0.7)', 18); }); rshipHole(st, b.u); for (const q of Q) if (rshipOn(q) && Math.abs(q.u - b.u) < 46 && q.h < 50) rshipTumble(st, q, (q.u < b.u ? -1 : 1) * 220, 400, 'Boom!'); } }
  for (const c of st.cn) { c.hot = Math.max(0, c.hot - dt); c.kick = Math.max(0, (c.kick || 0) - dt * 3); if (c.fuse) { c.fuse -= dt; if (c.fuse <= 0) rshipFire(st, c); } }
  for (let i = st.shots.length - 1; i >= 0; i--) { const b = st.shots[i]; b.t += dt; if (b.t >= b.T) { st.shots.splice(i, 1); rshipLand(st, b); } }
  // a wave washes over the deck, from the bow to the back
  if (st.wash) { const w = st.wash; w.t += dt; if (w.t > 1.25) { const u = 340 - (w.t - 1.25) * 620; if (!w.on) { w.on = 1; Sfx.play('rshipSplash', 0.7); fxShake(0.22); Cam.kick(-6, 4); } w.u = u; for (const q of Q) if (rshipOn(q) && !q.brace && q.safe <= 0 && q.h < 40 && Math.abs(q.u - u) < 40) { st.ouch++; q.stun = 1.1; q.safe = 1.6; q.vu = -520; q.vh = 260; q.h = 18; Sfx.play('rshipOof', rshipP(q.k)); rshipFx(st, q.u, 30, (x, y) => FX.word('Glub!', x, y, '#d8f6ff', 22)); } else if (rshipOn(q) && q.brace && Math.abs(q.u - u) < 12 && !q.held) { q.held = 1; q.joy = 0.6; } if (u < -360) { st.wash = null; for (const q of Q) q.held = 0; } } }
  // lightning, and the mast comes down over the front half
  if (st.mast && st.mast.s !== 'broken') { const m = st.mast; m.t += dt; if (m.s === 'wait' && m.t > 1) { m.s = 'fall'; m.t = 0; rshipBolt(st, 1); hitStop(0.08); fxShake(0.4); Cam.punch(0.06); rshipSay(st, 'Timber!'); rshipFx(st, -24, 330, (x, y) => { FX.boom(x, y, 1.4); FX.sparks(x, y, 24, '#ffe9a0'); }); }
    else if (m.s === 'fall' && m.t > 1.5) { m.s = 'broken'; m.t = 0; Sfx.play('rshipBoom'); Sfx.play('rshipCrash'); fxShake(0.51); Cam.kick(0, 14); for (const u of [40, 130, 220]) rshipFx(st, u, 8, (x, y) => { FX.dust(x, y, 0, 8); FX.shards(x, y, 10, ['#8a5230', '#f0c890', '#e8d8b8'], 320); }); rshipHole(st, 60); rshipHole(st, 190); s.va += 0.7; for (const q of Q) if (rshipOn(q) && q.u > 4 && q.u < 286) { q.flat = 1.3; q.h = 0; q.vh = 0; st.ouch++; Sfx.play('rshipOof', rshipP(q.k)); rshipFx(st, q.u, 40, (x, y) => FX.word('Splat!', x, y, '#fff2c8', 24)); } } }
  // the Great Wave behind them
  if (st.gw && st.gw.on) { const g = st.gw; g.t += dt; const v = g.t < 1.6 ? 0 : 66 * st.front - 40 - (g.t > 8 ? 6 : 0); g.d = clamp(g.d + v * dt, 0, 360); st.call = g.t < 2.8 || st.front < 0.6 ? { k: 'front', T: g.d / 40 } : null; g.n -= dt; if (g.n <= 0) { g.n = 1.65; st.barrels.push({ u: -290, h: 40, vu: 210, vh: 60, a: 0, t: 0 }); } if (g.d < 46) { g.d = 330; st.gwHit++; fxShake(0.48); Sfx.play('rshipSplash', 0.5); Cam.punch(0.08); st.hits++; for (const q of Q) if (rshipOn(q)) { q.safe = 0; rshipTumble(st, q, 420, 420, 'Splash!'); } st.coins = Math.max(0, st.coins - 6); for (const u of [-250, -100, 60]) rshipFx(st, u, 10, (x, y) => FX.splash(x, y, 3, '#e8fbff')); }
    if (s.x > 22150) { g.on = 0; g.t = 0; s.air = 1; s.t = 0; s.k = 1; s.vy = -520; Sfx.play('rshipWhee'); st.leaps++; for (const q of Q) q.joy = 1.4; } }
}
function rshipFire(st, c) {
  c.fuse = 0; c.hot = 1.15; c.kick = 1; st.fired++; const s = st.s, kr = st.kr; Sfx.play('rshipCannon', c.by ? 1.1 : 0.95); fxShake(0.22); Cam.kick(0, 6); s.va += c.u < 0 ? -0.12 : 0.12; rshipFx(st, c.u, 60, (x, y) => { FX.flash(x, y, 60, '#ffe9a0'); FX.smoke(x, y, 9, 'rgba(240,236,230,0.85)', 17); FX.sparks(x, y, 9, '#ffd447', -1.57, 0.7, 360); });
  const b = { u: c.u, by: c.by, t: 0, T: 0.4 }; if (kr) { b.kr = 1; if (kr.s === 'gulp') { const o = st.cn.find(q => q !== c); c.shot = kr.t; if (o.shot !== undefined && c.shot - o.shot < 0.6 + Math.min(0.9, kr.t * 0.03)) kr.full = 1; b.T = 0.3; } else b.hit = Math.abs(kr.x - c.u) < 96 && kr.s === 'fight'; }
  else { let best = 74; for (const t of st.C.T) { const T = st.tg[t.seed], d = T.hit ? 999 : Math.abs(rshipFar(st, t.x) - s.x - c.u); if (d < best && s.x > 11000) { best = d; b.tg = t; } } }
  st.shots.push(b);
}
function rshipLand(st, b) {
  if (b.kr) { const k = st.kr; if (!k || k.s === 'gone') return; if (k.s === 'gulp') { k.fed = 0.4; Sfx.play('rshipGulp'); return; } if (!b.hit) return; k.hits++; k.bump = 1; k.hurt = 0.7; st.bops[b.by]++; hitStop(0.05); fxShake(0.26); Sfx.play('rshipBoom'); Sfx.play('rshipYelp'); rshipFx(st, k.x, 210, (x, y) => { FX.boom(x, y, 1.5); FX.word(['Bam!', 'Pow!', 'Bonk!', 'Biff!'][k.hits % 4], x, y - 40, '#fff2c8', 34); }); rshipCoins(st, clamp(k.x, -200, 200), 230, 4, { k: 0.4 }); return; }
  const t = b.tg; if (!t) { Sfx.play('rshipFar'); return; } const T = st.tg[t.seed]; T.hit = 0.001; st.towers++; st.bops[b.by]++; hitStop(0.04); fxShake(t.k === 'store' ? 0.42 : 0.22); Sfx.play('rshipBoom'); Sfx.play(t.k === 'flag' ? 'rshipFlag' : 'rshipCrash'); const u = rshipFar(st, t.x) - st.s.x, n = t.k === 'gun' ? 5 : 9; rshipCoins(st, clamp(u, -240, 250), 300, n, { k: 0.3 }); T.word = t.k === 'gun' ? 'Got it!' : t.k === 'flag' ? 'Jackpot!' : 'KABOOM!'; T.by = b.by;
  if (t.k === 'store') for (const o of st.C.T) if (o !== t && Math.abs(o.x - t.x) < 400 && !st.tg[o.seed].hit) { st.tg[o.seed].hit = 0.001 - 0.25; }
}
/* ---------- the kraken ---------- */
const RSHIP_ARMS = ['slam', 'slam', 'sweepL', 'grab1', 'two', 'sweepR', 'grab0', 'slam', 'two', 'sweepL', 'grab1', 'slam'];
function rshipKraken(st, dt) {
  const k = st.kr, s = st.s, Q = st.q; if (k.s === 'gone') return; k.t += dt; k.bump = Math.max(0, k.bump - dt * 1.4); k.hurt = Math.max(0, (k.hurt || 0) - dt); if (k.fed) k.fed = Math.max(0, k.fed - dt); const to = n => { k.s = n; k.t = 0; };
  if (k.s === 'calm') { if (k.t > 2.2) { to('rise'); Sfx.play('rshipRoar'); fxShake(0.4); rshipBolt(st, 0); for (const u of [-200, -60, 90, 220]) rshipFx(st, u, 40, (x, y) => FX.splash(x, y, 2.4, '#e8fbff')); HUD.chapter('The Kraken'); } }
  else if (k.s === 'rise') { if (k.t > 1.9) { to('fight'); rshipSay(st, 'Fire the cannons!', 2); } }
  else if (k.s === 'fight') {
    k.ph = (k.ph || 0) + dt * (0.95 + k.hits * 0.09); k.x += (Math.sin(k.ph) * 168 - 24 - k.x) * Math.min(1, dt * 5); k.next -= dt;
    if (k.next <= 0 && !st.arms.some(a => a.s === 'up')) { const a = RSHIP_ARMS[k.n++ % RSHIP_ARMS.length], tgt = o => clamp(rshipOn(o) ? o.u : 0, -250, 270); k.next = 2.7 - k.hits * 0.12; const add = (kind, u, o) => st.arms.push(Object.assign({ k: kind, u, s: 'up', t: 0, side: u < 0 ? -1 : 1, seed: k.n * 7 + st.arms.length }, o));
      if (a === 'slam') add('slam', tgt(Q[k.n % 2])); else if (a === 'two') { add('slam', tgt(Q[0])); add('slam', clamp(tgt(Q[1]) + (Math.abs(tgt(Q[0]) - tgt(Q[1])) < 70 ? 110 : 0), -250, 270)); } else if (a === 'sweepL' || a === 'sweepR') { const d = a === 'sweepL' ? 1 : -1; add('sweep', d > 0 ? -330 : 340, { d }); Sfx.play('rshipSwing', 0.6); }
      else if (!k.grab) { k.grab = { i: +a[4], hp: 2, t: 0 }; Sfx.play('rshipCreak', 0.7); rshipSay(st, 'He has a cannon!'); } }
    if (k.hits >= 7) { to('gulp'); k.grab = null; k.fed = 0; for (const c of st.cn) { c.shot = undefined; c.hot = 0; } Sfx.play('rshipGulp'); rshipSay(st, 'Both cannons at once!', 3); }
  }
  else if (k.s === 'gulp') { k.x += (-24 - k.x) * Math.min(1, dt * 4); if (Math.floor(k.t * 1.2) !== Math.floor((k.t - dt) * 1.2)) Sfx.play('rshipGulp'); if (k.full && !k.boom) k.boom = 0.35; if (k.boom) { k.boom -= dt; if (k.boom <= 0) { to('mad'); k.bump = 1; hitStop(0.12); G.slow = Math.max(G.slow || 0, 0.4); fxShake(0.62); Cam.punch(0.12); Sfx.play('rshipBoom'); Sfx.play('rshipRoar'); rshipFx(st, k.x, 190, (x, y) => { FX.boom(x, y, 3); FX.word('KABOOM!', x, y - 50, '#fff2c8', 52); FX.sparks(x, y, 40, '#ffd447', null, 0.7, 640); }); for (const b of [0, 1]) st.bops[b]++; rshipCoins(st, 0, 260, 14, { k: 0.4 }); } } }
  else if (k.s === 'mad') { if (k.t > 1.8) { to('hug'); Sfx.play('rshipRoar'); fxShake(0.4); rshipSay(st, 'Uh oh...', 1.6); } }
  else if (k.s === 'hug') { const u = clamp(k.t / 1.1, 0, 1); st.lift = 130 * u * u * (3 - 2 * u); s.a += Math.sin(k.t * 21) * 0.018 * u; if (k.t > 0.6) for (const q of Q) if (rshipOn(q)) q.joy = 0; if (k.t > 2.1) { to('gone'); k.fx = s.x; st.lift = 0; st.arms = []; st.rain = 0; st.holes.length = 0; st.sky = { t: 0, x0: s.x, y0: s.y, n: 0 }; Sfx.play('rshipWhee'); Sfx.play('rshipSpout'); fxShake(0.55); Cam.punch(0.1); st.leaps++; } }
  if (k.grab) { const g = k.grab, c = st.cn[g.i]; g.t += dt; c.hot = Math.max(c.hot, 0.3); for (const q of Q) if (q.sw > 0.05 && q.sw < 0.24 && rshipOn(q) && Math.abs(q.u - c.u) < 66 && (c.u - q.u) * q.face > -30 && q.lastG !== q.swn) { q.lastG = q.swn; g.hp--; g.ow = 0.3; Sfx.play('rshipThwack', rshipP(q.k)); hitStop(0.04); rshipFx(st, c.u, 40, (x, y) => FX.hit(x, y, { k: 0.9, col: '#ffd0e0' })); if (g.hp <= 0) { k.grab = null; c.hot = 0; st.whacks++; Sfx.play('rshipYelp'); rshipCoins(st, c.u, 40, 3); rshipFx(st, c.u, 70, (x, y) => FX.word('Let go!', x, y, '#fff2c8', 22)); break; } } if (g.ow) g.ow = Math.max(0, g.ow - dt); }
  for (let i = st.arms.length - 1; i >= 0; i--) { const a = st.arms[i]; a.t += dt; const nx = n => { a.s = n; a.t = 0; }; if (k.s !== 'fight' && a.s === 'up') nx('back');
    if (a.k === 'slam') {
      if (a.s === 'up' && a.t > 1.05) { nx('lie'); Sfx.play('rshipSlam'); fxShake(0.33); Cam.kick(0, 9); s.va += a.u > 0 ? 0.35 : -0.35; rshipFx(st, a.u, 6, (x, y) => { FX.dust(x, y, 0, 12); FX.splash(x, y, 1.4, '#e8fbff'); }); if (i % 2 === 0 || st.holes.length < 1) rshipHole(st, a.u); for (const q of Q) if (rshipOn(q) && Math.abs(q.u - a.u) < 40 && q.safe <= 0) { q.flat = 0.9; q.h = 0; q.vh = 0; q.safe = 1.8; st.ouch++; Sfx.play('rshipOof', rshipP(q.k)); rshipFx(st, q.u, 40, (x, y) => FX.word('Squish!', x, y, '#fff2c8', 22)); } else if (rshipOn(q) && q.h <= 0) q.vh = 170; }
      else if (a.s === 'lie') { for (const q of Q) if (q.sw > 0.05 && q.sw < 0.24 && rshipOn(q) && Math.abs(q.u - a.u) < 78) { nx('back'); a.ow = 1; st.whacks++; Sfx.play('rshipThwack', rshipP(q.k)); Sfx.play('rshipYelp'); hitStop(0.04); rshipFx(st, a.u, 30, (x, y) => { FX.hit(x, y, { k: 1, col: '#ffd0e0' }); FX.word('Yowch!', x, y - 34, '#fff2c8', 22); }); rshipCoins(st, a.u, 40, 3); break; } if (a.s === 'lie' && a.t > 2) nx('back'); }
      else if (a.s === 'back' && a.t > 0.5) st.arms.splice(i, 1);
    } else { // a sweep along the deck
      if (a.s === 'up') { if (a.t > 0.95) { nx('go'); Sfx.play('rshipSwing', 0.5); } } else if (a.s === 'go') { a.u += a.d * 350 * dt; for (const q of Q) if (rshipOn(q) && Math.abs(q.u - a.u) < 28 && q.h < 26 && q.safe <= 0) rshipTumble(st, q, a.d * 260, 380, 'Whoops!'); if (Math.abs(a.u) > 372) nx('back'); } else if (a.t > 0.4) st.arms.splice(i, 1); }
  }
}
/* ---------- thrown into the sky, and down through the morning ---------- */
const RSHIP_SKY = 6.4, _rshipE = u => u * u * (3 - 2 * u);
function rshipSky(st, dt) {
  const s = st.s, k = st.sky; k.t += dt; const u = Math.min(1, k.t / RSHIP_SKY), x1 = 27250; s.x += (k.x0 + (x1 - k.x0) * u - s.x); s.vx = (x1 - k.x0) / RSHIP_SKY; s.y = k.y0 - 4 * 1120 * Math.pow(u, 0.82) * (1 - Math.pow(u, 0.82)); s.air = 1; st.call = null;
  const spin = clamp(k.t / 1.5, 0, 1); s.a = -6.2832 * _rshipE(spin) + (spin >= 1 ? 6.2832 : 0) + (u - 0.5) * 0.7 * clamp((k.t - 1.2) * 2, 0, 1) + Math.sin(st.t * 2.2) * 0.04; if (spin >= 1 && !k.r) { k.r = 1; }
  k.n -= dt; if (k.n <= 0 && k.t > 1.3 && k.t < RSHIP_SKY - 1) { k.n = 0.17; k.i = (k.i || 0) + 1; st.loot.push({ u: 420, h: 34 + 62 * (1 + Math.sin(k.i * 0.55)), vu: -250, vh: 0, t: 0.31, fly: 1 }); } for (const c of st.loot) if (c.fly) { c.vh = 0; c.t = 0.31; }
  for (const q of st.q) if (k.t < 1.4) { q.safe = 0.3; q.joy = 0.4; if (q.h < 30) q.vh = 40; q.h = Math.max(q.h, 8); }
  if (u >= 1) { st.sky = null; st.kr.s = 'gone'; st.beach = { n: 0, t: 0, x0: s.x, y0: RSHIP.SEA, v: 430, cr: 0 }; for (const c of st.loot) c.fly = 0; rshipSkip(st); rshipSay(st, 'Land ho!', 2.4); }
}
const RSHIP_SKIPS = [[620, 190], [470, 112], [330, 54]], RSHIP_CRACK = [[29560, -112], [29900, -34], [30240, 48], [30560, 126]];
function rshipSkip(st) { const s = st.s; Sfx.play('rshipSplash', 0.7); Sfx.play('rshipCrunch'); fxShake(0.44); Cam.kick(0, 14); for (const u of [-250, -60, 120, 290]) rshipFx(st, u, -rshipDeck(u), (x, y) => FX.splash(x, y, 3, '#fff4e0')); for (const q of st.q) { q.sq = 1; if (rshipOn(q) && q.h <= 0) q.vh = 260; } }
function rshipDrop(st, u) { // everything behind u comes off
  const s = st.s; st.bits.push({ u0: st.edge, u1: u, x: s.x, y: s.y, a: s.a, vx: s.vx * 0.55, vy: -150, va: -0.9, t: 0 }); st.edge = u; Sfx.play('rshipCrunch'); Sfx.play('rshipCrash'); fxShake(0.37); rshipFx(st, u, 0, (x, y) => { FX.shards(x, y, 22, ['#c98a55', '#7a4a2c', '#ffd447'], 420); FX.dust(x, y, 0, 12, '#ffe6b0'); });
  for (const q of st.q) if (rshipOn(q) && q.u < u + 4) { q.s = 'fall'; q.t = 0; [q.x, q.y] = rshipPos(st, q.u, q.h + 6); q.fx = s.vx * 0.8; q.fy = -330; st.ouch++; Sfx.play('rshipOof', rshipP(q.k)); st.coins = Math.max(0, st.coins - 4); }
}
function rshipBeach(st, dt) {
  const s = st.s, b = st.beach; b.t += dt; s.air = 0; if (b.n < 3) { const [d, h] = RSHIP_SKIPS[b.n]; s.vx = b.v; s.x += b.v * dt; const u = clamp((s.x - b.x0) / d, 0, 1); s.y = RSHIP.SEA + 4 - 4 * h * u * (1 - u); s.a += ((u - 0.45) * 0.42 - s.a) * Math.min(1, dt * 6); if (u >= 1) { b.x0 = s.x; b.n++; rshipSkip(st); if (b.n === 1) rshipDrop(st, -198); if (b.n === 2) { b.fore = 0.001; } } }
  else { const land = s.x > RSHIP.shore - 180; if (land) { s.vx = Math.max(s.x < RSHIP.end ? 60 : 0, s.vx - 57 * dt); if (Math.floor(b.t * 14) !== Math.floor((b.t - dt) * 14) && s.vx > 30) { const x = s.x + 250 * Math.cos(s.a); FX.dust(x, rshipSand(x) + 22, -1, 4, '#ffe6b0'); FX.dust(s.x + st.edge, rshipSand(s.x + st.edge) + 22, -1, 2, '#ffe6b0'); } if (!b.sand) { b.sand = 1; Sfx.play('rshipSand'); fxShake(0.26); } if (Math.floor(b.t * 3) !== Math.floor((b.t - dt) * 3) && s.vx > 40) { Sfx.play('rshipSand'); fxShake(0.14); } } s.x += s.vx * dt; const fy = x => (x > RSHIP.shore - 60 ? Math.min(rshipSand(x) - 6, rshipSea(st, x)) : rshipSea(st, x)), y = (fy(s.x - 120) + fy(s.x + 160)) / 2 - (land ? 26 : 0); s.y += (y - s.y) * Math.min(1, dt * 7); s.a += (Math.atan2(fy(s.x + 160) - fy(s.x - 120), 280) + (land && s.vx > 30 ? Math.sin(b.t * 17) * 0.012 : 0) - s.a) * Math.min(1, dt * 6); }
  if (b.fore) b.fore += dt; const c = RSHIP_CRACK[b.cr]; st.crack = c && s.x > c[0] - 420 ? { u: c[1], k: clamp((s.x - c[0] + 420) / 420, 0, 1) } : null; if (c && s.x > c[0]) { b.cr++; rshipDrop(st, c[1]); } st.call = c && s.x > c[0] - 1000 ? { k: 'run', T: 1 } : null;
  if (s.x >= RSHIP.end && !st.done) { st.done = 0.001; s.vx = 0; Sfx.play('rshipCrash'); fxShake(0.37); Cam.kick(10, 0); rshipSay(st, 'Treasure!', 3); for (const q of st.q) { const [x, y] = rshipOn(q) ? rshipPos(st, q.u, q.h + 4) : [q.x, q.y]; q.s = 'out'; q.t = 0; q.x0 = x; q.y0 = y; q.x = x; q.y = y; } }
}
function rshipEnd(st, dt) { // over the bow and into the gold
  st.done += dt; for (const q of st.q) { q.t += dt; const u = Math.min(1, q.t / 1.1), x1 = RSHIP.end + 452 + q.k * 88, y1 = rshipSand(RSHIP.end + 480) - 62 - (q.k ? 6 : 0); q.x = q.x0 + (x1 - q.x0) * u; q.y = q.y0 + (y1 - q.y0) * u - Math.sin(u * 3.1416) * 170; q.rot = u < 1 ? u * 6.2832 * 2 : 0; if (u >= 1 && !q.landed) { q.landed = 1; q.joy = 9; FX.sparks(x1, y1, 26, '#ffd447'); Sfx.play('rshipFlag'); rshipFx(st, 0, 0, () => FX.dust(x1, y1 + 20, 0, 10, '#ffe08a')); } }
  if (Math.floor(st.done * 3.4) !== Math.floor((st.done - dt) * 3.4) && st.done > 1.1) { const n = Math.floor(st.done * 3.4); st.fw.push({ x: Cam.cx + _fxR(-360, 360), y: Cam.cy - _fxR(60, 210), t: st.t, n }); Sfx.play('gzipFirework'); }
  if (st.done > 4 && !st.over) { st.over = true; levelClear(); }
}
function rshipCam(st, dt, snap) {
  const s = st.s, high = Math.max(0, RSHIP.SEA - 40 - s.y), w0 = st.done ? 900 : st.beach ? 1000 : st.kr && st.kr.s !== 'gone' ? 930 : st.gw && st.gw.on ? 1120 : 900, w = Math.min(st.sky ? 1160 : 1330, w0 + high * 0.62), h = w * 0.5625, cx = s.x + (st.done ? 330 : st.beach ? 90 : st.kr && st.kr.s !== 'gone' ? 0 : st.gw && st.gw.on ? -112 : 66), low = RSHIP.SEA + 118 - h / 2, cy = Math.min(low, s.y - 150 + h * 0.06) + (st.beach ? -20 : 0);
  const m = st.cam || (st.cam = { cx, cy, w }); if (snap) Object.assign(m, { cx, cy, w }); const f = r => 1 - Math.exp(-dt * r); if (st.sky) { m.cx += s.vx * dt; } else m.cx += s.vx * dt * (s.air && !st.beach ? s.fly : 1); m.cx += (cx - m.cx) * f(2.6); m.cy += (cy - m.cy) * f(st.sky ? 6 : 3.6); m.w += (w - m.w) * f(2.4);
  Cam.show(m.cx - m.w / 2, m.cy - m.w * 0.28125, m.w, m.w * 0.5625, 0.4); const t = Cam.want(); Cam.cx = t.cx; Cam.cy = t.cy; Cam._z = t.z; if (snap) Cam.place();
}
function rshipFresh(at) { // everything the voyage keeps track of, for a ship at x = at (the preview sails one of its own)
  const C0 = Object.assign({}, rshipCourse()); C0.C = C0.C.slice(); C0.R = C0.R.map(r => Object.assign({}, r)); const st = { C: C0, t: at > 520 ? 9 : 0, loose: at > 520 ? 1 : 0, s: { x: at, y: RSHIP.SEA, a: 0, vx: at > 520 ? 180 : 0, vy: 0, va: 0, air: 0, t: 0, fly: 1.24 }, q: [0, 1].map(k => ({ k, s: 'deck', u: k ? 70 : -60, h: 0, vu: 0, vh: 0, face: 1, t: 0, stun: 0, safe: 0, joy: 0, sq: 0, cd: 0, sw: 0, flat: 0, ham: 0, swn: 0 })), leanV: 0, wi: 0, ei: 0, ci: 0, got: {}, coins: 0, pop: 0, holes: [], patch: [], barrels: [], loot: [], balls: [], shots: [], crash: [], bits: [], arms: [], cn: RSHIP.can.map(u => ({ u, hot: 0, fuse: 0 })), tg: C0.T.map(() => ({ hit: 0, t: 0, shots: 0 })), edge: -300, hits: 0, ouch: 0, fixed: 0, whacks: 0, dips: 0, leaps: 0, clean: 0, fired: 0, towers: 0, gwHit: 0, bops: [0, 0], fw: [], wet: 0, polly: { say: '', t: 0 }, zn: rshipZone(at), mast: at > 20500 ? { s: 'broken', t: 9 } : null };
  if (at > 520) { while (st.wi < C0.W.length && C0.W[st.wi].x < at) st.wi++; while (st.ei < C0.E.length && C0.E[st.ei].x < at) st.ei++; st.rain = at > 16700 && at < 22900; }
  return st;
}
MODES.runship = {
  medals: { bronze: 'Bring her home', goals: [{ key: 'coins', gold: 150, silver: 90, more: true, word: 'coin' }, { key: 'time', gold: 210, silver: 280 }, { key: 'hits', gold: 13, silver: 22, word: 'hole in the ship', words: 'holes in the ship' }] },
  medalValues() { const s = G.mst; return { coins: s.coins, hits: s.hits }; },
  stats() { const s = G.mst; return [{ label: 'Coins', value: String(s.coins) }, { label: 'Big leaps', value: String(s.leaps) }, { label: 'Holes hammered shut', value: String(s.fixed) }, { label: 'Good shots', values: s.bops.slice() }]; },
  setup(st, L) {
    for (const row of L.grid) row.fill('.'); const at = +MODES.runship.testX || 520; Object.assign(st, rshipFresh(at));
    for (const p of G.players) Object.assign(p, { alive: false, respawnT: Infinity }); st.s.y = rshipSea(st, at); rshipCam(st, 0, true);
  },
  step(dt) { const st = G.mst; if (st.done) { st.t += dt; rshipEnd(st, dt); rshipCam(st, dt); return; } rshipTick(st, dt); },
  test: { back: rshipBack, front: rshipFront, on: rshipOn, far: rshipFar },
};

/* ---------- what the screen says (the picture itself: runaway-ship-art.js) ---------- */
function rshipHud(st) {
  HUD.count(0, c => { c.save(); c.scale(1.1, 1.1); PICKUP_ART.doubloon(c, 0); c.restore(); }, st.coins, 0); if (st.done || G.mode !== 'play') return; const s = st.s, at = q => { const [x, y] = rshipPos(st, q.u, q.h + 26); return { at: [x, y - 26] }; }, call = st.call, kr = st.kr;
  for (const q of st.q) { if (!rshipOn(q) || q.stun > 0 || q.flat > 0) continue; const arm = st.arms.find(a => a.s === 'lie' && Math.abs(a.u - q.u) < 90), can = st.guns && q.at === 'can' && st.cn.find(c => Math.abs(c.u - q.u) < 36);
    if (st.wash && st.wash.t < 1.7 && !q.brace) HUD.prompt(q.k, 'down', 'Hang on!', at(q)); else if (call && call.k === 'back' && rshipBack(q.u) < 0.9) HUD.prompt(q.k, 'left', 'To the back!', at(q)); else if (call && call.k === 'front' && rshipFront(q.u) < 0.9) HUD.prompt(q.k, 'right', 'To the front!', at(q)); else if (call && call.k === 'run' && q.u < st.edge + 190) HUD.prompt(q.k, 'right', 'Run!', at(q));
    else if (arm || (kr && kr.grab && Math.abs(st.cn[kr.grab.i].u - q.u) < 60)) HUD.prompt(q.k, 'act', 'Whack it!', at(q)); else if (q.at === 'hole') HUD.prompt(q.k, 'act', 'Hammer!', at(q)); else if (can && can.hot <= 0) { const now = kr ? kr.s === 'gulp' || Math.abs(kr.x - can.u) < 92 : st.C.T.some(T => !st.tg[T.seed].hit && Math.abs(rshipFar(st, T.x) - s.x - can.u) < 70); if (now) HUD.prompt(q.k, 'act', kr && kr.s === 'gulp' ? 'Both at once!' : 'Fire!', at(q)); }
    else if (kr && kr.s === 'gulp' && !can) { const o = st.q[1 - q.k], c = st.cn.slice().sort((a, b) => (Math.abs(a.u - o.u) < 60) - (Math.abs(b.u - o.u) < 60) || Math.abs(a.u - q.u) - Math.abs(b.u - q.u))[0]; HUD.prompt(q.k, c.u < q.u ? 'left' : 'right', 'To the cannon!', at(q)); }
    else if (s.x < 3200 && st.barrels.some(b => Math.abs(b.u - q.u) < 120 && (b.u - q.u) * b.vu < 0)) HUD.prompt(q.k, 'jump', 'Hop over', at(q)); else if (st.t > 0.4 && st.t < 6 && !q.moved) HUD.prompt(q.k, ['left', 'right'], 'Run', at(q)); }
  // empty cannons call for a gunner; holes for a hammer
  if (st.guns) for (const c of st.cn) if (!st.q.some(q => rshipOn(q) && Math.abs(q.u - c.u) < 60)) { const [x, y] = rshipPos(st, c.u, 92); HUD.point(x, y); }
  if (kr && (kr.s === 'fight' || kr.s === 'gulp')) { HUD.meter(480, 40, 210, clamp(1 - kr.hits / 8, 0, 1), '#e2574c'); }
}
// the whole picture for the preview: the ship as st has it, seen by a camera of its own (scene paints the far backdrop)
function rshipShow(st, cam, t, scene) {
  const was = { on: Cam.on, x: Cam.x, y: Cam.y, z: Cam.z }, clock = G.clock; Object.assign(Cam, { on: true, x: cam.x - 480 / cam.z, y: cam.y - 270 / cam.z, z: cam.z }); G.clock = t; st.t = t; st.demo = scene;
  try { rshipBackdrop(st); ctx.save(); ctx.scale(Cam.z, Cam.z); ctx.translate(-Cam.x, -Cam.y); rshipDraw(st); rshipTop(st); ctx.restore(); } finally { Object.assign(Cam, was); G.clock = clock; }
}
Object.assign(MODES.runship, { backdrop() { if (artPlain()) return false; return rshipBackdrop(G.mst); }, draw() { rshipDraw(G.mst); }, drawTop() { rshipTop(G.mst); SeaPen.fx(rshipHere(G.mst)); for (const q of G.mst.fw) SeaPen.firework(q.x, q.y, 104, (G.mst.t - q.t) / 1.25, q.n); rshipLater(); }, hud() { rshipHud(G.mst); } });
