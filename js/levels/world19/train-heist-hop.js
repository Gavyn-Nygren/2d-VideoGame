/* Pip & Bo - 19-1 Train Heist Hop (rebuilt Dec 2026; mode 'heist'): the Ringtail Gang drives off with the town's gold and a
   whole train. Catch it on horseback, run along the roofs to the engine and pull the brake. The gold sack is heavy: whoever
   carries it runs slower and jumps low, so at a wide gap the free one goes first and the sack is tossed across (ACTION).
   1 The chase         two horses beside the train; a fall anywhere on the run and yours boings you back up.
   2 The roofs         the sack sleeps on the caboose with a raccoon. Raccoons steal it: jump on them, or bowl them over with it.
   3 Coyote Canyon     bridge beams and water spouts (the whistle: duck), cows that pop out of hatches, a giraffe for a lift.
   4 The dining car    the tunnel is too low for roofs. Card players, boiling pots, a button only free hands can reach.
   5 Cut loose         they pull the pin: the gap grows while you stand there. Then the fireworks car goes up...
   6 The bridge falls  car after car drops into the canyon behind you.
   7 Ringtail Rex      keep the gold away from him: he jumps for every toss, lands on his face, and then you jump on him. Three times.
   8 The brake         both of you, and a cow on the line.
   The map is the train, which stands still in it: the land slides by behind (land x = x + st.roll). The cars are '%' tiles,
   painted in train-heist-cars.js. Shared with the brain: cars, gaps, wide(), over(), beamIn(), top(). */
'use strict';

const TH = {
  R: 18, F: 22, rail: 728, v: 460, cols: 410, rows: 32,          // roof row, floor row, the rails' y, the land's speed
  run: 0.8, jump: 0.61, g: 1500, reach: 440, catchR: 24, duckH: 15, wide: 4, room: 74, // (room: what the raccoons leave free at both ends of a car, to land on)
  // kind, first column, length. A gap of 2 anyone hops; one of 4 only with empty hands
  cars: [['caboose', 22, 12], ['box', 36, 11], ['stock', 49, 10], ['hay', 63, 11], ['coach', 76, 12], ['mail', 92, 11], ['cows', 105, 12], ['tank', 121, 10], ['box', 133, 12], ['zoo', 149, 8], ['stack', 157, 12], ['coach', 171, 11],
    ['diner', 182, 26], ['baggage', 208, 20], ['mail', 228, 8], ['flat', 238, 12], ['box', 252, 12], ['cows', 266, 11], ['coach', 281, 11], ['tank', 294, 10], ['box', 308, 12], ['timber', 322, 26], ['tender', 349, 8], ['engine', 357, 15]],
  neck: 153.4 * T, hatches: [109.5 * T, 113.5 * T], bales: [[66, 68], [70, 71]], pots: [201.5 * T, 205 * T], button: 215,
  parts: [0, 21, 104, 172, 227, 251, 322.6, 350],
};
const TH_LAND = Land.make(TH.cols, TH.rows, m => {
  const R = TH.R, F = TH.F; m.put(8, 21, '1'); m.put(4, 21, '2');
  for (const [k, x, w] of TH.cars) {
    if (k === 'flat' || k === 'engine') continue;
    if (k === 'caboose') { m.fill(x, F, 3, 1, '%'); m.fill(x + 2, 20, 1, 3, '%'); m.fill(x + 3, R, w - 3, 5, '%'); m.fill(x + 7, R - 1, 2, 1, '%'); continue; }
    if (k === 'diner' || k === 'baggage') { m.fill(x, F, w, 1, '%'); continue; }
    m.fill(x, R, w, 5, '%');
  }
  m.fill(41, R - 1, 1, 1, '%'); for (const [a, b] of TH.bales) m.fill(a, R - 1, b - a, 1, '%'); m.fill(98, R - 1, 1, 1, '%'); m.fill(138, R - 1, 1, 1, '%');
  m.fill(157, 13, 4, 5, '%'); m.fill(161, 15, 3, 3, '%'); m.fill(164, 17, 3, 1, '%');
  // indoors: a porch, a roof with trunks lashed on top (nobody walks over it), tables, the high button, the steps out
  m.fill(186, R, 34, 1, '%'); m.fill(187, 11, 2, 7, '%'); for (const [a, b] of [[190, 3], [195, 3]]) m.text(a, F - 1, '='.repeat(b));
  m.text(214, F - 2, '==='); m.put(TH.button, F - 3, 'j'); m.fill(218, R + 1, 1, 3, 'Z'); for (let i = 0; i < 3; i++) m.fill(225 + i, F - 1 - i, 3 - i, 1 + i, '%');
  m.fill(259, R - 1, 1, 1, '%'); m.fill(314, R - 1, 1, 1, '%'); m.text(348, R, '='); m.fill(351, R - 1, 4, 1, '%');
  m.fill(357, F, 15, 1, '%'); m.fill(362, 14, 10, 8, '%');
});
(() => {
  const LV = LEVELS.find(l => l.name === 'Train Heist Hop');
  for (const k of ['map', 'rooms', 'ownStep', 'ownHUD', 'noFalls', 'roomWord', 'legend', 'tip', 'act', 'jobs', 'signs', 'howTo']) delete LV[k];
  Object.assign(LV, TH_LAND, {
    mode: 'heist', drawn: true, loadScene: 'w19noon', big: true, respawn: 'safe', passPartners: true, recordName: 'Train Heist Hop 2', ownArt: 'Z',
    cam: { zoom: 1.34, min: 0.84, look: 120, pad: [170, 118], y: 0.55 },
    act: { label: 'toss' },
    legend: { act: 'toss the gold', down: 'duck', padDown: 'down ducks' },
    howTo: ['The gold is heavy: with it you jump low.', 'Wide gap? Empty hands jump first, then toss the sack across.', 'Jump on raccoons before they grab it.'],
    tip: 'Catch the gold train, run the roofs and pull the brake!',
    switches: { Z: { plate: 'j', type: 'gate', hold: Infinity } },
  });
})();

Object.assign(Sfx.extra, {
  thWhistle() { for (const [f, d] of [[740, 0], [880, 0.02], [1108, 0.04]]) { this.tone(f, 0.34, 'triangle', 0.035, f * 1.03, d); this.tone(f, 0.5, 'triangle', 0.035, f * 0.97, 0.4 + d); } this.noise(0.8, { f: 3400, to: 2600, vol: 0.03 }); },
  thToss() { this.noise(0.13, { f: 500, to: 1500, vol: 0.07 }); this.tone(300, 0.12, 'triangle', 0.05, 520); },
  thCatch() { for (let i = 0; i < 5; i++) this.tone(1900 + i * 260, 0.05, 'triangle', 0.022, null, i * 0.028); this.noise(0.07, { f: 420, to: 200, vol: 0.12 }); },
  thThud() { this.noise(0.12, { f: 300, to: 120, vol: 0.16 }); this.tone(110, 0.14, 'sine', 0.1, 60); },
  thBonk() { this.tone(260, 0.1, 'square', 0.05, 120); this.noise(0.06, { f: 1400, to: 600, vol: 0.1 }); this.tone(620, 0.16, 'triangle', 0.05, 300, 0.03); },
  thCoon() { for (let i = 0; i < 4; i++) this.tone(720 + (i % 2) * 190, 0.05, 'sawtooth', 0.022, 900 - i * 40, i * 0.06); },
  thRex() { this.tone(150, 0.4, 'sawtooth', 0.07, 80); this.noise(0.35, { f: 500, to: 180, vol: 0.09 }); this.tone(220, 0.2, 'square', 0.03, 130, 0.12); },
  thNeigh() { for (let i = 0; i < 7; i++) this.tone(980 - i * 74 + (i % 2) * 90, 0.07, 'sawtooth', 0.018, 860 - i * 74, i * 0.06); },
  thBoing() { this.tone(170, 0.24, 'triangle', 0.1, 560); this.tone(90, 0.1, 'sine', 0.08, 150); },
  thMoo() { this.tone(180, 0.5, 'sawtooth', 0.035, 140); this.tone(184, 0.5, 'triangle', 0.04, 146); },
  thCrash() { this.noise(0.8, { f: 700, to: 90, vol: 0.2 }); this.tone(70, 0.6, 'sawtooth', 0.06, 34); for (let i = 0; i < 4; i++) this.noise(0.06, { f: 2200, to: 700, vol: 0.09, at: i * 0.09 }); },
  thPin() { this.tone(1500, 0.05, 'square', 0.04, 900); this.noise(0.09, { f: 3000, to: 900, vol: 0.12 }); this.tone(320, 0.3, 'triangle', 0.06, 120, 0.06); },
  thBrake() { this.noise(3.4, { f: 5200, to: 2300, vol: 0.055 }); this.tone(2300, 3.2, 'sawtooth', 0.012, 1300); },
  thSteam() { this.noise(0.5, { f: 4200, to: 2600, vol: 0.05 }); },
});

const thMid = p => p.x + p.w / 2;
MODES.heist = {
  outfit: 'cowboys',
  setup(st) {
    const top = TH.R * T; st.top = top;
    Object.assign(st, { t: 0, roll: 0, v: TH.v, part: 0, segs: [{ x: -1e9, k: 'plain' }], cars: TH.cars.map(([k, x, w], i) => ({ i, k, x0: x * T, x1: (x + w) * T, down: 0, off: false })), gone: 0, rear: 0,
      sack: { s: 'hang', x: 30 * T, y: 17 * T - 15, vx: 0, vy: 0, t: 0, spin: 0, who: -1, from: -1, pop: 0 }, gang: [], beams: [], weeds: [], bt: 0, wt: 2, whistle: 0,
      down: [null, null], safe: [0, 0], duck: [false, false], fired: {}, misses: 0, catches: 0, bonks: 0, cow: TH.hatches.map((x, i) => ({ x, t: i * 1.4, up: 0 })), neck: { y: top - 25, t: 0, up: false },
      cut: { s: '', t: 0, d: 0 }, front: 0, hold: 0, fw: [], rex: null, brake: null, pull: [0, 0], lever: 0, look: 'noon', from: 'noon', lt: 1, set: 'west', set0: 'west', gates: 0, gems: 0 });
    // the horses: things to stand on, each under its own rider
    st.horse = [0, 1].map(k => Movers.add({ kind: 'horse', only: k, x: (8 - k * 4) * T - 16, y: 666, w: 54, h: 12, v: 0, ph: k * 0.4, jump: 0 }));
    st.head = Movers.add({ kind: 'neck', x: TH.neck - 34, y: st.neck.y, w: 74, h: 12 });
    st.flat = Movers.add({ kind: 'flat', x: 238 * T, y: top, w: 12 * T, h: 30 });
    const C = (n, a, b, x1, y1, up) => Pickups.line('gold', n, a * T, b * T, x1 * T, y1 * T, (up || 0) * T);
    C(4, 11.5, 20.2, 15.5, 20.2, 1); C(3, 33.6, 16.7, 36.4, 16.7, 0.6); C(3, 41.5, 15.7, 45, 17.3); C(5, 58.4, 16.6, 63.6, 16.6, 1.4); C(4, 66.4, 13.6, 71, 13.6, 0.7); C(3, 79, 17.3, 83, 17.3); C(5, 87.4, 16.6, 92.6, 16.6, 1.4); C(3, 98.5, 15.7, 101.5, 17.3);
    for (const x of TH.hatches) C(3, x / T, 15.4, x / T, 12.6); C(5, 116.4, 16.6, 121.6, 16.6, 1.4); C(4, 123, 17.3, 129, 17.3); C(3, 138.5, 15.7, 142, 17.3); C(5, 144.4, 16.6, 149.6, 16.6, 1.4); C(6, 157.8, 12.3, 166, 15.9); C(3, 173, 17.3, 179, 17.3);
    C(3, 190.5, 20.3, 192.5, 20.3); C(3, 195.5, 20.3, 197.5, 20.3); C(3, 214.5, 19.4, 216.5, 19.4); C(3, 221, 21.3, 223.5, 21.3); C(4, 240, 17.3, 247, 17.3); C(3, 255, 17.3, 258, 17.3); C(3, 268, 17.3, 274, 17.3); C(5, 276.4, 16.6, 281.6, 16.6, 1.4); C(3, 284, 17.3, 290, 17.3); C(5, 303.4, 16.6, 308.6, 16.6, 1.4); C(3, 314.5, 15.7, 318, 17.3); C(4, 351.5, 16.3, 354.5, 16.3);
    this.coon(st, { x: 29.2 * T, y: 17 * T - 26, st: 'sleep', col: 1 });
  },
  medals: { bronze: 'Bring the gold train home', goals: [{ key: 'time', gold: 210, silver: 330 }, { key: 'falls', gold: 8, silver: 18, word: 'fall' }, { key: 'gold', gold: 0.55, more: true, pct: true, word: 'the nuggets' }] },
  medalValues: () => ({ gold: Pickups.got / Math.max(1, Pickups.total) }),

  // ---------- shared with the brain
  top(x, y0 = 0) { const c = Math.floor(x / T); for (let r = Math.floor(y0 / T); r < 24; r++) if ('%='.includes(tile(c, r))) return r * T; const f = G.mst.flat; if (!f.off && x >= f.x && x < f.x + f.w) return f.y; return 1e9; },
  car(x) { return G.mst.cars.find(c => !c.off && x >= c.x0 && x < c.x1) || null; },
  // the next wide gap at or after x: { x0, x1 }, or null. (The cut makes one too)
  wide(x) {
    const st = G.mst; for (let i = 0; i < st.cars.length - 1; i++) { const a = st.cars[i], b = st.cars[i + 1]; if (b.x0 < x - 10) continue; const x0 = a.k === 'flat' ? st.flat.x + st.flat.w : a.x1; if (b.x0 - x0 > 90) return { x0, x1: b.x0 }; if (b.x0 > x + 900) return null; } return null;
  },
  kindAt(X) { let k = 'plain'; for (const s of G.mst.segs) if (s.x <= X) k = s.k; return k; },
  indoors: x => x > 186 * T && x < 225 * T,
  // is the tunnel over the roof at x?
  roofed(x) { const st = G.mst; if (this.indoors(x)) return false; const i = st.segs.findIndex(q => q.k === 'tunnel'); if (i < 0) return false; const X = x + st.roll, n = st.segs[i + 1]; return X > st.segs[i].x && (!n || X < n.x); },
  // seconds until a low beam is over x (negative: over it now), or null
  beamIn(x) { const st = G.mst; let b = null; for (const q of st.beams) { const d = q.X - st.roll - x; if (d < -34) continue; const s = d / st.v; if (b === null || s < b) b = s; } return b; },
  held() { const s = G.mst.sack; return s.s === 'held' ? s.who : -1; },

  // ---------- small things
  land(st, k, lead = 200) { if (st.segs[st.segs.length - 1].k !== k) { const V = Cam.view(); st.segs.push({ x: V.x + V.w + st.roll + lead, k }); } },
  sky(st, look, set) { st.from = st.look; st.look = look; st.set0 = st.set; st.set = set || st.set; st.lt = 0; },
  once(st, k) { if (st.fired[k]) return false; st.fired[k] = true; return true; },
  coon(st, o) { const e = Object.assign({ id: 2, w: 20, h: 26, vx: 0, vy: 0, alive: true, dropT: 0, offT: 0, face: -1, st: 'run', t: 0, rot: 0, col: 0, sack: false, hop: 0, ph: st.gang.length }, o), c = this.car(e.x + 10); if (c && !e.x0) { e.x0 = c.x0; e.x1 = c.x1; } st.gang.push(e); return e; },
  climb(st, x, col) { this.coon(st, { x, y: st.top + 90, st: 'climb', col, face: -1 }); Sfx.play('thCoon'); },
  shove(st, p, d, s = 0.35, v = 240) { p.vx = d * v; p.vy = Math.min(p.vy, -170); p.stun = s; p.knockT = 0.3; st.safe[p.id] = 1.3; p.jumping = false; rumble(p.id, 0.4, 0.4, 120); },
  where(st, k) { const d = st.down[k], p = G.players[k]; return d ? { x: d.x, y: d.y + 13 } : { x: thMid(p), y: p.y + p.h / 2 }; },

  // (for tests and pictures: start at a later part)
  test(k) {
    const st = G.mst, ps = G.players, at = { train: 27, hay: 55, canyon: 99, zoo: 141, tunnel: 166, diner: 183, bags: 208, flat: 229, chase: 253, rex: 318, engine: 346 }[k]; for (let i = 1; i <= 6; i++) if (at > 60 + i * 13) st.fired['c' + i] = true; for (const n of ['start', at > 157 && 'plain', at > 186 && 'cards0', at > 183 && 'diner', at > 218 && 'gate']) if (n) st.fired[n] = true;
    st.gang.length = 0; for (let i = 0; i < 8; i++) if (at > TH.parts[i]) st.part = i; if (at > 218) G.level.sw.Z.keep = Infinity; const sk = at > 226 ? ['dusk', 'gulch', 'gulch'] : at > 172 ? ['tunnel', 'west', 'tunnel'] : at > 157 ? ['gold', 'west', 'plain'] : at > 104 ? ['gold', 'gulch', 'gulch'] : ['noon', 'west', 'plain']; this.sky(st, sk[0], sk[1]); st.lt = 1; st.segs = [{ x: -1e9, k: sk[2] }];
    if (at > 250) { st.cut.s = 'done'; st.cut.d = 70; st.flat.off = true; st.gone = 252 * T; for (const c of st.cars) if (c.i < 16) c.off = true; st.front = Math.max(246 * T, (at - 20) * T); for (let y = 0; y < TH.rows; y++) for (let x = 0; x < (at > 300 ? 308 : 252); x++) G.level.grid[y][x] = '.'; } if (at > 340) { this.once(st, 'over'); st.front = 0; this.sky(st, 'night', 'west'); st.segs = [{ x: -1e9, k: 'plain' }]; st.gone = 322 * T; st.rex = { st: 'gone', n: 3, x: 0, w: 40 }; st.part = 6; }
    ps.forEach((p, i) => Object.assign(p, { x: (at + i * 1.4) * T, y: this.top((at + i * 1.4) * T, this.indoors(at * T) ? 19 * T : 0) - PH, vx: 0, vy: 0, onMover: null })); this.grab(st, ps[0]); G.safe = [0, 1].map(i => ({ x: ps[i].x, y: ps[i].y })); const e = at > 340 ? [1.3, 0.6] : at > 250 ? [1, 0.4, 20] : at > 226 ? [1.2, 0.46] : at > 157 ? [1.28, 0.55] : at > 104 ? [1.12, 0.42] : [1.34, 0.55]; this.eye(...e); const w = Cam.want(); Cam.cx = w.cx; Cam.cy = w.cy; Cam.place();
  },

  // ---------- a fall: your horse (or, over the canyon, a buzzard) brings you back
  spot(st, p) {
    const s = G.safe && G.safe[p.id], o = other(p), solid = x => this.top(x) < 700, chase = st.front > 0 && st.part < 6, min = chase ? st.front + 220 : st.gone;
    let x = s ? s.x + 11 : 26 * T, c = this.car(x); if (chase || !c || x < min || !solid(x)) { c = st.cars.find(q => !q.off && q.x1 > min + 60 && q.x0 > min - 200) || st.cars[21]; x = Math.max(c.x0 + 34, min); if (c.x1 - x < 60 && st.cars[c.i + 1]) { c = st.cars[c.i + 1]; x = c.x0 + 34; } if (c.k === 'flat') x = clamp(x, st.flat.x + 40, st.flat.x + st.flat.w - 60); }
    if (c && c.k !== 'flat') x = clamp(x, c.x0 + 34, c.x1 - 34);
    const ox = o.grounded || !G.safe || !G.safe[o.id] ? thMid(o) : G.safe[o.id].x + 11; if (!chase && o.alive && !st.down[o.id] && ox > x + 420) { const q = this.car(ox); if (q) x = clamp(ox - 60, q.x0 + 34, q.x1 - 34); }
    if (st.guard && !(st.rex && st.rex.st === 'gone')) x = Math.min(x, 345 * T);
    return { x, y: this.top(x, this.indoors(x) ? 19 * T : 0) };
  },
  fall(st, p, str = 'Whoops!') {
    if (st.down[p.id]) return; const cx = thMid(p), to = this.spot(st, p), k = this.kindAt(cx + st.roll), up = to.x > cx + 420; if (!up) G.falls++; else str = 'Giddy-up!'; // (a friend far ahead: that is a ride, not a fall)
    if (p.h < PH) { p.y -= PH - p.h; p.h = PH; } st.duck[p.id] = false;
    st.down[p.id] = { t: 0, x0: cx, y0: p.y + p.h, x: cx, y: p.y, to, bird: k === 'gulch' || st.front > 0 }; p.alive = false; p.respawnT = Infinity; FX.word(str, cx, st.top + 6, '#fff1c4', 22); Sfx.play('die'); Sfx.play(st.down[p.id].bird ? 'thCoon' : 'thNeigh'); rumble(p.id, 0.6, 0.5, 200); if (st.front > 0) st.hold = Math.max(st.hold, 1.1);
  },
  fallStep(st, p, dt) {
    const d = st.down[p.id]; if (!d) return; d.t += dt; const low = st.top + 126, e = u => u * u * (3 - 2 * u); if (d.to.x < st.gone) d.to = this.spot(st, p);
    if (d.t < 0.3) { const u = d.t / 0.3; d.x = d.x0; d.y = d.y0 + (low - d.y0) * u - PH; } else if (d.t < 0.62) { const u = (d.t - 0.3) / 0.32; if (!d.b) { d.b = true; Sfx.play('thBoing'); } d.x = d.x0 + (d.to.x - d.x0) * 0.3 * e(u); d.y = low - PH + Math.sin(u * 3.14) * 9; } else { const u = Math.min(1, (d.t - 0.62) / 0.6); d.x = d.x0 + (d.to.x - d.x0) * (0.3 + 0.7 * e(u)); d.y = low + (d.to.y - low) * u - Math.sin(u * 3.14) * 120 - PH; }
    if (d.t >= 1.22) { const i = p.input; Object.assign(p, { x: d.to.x - PW / 2, y: d.to.y - PH, w: PW, h: PH, vx: 0, vy: 0, alive: true, respawnT: 0, grounded: true, jumping: false, jumpBuf: 0, pendingJump: false, pendingAct: false, coyote: 0, stun: 0, sx: 0.7, sy: 1.3, input: i, prevJump: true, lastVy: 0, knockT: 0, offT: 0, onMover: null }); st.down[p.id] = null; st.safe[p.id] = 1.4; p.downLatch = true; FX.dust(d.to.x, d.to.y, 0, 7); Sfx.play('land'); }
  },

  // ---------- the gold
  grab(st, p, how) {
    const s = st.sack; Object.assign(s, { s: 'held', who: p.id, t: 0, vx: 0, vy: 0, by: null }); s.pop = 1; Sfx.play('thCatch', p.id); rumble(p.id, 0.2, 0.3, 80); p.sx = 1.2; p.sy = 0.84;
    const say = (...a) => { if (!this.inCab(p)) FX.word(...a); }; // (in the cab the two PULL! signs are there)
    if (how === 'catch') { st.catches++; say('Caught!', thMid(p), p.y - 22, C.gold, 21); FX.glint(thMid(p), p.y); } else if (how) say(how, thMid(p), p.y - 22, '#fff1c4', 18);
  },
  // the throw that reaches the friend: { vx, vy, d } or null when they are too far off
  aim(p) {
    const st = G.mst, o = other(p); if (!o.alive || st.down[o.id]) return null; const x0 = thMid(p), y0 = p.y + 6, d = thMid(o) - x0, dy = o.y + 9 - y0; if (Math.abs(d) > TH.reach || Math.abs(dy) > 170 || (!o.grounded && o.y + o.h > st.top + 8 && st.part && !this.indoors(x0))) return null;
    const inn = this.indoors(x0), F = inn ? clamp(Math.abs(d) / 520, 0.3, 0.44) : clamp(Math.abs(d) / 430, 0.5, 0.86), tx = d + o.vx * F * 0.7; return { x: x0, y: y0, vx: tx / F, vy: (dy - 0.5 * TH.g * F * F) / F, F };
  },
  toss(st, p) {
    const a = this.aim(p), s = st.sack; if (!a) { if (!(st.farT > G.time)) { st.farT = G.time + 1; FX.word('Too far!', thMid(p), p.y - 20, '#fff1c4', 17); Sfx.play('thThud'); } return; }
    p.face = Math.sign(a.vx) || p.face; Object.assign(s, { s: 'fly', who: -1, from: p.id, x: a.x, y: a.y, vx: a.vx, vy: a.vy, t: 0 }); p.sx = 0.82; p.sy = 1.2; Sfx.play('thToss', p.id);
  },
  // it hops back to a hero by itself (and whoever had it has it no more)
  bring(st, to) { const s = st.sack; for (const e of st.gang) e.sack = false; Object.assign(s, { s: 'ret', to, t: 0, x0: s.x, y0: s.y, by: null }); },
  // is it where nobody can get it: far behind, up on the roofs while both are down in the dining car, on top of the two indoor cars?
  lost(s) { const st = G.mst, top = st.top; if (st.rex && st.rex.st !== 'gone') return false; return (s.x > 185 * T && s.x < 221 * T && s.y < top) || G.players.every(p => { const x = thMid(p); return x > s.x + 480 || (x > 182 * T && x < 226 * T && s.x <= 185 * T && s.y < top && p.y > top); }); },
  behind() { const [a, b] = G.players; return !a.alive || (b.alive && thMid(b) < thMid(a)) ? 1 : 0; },
  popSack(st, x, y, vx, vy, from = -1) { Object.assign(st.sack, { s: 'fly', who: -1, by: null, from, x, y, vx, vy, t: 0 }); },
  sackStep(st, dt) {
    const s = st.sack; s.t += dt; s.pop = Math.max(0, s.pop - dt * 3); st.goldT = (st.goldT || 0) + dt;
    if (s.s === 'held') { const p = G.players[s.who], w = this.where(st, s.who); s.x = w.x - p.face * 8; s.y = w.y - (st.duck[s.who] ? 3 : 6); if (Math.random() < dt * 3) fxAdd({ kind: 'star', x: s.x + (Math.random() - 0.5) * 20, y: s.y - 6, vx: 0, vy: -10, life: 0.4, col: '#ffe28a', size: 5, grav: 0, vr: 1 }); return; }
    if (s.s === 'coon') { const e = s.by; s.x = e.x + e.w / 2; s.y = e.y - 9; st.farOff = e !== st.rex && this.lost(s) ? (st.farOff || 0) + dt : 0; if (st.farOff > 2) { st.farOff = 0; e.keep = 0; this.bring(st, this.behind()); } return; } // (a thief nobody will ever catch: they ran on)
    if (s.s === 'ret') { const u = Math.min(1, s.t / 0.85), w = this.where(st, s.to); s.x = s.x0 + (w.x - s.x0) * u; s.y = s.y0 + (w.y - s.y0) * u - Math.sin(u * 3.14) * 170; s.spin += dt * 9; if (u >= 1) this.grab(st, G.players[s.to], 'Got it!'); return; }
    if (s.s === 'fly') {
      s.vy += TH.g * dt; s.spin += dt * 8 * Math.sign(s.vx || 1); const nx = s.x + s.vx * dt; if ('%Z'.includes(tile(Math.floor((nx + Math.sign(s.vx) * 9) / T), Math.floor(s.y / T))) && !(tile(Math.floor(nx / T), Math.floor(s.y / T)) === 'Z' && G.level.sw.Z.on)) s.vx *= -0.35; else s.x = nx;
      const y1 = s.y + s.vy * dt; if (s.vy < 0 && '%'.includes(tile(Math.floor(s.x / T), Math.floor((y1 - 10) / T)))) s.vy = 30; else s.y = y1; const fl = this.top(s.x, Math.max(0, s.y - 12));
      if (s.vy > 0 && s.y + 12 >= fl && s.y - s.vy * dt < fl + 6 && fl < 700) { s.y = fl - 12; s.s = 'lie'; s.t = 0; Sfx.play('thThud'); FX.dust(s.x, fl, 0, 8); FX.shards(s.x, fl - 8, 5, ['#ffd447', '#ffe9a0'], 170); }
    }
    // left behind where nobody can go back for it: it hops after them
    if (s.s === 'lie' && s.t > 2 && this.lost(s)) { this.bring(st, this.behind()); return; }
    if (s.s === 'lie') { const fl = this.top(s.x, Math.max(0, s.y)); if (fl > s.y + 16) { s.s = 'fly'; s.vx = 0; s.vy = 0; } }
    if (s.s === 'fly' && s.y > st.top + 150 && this.top(s.x, s.y - 12) > 700) { st.misses++; FX.word('Missed!', s.x, st.top + 20, '#fff1c4', 20); Sfx.play('thBoing'); let to = s.from >= 0 ? s.from : 0; if (thMid(G.players[1 - to]) > thMid(G.players[to]) + 700 || !G.players[to].alive) to = 1 - to; Object.assign(s, { s: 'ret', to, t: 0, x0: s.x, y0: s.y }); return; }
    // whoever touches it has it (the thrower only once it has landed)
    if (s.s === 'fly' || s.s === 'lie' || s.s === 'hang') for (const p of G.players) { if (!p.alive || p.stun > 0.05 || (p.id === s.from && s.s === 'fly' && s.t < 0.6) || (s.s !== 'hang' && s.t < 0.06)) continue; const r = s.s === 'fly' ? TH.catchR : 17; if (s.x > p.x - r && s.x < p.x + p.w + r && s.y > p.y - r && s.y < p.y + p.h + (s.s === 'lie' ? 25 : r)) { /* (one that lies at the foot of a crate can be had from the crate) */ const how = s.s === 'fly' && s.from >= 0 && s.from !== p.id ? 'catch' : s.s === 'hang' ? 'Got the gold!' : 'Got it!'; if (s.s === 'hang') { this.wake(st); } this.grab(st, p, how); return; } }
  },
  wake(st) { const e = st.gang.find(q => q.st === 'sleep'); if (e) { e.st = 'run'; e.t = 0; e.vy = -300; FX.word('!', e.x + 10, e.y - 16, '#ff6a50', 34); } st.whistle = 1.2; Sfx.play('thWhistle'); Sfx.play('thCoon'); },

  // ---------- the Ringtail Gang
  out(st, e, dx, p) {
    if (e.st === 'out') return; e.st = 'out'; e.t = 0; e.vy = -430; e.vx = dx * 230 + (dx ? 0 : -160); st.bonks++; const x = e.x + 10, y = e.y + 8; FX.hit(x, y, { k: 0.7, col: '#ffe9b0' }); FX.word(['Bonk!', 'Pow!', 'Yow!', 'Shoo!'][st.bonks % 4], x, y - 24, '#ffd447', 24); Sfx.play('thBonk'); Sfx.play('thCoon');
    if (e.sack) { e.sack = false; if (p) this.grab(st, p, 'Got it back!'); else this.popSack(st, x, y - 12, -40, -380); }
  },
  gangStep(st, dt) {
    const ps = G.players, s = st.sack;
    for (let i = st.gang.length - 1; i >= 0; i--) {
      const e = st.gang[i]; e.t += dt; if (e.x < st.gone - 100 && e.st !== 'out') { if (e.sack) this.bring(st, this.behind()); st.gang.splice(i, 1); continue; }
      if (e.st === 'out') { e.vy += 1500 * dt; e.x += (e.vx - st.v * 0.3 * Math.min(1, e.t)) * dt; e.y += e.vy * dt; e.rot += dt * 11 * Math.sign(e.vx || 1); if (e.y > 940) st.gang.splice(i, 1); continue; }
      if (e.st === 'sleep' || e.st === 'sit') { if (e.st === 'sit' && ps.some(p => p.alive && this.indoors(thMid(p)) && Math.abs(thMid(p) - e.x) < 250)) { e.st = 'run'; e.t = -e.ph % 3 * 0.35; e.vy = -260; if (this.once(st, 'cards')) { FX.word('The gold!', e.x, e.y - 24, '#ffd447', 20); Sfx.play('thCoon'); st.table = 0.001; } } continue; }
      if (e.st === 'climb') { const u = Math.min(1, e.t / 0.62), y1 = st.top - e.h; e.y = st.top + 90 + (y1 - st.top - 90) * u - Math.sin(u * 3.14) * 70; if (u >= 1) { e.st = 'run'; e.t = 0; e.y = y1; FX.dust(e.x + 10, st.top, 0, 5); } continue; }
      if (e.st === 'flee') { e.vx = 205; e.face = 1; e.vy += 2000 * dt; const a = this.top(e.x + 34, e.y - 40); if (e.vy >= 0 && a > e.y + e.h + 40 && this.top(e.x + 10, e.y) < e.y + e.h + 8) e.vy = -560; moveX(e, e.vx * dt, true); moveY(e, e.vy * dt, true); if (e.y > st.top + 60) { e.st = 'out'; e.t = 0; e.vx = 60; e.vy = -200; } }
      if (e.st === 'guard') { this.guardStep(st, e, dt); continue; }
      // who is after the gold goes for whoever has it; with it, away with it to the far end of the car
      const foe = s.s === 'held' ? ps[s.who] : s.s === 'lie' ? { x: s.x - 10, w: 20 } : ps.filter(p => p.alive).sort((a, b) => Math.abs(a.x - e.x) - Math.abs(b.x - e.x))[0];
      if (e.st === 'run' && e.t > 0) {
        let want = 0, sp = 104;
        if (e.sack) { const near = ps.filter(p => p.alive).sort((a, b) => Math.abs(a.x - e.x) - Math.abs(b.x - e.x))[0]; want = near && thMid(near) < e.x + 10 ? 1 : -1; if (e.x < e.x0 + 14 && want < 0 || e.x > e.x1 - 34 && want > 0) want = 0; sp = 142; e.keep = (e.keep || 0) + dt; if (e.keep > 5) { e.sack = false; e.keep = 0; this.popSack(st, e.x + 10, e.y - 8, 0, -300); e.t = -1.2; } }
        else if (foe) { const d = foe.x + foe.w / 2 - e.x - 10; want = Math.abs(d) > 5 ? Math.sign(d) : 0; const room = Math.min(TH.room, (e.x1 - e.x0) * 0.24), lo = e.x0 + room, hi = e.x1 - 20 - room; if ((want < 0 && e.x < lo) || (want > 0 && e.x > hi)) want = e.x < lo - 12 ? 1 : e.x > hi + 12 ? -1 : 0; e.face = Math.sign(d) || e.face; }
        e.vx = approach(e.vx, want * sp, 700 * dt); if (want) e.face = want; const c = Math.floor((e.x + 10 + want * 22) / T), r = Math.floor((e.y + e.h - 4) / T); if (want && e.vy >= 0 && this.top(e.x + 10, e.y) <= e.y + e.h + 3 && '%'.includes(tile(c, r))) { if ('%'.includes(tile(c, r - 3))) e.vx = 0; else e.vy = -520; }
        if (!want && e.t > 1 && this.top(e.x + 10, e.y) <= e.y + e.h + 3 && Math.random() < dt * 1.4) e.vy = -260;
      } else if (e.st === 'run') e.vx = 0;
      if (e.st === 'run') { e.vy = Math.min(900, e.vy + 2000 * dt); moveX(e, e.vx * dt, true); const vy = e.vy; moveY(e, e.vy * dt, true); void vy; if (e.y > st.top + 130 && !this.indoors(e.x)) { e.st = 'out'; e.vx = 0; e.vy = -300; if (e.sack) { e.sack = false; this.popSack(st, e.x, st.top - 20, 40, -420); } } }
      // the gold bowls them over
      if (s.s === 'fly' && s.from >= 0 && Math.abs(s.x - e.x - 10) < 21 && Math.abs(s.y - e.y - 13) < 25) { this.out(st, e, Math.sign(s.vx)); continue; }
      if (s.s === 'lie' && s.t > 0.35 && e.t > 0.3 && Math.abs(s.x - e.x - 10) < 16 && Math.abs(s.y - e.y - 13) < 24 && e.st === 'run') { e.sack = true; e.keep = 0; s.s = 'coon'; s.by = e; Sfx.play('thCoon'); FX.word('Mine!', e.x + 10, e.y - 26, '#ff9a70', 18); }
      for (const p of ps) {
        if (!p.alive || p.x + p.w < e.x + 1 || p.x > e.x + e.w - 1 || p.y + p.h < e.y || p.y > e.y + e.h) continue; const d = Math.sign(thMid(p) - e.x - 10) || 1;
        if (p.vy > 60 && p.y + p.h < e.y + e.h * 0.72) { p.vy = p.input.jump ? -560 : -400; p.jumping = false; p.y = e.y - p.h; p.sx = 0.8; p.sy = 1.24; this.out(st, e, -d, e.sack ? p : null); st.safe[p.id] = Math.max(st.safe[p.id], 0.4); break; }
        if (e.sack) { this.out(st, e, -d, p); break; }
        if (e.t < 0.25 || st.safe[p.id] > 0 || e.st === 'flee') continue;
        if (this.held() === p.id) { e.sack = true; e.keep = 0; e.t = 0.3; s.s = 'coon'; s.by = e; s.who = -1; this.shove(st, p, d, 0.3, 170); FX.word('Got your gold!', e.x + 10, e.y - 28, '#ff9a70', 18); Sfx.play('thCoon'); } else { this.shove(st, p, d); FX.word('Hey!', thMid(p), p.y - 16, '#fff1c4', 17); Sfx.play('thBonk', p.id); e.t = 0; }
      }
    }
  },

  // ---------- before the heroes move
  pre(dt) {
    const st = G.mst, ps = G.players, s = st.sack; st.t += dt; st.roll += st.v * dt;
    for (const p of ps) {
      const id = p.id, on = p.onMover && p.onMover.kind === 'horse', b = this.beamIn(thMid(p)), tun = this.roofed(thMid(p)) && !!(st.ducker && st.ducker[id] || p.input.down), low = (b !== null && b < 0.06 && b > -0.09 && st.duck[id]) || (tun && p.alive && p.grounded); // (in the tunnel: once the rock has hit you, you keep your head down by yourself)
     
      const want = p.alive && ((p.input.down && p.grounded && p.stun <= 0 && !p.onOneWay && !on && !st.brake) || low); if (want && !st.duck[id]) { st.duck[id] = true; p.y += p.h - TH.duckH; p.h = TH.duckH; } else if (!want && st.duck[id]) { st.duck[id] = false; p.y -= PH - p.h; p.h = PH; }
      const c = this.held() === id; p.runK = on ? 0.001 : st.duck[id] ? (tun ? 0.72 : 0.45) : c ? TH.run : 1; p.jumpK = c ? TH.jump : 1; if (low) { p.pendingJump = false; p.jumpBuf = 0; } if (p.alive && !c && p.grounded) st.coy = 1;
    }
    // the horses keep under their riders, as far as the porch
    st.horse.forEach((m, k) => { const p = ps[k], on = p.alive && p.onMover === m, ground = st.part === 0 || (p.x < 23 * T && p.alive); m.gone = !ground; if (m.off) return; const V = Cam.view(), max = 20.3 * T; let v; if (st.part === 0 || p.x < 23 * T) { v = on ? ((p.input.right ? 1 : 0) - (p.input.left ? 1 : 0)) * 200 + (st.t < 2.4 && !p.input.left && !p.input.right ? 26 : 0) : clamp((thMid(p) - 27 - m.x) * 9, -300, 300); } else v = -260; m.v = approach(m.v, v, 1500 * dt); const nx = clamp(m.x + m.v * dt, st.part === 0 ? 1.2 * T : -900, max); m.ph += dt * (2.5 + m.v / 420); if (m.x < V.x - 200 && st.part > 1) m.off = true; Movers.to(m, nx, 666 + Math.sin(m.ph * 6.283) * 5); });
    // the giraffe lifts whoever stands on her head
    const n = st.neck, up = st.head.on[0] || st.head.on[1]; n.t = up ? n.t + dt : Math.max(0, Math.min(n.t, 1.6) - dt * 0.8); const bw = this.beamIn(TH.neck), duck = bw !== null && bw < 0.5, y1 = up && n.t > 0.3 ? 13 * T - 8 : st.top - 25; n.y = approach(n.y, y1, dt * (y1 < n.y ? 150 : 190)); n.duck = approach(n.duck || 0, duck && !up ? 1 : 0, dt * 6); Movers.to(st.head, st.head.x, n.y);
    // cut loose: the flat car drifts back, and everything behind it is gone
    const c = st.cut; if (c.s === 'drift') { const v = c.d < 60 ? 46 : 3.4; c.d = Math.min(78, c.d + v * dt); Movers.to(st.flat, 238 * T - c.d, st.top); }
    void s;
  },

  // ---------- the tick
  step(dt) {
    const st = G.mst, ps = G.players; for (const q of Pickups.step()) { q.t = 0; }
    st.lt = Math.min(1, st.lt + dt / (st.set0 === st.set ? 2 : 4)); st.whistle = Math.max(0, st.whistle - dt); for (const k of [0, 1]) { st.safe[k] = Math.max(0, st.safe[k] - dt); this.fallStep(st, ps[k], dt); }
    for (const p of ps) {
      // (in the cab the same key pulls the brake, and nothing else)
      if (p.pendingAct) { p.pendingAct = false; if (p.alive && p.stun <= 0 && !this.inCab(p)) { if (this.held() === p.id) this.toss(st, p); else if (st.sack.s !== 'fly' && !st.brake && st.part && !(st.farT > G.time)) { st.farT = G.time + 0.9; FX.word(this.held() >= 0 ? 'Over here!' : 'Yee-haw!', thMid(p), p.y - 18, PCOL[p.id], 16); } } }
      if (!p.alive) continue;
      if (p.y + p.h > 22 * T + 40 && !(p.onMover && p.onMover.kind === 'horse')) this.fall(st, p); else if (st.gone && p.x < st.gone - 4 && (p.y + p.h > st.top + 40 || p.x < st.gone - 9 * T)) this.fall(st, p); // (whoever is in the middle of the jump gets to finish it)
      // hay is bouncy
      const c = Math.floor(thMid(p) / T); if (p.grounded && st.hay !== undefined && st.hay[p.id] > 330 && Math.abs(p.y + p.h - 17 * T) < 2 && TH.bales.some(([a, b]) => c >= a - 0.4 && c < b + 0.4)) { p.vy = this.held() === p.id ? -520 : -790; p.grounded = false; p.tileGround = false; p.jumping = false; p.coyote = 0; p.offT = 0.05; p.sx = 0.7; p.sy = 1.35; Sfx.play('thBoing'); FX.leaves(thMid(p), 17 * T, 9, ['#ffe08a', '#e8b84a', '#c8923a']); }
      p.mood = st.front > 0 && st.part === 5 && p.x < st.front + 300 ? 'scared' : st.brake ? 'fierce' : null;
    }
    st.hay = ps.map(p => (p.alive ? p.vy : 0));
    this.sackStep(st, dt); this.gangStep(st, dt); this.landStep(st, dt); this.story(st, dt); this.chaseStep(st, dt); this.rexStep(st, dt); this.brakeStep(st, dt);
    for (const f of st.fw) f.t += dt / 1.3; st.fw = st.fw.filter(f => f.t < 1);
    if (st.table) st.table += dt;
  },

  // ---------- what the land throws at them
  bonk(st, p, str) { this.shove(st, p, -1, 0.5, 210); FX.hit(thMid(p), p.y, { k: 0.8, col: '#ffe9b0', dir: 3.14 }); FX.word(str, thMid(p), p.y - 22, '#ffd447', 24); Sfx.play('thBonk', p.id); if (this.held() === p.id) this.popSack(st, thMid(p), p.y, -70, -330); },
  landStep(st, dt) {
    if (!Cam.box) this.edges();
    const ps = G.players, live = ps.filter(p => p.alive && !st.down[p.id]), far = Math.max(0, ...live.map(p => thMid(p))), V = Cam.view(), near = live.length ? Math.min(...live.map(p => thMid(p))) : far;
    // bridge beams in the canyon, water spouts by the tank car
    const zone = far > 104 * T && near < 146 * T && this.kindAt(far + st.roll) === 'gulch'; if (zone) { st.bt -= dt; if (st.bt <= 0) { const k = far > 119 * T && far < 134 * T ? 'spout' : 'truss'; st.bt = 3.7 + (st.beams.length + st.t * 7) % 1.3; st.nb = (st.nb || 0) + 1; st.beams.push({ X: st.roll + Math.max(far + TH.v * 1.75, V.x + V.w + 70), k, hit: [0, 0] }); st.whistle = 1.3; Sfx.play('thWhistle'); } }
    for (let i = st.beams.length - 1; i >= 0; i--) { const b = st.beams[i], x = b.X - st.roll; if (x < V.x - 220) { st.beams.splice(i, 1); continue; } for (const p of live) if (!b.hit[p.id] && x - 20 < p.x + p.w && x + 20 > p.x && p.y < st.top - 17 && p.y > st.top - 260) { b.hit[p.id] = 1; if (st.safe[p.id] <= 0) { this.bonk(st, p, b.k === 'spout' ? 'Splash!' : 'Bonk!'); if (b.k === 'spout') FX.splash(x, st.top - 20, 1.6); } } }
    // the tunnel's mouth, and its roof over whoever is still up there
    for (const p of live) if (p.y < st.top - 17 && p.h >= PH && st.safe[p.id] <= 0 && this.roofed(thMid(p))) { this.bonk(st, p, 'Too low!'); (st.ducker = st.ducker || [0, 0])[p.id] = 1; HUD.say('Heads down!', 1.6); }
    // tumbleweeds over the roofs
    const wz = (far > 64 * T && far < 101 * T) || (far > 172 * T && far < 181 * T && false) || (far > 324 * T && st.rex && st.rex.n === 2 && st.rex.st !== 'gone' && st.rex.st !== 'fly'); st.wt -= dt; if (wz && st.wt <= 0) { st.wt = 3.4 + (st.t * 3) % 1.6; st.weeds.push({ x: V.x + V.w + 40, y: st.top - 60, vy: 0, vx: -178, t: 0, hit: [0, 0] }); }
    for (let i = st.weeds.length - 1; i >= 0; i--) { const w = st.weeds[i]; w.t += dt; w.vy += 900 * dt; w.x += w.vx * dt; w.y += w.vy * dt; const f = this.top(w.x, w.y - 30) - 15; if (w.vy > 0 && w.y > f && w.y < f + 40) { w.y = f; w.vy = -170; } if (w.x < V.x - 80 || w.y > 900) { st.weeds.splice(i, 1); continue; } for (const p of live) if (!w.hit[p.id] && st.safe[p.id] <= 0 && Math.abs(w.x - thMid(p)) < 21 && w.y + 12 > p.y && w.y - 12 < p.y + p.h) { w.hit[p.id] = 1; this.bonk(st, p, 'Oof!'); FX.leaves(w.x, w.y, 8, ['#a87c3c', '#e8cc88', '#7a5630']); } }
    // cows under the hatches
    st.cow.forEach((q, i) => { q.t += dt; if (!Cam.see(q.x, st.top, 200)) return; const was = q.up, on = q.t % 2.9 > 1.75; q.up = approach(q.up, on ? 1 : 0, dt * (on ? 14 : 5)); if (on && was < 0.2 && q.up >= 0.2) { Sfx.play('thMoo'); for (const p of live) if (Math.abs(thMid(p) - q.x) < 30 && Math.abs(p.y + p.h - st.top) < 6) { p.vy = this.held() === p.id ? -560 : -800; p.grounded = false; p.tileGround = false; p.jumping = false; p.coyote = 0; p.sx = 0.72; p.sy = 1.32; Sfx.play('thBoing'); FX.word('Moo!', q.x, st.top - 40, '#fff1c4', 20); } } void i; });
    // pots that boil over in the dining car
    TH.pots.forEach((x, i) => { const u = (st.t * 0.42 + i * 0.5) % 1, on = u > 0.55; if (on && !(st.potOn && st.potOn[i]) && Cam.see(x, 21 * T, 60)) Sfx.play('thSteam'); (st.potOn = st.potOn || [])[i] = on; if (on && u > 0.6) for (const p of live) if (st.safe[p.id] <= 0 && Math.abs(thMid(p) - x) < 20 && p.y > 19 * T - 6) { this.shove(st, p, -1, 0.3, 230); FX.word('Hot!', thMid(p), p.y - 14, '#ffb070', 20); Sfx.play('thBonk', p.id); } });
  },
  potIn(x) { const st = G.mst; let b = null; TH.pots.forEach((q, i) => { if (Math.abs(q - x) < 120) { const u = (st.t * 0.42 + i * 0.5) % 1; b = { x: q, on: u > 0.5, left: (u > 0.5 ? 1 - u : 0.5 - u) / 0.42 }; } }); return b; },

  // ---------- the story: what happens where
  story(st, dt) {
    const ps = G.players, live = ps.filter(p => p.alive), far = Math.max(0, ...live.map(p => p.x / T)), near = live.length === 2 ? Math.min(...live.map(p => p.x / T)) : 0;
    if (st.t > 0.2 && this.once(st, 'start')) { HUD.chapter('The Runaway Gold Train', 'Jump aboard!'); Sfx.play('thWhistle'); Sfx.play('thNeigh'); }
    for (let i = st.part + 1; i < 8; i++) if (far > TH.parts[i] && (i !== 7 || (st.rex && st.rex.st === 'gone'))) {
      st.part = i;
      if (i === 2) { HUD.chapter('Coyote Canyon', 'Duck when she whistles'); this.land(st, 'gulch', 60); this.sky(st, 'gold', 'gulch'); st.bt = 2.2; this.eye(1.12, 0.42); }
      if (i === 3) st.tun = true;
      if (i === 4) HUD.chapter('Old Rattlebones Bridge', 'Long way down');
    }
    // the tunnel comes when both are close to the door, or one has gone in and the other is over the crates (under the rock
    // nobody can ride the giraffe)
    if (st.tun && (near > 170.6 || (far > 188 && near > 164.5))) { st.tun = false; this.land(st, 'tunnel', near > 170.6 ? 420 : 1500); st.whistle = 1.5; Sfx.play('thWhistle'); HUD.say('A tunnel! Get inside!', 2.6); }
    // the gang comes aboard
    if (far > 65 && this.once(st, 'c1')) this.climb(st, 72 * T, 2); if (far > 78 && this.once(st, 'c2')) { this.climb(st, 82 * T, 0); } if (far > 81 && this.once(st, 'c3')) this.climb(st, 86 * T, 3); if (far > 108 && this.once(st, 'c4')) this.climb(st, 115 * T, 1); if (far > 134.5 && this.once(st, 'c5')) this.climb(st, 140 * T, 2); if (far > 136 && this.once(st, 'c6')) this.climb(st, 143 * T, 0);
    if (far > 157 && this.once(st, 'plain')) { this.land(st, 'plain', 60); this.sky(st, 'gold', 'west'); this.eye(1.28, 0.55); }
    if (far > 173 && this.once(st, 'cards0')) { for (const [x, c] of [[190.2, 1], [193.4, 2], [198.4, 0]]) this.coon(st, { x: x * T, y: 22 * T - 26, st: 'sit', col: c, x0: 186 * T, x1: 200 * T, face: x < 192 ? 1 : -1 }); }
    if (far > 183 && this.once(st, 'diner')) { HUD.chapter('The Dining Car', 'Mind the pots'); this.eye(1.62, 0.55); } if (far > 183 && !st.tun && st.part >= 3 && !st.fired.gate && this.once(st, 'dark')) this.sky(st, 'tunnel');
    if (G.level.sw.Z.on && this.once(st, 'gate')) { for (const [x, c] of [[220.5, 3], [223, 1]]) { this.coon(st, { x: x * T, y: 22 * T - 26, st: 'run', t: -0.5 - (c % 2) * 0.4, vy: -340, col: c, x0: 219 * T, x1: 225 * T }); FX.shards(x * T + 10, 21 * T, 7, ['#a8703f', '#7a4a34', '#e0a840'], 220); } Sfx.play('thCoon'); st.tun = false; this.land(st, 'gulch', 60); this.sky(st, 'dusk', 'gulch'); }
    if (far > 226 && this.once(st, 'outside')) this.eye(1.2, 0.46);
    // the pin
    const c = st.cut, f = st.flat, on = p => p.alive && (p.onMover === f || (p.x > 251.5 * T && p.grounded)); c.t += dt; // (or past it already: they run on alone)
    if (!c.s && ps.every(on)) { c.s = 'wait'; c.t = 0; Cam.show(243 * T, 12.4 * T, 17 * T, 9.6 * T, 1.7); this.coon(st, { x: 251.9 * T, y: st.top - 26, st: 'pin', col: 3, face: -1, x0: 252 * T, x1: 264 * T }); Sfx.play('thCoon'); }
    if (c.s === 'wait' && c.t > 0.95) { c.s = 'drift'; c.t = 0; st.gone = 236 * T; for (let y = 0; y < TH.rows; y++) for (let x = 0; x < 238; x++) G.level.grid[y][x] = '.'; for (const q of st.cars) if (q.x1 <= 237 * T) q.off = true; Sfx.play('thPin'); FX.hit(251 * T, 21 * T, { k: 1, col: '#ffd98a' }); FX.word('CUT LOOSE!', 250.5 * T, 15.4 * T, '#ff9a50', 34); fxShake(0.25); const e = st.gang.find(q => q.st === 'pin'); if (e) { e.st = 'flee'; e.t = 0; } }
    if (c.s === 'drift' || c.s === 'lit') st.rear = Math.min(1400, st.rear + (30 + st.rear * 1.1) * dt);
    if (c.s === 'drift' && !c.lit && c.t > 2.6) { c.lit = 0.001; Sfx.play('thSteam'); HUD.say('The fireworks are lit!', 2.4); } if (c.lit) { c.lit += dt; if (Math.random() < dt * (c.boom ? 0 : 2.4)) this.rocket(st, f.x + 40 + Math.random() * 230, st.top - 20); }
    if (c.s === 'drift' && ps.every(p => !st.down[p.id] && p.x > 252 * T - 12 && p.grounded) && (this.held() >= 0 || st.sack.x > 251 * T) || c.s === 'drift' && c.t > 26) {
      c.s = 'boom'; c.t = 0; c.boom = true; f.off = true; st.cars[15].off = true; st.gone = 252 * T; const x = f.x + 180; for (let i = 0; i < 9; i++) this.rocket(st, f.x + 30 + i * 38, st.top); FX.boom(x, st.top + 30, 2); FX.boom(x - 110, st.top + 50, 1.3); FX.shards(x, st.top, 34, ['#8a5a3c', '#c88a54', '#d8483f', '#ffd447'], 620); Lumen.flash('#ffd890', 0.8); Sfx.play('thCrash'); if (!G.manual) G.slow = 0.35; st.slow = 0.5; fxShake(0.8); for (const p of ps) if (p.x + p.w < 252 * T) this.fall(st, p);
      if (st.sack.s !== 'held' && st.sack.s !== 'ret' && st.sack.x < 252 * T) this.bring(st, this.behind());
    }
    if (c.s === 'boom' && c.t > 0.9) { c.s = 'done'; this.guard(st); st.front = 246 * T; HUD.chapter('The Bridge Is Falling!', 'Run!'); this.eye(1, 0.4, 20); }
    if (st.slow > 0) { st.slow -= G.manual ? dt : dt / 0.35; if (st.slow <= 0) G.slow = 1; }
    void near;
  },
  rocket(st, x, y, lo = 260) { const h = lo + Math.random() * (lo * 0.92), col = ['#ffd447', '#ff7a5a', '#8fe8ff', '#c8a0ff', '#9cf08a'][Math.floor(Math.random() * 5)]; st.fw.push({ x: x + (Math.random() - 0.3) * 260, y: y - h, t: 0, col, r: 80 + Math.random() * 70, s: Math.random() }); FX.sparks(x, y, 7, '#ffcf5a', -1.57, 0.3, 460); Sfx.play('thToss'); },

  // ---------- the bridge falls: a car goes when the break has reached its middle
  drop(st, c) { c.off = true; c.t = 0; c.vy = 30; c.a = 0; for (let y = 10; y < TH.rows; y++) for (let x = Math.floor(c.x0 / T); x < c.x1 / T; x++) G.level.grid[y][x] = '.'; st.gone = Math.max(st.gone, c.x1); Sfx.play('thCrash'); fxShake(0.4); FX.smoke((c.x0 + c.x1) / 2, st.top + 160, 16, 'rgba(150,110,120,0.7)', 26); FX.shards((c.x0 + c.x1) / 2, st.top + 180, 16, ['#7a4a34', '#96603e', '#5a3426'], 420); for (const p of G.players) if (p.alive && p.x > c.x0 - 30 && p.x < c.x1) { p.vy = 60; } if (st.sack.s === 'lie' && st.sack.x < c.x1) this.bring(st, G.players[0].x > G.players[1].x ? 0 : 1); },
  chaseStep(st, dt) {
    const ps = G.players; for (const c of st.cars) if (c.off && c.t !== undefined && c.t < 3) { c.t += dt; c.vy += 760 * dt; }
    // both on the coal car: Rex comes (whether the whole bridge is down yet or not)
    if (st.cut.s === 'done' && ps.every(p => p.alive && p.x > 323 * T) && this.once(st, 'over')) { st.front = 0; for (const c of st.cars) if (c.i <= 20 && !c.off) this.drop(st, c); this.land(st, 'plain', -100); this.sky(st, 'night', 'west'); if (['lie', 'coon'].includes(st.sack.s) && st.sack.x < 322 * T) this.bring(st, this.behind()); this.rexIn(st); }
    if (!st.front || st.part >= 6 && st.gone > 321 * T) return; const live = ps.filter(p => !st.down[p.id]), last = live.length ? Math.min(...live.map(p => p.x)) : st.front + 300; st.hold = Math.max(0, st.hold - dt);
    const g = this.wide(st.front), slow = g && ps.some(p => p.alive && p.x > g.x0 - 130 && p.x < g.x0 + 60 && this.held() === p.id); // (time for the toss)
    const v = st.hold > 0 ? 20 : slow ? 62 : clamp(104 + (last - st.front) * 0.34, 112, 246); st.front += v * dt; if (Math.random() < dt * 26) FX.smoke(st.front + Math.random() * 60, st.top + 210 + Math.random() * 60, 1, 'rgba(160,120,130,0.6)', 20);
    for (const c of st.cars) { if (c.off || c.x1 < st.front - 900 || c.i > 20) continue; const m = c.x0 + (c.x1 - c.x0) * 0.62; if (!c.shake && st.front > c.x0 - 10) { c.shake = 0.001; Sfx.play('thThud'); } if (c.shake) c.shake += dt; if (st.front > m) this.drop(st, c); }
    if (!st.fired.last && ps.some(p => p.alive && p.x > 319.6 * T && p.vy < 0) && st.front > 300 * T) { this.once(st, 'last'); if (!G.manual) { G.slow = 0.35; } st.slow = 0.6; }
  },

  // one of the gang sits on the coal and lets nobody through to the engine while Rex is about (who dropped into the cab then
  // could not get out again)
  guard(st) { if (!st.guard) st.guard = this.coon(st, { x: 352 * T, y: 17 * T - 26, st: 'guard', col: 2, face: -1, x0: 351 * T, x1: 355 * T }); },
  guardStep(st, e, dt) {
    e.vy = Math.min(900, e.vy + 1500 * dt); moveY(e, e.vy * dt, true); if (e.y >= 17 * T - 26.5 && e.t > 1.6 && Math.random() < dt * 0.8) { e.t = 0; e.vy = -230; }
    if (st.rex && (st.rex.st === 'fly' || st.rex.st === 'gone')) { this.out(st, e, 1); return; }
    for (const p of G.players) { if (!p.alive || thMid(p) < 348.4 * T || p.stun > 0) continue; e.t = 0; e.vy = -260; const x = thMid(p); this.shove(st, p, -1, 0.42, 330); if (p.x > 349.5 * T) p.vx = -460; FX.shards(x + 8, p.y + 6, 9, ['#2c2624', '#4a4240', '#171312'], 260); FX.hit(x + 10, p.y + 8, { k: 0.5, col: '#e8d8c0', dir: 3.14 }); FX.word(e.told ? 'Shoo!' : 'Rex first!', x, p.y - 24, '#ff9a70', 20); e.told = true; Sfx.play('thCoon'); Sfx.play('thThud', p.id); }
  },

  // ---------- Ringtail Rex
  rexIn(st) { this.guard(st); const b = st.rex = this.coon(st, { x: 344 * T, y: st.top - 340, w: 40, h: 50, st: 'rex' }); st.gang.pop(); Object.assign(b, { st: 'drop', n: 0, t: 0, x0: 323 * T, x1: 347 * T, cd: 1, vy: 0, inv: 0 }); Cam.lock({ x: 317 * T, y: 0, w: 38 * T, h: 30 * T }); this.eye(1.3, 0.6); HUD.chapter('Ringtail Rex', 'Keep the gold away from him!'); },
  rexStep(st, dt) {
    const b = st.rex; if (!b || b.st === 'gone') return; const ps = G.players, s = st.sack, floor = st.top - b.h, cx = b.x + b.w / 2; b.t += dt; b.cd -= dt; b.inv -= dt; const go = k => { b.st = k; b.t = 0; };
    if (b.st === 'fly') { b.vy += 700 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.rot += dt * 9; if (b.t > 2) { go('gone'); this.edges(); HUD.chapter('To the Engine!', 'Pull the brake, both of you'); st.part = 6; this.sky(st, 'dawn', 'west'); } return; }
    b.vy += 1500 * dt; b.y += b.vy * dt; const land = b.y >= floor && b.vy > 0; if (b.y >= floor) { b.y = floor; if (b.vy > 0) b.vy = 0; }
    const carrier = s.s === 'held' ? ps[s.who] : null, tx = carrier ? thMid(carrier) : s.s === 'lie' || s.s === 'fly' ? s.x : cx, sp = [96, 122, 146][b.n] || 146; let vx = 0;
    // a toss over him: up he goes, and down he comes on his face
    if (['walk', 'wind', 'dash'].includes(b.st) && s.s === 'fly' && s.from >= 0 && s.t > 0.1 && Math.abs(s.x - cx) < 105) { go('leap'); b.vy = -330; b.jx = Math.sign(s.vx) * 50; Sfx.play('thCoon'); }
    if (b.st === 'drop') { if (land && b.t > 0.3) { fxShake(0.6); FX.dust(cx, st.top, 0, 24); FX.ring(cx, st.top, 90, '#ffe9b0', 6, 0.4); Sfx.play('thThud'); Sfx.play('thRex'); Cam.show(334 * T, 10.6 * T, 17 * T, 9.6 * T, 1.3); go('roar'); } }
    else if (b.st === 'roar') { if (b.t > 1.2) go('walk'); }
    else if (b.st === 'walk') {
      const d = tx - cx; vx = Math.abs(d) > 8 ? Math.sign(d) * sp : 0; b.face = Math.sign(d) || b.face;
      if (carrier && b.cd < 0 && Math.abs(d) < 330 && b.t > 2.2) { go('wind'); Sfx.play('thRex'); }
    } else if (b.st === 'wind') { b.face = Math.sign(tx - cx) || b.face; if (b.t > 0.55) { go('dash'); b.dir = b.face; } }
    else if (b.st === 'dash') { vx = b.dir * (300 + b.n * 25); if (Math.random() < dt * 30) FX.dust(cx, st.top, -b.dir, 2); if (b.t > 0.75 || cx < b.x0 + 24 || cx > b.x1 - 24) { b.cd = 3.2; go('walk'); } }
    else if (b.st === 'leap') { vx = b.jx; if (s.s === 'fly' && s.from >= 0 && Math.abs(s.x - cx) < 25 && s.y > b.y - 8 && s.y < b.y + 34) { Object.assign(s, { s: 'coon', by: b }); b.sack = true; FX.word('HA!', cx, b.y - 20, '#ff9a70', 26); Sfx.play('thRex'); } if (land) { if (b.sack) go('gloat'); else { go('dizzy'); FX.dust(cx, st.top, 0, 16); FX.word('Splat!', cx, st.top - 50, '#fff1c4', 24); Sfx.play('thThud'); fxShake(0.3); } } }
    else if (b.st === 'dizzy') { if (b.t > 2.9 - b.n * 0.25) { b.cd = 1.6; go('walk'); } }
    else if (b.st === 'gloat') { b.jx = 0; vx = Math.sign((b.x0 + b.x1) / 2 - cx) * 90; if (b.t > 7) { b.sack = false; this.popSack(st, cx, b.y - 10, 0, -300); b.cd = 2; go('walk'); } }
    else if (b.st === 'hurt') { vx = (b.jx || 0) * Math.max(0, 1 - b.t * 2); if (b.t > (b.long || 0.9)) { b.cd = 1.4; b.jx = 0; go('walk'); if (b.n === 1 && !b.long && this.once(st, 'help')) this.climb(st, 325 * T, 0); b.long = 0; } }
    b.x = clamp(b.x + vx * dt, b.x0, b.x1 - b.w); b.vx = vx;
    for (const p of ps) {
      if (!p.alive || p.x + p.w < b.x + 3 || p.x > b.x + b.w - 3 || p.y + p.h < b.y + 2 || p.y > b.y + b.h) continue; const d = Math.sign(thMid(p) - cx) || 1, on = p.vy > 60 && p.y + p.h < b.y + b.h * 0.8;
      if (on && (b.st === 'dizzy' || b.sack)) {
        p.vy = -560; p.jumping = false; p.y = b.y - p.h - 2; p.sx = 0.75; p.sy = 1.3; st.safe[p.id] = 0.7; FX.hit(cx, b.y, { k: 1.5, col: '#ffd98a' }); Sfx.play('thBonk'); Sfx.play('thRex'); hitStop(0.1);
        if (b.sack) { b.sack = false; this.grab(st, p, 'Got it back!'); go('hurt'); b.long = 1.9; b.jx = -d * 170; } else { b.n++; st.bonks++; FX.word(['', 'One!', 'Two!', 'Three!'][b.n], cx, b.y - 46, '#ffd447', 36); if (b.n >= 3) { go('fly'); b.vy = -640; b.vx = 330; b.rot = 0; if (!G.manual) G.slow = 0.35; st.slow = 0.7; Lumen.flash('#fff2c8', 0.6); Sfx.play('thCrash'); for (const e of st.gang) if (e.st === 'run') this.out(st, e, 1); } else go('hurt'); }
      } else if (on) { p.vy = -430; p.jumping = false; p.vx = (cx < b.x0 + 70 ? 1 : cx > b.x1 - 70 ? -1 : d) * 210; } // (off his head, and never into the corner)
      else if (st.safe[p.id] <= 0 && ['walk', 'dash', 'wind'].includes(b.st)) { if (this.held() === p.id) { b.sack = true; Object.assign(s, { s: 'coon', by: b, who: -1 }); FX.word('Mine!', cx, b.y - 20, '#ff9a70', 24); go('gloat'); Sfx.play('thRex'); } this.shove(st, p, d, 0.4, 300); Sfx.play('thBonk', p.id); }
    }
  },

  // the camera: how close, where in the picture the heroes stand, how far it looks ahead. (And never past the map's ends)
  eye(zoom, y, look = 120) { Object.assign(Cam.cfg, { zoom, y, look }); },
  edges() { Cam.lock({ x: T, y: 0, w: (TH.cols - 2) * T, h: TH.rows * T }); },

  // ---------- the brake, and the end of the line
  inCab: p => p.alive && p.x > 357 * T - 4 && p.y > 19.5 * T,
  brakeStep(st, dt) {
    const ps = G.players, q = st.brake; st.steam = (st.steam || 0) + dt;
    if (!q) { const both = ps.every(p => this.inCab(p)); if (both && this.once(st, 'cab')) this.eye(1.74, 0.56, 40); st.pull = ps.map(p => (this.inCab(p) && p.input.act && Math.abs(thMid(p) - 360 * T) < 60 ? 1 : 0)); st.lever = approach(st.lever, both && st.pull[0] && st.pull[1] ? 1 : (st.pull[0] + st.pull[1]) * 0.16, dt * (st.pull[0] && st.pull[1] ? 1.1 : 2.4)); if (st.lever >= 1) { const D = TH.v * 3.8 / 2; st.brake = { t: 0, X: st.roll + D + 372 * T + 26 }; st.segs.push({ x: st.roll + D + 351 * T, k: 'town' }); Sfx.play('thBrake'); fxShake(0.6); Cam.punch(0.08); this.eye(1, 0.55, 0); Cam.lead = { x: 385 * T, y: 17 * T }; HUD.title = null; } return; }
    q.t += dt; st.lever = 1; st.v = Math.max(0, TH.v * (1 - q.t / 3.8)); st.pull = [1, 1]; if (st.v > 0) { fxShake(0.12 * st.v / TH.v + 0.03); for (const x of [358, 361, 364, 367]) if (Math.random() < dt * 26) FX.sparks(x * T, TH.rail - 3, 3, '#ffcf5a', 3.5, 0.4, 420); } else if (this.once(st, 'stop')) { Sfx.play('thSteam'); Sfx.play('thMoo'); Sfx.play('roundWin'); FX.smoke(371 * T, TH.rail - 40, 18, 'rgba(255,255,255,0.85)', 26); Cam.kick(-9, 0); Cam.lead = null; Cam.show(10760, 330, 900, 506, 12); for (const p of ps) { p.vy = -420; p.grounded = false; } HUD.chapter('Tumbleweed Gulch', 'The gold is home'); if (st.sack.s === 'held') this.popSack(st, thMid(ps[st.sack.who]), st.top + 60, 0, -300); st.sack.s = 'gift'; st.sack.t = 0; }
    if (st.fired.stop) ps.forEach((p, k) => { p.x = approach(p.x, (358 + k * 1.9) * T, 90 * dt); if (p.grounded && Math.random() < dt * 1.6) { p.vy = -330; p.grounded = false; } });
    if (st.fired.stop && Math.random() < dt * 3) this.rocket(st, 364 * T + Math.random() * 640, 600, 130); if (q.t > 7.2) levelClear();
  },
};
