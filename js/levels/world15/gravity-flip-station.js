/* Pip & Bo - 15-2 Gravity Flip Station (rebuilt Dec 2026): one long run through a space station that is about to fall apart.
   Your action turns your PARTNER's gravity upside down, any time, anywhere. Nobody can turn their own: you watch your friend's
   path as closely as yours. A hero who gets zapped comes back in a bubble to the other one; both zapped = back to the last beacon.
   1 Docking Bay      cargo and live floors on the floor and on the ceiling; a door that needs one of you on each.
   2 Upside-Down Garden   snapping plants, robots to land on, balls of water that hold you.
   3 Ring Line        a train that runs on two rails, one car under you and one over you. Half curtains of laser; cars break off.
   4 The Shaft        you fall UP 2300 px past cups, live ledges and a drone.
   5 The Core         the arms of the reactor sweep the room; three pairs of plates vent it. Too late.
   6 Meltdown         the fire comes after you: closing doors, two decks, a stretch without gravity (your flips are your friend's
                      engine), holes in the hull, the last door.
   7 The pod          and the station goes up behind you.
   Rooms, blocks and dangers are lists made by gravCourse(); GRAV has the numbers. The paintings are in gravity-flip-art.js. */
'use strict';

const GRAV = { g: 1500, run: 215, dash: 256, acc: 2100, air: 1350, jump: 505, cap: 600, cool: 0.3, HW: 11, HH: 13, WH: 3300, off: 0.95, far: 800, swim: { g: 430, cap: 215, v: 238 }, tram: { w: 440, v: 352, acc: 210 }, arm: 390 };

function gravCourse() {
  const C = { P: [], B: [], Z: [], E: [], D: [], K: [], S: [], bits: [], at: {} }; let x = 0, r = null;
  const X = dx => r.x0 + dx, sideY = (s, h) => (s > 0 ? r.f - h : r.c), lane = (s, d) => (s > 0 ? r.f - d : r.c + d);
  const U = {
    room(w, c, f, style, o) { r = Object.assign({ x0: x, x1: x + w, c, f, style, n: C.P.length }, o); C.P.push(r); x += w; return r; },
    sec(k, title, sub) { C.S.push({ x, k, title, sub }); C.at[k] = x; },
    ck(dx, o) { C.K.push(Object.assign({ x: X(dx), y: r.f - 13, g: 1, n: C.K.length }, o)); },
    block(dx, s, h, w, k, o) { C.B.push(Object.assign({ x: X(dx), y: sideY(s, h), w, h, k, s, n: C.B.length }, o)); },
    zap(dx, s, w, y) { C.Z.push({ x: X(dx), y: y === undefined ? sideY(s, 11) : s > 0 ? y - 11 : y, w, h: 11, s, n: C.Z.length }); },
    ent(k, dx, o) { const e = Object.assign({ k, x: X(dx), n: C.E.length }, o); C.E.push(e); return e; },
    bit(px, py) { C.bits.push([px, py]); },
    row(dx, s, n, gap = 34, d = 16) { for (let i = 0; i < n; i++) this.bit(X(dx + i * gap), lane(s, d)); },
    // bits along the way a hero falls from one side to the other
    fall(dx, s, n = 5, w = 120) { for (let i = 0; i < n; i++) { const u = (i + 0.4) / n, a = lane(s, 26), b = lane(-s, 26); this.bit(X(dx + u * w), a + (b - a) * u * u * (1.6 - 0.6 * u)); } },
    hop(dx, s, w = 110, n = 4, up = 84) { for (let i = 0; i < n; i++) { const u = (i + 0.5) / n; this.bit(X(dx + (u - 0.5) * w), lane(s, 16 + Math.sin(u * Math.PI) * up)); } },
    door(dx, pa, pb, o) { const d = Object.assign({ x: X(dx), c: r.c, f: r.f, n: C.D.length, u: 0, t: 0, done: false, pl: [{ x: X(pa), s: 1, y: r.f }, { x: X(pb), s: -1, y: r.c }] }, o); C.D.push(d); return d; },
  };

  // ---------- 1 Docking Bay
  U.sec('dock', 'Docking Bay', 'Your action flips your friend'); U.room(3080, 2560, 2820, 'dock'); U.ck(190);
  U.row(270, 1, 3); U.fall(350, 1); U.block(490, 1, 150, 72, 'crate'); U.row(490, -1, 3, 36);
  U.fall(700, -1); U.block(850, -1, 150, 72, 'crate'); U.row(850, 1, 3, 36);
  U.zap(1080, 1, 240); U.fall(960, 1); U.row(1100, -1, 6, 38); U.fall(1330, -1); U.block(1490, -1, 170, 56, 'steel');
  U.block(1700, 1, 46, 46, 'box'); U.block(1700, -1, 46, 46, 'box'); U.hop(1723, 1); U.hop(1723, -1);
  U.ck(1850); U.door(2080, 1985, 1985);
  U.block(2190, 0, 0, 0, 'shelf', { y: 2681, h: 18, w: 720 }); C.at.deck = X(2190);
  U.zap(2310, 1, 130); U.zap(2560, -1, 130, 2699); U.zap(2790, 1, 100); U.zap(2380, 1, 130, 2681); U.zap(2640, -1, 130);
  for (const [a, y] of [[2350, 2716], [2375, 2716], [2400, 2716], [2600, 2804], [2625, 2804], [2650, 2804], [2420, 2578], [2445, 2578], [2470, 2578], [2680, 2664], [2705, 2664], [2730, 2664]]) U.bit(X(a), y);

  // ---------- 2 the garden
  U.sec('garden', 'Upside-Down Garden', 'Mind the plants. They are hungry'); U.room(2900, 2470, 2890, 'garden'); U.ck(70, { y: 2877 });
  U.ent('bot', 330, { x0: X(280), x1: X(470), s: 1, v: 70 }); U.ent('chomp', 640, { s: 1 }); U.fall(500, 1, 6, 150); U.row(640, -1, 4);
  U.ent('globe', 960, { y: 2680, r: 96 }); for (const [a, b] of [[-46, 0], [0, -46], [46, 0], [0, 46], [0, 0]]) U.bit(X(960 + a), 2680 + b);
  U.ent('chomp', 960, { s: -1 }); U.ent('bot', 1180, { x0: X(1100), x1: X(1330), s: 1, v: 82 });
  U.block(1160, 0, 0, 0, 'planter', { y: 2664, h: 32, w: 190 }); U.row(1195, 1, 4, 38, 243); U.ent('bot', 1250, { x0: X(1130), x1: X(1370), s: -1, v: 90 });
  U.ck(1430, { y: 2877 }); U.block(1530, 1, 262, 66, 'hedge'); U.fall(1370, 1, 6, 160); U.block(1840, -1, 262, 66, 'hedge'); U.fall(1715, -1, 5, 110); U.ent('chomp', 1680, { s: 1 }); U.row(1860, 1, 3);
  U.ent('globe', 2070, { y: 2750, r: 84 }); U.ent('globe', 2250, { y: 2600, r: 84 }); for (const a of [-1, 0, 1]) { U.bit(X(2070 + a * 40), 2750); U.bit(X(2250 + a * 40), 2600); }
  U.ent('bot', 2160, { x0: X(2060), x1: X(2300), s: 1, v: 95 }); U.ent('bot', 2160, { x0: X(2040), x1: X(2290), s: -1, v: 85 });
  U.door(2720, 2480, 2600); for (const s of [1, -1]) { U.block(2790, s, s > 0 ? 45 : 65, 50, 'planter'); U.block(2840, s, s > 0 ? 90 : 130, 60, 'planter'); }

  // ---------- 3 the train
  U.sec('tram', 'Ring Line', 'All aboard, on the floor or the ceiling'); U.room(330, 2600, 2800, 'stop'); U.ck(60);
  const tube = U.room(9300, 2560, 2840, 'tube'), T0 = tube.x0; C.tube = tube; C.Z.push({ x: T0, y: 2829, w: 9300, h: 11, s: 1, rail: true, n: 900 }, { x: T0, y: 2560, w: 9300, h: 11, s: -1, rail: true, n: 901 });
  C.tram = { x0: T0 + 236, x1: T0 + 9300 - 226, cut: [2650, 4250, 4650, 6150].map(v => T0 + v) }; // where the top car breaks off, comes back; where the bottom car does
  const curt = (dx, s) => { U.ent('curt', dx, { s }); for (let i = 0; i < 3; i++) U.bit(X(dx - 30 + i * 30), s > 0 ? 2618 : 2782); }, hurd = (dx, s, n = 1) => { U.ent('hurd', dx, { s, h: n > 1 ? 34 : 42 }); U.hop(dx, s, 170, 4, 74); };
  // (hops and rows on the train sit a car's height off the rail)
  const hop0 = U.hop; U.hop = (dx, s, w, n, up) => { for (let i = 0; i < n; i++) { const u = (i + 0.5) / n, d = 56 + Math.sin(u * Math.PI) * up; U.bit(X(dx + (u - 0.5) * w), s > 0 ? 2840 - d : 2560 + d); } };
  curt(1050, 1); curt(1560, -1); curt(2050, 1); curt(2450, -1);
  hurd(3150, 1); hurd(3480, 1); U.ent('drone', 3800, { y0: 2615, y1: 2735, per: 2.2, ph: 0.3 }); hurd(4060, 1);
  hurd(5080, -1); hurd(5400, -1); U.ent('drone', 5720, { y0: 2665, y1: 2785, per: 2, ph: 0 }); hurd(5980, -1);
  curt(6700, 1); curt(7080, -1); hurd(7330, 1); curt(7600, 1); curt(7980, -1); curt(8330, 1); U.hop = hop0;
  U.room(330, 2600, 2800, 'stop'); U.ck(70);

  // ---------- 4 the shaft
  U.sec('shaft', 'The Shaft', 'Fall up!'); const sh = U.room(460, 520, 2800, 'shaft', { tall: true }), L = (y, s, w, lip, k = 'ledge') => { const lx = s < 0 ? sh.x0 : s > 0 ? sh.x1 - w : (sh.x0 + sh.x1 - w) / 2; C.B.push({ x: lx, y, w, h: 22, k, s: 0, n: C.B.length }); if (lip) for (const q of lip) C.B.push({ x: q < 0 ? lx : lx + w - 16, y: y + 22, w: 16, h: 100, k: 'lip', s: 0, n: C.B.length }); return lx; }, hot = (y, s, w) => { const lx = L(y, s, w, null, 'hot'); C.Z.push({ x: lx, y: y + 22, w, h: 11, s: -1, n: C.Z.length }); };
  C.shaft = sh; L(2430, -1, 285); const up = (px, y0, n) => { for (let i = 0; i < n; i++) U.bit(px, y0 - i * 42); }; up(sh.x0 + 380, 2560, 6); L(2090, 1, 300, [-1]); up(sh.x0 + 80, 2300, 7); up(sh.x0 + 330, 2170, 2);
  C.K.push({ x: sh.x1 - 150, y: 2077, g: 1, n: C.K.length, shaft: true }); hot(1690, -1, 205); up(sh.x0 + 330, 1800, 5); hot(1450, 1, 205); up(sh.x0 + 130, 1550, 5); hot(1250, 0, 130); for (const y of [1290, 1250, 1210]) { U.bit(sh.x0 + 70, y); U.bit(sh.x0 + 390, y); }
  C.E.push({ k: 'drone', x: sh.x0 + 230, y0: 1125, y1: 1125, w: 165, per: 2.8, ph: 0, n: C.E.length }); L(1010, -1, 300, [1]); C.K.push({ x: sh.x0 + 130, y: 997, g: 1, n: C.K.length, shaft: true }); up(sh.x0 + 385, 1100, 6); L(790, 1, 150); up(sh.x0 + 150, 760, 5);

  // ---------- 5 the core
  U.sec('core', 'The Core', 'Press both plates at the same time'); U.room(420, 520, 780, 'lobby'); U.ck(70); U.row(140, 1, 4); U.row(140, -1, 4);
  const co = U.room(1280, 450, 970, 'core'), cx = co.x0 + 640, cy = 710; C.core = { x: cx, y: cy, r: 84, x0: co.x0, x1: co.x1, pairs: [[[cx - 270, 1], [cx - 270, -1]], [[cx + 270, 1], [cx - 170, -1]], [[cx + 60, 1], [cx - 60, -1]]].map(p => p.map(([px, s]) => ({ x: px, s, y: s > 0 ? 970 : 450 }))) };
  for (const s of [1, -1]) { U.row(330, s, 3); U.row(880, s, 3); } U.block(0, 1, 60, 46, 'steel', { step: true }); U.block(46, 1, 25, 40, 'steel', { step: true });
  for (const s of [1]) { U.block(1196, s, 40, 40, 'steel', { step: true }); U.block(1236, s, 84, 44, 'steel', { step: true }); } C.B.push({ x: co.x1, y: 560, w: 26, h: 260, k: 'hatch', s: 0, n: C.B.length, gate: 'melt' });

  // ---------- 6 the meltdown
  U.sec('melt', 'Meltdown!', 'Run for the pod'); U.room(1560, 560, 820, 'melt'); U.ck(70, { fire: true });
  const bulk = (dx, s) => { U.ent('bulk', dx, { s, u: 0, h: r.f - r.c - 66, w: 44, on: false }); U.fall(dx - 190, s, 5, 130); }; bulk(420, 1); bulk(790, -1); bulk(1130, 1); U.block(1330, 1, 46, 46, 'box'); U.hop(1353, 1); U.block(1330, -1, 46, 46, 'box'); U.hop(1353, -1);
  U.room(1560, 520, 860, 'melt', { seed: 5 }); U.ck(60, { fire: true, y: 807 + 40 }); U.block(150, 0, 0, 0, 'shelf', { y: 680, h: 20, w: 1240 });
  U.zap(330, 1, 150); U.zap(640, -1, 150, 700); U.zap(930, 1, 150); U.zap(1190, -1, 130, 700); U.zap(400, 1, 150, 680); U.zap(710, -1, 150); U.zap(1000, 1, 150, 680); U.zap(1240, -1, 110);
  for (const [a, y] of [[380, 716], [410, 716], [690, 844], [720, 844], [980, 716], [1010, 716], [1230, 844], [450, 536], [480, 536], [760, 664], [790, 664], [1050, 536], [1080, 536], [1290, 664]]) U.bit(X(a), y);
  const fl = U.room(2160, 430, 930, 'float', { swim: true }); C.float = fl; U.ck(50, { fire: true, y: 680, air: true }); C.Z.push({ x: fl.x0, y: 919, w: 2160, h: 11, s: 1, n: 910 }, { x: fl.x0, y: 430, w: 2160, h: 11, s: -1, n: 911 });
  [[420, 1, 210], [780, -1, 215], [1130, 1, 240], [1470, -1, 235], [1800, 1, 215]].forEach(([dx, s, h]) => { U.block(dx, s, h, 54, 'wreck'); C.Z.push({ x: X(dx) + 4, y: s > 0 ? fl.f - h - 9 : fl.c + h, w: 46, h: 9, s, n: C.Z.length }); for (let i = -2; i < 3; i++) U.bit(X(dx + 27 + i * 42), (s > 0 ? fl.f - h - 92 : fl.c + h + 92) + s * i * i * 9); });
  U.room(420, 560, 820, 'melt', { seed: 9 }); U.ck(80, { fire: true }); U.fall(270, 1, 5, 130);
  U.room(460, 560, 1700, 'hole', { gap: 1, real: 820 }); U.row(60, -1, 9, 42); U.room(330, 560, 820, 'melt', { seed: 12 }); U.fall(120, -1, 5, 130); U.room(460, -400, 820, 'hole', { gap: -1, real: 560 }); U.row(60, 1, 9, 42); U.room(330, 560, 820, 'melt', { seed: 14 }); U.fall(130, 1, 5, 120); U.room(360, 560, 1700, 'hole', { gap: 1, real: 820 }); U.row(40, -1, 7, 42);
  U.room(240, 560, 820, 'melt', { seed: 16 }); U.ck(90, { fire: true });
  U.sec('bay', '', ''); const bay = U.room(960, 520, 860, 'bay'); C.bay = bay; U.door(560, 300, 420, { last: true }); C.pod = { x: bay.x0 + 790, y: 690 }; C.end = x;
  for (const l of [C.P, C.K]) l.forEach((q, i) => (q.n = i)); return C;
}

(() => {
  const LV = LEVELS.find(l => l.name === 'Gravity Flip Station');
  for (const k of ['rooms', 'ownHUD', 'signs', 'switches', 'legend', 'medals', 'map']) delete LV[k];
  Object.assign(LV, Land.make(1090, GRAV.WH / 30, m => { m.put(6, 93, '1'); m.put(8, 93, '2'); }), {
    big: true, drawn: true, ownStep: true, noFalls: true, noTiles: true, recordName: 'Gravity Flip Station 2', act: { label: 'flip' },
    cam: { zoom: 1.34, min: 0.5, look: 0, pad: [200, 130], y: 0.5, leash: false },
    theme: { scene: 'giant', terrain: 'metal', skyTop: '#0c0f18', skyBot: '#26443f', sun: 'rgba(0,0,0,0)', look: { day: 0.86, dayCol: '#e9e8e2', sun: [700, 60], sunCol: '#fff0d8', sunOff: false, rays: 0, haze: 0, shadow: 0.24, soft: 0.15, rim: 0.45, bloom: 0.2, vignette: 0.36, shadowTint: '#17161f', lightTint: '#fff2de', sat: 1.02, contrast: 1.04 } },
    tip: 'You can’t flip yourself. Watch your friend and flip them over whatever comes. Hold down to call for a flip.',
    legend: { pip: '<kbd>A</kbd><kbd>D</kbd> run <kbd>W</kbd> jump <kbd>F</kbd> flip Bo’s gravity <kbd>S</kbd> ask for a flip', bo: '<kbd>←</kbd><kbd>→</kbd> run <kbd>↑</kbd> jump <kbd>/</kbd> flip Pip’s gravity <kbd>↓</kbd> ask for a flip' },
    signs: [], switches: {},
  });
})();

Object.assign(Sfx.extra, {
  gvUp(p, id) { const f = id ? 260 : 330; this.tone(f, 0.22, 'triangle', 0.075, f * 2.6); this.tone(f * 2, 0.14, 'sine', 0.03, f * 4, 0.03); this.noise(0.12, { f: 1400, to: 3200, vol: 0.02 }); },
  gvDown(p, id) { const f = id ? 640 : 820; this.tone(f, 0.22, 'triangle', 0.075, f * 0.38); this.tone(f * 1.5, 0.12, 'sine', 0.03, f * 0.6, 0.03); this.noise(0.12, { f: 3000, to: 1100, vol: 0.02 }); },
  gvCall() { this.tone(740, 0.07, 'square', 0.03, 990); this.tone(990, 0.09, 'square', 0.03, 1320, 0.08); },
  gvHop(p, id) { this.tone(id ? 250 : 310, 0.11, 'triangle', 0.045, id ? 500 : 620); },
  gvLand() { this.tone(150, 0.07, 'triangle', 0.05, 80); this.noise(0.05, { f: 900, vol: 0.025 }); },
  gvZap() { this.noise(0.26, { f: 3400, to: 700, vol: 0.09 }); this.tone(190, 0.26, 'sawtooth', 0.07, 60); this.tone(1200, 0.08, 'square', 0.02, 300); },
  gvPop() { this.tone(520, 0.08, 'sine', 0.07, 1250); this.noise(0.05, { f: 4000, vol: 0.03 }); },
  gvPlate() { this.tone(392, 0.1, 'triangle', 0.06, 523); this.noise(0.04, { f: 1200, vol: 0.03 }); },
  gvDoor() { this.noise(0.4, { f: 500, to: 1800, vol: 0.07 }); this.tone(523, 0.14, 'triangle', 0.06); this.tone(784, 0.24, 'triangle', 0.06, null, 0.12); this.tone(90, 0.3, 'sawtooth', 0.03, 140); },
  gvSquash() { this.tone(300, 0.14, 'square', 0.05, 90); this.tone(900, 0.1, 'triangle', 0.05, 1500, 0.05); this.noise(0.08, { f: 1800, vol: 0.06 }); },
  gvChomp() { this.tone(210, 0.08, 'sawtooth', 0.06, 420); this.noise(0.06, { f: 1600, vol: 0.06, delay: 0.1 }); this.tone(130, 0.08, 'square', 0.05, 90, 0.1); },
  gvSplash() { this.noise(0.24, { f: 900, to: 2600, vol: 0.05 }); this.tone(420, 0.16, 'sine', 0.05, 190); },
  gvTram() { this.tone(70, 0.9, 'sawtooth', 0.045, 190); this.noise(0.9, { f: 300, to: 1500, vol: 0.06 }); },
  gvDing() { this.tone(988, 0.25, 'triangle', 0.06); this.tone(784, 0.4, 'triangle', 0.06, null, 0.22); },
  gvAlarm() { this.tone(620, 0.24, 'square', 0.028, 880); this.tone(620, 0.24, 'square', 0.028, 880, 0.3); },
  gvClank() { this.tone(180, 0.18, 'square', 0.06, 90); this.noise(0.14, { f: 1500, to: 400, vol: 0.09 }); this.tone(1400, 0.1, 'triangle', 0.03, 700); },
  gvVent() { this.tone(196, 0.5, 'sawtooth', 0.05, 392); this.noise(0.7, { f: 2600, to: 600, vol: 0.08 }); this.tone(784, 0.3, 'triangle', 0.05, 1175, 0.2); },
  gvBoom() { this.noise(0.7, { f: 700, to: 90, vol: 0.2 }); this.tone(90, 0.6, 'sawtooth', 0.1, 32); this.tone(240, 0.2, 'square', 0.04, 60); },
  gvSlam() { this.tone(110, 0.2, 'square', 0.09, 50); this.noise(0.18, { f: 700, to: 200, vol: 0.12 }); },
  gvLaunch() { this.noise(1.6, { f: 300, to: 2600, vol: 0.13 }); this.tone(80, 1.4, 'sawtooth', 0.07, 420); },
});

MODES.gravflip = {
  medals: { bronze: 'Get both heroes out in the pod', goals: [{ key: 'time', gold: 215, silver: 345 }, { key: 'bits', gold: 150, silver: 80, more: true, word: 'star bit', words: 'star bits' }, { key: 'zaps', gold: 12, silver: 30, word: 'zap' }] },
  medalValues() { return { bits: Pickups.got, zaps: G.mst.zaps }; },
  stats() { const st = G.mst; return [['Star bits', Pickups.got + ' of ' + Pickups.total], ['Zaps', st.zaps], ['Flips', st.flips]]; },

  setup(st) {
    const C = gravCourse(); C.E.sort((a, b) => a.x - b.x);
    Object.assign(st, { C, T: 0, phase: 'run', H: [0, 1].map(i => this.fresh(i, 190 + i * 52, 2807, 1)), sec: -1, ck: C.K[0], zaps: 0, flips: 0, wipe: 0, far: 0, fire: null, melt: 0, alarm: 0, told: [0, 0], beams: [], dyn: [], shots: null, pod: null, blasts: [], bins: new Map() });
    st.core = { a: 0.5, w: 0, u: 0, pair: 0, t: 0, dead: 0, hurt: 0 }; this.setTram(st, C.tram.x0);
    for (const [x, y] of C.bits) Pickups.add('starbit', x, y);
    // everything that never moves, by the 240 px of level it stands in
    const add = (o, k) => { for (let b = Math.floor((o.x - 16) / 240); b <= Math.floor((o.x + o.w + 16) / 240); b++) { let q = st.bins.get(b); if (!q) st.bins.set(b, q = { s: [], z: [], b: [] }); q[k].push(o); } };
    for (const p of C.P) { const w = p.x1 - p.x0; add({ x: p.x0, y: p.f, w, h: 4000, fl: 1 }, 's'); add({ x: p.x0, y: p.c - 4000, w, h: 4000, fl: 1 }, 's'); }
    add({ x: -400, y: 0, w: 400, h: GRAV.WH }, 's'); for (const b of C.B) if (!b.gate) add(b, 's'); for (const z of C.Z) add(z, 'z');
    { const c = C.core; add({ x: c.x - 84, y: c.y - 40, w: 168, h: 80 }, 's'); add({ x: c.x - 54, y: c.y - 74, w: 108, h: 148 }, 's'); }
    for (const q of Pickups.list) add(Object.assign(q, { w: 0 }), 'b'); st.gate = C.B.find(b => b.gate); this.sync(st); st.cam = null; this.camera(st, 0, true);
  },
  fresh: (id, x, y, g) => ({ id, x, y, vx: 0, vy: 0, g, gr: false, on: null, fx: 0, coy: 0, buf: 0, jumped: false, cut: false, face: 1, rot: g > 0 ? 0 : Math.PI, cool: 0, out: 0, lift: false, ox: 0, oy: 0, inv: 0, call: 0, sq: 0, wet: null, wetT: 0, held: false, down: false, seat: 0, flash: 0 }),
  room(st, x) { const P = st.C.P; let i = st._ri || 0; while (i < P.length - 1 && x >= P[i].x1) i++; while (i > 0 && x < P[i].x0) i--; st._ri = i; return P[i]; },
  // how far along somebody is (the shaft goes up, not on)
  prog(st, h) { const s = st.C.shaft; return h.x > s.x0 && h.x < s.x1 ? s.x0 + clamp((s.f - h.y) / (s.f - 650), 0, 0.99) * 2200 : h.x >= s.x1 ? h.x + 2200 - 460 : h.x; },

  // ---------- the train
  setTram(st, x) { const c = st.C.tram, up = x < c.cut[0] || x >= c.cut[1], lo = x < c.cut[2] || x >= c.cut[3], car = (on, at) => ({ x: on ? x : at, v: 0, on, warn: 0 }); st.tram = { x, v: 0, go: x > c.x0 + 5, done: false, wait: 0, up: car(up, c.cut[1]), lo: car(lo, c.cut[3]) }; },
  tramStep(st, dt) {
    const q = st.tram, c = st.C.tram, H = st.H, A = GRAV.tram; if (q.done) return;
    const aboard = h => !h.out && h.gr && h.on && h.on.car;
    if (!q.go) { if (H.every(aboard)) { q.wait += dt; if (q.wait > 0.35) { q.go = true; Sfx.play('gvDing'); Sfx.play('gvTram'); fxShake(0.15); HUD.say('Hold on!', 1.4); } } else q.wait = 0; return; }
    const stop = c.x1 - q.x, vmax = Math.min(A.v, Math.sqrt(Math.max(0, 2 * 240 * stop)) + 14); q.v += clamp(vmax - q.v, -420 * dt, A.acc * dt); q.x += q.v * dt;
    if (stop < 1.2) { q.x = c.x1; q.v = 0; q.done = true; for (const k of ['up', 'lo']) { q[k].x = q.x; q[k].v = 0; } Sfx.play('gvDing'); fxShake(0.12); return; }
    for (const [k, a, b, y] of [['up', c.cut[0], c.cut[1], 2592], ['lo', c.cut[2], c.cut[3], 2808]]) {
      const w = q[k]; if (w.on && !(q.x >= a && q.x < b)) { w.x = q.x; w.v = q.v; const near = a - q.x; const warn = near > 0 && near < 640 ? 1 : 0; if (warn && !w.warn) { Sfx.play('gvAlarm'); HUD.say(k === 'up' ? 'The top car is breaking off!' : 'The bottom car is breaking off!', 2.2); } w.warn = warn; }
      else if (w.on) { w.on = false; w.warn = 0; w.loose = true; Sfx.play('gvClank'); fxShake(0.3); for (let i = 0; i < 3; i++) FX.sparks(w.x - 180 + i * 180, y, 12, '#ffd98a', null, 0, 300); }
      else if (w.loose) { w.v = Math.max(60, w.v - 330 * dt); w.x += w.v * dt; if (Math.random() < dt * 30) FX.sparks(w.x - 200 + Math.random() * 400, y, 2, '#ffd98a', Math.PI, 0.6, 260); if (q.x - w.x > 900) { w.loose = false; w.x = b; w.v = 0; } }
      else if (q.x >= b) { w.on = true; w.x = q.x; w.v = q.v; Sfx.play('gvClank'); fxShake(0.18); FX.sparks(w.x - 215, y, 16, '#a8f4ff', null, 0, 300); FX.sparks(w.x + 215, y, 16, '#a8f4ff', null, 0, 300); }
      else { w.x = b; w.v = 0; }
    }
  },

  // ---------- what is solid. Moving things carry vx, vy and are asked for a moment tau from now
  dynamics(st) {
    const L = st.dyn; L.length = 0; const C = st.C, q = st.tram, x = Math.max(st.H[0].x, st.H[1].x), xm = Math.min(st.H[0].x, st.H[1].x);
    if (x > C.tube.x0 - 900 && xm < C.tube.x1 + 600) for (const [w, y, s] of [[q.lo, 2800, 1], [q.up, 2584, -1]]) { const car = { x: w.x - 220, y, w: 440, h: 16, vx: w.v, car: s }; L.push(car); const by = s > 0 ? 2756 : 2600; if (!q.done) L.push({ x: w.x + 208, y: by, w: 12, h: 44, vx: w.v, bar: true }); if (q.go && !(q.x < C.tram.x0 + 60)) L.push({ x: w.x - 220, y: by, w: 12, h: 44, vx: w.v, bar: true }); }
    for (const d of C.D) if (!d.done || d.u < 0.7) if (Math.abs(d.x - x) < 1500 || Math.abs(d.x - xm) < 1500) L.push({ x: d.x - 20, y: d.c - 40, w: 40, h: d.f - d.c + 80, door: d });
    for (const e of C.E) if (e.k === 'bulk' && e.u > 0.02 && e.x > xm - 700 && e.x < x + 900) { const R = this.room(st, e.x), h = e.h * e.u; L.push({ x: e.x - e.w / 2, y: e.s > 0 ? R.f - h : R.c, w: e.w, h, rise: e.s }); }
    if (st.gate && !st.melt2) L.push(st.gate);
  },
  // every solid near x, static and moving, each as [x, y, w, h, o]
  each(st, x, tau, fn) { const b = st.bins.get(Math.floor(x / 240)); if (b) for (const s of b.s) fn(s, s.x); for (const s of st.dyn) fn(s, s.vx ? s.x + s.vx * tau : s.x); },
  wetAt(st, x, y) { for (const e of st.C.E) if (e.k === 'globe' && Math.abs(e.x - x) < e.r + 20) { const d = Math.hypot(e.x - x, e.y - y); if (d < e.r + 4) return e; } return null; },

  // one step of one hero. The same rules move the heroes and look ahead for the computer and the hints
  move(st, h, inp, dt, tau) {
    const K = GRAV, C = st.C, HW = K.HW, HH = K.HH, fl = C.float, swim = h.x > fl.x0 - 6 && h.x < fl.x1, wet = swim ? null : h.x > C.at.garden && h.x < C.tube.x0 ? this.wetAt(st, h.x, h.y) : null, sh = h.x > C.shaft.x0 && h.x < C.shaft.x1; let ev = 0;
    if (h.gr) h.fx = h.on && h.on.vx || 0;
    if (swim) { const w = K.swim.v + inp.dir * 70; h.vx += clamp(w - h.vx, -520 * dt, 520 * dt); h.vy = clamp(h.vy + h.g * K.swim.g * dt, -K.swim.cap, K.swim.cap); }
    else {
      const run = h.x > C.at.melt - 200 && h.x < C.bay.x1 && st.melt2 ? K.dash : K.run, w = h.fx + inp.dir * run * (wet ? 0.62 : 1), a = (h.gr ? K.acc : wet ? 700 : K.air) * dt; h.vx += clamp(w - h.vx, -a, a);
      if (wet) { h.vy += h.g * 330 * dt; h.vy *= Math.exp(-2.4 * dt); h.vy = clamp(h.vy, -200, 200); }
      else { h.vy += h.g * K.g * dt; const cap = sh && h.g < 0 ? 385 : K.cap; if (h.vy * h.g > cap) h.vy = h.g * Math.max(cap, h.vy * h.g - 2600 * dt); }
    }
    h.coy = h.gr ? 0.09 : h.coy - dt; h.buf = inp.press ? 0.12 : h.buf - dt; h.wetT -= dt;
    if (h.buf > 0 && !swim) { if (wet && h.wetT <= 0) { h.vy = -h.g * 200; h.wetT = 0.32; h.buf = 0; ev |= 4; } else if (h.coy > 0) { h.vy = -h.g * K.jump; h.gr = false; h.coy = 0; h.buf = 0; h.jumped = true; h.cut = false; ev |= 1; } }
    if (h.jumped && !h.cut && !inp.held && h.vy * h.g < -210) { h.vy *= 0.45; h.cut = true; }
    // along
    const x0 = h.x, y0 = h.y; let nx = x0 + h.vx * dt; this.each(st, nx, tau, (s, sx) => { if (nx + HW > sx && nx - HW < sx + s.w && y0 + HH > s.y + 0.5 && y0 - HH < s.y + s.h - 0.5) { const ox = sx - (s.vx || 0) * dt; if (x0 + HW > ox + 0.02 && x0 - HW < ox + s.w - 0.02) return; if (x0 < ox + s.w / 2) nx = Math.min(nx, sx - HW - 0.02); else nx = Math.max(nx, sx + s.w + HW + 0.02); h.vx = s.vx || 0; h.hitX = s; } }); h.x = nx;
    // up or down
    const was = h.gr, v0 = h.vy * h.g; let ny = y0 + h.vy * dt, on = null; const up = h.vy < 0;
    this.each(st, nx, tau, (s, sx) => { if (nx + HW > sx && nx - HW < sx + s.w && ny + HH > s.y && ny - HH < s.y + s.h) { const top = s.rise ? s.rise > 0 : s.h > 60 && s.fl !== 1 && y0 > s.y + 20 && y0 < s.y + s.h - 20 ? null : !up; if (top === null) return; if (top) { ny = s.y - HH; if (h.g > 0) on = s; if (h.vy > 0) h.vy = 0; } else { ny = s.y + s.h + HH; if (h.g < 0) on = s; if (h.vy < 0) h.vy = 0; } } });
    h.y = ny; h.gr = !!on; h.on = on; if (on) { h.jumped = false; if (!was) ev |= 2; } h.fall = v0; h.wet = wet; return ev;
  },

  // ---------- what hurts
  botX(e, t) { const L = e.x1 - e.x0, u = ((t * e.v + e.n * 60) % (2 * L) + 2 * L) % (2 * L); return u < L ? [e.x0 + u, 1] : [e.x1 - (u - L), -1]; },
  droneAt(e, t) { const a = Math.sin((t / e.per + e.ph) * 6.283); return e.w ? [e.x + a * e.w, e.y0] : [e.x, (e.y0 + e.y1) / 2 + a * (e.y1 - e.y0) / 2]; },
  bite(e, t) { if (!(e.tr >= 0)) return 0; const q = t - e.tr; return q < 0.36 ? 0 : q < 0.48 ? (q - 0.36) / 0.12 : q < 0.82 ? 1 : q < 1.15 ? 1 - (q - 0.82) / 0.33 : 0; },
  danger(st, h, tau, sim) {
    const t = st.T + tau, x = h.x, y = h.y, a = 8, b = 10; const q = st.bins.get(Math.floor(x / 240)); if (q) for (const z of q.z) if (x + a > z.x && x - a < z.x + z.w && y + b > z.y && y - b < z.y + z.h) return z.rail ? 'rail' : 'zap';
    for (const e of st.C.E) {
      if (e.x > x + 420) break; if (e.x < x - 420) continue;
      if (e.k === 'bot') { if (e.dead > t) continue; const [ex] = this.botX(e, t), R = st.C.P[this.roomI(st, e.x)], ey = e.s > 0 ? R.f - 15 : R.c + 15; if (Math.abs(ex - x) < 26 && Math.abs(ey - y) < 26) { if (h.g === e.s && h.fall > 130 && (ey - y) * e.s > 9) { if (sim) continue; return e; } return 'bot'; } }
      else if (e.k === 'chomp') { const R = st.C.P[this.roomI(st, e.x)], d = e.s > 0 ? R.f - y : y - R.c; if (sim) { if (Math.abs(e.x - x) < 40 && d < 172 && !(e.tr >= 0 && t - e.tr > 0.86 && t - e.tr < 1.6)) return 'chomp'; } else { const k = this.bite(e, t); if (k > 0.3 && Math.abs(e.x - x) < 34 && d < 30 + 132 * k) return 'chomp'; } }
      else if (e.k === 'curt') { if (Math.abs(e.x - x) < 13 && (e.s > 0 ? y > 2690 : y < 2710)) return 'laser'; }
      else if (e.k === 'hurd') { if (Math.abs(e.x - x) < 13 && (e.s > 0 ? y + 11 > 2800 - e.h : y - 11 < 2600 + e.h)) return 'laser'; }
      else if (e.k === 'drone') { const [ex, ey] = this.droneAt(e, t); if (Math.hypot(ex - x, ey - y) < 28) return 'drone'; }
    }
    const c = st.core; if (c.u > 0.9 && !st.melt) { const o = st.C.core, dx = x - o.x, dy = y - o.y, r = Math.hypot(dx, dy); if (r > 70 && r < GRAV.arm + 6) { const w = this.armW(st); let d = Math.atan2(dy, dx) - (c.a + w * tau); d = Math.abs(Math.atan2(Math.sin(d * 2), Math.cos(d * 2)) / 2); if (d * r < 15) return 'laser'; } }
    if (st.fire && st.fire.on && x < st.fire.x + st.fire.v * tau - 14) return 'fire';
    const R = st.C.P[this.roomI(st, x)]; if (R.gap && (R.gap > 0 ? y > R.real + 130 : y < R.real - 130)) return 'space';
    return null;
  },
  roomI(st, x) { const P = st.C.P; let a = 0, b = P.length - 1; while (a < b) { const m = (a + b + 1) >> 1; if (P[m].x0 <= x) a = m; else b = m - 1; } return a; },
  // (it tires: from the third burn on it turns slower each time)
  armW: st => [0.52, 0.6, 0.72, 0.72][st.core.pair] * (1 - clamp((st.core.hurt - 2) * 0.08, 0, 0.5)),

  // look ahead: hero h goes `dir` for `secs` (or walks to the place `to`: { x, v }), is flipped at the times in `flips`, jumps at
  // `jump`. What becomes of them?
  sim(st, h0, dir, secs, flips = [], jump = -1, to = null, dt = 1 / 40) {
    const h = Object.assign({}, h0, { hitX: null }), o = { dead: 0, x: 0, why: null, stuck: 0, bits: 0 }, seen = this._seen = (this._seen || 0) + 1; let k = 0, t = 0; const inp = { dir, press: false, held: false }; if (jump === 0 && !h0.gr && !(h0.coy > 0)) jump = -1;
    const p0 = this.prog(st, h);
    while (t < secs) { if (k < flips.length && t >= flips[k] - 1e-6) { h.g *= -1; h.gr = false; k++; } if (to && dir) { const d = to.x + (to.v || 0) * t - h.x; inp.dir = Math.abs(d) < 9 ? 0 : Math.sign(d); } inp.press = jump >= 0 && t >= jump && t < jump + dt * 1.5; inp.held = jump >= 0 && t >= jump && t < jump + 0.42; h.hitX = null; this.move(st, h, inp, dt, t); t += dt; if (h.hitX && dir) o.stuck += dt; const B = st.bins.get(Math.floor(h.x / 240)); if (B) for (const q of B.b) if (!q.by && q.seen !== seen && Math.abs(q.x - h.x) < 25 && Math.abs(q.y - h.y) < 27) { q.seen = seen; o.bits++; } if (!(h0.inv > t)) { const w = this.danger(st, h, t, true); if (w) { o.dead = t; o.why = w; break; } } }
    o.h = h; o.t = t; o.gain = this.prog(st, h) - p0; o.gr = h.gr; return o;
  },

  // ---------- things that happen to a hero
  flip(st, by) {
    const me = st.H[by], h = st.H[1 - by]; if (me.cool > 0 || h.out || h.seat || st.wipe || st.phase !== 'run') { return false; }
    h.g *= -1; h.gr = false; h.on = null; h.coy = 0; h.jumped = false; h.call = 0; me.cool = GRAV.cool; st.flips++; h.flash = 0.35; h.flipBy = by; Sfx.play(h.g < 0 ? 'gvUp' : 'gvDown', by); const col = by ? '#7fb4ff' : '#ffab7a';
    st.beams.push({ a: by, t: 0 }); FX.ring(h.x, h.y, 40, col, 4, 0.28); for (let i = 0; i < 9; i++) fxAdd({ kind: 'spark', x: h.x + (Math.random() - 0.5) * 30, y: h.y + h.g * 14, vx: h.vx * 0.4, vy: h.g * (160 + Math.random() * 220), life: 0.28 + Math.random() * 0.2, col, size: 2.4, grav: 0 }); return true;
  },
  zap(st, h, why) {
    if (h.out || h.inv > 0 || st.wipe || st.phase !== 'run') return; h.out = 0.001; h.lift = false; h.ox = h.x; h.oy = h.y; st.zaps++; Sfx.play(why === 'chomp' ? 'gvChomp' : 'gvZap'); fxShake(0.28); hitStop(0.05); rumble && rumble(h.id, 0.6, 160); FX.hit(h.x, h.y, { k: 0.8, col: why === 'fire' ? '#ff9a3c' : '#ff5a7a' }); FX.shards(h.x, h.y, 10, h.id ? ['#5b95ff', '#cfe0ff'] : ['#ff7a4a', '#ffe0cc'], 240);
    FX.word({ zap: 'ZAP!', rail: 'ZAP!', laser: 'ZAP!', bot: 'BONK!', chomp: 'CHOMP!', drone: 'BZZT!', fire: 'HOT!', space: 'Whoops!', late: 'Wait!' }[why] || 'ZAP!', h.x, h.y - h.g * 30, '#ffe27a', 26);
    if (why === 'laser' && st.core.u > 0.9 && !st.melt && h.x > st.C.core.x0 && ++st.core.hurt === 3) HUD.say('The core is getting tired. Slower beam, plates stay lit longer', 3);
    if (why === 'space') { h.oy = clamp(h.oy, 300, 1200); }
    if (st.H[1 - h.id].out) { st.wipe = 0.001; }
  },
  restore(st) {
    // (once the core has blown there is no way back before it: the fire would be on them for ever)
    if (st.melt2 && !st.ck.fire) st.ck = st.C.K.find(k => k.fire); const k = st.ck, C = st.C; for (const h of st.H) { const s = h.id ? 26 : -26; let x = k.x + s, y = k.y, g = k.g; if (k.tram) { this.setTram(st, k.tram); st.tram.v = k.tram > C.tram.x0 + 5 ? 170 : 0; g = st.tram.lo.on ? 1 : -1; x = k.tram + s * 1.4; y = g > 0 ? 2786 : 2614; } Object.assign(h, this.fresh(h.id, x, y, g), { cool: 0, inv: 0.8 }); if (k.tram) h.vx = h.fx = st.tram.v; }
    if (!k.tram && k.x < C.tube.x0) this.setTram(st, C.tram.x0); if (k.fire) { st.fire = { on: true, x: k.x - 560, v: 120, t: 0 }; for (const e of C.E) if (e.k === 'bulk' && e.x > k.x) { e.on = false; e.u = 0; } } for (const e of C.E) { if (e.k === 'chomp') e.tr = -1; if (e.k === 'bot') e.dead = 0; } st.far = 0; this.dynamics(st); this.camera(st, 0, true);
  },

  // ---------- the parts
  parts(st, dt) {
    const C = st.C, H = st.H, live = H.filter(h => !h.out); if (!live.length) return; const px = Math.max(...live.map(h => h.x)), pg = Math.max(...live.map(h => this.prog(st, h)));
    while (st.sec < C.S.length - 1) { const s = C.S[st.sec + 1], at = s.x >= C.shaft.x1 ? s.x + 1740 : s.x; if (pg < at + 30) break; if (s.k === 'melt' && !st.melt2) break; st.sec++; if (s.title) HUD.chapter(s.title, s.sub); }
    // beacons
    for (const k of C.K) if (k.n > (st.ck.n === undefined ? -1 : st.ck.n) && !k.on) { const ok = k.shaft ? px > C.shaft.x0 && px < C.shaft.x1 && live.some(h => h.x > C.shaft.x0 && h.y < k.y + 30) : px > k.x && !(k.x >= C.shaft.x1 && false); if (ok) { for (const q of C.K) if (q.n <= k.n) q.on = true; st.ck = k; Sfx.play('gvPlate'); } }
    // plates and doors
    for (const d of C.D) { if (d.done) { d.u = Math.min(1, d.u + dt * 2.4); continue; } if (Math.abs(d.x - px) > 900) continue; let n = 0; const who = d.pl.map(p => { const h = H.find(h => this.onPlate(h, p)); if (!!h !== !!p.dn) { p.dn = !!h; if (h) { Sfx.play('gvPlate'); FX.glint(p.x, p.y - p.s * 8, '#a8f4ff'); } } return h; }); d.t = who[0] && who[1] && who[0] !== who[1] ? d.t + dt : Math.max(0, d.t - dt * 2); if (who[0] || who[1]) d.age = (d.age || 0) + dt; if (d.t > Math.max(0.06, 0.3 - (d.age || 0) * 0.02)) { // (somebody who keeps running past their plate: after a while the moment on it is enough)
        d.done = true; Sfx.play('gvDoor'); fxShake(0.15); hitStop(0.05); FX.ring(d.x, (d.c + d.f) / 2, 120, '#8ff7e6', 6, 0.5); FX.word(['Open!', 'Open!', 'GO!'][d.n] || 'Open!', d.x - 60, (d.c + d.f) / 2, '#a8f4ff', 30); } }
    for (const e of C.E) {
      if (e.x < px - 1300 || e.x > px + 900) continue; const R = C.P[this.roomI(st, e.x)];
      if (e.k === 'chomp') { if (!(e.tr >= 0) || st.T - e.tr > 1.6) { e.tr = -1; for (const h of live) { const d = e.s > 0 ? R.f - h.y : h.y - R.c; if (Math.abs(h.x - e.x) < 118 && d < 150 && !(h.inv > 0)) { e.tr = st.T; break; } } } else if (!e.snap && this.bite(e, st.T) >= 1) { e.snap = true; Sfx.play('gvChomp'); fxShake(0.06); } if (!(e.tr >= 0)) e.snap = false; }
      if (e.k === 'bulk') { if (!e.on && px > e.x - 460) { e.on = true; Sfx.play('gvAlarm'); } if (e.on && e.u < 1) { e.u = Math.min(1, e.u + dt / 1.05); if (e.u >= 1) { Sfx.play('gvSlam'); fxShake(0.12); FX.dust(e.x, e.s > 0 ? R.c + 66 : R.f - 66, 0, 8); } } }
      if (e.k === 'globe') for (const h of live) { const inn = h.wet === e; if (inn !== !!(e.in && e.in[h.id])) { (e.in = e.in || [])[h.id] = inn; e.wob = 1; Sfx.play('gvSplash'); FX.splash(h.x, h.y, 0.7, '#a8e4ff'); } } if (e.wob) e.wob = Math.max(0, e.wob - dt * 0.8);
    }
    this.coreStep(st, dt, live); this.fireStep(st, dt, live); if (px > C.tube.x0 - 200 && Math.min(...live.map(h => h.x)) < C.tube.x1) { const q = st.tram; for (const x of [C.tram.x0 + 700, C.tram.cut[0] + 60, C.tram.cut[1] + 40, C.tram.cut[2] + 60, C.tram.cut[3] + 40]) if (q.x > x && !(st.ck.tram >= x) && live.every(h => h.on && h.on.car || !h.gr)) st.ck = { tram: x, n: st.ck.n, x, y: 0, g: 1 }; }
    // the last door, the pod
    if (C.D[C.D.length - 1].done) { for (const h of H) if (!h.out && !h.seat && h.x > C.pod.x - 90) { h.seat = 0.001; h.ox = h.x; h.oy = h.y; Sfx.play('gvUp', h.id); } if (H.every(h => h.seat >= 1)) this.launch(st); }
  },
  onPlate: (h, p) => !h.out && h.gr && h.g === p.s && Math.abs(h.x - p.x) < 36,
  coreStep(st, dt, live) {
    const c = st.core, o = st.C.core, H = st.H; if (!live.some(h => h.x > o.x0 - 60 && h.x < o.x1 + 900)) return;
    if (st.melt) { st.melt += dt; if (!st.melt2 && Math.floor(st.melt * 5) !== Math.floor((st.melt - dt) * 5)) { const a = Math.random() * 6.3; SPACE.boom(o.x + Math.cos(a) * 70, o.y + Math.sin(a) * 70, 0.5); fxShake(0.2); Sfx.play('gvClank'); }
      if (st.melt > 1.7 && !st.melt2) { st.melt2 = true; Sfx.play('gvBoom'); fxShake(0.8); hitStop(0.1); Lumen.flash('#ffd9a0', 0.8); SPACE.boom(o.x, o.y, 2.4); SPACE.boom(o.x1 + 10, 690, 1.3); st.fire = { on: true, x: o.x - 240, v: 90, t: 0 }; HUD.chapter('Meltdown!', 'Run for the pod'); for (const h of H) if (!h.out) { h.vx += 160; } st.sec = Math.max(st.sec, st.C.S.findIndex(s => s.k === 'melt')); } return; }
    if (c.u < 1 && live.some(h => h.x > o.x0 + 120)) { if (!c.u) { Sfx.play('gvTram'); } c.u = Math.min(1, c.u + dt / 1.3); }
    if (c.u > 0.9) c.a += this.armW(st) * dt; const p = o.pairs[c.pair]; if (!p) return; // (a plate stays lit for a moment after you leave it, longer for those who got burnt a lot)
    for (const q of p) { const h = H.find(k => this.onPlate(k, q)); if (h) { if (!(q.lat > 0)) { Sfx.play('gvPlate'); FX.glint(q.x, q.y - q.s * 8, '#a8f4ff'); } q.by = h.id; q.lat = 2.6 + clamp(c.hurt - 1, 0, 8) * 0.6; } else q.lat = Math.max(0, (q.lat || 0) - dt); q.dn = q.lat > 0; }
    if (p[0].dn && p[1].dn && p[0].by !== p[1].by) { c.t += dt / 0.4; if (c.t >= 1) { c.t = 0; c.pair++; Sfx.play('gvVent'); fxShake(0.35); hitStop(0.06); Lumen.flash('#a8f0ff', 0.3); FX.ring(o.x, o.y, 230, '#8ff7e6', 8, 0.6); SPACE.smoke(o.x, o.y - 80, 9, 'steam', 22); FX.word(['Vent 1!', 'Vent 2!', 'Uh-oh.'][c.pair - 1], o.x, o.y - 120, '#a8f4ff', 34); if (c.pair >= 3) { st.melt = 0.001; Sfx.play('gvAlarm'); HUD.say('It is too late. Get out of here!', 2.6); } } } else c.t = Math.max(0, c.t - dt * 1.5);
  },
  fireStep(st, dt, live) {
    const f = st.fire; if (!f || !f.on) return; const C = st.C, slow = Math.min(...live.map(h => h.x)), gap = slow - f.x; f.t += dt; const bay = slow > C.bay.x0 - 160;
    f.v = f.t < 1.2 ? 90 : gap > 700 ? 330 : gap > 460 ? 262 : gap > 250 ? 226 : 196; if (slow > C.float.x0 && slow < C.float.x1 + 60) f.v = Math.min(f.v, gap > 460 ? 250 : 206); if (bay) f.v = Math.min(f.v, 150); f.x += f.v * dt; if (bay) f.x = Math.min(f.x, C.bay.x0 + 110 + (C.D[C.D.length - 1].done ? 260 : 0));
    // deep in the fire a fresh start does not help: else the two bring each other back into it for ever
    for (const h of live) if (h.inv > 0 && h.x < f.x - 60) h.inv = 0;
    if ((f.n = (f.n || 0) - dt) <= 0) { f.n = 0.28 + Math.random() * 0.4; const R = C.P[this.roomI(st, f.x + 40)]; if (Cam.see(f.x, (R.c + R.f) / 2, 500)) { SPACE.boom(f.x + 30 + Math.random() * 60, R.c + Math.random() * Math.min(400, R.f - R.c), 0.6 + Math.random() * 0.5); if (Math.random() < 0.4) { Sfx.play('gvBoom'); fxShake(0.16); } } }
    if ((st.alarm -= dt) <= 0) { st.alarm = 2.6; Sfx.play('gvAlarm'); }
  },
  launch(st) { if (st.phase !== 'run') return; st.phase = 'launch'; st.pod = { t: 0, x: st.C.pod.x, y: st.C.pod.y, v: 0 }; if (st.fire) st.fire.on = false; Sfx.play('gvDoor'); HUD.say('Hold on tight!', 1.6); },
  launchStep(st, dt) {
    const q = st.pod, t0 = q.t; q.t += dt; const at = s => t0 < s && q.t >= s; if (at(0.7)) { Sfx.play('gvLaunch'); fxShake(0.5); st.go = true; } if (q.t > 0.7) { q.v = q.t < 3.3 ? Math.min(400, q.v + 520 * dt) : q.t < 3.9 ? Math.min(480, q.v + 900 * dt) : Math.max(230, q.v - 200 * dt); q.x += q.v * dt; q.y -= Math.min(60, q.v * 0.09) * dt; }
    for (const h of st.H) { h.x = q.x + 14 - h.id * 34; h.y = q.y + 2; h.vx = q.v; h.vy = 0; h.g = 1; h.gr = true; }
    const E = st.C.end; if (q.t > 1 && q.t < 3.3 && Math.floor(q.t * 6) !== Math.floor(t0 * 6)) { const x = E - 1300 + (q.t - 1) * 520 + Math.random() * 160; st.blasts.push({ x, y: 690 + (Math.random() - 0.5) * 340, t: 0, r: 70 + Math.random() * 90 }); if (Math.random() < 0.6) Sfx.play('gvBoom'); fxShake(0.22); }
    if (at(3.3)) { st.big = 0.001; Sfx.play('gvBoom'); Sfx.play('gvSlam'); fxShake(1); Lumen.flash('#fff0cc', 1); hitStop(0.12); } if (st.big) st.big += dt; for (const b of st.blasts) b.t += dt;
    if (at(4.7)) { confetti(q.x, q.y - 40, 40); Sfx.play('gvDing'); FX.word('We made it!', q.x, q.y - 90, '#ffe27a', 36); } const w = G.particles.find(e => e.str === 'We made it!'); if (w) w.x = q.x; // (it flies along)
    if (q.t > 6.3 && st.phase === 'launch') { st.phase = 'end'; levelClear(); }
  },

  // ---------- the camera: my own frame each step (rooms are of very different heights, and "up" keeps changing)
  camera(st, dt, cut) {
    const C = st.C, H = st.H; let cx, cy, z; if (st.phase !== 'run') { const q = st.pod, S = u => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); }, e = S((q.t - 0.5) / 1.9), g = S((q.t - 4) / 1.5); z = 1.2 - 0.62 * e + 0.5 * g; cx = (q.x + 60) * (1 - e) + (C.end + 190) * e; cx += (q.x - 40 + q.v * 0.2 - cx) * g; cy = 690 + (q.y - 690) * (1 - e + g * e); }
    else {
      const L = H.filter(h => !(h.out && !h.lift)), Q = L.length ? L : H, x0 = Math.min(...Q.map(h => h.x)), x1 = Math.max(...Q.map(h => h.x)), y0 = Math.min(...Q.map(h => h.y)), y1 = Math.max(...Q.map(h => h.y)), mx = (x0 + x1) / 2, R = C.P[this.roomI(st, mx)], sh = R.tall && y1 > R.c + 330, hgt = R.gap ? 260 : sh ? 420 : R.f - R.c, vx = Q.reduce((s, h) => s + h.vx, 0) / Q.length;
      z = clamp(540 / (hgt + (R.style === 'tube' ? 150 : hgt > 300 ? 92 : 128)), 0.86, 1.36); if (sh) z = 1.02; if (R.style === 'tube' || st.fire) z = Math.min(z, 1.16); z = clamp(Math.min(z, W / (x1 - x0 + 430), 540 / (y1 - y0 + 190)), 0.6, 1.4); const vw = W / z, vh = 540 / z;
      st.look = cut ? 0 : (st.look || 0) + (clamp(vx / GRAV.run, -1, 1.5) * vw * (R.style === 'tube' ? 0.2 : 0.13) - (st.look || 0)) * Math.min(1, dt * 1.7); cx = mx + st.look + (st.fire && st.fire.on ? -20 : 0) + vx * 0.17;
      if (sh) { const vy = Q.reduce((s, h) => s + h.vy, 0) / Q.length; st.lookY = (st.lookY || 0) + (clamp(vy / 385, -1, 0.5) * 120 - (st.lookY || 0)) * Math.min(1, dt * 1.6); cy = clamp((y0 + y1) / 2 + st.lookY, R.c - 60 + vh / 2, R.f + 70 - vh / 2); cx = (R.x0 + R.x1) / 2 + (mx - (R.x0 + R.x1) / 2) * 0.25; }
      else { const c0 = R.gap > 0 ? R.c : R.gap < 0 ? R.f - 260 : R.tall ? 520 : R.c, f0 = R.gap > 0 ? R.c + 260 : R.tall ? 780 : R.f; cy = (c0 + f0) / 2; if (f0 - c0 + 60 > vh) cy = clamp((y0 + y1) / 2, c0 - 40 + vh / 2, f0 + 40 - vh / 2); }
      if (st.melt && !st.melt2) { cx = C.core.x + 40; cy = C.core.y; z = 1.15; }
    }
    Cam.shot = { x: cx - W / z / 2, y: cy - 540 / z / 2, w: W / z, h: 540 / z, t: 9 }; if (cut) { Cam.cx = cx; Cam.cy = cy; Cam._z = z; Cam.place(); }
  },

  sync(st) { for (const h of st.H) { const p = G.players[h.id]; p.x = h.x - GRAV.HW; p.y = h.y - GRAV.HH; p.vx = h.vx; p.vy = h.vy; p.grounded = h.gr; p.face = h.face; p.alive = true; } },
  resetRound() {},
  step(dt) {
    const st = G.mst; st.T += dt; const H = st.H; for (const b of st.beams) b.t += dt; if (st.beams.length && st.beams[0].t > 0.3) st.beams.shift();
    if (st.phase !== 'run') { if (st.phase === 'launch') this.launchStep(st, dt); else if (st.pod) { st.pod.t += dt; st.pod.x += st.pod.v * dt * 0.4; for (const h of H) { h.x += st.pod.v * dt * 0.4; } } if (st.big && st.phase === 'end') st.big += dt; this.sync(st); this.camera(st, dt); return; }
    if (st.wipe) { const w = st.wipe; st.wipe += dt; if (w < 0.55 && st.wipe >= 0.55) this.restore(st); if (st.wipe > 0.95) st.wipe = 0; if (st.wipe < 0.55 && st.wipe) { this.sync(st); return; } }
    this.tramStep(st, dt); this.dynamics(st); const lock = st.melt && !st.melt2;
    for (const h of H) {
      const p = G.players[h.id], I = p.input; h.cool -= dt; h.call = Math.max(0, h.call - dt); h.inv = Math.max(0, h.inv - dt); h.flash = Math.max(0, h.flash - dt); h.sq = Math.max(0, h.sq - dt * 5);
      if (p.pendingAct) { p.pendingAct = false; this.flip(st, h.id); } if (I.down && !h.down && !h.out) { h.call = 1.5; Sfx.play('gvCall'); } h.down = !!I.down;
      if (h.seat) { h.seat = Math.min(1, h.seat + dt * 2.2); const u = h.seat, e = u * u * (3 - 2 * u); h.x = h.ox + (st.C.pod.x + 14 - h.id * 34 - h.ox) * e; h.y = h.oy + (st.C.pod.y + 2 - h.oy) * e - Math.sin(u * 3.14) * 24 * 0; h.vx = h.vy = 0; h.g = 1; h.rot += (0 - h.rot) * Math.min(1, dt * 9); h.gr = true; continue; }
      if (h.out) { const o = H[1 - h.id], u = Math.min(1, h.out / GRAV.off), e = u * u * (3 - 2 * u); h.out += dt; h.x = h.ox + (o.x - h.ox) * e; h.y = h.oy + (o.y - h.oy) * e - Math.sin(u * Math.PI) * 30 * o.g; h.vx = h.vy = 0; h.gr = false; if (u >= 1 && !o.out) { Object.assign(h, { out: 0, inv: 1.2, x: o.x, y: o.y, g: o.g, vx: o.vx, vy: o.vy, fx: o.fx, gr: o.gr, on: o.on, rot: o.g > 0 ? 0 : Math.PI, jumped: false, cut: false }); Sfx.play('gvPop'); FX.ring(h.x, h.y, 34, '#cfefff', 4, 0.25); FX.bubbles(h.x, h.y, 8); } continue; }
      const dir = lock ? 0 : (I.right ? 1 : 0) - (I.left ? 1 : 0), inp = { dir, press: !!I.jump && !h.held && !lock, held: !!I.jump }; h.held = !!I.jump; if (dir) h.face = dir; const ev = this.move(st, h, inp, dt, 0);
      if (ev & 1) { Sfx.play('gvHop', h.id); FX.dust(h.x, h.y + h.g * 13, 0, 3); } if (ev & 2 && h.fall > 220) { Sfx.play('gvLand'); h.sq = Math.min(1, h.fall / 600); FX.dust(h.x, h.y + h.g * 13, 0, 4); } if (ev & 4) Sfx.play('gvSplash');
      const want = h.g > 0 ? 0 : Math.PI, d = Math.atan2(Math.sin(want - h.rot), Math.cos(want - h.rot)); h.rot += clamp(d === -Math.PI ? Math.PI : d, -11 * dt, 11 * dt);
      const w = h.inv > 0 ? null : this.danger(st, h, 0); if (w && w.k === 'bot') { w.dead = st.T + 9; h.vy = -h.g * 430; h.gr = false; h.jumped = true; h.cut = true; st.squash = (st.squash || 0) + 1; Sfx.play('gvSquash'); FX.hit(w.px || h.x, h.y + h.g * 16, { k: 0.5, col: '#ffe27a' }); FX.word('Boing!', h.x, h.y - h.g * 34, '#ffe27a', 22); } else if (w) this.zap(st, h, w);
    }
    // the train is gone without them
    { const q = st.tram; if (q.go && !q.done) for (const h of H) if (!h.out && h.x > st.C.tube.x0 + 60 && h.x < q.x - 640) this.zap(st, h, 'late'); }
    // somebody was left behind: a lift over to the friend
    const a = H[0], b = H[1]; if (!a.out && !b.out && !a.seat && !b.seat) { const d = this.prog(st, a) - this.prog(st, b); st.far = Math.abs(d) > GRAV.far ? st.far + dt : 0; if (st.far > 1) { const h = d > 0 ? b : a; h.out = 0.001; h.lift = true; h.ox = h.x; h.oy = h.y; st.far = 0; Sfx.play('gvPop'); FX.word('Wait for me!', h.x, h.y - 30, '#ffffff', 20); } }
    this.parts(st, dt); this.sync(st); for (const h of H) if (h.out || h.seat) G.players[h.id].alive = false; Pickups.step(); this.sync(st); this.camera(st, dt);
  },
  idle(dt) { const st = G.mst; if (st && st.H) { this.sync(st); this.camera(st, dt); } },
  // would a flip help this one right now? (the hints over the heads ask that)
  helps(st, h) { if (h.out || h.seat || !h.gr) return false; const a = this.sim(st, h, 1, 0.75), b = this.sim(st, h, 1, 1.1, [0]); return (a.dead > 0 || a.stuck > 0.25) && !b.dead && b.stuck < 0.2; },
};
