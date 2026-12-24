/* Pip & Bo - Level 7-4 Bumper Cars (versus): the rules. The looks are in bumper-cars-art.js. */
'use strict';

/* ===== 7-4 Bumper Cars (mode 'bumper', versus, best of 5): bumper cars on five islands of the castle fair (Dec 2026) =====
   Seen from above with things standing up. def.ownStep: this mode runs the whole live tick; the platformer players are hidden
   (their heroes sit in the cars). Every round is another place with its own trouble:
     yard    the castle court: a fountain in the middle, and cannons on the moat that roll rubber balls across
     ice     the frozen moat: slippery, snowmen to burst, a parade of geese sliding on their bellies; the ice breaks early
     fair    the jesters' night fair: pinball posts, and a turnstile with two long gloves that swats whoever is near
     garden  the royal garden: carpets that push you, and ramps that throw you over the ponds. Land next to the other: STOMP
     dragon  the dragon's hoard: it spits fire at the cars, and the floor it hits sinks into the lava for a while
   In all of them a prize comes down by parachute (KING SIZE, ROCKET or a DUCK RING that saves you once) and the edge crumbles.
   Every top-level name is prefixed bumper / BUMPER, every sound is Sfx.extra.bumper*.
   Rule randomness only from MODES.bumper.rand; looks use their own bumperVR. */
const BUMPER = {
  // car (px, s)
  r: 20, accel: 900, turn: 7.5, maxV: 240, capDrag: 8, grip: 8, coast: 2.0, coastMin: 80, thrustMin: 0.15, pushDrag: 0.3,
  // boost (act, tap only)
  boostAdd: 240, boostV: 440, boostT: 0.22, boostCD: 1.5, boostMass: 1, boostTurn: 0.3, superT: 1.5, superV: 540, superAdd: 320, superKick: 2.2, assistAng: 0.8, assistMax: 0.55, assistR: 260,
  // touch diagonals: one arrow held on the touch pad and the other car 22.5°..touchAng off it (and nearer than touchR)
  // -> the car steers the diagonal on that side (what a keyboard player gets by holding two keys); never finer than 8-way
  touchHelp: true, touchAng: 1.18, touchR: 420,
  // bumps
  e: 0.8, kNose: 0.6, headOn: 1, headOnIdle: 0.5, boostKick: 1.8, sideCos: 0.5, hitMin: 60, bigBump: 400,
  dizzyMin: 260, dizzyBase: 0.15, dizzyMax: 0.5, dizzySpan: 300, dizzyGrip: 3, spinK: 0.025, spinMax: 14, spinDrag: 4,
  // edge
  teeterV: 150, teeterT: 0.6, teeterDrag: 8, teeterAcc: 0.5, teeterBack: 450, creditT: 3,
  edgeBrake: true, brakeHit: 1.0,   // (lead review) edge brake: driving off by yourself always teeters (not on the ice)
  selfPull: 500, selfT: 1.0,        // (playtest) a braked teeter's wheels pull it back to land by themselves (px/s²), and it may last up to selfT s
  // flags (lives) + respawn
  flags: 3, sinkT: 1.0, dropT: 0.9, ghostT: 1.0, sinkDrag: 12,
  // the edge crumbles ring by ring (ring 0 = the outer ring of floor)
  crumbleAt: 23, crumbleEvery: 7, crumbleWarn: 2, crumbleRings: 4,
  // comeback: a player goldMin+ rounds behind gets gold flags (extra lives) and a super boost ready on every life
  goldMin: 1, goldFlags: 1, goldMax: 1, heavy1: 1, heavy2: 1, goldSuper: true,
  // things that stand on the floor: bounce, least bounce speed
  wellE: 0.5, towerE: 1.2, towerMin: 200, snowV: 90, snowBack: 9,
  // carpets and ramps
  padV: 460, padCD: 0.5, padSlide: 0.35, rampV: 60, jumpV: 345, jumpZ: 275, jumpG: 900, stompR: 120, stompV: 420,
  // rolling things: cannonballs, sliding geese
  balls: false, ballR: 15, ballV: 330, ballM: 2.2, ballE: 0.8, ballEvery: 5, ballFirst: 9, ballWarn: 1.2, ballLife: 6, parade: 1,
  // the turnstile
  arm: false, armR: 158, armW: 1.05, armUp: 0.95, armE: 0.5, armKick: 130, armTurn: 11,
  // the dragon
  fire: false, fireFirst: 5, fireEvery: 4.6, fireWarn: 1.5, fireR: 58, firePush: 120, fireV: 330, fireBack: 6,
  // prizes: what comes down, when, how long each lasts
  prizeAt: 7, prizeEvery: 12, prizeFall: 1.7, prizeStay: 9, kingT: 7, kingR: 29, kingM: 2.4, rocketT: 6, rocketCD: 0.5,
  ice: false,
};
const BUMPER_TWISTS = {
  yard: { name: 'Castle Court', hint: 'Bump the other car into the moat! Boost to ram.', P: { balls: true } },
  ice: { name: 'The Frozen Moat', hint: 'Slippery! Mind the sliding geese.', P: { ice: true, grip: 2.5, coast: 1.0, coastMin: 25, accel: 560, turn: 5.5, dizzyGrip: 1.6, maxV: 220, boostV: 360, boostAdd: 180, superV: 420, superAdd: 240,
    balls: true, parade: 5, ballR: 12, ballV: 250, ballM: 0.7, ballFirst: 6, ballEvery: 7, crumbleAt: 20 } },
  fair: { name: 'Night Fair', hint: 'The big gloves swat you. Bounce off the posts!', P: { arm: true } },
  garden: { name: 'Royal Garden', hint: 'Race over a ramp and land next to the other car: STOMP!', P: { crumbleAt: 22 } },
  dragon: { name: "The Dragon's Hoard", hint: 'It spits fire at you. Keep moving!', P: { fire: true, crumbleAt: 24 } },
  sudden: { place: 'dragon', name: 'Sudden Death', hint: 'One flag each. First splash loses!', P: { fire: true, flags: 1, fireFirst: 3, crumbleAt: 5, crumbleEvery: 6, goldFlags: 0, prizeAt: 99 } },
};
/* The islands: `in(u, v)` = is there floor on the tile u, v (tiles from the middle, both halves)? Everything is the same
   under a half turn about the middle, which swaps the two homes. props [kind, x, y, r], pads [x, y, dx, dy], ramps
   [x, y, dx, dy, w, h], all px from the middle; spots = where a prize may land */
const BUMPER_CX = 720, BUMPER_CY = 420;
const BUMPER_LIQ = { yard: 'moat', ice: 'icy water', fair: 'canal', garden: 'pond', dragon: 'lava' };
const BUMPER_ARENAS = {
  yard: { in: (u, v) => Math.abs(u) <= 14 && Math.abs(v) <= 6 && Math.abs(u) + Math.abs(v) <= 17.2, home: 300, props: [['well', 0, 0, 36]], lanes: [-105, 0, 105], spots: [[0, -105], [0, 105]] },
  ice: { in: (u, v) => (Math.abs(u) / 14.6) ** 2.5 + (Math.abs(v) / 6.4) ** 2.5 <= 1, home: 285, props: [['snow', -150, -75, 17], ['snow', 150, 75, 17], ['snow', -60, 105, 17], ['snow', 60, -105, 17]], lanes: [-90, 0, 90], spots: [[0, 0]] },
  fair: { in: (u, v) => Math.abs(u) <= 14 && Math.abs(v) <= 4.2 + Math.abs(u) * 0.17 && Math.abs(u) + Math.abs(v) <= 17.6, home: 330, props: [['post', -240, 105, 24], ['post', 240, -105, 24], ['post', -225, -110, 24], ['post', 225, 110, 24], ['hub', 0, 0, 24]], spots: [[0, -95], [0, 95]] },
  garden: { in: (u, v) => Math.abs(u) <= 15 && Math.abs(v) <= 6 && Math.abs(u) + Math.abs(v) <= 19 && !(u > -8 && u < -4 && v > -4 && v < -1) && !(u < 8 && u > 4 && v < 4 && v > 1), home: 375, props: [['statue', 0, 0, 27]],
    pads: [[-195, 75, 1, 0], [195, -75, -1, 0]], ramps: [[-258, -75, 1, 0, 36, 86], [-102, -75, -1, 0, 36, 86], [102, 75, 1, 0, 36, 86], [258, 75, -1, 0, 36, 86]], spots: [[0, -120], [0, 120]] },
  dragon: { in: (u, v) => Math.abs(u) <= 14 && Math.abs(v) <= 6 && Math.abs(u) + Math.abs(v) <= 17.8 && !(Math.abs(u) < 2 && Math.abs(v) > 5) && !(u < -12 && v > 0 && v < 2) && !(u > 12 && v < 0 && v > -2), home: 300, props: [['gem', 0, 0, 26]], spots: [[-150, 0], [150, 0]] },
};
const BUMPER_PRIZES = { king: { say: 'KING SIZE!', col: '#ffd23f' }, rocket: { say: 'ROCKET!', col: '#ff7a4a' }, duck: { say: 'DUCK RING!', col: '#ffe04a' } };
const bumperP = () => (G.mst && G.mst.P) || BUMPER;
// looks-only randomness (particles, wobble): never MODES.bumper.rand, so the rules' random sequence doesn't depend on the looks
let bumperVS = 20240607;
const bumperVR = () => { bumperVS = (Math.imul(bumperVS, 1664525) + 1013904223) >>> 0; return bumperVS / 4294967296; };
const bumperHash = (a, b) => (((Math.imul(a + 7, 73856093) ^ Math.imul(b + 3, 19349663)) >>> 0) % 1000) / 1000;
function bumperFloorAt(x, y) {
  const f = G.mst.floor, row = f && f[Math.floor(y / T)];
  return row && row[Math.floor(x / T)] > 0 ? 1 : 0;
}
// is this player's jump (A / B) coming from their own controller right now? Per player, so mixed keyboard + controller
// play works: a keyboard player's W is "up", a controller player's A is a boost (the stick gives "up" there).
function bumperPadJump(id) {
  try { const pd = padFor(padSlots(), id), s = pd && Pads.prev[pd.ix]; return !!(s && s.jump); } catch (e) { return false; }
}
function bumperMakeCar(k) {
  const P = bumperP(), s = G.mst.home[k];
  return { id: k, x: s.x, y: s.y, vx: 0, vy: 0, a: k ? Math.PI : 0, spin: 0, r: P.r,
    state: 'drive', t: 0, boostT: 0, cd: 0, readyT: 0, super: false, dizzy: 0, slideT: 0, ghost: 0, teeter: 0, selfT: false, flags: P.flags, gold: 0, z: 0, vz: 0, king: 0, rocket: 0, duck: false,
    lastHitBy: -1, lastHitT: 9, lastHitKind: 'bump', crumbT: 9, padCD: 0,
    // looks only (never read by the rules)
    wob: 0, wheel: 0, honkT: 0, honkSnd: 0, popT: 9, pop: '', popCol: '#fff', readyFlash: 0, sq: 0, lostFlag: null, dripT: 0, markT: 0, mk: null };
}
function bumperSolid(c) { return c.state === 'drive' || c.state === 'teeter'; }
function bumperMass(c) { return (c.boostT > 0 ? bumperP().boostMass : 1) * (c.heavy || 1) * (c.king > 0 ? bumperP().kingM : 1); }
// is this player steering with the on-screen touch pad right now?
function bumperOnTouch(id) {
  const tt = MODES.bumper.testTouch; if (tt) return !!tt[id];
  try { const t = touchState[id]; return !!(t && (t.left || t.right || t.jump || t.down)); } catch (e) { return false; }
}
function bumperInput(p) {
  const i = p.input, up = i.up || (i.jump && !bumperPadJump(p.id));
  let dx = (i.right ? 1 : 0) - (i.left ? 1 : 0), dy = (i.down ? 1 : 0) - (up ? 1 : 0);
  const out = { dx, dy, any: dx !== 0 || dy !== 0 };
  // touch has no diagonals with one thumb: a single arrow whose side the other car is on turns into that diagonal
  const P = bumperP(), st = G.mst;
  if (P.touchHelp && out.any && (dx === 0 || dy === 0) && st.cars && bumperOnTouch(p.id)) {
    const c = st.cars[p.id], o = st.cars[1 - p.id];
    if (bumperSolid(o) && o.ghost <= 0) {
      const ox = o.x - c.x, oy = o.y - c.y, d = Math.hypot(ox, oy), da = bumperAngDiff(Math.atan2(dy, dx), Math.atan2(oy, ox));
      if (d < P.touchR && Math.abs(da) > Math.PI / 8 && Math.abs(da) <= P.touchAng) {
        const s = Math.sign(da); out.dx = dx - s * dy; out.dy = dy + s * dx; out.help = true; // rotate 45° toward the car
      }
    }
  }
  return out;
}
const bumperAngDiff = (a, b) => { let d = b - a; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; return d; };

// one fresh press of boost (act, or A on a controller)
function bumperBoost(c, live) {
  const P = bumperP(), st = G.mst;
  if (!live || !bumperSolid(c) || c.dizzy > 0) return;
  if (c.cd > 0) { if (c.honkSnd <= 0) { Sfx.play('bumperHonk', c.id); c.honkSnd = 0.35; } c.honkT = 0.5; return; }
  // aim help: bend the boost toward the other car when it is roughly ahead and near
  const o = st.cars[1 - c.id];
  let a = c.a;
  if (bumperSolid(o) && o.ghost <= 0) {
    const dx = o.x - c.x, dy = o.y - c.y, d = Math.hypot(dx, dy), da = bumperAngDiff(c.a, Math.atan2(dy, dx));
    if (d < P.assistR && Math.abs(da) < P.assistAng) { a = c.a + clamp(da, -P.assistMax, P.assistMax); c.a = a; }
  }
  const hx = Math.cos(a), hy = Math.sin(a), fwd = c.vx * hx + c.vy * hy, lat = -c.vx * hy + c.vy * hx;
  const sup = c.rocket > 0 || (P.superT > 0 && c.readyT >= P.superT);
  c.super = sup;
  const nf = Math.min(sup ? P.superV : P.boostV, Math.max(fwd, 0) + (sup ? P.superAdd : P.boostAdd));
  if (sup) { if (!(c.rocket > 0)) bumperPop(c, 'SUPER!', C.gold); st.stat.supers[c.id]++; }
  c.vx = hx * nf - hy * lat * 0.5; c.vy = hy * nf + hx * lat * 0.5;
  c.boostT = P.boostT; c.cd = c.rocket > 0 ? P.rocketCD : P.boostCD; c.readyT = 0; st.stat.boosts[c.id]++;
  Sfx.play(sup ? 'bumperSuper' : 'bumperBoost', c.id); rumble(c.id, sup ? 0.25 : 0.1, sup ? 0.5 : 0.3, sup ? 120 : 80);
  bumperFxBoost(c, hx, hy, sup);
}

// driving: point steering (hold a direction: the nose turns toward it and the car drives)
// (lead review) unit vector from the car's centre to the nearest flagstone (within 2 tiles), or null
function bumperLandDir(c) {
  const st = G.mst; let bx = 0, by = 0, bd = 1e9; const tx0 = Math.floor(c.x / T), ty0 = Math.floor(c.y / T);
  for (let oy = -2; oy <= 2; oy++) for (let ox = -2; ox <= 2; ox++) {
    const tx = tx0 + ox, ty = ty0 + oy; if (!st.floor[ty] || !(st.floor[ty][tx] > 0)) continue;
    const px = clamp(c.x, tx * T, tx * T + T), py = clamp(c.y, ty * T, ty * T + T), d = Math.hypot(px - c.x, py - c.y);
    if (d < bd) { bd = d; bx = px; by = py; }
  }
  return bd < 1e8 && bd > 1e-6 ? [(bx - c.x) / bd, (by - c.y) / bd] : null;
}
function bumperDrive(c, inp, dt) {
  const P = bumperP();
  if (c.cd <= 0) c.readyT += dt; else c.readyT = 0;
  c.cd = Math.max(0, c.cd - dt); c.boostT = Math.max(0, c.boostT - dt); if (c.boostT <= 0) c.super = false; c.slideT = Math.max(0, c.slideT - dt); c.padCD = Math.max(0, c.padCD - dt);
  if (c.dizzy > 0) c.dizzy = Math.max(0, c.dizzy - dt);
  const can = c.dizzy <= 0 && inp && inp.any;
  let thrust = 0;
  if (can) {
    const ta = Math.atan2(inp.dy, inp.dx), da = bumperAngDiff(c.a, ta);
    const turn = P.turn * dt * (c.boostT > 0 ? P.boostTurn : 1);
    c.a += Math.abs(da) <= turn ? da : Math.sign(da) * turn;
    const cosd = Math.cos(bumperAngDiff(c.a, ta));
    thrust = P.accel * clamp((cosd + 0.3) / 1.3, P.thrustMin, 1) * (c.state === 'teeter' ? P.teeterAcc : 1);
  }
  // (lead review) on the edge, only input toward land drives: holding toward the water just wobbles there (no driving out over the moat)
  let landOK = true;
  c.holdOut = false;
  if (c.state === 'teeter' && can) { const d = bumperLandDir(c) || c.landD; c.landD = d; const dot = d ? inp.dx * d[0] + inp.dy * d[1] : 0; landOK = dot > 0; c.holdOut = dot < 0; if (!landOK) thrust = 0; }
  // spin from bumps
  c.a += c.spin * dt; c.spin *= Math.exp(-P.spinDrag * dt);
  if (Math.abs(c.spin) < 0.05) c.spin = 0;
  const hx = Math.cos(c.a), hy = Math.sin(c.a);
  let fwd = c.vx * hx + c.vy * hy, lat = -c.vx * hy + c.vy * hx;
  if (thrust > 0) fwd = Math.min(Math.max(P.maxV, fwd), fwd + thrust * dt); // driving never pushes past maxV
  const slide = c.dizzy > 0 || c.slideT > 0;
  const grip = slide ? P.dizzyGrip : P.grip;
  lat *= Math.exp(-grip * dt);
  if (thrust <= 0) {
    const k = slide ? P.dizzyGrip : P.coast;
    fwd *= Math.exp(-k * dt);
    const s = Math.sign(fwd), m = Math.max(0, Math.abs(fwd) - P.coastMin * dt); fwd = s * m;
  } else fwd *= Math.exp(-P.pushDrag * dt);
  // speed cap (not while boosting): the extra speed fades
  if (c.boostT <= 0 && !slide && Math.abs(fwd) > P.maxV) fwd = Math.sign(fwd) * (P.maxV + (Math.abs(fwd) - P.maxV) * Math.exp(-P.capDrag * dt));
  if (c.state === 'teeter') { fwd *= Math.exp(-P.teeterDrag * dt * (thrust > 0 ? 0.3 : 1)); lat *= Math.exp(-P.teeterDrag * dt); }
  c.vx = hx * fwd - hy * lat; c.vy = hy * fwd + hx * lat;
  // teetering: the wheels scramble straight toward the held direction, whatever way the car faces (so "press back to land" works)
  if (c.state === 'teeter' && can && landOK && P.teeterBack > 0) { const l = Math.hypot(inp.dx, inp.dy); c.vx += inp.dx / l * P.teeterBack * dt; c.vy += inp.dy / l * P.teeterBack * dt; }
  c.x += c.vx * dt; c.y += c.vy * dt;
  c.wheel += fwd * dt * 0.2; c.lat = lat; // looks only
}

// car vs car: an elastic bump plus a "nose kick" (hitting with your front pushes harder; a car facing you blocks it)
function bumperCollide(st, live) {
  const P = bumperP(), [A, B] = st.cars;
  if (!bumperSolid(A) || !bumperSolid(B)) return;
  const dx = B.x - A.x, dy = B.y - A.y, d = Math.hypot(dx, dy), min = A.r + B.r;
  if (A.ghost > 0 || B.ghost > 0) return;
  if (d >= min) return;
  let nx, ny;
  if (d > 1e-6) { nx = dx / d; ny = dy / d; } else { nx = (G.tickN & 1) ? 1 : -1; ny = 0; }
  const mA = bumperMass(A), mB = bumperMass(B), over = min - Math.max(d, 0);
  A.x -= nx * over * mB / (mA + mB); A.y -= ny * over * mB / (mA + mB);
  B.x += nx * over * mA / (mA + mB); B.y += ny * over * mA / (mA + mB);
  const vAn = A.vx * nx + A.vy * ny, vBn = B.vx * nx + B.vy * ny, closing = vAn - vBn;
  if (closing <= 0) return;
  const j = (1 + P.e) * closing / (1 / mA + 1 / mB);
  A.vx -= j / mA * nx; A.vy -= j / mA * ny; B.vx += j / mB * nx; B.vy += j / mB * ny;
  const hAx = Math.cos(A.a), hAy = Math.sin(A.a), hBx = Math.cos(B.a), hBy = Math.sin(B.a);
  const noseA = Math.max(0, hAx * nx + hAy * ny), noseB = Math.max(0, -(hBx * nx + hBy * ny));
  const sA = Math.max(0, vAn), sB = Math.max(0, -vBn);
  // a car facing the hitter blocks the nose kick; a boosting hitter breaks through a block unless the blocker boosts too
  const blkB = A.boostT > 0 && B.boostT <= 0 ? P.headOnIdle : P.headOn, blkA = B.boostT > 0 && A.boostT <= 0 ? P.headOnIdle : P.headOn;
  const kB = P.kNose * sA * noseA * (1 - blkB * noseB) * (A.boostT > 0 ? (A.super ? P.superKick : P.boostKick) : 1);
  const kA = P.kNose * sB * noseB * (1 - blkA * noseA) * (B.boostT > 0 ? (B.super ? P.superKick : P.boostKick) : 1);
  // the kick is an impulse: a heavier hitter kicks harder, a heavier victim moves less
  const kvB = kB * mA / mB, kvA = kA * mB / mA;
  B.vx += kvB * nx; B.vy += kvB * ny; A.vx -= kvA * nx; A.vy -= kvA * ny;
  const dvB = j / mB + kvB, dvA = j / mA + kvA;
  // spin: a hit off the victim's centre line turns it
  const crossB = hBx * ny - hBy * nx, crossA = -(hAx * ny - hAy * nx);
  B.spin = clamp(B.spin + P.spinK * dvB * crossB * (1 - noseB), -P.spinMax, P.spinMax);
  A.spin = clamp(A.spin + P.spinK * dvA * crossA * (1 - noseA), -P.spinMax, P.spinMax);
  for (const [v, dv, s, h, noseV] of [[B, dvB, sA, A, noseB], [A, dvA, sB, B, noseA]]) {
    if (dv >= P.dizzyMin) v.dizzy = Math.max(v.dizzy, P.dizzyBase + (P.dizzyMax - P.dizzyBase) * clamp((dv - P.dizzyMin) / P.dizzySpan, 0, 1));
    if (s >= P.hitMin && v.state === 'teeter') v.teeterHit = true;
    if (s >= P.hitMin) { v.lastHitBy = h.id; v.lastHitT = 0; v.lastHitKind = h.boostT > 0 ? (h.super ? 'super' : 'boost') : noseV < P.sideCos && dv >= P.dizzyMin ? 'side' : 'bump'; }
  }
  if (!live) return;
  const hitter = sA > sB ? A : sB > sA ? B : st.cars[G.tickN & 1];
  if (closing >= P.hitMin) st.stat.bumps++;
  if (closing >= P.bigBump) { st.rbig[hitter.id]++; st.stat.big[hitter.id]++; }
  // looks + sound
  const px = A.x + nx * A.r, py = A.y + ny * A.r, big = closing >= P.bigBump;
  Sfx.play(big ? 'bumperBigBump' : 'bumperBump');
  rumble(A.id, big ? 0.5 : 0.2, big ? 0.6 : 0.3, big ? 160 : 70); rumble(B.id, big ? 0.5 : 0.2, big ? 0.6 : 0.3, big ? 160 : 70);
  A.sq = B.sq = big ? 1 : 0.5;
  bumperFxBump(px, py, nx, ny, closing, big, hitter);
}


const bumperPop = (c, str, col) => { c.pop = str; c.popCol = col; c.popT = 0; };
const bumperTiles = (x, y, r) => { const out = []; for (let ty = Math.floor((y - r) / T); ty <= Math.floor((y + r) / T); ty++) for (let tx = Math.floor((x - r) / T); tx <= Math.floor((x + r) / T); tx++) if (Math.hypot(tx * T + 15 - x, ty * T + 15 - y) <= r) out.push([tx, ty]); return out; };
function bumperDizzy(c, dv) { const P = bumperP(); if (dv >= P.dizzyMin) c.dizzy = Math.max(c.dizzy, P.dizzyBase + (P.dizzyMax - P.dizzyBase) * clamp((dv - P.dizzyMin) / P.dizzySpan, 0, 1)); }
function bumperMark(c, by, kind) { c.lastHitBy = by; c.lastHitT = 0; c.lastHitKind = kind; if (c.state === 'teeter') c.teeterHit = true; }

/* ---------- things that stand on the floor ---------- */
function bumperPropHit(st, c) {
  const P = bumperP();
  for (const q of st.props) {
    if (q.gone > 0 || q.sunk) continue;
    const dx = c.x - q.x, dy = c.y - q.y, d = Math.hypot(dx, dy), min = c.r + q.r;
    if (d >= min || d < 1e-6) continue;
    const nx = dx / d, ny = dy / d, vn = c.vx * nx + c.vy * ny, post = q.kind === 'post';
    if (q.kind === 'snow' && -vn > P.snowV) { // a snowman bursts: the car ploughs on, a little slower
      q.gone = P.snowBack; c.vx *= 0.72; c.vy *= 0.72; c.sq = 0.5; Sfx.play('bumperSnow'); bumperFxSnowman(q, c); continue;
    }
    c.x = q.x + nx * min; c.y = q.y + ny * min;
    if (vn >= 0) continue;
    const out = post ? Math.max(-vn * P.towerE, P.towerMin) : -vn * P.wellE;
    c.vx += (out - vn) * nx; c.vy += (out - vn) * ny;
    if (-vn > (post ? 0 : 120)) {
      Sfx.play(post ? 'bumperTower' : 'bumperThud'); c.sq = 0.6; q.t = 0;
      if (post) c.slideT = Math.max(c.slideT, 0.2);
      bumperFxProp(q, q.x + nx * q.r, q.y + ny * q.r, -vn);
    }
  }
}
function bumperPadHit(st, c) {
  const P = bumperP();
  if (c.padCD > 0) return;
  for (const pd of st.pads) {
    if (Math.abs(c.x - pd.x) > 34 || Math.abs(c.y - pd.y) > 17 || !bumperFloorAt(pd.x, pd.y)) continue; // a carpet on a fallen tile is gone
    const along = c.vx * pd.dx + c.vy * pd.dy, perp = -c.vx * pd.dy + c.vy * pd.dx, na = Math.max(along, P.padV), np = perp * 0.5;
    c.vx = pd.dx * na - pd.dy * np; c.vy = pd.dy * na + pd.dx * np;
    c.slideT = P.padSlide; c.padCD = P.padCD; pd.t = 0;
    Sfx.play('bumperPad', c.id); FX.dust(c.x - pd.dx * 16, c.y, -pd.dx, 6);
    return;
  }
  for (const q of st.ramps) {
    if (Math.abs(c.x - q.x) > q.w / 2 || Math.abs(c.y - q.y) > q.h / 2 || !bumperFloorAt(q.x, q.y)) continue;
    const along = c.vx * q.dx + c.vy * q.dy; if (along < P.rampV) continue;
    const perp = -c.vx * q.dy + c.vy * q.dx, na = Math.max(along, P.jumpV);
    c.vx = q.dx * na - q.dy * perp * 0.3; c.vy = q.dy * na + q.dx * perp * 0.3; c.state = 'air'; c.z = 6; c.vz = P.jumpZ; c.slideT = 0; c.boostT = 0; c.stat = 0;
    Sfx.play('bumperJump', c.id); bumperFxJump(c, q); return;
  }
}
// in the air over a ramp's pond: the car only turns its nose; it comes down with a stomp
function bumperAir(st, c, inp, dt, live) {
  const P = bumperP(); c.z += c.vz * dt; c.vz -= P.jumpG * dt; c.x += c.vx * dt; c.y += c.vy * dt; c.cd = Math.max(0, c.cd - dt);
  if (inp && inp.any) { const da = bumperAngDiff(c.a, Math.atan2(inp.dy, inp.dx)), turn = P.turn * 0.6 * dt; c.a += Math.abs(da) <= turn ? da : Math.sign(da) * turn; }
  if (c.z > 0) return;
  c.z = 0; c.vz = 0; c.state = 'drive'; c.sq = 1;
  if (!bumperFloorAt(c.x, c.y)) { bumperSplash(st, c, live); return; }
  Sfx.play('bumperStomp', c.id); bumperFxStomp(c); if (live) st.stat.jumps[c.id]++;
  const o = st.cars[1 - c.id], dx = o.x - c.x, dy = o.y - c.y, d = Math.hypot(dx, dy);
  if (live && c.leap !== 'home' && bumperSolid(o) && o.ghost <= 0 && d < P.stompR) {
    const nx = d > 1 ? dx / d : Math.sign(c.vx) || 1, ny = d > 1 ? dy / d : 0, k = P.stompV * (1 - 0.55 * d / P.stompR) / Math.max(1, bumperMass(o));
    o.vx += nx * k; o.vy += ny * k; o.slideT = Math.max(o.slideT, 0.25); o.spin = clamp(o.spin + (bumperVR() < 0.5 ? -7 : 7), -P.spinMax, P.spinMax); bumperDizzy(o, k); bumperMark(o, c.id, 'stomp'); st.rbig[c.id]++; st.stat.big[c.id]++;
    bumperPop(c, 'STOMP!', C.gold); c.vx *= 0.5; c.vy *= 0.5; rumble(o.id, 0.5, 0.6, 160);
  }
  c.leap = null;
}

/* ---------- cannonballs (yard) and the parade of geese (ice) ---------- */
function bumperBalls(st, dt, live) {
  const P = bumperP(), B = st.box; let moved = false;
  if (!P.balls) return moved;
  if (live) {
    st.ballT -= dt;
    if (st.ballT <= 0) {
      st.ballT += P.ballEvery;
      const side = st.ballN % 2 === 0 ? st.ballFirstSide : 1 - st.ballFirstSide, L = st.lanes, lane = L[Math.floor(MODES.bumper.rand() * L.length) % L.length];
      st.ballN++;
      for (let k = 0; k < P.parade; k++) st.balls.push({ side, x: side === 0 ? B.x0 - 96 : B.x1 + 96, y: lane, vx: (side === 0 ? 1 : -1) * P.ballV, vy: 0, r: P.ballR, state: 'warn', t: -k * 0.32, k, z: 0, spin: 0 });
      Sfx.play(P.parade > 1 ? 'bumperHonks' : 'bumperFuse');
    }
  }
  for (const b of st.balls) {
    b.t += dt;
    if (b.state === 'warn') { if (b.t >= P.ballWarn) { b.state = 'fly'; b.t = 0; Sfx.play(P.parade > 1 ? 'bumperSlip' : 'bumperCannon'); bumperFxShot(b); } continue; }
    if (b.state === 'fly') { // hop over the water, from the cannon onto the island
      b.x += b.vx * dt; const T1 = 110 / P.ballV, k = Math.min(1, b.t / T1); b.z = Math.sin(k * Math.PI) * 34;
      if (k >= 1) { b.state = 'roll'; b.z = 0; if (P.parade === 1) Sfx.play('bumperThud'); FX.dust(b.x, b.y + 8, 0, 4); }
      continue;
    }
    if (b.state !== 'roll') continue;
    b.x += b.vx * dt; b.y += b.vy * dt; b.spin += b.vx * dt / b.r; b.vy *= Math.exp(-1.5 * dt);
    for (const c of st.cars) {
      if (!bumperSolid(c) || c.ghost > 0) continue;
      const dx = c.x - b.x, dy = c.y - b.y, d = Math.hypot(dx, dy), min = c.r + b.r;
      if (d >= min || d < 1e-6) continue;
      const nx = dx / d, ny = dy / d, mc = bumperMass(c), mb = P.ballM, over = min - d; moved = true;
      c.x += nx * over * mb / (mc + mb); c.y += ny * over * mb / (mc + mb); b.x -= nx * over * mc / (mc + mb); b.y -= ny * over * mc / (mc + mb);
      const cl = (b.vx - c.vx) * nx + (b.vy - c.vy) * ny;
      if (cl <= 0) continue;
      const j = (1 + P.ballE) * cl / (1 / mc + 1 / mb);
      c.vx += j / mc * nx; c.vy += j / mc * ny; b.vx -= j / mb * nx; b.vy -= j / mb * ny;
      const dv = j / mc; bumperDizzy(c, dv);
      c.spin = clamp(c.spin + P.spinK * dv * (Math.cos(c.a) * ny - Math.sin(c.a) * nx), -P.spinMax, P.spinMax);
      bumperMark(c, 2, 'ball'); b.hit = 0.6;
      Sfx.play('bumperBallHit'); rumble(c.id, 0.4, 0.5, 120); c.sq = 0.8;
      if (live) bumperFxBall(c.x - nx * c.r, c.y - ny * c.r, dv, P.parade > 1);
    }
    for (const q of st.props) {
      if (q.gone > 0 || q.sunk) continue;
      const dx = b.x - q.x, dy = b.y - q.y, d = Math.hypot(dx, dy), min = q.r + b.r;
      if (d >= min || d < 1e-6) continue;
      const nx = dx / d, ny = dy / d, vn = b.vx * nx + b.vy * ny; b.x = q.x + nx * min; b.y = q.y + ny * min;
      if (vn < 0) { b.vx -= (1 + P.ballE) * vn * nx; b.vy -= (1 + P.ballE) * vn * ny; Sfx.play('bumperThud'); }
    }
    if (!bumperFloorAt(b.x, b.y)) { b.state = 'sink'; b.t = 0; Sfx.play('bumperSplashS'); bumperFxPlop(b.x, b.y, 0.7); }
    else if (b.t >= P.ballLife) { b.state = 'sink'; b.t = 0; b.popped = true; FX.smoke(b.x, b.y, 6); } // one that got stuck pops away
  }
  st.balls = st.balls.filter(b => !(b.state === 'sink' && b.t > 0.6));
  return moved;
}

/* ---------- the turnstile (fair): two arms with a glove at each end ---------- */
function bumperArm(st, dt, live) {
  const P = bumperP(), A = st.arm; if (!A) return;
  A.t += dt; const want = A.dir * (P.armW + P.armUp * Math.min(1, A.t / 22)) * (live ? 1 : 0.4);
  if (live && (A.turn -= dt) <= 0) { A.turn = P.armTurn; A.dir *= -1; A.ring = 0; Sfx.play('bumperBell'); st.alert = { text: 'The gloves turn round!', t: 0 }; }
  A.w += (want - A.w) * Math.min(1, dt * 2.2); A.a += A.w * dt; A.ring += dt;
  for (const c of st.cars) {
    if (!bumperSolid(c) || c.ghost > 0) continue;
    for (const s of [0, Math.PI]) {
      const ax = Math.cos(A.a + s), ay = Math.sin(A.a + s), rx = c.x - A.x, ry = c.y - A.y, along = clamp(rx * ax + ry * ay, 22, P.armR);
      const px = ax * along, py = ay * along, dx = rx - px, dy = ry - py, d = Math.hypot(dx, dy), min = c.r + (along > P.armR - 6 ? 19 : 7);
      if (d >= min || d < 1e-6 || rx * ax + ry * ay < 0) continue;
      const nx = dx / d, ny = dy / d, sv = A.w * along, vx = -ay * sv, vy = ax * sv; c.x = A.x + px + nx * min; c.y = A.y + py + ny * min;
      const cl = (vx - c.vx) * nx + (vy - c.vy) * ny; if (cl <= 0) continue;
      const push = (vx * nx + vy * ny) > 20, dv = (1 + P.armE) * cl + (push ? P.armKick : 0), k = dv / Math.sqrt(bumperMass(c));
      c.vx += nx * k; c.vy += ny * k; bumperDizzy(c, k); c.sq = 0.8;
      if (push && live) { bumperMark(c, 3, 'arm'); c.spin = clamp(c.spin + Math.sign(A.w) * 5, -P.spinMax, P.spinMax); A.hit = 0; A.hitS = s; Sfx.play('bumperSwat'); bumperFxSwat(A.x + px, A.y + py, nx, ny); rumble(c.id, 0.5, 0.6, 140); }
    }
  }
}

/* ---------- the dragon: it spits at a car's spot; where it lands the floor sinks for a while ---------- */
function bumperFire(st, dt, live) {
  const P = bumperP(); if (!P.fire) return;
  if (live && (st.fireT -= dt) <= 0) {
    st.fireT += P.fireEvery * (st.t > 25 ? 0.7 : 1);
    const on = st.cars.filter(c => bumperSolid(c)), c = on.length ? on[st.fireN % on.length] : null; st.fireN++;
    if (c) {
      const l = 0.55, x = clamp(c.x + clamp(c.vx, -200, 200) * l, st.box.x0 + 20, st.box.x1 - 20), y = clamp(c.y + clamp(c.vy, -200, 200) * l, st.box.y0 + 20, st.box.y1 - 20);
      const f = { x, y, t: 0, state: 'warn', tiles: [] }; if (Math.hypot(x - st.cx, y - st.cy) < 80) f.x += (x < st.cx ? -1 : 1) * 70;
      f.tiles = bumperTiles(f.x, f.y, P.fireR).filter(([tx, ty]) => st.floor[ty] && st.floor[ty][tx] > 0 && !st.props.some(q => Math.hypot(tx * T + 15 - q.x, ty * T + 15 - q.y) < q.r + 16));
      for (const [tx, ty] of f.tiles) st.floor[ty][tx] = 2; st.floorVer++; st.fires.push(f); Sfx.play('bumperRoar');
    }
  }
  for (const f of st.fires) {
    f.t += dt;
    if (f.state === 'warn' && f.t >= P.fireWarn) {
      f.state = 'hole'; f.t = 0;
      for (const [tx, ty] of f.tiles) if (st.floor[ty][tx]) { st.floor[ty][tx] = 0; st.falling.push({ tx, ty, t: 0 }); } st.floorVer++;
      Sfx.play('bumperFire'); bumperFxFire(f);
      for (const c of st.cars) {
        if (!bumperSolid(c)) continue; const dx = c.x - f.x, dy = c.y - f.y, d = Math.hypot(dx, dy) || 1; if (d > P.firePush) continue;
        const k = P.fireV * (1 - 0.6 * d / P.firePush) / Math.sqrt(bumperMass(c)); c.vx += dx / d * k; c.vy += dy / d * k; if (live) bumperMark(c, 4, 'fire'); c.crumbT = 9; rumble(c.id, 0.6, 0.7, 180);
      }
    } else if (f.state === 'hole' && f.t >= P.fireBack) {
      f.state = 'back'; f.t = 0; f.tiles = f.tiles.filter(([tx, ty]) => st.floor0[ty][tx] && st.ringOf[ty][tx] >= st.cr.rings); for (const [tx, ty] of f.tiles) st.floor[ty][tx] = st.cr.warn && st.ringOf[ty][tx] === st.cr.rings ? 2 : 1; st.floorVer++; Sfx.play('bumperThud');
    }
  }
  st.fires = st.fires.filter(f => !(f.state === 'back' && f.t > 0.5));
}

/* ---------- prizes: a crate under a parachute ---------- */
function bumperPrize(st, dt, live) {
  const P = bumperP(); let q = st.prize;
  if (!q) {
    if (!live || (st.prizeT -= dt) > 0) return; st.prizeT = P.prizeEvery;
    const r = MODES.bumper.rand, spots = st.spots.filter(([x, y]) => bumperFloorAt(x, y) === 1); if (!spots.length) return;
    const [x, y] = spots[Math.floor(r() * spots.length)], kinds = Object.keys(BUMPER_PRIZES).filter(k => k !== st.lastPrize), kind = kinds[Math.floor(r() * kinds.length)];
    st.prize = { kind, x, y, z: 260, t: 0, land: 0 }; st.lastPrize = kind; Sfx.play('bumperPrizeIn'); return;
  }
  q.t += dt; q.z = Math.max(0, 260 * (1 - q.t / P.prizeFall));
  if (q.z <= 0) { if (!q.land) { FX.dust(q.x, q.y + 6, 0, 8); Sfx.play('bumperThud'); } q.land += dt; }
  if (q.land > P.prizeStay || (q.z <= 0 && !bumperFloorAt(q.x, q.y))) { if (!bumperFloorAt(q.x, q.y)) bumperFxPlop(q.x, q.y, 0.7); else FX.smoke(q.x, q.y - 8, 6); st.prize = null; return; }
  if (!live || q.z > 26) return;
  for (const c of st.cars) if (bumperSolid(c) && Math.hypot(c.x - q.x, c.y - q.y) < c.r + 17) {
    st.stat.prizes[c.id]++; if (q.kind === 'duck') c.duck = true; else c[q.kind] = P[q.kind + 'T']; if (q.kind === 'rocket') c.cd = 0;
    const K = BUMPER_PRIZES[q.kind]; bumperPop(c, K.say, K.col); Sfx.play(q.kind === 'duck' ? 'bumperQuack' : 'bumperPrize', c.id); bumperFxPrize(q, c); st.prize = null; return;
  }
}

// the edge: a slow car over the water teeters (and can drive back); a fast one, or a teeter that runs out, splashes
function bumperEdge(st, c, live, dt) {
  const P = bumperP();
  if (!bumperSolid(c)) return;
  const on = bumperFloorAt(c.x, c.y);
  if (on) { if (c.state === 'teeter') { if (c.selfT && c.holdOut && !c.teeterHit) return; // still steering out over the edge: no drive/teeter flicker (and no extra Phew)
      c.state = 'drive'; if (live) { st.stat.saves[c.id]++; bumperPop(c, 'Phew!', '#ffffff'); Sfx.play('bumperPhew', c.id); } } return; }
  const sp = Math.hypot(c.vx, c.vy);
  if (c.state === 'drive') {
    // (lead review) edge brake: a car that leaves the floor under its own steam (no boost, no slide or dizzy, no car or
    // ball hit in the last brakeHit s) skids to a teeter whatever its speed; bumps, boosts, cannonballs and the ice keep the speed rule
    const brake = P.edgeBrake && !P.ice && c.boostT <= 0 && c.slideT <= 0 && c.dizzy <= 0 && c.lastHitT > P.brakeHit;
    if (sp <= P.teeterV || brake) {
      if (sp > P.teeterV) { const k = P.teeterV / sp; c.vx *= k; c.vy *= k; }
      c.state = 'teeter'; c.teeter = 0; c.selfT = brake; Sfx.play('bumperTeeter', c.id); return;
    }
    bumperSplash(st, c, live); return;
  }
  c.teeter += dt;
  // a boost while teetering escapes to land, or (pointed at the water) is a boosted exit: it splashes right away
  if (c.boostT > 0) { const d = bumperLandDir(c); if (!d || c.vx * d[0] + c.vy * d[1] < 0) { c.teeterHit = false; bumperSplash(st, c, live); return; } }
  if (c.teeterHit || c.teeter >= (c.selfT && P.selfT > 0 ? P.selfT : P.teeterT)) { c.teeterHit = false; bumperSplash(st, c, live); return; }
  // (playtest) a car that drove off by itself (a braked teeter) scrambles back to land on its own: a slow or one-key kid
  // isn't splashed by their own steering. A bump or a ball during the teeter still splashes it (teeterHit), so catching works.
  if (c.selfT && P.selfPull > 0) { const d = bumperLandDir(c); if (d) { c.vx += d[0] * P.selfPull * dt; c.vy += d[1] * P.selfPull * dt; } }
}
const BUMPER_WHY = {
  super: 'Super-boosted @ into the #!', boost: 'Boosted @ into the #!', side: 'Side-swiped @ into the #!', stomp: 'Stomped @ into the #!', bump: 'Bumped @ into the #!',
  ball: 'Cannonballed @ into the #!', geese: 'The geese pushed @ into the #!', arm: 'The big gloves swatted @!', fire: 'The dragon got @!', crumb: 'The edge crumbled under @!', self: 'Oops! @ drove into the #!',
};
function bumperSplash(st, c, live) {
  const P = bumperP();
  c.teeterHit = false; c.dizzy = 0; c.boostT = 0;
  if (live && c.duck) { // the duck ring bounces it back onto the floor, once
    c.duck = false; const d = bumperLandDir(c) || [(st.cx - c.x) / 400, (st.cy - c.y) / 200], l = Math.hypot(d[0], d[1]) || 1; c.vx = d[0] / l * 260; c.vy = d[1] / l * 260; c.state = 'air'; c.z = 4; c.vz = 270; c.leap = 'home';
    bumperPop(c, 'QUACK!', '#ffe04a'); Sfx.play('bumperQuack', c.id); st.stat.saves[c.id]++; bumperFxPlop(c.x, c.y, 1); return;
  }
  c.state = 'sink'; c.t = 0; c.king = c.rocket = 0; c.r = P.r;
  Sfx.play(st.place === 'dragon' ? 'bumperSizzle' : 'bumperSplash', c.id); rumble(c.id, 0.6, 0.8, 250);
  bumperFxSplash(st, c, live);
  if (!live) return;
  // the results list and the banner print the round winner first, so the reason names the car that splashed
  const credit = c.lastHitT <= P.creditT ? c.lastHitBy : -1, kind = credit < 0 ? (c.crumbT <= 1.2 ? 'crumb' : 'self') : credit === 2 && P.parade > 1 ? 'geese' : c.lastHitKind;
  const why = BUMPER_WHY[kind].replace('@', NAMES[c.id]).replace('#', BUMPER_LIQ[st.place]);
  if (credit === 1 - c.id) st.stat.dunks[1 - c.id]++;
  st.rsplash[c.id]++; st.stat.splashes[c.id]++;
  c.lostFlag = { t: 0, gold: c.gold > 0, x: c.x, y: c.y };
  if (c.gold > 0) c.gold--;
  c.flags--;
  if (c.flags <= 0) { c.flags = 0; c.out = true; c.why = why; }
}
function bumperRespawn(st, c) {
  // back down near its own side, on floor that is still there
  const h = st.home[c.id], s = c.id ? 1 : -1; let x = h.x, y = h.y;
  for (let k = 0; k < 14 && !(bumperFloorAt(x, y) === 1 && bumperTiles(x, y, 40).every(([tx, ty]) => st.floor[ty][tx] === 1) && !st.props.some(q => !(q.gone > 0 || q.sunk) && Math.hypot(q.x - x, q.y - y) < q.r + 34)); k++) { x = h.x - s * (k % 7) * 30; y = h.y + (k > 6 ? -s * 60 : 0); }
  Object.assign(c, { x, y, vx: 0, vy: 0, a: c.id ? Math.PI : 0, spin: 0, state: 'drop', t: 0, dizzy: 0, boostT: 0, slideT: 0, teeter: 0, teeterHit: false, selfT: false, cd: 0, readyT: 0, super: false, lastHitBy: -1, lastHitT: 9, crumbT: 9, z: 0, vz: 0, leap: null, r: bumperP().r });
}

// the edge crumbles: ring by ring from the outside, each ring cracks crumbleWarn s before it falls
function bumperCrumble(st, dt, live) {
  const P = bumperP();
  if (!live || st.cr.rings >= P.crumbleRings) return;
  const t = G.match ? G.match.roundT : st.t, ring = st.ringTiles[st.cr.rings] || [];
  if (!st.cr.warn && t >= st.cr.next - P.crumbleWarn) {
    st.cr.warn = true;
    for (const [tx, ty] of ring) if (st.floor[ty][tx]) st.floor[ty][tx] = 2;
    st.floorVer++;
    Sfx.play('bumperCrack'); st.alert = { text: P.ice ? 'The ice is cracking!' : 'The edge is crumbling!', t: 0 };
  }
  if (t >= st.cr.next) {
    const fell = ring.filter(([tx, ty]) => st.floor[ty][tx]); for (const [tx, ty] of fell) { st.floor[ty][tx] = 0; st.falling.push({ tx, ty, t: -bumperVR() * 0.25 }); }
    st.floorVer++;
    for (const c of st.cars) if (bumperSolid(c) && !bumperFloorAt(c.x, c.y)) c.crumbT = 0;
    for (const q of st.props) if (!q.sunk && !bumperFloorAt(q.x, q.y)) { q.sunk = 0.001; bumperFxPlop(q.x, q.y, 1.4); }
    bumperFxCrumble(st, fell);
    st.cr.rings++; st.cr.warn = false; st.cr.next += P.crumbleEvery;
    Sfx.play('bumperCrumble'); rumble(0, 0.3, 0.3, 200); rumble(1, 0.3, 0.3, 200);
  }
}

// the whole tick (live = the round is live; false during the round-end banner: physics only, no input, no rules)
function bumperTick(dt, live) {
  const st = G.mst, P = bumperP();
  st.t += dt;
  for (const c of st.cars) {
    const p = G.players[c.id];
    let inp = null;
    if (live) {
      // C1: every fresh press is consumed on every live tick (A / B on this player's own controller boost too)
      const boostPress = p.pendingAct || (p.pendingJump && bumperPadJump(c.id));
      p.pendingAct = false; p.pendingJump = false;
      if (boostPress) bumperBoost(c, live);
      inp = bumperInput(p);
    } else { p.pendingAct = false; p.pendingJump = false; }
    c.lastHitT += dt; c.crumbT += dt; c.honkT = Math.max(0, c.honkT - dt); c.honkSnd = Math.max(0, c.honkSnd - dt); c.popT += dt;
    c.sq = Math.max(0, c.sq - dt * 4); if (live) { c.king = Math.max(0, c.king - dt); c.rocket = Math.max(0, c.rocket - dt); } const R = c.king > 0 ? P.kingR : P.r; if (c.r !== R) c.r = Math.abs(R - c.r) < 0.2 ? R : c.r + (R - c.r) * Math.min(1, dt * 9);
    if (c.lostFlag) { c.lostFlag.t += dt; if (c.lostFlag.t > 1.2) c.lostFlag = null; }
    if (c.state === 'drive' || c.state === 'teeter') {
      const wasReady = c.cd <= 0;
      bumperDrive(c, inp, dt);
      if (!wasReady && c.cd <= 0 && live) { c.readyFlash = 0.25; Sfx.play('bumperReady', c.id); }
      if (c.ghost > 0) { const o = st.cars[1 - c.id]; const apart = !bumperSolid(o) || Math.hypot(o.x - c.x, o.y - c.y) > c.r + o.r + 4; c.ghost = apart ? Math.max(0, c.ghost - dt) : Math.max(c.ghost, 0.05); }
      bumperPropHit(st, c);
      if (c.state === 'drive') bumperPadHit(st, c);
    } else if (c.state === 'air') bumperAir(st, c, inp, dt, live);
    else if (c.state === 'sink') {
      // (playtest) a sinking car slows down hard and stays in the water (never slides onto a wall, the stands or off screen)
      c.t += dt; c.x += c.vx * dt; c.y += c.vy * dt; const k = Math.exp(-P.sinkDrag * dt), B = st.box; c.vx *= k; c.vy *= k;
      const x = clamp(c.x, B.x0 - 70, B.x1 + 70), y = clamp(c.y, B.y0 - 34, B.y1 + 44); if (x !== c.x) { c.x = x; c.vx = 0; } if (y !== c.y) { c.y = y; c.vy = 0; }
      if (c.t >= P.sinkT && !c.out && live) bumperRespawn(st, c);
    } else if (c.state === 'drop') {
      c.t += dt;
      if (c.t >= P.dropT) {
        c.state = 'drive'; c.ghost = P.ghostT; if (P.goldSuper && c.goldCar) c.readyT = P.superT;
        FX.dust(c.x, c.y + 10, 0, 8); Sfx.play('bumperLand', c.id);
        c.sq = 0.8; st.vis.balloons.push({ x: c.x, y: c.y - 60, t: 0, id: c.id, sway: bumperVR() < 0.5 ? -1 : 1 });
      }
    }
    c.readyFlash = Math.max(0, c.readyFlash - dt);
  }
  for (const q of st.props) { q.t += dt; if (q.gone > 0) { q.gone -= dt; if (q.gone <= 0 && st.cars.some(c => Math.hypot(c.x - q.x, c.y - q.y) < c.r + q.r + 10)) q.gone = 0.3; else if (q.gone <= 0) q.grow = 0; } if (q.grow < 1) q.grow = Math.min(1, q.grow + dt * 2); if (q.sunk) q.sunk += dt; }
  for (const q of st.pads) q.t += dt;
  bumperCollide(st, live);
  bumperArm(st, dt, live);
  // (playtest) a cannonball's push can shove one car into the other: separate (and bump) them again
  if (bumperBalls(st, dt, live)) bumperCollide(st, live);
  // a bump's or a ball's separation may have pushed a car into something: push it out again
  for (const c of st.cars) if (bumperSolid(c)) bumperPropHit(st, c);
  bumperFire(st, dt, live); bumperPrize(st, dt, live);
  bumperCrumble(st, dt, live);
  for (const c of st.cars) bumperEdge(st, c, live, dt);
  for (const f of st.falling) f.t += dt;
  st.falling = st.falling.filter(f => f.t < 0.7);
  if (st.alert) { st.alert.t += dt; if (st.alert.t > 2.2) st.alert = null; }
  bumperVisTick(st, dt);
  if (!live) { bumperCelebrate(st, dt); return; }
  const outs = st.cars.filter(c => c.out);
  if (outs.length === 2) matchRoundEnd(-1, 'Double splash!');
  else if (outs.length === 1 && matchRoundEnd(1 - outs[0].id, outs[0].why)) { const w = st.cars[1 - outs[0].id]; st.cele = { id: w.id, t: 0, n: 0 }; bumperFxWin(st, w, outs[0]); }
}
// round-win celebration (the framework skips its own for hidden players): the winner spins, honks and hops
function bumperCelebrate(st, dt) {
  const ce = st.cele; if (!ce) return;
  const w = st.cars[ce.id], m = G.match; ce.t += dt;
  if (!bumperSolid(w)) return;
  if (ce.n === 0 && ce.t >= 0.25) { ce.n = 1; w.spin = 9; Sfx.play('bumperHonk', w.id); w.honkT = 0.5; for (let k = 0; k < 16; k++) confetti(w.x, w.y - 30); }
  if (ce.t >= 0.25) { ce.hopT = (ce.hopT || 0) - dt; if (ce.hopT <= 0) { ce.hopT = 0.5; w.sq = 0.8; } w.z = Math.max(0, Math.sin((0.5 - ce.hopT) / 0.5 * 3.1416)) * 16; }
  if (m && m.end && m.end.final && ce.n >= 1 && ce.n < 4 && ce.t >= 0.4 + ce.n * 0.4) { ce.n++; for (let k = 0; k < 24; k++) confetti(w.x, w.y - 40); }
}

// the floor of a place, its rings (0 = touches the water outside), and the things on it
function bumperPlace(st, place) {
  const A = BUMPER_ARENAS[place], cols = G.level.cols, rows = G.level.rows, U = BUMPER_CX / T, V = BUMPER_CY / T; st.place = place; st.floor0 = []; st.cx = BUMPER_CX; st.cy = BUMPER_CY;
  const box = { x0: 1e9, x1: -1e9, y0: 1e9, y1: -1e9 };
  for (let ty = 0; ty < rows; ty++) { const row = []; for (let tx = 0; tx < cols; tx++) { const on = A.in(tx + 0.5 - U, ty + 0.5 - V) ? 1 : 0; row.push(on); if (on) { box.x0 = Math.min(box.x0, tx * T); box.x1 = Math.max(box.x1, tx * T + T); box.y0 = Math.min(box.y0, ty * T); box.y1 = Math.max(box.y1, ty * T + T); } } st.floor0.push(row); }
  st.box = box; st.home = [{ x: st.cx - A.home, y: st.cy }, { x: st.cx + A.home, y: st.cy }];
  // rings: steps from the water outside (a pond inside doesn't count)
  const d = st.floor0.map(r => r.map(() => -1)), q = [[0, 0]]; d[0][0] = 0; const sea = [];
  while (q.length) { const [x, y] = q.pop(); sea.push([x, y]); for (const [ox, oy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + ox, Y = y + oy; if (X >= 0 && Y >= 0 && X < cols && Y < rows && d[Y][X] < 0 && !st.floor0[Y][X]) { d[Y][X] = 0; q.push([X, Y]); } } }
  let edge = sea; st.ringTiles = []; for (let k = 1; edge.length; k++) { const next = []; for (const [x, y] of edge) for (const [ox, oy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + ox, Y = y + oy; if (d[Y] && d[Y][X] < 0) { d[Y][X] = k; next.push([X, Y]); } } if (next.length) st.ringTiles.push(next.filter(([X, Y]) => st.floor0[Y][X])); edge = next; }
  st.ringOf = d.map(r => r.map(v => v - 1));
  st.props = A.props.map(([kind, x, y, r], i) => ({ kind, i, x: st.cx + x, y: st.cy + y, r, t: 9, gone: 0, grow: 1, sunk: 0 }));
  st.pads = (A.pads || []).map(([x, y, dx, dy]) => ({ x: st.cx + x, y: st.cy + y, dx, dy, t: 9 })); st.ramps = (A.ramps || []).map(([x, y, dx, dy, w, h]) => ({ x: st.cx + x, y: st.cy + y, dx, dy, w, h }));
  st.lanes = (A.lanes || [0]).map(y => st.cy + y); st.spots = A.spots.map(([x, y]) => [st.cx + x, st.cy + y]);
}

MODES.bumper = {
  rand: Math.random, testOver: null, testTwist: null,   // test hooks: an object merged over st.P every round / a place forced every round
  setup(st) { bumperVS = 20240607;
    st.stat = { dunks: [0, 0], big: [0, 0], boosts: [0, 0], saves: [0, 0], splashes: [0, 0], supers: [0, 0], jumps: [0, 0], prizes: [0, 0], bumps: 0 };
    const mix = ['ice', 'fair', 'garden']; for (let i = mix.length - 1; i > 0; i--) { const j = Math.floor(this.rand() * (i + 1)); [mix[i], mix[j]] = [mix[j], mix[i]]; }
    st.order = ['yard', ...mix, 'dragon']; st.falling = []; st.vis = bumperVisNew(); st.floorVer = 0; st.falling = [];
  },
  roundLines() { const st = G.mst, w = BUMPER_TWISTS[st.twist], c = st.cars && st.cars.find(q => q.goldCar); return w ? [w.name, w.hint, c ? NAMES[c.id] + ' gets a gold flag and a super boost' : '', c ? c.id : -1] : null; },
  resetRound(n, info) {
    const st = G.mst, m = G.match; G.slow = 1;
    st.twist = info.suddenDeath ? 'sudden' : (this.testTwist || st.order[Math.min(n, st.order.length) - 1]);
    const tw = BUMPER_TWISTS[st.twist]; st.P = Object.assign({}, BUMPER, tw.P, this.testOver || {});
    bumperPlace(st, tw.place || st.twist);
    st.floor = st.floor0.map(r => r.slice()); st.floorVer = (st.floorVer || 0) + 1; st.roundVer = (st.roundVer || 0) + 1;
    st.cr = { rings: 0, warn: false, next: st.P.crumbleAt };
    st.t = 0; st.rbig = [0, 0]; st.rsplash = [0, 0]; st.alert = null; st.falling = []; st.cele = null;
    st.prize = null; st.prizeT = st.P.prizeAt; st.lastPrize = null; st.fires = []; st.fireT = st.P.fireFirst; st.fireN = n;
    st.arm = st.P.arm ? { x: st.cx, y: st.cy, a: Math.PI / 2, w: 0, dir: n % 2 ? 1 : -1, t: 0, turn: st.P.armTurn, ring: 9, hit: 9 } : null;
    st.vis = bumperVisNew();
    st.cars = [0, 1].map(k => bumperMakeCar(k));
    const lead = m.wins[0] - m.wins[1], deficit = [Math.max(0, -lead), Math.max(0, lead)];
    st.goldSaid = false;
    for (const k of [0, 1]) {
      const gold = !info.suddenDeath && deficit[k] > st.P.goldMin, g = gold ? Math.min(st.P.goldMax, st.P.goldFlags) : 0;
      Object.assign(st.cars[k], { gold: g, flags: st.cars[k].flags + g, goldCar: gold, heavy: 1 }); if (st.P.goldSuper && gold) st.cars[k].readyT = st.P.superT;
    }
    st.balls = []; st.ballT = st.P.ballFirst; st.ballN = 0; st.ballFirstSide = n % 2;
    // the cars are the players: hide the platformer bodies every round (matchResetPlayers revives them)
    for (const p of G.players) Object.assign(p, { alive: false, respawnT: Infinity });
    Lumen.look(BUMP.look[st.place]); Sfx.play('room'); this.cam(true); st.after = info.suddenDeath ? null : n < st.order.length ? st.order[n] : 'dragon';   // (where the next round will be, to have it painted by then)
  },
  // the picture keeps both cars (and a prize) and comes close when they fight; the whole place while a round is being set up
  cam(wide) {
    const st = G.mst, m = G.match, first = !Cam.shot, pts = st.cars.filter(c => c.state !== 'sink' || c.t < 0.35).map(c => [c.x, c.y]); for (const c of st.cars) if (c.state === 'sink' && c.t >= 0.35 && !c.out) pts.push([st.home[c.id].x, st.home[c.id].y]);
    if (st.prize) pts.push([st.prize.x, st.prize.y]); if (!pts.length) pts.push([st.cx, st.cy]);
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
    let w = clamp(Math.max(x1 - x0 + 330, (y1 - y0 + 290) * 1.78), 760, 1180), cx = (x0 + x1) / 2 * 0.86 + st.cx * 0.14, cy = (y0 + y1) / 2 * 0.8 + st.cy * 0.2 - 12;
    if (st.place === 'dragon') { w = Math.max(w, 1060); cy = Math.min(cy, 380) * 0.3 + 358 * 0.7; } // (it looks over the wall: keep it in the picture)
    if (wide || (m && (m.phase === 'ready' || (m.phase === 'count' && m.t < 1.2)))) { w = 1380; cx = st.cx; cy = st.cy - 10; }
    const h = w * 0.5625; Cam.show(cx - w / 2, cy - h / 2, w, h, 0.2);
    // (the level opens with the whole place in the picture: the camera itself would start wherever the last level left it)
    if (first) { const t = Cam.want(); Cam.cx = t.cx; Cam.cy = t.cy; Cam._z = t.z; Cam.place(); }
  },
  step(dt) { bumperTick(dt, true); this.cam(false); },
  idle(dt) {
    const st = G.mst, m = G.match; if (!st.cars) return;
    // (playtest) a round won any way (a splash-out, the clock, a tiebreak) gets the winner's celebration
    if (m.phase === 'end' && m.end && m.end.winner >= 0 && !st.cele) st.cele = { id: m.end.winner, t: 0, n: 0 };
    if (m.phase === 'end') bumperTick(dt, false);
    else { bumperVisTick(st, dt); if (st.arm) st.arm.a += dt * 0.5; }
    if (m.phase === 'count' && !st.goldSaid && m.t >= 0.05) { st.goldSaid = true; for (const c of st.cars) if (c.gold > 0) { Sfx.play('bumperGold', c.id); bumperPop(c, 'Gold flag!', C.gold); burst(c.x, c.y, C.gold, 10); } }
    this.cam(false);
  },
  timeUp() {
    const st = G.mst, f = st.cars.map(c => c.flags), rb = st.rbig;
    if (f[0] !== f[1]) return { winner: f[0] > f[1] ? 0 : 1, reason: 'More flags left!' };
    if (rb[0] !== rb[1]) return { winner: rb[0] > rb[1] ? 0 : 1, reason: 'More big bumps!' };
    return { winner: -1, reason: 'Dead even!' };
  },
  tiebreak() {
    const s = G.mst.stat.dunks; if (s[0] !== s[1]) return { winner: s[0] > s[1] ? 0 : 1, reason: 'Most dunks this match!' };
    const b = G.mst.stat.big; if (b[0] === b[1]) return -1;
    return { winner: b[0] > b[1] ? 0 : 1, reason: 'Most big bumps this match!' };
  },
  backdrop() {
    const st = G.mst; if (!st || !st.cars) return true;
    if (!Cam.shot) this.cam(true);
    return true;   // (the whole picture is drawn in back(), where the painters look for it)
  },
  back() { bumperScene(); },
  draw() { bumperDrawWorld(); },
  drawTop() { bumperDrawTop(); },
  hud() { bumperHud(); },
  stats() {
    // C6: a tile that is 0 for both players is left out, but the card keeps at least two (dunks and saves)
    const s = G.mst.stat;
    const all = [
      { label: 'Dunks', values: s.dunks.slice(), keep: true },
      { label: 'Big bumps', values: s.big.slice() },
      { label: 'Super boosts', values: s.supers.slice() },
      { label: 'Prizes', values: s.prizes.slice() },
      { label: 'Edge saves', values: s.saves.slice(), keep: true },
    ];
    let tiles = all.filter(t => t.values[0] || t.values[1]);
    if (tiles.length < 2) tiles = all.filter(t => tiles.includes(t) || t.keep).slice(0, Math.max(2, tiles.length));
    const out = tiles.slice(0, 4).map(t => ({ label: t.label, values: t.values }));
    if (s.bumps > 0) out.push('Bumps in all: ' + s.bumps + '!');
    return out;
  },
  // test access for the bot harness (no window globals)
  test: { BUMPER, BUMPER_TWISTS, BUMPER_ARENAS, floorAt: bumperFloorAt, padJump: bumperPadJump },
};

(() => {
  const rows = []; for (let y = 0; y < 28; y++) rows.push('.'.repeat(48)); rows[13] = '.'.repeat(14) + '1' + '.'.repeat(18) + '2' + '.'.repeat(14);
  Object.assign(LEVELS.find(l => l.name === 'Bumper Cars'), {
    map: rows, big: true, signs: [], recordName: 'Bumper Cars 2', outfit: 'crashdrivers', match: { bestOf: 5, roundTime: 55 }, cam: { zoom: 1.45, min: 0.67, look: 0, leash: false },
    tip: 'Drive into the other car and bump it into the water! Hit with your nose.', howTo: ['Boost to ram. Wait a moment and the boost turns SUPER.', 'Grab the prizes that float down.'],
  });
})();
Sfx.extra.bumperBoost = function (p) { this.tone(220 * p, 0.18, 'sawtooth', 0.05, 520 * p); this.tone(660 * p, 0.08, 'triangle', 0.03, 990 * p, 0.04); };
Sfx.extra.bumperSuper = function (p) { this.tone(260 * p, 0.22, 'sawtooth', 0.06, 700 * p); this.tone(880 * p, 0.1, 'triangle', 0.04, 1320 * p, 0.05); this.tone(1320 * p, 0.12, 'triangle', 0.03, 1760 * p, 0.12); };
Sfx.extra.bumperHonk = function (p) { this.tone(330 * p, 0.09, 'square', 0.04); this.tone(392 * p, 0.12, 'square', 0.035, null, 0.1); };
Sfx.extra.bumperReady = function (p) { this.tone(880 * p, 0.05, 'triangle', 0.025); };
Sfx.extra.bumperBump = function () { this.tone(180, 0.1, 'triangle', 0.07, 120); this.tone(520, 0.05, 'square', 0.02, 380); };
Sfx.extra.bumperBigBump = function () { this.tone(140, 0.18, 'triangle', 0.09, 70); this.tone(700, 0.08, 'square', 0.04, 300); this.tone(1200, 0.06, 'triangle', 0.03, 1600, 0.05); };
Sfx.extra.bumperTower = function () { this.tone(988, 0.07, 'square', 0.04, 1318); this.tone(1318, 0.09, 'triangle', 0.03, null, 0.05); };
Sfx.extra.bumperPad = function (p) { this.tone(392 * p, 0.12, 'triangle', 0.05, 784 * p); };
Sfx.extra.bumperTeeter = function (p) { this.tone(600 * p, 0.08, 'triangle', 0.04, 500 * p); this.tone(560 * p, 0.08, 'triangle', 0.04, 460 * p, 0.12); this.tone(520 * p, 0.1, 'triangle', 0.04, 400 * p, 0.24); };
Sfx.extra.bumperPhew = function (p) { this.tone(500 * p, 0.08, 'triangle', 0.04, 760 * p); this.tone(760 * p, 0.12, 'triangle', 0.035, 1000 * p, 0.08); };
Sfx.extra.bumperSplash = function (p) { this.tone(900 * p, 0.35, 'sine', 0.06, 120 * p); this.tone(200, 0.3, 'triangle', 0.05, 60, 0.05); };
Sfx.extra.bumperSplashS = function () { this.tone(700, 0.2, 'sine', 0.04, 160); };
Sfx.extra.bumperCheer = function () { this.tone(660, 0.08, 'triangle', 0.03, 880, 0.12); this.tone(784, 0.08, 'triangle', 0.03, 1046, 0.2); this.tone(988, 0.12, 'triangle', 0.025, 1318, 0.28); };
Sfx.extra.bumperLand = function (p) { this.tone(260 * p, 0.08, 'triangle', 0.05, 180 * p); };
Sfx.extra.bumperCrack = function () { this.tone(1400, 0.04, 'square', 0.03, 700); this.tone(1100, 0.04, 'square', 0.03, 500, 0.08); };
Sfx.extra.bumperCrumble = function () { this.tone(110, 0.35, 'sawtooth', 0.06, 50); this.tone(70, 0.4, 'triangle', 0.06, 40, 0.05); };
Sfx.extra.bumperPlop = function () { this.tone(520, 0.12, 'sine', 0.03, 180, 0.3); this.tone(440, 0.12, 'sine', 0.025, 150, 0.4); };
Sfx.extra.bumperFuse = function () { this.tone(1800, 0.25, 'sawtooth', 0.015, 2200); };
Sfx.extra.bumperCannon = function () { this.tone(90, 0.25, 'sawtooth', 0.08, 45); this.tone(300, 0.08, 'square', 0.03, 120); };
Sfx.extra.bumperThud = function () { this.tone(150, 0.08, 'triangle', 0.05, 90); };
Sfx.extra.bumperBallHit = function () { this.tone(240, 0.1, 'triangle', 0.07, 140); this.tone(480, 0.06, 'square', 0.03, 300); };
Sfx.extra.bumperGold = function (p) { this.tone(784 * p, 0.1, 'triangle', 0.05); this.tone(1046 * p, 0.12, 'triangle', 0.045, null, 0.08); this.tone(1318 * p, 0.16, 'triangle', 0.04, null, 0.16); };


Sfx.extra.bumperJump = function (p) { this.tone(240 * p, 0.28, 'triangle', 0.06, 760 * p); this.noise(0.16, { f: 900, to: 2600, vol: 0.05 }); };
Sfx.extra.bumperStomp = function () { this.tone(120, 0.22, 'triangle', 0.1, 46); this.noise(0.2, { f: 500, to: 120, vol: 0.14 }); };
Sfx.extra.bumperSnow = function () { this.noise(0.24, { f: 2600, to: 500, vol: 0.12 }); this.tone(420, 0.08, 'triangle', 0.03, 180); };
Sfx.extra.bumperHonks = function () { for (let i = 0; i < 5; i++) this.tone(520 + (i % 2) * 90, 0.07, 'square', 0.022, 430, i * 0.13); };
Sfx.extra.bumperSlip = function () { this.tone(700, 0.22, 'sine', 0.035, 1500); };
Sfx.extra.bumperBell = function () { for (let i = 0; i < 3; i++) this.tone(1568, 0.16, 'triangle', 0.045, 1540, i * 0.13); };
Sfx.extra.bumperSwat = function () { this.noise(0.12, { f: 1800, to: 260, vol: 0.18 }); this.tone(170, 0.2, 'triangle', 0.1, 60); };
Sfx.extra.bumperRoar = function () { this.tone(110, 0.7, 'sawtooth', 0.05, 64); this.noise(0.7, { f: 420, to: 160, vol: 0.09 }); };
Sfx.extra.bumperSpit = function () { this.noise(0.4, { f: 500, to: 1900, vol: 0.12 }); };
Sfx.extra.bumperFire = function () { this.noise(0.5, { f: 900, to: 90, vol: 0.24 }); this.tone(90, 0.4, 'triangle', 0.12, 38); };
Sfx.extra.bumperSizzle = function (p) { this.noise(0.6, { f: 4200, to: 1500, vol: 0.12 }); this.tone(900 * p, 0.35, 'sine', 0.06, 160 * p); };
Sfx.extra.bumperPrizeIn = function () { [784, 988, 1175].forEach((f, i) => this.tone(f, 0.1, 'triangle', 0.035, null, i * 0.09)); };
Sfx.extra.bumperPrize = function (p) { [523, 659, 784, 1046].forEach((f, i) => this.tone(f * p, 0.12, 'square', 0.03, null, i * 0.06)); };
Sfx.extra.bumperQuack = function (p) { this.tone(420 * p, 0.12, 'sawtooth', 0.05, 300 * p); this.tone(400 * p, 0.16, 'sawtooth', 0.05, 260 * p, 0.14); };
/* ===== end of 7-4 Bumper Cars ===== */
