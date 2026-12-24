/* Pip & Bo - Level 40-1 The Iron Colossus: Part 1 'chase' (Under the Feet). */
'use strict';

/* ===== 40-1 Part 1: Under the Feet (IRON_PHASES.chase) ===============================================================
   Run after a giant across Pyramid Sands. Its feet land ahead of you and behind you; at the end you grab the chain
   dragging from its heel and it tows you up to its ankle.
   THE STRIDE: one footfall every IRONCHASE.stride s (the music's bar). The landing spot's shadow grows for `tell` s with
   a small "thoo..." word, then the foot lands: THOOM. Under it when it lands: a Clang (squashed flat, popped back out).
   It stays planted for `plant` s (a wall nobody gets through), then lifts, raining sand and stones for a second
   (a stone on the head: a stumble). Every landing sends a GROUND WAVE both ways (420 px/s): on the ground when it
   reaches you, you are tossed back ("Whoa!", no Clang); jump just before it and you ride it: a WAVE HOP, a free leap.
   THE CAMERA follows the slower hero (at most the giant's pace, `v`); nobody is pushed by the screen edge. The landing
   spots follow a pattern on the screen, so standing still is never safe for long.
   THREE STRETCHES with a flag between (the stomps pause `flagPause` s at a flag; the flags are safe spots):
     1 Open dunes       shadows and wave hops; toppled obelisks lie as ramps (rivets over them).
     2 Trampled ruins   temple walls too high to jump: a STEAM LIFT at each (one rides, one holds the low lever;
                        then the one on top holds the high lever for the other; the same hero rides first at every wall);
                        cracks open in the ground after each footfall (jump them); pillars lean (1 s) and topple.
                        The feet never land near a wall someone is climbing.
     3 The heel chain   the chain's ring drags on the sand ahead. One grabs it (action), the other must take their hand
                        (action next to them) inside `chain.wait` s or the first lets go. Then both are towed for
                        `tow.T` s: ▲ hops over rocks and cacti, ▼ ducks under bone arches; every footfall the chain
                        whips them up in an arc (▲ at the top of the arc: higher, for a rivet). Then it reels them up.
   FAILS. Clangs: under a landing foot, under a toppling pillar, down a crack, into a rock / cactus / arch on the tow.
   GOLD HELP after IRON.goldAfter Clangs in one stretch: the shadows show `goldTell` s ahead and the waves only toss 40 px.
   Rivets: 10 (3 over obelisks, 4 in the ruins, 3 at the tops of the chain's whips).
   Stats (st.stats.chase): hops, tossed, stomped.   Names: ironChase* / IRONCHASE*, sounds ironchase*. */
const IRONCHASE = {
  gy: 450, rubble: [46, 72], ramp: [14, 262, 8, 74],   // (an obelisk's face: from x to x, from this high to that high)
  v: 116, lead: 170, rightPad: 34, leftPad: 6,
  stride: 3, tell: 1.7, goldTell: 2.2, plant: 1.0, lift: 0.55, rain: 1.0, flagPause: 2,
  foot: { s: 0.8, w: 594, h: 248 },
  wave: { v: 420, reach: 560, toss: 270, goldToss: 140, hopWin: 0.42, hopVx: 330, hopVy: 380 },
  // where each landing's heel falls, in screen x (the zone is foot.w wide): a pattern, so standing still never works
  pattern: [360, -260, 180, 420, -120, 260, -330, 400, 80, -200],
  far: [-500, 700],                     // the only landings allowed near a wall being climbed, or at the chain
  flags: [3300, 6500],
  obelisks: [[760, 0], [1480, 1], [2280, 0]],
  walls: [3900, 4800, 5700], wallW: 110, wallH: 150,
  cracks: [3560, 4180, 4600, 5080, 5500, 6020], crackW: 46,
  pillars: [4460, 5360, 6260], pillarLen: 200,
  ruins: [3300, 6500],
  chain: { x0: 6900, v: 70, wait: 6, grab: 38, hand: 46 },
  tow: { v: 300, T: 20, whipVy: 760, topVy: 380, hopVy: 640, hopAt: [34, 160] },
  // the tow's obstacles: [kind, the time (s into the tow) it reaches the front hero]. Kept clear of each whip's arc
  // (a whip every stride, airborne about 0.8 s, 1.2 s with the high jump at the top)
  towStuff: [['rock', 1.6], ['cactus', 4.9], ['arch', 7.4], ['cactus', 10.4], ['cactus', 11.3], ['arch', 13.5], ['rock', 16.6], ['arch', 19.4]],
  rivets: [[860, 360], [1620, 330], [2420, 350], [3930, 270], [4820, 270], [5720, 270], [5250, 370]],
};
const ironChaseGY = () => IRONCHASE.gy;
const ironChaseStretch = (x) => (x < IRONCHASE.flags[0] ? 0 : x < IRONCHASE.flags[1] ? 1 : 2);

function ironChaseSetup(st, L) {
  const ph = st.ph, K = IRONCHASE, gy = ironChaseGY();
  ph.first = L.def.first || 0;
  ph.t = 0; ph.strideT = 1.6; ph.pat = 0; ph.feet = [{ id: 0, state: 'air', t: 0, x: 0 }, { id: 1, state: 'air', t: 0, x: 0 }]; ph.next = 0;
  ph.waves = []; ph.rain = []; ph.dust = []; ph.flagAt = -1; ph.pauseT = 0; ph.stretch = 0; ph.jumpAt = [-9, -9];
  ph.obelisks = K.obelisks.map(([x, k]) => ({ x, k }));
  ph.walls = K.walls.map((x, i) => ({ x, i, done: false, first: ph.first,
    lift: ironLiftMake({ x0: x - IRON.lift.w, base: gy, top: gy - K.wallH, low: x - IRON.lift.w - IRON.lift.gap, high: x + 62 }) }));
  ph.cracks = K.cracks.map(x => ({ x, open: false, t: 0 }));
  ph.pillars = K.pillars.map(x => ({ x, state: 'up', t: 0 }));
  ph.chain = { x: K.chain.x0, state: 'drag', who: -1, t: 0, tries: 0 };
  ph.tow = null; ph.reel = null; ph.wordT = 0;
  ph.safeX = 120;
  ironChaseBuild(ph);
  const ps = G.players;
  ps.forEach((p, k) => Object.assign(p, { x: 110 + k * 46 - p.w / 2, y: gy - p.h, vx: 0, vy: 0, face: 1, grounded: true, alive: true }));
  st.cam = { x: 0, y: 0 };
  const R = K.rivets.slice();
  for (let i = 0; i < 3; i++) R.push([-9999, -9999]);   // (the three on the chain's whips are placed when the tow starts)
  ironRivetsSetup(st, R);
  const s = ironStats(st); Object.assign(s, { hops: s.hops || 0, tossed: s.tossed || 0, stomped: s.stomped || 0 });
  Object.assign(st.tick, { hidden: true });
}
// the static world: the ground (with the open cracks as gaps), walls, obelisk ramps, fallen pillars, planted feet
function ironChaseBuild(ph) {
  const K = IRONCHASE, gy = ironChaseGY(), S = [];
  const gaps = ph.cracks.filter(c => c.open).map(c => [c.x - K.crackW / 2, c.x + K.crackW / 2]).sort((a, b) => a[0] - b[0]);
  let x = -400;
  for (const [a, b] of gaps) { S.push({ x0: x, y0: gy, x1: a, y1: gy + 90, kind: 'ground' }); x = b; }
  S.push({ x0: x, y0: gy, x1: 40000, y1: gy + 90, kind: 'ground' });
  for (const w of ph.walls) {
    S.push({ x0: w.x, y0: gy - K.wallH, x1: w.x + K.wallW, y1: gy, kind: 'wall', wall: w });
    S.push({ x0: w.x + K.wallW, y0: gy - K.rubble[1], x1: w.x + K.wallW + K.rubble[0], y1: gy, kind: 'rubble' });
    S.push(w.lift.solid);
  }
  for (const o of ph.obelisks) { const [a, b, u, v] = K.ramp; S.push({ slope: true, x0: o.x + a, x1: o.x + b, ya: gy - u, yb: gy - v, kind: 'obelisk', one: true }); }
  for (const pl of ph.pillars) if (pl.state === 'down') S.push({ x0: pl.x - K.pillarLen, y0: gy - 30, x1: pl.x - 6, y1: gy, kind: 'pillar' });
  for (const f of ph.feet) if (f.state === 'planted') S.push({ x0: f.x, y0: gy - K.foot.h, x1: f.x + K.foot.w, y1: gy, kind: 'foot' });
  ph.solids = S;
}
const ironChaseTell = st => (ironHasGold(st, 'stretch' + st.ph.stretch) ? IRONCHASE.goldTell : IRONCHASE.tell);
// a landing zone [x0, x1] (world) clashes with a wall someone has yet to climb, or with the chain set piece
function ironChaseCalm(ph, x0, x1) {
  const K = IRONCHASE;
  for (const w of ph.walls) if (!w.done && x1 > w.x - 600 && x0 < w.x + K.wallW + 200) return true;
  // at the chain: no landing near the ring, and none at all once someone holds it
  if (ph.stretch === 2) return ph.chain.state !== 'drag' || (x1 > ph.chain.x - 260 && x0 < ph.chain.x + 140);
  return false;
}
// a fair landing: every hero can run out of the zone (to a side that is still on screen when it lands, and with no wall
// in the way) in the tell, after a person's reaction time, in which they run on the way they were going
function ironChaseFair(st, x, tell) {
  const K = IRONCHASE, a = st.cam.x + (st.ph.camV || 0) * tell + K.leftPad + PW / 2 + 2, b = st.cam.x + W - K.rightPad - PW / 2 - 2, gy = ironChaseGY();
  const L = x - 8, R = x + K.foot.w + 8, run = PHYS.maxRun * Math.max(0.2, tell - 0.5);
  return G.players.every(p => {
    if (!p.alive) return true;
    const cx = p.x + p.w / 2;
    if (cx < L || cx > R) return true;
    if (p.y + p.h <= gy - K.foot.h) return true;
    const wall = st.ph.walls.some(w => cx > w.x + K.wallW && L < w.x + K.wallW + PW / 2);
    return (L >= a && !wall && cx + Math.max(0, p.vx) * 0.3 - L < run) || (R <= b && R - cx - Math.min(0, p.vx) * 0.3 < run);
  });
}
function ironChaseStomp(st) {
  const ph = st.ph, K = IRONCHASE;
  if (ph.stretch === 2) ph.next = 0;   // (the right boot hangs in its stride there: it drags the chain)
  const f = ph.feet[ph.next];
  if (f.state !== 'air') return;
  const tell = ironChaseTell(st);
  let L = K.pattern[ph.pat % K.pattern.length]; ph.pat++;
  let x = null;
  for (let k = 0; k <= 16 && x == null; k++) {
    const d = (k % 2 ? 1 : -1) * Math.ceil(k / 2) * 60, c = st.cam.x + L + d;
    if (!ironChaseCalm(ph, c, c + K.foot.w) && ironChaseFair(st, c, tell)) x = c;
  }
  if (x == null) {
    const alt = K.far.map(l => st.cam.x + l).find(a => !ironChaseCalm(ph, a, a + K.foot.w) && ironChaseFair(st, a, tell));
    if (alt == null) return;
    x = alt;
  }
  ph.next = 1 - ph.next;
  Object.assign(f, { state: 'tell', t: 0, x, tell });
  Sfx.play('ironStompTell');
  ironWord(st, 'thoo...', x + K.foot.w / 2, ironChaseGY() + 46, 16, { life: f.tell, grow: 1.1, key: 'thoo' + f.id, rot: -0.04 });
}
function ironChaseLand(st, f) {
  const ph = st.ph, K = IRONCHASE, gy = ironChaseGY();
  f.state = 'planted'; f.t = 0;
  Sfx.play('ironStomp'); rumble(0, 0.9, 0.6, 300); rumble(1, 0.9, 0.6, 300);
  if (!reduceMotion) G.shake = Math.max(G.shake, 0.32);
  ironWord(st, 'THOOM!', f.x + K.foot.w / 2, gy - K.foot.h - 30, 46, { life: 1.0, grow: 0.25, rise: 10 });
  let near = false;
  for (const p of G.players) {
    if (!p.alive) continue;
    const cx = p.x + p.w / 2;
    if (cx > f.x - 4 && cx < f.x + K.foot.w + 4 && p.y + p.h > gy - K.foot.h) {
      // out the nearer side that is on screen
      const L = f.x - 40, R = f.x + K.foot.w + 40;
      const tx = (cx - f.x < f.x + K.foot.w - cx && L > st.cam.x + 20) || R > st.cam.x + W - 20 ? Math.max(st.cam.x + 24, L) : R;
      if (ironClang(st, p, { to: { x: tx, y: gy }, kind: 'stomp', word: 'CLANG!' })) { ironStats(st).stomped++; if (ironMiss(st, 'stretch' + ph.stretch) >= IRON.goldAfter) ironChaseGold(st); }
    }
    if (cx > f.x - 140 && cx < f.x + K.foot.w + 140) near = true;
  }
  if (near) ironImpact(st, 'THOOM');
  (ph.birds || (ph.birds = [])).push({ x: f.x + K.foot.w * (0.3 + ironRand() * 0.4), y: 170 + ironRand() * 60, t: 0, n: 5 + Math.floor(ironRand() * 6), seed: 30 + Math.floor(ironRand() * 50) });
  if (ph.birds.length > 3) ph.birds.shift();
  // waves out both ways, dust at both ends
  ph.waves.push({ x: f.x - 6, dir: -1, t: 0, hit: [false, false] }, { x: f.x + K.foot.w + 6, dir: 1, t: 0, hit: [false, false] });
  Sfx.play('ironchaseWaveRumble');
  // the downdraft: sand blown out in rolling billows from under the heel and the toes
  ph.dust.push({ x: f.x - 10, y: gy - 14, t: 0, dir: -1, r: 22 }, { x: f.x + 30, y: gy - 6, t: 0, dir: -1, r: 13 }, { x: f.x + K.foot.w + 10, y: gy - 16, t: 0, dir: 1, r: 26 }, { x: f.x + K.foot.w - 40, y: gy - 6, t: 0, dir: 1, r: 15 });
  // cracks open in the ruins after a footfall
  if (ph.stretch === 1) for (const c of ph.cracks) {
    if (c.open || c.x < st.cam.x + 90 || c.x > st.cam.x + W - 60) continue;
    if (G.players.some(p => Math.abs(p.x + p.w / 2 - c.x) < 54)) continue;
    if (ph.walls.some(w => !w.done && w.x - c.x > -40 && w.x - c.x < 320)) continue;   // never in the way of a wall climb
    c.open = true; c.t = 0; Sfx.play('ironchaseCrackOpen'); ironWord(st, 'KRAK!', c.x, gy - 30, 20, { life: 0.8 });
  }
  // the chain whips on the tow
  ironChaseBuild(ph);
}
function ironChaseGold(st) {
  ironGoldOnce(st, 'stretch' + st.ph.stretch, 'Gold help! The shadows show earlier and the waves are gentler.');
}
function ironChaseStep(st, dt) {
  const ph = st.ph, K = IRONCHASE, gy = ironChaseGY(), ps = G.players;
  ph.t += dt;
  if (ph.reel) { ironChaseReelStep(st, dt); return; }
  if (ph.tow) { ironChaseTowStep(st, dt); return; }
  if (st.idle) { ironCoast(st, dt, ph.solids); return; }
  // which stretch: the slower hero's
  const rear = Math.min(ps[0].x, ps[1].x) + PW / 2;
  ph.stretch = Math.max(ph.stretch, ironChaseStretch(rear));
  // flags: both past one -> a safe spot, and the stomps pause
  for (let i = 0; i < K.flags.length; i++) if (ph.flagAt < i && ps.every(p => p.x + p.w / 2 > K.flags[i])) {
    ph.flagAt = i; ph.pauseT = K.flagPause; ph.safeX = K.flags[i] + 30; Sfx.play('flag'); ironNews(st, i === 0 ? 'Flag! The trampled ruins are next.' : 'Flag! There is its heel chain. Grab it!');
  }
  if (ph.pauseT > 0) ph.pauseT -= dt;
  // the stride
  if ((ph.strideT -= dt) <= 0) { ph.strideT += K.stride; if (ph.pauseT <= 0) ironChaseStomp(st); }
  for (const f of ph.feet) {
    f.t += dt;
    if (f.state === 'tell' && f.t >= f.tell) ironChaseLand(st, f);
    else if (f.state === 'planted' && f.t >= K.plant) { f.state = 'lift'; f.t = 0; ironChaseBuild(ph); ironChaseRain(st, f); }
    else if (f.state === 'lift' && f.t >= K.lift) { f.state = 'air'; f.t = 0; }
  }
  // the heroes
  ironLiftStep(st, ph.walls.map(w => w.lift), dt);
  for (const p of ps) {
    const was = p.grounded;
    ironBody(p, dt, ph.solids, { partner: true, ctl: ph.chain.who === p.id ? ironChaseHeld : null });
    // up on a wall while the partner is still below: the far edge catches your feet, so nobody slips off by accident (a jump goes over)
    const wl = was && p.vy >= 0 && ph.walls.find(q => !q.done && p.x + p.w / 2 > q.x && p.x < q.x + K.wallW && Math.abs(p.y + p.h - (gy - K.wallH)) < 14);
    if (wl && ps[1 - p.id].y + ps[1 - p.id].h > gy - K.wallH + 10 && p.x + p.w > wl.x + K.wallW) { p.x = wl.x + K.wallW - p.w; p.vx = Math.min(0, p.vx); }
    if (was && !p.grounded && p.vy < -300) ph.jumpAt[p.id] = ph.t;
    // the screen edges (the camera never pushes; it waits for the slower hero)
    if (p.x < st.cam.x + K.leftPad) {
      p.x = st.cam.x + K.leftPad; p.vx = Math.max(0, p.vx);
      if (ph.walls.some(q => p.x + p.w > q.x + 1 && p.x < q.x + K.wallW - 1) && p.y + p.h > gy - K.wallH + 4) { p.y = gy - K.wallH - p.h; p.vy = 0; }   // (never into a wall: up on top of it)
    }
    if (p.x + p.w > st.cam.x + W - K.rightPad) { p.x = st.cam.x + W - K.rightPad - p.w; p.vx = Math.min(0, p.vx); }
    // down a crack
    if (p.y + p.h > gy + 40 && p.alive) {
      const c = ph.cracks.find(q => q.open && Math.abs(q.x - (p.x + p.w / 2)) < 60);
      if (ironClang(st, p, { to: { x: (c ? c.x : p.x) - 70, y: gy }, kind: 'crack', word: 'CLANG!' }) && ironMiss(st, 'stretch' + ph.stretch) >= IRON.goldAfter) ironChaseGold(st);
      else if (p.y > gy + 200) { p.x = (c ? c.x : p.x) - 70; p.y = gy - p.h; p.vy = 0; }
    }
  }
  ironChaseWaves(st, dt);
  ironChaseRainStep(st, dt);
  ironChasePillars(st, dt);
  for (const w of ph.walls) {
    // (whoever climbs or drops down in front of it again needs the lift once more)
    if (w.done) { if (ps.some(p => { const cx = p.x + p.w / 2; return p.alive && p.grounded && cx < w.x && cx > w.x - 380 && !ironChaseUp(w, p); })) w.done = false; }
    else if (ps.every(p => p.x > w.x + K.wallW - 4 || ironChaseUp(w, p))) { w.done = true; if (!w.won) { w.won = true; ironCelebrate(st, 0.6); if (ph.walls.filter(q => q.done).length < ph.walls.length) ironNext(st); } }
  }
  for (const c of ph.cracks) c.t += dt;
  if (ph.birds) for (const b of ph.birds) b.t += dt;
  for (const d of ph.dust) d.t += dt;
  if (ph.dust.length && ph.dust[0].t > 1.2) ph.dust = ph.dust.filter(d => d.t <= 1.2);
  // the camera: at most the giant's pace, never past the slower hero
  const want = Math.min(ps[0].x, ps[1].x) - K.lead;
  const was = st.cam.x;
  st.cam.x = Math.max(st.cam.x, Math.min(st.cam.x + K.v * dt, want));
  // (it only goes back for somebody who is down in front of a wall again: the lever there has to be in the picture)
  const again = ph.walls.find(w => w.won && !w.done && ps.some(p => p.x + p.w / 2 < w.x));
  if (again) st.cam.x = Math.max(st.cam.x - K.v * 1.5 * dt, Math.min(st.cam.x, again.lift.low - 90));
  ph.camV = (ph.camV || 0) + ((st.cam.x - was) / dt - (ph.camV || 0)) * Math.min(1, dt * 6);   // (px a second, smoothed)
  // the chain
  ironChaseChain(st, dt);
  ironRivetsStep(st, dt);
}
// a hero holding the chain's ring: dragged along, skiing; ▲ hops
function ironChaseHeld(p, dt) {
  const ph = G.mst.ph;
  const real = p.input;
  p.input = Object.assign({}, real, { left: false, right: false });
  try { control(p, dt); } finally { p.input = real; }
  p.vx = (ph.chain.x - 12 - (p.x + p.w / 2)) / Math.max(dt, 0.02) * 0.5;
}
function ironChaseWaves(st, dt) {
  const ph = st.ph, K = IRONCHASE, gy = ironChaseGY();
  for (const w of ph.waves) {
    if (w.dead) continue;
    const x0 = w.x; w.x += w.dir * K.wave.v * dt; w.t += dt;
    // a wave runs out after `reach` px, and a temple wall stops it (so a lift at a wall is never shaken apart)
    if (w.t * K.wave.v > K.wave.reach || ph.walls.some(q => (x0 - q.x - K.wallW / 2) * (w.x - q.x - K.wallW / 2) <= 0)) { w.dead = true; continue; }
    for (const p of G.players) {
      if (!p.alive || w.hit[p.id] || ph.chain.who === p.id) continue;
      const cx = p.x + p.w / 2;
      if ((x0 - cx) * (w.x - cx) > 0) continue;
      w.hit[p.id] = true;
      if (!p.grounded && p.y + p.h > gy - 70) {
        if (ph.t - ph.jumpAt[p.id] < K.wave.hopWin + 0.25) {
          // a WAVE HOP: a free forward leap
          p.vy = Math.min(p.vy, -K.wave.hopVy); p.vx = w.dir * K.wave.hopVx; p.carryVx = w.dir * K.wave.hopVx;
          ironStats(st).hops++; Sfx.play('ironchaseWaveHop', p.id); ironPop(st, cx, p.y - 8, 'WAVE HOP!', { size: 13 });
        }
      } else if (p.grounded && p.y + p.h >= gy - 2 && !(p.ground && (p.ground.kind === 'wall' || p.ground.kind === 'lift'))) {
        const toss = ironHasGold(st, 'stretch' + ph.stretch) ? K.wave.goldToss : K.wave.toss;
        knock(p, w.dir * toss, -230, 0.25, 0.3);
        ironStats(st).tossed++; IRON_OUTFIT.dusty[p.id] = 3; ironPop(st, cx, p.y - 8, 'WHOA!', { size: 13 });
      }
    }
  }
  if (ph.waves.some(w => w.dead || w.t > 3)) ph.waves = ph.waves.filter(w => !w.dead && w.t <= 3);
}
// sand and stones falling off a lifted sole for IRONCHASE.rain s
function ironChaseRain(st, f) {
  const ph = st.ph, K = IRONCHASE;
  for (let i = 0; i < 26; i++) ph.rain.push({ x: f.x + 20 + ironRand() * (K.foot.w - 40), y: ironChaseGY() - K.foot.h * 0.2 - ironRand() * 40, vy: 40 + ironRand() * 120, big: ironRand() < 0.22, delay: ironRand() * K.rain, t: 0 });
  Sfx.play('ironchaseSandRain');
}
function ironChaseRainStep(st, dt) {
  const ph = st.ph, gy = ironChaseGY();
  for (const r of ph.rain) {
    r.t += dt; if (r.t < r.delay) continue;
    r.vy += 900 * dt; r.y += r.vy * dt;
    if (r.big && !r.done) for (const p of G.players) {
      if (!p.alive || st.safe[p.id] > 0) continue;
      if (Math.abs(p.x + p.w / 2 - r.x) < 13 && r.y > p.y && r.y < p.y + 12) { r.done = true; p.stun = Math.max(p.stun, 0.3); p.vx *= 0.3; ironPop(st, r.x, p.y - 6, 'BONK', { size: 11 }); Sfx.play('bonk'); }
    }
  }
  if (ph.rain.length && ph.rain.some(r => r.y > gy + 10)) ph.rain = ph.rain.filter(r => r.y <= gy + 10 && !r.done);
}
function ironChasePillars(st, dt) {
  const ph = st.ph, K = IRONCHASE, gy = ironChaseGY();
  for (const pl of ph.pillars) {
    pl.t += dt;
    const near = G.players.some(p => p.alive && pl.x - (p.x + p.w / 2) < 300 && pl.x - (p.x + p.w / 2) > 60);
    if (pl.state === 'up' && near) { pl.state = 'lean'; pl.t = 0; Sfx.play('ironchasePillarLean'); ironWord(st, 'CREEAK', pl.x - 40, gy - 200, 15, { life: 1.0 }); }
    else if (pl.state === 'lean' && pl.t >= 1) { pl.state = 'fall'; pl.t = 0; }
    else if (pl.state === 'fall' && pl.t >= 0.35) {
      pl.state = 'down'; pl.t = 0;
      Sfx.play('ironchasePillarCrash'); if (!reduceMotion) G.shake = Math.max(G.shake, 0.2);
      ironWord(st, 'KRUMP!', pl.x - K.pillarLen / 2, gy - 60, 26, { life: 0.9 });
      ph.dust.push({ x: pl.x - K.pillarLen + 20, y: gy - 10, t: 0, dir: -1 });
      for (const p of G.players) {
        const cx = p.x + p.w / 2;
        if (p.alive && cx > pl.x - K.pillarLen - 4 && cx < pl.x && p.y + p.h > gy - 40) {
          if (ironClang(st, p, { to: { x: pl.x - K.pillarLen - 50, y: gy }, kind: 'pillar' }) && ironMiss(st, 'stretch1') >= IRON.goldAfter) ironChaseGold(st);
        }
      }
      ironChaseBuild(ph);
    }
  }
}
/* --- stretch 3: the heel chain --- */
function ironChaseChain(st, dt) {
  const ph = st.ph, K = IRONCHASE, c = ph.chain, ps = G.players, gy = ironChaseGY();
  if (ph.stretch < 2) { c.x = Math.max(c.x, st.cam.x + W + 200); return; }
  c.t += dt;
  if (c.state === 'drag') {
    c.x += K.chain.v * dt;
    c.x = Math.max(c.x, st.cam.x + 260);
    if (c.x > st.cam.x + W - 60) c.x = st.cam.x + W - 60;
    for (const p of ps) {
      if (!p.alive || !(p.input.act || p.pendingAct)) continue;
      if (Math.abs(p.x + p.w / 2 - c.x) < K.chain.grab && p.y + p.h > gy - 40) {
        c.state = 'one'; c.who = p.id; c.t = 0; c.tries++;
        Sfx.play('ironchaseChainGrab'); ironPop(st, c.x, gy - 50, 'GOT IT!', { size: 14 });
        break;
      }
    }
  } else if (c.state === 'one') {
    c.x += K.chain.v * 1.4 * dt;
    const a = ps[c.who], b = ps[1 - c.who];
    if (c.x > st.cam.x + W - 60) c.x = st.cam.x + W - 60;
    if (b.alive && (b.input.act || b.pendingAct) && Math.abs(b.x - a.x) < K.chain.hand && Math.abs(b.y - a.y) < 40) {
      Sfx.play('ironchaseHandClasp'); ironPop(st, (a.x + b.x) / 2 + PW / 2, a.y - 14, 'HOLD ON!', { size: 15 });
      ironChaseTowStart(st);
      return;
    }
    if (c.t > K.chain.wait) {
      c.state = 'drag'; c.who = -1; c.t = 0; c.x += 120;
      ironNews(st, 'Lost it! Grab the ring again, then take each other\'s hand.');
      Sfx.play('ironchaseChainDrag');
    }
  }
}
function ironChaseTowStart(st) {
  const ph = st.ph, K = IRONCHASE, gy = ironChaseGY(), c = ph.chain;
  ph.towLead = c.who >= 0 ? c.who : 0;
  c.state = 'tow'; c.who = -1;
  ph.tow = { t: 0, x0: c.x, whipT: K.stride, whips: 0, stuff: K.towStuff.map(([kind, t], i) => ({ kind, x: c.x - 30 + K.tow.v * t, i, hit: [false, false] })) };
  // the three whip rivets: at the top of each of the first three whips (a hero is at ring - 30 / - 64)
  const R = ph.rivets.filter(r => r.x < -9000);
  for (let i = 0; i < R.length; i++) {
    const tw = K.stride * (i + 1) + 0.42, x = c.x + K.tow.v * tw - 46;
    R[i].x = x; R[i].y = gy - 168;
  }
  Sfx.play('ironchaseChainReel');
}
function ironChaseTowStep(st, dt) {
  const ph = st.ph, K = IRONCHASE, gy = ironChaseGY(), tw = ph.tow, c = ph.chain, ps = G.players;
  tw.t += dt;
  c.x += K.tow.v * dt;
  st.cam.x = c.x - 360;
  ph.strideT -= dt;
  // the whip: every stride (the obstacles are placed clear of the arcs)
  if ((tw.whipT -= dt) <= 0) {
    tw.whipT += K.stride;
    tw.whips++; { Sfx.play('ironchaseChainWhip'); ironWord(st, 'WHIP!', c.x - 190, gy - 150, 22, { life: 0.8 }); for (const p of ps) { p.vy = -K.tow.whipVy; p.grounded = false; p.whipTop = false; } }
  }
  ps.forEach((p, k) => {
    const lead = k === ph.towLead ? 0 : 1;
    const want = c.x - 30 - lead * 34;
    // ▲ hops (and once, at the top of a whip, a higher lift), ▼ ducks
    const inp = st.idle ? NO_INPUT : p.input;
    if (p.grounded && (p.pendingJump || inp.jump)) { p.vy = -K.tow.hopVy; p.grounded = false; p.pendingJump = false; Sfx.play('jump', p.id); }
    if (!p.grounded && !p.whipTop && Math.abs(p.vy) < 170 && (p.pendingJump || inp.jump) && p.y + p.h < gy - 90) { p.vy -= K.tow.topVy; p.whipTop = true; p.pendingJump = false; }
    p.pendingJump = false;
    p.vy = Math.min(p.vy + PHYS.g * dt, PHYS.maxFall);
    p.y += p.vy * dt;
    if (p.y + p.h >= gy) { if (!p.grounded && p.vy > 200) { p.sx = 1.2; p.sy = 0.8; } p.y = gy - p.h; p.vy = 0; p.grounded = true; }
    p.x = want - p.w / 2; p.vx = K.tow.v; p.face = 1;
    p.crouch = p.grounded && !!inp.down;
    p.ground = null;
  });
  // the obstacles
  for (const s of tw.stuff) for (const p of ps) {
    if (s.hit[p.id]) continue;
    const cx = p.x + p.w / 2, feet = p.y + p.h, top = p.crouch ? feet - 13 : p.y;
    const half = s.kind === 'arch' ? 70 : s.kind === 'cactus' ? 12 : 22;
    if (cx < s.x - half || cx > s.x + half) continue;
    let hit = false;
    if (s.kind === 'rock') hit = feet > gy - 32;
    else if (s.kind === 'cactus') hit = feet > gy - 56;
    else hit = top < gy - 20 && feet > gy - 108;
    if (hit) { s.hit[p.id] = true; if (ironClang(st, p, { still: true, kind: 'tow', word: s.kind === 'arch' ? 'BONK!' : 'OUCH!' }) && ironMiss(st, 'stretch2') >= IRON.goldAfter) ironGoldOnce(st, 'stretch2', 'Gold help! The rocks and bones are marked in gold.'); }
    else if (cx > s.x + half - 6) s.hit[p.id] = true;
  }
  ironRivetsStep(st, dt);
  if (tw.t >= K.tow.T) { ph.reel = { t: 0 }; ph.tow = null; Sfx.play('ironchaseChainReel'); ironNews(st, 'The chain reels you up to its ankle!'); }
}
function ironChaseReelStep(st, dt) {
  const ph = st.ph, r = ph.reel, c = ph.chain;
  r.t += dt;
  c.x += 120 * dt; st.cam.x = c.x - 360;
  G.players.forEach((p, k) => { p.vy = 0; p.y -= (60 + r.t * 260) * dt; p.x = c.x - 30 - k * 34 - p.w / 2; p.grounded = false; });
  if (r.t > 1.6 && !st.cut) ironPhaseDone(st, { say: 'Up to its ankle. Now climb!' });
}
// is p up on wall w? Over it, or with one foot on its edge (the lift may have gone down again under the other)
const ironChaseUp = (w, p) => p.y + p.h <= ironChaseGY() - IRONCHASE.wallH + 2 && (p.x + p.w / 2 > w.x - 2 || !!(p.grounded && p.ground && p.ground.wall === w));
// the plan: what each hero should be doing (the hints, the badges and the brain read it)
function ironChasePlan(st) {
  const ph = st.ph, K = IRONCHASE, ps = G.players, gy = ironChaseGY(), out = [{}, {}];
  if (ph.tow || ph.reel) return [{ why: 'tow' }, { why: 'tow' }];
  // a wall ahead that both have yet to climb
  const w = ph.walls.find(q => !q.done && ps.some(p => p.x + p.w / 2 < q.x + K.wallW));
  if (w && ps.every(p => w.x - (p.x + p.w / 2) < 380)) {
    const climb = w.first, step = 1 - climb, cp = ps[climb], sp = ps[step];
    const cOn = ironChaseUp(w, cp), sOn = ironChaseUp(w, sp);
    const past = q => q.x + q.w / 2 > w.x + K.wallW && q.y + q.h > gy - K.wallH + 2;
    const L = w.lift, deck = L.x0 + IRON.lift.w / 2;
    const ride = id => ironLiftOn(L, ps[id]) && L.h >= ironLiftFull(L) - 2 ? { why: 'off', x: w.x + 24, say: 'Step onto the wall!' }
      : { why: 'ride', x: deck, lift: L, say: 'Stand on the steam lift!' };
    if (!cOn && !sOn && (past(cp) || past(sp)) && !(past(cp) && past(sp))) {
      const a = past(cp) ? climb : step, b = 1 - a;
      out[a] = { why: 'back', x: w.x + 30, say: 'Back up the rubble onto the wall, then hold ' + ironKey(a, 'act') + ' at the top lever!' };
      out[b] = ride(b);
      out.wall = w;
      return out;
    }
    if (!cOn && !sOn) {
      out[step] = { why: 'valve', x: L.low, lift: L, hold: 'act', say: ironLiftOn(L, cp) ? 'Hold ' + ironKey(step, 'act') + ' at the lever: lift ' + NAMES[climb] + ' up!' : 'Go to the lever by the lift.' };
      out[climb] = ride(climb);
    } else if (cOn !== sOn) {
      const a = cOn ? climb : step, b = 1 - a;
      out[a] = { why: 'valve', x: L.high, lift: L, hold: 'act', say: ironLiftOn(L, ps[b]) ? 'Hold ' + ironKey(a, 'act') + ' at the top lever: lift ' + NAMES[b] + ' up!' : 'Go to the top lever.' };
      out[b] = ride(b);
    } else { out[climb] = { why: 'run', x: w.x + 200 }; out[step] = { why: 'run', x: w.x + 200 }; }
    out.wall = w;
    return out;
  }
  if (ph.stretch === 2 && ph.chain.state !== 'tow') {
    const c = ph.chain;
    if (c.state === 'one') { const a = c.who, b = 1 - a; out[a] = { why: 'held' }; out[b] = { why: 'handchain', x: ps[a].x + PW / 2, hold: 'act' }; return out; }
    const d0 = Math.abs(ps[0].x - c.x), d1 = Math.abs(ps[1].x - c.x), g = d0 <= d1 ? 0 : 1;
    out[g] = { why: 'grab', x: c.x, say: 'Grab the ring! (' + ironKey(g, 'act') + ')' }; out[1 - g] = { why: 'follow', x: c.x - 50 };
    return out;
  }
  return [{ why: 'run' }, { why: 'run' }];
}
/* --- drawing (the pictures: ICH, ink-chase.js) --- */
// where the sole is: in the tell it drops into view, looms (slowly sinking, so you can read it), then slams down
function ironChaseSoleY(f) {
  const K = IRONCHASE, gy = ironChaseGY();
  if (f.state === 'tell') {
    const k = Math.min(1, f.t / f.tell);
    if (k < 0.22) { const e = k / 0.22; return gy - 620 + 360 * (1 - (1 - e) * (1 - e)); }
    if (k < 0.84) { const e = (k - 0.22) / 0.62; return gy - 260 + 150 * e * e; }
    const e = (k - 0.84) / 0.16; return gy - 110 + 110 * e * e;
  }
  if (f.state === 'planted') return gy;
  if (f.state === 'lift') { const k = Math.min(1, f.t / K.lift); return gy - 620 * k * k; }
  return null;
}
// what each hero is asked to press
function ironChaseAsks(st) {
  const ph = st.ph, K = IRONCHASE, P = ironChasePlan(st), s = ironStats(st), gy = ironChaseGY(), n = s.told || (s.told = [{}, {}]);
  return G.players.map((p, id) => {
    const q = P[id] || {}, cx = p.x + p.w / 2, w = q.why, once = (k, max) => { const t = n[id]; if (t[k + 'on'] !== ph.t && (t[k + 'at'] === undefined || ph.t - t[k + 'at'] > 0.5)) t[k] = (t[k] || 0) + 1; t[k + 'at'] = ph.t; return t[k] <= max; };
    if (!p.alive || ph.reel) return null;
    if (ph.tow) {
      for (const o of ph.tow.stuff) { const d = o.x - cx; if (o.kind === 'arch' ? d < 330 && d > -76 : d < K.tow.hopAt[1] && d > K.tow.hopAt[0]) return o.kind === 'arch' ? ['down', 'Hold: duck'] : ['jump', 'Hop']; }
      return !p.grounded && !p.whipTop && p.vy < 170 && p.vy > -330 && p.y + p.h < gy - 90 && once('whip', 4) ? ['jump', 'Higher!'] : null;
    }
    const f = ph.feet.find(z => z.state === 'tell' && cx > z.x - 8 && cx < z.x + K.foot.w + 8 && p.y + p.h > gy - K.foot.h);
    if (f && (once('foot', 3) || ironHasGold(st, 'stretch' + ph.stretch))) { const L = f.x - 20, R = f.x + K.foot.w + 20, okL = L > st.cam.x + 20, okR = R < st.cam.x + W - 40; return [okL && (!okR || cx - L < R - cx) ? 'left' : 'right', 'Get out!']; }
    if (p.grounded && ph.waves.some(z => !z.dead && !z.hit[id] && (cx - z.x) * z.dir > 0 && (cx - z.x) * z.dir < K.wave.v * 0.34) && once('wave', 4)) return ['jump', 'Over it!'];
    if (w === 'ride' || w === 'off' || w === 'valve') return IS.liftAsk(st, id, q);
    if (w === 'back') { HUD.point(q.x, gy - K.wallH - 30, { id, text: 'Back up' }); return null; }
    if (w === 'grab') { if (Math.abs(cx - q.x) < K.chain.grab) return ['act', 'Grab the ring']; HUD.point(q.x, gy - 46, { id, text: 'The chain!' }); return null; }
    if (w === 'handchain') { if (Math.abs(cx - q.x) < K.chain.hand) return ['act', 'Take my hand!'.replace('my', NAMES[1 - id] + "'s")]; HUD.point(q.x, gy - 60, { id, text: 'Hurry!' }); return null; }
    return w === 'run' && ph.t < 9 && cx < 420 ? ['right', 'Run!'] : null;
  });
}
function ironChaseHero(st, p) {
  const ph = st.ph, c = ph.chain; if (ph.reel) return { pose: 'hang', noShade: true, rot: Math.sin(G.clock * 4 + p.id) * 0.12, mood: 'wow' };
  if (ph.tow) { const lead = p.id === ph.towLead; return { hands: lead ? [[17, -15], [20, -12]] : [[14, -14], [17, -11]], pose: p.crouch ? 'crouch' : null, tilt: p.grounded ? -0.24 : -0.05, face: 1, vx: 0, mood: p.grounded ? 'fierce' : 'wow' }; }
  return c.who === p.id ? { hands: [[15, -14], [18, -11]], tilt: -0.2, face: 1, mood: 'fierce' } : null;
}

IRON_PHASES.chase = {
  setup(st, L) { ironChaseSetup(st, L); },
  step(st, dt) { ironChaseStep(st, dt); },
  plan(st) { return ironChasePlan(st); },
  present(st, p) { return !!st.ph.tow; },
  busy(st, p) { return !!st.ph.reel; },
  labels(st) { const P = ironChasePlan(st); return [0, 1].map(id => (P[id] && P[id].why === 'valve' ? 'lever' : 'grab')); },
  asks(st) { return ironChaseAsks(st); },
  hero(st, p) { return ironChaseHero(st, p); },
  // the ground lies low in the picture. Out in the open it stays far enough back to show a whole boot; at a wall it comes closer
  eye(st) {
    const ph = st.ph, K = IRONCHASE, wall = ph.walls.some(w => !w.done && w.x - st.cam.x < 700 && w.x - st.cam.x > 0), top = Math.min(...G.players.map(p => p.y));
    if (ph.reel || ph.tow) return { x: ph.chain.x + 96, y: 576 - H / 1.04 / 2 - (ph.reel ? Math.pow(ph.reel.t, 2) * 90 : 0), z: 1.04, rate: 9 };
    return { z: wall ? 1.34 : 1.2, min: 0.8, pad: [wall ? 170 : 190, 90], dx: wall ? 0 : 74, keep: top < 200 ? [[st.cam.x + 400, top - 60, st.cam.x + 500, 500]] : undefined, foot: wall ? 556 : 570 };
  },
  sky() { ICH.skyAll(); },
  back(st) { ICH.back(st); },
  draw(st) { ICH.draw(st); },
  top(st) { ICH.top(st); },
  music() { return { song: 'ironmarch', amb: 'ironDesert' }; },
  stat(st) { const s = st.stats.chase; return s && s.hops ? { label: 'Wave hops', value: s.hops } : null; },
};

/* --- sounds --- */
Sfx.extra.ironchaseWaveRumble = function () { this.noise(0.7, { type: 'lowpass', f: 260, to: 120, vol: 0.05, a: 0.05 }); this.tone(55, 0.6, 'sine', 0.05, 40); };
Sfx.extra.ironchaseWaveHop = function (p) { this.tone(300 * p, 0.2, 'sawtooth', 0.02, 900 * p); this.noise(0.25, { f: 1800, to: 600, vol: 0.02 }); };
Sfx.extra.ironchaseSandRain = function () { for (let k = 0; k < 6; k++) this.noise(0.12, { type: 'highpass', f: 3000 + k * 200, vol: 0.012, delay: k * 0.12 }); };
Sfx.extra.ironchasePillarLean = function () { this.tone(140, 0.9, 'sawtooth', 0.02, 90); this.noise(0.9, { f: 600, q: 4, vol: 0.015, a: 0.3 }); };
Sfx.extra.ironchasePillarCrash = function () { this.tone(80, 0.4, 'sine', 0.09, 40); this.noise(0.5, { type: 'lowpass', f: 900, to: 200, vol: 0.06 }); };
Sfx.extra.ironchaseCrackOpen = function () { this.tone(900, 0.05, 'square', 0.03, 300); this.noise(0.25, { f: 1200, to: 300, vol: 0.04 }); };
Sfx.extra.ironchaseChainGrab = function () { [1200, 1500, 900].forEach((f, i) => this.tone(f, 0.05, 'square', 0.025, null, i * 0.04)); };
Sfx.extra.ironchaseChainDrag = function () { this.noise(0.6, { f: 2200, q: 5, vol: 0.02, a: 0.05 }); };
Sfx.extra.ironchaseChainWhip = function () { this.noise(0.25, { f: 3000, to: 800, q: 2, vol: 0.04 }); for (let k = 0; k < 4; k++) this.tone(1100 + k * 150, 0.04, 'square', 0.015, null, 0.05 + k * 0.03); };
Sfx.extra.ironchaseHandClasp = function () { this.tone(330, 0.08, 'triangle', 0.05); this.tone(495, 0.12, 'triangle', 0.04, null, 0.06); };
Sfx.extra.ironchaseChainReel = function () { for (let k = 0; k < 10; k++) this.tone(900 + (k % 2) * 200, 0.03, 'square', 0.015, null, k * 0.06); };

ironRoom('chase', {
  jobs: {   // (both do the same things here: whoever is nearer takes the lever, the lift or the chain)
    both: { act: ['grab', 'lever'], legend: '<kbd>A</kbd><kbd>D</kbd> run <kbd>W</kbd> jump <kbd>S</kbd> crouch <kbd>F</kbd> lever, grab the chain',
      howTo: ['Jump just before a foot wave reaches you to ride it.', 'A high wall: one rides the steam lift, the other holds its lever.', 'At the chain, one grabs it, the other takes their hand.'] },
  },
  act: { label: 'grab', labels: ['grab', 'grab'] },
  tip: IRON_PARTS.chase.tip,
});
