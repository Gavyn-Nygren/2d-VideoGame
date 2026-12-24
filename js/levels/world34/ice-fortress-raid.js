/* Pip & Bo - 34-2 Ice Fortress Raid (rebuilt Dec 2026): the frost giant Hrim has stolen the feast's great kettle, and Pip
   and Bo go and fetch it back, up a wall of blue ice, on a night full of northern lights.
   One long way on a big map with fixed jobs: Pip throws axes (action, aimed for you: they stick in soft ice as steps, cut
   ropes, knock down archers); Bo has the big round shield (hold the action: up against arrows, balls and frost breath for
   whoever stands close; every press also bashes what is in front).

   Parts (st.part): 1 the Beach (arrow volleys), 2 the Wall (axe steps, a scaffold on a counterweight, a stone face that
   sneezes them over the top), 3 the Ramparts (archers for Pip, brutes for Bo), 4 the Courtyard (a catapult), 5 the Ram
   (a downhill ride through the gate), 6 the Hall (Hrim, three chains, the kettle). Heights are h = tiles above the beach:
   IFR.y(h) in px, IFR.row(h) the map row whose top it is. Pictures: fortress-art.js (FORT). Computer partner:
   js/cpu/levels/world34/ice-fortress-raid.js. */
'use strict';

const IFR = {
  F: 80, cols: 304, rows: 92, y: h => (80 - h) * T, row: h => 80 - h,
  cover: [[16.6, 20.8], [32, 36.2], [45, 49.2]],                                     // boats and roofs that stop arrows
  steps: [[60, 2.5], [63.4, 5], [60.4, 7.5], [63.4, 23.5], [60.2, 25.9], [62.6, 28.3]], // soft ice an axe sticks in
  lift: { x: 77 * T + 3, w: 5 * T - 6, h0: 10, h1: 21, knot: [83.4, 14.2] },
  icicles: [[63.4, 38], [60.2, 38], [68, 27.6]],
  stache: { x0: 65, x1: 75, h: 30 }, nose: [70, 33.2], top: [82, 44],
  gaps: [[92, 94], [107, 109]],
  foes: [['bow', 89.5, 44], ['bow', 98.5, 44], ['brute', 104, 44], ['bow', 114.6, 46], ['brute', 118, 44]],
  spoon: { x: 129.4 * T, w: 4 * T, h: 21.3 }, tie: [137.4, 21.9], hill: [156, 42],
  x0: 160 * T, H: [[0, 42], [240, 42], [430, 41.2], [680, 38.4], [980, 33.6], [1280, 29.8], [1520, 28], [1800, 25], [2150, 19.4], [2450, 15.2], [2700, 12.8], [2880, 12]],
  doors: [640, 1200, 1760, 2300], rain: [[330, 560], [860, 1120], [1420, 1690], [2010, 2240]], gate: 2840, ram: 190,
  knots: [[268.6, 31.5], [276.4, 33.5], [282.6, 31.5]], seat: 292, floor: 12, kettle: 280.5,
  cps: [[11, 0], [58, 0], [69, 10], [70, 21], [80, 44], [96.5, 44], [125, 20], [156, 42], [265, 12]],
  at(d) { const H = this.H; if (d <= 0) return this.y(H[0][1]); for (let i = 1; i < H.length; i++) if (d <= H[i][0]) { const [a, p] = H[i - 1], [b, q] = H[i], u = (d - a) / (b - a), w = u * u * (3 - 2 * u); return this.y(p + (q - p) * (w * 0.5 + u * 0.5)); } return this.y(H[H.length - 1][1]); },
};
const IFR_LAND = Land.make(IFR.cols, IFR.rows, m => {
  const f = (x0, x1, h0, h1, ch) => m.fill(x0, IFR.row(h1), x1 - x0 + 1, h1 - h0, ch), cut = (x0, x1, h0, h1) => m.clear(x0, IFR.row(h1), x1 - x0 + 1, h1 - h0), back = (x0, x1, h0, h1, ch) => m.wall(x0, IFR.row(h1), x1 - x0 + 1, h1 - h0, ch);
  m.ground(0, IFR.cols - 1, IFR.row(0)); f(12, 13, 0, 1); f(40, 42, 0, 1);
  // the wall and the fortress behind it: ledges, the moustache, the ramparts with two holes and a turret
  back(56, 84, 0, 44, 'j'); f(85, 120, 0, 44); f(63, 76, 9, 10); f(66, 76, 20, 21); f(IFR.stache.x0, IFR.stache.x1, 29, 30, '%'); f(77, 84, 42, 44); for (const [a, b] of IFR.gaps) cut(a, b, 30, 44); f(113, 115, 44, 46); f(77, 78, 44, 48);
  // the courtyard, the inner wall, the hill behind it
  f(121, 152, 0, 20); back(121, 145, 20, 38, 'j'); f(146, 152, 20, 54); f(153, 168, 0, 42);
  // the hall: a front wall with the gate in it, floor, roof
  f(256, 303, 0, IFR.floor); f(256, 259, 20, 44); f(256, 303, 40, 46); f(300, 303, 0, 46); back(256, 299, 12, 40, 'J');
  m.open(264, IFR.row(30), 4, 11); m.open(272.5 | 0, IFR.row(30), 5, 11);
  m.put(10, IFR.row(0) - 1, '1'); m.put(12, IFR.row(1) - 1, '2');
});
IFR.rock = () => {
  TERRAINS.fortice = { body: 'ice', col: '#4f9fc4', col2: '#3a7fb0', deep: '#142c5c', stone: '#a9e6f4', top: 'snow', grass: '#f2fbff', grass2: '#a9d4ec', flowers: [], under: 'icicles' };
  TERRAINS.forticeback = { body: 'ice', col: '#2f6c98', col2: '#27598a', deep: '#122550', stone: '#5aa8c8', top: 'none', grass: '#5a8ab0', grass2: '#3a6a94', flowers: [], under: '' };
  TERRAINS.forthall = { body: 'rock', col: '#33486e', col2: '#2a3a60', deep: '#10183a', stone: '#4c6a94', top: 'none', grass: '#5a7aa4', grass2: '#3a5684', flowers: [], under: '' };
  TERRAIN_BACKS.j = 'forticeback'; TERRAIN_BACKS.J = 'forthall';
};

// raiders: Pip in a horned helmet and furs, Bo in a round iron helmet with braids and a red-brown belt
defineOutfit('w34raid', {
  pip: [['furtrim', { col: '#f0e2c4', under: '#7a4a2e', belt: '#3f8f7a' }], ['viking', { col: '#c79a4a', horn: '#fff4d8', trim: '#7a4a2e' }]],
  bo: [['furtrim', { col: '#d9cdbb', under: '#3f6f52', belt: '#c9a13c' }], ['bowler', { col: '#9aa6b8', band: '#c9a13c' }]],
});
PICKUP_ART.rune = (c, t) => { c.save(); c.rotate(Math.sin((t || 0) * 2) * 0.1); c.fillStyle = '#1c3a5c'; rrOn(c, -7.6, -9.6, 15.2, 20, 5); c.fill(); c.fillStyle = '#7f93b4'; rrOn(c, -7, -10, 14, 18.6, 4.6); c.fill(); c.fillStyle = '#a9bcd8'; rrOn(c, -5.6, -9, 9, 15, 3.6); c.fill(); c.strokeStyle = '#1f7f86'; c.lineWidth = 3.4; c.lineCap = 'round'; const g = () => { c.beginPath(); c.moveTo(-1.6, -5.6); c.lineTo(-1.6, 5); c.moveTo(-1.6, -5.4); c.lineTo(3, -2); c.lineTo(-1.6, 0.6); c.stroke(); }; g(); c.strokeStyle = '#8ffbe2'; c.lineWidth = 1.7; g(); c.restore(); };

Object.assign(Sfx.extra, {
  ifThrow() { for (let i = 0; i < 3; i++) this.tone(420 + i * 60, 0.05, 'triangle', 0.035, 700, i * 0.06); },
  ifStick() { this.tone(1500, 0.05, 'square', 0.03, 700); this.noise(0.08, { f: 3200, to: 1200, vol: 0.09 }); },
  ifClang() { this.tone(820, 0.2, 'triangle', 0.05, 760); this.tone(1630, 0.14, 'square', 0.018, 1500); },
  ifTink() { this.tone(2300 + Math.random() * 500, 0.04, 'square', 0.014, 1800); },
  ifHorn(p) { const k = p || 1; this.tone(147 * k, 1.1, 'sawtooth', 0.045, 165 * k); this.tone(220 * k, 1, 'triangle', 0.04, 247 * k, 0.05); },
  ifArrows() { this.noise(1.2, { f: 2600, to: 1500, vol: 0.05 }); },
  ifBash() { this.noise(0.14, { f: 420, to: 130, vol: 0.14 }); this.tone(150, 0.14, 'square', 0.05, 70); },
  ifBreak() { this.noise(0.35, { f: 3800, to: 700, vol: 0.12 }); [2400, 1800, 2900].forEach((f, i) => this.tone(f, 0.09, 'square', 0.015, f * 0.6, i * 0.035)); },
  ifRumble() { this.noise(0.8, { f: 170, to: 80, vol: 0.14 }); this.tone(44, 0.7, 'sine', 0.07, 32); },
  ifSniff(p) { this.noise(0.4, { f: 500, to: 1500 * (p || 1), vol: 0.06 }); this.tone(120, 0.4, 'sawtooth', 0.03, 200 * (p || 1)); },
  ifChoo() { this.noise(1.2, { f: 3000, to: 260, vol: 0.2 }); this.tone(320, 0.5, 'sawtooth', 0.08, 60); },
  ifPop(p) { this.tone(700 * (p || 1), 0.1, 'square', 0.035, 1500 * (p || 1)); this.noise(0.08, { f: 1800, to: 600, vol: 0.08 }); },
  ifTwang() { this.tone(110, 0.5, 'sawtooth', 0.07, 60); this.tone(330, 0.3, 'triangle', 0.05, 90); },
  ifGate() { this.noise(1.4, { f: 700, to: 90, vol: 0.24 }); this.tone(70, 1.1, 'sawtooth', 0.1, 30); },
  ifGrowl(p) { const k = p || 1; this.tone(86 * k, 0.9, 'sawtooth', 0.075, 52 * k); this.tone(129 * k, 0.7, 'square', 0.03, 70 * k, 0.06); this.noise(0.7, { f: 300, to: 160, vol: 0.07 }); },
  ifBreath() { this.noise(1.9, { f: 900, to: 2600, vol: 0.13 }); this.tone(240, 1.7, 'sawtooth', 0.02, 420); },
  ifSlam() { this.noise(0.5, { f: 240, to: 70, vol: 0.2 }); this.tone(60, 0.5, 'sine', 0.12, 30); },
});

MODES.icefort = {
  medals: { bronze: 'Get the kettle back', goals: [{ key: 'time', gold: 175, silver: 280 }, { key: 'runes', gold: 50, silver: 30, more: true, word: 'rune stone' }, { key: 'knocks', gold: 4, silver: 12, word: 'knock' }] },
  medalValues() { return { runes: Pickups.got, knocks: G.falls + (G.mst.hits || 0) }; },
  stats() { return [['Rune stones', Pickups.got + ' of ' + Pickups.total], ['Knocks', G.falls + (G.mst.hits || 0)]]; },

  setup(st) {
    IFR.rock();
    Object.assign(st, {
      part: 1, cp: 0, hits: 0, told: {}, axeT: 0, throwT: 0, axes: [], up: 0, bashT: 0, holdT: 0, shA: 0, spikes: [[], []], air: [null, null], ice: [0, 0],
      vol: { t: 4.2, on: 0, horn: 0, zone: null }, arrows: [], stuck: [], blocks: [], balls: [], ballT: 2.5, drops: IFR.icicles.map(([x, h], i) => ({ i, x: x * T, y: IFR.y(h), h, t: 1.2 + i * 0.9, vy: 0, fall: 0 })),
      go: 0, face: { tickle: 0, t: 0, done: false }, foes: IFR.foes.map(([k, x, h], i) => ({ k, i, x: x * T, y: IFR.y(h), h, t: 1 + i * 0.4, hp: k === 'brute' ? 2 : 1, a: 0, dead: 0, vx: 0, vy: 0, rot: 0, hit: 0 })),
      cat: { tied: true, t: 0, arm: 0 }, ram: { on: false, d: 24, v: 0, t: 0, back: 0, done: false, rx: [60, 120], ry: [0, 0], rv: [0, 0], open: [0, 0, 0, 0] }, gate: 0,
      gi: { mode: 'sleep', t: 0, n: 0, cuts: 0, cut: [0, 0, 0], tx: 0, hx: 285 * T, hy: IFR.y(18), shake: 0, sad: 0 }, ket: { x: IFR.kettle * T, y: IFR.y(12), show: false, in: [false, false], t: 0 }, win: 0,
    });
    const block = (kind, x, h, w, hh, hp) => { const b = { kind, x, h, w, hh, hp, max: hp, hit: 0, n: st.blocks.length }; st.blocks.push(b); this.block(b, '%'); return b; };
    block('stakes', 26, 0, 2, 4, 3); block('stone', 130, 21, 2, 2, 3); for (const f of st.foes) if (f.k === 'brute') f.b = block('brute', Math.floor(f.x / T) - 1, f.h, 2, 5, 2);
    st.steps = IFR.steps.map(([x, h], i) => Movers.add({ kind: 'step', x: x * T - 36, y: IFR.y(h), w: 72, h: 9, i, sh: h, off: true, t: 0 }));
    st.lift = Movers.add({ kind: 'lift', x: IFR.lift.x, y: IFR.y(10), w: IFR.lift.w, h: 12 });
    st.spoon = Movers.add({ kind: 'spoon', x: IFR.spoon.x, y: IFR.y(IFR.spoon.h), w: IFR.spoon.w, h: 12 });
    st.deck = Movers.add({ kind: 'ram', x: IFR.x0 + 24, y: IFR.y(42) - 42, w: IFR.ram, h: 14 });
    st.hand = Movers.add({ kind: 'hand', x: 270 * T, y: IFR.y(13.6), w: 128, h: 14, off: true });
    const P = (n, x0, h0, x1, h1, up = 0) => Pickups.line('rune', n, x0 * T, IFR.y(h0) - 18, x1 * T, IFR.y(h1) - 18, up);
    P(3, 18, 0, 21, 0); P(3, 30, 0, 35, 0, 30); P(3, 40, 1, 42, 1, 30); P(2, 52, 0, 54, 0); for (const [x, h] of IFR.steps) P(1, x, h + 0.6, x, h + 0.6); P(3, 66, 10, 72, 10); P(3, 79.5, 14, 79.5, 19); P(2, 68, 21, 72, 21); P(3, 67, 30, 73, 30); P(4, 70, 35, 79, 47, 40);
    P(2, 84, 44, 87, 44); P(3, 91.5, 45.4, 95.5, 45.4, 34); P(2, 99.6, 44, 101, 44); P(3, 106.5, 45.4, 110.5, 45.4, 30); P(5, 122, 43, 125, 26); P(2, 141, 20, 143, 20); P(5, 137, 46, 153, 56, 200); P(2, 157, 42, 159, 42);
    for (const d of [480, 780, 900, 1340, 1500, 1900, 2050, 2420, 2600]) Pickups.add('rune', IFR.x0 + d, IFR.at(d) - 100, { r: 34 }); P(3, 266, 12, 274, 12); P(1, 270, 26, 270, 26); P(1, 278, 26, 278, 26);
    this.dress(st);
  },
  block(b, ch) { const L = G.level; for (let j = 0; j < b.hh; j++) for (let i = 0; i < b.w; i++) L.grid[IFR.row(b.h + b.hh) + j][b.x + i] = ch; },

  // ---------- small helpers
  mid: p => [p.x + p.w / 2, p.y + p.h / 2],
  say(st, k, secs = 9e9) { if (st.told[k] > G.time) return false; st.told[k] = G.time + secs; return true; },
  hOf: p => (IFR.F * T - (p.y + p.h)) / T,
  // is this hero behind or under Bo's shield?
  safe(st, p, r = 58) { const bo = G.players[1]; return bo.alive && st.up > 0.12 && (p === bo || (p.alive && Math.abs(p.x - bo.x) < (st.ram.on ? 96 : r) && Math.abs(p.y - bo.y) < 62)); },
  cover: (p) => IFR.cover.some(([a, b]) => p.x + p.w / 2 > a * T && p.x + p.w / 2 < b * T) || (p.x > 121 * T && p.x < 124.4 * T),
  // knocked over, not out
  ouch(st, p, dir, v = 170, up = 260) { if (!p.alive || (p.safeT || 0) > G.time || st.air[p.id]) return false; st.hits++; p.safeT = G.time + 1.5; if (!st.ram.on) { p.vx = dir * v; p.vy = -up; p.jumping = false; p.knockT = 0.3; } p.stun = 0.55; FX.hit(p.x + p.w / 2, p.y + p.h / 2, { k: 0.8, col: '#dff6ff' }); hitStop(0.05); Sfx.play('bonk'); return true; },
  // a flight from here to there along an arc that nobody can fall out of
  fly(st, k, x, h, up, d, end) {
    const p = G.players[k], a = st.air[k] = { x0: p.x, y0: p.y, x1: x * T - p.w / 2, y1: IFR.y(h) - p.h, up, d, t: 0, end };
    for (let i = 0; i < 24 && this.grazes(p, a); i++) a.up += 0.75;   // (higher, until the arc clears the stones in between)
    st.up = 0; p.jumping = false; p.grounded = false; p.onMover = null; p.offT = 0.1; p.coyote = 0;
  },
  arc(a, u) { return [a.x0 + (a.x1 - a.x0) * u, a.y0 + (a.y1 - a.y0) * u - a.up * T * 4 * u * (1 - u)]; },
  grazes(p, a) {
    for (let u = 0.04; u < 0.97; u += 0.01) { const [x, y] = this.arc(a, u); for (const c of [x, x + p.w]) for (const r of [y, y + p.h]) if (solidFor(tile(Math.floor(c / T), Math.floor(r / T)), p)) return true; }
    return false;
  },

  // ---------- Pip's axes
  targets(st) {
    const out = [], pip = G.players[0], h = this.hOf(pip), x = pip.x / T, A = (k, X, Y, r, o) => out.push(Object.assign({ k, x: X, y: Y, r }, o)), L = IFR.lift, both = m => m.on[0] && m.on[1];
    for (const s of st.steps) if (s.off && s.sh > h - 0.4 && s.sh < h + 5.4) A('step', s.x + 36, s.y - 2, 300, { s, w: (s.sh - h) * 26 });
    if (st.lift.y > IFR.y(L.h1) + 1 && !st.liftGo && G.players.every((p, i) => !p.alive || st.lift.on[i] || this.hOf(p) > 20) && (st.lift.on[0] || st.lift.on[1])) A('knot', L.knot[0] * T, IFR.y(L.knot[1]), 330);
    if (!st.face.done && !st.face.tickle && h > 29 && G.players.every(p => p.alive && Math.abs(this.hOf(p) - 30) < 1.2 && p.x > 64 * T && p.x < 76.6 * T)) A('nose', IFR.nose[0] * T, IFR.y(IFR.nose[1]), 330);
    for (const f of st.foes) if (!f.dead && f.k === 'bow' && Math.abs(h - f.h) < 6) A('bow', f.x, f.y - 24, 400, { f });
    if (st.cat.tied && both(st.spoon) && !st.blocks.find(b => b.kind === 'stone').hp) A('tie', IFR.tie[0] * T, IFR.y(IFR.tie[1]), 330);
    if (st.ram.on) IFR.doors.forEach((d, i) => { if (!st.ram.open[i] && d > st.ram.d + 60) A('door', IFR.x0 + d + 44, IFR.at(d) - 196, 760, { i }); });
    const g = st.gi; if (g.mode === 'up' && !g.cut[g.k] && st.hand.on[0]) A('chain', IFR.knots[g.k][0] * T, IFR.y(IFR.knots[g.k][1]), 420);
    void x; return out;
  },
  aim(st, p) { const [x, y] = this.mid(p); let b = null, bd = 1e9; for (const q of this.targets(st)) { const d = Math.hypot(q.x - x, q.y - y); if (d < q.r && d + (q.w || 0) < bd) { bd = d + (q.w || 0); b = q; } } return b; },
  throwAxe(st, p) {
    const [x, y] = this.mid(p), q = this.aim(st, p); st.axeT = 0.42; st.throwT = 0.24; Sfx.play('ifThrow'); if (q && Math.abs(q.x - x) > 8) p.face = q.x < x ? -1 : 1; const tx = q ? q.x : x + p.face * 210, ty = q ? q.y : y - 26;
    st.axes.push({ x0: x, y0: y - 8, x1: tx, y1: ty, t: 0, d: clamp(Math.hypot(tx - x, ty - y) / 880, 0.13, 0.5), q, back: false, a: 0 });
  },
  axeHit(st, a) {
    const q = a.q, X = q.x, Y = q.y; Sfx.play('ifStick'); FX.sparks(X, Y, 9, '#bff4ff');
    if (q.k === 'step') { const s = q.s; s.off = false; s.t = 1; FX.shards(X, Y, 9, ['#dff8ff', '#8fd8f0', '#4f9fc4'], 200); a.stay = true; return; }
    if (q.k === 'knot') { st.liftGo = 0.01; Sfx.play('ifTwang'); FX.word('Going up!', X - 60, Y - 20, '#ffe08a', 22); a.stay = true; }
    if (q.k === 'nose') { st.face.tickle = 0.01; Sfx.play('ifSniff'); }
    if (q.k === 'bow') this.pop(st, q.f, a.x1 > a.x0 ? 1 : -1);
    if (q.k === 'tie') { st.cat.tied = false; st.cat.t = 0.01; Sfx.play('ifTwang'); a.stay = true; }
    if (q.k === 'door') { st.ram.open[q.i] = 0.01; Sfx.play('ifTwang'); FX.word('Open!', X, Y - 24, '#ffe08a', 22); }
    if (q.k === 'chain') { const g = st.gi; g.cut[g.k] = 0.01; g.cuts++; g.mode = 'hurt'; g.t = 0; Sfx.play('ifBreak'); Sfx.play('ifGrowl', 1.2); fxShake(0.4); FX.word(g.cuts === 3 ? 'TIMBER!' : 'Snap!', X, Y + 26, '#ffe08a', 26); for (let i = 0; i < 5; i++) FX.shards(X + i * 14 - 28, Y, 4, ['#dff8ff', '#8fd8f0'], 260); }
  },
  // a frostling pops out of its boots
  pop(st, f, dir) { f.dead = 0.01; f.vx = dir * 260; f.vy = -430; Sfx.play('ifPop'); FX.dust(f.x, f.y - 14, 0, 9, '#ffffff'); FX.word(['Eep!', 'Yelp!', 'Oof!'][f.i % 3], f.x, f.y - 50, '#dff6ff', 18); hitStop(0.05); if (f.b) { f.b.hp = 0; this.block(f.b, '.'); } },

  // ---------- Bo's shield
  bash(st, p) {
    st.bashT = 0.3; Sfx.play('whoosh'); p.vx += p.face * 90; const x = p.x + p.w / 2 + p.face * 26, y = p.y + p.h / 2;
    for (const b of st.blocks) if (b.hp > 0 && x > b.x * T - 12 && x < (b.x + b.w) * T + 12 && y > IFR.y(b.h + b.hh) - 6 && y < IFR.y(b.h) + 40) {
      b.hp--; b.hit = 0.16; hitStop(b.hp ? 0.04 : 0.09); fxShake(b.hp ? 0.14 : 0.34); Sfx.play('ifBash'); FX.hit(x, y, { k: 0.8, col: '#fff0c8' }); const cx = (b.x + b.w / 2) * T, cols = b.kind === 'stakes' ? ['#a8703f', '#6b4630', '#d9a46a'] : ['#dff8ff', '#8fd8f0', '#7f93b4']; FX.shards(x, y, 9, cols, 280);
      if (b.kind === 'brute') { const f = st.foes.find(q => q.b === b); f.hit = 0.3; if (!b.hp) { this.pop(st, f, 1); f.vx = 330; f.vy = -760; FX.word('Off you go!', f.x, f.y - 90, '#ffe08a', 24); } }
      else if (!b.hp) { this.block(b, '.'); Sfx.play('ifBreak'); Cam.punch(0.05); FX.shards(cx, IFR.y(b.h + b.hh / 2), 24, cols, 420); FX.dust(cx, IFR.y(b.h), 1, 12, '#ffffff'); if (b.kind === 'stone') { st.balls.push({ x: b.x * T, y: IFR.y(b.h) - 30, vx: -190, vy: -200, a: 0, r: 30, big: true, t: 0 }); Sfx.play('ifRumble'); } }
      return true;
    }
    const dk = st.deck; if (!st.ram.on && !st.ram.done && dk.on[0] && dk.on[1]) { st.ram.on = true; st.ram.v = 30; dk.off = true; st.part = 5; Sfx.play('ifBash'); Sfx.play('ifHorn'); fxShake(0.3); HUD.chapter('The Ram!', 'Bo shields, Pip opens the doors'); G.players.forEach((q, k) => { st.ram.rx[k] = clamp(q.x + q.w / 2 - dk.x, 18, IFR.ram - 18); st.ram.ry[k] = 0; st.ram.rv[k] = 0; }); return true; }
    const g = st.gi, hd = st.hand; if (g.mode === 'rest' && Math.abs(x - hd.x - hd.w / 2) < hd.w / 2 + 34 && y > hd.y - 20) { Sfx.play('ifBash'); FX.hit(x, hd.y + 20, { k: 0.9, col: '#dff6ff' }); fxShake(0.2); g.poke = 0.3; if (hd.on[0]) { g.mode = 'lift'; g.t = 0; g.k = [0, 1, 2].find(i => !g.cut[i]); Sfx.play('ifGrowl', 1.5); FX.word('OWW!', IFR.seat * T - 60, IFR.y(29), '#dff6ff', 30); } else FX.word('Ow.', hd.x + hd.w / 2, hd.y - 30, '#dff6ff', 18); return true; }
    return false;
  },

  // ---------- before the heroes move
  pre(dt) {
    const st = G.mst, ps = G.players, [pip, bo] = ps;
    for (const p of ps) { const a = st.air[p.id]; if (!a || !p.alive) continue; a.t += dt; const u = Math.min(1, a.t / a.d); [p.x, p.y] = this.arc(a, u); p.vx = 0; p.vy = -PHYS.g * dt; p.stun = 0.02; if (Math.abs(a.x1 - a.x0) > 4) p.face = a.x1 > a.x0 ? 1 : -1; if (u >= 1) { st.air[p.id] = null; p.stun = 0; p.vy = 0; p.safeT = G.time + 1; Sfx.play('stomp'); FX.dust(p.x + p.w / 2, p.y + p.h, 0, 12, '#ffffff'); fxShake(0.2); if (a.end && p.id === 0) a.end(); } }
    if (pip.pendingAct) { pip.pendingAct = false; if (pip.alive && st.axeT <= 0 && !(pip.stun > 0.1) && !st.air[0]) this.throwAxe(st, pip); }
    if (bo.pendingAct) { bo.pendingAct = false; if (bo.alive && st.bashT <= 0 && !(bo.stun > 0.1) && !st.air[1] && !st.ket.in[1]) this.bash(st, bo); }
    // the shield comes up a moment after the bash and slows Bo down
    const want = bo.alive && bo.input.act && !(bo.stun > 0.1) && !st.air[1] && st.bashT < 0.2 && !st.ket.in[1]; st.up = clamp(st.up + (want ? dt * 7 : -dt * 6), 0, 1); if (st.up > 0.3 && bo.grounded) bo.vx = clamp(bo.vx, -128, 128);
    for (const p of ps) if (st.ice[p.id] > 0) { st.ice[p.id] -= dt; p.stun = Math.max(p.stun, 0.02); if (st.ice[p.id] <= 0) { Sfx.play('ifBreak'); FX.shards(p.x + 11, p.y + 13, 16, ['#dff8ff', '#8fd8f0', '#ffffff'], 300); } }
    this.movers(st, dt);
  },
  movers(st, dt) {
    // the scaffold flies up when the block of ice on its other end drops
    const l = st.lift, y1 = IFR.y(IFR.lift.h1); if (st.liftGo) { st.liftGo += dt; const u = clamp((st.liftGo - 0.25) / 1.5, 0, 1), e = u < 0.5 ? 2 * u * u : 1 - (2 - 2 * u) ** 2 / 2; Movers.to(l, l.x, IFR.y(10) + (y1 - IFR.y(10)) * e); if (u >= 1 && !l.on[0] && !l.on[1] && G.players.some(p => p.alive && this.hOf(p) < 13 && p.x > 60 * T) && st.part <= 3) { l.wait = (l.wait || 0) + dt; if (l.wait > 0.8) { l.wait = 0; st.liftGo = 0; st.liftDown = 1; Sfx.play('ifClang'); } } if (u >= 1 && !st.liftDone) { st.liftDone = true; Sfx.play('ifClang'); fxShake(0.25); FX.dust(l.x + l.w / 2, l.y, 0, 9, '#ffffff'); } }
    { // one of them is already far up: the lift takes the other one up by itself, nobody has to climb down for the knot
      const up = q => q.alive && !l.on[q.id] && (st.face.t || this.hOf(q) > 20), ps = G.players, alone = !st.liftGo && !(st.liftDown > 0) && ps.some(p => p.alive && l.on[p.id] && up(ps[1 - p.id]));
      l.alone = alone ? (l.alone || 0) + dt : 0; if (l.alone > 1) { l.alone = 0; st.liftGo = 0.01; Sfx.play('ifTwang'); }
    }
    if (!st.liftGo && st.liftDown > 0) { st.liftDown = Math.max(0, st.liftDown - dt); Movers.to(l, l.x, IFR.y(10) + (y1 - IFR.y(10)) * st.liftDown); st.liftDone = false; } const g = st.gi, h = st.hand; if (!h.off) { let y = IFR.y(13.6), x = h.x; if (g.mode === 'lift' || g.mode === 'up') { const u = g.mode === 'up' ? 1 : clamp(g.t / 0.75, 0, 1), e = u * u * (3 - 2 * u), X = (IFR.knots[g.k][0] + 2.2) * T - h.w / 2; y = IFR.y(13.6 + 10.8 * e) + (g.mode === 'up' ? Math.sin(g.t * 5) * 3 : 0); x = g.sx + (X - g.sx) * e; } Movers.to(h, x, y); if (g.poke > 0) g.poke -= dt; }
  },

  // ---------- everything else, after they have moved
  step(dt) {
    const st = G.mst, ps = G.players, [pip, bo] = ps; st.axeT -= dt; st.throwT = Math.max(0, st.throwT - dt); st.bashT = Math.max(0, st.bashT - dt); for (const b of st.blocks) b.hit = Math.max(0, b.hit - dt); Pickups.step();
    for (const a of st.axes) { a.t += dt; a.a += dt * 22; if (!a.back && a.t >= a.d) { if (a.q) { this.axeHit(st, a); if (a.stay) { a.dead = true; continue; } } else Sfx.play('ifTink'); a.back = true; a.t = 0; a.x0 = a.x1; a.y0 = a.y1; a.d = 0.3; } if (a.back) { a.x1 = pip.x + 11; a.y1 = pip.y + 8; if (a.t >= a.d) a.dead = true; } } st.axes = st.axes.filter(a => !a.dead);
    this.partNow(st); if (st.part === 2) this.sniffUp(st, dt); this.volley(st, dt); this.wallStep(st, dt); this.foesStep(st, dt); this.catStep(st, dt); this.ramStep(st, dt); this.hall(st, dt); this.end(st, dt); this.mood(st, dt); this.look(st, dt); void bo;
    for (const p of ps) if (p.alive && !st.air[p.id] && !st.ram.on && !st.win && p.x > 86 * T && p.x < 118 * T && this.hOf(p) < 40.5) { Sfx.play('ifBreak'); kill(p); }
    for (const p of ps) if (!p.alive) G.spawnPts[p.id] = this.spot(st, p);
  },
  // one of them waits on a ledge and the other has been far below for a good while (sooner when out of the picture): the stone face breathes in, and up they come
  sniffUp(st, dt) {
    const ps = G.players, on = p => p.alive && !st.air[p.id] && (p.grounded || p.onMover === st.lift), up = ps.find(p => on(p) && this.hOf(p) > 9.6 && this.hOf(p) < 31.4 && p.x > 62 * T && p.x < 83 * T && this.hOf(p) - this.hOf(other(p)) > 7), p = up && other(up);
    st.behind = p && p.alive && !st.air[p.id] && !(st.liftGo && !st.liftDone) ? (st.behind || 0) + dt * (p.y > Cam.y + H / Cam.z ? 2.5 : 1) : Math.max(0, (st.behind || 0) - dt * 3); if (!p || st.behind < 12) return;
    st.behind = 0; Sfx.play('ifSniff', 0.8); Sfx.play('ifSniff', 1.2); fxShake(0.25); FX.word('SNIIIFF!', 70 * T, IFR.y(34), '#ffffff', 34); FX.word('Whoooa!', p.x + 11, p.y - 40, '#dff6ff', 22); FX.dust(p.x + 11, p.y + 26, 0, 14, '#ffffff');
    this.fly(st, p.id, clamp((up.x + 11) / T - 2, 64, 79), Math.round(this.hOf(up)), 2.5, 1.4);
  },
  partNow(st) {
    const ps = G.players, any = f => ps.some(p => p.alive && (p.grounded || p.onMover) && f(p.x / T, this.hOf(p))), c = i => { if (st.cp < i) st.cp = i; }, part = (n, t, s) => { if (st.part < n) { st.part = n; HUD.chapter(t, s); } };
    if (any((x, h) => x > 55.5 && h < 9)) { c(1); part(2, 'The Wall', 'Pip’s axes are the steps'); } if (any((x, h) => x > 62 && x < 78 && h > 9.8 && h < 12)) c(2); if (any((x, h) => x > 65 && x < 83 && h > 20.8 && h < 23)) c(3); if (any((x, h) => x > 76.5 && h > 43.8)) { c(4); part(3, 'The Ramparts', 'Archers for Pip, brutes for Bo'); } if (any((x, h) => x > 95 && h > 43.8 && x < 121)) c(5); if (any((x, h) => x > 121 && x < 146 && h > 19.8 && h < 23)) { c(6); part(4, 'The Courtyard', 'That catapult looks fast'); }
  },
  spot(st, p) {
    const o = other(p), k = p.id, c = IFR.cps[st.cp]; if (o.alive && !st.air[1 - k] && (o.grounded || o.onMover) && !(o.onMover && (o.onMover.kind === 'step' || o.onMover.kind === 'hand'))) return { x: o.x + (k ? 5 : -5), y: o.y - 24 }; if (st.part >= 6) return { x: 265 * T + k * 30, y: IFR.y(12) - 30 }; return { x: c[0] * T + k * 26, y: IFR.y(c[1]) - 30 };
  },
  onKill(p) { const st = G.mst; st.air[p.id] = null; st.ice[p.id] = 0; },
  onRespawn(p) { p.safeT = G.time + 1.2; },

  // arrows by the hundred: a horn, streaks of shadow on the snow, then the sky empties
  volley(st, dt) {
    const v = st.vol, ps = G.players, live = ps.filter(p => p.alive), mx = live.reduce((a, p) => a + p.x, 0) / Math.max(1, live.length) / T, r = st.ram; let zone = null, every = 4.4, len = 1.7; if (st.part === 1 && mx > 13.5 && mx < 55) zone = [13.6, 55.4]; else if (st.part === 4 && !st.air[0] && !st.air[1]) { zone = [121, 146]; every = 5.2; len = 1.5; }
    if (r.on) { const q = IFR.rain.findIndex(([a, b]) => r.d + 90 > a - 150 && r.d + 90 < b); if (q >= 0 && !v.on && v.q !== q) { v.q = q; v.t = 0; v.horn = 1; Sfx.play('ifHorn', 1.2); } if (q >= 0 && r.d + 90 > IFR.rain[q][0] && !v.on) { v.on = 0.01; v.horn = 0; v.len = 9; Sfx.play('ifArrows'); } if (q < 0) { v.on = 0; v.horn = 0; } v.zone = 'ram'; }
    else { v.zone = zone; if (!zone) { v.on = 0; v.horn = 0; v.t = Math.max(v.t, 1.6); return; } if (!v.on) { v.t -= dt; if (v.t < 1.15 && !v.horn) { v.horn = 0.01; Sfx.play('ifHorn'); } if (v.t <= 0) { v.on = 0.01; v.horn = 0; v.len = len; v.t = every; Sfx.play('ifArrows'); } } }
    if (v.horn) v.horn += dt; if (!v.on) return; v.on += dt;
    const V = Cam.view(); if (Math.random() < dt * 90) st.arrows.push({ rain: true, x: V.x + Math.random() * (V.w + 260), y: V.y - 30, vx: -340, vy: 900, t: 0 });
    for (const p of live) { if (this.safe(st, p) || this.cover(p) && !r.on || st.air[p.id]) { if (p.id === 1 && st.up > 0.12 && Math.random() < dt * 14) { Sfx.play('ifTink'); FX.sparks(p.x + 11 + (Math.random() - 0.5) * 50, p.y - 26, 3, '#ffe9b0', -1.57, 1, 160); st.spikes[1].length < 9 && st.spikes[1].push((Math.random() - 0.5) * 44); } continue; } if (v.on > 0.3 && Math.random() < dt * 5 && this.ouch(st, p, -1, 120, 200)) st.spikes[p.id].push(G.time + 5); }
    if (v.on > v.len && v.zone !== 'ram') v.on = 0;
  },
  arrowsStep(st, dt) {
    const bo = G.players[1]; for (const a of st.arrows) { a.t += dt; if (!a.rain) a.vy += 120 * dt; a.x += a.vx * dt; a.y += a.vy * dt; if (a.rain) { if (st.up > 0.2 && bo.alive && Math.abs(a.x - bo.x - 11) < 36 && a.y > bo.y - 30 && a.y < bo.y + 20) { a.dead = true; continue; } const c = IFR.cover.find(q => a.x > q[0] * T && a.x < q[1] * T); const gy = c && !st.ram.on ? IFR.y(3.1) : this.ground(a.x, a.y); if (a.y > gy) { a.dead = true; if (a.y - gy > 26) continue; if (st.stuck.length > 90) st.stuck.shift(); st.stuck.push({ x: a.x, y: gy, t: 0, r: Math.random() * 0.2 }); if (Math.random() < 0.3) FX.dust(a.x, gy, 0, 1, '#ffffff'); } if (a.t > 2) a.dead = true; continue; }
      if (st.up > 0.12 && bo.alive && Math.abs(a.x - bo.x - 11) < 26 && Math.abs(a.y - bo.y - 12) < 30) { a.dead = true; Sfx.play('ifClang'); FX.sparks(a.x, a.y, 8, '#ffe9b0'); st.spikes[1].push(8); continue; } for (const p of G.players) if (p.alive && Math.abs(a.x - p.x - 11) < 13 && Math.abs(a.y - p.y - 13) < 17 && !a.dead) { a.dead = true; if (this.ouch(st, p, Math.sign(a.vx), 210)) st.spikes[p.id].push(G.time + 5); } if (a.t > 3) a.dead = true; }
    st.arrows = st.arrows.filter(a => !a.dead); for (const s of st.stuck) s.t += dt; st.stuck = st.stuck.filter(s => s.t < 9); if (st.spikes[1].length > 9) st.spikes[1].shift(); if (st.up <= 0 && st.vol.on <= 0 && Math.random() < dt * 2) st.spikes[1].shift();
  },
  // the first solid thing below (x, y)
  ground(x, y) { const st = G.mst; if (x > 168 * T && x < 256 * T) { const d = x - IFR.x0; return st.ram.on && d > st.ram.d && d < st.ram.d + IFR.ram ? IFR.at(d) - 52 : IFR.at(d); } const c = Math.floor(x / T); for (let r = Math.max(0, Math.floor(y / T)); r < IFR.rows; r++) if (tile(c, r) === '#') return r * T; return 1e9; },

  // ---------- the wall: snowballs along the first ledge, icicles, the face
  wallStep(st, dt) {
    const ps = G.players, bo = ps[1], live = ps.filter(p => p.alive), on = live.some(p => p.x > 61 * T && p.x < 84 * T && this.hOf(p) > 7.4 && this.hOf(p) < 14) && !st.liftGo && !st.lift.on[0] && !st.lift.on[1];
    if (on) { st.ballT -= dt; if (st.ballT <= 0) { st.ballT = 3.6; st.balls.push({ x: 82 * T, y: IFR.y(15), vx: -60, vy: 0, a: 0, r: 23, t: 0 }); Sfx.play('ifRumble'); st.window = 0.8; } } if (st.window > 0) st.window -= dt;
    for (const b of st.balls) {
      b.t += dt; b.vy += 1300 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.a += b.vx * dt / b.r; const c = Math.floor(b.x / T), r = Math.floor((b.y + b.r) / T); if (b.vy > 0 && '#%'.includes(tile(c, r)) || (b.x > IFR.lift.x && b.x < IFR.lift.x + IFR.lift.w && b.vy > 0 && Math.abs(b.y + b.r - st.lift.y) < 16)) { b.y = Math.min(b.y, (b.x > IFR.lift.x && b.x < IFR.lift.x + IFR.lift.w && b.big !== true && Math.abs(b.y + b.r - st.lift.y) < 16 ? st.lift.y : r * T) - b.r); if (b.vy > 260) { Sfx.play('stomp'); FX.dust(b.x, b.y + b.r, 0, 6, '#ffffff'); } b.vy = 0; b.vx += ((b.big ? -210 : -215) - b.vx) * Math.min(1, dt * 3); }
      for (const p of live) if (!b.dead && Math.hypot(p.x + 11 - b.x, p.y + 13 - b.y) < b.r + 15) { if (st.up > 0.12 && (p === bo || Math.abs(p.x - bo.x) < 50)) { b.dead = true; Sfx.play('ifClang'); FX.word('CLANG!', b.x, b.y - 40, '#ffe08a', 24); hitStop(0.05); } else if (this.ouch(st, p, -1, 230)) b.dead = true; } if (b.dead || b.t > 7) { b.dead = true; FX.shards(b.x, b.y, 14, ['#ffffff', '#cfe2f7', '#a9c4e8'], 300); FX.dust(b.x, b.y, 0, 8, '#ffffff'); }
    } st.balls = st.balls.filter(b => !b.dead);
    const near = live.some(p => p.x > 57 * T && p.x < 77 * T && this.hOf(p) > 20.5 && this.hOf(p) < 31) && !st.face.tickle;
    for (const d of st.drops) { if (d.fall) { d.vy += 1500 * dt; d.y += d.vy * dt; for (const p of live) if (Math.abs(p.x + 11 - d.x) < 21 && d.y + 40 > p.y && d.y < p.y + p.h) { d.fall = 0; if (this.safe(st, p)) { Sfx.play('ifClang'); } else this.ouch(st, p, p.x < d.x ? -1 : 1, 120, 100); } if (d.y > this.ground(d.x, IFR.y(d.h)) - 36) d.fall = 0; if (!d.fall) { Sfx.play('ifBreak'); FX.shards(d.x, d.y + 30, 14, ['#dff8ff', '#8fd8f0', '#ffffff'], 260); d.t = 2.4 + d.i * 0.5; d.y = IFR.y(d.h); d.vy = 0; d.grow = 0; } } else { d.grow = Math.min(1, (d.grow === undefined ? 1 : d.grow) + dt * 0.8); if (near) d.t -= dt; if (d.t <= 0) { d.fall = 1; Sfx.play('ifTink'); } } }
    // ah ... ah ... choo
    const f = st.face; if (f.tickle && !f.done) { const was = f.tickle; f.tickle += dt; if (was < 0.7 && f.tickle >= 0.7) { Sfx.play('ifSniff', 1.2); FX.word('Ah...', 74 * T, IFR.y(36), '#dff6ff', 26); } if (was < 1.45 && f.tickle >= 1.45) { Sfx.play('ifSniff', 1.6); FX.word('AAH...', 75 * T, IFR.y(37), '#dff6ff', 34); } if (f.tickle > 2.15) { f.done = true; f.t = 0.01; Sfx.play('ifChoo'); fxShake(1); Cam.punch(0.1); FX.word('CHOO!!', 70 * T, IFR.y(35), '#ffffff', 54); Lumen.flash('#e8fbff', 0.35); for (let i = 0; i < 26; i++) { FX.dust(70 * T + (Math.random() - 0.5) * 200, IFR.y(31), 0, 2, '#ffffff'); } FX.shards(70 * T, IFR.y(31), 40, ['#ffffff', '#dff8ff', '#8fd8f0'], 700); G.players.forEach((p, k) => { if (p.alive) this.fly(st, k, IFR.top[0] + k * 1.6 - 0.8, IFR.top[1], 12, 1.5 + k * 0.06); }); if (!G.manual) st.slowT = 0.9; } }
    // whoever tumbled back down: the lift goes up again by itself and the nose is still ticklish
    if (f.t) { f.t += dt; const low = live.find(p => !st.air[p.id] && f.t > 3 && this.hOf(p) > 29 && this.hOf(p) < 31.4 && p.x > 64 * T && p.x < 77 * T), l = st.lift; f.again = low ? (f.again || 0) + dt : 0; if (low && f.again > 1) { f.again = 0; Sfx.play('ifChoo'); fxShake(0.5); FX.word('CHOO!', 70 * T, IFR.y(34), '#ffffff', 40); FX.dust(70 * T, IFR.y(31), 0, 20, '#ffffff'); this.fly(st, low.id, IFR.top[0], IFR.top[1], 12, 1.5); } }
    this.arrowsStep(st, dt);
  },

  // ---------- the ramparts
  foesStep(st, dt) {
    const ps = G.players, live = ps.filter(p => p.alive); for (const f of st.foes) {
      f.hit = Math.max(0, f.hit - dt); if (f.dead) { if (f.dead < 3) { f.dead += dt; f.vy += 1200 * dt; f.x += f.vx * dt; f.y += f.vy * dt; f.rot += dt * 9 * Math.sign(f.vx); } continue; }
      const p = live.filter(q => Math.abs(this.hOf(q) - f.h) < 7 && Math.abs(q.x - f.x) < 430).sort((a, b) => Math.abs(a.x - f.x) - Math.abs(b.x - f.x))[0]; if (!p || st.part !== 3) { f.t = Math.max(f.t, 0.9); f.a = 0; continue; } f.dir = p.x < f.x ? -1 : 1; f.t -= dt;
      if (f.k === 'bow') { f.a = clamp(1 - f.t / 0.8, 0, 1); if (f.t <= 0) { f.t = 2.3; const d = Math.abs(p.x - f.x), s = 400; st.arrows.push({ x: f.x + f.dir * 18, y: f.y - 24, vx: f.dir * s, vy: (p.y + 12 - f.y + 24) / Math.max(0.25, d / s) - 60 * d / s, t: 0 }); Sfx.play('ifTwang'); } }
      else { f.a = clamp(1 - f.t / 0.55, 0, 1); if (f.t <= 0) { f.t = 2; f.swing = 0.3; Sfx.play('ifSlam'); fxShake(0.15); for (const q of live) if (Math.abs(q.x + 11 - f.x) < 92 && Math.abs(this.hOf(q) - f.h) < 1.6 && !this.safe(st, q)) this.ouch(st, q, -1, 260); else if (Math.abs(q.x + 11 - f.x) < 92 && this.safe(st, q) && q.id === 1) { Sfx.play('ifClang'); FX.sparks(q.x + 22, q.y, 12, '#ffe9b0'); } } f.swing = Math.max(0, (f.swing || 0) - dt); }
    }
  },
  // ---------- the catapult
  catStep(st, dt) { const c = st.cat; if (c.tied || !c.t) return; const was = c.t; c.t += dt; c.arm = clamp((c.t - 0.12) / 0.16, 0, 1); if (was < 0.14 && c.t >= 0.14) { Sfx.play('ifTwang'); Sfx.play('ifClang'); fxShake(0.7); Cam.punch(0.08); st.spoon.off = true; FX.dust(131 * T, IFR.y(21), 0, 18, '#ffffff'); FX.word('YAAAAH!', 133 * T, IFR.y(27), '#ffe08a', 40); G.players.forEach((p, k) => { if (p.alive) this.fly(st, k, IFR.hill[0] + k * 1.8 - 0.9, IFR.hill[1], 26, 2.5 + k * 0.05, () => { st.cp = 7; if (st.part < 5) HUD.say('A battering ram! Hop on.', 3); }); }); if (!G.manual) st.slowT = 1.5; } },

  // ---------- the ram
  ramPt(st, rx) { const r = st.ram, L = IFR.ram, a = IFR.at(r.d + 26), b = IFR.at(r.d + L - 26), u = (rx - 26) / (L - 52); return [IFR.x0 + r.d + rx, a + (b - a) * u - 42 + (r.on ? Math.sin(r.d * 0.09 + rx * 0.02) * Math.min(2.4, r.v * 0.01) : 0), Math.atan2(b - a, L - 52)]; },
  ramStep(st, dt) {
    const r = st.ram, ps = G.players; if (!r.on) { if (r.done) r.t += dt; return; } r.t += dt; const slope = (IFR.at(r.d + 150) - IFR.at(r.d + 40)) / 110;
    if (r.back > 0) { r.back -= dt; r.v += (-90 - r.v) * Math.min(1, dt * 8); if (r.back <= 0) r.v = 20; } else r.v = Math.min(r.v + (60 + slope * 420) * dt, r.d > 2380 ? 420 : 262); r.d = Math.max(24, r.d + r.v * dt); if (Math.random() < dt * r.v * 0.16) FX.dust(IFR.x0 + r.d + 20 + Math.random() * 150, IFR.at(r.d + 90) + 2, -1, 1, '#ffffff'); if (Math.floor(r.d / 46) !== Math.floor((r.d - r.v * dt) / 46)) Sfx.play('ifTink');
    IFR.doors.forEach((d, i) => { if (r.open[i]) { r.open[i] += dt; return; } if (r.d + IFR.ram + 16 > d && r.back <= 0) { r.back = 0.9; r.v = -230; st.hits++; Sfx.play('ifBash'); Sfx.play('ifClang'); fxShake(0.5); FX.shards(IFR.x0 + d, IFR.at(d) - 60, 18, ['#dff8ff', '#8fd8f0', '#a8703f'], 380); FX.word('BONK!', IFR.x0 + d - 40, IFR.at(d) - 120, '#ffe08a', 34); ps.forEach((p, k) => { r.rv[k] = -260; }); } });
    ps.forEach((p, k) => { if (!p.alive) return; const inp = p.stun > 0.05 ? {} : p.input, v = ((inp.right ? 1 : 0) - (inp.left ? 1 : 0)) * (k && st.up > 0.3 ? 80 : 150); r.rx[k] = clamp(r.rx[k] + v * dt - (r.back > 0.6 ? 60 * dt : 0), 16, IFR.ram - 16); if (v) p.face = Math.sign(v); if (p.pendingJump) { p.pendingJump = false; if (r.ry[k] >= 0 && !(p.stun > 0.05)) { r.rv[k] = -430; Sfx.play('jump', k); } } r.rv[k] += 1500 * dt; r.ry[k] = Math.min(0, r.ry[k] + r.rv[k] * dt); if (r.ry[k] === 0) r.rv[k] = 0; const [x, y] = this.ramPt(st, r.rx[k]); p.x = x - p.w / 2; p.y = y - p.h + r.ry[k]; p.vx = 0; p.vy = 0; p.grounded = r.ry[k] === 0; p.jumping = false; p.onMover = null; p.runT = 0; });
    if (r.d + IFR.ram + 10 > IFR.gate) { r.on = false; r.done = true; r.t = 0; st.gate = 0.01; st.part = 6; st.cp = 8; st.vol.on = 0; Sfx.play('ifGate'); Sfx.play('ifBreak'); fxShake(1); Cam.punch(0.12); hitStop(0.12); Lumen.flash('#fff2d0', 0.5); const X = IFR.x0 + IFR.gate; for (let i = 0; i < 5; i++) { FX.shards(X, IFR.y(13 + i * 1.5), 16, ['#a8703f', '#6b4630', '#dff8ff', '#8fd8f0', '#4b4f63'], 620); FX.dust(X + 20, IFR.y(12.4 + i), 1, 8, '#ffffff'); } FX.word('BOOM!!', X + 60, IFR.y(21), '#ffe08a', 60); if (!G.manual) st.slowT = 1.1; ps.forEach((p, k) => { if (p.alive) this.fly(st, k, 265.5 + k * 2, 12, 4.4, 1 + k * 0.08); }); }
  },

  // ---------- the hall: Hrim. His hand comes down on somebody and stays; Pip stands on it, Bo bashes it, up it goes
  hall(st, dt) {
    const g = st.gi, ps = G.players, [pip, bo] = ps, live = ps.filter(p => p.alive), hd = st.hand; if (st.gate) st.gate += dt; if (st.part < 6 || st.win) return; g.t += dt; g.cut = g.cut.map(c => (c ? c + dt : 0)); const to = m => { g.mode = m; g.t = 0; };
    if (g.mode === 'sleep') { if (st.gate > 1.9 && live.length) { to('wake'); Sfx.play('ifGrowl'); HUD.chapter('Hrim the Frost Giant', 'He is not a morning person'); fxShake(0.6); } }
    else if (g.mode === 'wake') { if (g.t > 1.5) to('idle'); }
    else if (g.mode === 'idle') { hd.off = true; if (g.t > 0.75 && live.length) { if (g.n % 2 === 1) { to('inhale'); Sfx.play('ifSniff', 1.5); } else { to('aim'); g.tg = (live[(g.n >> 1) % live.length] || live[0]).id; g.tx = ps[g.tg].x; Sfx.play('ifGrowl', 1.3); } g.n++; } }
    else if (g.mode === 'aim') { const p = ps[g.tg]; if (g.t < 0.62 && p.alive) g.tx += clamp(p.x + 11 - g.tx, -420 * dt, 420 * dt); g.tx = clamp(g.tx, 265 * T, 283.4 * T); if (g.t > 0.95) to('fall'); }
    else if (g.mode === 'fall') { if (g.t > 0.13) { to('rest'); Sfx.play('ifSlam'); Sfx.play('ifRumble'); fxShake(0.7); Cam.kick(0, 12); FX.dust(g.tx - 50, IFR.y(12), -1, 9, '#ffffff'); FX.dust(g.tx + 50, IFR.y(12), 1, 9, '#ffffff'); FX.shards(g.tx, IFR.y(12.3), 18, ['#dff8ff', '#8fd8f0', '#7f93b4'], 360); for (const p of live) if (Math.abs(p.x + 11 - g.tx) < 62 && this.hOf(p) < 16) { if (this.safe(st, p, 40)) { Sfx.play('ifClang'); FX.word('CLANG!', p.x + 11, p.y - 30, '#ffe08a', 24); p.x = p.x + 11 < g.tx ? g.tx - 90 : g.tx + 68; } else { this.ouch(st, p, p.x + 11 < g.tx ? -1 : 1, 300); p.x = p.x + 11 < g.tx ? g.tx - 88 : g.tx + 66; } p.x = clamp(p.x, 261 * T, 288 * T); } hd.off = false; hd.x = g.tx - hd.w / 2; hd.y = IFR.y(13.6); g.sx = hd.x; } }
    else if (g.mode === 'rest') { if (g.t > (hd.on[0] ? 7 : 5)) { to('idle'); hd.off = true; } }
    else if (g.mode === 'lift') { if (g.t > 0.78) to('up'); }
    else if (g.mode === 'up') { if (g.t > 5 || !pip.alive || (g.t > 0.4 && !hd.on[0] && this.hOf(pip) < 22)) { to('idle'); hd.off = true; } }
    else if (g.mode === 'hurt') { if (g.t < 0.5) fxShake(0.12); if (g.t > 0.55) { hd.off = true; } if (g.cuts >= 3 && g.t > 0.9) { to('beaten'); Sfx.play('ifGate'); fxShake(1); Cam.punch(0.1); Lumen.flash('#e8fbff', 0.35); FX.word('BONK!', IFR.seat * T, IFR.y(28), '#ffe08a', 50); for (let i = 0; i < 4; i++) FX.shards(IFR.seat * T - 60 + i * 40, IFR.y(27), 14, ['#dff8ff', '#8fd8f0', '#d8c4a0'], 520); const L = G.level; for (let c = 283; c <= 289; c++) for (let r = IFR.row(46); r < IFR.row(40); r++) L.grid[r][c] = '.'; if (!G.manual) st.slowT = 0.8; } else if (g.cuts < 3 && g.t > 1.3) to('idle'); }
    else if (g.mode === 'inhale') { if (g.t > 1.15) { to('blow'); Sfx.play('ifBreath'); fxShake(0.3); } }
    else if (g.mode === 'blow') { if (g.t < 1.7) for (const p of live) { if (this.safe(st, p, 96) && (p === bo || p.x < bo.x + 14)) { p.vx = Math.max(p.vx - 260 * dt, -40); if (p === bo && Math.random() < dt * 40) FX.sparks(p.x + 30, p.y + 6, 2, '#dff8ff', -2.6, 0.9, 260); } else if (g.t > 0.25 && !st.ice[p.id] && (p.safeT || 0) < G.time) { st.hits++; st.ice[p.id] = 1.7; p.safeT = G.time + 3.4; p.vx = -300; p.vy = -120; Sfx.play('ifBreak'); FX.word('Brrr!', p.x + 11, p.y - 20, '#dff8ff', 22); } } if (g.t > 2) to('idle'); }
    else if (g.mode === 'beaten') { g.sad = Math.min(1, g.t / 1.2); const k = st.ket; if (g.t > 0.7 && !k.show) { k.show = true; k.t = 0; Sfx.play('ifClang'); } }
  },
  // the kettle, and the way out
  end(st, dt) {
    if (st.slowT > 0) { st.slowT -= dt; G.slow = st.slowT > 0 && isLive() ? 0.42 : 1; } const k = st.ket, ps = G.players, g = st.gi; if (!k.show) return; k.t += dt;
    if (!st.win) {
      if (k.t < 0.9) { const u = k.t / 0.9; k.x = (IFR.seat - 3 - (IFR.seat - 3 - IFR.kettle) * u) * T; k.y = IFR.y(12) - Math.abs(Math.sin(u * 6.28)) * 90 * (1 - u); if (k.t + dt >= 0.9) { Sfx.play('ifClang'); fxShake(0.2); } return; } k.x = IFR.kettle * T; k.y = IFR.y(12);
      ps.forEach((p, i) => { if (p.alive && !k.in[i] && Math.abs(p.x + 11 - k.x) < 44 && this.hOf(p) < 15.4 && !(st.ice[i] > 0)) { k.in[i] = true; Sfx.play('ifClang'); FX.word(i ? 'Mine!' : 'In!', k.x, k.y - 90, '#ffe08a', 20); } if (k.in[i]) this.sit(st, p, i); });
      if (k.in[0] && k.in[1]) { k.go = (k.go || 0) + dt; if (k.go - dt < 0.5 && k.go >= 0.5) { Sfx.play('ifSniff', 1.4); FX.word('Ah... AAH...', IFR.seat * T - 60, IFR.y(29), '#dff6ff', 30); } if (k.go > 1.7) { st.win = 0.01; Sfx.play('ifChoo'); Sfx.play('roundWin'); fxShake(1); Cam.punch(0.1); FX.word('CHOO!!', IFR.seat * T - 90, IFR.y(26), '#ffffff', 56); for (let i = 0; i < 20; i++) FX.dust(k.x + 60 + Math.random() * 100, k.y - Math.random() * 90, -1, 2, '#ffffff'); if (!G.manual) st.slowT = 0.7; } } return;
    }
    st.win += dt; const u = Math.min(1, st.win / 3.6), e = 1 - (1 - u) ** 2; k.x = (IFR.kettle + (286.5 - IFR.kettle) * Math.min(1, u * 5) - Math.max(0, u - 0.56) ** 2 * 38) * T; k.y = IFR.y(12) - e * 46 * T; k.a = Math.sin(st.win * 2.2) * 0.3 * Math.min(1, st.win); ps.forEach((p, i) => { if (!p.alive) return; this.sit(st, p, i); }); if (Math.random() < dt * 40) FX.glint(k.x + (Math.random() - 0.5) * 70, k.y - 20 + Math.random() * 60, '#dff8ff', 8); if (st.win > 1 && !st.sky) { st.sky = true; Sfx.play('vikingCheer'); HUD.chapter('SKOL!', 'The feast is saved'); } if (st.win > 4.4 && !st.over) { st.over = true; G.slow = 1; levelClear(); } void g;
  },
  sit(st, p, i) { const k = st.ket, a = k.a || 0, dx = i ? 19 : -19, dy = -74; p.x = k.x + dx * Math.cos(a) - dy * Math.sin(a) - p.w / 2; p.y = k.y + dx * Math.sin(a) + dy * Math.cos(a) - 8; p.vx = 0; p.vy = 0; p.grounded = true; p.stun = 0.05; p.jumping = false; p.pendingJump = false; p.safeT = G.time + 1; },

  mood(st, dt) {
    for (const p of G.players) if (p.alive && (st.air[p.id] || st.win || st.ket.in[p.id])) p.stun = 0; // (flying is not being dizzy)
    const ps = G.players, g = st.gi, pt = st.part; ps.forEach((p, k) => { p.pose = null; p.hands = null; if (st.air[k]) p.pose = 'cheer'; else if (k === 1 && st.up > 0.3) p.pose = this.overhead(st) ? 'carry' : 'push'; else if (st.win || st.ket.in[k]) p.pose = 'cheer'; if (p.pose) p._poseT = undefined; p.mood = st.win ? 'happy' : st.air[k] ? 'wow' : st.ice[k] > 0 ? 'dizzy' : k === 1 && st.up > 0.3 ? 'fierce' : st.vol.on || st.vol.horn || st.ram.on || g.mode === 'aim' || g.mode === 'inhale' || st.face.tickle ? 'scared' : null; });
    const c = Cam.cfg, live = ps.filter(p => p.alive); let z = 1.22, y = 0.62, look = 80; Cam.lead = null; if (!live.length) return; const mx = live.reduce((a, p) => a + p.x, 0) / live.length, h = live.reduce((a, p) => a + this.hOf(p), 0) / live.length;
    if (st.win) { z = st.win > 1 ? 1.24 : 0.9; y = 0.52; Cam.lead = { x: st.ket.x - 60, y: st.ket.y - 150 }; } else if (st.air[0] || st.air[1]) { const a = st.air[0] || st.air[1]; if (a.up > 20) { z = 0.72; y = 0.42; } else z = 0.96; } else if (pt === 2) { z = 1.02; y = 0.7; look = 0; Cam.lead = { x: 70 * T, y: live[0].y - 190 }; if (h > 22 || st.face.tickle) { z = 0.92; Cam.lead = { x: 72 * T, y: IFR.y(39) }; } } else if (st.ram.on) { z = 0.92; y = 0.66; look = 0; Cam.lead = { x: IFR.x0 + st.ram.d + 640, y: IFR.at(st.ram.d + 400) - 90 }; } else if (pt === 4) { z = 1; Cam.lead = { x: 136 * T, y: IFR.y(27) }; } else if (pt === 6) { z = 0.92; y = 0.56; look = 0; Cam.lead = { x: 290 * T, y: IFR.y(29) }; } else if (pt === 3 && h < 43 && mx > 120 * T) { z = 1; y = 0.4; } else if (pt === 3) { z = 1.12; look = 110; } else if (mx > 150 * T) { z = 1.05; Cam.lead = { x: 166 * T, y: IFR.y(46) }; } else if (pt === 1) { z = 1.14; look = 100; y = 0.71; }
    if (Cam.lead && !st.win && !st.ram.on && live.some(p => Math.abs(p.x - Cam.lead.x) > 900)) Cam.lead = null;   // (someone is still far behind: the picture stays with the two of them)
    c.zoom += (z - c.zoom) * Math.min(1, dt * 1.7); c.y += (y - c.y) * Math.min(1, dt * 1.7); c.look += (look - c.look) * Math.min(1, dt * 2);
  },
  // is the danger above (or in front)?
  overhead: st => st.vol.on > 0 || st.vol.horn > 0 || (st.part === 2 && st.balls.every(b => Math.abs(b.y - G.players[1].y) > 60)) || st.gi.mode === 'aim' || st.gi.mode === 'fall',
};

/* ---------- the looks (paintings in js/levels/world34/fortress-art.js) ---------- */
Object.assign(MODES.icefort, {
  dress(st) {
    const A = FORT.art, P = (l, x, h, box, key, paint, o) => Props.add(l, x * T, IFR.y(h), box, 'if' + key, paint, o), Q = (l, d, box, key, paint, o) => Props.add(l, IFR.x0 + d, IFR.at(d), box, 'if' + key, paint, o); st.lit = []; st.fires = [];
    const torch = (x, h, l = 'mid', y = IFR.y(h)) => { Props.add(l, x * T, y, [-16, -92, 16, 10], 'iftorch', A.torch); st.fires.push([x * T, y - 84, 1]); }, fire = (x, h, k = 1.3) => { P('mid', x, h, [-30, -52, 30, 8], 'brazier', BLIZ.art.brazier); st.fires.push([x * T, IFR.y(h) - 44, k]); }, sconce = (x, h) => st.fires.push([x * T, IFR.y(h), 0.8]);
    const win = (x, h, w = 26, H2 = 44, who = 0, l = 'back') => { P(l, x, h, [-w, -H2 - 14, w, 12], 'win' + w + who, c => A.win(c, 0, 0, w, H2, who)); st.lit.push([x * T, IFR.y(h) - H2 * 0.5, w * 3.6, '#ffae5a', 0.55]); }, ban = (x, h, w, H2, s, l = 'back') => P(l, x, h, [-w, -14, w, H2 + 8], 'ban' + w + H2 + s, c => A.banner(c, w, H2, s), { sway: 0.5 });
    const tree = (x, h, s, k, l = 'back') => P(l, x, h, [-s * 0.5, -s * 1.1, s * 0.5, 10], 'pine' + s + k, c => Brush.tree(c, 0, 4, s, { leaf: '#2f7f74', trunk: '#4a3438', snow: '#e6fffa' }, k, 'pine'), { sway: 0.6 }), rune = (x, h, s, k, l = 'back') => { P(l, x, h, [-40 * s, -116 * s, 40 * s, 12], 'rune' + s + k, c => A.rune(c, s, k)); st.lit.push([x * T, IFR.y(h) - 56 * s, 90 * s, '#6ff0d0', 0.5]); }, man = (x, h, k, l = 'mid', f = 1) => P(l, x, h, [-30, -74, 30, 8], 'man' + k, (c, t, q) => { c.save(); c.translate(0, -Math.abs(Math.sin(t * (2 + k * 0.23) + k * 2)) * 4); c.scale(f, 1); blitSprite(FORT.spr('raider' + k, [-30, -74, 30, 8], b => A.raider(b, k)), 0, 0); c.restore(); void q; }, { live: true });
    const shard = (x, h, s, k, l = 'back') => P(l, x, h, [-s, -s * 1.5, s, 12], 'shard' + s + k, c => { for (const [dx, q, w, n] of [[-0.42, 0.62, 0.16, -0.18], [0.4, 0.7, 0.17, 0.16], [0, 1.2, 0.22, 0.02]]) A.shard(c, dx * s, 6, w * s, q * s, n, k + dx * 9); A.cap(c, -s * 0.7, s * 0.7, 8, s * 0.13, k); }), hang = (x0, x1, h, k) => P('mid', x0, h, [-6, -4, (x1 - x0) * T + 6, 56], 'hang' + (x1 - x0) + k, c => A.ledge(c, (x1 - x0) * T, k));
    // 1 the beach: their ship, their friends keeping their heads down, and the way to the wall
    P('back', 4.6, 0, [-250, -230, 290, 26], 'ship', A.ship); st.lit.push([2.4 * T, IFR.y(1.6), 110, '#ffbe6a', 0.6]); fire(8.4, 0); man(7, 0, 1); man(9.9, 0, 0, 'mid', -1); for (const [x, s, k] of [[0.4, 210, 3], [15.2, 150, 4], [23.2, 190, 5], [29, 130, 6], [38, 210, 7], [43.6, 140, 8], [51.4, 180, 9], [54, 120, 10]]) tree(x, 0, s, k);
    [[18.7, 0], [34.1, 1], [47.1, 2]].forEach(([x, k]) => { P('mid', x, 0, [-96, -136, 96, 12], 'shel' + k, c => A.shelter(c, k)); st.lit.push([x * T + (k ? -30 : 30), IFR.y(0) - 46, 120, '#ffbe6a', 0.7]); }); man(17.3, 0, 2); man(33, 0, 3); man(46, 0, 0); man(48.4, 0, 1, 'mid', -1); rune(29.6, 0, 1, 2); rune(43, 1, 0.86, 5); P('back', 22.2, 0, [-52, -72, 40, 8], 'snowman', A.snowman); P('back', 52.8, 0, [-52, -72, 40, 8], 'snowman', A.snowman); for (const x of [14, 24.4, 38.8, 50.2, 56.4]) torch(x, x > 39.9 && x < 42 ? 1 : 0); shard(31, 0, 46, 3); shard(55.4, 0, 60, 4);
    // 2 the wall: things that have been in the ice since the beginning, lit windows, the face
    [[80.4, 4.6, 0], [72, 15.6, 1], [58.2, 20, 2], [81, 38.6, 2]].forEach(([x, h, k]) => P('back', x, h, [-160, -110, 160, 110], 'beast' + k, c => A.beast(c, k))); for (const [x, h, w, H2, who] of [[66.4, 13.4, 26, 46, 1], [73.6, 13.4, 26, 46, 2], [79.6, 27, 30, 52, 1], [58.8, 12.6, 22, 38, 0], [58.6, 32, 26, 46, 1], [81.4, 32.6, 26, 46, 2], [58.8, 40, 22, 38, 0], [64.4, 24.4, 22, 38, 2], [71.6, 4.4, 26, 46, 0], [63.6, 2.6, 22, 38, 1]]) win(x, h, w, H2, who); ban(70, 19.4, 40, 150, 3); ban(77.4, 41.6, 34, 170, 5); ban(61.4, 43, 34, 130, 6);
    P('back', 82.6, 14.2, [-60, -96, 70, 44], 'chute', A.chute); st.lit.push([82.6 * T, IFR.y(15), 130, '#ff9a4a', 0.7]); hang(63, 66, 9, 3); hang(69, 77, 9, 4); hang(66, 77, 20, 5); hang(77, 84, 42, 6); shard(62, 0, 60, 7); shard(83.6, 0, 80, 8); shard(75.8, 0, 44, 9); torch(68.8, 0, 'back'); torch(75.4, 10, 'back'); torch(67.4, 21, 'back'); P('back', 70.6, 21, [-52, -72, 40, 8], 'snowman', A.snowman);
    // 3 the ramparts: a walk between battlements, towers behind it, the horn
    [[79.4, 6], [94.8, 6], [109.6, 2], [116, 2]].forEach(([x, n]) => P('back', x, 44, [-10, -54, n * 58 + 4, 14], 'merl' + n, c => A.merlons(c, n))); for (const [x, w, h, s, k] of [[86.4, 100, 300, 3, 1], [97, 80, 240, 5, 0], [105.4, 120, 380, 7, 1], [118.6, 96, 280, 9, 0]]) { P('back', x, 44, [-w * 0.8, -h - w * 1.8, w * 0.8, 30], 'tow' + s, c => A.tower(c, 0, 24, w, h, ['#1c4a78', '#3a86a8', '#86d4d8', '#f0fffc', '#ffc877'], s, k)); st.lit.push([x * T, IFR.y(44) - h * 0.5, w * 1.6, '#ffb765', 0.3]); } P('back', 83.2, 44, [-62, -80, 44, 10], 'horn', A.horn); for (const x of [82, 91, 100.6, 111.4, 119]) torch(x, 44, 'back'); ban(102.6, 50.6, 40, 150, 3); ban(89.6, 51.4, 34, 130, 6); for (const x of [92.6, 107.6]) { hang(x - 0.6, x - 0.5, 44, x | 0); }
    // 4 the courtyard
    P('mid', 122.9, 20, [-96, -136, 96, 12], 'shel1', c => A.shelter(c, 1)); st.lit.push([122.9 * T - 30, IFR.y(20) - 46, 120, '#ffbe6a', 0.7]); for (const [x, h, w, H2, who] of [[123.6, 28.6, 26, 46, 1], [128.4, 32, 30, 52, 2], [133.6, 28, 26, 46, 1], [138.6, 32.4, 30, 52, 1], [143, 28.6, 26, 46, 2]]) win(x, h, w, H2, who); P('back', 131.4, 25.4, [-160, -110, 160, 110], 'beast0', c => A.beast(c, 0)); P('back', 141, 25, [-160, -110, 160, 110], 'beast2', c => A.beast(c, 2)); ban(126, 34.6, 40, 150, 3); ban(136, 34.6, 40, 150, 5); ban(141, 34.6, 34, 130, 6); P('back', 121, 38, [-10, -54, 10 * 58 + 4, 14], 'merl10', c => A.merlons(c, 13 > 10 ? 10 : 13)); P('back', 142, 20, [-90, -196, 120, 12], 'fount', A.fountain); st.lit.push([142 * T, IFR.y(24), 130, '#7ff0e0', 0.4]); P('back', 126.4, 20, [-32, -74, 32, 10], 'dummy', A.dummy); P('back', 139.6, 20, [-62, -80, 44, 10], 'horn', A.horn); torch(121.6, 20, 'back'); torch(145, 20, 'back'); fire(137.8, 20, 1);
    // 5 the hill, and the slide down to the gate
    tree(154.4, 42, 170, 3); tree(166.6, 42, 200, 5); man(157.4, 42, 0); man(158.9, 42, 3, 'mid', -1); torch(155.6, 42, 'back'); torch(165.6, 42, 'back'); rune(153.6, 42, 0.86, 2);
    IFR.doors.forEach((d, i) => { Q('back', d - 34, [-60, -330, 60, 70], 'gtow', A.gateTower); Q('back', d + 118, [-60, -330, 60, 70], 'gtow2', c => { c.scale(1.12, 1.12); A.gateTower(c); }); st.lit.push([IFR.x0 + d - 34, IFR.at(d) - 100, 150, '#ffbe6a', 0.7], [IFR.x0 + d - 34, IFR.at(d) - 196, 90, '#ffae5a', 0.5]); });
    for (let d = 330, k = 0; d < 2700; d += 88, k++) { const near = IFR.doors.some(q => Math.abs(q + 40 - d) < 130), h = hash(k, 31); if (near) continue; const y = IFR.at(d); if (h % 5 === 0) { torch((IFR.x0 + d) / T, 0, 'back', y + 3); } else if (h % 5 === 1) Q('back', d, [-60, -90, 60, 12], 'shard60' + (h % 3), c => { for (const [dx, q, w, n] of [[-24, 40, 9, -0.18], [22, 46, 10, 0.16], [0, 76, 13, 0.02]]) A.shard(c, dx, 6, w, q, n, h % 3 + dx); A.cap(c, -40, 40, 8, 8, 3); }); else if (h % 5 === 2) Q('back', d, [-40, -116, 40, 12], 'rune1' + h % 4, c => A.rune(c, 1, h % 4)); else Q('back', d, [-110, -230, 110, 14], 'pine' + (150 + h % 3 * 34) + h % 4, c => Brush.tree(c, 0, 8, 150 + h % 3 * 34, { leaf: '#2f7f74', trunk: '#4a3438', snow: '#e6fffa' }, h % 4 + 3, 'pine')); }
    // 6 the hall
    for (const x of [261.6, 270.2, 278.8]) P('back', x, 12, [-46, -28 * T - 6, 46, 6], 'pillar', c => A.pillar(c, 28 * T)); for (const [x, k] of [[266, 3], [274.5, 5]]) { P('back', x, 19.4, [-86, -350, 86, 30], 'hwin', c => { c.strokeStyle = '#12305c'; c.lineWidth = 13; const go = () => { c.beginPath(); c.moveTo(-63, 0); c.lineTo(-63, -226); c.quadraticCurveTo(-60, -300, 0, -324); c.quadraticCurveTo(60, -300, 63, -226); c.lineTo(63, 0); c.closePath(); c.stroke(); c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -324); c.moveTo(-63, -80); c.lineTo(63, -80); c.moveTo(-63, -160); c.lineTo(63, -160); c.moveTo(-63, -236); c.quadraticCurveTo(-20, -236, 0, -290); c.moveTo(63, -236); c.quadraticCurveTo(20, -236, 0, -290); c.stroke(); }; go(); c.strokeStyle = '#6cc0ca'; c.lineWidth = 6; go(); c.fillStyle = '#16305e'; rrOn(c, -80, -4, 160, 20, 5); c.fill(); c.fillStyle = '#8fdfe0'; c.fillRect(-78, -4, 156, 4); A.cap(c, -74, 74, -3, 9, 4); }); st.lit.push([x * T, IFR.y(25), 210, '#8ffbd8', 0.45]); void k; }
    P('hall', 263.4, 12, [-20, -72, 170, 10], 'tab150', c => A.table(c, 150)); P('hall', 272, 12, [-20, -72, 170, 10], 'tab150', c => A.table(c, 150)); P('back', 283.6, 12, [-120, -90, 120, 10], 'hoard', A.hoard); st.lit.push([283.6 * T, IFR.y(13), 130, '#ffd26a', 0.5]); for (const x of [261.6, 270.2, 278.8]) { sconce(x - 1.1, 18.4); sconce(x + 1.1, 18.4); } ban(270.2, 36, 44, 190, 3); ban(278.8, 36, 44, 190, 5); hang(260, 270, 40, 21); hang(270, 280, 40, 22);
  },
  // things that move for the eye only
  look(st, dt) {
    const g = st.gi, h = st.hand, X = IFR.seat * T, F = IFR.y(12); let to = [X - 150, F - 190, 0.05], sp = 7; if (st.part >= 6) {
      if (g.mode === 'sleep') to = [X - 170, F - 246, 0]; else if (g.mode === 'aim') { to = [g.tx, IFR.y(13.6) - 330 + Math.sin(g.t * 9) * 5, 0.12]; sp = 12; } else if (!h.off || g.mode === 'fall') { to = [g.mode === 'fall' ? g.tx : h.x + h.w / 2, g.mode === 'fall' ? IFR.y(13.6) : h.y, 0]; sp = 60; } else if (g.mode === 'hurt') { to = [X - 70, F - 470, 0.6]; sp = 8; } else if (g.mode === 'inhale' || g.mode === 'blow') to = [X - 170, F - 240, 0]; else if (g.mode === 'beaten') { to = [X - 160, F - 62, 0.2]; sp = 3; } else if (g.mode === 'wake') to = [X - 240, F - 420, -0.5];
      const q = st.hd || (st.hd = to.slice()); for (let i = 0; i < 3; i++) q[i] += (to[i] - q[i]) * Math.min(1, dt * sp);
    }
    if (st.gi.mode === 'hurt' && g.cuts >= 3 || g.mode === 'beaten') st.chT = Math.min(1, (st.chT || 0) + dt * 2.2);
    for (const f of st.fires) if (Math.random() < dt * 0.5 && Cam.see(f[0], f[1], 60)) FX.sparks(f[0], f[1] - 10, 1, '#ffb057', -1.57, 0.4, 80);
    if (st.gate && st.part >= 6 && Math.random() < dt * 5) FX.glint(262 * T + Math.random() * 24 * T, IFR.y(13 + Math.random() * 20), '#dff8ff', 5);
  },

  backdrop() {
    FORT.scenes(); const V = Cam.view(), h = IFR.F - (V.y + V.h * 0.5) / T, x = (V.x + V.w / 2) / T, was = Cam.y, up = x > 86 ? 1 : 0; const st = G.mst; st.bk = st.bk === undefined ? up : clamp(st.bk + (up ? 0.03 : -0.03), 0, 1);
    const sink = u => { Cam.y = Cam.mapH() - H / Cam.z - u; }; if (st.bk < 1) { sink(-130 + clamp((h - 6) / 40, -0.1, 1.4) * 330); Backdrop.draw('w34shore'); } if (st.bk > 0) { ctx.globalAlpha = st.bk; sink(60 + clamp((h - 12) / 34, -0.2, 1.9) * 200); Backdrop.draw('w34keep'); ctx.globalAlpha = 1; } Cam.y = was; BLIZ.flakes(0, 0.3, 0.35); return true;
  },
  back() {
    const st = G.mst, t = reduceMotion ? 0 : G.clock; Props.draw('back'); for (const [x, y, r, col, k] of st.lit) if (Cam.see(x, y, r)) Lumen.lamp(x, y, r, col, k * (0.93 + Math.sin(t * 6 + x) * 0.07));
    for (const [x, y, k] of st.fires) if (Cam.see(x, y, 260)) { BLIZ.flame(ctx, x, y, 0.8 * k, t + x); Lumen.lamp(x, y - 6, 190 * k + 40, '#ffa24a', 0.8 + Math.sin(t * 12 + x) * 0.07); }
  },
  sp: FORT.spr, put: FORT.put,
  rope(P, w = 3) { ctx.lineCap = 'round'; ctx.lineJoin = 'round'; const go = () => { ctx.beginPath(); for (let i = 0; i < P.length; i += 2) ctx.lineTo(P[i], P[i + 1]); ctx.stroke(); }; ctx.strokeStyle = '#4a2f2c'; ctx.lineWidth = w + 2; go(); ctx.strokeStyle = '#d9bd8a'; ctx.lineWidth = w; go(); ctx.strokeStyle = 'rgba(255,244,214,0.7)'; ctx.lineWidth = w * 0.35; go(); },
  knot(x, y) { this.put(this.sp('knot', [-14, -14, 14, 14], c => { FORT.art.blob(c, 0, 1, 10, 9, '#4a2f2c'); FORT.art.blob(c, 0, 0, 8.4, 7.6, '#e2574c'); FORT.art.blob(c, 1, -2, 5, 3, '#ff9a86'); c.strokeStyle = '#ffe9c0'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(-6, 3); c.lineTo(6, -3); c.moveTo(-5, -3); c.lineTo(5, 4); c.stroke(); }), x, y); },

  draw() {
    const st = G.mst, A = FORT.art, t = reduceMotion ? 0 : G.clock, see = (x, y, m) => Cam.see(x, y, m), pip = G.players[0];
    if (see(200 * T, IFR.y(28), 1900)) { const L = st.land || (st.land = Slope.make({ f: x => IFR.at(x - IFR.x0), x0: 140 * T, x1: 256.4 * T, from: 153 * T, to: 256 * T, look: 'fortice', depth: 520, id: 'ifride' })); L.draw(Cam.view(), Math.max(1, Cam.art() * 0.94)); }
    this.drawFace(st, see, t); Props.draw('mid');
    // the ship's end of things: arrows standing in the snow
    for (const s of st.stuck) if (see(s.x, s.y, 40)) { ctx.globalAlpha = clamp(9 - s.t, 0, 1); this.put(this.sp('stuck', [-8, -30, 8, 8], c => A.stuck(c, 0, 4, 0)), s.x, s.y + 2, -0.36 + s.r + Math.sin(Math.max(0, 0.4 - s.t) * 60) * 0.12); ctx.globalAlpha = 1; }
    for (const s of st.steps) if (see(s.x, s.y, 80)) this.put(this.sp('step' + (s.off ? 0 : 1), [-54, -30, 74, 52], c => { c.scale(1.22, 1.1); A.step(c, s.off ? 0 : 1); }), s.x + 36, s.y, 0, s.i & 1 ? -1 : 1);
    this.drawLift(st, see, t); this.drawCat(st, see, t); this.drawGates(st, see, t); this.drawRam(st, see, t);
    for (const b of st.blocks) { if (b.hp <= 0 || b.kind === 'brute') continue; const x = (b.x + b.w / 2) * T + (b.hit > 0 ? Math.sin(b.hit * 90) * 4 : 0), y = IFR.y(b.h); if (!see(x, y, 200)) continue; if (b.kind === 'stakes') this.put(this.sp('stakes', [-56, -140, 56, 14], A.stakes), x, y); else this.put(this.sp('stone', [-44, -76, 44, 8], A.stone), x, y); const n = Math.round((1 - b.hp / b.max) * 7); if (n) { ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.4; const R = Brush.rng(b.x + 2); for (let i = 0; i < n; i++) { let X = x + R(-20, 20), Y = y - R(14, b.hh * T - 14); ctx.beginPath(); ctx.moveTo(X, Y); for (let j = 0; j < 4; j++) ctx.lineTo(X += R(-10, 10), Y += R(-12, 12)); ctx.stroke(); } } }
    for (const f of st.foes) { if (f.dead > 2.6 || !see(f.x, f.y, 200)) continue; if (f.k === 'bow') FORT.frostling(f.x, f.y, { dir: f.dir || -1, a: f.a, rot: f.dead ? f.rot : 0, t, eek: !!f.dead }); else FORT.brute(f.x, f.y, { dir: f.dir || -1, a: f.a, sw: f.swing || 0, hit: f.hit, rot: f.dead ? f.rot : 0, t }); }
    // icicles, snowballs, arrows, axes
    for (const d of st.drops) if (see(d.x, d.y, 90)) { const g = d.fall ? 1 : d.grow === undefined ? 1 : d.grow; this.put(this.sp('icicle', [-16, -4, 16, 60], A.icicle), d.x + (!d.fall && d.t < 0.8 ? Math.sin(d.t * 80) * 2.4 : 0), d.y, 0, 0.6 + g * 0.4, g); }
    for (const b of st.balls) if (see(b.x, b.y, 80)) this.put(b.big ? this.sp('stone', [-44, -76, 44, 8], A.stone) : this.sp('ball', [-26, -26, 26, 26], c => A.snowball(c, 23)), b.x + (b.big ? Math.sin(b.a) * 30 : 0), b.y + (b.big ? Math.cos(b.a) * 30 : 0), b.a);
    Pickups.draw(); this.drawHall(st, see, t);
    const q = pip.alive && st.axeT <= 0 && G.mode === 'play' && !st.win ? this.aim(st, pip) : null; if (q) { const k = 1 + Math.sin(t * 7) * 0.08; ctx.save(); ctx.translate(q.x, q.y); ctx.rotate(t * 0.8); ctx.lineCap = 'round'; for (const [col, w] of [['rgba(60,16,30,0.6)', 5], ['#ffdf8e', 2.6]]) { ctx.strokeStyle = col; ctx.lineWidth = w; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.arc(0, 0, 20 * k, i * 1.571 + 0.25, i * 1.571 + 1.15); ctx.stroke(); } } ctx.restore(); }
  },
  drawFace(st, see, t) {
    if (!see(70 * T, IFR.y(34), 420)) return; const A = FORT.art, f = st.face, X = 70 * T, Y = IFR.y(30), tk = f.tickle && !f.done ? f.tickle : 0, bl = f.done && f.t < 0.5, live = G.players.filter(p => p.alive), g = f.again > 0 ? Math.min(1, f.again) : 0, w = tk ? Math.sin(tk * 34) * Math.min(1, tk) : g ? Math.sin(t * 34) * g : 0, k = 1 + (tk > 1.4 ? (tk - 1.4) * 0.05 : 0) + (bl ? -0.04 : 0);
    ctx.save(); ctx.translate(X, Y); ctx.scale(k, k); blitSprite(this.sp('face', [-236, -430, 236, 200], A.face), 0, 0);
    // eyes that follow whoever is nearest, and close when it tickles
    const p = live.sort((a, b) => Math.hypot(a.x - X, a.y - Y) - Math.hypot(b.x - X, b.y - Y))[0], a = p ? Math.atan2(p.y - Y + 176, p.x - X) : 1.57, shut = tk > 0.5 || bl || (!tk && Math.sin(t * 0.7) > 0.985);
    for (const s of [-1, 1]) { const ex = s * 82; if (shut) { ctx.strokeStyle = '#8fdfe0'; ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(ex - 36, -166); ctx.quadraticCurveTo(ex, -190 + (bl ? 26 : 0), ex + 36, -166); ctx.stroke(); } else { ctx.save(); ctx.beginPath(); ctx.ellipse(ex, -172, 43, 25, 0, 0, 6.3); ctx.clip(); ctx.fillStyle = '#d8fff0'; ctx.fillRect(ex - 50, -204, 100, 60); A.blob(ctx, ex + Math.cos(a) * 22, -172 + Math.sin(a) * 10, 18, 19, '#1fae8c'); A.blob(ctx, ex + Math.cos(a) * 24, -172 + Math.sin(a) * 11, 9, 11, '#0b1c40'); A.blob(ctx, ex + Math.cos(a) * 20 + 5, -180 + Math.sin(a) * 10, 4.6, 4.6, '#ffffff'); ctx.fillStyle = 'rgba(15,40,80,0.4)'; ctx.fillRect(ex - 50, -204, 100, 12); ctx.restore(); }
      ctx.save(); ctx.translate(ex, -216 - (tk > 0.7 && !bl ? 14 : 0) + (bl ? 14 : 0)); ctx.rotate(s * (tk ? -0.24 : 0.12)); blitSprite(this.sp('fbrow', [-66, -30, 66, 34], A.brow), 0, 0); ctx.restore(); if (!shut) Lumen.lamp(X + ex, Y - 172, 110, '#8ffbd8', 0.5); }
    // the nose
    ctx.save(); ctx.translate(w * 9, -86 + (tk > 0.7 ? -8 : 0)); ctx.scale(1 + (tk > 1.4 ? 0.12 : 0), 1 + Math.abs(w) * 0.04); blitSprite(this.sp('fnose', [-70, -110, 70, 56], A.nose), 0, 0); ctx.restore();
    if (bl) { A.blob(ctx, 0, 34, 60, 40, '#0b1c40'); A.blob(ctx, 0, 52, 34, 18, '#c0564e'); } blitSprite(this.sp('tash', [-214, -30, 214, 80], A.tash), 0, 0); ctx.restore();
    if (bl) { ctx.save(); ctx.globalAlpha = 1 - f.t * 2; for (let i = 0; i < 16; i++) { const an = -1.571 + (i / 15 - 0.5) * 1.7; ctx.strokeStyle = i & 1 ? '#ffffff' : '#bff4ee'; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(X + Math.cos(an) * (60 + f.t * 500), Y + 10 + Math.sin(an) * (60 + f.t * 500)); ctx.lineTo(X + Math.cos(an) * (150 + f.t * 900), Y + 10 + Math.sin(an) * (150 + f.t * 900)); ctx.stroke(); } ctx.restore(); }
  },
  drawLift(st, see, t) {
    const A = FORT.art, l = st.lift, top = IFR.y(26.6), wx = 83.2 * T, y0 = IFR.y(10), y1 = IFR.y(21), u = clamp((y0 - l.y) / (y0 - y1), 0, 1), wy = IFR.y(24) + u * 13.4 * T; if (!see(80 * T, IFR.y(17), 500)) return;
    this.put(this.sp('gib', [-110, -40, 130, 30], c => { A.beam(c, -92, 0, 116, 0, 15, 5); for (const x of [0, 96]) { A.blob(c, x, 12, 12, 12, '#2a1a22'); A.blob(c, x, 12, 9, 9, '#8f9cb8'); A.blob(c, x, 12, 3, 3, '#2a1a22'); } A.cap(c, -88, 112, -8, 8, 4); }), l.x + l.w / 2, top); const mx = l.x + l.w / 2; this.rope([mx - 60, l.y - 60, mx, top + 60, mx, top + 14]); this.rope([mx + 60, l.y - 60, mx, top + 60]); this.rope([wx, top + 12, wx, wy]);
    if (!st.liftGo) { const [kx, ky] = IFR.lift.knot; this.rope([wx, wy + 40, kx * T, IFR.y(ky), kx * T - 4, IFR.y(10) + 4]); this.knot(kx * T, IFR.y(ky)); } this.put(this.sp('weight', [-32, -10, 32, 56], A.weight), wx, wy, st.liftGo ? 0 : Math.sin(t * 1.4) * 0.03); this.put(this.sp('lift', [-10, -80, l.w + 10, 24], c => A.lift(c, l.w)), l.x, l.y);
  },
  drawCat(st, see, t) {
    const A = FORT.art, s = st.spoon, c = st.cat; if (!see(133 * T, IFR.y(22), 420)) return; const ax = 134.8 * T, ay = IFR.y(20) - 106, a0 = Math.atan2(s.y + 6 - ay, s.x + s.w / 2 - ax), e = c.arm || 0, a = a0 + e * 1.75 + (e >= 1 ? Math.sin(Math.min(8, (c.t - 0.28) * 26)) * 0.12 * Math.max(0, 1 - (c.t - 0.28) * 1.6) : 0);
    this.put(this.sp('cata', [-140, -140, 140, 16], A.catapult), 133.4 * T, IFR.y(20)); const L = Math.hypot(s.x + s.w / 2 - ax, s.y + 6 - ay); ctx.save(); ctx.translate(ax, ay); ctx.rotate(a); blitSprite(this.sp('arm', [-70, -20, 170, 20], q => { A.beam(q, -58, 0, L - 20, 0, 13, 6, '#8a5a35'); q.fillStyle = '#3d4560'; for (const x of [-14, 6, 60]) q.fillRect(x, -8, 7, 16); q.fillStyle = '#5f7698'; rrOn(q, -66, -15, 26, 30, 5); q.fill(); q.fillStyle = '#a9b8cc'; rrOn(q, -64, -13, 22, 9, 4); q.fill(); }), 0, 0); ctx.restore();
    // the spoon rides level until it flies
    ctx.save(); if (e > 0) { ctx.translate(ax + Math.cos(a) * L, ay + Math.sin(a) * L); ctx.rotate(e * 1.75); } else ctx.translate(s.x + s.w / 2, s.y + 6); blitSprite(this.sp('spoon', [-72, -22, 72, 30], q => { q.fillStyle = '#4a2c28'; q.beginPath(); q.moveTo(-66, -8); q.quadraticCurveTo(-50, 24, 0, 24); q.quadraticCurveTo(50, 24, 66, -8); q.closePath(); q.fill(); q.fillStyle = '#a86c44'; q.beginPath(); q.moveTo(-62, -5); q.quadraticCurveTo(-46, 19, 0, 19); q.quadraticCurveTo(46, 19, 62, -5); q.closePath(); q.fill(); A.line(q, [-58, 1, -36, 13, 0, 15, 36, 13, 58, 1], '#d9a46a', 2); q.fillStyle = '#c98a50'; rrOn(q, -67, -9, 134, 7, 3); q.fill(); }), 0, 0); ctx.restore();
    const [kx, ky] = IFR.tie; if (c.tied) { this.rope([s.x + s.w - 6, s.y + 6, kx * T, IFR.y(ky), 138.4 * T, IFR.y(20)]); this.knot(kx * T, IFR.y(ky)); } else { this.rope([138.4 * T, IFR.y(20), 137.8 * T + Math.sin(t * 3) * 3, IFR.y(20.4)]); } this.put(this.sp('peg', [-10, -26, 14, 8], q => A.beam(q, 4, 6, -2, -20, 8, 3)), 138.4 * T, IFR.y(20));
  },
  drawGates(st, see, t) {
    const A = FORT.art, r = st.ram; IFR.doors.forEach((d, i) => { const X = IFR.x0 + d + 44, Y = IFR.at(d); if (!see(X, Y - 120, 330)) return; const o = r.open[i] || 0, u = clamp(o / 0.22, 0, 1), e = u * u, yy = IFR.at(d + 44) - 176 - e * 150; this.put(this.sp('port', [-56, -6, 56, 204], A.portcullis), X, yy); ctx.save(); this.put(this.sp('lintel', [-120, -40, 120, 34], c => { A.beam(c, -112, 0, 112, 0, 24, 5, '#7a4a30'); A.cap(c, -108, 108, -13, 11, 5); for (const x of [-60, 60]) { c.fillStyle = '#3d4560'; c.fillRect(x - 7, -14, 14, 28); } FORT.frostSign(c, 0, 0, 1.2); A.icicles(c, -108, 108, 10, 8, 26, 4, 12); }), X, Y - 226); ctx.restore();
      const kx = X, ky = Y - 196; if (!o) { this.rope([kx, Y - 216, kx, ky + 14]); this.put(this.sp('counter', [-34, -52, 34, 60], A.counter), kx, ky + 20, Math.sin(t * 1.8 + i) * 0.05); this.knot(kx, ky); } else if (o < 1.2) this.put(this.sp('counter', [-34, -52, 34, 60], A.counter), kx - o * 40, ky + 20 + o * o * 700, o * 3); });
    // the great gate, whole
    if (see(256 * T, IFR.y(16), 400) && !st.gate) this.put(this.sp('gate', [-4, -4, 126, 250], c => A.gate(c, 120, 244)), 255.4 * T, IFR.y(20)); if (see(256 * T, IFR.y(16), 400)) { this.put(this.sp('gatef', [-60, -60, 180, 40], c => { A.beam(c, -40, 0, 160, 0, 30, 5, '#7a4a30'); A.cap(c, -36, 156, -16, 13, 5); A.icicles(c, -36, 156, 13, 12, 40, 4, 12); }), 255.4 * T, IFR.y(20)); if (st.gate) for (const [x, a, s] of [[255.6, -0.5, 1], [260.6, 0.9, 0.8], [262.8, 1.4, 0.6]]) this.put(this.sp('plank', [-20, -92, 20, 8], c => { A.beam(c, 0, 4, 2, -84, 17, 7, '#8a5638'); c.fillStyle = '#3d4560'; c.fillRect(-10, -50, 20, 11); }), x * T, IFR.y(12) + 3, a, s, s); }
  },
  drawRam(st, see, t) {
    const A = FORT.art, r = st.ram, k = st.deck; let X, Y, a = 0; if (!r.on && !r.done) { X = k.x; Y = k.y; } else if (r.on) { const [x0, y0, q] = this.ramPt(st, 0); X = x0; Y = y0; a = q; } else { const u = r.t; X = IFR.x0 + r.d + Math.min(1, u * 1.4) * 130; Y = IFR.y(12) - 42 + 6; a = Math.max(-0.12, -u * 0.5); } if (!see(X + 95, Y, 300)) return;
    ctx.save(); ctx.translate(X, Y); ctx.rotate(a); for (const x of [34, 150]) this.put(this.sp('wheel', [-22, -22, 22, 22], A.wheel), x, 24, r.d / 19); blitSprite(this.sp('ram', [-20, -34, 264, 46], A.ram), 0, 0); for (const x of [34, 150]) this.put(this.sp('wheel', [-22, -22, 22, 22], A.wheel), x, 25, r.d / 19); if (!r.on && !r.done) this.put(this.sp('brake', [-16, -40, 16, 10], c => { A.beam(c, 0, 4, 8, -30, 6, 3); A.blob(c, 9, -33, 6, 6, '#e2574c'); }), 184, 10, st.bashT > 0 ? 0.3 : 0); ctx.restore(); Lumen.lamp(X + 214, Y + 14, 90, '#ffb057', 0.5);
  },
  drawHall(st, see, t) {
    if (!see(280 * T, IFR.y(26), 900) || st.part < 5) return; const g = st.gi, h = st.hand, X = IFR.seat * T, F = IFR.y(12), A = FORT.art, live = G.players.filter(p => p.alive), p = live.sort((a, b) => b.x - a.x)[0], hd = st.hd || [X - 170, F - 246, 0], cut = st.chT || 0, k = st.ket;
    // somebody is always eating at his tables
    for (const [x, i] of [[264.4, 0], [266.6, 1], [273.2, 2], [275.6, 3]]) FORT.frostling(x * T, F - 14 + (g.mode === 'aim' || g.mode === 'blow' ? 8 : 0), { dir: i & 1 ? -1 : 1, a: 0, t: t * 1.3 + i, eek: g.mode === 'hurt' || g.mode === 'beaten' }); Props.draw('hall');
    const cx = X - 14, hang = IFR.y(37.2); if (!cut) { for (const q of [-1, 0, 1]) this.chain(cx + q * 14, hang - 96, cx + q * 14, IFR.y(40) + 4); }
    const m = FORT.giant.draw(X, F, { g, t, hand: hd, look: p ? [p.x, p.y] : null, blink: true, kettle: !k.show, hat: cut >= 1 }); st.mouth = m; Lumen.lamp(X - 60, F - 420, 260, '#bfeaff', 0.4);
    if (cut < 1) { const y = hang + cut * cut * 170; this.put(this.sp('chand', [-170, -110, 170, 110], c => A.chandelier(c)), cx, y, cut * 0.12); for (let i = 0; i < 9; i++) { const q = i / 9 * 6.283, fx = cx + Math.cos(q) * 132, fy = y + Math.sin(q) * 20 - 27; BLIZ.flame(ctx, fx, fy, 0.34, t + i); } Lumen.lamp(cx, y, 330, '#ffc470', 0.9); }
    // the three chains that hold it, over their pulleys
    IFR.knots.forEach(([x, hh], i) => { const c = g.cut[i], Y = IFR.y(hh), T0 = IFR.y(40) + 4; if (!c) { this.chain(x * T, T0, x * T, Y + 66); this.put(this.sp('cweight', [-26, -8, 26, 56], q => { q.fillStyle = '#12305c'; rrOn(q, -20, 0, 40, 48, 8); q.fill(); q.fillStyle = '#4fa8c4'; rrOn(q, -17, 2, 34, 42, 7); q.fill(); A.poly(q, [2, 2, 15, 2, 15, 42, 8, 42], '#c2f2ee'); FORT.frostSign(q, 0, 23, 0.9); }), x * T, Y + 62, Math.sin(t * 1.2 + i) * 0.04); this.knot(x * T, Y); } else { const u = c; this.chain(x * T, T0, x * T + Math.sin(u * 8) * 20 * Math.max(0, 1 - u), Y - 60); if (u < 1.5) this.put(this.sp('cweight', [-26, -8, 26, 56], q => { q.fillStyle = '#12305c'; rrOn(q, -20, 0, 40, 48, 8); q.fill(); }), x * T, Y + 62 + u * u * 900, u * 4); } });
    // where the hand will land
    if (g.mode === 'aim' || g.mode === 'fall') { const u = clamp(g.t / 0.95, 0, 1); ctx.fillStyle = `rgba(10,14,50,${0.25 + u * 0.4})`; ctx.beginPath(); ctx.ellipse(g.tx, F + 2, 50 + u * 34, 7 + u * 3, 0, 0, 6.3); ctx.fill(); ctx.strokeStyle = `rgba(255,180,120,${0.4 + u * 0.6})`; ctx.lineWidth = 2.6; ctx.setLineDash([9, 7]); ctx.lineDashOffset = -t * 40; ctx.beginPath(); ctx.ellipse(g.tx, F + 2, 84, 10, 0, 0, 6.3); ctx.stroke(); ctx.setLineDash([]); }
    if (k.show) { if (!st.win) A.blob(ctx, k.x, F + 3, 56, 7, 'rgba(8,16,44,0.45)'); this.put(this.sp('kettle', [-78, -90, 78, 14], c => A.kettle(c)), k.x, k.y, k.a || 0); }
    if (g.mode === 'inhale') { const [mx, my] = m, u = Math.min(1, g.t); ctx.strokeStyle = 'rgba(214,250,255,0.75)'; ctx.lineCap = 'round'; for (let i = 0; i < 26; i++) { const q = (hash(i, 5) % 997 / 997 + t * 1.5) % 1, a = 2.5 + (hash(i, 9) % 100) / 100 * 1.1, R = (1 - q) * 430 + 20; ctx.globalAlpha = q * u; ctx.lineWidth = 2 + q * 2; ctx.beginPath(); ctx.moveTo(mx + Math.cos(a) * R, my + Math.sin(a) * R); ctx.lineTo(mx + Math.cos(a) * (R + 34), my + Math.sin(a) * (R + 34)); ctx.stroke(); } ctx.globalAlpha = 1; }
    FORT.giant.reach(X, F, { t, hand: hd, shake: g.poke > 0 || g.mode === 'hurt' });
    if (g.mode === 'rest' && !h.on[0]) { ctx.strokeStyle = '#ffdf8e'; ctx.lineWidth = 3; ctx.globalAlpha = 0.5 + Math.sin(t * 8) * 0.4; ctx.beginPath(); ctx.moveTo(h.x + 4, h.y - 4); ctx.lineTo(h.x + h.w - 4, h.y - 4); ctx.stroke(); ctx.globalAlpha = 1; }
  },
  chain(x0, y0, x1, y1) { const L = Math.hypot(x1 - x0, y1 - y0), a = Math.atan2(y1 - y0, x1 - x0), S = this.sp('link', [-2, -7, 18, 7], c => { c.strokeStyle = '#1c2440'; c.lineWidth = 5; c.beginPath(); c.ellipse(5, 0, 6, 4, 0, 0, 6.3); c.stroke(); c.strokeStyle = '#8f9cb8'; c.lineWidth = 2.6; c.stroke(); c.strokeStyle = '#1c2440'; c.lineWidth = 5; c.beginPath(); c.moveTo(9, 0); c.lineTo(16, 0); c.stroke(); c.strokeStyle = '#c9d6ea'; c.lineWidth = 2.4; c.stroke(); }); ctx.save(); ctx.translate(x0, y0); ctx.rotate(a); for (let i = 0; i < L; i += 14) blitSprite(S, i, 0); ctx.restore(); },

  drawTop() {
    const st = G.mst, [pip, bo] = G.players, t = reduceMotion ? 0 : G.clock, A = FORT.art, V = Cam.view(), g = st.gi, k = st.ket;
    if (k.show) this.put(this.sp('kettlef', [-78, -90, 78, 14], c => A.kettleFront(c)), k.x, k.y, k.a || 0);
    // the axe in Pip's hand, and the ones in the air
    for (const a of st.axes) { const u = clamp(a.t / a.d, 0, 1), x = a.x0 + (a.x1 - a.x0) * u, y = a.y0 + (a.y1 - a.y0) * u - Math.sin(u * 3.14) * (a.back ? 26 : 12); for (let i = 3; i >= 0; i--) { ctx.globalAlpha = i ? 0.2 : 1; const v = clamp(u - i * 0.06, 0, 1); this.put(this.sp('axe', [-24, -36, 34, 18], c => A.axe(c, 1.1)), i ? a.x0 + (a.x1 - a.x0) * v : x, i ? a.y0 + (a.y1 - a.y0) * v : y, a.a - i * 0.5, 1, 1); } ctx.globalAlpha = 1; }
    if (pip.alive && !st.axes.some(a => !a.stay) && !st.air[0]) { const f = pip.face || 1, sw = st.throwT > 0 ? st.throwT / 0.24 : 0; this.put(this.sp('axe', [-24, -36, 34, 18], c => A.axe(c, 1.1)), pip.x + 11 + f * 14, pip.y + pip.h - 9, f * (0.32 - sw * 1.6), f, 1); }
    // Bo's shield: on the arm, in front, or over both of them, with whatever has stuck in it
    if (bo.alive && !st.air[1]) { const f = bo.face || 1, u = st.up, over = this.overhead(st) ? 1 : 0; st.ovk = (st.ovk || 0) + (over - (st.ovk || 0)) * 0.25; const o = st.ovk * u, b = st.bashT > 0 ? Math.sin((1 - st.bashT / 0.3) * 3.14) : 0, x = bo.x + 11 + f * (12 + b * 17) * (1 - o), y = bo.y + (14 - u * 1) * (1 - o) + (-9) * o, s = 0.72 + 0.5 * Math.max(u, b); ctx.save(); ctx.translate(x, y); ctx.rotate(-1.571 * o * f); ctx.scale((0.52 + 0.1 * (1 - u)) * s * f, s); blitSprite(this.sp('shield', [-28, -28, 28, 28], c => A.roundShield(c, 0, 0, 23, '#c9583f', '#f2dfb4', 0.4)), 0, 0); ctx.restore();
      for (const q of st.spikes[1]) this.put(this.sp('stuck', [-8, -30, 8, 8], c => A.stuck(c, 0, 4, 0)), x + (o > 0.5 ? q * 0.62 : f * 5), y + (o > 0.5 ? -4 : q * 0.5), o > 0.5 ? -0.36 : f * 1.5, 0.8, 0.8); if (u > 0.5 && (st.vol.on > 0 || g.mode === 'blow')) { ctx.strokeStyle = 'rgba(255,233,176,0.5)'; ctx.lineWidth = 2.4; ctx.beginPath(); if (o > 0.5) ctx.arc(bo.x + 11, bo.y + 16, 52, -2.5, -0.64); else ctx.arc(bo.x + 11, bo.y + 13, 40, f > 0 ? -0.9 : 2.24, f > 0 ? 0.9 : 4.04); ctx.stroke(); } }
    for (const p of G.players) { if (!p.alive) continue; if (p.id === 0 || st.up < 0.1) for (const q of st.spikes[p.id]) if (q > G.time) this.put(this.sp('stuck', [-8, -30, 8, 8], c => A.stuck(c, 0, 4, 0)), p.x + 6, p.y + 6, -0.5, 0.8, 0.8); if (st.ice[p.id] > 0) this.put(this.sp('hice', [-36, -56, 36, 10], c => { c.globalAlpha = 0.72; A.poly(c, [-28, 4, -31, -30, -18, -48, 12, -50, 29, -34, 28, 4], '#5fb0d0'); A.poly(c, [4, 4, 8, -48, 29, -34, 28, 4], '#a8ecf0'); c.globalAlpha = 0.9; A.line(c, [-20, -10, -14, -38], '#ffffff', 3); A.line(c, [16, -8, 20, -30], '#ffffff', 2); A.cap(c, -18, 14, -46, 7, 3); }), p.x + 11 + Math.sin(st.ice[p.id] * 50) * (st.ice[p.id] < 0.6 ? 2.4 : 0), p.y + p.h); } st.spikes[0] = st.spikes[0].filter(q => q > G.time);
    // arrows in the air: thin and many
    for (const a of st.arrows) if (Cam.see(a.x, a.y, 60)) { const an = Math.atan2(a.vy, a.vx); this.put(this.sp(a.rain ? 'arr' : 'arrb', [-34, -6, 10, 6], c => { c.fillStyle = 'rgba(190,240,255,0.35)'; c.fillRect(-34, -1, 14, 2); c.fillStyle = '#e8cfa0'; c.fillRect(-22, -1.2, 26, 2.4); A.poly(c, [2, -4, 10, 0, 2, 4], a.rain ? '#e6fffa' : '#ffd08a'); A.poly(c, [-22, -4.6, -14, 0, -22, 4.6, -18, 0], '#d0525a'); }), a.x, a.y, an, a.rain ? 1.15 : 1.05, a.rain ? 1.15 : 1.05); }
    if (st.vol.horn > 0) { const u = clamp(st.vol.horn / 1.15, 0, 1); ctx.save(); ctx.globalAlpha = u * 0.5; for (let i = 0; i < 26; i++) { const h = hash(i, 13), x = V.x + (h % 997) / 997 * V.w, y = V.y - 10 + ((h >>> 9) % 90) - (1 - u) * 90; ctx.strokeStyle = '#0b1c40'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 7, y + 19); ctx.stroke(); } ctx.restore(); }
    // the breath, and the lee behind the shield
    if (g.mode === 'blow' && st.mouth) { const [mx, my] = st.mouth, F = IFR.y(12), safe = bo.alive && st.up > 0.12, bx = bo.x + 11, k2 = clamp(g.t * 6, 0, 1) * clamp((2 - g.t) * 4, 0, 1); ctx.save(); ctx.lineCap = 'round'; ctx.globalAlpha = k2; const puff = this.sp('puff', [-64, -64, 64, 64], c => { const q = c.createRadialGradient(0, 0, 0, 0, 0, 62); q.addColorStop(0, 'rgba(226,252,255,0.5)'); q.addColorStop(0.5, 'rgba(190,240,250,0.2)'); q.addColorStop(1, 'rgba(170,230,250,0)'); c.fillStyle = q; c.fillRect(-64, -64, 128, 128); }); for (let i = 0; i < 64; i++) { const h = hash(i, 41), u = (h % 997 / 997 + t * 0.9) % 1, a = 2.5 + (h >>> 10) % 100 / 100 * 0.62, R = 20 + u * 760, x = mx + Math.cos(a) * R, y = Math.min(F - 20, my + Math.sin(a) * R), z = 0.35 + u * 1.9; if (safe && x < bx + 40 && y > F - 100) continue; ctx.globalAlpha = k2 * Math.min(1, u * 5) * (1 - u * 0.6); this.put(puff, x, y, 0, z, z); } ctx.globalAlpha = k2;
      for (let i = 0; i < 80; i++) { const h = hash(i, 23), u = (h % 997 / 997 + t * (1.5 + h % 5 * 0.2)) % 1, a = 2.5 + (h >>> 10) % 100 / 100 * 0.62, R = u * 760, x = mx + Math.cos(a) * R, y = Math.min(F - 6 - h % 30, my + Math.sin(a) * R); if (safe && x < bx + 26 && y > F - 78) continue; ctx.strokeStyle = i % 3 ? 'rgba(255,255,255,0.8)' : 'rgba(160,240,250,0.9)'; ctx.lineWidth = 1.6 + h % 4; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - Math.cos(a) * -34 * (0.5 + u), y - (y < F - 40 ? Math.sin(a) * -26 : 0) * (0.5 + u)); ctx.stroke(); } if (safe) { ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 4; for (let i = 0; i < 5; i++) { const u = (t * 2.4 + i / 5) % 1; ctx.globalAlpha = k2 * (1 - u); ctx.beginPath(); ctx.moveTo(bx + 30, F - 24); ctx.quadraticCurveTo(bx + 34 - u * 20, F - 70 - u * 40, bx - 40 - u * 130, F - 90 - u * 70); ctx.stroke(); } } ctx.restore(); }
    Props.draw('front'); BLIZ.flakes(1, st.part >= 6 && !st.win ? 0 : 0.26, st.ram.on ? 1.5 : 0.45, st.ram.on ? st.ram.v : 0); if (st.ram.on) BLIZ.flakes(2, 0.6, 1.3, st.ram.v);
  },

  hud() {
    const st = G.mst, [pip, bo] = G.players, v = st.vol, g = st.gi, h = st.hand; HUD.count(0, c => PICKUP_ART.rune(c, 0), Pickups.got, Pickups.total); if (G.mode !== 'play' || st.win) return; const near = (p, x, y, r) => p.alive && Math.hypot(p.x + 11 - x, p.y + 13 - y) < r;
    const q = pip.alive && st.axeT <= 0 ? this.aim(st, pip) : null; if (q) HUD.prompt(0, 'act', { step: 'Make a step', knot: 'Cut the rope', nose: 'Tickle its nose', bow: 'Throw', tie: 'Cut the rope', door: 'Open the gate', chain: 'Cut the chain' }[q.k]);
    if (bo.alive) { if ((v.horn > 0.2 || v.on > 0) && st.up < 0.3 && !this.cover(bo) || g.mode === 'inhale' && st.up < 0.3) HUD.prompt(1, 'act', 'Hold the shield up'); else { for (const b of st.blocks) if (b.hp > 0 && near(bo, (b.x + b.w / 2) * T, IFR.y(b.h + 0.6), 105)) HUD.prompt(1, 'act', 'Bash'); if (!st.ram.on && !st.ram.done && st.deck.on[1]) HUD.prompt(1, 'act', st.deck.on[0] ? 'Bash the brake' : 'Wait for Pip'); if (g.mode === 'rest' && h.on[0] && near(bo, h.x + h.w / 2, h.y + 20, 130)) HUD.prompt(1, 'act', 'Bash his thumb'); } }
    const both = (m, a, b, dy = 34) => G.players.forEach((p, k) => { if (p.alive && !m.on[k]) HUD.point(m.x + (k ? b : a), m.y - dy, { id: k }); }), any = f => G.players.some(p => p.alive && f(p.x / T, this.hOf(p)));
    if (st.part === 2 && !st.liftGo && any((x, y) => y > 9.6 && y < 13)) both(st.lift, 46, 112); if (st.part === 4 && !st.air[0] && !st.air[1] && !(st.blocks.find(b => b.kind === 'stone').hp > 0) && st.cat.tied) both(st.spoon, 36, 84); if (!st.ram.on && !st.ram.done && any((x, y) => x > 152 && y > 41)) both(st.deck, 56, 130); if (g.mode === 'rest' && !h.on[0] && pip.alive) HUD.point(h.x + h.w / 2, h.y - 30, { id: 0 }); if (st.ket.show && st.ket.t > 0.9) G.players.forEach((p, k) => { if (p.alive && !st.ket.in[k]) HUD.point(st.ket.x + (k ? 18 : -18), st.ket.y - 100, { id: k }); });
  },
});

VIKING.defs.icefort = Object.assign({
  name: 'Ice Fortress Raid', world: 33, drawn: true, kind: 'team', mode: 'icefort', recordName: 'Ice Fortress Raid 2', big: true, outfit: 'w34raid', scenes: ['w34shore', 'w34keep'],
  cam: { zoom: 1.22, min: 0.7, look: 80, pad: [170, 110], y: 0.62 },
  theme: { terrain: 'fortice', look: { dayCol: '#b9d2ee', sun: [724, 120], sunCol: '#d9f2ff', rays: 0.05, haze: 0.05, mist: 0.1, mistCol: '#5f8fb8', bloom: 0.34, shadowTint: '#0e1440', lightTint: '#dff4ff', sat: 1.16, vignette: 0.34, shadow: 0.36 } },
  act: { label: 'axe', labels: ['axe', 'shield'] },
  legend: { pip: '<kbd>A</kbd><kbd>D</kbd> walk <kbd>W</kbd> jump <kbd>F</kbd> throw an axe', bo: '<kbd>←</kbd><kbd>→</kbd> walk <kbd>↑</kbd> jump <kbd>/</kbd> bash, hold for shield' },
  tip: 'The frost giant has our kettle! Pip’s axes stick in the ice and make steps, Bo’s shield covers you both. Get it back!',
  medals: MODES.icefort.medals,
}, IFR_LAND);
