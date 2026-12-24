/* Pip & Bo - Level 40-1 The Iron Colossus: Part 5 'heart' (The Gear Heart, core 2). */
'use strict';

/* ===== 40-1 Part 5: The Gear Heart (IRON_PHASES.heart) =============================================================
   Inside the chest, scrolling UP. Everything moves on the heart's TICK (once a second): the carriage, the lifts, the
   pendulums, the crushers. Twist: ROUTES. Each level has a signal booth with a three-way lever (top / middle /
   bottom rail: hold the action and press up or down). A RIDER rides the one carriage up a rail network from the dock
   at level k to the dock at level k+1; the network has two JUNCTIONS, and at each one the carriage takes the rail the
   lever at booth k points to when it leaves the junction. Of the three rails out of a junction one goes on, one ends
   in a CRUSHER (it closes on the next tick: a Clang, back to the dock) and one is a DEAD END (the carriage runs back
   to the dock with the rider on it). The two junctions want different rails, so the controller must switch the lever
   between them while the rider is out on the rails (no one can do this leg alone).
   When the rider reaches level k+1 they leapfrog: the rider works the lever at booth k+1 and the old
   controller takes the booth's chain LIFT up (it only runs once the carriage got there) and rides the next leg.
   Legs 1-3 have a PENDULUM over the route (it swings through at `pend.at` past each tick, once the carriage has stopped: jump it). From leg 2 Tick flips
   a master switch now and then: REVERSE (1 s warning, then the carriage runs backwards for 3 ticks).
   THE CORE (level 4): the gear heart on its spindle. One stands on the ESCAPEMENT PEDAL (every 4th tick it bucks:
   jump on that tick or be thrown off), the other unscrews the spindle NUT (hold the action, 3 s, it only turns while
   the pedal is down). The heart drops; both grab it (hold the action beside it) and carry it out: core 2.
   Gold help: the right lever position glows at the next junction and the carriage waits at a junction until the lever
   is right; the pendulums stop; the pedal never bucks.
   Rivets: 8, two along each leg's good route.   Stats (st.stats.heart): crushes, dead ends.   Names: ironHeart*. */
const IRONHEART = {
  lvl: 360, levels: 4, carHW: 46, step: 110, stub: 130, move: 0.4, rows: [-240, -150, -60],
  // per leg: the good rail at junction 1 and 2 (0 top, 1 middle, 2 bottom) and which of the others is the crusher
  legs: [
    { j1: 0, c1: 1, j2: 2, c2: 0 },
    { j1: 2, c1: 0, j2: 0, c2: 1 },
    { j1: 0, c1: 2, j2: 1, c2: 0 },
    { j1: 2, c1: 1, j2: 1, c2: 2 },
  ],
  zone: 34, liftW: 64, liftUp: 180, pend: { L: 110, A: 0.8, r: 14, at: 0.8, over: 18, hop: [0.26, 0.58] }, revEvery: 8, revT: 2,
  core: { pedal: 380, pedalW: 76, nut: 620, heart: 620, need: 3, buck: 4, grab: 90, carry: 0.6 },
};
// leg geometry: k 0..3; dir +1 runs left to right (booth on the left), -1 right to left
function ironHeartLeg(k) {
  const K = IRONHEART, dir = k % 2 === 0 ? 1 : -1, xd = dir > 0 ? 260 : 700, y0 = -K.lvl * k;
  return { k, dir, xd, xe: xd + 440 * dir, y0, j2x: xd + 220 * dir, rows: K.rows.map(r => y0 + r), L: K.legs[k] };
}
// a booth / lift at level k (the side of the dock that leg k starts from); level 4 has no booth
function ironHeartBooth(k) {
  const left = k % 2 === 0;
  return { k, left, lever: left ? 150 : 810, x0: left ? 100 : 760, x1: left ? 200 : 860, lift: left ? 52 : 908, y: -IRONHEART.lvl * k };
}
// straight-line points from a to b at most `step` apart (b included, a not)
function ironHeartSteps(a, b, out) {
  const n = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / IRONHEART.step));
  for (let i = 1; i <= n; i++) out.push({ x: a.x + (b.x - a.x) * i / n, y: a.y + (b.y - a.y) * i / n });
  return out;
}
// where the wall clock of each leg hangs
const ironHeartClockX = [410, 452, 410, 550];
const ironHeartGold = st => ironHasGold(st, 'heart');
// the rail a junction leads to on each lever position: 'ok' | 'crush' | 'dead'
const ironHeartFate = (L, j, r) => (r === (j === 1 ? L.j1 : L.j2) ? 'ok' : r === (j === 1 ? L.c1 : L.c2) ? 'crush' : 'dead');

function ironHeartSetup(st, L) {
  const ph = st.ph, K = IRONHEART;
  ph.first = L.def.first || 0;
  ph.t = 0; ph.tickN = 0; ph.tickT = 0; ph.leg = 0;
  ph.lever = [1, 1, 1, 1];
  ph.aboard = [false, false]; ph.fresh = null;
  const g = ironHeartLeg(0);
  ph.car = { x: g.xd, y: g.y0, fx: g.xd, fy: g.y0, tx: g.xd, ty: g.y0, mt: 1, mode: 'board', ahead: [], hist: [], at: null, end: null, j: 0, wait: 0 };
  ph.carSolid = { x0: 0, y0: 0, x1: 0, y1: 0, one: true, kind: 'car' };
  ph.lifts = [0, 1, 2, 3].map(k => { const b = ironHeartBooth(k); return { k, x: b.lift, y: b.y, base: b.y, st: 'down', solid: { x0: b.lift - K.liftW / 2, x1: b.lift + K.liftW / 2, y0: b.y, y1: b.y + 12, one: true, kind: 'lift' } }; });
  ph.crush = null; ph.rev = 0; ph.revWarn = 0; ph.revNext = K.revEvery;
  ph.core = { st: 'off', prog: 0, carry: 0, t: 0, lift: 0, buckT: 0, heartY: 0 };
  ph.safeX = [0, 0];
  st.cam = { x: 0, y: -470 };
  const bx = [ironHeartBooth(0).lever, g.xd - 40];
  G.players.forEach((p, k) => Object.assign(p, { x: bx[k === ph.first ? 0 : 1] - p.w / 2, y: -p.h, vx: 0, vy: 0, face: 1, grounded: true, alive: true }));
  const rv = [];
  for (let k = 0; k < 4; k++) { const g2 = ironHeartLeg(k); rv.push([g2.xd + 110 * g2.dir, g2.rows[g2.L.j1] - 26], [g2.xd + 330 * g2.dir, g2.rows[g2.L.j2] - 74]); }
  ironRivetsSetup(st, rv);
  const s = ironStats(st); Object.assign(s, { crushes: s.crushes || 0, deads: s.deads || 0 });
  Object.assign(st.tick, { hidden: true });
  ph.room = [0, 960];
  ph.solids = [{ x0: -60, y0: 0, x1: 1020, y1: 90, kind: 'floor' }, { x0: -60, y0: -2400, x1: 0, y1: 90, kind: 'wall' }, { x0: 960, y0: -2400, x1: 1020, y1: 90, kind: 'wall' }];
  for (let k = 1; k <= 4; k++) ph.solids.push({ x0: 0, x1: 960, y0: -K.lvl * k, y1: -K.lvl * k + 14, one: true, kind: 'catwalk' });
  // the booth floors are solid plate (holding the lever down must not drop anyone through the grating)
  for (let k = 1; k <= 3; k++) { const b = ironHeartBooth(k); ph.solids.push({ x0: b.x0 - 10, x1: b.x1 + 10, y0: b.y, y1: b.y + 14, kind: 'boothfloor' }); }
  ph.solids.push(ph.carSolid, ...ph.lifts.map(l => l.solid));
  ph.pedal = { x0: K.core.pedal - K.core.pedalW / 2, x1: K.core.pedal + K.core.pedalW / 2, y0: -K.lvl * 4 - 2, y1: -K.lvl * 4 + 6, kind: 'pedal', up: 0 };
  ph.solids.push(ph.pedal);
}

/* --- the clock --- */
// (on a keyboard up and jump are one key: whoever holds the lever moves it with that key and doesn't hop)
function ironHeartCtl(p, dt) {
  const real = p.input; if (p.inBooth && real.act) { p.input = Object.assign({}, real, { jump: false, up: false }); p.pendingJump = false; }
  try { control(p, dt); } finally { p.input = real; p.dropT = 0; }
}
function ironHeartStep(st, dt) {
  const ph = st.ph, ps = G.players;
  ph.t += dt;
  if (st.idle) { ironCoast(st, dt, ph.solids); ironHeartCamera(st, dt); return; }
  if (ph.core.st === 'lift') { ironHeartCoreLift(st, dt); return; }
  ph.tickT += dt;
  const tick = ph.tickT >= 1;
  if (tick) { ph.tickT -= 1; ph.tickN++; ironHeartTick(st); }
  // the carriage and lifts glide over the first part of each tick
  const c = ph.car, m = Math.min(1, ph.tickT / IRONHEART.move), e = m * m * (3 - 2 * m);
  const ox = c.x, oy = c.y;
  c.x = c.fx + (c.tx - c.fx) * e; c.y = c.fy + (c.ty - c.fy) * e;
  const dx = c.x - ox, dy = c.y - oy;
  for (const l of ph.lifts) { const ly = l.y; l.y = l.fy != null ? l.fy + (l.ty - l.fy) * e : l.y; l.dy = l.y - ly; Object.assign(l.solid, { y0: l.y, y1: l.y + 12, dy: l.dy, dx: 0 }); }
  Object.assign(ph.carSolid, { x0: c.x - IRONHEART.carHW, x1: c.x + IRONHEART.carHW, y0: c.y, y1: c.y + 20, dx: 0, dy: 0 });
  // riders aboard are carried (in the air too) and kept on the deck while it is out on the rails
  for (const p of ps) if (ph.aboard[p.id]) { p.x += dx; p.y += dy; }
  ironHeartLever(st);
  // no dropping through the grating (down is half of working the lever)
  for (const p of ps) ironBody(p, dt, ph.solids, { partner: true, ctl: ironHeartCtl });
  ironHeartAboard(st);
  ironTrack(st);
  ironHeartPendulums(st);
  ironHeartCore(st, dt);
  ironHeartCamera(st, dt);
  ironRivetsStep(st, dt);
}
// what happens on each tick
function ironHeartTick(st) {
  const ph = st.ph, K = IRONHEART, c = ph.car;
  Sfx.play(ph.tickN % 2 ? 'ironheartTick' : 'ironheartTock');
  { const g = ironHeartLeg(Math.min(3, ph.leg)), s = ph.tickN % 2 ? -1 : 1; if (ph.leg < 4) ironWord(st, ph.tickN % 2 ? 'tick' : 'tock', ironHeartClockX[Math.min(3, ph.leg)] + s * 48, g.y0 - 312, 13, { life: 0.7, rise: 5, grow: 0.2, fill: 'cream', key: 'tick' }); }
  // the lifts: step 120 px a tick toward where they are going
  for (const l of ph.lifts) {
    l.fy = l.y; l.ty = l.y;
    const top = l.base - K.lvl;
    const riding = G.players.some(p => p.alive && p.grounded && p.ground === l.solid);
    if (l.st === 'down' && riding && ph.leg > l.k) { l.st = 'up'; Sfx.play('ironheartPlatformRoll'); }
    if (l.st === 'up') { l.ty = Math.max(top, l.y - K.liftUp); if (l.ty === top) l.st = 'top'; }
    else if (l.st === 'top') { if (!riding) { l.wait = (l.wait || 0) + 1; if (l.wait >= 2) { l.st = 'back'; l.wait = 0; } } }
    else if (l.st === 'back') { l.ty = Math.min(l.base, l.y + K.liftUp); if (l.ty === l.base) l.st = 'down'; }
  }
  // Tick's master switch: REVERSE (legs 3 and 4)
  if (c.mode === 'run' && ph.leg >= 2 && !ph.rev) {
    ph.revNext--;
    if (ph.revNext === 1) { ironSay(st, 'REVERSE! HA!', 1.6, { caption: false }); ph.revWarn = 1; Sfx.play('ironheartReverseWhirr'); }
    if (ph.revNext <= 0) { ph.rev = K.revT; ph.revWarn = 0; ph.revNext = K.revEvery + 2; }
  }
  // the crusher closes on the tick after the carriage got to it
  if (ph.crush) { ironHeartCrushNow(st); return; }
  c.fx = c.x; c.fy = c.y; c.tx = c.x; c.ty = c.y;
  if (c.mode === 'board') {
    if (ph.leg >= 4) return;   // it has done its last run
    const both = ph.aboard[0] && ph.aboard[1], who = [0, 1].find(id => ph.aboard[id] && ph.fresh !== id);
    // (with both on board nobody would work the lever: it waits until one steps off)
    if (who != null && !both) { c.mode = 'run'; c.rider = who; c.ahead = ironHeartSteps({ x: c.x, y: c.y }, { x: c.x, y: ironHeartLeg(ph.leg).rows[1] }, []); c.ahead[c.ahead.length - 1].j = 1; c.hist = []; c.jDone = 0; Sfx.play('ironheartPlatformRoll'); }
    return;
  }
  if (c.mode === 'back') {
    // running back to the dock: three stops a tick
    for (let i = 0; i < 3 && c.hist.length; i++) { const q = c.hist.pop(); c.tx = q.x; c.ty = q.y; }
    if (!c.hist.length) { c.mode = 'board'; c.ahead = []; c.at = null; c.jDone = 0; ph.fresh = null; }
    return;
  }
  if (c.mode !== 'run') return;
  if (ph.rev > 0) {
    ph.rev--;
    if (c.hist.length > 1) { c.ahead.unshift({ x: c.x, y: c.y, j: c.at && c.at.j, end: c.at && c.at.end }); const q = c.hist.pop(); c.tx = q.x; c.ty = q.y; c.at = q; }
    return;
  }
  const g = ironHeartLeg(ph.leg);
  // at a junction with nothing built past it: take the rail the lever says
  if (!c.ahead.length && c.at && c.at.j) {
    const r = ph.lever[ph.leg], fate = ironHeartFate(g.L, c.at.j, r);
    if (fate !== 'ok' && ironHeartGold(st)) { c.wait++; return; }   // gold: it waits for the right rail
    Sfx.play('ironheartJunctionClack'); c.jDone = c.at.j;
    if (c.at.j === 1) {
      const a = { x: g.xd, y: g.rows[r] };
      if (r !== 1) ironHeartSteps({ x: c.x, y: c.y }, a, c.ahead);
      ironHeartSteps(a, { x: fate === 'ok' ? g.j2x : g.xd + IRONHEART.stub * g.dir, y: g.rows[r] }, c.ahead);
    } else {
      const a = { x: g.j2x, y: g.rows[r] };
      if (Math.abs(a.y - c.y) > 1) ironHeartSteps({ x: c.x, y: c.y }, a, c.ahead);
      if (fate === 'ok') { ironHeartSteps(a, { x: g.xe, y: g.rows[r] }, c.ahead); ironHeartSteps({ x: g.xe, y: g.rows[r] }, { x: g.xe, y: g.y0 - IRONHEART.lvl }, c.ahead); }
      else ironHeartSteps(a, { x: g.j2x + IRONHEART.stub * g.dir, y: g.rows[r] }, c.ahead);
    }
    const last = c.ahead[c.ahead.length - 1];
    if (fate !== 'ok') last.end = fate;
    else if (c.at.j === 1) last.j = 2;
    else last.end = 'dock';
  }
  if (c.at && c.at.end === 'crush' && !c.ahead.length) { ph.crush = { t: 0 }; return; }
  if (c.at && c.at.end === 'dead' && !c.ahead.length) {
    ironWord(st, 'DEAD END', c.x, c.y - 70, 18, { life: 1.2, rise: 10 }); Sfx.play('ironheartReverseWhirr'); ironStats(st).deads++;
    if (ironMiss(st, 'heart') >= IRON.goldAfter) ironHeartGoldNow(st);   // a wrong rail is a miss (no Clang)
    c.mode = 'back'; return;
  }
  if (c.at && c.at.end === 'dock' && !c.ahead.length) { ironHeartArrive(st); return; }
  const q = c.ahead.shift();
  if (q) { c.hist.push({ x: c.x, y: c.y, j: c.at && c.at.j, end: c.at && c.at.end }); c.tx = q.x; c.ty = q.y; c.at = q; c.wait = 0; }
}
function ironHeartCrushNow(st) {
  const ph = st.ph, c = ph.car;
  ph.crush = null; ph.crushAnim = { x: c.x, y: c.y, t: 0 };
  Sfx.play('ironheartCrusher'); ironStats(st).crushes++;
  if (!reduceMotion) G.shake = Math.max(G.shake, 0.3);
  const g = ironHeartLeg(ph.leg);
  for (const p of G.players) if (ph.aboard[p.id]) {
    ph.aboard[p.id] = false;
    if (ironClang(st, p, { kind: 'crush', word: 'KRUNCH!', to: { x: g.xd - 60 * g.dir, y: g.y0 } }) && ironMiss(st, 'heart') >= IRON.goldAfter) ironHeartGoldNow(st);
  }
  c.mode = 'back'; c.fx = c.x; c.fy = c.y; c.tx = c.x; c.ty = c.y;
}
function ironHeartGoldNow(st) { ironGoldOnce(st, 'heart', 'Gold help! The right rail glows, and the carriage waits for it.'); }
function ironHeartArrive(st) {
  const ph = st.ph, c = ph.car;
  ph.leg++; c.mode = 'board'; c.ahead = []; c.hist = []; c.at = null; ph.fresh = c.rider;
  ironCelebrate(st, 0.4); Sfx.play('ironheartLeverNotch');
  if (ph.leg >= 4) { ph.core.st = 'on'; ironNews(st, 'The gear heart! One on the pedal, one on the nut.'); return; }
  ironNext(st);
  ironNews(st, 'Booth ' + (ph.leg + 1) + ' of 4! ' + NAMES[c.rider] + ' works the lever, ' + NAMES[1 - c.rider] + ' takes the lift up.');
}
/* --- who is aboard --- */
function ironHeartAboard(st) {
  const ph = st.ph, c = ph.car, K = IRONHEART;
  for (const p of G.players) {
    const cx = p.x + p.w / 2, on = Math.abs(cx - c.x) < K.carHW - 4;
    if (!p.alive) { ph.aboard[p.id] = false; continue; }
    if (c.mode === 'board') {
      const now = on && p.grounded && Math.abs(p.y + p.h - c.y) < 3;
      if (!now && p.grounded) ph.aboard[p.id] = false;
      else if (now) ph.aboard[p.id] = true;
    } else if (ph.aboard[p.id]) {
      // out on the rails: kept on the deck
      p.x = clamp(p.x, c.x - K.carHW, c.x + K.carHW - p.w);
      if (p.vy >= 0 && p.y + p.h > c.y - 1 && p.y + p.h < c.y + 40) { p.y = c.y - p.h; p.vy = 0; p.grounded = true; p.ground = ph.carSolid; }
    }
  }
  // after an arrival the carriage doesn't take the same rider on until they have stepped off once, or until the other one
  // has settled at this booth's lever (then the one on board rides again)
  if (ph.fresh != null && c.mode === 'board') {
    const o = G.players[1 - ph.fresh];
    ph.freshT = ph.leg < 4 && o.alive && o.inBooth && ironHeartLevelOf(st, o) === ph.leg ? (ph.freshT || 0) + DT : 0;
    if (!ph.aboard[ph.fresh] || ph.freshT > 1.5) { ph.fresh = null; ph.freshT = 0; }
  }
}
/* --- the levers: hold the action in the booth, up / down picks the rail --- */
function ironHeartLever(st) {
  const ph = st.ph, K = IRONHEART;
  for (const p of G.players) {
    const was = ph['in' + p.id] || {};
    const k = ironHeartLevelOf(st, p), b = k < 4 ? ironHeartBooth(k) : null;
    const inB = b && p.alive && p.grounded && !ph.aboard[p.id] && Math.abs(p.x + p.w / 2 - b.lever) < K.zone && Math.abs(p.y + p.h - b.y) < 4;
    const up = !!(p.input.up || p.input.jump), dn = !!p.input.down;
    if (inB && p.input.act) {
      if (up && !was.up && ph.lever[k] > 0) { ph.lever[k]--; Sfx.play('ironheartLeverNotch'); }
      if (dn && !was.dn && ph.lever[k] < 2) { ph.lever[k]++; Sfx.play('ironheartLeverNotch'); }
    }
    ph['in' + p.id] = { up, dn };
    p.inBooth = !!inB;
  }
}
function ironHeartLevelOf(st, p) {
  const ph = st.ph;
  if (ph.aboard[p.id] && ph.car.mode !== 'board') return ph.leg;
  return clamp(Math.floor((-(p.y + p.h) + 40) / IRONHEART.lvl), 0, 4);
}
/* --- pendulums (legs 2-4) --- */
function ironHeartPend(st, k) {
  const g = ironHeartLeg(k), P = IRONHEART.pend, ph = st.ph;
  const px = g.xd + 330 * g.dir, by = g.rows[g.L.j2] - P.over, py = by - P.L;
  const s = ph.tickN + ph.tickT, a = ironHeartGold(st) ? 0.9 : P.A * Math.sin(Math.PI * (s - P.at));   // through the bottom once the carriage has stopped, with time to see it come
  return { px, py, a, bx: px + Math.sin(a) * P.L, by: py + Math.cos(a) * P.L };
}
function ironHeartPendulums(st) {
  const ph = st.ph, P = IRONHEART.pend;
  if (ironHeartGold(st)) return;
  for (let k = 1; k < 4; k++) {
    if (Math.abs(k - ph.leg) > 0) continue;
    const q = ironHeartPend(st, k);
    for (const p of G.players) {
      if (!p.alive || st.safe[p.id] > 0) continue;
      const nx = clamp(q.bx, p.x, p.x + p.w), ny = clamp(q.by, p.y, p.y + p.h);
      if (Math.hypot(q.bx - nx, q.by - ny) < P.r) {
        const g = ironHeartLeg(ph.leg);
        if (ph.aboard[p.id]) { ph.aboard[p.id] = false; ph.car.mode = 'back'; ph.car.fx = ph.car.x; ph.car.fy = ph.car.y; ph.car.tx = ph.car.x; ph.car.ty = ph.car.y; }
        if (ironClang(st, p, { kind: 'pendulum', word: 'BONK!', to: { x: g.xd - 60 * g.dir, y: g.y0 } }) && ironMiss(st, 'heart') >= IRON.goldAfter) ironHeartGoldNow(st);
      }
    }
  }
}
/* --- the core: pedal, nut, carry --- */
function ironHeartCore(st, dt) {
  const ph = st.ph, K = IRONHEART, C = K.core, c = ph.core, ps = G.players, y4 = -K.lvl * 4;
  if (c.st !== 'on' && c.st !== 'carry') return;
  const onPedal = ps.find(p => p.alive && p.grounded && p.ground === ph.pedal);
  if (c.st === 'on') {
    // the buck: every 4th tick (a tell on the tick before)
    const beat = ph.tickN % C.buck;
    c.tell = !ironHeartGold(st) && beat === C.buck - 1;
    if (!ironHeartGold(st) && beat === 0 && ph.tickT < 0.2 && c.lastBuck !== ph.tickN) {
      c.lastBuck = ph.tickN; ph.pedal.up = 0.3; Sfx.play('ironheartPedalBuck');
      for (const p of ps) if (p.alive && p.grounded && p.ground === ph.pedal) { knock(p, (p.x + p.w / 2 > C.pedal ? 1 : -1) * 240, -360, 0.6, 0.3); if (ironMiss(st, 'heart') >= IRON.goldAfter) ironHeartGoldNow(st); ironWord(st, 'BUCK!', C.pedal, y4 - 90, 20, { life: 0.9, rise: 12 }); }
    }
    ph.pedal.up = Math.max(0, ph.pedal.up - dt);
    const turner = ps.find(p => p !== onPedal && p.alive && p.grounded && p.input.act && Math.abs(p.x + p.w / 2 - C.nut) < 34);
    c.turning = !!(onPedal && turner);
    if (c.turning) { c.prog += dt; if (!(c.spinT > 0)) { Sfx.play('ironheartNutSpin'); c.spinT = 0.3; } } else c.prog = Math.max(0, c.prog - dt * 0.2);
    c.spinT = (c.spinT || 0) - dt;
    if (c.prog >= C.need) { c.st = 'carry'; c.t = 0; Sfx.play('ironheartHeartStop'); ironWord(st, 'CLUNK!', C.nut, y4 - 120, 26, { life: 1, rise: 12 }); ironNews(st, 'It stopped! Both grab the heart and carry it out.'); }
  } else {
    c.t += dt; c.heartY = Math.min(1, c.t / 0.6);
    const both = ps.filter(p => p.alive && p.grounded && p.input.act && Math.abs(p.x + p.w / 2 - C.heart) < C.grab).length === 2;
    c.carry = both ? c.carry + dt : Math.max(0, c.carry - dt * 0.3);
    if (c.carry >= C.carry) { c.st = 'lift'; c.t = 0; Sfx.play('ironheartHeartStop'); }
  }
}
function ironHeartCoreLift(st, dt) {
  const ph = st.ph, c = ph.core;
  c.t += dt; c.lift = Math.min(1, c.t / 1.4);
  ironCoast(st, dt, ph.solids);
  if (c.t > 1.8 && !st.cut) ironPhaseDone(st, { core: true, say: 'MY HEART! ...Everything is going all floppy.' });
}
// the camera: the person's level beside a computer, else the lowest hero's (an aboard rider counts as the leg's level)
function ironHeartCamera(st, dt) {
  const ph = st.ph, ps = G.players.filter(p => p.alive);
  if (!ps.length) return;
  const L = Math.min(...ps.map(p => ironHeartLevelOf(st, p)));
  const ty = -IRONHEART.lvl * L - 470;
  st.cam.x = 0; st.cam.y += (ty - st.cam.y) * Math.min(1, dt * 2.5);
}

/* --- the plan --- */
function ironHeartPlan(st) {
  const ph = st.ph, K = IRONHEART, out = [{}, {}], c = ph.car;
  if (ph.leg >= 4) {
    const C = K.core, ped = c.rider != null ? c.rider : ph.first, nut = 1 - ped;
    for (const id of [ped, nut]) {
      const p = G.players[id];
      const lv = ironHeartLevelOf(st, p);
      if (lv < 4) { out[id] = { why: 'lift', x: ironHeartBooth(lv).lift, k: lv, say: 'Take the lift up to the heart.' }; continue; }
      if (ph.core.st === 'carry') { out[id] = { why: 'carry', x: C.heart + (id === ped ? -40 : 40), hold: 'act', say: 'Grab the heart: hold ' + ironKey(id, 'act') + '!' }; continue; }
      out[id] = id === ped ? { why: 'pedal', x: C.pedal, say: 'Stand on the pedal. Jump when it glows!' } : { why: 'nut', x: C.nut, hold: 'act', say: 'Unscrew the nut: hold ' + ironKey(id, 'act') + '.' };
    }
    return out;
  }
  // the rider of this leg: whoever is aboard, else the one the jobs say
  const rider = c.mode !== 'board' && c.rider != null ? c.rider : ph.leg % 2 === 0 ? 1 - ph.first : ph.first, ctrl = 1 - rider;
  const g = ironHeartLeg(ph.leg), b = ironHeartBooth(ph.leg);
  const need = ironHeartNeed(st);
  const cl = ironHeartLevelOf(st, G.players[ctrl]);
  if (cl < ph.leg) { const lb = ironHeartBooth(cl); out[ctrl] = { why: 'lift', x: lb.lift, k: cl, say: 'Ride the lift up to booth ' + (ph.leg + 1) + '.' }; }
  else out[ctrl] = { why: 'ctrl', x: b.lever, k: ph.leg, need, hold: 'act', say: 'Hold ' + ironKey(ctrl, 'act') + ' + up / down: pick the rail.' };
  const rp = G.players[rider];
  if (c.mode !== 'board' && ph.aboard[rider]) out[rider] = { why: 'ride', x: c.x, say: ph.lever[ph.leg] !== need ? 'Wrong rail! Switch the lever!' : 'Hold on. Jump the pendulum!' };
  else if (ironHeartLevelOf(st, rp) < ph.leg) { const rl = ironHeartLevelOf(st, rp), lb = ironHeartBooth(rl); out[rider] = { why: 'lift', x: lb.lift, k: rl, say: 'Ride the lift up.' }; }
  else out[rider] = { why: 'board', x: g.xd, say: c.mode === 'board' ? 'Step onto the carriage.' : 'Wait for the carriage.' };
  return out;
}
// the rail the next junction needs
function ironHeartNeed(st) {
  const ph = st.ph, c = ph.car, g = ironHeartLeg(Math.min(3, ph.leg));
  return c.mode === 'run' && c.jDone >= 1 ? g.L.j2 : g.L.j1;
}
/* --- drawing (the pictures: IHE, ink-heart.js) --- */
function ironHeartAsks(st) {
  const ph = st.ph, K = IRONHEART, C = K.core, y4 = -K.lvl * 4, P = ironHeartPlan(st), c = ph.car, core = ph.core; if (core.st === 'lift') return null;
  return G.players.map((p, id) => {
    const q = P[id] || {}, w = q.why, cx = p.x + p.w / 2, pt = (x, y, text) => { HUD.point(x, y, { id, text }); return null; };
    if (!p.alive || !w) return null;
    if (w === 'ctrl') { const y = ironHeartBooth(q.k).y; if (!p.inBooth) return pt(q.x, y - 128, 'Signal lever'); const need = ironHeartGold(st) ? Math.sign(q.need - ph.lever[q.k]) : 0, over = { at: [q.x, y - 88] }; return need ? [['act', need < 0 ? 'up' : 'down'], 'This rail!', over] : !p.input.act ? ['act', 'Hold the lever', over] : ph.leg < 2 ? [['act', 'up', 'down'], 'Pick a rail', over] : null; }
    if (w === 'board') return c.mode !== 'board' ? null : Math.abs(cx - q.x) > K.carHW ? pt(q.x, ironHeartLeg(ph.leg).y0 - 52, 'Get on') : null;
    if (w === 'lift') { const l = ph.lifts[q.k]; return p.grounded && p.ground === l.solid ? pt(q.x, l.y - 132, 'Stay on') : pt(q.x, -K.lvl * q.k - 132, l.st === 'down' ? 'Get on the lift' : 'Wait for the lift'); }
    if (w === 'ride') { const g = ironHeartLeg(ph.leg), d = ironHeartPend(st, Math.max(1, ph.leg)); return ph.leg > 0 && !ironHeartGold(st) && Math.abs(c.x - d.px) < 40 && Math.abs(c.y - g.rows[g.L.j2]) < 6 && ph.tickT > K.pend.hop[0] && ph.tickT < K.pend.hop[1] ? ['jump', 'Jump!'] : null; }
    if (w === 'pedal') return p.ground !== ph.pedal && p.grounded ? pt(q.x, y4 - 62, 'Stand on the pedal') : core.tell ? ['jump', 'It bucks: jump!'] : null;
    if (w === 'nut') return Math.abs(cx - q.x) > 34 ? pt(q.x, y4 - 84, 'The nut') : ['act', core.turning ? 'Hold: unscrew it' : 'Hold while ' + NAMES[1 - id] + ' is on the pedal'];
    if (w === 'carry') return Math.abs(cx - C.heart) > C.grab ? pt(q.x, y4 - 60, 'Grab the heart') : ['act', 'Hold together!'];
    return null;
  });
}
function ironHeartHero(st, p) {
  const ph = st.ph, C = IRONHEART.core, c = ph.core, cx = p.x + p.w / 2, y4 = -IRONHEART.lvl * 4, up = p.y + p.h < y4 + 4;
  if (c.st === 'lift') return { pose: 'cheer', mood: 'wow', gaze: [cx < C.heart ? 0.7 : -0.7, -0.9], face: cx < C.heart ? 1 : -1 };
  if (p.inBooth && p.input.act) { const b = ironHeartBooth(ironHeartLevelOf(st, p)), d = b.left ? 1 : -1, a = (ph.show || [])[b.k] || 0, x = b.lever + d * (50 - Math.cos(a) * 34) - cx, y = -18 + Math.sin(a) * 34; return { hands: [[x - 3, y], [x + 2, y + 3]], face: d, tilt: d * (a * 0.12), mood: 'fierce', gaze: [d, -0.3] }; }
  if (ph.aboard[p.id] && ph.car.mode !== 'board') return p.grounded ? { hands: [[-14, -10], [14, -10]], mood: ph.car.mode === 'back' ? 'scared' : 'happy' } : { mood: 'wow' };
  if (up && c.st === 'on' && p.input.act && Math.abs(cx - C.nut) < 34) { const d = cx < C.nut ? 1 : -1, x = C.nut - cx, y = -40 + c.prog / C.need * 26, w = Math.sin(c.prog * 9) * 12; return { hands: [[x - 9 + w, y + 3], [x + 9 + w, y + 3]], face: d, tilt: Math.sin(c.prog * 9) * 0.12, mood: 'fierce' }; }
  if (up && c.st === 'carry' && p.input.act && Math.abs(cx - C.heart) < C.grab) return { pose: 'carry', mood: 'fierce', face: cx < C.heart ? 1 : -1 };
  return null;
}
// Tick sits on a balcony at the far wall with his hand on the master switch
function ironHeartTickAt(st) {
  const ph = st.ph, c = st.tick, k = Math.min(3, ph.leg), g = ironHeartLeg(k); if (ph.leg >= 4) { c.hidden = true; return; } c.hidden = false; c.x = g.dir > 0 ? 898 : 62; c.y = g.y0 - 190; c.face = -g.dir; c.s = 1; c.pose = ph.revWarn || ph.rev > 0 ? 'cheer' : ph.car.mode === 'run' ? 'stamp' : 'sulk'; if (c.shoutT > 0) c.pose = 'shout';
}

IRON_PHASES.heart = {
  setup(st, L) { ironHeartSetup(st, L); },
  step(st, dt) { ironHeartStep(st, dt); ironHeartTickAt(st); if (st.ph.crushAnim && (st.ph.crushAnim.t += dt) > 0.8) st.ph.crushAnim = null; },
  plan(st) { return ironHeartPlan(st); },
  busy(st) { return st.ph.core.st === 'lift'; },
  labels() { return ['route', 'route']; },
  asks(st) { return ironHeartAsks(st); },
  hero(st, p) { return ironHeartHero(st, p); },
  // the whole leg: whoever works the lever has to see where every rail ends
  eye(st) {
    const ph = st.ph, who = cpuHuman(), all = G.players.filter(p => p.alive), ps = who != null && G.players[who].alive ? [G.players[who]] : all;
    // (whoever rides a lift takes the picture up with them)
    const L = p => -IRONHEART.lvl * ironHeartLevelOf(st, p), y = ps.length ? Math.max(...ps.map(p => (p.grounded && p.ground && p.ground.kind === 'lift' ? p.y + p.h : L(p)))) : -IRONHEART.lvl * Math.min(4, ph.leg);
    return y <= -IRONHEART.lvl * 4 ? { z: 1.18, min: 1, pad: [120, 60], box: [0, y - 500, 960, y + 62], rate: 3 } : { z: 1, min: 1, cx: 480, foot: y + 74, rate: 3 };
  },
  sky(st) { IHE.skyAll(st); },
  back(st) { IHE.back(st); },
  draw(st) { IHE.draw(st); },
  music() { return { song: 'ironworks', amb: 'ironBelly' }; },
  stat(st) { const s = st.stats.heart; return s ? { label: 'Wrong rails', value: (s.crushes || 0) + (s.deads || 0) } : null; },
};

/* --- sounds --- */
Sfx.extra.ironheartTick = function () { this.tone(1800, 0.03, 'square', 0.02); this.noise(0.03, { type: 'highpass', f: 4000, vol: 0.015 }); };
Sfx.extra.ironheartTock = function () { this.tone(1200, 0.04, 'square', 0.02); this.noise(0.04, { type: 'bandpass', f: 1500, vol: 0.015 }); };
Sfx.extra.ironheartLeverNotch = function () { this.tone(300, 0.06, 'square', 0.03, 220); this.noise(0.05, { type: 'bandpass', f: 900, vol: 0.02 }); };
Sfx.extra.ironheartPlatformRoll = function () { this.noise(0.4, { type: 'lowpass', f: 500, to: 300, vol: 0.03 }); this.tone(90, 0.3, 'triangle', 0.03); };
Sfx.extra.ironheartJunctionClack = function () { this.tone(500, 0.04, 'square', 0.03, 300); this.tone(380, 0.04, 'square', 0.025, 260, 0.07); };
Sfx.extra.ironheartCrusher = function () { this.noise(0.4, { type: 'lowpass', f: 900, to: 200, vol: 0.09 }); this.tone(70, 0.4, 'sine', 0.09, 40); };
Sfx.extra.ironheartReverseWhirr = function () { this.tone(900, 0.6, 'sawtooth', 0.015, 300); };
Sfx.extra.ironheartPedalBuck = function () { this.tone(140, 0.15, 'square', 0.05, 260); this.noise(0.12, { type: 'bandpass', f: 700, vol: 0.03 }); };
Sfx.extra.ironheartNutSpin = function () { for (let k = 0; k < 3; k++) this.tone(700 + k * 60, 0.03, 'square', 0.015, null, k * 0.07); };
Sfx.extra.ironheartHeartStop = function () { this.tone(1200, 0.06, 'square', 0.02); this.tone(900, 0.08, 'square', 0.02, null, 0.35); this.tone(600, 0.12, 'square', 0.02, null, 0.9); };

ironRoom('heart', {
  jobs: {
    both: { act: 'route', legend: '<kbd>A</kbd><kbd>D</kbd> move <kbd>W</kbd> jump <kbd>F</kbd> hold the signal lever',
      howTo: ['At the lever, hold the button and press up or down to pick a rail.', 'The other rides the carriage. Jump the pendulums.'] },
  },
  act: { label: 'route', labels: ['route', 'route'] },
  tip: IRON_PARTS.heart.tip,
});
