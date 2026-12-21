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
   Paintings: js/levels/world33/blizzard-art.js. Computer partner: js/cpu/levels/world33/blizzard-whiteout.js. */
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
  m.fill(15, 59, 4, 1); m.fill(33, 59, 4, 1);
  m.put(5, 59, '1'); m.put(8, 59, '2');
  // 3 the lake
  m.ground(63, 112, 50); m.fill(63, 42, 50, 1, '%');
  // 4 the cave
  m.ground(113, 168, 42); m.fill(122, 18, 38, 10); m.fill(122, 28, 2, 7); m.fill(156, 28, 4, 8); m.wall(122, 28, 38, 14, 'i');
  m.fill(118, 41, 4, 1);
  // 6 the station
  m.ground(S - 3, S + 61, G0); m.clear(S + 11, G0, 3, 9); m.clear(S + 19, G0, 3, 9);
  m.fill(S + 28, G0 - 12, 2, 8, '%'); m.fill(S + 35, G0 - 12, 27, 12, '%');
  m.put(S + 53, G0 - 13, 'E');
});

// the snow gear: fur hoods, goggles pushed up, coils of rope. Pip's hood is moss green, Bo's a deep violet
defineOutfitPart('w33rope', { draw(c, o) { const g = c.g; g.save(); ofBodyClip(g); g.lineWidth = 2.6; g.strokeStyle = '#5b3a24'; g.beginPath(); g.moveTo(-12, -13); g.quadraticCurveTo(0, -4, 12, -3); g.stroke(); g.lineWidth = 1.6; g.strokeStyle = o.col || '#ffd873'; g.setLineDash([2.2, 1]); g.stroke(); g.setLineDash([]); g.restore(); ofCircle(g, -c.face * 9, -5, 3.6); g.lineWidth = 2.2; g.strokeStyle = '#5b3a24'; g.stroke(); g.lineWidth = 1.3; g.strokeStyle = o.col || '#ffd873'; g.stroke(); } });
defineOutfitPart('w33mitts', { layer: 'body', draw(c, o, k) { const g = c.g; g.save(); ofBodyClip(g); g.fillStyle = k(o.col, c); g.fillRect(-12, -4.4, 24, 5); g.fillStyle = 'rgba(255,255,255,0.85)'; for (let x = -11; x < 12; x += 3) { ofCircle(g, x, -4.6, 1.7); g.fill(); } g.restore(); } });
defineOutfit('w33snow', {
  pip: [['w33mitts', { col: '#4f7f3f' }], ['w33rope', {}], ['hood', { col: '#5d9148', fur: '#fff6e4' }], ['goggles', { up: true, frame: '#5b3a24', lens: '#ffd873', strap: '#7a4f2c' }]],
  bo: [['backpack', { col: '#58a88a', roll: '#f2e6c8' }], ['w33mitts', { col: '#5a4a9c' }], ['w33rope', { col: '#9ee6c8' }], ['hood', { col: '#6a57b4', fur: '#eef4ff' }], ['goggles', { up: true, frame: '#2b2840', lens: '#9ff0ff', strap: '#2b2840' }]],
});
PICKUP_ART.mallow = c => { c.fillStyle = 'rgba(60,40,70,0.35)'; rrOn(c, -8, -7, 17, 17, 6); c.fill(); const g = c.createLinearGradient(-8, 0, 8, 0); g.addColorStop(0, '#ffc2d2'); g.addColorStop(0.6, '#fff6f2'); g.addColorStop(1, '#ffe2e6'); c.fillStyle = g; rrOn(c, -8, -6, 16, 14, 5); c.fill(); c.fillStyle = '#ffffff'; c.beginPath(); c.ellipse(0, -5, 8, 3.6, 0, 0, 6.3); c.fill(); c.fillStyle = '#e8a35c'; c.beginPath(); c.ellipse(0.6, -5, 5, 1.9, 0, 0, 6.3); c.fill(); c.strokeStyle = 'rgba(150,80,100,0.5)'; c.lineWidth = 1; rrOn(c, -8, -8, 16, 16, 5.4); c.stroke(); };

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
    const S = BZ.gx, G0 = BZ.gy;
    Object.assign(st, {
      part: 0, fog: 0.4, fogWant: 0.4, flares: [], shotT: 0, pickT: 0, swing: 0, hits: [], ice: [], lumps: [], lumpT: 1.5, rope: [false, false], up: [null, null], white: 0, clear: 0,
      whale: { x: 90 * T, dir: -1, mode: 'swim', t: 0, d: 74 }, holes: [], still: [0, 0], was: [0, 0],
      yeti: { x: BZ.yeti, mode: 'sleep', t: 0, arm: [0, 0], look: 0, head: 0, jaw: 0, balls: [], ices: [], n: 0 }, pill: BZ.pillars.map((x, i) => ({ x, hp: 5, i, fall: 0 })),
      sled: { on: false, d: BZ.sledX - BZ.x0, v: 0, y: BZ.y0, vy: 0, a: 0, air: false, lead: 460, spin: 0, stop: 0, press: [-9, -9], armed: [false, false], t: 0 }, av: { x: 0, on: false },
      broke: {}, gust: 0, gustT: 2.4, lift: 0, gear: false, bIce: 5, lit: 0, thawed: 0, lamps: [], shake: 0,
    });
    // ice that has to be broken ('pick') or melted ('melt'): x, y, w, h in tiles
    const ice = (kind, x, y, w, h, hp = 4, o) => { const q = Object.assign({ kind, x, y, w, h, hp, max: hp, n: st.ice.length }, o); st.ice.push(q); this.block(q, '%'); return q; };
    ice('pick', 21, 54, 2, 6, 4); ice('melt', 30, 54, 2, 6, 1); ice('melt', 46, 44, 2, 4, 1);
    for (const x of BZ.ridges) ice('pick', x, 36, 2, 6, 5);
    ice('roof', 157, 36, 2, 6, 1); ice('pick', S + 28, G0 - 4, 2, 4, 4); ice('beacon', S + 51, G0 - 15, 1, 3, 1);
    // lamps and fires for the flares: [x, y of the flame, foot, kind]
    const lamp = (x, foot, kind) => st.lamps.push({ x, y: foot - (kind === 'fire' ? 48 : 82), foot, kind, on: false, t: 0 });
    lamp(12.5 * T, 60 * T, 'fire'); lamp(41 * T, 54 * T, 'pole'); lamp(59 * T, 42 * T, 'fire'); lamp(116 * T, 42 * T, 'fire'); for (const dx of [8.6, 16.6, 24.6]) lamp((S + dx) * T, G0 * T, 'pole');
    Pools.add({ x: 63 * T, y: 42 * T + 17, w: 50 * T, h: 8 * T - 10 });
    st.plat = Movers.add({ kind: 'lift', x: (S + 30) * T + 4, y: G0 * T - 8, w: 5 * T - 8, h: 12 });
    // marshmallows, dropped along the trail
    const A = (n, x0, y0, x1, y1, up = 0) => Pickups.line('mallow', n, x0 * T, y0 * T, x1 * T, y1 * T, up);
    A(3, 15.7, 58.2, 18.3, 58.2); A(3, 25, 59, 28, 59, 40); A(3, 39.5, 53, 43.5, 53); A(3, 49.5, 47, 53, 47); A(2, 57, 41, 58, 41); A(3, 67, 41, 72, 41, 40); A(3, 84, 41, 92, 41, 60); A(3, 102, 41, 108, 41, 40); A(3, 127, 41, 131, 41); A(2, 137, 39.2, 140, 39.2);
    const R = (n, d0, d1, up) => { for (let i = 0; i < n; i++) { const u = n > 1 ? i / (n - 1) : 0.5, d = d0 + (d1 - d0) * u; Pickups.add('mallow', BZ.x0 + d, BZ.at(d) - 34 - Math.sin(u * Math.PI) * up, { r: 24 }); } };
    R(3, 700, 860, 0); R(3, 1270, 1450, 56); R(3, 3070, 3260, 56); R(4, 5260, 5600, 150); R(3, 7570, 7760, 56); R(3, 8900, 9060, 0); R(4, 11560, 11920, 150); R(3, 13250, 13440, 56); R(4, 15060, 15400, 150); R(5, 17240, 17680, 200);
    A(1, S + 12.5, G0 - 3.2, S + 12.5, G0 - 3.2); A(1, S + 20.5, G0 - 3.2, S + 20.5, G0 - 3.2); A(3, S + 38, G0 - 13, S + 41, G0 - 13);
    this.dress(S, G0);
  },
  // the ice blocks are tiles while they stand
  block(q, ch) { const L = G.level; for (let j = 0; j < q.h; j++) for (let i = 0; i < q.w; i++) L.grid[q.y + j][q.x + i] = ch; },

  dress(S, G0) {
    const A = BLIZ.art, P = (l, x, y, box, key, paint, o) => Props.add(l, x * T, y * T, box, 'bz' + key, paint, o);
    const pine = (x, y, s, seed, l = 'back') => P(l, x, y + 0.15, [-s * 0.5, -s * 1.15, s * 0.5, 12], 'pine' + s + seed, c => Brush.tree(c, 0, 0, s, { leaf: seed & 1 ? '#3c6a78' : '#345c6e', trunk: '#4a3a44', snow: '#f4f9ff' }, seed, 'pine'), { sway: 1.2 });
    const rock = (x, y, s, seed, l = 'back') => P(l, x, y + 0.12, [-s * 1.5, -s * 1.5, s * 1.5, 10], 'rock' + s + seed, c => Brush.rock(c, 0, 0, s, { mid: '#6f86ae', snow: '#f4f9ff' }, seed));
    const drift = (x, y, w, h, seed, l = 'front') => P(l, x, y, [-w / 2 - 10, -h - 8, w / 2 + 10, 12], 'drift' + w + seed, c => { A.cap(c, -w / 2, w / 2, 3, h, seed); });
    // 1 base camp
    pine(1.6, 52, 230, 3); pine(9.9, 60, 260, 4); pine(19.6, 60, 190, 6); pine(26.4, 60, 240, 7); pine(35, 59, 170, 9);
    P('back', 6.2, 60, [-120, -110, 120, 20], 'dome1', c => A.dome(c, '#d9503f', '#ffd873')); P('back', 14.9, 60, [-110, -100, 110, 20], 'dome2', c => A.dome(c, '#4f8f5c', '#fff0cf', 0.82)); P('back', 27.3, 60, [-170, -200, 180, 14], 'cat', A.snowcat);
    P('mid', 10, 60, [-24, -46, 24, 6], 'crate', c => { Brush.crate(c, 0, 0, 34, {}, 3); A.cap(c, -18, 18, -33, 8, 2); }); P('mid', 18.6, 59, [-24, -46, 24, 6], 'barrel', c => { Brush.barrel(c, 0, 0, 36, { wood: '#8f4a3a' }); A.cap(c, -13, 13, -34, 7, 4); });
    P('back', 31, 60, [-70, -240, 70, 8], 'gate', c => { for (const s of [-1, 1]) Brush.beam(c, s * 44, 4, s * 40, -196, 13, '#7d5230', 4 + s); Brush.beam(c, -64, -190, 64, -190, 16, '#8a5a35', 9); A.cap(c, -62, 62, -196, 14, 6); c.fillStyle = '#5b3a24'; rrOn(c, -40, -222, 80, 24, 5); c.fill(); c.fillStyle = '#d9a35c'; rrOn(c, -38, -220, 76, 20, 4); c.fill(); c.fillStyle = '#4a2c22'; c.font = '14px "Lilita One", sans-serif'; c.textAlign = 'center'; c.fillText('SUMMIT', 0, -205); A.cap(c, -40, 40, -221, 7, 3); });
    for (const x of [3.4, 20, 24.6, 34]) P('mid', x, x === 34 ? 59 : 60, [-12, -66, 34, 8], 'flag', A.flag);
    // string of lights between the tents
    P('back', 10.6, 57.2, [-150, -30, 150, 50], 'bulbs', c => { c.strokeStyle = '#3a3048'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(-130, -12); c.quadraticCurveTo(0, 44, 130, 0); c.stroke(); for (let i = 1; i < 10; i++) { const u = i / 10, x = -130 + 260 * u, y = (1 - u) * (1 - u) * -12 + 2 * u * (1 - u) * 44; c.fillStyle = '#3a3048'; c.fillRect(x - 1.5, y - 1, 3, 4); A.blob(c, x, y + 6, 3.4, 4.4, ['#ffd873', '#ff9f6a', '#9ee6c8'][i % 3]); } });
    // 2 the cliff: ice faces, trees on the ledges, a frozen log with icicles
    BZ.faces.forEach(([x, foot, top], i) => P('mid', x, foot, [-34, -(foot - top) * T - 12, 22, 4], 'face' + i, c => A.face(c, (foot - top) * T, 5 + i)));
    pine(43, 54, 170, 11); pine(51.8, 48, 210, 12); pine(56.6, 42, 180, 14); pine(61.4, 42, 230, 15); rock(38.6, 54, 26, 4); rock(53.6, 48, 24, 6);
    P('mid', 47.6, 44, [-90, -50, 210, 40], 'log', c => { const g = c.createLinearGradient(0, -24, 0, 12); g.addColorStop(0, '#8a6248'); g.addColorStop(1, '#46303a'); c.fillStyle = g; c.beginPath(); c.moveTo(-76, -18); c.lineTo(200, -26); c.lineTo(206, 10); c.lineTo(-76, 8); c.closePath(); c.fill(); A.blob(c, -76, -5, 7, 13, '#c79a6c'); A.blob(c, -76, -5, 4, 8, '#8a6248'); c.strokeStyle = 'rgba(30,18,36,0.5)'; c.lineWidth = 1.4; for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(-66 + i * 40, -12 + i % 3 * 6); c.lineTo(-20 + i * 40, -13 + i % 3 * 6); c.stroke(); } Brush.beam(c, 60, -20, 84, -44, 7, '#6b4a3c', 5); A.cap(c, -74, 200, -20, 15, 5); });
    P('back', 52.4, 48, [-8, -160, 120, 10], 'prop', c => { Brush.beam(c, 60, 4, 40, -140, 14, '#6b4a3c', 5); });
    // 3 the lake: the trapped ship, seracs along the shore
    P('back', 88, 42, [-330, -370, 330, 34], 'ship', A.ship); for (const [x, s, k] of [[64.2, 40, 3], [70.4, 26, 4], [104.6, 44, 5], [110.4, 30, 8]]) rock(x, 42, s, k); pine(114.4, 42, 220, 16); pine(120.8, 41, 170, 18);
    drift(66, 42, 90, 10, 3); drift(109, 42, 110, 12, 5);
    // 4 the cave: bones, a nest of branches, a pile of lost sleds, crystals
    const cry = (x, y, s, seed, flip) => P('back', x, y, [-s, -s * 1.3, s, s * 1.3], 'cry' + s + seed + (flip ? 'f' : ''), c => { if (flip) c.scale(1, -1); const R = Brush.rng(seed); for (let i = 0; i < 6; i++) { const a = -1.57 + (i - 2.5) * 0.3 + R(-0.1, 0.1), l = s * R(0.55, 1.2), w = s * 0.13; const X = Math.cos(a), Y = Math.sin(a); A.poly(c, [-Y * w, X * w, X * l * 0.86 - Y * w, Y * l * 0.86 + X * w, X * l, Y * l, 0, 0], '#4f9fe0'); A.poly(c, [Y * w, -X * w, X * l * 0.86 + Y * w, Y * l * 0.86 - X * w, X * l, Y * l, 0, 0], '#c2ecff'); } });
    cry(125.6, 42, 52, 3); cry(138, 42, 66, 5); cry(147.4, 42, 46, 7); cry(155, 42, 56, 9); cry(129, 28, 60, 11, true); cry(139.6, 28, 78, 13, true); cry(149, 28, 54, 15, true);
    P('back', 153.6, 42, [-120, -110, 90, 10], 'hoard', c => { // everything the yeti has collected
      for (const [x, y, r, col] of [[-70, -10, 0.2, '#e8513f'], [-40, -26, -0.35, '#58a88a'], [-6, -14, 0.1, '#ffd873'], [24, -38, 0.5, '#c4573f']]) { c.save(); c.translate(x, y); c.rotate(r); Brush.boards(c, -46, -8, 92, 9, col, 4, { row: 9, nails: 3 }); c.strokeStyle = '#4a4356'; c.lineWidth = 3; c.beginPath(); c.moveTo(-46, 8); c.lineTo(40, 8); c.quadraticCurveTo(56, 6, 54, -10); c.stroke(); c.restore(); }
      for (const [x, y, col] of [[-86, -34, '#7fbf4e'], [-20, -48, '#ff9fb8'], [46, -22, '#e8bb52'], [4, -66, '#e2574c']]) { c.fillStyle = Brush.dark(col, 0.25); c.beginPath(); c.arc(x, y, 13, Math.PI, 0); c.fill(); c.fillStyle = '#fff6e4'; rrOn(c, x - 15, y - 4, 30, 8, 4); c.fill(); A.blob(c, x, y - 14, 5, 5, '#fff6e4'); } for (const x of [-100, 66]) { c.fillStyle = '#f4ecd8'; rrOn(c, x - 17, -8, 34, 6, 3); c.fill(); for (const s of [-1, 1]) { A.blob(c, x + s * 17, -8, 4.6, 4.6, '#f4ecd8'); A.blob(c, x + s * 17, -3, 4.6, 4.6, '#f4ecd8'); } }
    });
    pine(161.4, 42, 200, 21); pine(167.6, 42, 170, 23);
    P('back', 162, 42, [-60, -100, 60, 6], 'sledsign', c => Brush.sign(c, 0, 0, 84, 40, {}, 3));
    // 6 the station
    pine(S - 1.6, G0, 220, 31); rock(S + 5.6, G0, 34, 7); pine(S + 7, G0, 170, 33); rock(S + 17.6, G0, 38, 9); pine(S + 25.6, G0, 240, 35);
    P('mid', S + 28, G0, [-10, -396, 1030, 16], 'hut', c => { A.hut(c); c.save(); c.translate(780, 0); c.beginPath(); c.rect(0, -400, 250, 416); c.clip(); c.translate(-180, 0); A.hut(c); c.restore();
      // the lift shaft, open to the front, and the doorway
      const g = c.createLinearGradient(60, 0, 210, 0); g.addColorStop(0, '#141b36'); g.addColorStop(0.5, '#2a3860'); g.addColorStop(1, '#141b36'); c.fillStyle = g; c.fillRect(60, -361, 150, 361); for (const x of [66, 200]) { c.fillStyle = '#5b6b8c'; c.fillRect(x, -361, 5, 361); c.fillStyle = '#a5b4d0'; c.fillRect(x, -361, 1.6, 361); } c.strokeStyle = 'rgba(120,140,190,0.35)'; c.lineWidth = 3; for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(70, -i * 60); c.lineTo(200, -60 - i * 60); c.moveTo(200, -i * 60); c.lineTo(70, -60 - i * 60); c.stroke(); }
      c.fillStyle = '#1b2442'; c.fillRect(0, -120, 62, 120); c.fillStyle = '#f0862f'; c.fillRect(-4, -130, 68, 10); c.fillStyle = '#5a2b26'; for (let i = 0; i < 5; i++) A.poly(c, [i * 14 - 2, -130, i * 14 + 5, -130, i * 14 - 1, -120, i * 14 - 8, -120], '#2b2840'); A.cap(c, -6, 60, -360, 16, 4); A.cap(c, 212, 1026, -360, 20, 9); });
    P('back', S + 38, G0 - 12, [-60, -260, 80, 8], 'mast', A.mast); P('mid', S + 46, G0 - 12, [-76, -206, 76, 6], 'beacon', A.beacon);
    P('mid', S + 40.6, G0 - 12, [-24, -46, 24, 6], 'crate', c => { Brush.crate(c, 0, 0, 34, {}, 3); A.cap(c, -18, 18, -33, 8, 2); });
    drift(S + 3, G0, 150, 16, 11); drift(S + 15.5, G0, 60, 8, 12); drift(S + 25, G0, 90, 12, 13); drift(S + 37, G0 - 12, 70, 9, 14); drift(S + 50, G0 - 12, 60, 8, 15);
  },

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
    if (!st.lit) out.push({ x: (S + 46) * T, y: (G0 - 12) * T - 76, r: 40, beacon: true, need: () => st.bIce <= 0 });
    return out.filter(q => !q.need || q.need());
  },
  aim(st, p, reach = 470) {
    const [x, y] = this.mid(p); let b = null, bd = reach; for (const q of this.targets(st)) { const d = Math.hypot(q.x - x, q.y - y) + ((q.x - x) * p.face > -50 ? 0 : 170); if (d < bd) { bd = d; b = q; } } return b;
  },
  throwFlare(st, p) {
    const [x, y] = this.mid(p), q = this.aim(st, p); let vx = p.face * 440, vy = -270; const g = 760;
    if (q) { const lead = q.lump ? 0.22 : 0, tx = q.x, ty = q.y + lead * (q.lump ? q.lump.vy : 0), t = clamp(Math.hypot(tx - x, ty - y) / 640, 0.16, 0.8); vx = (tx - x) / t; vy = (ty - y) / t - g * t / 2; p.face = vx < 0 ? -1 : 1; }
    st.flares.push({ x: x + p.face * 12, y: y - 6, vx, vy, g, t: 9, stuck: false, a: 0, aim: q || null }); if (st.flares.length > 4) st.flares.shift();
    st.shotT = 0.55; st.kickT = 0.18; Sfx.play('bzFlare'); FX.flash(x + p.face * 18, y - 5, 20, '#ffd9a0', 0.1); FX.sparks(x + p.face * 16, y - 6, 7, '#ffb057', p.face > 0 ? -0.3 : 3.44, 0.4, 260);
  },
  touch(st, f) {
    for (const q of this.targets(st)) {
      const hit = q.ice ? f.x > q.ice.x * T - 8 && f.x < (q.ice.x + q.ice.w) * T + 8 && f.y > q.ice.y * T - 6 && f.y < (q.ice.y + q.ice.h) * T + 4 : Math.hypot(f.x - q.x, f.y - q.y) < q.r;
      if (!hit) continue;
      if (q.ice) this.melt(st, q.ice); else if (q.lamp) this.lightUp(st, q.lamp); else if (q.lump) { q.lump.dead = true; FX.shards(q.x, q.y, 12, ['#ffffff', '#cfe2f7', '#a9c4e8'], 300); FX.dust(q.x, q.y, 0, 8, '#ffffff'); Sfx.play('bzBreak'); FX.word('Got it!', q.x, q.y - 14, '#ffe08a', 18); }
      else if (q.yeti) this.dazzle(st); else if (q.gear) { st.gear = true; st.liftT = 0; Sfx.play('bzMelt'); FX.sparks(q.x, q.y, 24, '#ffb057'); FX.smoke(q.x, q.y, 10); FX.word('The lift thaws!', q.x, q.y - 40, '#ffe08a', 20); }
      else if (q.beacon) this.lightBeacon(st);
      return true;
    }
    return false;
  },
  melt(st, q) { q.hp = 0; q.gone = 1; this.block(q, '.'); const x = (q.x + q.w / 2) * T; Sfx.play('bzMelt'); Sfx.play('bzBreak'); for (let i = 0; i < q.h; i++) { FX.splash(x, (q.y + i) * T + 10, 0.4, '#cfeaff'); FX.smoke(x, (q.y + i) * T + 14, 3); } FX.shards(x, (q.y + q.h / 2) * T, 14, ['#e8f7ff', '#a9d8f5'], 220); },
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
    if (st.bIce > 0 && near((BZ.gx + 46) * T, (BZ.gy - 12) * T - 30, 60)) { st.bIce--; hitStop(0.05); Sfx.play('bzPick'); FX.shards(fx, cy - 20, 12, ['#dff3ff', '#8fcaf4', '#ffffff'], 320); if (st.bIce <= 0) { Sfx.play('bzBreak'); FX.shards((BZ.gx + 46) * T, (BZ.gy - 14) * T, 40, ['#dff3ff', '#8fcaf4', '#ffffff'], 460); Cam.punch(0.05); fxShake(0.25); } }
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
    const st = G.mst, ps = G.players, [pip, bo] = ps, S = BZ.gx; if (st.sled.on) return this.ride(st, dt);
    for (const p of ps) this.climb(st, p, dt);
    // the actions
    if (pip.pendingAct) { pip.pendingAct = false; if (pip.alive && st.shotT <= 0 && pip.stun <= 0) this.throwFlare(st, pip); }
    if (bo.pendingAct) { bo.pendingAct = false; if (bo.alive && st.pickT <= 0 && bo.stun <= 0) this.swing(st, bo); }
    // the gusts at the station: crouch, or be blown back
    if (st.part === 6 && !st.lit) {
      st.gustT -= dt; const cyc = st.gustT < -1.7 ? (st.gustT = 3.1) : st.gustT, blow = cyc < 0 ? 1 : 0; if (cyc < 0.8 && cyc + dt >= 0.8) Sfx.play('bzWind'); st.gust = approach(st.gust, blow, dt * 4);
      if (st.gust > 0.3) for (const p of ps) if (p.alive && p.x > (S + 5) * T && p.x < (S + 27.4) * T && p.y > (BZ.gy - 5) * T && !(p.input.down && p.grounded)) { p.vx = Math.max(-250, p.vx - 2300 * st.gust * dt); }
      for (const p of ps) if (p.alive && p.input.down && p.grounded && st.gust > 0.05) p.vx *= 0.8;
    } else st.gust = approach(st.gust, 0, dt * 2);
    // the lift: up when both are on it, down again when nobody is
    const m = st.plat, up = (BZ.gy - 12) * T, dn = BZ.gy * T - 8; if (st.gear) { const both = m.on[0] && m.on[1], none = !m.on[0] && !m.on[1], low = ps.some((p, k) => !m.on[k] && (!p.alive || p.y > up + 40)); const v = both ? -120 : (none || m.y > up + 1) && low && !ps.some(p => p.alive && p.x > m.x - 20 && p.x < m.x + m.w && p.y > m.y) ? 150 : 0; Movers.to(m, m.x, clamp(m.y + v * dt, up, dn)); st.liftV = v; }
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
    const near = live.length ? live.reduce((a, b) => (a.x > b.x ? a : b)) : ps[0], look = v => { y.look += (v - y.look) * Math.min(1, dt * 6); }, arm = (a, b, k = 9) => { y.arm[0] += (a - y.arm[0]) * Math.min(1, dt * k); y.arm[1] += (b - y.arm[1]) * Math.min(1, dt * k); };
    // what it has thrown and what falls from the roof
    for (const b of y.balls) { b.vy += 620 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.a += dt * 7; const hit = live.find(p => Math.hypot(p.x + p.w / 2 - b.x, p.y + p.h / 2 - b.y) < 30); if (hit || b.y > gy - 14 || b.x < 124 * T) { b.done = true; FX.shards(b.x, b.y, 14, ['#ffffff', '#cfe2f7'], 300); FX.dust(b.x, b.y, 0, 10, '#ffffff'); Sfx.play('stomp'); if (hit) this.bump(hit, b.vx < 0 ? -1 : 1, 330); } } y.balls = y.balls.filter(b => !b.done);
    for (const s of y.ices) { s.t += dt; if (s.t > 0.75) { s.v += 1500 * dt; s.y += s.v * dt; const hit = live.find(p => Math.abs(p.x + p.w / 2 - s.x) < 20 && Math.abs(p.y - s.y) < 34); if (hit || s.y > gy - 10) { s.done = true; FX.shards(s.x, Math.min(s.y, gy), 10, ['#dff3ff', '#8fcaf4', '#ffffff'], 280); Sfx.play('bzPick'); if (hit) this.bump(hit, hit.x < s.x ? -1 : 1, 230); } } else if (Math.random() < dt * 20) FX.dust(s.x, 28 * T + 6, 0, 1, '#ffffff'); } y.ices = y.ices.filter(s => !s.done);
    if (y.mode === 'sleep') { y.head = Math.sin(G.time * 1.6) * 2; arm(0.15, -0.15); y.jaw = 0; if (live.some(p => p.x > 127 * T)) { y.mode = 'wake'; y.t = 0; Cam.show(138 * T, 27 * T, 24 * T, 15.6 * T, 1.9); Cam.lock({ x: 120.4 * T, y: 25.6 * T, w: 40.4 * T, h: 18.4 * T }); Sfx.play('bzRoar', 1.3); } return; }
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
      arm(2.9, -2.9, 12); look(0); y.jaw = 1; y.lift = 0; if (y.t < 1.5) { if (Math.random() < dt * 26) { const x = (126 + Math.random() * 30) * T; FX.shards(x, 28 * T + 8, 3, ['#dff3ff', '#8fcaf4', '#ffffff'], 120); fxShake(0.12); } if (!y.show) { y.show = true; Cam.show(140 * T, 27 * T, 22 * T, 15.6 * T, 2.4); Sfx.play('bzRumble'); } }
      if (y.t > 1.5 && !y.buried) { y.buried = true; Sfx.play('bzBreak'); Sfx.play('bzRumble'); fxShake(0.7); Lumen.flash('#e8f4ff', 0.5); for (let i = 0; i < 9; i++) FX.shards(y.x - 110 + i * 28, 33 * T, 12, ['#dff3ff', '#8fcaf4', '#ffffff'], 520); FX.dust(y.x, gy, 0, 40, '#ffffff'); const q = st.ice.find(z => z.kind === 'roof'); q.hp = 0; this.block(q, '.'); FX.word('CRRRASH!', y.x, 33 * T, '#ffffff', 40); }
      if (y.t > 2.7 && !y.woke) { y.woke = true; Sfx.play('bzRoar', 0.8); fxShake(0.5); HUD.chapter('Avalanche!', 'Get on the sled'); Cam.lock(null); st.av.on = true; st.av.x = 116 * T; st.av.t = 0; }
      if (y.t > 3.4) y.mode = 'gone'; }
  },
  bump(p, dir, v) { if (p.stun > 0 || (p.safeT || 0) > G.time) return; p.vx = dir * v; p.vy = -300; p.jumping = false; p.knockT = 0.3; p.stun = 0.55; p.safeT = G.time + 1.1; FX.hit(p.x + p.w / 2, p.y + p.h / 2, { k: 1.1, col: '#ffffff' }); hitStop(0.05); Sfx.play('bonk'); },

  // ---------- 5 the sled
  board(st) { const q = st.sled; q.on = true; q.v = 60; q.t = 0; q.d = BZ.sledX - BZ.x0; q.air = false; q.lead = 520; q.cp = 0; Object.assign(Cam.cfg, { zoom: 0.98, min: 0.8, look: 0, y: 0.56, leash: false }); Cam.lock(null); HUD.chapter('The Sled Run', 'Jump alone to hop, together to leap'); Sfx.play('go'); FX.dust(BZ.sledX, BZ.y0, -1, 14, '#ffffff'); },
  ride(st, dt) {
    const q = st.sled, ps = G.players; st.press = st.press || [0, 0];
    ps.forEach((p, k) => { if (p.pendingJump) { q.press[k] = q.t; p.pendingJump = false; if (q.d > BZ.ramp[0] && q.d < BZ.ramp[1]) q.armed[k] = true; } });
    if (ps[0].pendingAct) { ps[0].pendingAct = false; if (st.shotT <= 0 && q.stop <= 0) { st.shotT = 0.5; st.kickT = 0.18; st.flares.push({ run: q.d + 40, x: 0, y: 0, t: 1.0, v: q.v + 760, h: 30 + Math.max(0, BZ.at(q.d) - q.y) * 0.5 }); Sfx.play('bzFlare'); } }
    if (ps[1].pendingAct) { ps[1].pendingAct = false; if (st.pickT <= 0) { st.pickT = 0.36; st.swing = 0.34; q.pick = 0.3; Sfx.play('whoosh'); } }
    // (they sit: the usual running and jumping is switched off, their places come in step)
    for (const p of ps) { p.stun = 0.02; p.vx = 0; p.vy = 0; p.jumpBuf = 0; }
  },
  sledStep(st, dt) {
    const q = st.sled, ps = G.players, X0 = BZ.x0; q.t += dt; q.pick = Math.max(0, (q.pick || 0) - dt); q.hop = Math.max(0, (q.hop || 0) - dt);
    if (q.stop > 0) { // swallowed or dropped: a moment of white, then off again from the last flag
      q.stop -= dt; st.white = approach(st.white, 1, dt * 5); if (q.stop <= 0) { const cp = BZ.stops[q.cp]; Object.assign(q, { d: Math.max(cp, BZ.sledX - X0), v: 330, air: false, vy: 0, lead: 470, spin: 0, armed: [false, false], press: [-9, -9] }); q.y = BZ.at(q.d); for (const d of [...BZ.bars, ...BZ.curts]) if (d > cp) delete st.broke[d]; st.flares = []; }
      if (q.dead) { q.y += 300 * dt; } this.seat(st); return;
    }
    st.white = approach(st.white, 0, dt * 2.4);
    const end = BZ.len, top = q.d < 700 ? 330 + q.d * 0.25 : q.d < 8000 ? 500 : 545, slow = q.d > end - 620;
    q.v += clamp((slow ? 60 + Math.max(0, end + 40 - q.d) * 0.62 : top) - q.v, -900 * dt, (q.d < 700 ? 300 : 210) * dt); q.spin = Math.max(0, q.spin - dt);
    const d0 = q.d; q.d += q.v * dt; const gap = BZ.gapAt(q.d), gy = BZ.at(q.d), sl = (BZ.at(q.d + 6) - BZ.at(q.d - 6)) / 12;
    // hops: one press is a small one, a second within a blink makes it a leap
    const fresh = [0, 1].filter(k => q.t - q.press[k] < 0.24);
    if (!q.air) {
      if (q.d >= BZ.ramp[1] && d0 < BZ.ramp[1]) { const n = q.armed.filter(Boolean).length; q.air = true; q.vy = n === 2 ? -860 : n ? -500 : -220; q.v = n === 2 ? 640 : 520; q.big = n === 2; if (n === 2) { G.slow = reduceMotion ? 1 : 0.55; q.slowT = 0.9; Sfx.play('jump'); FX.word('GERONIMO!', X0 + q.d, q.y - 120, '#ffe08a', 34); Cam.punch(-0.05); } }
      else if (fresh.length && !gap && !(q.d > BZ.ramp[0] - 40 && q.d < BZ.ramp[1])) { q.air = true; q.big = fresh.length === 2; q.vy = (q.big ? -690 : -440) + Math.min(0, sl * q.v); q.hopT = q.t; Sfx.play('jump'); FX.dust(X0 + q.d - 40, gy, -1, 8, '#ffffff'); if (q.big) { q.press = [-9, -9]; FX.word('Together!', X0 + q.d, q.y - 70, '#ffe08a', 20); } }
      else if (gap) { q.air = true; q.vy = sl * q.v * 0.5; }
      else { q.y = gy; q.a += (Math.atan(sl) - q.a) * Math.min(1, dt * 16); if (Math.random() < dt * 60) { FX.dust(X0 + q.d - 58, gy, -1, 1, '#ffffff'); } }
    }
    if (q.air) {
      if (!q.big && q.t - q.hopT < 0.24 && fresh.length === 2) { q.big = true; q.vy = Math.min(q.vy - 250, -640); FX.word('Together!', X0 + q.d, q.y - 70, '#ffe08a', 20); q.press = [-9, -9]; }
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
    if (q.cp < BZ.stops.length - 1 && q.d > BZ.stops[q.cp + 1]) { q.cp++; Sfx.play('checkpoint'); FX.word('Checkpoint', X0 + q.d, q.y - 80, '#ffe08a', 18); }
    if (q.d > BZ.tunnel[0] && this.say(st, 'tunnel')) HUD.chapter('The Blue Tunnel'); if (q.d > BZ.pond[0] && this.say(st, 'pond')) { Sfx.play('bzWhale'); }
    this.seat(st);
    if (q.d >= end - 6 || (q.d > end - 200 && q.v < 70)) { // the end: into the drift in front of the station
      q.on = false; q.done = true; G.slow = 1; const gy2 = BZ.gy * T; FX.dust(X0 + q.d + 40, gy2, 0, 30, '#ffffff'); FX.word('Phew!', X0 + q.d, gy2 - 80, '#ffffff', 24); q.y = gy2;
      ps.forEach((p, k) => { Object.assign(p, { x: (BZ.gx + 1.4 + (k ? 1.8 : 0)) * T, y: gy2 - PH - 34, vx: 90, vy: -260, stun: 0, grounded: false, pose: null }); G.safe[k] = { x: p.x, y: gy2 - PH }; }); Object.assign(Cam.cfg, { zoom: 1.42, min: 0.8, look: 90, y: 0.7, leash: true }); Cam.lead = null; st.flares = [];
    }
  },
  seat(st) { const q = st.sled, X = BZ.x0 + q.d, L = Math.min(BZ.len, q.d + 330); Cam.lead = { x: BZ.x0 + L, y: BZ.at(L) - 60 }; const c = Math.cos(q.a), s = Math.sin(q.a); G.players.forEach((p, k) => { const lx = k ? 17 : -17, ly = -24 + q.sq * 4; p.x = X + lx * c - ly * s - p.w / 2; p.y = q.y + lx * s + ly * c - p.h + (k ? 0 : -1); p.vx = q.on ? q.v : 0; p.vy = 0; p.stun = 0; p.grounded = true; p.face = 1; }); },
  crash(st, d) { const q = st.sled, X = BZ.x0 + d; q.v *= 0.42; q.lead -= 190; q.spin = 0.7; hitStop(0.09); fxShake(0.5); Sfx.play('bzBreak'); Sfx.play('bonk'); FX.boom(X, BZ.at(d) - 40, 0.8); FX.shards(X, BZ.at(d) - 50, 30, ['#dff3ff', '#8fcaf4', '#ffffff'], 480); FX.word('OUCH!', X, BZ.at(d) - 120, '#ffb0a0', 28); st.crashes = (st.crashes || 0) + 1; },
  lose(st, why) { const q = st.sled; q.stop = 0.75; q.dead = why === 'gap'; q.v = 0; G.falls++; G.slow = 1; q.slowT = 0; Sfx.play('die'); fxShake(0.4); FX.word(why === 'gap' ? 'Whoops!' : 'Swallowed!', BZ.x0 + q.d, q.y - 90, '#ffffff', 28); },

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
    // a new part begins
    const far = Math.max(...ps.map(p => (p.alive ? p.x : 0))), at = [-1, 36 * T, 62.5 * T, 116 * T, 1e9, 1e9, 1e9], names = [['Base Camp', 'Pip lights the way, Bo breaks the ice'], ['The Ice Cliff', 'Bo climbs, then Pip on the rope'], ['The Frozen Lake', 'Something is under the ice'], null, null, null];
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
  leap(st, dt) { const q = st.sled; if (q.d < BZ.pond[0] - 500 || q.d > BZ.pond[1] + 300) return; st.pod = st.pod || [0, 1, 2, 3].map(i => ({ d: BZ.pond[0] + 190 + i * 290, t: -1 })); for (const w of st.pod) { if (w.t < 0 && w.d - q.d < 420) { w.t = 0; Sfx.play('bzWhale'); FX.splash(BZ.x0 + w.d - 90, BZ.at(w.d), 1.6); FX.shards(BZ.x0 + w.d - 90, BZ.at(w.d), 10, ['#ffffff', '#8fcaf4'], 380); } else if (w.t >= 0) { const was = w.t; w.t += dt; if (was < 1.35 && w.t >= 1.35) FX.splash(BZ.x0 + w.d + 190, BZ.at(w.d + 190), 1.6); } } },
  runFlares(st, dt) {
    for (const f of st.flares) {
      f.t -= dt; f.a += dt * 12;
      if (f.run !== undefined) { f.run += f.v * dt; f.x = BZ.x0 + f.run; f.y = BZ.at(f.run) - f.h; if (Math.random() < dt * 60) FX.sparks(f.x, f.y, 1, '#ffb057', 3.1, 0.5, 180); for (const d of BZ.curts) if (!st.broke[d] && Math.abs(d - f.run) < 34) { st.broke[d] = 1; f.t = 0; Sfx.play('bzMelt'); Sfx.play('bzBreak'); hitStop(0.03); for (let i = 0; i < 6; i++) { FX.splash(BZ.x0 + d, BZ.at(d) - i * 26, 0.6, '#cfeaff'); FX.smoke(BZ.x0 + d, BZ.at(d) - i * 26, 3); } FX.shards(BZ.x0 + d, BZ.at(d) - 70, 26, ['#e8f7ff', '#a9d8f5', '#ffffff'], 420); FX.word('Melted!', BZ.x0 + d, BZ.at(d) - 150, '#ffe08a', 24); } continue; }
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
  onKill(p) { const st = G.mst, L = G.level; void p; for (const h of st.holes) L.grid[42][h.c] = '%'; st.holes = []; st.whale.mode = 'swim'; st.whale.t = -1.4; },
};

/* ---------- what it looks like ---------- */
Object.assign(MODES.whiteout, {
  sp(k, w, h, ox, oy, f) { return artSprite('bz2' + k, w, h, ox, oy, f, Math.max(1.01, Cam.cfg.zoom)); },
  put(s, x, y, a = 0, sx = 1, sy = 1) { ctx.save(); ctx.translate(x, y); if (a) ctx.rotate(a); if (sx !== 1 || sy !== 1) ctx.scale(sx, sy); blitSprite(s, 0, 0); ctx.restore(); },

  backdrop() {
    BLIZ.scenes(); const st = G.mst, V = Cam.view(), y = V.y + V.h * 0.7, up = V.x < BZ.x0 - 200 ? 200 + clamp((60 * T - y) / (18 * T), -0.3, 1.6) * 460 : 660 * (1 - clamp((y - 42 * T) / (BZ.drop * T), 0, 1)), was = Cam.y;
    Cam.y = Cam.mapH() - H / Cam.z - up; Backdrop.draw('w33peaks'); if (st.clear > 0) { ctx.globalAlpha = st.clear; Backdrop.draw('w33night'); ctx.globalAlpha = 1; } Cam.y = was;
    const k = 1 - st.clear; BLIZ.flakes(0, k, st.sled.on ? 1.6 : 1, st.sled.on ? st.sled.v : 0);
    // the storm hangs between the mountains and the trail
    if (k > 0 && !(st.sled.on && st.sled.d > BZ.tunnel[0] && st.sled.d < BZ.tunnel[1])) { ctx.fillStyle = `rgba(150,172,208,${(0.04 + st.fog * 0.24) * k})`; ctx.fillRect(0, 0, W, H); }
    return true;
  },
  back() {
    const st = G.mst; this.tunnelBack(st); Props.draw('back');
    // somebody big watches from the top of the cave while they cross the lake
    if (st.part === 3 && Cam.see(127 * T, 16 * T, 260)) { const k = clamp((104 * T - G.players[1].x) / 200, 0, 1); if (k > 0) BLIZ.yeti(126.4 * T, 18 * T + 6 + (1 - k) * 190, { s: 0.62, arm: [0.3, -0.3], look: -1 }); }
    if (st.lit > 1.4) { const u = clamp((st.lit - 1.4) / 1.1, 0, 1), e = 1 - (1 - u) ** 3; BLIZ.yeti((BZ.gx + 57.2) * T, (BZ.gy - 12) * T + 330 - e * 190, { hand: Object.assign([[-104, -168 + Math.sin(G.clock * 3) * 5], [-40, -160 + Math.cos(G.clock * 3) * 5]], { over: true }), look: -1, eyes: 'happy', head: Math.sin(G.clock * 1.8) * 4 }); }
    // warm windows and strings of light count as light
    for (const [x, y, r] of [[6.2, 59, 120], [14.9, 59, 100], [24.5, 56, 90], [31.2, 57.2, 70]]) if (!st.sled.on) Lumen.lamp(x * T, y * T, r, '#ffbf6a', 0.55);
    if (st.part === 6) for (const x of [36.3, 40.8, 45.3]) Lumen.lamp((BZ.gx + x) * T, (BZ.gy - 6.6) * T, 80, '#ffbf6a', 0.5);
  },

  draw() {
    const st = G.mst, L = G.level, A = BLIZ.art, S = BZ.gx, G0 = BZ.gy, t = reduceMotion ? 0 : G.clock, see = (x, y, m) => Cam.see(x, y, m);
    if (see(88 * T, 44 * T, 900)) this.drawLake(st, L, t);
    this.drawSlope(st, t);
    Props.draw('mid');
    // ice in the way
    for (const q of st.ice) {
      if (q.hp <= 0 || !see((q.x + 1) * T, (q.y + 2) * T, 260)) continue; const w = q.w * T, h = q.h * T, x = q.x * T + (q.hit > 0 ? Math.sin(q.hit * 90) * 3 : 0), y = q.y * T;
      if (q.kind === 'melt' || q.kind === 'beacon') { blitSprite(this.sp('spk' + q.w + q.h, w + 20, h + 24, 10, 6, c => A.spikes(c, w, h, 3 + q.w)), x, y); if (Math.random() < 0.02) FX.glint(x + Math.random() * w, y + Math.random() * h, '#ffffff', 7); continue; }
      blitSprite(this.sp('wall' + q.w + q.h + q.kind, w + 40, h + 50, 20, 40, c => A.iceWall(c, w, h, q.h * 7 + q.w)), x, y);
      const dmg = 1 - q.hp / q.max; if (dmg > 0) { ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.4; const R = Brush.rng(q.x); for (let i = 0; i < dmg * 14; i++) { let X = x + R(4, w - 4), Y = y + h - R(10, 90); ctx.beginPath(); ctx.moveTo(X, Y); for (let j = 0; j < 4; j++) ctx.lineTo(X += R(-13, 13), Y += R(-16, 13)); ctx.stroke(); } }
    }
    this.drawCave(st, see, t);
    // the lift with its frozen winch, the ice round the beacon
    if (st.part === 6 || see((S + 30) * T, G0 * T, 500)) {
      const m = st.plat, mx = m.x + m.w / 2, wy = (G0 - 13.4) * T; ctx.strokeStyle = '#141b36'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(mx - 50, m.y); ctx.lineTo(mx - 6, wy); ctx.moveTo(mx + 50, m.y); ctx.lineTo(mx + 6, wy); ctx.stroke(); ctx.strokeStyle = '#a5b4d0'; ctx.lineWidth = 1.6; ctx.stroke();
      blitSprite(this.sp('plat', 160, 40, 80, 8, c => { Brush.boards(c, -71, 0, 142, 12, '#a8623c', 4, { row: 12, nails: 6 }); c.fillStyle = '#5b6b8c'; c.fillRect(-73, 10, 146, 7); c.fillStyle = '#a5b4d0'; c.fillRect(-73, 10, 146, 2); for (let i = 0; i < 10; i++) A.poly(c, [-70 + i * 14, 0, -63 + i * 14, 0, -66 + i * 14, 4, -73 + i * 14, 4], i & 1 ? '#ffc53d' : '#2b2840'); }), mx, m.y);
      const gx = (S + 32.5) * T, gy = (G0 - 5) * T, spin = st.gear ? (m.y / 20) : 0.3; ctx.save(); ctx.translate(gx, gy); ctx.fillStyle = '#141b36'; circle(0, 0, 26); ctx.fill(); ctx.rotate(spin); ctx.fillStyle = '#c4573f'; for (let i = 0; i < 8; i++) { ctx.rotate(0.7854); ctx.fillRect(-4, -24, 8, 8); } circle(0, 0, 18); ctx.fill(); ctx.fillStyle = '#f28a5e'; circle(0, 0, 13); ctx.fill(); ctx.fillStyle = '#141b36'; for (let i = 0; i < 4; i++) { ctx.rotate(1.5708); circle(0, -7.5, 3); ctx.fill(); } ctx.restore(); ctx.strokeStyle = '#5b6b8c'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(gx, gy - 18); ctx.lineTo(gx, wy); ctx.stroke();
      if (!st.gear) blitSprite(this.sp('gearice', 90, 90, 45, 45, c => { const R = Brush.rng(4); c.fillStyle = 'rgba(150,214,250,0.72)'; c.beginPath(); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283, r = R(27, 37); c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.closePath(); c.fill(); c.strokeStyle = '#ffffff'; c.lineWidth = 2; c.stroke(); for (let i = 0; i < 6; i++) { const x = -26 + i * 10; A.poly(c, [x - 4, 20, x + 4, 20, x, 30 + R(0, 13)], '#e8f7ff'); } for (let i = 0; i < 8; i++) { c.beginPath(); c.moveTo(R(-24, 24), R(-24, 24)); c.lineTo(R(-24, 24), R(-24, 24)); c.strokeStyle = 'rgba(255,255,255,0.7)'; c.lineWidth = 1.4; c.stroke(); } }), gx, gy);
      const bx = (S + 46) * T, by = (G0 - 12) * T; if (st.bIce > 0) { blitSprite(this.sp('bice', 150, 170, 75, 160, c => { const R = Brush.rng(8); c.fillStyle = 'rgba(140,206,248,0.72)'; c.beginPath(); c.moveTo(-60, 0); for (let i = 0; i <= 10; i++) { const a = Math.PI * (1 + i / 10); c.lineTo(Math.cos(a) * R(52, 64), -72 + Math.sin(a) * R(64, 78)); } c.lineTo(60, 0); c.closePath(); c.fill(); c.strokeStyle = '#ffffff'; c.lineWidth = 2.4; c.stroke(); for (let i = 0; i < 26; i++) { const x = R(-50, 50), y = R(-126, -8), s = R(8, 22); A.poly(c, [x, y - s, x + s * 0.5, y, x, y + s * 0.8, x - s * 0.4, y], 'rgba(255,255,255,' + R(0.12, 0.45) + ')'); } A.cap(c, -40, 40, -142, 14, 3); }), bx, by); if (st.bIce < 5) { ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.6; const R = Brush.rng(3); for (let i = 0; i < (5 - st.bIce) * 4; i++) { let X = bx + R(-48, 48), Y = by - R(8, 110); ctx.beginPath(); ctx.moveTo(X, Y); for (let j = 0; j < 4; j++) ctx.lineTo(X += R(-15, 15), Y += R(-16, 16)); ctx.stroke(); } } }
      if (st.lit) { // the beam
        const k = clamp(st.lit * 2, 0, 1), y = by - 76; ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (const s of [0, Math.PI]) { const a = Math.sin(t * 0.55) * 0.5 + s, g = ctx.createRadialGradient(bx, y, 10, bx, y, 820); g.addColorStop(0, `rgba(255,232,170,${0.55 * k})`); g.addColorStop(0.4, `rgba(255,214,140,${0.2 * k})`); g.addColorStop(1, 'rgba(255,200,120,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(bx, y); ctx.lineTo(bx + Math.cos(a - 0.11) * 820, y + Math.sin(a - 0.11) * 820); ctx.lineTo(bx + Math.cos(a + 0.11) * 820, y + Math.sin(a + 0.11) * 820); ctx.closePath(); ctx.fill(); } ctx.restore();
        ctx.fillStyle = '#fff6d8'; ctx.beginPath(); ctx.ellipse(bx, y, 25, 36, 0, 0, 6.3); ctx.fill(); ctx.fillStyle = '#ffd873'; ctx.beginPath(); ctx.ellipse(bx, y, 25, 36, 0, 0, 6.3); ctx.globalAlpha = 0.35; ctx.fill(); ctx.globalAlpha = 1; Lumen.lamp(bx, y, 420, '#ffd08a', 1.1); }
    }
    // lamps and fires
    for (const l of st.lamps) { if (!see(l.x, l.foot - 40, 180)) continue; const pole = l.kind === 'pole', X = l.x + (pole ? 23 : 0); blitSprite(pole ? this.sp('lamp', 60, 134, 24, 120, A.lantern) : this.sp('fire', 60, 60, 30, 52, A.brazier), l.x, l.foot + 1);
      if (l.on) { const k = Math.min(1, l.t * 4); if (pole) { ctx.fillStyle = '#ffe9a8'; rr(X - 6.5, l.y - 9, 13, 17, 3); ctx.fill(); BLIZ.flame(ctx, X, l.y + 6, 0.5 * k, t); } else BLIZ.flame(ctx, X, l.y + 4, 1.35 * k, t); Lumen.lamp(X, l.y - 4, pole ? 230 : 250, '#ffb057', (0.85 + Math.sin(t * 13 + X) * 0.06) * k); if (!pole && Math.random() < 0.12) FX.sparks(X, l.y - 16, 1, '#ffb057', -1.57, 0.4, 90); }
      else { ctx.fillStyle = 'rgba(170,220,250,0.85)'; if (pole) { rr(X - 8, l.y - 11, 16, 21, 4); ctx.fill(); } A.cap(ctx, X - (pole ? 8 : 18), X + (pole ? 8 : 18), l.y + (pole ? -9 : 2), pole ? 5 : 9, 3); } }
    // snow that comes off the cliff
    for (const b of st.lumps) this.put(this.sp('lump', 54, 54, 27, 27, c => { A.blob(c, 0, 1, 22, 21, '#8fb0dc'); A.blob(c, 2, -2, 20, 19, '#e6f0fd'); A.blob(c, 5, -7, 11, 9, '#ffffff'); for (let i = 0; i < 6; i++) A.blob(c, Math.cos(i) * 14, Math.sin(i * 1.7) * 14, 4, 4, i & 1 ? '#c6d8f0' : '#ffffff'); }), b.x, b.y, b.a);
    Pickups.draw();
    this.drawSled(st, t);
    this.drawRope(st, t);
    // flares
    for (const f of st.flares) { const low = f.stuck && f.t < 1.4 ? 0.55 + 0.45 * Math.sin(f.t * 26) : 1; ctx.save(); ctx.translate(f.x, f.y); ctx.rotate(f.stuck ? 0.5 : f.a); ctx.fillStyle = '#7d1f24'; rr(-9, -3.2, 18, 6.4, 2); ctx.fill(); ctx.fillStyle = '#e8513f'; rr(-8, -2.4, 16, 4.2, 1.6); ctx.fill(); ctx.fillStyle = '#ffe9a8'; ctx.fillRect(-3, -2.4, 3, 4.2); ctx.restore(); if (f.stuck) BLIZ.flame(ctx, f.x + 4, f.y - 2, 0.72 * low, t); else { ctx.fillStyle = '#fff3c8'; circle(f.x, f.y, 5); ctx.fill(); } Lumen.lamp(f.x, f.y - 6, f.stuck ? 260 : 190, '#ff9a4a', 0.95 * low); }
  },

  drawLake(st, L, t) {
    const y = 42 * T, w = st.whale; Pools.draw(); const A = BLIZ.art, W1 = this.sp('whale', 420, 170, 176, 90, c => A.narwhal(c));
    // the narwhal: swimming, turning upright, or bursting through
    const up = w.mode === 'tell' ? clamp(w.t / 0.7, 0, 1) : w.mode === 'strike' ? 1 : clamp(1 - (w.t + 0.5) * 2, 0, 1) * (w.t < 0 ? 1 : 0), e = up * up * (3 - 2 * up), dep = 74 + Math.sin(t * 1.3) * 8 + (w.mode === 'strike' ? 156 - Math.sin(clamp(w.t / 0.78, 0, 1) * Math.PI) * 176 : e * 156);
    ctx.save(); ctx.translate(w.x, y + dep); ctx.scale(w.dir, 1); ctx.rotate(-1.571 * e + Math.sin(t * 2.4) * 0.04 * (1 - e)); blitSprite(W1, 0, 0); ctx.restore();
    // the lake's ice: a clear, thick sheet with snow blown over it
    const V = Cam.view(); let run = null; const seg = (a, b) => {
      const x0 = a * T, x1 = (b + 1) * T; if (x1 < V.x || x0 > V.x + V.w) return; const g = ctx.createLinearGradient(0, y, 0, y + 27); g.addColorStop(0, 'rgba(236,248,255,0.96)'); g.addColorStop(0.35, 'rgba(158,212,246,0.86)'); g.addColorStop(1, 'rgba(70,140,205,0.72)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x0 + 1, y); ctx.lineTo(x1 - 1, y); ctx.lineTo(x1 - 6, y + 20); for (let x = x1 - 14; x > x0 + 6; x -= 17) ctx.lineTo(x, y + 22 + (hash(x | 0, 3) % 9)); ctx.lineTo(x0 + 5, y + 18); ctx.closePath(); ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(x0 + 1, y + 1); ctx.lineTo(x1 - 1, y + 1); ctx.stroke();
      ctx.save(); ctx.beginPath(); ctx.rect(x0, y - 8, x1 - x0, 34); ctx.clip(); for (let k = Math.floor(x0 / 74); k * 74 < x1; k++) { const h = hash(k, 5), X = k * 74 + h % 50, W2 = 18 + (h >>> 5) % 26; ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.ellipse(X, y + 1, W2, 3.6 + (h >>> 9) % 3, 0, Math.PI, 0); ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,0.65)'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(X + 20, y + 2); ctx.lineTo(X + 29, y + 10); ctx.lineTo(X + 24, y + 17); ctx.moveTo(X + 29, y + 10); ctx.lineTo(X + 42, y + 14); ctx.stroke(); } ctx.restore(); };
    for (let c = BZ.lake[0]; c <= BZ.lake[1] + 1; c++) { const on = c <= BZ.lake[1] && L.grid[42][c] === '%'; if (on && run === null) run = c; else if (!on && run !== null) { seg(run, c - 1); run = null; } }
    // the warning: cracks that shoot out from where it will come up
    if (w.mode === 'tell') { const k = clamp(w.t / 1.05, 0, 1), R = Brush.rng(Math.round(w.hx)); ctx.strokeStyle = k > 0.6 && Math.sin(w.t * 40) > 0 ? '#ffffff' : '#1d4a86'; ctx.lineWidth = 2.6; for (let i = 0; i < 9; i++) { let X = w.hx + R(-5, 5), Y = y + 3, a = R(0, 3.14); ctx.beginPath(); ctx.moveTo(X, Y); for (let j = 0; j < 3; j++) { a += R(-0.5, 0.5); X += Math.cos(a) * 26 * k; Y = Math.min(y + 24, Y + Math.sin(a) * 9 * k); ctx.lineTo(X, Y); } ctx.stroke(); } ctx.fillStyle = 'rgba(255,255,255,0.85)'; ctx.beginPath(); ctx.ellipse(w.hx, y + 1, 48, 9 * k, 0, Math.PI, 0); ctx.fill(); }
    for (const h of st.holes) { ctx.fillStyle = '#e8f7ff'; const X = h.c * T; for (let i = 0; i < 2; i++) { const q = hash(h.c, i + 3), xx = X + 6 + q % 16, yy = y + 14 + Math.sin(t * 2 + q) * 2; ctx.save(); ctx.translate(xx, yy); ctx.rotate(Math.sin(t + q) * 0.3); ctx.fillRect(-6, -3, 12, 6); ctx.restore(); } }
  },

  drawCave(st, see, t) {
    const A = BLIZ.art, gy = 42 * T, y = st.yeti; if (!see(141 * T, 36 * T, 900)) return;
    st.pill.forEach(q => { const h = 14 * T + 4; if (q.hp > 0) { blitSprite(this.sp('col' + q.i + Math.min(3, 5 - q.hp), 130, h + 30, 65, h + 12, c => A.column(c, h, 3 + q.i * 4, Math.min(3, 5 - q.hp))), q.x + (q.hit > 0 ? Math.sin(q.hit * 90) * 4 : 0), gy); Lumen.lamp(q.x + 10, gy - 160, 130, '#7fc8ff', 0.4); } else { blitSprite(this.sp('stub' + q.i, 130, 80, 65, 60, c => { const R = Brush.rng(9 + q.i); for (let i = 0; i < 8; i++) { const x = -40 + i * 11, l = R(14, 46); A.poly(c, [x - 9, 4, x + R(-6, 6), -l, x + 10, 4], i & 1 ? '#5fa8e6' : '#c6ecff'); } }), q.x, gy); blitSprite(this.sp('stubU' + q.i, 130, 100, 65, 8, c => { const R = Brush.rng(19 + q.i); for (let i = 0; i < 8; i++) { const x = -40 + i * 11, l = R(20, 70); A.poly(c, [x - 9, 0, x + R(-6, 6), l, x + 10, 0], i & 1 ? '#5fa8e6' : '#c6ecff'); } }), q.x, 28 * T - 2); } });
    if (y.mode !== 'gone') {
      const jit = Math.sin(t * 34) * 3, cover = y.mode === 'dazzle' ? Object.assign([[-48 + jit, -250], [18 - jit, -252]], { over: true }) : null, sw = y.swat > 0 ? [[-72 - Math.sin(y.swat / 0.5 * Math.PI) * 130, -110 - Math.sin(y.swat / 0.5 * 1.57) * 60], null] : null, sh = y.mode === 'shield' ? Object.assign([[-92, -262], [120, -60]], { over: true }) : null;
      if (y.buried) { const u = clamp((y.t - 1.5) / 0.25, 0, 1); ctx.save(); ctx.beginPath(); ctx.rect(y.x - 300, gy - 420, 600, 421); ctx.clip(); BLIZ.yeti(y.x, gy + 80 * u, { arm: [2.9, -2.9], jaw: y.woke ? 1 : 0.2, look: -1, eyes: y.woke ? 'open' : 'shut' }); ctx.restore(); }
      else BLIZ.yeti(y.x, gy, { arm: y.arm, hand: cover || sw || sh, look: y.look, head: y.head, jaw: y.jaw, lift: y.lift, eyes: y.mode === 'sleep' || y.mode === 'dazzle' ? 'shut' : 'open' });
      if (y.mode === 'sleep') for (let i = 0; i < 3; i++) { const u = (t * 0.4 + i / 3) % 1; ctx.globalAlpha = Math.sin(u * 3.14); text('Z', y.x - 70 - u * 40, gy - 290 - u * 60, 14 + u * 14, '#dff0ff', 'center'); ctx.globalAlpha = 1; }
      if (y.mode === 'throw' && y.t > 0.3 && !y.shot) { const a = y.arm[0]; this.put(this.ball(), y.x - 72 - Math.sin(a) * 158, gy - 190 + Math.cos(a) * 158, 0, clamp((y.t - 0.3) * 4, 0, 1), clamp((y.t - 0.3) * 4, 0, 1)); }
      if (y.mode !== 'sleep' && !y.buried) Lumen.lamp(y.x - 60, gy - 240, 200, '#bfe0ff', 0.35);
    }
    if (y.buried) blitSprite(this.sp('heap', 360, 200, 180, 176, c => { const R = Brush.rng(12); for (let i = 0; i < 34; i++) { const u = i / 34, x = -160 + (i * 97 % 320), m = 150 * (1 - Math.abs(x) / 180), yy = -R(0, m), s = Math.min(R(16, 40), 8 - yy * 1.5 + 6); A.poly(c, [x - s, yy + s * 0.6, x - s * 0.4, yy - s * 0.7, x + s * 0.7, yy - s * 0.5, x + s, yy + s * 0.7], ['#5fa8e6', '#8fcaf4', '#c6ecff', '#4f8fd0'][i % 4]); A.poly(c, [x - s * 0.4, yy - s * 0.7, x + s * 0.7, yy - s * 0.5, x + s * 0.1, yy], 'rgba(255,255,255,0.6)'); void u; } A.cap(c, -170, 170, 8, 46, 6); }), y.x, gy);
    for (const b of y.balls) this.put(this.ball(), b.x, b.y, b.a); for (const s of y.ices) { ctx.fillStyle = 'rgba(20,30,80,0.3)'; ctx.beginPath(); ctx.ellipse(s.x, gy - 1, 16 + Math.sin(t * 14) * 2, 3.6, 0, 0, 6.3); ctx.fill(); this.put(this.sp('dagger', 34, 90, 17, 30, c => { A.poly(c, [-12, -28, 12, -28, 7, 10, 0, 56, -7, 10], '#4f9fe0'); A.poly(c, [0, -28, 12, -28, 7, 10, 0, 56], '#c6ecff'); }), s.x + (s.t < 0.75 ? Math.sin(s.t * 60) * 2 : 0), s.y); }
  },
  ball() { return this.sp('ball', 60, 60, 30, 30, c => { BLIZ.art.blob(c, 0, 1, 25, 25, '#7f9fce'); BLIZ.art.blob(c, 2, -2, 23, 23, '#dce9fa'); BLIZ.art.blob(c, 6, -8, 13, 11, '#ffffff'); const R = Brush.rng(3); for (let i = 0; i < 12; i++) BLIZ.art.blob(c, R(-16, 16), R(-16, 16), R(2, 4), R(2, 3), i & 1 ? '#b9cfec' : '#ffffff'); }); },

  // the slope: snow over blue ice and rock, cut by crevasses
  tunnelBack(st) {
    const V = Cam.view(), X0 = BZ.x0, [a, b] = BZ.tunnel, d0 = Math.max(a, V.x - X0 - 20), d1 = Math.min(b, V.x + V.w - X0 + 20); if (d0 >= d1 || V.y + V.h < BZ.y0) return;
    const roof = this.roof, g = ctx.createLinearGradient(0, V.y, 0, V.y + V.h); g.addColorStop(0, '#0e1c44'); g.addColorStop(0.55, '#1c3d78'); g.addColorStop(1, '#2c66a6'); ctx.fillStyle = g; ctx.beginPath(); for (let d = d0; d < d1 + 20; d += 20) ctx.lineTo(X0 + Math.min(d, d1), roof(d) - 20); for (let d = d1; d > d0 - 20; d -= 20) ctx.lineTo(X0 + Math.max(d, d0), BZ.at(d) + 20); ctx.closePath(); ctx.fill();
    ctx.save(); ctx.clip(); const cr = i => this.sp('tc' + i, 220, 260, 110, 236, c => { const R = Brush.rng(40 + i); for (let k = 0; k < 9; k++) { const an = -1.57 + (k - 4) * 0.2 + R(-0.1, 0.1), l = R(70, 220), w = R(9, 20), X = Math.cos(an), Y = Math.sin(an); BLIZ.art.poly(c, [-Y * w, X * w, X * l * 0.86 - Y * w, Y * l * 0.86 + X * w, X * l, Y * l, 0, 0], ['#2f6fb8', '#3f63b4', '#2c86b0'][i % 3]); BLIZ.art.poly(c, [Y * w, -X * w, X * l * 0.86 + Y * w, Y * l * 0.86 - X * w, X * l, Y * l, 0, 0], ['#6fb8ee', '#8f9ff0', '#6fd8e8'][i % 3]); } });
    for (let k = Math.floor((d0 - 200) / 150); k * 150 < d1 + 200; k++) { const h = hash(k, 21), d = k * 150 + h % 90, up = h & 64; this.put(cr(h % 3), X0 + d, up ? roof(d) - 10 : BZ.at(d) + 26, 0, (h & 32 ? -1 : 1) * (0.6 + (h >>> 8) % 40 / 60), (up ? -1 : 1) * (0.6 + (h >>> 8) % 40 / 60)); if (h % 3 === 0) Lumen.lamp(X0 + d, up ? roof(d) + 40 : BZ.at(d) - 30, 170, ['#6fc4ff', '#9fa4ff', '#6fe4f0'][h % 3], 0.6); } ctx.restore();
  },
  roof: d => BZ.at(d) - 262 + Math.sin(d * 0.011) * 18 + Math.sin(d * 0.031) * 8 - 340 * (clamp((BZ.tunnel[0] + 170 - d) / 170, 0, 1) ** 2 + clamp((d - BZ.tunnel[1] + 170) / 170, 0, 1) ** 2),
  drawSlope(st, t) {
    const V = Cam.view(), X0 = BZ.x0, A = BLIZ.art, a = Math.max(0, V.x - X0 - 40), b = Math.min(BZ.len, V.x + V.w - X0 + 40); if (a >= b || V.y + V.h < BZ.y0 - 200) return;
    const bot = V.y + V.h + 20, ph = t; void ph;
    // trees and rocks behind the edge
    const inT = d => d > BZ.tunnel[0] - 60 && d < BZ.tunnel[1] + 40, inP = d => d > BZ.pond[0] - 40 && d < BZ.pond[1] + 40;
    for (let k = Math.floor((a - 200) / 118); k * 118 < b + 200; k++) { const h = hash(k, 11), d = k * 118 + h % 80; if (d < 30 || d > BZ.len - 100 || BZ.gapAt(d) || BZ.gapAt(d - 40) || BZ.gapAt(d + 40) || inT(d) || inP(d) || (d > 16700 && d < 17900)) continue; const v = h % 9; if (v < 6) { const s = 110 + (h >>> 7) % 3 * 60; blitSprite(this.sp('tr' + s + v % 3, s + 40, s * 1.2 + 24, s / 2 + 20, s * 1.2 + 8, c => Brush.tree(c, 0, 0, s, { leaf: ['#345c6e', '#3c6a78', '#2f5468'][v % 3], trunk: '#4a3a44', snow: '#f4f9ff' }, 20 + v + s, 'pine')), X0 + d, BZ.at(d) + 12); } else if (v < 8) { const s = 26 + (h >>> 7) % 3 * 12; blitSprite(this.sp('rk' + s, s * 3, s * 3, s * 1.5, s * 2.4, c => Brush.rock(c, 0, 0, s, { mid: '#6f86ae', snow: '#f4f9ff' }, s)), X0 + d, BZ.at(d) + 8); } else blitSprite(this.sp('fl', 60, 80, 16, 70, A.flag), X0 + d, BZ.at(d) + 2); }
    for (const g of BZ.gaps) { const d = g[0] - 300; if (d > a - 60 && d < b + 60) { if (g[2] !== 2) blitSprite(this.sp('sg' + (g[2] || 0), 90, 130, 45, 116, c => A.hopSign(c, !!g[2])), X0 + d, BZ.at(d) + 4); } }
    if (a < 16900 && b > 16400) for (const d of [16520, 16700]) blitSprite(this.sp('sg1', 90, 130, 45, 116, c => A.hopSign(c, true)), X0 + d, BZ.at(d) + 4);
    // the ground in pieces between the crevasses
    const cuts = BZ.gaps.filter(g => g[1] > a && g[0] < b); let from = a; const piece = (p, q) => {
      if (q - p < 2) return; const pts = []; for (let d = p; d < q; d += 14) pts.push([X0 + d, BZ.at(d)]); pts.push([X0 + q, BZ.at(q)]); const top = Math.min(pts[0][1], pts[pts.length - 1][1]);
      const path = () => { ctx.beginPath(); ctx.moveTo(pts[0][0] + 10, bot); ctx.lineTo(pts[0][0], pts[0][1] + 40); for (const [x, y] of pts) ctx.lineTo(x, y); const e = pts[pts.length - 1]; ctx.lineTo(e[0], e[1] + 40); ctx.lineTo(e[0] - 10, bot); ctx.closePath(); };
      path(); const g = ctx.createLinearGradient(0, top, 0, top + 620); g.addColorStop(0, '#a9c8ec'); g.addColorStop(0.3, '#6f98cf'); g.addColorStop(0.65, '#41639f'); g.addColorStop(1, '#22386c'); ctx.fillStyle = g; ctx.fill(); ctx.save(); path(); ctx.clip();
      for (let k = Math.floor(p / 64) - 1; k * 64 < q + 64; k++) for (let j = 0; j < 6; j++) { const h = hash(k, j + 31), d = k * 64 + h % 60, X = X0 + d, Y = BZ.at(d) + 52 + j * 62 + (h >>> 6) % 50, s = 14 + (h >>> 12) % 26; if (Y > bot) break; ctx.fillStyle = h & 4 ? 'rgba(196,226,250,0.2)' : 'rgba(24,42,92,0.24)'; ctx.beginPath(); ctx.moveTo(X - s, Y + 6); ctx.lineTo(X - s * 0.3, Y - s * 0.6); ctx.lineTo(X + s, Y - s * 0.2); ctx.lineTo(X + s * 0.6, Y + s * 0.6); ctx.closePath(); ctx.fill(); }
      const line = (o, lw, col) => { ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y + o) : ctx.moveTo(x, y + o))); ctx.stroke(); }; ctx.lineJoin = 'round'; line(24, 34, '#c3d9f3'); line(16, 32, '#dfebfa'); line(9, 20, '#ffffff'); line(30, 2, 'rgba(120,160,215,0.6)');
      // sledge tracks and sparkles
      for (let k = Math.floor(p / 46); k * 46 < q; k++) { const h = hash(k, 51), d = k * 46 + h % 40; ctx.fillStyle = 'rgba(150,182,226,0.55)'; ctx.beginPath(); ctx.ellipse(X0 + d, BZ.at(d) + 13 + h % 9, 9 + h % 14, 2, 0, 0, 6.3); ctx.fill(); } ctx.restore();
      // icicles down the lips of the crevasses
      ctx.fillStyle = '#e8f7ff'; for (const [d, s] of [[p, 1], [q, -1]]) if (BZ.gaps.some(z => z[0] === d || z[1] === d)) for (let i = 0; i < 4; i++) { const x = X0 + d + s * (2 + i * 7), l = 14 + hash(d, i) % 20, y = BZ.at(d) + 16; ctx.beginPath(); ctx.moveTo(x - 4, y); ctx.lineTo(x + 4, y); ctx.lineTo(x - s * 2, y + l); ctx.closePath(); ctx.fill(); } };
    for (const g of cuts) { // the dark between, with a blue glow far down
      const x0 = X0 + g[0], x1 = X0 + g[1], y0 = Math.min(BZ.at(g[0]), BZ.at(g[1])) + 20, q = ctx.createLinearGradient(0, y0, 0, y0 + 330); q.addColorStop(0, '#4f86cc'); q.addColorStop(0.25, '#2c559c'); q.addColorStop(1, '#0c1840');
      if (g[2] !== 2) { ctx.fillStyle = q; ctx.beginPath(); ctx.moveTo(x0 - 10, bot); ctx.lineTo(x0 - 10, y0 + 4); for (let i = 1; i < 6; i++) ctx.lineTo(x0 + (x1 - x0) * i / 6, y0 + 10 + (hash(g[0], i) % 13) + (BZ.at(g[1]) - BZ.at(g[0])) * i / 6); ctx.lineTo(x1 + 10, BZ.at(g[1]) + 20); ctx.lineTo(x1 + 10, bot); ctx.closePath(); ctx.fill(); ctx.strokeStyle = 'rgba(190,224,252,0.5)'; ctx.lineWidth = 2; for (let i = 1; i < 5; i++) { const X = x0 + (x1 - x0) * i / 5; ctx.beginPath(); ctx.moveTo(X, y0 + 26); ctx.lineTo(X + 7, y0 + 70); ctx.lineTo(X - 3, y0 + 120 + (hash(i, g[0]) % 40)); ctx.stroke(); } }
      else { const z = ctx.createLinearGradient(0, y0 + 60, 0, y0 + 420); z.addColorStop(0, 'rgba(190,210,238,0)'); z.addColorStop(0.5, 'rgba(120,150,200,0.55)'); z.addColorStop(1, 'rgba(20,38,88,0.95)'); ctx.fillStyle = z; ctx.fillRect(x0 - 8, y0 + 60, x1 - x0 + 16, bot); } }
    for (const g of cuts) { piece(from, Math.max(from, g[0])); from = g[1]; } piece(from, b);
    // the lower lake: open water between sheets, narwhals that leap over the sled
    if (b > BZ.pond[0] && a < BZ.pond[1]) {
      const p = Math.max(a, BZ.pond[0]), q = Math.min(b, BZ.pond[1]), bed = d => 175 * Math.pow(Math.sin(clamp((d - BZ.pond[0]) / (BZ.pond[1] - BZ.pond[0]), 0.001, 0.999) * Math.PI), 0.35), y = BZ.at((p + q) / 2), cut = BZ.gaps.filter(g => g[0] > BZ.pond[0] && g[1] < BZ.pond[1]);
      const g = ctx.createLinearGradient(0, y, 0, y + 190); g.addColorStop(0, '#58b4e6'); g.addColorStop(0.4, '#2c7fc4'); g.addColorStop(1, '#153a7c'); ctx.fillStyle = g; ctx.beginPath(); for (let d = p; d < q; d += 12) ctx.lineTo(X0 + d, BZ.at(d) + 12); ctx.lineTo(X0 + q, BZ.at(q) + 12); for (let d = q; d > p; d -= 12) ctx.lineTo(X0 + d, BZ.at(d) + 12 + bed(d)); ctx.lineTo(X0 + p, BZ.at(p) + 12 + bed(p)); ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(20,44,96,0.5)'; for (let i = 0; i < 9; i++) { const d = BZ.pond[0] + 90 + i * 128 + Math.sin(t * 0.7 + i * 2) * 40, Y = BZ.at(d) + 60 + (i * 37) % 70, f = Math.cos(t * 0.7 + i * 2) > 0 ? 1 : -1; if (d < p || d > q) continue; ctx.beginPath(); ctx.ellipse(X0 + d, Y, 15, 6, 0, 0, 6.3); ctx.moveTo(X0 + d - f * 12, Y); ctx.lineTo(X0 + d - f * 25, Y - 7); ctx.lineTo(X0 + d - f * 25, Y + 7); ctx.fill(); }
      const sheet = (u, v) => { if (v <= u) return; const z = ctx.createLinearGradient(0, y, 0, y + 28); z.addColorStop(0, '#f4fbff'); z.addColorStop(0.4, 'rgba(178,222,248,0.95)'); z.addColorStop(1, 'rgba(96,166,222,0.8)'); ctx.fillStyle = z; ctx.beginPath(); for (let d = u; d < v; d += 14) ctx.lineTo(X0 + d, BZ.at(d)); ctx.lineTo(X0 + v, BZ.at(v)); for (let d = v; d > u; d -= 14) ctx.lineTo(X0 + d, BZ.at(d) + 22 + (hash(d | 0, 4) % 8)); ctx.closePath(); ctx.fill(); }; let f0 = p; for (const c of cut) { sheet(f0, Math.min(q, c[0])); f0 = Math.max(p, c[1]); } sheet(f0, q);
      ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 1.6; for (let k = Math.floor(p / 90); k * 90 < q; k++) { const d = k * 90 + hash(k, 8) % 50; if (d > BZ.pond[0] && d < BZ.pond[1] - 40 && !BZ.gapAt(d) && !BZ.gapAt(d + 36)) { const Y = BZ.at(d); ctx.beginPath(); ctx.moveTo(X0 + d, Y + 5); ctx.lineTo(X0 + d + 14, Y + 14); ctx.lineTo(X0 + d + 8, Y + 22); ctx.moveTo(X0 + d + 14, Y + 14); ctx.lineTo(X0 + d + 36, Y + 18); ctx.stroke(); } }
    }
    for (const w of st.pod || []) if (w.t >= 0 && w.t < 1.35) { const u = w.t / 1.35, x = X0 + w.d - 90 + 280 * u, y = BZ.at(w.d) + 60 - Math.sin(u * Math.PI) * 300; this.put(this.sp('whale', 420, 170, 176, 90, c => A.narwhal(c)), x, y, Math.cos(u * Math.PI) * -0.95, 0.9, 0.9); }
    // the roof of the tunnel
    if (b > BZ.tunnel[0] && a < BZ.tunnel[1]) { const p = Math.max(a, BZ.tunnel[0]), q = Math.min(b, BZ.tunnel[1]); ctx.fillStyle = '#16244c'; ctx.beginPath(); ctx.moveTo(X0 + p, V.y - 10); for (let d = p; d < q; d += 16) ctx.lineTo(X0 + d, this.roof(d)); ctx.lineTo(X0 + q, this.roof(q)); ctx.lineTo(X0 + q, V.y - 10); ctx.closePath(); ctx.fill(); ctx.strokeStyle = '#5f8fd0'; ctx.lineWidth = 4; ctx.beginPath(); for (let d = p; d < q; d += 16) ctx.lineTo(X0 + d, this.roof(d)); ctx.stroke(); for (let k = Math.floor(p / 40); k * 40 < q; k++) { const h = hash(k, 61), d = k * 40 + h % 30, l = 18 + (h >>> 5) % 46, y = this.roof(d); ctx.fillStyle = h & 8 ? '#8fcaf4' : '#dff3ff'; ctx.beginPath(); ctx.moveTo(X0 + d - 6, y - 2); ctx.lineTo(X0 + d + 6, y - 2); ctx.lineTo(X0 + d, y + l); ctx.closePath(); ctx.fill(); } }
    // what is in the way
    for (const d of BZ.bars) if (st.broke[d] === undefined && d > a - 80 && d < b + 80) this.put(this.sp('bar', 130, 150, 65, 130, A.barrier), X0 + d, BZ.at(d) + 2, 0.12);
    for (const d of BZ.curts) if (d > a - 90 && d < b + 90) { blitSprite(this.sp('arch', 170, 250, 85, 226, A.arch), X0 + d, BZ.at(d) + 2); if (!st.broke[d]) blitSprite(this.sp('cur', 100, 200, 50, 8, c => { c.translate(-38, 0); A.spikes(c, 76, 168, 9); }), X0 + d, BZ.at(d) - 174); }
  },
  drawSled(st, t) {
    const q = st.sled, X0 = BZ.x0; if (q.done && !Cam.see(X0 + q.d, q.y, 300)) return; if (!q.on && !q.done && !Cam.see(BZ.sledX, BZ.y0, 300)) return;
    const x = q.on || q.done ? X0 + q.d : BZ.sledX, y = q.on || q.done ? q.y : BZ.y0, a = (q.on ? q.a : q.done ? 0.1 : 0) + (q.spin > 0 ? Math.sin(q.spin * 30) * 0.16 : 0); this.put(this.sp('sled', 160, 80, 72, 60, BLIZ.art.sled), x, y + 1, a, 1 + (q.sq || 0) * 0.05, 1 - (q.sq || 0) * 0.16);
    const lx = x + 58 * Math.cos(a) + 40 * Math.sin(a), ly = y + 58 * Math.sin(a) - 40 * Math.cos(a) + Math.sin(t * 9) * 1; ctx.fillStyle = '#5b3a24'; rr(lx - 5, ly - 2, 10, 14, 2.5); ctx.fill(); ctx.fillStyle = '#ffe9a8'; rr(lx - 3.4, ly + 1, 6.8, 9, 2); ctx.fill(); Lumen.lamp(lx, ly + 5, 220, '#ffc070', 0.8);
  },
  drawRope(st, t) {
    const [a, b] = G.players; if (!a.alive || !b.alive || st.sled.on) return; const ax = a.x + a.w / 2, ay = a.y + a.h * 0.72, bx = b.x + b.w / 2, by = b.y + b.h * 0.72, d = Math.hypot(ax - bx, ay - by), climb = st.up[0] === 'rope' || st.up[1] === 'rope', sag = climb ? 0 : clamp((330 - d) * 0.32, 4, 34), foot = Math.max(a.y + a.h, b.y + b.h) - 1;
    const my = Math.min(foot + 3, (ay + by) / 2 + sag), mx = (ax + bx) / 2; ctx.lineCap = 'round'; for (const [col, w] of [['#4a2c22', 5], ['#ffd873', 2.6]]) { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(ax, ay); ctx.quadraticCurveTo(mx, my, bx, by); ctx.stroke(); } ctx.strokeStyle = 'rgba(150,80,40,0.7)'; ctx.lineWidth = 1.4; ctx.setLineDash([3, 4]); ctx.beginPath(); ctx.moveTo(ax, ay); ctx.quadraticCurveTo(mx, my, bx, by); ctx.stroke(); ctx.setLineDash([]); void t;
  },

  drawTop() {
    const st = G.mst, ps = G.players, [pip, bo] = ps, t = reduceMotion ? 0 : G.clock, q = st.sled;
    // the flare in Pip's hand, the pick in Bo's
    if (pip.alive) { const f = pip.face || 1, up = st.up[0], x = pip.x + pip.w / 2 + f * (up ? 9 : 15), y = pip.y + pip.h - (up ? 30 : 13) - (st.kickT > 0 ? 8 : 0); ctx.save(); ctx.translate(x, y); ctx.rotate(f * (st.kickT > 0 ? 0.9 : 0.25)); ctx.fillStyle = '#7d1f24'; rr(-3.4, -9, 6.8, 17, 2.4); ctx.fill(); ctx.fillStyle = '#e8513f'; rr(-2.4, -8, 4.8, 15, 2); ctx.fill(); ctx.fillStyle = '#ffe9a8'; ctx.fillRect(-2.4, -4, 4.8, 3); ctx.restore(); if (st.shotT < 0.2) { BLIZ.flame(ctx, x + f * 2, y - 8, 0.5, t); if (Math.random() < 0.3) FX.sparks(x + f * 2, y - 14, 1, '#ffc06a', -1.57, 0.8, 80); } Lumen.lamp(x, y - 10, 185, '#ffa85c', 0.8 + Math.sin(t * 15) * 0.05); }
    if (bo.alive) { const f = bo.face || 1, s = st.swing, up = st.up[1], u = s > 0 ? 1 - s / 0.3 : 1, a = s > 0 ? -1.5 + Math.sin(Math.min(1, u * 1.6) * 1.57) * 3.1 : up === 'ice' ? 0.7 + Math.sin(G.time * 13) * 0.5 : -0.55; ctx.save(); ctx.translate(bo.x + bo.w / 2 + f * (up ? 6 : 12), bo.y + bo.h - (up ? 32 : 12)); ctx.scale(f, 1); BLIZ.pick(ctx, 0, 0, a, 1.08); if (s > 0.08) { ctx.strokeStyle = `rgba(235,246,255,${s * 2.4})`; ctx.lineWidth = 7; ctx.beginPath(); ctx.arc(0, -4, 27, -2.6 + u, 0.3 + u * 0.6); ctx.stroke(); } ctx.restore(); Lumen.lamp(bo.x + 11, bo.y + 10, 110, '#bfe0ff', 0.35); }
    Props.draw('front');
    // dark firs close to the lens tear past
    if (q.on && q.d < BZ.tunnel[0] - 300 || q.on && q.d > BZ.tunnel[1] + 400 && q.d < 16500) { const V = Cam.view(), P = 1.75, w = 1500; for (let k = 0; k < 2; k++) { const u = (((k * 760 + 300 - V.x * (P - 1)) % w) + w) % w - 260, x = V.x + u; ctx.globalAlpha = 0.9; blitSprite(artSprite('bzfir' + k, 340, 560, 170, 540, c => { const cv = document.createElement('canvas'); cv.width = 340; cv.height = 560; const g = cv.getContext('2d'); g.translate(170, 540); Brush.tree(g, 0, 0, 470, { leaf: '#16284a', lite: '#24406c', dark: '#0f1c38', deep: '#0b152c', trunk: '#101a34', snow: false }, 7 + k, 'pine'); c.drawImage(Brush.blur(cv, 4), -170, -540, 340, 560); }), x, V.y + V.h + 300); ctx.globalAlpha = 1; } }
    // snow and whiteout over everything; every light melts a hole in it
    const k = 1 - st.clear, tun = q.on && q.d > BZ.tunnel[0] + 100 && q.d < BZ.tunnel[1] - 100, cave = st.part === 4 && !st.sled.on && Math.max(pip.x, bo.x) > 123 * T && Math.max(pip.x, bo.x) < 158 * T; if (!tun) BLIZ.flakes(1, k * (cave ? 0.25 : 1), 1 + st.gust * 1.6, q.on ? q.v : 0);
    const li = []; if (pip.alive) li.push([pip.x + 11, pip.y + 4, st.part === 6 ? 190 : 250, 1]); if (bo.alive) li.push([bo.x + 11, bo.y + 8, st.part === 6 ? 130 : 190, 0.94]); for (const f of st.flares) li.push([f.x, f.y, f.stuck ? 220 : 170, 1]); for (const l of st.lamps) if (l.on) li.push([l.x + (l.kind === 'pole' ? 23 : 0), l.y + 20, 205, 1]); if (st.lit) li.push([(BZ.gx + 46) * T, (BZ.gy - 14) * T, 300 + st.lit * 900, 1]);
    BLIZ.fog(st.fog, li, 1 + st.gust); if (!tun && !cave) BLIZ.flakes(2, k * (0.7 + st.gust), 1 + st.gust * 1.4, q.on ? q.v : 0);
    this.drawAvalanche(st, t);
    if (st.gust > 0.05) { ctx.save(); const s = canvas.width / W; ctx.setTransform(s, 0, 0, s, 0, 0); ctx.strokeStyle = `rgba(255,255,255,${0.5 * st.gust})`; ctx.lineCap = 'round'; for (let i = 0; i < 16; i++) { const h = hash(i, 33), y = (h % 540), x = W + 200 - ((t * (900 + h % 500) + h % 1400) % 1500); ctx.lineWidth = 1 + h % 3; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 80, y + Math.sin(t * 3 + i) * 14, x + 170 + h % 90, y - 4); ctx.stroke(); } ctx.restore(); }
    if (st.white > 0) { ctx.save(); const s = canvas.width / W; ctx.setTransform(s, 0, 0, s, 0, 0); ctx.fillStyle = `rgba(244,249,255,${st.white})`; ctx.fillRect(0, 0, W, H); ctx.restore(); }
  },

  // the avalanche, and who is riding it
  drawAvalanche(st, t) {
    const q = st.sled; if (!st.av.on || (q.done && q.lead > 2400)) return; const run = q.on || q.done, X = run ? Math.min(BZ.x0 + q.d - 34 - q.lead * 0.32, BZ.x0 + 17160) : st.av.x, foot = x => (x < BZ.x0 ? BZ.y0 : BZ.at(x - BZ.x0)), h = run ? 190 : 300;
    if (q.done && q.lead > 1500) return;
    BLIZ.avalanche(X, foot, h, t, !run ? null : () => { // surfing on a slab of ice
      const V = Cam.view(), x = Math.max(X - 100, V.x + 96) + Math.sin(t * 1.3) * 10, y = Math.max(foot(x) - h * 0.8, V.y + 196) + Math.sin(t * 4.2) * 9, r = 0.16 + Math.sin(t * 2.6) * 0.09; BLIZ.yeti(x, y, { s: 0.52, hand: [[-168, -196 + Math.sin(t * 5) * 22], [170, -208 + Math.cos(t * 5) * 22]], look: 1, jaw: 0.5 + 0.4 * Math.sin(t * 6), rot: r, head: Math.sin(t * 3) * 5 });
      ctx.save(); ctx.translate(x, y + 4); ctx.rotate(r); ctx.fillStyle = '#4f9fe0'; ctx.beginPath(); ctx.moveTo(-92, -4); ctx.lineTo(70, -8); ctx.lineTo(98, -20); ctx.lineTo(78, 12); ctx.lineTo(-74, 15); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#d6f0ff'; ctx.beginPath(); ctx.moveTo(-92, -4); ctx.lineTo(70, -8); ctx.lineTo(98, -20); ctx.lineTo(74, 0); ctx.lineTo(-80, 5); ctx.closePath(); ctx.fill(); ctx.restore(); });
  },

  hud() {
    const st = G.mst, ps = G.players, [pip, bo] = ps, q = st.sled, S = BZ.gx, G0 = BZ.gy; HUD.count(0, c => { c.scale(1.1, 1.1); PICKUP_ART.mallow(c, 0); }, Pickups.got, Pickups.total); if (G.mode !== 'play' || st.white > 0.5) return;
    if (q.on) { // a prompt just before each thing, for whoever it is for; after the first three of a kind the signs do
      const d = q.d, spot = k => ({ at: [BZ.x0 + d + (k ? 78 : -78), q.y - 58] }), at = (x, from, to) => x - d > to && x - d < from; for (const g of BZ.gaps) { if (g[2] === 2) { if (d > 16500 && d < BZ.ramp[1]) ps.forEach((p, k) => { if (!q.armed[k]) HUD.prompt(k, 'jump', 'Both!', spot(k)); }); } else if (at(g[0], 330, 0) && !q.air && (g[2] || g[0] < 8000)) ps.forEach((p, k) => HUD.prompt(k, 'jump', g[2] ? 'Both!' : 'Hop', spot(k))); }
      for (const x of BZ.bars) if (st.broke[x] === undefined && at(x, 330, 20)) HUD.prompt(1, 'act', 'Smash!', spot(1)); for (const x of BZ.curts) if (!st.broke[x] && at(x, 800, 60) && !st.flares.length) HUD.prompt(0, 'act', 'Melt it!', spot(0));
      return;
    }
    const near = (p, x, y, r) => p.alive && Math.hypot(p.x + p.w / 2 - x, p.y + p.h / 2 - y) < r;
    for (const b of st.ice) if (b.hp > 0) { const x = (b.x + b.w / 2) * T, y = (b.y + b.h - 1) * T; if (b.kind === 'pick' && near(bo, x, y, 110)) HUD.prompt(1, 'act', 'Smash'); if (b.kind === 'melt' && near(pip, x, y, 330)) HUD.prompt(0, 'act', 'Melt'); }
    if (st.part <= 1 && !st.lamps[0].on && near(pip, st.lamps[0].x, st.lamps[0].y, 260)) HUD.prompt(0, 'act', 'Light it');
    BZ.faces.forEach(([c, foot, top]) => { const x = c * T, y = foot * T; if (bo.alive && Math.abs(bo.x + bo.w - x) < 60 && bo.y + bo.h > y - 20 && bo.y + bo.h < y + 4) HUD.prompt(1, 'jump', 'Hold to climb'); if (pip.alive && bo.alive && bo.y + bo.h <= top * T + 4 && bo.x > x - 10 && pip.x < x && pip.y + pip.h > top * T + 40 && pip.y + pip.h < y + 4) { if (Math.abs(pip.x + pip.w - x) < 70) HUD.prompt(0, 'jump', 'Hold: up the rope'); else HUD.point(x - 14, y - 30, { id: 0 }); } });
    if (st.lumps.length && st.lumps[0].t < 1.2) HUD.prompt(0, 'act', 'Shoot it');
    const w = st.whale; if (st.part === 3 && !st.lureOK) { if (st.flares.some(f => f.stuck && f.x > 63 * T)) st.lureOK = G.time > 1; for (const x of BZ.ridges) if (near(bo, x * T, 41 * T, 120)) HUD.prompt(0, 'act', 'Lure it away'); } void w;
    const y = st.yeti; if (st.part === 4 && !st.av.on) { if (y.mode === 'throw' || y.mode === 'stomp' || y.mode === 'idle') HUD.prompt(0, 'act', 'In its eyes!'); if (y.mode === 'dazzle') for (const z of st.pill) if (z.hp > 0) { if (near(bo, z.x, 41 * T, 70)) HUD.prompt(1, 'act', 'Break it'); else HUD.point(z.x, 38.6 * T, { id: 1 }); break; } }
    if (st.av.on && !q.done) ps.forEach((p, k) => { if (!(st.aboard && st.aboard[k])) HUD.point(BZ.sledX, 40.4 * T, { id: k }); });
    if (st.part === 6) {
      if (st.gustT < 0.8 && !st.lit) ps.forEach((p, k) => { if (p.alive && p.x > (S + 5) * T && p.x < (S + 27) * T && p.y > (G0 - 5) * T) HUD.prompt(k, 'down', 'Duck!'); });
      const l = st.lamps.find(z => !z.on && near(pip, z.x, z.y, 400) && z.x > S * T); if (l && st.gustT > 0.8) HUD.prompt(0, 'act', 'Light the lamp');
      if (!st.gear && pip.x > (S + 26) * T && !st.ice.find(z => z.x === S + 28).hp) HUD.prompt(0, 'act', 'Thaw the winch');
      if (st.gear && pip.y > (G0 - 6) * T && bo.y > (G0 - 6) * T) ps.forEach((p, k) => { if (!st.plat.on[k] && p.x > (S + 24) * T) HUD.point((S + 32.5) * T, G0 * T - 20, { id: k }); });
      if (st.bIce > 0 && bo.y < (G0 - 11) * T) { if (near(bo, (S + 46) * T, (G0 - 12.5) * T, 90)) HUD.prompt(1, 'act', 'Free the beacon'); else HUD.point((S + 46) * T, (G0 - 17) * T, { id: 1 }); }
      if (st.bIce <= 0 && !st.lit) HUD.prompt(0, 'act', 'Light it!');
    }
  },
});

STORMCHASE.defs.whiteout = Object.assign({
  name: 'Blizzard Whiteout', world: 32, kind: 'team', mode: 'whiteout', recordName: 'Blizzard Whiteout 2', big: true, respawn: 'safe', outfit: 'w33snow',
  cam: { zoom: 1.42, min: 0.8, look: 90, pad: [170, 110], y: 0.7 },
  theme: { terrain: 'snow', look: { dayCol: '#d3def4', sun: [716, 330], sunCol: '#ffcf9f', rays: 0.05, haze: 0.05, mist: 0.12, mistCol: '#a9bcdc', bloom: 0.34, shadowTint: '#141f46', lightTint: '#ffe9cf', sat: 1.16, vignette: 0.34, shadow: 0.36 } },
  act: { label: 'flare', labels: ['flare', 'pick'] },
  legend: { pip: '<kbd>A</kbd><kbd>D</kbd> walk <kbd>W</kbd> jump, climb the rope <kbd>S</kbd> crouch <kbd>F</kbd> throw a flare', bo: '<kbd>←</kbd><kbd>→</kbd> walk <kbd>↑</kbd> jump, climb ice <kbd>↓</kbd> crouch <kbd>/</kbd> swing the pick' },
  tip: 'Pip lights the way, Bo breaks the ice. The beacon in the valley has gone out: get there and light it!',
  medals: MODES.whiteout.medals,
}, BZ_LAND);
