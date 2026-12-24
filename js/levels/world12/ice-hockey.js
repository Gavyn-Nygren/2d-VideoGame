/* Pip & Bo - Level 12-4 Ice Hockey (versus, best of 5), rebuilt Dec 2026: five rinks, from the village pond to the grand
   final. Mode 'hockey', ownStep. Seen from the stands: the rules think in flat rink numbers (x 36..924, y 110..514) and
   everything is drawn through hkY(), which lays the rink back.

   Rules:
   - Pip guards the LEFT net and shoots at the right one, Bo the other way round. A goalie slides along each goal line and
     sees the puck about 0.2 s late, so quick or angled shots beat it. Skaters stay out of the coloured creases; a puck
     that dies in a crease is swept out to a corner.
   - Skating is slippery: the direction keys push, you aim where you face. Keys and touch give 8 directions and get aim
     help; a stick aims any way and gets less. A controller's A / B is the action too.
   - With the puck: tap = shot, hold = slapshot (full at 0.9 s, goes off by itself at 1.6 s). A full one burns: it spins the
     goalie round for a moment (free net on the rebound) and knocks a skater over. Without the puck: a poke that steals it.
   - A hard bump knocks the puck loose, and so does skating it into the other one's body.
   - A round: first to `goals`, or most goals after 45 s (the clock stops for goals). Level at the bell: both goalies skate
     off and the next goal into an empty net wins. After 12 s of that the puck's end decides.
   - Every rink has its own trouble (HOCKEY_ARENAS): 1 Village Pond: chicks cross the ice in a line. 2 Thin Ice: holes open;
     you climb out with ice on your head, a seal throws the puck back. 3 Rooftop: brass bumpers. 4 Iceberg: a whale lifts
     one end and everything slides. 5 Grand Final: a new puck every few seconds, no whistles, first to 5.
   - Two rounds behind: a gold stick (longer reach, 10% faster shots) and a bigger goalie.
   State (G.mst): sk[2] { x, y, vx, vy, a, puck (index or -1), charge (s held or -1), pokeT, cd, wob, pickCD, guardT, lucky,
   wet, z }, pucks[] { x, y, vx, vy, r, carrier, last, shotBy, inNet, drop, sunk, fire }, bots[2] { x, y, vy, r, out, dizzy },
   obs[] (round things that push back), holes[], tilt, goals, phase 'play' | 'goal' | 'face' | 'ot', P (this round's
   numbers), R = HOCKEY_RINK (its corners change with the rink), stat (match totals). */
'use strict';

const HOCKEY = {
  goals: 3, otTime: 12,
  // skater (px, s)
  r: 16, acc: 600, maxV: 262, carryV: 0.92, glide: 0.5, carve: 2.6, brake: 560, turn: 7.4, chargeTurn: 3.6, chargeAcc: 0.35,
  boardE: 0.35, boardMin: 0, reach: 25, catchR: 13, catchV: 680, pickCD: 0.28,
  // shots: tap = shotV, a full charge (slapT s) = slapV; aim help bends a near-miss onto the net
  tapT: 0.16, shotV: 580, slapV: 960, slapT: 0.9, autoT: 1.6, carryShare: 0.3, assist: 0.35, assistPad: 0.14, shotK: 1, fireK: 0.72,
  // poke check + bumps
  pokeT: 0.22, pokeCD: 0.6, lunge: 210, lungeMax: 370, pokeReach: 33, pokeR: 20, stealCD: 0.5, guardT: 0.3,
  bumpE: 0.9, bumpMin: 170, wobT: 0.45, dropV: 150, lungeWob: 0.35, block: true,
  // puck
  puckR: 8, puckDrag: 0.35, puckFric: 22, puckE: 0.78, maxPuckV: 1000, bodyE: 0.35,
  // nets + goalies
  mouth: 50, netD: 26, post: 4, crease: 64, botX: 16, botR: 12, botV: 180, botAcc: 1400, botDelay: 0.22, botRange: 50,
  botE: 0.55, botLead: 0.9, botFollow: 0.45, clearT: 0.35, clearV: 330, dizzyT: 1.1,
  // stoppages (the clock stops during them)
  goalT: 1.7, faceT: 0.55, otT: 1.9,
  // the rinks' own trouble (off unless the rink turns it on)
  chicks: 0, holes: 0, holeR: 30, bumpers: 0, bumpV: 560, tilt: 0, tiltSk: 0.55, party: 0, pucks: 1,
  // catch-up (gold)
  goldMin: 2, luckyReach: 8, luckyShot: 1.1, gloveR: 18,
};
const HOCKEY_ARENAS = [
  { key: 'pond', name: 'Village Pond', hint: 'First to 3 goals! Mind the chicks.', cr: 176, bot: 'snowman', P: { chicks: 1, boardE: 0.2, puckE: 0.62 } },
  { key: 'fjord', name: 'Thin Ice', hint: 'The ice breaks! Keep off the cracks.', cr: 110, bot: 'walrus', P: { holes: 4 } },
  { key: 'roof', name: 'Rooftop Rink', hint: 'Brass bumpers! Bank your shots off them.', cr: 60, bot: 'robot', P: { bumpers: 1, puckE: 0.95, boardE: 0.6 } },
  { key: 'berg', name: 'Iceberg Rink', hint: 'A whale lifts the ice. Shoot downhill!', cr: 130, bot: 'bear', P: { tilt: 230 } },
  { key: 'final', name: 'The Grand Final', hint: 'More and more pucks! First to 5 goals.', cr: 96, bot: 'octopus', P: { party: 7, goals: 5 } },
];
// the rink (px): a rounded box; goal lines at gl[0] (Pip's net, left) and gl[1] (Bo's net, right). cr changes with the rink
const HOCKEY_RINK = { x0: 36, x1: 924, y0: 110, y1: 514, cr: 90, cx: 480, cy: 312, gl: [112, 848] };
const HK_SQ = 0.6; // how far the rink is laid back
let hkDown = 300; // the picture lies this far down the map, so that the camera can look over the top of it (0 while draw() has already moved there)
const hkY = (y, x) => hkDown + HOCKEY_RINK.cy + (y - HOCKEY_RINK.cy) * HK_SQ + (x === undefined || !G.mst.tilt ? 0 : hkLean() * (x - HOCKEY_RINK.cx));
const hkLean = () => (G.mst.tilt || 0) * 0.085; // the picture's slope when the whale lifts one end
const hockeyP = () => G.mst.P || HOCKEY;
const hockeyAng = (a, b) => { let d = b - a; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; return d; };
const hockeyPop = (st, x, y, str, col, size) => { if (!st.live || str === 'BOING!' && st.t - (st.popT || -9) < 0.8) return; st.popT = st.t; FX.word(str, clamp(x, 90, W - 90), hkY(y, x) - 34, col, size || 19); };
const hockeyFx = (o, z = 0) => [o.x, hkY(o.y, o.x) - z];

/* ---------- input ---------- */
// is this player's jump (A / B) coming from their own controller right now? (then it's the action, not "up")
function hockeyPadJump(id) {
  try { const pd = padFor(padSlots(), id), s = pd && Pads.prev[pd.ix]; return !!(s && s.jump); } catch (e) { return false; }
}

// this player's own controller stick, as a free direction (null when it rests in the dead zone or there is no pad)
function hockeyStick(id) {
  const tt = MODES.hockey.testStick; if (tt) return tt[id] || null;
  try {
    const pd = padFor(padSlots(), id), gp = pd && navigator.getGamepads && navigator.getGamepads()[pd.ix];
    if (!gp || !gp.axes) return null;
    const ax = gp.axes[0] || 0, ay = gp.axes[1] || 0;
    return Math.hypot(ax, ay) >= 0.3 ? { x: ax, y: ay } : null;
  } catch (e) { return null; }
}

function hockeyInput(p) {
  const i = p.input, padA = hockeyPadJump(p.id), up = i.up || (i.jump && !padA);
  let dx = (i.right ? 1 : 0) - (i.left ? 1 : 0), dy = (i.down ? 1 : 0) - (up ? 1 : 0), analog = false;
  // a controller stick steers (and aims) any way, not just 8 ways
  const sv = hockeyStick(p.id);
  if (sv) { dx = sv.x; dy = sv.y; analog = true; }
  const press = !!(p.pendingAct || (p.pendingJump && padA));
  const hold = !!(i.act || (i.jump && padA));
  p.pendingAct = false; p.pendingJump = false;
  return { dx, dy, any: dx !== 0 || dy !== 0, press, hold, analog };
}

// keep a circle (o.x, o.y, radius r) inside the rink's rounded boards; returns the speed it hit them with
function hockeyBoard(o, r, e, minOut) {
  const R = HOCKEY_RINK, cr = R.cr;
  const ix = clamp(o.x, R.x0 + cr, R.x1 - cr), iy = clamp(o.y, R.y0 + cr, R.y1 - cr);
  const dx = o.x - ix, dy = o.y - iy, d = Math.hypot(dx, dy), lim = cr - r;
  if (d <= lim || d < 1e-6) return 0;
  const nx = dx / d, ny = dy / d;
  o.x = ix + nx * lim; o.y = iy + ny * lim;
  const vn = o.vx * nx + o.vy * ny;
  if (vn <= 0) return 0;
  const out = Math.max(vn * e, minOut || 0);
  o.vx -= (vn + out) * nx; o.vy -= (vn + out) * ny;
  return vn;
}

// push a circle out of a solid circle (cx, cy, cr); the circle's own velocity bounces (relative to the obstacle's velocity)
function hockeyPushCircle(o, r, cx, cy, cr, e, ovx = 0, ovy = 0) {
  const dx = o.x - cx, dy = o.y - cy, d = Math.hypot(dx, dy), min = r + cr;
  if (d >= min) return 0;
  const nx = d > 1e-6 ? dx / d : 1, ny = d > 1e-6 ? dy / d : 0;
  o.x = cx + nx * min; o.y = cy + ny * min;
  const vn = (o.vx - ovx) * nx + (o.vy - ovy) * ny;
  if (vn >= 0) return 0.001;
  o.vx -= (1 + e) * vn * nx; o.vy -= (1 + e) * vn * ny;
  return -vn;
}

// the net's frame box (behind the goal line), solid from the back and the sides
function hockeyNetBox(k) {
  const R = HOCKEY_RINK, P = hockeyP(), gl = R.gl[k];
  return { x0: k ? gl : gl - P.netD, x1: k ? gl + P.netD : gl, y0: R.cy - P.mouth - 3, y1: R.cy + P.mouth + 3 };
}

function hockeyPushBox(o, r, b, e) {
  const qx = clamp(o.x, b.x0, b.x1), qy = clamp(o.y, b.y0, b.y1), dx = o.x - qx, dy = o.y - qy, d = Math.hypot(dx, dy);
  if (d >= r) return 0;
  let nx, ny, pen;
  if (d > 1e-6) { nx = dx / d; ny = dy / d; pen = r - d; }
  else { // centre inside the box: out the nearest side
    const opts = [[-1, 0, o.x - b.x0], [1, 0, b.x1 - o.x], [0, -1, o.y - b.y0], [0, 1, b.y1 - o.y]].sort((u, v) => u[2] - v[2]);
    [nx, ny] = opts[0]; pen = opts[0][2] + r;
  }
  o.x += nx * pen; o.y += ny * pen;
  const vn = o.vx * nx + o.vy * ny;
  if (vn < 0) { o.vx -= (1 + e) * vn * nx; o.vy -= (1 + e) * vn * ny; }
  return Math.max(0, -vn);
}

// the blade of a skater's stick (where the puck sits when carried)
function hockeyBlade(sk, extra = 0) {
  const P = hockeyP(), r = P.reach + (sk.lucky ? P.luckyReach * 0.5 : 0) + extra;
  return { x: sk.x + Math.cos(sk.a) * r, y: sk.y + Math.sin(sk.a) * r };
}

function hockeySkate(st, sk, inp, dt) {
  const P = hockeyP(), charging = sk.charge >= 0;
  sk.cd = Math.max(0, sk.cd - dt); sk.pokeT = Math.max(0, sk.pokeT - dt); sk.pickCD = Math.max(0, sk.pickCD - dt);
  sk.guardT = Math.max(0, sk.guardT - dt);
  if (sk.wob > 0) { sk.wob = Math.max(0, sk.wob - dt); }
  const can = sk.wob <= 0 && inp && inp.any;
  if (can) {
    const l = Math.hypot(inp.dx, inp.dy), ux = inp.dx / l, uy = inp.dy / l;
    const ta = Math.atan2(uy, ux), turn = (charging ? P.chargeTurn : P.turn) * dt, da = hockeyAng(sk.a, ta);
    sk.a += Math.abs(da) <= turn ? da : Math.sign(da) * turn;
    const acc = P.acc * (charging ? P.chargeAcc : 1);
    let along = sk.vx * ux + sk.vy * uy, lx = sk.vx - along * ux, ly = sk.vy - along * uy;
    const k = Math.exp(-P.carve * dt); lx *= k; ly *= k;            // the skates carve: sideways speed fades
    if (along < 0) { along = Math.min(0, along + P.brake * dt); sk.sprayT = 0.12; } // pushing against your slide: a hockey stop
    else along += acc * dt;
    sk.vx = along * ux + lx; sk.vy = along * uy + ly;
  } else {
    const k = Math.exp(-P.glide * dt); sk.vx *= k; sk.vy *= k;
  }
  const max = P.maxV * (sk.puck >= 0 ? P.carryV : 1) * (charging ? 0.85 : 1), sp = Math.hypot(sk.vx, sk.vy);
  if (sp > max && sk.pokeT <= 0) { const ns = max + (sp - max) * Math.exp(-4 * dt); sk.vx *= ns / sp; sk.vy *= ns / sp; }
  if (st.tilt) sk.vx += st.tilt * P.tilt * P.tiltSk * dt; // the whale's slope
  sk.x += sk.vx * dt; sk.y += sk.vy * dt;
}

// a carried puck pops loose (bump, crease, wobble); (nx, ny) = which way it squirts
function hockeyDrop(st, sk, nx, ny) {
  const P = hockeyP(), pk = st.pucks[sk.puck];
  sk.puck = -1; sk.charge = -1; sk.pickCD = Math.max(sk.pickCD, P.stealCD);
  if (!pk) return;
  pk.carrier = -1; pk.vx = sk.vx * 0.5 + nx * P.dropV; pk.vy = sk.vy * 0.5 + ny * P.dropV; pk.shotBy = -1;
}

function hockeyShoot(st, sk) {
  const P = hockeyP(), R = HOCKEY_RINK, pk = st.pucks[sk.puck], t = sk.charge;
  sk.charge = -1;
  if (!pk) { sk.puck = -1; return; }
  const pow = t < P.tapT ? 0 : clamp((t - P.tapT) / (P.slapT - P.tapT), 0, 1);
  const v = (P.shotV + (P.slapV - P.shotV) * pow) * P.shotK * (sk.lucky ? P.luckyShot : 1);
  // aim help: a shot that just misses the far net is bent onto its nearer inside edge
  let a = sk.a;
  const k = 1 - sk.id, gl = R.gl[k], dir = k ? -1 : 1, inner = P.mouth - P.post - pk.r - 3;
  if ((gl - pk.x) * dir < 0 && Math.abs(gl - pk.x) > 60) {
    const aLo = Math.atan2(R.cy - inner - pk.y, gl - pk.x), aHi = Math.atan2(R.cy + inner - pk.y, gl - pk.x);
    const dLo = hockeyAng(a, aLo), dHi = hockeyAng(a, aHi), win = sk.analog ? P.assistPad : P.assist;
    const inside = Math.sign(dLo) !== Math.sign(dHi) && Math.abs(dLo) + Math.abs(dHi) < Math.PI;
    if (!inside) { const d = Math.abs(dLo) < Math.abs(dHi) ? dLo : dHi; if (Math.abs(d) <= win) a += d; }
  }
  pk.vx = Math.cos(a) * v + sk.vx * P.carryShare; pk.vy = Math.sin(a) * v + sk.vy * P.carryShare;
  pk.carrier = -1; pk.last = sk.id; pk.shotBy = sk.id; pk.shotV = v; pk.counted = false;
  sk.puck = -1; sk.pickCD = P.pickCD; sk.swing = 1; sk.a = a;
  st.stat.hardest[sk.id] = Math.max(st.stat.hardest[sk.id], Math.round(v));
  const slap = pow >= 0.55, [fx, fy] = hockeyFx(pk, 6); pk.fire = pow >= P.fireK;
  Sfx.play(slap ? 'hockeySlap' : 'hockeyShot', sk.id); rumble(sk.id, slap ? 0.35 : 0.12, 0.4, slap ? 120 : 60);
  if (st.live) { FX.shards(fx, fy, slap ? 12 : 5, ['#ffffff', '#cfeaff'], slap ? 240 : 140); if (slap) { st.stat.slaps[sk.id]++; FX.hit(fx, fy, { k: pk.fire ? 0.9 : 0.6, col: '#ffcf6a', dir: a }); hockeyPop(st, sk.x, sk.y - 50, pk.fire ? 'FIREBALL!' : 'SLAPSHOT!', C.gold, pk.fire ? 26 : 20); } }
}

function hockeyPoke(st, sk) {
  const P = hockeyP();
  if (sk.cd > 0 || sk.wob > 0) return;
  const hx = Math.cos(sk.a), hy = Math.sin(sk.a), fwd = sk.vx * hx + sk.vy * hy;
  const add = Math.max(0, Math.min(P.lunge, P.lungeMax - fwd));
  sk.vx += hx * add; sk.vy += hy * add;
  sk.pokeT = P.pokeT; sk.cd = P.pokeCD; sk.swing = -1;
  Sfx.play('hockeyPoke', sk.id);
  if (st.live) FX.smoke(...hockeyFx({ x: sk.x - hx * 12, y: sk.y - hy * 12 }), 4, 'rgba(255,255,255,0.8)', 6);
}

// a poking stick that reaches the other skater's puck steals it
function hockeySteals(st) {
  const P = hockeyP();
  for (const sk of st.sk) {
    if (sk.pokeT <= 0 || sk.wob > 0 || sk.wet > 0) continue;
    const o = st.sk[1 - sk.id];
    if (o.puck < 0 || o.guardT > 0) continue;
    const pk = st.pucks[o.puck], b = hockeyBlade(sk, P.pokeReach - P.reach);
    const reach = P.pokeR + pk.r + (sk.lucky ? P.luckyReach : 0);
    const b2 = hockeyBlade(sk);
    if (Math.hypot(b.x - pk.x, b.y - pk.y) > reach && Math.hypot(b2.x - pk.x, b2.y - pk.y) > reach) continue;
    o.puck = -1; o.charge = -1; o.pickCD = P.stealCD;
    if (sk.puck >= 0) { pk.carrier = -1; pk.vx = sk.vx; pk.vy = sk.vy; continue; } // (two pucks: already carrying one)
    sk.puck = pk.i; pk.carrier = sk.id; pk.last = sk.id; pk.shotBy = -1; sk.guardT = P.guardT; sk.pokeT = 0;
    st.stat.steals[sk.id]++;
    Sfx.play('hockeySteal', sk.id); rumble(sk.id, 0.15, 0.3, 70); rumble(o.id, 0.2, 0.3, 90);
    hockeyPop(st, pk.x, pk.y - 30, 'STEAL!', PCOL[sk.id]);
  }
}

// free pucks near a blade are picked up (the nearer blade wins)
function hockeyPickups(st) {
  const P = hockeyP();
  for (const pk of st.pucks) {
    if (pk.carrier >= 0 || pk.inNet >= 0 || pk.drop > 0 || pk.sunk > 0) continue;
    const can = [];
    for (const sk of st.sk) {
      if (sk.puck >= 0 || sk.pickCD > 0 || sk.wob > 0 || sk.wet > 0) continue;
      const bl = hockeyBlade(sk), d = Math.hypot(bl.x - pk.x, bl.y - pk.y), rv = Math.hypot(pk.vx - sk.vx, pk.vy - sk.vy);
      const reach = P.catchR + pk.r + (sk.lucky ? P.luckyReach : 0) + (sk.pokeT > 0 ? 6 : 0);
      if (d < reach && rv < P.catchV) can.push({ sk, d });
    }
    if (!can.length) continue;
    // the nearer blade gets it; a dead heat (a mirrored faceoff) goes to each player in turn
    let best = can[0].sk;
    if (can.length === 2) {
      if (Math.abs(can[0].d - can[1].d) < 1) { st.tieN = (st.tieN || 0) + 1; best = can[st.tieN & 1].sk; }
      else best = can[0].d < can[1].d ? can[0].sk : can[1].sk;
    }
    best.puck = pk.i; best.charge = -1; best.guardT = P.guardT;
    pk.carrier = best.id; pk.last = best.id; pk.shotBy = -1; pk.fire = false; pk.creaseT = 0;
    // knocked loose by a bump or a body block, and the other skater got it: that's a steal
    const stole = pk.bumpBy === best.id && st.t - pk.bumpT < 0.7;
    pk.bumpBy = -1;
    if (stole && st.live) { st.stat.steals[best.id]++; Sfx.play('hockeySteal', best.id); hockeyPop(st, pk.x, pk.y - 30, 'STEAL!', PCOL[best.id]); }
    else if (st.live) Sfx.play('hockeyGrab', best.id);
  }
}

/* ---------- setup ---------- */
function hockeyMakeSkater(k) {
  const R = HOCKEY_RINK;
  return { id: k, x: R.cx + (k ? 96 : -96), y: R.cy, vx: 0, vy: 0, a: k ? Math.PI : 0, puck: -1, charge: -1, pokeT: 0, cd: 0, wob: 0, pickCD: 0, guardT: 0, lucky: false, wet: 0,
    z: 0, vz: 0, spin: 0, ice: 0, sq: 0, sprayT: 0, cheer: 0, swing: 0, push: 0, stride: 0 }; // (this line is looks only)
}
function hockeyMakePuck(i, n) {
  const R = HOCKEY_RINK, P = hockeyP();
  return { i, x: R.cx, y: R.cy + (n > 1 ? (i ? 56 : -56) : 0), vx: 0, vy: 0, r: P.puckR, carrier: -1, last: -1, shotBy: -1, shotV: 0, counted: true, inNet: -1, netT: 0, creaseT: 0, drop: 0, sunk: 0, fire: false, trail: [], bumpBy: -1, bumpT: 0 };
}
function hockeyFaceoff(st, first) {
  const R = HOCKEY_RINK, P = hockeyP();
  for (const sk of st.sk) { const lucky = sk.lucky; Object.assign(sk, hockeyMakeSkater(sk.id), { lucky }); }
  st.pucks = []; for (let i = 0; i < P.pucks; i++) { const pk = hockeyMakePuck(i, P.pucks); pk.drop = first ? 0 : 1; st.pucks.push(pk); }
  for (const b of st.bots) { b.y = R.cy; b.vy = 0; b.hist = []; b.happy = 0; b.dizzy = 0; }
  for (const h of st.holes) if (Math.hypot(h.x - R.cx, h.y - R.cy) < 150 && h.st !== 'shut') { h.st = 'shut'; h.t = 0; } // never under a faceoff
  hockeySync(st);
}
function hockeyMakeBot(k) {
  const R = HOCKEY_RINK, P = hockeyP();
  return { id: k, x: R.gl[k] + (k ? -1 : 1) * P.botX, y: R.cy, vy: 0, r: P.botR, hist: [], happy: 0, clear: 0, dizzy: 0, out: 0 };
}
// the heroes' bodies follow the skaters, for speech bubbles, prompts and confetti
function hockeySync(st) { for (const sk of st.sk) GAMES.at(sk.id, sk.x, hkY(sk.y, sk.x)); }

/* ---------- skaters against the world ---------- */
function hockeySkaterWorld(st, sk) {
  const P = hockeyP(), R = HOCKEY_RINK, hit = hockeyBoard(sk, P.r, P.boardE, P.boardMin);
  if (hit > 130 && st.live) {
    sk.sq = Math.min(1, hit / 300); const [x, y] = hockeyFx(sk, 14); Sfx.play(P.bumpers ? 'hockeyBoing' : 'hockeyBoard', sk.id); st.jolt[sk.x < R.cx ? 0 : 1] = 0.4;
    if (st.arena.key === 'pond') FX.smoke(x, y, 9, 'rgba(255,255,255,0.95)', 10); else FX.shards(x, y, 7, ['#ffffff', '#cfeaff'], 170); if (hit > 220) { Cam.kick(sk.vx < 0 ? 5 : -5, 0); rumble(sk.id, 0.2, 0.3, 80); }
  }
  for (let k = 0; k < 2; k++) {
    const gl = R.gl[k], dir = k ? -1 : 1;
    if ((sk.x - gl) * dir > 0) { // the crease (ice side only): skaters stay out
      const dx = sk.x - gl, dy = sk.y - R.cy, d = Math.hypot(dx, dy), min = P.crease + P.r;
      if (d < min && Math.abs(dx) < min - d) { sk.x = gl; if (sk.vx * dir > 0) { sk.vx = 0; sk.y += (dy < 0 ? -1 : 1) * Math.min(min - d, 150 * DT); } } // (came round the back of the net: it slips along the line until it is past the crease)
      else if (d < min) {
        const nx = d > 1e-6 ? dx / d : dir, ny = d > 1e-6 ? dy / d : 0; sk.x = gl + nx * min; sk.y = R.cy + ny * min;
        const vn = sk.vx * nx + sk.vy * ny; if (vn < 0) { sk.vx -= 1.2 * vn * nx; sk.vy -= 1.2 * vn * ny; }
      }
    }
    hockeyPushBox(sk, P.r, hockeyNetBox(k), 0.3);
  }
  for (const q of st.obs) {
    const v = hockeyPushCircle(sk, P.r, q.x, q.y, q.r, q.kick ? 0.6 : 0.4, q.vx, q.vy); if (v <= 0.001) continue;
    if (q.kick && v > 40) { hockeyKick(sk, q, 300); hockeyTouch(st, q, v); sk.sq = 1; } else if (v > 70) hockeyTouch(st, q, v);
  }
  hockeyBoard(sk, P.r, P.boardE, 0);
}
// the same thing within 0.3 s of the last time (a puck that rattles between the goalie and the post is one save, not ten)
function hockeyAgain(st, o, key) { const was = o[key]; o[key] = st.T; return st.T - was < 0.3 && st.T >= was; }
// a bumper throws whatever touched it straight out, at v at least
function hockeyKick(o, q, v) { const dx = o.x - q.x, dy = o.y - q.y, d = Math.hypot(dx, dy) || 1, out = (o.vx * dx + o.vy * dy) / d; if (out < v) { o.vx += (v - out) * dx / d; o.vy += (v - out) * dy / d; } }
function hockeyTouch(st, q, v) {
  if (!st.live || q.hot > 0.25) return; q.hot = 0.35; const [x, y] = hockeyFx(q, 16);
  if (q.k === 'bump') { Sfx.play('hockeyBoing'); FX.ring(x, y + 8, 60, q.col, 5, 0.35); FX.sparks(x, y, 9, q.col); Lumen.flash(q.col, 0.12); }
  else { q.spin = 0.9; Sfx.play('hockeyPeep'); if (!hockeyAgain(st, st, 'peepT')) FX.word('Peep!', x, y - 22, '#fff2b0', 15); FX.smoke(x, y, 4, 'rgba(255,255,255,0.8)', 6); }
}
// skater against skater: a bouncy bump. A hard one makes the carrier drop the puck and tumble; a poke lunge makes the other wobble
function hockeyBump(st) {
  const P = hockeyP(), [A, B] = st.sk, dx = B.x - A.x, dy = B.y - A.y, d = Math.hypot(dx, dy), min = 2 * P.r; if (d >= min || A.wet > 0 || B.wet > 0) return;
  const nx = d > 1e-6 ? dx / d : (G.tickN & 1 ? 1 : -1), ny = d > 1e-6 ? dy / d : 0, over = min - d;
  A.x -= nx * over / 2; A.y -= ny * over / 2; B.x += nx * over / 2; B.y += ny * over / 2;
  const closing = A.vx * nx + A.vy * ny - (B.vx * nx + B.vy * ny); if (closing <= 0) return;
  const j = (1 + P.bumpE) * closing / 2; A.vx -= j * nx; A.vy -= j * ny; B.vx += j * nx; B.vy += j * ny;
  if (closing < P.bumpMin || !st.live) return;
  st.stat.bumps++; let dropped = false; const [x, y] = hockeyFx({ x: (A.x + B.x) / 2, y: (A.y + B.y) / 2 }, 22);
  for (const [s, o, sgn] of [[A, B, -1], [B, A, 1]]) {
    const lunged = o.pokeT > 0 && o.wob <= 0;
    if (s.puck >= 0 && s.guardT <= 0) { const pk = st.pucks[s.puck]; hockeyDrop(st, s, sgn * nx, sgn * ny); s.wob = Math.max(s.wob, P.wobT); hockeyTumble(s, closing); dropped = true; if (pk) { pk.bumpBy = o.id; pk.bumpT = st.t; } } // (a steal only if the bumper gets it)
    else if (lunged) { s.wob = Math.max(s.wob, P.lungeWob); hockeyTumble(s, closing * 0.7); }
    s.sq = 1;
  }
  const big = closing > 300; Sfx.play(big ? 'hockeyBigBump' : 'hockeyBump'); rumble(0, 0.3, 0.4, 110); rumble(1, 0.3, 0.4, 110);
  FX.hit(x, y, { k: big ? 0.95 : 0.55, col: '#dff4ff' }); FX.shards(x, y + 18, big ? 16 : 8, ['#ffffff', '#bfe4ff'], 230); if (dropped || !st.pucks.some(q => Math.hypot(q.x - (A.x + B.x) / 2, q.y - (A.y + B.y) / 2) < 130)) hockeyPop(st, (A.x + B.x) / 2, (A.y + B.y) / 2 - 30, dropped ? 'BUMP!' : 'BOING!', dropped ? C.gold : '#ffffff', 22);
}
const hockeyTumble = (s, v) => { if (v < 230) return; s.vz = Math.min(330, 120 + v * 0.45); s.z = Math.max(s.z, 1); s.spin = (s.vx < 0 ? -1 : 1) * 6.283; };

/* ---------- pucks ---------- */
function hockeyPucks(st, dt) {
  const P = hockeyP(), R = HOCKEY_RINK;
  for (const pk of st.pucks) {
    if (pk.drop > 0) { pk.drop = Math.max(0, pk.drop - dt * 2.5); if (!pk.drop && st.live) { const [x, y] = hockeyFx(pk); FX.ring(x, y, 34, '#ffffff', 3, 0.3); Sfx.play('hockeyDrop'); } continue; } // falling in from above
    if (pk.sunk > 0) { pk.sunk -= dt; if (pk.sunk <= 0) hockeySeal(st, pk); continue; }
    if (pk.inNet >= 0) { // in the net: slide to the back and rest
      const k = Math.exp(-6 * dt), b = hockeyNetBox(pk.inNet); pk.vx *= k; pk.vy *= k; pk.x = clamp(pk.x + pk.vx * dt, b.x0 + pk.r, b.x1 - pk.r); pk.y = clamp(pk.y + pk.vy * dt, b.y0 + pk.r + 3, b.y1 - pk.r - 3);
      pk.netT += dt; if (P.party && pk.netT > 1 && st.live) { Object.assign(pk, hockeyMakePuck(pk.i, 1), { drop: 1, y: R.cy + (hash(++st.dropN, 5) % 200 - 100) }); } continue; // (the final: it comes back in from above)
    }
    if (pk.carrier >= 0) {
      const sk = st.sk[pk.carrier], bl = hockeyBlade(sk); pk.x = bl.x; pk.y = bl.y; hockeyBoard(pk, pk.r, 0, 0);
      for (let k = 0; k < 2; k++) hockeyPushBox(pk, pk.r, hockeyNetBox(k), 0);
      for (const q of st.obs) hockeyPushCircle(pk, pk.r, q.x, q.y, q.r, 0);
      pk.vx = sk.vx; pk.vy = sk.vy;
      if (Math.hypot(pk.x - bl.x, pk.y - bl.y) > 16) hockeyDrop(st, sk, (pk.x - bl.x) / 16, (pk.y - bl.y) / 16); // pushed off the blade: it pops loose
      // carried into the other skater's body it pops loose too (only while skating into them, so a scrum can't ping-pong)
      const o = st.sk[1 - sk.id], od = Math.hypot(pk.x - o.x, pk.y - o.y), sd = Math.hypot(o.x - sk.x, o.y - sk.y) || 1, into = ((sk.vx - o.vx) * (o.x - sk.x) + (sk.vy - o.vy) * (o.y - sk.y)) / sd;
      if (P.block && sk.puck === pk.i && sk.guardT <= 0 && o.wet <= 0 && od < P.r - 2 + pk.r && into > 30 && st.live) {
        const nx = od > 1e-6 ? (pk.x - o.x) / od : -Math.cos(sk.a), ny = od > 1e-6 ? (pk.y - o.y) / od : -Math.sin(sk.a);
        hockeyDrop(st, sk, nx * 0.6, ny * 0.6); pk.bumpBy = o.id; pk.bumpT = st.t; o.sq = 0.5; Sfx.play('hockeyThud'); hockeyPop(st, o.x, o.y - 40, 'BLOCKED!', '#ffffff');
      }
      continue;
    }
    // loose: slide, slow down, lean with the ice
    const px = pk.x; if (st.tilt) pk.vx += st.tilt * P.tilt * dt; pk.x += pk.vx * dt; pk.y += pk.vy * dt;
    let sp = Math.hypot(pk.vx, pk.vy); if (sp > 0) { const ns = Math.max(0, Math.min(P.maxPuckV, sp) * Math.exp(-P.puckDrag * dt) - P.puckFric * dt); pk.vx *= ns / sp; pk.vy *= ns / sp; sp = ns; }
    if (sp < 430) pk.fire = false;
    if (hockeyBoard(pk, pk.r, P.puckE, 0) > 90 && st.live) { const [x, y] = hockeyFx(pk, 6); Sfx.play(P.bumpers ? 'hockeyBoing' : 'hockeyBoard'); st.jolt[pk.x < R.cx ? 0 : 1] = 0.3; FX.smoke(x, y, 3, 'rgba(255,255,255,0.85)', 6); if (P.bumpers) FX.sparks(x, y, 5, '#7ff0ff'); if (pk.fire) FX.hit(x, y, { k: 0.5, col: '#ffb45a' }); }
    const s2 = Math.hypot(pk.vx, pk.vy); if (s2 > P.maxPuckV) { pk.vx *= P.maxPuckV / s2; pk.vy *= P.maxPuckV / s2; }
    // posts, then the goal line, then the net frame
    for (let k = 0; k < 2; k++) {
      const gl = R.gl[k], dir = k ? -1 : 1;
      for (const sy of [-1, 1]) if (hockeyPushCircle(pk, pk.r, gl, R.cy + sy * P.mouth, P.post, 0.7) > 120 && st.live && !hockeyAgain(st, st.bots[k], 'clangT')) { const y = R.cy + sy * P.mouth, [fx, fy] = hockeyFx({ x: gl, y }, 14); Sfx.play('hockeyPost'); FX.hit(fx, fy, { k: 0.45, col: '#ffe9b0' }); hockeyPop(st, gl, y - 20, 'CLANG!', '#ffffff'); st.shake[k] = 0.4; }
      if ((px - gl) * dir > 0 && (pk.x - gl) * dir <= 0 && Math.abs(pk.y - R.cy) < P.mouth - 1) { hockeyScore(st, k, pk); break; }
      if ((pk.x - gl) * dir <= 0 || Math.abs(pk.y - R.cy) >= P.mouth) hockeyPushBox(pk, pk.r, hockeyNetBox(k), 0.6);
    }
    if (pk.inNet >= 0) continue;
    for (const b of st.bots) { // the goalies
      if (b.out > 0) continue; const before = pk.vx, hit = hockeyPushCircle(pk, pk.r, b.x, b.y, b.r, P.botE, 0, b.vy); if (hit <= 0.001) continue;
      const dir = b.id ? -1 : 1, [x, y] = hockeyFx(b, 22); pk.vx += dir * 40;
      if (hit > 150 && st.live) {
        if (before * dir < 0 && pk.shotBy === 1 - b.id && !pk.counted) { pk.counted = true; st.stat.shots[pk.shotBy]++; st.stat.saves[b.id]++; }
        if (pk.fire) { b.dizzy = P.dizzyT; b.happy = 0; pk.fire = false; pk.vx *= 0.45; pk.vy *= 0.45; FX.hit(x, y, { k: 1.1, col: '#ffb45a' }); Sfx.play('hockeyBigBump'); hockeyPop(st, b.x, b.y - 40, 'SPUN!', C.gold, 24); }
        else if (!hockeyAgain(st, b, 'saveT')) { b.happy = 0.8; Sfx.play('hockeySave'); FX.hit(x, y, { k: 0.5, col: '#bfe8ff' }); hockeyPop(st, b.x, b.y - 40, 'SAVE!', '#7fe0ff', 22); }
      }
      pk.shotBy = -1;
    }
    for (const q of st.obs) { const v = hockeyPushCircle(pk, pk.r, q.x, q.y, q.r, q.kick ? 1 : 0.8, q.vx, q.vy); if (v <= 0.001) continue; if (q.kick) { hockeyKick(pk, q, P.bumpV); hockeyTouch(st, q, v); } else if (v > 90) hockeyTouch(st, q, v); }
    for (const sk of st.sk) { // bodies
      if (sk.wet > 0) continue; const v = hockeyPushCircle(pk, pk.r, sk.x, sk.y, P.r - 2, P.bodyE, sk.vx, sk.vy); if (v < 200 || !st.live) continue; sk.sq = 0.6; Sfx.play('hockeyThud');
      if (pk.fire && pk.last !== sk.id) { const l = Math.hypot(pk.vx, pk.vy) || 1, [x, y] = hockeyFx(sk, 24); sk.vx -= pk.vx / l * 230; sk.vy -= pk.vy / l * 230; sk.wob = 0.7; hockeyTumble(sk, 420); pk.fire = false; Sfx.play('hockeyBigBump'); FX.hit(x, y, { k: 1, col: '#ffb45a' }); hockeyPop(st, sk.x, sk.y - 40, 'OOF!', '#ffffff', 24); }
    }
    hockeyBoard(pk, pk.r, P.puckE, 0); // (a body pinning the puck on the boards must not push it out of the rink)
    for (const h of st.holes) if (h.st === 'open' && Math.hypot(pk.x - h.x, pk.y - h.y) < h.r - 3 && Math.hypot(pk.vx, pk.vy) < 760) { pk.sunk = 0.8; pk.hole = h; pk.x = h.x; pk.y = h.y; pk.vx = pk.vy = 0; pk.fire = false; pk.shotBy = -1; if (st.live) { FX.splash(...hockeyFx(h), 0.8); Sfx.play('hockeyPlop'); } break; }
    { // a slow puck in a crease: the goalie (or the referee, with the goalies gone) sweeps it out to a corner
      const k = pk.x < R.cx ? 0 : 1, gl = R.gl[k], dir = k ? -1 : 1, d = Math.hypot(pk.x - gl, pk.y - R.cy);
      if ((pk.x - gl) * dir > 0 && d < P.crease + 2 && Math.hypot(pk.vx, pk.vy) < 90) {
        pk.creaseT += dt; if (pk.creaseT >= P.clearT) { const sy = pk.y >= R.cy ? 1 : -1, l = Math.hypot(0.55, 0.85); pk.vx = dir * 0.55 / l * P.clearV; pk.vy = sy * 0.85 / l * P.clearV; pk.creaseT = 0; pk.shotBy = -1; pk.last = -1; st.bots[k].clear = 0.4; if (st.live) Sfx.play('hockeyClear'); }
      } else if (d >= P.crease + 2) pk.creaseT = 0;
    }
  }
  for (const pk of st.pucks) { // the streak behind a fast one (looks)
    if (pk.carrier < 0 && pk.inNet < 0 && !pk.drop && !(pk.sunk > 0) && Math.hypot(pk.vx, pk.vy) > 330) pk.trail.push([pk.x, pk.y, 0, pk.fire]); for (const q of pk.trail) q[2] += dt; while (pk.trail.length && pk.trail[0][2] > (pk.fire ? 0.3 : 0.18)) pk.trail.shift();
  }
}

/* ---------- goalies ---------- */
function hockeyBots(st, dt) {
  const P = hockeyP(), R = HOCKEY_RINK, N = Math.max(1, Math.round(P.botDelay / DT));
  for (const b of st.bots) {
    const dir = b.id ? -1 : 1, gl = R.gl[b.id]; b.happy = Math.max(0, b.happy - dt); b.clear = Math.max(0, b.clear - dt);
    if (st.ot) { b.out = Math.min(1, b.out + dt / 1.4); continue; }
    if (b.dizzy > 0) { b.dizzy -= dt; b.vy = 0; b.hist.length = 0; continue; }
    let pk = null, pd = 1e9; for (const q of st.pucks) { if (q.inNet >= 0 || q.sunk > 0) continue; const d = Math.abs(q.x - gl) + Math.abs(q.y - R.cy) * 0.5; if (d < pd) { pd = d; pk = q; } } // the puck nearest this net, as it was botDelay s ago
    b.hist.push(pk ? { x: pk.x, y: pk.y, vx: pk.vx, vy: pk.vy, drop: pk.drop } : null); while (b.hist.length > N) b.hist.shift();
    const s = b.hist[0]; let ty = R.cy;
    if (s && !s.drop) { ty = R.cy + (s.y - R.cy) * P.botFollow; if (s.vx * dir < -200) { const tt = clamp((s.x - b.x) / -s.vx, 0, 0.8); ty = R.cy + (s.y + s.vy * tt - R.cy) * P.botLead; } } // part way to the puck's side; a shot: to where it will cross
    ty = clamp(ty, R.cy - P.botRange, R.cy + P.botRange); b.vy = approach(b.vy, clamp((ty - b.y) * 9, -P.botV, P.botV), P.botAcc * dt); b.y = clamp(b.y + b.vy * dt, R.cy - P.botRange, R.cy + P.botRange); b.x = gl + dir * P.botX;
  }
}

/* ---------- each rink's own trouble ---------- */
function hockeyTrouble(st, dt, play) {
  const P = hockeyP(), R = HOCKEY_RINK; for (const q of st.obs) { q.hot = Math.max(0, (q.hot || 0) - dt); q.spin = Math.max(0, (q.spin || 0) - dt); }
  if (P.chicks) { // a mother and her five, straight across the ice, one way and then the other
    st.lineT -= play ? dt : 0;
    if (st.lineT <= 0 && !st.obs.length) { st.lineN++; st.lineT = 9; const d = st.lineN & 1 ? 1 : -1, x = R.cx + [0, -150, 150][st.lineN % 3]; for (let i = 0; i < 6; i++) st.obs.push({ k: 'chick', i, d, x0: x, x, y: (d > 0 ? R.y0 - 24 : R.y1 + 24) - d * i * 35, r: i ? 10 : 14, vx: 0, vy: d * 58 }); if (st.live) Sfx.play('hockeyPeep'); }
    for (const q of st.obs) { q.vy = q.d * (q.spin > 0 ? 26 : 58); q.y += q.vy * dt; const x = q.x0 + Math.sin(q.y * 0.03) * 26; q.vx = (x - q.x) / dt; q.x = x; if (Math.abs(q.vx) > 90) q.vx = 0; }
    if (st.obs.length && st.obs.every(q => (q.d > 0 ? q.y > R.y1 + 30 : q.y < R.y0 - 30))) { st.obs.length = 0; }
  }
  if (P.holes) {
    st.holeT -= play ? dt : 0;
    if (st.holeT <= 0 && st.holes.filter(h => h.st !== 'shut').length < P.holes) {
      st.holeT = 2.4; for (let i = 0; i < 24; i++) { const h = hash(++st.holeN, 71 + st.seed), x = 220 + h % 520, y = R.y0 + 60 + (h >>> 11) % 284; if (st.holes.some(o => Math.hypot(o.x - x, o.y - y) < 130)) continue; st.holes.push({ x, y, r: P.holeR + (h >>> 5) % 9, st: 'crack', t: 0, s: h % 97 }); if (st.live) { Sfx.play('hockeyCrack'); FX.shards(...hockeyFx({ x, y }), 8, ['#ffffff', '#cfeaff'], 130); } break; }
    }
    for (const h of st.holes) {
      h.t += play || h.st === 'shut' ? dt : 0;
      if (h.st === 'crack' && h.t > 1.25) { h.st = 'open'; h.t = 0; if (st.live) { FX.splash(...hockeyFx(h), 1.2); Sfx.play('hockeyPlop'); Cam.kick(0, 6); } }
      else if (h.st === 'open' && h.t > 7.5) { h.st = 'shut'; h.t = 0; }
      if (h.st === 'open') for (const sk of st.sk) if (sk.wet <= 0 && sk.z <= 0 && !(sk.ice > 1.2) && Math.hypot(sk.x - h.x, sk.y - h.y) < h.r - 2) {
        if (sk.puck >= 0) hockeyDrop(st, sk, Math.cos(sk.a), Math.sin(sk.a)); Object.assign(sk, { wet: 0.95, x: h.x, y: h.y, vx: 0, vy: 0, charge: -1, wob: 0 }); st.stat.baths[sk.id]++; if (st.live) { FX.splash(...hockeyFx(h), 2); Sfx.play('hockeySplash', sk.id); rumble(sk.id, 0.4, 0.5, 160); Cam.punch(0.04); hockeyPop(st, h.x, h.y - 30, 'SPLASH!', '#8fe8ff', 24); }
      }
    }
    st.holes = st.holes.filter(h => !(h.st === 'shut' && h.t > 0.9));
  }
  if (P.tilt) { // 3 s flat, a warning, 4 s downhill, and then the other end
    if (play) st.tiltT += dt; const T = 7.6, n = Math.floor(st.tiltT / T), u = st.tiltT - n * T, side = (n & 1 ? -1 : 1) * st.tiltFirst; st.whale = { side: -side, up: clamp((u - 1.6) * 1.4, 0, 1) * clamp((T - 0.2 - u) * 2.4, 0, 1), u };
    const want = u > 2.6 && u < 7 ? side : 0; if (want && !st.tiltWas && st.live) { Sfx.play('hockeyWhale'); Cam.kick(0, 12); const x = side > 0 ? R.x0 + 30 : R.x1 - 30; FX.splash(x, hkY(R.y1) + 40, 2.4); } st.tiltWas = want; st.tilt = approach(st.tilt, want, dt * 1.8);
  }
  if (P.party && play) { st.partyT -= dt; if (st.partyT <= 0 && st.pucks.length < 4) { st.partyT = P.party; const pk = hockeyMakePuck(st.pucks.length, 1); pk.drop = 1; pk.y += st.pucks.length & 1 ? -70 : 70; st.pucks.push(pk); Sfx.play('hockeyWhistle'); const [x, y] = hockeyFx(pk); FX.flash(x, y, 60, '#fff2c4', 0.3); hockeyPop(st, pk.x, pk.y - 60, 'NEW PUCK!', C.gold, 24); } }
}
// the puck went through the ice: a seal comes up under it (or in another hole) and tosses it back
function hockeySeal(st, pk) {
  const open = st.holes.filter(h => h.st === 'open'), h = open.length ? open[hash(++st.holeN, 9) % open.length] : pk.hole, a = (hash(st.holeN, 3) % 628) / 100, R = HOCKEY_RINK, tx = R.cx + Math.cos(a) * 200 - h.x, ty = R.cy + Math.sin(a) * 110 - h.y, l = Math.hypot(tx, ty) || 1;
  pk.sunk = 0; pk.x = h.x + tx / l * (h.r + 8); pk.y = h.y + ty / l * (h.r + 8); pk.vx = tx / l * 250; pk.vy = ty / l * 250; pk.last = -1; st.seal = { x: h.x, y: h.y, t: 0, face: tx < 0 ? -1 : 1 }; if (st.live) { FX.splash(...hockeyFx(h), 1); Sfx.play('hockeySeal'); }
}

/* ---------- goals, faceoffs, overtime ---------- */
function hockeyScore(st, k, pk) {
  const P = hockeyP(), R = HOCKEY_RINK, s = 1 - k, dir = k ? -1 : 1, fire = pk.fire;
  pk.inNet = k; pk.netT = 0; pk.carrier = -1; pk.x = R.gl[k] - dir * (pk.r + 2); pk.vx *= 0.35; pk.vy *= 0.35; pk.fire = false; if (!st.live || st.phase !== 'play') return;
  st.goals[s]++; st.stat.goals[s]++; if (pk.shotBy === s && !pk.counted) { pk.counted = true; st.stat.shots[s]++; }
  const own = pk.last === k, win = st.goals[s] >= P.goals || st.ot, stop = win || !P.party; st.shake[k] = 0.7; st.hop = 1.4; st.hopSide = s; st.goalFx = { net: k, by: s, t: 0, own, small: !stop }; st.sk[s].cheer = 1.4;
  const [x, y] = hockeyFx({ x: R.gl[k], y: R.cy }, 20); Sfx.play('hockeyHorn'); Sfx.play('hockeyCheer'); rumble(s, 0.3, 0.6, 220); rumble(k, 0.15, 0.2, 120); for (let i = 0; i < 26; i++) confetti(x + dir * 40, y - 10); FX.hit(x, y, { k: 1.1, col: PCOL[s] }); if (fire) FX.boom(x, y, 0.8); FX.word(own ? 'OWN GOAL!' : 'GOAL!', x + dir * 60, y - 40, PCOL[s], stop ? 34 : 26);
  if (stop) { for (const sk of st.sk) if (sk.puck >= 0) { const q = st.pucks[sk.puck]; sk.puck = -1; sk.charge = -1; if (q) q.carrier = -1; } st.phase = 'goal'; st.phaseT = 0; }
  if (win) { const o = st.goals[k]; matchRoundEnd(s, st.ot ? 'Golden goal in overtime!' : own ? 'An own goal makes it ' + st.goals[s] + '–' + o + '!' : o === 0 ? 'A shutout, ' + st.goals[s] + '–0!' : 'First to ' + P.goals + ' goals, ' + st.goals[s] + '–' + o + '!'); }
}
function hockeyStoppage(st, dt) {
  const P = hockeyP(), m = G.match; st.phaseT += dt; if (m && m.roundTime > 0) m.timeLeft = Math.min(st.otOn ? P.otTime : m.roundTime, m.timeLeft + dt); // the clock stops
  const next = st.phase === 'goal' ? P.goalT : st.phase === 'ot' ? P.otT : P.faceT; if (st.phaseT < next) return;
  if (st.phase === 'face') { st.phase = 'play'; st.phaseT = 0; } else { st.phase = 'face'; st.phaseT = 0; hockeyFaceoff(st, false); Sfx.play('hockeyWhistle'); }
}
// level at the bell: the goalies go home and the next goal wins
function hockeyOvertimeCheck(st, dt) {
  const P = hockeyP(), m = G.match; if (!m || m.roundTime <= 0 || st.ot || st.phase !== 'play' || m.timeLeft - dt > 1e-9 || st.goals[0] !== st.goals[1]) return;
  st.ot = true; st.otOn = true; m.timeLeft = P.otTime; m.lastSec = Math.ceil(P.otTime); st.phase = 'ot'; st.phaseT = 0;
  for (const sk of st.sk) { if (sk.puck >= 0) { const q = st.pucks[sk.puck]; if (q) q.carrier = -1; } sk.puck = -1; sk.charge = -1; }
  Sfx.play('hockeyBell'); HUD.chapter('Overtime', 'The goalies go home. Next goal wins!');
}

/* ---------- the tick ---------- */
function hockeyTick(dt, live) {
  const st = G.mst, P = hockeyP(), R = HOCKEY_RINK, play = live && st.phase === 'play'; st.live = live; st.t += dt; hockeyTrouble(st, dt, play);
  for (const sk of st.sk) {
    const inp = live ? hockeyInput(G.players[sk.id]) : null; if (inp && inp.any) sk.analog = inp.analog; if (st.phase === 'face') { sk.vx = 0; sk.vy = 0; continue; }
    if (sk.wet > 0) { // under the ice, then up with a hop, out of the hole on the side it was going
      sk.wet -= dt; if (sk.wet <= 0) { sk.wet = 0; sk.ice = 2.2; sk.vz = 260; sk.z = 1; const tx = R.cx - sk.x, ty = R.cy - sk.y, l = Math.hypot(tx, ty) || 1; sk.vx = tx / l * 170; sk.vy = ty / l * 170; if (st.live) { FX.splash(...hockeyFx(sk), 1.4); Sfx.play('hockeyPlop'); } } continue;
    }
    hockeySkate(st, sk, play ? inp : null, dt);
    if (play && inp) {
      if (sk.puck >= 0) { if (sk.charge >= 0) { sk.charge += dt; if (!inp.hold || sk.charge >= P.autoT) hockeyShoot(st, sk); } else if (inp.press) sk.charge = 0; }
      else if (inp.press) hockeyPoke(st, sk);
    }
    hockeySkaterWorld(st, sk);
    if (sk.z > 0 || sk.vz > 0) { sk.z += sk.vz * dt; sk.vz -= 1100 * dt; if (sk.z <= 0) { sk.z = 0; sk.vz = 0; sk.spin = 0; sk.sq = 1; if (live) FX.smoke(...hockeyFx(sk), 5, 'rgba(255,255,255,0.85)', 7); } }
    sk.sq = Math.max(0, sk.sq - dt * 4); sk.cheer = Math.max(0, sk.cheer - dt); sk.ice = Math.max(0, sk.ice - dt); sk.swing = approach(sk.swing, 0, dt * 4); sk.push = play && inp && inp.any && sk.wob <= 0 ? 1 : 0; sk.stride += dt * (sk.push ? 7 : 0);
    if (sk.sprayT > 0) { sk.sprayT -= dt; if (live && (G.tickN & 3) === 0 && Math.hypot(sk.vx, sk.vy) > 80) { const [x, y] = hockeyFx(sk); FX.smoke(x + sk.vx * 0.05, y, 1, 'rgba(255,255,255,0.9)', 7); } }
    const v = Math.hypot(sk.vx, sk.vy); if (v > 40 && !sk.z && (G.tickN + sk.id * 3) % 6 === 0) { st.marks.push([sk.x, sk.y, Math.atan2(sk.vy, sk.vx), v, sk.id]); if (st.marks.length > 150) st.marks.shift(); }
  }
  if (st.phase !== 'face') hockeyBump(st); for (const sk of st.sk) if (!(sk.wet > 0)) hockeySkaterWorld(st, sk);
  if (play) hockeySteals(st); hockeyPucks(st, dt); if (play) hockeyPickups(st); hockeyBots(st, dt); hockeySync(st); hockeyLooks(st, dt);
  if (!live) return; if (st.phase !== 'play') hockeyStoppage(st, dt); else hockeyOvertimeCheck(st, dt); hockeyActLabels(st);
}
function hockeyLooks(st, dt) {
  for (const a of [st.shake, st.jolt]) for (const k of [0, 1]) a[k] = Math.max(0, a[k] - dt); st.hop = Math.max(0, st.hop - dt); if (st.goalFx && (st.goalFx.t += dt) > 2.6) st.goalFx = null; if (st.seal && (st.seal.t += dt) > 1.3) st.seal = null; MODES.hockey.cam(st);
}

/* ---------- action labels: 'shoot' with the puck, 'poke' without, on the round touch buttons only (the top bar keeps
   the level's static 'shoot', so it never shifts about when the puck changes hands) ---------- */
let hockeyLabelEls = null;
function hockeyActLabels(st) {
  try {
    if (!hockeyLabelEls || !hockeyLabelEls.every(o => document.contains(o.el))) hockeyLabelEls = Array.from(document.querySelectorAll('.tbtn-act[data-actlabel]')).map(el => {
      const box = el.closest('[data-p]');
      return { el, id: box && box.dataset.p !== undefined ? +box.dataset.p : -1 };
    });
    let changed = false;
    for (const o of hockeyLabelEls) {
      const want = o.id < 0 ? 'shoot' : st.sk[o.id].puck >= 0 ? 'shoot' : 'poke';
      if (o.el.textContent !== want) { o.el.textContent = want; changed = true; }
    }
    if (changed && typeof fitActLabels === 'function') fitActLabels();
  } catch (e) { /* labels stay as the framework set them */ }
}

MODES.hockey = {
  setup(st) { GAMES.hide(); st.stat = { goals: [0, 0], shots: [0, 0], steals: [0, 0], saves: [0, 0], slaps: [0, 0], baths: [0, 0], hardest: [0, 0], bumps: 0 }; st.t = 0; st.popT = -9; st.over = this.testOver || null; },
  resetRound(n, info) {
    const st = G.mst, m = G.match, k = Math.min(n, 5) - 1; GAMES.hide(); st.arena = HOCKEY_ARENAS[this.testArena === undefined ? k : this.testArena]; st.ai = HOCKEY_ARENAS.indexOf(st.arena); HOCKEY_RINK.cr = st.arena.cr; st.P = Object.assign({}, HOCKEY, st.arena.P, st.over || {}); const P = st.P;
    Object.assign(st, { goals: [0, 0], ot: false, otOn: false, phase: 'play', phaseT: 0, goalFx: null, t: 0, T: 0, live: false, marks: [], obs: [], holes: [], tilt: 0, tiltT: 0, whale: null, seal: null, shake: [0, 0], jolt: [0, 0], hop: 0, hopSide: -1, lineT: 5, lineN: n & 1, holeT: 1.6, holeN: n * 40, seed: n + (info && info.replay ? 7 : 0), partyT: P.party, dropN: 0, cele: false });
    // the whale's first lift helps whoever is behind
    const lead = m.wins[0] - m.wins[1]; st.tiltFirst = lead > 0 ? -1 : lead < 0 ? 1 : n & 1 ? -1 : 1;
    if (P.bumpers) st.obs = [[330, 200], [630, 424], [330, 424], [630, 200]].map(([x, y], i) => ({ k: 'bump', i, x, y, r: 22, vx: 0, vy: 0, kick: true, col: ['#ff5fa8', '#3fe0ff', '#ffd23f', '#6fff9a'][i] }));
    st.sk = [0, 1].map(hockeyMakeSkater); st.bots = [0, 1].map(hockeyMakeBot);
    st.gold = [0, 1].map(i => (i ? lead : -lead) >= P.goldMin); for (const i of [0, 1]) { st.sk[i].lucky = st.gold[i]; st.bots[i].r = st.gold[i] ? P.gloveR : P.botR; } st.goldSaid = false; hockeyFaceoff(st, true); Lumen.look(this.looks[st.ai]); this.cam(st, Infinity);
  },
  roundLines() { const st = G.mst, k = st.gold ? st.gold.indexOf(true) : -1; return st.arena ? [st.arena.name, st.arena.hint, k < 0 ? '' : NAMES[k] + ' gets a gold stick and a bigger goalie', k] : null; },
  go() { Sfx.play('hockeyDrop'); },
  step(dt) { G.mst.T += dt; hockeyTick(dt, true); },
  idle(dt) {
    const st = G.mst, m = G.match; if (!st.sk) return; st.T += dt;
    if (m.phase === 'end') { if (m.end && m.end.winner >= 0 && !st.cele) { st.cele = true; st.sk[m.end.winner].cheer = 3; } hockeyTick(dt, false); } else hockeyLooks(st, dt);
    if (m.phase === 'count' && !st.goldSaid && m.t >= 0.05) { st.goldSaid = true; for (const k of [0, 1]) if (st.gold[k]) { Sfx.play('hockeyGold', k); burst(...hockeyFx(st.sk[k], 26), C.gold, 12); } }
  },
  // the picture keeps both skaters and the puck in it, comes close when they are, and goes to the net for a goal
  cam(st, k = 3.2) {
    const m = G.match, R = HOCKEY_RINK; Cam.box = { x: -500, y: -200, w: 1960, h: 1600 }; let x, y, z;
    if (!m || G.mode !== 'play' || m.phase === 'intro' || m.phase === 'ready') { x = R.cx; y = 526; z = 1; }
    else if (m.phase === 'count') { x = R.cx; y = 552; z = 1.32; k = Math.min(k, 1.7); }
    else if (m.phase === 'end' && m.end && m.end.winner >= 0 && st.t > 0 && (!st.goalFx || st.goalFx.t > 1.1)) { const s = st.sk[m.end.winner]; x = s.x; y = hkY(s.y, s.x) - 34; z = 1.75; }
    else if (st.goalFx && !st.goalFx.small && st.goalFx.t < 1.25) { x = R.gl[st.goalFx.net] + (st.goalFx.net ? -110 : 110); y = hkY(R.cy, x) - 26; z = 1.6; k = 5; }
    else {
      let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; const see = (o, p) => { const Y = hkY(o.y, o.x); x0 = Math.min(x0, o.x - p); x1 = Math.max(x1, o.x + p); y0 = Math.min(y0, Y - p); y1 = Math.max(y1, Y + p); }; st.sk.forEach(s => see(s, 60)); let best = null, bd = 1e9; for (const q of st.pucks) { const d = Math.min(...st.sk.map(s => Math.hypot(s.x - q.x, s.y - q.y))); if (d < bd) { bd = d; best = q; } } if (best) see(best, 40);
      z = clamp(Math.min(W / (x1 - x0 + 190), H / (y1 - y0 + 210)), 1, 1.42); x = (x0 + x1) / 2; y = Math.min((y0 + y1) / 2 - 58 / z, 612);
    }
    if (st.whale && st.whale.up) z = Math.min(z, 1.15); const hw = W / z / 2; x = hw > 479 ? R.cx : clamp(x, hw, 960 - hw); GAMES.look(x, y, z, k);
  },
  timeUp() {
    const st = G.mst, g = st.goals; if (g[0] !== g[1]) return { winner: g[0] > g[1] ? 0 : 1, reason: 'More goals at the bell, ' + Math.max(g[0], g[1]) + '–' + Math.min(g[0], g[1]) + '!' };
    let sum = 0; for (const pk of st.pucks) sum += pk.x - HOCKEY_RINK.cx; if (Math.abs(sum) >= 1) { const w = sum > 0 ? 0 : 1; return { winner: w, reason: 'The puck was in ' + NAMES[1 - w] + '’s end at the bell!' }; } // overtime ran out: the puck's end decides
    const last = st.pucks.map(p => p.last).find(x => x === 0 || x === 1); return last === undefined ? { winner: -1, reason: 'Nobody touched the puck!' } : { winner: last, reason: 'Last touch at the bell!' };
  },
  tiebreak() { const s = G.mst.stat; for (const [k, why] of [['goals', 'Most goals this match!'], ['steals', 'Most steals this match!']]) if (s[k][0] !== s[k][1]) return { winner: s[k][0] > s[k][1] ? 0 : 1, reason: why }; return -1; },
  stats() {
    const s = G.mst.stat, out = [{ label: 'Goals', values: s.goals.slice() }, { label: 'Shots on goal', values: s.shots.slice() }, { label: 'Steals', values: s.steals.slice() }, { label: 'Saves by the goalie', values: s.saves.slice() }], bath = s.baths[0] + s.baths[1];
    const bits = []; if (s.slaps[0] + s.slaps[1]) bits.push('Slapshots: Pip ' + s.slaps[0] + ', Bo ' + s.slaps[1]); if (bath) bits.push('Cold baths: ' + bath); if (s.bumps) bits.push('Bumps: ' + s.bumps); if (bits.length) out.push(bits.join(' · ')); return out;
  },
  // for test bots and the computer brain (read only)
  test: { HOCKEY, HOCKEY_RINK, HOCKEY_ARENAS, blade: hockeyBlade, netBox: hockeyNetBox, padJump: hockeyPadJump },
};

// ===== the look =====
// drawn with the pen: the rinks are in ice-hockey-land.js (HKL), what stands on them in ice-hockey-art.js (HKD). They are loaded
// after this file. The whole frame is plain canvas (Quill.bare) that copies kept pictures.
// one per rink: the sky and the light. below: the colour under the far strips
const HK_AIR = [
  { sky: [[0, '#40567a'], [0.1, '#8f8a9c'], [0.21, '#d59c84'], [0.33, '#efc494'], [1, '#e8cfae']], o: { sun: [700, 118, 24, '#ffd08a'], stars: 14, seed: 5 }, below: '#bcaeb4', look: { day: 0.96, dayCol: '#ffeadc', sun: [700, 110], sunCol: '#ffc890', soft: 0, rays: 0.12 } },
  { sky: [[0, '#0f1c30'], [0.14, '#25506a'], [0.3, '#5f959f'], [1, '#a9c5c8']], o: { stars: 190, moon: [238, 62, 24, '#f2f4ea'], seed: 9 }, below: '#4f8493', look: { day: 0.86, dayCol: '#cfe6f0', soft: 0, rays: 0.05 } },
  { sky: [[0, '#1b2038'], [0.14, '#3d4462'], [0.28, '#87707e'], [0.42, '#c89276'], [1, '#c89276']], o: { stars: 120, moon: [742, 64, 25, '#f2ecd8'], seed: 6 }, below: '#4b4658', look: { day: 0.88, dayCol: '#e6e0ee', soft: 0, rays: 0.05 } },
  { sky: [[0, '#6f95ac'], [0.12, '#b3c4c2'], [0.24, '#ecd6b4'], [0.36, '#f6e4c0'], [1, '#e8dcc0']], o: { sun: [716, 96, 26, '#fff0c4'], seed: 6 }, below: '#6fa3b0', look: { day: 1, dayCol: '#fff6e8', sun: [716, 90], sunCol: '#ffe6b4', soft: 0, rays: 0.14 } },
  { sky: null, below: '#2b2430', look: { day: 0.94, dayCol: '#f8ecda', soft: 0, rays: 0 } },
];
// the edge of the rink as points [x, y laid back, along the wall, x, y in rink numbers], out px outside the boards
function hkRing(out) {
  const R = HOCKEY_RINK, r = R.cr + out, L = [], put = (x, y) => { const q = L[L.length - 1], l = q ? q[2] + Math.hypot(x - q[3], y - q[4]) : 0; L.push([x, hkFlat(y), l, x, y]); };
  const side = (x0, y0, x1, y1) => { const n = Math.max(1, Math.round(Math.hypot(x1 - x0, y1 - y0) / 22)); for (let i = 0; i < n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n); }, arc = (cx, cy, a) => { for (let i = 0; i < 14; i++) put(cx + Math.cos(a + i * 0.1122) * r, cy + Math.sin(a + i * 0.1122) * r); }, c = R.cr;
  side(R.x0 + c, R.y0 - out, R.x1 - c, R.y0 - out); arc(R.x1 - c, R.y0 + c, -1.5708); side(R.x1 + out, R.y0 + c, R.x1 + out, R.y1 - c); arc(R.x1 - c, R.y1 - c, 0); side(R.x1 - c, R.y1 + out, R.x0 + c, R.y1 + out); arc(R.x0 + c, R.y1 - c, 1.5708); side(R.x0 - out, R.y1 - c, R.x0 - out, R.y0 + c); arc(R.x0 + c, R.y0 + c, 3.1416); put(L[0][3], L[0][4]); return L;
}
const hkFlat = y => HOCKEY_RINK.cy + (y - HOCKEY_RINK.cy) * HK_SQ;
const hkArt = (key, w, h, ox, oy, paint, k = 1.5) => artSprite('hk' + key, w, h, ox, oy, paint, k), hkPut = (sp, x, y, r = 0, sx = 1, sy = sx) => { ctx.save(); ctx.translate(x, y); if (r) ctx.rotate(r); if (sx !== 1 || sy !== 1) ctx.scale(sx, sy); blitSprite(sp, 0, 0); ctx.restore(); };
// the three big pictures of rink k
const hkBig = (k, what) => { const b = HKL[{ land: 'LAND', iceAndWall: 'ICE', near: 'NEAR' }[what]]; return GAMES.pic('hk' + what + k, HKL.W, b.h, 1.3, c => { c.translate(-HKL.X, -b.y); HKL[what](c, k); }); };
// who watches: [x, kind of animal or -1 for a penguin], on the far bank and, from behind, on the near one
const HK_FAR = [[30, -1], [62, 3], [94, -1], [226, 0], [330, -1], [362, 2], [394, -1], [520, 4], [546, -1], [602, -1], [710, 1], [738, -1], [806, -1], [838, 5], [908, -1], [936, 0]], HK_NEAR = [[[112, 556], [246, 560], [386, 566], [544, 562], [578, 566], [722, 556], [768, 562], [906, 560]], [[84, 492], [122, 496], [342, 500], [384, 498], [612, 496], [852, 494], [890, 492]], [[56, 500], [364, 502], [398, 504], [606, 502], [650, 504], [690, 502], [918, 500]], [[96, 470], [344, 484], [380, 484], [560, 486], [640, 484], [876, 468]], []];

Object.assign(MODES.hockey, {
  looks: HK_AIR.map(q => q.look),
  // (what the other rinks need: a look at all five, at rest and after a goal, so nothing is left to paint when one of them opens)
  pictures() { const cr = HOCKEY_RINK.cr; try { WINTER.unseen(st => this.travel(st)); } finally { HOCKEY_RINK.cr = cr; if (G.mst) G.mst.lit = -1; } },   // (lit: backdrop() gives the light of the real rink back)
  travel(st) {
    for (let k = 0; k < 5; k++) { for (const w of ['land', 'iceAndWall', 'near']) hkBig(k, w); this.scene(k, 0); }
    G.match = G.match || { wins: [0, 0], phase: 'live' }; for (const n of [1, 2, 3, 4, 5, 1]) { this.resetRound(n); for (const hop of [0, 1]) { st.hop = hop; for (const b of st.bots) b.happy = hop; if (n === 4) st.whale = { up: 1, side: 1 }; for (let i = 0; i < 4; i++) { G.clock = i * 0.7; this.draw(); } } st.hop = 0; }
  },
  backdrop() {
    const st = G.mst; if (!st.sk) return false; if (G.mode !== 'play' && !st.T) this.cam(st, Infinity); const k = st.ai;
    if (st.lit !== k) { st.lit = k; Lumen.look(this.looks[k]); } this.scene(k, reduceMotion ? 2 : G.clock); return true;
  },
  scene(k, t) {
    const A = HK_AIR[k], cy = 530, S = (key, o, paint) => GAMES.strip('hk' + key, Object.assign({ cy, w: 1500, h: 340, seed: 5 + k, below: A.below }, o), paint);
    if (A.sky) { const sky = GAMES.pic('hkSky' + k, W, H, 1, c => WINTER.sky(c, W, H, A.sky, A.o)); if (!sky.wait) ctx.drawImage(sky, 0, 0, W, H); else { ctx.fillStyle = A.sky[2][1]; ctx.fillRect(0, 0, W, H); } } else { ctx.fillStyle = '#2b2430'; ctx.fillRect(0, 0, W, H); }
    if (k === 0) {
      S('M0', { par: 0.07, y: -116, vy: 0.2 }, (c, w, h) => WINTER.fells(c, w, h, { base: 292, amp: 190, n: 5, col: '#a08c98', lite: '#e6c0a4', dark: '#7d7488', haze: '#e4b48e', snow: '#f7dfc4', seed: 21, air: 0.4 }));
      S('T0', { par: 0.24, y: -104, vy: 0.5 }, (c, w, h, R, p) => { const f = Brush.ridge(5, w, 214, 34, 3); WINTER.slope(c, w, h, f, { top: '#d8c6c0', bot: '#bcaeb4', rim: '#f6e6d2', line: '#6d6478' }); WINTER.village(c, w, f, R, p, { leaf: '#6d7468', snow: '#ecdfd4', church: 0.44, n: 22, trees: 78, d: 90, tall: 128 }); });
    } else if (k === 1) {
      WINTER.aurora(t, 120, 136, { a: 0.62, x: Cam.cx * 0.05 }); ctx.globalAlpha = 1; S('M1', { par: 0.07, y: -112, vy: 0.2 }, (c, w, h) => WINTER.fells(c, w, h, { base: 292, amp: 170, n: 5, col: '#4c7488', lite: '#8fb2ba', dark: '#335a6e', haze: '#7fa6b0', snow: '#c4dade', seed: 26, air: 0.4 }));
      S('S1', { par: 0.22, y: -98, vy: 0.5 }, (c, w, h, R, p) => HKL.fjord(c, w, h, R, p));
    } else if (k === 2) {
      S('C0', { par: 0.07, y: -96, vy: 0.2 }, (c, w, h, R, p) => HKL.town(c, w, h, R, p, 0)); S('C1', { par: 0.2, y: -92, vy: 0.42 }, (c, w, h, R, p) => HKL.town(c, w, h, R, p, 1));
    } else if (k === 3) S('S3', { par: 0.12, y: -96, vy: 0.4 }, (c, w, h, R, p) => HKL.sea(c, w, h, R, p));
    else S('H4', { par: 0.3, y: -210, vy: 0.5, h: 330 }, (c, w, h, R, p) => HKL.roof(c, w, h, R, p));
  },

  draw() { if (!G.mst.sk) return; Quill.bare(() => { ctx.save(); ctx.translate(0, hkDown); const o = hkDown; hkDown = 0; try { this.paint(); } finally { hkDown = o; ctx.restore(); } }); },
  // everything on the ice leans with it when the whale lifts one end
  leaning(fn) { const s = hkLean(); ctx.save(); if (s) ctx.transform(1, s, 0, 1, 0, -s * HOCKEY_RINK.cx); fn(); ctx.restore(); },
  // (a mirror image ends where the ice does)
  onIce() { const s = hkLean(), q = hkRing(0); ctx.beginPath(); for (const p of q) ctx.lineTo(p[0], p[1] + s * (p[0] - HOCKEY_RINK.cx)); ctx.clip(); },
  big(k, what, plain) { const b = HKL[{ land: 'LAND', iceAndWall: 'ICE', near: 'NEAR' }[what]], cv = hkBig(k, what); if (cv.wait) { if (plain) plain(); return; } ctx.drawImage(cv, HKL.X, b.y, HKL.W, b.h); },
  paint() {
    const st = G.mst, t = reduceMotion ? 2 : G.clock, k = st.ai, R = HOCKEY_RINK, T = HKL.tones[k], party = st.hop > 0 || (G.match && G.match.phase === 'end') ? 1 : 0; ctx.globalAlpha = 1; if (k === 3) this.whale(st, t);
    this.leaning(() => this.big(k, 'land', () => { ctx.fillStyle = k === 4 ? '#3a2f34' : T.sm; ctx.fillRect(HKL.X, 130, HKL.W, 500); })); this.far(st, k, t, party); if (k === 3) this.waves(t);
    this.leaning(() => this.big(k, 'iceAndWall', () => { ctx.fillStyle = T.i1; ctx.beginPath(); for (const q of hkRing(0)) ctx.lineTo(q[0], q[1]); ctx.fill(); })); Lumen.mark(); this.floor(st, t);
    // everything that stands on the ice, from the back to the front
    const L = []; for (const i of [0, 1]) { L.push([R.cy - 46, () => this.net(st, i, 0)], [R.cy + 54, () => this.net(st, i, 1)]); } for (const b of st.bots) if (b.out < 1) L.push([b.y, () => this.goalie(st, b, t)]); for (const q of st.obs) L.push([q.y, () => this.thing(st, q, t)]); for (const pk of st.pucks) L.push([pk.carrier >= 0 ? pk.y - 0.5 : pk.y, () => this.puck(st, pk, t)]); for (const sk of st.sk) L.push([sk.y, () => this.skater(st, sk, t)]); if (st.seal) L.push([st.seal.y, () => this.sealUp(st, t)]);
    L.sort((a, b) => a[0] - b[0]); for (const q of L) q[1](); this.leaning(() => this.big(k, 'near')); this.front(st, k, t, party);
  },
  // those who watch on the far side, before the boards are drawn: along the bank, or on the benches of a stand
  far(st, k, t, party) {
    const see = st.pucks[0] ? st.pucks[0].x : 480, hop = i => (reduceMotion ? 0 : party ? Math.abs(Math.sin(t * 8 + i * 1.9)) * 8 : Math.max(0, Math.sin(t * 1.3 + i * 2.3) - 0.8) * 14), s = hkLean();
    if (k === 2 || k === 4) {
      const n = k === 4 ? 9 : 4, y0 = k === 4 ? 176 : 150, bays = k === 4 ? [-120, 180, 480, 780] : [180, 480]; for (const x of bays) blitSprite(hkArt('Tier' + n, 304, n * 25 + 20, 2, n * 25 + 10, c => HKL.tiers(c, n), 1.2), x, y0);
      for (let r = n - 1; r >= 0; r--) bays.forEach((x, b) => { const i = (r * 2 + b + (r >> 1)) % 6, w = Math.sin(t * 6.5 - b * 0.9 - r * 0.5), up = party && (reduceMotion || w > -0.2) ? 1 : 0; blitSprite(hkArt('Row' + i + up, 330, 100, 15, 88, c => CUD.people(c, i, up), 1.2), x, y0 - r * 25 - (up && !reduceMotion ? Math.max(0, w) * 6 : 0)); }); if (k === 2) { for (const x of bays) hkPut(hkArt('Rail', 320, 60, 10, 50, c => HKL.rail(c), 1.2), x, y0 + 4); for (const x of [118, 846, 480]) Lumen.lamp(x, 84, 150, '#ffd08a', 0.35); } return;
    }
    const y = [174, 167, 171, 171, 0][k]; HK_FAR.forEach(([x, a], i) => { if (k === 3 && (x < 110 || x > 860)) return; const X = x + (k === 3 && !reduceMotion ? (st.tilt || 0) * 9 * Math.sin(t * 5 + i) : 0), Y = y + (i % 3) - hop(i) + s * (X - 480), up = party || hop(i) > 1 || (k === 3 && Math.abs(st.tilt) > 0.4), f = see < x ? -1 : 1; if (a < 0) WINTER.penguin(X, Y, 1.3, { col: i, pose: up ? 'flap' : 'stand', face: f, rot: s * 2 }); else WINTER.fan(X, Y, 0.92, { kind: a, col: i, up, face: f, rot: s * 2 }); });
    if (k === 0) for (const [x, l] of [[206, 170], [478, 170], [748, 170], [282, 110], [655, 110]]) Lumen.lamp(x, 96, l, '#ffcf88', 0.5); if (k === 1) { for (const x of [115, 268, 409, 571, 690, 733, 895]) Lumen.lamp(x, 170, 110, '#ffc070', 0.6); Lumen.lamp(196, 130, 100, '#ffc070', 0.5); }
  },
  // the old whale under the raised end of the iceberg, and the sea before its cliffs
  whale(st, t) { const w = st.whale; if (!w || !(w.up > 0)) return; const x = 480 + w.side * 300, y = 296 - w.up * 178; hkPut(hkArt('Wh', 380, 200, 190, 124, c => HKD.whale(c), 1.3), x, y, 0, -w.side, 1); if (reduceMotion || w.up < 0.8) return; const u = (t * 0.9) % 1; ctx.globalAlpha = Math.sin(Math.min(1, u * 1.6) * 3.14) * 0.95; if (u < 0.63) hkPut(hkArt('Sp' + (Math.floor(t * 0.9) & 1), 110, 120, 55, 112, c => HKD.spout(c, Math.floor(t * 0.9) & 1), 1.3), x + w.side * 14, y - 104, 0, 1, 0.4 + u); ctx.globalAlpha = 1; },
  waves(t) { for (let i = 0; i < 3; i++) { const cv = GAMES.pic('hkWv' + i, 700, 130, 1.1, (c, w, h) => HKL.wave(c, w, h, i)), y = 548 + i * 26 + Math.sin(t * (0.9 - i * 0.12) + i * 2) * (3 + i); if (cv.wait) { ctx.fillStyle = ['#4f8da2', '#3a7389', '#285a72'][i]; ctx.fillRect(HKL.X, y + 14, HKL.W, 200); continue; } let x = -(((t * (9 + i * 6) * (i & 1 ? -1 : 1)) % 700) + 700) % 700 - 60; for (; x < 1010; x += 700) ctx.drawImage(cv, x, y, 700.6, 130); } },
  // those on this side, from behind; in the hall the first row of the stand
  front(st, k, t, party) {
    const s = hkLean(), one = (x, y, i) => { const up = party && i % 4 ? 1 : 0, h = reduceMotion ? 0 : party ? Math.abs(Math.sin(t * 8 + i * 1.7)) * 9 : Math.max(0, Math.sin(t * 1.4 + i * 2.1)) * 1.6; hkPut(hkArt('Bk' + i % 9 + up, 76, 92, 38, 84, c => HKD.back(c, i % 9, up), 1.6), x, y - h + s * (x - 480), s * 1.4); };
    if (k === 4) for (let i = 0; i < 22; i++) one(-24 + i * 47 + (i * 37) % 13, 570 + (i * 29) % 11, i); else HK_NEAR[k].forEach(([x, y], i) => one(x, y, i + k * 2)); if (k === 0) Lumen.lamp(640, 505, 150, '#ffa04a', 0.7); if (k === 1) Lumen.lamp(520, 470, 130, '#ffa04a', 0.6); if (k === 2) Lumen.lamp(470, 478, 130, '#ffa04a', 0.6);
  },

  // what lies on the ice: tracks, holes, lights, arrows, shadows
  floor(st, t) {
    const R = HOCKEY_RINK, k = st.ai, s = hkLean(); this.leaning(() => {
      ctx.lineCap = 'round'; ctx.lineWidth = 1.5; st.marks.forEach((q, i) => { const a = i / st.marks.length; ctx.strokeStyle = `rgba(250,252,248,${(k === 2 ? 0.5 : 0.85) * a})`; const l = q[3] * 0.06, dx = Math.cos(q[2]) * l, dy = Math.sin(q[2]) * l * HK_SQ, y = hkFlat(q[1]); ctx.beginPath(); for (const d of [-5, 5]) { ctx.moveTo(q[0] - dx + d * Math.sin(q[2]), y - dy + d * 0.5); ctx.lineTo(q[0] + d * Math.sin(q[2]), y + d * 0.5); } ctx.stroke(); });
      for (const h of st.holes) this.hole(h, t);
      if (k === 4) for (let i = 0; i < 4; i++) { const a = i * 1.571 + t * 0.4, x = R.cx + Math.cos(a) * 320, y = R.cy + Math.sin(a * 1.3) * 84; ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.16; ctx.drawImage(softPuff('#ffdca0'), x - 100, y - 46, 200, 92); ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1; Lumen.lamp(x, y, 150, '#ffe0a8', 0.3); }
      // whose net is whose: arrows run over the ice at every start
      const m = G.match, on = m && (m.phase === 'ready' || m.phase === 'count' || (m.phase === 'live' && (st.phase === 'face' || st.t < 1.2))); if (on) for (const sk of st.sk) { const d = sk.id ? -1 : 1, x0 = sk.id ? 330 : 630; for (let i = 0; i < 5; i++) { const u = (t * 0.9 + i / 5) % 1; ctx.globalAlpha = Math.sin(u * 3.14) * 0.9; hkPut(hkArt('Arr' + sk.id, 48, 52, 22, 26, c => HKD.arrow(c, sk.id)), x0 + d * (u * 170 - 10), hkFlat(R.cy), 0, d, 1); } ctx.globalAlpha = 1; }
    });
    for (const sk of st.sk) if (!(sk.wet > 0)) { const [x, y] = hockeyFx(sk), a = sk.a, z = 1 - Math.min(0.5, sk.z / 160); ctx.fillStyle = 'rgba(28,40,62,0.32)'; ctx.beginPath(); ctx.ellipse(x - 5, y + 2, 25 * z, 11 * z, 0, 0, 6.3); ctx.fill(); hkPut(hkArt('Ring' + sk.id, 70, 46, 35, 23, c => HKD.ring(c, sk.id)), x, y); ctx.save(); ctx.translate(x, y); ctx.scale(1, HK_SQ); ctx.rotate(a); blitSprite(hkArt('Aim' + sk.id, 30, 26, 12, 13, c => HKD.aim(c, sk.id), 2), 35, 0); ctx.restore(); }
  },
  hole(h, t) {
    const x = h.x, y = hkFlat(h.y), i = h.s & 3, k = h.r / 60;
    if (h.st === 'crack' || h.st === 'open') { const u = h.st === 'open' ? 1 : Math.min(1, h.t / 1.1); hkPut(hkArt('Star' + i, 170, 110, 85, 55, c => HKD.star(c, i), 1.6), x, y, 0, (0.35 + 0.65 * u) * k * 2); }
    if (h.st === 'crack') { ctx.globalAlpha = 0.6 + 0.4 * Math.sin(h.t * 16); hkPut(hkArt('Warn', 90, 62, 45, 31, c => HKD.warn(c)), x, y, 0, h.r / 34); ctx.globalAlpha = 1; return; }
    if (h.st === 'open') { const z = Math.min(1, h.t * 5); hkPut(artSprite('cuHol' + i, 230, 170, 115, 80, c => CUD.hole(c, i), 1.6), x, y, 0, k * 0.97 * z); ctx.lineWidth = 1.2; for (let j = 0; j < 2; j++) { const u = (t * 0.4 + j / 2) % 1; ctx.strokeStyle = `rgba(186,224,228,${0.5 * (1 - u)})`; ctx.beginPath(); ctx.ellipse(x + 3, y + 4, h.r * 0.6 * u + 3, h.r * 0.34 * u + 2, 0, 0.4, 5.6); ctx.stroke(); } }
    else { ctx.globalAlpha = 1 - h.t / 0.9; hkPut(hkArt('Skin', 90, 62, 45, 31, c => HKD.skin(c)), x, y, 0, h.r / 34); ctx.globalAlpha = 1; }
  },

  net(st, k, part) {
    const R = HOCKEY_RINK, x = R.gl[k], q = st.shake[k] > 0 && !reduceMotion ? Math.sin(st.shake[k] * 60) * st.shake[k] * 7 : 0, y = hkY(R.cy, x), f = st.goalFx, on = f && f.net === k && Math.sin(f.t * 22) > -0.2 ? 1 : 0; hkPut(hkArt('Net' + k + part, 100, 160, 50, 110, c => HKD.net(c, k, part), 2), x + q, y); if (part) return;
    const lx = x + q + (k ? 18.4 : -18.4), ly = y - 97; hkPut(hkArt('Lamp' + on, 56, 60, 28, 42, c => HKD.lamp(c, on), 2), lx, ly); Lumen.lamp(lx, ly - 8, on ? 260 : 60, on ? '#ff6a4a' : '#ffb0a0', on ? 1.1 : 0.2);
  },
  goalie(st, b, t) {
    const dir = b.id ? -1 : 1, kind = st.arena.bot, save = b.happy > 0 || b.clear > 0 ? 1 : 0, gold = st.gold[b.id] ? 1 : 0, sc = 1.12 * (gold ? 1.22 : 1), [bx, by] = hockeyFx(b), o = b.out, x = bx - dir * o * 90, y = by + (o ? Math.sin(o * 3.1) * -14 : 0), sp = hkArt('Bot' + kind + save + b.id + gold, 130, 108, 65, 88, c => HKD.goalie(c, kind, save, b.id, gold), 2);
    ctx.save(); ctx.globalAlpha = 1 - o * o; ctx.fillStyle = 'rgba(28,40,62,0.32)'; ctx.beginPath(); ctx.ellipse(x - 4, y + 2, 27 * sc, 9 * sc, 0, 0, 6.3); ctx.fill(); ctx.translate(x, y + 3); if (b.dizzy > 0) ctx.scale(Math.cos(b.dizzy * 22), 1); else ctx.rotate(clamp(b.vy * 0.0009, -0.16, 0.16)); ctx.scale(dir * sc, sc * (save ? 1.05 : 1 + Math.sin(t * 5 + b.id) * 0.015)); blitSprite(sp, 0, 0); ctx.restore();
    if (b.dizzy > 0) for (let i = 0; i < 4; i++) { const a = t * 7 + i * 1.571; hkPut(hkArt('Dz', 20, 20, 10, 10, c => GPen.star5(c, 0, 0, 7, '#e2b04a'), 2), x + Math.cos(a) * 26, y - 82 + Math.sin(a) * 7, a); }
  },
  thing(st, q, t) {
    const [x, y] = hockeyFx(q);
    if (q.k === 'bump') { const k = q.hot > 0 ? 1 + q.hot * 0.6 : 1 + Math.sin(t * 3 + q.i) * 0.008; hkPut(hkArt('Bum' + q.i, 90, 90, 45, 58, c => HKD.bumper(c, ['#c0506e', '#3f8aa8', '#cf9430', '#5a9a68'][q.i]), 1.8), x, y, 0, k * 0.86); if (q.hot > 0) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = Math.min(1, q.hot * 2); ctx.drawImage(softPuff('#ffd9a0'), x - 56, y - 78, 112, 100); ctx.restore(); } Lumen.lamp(x, y - 22, 110 + (q.hot || 0) * 200, ['#ff9ab0', '#8fd8f0', '#ffd080', '#a8e0a8'][q.i], 0.6 + (q.hot || 0)); return; }
    const hop = Math.abs(Math.sin(t * 9 + q.i)) * 3, r = q.spin > 0 ? q.spin * 14 : Math.sin(t * 9 + q.i) * 0.13; ctx.fillStyle = 'rgba(28,40,62,0.28)'; ctx.beginPath(); ctx.ellipse(x - 2, y + 1, 12, 5, 0, 0, 6.3); ctx.fill(); if (!q.i) { WINTER.penguin(x, y - hop, 1.6, { col: 1, pose: q.spin > 0 ? 'flap' : 'stand', face: 1, rot: q.spin > 0 ? 0 : r * 0.5 }); return; } ctx.save(); ctx.translate(x, y - hop - 12); ctx.rotate(r); ctx.scale(1.12, 1.12); blitSprite(hkArt('Chk' + q.i, 40, 44, 20, 36, c => HKD.chick(c, q.i), 2.2), 0, 11); ctx.restore();
  },
  sealUp(st, t) { const q = st.seal, u = q.t / 1.3, y = hkY(q.y, q.x) + 6, up = Math.sin(Math.min(1, u * 1.15) * 3.14) * 50; ctx.save(); ctx.beginPath(); ctx.rect(q.x - 60, y - 120, 120, 122); ctx.clip(); hkPut(hkArt('Seal', 84, 64, 42, 56, c => HKD.seal(c), 2), q.x, y + 52 - up, 0, q.face, 1); ctx.restore(); ctx.strokeStyle = 'rgba(214,236,238,0.8)'; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.ellipse(q.x, y, 25, 8, 0, 0, 6.3); ctx.stroke(); void t; },
  puck(st, pk, t) {
    if (pk.sunk > 0) return; let [x, y] = hockeyFx(pk); if (pk.drop > 0) { ctx.fillStyle = `rgba(28,40,62,${0.4 * (1 - pk.drop)})`; ctx.beginPath(); ctx.ellipse(x, y, 13, 7, 0, 0, 6.3); ctx.fill(); y -= pk.drop * pk.drop * 260; }
    if (pk.trail.length > 1) { ctx.lineCap = 'round'; for (let i = 1; i < pk.trail.length; i++) { const a = pk.trail[i - 1], b = pk.trail[i], u = i / pk.trail.length; ctx.strokeStyle = b[3] ? `rgba(236,${90 + 110 * u | 0},58,${u * 0.8})` : `rgba(250,252,248,${u * 0.6})`; ctx.lineWidth = (b[3] ? 16 : 8) * u; ctx.beginPath(); ctx.moveTo(a[0], hkY(a[1], a[0]) - 3); ctx.lineTo(b[0], hkY(b[1], b[0]) - 3); ctx.stroke(); } }
    if (pk.fire) { const a = Math.atan2(pk.vy * HK_SQ, pk.vx), f = Math.floor(t * 14) % 3; hkPut(hkArt('Fire' + f, 100, 60, 74, 30, c => HKD.fire(c, f)), x, y - 3, a); Lumen.lamp(x, y, 170, '#ff9a3a', 1.1); }
    ctx.fillStyle = 'rgba(28,40,62,0.32)'; ctx.beginPath(); ctx.ellipse(x - 2, y + 5, 12, 6, 0, 0, 6.3); ctx.fill(); blitSprite(hkArt('Puck', 32, 30, 16, 15, c => HKD.puck(c), 2.4), x, y - 1);
    if (pk.carrier < 0 && !pk.drop && st.live && st.phase === 'play' && !pk.trail.length) { ctx.strokeStyle = `rgba(255,252,240,${0.4 + 0.3 * Math.sin(t * 7)})`; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.ellipse(x, y + 1, 19 + 2 * Math.sin(t * 7), 11.4, 0, 0, 6.3); ctx.stroke(); }
  },
  skater(st, sk, t) {
    const S = 1.62, id = sk.id, [x, y0] = hockeyFx(sk), cs = Math.cos(sk.a), face = cs < -0.05 ? -1 : cs > 0.05 ? 1 : (id ? -1 : 1);
    if (sk.wet > 0) { if (sk.wet > 0.62) return; ctx.save(); ctx.beginPath(); ctx.rect(x - 70, y0 - 120, 140, 123); ctx.clip(); GAMES.hero(id, x + Math.sin(t * 34) * 1.6, y0 + 22, { s: S, shade: false, face, mood: 'scared', hands: [[-16, -20 + Math.sin(t * 22) * 5], [16, -20 - Math.sin(t * 22) * 5]] }); ctx.restore(); ctx.strokeStyle = 'rgba(214,236,238,0.85)'; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.ellipse(x, y0 + 3, 24, 9, 0, 0, 6.3); ctx.stroke(); return; }
    const win = G.match && G.match.phase === 'end' && G.match.end && G.match.end.winner === id, lost = G.match && G.match.phase === 'end' && G.match.end && G.match.end.winner === 1 - id, cheer = sk.cheer > 0 || win, y = y0 - sk.z - (cheer && !reduceMotion ? Math.abs(Math.sin(t * 8)) * 12 : 0);
    const glide = Math.sin(sk.stride * 0.9), lean = clamp(sk.vx * 0.0011, -0.3, 0.3) + (sk.push ? glide * 0.06 : 0), rot = sk.z > 0 ? sk.spin * (1 - sk.z / 70) * 0.5 : sk.wob > 0 ? Math.sin(t * 24) * 0.2 : lean, o = { s: S, face, rot, shade: false, stun: sk.wob > 0 && sk.z > 0, vx: sk.push ? face * 120 * (0.6 + 0.4 * glide) : 0, sx: 1 + sk.sq * 0.12, sy: 1 - sk.sq * 0.14, mood: cheer ? 'joy' : lost ? 'sad' : sk.wob > 0 ? 'scared' : sk.ice > 0 ? 'scared' : sk.charge > 0.2 || sk.pokeT > 0 ? 'fierce' : sk.puck >= 0 ? 'grit' : null, gaze: null };
    // the mirror image in the ice
    if (!sk.z && !reduceMotion) { ctx.save(); this.onIce(); ctx.globalAlpha = st.ai === 0 ? 0.1 : 0.15; ctx.translate(x, y0 + 5); ctx.scale(1, -0.55); GAMES.hero(id, 0, 0, Object.assign({}, o, { rot: -rot })); ctx.restore(); }
    // the stick: at the puck, back for a slapshot, up for a cheer
    const bl = hockeyBlade(sk), c = Math.min(1, Math.max(0, sk.charge) / 0.9); let bx = bl.x, by = hkY(bl.y, bl.x) - sk.z; if (sk.charge > 0.12) { const e = Math.min(1, (sk.charge - 0.12) * 5) * (0.55 + 0.45 * c); bx = x + (bl.x - x) * (1 - e) - Math.cos(sk.a) * 40 * e; by = by + (y - 40 - by) * e; if (sk.charge > 0.8) { bx += Math.sin(t * 60) * 1.6; } } else if (sk.swing > 0) { const e = Math.sin(sk.swing * 3.14); bx += Math.cos(sk.a) * 18 * e; by += Math.sin(sk.a) * 10 * e - 24 * e; } if (cheer) { bx = x + face * 26; by = y - 78; } else if (sk.wob > 0) { bx = x + Math.sin(t * 15) * 34; by = y - 34 + Math.cos(t * 15) * 26; }
    const hx = x + face * 10 + rot * 16, hy = y - 15, dx = bx - hx, dy = by - hy, l = Math.hypot(dx, dy) || 1, top = [hx - dx / l * 11, hy - dy / l * 11], up = by < y - 12, h1 = [(hx - x) / S, (hy - y) / S], h2 = [(hx + dx * 0.42 - x) / S, (hy + dy * 0.42 - y) / S]; o.hands = face > 0 ? [h1, h2] : [h2, h1]; if (cheer) o.hands = [[-14, -34], [14, -36]];
    const gold = sk.lucky ? 1 : 0, stick = () => { const a = Math.atan2(by - top[1], bx - top[0]), len = Math.hypot(bx - top[0], by - top[1]), w = cs < 0 ? -1 : 1; ctx.save(); ctx.translate(top[0], top[1]); ctx.rotate(a); ctx.scale(Math.max(0.3, len / 60), 1); blitSprite(hkArt('Stk' + id + gold, 74, 14, 6, 7, c => HKD.stick(c, id, gold), 2.2), 0, 0); ctx.restore(); hkPut(hkArt('Bld' + gold, 34, 20, 9, 11, c => HKD.blade(c, gold), 2.2), bx, by - 2, up ? a * 0.5 * w : Math.sin(sk.a) * 0.34 * w, w * Math.max(0.55, Math.abs(cs)), 1); };
    const back = up || Math.sin(sk.a) < -0.2; if (back) stick(); if (!sk.z) hkPut(hkArt('Skt', 44, 14, 22, 8, c => HKD.skates(c), 2.2), x, y0 + 1, 0, face, 1); GAMES.hero(id, x, y, o); if (!back) stick();
    if (sk.ice > 0) { ctx.globalAlpha = Math.min(1, sk.ice); hkPut(hkArt('Cap', 44, 40, 22, 24, c => HKD.frozen(c), 2), x, y - 60, rot + Math.sin(t * 30) * 0.05); ctx.globalAlpha = 1; }
    if (sk.charge > 0.12 && st.live) { HUD.meter(x, y - 88, 46, c, c >= (hockeyP().fireK || 0.7) ? '#e0702e' : C.gold); if (c >= 0.72) Lumen.lamp(bx, by, 90, '#ff9a3a', 0.7); }
    if (gold && Math.random() < 0.05 && st.live) FX.glint(bx, by + 300, '#ffe9a0', 7);
  },
  drawTop() { const st = G.mst; if (!st.sk) return; Quill.bare(() => { ctx.save(); GAMES.front(); const k = st.ai; if (k === 0) WINTER.snow(G.clock, 46, 0.55, 20); else if (k === 1) WINTER.snow(G.clock, 60, 0.5, 30); else if (k === 2) WINTER.snow(G.clock, 80, 0.6, -30); else if (k === 3) WINTER.snow(G.clock, 24, 0.4, 70); ctx.restore(); }); },
  hud() {
    const st = G.mst, m = G.match; if (!st.sk || !m) return; const big = hudBig(), P = hockeyP(), cy = big ? 58 : 47, ch = big ? 34 : 26, cw = big ? 90 : 70, r = big ? 8 : 6, gap = r * 2 + 4;
    for (const k of [0, 1]) { // goals: one puck each, on either side of the clock
      const pw = 14 + P.goals * gap + (big ? 30 : 24), x0 = k ? W / 2 + cw / 2 + 4 : W / 2 - cw / 2 - 4 - pw, y = cy + ch / 2; pill(x0, cy, pw, ch); if (st.gold[k]) { ctx.strokeStyle = C.gold; ctx.lineWidth = 1.6; rr(x0 + 3, cy + 3, pw - 6, ch - 6, 5); ctx.stroke(); } text(String(st.goals[k]), k ? x0 + (big ? 20 : 16) : x0 + pw - (big ? 20 : 16), y + 1.5, big ? 26 : 21, PCOL[k], 'center');
      for (let i = 0; i < P.goals; i++) { const x = k ? x0 + (big ? 40 : 33) + i * gap : x0 + pw - (big ? 40 : 33) - i * gap; if (i < st.goals[k]) { ctx.fillStyle = PCOL[k]; circle(x, y, r); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.beginPath(); ctx.ellipse(x, y - r * 0.35, r * 0.6, r * 0.3, 0, 0, 6.3); ctx.fill(); } else { ctx.strokeStyle = 'rgba(255,255,255,0.4)'; ctx.lineWidth = 1.6; circle(x, y, r - 1); ctx.stroke(); } }
    }
    const at = sk => { const o = st.sk[1 - sk.id], d = Math.abs(o.x - sk.x) < 130 ? (sk.x < o.x || (sk.x === o.x && !sk.id) ? -46 : 46) : 0; return { at: [sk.x + d, hkY(sk.y, sk.x) - 58] }; };
    if (m.phase === 'live' && st.phase === 'play' && m.round <= 2) for (const sk of st.sk) { if (sk.wet > 0) continue; if (sk.puck >= 0 && sk.charge < 0 && st.t - (st.popT || -9) > 0.9 && st.stat.shots[sk.id] + st.stat.slaps[sk.id] < 2) HUD.prompt(sk.id, 'act', 'Hold: slapshot', at(sk)); else if (sk.puck < 0 && st.sk[1 - sk.id].puck >= 0 && !st.stat.steals[sk.id] && Math.hypot(st.sk[0].x - st.sk[1].x, st.sk[0].y - st.sk[1].y) < 95) HUD.prompt(sk.id, 'act', 'Steal!', at(sk)); }
  },
});

Sfx.extra.hockeyShot = function (p) { this.tone(1300 * p, 0.04, 'square', 0.04, 500 * p); this.tone(260, 0.08, 'triangle', 0.06, 140); };
Sfx.extra.hockeySlap = function (p) { this.tone(1600 * p, 0.05, 'square', 0.05, 400 * p); this.tone(180, 0.16, 'triangle', 0.09, 80); this.tone(2400, 0.08, 'sawtooth', 0.015, 900, 0.02); };
Sfx.extra.hockeyPoke = function (p) { this.tone(420 * p, 0.07, 'sawtooth', 0.02, 760 * p); };
Sfx.extra.hockeySteal = function (p) { this.tone(660 * p, 0.06, 'triangle', 0.05, 990 * p); this.tone(990 * p, 0.08, 'triangle', 0.04, null, 0.05); };
Sfx.extra.hockeyGrab = function (p) { this.tone(900 * p, 0.03, 'triangle', 0.025); };
Sfx.extra.hockeyBump = function () { this.tone(170, 0.18, 'sine', 0.08, 520); };
Sfx.extra.hockeyBigBump = function () { this.tone(130, 0.26, 'sine', 0.1, 600); this.tone(700, 0.06, 'square', 0.03, 300); };
Sfx.extra.hockeyBoard = function () { this.tone(120, 0.08, 'triangle', 0.06, 80); this.tone(400, 0.03, 'square', 0.015); };
Sfx.extra.hockeyBoing = function () { this.tone(200, 0.22, 'sine', 0.07, 640); };
Sfx.extra.hockeyPost = function () { this.tone(1250, 0.08, 'square', 0.035); this.tone(1870, 0.14, 'triangle', 0.035, null, 0.03); };
Sfx.extra.hockeyThud = function () { this.tone(160, 0.06, 'triangle', 0.05, 110); };
Sfx.extra.hockeySave = function () { this.tone(520, 0.06, 'square', 0.035); this.tone(780, 0.06, 'square', 0.035, null, 0.07); this.tone(1040, 0.1, 'triangle', 0.035, null, 0.14); };
Sfx.extra.hockeyClear = function () { this.tone(600, 0.05, 'square', 0.03, 400); };
Sfx.extra.hockeyHorn = function () { this.tone(196, 0.9, 'sawtooth', 0.05); this.tone(247, 0.9, 'sawtooth', 0.04); this.tone(294, 0.9, 'sawtooth', 0.035); };
Sfx.extra.hockeyCheer = function () { this.tone(660, 0.1, 'triangle', 0.03, 880, 0.3); this.tone(784, 0.1, 'triangle', 0.03, 1046, 0.4); this.tone(988, 0.14, 'triangle', 0.025, 1318, 0.5); };
Sfx.extra.hockeyWhistle = function () { this.tone(2100, 0.12, 'triangle', 0.035, 2300); this.tone(2100, 0.2, 'triangle', 0.035, 2350, 0.14); };
Sfx.extra.hockeyDrop = function () { this.tone(2200, 0.15, 'triangle', 0.035, 2400); this.tone(320, 0.06, 'triangle', 0.05, 200, 0.12); };
Sfx.extra.hockeyBell = function () { [880, 660, 880, 660].forEach((f, i) => this.tone(f, 0.16, 'triangle', 0.05, null, i * 0.16)); };
Sfx.extra.hockeyOof = function () { this.tone(220, 0.12, 'triangle', 0.06, 150); };
Sfx.extra.hockeyGold = function (p) { this.tone(784 * p, 0.1, 'triangle', 0.05); this.tone(1046 * p, 0.12, 'triangle', 0.045, null, 0.08); this.tone(1318 * p, 0.16, 'triangle', 0.04, null, 0.16); };
Sfx.extra.hockeyPeep = function () { this.tone(1900, 0.05, 'triangle', 0.035, 2500); this.tone(2100, 0.06, 'triangle', 0.03, 2800, 0.09); };
Sfx.extra.hockeyCrack = function () { this.noise(0.1, { f: 3200, to: 1800, vol: 0.07 }); this.tone(900, 0.05, 'square', 0.03, 240); this.noise(0.14, { f: 2200, to: 900, vol: 0.05, delay: 0.12 }); };
Sfx.extra.hockeyPlop = function () { this.tone(520, 0.12, 'sine', 0.07, 160); this.noise(0.16, { f: 900, to: 400, vol: 0.05 }); };
Sfx.extra.hockeySplash = function () { this.noise(0.45, { f: 1500, to: 380, vol: 0.1 }); this.tone(420, 0.3, 'sine', 0.07, 110); };
Sfx.extra.hockeySeal = function () { this.tone(330, 0.12, 'sawtooth', 0.035, 420); this.tone(300, 0.16, 'sawtooth', 0.035, 380, 0.17); };
Sfx.extra.hockeyWhale = function () { this.tone(110, 1.1, 'sine', 0.09, 240); this.tone(220, 0.9, 'triangle', 0.03, 330, 0.1); this.noise(0.8, { f: 800, to: 300, vol: 0.06, delay: 0.2 }); };
/* ===== end of 12-4 Ice Hockey ===== */

Object.assign(LEVELS.find(l => l.name === 'Ice Hockey'), {
  recordName: 'Ice Hockey 2', big: true, noTiles: true, tagLift: 54, cam: { zoom: 1.3, min: 0.6, leash: false }, map: GAMES.field(32, 40), match: { bestOf: 5, roundTime: 45 }, act: { label: 'shoot' },
  legend: { pip: '<kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> skate <kbd>F</kbd> shoot or poke', bo: '<kbd>↑</kbd><kbd>←</kbd><kbd>↓</kbd><kbd>→</kbd> skate <kbd>/</kbd> shoot or poke', pad: 'stick: skate, <span data-glyph="a"></span> or' },
  tip: 'Five rinks, from the village pond to the grand final. Put the puck in the other net!',
  howTo: ['A full slapshot catches fire and spins the goalie round.', 'Bump into the puck carrier to knock it loose.'],
});
