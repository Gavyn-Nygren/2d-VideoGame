/* Pip & Bo - 16-3 Chocolate River Raft (rebuilt Dec 2026, team): one wild ride on a wafer raft, seen from the side.
   The raft breaks loose and the chocolate river carries it: the lollipop grove, a toffee gate, the rapids of Cake Canyon,
   a caramel whirl, a cave of rock sugar, a storm on Sherbet Lake with a giant gummy shark, a mad tow behind that shark
   and the Great Fudge Falls, down to the candy town.
   Pip paddles (action: a stroke, the raft goes faster). Bo throws the candy cane (action: it catches treat bags, the
   rings of gates, a friend in the river, the shark). Both run and jump on the deck, and their weight tips it: both at the
   back lifts the nose over a rock. Hit something, or fall off, and you lose a few sweets and climb back on.
   Own rules (ownStep): the raft floats on two springs over raftSurf(x), the heroes live in the raft's own frame (lx along
   the deck, h over it). The course is built once by raftCourse(). Backdrops and candy painters: candy-kit.js (SW).
   Every global is prefixed raft / RAFT. */
'use strict';

const RAFT = { L: 150, g: 1900, jump: 650, run: 240, stroke: 46, strokeCd: 0.32, reach: 400, cols: 985, rows: 82 };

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
  zone('Sherbet Lake', 120, 11, 'w16storm', 'Something is swimming here'); arc(500, 5, 100, 26); const lake = x; go(2300, 0);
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
    kind: 'team', mode: 'raft', ownStep: true, big: true, recordName: 'Chocolate River Raft 2', noFalls: true, music: 'chocriver',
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
const raftP = k => (k ? 1.12 : 1);
// a point on the deck: lx along it, h over it
function raftAt(b, lx, h) { const c = Math.cos(b.a), s = Math.sin(b.a); return [b.x + c * lx + s * h, b.y + s * lx - c * h]; }
function raftSpill(st, n, x, y) { const k = Math.min(n, st.sweets); st.sweets -= k; st.lost += k; for (let i = 0; i < k + 2; i++) st.bits.push({ x, y, vx: (Math.random() - 0.5) * 420, vy: -260 - Math.random() * 240, t: 0, c: i, bad: 1 }); }
function raftKnock(st, q, dir, up = 430) {
  if (q.stun > 0 || q.safe > 0 || q.wet) return false; q.stun = 0.75; q.safe = 1.7; q.vx = dir * 250; q.vh = up; q.on = false; q.h = Math.max(q.h, 1); st.hits++; const [x, y] = raftAt(st.b, q.lx, q.h + 14); Sfx.play('raftBonk'); FX.hit(x, y, { k: 0.7 }); FX.word(['Oof!', 'Bonk!', 'Yikes!'][st.hits % 3], x, y - 40, '#ffffff', 22); raftSpill(st, 3, x, y); rumble(q.k, 0.6, 0.5, 160); return true;
}
function raftWet(st, q) { const [x, y] = raftAt(st.b, q.lx, q.h); q.wet = 1; q.t = 0; q.x = x; q.y = y; q.vx = 0; q.stun = 0; st.dunks++; Sfx.play('raftSplash', raftP(q.k)); FX.splash(x, raftSurf(st, x, st.t), 1.6, '#8a5236'); raftSpill(st, 2, x, y); }
function raftHooks(st) { // what the candy cane can catch now, best first
  const C = st.C, b = st.b, H0 = st.q[1], [hx, hy] = H0.wet ? [H0.x, H0.y] : raftAt(b, H0.lx, H0.h + 24), L = []; if (H0.wet || H0.stun > 0) return L; const add = (x, y, o) => { const dx = x - hx, d = Math.hypot(dx, y - hy); if (dx > -190 && d < RAFT.reach) L.push(Object.assign({ x, y, d }, o)); };
  const s = st.shark; if (s && (s.s === 'tired' || s.s === 'tow')) add(s.x - 32, s.y - (s.s === 'tow' ? 62 : 50), { k: 'fin', p: 0 }); if (st.q[0].wet) add(st.q[0].x, st.q[0].y - 10, { k: 'pal', p: 2 });
  for (const o of C.O) { if (o.k === 'gate' && !o.done && o.x - b.x < 420) add(o.x + 30, raftBase(C, o.x) - 168, { k: 'ring', p: 1, o }); if (o.k === 'whirl' && !o.done && b.x > o.x - 260) add(Math.min(o.x + o.r, b.x + 330), raftBase(C, o.x) - 150, { k: 'ring', p: 1, o }); if (o.k === 'bag' && !o.done && o.x > b.x - 160) add(o.x, raftBase(C, o.x) - o.h, { k: 'bag', p: 3, o }); }
  return L.sort((a, c) => a.p - c.p || a.d - c.d);
}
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
  if (act & 1 && st.cool <= 0 && st.off) { st.cool = RAFT.strokeCd; st.oar = 1; st.strokes++; if (!b.fall) { b.v = Math.min(b.v + RAFT.stroke, Math.max(b.v, z.cur + 110)); const [x, y] = raftAt(b, a.lx - 26, -14); Sfx.play('raftStroke', 0.95 + (st.strokes % 3) * 0.05); FX.splash(x, y, 0.6, '#8a5236'); } }
  // Bo: the candy cane on its liquorice line
  const from = () => raftAt(b, h.lx + h.face * 6, h.h + 26);
  if (act & 2 && hk.s === 'idle' && st.off) { const L = raftHooks(st)[0]; [hk.x, hk.y] = from(); hk.t = 0; hk.tg = L || null; hk.s = 'out'; hk.aim = L ? null : [b.x + h.lx + h.face * 230, hk.y - 90]; Sfx.play('raftThrow'); if (L) h.face = L.x < hk.x ? -1 : 1; }
  if (hk.s !== 'idle') {
    hk.t += dt; const [fx, fy] = from(), L = hk.tg && hk.tg.k !== 'none' ? raftHooks(st).find(q => q.k === hk.tg.k && q.o === hk.tg.o) || hk.tg : null, X = L ? L.x : hk.aim ? hk.aim[0] : fx, Y = L ? L.y : hk.aim ? hk.aim[1] : fy;
    if (hk.s === 'out') { const d = Math.hypot(X - hk.x, Y - hk.y), v = 1500 * dt; if (d < v + 4) { hk.x = X; hk.y = Y; if (!L) { hk.s = 'back'; Sfx.play('raftMiss'); } else if (L.k === 'bag') { L.o.done = 1; raftBagPop(st, X, Y); hk.s = 'back'; } else if (L.k === 'pal') { hk.s = 'back'; Sfx.play('raftCatch'); Object.assign(a, { pull: 0.001, px: a.x, py: a.y }); FX.word('Got you!', X, Y - 40, PCOL[1], 22); st.saves++; } else { hk.s = 'hold'; Sfx.play('raftCatch'); FX.ring(X, Y, 40, '#fff6d0', 5, 0.25); if (L.k === 'fin' && st.shark.s === 'tired') raftTow(st); } } else { hk.x += (X - hk.x) / d * v; hk.y += (Y - hk.y) / d * v; } if (hk.t > 0.8) hk.s = 'back'; }
    else if (hk.s === 'hold') { hk.x = X; hk.y = Y; const k = hk.tg.k; if ((k !== 'fin' && (h.wet || h.stun > 0)) || (k === 'ring' && (!ps[1].input.act || hk.tg.o.done)) || (k === 'fin' && !(st.shark && st.shark.s === 'tow'))) { hk.s = 'back'; hk.tg = null; hk.aim = null; } }
    else { const d = Math.hypot(fx - hk.x, fy - hk.y), v = 1900 * dt; if (d < v + 8) { hk.s = 'idle'; hk.tg = null; } else { hk.x += (fx - hk.x) / d * v; hk.y += (fy - hk.y) / d * v; } }
  }
  const holding = o => hk.s === 'hold' && hk.tg.o === o;
  // the current
  let cur = st.off ? z.cur : 0; const nose = b.x + RAFT.L; if (z.name === 'Sherbet Lake') { const s = st.shark; cur = s && s.s === 'tow' ? 470 : clamp((C.lake + 1500 - b.x) * 0.2, 0, 110); if (!s || s.s !== 'tow') b.v = Math.min(b.v, Math.max(0, (C.lake + 1900 - b.x) * 0.8)); } if (st.won) cur = clamp((C.dock - 40 - nose) * 1.2, 0, 230);
  let k = 0.95; for (const o of C.O) {
    if (o.k === 'gate' && !o.done) { const up = holding(o); o.u = clamp((o.u || 0) + (up ? dt / 1.1 : -dt / 0.7), 0, 1); if (up && (o.tick = (o.tick || 0) - dt) < 0 && o.u < 1) { o.tick = 0.13; Sfx.play('raftCrank'); } if (nose > o.x - 330) { cur = nose > o.x - 70 ? -24 : 70; if (nose > o.x - 8 && o.u < 0.86 && nose < o.x + 60) { if (b.v > 60) { Sfx.play('raftBonk'); fxShake(0.15); b.w -= 0.3; } b.x = o.x - 8 - RAFT.L; b.v = Math.min(0, -b.v * 0.3); } if (nose > o.x + 90) { o.done = 1; o.u = 1; Sfx.play('raftGate'); FX.word('Through!', o.x, raftBase(C, o.x) - 210, '#ffd447', 28); st.helped++; } } }
    else if (o.k === 'whirl' && !o.done) {
      st.whirl = st.whirl || { x: o.x, k: 1 }; const d = b.x - o.x; if (d > -300) { if (!o.in) { o.in = 1; Sfx.play('raftFin'); HUD.say('The whirl has got you! Paddle and pull together!', 3.4); } if (d < -40 && !o.held) b.v += (150 - b.v) * dt; else { o.held = 1; const pull = clamp(d / 200, -1, 1) * 165 + 60, rope = holding(o) ? 150 : 0; b.v += (-pull + rope - b.v * (b.v > 0 ? 1.1 : 0.7)) * dt; if (d < -200) b.v = Math.max(b.v, 30); } k = 0; b.w += Math.sin(t * 3.1) * 0.9 * dt; if (Math.random() < dt * 14) fxAdd({ kind: 'soft', x: o.x + (Math.random() - 0.5) * 520, y: raftSurf(st, o.x, t) - 4, vx: -d, vy: -20, life: 0.7, col: 'rgba(240,190,120,0.6)', size: 8, grav: 0 }); if (d > 330) { o.done = 1; b.v = 420; Sfx.play('raftWhee'); FX.word('We’re out!', b.x, b.y - 120, '#ffd447', 30); FX.ring(b.x, b.y, 130, '#ffe0a0', 8, 0.4); st.helped++; } }
    }
  }
  if (st.whirl && !C.O.some(o => o.k === 'whirl' && !o.done)) { st.whirl.k = Math.max(0, st.whirl.k - dt * 0.8); if (!st.whirl.k) st.whirl = null; }
  if (k) b.v += (cur - b.v) * k * (b.v > cur ? 0.75 : 1) * dt * (cur > 400 ? 1.6 : 1); if (st.won && nose > C.dock - 46) { b.v = 0; b.x = Math.min(b.x, C.dock - 46 - RAFT.L); } b.x += b.v * dt;
  // floating: two springs, the weight on the deck, falls
  if (!b.fall && !st.won && b.x > C.edge - 6) { b.fall = 0.001; b.vy = -170; b.v = 500; b.w = -0.2; st.hook.s = 'idle'; if (st.shark) { st.shark.s = 'fall'; st.shark.t = 0; } Sfx.play('raftWhee'); HUD.chapter('The Great Fudge Falls', 'Wheeeee!'); for (const q of st.q) { if (q.wet) { q.wet = 0; q.lx = q.k * 60 - 30; q.h = 30; } q.on = false; q.vh = 210; } }
  const vy0 = b.vy; if (b.fall) { b.fall += dt; b.v += (500 - b.v) * dt * 3; b.vy += 640 * dt; b.y += b.vy * dt; b.w += ((A[0] + A[1]) * 0.004 - b.a * 3 - b.w * 1.4) * dt; b.a += b.w * dt; const s = raftSurf(st, b.x, t); if (b.y > s - 6 && b.vy > 0) raftLand(st, s); }
  else {
    const e = RAFT.L * 0.86, c = Math.cos(b.a), s = Math.sin(b.a), end = d => { const x = b.x + c * d, y = b.y + s * d + 32, sf = raftSurf(st, x, t, 1), sv = (raftSurf(st, x + b.v * dt, t + dt, 1) - sf) / dt, dep = y - sf, v = b.vy + b.w * d * c; return dep > 0 ? -(clamp(dep, 0, 62) / 62) * 3.1 * g - (v - clamp(sv, -500, 700)) * 7.5 : 0; };
    const f1 = end(e), f0 = end(-e); b.vy += (g + (f0 + f1) / 2) * dt; b.w += ((f1 - f0) / (2 * e) * 1.25 + (A[0] + A[1]) * 0.105 - b.w * 1.8) * dt; b.vy = clamp(b.vy, -900, 1100); b.w = clamp(b.w, -3, 3); b.y += b.vy * dt; b.a = clamp(b.a + b.w * dt, -0.6, 0.6); const air = f1 === 0 && f0 === 0; if (air) b.air += dt; else { if (b.air > 0.22) { Sfx.play('raftSplash', 0.8); const s1 = raftSurf(st, b.x, t); FX.splash(b.x + 100, s1, 2, '#8a5236'); FX.splash(b.x - 100, s1, 2, '#8a5236'); fxShake(0.16); if (b.air > 0.3) FX.word('SPLASH!', b.x, b.y - 130, '#ffe6b8', 26); } b.air = 0; }
  }
  b.ay += ((b.vy - vy0) / dt - b.ay) * Math.min(1, dt * 26);
  // what the river throws at you
  for (const o of C.O) {
    const y0 = raftBase(C, o.x);
    if (o.k === 'roll') { if (!o.s && nose > o.x - 6 && !b.fall && b.v > 0) { o.s = 'deck'; o.lx = RAFT.L + 4; o.v = -clamp(b.v * 0.62, 110, 235); Sfx.play('raftGate'); FX.splash(o.x, y0, 0.8, '#8a5236'); } if (o.s === 'deck') { o.lx += o.v * dt; o.r = (o.r || 0) + o.v * dt / 19; for (const q of st.q) if (!q.wet && Math.abs(q.lx - o.lx) < 25 && q.h < 27) raftKnock(st, q, -1); if (o.lx < -RAFT.L - 8) { o.s = 'gone'; [o.gx, o.gy] = raftAt(b, o.lx, 0); FX.splash(o.gx, o.gy + 16, 0.8, '#8a5236'); Sfx.play('raftSplash', 1.3); } } }
    if (o.k === 'ball') { if (!o.s && b.x > o.x - 40) { o.s = 'fall'; o.t = 0; o.lx = o.at; Sfx.play('raftFin'); } if (o.s === 'fall') { o.t += dt; const T0 = 1.25; o.h = 640 * (1 - Math.pow(o.t / T0, 2)); if (o.t >= T0) { o.s = 'deck'; o.h = 0; o.vh = 260; o.v = o.at > 0 ? -90 : 90; b.w += o.at * 0.008; Sfx.play('raftBonk'); fxShake(0.18); const [x, y] = raftAt(b, o.lx, 0); FX.dust(x, y, 0, 10); FX.ring(x, y, 60, '#fff0d0', 5, 0.3); for (const q of st.q) if (!q.wet && Math.abs(q.lx - o.lx) < 42 && q.h < 60) raftKnock(st, q, q.lx < o.lx ? -1 : 1); } } if (o.s === 'deck') { o.v += Math.sin(b.a) * g * 0.6 * dt; o.vh -= g * dt; o.h += o.vh * dt; if (o.h < 0) { o.h = 0; o.vh = Math.abs(o.vh) > 120 ? -o.vh * 0.45 : 0; } o.lx += o.v * dt; o.r = (o.r || 0) + o.v * dt / 24; for (const q of st.q) if (!q.wet && Math.abs(q.lx - o.lx) < 29 && q.h < o.h + 34) raftKnock(st, q, o.v < 0 ? -1 : 1); if (Math.abs(o.lx) > RAFT.L + 10) { o.s = 'gone'; [o.gx, o.gy] = raftAt(b, o.lx, 0); FX.splash(o.gx, o.gy + 16, 1.2, '#8a5236'); Sfx.play('raftSplash'); } } }
    if (o.k === 'cone') { if (!o.s && b.x > o.x - 60) { o.s = 'shake'; o.t = 0; o.lx = o.at; Sfx.play('raftCrank'); } if (o.s === 'shake') { o.t += dt; if (o.t > 1) { o.s = 'fall'; o.t = 0; } } if (o.s === 'fall') { o.t += dt; o.h = 330 - 900 * o.t * o.t - 60 * o.t; if (o.h <= 0) { o.s = 'gone'; const [x, y] = raftAt(b, o.lx, 0); Sfx.play('raftSnap'); fxShake(0.12); FX.shards(x, y - 10, 12, ['#8ff0e0', '#ffffff', '#ffcf8a'], 320); for (const q of st.q) if (!q.wet && Math.abs(q.lx - o.lx) < 32 && q.h < 70) raftKnock(st, q, q.lx < o.lx ? -1 : 1); } } }
    if (o.k === 'rock' && !o.s && nose > o.x - 34) { const [, ny] = raftAt(b, RAFT.L, 0); if (ny + 22 < y0 - 8) { o.s = 'under'; Sfx.play('raftGate'); FX.word('Over it!', o.x, y0 - 90, '#ffd447', 26); st.over++; } else { o.s = 'gone'; b.v = -90; b.w += 1.2; Sfx.play('raftBonk'); fxShake(0.3); hitStop(0.06); FX.shards(o.x, y0 - 10, 18, ['#ff9fc0', '#ffd98a', '#ffffff', '#9fe6f0'], 380); FX.word('BONK!', o.x, y0 - 90, '#ffffff', 30); st.bonks++; raftSpill(st, 5, b.x + 20, b.y - 50); for (const q of st.q) if (!q.wet) { q.vx += 260; if (q.on) { q.vh = 240; q.on = false; } } } }
    if (o.k === 'spout' && !o.s && b.x > o.x - 20) { o.s = 'up'; o.t = 0; b.vy = -760; b.w = -0.4; Sfx.play('raftBig'); fxShake(0.25); FX.splash(b.x, b.y + 20, 3, '#8a5236'); FX.word('WHOOSH!', b.x, b.y - 130, '#ffe6b8', 28); } if (o.s === 'up') o.t += dt;
    if (o.k === 'low' && b.x > o.x - 200 && b.x < o.x + o.len + 200) for (const q of st.q) { if (q.wet || q.stun > 0) continue; const [qx] = raftAt(b, q.lx, q.h); if (qx > o.x && qx < o.x + o.len && q.h > o.c - 40) { if (raftKnock(st, q, -1, -60)) FX.word('Mind your head!', qx, b.y - 130, '#ffffff', 20); } }
  }
  if (st.shark || b.x > C.lake + 120 && !st.won && !b.fall) raftShark(st, dt);
  // sweets: in the air, and flying home into the jar
  for (const n of C.N) { if (n.got || n.x < b.x - 500) continue; if (n.x > b.x + 700) continue; const y = raftNY(st, n); for (const q of st.q) { const [x, yy] = q.wet ? [q.x, q.y] : raftAt(b, q.lx, q.h + 15); if (Math.hypot(n.x - x, y - yy) < 34) { n.got = 1; st.sweets++; Sfx.play('raftSweet', 1 + (st.run = st.runT > 0 ? Math.min(8, st.run + 1) : 0) * 0.07); st.runT = 0.8; FX.glint(n.x, y); fxAdd({ kind: 'star', x: n.x, y, vx: 0, vy: -50, life: 0.35, col: '#ffe27a', size: 8, grav: 0 }); break; } } } st.runT -= dt;
  const [jx, jy] = raftAt(b, 6, 40); for (const c of st.bits) { c.t += dt; if (c.home && c.t > c.home) { const u = Math.min(1, (c.t - c.home) * 3.2); c.x += (jx - c.x) * u * dt * 22 + b.v * dt; c.y += (jy - c.y) * u * dt * 22; if (Math.hypot(c.x - jx, c.y - jy) < 22) { c.gone = 1; st.sweets++; st.jar = 1; Sfx.play('raftSweet', 1.1 + c.c * 0.08); } } else { c.x += (c.vx + b.v * 0.9) * dt; c.vy += 900 * dt; c.y += c.vy * dt; } if (c.bad && c.t > 1.1) c.gone = 1; } st.bits = st.bits.filter(c => !c.gone); st.jar = Math.max(0, st.jar - dt * 3);
  if (b.v > 320 && Math.random() < dt * 30 && !b.fall) { const x = b.x - 140 + Math.random() * 300; FX.splash(x, raftSurf(st, x, t), 0.35, '#8a5236'); }
  // the end: the town's pier
  if (st.won && !st.done && nose > C.dock - 50) { st.done = 0.001; Sfx.play('win'); fxShake(0.12); for (const q of st.q) if (q.wet) { q.wet = 0; q.lx = 60; q.h = 0; q.on = true; } } if (st.done) { st.done += dt; for (const q of st.q) if (st.done > 0.6 + q.k * 0.2 && q.on && st.done < 2.4) { q.vh = 420; q.on = false; } if ((st.fw -= dt) < 0) { st.fw = 0.34; const x = C.dock + (Math.random() - 0.4) * 700, y = raftBase(C, C.dock) - 320 - Math.random() * 160; FX.ring(x, y, 80, ['#ffd447', '#ff7fa8', '#7fe0ff'][Math.floor(Math.random() * 3)], 5, 0.5); FX.sparks(x, y, 22, ['#ffd447', '#ff9fc0', '#9fe6ff'][Math.floor(Math.random() * 3)], null, 0, 330); Sfx.play('pop'); } if (st.done > 2.9 && !st.over1) { st.over1 = 1; levelClear(); } }
  raftCam(st);
}
// where a sweet hangs: over the river, or on the path of the big fall
function raftNY(st, n) { if (n.fly) { const T = (n.x - st.C.edge) / 500; return raftBase(st.C, st.C.edge - 20) - 34 - 170 * T + 320 * T * T - n.h; } return raftBase(st.C, n.x) - n.h + Math.sin(st.t * 3 + n.c) * 3; }
function raftLand(st, s) {
  const b = st.b; b.fall = 0; b.y = s - 8; b.vy = 120; b.v = 330; st.won = 1; Sfx.play('raftBig'); fxShake(0.6); hitStop(0.09); Cam.punch(0.1); for (let i = -4; i < 5; i++) FX.splash(b.x + i * 46, s, 3, i & 1 ? '#fff3e2' : '#8a5236'); FX.ring(b.x, s, 260, '#fff6e6', 12, 0.6); FX.word('KER-SPLASH!', b.x, b.y - 170, '#ffd447', 42); for (const q of st.q) { q.vh = 640; q.on = false; q.sq = 1; }
}

/* ---------- the gummy shark ---------- */
const RAFT_BITES = [{ k: 'back', lo: -170, hi: -10, say: 'Run to the front!' }, { k: 'front', lo: 10, hi: 170, say: 'Run to the back!' }, { k: 'mid', lo: -72, hi: 72, say: 'Split up!' }, { k: 'front', lo: 0, hi: 170, say: 'To the back!' }, { k: 'back', lo: -170, hi: 30, say: 'To the front, quick!' }, { k: 'mid', lo: -84, hi: 84, say: 'Split up!' }, { k: 'front', lo: -20, hi: 170, say: 'To the back, quick!' }];
function raftShark(st, dt) {
  const b = st.b, C = st.C; let s = st.shark; if (!s) { s = st.shark = { s: 'come', t: 0, n: 0, x: b.x - 700, y: b.y, a: 0, open: 0 }; Sfx.play('raftFin'); }
  s.t += dt; const sy = x => raftSurf(st, x, st.t);
  if (s.s === 'come') { s.x += (b.x - 260 - s.x) * dt * 1.6 + b.v * dt; s.y = sy(s.x); if ((s.beat = (s.beat || 0) - dt) < 0) { s.beat = 0.8; Sfx.play('raftFin'); } if (s.t > 2.2) { s.s = 'warn'; s.t = 0; HUD.say('A gummy shark! Watch the deck where it glows.', 3.2); } }
  else if (s.s === 'warn') { const w = RAFT_BITES[s.n % 7], tx = b.x + (w.k === 'back' ? -230 : w.k === 'front' ? 240 : -60 + s.t * 60); s.x += (tx - s.x) * dt * 4 + b.v * dt; s.y = sy(s.x) + (w.k === 'mid' ? 40 : 0); if ((s.beat = (s.beat || 0) - dt) < 0) { s.beat = 0.42; Sfx.play('raftFin'); } if (s.t > (s.n ? 1.4 - s.n * 0.05 : 1.9)) { s.s = 'bite'; s.t = 0; s.hit = 0; Sfx.play('raftRoar'); FX.splash(s.x, sy(s.x), 2.6, '#8a5236'); } }
  else if (s.s === 'bite') { const w = RAFT_BITES[s.n % 7]; if (s.t > 0.2 && !s.hit) { s.hit = 1; Sfx.play('raftSnap'); fxShake(0.25); let got = 0; for (const q of st.q) if (!q.wet && q.lx > w.lo && q.lx < w.hi && q.h < 90) got += raftKnock(st, q, w.k === 'back' ? 1 : w.k === 'front' ? -1 : q.lx < 0 ? -1 : 1, 520) ? 1 : 0; b.w += w.k === 'back' ? -1.3 : w.k === 'front' ? 1.3 : 0; b.vy += 160; const [x, y] = raftAt(b, (w.lo + w.hi) / 2, 0); FX.shards(x, y, 7, ['#d99a55', '#f3c98a', '#ffd3e6'], 260); if (!got) { FX.word('MISSED!', x, y - 120, '#ffd447', 28); } }
    if (s.t > 1.0) { s.n++; s.t = 0; s.s = s.n >= 7 ? 'tired' : 'warn'; if (s.n >= 7) { HUD.say('It’s worn out! Hook its fin!', 3.5); s.pass = 0; } } }
  else if (s.s === 'tired') { const tx = b.x + 250 + Math.sin(s.t * 1.2) * 40; s.x += (tx - s.x) * dt * 3 + b.v * dt; s.y = sy(s.x) + 6; }
  else if (s.s === 'tow') { const tx = b.x + 350 + Math.sin(st.t * 2) * 30; s.x += (tx - s.x) * dt * 4 + b.v * dt; const j = (s.t % 2.6); s.jy = j < 0.9 ? -Math.sin(j / 0.9 * 3.14) * 120 : 0; s.a = j < 0.9 ? -Math.cos(j / 0.9 * 3.14) * 0.6 : 0; s.y = sy(s.x) + s.jy; if (j < dt * 1.5 || Math.abs(j - 0.9) < dt) { FX.splash(s.x, sy(s.x), 1.8, '#8a5236'); Sfx.play('raftSplash', 1.1); } if (s.x > C.edge) { s.vx = 620; s.vy = -330; s.s = 'fall'; s.t = 0; st.hook.s = 'back'; } }
  else if (s.s === 'fall') { if (s.vx === undefined) { s.vx = 620; s.vy = -330; } if (!s.stuck) { s.vy += 640 * dt; s.x += s.vx * dt; s.y += s.vy * dt; s.a += dt * 3.6; if (s.x > C.edge + 200 && s.y > raftBase(C, s.x) - 40) { s.stuck = 1; s.t = 0; s.x = Math.max(s.x, C.edge + 1430); s.a = 1.5; FX.splash(s.x, s.y, 3, '#fff3e2'); Sfx.play('raftBig'); } } }
}
function raftTow(st) { const s = st.shark; s.s = 'tow'; s.t = 0; Sfx.play('raftRoar'); Sfx.play('raftWhee'); fxShake(0.4); Cam.punch(0.06); HUD.chapter('Shark Tow!', 'Hold on!'); st.b.v = 380; for (const q of st.q) if (q.wet) Object.assign(q, { pull: 0.001, px: q.x, py: q.y }); }
function raftCam(st, snap) {
  const b = st.b, z = st.zone || st.C.Z[0], s = st.shark, w = b.fall ? 1240 : st.won ? 1000 : { 'Cake Canyon': 940, 'Caramel Whirl': 1000, 'Rock Sugar Cave': 880, 'Sherbet Lake': 960, 'Shark Tow': 1060 }[z.name] || 860, h = w * H / W, lead = b.fall ? 40 : clamp(b.v * 0.3, 0, 170) + w * 0.13;
  let cy = b.fall ? b.y + 40 : raftBase(st.C, b.x + 60) - h * 0.17 + (st.whirl ? 30 : 0); const cx = Math.min(b.x + lead, st.C.dock + 380 - w / 2 + 120); st.cw = st.cw === undefined || snap ? w : st.cw + (w - st.cw) * 0.012; const W1 = st.cw, H1 = W1 * H / W; st.cy = st.cy === undefined || snap ? cy : st.cy + (cy - st.cy) * (b.fall ? 0.09 : 0.03);
  Cam.show(Math.max(0, cx - W1 / 2), st.cy - H1 / 2, W1, H1, 0.4); if (snap) { const t = Cam.want(); Cam.cx = t.cx; Cam.cy = t.cy; Cam._z = t.z; Cam.place(); }
}

MODES.raft = {
  legend: { pip: '<kbd>A</kbd><kbd>D</kbd> run <kbd>W</kbd> jump <kbd>F</kbd> paddle', bo: '<kbd>←</kbd><kbd>→</kbd> run <kbd>↑</kbd> jump <kbd>/</kbd> candy cane' },
  scenes: ['w16grove', 'w16canyon', 'w16cave', 'w16storm', 'w16town'],
  medals: { bronze: 'Ride the river all the way to Candy Town', goals: [{ key: 'sweets', gold: 95, silver: 60, more: true, word: 'sweets' }, { key: 'time', gold: 190, silver: 310 }, { key: 'ouch', gold: 5, silver: 14, word: 'tumbles' }] },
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
    if (artPlain()) return false; const st = G.mst, C0 = st.C, V = Cam.view(), mx = V.x + V.w / 2, fl = raftBase(C0, st.b.x + 60) + 60; if (!C0) return false;
    const y = st.b.fall || st.won ? raftBase(C0, C0.dock) + 60 : fl, cave = C0.S[0], i = C0.Z.findIndex(z => mx < z.x1), z = C0.Z[i], prev = C0.Z[i - 1], fade = prev && prev.scene !== z.scene && z.scene !== 'w16cave' && prev.scene !== 'w16cave' ? clamp((mx - z.x0) / 500, 0, 1) : 1, base = z.scene === 'w16cave' ? (mx < (cave.x0 + cave.x1) / 2 ? 'w16canyon' : 'w16storm') : z.scene;
    if (fade < 1) { JK.scene(prev.scene, y); ctx.globalAlpha = fade; JK.scene(z.scene, y); ctx.globalAlpha = 1; } else JK.scene(base, y); if (V.x + V.w > cave.x0 && V.x < cave.x1) JK.scene('w16cave', y, cave.x0, -1e4, cave.x1, 1e5); return true;
  },
  draw() { raftDraw(G.mst); },
  drawTop() { const st = G.mst, V = Cam.view(), z = raftZone(st.C, V.x + V.w / 2); if (z.scene === 'w16grove' && st.b.x < 4300) JK.near('w16grove', raftBase(st.C, st.b.x) + 60); },
  hud() { raftHud(G.mst); },
};

/* ---------- pictures ---------- */
const RAFT_LOOKS = {
  w16grove: { far: ['#7fd68c', '#3f9a72'], edge: '#ffffff', near: ['#67c584', '#2f7f6a'], light: { dayCol: '#fffaf0', sun: [690, 96], sunCol: '#fff4c8', rays: 0.42, mist: 0.06, shadowTint: '#1a4a5a', vignette: 0.2 } },
  w16canyon: { far: ['#e0a15c', '#8a4f34'], edge: '#ffb6d2', near: ['#c98548', '#6b3a2a'], light: { dayCol: '#fff4ea', sun: [720, 90], sunCol: '#ffe6b8', rays: 0.4, mist: 0.08, mistCol: '#ffd8c0', shadowTint: '#4a2440', vignette: 0.22 } },
  w16cave: { far: ['#2f6672', '#143442'], edge: '#9ff0e6', near: ['#1f4a58', '#0c2230'], light: { day: 0.66, dayCol: '#c8f0f0', rays: 0, mist: 0.12, mistCol: '#4fb0b0', shadowTint: '#06202c', vignette: 0.42, bloom: 0.36 } },
  w16storm: { far: ['#b07a90', '#5a4060'], edge: '#ffd9c4', near: ['#8a5a78', '#3f2c4c'], light: { dayCol: '#ffe2d2', sun: [250, 320], sunCol: '#ffc890', rays: 0.55, mist: 0.12, mistCol: '#ffc0a8', shadowTint: '#2f1f4a', vignette: 0.32 } },
  w16town: { far: ['#cdb0e6', '#7a5aa8'], edge: '#ffffff', near: ['#a88ad0', '#4a3a7c'], light: { day: 0.8, dayCol: '#dcd4ff', sun: [760, 96], sunCol: '#fff0d0', rays: 0.3, mist: 0.08, mistCol: '#c8a8e8', shadowTint: '#1c1648', vignette: 0.32, bloom: 0.34 } },
};
const RART = {
  // the raft: 0, 0 = the middle of the deck's top; 300 wide
  raft(c) {
    for (let i = 0; i < 7; i++) { const x = -126 + i * 42; c.fillStyle = '#c9a0b4'; rrOn(c, x - 20, 10, 40, 28, 13); c.fill(); const g = c.createLinearGradient(0, 10, 0, 38); g.addColorStop(0, i & 1 ? '#ffd6e6' : '#ffffff'); g.addColorStop(1, i & 1 ? '#f2a6c4' : '#e6d2de'); c.fillStyle = g; rrOn(c, x - 19, 9, 38, 26, 12); c.fill(); c.fillStyle = 'rgba(255,255,255,0.8)'; c.beginPath(); c.ellipse(x + 5, 15, 9, 3, 0, 0, 6.3); c.fill(); }
    for (let i = 0; i < 10; i++) { const x = -150 + i * 30; c.fillStyle = '#6f431f'; rrOn(c, x - 1, -1, 32, 17, 4); c.fill(); const g = c.createLinearGradient(0, 0, 0, 15); g.addColorStop(0, i & 1 ? '#f0c07c' : '#e6b06a'); g.addColorStop(1, '#b8763a'); c.fillStyle = g; rrOn(c, x, 0, 29.4, 14, 3); c.fill(); c.strokeStyle = 'rgba(110,60,25,0.5)'; c.lineWidth = 1.3; c.beginPath(); for (let k = 1; k < 4; k++) { c.moveTo(x + k * 7.4, 2.5); c.lineTo(x + k * 7.4, 12); } c.moveTo(x + 2, 7); c.lineTo(x + 27, 7); c.stroke(); c.fillStyle = 'rgba(255,244,214,0.75)'; c.fillRect(x + 2, 1, 25, 1.8); }
    for (const x of [-138, -64, 62, 138]) { c.strokeStyle = '#2a1424'; c.lineWidth = 6; c.beginPath(); c.moveTo(x, -2); c.lineTo(x, 33); c.stroke(); c.strokeStyle = '#8a3f5c'; c.lineWidth = 2; c.beginPath(); c.moveTo(x - 1.4, -1); c.lineTo(x - 1.4, 32); c.stroke(); }
    // a gumdrop on each end
    for (const [x, q] of [[-147, '#4fce6a'], [147, '#ff4f7f']]) SW.ball(c, x, -3, 8, q);
  },
  mast(c) { SW.cane(c, 0, -128, 4, 10, '#ff3f5f'); SW.ball(c, 0, -134, 9, '#ffd22e'); c.fillStyle = '#6b3a26'; rrOn(c, -14, -3, 28, 7, 3); c.fill(); },
  jar(c) { SW.jar(c, 0, 0, 46, 58, 'gum', 2, { fill: 0.02, lid: 0, label: 0 }); },
  paddle(c) { c.strokeStyle = '#7a4a26'; c.lineCap = 'round'; c.lineWidth = 7; c.beginPath(); c.moveTo(0, -44); c.lineTo(0, 26); c.stroke(); c.strokeStyle = '#e6b06a'; c.lineWidth = 4; c.stroke(); c.fillStyle = '#7a4a26'; c.beginPath(); c.ellipse(0, 40, 13, 21, 0, 0, 6.3); c.fill(); c.fillStyle = '#e6b06a'; c.beginPath(); c.ellipse(0, 40, 10.6, 18.6, 0, 0, 6.3); c.fill(); c.fillStyle = '#ffd3e6'; Brush.clump(c, 0, 46, 9, 7); c.fill(); SW.ball(c, 0, -46, 5, '#ff4f7f'); },
  cane(c) { c.lineCap = 'round'; const P = () => { c.beginPath(); c.moveTo(0, 22); c.lineTo(0, -14); c.arc(9, -14, 9, 3.14, 6.5); }; P(); c.strokeStyle = '#8a1f3c'; c.lineWidth = 9; c.stroke(); P(); c.strokeStyle = '#fff8f4'; c.lineWidth = 6.4; c.stroke(); P(); c.strokeStyle = '#ff3f5f'; c.setLineDash([5, 6]); c.lineCap = 'butt'; c.stroke(); c.setLineDash([]); },
  // a swiss roll from the end, r 21
  roll(c) { c.fillStyle = '#3f1f16'; circleOn(c, 0, 0, 21.5); c.fill(); c.fillStyle = '#7a4630'; circleOn(c, 0, 0, 19.5); c.fill(); c.strokeStyle = '#fff0dc'; c.lineWidth = 4.6; c.lineCap = 'round'; c.beginPath(); for (let i = 0; i < 46; i++) { const a = i * 0.32, r = 1.5 + i * 0.35; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.stroke(); c.strokeStyle = 'rgba(255,255,255,0.4)'; c.lineWidth = 2; c.beginPath(); c.arc(0, 0, 18, -2.2, -1); c.stroke(); },
  // rock candy in the river; 0, 0 on the surface
  rock(c) { SW.crystals(c, 0, 26, 74, '#ff8fb4', 3); SW.crystals(c, -34, 26, 46, '#ffc06a', 7); SW.crystals(c, 36, 26, 50, '#7fd8f0', 9); c.fillStyle = 'rgba(255,240,220,0.8)'; for (let i = 0; i < 9; i++) { c.beginPath(); c.ellipse(-56 + i * 14, 24 + (i & 1) * 3, 11, 4, 0, 0, 6.3); c.fill(); } },
  bag(c) { c.fillStyle = '#7a2440'; c.beginPath(); c.moveTo(-6, -20); c.quadraticCurveTo(-34, 0, -24, 22); c.quadraticCurveTo(0, 34, 24, 22); c.quadraticCurveTo(34, 0, 6, -20); c.closePath(); c.fill(); c.fillStyle = '#ff5f86'; c.beginPath(); c.moveTo(-5, -17); c.quadraticCurveTo(-30, 1, -21, 20); c.quadraticCurveTo(0, 30, 21, 20); c.quadraticCurveTo(30, 1, 5, -17); c.closePath(); c.fill(); c.save(); c.clip(); c.fillStyle = '#fff4ee'; for (let i = -1; i < 3; i++) { c.beginPath(); c.moveTo(-30 + i * 20, 30); c.lineTo(-20 + i * 20, 30); c.lineTo(-2 + i * 8, -20); c.lineTo(-6 + i * 8, -20); c.fill(); } c.restore(); c.fillStyle = '#ffd22e'; rrOn(c, -11, -23, 22, 8, 4); c.fill(); for (const [x, y, q] of [[-7, -29, '#4fce6a'], [2, -32, '#2fb4ff'], [9, -28, '#ffa02e']]) SW.ball(c, x, y, 6, q); c.fillStyle = 'rgba(255,255,255,0.7)'; c.beginPath(); c.ellipse(11, -2, 4, 9, -0.4, 0, 6.3); c.fill(); },
  // the toffee gate: two candy pillars and a beam with a wheel; 0, 0 = the river at the gate
  gate(c) { SW.cane(c, 0, -250, 60, 26, '#ff9a2e'); c.fillStyle = '#5a2c1a'; rrOn(c, -60, -276, 210, 34, 10); c.fill(); c.fillStyle = '#c9803c'; rrOn(c, -57, -273, 204, 27, 8); c.fill(); c.fillStyle = 'rgba(255,236,190,0.6)'; c.fillRect(-50, -270, 190, 3); SW.drip(c, -62, 152, -278, 22, '#fff3f8', 3); for (let i = 0; i < 6; i++) SW.ball(c, -44 + i * 36, -282, 9, SW.GUM[i]); },
  slab(c) { c.fillStyle = '#5a2c1a'; rrOn(c, -17, -196, 34, 262, 7); c.fill(); const g = c.createLinearGradient(-15, 0, 15, 0); g.addColorStop(0, '#a85f22'); g.addColorStop(0.6, '#ffb84a'); g.addColorStop(1, '#c97a2a'); c.fillStyle = g; rrOn(c, -14, -193, 28, 256, 5); c.fill(); for (let i = 0; i < 6; i++) { c.fillStyle = '#8a4a1a'; c.fillRect(-14, -160 + i * 38, 28, 4); c.fillStyle = 'rgba(255,240,190,0.6)'; c.fillRect(-14, -156 + i * 38, 28, 2); } c.fillStyle = 'rgba(255,255,255,0.45)'; c.fillRect(5, -186, 4, 240); },
  cone(c) { for (const [x, h, q] of [[-13, 52, '#5fe0d0'], [13, 58, '#7fd0ff'], [0, 86, '#8ff0e0']]) { c.save(); c.translate(x, -h); c.scale(1, -1); SW.crystal(c, 0, 0, h, q, 0, 24); c.restore(); } },
  // far bank dressings, foot at 0, 0
  lollytree(v) { return c => SW.lolly(c, 0, -150 - v * 26, 46 + v * 5, ['#ff5f86', '#ff9f3f', '#2fb8c8', '#58c46a'][v], '#fffaf0', 120 + v * 24); },
  floss(v) { return c => { c.fillStyle = '#a8785a'; c.beginPath(); c.moveTo(-9, 4); c.quadraticCurveTo(-4, -60, -14, -96); c.lineTo(12, -96); c.quadraticCurveTo(4, -50, 10, 4); c.fill(); const Q = [['#f29cc4', '#ffc2dc'], ['#8fcfe6', '#c2ecf6'], ['#ffc88a', '#ffe6bc'], ['#c08fd8', '#e4c2f2']][v]; for (const [x, y, r, k] of [[-34, -104, 34, 0], [34, -108, 36, 0], [0, -138, 42, 0], [-14, -104, 34, 1], [16, -128, 30, 1], [30, -100, 20, 1]]) { c.fillStyle = Q[k]; Brush.clump(c, x, y, r, 10); c.fill(); } c.fillStyle = 'rgba(255,255,255,0.55)'; Brush.clump(c, 14, -152, 16, 8); c.fill(); }; },
  canes(v) { return c => { for (const [x, h, q, d] of [[-16, 116, '#ff4f6f', 1], [22, 88, '#3fae5a', -1]]) { SW.cane(c, x, -h, 4, 14, q); c.lineWidth = 14; c.strokeStyle = '#fff8f4'; c.beginPath(); c.arc(x + d * 17, -h + 1, 17, d > 0 ? 3.14 : 0, d > 0 ? 6.28 : 3.14, d < 0); c.stroke(); c.strokeStyle = q; c.setLineDash([8, 9]); c.stroke(); c.setLineDash([]); } }; },
  cup(v) { return c => SW.cupcake(c, 0, 0, 84, ['#ff9ccf', '#ffe08a', '#9fe6d0', '#c8a8f0'][v], v + 2); }, bear(v) { return c => SW.bear(c, 0, 0, 62, ['#ff4f6f', '#3fae6a', '#ffa02e', '#3f9fe0'][v]); }, donut(v) { return c => SW.donut(c, 0, -34, 46, ['#ff7fb4', '#6b3a26', '#7fd0e8', '#ffd98a'][v], v); },
  house(v) { return c => SW.ginger(c, 0, 0, 170 + v * 14, v + 4, { wall: ['#b8713a', '#a5602f', '#c47e42', '#8f5230'][v] }); }, crys(v) { return c => SW.crystals(c, 0, 0, 110 + v * 14, ['#5fe0d0', '#ffb45f', '#7fd0ff', '#ff8fae'][v], v + 2); },
  cake(v) { return c => { let y = 120, k = v; const w = 250; while (y > -330) { const h = [34, 14, 28, 12][k % 4], q = ['#d99a5c', '#fff0dc', '#7f4630', '#f29cbc'][k % 4], d = 8 * Math.sin(k * 2.1 + v); const g = c.createLinearGradient(-w / 2, 0, w / 2, 0); g.addColorStop(0, Brush.dark(q, 0.36)); g.addColorStop(0.7, q); g.addColorStop(1, Brush.dark(q, 0.12)); c.fillStyle = g; rrOn(c, -w / 2 + d, y - h, w, h + 1, 7); c.fill(); if (k % 2 === 0) { const R = Brush.rng(k * 7 + v); for (let i = 0; i < 16; i++) { c.fillStyle = 'rgba(60,24,20,0.25)'; c.beginPath(); c.ellipse(-w / 2 + d + R(10, w - 10), y - R(5, h - 4), R(2, 6), R(1.4, 3), 0, 0, 6.3); c.fill(); } } y -= h; k++; } SW.drip(c, -w / 2 - 10, w / 2 + 10, y - 8, 44, ['#ffb0d0', '#fff3e6', '#7fd0e8', '#6b3a26'][v], v + 1); SW.cupcake(c, -62, y - 4, 58, '#ff9ccf', v); SW.lolly(c, 6, y - 58, 24, SW.GUM[v], '#fff6ee', 34); SW.ball(c, 68, y - 18, 19, SW.GUM[v + 2]); c.globalCompositeOperation = 'source-atop'; c.fillStyle = 'rgba(255,214,206,0.34)'; c.fillRect(-160, -500, 320, 660); c.globalCompositeOperation = 'source-over'; }; },
  town(c) { // the pier at the end: a jetty, a three storey cake, lanterns
    for (let i = 0; i < 6; i++) SW.cane(c, 20 + i * 110, -6, 150, 16, i & 1 ? '#3fae5a' : '#ff3f5f'); Brush.boards(c, -10, -18, 660, 20, '#c98a4e', 4, { row: 20, nails: 0 }); c.fillStyle = 'rgba(255,240,200,0.6)'; c.fillRect(-10, -18, 660, 3); SW.cake(c, 330, -18, 250, 3, 1, { h: 66 }); for (const x of [40, 170, 500, 610]) { SW.cane(c, x, -128, -18, 9, '#ff7fa8'); SW.ball(c, x, -136, 13, '#ffd873'); }
    for (const [x, q, s] of [[100, '#3fae6a', 50], [130, '#ffa02e', 44], [548, '#ff4f6f', 54], [580, '#3f9fe0', 46]]) SW.bear(c, x, -18, s, q);
  },
};
// the shark: 0, 0 = its middle, nose to the right, about 270 long. open: 0..1 its mouth
function raftSharkArt(c, open, t, tired) {
  const wag = Math.sin(t * 9) * 0.16, body = () => { c.beginPath(); c.moveTo(-96, 0); c.quadraticCurveTo(-40, -52, 40, -46); c.quadraticCurveTo(104, -40, 134, -8 - open * 22); c.lineTo(70, 6); c.lineTo(118, 18 + open * 30); c.quadraticCurveTo(60, 52, 0, 40); c.quadraticCurveTo(-60, 28, -96, 0); c.closePath(); };
  c.save(); c.lineJoin = 'round'; c.save(); c.translate(-92, 0); c.rotate(wag); c.beginPath(); c.moveTo(8, 0); c.quadraticCurveTo(-22, -10, -56, -52); c.quadraticCurveTo(-42, -6, -50, 38); c.quadraticCurveTo(-20, 12, 8, 8); c.closePath(); c.fillStyle = '#7a1030'; c.lineWidth = 6; c.strokeStyle = '#7a1030'; c.stroke(); c.fillStyle = '#ff4a5f'; c.fill(); c.fillStyle = 'rgba(255,220,190,0.5)'; c.beginPath(); c.moveTo(-6, -4); c.quadraticCurveTo(-26, -14, -46, -40); c.quadraticCurveTo(-34, -14, -20, -2); c.fill(); c.restore();
  // fins
  for (const [p, q] of [[[[-14, -44], [-2, -104], [-34, -112], [-52, -36]], 0], [[[10, 34], [-14, 84], [-34, 80], [-24, 32]], 1]]) { c.beginPath(); c.moveTo(...p[0]); c.quadraticCurveTo(p[1][0] - 6, p[1][1] + 26, p[2][0], p[2][1]); c.quadraticCurveTo((p[2][0] + p[3][0]) / 2 - 6, (p[2][1] + p[3][1]) / 2, p[3][0], p[3][1]); c.closePath(); c.strokeStyle = '#7a1030'; c.lineWidth = 6; c.stroke(); c.fillStyle = q ? '#e0304f' : '#ff5a64'; c.fill(); }
  c.fillStyle = 'rgba(255,230,200,0.55)'; c.beginPath(); c.moveTo(-34, -100); c.quadraticCurveTo(-44, -72, -44, -46); c.lineTo(-36, -48); c.quadraticCurveTo(-34, -74, -28, -96); c.fill();
  // the mouth behind, then the body like gummy candy lit from above
  c.fillStyle = '#5a0a2a'; c.beginPath(); c.moveTo(60, 4); c.lineTo(134, -8 - open * 22); c.lineTo(118, 18 + open * 30); c.closePath(); c.fill(); body(); c.strokeStyle = '#7a1030'; c.lineWidth = 6; c.stroke(); const g = c.createLinearGradient(0, -52, 0, 46); g.addColorStop(0, '#ff7a6a'); g.addColorStop(0.45, '#f23a55'); g.addColorStop(0.62, '#ffd9b8'); g.addColorStop(1, '#ffeccf'); c.fillStyle = g; c.fill();
  c.save(); c.clip(); c.fillStyle = 'rgba(255,255,255,0.42)'; c.beginPath(); c.ellipse(34, -34, 62, 8, 0.02, 0, 6.3); c.fill(); c.fillStyle = 'rgba(255,150,120,0.5)'; c.beginPath(); c.ellipse(10, 2, 80, 14, 0, 0, 6.3); c.fill(); c.fillStyle = 'rgba(255,255,255,0.75)'; for (let i = 0; i < 26; i++) { const h = hash(i, 77); c.fillRect(-90 + (h % 210), -44 + ((h >> 8) % 84), 2.4, 2.4); } c.restore();
  for (let i = 0; i < 3; i++) { c.strokeStyle = 'rgba(122,16,48,0.6)'; c.lineWidth = 3.4; c.beginPath(); c.arc(26 - i * 13, -4, 17, -0.9, 0.9); c.stroke(); }
  // candy corn teeth
  for (let i = 0; i < 5; i++) { const u = (i + 0.6) / 5.4, x = 72 + u * 60, y1 = 6 - u * (14 + open * 22), y2 = 6 + u * (12 + open * 30) * 0.86; for (const [y, d] of [[y1, 1], [y2, -1]]) { c.fillStyle = '#ffffff'; c.beginPath(); c.moveTo(x - 6, y); c.lineTo(x + 6, y); c.lineTo(x, y + d * 13); c.fill(); c.fillStyle = '#ffb02e'; c.beginPath(); c.moveTo(x - 6, y); c.lineTo(x + 6, y); c.lineTo(x + 3.4, y + d * 5); c.lineTo(x - 3.4, y + d * 5); c.fill(); } }
  // the eye
  c.fillStyle = '#ffffff'; circleOn(c, 66, -26, 11); c.fill(); c.strokeStyle = '#7a1030'; c.lineWidth = 2.6; c.stroke(); if (tired) { c.strokeStyle = '#1c1420'; c.lineWidth = 3; c.beginPath(); for (let a = 0; a < 11; a += 0.4) c.lineTo(66 + Math.cos(a + t * 5) * a * 0.75, -26 + Math.sin(a + t * 5) * a * 0.75); c.stroke(); } else { c.fillStyle = '#1c1420'; circleOn(c, 69, -25, 5.4); c.fill(); c.fillStyle = '#7a1030'; c.beginPath(); c.moveTo(52, -42); c.lineTo(82, -31); c.lineTo(80, -37); c.lineTo(56, -48); c.fill(); }
  c.restore();
}
function raftDress(st) {
  const C0 = st.C, F = [], Nr = [], R = Brush.rng(41), flat = x => Math.abs(raftBase(C0, x + 60) - raftBase(C0, x - 60)) < 40; const kinds = { w16grove: ['lollytree', 'floss', 'canes', 'cup', 'bear'], w16canyon: ['donut', 'cup', 'bear', 'canes'], w16cave: ['crys'], w16storm: ['floss', 'canes'], w16town: ['house', 'house', 'lollytree', 'bear'] };
  for (let x = -300; x < C0.dock + 1300;) { const z = raftZone(C0, x), K = kinds[z.scene]; if (flat(x) && z.name !== 'The Great Fudge Falls') F.push({ x, k: K[Math.floor(R() * K.length)], v: Math.floor(R() * 4), d: R(-6, 8), s: R(0.85, 1.15) }); x += z.scene === 'w16canyon' ? R(150, 260) : z.scene === 'w16storm' ? R(300, 520) : z.scene === 'w16cave' ? R(140, 240) : R(110, 200); }
  st.cakes = []; const cz = C0.Z.filter(z => z.scene === 'w16canyon'); for (let x = cz[0].x0 + 120; x < cz[cz.length - 1].x1; x += R(270, 380)) st.cakes.push({ x, v: Math.floor(R() * 4), fall: R() < 0.4 });
  for (let x = -300; x < C0.dock + 1300; x += R(60, 130)) if (flat(x)) Nr.push({ x, v: Math.floor(R() * 7), k: Math.floor(R() * 3), s: R(0.8, 1.4) });
  const cv = C0.S[0]; st.drips = []; for (let x = cv.x0 + 30; x < cv.x1 - 20; x += R(70, 150)) st.drips.push({ x, v: Math.floor(R() * 4), s: R(0.5, 1.1) }); st.F = F; st.N2 = Nr;
}
function raftCeil(C0, x) { let k = 0; for (const o of C0.O) if (o.k === 'low') { const u = clamp(Math.min(x - o.x + 150, o.x + o.len + 150 - x) / 150, 0, 1); k = Math.max(k, u * u * (3 - 2 * u)); } return raftBase(C0, x) - 372 + k * 208 + Math.sin(x * 0.006) * 24 + Math.sin(x * 0.019 + 2) * 10; }
function raftDraw(st) {
  const C0 = st.C, b = st.b, t = st.t, V = Cam.view(), x0 = V.x - 30, x1 = V.x + V.w + 30, see = (x, r = 200) => x > x0 - r && x < x1 + r, z = raftZone(C0, V.x + V.w * 0.5), LK = RAFT_LOOKS[z.scene], sp = (n, w, h, ox, oy, f) => artSprite('v16r' + n, w, h, ox, oy, f, 1.05), P = (x, y, f, s = 1) => { if (s === 1) return blitSprite(f, x, y); ctx.save(); ctx.translate(x, y); ctx.scale(s, s); blitSprite(f, 0, 0); ctx.restore(); }; JK.light(st, LK.light);
  const path = (f, step = 26) => { ctx.beginPath(); ctx.moveTo(x0, V.y + V.h + 40); for (let x = x0; x <= x1 + step; x += step) ctx.lineTo(x, f(x)); ctx.lineTo(x1 + step, V.y + V.h + 40); ctx.closePath(); };
  // the cakes of the canyon and the far bank
  for (const q of st.cakes) if (see(q.x, 180)) { const y = raftBase(C0, q.x) - 60; P(q.x, y, sp('cake' + q.v, 300, 620, 150, 480, RART.cake(q.v))); if (q.fall) { const g = ctx.createLinearGradient(q.x - 18, 0, q.x + 18, 0); g.addColorStop(0, '#5b2f20'); g.addColorStop(0.6, '#a8623c'); g.addColorStop(1, '#6b3a26'); ctx.fillStyle = g; ctx.fillRect(q.x - 18, y - 330, 36, 370); ctx.fillStyle = 'rgba(255,220,180,0.45)'; for (let i = 0; i < 5; i++) { const u = (t * 0.7 + i * 0.2) % 1; rr(q.x - 12 + i * 5, y - 330 + u * 330, 3, 40, 2); ctx.fill(); } } }
  const yF = x => raftBase(C0, x) - 40 - Math.sin(x * 0.013) * 7 - Math.sin(x * 0.041) * 3; for (const zz of C0.Z) { const a = Math.max(x0, zz.x0 - 1), e = Math.min(x1, zz.x1); if (a >= e) continue; const q = RAFT_LOOKS[zz.scene], y = yF((a + e) / 2), g = ctx.createLinearGradient(0, y - 10, 0, y + 60); g.addColorStop(0, q.far[0]); g.addColorStop(1, q.far[1]); ctx.beginPath(); ctx.moveTo(a, V.y + V.h + 40); for (let x = a; x < e; x += 18) ctx.lineTo(x, yF(x)); ctx.lineTo(e, yF(e)); ctx.lineTo(e, V.y + V.h + 40); ctx.fillStyle = g; ctx.fill(); ctx.beginPath(); for (let x = a; x < e; x += 18) ctx.lineTo(x, yF(x) + 1); ctx.lineTo(e, yF(e) + 1); ctx.strokeStyle = q.edge; ctx.lineWidth = zz.scene === 'w16cave' ? 2.4 : 7; ctx.lineJoin = 'round'; ctx.stroke(); }
  const size = { lollytree: [140, 330, 70, 320], floss: [150, 220, 75, 210], canes: [130, 160, 60, 150], cup: [110, 120, 55, 112], bear: [90, 90, 45, 80], donut: [110, 100, 55, 90], house: [220, 260, 110, 250], crys: [170, 180, 85, 172] };
  for (const q of st.F) if (see(q.x, 130)) { const [w, h, ox, oy] = size[q.k], live = q.k === 'bear' ? Math.abs(Math.sin(t * 5 + q.x)) * 9 : 0; P(q.x, yF(q.x) + 5 + q.d - live, sp(q.k + q.v, w, h, ox, oy, RART[q.k](q.v)), q.s); if (q.k === 'crys') Lumen.lamp(q.x, yF(q.x) - 40, 130, ['#7ff0e0', '#ffc070', '#8fd8ff', '#ff9fbe'][q.v], 0.6); if (q.k === 'house') Lumen.lamp(q.x, yF(q.x) - 50, 130, '#ffd27a', 0.55); }
  for (const [x, d] of [[C0.S[0].x0, 1], [C0.S[0].x1, -1]]) if (see(x, 260)) { const yy = yF(x) + 30, yc = raftCeil(C0, x) - 40, g = ctx.createLinearGradient(x - 70, 0, x + 70, 0); g.addColorStop(d > 0 ? 0 : 1, '#5a7f92'); g.addColorStop(d > 0 ? 1 : 0, '#17394a'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x - d * 120, yy); ctx.quadraticCurveTo(x - d * 40, yy - 90, x - d * 52, (yy + yc) / 2); ctx.quadraticCurveTo(x - d * 30, yc + 60, x - d * 96, yc - 30); ctx.lineTo(x + d * 170, yc - 30); ctx.quadraticCurveTo(x + d * 40, yc + 70, x + d * 34, (yy + yc) / 2); ctx.quadraticCurveTo(x + d * 40, yy - 60, x + d * 130, yy); ctx.closePath(); ctx.fill(); ctx.strokeStyle = 'rgba(159,240,230,0.5)'; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(x + d * 130, yy); ctx.quadraticCurveTo(x + d * 40, yy - 60, x + d * 34, (yy + yc) / 2); ctx.quadraticCurveTo(x + d * 40, yc + 70, x + d * 170, yc - 30); ctx.stroke(); P(x - d * 60, yy - 6, sp('crys1', ...size.crys, RART.crys(1)), 0.7); P(x + d * 86, yy - 4, sp('crys0', ...size.crys, RART.crys(0)), 0.6); }
  // the start: the shop's pier and the pipe
  if (see(100, 400)) { const y = raftBase(C0, 60); P(-40, y - 34, sp('pier', 330, 200, 10, 60, c => { for (let i = 0; i < 4; i++) SW.cane(c, 20 + i * 84, -6, 130, 15, i & 1 ? '#3fae5a' : '#ff3f5f'); Brush.boards(c, 0, -12, 290, 18, '#c98a4e', 4, { row: 18, nails: 0 }); c.fillStyle = 'rgba(255,240,200,0.6)'; c.fillRect(0, -12, 290, 3); })); P(60, y - 46, sp('house2', 260, 290, 130, 280, RART.house(3))); P(-190, y - 60, sp('pipe', 260, 330, 40, 300, c => { SW.pipe(c, [[30, 40], [30, -200], [190, -200], [190, -120]], 58, '#c98a3c'); })); if (st.burst) { const g = ctx.createLinearGradient(-40, 0, 40, 0); ctx.fillStyle = '#7a4630'; const w = 40 + Math.sin(t * 20) * 4; ctx.beginPath(); ctx.moveTo(-w / 2, y - 184); ctx.quadraticCurveTo(-w, y - 90, -w * 0.9, y + 30); ctx.lineTo(w * 0.9, y + 30); ctx.quadraticCurveTo(w, y - 90, w / 2, y - 184); ctx.fill(); ctx.fillStyle = 'rgba(255,220,180,0.5)'; for (let i = 0; i < 5; i++) { const u = (t * 1.8 + i * 0.2) % 1; rr(-14 + i * 6, y - 180 + u * 190, 3.4, 40, 2); ctx.fill(); } } }
  // the end: the town's pier
  if (see(C0.dock + 320, 500)) { const y = raftBase(C0, C0.dock) - 6; P(C0.dock, y, sp('town', 680, 520, 20, 350, RART.town)); for (const x of [40, 170, 500, 610]) Lumen.lamp(C0.dock + x, y - 136, 120, '#ffd27a', 0.8); if (st.done) for (let i = 0; i < 3; i++) { const x = C0.dock + 318 + i * 12, yy = y - 262 - (i === 1 ? 12 : 0); ctx.fillStyle = '#fff4d0'; ctx.fillRect(x - 2, yy, 4, 22); ctx.fillStyle = '#ffb02e'; ctx.beginPath(); ctx.ellipse(x, yy - 6, 4, 8 + Math.sin(t * 20 + i) * 1.5, 0, 0, 6.3); ctx.fill(); } }
  // the river's far half
  const S0 = x => raftSurf(st, x, t), g0 = '#a8683f'; path(x => S0(x) - 13 + Math.sin(x * 0.02 + t * 2) * 2); ctx.fillStyle = g0; ctx.fill(); ctx.beginPath(); for (let x = x0; x < x1 + 20; x += 22) ctx.lineTo(x, S0(x) - 13 + Math.sin(x * 0.02 + t * 2) * 2); ctx.strokeStyle = '#f0c890'; ctx.lineWidth = 3; ctx.stroke();
  // things in and over the river
  for (const o of C0.O) {
    if (!see(o.x, 700)) continue; const y = raftBase(C0, o.x);
    if (o.k === 'gate') { P(o.x, y - 196 * (o.u || 0) * (2 - (o.u || 0)) + 20, sp('slab', 50, 290, 25, 205, RART.slab)); P(o.x + 62, y, sp('gate', 240, 390, 72, 310, RART.gate)); if (!o.done) { raftRing(o.x + 30, y - 168, t, st.hook.s === 'hold'); ctx.strokeStyle = '#3f1f2c'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(o.x + 30, y - 246); ctx.lineTo(o.x + 30, y - 184); ctx.stroke(); } }
    if (o.k === 'whirl' && !o.done) { const X = Math.min(o.x + o.r, b.x + 330), y2 = y; P(o.x + o.r + 20, y2 + 6, sp('lt', 170, 360, 85, 340, RART.lollytree(1))); if (b.x > o.x - 260) raftRing(X, y - 150, t, st.hook.s === 'hold'); }
    if (o.k === 'bag' && !o.done) { const yy = y - o.h, w = Math.sin(t * 2 + o.i) * 0.12; ctx.strokeStyle = '#3f1f2c'; ctx.lineWidth = 2.6; ctx.beginPath(); ctx.moveTo(o.x, yy - 420); ctx.lineTo(o.x, yy - 18); ctx.stroke(); ctx.save(); ctx.translate(o.x, yy); ctx.rotate(w); const s = 1.15; ctx.scale(s, s); blitSprite(sp('bag', 80, 90, 40, 46, RART.bag), 0, 0); ctx.restore(); const near = o.x - b.x < RAFT.reach && o.x > b.x - 160; if (near) { ctx.strokeStyle = `rgba(255,226,122,${0.6 + 0.35 * Math.sin(t * 9)})`; ctx.lineWidth = 3; circle(o.x, yy + 2, 40); ctx.stroke(); } }
    if (o.k === 'rock' && o.s !== 'gone') P(o.x, S0(o.x) + (o.s ? 14 : 0), sp('rock', 170, 120, 85, 70, RART.rock));
    if (o.k === 'roll' && !o.s) { ctx.save(); ctx.translate(o.x + 12, S0(o.x + 12) - 4); ctx.rotate(Math.sin(t * 2) * 0.3); blitSprite(sp('roll', 48, 48, 24, 24, RART.roll), 0, 0); ctx.restore(); }
    if (o.k === 'spout' && (!o.s || o.t < 1.1)) { const yy = S0(o.x), u = o.s ? o.t : 0; if (!o.s) for (let i = 0; i < 9; i++) { const q = (t * 1.6 + i * 0.11) % 1; ctx.fillStyle = i & 1 ? '#c98a5a' : '#8a5236'; circle(o.x + Math.sin(i * 2.4) * 34, yy - 4 - q * 14, 7 * (1 - q) + 2); ctx.fill(); } else { const h = 260 * Math.sin(Math.min(1, u) * 3.14), g = ctx.createLinearGradient(o.x - 50, 0, o.x + 50, 0); g.addColorStop(0, '#6b3a26'); g.addColorStop(0.6, '#c98a5a'); g.addColorStop(1, '#7a4630'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(o.x - 46, yy + 20); ctx.quadraticCurveTo(o.x - 16, yy - h * 0.6, o.x - 40, yy - h); ctx.quadraticCurveTo(o.x, yy - h - 26, o.x + 40, yy - h); ctx.quadraticCurveTo(o.x + 16, yy - h * 0.6, o.x + 46, yy + 20); ctx.fill(); } }
    if (o.k === 'cone' && o.s !== 'gone') { const X = o.s ? raftAt(b, o.lx, 0)[0] : Math.min(o.x + 330, b.x + 330 + o.at), Y = o.s === 'fall' ? raftAt(b, o.lx, o.h)[1] : raftCeil(C0, X) + 62; P(X + (o.s === 'shake' ? Math.sin(t * 50) * 2.5 : 0), Y, sp('cone', 70, 110, 35, 100, RART.cone)); if (o.s === 'shake' && Math.random() < 0.3) fxAdd({ kind: 'soft', x: X + Math.random() * 20 - 10, y: Y, vx: b.v, vy: 60, life: 0.5, col: 'rgba(200,255,245,0.7)', size: 4, grav: 300 }); }
  }
  raftSharkDraw(st, t, 0); for (const n of C0.N) if (!n.got && see(n.x)) { ctx.save(); ctx.translate(n.x, raftNY(st, n)); ctx.scale(1.25, 1.25); (n.c % 3 === 1 ? PICKUP_ART.gumdrop : PICKUP_ART.lolly)(ctx, t + n.c); ctx.restore(); }
  raftRaft(st, t); for (const q of st.q) if (q.wet || q.pull) raftHero(st, q, t);
  // the near half: thick glossy chocolate, layer over layer, with cream turning in it
  const SF = x => { const y = S0(x), d = (x - b.x) / Math.cos(b.a), w = b.fall ? 0 : clamp((270 - Math.abs(d)) / 110, 0, 1); return w > 0 ? y + w * w * (3 - 2 * w) * Math.max(0, b.y + Math.sin(b.a) * clamp(d, -160, 160) + 9 - y) : y; }, yb = raftBase(C0, b.x), bg = ctx.createLinearGradient(0, yb - 20, 0, yb + 170), big = b.fall || V.x + V.w > C0.edge - 200 && V.x < C0.edge + 1100; bg.addColorStop(0, '#a35f38'); bg.addColorStop(0.35, '#7f452b'); bg.addColorStop(1, '#4a241c');
  path(SF, 12); ctx.fillStyle = big ? '#7f452b' : bg; ctx.globalAlpha = 0.96; ctx.fill(); ctx.globalAlpha = 1; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; const fl = 90 + z.cur * 0.7;
  for (const [d, amp, k, sp2, col] of [[17, 6, 0.021, 1.9, 'rgba(255,196,140,0.16)'], [40, 9, 0.015, 1.3, 'rgba(60,20,16,0.24)'], [66, 9, 0.012, 0.9, 'rgba(50,16,16,0.26)']]) { ctx.beginPath(); ctx.moveTo(x0, V.y + V.h + 40); for (let x = x0; x <= x1 + 16; x += 16) ctx.lineTo(x, SF(x) + d + Math.sin(x * k - t * sp2 * 2) * amp); ctx.lineTo(x1 + 16, V.y + V.h + 40); ctx.closePath(); ctx.fillStyle = col; ctx.fill(); }
  const swirl = sp('swirl', 90, 40, 45, 20, c => { c.strokeStyle = '#ffe9cc'; c.lineCap = 'round'; c.scale(1, 0.4); for (let i = 1; i < 34; i++) { const a = i * 0.36, r1 = i * 1.18; c.lineWidth = 6 * (1 - Math.abs(i / 34 - 0.55)); c.beginPath(); c.moveTo(Math.cos(a - 0.36) * (r1 - 1.18), Math.sin(a - 0.36) * (r1 - 1.18)); c.lineTo(Math.cos(a) * r1, Math.sin(a) * r1); c.stroke(); } }), mallow = v => sp('mal' + v, 40, 34, 20, 20, c => { const q = ['#ffffff', '#ffd3e4', '#d9f2e2'][v]; c.fillStyle = Brush.dark(q, 0.28); rrOn(c, -14, -12, 28, 24, 9); c.fill(); c.fillStyle = q; rrOn(c, -13, -12, 26, 20, 8); c.fill(); c.fillStyle = 'rgba(255,255,255,0.9)'; c.beginPath(); c.ellipse(3, -7, 7, 3, 0, 0, 6.3); c.fill(); });
  if (!big) for (let i = Math.floor((x0 - t * fl * 0.55) / 150); i < (x1 - t * fl * 0.55) / 150; i++) { const h = hash(i, 9) >>> 0, x = i * 150 + (h % 90) + t * fl * 0.55, d = 26 + (h >>> 7) % 46; if (raftBase(C0, x + 30) - raftBase(C0, x - 30) > 14) continue; ctx.globalAlpha = 0.5 - d * 0.004; P(x, SF(x) + d, swirl, 0.7 + (h >>> 4) % 5 * 0.12); ctx.globalAlpha = 1; if (h % 3 === 0) { const X = x + 60; ctx.save(); ctx.translate(X, SF(X) + 8 + Math.sin(t * 2.4 + i) * 2); ctx.rotate(Math.sin(t * 1.7 + i) * 0.25); blitSprite(mallow((h >>> 3) % 3), 0, 0); ctx.restore(); } }
  const line = (d, w, col, dash, sp2) => { ctx.beginPath(); for (let x = x0; x < x1 + 14; x += 12) ctx.lineTo(x, SF(x) + d); ctx.strokeStyle = col; ctx.lineWidth = w; if (dash) { ctx.setLineDash(dash); ctx.lineDashOffset = x0 - t * sp2; } ctx.stroke(); ctx.setLineDash([]); }; line(4, 8, '#c98a5a'); line(0, 3.4, '#ffe2b4'); line(9, 4, 'rgba(255,244,226,0.75)', [26, 70, 54, 120, 12, 90], fl); if (big) { line(22, 5, 'rgba(255,214,164,0.4)', [90, 50, 30, 60], fl * 1.6); line(48, 7, 'rgba(255,206,150,0.25)', [120, 70], fl * 1.4); line(84, 9, 'rgba(255,206,150,0.16)', [150, 90], fl * 1.2); }
  if (st.whirl) for (let i = 0; i < 5; i++) { const w = st.whirl, y = S0(w.x) + 8 + i * 15, r = 210 - i * 36; ctx.strokeStyle = `rgba(255,190,100,${(0.7 - i * 0.1) * w.k})`; ctx.lineWidth = 7 - i; ctx.setLineDash([r * 0.8, r * 0.35]); ctx.lineDashOffset = -t * (240 + i * 60); ctx.beginPath(); ctx.ellipse(w.x, y - 40 + i * 6, r, r * 0.2, 0, 0, 6.3); ctx.stroke(); ctx.setLineDash([]); }
  // foam where the river drops
  for (let i = 1; i < C0.P.length; i++) { const [ax, ay] = C0.P[i - 1], [bx, by] = C0.P[i]; if (by - ay < 50 || (by - ay) / (bx - ax) < 0.45 || !see(bx, 260)) continue; const k = clamp((by - ay) / 200, 0.5, 2.4); for (let j = 0; j < 16; j++) { const u = (t * 0.9 + j / 16) % 1; ctx.fillStyle = `rgba(255,232,206,${0.75 * (1 - u)})`; circle(bx + 10 + Math.sin(j * 2.3) * 60 * k + u * 50, by - 6 - Math.sin(u * 3.14) * 34 * k, (8 + u * 18) * k * 0.8); ctx.fill(); } if (Math.random() < 0.2) fxAdd({ kind: 'soft', x: bx + Math.random() * 60, y: by - 20, vx: 40, vy: -90, life: 0.8, col: 'rgba(255,232,206,0.4)', size: 12, grow: 24, grav: 0 }); }
  // the shark stuck in the cream, the near bank
  raftSharkDraw(st, t, 1);
  const soft = u => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); }, town = C0.edge + 1610, yN = x => raftBase(C0, x) + 170 * (x < C0.edge + 400 ? soft((x - C0.edge + 260) / 220) : 1 - soft((x - town) / 260)) + 100 + Math.sin(x * 0.012 + 1) * 9 + Math.sin(x * 0.037) * 4; for (const zz of C0.Z) { const a = Math.max(x0, zz.x0 - 1), e = Math.min(x1, zz.x1); if (a >= e || zz.name === 'The Great Fudge Falls') continue; const q = RAFT_LOOKS[zz.scene]; ctx.beginPath(); ctx.moveTo(a, V.y + V.h + 40); for (let x = a; x < e; x += 18) ctx.lineTo(x, yN(x)); ctx.lineTo(e, yN(e)); ctx.lineTo(e, V.y + V.h + 40); const g = ctx.createLinearGradient(0, yN((a + e) / 2), 0, yN((a + e) / 2) + 80); g.addColorStop(0, q.near[0]); g.addColorStop(1, q.near[1]); ctx.fillStyle = g; ctx.fill(); ctx.beginPath(); for (let x = a; x < e; x += 18) ctx.lineTo(x, yN(x) + 2); ctx.lineTo(e, yN(e) + 2); ctx.strokeStyle = q.edge; ctx.lineWidth = zz.scene === 'w16cave' ? 3 : 9; ctx.stroke(); }
  for (const q of st.N2) if (see(q.x, 60) && !(q.x > C0.edge - 230 && q.x < C0.edge + 1800)) { const y = yN(q.x) + 8, zz = raftZone(C0, q.x); if (zz.scene === 'w16cave') P(q.x, y + 8, sp('crysn' + (q.v % 4), 120, 130, 60, 122, c => SW.crystals(c, 0, 0, 74, ['#5fe0d0', '#ffb45f', '#7fd0ff', '#ff8fae'][q.v % 4], q.v)), q.s * 0.8); else P(q.x, y, sp('nb' + q.k + q.v, 70, 90, 35, 76, c => { if (q.k === 0) SW.ball(c, 0, -12, 19, SW.GUM[q.v]); else if (q.k === 1) SW.lolly(c, 0, -40, 17, SW.GUM[q.v], '#fffaf0', 34); else SW.cookie(c, 0, -8, 22, q.v); }), q.s); }
  C0.Z.forEach((zz, i) => { const pv = C0.Z[i - 1]; if (!pv || pv.scene === zz.scene || zz.name === 'The Great Fudge Falls' || zz.name === 'Candy Town' || !see(zz.x0, 160)) return; const x = zz.x0, y = yN(x) + 30, q = [RAFT_LOOKS[pv.scene], RAFT_LOOKS[zz.scene]]; for (const [dx, dy, w, k] of [[-52, 24, 58, 0], [46, 26, 56, 1], [0, 6, 50, 0], [-14, 60, 90, 1]]) { ctx.fillStyle = q[k].edge; circle(x + dx, y + dy - 3, w); ctx.fill(); ctx.fillStyle = q[k].near[0]; circle(x + dx, y + dy + 3, w); ctx.fill(); } P(x - 4, y - 36, sp('nb12', 70, 90, 35, 76, c => SW.lolly(c, 0, -40, 17, SW.GUM[2], '#fffaf0', 34)), 1.5); P(x + 44, y - 20, sp('nb05', 70, 90, 35, 76, c => SW.ball(c, 0, -12, 19, SW.GUM[5])), 1.3); });
  // the cave's roof
  const cv = C0.S[0]; if (x1 > cv.x0 && x0 < cv.x1) { const a = Math.max(x0, cv.x0), e = Math.min(x1, cv.x1); ctx.beginPath(); ctx.moveTo(a, V.y - 60); for (let x = a; x < e; x += 18) ctx.lineTo(x, raftCeil(C0, x)); ctx.lineTo(e, raftCeil(C0, e)); ctx.lineTo(e, V.y - 60); ctx.closePath(); const yy = raftCeil(C0, b.x), g = ctx.createLinearGradient(0, yy - 120, 0, yy + 30); g.addColorStop(0, '#0a1c28'); g.addColorStop(1, '#2a5a68'); ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = '#9ff0e6'; ctx.lineWidth = 2.4; ctx.stroke(); for (const q of st.drips) if (see(q.x, 80)) P(q.x, raftCeil(C0, q.x) - 6, sp('dr' + q.v, 130, 130, 65, 6, c => { c.scale(1, -1); SW.crystals(c, 0, 0, 90, ['#5fe0d0', '#ffb45f', '#7fd0ff', '#ff8fae'][q.v], q.v + 5); }), q.s);
    // its two mouths
    for (const [x, d] of [[cv.x0, 1], [cv.x1, -1]]) if (see(x, 200)) { ctx.fillStyle = '#17394a'; ctx.beginPath(); ctx.moveTo(x - d * 90, V.y - 60); const y = raftCeil(C0, x); ctx.lineTo(x - d * 70, y - 120); ctx.quadraticCurveTo(x - d * 30, y - 10, x + d * 26, y + 46); ctx.quadraticCurveTo(x + d * 60, y + 10, x + d * 130, y + 8); ctx.lineTo(x + d * 130, V.y - 60); ctx.fill(); ctx.strokeStyle = '#ffd9ec'; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(x - d * 90, V.y - 60); ctx.lineTo(x - d * 70, y - 120); ctx.quadraticCurveTo(x - d * 30, y - 10, x + d * 26, y + 46); ctx.stroke(); } 
    for (const o of C0.O) if (o.k === 'low' && see(o.x + o.len / 2, o.len)) for (let x = o.x + 24; x < o.x + o.len; x += 46) P(x, raftBase(C0, x) - o.c + 2, sp('cone', 70, 110, 35, 100, RART.cone), 0.9); }
  // spilt sweets and what flies home into the jar
  for (const c of st.bits) { SW.ball(ctx, c.x, c.y, 7.5, SW.GUM[c.c % 7]); }
}
function raftRing(x, y, t, on) { ctx.save(); ctx.translate(x, y + Math.sin(t * 2.4) * 3); for (const [w, c] of [[11, '#7a2440'], [7.4, '#ffd22e']]) { ctx.strokeStyle = c; ctx.lineWidth = w; circle(0, 0, 17); ctx.stroke(); } ctx.strokeStyle = '#ff5f86'; ctx.lineWidth = 7.4; ctx.setLineDash([9, 9]); circle(0, 0, 17); ctx.stroke(); ctx.setLineDash([]); if (!on) { ctx.strokeStyle = `rgba(255,240,170,${0.6 + 0.35 * Math.sin(t * 9)})`; ctx.lineWidth = 3; circle(0, 0, 32); ctx.stroke(); } ctx.restore(); }
function raftSharkDraw(st, t, late) {
  const s = st.shark, b = st.b; if (!s || late !== (s.stuck ? 1 : 0)) return; ctx.save();
  if (s.stuck) { const y = raftBase(st.C, s.x); for (const [dx, dy, r] of [[-70, 4, 60], [60, 6, 64], [0, -20, 66]]) { ctx.fillStyle = '#e8cfe0'; circle(s.x + dx, y + dy + 5, r); ctx.fill(); ctx.fillStyle = '#fff6fa'; circle(s.x + dx, y + dy, r * 0.97); ctx.fill(); } ctx.translate(s.x + 10, y - 96); ctx.rotate(1.75 + Math.sin(t * 8) * 0.05); ctx.beginPath(); ctx.rect(-260, -200, 262, 400); ctx.clip(); raftSharkArt(ctx, 0, t); ctx.restore(); ctx.fillStyle = '#fff6fa'; circle(s.x + 8, y - 48, 50); ctx.fill(); return; }
  if (s.s === 'bite') { const w = RAFT_BITES[s.n % 7], u = clamp(s.t / 1, 0, 1), up = s.t < 0.18 ? Math.sqrt(s.t / 0.18) : s.t < 0.6 ? 1 : Math.max(0, 1 - (s.t - 0.6) / 0.4); if (w.k === 'mid') { const x = b.x + 330 - u * 660, y = b.y - 20 - Math.sin(u * 3.14) * 190 + (u > 0.3 && u < 0.7 ? 40 : 0); ctx.translate(x, y); ctx.scale(-1, 1); ctx.rotate(-0.7 + u * 1.4); raftSharkArt(ctx, 0.6 + 0.4 * Math.sin(u * 9), t); } else { const d = w.k === 'back' ? 1 : -1; ctx.translate(b.x - d * (270 - up * 40), b.y + 130 - up * 178); ctx.scale(d, 1); ctx.rotate(-0.9 + up * 0.72 + Math.max(0, s.t - 0.6) * 1.2); raftSharkArt(ctx, s.t < 0.2 ? 1 : clamp(1 - (s.t - 0.2) * 9, 0, 1), t); } }
  else if (s.s === 'come' || s.s === 'warn') { const w = s.s === 'warn' && RAFT_BITES[s.n % 7]; ctx.translate(s.x, s.y + 54 - (s.s === 'warn' ? Math.min(1, s.t) * 8 : 0)); if (w && w.k === 'front') ctx.scale(-1, 1); raftSharkArt(ctx, 0, t); }
  else if (s.s === 'tired') { ctx.translate(s.x, s.y + 32 + Math.sin(t * 3) * 5); raftSharkArt(ctx, 0.25, t * 0.4, true); }
  else { ctx.translate(s.x, s.y + 26); ctx.rotate(s.a || 0); raftSharkArt(ctx, s.s === 'fall' ? 0.8 : 0.3, t * 1.5); }
  ctx.restore();
}
function raftRaft(st, t) {
  const b = st.b, sp = (n, w, h, ox, oy, f) => artSprite('v16r' + n, w, h, ox, oy, f, 1.05), a = st.q[0], h = st.q[1]; ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(b.a);
  // the mast and its flag, the jar that fills up
  blitSprite(sp('mast', 40, 160, 20, 150, RART.mast), -96, 0); ctx.fillStyle = '#ff5f86'; ctx.beginPath(); ctx.moveTo(-94, -122); const wv = i => Math.sin(t * 8 - i * 1.4) * (2 + i * 1.6), fw = clamp(26 + b.v * 0.05, 26, 50); ctx.quadraticCurveTo(-94 - fw * 0.5, -122 + wv(1), -94 - fw, -112 + wv(2)); ctx.quadraticCurveTo(-94 - fw * 0.5, -100 + wv(1), -94, -98); ctx.fill(); ctx.fillStyle = '#fff4ee'; circle(-94 - fw * 0.36, -111 + wv(1) * 0.7, 5); ctx.fill();
  if (raftZone(st.C, b.x).scene === 'w16cave' || raftZone(st.C, b.x).scene === 'w16town') { const [lx, ly] = raftAt(b, -96, 134); Lumen.lamp(lx, ly, 230, '#ffd98a', 0.9); }
  ctx.save(); ctx.translate(6, 0); const js = 1 + st.jar * 0.08; ctx.scale(js, js); const n = Math.min(44, Math.floor(st.sweets * 0.42)); blitSprite(sp('jar', 70, 80, 35, 70, RART.jar), 0, 0); for (let i = 0; i < n; i++) { const row = Math.floor(i / 6), x = -16 + (i % 6) * 6.4 + (row & 1) * 2.4, y = -5 - row * 6; SW.ball(ctx, x, y, 4, SW.GUM[(i * 3) % 7]); } ctx.fillStyle = 'rgba(255,255,255,0.25)'; rr(9, -48, 6, 40, 3); ctx.fill(); ctx.restore();
  // where the shark will bite
  const s = st.shark; if (s && s.s === 'warn') { const w = RAFT_BITES[s.n % 7], x0 = Math.max(-150, w.lo), x1 = Math.min(150, w.hi), k = 0.45 + 0.35 * Math.sin(t * (10 + s.t * 10)); const g = ctx.createLinearGradient(0, -70, 0, 4); g.addColorStop(0, 'rgba(255,60,80,0)'); g.addColorStop(1, `rgba(255,60,80,${k})`); ctx.fillStyle = g; ctx.fillRect(x0, -70, x1 - x0, 74); }
  for (const o of st.C.O) { if (o.k === 'ball' && o.s === 'fall') { const u = clamp(o.t / 1.25, 0, 1); ctx.fillStyle = `rgba(60,10,30,${0.2 + u * 0.4})`; ctx.beginPath(); ctx.ellipse(o.lx, -1, 14 + u * 20, 5, 0, 0, 6.3); ctx.fill(); ctx.strokeStyle = 'rgba(255,90,90,0.9)'; ctx.lineWidth = 2.6; ctx.stroke(); } if (o.k === 'cone' && (o.s === 'shake' || o.s === 'fall')) { ctx.fillStyle = 'rgba(10,30,40,0.5)'; ctx.beginPath(); ctx.ellipse(o.lx, -1, 22, 5, 0, 0, 6.3); ctx.fill(); ctx.strokeStyle = 'rgba(255,120,110,0.95)'; ctx.lineWidth = 2.6; ctx.stroke(); } }
  blitSprite(sp('raft', 330, 60, 165, 14, RART.raft), 0, 0);
  for (const o of st.C.O) if ((o.k === 'roll' && o.s === 'deck') || (o.k === 'ball' && (o.s === 'fall' || o.s === 'deck'))) { const ball = o.k === 'ball'; ctx.save(); ctx.translate(o.lx, -(o.h || 0) - (ball ? 25 : 20)); ctx.rotate(o.r || 0); if (ball) blitSprite(sp('gob' + (o.i % 3), 60, 60, 30, 30, c => SW.ball(c, 0, 0, 26, SW.GUM[(o.i * 2) % 7], { ring: ['#fff4ee', SW.GUM[(o.i * 2) % 7], '#fff4ee', SW.GUM[(o.i * 2 + 3) % 7]] })), 0, 0); else blitSprite(sp('roll', 48, 48, 24, 24, RART.roll), 0, 0); ctx.restore(); }
  ctx.restore(); for (const q of st.q) if (!q.wet && !q.pull) raftHero(st, q, t);
  // the candy cane out on its line
  const hk = st.hook; if (hk.s !== 'idle') { const [x, y] = h.wet ? [h.x, h.y] : raftAt(b, h.lx + h.face * 8, h.h + 30), d = Math.hypot(hk.x - x, hk.y - y), sag = hk.s === 'hold' ? 4 : 18; for (const [w, c] of [[5, '#2a1424'], [2.4, '#c0486c']]) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo((x + hk.x) / 2, (y + hk.y) / 2 + sag, hk.x, hk.y); ctx.stroke(); } ctx.save(); ctx.translate(hk.x, hk.y); ctx.rotate(Math.atan2(hk.y - y, hk.x - x) + 1.57); ctx.translate(-8, 14); blitSprite(sp('cane', 50, 60, 16, 32, RART.cane), 0, 0); ctx.restore(); }
}
function raftHero(st, q, t) {
  const p = G.players[q.k], b = st.b, [x, y] = q.wet || q.pull ? [q.x, q.y] : raftAt(b, q.lx, q.h), S = 1.28, hk = st.hook, swim = q.wet && !q.pull, sp = (n, w, h, ox, oy, f) => artSprite('v16r' + n, w, h, ox, oy, f, 1.05); if (q.safe > 0 && q.stun <= 0 && !swim && Math.floor(t * 14) % 2) ctx.globalAlpha = 0.65;
  const pose = st.done ? (q.on ? null : 'cheer') : swim ? 'swim' : b.fall ? 'cheer' : q.k === 0 ? (st.oar > 0 ? 'push' : null) : hk.s === 'hold' ? 'pull' : hk.s !== 'idle' ? 'push' : null, w = b.fall && !st.won ? 'happy' : q.stun > 0 ? 'dizzy' : st.shark && st.shark.s === 'warn' ? 'scared' : st.done || st.shark && st.shark.s === 'tow' ? 'happy' : null;
  ctx.save(); ctx.translate(x, y + (swim ? 12 : 0)); if (!swim) ctx.rotate(b.a + (q.stun > 0 && !q.on ? q.stun * 7 * (q.vx < 0 ? -1 : 1) : 0)); const c = Object.assign({}, p, { alive: true, x: -11, y: -26, vx: q.vx, vy: -q.vh, face: q.face, pose, mood: w, grounded: q.on, tileGround: q.on, stun: 0, sx: 1 + q.sq * 0.14, sy: 1 - q.sq * 0.16 }); ctx.scale(S, S); drawPlayer(c);
  // what they hold
  if (!swim && q.stun <= 0) { if (q.k === 0) { ctx.save(); const u = st.oar; ctx.translate(q.face * (10 + Math.sin(u * 3.14) * 6), -13); ctx.rotate(q.face * (u > 0 ? -0.9 + (1 - u) * 1.9 : 0.35)); ctx.scale(0.72, 0.72); blitSprite(sp('paddle', 40, 130, 20, 60, RART.paddle), 0, 0); ctx.restore(); } else if (hk.s === 'idle') { ctx.save(); ctx.translate(q.face * 12, -14); ctx.rotate(q.face * 0.25); ctx.scale(q.face * 0.72, 0.72); blitSprite(sp('cane', 50, 60, 16, 32, RART.cane), 0, 0); ctx.restore(); } }
  ctx.restore(); ctx.globalAlpha = 1; if (swim) { ctx.strokeStyle = 'rgba(255,226,180,0.8)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(x, y + 4, 24 + Math.sin(t * 6) * 3, 5, 0, 0, 6.3); ctx.stroke(); }
}
function raftHud(st) {
  const C0 = st.C, b = st.b; HUD.count(0, c => PICKUP_ART.lolly(c, 0), st.sweets, 0); if (G.mode !== 'play' || st.done) return; const at = q => { const [x, y] = q.wet ? [q.x, q.y] : raftAt(b, q.lx, q.h); return { at: [x, y - 44] }; }, [a, h] = st.q, gate = C0.O.find(o => (o.k === 'gate' || o.k === 'whirl') && !o.done && (o.k === 'gate' ? b.x + RAFT.L > o.x - 330 : o.in));
  // a course bar under the clock would say too much: only what to do now
  if (st.off && st.strokes < 3 && st.t < 9) HUD.prompt(0, 'act', 'Paddle', at(a)); const L = !h.wet && st.hook.s === 'idle' && raftHooks(st)[0]; if (L && (st.bags < 2 || L.k !== 'bag') && !(gate && L.k === 'bag')) HUD.prompt(1, 'act', L.k === 'ring' ? 'Hold to pull' : L.k === 'pal' ? 'Fish Pip out' : 'Throw', at(h)); if (gate) { if (b.v < 170) HUD.prompt(0, 'act', 'Paddle!', at(a)); if (gate.k === 'gate' && !gate.done) HUD.meter(gate.x + 30, raftBase(C0, gate.x) - 300, 80, gate.u || 0); }
  const rock = C0.O.find(o => o.k === 'rock' && !o.s && o.x - b.x < 640 && o.x > b.x); if (rock) for (const q of st.q) if (!q.wet && q.lx > -70) HUD.prompt(q.k, 'left', 'To the back!', at(q)); if (rock) HUD.point(rock.x, raftBase(C0, rock.x) - 60, { text: 'Lift the nose' });
  const roll = C0.O.find(o => o.k === 'roll' && o.s !== 'gone' && o.x - b.x < 420); if (roll && st.t < 24) for (const q of st.q) if (!q.wet && (roll.s === 'deck' ? roll.lx > q.lx && roll.lx - q.lx < 110 : false)) HUD.prompt(q.k, 'hop', 'Hop', at(q));
  const s = st.shark; if (s && s.s === 'warn') { const w = RAFT_BITES[s.n % 7]; for (const q of st.q) if (!q.wet && q.lx > w.lo && q.lx < w.hi) HUD.prompt(q.k, w.k === 'back' ? 'right' : w.k === 'front' ? 'left' : q.lx < 0 ? 'left' : 'right', w.say, at(q)); } if (s && s.s === 'tired') HUD.point(s.x - 30, s.y - 60, { col: PCOL[1], text: 'Hook it' });
}
