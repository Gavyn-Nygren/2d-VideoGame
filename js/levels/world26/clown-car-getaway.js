/* Pip & Bo - 26-2 Clown Car Getaway (rebuilt Dec 2026): a chase out of the tent, through the town and back into the ring.
   Pip drives, Bo stands on the roof. Every clown they pick up climbs onto the car, so a wobbling tower of clowns grows
   under Bo and carries Bo higher and higher.
   1 Show Time!            the car bursts out through the tent wall
   2 The Fairground        clowns leap from trampolines: Bo leans under them. Banners: Bo ducks and the tower folds flat.
                           Letting go after ducking shoots Bo up like a spring: to clowns on balconies and to the bell that
                           opens a gate. Animals in the way: Pip honks. The elephant throws the car over the stalls.
   3 The Old Town          the baker, whose pies they drove through, gives chase in a giant bakery van and throws pies. Bo
                           catches them (lean) and throws them back; some hit the lens: Pip's honk also runs the wiper
   4 Over the Rooftops     up a ramp, from roof to roof in the evening light
   5 By the Moon           the road falls towards an opening bridge: a long jump past the full moon
   6 Back in the Ring      round and round the ring, with the baker on a cake of five floors in the middle: five pies back
   Everything stands along one curve, the road: ccAt(c, x) is its height (y), slope (m) and bend (c). Gaps in it are pits.
   Car: x, y where the wheels touch, vx, vy, on. Tower: b[i] = how far clown i leans (each follows the one below), q = how
   tall they stand (1 .. 0.28 ducked). Whatever the level needs (gates, the ring) needs both: only Pip can drive and honk,
   only Bo can ring a bell and throw a pie. The baker waits when the car stands still. */
'use strict';

const CC = {
  base: 1150, cols: 950, rows: 53, g: 1150, gas: 440, top: 760, hop: 470, roofY: 64, seatX: -12, H: 22, duck: 0.28,
  grab: 50, pieGrab: 54, near: 520, bags: 3, need: 5, show: 9, ring: { rx: 560, ry: 74 },
};

// the road, drawn with a pen that walks right
function ccBuild() {
  const c = { N: [[-600, CC.base], [0, CC.base]], T: [], gaps: [], roofs: [], sec: [], seg: 0, clowns: 0, noses: 0 }; let x = 0, y = CC.base, id = 0;
  const q = {
    sec(look) { c.sec.push({ x, look }); }, go(w, dy = 0) { x += w; y += dy; c.N.push([x, y]); return q; }, hill(w, h) { return q.go(w * 0.5, -h).go(w * 0.5, h); }, drop(dy) { return q.go(4, dy); },
    put(kind, dx = 0, o = {}) { const t = Object.assign({ id: id++, kind, x: x + dx, st: 0, t: 0 }, o); c.T.push(t); c.clowns += kind === 'jump' ? 1 : o.clown || 0; return q; },
    nose(dx, n, up, w = 34, arch = 0) { for (let i = 0; i < n; i++) { const u = n > 1 ? i / (n - 1) : 0.5; q.put('nose', dx + i * w, { up: up + Math.sin(u * 3.1416) * arch }); c.noses++; } return q; },
    gap(w, dy = 0) { c.gaps.push([x, x + w]); return q.go(w, dy); },
    roof(w, look, dy = 0) { c.roofs.push({ x0: x, x1: x + w, look, i: c.roofs.length }); return q.go(w, dy); }, get x() { return x; }, get y() { return y; },
  };
  // 1 in the tent
  q.sec('top'); q.go(760); q.put('jump', 60, { off: 0 }); q.go(420); q.nose(-150, 4, 40, 40); q.put('jump', 120, { off: 34 }); q.go(380); c.wall = q.x; q.go(240);
  // 2 the fairground
  q.sec('fair'); q.go(260).hill(520, 70); q.nose(-420, 6, 60, 60, 40); q.put('jump', 40, { off: -40 }); q.go(420); q.put('duck', 60); q.go(420); q.put('jump', 0, { off: 46 }); q.go(340); q.put('low', 60, { up: 166, look: 'banner' }); q.go(260); q.nose(0, 5, 210, 40, 40); q.put('balcony', 210, { up: 262, clown: 1, look: 'balloon' });
  q.go(420).hill(460, 60); q.put('crate', -30); q.nose(-90, 3, 120, 60, 24); q.go(360); q.put('jump', 0, { off: -56 }); q.go(300); q.put('elephant', 200); for (let i = 0; i < 9; i++) { const s = 0.2 + i * 0.15; q.put('nose', 50 + 640 * s, { up: 900 * s - 575 * s * s + 30 }); c.noses++; } q.put('balcony', 640, { up: 520, clown: 1, look: 'balloon' }); q.go(1260); q.put('jump', 60, { off: 50 }); q.go(360); q.put('low', 40, { up: 166, look: 'banner' }); q.go(520); q.put('gate', 0, { look: 'fair' }); q.go(330);
  // 3 the old town
  q.sec('town'); q.go(300, -30); q.put('smash', 40, { look: 'pies' }); q.nose(90, 3, 50, 40); q.go(520); c.baker = q.x; q.hill(560, 54); q.put('jump', 60, { off: 40 }); q.go(420); q.put('low', 0, { up: 170, look: 'wash' }); q.go(260); q.put('balcony', 40, { up: 330, clown: 2, look: 'window' }); q.nose(0, 3, 240, 40, 20); q.go(420, 40); q.put('cow', 40); q.go(460); q.put('smash', 0, { look: 'fruit' }); q.nose(40, 3, 50, 40);
  q.go(360, -70); q.put('jump', 80, { off: -60 }); q.go(420); q.put('crate', 60, { look: 'barrel' }); q.go(320); q.put('low', 60, { up: 170, look: 'arch' }); q.go(360, 60); q.put('balcony', 0, { up: 340, clown: 2, look: 'window' }); q.go(300); q.put('smash', 0, { look: 'fruit' }); q.nose(40, 3, 50, 40); q.go(260); q.put('jump', 60, { off: 60 }); q.go(520); q.put('gate', 0, { look: 'town' }); q.go(360);
  // 4 over the rooftops: up the ramp of a removal van
  q.go(200); q.put('boost', 20); c.ramp = [q.x + 120, q.x + 420]; c.back = [q.x - 120]; q.go(120).go(300, -190); q.sec('roof'); q.nose(20, 6, 90, 60, 90); q.gap(300, 40);
  q.roof(560, 0); q.put('crate', -230, { look: 'chimney' }); q.nose(-20, 4, 90, 50, 40); q.gap(170, -20); q.roof(620, 1); q.put('jump', -420, { off: 30, look: 'chimney' }); q.put('low', -190, { up: 166, look: 'wash' }); q.gap(170, 30); q.roof(520, 2, -30); q.put('duck', -200, { who: 'pigeon' }); q.nose(-20, 4, 90, 50, 40); q.gap(180, -30); q.roof(560, 3); q.put('balcony', -260, { up: 330, clown: 1, look: 'vane' }); q.gap(170, 20); q.roof(640, 4); q.put('crate', -420, { look: 'chimney' }); q.put('jump', -150, { off: -60, look: 'chimney' }); q.nose(-10, 4, 90, 50, 40); q.gap(180, 20); q.roof(860, 5); q.put('gate', -170, { look: 'clock' });
  // 5 down to the river and past the moon
  c.chute = q.x; q.go(380, 270); q.sec('night'); q.go(300); q.put('jump', 40, { off: 50 }); q.go(420); q.put('low', 60, { up: 170, look: 'branch' }); q.nose(-120, 4, 40, 40); q.go(360); q.put('smash', 0, { look: 'hay' }); q.nose(40, 3, 50, 40); q.go(300); q.put('jump', 60, { off: -64 }); q.go(420); q.put('cow', 40, { who: 'sheep' }); q.go(460, -40); q.put('balcony', 60, { up: 350, clown: 1, look: 'balloon' }); q.go(300); c.back.push(q.x - 130); q.put('boost', 0); q.go(460, 190); q.put('boost', 0); c.river = [q.x + 380, 0]; q.go(380, -170); c.moon = q.x - 40; q.nose(120, 12, 60, 84, 180); q.gap(1050, 80); c.river[1] = q.x; q.go(500); q.put('jump', 60, { off: 30 }); q.go(420); q.put('crate', 0, { look: 'barrel' }); q.go(360); q.put('low', 0, { up: 170, look: 'banner' }); q.go(420); q.nose(-300, 5, 40, 40); c.wall2 = q.x + 300; q.go(380, CC.base - q.y); 
  // 6 the ring
  q.sec('ring'); c.stop = q.x + 260; q.go(1900); c.end = q.x; c.T.sort((a, b) => a.x - b.x);
  for (const t of c.T) { t.g = ccAt(c, t.x).y; if (t.up !== undefined) t.y = t.g - t.up; } return c;
}
function ccAt(c, x) {
  const N = c.N; let i = c.seg; while (i > 0 && x < N[i][0]) i--; while (i < N.length - 2 && x >= N[i + 1][0]) i++; c.seg = i;
  const [x0, y0] = N[i], [x1, y1] = N[i + 1], w = x1 - x0, u = clamp((x - x0) / w, 0, 1), d = (y1 - y0) / 2, k = Math.PI / w, a = Math.PI * u; if (w < 10) return { y: u < 0.5 ? y0 : y1, m: 0, c: 0 }; return { y: y0 + d * (1 - Math.cos(a)), m: d * k * Math.sin(a), c: d * k * k * Math.cos(a) };
}
const ccH = (c, x) => ccAt(c, x).y;
const ccPit = (c, x) => { for (const g of c.gaps) if (x > g[0] && x < g[1]) return g; return null; };

Object.assign(Sfx.extra, {
  ccHonk() { for (const [f, d] of [[311, 0], [233, 0.14]]) { this.tone(f, 0.13, 'sawtooth', 0.06, f * 0.97, d); this.tone(f * 2.01, 0.12, 'square', 0.018, null, d); } },
  ccBoing(k = 1) { this.tone(150 * k, 0.34, 'sine', 0.1, 430 * k); this.tone(230 * k, 0.24, 'triangle', 0.04, 620 * k, 0.03); },
  ccHup(n = 0) { const f = 392 * Math.pow(1.0595, [0, 2, 4, 5, 7, 9, 11, 12, 14, 16][n % 10]); this.tone(f, 0.09, 'triangle', 0.08); this.tone(f * 1.5, 0.16, 'triangle', 0.06, null, 0.07); this.noise(0.05, { f: 1200, to: 500, vol: 0.05 }); },
  ccSplat() { this.noise(0.2, { f: 700, to: 160, vol: 0.18 }); this.tone(190, 0.14, 'sine', 0.07, 70); },
  ccThrow() { this.noise(0.18, { f: 500, to: 1700, vol: 0.07 }); },
  ccBonk() { this.tone(190, 0.12, 'square', 0.05, 90); this.noise(0.1, { f: 900, to: 260, vol: 0.12 }); this.tone(780, 0.1, 'triangle', 0.03, 500, 0.05); },
  ccBell() { for (const [f, v] of [[660, 0.1], [1320, 0.05], [1980, 0.03], [990, 0.03]]) this.tone(f, 1.5, 'sine', v); this.noise(0.04, { f: 4000, to: 2500, vol: 0.06 }); },
  ccGate() { for (let i = 0; i < 6; i++) this.noise(0.06, { f: 420, to: 260, vol: 0.06 }, i * 0.09); },
  ccWipe() { this.tone(520, 0.2, 'sine', 0.03, 880); this.noise(0.3, { f: 1800, to: 700, vol: 0.05 }); },
  ccMoo() { this.tone(170, 0.6, 'sawtooth', 0.05, 128); this.tone(172, 0.6, 'triangle', 0.05, 126); },
  ccQuack() { for (let i = 0; i < 4; i++) this.tone(720 + (i % 2) * 90, 0.07, 'sawtooth', 0.035, 540, i * 0.09); },
  ccRip() { this.noise(0.5, { f: 3200, to: 500, vol: 0.2 }); this.noise(0.3, { f: 200, to: 90, vol: 0.16 }); },
  ccMad() { for (let i = 0; i < 3; i++) this.tone(150 - i * 14, 0.16, 'sawtooth', 0.05, 110, i * 0.13); },
  ccSmash() { this.noise(0.26, { f: 1300, to: 260, vol: 0.16 }); for (let i = 0; i < 4; i++) this.tone(300 + i * 130, 0.05, 'square', 0.02, 200, 0.04 + i * 0.05); },
  ccGas() { this.noise(0.4, { f: 240, to: 520, vol: 0.09 }); this.tone(90, 0.4, 'sawtooth', 0.04, 170); },
  ccPop() { this.noise(0.08, { f: 900, to: 160, vol: 0.12 }); },
  ccFly() { [523, 659, 784, 1047].forEach((f, i) => this.tone(f, 0.5, 'triangle', 0.045, null, i * 0.16)); },
  ccCheer(k = 1) { for (let i = 0; i < 5; i++) this.noise(0.9 + i * 0.1, { f: 900 + i * 260, to: 700 + i * 200, vol: 0.022 * k }); },
});

MODES.clowncar = {
  legend: { pip: '<kbd>A</kbd><kbd>D</kbd> brake, gas <kbd>W</kbd> hop', bo: '<kbd>←</kbd><kbd>→</kbd> lean <kbd>↓</kbd> duck, then spring up' },
  medals: { bronze: 'Bring the clowns back to the ring', goals: [{ key: 'time', gold: 105, silver: 150 }, { key: 'clowns', gold: 13, silver: 6, more: true, word: 'clown' }, { key: 'bonks', gold: 4, silver: 9, word: 'bonk' }] },
  medalValues() { const s = G.mst; return { clowns: s.L.length, bonks: s.n.bonk }; },
  stats() { const s = G.mst; return [['Clowns home', s.L.length + ' of ' + s.c.clowns], ['Red noses', s.n.nose + ' of ' + s.c.noses], ['Pies thrown back', s.n.hit], ['Bonks', s.n.bonk]]; },
  test: { CC, build: ccBuild, H: ccH, at: ccAt },

  setup(st) {
    const c = this.course || (this.course = ccBuild()); for (const t of c.T) { t.st = 0; t.t = 0; t.got = 0; }
    c.water = ccH(c, c.river[0] - 380) + 62; Object.assign(st, { c, t: 0, part: -1, n: { nose: 0, hit: 0, bonk: 0, smash: 0, lost: 0 }, L: [], cl: [], gone: [], pies: [], splats: [], wipe: 0, slow: 1, flags: {}, told: {}, shot: 0, bow: 0, cheer: 0, fall: null, flags2: 0, kick: 0,
      D: { x: 420, y: CC.base, vx: 0, vy: 0, on: true, rot: 0, sp: 0, sv: 0, face: 1, dizzy: 0, imm: 0, safe: 420, roll: 0, gas: 0, honk: 0, air: 0 },
      W: { b: new Array(40).fill(0), q: 1, lean: 0, hold: 0, pop: null, dizzy: 0, bags: 0, ax: 0, throwT: 9, n: 0 },
      K: { on: false, x: 0, v: 0, t: 2, cream: 0, mad: 0, hits: 0, below: false, th: 0 }, R: null });
    P26.cheer = 0.3; this.pos(st); this.seat(st);
  },
  // the car's frame: where the tower stands
  frame(st) { const D = st.D; return { x: D.x + CC.seatX * D.face * Math.cos(D.rot) + CC.roofY * Math.sin(D.rot), y: D.y - CC.roofY * Math.cos(D.rot) + CC.seatX * D.face * Math.sin(D.rot) + D.sp }; },
  // where every clown and Bo stand: st.P[i] = [x, y] (feet) for i = 0 .. n; the last one is Bo
  pos(st) {
    const W0 = st.W, F = this.frame(st), n = Math.min(st.L.length, CC.show), P = st.P = [], h = CC.H * W0.q; let x = F.x + W0.lean * 30, y = F.y + (n ? 0 : (1 - W0.q) * 20);
    for (let i = 0; i <= n; i++) { P.push([x, y, W0.b[i]]); x += Math.sin(W0.b[i]) * h; y -= Math.cos(W0.b[i]) * h; } const top = P[n]; W0.n = n; W0.top = top; W0.at = W0.pop ? [F.x + W0.pop.x, F.y + W0.pop.y] : [top[0], top[1]]; return P;
  },
  seat(st) {
    const D = st.D, W0 = st.W, [a, b] = G.players, bow = st.bow > 1.4; a.alive = b.alive = true; if (!bow) { a.x = D.x + 17 * D.face * Math.cos(D.rot) + 26 * Math.sin(D.rot) - 11; a.y = D.y - 30 * Math.cos(D.rot) + 17 * D.face * Math.sin(D.rot) + D.sp - 26; a.rot = D.rot; }
    a.vx = b.vx = D.vx; a.vy = b.vy = 0; a.grounded = b.grounded = true; a.face = b.face = D.face; a.pose = 'sit'; a.hands = [[8, -8], [11, -11]]; a.mood = D.dizzy > 0 ? 'dizzy' : !D.on && D.vy < -200 || st.slow < 1 ? 'wow' : D.honk > 0 ? 'fierce' : D.vx > 520 ? 'happy' : null; a.noShade = b.noShade = true;
    if (bow) return; const [bx, by] = W0.at; b.x = bx - 11; b.y = by - 26; b.rot = W0.pop ? clamp(W0.pop.vx / 900, -0.4, 0.4) : W0.top[2] * 0.8; b.grounded = !W0.pop; const reach = this.reach(st); b.stun = 0;
    b.pose = W0.pop ? 'cheer' : W0.q < 0.8 ? 'crouch' : W0.dizzy > 0 ? 'sit' : reach ? 'cheer' : 'stand'; b.mood = W0.dizzy > 0 ? 'dizzy' : W0.pop || st.slow < 1 ? 'wow' : W0.bags ? 'happy' : null; b.gaze = reach ? [clamp((reach[0] - bx) / 90, -1, 1), clamp((reach[1] - by) / 90, -1, 1)] : null; b.hands = W0.throwT < 0.24 ? [[14 * Math.sign(this.aim(st)[0] - bx || 1), -22], [-8, -12]] : W0.bags && !W0.pop && W0.q > 0.8 ? [[-13, -22], [13, -22]] : null;
  },
  // the clown or pie Bo should be looking at
  reach(st) { let best = null, d = 260; const [bx, by] = st.W.at; for (const q of st.cl) if (q.s === 'leap') { const r = Math.hypot(q.x - bx, q.y - by); if (r < d) { d = r; best = [q.x, q.y]; } } for (const q of st.pies) if (q.who === 'bo') { const r = Math.hypot(q.x - bx, q.y - by); if (r < d) { d = r; best = [q.x, q.y]; } } return best; },
  aim(st) { const K = st.K; return st.R ? [st.R.cx + 6, st.R.cy - 250 + st.R.sink] : [K.x + 74, ccH(st.c, K.x) - 176]; },
  low(st) { const D = st.D; for (const t of st.c.T) { if (t.x > D.x + 700) break; if (t.kind === 'low' && t.x > D.x - 80 && !t.st) return t; } return null; },
  ahead(st, kinds, dist) { const D = st.D; for (const t of st.c.T) { if (t.x > D.x + dist) break; if (kinds.includes(t.kind) && t.x > D.x - 20 && !t.st) return t; } return null; },

  idle(dt) { this.pos(G.mst); this.seat(G.mst); },
  step(dt) {
    const st = G.mst, [a, b] = G.players, D = st.D, W0 = st.W; if (st.done) return; st.t += dt; st.slow = approach(st.slow, st.moonlit ? 0.42 : 1, dt * 2.4); const d2 = dt * st.slow, live = !st.bow && !st.fall;
    const jump = a.pendingJump && live, act = a.pendingAct && live, thr = b.pendingAct && live, bj = b.pendingJump && live; a.pendingJump = b.pendingJump = false; a.pendingAct = b.pendingAct = false;
    const ia = live ? a.input : {}, ib = live ? b.input : {}, v0 = D.vx; for (const q of ['dizzy', 'imm', 'honk']) D[q] = Math.max(0, D[q] - dt); if (act) this.honk(st);
    if (st.R) this.round(st, ia, jump, d2); else this.drive(st, ia, jump, d2); W0.ax += ((D.vx - v0) / Math.max(1e-4, dt) - W0.ax) * Math.min(1, dt * 6);
    this.tower(st, ib, bj, d2); if (thr) this.toss(st); this.things(st, d2); this.baker(st, d2); this.fly(st, d2); this.story(st, dt); this.pos(st); this.seat(st); this.look(st, dt); P26.cheer = st.cheer = Math.max(st.R || st.part < 1 ? 0.25 : 0, st.cheer - dt * 0.4);
  },

  /* ---------- Pip: the car ---------- */
  drive(st, i, jump, dt) {
    const c = st.c, D = st.D, x0 = D.x, y0 = D.y; D.gas = i.right ? 1 : 0; if (st.fall) { this.lift(st, dt); return; }
    // (a hop pressed a little too early waits for the wheels to land, one pressed just after the edge still counts)
    D.want = jump ? 0.2 : Math.max(0, (D.want || 0) - dt); D.coy = D.on ? 0.17 : Math.max(0, (D.coy || 0) - dt); jump = D.want > 0 && D.coy > 0; if (jump) { D.want = 0; D.coy = 0; if (!D.on) { D.on = true; D.vy = 0; } }
    if (D.on) {
      const f = ccAt(c, D.x), k = 1 / Math.sqrt(1 + f.m * f.m); let ax = 760 * f.m * k * k; if (st.auto) ax += (st.auto - D.vx) * 2; else if (i.right) ax += (CC.gas - D.vx) * (D.vx < CC.gas ? 1.9 : 0.5); else if (i.left) ax += D.vx > 0 ? -1000 : (-130 - D.vx) * 3; else ax += -D.vx * 1.1 - Math.sign(D.vx) * 60; if (Math.abs(D.vx) < 14 && !i.right && !i.left && !st.auto) { ax = 0; D.vx = 0; }
      D.vx = clamp(D.vx + ax * dt, -130, CC.top); D.vy = jump && ccPit(c, D.x) ? 0 : D.vx * f.m;
      if (jump) { D.on = false; D.air = 0; D.vy = Math.min(D.vy, 60) - CC.hop; D.sv = -80; Sfx.play('ccBoing', 0.8); FX.dust(D.x - 40, D.y, -1, 6); FX.dust(D.x + 40, D.y, -1, 6); }
      else { const x1 = D.x + D.vx * dt, y1 = ccPit(c, x1) ? Infinity : ccH(c, x1); if (y1 > D.y + D.vy * dt + 9 || (D.vx * D.vx * f.c > CC.g * 1.05 && D.vx > 200)) { D.on = false; D.air = 0; if (y1 === Infinity) D.vy = Math.min(D.vy, D.vx * ccAt(c, x0 - 8).m); } }
    } else { D.air += dt; D.vy = Math.min(1000, D.vy + CC.g * (st.moonlit ? 0.62 : 1) * dt); if (i.right && D.vx < CC.gas) D.vx += 300 * dt; if (i.left && D.vx > 60) D.vx -= 420 * dt; }
    D.x = Math.max(60, D.x + D.vx * dt); const pit = ccPit(c, D.x), g = pit ? Infinity : ccH(c, D.x);
    if (D.on) D.y = g; else {
      D.y += D.vy * dt; if (g < Infinity && D.y >= g) {
        if (D.y - g > 64 && y0 - g > 52) { D.x = x0 - 6; D.vx = -80; if (!D.imm) this.bonk(st, 'Bonk!'); }       // (against the side of a roof)
        else { const hard = D.vy - D.vx * ccAt(c, D.x).m; D.y = g; D.on = true; D.sv = Math.min(420, hard * 0.6); if (hard > 160) { FX.dust(D.x - 44, g, -1, 5); FX.dust(D.x + 44, g, 1, 5); Sfx.play('land'); if (hard > 520) { fxShake(0.3); Cam.kick(0, 8); rumble(0, 0.4, 0.5, 140); } for (let k = 0; k < 40; k++) st.W.b[k] += (Math.random() - 0.5) * 0.1; } } }
      if (D.y > ccH(c, clamp(D.x, 0, c.end)) + 330 || (pit && D.y > (pit[0] === c.river[0] ? c.water : Math.max(ccH(c, pit[0]), ccH(c, pit[1])) + 240))) this.pit(st);
    }
    if (D.on && !pit && !ccPit(c, D.x + 150) && !ccPit(c, D.x - 90)) D.safe = D.x;
    // shut gates, animals and the elephant: they stop the car softly
    for (const t of c.T) { if (t.x > D.x + 400) break; const edge = t.kind === 'gate' ? 86 : t.kind === 'elephant' ? 150 : t.kind === 'duck' || t.kind === 'cow' ? 104 : 0; if (edge && !t.st && D.x > t.x - edge && x0 <= t.x - edge + 30) { if (D.vx > 120) { t.bump = 0.4; D.sv = 60; Sfx.play(t.kind === 'cow' || t.kind === 'elephant' ? 'ccMoo' : t.kind === 'duck' ? 'ccQuack' : 'ccBonk'); } D.x = t.x - edge; D.vx = 0; } }
    // the springs, the lean and the wheels
    D.sv += (-D.sp * 260 - D.sv * 11) * dt; D.sp = clamp(D.sp + D.sv * dt, -9, 16); const m = D.on ? ccAt(c, D.x).m : clamp(D.vy / Math.max(300, D.vx) * 0.7, -0.5, 0.6); D.rot += (Math.atan(m) - D.rot) * Math.min(1, dt * (D.on ? 13 : 4)); D.roll += D.vx * dt / 15;
  },
  pit(st) { const D = st.D; if (st.fall) return; G.falls++; st.n.bonk++; const c = st.c, g = c.gaps, k = D.x > g[g.length - 1][0] - 60 ? 1 : D.x < g[0][1] + 60 ? 0 : -1; if (k >= 0) { D.safe = c.back[k]; for (const t of c.T) if (t.kind === 'boost' && t.x > D.safe) t.st = 0; } st.fall = { t: 0, x: D.x, y: D.y }; st.tries = st.tries && Math.abs(st.tries.x - D.x) < 500 ? { x: D.x, n: st.tries.n + 1 } : { x: D.x, n: 1 }; if (k < 0 && st.tries.n > 2) { const q = ccPit(c, D.x) || g.find(z => z[0] > D.safe); if (q) D.safe = q[1] + 130; } // (the third time the balloons carry them over)
    this.lose(st, 1); Sfx.play('ccPop'); FX.word('Whoops!', D.x, D.y - 260, '#ffe7a8', 34); },
  // out of a pit: a bunch of balloons brings the car back to the edge
  lift(st, dt) { const D = st.D, f = st.fall; f.t += dt; const u = clamp(f.t / 1.5, 0, 1), e = u * u * (3 - 2 * u), y1 = ccH(st.c, D.safe); D.x = f.x + (D.safe - f.x) * e; D.y = f.y + (y1 - f.y) * Math.min(1, e * 1.1) - Math.sin(u * 3.1416) * 130; D.vx = D.vy = 0; D.rot = Math.sin(f.t * 5) * 0.08 * (1 - u); D.on = false; if (u >= 1) { st.fall = null; D.y = y1; D.on = true; D.sv = 200; Sfx.play('ccBoing', 0.7); } },
  honk(st) {
    const D = st.D; if (D.honk > 0) return; D.honk = 0.45; Sfx.play('ccHonk'); FX.word('Honk!', D.x + 70 * D.face, D.y - 76, '#ffe27a', 26); if (st.splats.length && !st.wipe) { st.wipe = 0.001; Sfx.play('ccWipe'); }
    for (const t of st.c.T) { if (t.x > D.x + CC.near) break; if (t.st || t.x < D.x - 60) continue; if (t.kind === 'duck' || t.kind === 'cow') { t.st = 1; t.t = 0; Sfx.play(t.kind === 'cow' ? 'ccMoo' : 'ccQuack'); FX.dust(t.x, t.g, 0, 8); } if (t.kind === 'elephant') { t.st = 1; t.t = 0; Sfx.play('tzPeanut'); } }
  },
  bonk(st, word) { const D = st.D; st.n.bonk++; D.imm = 1.1; D.dizzy = 0.5; Sfx.play('ccBonk'); FX.hit(D.x + 50 * D.face, D.y - 26, { k: 0.7, col: '#ffd86e' }); if (word) FX.word(word, D.x + 40, D.y - 90, '#ffd0a0', 28); rumble(0, 0.5, 0.6, 180); hitStop(0.05); for (let k = 0; k < 40; k++) st.W.b[k] += (k & 1 ? 1 : -1) * 0.12; this.lose(st, 1); },
  // clowns fall off the tower and sail away under umbrellas
  lose(st, n) { for (let i = 0; i < n && st.L.length; i++) { const v = st.L.pop().v, [x, y] = st.W.at; st.gone.push({ v, x: x + (i - 1) * 16, y: y - 10, vx: st.D.vx * 0.3 - 40 + i * 50, vy: -330 - i * 60, t: 0 }); st.n.lost++; } },

  /* ---------- Bo: on top of the tower ---------- */
  tower(st, i, jump, dt) {
    const W0 = st.W, D = st.D, F = this.frame(st), want = (i.right ? 1 : 0) - (i.left ? 1 : 0), n = Math.min(st.L.length, CC.show), down = !!i.down && !W0.pop && W0.dizzy <= 0; W0.dizzy = Math.max(0, W0.dizzy - dt); W0.throwT += dt;
    W0.lean += clamp(want - W0.lean, -dt * 4.2, dt * 4.2); if (down) W0.hold += dt; const q1 = down ? CC.duck : 1; if (!down && W0.hold > 0.06 && !W0.pop) this.spring(st, W0.hold); if (!down) W0.hold = 0; if (jump && !W0.pop && !down) this.spring(st, 0);
    W0.q += (q1 - W0.q) * Math.min(1, dt * (down ? 17 : 13)); const tgt = W0.lean * 0.3 - clamp(W0.ax * 0.00022, -0.16, 0.16) + D.rot * 0.3; W0.b[0] += (tgt - W0.b[0]) * Math.min(1, dt * 11); for (let k = 1; k < 40; k++) W0.b[k] += (W0.b[k - 1] * 0.96 + Math.sin(st.t * 5.2 + k * 0.7) * 0.012 - W0.b[k]) * Math.min(1, dt * 19);
    const p = W0.pop; if (p) { p.vx += clamp(want * 210 - p.vx, -900 * dt, 900 * dt); p.x += p.vx * dt; p.vy += 1250 * dt; p.y += p.vy * dt; this.pos(st); const tx = W0.top[0] - F.x, ty = W0.top[1] - F.y; if (p.vy > 0) p.x += (tx - p.x) * Math.min(1, dt * 5); if (p.vy > 0 && p.y >= ty) { W0.pop = null; for (let k = Math.max(0, n - 4); k <= n; k++) W0.b[k] += (p.x - tx) * 0.004; W0.q = 0.7; Sfx.play('ccBoing', 1.3); } }
  },
  spring(st, hold) { const W0 = st.W, F = this.frame(st), k = clamp(hold / 0.45, 0, 1); W0.pop = { x: W0.top[0] - F.x, y: W0.top[1] - F.y, vx: 0, vy: -this.speed(W0, k) }; W0.hold = 0; Sfx.play('ccBoing', 1 + 0.3 * k); if (k > 0.4) FX.ring(W0.at[0], W0.at[1], 30, '#fff3c4', 4, 0.25); },
  // how fast Bo leaves the tower: enough for the jump itself and for the tower that unfolds underneath
  speed(W0, k) { const up = W0.n * CC.H * (1 - W0.q); return Math.sqrt(Math.pow(300 + 330 * k, 2) + 2500 * up); },
  toss(st) {
    const W0 = st.W, K = st.K; if (!W0.bags || W0.dizzy > 0) return; const [x, y] = W0.at, on = st.R || (K.on && !K.below && Math.abs(K.x - st.D.x) < 1000); W0.bags--; W0.throwT = 0; Sfx.play('ccThrow'); st.pies.push({ who: 'back', x, y: y - 26, x0: x, y0: y - 26, t: 0, T: on ? 0.62 : 0.8, on, vx: st.D.vx + 420, vy: -260, r: 0 });
  },
  ring3(st, t) { // Bo rings the bell of a gate
    t.st = 1; t.t = 0; Sfx.play('ccBell'); Sfx.play('ccGate'); FX.hit(t.bx, t.by, { k: 0.7, col: '#ffe27a' }); FX.word('Ding!', t.bx, t.by - 40, '#ffe27a', 40); rumble(1, 0.4, 0.6, 160); st.cheer = 1; confetti(t.bx, t.by); if (st.W.pop) st.W.pop.vy = 60;
  },
};

Object.assign(MODES.clowncar, {
  /* ---------- what stands along the road ---------- */
  things(st, dt) {
    const c = st.c, D = st.D, W0 = st.W, [bx, by] = W0.at, F = this.frame(st), n = W0.n, seat = F.x, was = this.seatWas === undefined ? seat : this.seatWas; this.seatWas = seat; if (st.fall) return;
    for (const t of c.T) {
      if (t.x < D.x - 1100) continue; if (t.x > D.x + 1300) break; const dx = t.x - D.x, K = t.kind; if (t.st) t.t += dt; if (t.bump) t.bump = Math.max(0, t.bump - dt); if (st.R) continue;
      if (K === 'nose') { if (!t.st && Math.abs(dx) < 170) { let hit = Math.abs(dx) < 68 && t.y > D.y - 84 && t.y < D.y + 8 || Math.hypot(t.x - bx, t.y - by + 14) < 42; for (let i = 0; i < n && !hit; i++) hit = Math.abs(t.x - st.P[i][0]) < 28 && Math.abs(t.y - st.P[i][1] + 12) < 20; if (hit) { t.st = 1; st.n.nose++; Sfx.play('coin'); FX.glint(t.x, t.y, '#ffb0a0', 10); } } }
      else if (K === 'jump') { if (!t.st && dx < Math.max(240, D.vx) && dx > -80) { t.st = 1; Sfx.play('ccBoing', 1.2); st.cl.push({ v: t.id, s: 'leap', t: 0, T: 1.2, x0: t.x, y0: t.g - 44, x: t.x, y: t.g - 44, off: t.off * (1 + n * 0.09) }); } }
      else if (K === 'balcony') { if (!t.st && Math.hypot(t.x - bx, (t.y - 14 - (by - 14)) * 0.9) < 62) { t.st = 1; for (let i = 0; i < t.clown; i++) this.join(st, t.id + i * 3, t.x + i * 14, t.y); } }
      else if (K === 'low') { if (!t.st && (was - t.x) * (seat - t.x) <= 0 && seat !== was) this.under(st, t); }
      else if (K === 'crate') { const h = t.look === 'chimney' ? 48 : 40; if (!t.st && Math.abs(dx) < 66 && D.y > t.g - h + 6) { t.st = 1; FX.shards(t.x, t.g - 20, 12, t.look === 'chimney' ? ['#a8563c', '#d98a6a', '#7a3a30'] : ['#c98a4a', '#8a5a30', '#e8b878']); Sfx.play('ccSmash'); D.vx *= 0.4; if (D.on) { D.on = false; D.vy = -190; D.air = 0; } if (!D.imm) this.bonk(st, 'Bonk!'); } }
      else if (K === 'smash') { if (!t.st && Math.abs(dx) < 70) { t.st = 1; st.n.smash++; Sfx.play('ccSmash'); const q = { pies: ['#fff3dc', '#e8b26a', '#ffd9e0', '#d8433c'], fruit: ['#e8483a', '#ffb02e', '#8ac24a', '#b56ad0'], hay: ['#f0cb6a', '#d8a93c', '#fff0b0'] }[t.look]; FX.shards(t.x, t.g - 40, 26, q, 420); FX.smoke(t.x, t.g - 30, 6, 'rgba(255,246,226,0.7)', 14); FX.word(t.look === 'pies' ? 'Sorry!' : 'Crash!', t.x, t.g - 140, '#fff0c4', 30); fxShake(0.2); D.sv = 120; if (t.look === 'pies') W0.bags = 1; } }
      else if (K === 'boost') { if (!t.st && Math.abs(dx) < 60 && D.on) { t.st = 1; D.vx = Math.max(D.vx, 650); Sfx.play('ccGas'); FX.sparks(D.x - 60, D.y - 10, 16, '#ffd86e', 3.14, 0.4, 420); } }
      else if (K === 'elephant') { if (t.st === 1 && t.t > 0.35 && dx < 154 && !st.fall) { t.st = 2; t.t = 0; D.x = t.x - 150; D.on = false; D.air = 0; D.vy = -900; D.vx = 640; D.sv = -120; Sfx.play('ccBoing', 0.6); Sfx.play('ccFly'); FX.dust(D.x, D.y, 0, 16); FX.word('Up you go!', t.x - 60, t.g - 230, '#fff0c4', 34); st.cheer = 1; rumble(0, 0.4, 0.6, 200); rumble(1, 0.4, 0.6, 200); } }
      else if (K === 'gate') { t.bx = t.x - 128; if (!t.st && dx < 900) { const w = ccH(c, t.bx) - clamp(CC.roofY + 18 + n * CC.H + 126, 215, 460); t.by = t.by === undefined || t.t === 0 ? (t.t = 0.001, w) : t.by + (w - t.by) * Math.min(1, dt * 4); if (W0.pop && Math.hypot(t.bx - bx, t.by + 6 - (by - 16)) < 46) this.ring3(st, t); } }
    }
  },
  // under a banner, a washing line, an arch: whoever stands too high is swept off
  under(st, t) {
    const W0 = st.W, [bx, by] = W0.at, n = W0.n; t.st = 1; t.t = 0; let k = 0; for (let i = 0; i < n; i++) if (st.P[i][1] - 20 < t.y) k++; const bo = by - 21 < t.y && by > t.y - 330; if (!k && !bo) { if (n > 2) { FX.word('Phew!', bx, t.y - 30, '#d8f0ff', 24); st.cheer = Math.max(st.cheer, 0.6); } return; }
    t.hit = 1; st.n.bonk++; W0.pop = null; W0.dizzy = 0.9; Sfx.play('ccBonk'); Sfx.play('ccPop'); FX.hit(bx, Math.max(by - 20, t.y - 40), { k: 0.6, col: '#ffe0b0' }); FX.word('Bonk!', bx + 20, t.y - 46, '#ffd0a0', 30); rumble(1, 0.6, 0.5, 200); this.lose(st, Math.min(3, k)); for (let i = 0; i < 40; i++) W0.b[i] -= 0.12;
  },
  join(st, v, x, y) { const n = st.L.length; st.L.push({ v, t: 0, pie: 0 }); st.W.q = Math.min(st.W.q, 0.8); st.cheer = Math.max(st.cheer, 0.7); Sfx.play('ccHup', n); FX.ring(x, y - 12, 34, '#ffe27a', 4, 0.3); FX.sparks(x, y - 12, 8, '#ffe08a'); FX.word(['Hup!', 'Hey ho!', 'Whee!', 'Hop on!'][n % 4], x, y - 44, '#fff0c4', 24); },

  /* ---------- everybody in the air ---------- */
  fly(st, dt) {
    const F = this.frame(st), W0 = st.W, D = st.D, c = st.c;
    for (const q of st.cl) {
      q.t += dt; const u = q.t / q.T, [bx, by] = W0.at; if (q.s === 'leap') { const tx = F.x + q.off, ty = W0.top[1] - 16; q.x = q.x0 + (tx - q.x0) * u; q.y = q.y0 + (ty - q.y0) * u - Math.sin(Math.min(1, u) * 3.1416) * 150; if (u > 0.7 && W0.q > 0.6 && !st.fall && Math.hypot(q.x - bx, (q.y - by + 14) * 0.8) < CC.grab) { q.dead = true; this.join(st, q.v, q.x, q.y); continue; } if (u >= 1) { q.s = 'miss'; q.vx = D.vx * 0.5 - 60; q.vy = 90; Sfx.play('ccPop'); FX.word('Oops!', q.x, q.y - 30, 'rgba(255,255,255,0.9)', 20); } }
      else { q.vy = Math.min(q.vy + 700 * dt, 150); q.vx *= 1 - dt; q.x += q.vx * dt; q.y += q.vy * dt; if (q.y > ccH(c, q.x) + 260 || q.t > 6) q.dead = true; if (!ccPit(c, q.x) && q.y > ccH(c, q.x)) { q.y = ccH(c, q.x); q.vx = 0; } }
    }
    st.cl = st.cl.filter(q => !q.dead); for (const q of st.gone) { q.t += dt; q.vy += (q.t < 0.45 ? 900 : (70 - q.vy) * 5) * dt; q.vx *= 1 - dt * 0.8; q.x += (q.vx + Math.sin(q.t * 3) * 30) * dt; q.y += q.vy * dt; } st.gone = st.gone.filter(q => q.t < 5); for (const l of st.L) { l.t += dt; l.pie = Math.max(0, l.pie - dt); }
    for (const q of st.pies) this.pie(st, q, dt, F); st.pies = st.pies.filter(q => !q.dead); if (st.wipe) { st.wipe += dt; if (st.wipe > 0.28 && st.splats.length) { for (const s of st.splats) s.gone = s.gone || 0.001; } if (st.wipe > 0.75) st.wipe = 0; } for (const s of st.splats) { s.t += dt; if (s.gone) s.gone += dt; } st.splats = st.splats.filter(s => s.t < 6.5 && !(s.gone > 0.4));
  },
  pie(st, q, dt, F) {
    const W0 = st.W, [bx, by] = W0.at, c = st.c; q.t += dt; q.r = (q.r || 0) + dt * 7; const u = q.t / q.T;
    if (q.who === 'bo') {
      const tx = F.x + q.off, ty = W0.top[1] - 16; q.x = q.x0 + (tx - q.x0) * u; q.y = q.y0 + (ty - q.y0) * u - Math.sin(Math.min(1, u) * 3.1416) * q.h; const d = Math.hypot(q.x - bx, (q.y - by + 14) * 0.85);
      if (u > 0.72 && d < CC.pieGrab && W0.q > 0.6 && W0.dizzy <= 0) { q.dead = true; if (W0.bags < CC.bags) W0.bags++; Sfx.play('ccHup', 5 + W0.bags); FX.word('Got it!', bx, by - 54, '#fff0c4', 24); FX.ring(q.x, q.y, 28, '#fff3dc', 4, 0.25); return; }
      if (u >= 1) { if (W0.q < 0.6) { q.who = 'past'; q.vx = st.D.vx + 260; q.vy = 40; return; } q.dead = true; const n = W0.n, k = n ? n - 1 : -1; Sfx.play('ccSplat'); FX.splash(q.x, q.y, 1, '#fff3dc'); FX.word('Splat!', q.x, q.y - 26, '#fff3dc', 28); for (let i = 0; i < 40; i++) W0.b[i] += (q.off > 0 ? 1 : -1) * 0.12; if (k >= 0) st.L[st.L.length - 1].pie = 5; else W0.dizzy = 0.6; }
    } else if (q.who === 'lens') { if (u >= 1) { q.dead = true; const h = hash(st.shot, 77); if (st.splats.length < 4) st.splats.push({ x: 150 + h % 640, y: 130 + (h >>> 11) % 220, r: 92 + (h >>> 20) % 50, t: 0, s: h & 1023 }); Sfx.play('ccSplat'); fxShake(0.18); } }
    else if (q.who === 'back' && q.on) { const [ax, ay] = this.aim(st); q.x = q.x0 + (ax - q.x0) * u + (st.D.x - (q.cx === undefined ? (q.cx = st.D.x) : q.cx)) * 0; q.y = q.y0 + (ay - q.y0) * u - Math.sin(Math.min(1, u) * 3.1416) * 110; if (u >= 1) { q.dead = true; this.hitBaker(st, ax, ay); } }
    else { q.vy = (q.vy || 0) + 900 * dt; q.x += q.vx * dt; q.y += q.vy * dt; if (!ccPit(c, q.x) && q.y > ccH(c, q.x)) { q.dead = true; Sfx.play('ccSplat'); FX.splash(q.x, ccH(c, q.x), 0.8, '#fff3dc'); } if (q.t > 4) q.dead = true; }
  },

  /* ---------- the baker ---------- */
  baker(st, dt) {
    const K = st.K, D = st.D, c = st.c; K.cream = Math.max(0, K.cream - dt); K.mad = Math.max(0, K.mad - dt); K.th += dt; if (st.R || !K.on) return;
    K.below = D.x > c.ramp[1] && D.x < c.chute + 520; if (K.below) { K.x = D.x - 300; K.v = D.vx; } else {
      if (K.was) K.x = D.x - 1000; const want = K.cream > 0 ? D.vx * 0.5 : clamp(D.vx + (D.x - 420 - K.x) * 2.2, 0, 960), x0 = K.x; K.v += clamp(want - K.v, -900 * dt, 900 * dt); K.x += K.v * dt; if (K.x > D.x - 300) { K.x = Math.max(x0, D.x - 300); K.v = Math.min(K.v, D.vx); } for (const t of c.T) if (t.kind === 'gate' && !t.st && K.x > t.x - 420) K.x = t.x - 420;
      if (K.x > c.river[0] + 60 && !st.flags.splash) { st.flags.splash = 1; K.on = false; K.sunk = 0.001; K.sx = K.x; Sfx.play('splash'); } }
    K.was = K.below; K.t -= dt * (D.vx < 40 ? 0.7 : 1); if (K.t > 0 || K.cream > 0 || st.fall || st.moonlit || D.x > c.moon - 700 || !K.below && D.x - K.x > 1000) return; K.t = K.below ? 2.9 : 2.3; this.shoot(st, K.below ? [D.x - 250, ccH(c, D.x) + 330] : [K.x + 74, ccH(c, K.x) - 176], K.below ? 1.35 : 1.2);
  },
  shoot(st, [x, y], T0) { const h = hash(++st.shot, 5), lens = st.shot % 4 === 3; st.K.th = 0; Sfx.play('ccThrow'); st.pies.push(lens ? { who: 'lens', x, y, x0: x, y0: y, t: 0, T: 0.85 } : { who: 'bo', x, y, x0: x, y0: y, t: 0, T: T0, off: ((h % 200) / 100 - 1) * (38 + st.W.n * 3), h: st.K.below ? 60 : 130 }); },
  hitBaker(st, x, y) {
    const K = st.K; st.n.hit++; K.hits++; K.cream = st.R ? 1.5 : 1.8; K.mad = K.cream + 1; Sfx.play('ccSplat'); Sfx.play('ccMad'); FX.splash(x, y, 2, '#fff3dc'); FX.hit(x, y, { k: 0.8, col: '#fff3dc' }); FX.word(['Splat!', 'Yum!', 'Bullseye!', 'Take that!', 'Pie!'][st.n.hit % 5], x, y - 60, '#fff0c4', 36); st.cheer = 1; hitStop(0.05);
    if (st.R) { const R = st.R; R.hits++; R.shake = 0.5; fxShake(0.3); if (R.hits >= CC.need && !st.bow) { st.bow = 0.001; Sfx.play('tzTada'); Sfx.play('ccCheer'); FX.boom(R.cx, R.cy - 130, 1.4); st.pies.length = 0; for (let i = 0; i < 60; i++) confetti(R.cx - 500 + Math.random() * 1000, R.cy - 420 + Math.random() * 200); } }
  },

  /* ---------- round and round in the ring ---------- */
  ring0: c => ({ cx: c.stop + CC.ring.rx, cy: CC.base, phi: Math.PI, hits: 0, sink: 0, t: 0, shake: 0, hy: 0, hv: 0, laps: 0, pins: [], low: 0, next: 1.6, lowT: 9, walk: 0 }),
  enter(st) { const c = st.c, D = st.D; st.R = this.ring0(c); st.K.on = false; st.K.cream = 0; st.pies.length = 0; st.cl.length = 0; HUD.chapter('Back in the Ring', 'Five pies for the baker'); Sfx.play('ccMad'); Sfx.play('ccCheer'); st.cheer = 1; D.on = true; this.seatWas = undefined; },
  spot: (R, phi) => [R.cx + Math.cos(phi) * CC.ring.rx, R.cy + Math.sin(phi) * CC.ring.ry],
  round(st, i, jump, dt) {
    const R = st.R, D = st.D, phi0 = R.phi; R.t += dt; R.shake = Math.max(0, R.shake - dt); R.sink += (R.hits * 40 - R.sink) * Math.min(1, dt * 6); R.lowT += dt; const v1 = st.bow ? (Math.abs(Math.sin((R.phi - Math.PI / 2) / 2)) > 0.04 ? 460 : 0) : i.right ? CC.gas : i.left ? 0 : D.vx * 0.985; D.gas = i.right ? 1 : 0; D.vx += clamp(v1 - D.vx, -1100 * dt, 520 * dt); if (st.bow && !v1) D.vx = 0; R.phi -= D.vx * 1.45 / CC.ring.rx * dt; if (R.phi < -Math.PI) R.phi += Math.PI * 2;
    if (jump && !R.hy) { R.hv = CC.hop; R.hy = 0.1; D.sv = -80; Sfx.play('ccBoing', 0.8); } if (R.hy > 0) { R.hy += R.hv * dt; R.hv -= CC.g * dt; if (R.hy <= 0) { R.hy = 0; D.sv = 220; Sfx.play('land'); } }
    const [x, y] = this.spot(R, R.phi); D.x = x; D.y = y - R.hy; D.on = !R.hy; D.vy = -R.hv * (R.hy > 0); D.face = Math.sin(R.phi) >= 0 ? 1 : -1; D.rot = Math.cos(R.phi) * -0.05 * D.face; D.sv += (-D.sp * 260 - D.sv * 11) * dt; D.sp = clamp(D.sp + D.sv * dt, -9, 16); D.roll += D.vx * dt / 15; if (st.bow) return;
    // rolling pins come the other way; one more with every second pie
    const need = Math.min(3, 1 + Math.floor(R.hits / 2)); if (R.pins.length < need && R.t > 3 + R.pins.length * 2) R.pins.push({ a: R.phi + Math.PI * 0.9, imm: 0, t: 0 }); const near = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b)); for (const q of R.pins) { q.t += dt; q.a += 0.42 * dt; q.imm = Math.max(0, q.imm - dt); if (!q.imm && q.t > 1 && Math.abs(near(q.a, R.phi)) < 0.1 && R.hy < 22) { q.imm = 2; D.vx *= 0.35; this.bonk(st, 'Bonk!'); } }
    // the paper banner over the track: duck, once a lap
    const a = near(R.phi, 2.25), b = near(phi0, 2.25); if (a <= 0 && b > 0 && b < 1) { const t = { y: this.spot(R, 2.25)[1] - 166 }; this.under(st, t); R.lowT = t.hit ? 0 : 5; }
    if (!st.K.cream && (R.next -= dt) <= 0) { R.next = 1.9; this.shoot(st, [R.cx + 6, R.cy - 250 + R.sink], 1.15); }
  },

  /* ---------- the parts, the walls, the camera, words ---------- */
  story(st, dt) {
    const D = st.D, c = st.c, F = st.flags, to = (k, a, b) => { if (st.part < k) { st.part = k; HUD.chapter(a, b); Sfx.play('ccCheer', 0.6); } }; if (st.shotIn === undefined) st.shotIn = 0;
    to(0, 'Show Time!', 'Pip drives, Bo rides on the roof'); if (D.x > c.sec[1].x + 60) to(1, 'The Fairground', 'Pick up every clown'); if (D.x > c.sec[2].x + 40) to(2, 'The Old Town', 'Mind the pies'); if (D.x > c.sec[3].x - 60) to(3, 'Over the Rooftops', 'Hop from house to house'); if (D.x > c.sec[4].x) to(4, 'By the Moon', 'Faster!');
    for (const [k, x] of [['wall', c.wall], ['wall2', c.wall2]]) if (!F[k] && D.x > x - 50) { F[k] = 0.001; Sfx.play('ccRip'); st.cheer = 1; FX.shards(x, D.y - 90, 40, ['#d8393c', '#fff0d4', '#b8232f'], 520); FX.smoke(x, D.y - 40, 14, 'rgba(255,236,206,0.8)', 22); fxShake(0.5); Cam.kick(14, 0); hitStop(0.06); FX.word('Rrrip!', x + 40, D.y - 230, '#fff0c4', 44); rumble(0, 0.6, 0.6, 220); rumble(1, 0.6, 0.6, 220); } else if (F[k]) F[k] += dt;
    if (!st.K.on && !F.baker && D.x > c.baker) { F.baker = 1; Object.assign(st.K, { on: true, x: c.baker - 700, v: 640, t: 2.4 }); Sfx.play('ccMad'); Sfx.play('ccSmash'); HUD.say('The baker wants the pies back!', 2.4); }
    if (st.K.sunk) st.K.sunk += dt; if (!F.moon && D.x >= c.moon && D.on && D.vx > 330 && !st.R) { F.moon = 1; D.on = false; D.air = 0; D.vy = -790; D.vx = 660; st.moonlit = 1; Sfx.play('ccFly'); D.sv = -100; st.cheer = 1; } if (st.fall) F.moon = F.van = 0; if (!F.van && D.x >= c.ramp[1] - 60 && D.x < c.ramp[1] + 60 && !st.fall) { F.van = 1; D.on = false; D.air = 0; D.vy = -620; D.vx = Math.max(D.vx, 560); D.sv = -100; Sfx.play('ccFly'); st.cheer = 1; } if (st.moonlit && (D.vy > 300 || D.on || st.fall)) st.moonlit = 0;
    if (!st.R && D.x >= c.stop) this.enter(st); if (st.bow) this.finale(st, dt);
  },
  finale(st, dt) {
    const R = st.R, b0 = st.bow, at = k => b0 < k && st.bow >= k; st.bow += dt; if (st.D.vx > 30 && st.bow > 1.2) st.bow = 1.2; const [a, b] = G.players; if (st.bow < 1.4) return; const u = clamp((st.bow - 1.4) / 0.7, 0, 1), y1 = R.cy + CC.ring.ry + 78;
    if (at(1.4) || !st.row) { st.row = { P: st.P.map(p => p.slice()), pip: [a.x, a.y], bo: [b.x, b.y] }; Sfx.play('ccCheer'); Sfx.play('ccFly'); }
    for (const [p, q, X] of [[a, st.row.pip, R.cx - 34], [b, st.row.bo, R.cx + 14]]) { p.x = q[0] + (X - q[0]) * u; p.y = q[1] + (y1 - 26 - q[1]) * u - Math.sin(u * 3.1416) * 90; p.rot = 0; p.face = p === a ? 1 : -1; p.pose = u < 1 ? 'cheer' : st.bow % 1.3 < 0.5 ? 'crouch' : 'cheer'; p.mood = 'joy'; p.hands = null; p.gaze = null; }
    if (Math.random() < dt * 50) confetti(R.cx - 520 + Math.random() * 1040, R.cy - 430); st.cheer = 1; for (const k of [2.4, 3.2, 4]) if (at(k)) { Sfx.play('ccCheer', 0.7); FX.ring(R.cx, y1 - 60, 90, '#ffe27a', 5, 0.5); } if (st.bow > 5.4 && !st.done) { st.done = true; G.level.goal = { x: R.cx, y: y1 - 60 }; levelClear(); }
  },
  look(st, dt) {
    const D = st.D, R = st.R, W0 = st.W; if (R) { if (!R.cam) { R.cam = 1; Cam.lock({ x: R.cx - 800, y: R.cy - 640, w: 1600, h: 900 }); } Cam.lead = { x: R.cx, y: R.cy + 70 }; Cam.cfg.min = 0.6; Cam.cfg.y = 0.5; Cam.cfg.look = 0; if (st.bow > 1.3 && !R.near) { R.near = 1; Cam.lock(null); Cam.show(R.cx - 440, R.cy - 296, 880, 495, 9); } return; }
    for (const p of G.players) if (!p.grounded || !D.on) Cam.foot[p.id] = p.y + p.h; const chased = st.K.on && !st.K.below && st.K.x > D.x - 800 && !st.moonlit, x = D.x + (chased ? 170 : 210) + D.vx * 0.42; let y = Math.min(ccH(st.c, Math.min(x, st.c.end)), D.y + 40) + 10; if (!D.on && D.vy < 0) y = Math.min(y, D.y + 40);
    // at a gate the bell must be in the picture; when the van is behind them, so must the baker
    const gate = this.ahead(st, ['gate'], 520); if (gate && gate.by) y = Math.min(y, gate.by - 44); Cam.cfg.look = chased && !gate ? -80 : 0; const span = Math.max(60, D.y + 14 - Math.min(W0.at[1] - 26, y)); Cam.cfg.y += (clamp(0.77 - span * Cam.z / H / 2, 0.47, 0.68) - Cam.cfg.y) * Math.min(1, dt * 3); Cam.lead = { x, y };
  },
  hud() {
    const st = G.mst, D = st.D, W0 = st.W, c = st.c, told = st.told, once = (k, id, f, n = 260) => { const q = k + id; if ((told[q] || 0) < n) { told[q] = (told[q] || 0) + 1; f(); } }; this.lens(st); HUD.count(0, g => this.face(g), st.L.length, c.clowns); HUD.count(1, g => { g.fillStyle = '#8a1a24'; circleOn(g, 0, 0.8, 7.6); g.fill(); g.fillStyle = '#e8322e'; circleOn(g, 0, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,0.8)'; circleOn(g, -2.4, -2.6, 2); g.fill(); }, st.n.nose, c.noses); if (st.R) HUD.count(2, g => this.pieIcon(g, 0.62), st.R.hits, CC.need);
    if (G.mode !== 'play' || st.bow || st.fall) return; const gate = st.R ? null : this.ahead(st, ['gate'], 420), low = this.low(st), T0 = Math.max(200, D.vx);
    if (D.vx < 30 && !gate) once('gas', 0, () => HUD.prompt(0, 'right', 'Gas!'), 900); if (st.splats.length > 1) once('wipe', 0, () => HUD.prompt(0, 'act', 'Wipe!'), 400); if (st.R) { for (const q of st.R.pins) { const d = Math.sin(st.R.phi - q.a), k = Math.cos(st.R.phi - q.a); if (k > 0 && d > 0 && d < 0.5) once('pin', 0, () => HUD.prompt(0, 'jump', 'Hop!'), 300); } const a = Math.sin(st.R.phi - 2.25); if (a > 0 && a < 0.6 && Math.cos(st.R.phi - 2.25) > 0 && W0.n > 3) once('low', 1, () => HUD.prompt(1, 'down', 'Duck!'), 600); }
    else {
      const an = this.ahead(st, ['duck', 'cow', 'elephant'], 480); if (an) HUD.prompt(0, 'act', 'Honk!'); const cr = this.ahead(st, ['crate'], T0 * 0.6); let pit = null; for (const g of c.gaps) if (g[0] > D.x && g[0] < D.x + T0 * 0.5 && g[0] > c.ramp[1] + 60 && g !== c.gaps[c.gaps.length - 1]) pit = g; if (cr || pit) once('hop', 0, () => HUD.prompt(0, 'jump', 'Hop!'), 700);
      if (low && low.x < D.x + T0 * 0.95 && (W0.n > 3 || W0.pop)) once('low', 1, () => HUD.prompt(1, 'down', 'Duck!'), 900);
      if (gate) { if (D.x > gate.bx + 70) HUD.prompt(0, 'left', 'Back a bit'); else if (D.x < gate.bx - 90) HUD.prompt(0, 'right', 'Under the bell'); else HUD.prompt(1, 'down', W0.hold > 0.35 ? 'Let go!' : 'Hold it'); }
    }
    if (gate || low && low.x < D.x + T0 * 0.95) return; if (st.cl.some(q => q.s === 'leap')) once('lean', 1, () => HUD.prompt(1, ['left', 'right'], 'Catch!'), 420); if (W0.bags && (st.R || st.K.on && !st.K.below && st.K.cream <= 0 && D.x - st.K.x < 640)) once('toss', 1, () => HUD.prompt(1, 'act', 'Throw!'), 700);
  },
});
/* ---------- the pictures ---------- */
// the light of each part: it glides from one to the next while they drive
const CC_DAY = {
  top: { day: 0.86, dayCol: '#ffe2c6', rays: 0.06, sun: [480, -40], sunCol: '#ffe6b0', haze: 0.05, hazeCol: '#5a2438', bloom: 0.3, mist: 0, mistCol: '#ffe0c0', shadowTint: '#2c1238', lightTint: '#fff0d0', vignette: 0.34 },
  fair: { day: 1, dayCol: '#fff2de', rays: 0.34, sun: [742, 208], sunCol: '#ffdc96', haze: 0.06, hazeCol: '#ffdcae', bloom: 0.28, mist: 0, mistCol: '#ffe8c8', shadowTint: '#3a2a58', lightTint: '#ffeccc', vignette: 0.24 },
  town: { day: 0.94, dayCol: '#ffe2d6', rays: 0.26, sun: [250, 262], sunCol: '#ffbe88', haze: 0.08, hazeCol: '#e8b0a8', bloom: 0.3, mist: 0, mistCol: '#ffd8c8', shadowTint: '#38285c', lightTint: '#ffe6c8', vignette: 0.28 },
  roof: { day: 0.88, dayCol: '#ffd2bc', rays: 0.4, sun: [600, 322], sunCol: '#ffae62', haze: 0.1, hazeCol: '#e88a78', bloom: 0.32, mist: 0.1, mistCol: '#ffb89a', shadowTint: '#301e58', lightTint: '#ffdcae', vignette: 0.32 },
  night: { day: 0.82, dayCol: '#c0ccff', rays: 0.08, sun: [700, 150], sunCol: '#dfe6ff', haze: 0.1, hazeCol: '#41558f', bloom: 0.34, mist: 0.2, mistCol: '#8a9cd8', shadowTint: '#0e1a48', lightTint: '#fff0cc', vignette: 0.38 },
};
CC_DAY.ring = Object.assign({}, CC_DAY.top, { day: 0.92 });
const CC_SCENE = { top: 'w26top', fair: 'w26fair', town: 'w26town', roof: 'w26roofs', night: 'w26night', ring: 'w26top' };

const CC_DEF = Object.assign({
  name: 'Clown Car Getaway', world: 25, kind: 'team', mode: 'clowncar', ownStep: true, big: true, recordName: 'Clown Car Getaway 2', drawn: true,
  cam: { zoom: 1.12, min: 0.6, look: 0, pad: [200, 110], y: 0.56, leash: false }, theme: { terrain: 'w26saw', scene: 'w26top', sun: 'rgba(255,240,200,0)' }, scenes: ['w26top', 'w26fair', 'w26town', 'w26roofs', 'w26night'],
  act: { label: 'honk', labels: ['honk', 'throw'] },
  jobs: {
    driver: { title: 'Driver', legend: '<kbd>A</kbd><kbd>D</kbd> brake, gas <kbd>W</kbd> hop', howTo: ['The horn clears the road and wipes the glass.'] },
    popper: { title: 'On the roof', legend: '<kbd>A</kbd><kbd>D</kbd> lean <kbd>S</kbd> duck, then spring up', howTo: ['Lean under clowns and pies to catch them.'] },
  },
  tip: 'Pip drives, Bo rides on the roof. Pick up the clowns: they pile up under Bo!', switches: {}, signs: [],
}, Land.make(CC.cols, CC.rows, m => { m.put(14, 37, '1'); m.put(13, 34, '2'); }));
