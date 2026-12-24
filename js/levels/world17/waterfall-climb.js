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
  for (let i = 0; i < 40; i++) { const u = i / 39; add(620 + Math.sin(u * 6) * 270 * Math.min(1, u * 3), 8180 - u * 740, i % 10 === 9 ? 'mango' : 'banana'); }   // (round the gong's gate and down to the toad)
  return { P, logs, pads, ledges, route, Z, monkeys, N, p12, p14, p15 };
}
// the cliff: how far the rock reaches in from the left and from the right at a height
const vfallMix = (h, A) => { let i = 1; while (i < A.length - 1 && A[i][0] < h) i++; const [h0, a] = A[i - 1], [h1, b] = A[i], u = clamp((h - h0) / (h1 - h0), 0, 1); return a + (b - a) * u * u * (3 - 2 * u); };
const VFALL_L = [[0, 505], [500, 470], [1000, 500], [1700, 452], [2300, 500], [2700, 470], [3380, 520], [3486, 494], [3502, 478], [3506, 300], [3600, 270], [4600, 262], [4760, 318], [6500, 322], [6700, 498], [7300, 505], [7302, 505]];
const VFALL_R = [[0, 1080], [2300, 1050], [3000, 1000], [3180, 972], [3440, 985], [3482, 1040], [3498, 1056], [3502, 1424], [3600, 1452], [4540, 1440], [4740, 792], [6500, 786], [6700, 652], [7300, 650], [7302, 650]];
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
  if (!st.tree && t > 0.8) { st.tree = { y: vfallY(900), v: 200, x: 690, a: 0.2 }; Sfx.play('vfallRumble'); } if (st.tree && !st.tree.done) { const q = st.tree; q.v += 900 * dt; q.y += q.v * dt; q.a += dt * 1.6; if (q.y > vfallY(20)) { q.done = 1; Sfx.play('vfallCrash'); fxShake(0.4); FX.splash(q.x, vfallY(24), 0.9, '#f4f2e4'); FX.splash(q.x - 70, vfallY(20), 0.7, '#f4f2e4'); FX.word('KER-SPLASH!', q.x - 90, vfallY(190), '#ffffff', 30); } }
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
      const l = q.l; q.vx += clamp(dx * 214 - q.vx, -1700 * dt, 1700 * dt); let nx = q.x + q.vx * dt; if (st.blast) nx = clamp(nx, l.x0 + 14, l.x1 - 14); if (!far(nx, q.y)) q.x = nx; else q.vx = 0; q.y = l.y - VFALL.foot; if (load && o.hang > 60 && dx) q.x -= q.vx * dt * 0.5;
      if ((hop || up && q.at > 0.25) && !q.brace) { q.s = 'air'; q.vy = -580; q.l = null; q.at = 0; q.sq = 0.6; Sfx.play('vfallLeap', vfallP(q.k)); } else if (q.x < l.x0 - 4 || q.x > l.x1 + 4) { q.s = 'air'; q.l = null; q.vy = 0; q.at = 0; } else if (dn && hop) { q.s = 'air'; q.l = null; q.vy = 60; q.y += 6; }
    } else if (q.s === 'air' || q.s === 'glide') {
      if (q.s === 'glide') { q.vx += clamp(dx * 280 - q.vx, -900 * dt, 900 * dt); q.vy += clamp((dn ? 250 : up ? 92 : 138) - q.vy, -900 * dt, 900 * dt); }
      else { q.vx += clamp(dx * 268 - q.vx, -760 * dt, 760 * dt) * (q.stun > 0 ? 0.2 : 1); q.vy = Math.min(q.vy + VFALL.g * dt, 680); }
      // on the summit the wind keeps everybody over the rock, also after a bounce off the toad
      if (st.blast) { if (q.x < 330) q.vx = Math.max(q.vx, 60); if (q.x > 1170) q.vx = Math.min(q.vx, -60); }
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
  const f = q.f; if (f.how === 'none') return; f.t += dt; const u = clamp(f.t / f.T, 0, 1);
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
  if (T1.s === 'fly') { T1.t += dt; const u = clamp((b - 0.05) / (T2 + 1.5), 0, 1), X1 = 535; T1.open = 1; if (u < 0.55) { const w = e(u / 0.55); T1.h = 6480 + (8030 - 6480) * w; T1.x += (x0 - T1.x) * dt * 5; } else { const w = (u - 0.55) / 0.45; T1.h = 8030 - (8030 - 7300) * w * w; T1.x += (X1 - T1.x) * dt * 3; } T1.y = vfallY(T1.h); T1.rot = u * 9.42; if (u >= 1) { T1.s = 'belly'; T1.t = 0; T1.x = X1; T1.rot = 0; T1.sq = 1; Sfx.play('vfallCrash'); Sfx.play('vfallBoing'); fxShake(0.4); FX.dust(X1, vfallY(7300), 0, 16, 'rgba(255,240,220,0.8)'); } }
  if (T1.s === 'belly') { T1.t += dt; T1.sq = Math.max(0, (T1.sq || 0) - dt * 2.4); const top1 = vfallY(7300) - 88; for (const q of Q) if ((q.s === 'air' || q.s === 'glide' || q.s === 'stand') && Math.abs(q.x - T1.x) < 92 && q.y + VFALL.foot > top1 && q.y < vfallY(7300) && (q.vy >= 0)) { q.s = 'air'; q.l = null; q.at = 0; q.vy = -900; q.y = top1 - VFALL.foot - 1; T1.sq = 1; Sfx.play('vfallBoing'); FX.ring(q.x, top1, 60, '#fff0a0', 5, 0.3); } else if (q.s === 'glide' && vfallH(q.y) < 7345) q.s = 'air'; }
  // nobody is lost below the summit: a gust carries them back up
  for (const q of Q) if (q.s === 'air' && vfallH(q.y) < 7180 && b > T2 + 0.5) { vfallThrow(q, clamp(q.x, 420, 1080), vfallY(7520), 0.9, 'carry'); FX.leaves(q.x, q.y, 8); Sfx.play('vfallLeap', vfallP(q.k)); }
  // the sun gong
  const g = st.gong; g.sw = Math.max(0, g.sw - dt); for (const q of Q) if (!g.hit[q.k] && q.s === 'air' && st.toad.s === 'belly' && Math.hypot(q.x - 800, q.y - vfallY(7300 + 250)) < 76) { g.hit[q.k] = 1; g.sw = 1.6; Sfx.play('vfallGong', g.hit[0] && g.hit[1] ? 1 : 0); fxShake(0.25); FX.hit(800, vfallY(7550), { k: 1.1 }); FX.ring(800, vfallY(7550), 150, PCOL[q.k], 10, 0.5); FX.word('GONNNG!', 800, vfallY(7660), PCOL[q.k], 30); q.vx = -q.vx * 0.4; if (g.hit[0] && g.hit[1]) { st.won = 0.001; Sfx.play('win'); } }
  if (st.won) { st.won += dt; if ((st.fw -= dt) < 0) { st.fw = 0.3; const x = 780 + (Math.random() - 0.5) * 760, y = vfallY(7560) - Math.random() * 190, c = ['#ffd447', '#ff8f6a', '#7fe0c8', '#ff9fd0'][Math.floor(Math.random() * 4)]; FX.ring(x, y, 80, c, 5, 0.5); FX.sparks(x, y, 20, c, null, 0, 320); FX.leaves(x, y, 6, ['#ff9fd0', '#ffd447', '#ffffff']); Sfx.play('pop'); } for (const q of Q) if (q.s === 'stand' || q.s === 'air') { q.x += (800 + (q.k ? 38 : -38) - q.x) * Math.min(1, dt * 5); q.face = q.k ? -1 : 1; } for (const q of Q) if (q.s === 'stand' && st.won > 0.9 && st.won < 2.6 && q.at > 0.12 + q.k * 0.1) { q.s = 'air'; q.vy = -430; q.at = 0; } if (st.won > 3.1 && !st.over) { st.over = 1; levelClear(); } }
}
const vfallTopH = st => Math.max(vfallH(st.q[0].y), vfallH(st.q[1].y));
function vfallCam(st, snap) {
  const Q = st.q, z = st.z, ax = (Q[0].x + Q[1].x) / 2, ay = (Q[0].y + Q[1].y) / 2, dy = Math.abs(Q[0].y - Q[1].y), T1 = st.toad; let w = [960, 940, 1000, 960, 930, 1080][z] + Math.max(0, dy - 200) * 0.8, cx = ax, cy = ay - 58;
  if (z === 0) { cx = ax + 60; if (vfallTopH(st) < 330) cy = Math.max(cy, vfallY(230)); } if (z === 1) cx = ax + 30; if (z === 2) { cx = ax * 0.5 + 745 * 0.5; cy = ay - 70; } if (z === 3) cx = ax * 0.7 + 850 * 0.3; if (z === 4) { cx = 556; cy = ay + (T1.s === 'wake' ? 90 : 54); } if (z === 5) { w = st.land[0] && st.land[1] || st.won ? 960 : 1180; if (Q.some(q => q.s === 'fly')) { w = 1100; cy = ay - 60; } else cy = Math.min(ay + 40, vfallY(7300) - 200); cx = st.land[0] && st.land[1] ? 720 : ax; }
  const k = snap ? 1 : 0.03; st.cw = snap ? w : st.cw + (w - st.cw) * 0.02; st.cx = snap ? cx : st.cx + (cx - st.cx) * k; const ky = snap ? 1 : z === 5 && Q.some(q => q.s === 'fly') ? 0.09 : 0.045; st.cy = snap ? cy : st.cy + (cy - st.cy) * ky; const h = st.cw * H / W; let x = clamp(st.cx - st.cw / 2, -170, VFALL.W + 120 - st.cw), y = Math.min(st.cy - h / 2, VFALL.H + 60 - h);
  Cam.show(x, y, st.cw, h, 0.4); if (Cam.shot) { Cam.shot.wide = Cam.wide = true; Cam.shot.min = 0.5; } if (snap || 1) { const t = Cam.want(); Cam.cx = t.cx; Cam.cy = t.cy; Cam._z = t.z; if (snap) Cam.place(); }
}

/* ---------- (the pictures: waterfall-climb-art.js) ---------- */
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
  opening(st) { vfallCam(st, true); },
  step(dt) { vfallTick(G.mst, dt); },
  test: { VFALL, Y: vfallY, H: vfallH, on: vfallOn, wet: vfallWet },
  backdrop() {
    if (artPlain()) return false; const st = G.mst, V = Cam.view(); if (!st.C) return false; const hM = vfallH(V.y + V.h / 2), fl = k => V.y + V.h - 130 + k * 620;
    // (inside the mountain its own rock fills the picture)
    JK.treetops(() => { if (vfallH(V.y + V.h) < 3700) JK.scene('w17gorge', fl(clamp(hM / 3500, 0, 1))); if (hM > 6350) JK.scene('w17summit', V.y + V.h - 120 + clamp((hM - 7300) / 1000, -0.4, 1) * 560, -1e4, -1e5, 1e5, vfallY(6660)); }); return true;
  },
  draw() { JK.scout(['w17gorge', 'w17summit']); Quill.bare(() => vfallDraw(G.mst)); }, drawTop() { Quill.bare(() => vfallFront(G.mst)); }, hud() { vfallHud(G.mst); },
};
{
  const LV = LEVELS.find(l => l.name === 'Waterfall Climb'), rows = Math.ceil((VFALL.H + 240) / T), cols = VFALL.W / T;
  Object.assign(LV, {
    kind: 'team', mode: 'waterfall', drawn: true, loadScene: 'w17gorge', ownStep: true, big: true, recordName: 'Waterfall Climb 2', noFalls: true, music: 'bigfalls',
    cam: { zoom: 1.12, min: 0.6, look: 0, pad: [100, 100], leash: false }, scenes: ['w17gorge', 'w17summit'], theme: { scene: 'w17gorge', stoneLook: 'none', life: '', motes: '' }, act: { label: 'hold tight' },
    legend: MODES.waterfall.legend, tip: 'One rope, two climbers. Keep pushing at the edge of a creeper to leap. Hold on tight when it roars!',
    switches: {}, signs: [], map: Array.from({ length: rows }, (_, y) => (y === rows - 12 ? '.......1.2'.padEnd(cols, '.') : '.'.repeat(cols))),
  });
}
