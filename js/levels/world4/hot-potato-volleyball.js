/* Pip & Bo - Level 4-3 Hot Potato Volleyball (versus). */
'use strict';

/* ===== 4-3 Hot Potato Volleyball (mode 'potato') =====
   A potato bomb with a burning fuse flies back and forth over a volleyball net. The fuse is the round's clock: it burns
   down on the potato and in the HUD timer (under the match pill) from the start of every round, and gets urgent in its
   last 10 s (red, faster ticks). When it goes BOOM, whoever has it on their side loses the round.
   Tap hit = bump, hold hit = wind-up and power shot, jump + hit near the net = spike, ▼ + hit = set. Best of 5.
   Where the potato meets you aims the hit (Gavyn, Nov 2026): hit it from underneath (it is above you) and it pops up
   high and lands shorter; hit it from the side (beside your head) and it flies flat and long. potContact() turns the
   contact point into u (1 = under, 0 = side) and potShape() turns u, power and aim into a landing spot and flight time.
   Every round is another court with its own potato (POT_TWISTS, potCourtStep), from noon to night: Sunny Beach, Windy
   Pier (light spud, the wind takes it), The Big Float (rubber spud on a blow-up court: hold jump to bounce high), Crab
   Cove (big spud, two crabs lift and lower the net) and the Fireworks Final (two spuds).
   How it looks is in hot-potato-volleyball-view.js. Everything here starts with POT / pot. */
const POT = {
  // court: the net is a mode object (a pole the potato bounces off, and a line players can't cross)
  netX: 660, netHalf: 4, netH: 96, floorY: 540, left: 210, right: 1110, ceil: 40,
  // Windy Pier: a push in px/s², the same for seconds on end, then it turns. Crab Cove: how high the net is, by turns.
  // The Big Float: hold jump as you land and the court throws you up this fast
  wind: 0, gust: { first: 2.5, a: [48, 82], stay: [4.5, 6.5] }, nets: [96, 62, 140, 84, 128, 58], netStay: 3.4, netMove: 0.9, netWarn: 0.6, floatV: 820,
  // potato flight
  r: 11, g: 1000, maxFall: 750, maxSpeed: 1100,
  wallE: 0.85, ceilE: 0.7, floorE: 0.5, floorFric: 0.8, restV: 150, rollDec: 300, netE: 0.55,
  // fuse (seconds): a random total per potato, burning 1 s/s (x3 while resting on the floor, -1 s per floor landing)
  fuseMin: 22, fuseMax: 34, sizzle: 1.0, restBurn: 3, warnAt: 10, hotAt: 3, sdMul: 0.4, tieBand: 2,
  // swings
  tapWin: 0.15, powWin: 0.15, cool: 0.22, chargeT: 0.7, chargeSpeed: 0.6,
  autoRel: 0.6, // a full charge held this long swings by itself as soon as the potato is in reach (a kid who just holds the button)
  reachX: 20, reachUp: 30, reachDown: 6,
  // comeback: Big Mitts, one level per round behind (max 2)
  helpReach: 20, helpCharge: 0.85, helpMax: 2,
  // shots: T = flight time to the landing point; D = landing distance past the net, as a part of the half.
  // aimT / aimTS: aiming changes the flight time too: deep x(1 + aimT * aimLong) is slower and easier to reach,
  // short x(1 - aimTS * aimShort) is quicker, so neither aim is free
  lobT: 1.25, driveT: 0.8, lobD: 0.5, deepD: 0.86, jitter: 25, aimLong: 0.15, aimShort: 0.2, aimT: 1.0, aimTS: 1.5, minD: 0.15, maxD: 0.95, aimSpike: 60, spikeMin: 70,
  spikeZone: 200, spikeT0: 0.42, spikeT1: 0.32, spikeD0: 100, spikeD1: 250,
  rampPer: 0.03, rampMax: 0.3,
  // body contact
  bonkV: 650, bonkStun: 0.45, bonkSafe: 1.0, popVy: 430, popFwd: 60, touchCD: 0.15,
  serveY: 150, setV: 560, setBack: 60, setMaxVx: 260,
  // contact: the angle from your forehead (p.y + cY) up to the potato's centre. cHi degrees or steeper = hit from under
  // it (u = 1), cLo or flatter = hit from the side (u = 0). cD: the landing spot moves by (0.5 - u) * cD of the half;
  // cT: the flight time is x(1 + (u - 0.5) * cT), so under is a slow high pop and the side a quick flat drive
  cY: 4, cLo: 25, cHi: 70, cD: 0.5, cT: 0.7,
  twists: ['classic', 'light', 'bouncy', 'big', 'two'],
  // the potatoes: physics per kind (missing values come from the numbers above). dB: hits land this much deeper (part
  // of the half); popMul: bumps off a head or side fly this much harder; oneSizzle: only the first landing after a touch costs 1 s
  kinds: {
    classic: {},
    big: { r: 17, g: 760, tMul: 1.12 },
    light: { g: 560, tMul: 1.28, dB: 0.08, popMul: 1.25, wallE: 0.9 },
    bouncy: { floorE: 0.82, floorFric: 0.96, wallE: 0.95, netE: 0.8, ceilE: 0.85, popMul: 1.15, oneSizzle: true },
  },
};
POT.big = POT.kinds.big;
const POT_TWISTS = {
  classic: { name: 'Sunny Beach', hint: 'Don’t let it BOOM on your side!' },
  light: { name: 'Windy Pier', hint: 'A light spud: the wind takes it along!' },
  bouncy: { name: 'The Big Float', hint: 'Everything bounces! Hold jump to bounce high' },
  big: { name: 'Crab Cove', hint: 'A big spud, and the crabs move the net!' },
  two: { name: 'Fireworks Final', hint: 'Two spuds! The first BOOM decides' },
  quick: { name: 'Quick Fuse!', hint: 'Short fuse: get it over fast!' },
};
const potSide = x => (x < POT.netX ? 0 : 1);
const potNetTop = () => POT.floorY - POT.netH;
const potNow = () => (G.match ? G.match.roundT : 0);
// a potato kind's physics, filled in from the classic numbers
function potKind(kind) {
  const d = POT.kinds[kind] || POT.kinds.classic;
  return { kind: POT.kinds[kind] ? kind : 'classic', r: d.r || POT.r, g: d.g || POT.g, tMul: d.tMul || 1, dB: d.dB || 0, popMul: d.popMul || 1,
    wallE: d.wallE || POT.wallE, ceilE: d.ceilE || POT.ceilE, floorE: d.floorE || POT.floorE, floorFric: d.floorFric || POT.floorFric,
    netE: d.netE || POT.netE, oneSizzle: !!d.oneSizzle };
}
function potMake(x, y, fuse, twist) {
  const ph = potKind(twist), big = ph.kind === 'big';
  return { x, y, vx: 0, vy: 0, r: ph.r, g: ph.g, tMul: ph.tMul, big, kind: ph.kind, ph, landed: false, squash: 0,
    fuse, fuse0: fuse, rest: false, hover: true, last: -1, cd: [0, 0], ramp: 0, spin: 0, tickT: 0.8, alive: true,
    lastCross: -9, crossings: 0, netHitT: -9, landT: -9, setUsed: [false, false], hotLand: false, hot: false,
    pulse: 0, sparkT: 0, trail: [], trailCol: 0, sizzleT: 0 };
}
// one physics step of a potato (no players). ev: optional array that collects 'land' / 'rest' / 'wall' / 'net' events.
// rnd: the random source for the net-top nudge (bots pass their own, so predicting doesn't use the game's stream)
function potPhys(pt, dt, ev, rnd) {
  if (pt.hover || !pt.alive) return;
  if (pt.rest) { pt.vy = 0; pt.vx = approach(pt.vx, 0, POT.rollDec * dt); }
  else { pt.vy = Math.min(pt.vy + pt.g * dt, POT.maxFall); if (POT.wind) pt.vx += POT.wind * dt; }
  const sp = Math.hypot(pt.vx, pt.vy);
  if (sp > POT.maxSpeed) { pt.vx *= POT.maxSpeed / sp; pt.vy *= POT.maxSpeed / sp; }
  // substeps of at most 5 px, so the potato never tunnels through the 8 px net pole
  const n = Math.max(1, Math.ceil(Math.max(Math.abs(pt.vx), Math.abs(pt.vy)) * dt / 5)), sdt = dt / n;
  const nt = potNetTop(), r = pt.r, nx0 = POT.netX - POT.netHalf, nx1 = POT.netX + POT.netHalf, ph = pt.ph || POT;
  for (let i = 0; i < n; i++) {
    pt.x += pt.vx * sdt; pt.y += pt.vy * sdt;
    if (pt.x - r < POT.left) { pt.x = POT.left + r; if (pt.vx < 0) { pt.vx = -pt.vx * ph.wallE; if (ev) ev.push('wall'); } }
    if (pt.x + r > POT.right) { pt.x = POT.right - r; if (pt.vx > 0) { pt.vx = -pt.vx * ph.wallE; if (ev) ev.push('wall'); } }
    if (pt.y - r < POT.ceil) { pt.y = POT.ceil + r; if (pt.vy < 0) pt.vy = -pt.vy * ph.ceilE; }
    if (pt.y + r >= POT.floorY) {
      pt.y = POT.floorY - r;
      if (pt.vy > POT.restV) { pt.vy = -pt.vy * ph.floorE; pt.vx *= ph.floorFric; if (ev) ev.push('land'); }
      else if (!pt.rest && pt.vy >= 0) { pt.vy = 0; pt.rest = true; if (ev) ev.push('rest'); }
    }
    // the net pole: a box [netX - netHalf, netX + netHalf] x [netTop, floor]
    const cx = clamp(pt.x, nx0, nx1), cy = clamp(pt.y, nt, POT.floorY);
    const dx = pt.x - cx, dy = pt.y - cy, d2 = dx * dx + dy * dy;
    if (d2 < r * r) {
      if (ev) ev.push('net');
      if (pt.y >= nt) { // the side of the net
        const s = pt.x < POT.netX ? -1 : 1;
        pt.x = POT.netX + s * (POT.netHalf + r);
        pt.vx = s * Math.max(40, Math.abs(pt.vx) * ph.netE);
      } else { // the top of the net (or its corners): bounce off along the normal, and never balance on it
        let nxn = dx, nyn = dy, d = Math.sqrt(d2);
        if (d < 0.01) { nxn = 0; nyn = -1; d = 1; }
        nxn /= d; nyn /= d;
        pt.x = cx + nxn * r; pt.y = cy + nyn * r;
        const vn = pt.vx * nxn + pt.vy * nyn;
        if (vn < 0) { pt.vx -= (1 + ph.netE) * vn * nxn; pt.vy -= (1 + ph.netE) * vn * nyn; }
        // sitting on the flat top of the pole: roll it off (to a random side when it's dead centre)
        if (Math.abs(pt.x - POT.netX) <= POT.netHalf + 1 && Math.abs(pt.vx) < 30) {
          const off = pt.x - POT.netX;
          pt.vx += (Math.abs(off) < 2 ? ((rnd || MODES.potato.rand)() < 0.5 ? -1 : 1) : Math.sign(off)) * 60;
        }
      }
    }
  }
}
// where the potato meets you: 1 = from under it (it's above you), 0 = from the side (level with your head or lower)
function potContact(p, pt) {
  const dx = Math.abs(pt.x - (p.x + p.w / 2)), dy = p.y + POT.cY - pt.y;
  const a = Math.atan2(dy, Math.max(1, dx)) * 180 / Math.PI;
  return clamp((a - POT.cLo) / (POT.cHi - POT.cLo), 0, 1);
}
// the shape of a shot before the net check: { dist } px past the net and { T } s of flight.
// power 0..1, aim +1 deep / -1 short / 0, u = potContact (spikes ignore it), q = the potato (tMul, ramp, ph)
function potShape(power, aim, u, spike, q) {
  const half = POT.right - POT.netX - POT.netHalf, ph = q.ph || {}, tMul = q.tMul || 1, ramp = q.ramp || 0;
  if (spike) return { dist: POT.spikeD0 + (POT.spikeD1 - POT.spikeD0) * power + aim * POT.aimSpike,
    T: (POT.spikeT0 + (POT.spikeT1 - POT.spikeT0) * power) * (1 - ramp) * tMul };
  const dist = clamp(POT.lobD + (POT.deepD - POT.lobD) * power + (aim > 0 ? POT.aimLong : aim < 0 ? -POT.aimShort : 0)
    + (0.5 - u) * POT.cD + (ph.dB || 0), POT.minD, POT.maxD) * half;
  let T = (POT.lobT + (POT.driveT - POT.lobT) * power) * (1 - ramp) * tMul * (1 + (u - 0.5) * POT.cT);
  T *= aim > 0 ? 1 + POT.aimT * POT.aimLong : aim < 0 ? 1 - POT.aimTS * POT.aimShort : 1;
  return { dist, T };
}
// an aimed shot: land at a point on the other side after T seconds, raising the arc until it clears the net
function potShot(pt, k, power, spike, aim = 0, u = 0.5) {
  const dir = k === 0 ? 1 : -1, half = POT.right - POT.netX - POT.netHalf, R = MODES.potato.rand;
  // aim: +1 = holding toward the other side (lands deeper), -1 = holding back toward your own wall (lands short)
  const shape = potShape(power, aim, u, spike, pt);
  let dist = shape.dist;
  dist += (R() * 2 - 1) * POT.jitter * (spike ? 0.5 : 1 - 0.5 * power);
  dist = clamp(dist, spike ? POT.spikeMin : 40, half - pt.r - 8);
  // jammed low against the net pole: scoop it a little way out first (from there every straight-up arc meets the pole)
  const jam = POT.netHalf + pt.r + 12;
  if (pt.y > potNetTop() - pt.r && Math.abs(pt.x - POT.netX) < jam) pt.x = POT.netX - dir * jam;
  let xT = POT.netX + dir * (POT.netHalf + dist);
  const yT = POT.floorY - pt.r;
  let T = shape.T;
  const g = pt.g, clear = potNetTop() - pt.r - 6, e = POT.netHalf + pt.r;
  let vx = 0, vy = 0;
  const yAt = x => { const t = (x - pt.x) / vx; return t > 0 ? pt.y + vy * t + 0.5 * g * t * t : -1e9; };
  // flight time T -> 0 ok, 1 hits the net, 2 too fast, 3 hits the ceiling
  const test = T => {
    vx = (xT - pt.x) / T; vy = (yT - pt.y - 0.5 * g * T * T) / T;
    // the potato's centre must pass at least r + 6 px above the net top over the whole width it could touch
    const low = Math.max(yAt(POT.netX - dir * e), yAt(POT.netX), yAt(POT.netX + dir * e));
    const apex = vy < 0 ? pt.y - vy * vy / (2 * g) : pt.y;
    return low > clear ? 1 : Math.hypot(vx, vy) > POT.maxSpeed ? 2 : apex < POT.ceil + pt.r + 4 ? 3 : 0;
  };
  let ok = 1;
  const T0 = T;
  for (let i = 0; i < 30; i++) {
    ok = test(T);
    if (!ok) break;
    if (ok === 3) { T *= 0.94; continue; }
    T *= 1.08;
  }
  // close to the net and low, that search can jump over the narrow window that works: scan finer (longer first, then
  // shorter), and as a last resort accept a ceiling bounce (it still comes down on the other side)
  if (ok) {
    const cand = [], xT0 = xT, T1 = T;
    for (let j = 0; j <= 50; j++) cand.push(T0 * Math.pow(1.03, j));
    for (let j = 1; j <= 25; j++) cand.push(T0 * Math.pow(0.97, j));
    let pick;
    // a closer landing spot if the far one can't be reached from here
    for (const fd of [1, 0.7, 0.45, 0.25]) {
      xT = POT.netX + dir * (POT.netHalf + Math.max(spike ? POT.spikeMin : 40, dist * fd));
      pick = cand.find(t => test(t) === 0);
      if (pick === undefined) pick = cand.find(t => test(t) === 3);
      if (pick !== undefined) break;
    }
    if (pick === undefined) { xT = xT0; pick = T1; }
    T = pick; test(T);
  }
  pt.vx = vx; pt.vy = vy; pt.rest = false; pt.hover = false;
  return { T, xT };
}
// a swing reaches this box around the player (bigger with Big Mitts)
function potHitbox(p) {
  const h = ((G.mst && G.mst.help) ? G.mst.help[p.id] : 0) * POT.helpReach;
  return { x0: p.x - POT.reachX - h, x1: p.x + p.w + POT.reachX + h, y0: p.y - POT.reachUp - h, y1: p.y + p.h + POT.reachDown };
}
// a potato on p's half that a swing would reach right now
function potInReach(p, st) {
  const hb = potHitbox(p);
  for (const pt of st.pots) {
    if (!pt.alive || pt.hover || potSide(pt.x) !== p.id || pt.cd[p.id] > 0) continue;
    const hx = clamp(pt.x, hb.x0, hb.x1), hy = clamp(pt.y, hb.y0, hb.y1);
    if ((pt.x - hx) ** 2 + (pt.y - hy) ** 2 <= pt.r * pt.r) return true;
  }
  return false;
}
// nobody crosses the net: an invisible wall from the floor to the ceiling.
// ahead: also cap the speed toward the net so that the next physics tick can't carry a player past it (the round-end
// banner runs physics after idle(), so the clamp alone would come one tick late there)
function potClampPlayers(ahead = 0) {
  for (const p of G.players) {
    const fwd = p.id === 0 ? 1 : -1, edge = p.id === 0 ? POT.netX - POT.netHalf - p.w : POT.netX + POT.netHalf;
    if ((p.x - edge) * fwd > 0) { p.x = edge; p.vx = p.id === 0 ? Math.min(p.vx, 0) : Math.max(p.vx, 0); }
    if (ahead > 0 && p.vx * fwd > 0) p.vx = fwd * Math.min(Math.abs(p.vx), Math.abs(edge - p.x) / ahead);
  }
}
function potPop(txt, x, y, col, size, o = {}) {
  const st = G.mst;
  if (st && st.pops) st.pops.push(Object.assign({ txt, x, y, col, size, t: 0, life: 0.9, rise: 26 }, o));
}
// the BOOM itself: fire, smoke, mashed potato, a push of the camera. The round result is decided in potResolve().
function potExplode(pt) {
  const st = G.mst, big = pt.big ? 1.3 : 1;
  pt.alive = false; st.booms.push({ x: pt.x, y: pt.y, r: pt.r, t: 0, seed: G.tickN % 97 });
  Sfx.play('potBoom'); fxShake(0.5); hitStop(0.09); Cam.punch(0.16); Cam.kick(0, 14); potSlow(0.35, 0.7);
  FX.boom(pt.x, pt.y, 1.7 * big); FX.smoke(pt.x, pt.y, 14, 'rgba(90,76,80,0.75)', 20);
  // mashed potato everywhere: what lands on the court stays there till the round is over
  for (let i = 0; i < 26 * big; i++) st.mash.push({ x: pt.x, y: pt.y, vx: _fxR(-380, 380), vy: _fxR(-620, -80), s: _fxR(3, 9) * big, a: _fxR(0, 6), t: 0, wet: false });
  potCheer(1 - potSide(pt.x), 1.4);
}
// slow motion for a moment (never in bot tests); the view sets it back
function potSlow(k, secs) { if (reduceMotion || G.manual) return; G.slow = k; G.mst.slowEnd = G.clock + secs; }
// the stands: k = whose fans jump, v = how much
function potCheer(k, v) { const f = G.mst.fans; f[k] = Math.max(f[k], v); if (v >= 0.7 && !(G.clock - (G.mst.cheerS || -9) < 0.8)) { G.mst.cheerS = G.clock; Sfx.play('potCrowd'); } }
// one or more potatoes blew up this tick: the side holding the BOOM loses (both sides at once, or right on the net: a tie)
function potResolve(booms) {
  const st = G.mst, rt = potNow(), sides = new Set();
  let netTie = false;
  for (const pt of booms) {
    potExplode(pt);
    pt.boomSide = Math.abs(pt.x - POT.netX) <= POT.tieBand ? -1 : potSide(pt.x);
    if (pt.boomSide >= 0) sides.add(pt.boomSide); else netTie = true;
  }
  // Two Spuds: the first BOOM ends the round and the other potato fizzles out
  for (const pt of st.pots) if (pt.alive) {
    pt.alive = false; FX.smoke(pt.x, pt.y, 12, 'rgba(170,160,165,0.8)', 14); FX.word('pfff', pt.x, pt.y - 18, '#ffffff', 15); Sfx.play('potFizz');
  }
  if (sides.size !== 1) { matchRoundEnd(-1, sides.size === 2 ? 'Double BOOM!' : 'Right on the net!'); return; }
  const side = [...sides][0], win = 1 - side, pt = booms.find(q => q.boomSide === side), loser = G.players[side];
  let reason = 'BOOM on ' + NAMES[side] + '’s side!';
  if (rt - pt.lastCross < 0.5 && pt.last === win) reason = 'Just made it over!';
  if (rt - pt.netHitT < 0.8 && pt.last === side) reason = 'Stuck at the net!';
  if (pt.hotLand) reason = 'Red-hot landing on ' + NAMES[side] + '’s side!';
  if (rt - st.lastBonk[side] < 1.5) reason = 'Bonked, then BOOM!';
  if (netTie) reason = 'BOOM on ' + NAMES[side] + '’s side!';
  st.stats.booms[side]++; st.soot = side; st.sootT = 0;
  if (loser.alive) knock(loser, (side === 0 ? -1 : 1) * 170, -560, 1.3, 0.5);
  rumble(side, 1, 0.8, 450); rumble(win, 0.3, 0.3, 200);
  matchRoundEnd(win, reason);
}
// the visible fuse: wick length in px (the same scale for every potato, so a short wick means a short fuse)
const potWickLen = pt => (6 + 20 * clamp(pt.fuse / POT.fuseMax, 0, 1)) * (pt.big ? 1.25 : 1);
function potWickTip(pt, bob = 0) {
  const len = potWickLen(pt), top = pt.y + bob - pt.r * 0.95;
  return { x: pt.x + 3 + Math.sin(G.clock * 3 + pt.x * 0.01) * 1.5, y: top - len, len, top };
}
// seconds between fuse ticks: calm, then faster and faster in the last 10 s
const potTickGap = f => (f > POT.warnAt ? 0.8 : 0.12 + 0.68 * clamp(f / POT.warnAt, 0, 1));
// the potato with the least fuse left (it ticks, and it's the one the HUD timer shows)
function potNext(st) {
  let best = null;
  for (const q of st.pots || []) if (q.alive && (!best || q.fuse < best.fuse)) best = q;
  return best;
}
// a potato turns red-hot (3 s left): from now on touching the ground sets it off, so say so once, under the timer pill
function potGoHot(pt, ticker) {
  pt.hot = true;
  if (ticker) { Sfx.play('potHot'); G.mst.hotCard = 1.9; }
}
function potSparks(pt, dt) {
  pt.sparkT -= dt;
  if (pt.sparkT > 0) return;
  pt.sparkT = 0.06;
  const tip = potWickTip(pt, pt.hover ? Math.sin(G.clock * 3) * 3 : 0);
  fxAdd({ kind: 'spark', x: tip.x, y: tip.y, vx: _fxR(-60, 60), vy: _fxR(-90, -20), life: 0.3, col: pt.fuse <= POT.warnAt ? '#ffb070' : '#ffe58a', size: _fxR(1.2, 2.4), grav: 260 });
  // it smokes more and more, and burns at the end
  const w = 1 - clamp(pt.fuse / POT.warnAt, 0, 1); if (w > 0 && !pt.hover && Math.random() < 0.25 + 0.6 * w) fxAdd({ kind: 'soft', x: pt.x + _fxR(-5, 5), y: pt.y + _fxR(-6, 4), vx: -pt.vx * 0.06 + _fxR(-12, 12), vy: _fxR(-40, -10), life: _fxR(0.4, 0.8), col: pt.hot && Math.random() < 0.5 ? '#ff9a4a' : 'rgba(92,80,86,0.55)', size: 4 + 5 * w, grow: 12 });
}

// what a court does while the round runs
const potDustCol = st => ['rgba(246,220,160,0.8)', 'rgba(214,180,140,0.8)', 'rgba(255,255,255,0.7)', 'rgba(190,196,190,0.75)', 'rgba(246,214,150,0.8)'][st.court - 1];
// the camera keeps the next potato in the picture, softly (after a BOOM: the hole it left)
function potLead(st, dt) {
  const q = potNext(st) || st.booms[0], fl = POT.floorY, x = q ? q.x : POT.netX, y = q ? Math.min(q.y, fl - 70) : fl - 90, L = Cam.lead, k = Math.min(1, dt * 7);
  if (L) { L.x += (x - L.x) * k; L.y += (y - L.y) * k; } else Cam.lead = { x, y };
}
function potCourtStep(st, dt) {
  const R = MODES.potato.rand;
  if (st.court === 2) { // the wind holds for some seconds, then turns
    const w = st.wind, Q = POT.gust; w.t -= dt;
    if (w.t <= 0) { const s = w.v ? -Math.sign(w.v) : R() < 0.5 ? -1 : 1; w.v = s * (Q.a[0] + (Q.a[1] - Q.a[0]) * R()); w.t = Q.stay[0] + (Q.stay[1] - Q.stay[0]) * R(); POT.wind = w.v; Sfx.play('potWind'); }
  }
  if (st.court === 4) { // the crabs change the height of the net
    const n = st.net; n.t += dt; if (n.t - dt < POT.netStay - POT.netWarn && n.t >= POT.netStay - POT.netWarn) Sfx.play('potCrab');
    if (n.t >= POT.netStay) { n.t = 0; n.from = n.to; n.i++; n.to = POT.nets[n.i % POT.nets.length]; }
    const u = n.i ? clamp(n.t / POT.netMove, 0, 1) : 1; POT.netH = n.from + (n.to - n.from) * u * u * (3 - 2 * u);
  }
  for (const p of G.players) { // the blow-up court throws whoever holds jump back up
    const k = p.id, was = st.fly[k]; st.fly[k] = p.grounded ? 0 : p.vy;
    if (st.court !== 3 || !p.alive || !p.grounded || was < 260) continue; st.dent = { x: p.x + p.w / 2, t: G.clock };
    if (!p.input.jump || p.stun > 0) { Sfx.tone(150, 0.1, 'sine', 0.05, 240); continue; }
    p.vy = -POT.floatV; p.grounded = false; p.jumping = false; p.coyote = 0; p.offT = 0.05; p.sx = 0.72; p.sy = 1.32; Sfx.play('boing', k); rumble(k, 0, 0.3, 60); FX.ring(p.x + p.w / 2, POT.floorY, 30, '#ffffff', 3, 0.25);
  }
}

MODES.potato = {
  rand: Math.random,
  testTwist: null,
  K: POT, potPhys, potShot, potShape, potContact, potMake, potSide, potHitbox, potExplode, potResolve,
  setup(st, L) {
    st.fans = [0, 0]; st.mash = []; st.court = 1; st.wind = { v: 0, t: 0 }; st.net = { i: 0, t: 0, from: 96, to: 96 }; POT.wind = 0; POT.netH = 96; st.wallHit = [-9, -9]; st.tried = [0, 0]; st.hotCard = 0;
    st.stats = { hits: [0, 0], high: [0, 0], long: [0, 0], spikes: [0, 0], bonks: [0, 0], sets: [0, 0], power: [0, 0], sideT: [0, 0], longest: 0, drops: [0, 0], booms: [0, 0] };
    st.help = [0, 0]; st.serve = -1; st.sawPause = false; st.pops = [];
    st.swings = [0, 0]; st.pows = [0, 0]; st.lastPow = [0, 0]; // swing counters (results/tests)
  },
  resetRound(n, info) {
    const st = G.mst, R = this.rand, m = G.match; Cam.lock({ x: 0, y: 8, w: 1320, h: POT.floorY + 66 }); // (more sky, less sand)
    info = info || { first: true, wins: [0, 0] };
    // the server: the winner of the last counted round (a replayed tie keeps its server); round 1 picks at random
    if (info.first || st.serve < 0) st.serve = R() < 0.5 ? 0 : 1;
    else if (!info.replay && m && m.history.length) { const h = m.history[m.history.length - 1]; if (h.winner >= 0) st.serve = h.winner; }
    // comeback: Big Mitts, one level per round behind
    const w = info.wins || [0, 0], prev = st.help || [0, 0];
    st.help = [0, 1].map(k => clamp(w[1 - k] - w[k], 0, POT.helpMax));
    st.pops = [];
    for (let k = 0; k < 2; k++) if (st.help[k] > prev[k]) st.pops.push({ txt: 'Big mitts!', k, col: C.gold, size: 16, t: 0, life: 99, rise: 30, mitts: true });
    st.sd = !!info.suddenDeath;
    st.twist = st.sd ? 'quick' : POT.twists[(n - 1) % POT.twists.length];
    if (this.testTwist) { st.twist = this.testTwist; n = Math.max(1, POT.twists.indexOf(st.twist) + 1); }
    const fz = () => (POT.fuseMin + R() * (POT.fuseMax - POT.fuseMin)) * (st.twist === 'quick' ? POT.sdMul : 1);
    const hx = k => (k === 0 ? (POT.left + POT.netX - POT.netHalf) / 2 : (POT.netX + POT.netHalf + POT.right) / 2);
    st.pots = st.twist === 'two' ? [potMake(hx(0), POT.serveY, fz(), st.twist), potMake(hx(1), POT.serveY, fz(), st.twist)]
      : [potMake(hx(st.serve), POT.serveY, fz(), st.twist)];
    st.sw = [0, 1].map(() => ({ s: 'idle', t: 0, charge: 0, power: 0, anim: 0, animK: '', flash: 0, tickT: 0, held: 0, fullT: 0 }));
    st.bonkSafe = [0, 0]; st.lastBonk = [-9, -9];
    st.rally = 0; st.roundSideT = [0, 0];
    st.booms = []; st.mash = []; st.soot = -1; st.sootT = 0; st.hotCard = 0; st.fly = [0, 0]; st.lastS = false;
    // the court of this round
    st.court = clamp(n, 1, 5); st.wind = { v: 0, t: POT.gust.first }; st.net = { i: 0, t: 0, from: 96, to: 96 }; POT.wind = 0; POT.netH = 96;
  },
  go() {
    for (const pt of G.mst.pots) pt.hover = false;
    Sfx.play('potServe');
  },
  pre(dt) {
    const st = G.mst;
    // a wind-up let go of while the game was paused is dropped silently (shared pause rule); one still held carries on
    const resumed = st.sawPause; st.sawPause = false;
    for (const p of G.players) {
      const k = p.id, sw = st.sw[k];
      st.bonkSafe[k] = Math.max(0, st.bonkSafe[k] - dt);
      if (resumed && sw.s === 'wind' && !p.input.act) { sw.s = 'idle'; sw.charge = 0; sw.anim = 0; }
      // a fresh press is always used up here, whether or not a swing can start
      if (p.pendingAct) { p.pendingAct = false; if (sw.s === 'idle' && p.alive && p.stun <= 0) { sw.s = 'tap'; sw.t = POT.tapWin + dt; sw.power = 0; sw.anim = 0.2; sw.animK = 'tap'; sw.held = 0; st.swings[k]++; } }
      if (p.stun > 0 && sw.s === 'wind') { sw.s = 'idle'; sw.charge = 0; } // a bonk knocks you out of a wind-up
      switch (sw.s) {
        case 'tap':
          sw.t -= dt; sw.held += dt;
          if (sw.t <= 1e-9) { if (p.input.act) { sw.s = 'wind'; sw.charge = 0; sw.tickT = 0.1; sw.fullT = 0; } else { sw.s = 'cool'; sw.t = POT.cool; } }
          break;
        case 'wind': {
          const ct = POT.chargeT * Math.pow(POT.helpCharge, st.help[k]);
          // let go: the power shot. A full charge held for autoRel s also swings by itself once the potato is in reach
          if (sw.charge >= 1) sw.fullT += dt;
          if (!p.input.act || (sw.fullT >= POT.autoRel && potInReach(p, st))) { sw.s = 'pow'; sw.t = POT.powWin; sw.power = sw.charge; sw.charge = 0; sw.anim = 0.2; sw.animK = 'pow'; st.pows[k]++; st.lastPow[k] = sw.power; break; }
          const was = sw.charge;
          sw.charge = Math.min(1, sw.charge + dt / ct);
          sw.tickT -= dt;
          if (sw.charge < 1 && sw.tickT <= 0) { sw.tickT = 0.1; Sfx.tone((300 + 400 * sw.charge) * (k ? 0.84 : 1), 0.05, 'square', 0.02); }
          if (was < 1 && sw.charge >= 1) { Sfx.play('potFull', k); rumble(k, 0, 0.25, 50); sw.flash = 0.1; }
          // winding up slows you to 60 % of full speed (control() adds one tick of acceleration after this)
          const mx = Math.max(0, PHYS.maxRun * POT.chargeSpeed - (p.grounded ? PHYS.accG : PHYS.accA) * dt);
          p.vx = clamp(p.vx, -mx, mx);
          break;
        }
        case 'pow': sw.t -= dt; if (sw.t <= 1e-9) { sw.s = 'cool'; sw.t = POT.cool; } break;
        case 'cool': sw.t -= dt; if (sw.t <= 1e-9) sw.s = 'idle'; break;
      }
      if (sw.anim > 0) sw.anim = Math.max(0, sw.anim - dt);
      if (sw.flash > 0) sw.flash = Math.max(0, sw.flash - dt);
    }
  },
  step(dt) {
    const st = G.mst, rt = potNow(); potCourtStep(st, dt); potLead(st, dt); const nt = potNetTop();
    potClampPlayers(); W4.look(dt);
    const booms = [], ticker = potNext(st);
    for (const pt of st.pots) {
      if (!pt.alive) continue;
      pt.cd[0] = Math.max(0, pt.cd[0] - dt); pt.cd[1] = Math.max(0, pt.cd[1] - dt);
      // swings and bodies: only the player whose half holds the potato's centre can touch it
      for (const p of G.players) {
        if (!p.alive || pt.hover) continue;
        const k = p.id, sw = st.sw[k], fwd = k === 0 ? 1 : -1;
        if (potSide(pt.x) !== k) continue;
        const hb = potHitbox(p);
        const hx = clamp(pt.x, hb.x0, hb.x1), hy = clamp(pt.y, hb.y0, hb.y1);
        const inHit = (pt.x - hx) ** 2 + (pt.y - hy) ** 2 <= pt.r * pt.r;
        if ((sw.s === 'tap' || sw.s === 'pow') && inHit && pt.cd[k] <= 0) {
          const power = sw.s === 'pow' ? sw.power : 0;
          const spike = !p.grounded && pt.y < nt - 4 && Math.abs(pt.x - POT.netX) < POT.spikeZone;
          const aim = ((p.input.right ? 1 : 0) - (p.input.left ? 1 : 0)) * fwd;
          const isSet = p.input.down && !spike && !pt.setUsed[k];
          const big = spike || power >= 0.5;
          if (isSet) { // a set: pop it straight up toward the net on your own side, ready for your own spike (once per visit)
            const tx = POT.netX - fwd * POT.setBack, ft = 2 * POT.setV / pt.g;
            pt.vy = -POT.setV; pt.vx = clamp((tx - pt.x) / ft, -POT.setMaxVx, POT.setMaxVx); pt.rest = false; pt.setUsed[k] = true;
            st.stats.sets[k]++; sw.animK = 'set'; sw.anim = 0.25;
            Sfx.play('potSet', k); rumble(k, 0.15, 0.35, 60);
            FX.smoke(pt.x, pt.y, 4, 'rgba(255,255,255,0.8)', 7);
          } else {
            const u = potContact(p, pt);
            potShot(pt, k, power, spike, aim, u);
            st.stats.hits[k]++;
            if (!spike) {
              if (u >= 0.75) { st.stats.high[k]++; potPop('HIGH!', pt.x, pt.y - 22, '#fff6e6', 13, { life: 0.6, rise: 20 }); }
              else if (u <= 0.25) { st.stats.long[k]++; potPop('LONG!', pt.x, pt.y - 22, '#fff6e6', 13, { life: 0.6, rise: 20 }); }
            }
            const way = Math.atan2(pt.vy, pt.vx); pt.fire = spike && power >= 0.5 ? 1.4 : power >= 0.95 ? 0.8 : 0; st.tried[k]++;
            if (spike) { st.stats.spikes[k]++; Sfx.play('whoosh', k); potPop(pt.fire ? 'METEOR!' : 'SPIKE!', pt.x, pt.y - 26, pt.fire ? '#ffb04a' : PCOL[k], pt.fire ? 26 : 20); }
            if (power >= 0.5) st.stats.power[k]++;
            Sfx.play(big ? 'potSmash' : 'potWhack', k);
            if (big) { rumble(k, 0.4, 0.6, 110); FX.hit(pt.x, pt.y, { k: 0.6 + 0.6 * power + (spike ? 0.3 : 0), col: PCOL[k], dir: way }); Cam.kick(Math.cos(way) * 12, Math.sin(way) * 8); if (pt.fire > 1) { Cam.punch(0.1); potSlow(0.35, 0.3); potCheer(k, 0.9); } else potCheer(k, 0.5); }
            else { rumble(k, 0.15, 0.35, 60); FX.hit(pt.x, pt.y, { k: 0.3, col: '#ffffff', dir: way }); }
            pt.trailCol = k; pt.trail = [];
          }
          pt.last = k; pt.cd[k] = POT.touchCD; pt.ramp = Math.min(POT.rampMax, pt.ramp + POT.rampPer); pt.landed = false;
          sw.s = 'cool'; sw.t = POT.cool; sw.charge = 0;
          continue;
        }
        // body contact: a fast shot from the other side bonks you; otherwise it pops off your head or bumps off your side
        if (pt.cd[k] > 0) continue;
        const bx = clamp(pt.x, p.x, p.x + p.w), by = clamp(pt.y, p.y, p.y + p.h);
        if ((pt.x - bx) ** 2 + (pt.y - by) ** 2 > pt.r * pt.r) continue;
        const speed = Math.hypot(pt.vx, pt.vy);
        if (speed >= POT.bonkV && pt.last === 1 - k && st.bonkSafe[k] <= 0) {
          knock(p, Math.sign(pt.vx || -fwd) * 140, p.grounded ? -160 : p.vy, POT.bonkStun, 0.25);
          st.bonkSafe[k] = POT.bonkSafe; st.lastBonk[k] = rt;
          pt.vx *= 0.15; pt.vy = -220; pt.rest = false;
          st.stats.bonks[1 - k]++;
          Sfx.play('potBonk', k); rumble(k, 0.8, 0.5, 200);
          FX.hit(p.x + p.w / 2, p.y, { k: 1.2, col: C.gold, dir: -1.57 }); potSlow(0.4, 0.35); Cam.punch(0.08); potCheer(1 - k, 1);
          potPop('BONK!', p.x + p.w / 2, p.y - 46, C.gold, 22);
        } else if (pt.y < p.y + 4) {
          pt.y = p.y - pt.r; pt.vy = -POT.popVy * pt.ph.popMul + Math.min(0, p.vy) * 0.3;
          pt.vx = pt.vx * 0.4 + p.vx * 0.4 + fwd * POT.popFwd; pt.rest = false;
          Sfx.play('potPop', k);
        } else {
          const s = Math.sign(pt.x - (p.x + p.w / 2)) || fwd;
          // bumped off your side, but never past the net pole: with no room between you and the pole it pops up over you
          const nx = s > 0 ? p.x + p.w + pt.r : p.x - pt.r, lim = POT.netX - fwd * (POT.netHalf + pt.r);
          if ((nx - lim) * fwd > 0) {
            pt.x = k === 0 ? Math.min(pt.x, lim) : Math.max(pt.x, lim); pt.y = Math.min(pt.y, p.y - pt.r);
            pt.vy = -POT.popVy * pt.ph.popMul; pt.vx = -fwd * POT.popFwd;
          } else {
            pt.x = nx;
            pt.vx = s * Math.max(140, Math.abs(pt.vx - p.vx) * 0.5) * pt.ph.popMul + p.vx * 0.5; pt.vy = Math.min(pt.vy, -200 * pt.ph.popMul);
          }
          pt.rest = false;
          Sfx.play('potPop', k);
        }
        pt.last = k; pt.cd[k] = POT.touchCD; pt.landed = false;
      }
      if (pt.hover) continue;
      // flight
      const ev = [], side0 = potSide(pt.x);
      potPhys(pt, dt, ev);
      const side1 = potSide(pt.x);
      if (side1 !== side0) {
        pt.setUsed = [false, false]; pt.lastCross = rt; pt.crossings++;
        st.rally++; st.stats.longest = Math.max(st.stats.longest, st.rally);
      }
      if (ev.includes('net')) { if (rt - pt.netHitT > 0.2) Sfx.play('potNet'); pt.netHitT = rt; }
      if (ev.includes('wall')) { Sfx.play('wall'); st.wallHit[side1] = G.clock; st.wallY = pt.y; }
      const landed = ev.includes('land'), rested = ev.includes('rest');
      if (landed || rested) st.rally = 0;
      // red-hot: touching the floor sets it off at once
      if (pt.fuse <= POT.hotAt && (landed || rested || pt.rest)) { pt.hotLand = true; booms.push(pt); continue; }
      if (landed) pt.squash = 0.16;
      // (the Bouncy Spud only pays for its first landing after a touch: its boings that follow are free)
      if (landed && !(pt.ph.oneSizzle && pt.landed)) {
        pt.fuse -= POT.sizzle; pt.landT = rt; pt.sizzleT = 0.35; st.stats.drops[side1]++; pt.landed = true;
        Sfx.play('potSizzle'); rumble(side1, 0.1, 0.3, 80);
        FX.dust(pt.x, pt.y + pt.r, 0, 9, potDustCol(st)); FX.ring(pt.x, pt.y + pt.r, 26, '#fff0c0', 2.5, 0.25); FX.sparks(pt.x, pt.y + pt.r, 5, '#ff9a3c', -1.57, 2, 160);
        potPop('-1 s', pt.x, pt.y - pt.r - 18, '#ffb37a', 15, { life: 0.7, rise: 22 });
      } else if (landed) { Sfx.play('potBoing'); FX.ring(pt.x, pt.y + pt.r, 22, '#ffffff', 2, 0.22); }
      // the fuse: 1 s/s, x3 while it lies on the floor
      pt.fuse -= dt * (pt.rest ? POT.restBurn : 1);
      st.stats.sideT[side1] += dt / st.pots.length;
      st.roundSideT[side1] += dt / st.pots.length;
      if (pt === ticker) {
        if (!pt.hot && pt.fuse <= POT.hotAt) potGoHot(pt, true);
        pt.tickT -= dt;
        if (pt.tickT <= 0) {
          pt.tickT = potTickGap(pt.fuse);
          Sfx.play(pt.fuse <= POT.hotAt ? 'potTickHot' : 'potTick');
          if (pt.fuse <= POT.warnAt) pt.pulse = 0.1;
          if (pt.fuse <= POT.hotAt) rumble(side1, 0, 0.25, 40);
        }
      } else if (!pt.hot && pt.fuse <= POT.hotAt) potGoHot(pt, false);
      if (pt.pulse > 0) pt.pulse = Math.max(0, pt.pulse - dt);
      if (pt.sizzleT > 0) pt.sizzleT = Math.max(0, pt.sizzleT - dt);
      if (pt.squash > 0) pt.squash = Math.max(0, pt.squash - dt);
      pt.spin += pt.vx * dt * 0.02;
      if (pt.fire > 0) { pt.fire -= dt; if (G.tickN % 3 === 0) fxAdd({ kind: 'soft', x: pt.x + _fxR(-4, 4), y: pt.y + _fxR(-4, 4), vx: pt.vx * 0.1, vy: pt.vy * 0.1 - 20, life: 0.38, col: ['#fff0a0', '#ffc04a', '#ff8a3c', '#e8503a'][G.tickN / 3 % 4 | 0], size: pt.r * 0.9 }); }
      // the last half second, in the air: time nearly stops
      if (pt === ticker && pt.fuse < 0.5 && !pt.rest && !st.lastS) { st.lastS = true; potSlow(0.32, 1.5); }
      // a fast shot leaves a streak
      if (Math.hypot(pt.vx, pt.vy) > 700) { pt.trail.push([pt.x, pt.y]); if (pt.trail.length > 6) pt.trail.shift(); } else if (pt.trail.length) pt.trail.shift();
      potSparks(pt, dt);
      if (pt.fuse <= 0) { pt.fuse = 0; booms.push(pt); }
    }
    this.anim(dt);
    if (booms.length) potResolve(booms);
  },
  // visual timers that run in every phase (pops, explosions, smoke)
  anim(dt) {
    const st = G.mst, m = G.match;
    for (const q of st.pops) {
      if (q.mitts) { q.t = Math.min(q.t + dt, 0.9); if (m && m.phase === 'live') { q.gone = (q.gone || 0) + dt; } continue; }
      q.t += dt;
    }
    st.pops = st.pops.filter(q => q.mitts ? (q.gone || 0) < 0.4 : q.t < q.life);
    for (const b of st.booms) b.t += dt;
    st.fans[0] = Math.max(0, st.fans[0] - dt * 0.7); st.fans[1] = Math.max(0, st.fans[1] - dt * 0.7); if (st.hotCard > 0) st.hotCard -= dt;
    for (const q of st.mash) { q.t += dt; if (q.wet) continue; q.vy += 1100 * dt; q.x += q.vx * dt; q.y += q.vy * dt; if (q.x < POT.left - 60 || q.x > POT.right + 60) q.vx = 0; if (q.y > POT.floorY + q.a * 1.6 - 4 && q.vy > 0) { q.wet = true; q.y = POT.floorY + q.a * 1.6 - 4; } }
  },
  idle(dt) {
    const st = G.mst, m = G.match; W4.hold(dt);
    if (!st.pots) return;
    potLead(st, dt); potClampPlayers(dt);
    // the round is over: a wind-up in progress is dropped (no ring or raised mitts through the banner and the results)
    if (m && (m.phase === 'end' || m.phase === 'over')) for (const sw of st.sw) if (sw.s === 'wind') { sw.s = 'idle'; sw.charge = 0; sw.fullT = 0; }
    for (const pt of st.pots) if (pt.alive) { potSparks(pt, dt); if (pt.pulse > 0) pt.pulse = Math.max(0, pt.pulse - dt); }
    this.anim(dt);
    // the loser of the round is sooty and smokes a little during the banner
    if (m && m.phase === 'end' && st.soot >= 0) {
      const p = G.players[st.soot];
      st.sootT -= dt;
      if (st.sootT <= 0 && p.alive) { st.sootT = 0.14; fxAdd({ kind: 'soft', x: p.x + p.w / 2 + _fxR(-6, 6), y: p.y - 2, vx: _fxR(-10, 10), vy: _fxR(-70, -40), life: 0.9, col: 'rgba(70,62,72,0.6)', size: _fxR(4, 7), grow: 10 }); }
    }
  },
  tiebreak() {
    // two ties in a row: whoever had the potato on their side for less time in this round takes it
    const s = G.mst.roundSideT;
    if (Math.abs(s[0] - s[1]) < 1e-9) return -1;
    return { winner: s[0] < s[1] ? 0 : 1, reason: 'Kept the potato away longer!' };
  },
  stats() {
    const s = G.mst.stats, out = [{ label: 'Hits', values: s.hits.slice() }];
    if (s.spikes[0] + s.spikes[1] > 0) out.push({ label: 'Spikes', values: s.spikes.slice() });
    if (s.bonks[0] + s.bonks[1] > 0) out.push({ label: 'Bonks', values: s.bonks.slice() });
    out.push({ label: 'Potato time', values: [Math.round(s.sideT[0]), Math.round(s.sideT[1])] }); // seconds on your side (a ' s' suffix wraps)
    out.push('Longest rally: ' + s.longest + ' over the net');
    return out;
  },
};

Sfx.extra.potWhack = function (p) { this.tone(520 * p, 0.05, 'square', 0.05, 300 * p); this.tone(160, 0.08, 'triangle', 0.06, 110); };
Sfx.extra.potSmash = function (p) { this.tone(1400, 0.04, 'square', 0.05, 500); this.tone(220 * p, 0.14, 'sawtooth', 0.04, 90); };
Sfx.extra.potSet = function (p) { this.tone(440 * p, 0.08, 'triangle', 0.05, 880 * p); };
Sfx.extra.potBoing = function () { this.tone(260, 0.12, 'sine', 0.05, 620); };
Sfx.extra.potPop = function (p) { this.tone(300 * p, 0.06, 'sine', 0.06, 520 * p); };
Sfx.extra.potFull = function (p) { this.tone(1320 * p, 0.1, 'triangle', 0.05); this.tone(1760 * p, 0.12, 'triangle', 0.04, null, 0.05); };
Sfx.extra.potSizzle = function () { this.tone(2400, 0.22, 'sawtooth', 0.012, 900); this.tone(180, 0.08, 'triangle', 0.05, 120); };
Sfx.extra.potNet = function () { this.tone(200, 0.06, 'triangle', 0.05, 140); };
Sfx.extra.potTick = function () { this.tone(1100, 0.03, 'square', 0.025); };
Sfx.extra.potTickHot = function () { this.tone(1500, 0.035, 'square', 0.03); };
Sfx.extra.potHot = function () { [880, 660].forEach((f, i) => this.tone(f, 0.1, 'square', 0.04, null, i * 0.1)); };
Sfx.extra.potBonk = function () { this.tone(330, 0.05, 'triangle', 0.05, 220); this.tone(1300, 0.1, 'triangle', 0.03, 1700, 0.05); };
Sfx.extra.potServe = function () { this.tone(900, 0.25, 'sine', 0.04, 500); };
Sfx.extra.potFizz = function () { this.tone(1800, 0.3, 'sawtooth', 0.01, 300); };
Sfx.extra.potCrowd = function () { this.noise(1.1, { f: 650, to: 1500, vol: 0.06 }); this.noise(0.7, { f: 1500, to: 900, vol: 0.04 }); };
Sfx.extra.potWind = function () { this.noise(1.3, { f: 420, to: 900, vol: 0.09 }); };
Sfx.extra.potCrab = function () { [0, 0.09, 0.18].forEach(d => this.tone(1500, 0.03, 'square', 0.03, 1100, d)); };
Sfx.extra.potBoom = function () { this.tone(160, 0.6, 'sawtooth', 0.09, 40); this.tone(90, 0.7, 'triangle', 0.1, 30, 0.02); this.tone(1200, 0.15, 'square', 0.03, 200); };

// the level: 44 x 22 tiles, the court from x = 210 to 1110 between two walls that the view hangs nets on
(() => {
  const rows = []; for (let y = 0; y < 22; y++) rows.push(y < 18 ? '......%' + '.'.repeat(30) + '%......' : '%'.repeat(44)); const put = (x, ch) => { rows[17] = rows[17].slice(0, x) + ch + rows[17].slice(x + 1); }; put(13, '1'); put(30, '2');
  Object.assign(LEVELS.find(l => l.name === 'Hot Potato Volleyball'), {
    drawn: true, mode: 'potato', match: { bestOf: 5 }, act: { label: 'hit' }, legend: { down: '+ hit = set', padDown: 'down + hit = set' }, // (there is nothing to drop through here: ▼ + hit sets)
    stomp: false, big: true, // the two players never meet (the net keeps them apart)
    cam: { zoom: 1.4, min: 0.84, look: 16, pad: [130, 96], leash: false, y: 0.6 }, scenes: ['pot1', 'pot2', 'pot3', 'pot4', 'pot5'], theme: { terrain: { base: 'beach', under: '' }, grass: '#f3d68f', grassDark: '#d9ae5c' },
    tip: 'Hit the potato over the net! If it goes BOOM on your side, you lose. Red-hot? Don’t let it land!',
    howTo: [
      'Where you hit it aims it: get under the potato to pop it up HIGH, or hit it beside your head to send it LONG and flat. The dots show which way it will go.',
      'Every round is a new court with a new potato: a windy pier, a bouncy float, a net held by crabs and two spuds at once.',
    ],
    switches: {}, signs: [], map: rows,
  });
})();
