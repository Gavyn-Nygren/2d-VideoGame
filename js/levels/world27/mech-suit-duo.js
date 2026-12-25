/* Pip & Bo - 27-1 Mech Suit Duo (rebuilt Dec 2026): one huge, heavy robot suit with two pilots, and a rival one to catch.
   PIP IS THE LEGS (orange): ◀ ▶ stride, ▲ jump (the landing shakes the ground), ▼ crouch, the action kicks.
   BO IS THE ARMS (blue): the action punches; ▲ aims high, ▼ low, ◀ behind. Hold the action and let go: a rocket fist.
   The rings say whose job it is: an orange ring is for a kick, a blue one for a fist. Same jobs the whole level.
   1 The Hangar      the suit wakes up; a red suit, BRUTE, breaks in, takes the glowing core and runs. After it!
   2 The Yard        the hall opens up: containers to knock flying, drones, drums, a bridge to shoot down, a wrecking ball
   3 The Shaft       climbing: Pip leaps from hold to hold, Bo grabs the next one in the air; barrels rain down
   4 The Rooftops    out in the sun, high over the bay: cracking roofs, a ride along a cable, and BRUTE's throws to bat back
   5 The Reactor     BRUTE itself: duck its hook, jump its sweep, stop its charge, then hit the ring that lights up. Nine hits,
                     a shoving match, and one last uppercut that both press together
   Nobody can do it alone: legs cannot punch and arms cannot walk. A hit is a dent (a short wobble), a fall costs a second. */
'use strict';

const MECH = { F: 3600, R: 1200, A: 1900, cols: 494, rows: 150, g: 1500, walk: 275, duck: 125, jump: 830, hw: 62, H: 292, HD: 200, sh: 216, reach: 168, S: 1.7 };

// the course: floors S, walls W, things T, holds for the hand H, bolts G
const mechBuild = () => {
  const { F, R, A } = MECH, c = { S: [], W: [], T: [], H: [], G: [], signs: [], tr: [] }; let id = 0;
  const S = (x0, x1, y, look, o) => c.S.push(Object.assign({ id: id++, x0, x1, y, look }, o)), W = (x, y, look, rings, o) => c.W.push(Object.assign({ id: id++, x, y, look, w: 46, h: 420, rings: rings.map(k => ({ k, hp: 1, n: 0, t: 9 })), t: 0 }, o));
  const T = (kind, x, y, o) => { const t = Object.assign({ id: id++, kind, x, y, x0: x, y0: y, vx: 0, vy: 0, a: 0, va: 0, t: 0, st: 0 }, o); c.T.push(t); return t; }, box = (x, y, k = 0, o) => T('box', x, y, Object.assign({ w: 150, h: 92, k }, o)), G = (x, y, n = 1, dx = 46, arc = 0) => { for (let i = 0; i < n; i++) c.G.push({ id: id++, x: x + i * dx, y: y - arc * Math.sin(n > 1 ? i / (n - 1) * 3.1416 : 0), got: 0 }); };
  const toys = (x0, x1, y, n) => { for (let i = 0; i < n; i++) T('toy', x0 + (x1 - x0) * (i + 0.5) / n + (i * 37) % 23, y, { k: (i * 7 + Math.round(x0)) % 6 }); }, sign = (x, y, text, w = 130) => c.signs.push({ x, y, text, w });
  // 1 the hangar
  S(-600, 2760, F, 'hangar'); toys(640, 1040, F, 6); G(640, F - 150, 4); box(1010, F, 0); box(1010, F - 92, 1); G(1110, F - 300, 3); sign(1180, F, 'Kick!', 110); W(1420, F, 'door', ['kick', 'mid']); G(1560, F - 190, 5); toys(1650, 2100, F, 5); box(1840, F, 2); G(1960, F - 330, 4, 46, 60); T('core', 2330, F - 190); W(2700, F, 'gate', ['mid', 'high', 'kick'], { h: 560, w: 60, shut: true });
  // 2 the yard
  S(2760, 3560, F, 'yard'); toys(2820, 3100, F, 5); box(3130, F, 3); box(3130, F - 92, 4); box(3300, F, 5); T('drone', 3420, F - 420, { ph: 0 }); T('drone', 3560, F - 360, { ph: 1.6 }); G(3500, F - 300, 6, 46, 90);
  S(3760, 4560, F, 'yard'); sign(3850, F, 'Duck!', 110); T('beam', 4000, F, { w: 270, h: 215 }); G(4010, F - 90, 5, 52); T('crate', 4420, F - 430, { n: 6 }); T('drums', 4540, F, { n: 3 }); toys(4320, 4540, F, 3);
  S(4560, 5260, F - 110, 'yard'); W(4880, F - 110, 'door', ['high', 'kick']); T('drone', 5000, F - 520, { ph: 0.4 }); T('drone', 5120, F - 470, { ph: 2.2 }); T('drone', 5230, F - 540, { ph: 4 }); G(4950, F - 420, 5, 46, 40); sign(5130, F - 110, 'Hold, let go!', 160);
  const br = { id: id++, x0: 5260, x1: 5760, y: F - 110, look: 'yard', kind: 'bridge', off: true, fl: 0 }; c.S.push(br); T('far', 5830, F - 330, { to: br }); G(5330, F - 270, 7, 54, 50);
  S(5760, 6040, F - 110, 'yard'); S(6040, 6680, F, 'yard'); const D = { id: id++, x: 6560, y: F, look: 'thick', w: 80, h: 470, rings: [{ k: 'ball', hp: 1, n: 0, t: 9 }], t: 0 }; c.W.push(D); T('ball', 6330, F - 190, { len: 520, to: D, r: 62 }); sign(6110, F, 'Hit the ball!', 160); box(5950, F - 110, 1); toys(6060, 6200, F, 3);
  // 3 the shaft: walls left and right, holds up the middle, a ledge now and then
  const X = 6680; S(X, X + 780, F, 'shaft'); c.shaft = { x0: X, x1: X + 780, y1: F, y0: R }; const hold = (dx, dy, o) => c.H.push(Object.assign({ id: id++, x: X + dx, y: F - dy, k: 'ring' }, o)); hold(300, 560); hold(560, 790); hold(260, 1010); hold(540, 1240); hold(250, 1470); hold(540, 1700); hold(300, 1920); hold(420, 2270, { top: true });
  S(X, X + 190, F - 780, 'shaft', { kind: 'ledge' }); S(X + 600, X + 780, F - 1450, 'shaft', { kind: 'ledge' }); G(X + 420, F - 520, 3, 40, -30); for (let i = 1; i < 7; i++) G(c.H[i].x - 60, c.H[i].y + 160, 3, 60, 40); W(X + 420, R, 'hatch', ['sky'], { w: 250, h: 30 });
  // 4 the rooftops
  S(X - 400, X + 295, R, 'roof'); S(X + 545, 8060, R, 'roof'); box(7520, R, 6, { tank: true, w: 130, h: 130 }); T('drone', 7640, R - 400, { ph: 1 }); T('drone', 7760, R - 440, { ph: 3 }); W(7900, R, 'board', ['mid', 'high']); G(7380, R - 320, 5, 46, 60);
  for (let i = 0; i < 4; i++) S(8240 + i * 190, 8240 + i * 190 + 168, R + 20 - i * 14, 'roof', { kind: 'crack', sk: 0 }); G(8090, R - 260, 14, 62, 40); S(9010, 9560, R - 40, 'roof'); box(9170, R - 40, 2); toys(9080, 9400, R - 40, 4); sign(9330, R - 40, 'Grab the cable!', 170);
  c.zip = { id: id++, x: 9490, y: R - 610, x1: 11240, y1: R - 420, k: 'zip' }; c.H.push(c.zip); for (const [x, up] of [[9920, 1], [10330, 0], [10640, 1], [10960, 1]]) if (up) T('chimney', x, 0, { w: 90, top: 0 }); else T('drone', x, 0, { ph: 0, zip: true }); for (let i = 0; i < 26; i++) c.G.push({ id: id++, x: 9640 + i * 56, y: 0, zip: i, got: 0 });
  S(11180, 11960, R, 'roof'); toys(11420, 11800, R, 4); c.throwAt = 11620; const br2 = { id: id++, x0: 11960, x1: 12460, y: R, look: 'roof', kind: 'bridge', off: true, fl: 0 }; c.S.push(br2); c.br2 = br2; S(12460, 12840, R, 'roof'); G(12010, R - 180, 8, 56, 30);
  // 5 the reactor
  c.arena = { x0: 12900, x1: 14300, y: A }; S(12840, 14360, A, 'reactor'); c.parts = [[-1e4, 'The Hangar', 'Two pilots, one big robot', 'hangar'], [2760, 'The Yard', 'Orange rings: kick. Blue rings: punch', 'yard'], [X, 'The Shaft', 'Pip leaps, Bo grabs', 'shaft'], [X + 300, 'The Rooftops', 'Follow that robot!', 'roof'], [12850, 'The Reactor', 'Dodge first, then hit the ring', 'reactor']];
  c.S.sort((a, b) => a.x0 - b.x0); c.bolts = c.G.length + c.T.reduce((n, t) => n + (t.kind === 'drone' ? 2 : t.kind === 'crate' ? t.n : 0), 0); c.bolts += 10; c.end = 14360; return c;
};

MODES.mechduo = {
  medals: { bronze: 'Beat BRUTE', goals: [{ key: 'time', gold: 165, silver: 270 }, { key: 'bolts', gold: 110, silver: 70, more: true, word: 'bolt' }, { key: 'dents', gold: 8, silver: 20, word: 'dent' }] },
  medalValues() { const s = G.mst; return { bolts: s.n.bolt, dents: s.n.dent }; },
  stats() { const s = G.mst; return [['Bolts', s.n.bolt + ' of ' + s.c.bolts], ['Things smashed', s.n.smash], ['Throws batted back', s.n.bat], ['Dents', s.n.dent]]; },
  test: { MECH, build: mechBuild },

  rig(x, y) { return { x, y, vx: 0, vy: 0, on: null, duck: 0, f: [{ x: x - 30, y, t: -1 }, { x: x + 30, y, t: -1 }], sq: 0, sv: 0, lean: 0, kick: 0, stun: 0, inv: 0, t: 0, face: 1, arms: [this.arm(), this.arm()], glow: 0, hot: 0 }; },
  arm() { return { m: 'idle', t: 0, x: 0, y: 0, dx: 1, dy: 0, hit: null, ch: 0, fx: 0, fy: 0, back: false }; },
  setup(st) {
    const c = mechBuild(); this.course = c; const M = this.rig(420, MECH.F); M.on = c.S[0]; M.m = 'wake'; M.safe = { x: 420, y: MECH.F }; M.cd = 0; M.aim = [1, 0]; M.buf = 0; M.coy = 0; M.near = 0; M.blink = 2; M.mood = 'sleep'; M.puff = 0;
    Object.assign(st, { c, M, B: null, t: 0, part: -1, look: 'hangar', n: { bolt: 0, dent: 0, smash: 0, bat: 0, fall: 0 }, P: [], bits: [], told: {}, slow: 1, box: null, waves: [], crowd: 0, dark: 0, duel: 0, fin: null, flash: 0, throws: 0, tossed: 0, sun: 0, far: 0, newT: 0 }); this.seat(st);
  },
  seat(st) { const M = st.M; for (const p of G.players) { p.alive = true; p.hide = true; p.noShade = true; const q = this.seatAt(M, p.id); p.x = q[0] - 11; p.y = q[1] - 26; p.vx = M.vx; p.vy = 0; p.grounded = true; p.face = 1; } },
  // where each of them sits: Pip in the belly, Bo under the glass dome
  seatAt(M, id) { const y = M.y - this.legH(M) + M.sq; return id ? [M.x + 6 + M.lean * 60, y - 142] : [M.x + 4 + M.lean * 16, y - 26]; },
  legH(M) { return 122 - 84 * M.duck; },
  shoulder(M) { return [M.x + 16 + M.lean * 40, M.y - this.legH(M) - 94 + M.sq]; },

  idle(dt) { const st = G.mst; this.seat(st); this.look(st, dt); },
  step(dt) {
    const st = G.mst; if (st.done) return; st.t += dt; st.slow = approach(st.slow, 1, dt * 1.5); const d = dt * st.slow, [p, b] = G.players, live = !st.fin; const jump = p.pendingJump && live, kick = p.pendingAct && live, hit = b.pendingAct && live; for (const q of G.players) q.pendingJump = q.pendingAct = false;
    this.legs(st, live ? p.input : {}, jump, kick, d); this.fists(st, live ? b.input : {}, hit, d); this.things(st, d); this.shots(st, d); if (st.B) this.brute(st, d); this.bits(st, d); this.story(st, d); this.seat(st); this.look(st, dt);
  },

  /* ---------- the ground ---------- */
  floorAt(st, x, y0, y1, r = 30) { let best = null; for (const s of st.c.S) if (!s.off && !s.gone && s.x0 < x + r && s.x1 > x - r && s.y >= y0 - 6 && s.y <= y1 && (!best || s.y < best.y)) best = s; return best; },
  // what stops the suit: walls that still stand, containers, a step up
  front(st, M) {
    const h = M.duck > 0.5 ? MECH.HD : MECH.H, top = M.y - h, out = []; for (const w of st.c.W) if (!w.done && w.look !== 'hatch' && !w.open && Math.abs(w.x - M.x) < 320 && w.y > top + 20 && w.y - w.h < M.y - 8) out.push([w.x - w.w / 2, w.x + w.w / 2, w]);
    for (const t of st.c.T) if (t.kind === 'box' && !t.st && Math.abs(t.x - M.x) < 320 && t.y > M.y - h + 30 && t.y - t.h < M.y - 24) out.push([t.x - t.w / 2, t.x + t.w / 2, t]); else if (t.kind === 'beam' && M.duck < 0.7 && Math.abs(t.x + t.w / 2 - M.x) < 420 && Math.abs(t.y - M.y) < 40) out.push([t.x, t.x + t.w, t]); else if (t.kind === 'chimney') { }
    if (!M.leap) for (const s of st.c.S) if (!s.off && !s.gone && s.y < M.y - 26 && s.y > top && s.x1 > M.x - 200 && s.x0 < M.x + 200 && s.kind !== 'ledge') out.push([s.x0, s.x1, s]);
    const q = st.c.shaft; if (M.y > q.y0 + 60 && M.x > q.x0 - 100) { out.push([q.x1, q.x1 + 200, q]); if (M.y < q.y1 - 480) out.push([q.x0 - 200, q.x0, q]); } if (st.lock) out.push([st.lock[0] - 200, st.lock[0], q], [st.lock[1], st.lock[1] + 200, q]);
    // a raised drawbridge stands in the way like a door
    for (const s of st.c.S) if (s.kind === 'bridge' && s.fl < 0.8 && M.x < s.x0 && s.x0 - M.x < 320 && Math.abs(s.y - M.y) < 60) out.push([s.x0 - 8, s.x0 + 60, s]);
    // BRUTE is no ghost: they can't walk past it into the corner behind
    const B = st.B; if (st.fight && B && B.on && M.x < B.x - 90 && !['out', 'shove', 'charge'].includes(B.m)) out.push([B.x - 40, B.x + 300, B]); return out;
  },

  /* ---------- Pip: the legs ---------- */
  legs(st, i, jump, kick, dt) {
    const M = st.M, K = MECH; M.t += dt; for (const k of ['stun', 'inv', 'coy', 'buf', 'kick', 'glow', 'near']) M[k] = Math.max(0, M[k] - dt); M.sv += (-M.sq * 210 - M.sv * 15) * dt; M.sq += M.sv * dt; if ((M.blink -= dt) < -0.14) M.blink = 1.6 + Math.random() * 2.4; if (M.m === 'go' && Math.random() < dt * (Math.abs(M.vx) > 60 ? 5 : 1.6)) this.puffs(st, M, 1);
    if (M.m === 'wake') { M.duck = clamp(1 - (M.t - 0.7) / 0.6, 0, 1); if (M.t > 0.7 && !M.woke) { M.woke = true; M.mood = 'ok'; Sfx.play('mkWake'); FX.smoke(M.x - 60, M.y - 200, 6, 'rgba(230,236,245,0.7)', 26); } if (M.t > 1.35) { M.m = 'go'; this.stomp(st, M, 0.7); } this.feet(st, M, dt); return; }
    if (M.m === 'lift') return this.lifted(st, dt); if (M.m === 'hang') return this.hanging(st, i, jump, dt); if (M.m === 'zip') return this.zipping(st, i, jump, dt); if (M.m === 'show') { this.feet(st, M, dt); return; }
    if (jump) M.buf = 0.14; if (M.stun > 0) { i = {}; M.buf = 0; kick = false; } const dir = (i.right ? 1 : 0) - (i.left ? 1 : 0), on = M.on; if (on) M.coy = 0.1;
    const want = !!i.down && !!on || M.duck > 0.5 && this.under(st, M); M.duck = approach(M.duck, want ? 1 : 0, dt * (want ? 6 : 5)); const top = M.duck > 0.5 ? K.duck : K.walk, k = on ? (dir ? 720 : 1000) : M.leap ? 0 : 420; if (!M.leap) M.vx += clamp(dir * top - M.vx, -k * dt, k * dt); M.lean += (clamp(M.vx / 900, -0.2, 0.2) - M.lean) * Math.min(1, dt * 5);
    if (M.buf > 0 && M.coy > 0 && !(M.duck > 0.5 && this.under(st, M))) { M.buf = M.coy = 0; M.vy = -K.jump; M.duck = 0; M.cut = !on || this.gapAhead(st, M, 170); M.on = null; M.sv = 260; Sfx.play('mkJump'); this.puffs(st, M, 5); FX.dust(M.x, M.y, 0, 10); rumble(0, 0.3, 0.3, 120); }
    if (kick && M.kick <= 0 && !want) { M.kick = 0.42; M.kd = new Set(); Sfx.play('mkSwing', 0.8); }
    if (M.kick > 0.14 && M.kick < 0.34) this.strike(st, 'kick', M.x + 128, M.y - 62, 66, 1, -0.24, M.kd);
    if (!M.on) { if (!i.jump && M.vy < -300 && !M.cut && !M.leap) { M.vy *= 0.6; M.cut = true; } M.vy = Math.min(1150, M.vy + K.g * dt); }
    // sideways, up to what stands in the way
    let nx = M.x + M.vx * dt; M.wall = null; for (const [a, b, o] of this.front(st, M)) { if (M.x < (a + b) / 2 && nx + K.hw > a && M.x + K.hw <= a + 26) { nx = Math.min(nx, a - K.hw); M.wall = o; if (M.vx > 0) M.vx = 0; } else if (M.x > (a + b) / 2 && nx - K.hw < b && M.x - K.hw >= b - 26) { nx = Math.max(nx, b + K.hw); if (M.vx < 0) M.vx = 0; } } M.x = Math.max(nx, 90);
    const y0 = M.y; M.y += M.on ? 0 : M.vy * dt;
    if (M.on) { const s = this.floorAt(st, M.x, M.y - 20, M.y + 10); if (!s) { M.on = null; M.vy = 0; } else { M.on = s; M.y = s.y; if (s.kind === 'crack' && !s.sk) { s.sk = 0.01; Sfx.play('mkCrack'); } if (s.kind !== 'crack' && s.kind !== 'bridge' && !this.edge(st, M, s)) M.safe = { x: clamp(M.x, s.x0 + 90, s.x1 - 90), y: s.y }; } }
    else if (M.vy > 0) { for (const t of st.c.T) if (t.kind === 'box' && !t.st && Math.abs(t.x - M.x) < t.w / 2 + 40 && y0 <= t.y - t.h + 8 && M.y >= t.y - t.h) this.squash(st, t); const s = this.floorAt(st, M.x, y0, M.y, 34); if (s) { M.y = s.y; const v = M.vy; M.on = s; M.vy = 0; M.leap = false; M.last = null; this.stomp(st, M, clamp(v / 700, 0.6, 1.8)); } }
    if (M.vy > 0 && M.y > (M.x > 12800 ? K.A : st.sun ? K.R : K.F) + 420) this.fall(st);
    if (!st.sun && M.hold0 && !M.on && M.m === 'go' && M.vy > 0 && M.y > M.hold0.y + 700) this.fall(st); this.feet(st, M, dt); this.touch(st, M);
  },
  under(st, M) { return st.c.T.some(t => t.kind === 'beam' && M.x + MECH.hw > t.x && M.x - MECH.hw < t.x + t.w && Math.abs(t.y - M.y) < 40); },
  edge(st, M, s) { return M.x > s.x1 - 70 && !this.floorAt(st, s.x1 + 60, s.y - 120, s.y + 200) || M.x < s.x0 + 60; },
  // two big feet: the one that is left behind swings forward, and comes down with a thump
  feet(st, M, dt) {
    const air = !M.on && M.m !== 'wake' && M.m !== 'show'; for (let j = 0; j < 2; j++) {
      const f = M.f[j], o = M.f[1 - j], off = (j ? 1 : -1) * (30 + 22 * M.duck), home = M.x + off + M.vx * 0.13; if (air) { const tx = M.x + off * 0.9 - M.vx * 0.05 + (M.vy < 0 ? -10 : 8) * (j ? 1 : -1), ty = M.y - (M.vy < 0 ? (j ? 26 : 4) : (j ? 6 : 20)) - (M.tuck || 0) * 74; f.x += (tx - f.x) * Math.min(1, dt * 16); f.y += (ty - f.y) * Math.min(1, dt * 16); f.t = -1; continue; }
      const gy = M.y; if (f.t >= 0) { f.t += dt / f.d; const u = Math.min(1, f.t), e = u * u * (3 - 2 * u); f.x = f.x0 + (home + M.vx * 0.06 - f.x0) * e; f.y = gy - Math.sin(u * 3.1416) * (34 + Math.abs(M.vx) * 0.06); if (u >= 1) { f.t = -1; f.y = gy; this.step1(st, M, f); } }
      else { if (Math.abs(f.y - gy) > 1) f.y += (gy - f.y) * Math.min(1, dt * 24); const d = Math.abs(f.x - home); if (d > (Math.abs(M.vx) > 20 ? 58 : 16) && o.t < 0) { f.t = 0; f.x0 = f.x; f.d = clamp(0.36 - Math.abs(M.vx) * 0.0005, 0.19, 0.36); } }
    }
  },
  step1(st, M, f) { if (Math.abs(M.vx) < 30 && M !== st.B) return; M.sv += 70; const own = M === st.M; if (Cam.see(f.x, f.y, 300)) { FX.dust(f.x, f.y, 0, 5); Cam.kick(0, own ? 2.6 : 2); Sfx.play('mkStep', own ? 1 : 0.7); } this.hop(st, f.x, f.y, 190, 150); },
  // everything small on the floor hops when something this heavy comes down
  hop(st, x, y, r, v) { for (const t of st.c.T) if (t.kind === 'toy' && !t.st && Math.abs(t.x - x) < r && Math.abs(t.y - y) < 20 && t.vy >= 0) { t.vy = -v * (0.6 + 0.6 * Math.random()) * (1 - Math.abs(t.x - x) / r * 0.6); t.va = (Math.random() - 0.5) * 3; } },
  stomp(st, M, k) { M.sv += 420 * k; const own = M === st.M; FX.dust(M.x - 40, M.y, 0, 12); FX.dust(M.x + 40, M.y, 0, 12); FX.smoke(M.x - 70, M.y - 6, 4, 'rgba(236,226,206,0.7)', 20 * k); FX.smoke(M.x + 70, M.y - 6, 4, 'rgba(236,226,206,0.7)', 20 * k); Cam.kick(0, 9 * k); Cam.punch(0.012 * k); Sfx.play('mkLand', k); if (own) rumble(0, 0.5 * k, 0.6 * k, 180); this.hop(st, M.x, M.y, 420, 330 * k); for (const f of M.f) f.t = -1; if (k > 0.8) st.waves.push({ x: M.x, y: M.y, t: 0, own: true }); },
  puffs(st, M, n) { for (let i = 0; i < n; i++) FX.smoke(M.x - 74 + Math.random() * 14, M.y - this.legH(M) - 150, 1, M === st.B ? 'rgba(60,50,60,0.6)' : 'rgba(236,236,240,0.6)', 16); },
  hurt(st, how, dir = -1) { const M = st.M; if (M.inv > 0 || M.m === 'lift' || st.fin) return false; st.n.dent++; M.stun = 0.5; M.inv = 1.4; M.sv += 200; M.mood = 'ow'; M.moodT = 0.9; if (M.m === 'go') M.vx = dir * 230; Sfx.play('mkClonk'); FX.hit(M.x + 40, M.y - 200, { col: '#f3cf8e' }); FX.word(how || 'Clonk!', M.x, M.y - MECH.H - 40, '#e8a85c', 44); Cam.kick(dir * 8, 5); hitStop(0.05); this.burst(st, M.x + 30, M.y - 200, 7, 'metal'); rumble(0, 0.6, 0.6, 200); rumble(1, 0.6, 0.6, 200); return true; },
  fall(st) { const M = st.M; if (M.m === 'lift') return; st.n.fall++; st.n.dent++; G.falls++; Sfx.play('mkWhoops'); M.m = 'lift'; M.lt = 0; M.lx = M.x; M.ly = M.y; M.vx = M.vy = 0; M.on = null; M.leap = false; this.carryOver(st, M); },
  // the fourth fall at the same hole: the drones set the suit down on its far side. In the shaft: after three missed leaps from
  // one hold the hand catches the next by itself
  carryOver(st, M) {
    if (!st.sun && M.hold0) { M.miss = (M.miss || 0) + 1; return; } const a = M.safe; M.fn = M.fx !== undefined && Math.abs(M.fx - a.x) < 260 ? M.fn + 1 : 1; M.fx = a.x; if (M.fn < 4) return;
    const far = st.c.S.filter(s => s.x0 > a.x + 60 && s.x0 < a.x + 1900 && !['crack', 'bridge', 'ledge'].includes(s.kind) && Math.abs(s.y - a.y) < 200).sort((p, q) => p.x0 - q.x0)[0];
    if (!far || st.c.S.some(s => s.kind === 'bridge' && s.off && s.x0 > a.x && s.x0 < far.x0)) return; M.safe = { x: far.x0 + 100, y: far.y }; M.fn = 0; M.fx = undefined; FX.word('Over you go!', M.x, a.y - 330, '#f3cf86', 44);
  },
  // two crane drones bring it back up
  lifted(st, dt) { const M = st.M, h = !st.sun && M.hold0, s = h ? { x: h.x - 28, y: h.y + 420 } : M.safe; M.lt += dt; const u = clamp(M.lt / 1.35, 0, 1), e = u * u * (3 - 2 * u); M.x = M.lx + (s.x - M.lx) * e; M.y = M.ly + (s.y - 60 - M.ly) * e; M.duck = 0; this.feet(st, M, dt); if (u >= 1 && h) { M.m = 'hang'; M.held = M.arms[1]; M.held.m = 'idle'; M.hx = h.x; M.hy = h.y; M.swing = M.sw = 0; M.ht = 0; M.leap = false; M.inv = 1; Sfx.play('mkGrab'); return; } if (u >= 1) { M.m = 'go'; M.vy = 200; M.inv = 1; for (const s of st.c.S) if (s.kind === 'crack') { if (s.gone) s.sk = Math.max(s.sk, 3.1); else s.sk = 0; } } },
  // bolts, drums and drones that reach the suit
  touch(st, M) {
    const top = M.y - (M.duck > 0.5 ? MECH.HD : MECH.H) - 30; for (const g of st.c.G) if (!g.got && Math.abs(g.x - M.x) < 92 && g.y > top && g.y < M.y + 10) this.bolt(st, g);
    if (st.c.T.some(t => t.kind === 'toy' && !t.st && Math.abs(t.x - M.x) < 86 && Math.abs(t.y - M.y) < 30 && Math.abs(M.vx) > 40 && M.on && (this.shove(st, t, M), true))) { }
  },
  shove(st, t, M) { t.st = 1; t.vx = Math.sign(t.x - M.x || 1) * (180 + Math.random() * 160) + M.vx * 0.8; t.vy = -260 - Math.random() * 260; t.va = (Math.random() - 0.5) * 14; Sfx.play('mkTin', 0.5); },
  bolt(st, g) { g.got = st.t || 0.01; st.n.bolt++; Sfx.play('mkBolt', 1 + (st.n.bolt % 6) * 0.06); FX.glint(g.x, g.y, '#f3cf86'); },

  /* ---------- Bo: the arms ---------- */
  fists(st, i, hit, dt) {
    const M = st.M, [sx, sy] = this.shoulder(M); if (M.m === 'wake' || M.m === 'lift' || M.m === 'show') { for (const a of M.arms) this.rest(M, a, dt); return; }
    const up = i.up || i.jump, aim = up ? (i.left ? [-0.6, -0.8] : [0.72, -0.7]) : i.down ? [0.78, 0.63] : i.left ? [-1, -0.1] : [1, 0.08]; M.aim = aim;
    if (M.m === 'go' && !M.on && hit && this.reachable(st, M)) { M.grab = 0.72; hit = false; } M.grab = Math.max(0, (M.grab || 0) - dt); if ((M.grab > 0 || i.act && !M.on || M.leap && M.vy > 0 && M.miss >= 3) && M.m === 'go') this.catchHold(st, M); // (an early press lasts until the hold is near, a button kept down as well)
    const free = M.arms.filter(a => a.m === 'idle' && a !== M.held), a = free.sort((p, q) => q.t - p.t)[0]; if (M.stun > 0.3) hit = false;
    // hold it: the fist glows and shakes; let go and it flies
    if (hit && a) this.punch(st, M, a, M.m === 'hang' ? [0.25, -0.97] : aim); M.hold = i.act ? (M.hold || 0) + dt : 0; if (i.act && M.hold > 0.32 && a && M.m === 'go') { if (!a.ch) Sfx.play('mkCharge'); a.ch = Math.min(1, a.ch + dt * 2.4); M.chA = a; } else if (!i.act && M.chA) { const q = M.chA; M.chA = null; if (q.ch > 0.55) this.rocket(st, M, q, aim); q.ch = 0; }
    for (const q of M.arms) {
      q.t += dt; if (q === M.held) { q.x = M.hx; q.y = M.hy; continue; } if (q.m === 'idle') { this.rest(M, q, dt); continue; }
      if (q.m === 'jab') { const L = MECH.reach, u = q.t < 0.09 ? q.t / 0.09 : q.t < 0.17 ? 1 : 1 - (q.t - 0.17) / 0.17, e = q.t < 0.09 ? 1 - Math.pow(1 - u, 3) : u; q.x = sx + q.dx * (30 + (L - 30) * e); q.y = sy + q.dy * (30 + (L - 30) * e); if (q.t < 0.2) this.strike(st, 'fist', q.x, q.y, 58, q.dx, q.dy, q.hit); if (q.t > 0.34) { q.m = 'idle'; q.t = 0; } }
      else if (q.m === 'fly') { const v = 1250 * dt; if (!q.ret) { if (q.goal) { const g = this.goalAt(q.goal), dx = g[0] - q.x, dy = g[1] - q.y, l = Math.hypot(dx, dy) || 1; q.dx += (dx / l - q.dx) * Math.min(1, dt * 14); q.dy += (dy / l - q.dy) * Math.min(1, dt * 14); } q.x += q.dx * v; q.y += q.dy * v; q.d += v; if (this.strike(st, 'fist', q.x, q.y, 62, q.dx, q.dy, q.hit, 1.5) || q.d > 760) { q.ret = true; } if (Math.random() < 0.6) FX.smoke(q.x - q.dx * 40, q.y - q.dy * 40, 1, 'rgba(255,220,170,0.6)', 12); } else { const dx = sx + 40 - q.x, dy = sy + 20 - q.y, l = Math.hypot(dx, dy); if (l < v * 1.6 + 10) { q.m = 'idle'; q.t = 0; M.sv += 60; Sfx.play('mkDock'); } else { q.x += dx / l * v * 1.4; q.y += dy / l * v * 1.4; } } }
      for (const g of st.c.G) if (!g.got && Math.abs(g.x - q.x) < 56 && Math.abs(g.y - q.y) < 56) this.bolt(st, g);
    }
  },
  rest(M, a, dt) { const [sx, sy] = this.shoulder(M), j = M.arms.indexOf(a), w = Math.sin(M.t * 2.4 + j * 2) * 4, sw = M.f[j].t >= 0 ? 14 : -8; const st = G.mst, B = st && M === st.M ? st.B : null; let tx = sx + (j ? -84 : 88) + (j ? -1 : 1) * sw * 1.6 * (Math.abs(M.vx) > 60 ? 1 : 0), ty = sy + (j ? 98 : 52) + w; if (B && B.m === 'shove') { tx = sx + 106; ty = sy + (j ? 14 : -6); } else if (st.fin && st.fin.t > 0.28 && st.fin.t < 1.9) { tx = sx + (j ? 34 : -40); ty = sy + (j ? -165 : 74); } else if (B && B.m === 'out') { tx = sx + (j ? -96 : 60); ty = sy + (j ? 70 : 20) + w; } else if (M.m === 'show') { tx = sx + (j ? -104 : 92); ty = sy - 104 + w * 4 * (st.fin && st.fin.lit ? 3 : 1); } else if (a.ch) { tx = sx - 30 + (Math.random() - 0.5) * 6 * a.ch; ty = sy + 14 + (Math.random() - 0.5) * 6 * a.ch; } else if (!M.on && M.m === 'go') { tx = sx + (j ? (M.grab > 0 ? 24 : -84) : 98); ty = sy + (M.grab > 0 && j ? -140 : j ? 40 : -34); } else if (M.duck > 0.5) { tx = sx + (j ? -70 : 84); ty = sy + (j ? 84 : 30); } const k = Math.min(1, dt * 16); a.x += (tx - a.x) * k; a.y += (ty - a.y) * k; if (Math.hypot(a.x - sx, a.y - sy) > 260) { a.x = tx; a.y = ty; } },
  goalAt(g) { return g.at ? g.at() : [g.x, g.y]; },
  // everything a fist could go for: rings, drones, the ball, throws, BRUTE's open spot
  goals(st) {
    const out = [], c = st.c; for (const w of c.W) if (!w.done && !w.open) for (const r of w.rings) if (r.n < r.hp && r.k !== 'kick' && r.k !== 'ball') { const [x, y] = this.ringAt(w, r); out.push({ x, y, r, w }); } for (const t of c.T) if (!t.st && (t.kind === 'drone' && t.on || t.kind === 'crate' || t.kind === 'far') || t.kind === 'ball' && !t.to.done) out.push({ x: t.x, y: t.y - (t.kind === 'crate' ? -30 : 0), t }); for (const q of st.P) if (!q.back) out.push({ x: q.x, y: q.y, q }); const B = st.B; if (B && B.ring && B.ring.k !== 'kick') { const [x, y] = this.spotAt(B, B.ring.k); out.push({ x, y, B }); } return out;
  },
  aimFor(st, x, y, d, R, cone) { let best = null, bd = 1e9; for (const g of this.goals(st)) { const dx = g.x - x, dy = g.y - y, l = Math.hypot(dx, dy); if (l > R || l < 1) continue; const k = (dx * d[0] + dy * d[1]) / l / Math.hypot(d[0], d[1]); if (k > cone && l * (2 - k) < bd) { bd = l * (2 - k); best = g; } } return best; },
  punch(st, M, a, d) { const [sx, sy] = this.shoulder(M), g = this.aimFor(st, sx, sy, d, 330, 0.72); let dx = d[0], dy = d[1]; if (g) { dx = g.x - sx; dy = g.y - sy; } const l = Math.hypot(dx, dy) || 1; Object.assign(a, { m: 'jab', t: 0, dx: dx / l, dy: dy / l, hit: new Set(), ch: 0 }); M.lean += 0.05; Sfx.play('mkSwing'); },
  rocket(st, M, a, d) { const [sx, sy] = this.shoulder(M), g = this.aimFor(st, sx, sy, d, 820, 0.5); let dx = d[0], dy = d[1]; if (g) { dx = g.x - sx; dy = g.y - sy; } const l = Math.hypot(dx, dy) || 1; Object.assign(a, { m: 'fly', t: 0, d: 0, dx: dx / l, dy: dy / l, x: sx + dx / l * 60, y: sy + dy / l * 60, hit: new Set(), ret: false, goal: g }); M.vx -= dx / l * 60; M.sv += 120; Sfx.play('mkRocket'); Cam.kick(-6, 0); },

  // a kick or a fist lands at x, y: what does it hit?
  ringAt(w, r) { const y = { kick: 56, mid: 192, high: 300, sky: 0, ball: 200 }[r.k]; return r.k === 'sky' ? [w.x, w.y + 40] : [w.x - w.w / 2 - 4, w.y - y]; },
  strike(st, how, x, y, r, dx, dy, hit, pow = 1) {
    let any = false; const c = st.c, M = st.M, near = (a, b, q) => Math.hypot(a - x, b - y) < r + q; const once = o => { if (hit.has(o)) return false; hit.add(o); any = true; return true; };
    for (const w of c.W) if (!w.done && !w.open && Math.abs(w.x - x) < 330) for (const q of w.rings) { if (q.n >= q.hp || (q.k === 'kick') !== (how === 'kick') || q.k === 'ball') continue; const [a, b] = this.ringAt(w, q); if (near(a, b, 34) && once(q)) { q.n++; q.t = 0; this.impact(st, a, b, dx); if (w.rings.every(z => z.n >= z.hp)) this.smash(st, w); else { FX.word(['Boom!', 'Bam!', 'Clang!'][q.k.length % 3], a - 20, b - 60, '#f3cf86', 40); Sfx.play('mkHit'); } } }
    for (const w of c.W) if (!w.done && !w.open && !any && how === 'fist' && Math.abs(w.x - x) < w.w / 2 + 50 && w.look !== 'hatch' && y > w.y - w.h && y < w.y && once(w)) { Sfx.play('mkTin'); FX.sparks(x + 20, y, 8, '#f3d8a4'); w.t = 0.2; }
    for (const t of c.T) {
      if (Math.abs(t.x - x) > 260 || t.st && t.kind !== 'ball') continue; if (t.kind === 'box' && x + r > t.x - t.w / 2 && x - r < t.x + t.w / 2 && y + r * 0.7 > t.y - t.h && y - r * 0.7 < t.y && once(t)) { this.launch(st, t, dx, how === 'kick' ? -0.35 : dy - 0.16, pow); this.impact(st, x + 20, y, dx); }
      else if (t.kind === 'toy' && near(t.x, t.y - 14, 12)) this.shove(st, t, M); else if (t.kind === 'drone' && near(t.x, t.y, 38) && once(t)) this.drone(st, t, dx, dy); else if (t.kind === 'crate' && near(t.x, t.y + 30, 50) && once(t)) this.crate(st, t);
      else if (t.kind === 'far' && near(t.x, t.y, 40) && once(t)) { t.st = 1; t.t = 0; t.to.off = false; this.impact(st, t.x, t.y, 1); Sfx.play('mkBridge'); FX.word('Bridge!', t.x - 60, t.y - 80, '#c8d8a0', 44); } else if (t.kind === 'ball' && near(t.x, t.y, t.r) && once(t)) { t.va = 3.1 * pow; t.hot = 1; this.impact(st, x + 30, y, 1); Sfx.play('mkGong'); FX.word('Bong!', t.x, t.y - 110, '#f3cf86', 46); }
    }
    for (const q of st.P) if (!q.back && near(q.x, q.y, 58 + (q.ease || 0) * 9) && once(q)) { q.back = true; q.t = 0; const B = st.B, tx = B ? B.x : q.x + 600, ty = B ? B.y - 180 : q.y - 200, T1 = 0.5; q.vx = (tx - q.x) / T1; q.vy = (ty - q.y) / T1 - 0.5 * 500 * T1; q.g = 500; q.va = 12; st.n.bat++; this.impact(st, q.x, q.y, 1); Sfx.play('mkBat'); FX.word('Return to sender!', q.x - 60, q.y - 190, '#f3cf86', 42); st.slow = 0.45; hitStop(0.07); }
    const B = st.B; if (B && B.ring && (B.ring.k === 'kick') === (how === 'kick')) { const [a, b] = this.spotAt(B, B.ring.k); if (near(a, b, 52) && once(B)) this.wound(st, B, a, b); } else if (B && B.m === 'charge' && how === 'fist' && dx > 0.5 && Math.abs(B.x - 90 - x) < r + 60 && once(B)) this.clash(st, B, x, y);
    return any;
  },
  impact(st, x, y, dir) { FX.hit(x, y, { col: '#fff2c0' }); FX.sparks(x, y, 16, '#f3cf8e'); FX.ring(x, y, 78, '#ffffff', 6); Cam.kick(7 * (dir || 1), 0); Cam.punch(0.014); hitStop(0.045); rumble(1, 0.6, 0.5, 130); },
  burst(st, x, y, n, look, dir = 0, v = 1) { for (let i = 0; i < n; i++) st.bits.push({ x: x + (Math.random() - 0.5) * 60, y: y + (Math.random() - 0.5) * 60, vx: ((Math.random() - 0.5) * 520 + dir * 420) * v, vy: (-160 - Math.random() * 460) * v, a: Math.random() * 6, va: (Math.random() - 0.5) * 16, t: 0, life: 1.1 + Math.random() * 0.9, s: 0.7 + Math.random() * 1.5, k: Math.floor(Math.random() * 6), look }); if (st.bits.length > 260) st.bits.splice(0, st.bits.length - 260); },
  smash(st, w) {
    w.done = st.t; st.n.smash++; const n = w.look === 'thick' ? 60 : 44; for (let i = 0; i < 6; i++) this.burst(st, w.x, w.y - (w.look === 'hatch' ? 0 : w.h * (i + 0.5) / 6), n / 6, w.look === 'thick' ? 'brick' : w.look === 'board' ? 'board' : 'steel', w.look === 'hatch' ? 0 : 1, 1.15); Sfx.play('mkSmash'); Cam.kick(14, 6); Cam.punch(0.03); hitStop(0.09); st.slow = 0.5; for (let i = 0; i < 5; i++) FX.smoke(w.x, w.y - i * 80, 3, 'rgba(210,205,200,0.6)', 34); FX.word(w.look === 'hatch' ? 'Daylight!' : 'SMASH!', w.x - 40, w.y - (w.look === 'hatch' ? -330 : 340), '#f3cf86', 60); rumble(0, 0.7, 0.7, 260); rumble(1, 0.7, 0.7, 260); if (st.M.m === 'go') st.M.vx = Math.max(st.M.vx, 120); if (w.look === 'hatch') this.out(st);
  },
  launch(st, t, dx, dy, pow) { t.st = 1; t.t = 0; t.vx = dx * 980 * pow + 120; t.vy = Math.min(-200, dy * 800); t.va = 7 + Math.random() * 5; st.n.smash++; Sfx.play('mkCrash'); if (st.n.smash % 3 === 1) FX.word(['Wham!', 'Kapow!', 'Off you go!'][st.n.smash % 9 / 3 | 0], t.x, t.y - 150, '#f3cf86', 44); },
  squash(st, t) { if (t.st) return; t.st = 2; t.t = 0; st.n.smash++; st.M.vy = Math.min(st.M.vy, 260); Sfx.play('mkCrash'); FX.dust(t.x, t.y, 0, 16); this.burst(st, t.x, t.y - 40, 10, 'steel'); FX.word('Crunch!', t.x, t.y - 160, '#f3cf86', 42); },
  drone(st, t, dx, dy) { t.st = 1; t.t = 0; t.vx = dx * 700 + 160; t.vy = dy * 700 - 160; t.va = 22; st.n.smash++; this.impact(st, t.x, t.y, dx); Sfx.play('mkZap'); for (let i = 0; i < 2; i++) this.drop(st, t.x, t.y); },
  crate(st, t) { t.st = 1; st.n.smash++; this.impact(st, t.x, t.y + 30, 1); Sfx.play('mkCrash'); this.burst(st, t.x, t.y + 30, 16, 'wood'); for (let i = 0; i < t.n; i++) this.drop(st, t.x + (i - t.n / 2) * 12, t.y + 20); },
  // loose bolts fall out and are picked up when the suit walks over them (they are extra)
  drop(st, x, y) { st.bits.push({ x, y, vx: (Math.random() - 0.4) * 360, vy: -260 - Math.random() * 200, a: 0, va: 6, t: 0, life: 6, s: 1, look: 'bolt', bolt: true }); },

  /* ---------- the things on the way ---------- */
  things(st, dt) {
    const c = st.c, M = st.M; if (M.moodT > 0 && (M.moodT -= dt) <= 0) M.mood = 'ok';
    for (const w of c.W) { w.t = Math.max(0, w.t - dt); for (const r of w.rings) r.t += dt; }
    for (const s of c.S) { if (s.kind === 'bridge' && !s.off && s.fl < 1) { const was = s.fl; s.fl = Math.min(1, s.fl + dt * 1.5); if (was < 1 && s.fl >= 1) { Sfx.play('mkLand', 0.7); Cam.kick(0, 5); FX.dust(s.x1, s.y, 0, 12); } } if (s.sk) { s.sk += dt; if (!s.gone && s.sk > 0.75) { s.gone = true; Sfx.play('mkCrumble'); this.burst(st, (s.x0 + s.x1) / 2, s.y + 20, 14, 'brick', 0, 0.6); }
      // (a drone brings a new slab after a while: whoever turned round behind them stood in front of a hole too wide to jump)
      if (s.gone && s.sk > 3 && (s.fix || Math.abs(M.x - (s.x0 + s.x1) / 2) > 200 || M.on)) { s.fix = Math.min(1, (s.fix || 0) + dt / 0.9); if (s.fix >= 1) { s.sk = s.fix = 0; s.gone = false; if (Cam.see(s.x0, s.y, 200)) { Sfx.play('mkLand', 0.4); FX.dust((s.x0 + s.x1) / 2, s.y, 0, 8); } } } } }
    for (const t of c.T) {
      if (Math.abs(t.x - M.x) > 1900 && t.kind !== 'ball') continue; t.t += dt;
      if (t.kind === 'toy') { if (t.vy !== 0 || t.st) { t.vy += 1500 * dt; t.y += t.vy * dt; t.x += t.vx * dt; t.a += t.va * dt; if (t.y > t.y0 && t.vy > 0) { const s = this.floorAt(st, t.x, t.y - 40, t.y + 6, 4); if (s) { t.y = s.y; t.vy = Math.abs(t.vy) > 160 ? -t.vy * 0.4 : 0; t.vx *= 0.6; t.va *= 0.5; if (!t.vy) { t.a = 0; t.va = 0; if (Math.abs(t.vx) < 20) { t.vx = 0; t.st = 0; } t.y0 = t.y; } } } } }
      else if (t.kind === 'box') { if (t.st === 1) { t.vy += 1300 * dt; t.x += t.vx * dt; t.y += t.vy * dt; t.a += t.va * dt; for (const w of c.W) if (!w.done && !w.open && w.look !== 'hatch' && Math.abs(w.x - t.x) < 90 && t.y > w.y - w.h && t.vx > 0) { t.vx *= -0.3; t.t = Math.max(t.t, 1); Sfx.play('mkCrash'); w.t = 0.2; this.burst(st, t.x, t.y - 40, 8, 'steel'); } for (const o of c.T) if (o !== t && !o.st && (o.kind === 'box' || o.kind === 'drone' && o.on) && Math.abs(o.x - t.x) < 140 && Math.abs(o.y - 46 - t.y + 46) < 110) { if (o.kind === 'box') this.launch(st, o, 0.8, -0.3, 0.8); else this.drone(st, o, 1, -0.4); } }
        else if (!t.st && t.y < 1e6) { const under = this.boxFloor(st, t); if (t.y < under - 1) { t.vy += 1500 * dt; t.y = Math.min(under, t.y + t.vy * dt); if (t.y >= under) { t.vy = 0; Sfx.play('mkLand', 0.4); FX.dust(t.x, t.y, 0, 8); Cam.kick(0, 3); } } } }
      else if (t.kind === 'drone') this.flyer(st, t, dt);
      else if (t.kind === 'drums') { if (!t.go && M.x > t.x - 760) { t.go = true; t.left = t.n; t.next = 0.1; } if (t.go && t.left > 0 && (t.next -= dt) <= 0) { t.left--; t.next = 1.5; st.P.push({ kind: 'drum', x: t.x + 20, y: t.y - 54, vx: -330, vy: 0, a: 0, va: -6, t: 0, r: 52, roll: true, floor: t.y }); Sfx.play('mkRoll'); } }
      else if (t.kind === 'ball') { const g = 5.2; t.ang = t.ang === undefined ? 0 : t.ang; t.va += (-Math.sin(t.ang) * g - t.va * 0.25) * dt; t.ang += t.va * dt; t.x = t.x0 + Math.sin(t.ang) * t.len; t.y = t.y0 - t.len + Math.cos(t.ang) * t.len; const D = t.to; if (!D.done && t.hot && t.x + t.r > D.x - D.w / 2) { D.rings[0].n = 1; this.smash(st, D); t.va *= 0.5; Sfx.play('mkGong'); } if (t.hot && t.va < 0 && t.x < t.x0 - 40) t.hot = 0; }
    }
    for (const w of st.waves) { w.t += dt; } st.waves = st.waves.filter(w => w.t < 0.5);
  },
  boxFloor(st, t) { let y = t.y0 + 4000; const s = this.floorAt(st, t.x, t.y - 4, t.y + 900, 40); if (s) y = s.y; for (const o of st.c.T) if (o !== t && o.kind === 'box' && !o.st && Math.abs(o.x - t.x) < 80 && o.y > t.y + 20) y = Math.min(y, o.y - o.h); return y; },
  // drones: they wait up in the hall, then one after the other they dive at the dome
  flyer(st, t, dt) {
    const M = st.M; if (t.st) { t.vy += 1100 * dt; t.x += t.vx * dt; t.y += t.vy * dt; t.a += t.va * dt; if (!t.pop && t.t > 0.55) { t.pop = true; FX.boom(t.x, t.y, 0.6); Sfx.play('mkPop'); this.burst(st, t.x, t.y, 9, 'metal'); } return; }
    if (t.zip) return; if (!t.on) { if (M.x > t.x0 - 620 && M.y < t.y0 + 700) { t.on = true; t.t = 0; t.y = t.y0 - 300; t.m = 'come'; t.wait = 1.1 + t.ph * 0.5; } return; }
    const hx = M.x + 6, hy = M.y - 270; if (t.m === 'come') { const tx = M.x + 250 + Math.sin(t.t * 1.4 + t.ph) * 70, ty = M.y - 420 + Math.sin(t.t * 2.2 + t.ph * 2) * 40 + (t.ph % 2) * 40; t.vx += ((tx - t.x) * 5 - t.vx * 3) * dt; t.vy += ((ty - t.y) * 5 - t.vy * 3) * dt; if (t.t > t.wait && Math.abs(M.x - t.x) < 460 && M.m === 'go') { t.dives = (t.dives || 0) + 1; t.m = t.dives > 4 ? 'tired' : 'aim'; t.t = 0; Sfx.play(t.dives > 4 ? 'mkDive' : 'mkBeep'); } }
    // (after four dives it is out of breath and sinks to where a fist finds it: one that was never hit in time went on for ever)
    else if (t.m === 'tired') { t.vx += ((M.x + 215 - t.x) * 5 - t.vx * 3.4) * dt; t.vy += ((M.y - 262 + Math.sin(t.t * 9) * 5 - t.y) * 5 - t.vy * 3.4) * dt; if (Math.random() < 2.5 * dt) FX.smoke(t.x, t.y - 20, 1, 'rgba(90,84,86,0.6)', 10); }
    else if (t.m === 'aim') { t.vx *= 1 - 5 * dt; t.vy = -40; if (t.t > 0.65) { t.m = 'dive'; t.t = 0; const dx = hx - t.x, dy = hy - t.y, l = Math.hypot(dx, dy) || 1; t.vx = dx / l * 560; t.vy = dy / l * 560; Sfx.play('mkDive'); } }
    else if (t.m === 'dive') { if (Math.hypot(hx - t.x, hy - t.y) < 78 && M.duck < 0.6) { this.hurt(st, 'Clonk!', -1); t.m = 'back'; t.t = 0; t.vx = 300; t.vy = -420; } else if (t.t > 1) { t.m = 'back'; t.t = 0; } } else { t.vx += ((M.x + 260 - t.x) * 3 - t.vx * 2) * dt; t.vy += ((M.y - 430 - t.y) * 3 - t.vy * 2) * dt; if (t.t > 1.4) { t.m = 'come'; t.t = 0; t.wait = 1.4; } }
    t.x += t.vx * dt; t.y += t.vy * dt; t.a = clamp(t.vx / 900, -0.5, 0.5); if (t.x < M.x - 900) { t.st = 1; t.pop = true; }
  },
  // what flies or rolls at them: containers and tanks from BRUTE, drums, barrels down the shaft
  shots(st, dt) {
    const M = st.M; for (const q of st.P) {
      q.t += dt; q.vy += (q.roll ? 0 : q.g || 0) * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.a += q.va * dt; const h = M.duck > 0.5 ? MECH.HD - 20 : MECH.H;
      if (q.back) { const B = st.B; if (B && Math.hypot(B.x - q.x, B.y - 170 - q.y) < 130) { q.dead = true; this.burst(st, q.x, q.y, 22, q.kind === 'barrel' ? 'wood' : 'steel', 1); this.returned(st, B); } else if (q.t > 1.2) q.dead = true; continue; }
      if (q.roll) { if (Math.random() < 0.3) FX.dust(q.x + 30, q.floor, 0, 1); if (Math.abs(q.x - M.x) < 88 && M.y > q.y - 20 && Math.abs(M.y - q.floor) < 130) { if (this.hurt(st, 'Bonk!', -1)) { q.dead = true; this.burst(st, q.x, q.y, 14, 'metal', 1); } } if (M.kick > 0.12 && M.kick < 0.36 && q.x > M.x && q.x - M.x < 210 && Math.abs(M.y - q.floor) < 30) { q.dead = true; st.n.smash++; this.impact(st, q.x, q.y, 1); this.burst(st, q.x, q.y, 16, 'metal', 1); Sfx.play('mkCrash'); } if (q.x < M.x - 800) q.dead = true; const f = this.floorAt(st, q.x, q.floor - 10, q.floor + 10, 0); if (!f) q.roll = false, q.g = 1500, q.vy = 0; continue; }
      if (q.drop) { if (Math.abs(q.x - M.x) < 86 && q.y > M.y - 330 && q.y < M.y) { if (this.hurt(st, 'Bonk!', q.x < M.x ? 1 : -1)) { q.dead = true; this.burst(st, q.x, q.y, 14, 'wood'); } } if (q.y > M.y + 700) q.dead = true; continue; }
      if (M.m !== 'lift' && Math.abs(q.x - M.x) < 96 && q.y > M.y - h - 10 && q.y < M.y + 10 && M.inv <= 0) { this.hurt(st, 'Clang!', -1); q.dead = true; this.burst(st, q.x, q.y, 18, 'steel', -0.4); } if (q.t > 4 || q.x < M.x - 900) q.dead = true;
    } st.P = st.P.filter(q => !q.dead);
  },
  bits(st, dt) { const M = st.M; for (const b of st.bits) { b.t += dt; b.vy += 1250 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.a += b.va * dt; if (b.vy > 0 && b.t > 0.15) { const s = this.floorAt(st, b.x, b.y - 24, b.y + 4, 0); if (s) { b.y = s.y - 3; b.vy *= -0.38; b.vx *= 0.7; b.va *= 0.6; if (Math.abs(b.vy) < 50) b.vy = 0; } } if (b.bolt && b.t > 0.35) { const dx = M.x - b.x, dy = M.y - 150 - b.y, l = Math.hypot(dx, dy); if (l < 330) { b.vx += dx / l * 3400 * dt; b.vy += dy / l * 3400 * dt; b.vx *= 1 - 3 * dt; b.vy *= 1 - 3 * dt; } if (l < 90 || b.t > 5.5) { b.life = 0; st.n.bolt++; Sfx.play('mkBolt', 1.2); } } } st.bits = st.bits.filter(b => b.t < b.life); },

  /* ---------- climbing: Pip leaps, Bo grabs ---------- */
  reachable(st, M) { return st.c.H.some(h => !(st.sun && h.k !== 'zip') && Math.abs(h.x - M.x) < 420 && h.y < M.y + 40 && h.y > M.y - 700); },
  // (the hold just left can't be caught again while the suit still rises: whoever pressed early hung there for ever)
  catchHold(st, M) {
    const [sx, sy] = this.shoulder(M); let best = null, bd = 128; for (const h of st.c.H) { if (h === M.last && (M.y > h.y + 330 || M.vy < 0) || h.used && h.k === 'zip' || st.sun && h.k !== 'zip') continue; const d = Math.hypot(h.x - sx - 20, h.y - (sy - 130)); if (d < bd) { bd = d; best = h; } } if (!best) return;
    if (best !== M.hold0) M.miss = 0; M.held = M.arms[1]; M.held.m = 'idle'; M.hold0 = best; M.hx = best.x; M.hy = best.y; M.grab = 0; M.leap = false; M.on = null; best.used = true; best.t = st.t; M.swing = clamp((M.x - best.x) / 200, -0.6, 0.6); M.sw = clamp(M.vx / 260, -1.6, 1.6); M.vx = M.vy = 0; M.ht = 0; Sfx.play('mkGrab'); FX.hit(best.x, best.y, { col: '#b4cce0' }); Cam.kick(0, 5); rumble(1, 0.5, 0.3, 120); FX.word(best.k === 'zip' ? 'Hold tight!' : ['Got it!', 'Up!', 'Nice!'][best.id % 3], best.x, best.y - 60, '#b4cce0', 42); M.sv += 160;
    if (best.k === 'zip') { M.m = 'zip'; M.zu = 0; M.zv = 200; } else { M.m = 'hang'; st.hung = st.t; }
  },
  hanging(st, i, jump, dt) {
    const M = st.M, h = M.hold0, dir = (i.right ? 1 : 0) - (i.left ? 1 : 0); M.ht += dt; M.sw += (-Math.sin(M.swing) * 7 - M.sw * 0.9 + dir * 2.6) * dt; M.swing += M.sw * dt; M.x += (h.x - 28 + Math.sin(M.swing) * 250 - M.x) * Math.min(1, dt * 14); M.y += (h.y + 360 - (1 - Math.cos(M.swing)) * 120 - M.y) * Math.min(1, dt * 12); M.lean += (M.swing * 0.5 - M.lean) * Math.min(1, dt * 8); M.duck = 0; this.feet(st, Object.assign(M, { vy: 0 }), dt); this.touch(st, M); if (jump) M.buf = 0.25;
    if (M.buf > 0 && M.ht > 0.22 && M.stun <= 0 && !h.top) { const n = st.c.H[st.c.H.indexOf(h) + 1], T1 = 0.82, tx = n.x - 28, ty = n.y + 345; M.buf = 0; M.last = h; M.m = 'go'; M.held = null; M.leap = true; M.vx = (tx - M.x) / T1; M.vy = (ty - M.y) / T1 - 0.5 * MECH.g * T1; M.sv = 240; M.swing = 0; M.want = n; Sfx.play('mkJump'); this.puffs(st, M, 6); FX.dust(M.x, M.y, 0, 8); }
  },
  // the ride along the cable: Pip tucks up the legs, Bo swats what comes
  zipping(st, i, jump, dt) {
    const M = st.M, z = st.c.zip, L = Math.hypot(z.x1 - z.x, z.y1 - z.y); M.zv = Math.min(520, M.zv + 420 * dt); M.zu += M.zv * dt / L; const u = M.zu, sag = Math.sin(u * 3.1416) * 90; M.hx = z.x + (z.x1 - z.x) * u; M.hy = z.y + (z.y1 - z.y) * u + sag; M.tuck = approach(M.tuck || 0, i.jump || i.up || i.down ? 1 : 0, dt * 6); M.x = M.hx - 28 - 18; M.y = M.hy + 360 + 0; M.vx = M.zv; M.lean = -0.1; this.feet(st, M, dt); M.vx = M.zv; this.touch(st, M); if (Math.random() < 0.7) FX.sparks(M.hx, M.hy, 2, '#f3d8a4');
    for (const t of st.c.T) if (t.kind === 'chimney') { const dx = t.x - M.x; if (Math.abs(dx) < 70 && M.y - (M.tuck || 0) * 84 > t.top + 14) { if (this.hurt(st, 'Bonk!', -1)) { M.zv *= 0.6; this.burst(st, t.x, t.top + 10, 12, 'brick', 1); } } } else if (t.zip && !t.st) { t.on = true; const dx = t.x - M.x; if (Math.abs(dx) < 90 && !t.st) { this.hurt(st, 'Clonk!', -1); t.st = 1; t.t = 0; t.vx = 300; t.vy = -300; t.va = 14; } }
    if (u >= 1) { M.m = 'go'; M.held = null; M.vy = -120; M.vx = 300; M.leap = true; M.tuck = 0; M.last = z; M.lean = 0; Sfx.play('mkSwing'); }
  },
  zipPos(u) { const z = this.course.zip; return [z.x + (z.x1 - z.x) * u, z.y + (z.y1 - z.y) * u + Math.sin(u * 3.1416) * 90]; },
  // through the hatch, into the sun
  out(st) { const M = st.M; st.sun = st.t; M.held = null; M.m = 'go'; M.leap = true; const T1 = 1.15, tx = st.c.shaft.x0 + 700; M.vx = (tx - M.x) / T1; M.vy = (MECH.R - M.y) / T1 - 0.5 * MECH.g * T1; M.last = null; M.safe = { x: tx, y: MECH.R }; Sfx.play('mkJump'); },

  /* ---------- the story ---------- */
  story(st, dt) {
    const c = st.c, M = st.M; let k = 0; c.parts.forEach((p, i) => { if (M.x > p[0] && (i < 3 || i === 3 && st.sun || i > 3)) k = Math.max(k, i); }); if (k !== st.part) { st.part = k; const p = c.parts[k]; st.look = p[3]; HUD.chapter(p[1], p[2]); }
    // 1: BRUTE breaks in, takes the core, throws a container and is gone
    if (!st.s1 && M.x > 1180) { st.s1 = 0.001; } if (st.s1 && st.s1 < 90) this.theft(st, dt); if (M.x > 2300 && !st.s1b) st.s1b = true;
    // the bolts and chimneys along the cable follow its curve
    if (!c.zipped) { c.zipped = true; for (const g of c.G) if (g.zip !== undefined) { const u = clamp((g.x - c.zip.x) / (c.zip.x1 - c.zip.x), 0, 1), p = this.zipPos(u); g.y = p[1] + 200 + (Math.sin(g.zip * 0.9) * 40); g.x -= 40; } for (const t of c.T) if (t.kind === 'chimney' || t.zip) { const p = this.zipPos(clamp((t.x - c.zip.x) / (c.zip.x1 - c.zip.x), 0, 1)); if (t.zip) { t.y = p[1] + 80; t.x0 = t.x; } else t.top = p[1] + 360 - 54; } }
    // 3: barrels down the shaft
    if (M.x > c.shaft.x0 + 40 && M.x < c.shaft.x1 && M.y > MECH.R + 700 && M.y < MECH.F - 260 && M.m === 'hang') { st.rain = (st.rain === undefined ? 2.4 : st.rain) - dt; if (st.rain <= 0) { st.rain = 3.4; st.P.push({ kind: 'barrel', drop: true, x: M.hx + (Math.random() < 0.5 ? -40 : 10), y: M.y - 1150, vx: 0, vy: 60, g: 240, a: 0, va: 3, t: 0, r: 40 }); Sfx.play('mkWhistle'); } }
    // 4: BRUTE on the next roof
    if (!st.duel && M.x > c.throwAt - 420 && M.on) { st.duel = 1; this.meet(st, 12620, MECH.R, 'throw'); } if (st.duel === 1 && st.B && !st.fight) this.pelt(st, dt);
    // 5: the arena
    if (!st.fight && M.x > c.arena.x0 + 60 && M.on && M.y > MECH.A - 10) { st.fight = 1; st.wordsUnder = [{ x0: W / 2 - 160, x1: W / 2 + 160, y0: 0, y1: 56 }]; st.lock = [c.arena.x0 - 40, c.arena.x1 - 270]; this.meet(st, c.arena.x1 - 170, MECH.A - 900, 'enter'); st.B.vy = 300; M.safe = { x: c.arena.x0 + 220, y: MECH.A }; }
    // how long since they last got any further
    const far = M.x + (st.sun ? 0 : MECH.F - M.y) + (st.sun ? 9000 : 0) + st.throws * 500 + (st.fight && st.B ? (10 - st.B.hp) * 500 : 0); if (far > st.far + 60) { st.far = far; st.newT = st.t; }
    if (st.fin) this.finale(st, dt); st.crowd = Math.max(0, st.crowd - dt * 0.5);
  },
  theft(st, dt) {
    const c = st.c, was = st.s1; st.s1 += dt; const at = k => was < k && st.s1 >= k, core = c.T.find(t => t.kind === 'core'); if (at(0.02)) { Sfx.play('mkAlarm'); this.meet(st, 2560, MECH.F, 'walk'); Object.assign(st.B, { x: 2620, tx: 2620, hidden: true }); }
    if (at(0.5)) { const B = st.B; B.hidden = false; for (let i = 0; i < 4; i++) this.burst(st, 2620, MECH.F - 90 - i * 80, 14, 'steel', -0.6, 1.1); for (let i = 0; i < 5; i++) FX.smoke(2620, MECH.F - 60 - i * 70, 3, 'rgba(210,205,215,0.7)', 40); Sfx.play('mkSmash'); Cam.kick(-16, 8); Cam.punch(0.03); st.hole = true; FX.word('BRUTE!', 2560, MECH.F - 400, '#e8825e', 70); B.tx = 2470; B.mood = 'roar'; st.M.mood = 'ow'; st.M.moodT = 1.2; }
    if (at(1.5)) { core.st = 1; st.B.core = true; Sfx.play('mkSteal'); st.dark = 1; FX.glint(core.x, core.y, '#eaf2dc'); } if (at(2)) this.toss(st, 'box', 1.05); if (at(2.7)) { st.B.tx = 3300; st.B.fast = true; } if (at(3.3)) { const w = c.W.find(w => w.shut); w.shut = false; w.drop = st.t; Sfx.play('mkGate'); }
    if (at(5)) { st.B = null; st.s1 = 99; }
  },
  meet(st, x, y, m) { const B = this.rig(x, y); Object.assign(B, { m, tx: x, hp: 10, mt: 0, ring: null, mood: 'mean', wind: 0, atk: null, hurtT: 0, ph: 1, core: st.dark > 0, off: 0, face: -1, arm: [[-60, 60], [40, 66]] }); st.B = B; return B; },
  toss(st, kind, T1 = 1.15) { const M = st.M, B = st.B, x = B.x - 60, y = B.y - 300, g = 700 * Math.min(1, 1.2 / T1) ** 2, tx = M.x + 40 + M.vx * T1 * 0.5, ty = M.y - 170; st.P.push({ kind, x, y, vx: (tx - x) / T1, vy: (ty - y) / T1 - 0.5 * g * T1, g, a: 0, va: -5, t: 0, r: 54, ease: st.fight ? 0 : this.missed(st), k: Math.floor(Math.random() * 5) }); Sfx.play('mkThrow'); B.wind = 0; B.swing = 0.4; },
  // every throw they miss makes the next one slower and easier to hit; after eight BRUTE has nothing left on its roof
  missed(st) { return Math.max(0, (st.tossed || 0) - st.throws); },
  runs(st, B) { B.gone = true; st.c.br2.off = false; Sfx.play('mkBridge'); FX.word('It runs!', B.x, B.y - 440, '#f3cf86', 54); },
  pelt(st, dt) { const B = st.B, M = st.M; B.mt += dt; if (B.gone) { B.tx = 13400; B.fast = true; if (B.x > 13000) { st.B = null; } return; } const busy = st.P.some(q => !q.back); if (!busy && M.on && M.m === 'go') { B.wind = Math.min(1, B.wind + dt * 1.1); if (B.wind >= 1) { const n = this.missed(st); if (n >= 8) { this.runs(st, B); return; } this.toss(st, st.throws % 2 ? 'tank' : 'box', 1.2 + Math.min(n, 5) * 0.22); st.tossed = (st.tossed || 0) + 1; } } },
  // one of its own throws comes back at it
  returned(st, B) { Sfx.play('mkSmash'); hitStop(0.06); Cam.kick(10, 4); B.hurtT = 0.7; B.sv += 400; FX.word(['Ouch!', 'Oof!', 'Hey!'][st.throws % 3], B.x, B.y - 360, '#e8966e', 50); if (st.duel === 1 && !st.fight) { st.throws++; if (st.throws >= 3) this.runs(st, B); } else if (st.fight) this.wound(st, B, B.x, B.y - 180, true); },

  /* ---------- BRUTE ---------- */
  spotAt(B, k) { const p = B.y - this.legH(B) + B.sq; return k === 'kick' ? [B.x - 44, B.y - 60] : k === 'mid' ? [B.x - 66, p - 74] : [B.x - 34, p - 178]; },
  brute(st, dt) {
    const B = st.B, M = st.M, A = st.c.arena; B.t += dt; B.sv += (-B.sq * 210 - B.sv * 15) * dt; B.sq += B.sv * dt; B.hurtT = Math.max(0, B.hurtT - dt); B.swing = Math.max(0, (B.swing || 0) - dt); if (!B.on) { B.vy += MECH.g * dt; B.y += B.vy * dt; const s = this.floorAt(st, B.x, B.y - B.vy * dt - 2, B.y, 40); if (s && B.vy > 0) { B.y = s.y; B.on = s; this.stomp(st, B, 1.3); this.landed(st, B); } }
    if (['walk', 'throw'].includes(B.m)) { const dx = B.tx - B.x, v = B.fast ? 560 : 260; B.vx += clamp(clamp(dx * 3, -v, v) - B.vx, -900 * dt, 900 * dt); B.x += B.vx * dt; this.feet(st, B, dt); return; }
    B.mt += dt; this[{ enter: 'bEnter', near: 'bNear', wind: 'bWind', hit: 'bHit', open: 'bOpen', charge: 'bCharge', reel: 'bReel', roar: 'bRoar', shove: 'bShove', out: 'bOut' }[B.m]](st, B, M, dt); if (B.m !== 'out') B.x = clamp(B.x + B.vx * dt, A.x0 + 60, A.x1 - 60); if (st.B) this.feet(st, B, dt);
  },
  go(B, m) { B.m = m; B.mt = 0; B.ring = null; },
  landed(st, B) { const M = st.M; if (B.m === 'hit' && B.atk === 'slam') { st.waves.push({ x: B.x, y: B.y, t: 0, big: true }); B.wave = 0; if (Math.abs(M.x - B.x) < 170 && M.m === 'go') this.hurt(st, 'Crunch!', M.x < B.x ? -1 : 1); } },
  bEnter(st, B, M) { if (B.mt > 0.9 && !B.said) { B.said = true; FX.word('BRUTE', B.x, B.y - 420, '#e8825e', 84); Sfx.play('mkRoar'); Cam.kick(10, 0); } if (B.mt > 1.9) this.go(B, 'near'); },
  bNear(st, B, M, dt) {
    const want = M.x + 300, dx = want - B.x; B.vx += clamp(clamp(dx * 2.4, -240, 240) - B.vx, -800 * dt, 800 * dt); if (M.m !== 'go') { B.mt = 0; return; }
    if (B.mt > (B.ph > 2 ? 0.35 : 0.6) && Math.abs(dx) < 130) { const L = [['hook', 'sweep', 'charge'], ['hook', 'throw', 'sweep', 'charge', 'slam'], ['slam', 'hook', 'charge', 'sweep', 'throw']][B.ph - 1]; B.ai = (B.ai === undefined ? 0 : B.ai + 1); B.atk = L[B.ai % L.length]; this.go(B, 'wind'); Sfx.play('mkWind'); }
  },
  bWind(st, B, M, dt) {
    const T1 = { hook: 0.85, sweep: 0.85, charge: 1, throw: 0.7, slam: 0.6 }[B.atk] * (B.ph > 2 ? 0.85 : 1); B.wind = clamp(B.mt / T1, 0, 1); const back = B.atk === 'charge' ? 170 : 0; B.vx += (back * (B.mt < T1 * 0.7 ? 1 : 0) - B.vx) * Math.min(1, dt * 8); if (B.wind >= 1) { B.wind = 0; const a = B.atk; if (a === 'throw') { this.toss(st, B.ai % 2 ? 'tank' : 'box', 0.95); this.go(B, 'reel'); B.rest = 1.2; } else if (a === 'charge') { this.go(B, 'charge'); Sfx.play('mkCharge2'); } else { this.go(B, 'hit'); if (a === 'slam') { const T2 = 0.95; B.on = null; B.vy = -0.5 * MECH.g * T2; B.vx = clamp((M.x - B.x) / T2, -700, 700); B.sx = M.x; Sfx.play('mkJump'); } else { Sfx.play('mkSwing', 1.4); B.vx = -260; } } }
  },
  bHit(st, B, M, dt) {
    if (B.atk === 'slam') { if (B.on) { B.vx = 0; B.wave += dt; const r = 60 + B.wave * 760; for (const s of [-1, 1]) { const x = B.x + s * r; if (Math.random() < 0.8) FX.dust(x, B.y, 0, 3); if (M.on && Math.abs(M.x - x) < 50 && !B.waved) { B.waved = true; this.hurt(st, 'Whoa!', s); } } if (B.wave > 0.75) { B.waved = false; this.open(st, B); } } return; }
    B.vx *= 1 - Math.min(1, dt * 5); if (B.mt > 0.06 && B.mt < 0.24 && !B.did) { const d = Math.abs(M.x - B.x); if (d < 400 && (B.atk === 'hook' ? M.duck < 0.55 && M.y > B.y - 160 : M.y > B.y - 66)) { if (this.hurt(st, B.atk === 'hook' ? 'Duck!' : 'Jump!', -1)) { B.did = true; M.vx = -420; } } else if (B.mt > 0.18 && !B.did) { B.did = true; FX.word('Missed!', M.x + 40, M.y - 360, '#c8d8a0', 40); st.crowd = 1; } } if (B.mt > 0.45) { B.did = false; this.open(st, B); }
  },
  bCharge(st, B, M, dt) { B.vx = approach(B.vx, -640, 2600 * dt); if (Math.random() < 0.6) this.puffs(st, B, 1); if (B.x - M.x < 150 && Math.abs(M.y - B.y) < 210) { this.hurt(st, 'Crash!', -1); M.vx = -520; B.vx = 120; this.go(B, 'reel'); B.rest = 0.8; } else if (B.x < M.x - 100 || B.mt > 2) { this.open(st, B); } },
  // a fist straight into the charge
  clash(st, B, x, y) { this.impact(st, x, y, 1); Sfx.play('mkGong'); Sfx.play('mkSmash'); st.slow = 0.35; hitStop(0.12); Cam.punch(0.05); FX.word('STOPPED!', x, y - 190, '#f3cf86', 74); this.burst(st, x, y, 20, 'red', 1); B.vx = 330; B.sv += 300; st.crowd = 1; this.open(st, B, 0.5); },
  open(st, B, extra = 0) { this.go(B, 'open'); B.left = 2.7 + extra; B.got = 0; const seq = ['mid', 'kick', 'high']; B.ri = (B.ri === undefined ? 0 : B.ri + 1); B.ring = { k: seq[B.ri % 3], t: 0 }; Sfx.play('mkOpen'); },
  bOpen(st, B, M, dt) { B.vx *= 1 - Math.min(1, dt * 4); if (B.ring) B.ring.t += dt; if (B.next > 0 && (B.next -= dt) <= 0) { B.ri++; B.ring = { k: ['mid', 'kick', 'high'][B.ri % 3], t: 0 }; Sfx.play('mkOpen'); } if ((B.left -= dt) <= 0) this.go(B, 'near'); },
  bReel(st, B, M, dt) { B.vx *= 1 - Math.min(1, dt * 4); if (B.mt > (B.rest || 1) && !st.P.some(q => q.back)) this.go(B, 'near'); },
  wound(st, B, x, y, thrown) {
    B.hp--; B.ring = null; B.next = 0.35; if (++B.got >= 2 && !thrown) { B.next = 0; B.left = Math.min(B.left, 0.55); } B.hurtT = 0.5; B.sv += 360; B.vx = 190; st.n.smash++; this.impact(st, x, y, 1); Sfx.play('mkHit'); Sfx.play('mkSmash', 0.6); this.burst(st, x, y, 16, 'red', 0.8); FX.word(['BAM!', 'POW!', 'CLANG!', 'WHAM!'][B.hp % 4], x, y - 90, '#f3cf86', 62); st.crowd = 1; this.drop(st, x, y); if (thrown) this.go(B, 'reel'), B.rest = 0.6;
    if (B.hp <= 0) { this.go(B, 'shove'); st.shove = 0.5; Sfx.play('mkRoar'); st.slow = 0.4; st.P = []; return; } if (B.hp === 7 || B.hp === 3) { B.ph++; this.go(B, 'roar'); st.slow = 0.4; Cam.punch(0.05); this.burst(st, B.x, B.y - 200, 34, 'red', 0.5, 1.2); if (B.ph === 3) B.off = 1; }
  },
  bRoar(st, B, M, dt) { B.vx += (180 - B.vx) * Math.min(1, dt * 4); B.mood = 'roar'; if (B.mt > 0.35 && !B.rr) { B.rr = true; Sfx.play('mkRoar'); FX.word(B.ph === 2 ? 'RAAAH!' : 'GRRRAAAH!', B.x, B.y - 420, '#e8825e', 72); Cam.kick(12, 6); st.flash = 0.4; } if (B.mt > 1.35) { B.rr = false; B.mood = 'mean'; this.go(B, 'near'); } },
  // hand against hand: Pip pushes with the legs, Bo hammers away
  bShove(st, B, M, dt) {
    const [p, b] = G.players; if (M.m === 'lift') return; if (B.mt < 0.9) { const mid = clamp((M.x + B.x) / 2, st.c.arena.x0 + 480, st.c.arena.x1 - 480); B.sm = B.sm || mid; M.m = 'show'; M.duck = approach(M.duck, 0.25, dt * 3); B.duck = 0.2; M.x += (B.sm - 118 - M.x) * Math.min(1, dt * 7); M.y = MECH.A; M.on = M.on || this.floorAt(st, M.x, M.y - 30, M.y + 10); M.vx = B.vx = 0; B.x += (B.sm + 118 - B.x) * Math.min(1, dt * 7); return; }
    if (!B.told) { B.told = true; st.wordsUnder = null; /* (BRUTE's bar is gone) */ Sfx.play('mkGong'); Cam.kick(8, 0); FX.word('PUSH!', B.sm + 60, M.y - 490, '#f3cf86', 80); } let k = -0.1; if (p.input.right) k += 0.2; const hold = b.input.act; if (hold && !st.wasB) k += 4.2 * (1 / 120) / dt * 1.6; st.wasB = hold; st.shove = clamp(st.shove + k * dt, 0.12, 1); const x = B.sm + (st.shove - 0.5) * 420; M.x += (x - 118 - M.x) * Math.min(1, dt * 8); B.x += (x + 118 - B.x) * Math.min(1, dt * 8); M.lean = 0.14 + st.shove * 0.08; B.lean = -0.1 + st.shove * 0.2; if (Math.random() < 0.7) FX.sparks(x, M.y - 210, 2, '#f3d8a4'); if (Math.random() < 0.3) FX.dust(M.x - 40, M.y, 0, 3); Cam.kick((Math.random() - 0.5) * 2, (Math.random() - 0.5) * 2); if (st.shove >= 1) { this.go(B, 'out'); B.lit = [0, 0]; B.lt = 0; st.slow = 0.35; Sfx.play('mkCharge'); FX.word('Together!', x, M.y - 380, '#fff0c0', 70); B.vx = 0; }
  },
  // it staggers: both press together
  bOut(st, B, M, dt) {
    const [p, b] = G.players; B.lt += dt; if (B.gone) return; B.x += (M.x + 262 - B.x) * Math.min(1, dt * 5); B.lean = 0.12 + Math.sin(B.lt * 5) * 0.06; for (const q of [p, b]) if (q.input.act) { if (!B.was || !B.was[q.id]) { if (B.lit[q.id] <= 0) Sfx.play('mkOpen'); B.lit[q.id] = 1; } } B.was = [p.input.act, b.input.act]; for (const j of [0, 1]) B.lit[j] = Math.max(0, B.lit[j] - dt * 0.8);
    if (B.lit[0] > 0 && B.lit[1] > 0) { B.gone = true; st.fin = { t: 0, k: 'upper' }; st.slow = 0.3; Sfx.play('mkCharge2'); }
  },
  finale(st, dt) {
    const f = st.fin, M = st.M, B = st.B, was = f.t; f.t += dt; const at = k => was < k && f.t >= k, A = st.c.arena;
    if (f.t < 0.28) { M.duck = Math.min(1, f.t * 5); M.arms[1].x = M.x - 20; M.arms[1].y = M.y - 90; return; }
    if (at(0.28)) { M.duck = 0; M.vy = -760; M.on = null; f.fly = true; B.on = null; B.vy = -1500; B.vx = 260; B.va = 7; B.a = 0; this.impact(st, B.x - 40, B.y - 230, 1); Sfx.play('mkSmash'); Sfx.play('mkBoom'); hitStop(0.16); Cam.punch(0.08); st.flash = 1; st.slow = 0.25; FX.word('KA-BOOM!', M.x + 120, M.y - 420, '#f3cf86', 96); this.burst(st, B.x, B.y - 200, 60, 'red', 0.3, 1.5); rumble(0, 1, 1, 500); rumble(1, 1, 1, 500); }
    if (f.fly && B) { B.a += B.va * dt; B.f.forEach((q, j) => { q.x = B.x + (j ? 40 : -40); q.y = B.y + 10; }); if (at(1.7)) { FX.glint(B.x, st.box ? st.box.y + 90 : B.y, '#ffffff'); Sfx.play('mkStar'); f.star = { x: B.x, y: st.box ? st.box.y + 80 : B.y, t: 0 }; st.B = null; f.core = { x: B.x - 60, y: M.y - 900, vy: 0 }; f.chute = { x: B.x + 130, y: M.y - 980, t: 0 }; } }
    if (M.vy !== 0 || !M.on) { M.vy += MECH.g * dt; M.y += M.vy * dt; if (M.y >= MECH.A && M.vy > 0) { M.y = MECH.A; M.vy = 0; M.on = this.floorAt(st, M.x, M.y - 10, M.y + 10); this.stomp(st, M, 1.2); } }
    if (f.star) f.star.t += dt; if (f.chute) { f.chute.t += dt; f.chute.y = Math.min(MECH.A - 4, f.chute.y + 150 * dt); f.chute.x += Math.sin(f.chute.t * 2) * 30 * dt; }
    if (f.core) { const tx = M.x + 6, ty = M.y - 430; f.core.x += (tx - f.core.x) * Math.min(1, dt * 1.7); f.core.y += (ty - f.core.y) * Math.min(1, dt * 1.7); if (f.t > 3 && !f.lit) { f.lit = true; st.dark = 0; st.flash = 0.7; Sfx.play('mkWin'); Sfx.play('mkCheer'); st.crowd = 3; FX.word('Got it back!', M.x + 260, M.y - 330, '#eaf2dc', 60); M.mood = 'joy'; M.moodT = 99; } } if (f.lit) { st.crowd = 3; if (Math.random() < dt * 30) confetti(M.x - 480 + Math.random() * 960, M.y - 620); }
    if (f.t > 5.6 && !st.done) { st.done = true; G.level.goal = { x: M.x, y: M.y - 200 }; levelClear(); }
  },

  /* ---------- the camera ---------- */
  look(st, dt) {
    const M = st.M, c = st.c, B = st.B; let w = 1120, x, y; const lookX = clamp(M.vx * 0.5, -90, 150); x = M.x + 250 + lookX; y = M.y - 205; if (st.part === 1) { w = 1240; y = M.y - 235; } if (M.on || M.m === 'wake') M.fy = M.y; else if (M.fy !== undefined && M.y > M.fy - 260 && M.m === 'go' && !M.leap) y = (M.y + M.fy) / 2 - 215;
    if (M.x > c.shaft.x0 - 20 && M.x < c.shaft.x1 && M.y > MECH.R + 60) { w = 1080; x = c.shaft.x0 + 390 + (M.x - c.shaft.x0 - 390) * 0.35; y = M.y - (M.m === 'hang' || !M.on ? 330 : 260); }
    if (st.part === 3) { w = 1220; y -= 20; } if (M.m === 'zip') { w = 1300; x = M.x + 330; y = M.y - 220; } if (st.duel === 1 && !st.fight && B) { w = 1560; x = (M.x + B.x) / 2 + 30; y = MECH.R - 300; }
    if (st.s1 > 0 && st.s1 < 3) { w = 1420; x = Math.max(x, (M.x + 2560) / 2); y = MECH.F - 260; }
    if (st.fight && B) { const d = Math.abs(B.x - M.x); w = clamp(d + 800, 1240, 1540); x = (M.x + B.x) / 2; y = MECH.A - w * H / W * 0.5 + 112; if (B.m === 'shove' || B.m === 'out') w = 1000, y = MECH.A - 200; } if (st.fin) { w = st.fin.t > 0.28 && st.fin.t < 2.2 ? 1500 : 1060; x = M.x + (st.fin.t < 2.2 ? 190 : 40); y = st.fin.t < 2.2 && st.fin.t > 0.28 ? MECH.A - 405 : MECH.A - 262; } if (M.m === 'wake') { w = 900; x = M.x + 60; y = M.y - 190; }
    const h = w * H / W; let x0 = x - w / 2, y0 = y - h / 2; if (st.fight) x0 = clamp(x0, c.arena.x0 - 60, Math.max(c.arena.x0 - 60, c.arena.x1 + 60 - w)); x0 = Math.max(x0, -40);
    const q = st.box; if (!q || G.introT > 0 && st.t === 0) st.box = { x: x0, y: y0, w, h }; else { const k = 1 - Math.exp(-dt * 4.2), kz = 1 - Math.exp(-dt * 2.4), nw = q.w + (w - q.w) * kz, nh = nw * H / W, cx = q.x + q.w / 2 + (x0 + w / 2 - q.x - q.w / 2) * k + M.vx * dt * 0.35 * (M.m === 'show' ? 0 : 1), cy = q.y + q.h / 2 + (y0 + h / 2 - q.y - q.h / 2) * k; st.box = { x: cx - nw / 2, y: cy - nh / 2, w: nw, h: nh }; } Cam.shot = Object.assign({ t: 1 }, st.box);
  },
  /* ---------- the five places: backdrop and light ---------- */
  LIGHT: {
    hangar: { day: 0.92, dayCol: '#f6ecd8', rays: 0.1, sun: [480, 20], sunCol: '#ffe0a8', haze: 0.05, hazeCol: '#8a7860', bloom: 0.14, shadowTint: '#231c2e', lightTint: '#fff2d8', vignette: 0.28, deep: 0.24, soft: 0.36, shadow: 0.34, rim: 0.6 },
    alarm: { day: 0.74, dayCol: '#f0d6c4', rays: 0, sun: [480, 20], sunCol: '#f0a078', haze: 0.05, hazeCol: '#5a3a36', bloom: 0.16, shadowTint: '#1a1424', lightTint: '#ffe6cc', vignette: 0.36, deep: 0.28, soft: 0.4, shadow: 0.36, rim: 0.7 },
    yard: { day: 1, dayCol: '#fff3e2', rays: 0.2, sun: [700, 330], sunCol: '#ffd9a0', haze: 0.05, hazeCol: '#e8b890', bloom: 0.14, shadowTint: '#2c2640', lightTint: '#fff2d8', vignette: 0.22, deep: 0.22, soft: 0.36, shadow: 0.36, rim: 0.7 },
    shaft: { day: 0.86, dayCol: '#f8f0dc', rays: 0.22, sun: [480, -60], sunCol: '#fff0c8', haze: 0.05, hazeCol: '#a89c80', bloom: 0.14, shadowTint: '#1e1a28', lightTint: '#fff8e2', vignette: 0.32, deep: 0.26, soft: 0.4, shadow: 0.34, rim: 0.6 },
    roof: { day: 1.02, dayCol: '#ffffff', rays: 0.12, sun: [200, 60], sunCol: '#fff6d8', haze: 0.02, hazeCol: '#d8e4dc', bloom: 0.1, shadowTint: '#2f3a50', lightTint: '#fffaf0', vignette: 0.16, deep: 0.2, soft: 0.34, shadow: 0.36, rim: 0.5 },
    reactor: { day: 0.88, dayCol: '#f8e8d6', rays: 0.04, sun: [480, 0], sunCol: '#ffd6a0', haze: 0.04, hazeCol: '#4a3a36', bloom: 0.16, shadowTint: '#1c1624', lightTint: '#fff0dc', vignette: 0.32, deep: 0.26, soft: 0.4, shadow: 0.36, rim: 0.7 },
    bright: { day: 1, dayCol: '#fffaf0', rays: 0.16, sun: [480, 40], sunCol: '#fff6dc', haze: 0.02, hazeCol: '#d8d2c0', bloom: 0.16, shadowTint: '#28243a', lightTint: '#fffbf0', vignette: 0.22, deep: 0.22, soft: 0.36, shadow: 0.34, rim: 0.6 },
  },
  KICK: '#f0a868', PUNCH: '#a4c4e0', WARM: '#f4d694',
  // the picture behind a part of the world: only between x0..x1 and y0..y1; mid = where the camera looks when the suit stands
  scenery(name, x0, x1, y0, y1, mid, deep) {
    const V = Cam.view(), a = Math.max(0, Cam.sx(x0)), b = Math.min(W, Cam.sx(x1)), t = Math.max(0, Cam.sy(y0)), u = Math.min(H, Cam.sy(y1)); if (b - a < 1 || u - t < 1) return; const cut = b - a < W - 1 || u - t < H - 1, keep = Cam.y, z = Cam.z || 1; Cam.y = Cam.mapH() - H / z - clamp(mid - (V.y + V.h / 2), -200, 300); if (cut || deep) { ctx.save(); ctx.beginPath(); ctx.rect(a, t, b - a, u - t); ctx.clip(); } if (deep) { Quill.raw(ctx).fillStyle = '#231f26'; Quill.raw(ctx).fillRect(a, t, b - a, u - t); const k = clamp((mid - (V.y + V.h / 2)) * z * 0.72, -20, 420); ctx.translate(0, k); } Backdrop.draw(name); if (cut || deep) ctx.restore(); Cam.y = keep;
  },
  backdrop() {
    const st = G.mst; if (!st || !st.c) return false; const K = MECH, X = st.c.shaft.x0, look = st.look === 'hangar' && st.dark ? 'alarm' : st.look === 'reactor' && !st.dark ? 'bright' : st.look, c = Quill.raw(ctx); Lumen.look(this.LIGHT[look]); c.fillStyle = '#1d1a20'; c.fillRect(0, 0, W, H);
    this.scenery('mkhangar', -1e5, 2700, 2000, 1e5, K.F - 205); this.scenery('mkyard', 2700, X - 20, 2000, 1e5, K.F - 245); this.scenery('mkroof', -1e5, 1e6, -1e5, 2000, K.R - 225); this.scenery('mkreactor', 12840, 14360, K.R + 10, 1e5, K.A - 240, true); return true;
  },
  // kept pictures: everything here is painted once with the pen (js/levels/world27/mech-art.js) and then only copied
  sp(k, w, h, ox, oy, f, q) { return IRW.sp('mk' + k, w, h, ox, oy, f, q || 1.25); },
  put(sp, x, y, a = 0, sx = 1, sy = sx) { ctx.save(); ctx.translate(x, y); if (a) ctx.rotate(a); if (sx !== 1 || sy !== 1) ctx.scale(sx, sy); blitSprite(sp, 0, 0); ctx.restore(); },
  target(k) { return this.sp('tg' + k, 74, 74, 37, 37, q => P27.mkTarget(q, k === 'd' ? 0 : k, k === 'd')); },
  bolts() { return this.sp('bolt', 40, 40, 20, 20, q => P27.mkBolt(q, 14)); },
  // things that are shown later on, for the painters to paint ahead: every wall, thing and shot, and BRUTE in all its moods
  pictures() {
    const st = G.mst, t = G.clock, keep = { B: st.B, dark: st.dark, hole: st.hole, look: st.look }, c = st.c; for (const w of c.W) { this.wallBack(st, w); this.wallPic(w); this.stump(st, w); } for (const q of c.T) { this.thingBack(st, q); if (q.kind === 'drone') this.dronePics(); else if (q.kind !== 'core') this.thing(st, Object.assign({}, q), t); }
    for (const s of c.S) if (s.kind === 'crack') { for (const k of [0, 1, 2, 3]) this.crackPic(s, k); } for (const q of [{ drop: 1 }, { roll: 1 }, { kind: 'tank' }, ...[0, 1, 2, 3, 4].map(k => ({ kind: 'box', k }))]) this.shot(st, Object.assign({ x: 0, y: 0, a: 0, back: true }, q), t); for (const l of Object.keys(this.BITS)) for (let k = 0; k < 12; k++) this.bitPic(l, k); for (const k of [0, 1, 2, 'd']) this.target(k);
    const B = Object.assign(this.rig(0, 0), { m: 'near', mt: 0, hp: 10, ph: 1, core: true, wind: 0, hurtT: 0, face: -1 }), M = st.M, m0 = M.mood; for (const [m, ph, atk] of [['near', 1], ['open', 2], ['charge', 3], ['shove', 3], ['wind', 1, 'throw']]) { Object.assign(B, { m, ph, atk, wind: m === 'wind' ? 0.9 : 0, ha: null, dc: 0 }); st.B = B; this.rival(st, B, t); } st.B = keep.B; this.lifeBar({ hp: 5, hurtT: 1 }); for (const h of [0, 1]) this.shutterPic(h); for (const d of ['joy', 'ow', 'sleep']) { M.mood = d; this.eyes(st, M, t); } M.mood = m0;
    for (const k of [0, 1]) this.helmetPic(k); this.patch(); this.paraPic(); this.flagPic(); this.helperPic(); for (const f of [0, 1]) for (const d of [0, 1]) this.part('pa', f, d, 74, 74, 37, 30, q => P27.mkPalm(q, f)); this.leafPic(250); this.roofBeam(); this.star(0, 0, 10, '#e8c06a'); this.star(0, 0, 10, '#ffffff'); this.slamPic(); const cr = st.crowd; for (const dark of [0, 1]) for (const n of [0, 1]) { st.dark = dark; st.crowd = n; P27.lively(G.level.def.scenes); } st.crowd = cr; for (const k of [undefined, 'smoke']) CQ.steam(0, 0, 0, 1, k); Object.assign(st, keep);
  },

  /* ---------- behind the suit ---------- */
  back() {
    const st = G.mst, c = st.c, V = Cam.view(), K = MECH, t = G.clock, X = c.shaft.x0, X1 = c.shaft.x1, R = Quill.raw(ctx), on = (x, r) => x > V.x - r && x < V.x + V.w + r;
    // the shaft: the floors of the works one above the other, turning ventilators, a shaft of light from the hatch
    if (V.x + V.w > X - 280 && V.x < X1 + 280 && V.y + V.h > K.R) {
      ctx.save(); ctx.beginPath(); ctx.rect(X, K.R + 20, X1 - X, K.F - K.R); ctx.clip(); for (let i = 0; i < 4; i++) { const y = K.F - (i + 1) * 600; if (y > V.y + V.h || y + 600 < V.y) continue; blitSprite(this.sp('sh' + i, 780, 602, 0, 1, q => P27.mkShaft(q, i)), X, y); this.put(this.sp('fan', 180, 180, 90, 90, q => P27.mkFan(q)), X + (i % 2 ? 178 : 620), y + 270, t * (i % 2 ? 2.2 : -1.6)); Lumen.lamp(X + (i % 2 ? 618 : 174), y + 270, 250, ['#ffdca0', '#f2e4bc', '#f4b888', '#f2dfae'][i], 0.5); }
      const top = clamp((K.F - 400 - V.y) / 2200, 0, 1), g = R.createLinearGradient(0, K.R, 0, K.R + 1500); g.addColorStop(0, `rgba(255,246,214,${0.18 + top * 0.3})`); g.addColorStop(1, 'rgba(255,244,210,0)'); R.fillStyle = g; R.beginPath(); R.moveTo(X + 320, K.R); R.lineTo(X + 520, K.R); R.lineTo(X + 760, K.R + 1500); R.lineTo(X + 60, K.R + 1500); R.fill();
      // a lift goes up and down on its rope between the two guides
      const ly = K.F - 300 - (Math.sin(t * 0.22) * 0.5 + 0.5) * 1700; if (ly > V.y - 200) { const y0 = Math.max(K.R + 20, V.y - 20), y1 = Math.min(ly, V.y + V.h + 20); if (y1 > y0) for (const [w, q] of [[4.4, '#2a2428'], [2, '#8f867a']]) { R.strokeStyle = q; R.lineWidth = w; R.beginPath(); R.moveTo(X + 390, y0); R.lineTo(X + 390, y1); R.stroke(); } if (ly < V.y + V.h + 200) blitSprite(this.sp('lift', 130, 130, 65, 14, q => P27.mkLift(q)), X + 390, ly); }
      ctx.restore();
      // the walls left and right
      ctx.save(); if (st.sun) { ctx.beginPath(); ctx.rect(X - 262, K.R + 450, X1 - X + 524, 1e4); ctx.clip(); } // (out in the sun only what is below the houses beside the shaft)
      for (let i = -1; i < 4; i++) { const y = K.F - (i + 1) * 600; if (y > V.y + V.h || y + 600 < V.y) continue; const sp = this.sp('side', 262, 602, 1, 1, q => P27.mkSide(q)); blitSprite(sp, X1, y); if (i < 0) continue; if (i > 0) this.put(sp, X, y, 0, -1, 1); else { ctx.save(); ctx.beginPath(); ctx.rect(X - 262, y, 264, 120); ctx.clip(); this.put(sp, X, y, 0, -1, 1); ctx.restore(); } }
      ctx.restore();
    }
    // the front of the tower over its entrance
    if (on(X, 500) && V.y + V.h > K.F - 1400) blitSprite(this.sp('lintel', 320, 64, 290, 32, q => { IRW.plate(q, -284, -28, 306, 48, '#59656a', { rv: 24, seed: 4 }); IRW.stripes(q, -276, 7, 290, 9, 13); }), X, K.F - 480);
    // the end wall of the hangar, and the hole BRUTE makes in its shutter
    if (on(2700, 400) && V.y + V.h > K.F - 900) { blitSprite(this.sp('endwall', 160, 960, 80, 960, q => { IRW.brick(q, -52, -958, 104, 398, '#7a5248', 5, { row: 17 }); const g = q.createLinearGradient(-52, 0, 52, 0); g.addColorStop(0, 'rgba(22,16,28,0.5)'); g.addColorStop(0.6, 'rgba(22,16,28,0)'); g.addColorStop(1, 'rgba(255,236,200,0.16)'); q.fillStyle = g; q.fillRect(-52, -958, 104, 398); IRW.plate(q, -66, -586, 132, 36, '#a87a34', { rv: 22, seed: 4 }); IRW.stripes(q, -60, -565, 120, 11, 13); }), 2700, K.F); blitSprite(this.shutterPic(st.hole), 2728, K.F); }
    for (const w of c.W) if (on(w.x, 300)) this.wallBack(st, w); for (const q of c.T) if (on(q.x, 700)) this.thingBack(st, q);
    // the cable from roof to roof, between two iron masts
    if (V.x + V.w > 9300 && V.x < 11500 && V.y < K.R + 200) { const z = c.zip; for (const [x, y0, y1] of [[z.x - 70, z.y - 18, K.R - 40], [z.x1 + 80, z.y1 - 20, K.R]]) if (on(x, 100)) { const l = Math.round(y1 - y0); blitSprite(this.sp('mast' + l, 110, l + 70, 55, 54, q => { IRW.girder(q, 0, l, 0, 0, 26, '#8a5040', 4); IRW.plate(q, -30, l - 20, 60, 22, IRW.GUN, { rv: 14, seed: 3 }); IRW.skin(q, IRW.box(-24, -14, 48, 24, 4), '#8f4436', { seed: 4 }); q.save(); q.translate(0, -26); IRW.spoked(q, 17, 6, '#7f8886'); q.restore(); }), x, y0); }
      const C = [z.x - 70, z.y - 44]; for (let u = 0; u <= 1.001; u += 0.04) { const p = this.zipPos(u); C.push(p[0], p[1] - 40); } C.push(z.x1 + 80, z.y1 - 46); R.lineJoin = 'round'; for (const [w, q] of [[6, '#2a2630'], [2.6, '#8d8c88']]) { R.strokeStyle = q; R.lineWidth = w; R.beginPath(); for (let i = 0; i < C.length; i += 2) R.lineTo(C[i], C[i + 1]); R.stroke(); } }
    // the far beam of the reactor hall, where its glass roof is gone: the back wall ends in it
    if (V.x + V.w > 12700 && V.x < 13400 && V.y < K.R + 120) blitSprite(this.roofBeam(), 12800, K.R + 4);
    for (const h of c.H) this.hold(st, h, t);
  },
  roofBeam() { return this.sp('farbeam', 540, 76, 4, 14, q => { IRW.brick(q, 0, 0, 530, 20, '#6e564e', 7, { row: 10 }); IRW.skin(q, IRW.box(-2, -8, 534, 9, 1), '#8f877a', { vol: 'y', seed: 5, wear: 0.4 }); IRW.plate(q, 0, 18, 530, 34, '#46514f', { rv: 26, seed: 6 }); for (let i = 0; i < 6; i++) IRW.skin(q, IRW.box(34 + i * 88, 16, 12, 38, 1), '#3c4644', { vol: 'x', shade: 0, seed: i }); q.fillStyle = 'rgba(150,164,166,0.16)'; q.fillRect(-2, -8, 534, 62); }); },
  hold(st, h, t) {
    const V = Cam.view(), M = st.M; if (h.k === 'zip') { const on = M.m === 'zip'; if (h.x < V.x - 2200 || h.x > V.x + V.w + 100) return; const x = on ? M.hx : h.used ? h.x1 : h.x, y = on ? M.hy : h.used ? h.y1 : h.y; blitSprite(this.sp('trol', 90, 80, 45, 56, q => P27.mkTrolley(q)), x, y); if (!h.used) this.glowRing(x, y, 44, this.WARM, t); return; }
    if (Math.abs(h.y - V.y - V.h / 2) > V.h || Math.abs(h.x - V.x - V.w / 2) > V.w) return; blitSprite(this.sp('ring', 80, 110, 40, 72, q => P27.mkRing(q)), h.x, h.y); if (M.held && M.hold0 === h) return; const i = st.c.H.indexOf(h), cur = M.hold0 ? st.c.H.indexOf(M.hold0) : -1; if (i === cur + 1 && !st.sun) this.glowRing(h.x, h.y - 10, 44, this.WARM, t);
  },
  glowRing(x, y, r, col, t) { const u = (t * 1.3) % 1, c = Quill.raw(ctx); c.strokeStyle = rgbaOf(col, 0.85 * (1 - u)); c.lineWidth = 3.4; c.beginPath(); c.arc(x, y, r * (0.8 + u * 0.5), 0, 6.3); c.stroke(); },
  halo(x, y, r, col, a) { const c = Quill.raw(ctx), g = c.createRadialGradient(x, y, r * 0.1, x, y, r); g.addColorStop(0, rgbaOf(col, a)); g.addColorStop(1, rgbaOf(col, 0)); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 6.3); c.fill(); },
  // the frame a blast door hangs in: its far post stays when the door is gone, and carries the wall (or the mast) over it
  wallBack(st, w) {
    if (w.look !== 'door') return; const hall = w.x < 2700; blitSprite(this.sp('doorway' + (hall ? 0 : 1), 130, 1016, 65, 1006, q => { IRW.girder(q, 0, 0, 0, -446, 26, '#4a5558', 4); IRW.plate(q, -28, -14, 56, 18, IRW.GUN, { rv: 13, seed: 3 }); if (hall) { IRW.brick(q, -30, -1004, 60, 566, '#7a5248', 6, { row: 17 }); const g = q.createLinearGradient(-30, 0, 30, 0); g.addColorStop(0, 'rgba(22,16,28,0.5)'); g.addColorStop(1, 'rgba(255,236,200,0.12)'); q.fillStyle = g; q.fillRect(-30, -1004, 60, 566); } else { IRW.girder(q, 0, -446, 0, -1004, 40, '#6d5a52', 5); IRW.plate(q, -34, -462, 68, 22, IRW.GUN, { rv: 14, seed: 4 }); } }), w.x, w.y);
  },
  thingBack(st, q) {
    const K = MECH, t = G.clock; if (q.kind === 'beam') { // the tall frame that carries the goods boxes
      blitSprite(this.sp('frame', 400, 770, 60, 756, c => { for (const x of [-14, 284]) { IRW.girder(c, x, -10, x, -700, 28, '#8f4c38', 4); IRW.plate(c, x - 27, -20, 54, 21, IRW.GUN, { rv: 13, seed: 3 }); } IRW.girder(c, -40, -712, 312, -712, 32, '#8f4c38', 5); IRW.board(c, 135, -676, 120, 30, 'No. 4', { col: '#33475c', ink: IRW.CREAM }); }), q.x, q.y); return; }
    if (q.kind === 'ball') { const px = q.x0, py = q.y0 - q.len, h = q.len + 190; blitSprite(this.sp('bcrane', 470, h + 80, 335, 70, c => { IRW.girder(c, 80, h - 20, 80, -56, 38, '#a87f40', 5); Quill.lines(c, [[80, -58, -290, -12], [80, -58, -110, -12], [80, -58, 126, -10]], 2.6, IRW.ink('#a87f40'), { a: 0, b: 0, wob: 0.2 }); IRW.girder(c, -302, -6, 128, -6, 24, '#a87f40', 6); IRW.plate(c, 38, h - 30, 84, 31, IRW.GUN, { rv: 20, seed: 4 }); IRW.skin(c, IRW.box(102, -4, 30, 52, 3), IRW.GUN, { seed: 6 }); IRW.plate(c, 46, 14, 64, 56, '#8f4436', { rv: 0, seed: 5 }); IRW.skin(c, IRW.box(53, 21, 38, 26, 2), '#4a5c66', { shade: 0, wear: 0 }); IRW.skin(c, IRW.box(-17, -16, 34, 24, 4), IRW.GUN, { seed: 4 }); c.save(); c.translate(0, 6); IRW.spoked(c, 11, 5, '#8f9894'); c.restore(); }), px, py); IRW.links(px, py + 12, q.x, q.y - q.r, 1.15); return; }
    if (q.kind === 'chimney') { CQ.steam(q.x, q.top - 4, t + q.id, 1.1, 'smoke'); blitSprite(this.sp('chim' + q.id % 3, 110, 720, 55, 12, c => P27.mkChimney(c, 90, 680, q.id % 3)), q.x, q.top); return; }
    if (q.kind === 'far') { const h = 330; blitSprite(this.sp('far', 120, h + 60, 60, 40, c => P27.mkFar(c, h)), q.x, q.y); return; }
    if (q.kind === 'drums') blitSprite(this.sp('chute', 170, 200, 72, 186, c => P27.mkChute(c)), q.x + 10, q.y);
    if (q.kind === 'crate' && !q.st) IRW.links(q.x, q.y - 900, q.x, q.y - 44, 0.9);
  },
  // a tall house whose flat roof cracks (k = 1) and falls when the suit is on it. 2 = what is left of it, torn open; 3 = its new top floor
  crackPic(s, k) {
    const w = s.x1 - s.x0; if (k > 1) return this.sp('crack' + s.id % 3 + 'abcd'[k], w + 24, k > 2 ? 150 : 530, 12, 12, q => {
      const R = Brush.rng(s.id % 3 + 11), edge = []; for (let x = 22, y = 100; x < w - 18; x += 13) { y = clamp(y + Math.round(R() * 4 - 2) * 13, 74, 126); edge.push([x, y]); } // (whole bricks have broken out)
      const cut = (up, dy = 0) => { q.beginPath(); q.moveTo(-12, up ? -12 : 530); q.lineTo(-12, 100 + dy); let y0 = 100; for (const [x, y] of edge) { q.lineTo(x, y0 + dy); q.lineTo(x, y + dy); y0 = y; } q.lineTo(w + 12, y0 + dy); q.lineTo(w + 12, up ? -12 : 530); q.closePath(); };
      q.save(); if (k > 2) { q.beginPath(); q.rect(-12, -12, w + 24, 142); } else cut(false); q.clip(); q.drawImage(this.crackPic(s, 0), -12, -12, w + 24, 530); q.restore();
      if (k > 2) { Quill.lines(q, [[26, 130, w - 26, 130]], 2.4, IRW.ink('#8f5648'), { a: 0, b: 0 }); return; }
      q.save(); cut(false, -9); q.clip(); q.globalCompositeOperation = 'destination-over'; const g = q.createLinearGradient(0, 70, 0, 150); g.addColorStop(0, '#5a4038'); g.addColorStop(1, '#2a2026'); q.fillStyle = g; q.fillRect(26, 60, w - 52, 80); q.restore(); // (the broken thickness of the wall behind)
      const L = []; let y0 = 100; for (const [x, y] of edge) { L.push([x, y0, x, y], [x, y, Math.min(x + 13, w - 26), y]); y0 = y; } Quill.lines(q, L, 2.2, IRW.ink('#8f5648'), { a: 0, b: 0, wob: 0.4, each: true });
    });
    return this.sp('crack' + s.id % 3 + (k ? 'x' : ''), w + 24, 530, 12, 12, q => {
      const col = ['#a8694c', '#8f5648', '#b08a5c'][s.id % 3], R = Brush.rng(s.id % 3 + 5); IRW.brick(q, 26, 30, w - 52, 480, col, s.id % 3 + 2, { row: 13 }); const g = q.createLinearGradient(26, 0, w - 26, 0); g.addColorStop(0, 'rgba(24,18,34,0.42)'); g.addColorStop(0.6, 'rgba(24,18,34,0.04)'); g.addColorStop(1, 'rgba(255,240,206,0.2)'); q.fillStyle = g; q.fillRect(26, 30, w - 52, 480);
      for (let r = 0; r < 5; r++) for (const u of [0.34, 0.66]) { const x = w * u - 14, y = 58 + r * 86; IRW.skin(q, IRW.box(x - 4, y - 4, 36, 54, 1), IRW.lit(col, 0.4), { shade: 0, wear: 0 }); q.fillStyle = IRW.T(R() < 0.3 ? '#8aa0a4' : '#3f4c56'); q.fillRect(x, y, 28, 44); Quill.lines(q, [[x + 14, y, x + 14, y + 44], [x, y + 20, x + 28, y + 20]], 2.2, IRW.T(IRW.CREAM), { a: 0, b: 0, wob: 0 }); IRW.skin(q, IRW.box(x - 7, y + 48, 42, 6, 1), IRW.lit(col, 0.45), { vol: 'y', shade: 0, wear: 0 }); }
      q.save(); q.globalCompositeOperation = 'destination-out'; const f = q.createLinearGradient(0, 300, 0, 512); f.addColorStop(0, 'rgba(0,0,0,0)'); f.addColorStop(1, '#000'); q.fillStyle = f; q.fillRect(-12, 300, w + 24, 230); q.restore();
      IRW.skin(q, IRW.box(12, 27, w - 24, 12, 1), IRW.lit(col, 0.3), { vol: 'y', wear: 0.4 }); IRW.skin(q, IRW.box(0, 0, w, 29, 2), '#b5a88c', { seed: s.id % 3 + 3, wear: 0.8 }); Quill.lines(q, [[0, 9, w, 9]], 1.2, rgbaOf(IRW.ink('#b5a88c'), 0.6), { a: 0, b: 0 });
      const L = [[w * 0.3, 0, w * 0.36, 14, w * 0.28, 34, w * 0.4, 70], [w * 0.72, 0, w * 0.62, 18, w * 0.7, 40]]; if (k) L.push([w * 0.7, 40, w * 0.58, 112, w * 0.66, 168], [w * 0.36, 14, w * 0.62, 18], [w * 0.4, 70, w * 0.32, 130]); Quill.lines(q, L, k ? 4 : 2, '#2c2024', { a: 0, b: 0.7, wob: 0.8 }); if (k) Quill.lines(q, L.map(l => l.map((v, i) => v + (i % 2 ? 0 : 2.4))), 1, 'rgba(255,240,206,0.6)', { a: 0, b: 0.4 });
    });
  },
  // the ground, piece by piece
  ground(st) {
    const c = st.c, V = Cam.view(), K = MECH, X = c.shaft.x0, X1 = c.shaft.x1, t = G.clock, R = Quill.raw(ctx);
    // the harbour water in the gaps of the yard
    if (V.x + V.w > 3500 && V.x < 5800 && V.y + V.h > K.F) for (const [a, b] of [[3560, 3760], [5260, 5760]]) { const y = K.F + 74, g = R.createLinearGradient(0, y, 0, y + 260), wv = (x, k) => y + k * 17 + Math.sin(x * (0.05 - k * 0.008) + t * (2 - k * 0.3) + k * 2) * (3 - k * 0.4); g.addColorStop(0, '#b98a72'); g.addColorStop(0.24, '#6d7380'); g.addColorStop(1, '#2c3a47'); R.fillStyle = g; R.beginPath(); R.moveTo(a, y + 400); for (let x = a; x <= b; x += 10) R.lineTo(x, wv(x, 0)); R.lineTo(b, y + 400); R.fill(); R.lineCap = 'round'; for (let k = 0; k < 4; k++) { R.strokeStyle = k ? `rgba(246,216,176,${0.5 - k * 0.1})` : '#33303a'; R.lineWidth = k ? 1.6 : 2; for (let x = a + (k * 37) % 50; x < b; x += k ? 74 : b - a) { R.beginPath(); for (let u = x; u <= Math.min(b, x + (k ? 40 : b - a)); u += 10) R.lineTo(u, wv(u, k)); R.stroke(); } } }
    for (const s of c.S) {
      if (s.gone && s.x1 > V.x - 40 && s.x0 < V.x + V.w + 40) blitSprite(this.crackPic(s, 2), s.x0, s.y);
      if (s.fix > 0 && s.x1 > V.x - 40 && s.x0 < V.x + V.w + 40) { const e = 1 - Math.pow(1 - s.fix, 2), y = s.y - (1 - e) * 420; blitSprite(this.crackPic(s, 3), s.x0, y); this.flown((s.x0 + s.x1) / 2, y - 92, s.x0 + 26, s.x1 - 26, y + 2, t); }
      if (s.gone || s.x1 < V.x - 40 || s.x0 > V.x + V.w + 40 || s.y > V.y + V.h + 60 || s.y < V.y - 500) continue; if (s.kind === 'bridge') { this.bridge(st, s); continue; } let { x0, x1, y } = s;
      if (s.kind === 'ledge') { const r = x0 > X + 100; blitSprite(this.sp('ledge' + (r ? 1 : 0), 200, 104, 5, 10, q => { const w = x1 - x0, L = r ? [w, 76, 34, 18] : [0, 76, w - 34, 18]; Quill.lines(q, [L], 9, IRW.ink(IRW.GUN), { a: 0, b: 0, wob: 0 }); Quill.lines(q, [L], 5.6, IRW.T('#6a7476'), { a: 0, b: 0, wob: 0 }); IRW.plate(q, 0, 0, w, 19, '#8a7a52', { rv: 0, seed: 4 }); IRW.stripes(q, 2, 6, w - 4, 8, 12); IRW.plate(q, r ? w - 13 : 0, 56, 13, 32, IRW.GUN, { rv: 0 }); }), x0, y); continue; }
      if (s.kind === 'crack') { const sh = s.sk ? Math.sin(t * 70) * 3 : 0; blitSprite(this.crackPic(s, s.sk ? 1 : 0), x0 + sh, y + (s.sk ? s.sk * s.sk * 10 : 0)); continue; }
      const inShaft = s.look === 'roof' && x0 < X1 && x1 > X; ctx.save(); ctx.beginPath(); if (inShaft) { if (x0 < X) ctx.rect(x0, y - 24, X - x0, 500); else ctx.rect(X1, y - 24, x1 - X1, 500); } else ctx.rect(x0, y - 24, x1 - x0, 500); ctx.clip(); const i0 = Math.max(0, Math.floor((V.x - x0) / 240)); for (let i = i0; x0 + i * 240 < Math.min(x1, V.x + V.w); i++) { const v = s.look === 'roof' ? s.id % 3 : (i * 2 + s.id) % 3; blitSprite(this.sp('fl' + s.look + v, 242, 484, 1, 22, q => P27.mkFloor(q, s.look, v)), x0 + i * 240, y); } ctx.restore();
      // (the house beside the shaft stands on the roof of the works: a ledge, and the street's haze over the first of the iron)
      if (inShaft && y + 440 < V.y + V.h) { const l = x0 < X, a = l ? X - 262 : X1, g = R.createLinearGradient(0, y + 470, 0, y + 700); g.addColorStop(0, 'rgba(186,196,196,0.4)'); g.addColorStop(1, 'rgba(186,196,196,0)'); R.fillStyle = g; R.fillRect(a, y + 470, 262, 230); blitSprite(this.sp('foot', 270, 76, 4, 8, q => { IRW.skin(q, IRW.box(0, 26, 262, 10, 0), IRW.GUN, { vol: 'y', shade: 0 }); for (let i = 0; i < 4; i++) IRW.skin(q, IRW.poly([[20 + i * 66, 34], [44 + i * 66, 34], [44 + i * 66, 40], [32 + i * 66, 62], [20 + i * 66, 62]]), '#59656a', { seed: i, wear: 0.3 }); IRW.plate(q, 0, 0, 262, 28, '#8f8468', { rv: 28, seed: 5 }); IRW.stripes(q, 2, 17, 258, 8, 12); }), a, y + 448); }
      if (inShaft) { const a = Math.max(x0, X), b = Math.min(x1, X1); blitSprite(this.sp('ceil' + Math.round(b - a), b - a + 4, 44, 2, 4, q => { IRW.plate(q, 0, -2, b - a, 36, '#8f8468', { rv: 28, seed: 5 }); IRW.stripes(q, 2, 24, b - a - 4, 8, 12); }), a, y); }
      // the two ends: a dark side, a bright corner
      for (const [x, d] of [[x0, 1], [x1, -1]]) { if (x < V.x - 60 || x > V.x + V.w + 60 || inShaft && x > X && x < X1) continue; if (c.S.some(o => o !== s && !o.off && Math.abs(o.y - y) < 6 && (d > 0 ? Math.abs(o.x1 - x) < 4 : Math.abs(o.x0 - x) < 4))) continue; const g = R.createLinearGradient(x, 0, x + d * 34, 0); g.addColorStop(0, 'rgba(24,18,32,0.55)'); g.addColorStop(1, 'rgba(24,18,32,0)'); R.fillStyle = g; R.fillRect(d > 0 ? x : x - 34, y + 3, 34, 450); R.fillStyle = 'rgba(32,24,30,0.9)'; R.fillRect(x - 1.2, y + 1, 2.4, 450); }
    }
  },
  // two halves that swing down from the far side
  leafPic(half) { return this.sp('leaf' + half, half + 30, 80, 20, 22, q => P27.mkLeaf(q, half)); },
  bridge(st, s) { const l = s.x1 - s.x0, u = s.off ? 0 : s.fl, e = u * u, a = (1 - e) * 1.36, half = l / 2, sp = this.leafPic(Math.round(half)); ctx.save(); ctx.translate(s.x1, s.y); ctx.scale(-1, 1); ctx.rotate(-a); blitSprite(sp, 0, 0); ctx.restore(); ctx.save(); ctx.translate(s.x0, s.y); ctx.rotate(-a); blitSprite(sp, 0, 0); ctx.restore(); },
  // walls with their targets
  wallPic(w) { return w.look === 'hatch' ? this.sp('hatch', 270, 70, 135, 12, q => P27.mkHatch(q, w.w, w.h)) : w.look === 'gate' ? this.sp('gate', 96, 584, 48, 572, q => P27.mkGate(q, w.w, w.h)) : this.sp('w' + w.look, 130, w.h + 60, 65, w.h + 40, q => (w.look === 'thick' ? P27.mkThick(q, w.w, w.h) : w.look === 'board' ? P27.mkBoard(q, w.w, w.h) : P27.mkDoor(q, w.w, w.h))); },
  wall(st, w, t) {
    if (w.look === 'hatch') { if (!w.done) blitSprite(this.wallPic(w), w.x, w.y); } else if (w.look === 'gate') { const u = w.shut ? 0 : clamp((st.t - w.drop) / 0.34, 0, 1); if (!w.done && u > 0) { ctx.save(); ctx.beginPath(); ctx.rect(w.x - 80, w.y - 560, 160, 580); ctx.clip(); blitSprite(this.wallPic(w), w.x, w.y - (1 - u * u) * 560); ctx.restore(); } }
    else if (!w.done) blitSprite(this.wallPic(w), w.x + (w.t > 0 ? Math.sin(t * 80) * 3 : 0), w.y); else this.stump(st, w);
    if (w.done || w.shut) return; for (const r of w.rings) { const [x, y] = this.ringAt(w, r), k = r.k === 'kick' ? 0 : r.k === 'ball' ? 2 : 1, dn = r.n >= r.hp, near = Math.abs(w.x - st.M.x) < 620; if (r.k === 'sky') { blitSprite(this.target(k), x, y); if (st.M.m === 'hang') this.glowRing(x, y, 42, this.PUNCH, t); continue; } const s = dn ? 1 : 1 + 0.05 * Math.sin(t * 5 + w.id); this.put(this.target(dn ? 'd' : k), x - 4, y, 0, s); if (!dn && near) this.glowRing(x - 4, y, 40, [this.KICK, this.PUNCH, '#f6ead0'][k], t + w.id * 0.3); if (!dn) Lumen.lamp(x - 10, y, 90, ['#f6b27a', '#a8c8e8', '#ffeccc'][k], 0.3); }
  },
  // what is left of a wall
  stump(st, w) { if (w.look !== 'hatch') blitSprite(this.sp('stump' + w.look, w.w + 40, 72, w.w / 2 + 20, 62, q => P27.mkStump(q, w.w, w.look)), w.x, w.y); },
  /* ---------- the things on the way ---------- */
  dronePics() { return [this.sp('dr', 100, 90, 50, 54, c => P27.mkDrone(c)), this.sp('claw', 34, 54, 14, 8, c => P27.mkClaw(c, 1))]; },
  dronePic(st, q, t) {
    if (!q.on && !q.zip && !q.st || q.pop) return; const y = q.y + (q.zip && !q.st ? Math.sin(t * 3 + q.id) * 8 : 0), hot = q.m === 'aim' || q.m === 'dive', look = Math.atan2(st.M.y - 260 - y, st.M.x - q.x), c = Quill.raw(ctx), [body, claw] = this.dronePics(), cl = hot ? 0.5 : 0.15 + 0.1 * Math.sin(t * 6), r = Math.cos(t * 42) * 45;
    ctx.save(); ctx.translate(q.x, y); ctx.rotate(q.a || 0); c.fillStyle = 'rgba(226,222,210,0.26)'; c.beginPath(); c.ellipse(0, -47, 46, 7, 0, 0, 6.3); c.fill(); c.lineCap = 'round'; for (const [w, k] of [[5, 'rgba(46,40,44,0.75)'], [2.4, 'rgba(226,220,204,0.9)']]) { c.strokeStyle = k; c.lineWidth = w; c.beginPath(); c.moveTo(-r, -47); c.lineTo(r, -47); c.stroke(); }
    for (const s of [-1, 1]) this.put(claw, s * 32, 6, -s * cl * 0.7, s, 1); blitSprite(body, 0, 0); const ex = -7 + Math.cos(look) * 4, ey = -6 + Math.sin(look) * 4; this.halo(ex, ey, hot ? 24 : 15, hot ? '#ffd890' : '#e88a5a', hot ? 0.7 : 0.45); c.fillStyle = hot ? '#fff0c0' : '#e89a62'; c.beginPath(); c.arc(ex, ey, hot ? 6.5 : 5, 0, 6.3); c.fill(); c.fillStyle = 'rgba(40,18,16,0.85)'; c.beginPath(); c.arc(ex, ey, 2, 0, 6.3); c.fill(); ctx.restore(); if (hot) { Lumen.lamp(q.x, y, 120, '#ffc888', 0.6); if (q.m === 'aim') this.glowRing(q.x, y, 50, '#f0906a', t * 2); }
  },
  thing(st, q, t) { const h0 = q.h || 0;
    if (q.kind === 'toy') { this.put(this.sp('toy' + q.k, 44, 66, 22, 58, c => P27.mkToy(c, q.k)), q.x, q.y - (q.a ? 12 : 0), 0, 1.15); return; }
    if (q.kind === 'box') { if (q.st === 2) { this.put(this.boxPic(q), q.x, q.y, 0, 1.15, 0.24); return; } this.put(this.boxPic(q), q.x, q.y, 0, 1); return; }
    if (q.kind === 'drone') return this.dronePic(st, q, t);
    if (q.kind === 'beam') { blitSprite(this.sp('stack', 300, 660, 15, 640, c => { const pal = ['#8f4436', '#4a7472', '#a87c3c', '#6c7a4a', '#7d5363', '#54657e', '#a87c3c', '#4a7472']; for (let r = 0; r < 4; r++) for (let i = 0; i < 2; i++) { c.save(); c.translate(i * 136, -h0 - 24 - (r + 1) * 92); P27.container(c, 133, 91, pal[r * 2 + i], r * 3 + i, { dent: r === 2 && i }); c.restore(); } IRW.plate(c, -8, -h0 - 26, 286, 27, '#59656a', { rv: 0, seed: 4 }); IRW.stripes(c, -4, -h0 - 13, 278, 12, 15); for (const x of [30, 100, 170, 240]) IRW.orb(c, x, -h0 - 19.5, 3.6, '#f3d79a', { shade: 0 }); }), q.x, q.y); return; }
    if (q.kind === 'crate') { if (!q.st) { this.put(this.sp('crate', 100, 140, 50, 50, c => P27.mkCrate(c)), q.x, q.y, Math.sin(t * 1.4 + q.id) * 0.05); this.glowRing(q.x, q.y + 41, 40, this.WARM, t); } return; }
    if (q.kind === 'far') { this.put(this.target(q.st ? 'd' : 1), q.x, q.y, 0, q.st ? 1 : 1.12); if (!q.st) { this.glowRing(q.x, q.y, 48, this.PUNCH, t); Lumen.lamp(q.x, q.y, 130, '#a8c8e8', 0.45); } return; }
    if (q.kind === 'ball') { ctx.save(); ctx.translate(q.x, q.y); ctx.rotate(-(q.ang || 0)); blitSprite(this.sp('wball', 140, 150, 66, 76, c => { c.save(); c.translate(-62, -66); P27.ball(c, 62); c.restore(); }), 0, 0); if (!q.to.done) this.put(this.target(1), -26, 6, 0, 0.9); ctx.restore(); if (!q.to.done && Math.abs(st.M.x - q.x) < 700) this.glowRing(q.x - 26, q.y + 6, 42, this.PUNCH, t); return; }
    if (q.kind === 'core' && !q.st) this.core(q.x, q.y, t, 1.5, true);
  },
  boxPic(q) { if (q.tank) return this.sp('tank', 170, 210, 85, 200, c => P27.mkTank(c, 130, 130)); if (q.x0 < 2700) return this.sp('case' + q.k, 164, 108, 82, 100, c => P27.mkCase(c, 150, 92, q.k)); const n = (q.k + q.id) % 6, col = ['#8f4436', '#4a7472', '#a87c3c', '#6c7a4a', '#7d5363', '#54657e'][n]; return this.sp('cont' + n + q.k, 160, 104, 80, 98, c => { c.translate(-75, -92); P27.container(c, 150, 92, col, q.k + 1, { dent: q.k % 2 }); }); },
  core(x, y, t, s, stand) { if (stand) blitSprite(this.sp('stand', 170, 226, 85, 34, c => P27.mkStand(c)), x, y); this.halo(x, y, 74 * s, '#f4f6e4', 0.5 + 0.08 * Math.sin(t * 3)); this.put(this.sp('core', 70, 84, 35, 42, c => P27.mkCore(c), 1.9), x, y + Math.sin(t * 2) * 3, Math.sin(t * 1.2) * 0.08, s); if (!reduceMotion) { const n = Math.floor(t * 8), a = n * 2.4; P27.zap(ctx, x + Math.cos(a) * 26 * s, y + Math.sin(a) * 22 * s, x + Math.cos(a) * 44 * s, y + Math.sin(a + 0.5) * 40 * s, n * 13, 1, 0.7); } Lumen.lamp(x, y, 210 * s, '#eef6ea', 0.65); },
  shot(st, q, t) {
    ctx.save(); ctx.translate(q.x, q.y); ctx.rotate(q.a); if (q.drop) blitSprite(this.sp('barrel', 88, 88, 44, 44, c => P27.mkBarrel(c, 40)), 0, 0); else if (q.roll || q.kind === 'drum') blitSprite(this.sp('drum', 114, 114, 57, 57, c => P27.oilDrum(c, 52)), 0, 0); else if (q.kind === 'tank') blitSprite(this.sp('gas', 84, 124, 42, 62, c => { c.translate(-32, -52); P27.gas(c, 64, 104); }), 0, 0); else blitSprite(this.sp('sm' + (q.k || 0) % 5, 134, 92, 67, 46, c => { c.translate(-62, -40); P27.container(c, 124, 80, ['#8f4436', '#4a7472', '#a87c3c', '#6c7a4a', '#7d5363'][(q.k || 0) % 5], 2, {}); }), 0, 0); ctx.restore();
    if (!q.back && !q.roll) this.glowRing(q.x, q.y, 58, q.drop ? this.WARM : this.PUNCH, t * 1.6);
  },
  BITS: { steel: ['#7a868a', '#59656a', '#a9b0ac'], metal: ['#a58a5c', '#7f8886', '#b98d42'], brick: ['#9a5846', '#b0755a', '#cdbfa0'], board: ['#8f4436', '#e0d2b0', '#4a7472'], wood: ['#8d6238', '#6a4a2c', '#b08a58'], red: ['#7d352c', '#4a4347', '#b0604a'] },
  bitPic(look, k) { const n = this.BITS[look] ? look : 'steel', i = k % 3, f = k % 4; return this.sp('bit' + n + i + f, 40, 40, 20, 20, c => P27.mkBit(c, f, this.BITS[n][i])); },
  bit(st, b) { if (b.bolt) return this.put(this.bolts(), b.x, b.y - 10, b.a, Math.cos(b.a) * 0.5 + 0.7, 1); const g = ctx.globalAlpha; ctx.globalAlpha = g * clamp((b.life - b.t) * 3, 0, 1); this.put(this.bitPic(b.look, b.k), b.x, b.y, b.a, b.s); ctx.globalAlpha = g; },

  /* ---------- the suits ---------- */
  // a picture of a suit's part; dk = the far side, in shade
  part(k, foe, dk, w, h, ox, oy, f) { return this.sp('P' + k + foe + (dk ? 'd' : ''), w, h, ox, oy, c => { f(c); if (dk) { c.save(); c.globalCompositeOperation = 'source-atop'; c.fillStyle = foe ? 'rgba(20,12,22,0.46)' : 'rgba(30,24,44,0.4)'; c.fillRect(-300, -300, 600, 600); c.restore(); } }, 1.5); },
  // two bones from a to b with the joint pushed to one side: the joint
  joint(ax, ay, bx, by, l1, l2, side) { const dx = bx - ax, dy = by - ay, d = Math.max(1, Math.hypot(dx, dy)), k = clamp(d, Math.abs(l1 - l2) + 14, l1 + l2 - 1), a = (l1 * l1 - l2 * l2 + k * k) / (2 * k), h = Math.sqrt(Math.max(0, l1 * l1 - a * a)), u = a / d; return [ax + dx * u - dy / d * h * side, ay + dy * u + dx / d * h * side]; },
  limbLeg(foe, dk, hx, hy, fx, fy, rot, t) {
    const ax = fx - Math.sin(-rot) * 34, ay = fy - Math.cos(rot) * 34, L1 = 51, L2 = 53, [k0, k1] = this.joint(hx, hy, ax, ay, L1, L2, -1), low = Math.max(0, k1 + 26), kx = k0 + low * 0.7, ky = k1 - low, a1 = Math.atan2(ky - hy, kx - hx) - 1.571, a2 = Math.atan2(ay - ky, ax - kx) - 1.571, s1 = Math.max(0.78, Math.hypot(kx - hx, ky - hy) / L1), s2 = Math.hypot(ax - kx, ay - ky) / L2;
    this.put(this.part('th', foe, dk, 64, 94, 32, 18, c => P27.mkThigh(c, 56, foe)), hx, hy, a1, 1, s1); this.put(this.part('sh', foe, dk, 84, 94, 42, 18, c => P27.mkShin(c, 58, foe)), kx, ky, a2, 1, s2); this.put(this.part('kn', foe, dk, 44, 44, 22, 22, c => P27.mkBall(c, 17, foe ? '#5d5357' : '#9aa3a2')), kx, ky); this.put(this.part('bt', foe, dk, 128, 70, 50, 57, c => P27.mkBoot(c, foe)), fx, fy, rot);
  },
  limbArm(foe, dk, sx, sy, x, y, o = {}) {
    const an = o.a !== undefined ? o.a : Math.atan2(y - sy, x - sx), wx = x - Math.cos(an) * 34, wy = y - Math.sin(an) * 34, L1 = 58, L2 = 74, [ex, ey] = o.fly ? this.joint(sx, sy, sx + 70, sy + 60, L1, L2, 1) : this.joint(sx, sy, wx, wy, L1, L2, o.side || 1), c = Quill.raw(ctx);
    this.put(this.part('ua', foe, dk, 80, 36, 11, 18, q => IRW.hose(q, [0, 0, 29, 0, 58, 0], 22, foe ? '#3a3034' : '#4a4642')), sx, sy, Math.atan2(ey - sy, ex - sx), Math.hypot(ex - sx, ey - sy) / 58, 1);
    const tx = o.fly ? sx + 70 : wx, ty = o.fly ? sy + 60 : wy, l = Math.hypot(tx - ex, ty - ey), a2 = Math.atan2(ty - ey, tx - ex); if (l > L2 + 4) { c.lineCap = 'butt'; for (const [w, q] of [[13, '#2a262c'], [9.4, '#8f9894'], [2.6, 'rgba(255,248,226,0.8)']]) { c.strokeStyle = q; c.lineWidth = w; c.beginPath(); c.moveTo(ex, ey); c.lineTo(tx, ty); c.stroke(); } } this.put(this.part('fo', foe, dk, 114, 80, 18, 46, q => P27.mkFore(q, 78, foe)), tx - Math.cos(a2) * 72, ty - Math.sin(a2) * 72, a2); this.put(this.part('el', foe, dk, 40, 40, 20, 20, q => P27.mkBall(q, 15, foe ? '#5d5357' : '#9aa3a2')), ex, ey);
    if (o.fly) { IRW.links(tx, ty, x - Math.cos(an) * 30, y - Math.sin(an) * 30, 0.5, 22); if (!o.ret) { ctx.save(); ctx.translate(x, y); ctx.rotate(an - 1.571); IRW.flame(0, -28, 34, 84, G.clock, 1); ctx.restore(); } }
    if (o.palm) this.put(this.part('pa', foe, dk, 74, 74, 37, 30, q => P27.mkPalm(q, foe)), x, y, an + 1.571); else { const s = (o.big || 1) * 1.08; this.put(this.part('fi', foe, dk, 104, 88, 44, 44, q => P27.mkFist(q, foe)), x, y, an, s, s * (Math.abs(an) > 1.6 ? -1 : 1)); } this.put(foe ? this.part('sp', 1, dk, 124, 104, 62, 66, q => P27.mkSpikes(q)) : this.part('sb', 0, dk, 64, 64, 32, 32, q => P27.mkShoulder(q)), sx, sy);
  },
  // feet in the suit's own space, with the kick
  footAt(M, j, S, z) { const f = M.f[j], q = { x: (f.x - M.x) * S / z, y: (f.y - M.y) / z, r: f.t >= 0 ? Math.sin(Math.min(1, f.t) * 6.28) * 0.24 : 0 }; if (M.kick > 0 && j === 1) { const u = 1 - M.kick / 0.42, e = u < 0.2 ? -u / 0.2 * 0.35 : u < 0.42 ? -0.35 + (u - 0.2) / 0.22 * 1.35 : u < 0.6 ? 1 : 1 - (u - 0.6) / 0.4, k = Math.max(0, e); q.x += (128 - q.x) * k + (e < 0 ? e * 90 : 0); q.y += (-44 - q.y) * k + (e < 0 ? e * 40 : 0); q.r = -k * 0.55 + (e < 0 ? 0.5 : 0); } return q; },
  patch() { return this.sp('plast', 44, 24, 22, 12, c => P27.mkPatch(c)); },
  tandem(st, M, t) {
    const [p, b] = G.players, hy = -(this.legH(M) - M.sq), lean = M.lean, blink = M.inv > 0 && Math.sin(t * 30) > 0.5 && !st.fin, R = Quill.raw(ctx); if (blink) ctx.globalAlpha = 0.72;
    ctx.save(); ctx.translate(M.x, M.y); const inv = q => [q.x - M.x, q.y - M.y], near = M.arms[1], far = M.arms[0], S1 = [-30 + lean * 90, hy - 96], S0 = [44 + lean * 90, hy - 98];
    const armO = a => ({ fly: a.m === 'fly', ret: a.ret, a: a.m === 'fly' ? Math.atan2(a.dy, a.dx) + (a.ret ? Math.sin(t * 20) * 0.3 : 0) : a.m === 'jab' ? Math.atan2(a.dy, a.dx) : a === M.held ? -1.45 : st.B && st.B.m === 'shove' ? 0 : a.ch ? 0.1 : undefined, palm: a === M.held || st.B && st.B.m === 'shove' || !M.on && M.m === 'go' && M.grab > 0, big: a.m === 'jab' && a.t < 0.2 ? 1.25 : a.ch ? 1 + a.ch * 0.25 : 1, side: a === M.held ? -1 : 1 });
    let [x, y] = inv(far); this.limbArm(0, true, S0[0], S0[1], x, y, armO(far)); const f0 = this.footAt(M, 0, 1, 1), f1 = this.footAt(M, 1, 1, 1);
    ctx.save(); ctx.translate(0, hy); ctx.rotate(lean); blitSprite(this.part('pack', 0, 0, 94, 226, 118, 218, c => P27.mkPack(c, 0)), 0, 0); this.pennant(-64, -206, t, M); ctx.restore();
    this.limbLeg(0, true, 20, hy + 8, f0.x, f0.y, f0.r, t); this.limbLeg(0, false, -14, hy + 8, f1.x, f1.y, f1.r, t);
    ctx.save(); ctx.translate(0, hy); ctx.rotate(lean); blitSprite(this.part('hips', 0, 0, 124, 64, 60, 24, c => P27.mkHips(c, 0)), 0, 0);
    // the cabin in the belly: Pip at the pedals
    ctx.save(); ctx.beginPath(); ctx.arc(2, -30, 30, 0, 6.3); ctx.clip(); blitSprite(this.sp('cabin', 66, 66, 31, 63, c => { const g = c.createRadialGradient(8, -50, 4, 2, -30, 38); g.addColorStop(0, '#a87a48'); g.addColorStop(0.5, '#5c4030'); g.addColorStop(1, '#2a1f20'); c.fillStyle = g; c.fillRect(-31, -63, 66, 66); IRW.pipe(c, [[-30, -54], [34, -54]], 5, IRW.COPPER); IRW.gauge(c, 22, -42, 6, -1); IRW.skin(c, IRW.box(-22, -46, 15, 44, 5), '#7a3a2e', { vol: 'x', seed: 3 }); }, 2), 0, 0); this.pilot(p, M, st, t, 0, -8, 1.42); const lv = clamp(M.vx / 275, -1, 1) * 6; R.lineCap = 'round'; for (const [w, q] of [[4.6, '#2a2428'], [2.6, '#a9b0ac']]) { R.strokeStyle = q; R.lineWidth = w; R.beginPath(); R.moveTo(24, 0); R.lineTo(19 + lv, -22); R.stroke(); } blitSprite(this.sp('knob', 12, 12, 6, 6, c => IRW.orb(c, 0, 0, 4.4, '#c5602c', { shade: 0 }), 2), 19 + lv, -24); ctx.restore();
    blitSprite(this.part('torso', 0, 0, 188, 154, 94, 134, c => P27.mkTorso(c, 0)), 0, 0); blitSprite(this.helmetPic(0), 2, -30); this.eyes(st, M, t); const pl = Math.min(3, Math.floor(st.n.dent / 2)); for (let i = 0; i < pl; i++) this.put(this.patch(), [-42, 58, -36][i], [-84, -34, -30][i], [0.6, -0.5, -0.2][i]);
    // Bo under the glass dome
    ctx.save(); ctx.translate(4, -120); ctx.save(); ctx.beginPath(); ctx.rect(-50, -80, 100, 82); ctx.clip(); blitSprite(this.sp('seat', 24, 44, 12, 40, c => IRW.skin(c, IRW.box(-9, -36, 18, 40, 6), '#7a3a2e', { vol: 'x', seed: 5 }), 2), -18, 0); this.pilot(b, M, st, t, 2, 9, 1.62); ctx.restore(); blitSprite(this.part('collar', 0, 0, 120, 30, 60, 14, c => P27.mkCollar(c)), 0, 0); blitSprite(this.helmetPic(1), 0, -4); ctx.restore(); ctx.restore();
    [x, y] = inv(near); if (near.ch) this.halo(x, y, 54 + near.ch * 16 + Math.sin(t * 40) * 3, '#fbdc9c', 0.7 * near.ch); this.limbArm(0, false, S1[0], S1[1], x, y, armO(near)); ctx.restore(); ctx.globalAlpha = 1; Lumen.lamp(M.x + 60 + lean * 60, M.y + hy - 86, 190, '#fff0cc', 0.5); if (near.m === 'fly') Lumen.lamp(near.x - 40, near.y, 170, '#ffc078', 0.7);
  },
  helmetPic(k) { return k ? this.part('glass1', 0, 0, 104, 80, 52, 74, c => P27.mkGlass(c, 1)) : this.part('glass0', 0, 0, 68, 68, 34, 34, c => P27.mkGlass(c, 0)); },
  pilot(p, M, st, t, x, y, s) { const B = st.B, mood = M.stun > 0 ? 'scared' : st.fin ? 'joy' : M.m === 'zip' || M.leap ? 'wow' : M.m === 'wake' && M.t < 0.7 ? 'sleepy' : st.fight || M.kick > 0 || M.arms.some(a => a.m === 'jab') ? 'fierce' : 'happy', j = p.id ? Math.min(0, M.sq * 0.06) : M.sq * 0.05, on = p.id ? M.arms.some(a => a.m !== 'idle') : M.kick > 0; ctx.save(); ctx.translate(x, y + j + (M.f.some(f => f.t >= 0) ? Math.sin(t * 16) * 0.8 : 0)); ctx.scale(s, s); drawPlayer(Object.assign({}, p, { x: -11, y: -26, vx: 0, vy: 0, grounded: true, hide: false, noShade: true, face: 1, mood, pose: st.fin && st.fin.lit ? 'cheer' : 'none', sx: 1, sy: 1, hands: st.fin && st.fin.lit ? null : [[9 + (on ? 3 : 0), -9], [11 + (on ? 5 : 0), -12]], gaze: B ? [B.x > M.x ? 1 : -1, 0] : undefined })); ctx.restore(); },
  // a little flag on the boiler: it shows how fast the suit goes
  pennant(x, y, t, M) { const v = clamp(M.vx / 275, -1, 1), a = Math.abs(v), c = Quill.raw(ctx), px = i => x - i * 9 * (0.72 + 0.28 * a), py = i => y + 5 + Math.sin(t * 9 - i * 0.9) * i * 0.9 + (1 - a) * i * 2.4; c.beginPath(); c.moveTo(x, y + 2); for (let i = 1; i <= 6; i++) c.lineTo(px(i), py(i)); for (let i = 6; i >= 1; i--) c.lineTo(px(i), py(i) + 20 - i * 1.6); c.lineTo(x, y + 24); c.closePath(); c.fillStyle = '#c5602c'; c.fill(); c.save(); c.clip(); c.fillStyle = 'rgba(40,20,24,0.28)'; for (let i = 1; i < 7; i += 2) { c.beginPath(); c.moveTo(px(i), py(i) - 2); c.lineTo(px(i + 0.8), py(i + 0.8) - 2); c.lineTo(px(i + 0.8), py(i + 0.8) + 24); c.lineTo(px(i), py(i) + 24); c.fill(); } c.restore(); c.lineJoin = 'round'; c.strokeStyle = '#4a2418'; c.lineWidth = 1.7; c.stroke(); },
  // the headlamps in its face are its eyes, with shutters for lids
  eyes(st, M, t) {
    const m = M.mood, bl = M.blink < 0, c = Quill.raw(ctx); for (const [x, y, r] of [[30, -86, 11.5], [62, -86, 9]]) {
      const lamp = k => this.sp('eye' + r + k, r * 2 + 8, r * 2 + 8, r + 4, r + 4, q => P27.mkEye(q, r, k), 2.2), lid = (d, a = 0, up = 1) => this.put(this.sp('lid' + r + Math.round(d * 2), r * 2 + 10, r * 2 + 10, r + 5, r + 5, q => P27.mkLid(q, r, d), 2.2), x, y, a, 1, up);
      blitSprite(lamp(m === 'sleep' ? 0 : m === 'ow' ? 2 : 1), x, y); if (m !== 'sleep') this.halo(x, y, r * 2.1, '#fff0c4', 0.28); if (m === 'sleep' || bl && m !== 'ow') { lid(r * 1.7); continue; }
      const lx = m === 'ow' ? 0 : st.B ? 2.6 : 1.8 + Math.sin(t * 0.8) * 1.4; c.fillStyle = '#6a3a1c'; c.beginPath(); c.arc(x + lx, y, r * (m === 'ow' ? 0.24 : 0.42), 0, 6.3); c.fill(); c.fillStyle = '#231a1c'; c.beginPath(); c.arc(x + lx, y, r * (m === 'ow' ? 0.15 : 0.26), 0, 6.3); c.fill(); c.fillStyle = '#fffaf0'; c.beginPath(); c.arc(x + lx + 1.6, y - 2, r * 0.13, 0, 6.3); c.fill();
      if (m === 'joy') lid(r * 0.72, 0, -1); else if (m === 'ow') lid(r * 0.42, x > 40 ? 0.3 : -0.3); else if (st.fight) lid(r * 0.66, 0.34); else lid(r * 0.36);
    }
  },

  /* ---------- BRUTE ---------- */
  bruteHands(st, B, t) { // [far, near], from the middle of the hips, looking to the right
    const u = B.wind || 0, e = u * u, w = Math.sin(t * 3) * 4, a = B.atk; if (B.m === 'wind') return a === 'hook' ? [[86, -56 + w], [40 - 130 * e, -60 - 100 * e]] : a === 'sweep' ? [[80, -80], [40 - 140 * e, -20 + 70 * e]] : a === 'charge' ? [[74 - 20 * e, -84], [52 - 20 * e, -66]] : a === 'throw' ? [[60, -230 * e - 40], [-10, -230 * e - 40]] : [[70, 20], [10, 30]];
    if (B.m === 'hit') { const k = clamp(B.mt / 0.12, 0, 1), o = clamp((B.mt - 0.24) / 0.2, 0, 1); return a === 'hook' ? [[60, -50], [(-90 + 270 * k) * (1 - o) + 40 * o, (-160 + 76 * k) * (1 - o) - 40 * o]] : a === 'sweep' ? [[70, -70], [(-100 + 280 * k) * (1 - o) + 40 * o, (50 + 26 * Math.sin(k * 3.14)) * (1 - o) - 30 * o]] : B.on ? [[96, 70], [66, 78]] : [[70, -220], [-20, -214]]; }
    if (B.m === 'charge') return [[132, -92], [112, -70]]; if (B.m === 'roar') return [[126, -180 + w * 2], [-86, -176 - w * 2]]; if (B.m === 'shove') return [[118, -104], [112, -84]]; if (B.m === 'out') return [[62, 44 + w], [26, 48 - w]]; if (B.m === 'open') return [[70, 24 + w * 2], [24, 34 - w * 2]];
    if (B.m === 'throw' && B.wind > 0) return [[70 - 20 * e, -60 - 170 * e], [30 - 40 * e, -50 - 180 * e]]; if (B.swing > 0) return [[140, -110], [120, -90]]; if (st.s1 > 1 && st.s1 < 1.8) return [[150, -70], [46, -30]]; const s = B.f[0].t >= 0 ? 12 : -8; return [[80 + s, -50 + w], [48 - s, -26 - w]];
  },
  rival(st, B, t) {
    if (B.hidden || B.y < -900) return; const z = 1.1, hy = -(this.legH(B) - B.sq) / z, off = B.ph === 3, hot = B.hurtT > 0, R = Quill.raw(ctx), lean = (B.lean || 0) + (B.m === 'charge' ? 0.26 : B.m === 'wind' && B.atk === 'charge' ? 0.18 : B.m === 'open' ? -0.1 + Math.sin(t * 6) * 0.05 : B.m === 'roar' ? -0.14 : 0) - (hot ? 0.16 * B.hurtT * 2 : 0);
    const H0 = this.bruteHands(st, B, t); B.ha = B.ha || H0.map(q => q.slice()); const dt = clamp(t - (B.dc || t), 0, 0.05), k = 1 - Math.exp(-dt * 26); B.dc = t; H0.forEach((q, i) => { B.ha[i][0] += (q[0] - B.ha[i][0]) * k; B.ha[i][1] += (q[1] - B.ha[i][1]) * k; });
    ctx.save(); ctx.translate(B.x, B.y); if (B.a) { ctx.translate(0, -160); ctx.rotate(B.a); ctx.translate(0, 160); } ctx.scale(-z, z); const S1 = [-44 + lean * 90, hy - 108], S0 = [56 + lean * 90, hy - 110], P = i => [B.ha[i][0] + lean * 60, hy + B.ha[i][1]], shove = B.m === 'shove', fa = i => ({ a: shove ? 0 : B.m === 'hit' && B.atk === 'sweep' && i ? 0.5 : B.m === 'throw' && B.wind > 0.3 || B.m === 'wind' && B.atk === 'throw' && B.wind > 0.3 ? -1.5 : undefined, palm: shove || B.m === 'throw' && B.wind > 0.2 || B.m === 'wind' && B.atk === 'throw', big: B.m === 'wind' && i && B.atk !== 'throw' ? 1 + B.wind * 0.3 : B.m === 'hit' && i ? 1.3 : 1.05 });
    let q = P(0); this.limbArm(1, true, S0[0], S0[1], q[0], q[1], fa(0)); ctx.save(); ctx.translate(0, hy); ctx.rotate(lean); if (B.m === 'charge' || B.m === 'wind' && B.atk === 'charge') for (const [x, h] of [[-104, 186], [-86, 200], [-68, 178]]) IRW.flame(x, -h + 4, 20, 56, t, 1, x); blitSprite(this.part('pack', 1, 0, 94, 246, 126, 228, c => P27.mkPack(c, 1)), 0, 0); ctx.restore();
    const f0 = this.footAt(B, 0, -1, z), f1 = this.footAt(B, 1, -1, z); this.limbLeg(1, true, 22, hy + 8, f1.x, f1.y, f1.r, t); this.limbLeg(1, false, -14, hy + 8, f0.x, f0.y, f0.r, t);
    ctx.save(); ctx.translate(0, hy); ctx.rotate(lean); blitSprite(this.part('hips', 1, 0, 124, 64, 60, 24, c => P27.mkHips(c, 1)), 0, 0); if (!(st.fin && st.fin.star)) this.put(this.sp('pilot', 54, 74, 27, 60, c => P27.mkPilot(c), 1.7), 2, -128 + Math.sin(t * 7) * 1.5, Math.sin(t * 5) * 0.08, -1, 1); blitSprite(this.part('horns' + (off ? 1 : 0), 1, 0, 176, 96, 82, 210, c => P27.mkHorns(c, off ? 1 : 0)), 0, 0); blitSprite(this.part('torso', 1, 0, 204, 164, 94, 144, c => P27.mkTorso(c, 1)), 0, 0);
    // the coals behind its visor, the stolen core, and what the fight has done to it
    const low = B.m === 'open' || B.m === 'out', bl = off && Math.sin(t * 23) > 0.7; if (!bl) { this.halo(52, -90, 52, hot ? '#fff0d0' : '#f08a44', low ? 0.25 : 0.5); R.fillStyle = hot ? '#fff4d8' : low ? '#d99a56' : '#f6b25c'; R.beginPath(); if (low) { R.moveTo(18, -94); R.lineTo(80, -86); R.lineTo(80, -83); R.lineTo(18, -90); } else { R.moveTo(14, -104); R.lineTo(82, -88); R.lineTo(84, -81); R.lineTo(24, -84); } R.fill(); R.fillStyle = hot ? '#fffdf0' : '#fff0c4'; R.beginPath(); R.ellipse(52 + Math.sin(t * 1.7) * 8, -88, 6, 3.4, 0.2, 0, 6.3); R.fill(); } if (B.core) { this.halo(-14, -72, 26, '#f4f6e4', 0.7 + 0.2 * Math.sin(t * 6)); R.fillStyle = '#fbfbee'; R.beginPath(); R.arc(-14, -72, 7.4, 0, 6.3); R.fill(); }
    if (B.ph > 1) blitSprite(this.sp('hurt' + (off ? 1 : 0), 110, 130, 60, 134, c => { const L = [[-50, -100, -36, -88, -44, -72, -28, -56]]; if (off) L.push([40, -128, 30, -114, 44, -104], [-20, -20, 0, -28, 10, -14, 26, -20]); Quill.lines(c, L, 3.4, '#1a1014', { a: 0, b: 0.6, wob: 0.5 }); Quill.lines(c, L.map(l => l.map((v, i) => v + (i % 2 ? -1 : 2.4))), 1, 'rgba(255,226,190,0.55)', { a: 0, b: 0.3, wob: 0.4 }); }, 1.5), 0, 0); ctx.restore();
    q = P(1); if (B.m === 'wind' && ['hook', 'sweep'].includes(B.atk)) this.halo(q[0], q[1], 48 + B.wind * 26, '#f08a54', 0.75 * B.wind); this.limbArm(1, false, S1[0], S1[1], q[0], q[1], fa(1)); ctx.restore();
    // the smear behind a swinging fist
    const wx = B.x - z * (q[0] + 10), wy = B.y + z * q[1]; B.tr = B.tr || []; if (B.m === 'hit' && B.atk !== 'slam' && B.mt < 0.24) B.tr.push([wx, wy, t]); B.tr = B.tr.filter(p => t - p[2] < 0.13 && t >= p[2]); if (B.tr.length > 1) for (let i = 1; i < B.tr.length; i++) { const a = i / B.tr.length; R.strokeStyle = `rgba(240,214,178,${0.42 * a})`; R.lineWidth = 56 * a; R.lineCap = 'round'; R.beginPath(); R.moveTo(B.tr[i - 1][0], B.tr[i - 1][1]); R.lineTo(B.tr[i][0], B.tr[i][1]); R.stroke(); }
    if (B.core) Lumen.lamp(B.x + 14, B.y + hy * z - 80, 130, '#f0f6e8', 0.4); Lumen.lamp(B.x - 60, B.y + hy * z - 96, 130, '#ffb878', 0.45);
    if (B.m === 'throw' && B.wind > 0.15 || B.m === 'wind' && B.atk === 'throw' && B.wind > 0.15) { const nx = { kind: (B.m === 'throw' ? st.throws : B.ai) % 2 ? 'tank' : 'box', x: B.x - 10 * z, y: B.y + hy * z - 40 - 215 * B.wind * B.wind * z, a: 0, k: 0, back: true }; this.shot(st, nx, t); }
    if (B.ring) { const [x, y] = this.spotAt(B, B.ring.k), k2 = B.ring.k === 'kick' ? 0 : 1, s = Math.min(1, B.ring.t * 6) * (1.2 + 0.08 * Math.sin(t * 12)); this.put(this.target(k2), x, y, 0, s); this.glowRing(x, y, 52, k2 ? this.PUNCH : this.KICK, t * 1.8); Lumen.lamp(x, y, 170, k2 ? '#a8c8e8' : '#f6b27a', 0.7); }
    if (B.m === 'open' && !B.ring) for (let i = 0; i < 4; i++) { const a = t * 4 + i * 1.571; this.star(B.x - 10 + Math.cos(a) * 64, B.y + hy * z - 220 + Math.sin(a) * 16, 10, '#e8c06a'); }
  },
  star(x, y, r, col) { this.put(this.sp('star' + col, 56, 56, 28, 28, c => IRW.skin(c, Quill.path(g => { for (let i = 0; i < 10; i++) { const a = -1.571 + i * 0.6283, q = i % 2 ? 10 : 23; g.lineTo(Math.cos(a) * q, Math.sin(a) * q); } g.closePath(); }), col, { wear: 0, shade: col === '#ffffff' ? 0 : 1 })), x, y, 0, r / 23); },
  /* ---------- the picture ---------- */
  shade(x, y, w, a) { const c = Quill.raw(ctx); c.fillStyle = `rgba(28,20,34,${a})`; c.beginPath(); c.ellipse(x, y + 5, w, w * 0.11, 0, 0, 6.3); c.fill(); },
  // a sign of the works: an enamel plate on two iron legs
  signPic(s) { const w = s.w; return this.sp('sg' + s.text, w + 24, 122, w / 2 + 12, 112, q => { for (const k of [-1, 1]) { IRW.skin(q, IRW.box(k * w * 0.32 - 4, -60, 8, 62, 1), IRW.GUN, { vol: 'x', seed: 3 }); IRW.skin(q, IRW.box(k * w * 0.32 - 11, -5, 22, 7, 1), IRW.GUN, { vol: 'y', shade: 0 }); } IRW.board(q, 0, -76, w, 46, s.text, { seed: w % 7 }); }); },
  // the wave of dust that runs over the floor when BRUTE comes down
  slamPic() { return this.sp('slam', 134, 92, 86, 80, c => { // a roller of dust, billow on billow, that curls over at its head
    const N = [[-66, -5, 9], [-52, -10, 13], [-36, -16, 17], [-18, -24, 20], [14, -10, 15], [-4, -14, 20], [0, -40, 19], [14, -54, 15], [27, -52, 10], [32, -41, 6]], blob = (x, y, r) => { c.beginPath(); for (let a = 0; a <= 6.4; a += 0.35) { const q = r * (1 + 0.05 * Math.sin(a * 3 + x)); c.lineTo(x + Math.cos(a) * q, Math.min(5, y + Math.sin(a) * q)); } c.closePath(); };
    c.fillStyle = IRW.ink('#8a7458'); for (const [x, y, r] of N) { blob(x, y, r + 1.7); c.fill(); }
    for (const [x, y, r] of N) { const g = c.createRadialGradient(x - r * 0.3, y - r * 0.5, r * 0.1, x, y, r * 1.15); g.addColorStop(0, IRW.T('#efe0c0')); g.addColorStop(0.55, IRW.T('#cdb48c')); g.addColorStop(1, IRW.T('#947a5a')); blob(x, y, r); c.fillStyle = g; c.fill(); }
    Quill.lines(c, N.slice(1, 8).map(([x, y, r], i) => Quill.curve([x - r * 0.7, y - r * 0.1, x - r * 0.1, y - r * 0.75, x + r * 0.6, y - r * 0.3])), 1.3, rgbaOf(IRW.ink('#8a7458'), 0.6), { wob: 0.5 });
    for (const [x, y, r] of [[36, -60, 3], [40, -28, 2.4], [30, -12, 3.2], [-40, -36, 2.4], [-20, -50, 2]]) IRW.skin(c, IRW.box(x - r, y - r, r * 2, r * 2, 1), '#6d6258', { shade: 0, wear: 0 });
  }); },
  draw() {
    const st = G.mst, c = st.c, V = Cam.view(), t = G.clock, M = st.M, B = st.B, R = Quill.raw(ctx), on = (x, r) => x > V.x - r && x < V.x + V.w + r; this.ground(st);
    for (const s of c.signs) if (on(s.x, 200)) blitSprite(this.signPic(s), s.x, s.y);
    if (M.m !== 'lift' && (M.on || M.y > -1e5)) { const f = this.floorAt(st, M.x, M.y - 10, M.y + 700); if (f) this.shade(M.x, f.y, 104 * (1 - Math.min(0.6, (f.y - M.y) / 800)), 0.36); } if (B && !B.hidden) { const f = this.floorAt(st, B.x, B.y - 10, B.y + 900); if (f) this.shade(B.x, f.y, 112, 0.36); }
    for (const w of st.waves) { const u = w.t / 0.5; R.strokeStyle = `rgba(244,230,198,${0.6 * (1 - u)})`; R.lineWidth = 8 * (1 - u); R.beginPath(); R.ellipse(w.x, w.y + 3, 60 + u * (w.big ? 420 : 170), 9 + u * 10, 0, 0, 6.3); R.stroke(); }
    for (const w of c.W) if (on(w.x, 300)) this.wall(st, w, t); for (const q of c.T) if (on(q.x, 460) && q.kind !== 'toy' && !(q.kind === 'box' && q.st === 1)) this.thing(st, q, t);
    for (const g of c.G) if (on(g.x, 40) && Math.abs(g.y - V.y - V.h / 2) < V.h) { if (g.got) { const u = (st.t - g.got) / 0.3; if (u < 1) { ctx.globalAlpha = 1 - u; this.put(this.bolts(), g.x, g.y - u * 40, 0, 1 + u * 0.6); ctx.globalAlpha = 1; } continue; } const a = t * 2.6 + g.x * 0.01; this.put(this.bolts(), g.x, g.y + Math.sin(t * 3 + g.x * 0.02) * 3, 0, Math.cos(a) * 0.36 + 0.72, 1.08); }
    if (B) this.rival(st, B, t); if (st.fin) this.finaleArt(st, t); if (M.m === 'lift') this.lifters(M, t); this.tandem(st, M, t);
    for (const q of c.T) if (on(q.x, 200) && (q.kind === 'toy' || q.kind === 'box' && q.st === 1)) { ctx.save(); if (q.a && q.kind === 'toy') { ctx.translate(q.x, q.y - 14); ctx.rotate(q.a); ctx.translate(-q.x, -q.y + 14); } if (q.kind === 'box') { ctx.translate(q.x, q.y - 46); ctx.rotate(q.a); ctx.translate(-q.x, -q.y + 46); } this.thing(st, q, t); ctx.restore(); }
    if (B && B.m === 'hit' && B.atk === 'slam' && B.on) { const r = 60 + B.wave * 760, a = clamp(1 - B.wave / 0.75, 0, 1); if (a > 0) for (const s of [-1, 1]) { ctx.globalAlpha = Math.min(1, a * 5); const k = 0.35 + 0.65 * Math.min(1, a * 1.6); this.put(this.slamPic(), B.x + s * r, B.y, 0, s * k, k); ctx.globalAlpha = 1; } } // (it sinks away, it doesn't turn to glass)
    for (const q of st.P) this.shot(st, q, t); for (const b of st.bits) this.bit(st, b);
  },
  // two small flying helpers carry the suit back up on chains after a fall
  helperPic() { return this.sp('helper', 90, 70, 45, 38, c => { IRW.skin(c, IRW.box(-27, -14, 54, 30, 9), '#b98d42', { vol: 'x', seed: 4 }); IRW.skin(c, IRW.box(-7, -24, 14, 12, 2), IRW.GUN, { vol: 'x' }); IRW.skin(c, IRW.box(-16, -9, 32, 14, 6), '#231d20', { shade: 0, wear: 0 }); for (const x of [-7, 7]) { c.fillStyle = '#f8e2ac'; c.beginPath(); c.arc(x, -2, 3.6, 0, 6.3); c.fill(); } IRW.rivets(c, -20, 11, 20, 11, 5, '#d8b868', 1.6); IRW.skin(c, IRW.box(-6, 14, 12, 10, 2), IRW.GUN, {}); }); },
  // one crane drone with a load on two chains
  flown(x, y, x0, x1, y1, t) { const c = Quill.raw(ctx), r = Math.cos(t * 40) * 44; IRW.links(x - 8, y + 22, x0, y1, 0.6); IRW.links(x + 8, y + 22, x1, y1, 0.6); blitSprite(this.helperPic(), x, y); c.fillStyle = 'rgba(226,222,210,0.3)'; c.beginPath(); c.ellipse(x, y - 25, 44, 6, 0, 0, 6.3); c.fill(); c.lineCap = 'round'; for (const [w, k] of [[4.6, 'rgba(46,40,44,0.75)'], [2.2, 'rgba(226,220,204,0.9)']]) { c.strokeStyle = k; c.lineWidth = w; c.beginPath(); c.moveTo(x - r, y - 25); c.lineTo(x + r, y - 25); c.stroke(); } },
  lifters(M, t) { const c = Quill.raw(ctx); for (const s of [-1, 1]) { const x = M.x + s * 74, y = M.y - 380 + Math.sin(t * 6 + s) * 5, r = Math.cos(t * 40 + s) * 44; IRW.links(x, y + 22, M.x + s * 30, M.y - 250, 0.6); blitSprite(this.helperPic(), x, y); c.fillStyle = 'rgba(226,222,210,0.3)'; c.beginPath(); c.ellipse(x, y - 25, 44, 6, 0, 0, 6.3); c.fill(); c.lineCap = 'round'; for (const [w, k] of [[4.6, 'rgba(46,40,44,0.75)'], [2.2, 'rgba(226,220,204,0.9)']]) { c.strokeStyle = k; c.lineWidth = w; c.beginPath(); c.moveTo(x - r, y - 25); c.lineTo(x + r, y - 25); c.stroke(); } } },
  paraPic() { return this.sp('para', 136, 76, 68, 66, c => { for (let i = 0; i < 6; i++) IRW.skin(c, Quill.path(g => { g.moveTo(0, -58); g.quadraticCurveTo(-60 + i * 20, -52, -60 + i * 20, 0); g.quadraticCurveTo(-50 + i * 20, -9, -40 + i * 20, 0); g.quadraticCurveTo(-40 + i * 20, -52, 0, -58); g.closePath(); }), i % 2 ? '#e8dcc0' : '#8f4436', { seed: i, wear: 0 }); }); },
  flagPic() { return this.sp('flag', 44, 74, 6, 66, c => { Quill.lines(c, [[0, 4, 0, -60]], 3.6, IRW.ink('#7a5236'), { a: 0, b: 0 }); IRW.skin(c, Quill.path(g => { g.moveTo(0, -60); g.quadraticCurveTo(12, -66, 20, -59); g.quadraticCurveTo(28, -54, 35, -58); g.lineTo(34, -36); g.quadraticCurveTo(26, -32, 18, -38); g.quadraticCurveTo(10, -43, 0, -38); g.closePath(); }), '#f0e8d4', { wear: 0, seed: 3 }); }, 1.7); },
  finaleArt(st, t) {
    const f = st.fin; if (f.star) { const u = f.star.t; if (u < 0.7) { const s = Math.sin(Math.min(1, u / 0.7) * 3.1416); this.halo(f.star.x, f.star.y, 70, '#fff8e0', 0.7 * s); ctx.save(); ctx.translate(f.star.x, f.star.y); ctx.rotate(u * 5); this.star(0, 0, 40 * s, '#ffffff'); ctx.restore(); } } if (!f.chute) return;
    const { x, y } = f.chute, land = y > MECH.A - 8, s = land ? 0 : Math.sin(f.chute.t * 2) * 0.16, c = Quill.raw(ctx); ctx.save(); ctx.translate(x, y); ctx.rotate(s); if (!land) { c.strokeStyle = '#3a3034'; c.lineWidth = 1.5; c.beginPath(); for (const k of [-58, -20, 20, 58]) { c.moveTo(0, -42); c.lineTo(k, -120); } c.stroke(); blitSprite(this.paraPic(), 0, -120); } else blitSprite(this.sp('paraflat', 190, 34, 95, 28, q => { IRW.skin(q, Quill.path(g => { g.moveTo(-88, 3); g.quadraticCurveTo(-70, -12, -44, -8); g.quadraticCurveTo(-22, -22, 4, -10); g.quadraticCurveTo(34, -20, 54, -7); g.quadraticCurveTo(76, -8, 88, 3); g.closePath(); }), '#8f4436', { seed: 4, wear: 0 }); IRW.skin(q, IRW.poly([[-44, -8], [-22, -14], [-10, 3], [-46, 3]]), '#e8dcc0', { seed: 5, wear: 0 }); IRW.skin(q, IRW.poly([[22, -13], [42, -12], [50, 3], [18, 3]]), '#e8dcc0', { seed: 6, wear: 0 }); }), 34, 0); this.put(this.sp('pilotw', 54, 74, 27, 60, q => P27.mkPilot(q, 1), 1.7), 0, 0, 0, 1.3); this.put(this.flagPic(), 17, -16, Math.sin(t * 8) * 0.35, 0.8); ctx.restore();
  },
  drawTop() {
    const st = G.mst, V = Cam.view(), t = G.clock, K = MECH; if (st.fin && st.fin.core) this.core(st.fin.core.x, st.fin.core.y, t, 1.4);
    // the glass roof of the reactor hall, with the hole where they came in
    if (V.x + V.w > 12500 && V.y < K.R + 200) { const x0 = 13290; blitSprite(this.sp('skyl', 1340, 92, 4, 42, q => { for (let i = 0; i < 16; i++) { const P = IRW.poly([[8 + i * 83, -13], [48 + i * 83, -38], [88 + i * 83, -13]]); IRW.glass(q, P, { a: 0.5 }); Quill.ink(q, P, 3.4, IRW.ink(IRW.VERD), {}); Quill.ink(q, P, 1.4, IRW.T('#8fa79a'), {}); } IRW.girder(q, -4, 18, 1334, 18, 32, '#5a7068', 5); IRW.skin(q, IRW.box(0, -14, 1332, 14, 1), '#7f9488', { vol: 'y', seed: 3 }); }), x0, K.R + 14); const jag = this.sp('jag', 90, 90, 64, 30, q => { IRW.skin(q, IRW.poly([[2, -14], [-34, -4], [-12, 6], [-48, 22], [-8, 24], [2, 34]]), '#6f8478', { seed: 4, wear: 1 }); Quill.lines(q, [[-2, 0, -30, -2], [-2, 14, -40, 20]], 2, IRW.ink('#6f8478'), {}); }); blitSprite(jag, x0, K.R + 14); this.put(jag, 12846, K.R + 14, 0, -1, 1); }
    if (st.part >= 4 && V.x < 12900 && V.x + V.w > 12560 && V.y + V.h > K.R + 60) { ctx.save(); ctx.beginPath(); ctx.rect(12578, K.R + 40, 262, K.A - K.R + 260); ctx.clip(); for (let i = 0; i < 2; i++) this.put(this.sp('side', 262, 602, 1, 1, q => P27.mkSide(q)), 12840, K.R + 40 + i * 600, 0, -1, 1); ctx.restore(); } if (V.x + V.w > 14340 && V.y + V.h > K.R + 60) for (let i = 0; i < 2; i++) blitSprite(this.sp('side', 262, 602, 1, 1, q => P27.mkSide(q)), 14360, K.R + 48 + i * 600);
    // the feet of the container frame stand in front of the suit
    for (const q of st.c.T) if (q.kind === 'beam' && q.x > V.x - 400 && q.x < V.x + V.w + 100) for (const x of [0, 236]) this.put(this.sp('leg2', 60, 40, 30, 32, c => { IRW.plate(c, -23, -22, 46, 23, IRW.GUN, { rv: 13, seed: 4 }); IRW.stripes(c, -21, -8, 42, 7, 9); }), q.x + x + 14, q.y);
    // alarm: two red lamps turn and sweep over the hall
    if (st.look === 'hangar' && st.dark) for (const x of [2300, 3000]) { const a = t * 3 + x, k = Math.max(0, Math.cos(a)); Lumen.lamp(x - 160 + Math.sin(a) * 300, K.F - 330, 330, '#e86a4c', 0.3 + 0.45 * k); }
    if (st.flash > 0) { st.flash = Math.max(0, st.flash - 0.03); }
  },

  hud() {
    const st = G.mst, M = st.M, ask = (id, what, say) => HUD.prompt(id, what, say, { at: id ? [M.x + 6, M.y - (M.duck > 0.5 ? MECH.HD : MECH.H) - 14] : [M.x - 150, M.y - 36] }), c = st.c, told = st.told, B = st.B, once = (k, f, n = 260) => { if ((told[k] || 0) < n || st.t - st.newT > 7) { told[k] = (told[k] || 0) + 1; f(); } }; // (hints come back when they get no further)
    HUD.count(0, () => blitSprite(IRW.sp('mkhudBolt', 22, 22, 11, 11, q => P27.mkBolt(q, 8.4), 3), 0, 0), st.n.bolt, c.bolts); if (st.fight && B && B.hp > 0 && !st.fin) this.lifeBar(B);
    if (G.mode !== 'play' || st.fin) return; if (B && B.m === 'shove' && B.told) { ask(0, 'right', 'Push!'); ask(1, 'act', 'Again and again!'); return; } if (B && B.m === 'out') { ask(0, 'act', 'Together!'); ask(1, 'act', 'Together!'); return; }
    if (M.m === 'hang') { if (M.ht > 0.4 && !M.hold0.top) once('leap', () => ask(0, 'jump', 'Leap!')); if (M.hold0.top) once('hatch', () => ask(1, 'act', 'Punch it open!')); return; } if (M.m === 'zip') { once('tuck', () => ask(0, 'jump', 'Tuck up!'), 400); return; } if (M.m !== 'go') return;
    if (!M.on && this.reachable(st, M) && !st.sun) { once('grab', () => ask(1, 'act', 'Grab!'), 240); return; } if (M.on && !st.sun && M.x > c.shaft.x0 + 200 && M.x < c.shaft.x1) once('up', () => ask(0, 'jump', 'Jump up!'), 300); if (M.x > 9360 && M.x < 9560 && !c.zip.used && c.zip.x) { once('zip0', () => ask(0, 'jump', 'Jump up!'), 500); once('zip1', () => ask(1, 'act', 'Grab it!'), 500); }
    // (a leg reaches 250 px, an arm 290: whoever does as the hint says must hit)
    for (const w of c.W) if (!w.done && !w.open && !w.shut && w.x > M.x && w.x - M.x < 285) for (const r of w.rings) if (r.n < r.hp) { if (r.k === 'kick' && w.x - M.x < 245) once('kick', () => ask(0, 'act', 'Kick!')); else if (r.k !== 'ball' && r.k !== 'sky' && r.k !== 'kick') once('punch', () => ask(1, 'act', 'Punch!')); if (r.k === 'high') once('high', () => ask(1, 'jump', 'Aim high!'), 200); }
    for (const t of c.T) if (Math.abs(t.x - M.x) < 420) { if (t.kind === 'box' && !t.st && t.x > M.x && t.x - M.x < 260) once('box', () => { ask(0, 'act', 'Kick!'); ask(1, 'act', 'Punch!'); }, 160); if (t.kind === 'beam' && M.x > t.x - 330 && M.x < t.x + t.w) once('low', () => ask(0, 'down', 'Crouch!'), 300); if (t.kind === 'ball' && !t.to.done && t.x - M.x < 300 && t.x > M.x - 80) once('ball', () => ask(1, 'act', 'Punch the ball!'), 400); } if (c.T.some(t => t.kind === 'far' && !t.st && t.x > M.x && t.x - M.x < 800)) { if (M.chA && M.chA.ch > 0.7) ask(1, 'act', 'Let go!'); else once('far', () => ask(1, 'act', 'Hold, then let go!'), 700); } if (M.on && !st.fight && M.duck < 0.5 && this.gapAhead(st, M)) once('gap', () => ask(0, 'jump', 'Jump!'), 200 + st.n.fall * 60); if (st.P.some(q => q.roll && q.x > M.x && q.x - M.x < 292 + Math.max(0, M.vx) * 0.25)) once('drum', () => ask(0, 'act', 'Kick it!'), 200); if (st.P.some(q => !q.roll && !q.drop && !q.back && Math.abs(q.x - M.x) < 520)) once('bat', () => ask(1, 'act', 'Punch it back!'), 260);
    if (st.fight && B) { if (B.m === 'wind' && B.atk === 'hook') once('duck', () => ask(0, 'down', 'Duck!'), 220); if (B.m === 'wind' && B.atk === 'sweep' && B.wind > 0.4) once('hopp', () => ask(0, 'jump', 'Jump!'), 160); if (B.m === 'charge' || B.m === 'wind' && B.atk === 'charge' && B.wind > 0.93) once('stop', () => ask(1, 'act', 'Punch to stop it!'), 300);
      // (out from under a leap: the way with room, and the same way until it lands; then over the wave)
      if (B.atk === 'slam' && (B.m === 'wind' || B.m === 'hit')) { if (B.m === 'wind' && B.mt < 0.1 || !B.flee) B.flee = M.x - st.lock[0] < 420 ? 'right' : 'left'; if (B.m === 'wind' || !B.on && B.vy < 330) once('flee', () => ask(0, B.flee, 'Get away!'), 400); else if (!B.on || B.wave < 0.35) once('wave', () => ask(0, 'jump', 'Jump!'), 300); }
      if (B.ring) { const kick = B.ring.k === 'kick'; if (this.spotAt(B, B.ring.k)[0] - M.x > (kick ? 235 : 280)) ask(0, 'right', 'Closer!'); else if (kick) once('rk', () => ask(0, 'act', 'Kick the ring!')); else once('rp', () => ask(1, 'act', 'Punch the ring!')); } }
  },
  // a hole to jump over just ahead, not one that waits for a bridge. `far` = how near its edge has to be; without it: near enough for a jump
  // to reach the other side (the hint says "Jump!" then, and not sooner). Over a hole a jump is always a whole one, however short the press
  gapAhead(st, M, far) { const e = M.on.x1, d = e - M.x; if (d > (far || 170)) return false; const next = st.c.S.find(s => s.x0 > e + 30 && s.x0 < e + 330 && Math.abs(s.y - M.y) < 160 && s.kind !== 'bridge' && s.kind !== 'ledge'); return !!next && (!!far || next.x0 - M.x < 335) && !this.floorAt(st, e + 24, M.y - 130, M.y + 60, 4); },
  // the shutter of the hangar, whole or with the hole BRUTE leaves in it
  shutterPic(hole) { return this.sp('shutter' + (hole ? 1 : 0), 74, 560, 36, 556, q => { for (let y = -550, i = 0; y < 0; y += 22, i++) { if (hole && y > -400) break; IRW.skin(q, IRW.box(-20, y, 40, 22, 2), '#7d8987', { vol: 'y', seed: i % 5, wear: 0.6 }); } if (hole) for (const [x, l, b] of [[-20, 38, -9], [-7, 66, 5], [8, 30, 12]]) IRW.skin(q, IRW.poly([[x, -396], [x + 14, -396], [x + 12 + b, -396 + l], [x + 3 + b, -390 + l * 0.8]]), '#6f7a78', { seed: l, wear: 1 }); }); },
  // BRUTE's armour: ten plates under its face
  lifeBar(B) {
    const x = W / 2, y = 34; blitSprite(IRW.sp('mkbar', 320, 46, 160, 23, c => { IRW.skin(c, IRW.box(-152, -18, 304, 36, 5), '#3f3a3c', { seed: 4, wear: 0.5 }); IRW.rivets(c, -145, -12, -145, 12, 2, IRW.BRASS, 1.8); IRW.rivets(c, 145, -12, 145, 12, 2, IRW.BRASS, 1.8); c.save(); c.translate(-126, 12); c.scale(0.62, 0.62); P27.mkPilot(c); c.restore(); }, 2), x, y);
    for (let i = 0; i < 10; i++) { const on = i < B.hp ? (B.hurtT > 0 && i === B.hp - 1 ? 2 : 1) : 0; blitSprite(IRW.sp('mkhp' + on, 30, 22, 2, 11, c => { const P = IRW.poly([[4, -8], [23, -8], [19, 8], [0, 8]]); if (!on) { Quill.fill(c, P, '#29252a'); Quill.ink(c, P, 1.2, '#17141a', {}); } else { IRW.skin(c, P, on === 2 ? '#f3dcae' : '#a03f30', { vol: 'y', wear: on === 1 ? 0.4 : 0, seed: 3 }); if (on === 1) IRW.rivet(c, 11.5, 0, 1.8, '#d08a6a'); } }, 2), x - 104 + i * 24.4, y); }
  },
};

Object.assign(Sfx.extra, {
  mkWake() { this.tone(60, 0.5, 'sawtooth', 0.12, 120); this.noise(0.5, { f: 300, to: 1200, vol: 0.12 }); this.tone(440, 0.12, 'square', 0.05, 660, 0.5); this.tone(660, 0.16, 'square', 0.05, 880, 0.64); },
  mkJump() { this.noise(0.26, { f: 500, to: 1600, vol: 0.14 }); this.tone(90, 0.28, 'sawtooth', 0.1, 210); },
  mkSwing(k = 1) { this.noise(0.16, { f: 700 * k, to: 240, vol: 0.12 }); this.tone(170 * k, 0.12, 'triangle', 0.08, 90); },
  mkStep(k = 1) { this.tone(70, 0.13, 'sine', 0.26 * k, 38); this.noise(0.07, { f: 260, to: 90, vol: 0.11 * k }); this.tone(900, 0.025, 'square', 0.014 * k, 500, 0.02); },
  mkLand(k = 1) { this.tone(74, 0.34, 'sine', 0.4 * k, 30); this.noise(0.26, { f: 420, to: 70, vol: 0.24 * k }); this.tone(320, 0.07, 'square', 0.03 * k, 140, 0.02); },
  mkClonk() { this.tone(210, 0.26, 'square', 0.1, 120); this.tone(317, 0.3, 'triangle', 0.14, 260); this.noise(0.09, { f: 1800, to: 600, vol: 0.14 }); },
  mkWhoops() { this.tone(520, 0.5, 'triangle', 0.13, 110); },
  mkTin(k = 1) { this.tone(880, 0.09, 'triangle', 0.09 * k, 640); this.tone(1330, 0.07, 'sine', 0.06 * k, 1200); this.noise(0.04, { f: 3000, to: 1500, vol: 0.07 * k }); },
  mkBolt(k = 1) { this.tone(1180 * k, 0.07, 'sine', 0.09, 1500 * k); this.tone(1770 * k, 0.1, 'sine', 0.05, 1900 * k, 0.04); },
  mkCharge() { this.tone(140, 0.45, 'sawtooth', 0.06, 520); this.noise(0.4, { f: 400, to: 1800, vol: 0.06 }); },
  mkDock() { this.tone(300, 0.06, 'square', 0.07, 180); this.noise(0.05, { f: 1600, to: 700, vol: 0.1 }); this.tone(120, 0.1, 'sine', 0.16, 70, 0.03); },
  mkRocket() { this.noise(0.5, { f: 1600, to: 300, vol: 0.22 }); this.tone(160, 0.4, 'sawtooth', 0.11, 60); },
  mkHit() { this.tone(150, 0.2, 'sine', 0.32, 50); this.noise(0.12, { f: 1500, to: 300, vol: 0.2 }); this.tone(540, 0.2, 'triangle', 0.09, 420); },
  mkBridge() { for (let i = 0; i < 5; i++) this.tone(240 + (i % 2) * 60, 0.05, 'square', 0.04, 180, i * 0.09); this.tone(90, 0.6, 'sawtooth', 0.07, 60); },
  mkGong() { for (const [f, v] of [[131, 0.24], [197, 0.13], [331, 0.08], [523, 0.04]]) this.tone(f, 0.9, 'sine', v, f * 0.98); this.noise(0.06, { f: 1800, to: 500, vol: 0.14 }); },
  mkBat() { this.tone(260, 0.12, 'square', 0.1, 520); this.noise(0.14, { f: 2200, to: 500, vol: 0.2 }); this.tone(780, 0.22, 'triangle', 0.09, 1040, 0.05); },
  mkSmash(k = 1) { this.noise(0.55, { f: 1300, to: 90, vol: 0.32 * k }); this.tone(100, 0.42, 'sine', 0.36 * k, 32); for (let i = 0; i < 5; i++) this.tone(400 + (i * 270) % 900, 0.07, 'triangle', 0.045 * k, 300, 0.06 + i * 0.05); },
  mkCrash() { this.noise(0.3, { f: 900, to: 140, vol: 0.24 }); this.tone(130, 0.24, 'square', 0.09, 60); this.tone(610, 0.12, 'triangle', 0.06, 400, 0.05); },
  mkZap() { this.tone(1200, 0.16, 'sawtooth', 0.07, 180); this.noise(0.12, { f: 3200, to: 800, vol: 0.13 }); },
  mkCrack() { this.noise(0.08, { f: 2400, to: 900, vol: 0.16 }); this.noise(0.07, { f: 1700, to: 500, vol: 0.13 }, 0.12); },
  mkCrumble() { this.noise(0.7, { f: 600, to: 80, vol: 0.24 }); this.tone(70, 0.4, 'sine', 0.16, 34); },
  mkRoll() { this.tone(58, 0.7, 'triangle', 0.16, 72); this.noise(0.6, { f: 240, to: 180, vol: 0.12 }); },
  mkPop() { this.noise(0.2, { f: 1400, to: 200, vol: 0.2 }); this.tone(190, 0.16, 'square', 0.08, 60); },
  mkBeep() { this.tone(980, 0.07, 'square', 0.05, 980); this.tone(1240, 0.09, 'square', 0.05, 1240, 0.12); },
  mkDive() { this.tone(900, 0.4, 'sawtooth', 0.06, 320); },
  mkGrab() { this.tone(180, 0.09, 'square', 0.1, 120); this.noise(0.06, { f: 1900, to: 900, vol: 0.15 }); this.tone(660, 0.12, 'triangle', 0.09, 880, 0.04); },
  mkWhistle() { this.tone(1500, 0.6, 'sine', 0.06, 620); },
  mkAlarm() { for (let i = 0; i < 4; i++) { this.tone(620, 0.16, 'square', 0.05, 620, i * 0.36); this.tone(470, 0.16, 'square', 0.05, 470, 0.18 + i * 0.36); } },
  mkSteal() { this.tone(880, 0.5, 'sine', 0.1, 220); this.tone(1320, 0.4, 'triangle', 0.06, 260); this.tone(70, 0.5, 'sawtooth', 0.09, 50, 0.1); },
  mkGate() { this.tone(80, 0.34, 'sine', 0.36, 34); this.noise(0.3, { f: 700, to: 90, vol: 0.26 }); this.tone(260, 0.3, 'triangle', 0.07, 200); },
  mkThrow() { this.noise(0.3, { f: 400, to: 1300, vol: 0.16 }); this.tone(100, 0.24, 'sawtooth', 0.09, 190); },
  mkRoar() { this.tone(95, 0.9, 'sawtooth', 0.17, 48); this.tone(143, 0.8, 'square', 0.08, 70); this.noise(0.8, { f: 700, to: 160, vol: 0.2 }); },
  mkWind() { this.tone(110, 0.5, 'sawtooth', 0.07, 260); },
  mkCharge2() { this.tone(80, 0.7, 'sawtooth', 0.13, 300); this.noise(0.6, { f: 300, to: 1500, vol: 0.15 }); },
  mkOpen() { this.tone(880, 0.08, 'triangle', 0.11, 1180); this.tone(1320, 0.12, 'triangle', 0.08, 1560, 0.07); },
  mkBoom() { this.tone(72, 0.9, 'sine', 0.46, 24); this.noise(0.9, { f: 1100, to: 50, vol: 0.36 }); },
  mkStar() { this.tone(2100, 0.3, 'sine', 0.09, 2600); this.tone(3100, 0.24, 'sine', 0.05, 3300, 0.06); },
  mkWin() { [523, 659, 784, 1047, 1319].forEach((f, i) => { this.tone(f, 0.24, 'triangle', 0.13, f, i * 0.1); this.tone(f / 2, 0.24, 'square', 0.04, f / 2, i * 0.1); }); },
  mkCheer() { this.noise(1.6, { f: 900, to: 1500, vol: 0.12 }); this.noise(1.2, { f: 2000, to: 1300, vol: 0.07 }, 0.2); },
});


const MECH_DEF = Object.assign({
  name: 'Mech Suit Duo', world: 26, drawn: true, kind: 'team', mode: 'mechduo', ownStep: true, big: true, recordName: 'Mech Suit Duo 2',
  cam: { zoom: 1, min: 0.5, look: 0, pad: [190, 70], y: 0.5, leash: false }, scenes: ['mkhangar', 'mkyard', 'mkroof', 'mkreactor'], theme: { terrain: 'w27plate', scene: 'mkhangar', sun: 'rgba(255,240,200,0)' },
  jobs: { legs: { title: 'Legs', act: 'kick', legend: '<kbd>A</kbd><kbd>D</kbd> stride <kbd>W</kbd> jump <kbd>S</kbd> crouch' }, arms: { title: 'Arms', act: 'punch', legend: '<kbd>↑</kbd> aim high <kbd>↓</kbd> low <kbd>←</kbd> behind', howTo: ['Hold the button and let go: a rocket fist!'] } }, job: ['legs', 'arms'],
  act: { label: 'punch', labels: ['kick', 'punch'] },
  tip: 'Pip is the legs, Bo is the arms. Orange rings are for a kick, blue rings for a punch!', switches: {}, signs: [],
}, Land.make(MECH.cols, MECH.rows, m => { m.put(13, 117, '1'); m.put(15, 117, '2'); }));
