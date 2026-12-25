/* Pip & Bo - 8-3 Slot Machine Run (rebuilt Dec 2026): right through the inside of the biggest slot machine in the Lucky Palace.
   Two brakes: hold the action button and everything of your colour stands still (Pip: orange, Bo: blue). Reels stop, stampers and
   shutters stay up, belts rest. A brake gets hot after a while and has to cool, so the two of them take turns helping each other.
   1 The Hall         up a stack of coins and in at the slot: the machine swallows both
   2 Reel Alley       giant reels over the hopper; every picture is a ledge (bell: tickets, cherry: a trampoline, lemon: nothing),
                      then up two reels that roll down
   3 The Works        a big wheel, stampers, belts that run backwards, two wheels that hand you on
   4 The Three Sevens pull the lever together, hold your reel on a 7 at the same time: JACKPOT
   5 Run!             the coins come. Reels and shutters at full speed, then a ride on a silver tray on top of the flood: shutters,
                      up over the lip and down the great coin fall (it goes slow for a moment), dice that tumble across the tray
                      (each hops on their own), more shutters, out of the machine's mouth and into the hall
   The looks are in slot-machine-art.js. A machine part is one entry of st.parts (slotPart); its ledges are Movers. */
'use strict';

const SLOT = {
  brake: { on: 2.6, off: 1.1, back: 0.34 },         // seconds a brake lasts, seconds to cool, how cool it must be to grip again
  mouth: [22.4, 24], out: [31, 12], pit: [30, 26, 25], // the slot in the hall, where the tube lets go, how deep a fall is (alley, works, run)
  crush: { P: 1.7, up: 0.62, slam: 0.09, down: 0.36 },
  jack: { x: 187, y: 9.4, pic: 104, v: 4.4, vEnd: 1.7, stay: 1.4, n: 5, lever: [195.6, 14] },
  flood: { x0: 168, end: 252, v: [120, 238] },
  tray: { x0: 255, x1: 494, y: 19, w: 190, v: 455 }, out2: 494, hall: 34, E: 110,   // E: how far the hall at the end lies past column 384 (js/levels/world8/slot-machine-art.js)
  lip: 378, fall: [[352, 24.87, 0.277], [362, 26, -0.1], [378, 14.5, 0], [394, 28.6, 0.62], [402, 31, 0], [418, 28.2, -0.05], [440, 29.6, 0.02], [462, 26.8, -0.05], [480, 26.2, -0.05], [494, 23.66, -0.25]],   // the river's way from 352 on: [x, y, slope]
  dice: [403, 420, 428, 446, 451, 473],
  zones: [0, 27, 97, 171, 200, 494, 522],            // hall, alley, works, sevens, run, hall
  gates: [[277, 0], [291, 1], [305, 0], [317, 1], [331, 0], [335, 1], [349, 1], [414, 0], [417, 1], [440, 1], [443, 0], [462, 0], [465, 1], [483, 1]],
};
const SLOT_PICS = ['seven', 'cherry', 'bar', 'bell', 'lemon'];
const SLOT_LAND = Land.make(522, 40, m => {   // ('%': solid, and drawn by slot-rooms.js)
  // the hall
  m.fill(0, 30, 28, 10, '%'); m.put(2, 29, '1'); m.put(4, 29, '2'); m.fill(12, 28, 3, 2, '%'); m.fill(16, 26, 3, 4, '%'); m.fill(20, 28, 3, 2, '%'); m.fill(20, 23, 6, 1, '='); m.fill(26, 0, 2, 30, '%');
  // 2 reel alley
  m.fill(28, 0, 70, 1, '%'); m.fill(28, 22, 9, 18, '%'); m.fill(43, 22, 6, 18, '%'); m.fill(55, 19, 6, 21, '%'); m.fill(72, 19, 9, 21, '%'); m.fill(92, 6, 6, 34, '%'); m.fill(97, 0, 1, 2, '%'); m.fill(75, 9, 5, 1, '=');
  // 3 the works
  m.fill(98, 0, 74, 1, '%'); m.fill(98, 6, 5, 34, '%'); m.fill(113, 9, 14, 31, '%'); m.fill(127, 9, 16, 31, '%'); m.fill(143, 9, 3, 31, '%'); m.fill(166, 5, 6, 35, '%');
  // 4 the sevens
  m.fill(172, 0, 28, 2, '%'); m.fill(172, 8, 3, 32, '%'); m.fill(175, 11, 3, 29, '%'); m.fill(178, 14, 3, 26, '%'); m.fill(181, 17, 27, 23, '%'); m.fill(200, 0, 1, 13, '%'); m.fill(200, 13, 1, 4, '%'); m.fill(171, 0, 1, 1, '%');
  // 5 the run
  m.fill(201, 0, 293, 1, '%'); m.fill(214, 17, 6, 23, '%'); m.fill(220, 17, 8, 23, '%'); m.fill(228, 17, 7, 23, '%'); m.fill(246, 15, 7, 25, '%');
  m.fill(494, 34, 28, 6, '%');
});

{
  Object.assign(LEVELS.find(l => l.name === 'Slot Machine Run'), SLOT_LAND, {
    mode: 'slots', drawn: true, big: true, respawn: 'safe', recordName: 'Slot Machine Run 2', switches: {}, signs: [], outfit: 'luckycharms',
    cam: { zoom: 1.3, min: 0.68, look: 130, pad: [170, 110], y: 0.63 }, act: { label: 'brake' }, scenes: ['slotalley', 'slotworks', 'slotchute'], ownArt: ['='],
    theme: { scene: 'slotalley', look: { rays: 0.2, bloom: 0.42, lightTint: '#ffeed8' } },
    legend: { pip: '<kbd>A</kbd><kbd>D</kbd> move <kbd>W</kbd> jump', bo: '<kbd>←</kbd><kbd>→</kbd> move <kbd>↑</kbd> jump', pad: 'stick: move, <span data-glyph="jump"></span> jump, <span data-glyph="a"></span> hold:' },
    tip: 'Pip\'s brake stops everything orange, Bo\'s stops everything blue. Hold it for each other!',
    howTo: ['Hold the button to brake. A hot brake has to cool, so take turns.', 'Hop over the giant reels, then hold two sevens and run from the jackpot.'],
  });
}

Object.assign(Sfx.extra, {
  slotGrip(k) { this.tone(420 * k, 0.07, 'square', 0.03, 210 * k); this.noise(0.12, { f: 2600, to: 900, vol: 0.07 }); }, slotLet(k) { this.tone(240 * k, 0.07, 'triangle', 0.04, 380 * k); }, slotHot() { this.noise(0.5, { f: 5200, to: 1800, vol: 0.1 }); },
  slotTick(k) { this.tone(900 * k, 0.03, 'square', 0.016, 600 * k); }, slotStamp() { this.tone(80, 0.2, 'triangle', 0.13, 38); this.noise(0.12, { f: 900, to: 160, vol: 0.13 }); }, slotSquash() { this.tone(320, 0.26, 'sawtooth', 0.05, 70); this.noise(0.18, { f: 700, to: 120, vol: 0.14 }); },
  slotBell() { [1318, 1760].forEach((f, i) => this.tone(f, 0.5, 'sine', 0.05, null, i * 0.05)); }, slotBoing() { this.tone(180, 0.28, 'sine', 0.1, 640); this.tone(360, 0.16, 'triangle', 0.04, 900); }, slotSwallow(k) { this.tone(700 * k, 0.5, 'sine', 0.07, 120 * k); this.tone(1500, 0.08, 'triangle', 0.04, 2100, 0.5); this.noise(0.4, { f: 500, to: 1600, vol: 0.06 }); },
  slotCoin() { this.tone(2100 + Math.random() * 900, 0.07, 'triangle', 0.025, 2600); }, slotLever() { this.noise(0.1, { f: 1400, to: 300, vol: 0.13 }); this.tone(150, 0.2, 'square', 0.05, 90); this.tone(300, 0.3, 'triangle', 0.05, 620, 0.1); }, slotClunk(k) { this.tone(230 * k, 0.12, 'square', 0.06, 110 * k); this.tone(1200 * k, 0.1, 'triangle', 0.04, null, 0.02); },
  slotNope() { this.tone(260, 0.16, 'square', 0.035, 200); this.tone(200, 0.26, 'square', 0.035, 130, 0.16); }, slotJackpot() { [523, 659, 784, 1046, 1318, 1568].forEach((f, i) => { this.tone(f, 0.2, 'square', 0.035, null, i * 0.07); this.tone(f * 2, 0.4, 'triangle', 0.035, null, 0.45 + i * 0.05); }); }, slotBurst() { this.noise(0.9, { f: 1800, to: 90, vol: 0.28 }); this.tone(110, 0.7, 'sawtooth', 0.07, 34); },
  slotRoar() { this.noise(0.5, { f: 1500, to: 700, vol: 0.07 }); this.noise(0.5, { f: 240, to: 110, vol: 0.09 }); }, slotShutter() { this.tone(170, 0.12, 'square', 0.03, 260); this.noise(0.1, { f: 700, to: 1500, vol: 0.05 }); }, slotBonk() { this.tone(140, 0.22, 'triangle', 0.13, 60); this.tone(700, 0.2, 'square', 0.03, 200); this.noise(0.2, { f: 1800, to: 200, vol: 0.18 }); }, slotTray() { this.tone(1600, 0.5, 'sine', 0.05, 1500); this.tone(2400, 0.4, 'sine', 0.03, 2300); },
});

const slotCx = p => p.x + p.w / 2, slotFeet = p => p.y + p.h;
function slotTrayY(x) { // the coin river's height under the tray
  const X = x / T, F = SLOT.fall; if (X < F[0][0]) return (SLOT.tray.y + 3.4 * Math.sin((X - SLOT.tray.x0) * 0.075) * Math.min(1, (X - SLOT.tray.x0) / 20) + 5.5 * clamp((X - 330) / 40, 0, 1)) * T;
  let i = 0; while (i < F.length - 2 && X > F[i + 1][0]) i++; const a = F[i], b = F[i + 1], h = b[0] - a[0], u = Math.min(1, (X - a[0]) / h), v = 1 - u;
  return (a[1] * v * v * (1 + 2 * u) + b[1] * u * u * (3 - 2 * u) + h * u * v * (a[2] * v - b[2] * u)) * T;
}
function slotPart(st, o) {
  const m = Object.assign({ who: 0, k: 1, ease: 1, u: 0, t: 0, h: 0, near: 9 }, o); m.i = st.parts.length; st.parts.push(m);
  if (m.type === 'reel') { m.n = Math.ceil((m.y1 - m.y0) / m.gap) + 1; m.L = m.n * m.gap; m.led = Array.from({ length: m.n }, (_, i) => Movers.add({ kind: 'reel', part: m, pic: m.pics[i % m.pics.length], x: m.x - 60, y: 0, w: 120, h: 10, off: true, rung: 0 })); }
  if (m.type === 'wheel') m.led = Array.from({ length: m.n }, (_, i) => Movers.add({ kind: 'wheel', part: m, i, x: 0, y: 0, w: 78, h: 10 }));
  return m;
}

/* ---------- a part's step: k = how fast it runs (0 = the brake holds it) ---------- */
function slotPartStep(st, m, dt) {
  const b = st.brk[m.who], held = b.on && m.near < 780; m.k = approach(m.k, held ? 0 : 1, dt * (held ? 9 : 3)); if (held && !m.held) m.grip = 1; m.held = held; m.grip = Math.max(0, (m.grip || 0) - dt * 3);
  if (m.type === 'reel') {
    m.u += m.v * m.k * m.ease * dt; m.led.forEach((q, i) => {
      const y = m.y0 - m.gap + (((m.u + i * m.gap) % m.L) + m.L) % m.L, wrap = Math.abs(y - q.y) > m.gap; if (wrap) { for (const p of G.players) if (p.onMover === q) p.onMover = null; q.off = true; } Movers.to(q, q.x, y); q.off = q.pic === 'lemon' || y < m.y0 + 4 || y > m.y1 - 4;
    });
  } else if (m.type === 'wheel') { m.u += m.v * m.k * m.ease * dt; m.led.forEach((q, i) => { const a = m.u + i / m.n * Math.PI * 2; Movers.to(q, m.x + Math.cos(a) * m.r - 39, m.y + Math.sin(a) * m.r); }); }
  else if (m.type === 'crush') {
    const C = SLOT.crush, h0 = m.h; m.t += dt * m.ease; let h; const u = m.t % C.P; if (held) { h = 0; m.t = 0; } else h = u < C.up ? 0 : u < C.up + C.slam ? (u - C.up) / C.slam : u < C.up + C.slam + C.down ? 1 : 1 - (u - C.up - C.slam - C.down) / (C.P - C.up - C.slam - C.down);
    m.h = held ? approach(m.h, 0, dt * 7) : h > m.h ? h : approach(m.h, h, dt * 7); m.shake = !held && u > C.up - 0.24 && u < C.up ? 1 : 0; m.slam = m.h > h0 + 0.01; if (m.h >= 1 && h0 < 1) { m.near < 520 && slotFx('stamp', m); }
  } else if (m.type === 'gate') { const was = m.h; m.h = m.broke ? 0 : approach(m.h, held ? 0 : 1, dt * (held ? 7 : 3.4)); if (held && was >= 1) slotFx('shutter', m); m.slam = false; }
  else if (m.type === 'belt') { m.u += m.v * m.k * m.ease * dt; for (const p of G.players) if (p.alive && p.grounded && Math.abs(slotFeet(p) - m.y) < 2 && slotCx(p) > m.x0 && slotCx(p) < m.x1) moveX(p, m.v * m.k * m.ease * dt, true); }
  if (m.type === 'crush' || m.type === 'gate') {
    const y = m.y0 + (m.y1 - m.y0) * m.h; for (const p of G.players) {
      if (!p.alive || p.hide || p.x + p.w < m.x - m.w / 2 || p.x > m.x + m.w / 2 || p.y > y - 2 || slotFeet(p) < m.y0) continue; const s = slotCx(p) < m.x ? -1 : 1;
      if (m.slam && !(p.stun > 0.2)) { p.stun = 0.75; p.sx = 1.7; p.sy = 0.4; st.n.squash++; slotFx('squash', p); } p.x = s < 0 ? m.x - m.w / 2 - p.w - 0.5 : m.x + m.w / 2 + 0.5; if (p.vx * s < 0) p.vx = 0;
    }
  }
}

MODES.slots = {
  medals: { bronze: 'Ride the jackpot out of the machine', goals: [{ key: 'time', gold: 145, silver: 235 }, { key: 'tickets', gold: 54, silver: 32, more: true, word: 'ticket' }, { key: 'falls', gold: 3, silver: 8, word: 'fall' }] },
  medalValues() { return { tickets: Pickups.got + G.mst.extra }; },
  stats() { const n = G.mst.n; return [{ label: 'Tickets', value: String(Pickups.got + G.mst.extra) }, { label: 'Seconds braked for each other', value: String(Math.round(n.brake)) }, { label: 'Flattened by a stamper', value: String(n.squash) }]; },
  testPart: 0,

  setup(st) {
    Object.assign(st, { parts: [], brk: [0, 1].map(k => ({ k, on: false, lin: 1, hot: false, t: 0 })), n: { squash: 0, brake: 0 }, extra: 0, part: 0, tube: [null, null], seen: {}, done: 0, vy: [0, 0], ride: null, flood: null, spill: [], jack: { state: 'idle', pull: 0, t: 0, x: SLOT.jack.x * T, y: SLOT.jack.y * T, reels: [0, 1, 2].map(i => ({ pos: i * 1.7 + 0.4, k: 1, on: 0, sq: 0 })), spin: 0 } });
    const P = o => slotPart(st, o), X = x => x * T;
    // reel alley: every reel is 120 wide, its picture ledges `gap` apart
    P({ type: 'reel', who: 0, x: X(40), y0: X(8), y1: X(31), v: 165, gap: 126, pics: ['bar', 'bell', 'seven', 'bar', 'cherry'] });
    P({ type: 'reel', who: 1, x: X(52), y0: X(7), y1: X(31), v: -165, gap: 126, pics: ['seven', 'bar', 'bell', 'bar', 'lemon'] });
    P({ type: 'reel', who: 0, x: X(64), y0: X(6), y1: X(31), v: 200, gap: 126, pics: ['bar', 'seven', 'bell', 'bar', 'bar'] }); P({ type: 'reel', who: 1, x: X(69), y0: X(6), y1: X(31), v: -200, gap: 126, pics: ['seven', 'bar', 'bell', 'bar', 'bar'] });
    P({ type: 'crush', who: 0, x: X(76.6), w: 74, y0: X(10), y1: X(19) });
    P({ type: 'reel', who: 0, x: X(84), y0: X(1), y1: X(31), v: 128, gap: 88, pics: ['bar', 'seven', 'bar', 'bell', 'bar', 'bar'] }); P({ type: 'reel', who: 1, x: X(89), y0: X(1), y1: X(31), v: 128, gap: 88, pics: ['bar', 'bar', 'bell', 'bar', 'seven', 'bar'] });
    // the works
    P({ type: 'wheel', who: 0, x: X(108), y: X(8.4), r: 124, n: 6, v: 0.85 });
    P({ type: 'crush', who: 1, x: X(116.6), w: 74, y0: X(1), y1: X(9), t: 0.5 }); P({ type: 'crush', who: 0, x: X(120.4), w: 74, y0: X(1), y1: X(9), t: 1 }); P({ type: 'crush', who: 1, x: X(124.2), w: 74, y0: X(1), y1: X(9), t: 1.5 });
    P({ type: 'belt', who: 0, x0: X(127), x1: X(135), y: X(9), v: -285 }); P({ type: 'belt', who: 1, x0: X(135), x1: X(143), y: X(9), v: -285 });
    P({ type: 'wheel', who: 1, x: X(151), y: X(8.6), r: 124, n: 6, v: 0.8 }); P({ type: 'wheel', who: 0, x: X(161), y: X(6.6), r: 124, n: 6, v: -0.8 });
    // the run
    P({ type: 'gate', who: 0, x: X(205), w: 40, y0: X(1), y1: X(17) }); P({ type: 'reel', who: 1, x: X(211), y0: X(4), y1: X(27), v: 190, gap: 110, pics: ['bar', 'seven', 'bar', 'bell'] });
    P({ type: 'belt', who: 0, x0: X(220), x1: X(228), y: X(17), v: -285 }); P({ type: 'gate', who: 1, x: X(231), w: 40, y0: X(1), y1: X(17) });
    P({ type: 'reel', who: 0, x: X(238), y0: X(3), y1: X(27), v: -190, gap: 110, pics: ['bar', 'bell', 'bar', 'seven'] }); P({ type: 'reel', who: 1, x: X(243), y0: X(3), y1: X(27), v: 190, gap: 110, pics: ['seven', 'bar', 'bar', 'bell'] });
    for (const [x, who] of SLOT.gates) P({ type: 'gate', who, x: X(x), w: 40, y0: X(1), y1: slotTrayY(X(x)) + 6, ride: true });
    for (const m of st.parts) if (m.led) slotPartStep(st, Object.assign(m, { near: 9 }), 0);
    // the lever's ball, the tray, the heap in the hall
    st.ball = Movers.add({ kind: 'ball', x: X(SLOT.jack.lever[0]) - 36, y: X(SLOT.jack.lever[1]), w: 72, h: 12 }); st.tray = Movers.add({ kind: 'tray', x: X(SLOT.tray.x0), y: X(SLOT.tray.y), w: SLOT.tray.w, h: 12 }); st.heap = Movers.add({ kind: 'heap', x: X(393 + SLOT.E), y: X(SLOT.hall - 3.4), w: 330, h: 20 });
    st.dice = SLOT.dice.map((x, i) => ({ i, x: X(x), v: 0, y: 0, a: i, s: 'wait', hit: [0, 0], t: 0 }));
    const A = (n, x0, y0, x1, y1, up) => Pickups.line('ticket', n, X(x0), X(y0), X(x1), X(y1), up || 0);
    A(3, 13.4, 26.4, 17.4, 23.6, 14); A(2, 31, 20.8, 34, 20.8); A(3, 38, 19.6, 42, 19.6, 26); A(3, 50, 18.6, 54, 16.4, 20); A(4, 62.4, 16.4, 70.8, 16.4, 44); A(5, 75.4, 7.8, 79.4, 7.8); A(3, 84, 16, 84, 9); A(3, 89, 13, 89, 6); A(2, 94, 4.8, 96, 4.8);
    A(5, 104.2, 3.8, 111.8, 3.8, 34); A(3, 118.5, 7.4, 122.3, 7.4); A(3, 129, 7.6, 133, 7.6, 24); A(3, 137, 7.6, 141, 7.6, 24); A(4, 147.4, 3.6, 154.6, 3.6, 26); A(3, 158, 1.9, 164, 1.9, 12); A(3, 174, 6.6, 180, 12.4);
    A(4, 208.6, 14.4, 213.4, 14.4, 36); A(3, 221.6, 15.6, 226.4, 15.6, 22); A(5, 235.6, 12.6, 245.4, 12, 40); for (const x of [269, 284, 298, 311, 324, 342, 409, 424.5, 432.5, 450.5, 456, 477]) for (let i = 0; i < 3; i++) Pickups.add('ticket', X(x + i * 1.5), slotTrayY(X(x + i * 1.5)) - 74 - (i === 1 ? 14 : 0), { ride: 1 });
    for (let i = 0; i < 7; i++) { const x = 377 + i * 2.1; Pickups.add('ticket', X(x), X(12 + Math.pow(i / 6, 2) * 9), { ride: 1 }); }
    if (this.testPart) { const s = [0, [32, 22], [100, 6], [184, 17], [203, 17], [250, 15], [250, 15]][this.testPart]; G.players.forEach((p, k) => { p.x = s[0] * T + k * 28; p.y = s[1] * T - PH; }); if (this.testPart >= 4) { this.door(false); st.jack.state = 'won'; st.jack.t = 9; st.flood = { x: (s[0] - 24) * T, t: 0 }; } }
  },

  // ---------- every step, before the heroes move
  pre(dt) {
    const st = G.mst, ps = G.players; st.t = (st.t || 0) + dt; ps.forEach((p, k) => { st.vy[k] = p.grounded ? 0 : p.vy; });
    for (const b of st.brk) {
      const p = ps[b.k], want = G.mode === 'play' && p.alive && !p.hide && p.input.act; p.pendingAct = false; b.t += dt; const was = b.on; b.on = want && !b.hot && b.lin > 0;
      if (b.on) { b.lin -= dt / SLOT.brake.on; if (st.parts.some(m => m.who === b.k && m.near < 420)) st.n.brake += dt; if (b.lin <= 0) { b.lin = 0; b.hot = true; b.on = false; slotFx('hot', p); } } else { b.lin = Math.min(1, b.lin + dt / SLOT.brake.off); if (b.hot && b.lin > SLOT.brake.back && !want) b.hot = false; if (b.hot && b.lin >= 1) b.hot = false; }
      if (b.on !== was) { b.t = 0; slotFx(b.on ? 'grip' : 'let', p); }
    }
    for (const m of st.parts) { const x = m.x || (m.x0 + m.x1) / 2, hw = m.type === 'belt' ? (m.x1 - m.x0) / 2 : m.type === 'wheel' ? m.r : 60; m.near = Math.min(...ps.map(p => (p.alive ? Math.abs(slotCx(p) - x) - hw : 1e4))); if (m.near < 1500 || m.led && m.near < 2400) slotPartStep(st, m, dt); }
    this.lever(st, dt); if (st.flood) this.floodStep(st, dt); if (st.ride) this.rideStep(st, dt);
    for (const k of [0, 1]) if (st.tube[k]) this.tubeStep(st, ps[k], st.tube[k], dt);
  },
  // swallowed by the slot: down a tube and out in the alley
  tubeStep(st, p, q, dt) {
    q.t += dt; p.hide = true; p.vx = p.vy = 0; p.offT = 0.1; const u = clamp(q.t / 0.95, 0, 1), e = u * u * (3 - 2 * u), x0 = 24 * T, y0 = 21.6 * T, x1 = SLOT.out[0] * T, y1 = SLOT.out[1] * T; p.x = x0 + (x1 - x0) * e - p.w / 2; p.y = y0 + (y1 - y0) * e - Math.sin(u * 3.14) * 60;
    if (u >= 1) { st.tube[p.id] = null; p.hide = false; p.vx = 90 + p.id * 70; p.vy = 60; slotFx('spit', p); }
  },

  // ---------- the lever and the three sevens
  lever(st, dt) {
    const j = st.jack, ps = G.players, B = st.ball, on = ps.map(p => p.alive && p.onMover === B), n = (on[0] ? 1 : 0) + (on[1] ? 1 : 0), yb = SLOT.jack.lever[1] * T; j.t += dt;
    const want = j.state === 'idle' ? (n === 2 ? 1 : n ? 0.34 : 0) : j.state === 'spin' && j.t < 0.7 ? 1 : 0; j.pull = approach(j.pull, want, dt * (want > j.pull ? 4.6 : 1.6)); Movers.to(B, B.x, yb + j.pull * 56);
    if (j.state === 'idle' && j.pull >= 1) { j.state = 'spin'; j.t = 0; for (const r of j.reels) r.k = 1; slotFx('lever'); ps.forEach(p => { p.vy = -420; p.onMover = null; p.offT = 0.1; p.grounded = false; }); }
    if (j.state === 'spin') {
      const J = SLOT.jack, v = Math.max(J.vEnd, J.v - j.t * 0.11), hold = [st.brk[0].on, null, st.brk[1].on], [a, m, b] = j.reels;
      j.reels.forEach((r, i) => {
        r.sq = Math.max(0, r.sq - dt * 4); if (i === 1) return; const s = Math.round(r.pos), pic = SLOT_PICS[((s % J.n) + J.n) % J.n];
        if (hold[i] && j.t > 0.4 && !r.on) { r.on = 1; r.to = s; r.sq = 1; r.pic = pic; slotFx('stop', { i, pic }); }
        // a seven stays in its window for a moment after its brake lets go, and longer the longer this takes: the two need not
        // stop them in the very same second, and a hot brake may cool down
        if (r.on && !hold[i] && !j.lock && (r.stay -= dt) <= 0) { r.on = 0; r.pic = null; } if (hold[i] || j.lock) r.stay = r.pic === 'seven' ? Math.min(3.4, J.stay + j.t * 0.06) : 0;
        r.pos += r.on ? (r.to - r.pos) * Math.min(1, dt * 22) : v * dt;
      });
      // two sevens: they lock, and the one in the middle rolls in by itself
      if (!j.lock && a.on && b.on && a.pic === 'seven' && b.pic === 'seven') { j.lock = 1; m.on = 1; m.t = 0; const c = Math.ceil(m.pos / J.n) * J.n; m.from = m.pos; m.to = c + (c - m.pos < 2.2 ? J.n : 0); slotFx('both'); }
      if (j.lock) { m.t += dt; const u = clamp(m.t / 1.15, 0, 1), e = 1 - Math.pow(1 - u, 2.4), was = Math.floor(m.pos); m.pos = m.from + (m.to - m.from) * e; if (Math.floor(m.pos) !== was) Sfx.play('slotTick', 1 + u); if (u >= 1) this.win(st); } else m.pos += v * 1.7 * dt;
    }
    if (j.state === 'won') { j.spout = Math.max(0, 1.6 - j.t); if (j.t > 1.9 && !st.flood) { this.door(false); st.flood = { x: SLOT.flood.x0 * T, t: 0 }; slotFx('burst'); HUD.chapter('Run!', 'Here come the coins'); } }
  },
  win(st) { const j = st.jack; j.state = 'won'; j.t = 0; for (const r of j.reels) r.on = 1; slotFx('jackpot'); HUD.chapter('JACKPOT!', 'Uh-oh'); },
  door(shut) { const G2 = G.level.grid; for (let y = 13; y < 17; y++) G2[y][200] = shut ? '%' : '.'; },

  // ---------- the coins
  floodStep(st, dt) {
    const f = st.flood, ps = G.players, F = SLOT.flood; f.t += dt; if (st.ride) { f.x = st.tray.x + 8; return; }
    const last = Math.min(...ps.map(p => (p.alive ? p.x : G.spawnPts[p.id].x))), gap = last - f.x; f.x = Math.min(F.end * T, f.x + clamp(70 + gap * 0.32, F.v[0], F.v[1]) * dt); f.rum = (f.rum || 0) - dt; if (f.rum <= 0) { f.rum = 0.42; Sfx.play('slotRoar'); } if (gap < 560) fxShake(0.05);
    for (const p of ps) if (p.alive && p.x < f.x - 6 && !(f['cd' + p.id] > 0)) { f['cd' + p.id] = 0.9; p.vy = -640; p.vx = 340; p.grounded = false; p.onMover = null; p.offT = 0.12; f['push' + p.id] = 0.45; st.caught = (st.caught || 0) + 1; slotFx('scoop', p); }
    for (const p of ps) { f['cd' + p.id] = (f['cd' + p.id] || 0) - dt; if (f['push' + p.id] > 0) { f['push' + p.id] -= dt; p.vx = Math.max(p.vx, 300); } }
    // both on the tray (or the coins are there and one is): off it goes, with everybody
    const on = ps.map(p => p.alive && p.onMover === st.tray); st.trayT = on[0] && on[1] ? (st.trayT || 0) + dt : on[0] || on[1] ? (st.trayT || 0) + (f.x > (F.end - 3) * T ? dt * 0.4 : 0) : 0; if (st.trayT > 0.35) { st.ride = { v: 120, t: 0, bonk: 0, lost: 0 }; ps.forEach((p, k) => { if (!on[k]) { p.alive = true; p.respawnT = 0; p.x = st.tray.x + 60 + k * 50; p.y = st.tray.y - p.h; p.vx = p.vy = 0; } }); slotFx('tray'); HUD.chapter('Coin Surf', 'Hold the shutters open'); }
  },
  rideStep(st, dt) {
    const r = st.ride, m = st.tray, ps = G.players; r.t += dt; r.bonk = Math.max(0, r.bonk - dt); if (r.over) { r.over += dt; return; } const X = (m.x + m.w / 2) / T, dip = clamp((slotTrayY(m.x + m.w / 2 + 20) - slotTrayY(m.x + m.w / 2 - 20)) / 40, -1, 1.4), want = r.bonk > 0 ? 30 : SLOT.tray.v + Math.max(0, dip) * 130; r.dip = dip;
    if (!r.lip && X > SLOT.lip - 9) { r.lip = 1; HUD.chapter('The Coin Fall', 'Hop over the dice'); } if (r.lip === 1 && X > SLOT.lip) { r.lip = 2; r.slow = 0.75; ps.forEach((p, k) => { if (p.alive && p.onMover === m) { p.vy = -470 - k * 60; p.onMover = null; p.grounded = false; p.offT = 0.12; } }); slotFx('lip'); }
    if (r.lip === 2 && X > SLOT.fall[4][0] - 3) { r.lip = 3; slotFx('land'); } if (r.slow > 0) { r.slow -= dt; G.slow = r.slow > 0 ? 0.55 : 1; } r.v = approach(r.v, want, dt * (want > r.v ? 420 : 4000)); const x = m.x + r.v * dt; Movers.to(m, x, slotTrayY(x + m.w / 2));
    // a hop goes along with the tray, and nobody flies past its ends
    for (const p of ps) if (p.alive && p.onMover !== m) { p.x = clamp(p.x + r.v * dt, x + 2, x + m.w - p.w - 2); if (slotFeet(p) > m.y + 6 && p.vy >= 0) { p.y = m.y - p.h - 1; p.vy = 0; } }
    for (const g of st.parts) if (g.ride && !g.broke && x + m.w > g.x - 16 && x < g.x && g.h > 0.42) { g.broke = 1; r.bonk = 0.55; st.n.bonk = (st.n.bonk || 0) + 1; const l = Math.min(3, Pickups.got + st.extra); st.extra -= l; r.lost += l; slotFx('bonk', g); ps.forEach(p => { p.stun = 0.35; p.vy = -330; p.vx = -120; p.onMover = null; p.offT = 0.1; }); }
    this.diceStep(st, r, m, dt);
    // nobody is left behind: who drops into the coins bobs up on the tray again
    for (const p of ps) if (p.alive && slotFeet(p) > m.y + 120) kill(p);
    if (x + m.w > (SLOT.out2 - 1) * T) { r.over = 0.001; m.off = true; G.slow = 1; ps.forEach((p, k) => { p.alive = true; p.respawnT = 0; p.x = Math.max(p.x, m.x + 60 + k * 40); p.y = Math.min(p.y, m.y - 40); p.vy = -760 - k * 60; p.onMover = null; p.grounded = false; p.offT = 0.15; }); slotFx('out'); }
  },

  // dice tumble in the river, slower than the tray: they roll right across it, and each of the two hops on their own
  diceStep(st, r, m, dt) {
    for (const d of st.dice) {
      if (d.s === 'wait') { if (m.x + m.w > d.x - 760) { d.s = 'roll'; d.v = 60; } else { d.y = slotTrayY(d.x); continue; } } if (d.s === 'gone') continue;
      d.t += dt; if (d.s === 'fly') { d.vy += 1500 * dt; d.x += d.v * dt; d.y += d.vy * dt; d.a += dt * 11; if (d.t > 1.4) d.s = 'gone'; continue; }
      d.x += d.v * dt; d.a += dt * 3.2; d.y = slotTrayY(d.x) - 3; if (d.x < m.x - 260) { d.s = 'gone'; continue; }
      let n = 0; for (const p of G.players) {
        const off = slotCx(p) - d.x; if (p.alive && !d.hit[p.id] && Math.abs(off) < 27 && slotFeet(p) > d.y - 33 && !(p.stun > 0.1)) { d.hit[p.id] = 1; p.stun = 0.55; p.vy = -360; p.vx = -150; p.onMover = null; p.grounded = false; p.offT = 0.1; const l = Math.min(2, Pickups.got + st.extra); st.extra -= l; r.lost += l; Object.assign(d, { s: 'fly', t: 0, v: r.v + 170, vy: -520 }); st.n.dice = (st.n.dice || 0) + 1; slotFx('dice', Object.assign(p, {})); break; }
        if (!d.hit[p.id] && off > 30) n++;
      }
      if (n === 2 && !d.ok && d.s === 'roll') { d.ok = 1; st.extra++; slotFx('hop', d); }
    }
  },

  // ---------- after the heroes moved
  step(dt) {
    const st = G.mst, ps = G.players; for (const q of Pickups.step()) slotFx('ticket', q);
    ps.forEach((p, k) => {
      const m = p.onMover; if (p.alive && m && m !== st.last?.[k]) this.landOn(st, p, m, st.vy[k]); (st.last || (st.last = []))[k] = m || null;
      if (!st.tube[k] && p.alive && p.x > SLOT.mouth[0] * T && p.x < 25.4 * T && Math.abs(slotFeet(p) - 23 * T) < 3) { st.tube[k] = { t: 0 }; slotFx('swallow', p); }
      const X = slotCx(p) / T, pit = X < 98 ? 31 : X < 172 ? 24 : 26; if (p.alive && X < 253 && X > 28 && slotFeet(p) > pit * T) { slotFx('pit', p); kill(p); }
      const b = st.brk[k]; p.mood = p.stun > 0 ? 'wow' : st.done ? 'happy' : st.flood && !st.ride ? 'scared' : b.on ? 'fierce' : st.ride ? 'happy' : null; p.pose = st.done ? 'cheer' : ''; p.hands = b.on && p.alive && !p.hide && !st.done ? [[-9, -20], [(p.face || 1) * 6, -42]] : null;
    });
    const far = Math.max(...ps.map(p => (p.alive && !p.hide ? slotCx(p) : 0))) / T, z = far < 27 ? 0 : far < 97.5 ? 1 : far < 171.5 ? 2 : far < 200 ? 3 : 4, names = [null, ['Reel Alley', 'Your brake holds your colour'], ['The Works', 'Mind the stampers'], ['The Three Sevens', 'Pull the lever together']];
    if (z > st.part) { st.part = z; if (names[z]) HUD.chapter(...names[z]); if (z === 1) Cam.show(28 * T, 5 * T, 32 * T, 20 * T, 1.4); if (z === 3) Cam.show(171 * T, 1 * T, 29 * T, 17 * T, 2); }
    // the camera: ahead of the tray, and the whole wall while the reels spin
    if (st.ride && !st.ride.over) { const X = st.tray.x / T, k = clamp((X - 356) / 14, 0, 1) * clamp((408 - X) / 12, 0, 1), w = 1010 + 230 * k, h = w * 0.5625, x = st.tray.x - 210 - 20 * k + Math.min(120, st.ride.t * 90); Cam.show(x, st.tray.y - h * (0.66 - 0.2 * k), w, h, 0.3); } else if (st.ride) { const w = 860, h = w * 0.5625, cx = clamp(Math.max(ps[0].x, ps[1].x), (384 + SLOT.E) * T, (398 + SLOT.E) * T); Cam.show(cx - w / 2, SLOT.hall * T - h + 60, w, h, 0.3); }
    if (st.jack.state === 'spin' || (st.jack.state === 'won' && st.jack.t < 1.7)) Cam.show(178.5 * T, 2.4 * T, 22 * T, 15.4 * T, 0.3);
    // out in the hall, on the heap
    if (st.ride && st.ride.over) { ps.forEach((p, k) => { if (p.x < (392 + SLOT.E) * T && !p.grounded) p.vx = Math.max(p.vx, 430 + k * 60); }); if (!st.done && ps.every(p => p.alive && p.grounded) && st.ride.over > 0.5) { st.done = 0.001; slotFx('win'); } if (st.ride.over > 6 && !st.done) st.done = 0.001; }
    if (st.done) { st.done += dt; if (st.done > 1.9) levelClear(); }
  },
  landOn(st, p, m, vy) {
    if (m.kind === 'reel') { if (m.pic === 'cherry' && vy > 120) { p.vy = -Math.sqrt(2 * PHYS.g * 172); p.jumping = false; p.onMover = null; p.grounded = false; p.offT = 0.1; p.sx = 0.7; p.sy = 1.4; m.sq = 1; slotFx('boing', p); } else if (m.pic === 'bell' && vy > 60 && !(m.rung > st.t)) { m.rung = st.t + 2.5; m.sq = 1; if ((m.n = (m.n || 0) + 1) < 3) { st.extra++; slotFx('bell', p); } else Sfx.play('slotBell'); } else m.sq = 0.6; }
    if (m.kind === 'heap') slotFx('heap', p); if (m.kind === 'tray') Sfx.play('slotTray');
  },
  onKill(p) {
    const st = G.mst; if (st.ride && !st.ride.over) { G.safe[p.id] = null; G.spawnPts[p.id] = { x: st.tray.x + 40 + p.id * 60, y: st.tray.y - 60 }; p.trayBack = 1; return; }
    // every fall makes the parts around it run a little slower; one fall a whole part behind the partner, two far behind or three
    // just behind, and one comes back where the partner last stood on firm ground
    for (const m of st.parts) if (!m.ride && Math.abs((m.x || (m.x0 + m.x1) / 2) - p.x) < 340) m.ease = Math.max(0.55, (m.ease || 1) - 0.09);
    const o = G.players[1 - p.id], q = G.safe[o.id], n = st.behind || (st.behind = [0, 0]), far = q ? q.x - p.x : 0;
    if (!st.flood && far > 90) { if ((n[p.id] += far > 1100 ? 3 : far > 700 ? 1.5 : 1) >= 3) { n[p.id] = 0; G.safe[p.id] = null; G.spawnPts[p.id] = { x: q.x, y: q.y }; return; } } else n[p.id] = 0;
    if (!st.flood) return; const s = [[202, 17], [215, 17], [229, 17], [248, 15]].filter(q => q[0] * T <= Math.max(p.x, G.safe[p.id] ? G.safe[p.id].x + 30 : 0)).pop() || [202, 17]; G.safe[p.id] = null; G.spawnPts[p.id] = { x: s[0] * T + p.id * 26, y: s[1] * T - PH }; st.flood.x = Math.min(st.flood.x, s[0] * T - 330);
  },

  backdrop() { return SLOTA.backdrop(G.mst); }, back() { SLOTA.back(G.mst); }, draw() { SLOTA.draw(G.mst); }, drawTop() { SLOTA.top(G.mst); }, hud() { SLOTA.hud(G.mst); },
};
/* ===== end of the rules ===== */
