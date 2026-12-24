/* Pip & Bo - 17-1 Temple Doors (rebuilt Dec 2026): one long run through a temple that is awake.
   1 The Jaguar Gate    over the lily pond to a stone jaguar. One stands on its paw and the jaws open for the other, who
                        does the same from the inside.
   2 The Hall of Eyes   stone faces that open their eyes now and then: whoever moves is sneezed back down the hall. The
                        doors slide shut slowly, so the two of you plan each dash around the eyes.
   3 The Sinking Hall   slabs that go down under your feet and a swinging blade. The stone on each shore holds it all still
                        for a friend; the brave just run.
   4 The Flooding Well  the floor gives way. Up again through two hatches, one holds and one climbs, with the water behind.
   5 The Stone Serpent  (the peak) the water throws them out on the roof, and the temple's guardian comes after them:
                        doors to open together and slam behind them, a bridge to hold, a floor that crumbles.
   6 The Sun Door       both on the sun stones until the last light reaches the serpent.
   One map, one camera. Painters shared by World 17: js/levels/world17/jungle-kit.js. */
'use strict';

const TD = {
  gy: 24 * T, ry: 16 * T,
  idols: [{ x: 54.5, a: 48.6, b: 61.4 }, { x: 75.5, a: 69.4, b: 81.6 }, { x: 92.5, a: 86.6, b: 98.2 }],
  slabs: [103.1, 107.7, 112.3, 123.2, 128, 132.8], blades: [109.4, 130], plates: [100, 119, 139],
  trap: [147, 152], shaft: [145, 154], hatch: [[36, 'I'], [30, 'K']], planks: [39, 33, 27],
  doors: { A: { x: 36, y: 24, t: 1.5 }, B: { x: 64, y: 24 }, C: { x: 84, y: 24 }, S: { x: 179, y: 16 } },
  faces: ['#98937a', '#a2946f', '#8c9583'], slam: 199, crumble: [204, 214], sunX: [222, 229], out: 234, rest: [160, 181.4, 201.2, 217.6],
};
const TD_LAND = Land.make(240, 48, m => {
  // 1 the pond and the jaguar
  m.ground(0, 8, 24); m.ground(9, 15, 30); m.ground(16, 239, 24); m.put(3, 23, '1'); m.put(5, 23, '2');
  m.fill(17, 23, 5, 1); m.fill(18, 22, 3, 1); m.put(29, 23, 'a'); m.fill(34, 0, 5, 20, '%'); m.fill(36, 20, 1, 4, 'A'); m.put(42, 23, 'a'); m.put(45, 23, 'F');
  // 2 the hall of eyes
  m.fill(39, 0, 108, 14); m.wall(38, 14, 115, 10, 't');
  for (const [x, w] of [[46, 4], [58, 4], [67, 4], [80, 2], [87, 3], [97, 3], [106, 7], [117, 5], [126, 8], [141, 3]]) m.open(x, 15, w, 7);
  for (const [x, ch] of [[64, 'B'], [84, 'C']]) { m.fill(x - 1, 14, 3, 6); m.fill(x, 20, 1, 4, ch); }
  m.put(60, 23, 'b'); m.put(67, 23, 'b'); m.put(72, 23, 'c'); m.fill(77, 21, 4, 1, '='); m.put(79, 20, 'c'); m.put(87, 23, 'j'); m.put(100, 23, 'F');
  // 3 the sinking hall
  m.clear(102, 24, 15, 7); m.clear(122, 24, 16, 7); m.wall(102, 24, 15, 7, 't'); m.wall(122, 24, 16, 7, 't'); for (const x of TD.plates) m.put(x, 23, 'd');
  // 4 the well
  m.clear(145, 25, 10, 17); m.wall(145, 24, 10, 18, 't'); m.fill(147, 24, 6, 1, '%');
  for (const [y, ch] of TD.hatch) { m.fill(145, y, 10, 1); m.fill(148, y, 4, 1, ch); } for (const y of TD.planks) m.fill(148, y, 4, 1, '=');
  m.put(145, 41, 'h'); m.put(154, 35, 'h'); m.put(145, 35, 'i'); m.put(154, 29, 'i');
  // 5 the roof
  m.fill(153, 16, 87, 8); m.ground(157, 239, 16); m.put(159, 15, 'F'); m.fill(164, 15, 2, 1); m.fill(168, 14, 2, 2);
  m.put(177, 15, 'e'); m.fill(173, 13, 4, 1, '='); m.put(174, 12, 'e'); m.fill(178, 6, 3, 6, '%'); m.fill(179, 12, 1, 4, 'S');
  m.clear(186, 16, 8, 6); m.fill(186, 21, 8, 1, '^'); m.fill(186, 16, 8, 1, 'W'); m.put(183, 15, 'f'); m.put(196, 15, 'f');
  m.fill(198, 6, 3, 6, '%'); m.clear(204, 16, 11, 6); m.fill(204, 21, 11, 1, '^'); m.fill(204, 16, 11, 1, '%');
  // 6 the sun door
  m.put(218, 15, 'F'); m.put(222, 15, 'g'); m.put(229, 15, 'g'); m.fill(233, 4, 3, 8); m.fill(234, 12, 1, 4, '%'); m.wall(235, 6, 5, 10, 'g'); m.fill(239, 0, 1, 16); m.fill(236, 4, 4, 2); m.put(235, 15, 'E');
});

(() => {
  const LV = LEVELS.find(l => l.name === 'Temple Doors');
  for (const k of ['map', 'signs', 'medals', 'rooms', 'noFalls', 'ownHUD', 'act', 'legend']) delete LV[k];
  Object.assign(LV, TD_LAND, {
    drawn: true, loadScene: 'w17jungle', mode: 'temple', big: true, respawn: 'safe', recordName: 'Temple Doors 2', ownArt: 'ABCSIKW=', music: 'temple',
    cam: { zoom: 1.45, min: 0.78, look: 100, pad: [170, 110], y: 0.68 },
    theme: { scene: 'w17jungle', terrain: { base: 'w17temple', top: 'slab', grass: '#a9a184', grass2: '#7d7862', flowers: [], by: [[0, { base: 'w17earth', body: 'earth', col: '#7d5f42', col2: '#5b432f', deep: '#261d1b', stone: '#969078', top: 'grass', grass: '#82974a', grass2: '#46602f', flowers: ['#d9713f', '#e2b64c', '#f1e6cb', '#b85a4a'] }], [32, {}], [160, { top: 'grass', grass: '#8f964a', grass2: '#5f6a34', flowers: ['#efe2c0'] }]] } }, scenes: ['w17jungle', 'w17hall', 'w17roof'],
    tip: 'One of you holds the stone, the other goes. The temple is awake: keep moving, except when it looks at you!',
    switches: {
      A: { plate: 'a', type: 'gate', hold: 1.1 }, B: { plate: 'b', type: 'gate', hold: 1.6 }, C: { plate: 'c', type: 'gate', all: true, hold: 3.4 },
      I: { plate: 'h', type: 'gate', hold: 0.9 }, K: { plate: 'i', type: 'gate', hold: 0.9 }, S: { plate: 'e', type: 'gate', all: true, hold: Infinity }, W: { plate: 'f', type: 'bridge', hold: 0.8 },
    },
    signs: [
      { x: 25.2 * T, y: TD.gy, text: 'Stand on the paw\nand it opens wide', post: true, size: 15 },
      { x: 48.4 * T, y: TD.gy, text: 'Eyes open?\nFreeze!', post: true, size: 17 },
      { x: 97.6 * T, y: TD.gy, text: 'Hold it still\nfor your friend', post: true, size: 17 },
    ],
  });
})();

Object.assign(Sfx.extra, {
  tdStone(k) { this.noise(0.4, { f: 240 * (k || 1), to: 120, vol: 0.09 }); this.tone(62 * (k || 1), 0.35, 'triangle', 0.08, 44); },
  tdThud() { this.noise(0.22, { f: 420, to: 90, vol: 0.13 }); this.tone(74, 0.24, 'sine', 0.13, 38); },
  tdEyes() { this.tone(330, 0.22, 'sine', 0.05, 494); this.tone(494, 0.3, 'triangle', 0.04, 660); },
  tdAchoo() { this.noise(0.5, { f: 900, to: 2600, vol: 0.12 }); this.tone(210, 0.3, 'sawtooth', 0.05, 90); },
  tdBlade() { this.noise(0.3, { f: 900, to: 2200, vol: 0.05 }); },
  tdRoar() { this.noise(1, { f: 420, to: 130, vol: 0.14 }); this.tone(92, 0.9, 'sawtooth', 0.09, 48); this.tone(138, 0.7, 'square', 0.03, 66); },
  tdSlither() { this.noise(0.3, { f: 200, to: 130, vol: 0.07 }); this.tone(48, 0.25, 'sawtooth', 0.03, 40); },
  tdRush() { this.noise(1.1, { f: 300, to: 1800, vol: 0.12 }); },
  tdSun() { [0, 4, 7, 12, 16].forEach((n, i) => { this.tone(392 * Math.pow(2, n / 12), 0.7, 'triangle', 0.05, null, i * 0.07); }); },
});

MODES.temple = {
  legend: { pip: '<kbd>A</kbd><kbd>D</kbd> move <kbd>W</kbd> jump', bo: '<kbd>←</kbd><kbd>→</kbd> move <kbd>↑</kbd> jump' },
  medals: { bronze: 'Both reach the golden shrine', goals: [{ key: 'time', gold: 150, silver: 240 }, { key: 'bananas', gold: 34, silver: 22, more: true, word: 'golden banana' }, { key: 'falls', gold: 3, silver: 8, word: 'fall' }] },
  medalValues() { return { bananas: Pickups.got }; },
  stats() { return [['Golden bananas', Pickups.got + ' of ' + Pickups.total]]; },

  setup(st, L) {
    const gy = TD.gy; Object.assign(st, { part: -1, look: 0, door: {}, gone: [], idol: TD.idols.map((q, i) => ({ ...q, t: i * 0.7, open: 0, seen: 0, gust: 0 })), froz: 0, phase: 0, trap: 'set', trapT: 0, best: 0, gey: 0, chase: 'sleep', k: 0, ct: 0, bash: 0, hits: 0, slam: 0, sun: 0, done: 0, gate: 0, mango: 0, crumb: [], bit: 0 });
    for (const k of 'ABCSIK') st.door[k] = 0; st.bridge = 0;
    st.lily = [10.2, 13.3].map((x, i) => Movers.add({ kind: 'lily', i, x: x * T, y: gy + 14, w: 66, h: 10, dip: 0, thin: true }));
    st.slab = TD.slabs.map(x => Movers.add({ kind: 'slab', x: x * T, y: gy, w: 90, h: 22, t: 0, d: 0 }));
    st.disc = Movers.add({ kind: 'disc', x: 147 * T, y: 44 * T, w: 6 * T, h: 18, off: true });
    Pools.add({ x: 9 * T - 2, y: gy + 20, w: 7 * T + 4, h: 170 }); Pools.add({ x: 102 * T - 2, y: gy + 66, w: 15 * T + 4, h: 150 }); Pools.add({ x: 122 * T - 2, y: gy + 66, w: 16 * T + 4, h: 150 });
    st.well = Pools.add({ x: 145 * T, y: 44 * T, w: 10 * T, h: 0 });   // (it stays away until it stands over the floor)
    st.snake = { x: 151 * T, y: 26 * T, a: -1.2, jaw: 0, v: 0, trail: [] };
    const B = (n, x0, y0, x1, y1, up = 0) => Pickups.line('banana', n, x0 * T, y0 * T, x1 * T, y1 * T, up);
    B(3, 10.8, 22.4, 14.6, 22.4, 26); B(3, 18.6, 21, 20.4, 21); B(2, 51, 22.8, 53, 22.8); B(2, 77.6, 19.6, 80, 19.6); B(3, 89, 22.8, 95.6, 22.8, 60); B(3, 104.6, 21.8, 113.8, 21.8); B(3, 124.7, 21.8, 134.3, 21.8); B(2, 147, 37.6, 152.8, 37.6); B(2, 147, 31.6, 152.8, 31.6); B(2, 147, 26, 152.8, 26); B(2, 164.7, 13.6, 169, 12.2); B(2, 174.6, 11.2, 176.4, 11.2); B(4, 187, 14.8, 193, 14.8); B(4, 205, 14.6, 213.6, 14.6, 14); B(3, 224, 14.8, 227, 14.8, 30);
    this.dress(gy);
  },

  dress(gy) {
    const ry = TD.ry, P = (l, x, y, box, key, paint, o) => Props.add(l, x * T, y, box, 'td' + key, paint, o);
    const G1 = { leaf: '#5d7f42' }, G2 = { leaf: '#7b9446' }, giant = (x, h, w, s, lf) => P('back', x, gy + 6, [-w * 5, -h - w * 3, w * 5, 14], 'giant' + s, c => JK.giant(c, 0, 0, h, w, { leaf: lf || '#5f7d40' }, s), { sway: 0.4 });
    const fe = (x, y, s, sd, l = 'mid') => P(l, x, y + 3, [-s * 1.3, -s * 1.3, s * 1.3, 8], 'fern' + s + sd, c => Brush.fern(c, 0, 0, s, { leaf: '#6a8848' }, sd)), bu = (x, y, s, sd, l = 'back', pal = G1) => P(l, x, y + 4, [-s * 1.4, -s * 1.5, s * 1.4, 8], 'bush' + s + sd, c => Brush.bush(c, 0, 0, s, pal, sd)), rk = (x, y, s, sd) => P('back', x, y + 3, [-s * 1.4, -s * 1.4, s * 1.4, 8], 'rock' + s + sd, c => Brush.rock(c, 0, 0, s, { moss: '#73893f' }, sd));
    const col = (x, y, h, w, sd, o = {}, l = 'back', tint = '#8f9a78') => P(l, x, y + 2, [-w, -h - 12, w, 10], 'col' + h + w + sd + tint, c => JK.column(c, 0, -h, 0, w, tint, sd, o)), palm = (x, s, sd) => P('back', x, gy + 4, [-s * 0.7, -s * 1.15, s * 0.7, 10], 'palm' + s + sd, c => Brush.tree(c, 0, 0, s, { leaf: '#6d8c45', trunk: '#7d6246' }, sd, 'palm'), { sway: 1.4 });
    // 1 the forest
    giant(1.4, 330, 44, 1); giant(22.6, 400, 50, 2, '#6b8842'); palm(7.6, 190, 3); palm(26.2, 220, 6); bu(5.4, gy, 38, 1); bu(16.8, gy, 34, 3, 'back', G2); bu(27.6, gy, 40, 4); fe(8.2, gy, 34, 1); fe(16.4, gy, 40, 2); fe(25.4, gy, 34, 3); fe(31, gy, 40, 5); rk(23.2, gy, 28, 2); rk(30.8, gy, 34, 6); col(28, gy, 120, 34, 2, { moss: 1.2 }); col(16.9, gy, 74, 34, 5, { moss: 1.4, band: 0 });
    P('back', 5, gy + 4, [-60, -90, 60, 10], 'headA', c => JK.idolHead(c, 60, '#93906c', { seed: 1 })); for (const x of [9.1, 15.8]) P('front', x, gy + 8, [-46, -70, 46, 10], 'reed' + x, c => Brush.reeds(c, 0, 0, 48, {}, 3), { sway: 3 });
    P('mid', 36.5, gy, [-290, -540, 290, 10], 'jaguar', TDart.jaguar);
    // 2, 3 the halls: columns, pots, roots through the roof
    for (const [x, sd] of [[50.4, 3], [66.4, 4], [70.4, 6], [87.6, 7], [97.2, 2], [104.8, 5], [115, 8], [124, 3], [136.4, 9], [142.4, 4]]) col(x, gy + (x > 102 && x < 117 || x > 122 && x < 138 ? 200 : 0), 300 + (x > 102 && x < 117 || x > 122 && x < 138 ? 200 : 0), 42, sd, { vine: 0.4, glow: '#5f9480', moss: 0.9 }, 'back', '#7f8574');
    TD.idols.forEach((q, i) => P('back', q.x, gy - 16, [-140, -262, 140, 24], 'idol' + i, c => { Brush.stones(c, -96, -4, 192, 22, '#8b8671', 4 + i, { row: 11, moss: 1 }); JK.idolHead(c, 184, TD.faces[i], { seed: i }); }));
    for (const [x, s] of [[44, 1], [57.4, 2], [82, 3], [88.6, 4], [100.8, 5], [120.4, 6], [140, 7], [143.6, 2]]) P('mid', x, gy + 1, [-26, -44, 26, 8], 'pot' + s, c => TDart.pot(c, s));
    for (const x of [64.5, 84.5]) P('back', x, gy, [-70, -132, 70, 10], 'frame', c => TDart.frame(c)); P('mid', 77, 21 * T, [-14, -8, 134, 98], 'stage', c => TDart.stage(c)); for (let i = 0; i < 3; i++) P('back', 147 + i * 2, 14 * T, [-4, -34, 66, 12], 'brow' + i, c => TDart.brow(c, i)); P('back', 32.1, gy + 3, [-60, -60, 60, 10], 'seam', c => Brush.fern(c, 0, 0, 34, { leaf: '#6a8848' }, 7));
    for (let i = 0; i < 26; i++) { const x = 40.5 + i * 4.05, len = 26 + (i * 37) % 74; P('mid', x, 14 * T - 4, [-26, -6, 26, len + 14], 'hang' + i, c => JK.vine(c, 0, -4, (i % 3 - 1) * 8, len, 0, i, JK.leafs[i % 4]), { sway: 2 }); }
    for (const x of [48.4, 62, 86.4, 101.4, 121.4, 138.6, 156.4]) fe(x, gy, 26 + (x * 7 | 0) % 10, (x | 0) % 5);
    // 4 the well: its altar and the room over it
    P('back', 150, gy, [-56, -64, 56, 8], 'altar', TDart.altar); for (const [x, y] of [[145.6, 42], [154.2, 42], [145.5, 36], [154.4, 30]]) fe(x, y * T, 22, 4);
    // 5, 6 the roof
    P('back', 163, ry + 2, [-170, -320, 160, 10], 'arch', c => TDart.arch(c)); for (const x of [201.9, 217.2]) P('back', x + 3.9, ry + 2, [-170, -320, 160, 10], 'arch1', c => TDart.arch(c, 1)); for (const x of [179.5, 199.5]) { P('back', x, ry, [-110, -430, 110, 10], 'gateway', TDart.gateway); P('mid', x, ry, [-76, -326, 76, -112], 'house', TDart.house); } P('back', 234.5, ry, [-70, -132, 70, 10], 'frameG', c => TDart.frame(c, 120, '#b48d55'));
    for (const [x, h, sd] of [[172, 150, 3], [185.2, 96, 5], [196.4, 190, 7], [231.4, 230, 6], [220.2, 80, 8]]) col(x, ry, h, 40, sd, { vine: 0.5, glow: '#5f9480', band: h > 100 ? 1 : 0 }, 'back', '#a8977a'); for (const [x, h, sd] of [[190, 300, 4], [207, 320, 2], [212.2, 390, 9]]) col(x, 22.4 * T, h, 42, sd, { vine: 0.6, band: 0, moss: 1 }, 'back', '#9a8d74');   // (these stand down in the gaps)
    for (const x of [158.2, 166.8, 181.8, 194.6, 203, 216.4, 220, 231]) fe(x, ry, 26 + x % 9, x % 5 | 0); for (const x of [161.4, 177.4, 185, 202, 217.4, 232]) bu(x, ry, 28, x % 6 | 0, 'back', { leaf: '#8a9a45' });
    P('back', 225.5, ry, [-110, -90, 110, 10], 'dialfoot', TDart.dialfoot); P('back', 225.5, ry - 150, [-114, -114, 114, 114], 'dial', TDart.dial);
    P('back', 238.2, ry, [-40, -90, 40, 8], 'shrine', TDart.shrine); P('back', 238.2, ry - 80, [-30, -46, 30, 8], 'gidol', TDart.idol);
  },

  // ---------- 2 the eyes
  eyes(st, dt) {
    for (const q of st.idol) {
      const near = G.players.some(p => p.alive && p.x > (q.a - 8) * T && p.x < (q.b + 4) * T && p.y > 13 * T && p.y < 25 * T); q.gust = Math.max(0, q.gust - dt * 1.6); q.seen -= dt;
      if (near) q.t += dt; else if (q.t > 2.3 || q.t < 0) q.t = 0.3;
      const was = q.on; if (q.t > 3.6) q.t = 0; q.warn = q.t > 1.75 && q.t < 2.3; q.on = q.t >= 2.3; q.open = approach(q.open, q.on ? 1 : q.warn ? 0.22 + 0.1 * Math.sin(q.t * 40) : 0, dt * 9); if (q.on && !was) Sfx.play('tdEyes');
      if (!q.on || q.t < 2.46) continue;
      for (const p of G.players) { const x = (p.x + p.w / 2) / T; if (!p.alive || p.stun > 0 || x < q.a || x > q.b || p.y < 14 * T || p.y > 25 * T) continue; if (Math.abs(p.vx) < 26 && p.grounded) continue;
        p.vx = -430; p.carryVx = -200; p.vy = -250; p.stun = 0.75; p.knockT = 0.5; q.gust = 1; q.seen = 1.2; Sfx.play('tdAchoo'); FX.word('ACHOO!', q.x * T, TD.gy - 150, '#c9ffd8', 26); FX.leaves(q.x * T, TD.gy - 60, 18); FX.smoke(q.x * T, TD.gy - 60, 6, 'rgba(210,255,220,0.6)', 14); Cam.kick(-8, 0); st.sneezes = (st.sneezes || 0) + 1; }
    }
  },
  // ---------- 3 slabs and blades
  sinking(st, dt) {
    const L = G.level, held = L.plates.some(p => p.letter === 'd' && p.down); if (held !== st.held) { if (dt && st.held !== undefined && G.players.some(p => p.x > 96 * T && p.x < 142 * T)) Sfx.play(held ? 'tdThud' : 'tdStone', 1.4); st.held = held; }
    st.froz = approach(st.froz, held ? 1 : 0, dt * 3); if (!held) st.phase += dt * 1.9;
    st.blade = TD.blades.map((x, i) => { const free = Math.sin(st.phase + i * 1.3) * 0.86, a = free + (1.22 * (free < 0 ? -1 : 1) - free) * st.froz; return { x: x * T, a, bx: x * T + Math.sin(a) * 256, by: 14 * T + Math.cos(a) * 256, v: Math.cos(st.phase + i * 1.3) }; });
    if (!held) for (const b of st.blade) { if (Math.abs(b.a) < 0.05 && !b.w && !reduceMotion && Math.abs(G.players[0].x - b.x) < 400 && !(st.whT > 0)) { Sfx.play('tdBlade'); st.whT = 0.4; } for (const p of G.players) if (p.alive && !(p.stun > 0) && Math.hypot(p.x + p.w / 2 - b.bx, p.y + p.h / 2 - b.by) < 42) { p.vx = Math.sign(b.v) * 420; p.carryVx = p.vx; p.vy = -300; p.stun = 0.6; p.knockT = 0.5; Sfx.play('bonk'); FX.hit(p.x + 11, p.y + 13, { k: 0.8, dir: b.v > 0 ? 0 : 3.14 }); } }
    st.whT = (st.whT || 0) - dt;
    for (const m of st.slab) { const on = m.on[0] || m.on[1]; if (held) { m.d = approach(m.d, 0, dt * 70); m.t = 0; } else if (on) { m.t += dt; if (m.t > 0.5) m.d = Math.min(120, m.d + dt * (40 + m.t * 50)); else if (Math.random() < dt * 20) FX.dust(m.x + Math.random() * 90, TD.gy + 20, 0, 1); } else { m.t = Math.max(0, m.t - dt * 2); if (m.t <= 0) m.d = approach(m.d, 0, dt * 80); } Movers.to(m, m.x, TD.gy + m.d); }
  },

  // ---------- 4 the well
  floor(st, open) { const g = G.level.grid; for (let x = TD.trap[0]; x <= TD.trap[1]; x++) g[24][x] = open ? '.' : '%'; for (const y of TD.planks) for (let x = 148; x < 152; x++) g[y][x] = open === 1 ? '.' : '='; },
  wellStep(st, dt) {
    const ps = G.players, L = G.level, W2 = st.well, feet = p => p.y + p.h, inn = p => p.x > 146 * T && p.x < 153 * T;
    if (st.trap === 'set') { if (ps.every(p => p.alive && p.grounded && p.x > 147 * T && p.x + p.w <= 153 * T + 1 && p.y < 25 * T)) { st.trap = 'grab'; st.trapT = 0; Sfx.play('tdStone'); } return; }
    if (st.trap === 'grab') { // the stones only give way under both: whoever runs back off them holds everything up
      const both = ps.every(p => p.alive && p.x > 147 * T && p.x + p.w <= 153 * T + 1 && p.y < 25 * T); st.trapT = both ? st.trapT + dt : Math.min(st.trapT + dt, 0.2); if (st.trapT > 0.25 && st.trapT < 1) { fxShake(0.12); if (Math.random() < dt * 30) FX.dust((147 + Math.random() * 6) * T, TD.gy, 0, 2); } if (st.trapT > 0.95) { st.trap = 'fall'; st.trapT = 0; this.floor(st, 1); for (let i = 0; i < 6; i++) FX.shards((147.5 + i) * T, TD.gy + 14, 5, ['#a59c6c', '#d8cf9c', '#5d5a42'], 240); Sfx.play('tdThud'); fxShake(0.4); FX.word('Whoops!', 150 * T, TD.gy - 40, '#ffd447', 26); ps.forEach(p => { p.vx = 0; p.stun = 0.2; }); } return; }
    if (st.trap === 'fall') { st.trapT += dt; L.sw.I.keep = L.sw.K.keep = 0.3; ps.forEach((p, i) => { if (p.alive && feet(p) <= 25 * T) { p.vx = 0; p.stun = Math.max(p.stun, 0.1); p.x = clamp(p.x, 147 * T + 2, 153 * T - p.w - 2); } if (p.alive && feet(p) > 25 * T && feet(p) < 41 * T) { p.x += clamp((148.7 + i * 1.8) * T - p.x, -120 * dt, 120 * dt); p.vy = Math.min(p.vy, 760); } }); if (st.trapT > 0.4 && ps.every(p => p.alive && feet(p) > 40.4 * T && p.grounded)) { st.trap = 'climb'; st.trapT = 0; this.floor(st, 2); L.sw.I.keep = L.sw.K.keep = 0; st.well.y = 44 * T; st.best = 0; Cam.kick(0, 10); HUD.chapter('The Flooding Well', 'Hold the hatch, climb, then the other way round'); } return; }
    if (st.trap === 'climb') {
      st.trapT += dt; const low = Math.max(...ps.map(p => (p.alive ? feet(p) : 0))), all = r => ps.every(p => p.alive && p.grounded && feet(p) <= r * T + 2); if (st.best < 1 && all(36)) st.best = 1; if (st.best < 2 && all(30)) st.best = 2;
      const gap = W2.y - low, v = st.trapT < 1.2 ? 26 : clamp(13 + gap * 0.075, 12, 38); W2.y = Math.max(24 * T + 24, W2.y - v * dt); W2.h = 42 * T - W2.y; if (Math.random() < dt * 8) FX.bubbles((145.5 + Math.random() * 9) * T, W2.y + 20, 1); st.gurT = (st.gurT || 0) - dt; if (st.gurT <= 0) { st.gurT = 1.6; Sfx.play('tdSlither'); }
      if (all(24)) { st.trap = 'disc'; st.trapT = 0; Sfx.play('tdRush'); } return;
    }
    if (st.trap === 'disc') {
      st.trapT += dt; W2.y += (24 * T + 6 - W2.y) * Math.min(1, dt * 2.5); W2.h = 42 * T - W2.y; const m = st.disc; if (m.off) { m.y = 27 * T; if (!ps.some(p => p.alive && inn(p) && feet(p) > 24 * T + 3 && p.y < 28 * T)) m.off = false; }
      const both = m.on[0] && m.on[1]; Movers.to(m, m.x, m.y + (24 * T + Math.sin(st.trapT * 3) * 2 - m.y) * Math.min(1, dt * 4)); st.wait = both ? (st.wait || 0) + dt : 0; if (Math.random() < dt * (both ? 40 : 8)) FX.bubbles((147.5 + Math.random() * 5) * T, 24 * T, 1); if (both) fxShake(0.05); if (st.wait > 0.7) { st.trap = 'geyser'; st.trapT = 0; st.gv = 0; Sfx.play('tdRush'); fxShake(0.45); Cam.kick(0, -12); FX.word('WHOOOSH!', 150 * T, 22 * T, '#c4f0ff', 28); } return;
    }
    if (st.trap === 'geyser') { st.trapT += dt; const m = st.disc; st.gv = Math.min(620, st.gv + 900 * dt); const top = 16 * T - 4, y = m.off ? top : Math.max(top, m.y - st.gv * dt); if (y === top && !st.up) { st.up = true; ps.forEach((p, i) => { if (m.on[i]) { p.vy = -420; p.onMover = null; p.vx = 120; } }); FX.splash(150 * T, top, 2.4); Sfx.play('splash'); } Movers.to(m, m.x, y); if (Math.random() < dt * 60) FX.splash((147.3 + Math.random() * 5.4) * T, y + 16, 0.25); if (st.up) { // whoever slipped back in rides the jet itself
        const low = ps.filter(p => p.alive && inn(p) && feet(p) > 16 * T - 6 && !m.on[p.id]); m.off = low.length > 0 && !m.on[0] && !m.on[1]; for (const p of low) { p.vy = Math.min(p.vy, -560); if (feet(p) < 17.4 * T) p.vx = Math.max(p.vx, 190); if (Math.random() < dt * 40) FX.splash(p.x + p.w / 2, feet(p) + 8, 0.35); } }
      if (ps.every(p => p.alive && p.x > 153.2 * T && feet(p) <= 16 * T + 2)) { st.trap = 'out'; st.trapT = 0; m.off = true; } return; }
    if (st.trap === 'out') { st.trapT += dt; st.disc.y += 500 * dt; }
  },
  drown(st, p) {
    // the water got one of them: both back to the last hatch they made it through
    Pools.splash(p.x + p.w / 2, st.well, 1.6); FX.word('Glug!', p.x, st.well.y - 20, '#c4f0ff', 24); const r = [42, 36, 30][st.best]; G.players.forEach(q => { G.safe[q.id] = null; G.spawnPts[q.id] = { x: (148.6 + q.id * 1.6) * T, y: r * T - PH }; if (st.best) G.spawnPts[q.id].x = (145.4 + q.id * 7.4) * T; }); kill(p); const o = other(p); if (o.alive) { kill(o); G.falls--; } st.well.y = r * T + 110; st.trapT = 0;
  },

  // ---------- 5 the serpent
  // the timber stage by the first door: it runs right through it (up = put it back)
  stage(st, up) { const g = G.level.grid; for (let x = 173; x < 177; x++) g[13][x] = up ? '=' : '.'; G.level.plates.find(q => q.letter === 'e' && q.y < 13 || q.y < -40).y = up ? 12 : -50; if (!up && !st.smash) { FX.shards(175 * T, 14 * T, 26, ['#94704a', '#6b4e36', '#b58a5a'], 420); FX.dust(175 * T, 15.6 * T, 1, 10); Sfx.play('tdThud'); fxShake(0.3); } st.smash = !up; },
  coil(s, x, y) { s.x = x; s.y = y; s.trail = []; for (let i = 0; i < 120; i++) s.trail.push([x - i * 5, y + Math.sin(i * 0.12) * 14 + Math.min(90, i * 1.2)]); },
  cells(ch, k) { const g = G.level.grid, x = k === 'S' ? 179 : TD.slam; for (let y = 12; y < 16; y++) g[y][x] = ch; },
  restart(st) {
    // back to the start of this stretch, with the serpent where it was then
    const L = G.level, s = st.snake, g = L.grid; if (st.k < 3) { for (const q of st.crumb) g[16][q.x] = '%'; st.crumb = []; } st.dive = false; st.bash = 0; st.hits = 0; st.ct = 0; st.sun = Math.min(st.sun, 0); s.jaw = 0; s.v = 0;
    if (st.k === 0) { if (st.smash) this.stage(st, true); this.coil(s, 151 * T, 25 * T); s.trail = []; st.chase = 'rise'; L.sw.S.keep = 0; } if (st.k === 1) { this.cells('S', 'S'); L.sw.S.keep = 0; this.coil(s, 172 * T, 13 * T); st.chase = 'bash'; st.ct = -0.6; } if (st.k === 2) { this.cells('%', 'Z'); st.slam = 1; this.coil(s, 192 * T, 13 * T); st.chase = 'bash'; st.ct = -0.6; } if (st.k === 3) { this.coil(s, 211 * T, 11 * T); st.chase = 'rear'; st.ct = -1; }
  },
  caught(st, p) {
    if (st.chase === 'caught') return; st.chase = 'caught'; st.ct = 1; FX.hit(p.x + 11, p.y + 13, { k: 1.4, col: '#a6f0c8' }); FX.word('CHOMP!', p.x, p.y - 34, '#ffd447', 28); hitStop(0.09); Sfx.play('stomp'); st.snake.jaw = 0;
    G.players.forEach(q => { G.safe[q.id] = null; G.spawnPts[q.id] = { x: (TD.rest[st.k] + q.id * 1.4) * T, y: TD.ry - PH }; }); kill(p); const o = other(p); if (o.alive) { kill(o); G.falls--; }
  },
  serpent(st, dt) {
    const s = st.snake, ps = G.players, L = G.level, ry = TD.ry, live = ps.filter(p => p.alive), last = Math.min(...ps.map(p => (p.alive ? p.x : 1e9))), lead = Math.max(...live.map(p => p.x), 0), hit = r => live.find(p => Math.hypot(p.x + p.w / 2 - (s.x + 40), p.y + p.h / 2 - (s.y + 6)) < r), C2 = st.chase;
    st.roarT = (st.roarT || 0) - dt; if (C2 === 'sleep') { if (st.trap === 'out') { st.chase = 'rise'; st.ct = 0; s.trail = []; Sfx.play('tdStone', 0.7); HUD.chapter('The Stone Serpent', 'RUN!'); Cam.show(144 * T, 6 * T, 24 * T, 13.5 * T, 1.7); } return; }
    Cam.lead = st.k === 3 ? { x: s.x - 70, y: s.y } : C2 === 'rise' ? null : { x: Math.max(s.x + 20, last - 330), y: ry - 60 };   // (it stays in the picture)
    if (C2 === 'gold') return;
    st.ct += dt; const go = (x, y, k) => { const nx = s.x + (x - s.x) * k, ny = s.y + (y - s.y) * k; s.x = nx; s.y = ny; };
    // the body follows where the head has been
    const t0 = s.trail[0]; if (!t0 || Math.hypot(s.x - t0[0], s.y - t0[1]) > 5) { s.trail.unshift([s.x, s.y]); if (s.trail.length > 170) s.trail.pop(); }
    const bob = Math.sin(G.time * 7) * 9;
    if (C2 === 'rise') { s.x = 151 * T + Math.sin(st.ct * 3) * 8; s.y = 26 * T - Math.min(1, st.ct / 1.1) * 14.2 * T; s.jaw = clamp((st.ct - 0.8) * 4, 0, 1); if (st.ct < 1 && Math.random() < dt * 40) FX.splash((148 + Math.random() * 5) * T, 24 * T, 0.5); if (st.ct > 0.9 && !(st.roared === st.k + 1)) { st.roared = st.k + 1; Sfx.play('tdRoar'); fxShake(0.5); FX.leaves(158 * T, 12 * T, 20, ['#d98a3a', '#ffb95a', '#8a9a45']); } if (st.ct > 1.75) { st.chase = 'hunt'; s.v = 90; st.roared = 0; } return; }
    if (C2 === 'caught') { st.ct -= 2 * dt; go(s.x + 30, ry - 60, dt); if (st.ct <= 0) this.restart(st); return; }
    if (C2 === 'rear') {
      // first down through what is left of the floor, then up again in the hole
      if (st.dive) { const hx = 209 * T, down = s.x > 203 * T; s.x += Math.min(hx - s.x, 520 * dt); s.y += ((down ? 27 * T : ry - 90) - s.y) * Math.min(1, dt * (down ? 5 : 3)); s.jaw = 0.9; if (down && !st.broke) { st.broke = true; Sfx.play('tdThud'); fxShake(0.45); Cam.kick(0, 10); FX.smoke(209 * T, ry, 12, 'rgba(214,196,160,0.7)', 18); for (let x = TD.crumble[0]; x <= TD.crumble[1]; x++) if (!st.crumb.some(q => q.x === x)) st.crumb.push({ x, t: 0.42 - Math.abs(x - 209) * 0.05, y: 0, v: 0 }); } if (s.y > 24 * T || st.ct > 0.6) { st.dive = false; s.x = 209 * T; s.y = 25 * T; st.ct = -1; } return; }
      go(213 * T, 8.8 * T + bob, dt * 2.6); s.jaw = 0.4 + 0.4 * Math.sin(st.ct * 5); if (st.ct > 1 && st.roared !== 9) { st.roared = 9; Sfx.play('tdRoar'); fxShake(0.35); }
      // both on the sun stones: the dial turns, and the light comes nearer
      const on = L.plates.filter(q => q.letter === 'g' && q.down).length; st.sunOn = on; if (on === 2) st.sun = Math.min(1, st.sun + dt / 2.4); else st.sun = Math.max(0, st.sun - dt * 0.12); if (on === 2) { st.humT = (st.humT || 0) - dt; if (st.humT <= 0) { st.humT = 0.35; Sfx.tone(330 + st.sun * 330, 0.3, 'triangle', 0.05); } }
      if (st.sun >= 1) { this.turnGold(st); return; } if (st.ct > 8.5) { st.chase = 'strike'; st.ct = 0; Sfx.play('tdRoar'); } return;
    }
    if (C2 === 'strike') { const p = live.length ? live.reduce((a, b) => (a.x < b.x ? a : b)) : null; if (p) go(p.x, p.y, dt * 5); s.jaw = 1; const h = hit(60); if (h) this.caught(st, h); else if (st.ct > 3) { st.chase = 'rear'; st.ct = 1; } return; }
    if (C2 === 'bash') {
      // three knocks on the shut door, then through it
      const dx = (st.k === 1 ? 179 : TD.slam) * T, per = 1.15, u = (st.ct % per) / per, n = Math.floor(st.ct / per); if (st.ct < 0) { s.jaw = 0.5; return; } const at = dx - 104; s.y += (13.4 * T + bob * 0.4 - s.y) * Math.min(1, dt * 6); s.x = at - Math.sin(Math.min(1, u / 0.72) * Math.PI) * 74 + (u > 0.72 ? (u - 0.72) / 0.28 * 6 : 0); s.jaw = u < 0.6 ? 0.7 : 0.05;
      if (n > st.hits - 1 && u > 0.7 && st.hits < n + 1) { st.hits = n + 1; fxShake(0.3); Cam.kick(9, 0); Sfx.play('tdThud'); FX.dust(dx, 13 * T, 1, 8); FX.shards(dx + 10, 13 * T, 7, ['#a59c6c', '#d8cf9c', '#5d5a42'], 260); if (st.hits >= 3) { this.cells('.', st.k === 1 ? 'S' : 'Z'); FX.shards(dx + 14, 13 * T, 26, ['#a59c6c', '#d8cf9c', '#5d5a42', '#4fb79a'], 460); FX.smoke(dx + 14, 14 * T, 12, 'rgba(220,200,170,0.7)', 16); Sfx.play('tdRoar'); fxShake(0.45); FX.word('CRASH!', dx + 20, 11 * T, '#ffd447', 30); st.chase = 'hunt'; s.v = 130; } } return;
    }
    // on the hunt: never so far behind that it is dull, never so close that one slip is the end
    if (C2 === 'hunt') {
      const gap = last - s.x - 60, want = clamp(100 + gap * 0.2, 96, 176); s.v += clamp(want - s.v, -200 * dt, 120 * dt); s.x += s.v * dt; const ty = ry - 74 - this.over(s.x + 30) + bob * 1.2; if (!st.smash && s.x + 50 > 173 * T) this.stage(st, false); s.y += (ty - s.y) * Math.min(1, dt * 3.4); s.jaw = 0.35 + 0.35 * Math.sin(G.time * 9) + (gap < 120 ? 0.3 : 0); st.slT = (st.slT || 0) - dt; if (st.slT <= 0) { st.slT = 0.42; Sfx.play('tdSlither'); fxShake(0.05); } if (Math.random() < dt * 26) FX.dust(s.x - 30, ry, -1, 2); if (st.roarT <= 0) { st.roarT = 4.4; Sfx.play('tdRoar'); }
      for (let x = Math.floor((s.x - 20) / T); x <= (s.x + 90) / T; x++) for (const [bx, by] of [[164, 15], [165, 15], [168, 14], [168, 15], [169, 14], [169, 15]]) if (x === bx && L.grid[by][bx] === '#' && s.x + 60 > bx * T) { if (!(st.crT > 0)) { FX.dust(bx * T, by * T, 1, 3); st.crT = 0.3; } } st.crT = (st.crT || 0) - dt;
      const h = hit(58) || live.find(p => p.x + p.w < s.x + 10 && p.x > 157 * T); if (h) { this.caught(st, h); return; }
    }
    // doors that slam behind the two of them
    const past = x => ps.every(p => p.alive && p.x > x * T);
    if (st.k === 0 && past(180.6)) { st.k = 1; L.sw.S.keep = 0; this.shut(st, 179); } if (st.k === 1 && past(200.6)) { st.k = 2; this.cells('%', 'Z'); st.slam = 0.01; this.shut(st, TD.slam); } if (st.k === 2 && past(215.8)) { st.k = 3; st.chase = 'rear'; st.ct = -1.7; st.roared = 0; st.dive = true; HUD.chapter('The Sun Door', 'Both of you, on the sun stones!'); }
  },
  shut(st, x) { Sfx.play('tdThud'); fxShake(0.3); FX.dust((x + 0.5) * T, TD.ry, 0, 10); FX.word('SLAM!', (x + 1) * T, 11 * T, '#fff', 24); st.chase = 'bash'; st.ct = -Math.max(0.2, ((x * T - 104) - st.snake.x) / 420); st.hits = 0; const s = st.snake; st.pull = [s.x, s.y]; if (s.x > x * T - 104) s.x = x * T - 104; },
  crumble(st, dt) {
    // Who falls here comes back beside a friend who made it across. If nobody did, they start again in front of it, and the
    // temple grinds its loose stones back into place. (Never back onto a stone that has just given way.)
    if (st.k === 2 && st.chase !== 'caught') {
      const [a, b] = TD.crumble, ps = G.players, x = p => p.x / T, over = ps.some(p => p.alive && p.grounded && x(p) > b + 0.6);
      ps.forEach(p => { if (G.safe[p.id] && x(p) > a - 2) G.safe[p.id] = null; if (!G.safe[p.id]) G.spawnPts[p.id] = { x: (over ? b + 2 : TD.rest[2] + p.id * 1.4) * T, y: TD.ry - PH }; });
      if (ps.every(p => !p.alive)) { st.chase = 'caught'; st.ct = 1; return; }
      if (st.crumb.length && !over && !ps.some(p => p.alive && x(p) > a - 1.6)) { for (const q of st.crumb) G.level.grid[16][q.x] = '%'; st.crumb = []; Sfx.play('tdStone', 0.8); FX.dust((a + 2) * T, TD.ry, 0, 6); FX.dust((b - 2) * T, TD.ry, 0, 6); }
    }
    const g = G.level.grid; if (st.k >= 2 && st.chase !== 'caught') for (const p of G.players) if (p.alive && p.grounded && Math.abs(p.y + p.h - TD.ry) < 3) for (const cx of [p.x + 3, p.x + p.w - 3]) { const x = Math.floor(cx / T); if (x >= TD.crumble[0] && x <= TD.crumble[1] && !st.crumb.some(q => q.x === x)) { st.crumb.push({ x, t: 0, y: 0, v: 0 }); Sfx.play('tdStone', 1.6); } }
    for (const q of st.crumb) { q.t += dt; if (q.t < 0.42 && Math.random() < dt * 14) FX.dust((q.x + 0.5) * T, TD.ry + 26, 0, 1); if (q.t >= 0.42) { if (g[16][q.x] === '%') { g[16][q.x] = '.'; FX.shards((q.x + 0.5) * T, TD.ry + 14, 4, ['#a8977a', '#7e5a44'], 160); } q.v += 1500 * dt; q.y += q.v * dt; } }
  },
  turnGold(st) {
    const s = st.snake; st.stiff = G.clock; st.chase = 'gold'; st.done = 0.001; s.jaw = 0.9; Sfx.play('tdSun'); Lumen.flash('#fff0b0', 0.4); FX.ring(s.x + 30, s.y, 190, '#fff0a0', 10, 0.7); FX.sparks(s.x, s.y, 50, '#ffe08a', null, 0, 520); for (const q of this.body(st)) { if (q[1] < 16 * T) FX.glint(q[0], q[1], '#fff6c8'); } hitStop(0.1); fxShake(0.3); HUD.chapter('Asleep again!', 'The sun door is open'); Cam.show(208 * T, 4 * T, 31 * T, 15 * T, 2); G.slow = 0.45; st.slowT = 0.5;
    const g = G.level.grid; for (let y = 12; y < 16; y++) g[y][TD.out] = '.';
  },

  pre(dt) {
    const st = G.mst, L = G.level, gy = TD.gy; if (st.slowT > 0) { st.slowT -= dt; if (st.slowT <= 0) G.slow = 1; }
    for (const m of st.lily) { const on = m.on[0] || m.on[1]; m.dip += ((on ? 7 : 0) - m.dip) * Math.min(1, dt * 7); Movers.to(m, m.x, gy + 13 + m.dip + Math.sin(G.time * 1.6 + m.i * 2) * 1.6); }
    if (L.plates.some(p => p.letter === 'j' && p.down)) L.sw.C.keep = Math.max(L.sw.C.keep, 1.4);   // (the bird door opens from the far side too)
    this.sinking(st, dt); this.wellStep(st, dt); this.serpent(st, dt); if (G.mode !== 'play') return;
    for (const k of 'ABCSIK') { const s = L.sw[k], h = s.hold, u = s.on ? (s.keep >= h || !isFinite(h) ? 1 : 0.34 + 0.66 * clamp(s.keep / h, 0, 1)) : 0, was = st.door[k]; st.door[k] = approach(was, u, dt * (u > was ? 4 : u ? 3 : 9)); if (u === 0 && was > 0.3 && st.door[k] < was) { if (st['sh' + k] !== 1) { st['sh' + k] = 1; const d = TD.doors[k]; if (d && Cam.see(d.x * T, d.y * T, 60)) { Sfx.play('tdThud'); FX.dust((d.x + 0.5) * T, d.y * T, 0, 6); fxShake(0.08); } } } else if (u === 1) { if (st['sh' + k] !== 0) { st['sh' + k] = 0; Sfx.play('tdStone'); } } }
    st.bridge = approach(st.bridge, L.sw.W.on ? 1 : 0, dt * 5); if (st.done) st.gate = Math.min(1, st.gate + dt * 0.9);
  },
  step(dt) {
    const st = G.mst, ps = G.players; Pickups.step(); Pools.step({ onIn: (p, q) => { if (q === st.well) { if (st.trap === 'climb') this.drown(st, p); else if (st.trap !== 'set' && st.trap !== 'grab' && st.trap !== 'fall') p.vy = Math.min(p.vy, -260); return; } Pools.splash(p.x + p.w / 2, q, 1.2); kill(p); } });
    this.eyes(st, dt); this.crumble(st, dt);
    if (st.trap === 'grab' || st.trap === 'fall') st.mango = Math.min(1, st.mango + dt * 1.6);
    const far = Math.max(...ps.map(p => (p.alive ? p.x : 0))) / T, at = [0, 44.4, 98.6, 141.5], names = [['The Jaguar Gate', 'One holds the stone, the other goes'], ['The Hall of Eyes', 'Freeze when they look'], ['The Sinking Hall', 'Hold it still, or run for it'], null];
    for (let i = st.part + 1; i < at.length; i++) if (far > at[i]) { st.part = i; if (names[i]) HUD.chapter(...names[i]); }
    ps.forEach(p => { const run = st.chase === 'hunt' || st.chase === 'bash' || st.chase === 'rise'; p.mood = !p.alive ? null : st.trap === 'fall' ? 'scared' : run ? 'wow' : st.done ? 'happy' : null; if (st.trap === 'fall' && p.alive) p.gaze = null; p.pose = st.trap === 'fall' && !p.grounded ? 'climb' : null; });
  },
  onKill(p) { const st = G.mst; if (p.y > 21 * T && ['hunt', 'bash', 'rear'].includes(st.chase) === false) return; },

  // ---------- drawing
  backdrop() {
    if (artPlain()) return false; const wx = 36.5 * T, inY = 13.5 * T;
    JK.scene('w17jungle', TD.gy, -1e5, -1e5, wx, 1e5); JK.scene('w17hall', TD.gy, wx, inY, 153 * T, 1e5); JK.scene('w17roof', TD.ry, wx, -1e5, 153 * T, inY); JK.scene('w17roof', TD.ry, 153 * T, -1e5, 1e5, 1e5); return true;
  },
  back() { JK.scout(['w17jungle', 'w17hall', 'w17roof']); Props.draw('back'); this.live(); },
  live() {
    // the idols: their lids roll up, and there is light in the stone behind them
    const st = G.mst; for (const [i, q] of st.idol.entries()) { const x = q.x * T, y = TD.gy - 16, w = 184, h = w * 1.12, o = q.open; if (!Cam.see(x, y - 80, 260)) continue;
      for (const s of [-1, 1]) { const ex = x + s * w * 0.215, ey = y - h * 0.545; if (o > 0.02) { const p = G.players.reduce((a, b) => (Math.abs(a.x - x) < Math.abs(b.x - x) ? a : b)), dx = clamp((p.x - ex) / 26, -11, 11); JK.put(this.pic('eye', 64, 34, 32, 17, c => { const E = Quill.path(g => { g.moveTo(-28, 3); g.quadraticCurveTo(-14, -14, 6, -14); g.quadraticCurveTo(26, -12, 28, 0); g.quadraticCurveTo(8, 17, -28, 3); g.closePath(); }), g = c.createRadialGradient(0, 0, 3, 0, 0, 30); g.addColorStop(0, '#fbffd9'); g.addColorStop(1, '#8fc98a'); Quill.fill(c, E, g); Quill.ink(c, E, 1.4, '#241d19', {}); }), ex, ey, 0, s, 1); JK.put(this.pic('iris', 24, 24, 12, 12, c => { const I = Quill.path(g => g.arc(0, 0, 9.4, 0, 6.3)); Quill.form(c, I, '#2f8763', { w: 1.3, gap: 2, seed: 3 }); c.fillStyle = '#10201a'; c.beginPath(); c.ellipse(0, 0, 3, 7, 0, 0, 6.3); c.fill(); c.fillStyle = '#fbffe6'; c.beginPath(); c.arc(3.4, -3.6, 1.7, 0, 6.3); c.fill(); }), ex + dx, ey + 1); if (q.on) Lumen.lamp(ex, ey, 120, '#d8f0a0', 0.7 * o); }
        JK.put(this.pic('lid' + i + s, 64, 36, 32, 12, c => TDart.lid(c, s, TD.faces[i])), ex, ey - 6, 0, 1, 1.04 - 0.8 * o); }
      if (q.on || o > 0.3) { const a = 0.13 * o; ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createLinearGradient(0, y - 120, 0, TD.gy); g.addColorStop(0, `rgba(222,240,170,${a})`); g.addColorStop(1, `rgba(222,240,170,${a * 0.5})`); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x - 40, y - 112); ctx.lineTo(x + 40, y - 112); ctx.lineTo(q.b * T, TD.gy); ctx.lineTo(q.a * T, TD.gy); ctx.closePath(); ctx.fill(); ctx.restore(); }
    }
    for (const x of [40.6, 45.2, 58.6, 70.9, 82.9, 96.4, 101, 116.2, 139.8, 144.4]) JK.torch(x * T, 19.6 * T, 1.1); for (const [x, y] of [[145.7, 39.6], [154.3, 39.6], [145.7, 33.4], [154.3, 33.4], [145.7, 27], [154.3, 27]]) JK.torch(x * T, y * T, 0.85);
  },
  // a kept picture of something that moves, painted for the size it is shown at; JK.put() puts it down turned and scaled
  pic(k, w, h, ox, oy, f) { return artSprite('td' + k, w, h, ox, oy, f, Math.max(1.01, Cam.cfg.zoom)); },
  draw() {
    const st = G.mst, gy = TD.gy, ry = TD.ry, pic = (...a) => this.pic(...a); this.lightUp(st);
    for (const m of st.lily) JK.put(pic('lily', 84, 30, 42, 18, TDart.lily), m.x + 33, m.y + 1);
    // the lure on the altar, until Mango takes it
    if (st.mango < 0.3) { JK.put(pic('gid', 54, 60, 27, 46, TDart.idol), 150 * T, gy - 51); Lumen.lamp(150 * T, gy - 70, 110, '#ffd873', 0.8); }
    // floors that move
    for (const m of st.slab) { const sh = m.t > 0 && m.t < 0.5 && !st.held ? Math.sin(G.clock * 60) * 1.6 : 0; JK.put(pic('post', 64, 250, 32, 6, c => JK.column(c, 0, 0, 240, 38, '#7f8a6e', 11, { moss: 1.3, band: 1 })), m.x + 45 + sh, m.y + 18); if (st.froz < 0.99) JK.put(pic('slab', 96, 36, 3, 8, c => TDart.sinker(c)), m.x + sh, m.y); if (st.froz > 0.01) { ctx.globalAlpha = st.froz; JK.put(pic('slabL', 96, 36, 3, 8, c => TDart.sinker(c, 1)), m.x, m.y); ctx.globalAlpha = 1; Lumen.lamp(m.x + 45, m.y + 11, 80, '#a8ffd8', 0.4 * st.froz); } }
    const loose = (x, y, dy = 0) => { const k = x > 156 ? 1 : 0; JK.put(pic('loose' + k + x % 3, 38, 42, 4, 10, c => TDart.loose(c, x % 3, k)), x * T, y * T + dy); };
    if (st.trap === 'set' || st.trap === 'grab') for (let x = TD.trap[0]; x <= TD.trap[1]; x++) loose(x, 24, st.trap === 'grab' && st.trapT > 0.2 ? Math.sin(G.clock * 70 + x) * 1.6 : 0);
    // the bridge: two leaves that hang down the walls of the gap until somebody stands on the stone
    if (Cam.see(190 * T, ry, 300)) { const a = (1 - st.bridge) * 1.52, s = pic('leaf', 136, 28, 10, 6, TDart.leaf); JK.put(s, 186 * T, ry + 1, a); JK.put(s, 194 * T, ry + 1, -a, -1, 1); }
    this.drawWell(st); if (st.chase !== 'sleep') this.drawSnake(st);
    for (let x = TD.crumble[0]; x <= TD.crumble[1]; x++) { const q = st.crumb.find(q => q.x === x); if (!q) loose(x, 16); else if (q.y < 220) loose(x, 16, q.y + (q.t < 0.42 ? Math.sin(G.clock * 70 + x) * 2 : 0)); }
    Props.draw('mid'); for (const pl of G.level.plates) if (pl.letter === 'a') drawPlate(pl);   // (the stones the jaguar holds in its paws)
    if (!st.smash) JK.put(pic('stage', 148, 106, 14, 8, c => TDart.stage(c)), 173 * T, 13 * T); this.drawDoors(st);
    if (Cam.see(36.5 * T, gy - 230, 200)) { const o = 0.35 + 0.65 * st.door.A; for (const s of [-1, 1]) { const x = 36.5 * T + s * 65, y = gy - 239; JK.put(pic('jeye', 60, 36, 30, 18, c => { const E = Quill.path(g => g.ellipse(0, 0, 25, 13, 0, 0, 6.3)), g = c.createRadialGradient(0, 0, 2, 0, 0, 25); g.addColorStop(0, '#fff0b0'); g.addColorStop(0.6, '#e0a23c'); g.addColorStop(1, '#9a5a22'); Quill.fill(c, E, g); Quill.ink(c, E, 1.4, '#241d19', {}); c.fillStyle = '#1a1714'; c.beginPath(); c.ellipse(0, 0, 4.4, 11, 0, 0, 6.3); c.fill(); }), x, y, s * 0.06, 1, 0.24 + 0.76 * o); Lumen.lamp(x, y, 90, '#ffcf6a', 0.55 * o); } }
    for (const b of st.blade || []) if (Cam.see(b.bx, b.by, 340)) { JK.put(pic('blade', 110, 310, 55, 6, TDart.blade), b.x, 14 * T, -b.a); JK.put(pic('pin', 60, 36, 30, 16, TDart.pin), b.x, 14 * T + 2); if (!st.held && Math.abs(b.v) > 0.7 && !reduceMotion) { ctx.strokeStyle = 'rgba(236,240,226,0.2)'; ctx.lineWidth = 26; ctx.beginPath(); ctx.arc(b.x, 14 * T, 262, 1.571 - b.a, 1.571 - b.a + 0.16 * Math.sign(b.v), b.v < 0); ctx.stroke(); } }
    if (st.sun > 0 || st.chase === 'rear' || st.done) this.drawSun(st, ry); else JK.put(pic('hand', 30, 100, 15, 82, TDart.hand), 225.5 * T, ry - 150);
    Pickups.draw(); Pools.draw(); this.drawDisc(st); this.drawMango(st);
  },
  drawWell(st) {
    if (!Cam.see(150 * T, 33 * T, 620)) return; const pic = (...a) => this.pic(...a), W2 = st.well, k = st.trap === 'climb' || st.trap === 'disc' || st.trap === 'geyser' ? clamp((42 * T - W2.y) / (18 * T), 0, 1) : st.trap === 'out' ? 1 : 0, t = G.clock, rush = st.trap === 'climb', x0 = 155 * T + 14, y0 = 25 * T, live = 0.7 + 0.3 * Math.sin(t * 5);
    JK.put(pic('relief', 540, 560, 10, 40, c => TDart.relief(c)), x0, y0); JK.put(pic('relief2', 600, 560, 10, 40, c => TDart.relief(c, 1)), 145 * T - 14, y0, 0, -1, 1);
    // the signs down both sides light up one by one as the water passes them, then the eye opens
    for (let i = 0; i < 4; i++) for (const s of [-1, 1]) { const y = y0 + 470 - i * 88, x = s < 0 ? 145 * T - 44 : 155 * T + 40, on = W2.y < y + 20 && k > 0, g = (i + (s > 0 ? 3 : 0)) % 6; JK.put(pic('stud' + g + on, 46, 46, 23, 23, c => TDart.stud(c, g, on)), x, y); if (on) Lumen.lamp(x, y, 90, '#9fe8d8', 0.42 * live); }
    // a glow creeps up its coils, just ahead of the water
    for (const [lx, ly, r] of [[330, 440, 300], [190, 320, 260], [360, 190, 280], [250, 60, 270]]) { const on = 0.34 + 0.5 * k * clamp((y0 + ly + 190 - W2.y) / 160, 0, 1); Lumen.lamp(x0 + lx, y0 + ly, r, '#d6e8b0', on); if (ly > 200) Lumen.lamp(145 * T - 14 - lx, y0 + ly, r, '#d6e8b0', on); }
    const ex = x0 + 79, ey = y0 + 67, o = clamp((k - 0.3) * 2.2, 0, 1); if (o > 0) { const p = G.players[0], d = clamp((p.y - ey) / 60, -3, 3); JK.put(pic('reye', 40, 30, 20, 15, c => { const E = Quill.path(g => { g.moveTo(-16, 1); g.quadraticCurveTo(-4, -13, 15, -6); g.quadraticCurveTo(14, 6, -2, 10); g.closePath(); }); Quill.fill(c, E, '#d6f0a4'); Quill.ink(c, E, 1.2, '#241d19', {}); }), ex, ey, 0, 1, o); ctx.fillStyle = '#16231b'; ctx.beginPath(); ctx.ellipse(ex - 1, ey + d * o, 2.6, 6.4 * o, 0, 0, 6.3); ctx.fill(); Lumen.lamp(ex, ey, 170, '#c8f0a8', 0.7 * o * live); }
    // the shelves come out of the wall when the climb begins
    if (st.trap !== 'fall') { const e = st.trap === 'climb' ? clamp(st.trapT * 3.4, 0.05, 1) : 1; for (const y of TD.planks) JK.put(pic('shelf', 132, 56, 6, 6, TDart.shelf), 150 * T - 60 * e, y * T, 0, e, 1); }
    // what pours in
    for (const [i, y] of [26.6, 32.6, 38.4].entries()) { const s = i & 1 ? -1 : 1, x = s > 0 ? 145 * T : 155 * T, Y = y * T, to = Math.min(W2.y + 5, 42 * T); if (rush && to > Y + 30) { const l = to - Y - 4, at = (u, off) => { const e = Math.exp(-u / 34), X = 40 + 40 * (1 - e), dy = 1 - e, dx = 40 * e / 34, n = Math.hypot(dx, dy) || 1; return [x + s * (X + dy / n * off), Y + 8 + u - 34 * (1 - e) - dx / n * off]; }; QWater.stream(at, u => 7.6 + Math.min(3, u * 0.012), 0, l + 34, t + i, QWater.FALL, { strands: 14, speed: 330 }); QWater.splash(at(l + 34, 0)[0], to + 2, 26, t + i, QWater.FALL); } JK.put(pic('spout', 80, 90, 12, 48, TDart.spout), x, Y, 0, s, 1); }
  },
  drawDoors(st) {
    const L = G.level, slab = this.pic('door', 44, 136, 22, 130, TDart.slab); for (const [k, x, y] of [['A', 36, 24], ['B', 64, 24], ['C', 84, 24], ['S', 179, 16], ['Z', TD.slam, 16], ['Q', TD.out, 16]]) {
      if (!Cam.see((x + 0.5) * T, (y - 2) * T, 160)) continue; if (k === 'S' && L.grid[13][179] === '.') continue; if (k === 'Z' && L.grid[13][TD.slam] === '.' && st.k > 1) continue; const u = k === 'Z' ? (st.k > 1 ? 0 : 0.9) : k === 'Q' ? st.gate : st.door[k], X = (x + 0.5) * T, Y = y * T;
      ctx.save(); ctx.beginPath(); ctx.rect(X - 26, Y - 124, 52, 126); ctx.clip(); const sh = st.chase === 'bash' && ((k === 'S' && st.k === 1) || (k === 'Z' && st.k === 2)) ? st.hits : 0, i = { A: 0, B: 1, C: 2, S: 4, Z: 5, Q: 0 }[k], pl = L.sw[k] ? L.sw[k].plate : null, col = pl ? hexOf(qMix(LETTER_COL[pl], '#cdb98c', 0.3)) : '#d9ae55'; JK.put(slab, X + (sh ? Math.sin(G.clock * 50) * 0.8 : 0), Y - u * 118); JK.put(this.pic('sign' + i + col, 26, 26, 13, 13, c => JK.glyph(c, i, 0, 0, 11, col)), X, Y - u * 118 - 69);
      if (sh) JK.put(this.pic('crack' + sh, 36, 100, 18, 50, c => { const R = Brush.rng(5), q = []; for (let j = 0; j < sh * 4; j++) { const a = j * 2.4 + R(-0.4, 0.4), l = R(24, 46); q.push([0, 0, Math.cos(a) * l * 0.2 + R(-3, 3), Math.sin(a) * l * 0.5, Math.cos(a) * l * 0.36, Math.sin(a) * l]); } Quill.carve(c, q, 2.2, '#1a1714', { wob: 0.8, seed: 4 }); }), X, Y - u * 118 - 62); ctx.restore();
      // how long it still stays open: four beads over the doorstep go out one by one
      if (u > 0.02 && u < 0.99 && L.sw[k] && L.sw[k].on) for (let j = 0; j < 4; j++) { const on = j / 4 < (u - 0.3) / 0.7; ctx.fillStyle = '#241d19'; circle(X - 16.5 + j * 11, Y - 133, 5); ctx.fill(); ctx.fillStyle = on ? '#f0c766' : '#5a5346'; circle(X - 16.5 + j * 11, Y - 133, 3.6); ctx.fill(); }
    }
    // hatches: two leaves that slide into the walls beside them
    for (const [r, k] of TD.hatch) { if (!Cam.see(150 * T, r * T, 300)) continue; const u = st.door[k], s = this.pic('hatch', 64, 32, 2, 3, TDart.hatch); ctx.save(); ctx.beginPath(); ctx.rect(148 * T, r * T - 6, 4 * T, 44); ctx.clip(); JK.put(s, 148 * T - 60 * u, r * T); JK.put(s, 152 * T + 60 * u, r * T, 0, -1, 1); ctx.restore(); }
  },
  // where its body lies: from the neck back to the tail. While it hunts it follows its head over the roof; at the sun door it
  // stands in the hole it broke
  body(st) {
    const s = st.snake, ry = TD.ry, gold = st.chase === 'gold', out = [], t = gold ? st.stiff || 0 : G.clock;
    if (st.k === 3 && st.chase !== 'hunt' && !st.dive) {
      const bx = 209.4 * T, by = 24.5 * T, sw = Math.sin(t * 1.7) * 12, X = s.x - 26, Y = s.y + 10, x1 = bx - 30 + sw, y1 = Math.min(ry - 40, Y + 190), x2 = X - 130, y2 = Y + 34, at = u => { const v = 1 - u; return [v * v * v * X + 3 * v * v * u * x2 + 3 * v * u * u * x1 + u * u * u * bx, v * v * v * Y + 3 * v * v * u * y2 + 3 * v * u * u * y1 + u * u * u * by]; }; let p = at(0), l = 0; out.push(p); for (let i = 1; i <= 90; i++) { const q = at(i / 90), d = Math.hypot(q[0] - p[0], q[1] - p[1]); l += d; if (l >= 37) { out.push(q); l = 0; } p = q; } return out;
    }
    const L = s.trail, from = L.length ? L : [[s.x, s.y]], at = [from[0]]; for (let i = 1, d = 0; i < from.length && at.length < 18; i++) { d += Math.hypot(from[i][0] - from[i - 1][0], from[i][1] - from[i - 1][1]); if (d >= 34) { at.push(from[i]); d = 0; } }
    return at.map((q, i) => { const on = clamp((q[0] - 152.6 * T) / 80, 0, 1), gap = (a, b) => (q[0] > a * T && q[0] < b * T ? Math.sin((q[0] / T - a) / (b - a) * 3.1416) * 13 : 0), lie = ry - 32 - this.over(q[0]) + gap(186, 194) + (st.crumb.length > 4 ? gap(204, 215) : 0), f = on * clamp(i / 4.5, 0, 1); return [q[0] - 16, q[1] + 8 + (lie - q[1] - 8) * f * f * (3 - 2 * f) + Math.sin(t * 6 - i * 0.7) * 4 * on]; });
  },
  // how high it has to lift itself at x, over the two blocks on the roof
  over(x) { const b = (c, w, h) => h * clamp((w - Math.abs(x / T - c)) / 1.3, 0, 1); return Math.max(b(165, 2.3, 30), b(169, 2.3, 60)); },
  drawSnake(st) {
    const s = st.snake, g = st.chase === 'gold' ? 1 : 0, B = this.body(st), n = B.length, deep = st.k === 3; if (!Cam.see(s.x - 200, s.y, 560)) return; ctx.save(); ctx.beginPath(); if (st.chase === 'rise' || st.k === 0) ctx.rect(145 * T, -400, 95 * T, 24 * T + 406); else ctx.rect(150 * T, -400, 100 * T, 21.4 * T + 400); ctx.clip();
    for (let i = n - 1; i >= 1; i--) { const q = B[i], a = B[i - 1], b = B[Math.min(n - 1, i + 1)], ang = Math.atan2(a[1] - b[1], a[0] - b[0]), k = deep ? 0.94 + i * 0.008 : 1.02 - i * 0.034, j = i % 3; JK.put(this.pic('drum' + g + j, 90, 104, 45, 62, c => TDart.drum(c, g, j)), q[0], q[1], ang, k, k); }
    const nk = B[Math.min(2, n - 1)] || [s.x - 60, s.y], a = deep ? clamp(0.16 + (s.y - 9 * T) / 500, -0.1, 0.7) : clamp((s.y - nk[1]) / 260, -0.5, 0.35), J = clamp(s.jaw, 0, 1.1); JK.put(this.pic('jaw' + g, 116, 70, 18, 32, c => TDart.jaw(c, g)), s.x + Math.cos(a) * 10 - Math.sin(a) * 14, s.y + Math.sin(a) * 10 + Math.cos(a) * 14, a + 0.1 + J * 0.5); JK.put(this.pic('head' + g, 250, 160, 118, 112, c => TDart.head(c, g)), s.x, s.y, a - J * 0.16);
    const e = a - J * 0.16, X = s.x + Math.cos(e) * 36 + Math.sin(e) * 22, Y = s.y + Math.sin(e) * 36 - Math.cos(e) * 22; JK.put(this.pic('seye' + g, 34, 24, 17, 12, c => { const E = Quill.path(q => { q.moveTo(-14, 0); q.quadraticCurveTo(-2, -11, 13, 0); q.quadraticCurveTo(-1, 9, -14, 0); q.closePath(); }); Quill.fill(c, E, g ? '#fff2c0' : '#d6f0a4'); if (!g) { c.fillStyle = '#1c2a1c'; c.beginPath(); c.ellipse(1.6, -1, 2.6, 5.6, 0, 0, 6.3); c.fill(); } Quill.ink(c, E, 1, g ? '#3a2414' : '#1f1b1a', {}); }), X, Y, e, 1, g ? 0.4 : 1); ctx.restore(); Lumen.lamp(X, Y, g ? 190 : 120, g ? '#ffd873' : '#c8f0a8', g ? 0.7 : 0.8);
  },
  drawSun(st, ry) {
    const x = 225.5 * T, y = ry - 150, k = st.done ? 1 : st.sun, s = st.snake; ctx.strokeStyle = 'rgba(255,214,120,0.95)'; ctx.lineWidth = 5; ctx.lineCap = 'round'; if (k > 0.01) { ctx.beginPath(); ctx.arc(x, y, 72, -1.571, -1.571 + 6.283 * k); ctx.stroke(); } JK.put(this.pic('hand', 30, 100, 15, 82, TDart.hand), x, y, k * 6.2832); Lumen.lamp(x, y, 150 + 80 * k, '#ffd873', 0.4 + 0.6 * k);
    if (k > 0.05 || st.done) { const a = st.done ? Math.max(0.12, 0.6 - (st.gate || 0) * 0.5) : 0.1 + 0.26 * k; ctx.save(); ctx.globalCompositeOperation = 'lighter'; // (it thins out towards its end: a cut edge would lie across the snake's face)
      const u = st.done ? 1 : k, ex = x + (s.x - 70 - x) * u, ey = y + (s.y - y) * u, g = ctx.createLinearGradient(x, y, ex, ey), b = a * (st.done ? 1 : 0.3 + 0.7 * k); g.addColorStop(0, `rgba(255,236,160,${a})`); g.addColorStop(0.55, `rgba(255,222,124,${b * 0.9})`); g.addColorStop(0.8, `rgba(255,220,120,${b * 0.5})`); g.addColorStop(1, 'rgba(255,220,120,0)'); ctx.fillStyle = g;
      ctx.beginPath(); ctx.moveTo(x, y - 12); ctx.lineTo(ex, ey - 62 * u - 6); ctx.lineTo(ex, ey + 62 * u + 6); ctx.lineTo(x, y + 12); ctx.closePath(); ctx.fill(); ctx.restore(); }
  },
  drawDisc(st) {
    const m = st.disc; if (st.trap === 'disc' || st.trap === 'geyser' || (st.trap === 'out' && m.y < 26 * T)) {
      if (st.trap !== 'disc') { const y1 = 24 * T + 14, l = y1 - m.y - 16, t = G.clock; if (l > 12) QWater.stream((u, off) => [150 * T + off + Math.sin(u * 0.02 - t * 5) * 3, y1 - u], u => 58 - Math.min(10, u * 0.05), 0, l, t, QWater.FALL, { speed: 620 }); for (let i = 0; i < 9; i++) { const u = (t * 1.3 + i / 9) % 1; QWater.foam((147.6 + i * 0.6) * T, y1 - 6 - Math.sin(u * 3.14) * 16, 15 + (i * 5) % 7, i, QWater.FALL, 0.95); QWater.foam((148.2 + i * 0.45) * T, m.y + 22 + Math.sin(t * 9 + i) * 3, 12 + (i * 3) % 6, i + 2, QWater.FALL, 0.95); } }
      JK.put(this.pic('disc', 196, 34, 8, 6, TDart.disc), m.x, m.y);
    }
  },
  drawMango(st) {
    // Mango the monkey: waves at the pond, cannot resist the golden face, and sits on the sleeping serpent at the end
    const t = G.clock, gy = TD.gy; if (st.part < 1) JK.monkey(19.5 * T, 22 * T + 1, 1, t, { arm: 1 }); else if (st.part === 1) JK.monkey(101 * T, gy + 1, 1, t, { arm: 0.6, flip: true });
    if (st.trap === 'set') JK.monkey(152.3 * T, gy + 1, 1, t, { arm: Math.max(0, Math.sin(t * 2)), flip: true }); else if (st.mango < 1) { const u = st.mango, x = u < 0.3 ? 152.3 - u / 0.3 * 2 : 150.3 + (u - 0.3) * 9, y = u < 0.3 ? -Math.sin(u / 0.6 * Math.PI) * 58 : -58 - (u - 0.3) * 620; JK.monkey(x * T, gy + y, 1, t, { arm: 1, flip: u < 0.3 }); if (u > 0.3) JK.put(this.pic('gid', 54, 60, 27, 46, TDart.idol), x * T + 12, gy + y - 40); }
    if (st.done) JK.monkey(st.snake.x + 20, st.snake.y - 40, 1, t, { arm: 1 });
  },
  drawTop() {
    const st = G.mst; Props.draw('front');
    // light falling into the well room, spray
    if (Cam.see(150 * T, 18 * T, 300)) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; JK.shaft(151.5 * T, 4 * T, 70, 149 * T, 24 * T, 100, 0.2, '255,214,150'); ctx.restore(); } for (const x of [57, 78, 110, 128]) if (Cam.see(x * T, 18 * T, 240)) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; JK.shaft((x + 2.4) * T, 14 * T, 18, (x - 1.4) * T, 24 * T, 66, 0.12, '206,255,206'); ctx.restore(); }
    const cx = Cam.x + W / Cam.z / 2; JK.near(cx < 38 * T ? 'w17jungle' : cx < 157 * T ? 'w17hall' : 'w17roof', cx < 157 * T ? TD.gy : TD.ry);
  },
  lightUp(st) {
    const cx = Cam.x + W / Cam.z / 2, cy = Cam.y + H / Cam.z / 2; let q;
    if (cx < 38 * T) q = { dayCol: '#fdf8e6', sun: [742, 96], sunCol: '#fbf0bf', rays: 0.32, haze: 0.1, mist: 0.06, mistCol: '#dfe8d0', shadowTint: '#1f3430', bloom: 0.3 };
    else if (cx < 156 * T && cy > 25.4 * T) q = { day: 0.78, dayCol: '#cfe2dc', sun: [480, -60], sunCol: '#d6efe6', rays: 0.1, haze: 0.06, mist: 0.1, mistCol: '#6f9ca4', mistY: 330, shadowTint: '#142630', caustics: 0.12, vignette: 0.3, bloom: 0.3 };
    else if (cx < 156 * T) q = { day: 0.86, dayCol: '#e9e9d2', sun: [560, -40], sunCol: '#f3eec2', rays: 0.18, haze: 0.06, mist: 0.1, mistCol: '#93a68e', shadowTint: '#1d2a28', vignette: 0.34, bloom: 0.3 };
    else if (!st.done) q = { day: 1, dayCol: '#fff0dc', sun: [650, 200], sunCol: '#ffcf8e', rays: 0.34, haze: 0.1, mist: 0.06, mistCol: '#f3c9a0', shadowTint: '#33283a', lightTint: '#ffeccb', vignette: 0.26, bloom: 0.3 };
    else q = { day: 1, dayCol: '#fff2d6', sun: [650, 200], sunCol: '#ffe3a0', rays: 0.55, haze: 0.1, mist: 0.05, mistCol: '#ffe3ae', shadowTint: '#43323a', lightTint: '#fff2cc', vignette: 0.2, bloom: 0.32 };
    JK.light(st, q);
  },
  hud() {
    const st = G.mst, L = G.level, ps = G.players; HUD.count(0, c => { c.scale(1.05, 1.05); PICKUP_ART.banana(c, 0); }, Pickups.got, Pickups.total); if (G.mode !== 'play') return;
    const near = (a, b) => ps.every(p => p.alive && p.x > a * T && p.x < b * T);
    if (!st.pawed) { if (L.sw.A.on) st.pawed = true; else if (near(24, 36)) HUD.point(29.5 * T, 23 * T, { text: 'Stand here' }); }
    if ((st.trap === 'set' || st.trap === 'grab' && st.trapT <= 0.2) && ps.some(p => p.x > 141 * T)) HUD.point(150 * T, 21.2 * T, { text: 'Both of you?' });
    if (st.trap === 'disc' && !(st.disc.on[0] && st.disc.on[1])) HUD.point(150 * T, 23.4 * T, { text: 'Both on' });
    if (st.chase === 'rear') for (const pl of L.plates) if (pl.letter === 'g' && !pl.down) HUD.point((pl.x + 0.5) * T, 15 * T, {});
  },
};
