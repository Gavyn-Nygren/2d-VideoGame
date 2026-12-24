/* Pip & Bo - Level 40-1 The Iron Colossus: Part 4 'boiler' (The Boiler, core 1). */
'use strict';

/* ===== 40-1 Part 4: The Boiler (IRON_PHASES.boiler) =================================================================
   Inside, at night: blue iron lit from below by the fire (the pictures: IBO, ink-boiler.js). One holds
   something open while the other dashes through, then they leapfrog. Its twist: PRESSURE.
   A long boiler corridor scrolling right: six VALVES (V0..V5), and between them five steam STRETCHES (S0..S4), a
   curtain of jets from the ceiling pipe to the grating. Valve k shuts the stretch on each side of it (k-1 and k)
   while a hero holds the action at its wheel. The jets come back `warm` s after letting go (a hiss first).
   Stretches the pair is not at (somebody jumped past a valve, or was left behind), and all of them while nobody minds
   the valve in turn, only PUFF: `puff.quiet` s of peace in every `puff.every`. So no shelter is ever a trap.
   PRESSURE: a held valve fills its dial in `red` s (gold `goldRed`). In the red it KICKS: the jets on its stretches
   blast for `kickT` s (a Clang for anyone in them) and the holder is knocked off. Letting go BLEEDS it (`bleed`/s):
   the jets come back for that moment, so the dasher waits in an ALCOVE (a little tin shelter with a striped roof: the steam breaks on it).
   THE LEAPFROG (ironBoilerStep): at step n the holder holds Vn; the dasher runs from V(n-1) through S(n-1) and S(n)
   to V(n+1), and holds it for the other. Step 0 starts with both at V0. After V5 the core room.
   Nobody holds the valve for `idle` s though somebody stands beside it: the other one takes it over.
   A dasher who jumped past V(n+1) and stays ahead for `past` s: the holder no longer waits for them, but runs to V(n+1)
   and holds that one, so the way on is clear for the one ahead.
   THE CORE: a glowing ember in a cage with two locking wheels on opposite sides. Both turn (hold the action) for
   `core.need` s together, while the furnace's BREATH (a low flame across the floor every `core.every` s, a tell
   first) has to be jumped. Then the cage opens and they lift the ember out: core 1.
   Rivets: 8, on the runs.   Stats (st.stats.boiler): kicks, bleeds.   Names: ironBoiler* / IRONBOILER*. */
const IRONBOILER = {
  camY: -450, ceil: -330, end: 4260,
  valves: [200, 880, 1560, 2240, 2920, 3600], zone: 80, grab: 30,
  red: 4, goldRed: 6.5, goldCap: 0.7, bleed: 0.7, warm: 0.9, goldWarm: 2.6, kickT: 1.2,
  alcoves: [0.33, 0.67], alcoveW: 64,
  puff: { every: 3.4, quiet: 1.7 }, past: 4, idle: 14,
  core: { x: 3850, fx: 4110, wheel: 92, need: 2, every: 3.4, tell: 1.0, v: 420, h: 34, decay: 0.25 },
  rivets: [[400, -14], [700, -14], [1080, -14], [1380, -14], [1760, -14], [2060, -14], [2440, -14], [2740, -14]],
};
// stretch j: from V(j) + zone to V(j+1) - zone; its alcoves (no jets there)
const ironBoilerStretch = j => { const K = IRONBOILER, a = K.valves[j] + K.zone, b = K.valves[j + 1] - K.zone; return { j, a, b, alc: K.alcoves.map(f => a + (b - a) * f) }; };
const ironBoilerRedT = st => (ironHasGold(st, 'boiler') ? IRONBOILER.goldRed : IRONBOILER.red);
const ironBoilerWarm = st => (ironHasGold(st, 'boiler') ? IRONBOILER.goldWarm : IRONBOILER.warm);
// is world x in steam on stretch j (inside it, not in an alcove)?
function ironBoilerInJet(j, x) {
  if (j < 0 || j > 4) return false;
  const s = ironBoilerStretch(j);
  return x > s.a && x < s.b && !s.alc.some(c => Math.abs(x - c) < IRONBOILER.alcoveW / 2 - 8);
}
const ironBoilerStretchAt = x => { for (let j = 0; j < 5; j++) { const s = ironBoilerStretch(j); if (x > s.a && x < s.b) return j; } return -1; };
const ironBoilerInAlcove = x => { const j = ironBoilerStretchAt(x); return j >= 0 && ironBoilerStretch(j).alc.some(c => Math.abs(x - c) < IRONBOILER.alcoveW / 2 - 8); };

function ironBoilerSetup(st, L) {
  const ph = st.ph, K = IRONBOILER;
  ph.first = L.def.first || 0;
  ph.t = 0; ph.n = 0; ph.holder = ph.first; ph.awayT = 0; ph.pastT = 0;
  ph.valves = K.valves.map((x, i) => ({ i, x, p: 0, held: -1, kick: 0, spin: 0, heldWas: false }));
  ph.jets = [0, 1, 2, 3, 4].map(j => ({ j, on: 1, offT: 0, puffT: j * 1.3 }));   // on: 1 blowing, 0 shut; offT: how long shut / warming
  ph.core = { st: 'shut', prog: 0, t: 0, breath: { st: 'wait', t: 0, x: 0, dir: 1 }, lift: 0 };
  ph.safeX = [K.valves[0], K.valves[0]];
  st.cam = { x: 0, y: K.camY };
  G.players.forEach((p, k) => Object.assign(p, { x: K.valves[0] - 70 + k * 44 - p.w / 2, y: -p.h, vx: 0, vy: 0, face: 1, grounded: true, alive: true }));
  ironRivetsSetup(st, K.rivets);
  const s = ironStats(st); Object.assign(s, { kicks: s.kicks || 0, bleeds: s.bleeds || 0 });
  Object.assign(st.tick, { hidden: true });
  ph.room = [0, K.end];
  ph.solids = [{ x0: -60, y0: 0, x1: K.end + 60, y1: 90, kind: 'floor' }, { x0: -60, y0: -700, x1: 0, y1: 90, kind: 'wall' }, { x0: K.end, y0: -700, x1: K.end + 60, y1: 90, kind: 'wall' }];
}

function ironBoilerStep(st, dt) {
  const ph = st.ph, K = IRONBOILER, ps = G.players;
  ph.t += dt;
  if (st.idle) { ironCoast(st, dt, ph.solids); ironBoilerCamera(st, dt); return; }
  if (ph.core.st === 'lift') { ironBoilerLift(st, dt); return; }
  ironBoilerValves(st, dt);
  for (const p of ps) ironBody(p, dt, ph.solids, { partner: true });
  ironTrack(st);
  ironBoilerJets(st, dt);
  ironBoilerLeap(st, dt);
  ironBoilerCore(st, dt);
  ironBoilerCamera(st, dt);
  ironRivetsStep(st, dt);
}
function ironBoilerGold(st) { ironGoldOnce(st, 'boiler', 'Gold help! The valves never kick now, and the steam waits longer.'); }
/* --- valves: hold to shut; pressure; the kick; the bleed --- */
function ironBoilerValves(st, dt) {
  const ph = st.ph, K = IRONBOILER;
  for (const v of ph.valves) {
    v.held = -1;
    if (v.kick > 0) { v.kick -= dt; continue; }
    for (const p of G.players) if (p.alive && p.grounded && p.input.act && Math.abs(p.x + p.w / 2 - v.x) < K.grab) v.held = p.id;
    if (v.held >= 0) {
      v.p += dt / ironBoilerRedT(st); v.spin += dt * 3;
      if (ironHasGold(st, 'boiler')) v.p = Math.min(v.p, K.goldCap);   // gold: the dial sticks below the red, no kick
      if (!v.heldWas) Sfx.play('ironboilerValveTurn');
      if (v.p >= 1) {
        // the kick: a blast, the holder knocked off the wheel
        v.kick = K.kickT; v.p = 0.45; ironStats(st).kicks++;
        const p = G.players[v.held]; knock(p, -p.face * 160 || -160, -220, 0.5, 0.3); v.held = -1;
        Sfx.play('ironboilerValveKick'); ironWord(st, 'KA-BLAM!', v.x, -220, 30, { life: 1, rise: 14 });
        if (!reduceMotion) G.shake = Math.max(G.shake, 0.25);
        if (ironMiss(st, 'boiler') >= IRON.goldAfter) ironBoilerGold(st);
      }
    } else {
      if (v.heldWas && v.p > 0.15) { Sfx.play('ironboilerBleed'); ironStats(st).bleeds++; }
      v.p = Math.max(0, v.p - K.bleed * dt);
    }
    if (v.p > 0.75 && v.held >= 0 && ((G.clock * 8) | 0) % 2 === 0 && !(v.dialT > 0)) { Sfx.play('ironboilerDialTick'); v.dialT = 0.25; }
    v.dialT = (v.dialT || 0) - dt;
    v.heldWas = v.held >= 0;
  }
}
// a stretch is shut while either of its valves is held (and neither is kicking)
function ironBoilerJets(st, dt) {
  const ph = st.ph, K = IRONBOILER;
  for (const J of ph.jets) {
    const a = ph.valves[J.j], b = ph.valves[J.j + 1];
    const kick = a.kick > 0 || b.kick > 0, shut = !kick && (a.held >= 0 || b.held >= 0);
    const puffs = J.j < ph.n - 1 || J.j > ph.n || ph.awayT > 2.5 || ph.pastT > K.past;
    if (!puffs || shut || kick) J.puffT = 0;
    if (shut) { if (J.on && J.offT <= 0) Sfx.play('ironboilerJetOff'); J.on = 0; J.offT = ironBoilerWarm(st); }
    else if (kick) { J.on = 1; J.offT = 0; }
    else if (puffs) {
      const was = J.on, t = J.puffT % K.puff.every; J.puffT += dt;
      J.on = t < K.puff.quiet ? 0 : 1; J.offT = J.on ? 0 : K.puff.quiet - t;
      if (J.on !== was && Math.abs((ironBoilerStretch(J.j).a + ironBoilerStretch(J.j).b) / 2 - st.cam.x - W / 2) < 640) Sfx.play(J.on ? 'ironboilerJetHiss' : 'ironboilerJetOff');
    }
    else if (J.offT > 0) { J.offT -= dt; if (J.offT <= 0) { J.on = 1; Sfx.play('ironboilerJetHiss'); } }
    else J.on = 1;
    if (!J.on) continue;
    for (const p of G.players) {
      if (!p.alive || st.safe[p.id] > 0) continue;
      const cx = p.x + p.w / 2;
      if (ironBoilerInJet(J.j, cx) && p.y < 0) {
        // scalded back to the last safe spot (a valve, an alcove)
        if (ironClang(st, p, { kind: 'steam', word: 'TSSS!', to: { x: ph.safeX[p.id], y: 0 } }) && ironMiss(st, 'boiler') >= IRON.goldAfter) ironBoilerGold(st);
      }
    }
  }
  // remember each hero's last safe spot
  for (const p of G.players) {
    const cx = p.x + p.w / 2;
    if (p.grounded && (ironBoilerInAlcove(cx) || ironBoilerStretchAt(cx) < 0)) ph.safeX[p.id] = cx;
  }
}
// how long stretch j stays quiet from now on, in s (0: it blows)
function ironBoilerQuiet(st, j) {
  const ph = st.ph, J = ph.jets[j], v = ph.valves[ph.n];
  if (J.on) return 0;
  if (v && v.held >= 0 && v.kick <= 0 && (j === ph.n - 1 || j === ph.n)) return ironHasGold(st, 'boiler') ? 99 : (0.8 - v.p) * ironBoilerRedT(st) + 0.3;
  return J.offT;
}
// the leapfrog: whoever reaches the next valve holds it from now on (as a rule the dasher; or one further on). And when
// the holder has walked off, whoever takes hold of the valve is the holder
function ironBoilerLeap(st, dt) {
  const ph = st.ph, K = IRONBOILER;
  if (ph.n > 5) return;
  const mid = p => p.x + p.w / 2;
  // (standing about beside it without ever holding it counts as walked off too: the other one comes and takes it)
  ph.idleT = ph.valves[ph.n].held >= 0 ? 0 : (ph.idleT || 0) + dt;
  ph.awayT = Math.abs(mid(G.players[ph.holder]) - K.valves[ph.n]) < K.zone + 10 && ph.idleT < K.idle ? 0 : ph.awayT + dt;
  if (ph.awayT > 0.5 && ph.valves[ph.n].held === 1 - ph.holder) { ph.holder = 1 - ph.holder; ph.awayT = 0; }
  const dash = G.players[1 - ph.holder];
  if (ph.n < 5) {
    // (once it is decided it stays so until the next valve is held: nobody turns round half-way)
    if (ph.pastT <= K.past) ph.pastT = dash.alive && mid(dash) > K.valves[ph.n + 1] + 46 ? ph.pastT + dt : 0;
    const at = p => (p.alive && p.grounded ? K.valves.findIndex((x, k) => k > ph.n && Math.abs(mid(p) - x) < 46) : -1);
    const who = [dash, G.players[ph.holder]].find(p => at(p) > 0);
    if (who) {
      ph.n = at(who); ph.holder = who.id; ph.awayT = ph.idleT = 0; ph.pastT = 0; ironNext(st); ironCelebrate(st, 0.3);
      ironNews(st, ph.n === 5 ? 'Last valve! Hold it so ' + NAMES[1 - who.id] + ' can get through.' : 'Valve ' + (ph.n + 1) + ' of 6! ' + NAMES[who.id] + ' holds it, ' + NAMES[1 - who.id] + ' runs past.');
    }
  } else if (dash.alive && dash.x + dash.w / 2 > K.valves[5] + K.zone + 20) {
    ph.n = 6; ironCelebrate(st, 0.5); ironNews(st, 'The core! Turn both wheels together.'); Sfx.play('ironboilerCageWheel');
  }
}
/* --- the core: two wheels and the furnace's breath --- */
function ironBoilerCore(st, dt) {
  const ph = st.ph, K = IRONBOILER, C = K.core, c = ph.core, ps = G.players;
  if (ph.n < 6) return;
  const on = [-1, 1].map(s => ps.find(p => p.alive && p.grounded && p.input.act && Math.abs(p.x + p.w / 2 - (C.x + s * C.wheel)) < K.grab));
  const both = on[0] && on[1] && on[0] !== on[1];
  c.turning = on.map(Boolean);
  if (both) { c.prog += dt; if (!(c.ratT > 0)) { Sfx.play('ironboilerCageWheel'); c.ratT = 0.35; } } else c.prog = Math.max(0, c.prog - C.decay * dt);
  c.ratT = (c.ratT || 0) - dt;
  // the breath: a low flame from the furnace across the floor, on the beat
  const b = c.breath, v = ironHasGold(st, 'boiler') ? C.v * 0.7 : C.v;
  b.t += dt;
  if (b.st === 'wait' && b.t >= C.every - C.tell) { b.st = 'tell'; b.t = 0; b.dir = -1; Sfx.play('ironboilerFlameSweep'); }
  else if (b.st === 'tell' && b.t >= C.tell) { b.st = 'go'; b.t = 0; b.x = C.fx - 90; }   // out of the furnace door, along the floor
  else if (b.st === 'go') {
    b.x += b.dir * v * dt;
    for (const p of ps) {
      if (!p.alive || st.safe[p.id] > 0) continue;
      const feet = p.y + p.h;
      if (feet > -C.h && Math.abs(p.x + p.w / 2 - b.x) < 30) ironClang(st, p, { kind: 'flame', word: 'FWOOSH!', fromX: b.x - b.dir * 40 });
    }
    if (b.x < C.x - 320) { b.st = 'wait'; b.t = 0; }
  }
  if (c.prog >= C.need) {
    c.st = 'lift'; c.t = 0; Sfx.play('ironboilerEmberLift');
    ironWord(st, 'CLUNK!', C.x, -200, 28, { life: 1, rise: 12 });
    ironNews(st, 'The cage is open! Lift the ember out together.');
  }
}
function ironBoilerLift(st, dt) {
  const ph = st.ph, c = ph.core;
  c.t += dt; c.lift = Math.min(1, c.t / 1.4);
  ironCoast(st, dt, ph.solids);
  if (c.t > 1.0 && !c.cold) { c.cold = true; Sfx.play('ironboilerBoilerCold'); }
  if (c.t > 1.8 && !st.cut) ironPhaseDone(st, { core: true, say: 'NOT MY EMBER! ...It is going all cold in here.' });
}
// the camera: between the two (they stay within one screen of each other: the leapfrog keeps them so)
function ironBoilerCamera(st, dt) { st.cam.y = IRONBOILER.camY; ironKeepBoth(st, 0, IRONBOILER.end, dt * 3); }

/* --- the plan --- */
function ironBoilerPlan(st) {
  const ph = st.ph, K = IRONBOILER, out = [{}, {}];
  if (ph.n >= 6) {
    for (const id of [0, 1]) { const s = id === ph.first ? -1 : 1; out[id] = { why: 'wheel', x: K.core.x + s * K.core.wheel, hold: 'act', say: 'Both turn a wheel: hold ' + ironKey(id, 'act') + '! Jump the flame.' }; }
    return out;
  }
  const h = ph.holder, d = 1 - h, v = ph.valves[ph.n];
  out[h] = { why: 'hold', x: v.x, hold: 'act', say: v.kick > 0 ? 'KICKED! Back on the valve.' : v.p > 0.75 ? 'Nearly red! Let go to bleed it.' : 'Hold ' + ironKey(h, 'act') + ' on the valve.' };
  // the runner is past the next valve: both to that one, whoever gets there holds it
  if (ph.pastT > K.past && ph.n < 5) { const q = { why: 'dash', x: K.valves[ph.n + 1], say: 'Run to valve ' + (ph.n + 2) + ' while the steam rests.' }; return [q, Object.assign({}, q)]; }
  // the holder has been away from the valve for a while: the other one takes it over
  if (ph.awayT > 5) { out[d] = { why: 'hold', x: v.x, hold: 'act', say: 'Nobody is on valve ' + (ph.n + 1) + '. Hold it!' }; return out; }
  const goal = ph.n < 5 ? K.valves[ph.n + 1] : K.valves[5] + K.zone + 60;
  const shut = ph.jets.some(J => !J.on && (J.j === ph.n - 1 || J.j === ph.n));
  out[d] = { why: 'dash', x: goal, say: shut ? (ph.n < 5 ? 'Steam off! Run to valve ' + (ph.n + 2) + '.' : 'Steam off! Run to the core.') : 'Wait for the steam to stop.' };
  return out;
}
/* --- drawing (the pictures: IBO, ink-boiler.js) --- */
function ironBoilerAsks(st) {
  const ph = st.ph, K = IRONBOILER, P = ironBoilerPlan(st), c = ph.core; if (c.st === 'lift') return null;
  return G.players.map((p, id) => {
    const q = P[id], cx = p.x + p.w / 2, pt = (x, y, text) => { HUD.point(x, y, { id, text }); return null; };
    if (!p.alive || !q.why) return null;
    if (q.why === 'wheel') {
      const b = c.breath, d = cx - b.x; if (b.st === 'go' && d < 0 && d > -170) return ['jump', 'Jump the flame!'];
      return Math.abs(cx - q.x) > K.grab ? pt(q.x, -92, 'This wheel') : ['act', c.turning && c.turning[id === ph.first ? 1 : 0] ? 'Hold: turn it' : 'Hold together!'];
    }
    if (q.why === 'hold' && Math.abs(cx - q.x) < K.zone + 10) {
      const v = ph.valves[ph.n]; if (Math.abs(cx - v.x) > K.grab) return pt(v.x, -206, 'This valve');
      return v.kick > 0 ? null : v.p > 0.75 && v.held === id && !ironHasGold(st, 'boiler') ? ['act', 'Let go!'] : v.held === id && v.p > 0.2 ? null : v.held < 0 && v.p > 0.35 ? null : ['act', 'Hold: stop the steam'];
    }
    // the runner: the next shelter while it blows, the valve once it is quiet
    const next = ironBoilerNextSpot(cx, q.x), j = ironBoilerStretchAt((cx + next) / 2), on = j >= 0 && ph.jets[j].on, v = ph.valves[Math.min(5, ph.n)];
    if (on) return ph.n > 1 || ironBoilerStretchAt(cx) >= 0 ? null : pt(cx, p.y - 26, 'Wait...');
    return j < 0 || v.p > 0.62 && v.held >= 0 ? pt(next, ironBoilerInAlcove(next) ? -136 : -206, 'Next stop') : pt(q.x, -206, q.why === 'hold' ? 'This valve' : ph.n < 5 ? 'Run! Valve ' + (ph.n + 2) : 'Run!');
  });
}
// the next place out of the steam on the way from x to the goal
function ironBoilerNextSpot(x, goal) {
  const K = IRONBOILER, d = Math.sign(goal - x) || 1; let best = goal; for (let j = 0; j < 5; j++) for (const a of ironBoilerStretch(j).alc) if ((a - x) * d > 20 && (best - a) * d > 0) best = a; for (const v of K.valves) if ((v - x) * d > 20 && (best - v) * d > 0) best = v; return best;
}
function ironBoilerHero(st, p) {
  const ph = st.ph, K = IRONBOILER, cx = p.x + p.w / 2, grip = (x, y, r, t) => ({ hands: [0, 1].map(k => { const a = 2.2 - k * 1.26 + Math.sin(t) * 0.3; return [x - cx + Math.cos(a) * r, y + 4 + Math.sin(a) * r]; }), gaze: [0, -0.8], mood: 'fierce', tilt: Math.sin(t) * 0.05 });
  if (ph.core.st === 'lift') return { pose: ph.core.t > 0.4 ? 'cheer' : null, mood: 'wow', gaze: [cx < K.core.x ? 0.8 : -0.8, -0.8], face: cx < K.core.x ? 1 : -1 };
  if (!p.input.act || !p.grounded) return null;
  for (const v of ph.valves) if (v.held === p.id) return Object.assign(grip(v.x, -52, 25, v.spin * 2), v.p > 0.75 ? { mood: 'scared' } : null);
  if (ph.n >= 6 && ph.core.turning) for (const s of [-1, 1]) if (ph.core.turning[(s + 1) / 2] && Math.abs(cx - K.core.x - s * K.core.wheel) < K.grab) return grip(K.core.x + s * K.core.wheel, -50, 25, G.clock * 5);
  return null;
}

IRON_PHASES.boiler = {
  setup(st, L) { ironBoilerSetup(st, L); },
  step(st, dt) { ironBoilerStep(st, dt); },
  plan(st) { return ironBoilerPlan(st); },
  busy(st) { return st.ph.core.st === 'lift'; },
  labels() { return ['valve', 'valve']; },
  asks(st) { return ironBoilerAsks(st); },
  hero(st, p) { return ironBoilerHero(st, p); },
  // both heroes, the valve and the next shelters; at the end the cage with the furnace beside it
  eye(st) { const ph = st.ph; return { z: 1.24, min: 1, foot: 86, pad: [170, 60], keep: ph.n >= 6 ? [[3700, -300, 4250, 40]] : [], box: [-60, -420, IRONBOILER.end + 60, 86] }; },
  sky(st) { IBO.skyAll(st); },
  back(st) { IBO.back(st); },
  draw(st) { IBO.draw(st); },
  music() { return { song: 'ironworks', amb: 'ironBelly' }; },
  stat(st) { const s = st.stats.boiler; return s ? { label: 'Valve kicks', value: s.kicks || 0 } : null; },
};

/* --- sounds --- */
Sfx.extra.ironboilerValveTurn = function () { this.tone(700, 0.25, 'sawtooth', 0.012, 900); this.tone(950, 0.15, 'square', 0.008, 1200, 0.1); };
Sfx.extra.ironboilerJetHiss = function () { this.noise(0.6, { type: 'highpass', f: 3000, to: 2000, vol: 0.03, a: 0.1 }); };
Sfx.extra.ironboilerJetOff = function () { this.noise(0.25, { type: 'highpass', f: 2500, to: 600, vol: 0.025 }); this.tone(200, 0.1, 'square', 0.02, 120, 0.15); };
Sfx.extra.ironboilerDialTick = function () { this.tone(1600, 0.03, 'square', 0.02); };
Sfx.extra.ironboilerValveKick = function () { this.noise(0.9, { type: 'highpass', f: 1200, to: 400, vol: 0.08 }); this.tone(80, 0.4, 'sine', 0.08, 40); };
Sfx.extra.ironboilerBleed = function () { this.noise(0.8, { type: 'highpass', f: 2200, to: 1400, vol: 0.03, a: 0.05 }); };
Sfx.extra.ironboilerCageWheel = function () { for (let k = 0; k < 4; k++) this.tone(500 + k * 30, 0.03, 'square', 0.02, null, k * 0.06); };
Sfx.extra.ironboilerFlameSweep = function () { this.noise(1.0, { type: 'lowpass', f: 800, to: 2000, vol: 0.05, a: 0.4 }); };
Sfx.extra.ironboilerEmberLift = function () { this.tone(220, 0.8, 'triangle', 0.04, 440); this.tone(330, 0.8, 'triangle', 0.03, 660, 0.1); };
Sfx.extra.ironboilerBoilerCold = function () { this.noise(2.2, { type: 'lowpass', f: 1500, to: 200, vol: 0.05, a: 0.2 }); this.tone(160, 2, 'sine', 0.03, 60); };

ironRoom('boiler', {
  jobs: {
    both: { act: 'valve', legend: '<kbd>A</kbd><kbd>D</kbd> move <kbd>W</kbd> jump <kbd>F</kbd> hold a valve wheel',
      howTo: ['One holds a valve to shut the steam, the other dashes to the next valve.', 'Let go before the dial goes red.'] },
  },
  act: { label: 'valve', labels: ['valve', 'valve'] },
  tip: IRON_PARTS.boiler.tip,
});
