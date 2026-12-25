/* Pip & Bo - Level 40-1 The Iron Colossus: Part 7 'fall' (Coming Apart). */
'use strict';

/* ===== 40-1 Part 7: Coming Apart (IRON_PHASES.fall) ================================================================
   Get out while the giant is rubbed out behind you: a stretch ahead of the rubber its colours have already run dry. Scrolling right and DOWN: out of the head, down the neck to the
   shoulder, along the falling arm, down the collapsing leg, off the knee into Sunny Meadow at sunrise.
   THE ERASER EDGE (ph.ex) sweeps in from the left: a platform it reaches is trimmed, then gone. It waits at the
   launch plates and at the knee until the heroes are through. Overtaken, or a fall, is a Clang: a pop back to the last
   platform that still exists, and the edge backs off `ex.back` px. Some platforms CRUMBLE once both heroes have stood
   on them: whole, then shaking and drained of colour (1 s left; gold 2 s), then a dotted outline (gone).
   TICK: at the start one hero scoops him up (walk into him). He rides on their head shouting directions that are
   sometimes wrong, for fun only: the arrows on the plates and the signposts are always right.
   LAUNCH PLATES (twice): one stands on the spring plate, the partner jumps onto the foot pump: the first is flung over a
   gap too wide to jump. On the far side they throw the chain back (the action, "throw") and the pumper runs across.
   THE ARM SLIDE: the forearm tips and both slide down it fast (hop the loose plates, ▼ to duck the snapped cables).
   THE LEG: two walls as it folds, each with a STEAM LIFT (one rides, the other holds the low lever; then the one on
   top holds the top lever for the other). THE LAST JUMP: off the knee as it buckles, both press
   jump inside the same half second of a drawn "ready... JUMP" count. They land in the meadow grass; behind them the
   Colossus is rubbed away except its two hands and its great key, which thump down in the grass. Part clear.
   Gold help: platforms give 2 s of warning, the edge is 25% slower, the slide's loose plates and cables are cleared,
   and the jump window doubles.   Rivets: 10.   Stats (st.stats.fall): erased, falls.   Names: ironFall* / IRONFALL. */
const IRONFALL = {
  ex: { start: -320, v: 62, goldV: 46, catchUp: 170, back: 300 },
  crumble: { full: 1.0, faint: 1.0, goldFaint: 2.0 },
  slide: { v: 300, goldV: 220, top: [1600, 180] },
  jump: { ready: 1.0, win: 0.5, goldWin: 1.0, rest: 0.6 },
  meadow: 1300, endX: [4524, 4584], hands: 5040, key: 4730, home: 5350, camEnd: 4430,
  rivets: [[580, 46], [790, 106], [1330, 50], [2000, 366], [2200, 474], [2840, 490], [3330, 686], [3540, 536], [3850, 626], [4100, 476]],
};
// the course: platforms [id, x0, x1, top y, opts]
const IRONFALL_PLATS = [
  ['head', -200, 420, 0, {}], ['neck1', 520, 640, 60, { crumble: true }], ['neck2', 730, 850, 120, { crumble: true }],
  ['shoulder', 940, 1180, 180, {}], ['armtop', 1480, 1640, 180, {}],
  ['hand', 2440, 2700, 620, {}], ['wrist', 3000, 3200, 620, {}], ['shin', 3230, 3440, 700, { crumble: true }],
  ['thigh1', 3440, 3640, 550, { wall: true }], ['hip', 3720, 3980, 640, { crumble: true }], ['thigh2', 3980, 4220, 490, { wall: true }],
  ['knee', 4300, 4540, 560, {}],
];
const IRONFALL_LAUNCH = [
  { pump: [960, 1000], plate: [1100, 1160], from: 'shoulder', to: 'armtop', land: 1530, post: 1500, ex: 900 },
  { pump: [2470, 2510], plate: [2610, 2670], from: 'hand', to: 'wrist', land: 3050, post: 3020, ex: 2300 },
];
const IRONFALL_WALLS = [{ x: 3440, low: 700, top: 550, plat: 'thigh1' }, { x: 3980, low: 640, top: 490, plat: 'thigh2' }];
const IRONFALL_SLIDE = { x0: 1640, x1: 2440, ya: 180, yb: 620, plates: [1860, 2240], cables: [2050, 2350] };
const ironFallSlideY = x => IRONFALL_SLIDE.ya + (IRONFALL_SLIDE.yb - IRONFALL_SLIDE.ya) * (x - IRONFALL_SLIDE.x0) / (IRONFALL_SLIDE.x1 - IRONFALL_SLIDE.x0);
const ironFallGold = st => ironHasGold(st, 'fall');
const IRONFALL_TICK_LINES = ['LEFT! No, the other left!', 'JUMP! ...Not yet. NOW!', 'Down! Up! Whichever!', 'Faster! It is rubbing out my boots!',
  'Mind the gap. Mind ALL the gaps.', 'Right! I mean... correct! Go right!', 'Wheee! ...I mean, careful.'];

function ironFallSetup(st, L) {
  const ph = st.ph, K = IRONFALL;
  ph.first = L.def.first || 0;
  ph.t = 0; ph.ex = K.ex.start; ph.exOn = false; ph.say = 6;
  ph.plats = {}; ph.solids = [];
  for (const [id, x0, x1, y, o] of IRONFALL_PLATS) {
    const r = { id, ox0: x0, x0, x1, y0: y, y1: y + (o.wall ? 230 : 34), kind: 'plat', crumble: !!o.crumble, wall: !!o.wall, st: 'full', t: 0, touched: [false, false] };
    ph.plats[id] = r; ph.solids.push(r);
  }
  ph.slide = { slope: true, x0: IRONFALL_SLIDE.x0, x1: IRONFALL_SLIDE.x1, ya: IRONFALL_SLIDE.ya, yb: IRONFALL_SLIDE.yb, y0: IRONFALL_SLIDE.ya, kind: 'slide', ox0: IRONFALL_SLIDE.x0 };
  ph.solids.push(ph.slide);
  ph.launch = IRONFALL_LAUNCH.map((l, i) => {
    const from = ph.plats[l.from], pump = { x0: l.pump[0], x1: l.pump[1], y0: from.y0 - 12, y1: from.y0, kind: 'pump', ox0: l.pump[0] };
    ph.solids.push(pump);
    return Object.assign({}, l, { i, st: 'set', who: i === 0 ? ph.first : 1 - ph.first, pumpS: pump, y: from.y0, toY: ph.plats[l.to].y0, bridge: null, squash: 0 });
  });
  ph.walls = IRONFALL_WALLS.map((w, i) => Object.assign({}, w, { i, done: false, first: i === 0 ? 1 - ph.first : ph.first,
    lift: ironLiftMake({ x0: w.x - IRON.lift.w, base: w.low, top: w.top, low: w.x - IRON.lift.w - IRON.lift.gap, high: w.x + 60 }) }));
  for (const w of ph.walls) ph.solids.push(w.lift.solid);
  ph.fly = [null, null]; ph.last = [[], []];
  ph.jump = { st: 'off', t: 0, press: [null, null], prev: [false, false] };
  ph.end = null; ph.meadowOn = false;
  st.cam = { x: -60, y: -330 };
  const sx = [150, 210];
  G.players.forEach((p, k) => Object.assign(p, { x: sx[k] - p.w / 2, y: -p.h, vx: 0, vy: 0, face: 1, grounded: true, alive: true }));
  ph.lastPos = [{ x: sx[0], y: 0, plat: ph.plats.head }, { x: sx[1], y: 0, plat: ph.plats.head }];
  ironRivetsSetup(st, K.rivets);
  const s = ironStats(st); Object.assign(s, { erased: s.erased || 0, falls: s.falls || 0 });
  Object.assign(st.tick, { hidden: false, ride: -1, x: 330, y: 0, face: -1, pose: 'gasp', s: 1, mood: 'cross' });
}

/* --- the step --- */
function ironFallCtl(p, dt) {
  control(p, dt);
  const st = G.mst, ph = st && st.ph;
  if (ph && p.grounded && p.ground === ph.slide) p.vx = Math.max(p.vx, ironFallGold(st) ? IRONFALL.slide.goldV : IRONFALL.slide.v);
}
function ironFallStep(st, dt) {
  const ph = st.ph, ps = G.players;
  ph.t += dt;
  if (st.idle) { ironCoast(st, dt, ph.solids); ironFallCamera(st, dt); return; }
  if (ph.end) { ironFallEnd(st, dt); return; }
  ironFallEraser(st, dt);
  ironFallCrumble(st, dt);
  ironLiftStep(st, ph.walls.map(w => w.lift), dt);
  for (const p of ps) {
    if (ph.fly[p.id]) { ironFallFlight(st, p, dt); continue; }
    ironBody(p, dt, ph.solids, { partner: true, ctl: ironFallCtl });
  }
  ironTrack(st);
  ironFallTickRide(st, dt);
  ironFallLaunch(st, dt);
  ironFallSlideHits(st);
  ironFallWalls(st);
  ironFallFalls(st);
  ironFallKnee(st, dt);
  ironFallCamera(st, dt);
  ironRivetsStep(st, dt);
}
function ironFallMiss(st) { if (ironMiss(st, 'fall') >= IRON.goldAfter) ironGoldOnce(st, 'fall', 'Gold help! The edge slows down, the platforms warn you longer, and the slide is cleared.'); }
/* --- the eraser edge --- */
function ironFallEraser(st, dt) {
  const ph = st.ph, K = IRONFALL;
  if (!ph.exOn) return;
  const minX = Math.min(...G.players.filter(p => p.alive).map(p => p.x + p.w / 2));
  let cap = Infinity;
  for (const l of ph.launch) if (l.st !== 'done') { cap = l.ex; break; }
  if (cap === Infinity && ph.jump.st === 'off') cap = 4150;
  if (cap === Infinity) cap = 4250;
  const v = minX - ph.ex > 430 ? K.ex.catchUp : ironFallGold(st) ? K.ex.goldV : K.ex.v;
  if (ph.ex < cap) ph.ex = Math.min(cap, ph.ex + v * dt);
  // the page under the edge is rubbed out: trim what it reached
  for (const r of ph.solids) {
    if (r.ox0 == null) continue;
    if (ph.ex >= r.x1 - 2) { if (!r.off) { r.off = true; if (r.kind === 'plat') r.st = 'gone'; } }
    else if (ph.ex > r.ox0 && r !== ph.slide) r.x0 = ph.ex;
  }
  for (const l of ph.launch) if (l.bridge && ph.ex >= l.bridge.x1) l.bridge.off = true;
  ph.crumbs = (ph.crumbs || 0) + dt;
  if (ph.crumbs > 0.9) { ph.crumbs = 0; if (Math.abs(ph.ex - st.cam.x - 300) < 500) Sfx.play('ironfallEraser'); }
  // overtaken by the edge
  for (const p of G.players) {
    if (!p.alive || st.safe[p.id] > 0 || ph.fly[p.id]) continue;
    if (p.x + p.w / 2 < ph.ex + 6) {
      const to = ironFallSafeSpot(st, p);
      if (ironClang(st, p, { kind: 'erase', word: 'RUB!', to })) { ironStats(st).erased++; ph.ex = Math.max(K.ex.start, ph.ex - K.ex.back); ironFallMiss(st); ironFallRestore(st); }
    }
  }
}
// after the edge backs off, the plates it had only trimmed come back to their full length
function ironFallRestore(st) {
  const ph = st.ph;
  for (const r of ph.solids) if (r.ox0 != null && !r.off) r.x0 = Math.max(r.ox0, ph.ex);
}
// where a hero pops back to: the last platform they stood on that still exists, else beside the partner
function ironFallSafeSpot(st, p) {
  const ph = st.ph, o = G.players[1 - p.id], L = ph.lastPos[p.id];
  if (L && !L.plat.off && L.plat.st !== 'gone' && L.plat.x1 > ph.ex + 60) return { x: clamp(L.x, Math.max(L.plat.x0, ph.ex + 40) + 12, L.plat.x1 - 12), y: L.plat.slope ? ironFallSlideY(clamp(L.x, L.plat.x0, L.plat.x1)) : L.plat.y0 };
  if (o.alive && o.grounded && o.ground && !o.ground.head && !o.ground.slope) return { x: o.x + o.w / 2 - 20, y: o.ground.y0 };
  const r = ph.solids.find(q => q.kind === 'plat' && !q.off && q.st !== 'gone' && q.x1 > ph.ex + 80);
  return r ? { x: Math.max(r.x0, ph.ex + 60) + 10, y: r.y0 } : { x: ph.ex + 100, y: 0 };
}
/* --- crumbling platforms --- */
function ironFallCrumble(st, dt) {
  const ph = st.ph, K = IRONFALL.crumble;
  for (const p of G.players) {
    const g = p.grounded && p.ground;
    if (g && g.kind === 'plat') { g.touched[p.id] = true; ph.lastPos[p.id] = { x: p.x + p.w / 2, plat: g }; }
    else if (g && g === ph.slide) ph.lastPos[p.id] = { x: IRONFALL.slide.top[0], plat: ph.plats.armtop };
  }
  for (const id in ph.plats) {
    const r = ph.plats[id];
    if (!r.crumble) continue;
    // someone is back behind it (a pop-back): it is whole again, so the way on is never lost
    if (r.st !== 'full' && r.x1 > ph.ex + 20 && G.players.some(p => p.alive && p.x + p.w < r.ox0)) { r.st = 'full'; r.off = false; r.t = 0; r.touched = [false, false]; r.x0 = Math.max(r.ox0, ph.ex); continue; }
    if (r.st === 'gone') continue;
    // it crumbles behind the pair: both stood on it and both are past it now
    if (r.st === 'full' && r.touched[0] && r.touched[1] && G.players.every(p => !p.alive || p.x > r.x1)) { r.t += dt; if (r.t > K.full) { r.st = 'faint'; r.t = 0; Sfx.play('ironfallCrumble'); } }
    else if (r.st === 'faint') { r.t += dt; if (r.t > (ironFallGold(st) ? K.goldFaint : K.faint)) { r.st = 'gone'; r.off = true; Sfx.play('ironfallGone'); } }
  }
}
/* --- falls: below the course is a Clang and a pop-back --- */
function ironFallFalls(st) {
  const ph = st.ph;
  for (const p of G.players) {
    if (!p.alive || ph.fly[p.id]) continue;
    const cx = p.x + p.w / 2, feet = p.y + p.h;
    let low = -999;
    for (const r of ph.solids) { if (r.off || r.x1 < cx - 360 || r.x0 > cx + 360) continue; low = Math.max(low, r.slope ? r.yb : r.y0); }
    if (feet > low + 260) {
      const to = ironFallSafeSpot(st, p);
      if (ironClang(st, p, { kind: 'fall', word: 'WHOOPS!', to })) { ironStats(st).falls++; ph.ex = Math.max(IRONFALL.ex.start, ph.ex - IRONFALL.ex.back); ironFallRestore(st); ironFallMiss(st); }
      else if (st.safe[p.id] > 0) { p.x = to.x - p.w / 2; p.y = to.y - p.h; p.vy = 0; }
    }
  }
}
/* --- Tick rides on a head and shouts directions --- */
function ironFallTickRide(st, dt) {
  const ph = st.ph, T = st.tick;
  if (T.ride < 0) {
    T.pose = 'gasp'; T.face = -1;
    for (const p of G.players) if (p.alive && Math.abs(p.x + p.w / 2 - T.x) < 20 && Math.abs(p.y + p.h - T.y) < 30) {
      T.ride = p.id; ph.exOn = true; Sfx.play('ironfallScoop');
      ironSay(st, 'Thank you! Now RUN. It is rubbing us out!', 2.4, { caption: false });
      ironNews(st, 'Follow the arrows down to Sunny Meadow!');
    }
    return;
  }
  ph.say -= dt;
  if (ph.say <= 0 && !st.say) { ph.say = 8 + (ph.t * 3.7) % 4; ironSay(st, IRONFALL_TICK_LINES[Math.floor(ph.t * 7.3) % IRONFALL_TICK_LINES.length], 2, { caption: false }); }
}
/* --- the launch plates and the chain bridges --- */
function ironFallLaunch(st, dt) {
  const ph = st.ph;
  for (const l of ph.launch) {
    l.squash = Math.max(0, l.squash - dt * 3);
    if (l.st === 'set') {
      const on = G.players.find(p => p.alive && p.grounded && p.ground === ph.plats[l.from] && Math.abs(p.x + p.w / 2 - (l.plate[0] + l.plate[1]) / 2) < 30);
      const pumper = on && G.players[1 - on.id];
      const stomp = pumper && pumper.grounded && pumper.ground === l.pumpS && !l.pumpWas;
      l.pumpWas = !!(pumper && pumper.grounded && pumper.ground === l.pumpS);
      if (stomp && on && !(st.safe[on.id] > 0 && on.stun > 0)) {
        l.st = 'fly'; l.who = on.id; l.squash = 1;
        ph.fly[on.id] = { x0: on.x + on.w / 2, y0: on.y + on.h, x1: l.land, y1: l.toY, t: 0, T: 1.0, l };
        Sfx.play('ironfallSpring'); ironWord(st, 'BOING!', (l.plate[0] + l.plate[1]) / 2, l.y - 40, 24, { life: 1, rise: 14 });
      }
    } else if (l.st === 'wait') {
      const f = G.players[l.who], tb = ph.plats[l.to];
      // back on the near side after all (fell off before throwing it): the plate is ready for another go
      if (f.alive && f.grounded && f.ground && f.x + f.w / 2 < tb.ox0 - 60) { l.st = 'set'; continue; }
      // (whoever runs on without throwing it drags the chain off its post: nobody is left behind)
      if (f.alive && (f.x > tb.x1 - 40 || f.grounded && f.ground === tb && Math.abs(f.x + f.w / 2 - l.post) < 40 && f.input.act)) {
        l.st = 'bridge';
        const a = ph.plats[l.from], b = ph.plats[l.to];
        l.bridge = { x0: a.x1 - 4, x1: b.ox0 + 4, y0: a.y0, y1: a.y0 + 8, one: true, kind: 'bridge' };
        ph.solids.push(l.bridge);
        Sfx.play('ironfallChain'); ironWord(st, 'CLANK!', (a.x1 + b.ox0) / 2, a.y0 - 30, 20, { life: 0.9, rise: 10 });
        ironNews(st, 'The chain is across! ' + NAMES[1 - l.who] + ': run over it.', false, 1.8);
      }
    } else if (l.st === 'bridge') {
      const b = ph.plats[l.to];
      if (G.players.every(p => !p.alive || p.x + p.w / 2 > b.ox0 + 10)) { l.st = 'done'; ironCelebrate(st, 0.3); }
    }
  }
}
// a flight (from a launch plate, or the last jump): a set arc, landing where it should
function ironFallFlight(st, p, dt) {
  const ph = st.ph, f = ph.fly[p.id];
  f.t += dt;
  const k = Math.min(1, f.t / f.T), x = f.x0 + (f.x1 - f.x0) * k, top = Math.min(f.y0, f.y1) - (f.hi || 130);
  const y = (1 - k) * (1 - k) * f.y0 + 2 * (1 - k) * k * (2 * top - (f.y0 + f.y1) / 2) + k * k * f.y1;
  p.x = x - p.w / 2; p.y = y - p.h; p.vx = 0; p.vy = 0; p.grounded = false; p.face = 1;
  if (k >= 1) {
    ph.fly[p.id] = null; p.vy = 0;
    if (f.l) { f.l.st = 'wait'; ph.lastPos[p.id] = { x: f.x1, plat: ph.plats[f.l.to] }; ironNews(st, NAMES[p.id] + ': throw the chain back!'); }
    Sfx.play('land');
  }
}
/* --- the arm slide: loose plates to hop, snapped cables to duck --- */
function ironFallSlideHits(st) {
  const ph = st.ph, S = IRONFALL_SLIDE;
  if (ironFallGold(st)) return;
  for (const p of G.players) {
    if (!p.alive || st.safe[p.id] > 0 || ph.fly[p.id]) continue;
    const cx = p.x + p.w / 2;
    if (cx < S.x0 || cx > S.x1) continue;
    const sy = ironFallSlideY(cx), feet = p.y + p.h;
    for (const b of S.plates) if (Math.abs(cx - b) < 12 && feet > sy - 10) {
      if (ironClang(st, p, { kind: 'plate', word: 'CLONK!', to: { x: IRONFALL.slide.top[0], y: IRONFALL.slide.top[1] } })) { ironStats(st).falls++; ironFallMiss(st); }
    }
    for (const c of S.cables) if (Math.abs(cx - c) < 10 && feet > sy - 34 && !p.crouch) {
      if (ironClang(st, p, { kind: 'cable', word: 'TWANG!', to: { x: IRONFALL.slide.top[0], y: IRONFALL.slide.top[1] } })) { ironStats(st).falls++; ironFallMiss(st); }
    }
  }
}
/* --- the leg's walls: done once both are on top, and open again when somebody climbs or falls back down in front --- */
function ironFallWalls(st) {
  const ph = st.ph;
  for (const w of ph.walls) {
    const top = ph.plats[w.plat];
    if (w.done) { if (G.players.some(p => { const cx = p.x + p.w / 2; return p.alive && p.grounded && p.ground !== top && cx < w.x && cx > w.x - 360 && p.y + p.h > w.top + 4; })) w.done = false; continue; }
    if (G.players.every(p => p.alive && ((p.grounded && p.ground === top) || p.x + p.w / 2 > top.x1))) { w.done = true; if (!w.won) { w.won = true; ironCelebrate(st, 0.3); } }
  }
}
/* --- the last jump off the knee: "ready... JUMP!", both inside the window --- */
function ironFallKnee(st, dt) {
  const ph = st.ph, K = IRONFALL.jump, J = ph.jump, knee = ph.plats.knee;
  const zone = p => p.alive && p.grounded && p.ground === knee && p.x + p.w / 2 > knee.x1 - 150;
  const both = G.players.every(zone);
  const win = ironFallGold(st) ? K.goldWin : K.win;
  for (const p of G.players) { const j = !!p.input.jump; if (j && !J.prev[p.id] && J.st === 'go') J.press[p.id] = J.t; J.prev[p.id] = j; }
  if (J.st === 'off') { if (both) { J.st = 'ready'; J.t = 0; J.press = [null, null]; Sfx.play('ironfallReady'); } return; }
  J.t += dt;
  if (J.st === 'ready' && J.t >= K.ready) { J.st = 'go'; J.t = 0; Sfx.play('ironfallGo'); }
  else if (J.st === 'go') {
    if (J.press[0] != null && J.press[1] != null) {
      // together! the knee buckles and both fly into the meadow
      ph.end = { t: 0 }; ph.meadowOn = true; Sfx.play('ironfallLeap');
      G.players.forEach((p, i) => { ph.fly[p.id] = { x0: p.x + p.w / 2, y0: p.y + p.h, x1: IRONFALL.endX[i], y1: IRONFALL.meadow, t: 0, T: 1.6, hi: 90 }; });
      ironWord(st, 'JUMP!', knee.x1, knee.y0 - 80, 34, { life: 1.2, rise: 20 });
    } else if (J.t >= win) { J.st = 'rest'; J.t = 0; ironMiss(st, 'fall'); ironFallMiss2(st); ironNews(st, 'Together! Both jump on JUMP.'); }
  } else if (J.st === 'rest' && J.t >= K.rest) { J.st = both ? 'ready' : 'off'; J.t = 0; J.press = [null, null]; }
  if (!both && J.st === 'ready') J.st = 'off';
}
function ironFallMiss2(st) { if (ironMissN(st, 'fall') >= IRON.goldAfter) ironGoldOnce(st, 'fall', 'Gold help! The edge slows down, the platforms warn you longer, and the jump window doubles.'); }
/* --- the ending: the flight, the meadow, the hands and the key thump down, Tick climbs down --- */
function ironFallEnd(st, dt) {
  const ph = st.ph, e = ph.end;
  e.t += dt;
  for (const p of G.players) if (ph.fly[p.id]) ironFallFlight(st, p, dt);
  if (e.t > 1.7) for (const p of G.players) { p.x = clamp(p.x, IRONFALL.endX[0] - 80, IRONFALL.endX[1] + 40); p.y = IRONFALL.meadow - p.h; p.vy = 0; p.grounded = true; }
  ph.ex = Math.min(4900, ph.ex + 900 * dt);
  for (const r of ph.solids) if (r.ox0 != null && ph.ex >= r.x1) r.off = true;
  if (e.t > 2.2 && !e.thump) { e.thump = true; Sfx.play('ironfallThump'); if (!reduceMotion) G.shake = Math.max(G.shake, 0.4); ironWord(st, 'THUMP!', IRONFALL.hands, IRONFALL.meadow - 190, 34, { life: 1.2, rise: 10 }); }
  const T = st.tick;
  if (e.t > 2.8 && T.ride >= 0) { const p = G.players[T.ride]; T.ride = -1; T.x = p.x + p.w / 2 + 18; T.y = IRONFALL.meadow; T.pose = 'idle'; T.face = 1; Sfx.play('ironfallScoop'); }
  if (e.t > 3.4 && T.ride < 0) { T.pose = e.t > 4.4 ? 'gasp' : 'point'; T.face = 1; }
  ironFallCamera(st, dt);
  if (e.t > 5.4 && !st.cut) ironPhaseDone(st, { say: 'It stopped one step from your front door. ...That is a big key.' });
}
// the camera: between the two, right and down
function ironFallCamera(st, dt) {
  const ph = st.ph, ps = G.players.filter(p => p.alive);
  if (!ps.length) return;
  const mx = ps.reduce((a, p) => a + p.x + p.w / 2, 0) / ps.length, my = ps.reduce((a, p) => a + p.y + p.h, 0) / ps.length;
  const tx = ph.end ? IRONFALL.camEnd : clamp(mx - 420, -200, 4700), ty = clamp(my - 320, -330, IRONFALL.meadow - 470);
  st.cam.x += (tx - st.cam.x) * Math.min(1, dt * (ph.end ? 1.6 : 2.6)); st.cam.y += (ty - st.cam.y) * Math.min(1, dt * 2.6);
}

/* --- the plan --- */
function ironFallPlan(st) {
  const ph = st.ph, ps = G.players, out = [{}, {}], T = st.tick;
  if (ph.end) return [{ why: 'end' }, { why: 'end' }];
  if (T.ride < 0) {
    const g = Math.abs(ps[0].x - T.x) <= Math.abs(ps[1].x - T.x) ? 0 : 1;
    out[g] = { why: 'run', x: T.x, say: 'Scoop up Tick: walk into him!' }; out[1 - g] = { why: 'run', x: T.x - 50 };
    return out;
  }
  // a launch plate not yet done, that both have reached the platform of (or are heading to)
  for (const l of ph.launch) {
    if (l.st === 'done') continue;
    const from = ph.plats[l.from], f = l.who, pmp = 1 - f;
    if (l.st === 'set') {
      const onPlate = ps[f].grounded && ps[f].ground === from && Math.abs(ps[f].x + ps[f].w / 2 - (l.plate[0] + l.plate[1]) / 2) < 30;
      out[f] = { why: 'plate', x: (l.plate[0] + l.plate[1]) / 2, say: onPlate ? 'Wait on the spring plate...' : 'Stand on the spring plate!' };
      out[pmp] = { why: onPlate ? 'pump' : 'pumpwait', x: onPlate ? (l.pump[0] + l.pump[1]) / 2 : l.pump[1] + 22, say: onPlate ? 'Jump on the foot pump!' : 'Wait by the foot pump.' };
    } else if (l.st === 'fly') { out[f] = { why: 'end' }; out[pmp] = { why: 'pumpwait', x: l.pump[1] + 30 }; }
    else if (l.st === 'wait') { out[f] = { why: 'throw', x: l.post, hold: 'act', say: 'Throw the chain back! (' + ironKey(f, 'act') + ' at the post)' }; out[pmp] = { why: 'pumpwait', x: from.x1 - 20, say: 'Wait for the chain.' }; }
    else { out[pmp] = { why: 'run', x: l.land + 30, say: 'Run across the chain!' }; out[f] = { why: 'wait', x: l.land + 60 }; }
    out.launch = l;
    return out;
  }
  // a wall of the leg
  const w = ph.walls.find(q => !q.done);
  if (w && ps.every(p => w.x - (p.x + p.w / 2) < 360)) {
    const top = ph.plats[w.plat], climb = w.first, step = 1 - climb, cp = ps[climb], sp = ps[step], L = w.lift;
    // up: on the leg above the wall (or already past it)
    const up = p => (p.grounded && p.ground === top) || (p.x + p.w / 2 > w.x + 4 && !ironLiftOn(L, p));
    const ride = id => ironLiftOn(L, ps[id]) && L.h >= ironLiftFull(L) - 2 ? { why: 'off', x: w.x + 24, say: 'Step onto the leg!' }
      : { why: 'ride', x: L.x0 + IRON.lift.w / 2, lift: L, say: 'Stand on the steam lift!' };
    if (!up(cp) && !up(sp)) {
      out[step] = { why: 'valve', x: L.low, lift: L, hold: 'act', say: ironLiftOn(L, cp) ? 'Hold ' + ironKey(step, 'act') + ' at the lever: lift ' + NAMES[climb] + ' up!' : 'Go to the lever by the lift.' };
      out[climb] = ride(climb);
    } else {
      const a = up(cp) ? climb : step, b = 1 - a;
      out[a] = { why: 'valve', x: L.high, lift: L, hold: 'act', say: ironLiftOn(L, ps[b]) ? 'Hold ' + ironKey(a, 'act') + ' at the top lever: lift ' + NAMES[b] + ' up!' : 'Go to the top lever.' };
      out[b] = ride(b);
    }
    out.wall = w;
    return out;
  }
  // the knee
  const knee = ph.plats.knee;
  if (ps.every(p => p.x + p.w / 2 > knee.x0 - 300)) {
    const J = ph.jump;
    for (const id of [0, 1]) out[id] = { why: 'knee', x: knee.x1 - 40 - id * 50, say: J.st === 'go' ? 'JUMP!' : J.st === 'ready' ? 'Ready...' : 'To the edge of the knee: jump together!' };
    return out;
  }
  for (const id of [0, 1]) out[id] = { why: 'run', x: knee.x1 - 60 - id * 40 };
  return out;
}
// the button prompts and pointers of the moment, one a player
function ironFallAsks(st) {
  const ph = st.ph, P = ironFallPlan(st), T = st.tick, S = IRONFALL_SLIDE; if (ph.end) return null;
  return G.players.map((p, id) => {
    const q = P[id] || {}, w = q.why, cx = p.x + p.w / 2, pt = (x, y, text) => { HUD.point(x, y, { id, text }); return null; };
    if (!p.alive || ph.fly[id]) return null;
    if (T.ride < 0) return q.say ? pt(T.x, T.y - 46, 'Pick up Tick') : null;
    // on the way down the arm: what comes next
    if (p.grounded && p.ground === ph.slide && !ironFallGold(st)) {
      const c = S.cables.find(x => x > cx - 14 && x - cx < 210), b = S.plates.find(x => x > cx && x - cx < 170);
      return b && (!c || b < c) ? ['jump', 'Hop!'] : c ? ['down', 'Duck!'] : null;
    }
    if (w === 'plate') return Math.abs(cx - q.x) > 28 ? pt(q.x, p.ground ? p.ground.y0 - 30 : p.y, 'Spring plate') : null;
    if (w === 'pump') return p.grounded && Math.abs(cx - q.x) < 56 && p.ground !== P.launch.pumpS ? ['jump', 'Onto the pump!'] : pt(q.x, P.launch.y - 40, 'Jump on the pump');
    if (w === 'throw') return Math.abs(cx - q.x) > 38 ? pt(q.x, P.launch.toY - 96, 'Chain') : ['act', 'Throw the chain'];
    if (w === 'valve' || w === 'ride' || w === 'off') return IS.liftAsk(st, id, q);
    if (w === 'knee') { const J = ph.jump; return J.st === 'go' ? ['jump', 'Together!'] : J.st === 'off' && Math.abs(cx - q.x) > 60 ? pt(q.x, ph.plats.knee.y0 - 40 - id * 52, 'To the edge') : null; }
    return null;
  });
}
// what the heroes do with their hands
function ironFallHero(st, p) {
  const ph = st.ph, cx = p.x + p.w / 2, f = ph.fly[p.id];
  if (f) return { pose: 'cheer', mood: ph.end ? 'happy' : 'wow', rot: f.l ? 0 : Math.sin(Math.min(1, f.t / f.T) * 6.283) * 0.35 };
  if (ph.end) return ph.end.t > 2.2 ? { mood: 'wow', gaze: [0.9, -0.3] } : null;
  if (p.grounded && p.ground === ph.slide) return p.crouch ? { pose: 'crouch', tilt: 0.42 } : { pose: 'sit', tilt: 0.5, mood: 'wow' };
  const w = ph.walls.find(q => !q.done && p.input.act && ironLiftAt(q.lift, p)); if (w) { const x = (Math.abs(cx - w.lift.low) < Math.abs(cx - w.lift.high) ? w.lift.low : w.lift.high) - cx; return { hands: [[x - 3, -34], [x + 4, -30]], face: x < 0 ? -1 : 1, mood: 'fierce' }; }
  if (cx < ph.ex + 150) return { mood: 'scared' };
  return null;
}

IRON_PHASES.fall = {
  setup(st, L) { ironFallSetup(st, L); },
  step(st, dt) { ironFallStep(st, dt); },
  plan(st) { return ironFallPlan(st); },
  pictures() { IC.linkSp(false, 10); IC.linkSp(true, 10); IFA.slat(); },
  busy(st, p) { const ph = st.ph; return !!ph.end || !!(p && ph.fly[p.id]); },
  labels(st) {
    const ph = st && st.ph;
    if (!ph || !ph.launch) return ['throw', 'throw'];
    const P = ironFallPlan(st);
    return [0, 1].map(id => (P[id] && P[id].why === 'valve' ? 'lever' : 'throw'));
  },
  asks(st) { return ironFallAsks(st); },
  hero(st, p) { return ironFallHero(st, p); },
  // both heroes and where they go next; at the end the meadow from the giant's key to the front door
  eye(st) {
    const ph = st.ph; if (ph.end) { const y = Math.max(...G.players.map(p => p.y)); return { x: clamp(4620 + ph.end.t * 190, 4620, 4930), y: Math.min(1126, y + 130), z: 0.9, rate: ph.end.t < 1.8 ? 9 : 3.6 }; }
    const l = ph.launch.find(q => q.st !== 'done'), near = l && G.players.every(p => p.alive && p.x > ph.plats[l.from].ox0 - 60);
    return { z: 1.18, min: 0.84, pad: [190, 104], dx: 50, keep: near ? [[l.pump[0] - 50, l.y - 150, l.land + 60, l.y + 60]] : [], box: [-240, -420, 5460, 1430], rate: 3.4 };
  },
  sky(st) { IFA.skyAll(st); },
  back(st) { IFA.back(st); },
  draw(st) { IFA.draw(st); },
  top(st) { IFA.top(st); },
  music() { return { song: 'ironfall', amb: 'ironMeadow' }; },
  stat(st) { const s = st.stats.fall; return s ? { label: 'Rubbed out', value: (s.erased || 0) + (s.falls || 0) } : null; },
};

/* --- sounds --- */
Sfx.extra.ironfallEraser = function () { this.noise(0.5, { type: 'bandpass', f: 1200, to: 900, vol: 0.02, a: 0.1 }); };
Sfx.extra.ironfallCrumble = function () { this.noise(0.3, { type: 'highpass', f: 2500, vol: 0.025 }); this.tone(500, 0.2, 'triangle', 0.015, 300); };
Sfx.extra.ironfallGone = function () { this.noise(0.35, { type: 'bandpass', f: 1600, to: 600, vol: 0.03 }); };
Sfx.extra.ironfallScoop = function () { this.tone(600, 0.08, 'triangle', 0.03, 900); this.tone(900, 0.1, 'triangle', 0.03, 1200, 0.08); };
Sfx.extra.ironfallSpring = function () { this.tone(180, 0.35, 'triangle', 0.06, 720); this.tone(240, 0.3, 'sine', 0.03, 900, 0.03); };
Sfx.extra.ironfallChain = function () { for (let k = 0; k < 5; k++) this.tone(1100 + k * 90, 0.04, 'square', 0.015, null, k * 0.05); };
Sfx.extra.ironfallReady = function () { this.tone(440, 0.15, 'sine', 0.03); this.tone(440, 0.15, 'sine', 0.03, null, 0.5); };
Sfx.extra.ironfallGo = function () { this.tone(660, 0.3, 'sine', 0.04); };
Sfx.extra.ironfallLeap = function () { this.tone(330, 1.2, 'triangle', 0.04, 880); this.noise(1.2, { type: 'lowpass', f: 800, to: 2400, vol: 0.02, a: 0.3 }); };
Sfx.extra.ironfallThump = function () { this.tone(70, 0.6, 'sine', 0.1, 35); this.noise(0.5, { type: 'lowpass', f: 400, to: 100, vol: 0.06 }); };

ironRoom('fall', {
  jobs: {
    both: { act: ['throw', 'lever'], legend: '<kbd>A</kbd><kbd>D</kbd> move <kbd>W</kbd> jump <kbd>S</kbd> duck <kbd>F</kbd> lever, throw the chain',
      howTo: ['On the arm slide, duck under the snapped cables.', 'The last jump: both jump together on JUMP!'] },
  },
  act: { label: 'throw', labels: ['throw', 'throw'] },
  tip: IRON_PARTS.fall.tip,
});
