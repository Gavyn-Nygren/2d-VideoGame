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
  act: { label: 'magnet', labels: ['horn', 'grab'] },
  jobs: {
    crane: { title: 'Crane', act: 'horn', legend: '<kbd>A</kbd><kbd>D</kbd> drive <kbd>W</kbd><kbd>S</kbd> chain up, down', howTo: ['The magnet swings: slow down in time, or use the swing.'] },
    magnet: { title: 'Magnet', act: 'grab', legend: '<kbd>A</kbd><kbd>D</kbd> walk <kbd>W</kbd> jump', howTo: ['Ride on the magnet. Grab again to let go. On foot, the same button takes you back.'] },
  },
  tip: 'Pip drives the crane, Bo rides the magnet. Grab it, swing it, smash it!',
  signs: [{ x: 14 * T, y: 20 * T, text: 'Car on the scale,\ngate goes up', post: true, size: 15 }, { x: 62.7 * T, y: 20 * T, text: 'Take a run-up!', post: true }, { x: 106.2 * T, y: 20 * T, text: 'Hold it in the ring', post: true, size: 16 }],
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
  mcWhistle() { this.tone(1250, 0.13, 'sine', 0.06, 2100); this.tone(1500, 0.2, 'sine', 0.06, 2500, 0.15); },
  mcHorn() { for (const f of [311, 392]) this.tone(f, 0.35, 'sawtooth', 0.03); },
  mcPower() { this.tone(55, 1.3, 'sawtooth', 0.06, 220); this.tone(110, 1.4, 'square', 0.02, 440); this.noise(0.12, { f: 2400, vol: 0.1 }, 1.2); this.tone(880, 0.6, 'triangle', 0.05, null, 1.25); },
});

MODES.magcrane = {
  medals: { bronze: 'Send the crusher to sleep', goals: [{ key: 'time', gold: 200, silver: 320 }, { key: 'bolts', gold: 0.75, silver: 0.45, more: true, pct: true, word: 'bolts' }, { key: 'falls', gold: 3, silver: 8, word: 'mishap' }] },
  medalValues() { return { bolts: Pickups.got / Math.max(1, Pickups.total) }; },
  stats() { const n = G.mst.n; return [['Bolts', Pickups.got + ' of ' + Pickups.total], ['Crashes', n.crash], ['Snacks thrown', n.snack], ['Zapped', n.zap]]; },

  setup(st, L) {
    Pools.add({ x: 44 * T, y: MC.F + 14, w: 9 * T, h: 100, kind: 'goo' });
    Object.assign(st, { part: -1, C: { x: 300, v: 0, L: 440 }, M: { x: 300, y: 500, vx: 0, vy: 0, a: 0 }, held: null, on: 0, hum: 0, B: [], T: [], n: { crash: 0, snack: 0, zap: 0 }, ring: 0, warn: 0, zaps: [], flash: 0, dark: 0, morn: 0, power: 0, plate: 0, fly: null, zapT: 0, told: {}, debris: [], boss: null, fed: 0, win: 0, side: [0, 0], blink: 0, rumbleT: 3, clock: 0, newT: 0, far: '', letGo: -9, called: -9, back: false });
    for (const [id, [x, y, w, h, kind]] of Object.entries(MC.blocks)) st.B.push({ id, x: x * T, y: y * T, w: w * T, h: h * T, c: [x, y, w, h], kind, hp: id === 'w0' ? 1 : id === 'w1' ? 2 : 3, open: 0, gone: false, shake: 0, seed: x });
    st.mm = Movers.add({ x: 252, y: 500, w: MC.MW, h: MC.MH });
    this.thing(st, 'car', 560, MC.F, { col: '#a34434', k: 0 }); this.thing(st, 'bale', 140, MC.F, { col: '#4a7472' }); this.thing(st, 'ball', 1714, MC.F); this.thing(st, 'battery', 3025, MC.F);
    [['bug', 4790, '#b98a3e', 2], ['car', 5620, '#4a7472', 0], ['van', 6520, '#a34434', 1], ['car', 7060, '#5f6e4a', 3], ['bug', 7850, '#54657e', 2]].forEach(([k, x, col, q]) => this.thing(st, k, x, MC.F, { col, k: q, food: true }));
    const P = (x, y) => Pickups.add('bolt', x, y), arc = (x0, x1, y, up, n) => Pickups.line('bolt', n, x0, y, x1, y, up);
    P(420, 470); P(470, 420); P(520, 370); arc(1240, 1330, 330, 0, 2); arc(1400, 1520, 420, -20, 4); arc(1580, 1640, 330, 0, 2); for (const x of [2085, 2445, 2805]) for (const y of [250, 430]) P(x, y); for (const [x, y] of MC.rings) arc(x + 125, x + 195, y - 100, 14, 3); arc(3480, 3580, 250, 30, 3); arc(3930, 4010, 230, 20, 3);
    for (const [x0, x1, over, y] of MC.runs) arc(x0 - 20, x1 + 20, y - 16, over ? 14 : -10, 4); arc(5230, 5310, 300, 30, 3); arc(6560, 6660, 300, 20, 3); arc(8180, 8340, 330, 40, 4);
    P27.flash = 0; this.dress();
  },
  thing(st, kind, x, foot, o) { const [w, h] = MC.things[kind], q = Object.assign({ kind, w, h, x, y: foot - h, vx: 0, vy: 0, rest: false, dead: false, id: st.T.length, k: 0, r: 0 }, o); q.m = Movers.add({ x: q.x, y: q.y, w, h: 20 }); st.T.push(q); return q; },
  dress() {
    const F = MC.F, P = (l, x, y, box, key, paint, o) => Props.add(l, x, y, box, 'mc' + key, paint, o), pal = { d: '#2f2a2a', m: '#807a70', pop: ['#8f4436', '#b0813c', '#4a7472', '#6c7a4a'] };
    for (let x = 60; x < MC.cols * T; x += 480) P('back', x, 40, [-40, -44, 40, F - 34], 'post', c => P27.post(c, F - 40));
    for (let x = 0; x < MC.cols * T; x += 480) P('back', x, 40, [0, -44, 480, 40], 'rail', c => P27.rail(c, 480));
    // heaps, tyre piles, floodlights
    [[210, 260, 120, 1], [760, 300, 150, 2], [1650, 240, 100, 3], [2230, 250, 170, 4], [2600, 230, 130, 5], [3180, 260, 120, 6], [3560, 230, 150, 7], [3960, 220, 100, 8], [4760, 320, 170, 9], [5250, 260, 130, 1], [5700, 300, 150, 2], [6100, 250, 110, 4], [6620, 300, 160, 6], [7080, 260, 120, 3], [7480, 240, 150, 5], [7830, 300, 130, 9], [8260, 260, 170, 2], [8720, 300, 140, 8]].forEach(([x, w, h, s]) => P('back', x, F, [-w / 2 - 34, -h - 34, w / 2 + 34, 14], 'heap' + [s, w, h].join('_'), c => { const u = Quill.pure; Quill.pure = true; P27.heap(c, -w / 2, 4, w, h, s, pal); Quill.pure = u; }));
    for (const [x, s] of [[1120, 1], [1690, 2], [2930, 3], [4660, 1], [6050, 2], [7400, 3], [8840, 1]]) P('back', x, F, [-60, -100, 66, 6], 'tyres' + s, c => P27.mcTyres(c, s));
    for (const x of this.MASTS) P('back', x, F, [-44, -300, 44, 4], 'mast', c => P27.mast(c, 262));
    P('mid', MC.socket, F, [-78, -64, 78, 8], 'socket', c => P27.mcSocket(c)); P('mid', MC.pipe, 40, [-50, -20, 50, 116], 'pipe', c => P27.mcChute(c)); P('back', 60, F, [-60, -256, 130, 6], 'office', c => P27.mcOffice(c));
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
  hold(st, q) { st.held = q; st.heldAt = st.clock; st.hum = 0; /* (or the magnet would snatch it back as it is let go) */ q.rest = false; q.off = q.x + q.w / 2 - st.M.x; st.on = 1; st.M.vx *= 0.6; Sfx.play('mcClunk'); FX.sparks(st.M.x, st.M.y + MC.MH, 14, '#a8d8ff', null, 0, 240); hitStop(0.03); Cam.kick(0, 5); rumble(1, 0.2, 0.5, 90); rumble(0, 0.1, 0.4, 90); if (q.food) q.food = 2; },
  drop(st, quiet) { const q = st.held; if (!q) return; st.held = null; st.on = 0; st.hum = 0; q.vx = st.M.vx * 1.08; q.vy = Math.min(st.M.vy, 60); q.thrown = 1.6; q.r = 0; if (!quiet) { Sfx.play('mcDrop'); FX.ring(q.x + q.w / 2, q.y, 40, '#a8d8ff', 4, 0.25); } },
  // what lies on top of a thing (it has to go first)
  topOf(st, q) { const lap = (z, x, w) => Math.min(z.x + z.w, x + w) - Math.max(z.x, x) > 1; let o = q; for (let i = 0; i < 6 && o; i++) { q = o; o = st.T.find(z => z !== q && !z.dead && !z.locked && z !== st.held && (Math.abs(z.y + z.h - q.y) < 8 && lap(z, q.x, q.w) || z.rest && z.y < q.y - 4 && lap(z, q.x + q.w / 2 - MC.MW / 2, MC.MW))); } return q; },
  // the load hangs right on top of something: it can't go any lower here
  stands(st) { const h = st.held; return !!h && st.T.some(z => z !== h && !z.dead && Math.abs(z.y - h.y - h.h) < 6 && Math.min(z.x + z.w, h.x + h.w) - Math.max(z.x, h.x) > 1); },
  reach(st) { const M = st.M, weighed = q => !st.g1 && q.kind === 'car' && Math.abs(q.x + q.w / 2 - 960) < 60 && q.y + q.h > MC.F - 160, near = q => !q.dead && !q.locked && q !== st.held && !weighed(q) && q.y - (M.y + MC.MH) < 24 && q.y - (M.y + MC.MH) > -10 && Math.abs(q.x + q.w / 2 - M.x) < (q.w + MC.MW) / 2 - 14, off = q => Math.max(0, Math.abs(q.x + q.w / 2 - M.x) - q.w / 2); return st.T.reduce((a, q) => (near(q) && (!a || off(q) < off(a)) ? q : a), undefined); },
  crane(st, dt) {
    const p = G.players[0], b = G.players[1], C = st.C, M = st.M, i = p.input, live = !st.win && !st.fling, mv = live ? (i.right ? 1 : 0) - (i.left ? 1 : 0) : 0, ud = live ? (i.down ? 1 : 0) - (i.up || i.jump ? 1 : 0) : 0, F = MC.F, x00 = C.x; p.pendingJump = false;
    // who works the magnet: Bo on board, else Pip
    const act = b.pendingAct && this.rider(st) || p.pendingAct && !this.rider(st); if (p.pendingAct && this.rider(st) && live) { Sfx.play('mcHorn'); FX.ring(C.x, 80, 40, '#ffd86e', 3, 0.3); } if (b.pendingAct && live && !this.rider(st)) this.callBack(st); p.pendingAct = b.pendingAct = false;
    if (act && live) { if (st.held) { this.drop(st); st.letGo = st.clock; } else if (st.clock - st.letGo > 0.5) { st.on = 1; st.hum = 0.7; Sfx.play('mcHum'); } } if (st.hum > 0 && !st.held) { st.hum -= dt; const q = this.reach(st); if (q) this.hold(st, q); else if (st.hum <= 0) st.on = 0; }
    // the cab on its rail: stops at shut gates
    C.v = approach(C.v, mv * MC.vx, (mv ? 640 : 560) * dt); let lo = 80, hi = MC.cols * T - 60; for (const q of st.B) if (!q.gone && q.kind !== 'stack') { if (q.x > C.x) hi = Math.min(hi, q.x - 40); else if (q.kind !== 'wall') lo = Math.max(lo, q.x + q.w + 40); } if (st.part >= 4) lo = Math.max(lo, MC.maw - 60); C.x += C.v * dt; if (C.x < lo || C.x > hi) { C.x = clamp(C.x, lo, hi); C.v = 0; }
    const dL = ud * MC.winch * dt; C.L = clamp(C.L + dL, 44, F - MC.RY); if (ud) st.wind = (st.wind || 0) + ud * dt * 8;
    // the magnet: a weight on a chain
    M.vy += MC.G * dt; M.vx *= 1 - dt * (mv ? 0.3 : 1.25); if (st.suck > 0) M.vx -= 520 * dt; const q = st.held, vx0 = M.vx; st.lies = 0; this.shift(st, M.vx * dt, M.vy * dt);
    // (lying on the edge of a stack with its middle over the drop it tips off: with the chain slack nothing else would ever move it)
    if (st.lies && Math.abs(M.vx) < 110) { const box = st.lies > 1 ? q : { x: M.x - MC.MW / 2, y: M.y, w: MC.MW, h: MC.MH }, way = this.tips(st, box, o => o === q || this.over(o, box.x, box.y, box.w, box.h)); if (way) M.vx = approach(M.vx, way * 110, 900 * dt); }
    for (let k = 0; k < 3; k++) { const X = M.x - C.x, Y = M.y - MC.RY, d = Math.hypot(X, Y); if (d <= C.L) break; const ux = X / d, uy = Y / d; this.shift(st, -ux * (d - C.L), -uy * (d - C.L)); if (!k) { const vr = (M.vx - C.v) * ux + M.vy * uy - (dL > 0 ? MC.winch : Math.min(0, dL / dt)); if (vr > 0) { M.vx -= ux * vr; M.vy -= uy * vr; } } }
    // never up over the rail (it could hook itself on top of a gate)
    if (M.y < MC.RY + 38) { this.shift(st, 0, MC.RY + 38 - M.y); if (M.vy < 0) M.vy *= 0.4; M.vx *= 1 - dt * 2; }
    // the magnet is caught on something: the chain holds the cab back
    const Y = M.y - MC.RY; if (Math.hypot(M.x - C.x, Y) > C.L + 4) { C.L = Math.max(C.L, Y); const X = Math.sqrt(Math.max(0, C.L * C.L - Y * Y)); C.x = clamp(C.x, M.x - X, M.x + X); C.v *= 0.9; } const d = Math.hypot(M.x - C.x, Y); if (C.L > d + 10) C.L = d + 10;
    M.a += (clamp((C.x - M.x) / Math.max(60, d) * 0.7, -0.5, 0.5) - M.a) * Math.min(1, dt * 14); Movers.to(st.mm, M.x - MC.MW / 2, M.y); if (q) { q.off *= 1 - Math.min(1, dt * 7); Movers.to(q.m, q.x, q.y); q.m.off = q.w < 100; } C.moved = C.x - x00;
  },
  // move the magnet with what hangs on it
  // (a bottle that rolled into the magnet, or fell on it, lets it out again: it would hold it for good)
  shift(st, dx, dy) {
    const M = st.M, q = st.held, mag = { x: M.x - MC.MW / 2, y: M.y, w: MC.MW, h: MC.MH }, within = a => { const { x, y, w, h } = a; return o => o === q || this.over(o, x, y, w, h); }, skip = within(mag), x0 = mag.x, y0 = mag.y, r = this.slide(st, mag, dx, dy, skip); let gx = mag.x - x0, gy = mag.y - y0, r2 = null;
    if (q) { const want = [M.x + q.off - q.w / 2, M.y + MC.MH - (q.kind === 'ball' ? 4 : 0)], fx = want[0] - q.x, fy = want[1] - q.y, a = { x: q.x, y: q.y, w: q.w, h: q.h }; r2 = this.slide(st, a, gx + fx, gy + fy, within(q)); const lx = a.x - q.x - fx, ly = a.y - q.y - fy; q.x = a.x; q.y = a.y; if (r2.x) gx = Math.abs(lx) < Math.abs(gx) || lx * gx < 0 ? lx : gx; if (r2.y) gy = Math.abs(ly) < Math.abs(gy) || ly * gy < 0 ? ly : gy; }
    M.x += gx; M.y += gy; const hx = (r2 && r2.x) || r.x, hy = (r2 && r2.y) || r.y;
    if (hx) { const v = M.vx, sp = Math.abs(v); if (sp > 60) { const b = hx.t && this.blockAt(st, ...hx.t); if (b && q && q.kind === 'ball' && (b.kind === 'wall' || b.kind === 'power')) { b.shake = 0.4; if (sp > 215) { b.hp -= sp > 330 ? 2 : 1; if (b.hp <= 0) { this.smash(st, b, Math.sign(v), M.y + 70); M.vx *= 0.55; return; } Sfx.play('mcCrash', 0.6); fxShake(0.4); hitStop(0.05); FX.sparks(M.x + Math.sign(v) * 46, M.y + 70, 24, '#ffd86e', null, 0, 420); FX.word('Once more!', M.x, M.y - 60, '#ffe7a8', 22); } else { Sfx.play('mcBonk'); FX.word('Faster!', M.x, M.y - 60, '#ffe7a8', 20); } } else if (sp > 130) { Sfx.play('mcBonk'); FX.sparks(M.x + Math.sign(v) * 48, M.y + 14, 8, '#ffd86e', null, 0, 240); } } if (Math.sign(v) === Math.sign(dx) || !dx) M.vx = -v * 0.3; }
    if (hy && dy > 0) st.lies = r2 && r2.y ? 2 : 1;
    if (hy) { if (M.vy > 240) { Sfx.play('mcBonk'); FX.dust(M.x, M.y + MC.MH + (q ? q.h : 0), 0, 6, 'rgba(190,196,214,0.7)'); } if (dy > 0) M.vy = Math.min(M.vy, 0); }
  },
  // everything that is loose falls, slides, stacks and clatters
  things(st, dt) {
    for (const q of st.T) {
      if (q.dead || q === st.held || q.locked) continue; q.thrown = Math.max(0, (q.thrown || 0) - dt); q.r *= 1 - Math.min(1, dt * 5);
      if (q.rest && !this.free(st, q)) continue; q.rest = false; q.vy += MC.G * dt;  const vy = q.vy, r = this.slide(st, q, q.vx * dt, q.vy * dt, o => q.spat && o.kind === 'battery'); if (r.x) { if (Math.abs(q.vx) > 160) { Sfx.play('mcBonk'); FX.sparks(q.x + q.w / 2, q.y + q.h / 2, 10, '#ffd86e'); } q.vx *= -0.3; }
      if (r.y && vy > 0) { if (vy > 160) { const k = clamp(vy / 900, 0.2, 1); Sfx.play('mcCrash', k * 0.8); fxShake(k * 0.35); FX.dust(q.x + q.w / 2, q.y + q.h, 0, 10, 'rgba(170,176,196,0.8)'); q.r = 0.06 * Math.sign(q.vx || 1); } q.vy = vy > 330 ? -vy * 0.16 : 0; const way = q.vy === 0 && Math.abs(q.vx) < 90 ? this.tips(st, q) : 0; q.vx = approach(q.vx, way * 88, 900 * dt); if (!way && Math.abs(q.vx) < 4 && q.vy === 0) { q.vx = 0; q.rest = true; } } else if (r.y) q.vy = 0;
      if (q.y + q.h > MC.F + 60) { q.dead = true; // the acid keeps nothing that the crew needs: a new one comes down where the old one stood
        q.m.off = true; FX.splash(q.x + q.w / 2, MC.F + 10, 1.6, '#b4ec5a'); if (q.kind !== 'bale') { const n = this.thing(st, q.kind, q.kind === 'car' && !q.food ? 560 : q.kind === 'ball' ? 1714 : clamp(q.x, 1700, 9000), 200, { col: q.col, k: q.k, food: q.food }); if (n.food) n.food = 1; } }
      Movers.to(q.m, q.x, q.y);
    }
  },
  // which way box q tips off whatever it lies on: its middle hangs over the drop, only one side is held, and there is room. 0 = it lies well
  tips(st, q, skip = () => false) {
    const at = (x, w) => { const y = q.y + q.h + 1; return !!this.tiles(x, y, w, 2) || st.T.some(o => o !== q && !o.dead && !skip(o) && this.over(o, x, y, w, 2)); }, m = q.x + q.w / 2, half = q.w / 2 - 1; if (at(m - 3, 6) || ['car', 'van', 'bug'].includes(q.kind) && !st.g1 && m > MC.scale[0] && m < MC.scale[1] /* (on the scale it may lie on top of something: it weighs just as much there) */) return 0;
    const l = at(q.x + 1, half - 2), r = at(m + 2, half - 2), way = l === r ? 0 : l ? 1 : -1, x = q.x + way * 2; return !way || this.tiles(x, q.y, q.w, q.h - 1) || st.T.some(o => o !== q && !o.dead && !skip(o) && this.over(o, x, q.y, q.w, q.h - 1)) ? 0 : way;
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
  // Bo on foot whistles, and a bubble takes them back to the magnet: nobody is left behind a stack
  callBack(st) { const b = G.players[1]; if (st.fly || st.zapT > 0 || st.clock - st.called < 1.2) return; st.called = st.clock; Sfx.play('mcWhistle'); st.fly = { t: 0, x: b.x, y: b.y }; b.grounded = false; b.onMover = null; },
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
    for (const d of st.debris) { d.t += dt; d.vy += 1300 * dt; d.x += d.vx * dt; d.y += d.vy * dt; d.a += d.va * dt; const half = Math.abs(Math.sin(d.a)) * 50 + Math.abs(Math.cos(d.a)) * 24; if (d.y > MC.F - half) { d.y = MC.F - half; d.a += (Math.round(d.a / 3.1416) * 3.1416 - d.a) * Math.min(1, dt * 7); if (d.vy > 0) { d.vy *= -0.34; d.vx *= 0.6; d.va *= 0.5; if (d.vy < -60) FX.dust(d.x, MC.F, 0, 3, 'rgba(160,166,186,0.6)'); } } } st.debris = st.debris.filter(d => d.t < 3.4);
    st.rumbleT -= dt; if (st.rumbleT < 0 && !st.win) { st.rumbleT = 5 + (G.tickN % 5); Sfx.play('mcThunder', 0.25); }
    // how long since the crew last got any further
    st.clock += dt; const far = [st.part, st.B.filter(q => q.gone).length, st.ring, st.fed, st.g1 ? 1 : 0, st.power ? 1 : 0].join(); if (far !== st.far) { st.far = far; st.newT = st.clock; }
    // the magnet hangs caught beside something: the chain is slack or askew and nothing moves
    st.caught = Math.abs(st.C.x - st.M.x) > 60 && Math.abs(st.M.vx) < 25 && Math.abs(st.C.v) < 40 ? (st.caught || 0) + dt : 0;
    this.story(st, dt);
  },
  zapBo(st, x, y0) { const b = G.players[1]; st.zapT = 0.9; st.n.zap++; G.falls++; st.zaps.push({ x0: x, y0, x1: b.x + 11, y1: b.y + 8, t: 0, s: G.tickN }); Sfx.play('mcZapped'); FX.sparks(b.x + 11, b.y + 10, 26, '#cfe2ff', null, 0, 380); FX.word('Bzzzt!', b.x + 11, b.y - 30, '#cfe2ff', 26); b.vy = -330; b.grounded = false; b.onMover = null; b.offT = 0.2; hitStop(0.06); rumble(1, 0.9, 0.9, 300); },
  strike(st, x, y, k = 1) { st.zaps.push({ x0: x + 60 - (G.tickN % 120), y0: -60, x1: x, y1: y, t: 0, s: G.tickN, w: 5 }); st.flash = 1; Sfx.play('mcThunder', k); fxShake(0.7 * k); hitStop(0.07); FX.flash(x, y, 120, '#e8f0ff', 0.2); FX.ring(x, y, 130, '#bcd4ff', 8, 0.45); FX.sparks(x, y, 44, '#d8e6ff', null, 0, 560); rumble(0, 0.7, 0.7, 260); rumble(1, 0.7, 0.7, 260); },
  open(st, id) { const b = st.B.find(q => q.id === id); if (b && !b.opening) { b.opening = true; Sfx.play('mcGate'); } },

  // ---------- the shift
  story(st, dt) {
    const [p, b] = G.players, C = st.C, M = st.M, F = MC.F, names = [['Night Shift', 'Pip drives, Bo works the magnet'], ['Wrecking Ball', 'Take a run-up'], ['Catch the Lightning', 'Hop off before it strikes!'], ['The Crusher', 'It is hungry. Go, go, go!'], ['Feeding Time', 'Three gas drums, right in the mouth']], to = k => { if (st.part < k) { st.part = k; HUD.chapter(...names[k]); } };
    to(0); const car = st.T[0], on = q => !q.dead && q !== st.held && q.rest && q.x + q.w / 2 > MC.scale[0] && q.x + q.w / 2 < MC.scale[1] && q.y + q.h > F - 160 /* (it weighs just as much on top of the ball or a bale) */, wt = st.T.some(q => (q.kind === 'car' || q.kind === 'van' || q.kind === 'bug') && on(q)); st.plate = approach(st.plate, wt ? 1 : 0, dt * 3); if (st.plate >= 1 && !st.g1) { st.g1 = true; for (const q of st.T) if (on(q)) q.rest = false; /* (and off whatever it lay on) */ this.open(st, 'g1'); Sfx.play('roundWin'); FX.word('Ding!', 960, F - 110, '#a8f07a', 28); }
    if (C.x > 1640) to(1); const w2 = st.B.find(q => q.id === 'w2'); if (w2.gone && st.part < 2) { to(2); } if (st.blast) { st.blast += dt; if (st.blast < 1.6 && Math.random() < dt * 22) FX.sparks(w2.x + 45 + Math.random() * 80 - 40, F - 60 - Math.random() * 300, 12, '#a8d8ff', null, 0, 360); }
    st.dark = approach(st.dark, st.part === 2 && !st.power ? 1 : 0, dt * 1.2);
    // hold the battery in the ring until lightning strikes it
    const bat = st.T.find(q => q.kind === 'battery' && !q.dead), R = MC.rings[st.ring]; st.inRing = false;
    if (R && bat && st.part === 2) { const bx = bat.x + bat.w / 2, by = bat.y + bat.h / 2; st.inRing = st.held === bat && Math.hypot(bx - R[0], by - R[1]) < 66; if (st.inRing) { M.vx += (R[0] - bx) * 9 * dt; M.vx *= 1 - dt * 3.2; } const was = st.warn; st.warn = st.inRing ? st.warn + dt : Math.max(0, st.warn - dt * 0.25); if (st.inRing && Math.floor(was * 3) !== Math.floor(st.warn * 3)) { Sfx.play('mcCrackle'); FX.sparks(bx, by - 40, 5, '#d8e6ff'); } if (st.warn > 2.5 - clamp((st.clock - st.newT - 40) / 50, 0, 1) * 1.4 /* (a crew that has tried for long gets its lightning sooner) */) { st.warn = 0; st.ring++; this.strike(st, bx, by - 40); FX.word(['Charged!', 'More power!', 'Full!'][st.ring - 1], bx, by - 110, '#d8ff9a', 30); if (this.rider(st) || (Math.abs(b.x + 11 - bx) < 60 && Math.abs(b.y - M.y) < 70)) this.zapBo(st, b.x + 11, b.y - 120); } }
    // over the socket and over the scale the load swings less
    const spot = st.ring >= 3 && !st.power && st.held && st.held === bat ? MC.socket : !st.g1 && st.held && st.held.kind === 'car' ? 960 : 0; if (spot && M.y > 370 && Math.abs(M.x - spot) < 120) { M.vx += (spot - M.x) * 4 * dt; M.vx *= 1 - dt * 2.6; }
    // (whatever else comes to lie in the socket, its spring jaws fling out over the stack on the left: there is no room for both in front of the gate)
    if (st.part === 2 && !st.power) for (const z of st.T) if (z !== bat && z !== st.held && !z.dead && !z.locked) {
      if (z.rest && z.y + z.h > F - 8 && Math.abs(z.x + z.w / 2 - MC.socket) < z.w / 2 + 40) { z.rest = false; z.vx = 0; z.vy = -1100; z.spat = 1 /* (past the battery, if that is already standing on it) */; z.thrown = 1.6; Sfx.play('mcBonk'); FX.sparks(z.x + z.w / 2, F - 14, 16, '#ffd86e'); FX.word('Only the battery!', MC.socket, F - 190, '#ffe7a8', 22); }
      else if (z.spat === 1 && z.y + z.h < 384) { z.spat = 2; z.vx = -380; } else if (z.spat && z.rest && !this.over(bat, z.x, z.y, z.w, z.h)) z.spat = 0;
    }
    // (set down beside the socket it slides in)
    const low = st.ring >= 3 && bat && !st.power && bat !== st.held && bat.y + bat.h > F - 34 && bat.rest, gap = low ? MC.socket - bat.x - bat.w / 2 : 0; if (low && Math.abs(gap) > 4 && Math.abs(gap) < 110) { bat.x += clamp(gap, -260 * dt, 260 * dt); Movers.to(bat.m, bat.x, bat.y); }
    if (low && Math.abs(gap) <= 4) { st.power = 0.001; bat.locked = true; bat.x = MC.socket - bat.w / 2; bat.y = F - 26 - bat.h; Movers.to(bat.m, bat.x, bat.y); Sfx.play('mcPower'); FX.ring(MC.socket, bat.y + 40, 160, '#d8ff9a', 9, 0.5); FX.sparks(MC.socket, bat.y, 40, '#d8ff9a', null, 0, 420); }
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

  // ---------- drawing (the painters are in js/levels/world27/crane-art.js)
  sp(k, w, h, ox, oy, f) { return artSprite('mc_' + k, w, h, ox, oy, f, Math.max(1.02, Cam.cfg.zoom)); },
  backdrop() { const m = G.mst.morn || 0; if (m < 1) Backdrop.draw('w27yard'); if (m > 0) { ctx.save(); ctx.globalAlpha = m; Backdrop.draw('w27morn'); ctx.restore(); } return true; },
  // everything that shows up later in the level, for the painters in the background
  pictures() { const st = G.mst; P27.lively(G.level.def.scenes); CQ.steam(0, 0, 0); for (const q of st.T) this.paintThing(q); for (const b of st.B) this.blockPic(b); for (let k = 0; k < 5; k++) this.debrisPic(k); this.paintThing({ kind: 'gas', w: 46, h: 58, k: 0 }); this.crusherPics(); this.crusherPics(true); },
  // the masts the yard's lamps hang on, and how much of their light there is
  MASTS: [340, 1040, 1860, 2700, 3480, 3860, 4300, 4920, 5480, 6160, 6700, 7180, 7780, 8380, 9040],
  back() {
    const st = G.mst, m = st.morn, d = st.dark, t = G.clock, c = Quill.raw(ctx);
    Lumen.look({ day: 0.86 - 0.12 * d + 0.12 * m + 0.26 * st.flash * (1 - m), dayCol: Brush.mix(Brush.mix('#c6cfd6', '#a3b2c4', d), '#fff2de', m), rays: 0.1 + 0.3 * m, sunOff: m < 0.5, sun: m < 0.5 ? [700, 60] : [610, 372], mist: (0.1 - 0.05 * d) * (1 - m), mistCol: '#8fa3ae', rim: 0.7 - 0.25 * m, deep: 0.26, haze: 0.08, hazeCol: m < 0.5 ? '#6d8494' : '#f0cfa4', vignette: 0.3 - 0.1 * m }); Props.draw('back');
    if (d < 0.9 && m < 0.6) for (const x of this.MASTS) if (Cam.see(x, 340, 260)) { const a = (1 - d) * (1 - m), y = MC.F - 276, g = c.createLinearGradient(x, y, x, MC.F); g.addColorStop(0, `rgba(246,214,150,${0.26 * a})`); g.addColorStop(1, 'rgba(246,206,140,0.03)'); c.fillStyle = g; c.beginPath(); c.moveTo(x - 30, y); c.lineTo(x - 150, MC.F); c.lineTo(x + 150, MC.F); c.lineTo(x + 30, y); c.closePath(); c.fill(); Lumen.lamp(x, y + 60, 330, '#ffe0a8', 0.6 * a); Lumen.lamp(x, MC.F - 40, 280, '#f6c480', 0.7 * a); }
    // no power: fires in old oil drums light the yard
    if (m < 0.6) for (const x of MC.fires) if (Cam.see(x, MC.F - 40, 240)) P27.drum(x, MC.F, t, 1 - m);
    // the live coils: two of them on the rail and a curtain of sparks under them
    for (const [x0, x1, y1] of MC.coils) if (Cam.see((x0 + x1) / 2, 200, 220)) {
      for (const x of [x0, x1]) blitSprite(this.sp('coil', 48, 96, 24, 3, P27.mcCoil), x, 66); if (m >= 0.5) continue;
      const g = c.createLinearGradient(0, 130, 0, y1); g.addColorStop(0, 'rgba(176,200,214,0.24)'); g.addColorStop(0.8, 'rgba(176,200,214,0.13)'); g.addColorStop(1, 'rgba(190,210,220,0)'); c.fillStyle = g; c.fillRect(x0 - 4, 130, x1 - x0 + 8, y1 - 130); const n = Math.floor(t * 14); for (let i = 0; i < 4; i++) { const h = hash(n + i * 31, x0), y = 144 + (i + (h % 10) / 10) / 4 * (y1 - 160); P27.zap(ctx, x0, 148, x0 + 10, y, h, 1.1, 0.8); P27.zap(ctx, x0 + 10, y, x1 - 10, y + (h >>> 8) % 40 - 20, h >>> 3, 1.3, 0.9); P27.zap(ctx, x1, 148, x1 - 10, y, h >>> 5, 1.1, 0.8); }
      Lumen.lamp((x0 + x1) / 2, (130 + y1) / 2, 210, '#bcd0dc', 0.6 + 0.2 * Math.sin(t * 30));
    }
    // the cable from the socket: a lamp on it lights up when the power is back
    if (Cam.see(MC.socket, 500, 400)) { blitSprite(this.sp('cable', 90, 80, 10, 70, c2 => { const u = Quill.pure; Quill.pure = true; IRW.hose(Quill.raw(c2), [0, 20, 24, 14, 30, -14, 44, -28, 60, -4, 72, 6], 8); Quill.pure = u; }), MC.socket + 56, MC.F - 40); blitSprite(this.sp('sockLamp' + (st.power ? 2 : 0), 26, 32, 13, 14, c2 => P27.mcLampOff(c2, st.power ? 2 : 0)), MC.socket, MC.F - 38); if (st.power) Lumen.lamp(MC.socket, MC.F - 40, 130, '#c3d672', 0.6); }
    // the scale: a steel plate with a dial that swings round
    if (Cam.see(960, 500, 240)) { const k = st.plate, y = MC.F - 220; blitSprite(this.sp('dialPost', 24, 160, 12, 0, P27.mcDialPost), 960, y + 60); blitSprite(this.sp('dial', 130, 130, 65, 65, P27.mcDial), 960, y); ctx.save(); ctx.translate(960, y); ctx.rotate(-3.9 + 3.8 * k + (k < 0.05 ? Math.sin(t * 3) * 0.03 : Math.sin(t * 20) * 0.04 * (k < 1 ? 1 : 0.2))); blitSprite(this.sp('dialHand', 60, 20, 14, 10, c2 => { const u = Quill.pure; Quill.pure = true; c2 = Quill.raw(c2); Quill.fill(c2, IRW.poly([[-11, -2.6], [38, -0.8], [38, 0.8], [-11, 2.6]]), IRW.T('#8c2f22')); Quill.ink(c2, IRW.poly([[-11, -2.6], [38, -0.8], [38, 0.8], [-11, 2.6]]), 1, IRW.ink('#8c2f22'), { wob: 0 }); IRW.hex(c2, 0, 0, 5.4, IRW.BRASS); Quill.pure = u; }), 0, 0); ctx.restore(); const on = k > 0.5 ? 1 : 0; blitSprite(this.sp('scale' + on, 128, 18, 64, 2, c2 => P27.mcScale(c2, on)), (MC.scale[0] + MC.scale[1]) / 2, MC.F - 9 + 5 * k); }
    // the lightning catchers: a hoop of copper on a mast, with a spike to draw the bolt
    MC.rings.forEach(([x, y], i) => {
      if (!Cam.see(x, y + 60, 260)) return; blitSprite(this.sp('hoop' + y, 150, MC.F - y + 160, 75, 150, c2 => P27.mcHoop(c2, MC.F - y)), x, y); if (st.part !== 2 || i !== st.ring) return; const k = st.warn / 2.5, r = 62;
      const g = c.createRadialGradient(x, y, 6, x, y, r + 26); g.addColorStop(0, `rgba(226,232,214,${0.12 + 0.12 * k})`); g.addColorStop(0.7, `rgba(206,220,216,${0.16 + 0.1 * Math.sin(t * 5)})`); g.addColorStop(1, 'rgba(206,220,216,0)'); c.fillStyle = g; c.fillRect(x - r - 26, y - r - 26, (r + 26) * 2, (r + 26) * 2); if (k > 0) { c.lineCap = 'round'; for (const [w, col] of [[10, 'rgba(250,214,130,0.35)'], [4.4, '#fff0bc']]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.arc(x, y, r, -1.571, -1.571 + 6.283 * k); c.stroke(); } }
      Lumen.lamp(x, y, 210, '#dfe6da', 0.7 + 0.4 * k); for (let j = 0; j < 2 + k * 5; j++) if ((Math.floor(t * 12) + j) % 3 === 0) { const h = hash(Math.floor(t * 12), j), a = h % 628 / 100; P27.zap(ctx, x + Math.cos(a) * r, y + Math.sin(a) * r, x + Math.cos(a) * (r + 40), y + Math.sin(a) * (r + 40), h, 1.1, 0.9); }
    });
  },
  // one thing at its place (cars, ball, battery, drums, bales)
  paintThing(q) {
    const w = q.w, h = q.h, m = 8, art = { car: c => P27.car(c, w, h, q.col, q.k, q.id + 1), van: c => P27.car(c, w, h, q.col, 1, 1), bug: c => P27.car(c, w, h, q.col, 2, 2), ball: c => P27.ball(c, w / 2), battery: c => P27.battery(c, w, h), gas: c => P27.gas(c, w, h), bale: c => P27.bale(c, w, h, q.col, 3) }[q.kind];
    return this.sp(q.kind + (q.col || '') + q.k + (q.kind === 'car' ? q.id % 6 : ''), w + m * 2, h + m * 2, m + w / 2, m + h / 2, c => { c.save(); c.translate(-w / 2, -h / 2); const u = Quill.pure; Quill.pure = true; art(c); Quill.pure = u; c.restore(); });
  },
  chain(st) { const C = st.C, M = st.M, slack = Math.max(0, C.L - Math.hypot(M.x - C.x, M.y - MC.RY)), sag = Math.sqrt(slack) * 5 + clamp(-M.vx * 0.012, -9, 9), x0 = C.x, y0 = MC.RY + 2, x1 = M.x, y1 = M.y - 18, n = Math.max(2, Math.round(Math.hypot(x1 - x0, y1 - y0) / 45)); let px = x0, py = y0; for (let i = 1; i <= n; i++) { const u = i / n, X = x0 + (x1 - x0) * u + Math.sin(u * 3.1416) * sag, Y = y0 + (y1 - y0) * u; IRW.links(px, py, X, Y, 1); px = X; py = Y; } },
  blockPic(b) { return b.kind === 'gate' ? this.sp('gate' + b.w, b.w, b.h, 0, 0, c => P27.mcGate(c, b.w, b.h)) : this.sp('b' + b.id, b.w + 60, b.h + 24, 30, 14, c => this.blockArt(c, b)); },
  debrisPic(k) { return this.sp('deb' + k, 130, 74, 65, 37, c => { const col = this.PAINT[k], u = Quill.pure; Quill.pure = true; c.save(); if (k & 1) { c.translate(-46, -24); P27.bale(c, 92, 48, col, k); } else { c.translate(-55, -25); P27.car(c, 110, 50, col, k >> 1, k + 1); } c.restore(); Quill.pure = u; }); },
  PAINT: ['#8f4436', '#b0813c', '#4a7472', '#54657e', '#6c7a4a', '#7d5363'],
  draw() {
    const st = G.mst, t = G.clock, C = st.C, M = st.M, F = MC.F, c = Quill.raw(ctx);
    // gates, walls and stacks
    for (const b of st.B) {
      if ((b.gone && !(b.kind === 'gate' && b.open)) || (st.boss && b.x < st.boss.x - 60 && b.x > 4500) || !Cam.see(b.x + b.w / 2, b.y + b.h / 2, 420)) continue; const sx = b.shake ? Math.sin(t * 70) * b.shake * 9 : 0;
      if (b.kind === 'gate') { const up = b.open * (b.h - 40), on = b.opening ? 2 : Math.sin(t * 6) > 0 ? 1 : 0; c.save(); c.beginPath(); c.rect(b.x - 30, b.y - 10, b.w + 60, b.h + 12); c.clip(); blitSprite(this.blockPic(b), b.x, b.y - up); c.restore(); for (const x of [b.x - 12, b.x + b.w - 6]) blitSprite(this.sp('jamb', 24, 500, 3, 12, P27.mcJamb), x, b.y); blitSprite(this.sp('gateLamp' + on, 34, 36, 17, 15, c2 => P27.mcLampOff(c2, on)), b.x + b.w / 2, b.y - 17); Lumen.lamp(b.x + b.w / 2, b.y - 8, 120, on === 2 ? '#a9cf6e' : '#e8674a', on ? 0.8 : 0.25); continue; }
      blitSprite(this.blockPic(b), b.x + sx, b.y); if (b.kind === 'power') { Lumen.lamp(b.x + 45, b.y + 160, 220, '#f6c070', 0.6 + 0.1 * Math.sin(t * 9)); if (Math.floor(t * 7) % 3 === 0) P27.zap(ctx, b.x + 16, b.y - 8, b.x + b.w - 16, b.y - 8, Math.floor(t * 14), 1.4, 0.9); }
    }
    for (const d of st.debris) { ctx.save(); ctx.translate(d.x, d.y); ctx.rotate(d.a); ctx.globalAlpha = clamp((3.4 - d.t) * 1.5, 0, 1); blitSprite(this.debrisPic(d.k), 0, 0); ctx.restore(); }
    Props.draw('mid');
    for (const q of st.T) if (!q.dead && Cam.see(q.x + q.w / 2, q.y, 140)) { const near = !st.held && !q.locked && this.reach(st) === q, a = q === st.held ? M.a * 0.6 : q.r; ctx.save(); ctx.translate(q.x + q.w / 2, q.y + q.h / 2); if (q === st.held && a) { ctx.translate(0, -q.h / 2); ctx.rotate(-a); ctx.translate(0, q.h / 2); } else if (a) ctx.rotate(a); blitSprite(this.paintThing(q), 0, 0);
      if (q.kind === 'battery') { const hh = q.h - 32; for (let i = 0; i < st.ring; i++) { const y = hh / 2 - (i + 1) * hh / 3, g = c.createLinearGradient(0, y, 0, y + hh / 3); g.addColorStop(0, 'rgba(236,240,160,0.8)'); g.addColorStop(1, 'rgba(176,196,92,0.62)'); c.fillStyle = g; c.fillRect(-q.w / 2 + 8, y, q.w - 16, hh / 3); c.fillStyle = 'rgba(255,253,224,0.8)'; c.fillRect(-q.w / 2 + 8, y, q.w - 16, 1.4); } for (let i = 0; i < st.ring; i++) { const h2 = hash(Math.floor(t * 10), i + 5); P27.zap(ctx, -q.w / 2 + 10, h2 % 40 - 20, q.w / 2 - 10, (h2 >>> 7) % 40 - 20, h2, 0.8, 0.8); } }
      ctx.restore(); if (q.kind === 'battery') Lumen.lamp(q.x + q.w / 2, q.y + q.h / 2, 90 + 60 * st.ring, '#d6e08a', 0.3 + 0.25 * st.ring); if (near) { c.strokeStyle = `rgba(250,236,196,${0.55 + 0.3 * Math.sin(t * 9)})`; c.lineWidth = 2.6; c.setLineDash([10, 7]); c.lineDashOffset = -t * 26; c.beginPath(); c.roundRect(q.x - 5, q.y - 5, q.w + 10, q.h + 10, 7); c.stroke(); c.setLineDash([]); } }
    Pickups.draw(); Pools.draw(); if (st.boss) this.drawCrusher(st, st.boss, t);
    // the cab: back wall and rail wheels (its front is drawn over Pip), the chain, the magnet
    blitSprite(this.sp('cabB', 100, 106, 50, 80, P27.mcCabB), C.x, MC.RY - 6); this.chain(st);
    ctx.save(); ctx.translate(M.x, M.y); ctx.rotate(-M.a * 0.6); blitSprite(this.sp('magnet', 124, 64, 62, 30, P27.mcMagnet), 0, 0);
    if (st.on || st.held) { const s = 0.6 + 0.4 * Math.sin(t * 24); c.fillStyle = `rgba(206,222,224,${0.34 * s})`; c.beginPath(); c.ellipse(0, 28, 54, 7, 0, 0, 6.3); c.fill(); if (!st.held) for (let i = 0; i < 3; i++) { const h = hash(Math.floor(t * 16), i); P27.zap(ctx, -40 + i * 34, 27, -44 + h % 88, 50 + (h >>> 8) % 16, h, 1, 0.9); } } ctx.restore(); if (st.on) Lumen.lamp(M.x, M.y + 34, 110, '#d3e0e2', 0.5);
  },
  blockArt(c, b) {
    const R = Brush.rng(b.seed), w = b.w, h = b.h, cols = this.PAINT, u = Quill.pure; Quill.pure = true;
    if (b.kind === 'power') P27.mcPower(c, w, h, b.seed);
    else if (b.kind === 'wall') { const L = []; let y = h, i = 0; while (y > 6) { const hh = Math.min(y, R(44, 58)); L.push([-4 + R(-8, 8), y - hh, hh, R() < 0.55, cols[R.int(0, 5)], R.int(0, 3), i + b.seed]); y -= hh - 1; i++; } for (const [x, Y, hh, car, col, k, s] of L) { c.save(); c.translate(x, Y); if (car && hh > 30) P27.car(c, w + 8, hh, col, k, s); else P27.bale(c, w + 6, hh, col, s); c.restore(); } }
    else { let y = h, i = 0; while (y > 0) { const hh = Math.min(y, 60); c.save(); c.translate(0, y - hh); P27.container(c, w, hh, cols[(i * 2 + b.seed) % 6], i + b.seed, { dent: i & 1 }); c.restore(); y -= hh; i++; } }
    Quill.pure = u;
  },
  // the car crusher: x = the front of its mouth. Tracks, a furnace of a belly, two jaws of steel and headlamps for eyes
  crusherPics(dead) { const s = (k, w, h, x, y, f) => this.sp(k, w, h, x, y, f); return { tracks: s('crTr', 580, 124, 570, 114, P27.mcTracks), wheel: s('crWh', 76, 76, 38, 38, P27.mcWheel), link: s('crLi', 26, 16, 13, 8, P27.mcLink), maw: s('crMaw', 176, 316, 254, 376, P27.mcMaw), hull: s('crHull', 620, 430, 600, 482, P27.mcHull), roller: s('crRo', 140, 140, 70, 70, P27.mcRoller), low: s('crLow', 270, 124, 16, 94, P27.mcLow), up: s('crUp', 290, 190, 34, 50, P27.mcUp), eyes: [27, 31].map(r => [s('crEye' + r, r * 2 + 24, r * 2 + 34, r + 12, r + 12, c => P27.mcEye(c, r)), s('crGl' + r + (dead ? 1 : 0), r * 2 + 6, r * 2 + 6, r + 3, r + 3, c => P27.mcGlass(c, r, dead)), [0, 1].map(k => s('crPu' + r + k, r + 6, r + 6, r / 2 + 3, r / 2 + 3, c => P27.mcPupil(c, r, k))), [0, 1].map(k => s('crLid' + r + k, r * 2 + 24, r + 20, r + 12, r + 12, c => P27.mcLid(c, r, k ? 3 : -r * 0.34)))]) }; },
  drawCrusher(st, q, t) {
    if (!Cam.see(q.x - 280, 400, 460)) return; const F = MC.F, c = Quill.raw(ctx), dead = st.win > 1.2, A = this.crusherPics(dead), snap = q.lunge > 0 && !dead ? Math.sin(Math.pow(q.lunge, 1.6) * 3.14) * 110 : 0, run = q.x + snap, jolt = dead ? 0 : (Math.sin(t * 27) * 1.6 + (q.hurt > 0 ? Math.sin(t * 60) * 7 : 0)) * (reduceMotion ? 0 : 1), op = clamp(q.open, 0, 1.3); ctx.save(); ctx.translate(run, F);
    // tracks: the links run along the ground, the wheels turn
    blitSprite(A.tracks, 0, 0); for (let i = 0; i < 6; i++) { ctx.save(); ctx.translate(-500 + i * 84, -46); ctx.rotate(run / 36); blitSprite(A.wheel, 0, 0); ctx.restore(); }
    const step = 21, off = ((-run % step) + step) % step; for (let x = -522; x < -58; x += step) { blitSprite(A.link, x + off, -4); blitSprite(A.link, x + step - off, -105); } for (const [cx, d] of [[-506, 1], [-74, -1]]) for (let i = 0; i < 7; i++) { const a = 1.571 + d * (i + 0.5 + (d > 0 ? 1 - off / step : off / step) * 0) * 0.449; ctx.save(); ctx.translate(cx + Math.cos(a) * 51, -54.5 + Math.sin(a) * 51); ctx.rotate(a + 1.571); blitSprite(A.link, 0, 0); ctx.restore(); }
    ctx.translate(0, jolt);
    // smoke from the pipes
    if (!dead || t % 1 < 0.5) for (const x of [-520, -470, -420]) CQ.steam(x, -474, t * 1.5 + x, 1.5, dead ? null : 'smoke');
    // the belly glows
    const heat = 0.75 + 0.25 * Math.sin(t * 9) + (st.boomT ? 0.6 : 0); blitSprite(A.maw, 0, 0); const g = c.createRadialGradient(-210, -196, 8, -206, -200, 112); g.addColorStop(0, dead ? 'rgba(130,130,110,0.4)' : `rgba(250,200,110,${0.95 * heat})`); g.addColorStop(0.4, dead ? 'rgba(80,80,70,0.3)' : `rgba(212,92,40,${0.8 * heat})`); g.addColorStop(1, 'rgba(60,16,16,0)'); c.fillStyle = g; c.fillRect(-240, -340, 160, 260); if (!dead) { for (const [x, w, h] of [[-214, 40, 90], [-184, 34, 66]]) IRW.flame(x, -90, w, h * (0.8 + 0.3 * heat), t, 0.9, x); Lumen.lamp(q.x - 90, F - 200, 330, '#f0904a', 0.75 * heat); }
    if (q.lunge > 0.72 && q.bite) { const k = (1 - q.lunge) / 0.28; ctx.save(); ctx.translate((q.bite.x - snap) * (1 - k) - 60 * k, q.bite.y * (1 - k) - 210 * k); ctx.rotate(-k * 2); blitSprite(this.paintThing({ kind: 'gas', w: 46, h: 58, k: 0 }), 0, 0); ctx.restore(); }
    for (const [y, s] of [[-285, 1], [-150, -1]]) { ctx.save(); ctx.translate(-150, y); ctx.rotate(dead ? 0.4 : t * 7 * s); blitSprite(A.roller, 0, 0); ctx.restore(); }
    blitSprite(A.hull, 0, 0);
    // lower jaw, the piston that lifts the upper one, upper jaw with the eyes
    ctx.save(); ctx.translate(-214, -92); ctx.rotate(op * 0.17); blitSprite(A.low, 0, 0); ctx.restore();
    const ja = -op * 0.5 + 0.06, hx = -222, hy = -372; { const ex = hx + Math.cos(ja) * 110 + Math.sin(ja) * 20, ey = hy + Math.sin(ja) * 110 - 24, X = -330, Y = -440, mx = X + (ex - X) * 0.55, my = Y + (ey - Y) * 0.55; Quill.live(() => 0); for (const [w, a, b, d, e] of [[12, X, Y, ex, ey]]) { c.lineCap = 'round'; for (const [k, col] of [[1, '#2a2224'], [0.72, '#8d9490'], [0.24, '#e8e6d8']]) { c.strokeStyle = col; c.lineWidth = w * k; c.beginPath(); c.moveTo(a, b - (k < 0.5 ? 2 : 0)); c.lineTo(d, e - (k < 0.5 ? 2 : 0)); c.stroke(); } } c.lineCap = 'butt'; for (const [k, col] of [[20, '#2a2224'], [16.6, '#4d5559'], [4, '#8b9490']]) { c.strokeStyle = col; c.lineWidth = k; c.beginPath(); c.moveTo(X, Y - (k < 5 ? 4 : 0)); c.lineTo(mx, my - (k < 5 ? 4 : 0)); c.stroke(); } }
    ctx.save(); ctx.translate(hx, hy); ctx.rotate(ja); const b = G.players[1]; [[112, -50, 27], [186, -44, 31]].forEach(([x, y, r], i) => { const [ring, glass, pupil, lid] = A.eyes[i]; ctx.save(); ctx.translate(x, y); blitSprite(ring, 0, 0); blitSprite(glass, 0, 0); if (!dead) { const a = Math.atan2(b.y - (F + hy + y), b.x - (q.x + hx + x)) - ja; blitSprite(pupil[q.hurt > 0 ? 1 : 0], Math.cos(a) * r * 0.42, Math.sin(a) * r * 0.42); } ctx.rotate(dead ? 0 : 0.32); blitSprite(lid[dead ? 1 : 0], 0, q.hurt > 0 && !dead ? -3 + Math.sin(t * 50) * 2 : 0); ctx.restore(); }); blitSprite(A.up, 0, 0); ctx.restore(); ctx.restore();
    if (!dead) { const ey = F + hy - 60 - op * 60; Lumen.lamp(q.x - 30, ey, 200, '#ffe9b0', 0.9); const g5 = c.createLinearGradient(q.x, 0, q.x + 460, 0); g5.addColorStop(0, 'rgba(250,232,180,0)'); g5.addColorStop(0.16, 'rgba(250,232,180,0.07)'); g5.addColorStop(1, 'rgba(250,232,180,0)'); c.fillStyle = g5; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(q.x - 20, ey - 14 + i * 4); c.lineTo(q.x + 460, ey + 110 + i * 34); c.lineTo(q.x + 460, F - i * 26); c.lineTo(q.x + 190 + i * 30, F); c.lineTo(q.x - 20, ey + 26 - i * 4); c.closePath(); c.fill(); } }
  },
  drawTop() {
    const st = G.mst, t = reduceMotion ? 0 : G.clock, C = st.C, V = Cam.view(), F = MC.F, m = st.morn, c = Quill.raw(ctx);
    blitSprite(this.sp('cabF', 100, 106, 50, 80, P27.mcCabF), C.x, MC.RY - 6); Lumen.lamp(C.x, MC.RY - 20, 130, '#ffe6b4', 0.6 * (1 - m));   // the front of the cab, over Pip
    for (const z of st.zaps) P27.zap(ctx, z.x0, z.y0, z.x1, z.y1, z.s + Math.floor(z.t * 20), z.w || 3, 1 - z.t / 0.34);
    if (st.zapT > 0) { const b = G.players[1]; for (let i = 0; i < 3; i++) { const h = hash(Math.floor(t * 18), i); P27.zap(ctx, b.x + h % 22, b.y, b.x + (h >>> 6) % 22, b.y + 26, h, 1, 0.9); } }
    // rain, and where it hits the ground
    const a = 1 - m; if (a > 0.02) { c.lineCap = 'round'; c.strokeStyle = `rgba(214,222,222,${0.3 * a})`; c.lineWidth = 1.3; c.beginPath(); for (let i = 0; i < 150; i++) { const h = hash(i, 3), sp = 900 + h % 500, y = ((h >>> 5) % 900 + t * sp) % (V.h + 120) - 60, x = (((h >>> 9) % 1700 - t * 190 - V.x + i * 11) % (V.w + 160) + V.w + 160) % (V.w + 160) - 80, l = 17 + h % 15; c.moveTo(V.x + x, V.y + y); c.lineTo(V.x + x - l * 0.2, V.y + y + l); } c.stroke(); c.strokeStyle = `rgba(226,230,222,${0.45 * a})`; c.lineWidth = 1.2; for (let i = 0; i < 34; i++) { const n = Math.floor(t * 3.2 + i * 0.31), u = t * 3.2 + i * 0.31 - n, x = V.x + hash(i, n) % Math.round(V.w); if (x > 1320 && x < 1590) continue; c.beginPath(); c.ellipse(x, F + 2, 2 + u * 9, 0.8 + u * 2, 0, 0, 6.3); c.stroke(); } }
    if (st.flash > 0) { c.fillStyle = `rgba(226,232,226,${0.2 * st.flash})`; c.fillRect(V.x, V.y, V.w, V.h); } Props.draw('front');
  },
  hud() {
    const st = G.mst, n = st.told; HUD.count(0, c => PICKUP_ART.bolt(c, 0), Pickups.got, Pickups.total); if (st.part === 2) HUD.count(1, () => blitSprite(IRW.sp('hudBat', 20, 24, 10, 12, c => { c.scale(0.22, 0.22); c.translate(-36, -36); P27.battery(c, 72, 72); }, 3), 0, 0), st.ring, 3); else if (st.part === 4) HUD.count(1, () => blitSprite(IRW.sp('hudGas', 20, 24, 10, 12, c => { c.scale(0.33, 0.33); c.translate(-23, -29); P27.gas(c, 46, 58); }, 3), 0, 0), st.fed, 3); if (G.mode !== 'play' || st.win) return;
    // the hints of a job stop after a while, and come back when the crew gets no further
    const once = (k, id, f, lim = 420) => { if ((n[k] || 0) < lim || st.clock - st.newT > 9) { n[k] = (n[k] || 0) + 1; f(); } }, w = this.rider(st) ? 1 : 0, M = st.M, h = st.held;
    const say = (k, id, key, text, lim) => once(k, id, () => HUD.prompt(id, key, text, id ? {} : { flip: 56, under: true }), lim),   // (Pip's cab runs right under the clock: their tags hang below it)
      at = (x, y, o = {}) => HUD.point(x, y, o);
    if (G.time < 6) say('drive', 0, ['left', 'right'], 'Drive');
    if (!w && !st.fly && !(st.part === 2 && (st.inRing || st.warn > 1))) { this.hopOn(st, say, at); return; }
    // something lies between the magnet (with what hangs on it) and x, too high to get past
    const lane = (x, to) => { const r = Math.max(MC.MW, h ? h.w : 0) / 2, low = M.y + MC.MH + (h ? h.h : 0) + 4; return st.T.some(z => z !== h && z !== to && !z.dead && z.rest && z.y < low && z.x + z.w > Math.min(M.x, x) - r && z.x < Math.max(M.x, x) + r); }, lift = () => say('over', 0, 'up', 'Lift it over that', 600);
    // to a thing: over it, down, grab; or with it to a place: down, let go
    const fetch = z => { const q = this.topOf(st, z), x = q.x + q.w / 2, d = Math.abs(M.x - x); at(x, q.y - 20); if (this.reach(st)) say('grab', w, 'act', 'Grab', 700); else if (d >= 70 && lane(x, q)) say('high', 0, 'up', 'Higher', 600); else if (d < 70 && M.y < q.y - MC.MH - 20) say('low', 0, 'down', 'Lower'); else if (d < 170 && d > 14 && M.y > q.y - MC.MH - 12) say('high', 0, 'up', 'Higher', 200); };
    const put = (x, low) => { at(x, MC.F - 70); if (Math.abs(M.x - x) >= 50 && (M.y > low + 30 || lane(x))) say('off', 0, 'up', 'Lift it'); else if (Math.abs(M.x - x) < 50) { if (M.y < low && !this.stands(st)) say('low2', 0, 'down', 'Lower'); else say('let', w, 'act', 'Let go', 500); } };
    const find = k => st.T.find(q => q.kind === k && !q.dead && !q.locked);
    // something else hangs there: first aside with it, then "Let go", or it comes down on the wanted thing again and again
    const rid = z => { const d = z ? M.x - z.x - z.w / 2 : 999; if (st.clock - st.heldAt < 14 && (Math.abs(d) < 166 || (d * M.vx < 0 && Math.abs(M.vx) > 120 && Math.abs(d) < 400))) say('aside', 0, d < 0 ? 'left' : 'right', 'Carry it aside', 600); else say('no', w, 'act', 'Let go'); };
    if (st.caught > 0.7) { at(M.x, M.y - 30); say('caught', 0, 'up', 'Up, over it!', 600); return; }
    if (st.part === 0) { if (!st.g1) { if (!h) { const car = find('car'); if (!st.plate && car) fetch(car); } else if (h.kind === 'car') put(960, 440); else rid(find('car')); } }
    else if (st.part === 1) {
      const ball = find('ball'), wall = st.B.find(b => b.kind !== 'gate' && b.kind !== 'stack' && !b.gone);
      if (h && h !== ball) rid(ball); else if (ball && !h) fetch(ball);
      else if (ball && wall) { if (st.C.x > wall.x - 170 && Math.abs(M.vx) < 120) st.back = true; else if (st.C.x < wall.x - 330) st.back = false; at(wall.x + wall.w / 2, 300); if (lane(wall.x - 60)) lift(); else if (st.back) say('back', 0, 'left', 'Back for a run-up', 600); else say('run', 0, 'right', 'Full speed!', 600); }
    } else if (st.part === 2 && !st.power) {
      const bat = find('battery'), R = MC.rings[st.ring]; if (h && h !== bat) rid(bat); else if (bat && !h) fetch(bat);
      else if (bat && R) { at(R[0], R[1] - 70); if (st.inRing) { if (w) say('hop', 1, 'jump', 'Hop off!', 500); } else if (lane(R[0])) lift(); else if (Math.abs(M.x - R[0]) < 90) { const d = bat.y + bat.h / 2 - R[1]; if (d < -30) say('rlow', 0, 'down', 'Lower'); else if (d > 30) say('rhigh', 0, 'up', 'Higher'); } } else if (bat) put(MC.socket, 420);
    } else if (st.part === 3) {
      const run = MC.runs.find(q => M.x > q[0] - 420 && M.x < q[1]); if (h && h.food) say('feed', w, 'act', 'Drop it in its way', 500);
      if (run && M.y > run[3] + 26 && run[2]) say('up' + run[0], 0, 'up', 'Up, over it!', 150); else if (run && !run[2] && M.y < run[3] - 6) say('dn' + run[0], 0, 'down', 'Down, under it!', 150); else say('go', 0, 'right', 'Go!', 200);
    } else if (st.part === 4) {
      const gas = find('gas'); if (h && h !== gas) rid(gas); else if (gas && !h && gas.rest) fetch(gas); else if (gas && h) { at(MC.maw + 40, MC.F - 420); if (M.y > 440 || lane(MC.maw + 140)) say('lift', 0, 'up', 'Higher'); else if (M.x < MC.maw + 140) say('fling', w, 'act', 'Let go', 500); else say('mouth', 0, 'left', 'To its mouth', 300); }
    }
  },
  // Bo is on foot: up onto the magnet if it is near, or a whistle for the bubble
  hopOn(st, say, at) {
    const M = st.M, b = G.players[1], x = b.x + 11, feet = b.y + PH; at(Math.abs(M.vx) > 140 ? st.C.x : M.x, M.y - 14, { col: PCOL[1] });
    if (Math.abs(M.x - x) < 115 && M.y > feet - 100 && M.y < feet + 60) say('hopon', 1, 'jump', 'Hop on!', 500); else if (b.grounded) say('call', 1, 'act', 'Back to the magnet', 500);
  },
  test: { MC },
};
