/* Pip & Bo - 22-3 Shipwreck Lights (rebuilt Dec 2026): one long swim up through a pitch-dark ship. Pip carries Glimmer the
   lantern fish the whole way (the action is a big FLASH), Bo has the grabby claw the whole way (tap to pop and snatch, hold
   to pull and wind). The claw only finds what is lit, and nothing but Pip brings light.
   0 Outside           the old light-ship Marigold hangs over the edge of a cliff. As the pair arrive, somebody inside puts
                       out her last windows, one after the other. In through the hole in her side.
   1 The Hold          jars of glow fish: Bo pops them open and the fish follow Pip, so the light grows. Pip's flash lights
                       the ship's old lamps for good. A pile of crates to pull down, barrels that roll when she leans, and
                       a puffer fish asleep in the doorway (flash: it lets go of all its air).
   2 The Galley        long arms come out of the pots and the stove pipe and pinch fish. Flash them or tickle them with the
                       claw. Meanwhile Bo winds the hatch open.
   3 The Gun Deck      she rolls and two loose cannons roll with her: duck under the beams between them. Bo carries a ball
                       to the big gun, Pip's flash lights the fuse. BOOM, there is the way on.
   4 The Ballroom      black and enormous. The chandelier goes up a notch at a time, Pip lights its candles, the hall comes
                       out of the dark, jellyfish waltz... and then two eyes as big as doors open behind it. Snaffle the
                       octopus takes every light there is, and Glimmer too.
   5 The chase         Snaffle flees with the lights in his arms, and the ship slides off the cliff bow first: the corridor
                       turns until it is a well they dive down, with the furniture falling past. Pip has one tiny fish left,
                       Dot, to dazzle him; dazzled, Bo can snatch the lights back. CRASH. He is stuck in a door: pull!
   6 The lamp tower    ink to flash away, gratings to heave up, and at the top Snaffle, shaking: he steals lights because
                       he is afraid of the dark. Bo winds the great lamp up, Pip and all the fish swim in, and FLASH: the
                       whole ship lights up from end to end.
   def.ownStep: this file moves everything. WRECK is the plan of the ship and the rules, wreck-art.js has the paintings and
   wreck-draw.js puts the picture together. When the ship leans (st.roll) the picture leans with it (Cam.roll), so down on
   the screen is not down in the ship: WRECK.down(st) says which way things fall, and the stick is turned to match.
   WRECK.plan(st) says what each of the two should do next: the prompts and the computer's brain both read it. */
'use strict';

const WRECK = {
  W: 5400, H: 3060, R: 14, reach: 132,
  rooms: { hold: [640, 2060, 2160, 2480], galley: [2220, 2060, 3360, 2480], gun: [1980, 1540, 3500, 2000], ball: [640, 980, 1920, 2000], lib: [1980, 980, 2640, 1480], bunk: [2700, 980, 3300, 1480], music: [3360, 980, 3900, 1480], tower: [3960, 360, 4280, 1480], lamp: [3840, 80, 4400, 360] },
  // two rooms nobody gets into: they are only seen at the end, when everything is lit
  shut: { locker: [3420, 2060, 3960, 2480], den: [3560, 1540, 4240, 2000] },
  // the timbers, as boxes [x0, y0, x1, y1]
  walls: [
    [480, 900, 640, 2200], [540, 2400, 640, 2620], [540, 2480, 4100, 2620], [640, 2000, 3060, 2060], [3240, 2000, 4300, 2060], [1920, 1480, 4400, 1540], [480, 920, 3960, 980], [4280, 920, 4760, 980],
    [2160, 2060, 2220, 2190], [2160, 2350, 2220, 2480], [3360, 2060, 3420, 2480], [3500, 1540, 3560, 2000],
    [1920, 980, 1980, 1120], [1920, 1300, 1980, 1690], [1920, 1870, 1980, 2000], [2640, 980, 2700, 1230], [2640, 1410, 2700, 1480], [3300, 980, 3360, 1050], [3300, 1230, 3360, 1480],
    [3900, 360, 3960, 1190], [3900, 1370, 3960, 1480], [4280, 360, 4340, 1540], [3780, 340, 4040, 400], [4200, 340, 4460, 400], [3780, 40, 3840, 400], [4400, 40, 4460, 400], [3780, 20, 4460, 80],
    [3960, 2060, 4020, 2480], [4240, 1540, 4300, 2000],
  ],
  // what stands or hangs in the rooms and stops a swimmer
  things: [[860, 2356, 984, 2480], [1690, 2060, 1716, 2250], [1870, 2370, 1980, 2480], [2976, 1540, 3006, 1800], [2650, 1540, 2680, 1810], [2520, 2380, 2680, 2480], [2850, 2404, 3000, 2480], [2030, 1920, 2230, 2000]],
  pile: [1200, 2060, 1330, 2480], bulk: [1920, 1690, 1980, 1870], hatch: [3060, 2000, 3240, 2060], updoor: [1920, 1120, 1980, 1300],
  // jars of glow fish: [x, y, how many, hung on a rope?]
  jars: [[760, 2470, 3], [922, 2346, 3], [1090, 2150, 2, 1], [1420, 2470, 3], [1585, 2180, 2, 1], [1925, 2360, 3], [2100, 2130, 2, 1], [2370, 2230, 3], [2600, 2362, 2], [2868, 2394, 3], [3270, 2470, 3], [3400, 1990, 3], [2820, 1650, 2, 1], [2470, 1990, 3], [2300, 1650, 2, 1], [1820, 1990, 3], [860, 1990, 3], [850, 1500, 3, 1], [1120, 1180, 2, 1], [1500, 1150, 2, 1]],
  // the ship's lamps, for Pip to light
  lamps: [[700, 2210], [1040, 2300], [1480, 2200], [1800, 2200], [2110, 2290], [2300, 2300], [2740, 2220], [3130, 2230], [3330, 2160], [3420, 1700], [2830, 1880], [2560, 1700], [2080, 1690], [1720, 1830], [700, 1840], [700, 1260], [1860, 1420], [4010, 1290], [4230, 960], [4010, 620]],
  // where the arms come out: [x, y, which way, the thing they come out of]
  dens: [[2600, 2120, 1.57, 'pipe'], [2925, 2404, -1.57, 'pot'], [3352, 2320, 3.14, 'cupboard'], [2232, 2430, -0.6, 'barrel']],
  winch: [3150, 2330], gunAt: [2120, 1890], mouth: [2046, 1846], fuse: [2212, 1862], rack: [2360, 1980], windlass: [1640, 1936], chand: [1280, 1810, 1330], gate: [1950, 1210], crank: [3930, 296], lens: [4120, 226],
  track: [[1950, 1210], [2180, 1250], [2420, 1180], [2670, 1320], [2860, 1290], [3060, 1160], [3330, 1140], [3520, 1230], [3720, 1310], [3905, 1280]],
  ink: [1120, 860, 560], grates: [990, 720],
  roomAt(x, y) { for (const k in this.rooms) { const r = this.rooms[k]; if (x > r[0] - 32 && x < r[2] + 32 && y > r[1] - 32 && y < r[3] + 32) return k; } return ''; },
};
{ // how far along the track each of its corners is
  let l = 0; WRECK.trackL = WRECK.track.map((p, i, a) => (i ? (l += Math.hypot(p[0] - a[i - 1][0], p[1] - a[i - 1][1])) : 0)); WRECK.trackEnd = l;
}

(() => {
  const LV = LEVELS.find(l => l.name === 'Shipwreck Lights');
  Object.assign(LV, Land.make(Math.ceil(WRECK.W / T), Math.ceil(WRECK.H / T), m => { m.put(6, 72, '1'); m.put(4, 74, '2'); }));
})();

Object.assign(Sfx.extra, {
  wrFlash() { this.tone(900, 0.32, 'sine', 0.05, 2400); this.tone(1800, 0.4, 'triangle', 0.03, 900, 0.04); this.noise(0.24, { f: 5200, to: 1600, vol: 0.03 }); },
  wrFizz() { this.tone(500, 0.08, 'sine', 0.03, 380); },
  wrClaw() { this.tone(760, 0.05, 'square', 0.024, 420); this.noise(0.05, { f: 3200, vol: 0.03 }); },
  wrMiss() { this.tone(300, 0.07, 'square', 0.018, 220); },
  wrCork() { this.tone(300, 0.1, 'sine', 0.12, 900); this.noise(0.05, { f: 1800, vol: 0.07 }); [1047, 1319, 1568].forEach((f, i) => this.tone(f, 0.12, 'sine', 0.035, null, 0.08 + i * 0.06)); },
  wrLamp() { this.noise(0.18, { f: 900, to: 2600, vol: 0.05 }); this.tone(523, 0.18, 'triangle', 0.05); this.tone(784, 0.3, 'sine', 0.04, null, 0.06); },
  wrPuff() { this.tone(160, 0.12, 'square', 0.04, 420); this.noise(1.1, { f: 1500, to: 300, vol: 0.09 }); this.tone(620, 1, 'sawtooth', 0.02, 180); },
  wrHeave(p) { this.tone(110 * (p || 1), 0.1, 'sawtooth', 0.02, 80); this.noise(0.05, { f: 700, vol: 0.03 }); },
  wrTumble() { this.noise(0.5, { f: 700, to: 140, vol: 0.14 }); [150, 110, 90].forEach((f, i) => this.tone(f, 0.16, 'square', 0.05, 60, i * 0.11)); },
  wrClick(p) { this.tone(420 * (p || 1), 0.035, 'square', 0.03, 260); this.noise(0.03, { f: 2600, vol: 0.03 }); },
  wrClunk() { this.tone(140, 0.2, 'triangle', 0.1, 60); this.noise(0.16, { f: 500, to: 160, vol: 0.1 }); },
  wrRattle() { for (let i = 0; i < 5; i++) this.tone(900 + (i % 2) * 260, 0.03, 'square', 0.018, null, i * 0.07); },
  wrSneak() { this.tone(180, 0.36, 'sawtooth', 0.018, 420); },
  wrPinch() { this.tone(700, 0.08, 'sine', 0.05, 1200); this.noise(0.05, { f: 1000, vol: 0.05 }); },
  wrOuch() { this.tone(520, 0.12, 'triangle', 0.06, 900); this.tone(900, 0.2, 'sine', 0.04, 300, 0.1); },
  wrGone() { this.tone(400, 0.26, 'sine', 0.045, 160); this.tone(300, 0.26, 'sine', 0.035, 110, 0.12); },
  wrBonk() { this.tone(180, 0.18, 'sine', 0.12, 80); this.noise(0.08, { f: 700, vol: 0.1 }); },
  wrBoing() { this.tone(240, 0.22, 'sine', 0.07, 620); },
  wrGroan(p) { this.tone(70 * (p || 1), 1.5, 'sawtooth', 0.03, 48); this.tone(104 * (p || 1), 1.2, 'triangle', 0.03, 74, 0.1); this.noise(1.3, { f: 260, to: 110, vol: 0.05 }); },
  wrRoll() { this.noise(0.4, { f: 240, to: 160, vol: 0.05 }); },
  wrFuse() { this.noise(1.2, { f: 5200, to: 3600, vol: 0.035 }); },
  wrBoom() { this.noise(0.8, { f: 900, to: 60, vol: 0.22 }); this.tone(90, 0.6, 'sine', 0.2, 30); this.tone(180, 0.2, 'square', 0.06, 50); },
  wrWaltz(p) { const f = [523, 659, 784, 587, 698, 880, 659, 784, 1047][(p || 0) % 9]; this.tone(f, 0.3, 'sine', 0.035); this.tone(f * 2, 0.2, 'triangle', 0.012, null, 0.02); },
  wrEyes() { this.tone(52, 1.8, 'sine', 0.14, 40); this.tone(78, 1.5, 'triangle', 0.05, 58, 0.2); },
  wrSnuff(p) { this.tone(600 / (p || 1), 0.12, 'sine', 0.05, 140); this.noise(0.09, { f: 900, to: 300, vol: 0.05 }); },
  wrLaugh() { for (let i = 0; i < 5; i++) this.tone(210 - i * 14, 0.11, 'sawtooth', 0.045, 130, i * 0.14); },
  wrSmash() { this.noise(0.5, { f: 1200, to: 120, vol: 0.18 }); this.tone(80, 0.4, 'sine', 0.14, 36); },
  wrDazzle() { this.tone(380, 0.3, 'triangle', 0.06, 760); this.tone(700, 0.2, 'sine', 0.04, 1100, 0.05); },
  wrSnatch() { [784, 1175, 1568].forEach((f, i) => this.tone(f, 0.1, 'triangle', 0.05, null, i * 0.05)); this.noise(0.06, { f: 2400, vol: 0.05 }); },
  wrInk() { this.noise(0.5, { f: 500, to: 140, vol: 0.1 }); this.tone(120, 0.3, 'sine', 0.06, 60); },
  wrClear() { this.noise(0.4, { f: 1200, to: 4200, vol: 0.05 }); this.tone(700, 0.3, 'sine', 0.03, 1400); },
  wrCrash() { this.noise(1.6, { f: 700, to: 40, vol: 0.28 }); this.tone(60, 1.2, 'sine', 0.24, 24); [140, 100, 180, 90].forEach((f, i) => this.tone(f, 0.2, 'square', 0.05, 50, 0.1 + i * 0.16)); },
  wrSad() { this.tone(520, 0.3, 'sine', 0.045, 400); this.tone(470, 0.36, 'sine', 0.04, 320, 0.32); },
  wrOn() { this.tone(110, 1.6, 'triangle', 0.12, 220); [262, 330, 392, 523, 659, 784, 1047].forEach((f, i) => this.tone(f, 1.2 - i * 0.08, 'triangle', 0.045, null, i * 0.07)); this.noise(1.2, { f: 400, to: 5200, vol: 0.05 }); },
  wrRoom(p) { this.tone(440 * (p || 1), 0.3, 'triangle', 0.05); this.tone(660 * (p || 1), 0.34, 'sine', 0.035, null, 0.03); },
  wrHorn() { for (const f of [131, 165, 196]) this.tone(f, 1.4, 'sawtooth', 0.024); },
});

Object.assign(WRECK, {
  fresh() {
    const S = WRECK, fish = []; let n = 0; const jars = S.jars.map(([x, y, k, hang], i) => { for (let j = 0; j < k; j++) fish.push({ i: n++, x, y, vx: 0, vy: 0, st: 'jar', jar: i, t: 0, face: 1, a: 0 }); return { x, y, n: k, hang: !!hang, open: false, t: 0, i }; });
    return {
      hideMarks: true, stage: 'out', t: 0, stT: 0, lost: [0, 0], roll: 0.02, rollTo: 0.02, rollV: 0, time: 0, bonks: 0, got: 0, wow: 0,
      h: [{ x: 200, y: 2170, vx: 0, vy: 0, a: 0, face: 1, stun: 0, kick: 0 }, { x: 130, y: 2240, vx: 0, vy: 0, a: 0, face: 1, stun: 0, kick: 0 }],
      fish, jars, light: { x: 220, y: 2150, r: 150, vx: 0, vy: 0 }, flash: 0, cool: 0, glim: true, dot: 0, claw: { x: 160, y: 2240, on: null, t: 0, miss: 0, busy: 0 }, apart: 0, bubble: null,
      lamps: S.lamps.map(([x, y], i) => ({ x, y, i, room: S.roomAt(x, y), on: false, k: 0, t: 0 })), litOnce: new Set(),
      pile: { k: 0, gone: false }, puffer: { x: 2190, y: 2270, r: 82, st: 'sleep', t: 0, vx: 0, vy: 0 }, winch: { k: 0, open: 0 }, gun: { ball: false, fuse: 0, done: false, kick: 0 }, chand: { k: 0, tier: 0, lit: 0, sway: 0, glow: 0 }, lens: { k: 0, fill: 0, on: 0 },
      arms: S.dens.map(([x, y, a, what], i) => ({ x, y, a, what, i, hx: x, hy: y, st: 'in', t: 2.5 + i * 1.4, prey: null, held: null, wob: i * 2 })), ink: S.ink.map(y => ({ x: 4120, y, k: 1, t: 0, going: false })), puffs: [], grates: S.grates.map((y, i) => ({ y, k: 0, i, side: i ? -1 : 1 })),
      loose: [...[1450, 1500, 1550, 1475, 1525].map((x, i) => ({ k: 'barrel', x, y: i < 3 ? 2456 : 2410, r: 24, room: 'hold', wait: true })), { k: 'cannon', x: 3080, y: 1974, r: 26, room: 'gun', rail: true }, { k: 'cannon', x: 2800, y: 1974, r: 26, room: 'gun', rail: true }, ...[0, 1, 2].map(i => ({ k: 'ball', x: S.rack[0] + i * 26, y: S.rack[1], r: 12, room: 'gun', wait: true, can: true }))].map((q, i) => Object.assign({ vx: 0, vy: 0, rot: i, i }, q)),
      jelly: [[900, 1500], [1100, 1300], [1500, 1480], [1660, 1220], [1020, 1720], [1460, 1160]].map(([x, y], i) => ({ x, y, bx: x, by: y, i, boing: 0 })),
      sn: { st: 'hide', s: 0, x: 1280, y: 1420, a: 0, eye: 0, daz: 0, imm: 0, grab: 0, sq: 0, b: [], ink: 3, t: 0, mood: 'mad' }, tug: 0, all: 0, roomsLit: {}, view: null,
    };
  },
  go(st, s) { st.stage = s; st.stT = 0; },
  // down, in the ship's own directions, however she lies
  down(st) { return [Math.sin(st.roll), Math.cos(st.roll)]; },
  // a direction on the screen, turned into the ship's
  turn(st, x, y) { const c = Math.cos(st.roll), s = Math.sin(st.roll); return [x * c + y * s, -x * s + y * c]; },
  // a spot in the ship, moved to where the HUD (which doesn't lean) finds it
  at(st, x, y) { if (!st.roll || !Cam.on) return [x, y]; const cx = Cam.x + W / 2 / Cam.z, cy = Cam.y + H / 2 / Cam.z, c = Math.cos(st.roll), s = Math.sin(st.roll), dx = x - cx, dy = y - cy; return [cx + dx * c - dy * s, cy + dx * s + dy * c]; },
  // where a grown-up octopus is on his way out: a spot on the track and its direction
  onTrack(s) { const P = WRECK.track, L = WRECK.trackL; s = clamp(s, 0, WRECK.trackEnd); let i = 1; while (i < P.length - 1 && L[i] < s) i++; const u = (s - L[i - 1]) / (L[i] - L[i - 1]), a = P[i - 1], b = P[i]; return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, Math.atan2(b[1] - a[1], b[0] - a[0])]; },
  bundle(st, i) { const sn = st.sn, t = st.t, a = sn.a, k = i - (sn.b.length - 1) / 2, d = 74 + (i % 3) * 26, w = Math.sin(t * 2.4 + i * 1.9) * 12; const px = -Math.cos(a), py = -Math.sin(a); return [sn.x + px * d - py * (k * 34 + w), sn.y + py * d + px * (k * 34 + w)]; },
  lit(st, x, y) { const l = st.light, q = l.r + st.flash * 130; if (st.all > 0) return true; if (Math.hypot(x - l.x, y - l.y) < q * 0.95) return true; for (const m of st.lamps) if (m.on && Math.hypot(x - m.x, y - m.y) < 150) return true; return st.chand.glow > 0.05 && Math.hypot(x - WRECK.chand[0], y - WRECK.chandY(st)) < 480 * st.chand.glow; },
  chandY(st) { const c = WRECK.chand; return c[1] + (c[2] - c[1]) * st.chand.k; },
  pack(st) { return st.fish.filter(f => f.st === 'follow').length; },
  ballHeld(st) { const c = st.claw; return c.on && c.on.kind === 'ball' ? c.on.q : null; },

  // everything the claw could take hold of now: { kind, x, y, hold?, q }
  things2(st) {
    const S = WRECK, out = [], add = (kind, x, y, o) => out.push(Object.assign({ kind, x, y }, o));
    for (const j of st.jars) if (!j.open) add('jar', j.x, j.y - 16, { q: j });
    if (!st.pile.gone) add('pile', S.pile[0] - 26, 2290, { hold: true });
    for (const a of st.arms) if (a.st === 'reach' || a.st === 'hold' || a.st === 'bo') add('arm', a.hx, a.hy, { q: a });
    if (st.winch.open < 1 && st.stage === 'galley') add('winch', S.winch[0], S.winch[1], { hold: true });
    if (!st.gun.ball && !st.gun.done) for (const q of st.loose) if (q.k === 'ball' && !q.held) add('ball', q.x, q.y, { hold: true, q });
    if (st.stage === 'lift') add('windlass', S.windlass[0], S.windlass[1] - 24, { hold: true });
    const sn = st.sn; if ((st.stage === 'chase' || st.stage === 'tug') && sn.daz > 0 && sn.b.length > 1) sn.b.forEach((b, i) => { if (!b.glim) { const q = S.bundle(st, i); add('bundle', q[0], q[1], { q: b, free: true }); } });
    if (st.stage === 'tug' && sn.b.length === 1) { const q = S.bundle(st, 0); add('glim', q[0], q[1], { hold: true, free: true }); }
    if (st.stage === 'tower') for (const g of st.grates) if (g.k < 1) add('grate', 4120, g.y + 26, { hold: true, q: g });
    if (st.stage === 'lamp' && st.lens.k < 1) add('crank', S.crank[0], S.crank[1], { hold: true });
    return out;
  },
  // the one it would take: near Bo, lit, and rather in front than behind
  can(st) {
    const b = st.h[1]; if (b.stun > 0 || st.claw.busy > 0) return null; let best = null, bd = 1e9;
    for (const q of WRECK.things2(st)) { const dx = q.x - b.x, dy = q.y - b.y, d = Math.hypot(dx, dy), R = WRECK.reach + (q.kind === 'bundle' || q.kind === 'glim' ? 50 : 0); if (d > R || !(q.free || WRECK.lit(st, q.x, q.y))) continue; const w = d - (dx * b.face > 0 ? 24 : 0) - (q.kind === 'arm' || q.kind === 'bundle' ? 60 : q.kind === 'jar' ? 40 : 30); if (w < bd) { bd = w; best = q; } }
    return best;
  },

  // the ship in squares of 24 px: 1 where a hero has room. Drawn up again when a door opens or something is cleared away
  chart(st) {
    const key = [st.pile.gone, st.gun.done, st.winch.open < 0.8, st.sn.st !== 'gone' && !st.doorOpen].join() + st.grates.map(g => +(g.k < 0.85)).join(''), C = this._chart || (this._chart = {}); if (C.key === key) return C;
    const w = C.w = Math.ceil(this.W / 24), h = C.h = Math.ceil(this.H / 24), A = C.free = new Uint8Array(w * h).fill(1), m = 25; C.key = key; C.far = new Map();
    for (const L of this.solids(st)) for (const b of L) for (let y = Math.max(0, Math.ceil((b[1] - m) / 24 - 0.5)); y < h && y * 24 + 12 < b[3] + m; y++) for (let x = Math.max(0, Math.ceil((b[0] - m) / 24 - 0.5)); x < w && x * 24 + 12 < b[2] + m; x++) A[y * w + x] = 0;
    return C;
  },
  // the free square nearest to (x, y)
  square(C, x, y) { const i = clamp(Math.floor(x / 24), 0, C.w - 1), j = clamp(Math.floor(y / 24), 0, C.h - 1); if (C.free[j * C.w + i]) return j * C.w + i; let b = -1, bd = 1e9; for (let a = -4; a < 5; a++) for (let e = -4; e < 5; e++) { const X = i + a, Y = j + e, d = Math.hypot(X * 24 + 12 - x, Y * 24 + 12 - y); if (X >= 0 && Y >= 0 && X < C.w && Y < C.h && C.free[Y * C.w + X] && d < bd) { bd = d; b = Y * C.w + X; } } return b; },
  // the next bit of the way from (x, y) to (tx, ty): the target itself when nothing is in between, or as far as one can swim straight
  route(st, x, y, tx, ty) {
    const C = this.chart(st), w = C.w, A = C.free, open = (X, Y) => { const dx = X - x, dy = Y - y, d = Math.hypot(dx, dy); for (let q = 20; q < d - 12; q += 12) if (!A[Math.floor((y + dy * q / d) / 24) * w + Math.floor((x + dx * q / d) / 24)]) return false; return true; };
    if (open(tx, ty)) return [tx, ty]; const to = this.square(C, tx, ty); let at = this.square(C, x, y); if (to < 0 || at < 0) return [tx, ty];
    // how many squares it is from everywhere to there
    let D = C.far.get(to); if (!D) { D = new Int16Array(w * C.h).fill(-1); D[to] = 0; const q = [to]; for (let n = 0; n < q.length; n++) for (const e of [1, -1, w, -w]) { const c = q[n] + e; if (c >= 0 && c < D.length && A[c] && D[c] < 0) { D[c] = D[q[n]] + 1; q.push(c); } } if (C.far.size > 60) C.far.clear(); C.far.set(to, D); }
    if (D[at] < 0) return [tx, ty]; let p = [at % w * 24 + 12, Math.floor(at / w) * 24 + 12];
    for (let n = 0; n < 40 && D[at] > 0; n++) { let c = -1, d = D[at]; for (const e of [1, -1, w, -w, w + 1, w - 1, -w + 1, -w - 1]) { const z = at + e; if (D[z] >= 0 && D[z] < d && (Math.abs(e) === 1 || Math.abs(e) === w || A[at + (e > 0 ? w : -w)] && A[at + e - (e > 0 ? w : -w)])) { d = D[z]; c = z; } } if (c < 0) break; at = c; const q = [at % w * 24 + 12, Math.floor(at / w) * 24 + 12]; if (n > 1 && !open(q[0], q[1])) break; p = q; }
    return p;
  },
  // the way on for a hero who has been in another room than the job for a while: the next doorway, or null
  lostWay(st, k) {
    const S = WRECK, h = st.h[k], q = S.plan(st)[k ? 'bo' : 'pip'], a = S.roomAt(h.x, h.y), b = S.roomAt(q.x, q.y); if (!b || a === b || /theft|finale|out/.test(st.stage)) { st.lost[k] = st.t; return null; }
    return st.t - st.lost[k] > 5 ? S.route(st, h.x, h.y, q.x, q.y) : null;
  },
  // what to do next, for the prompts and the computer: pip and bo each { x, y, act?: true | 'hold', why }
  plan(st) {
    const S = WRECK, P = { pip: {}, bo: {} }, set = (k, x, y, why, act) => { P[k] = { x, y, why, act }; }, far = (k, x, y) => Math.hypot(st.h[k].x - x, st.h[k].y - y);
    const jar = (x0, y0, x1, y1) => { let b = null, d = 1e9; for (const j of st.jars) if (!j.open && j.x > x0 && j.x < x1 && j.y > y0 && j.y < y1) { const q = far(1, j.x, j.y); if (q < d) { d = q; b = j; } } return b; };
    const get = j => { set('bo', j.x + (j.x < st.h[1].x ? 34 : -34), j.y - 44, 'jar', true); set('pip', j.x + (j.x < st.h[0].x ? 74 : -74), j.y - 84, 'light'); };
    const arm = () => { for (const a of st.arms) if (a.st === 'reach' || a.st === 'hold' || a.st === 'bo') { set('pip', a.hx + (a.hx < st.h[0].x ? 70 : -70), a.hy, 'arm', true); if (a.st !== 'bo' && !st.claw.on) set('bo', a.hx, a.hy - 40, 'arm', true); return; } };
    const bay = x => (x > 2991 ? 2 : x > 2665 ? 1 : 0); // (between the beams of the gun deck: back round a beam for a lamp, and out again, would never end)
    const lampNear = (r, x0 = -1e9) => { if (st.cool > 0) return; const p = st.h[0], room = S.roomAt(p.x, p.y); let b = null, d = r; for (const m of st.lamps) if (!m.on && m.room === room && m.x > x0 && (room !== 'gun' || bay(m.x) === bay(p.x) && Math.abs(p.x - 2670) > 60 && Math.abs(p.x - 2991) > 60)) { const q = far(0, m.x, m.y); if (q < d) { d = q; b = m; } } if (b) set('pip', b.x, clamp(b.y + 40, b.y - 60, b.y + 60), 'lamp', true); };
    const both = (x, y, why) => { set('pip', x, y, why || 'go'); set('bo', x - 40, y + 34, why || 'go'); };
    const s = st.stage; let j;
    if (s === 'out') both(720, 2300);
    else if (s === 'hold') {
      if (!st.pile.gone) { if ((j = jar(600, 2000, 1200, 2500))) get(j); else { set('pip', 1090, 2230, 'light'); set('bo', 1070, 2300, 'pile', 'hold'); } }
      else if (st.puffer.st === 'sleep') { if ((j = jar(1320, 2000, 2160, 2500))) get(j); else { set('pip', 2030, 2270, 'puffer', true); set('bo', 1960, 2300, 'go'); } }
      else both(2330, 2270);
      lampNear(150);
    } else if (s === 'galley') {
      if ((j = jar(2220, 2060, 3360, 2500))) get(j); else if (st.winch.open < 1) { set('bo', S.winch[0] - 70, S.winch[1] - 10, 'winch', 'hold'); set('pip', S.winch[0] - 10, S.winch[1] - 110, 'guard'); } else { both(3150, 1900); if (st.h[1].y > 2090) set('bo', 3150, st.h[1].x > 3080 && st.h[1].x < 3220 ? 1900 : 2100, 'go'); if (st.h[0].y > 2090) set('pip', 3150, st.h[0].x > 3080 && st.h[0].x < 3220 ? 1900 : 2100, 'go'); }
      lampNear(150); arm();
    } else if (s === 'gun') {
      const via = (k, x) => { const h = st.h[k === 'pip' ? 0 : 1], X = h.x, busy = (a, b) => st.loose.some(q => q.k === 'cannon' && q.x > a && q.x < b && Math.abs(q.vx) > 30) && h.y < 1830; if (X > 3020 && x < 3000) return busy(2930, 3110) && X < 3110 ? [3090, 1720] : X > 3050 ? [3036, 1840] : [2940, 1840]; if (X > 2700 && x < 2680) return busy(2600, 2770) && X < 2790 ? [2770, 1720] : X > 2720 ? [2706, 1850] : [2620, 1850]; return null; }, to = (k, x, y, why, act) => { const v = via(k, x); if (v) set(k, v[0], v[1], 'duck'); else set(k, x, y, why, act); };
      const ball = S.ballHeld(st), g = st.gun; j = st.jars.find(q => !q.open && q.y > 1540 && q.y < 2000 && q.x > 1980 && q.x < 3500 && q.x > Math.min(st.h[0].x, st.h[1].x) - 340 && q.x < st.h[1].x + 420);
      if (g.done) both(1800, 1780); else if (g.ball) { to('pip', S.fuse[0] + 40, S.fuse[1] - 60, 'fuse', true); to('bo', S.fuse[0] + 170, S.fuse[1] - 40, 'clear'); }
      else if (ball) { to('bo', S.mouth[0] + 50, S.mouth[1] - 30, 'load', 'hold'); to('pip', S.mouth[0] + 120, S.mouth[1] - 90, 'light'); }
      else if (j) { const b = { bo: P.bo, pip: P.pip }; void b; to('bo', j.x + (j.x < st.h[1].x ? 34 : -34), j.y - 44, 'jar', true); to('pip', j.x + 80, j.y - 84 > 1580 ? j.y - 84 : j.y + 60, 'light'); }
      else { const q = st.loose.filter(b2 => b2.k === 'ball').sort((a, b2) => Math.abs(a.x - S.mouth[0]) - Math.abs(b2.x - S.mouth[0]))[0]; to('bo', q.x, q.y - 50, 'ball', 'hold'); to('pip', q.x - 40, q.y - 130, 'light'); }
      if (P.pip.why !== 'duck' && P.pip.why !== 'fuse') lampNear(150);
    } else if (s === 'ball') {
      if ((j = jar(1700, 1800, 1920, 2010))) get(j); else both(1500, 1800); lampNear(260);
    } else if (s === 'lift') {
      const c = st.chand, y = S.chandY(st); set('bo', S.windlass[0] + 60, S.windlass[1] - 40, 'windlass', 'hold'); set('pip', S.chand[0] + 96, y - 20, c.lit < c.tier ? 'candles' : 'light', c.lit < c.tier);
      if (c.lit >= c.tier && !S.lit(st, S.windlass[0], S.windlass[1] - 24)) { const m = st.lamps[13]; if (!m.on) set('pip', 1760, 1850, 'lamp', true); else set('pip', S.windlass[0] - 30, S.windlass[1] - 100, 'light'); } else { if (P.pip.why === 'light') lampNear(420); if (c.lit < c.tier && (j = jar(640, 980, 1920, 2010)) && far(1, j.x, j.y) < 300) set('bo', j.x, j.y - 40, 'jar', true); }
    } else if (s === 'theft') both(1560, 1500, 'wait');
    else if (s === 'chase' || s === 'tug') {
      const sn = st.sn, me = S.along(st, 1), mp = S.along(st, 0), ahead = (k, d) => { const q = S.onTrack(d); set(k, q[0], q[1], 'go'); };
      if (s === 'chase') { ahead('bo', Math.min(sn.s - 90, me + 120)); ahead('pip', Math.min(sn.s - 140, mp + 120)); } else { set('bo', 3810, 1290, 'go'); set('pip', 3760, 1220, 'go'); }
      const dp = Math.hypot(st.h[0].x - sn.x, st.h[0].y - sn.y); if (sn.b.length && dp < 270 && (sn.daz <= 0 && sn.imm <= 0 || sn.b.length === 1 && s === 'tug')) { P.pip.act = true; P.pip.why = 'dazzle'; }
      for (const f of st.puffs) if (f.k > 0.4 && Math.hypot(st.h[0].x - f.x, st.h[0].y - f.y) < 170) { P.pip.act = true; P.pip.why = 'ink'; }
      const g = S.can(st); if (g && g.kind === 'bundle') { P.bo.act = true; P.bo.why = 'snatch'; } if (s === 'tug' && sn.b.length === 1) { P.bo.why = 'glim'; P.bo.act = 'hold'; }
      if (s === 'tug' && !sn.b.length) both(4100, 1290);
    } else if (s === 'tower') {
      const top = Math.min(st.h[0].y, st.h[1].y), I = st.ink.filter(q => q.k > 0.35).sort((a, b) => b.y - a.y)[0], G2 = st.grates.filter(q => q.k < 1).sort((a, b) => b.y - a.y)[0], next = !I ? G2 : !G2 ? I : I.y > G2.y ? I : G2; void top;
      if (st.h[0].x < 3970 && st.h[0].y > 1180) set('pip', 4090, 1290, 'go'); else if (!next) set('pip', 4120, 280, 'go'); else if (next === I) set('pip', 4110, I.y + 130, 'ink', true); else set('pip', 4060, G2.y + 120, 'light');
      if (st.h[1].x < 3970 && st.h[1].y > 1180) set('bo', 4090, 1290, 'go'); else if (!next) set('bo', 4090, 300, 'go'); else if (next === G2) set('bo', 4120, G2.y + 90, 'grate', 'hold'); else set('bo', 4150, I.y + 200, 'go');
      if (P.pip.why !== 'ink' && P.pip.why !== 'go') lampNear(190);
    } else if (s === 'lamp') {
      const l = st.lens; if (l.k < 1) { set('bo', S.crank[0] + 66, S.crank[1] - 10, 'crank', 'hold'); set('pip', S.crank[0] + 140, S.crank[1] - 60, 'light'); if (S.lit(st, S.crank[0], S.crank[1])) set('pip', S.lens[0], S.lens[1], 'lens'); } else { set('pip', S.lens[0], S.lens[1], 'lens', l.fill >= 1); set('bo', S.lens[0] - 110, S.lens[1] + 40, 'go'); }
    } else both(4060, 290, 'done');
    return P;
  },
  // how far along the track a hero is
  along(st, k) { const h = st.h[k], P = WRECK.track, L = WRECK.trackL; let b = 0, bd = 1e9; for (let i = 1; i < P.length; i++) { const ax = P[i - 1][0], ay = P[i - 1][1], dx = P[i][0] - ax, dy = P[i][1] - ay, u = clamp(((h.x - ax) * dx + (h.y - ay) * dy) / (dx * dx + dy * dy), 0, 1), d = Math.hypot(h.x - ax - dx * u, h.y - ay - dy * u); if (d < bd) { bd = d; b = L[i - 1] + (L[i] - L[i - 1]) * u; } } return b; },

  // ---------- one step
  step(st, dt) {
    st.t += dt; st.stT += dt; st.time = G.time; st.wow = Math.max(0, st.wow - dt); const S = WRECK;
    S.story(st, dt); S.lean(st, dt); S.swim(st, dt); S.shine(st, dt); S.claws(st, dt); S.armsStep(st, dt); S.looseStep(st, dt); S.school(st, dt); S.snaffle(st, dt); S.jelliesStep(st, dt); S.camera(st, dt);
  },
  // every box that stops a swimmer now
  solids(st) {
    const S = WRECK, out = S.boxes || (S.boxes = S.walls.concat(S.things)), more = []; if (!st.pile.gone) more.push(S.pile); if (!st.gun.done) more.push(S.bulk); if (st.winch.open < 0.8) more.push(S.hatch); if (st.sn.st !== 'gone' && !st.doorOpen) more.push(S.updoor);
    for (const g of st.grates) if (g.k < 0.85) more.push([3960, g.y - 8, 4280, g.y + 8]); return [out, more];
  },
  push(st, h, r) {
    for (const L of WRECK.solids(st)) for (const b of L) { if (h.x < b[0] - r || h.x > b[2] + r || h.y < b[1] - r || h.y > b[3] + r) continue; const qx = clamp(h.x, b[0], b[2]), qy = clamp(h.y, b[1], b[3]); let dx = h.x - qx, dy = h.y - qy, d = Math.hypot(dx, dy); if (d >= r) continue;
      if (d < 0.01) { const e = [h.x - b[0], b[2] - h.x, h.y - b[1], b[3] - h.y], m = Math.min(...e), i = e.indexOf(m); if (i === 0) h.x = b[0] - r; else if (i === 1) h.x = b[2] + r; else if (i === 2) h.y = b[1] - r; else h.y = b[3] + r; continue; }
      dx /= d; dy /= d; h.x = qx + dx * r; h.y = qy + dy * r; const v = h.vx * dx + h.vy * dy; if (v < 0) { h.vx -= dx * v; h.vy -= dy * v; } }
  },
  swim(st, dt) {
    const S = WRECK, end = st.stage === 'finale';
    st.h.forEach((h, k) => {
      const p = G.players[k]; h.stun = Math.max(0, h.stun - dt); let [ix, iy] = h.stun > 0 || end ? [0, 0] : SEA.stick(p); const go = ix || iy; if (ix) h.face = ix > 0 ? 1 : -1; if (k && st.claw.on && st.claw.on.kind === 'ball' && Math.hypot(h.x - S.mouth[0], h.y - S.mouth[1]) < 150) h.face = h.x > S.mouth[0] ? -1 : 1; // (at the gun Bo holds the ball to its mouth)
      if (end) { const q = [[4074, 270], [4166, 270]][k]; ix = clamp((q[0] - h.x) / 60, -1, 1); iy = clamp((q[1] + Math.sin(st.t * 2 + k) * 6 - h.y) / 60, -1, 1); h.face = k ? -1 : 1; }
      const [wx, wy] = S.turn(st, ix, iy), slow = h.ink > 0 ? 0.5 : 1; h.ink = Math.max(0, (h.ink || 0) - dt); h.vx += wx * 880 * slow * dt; h.vy += wy * 880 * slow * dt; const f = Math.exp(-dt * (go ? 3.6 : 3)); h.vx *= f; h.vy *= f;
      // the ship on her way down pulls them along a little
      const D = S.down(st); if (st.roll > 0.5) { h.vx += D[0] * 240 * dt; h.vy += D[1] * 240 * dt; }
      h.x += h.vx * dt; h.y += h.vy * dt; if (st.stage === 'out') { h.x = Math.max(60, h.x); h.y = clamp(h.y, 1700, 2560); if (h.x > 470 && (h.y < 2214 || h.y > 2386) && h.x < 640) h.y = clamp(h.y, 2215, 2385); }
      if (!end && !(st.bubble && st.bubble.k === k)) S.push(st, h, S.R); if (st.stage !== 'out') h.x = Math.max(h.x, 640);
      const u = st.puffer; if (k < 2 && u.st === 'sleep') { const dx = h.x - u.x, dy = h.y - u.y, d = Math.hypot(dx, dy) || 1; if (d < u.r + 12) { h.x = u.x + dx / d * (u.r + 12); h.y = u.y + dy / d * (u.r + 12); h.vx += dx / d * 160; h.vy += dy / d * 160; if (!(u.squish > 0.3)) Sfx.play('wrBoing'); u.squish = 0.6; } }
      if (st.stage === 'tower' || st.stage === 'lamp') for (const q of st.ink) if (q.k > 0.35 && h.y < q.y + 58 && h.y > q.y - 10) { h.y = q.y + 58; h.vy = Math.max(h.vy, 60); }
      h.kick += dt * (4 + Math.hypot(h.vx, h.vy) * 0.05); const sx = h.vx * Math.cos(st.roll) - h.vy * Math.sin(st.roll), sy = h.vx * Math.sin(st.roll) + h.vy * Math.cos(st.roll); const lean2 = h.stun > 0 ? st.t * 9 : clamp(sx / 236, -1, 1) * 0.72 + (Math.abs(sx) > 40 ? clamp(sy / 236, -1, 1) * 0.5 * Math.sign(sx) : 0); h.a += (lean2 - h.a) * (h.stun > 0 ? 1 : Math.min(1, dt * 7)); if (h.stun <= 0 && Math.abs(h.a) > 4) h.a = 0;
      if (Math.hypot(h.vx, h.vy) > 120 && Math.random() < dt * 7) FX.bubbles && FX.bubbles(h.x, h.y - 10, 1);
      p.x = h.x - PW / 2; p.y = h.y - PH / 2; p.vx = p.vy = 0; p.grounded = false; if (k === 0) p.pendAct = 0;
    });
    // one of them a long way behind: a bubble brings them along, straight through the walls
    const [a, b] = st.h, d = Math.hypot(a.x - b.x, a.y - b.y); st.apart = d > (st.stage === 'chase' ? 640 : 900) && !end ? st.apart + dt : 0;
    if (st.bubble) { const q = st.bubble, h = st.h[q.k], o = st.h[1 - q.k]; q.t += dt; const dx = o.x - h.x, dy = o.y - 40 - h.y, e = Math.hypot(dx, dy) || 1; h.x += dx / e * Math.min(e, 760 * dt); h.y += dy / e * Math.min(e, 760 * dt); h.vx = h.vy = 0; h.stun = 0.1; h.a = 0; if (e < 50) { st.bubble = null; h.stun = 0; FX.bubbles(h.x, h.y, 14); Sfx.play('wrCork'); } }
    else if (st.apart > (st.stage === 'chase' ? 0.8 : 2.5)) { const pl = S.plan(st), da = Math.hypot(a.x - (pl.pip.x || 0), a.y - (pl.pip.y || 0)), db = Math.hypot(b.x - (pl.bo.x || 0), b.y - (pl.bo.y || 0)); st.bubble = { k: da > db ? 0 : 1, t: 0 }; st.apart = 0; if (st.claw.on) S.drop(st); }
  },
  bonk(st, k, dx, dy, word) {
    const h = st.h[k]; if (h.stun > 0 || h.safe > st.t || st.stage === 'finale') return; const d = Math.hypot(dx, dy) || 1; h.vx = dx / d * 300; h.vy = dy / d * 300 - 40; h.stun = 0.75; h.safe = st.t + 2; st.bonks++; hitStop(0.05); fxShake(0.3); Sfx.play('wrBonk'); FX.hit(h.x, h.y, dx / d, '#fff2c0'); FX.word(word || 'BONK!', h.x, h.y - 34, '#ffd23f', 17); FX.bubbles(h.x, h.y, 12); if (k === 1) WRECK.drop(st);
    if (k === 0) for (const f of st.fish) if (f.st === 'follow') { const a = Math.random() * 6.3; f.st = 'free'; f.t = 1.1; f.vx = Math.cos(a) * 260; f.vy = Math.sin(a) * 260; }
  },

  // ---------- how the ship lies
  lean(st, dt) {
    const s = st.stage, t = st.t, sn = st.sn; let to = Math.sin(t * 0.62) * 0.022; if (s === 'gun') to = Math.sin(st.stT * 0.92) * 0.185; else if (st.lurch > 0) { st.lurch -= dt; to = st.lurchTo * Math.min(1, st.lurch); }
    if (s === 'chase') { const u = sn.s; to = u < 400 ? 0.16 + 0.05 * Math.sin(t * 2) : u < 660 ? -0.3 : u < 960 ? 0.62 : 1.38 + Math.sin(t * 1.7) * 0.05; if (to > st.big + 0.3) { Sfx.play('wrGroan', to > 1 ? 1.4 : 1); fxShake(0.35); } st.big = Math.max(st.big || 0, to); }
    if (s === 'tug') to = 0.05; if (s === 'tower' || s === 'lamp') to = 0.04 + Math.sin(t * 0.5) * 0.012; if (s === 'finale') to = 0.03 * Math.max(0, 1 - st.stT / 3) - 0.02;
    const stiff = s === 'tug' ? 9 : s === 'chase' ? 3.2 : 5; st.rollV += ((to - st.roll) * stiff - st.rollV * (s === 'tug' ? 2.2 : 3.4)) * dt; st.roll += st.rollV * dt; Cam.roll = Math.abs(st.roll) < 0.0005 ? 0 : st.roll;
    if (s === 'gun' && Math.abs(Math.sin(st.stT * 0.92)) > 0.995 && !(st.creak > t)) { st.creak = t + 1.5; Sfx.play('wrGroan', 1.2); }
  },

  // ---------- light: Glimmer, the flash and the lamps
  shine(st, dt) {
    const S = WRECK, h = st.h[0], l = st.light, D = S.down(st), n = S.pack(st); st.cool = Math.max(0, st.cool - dt); st.flash = Math.max(0, st.flash - dt * 1.25); st.dot = clamp(st.dot + (st.glim ? -dt : st.stage === 'theft' ? 0 : dt), 0, 1);
    const side = h.face, ux = -D[0], uy = -D[1], rx = D[1], ry = -D[0], gx = h.x + rx * side * 26 + ux * (24 + Math.sin(st.t * 3) * 4), gy = h.y + ry * side * 26 + uy * (24 + Math.sin(st.t * 3) * 4); if (st.glim) { l.x += (gx - l.x) * Math.min(1, dt * 9); l.y += (gy - l.y) * Math.min(1, dt * 9); } else if (st.dot > 0) { l.x += (gx - l.x) * Math.min(1, dt * 7); l.y += (gy - l.y) * Math.min(1, dt * 7); }
    const want = st.stage === 'finale' ? 300 : st.glim ? 172 + Math.min(110, n * 4.2) : st.dot > 0 ? 118 + Math.min(130, n * 4.6) : 0; l.r += (want - l.r) * Math.min(1, dt * (want < l.r ? 5 : 2.4));
    const p = G.players[0]; if (SEA.pressed(p) && st.stage !== 'finale') { if (st.cool <= 0 && h.stun <= 0 && (st.glim || st.dot >= 1)) S.flashNow(st); else Sfx.play('wrFizz'); }
    for (const m of st.lamps) m.k += ((m.on ? 1 : 0) - m.k) * Math.min(1, dt * 5);
    for (const q of st.ink) { if (q.going) { q.k = Math.max(0, q.k - dt * 1.7); q.t += dt; } }
    for (const q of st.puffs) { q.t += dt; q.x += q.vx * dt; q.y += q.vy * dt; q.vx *= Math.exp(-dt * 2); q.vy *= Math.exp(-dt * 2); q.k = q.going ? Math.max(0, q.k - dt * 2.4) : q.t > 5 ? Math.max(0, q.k - dt * 0.5) : Math.min(1, q.k + dt * 3); if (!q.going && q.k > 0.5) for (const h2 of st.h) if (Math.hypot(h2.x - q.x, h2.y - q.y) < 52) h2.ink = 0.25; } st.puffs = st.puffs.filter(q => q.k > 0 || q.t < 0.5);
    // the puffer fish: asleep in the door, then a balloon let go
    const u = st.puffer; u.t += dt; u.squish = Math.max(0, (u.squish || 0) - dt); if (u.st === 'wake' && u.t > 0.5) { u.st = 'fly'; u.t = 0; u.vx = 260; u.vy = -120; u.a = 0; Sfx.play('wrPuff'); FX.bubbles(u.x, u.y, 26); } if (u.st === 'fly') { u.a += dt * 7; u.r = Math.max(20, 82 - u.t * 34); u.vx = 380 * Math.cos(u.a * 0.8) + 170; u.vy = 330 * Math.sin(u.a * 1.3); u.x = clamp(u.x + u.vx * dt, 2250, 3300); u.y = clamp(u.y + u.vy * dt, 2100, 2440); if (Math.random() < dt * 40) FX.bubbles(u.x, u.y, 1); if (u.t > 2.2) { u.st = 'small'; u.t = 0; } } if (u.st === 'small') { u.x += (3200 + Math.sin(st.t * 0.4) * 60 - u.x) * dt * 0.5; u.y += (2130 + Math.sin(st.t) * 10 - u.y) * dt * 0.8; }
    // the gun's fuse
    const g = st.gun; if (g.fuse > 0) { g.fuse -= dt; if (Math.random() < dt * 40) FX.sparks(S.fuse[0], S.fuse[1] - 10 + (1 - g.fuse) * 8, 1, '#ffd23f'); if (g.fuse <= 0) S.boom(st); } g.kick = Math.max(0, g.kick - dt);
  },
  // would a flash from here do this job? (the button shows only where it works)
  inFlash(st, why) {
    const S = WRECK, l = st.light, h = st.h[0], near = (x, y, r) => Math.min(Math.hypot(x - l.x, y - l.y), Math.hypot(x - h.x, y - h.y)) < r - 8, room = S.roomAt(h.x, h.y), sn = st.sn;
    switch (why) {
      case 'lamp': return st.lamps.some(m => !m.on && m.room === room && near(m.x, m.y, 190));
      case 'arm': return st.arms.some(a => a.st !== 'in' && a.st !== 'ouch' && near(a.hx, a.hy, 235));
      case 'puffer': return near(st.puffer.x, st.puffer.y, 260);
      case 'fuse': return near(...S.fuse, 210);
      case 'candles': return near(S.chand[0], S.chandY(st), 250);
      case 'ink': return st.ink.some(q => !q.going && near(q.x, q.y, 250)) || st.puffs.some(q => !q.going && near(q.x, q.y, 220));
      case 'dazzle': return near(sn.x, sn.y, 280);
      case 'lens': return near(...S.lens, 120);
    }
    return false;
  },
  flashNow(st) {
    const S = WRECK, l = st.light, room = S.roomAt(st.h[0].x, st.h[0].y), near = (x, y, r) => Math.hypot(x - l.x, y - l.y) < r || Math.hypot(x - st.h[0].x, y - st.h[0].y) < r, dot = !st.glim; st.flash = 1; st.cool = 0.85; Sfx.play('wrFlash'); Lumen.flash && Lumen.flash(dot ? '#bfe8ff' : '#ffe9a8', 0.2); FX.ring(l.x, l.y, 190, dot ? '#bff0ff' : '#ffe9a0'); FX.glint(l.x, l.y, '#ffffff', 16); let hit = false;
    for (const m of st.lamps) if (!m.on && m.room === room && near(m.x, m.y, 190) && st.stage !== 'theft') { m.on = true; m.t = st.t; st.litOnce.add(m.i); Sfx.play('wrLamp'); FX.sparks(m.x, m.y - 6, 8, '#ffd23f'); hit = true; }
    for (const a of st.arms) if (a.st !== 'in' && a.st !== 'ouch' && near(a.hx, a.hy, 235)) { S.ouch(st, a); hit = true; }
    const u = st.puffer; if (u.st === 'sleep' && near(u.x, u.y, 260)) { u.st = 'wake'; u.t = 0; Sfx.play('wrOuch'); hit = true; }
    if (st.gun.ball && !st.gun.done && st.gun.fuse <= 0 && near(S.fuse[0], S.fuse[1], 210)) { st.gun.fuse = 1.25; Sfx.play('wrFuse'); hit = true; }
    const c = st.chand; if (st.stage === 'lift' && c.lit < c.tier && near(S.chand[0], S.chandY(st), 250)) { c.lit++; Sfx.play('wrLamp'); Sfx.play('wrRoom', 1 + c.lit * 0.2); const y = S.chandY(st); for (let i = 0; i < 6; i++) FX.sparks(S.chand[0] + (i - 2.5) * 40, y - 30, 3, '#ffd23f'); hit = true; }
    for (const q of st.ink) if (!q.going && near(q.x, q.y, 250)) { q.going = true; Sfx.play('wrClear'); FX.bubbles(q.x, q.y, 20); hit = true; } for (const q of st.puffs) if (!q.going && near(q.x, q.y, 220)) { q.going = true; Sfx.play('wrClear'); hit = true; }
    const sn = st.sn; if ((st.stage === 'chase' || st.stage === 'tug') && near(sn.x, sn.y, 280) && sn.b.length) { if (sn.b.length === 1 && st.stage === 'tug') { st.tug = Math.min(1, st.tug + 0.14); sn.daz = 1; } else if (sn.imm <= 0) { sn.daz = 1.9; sn.imm = 3.1; Sfx.play('wrDazzle'); FX.word('EEK!', sn.x, sn.y - 90, '#d8b8ff', 20); hitStop(0.05); } hit = true; }
    if (st.stage === 'lamp' && st.lens.k >= 1 && st.lens.fill >= 1 && near(S.lens[0], S.lens[1], 120)) S.lightUp(st);
    void hit;
  },

  // ---------- Bo's claw
  drop(st) { const c = st.claw; if (!c.on) return; if (c.on.q && c.on.q.held) { c.on.q.held = false; c.on.q.wait = false; } c.on = null; },
  claws(st, dt) {
    const S = WRECK, c = st.claw, b = st.h[1], p = G.players[1], D = S.down(st); c.t += dt; c.miss = Math.max(0, c.miss - dt); c.busy = Math.max(0, c.busy - dt); c.snap = Math.max(0, (c.snap || 0) - dt * 4);
    const caught = st.arms.find(a => a.st === 'bo');
    if (SEA.pressed(p) && st.stage !== 'finale') {
      const g = S.can(st); if (b.stun > 0 || caught) Sfx.play('wrMiss'); else if (!g) { c.miss = 0.25; c.snap = 1; Sfx.play('wrMiss'); } else {
        c.snap = 1; c.x = b.x + (g.x - b.x) * 0.8; c.y = b.y + (g.y - b.y) * 0.8; Sfx.play('wrClaw');
        if (g.kind === 'jar') S.pop(st, g.q); else if (g.kind === 'arm') { c.busy = 0.25; FX.word('tickle!', g.x, g.y - 20, '#bfe8ff', 14); S.ouch(st, g.q); } else if (g.kind === 'bundle') S.snatch(st, g.q, g.x, g.y); else { c.on = g; c.t = 0; if (g.kind === 'ball') { g.q.held = true; g.q.wait = false; } }
      }
    }
    const o = c.on;
    if (o) {
      const hold = p.input.act || (cpuOn(1) && c.t < 0.05), D2 = Math.hypot(b.x - o.x, b.y - o.y);
      if (!hold || b.stun > 0 || caught || (o.kind !== 'ball' && D2 > S.reach + 90)) { S.drop(st); }
      else if (o.kind === 'ball') { const q = o.q, tx = b.x + b.face * 34, ty = b.y + 16, dx = tx - q.x, dy = ty - q.y; q.vx = dx * 8 + b.vx * 0.4; q.vy = dy * 8 + b.vy * 0.4; q.x += q.vx * dt; q.y += q.vy * dt; o.x = q.x; o.y = q.y; b.vx *= 1 - dt * 0.9; b.vy *= 1 - dt * 0.9; if (Math.hypot(q.x - S.mouth[0], q.y - S.mouth[1]) < 58 && !st.gun.ball) { st.gun.ball = true; q.gone = true; c.on = null; st.gun.kick = 0.3; Sfx.play('wrClunk'); FX.word('LOADED!', S.mouth[0] + 40, S.mouth[1] - 50, '#ffd23f', 17); fxShake(0.12); } }
      else {
        const tick = rate => { c.tick = (c.tick || 0) + dt; if (c.tick > rate) { c.tick = 0; return true; } return false; };
        if (o.kind === 'pile') { st.pile.k += dt * (0.55 + (b.vx < -30 ? 0.5 : 0)); if (tick(0.16)) Sfx.play('wrHeave', 1 + st.pile.k * 0.6); if (st.pile.k >= 1) S.tumble(st); }
        if (o.kind === 'winch') { st.winch.k = Math.min(1, st.winch.k + dt * 0.24); st.winch.open = st.winch.k; if (tick(0.13)) Sfx.play('wrClick', 1 + st.winch.k * 0.5); if (st.winch.k >= 1) { c.on = null; Sfx.play('wrClunk'); FX.word('OPEN!', 3150, 2090, '#ffd23f', 18); fxShake(0.2); Cam.kick(0, 6); } }
        if (o.kind === 'windlass') { const q = st.chand, top = (q.lit + 1) / 3; if (q.k < top) { q.k = Math.min(top, q.k + dt * 0.135); if (tick(0.13)) Sfx.play('wrClick', 0.8 + q.k * 0.7); if (q.k >= top) { q.tier = q.lit + 1; Sfx.play('wrClunk'); q.sway = 0.05; } } }
        if (o.kind === 'glim') { const q = S.bundle(st, 0); o.x = q[0]; o.y = q[1]; st.tug += dt * (0.24 + (b.vx < -20 ? 0.1 : 0)); if (tick(0.15)) Sfx.play('wrHeave', 1.2 + st.tug); if (st.tug >= 1) S.pull(st); }
        if (o.kind === 'grate') { o.q.k += dt * 0.95; if (tick(0.12)) Sfx.play('wrClick', 1 + o.q.k); if (o.q.k >= 1) { o.q.k = 1; c.on = null; Sfx.play('wrClunk'); fxShake(0.12); } }
        if (o.kind === 'crank') { st.lens.k = Math.min(1, st.lens.k + dt * 0.28); if (tick(0.13)) Sfx.play('wrClick', 0.9 + st.lens.k * 0.8); if (st.lens.k >= 1) { c.on = null; Sfx.play('wrClunk'); FX.glint(S.lens[0], S.lens[1], '#ffffff', 20); } }
      }
    }
    if (st.stage === 'tug' && !o && st.sn.b.length === 1) st.tug = Math.max(0, st.tug - dt * 0.1); if (!st.pile.gone && !(o && o.kind === 'pile')) st.pile.k = Math.max(0, st.pile.k - dt * 0.3);
    // where the claw is: on its thing, or floating ahead of Bo
    const rx = D[1], ry = -D[0], gx = c.on ? c.on.x : b.x + rx * b.face * 36 + D[0] * 6, gy = c.on ? c.on.y : b.y + ry * b.face * 36 + D[1] * 6, k = Math.min(1, dt * (c.on ? 22 : 9)); c.x += (gx - c.x) * k; c.y += (gy - c.y) * k;
  },
  pop(st, j) { j.open = true; j.t = 0; st.wow = 0.6; Sfx.play('wrCork'); FX.bubbles(j.x, j.y - 20, 16); FX.ring(j.x, j.y - 14, 60, '#ffe9a0'); FX.word(j.n === 3 ? 'POP!' : 'PLIP!', j.x, j.y - 46, '#ffe08a', 17); hitStop(0.04); for (const f of st.fish) if (f.st === 'jar' && f.jar === j.i) { const a = -1.57 + (Math.random() - 0.5) * 1.6; f.st = 'free'; f.t = 0.7; f.x = j.x; f.y = j.y - 20; f.vx = Math.cos(a) * 220; f.vy = Math.sin(a) * 220; st.got++; } },
  tumble(st) { const S = WRECK, P = S.pile; st.pile.gone = true; st.claw.on = null; Sfx.play('wrTumble'); fxShake(0.45); hitStop(0.06); FX.word('RUMBLE!', P[0] + 40, 2230, '#ffd23f', 20); FX.dust(P[0] + 60, 2470, 16); for (let i = 0; i < 8; i++) st.loose.push({ k: 'crate', x: P[0] + 32 + (i % 2) * 66, y: 2450 - Math.floor(i / 2) * 104, r: 30, room: 'hold', vx: -40 - Math.random() * 130, vy: 0, rot: 0, i: 40 + i, heavy: true }); st.lurch = 3.2; st.lurchTo = -0.17; Sfx.play('wrGroan'); for (const q of st.loose) if (q.k === 'barrel') q.wait = false; },
  boom(st) {
    const S = WRECK, g = st.gun; g.done = true; g.kick = 1; g.fuse = 0; Sfx.play('wrBoom'); fxShake(0.7); hitStop(0.12); Cam.punch(0.1); Cam.kick(16, 0); Lumen.flash && Lumen.flash('#ffd890', 0.7); FX.boom(1950, 1780, 1.6); FX.word('BOOM!', 2060, 1730, '#ffd23f', 34); FX.bubbles(S.mouth[0], S.mouth[1], 40); FX.shards(1950, 1780, 26, ['#8a5a35', '#b5793f', '#5e3a26'], 420); FX.dust(1950, 1860, 14);
    for (const h of st.h) { const d = Math.hypot(h.x - S.mouth[0], h.y - S.mouth[1]); if (d < 420) h.vx += 300 * (1 - d / 420) * (h.x < 2100 ? -0.2 : 1); }
  },
  snatch(st, b, x, y) { const sn = st.sn; sn.b.splice(sn.b.indexOf(b), 1); st.claw.busy = 0.5; sn.daz = Math.min(sn.daz, 0.3); Sfx.play('wrSnatch'); hitStop(0.06); fxShake(0.18); FX.word('GOT THEM!', x, y - 26, '#ffe08a', 17); FX.ring(x, y, 80, '#ffe9a0'); FX.glint(x, y, '#ffffff', 16); for (const f of st.fish) if (f.st === 'snaf' && f.b === b.id) { const a = Math.random() * 6.3; f.st = 'free'; f.t = 0.5; f.vx = Math.cos(a) * 200; f.vy = Math.sin(a) * 200; } },
  pull(st) { const sn = st.sn, q = WRECK.bundle(st, 0); sn.b.length = 0; st.claw.on = null; st.glim = true; st.light.x = q[0]; st.light.y = q[1]; sn.st = 'away'; sn.t = 0; Sfx.play('wrCork'); Sfx.play('wrSnatch'); fxShake(0.6); hitStop(0.12); FX.word('POP!', q[0], q[1] - 40, '#ffe08a', 34); FX.bubbles(q[0], q[1], 40); FX.ring(q[0], q[1], 150, '#ffe9a0'); st.h[1].vx = -420; st.wow = 1.5; for (const f of st.fish) if (f.st === 'snaf') { f.st = 'free'; f.t = 0.6; f.vx = -200 + Math.random() * 100; f.vy = (Math.random() - 0.5) * 300; } },

  // ---------- the arms in the galley (and later his shy ones in the tower)
  ouch(st, a) { if (a.held) { a.held.st = 'free'; a.held.t = 0.4; a.held = null; } a.st = 'ouch'; a.t = 0; Sfx.play('wrOuch'); FX.word('YIPE!', a.hx, a.hy - 24, '#d8b8ff', 16); FX.sparks(a.hx, a.hy, 6, '#ffe9a0'); },
  armsStep(st, dt) {
    const S = WRECK, on = st.stage === 'galley' && S.roomAt(st.h[0].x, st.h[0].y) === 'galley' && st.stT > 1.5, busy = st.arms.filter(a => a.st !== 'in').length, w = st.claw.on && st.claw.on.kind === 'winch';
    for (const a of st.arms) {
      a.t += dt; const to = (x, y, v) => { const dx = x - a.hx, dy = y - a.hy, d = Math.hypot(dx, dy) || 1, m = Math.min(d, v * dt); a.hx += dx / d * m; a.hy += dy / d * m; return d; };
      if (a.st === 'in') { a.hx = a.x; a.hy = a.y; if (!on) { a.t = Math.min(a.t, 1.5); continue; } if (a.t > 4 + (a.n || 0) * 0.4 && busy < (w ? 2 : 1) && Math.hypot(a.x - st.light.x, a.y - st.light.y) < 620) { a.st = 'warn'; a.t = 0; a.n = (a.n || 0) + 1; Sfx.play('wrRattle'); } }
      else if (a.st === 'warn') { if (a.t > 0.85) { a.st = 'reach'; a.t = 0; a.forBo = w && !st.arms.some(q => q !== a && (q.forBo || q.st === 'bo')) && a.n % 2 === 0; Sfx.play('wrSneak'); } }
      else if (a.st === 'reach') {
        if (a.forBo) { const b = st.h[1]; if (to(b.x - 6, b.y + 14, 170) < 20) { a.st = 'bo'; a.t = 0; st.claw.on && S.drop(st); Sfx.play('wrPinch'); FX.word('HEY!', b.x, b.y - 34, '#9fd0ff', 17); } }
        else { let f = a.prey; if (!f || f.st !== 'follow') { f = null; let bd = 1e9; for (const q of st.fish) if (q.st === 'follow') { const d = Math.hypot(q.x - a.hx, q.y - a.hy); if (d < bd) { bd = d; f = q; } } a.prey = f; } if (f && to(f.x, f.y, 205) < 22) { a.st = 'hold'; a.t = 0; a.held = f; f.st = 'arm'; Sfx.play('wrPinch'); } }
        if (a.t > 4.5) { a.st = 'back'; a.t = 0; }
      } else if (a.st === 'hold') { const d = to(a.x, a.y, 105); a.held.x = a.hx; a.held.y = a.hy; if (d < 14) { const f = a.held; a.held = null; f.st = 'gone'; a.st = 'in'; a.t = 0; Sfx.play('wrGone'); FX.word('gulp', a.x, a.y - 20, '#c9a8ff', 14); } }
      else if (a.st === 'bo') { const b = st.h[1]; a.hx = b.x; a.hy = b.y + 14; const dx = a.x - b.x, dy = a.y - b.y, d = Math.hypot(dx, dy) || 1; b.vx += dx / d * 260 * dt; b.vy += dy / d * 260 * dt; if (a.t > 3) { a.st = 'back'; a.t = 0; } }
      else if (a.st === 'ouch') { if (to(a.x, a.y, 620) < 14) { a.st = 'in'; a.t = 0; } } else if (a.st === 'back') { if (to(a.x, a.y, 260) < 14) { a.st = 'in'; a.t = 0; } }
      if (a.st !== 'reach') a.forBo = false; if (!on && (a.st === 'reach' || a.st === 'warn' || a.st === 'bo')) { a.st = 'back'; a.t = 0; }
    }
  },

  // ---------- what rolls about
  looseStep(st, dt) {
    const S = WRECK, D = S.down(st), L = st.loose;
    for (const q of L) {
      if (q.wait || q.held || q.gone) continue; const r = S.rooms[q.room], g = q.rail ? 950 : 640; if (!q.rail) { q.vx += D[0] * g * dt; q.vy += D[1] * g * dt; q.vx *= Math.exp(-dt * 0.55); q.vy *= Math.exp(-dt * 0.9); } else { q.vx += D[0] * g * dt; q.vx *= Math.exp(-dt * 0.35); q.vy = 0; }
      if (q.heavy && Math.abs(st.roll) < 0.4) q.vx *= Math.exp(-dt * 2.2); q.x += q.vx * dt; q.y += q.vy * dt; const lim = q.rail ? [2440, r[1], 3480, r[3]] : q.free ? [1980, r[1], 3900, r[3]] : r; let knock = 0;
      if (q.x < lim[0] + q.r) { knock = -q.vx; q.x = lim[0] + q.r; q.vx = Math.abs(q.vx) * 0.3; } if (q.x > lim[2] - q.r) { knock = q.vx; q.x = lim[2] - q.r; q.vx = -Math.abs(q.vx) * 0.3; } if (q.y > lim[3] - q.r) { knock = Math.max(knock, q.vy); q.y = lim[3] - q.r; q.vy = -Math.abs(q.vy) * 0.25; q.ground = true; } else q.ground = false; if (q.y < lim[1] + q.r) { q.y = lim[1] + q.r; q.vy = Math.abs(q.vy) * 0.25; }
      q.rot += q.vx / q.r * dt; if (knock > 90 && Cam.see(q.x, q.y, 60)) { if (q.rail) { Sfx.play('wrClunk'); fxShake(0.12); FX.dust(q.x + Math.sign(q.vx) * -q.r, q.y + q.r, 4); } else if (!(q.snd > st.t)) { q.snd = st.t + 0.5; Sfx.play('wrHeave', 0.9); } }
      for (const o of L) { if (o === q || o.gone || o.room !== q.room || o.held || q.rail && !o.rail) continue; const dx = q.x - o.x, dy = q.y - o.y, m = q.r + o.r, d = Math.hypot(dx, dy) || 1; if (d < m) { const k = (m - d) / d * 0.5; q.x += dx * k; if (!q.rail) q.y += dy * k; if (o.wait) { if (Math.abs(q.vx) > 60) o.wait = false; } const rel = q.vx - o.vx; q.vx -= rel * 0.5; if (!o.wait) o.vx += rel * 0.5; } }
      const v = Math.hypot(q.vx, q.vy); if (v > 75 && q.k !== 'ball') st.h.forEach((h, k) => { const dx = h.x - q.x, dy = h.y - q.y; if (Math.hypot(dx, dy) < q.r + 13) S.bonk(st, k, dx + q.vx * 0.2, dy - 20, q.k === 'cannon' ? 'CLANG!' : 'BONK!'); });
      if (q.free && (q.x < st.h[0].x - 900 || q.x > 3860) && D[0] > 0.8) q.gone = true;
    }
    st.loose = L.filter(q => !(q.gone && q.k !== 'ball'));
    // the furniture on its way down past them
    if (st.stage === 'chase' && st.sn.s > 380) { st.fall = (st.fall || 0) - dt; if (st.fall <= 0 && L.length < 40) { st.fall = D[0] > 0.8 ? 0.5 : 0.95; const back = Math.min(st.h[0].x, st.h[1].x), kinds = ['chair', 'trunk', 'books', 'drum', 'globe', 'pillow', 'boot', 'teapot'], k = kinds[Math.floor(Math.random() * kinds.length)], up = D[0] > 0.5; st.loose.push({ k, x: up ? Math.max(2000, back - 430) : clamp(back + 260 + Math.random() * 260, 2000, 3860), y: up ? 1040 + Math.random() * 380 : 1010, r: { chair: 26, trunk: 30, books: 18, drum: 28, globe: 26, pillow: 22, boot: 15, teapot: 16 }[k], room: 'lib', free: true, vx: up ? 120 : 0, vy: 30, rot: Math.random() * 6, i: 100 + st.loose.length }); } }
  },
  // ---------- the glow fish
  school(st, dt) {
    const h = st.h[0], l = st.light, S = WRECK, L = st.fish.filter(f => f.st === 'follow'); L.forEach((f, i) => { f.rank = i; });
    for (const j of st.jars) if (j.open) j.t += dt;
    for (const f of st.fish) {
      f.a += dt * (6 + Math.hypot(f.vx, f.vy) * 0.05); let tx, ty, k = 26, d = 6.4;
      if (f.st === 'jar' || f.st === 'gone' || f.st === 'arm') { if (f.st === 'jar') { const j = st.jars[f.jar]; f.x = j.x + Math.sin(st.t * 1.6 + f.i * 2) * 8; f.y = j.y - 12 + Math.cos(st.t * 1.3 + f.i * 1.7) * 7; f.face = Math.cos(st.t * 1.6 + f.i * 2) > 0 ? 1 : -1; } continue; }
      if (f.st === 'free') { f.t -= dt; f.vx *= Math.exp(-dt * 3); f.vy *= Math.exp(-dt * 3); f.x += f.vx * dt; f.y += f.vy * dt; if (f.t <= 0 && (st.glim || st.dot > 0.5)) f.st = 'follow'; continue; }
      if (f.st === 'follow') { const n = f.rank, g = n % 3, j = Math.floor(n / 3), R = 58 + g * 15 + Math.sqrt(j) * 7, a = j * 2.4 + g * 0.8 + st.t * (0.9 + g * 0.2); if (st.stage === 'finale') { const e = n * 0.7 + st.t * 1.6, q = 60 + (n % 4) * 26; tx = S.lens[0] + Math.cos(e) * q; ty = S.lens[1] + Math.sin(e) * q * 0.7; } else if (st.stage === 'lamp' && st.lens.k > 0.2 && Math.hypot(h.x - S.lens[0], h.y - S.lens[1]) < 100) { tx = S.lens[0] + Math.cos(a * 2) * (14 + n % 5 * 6); ty = S.lens[1] + Math.sin(a * 2) * (18 + n % 4 * 8); k = 40; } else { tx = l.x * 0.35 + h.x * 0.65 - h.vx * 0.16 + Math.cos(a) * R; ty = l.y * 0.35 + h.y * 0.65 - h.vy * 0.16 + Math.sin(a) * R * 0.8; } }
      else if (f.st === 'snaf') { const i = st.sn.b.findIndex(b => b.id === f.b); if (i < 0) { f.st = 'free'; f.t = 0.5; continue; } const q = S.bundle(st, i), a = f.i * 2.1 + st.t * 3; tx = q[0] + Math.cos(a) * 13; ty = q[1] + Math.sin(a) * 13; k = 60; d = 9; } else continue;
      f.vx += ((tx - f.x) * k - f.vx * d) * dt; f.vy += ((ty - f.y) * k - f.vy * d) * dt; const v = Math.hypot(f.vx, f.vy), m = f.st === 'snaf' ? 700 : 420; if (v > m) { f.vx *= m / v; f.vy *= m / v; } f.x += f.vx * dt; f.y += f.vy * dt; if (Math.abs(f.vx) > 14) f.face = f.vx > 0 ? 1 : -1;
    }
  },
  jelliesStep(st, dt) {
    if (st.stage !== 'ball' && st.stage !== 'lift' && st.stage !== 'theft') return; const w = st.chand.glow, S = WRECK;
    for (const j of st.jelly) { const a = st.t * (0.25 + 0.3 * w) + j.i * 1.047, R = 300 + 40 * Math.sin(a * 3), tx = j.bx + (1280 + Math.cos(a) * R - j.bx) * w, ty = j.by + (1390 + Math.sin(a) * R * 0.5 - j.by) * w + Math.sin(st.t * 1.6 + j.i) * 14; j.x += (tx - j.x) * Math.min(1, dt * 1.6); j.y += (ty - j.y) * Math.min(1, dt * 1.6); j.boing = Math.max(0, j.boing - dt * 2); if (st.stage !== 'theft') st.h.forEach(h => { const dx = h.x - j.x, dy = h.y - j.y, d = Math.hypot(dx, dy) || 1; if (d < 42) { h.vx = dx / d * 260; h.vy = dy / d * 260; if (!(j.said > st.t)) { j.said = st.t + 1.2; j.boing = 1; Sfx.play('wrBoing'); FX.word('boing', j.x, j.y - 40, '#ffb8ec', 14); } } }); } void S;
  },

  // ---------- Snaffle
  snaffle(st, dt) {
    const S = WRECK, sn = st.sn; sn.t += dt; sn.daz = Math.max(0, sn.daz - dt); sn.imm = Math.max(0, sn.imm - dt);
    if (st.stage === 'chase') {
      const lead = sn.s - Math.max(S.along(st, 0), S.along(st, 1)); let v = clamp(150 + (250 - lead) * 1.6, 40, 330); if (st.roll > 1 && sn.s < WRECK.trackEnd - 60) v *= 0.78; if (sn.daz > 0) v *= 0.16; if (sn.s < 60) v = 200;
      // a tight squeeze at every door
      for (const x of [2670, 3330]) if (Math.abs(sn.x - x) < 70 && lead < 420) { v *= 0.4; sn.sq = 1; } sn.sq = Math.max(0, sn.sq - dt * 2);
      sn.s = Math.min(S.trackEnd, sn.s + v * dt); const q = S.onTrack(sn.s), da = Math.atan2(Math.sin(q[2] - sn.a), Math.cos(q[2] - sn.a)); sn.x = q[0]; sn.y = q[1]; sn.a += da * Math.min(1, dt * 4);
      sn.ink -= dt * (sn.daz > 0 ? 0 : 1); if (sn.ink <= 0 && lead < 420) { sn.ink = 4.4; Sfx.play('wrInk'); st.puffs.push({ x: sn.x - Math.cos(sn.a) * 60, y: sn.y - Math.sin(sn.a) * 60, vx: -Math.cos(sn.a) * 160, vy: -Math.sin(sn.a) * 160, k: 0.05, t: 0 }); }
    }
    if (sn.st === 'away') { const u = Math.min(1, sn.t / 1.6); if (u < 0.3) { sn.x = 3905 + (4120 - 3905) * u / 0.3; } else { sn.x = 4120; sn.y = 1280 + (250 - 1280) * Math.pow((u - 0.3) / 0.7, 1.4); sn.a = -1.57; } if (Math.random() < dt * 30) FX.bubbles(sn.x, sn.y + 30, 1); if (u >= 1) { sn.st = 'afraid'; sn.x = 4290; sn.y = 286; sn.a = 0; sn.t = 0; } }
  },
  // ---------- what happens next
  story(st, dt) {
    const S = WRECK, s = st.stage, [a, b] = st.h, room = k => S.roomAt(st.h[k].x, st.h[k].y), both = r => room(0) === r && room(1) === r;
    if (s === 'out') { if (st.stT > 0.35 && !st.dark1) { const n = Math.floor((st.stT - 0.35) / 0.34); if (n > (st.snuffed || 0) && n <= 6) { st.snuffed = n; Sfx.play('wrSnuff', 0.8 + n * 0.12); } if (n > 6) st.dark1 = true; } if (a.x > 690 && b.x > 660) { S.go(st, 'hold'); HUD.chapter('The Hold', 'Something lives in here'); } }
    else if (s === 'hold') { if (st.pile.gone && !st.lurched && Math.max(a.x, b.x) > 1700) { st.lurched = true; st.lurch = 2.6; st.lurchTo = 0.16; Sfx.play('wrGroan'); } if (Math.min(a.x, b.x) > 2230) { S.go(st, 'galley'); HUD.chapter('The Galley', 'Mind your fish'); } }
    else if (s === 'galley') { if (a.y < 1990 && b.y < 1990) { S.go(st, 'gun'); HUD.chapter('The Gun Deck', 'She is rolling'); } }
    else if (s === 'gun') { if (st.gun.done && a.x < 1900 && b.x < 1900) { S.go(st, 'ball'); HUD.chapter('The Ballroom'); } }
    else if (s === 'ball') { if (Math.min(a.x, b.x) < 1780 && both('ball')) S.go(st, 'lift'); }
    else if (s === 'lift') {
      const c = st.chand; c.sway *= Math.exp(-dt * 0.7); c.glow += ((c.lit / 3) - c.glow) * Math.min(1, dt * 1.5); if (c.lit > 0) { st.wz = (st.wz || 0) - dt; if (st.wz <= 0) { st.wz = 0.42; st.wn = (st.wn || 0) + 1; if (c.lit >= 2) Sfx.play('wrWaltz', st.wn); } }
      if (c.lit >= 3) { st.calm = (st.calm || 0) + dt; if (st.calm > 3) { S.go(st, 'theft'); Sfx.play('wrEyes'); fxShake(0.5); st.claw.on = null; } }
    } else if (s === 'theft') S.theft(st, dt);
    else if (s === 'chase') { if (st.sn.s >= S.trackEnd - 2 && Math.min(a.x, b.x) > 3440) { S.go(st, 'tug'); st.sn.st = 'stuck'; st.sn.a = 0; Sfx.play('wrCrash'); fxShake(0.8); hitStop(0.16); Cam.punch(0.12); Lumen.flash && Lumen.flash('#c8e8ff', 0.5); for (const h of st.h) { h.vx += 160; h.stun = 0.35; } FX.dust(3700, 1450, 24); FX.bubbles(3650, 1300, 60); for (const q of st.loose) if (q.free) q.heavy = true; } }
    else if (s === 'tug') { if (st.sn.st === 'afraid' || st.sn.st === 'away' && st.sn.t > 1.2) { S.go(st, 'tower'); HUD.chapter('The Lamp Tower'); } }
    else if (s === 'tower') { if (both('lamp')) { S.go(st, 'lamp'); Sfx.play('wrSad'); } }
    else if (s === 'lamp') { const l = st.lens, d = Math.hypot(a.x - S.lens[0], a.y - S.lens[1]); l.fill = clamp(l.fill + (l.k >= 1 && d < 96 ? dt * 0.8 : -dt * 0.4), 0, 1); if (!(st.sob > st.t)) { st.sob = st.t + 2.6; Sfx.play('wrSad'); } }
    else if (s === 'finale') S.finale(st, dt);
  },
  theft(st, dt) {
    const S = WRECK, t = st.stT, sn = st.sn, c = st.chand; sn.st = t < 5 ? 'loom' : sn.st; sn.eye = clamp((t - 0.7) * 1.6, 0, 1); if (t < 0.8) for (const h of st.h) h.vx *= 0.98;
    // the lamps go one by one, then the candles, then the fish, then Glimmer
    if (t > 1.9) { const n = Math.floor((t - 1.9) / 0.13), on = st.lamps.filter(m => m.on); if (n > (st.sn1 || 0) && on.length) { st.sn1 = n; const m = on[on.length - 1]; m.on = false; Sfx.play('wrSnuff', 0.8 + (n % 5) * 0.1); } }
    if (t > 2.4 && c.lit > 3 - Math.floor((t - 2.1) / 0.32) && c.lit > 0) { c.lit--; Sfx.play('wrSnuff', 1.4); fxShake(0.15); } c.glow += ((c.lit / 3) - c.glow) * Math.min(1, dt * 7);
    if (t > 3 && !sn.b.length) { const L = st.fish.filter(f => f.st === 'follow' || f.st === 'free'), n = 5; for (let i = 0; i < n; i++) sn.b.push({ id: i }); L.forEach((f, i) => { f.st = 'snaf'; f.b = i % n; }); Sfx.play('wrSneak'); Sfx.play('wrPinch'); }
    if (t > 3.8 && st.glim) { st.glim = false; sn.b.push({ id: 9, glim: true }); st.dark2 = true; Sfx.play('wrGone'); Sfx.play('wrLaugh'); FX.word('YOINK!', st.light.x, st.light.y - 20, '#d8b8ff', 26); st.light.r = 0; fxShake(0.4); }
    if (t < 4.5) { sn.x = 1280; sn.y = 1420; sn.a = 0; } else if (t < 5.7) { const u = (t - 4.5) / 1.2, e = u * u * (3 - 2 * u); sn.st = 'flee'; sn.x = 1280 + (1950 - 1280) * e; sn.y = 1420 + (1210 - 1420) * e; sn.a = -0.3; } else if (!st.doorOpen) { st.doorOpen = true; sn.st = 'flee'; Sfx.play('wrSmash'); fxShake(0.7); hitStop(0.08); FX.word('CRASH!', 1950, 1150, '#d8b8ff', 28); FX.shards(1950, 1210, 20, ['#8a5a35', '#b5793f'], 380); }
    if (t > 6) { S.go(st, 'chase'); st.big = 0; st.dot = 0.01; HUD.chapter('After him!', 'Dot is all you have left'); }
  },
  lightUp(st) { const S = WRECK; S.go(st, 'finale'); st.lens.on = 0.01; Sfx.play('wrOn'); hitStop(0.14); fxShake(0.9); Lumen.flash && Lumen.flash('#fff0c0', 0.9); FX.ring(S.lens[0], S.lens[1], 420, '#fff2c0'); FX.word('LIGHT!', S.lens[0], S.lens[1] - 90, '#ffe08a', 40); st.saved = S.pack(st); st.claw.on = null; for (const m of st.lamps) if (!m.on) { m.wait = Math.hypot(m.x - 4120, m.y - 226) / 1500; } },
  finale(st, dt) {
    const t = st.stT, S = WRECK, sn = st.sn; st.lens.on = Math.min(1, st.lens.on + dt * 1.4); st.all = clamp((t - 0.5) / 2.6, 0, 1); for (const m of st.lamps) if (!m.on && t > 0.9 + (m.wait || 0)) m.on = true;
    // room after room, from the top down
    const order = ['tower', 'music', 'den', 'bunk', 'lib', 'locker', 'gun', 'ball', 'galley', 'hold']; const n = Math.floor((t - 1) / 0.24); for (let i = 0; i <= n && i < order.length; i++) if (!st.roomsLit[order[i]]) { st.roomsLit[order[i]] = st.t; Sfx.play('wrRoom', 1 + i * 0.1); }
    sn.mood = t > 0.8 ? 'happy' : 'sad'; if (t > 1.4) { sn.x += (4120 - 150 - sn.x) * Math.min(1, dt * 1.5) * 0; sn.y = 286 + Math.sin(t * 5) * 7; }
    if (t > 1.4 && !st.conf) { st.conf = true; confetti(3990, 150); confetti(4250, 150); } if (t > 4.4 && !st.horn) { st.horn = true; Sfx.play('wrHorn'); } if (t > 6.2) levelClear();
  },

  // ---------- the picture: close in, wide for the big moments
  camera(st, dt) {
    const S = WRECK, s = st.stage, [a, b] = st.h, sn = st.sn; let cx = (a.x + b.x) / 2, cy = (a.y + b.y) / 2, w = clamp(Math.max(Math.abs(a.x - b.x) + 420, (Math.abs(a.y - b.y) + 270) * 16 / 9), 740, 1340), inside = true, min = 0.5;
    if (s === 'out') { const u = clamp((st.stT - 2.3) / 1.6, 0, 1), e = u * u * (3 - 2 * u); cx = 2500 + (Math.max(cx, 380) - 2500) * e; cy = 1390 + (cy - 1390) * e; w = 4900 + (880 - 4900) * e; inside = false; min = 0.15; }
    else if (s === 'gun' && st.gun.fuse > 0) { cx = 2120; cy = 1780; w = 760; }
    else if (s === 'lift') { const u = st.chand.glow; cx += (1280 - cx) * (0.35 + 0.45 * u); cy += (S.chandY(st) + 60 - cy) * (0.3 + 0.4 * u); w = Math.max(w, 1000 + 620 * u); }
    else if (s === 'theft') { const u = clamp(st.stT / 1.2, 0, 1); cx = 1280; cy = 1460; w = st.stT > 4.6 ? 1240 : 1620 - 160 * u; if (st.stT > 4.6) { cx = (sn.x + 1400) / 2; cy = 1360; } }
    else if (s === 'chase') { const L = Math.min(sn.s, Math.max(S.along(st, 0), S.along(st, 1)) + 270), q = S.onTrack(L); const x0 = Math.min(a.x, b.x, q[0]), x1 = Math.max(a.x, b.x, q[0]), y0 = Math.min(a.y, b.y, q[1]), y1 = Math.max(a.y, b.y, q[1]); cx = (x0 + x1) / 2; cy = (y0 + y1) / 2; const c = Math.abs(Math.cos(st.roll)), sn2 = Math.abs(Math.sin(st.roll)), bw = (x1 - x0) * c + (y1 - y0) * sn2 + 330, bh = (x1 - x0) * sn2 + (y1 - y0) * c + 250; w = clamp(Math.max(bw, bh * 16 / 9), 820, 1420); inside = false; }
    else if (s === 'tug') { cx = 3700; cy = 1260; w = 900; } else if (s === 'tower') { cx = 4120; cy = Math.min(cy, Math.min(a.y, b.y) + 90) - 20; w = clamp((Math.abs(a.y - b.y) + 330) * 16 / 9, 780, 1300); inside = false; } else if (s === 'lamp') { cx = 4120; cy = 236; w = 740; inside = false; }
    else if (s === 'finale') { const u = clamp((st.stT - 1.1) / 3, 0, 1), e = u * u * (3 - 2 * u); cx = 4120 + (2560 - 4120) * e; cy = 220 + (1400 - 220) * e; w = 700 + (4950 - 700) * e; min = 0.15; inside = false; }
    if (s !== 'out' && s !== 'chase' && s !== 'finale' && !(s === 'gun' && st.gun.fuse > 0)) { // whatever there is to see, both of them stay in the picture
      const x0 = Math.min(a.x, b.x) - 60, x1 = Math.max(a.x, b.x) + 60, y0 = Math.min(a.y, b.y) - 50, y1 = Math.max(a.y, b.y) + 50; w = Math.max(w, Math.min(1900, Math.max(x1 - x0, (y1 - y0) * 16 / 9))); if (x1 - x0 <= w) cx = clamp(cx, x1 - w / 2, x0 + w / 2); if ((y1 - y0) * 16 / 9 <= w) cy = clamp(cy, y1 - w * 9 / 32, y0 + w * 9 / 32); }
    if (inside) { // not far past the walls of the room they are in
      const r1 = S.rooms[S.roomAt(a.x, a.y)], r2 = S.rooms[S.roomAt(b.x, b.y)]; if (r1 && r2) { const x0 = Math.min(r1[0], r2[0]) - 90, x1 = Math.max(r1[2], r2[2]) + 90, y0 = Math.min(r1[1], r2[1]) - 60, y1 = Math.max(r1[3], r2[3]) + 60, h = w * 9 / 16; cx = x1 - x0 > w ? clamp(cx, x0 + w / 2, x1 - w / 2) : (x0 + x1) / 2; cy = y1 - y0 > h ? clamp(cy, y0 + h / 2, y1 - h / 2) : (y0 + y1) / 2; } }
    Cam.shot = { x: cx - w / 2, y: cy - w * 9 / 32, w, h: w * 9 / 16, t: 1, min }; if (st.t < 0.05 || s === 'out' && st.stT < 0.1) { Cam.cx = cx; Cam.cy = cy; Cam._z = W / w; } void dt;
  },
});

MODES.shipwreck = {
  medals: { bronze: 'Light the great lamp', goals: [{ key: 'time', gold: 200, silver: 340 }, { key: 'lights', gold: 0.7, silver: 0.4, more: true, pct: true, word: 'the lights' }] },
  medalValues() { const st = G.mst; return { lights: Math.min(1, ((st.saved || 0) + st.litOnce.size) / (st.fish.length + st.lamps.length)) }; },
  setup(st) { Object.assign(st, WRECK.fresh()); WRECK.camera(st, 0); },
  step(dt) { WRECK.step(G.mst, dt); },
  stats() { const st = G.mst; return `${st.saved || 0} of ${st.fish.length} glow fish, ${st.litOnce.size} of ${st.lamps.length} lamps`; },
  backdrop() { WRECKdraw.backdrop(G.mst); return true; },
  back() { WRECKdraw.back(G.mst); },
  draw() { SEA.veil(true); WRECKdraw.draw(G.mst); },
  drawTop() { SEA.veil(false); WRECKdraw.top(G.mst); },
  hud() { const st = G.mst; SEA.chip('Glow fish', `${WRECK.pack(st)} / ${st.fish.length}`); },
};
