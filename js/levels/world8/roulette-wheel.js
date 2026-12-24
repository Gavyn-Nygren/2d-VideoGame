/* Pip & Bo - Level 8-2 Roulette Wheel (versus): the rules. The looks are in roulette-places.js. */
'use strict';

/* ===== 8-2 Roulette Wheel (mode 'roulette', versus, best of 5): stand on a giant spinning wheel (rebuilt Dec 2026) =====
   The wheel is made of 24 plates over a deep pit, seen at a slant from above. Every spin:
     track   the croupier throws in a ball as big as a wardrobe; it thunders round the rim
     floor   it jumps onto the wheel and rolls at the players, off the rim and the hub: dodge it, or leap over it
     hop     three hops, and it drops into a pocket. That colour is called
     set     run there! when the ring runs out ...
     hole    ... every other plate falls away. A leap in the last moment may still catch the edge
     rise    the plates come back, the one who fell is shot up through the hub
   A fall costs a chip; three falls lose the round. Later spins leave fewer plates and less time. Every round is another wheel:
   the ballroom, the carousel (animals to bounce off, it turns back at every call), the pinball hall (bumpers and a second
   ball), the clock tower (two rings that turn against each other), and the golden wheel on the roof, which loses plates for good.
   Bodies live in floor coordinates round the middle of the wheel (s.X, s.Y; s.Z up); the wheel carries them.
   Rule randomness only from MODES.roulette.rand. */
const ROUL = {
  X: 720, Y: 482, k: 0.6, R: 400, mid: 246, hub: 62, trackR: 436, T: 30,   // the middle on the map, the slant, radii (floor px), how thick a plate is
  r: 18, run: 238, acc: 2300, fric: 2500, slide: 640,
  leapV: 470, leapT: 0.34, leapH: 34, leapCD: 0.62, skid: 0.13, reach: 10,
  hitV: 440, hitStun: 0.42, gloveV: 760, clashV: 300, recoil: 150,
  chips: 3, w: 0.36, flip: false,
  trackT: [1.5, 1, 0.8], floorT: [2.5, 2, 1.7, 1.5], ballV: 420, ballUp: 28, ballR: 36, balls: 1, hopT: 0.7, flatT: 0.75, flatV: 330,
  lock: [2.7, 2.3, 2, 1.8, 1.6, 1.4], safe: [4, 2, 2, 1, 1, 1], warn: 0.85, holeT: 1.6, riseT: 0.45, lose: 0,
  grab: 34, climb: 0.5, g: 1500, popT: 0.85, ghost: 1.1, deep: 350,   // (how far down the cushions lie)
  prizeAt: 2, shoesT: 8, shoesK: 1.32,
  animals: false, bumpers: false, rings: false,
};
const ROUL_WEDGES = [
  { name: 'Stars', col: '#c8902e', dk: '#74441a', ink: '#f6e2ac', sym: 'star' }, { name: 'Hearts', col: '#a83a48', dk: '#5c1c2a', ink: '#f2cfc0', sym: 'heart' },
  { name: 'Clovers', col: '#4e7e46', dk: '#264a2c', ink: '#e2eac2', sym: 'club' }, { name: 'Moons', col: '#3c568c', dk: '#1e2f54', ink: '#f2e0ae', sym: 'moon' },
  { name: 'Diamonds', col: '#2f8c88', dk: '#154c4c', ink: '#dcf0e2', sym: 'diamond' }, { name: 'Crowns', col: '#9c5630', dk: '#542a16', ink: '#f4d8ac', sym: 'crown' },
];
const ROUL_WHEELS = {
  grand: { name: 'The Grand Wheel', hint: 'Run to the colour the ball picks. The rest falls away!', P: {} },
  carousel: { name: 'The Carousel', hint: 'It turns back at every call. The animals bounce you!', P: { w: 0.55, flip: true, animals: true } },
  pinball: { name: 'The Pinball Hall', hint: 'Two balls! Mind the bumpers.', P: { bumpers: true, balls: 2, w: 0.3, floorT: [2.9, 2.4, 2, 1.8] } },
  clock: { name: 'The Clock Tower', hint: 'Two rings turn against each other. Watch your feet!', P: { rings: true, w: 0.5, safe: [2, 2, 1, 1, 1, 1] } },
  gold: { name: 'The Golden Wheel', hint: 'What falls here never comes back. Leap over the gaps!', P: { lose: 4, ballR: 46, w: 0.26 } },
  sudden: { place: 'gold', name: 'Last Spin', hint: 'One chip each. First fall loses!', P: { lose: 4, ballR: 46, chips: 1, safe: [2, 1, 1, 1], lock: [2.4, 2, 1.7] } },
};
const ROUL_PRIZES = { glove: { say: 'BIG GLOVE!', col: '#ff6a5a' }, shoes: { say: 'QUICK SHOES!', col: '#7ad0ff' }, balloon: { say: 'BALLOON!', col: '#ffd34a' } };
const ROUL_TAU = Math.PI * 2, ROUL_SEG = ROUL_TAU / 12;
const roulWrap = a => { a %= ROUL_TAU; return a < 0 ? a + ROUL_TAU : a; }, roulDiff = (a, b) => { let d = (b - a) % ROUL_TAU; if (d > Math.PI) d -= ROUL_TAU; if (d < -Math.PI) d += ROUL_TAU; return d; };
const roulAt = (l, i) => l[Math.min(l.length - 1, Math.max(0, i))];
const roulPt = (X, Y, Z = 0) => [ROUL.X + X, ROUL.Y + Y * ROUL.k - Z];

/* ---------- the plates: 12 slices x 2 rings; slice 0 and 1 are the first colour ---------- */
function roulPlates() { const out = []; for (let ring = 0; ring < 2; ring++) for (let i = 0; i < 12; i++) out.push({ i: ring * 12 + i, ring, slice: i, wedge: i >> 1, a0: -Math.PI / 6 + i * ROUL_SEG, r0: ring ? ROUL.mid : ROUL.hub, r1: ring ? ROUL.R : ROUL.mid, z: 0, vz: 0, state: 'up', d: 0, t: 0, lit: 0 }); return out; }
function roulPlateAt(X, Y) { const st = G.mst, r = Math.hypot(X, Y), ring = r < ROUL.mid ? 0 : 1; return st.plates[ring * 12 + Math.floor(roulWrap(Math.atan2(Y, X) - st.th[ring] + Math.PI / 6) / ROUL_SEG) % 12]; }
const roulSolid = q => q.state === 'up' || q.state === 'warn' || (q.state === 'rise' && q.z > -14);
function roulCentre(q) { const a = q.a0 + ROUL_SEG / 2 + G.mst.th[q.ring], r = (q.r0 + q.r1) / 2 + 6; return [Math.cos(a) * r, Math.sin(a) * r]; }
// the nearest spot with floor under it, a little inside the plate's edge
function roulNear(X, Y, inset = 15, only = roulSolid) {
  const st = G.mst, r = Math.hypot(X, Y), a = Math.atan2(Y, X); let best = null;
  for (const q of st.plates) {
    if (!only(q)) continue; const rr = clamp(r, Math.max(q.r0 + inset, ROUL.hub + ROUL.r), Math.min(q.r1 - inset, ROUL.R - ROUL.r)), pad = Math.min(ROUL_SEG / 2 - 0.02, inset / rr), mid = q.a0 + ROUL_SEG / 2 + st.th[q.ring], da = clamp(roulDiff(mid, a), -ROUL_SEG / 2 + pad, ROUL_SEG / 2 - pad), x = Math.cos(mid + da) * rr, y = Math.sin(mid + da) * rr, d = Math.hypot(x - X, y - Y);
    if (!best || d < best.d) best = { d, X: x, Y: y, q, a: mid + da - st.th[q.ring], r: rr };
  }
  return best;
}

/* ---------- the players ---------- */
function roulPl(k) { const a = k ? 0 : Math.PI; return { id: k, X: Math.cos(a) * 170, Y: 0, Z: 0, vx: 0, vy: 0, vz: 0, st: 'run', t: 0, cd: 0, stun: 0, ghost: 0, dir: [k ? -1 : 1, 0], chips: G.mst.P.chips, glove: 0, shoes: 0, balloon: 0, by: -1, byT: 9, hop: 0, spin: 0, lost: 9, sq: 0 }; }
const roulOut = s => s.st === 'fall' || s.st === 'out' || s.st === 'pop';
function roulPadJump(id) { try { return Pads.kind === 'pad' && !!padFor(padSlots(), id); } catch (e) { return false; } }
function roulTouch(id) { const tt = MODES.roulette.testTouch; if (tt) return !!tt[id]; try { const t = touchState[id]; return !!(t && (t.left || t.right || t.jump || t.down)); } catch (e) { return false; } }
// the held way, unit length; keyboard W and touch up arrive as jump and mean "up" here
function roulInput(p) {
  const i = p.input, up = i.up || (i.jump && !roulPadJump(p.id)), st = G.mst; let dx = (i.right ? 1 : 0) - (i.left ? 1 : 0), dy = (i.down ? 1 : 0) - (up ? 1 : 0);
  // one thumb has no diagonals: a single arrow with the lit plates on that side turns into the diagonal
  if ((dx !== 0) !== (dy !== 0) && st.lit.length && roulTouch(p.id)) { const s = st.pl[p.id], n = roulNear(s.X, s.Y, 40, q => st.lit.includes(q)); if (n && n.d > 20) { const da = roulDiff(Math.atan2(dy, dx), Math.atan2(n.Y - s.Y, n.X - s.X)); if (Math.abs(da) > Math.PI / 8 && Math.abs(da) < 1.18) { const g = Math.sign(da), nx = dx - g * dy; dy += g * dx; dx = nx; } } }
  const n = Math.hypot(dx, dy); return n ? [dx / n, dy / n] : null;
}
function roulLeap(s, inp) {
  const st = G.mst, P = st.P, o = st.pl[1 - s.id]; let d = inp || s.dir;
  // near the other one, and roughly that way: the leap goes right at them
  const ox = o.X - s.X, oy = o.Y - s.Y, dist = Math.hypot(ox, oy); if (dist < 130 && dist > 1 && o.Z > -8 && !roulOut(o) && (!inp || (ox * d[0] + oy * d[1]) / dist > 0.5)) d = [ox / dist, oy / dist];
  s.st = 'leap'; s.t = 0; s.dir = d; const v = P.leapV * (s.shoes > 0 ? 1.12 : 1); s.vx = d[0] * v; s.vy = d[1] * v; s.cd = P.leapCD; s.hop = 0; st.stat.leaps[s.id]++; roulFx('leap', s);
}
function roulHit(s, o, k = 1) { // s's leap lands on o
  const st = G.mst, P = st.P, dx = o.X - s.X, dy = o.Y - s.Y, d = Math.hypot(dx, dy) || 1, nx = dx / d, ny = dy / d, big = s.glove > 0; const v = (big ? P.gloveV : P.hitV) * k; s.glove = 0;
  if (o.st === 'hang') { o.st = 'run'; o.stun = 0; roulFall(o); o.by = s.id; o.byT = 0; st.stat.boots[s.id]++; st.stat.bumps[s.id]++; roulFx('boot', { s, o }); }
  else { o.vx = nx * v; o.vy = ny * v; o.st = 'stun'; o.stun = P.hitStun * (big ? 1.5 : 1); o.by = s.id; o.byT = 0; o.sq = 1; st.stat.bumps[s.id]++; roulFx('bump', { s, o, big, nx, ny }); }
  s.st = 'skid'; s.t = 0; s.Z = 0; s.vx = -nx * P.recoil; s.vy = -ny * P.recoil; s.sq = 0.6;
}
function roulFall(s) { const st = G.mst; s.st = 'fall'; s.t = 0; s.vz = -40; s.vx *= 0.5; s.vy *= 0.5; s.chips--; s.lost = 0; s.fellAt = st.t; st.stat.falls[s.id]++; if (s.byT < 1.6 && s.by >= 0 && s.by !== s.id) { st.stat.knocks[s.by]++; } roulFx('fall', s); }
function roulMove(s, dt, live) {
  const st = G.mst, P = st.P, p = G.players[s.id]; s.t += dt; s.cd -= dt; s.byT += dt; s.lost += dt; s.sq = Math.max(0, s.sq - dt * 4); s.ghost = Math.max(0, s.ghost - dt); s.shoes = Math.max(0, s.shoes - dt); if (s.spin) s.spin *= Math.exp(-3 * dt);
  const press = live && (p.pendingAct || (p.pendingJump && roulPadJump(s.id))); p.pendingAct = false; p.pendingJump = false; const inp = live ? roulInput(p) : null;
  if (s.st === 'out') { if (s.t > 0.5 && st.phase === 'track' && st.pt > 0.1 && s.chips > 0) { const spot = st.plates.filter(roulSolid).map(q => ({ q, c: roulCentre(q) })).sort((a, b) => Math.abs(Math.hypot(...a.c) - 200) + (a.c[0] * (s.id ? -1 : 1)) * 0.4 - Math.abs(Math.hypot(...b.c) - 200) - (b.c[0] * (s.id ? -1 : 1)) * 0.4)[0]; s.st = 'pop'; s.t = 0; s.to = spot ? spot.c : [s.id ? 170 : -170, 0]; roulFx('pop', s); } return; }
  if (s.st === 'fall') { s.vz -= P.g * dt; s.Z += s.vz * dt; s.X += s.vx * dt; s.Y += s.vy * dt; if (s.Z < -P.deep) { roulFx('pomf', s); s.st = 'out'; s.t = 0; s.X = s.Y = 0; s.vx = s.vy = 0; } return; }
  if (s.st === 'pop') { const k = Math.min(1, s.t / P.popT); s.X = s.to[0] * k; s.Y = s.to[1] * k; s.Z = Math.sin(k * Math.PI) * 150 + (1 - k) * 92; if (k >= 1) { s.st = 'run'; s.Z = 0; s.vx = s.vy = 0; s.ghost = P.ghost; s.sq = 1; roulFx('land', s); } return; }
  if (s.st === 'float') { // the balloon lifts you back
    const n = roulNear(s.X, s.Y, 26); if (n) { const d = Math.max(1, n.d); s.X += (n.X - s.X) / d * Math.min(d, 190 * dt); s.Y += (n.Y - s.Y) / d * Math.min(d, 190 * dt); } s.Z += ((n && n.d < 8 ? 0 : 44) - s.Z) * Math.min(1, dt * 5); if (n && n.d < 8 && s.Z < 5) { s.st = 'run'; s.Z = 0; s.ghost = 0.6; roulFx('land', s); } return;
  }
  if (s.st === 'hang') { // both hands on the edge: up in a moment, faster when you hold any way
    const q = st.plates[s.hang.i], a = s.hang.a + st.th[q.ring]; const cx = Math.cos(a) * s.hang.r, cy = Math.sin(a) * s.hang.r; if (!roulSolid(q)) { roulFall(s); return; }
    s.climb += dt * (inp ? 1.25 : 0.9); s.X = cx + s.hang.ox * 26; s.Y = cy + s.hang.oy * 26; s.Z = -20 * (1 - s.climb / P.climb); if (s.climb >= P.climb) { s.X = cx; s.Y = cy; s.Z = 0; s.st = 'run'; s.vx = s.vy = 0; s.ghost = 0.25; st.stat.saves[s.id]++; roulFx('phew', s); } return;
  }
  if (inp && s.st === 'run') s.dir = inp;
  if (press && s.st === 'run' && s.cd <= 0) roulLeap(s, inp); else if (press && s.st !== 'leap') roulFx('huff', s);
  if (s.st === 'leap') { const k = s.t / P.leapT; s.Z = Math.sin(Math.min(1, k) * Math.PI) * P.leapH; if (k >= 1) { s.Z = 0; s.st = 'skid'; s.t = 0; s.vx *= 0.45; s.vy *= 0.45; s.landed = 1; roulFx('land', s); } }
  else if (s.st === 'stun' || s.st === 'flat') { s.stun -= dt; if (s.st === 'stun') { const l = Math.hypot(s.vx, s.vy), f = P.slide * dt; if (l <= f) s.vx = s.vy = 0; else { s.vx -= s.vx / l * f; s.vy -= s.vy / l * f; } } else { s.vx *= Math.exp(-5 * dt); s.vy *= Math.exp(-5 * dt); } if (s.stun <= 0) { s.st = 'run'; s.sq = 0.7; } }
  else if (s.st === 'skid') { s.vx *= Math.exp(-7 * dt); s.vy *= Math.exp(-7 * dt); if (s.t > P.skid) s.st = 'run'; }
  else { const v = P.run * (s.shoes > 0 ? P.shoesK : 1), tx = inp ? inp[0] * v : 0, ty = inp ? inp[1] * v : 0, dx = tx - s.vx, dy = ty - s.vy, l = Math.hypot(dx, dy), a = (inp ? P.acc : P.fric) * dt; if (l <= a) { s.vx = tx; s.vy = ty; } else { s.vx += dx / l * a; s.vy += dy / l * a; } }
  s.X += s.vx * dt; s.Y += s.vy * dt;
  // the floor carries you round
  if (s.Z <= 0) { const w = st.w[Math.hypot(s.X, s.Y) < ROUL.mid ? 0 : 1] * dt, c = Math.cos(w), n = Math.sin(w), X = s.X; s.X = X * c - s.Y * n; s.Y = X * n + s.Y * c; }
  roulWalls(st, s, ROUL.r);
  if (s.Z > 0) return; const q = roulPlateAt(s.X, s.Y); if (roulSolid(q)) { s.landed = 0; return; }
  // nothing under the feet
  const n = roulNear(s.X, s.Y), hurt = s.st === 'stun' || s.st === 'flat', l = n ? Math.max(1, n.d) : 1;
  if (n && !hurt && n.d < P.grab) { s.st = 'hang'; s.climb = 0; s.t = 0; s.hang = { i: n.q.i, a: n.a, r: n.r, ox: (s.X - n.X) / l, oy: (s.Y - n.Y) / l }; s.vx = s.vy = 0; roulFx('grab', s); return; }
  if (s.balloon) { s.balloon = 0; s.st = 'float'; s.t = 0; s.vx = s.vy = 0; roulFx('balloon', s); return; }
  roulFall(s);
}
// hub, rim, animals, bumpers. b: a ball bounces harder
function roulWalls(st, s, r, b) {
  const P = st.P; let l = Math.hypot(s.X, s.Y) || 0.01, nx = s.X / l, ny = s.Y / l, hit = 0;
  if (l < P.hub + r) { s.X = nx * (P.hub + r); s.Y = ny * (P.hub + r); const v = s.vx * nx + s.vy * ny; if (v < 0) { s.vx -= (b ? 2 : 1.4) * v * nx; s.vy -= (b ? 2 : 1.4) * v * ny; hit = 1; } }
  else if (l > P.R - r) { s.X = nx * (P.R - r); s.Y = ny * (P.R - r); const v = s.vx * nx + s.vy * ny; if (v > 0) { s.vx -= (b ? 2 : 1.3) * v * nx; s.vy -= (b ? 2 : 1.3) * v * ny; hit = 2; if (!b && v > 220) roulFx('wall', s); } }
  for (const q of st.props) {
    if (q.on && !q.on()) continue; const dx = s.X - q.X, dy = s.Y - q.Y, d = Math.hypot(dx, dy) || 0.01, m = q.r + r; if (d >= m) continue; const ux = dx / d, uy = dy / d; s.X = q.X + ux * m; s.Y = q.Y + uy * m; const v = s.vx * ux + s.vy * uy, out = q.kick;
    if (b) { if (v < 0) { s.vx -= 2 * v * ux; s.vy -= 2 * v * uy; q.t = 1; roulFx('prop', { q, b: 1 }); } } else if (v < 20) { const push = Math.max(out, -v); s.vx += (push - v) * ux; s.vy += (push - v) * uy; if (out > 200) { if (s.st !== 'flat') { s.st = 'stun'; s.stun = Math.max(s.stun, 0.2); s.Z = 0; } } q.t = 1; roulFx('prop', { q, s }); }
  }
  return hit;
}
function roulMeet(st) { // the two of them
  const [a, b] = st.pl, P = st.P; if (roulOut(a) || roulOut(b) || a.st === 'float' || b.st === 'float' || a.ghost > 0 && a.st !== 'run' || b.ghost > 0 && b.st !== 'run') return; const dx = b.X - a.X, dy = b.Y - a.Y, d = Math.hypot(dx, dy) || 0.01, nx = dx / d, ny = dy / d, min = 2 * P.r;
  const la = a.st === 'leap' && a.vx * nx + a.vy * ny > 0 && b.ghost <= 0, lb = b.st === 'leap' && b.vx * nx + b.vy * ny < 0 && a.ghost <= 0;
  if ((la || lb) && d < min + P.reach) {
    if (la && lb) { for (const [s, g] of [[a, -1], [b, 1]]) { s.st = 'stun'; s.stun = 0.25; s.Z = 0; s.vx = nx * P.clashV * g; s.vy = ny * P.clashV * g; s.sq = 1; } roulFx('clash', { X: (a.X + b.X) / 2, Y: (a.Y + b.Y) / 2 }); } else roulHit(la ? a : b, la ? b : a); return;
  }
  if (d < min && a.st !== 'hang' && b.st !== 'hang') { const u = (min - d) / 2; a.X -= nx * u; a.Y -= ny * u; b.X += nx * u; b.Y += ny * u; const v = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny; if (v < 0) { a.vx += v / 2 * nx; a.vy += v / 2 * ny; b.vx -= v / 2 * nx; b.vy -= v / 2 * ny; } }
}

/* ---------- the ball ---------- */
function roulSpin(st) {
  const P = st.P, R = MODES.roulette.rand; st.spin++; st.stat.spins++; st.phase = 'track'; st.pt = 0; st.lit = []; st.trackT = roulAt(P.trackT, st.spin - 1); st.floorT = roulAt(P.floorT, st.spin - 1);
  st.balls = []; for (let i = 0; i < P.balls; i++) st.balls.push({ i, r: P.ballR * (i ? 0.72 : 1), st: 'track', t: 0, phi: -Math.PI / 2 + i * (st.spin & 1 ? 0.5 : -0.5), w: (st.spin & 1 ? -1 : 1) * (4.6 + R() * 0.8), X: 0, Y: -ROUL.trackR, Z: 0, vx: 0, vy: 0, at: st.mark = 1 - (st.mark || 0), m: [1, 0, 0, 0, 1, 0, 0, 0, 1] });
  if (st.spin >= P.prizeAt && !st.prize) st.prizeT = 0.5; roulFx('launch', st);
}
// roll the ball's picture along with its way (a turn of a 3 x 3 matrix)
function roulRoll(b, dx, dy) { const l = Math.hypot(dx, dy); if (l < 0.01) return; const a = l / b.r, ux = dx / l, uy = dy / l, c = Math.cos(a), s = Math.sin(a), M = b.m, kx = -uy, ky = ux; for (let i = 0; i < 3; i++) { const x = M[i], y = M[i + 3], z = M[i + 6], d = (kx * x + ky * y) * (1 - c); M[i] = x * c + ky * z * s + kx * d; M[i + 3] = y * c - kx * z * s + ky * d; M[i + 6] = z * c + (kx * y - ky * x) * s; } }
function roulBall(st, b, dt, live) {
  const P = st.P, x0 = b.X, y0 = b.Y; b.t += dt;
  if (b.st === 'track') { b.phi += b.w * dt * (1 - 0.35 * Math.min(1, b.t / st.trackT)); b.X = Math.cos(b.phi) * ROUL.trackR; b.Y = Math.sin(b.phi) * ROUL.trackR; b.Z = Math.max(0, b.Z - 90 * dt); const n = Math.floor(b.phi / 0.5236); if (n !== b.n) { b.n = n; b.Z = 5; roulFx('rattle', b); } }
  else if (b.st === 'floor') {
    b.X += b.vx * dt; b.Y += b.vy * dt; b.Z = Math.max(0, b.Z - 160 * dt); const hit = roulWalls(st, b, b.r, 1);
    if (hit && live) { b.at = 1 - b.at; roulAim(st, b); roulFx(hit === 1 ? 'bonkhub' : 'bonkrim', b); }
    for (const s of st.pl) {
      if (roulOut(s) || s.st === 'hang' || s.st === 'float' || s.st === 'flat' || s.ghost > 0) continue; const dx = s.X - b.X, dy = s.Y - b.Y, d = Math.hypot(dx, dy) || 1;
      if (s.st === 'leap' && s.Z > 9) { if (d < b.r + P.r && !s.hop) { s.hop = 1; st.stat.hops[s.id]++; roulFx('over', s); } continue; }
      if (d < b.r + P.r - 6 && live) { const v = Math.hypot(b.vx, b.vy) || 1; s.st = 'flat'; s.stun = P.flatT; s.Z = 0; s.vx = b.vx / v * P.flatV + dx / d * 90; s.vy = b.vy / v * P.flatV + dy / d * 90; st.stat.flats[s.id]++; roulFx('flat', { s, b }); }
    }
  } else if (b.st === 'hop') { const k = Math.min(1, b.t / P.hopT), h = k * 3, f = h - Math.floor(h), c = roulCentre(b.to); b.X = b.x0 + (c[0] - b.x0) * k; b.Y = b.y0 + (c[1] - b.y0) * k; b.Z = Math.abs(Math.sin(f * Math.PI)) * 60 * (1 - k * 0.6); if (Math.floor(h) !== b.n) { b.n = Math.floor(h); if (b.n < 3) roulFx('clack', b); } }
  else if (b.st === 'set') { const c = roulCentre(b.to); b.X = c[0]; b.Y = c[1]; b.Z = -b.r * 1.15 * Math.min(1, b.t * 5); return; }
  else if (b.st === 'off') { b.Z -= 700 * dt * b.t; return; }
  roulRoll(b, b.X - x0, b.Y - y0);
}
// off a wall the ball goes for one of them, a little wide of the mark
function roulAim(st, b) { const P = st.P, R = MODES.roulette.rand, s = roulOut(st.pl[b.at]) ? st.pl[1 - b.at] : st.pl[b.at], v = P.ballV + P.ballUp * Math.min(6, st.spin), l = Math.hypot(b.vx, b.vy) || 1, dx = s.X + s.vx * 0.3 - b.X, dy = s.Y + s.vy * 0.3 - b.Y, d = Math.hypot(dx, dy) || 1, k = roulOut(s) ? 0 : 0.8, e = (R() - 0.5) * 0.5; let a = Math.atan2(b.vy / l * (1 - k) + dy / d * k, b.vx / l * (1 - k) + dx / d * k) + e; const r = Math.hypot(b.X, b.Y) || 1; if (Math.cos(a) * b.X / r + Math.sin(a) * b.Y / r > -0.1 && r > 200) a = Math.atan2(-b.Y, -b.X) + e; b.vx = Math.cos(a) * v; b.vy = Math.sin(a) * v; }
// a pocket about as far from the one as from the other
function roulPick(st) {
  const R = MODES.roulette.rand, L = st.pl.filter(s => !roulOut(s)); let best = null, bs = 1e9;
  for (const q of st.plates) { if (!roulSolid(q)) continue; const c = roulCentre(q), d = L.map(s => Math.hypot(s.X - c[0], s.Y - c[1])), near = Math.min(...d, 999), far = Math.max(...d, 0); let k = (far - near) + (near < 150 ? (150 - near) * 2 : 0) + (far > 520 ? far - 520 : 0) + R() * 110 + (q.wedge === st.last ? 160 : 0) + (q.ring ? 0 : 60); if (k < bs) { bs = k; best = q; } } return best || st.plates[0];
}
function roulCall(st, b) {
  const P = st.P, q = b.to, n = roulAt(P.safe, st.spin - 1), ok = p => roulSolid(p) && p.wedge === q.wedge; st.last = q.wedge; st.phase = 'set'; st.pt = 0; st.lock = roulAt(P.lock, st.spin - 1); b.st = 'set'; b.t = 0;
  st.lit = st.plates.filter(p => ok(p) && (n >= 4 || (n === 2 ? p.ring === q.ring : p === q))); st.call = { w: q.wedge, t: 0 }; if (P.flip) st.wt = st.wt.map(w => -w); if (P.flip) roulFx('flip', b); roulFx('call', b);
}
function roulPhase(st, dt, live) {
  const P = st.P, b = st.balls[0]; st.pt += dt;
  switch (st.phase) {
    case 'track': if (st.pt >= st.trackT && live) { st.phase = 'floor'; st.pt = 0; for (const q of st.balls) { q.st = 'floor'; q.t = 0; const a = q.phi, k = (ROUL.R - q.r - 2) / ROUL.trackR; q.X *= k; q.Y *= k; q.Z = 26; q.vx = -Math.cos(a) * 300; q.vy = -Math.sin(a) * 300; roulAim(st, q); } roulFx('floor', b); } break;
    case 'floor': if (st.pt >= st.floorT && live) { st.phase = 'hop'; st.pt = 0; b.st = 'hop'; b.t = 0; b.x0 = b.X; b.y0 = b.Y; b.n = 0; b.to = roulPick(st); for (const q of st.balls.slice(1)) { q.st = 'off'; q.t = 0; roulFx('puff', q); } } break;
    case 'hop': if (st.pt >= P.hopT && live) roulCall(st, b); break;
    case 'set': {
      const left = st.lock - st.pt, [cx, cy] = roulCentre(b.to); for (const q of st.plates) if (q.state === 'up' && !st.lit.includes(q) && left < P.warn) { q.state = 'warn'; q.t = 0; }
      if (Math.ceil(left * 2) !== st.beat) { st.beat = Math.ceil(left * 2); if (left > 0 && left < 1.6) roulFx('tick', st); }
      if (left <= 0 && live) { st.phase = 'hole'; st.pt = 0; const gone = st.plates.filter(q => q.state === 'warn'); if (P.lose) { const keep = st.plates.filter(q => q.state !== 'gone').length, R = MODES.roulette.rand; for (let i = 0; i < Math.min(P.lose, keep - 10); i++) gone.splice(Math.floor(R() * gone.length), 1)[0].doom = 1; for (const q of st.plates) if (q.doom && q.state === 'warn' && !gone.includes(q)) gone.push(q); } for (const q of gone) { const c = roulCentre(q); q.state = 'fall'; q.t = 0; q.vz = 0; q.d = Math.min(0.28, Math.hypot(c[0] - cx, c[1] - cy) / 2400); q.z = 0; } roulFx('drop', { cx, cy }); }
      break;
    }
    case 'hole': if (st.pt >= P.holeT && live && !st.over) { st.phase = 'rise'; st.pt = 0; st.call = null; st.lit = []; for (const q of st.plates) if (q.state === 'fall') { if (q.doom) { q.state = 'gone'; continue; } q.state = 'rise'; q.t = 0; q.z = -150; } roulFx('rise', st); } break;
    case 'rise': if (st.pt >= P.riseT && live) { for (const q of st.balls) q.st = 'gone'; roulSpin(st); } break;
  }
  for (const q of st.plates) {
    q.t += dt; q.lit += ((st.lit.includes(q) ? 1 : 0) - q.lit) * Math.min(1, dt * 14);
    if (q.state === 'fall') { if (q.t > q.d) { if (q.vz === 0) roulFx('plate', q); q.vz -= P.g * 0.9 * dt; q.z = Math.max(-420, q.z + q.vz * dt); } else q.z = 0; } else if (q.state === 'rise') { q.z += (0 - q.z) * Math.min(1, dt * 13); if (q.z > -1) { q.z = 0; q.state = 'up'; } } else if (q.state !== 'gone') q.z = 0;
  }
}
function roulPrize(st, dt) {
  const P = st.P, R = MODES.roulette.rand; if (st.prizeT > 0 && (st.prizeT -= dt) <= 0 && st.phase === 'track' || (st.prizeT <= 0 && st.prizeT > -9 && st.phase === 'floor' && !st.prize)) {
    st.prizeT = -99; const [a, b] = st.pl, L = st.plates.filter(roulSolid).map(q => roulCentre(q)).sort((p, q) => { const f = c => Math.abs(Math.hypot(c[0] - a.X, c[1] - a.Y) - Math.hypot(c[0] - b.X, c[1] - b.Y)); return f(p) - f(q); }), c = L[Math.floor(R() * Math.min(4, L.length))] || [0, 200], K = ['glove', 'balloon', 'shoes']; st.prizeN = (st.prizeN === undefined ? Math.floor(R() * 3) : st.prizeN + 1); st.prize = { kind: K[st.prizeN % 3], X: c[0], Y: c[1], z: 260, t: 0 }; roulFx('prizein', st.prize);
  }
  const q = st.prize; if (!q) return; q.t += dt; q.z = Math.max(0, q.z - 330 * dt); const w = st.w[Math.hypot(q.X, q.Y) < ROUL.mid ? 0 : 1] * dt, X = q.X; if (q.z <= 0) { q.X = X * Math.cos(w) - q.Y * Math.sin(w); q.Y = X * Math.sin(w) + q.Y * Math.cos(w); }
  if (q.z < 40) for (const s of st.pl) if (!roulOut(s) && s.st !== 'flat' && Math.hypot(s.X - q.X, s.Y - q.Y) < 40) { if (q.kind === 'shoes') s.shoes = P.shoesT; else s[q.kind] = 1; st.stat.prizes[s.id]++; st.prize = null; roulFx('prize', { s, kind: q.kind }); return; }
  if (q.z <= 0 && !roulSolid(roulPlateAt(q.X, q.Y))) { st.prize = null; roulFx('prizelost', q); }
}

function roulTick(dt, live) {
  const st = G.mst, P = st.P; st.t += dt; for (let i = 0; i < 2; i++) { st.w[i] += (st.wt[i] * (live ? 1 : 0.2) - st.w[i]) * Math.min(1, dt * (P.flip ? 5 : 2)); st.th[i] = roulWrap(st.th[i] + st.w[i] * dt); } if (st.call) st.call.t += dt;
  for (const q of st.props) { q.t = Math.max(0, q.t - dt * 3.5); if (q.ride) { const a = q.a + st.th[0]; q.X = Math.cos(a) * q.R; q.Y = Math.sin(a) * q.R; } }
  if (st.phase !== 'wait') roulPhase(st, dt, live); for (const b of st.balls) if (b.st !== 'gone') roulBall(st, b, dt, live); if (live) roulPrize(st, dt);
  for (const s of st.pl) roulMove(s, dt, live); if (live) roulMeet(st); roulSync();
  if (!live || st.over) return; const none = st.pl.filter(s => s.chips <= 0); if (!none.length) { st.endT = 0; return; } st.endT = (st.endT || 0) + dt;
  if (none.length === 2) { const d = st.pl[0].fellAt - st.pl[1].fellAt; if (Math.abs(d) < 0.06) { for (const s of st.pl) s.chips = 1; st.endT = 0; roulFx('both', st); return; } st.over = 1; matchRoundEnd(d > 0 ? 0 : 1, 'Both out! You held on longer.'); return; }
  if (st.endT > 0.55) { st.over = 1; matchRoundEnd(1 - none[0].id, (none[0].id ? 'Bo' : 'Pip') + ' ran out of chips!'); }
}
// the heroes' own bodies follow (bubbles, the outfit, the paint)
function roulSync() { for (const s of G.mst.pl) { const p = G.players[s.id], [x, y] = roulPt(s.X, s.Y, s.Z); p.x = x - p.w / 2; p.y = y - p.h; p.vx = s.st === 'run' ? s.vx || s.vy * 0.8 : 0; p.vy = 0; p.grounded = s.Z <= 0; if (Math.abs(s.dir[0]) > 0.2) p.face = Math.sign(s.dir[0]); p.alive = true; p.respawnT = 0; } }

MODES.roulette = {
  rand: Math.random, testOver: null, testTwist: null, testTouch: null,
  setup(st) {
    st.stat = { falls: [0, 0], knocks: [0, 0], bumps: [0, 0], boots: [0, 0], saves: [0, 0], hops: [0, 0], flats: [0, 0], leaps: [0, 0], prizes: [0, 0], spins: 0 };
    const mix = ['carousel', 'pinball', 'clock']; for (let i = 2; i > 0; i--) { const j = Math.floor(this.rand() * (i + 1)); [mix[i], mix[j]] = [mix[j], mix[i]]; } st.order = ['grand', ...mix, 'gold']; st.th = [0, 0]; st.lit = []; st.plates = roulPlates(); st.props = []; st.balls = [];
  },
  roundLines() { const st = G.mst, w = ROUL_WHEELS[st.twist], s = G.match.phase !== 'live' && st.pl && st.pl.find(q => q.balloon); return w ? [w.name, w.hint, s ? NAMES[s.id] + ' starts with a lucky balloon' : '', s ? s.id : -1] : null; },
  resetRound(n, info) {
    const st = G.mst, m = G.match; G.slow = 1; st.twist = info.suddenDeath ? 'sudden' : (this.testTwist || roulAt(st.order, n - 1)); const tw = ROUL_WHEELS[st.twist]; st.place = tw.place || st.twist; st.next = roulAt(st.order, n);
    const P = st.P = Object.assign({}, ROUL, tw.P, this.testOver || {}); st.plates = roulPlates(); st.th = [0, 0]; st.wt = P.rings ? [-P.w, P.w * 0.8] : [P.w, P.w]; st.w = [0, 0]; st.t = 0; st.spin = 0; st.phase = 'wait'; st.pt = 0; st.lit = []; st.balls = []; st.call = null; st.prize = null; st.prizeT = -99; st.over = 0; st.endT = 0; st.last = -1; st.mark = n & 1; st.beat = 0;
    st.props = P.animals ? [0, 1, 2, 3].map(i => ({ kind: 'animal', i, ride: 1, a: Math.PI / 4 + i * Math.PI / 2, R: 246, X: 0, Y: 0, r: 25, kick: 190, t: 0, on() { return roulSolid(roulPlateAt(this.X, this.Y)); } })) : P.bumpers ? [0, 1, 2].map(i => { const a = Math.PI / 2 + i * ROUL_TAU / 3; return { kind: 'bumper', i, X: Math.cos(a) * 250, Y: Math.sin(a) * 250, r: 34, kick: 390, t: 0 }; }) : [];
    for (const q of st.props) if (q.ride) { q.X = Math.cos(q.a) * q.R; q.Y = Math.sin(q.a) * q.R; }
    st.pl = [0, 1].map(k => roulPl(k)); const behind = [m.wins[1] - m.wins[0], m.wins[0] - m.wins[1]]; for (const k of [0, 1]) if (!info.suddenDeath && behind[k] >= 2) st.pl[k].balloon = 1; // (two rounds behind: a lucky balloon to start with)
    ROULA.round(st); roulSync(); this.cam(true);
  },
  go() { roulSpin(G.mst); },
  step(dt) { roulTick(dt, true); this.cam(false); },
  idle(dt) { const st = G.mst; if (!st.pl) return; if (G.match.phase === 'end') roulTick(dt, false); else roulSync(); this.cam(false); },
  cam(wide) {
    const st = G.mst, m = G.match, pts = st.pl.filter(s => !roulOut(s)).map(s => roulPt(s.X, s.Y)), E = [ROUL.X, ROUL.Y - 6]; for (const q of st.lit) pts.push(roulPt(...roulCentre(q))); for (const b of st.balls) if (b.st === 'floor' || b.st === 'hop') pts.push(roulPt(b.X, b.Y)); if (!pts.length) pts.push(E);
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys); let w = clamp(Math.max(x1 - x0 + 320, (y1 - y0 + 240) * 1.78), 930, 1100), cx = (x0 + x1) / 2 * 0.72 + E[0] * 0.28, cy = (y0 + y1) / 2 * 0.66 + E[1] * 0.34 - 24;
    if (wide || (m && (m.phase === 'ready' || (m.phase === 'count' && m.t < 1.2)))) { w = 1430; cx = E[0]; cy = E[1] - 44; } else if (st.phase === 'track') { w = Math.max(w, 1060); cy = E[1] - 10; } const h = w * 0.5625; Cam.show(cx - w / 2, cy - h / 2, w, h, 0.2);
  },
  tiebreak() { const s = G.mst.stat; return s.knocks[0] !== s.knocks[1] ? { winner: s.knocks[0] > s.knocks[1] ? 0 : 1, reason: 'Most knock-downs this match!' } : s.bumps[0] !== s.bumps[1] ? { winner: s.bumps[0] > s.bumps[1] ? 0 : 1, reason: 'Most bumps this match!' } : -1; },
  backdrop() { const st = G.mst; if (!st || !st.pl) return true; if (!Cam.shot) { this.cam(true); const t = Cam.want(); Cam.cx = t.cx; Cam.cy = t.cy; Cam._z = t.z; Cam.place(); } ctx.save(); Cam.apply(); ROULA.scene(st); ctx.restore(); return true; },
  draw() { if (!G.mst.pl) return; ROULA.world(G.mst); for (const p of G.players) p.hide = true; },
  drawTop() { for (const p of G.players) p.hide = false; ROULA.top(G.mst); },
  hud() { ROULA.hud(G.mst); },
  stats() {
    const s = G.mst.stat, all = [{ label: 'Bumps', values: s.bumps.slice() }, { label: 'Knocked down', values: s.knocks.slice() }, { label: 'Last-second saves', values: s.saves.slice() }, { label: 'Ball hops', values: s.hops.slice() }, { label: 'Flattened', values: s.flats.slice() }], T2 = all.filter((t, i) => i < 1 || t.values[0] + t.values[1] > 0);
    return [...(T2.length < 2 ? all.slice(0, 2) : T2.slice(0, 4)), 'Spins in all: ' + s.spins];
  },
  test: { ROUL, WHEELS: ROUL_WHEELS, near: (x, y, i, f) => roulNear(x, y, i, f), centre: q => roulCentre(q), solid: q => roulSolid(q), at: (x, y) => roulPlateAt(x, y), out: s => roulOut(s) },
};

{
  const rows = Array.from({ length: 30 }, () => '.'.repeat(48)); rows[15] = '.'.repeat(18) + '1' + '.'.repeat(10) + '2' + '.'.repeat(18);
  Object.assign(LEVELS.find(l => l.name === 'Roulette Wheel'), {
    map: rows, drawn: true, big: true, ownStep: true, noFalls: true, signs: [], recordName: 'Roulette Wheel 2', outfit: 'casino', match: { bestOf: 5 }, cam: { zoom: 1.3, min: 0.66, look: 0, leash: false }, act: { label: 'leap' },
    legend: { pip: '<kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> run', bo: '<kbd>↑</kbd><kbd>←</kbd><kbd>↓</kbd><kbd>→</kbd> run', pad: 'stick: run, <span data-glyph="a"></span> or' },
    tip: 'Stand on the colour the ball picks before the rest falls away! Three falls and the round is lost.', howTo: ['Leap over the ball, over a gap, or right into the other one.'],
  });
}
Object.assign(Sfx.extra, {
  roulLeap(p) { this.tone(300 * p, 0.16, 'triangle', 0.05, 620 * p); this.noise(0.12, { f: 900, to: 2400, vol: 0.05 }); }, roulHuff(p) { this.noise(0.08, { f: 700, to: 400, vol: 0.05 }); },
  roulBump(p) { this.tone(160 * p, 0.16, 'triangle', 0.11, 70); this.noise(0.12, { f: 1500, to: 240, vol: 0.15 }); this.tone(620, 0.06, 'square', 0.025, 300); }, roulGlove() { this.tone(110, 0.34, 'triangle', 0.14, 40); this.noise(0.3, { f: 2200, to: 160, vol: 0.24 }); this.tone(900, 0.2, 'square', 0.03, 240, 0.03); },
  roulClash() { this.tone(980, 0.08, 'square', 0.035, 520); this.noise(0.1, { f: 3200, to: 900, vol: 0.1 }); }, roulBoot(p) { this.tone(520 * p, 0.1, 'square', 0.04, 180); this.noise(0.1, { f: 1200, to: 300, vol: 0.12 }); },
  roulFall(p) { this.tone(1100 * p, 0.75, 'sine', 0.07, 130 * p); this.tone(90, 0.2, 'triangle', 0.09, 40, 0.72); }, roulPop() { this.noise(0.3, { f: 300, to: 2600, vol: 0.2 }); this.tone(180, 0.3, 'triangle', 0.09, 720); },
  roulGrab(p) { this.tone(700 * p, 0.06, 'triangle', 0.05, 560); this.tone(640 * p, 0.06, 'triangle', 0.05, 500, 0.12); }, roulPhew(p) { this.tone(520 * p, 0.08, 'triangle', 0.05, 780 * p); this.tone(780 * p, 0.14, 'triangle', 0.045, 1040 * p, 0.08); },
  roulLaunch() { this.noise(0.5, { f: 240, to: 900, vol: 0.14 }); this.tone(196, 0.3, 'triangle', 0.06, 392); }, roulRattle() { this.tone(1300 + Math.random() * 300, 0.035, 'square', 0.02, 700); this.noise(0.05, { f: 500, to: 200, vol: 0.08 }); },
  roulRumble() { this.noise(0.4, { f: 200, to: 90, vol: 0.2 }); this.tone(70, 0.3, 'triangle', 0.09, 46); }, roulBonk() { this.tone(210, 0.12, 'triangle', 0.09, 110); this.tone(1050, 0.05, 'square', 0.025, 640); }, roulFlat() { this.tone(420, 0.3, 'sawtooth', 0.05, 70); this.noise(0.24, { f: 700, to: 90, vol: 0.2 }); },
  roulClack(p) { this.tone(900 * p, 0.05, 'square', 0.04, 480); this.tone(300 * p, 0.08, 'triangle', 0.06, 180); }, roulCall() { [523, 659, 784, 1046].forEach((f, i) => this.tone(f, 0.16, 'triangle', 0.06, null, i * 0.055)); this.tone(1568, 0.3, 'sine', 0.03, null, 0.24); }, roulTick(p) { this.tone(1180 * p, 0.05, 'square', 0.035); },
  roulDrop() { this.noise(0.8, { f: 700, to: 60, vol: 0.28 }); this.tone(120, 0.6, 'sawtooth', 0.06, 36); }, roulPlate() { this.tone(240, 0.12, 'square', 0.02, 90); }, roulRise() { this.tone(160, 0.35, 'triangle', 0.07, 420); this.noise(0.3, { f: 300, to: 1200, vol: 0.09 }); },
  roulPrizeIn() { [784, 988, 1175].forEach((f, i) => this.tone(f, 0.1, 'triangle', 0.035, null, i * 0.09)); }, roulPrize(p) { [523, 659, 784, 1046].forEach((f, i) => this.tone(f * p, 0.12, 'square', 0.03, null, i * 0.06)); }, roulBalloon() { this.tone(300, 0.5, 'sine', 0.07, 900); }, roulOver(p) { this.tone(660 * p, 0.1, 'triangle', 0.045, 1320 * p); },
  roulBoing(p) { this.tone(220 * p, 0.22, 'sine', 0.09, 660 * p); this.tone(1318, 0.08, 'triangle', 0.03, null, 0.03); }, roulNeigh(p) { this.tone(740 * p, 0.12, 'triangle', 0.05, 990 * p); this.tone(990 * p, 0.12, 'triangle', 0.04, 740 * p, 0.1); }, roulFlip() { this.tone(300, 0.5, 'sawtooth', 0.035, 120); this.noise(0.5, { f: 1800, to: 500, vol: 0.08 }); },
});
/* ===== end of the rules ===== */
