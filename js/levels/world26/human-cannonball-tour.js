/* Pip & Bo - 26-3 Human Cannonball Tour (rebuilt Dec 2026): one long flight over the fair, through the clouds and home.
   Pip is the cannonball: shot out of a cannon in a helmet and a cape, and from then on hardly ever on the ground.
   Bo drives the net truck underneath: its trampoline sends Pip up again, and a heave at the right moment much higher.
   1 The First Shot      a cannon in front of the big top; Pip bounces along over the fair
   2 The Animal Camp     down the giraffe's neck, up on the elephants' water, the seals' balls, hoops of fire
   3 The Triple Cannon   from cannon to cannon, each one bigger; Bo drives into the last one too: BOOM!
   4 Above the Clouds    the truck drives on the clouds; star bells that play a tune, balloons to bounce on
   5 Fireworks!          down under parachutes into the night; Bo lights the fuses, Pip bursts the rockets
     and the golden star on the big top's roof, too high for a plain bounce
   Pip in the air: ◀ ▶ steer, holding ▲ opens the cape (a slow glide), ▼ dives, the action is a BURST: a short dash that
   homes in on what is near. One burst until the next net, target or roof (then the cape is gold again).
   Everything Pip can hit reacts, throws Pip up again and gives the burst back, so a good flier hops from target to target.
   Everything stands along one curve, the road: hcAt(c, x) is its height and slope; `up` is px above it.
   Both are needed: gates only open with Bo's pedal and Pip's burst, cannons only fire for Pip, only Bo can light fuses. */
'use strict';

const HCAN = {
  base: 2560, sky: 1060, cols: 1230, rows: 100, g: 820, bounce: 690, heave: 905, glide: 118, vx: 400, burst: 860, burstT: 0.25, reach: 300,
  net: 98, netW: 84, truck: 640, r: 18, seat: 58, S: 1.6,
};

// the course, drawn with a pen that walks right along the road
function hcBuild() {
  const c = { N: [[-1200, HCAN.base], [0, HCAN.base]], T: [], sec: [], gaps: [], seg: 0, stars: 0, hits: 0 }; let x = 0, y = HCAN.base, id = 0;
  const HIT = { bunch: 1, bell: 1, duck: 1, pinata: 1, ball: 1, sbell: 1, lamp: 1, kite: 1, hoop: 1, rocket: 1 };
  const q = {
    get x() { return x; }, sec(look) { c.sec.push({ x, look }); }, go(w, dy = 0) { x += w; y += dy; c.N.push([x, y]); return q; }, hill(w, h) { return q.go(w / 2, -h).go(w / 2, h); },
    put(kind, dx = 0, up = 0, o = {}) { const t = Object.assign({ id: id++, kind, x: x + dx, up, st: 0, t: 0 }, o); c.T.push(t); if (HIT[kind]) c.hits++; return t; },
    // n stars along an arc from dx, w wide, its top h above its ends
    arc(dx, up, n, w, h = 0) { for (let i = 0; i < n; i++) { const u = n > 1 ? i / (n - 1) : 0.5; q.put('star', dx + u * w, up + Math.sin(u * 3.1416) * h); c.stars++; } return q; },
    gap(w) { c.gaps.push([x, x + w]); return q.go(w); },
  };
  // 1 over the fair
  q.sec('fair'); c.start = q.put('gun', 300, 168, { look: 'first', a: 0.86, v: 900 }); q.go(1500).put('geese', 640); q.arc(-1060, 330, 9, 900, 130); q.put('bunch', -640, 540); q.put('bunch', -300, 400, { v: 1 });
  q.put('bell', 330, 330, { v: 0 }); q.put('bell', 640, 400, { v: 1 }); q.put('bell', 950, 470, { v: 2 }); q.go(1300); q.arc(-250, 560, 5, 420, 50); q.arc(-900, 42, 5, 260); q.go(300).hill(640, 60);
  c.wheel = q.put('wheel', 60, 330, { r: 220 }); q.arc(-160, 640, 7, 440, 60); q.put('hay', 260); q.go(560); q.put('ducks', 330, 392, { w: 420 }); for (let i = 0; i < 3; i++) q.put('duck', 150 + i * 180, 392, { v: i, x0: q.x + 330, w: 420, k: i / 3 }); q.go(800); q.arc(-360, 42, 4, 200);
  q.put('tent', 160, 236, { w: 330, v: 0 }); q.put('pinata', 620, 380, { hp: 3 }); q.put('bunch', 330, 500, { v: 2 }); q.go(760); q.put('geese', 120); q.arc(120, 470, 5, 320, 60); q.put('bunch', 520, 420, { v: 3 }); q.go(1050); q.put('gate', 0, 350, { look: 'clown' }); q.go(420);
  // 2 the animal camp
  q.sec('camp'); q.arc(-120, 420, 4, 260, 40); q.put('giraffe', 420, 420); q.arc(900, 420, 6, 380, 110); q.go(900); q.put('hay', 60); q.put('ball', 560, 330, { v: 0 }); q.put('ball', 860, 400, { v: 1 }); q.put('ball', 1160, 330, { v: 2 }); q.arc(620, 560, 6, 520, 50); q.go(1300).hill(500, -50);
  { const p = q.put('pedal', 60, 0, { look: 'drum' }); const a = q.put('jet', 420, 0, { h: 640, v: 0 }), b = q.put('jet', 700, 0, { h: 640, v: 1 }); p.to = [a, b]; for (const d of [420, 700]) for (let i = 0; i < 4; i++) { q.put('star', d, 330 + i * 86); c.stars++; } q.put('bunch', 560, 660, { v: 1 }); } q.go(980); q.put('geese', 60, 0, { who: 'pig' });
  q.put('hoop', 260, 330); q.put('hoop', 520, 400); q.put('hoop', 780, 330); q.arc(300, 42, 5, 280); q.go(1000); q.put('tent', 120, 236, { w: 330, v: 1 }); q.put('pinata', 560, 390, { hp: 3, v: 1 }); q.arc(260, 500, 4, 240, 30); q.put('bunch', 860, 440, { v: 0 }); q.go(1240); q.put('gate', 0, 350, { look: 'lion' }); q.go(420);
  // 3 the triple cannon
  q.sec('guns'); q.arc(-60, 340, 4, 260, 40); const A = q.put('gun', 460, 236, { look: 'a' }), B = q.put('gun', 1060, 380, { look: 'b' }), C = q.put('gun', 1840, 560, { look: 'c' }); A.to = B; B.to = C; c.hits += 2; /* (from cannon to cannon counts as a hit) */ c.big = C; q.put('hay', 700); q.arc(640, 42, 5, 280); q.go(1560); c.ramp = q.x; q.go(900); c.blast = q.x; q.go(500); q.go(4, HCAN.sky - HCAN.base);
  // 4 above the clouds
  q.sec('sky'); c.land = q.x + 300; q.go(700); q.arc(-200, 380, 5, 400, 90); for (let i = 0; i < 6; i++) q.put('sbell', 330 + i * 250, [330, 390, 460, 460, 390, 330][i], { v: i }); q.arc(500, 42, 4, 200); q.go(900); q.gap(190); q.go(760); q.put('hotair', 40, 330, { r: 120, v: 0 }); q.put('hotair', 440, 420, { r: 120, v: 1 }); q.arc(100, 600, 6, 420, 60); q.go(260); q.gap(210); q.go(560);
  q.put('jet', 0, 0, { h: 660, v: 0, look: 'puff' }); for (let i = 0; i < 4; i++) { q.put('star', 0, 340 + i * 90); c.stars++; } q.put('kite', 260, 560, { v: 0 }); q.put('kite', 560, 480, { v: 1 }); q.put('kite', 860, 400, { v: 2 }); q.go(520); q.gap(220); q.go(420); for (let i = 0; i < 7; i++) q.put('sbell', 260 + i * 230, [320, 400, 330, 420, 350, 450, 520][i], { v: i + 3 }); q.arc(380, 42, 4, 200); q.go(720); q.gap(240); q.go(700); q.put('sbell', 0, 420, { v: 0 }); q.put('sbell', 250, 470, { v: 2 }); { const r = q.put('rainbow', 460, 430, { w: 940 }); q.go(1); for (let i = 0; i < 9; i++) { const u = 0.08 + i / 8 * 0.84; q.put('star', 459 + u * 940, 430 + 46 + Math.sin(u * 3.1416) * 200); c.stars++; } r.w = 940; } q.go(620); q.gap(230); q.go(900); q.put('sbell', 60, 470, { v: 5 }); q.go(420); q.put('hotair', 360, 360, { r: 130, v: 2 }); q.arc(180, 560, 5, 360, 50); q.go(900); c.edge = q.x; q.go(500); q.go(4, HCAN.base - HCAN.sky);
  // 5 fireworks
  q.sec('night'); c.night = q.x + 250; for (let i = 0; i < 4; i++) for (const s of [-1, 1]) { q.put('star', 250 + s * (60 + i * 14), 1180 - i * 230); c.stars++; } q.go(900);
  const fuse = (dx, L) => { const p = q.put('pedal', dx, 0, { look: 'fuse' }); p.to = L.map(([a, up], i) => q.put('rocket', dx + a, up, { v: (id + i) % 5, wait: i * 0.22 })); return p; };
  fuse(0, [[420, 330], [700, 420], [980, 500]]); q.go(700); for (let i = 0; i < 5; i++) q.put('lamp', 620 + i * 190, [380, 440, 470, 440, 380][i], { v: i }); q.arc(300, 42, 5, 280); q.go(700); q.put('geese', 80); q.go(500); fuse(0, [[340, 380], [540, 300], [740, 380], [940, 300], [1140, 380]]); q.arc(380, 520, 6, 700, 40); q.go(1160); q.put('tent', 200, 236, { w: 330, v: 0 }); q.put('bunch', 420, 470, { v: 1 }); q.arc(80, 460, 4, 260, 40); q.go(660); q.put('geese', 60, 0, { who: 'pig' }); q.go(420); fuse(0, [[380, 360], [640, 460], [900, 360], [1160, 460]]); q.go(880); q.put('tent', 180, 236, { w: 330, v: 2 }); q.arc(380, 520, 5, 300, 60); q.put('hay', 420);
  q.go(700); q.put('hoop', 140, 420); q.put('hoop', 420, 480); q.put('bunch', 700, 440, { v: 2 }); q.go(900); c.last = fuse(100, [[200, 330], [330, 440], [470, 340]]); c.last.again = true; q.go(700); c.goal = q.put('goal', 0, 740); c.end = q.x + 60; q.go(1400); c.len = q.x;
  c.T.sort((a, b) => a.x - b.x); for (const t of c.T) { t.g = hcAt(c, t.x).y; t.y = t.g - t.up; } return c;
}
function hcAt(c, x) {
  const N = c.N; let i = c.seg; while (i > 0 && x < N[i][0]) i--; while (i < N.length - 2 && x >= N[i + 1][0]) i++; c.seg = i;
  const [x0, y0] = N[i], [x1, y1] = N[i + 1], w = x1 - x0, u = clamp((x - x0) / w, 0, 1), d = (y1 - y0) / 2; if (w < 10) return { y: u < 0.5 ? y0 : y1, m: 0 }; return { y: y0 + d * (1 - Math.cos(Math.PI * u)), m: d * Math.PI / w * Math.sin(Math.PI * u) };
}
const hcH = (c, x) => hcAt(c, x).y;
const hcPit = (c, x) => { for (const g of c.gaps) if (x > g[0] && x < g[1]) return g; return null; };

Object.assign(Sfx.extra, {
  hcBoom(k = 1) { this.noise(0.5 * k, { f: 900, to: 60, vol: 0.34 }); this.tone(120, 0.5 * k, 'sine', 0.24, 34); this.noise(0.9 * k, { f: 240, to: 50, vol: 0.16 }, 0.05); },
  hcBoing(k = 1) { this.tone(140 * k, 0.36, 'sine', 0.12, 460 * k); this.tone(212 * k, 0.26, 'triangle', 0.05, 690 * k, 0.02); this.noise(0.06, { f: 500, to: 200, vol: 0.08 }); },
  hcHeave() { this.noise(0.12, { f: 700, to: 1500, vol: 0.06 }); this.tone(180, 0.12, 'triangle', 0.06, 280); },
  hcBurst() { this.noise(0.26, { f: 700, to: 3400, vol: 0.14 }); this.tone(320, 0.2, 'sawtooth', 0.035, 900); },
  hcPop() { this.noise(0.07, { f: 1700, to: 300, vol: 0.18 }); this.tone(620, 0.06, 'square', 0.03, 200); },
  hcDing(n = 0) { const f = [660, 784, 988][n % 3]; for (const [k, v] of [[1, 0.11], [2, 0.06], [3.01, 0.03]]) this.tone(f * k, 1.1, 'sine', v); this.noise(0.03, { f: 5000, to: 3000, vol: 0.06 }); },
  hcQuack() { this.tone(690, 0.08, 'sawtooth', 0.05, 520); this.tone(640, 0.09, 'sawtooth', 0.05, 470, 0.1); this.tone(1560, 0.4, 'triangle', 0.04, null, 0.02); },
  hcNote(n = 0) { const f = 523.25 * Math.pow(1.05946, [0, 4, 7, 9, 7, 12, 12, 11, 7, 16][n % 10]); this.tone(f, 1.3, 'sine', 0.1); this.tone(f * 2, 0.9, 'triangle', 0.035); this.tone(f * 3, 0.5, 'sine', 0.018, null, 0.01); },
  hcWhack(n = 0) { this.noise(0.1, { f: 1100, to: 260, vol: 0.16 }); this.tone(260 + n * 60, 0.12, 'triangle', 0.08, 150); },
  hcSpray() { this.noise(1.1, { f: 1400, to: 2600, vol: 0.09 }); this.tone(330, 0.5, 'sawtooth', 0.05, 560); this.tone(415, 0.5, 'sawtooth', 0.03, 700, 0.05); },
  hcRip() { this.noise(0.4, { f: 3400, to: 600, vol: 0.2 }); this.tone(520, 0.25, 'triangle', 0.05, 900); },
  hcClunk() { this.noise(0.08, { f: 340, to: 140, vol: 0.16 }); this.tone(120, 0.14, 'square', 0.05, 80); },
  hcTick() { this.tone(980, 0.04, 'square', 0.03); },
  hcFwump() { this.noise(0.24, { f: 420, to: 120, vol: 0.18 }); this.tone(130, 0.2, 'sine', 0.09, 60); },
  hcWhistle() { this.tone(900, 0.8, 'sine', 0.035, 2200); this.noise(0.5, { f: 3000, to: 5000, vol: 0.025 }); },
  hcCrack(k = 1) { this.noise(0.35, { f: 1500, to: 120, vol: 0.2 * k }); this.tone(170, 0.3, 'sine', 0.12 * k, 60); for (let i = 0; i < 9; i++) this.noise(0.04, { f: 5200, to: 3000, vol: 0.045 * k }, 0.16 + i * 0.05 + Math.random() * 0.03); },
  hcFuse() { this.noise(0.5, { f: 4200, to: 3400, vol: 0.05 }); },
  hcCape() { this.noise(0.2, { f: 420, to: 900, vol: 0.07 }); },
  hcGoose() { for (let i = 0; i < 3; i++) this.tone(430 + (i % 2) * 80, 0.1, 'sawtooth', 0.045, 330, i * 0.11); },
  hcCheer(k = 1) { for (let i = 0; i < 6; i++) this.noise(0.9 + i * 0.12, { f: 850 + i * 250, to: 700 + i * 190, vol: 0.022 * k }); },
});
MODES.cannonball = {
  legend: { pip: '<kbd>A</kbd><kbd>D</kbd> steer <kbd>W</kbd> hold to glide <kbd>S</kbd> dive', bo: '<kbd>←</kbd><kbd>→</kbd> drive <kbd>↑</kbd> hop' },
  medals: { bronze: 'Bring the golden star down', goals: [{ key: 'time', gold: 105, silver: 160 }, { key: 'hits', gold: 52, silver: 36, more: true, word: 'target' }, { key: 'flops', gold: 2, silver: 7, word: 'flop' }] },
  medalValues() { const s = G.mst; return { hits: s.n.hit, flops: s.n.flop }; },
  stats() { const s = G.mst; return [['Targets hit', s.n.hit + ' of ' + s.c.hits], ['Stars', s.n.star + ' of ' + s.c.stars], ['Longest chain', s.n.best], ['Big heaves', s.n.heave], ['Flops', s.n.flop]]; },
  test: { HCAN, build: hcBuild, H: hcH, at: hcAt },

  setup(st) {
    const was = this.course, c = this.course = hcBuild(); if (was) for (const k of ['lands', 'deco', 'puffs', 'banks']) c[k] = was[k]; for (const t of c.T) Object.assign(t, { hits: 0, sw: 0, sv: 0, on: 0 });
    const s = c.start; Object.assign(st, { c, t: 0, part: -1, n: { hit: 0, star: 0, flop: 0, best: 0, heave: 0 }, told: {}, chain: 0, slow: 1, bow: 0, cheer: 0.6, scene: null, hi: 420, tries: 0, fw: [], fwT: 0, wall: 0, tune: 0,
      P: { x: s.x, y: s.y, vx: 0, vy: 0, m: 'gun', q: s, t: 0, charge: 1, burst: 0, aim: null, air: 0, rot: 0, open: 0, dive: false, face: 1, sinceNet: 9, dizzy: 0, trail: [], cape: null },
      T: { x: 1010, y: HCAN.base, vx: 0, hop: 0, vy: 0, on: true, rot: 0, sp: 0, sv: 0, heave: 0, cd: 0, net: 0, nv: 0, roll: 0, stun: 0, m: 'road', face: 1, safe: 1010, t: 0, gold: 0 } });
    P26.cheer = 0.6; this.seat(st);
  },
  // the middle of the net's cloth
  net(st) { const T0 = st.T; return { x: T0.x - 20, y: T0.y - HCAN.net - T0.net }; },
  seat(st) {
    const [a, b] = G.players, P = st.P, T0 = st.T; a.alive = b.alive = true; a.noShade = b.noShade = true; a.hide = b.hide = true; a.x = P.x - 11; a.y = P.y - 13; a.vx = P.vx; a.vy = P.vy; a.grounded = P.m !== 'fly'; a.face = P.face;
    b.x = T0.x + HCAN.seat - 11; b.y = T0.y - 66 + T0.sp; b.vx = T0.vx; b.vy = 0; b.grounded = true; b.face = 1;
  },

  idle(dt) { this.seat(G.mst); this.look(G.mst, dt); },
  step(dt) {
    const st = G.mst, [a, b] = G.players, P = st.P, T0 = st.T; if (st.done) return; st.t += dt; st.slow = approach(st.slow, 1, dt * 1.6); const d2 = dt * st.slow, live = !st.bow && !st.scene;
    const jump = a.pendingJump && live, act = a.pendingAct && live, bj = b.pendingJump && live, ba = b.pendingAct && live; a.pendingJump = b.pendingJump = a.pendingAct = b.pendingAct = false; const ia = live || st.scene && st.scene.k === 'drop' ? a.input : {}, ib = live || st.scene && st.scene.k === 'drop' ? b.input : {};
    if (st.scene) this.show(st, ia, ib, d2); else if (st.bow) this.finale(st, dt); else { this.drive(st, ib, bj, ba, d2); this.pip(st, ia, jump, act, d2); }
    this.things(st, d2); this.story(st, dt); for (const f of st.fw) f.t += dt; st.fw = st.fw.filter(f => f.t < 2.6); P.trail.unshift([P.x, P.y]); if (P.trail.length > 40) P.trail.pop(); this.cape(st, dt); this.seat(st); this.look(st, dt); st.cheer = Math.max(st.part === 0 && st.t < 9 ? 0.4 : 0, st.cheer - dt * 0.4); P26.cheer = st.cheer;
  },

  /* ---------- Bo: the net truck ---------- */
  drive(st, i, jump, act, dt) {
    const c = st.c, T0 = st.T, sky = st.part === 3; for (const q of ['heave', 'cd', 'stun']) T0[q] = Math.max(0, T0[q] - dt); T0.t += dt;
    if (act && T0.cd <= 0) { T0.heave = 0.32; T0.cd = 0.5; T0.nv = 460; Sfx.play('hcHeave'); if (st.P.sinceNet < 0.13 && st.P.m === 'fly' && !st.P.big) this.heaveHo(st); }
    T0.nv += (-T0.net * 330 - T0.nv * 15) * dt; T0.net = clamp(T0.net + T0.nv * dt, -34, 40);
    if (T0.m === 'lift') { const u = clamp(T0.t / 1.2, 0, 1), e = u * u * (3 - 2 * u), y1 = hcH(c, T0.safe); T0.x = T0.x0 + (T0.safe - T0.x0) * e; T0.y = T0.y0 + (y1 - T0.y0) * Math.min(1, e * 1.1) - Math.sin(u * 3.1416) * 120; T0.vx = 0; T0.rot = Math.sin(T0.t * 5) * 0.08 * (1 - u); if (u >= 1) { T0.m = 'road'; T0.on = true; T0.y = y1; T0.sv = 200; } return; }
    const x0 = T0.x, go = T0.stun > 0 ? 0 : (i.right ? 1 : 0) - (i.left ? 1 : 0), want = go > 0 ? HCAN.truck : go < 0 ? -500 : 0, k = want === 0 ? 1500 : Math.sign(want) !== Math.sign(T0.vx) && T0.vx ? 2600 : 1250; T0.gas = go; T0.vx += clamp(want - T0.vx, -k * dt, k * dt);
    // (a hop pressed a little too early waits for the wheels to land, one just after the edge still counts)
    T0.want = jump ? 0.2 : Math.max(0, (T0.want || 0) - dt); T0.coy = T0.on ? 0.17 : Math.max(0, (T0.coy || 0) - dt); if (T0.want > 0 && T0.coy > 0) { T0.want = T0.coy = 0; T0.on = false; T0.vy = sky ? -520 : -440; T0.sv = -90; Sfx.play('hcBoing', 0.7); FX.dust(T0.x - 60, T0.y, -1, 5); FX.dust(T0.x + 60, T0.y, 1, 5); }
    T0.x += T0.vx * dt; const stop = this.barrier(st); if (T0.x > stop) { if (T0.vx > 160) { T0.sv = 80; Sfx.play('hcClunk'); } T0.x = stop; T0.vx = Math.min(0, T0.vx); } const back = Math.max(700, st.P.x - 1500, st.from || 0); if (T0.x < back) { T0.x = back; T0.vx = Math.max(0, T0.vx); }
    const pit = hcPit(c, T0.x), g = pit ? Infinity : hcH(c, T0.x);
    if (T0.on) { if (g === Infinity) { T0.on = false; T0.vy = 40; } else { const m = hcAt(c, T0.x).m; if (T0.vx * m < -999) T0.on = false; T0.y = g; } } else { T0.vy += (sky ? 900 : 1250) * dt; T0.y += T0.vy * dt; if (g < Infinity && T0.y >= g) { if (T0.y - g > 60) { T0.x = x0 - Math.sign(T0.vx) * 4; T0.vx *= -0.3; } else { T0.sv = Math.min(340, T0.vy * 0.5); T0.y = g; T0.on = true; T0.vy = 0; if (sky) FX.smoke(T0.x, g, 8, 'rgba(255,250,244,0.85)', 16); else { FX.dust(T0.x - 60, g, -1, 4); FX.dust(T0.x + 60, g, 1, 4); } Sfx.play('land'); } } if (T0.y > hcH(c, T0.x) + 420) { st.n.flop++; G.falls++; Object.assign(T0, { m: 'lift', t: 0, x0: T0.x, y0: T0.y }); T0.tries = Math.abs((T0.fellAt || -9999) - T0.x) < 500 ? T0.tries + 1 : 1; T0.fellAt = T0.x; { const q = c.gaps.find(z => T0.x > z[0] - 60 && T0.x < z[1] + 60); if (q && T0.tries > 2) T0.safe = q[1] + 150; } /* (the third time the balloons carry the truck over) */ Sfx.play('hcPop'); FX.word('Whoops!', T0.x, hcH(c, T0.x) - 60, '#fff0c4', 34); } }
    if (T0.on && !hcPit(c, T0.x + 130) && !hcPit(c, T0.x - 110)) T0.safe = T0.x;
    T0.sv += (-T0.sp * 260 - T0.sv * 12) * dt; T0.sp = clamp(T0.sp + T0.sv * dt, -9, 15); T0.rot += (Math.atan(T0.on ? hcAt(c, T0.x).m : 0) + clamp(-T0.vx + (T0.pv || 0), -30, 30) * 0.0018 - T0.rot) * Math.min(1, dt * 11); T0.pv = T0.vx; T0.roll += T0.vx * dt / 19;
  },
  // how far the truck can go right now
  barrier(st) { const c = st.c; for (const t of c.T) if (t.kind === 'gate' && t.st < 2 && t.x > st.T.x - 40) return t.x - 128; if (st.P.m !== 'load' && c.ramp > st.T.x - 60 && st.part < 3) return c.ramp - 60; return c.end - 190; },
  heaveHo(st) { const P = st.P; P.big = 1; P.vy = -HCAN.heave; st.n.heave++; FX.word('Heave-ho!', P.x, P.y + 30, '#ffe27a', 34); FX.ring(P.x, P.y + 20, 60, '#ffe27a', 6, 0.35); FX.sparks(P.x, P.y + 20, 14, '#ffe08a'); Sfx.play('hcBoing', 1.4); st.cheer = Math.max(st.cheer, 0.6); rumble(0, 0.4, 0.5, 140); rumble(1, 0.4, 0.5, 140); Cam.punch(0.03); },

  /* ---------- Pip: the cannonball ---------- */
  pip(st, i, jump, act, dt) {
    const c = st.c, P = st.P, T0 = st.T; P.t += dt; P.sinceNet += dt; P.dizzy = Math.max(0, P.dizzy - dt); if (P.m === 'gun') return this.inGun(st, i, jump || act, dt); if (P.m === 'shot') return this.shot(st, dt); if (P.m === 'ride') return this.neck(st, dt); if (P.m === 'load') { const m = this.mouth(c.big); P.x = m.x; P.y = m.y + 24; P.vx = P.vy = 0; return; }
    if (P.m === 'lift') { const u = clamp(P.t / 1.1, 0, 1), e = u * u * (3 - 2 * u), n = this.net(st), tx = clamp(n.x + 30, 0, this.wallX(st) - 60), ty = n.y - 250; P.x = P.x0 + (tx - P.x0) * e; P.y = P.y0 + (ty - P.y0) * e - Math.sin(u * 3.1416) * 60; P.vx = T0.vx * 0.5; P.vy = 0; P.rot = Math.sin(P.t * 6) * 0.15; if (u >= 1) { P.m = 'fly'; P.charge = 1; P.rot = 0; Sfx.play('hcPop'); } return; }
    P.air += dt; const dir = (i.right ? 1 : 0) - (i.left ? 1 : 0); if (dir) P.face = dir;
    if (act && P.charge && P.burst <= 0) this.burst(st, i, dir);
    if (P.burst > 0) {
      P.burst -= dt; const q = P.aim; if (q && (!q.st || q.kind === 'gate' && q.st === 1)) { const gun = q.kind === 'gun' ? this.mouth(q) : q, tx = q.kind === 'gate' ? (Math.abs(P.y - q.y) > 44 ? q.x - 74 : q.x + 60) : gun.x, d = Math.hypot(tx - P.x, gun.y - P.y) || 1; P.vx = (tx - P.x) / d * HCAN.burst; P.vy = (gun.y - P.y) / d * HCAN.burst; } if (P.burst <= 0) { P.vx = clamp(P.vx * 0.55, -260, 440); P.vy *= 0.45; P.aim = null; }
    } else {
      const open = !!i.jump && P.vy > -60 && !i.down; if (open && P.open < 0.2 && !P.wasOpen) Sfx.play('hcCape'); P.wasOpen = open; P.open += ((open ? 1 : 0) - P.open) * Math.min(1, dt * 12); P.dive = !!i.down && P.vy > -420; const vm = open ? HCAN.vx + 50 : HCAN.vx, tv = dir ? (dir > 0 ? vm : -300) : P.vx * (1 - dt * 0.5); P.vx += clamp(tv - P.vx, -950 * dt, 950 * dt);
      if (open) { P.vy += HCAN.g * 0.35 * dt; if (P.vy > HCAN.glide) P.vy += (HCAN.glide - P.vy) * Math.min(1, dt * 9); } else P.vy = Math.min(P.dive ? 1050 : 760, P.vy + HCAN.g * (P.dive ? 2.6 : 1) * dt);
    }
    // never too far from the truck, and not above the picture
    const far = P.x - T0.x; if (far > 760 && P.vx > 0) P.vx -= Math.min(P.vx, (far - 760) * 6 * dt + 60 * dt); if (far < -640 && P.vx < 160) P.vx += 1200 * dt; { const w = c.big.x + 260; if (st.part < 3 && P.x > w && P.vx > -200) P.vx -= Math.min(P.vx + 200, 2600 * dt); } const g = hcH(c, clamp(P.x, 0, c.len)), y0 = P.y; if (P.y < g - 900) P.vy = Math.max(P.vy, 60);
    P.x += P.vx * dt; P.y += P.vy * dt; this.walls(st); this.hitThings(st, dt); if (P.m !== 'fly') return;
    // the net
    const n = this.net(st), w = HCAN.netW + (T0.gold ? 46 : 0) + 14; if (P.vy > 0 && T0.m === 'road' && P.y + HCAN.r >= n.y && y0 + HCAN.r <= n.y + 34 + P.vy * dt && Math.abs(P.x - n.x) < w) return this.bounce(st, n);
    if (P.y + HCAN.r > g || P.y > g + 200) this.flop(st, g);
  },
  bounce(st, n) {
    const P = st.P, T0 = st.T, deep = P.vy; P.y = n.y - HCAN.r; P.big = 0; P.air = 0; P.charge = 1; P.burst = 0; P.aim = null; P.sinceNet = 0; P.vx = P.vx * 0.5 + T0.vx * 0.42; st.n.best = Math.max(st.n.best, st.chain); st.chain = 0; T0.nv = -Math.min(620, 260 + deep * 0.5); T0.sv = 90; T0.missed = 0;
    if (T0.heave > 0) this.heaveHo(st); else { P.vy = -HCAN.bounce - (P.dive ? 100 : 0); Sfx.play('hcBoing'); FX.ring(P.x, n.y, 44, '#ffffff', 4, 0.26); } rumble(0, 0.2, 0.3, 80);
  },
  burst(st, i, dir) {
    const P = st.P; let dx = dir, dy = (i.down ? 1 : 0) - (i.jump || i.up ? 1 : 0); if (!dx && !dy) { dx = P.face; dy = P.vy > 0 ? 0.1 : -0.35; } const l = Math.hypot(dx, dy), ang = Math.atan2(dy, dx); let best = null, bs = 1e9;
    for (const q of st.c.T) { if (q.x > P.x + 420) break; if (q.x < P.x - 420 || !this.aimable(st, q)) continue; const at = q.kind === 'gun' ? this.mouth(q) : q, X = at.x - P.x, Y = at.y - P.y, d = Math.hypot(X, Y), a = Math.abs(Math.atan2(Math.sin(Math.atan2(Y, X) - ang), Math.cos(Math.atan2(Y, X) - ang))); if (d > HCAN.reach + (q.kind === 'goal' ? 40 : 0) || a > 1.05) continue; const s = d * (1 + a); if (s < bs) { bs = s; best = q; } }
    P.aim = best; P.burst = best ? Math.max(0.12, Math.hypot(best.x - P.x, best.y - P.y) / HCAN.burst + (best.kind === 'gate' ? 0.2 : 0.06)) : HCAN.burstT; P.vx = dx / l * HCAN.burst; P.vy = dy / l * HCAN.burst; P.charge = 0; P.dive = false; Sfx.play('hcBurst'); FX.ring(P.x, P.y, 36, '#fff3c4', 5, 0.25); FX.sparks(P.x, P.y, 9, '#ffd76a', ang + 3.14, 0.5, 300); Cam.kick(-dx * 5, -dy * 5);
  },
  aimable(st, q) { const k = q.kind; return k === 'gate' ? q.st === 1 : k === 'gun' ? q !== st.c.start && !q.used : k === 'rocket' ? q.on > 0.35 && !q.st : k === 'goal' ? !q.st : k === 'rainbow' ? !q.used : !q.st && !q.done && (k === 'bunch' || k === 'bell' || k === 'duck' || k === 'pinata' || k === 'ball' || k === 'sbell' || k === 'lamp' || k === 'kite' || k === 'hoop'); },
  // whatever is hit throws Pip up again and gives the burst back
  hop(st, q, k = 1) { const P = st.P, was = P.burst > 0; P.burst = 0; P.aim = null; P.charge = 1; P.vy = Math.min(P.vy, -(was ? 540 : 460) * k); P.vx = clamp(P.vx * (was ? 0.42 : 0.9), -300, 420); P.dive = false; P.air = 0; },
  score(st, q, word, col) { st.n.hit++; st.chain++; st.n.best = Math.max(st.n.best, st.chain); st.cheer = Math.max(st.cheer, 0.4 + st.chain * 0.1); FX.word(st.chain > 2 && st.chain % 2 ? st.chain + ' in a row!' : word, q.x, q.y - 44, col || '#fff0c4', st.chain > 2 ? 32 : 26); if (st.chain > 3) Sfx.play('hcCheer', 0.6); hitStop(0.035); rumble(0, 0.25, 0.4, 90); },
  flop(st, g) { const P = st.P, T0 = st.T; st.n.flop++; G.falls++; st.chain = 0; Sfx.play('hcFwump'); FX.dust(P.x, g, 0, 16, st.part === 3 ? 'rgba(255,252,246,0.9)' : undefined); FX.word(['Fwump!', 'Oof!', "I'm OK!"][st.n.flop % 3], P.x, g - 60, '#ffe0b8', 30); fxShake(0.15); rumble(0, 0.5, 0.4, 160); T0.missed = (T0.missed || 0) + 1; if (T0.missed >= 3 && !T0.gold && !(cpuSolo() && cpuOn(1))) { T0.gold = 1; HUD.say('A golden net: wider!', 2.4); } Object.assign(P, { m: 'lift', t: 0, x0: P.x, y0: g - HCAN.r, y: g - HCAN.r, vx: 0, vy: 0, burst: 0, aim: null, open: 0, dizzy: 0.8 }); },

  /* ---------- cannons ---------- */
  mouth(q) { const L = { first: 74, a: 84, b: 104, c: 190 }[q.look], a = q.look === 'c' ? 1.02 : q.ang === undefined ? 0.8 : q.ang; return { x: q.x + Math.cos(a) * L, y: q.y - Math.sin(a) * L + (q.look === 'c' ? 0 : 0) }; },
  // the angle that sends Pip from cannon q exactly into the next one
  right(q) { if (!q.to) return null; const m = this.mouth(q.to); return Math.atan2(q.y - m.y + 130, m.x - q.x); },
  // how far off the shot may be: wider with every shot into the blue, so that nobody is stuck at the cannons
  slack(st) { return 0.17 + Math.min(0.45, 0.06 * (st.duds || 0)); },
  inGun(st, i, fire, dt) {
    const P = st.P, q = P.q, first = q.look === 'first'; q.age = (q.age || 0) + dt; const r = this.right(q); if (first) { q.ang = q.a + Math.sin(st.t * 1.5) * 0.2; } else q.ang = r + Math.sin(q.age * 2.5 + 0.9) * 0.62; const m = this.mouth(q); P.x = m.x - Math.cos(q.ang) * 10; P.y = m.y + Math.sin(q.ang) * 10; P.vx = P.vy = 0; P.rot = 1.57 - q.ang; P.face = 1; P.open = 0; if (!fire || q.age < 0.25) return;
    const good = !first && Math.abs(q.ang - r) < this.slack(st); if (!first && !good) st.duds = (st.duds || 0) + 1; q.kick = 1; Sfx.play('hcBoom', first ? 0.8 : q.look === 'b' ? 1 : 0.8); FX.boom(m.x, m.y, first ? 0.8 : 1); FX.smoke(m.x, m.y, 14, 'rgba(255,248,236,0.9)', 18); FX.shards(m.x, m.y, 22, ['#a8382e', '#c8963a', '#3f6f6a', '#e6d8b4'], 420); fxShake(0.4); Cam.kick(-12 * Math.cos(q.ang), 12 * Math.sin(q.ang)); hitStop(0.06); rumble(0, 0.8, 0.7, 260); FX.word('Boom!', m.x + 20, m.y - 60, '#ffe27a', 44); st.cheer = 1; P.rot = 0; P.charge = 1; P.t = 0; P.air = 0; q.used = 0.6; q.age = 0;
    if (good) { const e = this.mouth(q.to); Object.assign(P, { m: 'shot', x0: m.x, y0: m.y, x1: e.x, y1: e.y, q: q.to, T: 0.85 }); q.used = 9; if (!q.done) { q.done = 1; st.n.hit++; } } else { const v = q.v || 760; Object.assign(P, { m: 'fly', vx: Math.cos(q.ang) * v, vy: -Math.sin(q.ang) * v, q: null }); }
  },
  shot(st, dt) { const P = st.P, u = clamp(P.t / P.T, 0, 1), x = P.x, y = P.y; P.x = P.x0 + (P.x1 - P.x0) * u; P.y = P.y0 + (P.y1 - P.y0) * u - Math.sin(u * 3.1416) * 90; P.vx = (P.x - x) / Math.max(1e-4, dt); P.vy = (P.y - y) / Math.max(1e-4, dt); P.rot += dt * 14; if (u >= 1) this.enterGun(st, P.q); },
  enterGun(st, q) {
    const P = st.P; P.rot = 0; q.sq = 1; Sfx.play('hcClunk'); Sfx.play('hcBoing', 0.7); FX.smoke(P.x, P.y, 6, 'rgba(255,240,220,0.8)', 12); FX.ring(P.x, P.y, 50, '#ffe27a', 5, 0.3); st.cheer = 1;
    if (q === st.c.big) { P.m = 'load'; P.t = 0; FX.word("Now you, Bo!", P.x, P.y - 70, '#ffe27a', 36); } else { Object.assign(P, { m: 'gun', q, t: 0, burst: 0, aim: null, charge: 1 }); q.age = 0; }
  },
  // down the giraffe's neck, along its back and up off its tail
  neck(st, dt) {
    const P = st.P, q = P.q, bow = q.kind === 'rainbow', u = clamp(P.t / (bow ? 1.75 : 0.85), 0, 1), L = this.slide(q), k = u * (L.length - 1), i = Math.min(L.length - 2, Math.floor(k)), f = k - i, x = P.x, y = P.y; P.x = L[i][0] + (L[i + 1][0] - L[i][0]) * f; P.y = L[i][1] + (L[i + 1][1] - L[i][1]) * f; P.vx = (P.x - x) / Math.max(1e-4, dt); P.vy = (P.y - y) / Math.max(1e-4, dt); P.rot = bow ? Math.atan2(P.vy, P.vx) * 0.7 : -0.3; if (Math.random() < dt * 40) FX.sparks(P.x, P.y + 14, 1, bow ? ['#ff7a6a', '#d9ab54', '#8ae08a', '#7ac8ff'][Math.floor(P.t * 9) % 4] : '#ffe08a'); if (bow && Math.floor(u * 9) !== P.note) { P.note = Math.floor(u * 9); Sfx.play('hcNote', P.note % 8); }
    if (u >= 1) { P.m = 'fly'; P.vx = 430; P.vy = -720; P.charge = 1; P.air = 0; P.rot = 0; q.kick = 1; Sfx.play('hcBoing', 1.2); FX.word('Whee!', P.x, P.y - 40, '#fff0c4', 34); st.cheer = 1; }
  },
  slide(q) { if (q.kind === 'rainbow') { if (!q.path) { q.path = []; for (let i = 0; i <= 26; i++) { const u = i / 26; q.path.push([q.x + u * q.w, q.g - q.up - Math.sin(u * 3.1416) * 200 - HCAN.r]); } } return q.path; } const p = [[-6, -402], [10, -330], [40, -262], [92, -222], [170, -212], [240, -206], [292, -222]]; return p.map(([a, b]) => [q.x + a, q.g + b - HCAN.r]); },
};
Object.assign(MODES.cannonball, {
  /* ---------- what stands along the road ---------- */
  // the wall in Pip's way: the next gate that has not been burst
  wallX(st) { for (const t of st.c.T) if (t.kind === 'gate' && t.st < 2) return t.x - 34; return Infinity; },
  walls(st) {
    const P = st.P, x = this.wallX(st); if (P.x < x) return; const q = st.c.T.find(t => t.kind === 'gate' && t.st < 2), near = Math.abs(P.y - q.y) < 84;
    if (q.st === 1 && near && (P.burst > 0 || P.vx > 330)) return this.ripGate(st, q);
    P.x = x - 1; P.vx = -Math.abs(P.vx) * 0.5 - 70; if (P.burst > 0) { P.burst = 0; P.aim = null; P.vy = -260; } q.bump = 0.5; Sfx.play(q.st && near ? 'hcBoing' : 'hcClunk'); if (!q.st) FX.word('Shut!', P.x - 30, P.y - 40, '#ffe0b8', 24);
  },
  ripGate(st, q) { const P = st.P; q.st = 2; q.t = 0; P.x = q.x + 10; P.burst = 0; P.aim = null; P.vx = 400; P.vy = Math.min(P.vy, -330); P.charge = 1; Sfx.play('hcRip'); Sfx.play('hcCheer'); FX.shards(q.x, q.y, 34, q.look === 'clown' ? ['#c9705a', '#e6d8b4', '#ecd6c4'] : ['#d9a45a', '#e6d8b4', '#b8682e'], 520); FX.word('Rrrip!', q.x + 20, q.y - 90, '#fff0c4', 44); FX.boom(q.x, q.y, 0.5); st.cheer = 1; fxShake(0.35); hitStop(0.07); Cam.kick(12, 0); rumble(0, 0.6, 0.6, 200); rumble(1, 0.4, 0.4, 160); st.from = q.x - 100; },
  wheelAt(q, i, t) { const a = t * 0.32 + i / 8 * 6.2832; return [q.x + Math.cos(a) * q.r, q.y + Math.sin(a) * q.r]; },
  // roofs, gondolas and balloons Pip can land on: [x, top, half its width, depth of the dome]
  domes(st, q, out) { const k = q.kind; if (k === 'tent') out.push([q.x, q.y, q.w * 0.5, 96, q]); else if (k === 'hotair') out.push([q.x, q.y - q.r + (q.sq || 0) * 10, q.r * 0.92, q.r * 0.5, q]); else if (k === 'wheel') for (let i = 0; i < 8; i++) { const [x, y] = this.wheelAt(q, i, st.t); out.push([x, y - 8, 46, 16, q, i]); } return out; },

  hitThings(st, dt) {
    const P = st.P, c = st.c, fly = P.m === 'fly'; if (!fly) return;
    for (const q of c.T) {
      if (q.x > P.x + 700) break; if (q.x < P.x - 700) continue; const k = q.kind, dx = q.x - P.x, dy = q.y - P.y, d = Math.hypot(dx, dy);
      if (k === 'star') { if (!q.st && d < 46) this.star(st, q); continue; }
      if (k === 'tent' || k === 'hotair' || k === 'wheel') { if (P.vy > 0 && P.burst <= 0) for (const [x, top, w, h, o, i] of this.domes(st, q, [])) { const X = P.x - x; if (Math.abs(X) > w) continue; const Y = top + (X / w) * (X / w) * h; if (P.y + HCAN.r > Y && P.y + HCAN.r < Y + 30 + P.vy * dt) { P.y = Y - HCAN.r; P.vy = -(P.dive ? 700 : 600); P.vx = clamp(P.vx + X / w * 170, -300, 430); P.charge = 1; P.air = 0; P.dive = false; q.sq = 1; q.sqI = i; Sfx.play('hcBoing', 0.85); FX.ring(P.x, Y, 34, '#ffffff', 4, 0.24); FX.word('Boing!', P.x, Y - 46, 'rgba(255,255,255,0.95)', 22); st.cheer = Math.max(st.cheer, 0.4); return; } } continue; }
      if (k === 'jet') { if (q.on > 0 && Math.abs(dx) < 58 && P.y > q.g - q.h) { P.vy += (-560 - P.vy) * Math.min(1, dt * 7); P.vx += (-P.vx * 0.6 + dx * 1.4) * dt * 3; P.charge = 1; P.air = 0; if (Math.random() < dt * 30) FX.splash(P.x, P.y + 14, 0.2, q.look === 'puff' ? '#ffffff' : '#bfe9ff'); } continue; }
      if (k === 'rainbow') { if (!q.used && Math.abs(P.x - q.x - 20) < 80 && Math.abs(P.y - q.y) < 110) { q.used = 9; P.m = 'ride'; P.q = q; P.t = 0; P.burst = 0; P.aim = null; P.open = 0; P.note = -1; Sfx.play('hcWhistle'); FX.word('Rainbow!', P.x + 40, P.y - 60, '#fff6d0', 34); st.chain++; } continue; }
      if (k === 'giraffe') { if (!q.used && Math.hypot(q.x - P.x, q.g - 420 - P.y) < 62) { q.used = 1; P.m = 'ride'; P.q = q; P.t = 0; P.burst = 0; P.aim = null; P.open = 0; Sfx.play('hcWhistle'); q.nod = 1; st.chain++; } continue; }
      if (k === 'gun') { if (q !== c.start && !(q.used > 0)) { const m = this.mouth(q); if (Math.hypot(m.x - P.x, m.y - P.y) < 74 && (P.vy > -120 || P.burst > 0)) { this.enterGun(st, q); return; } } continue; }
      if (q.st || k === 'geese' || k === 'hay' || k === 'gate' || k === 'pedal') continue;
      if (k === 'hoop') { if (Math.abs(dy) < 62 && Math.abs(dx) < 16 + Math.abs(P.vx) * dt) { q.st = 1; q.t = 0; P.charge = 1; P.vy = Math.min(P.vy, -330); P.vx = Math.max(P.vx, 340); if (P.burst > 0) { P.burst = 0; P.aim = null; } Sfx.play('hcDing', 1); Sfx.play('hcFuse'); FX.sparks(q.x, q.y, 24, '#ffb04a'); this.score(st, q, 'Whoosh!', '#ffd08a'); } continue; }
      const R = { bunch: 52, bell: 46, duck: 42, pinata: 54, ball: 48, sbell: 46, lamp: 46, kite: 50, rocket: 54, goal: 78 }[k]; if (!R || d > R) continue;
      if (k === 'rocket') { if (q.on > 0.2) this.crack(st, q); } else if (k === 'goal') { if (P.burst > 0 || d < 60) this.win(st, q); } else this.knock(st, q); return;
    }
  },
  star(st, q) { q.st = 1; q.t = 0; st.n.star++; Sfx.play('coin'); FX.glint(q.x, q.y, '#fff0a0', 11); },
  knock(st, q) {
    const P = st.P, k = q.kind;
    if (k === 'pinata') { q.hp--; q.sv += (P.vx >= 0 ? 1 : -1) * 7; q.hit = 0.3; this.hop(st, q, 0.95); P.vx = q.hp > 0 ? clamp((P.x - q.x) * 4 - 40, -220, 160) : 330; Sfx.play('hcWhack', 3 - q.hp); FX.shards(q.x, q.y, 14, ['#c06058', '#d9ab54', '#4f8a8a', '#8a9a4a'], 300); hitStop(0.05); fxShake(0.12); if (q.hp > 0) { FX.word(['', 'One more!', 'Whack!'][q.hp], q.x, q.y - 60, '#fff0c4', 28); return; } q.st = 1; q.t = 0; Sfx.play('hcCheer'); for (let i = 0; i < 5; i++) FX.shards(q.x + (i - 2) * 16, q.y, 12, ['#c06058', '#d9ab54', '#4f8a8a', '#8a9a4a', '#e6d8b4', '#6d5a80'], 480); confetti(q.x, q.y); st.candy = { x: q.x, y: q.y, g: q.g, t: 0 }; this.score(st, q, 'Candy!', '#ecd6c4'); return; }
    q.st = 1; q.t = 0; this.hop(st, q);
    if (k === 'bunch') { Sfx.play('hcPop'); Sfx.play('hcPop'); FX.shards(q.x, q.y - 10, 22, ['#a8382e', '#d9a43e', '#4f7f9a', '#c9705a', '#7d9450'], 380); this.score(st, q, 'Pop!'); }
    else if (k === 'bell') { Sfx.play('hcDing', q.v); FX.hit(q.x, q.y, { k: 0.6, col: '#ffe27a' }); this.score(st, q, 'Ding!', '#ffe27a'); }
    else if (k === 'duck') { Sfx.play('hcQuack'); FX.hit(q.x, q.y, { k: 0.5, col: '#ffe27a' }); this.score(st, q, 'Quack!', '#ffe27a'); }
    else if (k === 'ball') { Sfx.play('hcBoing', 1.3); q.st = 0; q.used = 1; q.kick = 1; if (!q.done) { q.done = 1; this.score(st, q, 'Boop!'); } }
    else if (k === 'sbell') { Sfx.play('hcNote', st.tune++); FX.ring(q.x, q.y, 54, '#fff0a0', 4, 0.5); FX.sparks(q.x, q.y, 14, '#fff0b0'); this.score(st, q, '\u266a', '#fff6cc'); }
    else if (k === 'lamp') { Sfx.play('hcNote', q.v + 2); FX.ring(q.x, q.y, 50, '#ffb45a', 5, 0.4); FX.sparks(q.x, q.y, 12, '#ffcf70'); this.score(st, q, 'Glow!', '#ffd08a'); }
    else if (k === 'kite') { Sfx.play('hcBurst'); FX.shards(q.x, q.y, 10, ['#b8553c', '#e6d8b4', '#4f8a8a'], 240); this.score(st, q, 'Loop!', '#fff0c4'); }
  },
  // a rocket goes off: the big firework is painted by the backdrop light and st.fw
  crack(st, q, wild) { q.st = 1; q.t = 0; st.fw.push({ x: q.x, y: q.y, t: 0, v: q.v, k: wild ? 0.7 : 1.15 }); Sfx.play('hcCrack', wild ? 0.5 : 1); if (wild) return; this.hop(st, q, 1.06); fxShake(0.25); this.score(st, q, 'Kaboom!', '#ffe27a'); FX.flash(q.x, q.y, 90, '#fff6d8', 0.16); },

  things(st, dt) {
    const c = st.c, P = st.P, T0 = st.T; if (st.candy) { st.candy.t += dt; if (st.candy.t > 3) st.candy = null; }
    for (const q of c.T) {
      if (q.x < T0.x - 1800) continue; if (q.x > T0.x + 2200) break; const k = q.kind; if (q.st) q.t += dt; for (const w of ['bump', 'hit', 'nod', 'used']) if (q[w] && k !== 'giraffe' && !(w === 'used' && q.used > 5)) q[w] = Math.max(0, q[w] - dt); if (q.sq) q.sq = Math.max(0, q.sq - dt * 2.4); if (q.kick) q.kick = Math.max(0, q.kick - dt * (k === 'gun' ? 1.8 : 1.2));
      if (k === 'pinata') { q.sv += (-q.sw * 26 - q.sv * 1.1) * dt; q.sw += q.sv * dt; const L = 190; q.X0 = q.X0 || q.x; q.px = Math.sin(q.sw * 0.5) * L; q.x = q.X0 + q.px * 0.55; q.y = q.g - q.up - Math.abs(q.px) * 0.12; }
      else if (k === 'duck') { if (!q.st) { const u = (st.t * 0.16 + q.k) % 1, v = u < 0.5 ? u * 2 : 2 - u * 2; q.dir = u < 0.5 ? 1 : -1; q.x = q.x0 + (v - 0.5) * q.w; q.y = q.g - q.up + Math.abs(Math.sin(st.t * 3 + q.k * 9)) * -9; } }
      else if (k === 'ball') { const u = (st.t * 0.62 + q.v * 0.33) % 1; q.y = q.g - q.up - Math.sin(u * 3.1416) * 90 - (q.kick || 0) * 40; }
      else if (k === 'kite') { if (!q.st) { q.x0 = q.x0 || q.x; q.x = q.x0 + Math.sin(st.t * 1.1 + q.v * 2) * 40; q.y = q.g - q.up + Math.sin(st.t * 2.2 + q.v * 2) * 26; } }
      else if (k === 'bunch' || k === 'sbell' || k === 'lamp') { if (!q.st) q.y = q.g - q.up + Math.sin(st.t * 1.6 + q.id) * 7; }
      else if (k === 'jet') { if (q.look === 'puff') q.on = (st.t % 4.4) < 3 ? 1 : 0; else if (q.on > 0) q.on = Math.max(0, q.on - dt); }
      else if (k === 'rocket') { if (q.fire !== undefined && !q.st) { q.fire += dt; const u = clamp((q.fire - q.wait) / 0.9, 0, 1); if (q.fire > q.wait) { if (!q.on) Sfx.play('hcWhistle'); q.on = 0.001 + u; q.y = q.g - 60 - (q.up - 60) * (1 - (1 - u) * (1 - u)) - Math.max(0, q.fire - q.wait - 0.9) * 9; } if (q.fire > q.wait + 7) { this.crack(st, q, true); if (q.last) q.st = 1; } } }
      else if (k === 'star') { if (!q.st && T0.m === 'road' && Math.abs(q.x - T0.x) < 104 && q.y > T0.y - 118) this.star(st, q); }
      else if (k === 'pedal') { if (T0.on && Math.abs(q.x - T0.x) < 74 && (!q.st || q.again && q.t > 7.4)) { q.st = 1; q.t = 0; Sfx.play('hcClunk'); T0.sv = 60; if (q.look === 'drum') { for (const j of q.to) j.on = 6.5; Sfx.play('hcSpray'); FX.word('Splash!', q.x + 60, q.g - 150, '#d8f0ff', 30); } else { for (const r of q.to) Object.assign(r, { fire: 0, st: 0, on: 0, y: r.g - 60 }); Sfx.play('hcFuse'); FX.sparks(q.x, q.g - 12, 16, '#ffd76a'); FX.word('Fssss!', q.x, q.g - 130, '#ffe27a', 28); } } }
      else if (k === 'gate') { if (!q.st && T0.on && Math.abs(q.x - 330 - T0.x) < 80) { q.st = 1; q.t = 0; Sfx.play('hcClunk'); Sfx.play('hcDing', 2); T0.sv = 60; FX.word('Open!', q.x - 60, q.y - 100, '#ffe27a', 34); st.cheer = 0.8; } }
      else if (k === 'geese') { if (!q.st && T0.m === 'road' && Math.abs(q.x - T0.x) < 96) { if (T0.on) { q.st = 1; q.t = 0; T0.vx = -190; T0.stun = 0.45; T0.sv = 160; Sfx.play(q.who === 'pig' ? 'ccMoo' : 'hcGoose'); FX.shards(q.x, q.g - 30, 14, ['#ffffff', '#f0ece4'], 260); FX.word(q.who === 'pig' ? 'Oink!' : 'Honk!', q.x, q.g - 80, '#fff0c4', 28); rumble(1, 0.4, 0.4, 140); } else if (Math.abs(q.x - T0.x) < 30) { q.st = 1; q.t = 0; q.duck = 1; Sfx.play('hcGoose'); FX.word('Phew!', q.x, q.g - 90, '#d8f0ff', 22); } } }
      else if (k === 'hay') { if (!q.st && T0.m === 'road' && Math.abs(q.x - T0.x) < 88 && T0.y > q.g - 40) { q.st = 1; q.t = 0; T0.vx *= 0.55; T0.sv = 130; Sfx.play('ccSmash'); FX.shards(q.x, q.g - 30, 30, ['#d9b254', '#b8883c', '#fff0b0'], 420); FX.word('Crunch!', q.x, q.g - 100, '#ffe9a8', 26); } }
      else if (k === 'giraffe') q.nod = Math.max(0, (q.nod || 0) - dt);
    }
    // the candy of a pinata rains down: whoever is under it gets it
    if (st.part >= 4 && !st.bow && (st.fwT -= dt) <= 0) { st.fwT = 0.9 + Math.random() * 1.5; st.fw.push({ far: 1, x: Math.random(), y: Math.random(), t: 0, v: Math.floor(Math.random() * 5), k: 0.6 }); if (Math.random() < 0.6) Sfx.play('hcCrack', 0.18); }
  },

  /* ---------- the parts ---------- */
  story(st, dt) {
    const c = st.c, P = st.P, T0 = st.T, to = (k, a, b) => { if (st.part < k) { st.part = k; T0.gold = 0; HUD.chapter(a, b); Sfx.play('hcCheer', 0.6); } }; to(0, 'The First Shot', 'Pip flies, Bo drives the net');
    if (T0.x > c.sec[1].x + 20) to(1, 'The Animal Camp', 'Mind the geese'); if (T0.x > c.sec[2].x + 20) to(2, 'The Triple Cannon', 'Shoot when it points at the next one'); if (st.scene) return;
    // both are in the giant cannon
    if (P.m === 'load' && T0.x >= c.ramp + 40) { st.scene = { k: 'boom', t: 0, x0: T0.x }; T0.vx = 0; Sfx.play('hcClunk'); return; }
    if (st.part === 3 && T0.x > c.edge && T0.m === 'road') { st.scene = { k: 'drop', t: 0, x0: T0.x, y0: T0.y, px: P.x, py: P.y, ox: 0, oy: 0 }; P.m = 'fly'; P.burst = 0; T0.vx = 0; T0.on = false; Sfx.play('hcWhistle'); FX.word('Whoooa!', P.x, P.y - 50, '#fff0c4', 40); }
  },
  show(st, ia, ib, dt) {
    const s = st.scene, c = st.c, P = st.P, T0 = st.T, t0 = s.t, at = k => t0 < k && s.t >= k; s.t += dt; T0.sv += (-T0.sp * 260 - T0.sv * 12) * dt; T0.sp = clamp(T0.sp + T0.sv * dt, -9, 15);
    if (s.k === 'boom') {
      const q = c.big, m = this.mouth(q), F = 1.9; if (s.t < F) { const u = clamp(s.t / 0.5, 0, 1); T0.x = s.x0 + u * 90; T0.y = hcH(c, T0.x) - u * u * 70; T0.rot = -0.5 * u; T0.m = u >= 1 ? 'load' : 'road'; P.x = m.x; P.y = m.y + 24; for (const [k, w] of [[0.6, '3'], [1, '2'], [1.4, '1']]) if (at(k)) { FX.word(w, m.x + 80 - w * 70, m.y - 80, '#ffe27a', 64); Sfx.play('hcTick'); Sfx.play('hcFuse'); fxShake(0.1); } return; }
      if (at(F)) { q.kick = 1; q.used = 9; FX.boom(m.x, m.y, 2.2); FX.smoke(m.x, m.y, 40, 'rgba(255,246,232,0.95)', 34); FX.shards(m.x, m.y, 70, ['#a8382e', '#c8963a', '#3f6f6a', '#e6d8b4', '#c9705a'], 900); FX.word('BOOOM!', m.x + 60, m.y - 120, '#ffe27a', 84); Sfx.play('hcBoom', 1.8); Sfx.play('hcCheer', 1.4); fxShake(0.9); hitStop(0.12); Cam.punch(0.1); rumble(0, 1, 1, 500); rumble(1, 1, 1, 500); T0.m = 'fly'; P.m = 'boom'; st.slow = 0.45; T0.net = 0; }
      const D = 3.3, u = clamp((s.t - F) / D, 0, 1), e = 1 - Math.pow(1 - u, 2.1), x1 = c.land, y1 = hcH(c, c.land), X = m.x + (x1 - m.x) * u, top = y1 - 420, Y = m.y + (top - m.y) * e + Math.pow(Math.max(0, (u - 0.62) / 0.38), 2) * (y1 - top); s.u = u; T0.vx = (X - T0.x) / Math.max(1e-4, dt); T0.x = X; T0.y = Y; T0.rot = -0.75 * (1 - u) * (1 - u) + Math.sin(s.t * 4) * 0.05; const n = this.net(st); P.x = n.x + Math.sin(s.t * 2.2) * 14 + 10; P.y = n.y - 110 - Math.sin(u * 3.14) * 120; P.rot = u < 0.8 ? s.t * 9 : 0; P.vx = 400; P.vy = -300;
      if (u > 0.5 && st.part < 3) { st.part = 3; HUD.chapter('Above the Clouds', 'Ring the star bells'); } if (Math.random() < dt * 40 && u < 0.6) FX.smoke(X - 60, Y, 1, 'rgba(255,250,240,0.8)', 16);
      if (u >= 1) { st.scene = null; Object.assign(T0, { m: 'road', on: true, y: y1, vx: 340, rot: 0, sv: 320, safe: T0.x }); Object.assign(P, { m: 'fly', vx: 330, vy: -160, rot: 0, charge: 1, burst: 0, open: 0 }); FX.smoke(T0.x, y1, 20, 'rgba(255,252,246,0.9)', 24); Sfx.play('hcFwump'); st.from = c.land - 200; }
    } else {
      const D = 4.3, u = clamp(s.t / D, 0, 1), x1 = c.night, y1 = hcH(c, x1), y0 = s.y0; s.u = u; const dx = (ia.right ? 1 : 0) - (ia.left ? 1 : 0), bx = (ib.right ? 1 : 0) - (ib.left ? 1 : 0); s.ox = clamp(s.ox + dx * 240 * dt, -130, 130); s.bx = clamp((s.bx || 0) + bx * 240 * dt, -130, 130);
      const e = u < 0.2 ? u * u * 2.4 : 0.096 + (u - 0.2) * 1.13, v = Math.min(1, e), X = s.x0 + (x1 - s.x0) * Math.min(1, u * 2.4); T0.chute = clamp((s.t - 0.7) * 3, 0, 1) * (1 - clamp((u - 0.94) * 20, 0, 1)); T0.x = X + s.bx * Math.min(1, s.t); T0.y = y0 + (y1 - y0) * v; T0.rot = Math.sin(s.t * 1.7) * 0.1 * (1 - u); const n = this.net(st), k = clamp(s.t / 0.8, 0, 1); P.x = s.px + (X + s.ox - s.px) * k; P.y = s.py + (n.y - 210 + Math.sin(s.t * 2) * 26 - s.py) * k; P.open = 1; P.wasOpen = true; P.vx = dx * 200; P.vy = 200; P.face = dx || P.face; if (s.t > 0.5) T0.m = 'fly';
      for (const q of c.T) if (q.kind === 'star' && !q.st && q.x > c.sec[4].x - 50 && (Math.hypot(q.x - P.x, q.y - P.y) < 64 || Math.hypot(q.x - T0.x, q.y - T0.y + 40) < 90)) this.star(st, q);
      if (u > 0.42 && st.part < 4) { st.part = 4; HUD.chapter('Fireworks!', 'Bo lights the fuses'); Sfx.play('hcCheer', 0.7); }
      if (u >= 1) { st.scene = null; Object.assign(T0, { m: 'road', on: true, y: y1, vx: 0, rot: 0, sv: 260, chute: 0, safe: T0.x }); Object.assign(P, { m: 'fly', vx: 60, vy: 60, charge: 1 }); FX.dust(T0.x - 60, y1, -1, 10); FX.dust(T0.x + 60, y1, 1, 10); Sfx.play('land'); st.from = c.night - 200; }
    }
  },
  win(st, q) {
    q.st = 1; q.t = 0; st.bow = 0.001; st.n.best = Math.max(st.n.best, st.chain); const P = st.P, T0 = st.T; st.end = { px: P.x, py: P.y, tx: T0.x, ty: T0.y }; Object.assign(P, { m: 'bow', burst: 0, aim: null, open: 0, rot: 0 }); Sfx.play('hcBoom', 1.2); Sfx.play('hcCheer', 1.6); for (let i = 0; i < 6; i++) Sfx.play('hcNote', i); FX.boom(q.x, q.y, 1.4); FX.shards(q.x, q.y, 60, ['#ffe27a', '#fff6cc', '#c8963a'], 700); FX.word('Ta-daaa!', q.x, q.y - 120, '#ffe27a', 64); hitStop(0.12); fxShake(0.5); st.slow = 0.4; Cam.punch(0.08); rumble(0, 0.9, 0.8, 400); rumble(1, 0.9, 0.8, 400);
  },
  // the bow: both stand on the big top's roof, under the star, with the whole sky full of fireworks
  finale(st, dt) {
    const t0 = st.bow, at = k => t0 < k && st.bow >= k, c = st.c, q = c.goal, P = st.P, T0 = st.T, E = st.end; st.bow += dt; const u = clamp((st.bow - 0.35) / 1, 0, 1), e = u * u * (3 - 2 * u), fy = q.g - 452; P.x = E.px + (q.x - 40 - E.px) * e; P.y = E.py + (fy - 13 - E.py) * e - Math.sin(e * 3.1416) * 60; P.vx = P.vy = 0; P.face = 1;
    st.bo = { x: E.tx + HCAN.seat + (q.x + 40 - E.tx - HCAN.seat) * e, y: E.ty - 60 + (fy - E.ty + 60) * e - Math.sin(e * 3.1416) * 190 }; st.cheer = 1; if ((st.fwT -= dt) <= 0) { st.fwT = 0.24 + Math.random() * 0.2; const a = Math.random() * 6.28; st.fw.push({ x: q.x + (Math.random() < 0.5 ? -1 : 1) * (270 + Math.random() * 330), y: q.y - 20 + Math.sin(a) * 190, t: 0, v: Math.floor(Math.random() * 5), k: 0.8 + Math.random() * 0.5 }); Sfx.play('hcCrack', 0.45); }
    if (Math.random() < dt * 26) confetti(q.x - 360 + Math.random() * 720, q.y - 160); for (const k of [1.4, 2.4, 3.4]) if (at(k)) Sfx.play('hcCheer', 0.9); if (st.bow > 5 && !st.done) { st.done = true; G.level.goal = { x: q.x, y: fy - 20 }; levelClear(); }
  },

  // the cape: a chain of points that hangs from Pip's neck and streams behind
  cape(st, dt) { const P = st.P, n = 8, s = HCAN.S, ax = P.x - 6 * P.face * s * 0.4, ay = P.y - 3 * s; if (!P.cape || Math.hypot(P.cape[0][0] - ax, P.cape[0][1] - ay) > 160) P.cape = Array.from({ length: n }, (_, i) => [ax - i * 5 * P.face, ay + i * 5]); const C2 = P.cape, L = 7.6; C2[0][0] = ax; C2[0][1] = ay; const t = st.t, wx = -P.vx * 0.9 - P.face * 40, wy = P.open > 0.3 ? -60 : P.vy < -100 ? 180 : 60 - P.vy * 0.35; for (let i = 1; i < n; i++) { const p = C2[i], q = C2[i - 1]; p[0] += (wx + Math.sin(t * 13 + i * 0.9) * 60) * dt; p[1] += (wy + Math.cos(t * 11 + i) * 80) * dt; const dx = p[0] - q[0], dy = p[1] - q[1], d = Math.hypot(dx, dy) || 1; p[0] = q[0] + dx / d * L; p[1] = q[1] + dy / d * L; } },

  look(st, dt) {
    const c = st.c, P = st.P, T0 = st.T; Cam.cfg.look = 0; const box = (x0, x1, y0, y1, keep = 0) => { let w = x1 - x0, h = y1 - y0; if (w > h * W / H) y0 = y1 - (h = w * H / W); else { const v = h * W / H; x1 += (v - w) * (1 - keep); x0 -= (v - w) * keep; w = v; } Cam.shot = { x: x0, y: y0, w, h, t: 1 }; };
    if (st.bow) { const q = c.goal; box(q.x - 300, q.x + 300, q.g - 960, q.g - 340 + Math.min(1, st.bow / 3) * 390, 0.5); return; }
    const s = st.scene; if (s) { st.hi = 420; if (s.k === 'boom' && s.t < 1.9) { const m = this.mouth(c.big); box(c.big.x - 420, m.x + 320, m.y - 170, c.big.g + 60, 0.5); } else { const x = (P.x + T0.x) / 2, y = (P.y + T0.y - 60) / 2, h = Math.max(620, Math.abs(P.y - T0.y) + 420), w = Math.max(h * W / H, Math.abs(P.x - T0.x) + 520); box(x - w / 2, x + w / 2, y - h / 2, y + h / 2, 0.5); } return; }
    // the bottom of the picture stays on the road; its height is how high Pip flew lately, so it doesn't pump with every bounce
    const g = hcH(c, clamp(P.x, 0, c.len)), gT = Math.max(g, hcH(c, T0.x)), alt = g - P.y; const top = P.m === 'fly' && P.vy < 0 ? alt + P.vy * P.vy / HCAN.g / 2 : alt; st.hi = Math.max(Math.min(top, 930), st.hi + (Math.max(alt, 330) - st.hi) * Math.min(1, dt * 0.35)); const hi = clamp(st.hi, 330, 930), first = P.m === 'gun' && P.q === c.start;
    const gate = c.T.find(q => q.kind === 'gate' && q.st < 2 && q.x > T0.x - 60 && q.x < T0.x + 760); let x0 = Math.min(P.x, T0.x) - 200, x1 = Math.max(P.x, T0.x) + (first ? 560 : 380), y0 = g - hi - 104; if (gate) x1 = Math.max(x1, gate.x + 230); if (P.m === 'gun' && P.q.to) { const m = this.mouth(P.q.to); x1 = Math.max(x1, m.x + 240); y0 = Math.min(y0, m.y - 190); } if (P.m === 'load') { const m = this.mouth(c.big); x1 = Math.max(x1, m.x + 240); y0 = Math.min(y0, m.y - 170); }
    if (x1 - x0 < 930) x1 = x0 + 930; if (x1 - x0 > 1700) { const m = (x0 + x1) / 2; x0 = m - 850; x1 = m + 850; } box(x0, x1, y0, gT + 62, 0.42);
  },
  hud() {
    const st = G.mst, P = st.P, T0 = st.T, c = st.c, told = st.told, once = (k, f, n = 260) => { if ((told[k] || 0) < n) { told[k] = (told[k] || 0) + 1; f(); } }; HUD.count(0, g => this.icon(g, 'target'), st.n.hit, c.hits); HUD.count(1, g => this.icon(g, 'star'), st.n.star, c.stars);
    if (G.mode !== 'play' || st.bow || st.scene) return; if (P.m === 'gun') { const r = this.right(P.q); if (r === null || Math.abs(P.q.ang - r) < this.slack(st) + 0.03) HUD.prompt(0, 'act', 'Fire!'); return; }
    const gate = c.T.find(q => q.kind === 'gate' && q.st < 2 && q.x > T0.x - 60 && q.x < T0.x + 900); if (gate && !gate.st) HUD.point(gate.x - 330, gate.g - 40, { col: PCOL[1], id: 1 }); if (P.m === 'load') { HUD.prompt(1, 'right', 'Drive in!'); return; } if (P.m !== 'fly') return;
    // at the triple cannon the truck can't go on alone: which cannon Pip has to get into, also when they are past it
    if (st.part === 2) { const A = c.T.filter(q => q.kind === 'gun' && q.to), q = P.x > (A[0].x + A[1].x) / 2 ? A[1] : A[0], m = this.mouth(q); if (Math.abs(q.x - P.x) < 1100) { HUD.point(m.x, m.y - 46, { col: PCOL[0], id: 0 }); if (P.charge && !P.burst && Math.hypot(m.x - P.x, m.y - P.y) < HCAN.reach - 30) { HUD.prompt(0, [m.x < P.x ? 'left' : 'right', 'act'], 'Burst!'); return; } } }
    if (gate && gate.st === 1 && Math.abs(P.x - gate.x) < 300 && P.charge) HUD.prompt(0, 'act', 'Burst!'); else if (P.charge && !P.burst) { for (const q of c.T) if (q.x > P.x && q.x < P.x + 250 && Math.abs(q.y - P.y) < 190 && this.aimable(st, q) && q.kind !== 'gate') { once('burst', () => HUD.prompt(0, 'act', 'Burst!'), 520); break; } }
    if (P.vy > 60 && !P.open && P.x < T0.x - 100) once('glide', () => HUD.prompt(0, 'jump', 'Hold: glide'), 330); const n = this.net(st), tl = P.vy > 0 ? (n.y - P.y) / P.vy : 9; if (tl < 0.45 && tl > 0 && Math.abs(P.x + P.vx * tl - n.x) < 140) once('heave', () => HUD.prompt(1, 'act', 'Heave!'), 420); const gs = c.T.find(q => q.kind === 'geese' && !q.st && q.x > T0.x && q.x < T0.x + 330); if (gs || c.gaps.some(g => g[0] > T0.x && g[0] < T0.x + 300)) once('hop', () => HUD.prompt(1, 'jump', 'Hop!'), 420);
    if (Math.abs(this.landX(st) - n.x) > 260 && T0.vx < 60 && !gate) once('drive', () => HUD.prompt(1, ['left', 'right'], 'Under Pip!'), 420);
  },
  // where Pip comes down to the height of the net if nothing else happens
  landX(st) { const P = st.P, n = this.net(st), g = HCAN.g, v = P.vy, h = Math.max(0, n.y - P.y - HCAN.r), T0 = P.m === 'gun' ? 1.75 : (-v + Math.sqrt(v * v + 2 * g * h)) / g; let vx = P.vx; if (P.m === 'gun') { const a = P.q.ang, V = P.q.v || 760; return P.x + Math.cos(a) * V * 1.35; } if (P.m === 'ride') return P.q.kind === 'rainbow' ? P.x + 120 + P.t * 260 : P.q.x + 292 + 430 * 1.6; if (P.m === 'shot') return P.x1; return clamp(P.x + vx * T0, 0, this.wallX(st) - 40); },
});
const HC_DEF = Object.assign({
  name: 'Human Cannonball Tour', world: 25, kind: 'team', mode: 'cannonball', ownStep: true, big: true, recordName: 'Human Cannonball Tour 2', drawn: true,
  cam: { zoom: 1.05, min: 0.6, look: 0, pad: [190, 70], y: 0.5, leash: false }, theme: { terrain: 'w26verge', scene: 'w26gold', sun: 'rgba(255,240,200,0)' }, scenes: ['w26gold', 'w26camp', 'w26clouds', 'w26show'],
  act: { label: 'burst', labels: ['burst', 'heave'] },
  jobs: {
    cannonball: { title: 'Cannonball', act: 'burst', legend: '<kbd>A</kbd><kbd>D</kbd> steer <kbd>W</kbd> hold to glide <kbd>S</kbd> dive', howTo: ['A hit gives you a new burst: hop from target to target.'] },
    driver: { title: 'Net truck', act: 'heave', legend: '<kbd>A</kbd><kbd>D</kbd> drive <kbd>W</kbd> hop', howTo: ['Heave just as Pip lands for a giant bounce.'] },
  },
  tip: 'Pip flies, Bo drives the net underneath. Hit everything in the air!', switches: {}, signs: [],
}, Land.make(HCAN.cols, HCAN.rows, m => { m.put(10, 80, '1'); m.put(33, 82, '2'); }));
