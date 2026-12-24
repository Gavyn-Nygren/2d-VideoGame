/* Pip & Bo - 34-2 Ice Fortress Raid (rebuilt Dec 2026): the frost giant Hrim has stolen the feast's great kettle, and Pip
   and Bo go and fetch it back, up a wall of blue ice, on a night full of northern lights.
   One long way on a big map with fixed jobs: Pip throws axes (action, aimed for you: they stick in soft ice as steps, cut
   ropes, knock down archers); Bo has the big round shield (hold the action: up against arrows, balls and frost breath for
   whoever stands close; every press also bashes what is in front).

   Parts (st.part): 1 the Beach (arrow volleys), 2 the Wall (axe steps, a scaffold on a counterweight, a stone face that
   sneezes them over the top), 3 the Ramparts (archers for Pip, brutes for Bo), 4 the Courtyard (a catapult), 5 the Ram
   (a downhill ride through the gate), 6 the Hall (Hrim, three chains, the kettle). Heights are h = tiles above the beach:
   IFR.y(h) in px, IFR.row(h) the map row whose top it is. Looks: fortress-draw.js and fortress-art.js (FORT). Computer partner:
   js/cpu/levels/world34/ice-fortress-raid.js. */
'use strict';

const IFR = {
  F: 80, cols: 304, rows: 92, y: h => (80 - h) * T, row: h => 80 - h,
  dust: 'rgba(235,250,255,0.9)',                                                       // snow that flies up: the pen draws it (SeaPen.fx) in the colours of the ice
  cover: [[16.6, 20.8, 0], [32, 36.2, 0], [45, 49.2, 0], [121, 124.4, 20]],            // boats and roofs that stop arrows, and how high the ground under them is
  steps: [[60, 2.5], [63.4, 5], [60.4, 7.5], [63.4, 23.5], [60.2, 25.9], [62.6, 28.3]], // soft ice an axe sticks in
  lift: { x: 77 * T + 3, w: 5 * T - 6, h0: 10, h1: 21, knot: [83.4, 14.2] },
  icicles: [[62, 37.6], [59.2, 37.6], [68, 27.6]],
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
  f(287, 287, 12, 40, '%'); m.open(264, IFR.row(30), 4, 11); m.open(272.5 | 0, IFR.row(30), 5, 11);
  m.put(10, IFR.row(0) - 1, '1'); m.put(12, IFR.row(1) - 1, '2');
});

// raiders: Pip in a horned helmet and furs, Bo in a round iron helmet with braids and a red-brown belt
defineOutfit('w34raid', {
  pip: [['furtrim', { col: '#f0e2c4', under: '#7a4a2e', belt: '#3f8f7a' }], ['viking', { col: '#c79a4a', horn: '#fff4d8', trim: '#7a4a2e' }]],
  bo: [['furtrim', { col: '#d9cdbb', under: '#3f6f52', belt: '#c9a13c' }], ['bowler', { col: '#9aa6b8', band: '#c9a13c' }]],
});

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
    for (const p of G.players) p.safeT = 0; // (else a restart leaves them safe until the clock of the last try)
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
  cover: (p) => IFR.cover.some(([a, b]) => p.x + p.w / 2 > a * T && p.x + p.w / 2 < b * T),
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
    for (const f of st.foes) if (this.turned(st, f) && Math.abs(h - f.h) < 6) A('brute', f.x, f.y - 84, 400, { f });
    if (st.cat.tied && both(st.spoon) && !st.blocks.find(b => b.kind === 'stone').hp) A('tie', IFR.tie[0] * T, IFR.y(IFR.tie[1]), 330);
    if (st.ram.on) IFR.doors.forEach((d, i) => { if (!st.ram.open[i] && d > st.ram.d + 60) A('door', IFR.x0 + d + 44, IFR.at(d) - 196, 760, { i }); });
    const g = st.gi; if (g.mode === 'up' && !g.cut[g.k] && st.hand.on[0]) A('chain', IFR.knots[g.k][0] * T, IFR.y(IFR.knots[g.k][1]), 420);
    void x; return out;
  },
  // a brute whom Bo has got past looks round after him, and Pip can reach his back
  turned(st, f) { const bo = G.players[1]; return f.k === 'brute' && !f.dead && bo.alive && bo.x > (f.b.x + f.b.w) * T - 8 && !(bo.y + bo.h < f.y - 100 && bo.x < f.x + 60); },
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
    if (q.k === 'brute' && !q.f.dead) this.clout(st, q.f, a.x1 > a.x0 ? 1 : -1);
    if (q.k === 'tie') { st.cat.tied = false; st.cat.t = 0.01; Sfx.play('ifTwang'); a.stay = true; }
    if (q.k === 'door') { st.ram.open[q.i] = 0.01; Sfx.play('ifTwang'); FX.word('Open!', X, Y - 24, '#ffe08a', 22); }
    if (q.k === 'chain') { const g = st.gi; g.cut[g.k] = 0.01; g.cuts++; g.mode = 'hurt'; g.t = 0; Sfx.play('ifBreak'); Sfx.play('ifGrowl', 1.2); fxShake(0.4); FX.word(g.cuts === 3 ? 'TIMBER!' : 'Snap!', X, Y + 26, '#ffe08a', 26); for (let i = 0; i < 5; i++) FX.shards(X + i * 14 - 28, Y, 4, ['#dff8ff', '#8fd8f0'], 260); }
  },
  // one more knock for a brute
  clout(st, f, dir) { f.hit = 0.3; if (f.b.hp > 0) f.b.hp--; if (f.b.hp > 0) return; this.pop(st, f, 1); f.vx = 330 * dir; f.vy = -760; FX.word('Off you go!', f.x, f.y - 90, '#ffe08a', 24); },
  // a frostling pops out of its boots
  pop(st, f, dir) { f.dead = 0.01; f.vx = dir * 260; f.vy = -430; Sfx.play('ifPop'); FX.dust(f.x, f.y - 14, 0, 9, IFR.dust); FX.word(['Eep!', 'Yelp!', 'Oof!'][f.i % 3], f.x, f.y - 50, '#dff6ff', 18); hitStop(0.05); if (f.b) { f.b.hp = 0; this.block(f.b, '.'); } },

  // ---------- Bo's shield
  bash(st, p) {
    // (what is right behind him counts too: he turns round to it)
    const reach = f => { const x = p.x + p.w / 2 + f * 26, y = p.y + p.h / 2, h = st.hand; return st.blocks.some(b => b.hp > 0 && x > b.x * T - 12 && x < (b.x + b.w) * T + 12 && y > IFR.y(b.h + b.hh) - 6 && y < IFR.y(b.h) + 40) || (st.gi.mode === 'rest' && Math.abs(x - h.x - h.w / 2) < h.w / 2 + 34 && y > h.y - 20); }; if (!reach(p.face) && reach(-p.face)) p.face = -p.face;
    st.bashT = 0.3; Sfx.play('whoosh'); p.vx += p.face * 90; const x = p.x + p.w / 2 + p.face * 26, y = p.y + p.h / 2;
    for (const b of st.blocks) if (b.hp > 0 && x > b.x * T - 12 && x < (b.x + b.w) * T + 12 && y > IFR.y(b.h + b.hh) - 6 && y < IFR.y(b.h) + 40) {
      b.hp--; b.hit = 0.16; hitStop(b.hp ? 0.04 : 0.09); fxShake(b.hp ? 0.14 : 0.34); Sfx.play('ifBash'); FX.hit(x, y, { k: 0.8, col: '#fff0c8' }); const cx = (b.x + b.w / 2) * T, cols = b.kind === 'stakes' ? ['#a8703f', '#6b4630', '#d9a46a'] : ['#dff8ff', '#8fd8f0', '#7f93b4']; FX.shards(x, y, 9, cols, 280);
      if (b.kind === 'brute') { b.hp++; this.clout(st, st.foes.find(q => q.b === b), 1); }
      else if (!b.hp) { this.block(b, '.'); Sfx.play('ifBreak'); Cam.punch(0.05); FX.shards(cx, IFR.y(b.h + b.hh / 2), 24, cols, 420); FX.dust(cx, IFR.y(b.h), 1, 12, IFR.dust); if (b.kind === 'stone') { st.balls.push({ x: b.x * T, y: IFR.y(b.h) - 30, vx: -190, vy: -200, a: 0, r: 30, big: true, t: 0 }); Sfx.play('ifRumble'); } }
      return true;
    }
    const dk = st.deck; if (!st.ram.on && !st.ram.done && dk.on[0] && dk.on[1]) { st.ram.on = true; st.ram.v = 30; dk.off = true; st.part = 5; Sfx.play('ifBash'); Sfx.play('ifHorn'); fxShake(0.3); HUD.chapter('The Ram!', 'Bo shields, Pip opens the doors'); G.players.forEach((q, k) => { st.ram.rx[k] = clamp(q.x + q.w / 2 - dk.x, 18, IFR.ram - 18); st.ram.ry[k] = 0; st.ram.rv[k] = 0; }); return true; }
    const g = st.gi, hd = st.hand; if (g.mode === 'rest' && Math.abs(x - hd.x - hd.w / 2) < hd.w / 2 + 34 && y > hd.y - 20) { Sfx.play('ifBash'); FX.hit(x, hd.y + 20, { k: 0.9, col: '#dff6ff' }); fxShake(0.2); g.poke = 0.3; if (hd.on[0]) { g.mode = 'lift'; g.t = 0; g.k = [0, 1, 2].find(i => !g.cut[i]); Sfx.play('ifGrowl', 1.5); FX.word('OWW!', IFR.seat * T - 60, IFR.y(29), '#dff6ff', 30); } else FX.word('Ow.', hd.x + hd.w / 2, hd.y - 30, '#dff6ff', 18); return true; }
    return false;
  },

  // ---------- before the heroes move
  pre(dt) {
    const st = G.mst, ps = G.players, [pip, bo] = ps;
    for (const p of ps) { const a = st.air[p.id]; if (!a || !p.alive) continue; a.t += dt; const u = Math.min(1, a.t / a.d), y0 = p.y; [p.x, p.y] = this.arc(a, u); if (a.up > 20) Cam.cy += (p.y - y0) * 0.45; /* (so fast that the picture has to fly along) */ p.vx = 0; p.vy = -PHYS.g * dt; p.stun = 0.02; if (Math.abs(a.x1 - a.x0) > 4) p.face = a.x1 > a.x0 ? 1 : -1; if (u >= 1) { st.air[p.id] = null; p.stun = 0; p.vy = 0; p.safeT = G.time + 1; Sfx.play('stomp'); FX.dust(p.x + p.w / 2, p.y + p.h, 0, 12, IFR.dust); fxShake(0.2); if (a.end && p.id === 0) a.end(); } }
    if (pip.pendingAct) { pip.pendingAct = false; if (pip.alive && st.axeT <= 0 && !(pip.stun > 0.1) && !st.air[0]) this.throwAxe(st, pip); }
    if (bo.pendingAct) { bo.pendingAct = false; if (bo.alive && st.bashT <= 0 && !(bo.stun > 0.1) && !st.air[1] && !st.ket.in[1]) this.bash(st, bo); }
    // the shield comes up a moment after the bash and slows Bo down
    const want = bo.alive && bo.input.act && !(bo.stun > 0.1) && !st.air[1] && st.bashT < 0.2 && !st.ket.in[1]; st.up = clamp(st.up + (want ? dt * 7 : -dt * 6), 0, 1); if (st.up > 0.3 && bo.grounded) bo.vx = clamp(bo.vx, -128, 128);
    for (const p of ps) if (st.ice[p.id] > 0) { st.ice[p.id] -= dt; p.stun = Math.max(p.stun, 0.02); if (st.ice[p.id] <= 0) { Sfx.play('ifBreak'); FX.shards(p.x + 11, p.y + 13, 16, ['#dff8ff', '#8fd8f0', '#ffffff'], 300); } }
    this.movers(st, dt);
  },
  movers(st, dt) {
    // the scaffold flies up when the block of ice on its other end drops
    const l = st.lift, y1 = IFR.y(IFR.lift.h1); if (st.liftGo) { st.liftGo += dt; const u = clamp((st.liftGo - 0.25) / 1.5, 0, 1), e = u < 0.5 ? 2 * u * u : 1 - (2 - 2 * u) ** 2 / 2; Movers.to(l, l.x, IFR.y(10) + (y1 - IFR.y(10)) * e); if (u >= 1 && !l.on[0] && !l.on[1] && G.players.some(p => p.alive && this.hOf(p) < 13 && p.x > 60 * T) && st.part <= 3) { l.wait = (l.wait || 0) + dt; if (l.wait > 0.8) { l.wait = 0; st.liftGo = 0; st.liftDown = 1; Sfx.play('ifClang'); } } if (u >= 1 && !st.liftDone) { st.liftDone = true; Sfx.play('ifClang'); fxShake(0.25); FX.dust(l.x + l.w / 2, l.y, 0, 9, IFR.dust); } }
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
    this.partNow(st); if (st.part === 2) { this.sniffUp(st, dt); st.lag = st.lag || [0, 0]; st.high = st.high || [0, 0]; for (const p of ps) { const k = p.id, h = this.hOf(p); if (h > st.high[k] + 0.8 && p.grounded) { st.high[k] = h; st.lag[k] = 0; } else st.lag[k] += dt; } } this.volley(st, dt); this.wallStep(st, dt); this.foesStep(st, dt); this.catStep(st, dt); this.ramStep(st, dt); this.hall(st, dt); this.end(st, dt); this.mood(st, dt); this.look(st, dt); void bo;
    this.slope(st);
    for (const p of ps) if (p.alive && !st.air[p.id] && !st.ram.on && !st.win && p.x > 86 * T && p.x < 118 * T && this.hOf(p) < 40.5) { Sfx.play('ifBreak'); kill(p); }
    for (const p of ps) if (!p.alive) G.spawnPts[p.id] = this.spot(st, p);
  },
  // the hill in front of the ram is snow like any other: one can walk down as far as the first gate, and up again
  slope(st) {
    if (st.ram.on || st.part >= 6) return; const X0 = 168.9 * T, X1 = IFR.x0 + IFR.doors[0] - 34;
    for (const p of G.players) { if (!p.alive || st.air[p.id] || p.x + p.w / 2 < X0) { p.onHill = false; continue; } if (p.x > X1) { p.x = X1; p.vx = Math.min(0, p.vx); } const y = p.x < 169 * T + 1 ? IFR.y(42) : IFR.at(p.x + p.w / 2 - IFR.x0), by = p.y + p.h; if (by >= y - (p.onHill && p.vy >= 0 ? 7 : 0) && p.vy >= -1) { p.y = y - p.h; if (!p.grounded && p.vy > 260) { FX.dust(p.x + p.w / 2, y, 0, 6, IFR.dust); Sfx.play('land'); } p.vy = 0; p.grounded = true; p.jumping = false; p.onHill = true; } else p.onHill = false; }
  },
  // one of them waits on a ledge and the other has been far below for a good while (sooner when out of the picture): the stone face breathes in, and up they come
  sniffUp(st, dt) {
    const ps = G.players, on = p => p.alive && !st.air[p.id] && (p.grounded || p.onMover), up = ps.find(p => on(p) && this.hOf(p) > 9.6 && this.hOf(p) < 31.4 && p.x > 57 * T && p.x < 83 * T && this.hOf(p) - this.hOf(other(p)) > 4.5), p = up && other(up), far = up ? this.hOf(up) - this.hOf(p) : 0;
    st.behind = p && p.alive && !st.air[p.id] && !(st.liftGo && !st.liftDone) ? (st.behind || 0) + dt * (p.y > Cam.y + H / Cam.z ? 2.5 : far > 7 ? 1 : 0.7) : Math.max(0, (st.behind || 0) - dt * 0.5); if (!p || st.behind < 12) return;
    st.behind = 0; Sfx.play('ifSniff', 0.8); Sfx.play('ifSniff', 1.2); fxShake(0.25); FX.word('SNIIIFF!', 70 * T, IFR.y(34), '#ffffff', 34);
    const blow = (q, x, h) => { FX.word('Whoooa!', q.x + 11, q.y - 40, '#dff6ff', 22); FX.dust(q.x + 11, q.y + 26, 0, 14, IFR.dust); this.fly(st, q.id, x, h, 2.5, 1.4); }, h = this.hOf(up);
    if (h > 22.4) { blow(p, IFR.nose[0] - 2.4, 30); if (h < 29) blow(up, IFR.nose[0] + 0.6, 30); }   // (from the upper steps, where there is no room for two, both of them go on to the moustache)
    else blow(p, clamp((up.x + 11) / T - 2, h > 15 ? 67 : 64, 79), h > 15 ? 21 : 10);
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
    const V = Cam.view(), x = V.x + Math.random() * (V.w + 260), y = V.y - 30; if (Math.random() < dt * 90 && (x > 168 * T ? y < IFR.at(x - IFR.x0) : tile(Math.floor(x / T), Math.floor(y / T)) !== '#')) st.arrows.push({ rain: true, x, y, vx: -340, vy: 900, t: 0 }); // (none out of the solid ice)
    for (const p of live) { if (this.safe(st, p) || this.cover(p) && !r.on || st.air[p.id]) { if (p.id === 1 && st.up > 0.12 && Math.random() < dt * 14) { Sfx.play('ifTink'); FX.sparks(p.x + 11 + (Math.random() - 0.5) * 50, p.y - 26, 3, '#ffe9b0', -1.57, 1, 160); st.spikes[1].length < 9 && st.spikes[1].push((Math.random() - 0.5) * 44); } continue; } if (v.on > 0.3 && Math.random() < dt * 5 && this.ouch(st, p, -1, 120, 200)) st.spikes[p.id].push(G.time + 5); }
    if (v.on > v.len && v.zone !== 'ram') v.on = 0;
  },
  arrowsStep(st, dt) {
    const bo = G.players[1]; for (const a of st.arrows) { a.t += dt; if (!a.rain) a.vy += 120 * dt; a.x += a.vx * dt; a.y += a.vy * dt; if (a.rain) { if (st.up > 0.2 && bo.alive && Math.abs(a.x - bo.x - 11) < 36 && a.y > bo.y - 30 && a.y < bo.y + 20) { a.dead = true; continue; } const c = IFR.cover.find(q => a.x > q[0] * T && a.x < q[1] * T); const gy = c && !st.ram.on ? IFR.y(c[2] + 3.1) : this.ground(a.x, a.y), d = a.x - IFR.x0 - st.ram.d; if (a.y > gy) { a.dead = true; if (a.y - gy > 26) continue; if (st.stuck.length > 90) st.stuck.shift(); st.stuck.push({ x: a.x, y: gy, t: 0, r: Math.random() * 0.2, on: st.ram.on && d > 0 && d < IFR.ram ? d : undefined }); if (Math.random() < 0.3) FX.dust(a.x, gy, 0, 1, IFR.dust); } if (a.t > 2) a.dead = true; continue; }
      if (st.up > 0.12 && bo.alive && Math.abs(a.x - bo.x - 11) < 26 && Math.abs(a.y - bo.y - 12) < 30) { a.dead = true; Sfx.play('ifClang'); FX.sparks(a.x, a.y, 8, '#ffe9b0'); st.spikes[1].push(8); continue; } for (const p of G.players) if (p.alive && Math.abs(a.x - p.x - 11) < 13 && Math.abs(a.y - p.y - 13) < 17 && !a.dead) { a.dead = true; if (this.ouch(st, p, Math.sign(a.vx), 210)) st.spikes[p.id].push(G.time + 5); } if (a.t > 3) a.dead = true; }
    st.arrows = st.arrows.filter(a => !a.dead); for (const s of st.stuck) s.t = s.on !== undefined && !st.ram.on ? Math.max(s.t, 8.7) + dt : s.t + dt; st.stuck = st.stuck.filter(s => s.t < 9); if (st.spikes[1].length > 9) st.spikes[1].shift(); if (st.up <= 0 && st.vol.on <= 0 && Math.random() < dt * 2) st.spikes[1].shift();
  },
  // the first solid thing below (x, y)
  ground(x, y) { const st = G.mst; if (x > 168 * T && x < 256 * T) { const d = x - IFR.x0; return st.ram.on && d > st.ram.d && d < st.ram.d + IFR.ram ? IFR.at(d) - 52 : IFR.at(d); } const c = Math.floor(x / T); for (let r = Math.max(0, Math.floor(y / T)); r < IFR.rows; r++) if (tile(c, r) === '#') return r * T; return 1e9; },

  // ---------- the wall: snowballs along the first ledge, icicles, the face
  wallStep(st, dt) {
    const ps = G.players, bo = ps[1], live = ps.filter(p => p.alive), on = live.some(p => p.x > 61 * T && p.x < 84 * T && this.hOf(p) > 7.4 && this.hOf(p) < 14) && !st.liftGo && !st.lift.on[0] && !st.lift.on[1];
    if (on) { st.ballT -= dt; if (st.ballT <= 0) { st.ballT = 3.6; st.balls.push({ x: 82 * T, y: IFR.y(15), vx: -60, vy: 0, a: 0, r: 23, t: 0 }); Sfx.play('ifRumble'); st.window = 0.8; } } if (st.window > 0) st.window -= dt;
    for (const b of st.balls) {
      b.t += dt; b.vy += 1300 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.a += b.vx * dt / b.r; const c = Math.floor(b.x / T), r = Math.floor((b.y + b.r) / T); if (b.vy > 0 && '#%'.includes(tile(c, r)) || (b.x > IFR.lift.x && b.x < IFR.lift.x + IFR.lift.w && b.vy > 0 && Math.abs(b.y + b.r - st.lift.y) < 16)) { b.y = Math.min(b.y, (b.x > IFR.lift.x && b.x < IFR.lift.x + IFR.lift.w && b.big !== true && Math.abs(b.y + b.r - st.lift.y) < 16 ? st.lift.y : r * T) - b.r); if (b.vy > 260) { Sfx.play('stomp'); FX.dust(b.x, b.y + b.r, 0, 6, IFR.dust); } b.vy = 0; b.vx += ((b.big ? -210 : -215) - b.vx) * Math.min(1, dt * 3); }
      for (const p of live) if (!b.dead && Math.hypot(p.x + 11 - b.x, p.y + 13 - b.y) < b.r + 15) { if (st.up > 0.12 && (p === bo || Math.abs(p.x - bo.x) < 50)) { b.dead = true; Sfx.play('ifClang'); FX.word('CLANG!', b.x, b.y - 40, '#ffe08a', 24); hitStop(0.05); } else if (this.ouch(st, p, -1, 230)) b.dead = true; } if (b.dead || b.t > 7) { b.dead = true; FX.shards(b.x, b.y, 14, ['#ffffff', '#cfe2f7', '#a9c4e8'], 300); FX.dust(b.x, b.y, 0, 8, IFR.dust); }
    } st.balls = st.balls.filter(b => !b.dead);
    const near = live.some(p => p.x > 57 * T && p.x < 77 * T && this.hOf(p) > 20.5 && this.hOf(p) < 31) && !st.face.tickle;
    for (const d of st.drops) { if (d.fall) { d.vy += 1500 * dt; d.y += d.vy * dt; for (const p of live) if (Math.abs(p.x + 11 - d.x) < 21 && d.y + 40 > p.y && d.y < p.y + p.h) { d.fall = 0; if (this.safe(st, p)) { Sfx.play('ifClang'); } else this.ouch(st, p, p.x < d.x ? -1 : 1, 120, 100); } if (d.y > this.ground(d.x, IFR.y(d.h)) - 36) d.fall = 0; if (!d.fall) { Sfx.play('ifBreak'); FX.shards(d.x, d.y + 30, 14, ['#dff8ff', '#8fd8f0', '#ffffff'], 260); d.t = 2.4 + d.i * 0.5; d.y = IFR.y(d.h); d.vy = 0; d.grow = 0; } } else { d.grow = Math.min(1, (d.grow === undefined ? 1 : d.grow) + dt * 0.8); if (near) d.t -= dt; if (d.t <= 0) { d.fall = 1; Sfx.play('ifTink'); } } }
    // ah ... ah ... choo
    const f = st.face; if (f.tickle && !f.done) { const was = f.tickle; f.tickle += dt; if (was < 0.7 && f.tickle >= 0.7) { Sfx.play('ifSniff', 1.2); FX.word('Ah...', 74 * T, IFR.y(36), '#dff6ff', 26); } if (was < 1.45 && f.tickle >= 1.45) { Sfx.play('ifSniff', 1.6); FX.word('AAH...', 75 * T, IFR.y(37), '#dff6ff', 34); } if (f.tickle > 2.15) { f.done = true; f.t = 0.01; Sfx.play('ifChoo'); fxShake(1); Cam.punch(0.1); FX.word('CHOO!!', 70 * T, IFR.y(35), '#ffffff', 54); Lumen.flash('#e8fbff', 0.35); for (let i = 0; i < 26; i++) { FX.dust(70 * T + (Math.random() - 0.5) * 200, IFR.y(31), 0, 2, IFR.dust); } FX.shards(70 * T, IFR.y(31), 40, ['#ffffff', '#dff8ff', '#8fd8f0'], 700); G.players.forEach((p, k) => { if (p.alive) this.fly(st, k, IFR.top[0] + k * 1.6 - 0.8, IFR.top[1], 12, 1.5 + k * 0.06); }); if (!G.manual) st.slowT = 0.9; } }
    // whoever tumbled back down: the lift goes up again by itself and the nose is still ticklish
    if (f.t) { f.t += dt; const low = live.find(p => !st.air[p.id] && f.t > 3 && this.hOf(p) > 29 && this.hOf(p) < 31.4 && p.x > 64 * T && p.x < 77 * T), l = st.lift; f.again = low ? (f.again || 0) + dt : 0; if (low && f.again > 1) { f.again = 0; Sfx.play('ifChoo'); fxShake(0.5); FX.word('CHOO!', 70 * T, IFR.y(34), '#ffffff', 40); FX.dust(70 * T, IFR.y(31), 0, 20, IFR.dust); this.fly(st, low.id, IFR.top[0], IFR.top[1], 12, 1.5); } }
    this.arrowsStep(st, dt);
  },

  // ---------- the ramparts
  foesStep(st, dt) {
    const ps = G.players, live = ps.filter(p => p.alive); for (const f of st.foes) {
      f.hit = Math.max(0, f.hit - dt); if (f.dead) { if (f.dead < 3) { f.dead += dt; f.vy += 1200 * dt; f.x += f.vx * dt; f.y += f.vy * dt; f.rot += dt * 9 * Math.sign(f.vx); } continue; }
      const p = live.filter(q => Math.abs(this.hOf(q) - f.h) < 7 && Math.abs(q.x - f.x) < 430).sort((a, b) => Math.abs(a.x - f.x) - Math.abs(b.x - f.x))[0]; if (!p || st.part !== 3) { f.t = Math.max(f.t, 0.9); f.a = 0; continue; } f.dir = p.x < f.x ? -1 : 1; f.t -= dt;
      if (this.turned(st, f)) { f.dir = 1; f.t = Math.max(f.t, 0.9); f.a = 0; if (!f.told) { f.told = true; FX.word('Huh?', f.x + 10, f.y - 150, '#dff6ff', 22); if (this.say(st, 'turned')) HUD.say('He looks round after Bo. Pip, throw!', 3); } continue; }
      if (f.k === 'bow') { f.a = clamp(1 - f.t / 0.8, 0, 1); if (f.t <= 0) { f.t = 2.3; const d = Math.abs(p.x - f.x), s = 400; st.arrows.push({ x: f.x + f.dir * 18, y: f.y - 24, vx: f.dir * s, vy: (p.y + 12 - f.y + 24) / Math.max(0.25, d / s) - 60 * d / s, t: 0 }); Sfx.play('ifTwang'); } }
      else { f.a = clamp(1 - f.t / 0.55, 0, 1); if (f.t <= 0) { f.t = 2; f.swing = 0.3; Sfx.play('ifSlam'); fxShake(0.15); for (const q of live) if (Math.abs(q.x + 11 - f.x) < 92 && Math.abs(this.hOf(q) - f.h) < 1.6 && !this.safe(st, q)) this.ouch(st, q, -1, 260); else if (Math.abs(q.x + 11 - f.x) < 92 && this.safe(st, q) && q.id === 1) { Sfx.play('ifClang'); FX.sparks(q.x + 22, q.y, 12, '#ffe9b0'); } } f.swing = Math.max(0, (f.swing || 0) - dt); }
    }
  },
  // ---------- the catapult
  catStep(st, dt) { const c = st.cat; if (c.tied || !c.t) return; const was = c.t; c.t += dt; c.arm = clamp((c.t - 0.12) / 0.16, 0, 1); if (was < 0.14 && c.t >= 0.14) { Sfx.play('ifTwang'); Sfx.play('ifClang'); fxShake(0.7); Cam.punch(0.08); st.spoon.off = true; FX.dust(131 * T, IFR.y(21), 0, 18, IFR.dust); FX.word('YAAAAH!', 133 * T, IFR.y(27), '#ffe08a', 40); G.players.forEach((p, k) => { if (p.alive) this.fly(st, k, IFR.hill[0] + k * 1.8 - 0.9, IFR.hill[1], 26, 2.5 + k * 0.05, () => { st.cp = 7; if (st.part < 5) HUD.say('A battering ram! Hop on.', 3); }); }); if (!G.manual) st.slowT = 1.5; } },

  // ---------- the ram
  ramPt(st, rx) { const r = st.ram, L = IFR.ram, a = IFR.at(r.d + 26), b = IFR.at(r.d + L - 26), u = (rx - 26) / (L - 52); return [IFR.x0 + r.d + rx, a + (b - a) * u - 42 + (r.on ? Math.sin(r.d * 0.09 + rx * 0.02) * Math.min(2.4, r.v * 0.01) : 0), Math.atan2(b - a, L - 52)]; },
  ramStep(st, dt) {
    const r = st.ram, ps = G.players; if (!r.on) { if (r.done) r.t += dt; return; } r.t += dt; const slope = (IFR.at(r.d + 150) - IFR.at(r.d + 40)) / 110;
    if (r.back > 0) { r.back -= dt; r.v += (-90 - r.v) * Math.min(1, dt * 8); if (r.back <= 0) r.v = 20; } else r.v = Math.min(r.v + (60 + slope * 420) * dt, r.d > 2380 ? 420 : 262); r.d = Math.max(24, r.d + r.v * dt); if (Math.random() < dt * r.v * 0.16) FX.dust(IFR.x0 + r.d + 20 + Math.random() * 150, IFR.at(r.d + 90) + 2, -1, 1, IFR.dust); if (Math.floor(r.d / 46) !== Math.floor((r.d - r.v * dt) / 46)) Sfx.play('ifTink');
    IFR.doors.forEach((d, i) => { if (r.open[i]) { r.open[i] += dt; return; } if (r.d + IFR.ram + 16 > d && r.back <= 0) { r.back = 0.9; r.v = -230; st.hits++; Sfx.play('ifBash'); Sfx.play('ifClang'); fxShake(0.5); FX.shards(IFR.x0 + d, IFR.at(d) - 60, 18, ['#dff8ff', '#8fd8f0', '#a8703f'], 380); FX.word('BONK!', IFR.x0 + d - 40, IFR.at(d) - 120, '#ffe08a', 34); ps.forEach((p, k) => { r.rv[k] = -260; }); } });
    // nobody stands inside the other: a gentle shove, both of them
    if (ps[0].alive && ps[1].alive && Math.max(-r.ry[0], -r.ry[1]) < 14) { const q = r.rx[1] - r.rx[0], d = Math.abs(q); if (d < 28) { const v = Math.min(60, (28 - d) * 8) * dt * (q < 0 ? -1 : 1); r.rx[0] -= v; r.rx[1] += v; } }
    ps.forEach((p, k) => { if (!p.alive) return; const inp = p.stun > 0.05 ? {} : p.input, v = ((inp.right ? 1 : 0) - (inp.left ? 1 : 0)) * (k && st.up > 0.3 ? 80 : 150); r.rx[k] = clamp(r.rx[k] + v * dt - (r.back > 0.6 ? 60 * dt : 0), 16, IFR.ram - 16); if (v) p.face = Math.sign(v); if (p.pendingJump) { p.pendingJump = false; if (r.ry[k] >= 0 && !(p.stun > 0.05)) { r.rv[k] = -430; Sfx.play('jump', k); } } r.rv[k] += 1500 * dt; r.ry[k] = Math.min(0, r.ry[k] + r.rv[k] * dt); if (r.ry[k] === 0) r.rv[k] = 0; const [x, y] = this.ramPt(st, r.rx[k]); p.x = x - p.w / 2; p.y = y - p.h + r.ry[k]; p.vx = 0; p.vy = 0; p.grounded = r.ry[k] === 0; p.jumping = false; p.onMover = null; p.runT = 0; });
    if (r.d + IFR.ram + 10 > IFR.gate) { r.on = false; r.done = true; r.t = 0; st.gate = 0.01; st.part = 6; st.cp = 8; st.vol.on = 0; Sfx.play('ifGate'); Sfx.play('ifBreak'); fxShake(1); Cam.punch(0.12); hitStop(0.12); Lumen.flash('#fff2d0', 0.5); const X = IFR.x0 + IFR.gate; for (let i = 0; i < 5; i++) { FX.shards(X, IFR.y(13 + i * 1.5), 16, ['#a8703f', '#6b4630', '#dff8ff', '#8fd8f0', '#4b4f63'], 620); FX.dust(X + 20, IFR.y(12.4 + i), 1, 8, IFR.dust); } FX.word('BOOM!!', X + 60, IFR.y(21), '#ffe08a', 60); if (!G.manual) st.slowT = 1.1; ps.forEach((p, k) => { if (p.alive) this.fly(st, k, 265.5 + k * 2, 12, 4.4, 1 + k * 0.08); }); }
  },

  // ---------- the hall: Hrim. His hand comes down on somebody and stays; Pip stands on it, Bo bashes it, up it goes
  hall(st, dt) {
    const g = st.gi, ps = G.players, [pip, bo] = ps, live = ps.filter(p => p.alive), hd = st.hand; if (st.gate) { st.gate += dt; if (st.gate > 1.35 && !st.shut) this.shut(st); } if (st.part < 6 || st.win) return; g.t += dt; g.cut = g.cut.map(c => (c ? c + dt : 0)); const to = m => { g.mode = m; g.t = 0; };
    if (g.mode === 'sleep') { if (st.gate > 1.9 && live.length) { to('wake'); Sfx.play('ifGrowl'); HUD.chapter('Hrim the Frost Giant', 'He is not a morning person'); fxShake(0.6); } }
    else if (g.mode === 'wake') { if (g.t > 1.5) to('idle'); }
    else if (g.mode === 'idle') { hd.off = true; if (g.t > 0.75 && live.length) { if (g.n % 2 === 1) { to('inhale'); Sfx.play('ifSniff', 1.5); } else { to('aim'); g.tg = (live[(g.n >> 1) % live.length] || live[0]).id; g.tx = ps[g.tg].x; Sfx.play('ifGrowl', 1.3); } g.n++; } }
    else if (g.mode === 'aim') { const p = ps[g.tg]; if (g.t < 0.62 && p.alive) g.tx += clamp(p.x + 11 - g.tx, -420 * dt, 420 * dt); g.tx = clamp(g.tx, 265 * T, 283.4 * T); if (g.t > 0.95) to('fall'); }
    else if (g.mode === 'fall') { if (g.t > 0.13) { to('rest'); Sfx.play('ifSlam'); Sfx.play('ifRumble'); fxShake(0.7); Cam.kick(0, 12); FX.dust(g.tx - 50, IFR.y(12), -1, 9, IFR.dust); FX.dust(g.tx + 50, IFR.y(12), 1, 9, IFR.dust); FX.shards(g.tx, IFR.y(12.3), 18, ['#dff8ff', '#8fd8f0', '#7f93b4'], 360); for (const p of live) if (Math.abs(p.x + 11 - g.tx) < 62 && this.hOf(p) < 16) { if (this.safe(st, p, 40)) { Sfx.play('ifClang'); FX.word('CLANG!', p.x + 11, p.y - 30, '#ffe08a', 24); p.x = p.x + 11 < g.tx ? g.tx - 90 : g.tx + 68; } else { this.ouch(st, p, p.x + 11 < g.tx ? -1 : 1, 300); p.x = p.x + 11 < g.tx ? g.tx - 88 : g.tx + 66; } p.x = clamp(p.x, 261 * T, 288 * T); } hd.off = false; hd.x = g.tx - hd.w / 2; hd.y = IFR.y(13.6); g.sx = hd.x; } }
    else if (g.mode === 'rest') { if (g.t > (hd.on[0] ? 7 : 5)) { to('idle'); hd.off = true; } }
    else if (g.mode === 'lift') { if (g.t > 0.78) to('up'); }
    else if (g.mode === 'up') { if (g.t > 5 || !pip.alive || (g.t > 0.4 && !hd.on[0] && this.hOf(pip) < 22)) { to('idle'); hd.off = true; } }
    else if (g.mode === 'hurt') { if (g.t < 0.5) fxShake(0.12); if (g.t > 0.55) { hd.off = true; } if (g.cuts >= 3 && g.t > 0.9) { to('beaten'); Sfx.play('ifGate'); fxShake(1); Cam.punch(0.1); Lumen.flash('#e8fbff', 0.35); FX.word('BONK!', IFR.seat * T, IFR.y(28), '#ffe08a', 50); for (let i = 0; i < 4; i++) FX.shards(IFR.seat * T - 60 + i * 40, IFR.y(27), 14, ['#dff8ff', '#8fd8f0', '#d8c4a0'], 520); const L = G.level; for (let c = 283; c <= 289; c++) for (let r = IFR.row(46); r < IFR.row(c === 287 ? 12 : 40); r++) L.grid[r][c] = '.'; if (!G.manual) st.slowT = 0.8; } else if (g.cuts < 3 && g.t > 1.3) to('idle'); }
    else if (g.mode === 'inhale') { if (g.t > 1.15) { to('blow'); Sfx.play('ifBreath'); fxShake(0.3); } }
    else if (g.mode === 'blow') { if (g.t < 1.7) for (const p of live) { if (this.safe(st, p, 96) && (p === bo || p.x < bo.x + 14)) { p.vx = Math.max(p.vx - 260 * dt, -40); if (p === bo && Math.random() < dt * 40) FX.sparks(p.x + 30, p.y + 6, 2, '#dff8ff', -2.6, 0.9, 260); } else if (g.t > 0.25 && !st.ice[p.id] && (p.safeT || 0) < G.time) { st.hits++; st.ice[p.id] = 1.7; p.safeT = G.time + 3.4; p.vx = -300; p.vy = -120; Sfx.play('ifBreak'); FX.word('Brrr!', p.x + 11, p.y - 20, '#dff8ff', 22); } } if (g.t > 2) to('idle'); }
    else if (g.mode === 'beaten') { g.sad = Math.min(1, g.t / 1.2); const k = st.ket; if (g.t > 0.7 && !k.show) { k.show = true; k.t = 0; Sfx.play('ifClang'); } }
  },
  // the snow on the wall slides down and fills the gateway behind them
  shut(st) {
    st.shut = 0.01; const L = G.level; for (const c of [256, 257]) for (let r = IFR.row(20); r < IFR.row(12); r++) L.grid[r][c] = '%'; for (const p of G.players) if (p.x < 258 * T && !st.air[p.id]) { p.x = 258 * T + 2; p.y = Math.min(p.y, IFR.y(12) - p.h); p.vx = 60; }
    Sfx.play('ifRumble'); fxShake(0.3); for (let i = 0; i < 6; i++) FX.dust(257 * T + Math.random() * 60, IFR.y(12.2 + i * 1.3), 1, 7, IFR.dust);
  },
  // the kettle, and the way out
  end(st, dt) {
    if (st.slowT > 0) { st.slowT -= dt; G.slow = st.slowT > 0 && isLive() ? 0.42 : 1; } const k = st.ket, ps = G.players, g = st.gi; if (!k.show) return; k.t += dt;
    if (!st.win) {
      if (k.t < 0.9) { const u = k.t / 0.9; k.x = (IFR.seat - 3 - (IFR.seat - 3 - IFR.kettle) * u) * T; k.y = IFR.y(12) - Math.abs(Math.sin(u * 6.28)) * 90 * (1 - u); if (k.t + dt >= 0.9) { Sfx.play('ifClang'); fxShake(0.2); } return; } k.x = IFR.kettle * T; k.y = IFR.y(12);
      ps.forEach((p, i) => { if (p.alive && !k.in[i] && Math.abs(p.x + 11 - k.x) < 44 && this.hOf(p) < 15.4 && !(st.ice[i] > 0)) { k.in[i] = true; Sfx.play('ifClang'); FX.word(i ? 'Mine!' : 'In!', k.x, k.y - 90, '#ffe08a', 20); } if (k.in[i]) this.sit(st, p, i); });
      if (k.in[0] && k.in[1]) { k.go = (k.go || 0) + dt; if (k.go - dt < 0.5 && k.go >= 0.5) { Sfx.play('ifSniff', 1.4); FX.word('Ah... AAH...', IFR.seat * T - 60, IFR.y(29), '#dff6ff', 30); } if (k.go > 1.7) { st.win = 0.01; Sfx.play('ifChoo'); Sfx.play('roundWin'); fxShake(1); Cam.punch(0.1); FX.word('CHOO!!', IFR.seat * T - 90, IFR.y(26), '#ffffff', 56); for (let i = 0; i < 20; i++) FX.dust(k.x + 60 + Math.random() * 100, k.y - Math.random() * 90, -1, 2, IFR.dust); if (!G.manual) st.slowT = 0.7; } } return;
    }
    st.win += dt; const u = Math.min(1, st.win / 3.6), e = 1 - (1 - u) ** 2; k.x = (IFR.kettle + (286.5 - IFR.kettle) * Math.min(1, u * 5) - Math.max(0, u - 0.56) ** 2 * 38) * T; k.y = IFR.y(12) - e * 46 * T; k.a = Math.sin(st.win * 2.2) * 0.3 * Math.min(1, st.win); ps.forEach((p, i) => { if (!p.alive) return; this.sit(st, p, i); }); if (Math.random() < dt * 40) FX.glint(k.x + (Math.random() - 0.5) * 70, k.y - 20 + Math.random() * 60, '#dff8ff', 8); if (st.win > 1 && !st.sky) { st.sky = true; Sfx.play('vikingCheer'); HUD.chapter('SKOL!', 'The feast is saved'); } if (st.win > 4.4 && !st.over) { st.over = true; G.slow = 1; levelClear(); } void g;
  },
  sit(st, p, i) { const k = st.ket, a = k.a || 0, dx = i ? 19 : -19, dy = -74; p.x = k.x + dx * Math.cos(a) - dy * Math.sin(a) - p.w / 2; p.y = k.y + dx * Math.sin(a) + dy * Math.cos(a) - 8; p.vx = 0; p.vy = 0; p.grounded = true; p.stun = 0.05; p.jumping = false; p.pendingJump = false; p.safeT = G.time + 1; },

  mood(st, dt) {
    for (const p of G.players) if (p.alive && (st.air[p.id] || st.win || st.ket.in[p.id])) p.stun = 0; // (flying is not being dizzy)
    const ps = G.players, g = st.gi, pt = st.part; ps.forEach((p, k) => { p.pose = null; p.hands = null; if (st.air[k]) p.pose = 'cheer'; else if (k === 1 && st.up > 0.3) p.pose = this.overhead(st) ? 'carry' : 'push'; else if (st.win || st.ket.in[k]) p.pose = 'cheer'; if (p.pose) p._poseT = undefined; p.mood = st.win ? 'happy' : st.air[k] ? 'wow' : st.ice[k] > 0 ? 'dizzy' : k === 1 && st.up > 0.3 ? 'fierce' : st.vol.on || st.vol.horn || st.ram.on || g.mode === 'aim' || g.mode === 'inhale' || st.face.tickle ? 'scared' : null; });
    const c = Cam.cfg, live = ps.filter(p => p.alive); let z = 1.22, y = 0.62, look = 80; Cam.lead = null; if (!live.length) return; const mx = live.reduce((a, p) => a + p.x, 0) / live.length, h = live.reduce((a, p) => a + this.hOf(p), 0) / live.length, gap = Math.abs(live[0].y - live[live.length - 1].y);
    // one is up on the wall and the other fell off it: the picture pulls back far enough for both
    c.min += ((pt === 2 ? clamp(H / (gap + 170), 0.54, 0.7) : 0.7) - c.min) * Math.min(1, dt * 3);
    if (st.win) { z = st.win > 1 ? 1.24 : 0.9; y = 0.52; Cam.lead = { x: st.ket.x - 60, y: st.ket.y - 150 }; } else if (st.air[0] || st.air[1]) { const a = st.air[0] || st.air[1]; if (a.up > 20) { z = 0.72; y = 0.42; } else z = 0.96; } else if (pt === 2) { z = 1.02; y = 0.7; look = 0; Cam.lead = { x: 70 * T, y: live[0].y - clamp(190 - (gap - 260) * 0.5, 30, 190) }; if (h > 22 && gap < 480 || st.face.tickle) { z = 0.92; Cam.lead = { x: 72 * T, y: IFR.y(39) }; } } else if (st.ram.on) { z = 0.92; y = 0.66; look = 0; Cam.lead = { x: IFR.x0 + st.ram.d + 640, y: IFR.at(st.ram.d + 400) - 90 }; } else if (pt === 4) { z = 1; Cam.lead = { x: 136 * T, y: IFR.y(27) }; } else if (pt === 6) { z = 0.92; y = 0.56; look = 0; Cam.lead = { x: 290 * T, y: IFR.y(29) }; } else if (pt === 3 && h < 43 && mx > 120 * T) { z = 1; y = 0.4; } else if (pt === 3) { z = 1.12; look = 110; } else if (mx > 150 * T) { z = 1.05; Cam.lead = { x: 166 * T, y: IFR.y(46) }; } else if (pt === 1) { z = 1.14; look = 100; y = 0.71; }
    if (Cam.lead && !st.win && !st.ram.on && live.some(p => Math.abs(p.x - Cam.lead.x) > 900)) Cam.lead = null;   // (someone is still far behind: the picture stays with the two of them)
    c.zoom += (z - c.zoom) * Math.min(1, dt * 1.7); c.y += (y - c.y) * Math.min(1, dt * 1.7); c.look += (look - c.look) * Math.min(1, dt * 2);
  },
  // is the danger above (or in front)?
  overhead: st => st.vol.on > 0 || st.vol.horn > 0 || (st.part === 2 && st.balls.every(b => Math.abs(b.y - G.players[1].y) > 60)) || st.gi.mode === 'aim' || st.gi.mode === 'fall',
};

/* ---------- what they are told (how it all looks: js/levels/world34/fortress-draw.js) ---------- */
Object.assign(MODES.icefort, {
  hud() {
    const st = G.mst, [pip, bo] = G.players, v = st.vol, g = st.gi, h = st.hand; HUD.count(0, c => PICKUP_ART.rune(c, 0), Pickups.got, Pickups.total); if (G.mode !== 'play' || st.win) return; const near = (p, x, y, r) => p.alive && Math.hypot(p.x + 11 - x, p.y + 13 - y) < r;
    const q = pip.alive && st.axeT <= 0 ? this.aim(st, pip) : null; if (q) HUD.prompt(0, 'act', { step: 'Make a step', knot: 'Cut the rope', nose: 'Tickle its nose', bow: 'Throw', brute: 'Throw', tie: 'Cut the rope', door: 'Open the gate', chain: 'Cut the chain' }[q.k]);
    if (bo.alive) { if ((v.horn > 0.2 || v.on > 0) && st.up < 0.3 && !this.cover(bo) || g.mode === 'inhale' && st.up < 0.3) HUD.prompt(1, 'act', 'Hold the shield up'); else { for (const b of st.blocks) if (b.hp > 0 && near(bo, (b.x + b.w / 2) * T, IFR.y(b.h + 0.6), 105)) HUD.prompt(1, 'act', 'Bash'); if (!st.ram.on && !st.ram.done && st.deck.on[1]) HUD.prompt(1, 'act', st.deck.on[0] ? 'Bash the brake' : 'Wait for Pip'); if (g.mode === 'rest' && h.on[0] && near(bo, h.x + h.w / 2, h.y + 20, 130)) HUD.prompt(1, 'act', 'Bash his thumb'); } }
    const both = (m, a, b, dy = 34) => G.players.forEach((p, k) => { if (p.alive && !m.on[k]) HUD.point(m.x + (k ? b : a), m.y - dy, { id: k }); }), any = f => G.players.some(p => p.alive && f(p.x / T, this.hOf(p)));
    if (st.part === 2 && !st.liftGo && any((x, y) => y > 9.6 && y < 13)) G.players.forEach((p, k) => { if (p.alive && !st.lift.on[k] && this.hOf(p) > 9) HUD.point(st.lift.x + (k ? 112 : 46), st.lift.y - 34, { id: k }); });
    // whoever gets no further on the wall for a while is shown the next foothold
    if (st.part === 2) G.players.forEach((p, k) => { const y = this.hOf(p), i = y < 9 ? 0 : y > 20.4 && y < 29 ? 3 : -1; if (!p.alive || i < 0 || !(st.lag && st.lag[k] > 7)) return; const s = st.steps.slice(i, i + 3).find(s => s.sh > y + 0.6); if (s) HUD.point(s.x + 36, s.y - 40, { id: k }); else HUD.point((i ? 67 : 64.6) * T, IFR.y(i ? 30 : 10) - 40, { id: k }); });
    if (st.part === 4 && !st.air[0] && !st.air[1] && !(st.blocks.find(b => b.kind === 'stone').hp > 0) && st.cat.tied) both(st.spoon, 36, 84); if (!st.ram.on && !st.ram.done && any((x, y) => x > 152 && y > 41)) both(st.deck, 56, 130); if (g.mode === 'rest' && !h.on[0] && pip.alive) HUD.point(h.x + h.w / 2, h.y - 30, { id: 0 }); if (g.mode === 'rest' && h.on[0] && bo.alive && !near(bo, h.x + h.w / 2, h.y + 20, 130)) HUD.point(h.x + (bo.x < h.x ? -14 : h.w + 14), h.y - 20, { id: 1 }); if (st.ket.show && st.ket.t > 0.9) G.players.forEach((p, k) => { if (p.alive && !st.ket.in[k]) HUD.point(st.ket.x + (k ? 18 : -18), st.ket.y - 100, { id: k }); });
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
