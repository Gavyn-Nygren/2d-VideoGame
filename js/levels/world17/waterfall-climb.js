/* Pip & Bo - 17-3 Waterfall Climb (rebuilt Dec 2026, team): two climbers on one rope, up the biggest waterfall in the jungle.
   They climb creepers on the cliff in all directions and leap from one to the next: keep pushing at the edge and they jump.
   Miss, and you dangle from your partner, swing, or climb back up the rope. The action holds on tight: it stands against a
   surge of water, bats a coconut back at the monkey, beats the toad's tongue and hauls a partner up. The way: the plunge
   pool, the monkeys' balcony, across the falls on tumbling logs, the cave behind them with its water wheel, a race up a
   flooding chimney with Old Croak the giant toad below, out of the spout into the sky, and down to the sun gong on top.
   Own rules (ownStep): heights h are px over the pool, y = VFALL.H - h. A hero is a point (q.x, q.y = the middle) in a state
   q.s: stand, grip, air, hang (on the rope), fly (carried or thrown), glide. The course is vfallCourse(); the computer
   follows C.route. Every global is prefixed vfall / VFALL. */
'use strict';

const VFALL = { H: 8900, W: 1500, L: 260, g: 1300, up: 134, side: 132, S: 1.22, foot: 17 };
const vfallY = h => VFALL.H - h, vfallH = y => VFALL.H - y;

/* ---------- the course ---------- */
function vfallCourse() {
  const P = [], V = (x0, x1, h0, h1, k = 'vine', o) => { const p = Object.assign({ i: P.length, k, x0, x1, y0: vfallY(h1), y1: vfallY(h0), h0, h1, t: 0, dx: 0, dy: 0 }, o); P.push(p); return p; };
  // the plunge pool
  V(340, 450, 90, 400); V(170, 290, 330, 640); V(330, 430, 600, 985);
  // the monkeys' balcony
  V(110, 220, 1000, 1290); V(280, 380, 1230, 1420, 'dry'); V(130, 240, 1390, 1640); V(300, 400, 1600, 1800, 'dry'); V(170, 280, 1840, 2080); V(330, 430, 2040, 2310);
  // across the falls: a swing, then the logs
  V(380, 480, 2330, 2560); V(722, 826, 2410, 2690, 'vine', { swing: 1 });
  const logs = [680, 800, 880, 790, 690, 800, 885, 775].map((x, n) => V(x - 66, x + 66, 0, 40, 'log', { n, x }));
  const p12 = V(960, 1065, 3230, 3480);
  // behind the falls: the wheel, a second swing
  V(1230, 1340, 3530, 3780); const p14 = V(1035, 1150, 3760, 4110);
  const pads = [0, 1, 2, 3, 4, 5].map(n => V(0, 70, 0, 50, 'pad', { n }));
  const p15 = V(630, 740, 4235, 4490); V(285, 385, 4350, 4690, 'vine', { swing: 1 });
  // the chimney
  V(650, 750, 4735, 4960); V(500, 600, 4930, 5110, 'dry'); V(365, 470, 5080, 5320); V(540, 640, 5290, 5460, 'dry'); V(660, 760, 5440, 5680); V(480, 580, 5660, 5850); V(350, 450, 5830, 6010, 'dry'); V(500, 600, 6000, 6230); V(660, 750, 6190, 6370, 'dry'); V(510, 630, 6380, 6640, 'vine', { crown: 1 });
  const ledges = [[60, 500, 40], [70, 330, 960, 1], [80, 310, 2300, 2], [1060, 1410, 3500, 3], [345, 600, 4700, 4], [250, 1250, 7300, 5]].map(([x0, x1, h, camp], i) => ({ i, x0, x1, h, y: vfallY(h), camp: camp || 0, lit: camp ? 0 : 1 }));
  // the computer's way: static creepers in order, the logs and the wheel in between
  const route = []; for (const p of P) { if (p.k === 'log') { if (p.n === 0) route.push('logs'); } else if (p.k === 'pad') { if (p.n === 0) route.push('wheel'); } else route.push(p); }
  const Z = [[0, 'The Plunge Pool', 'One rope, two climbers'], [1000, 'Monkey Balcony', 'They throw things'], [2300, 'Through the Falls', 'Hold on when it roars'], [3500, 'Behind the Falls', 'Something is snoring'], [4760, 'Old Croak Wakes Up', 'Climb! Climb! Climb!'], [6900, 'Above the Clouds', '']].map(([h, name, sub]) => ({ h, name, sub }));
  const monkeys = [[462, 1590, -1], [44, 1950, 1], [470, 2160, -1]].map(([x, h, d], i) => ({ x, y: vfallY(h), d, i, s: 'idle', t: 1 + i * 0.4, c: null }));
  // bananas: on the creepers, over the leaps, on the way down. mangos (5) in the big swings
  const N = [], add = (x, h, k = 'banana') => N.push({ x, y: vfallY(h), k, i: N.length });
  for (const p of P) { if (p.k === 'log' || p.k === 'pad') continue; const m = (p.x0 + p.x1) / 2, n = Math.floor((p.h1 - p.h0) / 70); for (let i = 0; i < n; i++) add(m + ((p.i + i) & 1 ? 24 : -24), p.h0 + 45 + i * 70); }
  for (const [x, h] of [[310, 420], [312, 700], [260, 1290], [262, 1440], [268, 1650], [225, 1800], [306, 2100], [590, 2470], [620, 2440], [650, 2470], [780, 2850], [700, 3000], [860, 3140], [900, 3330], [1190, 3800], [960, 4100], [690, 4180], [560, 4400], [530, 4360], [500, 4400], [625, 4950], [485, 5130], [505, 5330], [650, 5480], [620, 5690], [465, 5870], [475, 6040], [630, 6240], [645, 6400]]) add(x, h);
  for (const [x, h] of [[585, 2380], [520, 4280], [460, 3380], [1390, 3720], [735, 5250]]) add(x, h, 'mango');
  for (let i = 0; i < 40; i++) { const u = i / 40; add(620 + Math.sin(u * 9.4) * 300 * Math.min(1, u * 3), 8180 - u * 760, i % 10 === 9 ? 'mango' : 'banana'); }
  return { P, logs, pads, ledges, route, Z, monkeys, N, p12, p14, p15 };
}
// the cliff: how far the rock reaches in from the left and from the right at a height
const vfallMix = (h, A) => { let i = 1; while (i < A.length - 1 && A[i][0] < h) i++; const [h0, a] = A[i - 1], [h1, b] = A[i], u = clamp((h - h0) / (h1 - h0), 0, 1); return a + (b - a) * u * u * (3 - 2 * u); };
const VFALL_L = [[0, 505], [500, 470], [1000, 500], [1700, 452], [2300, 500], [2700, 470], [3380, 520], [3480, 492], [3600, 270], [4600, 262], [4760, 318], [6500, 322], [6700, 498], [7300, 505], [7302, 505]];
const VFALL_R = [[0, 1080], [2300, 1050], [3000, 1010], [3440, 1015], [3480, 1040], [3600, 1452], [4540, 1440], [4740, 792], [6500, 786], [6700, 652], [7300, 650], [7302, 650]];
const vfallL = h => vfallMix(h, VFALL_L) + Math.sin(h * 0.021) * 9 + Math.sin(h * 0.057 + 2) * 5, vfallR = h => vfallMix(h, VFALL_R) + Math.sin(h * 0.019 + 1) * 9 + Math.sin(h * 0.061) * 5;
const vfallWet = (x, h) => x > 512 && x < 1000 && h > 40 && h < 3470;

/* ---------- sound ---------- */
Object.assign(Sfx, {
  vfallGrip(p) { this.noise(0.07, { f: 900 * p, to: 400, vol: 0.05 }); this.tone(190 * p, 0.06, 'triangle', 0.03, 150 * p); }, vfallLeap(p) { this.tone(280 * p, 0.16, 'sine', 0.045, 520 * p); }, vfallYank() { this.tone(150, 0.22, 'sawtooth', 0.05, 90); this.noise(0.12, { f: 1400, to: 500, vol: 0.07 }); },
  vfallHold() { this.tone(210, 0.09, 'square', 0.03, 260); this.noise(0.06, { f: 700, to: 500, vol: 0.05 }); }, vfallRumble() { this.noise(1.4, { f: 120, to: 420, vol: 0.2 }); this.tone(52, 1.2, 'sine', 0.14, 70); }, vfallSurge() { this.noise(1.1, { f: 1600, to: 260, vol: 0.24 }); },
  vfallMonkey() { for (let i = 0; i < 3; i++) this.tone(620 + i * 90, 0.09, 'square', 0.025, 860 + i * 60, i * 0.1); }, vfallCoco() { this.tone(420, 0.09, 'square', 0.06, 180); this.noise(0.05, { f: 2200, to: 900, vol: 0.08 }); }, vfallTear() { this.noise(0.3, { f: 2600, to: 500, vol: 0.1 }); },
  vfallSnore() { this.tone(58, 0.8, 'sawtooth', 0.035, 84); this.tone(90, 0.7, 'sawtooth', 0.025, 50, 0.9); }, vfallCroak() { for (let i = 0; i < 2; i++) { this.tone(92, 0.26, 'sawtooth', 0.09, 66, i * 0.3); this.tone(140, 0.24, 'square', 0.035, 96, i * 0.3); } }, vfallLick() { this.tone(180, 0.16, 'sine', 0.1, 760); this.noise(0.1, { f: 1200, to: 3000, vol: 0.06 }); },
  vfallBoing() { this.tone(170, 0.34, 'sine', 0.11, 520); this.tone(340, 0.3, 'triangle', 0.04, 900, 0.04); }, vfallGulp() { this.tone(240, 0.18, 'sine', 0.12, 80); }, vfallSpit() { this.noise(0.2, { f: 700, to: 2400, vol: 0.12 }); this.tone(130, 0.2, 'sine', 0.1, 420); },
  vfallBlast() { this.noise(2.2, { f: 300, to: 2600, vol: 0.26 }); this.tone(60, 1.6, 'sine', 0.2, 190); }, vfallGong(k) { for (const [f, v] of [[110, 0.16], [221, 0.1], [333, 0.06], [496, 0.05]]) this.tone(f * (k ? 1.5 : 1), 2.2, 'sine', v, f * (k ? 1.49 : 0.99)); }, vfallCrash() { this.noise(0.9, { f: 900, to: 80, vol: 0.24 }); this.tone(70, 0.5, 'sine', 0.2, 36); }, vfallFruit(k) { this.tone(620 * k, 0.08, 'triangle', 0.05, 930 * k); },
});
SONGS.bigfalls = {
  bpm: 138, vol: 0.16, root: 52, scale: 'major', form: ['A', 'A2', 'B', 'A', 'C', 'B'],
  inst: { lead: 'flute', bass: 'bass', arp: 'marimba', pad: 'softpad', comp: 'pizz' }, oct: { lead: 1 },
  bass: '0 . 0 4 . 0 5 4', comp: '. . x . . x . x', arp: '0 2 4 7 4 2 5 4 0 2 4 7 9 7 4 2',
  drums: { D: 'x..x..x.x.x...x.', e: '..x...x...x.x.x.', z: 'x.xxx.x.x.xxx.x.' },
  sec: {
    A: { ch: [0, 4, 5, 3], lead: ['0 2 4 - 7 - 4 -', '6 - 4 1 4 - - .', '5 7 9 - 7 5 4 -', '3 - 5 7 5 - - .'] },
    A2: { ch: [0, 4, 3, [4, 0]], lead: ['7 - 9 11 9 7 4 -', '8 - 6 4 6 - 8 -', '10 9 7 5 7 - 5 3', '4 6 8 11 7 - - .'] },
    B: { ch: [5, 3, 0, 4], lead: ['9 - 12 - 11 9 7 -', '10 - 7 5 7 - 10 -', '11 9 7 4 7 9 11 -', '13 - 11 8 6 - - .'], drums: { k: 'x...x...x...x...', D: 'x..x..x.x..x..x.', e: '..xx..x...xx..x.', z: 'xxxxxxxxxxxxxxxx' } },
    C: { ch: [1, 3, 5, 4], lead: ['. 1 3 5 8 - 5 -', '. 3 5 7 10 - 7 -', '. 5 7 9 12 - 9 -', '11 - 8 - 6 - 4 -'], drums: { t: 'x..x..x.x.x.x.x.', k: 'x.......x.......' } },
  },
};

/* ---------- the climb ---------- */
const vfallP = k => (k ? 1.12 : 1), vfallOn = q => q.s === 'stand' || q.s === 'grip';
function vfallSpill(st, n, x, y) { const k = Math.min(n, st.fruit); st.fruit -= k; for (let i = 0; i < k; i++) st.bits.push({ x, y, vx: (Math.random() - 0.5) * 300, vy: -160 - Math.random() * 160, t: 0 }); }
function vfallFree(q, vx, vy, t = 0.7) { q.no = q.p; q.noT = t; q.p = null; q.l = null; q.s = 'air'; q.vx = vx; q.vy = vy; q.at = 0; q.edge = 0; }
function vfallKnock(st, q, vx, vy, word) {
  if (q.safe > 0 || !vfallOn(q) && q.s !== 'hang') return false; const at = [q.x, q.y]; vfallFree(q, vx, vy, 0.9); q.stun = 0.45; q.safe = 1.4; st.falls++; Sfx.play('vfallCoco'); FX.hit(at[0], at[1], { k: 0.6 }); if (word) FX.word(word, at[0], at[1] - 46, '#ffffff', 22); vfallSpill(st, 2, at[0], at[1]); rumble(q.k, 0.6, 0.5, 160); return true;
}
function vfallCatch(st, q, only) { // the first creeper within reach (only: over a big gap, nothing but the far side and the partner's own)
  for (const p of st.C.P) { if (p.off || q.no === p && q.noT > 0 || only && !only.includes(p)) continue; if (q.x > p.x0 - 9 && q.x < p.x1 + 9 && q.y > p.y0 - 7 && q.y < p.y1 + 9) return p; } return null;
}
function vfallGrip(st, q, p) { q.s = 'grip'; q.p = p; q.l = null; q.vx = q.vy = 0; q.edge = 0; q.sq = 1; q.x = clamp(q.x, p.x0 + 9, p.x1 - 9); q.y = clamp(q.y, p.y0 + 11, p.y1 - 9); if (p.k === 'dry' && !p.t) p.t = 0.001; Sfx.play('vfallGrip', vfallP(q.k)); FX.leaves(q.x, q.y, p.k === 'dry' ? 4 : 2, p.k === 'dry' ? ['#d9b45a', '#a8843c'] : undefined); }
function vfallTick(st, dt) {
  const C = st.C, Q = st.q, ps = G.players; st.t += dt; const t = st.t, low = Math.min(vfallH(Q[0].y), vfallH(Q[1].y)), high = Math.max(vfallH(Q[0].y), vfallH(Q[1].y));
  // chapters and camps
  let z = 0; C.Z.forEach((zz, i) => { if (high >= zz.h + 20) z = i; }); if (z > st.z) { st.z = z; HUD.chapter(C.Z[z].name, C.Z[z].sub); }
  for (const l of C.ledges) if (!l.lit && Q.every(q => vfallH(q.y) > l.h - 4 && q.s !== 'fly') && Q.some(q => q.l === l)) { l.lit = 1; st.camp = l; Sfx.play('flag'); FX.ring((l.x0 + l.x1) / 2, l.y - 40, 90, '#ffe27a', 6, 0.4); }
  // the start: a tree comes down the falls
  if (!st.tree && t > 0.8) { st.tree = { y: vfallY(900), v: 200, x: 690, a: 0.2 }; Sfx.play('vfallRumble'); } if (st.tree && !st.tree.done) { const q = st.tree; q.v += 900 * dt; q.y += q.v * dt; q.a += dt * 1.6; if (q.y > vfallY(20)) { q.done = 1; Sfx.play('vfallCrash'); fxShake(0.4); FX.splash(q.x, vfallY(24), 5, '#e8fbff'); FX.splash(q.x - 70, vfallY(20), 3, '#e8fbff'); FX.word('KER-SPLASH!', q.x - 90, vfallY(190), '#ffffff', 30); } }
  // things that move
  const wheelA = t * 0.52; for (const p of C.P) {
    if (p.k === 'log') { const c = ((t * 68 + p.n * 120) % 960), h = 3470 - c, x = p.x + Math.sin(t * 1.3 + p.n) * 5, y = vfallY(h); p.dx = p.off ? 0 : x - 66 - p.x0; p.dy = p.off ? 0 : y - 22 - p.y0; p.off = h > 3452 || h < 2725; p.h = h; p.x0 = x - 66; p.x1 = x + 66; p.y0 = y - 22; p.y1 = y + 22; }
    else if (p.k === 'pad') { const a = wheelA + p.n * Math.PI / 3, x = 822 + Math.cos(a) * 132, y = vfallY(4080) - Math.sin(a) * 132; p.dx = p.x0 ? x - 36 - p.x0 : 0; p.dy = p.x0 ? y - 26 - p.y0 : 0; p.x0 = x - 36; p.x1 = x + 36; p.y0 = y - 26; p.y1 = y + 26; }
    else if (p.k === 'dry') { if (p.t > 0) { p.t += dt; if (p.t > 2.9 && !p.off) { p.off = 1; p.t0 = t; Sfx.play('vfallTear'); FX.leaves((p.x0 + p.x1) / 2, (p.y0 + p.y1) / 2, 14, ['#d9b45a', '#a8843c', '#8f6a2c']); } if (p.off && p.t > 6.2) { p.off = 0; p.t = 0; } } }
  }
  const alive = st.won ? 0 : 1; vfallSurge(st, dt); vfallMonkeys(st, dt); if (st.z >= 4 || st.toad.s !== 'sleep') vfallToad(st, dt); else if ((st.snore = (st.snore || 0) - dt) < 0 && st.z === 3) { st.snore = 2.6; Sfx.play('vfallSnore'); }
  // the heroes
  for (const q of Q) {
    const p = ps[q.k], o = Q[1 - q.k], inp = p.input, hop = p.pendingJump; p.pendingJump = false; p.pendingAct = false; q.stun = Math.max(0, q.stun - dt); q.safe = Math.max(0, q.safe - dt); q.noT = Math.max(0, q.noT - dt); q.sq = Math.max(0, q.sq - dt * 4); q.taut = Math.max(0, q.taut - dt * 3);
    const free = q.stun <= 0 && alive, dx = free ? (inp.right ? 1 : 0) - (inp.left ? 1 : 0) : 0, up = free && (inp.up || inp.jump), dn = free && inp.down; if (dx) q.face = dx;
    const was = q.brace; q.brace = free && inp.act && q.s === 'grip' || free && inp.act && q.s === 'stand' && o.s === 'hang'; if (q.brace && !was) { q.bt = 0; Sfx.play('vfallHold'); q.sq = 1; } if (q.brace) q.bt += dt; q.at += dt;
    const load = o.s === 'hang', far = (nx, ny) => { if (st.blast || !vfallOn(o)) return false; const d0 = Math.hypot(q.x - o.x, q.y - o.y), d1 = Math.hypot(nx - o.x, ny - o.y); if (d1 > VFALL.L - 4 && d1 > d0) { q.taut = 1; return true; } return false; };
    if (q.s === 'grip') {
      const P = q.p; if (P.off) { vfallFree(q, 0, 40, 0.3); FX.word('Snap!', q.x, q.y - 40, '#ffffff', 20); } else {
        q.x += P.dx; q.y += P.dy; if ((P.dx || P.dy) && vfallOn(o) && Math.hypot(q.x - o.x, q.y - o.y) > VFALL.L + 14) vfallFree(q, 0, 0, 0.5);
        else if (!q.brace) {
          const wet = vfallWet(q.x, vfallH(q.y)) ? 0.86 : 1, sp = (load ? 0.42 : 1) * wet, dg = dx && (up || dn) ? 0.8 : 1, vx = dx * VFALL.side * sp * dg, vy = (up ? -VFALL.up : dn ? 220 : 0) * sp * dg, nx = clamp(q.x + vx * dt, P.x0 + 9, P.x1 - 9), ny = clamp(q.y + vy * dt, P.y0 + 11, P.y1 - 9); q.vx = vx; q.vy = vy; const cx = nx, cy = ny;
          if (!far(cx, cy)) { q.x = cx; q.y = cy; } else { if (vy && !far(q.x, cy)) q.y = cy; else if (vx && !far(cx, q.y)) q.x = cx; q.vx = q.vy = 0; }
          // at the edge and still pushing: leap
          const atX = dx && (dx > 0 ? q.x >= P.x1 - 9.5 : q.x <= P.x0 + 9.5), atT = up && q.y <= P.y0 + 11.5, atB = dn && q.y >= P.y1 - 9.5; q.edge = atX || atT || atB ? q.edge + dt : 0;
          if (q.edge > (atB && !atX ? 0.3 : 0.09) && !load) { if (atB && !atX) vfallFree(q, 0, 60, 0.5); else { vfallFree(q, atT && !atX ? dx * 190 : dx * 268, atT ? -475 : up ? -430 : -330, 0.45); q.sq = 1; Sfx.play('vfallLeap', vfallP(q.k)); FX.leaves(q.x, q.y + 14, 2); } }
          else if (hop && !inp.up && (dx || up)) { vfallFree(q, dx * 268, -430, 0.45); Sfx.play('vfallLeap', vfallP(q.k)); }
        } else q.vx = q.vy = 0;
      }
    } else if (q.s === 'stand') {
      const l = q.l; q.vx += clamp(dx * 214 - q.vx, -1700 * dt, 1700 * dt); const nx = q.x + q.vx * dt; if (!far(nx, q.y)) q.x = nx; else q.vx = 0; q.y = l.y - VFALL.foot; if (load && o.hang > 60 && dx) q.x -= q.vx * dt * 0.5;
      if ((hop || up && q.at > 0.25) && !q.brace) { q.s = 'air'; q.vy = -580; q.l = null; q.at = 0; q.sq = 0.6; Sfx.play('vfallLeap', vfallP(q.k)); } else if (q.x < l.x0 - 4 || q.x > l.x1 + 4) { q.s = 'air'; q.l = null; q.vy = 0; q.at = 0; } else if (dn && hop) { q.s = 'air'; q.l = null; q.vy = 60; q.y += 6; }
    } else if (q.s === 'air' || q.s === 'glide') {
      if (q.s === 'glide') { q.vx += clamp(dx * 280 - q.vx, -900 * dt, 900 * dt); q.vy += clamp((dn ? 250 : up ? 92 : 138) - q.vy, -900 * dt, 900 * dt); if (q.x < 330) q.vx = Math.max(q.vx, 60); if (q.x > 1170) q.vx = Math.min(q.vx, -60); }
      else { q.vx += clamp(dx * 268 - q.vx, -760 * dt, 760 * dt) * (q.stun > 0 ? 0.2 : 1); q.vy = Math.min(q.vy + VFALL.g * dt, 680); }
      const y0 = q.y; q.x += q.vx * dt; q.y += q.vy * dt; const g = q.s === 'air' && q.at > 0.1 && q.stun <= 0 && vfallCatch(st, q); if (g) vfallGrip(st, q, g);
      else { if (q.vy > 0) for (const l of C.ledges) if (q.x > l.x0 - 6 && q.x < l.x1 + 6 && y0 + VFALL.foot <= l.y + 1 && q.y + VFALL.foot >= l.y) { q.y = l.y - VFALL.foot; q.s = 'stand'; q.l = l; q.no = null; q.at = 0; q.sq = clamp(q.vy / 600, 0.3, 1); q.vy = 0; if (l.camp === 5 && !st.land[q.k]) st.land[q.k] = 1; FX.dust(q.x, l.y, 0, 5, 'rgba(255,255,255,0.6)'); break; }
        if (q.s === 'air' && !st.blast && vfallOn(o)) { const d = Math.hypot(q.x - o.x, q.y - o.y); if (d > VFALL.L) { const v = Math.hypot(q.vx, q.vy); q.s = 'hang'; q.hang = VFALL.L; q.at = 0; Sfx.play('vfallYank'); if (o.brace) { st.saves++; FX.word('Got you!', o.x, o.y - 42, PCOL[o.k], 22); } else { if (v > 330 && o.s === 'grip') { o.y = Math.min(o.p.y1 - 9, o.y + 20); FX.leaves(o.x, o.y, 6); } o.sq = 1; } } }
      }
    } else if (q.s === 'hang') {
      if (st.blast || !vfallOn(o)) { q.s = 'air'; q.at = 0.2; } else {
        const pull = (up ? 100 : 0) + (o.brace ? 135 : 0) - (dn && !o.brace ? 150 : 0); q.hang = clamp(q.hang - pull * dt, 44, VFALL.L); let rx = q.x - o.x, ry = q.y - o.y, r = Math.hypot(rx, ry) || 1; const tx = ry / r, ty = -rx / r;
        q.vy += VFALL.g * 0.9 * dt; if (dx && ry > 0) { const a = dx * 470 * Math.max(0, ry / r); q.vx += tx * a * dt * Math.sign(tx || 1); q.vy += ty * a * dt * Math.sign(tx || 1); } const dmp = Math.exp(-dt * (dx ? 0.12 : 0.7)); q.vx *= dmp; q.vy *= dmp; const sp = Math.hypot(q.vx, q.vy); if (sp > 660) { q.vx *= 660 / sp; q.vy *= 660 / sp; }
        const y0 = q.y; q.x += q.vx * dt; q.y += q.vy * dt; rx = q.x - o.x; ry = q.y - o.y; r = Math.hypot(rx, ry) || 1; if (r > q.hang) { q.x = o.x + rx / r * q.hang; q.y = o.y + ry / r * q.hang; const vr = (q.vx * rx + q.vy * ry) / r; if (vr > 0) { q.vx -= rx / r * vr; q.vy -= ry / r * vr; } }
        const sw = o.p && C.route[C.route.indexOf(o.p) + 1], g = q.at > 0.12 && q.stun <= 0 && vfallCatch(st, q, sw && sw.swing ? [sw, o.p] : null); if (g && (g !== o.p || up || o.brace && !dx)) vfallGrip(st, q, g);
        else if (q.hang <= 52 && (up || o.brace)) { if (o.s === 'grip') { q.x = o.x + (q.x < o.x ? -16 : 16); q.y = o.y + 24; q.no = null; vfallGrip(st, q, o.p); } else { q.s = 'air'; q.vy = -560; q.vx = 0; q.at = 0; q.no = null; } }
        else if (q.vy > 0 && !(sw && sw.swing)) for (const l of C.ledges) if (q.x > l.x0 - 4 && q.x < l.x1 + 4 && y0 + VFALL.foot <= l.y + 1 && q.y + VFALL.foot >= l.y) { q.y = l.y - VFALL.foot; q.s = 'stand'; q.l = l; q.no = null; q.at = 0; q.vy = 0; break; }
      }
    } else if (q.s === 'fly') vfallFly(st, q, dt);
    // both on the loose: the rope still ties them
    if (!st.blast && q.k === 1 && q.s === 'air' && o.s === 'air') { const rx = q.x - o.x, ry = q.y - o.y, r = Math.hypot(rx, ry); if (r > VFALL.L) { const e = (r - VFALL.L) / 2 / r; q.x -= rx * e; q.y -= ry * e; o.x += rx * e; o.y += ry * e; } }
    const h = vfallH(q.y); if (h > 3520 && h < 6700 && q.s !== 'fly') { const a = vfallL(h) + 16, b = vfallR(h) - 16; if (q.x < a) { q.x = a; q.vx = Math.abs(q.vx) * 0.3; } if (q.x > b) { q.x = b; q.vx = -Math.abs(q.vx) * 0.3; } } else { if (q.x < 20) { q.x = 20; q.vx = Math.max(0, q.vx); } if (q.x > 1480) { q.x = 1480; q.vx = Math.min(0, q.vx); } }
    p.x = q.x - 11; p.y = q.y - 9; p.vx = q.vx; p.vy = q.vy;
  }
  // both let go: Tico the toucan brings them back to the last creeper they both held
  for (const q of Q) if (q.p && q.p.k === 'vine') q.last = Math.max(q.last, C.route.indexOf(q.p)); const loose = !st.blast && Q.every(q => !vfallOn(q) && q.s !== 'fly' && q.s !== 'glide'); st.loose = loose ? st.loose + dt : 0;
  if (loose) { const B = C.route[Math.min(Q[0].last, Q[1].last)], H1 = Math.min(vfallH(Q[0].y), vfallH(Q[1].y)); if (H1 < 14 || st.loose > 1.15) { st.falls++; vfallSpill(st, 4, Q[0].x, Q[0].y); if (H1 < 40) { Sfx.play('vfallCrash'); FX.splash(Q[0].x, vfallY(20), 2, '#e8fbff'); } Sfx.play('vfallMonkey'); st.tico = 1; Q.forEach(q => vfallThrow(q, B ? (B.x0 + B.x1) / 2 + (q.k ? 20 : -20) : 190 + q.k * 70, B ? Math.min(B.y1 - 30, B.y0 + 90) + q.k * 30 : vfallY(40) - VFALL.foot, 0.9, 'carry')); } }
  if (st.tico && Q.every(q => q.s !== 'fly')) st.tico = 0;
  if (!st.blast && Q.every(q => vfallH(q.y) > 6450)) vfallBlast(st);
  if (st.blast) vfallTop(st, dt);
  // fruit
  st.runT -= dt; for (const n of C.N) { if (n.got) continue; for (const q of Q) if (Math.abs(n.x - q.x) < 34 && Math.abs(n.y - q.y) < 34) { n.got = 1; const v = n.k === 'mango' ? 5 : 1; st.fruit += v; st.run = st.runT > 0 ? Math.min(9, st.run + 1) : 0; st.runT = 0.9; Sfx.play('vfallFruit', 1 + st.run * 0.06); FX.glint(n.x, n.y); if (v > 1) FX.word('+5', n.x, n.y - 24, '#ffd447', 22); break; } }
  for (const b of st.bits) { b.t += dt; b.vy += 900 * dt; b.x += b.vx * dt; b.y += b.vy * dt; } st.bits = st.bits.filter(b => b.t < 1.4);
  vfallCam(st);
}
function vfallThrow(q, x, y, T1, how, then) { Object.assign(q, { s: 'fly', p: null, l: null, f: { x0: q.x, y0: q.y, x1: x, y1: y, t: 0, T: T1, how, then }, vx: 0, vy: 0, stun: 0, brace: false }); }
function vfallFly(st, q, dt) {
  const f = q.f; f.t += dt; const u = clamp(f.t / f.T, 0, 1);
  if (f.how === 'gulp') { q.x = st.toad.x + (q.k ? 16 : -16); q.y = st.toad.y - 60; if (u >= 1) f.then(); return; }
  const e = f.how === 'carry' ? u * u * (3 - 2 * u) : u, x = f.x0 + (f.x1 - f.x0) * e, y = f.y0 + (f.y1 - f.y0) * e - Math.sin(u * 3.14) * (f.how === 'carry' ? 60 : 130); q.vx = (x - q.x) / dt; q.vy = (y - q.y) / dt; q.x = x; q.y = y;
  if (u >= 1) { q.vx = q.vy = 0; q.safe = 1.2; q.at = 0; q.no = null; const P = vfallCatch(st, q); if (P) vfallGrip(st, q, P); else { q.s = 'air'; } }
}
/* the falls take a breath, then a wall of water comes down: hold on */
function vfallSurge(st, dt) {
  const s = st.surge, Q = st.q, inn = Q.some(q => { const h = vfallH(q.y); return h > 2390 && h < 3465 && q.x > 505 && q.x < 1070; }) && !st.blast; s.t += dt;
  if (s.s === 'idle') { if (!inn) s.t = Math.min(s.t, 3.4); else if (s.t > 6.4) { s.s = 'warn'; s.t = 0; Sfx.play('vfallRumble'); if (!s.n) HUD.say('Hold on tight!', 2.2); s.n = (s.n || 0) + 1; } }
  else if (s.s === 'warn') { if (Math.random() < dt * 20) fxAdd({ kind: 'drop', x: 520 + Math.random() * 470, y: Cam.view().y, vx: 0, vy: 500, life: 1, col: '#ffffff', size: 3, grav: 700 }); fxShake(0.05); if (s.t > 1.45) { s.s = 'go'; s.t = 0; s.y = Math.max(vfallY(3480), Cam.view().y - 60); s.hit = [0, 0]; Sfx.play('vfallSurge'); } }
  else { const y0 = s.y; s.y += 1500 * dt; fxShake(0.12); for (const q of Q) if (!s.hit[q.k] && q.y > y0 - 30 && q.y <= s.y) { const h = vfallH(q.y); if (h > 3470 || q.x < 505 || q.x > 1000) continue; s.hit[q.k] = 1; FX.splash(q.x, q.y - 16, 1.6, '#f2fdff'); if (vfallOn(q)) { if (q.brace) { st.held++; FX.word('Held!', q.x, q.y - 44, '#ffd447', 24); Sfx.play('vfallHold'); q.safe = 1; } else if (q.s === 'grip') vfallKnock(st, q, (Math.random() - 0.5) * 60, 260, 'Whoosh!'); } else if (q.s !== 'fly') q.vy += 180; } if (s.t > 1.3) { s.s = 'idle'; s.t = 0; } }
}
function vfallMonkeys(st, dt) {
  for (const m of st.C.monkeys) {
    m.t -= dt; if (m.s === 'dizzy') continue; const near = st.q.filter(q => vfallOn(q) && Math.abs(q.y - m.y) < 270 && Math.abs(q.x - m.x) < 420);
    if (m.s === 'idle' && m.t < 0 && near.length) { m.s = 'aim'; m.t = 0.75; m.g = near[(m.n = (m.n || 0) + 1) % near.length]; Sfx.play('vfallMonkey'); }
    else if (m.s === 'aim') { if (m.t < 0) { m.s = 'idle'; m.t = 2.1; const q = m.g; m.c = { x0: m.x + m.d * 18, y0: m.y - 26, x1: q.x + q.vx * 0.25, y1: q.y + q.vy * 0.25, t: 0, T: 0.8 }; } }
    const c = m.c; if (c) {
      c.t += dt; const u = c.t / c.T; c.x = c.x0 + (c.x1 - c.x0) * u; c.y = c.y0 + (c.y1 - c.y0) * u - Math.sin(Math.min(1, u) * 3.14) * 70 + (u > 1 ? (u - 1) * (u - 1) * 420 : 0); c.r = c.t * 9;
      if (c.back) { if (u >= 1) { m.c = null; m.s = 'dizzy'; Sfx.play('vfallCoco'); FX.hit(m.x, m.y - 24, { k: 0.8 }); FX.word('BONK!', m.x, m.y - 70, '#ffd447', 28); st.fruit += 5; st.bonk++; for (let i = 0; i < 5; i++) st.bits.push({ x: m.x, y: m.y - 20, vx: (Math.random() - 0.5) * 260, vy: -260 - Math.random() * 120, t: 0 }); } continue; }
      for (const q of st.q) if (u > 0.3 && u < 1.25 && Math.hypot(q.x - c.x, q.y - c.y) < 27) { if (vfallOn(q) && q.brace) { m.c = { x0: c.x, y0: c.y, x1: m.x, y1: m.y - 26, t: 0, T: 0.5, back: 1 }; Sfx.play('vfallCoco'); FX.hit(c.x, c.y, { k: 0.5 }); st.held++; } else if (q.safe <= 0 && vfallOn(q)) { vfallKnock(st, q, Math.sign(c.x1 - c.x0) * 130, -120, 'Bonk!'); m.c = null; } break; }
      if (m.c === c && u > 2) m.c = null;
    }
  }
}
/* Old Croak: he wakes, the water rises with him, and he is hungry. Hold on and his tongue snaps back in his face */
function vfallToad(st, dt) {
  const T1 = st.toad, Q = st.q, C = st.C, lowH = Math.min(...Q.map(q => vfallH(q.y))); T1.t += dt; T1.open = Math.max(0, T1.open - dt * 3);
  if (T1.s === 'sleep') { if (st.camp.camp === 4 && (lowH > 4752 || Math.max(...Q.map(q => vfallH(q.y))) > 4830)) { T1.s = 'wake'; T1.t = 0; Sfx.play('vfallCroak'); Sfx.play('vfallRumble'); fxShake(0.35); T1.open = 1; T1.x = 560; st.water = 4330; Cam.punch(0.05); } else return; }
  if (T1.s === 'gone' || T1.s === 'belly') return;
  if (T1.s !== 'fly') { const v = T1.s === 'wake' ? 150 : clamp(62 + (lowH - st.water - 200) * 0.9, 44, 240); if (!st.blast) st.water = Math.min(st.water + v * dt, 6480); T1.h = st.water + 8 + Math.sin(st.t * 2) * 6; T1.y = vfallY(T1.h); const mid = clamp((Q[0].x + Q[1].x) / 2, 500, 620); T1.x += (mid - T1.x) * dt * 1.2; }
  if (st.blast) return;
  if (T1.s === 'wake' && T1.t > 2.4) { T1.s = 'wait'; T1.t = 0; }
  const m = [T1.x, T1.y - 92]; if (T1.s === 'wait' && T1.t > 1.5) { const can = Q.filter(q => vfallOn(q)); if (can.length) { T1.g = can.length > 1 ? can[(T1.n = (T1.n || 0) + 1) % 2] : can[0]; T1.s = 'aim'; T1.t = 0; T1.ax = T1.g.x; T1.ay = T1.g.y; } }
  else if (T1.s === 'aim') { if (T1.t < 0.9) { T1.ax = T1.g.x; T1.ay = T1.g.y; } T1.open = Math.min(1, T1.t * 1.4); if (T1.t > 1.12) { T1.s = 'lick'; T1.t = 0; Sfx.play('vfallLick'); } }
  else if (T1.s === 'lick') {
    T1.open = 1; T1.u = clamp(T1.t / 0.13, 0, 1); if (T1.u >= 1 && !T1.hit) { T1.hit = 1; const q = T1.g; if (Math.hypot(q.x - T1.ax, q.y - T1.ay) < 40 && vfallOn(q)) { if (q.brace) { T1.s = 'held'; T1.t = 0; st.held++; q.safe = 1.4; Sfx.play('vfallYank'); } else { const [dx, dy] = [m[0] - q.x, m[1] - q.y], d = Math.hypot(dx, dy); vfallKnock(st, q, dx / d * 170, 240, 'Slurp!'); } } else { FX.ring(T1.ax, T1.ay, 26, '#ff9fc0', 4, 0.25); st.held++; } }
    if (T1.t > 0.42) { T1.s = 'wait'; T1.t = 0; T1.hit = 0; }
  } else if (T1.s === 'held') { T1.open = 1; T1.ax = T1.g.x; T1.ay = T1.g.y; if (T1.t > 0.5 || !vfallOn(T1.g)) { T1.s = 'ouch'; T1.t = 0; T1.hit = 0; Sfx.play('vfallBoing'); FX.word('BOING!', T1.x, T1.y - 170, '#ffd447', 30); FX.hit(T1.x, T1.y - 100, { k: 0.8 }); st.water -= 60; st.fruit += 3; for (let i = 0; i < 3; i++) st.bits.push({ x: T1.x, y: T1.y - 110, vx: (Math.random() - 0.5) * 260, vy: -300, t: 0 }); } }
  else if (T1.s === 'ouch' && T1.t > 1.5) { T1.s = 'wait'; T1.t = 0; }
  // caught by the water: gulp, and spat back up
  for (const q of Q) if (q.s !== 'fly' && vfallH(q.y) < st.water + 10) { st.falls++; vfallSpill(st, 3, q.x, q.y); FX.splash(q.x, q.y, 2, '#cfeff0'); Sfx.play('vfallGulp'); FX.word('Gulp!', T1.x, T1.y - 190, '#ffffff', 26); T1.open = 0; vfallThrow(q, 0, 0, 0.65, 'gulp', () => { const o = Q[1 - q.k], S0 = C.P.filter(p => (p.k === 'vine' || p.k === 'dry') && !p.off && vfallH(p.y0) > st.water + 230 && p.h0 > 4700).sort((a, b) => (vfallOn(o) ? Math.abs(a.y0 - o.y) - Math.abs(b.y0 - o.y) : b.y0 - a.y0))[0]; q.x = T1.x; q.y = T1.y - 90; T1.open = 1; Sfx.play('vfallSpit'); FX.splash(T1.x, T1.y - 100, 1.4, '#d9f7ff'); FX.word('PTOO!', T1.x, T1.y - 180, '#ffd447', 26); const y = Math.min(S0.y1 - 30, Math.max(S0.y0 + 40, vfallOn(o) ? o.y : S0.y1 - 60)); vfallThrow(q, (S0.x0 + S0.x1) / 2, y, 0.55, 'spit'); }); }
}
/* the water finds the way out */
function vfallBlast(st) { st.blast = 0.001; st.surge.s = 'idle'; Sfx.play('vfallBlast'); fxShake(0.7); Cam.punch(0.08); FX.word('WHOOOOSH!', 575, vfallY(6700), '#ffffff', 34); st.z = 5; for (const q of st.q) { q.p = q.l = null; q.brace = false; q.s = 'fly'; q.f = { how: 'none', t: 0, T: 99, x0: q.x }; q.bx = q.x; q.by = q.y; } st.toad.s = 'fly'; st.toad.t = 0; }
function vfallTop(st, dt) {
  const Q = st.q, T1 = st.toad; st.blast += dt; const b = st.blast, T2 = 2.3, top = 8290, x0 = 575, e = u => 1 - Math.pow(1 - u, 2.1);
  if (b < 0.5) st.water = Math.min(6560, st.water + 600 * dt);
  for (const q of Q) if (q.s === 'fly' && q.f.how === 'none') { const u = clamp((b - 0.15 - q.k * 0.06) / T2, 0, 1), y1 = vfallY(top - q.k * 40), inp = G.players[q.k].input; q.f.x0 += ((inp.right ? 1 : 0) - (inp.left ? 1 : 0)) * 110 * dt; const gx = x0 + (q.k ? 34 : -34) + Math.sin(b * 5 + q.k * 2) * 10, x = q.bx + (gx - q.bx) * clamp(u * 7, 0, 1) + (u > 0.35 ? (q.f.x0 - q.bx) * 0.7 : 0), y = q.by + (y1 - q.by) * e(u); q.vy = (y - q.y) / dt; q.x = x; q.y = y; q.rot = u < 0.9 ? b * 7 * (q.k ? -1 : 1) : 0; if (u >= 1) { q.s = 'glide'; q.at = 0; q.rot = 0; q.vx = (q.k ? 1 : -1) * 60; q.vy = 0; Sfx.play('vfallLeap', vfallP(q.k)); FX.leaves(q.x, q.y - 40, 8); if (!st.flapSaid) { st.flapSaid = 1; HUD.chapter('Above the Clouds', 'Steer the leaf to the fruit'); } } }
  // the toad comes up too, and lands first
  if (T1.s === 'fly') { T1.t += dt; const u = clamp((b - 0.05) / (T2 + 1.5), 0, 1), X1 = 560; T1.open = 1; if (u < 0.55) { const w = e(u / 0.55); T1.h = 6480 + (8030 - 6480) * w; T1.x += (x0 - T1.x) * dt * 5; } else { const w = (u - 0.55) / 0.45; T1.h = 8030 - (8030 - 7300) * w * w; T1.x += (X1 - T1.x) * dt * 3; } T1.y = vfallY(T1.h); T1.rot = u * 9.42; if (u >= 1) { T1.s = 'belly'; T1.t = 0; T1.x = X1; T1.rot = 0; T1.sq = 1; Sfx.play('vfallCrash'); Sfx.play('vfallBoing'); fxShake(0.4); FX.dust(X1, vfallY(7300), 0, 16, 'rgba(255,240,220,0.8)'); } }
  if (T1.s === 'belly') { T1.t += dt; T1.sq = Math.max(0, (T1.sq || 0) - dt * 2.4); const top1 = vfallY(7300) - 88; for (const q of Q) if ((q.s === 'air' || q.s === 'glide' || q.s === 'stand') && Math.abs(q.x - T1.x) < 92 && q.y + VFALL.foot > top1 && q.y < vfallY(7300) && (q.vy >= 0)) { q.s = 'air'; q.l = null; q.at = 0; q.vy = -900; q.y = top1 - VFALL.foot - 1; T1.sq = 1; Sfx.play('vfallBoing'); FX.ring(q.x, top1, 60, '#fff0a0', 5, 0.3); } else if (q.s === 'glide' && vfallH(q.y) < 7345) q.s = 'air'; }
  // the sun gong
  const g = st.gong; g.sw = Math.max(0, g.sw - dt); for (const q of Q) if (!g.hit[q.k] && q.s === 'air' && st.toad.s === 'belly' && Math.hypot(q.x - 800, q.y - vfallY(7300 + 250)) < 76) { g.hit[q.k] = 1; g.sw = 1.6; Sfx.play('vfallGong', g.hit[0] && g.hit[1] ? 1 : 0); fxShake(0.25); FX.hit(800, vfallY(7550), { k: 1.1 }); FX.ring(800, vfallY(7550), 150, PCOL[q.k], 10, 0.5); FX.word('GONNNG!', 800, vfallY(7660), PCOL[q.k], 30); q.vx = -q.vx * 0.4; if (g.hit[0] && g.hit[1]) { st.won = 0.001; Sfx.play('win'); } }
  if (st.won) { st.won += dt; if ((st.fw -= dt) < 0) { st.fw = 0.3; const x = 780 + (Math.random() - 0.5) * 760, y = vfallY(7560) - Math.random() * 190, c = ['#ffd447', '#ff8f6a', '#7fe0c8', '#ff9fd0'][Math.floor(Math.random() * 4)]; FX.ring(x, y, 80, c, 5, 0.5); FX.sparks(x, y, 20, c, null, 0, 320); FX.leaves(x, y, 6, ['#ff9fd0', '#ffd447', '#ffffff']); Sfx.play('pop'); } for (const q of Q) if (q.s === 'stand' || q.s === 'air') { q.x += (800 + (q.k ? 38 : -38) - q.x) * Math.min(1, dt * 5); q.face = q.k ? -1 : 1; } for (const q of Q) if (q.s === 'stand' && st.won > 0.9 && st.won < 2.6 && q.at > 0.12 + q.k * 0.1) { q.s = 'air'; q.vy = -430; q.at = 0; } if (st.won > 3.1 && !st.over) { st.over = 1; levelClear(); } }
}
const vfallTopH = st => Math.max(vfallH(st.q[0].y), vfallH(st.q[1].y));
function vfallCam(st, snap) {
  const Q = st.q, z = st.z, ax = (Q[0].x + Q[1].x) / 2, ay = (Q[0].y + Q[1].y) / 2, dy = Math.abs(Q[0].y - Q[1].y), T1 = st.toad; let w = [900, 880, 980, 960, 930, 1080][z] + Math.max(0, dy - 200) * 0.8, cx = ax, cy = ay - 58;
  if (z === 0) { cx = ax + 130; if (vfallTopH(st) < 330) cy = Math.max(cy, vfallY(230)); } if (z === 1) cx = ax + 60; if (z === 2) { cx = ax * 0.5 + 745 * 0.5; cy = ay - 70; } if (z === 3) cx = ax * 0.7 + 850 * 0.3; if (z === 4) { cx = 556; cy = ay + (T1.s === 'wake' ? 90 : 54); } if (z === 5) { w = st.land[0] && st.land[1] || st.won ? 960 : 1180; if (Q.some(q => q.s === 'fly')) { w = 1100; cy = ay - 60; } else cy = Math.min(ay + 40, vfallY(7300) - 200); cx = st.land[0] && st.land[1] ? 720 : ax; }
  const k = snap ? 1 : 0.03; st.cw = snap ? w : st.cw + (w - st.cw) * 0.02; st.cx = snap ? cx : st.cx + (cx - st.cx) * k; const ky = snap ? 1 : z === 5 && Q.some(q => q.s === 'fly') ? 0.09 : 0.045; st.cy = snap ? cy : st.cy + (cy - st.cy) * ky; const h = st.cw * H / W; let x = clamp(st.cx - st.cw / 2, 0, VFALL.W - st.cw), y = Math.min(st.cy - h / 2, VFALL.H + 60 - h);
  Cam.show(x, y, st.cw, h, 0.4); if (snap || 1) { const t = Cam.want(); Cam.cx = t.cx; Cam.cy = t.cy; Cam._z = t.z; if (snap) Cam.place(); }
}

/* ---------- pictures ---------- */
// the rock's colours by height: [height, stone, moss, rim]
const VFALL_PAL = [[0, '#8a8c5c', '#79bb4a', '#e6f0a8'], [1100, '#b98d56', '#96c04a', '#ffeeb0'], [2300, '#97987a', '#68ba74', '#e8f6d0'], [3450, '#5c8282', '#4aa58c', '#d6fff4'], [3800, '#2c4c5a', '#2f8a82', '#8ff0e0'], [6400, '#33465c', '#3a8580', '#a0e6ff'], [6750, '#8a6052', '#9aa848', '#ffd9a0'], [7300, '#b07a50', '#c2b04a', '#ffeab8']];
function vfallPal(h, k) { let i = 1; while (i < VFALL_PAL.length - 1 && VFALL_PAL[i][0] < h) i++; const a = VFALL_PAL[i - 1], b = VFALL_PAL[i]; return Brush.mix(a[k], b[k], clamp((h - a[0]) / (b[0] - a[0]), 0, 1)); }
const VFALL_LOOKS = {
  out: { dayCol: '#fffaf0', sun: [760, 90], sunCol: '#fff4c8', rays: 0.42, mist: 0.05, mistCol: '#dff6f4', shadowTint: '#1a4a4a', vignette: 0.16, deep: 0.04, shadow: 0.3 },
  cave: { day: 0.76, dayCol: '#c4f0ee', rays: 0, mist: 0.16, mistCol: '#4fb8b0', shadowTint: '#04202a', vignette: 0.36, bloom: 0.34, deep: 0.14 },
  flood: { day: 0.76, dayCol: '#c8e2ff', rays: 0, mist: 0.2, mistCol: '#58b0c8', shadowTint: '#081a34', vignette: 0.38, bloom: 0.34, deep: 0.14 },
  top: { dayCol: '#ffeedd', sun: [250, 170], sunCol: '#ffd9a0', rays: 0.5, mist: 0.03, mistCol: '#ffd0b0', shadowTint: '#4a2a50', vignette: 0.14, deep: 0.05 },
};
const VFALL_ART = {
  // one piece of the cliff, N px square, its top left corner at X0, Y0 of the level
  rock(X0, Y0, N) {
    return c => {
      const hm = vfallH(Y0 + N / 2), base = vfallPal(hm, 1), rnd = (a, b, s) => ((hash(a * 7 + s, b * 13 + s * 3) >>> 0) % 1000) / 1000, edge = d => { const L = []; for (let y = Y0 - 40; y <= Y0 + N + 40; y += 8) { const h = vfallH(y); L.push([d < 0 ? vfallL(h) : vfallR(h), y]); } return L; };
      c.translate(-X0, -Y0); c.lineJoin = 'round';
      for (const d of [-1, 1]) {
        const E = edge(d), far = d < 0 ? -80 : VFALL.W + 80, lo = Math.min(...E.map(q => q[0])), hi = Math.max(...E.map(q => q[0])); if (d < 0 ? X0 > hi + 30 : X0 + N < lo - 30) continue;
        const top = vfallY(7300), path = () => { c.beginPath(); c.moveTo(far, Math.max(top, Y0 - 40)); for (const [x, y] of E) if (y >= top) c.lineTo(x, y); c.lineTo(far, Y0 + N + 40); c.closePath(); };
        c.save(); path(); const g = c.createLinearGradient(0, Y0, 0, Y0 + N); g.addColorStop(0, vfallPal(vfallH(Y0), 1)); g.addColorStop(1, vfallPal(vfallH(Y0 + N), 1)); c.fillStyle = g; c.fill(); c.clip();
        // big blocks, each lit from the upper left
        const cw = 96, ch = 62, P = (i, j) => [i * cw + (j & 1) * cw * 0.5 + (rnd(i, j, 1) - 0.5) * 46, j * ch + (rnd(i, j, 2) - 0.5) * 30], i0 = Math.floor(X0 / cw) - 2, i1 = Math.ceil((X0 + N) / cw) + 1, j0 = Math.floor(Y0 / ch) - 1, j1 = Math.ceil((Y0 + N) / ch) + 1;
        for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
          const A = P(i, j), B = P(i + 1, j), C2 = P(i + 1 - (j & 1 ? 0 : 1) + (j & 1), j + 1), D = P(i - (j & 1 ? 0 : 1) + (j & 1), j + 1), q = rnd(i, j, 3), col = vfallPal(vfallH(A[1]), 1), k = 0.55 + rnd(i, j, 4) * 0.45;
          const mx = (A[0] + B[0]) / 2, my = (A[1] + D[1]) / 2, gg = c.createLinearGradient(mx, my - 34, mx + 14, my + 36); gg.addColorStop(0, Brush.lite(col, 0.06 + q * 0.2)); gg.addColorStop(1, Brush.dark(col, 0.14 + q * 0.16)); const poly = s => { c.beginPath(); c.moveTo(A[0] + s, A[1] + s); c.quadraticCurveTo(mx, A[1] - 6 + s, B[0] - s, B[1] + s); c.quadraticCurveTo(B[0] + 5 - s, my, C2[0] - s, C2[1] - s); c.quadraticCurveTo(mx, D[1] + 5 - s, D[0] + s, D[1] - s); c.quadraticCurveTo(A[0] - 5 + s, my, A[0] + s, A[1] + s); };
          poly(0); c.fillStyle = Brush.dark(col, 0.52); c.fill(); poly(2.6); c.fillStyle = gg; c.fill();
          c.strokeStyle = Brush.a(Brush.lite(col, 0.55), 0.5 * k); c.lineWidth = 2.2; c.beginPath(); c.moveTo(D[0] + 4, D[1] - 8); c.quadraticCurveTo(A[0], my, A[0] + 5, A[1] + 5); c.quadraticCurveTo(mx, A[1] - 2, B[0] - 8, B[1] + 5); c.stroke();
          // cracks and chips
          c.strokeStyle = Brush.a(Brush.dark(col, 0.6), 0.4); c.lineWidth = 1.5; for (let n = 0; n < 2; n++) { const x = A[0] + 14 + rnd(i, j, 5 + n) * 66, y = A[1] + 12 + rnd(i, j, 7 + n) * 26; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 8 * (rnd(i, j, 9 + n) - 0.5), y + 9); c.lineTo(x + 16 * (rnd(i, j, 11 + n) - 0.3), y + 20); c.stroke(); }
          c.fillStyle = Brush.a(Brush.lite(col, 0.4), 0.3); for (let n = 0; n < 5; n++) c.fillRect(A[0] + 8 + rnd(i, j, 20 + n) * 76, A[1] + 8 + rnd(i, j, 30 + n) * 44, 2 + n % 3, 2);
        }
        // slow light and dark over the whole wall, then what grows on its shelves
        for (let j = Math.floor(Y0 / 230) - 1; j <= Math.ceil((Y0 + N) / 230); j++) for (let i = Math.floor(X0 / 260) - 1; i <= Math.ceil((X0 + N) / 260); i++) { const q = rnd(i, j, 41), x = i * 260 + rnd(i, j, 42) * 200, y = j * 230 + rnd(i, j, 43) * 180, r = 110 + q * 120, gg = c.createRadialGradient(x, y, 5, x, y, r), dk = q < 0.55; gg.addColorStop(0, dk ? 'rgba(10,24,30,0.34)' : 'rgba(255,244,200,0.2)'); gg.addColorStop(1, dk ? 'rgba(10,24,30,0)' : 'rgba(255,244,200,0)'); c.fillStyle = gg; c.fillRect(x - r, y - r, r * 2, r * 2); }
        for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
          const q = rnd(i, j, 50), A = P(i, j), B = P(i + 1, j), h = vfallH(A[1]), ms = vfallPal(h, 2), dim = h > 3700 && h < 6600; if (q > (dim ? 0.3 : 0.4)) continue; const len = 0.45 + rnd(i, j, 55) * 0.6, off = rnd(i, j, 56) * 0.3;
          for (let n = 0; n < 11; n++) { const u = n / 10, v = off + u * len, x = A[0] + (B[0] - A[0]) * v, y = A[1] + (B[1] - A[1]) * v + (rnd(i + n, j, 51) - 0.5) * 7, r = (3 + rnd(i, j + n, 52) * 10) * (0.3 + 0.9 * Math.sin(u * 3.14)); if (r > 6 && n % 3 === 1) for (let k = -1; k < 2; k++) Brush.leaf(c, x, y + r * 0.5, 9 + r * 0.9, 1.57 + k * 0.5, k ? Brush.dark(ms, 0.2) : ms); c.fillStyle = Brush.dark(ms, 0.4); Brush.clump(c, x, y + 4, r * 1.1, 7); c.fill(); c.fillStyle = ms; Brush.clump(c, x, y, r, 7); c.fill(); c.fillStyle = Brush.a(Brush.lite(ms, 0.45), 0.7); Brush.clump(c, x - 1, y - 2, r * 0.5, 6); c.fill(); }
          if (q < 0.16) Brush.fern(c, A[0] + 40, A[1] + 2, 34 + q * 120, { leaf: Brush.dark(ms, 0.1) }, i * 3 + j); else if (q < 0.27 && !dim) { for (let n = 0; n < 5; n++) { const x = A[0] + 18 + n * 14, y = A[1] - 7 - (n & 1) * 5; c.fillStyle = ['#ff7f9c', '#ffd447', '#ffffff', '#ff9a5a', '#c89aff'][(i + j) % 5 >>> 0] || '#ffffff'; for (let a = 0; a < 5; a++) { circleOn(c, x + Math.cos(a * 1.257) * 3.4, y + Math.sin(a * 1.257) * 3.4, 2.6); c.fill(); } c.fillStyle = '#fff3b0'; circleOn(c, x, y, 2); c.fill(); } }
          else if (q < 0.4) JK.vine(c, A[0] + 30, A[1], A[0] + 34 + rnd(i, j, 53) * 10, A[1] + 50 + rnd(i, j, 54) * 110, 0, (i * 5 + j) & 63, Brush.dark(ms, 0.12)); else if (dim) { const x = A[0] + 40, y = A[1]; Brush.mushroom(c, x, y, 26, { cap: '#4fd8c8' }, i + j); }
        }
        // old carvings here and there
        for (const [x, hh, w, sd] of [[250, 770, 130, 1], [1290, 2700, 170, 2], [95, 2080, 100, 3], [1310, 3180, 120, 4], [1330, 6950, 150, 5], [160, 6980, 140, 0]]) { const y = vfallY(hh); if (Math.abs(x - X0 - N / 2) < N && Math.abs(y - Y0 - N / 2) < N) { c.save(); c.translate(x, y); c.globalAlpha = 0.93; JK.idolHead(c, w, vfallPal(hh, 1), { seed: sd, jade: '#58b89a' }); c.restore(); } }
        // it turns away into shade at its edge
        for (const [w, a] of [[74, 0.16], [46, 0.16], [22, 0.2]]) { c.strokeStyle = `rgba(8,22,30,${a})`; c.lineWidth = w; c.beginPath(); for (const [x, y] of E) c.lineTo(x, y); c.stroke(); }
        c.strokeStyle = vfallPal(hm, 3); c.globalAlpha = 0.85; c.lineWidth = 7; c.beginPath(); for (const [x, y] of E) if (y >= top) c.lineTo(x, y); c.stroke(); c.globalAlpha = 1; c.restore();
        // leaves over the edge
        for (let j = Math.floor(Y0 / 22) - 2; j <= (Y0 + N) / 22 + 2; j++) { const y = j * 22 + rnd(j, d, 60) * 10, h = vfallH(y), q = rnd(j, d + 3, 61); if (h > 7290) continue; const x = d < 0 ? vfallL(h) : vfallR(h), ms = vfallPal(h, 2), dim = h > 3700 && h < 6600; if (q < (dim ? 0.24 : 0.5)) { c.fillStyle = Brush.dark(ms, 0.38); Brush.clump(c, x, y + 4, 12 + q * 12, 8); c.fill(); c.fillStyle = ms; Brush.clump(c, x - d, y, 10 + q * 11, 8); c.fill(); c.fillStyle = Brush.a(Brush.lite(ms, 0.4), 0.6); Brush.clump(c, x - d * 3, y - 4, 6 + q * 4, 7); c.fill(); if (q < 0.12) Brush.fern(c, x, y, 40, { leaf: ms }, j & 63); if (q > 0.38) JK.vine(c, x - d * -4, y, x - d * -8, y + 60 + q * 60, 0, j & 63, Brush.dark(ms, 0.08)); } }
        // the summit's meadow
        if (Y0 < top + 40 && Y0 + N > top - 60) { const a = d < 0 ? -80 : vfallR(7300), e = d < 0 ? vfallL(7300) : far; Brush.grass(c, a, e, () => top + 6, 17, ['#6f8a3c', '#9ab848', '#d6cf62'], 5); Brush.flowers(c, a, e, () => top + 3, ['#ff8f6a', '#ffd447', '#ffffff', '#ff9fd0'], 7, 24); }
      }
    };
  },
  // a mat of creepers, w by h, from 0, 0. dry: old and brown
  vine(w, h, seed, dry) {
    return c => {
      const R = Brush.rng(seed + 5), a = dry ? ['#6b4a22', '#a87c38', '#d9b45a'] : ['#2c5a2c', '#4f8f3c', '#8fd058'], lf = dry ? ['#b8902f', '#d9b648', '#8f6a2c', '#e6cf7a'] : ['#3f9a3c', '#62b944', '#2f7f3c', '#9bdc58'], n = Math.max(3, Math.round(w / 26)), xs = [];
      c.lineCap = 'round'; for (const [k, a2] of [[26, 0.05], [20, 0.06], [14, 0.07], [8, 0.08], [2, 0.08], [-6, 0.08]]) { c.fillStyle = `rgba(6,24,18,${a2})`; rrOn(c, 4 - k, 8 - k, w - 4 + k * 2, h - 18 + k * 2, 22 + k * 0.5); c.fill(); }
      for (let i = 0; i < n; i++) xs.push([8 + i * (w - 16) / (n - 1), R(0, 6)]); const X = (q, y) => q[0] + Math.sin(y * 0.028 + q[1]) * 6;
      for (let y = 20; y < h - 10; y += R(24, 36)) for (let i = 0; i < n - 1; i++) { const y1 = y + R(-9, 9), y2 = y + R(-9, 9); for (const [lw, col] of [[7, a[0]], [4, a[1]]]) { c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); c.moveTo(X(xs[i], y1), y1); c.quadraticCurveTo((xs[i][0] + xs[i + 1][0]) / 2, (y1 + y2) / 2 + 9, X(xs[i + 1], y2), y2); c.stroke(); } }
      for (const q of xs) for (const [lw, col, dx] of [[11, a[0], 0], [7, a[1], -0.6], [2.2, a[2], -2]]) { c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); const e = h - R(0, 24); for (let y = -8; y <= e; y += 8) c.lineTo(X(q, y) + dx, y); c.stroke(); }
      for (let i = 0; i < h * w / (dry ? 420 : 210); i++) { const x = R(-2, w + 2), y = R(-4, h), k = Math.abs(x / w - 0.5) * 2; if (R() > 0.35 + k * 0.7) continue; Brush.leaf(c, x, y, R(11, 19), R(0.6, 2.6), R.pick(lf), 'rgba(255,255,230,0.35)'); }
      if (!dry) for (let i = 0; i < h / 80; i++) { const x = R(6, w - 6), y = R(8, h - 8); c.fillStyle = R.pick(['#ffffff', '#ffb0d0', '#ffe27a']); for (let k = 0; k < 5; k++) { circleOn(c, x + Math.cos(k * 1.257) * 4, y + Math.sin(k * 1.257) * 4, 3.2); c.fill(); } c.fillStyle = '#ffb02e'; circleOn(c, x, y, 2.2); c.fill(); }
    };
  },
  // a mossy trunk that comes down the falls; 0, 0 = its middle, 132 long
  log(c) { const g = c.createLinearGradient(0, -22, 0, 22); g.addColorStop(0, '#b8834e'); g.addColorStop(0.5, '#8a5a34'); g.addColorStop(1, '#4a2f22'); c.fillStyle = '#2f1d18'; rrOn(c, -70, -23, 140, 46, 20); c.fill(); c.fillStyle = g; rrOn(c, -67, -20, 134, 40, 18); c.fill(); c.strokeStyle = 'rgba(50,28,20,0.5)'; c.lineWidth = 2; for (let i = 0; i < 9; i++) { c.beginPath(); c.moveTo(-54 + i * 11, -13 + (i * 7) % 24); c.lineTo(-30 + i * 11, -12 + (i * 7) % 24); c.stroke(); } c.fillStyle = '#e0b67c'; c.beginPath(); c.ellipse(60, 0, 9, 19, 0, 0, 6.3); c.fill(); c.strokeStyle = '#a87444'; for (const k of [0.7, 0.4]) { c.beginPath(); c.ellipse(60, 0, 9 * k, 19 * k, 0, 0, 6.3); c.stroke(); } const R = Brush.rng(3); for (let i = 0; i < 22; i++) { c.fillStyle = R.pick(['#5fae44', '#86cf50', '#3f8f3f']); Brush.clump(c, R(-62, 46), -19 + R(-3, 5), R(5, 10), 7); c.fill(); } for (const x of [-44, -12, 22]) { for (const [lw, col] of [[9, '#2c5a2c'], [5.4, '#5fa544']]) { c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); c.ellipse(x, 0, 6, 23, 0, 0, 6.3); c.stroke(); } Brush.leaf(c, x + 3, -20, 15, -0.7, '#8fd058'); Brush.leaf(c, x - 3, 16, 14, 2, '#62b944'); } },
  pad(c) { Brush.boards(c, -36, -22, 72, 44, '#a87444', 3, { row: 15, nails: 1 }); c.strokeStyle = '#4a2f22'; c.lineWidth = 3; rrOn(c, -36, -22, 72, 44, 5); c.stroke(); for (const x of [-24, 0, 24]) { for (const [lw, col] of [[8, '#2c5a2c'], [5, '#5fa544']]) { c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); c.moveTo(x, -24); c.quadraticCurveTo(x + 4, 0, x, 24); c.stroke(); } Brush.leaf(c, x, -14, 14, 0.6, '#8fd058'); Brush.leaf(c, x, 8, 13, 2.4, '#62b944'); } },
  wheel(c) { c.lineCap = 'round'; for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; for (const [lw, col] of [[17, '#3a2620'], [12, '#8a5c38'], [3, '#c99a62']]) { c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); c.moveTo(0, lw < 5 ? -3 : 0); c.lineTo(Math.cos(a) * 128, Math.sin(a) * 128); c.stroke(); } } for (const r of [128, 74]) for (const [lw, col] of [[18, '#3a2620'], [12.5, '#96653e'], [3, '#d6a86c']]) { c.strokeStyle = col; c.lineWidth = lw; circleOn(c, 0, 0, r + (lw < 5 ? 3 : 0)); c.stroke(); } const R = Brush.rng(4); for (let i = 0; i < 26; i++) { const a = R(0, 6.28); c.fillStyle = R.pick(['#3f8f4c', '#5fae54', '#2f7a50']); Brush.clump(c, Math.cos(a) * 130, Math.sin(a) * 130, R(5, 10), 7); c.fill(); } c.fillStyle = '#3a2620'; circleOn(c, 0, 0, 26); c.fill(); c.fillStyle = '#c9a24c'; circleOn(c, 0, 0, 20); c.fill(); c.fillStyle = '#8a6a2c'; JK.glyph(c, 0, 0, 0, 14, '#6b4a1c'); },
  // a ledge w wide, its top at 0
  ledge(w, h, camp) {
    return c => {
      const st = vfallPal(h, 1), ms = vfallPal(h, 2), R = Brush.rng(w + 3), B = []; for (let x = 0; x <= w; x += 26) B.push([x, 44 + Math.sin(x / w * 3.14) * 42 + R(-9, 9)]); const path = () => { c.beginPath(); c.moveTo(-6, 2); c.lineTo(w + 6, 2); for (let i = B.length - 1; i >= 0; i--) c.lineTo(B[i][0], B[i][1]); c.closePath(); };
      path(); c.fillStyle = Brush.dark(st, 0.6); c.lineWidth = 7; c.strokeStyle = Brush.dark(st, 0.66); c.stroke(); c.fill(); c.save(); path(); c.clip(); Brush.stones(c, -8, 0, w + 16, 110, Brush.lite(st, 0.12), w, { row: 27, moss: 0.5 }); const g = c.createLinearGradient(0, 10, 0, 96); g.addColorStop(0, 'rgba(8,20,26,0)'); g.addColorStop(1, 'rgba(8,20,26,0.62)'); c.fillStyle = g; c.fillRect(-10, 0, w + 20, 120); c.restore();
      for (let x = -4; x < w + 4; x += 11) { c.fillStyle = Brush.dark(ms, 0.36); Brush.clump(c, x, 8 + R(0, 7), R(9, 14), 8); c.fill(); } for (let x = -4; x < w + 4; x += 9) { c.fillStyle = R() < 0.4 ? Brush.lite(ms, 0.14) : ms; Brush.clump(c, x, 5 + R(-1, 4), R(7, 11), 8); c.fill(); } Brush.grass(c, -4, w + 4, () => 4, 11, [Brush.dark(ms, 0.24), ms, Brush.lite(ms, 0.35)], 3);
      for (let i = 0; i < w / 60; i++) { const x = R(8, w - 8); JK.vine(c, x, 14, x + R(-6, 6), 60 + R(10, 70), 0, i, Brush.dark(ms, 0.1)); } for (let i = 0; i < w / 90; i++) Brush.fern(c, R(4, w - 4), 4, R(26, 40), { leaf: Brush.lite(ms, 0.06) }, i);
      if (camp) { for (const x of [24, w - 24]) Brush.beam(c, x, 6, x, -30, 8, '#b98a4c', x); Brush.beam(c, 14, -24, w * 0.3, -21, 6, '#c99a5a', 4); }
    };
  },
  // a totem that lights when the pair gets to a camp
  totem(c) { for (const [y, w, col, g] of [[0, 34, '#8a5a3c', 3], [-34, 38, '#a86a40', 0], [-70, 34, '#8f6040', 5]]) { c.fillStyle = Brush.dark(col, 0.6); rrOn(c, -w / 2 - 2, y - 36, w + 4, 38, 7); c.fill(); const q = c.createLinearGradient(-w / 2, 0, w / 2, 0); q.addColorStop(0, Brush.dark(col, 0.25)); q.addColorStop(0.65, Brush.lite(col, 0.18)); q.addColorStop(1, col); c.fillStyle = q; rrOn(c, -w / 2, y - 34, w, 34, 6); c.fill(); JK.glyph(c, g, 0, y - 17, 11, '#ffe2a0'); } c.fillStyle = '#4fb79a'; c.beginPath(); c.moveTo(-26, -106); c.lineTo(0, -128); c.lineTo(26, -106); c.closePath(); c.fill(); },
  // rocks the water breaks on; 0, 0 = the top middle
  nose(w, h) {
    return c => {
      const R = Brush.rng(Math.round(w * 3 + h)), n = 7, L = [], Q = []; for (let i = 0; i <= n; i++) { const u = i / n, k = w * 0.5 * (1.04 - 0.72 * u * u) * R(0.88, 1.08); L.push([-k + R(-4, 4) + u * w * 0.06, 6 + u * h]); Q.push([k + R(-4, 4) + u * w * 0.06, 6 + u * h]); }
      const path = () => { c.beginPath(); c.moveTo(L[0][0] + 12, -8); c.lineTo(0, -15); c.lineTo(Q[0][0] - 14, -7); for (const q of Q) c.lineTo(q[0], q[1]); for (const q of L.slice().reverse()) c.lineTo(q[0], q[1]); c.closePath(); }; c.lineJoin = 'round'; path(); c.lineWidth = 7; c.strokeStyle = '#1f3f46'; c.stroke(); c.save(); path(); c.clip(); c.fillStyle = '#4f7476'; c.fillRect(-w, -30, w * 2, h + 60);
      // facets: three columns of slanting faces, light on the left
      const M = L.map((q, i) => [q[0] + (Q[i][0] - q[0]) * R(0.26, 0.4), q[1] + R(-9, 9)]), N = L.map((q, i) => [q[0] + (Q[i][0] - q[0]) * R(0.62, 0.78), q[1] + R(-9, 9)]), F = (A, B, i, col) => { c.beginPath(); c.moveTo(...A[i]); c.lineTo(...B[i]); c.lineTo(...B[i + 1]); c.lineTo(...A[i + 1]); c.closePath(); c.fillStyle = col; c.fill(); c.strokeStyle = 'rgba(20,50,58,0.55)'; c.lineWidth = 2; c.stroke(); };
      for (let i = 0; i < n; i++) { const k = i / n; F(L, M, i, Brush.dark(R.pick(['#a8c4bc', '#9ab8b2', '#b4ccbe']), k * 0.4)); F(M, N, i, Brush.dark(R.pick(['#7f9f9a', '#74958f', '#88a69c']), k * 0.45)); F(N, Q, i, Brush.dark(R.pick(['#55787a', '#4b6e72', '#5c7f7e']), k * 0.5)); c.strokeStyle = 'rgba(240,255,250,0.5)'; c.lineWidth = 2; c.beginPath(); c.moveTo(L[i][0] + 3, L[i][1] + 3); c.lineTo(M[i][0], M[i][1] + 3); c.stroke(); }
      for (let i = 0; i < w * h / 900; i++) { c.fillStyle = R.pick(['rgba(110,180,100,0.8)', 'rgba(80,150,96,0.8)', 'rgba(160,210,120,0.7)']); Brush.clump(c, R(-w / 2, w / 2), R(0, h) * R(0, 1), R(2, 6), 6); c.fill(); } c.restore();
      for (let i = 0; i < 16; i++) { c.fillStyle = ['#4f9f58', '#7cc95a', '#3a8050'][i % 3]; Brush.clump(c, -w * 0.44 + i * w * 0.059, -3 - Math.sin(i / 15 * 3.14) * 9, 7 + (i * 7) % 6, 7); c.fill(); }
    };
  },
  leafwing(c) { c.fillStyle = '#2c5a2c'; c.beginPath(); c.moveTo(-58, 8); c.quadraticCurveTo(-40, -36, 0, -40); c.quadraticCurveTo(40, -36, 58, 8); c.quadraticCurveTo(28, -8, 0, -4); c.quadraticCurveTo(-28, -8, -58, 8); c.fill(); const g = c.createLinearGradient(0, -40, 0, 8); g.addColorStop(0, '#b6ea62'); g.addColorStop(1, '#4fa044'); c.fillStyle = g; c.beginPath(); c.moveTo(-54, 5); c.quadraticCurveTo(-38, -33, 0, -37); c.quadraticCurveTo(38, -33, 54, 5); c.quadraticCurveTo(28, -11, 0, -7); c.quadraticCurveTo(-28, -11, -54, 5); c.fill(); c.strokeStyle = 'rgba(240,255,190,0.7)'; c.lineWidth = 2; for (const x of [-42, -24, 0, 24, 42]) { c.beginPath(); c.moveTo(0, -37); c.quadraticCurveTo(x * 0.7, -30, x, -6 + Math.abs(x) * 0.16); c.stroke(); } },
  // the sun gong: its frame, then the disc
  frame(c) { for (const x of [-92, 92]) { JK.column(c, x, -330, 4, 38, '#c98f5a', x + 200, { glow: '#ffe9a0', vine: 0.5 }); } c.fillStyle = '#5a3428'; rrOn(c, -128, -362, 256, 36, 8); c.fill(); c.fillStyle = '#d6995c'; rrOn(c, -124, -358, 248, 26, 6); c.fill(); for (let i = 0; i < 6; i++) JK.glyph(c, i, -95 + i * 38, -345, 9, '#7a4630'); for (const s of [-1, 1]) { c.strokeStyle = '#6b4a2c'; c.lineWidth = 4; c.beginPath(); c.moveTo(s * 34, -330); c.lineTo(s * 30, -296); c.stroke(); } },
  gong(c) { c.fillStyle = '#6b3f1c'; circleOn(c, 0, 0, 62); c.fill(); const g = c.createRadialGradient(-16, -18, 4, 0, 0, 60); g.addColorStop(0, '#fff3b0'); g.addColorStop(0.5, '#f2b83c'); g.addColorStop(1, '#b8741f'); c.fillStyle = g; circleOn(c, 0, 0, 58); c.fill(); c.strokeStyle = '#8a5418'; c.lineWidth = 3; circleOn(c, 0, 0, 46); c.stroke(); c.fillStyle = '#8a5418'; for (let i = 0; i < 16; i++) { const a = i * 0.3927; c.beginPath(); c.moveTo(Math.cos(a - 0.1) * 30, Math.sin(a - 0.1) * 30); c.lineTo(Math.cos(a) * 42, Math.sin(a) * 42); c.lineTo(Math.cos(a + 0.1) * 30, Math.sin(a + 0.1) * 30); c.fill(); } circleOn(c, 0, 0, 25); c.fill(); c.fillStyle = '#ffd860'; circleOn(c, 0, 0, 22); c.fill(); c.fillStyle = '#8a5418'; for (const s of [-1, 1]) { circleOn(c, s * 8, -4, 3); c.fill(); } c.strokeStyle = '#8a5418'; c.lineWidth = 2.6; c.beginPath(); c.arc(0, 3, 9, 0.3, 2.84); c.stroke(); },
};
// Old Croak: 0, 0 = the water line under his middle, about 330 wide. o: open 0..1, t, look [x, y], shut (asleep), belly (on his back)
function vfallToadArt(o, c = ctx) { // c: where to draw it (the preview has its own canvas)
  const t = o.t, br = Math.sin(t * (o.shut ? 1.6 : 3)) * 3, op = o.open, W2 = 150;
  const body = (k, col) => { c.fillStyle = col; c.beginPath(); c.moveTo(-W2 * k, 34); c.bezierCurveTo(-W2 * 1.24 * k, -36, -118 * k, -104 - br - op * 12, -62 * k, -112 - br - op * 26); c.quadraticCurveTo(0, -122 * k - br - op * 32, 62 * k, -112 - br - op * 26); c.bezierCurveTo(118 * k, -104 - br - op * 12, W2 * 1.24 * k, -36, W2 * k, 34); c.closePath(); c.fill(); };
  // feet, then the body
  for (const s of [-1, 1]) { c.fillStyle = '#1f4a3c'; c.beginPath(); c.ellipse(s * 128, 26, 52, 26, s * 0.2, 0, 6.3); c.fill(); c.fillStyle = '#4f9a5a'; c.beginPath(); c.ellipse(s * 127, 22, 47, 21, s * 0.2, 0, 6.3); c.fill(); }
  body(1.03, '#17362f'); const g = c.createLinearGradient(-60, -130, 40, 40); g.addColorStop(0, '#a4d45c'); g.addColorStop(0.45, '#5aa65c'); g.addColorStop(1, '#2f6f5c'); body(1, g);
  c.fillStyle = 'rgba(28,70,56,0.42)'; for (const [x, y, r] of [[-108, -30, 15], [-92, -62, 11], [104, -34, 16], [88, -68, 10], [-120, 2, 11], [122, 4, 12], [-30, -104, 9], [34, -106, 8]]) { circleOn(c, x, y - br, r); c.fill(); } c.fillStyle = 'rgba(214,246,140,0.6)'; for (const [x, y, r] of [[-111, -34, 6], [-95, -65, 4.5], [101, -39, 6.5], [85, -71, 4], [-33, -107, 4], [31, -109, 3.6]]) { circleOn(c, x, y - br, r); c.fill(); }
  // throat and mouth
  c.fillStyle = '#f2e6a8'; c.beginPath(); c.moveTo(-122, -16 + op * 20); c.quadraticCurveTo(0, 12 + op * 46, 122, -16 + op * 20); c.quadraticCurveTo(120, 34, 100, 36); c.lineTo(-100, 36); c.quadraticCurveTo(-120, 34, -122, -16 + op * 20); c.fill(); c.fillStyle = 'rgba(190,160,80,0.3)'; for (let i = 0; i < 3; i++) { c.beginPath(); c.ellipse(0, 14 + i * 9 + op * 18, 92 - i * 16, 3, 0, 0, 6.3); c.fill(); }
  if (op > 0.04) { c.fillStyle = '#3f1430'; c.beginPath(); c.moveTo(-126, -34); c.quadraticCurveTo(0, -64 - op * 34, 126, -34); c.quadraticCurveTo(110, -10 + op * 46, 0, -6 + op * 56); c.quadraticCurveTo(-110, -10 + op * 46, -126, -34); c.fill(); c.fillStyle = '#ff7fa8'; c.beginPath(); c.ellipse(0, -8 + op * 34, 66, 7 + op * 13, 0, 0, 6.3); c.fill(); c.fillStyle = 'rgba(255,220,235,0.6)'; c.beginPath(); c.ellipse(-16, -13 + op * 32, 28, 3 + op * 3, 0, 0, 6.3); c.fill(); }
  c.strokeStyle = '#17362f'; c.lineWidth = 6; c.lineCap = 'round'; c.beginPath(); c.moveTo(-128, -36); c.quadraticCurveTo(0, op > 0.04 ? -66 - op * 34 : -8, 128, -36); c.stroke(); for (const s of [-1, 1]) { c.beginPath(); c.arc(s * 130, -42, 9, 0, 6.3); c.fillStyle = '#3f8a56'; c.fill(); }
  c.fillStyle = '#17362f'; for (const s of [-1, 1]) { c.beginPath(); c.ellipse(s * 15, -74 - br - op * 28, 4, 3, 0, 0, 6.3); c.fill(); }
  // eyes on top
  for (const s of [-1, 1]) { const x = s * 66, y = -122 - br - op * 24; c.fillStyle = '#17362f'; circleOn(c, x, y, 34); c.fill(); c.fillStyle = '#6cb85c'; circleOn(c, x, y, 30.5); c.fill(); if (o.shut) { c.fillStyle = '#4f9a50'; circleOn(c, x, y, 26); c.fill(); c.strokeStyle = '#17362f'; c.lineWidth = 4; c.beginPath(); c.arc(x, y - 6, 19, 0.35, 2.8); c.stroke(); } else { c.fillStyle = '#fff6c0'; circleOn(c, x, y, 23); c.fill(); c.fillStyle = '#f2b52e'; circleOn(c, x, y, 18); c.fill(); if (o.dizzy) { c.strokeStyle = '#17202a'; c.lineWidth = 3.4; c.beginPath(); for (let a = 0; a < 12; a += 0.5) c.lineTo(x + Math.cos(a + t * 6 * s) * a * 1.3, y + Math.sin(a + t * 6 * s) * a * 1.3); c.stroke(); } else { const [lx, ly] = o.look || [0, -1]; c.fillStyle = '#17202a'; c.beginPath(); c.ellipse(x + lx * 7, y + ly * 6, 13, 7.5, 0, 0, 6.3); c.fill(); c.fillStyle = '#ffffff'; circleOn(c, x + lx * 7 - 5, y + ly * 6 - 4, 3); c.fill(); } c.fillStyle = '#5aa65c'; c.beginPath(); c.arc(x, y, 25, 3.5 + s * 0.18, 5.92 + s * 0.18); c.closePath(); c.fill(); } }
  // a crown of moss and a water lily
  c.fillStyle = '#3f8f3f'; for (const [x, r] of [[-30, 12], [-14, 15], [6, 16], [24, 12]]) { Brush.clump(c, x, -120 - br - op * 31, r, 8); c.fill(); } c.save(); c.translate(4, -136 - br - op * 31); for (const [n, r, col] of [[7, 19, '#ff9fc8'], [6, 14, '#ffd0e4'], [5, 8, '#ffffff']]) { c.fillStyle = col; for (let i = 0; i < n; i++) { const a = -3.0 + i * 2.86 / (n - 1); c.beginPath(); c.ellipse(Math.cos(a) * r * 0.6, Math.sin(a) * r * 0.6, r * 0.62, r * 0.26, a, 0, 6.3); c.fill(); } } c.fillStyle = '#ffd447'; circleOn(c, 0, -3, 4.5); c.fill(); c.restore();
}
const vfallTiles = new Map();
KEPT.push(vfallTiles);
function vfallCliff(V) { // the painted cliff in pieces, kept; one more is made ahead each frame
  const N = 420, sc = Math.min(2.4, Math.max(1, canvas.width / W) * 1.12), key = sc.toFixed(2), get = (i, j) => { const k = key + '|' + i + '|' + j; let cv = vfallTiles.get(k); if (cv) { vfallTiles.delete(k); vfallTiles.set(k, cv); return cv; } cv = document.createElement('canvas'); cv.width = cv.height = Math.ceil(N * sc) + 1; const c = cv.getContext('2d'); c.scale(sc, sc); VFALL_ART.rock(i * N, j * N, N + 1 / sc)(c); vfallTiles.set(k, cv); if (vfallTiles.size > 34) vfallTiles.delete(vfallTiles.keys().next().value); return cv; };
  const need = (i, j) => { const x = i * N, y = j * N; let on = false; for (let k = 0; k <= 6; k++) { const h = vfallH(y + k * N / 6); if (h > 7360) continue; if (x < vfallL(h) + 30 || x + N > vfallR(h) - 30) on = true; } return on; }, sm = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = true;
  const a = Math.floor(V.x / N), b = Math.floor((V.x + V.w) / N), e = Math.floor(V.y / N), f = Math.floor((V.y + V.h) / N); for (let j = e; j <= f; j++) for (let i = a; i <= b; i++) if (need(i, j)) ctx.drawImage(get(i, j), i * N, j * N, N + 1 / sc, N + 1 / sc);
  for (let i = a; i <= b; i++) if (need(i, e - 1) && !vfallTiles.has(key + '|' + i + '|' + (e - 1))) { get(i, e - 1); break; } ctx.imageSmoothingEnabled = sm;
}
// falling water between x0 and x1: painted streaks that slide down at three speeds. a: how solid
function vfallWater(x0, x1, y0, y1, t, V, a = 1, seed = 1) {
  const w = x1 - x0, Y0 = Math.max(y0, V.y - 10), Y1 = Math.min(y1, V.y + V.h + 10); if (Y1 <= Y0) return; const TH = 520;
  for (const [n, sp, al] of [[0, 420, 0.95], [1, 660, 0.9], [2, 960, 0.85]]) { const s = artSprite('v17wt' + seed + n + Math.round(w), w, TH, 0, 0, c => { const R = Brush.rng(seed * 10 + n), cols = [['#bfe8ee', '#e4f8fa', '#9fd6e0'], ['#ffffff', '#d4f2f6'], ['#ffffff', '#ffffff', '#c4ecf2']][n]; c.lineCap = 'round'; for (let i = 0; i < w / [5, 9, 15][n]; i++) { const x = R(2, w - 2), y = R(0, TH), l = R(90, 330), lw = R(2, [15, 9, 6][n]), aa = R(0.2, [0.6, 0.6, 0.85][n]); for (const dy of [-TH, 0, TH]) { const g = c.createLinearGradient(0, y + dy, 0, y + dy + l), q = R.pick ? cols[i % cols.length] : cols[0]; g.addColorStop(0, Brush.a(q, 0)); g.addColorStop(0.3, Brush.a(q, aa)); g.addColorStop(1, Brush.a(q, 0)); c.strokeStyle = g; c.lineWidth = lw; c.beginPath(); c.moveTo(x, y + dy); c.lineTo(x + Math.sin(i) * 3, y + dy + l); c.stroke(); } } }), off = (t * sp) % TH; ctx.globalAlpha = al * a; ctx.save(); ctx.beginPath(); ctx.rect(x0 - 4, Y0, w + 8, Y1 - Y0); ctx.clip(); for (let y = Math.floor((Y0 - y0 - off) / TH) * TH + off + y0; y < Y1; y += TH) blitSprite(s, x0, y); ctx.restore(); }
  ctx.globalAlpha = 1;
}
function vfallDraw(st) {
  const C = st.C, t = st.t, V = Cam.view(), see = (x, y, r = 120) => x > V.x - r && x < V.x + V.w + r && y > V.y - r && y < V.y + V.h + r, hM = vfallH(V.y + V.h / 2), Q = st.q, T1 = st.toad, sp = (n, w, h, ox, oy, f) => artSprite('v17f' + n, w, h, ox, oy, f, 1.1); JK.light(st, hM < 3380 ? VFALL_LOOKS.out : hM < 4800 ? VFALL_LOOKS.cave : hM < 6700 ? VFALL_LOOKS.flood : VFALL_LOOKS.top);
  const lip = vfallY(3486), pool = vfallY(16), fx0 = 520, fx1 = 992, circ = (x, y, r) => { ctx.beginPath(); ctx.arc(x, y, r, 0, 6.3); ctx.fill(); }; Lumen.mark();
  // the great fall, from the cave's mouth down to the pool
  if (V.y + V.h > lip - 30) {
    const g = ctx.createLinearGradient(fx0, 0, fx1, 0); for (const [u, col] of [[0, '#3f93a4'], [0.07, '#7cc6d2'], [0.16, '#c2ecf0'], [0.24, '#8fd0da'], [0.33, '#5fb2c2'], [0.42, '#b4e6ec'], [0.55, '#e2f8f8'], [0.64, '#a6dde4'], [0.72, '#66b8c6'], [0.82, '#b2e4ea'], [0.93, '#74c0cd'], [1, '#3a8a9c']]) g.addColorStop(u, col); ctx.fillStyle = g; const Y0 = Math.max(lip, V.y - 20), Y1 = Math.min(pool, V.y + V.h + 20); ctx.beginPath(); for (let y = Y0; y <= Y1 + 20; y += 20) ctx.lineTo(fx0 + Math.sin(y * 0.03 - t * 9) * 4 - 4, Math.min(y, Y1)); for (let y = Y1 + 20; y >= Y0; y -= 20) ctx.lineTo(fx1 + Math.sin(y * 0.03 - t * 9 + 2) * 4 + 4, Math.min(y, Y1)); ctx.closePath(); ctx.fill(); vfallWater(fx0, fx1, lip, pool, t, V);
    for (const [i, x, h, w, l] of [[0, 610, 560, 96, 120], [1, 900, 800, 120, 150], [2, 566, 1190, 74, 100], [3, 866, 1430, 130, 170], [4, 640, 1830, 104, 130], [5, 936, 2100, 84, 110], [6, 604, 2150, 80, 100], [7, 940, 2660, 80, 110], [8, 590, 3010, 84, 110], [9, 700, 1080, 60, 80], [10, 760, 2040, 60, 70]]) { const y = vfallY(h); if (!see(x, y, l + 260)) continue; vfallWater(x - w * 0.62, x - w * 0.34, y - 4, y + l + 200, t * 1.15, V, 1, 11); vfallWater(x + w * 0.34, x + w * 0.62, y - 4, y + l + 200, t * 1.15, V, 1, 12); blitSprite(sp('rk' + i, w + 40, l + 70, w / 2 + 20, 36, VFALL_ART.nose(w, l)), x, y); for (let k = 0; k < 9; k++) { const a = t * 8 + k * 1.9; ctx.fillStyle = `rgba(255,255,255,${0.7 + 0.2 * Math.sin(a)})`; circ(x - w * 0.56 + k * w * 0.14, y - 8 - Math.abs(Math.sin(a)) * 11 + Math.abs(k - 4) * 3, 7 + (k % 3) * 3.4); } }
    for (let i = 0; i < 22; i++) { const u = (t * (0.8 + (i % 5) * 0.09) + i * 0.137) % 1, y = V.y - 30 + u * (V.h + 60), s = i & 1; if (y < lip) continue; ctx.fillStyle = `rgba(255,255,255,${0.5 + (i % 3) * 0.15})`; circ((s ? fx1 : fx0) + Math.sin(i * 3 + t * 4) * 9, y, 7 + (i % 4) * 4); }
  }
  // the cave's river runs to the lip
  if (V.y < lip + 40 && V.y + V.h > lip - 60) { ctx.fillStyle = '#3f98a4'; ctx.beginPath(); ctx.moveTo(470, lip + 24); for (let x = 470; x <= 1050; x += 20) ctx.lineTo(x, lip - 12 + Math.sin(x * 0.04 + t * 3) * 3); ctx.lineTo(1050, lip + 24); ctx.fill(); ctx.strokeStyle = '#e6fdfb'; ctx.lineWidth = 5; ctx.beginPath(); for (let x = 512; x <= 1000; x += 14) ctx.lineTo(x, lip + 6 + Math.sin(x * 0.07 - t * 8) * 4); ctx.stroke(); }
  vfallCliff(V);
  // side springs down the rock
  for (const [x, h0, h1, w] of [[60, 1660, 1020, 26], [1210, 2560, 1500, 34], [1420, 3300, 2300, 22], [420, 6300, 5000, 18], [1180, 7290, 6700, 40], [90, 7290, 6500, 30]]) if (V.x < x + w && V.x + V.w > x && V.y < vfallY(h1) && V.y + V.h > vfallY(h0)) { ctx.fillStyle = 'rgba(190,232,238,0.45)'; ctx.fillRect(x, vfallY(h0), w, vfallY(h1) - vfallY(h0)); vfallWater(x, x + w, vfallY(h0), vfallY(h1), t, V, 0.9, 5); for (let i = 0; i < 5; i++) { ctx.fillStyle = 'rgba(255,255,255,0.6)'; circ(x + w / 2 + Math.sin(i * 2 + t * 5) * w * 0.7, vfallY(h1) + Math.sin(t * 7 + i) * 3, 6 + i % 3 * 3); } }
  // the toad in his pool
  const toad = () => { const look = T1.g && T1.s !== 'sleep' ? [clamp((T1.g.x - T1.x) / 120, -1, 1), clamp((T1.g.y - T1.y) / 200, -1, 0.4)] : [Math.sin(t), -0.6]; ctx.save(); if (T1.s === 'belly') { ctx.translate(T1.x, vfallY(7300)); const k = T1.sq || 0, s = Math.sin(k * 9) * k * 0.2; ctx.scale(0.9 + s, 0.9 - s - k * 0.12); vfallToadBelly(t, st.won); } else { ctx.translate(T1.x, T1.y); if (T1.s === 'fly') { ctx.translate(0, -60); ctx.rotate(T1.rot || 0); ctx.translate(0, 60); } ctx.scale(T1.s === 'sleep' ? 0.92 : 1, T1.s === 'sleep' ? 0.92 : 1); vfallToadArt({ t, open: T1.s === 'sleep' ? 0.02 + 0.06 * Math.max(0, Math.sin(t * 1.6)) : T1.open, shut: T1.s === 'sleep', look, dizzy: T1.s === 'ouch' }); } ctx.restore(); };
  if (T1.s === 'sleep' && see(640, vfallY(3500), 260)) { T1.x = 640; T1.y = vfallY(3492); toad(); for (let i = 0; i < 3; i++) { const u = (t * 0.4 + i / 3) % 1; ctx.globalAlpha = Math.sin(u * 3.14); text('Z', 710 + u * 50 + Math.sin(u * 9) * 8, T1.y - 130 - u * 110, 20 + u * 16, '#e6fff4', 'center'); } ctx.globalAlpha = 1; }
  if (T1.s === 'fly' || T1.s === 'belly') toad();
  // the wheel, ledges and camps
  if (see(822, vfallY(4080), 240)) { const wy = vfallY(4080); ctx.strokeStyle = '#2a1c1a'; ctx.lineWidth = 26; ctx.beginPath(); ctx.moveTo(822, wy); ctx.lineTo(822, vfallY(3480)); ctx.stroke(); ctx.strokeStyle = '#7a5234'; ctx.lineWidth = 18; ctx.stroke(); const wf = 905; ctx.fillStyle = 'rgba(170,230,236,0.5)'; ctx.fillRect(wf - 22, vfallY(4735), 44, 560); vfallWater(wf - 22, wf + 22, vfallY(4735), vfallY(4190), t, V, 0.9, 6); ctx.save(); ctx.translate(822, wy); ctx.rotate(-t * 0.52); blitSprite(sp('wheel', 300, 300, 150, 150, VFALL_ART.wheel), 0, 0); ctx.restore(); if (Math.random() < 0.4) FX.splash(wf, vfallY(4190), 0.2, '#e8fbff'); }
  for (const l of C.ledges) { const w = l.x1 - l.x0; if (!see((l.x0 + l.x1) / 2, l.y, w / 2 + 140)) continue; blitSprite(sp('ledge' + l.i, w + 60, 240, 30, 70, VFALL_ART.ledge(w, l.h, l.camp && l.camp < 5)), l.x0, l.y); if (l.camp && l.camp < 5) { const x = l.camp === 4 ? l.x0 + 34 : l.camp === 3 ? l.x0 + 60 : l.camp === 1 ? l.x0 + 215 : l.x0 + 40, y = l.y + 3; blitSprite(sp('totem', 70, 150, 35, 138, VFALL_ART.totem), x, y); if (l.lit) { JK.torch(x, y - 146, 1.05); } } }
  // creepers, and the rocks in the falls they hang on
  if (see(774, vfallY(2600), 260)) blitSprite(sp('nose', 200, 380, 100, 40, VFALL_ART.nose(164, 330)), 774, vfallY(2702));
  for (const p of C.P) {
    const w = p.x1 - p.x0, h = p.y1 - p.y0, x = (p.x0 + p.x1) / 2, y = (p.y0 + p.y1) / 2; if (!see(x, y, h / 2 + 90) || p.off && p.k !== 'dry' && (p.k !== 'log' || p.h > 3452 && p.h > 3500 || p.h < 2725 && (p.x > 690 && p.x < 860 || p.h < 2520))) continue; if (p.k === 'log' && p.h < 2725 && p.h > 2722 && p.x > 690 && p.x < 860) FX.shards(x, y, 3, ['#8a5a34', '#b8834e', '#5fae44'], 300);
    if (p.k === 'log') { ctx.save(); ctx.translate(x, y); ctx.rotate(Math.sin(t * 2 + p.n) * 0.05); blitSprite(sp('log', 170, 80, 85, 40, VFALL_ART.log), 0, 0); ctx.restore(); if (!p.off) for (let i = 0; i < 6; i++) { ctx.fillStyle = 'rgba(255,255,255,0.75)'; circ(x - 62 + i * 25, y - 26 - Math.abs(Math.sin(t * 9 + i * 2)) * 9, 6 + (i % 3) * 3); } }
    else if (p.k === 'pad') blitSprite(sp('pad', 90, 70, 45, 35, VFALL_ART.pad), x, y);
    else { const dry = p.k === 'dry', sh = dry && p.t > 0 && !p.off ? Math.sin(t * 60) * Math.min(3, p.t) : 0; ctx.save(); if (p.off) { const u = t - p.t0; if (p.t > 5.6) { ctx.globalAlpha = (p.t - 5.6) / 0.6; } else if (u > 1.2) { ctx.restore(); continue; } else { ctx.globalAlpha = 1 - u / 1.2; ctx.translate(0, 500 * u * u); } } blitSprite(sp((dry ? 'dry' : 'vine') + p.i, w + 40, h + 44, 20, 16, VFALL_ART.vine(w, h, p.i * 3, dry)), p.x0 + sh, p.y0); ctx.restore(); }
  }
  for (const m of C.monkeys) if (see(m.x, m.y)) { const s = m.d < 0 ? 1 : -1; for (const [lw, col] of [[15, '#4a3024'], [10, '#8a5c38']]) { ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(m.x + s * 74, m.y + 22); ctx.quadraticCurveTo(m.x + s * 20, m.y - 2, m.x - s * 34, m.y + 5); ctx.stroke(); } for (let i = 0; i < 5; i++) { ctx.fillStyle = i & 1 ? '#4f9f45' : '#7cc94e'; Brush.clump(ctx, m.x + s * (62 - i * 6), m.y + 12 - (i % 3) * 9, 12, 8); ctx.fill(); } if (m.s === 'dizzy') { ctx.save(); ctx.translate(m.x, m.y + 4); ctx.rotate(Math.sin(t * 3) * 0.16); JK.monkey(0, 0, 1.5, t, { flip: m.d < 0 }); ctx.restore(); for (let i = 0; i < 3; i++) vfallStar(m.x + Math.cos(t * 5 + i * 2.1) * 22, m.y - 66 + Math.sin(t * 5 + i * 2.1) * 6, 5); } else { JK.monkey(m.x, m.y, 1.5, t, { flip: m.d < 0, arm: m.s === 'aim' ? 1 : 0.2 }); if (m.s === 'aim') { ctx.fillStyle = '#6b4226'; circ(m.x + m.d * 24, m.y - 40, 11); ctx.strokeStyle = 'rgba(255,80,70,0.9)'; ctx.lineWidth = 3; const q = m.g, r = 20 + Math.max(0, m.t) * 40; ctx.beginPath(); ctx.arc(q.x, q.y, r, 0, 6.3); ctx.stroke(); } } }
  // fruit
  for (const n of C.N) if (!n.got && see(n.x, n.y, 30)) { ctx.save(); ctx.translate(n.x, n.y + Math.sin(t * 3 + n.i) * 3); const s = n.k === 'mango' ? 1.7 : 1.35; ctx.scale(s, s); PICKUP_ART[n.k](ctx, t + n.i); ctx.restore(); }
  // the gong on the summit
  if (hM > 6700) { const X = 800, Y = vfallY(7300), g = st.gong; blitSprite(sp('frame', 290, 390, 145, 375, VFALL_ART.frame), X, Y + 4); ctx.save(); ctx.translate(X, Y - 250); ctx.scale(1 + Math.sin(g.sw * 22) * g.sw * 0.09, 1 + Math.sin(g.sw * 26) * g.sw * 0.05); blitSprite(sp('gong', 140, 140, 70, 70, VFALL_ART.gong), 0, 0); ctx.restore(); for (const k of [0, 1]) { ctx.fillStyle = g.hit[k] ? PCOL[k] : 'rgba(60,30,30,0.5)'; circ(X - 14 + k * 28, Y - 170, 9); if (g.hit[k]) Lumen.lamp(X - 14 + k * 28, Y - 170, 60, PCOL[k], 0.6); } Lumen.lamp(X, Y - 250, 170, '#ffd87a', 0.5 + g.sw * 0.4); }
  // the rope, the heroes, the spout
  if (st.blast && st.blast < 4.4) { const y1 = Math.min(Q[0].y, Q[1].y) + 40, y0 = vfallY(6560), k = clamp(st.blast < 2.4 ? 1 : 1 - (st.blast - 2.4) / 2, 0, 1), w = 60 * k; ctx.fillStyle = 'rgba(190,238,244,0.85)'; const top = y1 + (1 - k) * 900; if (top < y0) { ctx.beginPath(); for (let y = y0; y > top; y -= 24) ctx.lineTo(575 - w * (0.8 + 0.2 * Math.sin(y * 0.03 + t * 20)), y); ctx.lineTo(575, top - 30); for (let y = top; y < y0; y += 24) ctx.lineTo(575 + w * (0.8 + 0.2 * Math.sin(y * 0.03 + t * 20 + 2)), y); ctx.fill(); ctx.save(); ctx.translate(0, 2 * (y0 + top) / 2); ctx.scale(1, -1); vfallWater(575 - w * 0.8, 575 + w * 0.8, top, y0, t, { x: V.x, y: y0 + top - V.y - V.h, w: V.w, h: V.h }, 1, 7); ctx.restore(); for (let i = 0; i < 12; i++) { ctx.fillStyle = 'rgba(255,255,255,0.85)'; const a = t * 6 + i; circ(575 + Math.sin(a * 1.7) * w * 1.3, top + Math.abs(Math.cos(a)) * 40, 12 + (i % 4) * 6); } } }
  vfallRope(st, t);
  for (const q of Q) vfallHero(st, q, t);
  // the water that climbs the chimney, with him in it
  if (T1.s !== 'sleep' && st.water && hM < 7000 && T1.s !== 'belly') { const y = vfallY(st.water); if (T1.s !== 'fly') { vfallTongue(st, t, 0); toad(); vfallTongue(st, t, 1); } const g = ctx.createLinearGradient(0, y, 0, y + 420); g.addColorStop(0, 'rgba(90,196,204,0.8)'); g.addColorStop(1, 'rgba(18,62,92,0.96)'); ctx.fillStyle = g; ctx.beginPath(); const L = vfallL(st.water) + 4, R = vfallR(st.water) - 4; ctx.moveTo(L - 30, V.y + V.h + 40); for (let x = L - 30; x <= R + 30; x += 16) ctx.lineTo(x, y + 10 + Math.sin(x * 0.05 + t * 6) * 4); ctx.lineTo(R + 30, V.y + V.h + 40); ctx.fill(); ctx.strokeStyle = '#eafffb'; ctx.lineWidth = 5; ctx.beginPath(); for (let x = L - 10; x <= R + 10; x += 12) ctx.lineTo(x, y + 10 + Math.sin(x * 0.05 + t * 6) * 4); ctx.stroke(); for (let i = 0; i < 16; i++) { ctx.fillStyle = 'rgba(255,255,255,0.7)'; circ(L + (R - L) * (i + 0.5) / 16 + Math.sin(t * 3 + i) * 8, y + 12 + Math.sin(t * 5 + i * 2) * 4, 7 + (i % 3) * 4); } Lumen.lamp((L + R) / 2, y + 30, 320, '#7fe8f0', 0.55); }
  // light underground
  if (hM > 3400 && hM < 6750) { for (const q of Q) Lumen.lamp(q.x, q.y - 6, 190, '#ffe2a8', 0.85); for (let i = 0; i < 26; i++) { const h = hash(i, 5) >>> 0, x = 340 + h % 1060, hh = 3560 + (h >>> 9) % 3000; if ((hh > 4740 && x > 770) || !see(x, vfallY(hh), 60)) continue; const y = vfallY(hh), k = 0.5 + 0.5 * Math.sin(t * 1.4 + i); ctx.fillStyle = `rgba(150,255,220,${0.35 + 0.5 * k})`; circ(x, y, 2.4 + k); if (i % 2 === 0) Lumen.lamp(x, y, 90, '#7fffd8', 0.4 * k + 0.15); } }
  // coconuts and what was dropped
  for (const m of C.monkeys) if (m.c && m.c.x) { ctx.save(); ctx.translate(m.c.x, m.c.y); ctx.rotate(m.c.r); blitSprite(sp('coco', 34, 34, 17, 17, c => { c.fillStyle = '#3a2218'; circleOn(c, 0, 0, 14); c.fill(); c.fillStyle = '#8a5a34'; circleOn(c, -1, -1, 12); c.fill(); c.strokeStyle = 'rgba(230,180,120,0.6)'; c.lineWidth = 1.6; for (let i = 0; i < 6; i++) { c.beginPath(); c.arc(0, 0, 4 + i * 1.4, i, i + 1.4); c.stroke(); } c.fillStyle = '#2a1610'; for (const [x, y] of [[-4, -3], [3, -4], [0, 2]]) { circleOn(c, x, y, 1.9); c.fill(); } }), 0, 0); ctx.restore(); }
  for (const b of st.bits) { ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(b.t * 9); ctx.globalAlpha = Math.min(1, (1.4 - b.t) * 3); PICKUP_ART.banana(ctx, 0); ctx.restore(); }
  if (st.tico) { const x = (Q[0].x + Q[1].x) / 2, y = Math.min(Q[0].y, Q[1].y) - 74; vfallTico(x, y, t, Q[0].vx < 0 ? -1 : 1); }
}
// what stands in front: the thin veil of water, the pool, the surge
function vfallFront(st) {
  const t = st.t, V = Cam.view(), lip = vfallY(3486), pool = vfallY(16), s = st.surge, circ = (x, y, r) => { ctx.beginPath(); ctx.arc(x, y, r, 0, 6.3); ctx.fill(); };
  if (V.y + V.h > lip) { vfallWater(560, 950, lip, pool, t * 1.1, V, 0.2, 8); for (const q of st.q) if (vfallWet(q.x, vfallH(q.y)) && q.s !== 'fly') { ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 4; ctx.lineCap = 'round'; for (const d of [-1, 1]) { ctx.beginPath(); ctx.moveTo(q.x, q.y - 28); ctx.quadraticCurveTo(q.x + d * 22, q.y - 32 - Math.sin(t * 20) * 3, q.x + d * 32, q.y - 4); ctx.stroke(); } if (Math.random() < 0.3) fxAdd({ kind: 'drop', x: q.x, y: q.y - 24, vx: (Math.random() - 0.5) * 260, vy: -90, life: 0.4, col: '#ffffff', size: 2.4, grav: 800 }); } }
  if (s.s === 'warn') { const k = s.t / 1.45, y = Math.max(lip, V.y); ctx.fillStyle = `rgba(255,255,255,${0.25 + 0.4 * k})`; for (let i = 0; i < 15; i++) circ(536 + i * 31 + Math.sin(t * 40 + i) * 3, y + 4 + Math.sin(t * 30 + i * 2) * 8 * k, 16 + 26 * k); }
  if (s.s === 'go') { const y = Math.min(s.y, V.y + V.h + 200), g = ctx.createLinearGradient(0, y - 760, 0, y); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.5, `rgba(240,253,255,${0.55 * clamp(1.5 - s.t, 0, 1)})`); g.addColorStop(1, 'rgba(255,255,255,0.92)'); ctx.fillStyle = g; const y0 = Math.max(lip, y - 760); if (y > y0) ctx.fillRect(520, y0, 472, y - y0); if (s.y < V.y + V.h + 120) for (let i = 0; i < 15; i++) { ctx.fillStyle = i & 1 ? '#ffffff' : '#e2f8fb'; circ(530 + i * 32, y + Math.sin(i * 2.1 + t * 30) * 16, 34 + (i % 3) * 9); } }
  // the plunge pool and its spray
  if (V.y + V.h > vfallY(420)) {
    const y = pool, g = ctx.createLinearGradient(0, y, 0, y + 150); g.addColorStop(0, '#5fc0c4'); g.addColorStop(1, '#1c5a70'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(V.x - 20, V.y + V.h + 30); for (let x = V.x - 20; x < V.x + V.w + 40; x += 20) ctx.lineTo(x, y + Math.sin(x * 0.03 + t * 2.4) * 4); ctx.lineTo(V.x + V.w + 40, V.y + V.h + 30); ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 3; for (let i = 0; i < 4; i++) { ctx.beginPath(); for (let x = V.x - 20; x < V.x + V.w + 40; x += 20) ctx.lineTo(x, y + i * 15 + Math.sin(x * 0.03 + t * (2.4 - i * 0.3) + i) * 4); ctx.globalAlpha = 0.7 - i * 0.17; ctx.stroke(); } ctx.globalAlpha = 1;
    const m = artSprite('v17fmist', 260, 260, 130, 130, c => { const q = c.createRadialGradient(0, 0, 8, 0, 0, 128); q.addColorStop(0, 'rgba(255,255,255,0.85)'); q.addColorStop(0.5, 'rgba(240,252,252,0.4)'); q.addColorStop(1, 'rgba(240,252,252,0)'); c.fillStyle = q; c.fillRect(-130, -130, 260, 260); }); for (let i = 0; i < 16; i++) { const u = (t * (0.22 + (i % 4) * 0.04) + i * 0.171) % 1, x = 540 + (i * 71) % 460; ctx.globalAlpha = Math.sin(u * 3.14) * 0.34; const k = 0.7 + u * 1.3; ctx.save(); ctx.translate(x + (x - 756) * u * 0.7, y - 10 - u * 150); ctx.scale(k, k); blitSprite(m, 0, 0); ctx.restore(); } ctx.globalAlpha = 1;
    for (const [r, col] of [[250, 'rgba(255,120,120,0.3)'], [242, 'rgba(255,190,110,0.3)'], [234, 'rgba(255,240,130,0.3)'], [226, 'rgba(140,235,150,0.3)'], [218, 'rgba(130,200,255,0.3)'], [210, 'rgba(190,150,255,0.26)']]) { ctx.strokeStyle = col; ctx.lineWidth = 8.4; ctx.beginPath(); ctx.arc(560, y + 20, r, 3.3, 6.1); ctx.stroke(); }
    // fish jump, lilies turn
    for (let i = 0; i < 3; i++) { const u = (t * 0.32 + i * 0.36) % 1; if (u < 0.4) { const k = u / 0.4, x = 1080 + i * 120 - k * 90, yy = y - Math.sin(k * 3.14) * (80 + i * 26); ctx.save(); ctx.translate(x, yy); ctx.rotate(2.4 - k * 2.2 + 1.5); ctx.fillStyle = ['#ff8f5a', '#ffd447', '#7fd8ff'][i]; ctx.beginPath(); ctx.ellipse(0, 0, 15, 7, 0, 0, 6.3); ctx.fill(); ctx.beginPath(); ctx.moveTo(-12, 0); ctx.lineTo(-24, -8); ctx.lineTo(-24, 8); ctx.fill(); ctx.restore(); } }
    for (let i = 0; i < 4; i++) { const x = 1040 + i * 105, yy = y + 9 + (i % 2) * 22 + Math.sin(t * 2 + i) * 2; ctx.fillStyle = '#2f7f4a'; ctx.beginPath(); ctx.ellipse(x, yy + 3, 44, 12, 0, 0, 6.3); ctx.fill(); ctx.fillStyle = '#6cc25a'; ctx.beginPath(); ctx.ellipse(x, yy, 43, 11, 0, 0.3, 6.1); ctx.lineTo(x, yy); ctx.fill(); }
  }
}
function vfallStar(x, y, r) { ctx.fillStyle = '#ffe27a'; ctx.beginPath(); for (let i = 0; i < 10; i++) { const a = i * 0.6283 - 1.57, k = i & 1 ? r * 0.45 : r; ctx.lineTo(x + Math.cos(a) * k, y + Math.sin(a) * k); } ctx.fill(); }
// he landed on his back: a big soft belly to bounce on. 0, 0 = the ground under him
function vfallToadBelly(t, happy) {
  const c = ctx, b = Math.sin(t * 4) * 3; for (const s of [-1, 1]) for (const [x, y, a] of [[118, -66, -0.9], [92, -96, -0.5]]) { c.save(); c.translate(s * x, y); c.rotate(s * a * -1 + Math.sin(t * 6 + x) * 0.14); c.fillStyle = '#17362f'; rrOn(c, -13, -52, 26, 60, 12); c.fill(); c.fillStyle = '#5aa65c'; rrOn(c, -10, -49, 20, 55, 9); c.fill(); for (const k of [-1, 0, 1]) { c.beginPath(); c.ellipse(k * 11, -56, 8, 12, k * 0.5, 0, 6.3); c.fill(); } c.restore(); }
  c.fillStyle = '#17362f'; c.beginPath(); c.ellipse(0, -44, 152, 52 + b, 0, 0, 6.3); c.fill(); c.fillStyle = '#4f9a58'; c.beginPath(); c.ellipse(0, -44, 147, 47 + b, 0, 0, 6.3); c.fill(); const g = c.createLinearGradient(0, -100, 0, -20); g.addColorStop(0, '#fff6c4'); g.addColorStop(1, '#dcc47c'); c.fillStyle = g; c.beginPath(); c.ellipse(0, -60 - b, 112, 36, 0, 0, 6.3); c.fill(); c.strokeStyle = 'rgba(180,140,70,0.4)'; c.lineWidth = 3; for (let i = 0; i < 3; i++) { c.beginPath(); c.ellipse(0, -56 - b, 92 - i * 26, 26 - i * 7, 0, 0.2, 2.94); c.stroke(); }
  c.save(); c.translate(-150, -34); c.rotate(-0.2); c.fillStyle = '#17362f'; c.beginPath(); c.ellipse(0, 0, 42, 32, 0, 0, 6.3); c.fill(); c.fillStyle = '#6cb85c'; c.beginPath(); c.ellipse(0, 0, 38, 28, 0, 0, 6.3); c.fill(); for (const y of [-19, 17]) { c.fillStyle = '#fff6c0'; circleOn(c, -10, y, 12); c.fill(); c.strokeStyle = '#17202a'; c.lineWidth = 2.6; c.beginPath(); if (happy) c.arc(-10, y + 3, 7, 3.4, 6.0); else for (let a = 0; a < 10; a += 0.5) c.lineTo(-10 + Math.cos(a + t * 5) * a * 0.9, y + Math.sin(a + t * 5) * a * 0.9); c.stroke(); } c.strokeStyle = '#17362f'; c.lineWidth = 4; c.beginPath(); c.arc(-24, 0, 12, 1.9, 4.4); c.stroke(); c.restore();
}
function vfallTongue(st, t, tip) {
  const T1 = st.toad, on = T1.s === 'lick' || T1.s === 'held'; if (T1.s === 'aim' && !tip) { const k = T1.t / 1.12, r = 46 - k * 22, x = T1.ax, y = T1.ay; ctx.strokeStyle = `rgba(255,120,170,${0.5 + 0.5 * Math.sin(t * (12 + k * 20))})`; ctx.lineWidth = 5; ctx.setLineDash([14, 9]); ctx.lineDashOffset = -t * 60; ctx.beginPath(); ctx.arc(x, y, r, 0, 6.3); ctx.stroke(); ctx.setLineDash([]); return; }
  if (!on || !tip) return; const u = T1.s === 'held' ? 1 : T1.t < 0.13 ? T1.t / 0.13 : clamp(1 - (T1.t - 0.2) / 0.2, 0, 1), x0 = T1.x, y0 = T1.y - 66, x = x0 + (T1.ax - x0) * u, y = y0 + (T1.ay - y0) * u, w = T1.s === 'held' ? Math.sin(t * 50) * 5 : 0;
  for (const [lw, col] of [[26, '#8a2f5a'], [19, '#ff7fae'], [6, '#ffc4da']]) { ctx.strokeStyle = col; ctx.lineWidth = lw * (T1.s === 'held' ? 0.72 : 1); ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo((x0 + x) / 2 + w, (y0 + y) / 2, x, y); ctx.stroke(); } ctx.fillStyle = '#8a2f5a'; circle(x, y, 19); ctx.fill(); ctx.fillStyle = '#ff8fb8'; circle(x, y, 15.5); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,0.6)'; circle(x - 5, y - 5, 4); ctx.fill();
}
function vfallTico(x, y, t, d) {
  const f = Math.sin(t * 22); ctx.save(); ctx.translate(x, y); ctx.scale(d * 1.5, 1.5); ctx.fillStyle = '#1c2230'; for (const s of [1]) { ctx.beginPath(); ctx.moveTo(-6, -4); ctx.quadraticCurveTo(-22, -10 - f * 26, -44, -6 - f * 30); ctx.quadraticCurveTo(-20, 6 - f * 8, 6, 4); ctx.fill(); } ctx.beginPath(); ctx.ellipse(0, 0, 18, 12, -0.2, 0, 6.3); ctx.fill(); ctx.beginPath(); ctx.moveTo(-14, 2); ctx.lineTo(-34, 10); ctx.lineTo(-30, 0); ctx.fill(); ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.ellipse(11, -1, 9, 9, 0, 0, 6.3); ctx.fill(); ctx.fillStyle = '#1c2230'; ctx.beginPath(); ctx.arc(12, -7, 9, 2.8, 6.6); ctx.fill(); ctx.fillStyle = '#2a7fd0'; circle(14, -7, 4.4); ctx.fill(); ctx.fillStyle = '#10141c'; circle(15, -7, 2.4); ctx.fill(); const g = ctx.createLinearGradient(18, -10, 48, 4); g.addColorStop(0, '#ffb02e'); g.addColorStop(0.7, '#ff7a2e'); g.addColorStop(1, '#2a1a1a'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(18, -12); ctx.quadraticCurveTo(44, -16, 48, 5); ctx.quadraticCurveTo(34, -1, 18, 1); ctx.fill(); ctx.restore();
}
function vfallRope(st, t) {
  const [a, b] = st.q, x0 = a.x, y0 = a.y + 7, x1 = b.x, y1 = b.y + 7, d = Math.hypot(x1 - x0, y1 - y0), sag = Math.max(0, VFALL.L - d) * 0.42, tight = a.s === 'hang' || b.s === 'hang' || a.taut > 0 || b.taut > 0, mx = (x0 + x1) / 2, my = (y0 + y1) / 2 + (tight ? 0 : sag); if (st.blast) return; // the blast shook it off
  for (const [lw, col, dash] of [[7, '#3a2620'], [4.6, tight ? '#ffb45a' : '#e0b46c'], [4.6, 'rgba(120,70,36,0.75)', [3, 6]]]) { ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.lineCap = dash ? 'butt' : 'round'; if (dash) ctx.setLineDash(dash); ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo(mx + (tight ? Math.sin(t * 60) * 1.4 : 0), my, x1, y1); ctx.stroke(); ctx.setLineDash([]); }
}
function vfallHero(st, q, t) {
  const p = G.players[q.k], o = st.q[1 - q.k], S = VFALL.S, sp = (n, w, h, ox, oy, f) => artSprite('v17f' + n, w, h, ox, oy, f, 1.1); if (q.s === 'fly' && q.f.how === 'gulp') return; if (q.safe > 0 && q.stun <= 0 && q.safe < 1.3 && !st.won && Math.floor(t * 14) % 2) ctx.globalAlpha = 0.7;
  const thr = q.s === 'fly', wet = vfallWet(q.x, vfallH(q.y)); let pose = null, mood = null, rot = q.rot || 0; if (q.s === 'grip') pose = q.brace ? 'hang' : 'climb'; else if (q.s === 'hang') { pose = 'hang'; rot = clamp(Math.atan2(q.x - o.x, q.y - o.y) * -1, -1.3, 1.3); } else if (q.s === 'glide') { pose = 'hang'; rot = clamp(q.vx * 0.0009, -0.3, 0.3); } else if (thr) pose = q.f.how === 'carry' ? 'hang' : 'cheer'; if (st.won) pose = q.s === 'air' || Math.sin(t * 6 + q.k) > 0 ? 'cheer' : null;
  if (q.stun > 0) mood = 'dizzy'; else if (q.brace) mood = 'fierce'; else if (st.won || q.s === 'glide' || thr) mood = 'happy'; else if (st.surge.s === 'warn' && wet || st.toad.s === 'aim' && st.toad.g === q || q.s === 'hang' && q.at < 0.5) mood = 'scared'; else if (o.s === 'hang') mood = 'fierce';
  if (q.s === 'glide') { ctx.save(); ctx.translate(q.x, q.y - 44); ctx.rotate(rot + Math.sin(t * 3 + q.k) * 0.08); blitSprite(sp('leafw', 130, 64, 65, 48, VFALL_ART.leafwing), 0, 0); ctx.strokeStyle = '#3a6a2c'; ctx.lineWidth = 2.6; for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(s * 40, 0); ctx.lineTo(s * 8, 26); ctx.stroke(); } ctx.restore(); }
  const strain = q.brace ? Math.sin(t * 40) * 0.8 : 0; ctx.save(); ctx.translate(q.x + strain, q.y + VFALL.foot); if (rot) { ctx.translate(0, -VFALL.foot); ctx.rotate(rot); ctx.translate(0, VFALL.foot); }
  const moving = Math.abs(q.vx) + Math.abs(q.vy) > 20, c = Object.assign({}, p, { alive: true, x: -11, y: -26, vx: q.s === 'stand' || q.s === 'air' ? q.vx : 0, vy: q.s === 'grip' ? (moving ? -120 : 0) : q.vy, face: q.face, pose, mood, grounded: q.s === 'stand', tileGround: q.s === 'stand', stun: 0, noShade: q.s !== 'stand', gaze: q.s === 'grip' && !q.brace ? [q.vx ? Math.sign(q.vx) : 0, -0.7] : undefined, sx: 1 + q.sq * 0.12, sy: 1 - q.sq * 0.14 }); ctx.scale(S, S); drawPlayer(c);
  // a climbing belt, and a lamp in the cave
  ctx.fillStyle = '#7a3f22'; rr(-11.5, -11, 23, 4, 1.6); ctx.fill(); ctx.fillStyle = '#ffd860'; rr(-3, -11.8, 6, 5.6, 1.6); ctx.fill(); ctx.fillStyle = '#7a3f22'; rr(-1.4, -10.4, 2.8, 2.8, 1); ctx.fill(); ctx.restore(); ctx.globalAlpha = 1;
  if (q.brace) { ctx.strokeStyle = rgbaOf(PCOL[q.k], 0.75); ctx.lineWidth = 3; for (let i = 0; i < 4; i++) { const a = 0.785 + i * 1.571, r = 31 + Math.sin(t * 16) * 2; ctx.beginPath(); ctx.arc(q.x, q.y, r, a - 0.3, a + 0.3); ctx.stroke(); } }
}
function vfallHud(st) {
  const Q = st.q; HUD.count(0, c => PICKUP_ART.banana(c, 0), st.fruit, 0); if (G.mode !== 'play' || st.won) return; const at = q => ({ at: [q.x, q.y - 30] }), T1 = st.toad;
  if (st.t < 9 && st.z === 0) for (const q of Q) if (q.s === 'stand' && vfallH(q.y) < 90) HUD.prompt(q.k, 'jump', 'Climb', at(q)); if (st.t > 1 && st.t < 16) { const q = Q[0].y < Q[1].y ? Q[0] : Q[1]; if (q.p && q.p.i === 0 && q.y < q.p.y0 + 90) HUD.prompt(q.k, 'left', 'Leap over', at(q)); }
  for (const q of Q) {
    const o = Q[1 - q.k]; if (st.surge.s === 'warn' && q.s === 'grip' && !q.brace && vfallWet(q.x, vfallH(q.y))) HUD.prompt(q.k, 'act', 'Hold on!', at(q)); else if (T1.s === 'aim' && T1.g === q && !q.brace && st.held < 12) HUD.prompt(q.k, 'act', 'Hold on!', at(q)); else if (q.s === 'hang' && q.at > 0.8 && st.hangs < 6) HUD.prompt(q.k, 'jump', 'Up the rope', at(q)); else if (vfallOn(q) && o.s === 'hang' && !q.brace && o.at > 0.8 && !(o.vx * o.vx > 60000)) HUD.prompt(q.k, 'act', 'Pull', at(q));
    else { const m = st.C.monkeys.find(m2 => m2.c && !m2.c.back && m2.g === q && m2.c.t > 0.1); if (m && !q.brace && q.s === 'grip' && st.bonk < 2) HUD.prompt(q.k, 'act', 'Bat it back', at(q)); }
    const sw = st.C.P.find(p => p.swing && !p.done2 && q.p && st.C.route[st.C.route.indexOf(p) - 1] === q.p); if (sw && o.p === q.p && q.at > 0.3 && st.z !== 4) HUD.point((sw.x0 + sw.x1) / 2, sw.y1 - 40, { text: 'Swing across' });
  }
  if (st.blast && T1.s === 'belly' && !st.won) HUD.point(T1.x, vfallY(7300) - 110, { text: 'Bounce!' });
}

MODES.waterfall = {
  legend: { pip: '<kbd>A</kbd><kbd>D</kbd><kbd>W</kbd><kbd>S</kbd> climb <kbd>F</kbd> hold tight', bo: '<kbd>←</kbd><kbd>→</kbd><kbd>↑</kbd><kbd>↓</kbd> climb <kbd>/</kbd> hold tight' },
  medals: { bronze: 'Climb to the top of the falls', goals: [{ key: 'fruit', gold: 135, silver: 90, more: true, word: 'fruit', words: 'fruit' }, { key: 'time', gold: 160, silver: 260 }, { key: 'falls', gold: 5, silver: 14, word: 'tumble' }] },
  medalValues() { const s = G.mst; return { fruit: s.fruit, falls: s.falls }; },
  stats() { const s = G.mst; return [['Fruit picked', String(s.fruit)], ['Held on tight', String(s.held)], ['Monkeys bonked', s.bonk + ' of 3'], ['Tumbles', String(s.falls)]]; },
  setup(st, L) {
    for (const row of L.grid) row.fill('.'); const C0 = vfallCourse(), y = C0.ledges[0].y - VFALL.foot; Object.assign(st, { C: C0, t: 0, z: 0, q: [0, 1].map(k => ({ k, x: 210 + k * 60, y, vx: 0, vy: 0, s: 'stand', l: C0.ledges[0], p: null, face: 1, at: 1, edge: 0, no: null, noT: 0, stun: 0, safe: 0, hang: 0, last: -1, sq: 0, taut: 0, brace: false, bt: 0 })), camp: C0.ledges[0], surge: { s: 'idle', t: 2 }, toad: { s: 'sleep', x: 640, y: vfallY(3492), h: 3492, t: 0, open: 0 }, water: 0, fruit: 0, falls: 0, held: 0, saves: 0, bonk: 0, hangs: 0, bits: [], loose: 0, run: 0, runT: 0, blast: 0, land: [0, 0], gong: { hit: [0, 0], sw: 0 }, won: 0, fw: 0, tree: null });
    for (const p of G.players) Object.assign(p, { alive: false, respawnT: Infinity }); vfallCam(st, true);
  },
  step(dt) { vfallTick(G.mst, dt); },
  test: { VFALL, Y: vfallY, H: vfallH, on: vfallOn, wet: vfallWet },
  backdrop() {
    if (artPlain()) return false; const st = G.mst, V = Cam.view(); if (!st.C) return false; const hM = vfallH(V.y + V.h / 2), fl = k => V.y + V.h - 130 + k * 620, s = hM < 3560 ? 'w17gorge' : hM < 6900 ? 'w17cave' : 'w17summit';
    JK.treetops(() => { if (s === 'w17gorge') JK.scene(s, fl(clamp(hM / 3500, 0, 1))); if (hM > 3100 && hM < 6950) JK.scene('w17cave', V.y + V.h - 120 + ((hM - 3400) / 3300) * 260, vfallL(hM) - 160, vfallY(6660), vfallR(hM) + 500, vfallY(3486)); if (hM > 6350) JK.scene('w17summit', V.y + V.h - 120 + clamp((hM - 7300) / 1000, -0.4, 1) * 560, -1e4, -1e5, 1e5, vfallY(6660)); }); return true;
  },
  draw() { vfallDraw(G.mst); }, drawTop() { vfallFront(G.mst); }, hud() { vfallHud(G.mst); },
};
{
  const LV = LEVELS.find(l => l.name === 'Waterfall Climb'), rows = Math.ceil((VFALL.H + 240) / T), cols = VFALL.W / T;
  Object.assign(LV, {
    kind: 'team', mode: 'waterfall', ownStep: true, big: true, recordName: 'Waterfall Climb 2', noFalls: true, music: 'bigfalls',
    cam: { zoom: 1.12, min: 0.6, look: 0, pad: [100, 100], leash: false }, scenes: ['w17gorge', 'w17cave', 'w17summit'], theme: { scene: 'w17gorge', stoneLook: 'none', life: '', motes: '' }, act: { label: 'hold tight' },
    legend: MODES.waterfall.legend, tip: 'One rope, two climbers. Keep pushing at the edge of a creeper to leap. Hold on tight when it roars!',
    switches: {}, signs: [], map: Array.from({ length: rows }, (_, y) => (y === rows - 12 ? '.......1.2'.padEnd(cols, '.') : '.'.repeat(cols))),
  });
}
