/* Pip & Bo - 16-3 Chocolate River Raft (rebuilt Dec 2026, team): one wild ride on a wafer raft, seen from the side.
   The raft breaks loose and the chocolate river carries it: the lollipop grove, a toffee gate, the rapids of Cake Canyon,
   a caramel whirl, a cave of rock sugar, a storm on Cocoa Lake with a giant gummy shark, a mad tow behind that shark
   and the Great Fudge Falls, down to the candy town.
   Pip paddles (action: a stroke, the raft goes faster). Bo throws the candy cane (action: it catches treat bags, the
   rings of gates, a friend in the river, the shark). Both run and jump on the deck, and their weight tips it: both at the
   back lifts the nose over a rock. Hit something, or fall off, and you lose a few sweets and climb back on.
   Own rules (ownStep): the raft floats on two springs over raftSurf(x), the heroes live in the raft's own frame (lx along
   the deck, h over it). The course is built once by raftCourse(). Pictures: chocolate-river-art.js; places: candy-places.js.
   Every global is prefixed raft / RAFT. */
'use strict';

const RAFT = { L: 150, roll: 0.6, drop: 0.7, cone: 0.6, g: 1900, jump: 650, run: 240, stroke: 46, strokeCd: 0.32, reach: 400, cols: 985, rows: 96 };

/* ---------- the river ---------- */
function raftCourse() {
  const P = [[-900, 560]], Z = [], O = [], N = [], S = []; let x = 0, y = 560;
  const go = (len, dy = 0) => { x += len; y += dy; P.push([x, y]); return x; }, zone = (name, cur, rough, scene, sub) => { if (Z.length) Z[Z.length - 1].x1 = x; Z.push({ x0: x, x1: 1e9, name, cur, rough, scene, sub }); };
  const o = (k, dx, more) => O.push(Object.assign({ k, x: x + dx, i: O.length }, more)), arc = (dx, n, h, dh = 0, gap = 46) => { for (let i = 0; i < n; i++) N.push({ x: x + dx + (i - (n - 1) / 2) * gap, h: h + dh * Math.sin((i + 0.5) / n * 3.14), c: N.length }); };
  const bag = (dx, h = 150) => o('bag', dx, { h });

  zone('dock', 150, 3, 'w16grove'); arc(560, 5, 96, 20); go(900);
  zone('Lollipop Grove', 165, 5, 'w16grove', 'Hop over what rolls aboard');
  arc(260, 5, 90, 26); o('roll', 640); bag(900, 170); arc(1180, 6, 92, 30); o('roll', 1520); go(1700, 46);
  o('rock', 420); arc(430, 4, 128, 0, 60); bag(800, 190); o('roll', 1080); o('roll', 1230); arc(1160, 7, 100, 34); go(1500, 40);
  o('ball', 220, { at: 50 }); arc(420, 6, 96, 34); bag(700, 190); o('roll', 860); o('spout', 1160); arc(1260, 7, 190, 70, 42); go(1640, 26);
  o('gate', 420); bag(-60, 180); go(700);
  zone('Cake Canyon', 225, 10, 'w16canyon', 'Hold on tight!'); arc(330, 5, 110, 30); go(380, 10); go(70, 90); go(420, 16); o('ball', -120, { at: 60 }); arc(120, 4, 95, 20); go(420, 16);
  o('rock', 200); arc(240, 5, 130, 20); go(520, 12); go(80, 150); arc(170, 6, 90, 40); go(430, 20); o('ball', 60, { at: -70 }); o('ball', 260, { at: 90 }); bag(420, 200); go(560, 16); o('spout', 60); arc(150, 7, 190, 70, 40); go(420, 14); o('roll', 60); go(330, 10); arc(150, 6, 150, 40, 48); go(90, 220); arc(260, 6, 100, 34); go(620, 6);
  o('ball', 60, { at: 0 }); o('rock', 420); arc(430, 4, 126, 10, 56); go(620, 14); go(80, 130); arc(170, 6, 90, 36); go(420, 12); o('roll', 40); o('roll', 210); bag(330, 200); go(560, 8);
  zone('Caramel Whirl', 200, 4, 'w16canyon', 'Paddle and pull!'); o('whirl', 640, { r: 560 }); go(1320);
  zone('Rock Sugar Cave', 180, 5, 'w16cave', 'Mind your heads'); S.push({ cave: 0, x0: x, x1: 0 }); arc(420, 5, 88, 22); o('cone', 620, { at: -40 }); o('cone', 720, { at: 70 }); bag(960, 180); go(1100, 30); go(120, 60); o('low', 380, { len: 420, c: 92 }); arc(590, 9, 30, 0, 48); go(1000, 10);
  o('spout', 60); arc(170, 6, 180, 60, 42); o('rock', 560); arc(570, 4, 124, 0, 56); o('cone', 860, { at: 0 }); o('cone', 940, { at: -90 }); o('cone', 1020, { at: 80 }); bag(1120, 180); go(1260, 34); go(110, 80); arc(180, 5, 96, 26); go(420, 6);
  o('gate', 400); o('cone', 40, { at: 60 }); o('cone', 130, { at: -60 }); o('cone', 200, { at: 10 }); go(620); o('low', 300, { len: 560, c: 92 }); arc(580, 12, 30, 0, 46); o('roll', 520); go(1040, 20); S[0].x1 = x;
  zone('Cocoa Lake', 120, 11, 'w16storm', 'Something is swimming here'); arc(500, 5, 100, 26); const lake = x; go(2300, 0);
  zone('Shark Tow', 470, 7, 'w16storm', 'Hold on!'); arc(240, 5, 90, 30, 70); o('roll', 620); arc(1000, 6, 96, 34, 70); o('roll', 1240); go(1500, 24); o('spout', 60); arc(330, 9, 190, 80, 60); o('roll', 900); arc(1240, 6, 100, 34, 70); go(1500, 30); arc(200, 5, 96, 20, 80); go(560, -34);
  zone('The Great Fudge Falls', 420, 0, 'w16town', ''); const edge = x; for (let i = 0; i < 14; i++) N.push({ x: x + 80 + i * 58, fly: 1, u: i / 14, h: 70 + 60 * Math.sin(i * 0.9), c: N.length }); go(80, 200); go(200, 26); go(80, 190); go(200, 26); go(90, 278); go(960, 0);
  zone('Candy Town', 230, 3, 'w16town', ''); arc(200, 7, 96, 30, 60); go(1050, 0); const dock = x; go(1600, 0);
  return { P, Z, O, N, S, lake, edge, dock, end: x };
}
// the river's own height at x (no waves)
function raftBase(C, x) { const P = C.P; let i = C._i || 0; if (P[i][0] > x) i = 0; while (i < P.length - 2 && P[i + 1][0] <= x) i++; C._i = i; const [x0, y0] = P[i], [x1, y1] = P[i + 1], u = clamp((x - x0) / (x1 - x0), 0, 1); return y0 + (y1 - y0) * u * u * (3 - 2 * u); }
function raftZone(C, x) { for (const z of C.Z) if (x < z.x1) return z; return C.Z[C.Z.length - 1]; }
// with waves, the dip of the whirl and the push of rocks under the raft
function raftSurf(st, x, t, body) {
  const C = st.C, z = raftZone(C, x), k = z.rough, W1 = st.whirl; let y = raftBase(C, x) + Math.sin(x * 0.011 - t * 2.1) * k + Math.sin(x * 0.027 - t * 3.3 + 1) * k * 0.45;
  if (W1 && Math.abs(x - W1.x) < 700) y += 86 * W1.k * Math.exp(-Math.pow((x - W1.x) / 270, 2)) + Math.sin(x * 0.03 + t * 5) * 5 * W1.k * Math.exp(-Math.pow((x - W1.x) / 330, 2));
  if (st.wake) { const d = x - st.wake.x; y -= Math.exp(-d * d / 9000) * st.wake.h; }
  if (body) for (const o of C.O) if (o.k === 'rock' && o.s === 'under' && Math.abs(x - o.x) < 120) y = Math.min(y, raftBase(C, x) - 36 * Math.exp(-Math.pow((x - o.x) / 52, 2)) + 8);
  return y;
}

(() => {
  const LV = LEVELS.find(l => l.name === 'Chocolate River Raft');
  Object.assign(LV, {
    kind: 'team', mode: 'raft', drawn: true, ownStep: true, big: true, recordName: 'Chocolate River Raft 2', noFalls: true, music: 'chocriver',
    cam: { zoom: 1.2, min: 0.6, look: 0, pad: [100, 100] }, theme: { scene: 'w16grove', stoneLook: 'none', life: '', motes: '' }, act: { label: 'paddle', labels: ['paddle', 'candy cane'] },
    jobs: {
      a: { title: 'Paddler', act: 'paddle', legend: '<kbd>A</kbd><kbd>D</kbd> run <kbd>W</kbd> jump', howTo: ['Every stroke pushes the raft on.'] },
      b: { title: 'Hooker', act: 'throw the candy cane', legend: '<kbd>A</kbd><kbd>D</kbd> run <kbd>W</kbd> jump', howTo: ['It catches treat bags and rings. Hold on to pull.'] },
    }, jobOf: ['a', 'b'],
    tip: 'One raft, one wild river! Pip paddles, Bo throws the candy cane. Stand at the back together to lift the nose.',
    switches: {}, signs: [], map: Array.from({ length: RAFT.rows }, (_, y) => (y === 16 ? '..1.2'.padEnd(RAFT.cols, '.') : '.'.repeat(RAFT.cols))),
  });
})();

Object.assign(Sfx.extra, {
  raftStroke(p) { this.noise(0.16, { f: 700 * p, to: 260, vol: 0.07 }); this.tone(190 * p, 0.12, 'sine', 0.05, 110); },
  raftThrow() { this.noise(0.14, { f: 900, to: 2400, vol: 0.05 }); this.tone(500, 0.12, 'triangle', 0.035, 900); },
  raftCatch() { this.tone(880, 0.06, 'triangle', 0.06); this.tone(1320, 0.1, 'triangle', 0.05, null, 0.05); },
  raftMiss() { this.tone(300, 0.1, 'triangle', 0.03, 220); },
  raftBag() { this.noise(0.12, { f: 2600, to: 900, vol: 0.08 }); [784, 988, 1175, 1568].forEach((f, i) => this.tone(f, 0.08, 'triangle', 0.04, null, 0.04 + i * 0.04)); },
  raftSweet(p) { this.tone(1040 * p, 0.06, 'triangle', 0.04, 1500 * p); },
  raftBonk() { this.tone(120, 0.24, 'sine', 0.16, 55); this.noise(0.18, { f: 600, to: 120, vol: 0.12 }); },
  raftSplash(p = 1) { this.noise(0.45, { f: 900 * p, to: 180, vol: 0.13 }); this.tone(220 * p, 0.25, 'sine', 0.05, 70); },
  raftCrank() { this.tone(210, 0.05, 'square', 0.025, 260); }, raftGate() { this.tone(98, 0.4, 'sine', 0.13, 60); this.noise(0.2, { f: 500, to: 120, vol: 0.1 }); },
  raftFin() { this.tone(82, 0.34, 'sawtooth', 0.045, 87); this.tone(87, 0.3, 'sawtooth', 0.045, 82, 0.36); }, raftRoar() { this.tone(170, 0.6, 'sawtooth', 0.06, 70); this.noise(0.5, { f: 700, to: 160, vol: 0.12 }); },
  raftSnap() { this.noise(0.1, { f: 2200, to: 400, vol: 0.16 }); this.tone(140, 0.2, 'square', 0.06, 60); },
  raftWhee() { this.tone(300, 0.9, 'triangle', 0.05, 900); this.noise(1.1, { f: 400, to: 1600, vol: 0.09 }); }, raftHop(p) { this.tone(330 * p, 0.12, 'sine', 0.04, 560 * p); }, raftBig() { this.noise(0.9, { f: 800, to: 90, vol: 0.22 }); this.tone(74, 0.7, 'sine', 0.2, 38); },
});

SONGS.chocriver = {
  bpm: 150, vol: 0.41, root: 57, scale: 'major', form: ['A', 'A2', 'B', 'A2', 'C', 'B'],
  inst: { lead: 'fiddle', bass: 'upright', arp: 'banjo', comp: 'pizz' }, oct: { lead: 0 },
  bass: '0 . 4 . 0 . 4 .', comp: '. x . x . x . x', arp: '0 2 4 2 0 2 4 2',
  drums: { k: 'x.......x.......', s: '....x.......x..x', z: 'x.xxx.xxx.xxx.xx' },
  sec: {
    A: { ch: [0, 0, 3, 4], lead: ['0 2 4 5 7 - 4 2', '4 - 2 0 2 - . .', '5 7 9 7 5 3 5 -', '6 4 6 8 9 - . .'] },
    A2: { ch: [0, 5, 1, [4, 0]], lead: ['7 - 9 7 4 5 7 -', '9 - 7 5 7 - 5 4', '8 7 5 3 5 6 8 -', '9 8 6 4 7 - - .'] },
    B: { ch: [5, 3, 0, 4], lead: ['9 9 7 9 11 - 9 7', '10 - 9 7 5 - 7 9', '11 9 7 4 7 - 9 -', '8 9 11 13 11 - . .'], drums: { k: 'x...x...x...x...', s: '....x..x....x..x', z: 'xxxxxxxxxxxxxxxx' } },
    C: { ch: [5, 5, 3, 4], lead: ['5 . 5 7 9 - 7 5', '4 . 4 5 7 - 5 4', '3 . 3 5 7 - 10 -', '8 - 9 - 11 - - .'], drums: { t: 'x..x..x.x..x..x.', k: 'x.......x.......' } },
  },
};

/* ---------- the ride ---------- */
// chocolate that splashes: thick drops, a ring on the river, a breath of brown steam
function raftSplash(x, y, k = 1, col = '#69402c') { for (let i = 0; i < 18 * k; i++) { const a = -1.57 + (Math.random() - 0.5) * 1.5, s = (120 + Math.random() * 240) * Math.sqrt(k); fxAdd({ kind: 'drop', x: x + (Math.random() - 0.5) * 18 * k, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 0.4 + Math.random() * 0.4, col: i % 4 ? col : '#a8744c', size: 1.8 + Math.random() * 2.8, grav: 1100 }); } fxAdd({ kind: 'ring', x, y, vx: 0, vy: 0, life: 0.55, col: '#c79a6c', size: 34 * k, width: 3, grav: 0, flat: 0.22 }); FX.smoke(x, y - 4, Math.round(3 * k), 'rgba(206,164,120,0.3)', 7 * k); }
const raftP = k => (k ? 1.12 : 1);
// a point on the deck: lx along it, h over it
function raftAt(b, lx, h) { const c = Math.cos(b.a), s = Math.sin(b.a); return [b.x + c * lx + s * h, b.y + s * lx - c * h]; }
function raftSpill(st, n, x, y) { const k = Math.min(n, st.sweets); st.sweets -= k; st.lost += k; for (let i = 0; i < k + 2; i++) st.bits.push({ x, y, vx: (Math.random() - 0.5) * 420, vy: -260 - Math.random() * 240, t: 0, c: i, bad: 1 }); }
function raftKnock(st, q, dir, up = 430) {
  if (q.stun > 0 || q.safe > 0 || q.wet) return false; q.stun = 0.75; q.safe = 1.7; q.vx = dir * 250; q.vh = up; q.on = false; q.h = Math.max(q.h, 1); st.hits++; const [x, y] = raftAt(st.b, q.lx, q.h + 14); Sfx.play('raftBonk'); FX.hit(x, y, { k: 0.7 }); FX.word(['Oof!', 'Bonk!', 'Yikes!'][st.hits % 3], x, y - 40, '#ffffff', 22); raftSpill(st, 3, x, y); rumble(q.k, 0.6, 0.5, 160); return true;
}
function raftWet(st, q) { const [x, y] = raftAt(st.b, q.lx, q.h); q.wet = 1; q.t = 0; q.x = x; q.y = y; q.vx = 0; q.stun = 0; st.dunks++; Sfx.play('raftSplash', raftP(q.k)); raftSplash(x, raftSurf(st, x, st.t), 1.6); raftSpill(st, 2, x, y); }
function raftHooks(st) { // what the candy cane can catch now, best first
  const C = st.C, b = st.b, H0 = st.q[1], [hx, hy] = H0.wet ? [H0.x, H0.y] : raftAt(b, H0.lx, H0.h + 24), L = []; if (H0.wet || H0.stun > 0) return L; const add = (x, y, o) => { const dx = x - hx, d = Math.hypot(dx, y - hy); if (dx > -190 && d < RAFT.reach + (o.far || 0)) L.push(Object.assign({ x, y, d }, o)); };
  const s = st.shark; if (s && (s.s === 'tired' || s.s === 'tow')) add(s.x - 32, s.y - (s.s === 'tow' ? 62 : 50), { k: 'fin', p: 0 }); if (st.q[0].wet) add(st.q[0].x, st.q[0].y - 10, { k: 'pal', p: 2 });
  for (const o of C.O) { if (o.k === 'gate' && !o.done && o.x - b.x < 420) add(o.x + 30, raftBase(C, o.x) - 168 + (o.u || 0) * 40, { k: 'ring', p: 1, o }); if (o.k === 'whirl' && !o.done && b.x > o.x - 260) add(o.x + 420, raftBase(C, o.x) - 150, { k: 'ring', p: 1, o, far: 170 }); if (o.k === 'bag' && !o.done && o.x > b.x - 160) add(o.x, raftBase(C, o.x) - o.h, { k: 'bag', p: 3, o }); }
  return L.sort((a, c) => a.p - c.p || a.d - c.d);
}
// a gobstopper rolls down the chute of the quarry, off its lip and onto the deck: the lip, and where the ball is now
function raftLip(C, o) { return [o.x + o.at + 110, raftBase(C, o.x) - 250]; }
function raftRolls(st, o) { const [x, y] = raftLip(st.C, o); if (o.t < RAFT.roll) { const u = o.t / RAFT.roll, k = 1 - u * u; return [x - 112 * k, y - 32 - 36 * k]; } const u = Math.min(1, (o.t - RAFT.roll) / RAFT.drop), [dx, dy] = raftAt(st.b, o.at, 25); return [x + (dx - x) * u, y - 32 + (dy - y + 32) * (u * u * 0.86 + u * 0.14)]; }
function raftBagPop(st, x, y) { Sfx.play('raftBag'); FX.ring(x, y, 60, '#fff0c0', 6, 0.3); FX.sparks(x, y, 12, '#ffd98a'); for (let i = 0; i < 5; i++) st.bits.push({ x, y, vx: (Math.random() - 0.5) * 260, vy: -180 - Math.random() * 160, t: 0, c: i, home: 0.25 + i * 0.07 }); st.bags++; }
function raftTick(st, dt) {
  const C = st.C, b = st.b, ps = G.players, z = raftZone(C, b.x), g = RAFT.g; st.t += dt; const t = st.t; st.msg = Math.max(0, st.msg - dt);
  if (z !== st.zone) { st.zone = z; if (z.sub) HUD.chapter(z.name, z.sub); }
  // the start: the pipe bursts and the wave takes the raft along
  if (!st.off) { if (t > 0.7 && !st.burst) { st.burst = 1; Sfx.play('raftBig'); fxShake(0.35); HUD.say('Here comes the chocolate!', 2.4); } if (t > 1.5) { st.off = 1; b.v = 330; Sfx.play('raftWhee'); FX.word('SNAP!', b.x - 150, b.y - 60, '#ffffff', 26); FX.shards(b.x - 158, b.y - 10, 8, ['#c98a4e', '#fff0dc'], 240); } }
  st.wake = st.off && t < 4.5 ? { x: b.x - 120 + Math.max(0, t - 1.5) * 60, h: 60 * clamp(4.5 - t, 0, 1) } : st.burst && !st.off ? { x: -260 + (t - 0.7) * 620, h: 70 } : null;
  // the heroes
  const A = [0, 0]; let act = 0;
  for (const q of st.q) {
    const p = ps[q.k], inp = p.input, hop = p.pendingJump, hit = p.pendingAct; p.pendingJump = false; p.pendingAct = false; q.t += dt; q.stun = Math.max(0, q.stun - dt); q.safe = Math.max(0, q.safe - dt); q.sq = Math.max(0, q.sq - dt * 4); const dir = st.done ? (st.done > 0.4 && q.lx < 60 + q.k * 40 ? 0.6 : 0) : q.stun > 0 ? 0 : (inp.right ? 1 : 0) - (inp.left ? 1 : 0);
    if (q.pull) { q.pull = Math.min(1, q.pull + dt * 2.4); const [x1, y1] = raftAt(b, 0, 0), u = q.pull; q.x = q.px + (x1 - q.px) * u; q.y = q.py + (y1 - q.py) * u - Math.sin(u * 3.14) * 130; if (u >= 1) { q.pull = 0; q.wet = 0; q.lx = 0; q.h = 0; q.vh = 0; q.vx = 0; q.on = true; q.sq = 1; q.safe = 1; } }
    else if (q.wet) { // swimming after the raft
      const side = q.x < b.x ? -1 : 1, d = Math.abs(q.x - b.x) - RAFT.L; q.vx += ((side < 0 ? Math.max(0, b.v) + 130 + (dir > 0 ? 70 : 0) : Math.max(0, b.v) * 0.3 - 60 - (dir < 0 ? 60 : 0)) - q.vx) * dt * 4; q.x += q.vx * dt; if (q.x < b.x - 620) q.x = b.x - 620; q.y = raftSurf(st, q.x, t) + 8 + Math.sin(q.t * 7) * 2; if ((d < 26 || q.x < b.x + 90 && q.x > b.x - 90) && q.t > 0.5) { q.wet = 0; q.lx = side * (RAFT.L - 26); q.h = 0; q.vh = 330; q.vx = -side * 120; q.on = false; q.safe = 1.1; Sfx.play('raftHop', raftP(q.k)); } }
    else {
      const tv = dir * RAFT.run + Math.sin(b.a) * (q.stun > 0 ? 500 : 60); q.vx += clamp(tv - q.vx, -1, 1) * Math.min(Math.abs(tv - q.vx), (q.on ? 2100 : 1300) * dt); if (dir) q.face = dir; q.lx += q.vx * dt;
      if (hop && q.on && !st.done) { q.vh = RAFT.jump; q.on = false; q.sq = 0.6; Sfx.play('raftHop', raftP(q.k)); } if (!q.on) { const gl = b.fall ? 560 : clamp(g - 0.8 * b.ay, 420, 2700); q.vh -= gl * dt * (q.vh > 0 && !inp.jump && !b.fall && q.stun <= 0 ? 1.7 : 1); q.h += q.vh * dt; if (q.h <= 0 && q.vh <= 0 && Math.abs(q.lx) < RAFT.L + 6) { q.sq = clamp(-q.vh / 700, 0.2, 1); q.h = 0; q.vh = 0; q.on = true; } } else if (Math.abs(q.lx) > RAFT.L + 4) { q.on = false; q.vh = 0; }
      if (st.done) { q.lx = clamp(q.lx, -130, 130); } if (q.h < -34 && !b.fall) raftWet(st, q); if (b.fall) { q.lx = clamp(q.lx, -RAFT.L + 14, RAFT.L - 14); if (q.h < 0) { q.h = 0; q.vh = 0; q.on = true; } } if (q.on) A[q.k] = q.lx;
    }
    if (hit && !st.done && q.stun <= 0 && !q.wet && !q.pull) act |= 1 << q.k; const [px, py] = q.wet || q.pull ? [q.x, q.y] : raftAt(b, q.lx, q.h); p.x = px - 11; p.y = py - 26; p.vx = b.v; p.vy = b.vy;
  }
  const a = st.q[0], h = st.q[1], hk = st.hook; st.cool = Math.max(0, st.cool - dt); st.oar = Math.max(0, st.oar - dt * 3.2);
  // Pip: one stroke
  if (act & 1 && st.cool <= 0 && st.off) { st.cool = RAFT.strokeCd; st.oar = 1; st.strokes++; if (!b.fall) { b.v = Math.min(b.v + RAFT.stroke, Math.max(b.v, z.cur + 110)); const [x, y] = raftAt(b, a.lx - 26, -14); Sfx.play('raftStroke', 0.95 + (st.strokes % 3) * 0.05); raftSplash(x, y, 0.6); } }
  // Bo: the candy cane on its liquorice line
  const from = () => raftAt(b, h.lx + h.face * 6, h.h + 26);
  if (act & 2 && hk.s === 'idle' && st.off) { const L = raftHooks(st)[0]; [hk.x, hk.y] = from(); hk.t = 0; hk.tg = L || null; hk.s = 'out'; hk.aim = L ? null : [b.x + h.lx + h.face * 230, hk.y - 90]; Sfx.play('raftThrow'); if (L) h.face = L.x < hk.x ? -1 : 1; }
  if (hk.s !== 'idle') {
    hk.t += dt; const [fx, fy] = from(), L = hk.tg && hk.tg.k !== 'none' ? raftHooks(st).find(q => q.k === hk.tg.k && q.o === hk.tg.o) || hk.tg : null, X = L ? L.x : hk.aim ? hk.aim[0] : fx, Y = L ? L.y : hk.aim ? hk.aim[1] : fy;
    if (hk.s === 'out') { const d = Math.hypot(X - hk.x, Y - hk.y), v = 1500 * dt; if (d < v + 4) { hk.x = X; hk.y = Y; if (!L) { hk.s = 'back'; Sfx.play('raftMiss'); } else if (L.k === 'bag') { L.o.done = 1; raftBagPop(st, X, Y); hk.s = 'back'; } else if (L.k === 'pal') { hk.s = 'back'; Sfx.play('raftCatch'); Object.assign(a, { pull: 0.001, px: a.x, py: a.y }); FX.word('Got you!', X, Y - 40, PCOL[1], 22); st.saves++; } else { hk.s = 'hold'; hk.slip = 0; Sfx.play('raftCatch'); FX.ring(X, Y, 40, '#fff6d0', 5, 0.25); if (L.k === 'fin' && st.shark.s === 'tired') raftTow(st); } } else { hk.x += (X - hk.x) / d * v; hk.y += (Y - hk.y) / d * v; } if (hk.t > 0.8) hk.s = 'back'; }
    else if (hk.s === 'hold') { hk.x = X; hk.y = Y; const k = hk.tg.k; if ((k !== 'fin' && (h.wet || h.stun > 0)) || (k === 'ring' && ((hk.slip = ps[1].input.act ? 0 : (hk.slip || 0) + dt) > 0.9 || hk.tg.o.done)) || (k === 'fin' && !(st.shark && st.shark.s === 'tow'))) { hk.s = 'back'; hk.tg = null; hk.aim = null; } }
    else { const d = Math.hypot(fx - hk.x, fy - hk.y), v = 1900 * dt; if (d < v + 8) { hk.s = 'idle'; hk.tg = null; } else { hk.x += (fx - hk.x) / d * v; hk.y += (fy - hk.y) / d * v; } }
  }
  const holding = o => hk.s === 'hold' && hk.tg.o === o;
  // the current
  let cur = st.off ? z.cur : 0; const nose = b.x + RAFT.L; if (z.name === 'Cocoa Lake') { const s = st.shark; cur = s && s.s === 'tow' ? 470 : clamp((C.lake + 1500 - b.x) * 0.2, 0, 110); if (!s || s.s !== 'tow') b.v = Math.min(b.v, Math.max(0, (C.lake + 1900 - b.x) * 0.8)); } if (st.won) cur = clamp((C.dock - 40 - nose) * 1.2, 0, 230);
  let k = 0.95; for (const o of C.O) {
    if (o.k === 'gate' && !o.done) { const up = holding(o); o.u = clamp((o.u || 0) + (up ? dt / 1.1 : -dt / 3), 0, 1); if (up && (o.tick = (o.tick || 0) - dt) < 0 && o.u < 1) { o.tick = 0.13; Sfx.play('raftCrank'); } if (nose > o.x - 330) { cur = nose > o.x - 70 ? -24 : 70; if (nose > o.x - 8 && o.u < 0.86 && nose < o.x + 60) { if (b.v > 60) { Sfx.play('raftBonk'); fxShake(0.15); b.w -= 0.3; } b.x = o.x - 8 - RAFT.L; b.v = Math.min(0, -b.v * 0.3); } if (nose > o.x + 90) { o.done = 1; o.u = 1; Sfx.play('raftGate'); FX.word('Through!', o.x, raftBase(C, o.x) - 210, '#ffd447', 28); st.helped++; } } }
    else if (o.k === 'whirl' && !o.done) {
      st.whirl = st.whirl || { x: o.x, k: 1 }; const d = b.x - o.x; if (d > -300) { if (!o.in) { o.in = 1; Sfx.play('raftFin'); HUD.say('The whirl has got you! Paddle and pull together!', 3.4); } if (d < -40 && !o.held) b.v += (150 - b.v) * dt; else { o.held = 1; const rope = holding(o) ? 150 : 0, n = st.strokes - (o.n === undefined ? st.strokes : o.n); o.n = st.strokes; if (n) o.tire = Math.min(1, (o.tire || 0) + (rope ? 0.085 : 0.012)); st.whirl.k = 1 - 0.5 * (o.tire || 0); const pull = (clamp(d / 200, -1, 1) * 165 + 60) * (1 - 0.62 * (o.tire || 0)); b.v += (-pull + rope - b.v * (b.v > 0 ? 1.1 : 0.7)) * dt; if (d < -200) b.v = Math.max(b.v, 30); } k = 0; b.w += Math.sin(t * 3.1) * 0.9 * dt; if (Math.random() < dt * 14) fxAdd({ kind: 'soft', x: o.x + (Math.random() - 0.5) * 520, y: raftSurf(st, o.x, t) - 4, vx: -d, vy: -20, life: 0.7, col: 'rgba(240,190,120,0.6)', size: 8, grav: 0 }); if (d > 330) { o.done = 1; b.v = 420; Sfx.play('raftWhee'); FX.word('We’re out!', b.x, b.y - 120, '#ffd447', 30); FX.ring(b.x, b.y, 130, '#ffe0a0', 8, 0.4); st.helped++; } }
    }
  }
  if (st.whirl && !C.O.some(o => o.k === 'whirl' && !o.done)) { st.whirl.k = Math.max(0, st.whirl.k - dt * 0.8); if (!st.whirl.k) st.whirl = null; }
  if (k) b.v += (cur - b.v) * k * (b.v > cur ? 0.75 : 1) * dt * (cur > 400 ? 1.6 : 1); if (st.won && nose > C.dock - 46) { b.v = 0; b.x = Math.min(b.x, C.dock - 46 - RAFT.L); } b.x += b.v * dt;
  // floating: two springs, the weight on the deck, falls
  if (!b.fall && !st.won && b.x > C.edge - 6) { b.fall = 0.001; b.vy = -170; b.v = 500; b.w = -0.2; st.hook.s = 'idle'; if (st.shark) { st.shark.s = 'fall'; st.shark.t = 0; } Sfx.play('raftWhee'); HUD.chapter('The Great Fudge Falls', 'Wheeeee!'); for (const q of st.q) { if (q.wet) { q.wet = 0; q.lx = q.k * 60 - 30; q.h = 30; } q.on = false; q.vh = 210; } }
  const vy0 = b.vy; if (b.fall) { b.fall += dt; b.v += (500 - b.v) * dt * 3; b.vy += 640 * dt; b.y += b.vy * dt; b.w += ((A[0] + A[1]) * 0.004 - b.a * 3 - b.w * 1.4) * dt; b.a += b.w * dt; const s = raftSurf(st, b.x, t); if (b.y > s - 6 && b.vy > 0) raftLand(st, s); }
  else {
    const e = RAFT.L * 0.86, c = Math.cos(b.a), s = Math.sin(b.a), end = d => { const x = b.x + c * d, y = b.y + s * d + 32, sf = raftSurf(st, x, t, 1), sv = (raftSurf(st, x + b.v * dt, t + dt, 1) - sf) / dt, dep = y - sf, v = b.vy + b.w * d * c; return dep > 0 ? -(clamp(dep, 0, 62) / 62) * 3.1 * g - (v - clamp(sv, -500, 700)) * 7.5 : 0; };
    const f1 = end(e), f0 = end(-e); b.vy += (g + (f0 + f1) / 2) * dt; b.w += ((f1 - f0) / (2 * e) * 1.25 + (A[0] + A[1]) * 0.105 - b.w * 1.8) * dt; b.vy = clamp(b.vy, -900, 1100); b.w = clamp(b.w, -3, 3); b.y += b.vy * dt; b.a = clamp(b.a + b.w * dt, -0.6, 0.6); const air = f1 === 0 && f0 === 0; if (air) b.air += dt; else { if (b.air > 0.22) { Sfx.play('raftSplash', 0.8); const s1 = raftSurf(st, b.x, t); raftSplash(b.x + 100, s1, 2); raftSplash(b.x - 100, s1, 2); fxShake(0.16); if (b.air > 0.3) FX.word('SPLASH!', b.x, b.y - 130, '#ffe6b8', 26); } b.air = 0; }
  }
  b.ay += ((b.vy - vy0) / dt - b.ay) * Math.min(1, dt * 26);
  // what the river throws at you
  for (const o of C.O) {
    const y0 = raftBase(C, o.x);
    if (o.k === 'roll') { if (!o.s && nose > o.x - 6 && !b.fall && b.v > 0) { o.s = 'deck'; o.lx = RAFT.L + 4; o.v = -clamp(b.v * 0.62, 110, 235); Sfx.play('raftGate'); raftSplash(o.x, y0, 0.8); } if (o.s === 'deck') { o.lx += o.v * dt; o.r = (o.r || 0) + o.v * dt / 19; for (const q of st.q) if (!q.wet && Math.abs(q.lx - o.lx) < 25 && q.h < 27) raftKnock(st, q, -1); if (o.lx < -RAFT.L - 8) { o.s = 'gone'; [o.gx, o.gy] = raftAt(b, o.lx, 0); raftSplash(o.gx, o.gy + 16, 0.8); Sfx.play('raftSplash', 1.3); } } }
    if (o.k === 'ball') { if (!o.s && b.x > o.x - 40) { o.s = 'fall'; o.t = 0; o.lx = o.at; [o.wx, o.wy] = raftRolls(st, o); Sfx.play('raftFin'); } if (o.s === 'fall') { o.t += dt; const wx = o.wx; [o.wx, o.wy] = raftRolls(st, o); o.r = (o.r || 0) + (o.wx - wx) / 25; if (o.t >= RAFT.roll + RAFT.drop) { o.s = 'deck'; o.h = 0; o.vh = 260; o.v = o.at > 0 ? -90 : 90; b.w += o.at * 0.008; Sfx.play('raftBonk'); fxShake(0.18); const [x, y] = raftAt(b, o.lx, 0); FX.dust(x, y, 0, 10); FX.ring(x, y, 60, '#fff0d0', 5, 0.3); for (const q of st.q) if (!q.wet && Math.abs(q.lx - o.lx) < 42 && q.h < 60) raftKnock(st, q, q.lx < o.lx ? -1 : 1); } } if (o.s === 'deck') { o.v += Math.sin(b.a) * g * 0.6 * dt; o.vh -= g * dt; o.h += o.vh * dt; if (o.h < 0) { o.h = 0; o.vh = Math.abs(o.vh) > 120 ? -o.vh * 0.45 : 0; } o.lx += o.v * dt; o.r = (o.r || 0) + o.v * dt / 24; for (const q of st.q) if (!q.wet && Math.abs(q.lx - o.lx) < 29 && q.h < o.h + 34) raftKnock(st, q, o.v < 0 ? -1 : 1); if (Math.abs(o.lx) > RAFT.L + 10) { o.s = 'gone'; [o.gx, o.gy] = raftAt(b, o.lx, 0); raftSplash(o.gx, o.gy + 16, 1.2); Sfx.play('raftSplash'); } } }
    if (o.k === 'cone') { // it hangs at one spot of the roof (wx) and falls straight down: lx = where on the deck that will be
      if (!o.wx) o.wx = o.x + 330 + o.at; const left = o.s === 'shake' ? 1 - o.t + RAFT.cone : o.s === 'fall' ? RAFT.cone - o.t : 1 + RAFT.cone; o.lx = o.wx - b.x - Math.max(0, b.v) * left;
      if (!o.s && o.lx < o.at) { o.s = 'shake'; o.t = 0; Sfx.play('raftCrank'); } if (o.s === 'shake') { o.t += dt; if (Math.random() < 0.3) fxAdd({ kind: 'soft', x: o.wx + Math.random() * 20 - 10, y: raftCeil(C, o.wx) + 40, vx: 0, vy: 60, life: 0.5, col: 'rgba(214,236,226,0.7)', size: 4, grav: 300 }); if (o.t > 1) { o.s = 'fall'; o.t = 0; o.wy = o.y0 = raftCeil(C, o.wx) + 62; } }
      else if (o.s === 'fall') { o.t += dt; const lx = o.wx - b.x, on = Math.abs(lx) < RAFT.L, [, dy] = raftAt(b, on ? lx : 0, 0), foot = on ? dy : raftSurf(st, o.wx, t), u = o.t / RAFT.cone; o.wy = o.y0 + (foot - o.y0) * (u * u * 0.8 + u * 0.2); if (u >= 1) { o.s = 'gone'; Sfx.play('raftSnap'); FX.shards(o.wx, foot - 10, 12, ['#86aecb', '#f3ead6', '#d59a5e'], 320); if (on) { fxShake(0.12); for (const q of st.q) if (!q.wet && Math.abs(q.lx - lx) < 32 && q.h < 70) raftKnock(st, q, q.lx < lx ? -1 : 1); } else raftSplash(o.wx, foot, 1); } } }
    if (o.k === 'rock' && !o.s && nose > o.x - 34) { const [, ny] = raftAt(b, RAFT.L, 0); if (ny + 22 < y0 - 8) { o.s = 'under'; Sfx.play('raftGate'); FX.word('Over it!', o.x, y0 - 90, '#ffd447', 26); st.over++; } else { o.s = 'gone'; b.v = -90; b.w += 1.2; Sfx.play('raftBonk'); fxShake(0.3); hitStop(0.06); FX.shards(o.x, y0 - 10, 18, ['#ff9fc0', '#ffd98a', '#ffffff', '#9fe6f0'], 380); FX.word('BONK!', o.x, y0 - 90, '#ffffff', 30); st.bonks++; raftSpill(st, 5, b.x + 20, b.y - 50); for (const q of st.q) if (!q.wet) { q.vx += 260; if (q.on) { q.vh = 240; q.on = false; } } } }
    if (o.k === 'spout' && !o.s && b.x > o.x - 20) { o.s = 'up'; o.t = 0; b.vy = -760; b.w = -0.4; Sfx.play('raftBig'); fxShake(0.25); raftSplash(b.x, b.y + 20, 3); FX.word('WHOOSH!', b.x, b.y - 130, '#ffe6b8', 28); } if (o.s === 'up') o.t += dt;
    if (o.k === 'low' && b.x > o.x - 200 && b.x < o.x + o.len + 200) for (const q of st.q) { if (q.wet || q.stun > 0) continue; const [qx] = raftAt(b, q.lx, q.h); if (qx > o.x && qx < o.x + o.len && q.h > o.c - 40) { if (raftKnock(st, q, -1, -60)) FX.word('Mind your head!', qx, b.y - 130, '#ffffff', 20); } }
  }
  if (st.shark || b.x > C.lake + 120 && !st.won && !b.fall) raftShark(st, dt);
  // sweets: in the air, and flying home into the jar
  for (const n of C.N) { if (n.got || n.x < b.x - 500) continue; if (n.x > b.x + 700) continue; const y = raftNY(st, n); for (const q of st.q) { const [x, yy] = q.wet ? [q.x, q.y] : raftAt(b, q.lx, q.h + 15); if (Math.hypot(n.x - x, y - yy) < 34) { n.got = 1; st.sweets++; Sfx.play('raftSweet', 1 + (st.run = st.runT > 0 ? Math.min(8, st.run + 1) : 0) * 0.07); st.runT = 0.8; FX.glint(n.x, y); fxAdd({ kind: 'star', x: n.x, y, vx: 0, vy: -50, life: 0.35, col: '#ffe27a', size: 8, grav: 0 }); break; } } } st.runT -= dt;
  const [jx, jy] = raftAt(b, 6, 40); for (const c of st.bits) { c.t += dt; if (c.home && c.t > c.home) { const u = Math.min(1, (c.t - c.home) * 3.2); c.x += (jx - c.x) * u * dt * 22 + b.v * dt; c.y += (jy - c.y) * u * dt * 22; if (Math.hypot(c.x - jx, c.y - jy) < 22) { c.gone = 1; st.sweets++; st.jar = 1; Sfx.play('raftSweet', 1.1 + c.c * 0.08); } } else { c.x += (c.vx + b.v * 0.9) * dt; c.vy += 900 * dt; c.y += c.vy * dt; } if (c.bad && c.t > 1.1) c.gone = 1; } st.bits = st.bits.filter(c => !c.gone); st.jar = Math.max(0, st.jar - dt * 3);
  if (b.v > 320 && Math.random() < dt * 30 && !b.fall) { const x = b.x - 140 + Math.random() * 300; raftSplash(x, raftSurf(st, x, t), 0.35); }
  // the end: the town's pier
  if (st.won && !st.done && nose > C.dock - 50) { st.done = 0.001; Sfx.play('win'); fxShake(0.12); for (const q of st.q) if (q.wet) { q.wet = 0; q.lx = 60; q.h = 0; q.on = true; } } if (st.done) { st.done += dt; for (const q of st.q) if (st.done > 0.6 + q.k * 0.2 && q.on && st.done < 2.4) { q.vh = 420; q.on = false; } if ((st.fw -= dt) < 0) { st.fw = 0.34; const x = C.dock + (Math.random() - 0.4) * 700, y = raftBase(C, C.dock) - 320 - Math.random() * 160; FX.ring(x, y, 80, ['#ffd447', '#ff7fa8', '#7fe0ff'][Math.floor(Math.random() * 3)], 5, 0.5); FX.sparks(x, y, 22, ['#ffd447', '#ff9fc0', '#9fe6ff'][Math.floor(Math.random() * 3)], null, 0, 330); Sfx.play('pop'); } if (st.done > 2.9 && !st.over1) { st.over1 = 1; levelClear(); } }
  raftCam(st);
}
// where a sweet hangs: over the river, or on the path of the big fall
function raftNY(st, n) { if (n.fly) { const T = (n.x - st.C.edge) / 500; return raftBase(st.C, st.C.edge - 20) - 34 - 170 * T + 320 * T * T - n.h; } return raftBase(st.C, n.x) - n.h + Math.sin(st.t * 3 + n.c) * 3; }
function raftLand(st, s) {
  const b = st.b; b.fall = 0; b.y = s - 8; b.vy = 120; b.v = 330; st.won = 1; Sfx.play('raftBig'); fxShake(0.6); hitStop(0.09); Cam.punch(0.1); for (let i = -4; i < 5; i++) raftSplash(b.x + i * 46, s, 3, i & 1 ? '#ead0a8' : '#69402c'); FX.ring(b.x, s, 260, '#fff6e6', 12, 0.6); FX.word('KER-SPLASH!', b.x, b.y - 170, '#ffd447', 42); for (const q of st.q) { q.vh = 640; q.on = false; q.sq = 1; }
}

/* ---------- the gummy shark ---------- */
const RAFT_BITES = [{ k: 'back', lo: -170, hi: -10, say: 'Run to the front!' }, { k: 'front', lo: 10, hi: 170, say: 'Run to the back!' }, { k: 'mid', lo: -72, hi: 72, say: 'Split up!' }, { k: 'front', lo: 0, hi: 170, say: 'To the back!' }, { k: 'back', lo: -170, hi: 30, say: 'To the front, quick!' }, { k: 'mid', lo: -84, hi: 84, say: 'Split up!' }, { k: 'front', lo: -20, hi: 170, say: 'To the back, quick!' }];
function raftShark(st, dt) {
  const b = st.b, C = st.C; let s = st.shark; if (!s) { s = st.shark = { s: 'come', t: 0, n: 0, x: b.x - 700, y: b.y, a: 0, open: 0 }; Sfx.play('raftFin'); }
  s.t += dt; const sy = x => raftSurf(st, x, st.t);
  if (s.s === 'come') { s.x += (b.x - 260 - s.x) * dt * 1.6 + b.v * dt; s.y = sy(s.x); if ((s.beat = (s.beat || 0) - dt) < 0) { s.beat = 0.8; Sfx.play('raftFin'); } if (s.t > 2.2) { s.s = 'warn'; s.t = 0; HUD.say('A gummy shark! Watch the deck where it glows.', 3.2); } }
  else if (s.s === 'warn') { const w = RAFT_BITES[s.n % 7], tx = b.x + (w.k === 'back' ? -230 : w.k === 'front' ? 240 : -60 + s.t * 60); s.x += (tx - s.x) * dt * 4 + b.v * dt; s.y = sy(s.x) + (w.k === 'mid' ? 40 : 0); if ((s.beat = (s.beat || 0) - dt) < 0) { s.beat = 0.42; Sfx.play('raftFin'); } if (s.t > (s.n ? 1.4 - s.n * 0.05 : 1.9)) { s.s = 'bite'; s.t = 0; s.hit = 0; Sfx.play('raftRoar'); raftSplash(s.x, sy(s.x), 2.6); } }
  else if (s.s === 'bite') { const w = RAFT_BITES[s.n % 7]; if (s.t > 0.2 && !s.hit) { s.hit = 1; Sfx.play('raftSnap'); fxShake(0.25); let got = 0; for (const q of st.q) if (!q.wet && q.lx > w.lo && q.lx < w.hi && q.h < 90) got += raftKnock(st, q, w.k === 'back' ? 1 : w.k === 'front' ? -1 : q.lx < 0 ? -1 : 1, 520) ? 1 : 0; b.w += w.k === 'back' ? -1.3 : w.k === 'front' ? 1.3 : 0; b.vy += 160; const [x, y] = raftAt(b, (w.lo + w.hi) / 2, 0); FX.shards(x, y, 7, ['#d99a55', '#f3c98a', '#ffd3e6'], 260); if (!got) { FX.word('MISSED!', x, y - 120, '#ffd447', 28); } }
    if (s.t > 1.0) { s.n++; s.t = 0; s.s = s.n >= 7 ? 'tired' : 'warn'; if (s.n >= 7) { HUD.say('It’s worn out! Hook its fin!', 3.5); s.pass = 0; } } }
  else if (s.s === 'tired') { const tx = b.x + 250 + Math.sin(s.t * 1.2) * 40; s.x += (tx - s.x) * dt * 3 + b.v * dt; s.y = sy(s.x) + 6; }
  else if (s.s === 'tow') { const tx = b.x + 350 + Math.sin(st.t * 2) * 30; s.x += (tx - s.x) * dt * 4 + b.v * dt; const j = (s.t % 2.6); s.jy = j < 0.9 ? -Math.sin(j / 0.9 * 3.14) * 120 : 0; s.a = j < 0.9 ? -Math.cos(j / 0.9 * 3.14) * 0.6 : 0; s.y = sy(s.x) + s.jy; if (j < dt * 1.5 || Math.abs(j - 0.9) < dt) { raftSplash(s.x, sy(s.x), 1.8); Sfx.play('raftSplash', 1.1); } if (s.x > C.edge) { s.s = 'fall'; s.t = 0; st.hook.s = 'back'; } }
  else if (s.s === 'fall') { if (!s.fly) { const X = C.edge + 1430, d = raftBase(C, X) - 110 - s.y; s.vy = -330; s.fly = (330 + Math.sqrt(330 * 330 + 1280 * Math.max(0, d))) / 640; s.vx = (X - s.x) / s.fly; s.t = 0; } if (!s.stuck) { s.vy += 640 * dt; s.x += s.vx * dt; s.y += s.vy * dt; s.a += dt * 7.96 / s.fly; if (s.t >= s.fly) { s.stuck = 1; s.t = 0; s.x = C.edge + 1430; s.a = 1.68; raftSplash(s.x, s.y, 3, '#f3e4c8'); Sfx.play('raftBig'); } } }
}
function raftTow(st) { const s = st.shark; s.s = 'tow'; s.t = 0; Sfx.play('raftRoar'); Sfx.play('raftWhee'); fxShake(0.4); Cam.punch(0.06); HUD.chapter('Shark Tow!', 'Hold on!'); st.b.v = 380; for (const q of st.q) if (q.wet) Object.assign(q, { pull: 0.001, px: q.x, py: q.y }); }
function raftCam(st, snap) {
  const b = st.b, z = st.zone || st.C.Z[0], s = st.shark, w = b.fall ? 1240 : st.won ? 1000 : { 'Cake Canyon': 940, 'Caramel Whirl': 1000, 'Rock Sugar Cave': 880, 'Cocoa Lake': 960, 'Shark Tow': 1060 }[z.name] || 860, h = w * H / W, lead = b.fall ? 40 : clamp(b.v * 0.3, 0, 170) + w * 0.13;
  let cy = b.fall ? b.y + 40 : raftBase(st.C, b.x + 60) - h * 0.215 + (st.whirl ? 30 : 0); const cx = Math.min(b.x + lead, st.C.dock + 380 - w / 2 + 120); st.cw = st.cw === undefined || snap ? w : st.cw + (w - st.cw) * 0.012; const W1 = st.cw, H1 = W1 * H / W; st.cy = st.cy === undefined || snap ? cy : st.cy + (cy - st.cy) * (b.fall ? 0.09 : 0.03);
  Cam.show(Math.max(0, cx - W1 / 2), st.cy - H1 / 2, W1, H1, 0.4); if (snap) { const t = Cam.want(); Cam.cx = t.cx; Cam.cy = t.cy; Cam._z = t.z; Cam.place(); }
}

MODES.raft = {
  legend: { pip: '<kbd>A</kbd><kbd>D</kbd> run <kbd>W</kbd> jump <kbd>F</kbd> paddle', bo: '<kbd>←</kbd><kbd>→</kbd> run <kbd>↑</kbd> jump <kbd>/</kbd> candy cane' },
  scenes: ['w16grove', 'w16canyon', 'w16cave', 'w16storm', 'w16town'],
  medals: { bronze: 'Ride the river all the way to Candy Town', goals: [{ key: 'sweets', gold: 95, silver: 60, more: true, word: 'sweet' }, { key: 'time', gold: 190, silver: 310 }, { key: 'ouch', gold: 5, silver: 14, word: 'tumble' }] },
  medalValues() { const s = G.mst; return { sweets: s.sweets, ouch: s.dunks + s.bonks }; },
  stats() { const s = G.mst; return [['Sweets in the jar', String(s.sweets)], ['Treat bags', s.bags + ' of ' + s.C.O.filter(o => o.k === 'bag').length], ['Paddle strokes', String(s.strokes)], ['Swims in chocolate', String(s.dunks)]]; },
  setup(st, L) {
    for (const row of L.grid) row.fill('.'); const C0 = raftCourse(); C0.total = C0.N.length + C0.O.filter(o => o.k === 'bag').length * 5;
    Object.assign(st, { C: C0, t: 0, off: 0, burst: 0, msg: 0, b: { x: 330, y: 540, v: 0, vy: 0, a: 0, w: 0, ay: 0, air: 0, fall: 0 }, q: [0, 1].map(k => ({ k, lx: k ? 40 : -50, h: 0, vx: 0, vh: 0, on: true, face: 1, t: 0, stun: 0, safe: 0, wet: 0, pull: 0, sq: 0, x: 0, y: 0 })), hook: { s: 'idle', x: 0, y: 0, t: 0, tg: null }, cool: 0, oar: 0, sweets: 0, lost: 0, bags: 0, strokes: 0, hits: 0, dunks: 0, bonks: 0, over: 0, saves: 0, helped: 0, bits: [], jar: 0, run: 0, runT: 0, shark: null, whirl: null, zone: C0.Z[0], won: 0, done: 0, fw: 0, wake: null });
    for (const p of G.players) Object.assign(p, { alive: false, respawnT: Infinity }); st.b.y = raftSurf(st, st.b.x, 0) - 14; raftDress(st); raftCam(st, true);
  },
  step(dt) { raftTick(G.mst, dt); },
  test: { RAFT, hooks: raftHooks, base: raftBase, surf: raftSurf, at: raftAt, zone: raftZone, bites: RAFT_BITES, ny: raftNY },
  backdrop() {
    if (artPlain()) return false; const st = G.mst, C0 = st.C; if (!C0) return false; const V = Cam.view(), mx = V.x + V.w / 2, y = st.b.fall || st.won ? raftBase(C0, C0.dock) + 60 : raftBase(C0, st.b.x + 60) + 60, cave = C0.S[0], i = C0.Z.findIndex(z => mx < z.x1), z = C0.Z[i], prev = C0.Z[i - 1], out = s => s !== 'w16cave';
    const fade = prev && prev.scene !== z.scene && out(z.scene) && out(prev.scene) ? clamp((mx - z.x0) / 500, 0, 1) : 1, base = out(z.scene) ? z.scene : mx < (cave.x0 + cave.x1) / 2 ? 'w16canyon' : 'w16storm', far = V.x + V.w > cave.x0 && V.x < cave.x1, all = V.x > cave.x0 && V.x + V.w < cave.x1;
    if (!all) { if (fade < 1) { CQ.scene(prev.scene, y); ctx.globalAlpha = fade; CQ.scene(z.scene, y); ctx.globalAlpha = 1; } else CQ.scene(base, y); } if (far) CQ.scene('w16cave', y, cave.x0, -1e4, cave.x1, 1e5); return true;
  },
  draw() { raftDraw(G.mst); },
  hud() { raftHud(G.mst); },
};

/* ---------- what it says (its pictures: chocolate-river-art.js) ---------- */
function raftHud(st) {
  const C0 = st.C, b = st.b; HUD.count(0, () => raftPut(raftSweet(0), 0, 1, 0.72), st.sweets, 0); if (G.mode !== 'play' || st.done) return; const at = q => { const [x, y] = q.wet ? [q.x, q.y] : raftAt(b, q.lx, q.h); return { at: [x, y - 44] }; }, [a, h] = st.q, gate = C0.O.find(o => (o.k === 'gate' || o.k === 'whirl') && !o.done && (o.k === 'gate' ? b.x + RAFT.L > o.x - 330 : o.in));
  // a course bar under the clock would say too much: only what to do now
  if (st.off && st.strokes < 3 && st.t < 9) HUD.prompt(0, 'act', 'Paddle', at(a)); const L = !h.wet && st.hook.s === 'idle' && raftHooks(st)[0]; if (L && (st.bags < 2 || L.k !== 'bag') && !(gate && L.k === 'bag')) HUD.prompt(1, 'act', L.k === 'ring' ? 'Hold to pull' : L.k === 'pal' ? 'Fish Pip out' : 'Throw', at(h)); if (gate) { if (b.v < 170) HUD.prompt(0, 'act', 'Paddle!', at(a)); if (gate.k === 'gate' && !gate.done) HUD.meter(gate.x + 30, raftBase(C0, gate.x) - 300, 80, gate.u || 0); }
  const rock = C0.O.find(o => o.k === 'rock' && !o.s && o.x - b.x < 640 && o.x > b.x); if (rock) for (const q of st.q) if (!q.wet && q.lx > -70) HUD.prompt(q.k, 'left', 'To the back!', at(q)); if (rock) HUD.point(rock.x, raftBase(C0, rock.x) - 60, { text: 'Lift the nose' });
  const roll = C0.O.find(o => o.k === 'roll' && o.s !== 'gone' && o.x - b.x < 420); if (roll && st.t < 24) for (const q of st.q) if (!q.wet && (roll.s === 'deck' ? roll.lx > q.lx && roll.lx - q.lx < 110 : false)) HUD.prompt(q.k, 'hop', 'Hop', at(q));
  const s = st.shark; if (s && s.s === 'warn') { const w = RAFT_BITES[s.n % 7]; for (const q of st.q) if (!q.wet && q.lx > w.lo && q.lx < w.hi) HUD.prompt(q.k, w.k === 'back' ? 'right' : w.k === 'front' ? 'left' : q.lx < 0 ? 'left' : 'right', w.say, at(q)); } if (s && s.s === 'tired') HUD.point(s.x - 30, s.y - 60, { col: PCOL[1], text: 'Hook it' });
}
