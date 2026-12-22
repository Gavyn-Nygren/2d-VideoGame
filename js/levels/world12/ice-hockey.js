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
     you climb out with ice on your head, a seal throws the puck back. 3 Rooftop: neon bumpers. 4 Iceberg: a whale lifts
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
  { key: 'roof', name: 'Rooftop Rink', hint: 'Neon bumpers! Bank your shots off them.', cr: 60, bot: 'robot', P: { bumpers: 1, puckE: 0.95, boardE: 0.6 } },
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
const hockeyPop = (st, x, y, str, col, size) => { if (!st.live) return; FX.word(str, clamp(x, 90, W - 90), hkY(y, x) - 34, col, size || 19); };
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
      if (d < min && Math.abs(dx) < min - d) { sk.x = gl; if (sk.vx * dir > 0) sk.vx = 0; } // (came round the back of the net: held at the line)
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
// a bumper throws whatever touched it straight out, at v at least
function hockeyKick(o, q, v) { const dx = o.x - q.x, dy = o.y - q.y, d = Math.hypot(dx, dy) || 1, out = (o.vx * dx + o.vy * dy) / d; if (out < v) { o.vx += (v - out) * dx / d; o.vy += (v - out) * dy / d; } }
function hockeyTouch(st, q, v) {
  if (!st.live || q.hot > 0.25) return; q.hot = 0.35; const [x, y] = hockeyFx(q, 16);
  if (q.k === 'bump') { Sfx.play('hockeyBoing'); FX.ring(x, y + 8, 60, q.col, 5, 0.35); FX.sparks(x, y, 9, q.col); Lumen.flash(q.col, 0.12); }
  else { q.spin = 0.9; Sfx.play('hockeyPeep'); FX.word('Peep!', x, y - 22, '#fff2b0', 15); FX.smoke(x, y, 4, 'rgba(255,255,255,0.8)', 6); }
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
  FX.hit(x, y, { k: big ? 0.95 : 0.55, col: '#dff4ff' }); FX.shards(x, y + 18, big ? 16 : 8, ['#ffffff', '#bfe4ff'], 230); hockeyPop(st, (A.x + B.x) / 2, (A.y + B.y) / 2 - 30, dropped ? 'BUMP!' : 'BOING!', dropped ? C.gold : '#ffffff', 22);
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
      for (const sy of [-1, 1]) if (hockeyPushCircle(pk, pk.r, gl, R.cy + sy * P.mouth, P.post, 0.7) > 120 && st.live) { const y = R.cy + sy * P.mouth, [fx, fy] = hockeyFx({ x: gl, y }, 14); Sfx.play('hockeyPost'); FX.hit(fx, fy, { k: 0.45, col: '#ffe9b0' }); hockeyPop(st, gl, y - 20, 'CLANG!', '#ffffff'); st.shake[k] = 0.4; }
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
        else { b.happy = 0.8; Sfx.play('hockeySave'); FX.hit(x, y, { k: 0.5, col: '#bfe8ff' }); hockeyPop(st, b.x, b.y - 40, 'SAVE!', '#7fe0ff', 22); }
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
  setup(st) { GAMES.hide(); st.stat = { goals: [0, 0], shots: [0, 0], steals: [0, 0], saves: [0, 0], slaps: [0, 0], baths: [0, 0], hardest: [0, 0], bumps: 0 }; st.t = 0; st.over = this.testOver || null; },
  resetRound(n, info) {
    const st = G.mst, m = G.match, k = Math.min(n, 5) - 1; GAMES.hide(); st.arena = HOCKEY_ARENAS[this.testArena === undefined ? k : this.testArena]; st.ai = HOCKEY_ARENAS.indexOf(st.arena); HOCKEY_RINK.cr = st.arena.cr; st.P = Object.assign({}, HOCKEY, st.arena.P, st.over || {}); const P = st.P;
    Object.assign(st, { goals: [0, 0], ot: false, otOn: false, phase: 'play', phaseT: 0, goalFx: null, t: 0, T: 0, live: false, marks: [], obs: [], holes: [], tilt: 0, tiltT: 0, whale: null, seal: null, shake: [0, 0], jolt: [0, 0], hop: 0, hopSide: -1, lineT: 5, lineN: n & 1, holeT: 1.6, holeN: n * 40, seed: n + (info && info.replay ? 7 : 0), partyT: P.party, dropN: 0, cele: false });
    // the whale's first lift helps whoever is behind
    const lead = m.wins[0] - m.wins[1]; st.tiltFirst = lead > 0 ? -1 : lead < 0 ? 1 : n & 1 ? -1 : 1;
    if (P.bumpers) st.obs = [[330, 200], [630, 424], [330, 424], [630, 200]].map(([x, y], i) => ({ k: 'bump', i, x, y, r: 22, vx: 0, vy: 0, kick: true, col: ['#ff5fa8', '#3fe0ff', '#ffd23f', '#6fff9a'][i] }));
    st.sk = [0, 1].map(hockeyMakeSkater); st.bots = [0, 1].map(hockeyMakeBot);
    st.gold = [0, 1].map(i => (i ? lead : -lead) >= P.goldMin); for (const i of [0, 1]) { st.sk[i].lucky = st.gold[i]; st.bots[i].r = st.gold[i] ? P.gloveR : P.botR; } st.goldSaid = false; hockeyFaceoff(st, true); Lumen.look(this.looks[st.ai]); this.cam(st, Infinity);
  },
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
// one per rink: sky, far hills, snow (lit, shaded), ice (lit, deep), the walls
const HK_PAL = [
  { sky: [[0, '#3b3f94'], [0.35, '#9a62ac'], [0.62, '#f2908e'], [1, '#ffd9a0']], far: '#8f74b4', cap: '#ffdcd2', sn: '#f4ebf8', sh: '#a8a4da', ic: '#d3e8f8', de: '#7fb0e2' },
  { sky: [[0, '#040b2a'], [0.5, '#0f3464'], [1, '#3c90a4']], far: '#1f5478', cap: '#bfeaf4', sn: '#c2e2f4', sh: '#5a94c0', ic: '#d2f4fb', de: '#3f93c6' },
  { sky: [[0, '#0b0d33'], [0.45, '#2a2464'], [0.8, '#7a3f7c'], [1, '#d8707a']], far: '#2c2c60', cap: '#5a5a98', sn: '#6d7bb0', sh: '#343a6e', ic: '#5c80c4', de: '#2b3f8c' },
  { sky: [[0, '#28517e'], [0.4, '#6f9cba'], [0.72, '#f4c79a'], [1, '#ffe6b8']], far: '#6f98b8', cap: '#f6fbff', sn: '#eef9ff', sh: '#8fc4e2', ic: '#c6eefa', de: '#5fb4dc' },
  { sky: [[0, '#080a26'], [1, '#1c2358']], far: '#1a2152', cap: '#4a5aa0', sn: '#39427c', sh: '#20264f', ic: '#e8f3fd', de: '#a6cdf0' },
];
const HK_BOX = { x: -370, y: -130, w: 1700, h: 830 }; // what the big paintings of a rink cover
const hkArt = (key, w, h, paint, k) => GAMES.art('hk' + key, w, h, paint, k || 2);
// the edge of the rink as points [x, y laid back, along the wall], `out` px outside the boards
function hkRing(out) {
  const R = HOCKEY_RINK, r = R.cr + out, L = [], put = (x, y) => { const q = L[L.length - 1], l = q ? q[2] + Math.hypot(x - q[3], y - q[4]) : 0; L.push([x, hkFlat(y), l, x, y]); };
  const side = (x0, y0, x1, y1) => { const n = Math.max(1, Math.round(Math.hypot(x1 - x0, y1 - y0) / 22)); for (let i = 0; i < n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n); }, arc = (cx, cy, a) => { for (let i = 0; i < 14; i++) put(cx + Math.cos(a + i * 0.1122) * r, cy + Math.sin(a + i * 0.1122) * r); }, c = R.cr;
  side(R.x0 + c, R.y0 - out, R.x1 - c, R.y0 - out); arc(R.x1 - c, R.y0 + c, -1.5708); side(R.x1 + out, R.y0 + c, R.x1 + out, R.y1 - c); arc(R.x1 - c, R.y1 - c, 0); side(R.x1 - c, R.y1 + out, R.x0 + c, R.y1 + out); arc(R.x0 + c, R.y1 - c, 1.5708); side(R.x0 - out, R.y1 - c, R.x0 - out, R.y0 + c); arc(R.x0 + c, R.y0 + c, 3.1416); put(L[0][3], L[0][4]); return L;
}
const hkFlat = y => HOCKEY_RINK.cy + (y - HOCKEY_RINK.cy) * HK_SQ;
const hkPath = (c, out) => { c.beginPath(); for (const q of hkRing(out)) c.lineTo(q[0], q[1]); c.closePath(); };

const HKart = {
  // ----- the sheet of ice, with what is painted on it
  ice(c, k) {
    const P = HK_PAL[k], R = HOCKEY_RINK, y0 = hkFlat(R.y0), y1 = hkFlat(R.y1); c.save(); hkPath(c, 0); const g = c.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, P.ic); g.addColorStop(0.45, Brush.mix(P.ic, P.de, 0.18)); g.addColorStop(1, Brush.mix(P.ic, P.de, 0.72)); c.fillStyle = g; c.fill(); c.clip();
    const s = c.createRadialGradient(480, y0 + 30, 10, 480, y0 + 60, 420); s.addColorStop(0, k === 2 ? 'rgba(190,210,255,0.34)' : 'rgba(255,255,255,0.6)'); s.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = s; c.fillRect(0, y0, 960, y1 - y0);
    c.save(); c.translate(0, hkFlat(0)); c.scale(1, HK_SQ); this.lines(c, k); c.restore();
    c.save(); c.translate(0, y0 - 10); WINTER.ice(c, 960, 280, Brush.rng(k + 5), (x, h, fn) => fn(x), { cracks: k === 1 ? 16 : k === 4 ? 0 : k === 2 ? 2 : 7 }); c.restore();
    // long soft gleams across, and the shadow of the far wall
    c.save(); c.globalAlpha = k === 2 ? 0.1 : 0.2; c.fillStyle = '#ffffff'; for (const [x, w] of [[140, 60], [226, 18], [520, 90], [640, 24], [820, 44]]) { c.beginPath(); c.moveTo(x, y0); c.lineTo(x + w, y0); c.lineTo(x + w - 130, y1); c.lineTo(x - 130, y1); c.fill(); } c.restore();
    c.lineJoin = 'round'; for (const [w, a] of [[34, 0.1], [20, 0.12], [9, 0.18]]) { hkPath(c, 0); c.strokeStyle = `rgba(20,40,110,${a})`; c.lineWidth = w; c.stroke(); } c.restore();
  },
  // lines, circles and creases, in flat rink numbers. The crease has the colour of whoever guards it
  lines(c, k) {
    const R = HOCKEY_RINK, neon = k === 2, soft = k === 0 || k === 1 || k === 3, red = neon ? '#ff5fa8' : k === 0 ? '#d8606a' : '#dc4a5a', blue = neon ? '#3fe0ff' : '#3f7fd8', a = soft ? 0.5 : 0.95; c.save(); c.lineCap = 'round';
    for (const i of [0, 1]) { const gl = R.gl[i], dir = i ? -1 : 1; c.globalAlpha = 1; c.fillStyle = rgbaOf(PCOL[i], neon ? 0.42 : 0.36); c.beginPath(); c.arc(gl, R.cy, HOCKEY.crease, i ? 1.5708 : -1.5708, i ? 4.7124 : 1.5708); c.closePath(); c.fill(); c.strokeStyle = PCOL[i]; c.lineWidth = 4; c.stroke(); c.globalAlpha = a; c.strokeStyle = red; c.lineWidth = 4; c.beginPath(); c.moveTo(gl, 0); c.lineTo(gl, 640); c.stroke(); }
    c.globalAlpha = a; const line = (x, w, col) => { if (neon) { c.fillStyle = Brush.a(col, 0.25); c.fillRect(x - w * 1.6, 0, w * 3.2, 640); } c.fillStyle = col; c.fillRect(x - w / 2, 0, w, 640); }; line(330, 9, blue); line(630, 9, blue); line(R.cx, 9, red); if (!neon) { c.fillStyle = 'rgba(255,255,255,0.8)'; for (let y = 118; y < 520; y += 22) c.fillRect(R.cx - 2, y, 4, 10); }
    const ring = (x, y, r, col, w) => { if (neon) { c.strokeStyle = Brush.a(col, 0.25); c.lineWidth = w * 3; c.beginPath(); c.arc(x, y, r, 0, 6.3); c.stroke(); } c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.arc(x, y, r, 0, 6.3); c.stroke(); };
    if (k !== 1) for (const x of [216, 744]) for (const y of [206, 418]) { ring(x, y, 42, red, 3.4); c.fillStyle = red; c.beginPath(); c.arc(x, y, 6, 0, 6.3); c.fill(); for (const d of [-1, 1]) { c.fillRect(x - 10, y + d * 42 - (d < 0 ? 9 : 0), 2.6, 9); c.fillRect(x + 8, y + d * 42 - (d < 0 ? 9 : 0), 2.6, 9); } }
    // the middle: every rink has its own sign
    c.globalAlpha = soft ? 0.75 : 1; c.fillStyle = neon ? 'rgba(20,20,70,0.6)' : 'rgba(255,255,255,0.5)'; c.beginPath(); c.arc(R.cx, R.cy, 62, 0, 6.3); c.fill(); ring(R.cx, R.cy, 62, blue, 4.4); c.translate(R.cx, R.cy);
    if (k === 0) { c.strokeStyle = '#4f86d8'; c.lineWidth = 5; for (let i = 0; i < 6; i++) { c.save(); c.rotate(i * 1.0472); c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -48); c.moveTo(-12, -40); c.lineTo(0, -28); c.lineTo(12, -40); c.moveTo(-9, -22); c.lineTo(0, -13); c.lineTo(9, -22); c.stroke(); c.restore(); } }
    else if (k === 1) { c.fillStyle = '#2f6aa8'; c.beginPath(); c.moveTo(-44, 4); c.bezierCurveTo(-30, -30, 14, -30, 30, -6); c.lineTo(50, -22); c.lineTo(46, 18); c.lineTo(28, 8); c.bezierCurveTo(8, 30, -28, 28, -44, 4); c.fill(); c.fillStyle = '#e8f8ff'; c.beginPath(); c.arc(-24, -4, 4.4, 0, 6.3); c.fill(); }
    else if (k === 2) { c.fillStyle = '#ffd23f'; c.beginPath(); c.moveTo(10, -48); c.lineTo(-26, 8); c.lineTo(-3, 8); c.lineTo(-10, 48); c.lineTo(27, -12); c.lineTo(4, -12); c.closePath(); c.fill(); }
    else if (k === 3) { c.strokeStyle = '#2f6aa8'; c.lineWidth = 6; c.beginPath(); c.arc(0, -34, 8, 0, 6.3); c.moveTo(0, -26); c.lineTo(0, 40); c.moveTo(-17, -12); c.lineTo(17, -12); c.moveTo(-34, 14); c.quadraticCurveTo(-28, 40, 0, 42); c.quadraticCurveTo(28, 40, 34, 14); c.stroke(); }
    else { GAMES.star5(c, 0, 0, 50, '#e8a020'); GAMES.star5(c, 0, 0, 43, '#ffd23f'); c.fillStyle = '#e2475a'; c.beginPath(); c.arc(0, 2, 17, 0, 6.3); c.fill(); c.fillStyle = '#fff'; c.font = '26px "Lilita One", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('1', 0, 4); }
    c.restore(); c.globalAlpha = 1;
  },
  // ----- the wall round it. near false: the far half with its inside showing, true: the near half (low, so nothing hides)
  wall(c, k, near) {
    const R = HOCKEY_RINK, P = HK_PAL[k], In = hkRing(0), Out = hkRing(k === 0 ? 26 : 11), n = In.length, mid = hkFlat(R.cy), isNear = i => (In[i][1] + In[i + 1][1]) / 2 > mid; c.lineJoin = c.lineCap = 'round';
    if (k === 0) { // banks of shovelled snow
      const Q = Brush.rng(near ? 7 : 3), L = []; for (let i = 0; i < n - 1; i++) if (isNear(i) === near) { L.push([In[i][0] + (Out[i][0] - In[i][0]) * 0.75, In[i][1] + (Out[i][1] - In[i][1]) * 0.75, Q(16, 25)]); } L.sort((a, b) => a[1] - b[1]);
      for (const [x, y, r] of L) { const g = c.createLinearGradient(0, y - r, 0, y + r * 0.8); g.addColorStop(0, '#fffaf4'); g.addColorStop(0.45, P.sn); g.addColorStop(1, P.sh); c.fillStyle = g; c.beginPath(); c.ellipse(x + Q(-4, 4), y - r * 0.22, r * 1.15, r * 0.78, 0, 0, 6.3); c.fill(); } for (const [x, y, r] of L) if (Q() < 0.5) { c.strokeStyle = 'rgba(255,255,255,0.85)'; c.lineWidth = 2; c.beginPath(); c.arc(x, y - r * 0.1, r * 0.8, 3.6, 5.2); c.stroke(); }
      return;
    }
    const h = [0, 24, 22, 13, 24][k] * (near ? 0.62 : 1), glass = [0, 0, 26, 0, 30][k] * (near ? 0.3 : 1), quad = (a, b, c1, d) => { c.beginPath(); c.moveTo(...a); c.lineTo(...b); c.lineTo(...c1); c.lineTo(...d); c.closePath(); c.fill(); };
    for (let i = 0; i < n - 1; i++) {
      if (isNear(i) !== near) continue; const A = near ? Out[i] : In[i], B = near ? Out[i + 1] : In[i + 1], L = A[2], nx = Math.abs(B[1] - A[1]) / (Math.hypot(B[0] - A[0], B[1] - A[1]) || 1), sh = nx * (A[0] < 480 ? 0.32 : 0.14); let face;
      if (k === 1) face = Brush.mix(['#bfeefa', '#9fdcf0', '#d6f6ff'][Math.floor(L / 34) % 3], '#2f74a8', sh + 0.12); else if (k === 2) face = Brush.mix(Math.floor(L / 88) % 2 ? '#2c3270' : '#343c84', '#0c0f34', sh); else if (k === 3) face = Brush.mix(['#e4f8ff', '#bfe8f8'][Math.floor(L / 50) % 2], '#3f90bc', sh + 0.1); else face = Brush.mix('#f8fbff', '#5a6cac', sh);
      const E = 0.6; c.fillStyle = face; quad([A[0], A[1]], [B[0] + E, B[1]], [B[0] + E, B[1] - h], [A[0], A[1] - h]);
      if (k === 4) { const u = Math.floor(L / 96), ad = ['#e2475a', '#ffc53d', '#3f86e0', '#3fbf7a', '#ff8a3d'][u % 5], v = (L % 96) / 96; if (v > 0.12 && v < 0.84) { c.fillStyle = Brush.mix(ad, '#26305c', sh); quad([A[0], A[1] - h * 0.32], [B[0] + E, B[1] - h * 0.32], [B[0] + E, B[1] - h * 0.8], [A[0], A[1] - h * 0.8]); } c.fillStyle = Brush.mix('#ffc53d', '#5a4a4a', sh); quad([A[0], A[1]], [B[0] + E, B[1]], [B[0] + E, B[1] - h * 0.17], [A[0], A[1] - h * 0.17]); }
      if (k === 2) { const ad = ['#ff5fa8', '#3fe0ff', '#ffd23f', '#6fff9a'][Math.floor(L / 120) % 4]; c.fillStyle = Brush.a(ad, 0.3); quad([A[0], A[1] - h * 0.3], [B[0] + E, B[1] - h * 0.3], [B[0] + E, B[1] - h * 0.85], [A[0], A[1] - h * 0.85]); c.fillStyle = ad; quad([A[0], A[1] - h * 0.5], [B[0] + E, B[1] - h * 0.5], [B[0] + E, B[1] - h * 0.66], [A[0], A[1] - h * 0.66]); c.fillStyle = 'rgba(255,255,255,0.8)'; quad([A[0], A[1] - h * 0.56], [B[0] + E, B[1] - h * 0.56], [B[0] + E, B[1] - h * 0.6], [A[0], A[1] - h * 0.6]); }
    }
    for (let i = 0; i < n - 1; i++) { if (isNear(i) !== near) continue; c.fillStyle = k === 1 ? '#e6fbff' : k === 2 ? '#7f8ad0' : k === 3 ? '#ffffff' : '#ffffff'; quad([In[i][0], In[i][1] - h], [In[i + 1][0], In[i + 1][1] - h], [Out[i + 1][0], Out[i + 1][1] - h], [Out[i][0], Out[i][1] - h]); } // the top
    if (k === 1 || k === 3) { const Q = Brush.rng(k + (near ? 9 : 2)); for (let i = 1; i < n - 1; i += k === 1 ? 2 : 3) { if (isNear(i) !== near) continue; const A = near ? Out[i] : In[i]; c.strokeStyle = 'rgba(30,90,150,0.45)'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(A[0], A[1]); c.lineTo(A[0], A[1] - h); c.stroke(); if (Q() < 0.45) { c.fillStyle = Q() < 0.5 ? '#ffffff' : '#cfeffc'; const s = Q(6, k === 3 ? 20 : 13); c.beginPath(); c.moveTo(A[0] - s, A[1] - h); c.lineTo(A[0] - s * 0.5, A[1] - h - s * Q(0.6, 1.2)); c.lineTo(A[0] + s * 0.3, A[1] - h - s * 0.7); c.lineTo(A[0] + s, A[1] - h); c.fill(); } } }
    if (glass) { const G2 = (A, q) => [A[0], A[1] - h - q]; for (let i = 0; i < n - 1; i++) { if (isNear(i) !== near) continue; const A = Out[i], B = Out[i + 1]; c.fillStyle = near ? 'rgba(210,232,255,0.07)' : Math.floor(A[2] / 30) % 5 === 1 ? 'rgba(235,246,255,0.3)' : 'rgba(200,225,255,0.13)'; quad(G2(A, 0), G2(B, 0), G2(B, glass), G2(A, glass)); if (!near && i % 5 === 0) { c.strokeStyle = k === 2 ? '#8f9ae0' : '#c6d4ec'; c.lineWidth = 2.2; c.beginPath(); c.moveTo(...G2(A, 0)); c.lineTo(...G2(A, glass)); c.stroke(); } } c.strokeStyle = k === 2 ? 'rgba(63,224,255,0.8)' : 'rgba(255,255,255,0.75)'; c.lineWidth = 1.8; c.beginPath(); let on = false; for (let i = 0; i < n; i++) { const ok = i < n - 1 && isNear(i) === near; if (ok) { c[on ? 'lineTo' : 'moveTo'](Out[i][0], Out[i][1] - h - glass); on = true; } else { if (on) c.lineTo(Out[i][0], Out[i][1] - h - glass); on = false; } } c.stroke(); }
  },
  // ----- a net, laid back. part 0: its inside and far side, 1: the near side, drawn over puck and goalie
  net(c, k, part) {
    const d = k ? 1 : -1, w = HOCKEY.mouth * HK_SQ, D = HOCKEY.netD + 6, h = 38, A = [0, -w], B = [0, w], bar = (x0, y0, x1, y1, t = 5.4) => { c.lineCap = 'round'; c.strokeStyle = '#6a1626'; c.lineWidth = t + 2; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); c.strokeStyle = '#e2475a'; c.lineWidth = t; c.stroke(); c.strokeStyle = 'rgba(255,210,210,0.85)'; c.lineWidth = t * 0.28; c.beginPath(); c.moveTo(x0 - 1, y0 - 1); c.lineTo(x1 - 1, y1 - 1); c.stroke(); };
    const mesh = (p, q, r, s, n, m, a) => { c.strokeStyle = `rgba(255,255,255,${a})`; c.lineWidth = 1.1; c.beginPath(); const at = (u, v) => [(p[0] * (1 - u) + q[0] * u) * (1 - v) + (s[0] * (1 - u) + r[0] * u) * v, (p[1] * (1 - u) + q[1] * u) * (1 - v) + (s[1] * (1 - u) + r[1] * u) * v]; for (let i = 0; i <= n; i++) { c.moveTo(...at(i / n, 0)); c.lineTo(...at(i / n, 1)); } for (let j = 0; j <= m; j++) { c.moveTo(...at(0, j / m)); c.lineTo(...at(1, j / m)); } c.stroke(); };
    if (part === 0) {
      c.fillStyle = 'rgba(20,40,100,0.26)'; c.beginPath(); c.moveTo(0, -w); c.lineTo(d * D, -w); c.lineTo(d * D, w + 4); c.lineTo(0, w + 4); c.fill(); c.fillStyle = 'rgba(235,245,255,0.24)'; c.beginPath(); c.moveTo(d * D, -w); c.lineTo(d * D, w); c.lineTo(d * D * 0.5, w - h); c.lineTo(d * D * 0.5, -w - h); c.fill();
      mesh([d * D, -w], [d * D, w], [d * D * 0.5, w - h], [d * D * 0.5, -w - h], 9, 5, 0.6); mesh([0, -w], [d * D, -w], [d * D * 0.5, -w - h], [0, -w - h], 4, 5, 0.5); bar(0, -w, d * D, -w, 3.6); bar(d * D, -w, d * D, w, 3.6); bar(0, -w, 0, -w - h); mesh([0, -w - h], [0, w - h], [d * D * 0.5, w - h], [d * D * 0.5, -w - h], 9, 2, 0.7); bar(d * D * 0.5, -w - h, 0, -w - h, 3.6);
    } else { mesh([0, w], [d * D, w], [d * D * 0.5, w - h], [0, w - h], 4, 5, 0.6); bar(0, w, d * D, w, 3.6); bar(d * D, w, d * D * 0.5, w - h, 3.6); bar(d * D * 0.5, w - h, d * D * 0.5, -w - h, 3.6); bar(0, w - h, d * D * 0.5, w - h, 3.6); bar(0, -w - h, 0, w - h); bar(0, w, 0, w - h); }
  },
  // ----- the goalies: feet at 0, 0, about 56 px high, looking right. pads in their player's colour
  goalie(c, kind, save, col, gold) {
    c.lineJoin = c.lineCap = 'round'; const ink = '#1d2340', dk = Brush.dark(col, 0.3), o = (f, w = 2.4) => { c.fillStyle = f; c.fill(); c.strokeStyle = ink; c.lineWidth = w; c.stroke(); }, el = (x, y, a, b, f, r = 0, w) => { c.beginPath(); c.ellipse(x, y, a, b, r, 0, 6.3); o(f, w); }, ball = (x, y, r, a, b) => { const g = c.createRadialGradient(x + r * 0.3, y - r * 0.4, 1, x, y, r * 1.1); g.addColorStop(0, a); g.addColorStop(1, b); return g; };
    const pads = (dx = 11) => { for (const d of [-1, 1]) { c.beginPath(); c.roundRect(d * dx - 7.5, -21, 15, 23, 5); o(ball(d * dx, -10, 16, '#ffffff', '#c9d4ee')); c.fillStyle = col; c.fillRect(d * dx - 5.6, -15, 11.2, 4.4); c.fillRect(d * dx - 5.6, -7, 11.2, 4.4); } };
    const mitt = (x, y) => { el(x, y, 9.5, 8.5, ball(x, y, 9, gold ? '#fff0b0' : Brush.lite(col, 0.35), gold ? '#f0a820' : col)); c.strokeStyle = 'rgba(255,255,255,0.8)'; c.lineWidth = 1.6; c.beginPath(); c.arc(x, y, 5.4, 3.6, 5.6); c.stroke(); }, stick = (x, y) => { c.strokeStyle = ink; c.lineWidth = 6; c.beginPath(); c.moveTo(x - 6, y - 14); c.lineTo(x + 4, -3); c.lineTo(x + 16, -1); c.stroke(); c.strokeStyle = '#d8a060'; c.lineWidth = 3.4; c.stroke(); c.strokeStyle = '#fff'; c.beginPath(); c.moveTo(x + 6, -2.6); c.lineTo(x + 15, -1.2); c.stroke(); };
    const cage = (x, y, w, h) => { c.strokeStyle = '#e8eefc'; c.lineWidth = 1.7; c.beginPath(); for (let i = -1; i <= 1; i++) { c.moveTo(x + i * w * 0.5, y - h); c.quadraticCurveTo(x + i * w * 0.62, y, x + i * w * 0.4, y + h); } c.moveTo(x - w, y - h * 0.2); c.quadraticCurveTo(x, y + h * 0.1, x + w, y - h * 0.2); c.moveTo(x - w * 0.9, y + h * 0.5); c.quadraticCurveTo(x, y + h * 0.8, x + w * 0.9, y + h * 0.5); c.stroke(); };
    const eyes = (x, y, s, r) => { for (const d of [-1, 1]) { c.fillStyle = '#fff'; c.beginPath(); c.ellipse(x + d * s, y, r, r * 1.15, 0, 0, 6.3); c.fill(); c.strokeStyle = ink; c.lineWidth = 1.2; c.stroke(); c.fillStyle = ink; circleOn(c, x + d * s + r * 0.35, y + 0.4, r * 0.55); c.fill(); } c.strokeStyle = ink; c.lineWidth = 2; c.beginPath(); c.moveTo(x - s - r, y - r * 1.5 + (save ? 0 : -0.6)); c.lineTo(x - s + r * 0.7, y - r * (save ? 1.9 : 1.1)); c.moveTo(x + s + r, y - r * 1.5 + (save ? 0 : -0.6)); c.lineTo(x + s - r * 0.7, y - r * (save ? 1.9 : 1.1)); c.stroke(); };
    const L = save ? [-29, -44] : [-24, -22], Rr = save ? [30, -46] : [24, -24], arm = (x, y, t, f, w = 9) => { c.strokeStyle = ink; c.lineWidth = w + 3; c.beginPath(); c.moveTo(x, y); c.lineTo(...t); c.stroke(); c.strokeStyle = f; c.lineWidth = w; c.stroke(); };
    if (kind === 'snowman') { arm(-10, -30, L, '#7a5040', 3); arm(10, -30, Rr, '#7a5040', 3); el(0, -13, 18, 14.5, ball(0, -13, 18, '#ffffff', '#b8c6ec')); el(0, -31, 13.5, 11.5, ball(0, -31, 14, '#ffffff', '#c2cef0')); pads(); el(0, -47, 11, 10.4, ball(0, -47, 11, '#ffffff', '#ccd6f4')); c.fillStyle = ink; for (const q of [-36, -29]) { circleOn(c, 1, q, 1.7); c.fill(); } eyes(1, -48, 4, 2.6); c.fillStyle = '#ff8a3a'; c.beginPath(); c.moveTo(1, -45.6); c.lineTo(15, -42.6); c.lineTo(1, -41.6); c.closePath(); o('#ff8a3a', 1.6); c.beginPath(); c.moveTo(-10, -40); c.quadraticCurveTo(0, -35, 10, -40); c.strokeStyle = ink; c.lineWidth = 7.4; c.stroke(); c.strokeStyle = col; c.lineWidth = 5; c.stroke(); c.beginPath(); c.moveTo(-10, -52); c.quadraticCurveTo(-9, -66, 0, -66); c.quadraticCurveTo(9, -66, 10, -52); c.closePath(); o(col); el(0, -67, 4, 4, '#ffffff'); }
    else if (kind === 'walrus') { arm(-16, -28, L, '#8a5a4c', 11); arm(16, -28, Rr, '#8a5a4c', 11); c.beginPath(); c.moveTo(-22, 0); c.bezierCurveTo(-28, -28, -18, -56, 0, -56); c.bezierCurveTo(18, -56, 28, -28, 22, 0); c.closePath(); const g = c.createLinearGradient(-22, 0, 22, 0); g.addColorStop(0, '#7a4a42'); g.addColorStop(0.6, '#b07a62'); g.addColorStop(1, '#c99a7c'); o(g); c.fillStyle = 'rgba(255,230,200,0.3)'; c.beginPath(); c.ellipse(2, -14, 13, 14, 0, 0, 6.3); c.fill(); pads(13); eyes(1, -46, 6, 2.8); el(-4, -36, 8, 6.4, '#e4b898', 0, 2); el(7, -36, 8, 6.4, '#e4b898', 0, 2); el(1.5, -41, 3.6, 2.6, ink, 0, 1); for (const d of [-1, 1]) { c.beginPath(); c.moveTo(1.5 + d * 6 - 2.4, -32); c.lineTo(1.5 + d * 6 + 2.4, -32); c.lineTo(1.5 + d * 6.5, -17); c.closePath(); o('#fffbe8', 1.8); } c.beginPath(); c.moveTo(-14, -49); c.quadraticCurveTo(0, -66, 15, -49); c.quadraticCurveTo(0, -55, -14, -49); o(col); }
    else if (kind === 'robot') { arm(-13, -28, L, '#8f9cc4', 6); arm(13, -28, Rr, '#8f9cc4', 6); c.beginPath(); c.roundRect(-16, -38, 32, 34, 8); const g = c.createLinearGradient(-16, 0, 16, 0); g.addColorStop(0, '#5f6ea4'); g.addColorStop(0.6, '#b8c6ec'); g.addColorStop(1, '#eef3ff'); o(g); c.fillStyle = col; c.fillRect(-14, -26, 28, 6); circleOn(c, 0, -31.5, 3); c.fillStyle = '#7fffd0'; c.fill(); pads(); c.beginPath(); c.roundRect(-15, -60, 30, 21, 8); o(g); c.beginPath(); c.roundRect(-11.5, -56, 24, 13, 5); o('#14183c', 1.8); c.fillStyle = save ? '#ffd23f' : '#5fffe0'; for (const d of [-5, 6]) { if (save) { c.beginPath(); c.moveTo(d - 3.4, -47); c.lineTo(d, -52); c.lineTo(d + 3.4, -47); c.lineWidth = 2.4; c.strokeStyle = '#ffd23f'; c.stroke(); } else { c.fillRect(d - 2.6, -53, 5.2, 6.4); } } c.strokeStyle = ink; c.lineWidth = 2.6; c.beginPath(); c.moveTo(0, -60); c.lineTo(0, -67); c.stroke(); el(0, -69, 3.4, 3.4, '#ff5fa8', 0, 1.8); }
    else if (kind === 'bear') { arm(-14, -30, L, '#eef4ff', 11); arm(14, -30, Rr, '#eef4ff', 11); c.beginPath(); c.moveTo(-19, 0); c.bezierCurveTo(-25, -24, -16, -42, 0, -42); c.bezierCurveTo(16, -42, 25, -24, 19, 0); c.closePath(); const g = c.createLinearGradient(-20, 0, 20, 0); g.addColorStop(0, '#b4c8e8'); g.addColorStop(0.6, '#f0f6ff'); g.addColorStop(1, '#ffffff'); o(g); c.beginPath(); c.moveTo(-17, -30); c.quadraticCurveTo(0, -22, 17, -30); c.lineTo(20, -14); c.quadraticCurveTo(0, -6, -20, -14); c.closePath(); o(col); pads(12); for (const d of [-1, 1]) el(d * 11, -60, 4.6, 4.6, '#dfeafc'); el(0, -50, 15, 13, ball(0, -50, 15, '#ffffff', '#cddcf4')); el(3, -45, 7.6, 5.6, '#ffffff', 0, 1.6); el(5, -48, 3, 2.2, ink, 0, 1); eyes(1, -54, 5.4, 2.4); c.strokeStyle = ink; c.lineWidth = 1.6; c.beginPath(); c.arc(4, -44, 3, 0.3, 2.6); c.stroke(); }
    else { // an octopus: a glove on every arm
      const skin = '#ff7a5a', T = save ? [[-34, -50], [-40, -30], [-32, -10], [34, -50], [40, -30], [32, -10]] : [[-28, -36], [-34, -20], [-26, -4], [28, -36], [34, -20], [26, -4]]; T.forEach(([x, y], i) => { c.strokeStyle = ink; c.lineWidth = 9.5; c.beginPath(); c.moveTo(Math.sign(x) * 9, -20); c.quadraticCurveTo(x * 0.62, y + 13, x, y); c.stroke(); c.strokeStyle = Brush.mix(skin, '#ffb48a', (i % 3) / 4); c.lineWidth = 6.6; c.stroke(); }); c.beginPath(); c.moveTo(-15, -12); c.bezierCurveTo(-27, -32, -21, -64, 0, -64); c.bezierCurveTo(21, -64, 27, -32, 15, -12); c.quadraticCurveTo(0, -4, -15, -12); c.closePath(); o(ball(0, -38, 28, '#ffb48a', '#e2503f')); pads(9); c.fillStyle = 'rgba(255,240,220,0.5)'; for (const [x, y, r] of [[-12, -52, 3], [-15, -44, 2], [12, -56, 2.2]]) { circleOn(c, x, y, r); c.fill(); } eyes(1, -38, 6.4, 4.4); c.beginPath(); c.moveTo(-17, -50); c.quadraticCurveTo(0, -74, 18, -50); c.quadraticCurveTo(0, -57, -17, -50); o(gold ? '#ffc53d' : col); GAMES.star5(c, 0, -61, 4, '#fff'); for (const [x, y] of T) { el(x, y, 7, 6.4, ball(x, y, 7, gold ? '#fff0b0' : Brush.lite(col, 0.35), gold ? '#f0a820' : col), 0, 2); } return;
    }
    if (kind !== 'robot') cage(1, kind === 'walrus' ? -45 : -47, kind === 'bear' ? 13 : 10, 8); stick(...(save ? [22, -34] : [18, -16])); mitt(...L); mitt(...Rr);
  },
  puck(c) { c.translate(16, 14); c.fillStyle = '#10132a'; c.beginPath(); c.moveTo(-11, -3); c.lineTo(-11, 3); c.ellipse(0, 3, 11, 6.6, 0, 3.14, 0, true); c.lineTo(11, -3); c.fill(); c.strokeStyle = 'rgba(160,190,240,0.75)'; c.lineWidth = 1.2; c.beginPath(); c.ellipse(0, 3, 10.4, 6.2, 0, 0.3, 2.4); c.stroke(); const g = c.createLinearGradient(-10, -8, 10, 4); g.addColorStop(0, '#58628e'); g.addColorStop(1, '#242946'); c.fillStyle = g; c.beginPath(); c.ellipse(0, -3, 11, 6.6, 0, 0, 6.3); c.fill(); c.strokeStyle = 'rgba(200,215,255,0.6)'; c.beginPath(); c.ellipse(0, -3, 6.6, 3.8, 0, 0, 6.3); c.stroke(); },
  bumper(c, col) { // a mushroom of glass and light
    c.translate(40, 58); c.fillStyle = 'rgba(8,10,40,0.45)'; c.beginPath(); c.ellipse(0, 2, 30, 15, 0, 0, 6.3); c.fill(); const g = c.createLinearGradient(-20, 0, 20, 0); g.addColorStop(0, '#2a2f66'); g.addColorStop(0.6, '#8590d8'); g.addColorStop(1, '#c8d0ff'); c.fillStyle = g; c.beginPath(); c.moveTo(-17, -16); c.lineTo(-19, 0); c.quadraticCurveTo(0, 12, 19, 0); c.lineTo(17, -16); c.fill(); c.strokeStyle = '#14183c'; c.lineWidth = 2.4; c.stroke(); for (const [r, y, f] of [[26, -17, Brush.dark(col, 0.45)], [26, -22, col], [19, -24, Brush.lite(col, 0.45)], [11, -25, '#ffffff']]) { c.fillStyle = f; c.beginPath(); c.ellipse(0, y, r, r * 0.56, 0, 0, 6.3); c.fill(); if (r === 26) c.stroke(); } c.strokeStyle = 'rgba(255,255,255,0.8)'; c.lineWidth = 2; c.beginPath(); c.ellipse(0, -23, 22, 12, 0, 3.6, 5.4); c.stroke(); GAMES.star5(c, 0, -25, 6, col);
  },
  chick(c, i) { // a small grey penguin chick in a woolly hat; the mother is a grown-up
    c.translate(16, 28); const ink = '#2a3048', hat = WINTER.pal[i % 6]; c.strokeStyle = ink; c.lineWidth = 1.8; c.lineJoin = 'round'; c.fillStyle = '#ffa53a'; for (const d of [-1, 1]) { c.beginPath(); c.ellipse(d * 4, 0, 4, 2, 0, 0, 6.3); c.fill(); c.stroke(); } const g = c.createLinearGradient(-9, 0, 9, 0); g.addColorStop(0, '#8a94b0'); g.addColorStop(1, '#ccd4e6'); c.fillStyle = g; c.beginPath(); c.moveTo(-9, -3); c.bezierCurveTo(-12, -14, -8, -21, 0, -21); c.bezierCurveTo(8, -21, 12, -14, 9, -3); c.quadraticCurveTo(0, 2, -9, -3); c.fill(); c.stroke(); c.fillStyle = '#ffffff'; c.beginPath(); c.ellipse(0.6, -13, 6.6, 5, 0, 0, 6.3); c.fill(); c.fillStyle = ink; circleOn(c, -2, -14, 1.5); c.fill(); circleOn(c, 4, -14, 1.5); c.fill(); c.fillStyle = '#ffa53a'; c.beginPath(); c.moveTo(-1, -12); c.lineTo(3.4, -12); c.lineTo(1.2, -9); c.closePath(); c.fill(); c.fillStyle = hat; c.beginPath(); c.moveTo(-8, -17); c.quadraticCurveTo(-7, -26, 0, -26); c.quadraticCurveTo(7, -26, 8, -17); c.quadraticCurveTo(0, -20, -8, -17); c.fill(); c.stroke(); c.fillStyle = '#fff'; circleOn(c, 0, -26, 2.4); c.fill();
  },
  seal(c, w, h, puck) { c.translate(36, 58); c.strokeStyle = '#26304e'; c.lineWidth = 2.4; c.lineJoin = 'round'; const g = c.createLinearGradient(-20, 0, 22, 0); g.addColorStop(0, '#5a6a90'); g.addColorStop(1, '#b4c4e0'); c.fillStyle = g; c.beginPath(); c.moveTo(-18, 0); c.bezierCurveTo(-20, -24, -14, -46, 4, -46); c.bezierCurveTo(20, -46, 20, -30, 16, -22); c.lineTo(18, 0); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#e4ecfa'; c.beginPath(); c.ellipse(13, -31, 8, 6, 0, 0, 6.3); c.fill(); c.fillStyle = '#1a2038'; circleOn(c, 5, -36, 2.8); c.fill(); circleOn(c, 17, -33, 2.2); c.fill(); c.fillStyle = '#fff'; circleOn(c, 6, -37, 1); c.fill(); c.strokeStyle = '#26304e'; c.lineWidth = 1; c.beginPath(); for (const d of [-2, 1, 4]) { c.moveTo(11, -29 + d); c.lineTo(1, -28 + d * 1.6); } c.stroke(); },
  whale(c) { // the whale's back and its merry eye, seen from the front; it lies under one end of the ice
    c.translate(190, 150); const g = c.createLinearGradient(0, -120, 0, 30); g.addColorStop(0, '#7fb0dc'); g.addColorStop(0.5, '#3f74ac'); g.addColorStop(1, '#1f4478'); c.fillStyle = g; c.strokeStyle = '#17305a'; c.lineWidth = 4; c.beginPath(); c.moveTo(-180, 40); c.bezierCurveTo(-170, -80, -70, -122, 20, -116); c.bezierCurveTo(120, -108, 176, -40, 180, 40); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#dcecfa'; c.beginPath(); c.moveTo(-100, 40); c.bezierCurveTo(-60, -10, 90, -14, 150, 40); c.fill(); c.strokeStyle = 'rgba(60,110,160,0.5)'; c.lineWidth = 3; for (let i = 0; i < 7; i++) { c.beginPath(); c.moveTo(-70 + i * 32, 40); c.quadraticCurveTo(-60 + i * 30, 12, -50 + i * 27, 2 + Math.abs(i - 3) * 2); c.stroke(); } c.strokeStyle = '#17305a'; c.lineWidth = 4; c.beginPath(); c.moveTo(-96, -2); c.quadraticCurveTo(10, 30, 130, -14); c.stroke(); c.fillStyle = '#fff'; c.beginPath(); c.ellipse(98, -42, 13, 14, 0, 0, 6.3); c.fill(); c.stroke(); c.fillStyle = '#17223f'; circleOn(c, 94, -44, 7.4); c.fill(); c.fillStyle = '#fff'; circleOn(c, 91, -48, 2.8); c.fill(); c.fillStyle = 'rgba(255,160,160,0.5)'; c.beginPath(); c.ellipse(118, -18, 13, 8, 0, 0, 6.3); c.fill(); c.strokeStyle = 'rgba(255,255,255,0.5)'; c.lineWidth = 6; c.lineCap = 'round'; c.beginPath(); c.arc(10, 20, 126, 3.9, 4.9); c.stroke(); for (const [x, y] of [[-120, -30], [-104, -52], [-132, -8]]) { c.fillStyle = '#c8dcec'; circleOn(c, x, y, 6); c.fill(); c.fillStyle = '#8fb0cc'; circleOn(c, x, y, 2.6); c.fill(); } },
};

// where the live things of each rink stand: folk on the far bank, lamps, and what else moves
const HK_FOLK = [[-120, 176], [-70, 168], [10, 166], [70, 162], [128, 158], [300, 156], [352, 157], [410, 156], [560, 156], [612, 157], [668, 156], [830, 158], [890, 162], [946, 166], [1034, 170], [1090, 177]];

Object.assign(HKart, {
  // ----- 1: the village pond at sunset
  land0(c) {
    const P = HK_PAL[0], R = Brush.rng(12), top = x => 128 + 12 * Math.sin(x / 150) - 8 * Math.sin(x / 61 + 1), g = c.createLinearGradient(0, 100, 0, 700); g.addColorStop(0, '#fdeef0'); g.addColorStop(0.35, P.sn); g.addColorStop(1, P.sh); c.fillStyle = g; c.beginPath(); c.moveTo(-370, 700); for (let x = -370; x <= 1330; x += 20) c.lineTo(x, top(x)); c.lineTo(1330, 700); c.fill(); c.strokeStyle = 'rgba(255,255,255,0.9)'; c.lineWidth = 3; c.stroke();
    c.lineCap = 'round'; for (let i = 0; i < 44; i++) { const x = R(-370, 1330), y = R(150, 690), l = R(40, 150); c.strokeStyle = `rgba(150,140,210,${R(0.12, 0.3)})`; c.lineWidth = R(4, 12); c.beginPath(); c.moveTo(x - l / 2, y); c.quadraticCurveTo(x, y - R(4, 12), x + l / 2, y); c.stroke(); }
    const L = []; for (const [x, w, s] of [[-250, 150, 1], [-60, 128, 2], [172, 140, 3], [466, 150, 0], [742, 136, 5], [980, 144, 6], [1200, 150, 7]]) L.push([top(x) + 16, () => WINTER.chalet(c, x, top(x) + 16, w, s)]); for (let i = 0; i < 40; i++) { const x = R(-370, 1330), y = top(x) + R(2, 10), s = R(50, 120); L.push([y - 8, () => WINTER.pine(c, x, y, s, i)]); }
    L.push([150, () => { c.save(); c.translate(306, 158); CUart.stall(c, 0); c.restore(); }], [151, () => { c.save(); c.translate(620, 158); CUart.stall(c, 3); c.restore(); }], [160, () => WINTER.snowman(c, 880, 162, 58, 1)], [161, () => WINTER.snowman(c, 46, 162, 52, 2)]); for (const [x, y, s] of [[-190, 330, 190], [-250, 470, 230], [-110, 560, 200], [1140, 330, 190], [1220, 470, 230], [1070, 570, 210], [-330, 260, 150], [1300, 270, 160]]) L.push([y, () => WINTER.pine(c, x, y, s, Math.round(x + y))]); L.sort((a, b) => a[0] - b[0]); L.forEach(q => q[1]());
    for (const [x, y] of [[230, 170], [480, 168], [730, 170]]) WINTER.lantern(c, x, y, 84); for (let i = 0; i < 6; i++) WINTER.lights(c, 230 + i * 83.3, 104 + (i & 1) * 0, 230 + (i + 1) * 83.3, 104, 7, 8);
  },
  // ----- 2: the frozen fjord at night
  land1(c) {
    const R = Brush.rng(31), g = c.createLinearGradient(0, 110, 0, 700); g.addColorStop(0, '#8fcbe2'); g.addColorStop(0.22, '#d2effa'); g.addColorStop(0.6, '#9fcce6'); g.addColorStop(1, '#4f86b8'); c.fillStyle = g; c.beginPath(); c.moveTo(-370, 700); for (let x = -370; x <= 1330; x += 24) c.lineTo(x, 122 + R(-3, 3)); c.lineTo(1330, 700); c.fill(); c.save(); c.translate(-370, 120); WINTER.ice(c, 1700, 580, R, (x, h, fn) => fn(x), { cracks: 26 }); c.restore();
    // plates of ice with dark water between them
for (const [x, y, w, h] of [[-250, 330, 190, 60], [-190, 520, 220, 70], [1200, 330, 180, 56], [1160, 540, 230, 72], [300, 620, 420, 60], [760, 640, 400, 64]]) { // leads of dark water, with floes in them
      const n = 22, s = R(0, 6), ring = (k, dy) => { c.beginPath(); for (let i = 0; i < n; i++) { const q = i / n * 6.283, e = k * (1 + 0.12 * Math.sin(q * 3 + s) + 0.07 * Math.sin(q * 7 + s)); c.lineTo(x + Math.cos(q) * w * e, y + dy + Math.sin(q) * h * e); } c.closePath(); }; ring(1.04, 0); c.fillStyle = '#eefbff'; c.fill(); ring(1, 5); c.fillStyle = '#5fa8d0'; c.fill(); const q = c.createLinearGradient(0, y - h, 0, y + h); q.addColorStop(0, '#0f3a6c'); q.addColorStop(1, '#1f6a9c'); ring(0.97, 9); c.fillStyle = q; c.fill(); c.save(); c.clip();
      for (let i = 0; i < w / 26; i++) { const fx = x + R(-w, w) * 0.85, fy = y + 9 + R(-h, h) * 0.75, r = R(12, 34), m = 7, t = R(0, 6), poly = (dy, f) => { c.fillStyle = f; c.beginPath(); for (let j = 0; j < m; j++) { const e = r * (0.8 + 0.28 * Math.abs(Math.sin(j * 2.3 + t))); c.lineTo(fx + Math.cos(j * 6.283 / m + t) * e, fy + dy + Math.sin(j * 6.283 / m + t) * e * 0.5); } c.closePath(); c.fill(); }; poly(5, '#3f84b4'); poly(0, '#d8f2fc'); } c.fillStyle = 'rgba(190,235,255,0.25)'; for (let i = 0; i < 14; i++) c.fillRect(x + R(-w, w), y + R(-h, h) + 8, R(14, 50), 1.6); c.restore(); }
    const L = []; for (const [x, y, w, h, s] of [[-230, 170, 230, 130, 1], [-40, 150, 150, 86, 4], [110, 146, 120, 58, 6], [330, 142, 170, 72, 2], [590, 142, 150, 94, 8], [800, 146, 190, 70, 9], [1010, 156, 180, 110, 3], [1220, 176, 240, 140, 5], [-300, 380, 200, 130, 7], [1270, 400, 210, 140, 11], [-160, 620, 190, 90, 12], [1130, 640, 200, 96, 13]]) L.push([y, () => { c.fillStyle = 'rgba(20,60,110,0.28)'; c.beginPath(); c.ellipse(x, y + 3, w * 0.56, w * 0.07, 0, 0, 6.3); c.fill(); WINTER.berg(c, x, y, w, h, s, { lite: '#e2f8fc', mid: '#7fc0d8', dark: '#2f6c98' }); }]);
    for (const [x, y, s, col] of [[-120, 240, 54, '#4fd8f4'], [1080, 250, 58, '#6fffd0'], [-30, 470, 44, '#5fa8ff'], [1000, 480, 48, '#4fd8f4'], [222, 158, 34, '#6fffd0'], [716, 158, 36, '#5fa8ff']]) L.push([y, () => WINTER.crystal(c, x, y, s, col, Math.round(x))]); L.sort((a, b) => a[0] - b[0]); L.forEach(q => q[1]());
  },
  // ----- 3: the roof of a tower in the middle of the city
  land2(c) {
    const R = Brush.rng(8), l = -96, r = 1056, y0 = 140, y1 = 484; const g = c.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, '#565f98'); g.addColorStop(1, '#2f3566'); 
    // the tower's own front, going down to the street
    const f = c.createLinearGradient(0, y1, 0, 700); f.addColorStop(0, '#3a3f78'); f.addColorStop(1, '#171a44'); c.fillStyle = f; c.fillRect(l + 8, y1, r - l - 16, 230); for (let x = l + 26; x < r - 40; x += 44) for (let y = y1 + 34; y < 700; y += 40) { const on = R() < 0.26; c.fillStyle = '#12143a'; c.fillRect(x, y, 30, 26); c.fillStyle = on ? R.pick(['#ffd98a', '#ffb86a', '#bfe4ff']) : '#2a3068'; c.fillRect(x + 2, y + 2, 26, 22); if (on) { c.fillStyle = 'rgba(60,30,60,0.5)'; if (R() < 0.5) c.fillRect(x + 4, y + 13, 9, 11); else { circleOn(c, x + 18, y + 14, 4); c.fill(); c.fillRect(x + 14, y + 17, 8, 7); } } else { c.fillStyle = 'rgba(140,160,230,0.2)'; c.fillRect(x + 2, y + 2, 26, 6); } c.fillStyle = '#4b5296'; c.fillRect(x - 2, y + 26, 34, 3); c.fillStyle = '#e6ecff'; c.fillRect(x - 2, y + 24, 34, 2.6); }
    c.fillStyle = g; c.beginPath(); c.moveTo(l + 40, y0); c.lineTo(r - 40, y0); c.lineTo(r, y1); c.lineTo(l, y1); c.fill(); c.fillStyle = '#7a86c4'; c.fillRect(l - 6, y1 - 6, r - l + 12, 15); c.fillStyle = '#e4ebff'; c.fillRect(l - 6, y1 - 10, r - l + 12, 6); c.fillStyle = '#23285a'; c.fillRect(l - 2, y1 + 9, r - l + 4, 5);
    for (let i = 0; i < 26; i++) { const x = R(l + 30, r - 30), y = R(160, 476); c.fillStyle = `rgba(220,230,255,${R(0.15, 0.5)})`; c.beginPath(); c.ellipse(x, y, R(20, 60), R(4, 10), 0, 0, 6.3); c.fill(); }
    // behind the rink: parapet, bleachers' frame, water tower, huts, pipes, signs
    Brush.stones(c, l + 36, 116, r - l - 72, 28, '#6a6aa0', 4, { row: 12 }); c.fillStyle = '#eef2ff'; c.fillRect(l + 32, 111, r - l - 64, 6);
    const tower = (x, y) => { for (const d of [-22, -8, 8, 22]) Brush.beam(c, x + d, y, x + d * 0.8, y - 46, 4, '#4a3f5a', d); c.fillStyle = '#7a5648'; c.beginPath(); c.moveTo(x - 30, y - 46); c.lineTo(x - 27, y - 98); c.lineTo(x + 27, y - 98); c.lineTo(x + 30, y - 46); c.fill(); for (let i = -3; i < 4; i++) { c.fillStyle = 'rgba(30,16,40,0.35)'; c.fillRect(x + i * 8, y - 98, 1.6, 52); } c.fillStyle = '#2b2440'; for (const q of [-88, -72, -56]) c.fillRect(x - 30, y + q, 60, 2.6); c.fillStyle = '#5a5f92'; c.beginPath(); c.moveTo(x - 33, y - 97); c.lineTo(x, y - 122); c.lineTo(x + 33, y - 97); c.fill(); c.fillStyle = '#f0f4ff'; c.beginPath(); c.moveTo(x - 30, y - 99); c.lineTo(x, y - 124); c.lineTo(x + 30, y - 99); c.quadraticCurveTo(x, y - 112, x - 30, y - 99); c.fill(); };
    const hut = (x, y, w, h, col) => { Brush.stones(c, x, y - h, w, h, col, x + 200, { row: 10 }); c.fillStyle = '#eef2ff'; rrOn(c, x - 4, y - h - 6, w + 8, 9, 4); c.fill(); c.fillStyle = '#1c1f48'; rrOn(c, x + w * 0.3, y - 38, 24, 38, 3); c.fill(); c.fillStyle = '#ffd98a'; c.fillRect(x + w * 0.3 + 3, y - 35, 18, 35); }; const ac = (x, y) => { c.fillStyle = '#8f9ac8'; c.fillRect(x, y - 26, 46, 26); c.fillStyle = '#5f6aa0'; c.fillRect(x, y - 6, 46, 6); c.fillStyle = '#2b305e'; circleOn(c, x + 15, y - 16, 8.5); c.fill(); circleOn(c, x + 35, y - 16, 6); c.fill(); c.strokeStyle = '#aab4e0'; c.lineWidth = 1.6; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(x + 15, y - 16); c.lineTo(x + 15 + Math.cos(i * 1.57 + 0.4) * 8, y - 16 + Math.sin(i * 1.57 + 0.4) * 8); c.stroke(); } c.fillStyle = '#f0f4ff'; c.fillRect(x - 2, y - 30, 50, 5); };
    tower(20, 160); tower(944, 158); hut(-52, 176, 58, 64, '#7a5f7a'); hut(972, 176, 60, 70, '#6a6a94'); ac(66, 160); ac(846, 160); ac(-66, 260); ac(1000, 300); for (const [x, y] of [[-72, 400], [1010, 420]]) { c.fillStyle = '#6b76b0'; c.fillRect(x, y - 40, 14, 40); c.beginPath(); c.arc(x + 7, y - 40, 11, 3.14, 6.28); c.fill(); c.fillStyle = '#eef2ff'; c.beginPath(); c.ellipse(x + 7, y - 50, 10, 4, 0, 0, 6.3); c.fill(); }
    for (const x of [130, 304, 480, 656, 830]) { Brush.beam(c, x, 176, x, 60, 5, '#4a5088', x); } for (let i = 0; i < 4; i++) WINTER.lights(c, 130 + i * 175, 62, 304 + i * 175, 62, 12, 12);
  },
  // ----- 4: the top of an iceberg at sea, in the morning
  land3(c) {
    const R = Brush.rng(17), rim = [], N = 64; for (let i = 0; i < N; i++) { const a = i / N * 6.283, s = 1 + 0.035 * Math.sin(a * 5 + 1) + 0.03 * Math.sin(a * 9), cc = Math.cos(a), ss = Math.sin(a), e = 0.62; rim.push([480 + Math.sign(cc) * Math.abs(cc) ** e * 548 * s, 316 + Math.sign(ss) * Math.abs(ss) ** e * (ss < 0 ? 176 : 164) * s]); }
    // the cliffs under the near side
    for (let i = 0; i < N; i++) { const [x0, a] = rim[i], [x1, b] = rim[(i + 1) % N]; if ((a + b) / 2 < 330) continue; const d = 74 + 26 * Math.sin(i * 1.7) + 18 * Math.sin(i * 0.6), e = 74 + 26 * Math.sin((i + 1) * 1.7) + 18 * Math.sin((i + 1) * 0.6), g = c.createLinearGradient(0, a, 0, a + d); g.addColorStop(0, i & 1 ? '#d4f2fc' : '#b4e2f6'); g.addColorStop(0.55, i & 1 ? '#7fc0e4' : '#66aedb'); g.addColorStop(1, '#3f86bc'); c.fillStyle = g; c.beginPath(); c.moveTo(x0, a - 2); c.lineTo(x1, b - 2); c.lineTo(x1 + (x1 - 480) * -0.03, b + e); c.lineTo(x0 + (x0 - 480) * -0.03, a + d); c.closePath(); c.fill(); c.strokeStyle = 'rgba(255,255,255,0.45)'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(x0, a); c.lineTo(x0 + (x0 - 480) * -0.03, a + d); c.stroke(); if (i % 3 === 0) { c.strokeStyle = 'rgba(30,90,150,0.35)'; c.lineWidth = 2; c.beginPath(); c.moveTo((x0 + x1) / 2, a + 14); c.lineTo((x0 + x1) / 2 + R(-9, 9), a + d * 0.55); c.lineTo((x0 + x1) / 2 + R(-9, 9), a + d * 0.9); c.stroke(); } }
    const g = c.createLinearGradient(0, 130, 0, 490); g.addColorStop(0, '#ffffff'); g.addColorStop(0.5, '#e8f7ff'); g.addColorStop(1, '#bfe2f4'); c.fillStyle = g; c.beginPath(); rim.forEach(p => c.lineTo(...p)); c.closePath(); c.fill(); c.strokeStyle = '#ffffff'; c.lineWidth = 5; c.stroke(); c.lineCap = 'round'; for (let i = 0; i < 26; i++) { const a = R(0, 6.28), q = R(0.9, 0.97), x = 480 + Math.sign(Math.cos(a)) * Math.abs(Math.cos(a)) ** 0.62 * 540 * q, y = 316 + Math.sign(Math.sin(a)) * Math.abs(Math.sin(a)) ** 0.62 * 166 * q; c.strokeStyle = 'rgba(110,180,220,0.35)'; c.lineWidth = R(3, 8); c.beginPath(); c.moveTo(x - 20, y); c.quadraticCurveTo(x, y - 6, x + 24, y); c.stroke(); }
    const L = []; for (const [x, y, w, h, s] of [[40, 176, 130, 104, 2], [160, 164, 90, 34, 4], [300, 158, 80, 24, 5], [650, 158, 90, 26, 7], [800, 164, 100, 36, 8], [930, 180, 140, 116, 10], [-6, 226, 90, 70, 12], [968, 236, 90, 74, 14]]) L.push([y, () => WINTER.berg(c, x, y, w, h, s)]); L.sort((a, b) => a[0] - b[0]); L.forEach(q => q[1]()); c.save(); c.translate(486, 160); c.fillStyle = '#7a5648'; c.fillRect(-2.5, -88, 5, 90); c.fillStyle = '#e2475a'; c.beginPath(); c.moveTo(2, -88); c.quadraticCurveTo(26, -96, 52, -84); c.lineTo(40, -72); c.lineTo(52, -58); c.quadraticCurveTo(26, -68, 2, -60); c.fill(); GAMES.star5(c, 20, -76, 8, '#ffffff'); c.restore();
  },
  // ----- 5: the big arena
  land4(c) {
    const g = c.createLinearGradient(0, 150, 0, 700); g.addColorStop(0, '#2a3270'); g.addColorStop(0.5, '#1f2556'); g.addColorStop(1, '#0c0f2c'); c.fillStyle = g; c.fillRect(-370, 150, 1700, 560); GAMES.stand(c, -370, 236, 340, { rows: 9, rh: 27, s: 1.05, seed: 8, step: '#5a66ac', dim: 0.24 }); GAMES.stand(c, 990, 236, 340, { rows: 9, rh: 27, s: 1.05, seed: 9, step: '#5a66ac', dim: 0.24 });
    for (const x of [-26, 978]) { const q = c.createLinearGradient(x, 0, x + 12, 0); q.addColorStop(0, '#3a4488'); q.addColorStop(1, '#7f8cd0'); c.fillStyle = q; c.fillRect(x, 150, 12, 340); }
    // the players' benches and the tunnel, behind the far boards
    for (const [x, col] of [[250, C.pip], [570, C.bo]]) { c.fillStyle = '#3a4384'; c.fillRect(x, 150, 140, 20); c.fillStyle = col; c.fillRect(x, 146, 140, 5); } c.fillStyle = '#0c0f2c'; c.fillRect(436, 138, 88, 36); c.fillStyle = '#ffd23f'; c.fillRect(432, 134, 96, 5); c.fillRect(432, 134, 5, 40); c.fillRect(523, 134, 5, 40);
  },
});

const hkLand = k => GAMES.pic('hkL' + k, HK_BOX.w, HK_BOX.h, 1.15, c => { c.translate(-HK_BOX.x, -HK_BOX.y); HKart['land' + k](c); HKart.wall(c, k, false); HKart.ice(c, k); c.save(); hkPath(c, 0); c.restore(); });
const hkNear = k => GAMES.pic('hkN' + k, 1100, 260, 1.4, c => { c.translate(70, -290); HKart.wall(c, k, true); });

Object.assign(MODES.hockey, {
  looks: [{ day: 0.97, sun: [700, 110], sunCol: '#ffd9a0', dayCol: '#fff0ea', soft: 0, rays: 0.35 }, { day: 0.94, dayCol: '#e6f2ff', soft: 0, sunCol: '#c8f4ff', rays: 0.1, contrast: 1.14 }, { day: 0.8, dayCol: '#dcd8ff', soft: 0, rays: 0.05 }, { day: 1, sun: [720, 90], sunCol: '#ffe2a8', soft: 0, rays: 0.4 }, { day: 0.9, dayCol: '#e8ecff', soft: 0, rays: 0 }],
  backdrop() {
    const st = G.mst; if (!st.sk) return false; if (G.mode !== 'play' && !st.T) this.cam(st, Infinity); const t = reduceMotion ? 2 : G.clock, k = st.ai, P = HK_PAL[k], cy = 530;
    if (st.lit !== k) { st.lit = k; Lumen.look(this.looks[k]); }
    if (k === 0) {
      GAMES.sky('hk0', P.sky, { sun: [700, 128, 28, '#ffe0a8'], streaks: 12, stars: 20, seed: 4 }); GAMES.clouds({ id: 'hk', lite: '#ffe9d8', mid: '#f4b0b4', dark: '#b07fb8' }, 5, 20, 90, 0.05, 150, 0.6, t);
      GAMES.strip('hkM0', { par: 0.08, w: 1400, h: 300, y: -86, vy: 0.3, cy, seed: 3, below: P.sh }, (c, w, h) => Brush.range(c, w, h, { base: 262, amp: 140, n: 5, col: P.far, lite: Brush.lite(P.far, 0.3), dark: Brush.dark(P.far, 0.22), snow: P.cap, seed: 6 }));
      GAMES.strip('hkT0', { par: 0.3, w: 1500, h: 300, y: -84, vy: 0.55, cy, seed: 8, below: P.sn }, (c, w, h, R, p) => { const f = Brush.ridge(5, w, 236, 40, 3); Brush.hill(c, w, h, f, { top: Brush.mix(P.sn, P.sh, 0.3), bot: P.sh, rim: P.cap, tex: 'snow', seed: 4 }); for (let i = 0; i < 54; i++) { const x = R(0, w), s = R(26, 56), q = i; p(x, 30, X => WINTER.pine(c, X, f(x) + 10, s, q, { leaf: Brush.mix('#3f6a80', P.far, 0.3) })); } for (let i = 0; i < 12; i++) { const x = (i + R(0.2, 0.8)) * w / 12, q = i; p(x, 40, X => WINTER.chalet(c, X, f(x) + 14, 42, q, { lights: false })); } const x = w * 0.62; p(x, 40, X => { c.fillStyle = '#cdbccc'; c.fillRect(X - 11, f(x) - 66, 22, 78); c.fillStyle = '#8a6a9c'; c.beginPath(); c.moveTo(X - 15, f(x) - 65); c.lineTo(X, f(x) - 118); c.lineTo(X + 15, f(x) - 65); c.fill(); c.fillStyle = '#ffe0a0'; circleOn(c, X, f(x) - 50, 5); c.fill(); c.fillRect(X - 3, f(x) - 36, 6, 12); }); });
    } else if (k === 1) {
      GAMES.sky('hk1', P.sky, { stars: 210, moon: [250, 70, 24, '#eaf6ff'], streaks: 4, seed: 9 }); WINTER.aurora(t, 118, 140, { a: 0.62, x: Cam.cx * 0.05, cols: ['#5dffb8', '#58d8ff', '#ff8fd0'] });
      GAMES.strip('hkM1', { par: 0.08, w: 1400, h: 300, y: -92, vy: 0.3, cy, seed: 3, below: '#8fc4dc' }, (c, w, h) => { Brush.range(c, w, h, { base: 262, amp: 150, n: 6, col: P.far, lite: Brush.lite(P.far, 0.3), dark: Brush.dark(P.far, 0.3), snow: P.cap, seed: 12 }); });
    } else if (k === 2) {
      GAMES.sky('hk2', P.sky, { stars: 120, moon: [760, 74, 26, '#fff0d8'], streaks: 7, seed: 5 });
      for (const [x, a, f] of [[180, 0.3, 0.31], [800, -0.35, 0.23]]) GAMES.beam(x, 330, a + Math.sin(t * f) * 0.5, 420, 90, '#cfe0ff', 0.2);
      GAMES.strip('hkC1', { par: 0.07, w: 1500, h: 420, y: -60, vy: 0.2, cy, seed: 5, below: '#1c1d4e' }, (c, w, h, R, p) => GAMES.city(c, w, 400, R, p, { col: '#4a3f7c', n: 26, min: 150, max: 270, k: 0.18, haze: '#c0688c' }));
      const bx = ((t * 14) % 1300) - 170, sp = hkArt('Blimp', 170, 84, c => { const g = c.createLinearGradient(0, 8, 0, 60); g.addColorStop(0, '#f6f2ff'); g.addColorStop(1, '#8a86c4'); c.fillStyle = '#d8505f'; c.beginPath(); c.moveTo(22, 32); c.lineTo(4, 12); c.lineTo(4, 54); c.fill(); c.fillStyle = g; c.beginPath(); c.ellipse(88, 33, 74, 25, 0, 0, 6.3); c.fill(); c.fillStyle = '#ff7f6a'; c.beginPath(); c.ellipse(88, 33, 74, 7, 0, 0, 6.3); c.fill(); c.fillStyle = '#4a4884'; rrOn(c, 66, 57, 44, 14, 5); c.fill(); c.fillStyle = '#ffe6a0'; for (let i = 0; i < 4; i++) c.fillRect(71 + i * 10, 61, 6, 5); GAMES.star5(c, 88, 33, 13, '#fff'); }); GAMES.put(sp, bx - Cam.cx * 0.04, 64 - (Cam.cy - cy) * 0.15);
      GAMES.strip('hkC2', { par: 0.2, w: 1600, h: 560, y: -26, vy: 0.4, cy, seed: 11, below: '#141640' }, (c, w, h, R, p) => { GAMES.city(c, w, 540, R, p, { col: '#2f2f68', n: 19, min: 200, max: 400, k: 0.25 }); for (const [x, y, s, col] of [[240, 250, 'BRR!', '#ff5fa8'], [820, 236, 'COCOA', '#ffd23f'], [1330, 262, 'NOODLES', '#3fe0ff']]) p(x, 90, X => { c.font = '30px "Lilita One", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; const l = c.measureText(s).width + 26; c.fillStyle = '#14163e'; rrOn(c, X - l / 2, y - 23, l, 46, 8); c.fill(); c.strokeStyle = col; c.lineWidth = 3; c.stroke(); c.fillStyle = Brush.a(col, 0.35); c.fillText(s, X, y + 3); c.fillStyle = Brush.lite(col, 0.4); c.fillText(s, X, y + 1); c.fillStyle = '#14163e'; c.fillRect(X - 30, y + 23, 4, 60); c.fillRect(X + 26, y + 23, 4, 60); }); });
    } else if (k === 3) {
      GAMES.sky('hk3', P.sky, { sun: [716, 104, 30, '#fff2c0'], streaks: 9, seed: 6 }); GAMES.clouds({ id: 'hk3', lite: '#fff6e8', mid: '#e8c8c0', dark: '#9fb4cc' }, 6, 10, 80, 0.05, 170, 0.75, t * 1.4);
      GAMES.strip('hkS3', { par: 0.1, w: 1500, h: 200, y: -4, vy: 0.4, cy, seed: 14, below: '#4f94b8' }, (c, w, h, R, p) => { for (let i = 0; i < 15; i++) { const x = R(0, w), bw = R(50, 170), bh = R(20, 74), q = i; p(x, 100, X => WINTER.berg(c, X, 112, bw, bh, q, { lite: '#fff4e4', mid: '#a8d0e4', dark: '#5f94bc' })); } const g = c.createLinearGradient(0, 108, 0, 200); g.addColorStop(0, '#bfe0e0'); g.addColorStop(1, '#5aa0c0'); c.fillStyle = g; c.fillRect(0, 108, w, 92); c.fillStyle = 'rgba(255,240,200,0.5)'; for (let i = 0; i < 60; i++) c.fillRect(R(0, w), R(112, 196), R(10, 50), 1.6); });
      // the sea, in rolling rows down to the bottom of the picture
      const z = Cam.z; for (let i = 0; i < 11; i++) { const wy = 404 + i * i * 4.6 + i * 14, y = Cam.sy(wy), am = 3 + i * 1.2, s = 90 + i * 22; if (y > H + 30) break; const g = Brush.mix('#6fb4cc', '#174a80', i / 11); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(0, H); const off = Cam.cx * z * (0.4 + i * 0.05) + t * (12 + i * 5) * (i & 1 ? 1 : -1); for (let x = 0; x <= W + 24; x += 24) ctx.lineTo(x, y + Math.sin((x + off) / s * 6.283 / 1.6) * am * z + Math.sin((x + off) / s * 2.1 + i) * am * 0.5); ctx.lineTo(W, H); ctx.fill(); ctx.strokeStyle = `rgba(255,255,255,${0.2 + i * 0.03})`; ctx.lineWidth = 1.6 + i * 0.14; ctx.stroke(); }
    } else {
      GAMES.sky('hk4', P.sky, {}); GAMES.strip('hkR4', { par: 0.25, w: 1500, h: 170, y: -46, vy: 0.4, cy, seed: 3 }, (c, w, h, R, p) => { c.strokeStyle = '#3c478c'; c.lineWidth = 4; for (let i = 0; i < 25; i++) { c.beginPath(); c.moveTo(i * 60, 60); c.lineTo(i * 60 + 30, 104); c.lineTo(i * 60 + 60, 60); c.stroke(); } c.fillStyle = '#4b57a4'; c.fillRect(0, 56, w, 7); c.fillRect(0, 102, w, 6); for (let i = 0; i < 15; i++) { const x = 50 + i * 100; c.fillStyle = '#222a60'; rrOn(c, x - 15, 104, 30, 17, 5); c.fill(); c.fillStyle = '#fffbe0'; c.beginPath(); c.ellipse(x, 121, 11, 4.4, 0, 0, 6.3); c.fill(); } });
    }
    return true;
  },

  draw() { if (!G.mst.sk) return; ctx.save(); ctx.translate(0, hkDown); const o = hkDown; hkDown = 0; try { this.paint(); } finally { hkDown = o; ctx.restore(); } },
  paint() {
    const st = G.mst, t = reduceMotion ? 2 : G.clock, k = st.ai, B = HK_BOX, R = HOCKEY_RINK, party = st.hop > 0 || (G.match && G.match.phase === 'end') ? 1 : 0; if (k === 3) this.whale(st, t); else if (k === 4) this.hall(st, t, party);
    ctx.save(); const s = hkLean(); if (s) ctx.transform(1, s, 0, 1, 0, -s * R.cx); ctx.drawImage(hkLand(k), B.x, B.y, B.w, B.h); ctx.restore(); this.folk(st, t, party); Lumen.mark();
    this.floor(st, t);
    // everything that stands on the ice, from the back to the front
    const L = []; for (const i of [0, 1]) { L.push([R.cy - 46, () => this.net(st, i, 0)], [R.cy + 54, () => this.net(st, i, 1)]); } for (const b of st.bots) if (b.out < 1) L.push([b.y, () => this.goalie(st, b, t)]); for (const q of st.obs) L.push([q.y, () => this.thing(st, q, t)]); for (const pk of st.pucks) L.push([pk.carrier >= 0 ? pk.y - 0.5 : pk.y, () => this.puck(st, pk, t)]); for (const sk of st.sk) L.push([sk.y, () => this.skater(st, sk, t)]); if (st.seal) L.push([st.seal.y, () => this.sealUp(st, t)]);
    L.sort((a, b) => a[0] - b[0]); for (const q of L) q[1](); ctx.save(); if (s) ctx.transform(1, s, 0, 1, 0, -s * R.cx); ctx.drawImage(hkNear(k), -70, 290, 1100, 260); ctx.restore(); if (k === 4) this.front(st, t, party); if (k === 2) this.neon(t);
  },
  folk(st, t, party) {
    const k = st.ai, hop = i => (party && !reduceMotion ? Math.abs(Math.sin(t * 8 + i * 1.9)) * 9 : Math.max(0, Math.sin(t * 1.3 + i * 2.3) - 0.8) * 14); let see = st.pucks[0] ? st.pucks[0].x : 480;
    if (k === 0) { HK_FOLK.forEach(([x, y], i) => { if (i % 4 === 3) { const q = hkArt('Fan' + i % 9 + party, 50, 56, c => GAMES.fan(c, 25, 48, 1.4, Brush.rng(i + 3), !!party)); GAMES.put(q, x - 25, y - 48 - hop(i)); } else WINTER.penguin(x, y - hop(i), 1.15, { col: i, pose: party || hop(i) > 1 ? 'flap' : 'stand', face: see < x ? -1 : 1 }); }); for (const x of [230, 480, 730]) Lumen.lamp(x, 98, 200, '#ffcf80', 0.8); for (const x of [306, 620]) Lumen.lamp(x, 112, 110, '#ffcf80', 0.5); for (const x of [-60, 172, 466, 742, 980]) Lumen.lamp(x, 112, 120, '#ffc070', 0.45); }
    else if (k === 1) { HK_FOLK.forEach(([x, y], i) => { if (i % 3 === 1) { const q = hkArt('Seal', 72, 64, c => HKart.seal(c)); ctx.save(); ctx.translate(x, y + 2 - hop(i) * 0.5); ctx.scale(see < x ? -0.8 : 0.8, 0.8); GAMES.put(q, -36, -58); ctx.restore(); } else WINTER.penguin(x, y - hop(i), 1.15, { col: i + 2, pose: party ? 'flap' : 'stand', face: see < x ? -1 : 1 }); }); for (const [x, y, c] of [[-120, 214, '#4fd8f4'], [1080, 222, '#6fffd0'], [-30, 450, '#5fa8ff'], [1000, 458, '#4fd8f4'], [222, 142, '#6fffd0'], [716, 142, '#5fa8ff']]) Lumen.lamp(x, y, 170, c, 0.75); }
    else if (k === 2) { const w = 700; GAMES.crowd('hkB2', 130, 84, w, 88, t, party ? 1 : 0.1, (c, up) => GAMES.stand(c, 0, 14, w, { rows: 3, rh: 24, s: 1, up, seed: 6, step: '#5a5f9c', dim: 0.1 })); for (let i = 0; i < 5; i++) Lumen.lamp(130 + i * 175, 74, 150, ['#ff9ac8', '#ffd76a', '#7fe0ff', '#7fe0a8', '#ff9a6a'][i], 0.5); }
    else if (k === 3) { const s = hkLean(); HK_FOLK.slice(3, 13).forEach(([x, y], i) => { const X = x + (st.tilt || 0) * 26 * Math.sin(t * 5 + i) * 0.4, yy = y + 2 + s * (X - 480); WINTER.penguin(X, yy - hop(i), 1.1, { col: i, pose: Math.abs(st.tilt) > 0.4 || party ? 'flap' : 'stand', face: see < x ? -1 : 1, rot: s * 2 }); }); }
  },
  whale(st, t) { // the sea round the iceberg, and the whale behind the end that goes up
    ctx.fillStyle = 'rgba(12,50,100,0.35)'; ctx.beginPath(); ctx.ellipse(480, 560, 590, 74, 0, 0, 6.3); ctx.fill(); const w = st.whale; if (w && w.up > 0) { const x = 480 + w.side * 300, y = 286 - w.up * 136, sp = GAMES.pic('hkWh', 380, 200, 1.3, c => HKart.whale(c)); ctx.save(); ctx.translate(x, y); ctx.scale(-w.side, 1); ctx.drawImage(sp, -190, -150, 380, 200); ctx.restore(); if (!reduceMotion) { ctx.fillStyle = 'rgba(255,255,255,0.8)'; for (let i = 0; i < 12; i++) { const u = (t * 1.1 + i / 12) % 1, sx = x + w.side * 40 + Math.sin(i * 2.1) * (8 + u * 46); circle(sx, y - 112 - Math.sin(u * 3.1) * 70, 5.4 - u * 3); ctx.fill(); } } }
    for (let i = 0; i < 26; i++) { const a = 0.1 + i * 0.118, x = 480 + Math.cos(a) * 560, y = 552 + Math.sin(a) * 34 + Math.sin(t * 2 + i) * 4; ctx.fillStyle = 'rgba(255,255,255,0.75)'; ctx.beginPath(); ctx.ellipse(x, y, 34, 7, 0, 0, 6.3); ctx.fill(); }
  },
  hall(st, t, party) { // the stands, the lights and the cube over the middle
    GAMES.crowd('hkB4', -370, -74, 1700, 232, t, party ? 1 : 0.18, (c, up) => { GAMES.stand(c, 0, 14, 1700, { rows: 8, rh: 27, s: 1.05, up, seed: 5, step: '#5a66ac', dim: 0.2 }); for (let i = 0; i < 12; i++) { c.fillStyle = i & 1 ? 'rgba(255,122,92,0.85)' : 'rgba(90,150,240,0.85)'; const x = 70 + i * 146; c.beginPath(); c.moveTo(x, 0); c.lineTo(x + 40, 0); c.lineTo(x + 40, 34); c.lineTo(x + 20, 26); c.lineTo(x, 34); c.fill(); GAMES.star5(c, x + 20, 14, 7, '#fff'); } });
    const X = 480, Y = -22; ctx.strokeStyle = '#59649c'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(X - 60, Y - 200); ctx.lineTo(X - 60, Y - 40); ctx.moveTo(X + 60, Y - 200); ctx.lineTo(X + 60, Y - 40); ctx.stroke(); ctx.fillStyle = '#1a2052'; rr(X - 96, Y - 44, 192, 96, 10); ctx.fill(); ctx.strokeStyle = '#8f9ce0'; ctx.lineWidth = 3; ctx.stroke(); ctx.fillStyle = '#0a0d2a'; rr(X - 88, Y - 36, 176, 80, 6); ctx.fill(); for (const i of [0, 1]) { const x = X + (i ? 50 : -50); ctx.fillStyle = rgbaOf(PCOL[i], 0.28); rr(x - 34, Y - 32, 68, 72, 5); ctx.fill(); GAMES.hero(i, x, Y + 24 - (st.sk[i].cheer > 0 ? Math.abs(Math.sin(t * 9)) * 6 : 0), { s: 1.5, shade: false, face: i ? -1 : 1, mood: st.sk[i].cheer > 0 ? 'joy' : st.sk[i].wob > 0 ? 'scared' : 'grit' }); } text(st.goals[0] + ' : ' + st.goals[1], X, Y + 38, 19, '#ffd76a', 'center'); Lumen.lamp(X, Y + 10, 170, '#a8c0ff', 0.6);
  },
  front(st, t, party) { // the first rows on this side, from behind
    for (let i = 0; i < 26; i++) { const x = -40 + i * 42, h = hash(i, 5), y = 506 + (h % 9) - (party && !reduceMotion ? Math.abs(Math.sin(t * 8 + i * 1.7)) * 12 : Math.max(0, Math.sin(t * 1.4 + i)) * 2); GAMES.put(hkArt('Bk' + h % 7 + party, 60, 90, c => { const R = Brush.rng(h % 7 + 2), col = R.pick(['#7a2f3a', '#2f4a86', '#8a6a24', '#2f6a4a', '#7a4a2a', '#54306a']), hair = R.pick(['#231a28', '#4a2e22', '#6a5a4a', '#1a1a2c']); c.fillStyle = Brush.dark(col, 0.35); c.beginPath(); c.moveTo(6, 90); c.quadraticCurveTo(8, 40, 30, 38); c.quadraticCurveTo(52, 40, 54, 90); c.fill(); if (party) { c.strokeStyle = Brush.dark(col, 0.3); c.lineWidth = 8; c.lineCap = 'round'; c.beginPath(); c.moveTo(12, 52); c.lineTo(5, 18); c.moveTo(48, 52); c.lineTo(55, 18); c.stroke(); } c.fillStyle = hair; circleOn(c, 30, 26, 14); c.fill(); if (h % 3 === 0) { c.fillStyle = Brush.dark(R.pick([C.pip, C.bo]), 0.25); c.beginPath(); c.arc(30, 23, 14.6, 3.1, 6.3); c.fill(); circleOn(c, 30, 8, 4); c.fill(); } if (h % 4 === 1) { c.beginPath(); c.moveTo(18, 18); c.lineTo(17, 4); c.lineTo(27, 13); c.moveTo(42, 18); c.lineTo(43, 4); c.lineTo(33, 13); c.fill(); } c.strokeStyle = 'rgba(190,205,255,0.4)'; c.lineWidth = 1.6; c.beginPath(); c.arc(30, 26, 13, 3.6, 5.8); c.stroke(); }), x - 30, y - 38); }
  },
  neon(t) { for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283 + t * 0.4; Lumen.lamp(480 + Math.cos(a) * 440, 312 + Math.sin(a) * 118, 130, ['#ff5fa8', '#3fe0ff', '#ffd23f', '#6fff9a'][i & 3], 0.4); } },

  // what lies on the ice: tracks, holes, light, arrows, shadows
  floor(st, t) {
    const R = HOCKEY_RINK, k = st.ai; ctx.save(); const s = hkLean(); if (s) ctx.transform(1, s, 0, 1, 0, -s * R.cx); hkPath(ctx, 0); ctx.save(); ctx.clip(); ctx.lineCap = 'round';
    st.marks.forEach((q, i) => { const a = i / st.marks.length; ctx.strokeStyle = k === 2 ? `rgba(200,225,255,${0.4 * a})` : `rgba(255,255,255,${0.8 * a})`; ctx.lineWidth = 1.7; const l = q[3] * 0.06, dx = Math.cos(q[2]) * l, dy = Math.sin(q[2]) * l * HK_SQ, y = hkFlat(q[1]); ctx.beginPath(); for (const d of [-5, 5]) { ctx.moveTo(q[0] - dx + d * Math.sin(q[2]), y - dy + d * 0.5); ctx.lineTo(q[0] + d * Math.sin(q[2]), y + d * 0.5); } ctx.stroke(); });
    for (const h of st.holes) this.hole(h, t);
    if (k === 4) for (let i = 0; i < 5; i++) { const a = i * 1.2566 + t * 0.5, x = R.cx + Math.cos(a) * 330, y = R.cy + Math.sin(a * 1.3) * 90, col = ['#ff9a6a', '#ffd76a', '#7fe0b8', '#7fc8ff', '#ff9ad0'][i]; ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.24; ctx.drawImage(softPuff(col), x - 100, y - 46, 200, 92); ctx.restore(); Lumen.lamp(x, y, 150, col, 0.35); }
    // whose net is whose: arrows run over the ice at every start
    const m = G.match, on = m && (m.phase === 'ready' || m.phase === 'count' || (m.phase === 'live' && (st.phase === 'face' || st.t < 1.2))); if (on) for (const sk of st.sk) { const d = sk.id ? -1 : 1, x0 = sk.id ? 330 : 630; for (let i = 0; i < 5; i++) { const u = ((t * 0.9 + i / 5) % 1), x = x0 + d * (u * 170 - 10), y = hkFlat(R.cy); ctx.globalAlpha = Math.sin(u * 3.14) * 0.85; ctx.fillStyle = PCOL[sk.id]; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3; ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(x - d * 14, y - 19); ctx.lineTo(x + d * 6, y); ctx.lineTo(x - d * 14, y + 19); ctx.lineTo(x - d * 2, y + 19); ctx.lineTo(x + d * 20, y); ctx.lineTo(x - d * 2, y - 19); ctx.closePath(); ctx.stroke(); ctx.fill(); } } ctx.restore(); ctx.globalAlpha = 1; ctx.restore();
    for (const sk of st.sk) if (!(sk.wet > 0)) { const [x, y] = hockeyFx(sk), a = sk.a, z = 1 - Math.min(0.5, sk.z / 160); ctx.fillStyle = 'rgba(20,40,110,0.3)'; ctx.beginPath(); ctx.ellipse(x + 5, y + 2, 25 * z, 11 * z, 0, 0, 6.3); ctx.fill(); ctx.strokeStyle = PCOL[sk.id]; ctx.lineWidth = 3.4; ctx.beginPath(); ctx.ellipse(x, y, 28, 16, 0, 0, 6.3); ctx.stroke(); const px = Math.cos(a), py = Math.sin(a) * HK_SQ, nx = -Math.sin(a), ny = Math.cos(a) * HK_SQ; ctx.fillStyle = PCOL[sk.id]; ctx.beginPath(); ctx.moveTo(x + px * 41, y + py * 41); ctx.lineTo(x + px * 29 + nx * 8, y + py * 29 + ny * 8); ctx.lineTo(x + px * 29 - nx * 8, y + py * 29 - ny * 8); ctx.closePath(); ctx.fill(); }
  },
  hole(h, t) {
    const x = h.x, y = hkFlat(h.y), r = h.r, sh = (q, n, w) => { ctx.beginPath(); for (let i = 0; i <= n; i++) { const a = i / n * 6.283, e = q * (1 + w * Math.sin(i * 2.7 + h.s)); ctx.lineTo(x + Math.cos(a) * e, y + Math.sin(a) * e * HK_SQ); } ctx.closePath(); };
    if (h.st === 'crack' || h.st === 'open') { const u = h.st === 'open' ? 1 : Math.min(1, h.t / 1.1); ctx.strokeStyle = 'rgba(20,70,140,0.75)'; ctx.lineWidth = 2.6; ctx.beginPath(); for (let i = 0; i < 9; i++) { let a = i * 0.698 + h.s, px = x, py = y; ctx.moveTo(px, py); for (let j = 0; j < 4; j++) { a += ((h.s * (i + 3) * (j + 1)) % 7 - 3) * 0.14; const l = r * 0.5 * u; px += Math.cos(a) * l; py += Math.sin(a) * l * HK_SQ; ctx.lineTo(px, py); } } ctx.stroke(); ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 1; ctx.stroke(); }
    if (h.st === 'crack') { const a = 0.35 + 0.35 * Math.sin(h.t * 16); ctx.strokeStyle = `rgba(255,120,90,${a + 0.2})`; ctx.lineWidth = 3; sh(r, 26, 0.04); ctx.stroke(); return; }
    if (h.st === 'open') { const z = Math.min(1, h.t * 5); ctx.fillStyle = '#eefbff'; sh(r * 1.16 * z, 22, 0.05); ctx.fill(); ctx.fillStyle = '#4f9cc8'; ctx.save(); ctx.translate(0, 3); sh(r * 1.02 * z, 22, 0.05); ctx.fill(); ctx.restore(); const g = ctx.createRadialGradient(x, y + 8, 2, x, y, r); g.addColorStop(0, '#061a44'); g.addColorStop(1, '#135088'); ctx.fillStyle = g; ctx.save(); ctx.translate(0, 5); sh(r * 0.9 * z, 22, 0.05); ctx.fill(); ctx.restore(); ctx.strokeStyle = 'rgba(160,220,255,0.55)'; ctx.lineWidth = 1.5; for (let i = 0; i < 2; i++) { const u = (t * 0.5 + i / 2) % 1; ctx.globalAlpha = 1 - u; ctx.beginPath(); ctx.ellipse(x, y + 5, r * 0.8 * u, r * 0.8 * u * HK_SQ, 0, 0, 6.3); ctx.stroke(); } ctx.globalAlpha = 1; for (let i = 0; i < 5; i++) { const a = i * 1.3 + h.s, q = r * 0.55; ctx.fillStyle = '#d6f4fc'; ctx.beginPath(); ctx.ellipse(x + Math.cos(a) * q, y + 5 + Math.sin(a) * q * HK_SQ + Math.sin(t * 2 + i), 5.5, 3, a, 0, 6.3); ctx.fill(); } }
    else { ctx.globalAlpha = 1 - h.t / 0.9; ctx.fillStyle = '#eafaff'; sh(r * 1.05, 22, 0.05); ctx.fill(); ctx.globalAlpha = 1; }
  },

  net(st, k, part) { const R = HOCKEY_RINK, x = R.gl[k], q = st.shake[k] > 0 && !reduceMotion ? Math.sin(st.shake[k] * 60) * st.shake[k] * 7 : 0; ctx.save(); ctx.translate(x + q, hkY(R.cy, x)); GAMES.put(GAMES.pic('hkNet' + k + part, 90, 120, 2, c => { c.translate(45, 80); HKart.net(c, k, part); }), -45, -80, 90, 120); ctx.restore(); if (part === 0) { const f = st.goalFx, on = f && f.net === k && Math.sin(f.t * 22) > -0.2; Lumen.lamp(x, hkY(R.cy, x) - 40, on ? 260 : 90, on ? '#ff4a4a' : '#ffb0b0', on ? 1.1 : 0.2); const y = hkY(R.cy, x) - 72; ctx.fillStyle = '#2a2f55'; rr(x + (k ? 14 : -26), y + 4, 12, 7, 2); ctx.fill(); ctx.fillStyle = on ? '#ff5a4a' : '#8a2f3c'; ctx.beginPath(); ctx.arc(x + (k ? 20 : -20), y + 4, 6, 3.14, 6.28); ctx.fill(); } },
  goalie(st, b, t) {
    const dir = b.id ? -1 : 1, kind = st.arena.bot, save = b.happy > 0 || b.clear > 0, big = st.gold[b.id] ? 1.22 : 1, sc = (kind === 'octopus' ? 1.06 : 1.12) * big, [bx, by] = hockeyFx(b), o = b.out; const x = bx - dir * o * 90, y = by + (o ? Math.sin(o * 3.1) * -14 : 0), sp = hkArt('Bot' + kind + (save ? 1 : 0) + b.id + (st.gold[b.id] ? 'g' : ''), 110, 100, c => { c.translate(55, 84); HKart.goalie(c, kind, save, PCOL[b.id], st.gold[b.id]); }, 2.6);
    ctx.save(); ctx.globalAlpha = 1 - o * o; ctx.fillStyle = 'rgba(20,40,110,0.3)'; ctx.beginPath(); ctx.ellipse(x + 3, y + 2, 26 * sc, 9 * sc, 0, 0, 6.3); ctx.fill(); ctx.translate(x, y + 3); if (b.dizzy > 0) ctx.scale(Math.cos(b.dizzy * 22), 1); else ctx.rotate(clamp(b.vy * 0.0009, -0.16, 0.16)); ctx.scale(dir * sc, sc * (save ? 1.05 : 1 + Math.sin(t * 5 + b.id) * 0.015)); GAMES.put(sp, -55, -84); ctx.restore();
    if (b.dizzy > 0) for (let i = 0; i < 4; i++) { const a = t * 7 + i * 1.571; GAMES.star5(ctx, x + Math.cos(a) * 24, y - 74 + Math.sin(a) * 7, 6, '#ffd447'); }
  },
  thing(st, q, t) {
    const [x, y] = hockeyFx(q);
    if (q.k === 'bump') { const k = q.hot > 0 ? 1 + q.hot * 0.6 : 1 + Math.sin(t * 3 + q.i) * 0.012; ctx.save(); ctx.translate(x, y); ctx.scale(k, k); GAMES.put(hkArt('Bum' + q.i, 80, 80, c => HKart.bumper(c, q.col), 2.4), -40, -58); if (q.hot > 0) { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = q.hot * 2; ctx.drawImage(softPuff(q.col), -56, -74, 112, 92); } ctx.restore(); Lumen.lamp(x, y - 18, 110 + (q.hot || 0) * 200, q.col, 0.7 + (q.hot || 0)); return; }
    const hop = Math.abs(Math.sin(t * 9 + q.i)) * 3, r = q.spin > 0 ? q.spin * 14 : Math.sin(t * 9 + q.i) * 0.13; ctx.fillStyle = 'rgba(20,40,110,0.25)'; ctx.beginPath(); ctx.ellipse(x + 2, y + 1, 11, 5, 0, 0, 6.3); ctx.fill(); if (!q.i) { WINTER.penguin(x, y - hop, 1.55, { col: 1, pose: q.spin > 0 ? 'flap' : 'stand', face: 1, rot: q.spin > 0 ? 0 : r * 0.5 }); return; } ctx.save(); ctx.translate(x, y - hop - 12); ctx.rotate(r); ctx.scale(1.25, 1.25); GAMES.put(hkArt('Chk' + q.i, 32, 32, c => HKart.chick(c, q.i), 2.6), -16, -18); ctx.restore();
  },
  sealUp(st, t) { const q = st.seal, u = q.t / 1.3, y = hkY(q.y, q.x) + 8, up = Math.sin(Math.min(1, u * 1.15) * 3.14) * 46; ctx.save(); ctx.beginPath(); ctx.rect(q.x - 60, y - 120, 120, 122); ctx.clip(); ctx.translate(q.x, y + 48 - up); ctx.scale(q.face, 1); GAMES.put(hkArt('Seal', 72, 64, c => HKart.seal(c)), -36, -58); ctx.restore(); ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.ellipse(q.x, y, 22, 8, 0, 0, 6.3); ctx.stroke(); },
  puck(st, pk, t) {
    if (pk.sunk > 0) return; let [x, y] = hockeyFx(pk); if (pk.drop > 0) { ctx.fillStyle = `rgba(20,40,110,${0.4 * (1 - pk.drop)})`; ctx.beginPath(); ctx.ellipse(x, y, 13, 7, 0, 0, 6.3); ctx.fill(); y -= pk.drop * pk.drop * 260; }
    if (pk.trail.length > 1) { ctx.lineCap = 'round'; for (let i = 1; i < pk.trail.length; i++) { const a = pk.trail[i - 1], b = pk.trail[i], u = i / pk.trail.length; ctx.strokeStyle = b[3] ? `rgba(255,${90 + 130 * u | 0},50,${u * 0.85})` : `rgba(255,255,255,${u * 0.6})`; ctx.lineWidth = (b[3] ? 17 : 9) * u; ctx.beginPath(); ctx.moveTo(a[0], hkY(a[1], a[0]) - 3); ctx.lineTo(b[0], hkY(b[1], b[0]) - 3); ctx.stroke(); } }
    if (pk.fire) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 4; i++) { const s = 34 + 9 * Math.sin(t * 40 + i * 2); ctx.globalAlpha = 0.6; ctx.drawImage(softPuff(i & 1 ? '#ff7a2a' : '#ffc83a'), x - s / 2 + Math.sin(t * 31 + i) * 5, y - s / 2 - 4, s, s); } ctx.restore(); Lumen.lamp(x, y, 170, '#ff9a3a', 1.1); }
    ctx.fillStyle = 'rgba(20,40,110,0.3)'; ctx.beginPath(); ctx.ellipse(x + 2, y + 4, 12, 6.4, 0, 0, 6.3); ctx.fill(); GAMES.put(hkArt('Puck', 32, 28, c => HKart.puck(c), 3), x - 16, y - 16);
    if (pk.carrier < 0 && !pk.drop && st.live && st.phase === 'play' && !pk.trail.length) { ctx.strokeStyle = `rgba(255,255,255,${0.35 + 0.3 * Math.sin(t * 7)})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(x, y + 1, 19 + 2 * Math.sin(t * 7), 11.4, 0, 0, 6.3); ctx.stroke(); }
  },
  skater(st, sk, t) {
    const S = 1.62, id = sk.id, [x, y0] = hockeyFx(sk), cs = Math.cos(sk.a), face = cs < -0.05 ? -1 : cs > 0.05 ? 1 : (id ? -1 : 1), v = Math.hypot(sk.vx, sk.vy);
    if (sk.wet > 0) { if (sk.wet > 0.62) return; ctx.save(); ctx.beginPath(); ctx.rect(x - 70, y0 - 120, 140, 123); ctx.clip(); GAMES.hero(id, x + Math.sin(t * 34) * 1.6, y0 + 22, { s: S, shade: false, face, mood: 'scared', hands: [[-16, -20 + Math.sin(t * 22) * 5], [16, -20 - Math.sin(t * 22) * 5]] }); ctx.restore(); ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(x, y0 + 3, 24, 9, 0, 0, 6.3); ctx.stroke(); return; }
    const win = G.match && G.match.phase === 'end' && G.match.end && G.match.end.winner === id, lost = G.match && G.match.phase === 'end' && G.match.end && G.match.end.winner === 1 - id, cheer = sk.cheer > 0 || win, y = y0 - sk.z - (cheer && !reduceMotion ? Math.abs(Math.sin(t * 8)) * 12 : 0);
    const glide = Math.sin(sk.stride * 0.9), lean = clamp(sk.vx * 0.0011, -0.3, 0.3) + (sk.push ? glide * 0.06 : 0), rot = sk.z > 0 ? sk.spin * (1 - sk.z / 70) * 0.5 : sk.wob > 0 ? Math.sin(t * 24) * 0.2 : lean, o = { s: S, face, rot, shade: false, stun: sk.wob > 0 && sk.z > 0, vx: sk.push ? face * 120 * (0.6 + 0.4 * glide) : 0, sx: 1 + sk.sq * 0.12, sy: 1 - sk.sq * 0.14, mood: cheer ? 'joy' : lost ? 'sad' : sk.wob > 0 ? 'scared' : sk.ice > 0 ? 'scared' : sk.charge > 0.2 || sk.pokeT > 0 ? 'fierce' : sk.puck >= 0 ? 'grit' : null, gaze: null };
    // the mirror image in the ice
    if (!sk.z && !reduceMotion) { ctx.save(); ctx.globalAlpha = st.ai === 0 ? 0.1 : 0.17; ctx.translate(x, y0 + 5); ctx.scale(1, -0.55); GAMES.hero(id, 0, 0, Object.assign({}, o, { rot: -rot })); ctx.restore(); }
    // the stick: at the puck, back for a slapshot, up for a cheer
    const bl = hockeyBlade(sk), c = Math.min(1, Math.max(0, sk.charge) / 0.9); let bx = bl.x, by = hkY(bl.y, bl.x) - sk.z; if (sk.charge > 0.12) { const e = Math.min(1, (sk.charge - 0.12) * 5) * (0.55 + 0.45 * c); bx = x + (bl.x - x) * (1 - e) - Math.cos(sk.a) * 40 * e; by = by + (y - 40 - by) * e; if (sk.charge > 0.8) { bx += Math.sin(t * 60) * 1.6; } } else if (sk.swing > 0) { const e = Math.sin(sk.swing * 3.14); bx += Math.cos(sk.a) * 18 * e; by += Math.sin(sk.a) * 10 * e - 24 * e; } if (cheer) { bx = x + face * 26; by = y - 78; } else if (sk.wob > 0) { bx = x + Math.sin(t * 15) * 34; by = y - 34 + Math.cos(t * 15) * 26; }
    const hx = x + face * 10 + rot * 16, hy = y - 15, dx = bx - hx, dy = by - hy, l = Math.hypot(dx, dy) || 1, top = [hx - dx / l * 9, hy - dy / l * 9], up = by < y - 12, h1 = [(hx - x) / S, (hy - y) / S], h2 = [(hx + dx * 0.42 - x) / S, (hy + dy * 0.42 - y) / S]; o.hands = face > 0 ? [h1, h2] : [h2, h1]; if (cheer) o.hands = [[-14, -34], [14, -36]];
    const gold = sk.lucky, stick = () => { ctx.lineCap = 'round'; ctx.lineJoin = 'round'; const q = Math.cos(sk.a) * 13, w = Math.sin(sk.a) * 13 * HK_SQ, foot = () => { ctx.beginPath(); ctx.moveTo(...top); ctx.lineTo(bx - q * 0.4, by - 3 - w * 0.4); ctx.lineTo(bx + q * 0.75, by - 1 + w * 0.75); }; foot(); ctx.strokeStyle = '#2a1c2e'; ctx.lineWidth = 7; ctx.stroke(); ctx.strokeStyle = gold ? '#ffc53d' : '#d09058'; ctx.lineWidth = 4.2; ctx.stroke(); ctx.beginPath(); ctx.moveTo(bx - q * 0.3, by - 3 - w * 0.3); ctx.lineTo(bx + q * 0.75, by - 1 + w * 0.75); ctx.strokeStyle = gold ? '#fff0b0' : '#f4f6ff'; ctx.lineWidth = 4.6; ctx.stroke(); ctx.beginPath(); ctx.moveTo(...top); ctx.lineTo(top[0] + dx / l * 7, top[1] + dy / l * 7); ctx.strokeStyle = PCOL[id]; ctx.lineWidth = 5; ctx.stroke(); };
    if (up || Math.sin(sk.a) < -0.2) stick(); GAMES.hero(id, x, y, o); if (!(up || Math.sin(sk.a) < -0.2)) stick();
    // skates
    ctx.strokeStyle = '#e8f0ff'; ctx.lineWidth = 2.6; ctx.lineCap = 'round'; if (!sk.z) { ctx.beginPath(); for (const d of [-9, 9]) { ctx.moveTo(x + d - 8, y0 + 2); ctx.lineTo(x + d + 7, y0 + 2); } ctx.stroke(); }
    if (sk.ice > 0) { const a = Math.min(1, sk.ice); ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y - 58); ctx.rotate(rot + Math.sin(t * 30) * 0.05); ctx.fillStyle = 'rgba(190,236,255,0.8)'; ctx.strokeStyle = '#4f9cc8'; ctx.lineWidth = 2; rr(-15, -16, 30, 24, 5); ctx.fill(); ctx.stroke(); ctx.fillStyle = 'rgba(255,255,255,0.85)'; rr(-10, -12, 7, 13, 2); ctx.fill(); ctx.restore(); }
    if (sk.charge > 0.12 && st.live) { HUD.meter(x, y - 74, 46, c, c >= (hockeyP().fireK || 0.7) ? '#ff7a2a' : C.gold); if (c >= 0.72) Lumen.lamp(bx, by, 90, '#ff9a3a', 0.7); }
    if (gold && Math.random() < 0.05 && st.live) FX.glint(bx, by + 300, '#ffe9a0', 7);
  },
  drawTop() { const st = G.mst; if (!st.sk) return; GAMES.front(); const k = st.ai; if (k === 0) WINTER.snow(G.clock, 46, 0.55, 20); else if (k === 1) WINTER.snow(G.clock, 60, 0.5, 30); else if (k === 2) WINTER.snow(G.clock, 80, 0.6, -30); else if (k === 3) WINTER.snow(G.clock, 24, 0.4, 70); },
  hud() {
    const st = G.mst, m = G.match; if (!st.sk || !m) return; const big = hudBig(), P = hockeyP(), cy = big ? 58 : 47, ch = big ? 34 : 26, cw = big ? 90 : 70, r = big ? 8 : 6, gap = r * 2 + 4;
    for (const k of [0, 1]) { // goals: one puck each, on either side of the clock
      const pw = 14 + P.goals * gap + (big ? 30 : 24), x0 = k ? W / 2 + cw / 2 + 4 : W / 2 - cw / 2 - 4 - pw, y = cy + ch / 2; ctx.fillStyle = 'rgba(16,18,24,0.74)'; rr(x0, cy, pw, ch, ch / 2); ctx.fill(); if (st.gold[k]) { ctx.strokeStyle = C.gold; ctx.lineWidth = 2; ctx.stroke(); } text(String(st.goals[k]), k ? x0 + (big ? 20 : 16) : x0 + pw - (big ? 20 : 16), y + 1.5, big ? 26 : 21, PCOL[k], 'center');
      for (let i = 0; i < P.goals; i++) { const x = k ? x0 + (big ? 40 : 33) + i * gap : x0 + pw - (big ? 40 : 33) - i * gap; if (i < st.goals[k]) { ctx.fillStyle = PCOL[k]; circle(x, y, r); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.beginPath(); ctx.ellipse(x, y - r * 0.35, r * 0.6, r * 0.3, 0, 0, 6.3); ctx.fill(); } else { ctx.strokeStyle = 'rgba(255,255,255,0.4)'; ctx.lineWidth = 1.6; circle(x, y, r - 1); ctx.stroke(); } }
    }
    if (m.phase === 'ready' || m.phase === 'count') { // the rink's name and what is new on it
      const a = m.phase === 'ready' ? clamp(m.t / 0.25, 0, 1) : clamp(3 - m.t, 0, 1), y = H - (big ? 96 : 78), help = [0, 1].filter(k => st.gold[k]).map(k => NAMES[k] + ' gets a gold stick and a bigger goalie!')[0]; ctx.save(); ctx.globalAlpha = a; ctx.font = `700 ${big ? 20 : 16}px "Atkinson Hyperlegible", system-ui, sans-serif`; const w = Math.max(280, ctx.measureText(st.arena.hint).width + 52, help ? ctx.measureText(help).width + 52 : 0), h = (big ? 76 : 60) + (help ? 24 : 0), y1 = y - (help ? 24 : 0); ctx.fillStyle = 'rgba(16,18,24,0.8)'; rr(W / 2 - w / 2, y1, w, h, 16); ctx.fill(); text(st.arena.name, W / 2, y1 + (big ? 25 : 20), big ? 30 : 25, C.gold, 'center'); text(st.arena.hint, W / 2, y1 + (big ? 56 : 44), big ? 20 : 16, C.paper, 'center', 'body'); if (help) text(help, W / 2, y1 + h - 14, big ? 20 : 16, C.gold, 'center', 'body'); ctx.restore();
    }
    const at = sk => { const o = st.sk[1 - sk.id], d = Math.abs(o.x - sk.x) < 130 ? (sk.x < o.x || (sk.x === o.x && !sk.id) ? -46 : 46) : 0; return { at: [sk.x + d, hkY(sk.y, sk.x) - 58] }; };
    if (m.phase === 'live' && st.phase === 'play' && m.round <= 2) for (const sk of st.sk) { if (sk.wet > 0) continue; if (sk.puck >= 0 && sk.charge < 0 && st.stat.shots[sk.id] + st.stat.slaps[sk.id] < 2) HUD.prompt(sk.id, 'act', 'Hold: slapshot', at(sk)); else if (sk.puck < 0 && st.sk[1 - sk.id].puck >= 0 && !st.stat.steals[sk.id] && Math.hypot(st.sk[0].x - st.sk[1].x, st.sk[0].y - st.sk[1].y) < 95) HUD.prompt(sk.id, 'act', 'Steal!', at(sk)); }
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
  recordName: 'Ice Hockey 2', big: true, cam: { zoom: 1.3, min: 0.6, leash: false }, map: GAMES.field(32, 40), match: { bestOf: 5, roundTime: 45 }, act: { label: 'shoot' },
  legend: { pip: '<kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> skate <kbd>F</kbd> shoot, hold: slapshot, no puck: poke', bo: '<kbd>↑</kbd><kbd>←</kbd><kbd>↓</kbd><kbd>→</kbd> skate <kbd>/</kbd> shoot, hold: slapshot, no puck: poke', pad: 'stick: skate, <span data-glyph="a"></span> or' },
  tip: 'Five rinks, from the village pond to the grand final. Put the puck in the other net!',
  howTo: ['A full slapshot catches fire and spins the goalie round.', 'Bump into the puck carrier to knock it loose.'],
});
