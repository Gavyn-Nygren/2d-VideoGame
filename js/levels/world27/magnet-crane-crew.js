/* Pip & Bo - 27-3 Magnet Crane Crew (rebuilt Dec 2026): a night shift in a scrapyard, in a thunderstorm.
   Pip drives the crane: the cab runs along a rail high up, the chain winds up and down, and the magnet swings on it like a
   real weight. Bo rides on the magnet and works it: the action grabs what is under it, the action again lets go. When Bo is
   not on board, Pip's action works the magnet, so the crane can always come back for Bo.
   1 Night Shift       lift the car, drop it on the scale, and the gate opens
   2 Wrecking Ball     grab the ball, take a run-up and smash three walls of scrap. The last one is the power house: dark
   3 Catch the Lightning  hold the big battery up in the ring until lightning strikes it, three times. Bo hops off first!
   4 The Crusher       the power is back and has woken the car crusher. Away, under the live coils and over the stacks;
                       a car dropped in its way keeps it busy
   5 Feeding Time      the gate is shut: swing three gas drums into its mouth. Then the sun comes up.
   Things (cars, the ball, the battery, drums) fall, slide and stack by themselves (`things()`), and heroes can stand on
   them. Everything that stands in the way (gates, scrap walls, stacks) is a block: solid '%' tiles that a hit takes away.
   A miss costs seconds, never the way so far: whoever is spat out or falls in goo is back on the magnet at once. */
'use strict';

const MC = {
  RY: 112, F: 20 * T, vx: 250, winch: 250, G: 1500, MW: 96, MH: 26, cols: 312,
  // what stands in the way: col, row, w, h (tiles), kind
  blocks: { g1: [38, 4, 2, 16, 'gate'], w0: [68, 4, 3, 16, 'wall'], w1: [80, 4, 3, 16, 'wall'], w2: [92, 4, 3, 16, 'power'], l0: [114, 12, 4, 8, 'stack'], l1: [127, 9, 4, 11, 'stack'], l2: [140, 13, 4, 7, 'stack'], g2: [152, 4, 2, 16, 'gate'],
    s0: [180, 12, 4, 8, 'stack'], s1: [208, 10, 5, 10, 'stack'], s2: [226, 14, 4, 6, 'stack'], s3: [253, 11, 4, 9, 'stack'], g3: [305, 4, 3, 16, 'gate'] },
  // live coils hang from the rail: x0, x1, how low their sparks reach
  coils: [[1380, 1530, 300], [5010, 5130, 300], [5800, 5930, 390], [6780, 6900, 210], [7230, 7350, 330], [7930, 8030, 290]],
  things: { car: [132, 58], van: [142, 74], bug: [112, 62], ball: [86, 92], battery: [72, 72], gas: [46, 58], bale: [66, 54] },
  scale: [900, 1020], fires: [2380, 2770, 3070, 3560, 3905, 4275, 4640], rings: [[3320, 392], [3710, 306], [4100, 422]], socket: 4440, pipe: 8965, maw: 8470,
  runs: [[5010, 5130, 0, 350], [5400, 5520, 1, 322], [5800, 5930, 0, 440], [6240, 6390, 1, 262], [6780, 6900, 0, 316], [7230, 7350, 0, 382], [7590, 7710, 1, 292], [7930, 8030, 0, 342]],
};
const MC_LAND = Land.make(MC.cols, 24, m => {
  m.ground(0, MC.cols - 1, 20); m.fill(0, 4, 1, 16, '%'); m.clear(44, 20, 9, 4); m.fill(44, 23, 9, 1, '#');
  for (const [x, y, w, h] of Object.values(MC.blocks)) m.fill(x, y, w, h, '%'); m.put(4, 19, '1'); m.put(6, 19, '2');
});
const MC_DEF = Object.assign({
  name: 'Magnet Crane Crew', world: 26, drawn: true, kind: 'team', mode: 'magcrane', big: true, passPartners: true, noFalls: false, recordName: 'Magnet Crane Crew 2',
  cam: { zoom: 0.92, min: 0.66, look: 50, pad: [240, 34], y: 0.5, leash: false },
  theme: { terrain: 'w27mud', scene: 'w27yard', sun: 'rgba(200, 220, 255, 0)' }, scenes: ['w27yard', 'w27morn'],
  act: { label: 'magnet' },
  jobs: {
    crane: { title: 'Crane', legend: '<kbd>A</kbd><kbd>D</kbd> drive <kbd>W</kbd><kbd>S</kbd> chain up, down', howTo: ['The magnet swings: slow down in time, or use the swing.'] },
    magnet: { title: 'Magnet', legend: '<kbd>A</kbd><kbd>D</kbd> walk <kbd>W</kbd> jump', howTo: ['Ride on the magnet. The action grabs, and again lets go.'] },
  },
  tip: 'Pip drives the crane, Bo rides the magnet. Grab it, swing it, smash it!',
  signs: [{ x: 14 * T, y: 20 * T, text: 'Car on the scale,\ngate goes up', post: true, size: 15 }, { x: 62 * T, y: 20 * T, text: 'Take a run-up!', post: true }, { x: 105 * T, y: 20 * T, text: 'Hold it in the ring', post: true, size: 16 }],
}, MC_LAND);

Object.assign(Sfx.extra, {
  mcClunk() { this.noise(0.06, { f: 1800, to: 500, vol: 0.16 }); this.tone(196, 0.16, 'square', 0.04, 150); this.tone(98, 0.2, 'triangle', 0.12); },
  mcHum() { this.tone(110, 0.3, 'sawtooth', 0.02, 220); this.tone(220, 0.3, 'square', 0.01, 330); },
  mcDrop() { this.tone(300, 0.1, 'square', 0.02, 120); this.noise(0.06, { f: 900, vol: 0.04 }); },
  mcCrash(k = 1) { this.noise(0.3 + 0.2 * k, { f: 700, to: 90, vol: 0.13 * k + 0.05 }); this.tone(74, 0.4, 'sine', 0.14 * k, 38); for (let i = 0; i < 4; i++) { this.tone(420 + i * 190, 0.14, 'square', 0.014, 240 + i * 120, i * 0.05); this.noise(0.08, { f: 2600 - i * 300, vol: 0.05 }, 0.05 + i * 0.06); } },
  mcBonk() { this.tone(160, 0.16, 'square', 0.05, 90); this.noise(0.05, { f: 700, vol: 0.06 }); },
  mcGate() { this.noise(1.1, { f: 260, to: 420, vol: 0.07 }); for (let i = 0; i < 9; i++) this.tone(130, 0.05, 'square', 0.02, 110, i * 0.11); },
  mcThunder(k = 1) { this.noise(0.07, { f: 5200, vol: 0.16 * k }); this.noise(1.7, { f: 420, to: 50, vol: 0.15 * k }, 0.03); this.tone(52, 1.4, 'sine', 0.13 * k, 30, 0.04); },
  mcCrackle() { for (let i = 0; i < 4; i++) this.noise(0.03, { f: 4200 + i * 500, vol: 0.05 }, i * 0.05); this.tone(90, 0.2, 'sawtooth', 0.02, 140); },
  mcZapped() { for (let i = 0; i < 6; i++) { this.noise(0.05, { f: 3600, vol: 0.1 }, i * 0.05); this.tone(i & 1 ? 700 : 180, 0.05, 'square', 0.05, null, i * 0.05); } },
  mcRoar(k = 1) { this.tone(82, 1.1, 'sawtooth', 0.1 * k, 46); this.tone(61, 1.2, 'square', 0.05 * k, 40); this.noise(1.1, { f: 340, to: 120, vol: 0.12 * k }); this.tone(330, 0.7, 'sawtooth', 0.016 * k, 150, 0.1); },
  mcNom() { for (let i = 0; i < 5; i++) { this.noise(0.09, { f: 500, to: 160, vol: 0.13 }, i * 0.2); this.tone(90, 0.1, 'square', 0.06, 56, i * 0.2); } },
  mcSpit() { this.tone(110, 0.2, 'sine', 0.12, 520); this.noise(0.16, { f: 900, to: 2200, vol: 0.1 }); },
  mcHorn() { for (const f of [311, 392]) this.tone(f, 0.35, 'sawtooth', 0.03); },
  mcPower() { this.tone(55, 1.3, 'sawtooth', 0.06, 220); this.tone(110, 1.4, 'square', 0.02, 440); this.noise(0.12, { f: 2400, vol: 0.1 }, 1.2); this.tone(880, 0.6, 'triangle', 0.05, null, 1.25); },
});

MODES.magcrane = {
  legend: { pip: '<kbd>A</kbd><kbd>D</kbd> drive <kbd>W</kbd><kbd>S</kbd> chain up, down', bo: '<kbd>←</kbd><kbd>→</kbd> walk <kbd>↑</kbd> jump' },
  medals: { bronze: 'Send the crusher to sleep', goals: [{ key: 'time', gold: 200, silver: 320 }, { key: 'bolts', gold: 0.75, silver: 0.45, more: true, pct: true, word: 'bolts' }, { key: 'falls', gold: 3, silver: 8, word: 'mishap' }] },
  medalValues() { return { bolts: Pickups.got / Math.max(1, Pickups.total) }; },
  stats() { const n = G.mst.n; return [['Bolts', Pickups.got + ' of ' + Pickups.total], ['Crashes', n.crash], ['Snacks thrown', n.snack], ['Zapped', n.zap]]; },

  setup(st, L) {
    Pools.add({ x: 44 * T, y: MC.F + 14, w: 9 * T, h: 100, kind: 'goo' });
    Object.assign(st, { part: -1, C: { x: 300, v: 0, L: 440 }, M: { x: 300, y: 500, vx: 0, vy: 0, a: 0 }, held: null, on: 0, hum: 0, B: [], T: [], n: { crash: 0, snack: 0, zap: 0 }, ring: 0, warn: 0, zaps: [], flash: 0, dark: 0, morn: 0, power: 0, plate: 0, fly: null, zapT: 0, told: {}, debris: [], boss: null, fed: 0, win: 0, side: [0, 0], blink: 0, rumbleT: 3 });
    for (const [id, [x, y, w, h, kind]] of Object.entries(MC.blocks)) st.B.push({ id, x: x * T, y: y * T, w: w * T, h: h * T, c: [x, y, w, h], kind, hp: id === 'w0' ? 1 : id === 'w1' ? 2 : 3, open: 0, gone: false, shake: 0, seed: x });
    st.mm = Movers.add({ x: 252, y: 500, w: MC.MW, h: MC.MH });
    this.thing(st, 'car', 560, MC.F, { col: '#d8483c', k: 0 }); this.thing(st, 'bale', 140, MC.F, { col: '#4a86b8' }); this.thing(st, 'ball', 1714, MC.F); this.thing(st, 'battery', 3025, MC.F);
    [['bug', 4790, '#e8a83c', 2], ['car', 5620, '#4aa0b0', 0], ['van', 6520, '#c8553c', 1], ['car', 7060, '#9a6ac0', 3], ['bug', 7850, '#6fae5a', 2]].forEach(([k, x, col, q]) => this.thing(st, k, x, MC.F, { col, k: q, food: true }));
    const P = (x, y) => Pickups.add('bolt', x, y), arc = (x0, x1, y, up, n) => Pickups.line('bolt', n, x0, y, x1, y, up);
    P(420, 470); P(470, 420); P(520, 370); arc(1240, 1330, 330, 0, 2); arc(1400, 1520, 420, -20, 4); arc(1580, 1640, 330, 0, 2); for (const x of [2085, 2445, 2805]) for (const y of [250, 430]) P(x, y); for (const [x, y] of MC.rings) arc(x + 125, x + 195, y - 100, 14, 3); arc(3480, 3580, 250, 30, 3); arc(3930, 4010, 230, 20, 3);
    for (const [x0, x1, over, y] of MC.runs) arc(x0 - 20, x1 + 20, y - 16, over ? 14 : -10, 4); arc(5230, 5310, 300, 30, 3); arc(6560, 6660, 300, 20, 3); arc(8180, 8340, 330, 40, 4);
    P27.flash = 0; this.dress();
  },
  thing(st, kind, x, foot, o) { const [w, h] = MC.things[kind], q = Object.assign({ kind, w, h, x, y: foot - h, vx: 0, vy: 0, rest: false, dead: false, id: st.T.length, k: 0, r: 0 }, o); q.m = Movers.add({ x: q.x, y: q.y, w, h: 20 }); st.T.push(q); return q; },
  dress() {
    const F = MC.F, P = (l, x, y, box, key, paint, o) => Props.add(l, x, y, box, 'mc' + key, paint, o), pal = { d: '#1a2036', m: '#4e5874', l: '#b4c4e6', pop: ['#a8483c', '#b98a3a', '#3f7f8f', '#6f8a52'] };
    for (let x = 60; x < MC.cols * T; x += 480) P('back', x, 40, [-40, -44, 40, F - 34], 'post', c => P27.post(c, F - 40));
    for (let x = 0; x < MC.cols * T; x += 480) P('back', x, 40, [0, -44, 480, 40], 'rail', c => P27.rail(c, 480));
    // heaps, tyre piles, bent signs, floodlights
    [[210, 260, 120, 1], [760, 300, 150, 2], [1650, 240, 100, 3], [2230, 250, 170, 4], [2600, 230, 130, 5], [3180, 260, 120, 6], [3560, 230, 150, 7], [3960, 220, 100, 8], [4760, 320, 170, 9], [5250, 260, 130, 1], [5700, 300, 150, 2], [6100, 250, 110, 4], [6620, 300, 160, 6], [7080, 260, 120, 3], [7480, 240, 150, 5], [7830, 300, 130, 9], [8260, 260, 170, 2], [8720, 300, 140, 8]].forEach(([x, w, h, s]) => P('back', x, F, [-w / 2 - 14, -h - 26, w / 2 + 14, 6], 'heap' + s + w, c => P27.heap(c, -w / 2, 4, w, h, s, pal)));
    for (const [x, s] of [[1120, 1], [1690, 2], [2930, 3], [4660, 1], [6050, 2], [7400, 3], [8840, 1]]) P('back', x, F, [-60, -90, 60, 6], 'tyres' + s, c => { const R = Brush.rng(s); for (let i = 0; i < 3 + s; i++) { const y = -9 - i * 14, dx = R(-5, 5); c.fillStyle = '#10111c'; rrOn(c, dx - 27, y - 8, 54, 16, 7); c.fill(); c.fillStyle = '#34364a'; rrOn(c, dx - 25, y - 6.6, 50, 5, 3); c.fill(); for (let k = -20; k < 24; k += 7) { c.fillStyle = '#1c1e2c'; c.fillRect(dx + k, y - 6, 2.4, 11); } } P27.tyre(c, 38, -17, 17); });
    for (const x of [340, 1040, 1860, 2700, 3480, 3860, 4300, 4920, 5480, 6160, 6700, 7180, 7780, 8380, 9040]) P('back', x, F, [-44, -300, 44, 4], 'mast', c => P27.mast(c, 262));
    P('mid', MC.socket, F, [-78, -60, 78, 8], 'socket', c => { P27.sheet(c, -70, -26, 140, 30, '#5a6884', 5); P27.stripes(c, -66, -8, 132, 9, 9); c.fillStyle = '#10141f'; rrOn(c, -40, -30, 80, 12, 3); c.fill(); for (const x of [-60, 52]) { P27.sheet(c, x - 6, -56, 20, 34, '#6c788f', 4); } P27.rivets(c, -58, -18, -46, -18, 2); P27.rivets(c, 46, -18, 58, -18, 2); });
    P('mid', MC.pipe, 40, [-50, -20, 50, 130], 'pipe', c => { P27.sheet(c, -34, -16, 68, 116, '#8a5a44', 6); P27.stripes(c, -40, 88, 80, 16, 11); c.fillStyle = '#0e101c'; c.fillRect(-30, 104, 60, 7); P27.rivets(c, -26, 4, 26, 4, 5); });
    P('back', 60, F, [-60, -260, 130, 6], 'office', c => { c.translate(-50, -96); P27.container(c, 170, 96, '#b98a3a', 7); c.fillStyle = '#141a30'; rrOn(c, 20, 22, 44, 34, 3); c.fill(); c.fillStyle = '#ffdf9a'; c.fillRect(23, 25, 38, 28); c.fillStyle = '#5a4030'; c.fillRect(40, 25, 3, 28); P27.sheet(c, 100, 26, 40, 66, '#6f5a3a', 2); c.fillStyle = '#ffd86e'; circleOn(c, 134, 62, 3); c.fill(); c.translate(20, -96); P27.container(c, 150, 95, '#3f7f8f', 4); });
  },

  // ---------- the world as boxes
  tiles(x, y, w, h) { for (let ty = Math.floor(y / T); ty <= Math.floor((y + h - 0.01) / T); ty++) for (let tx = Math.floor(x / T); tx <= Math.floor((x + w - 0.01) / T); tx++) { const ch = tile(tx, ty); if (ch === '#' || ch === '%') return [tx, ty]; } return null; },
  over: (a, x, y, w, h) => a.x < x + w && a.x + a.w > x && a.y < y + h && a.y + a.h > y,
  // move box q by dx, dy among tiles and things; says what it ran into. `skip` things are let through
  slide(st, q, dx, dy, skip) {
    const out = { x: null, y: null }, n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy)) / 9)), hit = (x, y) => { const t = this.tiles(x, y, q.w, q.h); if (t) return { t }; for (const o of st.T) if (o !== q && !o.dead && !skip(o) && this.over(o, x, y, q.w, q.h)) return { o }; return null; };
    for (let i = 0; i < n; i++) { if (!out.x) { const h = hit(q.x + dx / n, q.y); if (h) out.x = h; else q.x += dx / n; } if (!out.y) { const h = hit(q.x, q.y + dy / n); if (h) out.y = h; else q.y += dy / n; } } return out;
  },
  blockAt(st, tx, ty) { return st.B.find(b => !b.gone && tx >= b.c[0] && tx < b.c[0] + b.c[2] && ty >= b.c[1] && ty < b.c[1] + b.c[3]); },
  clearBlock(st, b) { b.gone = true; const [x, y, w, h] = b.c, g = G.level.grid; for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) g[j][i] = '.'; },
  smash(st, b, dir, y) {
    this.clearBlock(st, b); st.n.crash++; const cx = b.x + b.w / 2; Sfx.play('mcCrash', 1.3); fxShake(0.8); hitStop(0.09); Cam.kick(dir * 16, 6); Cam.punch(0.05); rumble(0, 0.6, 0.8, 260); rumble(1, 0.8, 0.8, 260);
    const n = Math.round(b.h / 54); for (let i = 0; i < n; i++) { const Y = b.y + (i + 0.5) * b.h / n, k = 1 - Math.min(1, Math.abs(Y - y) / 420); st.debris.push({ x: cx + Math.random() * 20 - 10, y: Y, vx: dir * (90 + 300 * k + Math.random() * 120), vy: -120 * k - Math.random() * 160, a: 0, va: dir * (0.6 + Math.random() * 3), t: 0, k: (i + b.seed) % 5, s: 0.8 + Math.random() * 0.3 }); }
    FX.dust(cx, MC.F, dir, 30, 'rgba(150,150,170,0.8)'); FX.smoke(cx, y, 18, 'rgba(170,176,200,0.7)', 26); FX.sparks(cx - dir * 40, y, 34, '#ffd86e', null, 0, 520); FX.shards(cx, y, 26, ['#a8483c', '#b98a3a', '#3f7f8f', '#8b93a8'], 460); FX.word(['Crash!', 'Kaboom!', 'Smash!'][st.n.crash % 3], cx, y - 70, '#ffd86e', 32);
    if (b.kind === 'power') { st.blast = 0.001; Sfx.play('mcThunder', 0.8); FX.boom(cx, y, 1.5); if (st.held) this.drop(st, true); }
  },

  // ---------- the crane
  rider(st) { return !st.fly && st.mm.on[1]; },
  hold(st, q) { st.held = q; q.rest = false; q.off = q.x + q.w / 2 - st.M.x; st.on = 1; st.M.vx *= 0.6; Sfx.play('mcClunk'); FX.sparks(st.M.x, st.M.y + MC.MH, 14, '#a8d8ff', null, 0, 240); hitStop(0.03); Cam.kick(0, 5); rumble(1, 0.2, 0.5, 90); rumble(0, 0.1, 0.4, 90); if (q.food) q.food = 2; },
  drop(st, quiet) { const q = st.held; if (!q) return; st.held = null; st.on = 0; q.vx = st.M.vx * 1.08; q.vy = Math.min(st.M.vy, 60); q.thrown = 1.6; q.r = 0; if (!quiet) { Sfx.play('mcDrop'); FX.ring(q.x + q.w / 2, q.y, 40, '#a8d8ff', 4, 0.25); } },
  reach(st) { const M = st.M; return st.T.find(q => !q.dead && !q.locked && q !== st.held && q.y - (M.y + MC.MH) < 24 && q.y - (M.y + MC.MH) > -10 && Math.abs(q.x + q.w / 2 - M.x) < (q.w + MC.MW) / 2 - 14); },
  crane(st, dt) {
    const p = G.players[0], b = G.players[1], C = st.C, M = st.M, i = p.input, live = !st.win && !st.fling, mv = live ? (i.right ? 1 : 0) - (i.left ? 1 : 0) : 0, ud = live ? (i.down ? 1 : 0) - (i.up || i.jump ? 1 : 0) : 0, F = MC.F, x00 = C.x; p.pendingJump = false;
    // who works the magnet: Bo on board, else Pip
    const act = b.pendingAct && this.rider(st) || p.pendingAct && !this.rider(st); if (p.pendingAct && this.rider(st) && live) { Sfx.play('mcHorn'); FX.ring(C.x, 80, 40, '#ffd86e', 3, 0.3); } p.pendingAct = b.pendingAct = false;
    if (act && live) { if (st.held) this.drop(st); else { st.on = 1; st.hum = 0.7; Sfx.play('mcHum'); } } if (st.hum > 0 && !st.held) { st.hum -= dt; const q = this.reach(st); if (q) this.hold(st, q); else if (st.hum <= 0) st.on = 0; }
    // the cab on its rail: stops at shut gates
    C.v = approach(C.v, mv * MC.vx, (mv ? 640 : 560) * dt); let lo = 80, hi = MC.cols * T - 60; for (const q of st.B) if (!q.gone && q.kind !== 'stack') { if (q.x > C.x) hi = Math.min(hi, q.x - 40); else if (q.kind !== 'wall') lo = Math.max(lo, q.x + q.w + 40); } if (st.part >= 4) lo = Math.max(lo, MC.maw - 60); C.x += C.v * dt; if (C.x < lo || C.x > hi) { C.x = clamp(C.x, lo, hi); C.v = 0; }
    const dL = ud * MC.winch * dt; C.L = clamp(C.L + dL, 44, F - MC.RY); if (ud) st.wind = (st.wind || 0) + ud * dt * 8;
    // the magnet: a weight on a chain
    M.vy += MC.G * dt; M.vx *= 1 - dt * (mv ? 0.3 : 1.25); if (st.suck > 0) M.vx -= 520 * dt; const q = st.held, vx0 = M.vx; this.shift(st, M.vx * dt, M.vy * dt);
    for (let k = 0; k < 3; k++) { const X = M.x - C.x, Y = M.y - MC.RY, d = Math.hypot(X, Y); if (d <= C.L) break; const ux = X / d, uy = Y / d; this.shift(st, -ux * (d - C.L), -uy * (d - C.L)); if (!k) { const vr = (M.vx - C.v) * ux + M.vy * uy - (dL > 0 ? MC.winch : Math.min(0, dL / dt)); if (vr > 0) { M.vx -= ux * vr; M.vy -= uy * vr; } } }
    // never up over the rail (it could hook itself on top of a gate)
    if (M.y < MC.RY + 38) { this.shift(st, 0, MC.RY + 38 - M.y); if (M.vy < 0) M.vy *= 0.4; M.vx *= 1 - dt * 2; }
    // the magnet is caught on something: the chain holds the cab back
    const Y = M.y - MC.RY; if (Math.hypot(M.x - C.x, Y) > C.L + 4) { C.L = Math.max(C.L, Y); const X = Math.sqrt(Math.max(0, C.L * C.L - Y * Y)); C.x = clamp(C.x, M.x - X, M.x + X); C.v *= 0.9; } const d = Math.hypot(M.x - C.x, Y); if (C.L > d + 10) C.L = d + 10;
    M.a += (clamp((C.x - M.x) / Math.max(60, d) * 0.7, -0.5, 0.5) - M.a) * Math.min(1, dt * 14); Movers.to(st.mm, M.x - MC.MW / 2, M.y); if (q) { q.off *= 1 - Math.min(1, dt * 7); Movers.to(q.m, q.x, q.y); q.m.off = q.w < 100; } C.moved = C.x - x00;
  },
  // move the magnet with what hangs on it
  shift(st, dx, dy) {
    const M = st.M, q = st.held, mag = { x: M.x - MC.MW / 2, y: M.y, w: MC.MW, h: MC.MH }, skip = o => o === q, x0 = mag.x, y0 = mag.y, r = this.slide(st, mag, dx, dy, skip); let gx = mag.x - x0, gy = mag.y - y0, r2 = null;
    if (q) { const want = [M.x + q.off - q.w / 2, M.y + MC.MH - (q.kind === 'ball' ? 4 : 0)], fx = want[0] - q.x, fy = want[1] - q.y, a = { x: q.x, y: q.y, w: q.w, h: q.h }; r2 = this.slide(st, a, gx + fx, gy + fy, o => o === q); const lx = a.x - q.x - fx, ly = a.y - q.y - fy; q.x = a.x; q.y = a.y; if (r2.x) gx = Math.abs(lx) < Math.abs(gx) || lx * gx < 0 ? lx : gx; if (r2.y) gy = Math.abs(ly) < Math.abs(gy) || ly * gy < 0 ? ly : gy; }
    M.x += gx; M.y += gy; const hx = (r2 && r2.x) || r.x, hy = (r2 && r2.y) || r.y;
    if (hx) { const v = M.vx, sp = Math.abs(v); if (sp > 60) { const b = hx.t && this.blockAt(st, ...hx.t); if (b && q && q.kind === 'ball' && (b.kind === 'wall' || b.kind === 'power')) { b.shake = 0.4; if (sp > 215) { b.hp -= sp > 330 ? 2 : 1; if (b.hp <= 0) { this.smash(st, b, Math.sign(v), M.y + 70); M.vx *= 0.55; return; } Sfx.play('mcCrash', 0.6); fxShake(0.4); hitStop(0.05); FX.sparks(M.x + Math.sign(v) * 46, M.y + 70, 24, '#ffd86e', null, 0, 420); FX.word('Once more!', M.x, M.y - 60, '#ffe7a8', 22); } else { Sfx.play('mcBonk'); FX.word('Faster!', M.x, M.y - 60, '#ffe7a8', 20); } } else if (sp > 130) { Sfx.play('mcBonk'); FX.sparks(M.x + Math.sign(v) * 48, M.y + 14, 8, '#ffd86e', null, 0, 240); } } if (Math.sign(v) === Math.sign(dx) || !dx) M.vx = -v * 0.3; }
    if (hy) { if (M.vy > 240) { Sfx.play('mcBonk'); FX.dust(M.x, M.y + MC.MH + (q ? q.h : 0), 0, 6, 'rgba(190,196,214,0.7)'); } if (dy > 0) M.vy = Math.min(M.vy, 0); }
  },
  // everything that is loose falls, slides, stacks and clatters
  things(st, dt) {
    for (const q of st.T) {
      if (q.dead || q === st.held || q.locked) continue; q.thrown = Math.max(0, (q.thrown || 0) - dt); q.r *= 1 - Math.min(1, dt * 5);
      if (q.rest && !this.free(st, q)) continue; q.rest = false; q.vy += MC.G * dt;  const vy = q.vy, r = this.slide(st, q, q.vx * dt, q.vy * dt, () => false); if (r.x) { if (Math.abs(q.vx) > 160) { Sfx.play('mcBonk'); FX.sparks(q.x + q.w / 2, q.y + q.h / 2, 10, '#ffd86e'); } q.vx *= -0.3; }
      if (r.y && vy > 0) { if (vy > 160) { const k = clamp(vy / 900, 0.2, 1); Sfx.play('mcCrash', k * 0.8); fxShake(k * 0.35); FX.dust(q.x + q.w / 2, q.y + q.h, 0, 10, 'rgba(170,176,196,0.8)'); q.r = 0.06 * Math.sign(q.vx || 1); } q.vy = vy > 330 ? -vy * 0.16 : 0; q.vx = approach(q.vx, 0, 900 * dt); if (Math.abs(q.vx) < 4 && q.vy === 0) { q.vx = 0; q.rest = true; } } else if (r.y) q.vy = 0;
      if (q.y > MC.F + 70) { q.dead = true; q.m.off = true; FX.splash(q.x + q.w / 2, MC.F + 10, 1.6, '#b4ec5a'); if (q.kind !== 'bale') { const n = this.thing(st, q.kind, q.kind === 'car' && !q.food ? 560 : clamp(q.x, 100, 9000), 200, { col: q.col, k: q.k }); n.x = q.x < 1700 ? 600 : n.x; } }
      Movers.to(q.m, q.x, q.y);
    }
  },
  free(st, q) { const y = q.y + 1.5; if (this.tiles(q.x, y, q.w, q.h)) return false; for (const o of st.T) if (o !== q && !o.dead && this.over(o, q.x, y, q.w, q.h)) return false; return true; },

  pre(dt) {
    const st = G.mst, [p, b] = G.players; if (!st.go) { st.go = 1; b.x = st.M.x - 11; b.y = st.M.y - PH; b.vy = 0; b.onMover = st.mm; st.mm.on[1] = true; p.face = 1; }
    if (st.fling) { const f = Math.min(1, st.fling / 0.8), e = f * f * (3 - 2 * f), C = st.C, M = st.M; st.fling += dt; C.x = st.flingFrom[0] + (st.flingX - st.flingFrom[0]) * e; C.v = 0; C.L = st.flingFrom[1] + (230 - st.flingFrom[1]) * e; M.x = C.x; M.y = MC.RY + C.L; M.vx = M.vy = 0; Movers.to(st.mm, M.x - MC.MW / 2, M.y); for (const q of G.players) q.pendingAct = false; if (f >= 1) st.fling = 0; }
    else this.crane(st, dt);
    this.things(st, dt); p.vx = p.vy = 0; p.grounded = false; p.pendingJump = false; p.jumpBuf = 0;
    if (st.zapT > 0) { st.zapT -= dt; b.vx = approach(b.vx, 0, 900 * dt); b.stun = Math.max(b.stun, 0.05); }
    // a jump off the swinging magnet keeps its speed
    if (this.rider(st)) { st.keep = st.M.vx; st.keepT = 1; } else if (st.keepT > 0 && !b.grounded && !st.fly) { st.keepT -= dt; moveX(b, st.keep * dt * 0.92, true); } else st.keepT = 0;
    if (st.fly) { b.vx = b.vy = 0; b.pendingJump = false; }
  },
  // Bo comes back to the magnet in a bubble
  bring(st, word, x = null, y = null) { const b = G.players[1]; if (st.fly) return; G.falls++; if (word) FX.word(word, b.x + 11, b.y - 26, '#ffe7a8', 26); st.fly = { t: 0, x: x === null ? b.x : x, y: y === null ? b.y : y }; Sfx.play('respawn'); },
  step(dt) {
    const st = G.mst, [p, b] = G.players, C = st.C, M = st.M, X = b.x + 11; Pickups.step();
    p.x = C.x - 11; p.y = MC.RY - 38; p.pose = st.win > 1.2 ? 'cheer' : 'sit'; p.gaze = [clamp((M.x - C.x) / 200 + C.v / 500, -1, 1), 0.9]; if (Math.abs(C.v) > 20) p.face = Math.sign(C.v); p.hands = st.win > 1.2 ? null : [[-9 + clamp(C.v / 60, -3, 3), -13], [9 + clamp(C.v / 60, -3, 3), -13]]; p.mood = st.win ? 'happy' : st.part === 3 && !st.busy ? 'scared' : null;
    if (st.fly) { const f = st.fly; f.t += dt; const u = clamp(f.t / 0.75, 0, 1), e = u * u * (3 - 2 * u); b.x = f.x + (M.x - 11 - f.x) * e; b.y = f.y + (M.y - PH - 1 - f.y) * e - Math.sin(u * 3.14) * 70; b.vx = b.vy = 0; b.mood = 'wow'; b.pose = 'cheer'; if (u >= 1) { st.fly = null; b.pose = null; b.vy = 0; Sfx.play('mcClunk'); } }
    else { b.mood = st.win ? 'happy' : st.zapT > 0 ? 'wow' : st.part === 3 && !st.busy ? 'scared' : Math.abs(M.vx) > 330 && this.rider(st) ? 'wow' : null; b.pose = st.win > 1.2 && b.grounded ? 'cheer' : null; }
    Pools.step({ onIn: (q, pool) => { if (q === b && !st.fly) { Pools.splash(X, pool, 1.4); this.bring(st, 'Yuck!'); } } }); if (!st.fly && b.y > MC.F + 80) this.bring(st, 'Whoops!');
    // the live coils
    if (st.zapT <= 0 && !st.fly) for (const [x0, x1, y1] of MC.coils) if (X > x0 - 4 && X < x1 + 4 && b.y < y1 && b.y > 90) this.zapBo(st, X, 130);
    st.flash = Math.max(0, st.flash - dt * 2.6); P27.flash = st.flash; st.zaps = st.zaps.filter(z => (z.t += dt) < 0.32); for (const q of st.B) { q.shake = Math.max(0, q.shake - dt); if (q.opening && q.open < 1) { q.open = Math.min(1, q.open + dt * 1.1); if (q.open > 0.75 && !q.gone) this.clearBlock(st, q); } }
    for (const d of st.debris) { d.t += dt; d.vy += 1300 * dt; d.x += d.vx * dt; d.y += d.vy * dt; d.a += d.va * dt; if (d.y > MC.F - 16 && d.vy > 0) { d.y = MC.F - 16; d.vy *= -0.34; d.vx *= 0.6; d.va *= 0.5; if (d.vy < -60) FX.dust(d.x, MC.F, 0, 3, 'rgba(160,166,186,0.6)'); } } st.debris = st.debris.filter(d => d.t < 3.4);
    st.rumbleT -= dt; if (st.rumbleT < 0 && !st.win) { st.rumbleT = 5 + (G.tickN % 5); Sfx.play('mcThunder', 0.25); }
    this.story(st, dt);
  },
  zapBo(st, x, y0) { const b = G.players[1]; st.zapT = 0.9; st.n.zap++; G.falls++; st.zaps.push({ x0: x, y0, x1: b.x + 11, y1: b.y + 8, t: 0, s: G.tickN }); Sfx.play('mcZapped'); FX.sparks(b.x + 11, b.y + 10, 26, '#cfe2ff', null, 0, 380); FX.word('Bzzzt!', b.x + 11, b.y - 30, '#cfe2ff', 26); b.vy = -330; b.grounded = false; b.onMover = null; b.offT = 0.2; hitStop(0.06); rumble(1, 0.9, 0.9, 300); },
  strike(st, x, y, k = 1) { st.zaps.push({ x0: x + 60 - (G.tickN % 120), y0: -60, x1: x, y1: y, t: 0, s: G.tickN, w: 5 }); st.flash = 1; Sfx.play('mcThunder', k); fxShake(0.7 * k); hitStop(0.07); FX.flash(x, y, 120, '#e8f0ff', 0.2); FX.ring(x, y, 130, '#bcd4ff', 8, 0.45); FX.sparks(x, y, 44, '#d8e6ff', null, 0, 560); rumble(0, 0.7, 0.7, 260); rumble(1, 0.7, 0.7, 260); },
  open(st, id) { const b = st.B.find(q => q.id === id); if (b && !b.opening) { b.opening = true; Sfx.play('mcGate'); } },

  // ---------- the shift
  story(st, dt) {
    const [p, b] = G.players, C = st.C, M = st.M, F = MC.F, names = [['Night Shift', 'Pip drives, Bo works the magnet'], ['Wrecking Ball', 'Take a run-up'], ['Catch the Lightning', 'Hop off before it strikes!'], ['The Crusher', 'It is hungry. Go, go, go!'], ['Feeding Time', 'Three gas drums, right in the mouth']], to = k => { if (st.part < k) { st.part = k; HUD.chapter(...names[k]); } };
    to(0); const car = st.T[0], on = q => !q.dead && q !== st.held && q.rest && q.x + q.w / 2 > MC.scale[0] && q.x + q.w / 2 < MC.scale[1] && q.y + q.h > F - 60, wt = st.T.some(q => (q.kind === 'car' || q.kind === 'van' || q.kind === 'bug') && on(q)); st.plate = approach(st.plate, wt ? 1 : 0, dt * 3); if (st.plate >= 1 && !st.g1) { st.g1 = true; this.open(st, 'g1'); Sfx.play('roundWin'); FX.word('Ding!', 960, F - 110, '#a8f07a', 28); }
    if (C.x > 1640) to(1); const w2 = st.B.find(q => q.id === 'w2'); if (w2.gone && st.part < 2) { to(2); } if (st.blast) { st.blast += dt; if (st.blast < 1.6 && Math.random() < dt * 22) FX.sparks(w2.x + 45 + Math.random() * 80 - 40, F - 60 - Math.random() * 300, 12, '#a8d8ff', null, 0, 360); }
    st.dark = approach(st.dark, st.part === 2 && !st.power ? 1 : 0, dt * 1.2);
    // hold the battery in the ring until lightning strikes it
    const bat = st.T.find(q => q.kind === 'battery' && !q.dead), R = MC.rings[st.ring]; st.inRing = false;
    if (R && bat && st.part === 2) { const bx = bat.x + bat.w / 2, by = bat.y + bat.h / 2; st.inRing = st.held === bat && Math.hypot(bx - R[0], by - R[1]) < 66; if (st.inRing) { M.vx += (R[0] - bx) * 9 * dt; M.vx *= 1 - dt * 3.2; } const was = st.warn; st.warn = st.inRing ? st.warn + dt : Math.max(0, st.warn - dt * 0.7); if (st.inRing && Math.floor(was * 3) !== Math.floor(st.warn * 3)) { Sfx.play('mcCrackle'); FX.sparks(bx, by - 40, 5, '#d8e6ff'); } if (st.warn > 2.5) { st.warn = 0; st.ring++; this.strike(st, bx, by - 40); FX.word(['Charged!', 'More power!', 'Full!'][st.ring - 1], bx, by - 110, '#d8ff9a', 30); if (this.rider(st) || (Math.abs(b.x + 11 - bx) < 60 && Math.abs(b.y - M.y) < 70)) this.zapBo(st, b.x + 11, b.y - 120); } }
    if (st.ring >= 3 && bat && !st.power && bat !== st.held && Math.abs(bat.x + bat.w / 2 - MC.socket) < 54 && bat.y + bat.h > F - 34 && bat.rest) { st.power = 0.001; bat.locked = true; bat.x = MC.socket - bat.w / 2; bat.y = F - 26 - bat.h; Movers.to(bat.m, bat.x, bat.y); Sfx.play('mcPower'); FX.ring(MC.socket, bat.y + 40, 160, '#d8ff9a', 9, 0.5); FX.sparks(MC.socket, bat.y, 40, '#d8ff9a', null, 0, 420); }
    if (st.power && st.power < 99) { const was = st.power; st.power += dt; if (was < 1.3 && st.power >= 1.3) { to(3); st.boss = { x: Math.min(C.x, b.x) - 1050, v: 0, jaw: 0, t: 0, hurt: 0, eat: 0, open: 0.4 }; Sfx.play('mcRoar', 1.3); fxShake(0.8); this.open(st, 'g2'); Cam.show(Math.min(C.x, b.x) - 860, 90, 1060, 600, 1.7); } if (st.power > 3) st.power = 99; }
    Cam.lead = { x: clamp(M.x + 60, C.x - 200, C.x + 260), y: F + 6 }; if (st.boss) this.crusher(st, st.boss, dt);
    if (st.win) this.morning(st, dt);
  },
  crusher(st, q, dt) {
    const [p, b] = G.players, C = st.C, M = st.M, F = MC.F, front = Math.min(b.x + 11, M.x, C.x), last = Math.max(b.x, C.x); q.t += dt; q.hurt = Math.max(0, q.hurt - dt); q.lunge = Math.max(0, (q.lunge || 0) - dt * 2.6); q.eat = Math.max(0, q.eat - dt); st.busy = q.eat > 0 || st.part === 4;
    if (st.part === 3) {
      const gap = front - q.x, want = q.eat > 0 || q.hurt > 0 ? 0 : q.t < 1.7 ? 260 : gap > 640 ? 330 : gap < 190 ? 128 : 172; q.v = approach(q.v, want, 520 * dt); q.x = Math.min(MC.maw, q.x + q.v * dt); q.open = approach(q.open, q.eat > 0 ? 0.35 + 0.35 * Math.sin(q.t * 16) : 0.55 + 0.25 * Math.sin(q.t * 3.4), dt * 6); Cam.lead = { x: q.x - 90, y: F + 6 };
      if (Math.floor(q.t * 2.2) !== Math.floor((q.t - dt) * 2.2) && q.v > 40) { fxShake(0.14); FX.dust(q.x - 60, F, -1, 5, 'rgba(120,124,146,0.8)'); }
      for (const o of st.B) if (!o.gone && o.x < q.x - 14 && o.kind === 'stack' && o.x > 4500) { this.clearBlock(st, o); Sfx.play('mcCrash', 0.9); fxShake(0.5); FX.shards(o.x + 40, o.y + o.h / 2, 26, ['#a8483c', '#b98a3a', '#3f7f8f', '#8b93a8'], 420); FX.smoke(o.x + 40, F - 60, 10, 'rgba(150,156,180,0.7)', 24); }
      for (const o of Pickups.list) if (!o.by && o.x < q.x - 30) o.y = -9000; const cell = st.T.find(o => o.locked); if (cell && !cell.dead && q.x > cell.x + 90) { cell.dead = true; cell.m.off = true; }
      for (const o of st.T) if (!o.dead && o !== st.held && !o.locked && o.kind !== 'ball' && o.x < q.x - 6 && o.x > q.x - 900) { o.dead = true; o.m.off = true; const snack = o.food === 2; q.eat = snack ? 2.6 : 0.8; Sfx.play('mcNom'); FX.shards(q.x - 20, F - 200, 24, [o.col || '#8b93a8', '#8b93a8', '#ffd86e'], 380); if (snack) { st.n.snack++; FX.word('Nom nom nom!', q.x + 20, F - 440, '#ffd86e', 30); } }
      if (!st.fly && !st.fling && (b.x + 11 < q.x - 8 || M.x < q.x - 26) && q.t > 1.7) this.chomp(st, q);
      if (q.x >= MC.maw - 1 || (C.x > 8620 && q.x > MC.maw - 700)) { st.part4 = (st.part4 || 0) + dt; }
      if (C.x > 8560) { st.part = 4; HUD.chapter('Feeding Time', 'Three gas drums, right in the mouth'); q.cyc = 0; Sfx.play('mcRoar', 1); }
    } else {
      q.v = approach(q.v, q.x < MC.maw ? 300 : 0, 600 * dt); q.x = Math.min(MC.maw, q.x + q.v * dt); Cam.lead = { x: q.x - 150, y: F + 6 }; if (st.win) { q.open = approach(q.open, 1.25, dt * 2.4); return; } if (q.x < MC.maw) return; q.cyc = (q.cyc || 0) + dt; const u = q.cyc % 4.6, shut = u > 3.7; q.open = approach(q.open, q.hurt > 0 ? 0.3 + 0.3 * Math.sin(q.t * 40) : shut ? 0 : 1, dt * (shut ? 9 : 3)); if (shut && !q.was) { Sfx.play('mcBonk'); fxShake(0.25); } q.was = shut; st.suck = !shut && u > 1.5 && u < 2.7 && st.fed > 0 && q.hurt <= 0 ? 1 : 0;
      if (st.suck && Math.random() < dt * 60) FX.dust(q.x + 260 + Math.random() * 200, F - 120 - Math.random() * 300, -3, 1, 'rgba(200,210,230,0.6)');
      let gas = st.T.find(o => o.kind === 'gas' && !o.dead); if (!gas) { q.wait = (q.wait || 0) + dt; if (q.wait > 0.9 && st.fed + (st.boomT ? 1 : 0) < 3) { q.wait = 0; gas = this.thing(st, 'gas', MC.pipe - 23, 150 + 58, {}); gas.vy = 60; Sfx.play('mcDrop'); } }
      // on the ground under its chin: trampled, and a new one comes
      if (gas && gas !== st.held && gas.rest && gas.x + 23 < q.x + 130) { gas.dead = true; gas.m.off = true; Sfx.play('mcCrash', 0.5); FX.word('Missed!', gas.x + 23, gas.y - 20, '#ffe7a8', 24); FX.shards(gas.x + 23, gas.y + 20, 14, ['#d8473c', '#8b93a8'], 300); gas = null; }
      if (gas && gas !== st.held && gas.x + 23 < q.x + 160 && gas.y + 29 > F - 340 && gas.y + 29 < F - 70 && q.open > 0.45) { q.lunge = 1; q.bite = { x: gas.x + 23 - q.x, y: gas.y + 29 - F }; gas.dead = true; gas.m.off = true; st.boomT = 0.001; Sfx.play('mcNom'); FX.word('Gulp!', q.x + 40, F - 420, '#ffe7a8', 26); q.hurt = 0.9; }
      if (st.boomT) { st.boomT += dt; if (st.boomT > 0.75) { st.boomT = 0; st.fed++; st.n.snack++; q.hurt = 1.1; FX.boom(q.x - 60, F - 210, 1.6); Sfx.play('mcCrash', 1.4); Sfx.play('mcRoar', 0.8); fxShake(0.9); hitStop(0.09); Cam.kick(-14, 4); FX.sparks(q.x - 20, F - 220, 50, '#ffb347', 0, 0.9, 620); FX.smoke(q.x - 160, F - 420, 18, 'rgba(80,80,100,0.8)', 30); FX.word(['Boom!', 'Boooom!', 'KABOOM!'][st.fed - 1], q.x + 60, F - 440, '#ffb347', 34 + st.fed * 5); if (st.fed >= 3) { st.win = 0.001; st.suck = 0; } } }
      if (!st.fly && !st.fling && !st.win && q.hurt <= 0 && (M.x < q.x + 4 || b.x + 11 < q.x)) this.chomp(st, q);
    }
  },
  // caught: a chew, and out again
  chomp(st, q) { const b = G.players[1]; q.open = 0; q.eat = 1.5; Sfx.play('mcNom'); fxShake(0.6); hitStop(0.08); if (st.held) this.drop(st, true); FX.word('Ptooey!', q.x + 90, MC.F - 400, '#ffe7a8', 32); Sfx.play('mcSpit'); st.fling = 0.001; st.flingX = Math.min(q.x + (st.part === 4 ? 300 : 520), 9000); st.flingFrom = [st.C.x, st.C.L]; st.fly = null; this.bring(st, null, q.x - 20, MC.F - 210); st.fly.t = -0.35; },
  morning(st, dt) {
    const was = st.win, q = st.boss, F = MC.F, at = k => was < k && st.win >= k; st.win += dt; if (st.held && at(0.05)) this.drop(st, true); st.morn = approach(st.morn, clamp((st.win - 1) / 2.4, 0, 1), dt);
    if (st.win < 1.7 && Math.random() < dt * 9) { FX.boom(q.x - 60 - Math.random() * 300, F - 80 - Math.random() * 330, 0.8); Sfx.play('mcCrash', 0.6); fxShake(0.4); } if (at(1.7)) { Sfx.play('mcPower'); this.open(st, 'g3'); FX.word('Burp!', q.x + 70, F - 330, '#d8ff9a', 40); }
    if (st.win > 1.7 && st.win < 4 && Math.random() < dt * 34) FX.shards(q.x + 10, F - 230, 3, ['#ffc53d', '#ffe08a', '#e8a83c', '#a8d8ff'], 620); if (st.win > 2.2 && Math.random() < dt * 20) confetti(q.x + 150 + Math.random() * 700, 150 + Math.random() * 100);
    if (at(2.6)) Sfx.play('roundWin'); if (st.win > 5 && !st.done) { st.done = true; G.level.goal = { x: st.M.x, y: st.M.y - 60 }; levelClear(); }
  },

  // ---------- drawing
  sp(k, w, h, ox, oy, f) { return artSprite('mc_' + k, w, h, ox, oy, f, Math.max(1.02, Cam.cfg.zoom)); },
  backdrop() { const m = G.mst.morn || 0; if (m < 1) Backdrop.draw('w27yard'); if (m > 0) { ctx.save(); ctx.globalAlpha = m; Backdrop.draw('w27morn'); ctx.restore(); } return true; },
  back() {
    const st = G.mst, m = st.morn, d = st.dark, V = Cam.view(), t = G.clock; Lumen.look({ day: 0.8 - 0.1 * d + 0.16 * m + 0.3 * st.flash * (1 - m), dayCol: Brush.mix(Brush.mix('#c0d2ff', '#a4c0ff', d), '#fff0dc', m), rays: 0.1 + 0.3 * m, sunOff: m < 0.5, sun: m < 0.5 ? [700, 60] : [610, 372], mist: (0.12 - 0.06 * d) * (1 - m), mistCol: '#6f96e0', rim: 0.95 - 0.35 * m, deep: 0.3, haze: 0.1, hazeCol: m < 0.5 ? '#4f7fd0' : '#ffd9b0', vignette: 0.32 - 0.1 * m }); Props.draw('back');
    if (d < 0.9 && m < 0.6) for (const x of [340, 1040, 1860, 2700, 3480, 3860, 4300, 4920, 5480, 6160, 6700, 7180, 7780, 8380, 9040]) if (Cam.see(x, 340, 260)) { const a = (1 - d) * (1 - m), y = MC.F - 270; const g = ctx.createLinearGradient(x, y, x, MC.F); g.addColorStop(0, `rgba(255,214,140,${0.3 * a})`); g.addColorStop(1, 'rgba(255,206,130,0.05)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x - 30, y); ctx.lineTo(x - 150, MC.F); ctx.lineTo(x + 150, MC.F); ctx.lineTo(x + 30, y); ctx.closePath(); ctx.fill(); Lumen.lamp(x, y + 60, 330, '#ffdc9c', 0.66 * a); Lumen.lamp(x, MC.F - 40, 280, '#ffc070', 0.8 * a); }
    // no power: fires in old oil drums light the yard
    if (m < 0.6) for (const x of MC.fires) if (Cam.see(x, MC.F - 40, 240)) P27.drum(x, MC.F, t, 1 - m);
    // the live coils: two steel drums on the rail and a curtain of sparks under them
    for (const [x0, x1, y1] of MC.coils) if (Cam.see((x0 + x1) / 2, 200, 220) && m < 0.5) {
      for (const x of [x0, x1]) blitSprite(this.sp('coil', 44, 90, 22, 0, c => { P27.sheet(c, -8, 0, 16, 24, '#5d6884', 2); for (let i = 0; i < 6; i++) { c.fillStyle = i & 1 ? '#a85a34' : '#d98a4a'; rrOn(c, -18, 22 + i * 8, 36, 7, 3); c.fill(); } c.fillStyle = '#c8d2e6'; circleOn(c, 0, 78, 9); c.fill(); }), x, 66);
      const g = ctx.createLinearGradient(0, 130, 0, y1); g.addColorStop(0, 'rgba(120,160,255,0.26)'); g.addColorStop(0.8, 'rgba(120,160,255,0.14)'); g.addColorStop(1, 'rgba(140,180,255,0)'); ctx.fillStyle = g; ctx.fillRect(x0 - 4, 130, x1 - x0 + 8, y1 - 130); const n = Math.floor(t * 14); for (let i = 0; i < 4; i++) { const h = hash(n + i * 31, x0), y = 144 + (i + (h % 10) / 10) / 4 * (y1 - 160); P27.zap(ctx, x0, 144, x0 + 10, y, h, 1.1, 0.8); P27.zap(ctx, x0 + 10, y, x1 - 10, y + (h >>> 8) % 40 - 20, h >>> 3, 1.3, 0.9); P27.zap(ctx, x1, 144, x1 - 10, y, h >>> 5, 1.1, 0.8); }
      Lumen.lamp((x0 + x1) / 2, (130 + y1) / 2, 210, '#8fb4ff', 0.7 + 0.2 * Math.sin(t * 30)); ctx.strokeStyle = 'rgba(200,220,255,0.6)'; ctx.setLineDash([5, 7]); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x0, y1); ctx.lineTo(x1, y1); ctx.stroke(); ctx.setLineDash([]);
    }
    // the cable from the socket: green when the power is back
    if (Cam.see(MC.socket, 500, 400)) { ctx.strokeStyle = '#10131f'; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(MC.socket + 60, MC.F - 40); ctx.bezierCurveTo(MC.socket + 100, MC.F - 60, MC.socket + 70, MC.F - 4, MC.socket + 118, MC.F - 60); ctx.stroke(); ctx.strokeStyle = st.power ? '#b8f07a' : '#4a5570'; ctx.lineWidth = 4; ctx.stroke(); }
    // the scale: a steel plate with a dial that swings round
    if (Cam.see(960, 500, 240)) { const k = st.plate; blitSprite(this.sp('dial', 130, 130, 65, 65, c => { P27.sheet(c, -5, 40, 10, 24, '#5d6884', 2); c.fillStyle = '#1a1f32'; circleOn(c, 0, 0, 52); c.fill(); c.fillStyle = '#f4ead0'; circleOn(c, 0, 0, 46); c.fill(); c.fillStyle = '#a8d86a'; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, 42, -0.7, 0.5); c.closePath(); c.fill(); c.fillStyle = '#f4ead0'; circleOn(c, 0, 0, 30); c.fill(); for (let i = 0; i < 11; i++) { const a = -3.9 + i * 0.44; c.strokeStyle = '#3a3048'; c.lineWidth = i % 5 ? 2 : 4; c.beginPath(); c.moveTo(Math.cos(a) * 34, Math.sin(a) * 34); c.lineTo(Math.cos(a) * 42, Math.sin(a) * 42); c.stroke(); } c.save(); c.translate(-17, 10); c.scale(0.27, 0.27); P27.car(c, 130, 58, '#d8483c', 0, 1); c.restore(); }), 960, MC.F - 220); ctx.save(); ctx.translate(960, MC.F - 220); ctx.rotate(-3.9 + 3.8 * k + (k < 0.05 ? Math.sin(t * 3) * 0.03 : Math.sin(t * 20) * 0.04 * (k < 1 ? 1 : 0.2))); ctx.strokeStyle = '#d8393c'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-8, 0); ctx.lineTo(36, 0); ctx.stroke(); ctx.restore(); ctx.fillStyle = '#2a2036'; circle(960, MC.F - 220, 5); ctx.fill(); ctx.fillStyle = '#5d6884'; ctx.fillRect(956, MC.F - 158, 8, 152); P27.sheet(ctx, MC.scale[0], MC.F - 9 + 5 * k, 120, 12, k > 0.5 ? '#7fc04a' : '#d8a83c', 3); }
    // the rings where the lightning comes down
    if (st.part === 2) MC.rings.forEach(([x, y], i) => { if (!Cam.see(x, y, 160) || i < st.ring) return; const on = i === st.ring, k = on ? st.warn / 2.5 : 0, r = 62 + Math.sin(t * 5) * 3 * (on ? 1 : 0); ctx.save(); ctx.translate(x, y); ctx.globalAlpha = on ? 1 : 0.35; ctx.strokeStyle = 'rgba(190,215,255,0.35)'; ctx.lineWidth = 12; circle(0, 0, r); ctx.stroke(); ctx.strokeStyle = '#dbe8ff'; ctx.lineWidth = 3; ctx.setLineDash([14, 10]); ctx.lineDashOffset = -t * 40; circle(0, 0, r); ctx.stroke(); ctx.setLineDash([]); if (k > 0) { ctx.strokeStyle = '#d8ff9a'; ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(0, 0, r, -1.571, -1.571 + 6.283 * k); ctx.stroke(); } ctx.restore(); if (on) { Lumen.lamp(x, y, 210, '#bcd2ff', 0.8 + 0.4 * k); for (let j = 0; j < 2 + k * 5; j++) if ((Math.floor(t * 12) + j) % 3 === 0) { const h = hash(Math.floor(t * 12), j), a = h % 628 / 100; P27.zap(ctx, x + Math.cos(a) * r, y + Math.sin(a) * r, x + Math.cos(a) * (r + 40), y + Math.sin(a) * (r + 40), h, 1.1, 0.9); } } });
  },
  // one thing at its place (cars, ball, battery, drums, bales)
  paintThing(q) {
    const w = q.w, h = q.h, m = 8, art = { car: c => P27.car(c, w, h, q.col, q.k, q.id + 1), van: c => P27.car(c, w, h, q.col, 1, 1), bug: c => P27.car(c, w, h, q.col, 2, 2), ball: c => P27.ball(c, w / 2), battery: c => P27.battery(c, w, h), gas: c => P27.gas(c, w, h), bale: c => P27.bale(c, w, h, q.col, 3) }[q.kind];
    return this.sp(q.kind + (q.col || '') + q.k, w + m * 2, h + m * 2, m + w / 2, m + h / 2, c => { c.save(); c.translate(-w / 2, -h / 2); art(c); c.restore(); P27.rim(c, '#d4e6ff'); });
  },
  chain(st) {
    const C = st.C, M = st.M, x0 = C.x, y0 = MC.RY - 6, x1 = M.x, y1 = M.y - 12, d = Math.hypot(x1 - x0, y1 - y0), slack = Math.max(0, C.L - Math.hypot(M.x - C.x, M.y - MC.RY)), n = Math.max(2, Math.round(d / 8.6)), sag = Math.sqrt(slack) * 5 + clamp(-M.vx * 0.012, -9, 9); ctx.lineCap = 'round';
    const at = u => [x0 + (x1 - x0) * u + Math.sin(u * 3.1416) * sag, y0 + (y1 - y0) * u]; for (const [w, w2, col, col2] of [[7, 5, '#12141f', '#12141f'], [4.2, 2.4, '#aab4ca', '#6e7a94']]) for (const odd of [0, 1]) { ctx.strokeStyle = odd ? col2 : col; ctx.lineWidth = odd ? w2 : w; ctx.beginPath(); for (let i = odd; i < n; i += 2) { const [a, b] = at((i + 0.12) / n), [c, e] = at((i + 0.95) / n); ctx.moveTo(a, b); ctx.lineTo(c, e); } ctx.stroke(); }
  },
  draw() {
    const st = G.mst, t = G.clock, C = st.C, M = st.M, F = MC.F; 
    // gates, walls and stacks
    for (const b of st.B) { if ((b.gone && !(b.kind === 'gate' && b.open)) || (st.boss && b.x < st.boss.x - 60 && b.x > 4500) || !Cam.see(b.x + b.w / 2, b.y + b.h / 2, 420)) continue; const sx = b.shake ? Math.sin(t * 70) * b.shake * 9 : 0; if (b.kind === 'gate') { const up = b.open * (b.h - 40); ctx.save(); ctx.beginPath(); ctx.rect(b.x - 30, b.y - 10, b.w + 60, b.h + 12); ctx.clip(); blitSprite(this.sp('gate' + b.w, b.w, b.h, 0, 0, c => { for (let y = 0; y < b.h; y += 32) { P27.sheet(c, 4, y, b.w - 8, 31, '#7a86a0', 2); P27.rivets(c, 12, y + 16, b.w - 12, y + 16, 3); } P27.stripes(c, 4, b.h - 46, b.w - 8, 40, 14); }), b.x, b.y - up); ctx.restore(); for (const x of [b.x - 12, b.x + b.w - 6]) blitSprite(this.sp('jamb', 20, 500, 0, 10, c => { P27.sheet(c, 0, -8, 18, 490, '#4b566e', 3); P27.rivets(c, 9, 10, 9, 460, 14); }), x, b.y); const on = b.opening; ctx.fillStyle = on ? '#a8f07a' : Math.sin(t * 6) > 0 ? '#ff6a4a' : '#7a2a2a'; circle(b.x + b.w / 2, b.y - 14, 9); ctx.fill(); Lumen.lamp(b.x + b.w / 2, b.y, 120, on ? '#a8f07a' : '#ff6a4a', on || Math.sin(t * 6) > 0 ? 0.8 : 0.25); continue; }
      blitSprite(this.sp('b' + b.id, b.w + 60, b.h + 20, 30, 10, c => this.blockArt(c, b)), b.x + sx, b.y); if (b.kind === 'power') { for (const y of [80, 200, 320]) if (Math.sin(t * 9 + y) > -0.3) { ctx.fillStyle = '#ffe08a'; circle(b.x + 45 + sx, b.y + y, 5); ctx.fill(); } Lumen.lamp(b.x + 45, b.y + 160, 220, '#ffd06a', 0.7); if (Math.floor(t * 7) % 3 === 0) P27.zap(ctx, b.x - 6, b.y + 30, b.x + 96, b.y + 40, Math.floor(t * 14), 1.4, 0.9); } }
    for (const d of st.debris) { ctx.save(); ctx.translate(d.x, d.y); ctx.rotate(d.a); ctx.globalAlpha = clamp((3.4 - d.t) * 1.5, 0, 1); const col = ['#a8483c', '#b98a3a', '#3f7f8f', '#5a6a94', '#6f8a52'][d.k]; blitSprite(this.sp('deb' + d.k, 130, 74, 65, 37, c => { c.save(); if (d.k & 1) { c.translate(-46, -24); P27.bale(c, 92, 48, col, d.k); } else { c.translate(-55, -25); P27.car(c, 110, 50, col, d.k >> 1, d.k + 1); } c.restore(); }), 0, 0); ctx.restore(); }
    Props.draw('mid');
    for (const q of st.T) if (!q.dead && Cam.see(q.x + q.w / 2, q.y, 140)) { const near = !st.held && !q.locked && this.reach(st) === q, a = q === st.held ? M.a * 0.6 : q.r; ctx.save(); ctx.translate(q.x + q.w / 2, q.y + q.h / 2); if (q === st.held && a) { ctx.translate(0, -q.h / 2); ctx.rotate(-a); ctx.translate(0, q.h / 2); } else if (a) ctx.rotate(a); blitSprite(this.paintThing(q), 0, 0);
      if (q.kind === 'battery') { const k = st.ring / 3, full = k >= 1, hh = q.h - 32; ctx.fillStyle = 'rgba(190,255,130,0.16)'; ctx.fillRect(-q.w / 2 + 7, -hh / 2, q.w - 14, hh); for (let i = 0; i < 3; i++) if (i < st.ring) { ctx.fillStyle = i & 1 ? '#b4f06a' : '#c8ff86'; rr(-q.w / 2 + 10, hh / 2 - (i + 1) * hh / 3 + 2, q.w - 20, hh / 3 - 4, 3); ctx.fill(); } ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fillRect(-q.w / 2 + 12, -hh / 2, 4, hh); if (k) for (let i = 0; i < st.ring; i++) { const h2 = hash(Math.floor(t * 10), i + 5); P27.zap(ctx, -q.w / 2 + 10, h2 % 40 - 20, q.w / 2 - 10, (h2 >>> 7) % 40 - 20, h2, 0.8, 0.8); } }
      ctx.restore(); if (q.kind === 'battery') Lumen.lamp(q.x + q.w / 2, q.y + q.h / 2, 90 + 60 * st.ring, '#c8ff86', 0.4 + 0.3 * st.ring); if (near) { ctx.strokeStyle = `rgba(168,216,255,${0.6 + 0.3 * Math.sin(t * 9)})`; ctx.lineWidth = 3; rr(q.x - 4, q.y - 4, q.w + 8, q.h + 8, 8); ctx.stroke(); } }
    Pickups.draw(); Pools.draw(); if (st.boss) this.drawCrusher(st, st.boss, t);
    this.chain(st);
    // the magnet
    ctx.save(); ctx.translate(M.x, M.y); ctx.rotate(-M.a * 0.6); blitSprite(this.sp('magnet', 124, 64, 62, 30, c => { c.strokeStyle = '#8e9ab4'; c.lineWidth = 5; c.beginPath(); c.arc(0, -13, 9, 0, 6.3); c.stroke(); c.strokeStyle = '#4b566e'; c.lineWidth = 4; c.beginPath(); c.moveTo(-34, 2); c.lineTo(0, -8); c.lineTo(34, 2); c.stroke(); P27.sheet(c, -MC.MW / 2, 0, MC.MW, 17, '#e0a62c', 5); P27.stripes(c, -MC.MW / 2 + 5, 6, MC.MW - 10, 7, 8); P27.sheet(c, -44, 15, 88, 11, '#c8d0e0', 3); c.fillStyle = '#c42f3a'; rrOn(c, -44, 16, 26, 9, 2); c.fill(); rrOn(c, 18, 16, 26, 9, 2); c.fill(); P27.rim(c, '#fff2d0'); }), 0, 0);
    if (st.on || st.held) { const s = 0.6 + 0.4 * Math.sin(t * 24); ctx.fillStyle = `rgba(150,205,255,${0.3 * s})`; rr(-52, 22, 104, 11, 5); ctx.fill(); if (!st.held) for (let i = 0; i < 3; i++) { const h = hash(Math.floor(t * 16), i); P27.zap(ctx, -40 + i * 34, 27, -44 + h % 88, 50 + (h >>> 8) % 16, h, 1, 0.9); } } ctx.restore(); if (st.on) Lumen.lamp(M.x, M.y + 34, 110, '#9ccfff', 0.6);
    // the cab: back wall and rail wheels (its front is drawn over Pip)
    blitSprite(this.sp('cabB', 96, 104, 48, 76, c => { P27.sheet(c, -38, -76, 76, 22, '#c8782c', 4); for (const x of [-26, 26]) { P27.tyre(c, x, -66, 10); } c.fillStyle = '#1c2138'; rrOn(c, -36, -56, 72, 62, 8); c.fill(); c.fillStyle = '#2e3654'; rrOn(c, -31, -51, 62, 40, 5); c.fill(); c.fillStyle = '#d8393c'; rrOn(c, -13, -30, 26, 30, 6); c.fill(); }), C.x, MC.RY - 6);
  },
  blockArt(c, b) {
    const R = Brush.rng(b.seed), w = b.w, h = b.h, cols = ['#a8483c', '#b98a3a', '#3f7f8f', '#5a6a94', '#6f8a52', '#9a5a7a'];
    if (b.kind === 'power') { P27.sheet(c, 0, 0, w, h, '#6a748c', 4); for (let y = 30; y < h - 40; y += 60) { c.fillStyle = '#2a3048'; rrOn(c, 12, y, w - 24, 44, 4); c.fill(); for (let i = 0; i < 4; i++) { c.fillStyle = '#8e5a34'; c.fillRect(18 + i * 15, y + 6, 9, 32); c.fillStyle = '#d98a4a'; c.fillRect(19 + i * 15, y + 6, 3, 32); } } P27.stripes(c, 0, h - 30, w, 22, 12); for (const x of [16, w - 16]) { P27.sheet(c, x - 6, -8, 12, 16, '#c8d2e6', 3); } c.fillStyle = '#ffd43d'; c.beginPath(); c.moveTo(w / 2, 6); c.lineTo(w / 2 + 14, 26); c.lineTo(w / 2 - 14, 26); c.closePath(); c.fill(); c.fillStyle = '#22202e'; c.beginPath(); c.moveTo(w / 2 + 2, 11); c.lineTo(w / 2 - 5, 20); c.lineTo(w / 2, 20); c.lineTo(w / 2 - 2, 25); c.lineTo(w / 2 + 5, 17); c.lineTo(w / 2, 17); c.closePath(); c.fill(); P27.rust(c, 0, 40, w, h - 60, b.seed, 16); return; }
    if (b.kind === 'wall') { let y = h; let i = 0; while (y > 6) { const hh = Math.min(y, R(44, 58)), dx = R(-8, 8), q = R(); c.save(); c.translate(-4 + dx, y - hh); if (q < 0.55) P27.car(c, w + 8, hh, cols[R(0, 6) | 0], R(0, 4) | 0, i + b.seed); else P27.bale(c, w + 6, hh, cols[R(0, 6) | 0], i + b.seed); c.restore(); y -= hh; i++; } return; }
    let y = h; let i = 0; while (y > 0) { const hh = Math.min(y, 60); c.save(); c.translate(0, y - hh); P27.container(c, w, hh, cols[(i * 2 + b.seed) % 6], i + b.seed, { dent: i & 1 }); c.restore(); y -= hh; i++; }
  },
  // the car crusher: x = the front of its mouth. Tracks, a furnace of a belly, two jaws of steel and headlight eyes
  drawCrusher(st, q, t) {
    if (!Cam.see(q.x - 280, 400, 460)) return; const F = MC.F, dead = st.win > 1.2, snap = q.lunge > 0 && !dead ? Math.sin(Math.pow(q.lunge, 1.6) * 3.14) * 110 : 0, run = q.x + snap, jolt = dead ? 0 : (Math.sin(t * 27) * 1.6 + (q.hurt > 0 ? Math.sin(t * 60) * 7 : 0)) * (reduceMotion ? 0 : 1), op = clamp(q.open, 0, 1.3); ctx.save(); ctx.translate(run, F);
    // tracks
    blitSprite(this.sp('crTr', 580, 130, 570, 116, c => { c.fillStyle = '#0d0f1b'; rrOn(c, -560, -108, 540, 108, 52); c.fill(); c.fillStyle = '#262b40'; rrOn(c, -548, -96, 516, 84, 42); c.fill(); for (let i = 0; i < 6; i++) { const x = -500 + i * 84; c.fillStyle = '#0d0f1b'; circleOn(c, x, -46, 36); c.fill(); c.fillStyle = '#565f7c'; circleOn(c, x, -46, 31); c.fill(); c.fillStyle = '#39415c'; circleOn(c, x, -46, 20); c.fill(); c.fillStyle = '#a4aec6'; circleOn(c, x, -46, 7); c.fill(); } }), 0, 0);
    ctx.fillStyle = '#4b5470'; const step = 27, off = ((run % step) + step) % step; for (let x = -540; x < -38; x += step) { ctx.fillRect(x + off, -7, 17, 9); ctx.fillRect(x + step - off, -111, 17, 8); } for (let i = 0; i < 6; i++) { ctx.save(); ctx.translate(-500 + i * 84, -46); ctx.rotate(run / 36); ctx.fillStyle = 'rgba(12,14,26,0.6)'; for (let k = 0; k < 4; k++) { ctx.rotate(1.571); ctx.fillRect(10, -3, 18, 6); } ctx.restore(); }
    ctx.translate(0, jolt);
    // smoke from the pipes
    if (!dead || t % 1 < 0.5) for (const x of [-520, -470, -420]) BackLife.smoke(t * 2.2 + 600 + x, x, -470, 2.2, dead ? '230,230,240' : '60,62,84');
    // the belly glows
    if (q.lunge > 0.72 && q.bite) { const k = (1 - q.lunge) / 0.28; ctx.save(); ctx.translate((q.bite.x - snap) * (1 - k) - 60 * k, q.bite.y * (1 - k) - 210 * k); ctx.rotate(-k * 2); blitSprite(this.paintThing({ kind: 'gas', w: 46, h: 58, k: 0 }), 0, 0); ctx.restore(); }
    const heat = 0.75 + 0.25 * Math.sin(t * 9) + (st.boomT ? 0.6 : 0); const cv = ctx.createLinearGradient(-240, 0, -26, 0); cv.addColorStop(0, '#120a14'); cv.addColorStop(0.62, 'rgba(18,10,20,0.96)'); cv.addColorStop(1, 'rgba(18,10,20,0)'); ctx.fillStyle = cv; ctx.fillRect(-240, -350, 214, 270); const g = ctx.createRadialGradient(-190, -200, 10, -170, -200, 190); g.addColorStop(0, dead ? 'rgba(120,200,120,0.5)' : `rgba(255,190,90,${0.95 * heat})`); g.addColorStop(0.4, dead ? 'rgba(60,110,80,0.4)' : `rgba(236,84,34,${0.8 * heat})`); g.addColorStop(1, 'rgba(60,10,20,0)'); ctx.fillStyle = g; ctx.fillRect(-240, -350, 214, 270); if (!dead) Lumen.lamp(q.x - 90, F - 200, 330, '#ff8a3c', 0.8 * heat);
    for (const [y, s] of [[-285, 1], [-150, -1]]) { ctx.save(); ctx.translate(-150, y); ctx.rotate(dead ? 0.4 : t * 7 * s); ctx.fillStyle = '#0e1020'; circle(0, 0, 50); ctx.fill(); ctx.fillStyle = '#8b95ae'; for (let k = 0; k < 9; k++) { ctx.rotate(0.698); ctx.beginPath(); ctx.moveTo(-10, -40); ctx.lineTo(4, -64); ctx.lineTo(12, -40); ctx.closePath(); ctx.fill(); } ctx.fillStyle = '#4b5470'; circle(0, 0, 40); ctx.fill(); ctx.fillStyle = '#1a1e30'; circle(0, 0, 12); ctx.fill(); ctx.restore(); }
    // hull
    blitSprite(this.sp('crHull', 620, 480, 600, 476, c => {
      for (const x of [-520, -470, -420]) { P27.sheet(c, x - 15, -470, 30, 110, '#4b566e', 4); c.fillStyle = '#0d0f1b'; c.beginPath(); c.ellipse(x, -468, 13, 5, 0, 0, 6.3); c.fill(); }
      c.fillStyle = '#1a1220'; c.beginPath(); c.moveTo(-590, -84); c.lineTo(-576, -372); c.lineTo(-540, -400); c.lineTo(-240, -430); c.lineTo(-208, -400); c.lineTo(-208, -340); c.lineTo(-236, -330); c.lineTo(-236, -96); c.lineTo(-40, -96); c.lineTo(-34, -76); c.lineTo(-60, -62); c.lineTo(-570, -62); c.closePath(); c.fill(); const g2 = c.createLinearGradient(0, -430, 0, -60); g2.addColorStop(0, '#e2703c'); g2.addColorStop(0.25, '#c04a32'); g2.addColorStop(1, '#5a1e2c'); c.fillStyle = g2; c.beginPath(); c.moveTo(-584, -90); c.lineTo(-570, -368); c.lineTo(-538, -393); c.lineTo(-242, -423); c.lineTo(-215, -397); c.lineTo(-215, -345); c.lineTo(-243, -334); c.lineTo(-243, -90); c.lineTo(-46, -90); c.lineTo(-62, -68); c.lineTo(-566, -68); c.closePath(); c.fill();
      c.strokeStyle = 'rgba(30,8,20,0.55)'; c.lineWidth = 3; for (const x of [-480, -380, -300]) { c.beginPath(); c.moveTo(x, -80); c.lineTo(x + 4, -396); c.stroke(); } c.beginPath(); c.moveTo(-576, -230); c.lineTo(-246, -240); c.stroke(); for (const x of [-560, -472, -372, -292]) P27.rivets(c, x, -90, x + 4, -380, 11, 'rgba(40,8,20,0.7)'); P27.rust(c, -570, -380, 320, 300, 9, 40);
      c.fillStyle = '#1a1220'; rrOn(c, -466, -214, 76, 96, 6); c.fill(); for (let i = 0; i < 6; i++) { c.fillStyle = i % 2 ? '#ff9a4a' : '#ffcf7a'; c.globalAlpha = 0.85; c.fillRect(-460, -206 + i * 15, 64, 8); c.globalAlpha = 1; } P27.stripes(c, -584, -108, 336, 20, 16); c.save(); c.translate(-414, -308); c.rotate(-0.07); c.font = "50px 'Lilita One', 'Arial Rounded MT Bold', sans-serif"; c.textAlign = 'center'; c.fillStyle = '#4a1424'; c.fillText('MUNCHER', 3, 17); c.fillStyle = '#ffe2a8'; c.fillText('MUNCHER', 0, 13); c.restore(); c.fillStyle = 'rgba(255,255,255,0.3)'; c.beginPath(); c.moveTo(-538, -393); c.lineTo(-242, -423); c.lineTo(-240, -419); c.lineTo(-538, -388); c.closePath(); c.fill();
    }), 0, 0);
    // pistons, lower jaw, upper jaw with the eyes
    const teeth = (c, x0, x1, y, s, len) => { const n = 6, w = (x1 - x0) / n; for (let i = 0; i < n; i++) { const x = x0 + i * w; c.fillStyle = '#161a2c'; c.beginPath(); c.moveTo(x - 1, y); c.lineTo(x + w / 2, y + s * (len + 4)); c.lineTo(x + w + 1, y); c.closePath(); c.fill(); const g3 = c.createLinearGradient(x, 0, x + w, 0); g3.addColorStop(0, '#f0f4ff'); g3.addColorStop(0.5, '#a8b2ca'); g3.addColorStop(1, '#5d6884'); c.fillStyle = g3; c.beginPath(); c.moveTo(x + 2, y); c.lineTo(x + w / 2, y + s * len); c.lineTo(x + w - 2, y); c.closePath(); c.fill(); } };
    ctx.save(); ctx.translate(-214, -92); ctx.rotate(op * 0.17); blitSprite(this.sp('crLow', 270, 130, 10, 90, c => { teeth(c, 70, 238, -34, -1, 48); P27.sheet(c, -8, -38, 250, 58, '#b0452f', 10); P27.stripes(c, 60, -8, 176, 14, 12); P27.rivets(c, 8, -24, 236, -24, 9); }), 0, 0); ctx.restore();
    const ja = -op * 0.5 + 0.06, hx = -222, hy = -372; 
    { const ex = hx + Math.cos(ja) * 110 - Math.sin(ja) * -20, ey = hy + Math.sin(ja) * 110 - 24; ctx.strokeStyle = '#12141f'; ctx.lineWidth = 17; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-330, -440); ctx.lineTo(ex, ey); ctx.stroke(); ctx.strokeStyle = '#c8d2e6'; ctx.lineWidth = 9; ctx.stroke(); ctx.strokeStyle = '#5d6884'; ctx.lineWidth = 15; ctx.beginPath(); ctx.moveTo(-330, -440); ctx.lineTo((-330 + ex) / 2, (-440 + ey) / 2); ctx.stroke(); }
    ctx.save(); ctx.translate(hx, hy); ctx.rotate(ja); blitSprite(this.sp('crUp', 290, 240, 20, 90, c => { teeth(c, 74, 244, 74, 1, 56); c.fillStyle = '#1a1220'; c.beginPath(); c.moveTo(-16, -34); c.lineTo(150, -46); c.quadraticCurveTo(236, -44, 252, 8); c.lineTo(250, 80); c.lineTo(-10, 80); c.closePath(); c.fill(); const g4 = c.createLinearGradient(0, -46, 0, 84); g4.addColorStop(0, '#ee7d44'); g4.addColorStop(0.3, '#c94f34'); g4.addColorStop(1, '#6e2630'); c.fillStyle = g4; c.beginPath(); c.moveTo(-10, -28); c.lineTo(150, -40); c.quadraticCurveTo(230, -38, 245, 10); c.lineTo(243, 74); c.lineTo(-4, 74); c.closePath(); c.fill(); P27.stripes(c, 4, 54, 238, 18, 14); P27.rivets(c, 10, 40, 236, 40, 10, 'rgba(40,8,20,0.7)'); P27.rust(c, 0, -20, 230, 70, 4, 16); circleOn(c, 0, 20, 24); c.fillStyle = '#39415c'; c.fill(); circleOn(c, 0, 20, 13); c.fillStyle = '#a4aec6'; c.fill(); }), 0, 0);
    const b = G.players[1]; for (const [x, y, r] of [[112, -50, 27], [186, -44, 31]]) { ctx.fillStyle = '#12141f'; circle(x, y, r + 7); ctx.fill(); ctx.fillStyle = '#7a86a0'; circle(x, y, r + 3); ctx.fill(); ctx.fillStyle = dead ? '#3a4058' : '#fff2b8'; circle(x, y, r); ctx.fill(); if (!dead) { const a = Math.atan2(b.y - (F + hy + y), b.x - (q.x + hx + x)) - ja; ctx.fillStyle = q.hurt > 0 ? '#ffffff' : '#e23a24'; circle(x + Math.cos(a) * r * 0.42, y + Math.sin(a) * r * 0.42, r * 0.42); ctx.fill(); ctx.fillStyle = '#1a0a14'; circle(x + Math.cos(a) * r * 0.48, y + Math.sin(a) * r * 0.48, r * 0.2); ctx.fill(); if (q.hurt > 0) { ctx.strokeStyle = '#1a0a14'; ctx.lineWidth = 5; for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(x - 10, y - 10 * s); ctx.lineTo(x + 10, y + 10 * s); ctx.stroke(); } } } else { ctx.strokeStyle = '#8b95ae'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(x, y - 5, r * 0.6, 0.4, 2.74); ctx.stroke(); } ctx.fillStyle = '#c04a32'; ctx.save(); ctx.translate(x, y); ctx.rotate(dead ? 0 : 0.32); ctx.beginPath(); ctx.arc(0, 0, r + 6, 3.1416, 6.2832); ctx.lineTo(r + 6, dead ? 4 : -r * 0.34); ctx.lineTo(-r - 6, dead ? 4 : -r * 0.34); ctx.closePath(); ctx.fill(); ctx.restore(); }
    ctx.restore(); ctx.restore();
    if (!dead) { const ey = F + hy - 60 - op * 60; Lumen.lamp(q.x - 30, ey, 200, '#ffe9a0', 1); const g5 = ctx.createLinearGradient(q.x, 0, q.x + 460, 0); g5.addColorStop(0, 'rgba(255,240,180,0)'); g5.addColorStop(0.16, 'rgba(255,240,180,0.3)'); g5.addColorStop(1, 'rgba(255,240,180,0)'); ctx.fillStyle = g5; ctx.beginPath(); ctx.moveTo(q.x, ey - 20); ctx.lineTo(q.x + 460, ey + 60); ctx.lineTo(q.x + 440, F); ctx.lineTo(q.x + 190, F); ctx.lineTo(q.x, ey + 30); ctx.closePath(); ctx.fill(); }
  },
  drawTop() {
    const st = G.mst, t = reduceMotion ? 0 : G.clock, C = st.C, V = Cam.view(), F = MC.F, m = st.morn;
    // the front of the cab, over Pip
    blitSprite(this.sp('cabF', 96, 104, 48, 76, c => { c.fillStyle = 'rgba(190,225,255,0.16)'; rrOn(c, -31, -51, 62, 42, 5); c.fill(); c.strokeStyle = 'rgba(255,255,255,0.5)'; c.lineWidth = 2.4; c.beginPath(); c.moveTo(-20, -18); c.lineTo(-6, -46); c.moveTo(-11, -18); c.lineTo(1, -42); c.stroke(); c.strokeStyle = '#e0a62c'; c.lineWidth = 6; rrOn(c, -34, -54, 68, 60, 8); c.stroke(); P27.sheet(c, -37, -14, 74, 22, '#e0a62c', 5); P27.stripes(c, -32, -3, 64, 7, 8); c.fillStyle = '#fff2c0'; circleOn(c, 28, -9, 4.4); c.fill(); circleOn(c, -28, -9, 4.4); c.fill(); }), C.x, MC.RY - 6); Lumen.lamp(C.x, MC.RY - 20, 130, '#ffe9b8', 0.7 * (1 - m));
    for (const z of st.zaps) P27.zap(ctx, z.x0, z.y0, z.x1, z.y1, z.s + Math.floor(z.t * 20), z.w || 3, 1 - z.t / 0.34);
    if (st.zapT > 0) { const b = G.players[1]; for (let i = 0; i < 3; i++) { const h = hash(Math.floor(t * 18), i); P27.zap(ctx, b.x + h % 22, b.y, b.x + (h >>> 6) % 22, b.y + 26, h, 1, 0.9); } }
    // rain, and where it hits the ground
    const a = 1 - m; if (a > 0.02) { ctx.lineCap = 'round'; ctx.strokeStyle = `rgba(190,210,245,${0.34 * a})`; ctx.lineWidth = 1.5; ctx.beginPath(); for (let i = 0; i < 150; i++) { const h = hash(i, 3), sp = 900 + h % 500, y = ((h >>> 5) % 900 + t * sp) % (V.h + 120) - 60, x = (((h >>> 9) % 1700 - t * 190 - V.x + i * 11) % (V.w + 160) + V.w + 160) % (V.w + 160) - 80, l = 17 + h % 15; ctx.moveTo(V.x + x, V.y + y); ctx.lineTo(V.x + x - l * 0.2, V.y + y + l); } ctx.stroke(); ctx.strokeStyle = `rgba(210,226,255,${0.5 * a})`; ctx.lineWidth = 1.2; for (let i = 0; i < 34; i++) { const n = Math.floor(t * 3.2 + i * 0.31), u = t * 3.2 + i * 0.31 - n, x = V.x + hash(i, n) % Math.round(V.w); if (x > 1320 && x < 1590) continue; ctx.beginPath(); ctx.ellipse(x, F + 2, 2 + u * 9, 0.8 + u * 2, 0, 0, 6.3); ctx.stroke(); } }
    if (st.flash > 0) { ctx.fillStyle = `rgba(200,222,255,${0.2 * st.flash})`; ctx.fillRect(V.x, V.y, V.w, V.h); } Props.draw('front');
  },
  hud() {
    const st = G.mst, n = st.told; HUD.count(0, c => PICKUP_ART.bolt(c, 0), Pickups.got, Pickups.total); if (st.part === 2) HUD.count(1, c => { c.fillStyle = '#c8ff86'; rrOn(c, -6, -7, 12, 16, 3); c.fill(); c.fillRect(-3, -10, 6, 4); }, st.ring, 3); else if (st.part === 4) HUD.count(1, c => { c.fillStyle = '#e2453c'; rrOn(c, -6, -8, 12, 17, 3); c.fill(); }, st.fed, 3); if (G.mode !== 'play' || st.win) return;
    const once = (k, id, f, lim = 420) => { if ((n[k] || 0) < lim) { n[k] = (n[k] || 0) + 1; f(); } }, w = this.rider(st) ? 1 : 0, q = this.reach(st), M = st.M; if (G.time < 6) { once('drive', 0, () => HUD.prompt(0, ['left', 'right'], 'Drive')); }
    if (!st.held && q) once('grab', w, () => HUD.prompt(w, 'act', 'Grab'), 700); else if (!st.held && st.part === 0 && Math.abs(M.x - st.T[0].x - 66) < 70 && M.y < 500) once('low', 0, () => HUD.prompt(0, 'down', 'Lower'));
    if (st.held && st.part === 0 && Math.abs(M.x - 960) < 60) once('let', w, () => HUD.prompt(w, 'act', 'Let go'), 500); if (st.inRing && w) once('hop', 1, () => HUD.prompt(1, 'jump', 'Hop off!'), 500); if (st.part === 4 && st.held && st.held.kind === 'gas' && M.x < MC.maw + 160) once('fling', w, () => HUD.prompt(w, 'act', 'Let go'), 500);
    if (st.part === 0 && !st.held && !st.plate) HUD.point(st.T[0].x + 66, st.T[0].y - 20, {}); if (st.ring >= 3 && !st.power) HUD.point(MC.socket, MC.F - 60, {}); if (st.part === 3 && st.held && st.held.food) once('feed', w, () => HUD.prompt(w, 'act', 'Drop it in its way'), 500);
  },
  test: { MC },
};
