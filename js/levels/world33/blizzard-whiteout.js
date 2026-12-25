/* Pip & Bo - 33-3 Blizzard Whiteout (rebuilt Dec 2026): the storm beacon in the valley has gone out, and the way there is
   over the mountain. One long trip, one job each all the way:
     Pip has the FLARES: action throws one (it aims itself at what is near). Light in the storm, melts icicles, lures what
     swims under the ice, blinds what lives in the cave, lights lamps.
     Bo has the PICK: action swings it. Breaks blue ice; holding jump against blue ice on a cliff climbs it.
     They are roped together: whoever is up on a ledge has the other on the rope (hold jump under the ledge).
   1 Base Camp         a brazier, a wall of ice, a curtain of icicles.
   2 The Ice Cliff     three pitches: Bo climbs, Pip melts what hangs in the way and shoots the falling snow to bits.
   3 The Frozen Lake   a narwhal hunts under the ice. It strikes at whoever stands still, unless there is a flare to chase.
   4 The Yeti's Cave   blind it with a flare, then break the two ice pillars that hold up its roof.
   5 The Sled Run      its roar wakes the whole mountain: down 4 km of slope with the avalanche (and the yeti on it) behind.
                       One jump press hops, both together leap; the pick smashes ice, the flare melts icicles.
   6 Storm Station     the worst of the whiteout. Light the trail lamps, thaw the lift, free the beacon, light it, and the
                       storm is over.
   How it is drawn: blizzard-draw.js (snow-land, snow-things, snow-places, snow-beasts and blizzard-art beside it). Computer
   partner: js/cpu/levels/world33/blizzard-whiteout.js. */
'use strict';

const BZ = {
  faces: [[37, 60, 54], [46, 54, 48], [55, 48, 42]],        // cliff faces: column, foot row, top row
  lake: [63, 112], ridges: [78, 97],
  cave: [123, 158], yeti: 151.5 * T, pillars: [133.5 * T, 143 * T],
  sledX: 164.5 * T, x0: 169 * T, y0: 42 * T, len: 19020,
  gaps: [[1300, 1410], [3100, 3220], [5300, 5540, 1], [7600, 7720], [9900, 10010], [11600, 11850, 1], [13290, 13400], [15100, 15340, 1], [17150, 17770, 2]],
  bars: [2300, 6300, 9300, 11080, 15900], curts: [4000, 7000, 10600, 14400], stops: [0, 4650, 8250, 12450, 16250],
  tunnel: [8700, 12150], pond: [12750, 13950], ramp: [16790, 17150],
};
// the slope's height every 10 px, from its steepness along the way
BZ.H = (() => {
  const A = [0], sm = (d, a, b) => { const u = clamp((d - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); }; let y = 0;
  for (let i = 1; i <= BZ.len / 10; i++) {
    const d = i * 10; let s = 0.2 + 0.07 * Math.sin(d / 700) + 0.05 * Math.sin(d / 260 + 1); s *= sm(d, 0, 500);
    s += (0.17 - s) * sm(d, 8500, 8800) * (1 - sm(d, 12100, 12400)); s += (0.012 - s) * sm(d, 12600, 12800) * (1 - sm(d, 13900, 14100));
    s += (-0.34 - s) * sm(d, 16700, 16900) * (d < BZ.ramp[1] ? 1 : 0); if (d > BZ.ramp[1]) s = d < 17770 ? 0.36 : 0.2 * (1 - sm(d, 17900, 18500));
    for (const g of BZ.gaps) if (!g[2] || g[2] < 2) if (d > g[0] && d <= g[1]) s += 0.16;
    y += s * 10; A.push(y);
  }
  const end = Math.ceil(y / T) * T, k = end - y; for (let i = 0; i < A.length; i++) A[i] += k * sm(i, 0, A.length); BZ.drop = Math.round(end / T); return A;
})();
BZ.gx = BZ.x0 / T + BZ.len / T;          // the station's first column and its ground row
BZ.gy = 42 + BZ.drop;
BZ.at = d => { const i = clamp(d / 10, 0, BZ.H.length - 1.001), k = Math.floor(i); return BZ.y0 + (d < 0 ? 0 : BZ.H[k] + (BZ.H[k + 1] - BZ.H[k]) * (i - k)); };
BZ.gapAt = d => BZ.gaps.find(g => d > g[0] && d < g[1]) || null;

const BZ_LAND = Land.make(BZ.gx + 62, BZ.gy + 9, m => {
  const S = BZ.gx, G0 = BZ.gy;
  // 1 and 2: the camp and the cliff's three steps
  m.ground(0, 1, 52); m.ground(2, 36, 60); m.ground(37, 45, 54); m.ground(46, 54, 48); m.ground(55, 62, 42);
  m.put(5, 59, '1'); m.put(8, 59, '2');
  // 3 the lake
  m.ground(63, 112, 50); m.fill(63, 42, 50, 1, '%');
  // 4 the cave
  m.ground(113, 168, 42); m.fill(122, 18, 38, 10); m.fill(122, 28, 2, 7); m.fill(156, 28, 4, 8); m.wall(122, 28, 38, 14, 'y');
  // (the mountain it is in goes on above it, in steps)
  for (const [x, y, w, h] of [[130, 15, 26, 3], [133, 11, 20, 4], [137, 7, 11, 4], [140, 5, 5, 2]]) m.fill(x, y, w, h);
  m.fill(118, 41, 4, 1);
  // 6 the station
  m.ground(S - 3, S + 61, G0); m.clear(S + 11, G0, 2, 9); m.clear(S + 19, G0, 2, 9);
  m.fill(S + 28, G0 - 12, 2, 8, '%'); m.fill(S + 35, G0 - 12, 27, 12, '%');
  m.put(S + 53, G0 - 13, 'E');
});

// the snow gear: fur hoods, goggles pushed up, coils of rope. Pip's hood is moss green, Bo's a deep violet
defineOutfit('w33snow', {
  pip: [['w33mitts', { col: '#4f7f3f' }], ['w33rope', {}], ['hood', { col: '#5d9148', fur: '#fff6e4' }], ['goggles', { up: true, frame: '#5b3a24', lens: '#ffd873', strap: '#7a4f2c' }]],
  bo: [['backpack', { col: '#58a88a', roll: '#f2e6c8' }], ['w33mitts', { col: '#5a4a9c' }], ['w33rope', { col: '#9ee6c8' }], ['hood', { col: '#6a57b4', fur: '#eef4ff' }], ['goggles', { up: true, frame: '#2b2840', lens: '#9ff0ff', strap: '#2b2840' }]],
});

Object.assign(Sfx.extra, {
  bzFlare() { this.noise(0.16, { f: 900, to: 2600, vol: 0.09 }); this.tone(300, 0.2, 'sawtooth', 0.03, 900); },
  bzStick() { this.noise(0.4, { f: 2600, to: 1500, vol: 0.035 }); },
  bzPick(p) { this.tone(1500 * (p || 1), 0.05, 'square', 0.022, 700); this.noise(0.08, { f: 3400, to: 1200, vol: 0.08 }); },
  bzTink() { this.tone(2100, 0.12, 'triangle', 0.05, 1700); },
  bzBreak() { this.noise(0.35, { f: 3600, to: 600, vol: 0.13 }); for (let i = 0; i < 4; i++) this.tone(1400 + i * 420, 0.1, 'triangle', 0.03, 700, i * 0.04); },
  bzMelt() { this.noise(0.5, { f: 2000, to: 700, vol: 0.07 }); },
  bzRoar(p) { const k = p || 1; this.tone(150 * k, 0.9, 'sawtooth', 0.075, 58 * k); this.tone(96 * k, 0.9, 'square', 0.04, 44 * k); this.noise(0.9, { f: 700 * k, to: 200, vol: 0.13 }); },
  bzRumble() { this.noise(0.6, { f: 170, to: 80, vol: 0.12 }); this.tone(46, 0.5, 'sine', 0.06, 36); },
  bzCrack() { this.noise(0.1, { f: 1800, to: 700, vol: 0.09 }); this.tone(320, 0.18, 'square', 0.025, 90); },
  bzWhale() { this.tone(420, 0.5, 'sine', 0.05, 780); this.tone(840, 0.4, 'sine', 0.02, 520, 0.12); },
  bzBeacon() { [262, 330, 392, 523, 659, 784].forEach((f, i) => this.tone(f, 0.9, 'triangle', 0.05, null, i * 0.09)); this.noise(0.9, { f: 500, to: 3200, vol: 0.06 }); },
  bzWind() { this.noise(1.3, { f: 420, to: 900, vol: 0.05 }); },
});

MODES.whiteout = {
  medals: { bronze: 'Light the storm beacon', goals: [{ key: 'time', gold: 170, silver: 270 }, { key: 'mallows', gold: 46, silver: 28, more: true, word: 'marshmallow' }, { key: 'falls', gold: 2, silver: 7, word: 'fall' }] },
  medalValues() { return { mallows: Pickups.got }; },
  stats() { return [['Marshmallows', Pickups.got + ' of ' + Pickups.total]]; },

  setup(st) {
    const S = BZ.gx, G0 = BZ.gy; BLIZ.rock(); BLIZ.scenes();
    Object.assign(st, {
      part: 0, fog: 0.4, fogWant: 0.4, flares: [], shotT: 0, pickT: 0, swing: 0, hits: [], ice: [], lumps: [], lumpT: 1.5, rope: [false, false], up: [null, null], white: 0, clear: 0,
      whale: { x: 90 * T, dir: -1, mode: 'swim', t: 0, d: 74 }, holes: [], still: [0, 0], was: [0, 0],
      yeti: { x: BZ.yeti, mode: 'sleep', t: 0, arm: [0, 0], look: 0, head: 0, jaw: 0, balls: [], ices: [], n: 0 }, pill: BZ.pillars.map((x, i) => ({ x, hp: 5, i, fall: 0 })),
      sled: { on: false, d: BZ.sledX - BZ.x0, v: 0, y: BZ.y0, vy: 0, a: 0, air: false, lead: 460, spin: 0, stop: 0, press: [-9, -9], armed: [false, false], duo: { g: null, on: [false, false] }, t: 0 }, av: { x: 0, on: false },
      broke: {}, gust: 0, gustT: 2.4, lift: 0, gear: false, bIce: 5, lit: 0, thawed: 0, lamps: [], shake: 0,
    });
    // ice that has to be broken ('pick') or melted ('melt'): x, y, w, h in tiles
    const ice = (kind, x, y, w, h, hp = 4, o) => { const q = Object.assign({ kind, x, y, w, h, hp, max: hp, n: st.ice.length }, o); st.ice.push(q); this.block(q, '%'); return q; };
    ice('pick', 21, 54, 2, 6, 4); ice('melt', 30, 54, 2, 6, 1); ice('melt', 46, 42, 2, 6, 1);
    for (const x of BZ.ridges) ice('pick', x, 36, 2, 6, 5);
    ice('roof', 157, 36, 2, 6, 1); ice('pick', S + 28, G0 - 4, 2, 4, 4); ice('beacon', S + 51, G0 - 15, 1, 3, 1);
    // lamps and fires for the flares: [x, y of the flame, foot, kind]
    const lamp = (x, foot, kind) => st.lamps.push({ x, y: foot - (kind === 'fire' ? 48 : 82), foot, kind, on: false, t: 0 });
    lamp(12.5 * T, 60 * T, 'fire'); lamp(41 * T, 54 * T, 'pole'); lamp(59 * T, 42 * T, 'fire'); lamp(116 * T, 42 * T, 'fire'); for (const dx of [8.6, 16.6, 24.6]) lamp((S + dx) * T, G0 * T, 'pole');
    Pools.add({ x: 63 * T, y: 42 * T + 17, w: 50 * T, h: 8 * T - 10 });
    st.plat = Movers.add({ kind: 'lift', x: (S + 30) * T + 4, y: G0 * T - 8, w: 5 * T - 8, h: 12 });
    // marshmallows, dropped along the trail
    const A = (n, x0, y0, x1, y1, up = 0) => Pickups.line('mallow', n, x0 * T, y0 * T, x1 * T, y1 * T, up);
    A(3, 15, 59, 18.6, 59, 44); A(3, 25, 59, 28, 59, 40); A(3, 39.5, 53, 43.5, 53); A(3, 49.5, 47, 53, 47); A(2, 57, 41, 58, 41); A(3, 67, 41, 72, 41, 40); A(3, 84, 41, 92, 41, 60); A(3, 102, 41, 108, 41, 40); A(3, 127, 41, 131, 41); A(2, 137, 39.2, 140, 39.2);
    const R = (n, d0, d1, up) => { for (let i = 0; i < n; i++) { const u = n > 1 ? i / (n - 1) : 0.5, d = d0 + (d1 - d0) * u; Pickups.add('mallow', BZ.x0 + d, BZ.at(d) - 34 - Math.sin(u * Math.PI) * up, { r: 24 }); } };
    R(3, 700, 860, 0); R(3, 1270, 1450, 56); R(3, 3070, 3260, 56); R(4, 5260, 5600, 150); R(3, 7570, 7760, 56); R(3, 8900, 9060, 0); R(4, 11560, 11920, 150); R(3, 13250, 13440, 56); R(4, 15060, 15400, 150); R(5, 17240, 17680, 200);
    A(1, S + 12, G0 - 3.2, S + 12, G0 - 3.2); A(1, S + 20, G0 - 3.2, S + 20, G0 - 3.2); A(3, S + 38, G0 - 13, S + 41, G0 - 13);
    this.dress(st, S, G0);
  },
  // the ice blocks are tiles while they stand
  block(q, ch) { const L = G.level; for (let j = 0; j < q.h; j++) for (let i = 0; i < q.w; i++) L.grid[q.y + j][q.x + i] = ch; },

  // ---------- small helpers
  say(st, k, secs = 9e9) { if ((st.told || (st.told = {}))[k] > G.time) return false; st.told[k] = G.time + secs; return true; },
  mid: p => [p.x + p.w / 2, p.y + p.h / 2],
  // what a flare can be meant for, right now
  targets(st) {
    const out = [], S = BZ.gx, G0 = BZ.gy, y = st.yeti;
    for (const q of st.ice) if (q.kind === 'melt' && q.hp > 0) out.push({ x: (q.x + q.w / 2) * T, y: (q.y + q.h * 0.62) * T, r: 20, ice: q });
    for (const l of st.lamps) if (!l.on) out.push({ x: l.x + (l.kind === 'pole' ? 23 : 0), y: l.y, r: 24, lamp: l });
    for (const b of st.lumps) if (!b.dead) out.push({ x: b.x, y: b.y, r: 30, lump: b });
    if (y.mode !== 'sleep' && y.mode !== 'gone' && y.mode !== 'end' && y.mode !== 'dazzle' && y.mode !== 'shield') out.push({ x: y.x - 24, y: 42 * T - 246, r: 44, yeti: y });
    if (!st.gear) out.push({ x: (S + 32.5) * T, y: (G0 - 5) * T, r: 30, gear: true, need: () => !st.ice.find(q => q.x === S + 28).hp });
    if (!st.lit) out.push({ x: (S + 46) * T, y: (G0 - 12) * T - 76, r: 40, beacon: true, need: () => st.bIce <= 0 || st.iceT > 16 });
    return out.filter(q => !q.need || q.need());
  },
  // (the yeti is big: it can be hit from further away)
  aim(st, p, reach = 470) {
    const [x, y] = this.mid(p); let b = null, bd = reach; for (const q of this.targets(st)) { const d = Math.hypot(q.x - x, q.y - y) + (q.yeti ? -60 : (q.x - x) * p.face > -50 ? 0 : 170); if (d < bd) { bd = d; b = q; } } return b;
  },
  throwFlare(st, p) {
    const [x, y] = this.mid(p), q = this.aim(st, p); let vx = p.face * 440, vy = -270; const g = 760;
    if (q) { const lead = q.lump ? 0.22 : 0, tx = q.x, ty = q.y + lead * (q.lump ? q.lump.vy : 0), t0 = clamp(Math.hypot(tx - x, ty - y) / 640, 0.16, 0.8); let t = t0; if (!q.lump) for (let k = 0; k < 9; k++) if (this.reaches(q, x + p.face * 12, y - 6, (tx - x) / (t0 + k * 0.12), (ty - y) / (t0 + k * 0.12) - g * (t0 + k * 0.12) / 2, g)) { t = t0 + k * 0.12; break; } vx = (tx - x) / t; vy = (ty - y) / t - g * t / 2; p.face = vx < 0 ? -1 : 1; }
    st.flares.push({ x: x + p.face * 12, y: y - 6, vx, vy, g, t: 9, stuck: false, a: 0, aim: q || null }); if (st.flares.length > 4) st.flares.shift();
    st.shotT = 0.55; st.kickT = 0.18; Sfx.play('bzFlare'); FX.flash(x + p.face * 18, y - 5, 20, '#ffd9a0', 0.1); FX.sparks(x + p.face * 16, y - 6, 7, '#ffb057', p.face > 0 ? -0.3 : 3.44, 0.4, 260);
  },
  // does a throw get there, or does a ledge stop it on the way? (from right below the arc has to be higher)
  reaches(q, x, y, vx, vy, g) {
    for (let i = 0; i < 110; i++) {
      vy += g / 60; x += vx / 60; y += vy / 60; if (q.ice ? x > q.ice.x * T - 8 && x < (q.ice.x + q.ice.w) * T + 8 && y > q.ice.y * T && y < (q.ice.y + q.ice.h) * T : Math.hypot(x - q.x, y - q.y) < q.r) return true;
      const ch = tile(Math.floor(x / T), Math.floor(y / T)); if (ch === '#' || ch === '%') return false;
    }
    return false;
  },
  touch(st, f) {
    for (const q of this.targets(st)) {
      const hit = q.ice ? f.x > q.ice.x * T - 8 && f.x < (q.ice.x + q.ice.w) * T + 8 && f.y > q.ice.y * T - 6 && f.y < (q.ice.y + q.ice.h) * T + 4 : Math.hypot(f.x - q.x, f.y - q.y) < q.r;
      if (!hit) continue;
      if (q.ice) this.melt(st, q.ice); else if (q.lamp) this.lightUp(st, q.lamp); else if (q.lump) { q.lump.dead = true; FX.shards(q.x, q.y, 12, ['#ffffff', '#cfe2f7', '#a9c4e8'], 300); FX.dust(q.x, q.y, 0, 8, '#ffffff'); Sfx.play('bzBreak'); FX.word('Got it!', q.x, q.y - 14, '#ffe08a', 18); }
      else if (q.yeti) this.dazzle(st); else if (q.gear) { st.gear = true; st.liftT = 0; Sfx.play('bzMelt'); FX.sparks(q.x, q.y, 24, '#ffb057'); FX.smoke(q.x, q.y, 10); FX.word('The lift thaws!', q.x, q.y - 40, '#ffe08a', 20); }
      else if (q.beacon) { if (st.bIce > 0) this.thaw(st); else this.lightBeacon(st); }
      return true;
    }
    return false;
  },
  melt(st, q) { q.hp = 0; q.gone = 1; this.block(q, '.'); const x = (q.x + q.w / 2) * T; Sfx.play('bzMelt'); Sfx.play('bzBreak'); for (let i = 0; i < q.h; i++) { GALE.splash(x, (q.y + i) * T + 10, 0.4); FX.smoke(x, (q.y + i) * T + 14, 3); } FX.shards(x, (q.y + q.h / 2) * T, 14, ['#e8f7ff', '#a9d8f5'], 220); },
  // the ice round the beacon goes: Bo's pick breaks it. If nobody does for a while, Pip's flares melt it bit by bit
  thaw(st) { st.bIce--; st.iceT = 13.5; const x = (BZ.gx + 46) * T, y = (BZ.gy - 14) * T; Sfx.play('bzMelt'); GALE.splash(x, y, 0.4); FX.smoke(x, y, 5); this.freed(st); },
  freed(st) { if (st.bIce > 0) return; Sfx.play('bzBreak'); FX.shards((BZ.gx + 46) * T, (BZ.gy - 14) * T, 40, ['#dff3ff', '#8fcaf4', '#ffffff'], 460); Cam.punch(0.05); fxShake(0.25); },
  lightUp(st, l) { l.on = true; l.t = 0; Sfx.play('coin'); Sfx.play('bzStick'); FX.sparks(l.x + (l.kind === 'pole' ? 23 : 0), l.y, 16, '#ffc06a'); FX.flash(l.x, l.y, 60, '#ffe0a0', 0.2); },
  smash(st, q, x, y) {
    q.hp--; q.hit = 0.14; hitStop(q.hp > 0 ? 0.035 : 0.08); fxShake(q.hp > 0 ? 0.08 : 0.22); Sfx.play('bzPick', 0.8 + Math.random() * 0.4); FX.shards(x, y, q.hp > 0 ? 7 : 20, ['#dff3ff', '#8fcaf4', '#ffffff'], q.hp > 0 ? 240 : 380);
    if (q.hp <= 0) { this.block(q, '.'); Sfx.play('bzBreak'); for (let i = 0; i < q.h; i++) FX.shards((q.x + q.w / 2) * T, (q.y + i + 0.5) * T, 6, ['#dff3ff', '#8fcaf4', '#4f9fe0'], 300); FX.dust((q.x + q.w / 2) * T, (q.y + q.h) * T, 0, 12, '#ffffff'); Cam.punch(0.04); FX.word('CRASH!', (q.x + q.w / 2) * T, q.y * T, '#dff3ff', 24); }
  },
  swing(st, p) {
    st.pickT = 0.32; st.swing = 0.3; const [cx, cy] = this.mid(p), fx = cx + p.face * 27, near = (x, y, r) => Math.hypot(fx - x, cy - y) < r; Sfx.play('whoosh');
    for (const q of st.ice) if (q.hp > 0 && fx > q.x * T - 6 && fx < (q.x + q.w) * T + 6 && cy > q.y * T - 12 && cy < (q.y + q.h) * T + 6) {
      if (q.kind === 'pick') return this.smash(st, q, p.face > 0 ? q.x * T : (q.x + q.w) * T, cy);
      Sfx.play('bzTink'); FX.sparks(fx, cy, 6, '#ffffff'); if (this.say(st, 'tink', 6)) FX.word(q.kind === 'melt' ? 'Needs fire!' : 'Too thick!', fx, cy - 30, '#cfeaff', 18); return;
    }
    for (const q of st.pill) if (q.hp > 0 && Math.abs(q.x - fx) < 44 && cy > 38 * T) { q.hp--; q.hit = 0.14; hitStop(0.05); fxShake(0.14); Sfx.play('bzPick'); FX.shards(fx, cy, 10, ['#dff3ff', '#8fcaf4', '#ffffff'], 300); if (q.hp <= 0) this.pillarDown(st, q); return; }
    if (st.bIce > 0 && near((BZ.gx + 46) * T, (BZ.gy - 12) * T - 30, 60)) { st.bIce--; st.iceT = 0; hitStop(0.05); Sfx.play('bzPick'); FX.shards(fx, cy - 20, 12, ['#dff3ff', '#8fcaf4', '#ffffff'], 320); this.freed(st); }
  },

  // ---------- climbing: Bo on the ice with his pick, or either of them up the rope to a friend on the ledge
  climb(st, p, dt) {
    const o = other(p), inp = p.input, k = p.id, feet = p.y + p.h; st.up[k] = null; if (!p.alive || p.stun > 0) return;
    for (const [c, foot, top] of BZ.faces) {
      const wx = c * T, ty = top * T; if (feet < ty - 2 || feet > foot * T + 4) continue;
      const gap = wx - (p.x + p.w), ropeOk = o.alive && o.y + o.h <= ty + 3 && o.x + o.w > wx - 4;
      const wall = gap < 5 && gap > -4, want = inp.jump || (inp.right && !p.grounded);
      if (k === 1 && wall && want) {
        // the pick bites: up in short hauls. A block of ice in the way stops him
        const beat = Math.sin(G.time * 13); p.jumping = false; p.x = wx - p.w - 0.5; p.vx = 0; p.vy = (inp.jump ? -(118 + 74 * beat) : 24) - PHYS.g * dt; st.up[k] = 'ice'; if (inp.jump && beat > 0.97 && !(st.biteT > G.time)) { st.biteT = G.time + 0.3; Sfx.play('bzPick', 1.2); FX.shards(wx, p.y + 2, 4, ['#dff3ff', '#ffffff'], 150); }
        if (feet < ty + 7 && inp.jump) this.over(p, wx, ty);
        return;
      }
      if (ropeOk && gap < 46 && gap > -4 && inp.jump && (!p.grounded || p.vy <= 0)) {
        p.jumping = false; p.vx = 0; p.x += clamp(wx - p.w - 6 - p.x, -130 * dt, 130 * dt); p.vy = -178 - PHYS.g * dt; st.up[k] = 'rope'; if (feet < ty + 7) this.over(p, wx, ty); return;
      }
    }
  },
  over(p, wx, ty) { if (['#', '%'].includes(tile(Math.floor(wx / T), Math.floor(ty / T) - 1))) { p.vy = 20; return; } p.y = ty - p.h - 1; p.x = wx - p.w + 6; p.vy = -190; p.vx = 170; p.jumping = false; },

  pre(dt) {
    const st = G.mst, ps = G.players, [pip, bo] = ps, S = BZ.gx; if (st.sled.on) return this.ride(st, dt); STORMCHASE.heads();
    for (const p of ps) this.climb(st, p, dt);
    // the actions
    if (pip.pendingAct) { pip.pendingAct = false; if (pip.alive && st.shotT <= 0 && pip.stun <= 0) this.throwFlare(st, pip); }
    if (bo.pendingAct) { bo.pendingAct = false; if (bo.alive && st.pickT <= 0 && bo.stun <= 0) this.swing(st, bo); }
    // the gusts at the station: crouch, or be blown back
    if (st.part === 6 && !st.lit) {
      const b = Math.min(5, st.blown || 0); st.gustT -= dt; const cyc = st.gustT < -1.7 + b * 0.14 ? (st.gustT = 3.1 + b * 0.5) : st.gustT, // (longer lulls after every fall into the pits)
        blow = cyc < 0 ? 1 : 0; if (cyc < 0.8 && cyc + dt >= 0.8) Sfx.play('bzWind'); st.gust = approach(st.gust, blow, dt * 4);
      if (st.gust > 0.3) for (const p of ps) if (p.alive && p.x > (S + 5) * T && p.x < (S + 27.4) * T && p.y > (BZ.gy - 5) * T && !(p.input.down && p.grounded)) { p.vx = Math.max(-250, p.vx - 2300 * st.gust * dt); }
      for (const p of ps) if (p.alive && p.input.down && p.grounded && st.gust > 0.05) p.vx *= 0.8;
    } else st.gust = approach(st.gust, 0, dt * 2);
    // the lift: up when both are on it, down again when nobody is
    // (it goes up with both, or with one whose partner is up there already: somebody may have fallen down again)
    for (const p of ps) if (p.alive && p.grounded && p.onMover !== st.plat && p.y + p.h - st.plat.y > 0 && p.y + p.h - st.plat.y < 12 && ((p.input.right && Math.abs(p.x + p.w - st.plat.x) < 4) || (p.input.left && Math.abs(st.plat.x + st.plat.w - p.x) < 4))) { p.y = st.plat.y - p.h - 0.5; p.x += p.input.right ? 3 : -3; } // (one step up, no jump needed)
    const m = st.plat, up = (BZ.gy - 12) * T, dn = BZ.gy * T - 8; if (st.gear) { const over = (p, k) => m.on[k] || (p.alive && p.x + p.w > m.x + 4 && p.x < m.x + m.w - 4 && p.y + p.h < m.y + 8 && p.y + p.h > m.y - 140), /* (who hops about on it, or stands on the other's head, is aboard too) */ both = ps.some((p, k) => m.on[k]) && ps.every((p, k) => over(p, k) || (p.alive && p.y + p.h < up + 40)), none = !m.on[0] && !m.on[1], low = ps.some((p, k) => !m.on[k] && (!p.alive || p.y > up + 40)); const v = both ? -120 : (none || m.y > up + 1) && low && !ps.some(p => p.alive && p.x > m.x - 20 && p.x < m.x + m.w && p.y > m.y) ? 150 : 0; Movers.to(m, m.x, clamp(m.y + v * dt, up, dn)); st.liftV = v; }
  },

  // ---------- 3 the narwhal
  whaleStep(st, dt) {
    const w = st.whale, ps = G.players, L = G.level, x0 = BZ.lake[0] * T, x1 = (BZ.lake[1] + 1) * T, on = p => p.alive && p.x + p.w > x0 && p.x < x1 && p.y > 34 * T;
    ps.forEach((p, k) => { st.still[k] = on(p) && Math.abs(p.x - st.was[k]) < 34 ? st.still[k] + dt : 0; if (!on(p) || Math.abs(p.x - st.was[k]) >= 34) st.was[k] = p.x; });
    for (const h of st.holes) { h.t -= dt; const free = !ps.some(p => p.alive && p.x + p.w > h.c * T - 2 && p.x < (h.c + 1) * T + 2 && p.y + p.h > 42 * T - 3); if (h.t <= 0 && free) { L.grid[42][h.c] = '%'; h.done = true; } } st.holes = st.holes.filter(h => !h.done);
    if (!ps.some(p => p.alive && p.x > 58 * T && p.x < 118 * T)) { w.x += w.dir * 60 * dt; if (w.x < x0 + 160) w.dir = 1; if (w.x > x1 - 160) w.dir = -1; w.mode = 'swim'; w.t = 0; return; }
    const lure = st.flares.filter(f => f.stuck && f.x > x0 && f.x < x1 && Math.abs(f.y - 42 * T) < 14 && f.t > 0.4).sort((a, b) => Math.abs(a.x - w.x) - Math.abs(b.x - w.x))[0];
    let prey = null; ps.forEach((p, k) => { if (on(p) && (!prey || st.still[k] > prey.s + 0.4)) prey = { x: p.x + p.w / 2, s: st.still[k], p }; });
    w.t += dt;
    if (w.mode === 'swim') {
      const tx = lure ? lure.x : prey ? prey.x : (x0 + x1) / 2, dx = tx - w.x, v = clamp(dx * 2.4, -300, 300); w.x = clamp(w.x + v * dt, x0 + 40, x1 - 40); if (Math.abs(v) > 30) w.dir = v < 0 ? -1 : 1; w.lure = !!lure; w.d += (74 - w.d) * Math.min(1, dt * 3);
      if (w.t > 0.9 && Math.abs(dx) < 34 && (lure || (prey && prey.s > 0.55))) { w.mode = 'tell'; w.t = 0; w.hx = w.x; Sfx.play('bzCrack'); if (this.say(st, 'whale')) Sfx.play('bzWhale'); }
    } else if (w.mode === 'tell') {
      w.d += (104 - w.d) * Math.min(1, dt * 5); w.x += (w.hx - w.x) * Math.min(1, dt * 6); if (Math.random() < dt * 9) { FX.dust(w.hx + (Math.random() - 0.5) * 70, 42 * T, 0, 1, '#ffffff'); }
      if (w.t > 0.62 && !w.c2) { w.c2 = true; Sfx.play('bzCrack'); fxShake(0.08); }
      if (w.t > 1.05) { // up through the ice
        w.mode = 'strike'; w.t = 0; w.c2 = false; const c = Math.floor(w.hx / T); for (let i = -1; i <= 1; i++) if (c + i >= BZ.lake[0] && c + i <= BZ.lake[1] && L.grid[42][c + i] === '%') { L.grid[42][c + i] = '.'; st.holes.push({ c: c + i, t: 3.4 }); }
        Sfx.play('bzBreak'); Sfx.play('bzWhale'); fxShake(0.3); Cam.kick(0, -9); FX.shards(w.hx, 42 * T, 22, ['#ffffff', '#cfe8fb', '#8fcaf4'], 460); Pools.splash(w.hx, Pools.list[0], 1.8);
        for (const p of ps) if (p.alive && Math.abs(p.x + p.w / 2 - w.hx) < 46 && p.y + p.h > 42 * T - 96) { p.vy = -640; p.vx = p.x + p.w / 2 < w.hx ? -230 : 230; p.jumping = false; p.stun = 0.35; FX.hit(p.x + p.w / 2, p.y + p.h, { k: 1.2, col: '#dff3ff' }); FX.word('Boing!', p.x, p.y - 24, '#dff3ff', 22); hitStop(0.06); }
        for (const f of st.flares) if (f.stuck && Math.abs(f.x - w.hx) < 50) f.t = Math.min(f.t, 0.35);
      }
    } else if (w.mode === 'strike') { w.d = 104 - Math.sin(clamp(w.t / 0.75, 0, 1) * Math.PI) * 118; if (w.t > 0.8) { w.mode = 'swim'; w.t = -0.5; w.d = 104; } }
  },

  // ---------- 4 the yeti
  dazzle(st) { const y = st.yeti; y.mode = 'dazzle'; y.t = 0; y.n++; hitStop(0.08); Lumen.flash('#ffe2b0', 0.6); FX.flash(y.x - 30, 42 * T - 246, 120, '#fff0c8', 0.35); FX.sparks(y.x - 30, 42 * T - 246, 30, '#ffc06a'); Sfx.play('bzRoar', 1.7); FX.word('AAARGH!', y.x - 30, 42 * T - 320, '#ffe08a', 28); },
  pillarDown(st, q) { q.fall = 0.01; Sfx.play('bzBreak'); Sfx.play('bzRumble'); fxShake(0.45); Cam.punch(0.05); FX.shards(q.x, 40 * T, 44, ['#dff3ff', '#8fcaf4', '#4f9fe0', '#ffffff'], 520); FX.dust(q.x, 42 * T, 0, 20, '#ffffff'); if (st.pill.every(z => z.hp <= 0)) { st.yeti.mode = 'end'; st.yeti.t = 0; st.yeti.balls = []; } else FX.word('One more!', q.x, 37 * T, '#dff3ff', 26); },
  yetiStep(st, dt) {
    const y = st.yeti, ps = G.players, gy = 42 * T, live = ps.filter(p => p.alive); y.t += dt; st.pill.forEach(q => { if (q.fall) q.fall += dt; q.hit = Math.max(0, (q.hit || 0) - dt); });
    if (!st.sled.on) Cam.lead = ['idle', 'throw', 'stomp', 'dazzle', 'shield'].includes(y.mode) && live.some(p => p.x > 124 * T) ? { x: y.x + 50, y: gy - 250 } : null;
    // the picture stays in the cave, but whoever is still outside its mouth stays in it too
    if (['wake', 'idle', 'throw', 'stomp', 'dazzle', 'shield', 'end'].includes(y.mode) && !y.woke) {
      const out = live.some(p => p.x < 121.6 * T); if (out) Cam.lead = null;
      st.boxL += clamp((out ? 106 : 120.4) * T - st.boxL, -900 * dt, 620 * dt); Cam.lock({ x: st.boxL, y: 25.6 * T, w: 160.8 * T - st.boxL, h: 18.4 * T });
    }
    const near = live.length ? live.reduce((a, b) => (a.x > b.x ? a : b)) : ps[0], look = v => { y.look += (v - y.look) * Math.min(1, dt * 6); }, arm = (a, b, k = 9) => { y.arm[0] += (a - y.arm[0]) * Math.min(1, dt * k); y.arm[1] += (b - y.arm[1]) * Math.min(1, dt * k); };
    // what it has thrown and what falls from the roof
    for (const b of y.balls) { b.vy += 620 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.a += dt * 7; const hit = live.find(p => Math.hypot(p.x + p.w / 2 - b.x, p.y + p.h / 2 - b.y) < 30); if (hit || b.y > gy - 14 || b.x < 124 * T) { b.done = true; FX.shards(b.x, b.y, 14, ['#ffffff', '#cfe2f7'], 300); FX.dust(b.x, b.y, 0, 10, '#ffffff'); Sfx.play('stomp'); if (hit) this.bump(hit, b.vx < 0 ? -1 : 1, 330); } } y.balls = y.balls.filter(b => !b.done);
    for (const s of y.ices) { s.t += dt; if (s.t > 0.75) { s.v += 1500 * dt; s.y += s.v * dt; const hit = live.find(p => Math.abs(p.x + p.w / 2 - s.x) < 20 && Math.abs(p.y - s.y) < 34); if (hit || s.y > gy - 10) { s.done = true; FX.shards(s.x, Math.min(s.y, gy), 10, ['#dff3ff', '#8fcaf4', '#ffffff'], 280); Sfx.play('bzPick'); if (hit) this.bump(hit, hit.x < s.x ? -1 : 1, 230); } } else if (Math.random() < dt * 20) FX.dust(s.x, 28 * T + 6, 0, 1, '#ffffff'); } y.ices = y.ices.filter(s => !s.done);
    if (y.mode === 'sleep') { y.head = Math.sin(G.time * 1.6) * 2; arm(0.15, -0.15); y.jaw = 0; if (live.some(p => p.x > 127 * T)) { y.mode = 'wake'; y.t = 0; Cam.show(125 * T, 25.6 * T, 35.8 * T, 18.4 * T, 1.9); st.boxL = Math.min(Cam.view().x, 120.4 * T); Sfx.play('bzRoar', 1.3); } return; }
    if (y.mode === 'wake') { look(-1); arm(y.t > 0.5 ? 2.5 : 0.3, y.t > 0.5 ? -2.5 : -0.3); y.jaw = y.t > 0.6 && y.t < 1.7 ? 1 : 0; if (y.t > 0.62 && !y.roared) { y.roared = true; Sfx.play('bzRoar'); fxShake(0.4); HUD.chapter('The Yeti’s Cave', 'Dazzle it, then break the ice pillars'); } if (y.t > 1.9) { y.mode = 'idle'; y.t = 0; } return; }
    // too close: a sweep of its arm
    if (!['dazzle', 'end', 'gone'].includes(y.mode)) { const c = live.find(p => p.x + p.w > y.x - (st.pill[1].hp > 0 ? 292 : 150)); y.close = c ? (y.close || 0) + dt : 0; if (y.close > 0.5) { y.close = -0.8; y.swat = 0.5; for (const p of live) if (p.x + p.w > y.x - 310) this.bump(p, -1, 470); fxShake(0.3); Sfx.play('whoosh'); Sfx.play('bzRoar', 1.5); FX.dust(y.x - 150, gy, -1, 14, '#ffffff'); } }
    y.swat = Math.max(0, (y.swat || 0) - dt);
    if (y.mode === 'idle') { look(-1); arm(0.35 + Math.sin(G.time * 3) * 0.08, -0.35); y.jaw = 0; if (y.t > (y.n ? 0.8 : 1.3)) { y.mode = (y.k = (y.k || 0) + 1) % 3 ? 'throw' : 'stomp'; y.t = 0; y.shot = false; } }
    else if (y.mode === 'throw') { // scoops snow, swings back, lets go
      arm(y.t < 0.45 ? 0.6 : y.t < 0.95 ? 3.1 : 1.1, -0.5, y.t > 0.95 ? 22 : 8); if (y.t > 1 && !y.shot) { y.shot = true; const p = live[Math.floor(G.time * 7) % Math.max(1, live.length)] || near, x = y.x - 96, h = gy - 268, t = clamp(Math.abs(p.x - x) / 420, 0.55, 1.15); y.balls.push({ x, y: h, vx: (p.x + p.w / 2 - x) / t, vy: (p.y + 10 - h) / t - 310 * t, a: 0 }); Sfx.play('whoosh'); } if (y.t > 1.45) { y.mode = 'idle'; y.t = 0; } }
    else if (y.mode === 'stomp') { arm(y.t < 0.7 ? 2.4 : 0.2, y.t < 0.7 ? -2.4 : -0.2, 12); y.lift = y.t < 0.7 ? Math.sin(y.t / 0.7 * 1.57) * 26 : 0; if (y.t > 0.7 && !y.shot) { y.shot = true; fxShake(0.42); Cam.kick(0, 9); Sfx.play('stomp'); Sfx.play('bzRumble'); FX.dust(y.x, gy, 0, 24, '#ffffff'); for (const p of live) for (const dx of [0, 84]) y.ices.push({ x: clamp(p.x + p.w / 2 + dx * (p.id ? -1 : 1), 125 * T, 155 * T), y: 28 * T + 26, v: 0, t: dx ? -0.28 : 0 }); } if (y.t > 1.7) { y.mode = 'idle'; y.t = 0; } }
    else if (y.mode === 'dazzle') { look(-0.2); y.head = Math.sin(G.time * 16) * 5; arm(2.62, -2.62, 14); y.jaw = 0.6; if (Math.random() < dt * 8) FX.sparks(y.x - 30, gy - 250, 2, '#ffc06a'); if (y.t > 4.2) { y.mode = 'shield'; y.t = 0; y.head = 0; } }
    else if (y.mode === 'shield') { look(-0.6); arm(2.35, -0.3, 8); y.jaw = 0.2; if (y.t > 1.9) { y.mode = 'idle'; y.t = 0.4; } }
    else if (y.mode === 'end') { // the roof comes in
      arm(2.9, -2.9, 12); look(0); y.jaw = 1; y.lift = 0; if (y.t < 1.5) { if (Math.random() < dt * 26) { const x = (126 + Math.random() * 30) * T; FX.shards(x, 28 * T + 8, 3, ['#dff3ff', '#8fcaf4', '#ffffff'], 120); fxShake(0.12); } if (!y.show) { y.show = true; { const x = clamp(Math.min(...live.map(p => p.x)) / T - 3, 121, 139); Cam.show(x * T, 25.6 * T, (161 - x) * T, 18.4 * T, 2.4); } /* (the two of them stay in the picture) */ Sfx.play('bzRumble'); } }
      if (y.t > 1.5 && !y.buried) { y.buried = true; Sfx.play('bzBreak'); Sfx.play('bzRumble'); fxShake(0.7); Lumen.flash('#e8f4ff', 0.5); for (let i = 0; i < 9; i++) FX.shards(y.x - 110 + i * 28, 33 * T, 12, ['#dff3ff', '#8fcaf4', '#ffffff'], 520); FX.dust(y.x, gy, 0, 40, '#ffffff'); const q = st.ice.find(z => z.kind === 'roof'); q.hp = 0; this.block(q, '.'); FX.word('CRRRASH!', y.x, 33 * T, '#ffffff', 40); }
      if (y.t > 2.7 && !y.woke) { y.woke = true; Sfx.play('bzRoar', 0.8); fxShake(0.5); HUD.chapter('Avalanche!', 'Get on the sled'); Cam.lock(null); st.av.on = true; st.av.x = 116 * T; st.av.t = 0; }
      if (y.t > 3.4) y.mode = 'gone'; }
  },
  bump(p, dir, v) { if (p.stun > 0 || (p.safeT || 0) > G.time) return; p.vx = dir * v; p.vy = -300; p.jumping = false; p.knockT = 0.3; p.stun = 0.55; p.safeT = G.time + 1.1; FX.hit(p.x + p.w / 2, p.y + p.h / 2, { k: 1.1, col: '#ffffff' }); hitStop(0.05); Sfx.play('bonk'); },

  // ---------- 5 the sled
  board(st) { const q = st.sled; q.on = true; q.v = 60; q.t = 0; q.d = BZ.sledX - BZ.x0; q.air = false; q.lead = 520; q.cp = 0; Object.assign(Cam.cfg, { zoom: 0.98, min: 0.8, look: 0, y: 0.56, leash: false }); Cam.lock(null); HUD.chapter('The Sled Run', 'Jump alone to hop, together to leap'); Sfx.play('go'); FX.dust(BZ.sledX, BZ.y0, -1, 14, '#ffffff'); },
  ride(st, dt) {
    const q = st.sled, ps = G.players; st.press = st.press || [0, 0];
    // (in front of a wide hole and on the ramp a press counts from the moment the picture asks for it: the first one waits for the second)
    const ready = (p, k) => { Sfx.play('tick'); FX.word('Ready!', p.x + p.w / 2, p.y - 26, PCOL[k], 17); }, wide = BZ.gaps.find(g => g[2] === 1 && g[1] > q.d && g[0] - q.d < 310); if (!wide || q.duo.g !== wide) q.duo = { g: wide || null, on: [false, false] };
    ps.forEach((p, k) => { if (p.pendingJump) { q.press[k] = q.seen = q.t; p.pendingJump = false; if (wide && !q.duo.on[k]) { q.duo.on[k] = true; if (!q.duo.on[1 - k]) ready(p, k); } if (q.d > BZ.ramp[0] - 300 && q.d < BZ.ramp[1] && !q.armed[k]) { q.armed[k] = true; ready(p, k); } } });
    if (ps[0].pendingAct) { ps[0].pendingAct = false; if (st.shotT <= 0 && q.stop <= 0) { st.shotT = 0.5; st.kickT = 0.18; st.flares.push({ run: q.d + 40, x: 0, y: 0, a: 0, t: 1.0, v: q.v + 760, h: 30 + Math.max(0, BZ.at(q.d) - q.y) * 0.5 }); Sfx.play('bzFlare'); } }
    if (ps[1].pendingAct) { ps[1].pendingAct = false; if (st.pickT <= 0) { st.pickT = 0.36; st.swing = 0.34; q.pick = 0.3; Sfx.play('whoosh'); } }
    // (they sit: the usual running and jumping is switched off, their places come in step)
    for (const p of ps) { p.stun = 0.02; p.vx = 0; p.vy = 0; p.jumpBuf = 0; }
  },
  sledStep(st, dt) {
    const q = st.sled, ps = G.players, X0 = BZ.x0; q.t += dt; q.pick = Math.max(0, (q.pick || 0) - dt); q.hop = Math.max(0, (q.hop || 0) - dt);
    if (q.stop > 0) { // swallowed or dropped: a moment of white, then off again from the last flag
      q.stop -= dt; st.white = approach(st.white, 1, dt * 5); if (q.stop <= 0) { const cp = BZ.stops[q.cp]; Object.assign(q, { d: Math.max(cp, BZ.sledX - X0), v: 330, air: false, vy: 0, lead: 470, spin: 0, armed: [false, false], press: [-9, -9] }); q.y = BZ.at(q.d); for (const d of [...BZ.bars, ...BZ.curts]) if (d > cp) delete st.broke[d]; st.flares = []; this.seat(st); Cam.settle(); G.particles.length = 0; }
      if (q.dead) { q.y += 300 * dt; } this.seat(st); return;
    }
    st.white = approach(st.white, 0, dt * 2.4);
    const end = BZ.len, top = q.d < 700 ? 330 + q.d * 0.25 : q.d < 8000 ? 500 : 545, slow = q.d > end - 620;
    q.v += clamp((slow ? 60 + Math.max(0, end + 40 - q.d) * 0.62 : top) - q.v, -900 * dt, (q.d < 700 ? 300 : 210) * dt); q.spin = Math.max(0, q.spin - dt);
    const d0 = q.d; q.d += q.v * dt; const gap = BZ.gapAt(q.d), gy = BZ.at(q.d), sl = (BZ.at(q.d + 6) - BZ.at(q.d - 6)) / 12;
    // hops: one press is a small one, a second within a blink makes it a leap
    // (whoever has missed three times since the last flag is helped: it hops by itself, but not for a sled where nobody plays)
    const kind = (q.tries || 0) > 2 && q.t - (q.seen === undefined ? -99 : q.seen) < 14, help = kind && gap && !q.air && gap[2] !== 2;
    const wide = q.duo.g, fresh = help ? (gap[2] ? [0, 1] : [0]) : wide ? (q.duo.on[0] && q.duo.on[1] && wide[0] - q.d < 200 ? [0, 1] : []) : [0, 1].filter(k => q.t - q.press[k] < 0.24 + Math.min(3, q.tries || 0) * 0.05);
    if (!q.air) {
      if (q.d >= BZ.ramp[1] && d0 < BZ.ramp[1]) { const n = kind ? 2 : q.armed.filter(Boolean).length; q.air = true; q.vy = n === 2 ? -860 : n ? -500 : -220; q.v = n === 2 ? 640 : 520; q.big = n === 2; if (n === 2) { G.slow = reduceMotion ? 1 : 0.55; q.slowT = 0.9; Sfx.play('jump'); FX.word('GERONIMO!', X0 + q.d, q.y - 120, '#ffe08a', 34); Cam.punch(-0.05); } }
      else if (fresh.length && (!gap || help) && !(kind && !help && BZ.gaps.some(g => g[2] !== 2 && g[0] > q.d && g[0] - q.d < 340)) && // (help: no hop so early that it ends in the gap)
         !(q.d > BZ.ramp[0] - 300 && q.d < BZ.ramp[1])) { q.air = true; q.fell = 0; q.big = fresh.length === 2; q.vy = this.hop(q, q.big) + Math.min(0, sl * q.v); q.hopT = q.t; Sfx.play('jump'); FX.dust(X0 + q.d - 40, gy, -1, 8, '#ffffff'); if (q.big) { q.press = [-9, -9]; FX.word('Together!', X0 + q.d, q.y - 70, '#ffe08a', 20); } }
      else if (gap) { q.air = true; q.vy = sl * q.v * 0.5; q.fell = q.t; }
      else { q.y = gy; q.a += (Math.atan(sl) - q.a) * Math.min(1, dt * 16); if (Math.random() < dt * 60) { FX.dust(X0 + q.d - 58, gy, -1, 1, '#ffffff'); } }
    }
    if (q.air) {
      // (a press a blink after the edge still counts)
      if (q.fell && gap && gap[2] !== 2 && fresh.length && q.t - q.fell < 0.14 + Math.min(3, q.tries || 0) * 0.03) { q.fell = 0; q.big = fresh.length === 2; q.vy = q.big ? -690 : -440; q.hopT = q.t; Sfx.play('jump'); FX.dust(X0 + q.d - 40, gy, -1, 8, '#ffffff'); if (q.big) { q.press = [-9, -9]; FX.word('Together!', X0 + q.d, q.y - 70, '#ffe08a', 20); } }
      if (!q.big && q.t - q.hopT < 0.24 && fresh.length === 2) { q.big = true; q.vy = Math.min(q.vy - 250, this.hop(q, true), -640); FX.word('Together!', X0 + q.d, q.y - 70, '#ffe08a', 20); q.press = [-9, -9]; }
      q.vy += 1400 * dt; q.y += q.vy * dt; q.a += (clamp(q.vy / q.v, -0.5, 0.7) * 0.7 - q.a) * Math.min(1, dt * 5);
      if (q.slowT > 0) { q.slowT -= dt; if (q.slowT <= 0) G.slow = 1; }
      if (q.y >= gy && !gap) {
        if (q.y - gy > 34 && BZ.gapAt(d0 - 2) || (BZ.gapAt(d0) && q.y - gy > 16)) return this.lose(st, 'gap');
        const hard = q.vy > 420; q.air = false; q.y = gy; if (q.big && q.d > 17000) { Cam.kick(0, 12); G.slow = 1; q.over = true; } FX.dust(X0 + q.d, gy, 0, hard ? 18 : 8, '#ffffff'); if (hard) { fxShake(0.26); Cam.kick(0, 7); } Sfx.play('land'); q.sq = 1; q.vy = 0; q.big = false;
      } else if (gap && q.y > gy + 90) return this.lose(st, 'gap');
    }
    q.sq = Math.max(0, (q.sq || 0) - dt * 5);
    // things in the way
    for (const d of BZ.bars) { const k = d - q.d; if (st.broke[d]) continue; if (q.pick > 0 && k < 128 && k > 0) { st.broke[d] = 1; hitStop(0.06); fxShake(0.3); Sfx.play('bzBreak'); FX.shards(X0 + d, BZ.at(d) - 50, 40, ['#dff3ff', '#8fcaf4', '#c98b4e', '#ffffff'], 620); FX.word('SMASH!', X0 + d, BZ.at(d) - 130, '#dff3ff', 28); } else if (k < 52 && k > -20) { st.broke[d] = 2; this.crash(st, d); } }
    for (const d of BZ.curts) if (!st.broke[d] && d - q.d < 50 && d - q.d > -20) { st.broke[d] = 2; this.crash(st, d); }
    // the avalanche: always a little faster than somebody who keeps crashing
    q.lead += clamp((q.d > 17770 ? 900 : 430) - q.lead, -60 * dt, 34 * dt); if (q.d > 17770) q.lead += 420 * dt; if (q.lead < 120 && q.d < 17000) return this.lose(st, 'snow');
    st.rumT = (st.rumT || 0) - dt; if (st.rumT <= 0 && q.d < 17800) { st.rumT = 0.5; Sfx.play('bzRumble'); if (q.lead < 330) fxShake(0.1); }
    if (q.cp < BZ.stops.length - 1 && q.d > BZ.stops[q.cp + 1]) { q.cp++; q.tries = 0; Sfx.play('checkpoint'); FX.word('Checkpoint', X0 + q.d, q.y - 80, '#ffe08a', 18); }
    if (q.d > BZ.tunnel[0] && this.say(st, 'tunnel')) HUD.chapter('The Blue Tunnel'); if (q.d > BZ.pond[0] && this.say(st, 'pond')) { Sfx.play('bzWhale'); }
    this.seat(st);
    if (q.d >= end - 6 || (q.d > end - 200 && q.v < 70)) { // the end: into the drift in front of the station
      q.on = false; q.done = true; G.slow = 1; const gy2 = BZ.gy * T; FX.dust(X0 + q.d + 40, gy2, 0, 30, '#ffffff'); FX.word('Phew!', X0 + q.d, gy2 - 80, '#ffffff', 24); q.y = gy2;
      ps.forEach((p, k) => { Object.assign(p, { x: (BZ.gx + 1.4 + (k ? 1.8 : 0)) * T, y: gy2 - PH - 34, vx: 90, vy: -260, stun: 0, grounded: false, pose: null }); G.safe[k] = { x: p.x, y: gy2 - PH }; }); Object.assign(Cam.cfg, { zoom: 1.42, min: 0.8, look: 90, y: 0.7, leash: true }); Cam.lead = null; st.flares = [];
    }
  },
  seat(st) { const q = st.sled, X = BZ.x0 + q.d, L = Math.min(BZ.len, q.d + 330); Cam.lead = { x: BZ.x0 + L, y: BZ.at(L) - 60 }; const c = Math.cos(q.a), s = Math.sin(q.a); G.players.forEach((p, k) => { const lx = k ? 17 : -17, ly = -24 + q.sq * 4; p.x = X + lx * c - ly * s - p.w / 2; p.y = q.y + lx * s + ly * c - p.h + (k ? 0 : -1); p.vx = q.on ? q.v : 0; p.vy = 0; p.stun = 0; p.grounded = true; p.face = 1; }); },
  crash(st, d) { const q = st.sled, X = BZ.x0 + d; q.v *= 0.42; q.lead -= 190; q.spin = 0.7; hitStop(0.09); fxShake(0.5); Sfx.play('bzBreak'); Sfx.play('bonk'); FX.boom(X, BZ.at(d) - 40, 0.8); FX.shards(X, BZ.at(d) - 50, 30, ['#dff3ff', '#8fcaf4', '#ffffff'], 480); FX.word('OUCH!', X, BZ.at(d) - 120, '#ffb0a0', 28); st.crashes = (st.crashes || 0) + 1; },
  lose(st, why) { const q = st.sled; q.stop = 0.75; q.dead = why === 'gap'; q.v = 0; q.tries = (q.tries || 0) + 1; G.falls++; G.slow = 1; q.slowT = 0; Sfx.play('die'); fxShake(0.4); FX.word(why === 'gap' ? 'Whoops!' : 'Swallowed!', BZ.x0 + q.d, q.y - 90, '#ffffff', 28); },

  // ---------- 6 the beacon
  lightBeacon(st) {
    st.lit = 0.001; hitStop(0.14); const x = (BZ.gx + 46) * T, y = (BZ.gy - 12) * T - 76; Lumen.flash('#fff0c8', 0.9); FX.boom(x, y, 1.4); FX.sparks(x, y, 60, '#ffd873', null, 0, 620); FX.ring(x, y, 260, '#fff0c8', 14, 0.9); Sfx.play('bzBeacon'); Sfx.play('roundWin'); fxShake(0.4); HUD.chapter('The storm breaks!'); Cam.show((BZ.gx + 26) * T, (BZ.gy - 25) * T, 36 * T, 20.5 * T, 4.2); st.gust = 0;
    const q = st.ice.find(z => z.kind === 'beacon'); this.melt(st, q); for (const l of st.lamps) if (!l.on) this.lightUp(st, l);
  },

  step(dt) {
    const st = G.mst, ps = G.players, L = G.level, S = BZ.gx; st.shotT -= dt; st.pickT -= dt; st.swing = Math.max(0, st.swing - dt); st.kickT = Math.max(0, (st.kickT || 0) - dt); st.ice.forEach(q => { q.hit = Math.max(0, (q.hit || 0) - dt); if (q.gone) q.gone = Math.max(0, q.gone - dt * 3); }); st.lamps.forEach(l => { l.t += dt; });
    if (st.sled.on) { this.sledStep(st, dt); this.runFlares(st, dt); Pickups.step(); this.leap(st, dt); this.weather(st, dt); return; }
    st.white = approach(st.white, 0, dt * 2.4); if (st.sled.done) { st.sled.lead += 300 * dt; }
    Pickups.step(); Pools.step();
    this.runFlares(st, dt);
    // snow coming off the third pitch of the cliff
    const bo = ps[1], third = st.part === 2 && ps.some(p => p.alive && p.x > 49 * T && p.y > 42 * T - 20); st.lumpT -= third ? dt : 0;
    if (st.lumpT <= 0) { st.lumpT = 3.4; st.lumps.push({ x: 55 * T - 16, y: 40.6 * T, vy: 0, t: 0, a: 0 }); Sfx.play('bzRumble'); }
    for (const b of st.lumps) { b.t += dt; if (b.t < 0.75) { b.x = 55 * T + 10 - b.t * 34 + Math.sin(b.t * 40) * 1.5; b.y = 41.2 * T; if (Math.random() < dt * 20) FX.dust(55 * T - 6, 42 * T, -1, 1, '#ffffff'); } else { b.vy += 620 * dt; b.y += b.vy * dt; b.x = 55 * T - 17; b.a += dt * 5; } for (const p of ps) if (!b.dead && p.alive && b.vy > 0 && Math.hypot(p.x + p.w / 2 - b.x, p.y + p.h / 2 - b.y) < 32) { b.dead = true; this.bump(p, -1, 200); FX.shards(b.x, b.y, 12, ['#ffffff', '#cfe2f7'], 260); } if (b.y > 48 * T - 14) { b.dead = true; FX.dust(b.x, 48 * T, 0, 14, '#ffffff'); FX.shards(b.x, 48 * T - 8, 9, ['#ffffff', '#cfe2f7'], 240); Sfx.play('stomp'); } } st.lumps = st.lumps.filter(b => !b.dead); void bo;
    this.whaleStep(st, dt); this.yetiStep(st, dt);
    // the sled waits outside; the avalanche hurries them on
    if (st.av.on && !st.sled.done) { st.av.t += dt; const want = Math.min(149 * T, 112 * T + st.av.t * 300); st.av.x += clamp(want - st.av.x, 0, 300 * dt); if (st.av.t % 0.5 < dt) { Sfx.play('bzRumble'); fxShake(0.1); }
      const q = ps.map(p => p.alive && p.grounded && Math.abs(p.x + p.w / 2 - BZ.sledX) < 56 && p.y > 39 * T); st.aboard = q; if (q[0] && q[1] && !st.sled.on) this.board(st); for (const p of ps) if (p.alive && p.x < st.av.x - 30 && st.av.t > 1) { kill(p); G.safe[p.id] = { x: 160.5 * T + p.id * 30, y: 42 * T - PH }; } }
    if (st.part === 6 && st.bIce > 0 && ps[0].alive && ps[0].y < (BZ.gy - 11) * T) st.iceT = (st.iceT || 0) + dt;
    // nobody goes down the mountain on foot: the rope and the drop send them back to the sled (they fell for seconds before)
    if (!st.sled.on && !st.sled.done) for (const p of ps) if (p.alive && p.x + p.w > 168.8 * T && p.x < 180 * T && p.y < 46 * T) {
      p.x = 168.8 * T - p.w; p.vx = -230; p.vy = -190; p.jumping = false; p.knockT = p.stun = 0.34; if (!(G.time - st.steep < 1.6)) { st.steep = G.time; FX.word('Too steep to walk!', p.x - 20, p.y - 46, '#ffffff', 22); FX.dust(p.x + p.w, 42 * T, 1, 10, '#ffffff'); Sfx.play('land'); }
    }
    // a new part begins
    const far = Math.max(...ps.map(p => (p.alive ? p.x : 0))), at = [-1, 36 * T, 62.5 * T, 116 * T, 1e9, 1e9, 1e9], names = [['Base Camp', 'Pip lights the way, Bo breaks the ice'], ['The Ice Cliff', 'Bo climbs, then Pip on the rope'], ['The Frozen Lake', 'Something is under the ice'], null, null, null];
    // home: both at the door, or past it (one of them in the door left no room for the other)
    if (st.lit > 3.2 && ps.every(p => p.alive && p.x + p.w > L.door.x && p.y < (BZ.gy - 11) * T)) { st.home = (st.home || 0) + dt; if (st.home > 0.7) { levelClear(); return; } } else st.home = 0;
    if (st.part < 6 && st.sled.done) { st.part = 6; HUD.chapter('Storm Station', 'Light the beacon'); st.gustT = 3; }
    else if (st.part < 4 && far > at[st.part]) { st.part++; if (names[st.part - 1]) HUD.chapter(...names[st.part - 1]); Cam.cfg.y = st.part === 3 ? 0.56 : 0.7; if (st.part === 2 && this.say(st, 'cliff')) Cam.show(33 * T, 38 * T, 32 * T, 24 * T, 1.9); }
    if (st.lit) st.lit += dt;
    this.weather(st, dt);
    ps.forEach((p, k) => { p.hands = null; p.gaze = null; p.pose = null; if (st.up[k]) p.pose = 'climb'; else if (p.input.down && p.grounded && !p.stun) p.pose = 'crouch'; if (p.pose) p._poseT = undefined; p.mood = st.lit ? 'happy' : st.gust > 0.4 ? 'scared' : st.yeti.mode !== 'sleep' && st.part === 4 && !st.sled.done ? (st.yeti.mode === 'dazzle' ? 'fierce' : 'scared') : st.av.on && !st.sled.done ? 'scared' : null; });
  },
  weather(st, dt) {
    const p = st.part, q = st.sled, t = G.time, pulse = Math.max(0, Math.sin(t * 0.55)) ** 2; // the storm breathes: a lull shows the mountains, a gust hides them
    st.fogWant = st.lit ? 0 : q.on ? (q.d > BZ.tunnel[0] && q.d < BZ.tunnel[1] ? 0.1 : 0.08 + 0.16 * pulse) : p === 6 ? 0.84 + 0.1 * st.gust : p === 4 ? (Math.max(...G.players.map(z => z.x)) > 122 * T ? 0.1 : 0.55) : p === 3 ? 0.34 + 0.44 * pulse : p === 2 ? 0.34 + 0.34 * pulse : 0.3 + 0.32 * pulse;
    st.fog += (st.fogWant - st.fog) * Math.min(1, dt * (st.lit ? 0.9 : 1.6)); st.clear = approach(st.clear, st.lit ? 1 : 0, dt * 0.45);
  },
  // the narwhals of the lower lake leap over the sled
  leap(st, dt) { const q = st.sled; if (q.d < BZ.pond[0] - 500 || q.d > BZ.pond[1] + 300) return; st.pod = st.pod || [0, 1, 2, 3].map(i => ({ d: BZ.pond[0] + 190 + i * 290, t: -1 })); for (const w of st.pod) { if (w.t < 0 && w.d - q.d < 420) { w.t = 0; Sfx.play('bzWhale'); GALE.splash(BZ.x0 + w.d - 90, BZ.at(w.d), 1.6); FX.shards(BZ.x0 + w.d - 90, BZ.at(w.d), 10, ['#ffffff', '#8fcaf4'], 380); } else if (w.t >= 0) { const was = w.t; w.t += dt; if (was < 1.35 && w.t >= 1.35) GALE.splash(BZ.x0 + w.d + 190, BZ.at(w.d + 190), 1.6); } } },
  runFlares(st, dt) {
    for (const f of st.flares) {
      f.t -= dt; f.a += dt * 12;
      if (f.run !== undefined) { f.run += f.v * dt; f.x = BZ.x0 + f.run; f.y = BZ.at(f.run) - f.h; if (Math.random() < dt * 60) FX.sparks(f.x, f.y, 1, '#ffb057', 3.1, 0.5, 180); for (const d of BZ.curts) if (!st.broke[d] && Math.abs(d - f.run) < 34) { st.broke[d] = 1; f.t = 0; Sfx.play('bzMelt'); Sfx.play('bzBreak'); hitStop(0.03); for (let i = 0; i < 6; i++) { GALE.splash(BZ.x0 + d, BZ.at(d) - i * 26, 0.6); FX.smoke(BZ.x0 + d, BZ.at(d) - i * 26, 3); } FX.shards(BZ.x0 + d, BZ.at(d) - 70, 26, ['#e8f7ff', '#a9d8f5', '#ffffff'], 420); FX.word('Melted!', BZ.x0 + d, BZ.at(d) - 150, '#ffe08a', 24); } continue; }
      if (f.stuck) { if (Math.random() < dt * 22) FX.sparks(f.x, f.y - 4, 1, '#ffc06a', -1.57, 0.7, 130); if (Math.random() < dt * 5) FX.smoke(f.x, f.y - 8, 1, 'rgba(255,190,170,0.5)', 7); if (f.on && tile(f.on[0], f.on[1]) === '.') { f.stuck = false; f.vx = 0; f.vy = 40; } continue; }
      const steps = 2; for (let i = 0; i < steps && f.t > 0 && !f.stuck; i++) {
        f.vy += f.g * dt / steps; f.x += f.vx * dt / steps; f.y += f.vy * dt / steps; if (this.touch(st, f)) { f.t = 0; break; }
        const c = Math.floor(f.x / T), r = Math.floor(f.y / T), ch = tile(c, r); if (ch === '#' || ch === '%') { f.stuck = true; f.on = [c, r]; f.x -= f.vx * dt / steps; f.y -= f.vy * dt / steps; if (tile(c, r - 1) === '.' && f.y < r * T + 12) f.y = r * T - 3; f.vx = f.vy = 0; Sfx.play('bzStick'); FX.sparks(f.x, f.y, 10, '#ffb057'); }
        const w = Pools.at(f.x, f.y); if (w) { f.t = 0; Pools.splash(f.x, w, 0.4); Sfx.play('sizzle'); FX.smoke(f.x, f.y, 5); }
      }
      if (Math.random() < dt * 70) FX.sparks(f.x, f.y, 1, '#ffb057', Math.atan2(-f.vy, -f.vx), 0.4, 120);
      if (f.y > (G.level.rows + 2) * T) f.t = 0;
    }
    st.flares = st.flares.filter(f => f.t > 0);
  },
  // how high the sled hops: a little higher from further away, so that it still gets over the hole ahead
  hop(q, big) { const g = BZ.gaps.find(g => g[2] !== 2 && g[0] > q.d && g[0] - q.d < 310), v0 = big ? 690 : 440; if (!g || (g[2] && !big)) return -v0; return -clamp((g[1] + 34 - q.d) / q.v * 700, v0, big ? 840 : 610); },
  onKill(p) { const st = G.mst, L = G.level; if (st.part === 6 && p.y > (BZ.gy + 1) * T) { st.blown = (st.blown || 0) + 1; st.pit = st.pit || [0, 0]; st.pit[p.id]++; const s = G.safe[p.id], c = p.x > (BZ.gx + 16) * T ? BZ.gx + 19 : BZ.gx + 11; s.x = s.x < c * T ? Math.min(s.x, (c - 4.4) * T) : Math.max(s.x, (c + 3) * T); } /* (back on their feet a few steps from the edge, not right at it) */ for (const h of st.holes) L.grid[42][h.c] = '%'; st.holes = []; st.whale.mode = 'swim'; st.whale.t = -1.4; },
};

/* ---------- what the picture tells them ---------- */
Object.assign(MODES.whiteout, {
  hud() {
    const st = G.mst, ps = G.players, [pip, bo] = ps, q = st.sled, S = BZ.gx, G0 = BZ.gy; HUD.count(0, c => { c.scale(1.1, 1.1); PICKUP_ART.mallow(c, 0); }, Pickups.got, Pickups.total); if (G.mode !== 'play' || st.white > 0.5) return;
    if (q.on) { // a prompt just before each thing, for whoever it is for; after the first three of a kind the signs do
      const d = q.d, spot = k => ({ at: [BZ.x0 + d + (k ? 78 : -78), q.y - 58] }), at = (x, from, to) => x - d > to && x - d < from; for (const g of BZ.gaps) { if (g[2] === 2) { if (d > BZ.ramp[0] - 290 && d < BZ.ramp[1]) ps.forEach((p, k) => { if (!q.armed[k]) HUD.prompt(k, 'jump', 'Both!', spot(k)); }); } else if (at(g[0], g[2] ? 300 : 280, 0) && !q.air && (g[2] || g[0] < 8000 || q.tries > 0)) ps.forEach((p, k) => { if (!g[2] || !q.duo.on[k]) HUD.prompt(k, 'jump', g[2] ? 'Both!' : 'Hop', spot(k)); }); }
      for (const x of BZ.bars) if (st.broke[x] === undefined && at(x, 330, 20)) HUD.prompt(1, 'act', 'Smash!', spot(1)); for (const x of BZ.curts) if (!st.broke[x] && at(x, 800, 60) && !st.flares.length) HUD.prompt(0, 'act', 'Melt it!', spot(0));
      return;
    }
    const near = (p, x, y, r) => p.alive && Math.hypot(p.x + p.w / 2 - x, p.y + p.h / 2 - y) < r;
    for (const b of st.ice) if (b.hp > 0) { const x = (b.x + b.w / 2) * T, y = (b.y + b.h - 1) * T; if (b.kind === 'pick' && near(bo, x, y, 230)) { const c = bo.x + bo.w / 2; if (c > b.x * T - 34 && c < (b.x + b.w) * T + 34) HUD.prompt(1, 'act', 'Smash'); else HUD.point(b.x * T - 4, b.y * T - 14, { id: 1 }); } if (b.kind === 'melt' && near(pip, x, y, 330)) HUD.prompt(0, 'act', 'Melt'); }
    if (st.part <= 1 && !st.lamps[0].on && near(pip, st.lamps[0].x, st.lamps[0].y, 260)) HUD.prompt(0, 'act', 'Light it');
    BZ.faces.forEach(([c, foot, top]) => { const x = c * T, y = foot * T; if (bo.alive && Math.abs(bo.x + bo.w - x) < 60 && bo.y + bo.h > y - 20 && bo.y + bo.h < y + 4) HUD.prompt(1, 'jump', 'Hold to climb'); if (pip.alive && bo.alive && bo.y + bo.h <= top * T + 4 && bo.x > x - 10 && pip.x < x && pip.y + pip.h > top * T + 40 && pip.y + pip.h < y + 4) { if (Math.abs(pip.x + pip.w - x) < 70) HUD.prompt(0, 'jump', 'Hold: up the rope'); else HUD.point(x - 14, y - 30, { id: 0 }); } });
    const goal = pip.alive ? this.aim(st, pip) : null; if (goal && goal.lump && goal.lump.t < 1.2) HUD.prompt(0, 'act', 'Shoot it');
    const w = st.whale; if (st.part === 3 && !st.lureOK) { if (st.flares.some(f => f.stuck && f.x > 63 * T)) st.lureOK = G.time > 1; for (const x of BZ.ridges) if (near(bo, x * T, 41 * T, 120)) HUD.prompt(0, 'act', 'Lure it away'); } void w;
    const y = st.yeti; if (st.part === 4 && !st.av.on) { if (y.mode === 'throw' || y.mode === 'stomp' || y.mode === 'idle') { if (goal && goal.yeti) HUD.prompt(0, 'act', 'In its eyes!'); else HUD.point(y.x - 360, 40 * T, { id: 0 }); } /* (too far off, the flare would fall short) */ for (const z of st.pill) if (z.hp > 0 && (y.mode === 'dazzle' || z.i === 0)) { if (near(bo, z.x, 41 * T, 70)) HUD.prompt(1, 'act', 'Break it'); else HUD.point(z.x, 38.6 * T, { id: 1 }); break; } }
    if (st.av.on && !q.done) ps.forEach((p, k) => { if (!(st.aboard && st.aboard[k])) HUD.point(BZ.sledX, 40.4 * T, { id: k }); });
    if (st.part === 6) {
      if (st.gustT < 0.8 && !st.lit) ps.forEach((p, k) => { if (p.alive && p.x > (S + 5) * T && p.x < (S + 27) * T && p.y > (G0 - 5) * T) HUD.prompt(k, 'down', 'Duck!'); });
      if (st.gustT > 0.8 && st.pit) ps.forEach((p, k) => { if (st.pit[k] && p.alive && p.grounded) for (const c of [S + 11, S + 19]) if (c * T - p.x - p.w < 72 && c * T - p.x > 6) HUD.prompt(k, ['right', 'jump'], 'Run and jump!'); }); // (for whoever has been down there)
      const l = st.lamps.find(z => !z.on && near(pip, z.x, z.y, 400) && z.x > S * T); if (l && goal && goal.lamp && st.gustT > 0.8) HUD.prompt(0, 'act', 'Light the lamp');
      if (!st.gear && pip.x > (S + 26) * T && !st.ice.find(z => z.x === S + 28).hp) HUD.prompt(0, 'act', 'Thaw the winch');
      if (st.gear && !st.lit) ps.forEach((p, k) => { if (!st.plat.on[k] && p.alive && p.y > (G0 - 6) * T && p.x > (S + 24) * T) HUD.point((S + 32.5) * T, G0 * T - 20, { id: k }); });
      if (st.bIce > 0 && bo.y < (G0 - 11) * T) { if (near(bo, (S + 46) * T, (G0 - 12.5) * T, 90)) HUD.prompt(1, 'act', 'Free the beacon'); else HUD.point((S + 46) * T, (G0 - 17) * T, { id: 1 }); }
      if (st.bIce > 0 && st.iceT > 16 && near(pip, (S + 46) * T, (G0 - 12) * T - 76, 440)) HUD.prompt(0, 'act', 'Melt the ice');
      if (st.bIce <= 0 && !st.lit) { if (near(pip, (S + 46) * T, (G0 - 12) * T - 76, 440)) HUD.prompt(0, 'act', 'Light it!'); else if (pip.y < (G0 - 11) * T) HUD.point((S + 43) * T, (G0 - 15) * T, { id: 0 }); }
      const d = G.level.door; if (st.lit > 3 && d) ps.forEach((p, k) => { if (p.alive && !(G.doorIn && G.doorIn[k])) HUD.point(d.x + d.w / 2, d.y - 26, { id: k }); });
    }
  },
});

STORMCHASE.defs.whiteout = Object.assign({
  name: 'Blizzard Whiteout', world: 32, kind: 'team', mode: 'whiteout', recordName: 'Blizzard Whiteout 2', drawn: true, big: true, respawn: 'safe', outfit: 'w33snow', scenes: ['w33peaks', 'w33night'],
  cam: { zoom: 1.42, min: 0.8, look: 90, pad: [170, 110], y: 0.7 },
  theme: { terrain: 'peak', look: { day: 0.94, dayCol: '#d6e0ec', sun: [716, 330], sunCol: '#ffe0c2', rays: 0.04, haze: 0.05, mist: 0.1, mistCol: '#a9b8c6', bloom: 0.3, shadowTint: '#1a2844', lightTint: '#fbeedd', sat: 1.08, vignette: 0.28, shadow: 0.34 } },
  act: { label: 'flare', labels: ['flare', 'pick'] },
  legend: { pip: '<kbd>A</kbd><kbd>D</kbd> walk <kbd>W</kbd> jump, climb the rope <kbd>S</kbd> crouch <kbd>F</kbd> throw a flare', bo: '<kbd>←</kbd><kbd>→</kbd> walk <kbd>↑</kbd> jump, climb ice <kbd>↓</kbd> crouch <kbd>/</kbd> swing the pick' },
  tip: 'Pip lights the way, Bo breaks the ice. The beacon in the valley has gone out: get there and light it!',
  medals: MODES.whiteout.medals,
}, BZ_LAND);
