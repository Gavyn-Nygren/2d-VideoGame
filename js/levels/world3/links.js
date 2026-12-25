/* Pip & Bo - World 3 Fairway Fun: the golf engine of all four levels (Dec 2026). One player swings, the other IS the ball,
   on one long course they cross together: tee, fairway, green, a ride in the cart, and on to the next flag. The roles
   stay the same for the whole level (Pip swings in 3-1 and 3-3, Bo in 3-2 and 3-4).

   Nobody waits: while the golfer turns the shot, the ball leans to choose the spin; as the club comes down the ball
   can tuck in for a perfect hit; and in flight the ball steers on puffs of air while the golfer works the hole's machine
   (sprinklers, air pump, mill brake, portal switch) with the same button.

   A course (js/levels/world3/<level>.js) registers with  linksCourse('Level name', { golfer, w, h, sea, build(C), ... })
   and build(C) lays it out in level px:
     C.land({ pts: [[x, y], ...], bot, under, surf: [[x0, x1, 'green']], mat })   ground: its top line (smooth through the
                              points), down to bot, or a floating island with an underside; mat = how it is painted
     C.hole({ name, sub, par, tee: x, cup: x, y, drop: [x, ...], ride: [[x, y], ...] })   y = roughly how high its ground is
     C.stars(x0, y0, x1, y1, n, bow)     a line of stars, bowed up by `bow` px;  C.star(x, y)
     C.ring(x, y)                        a hoop that fills the ball's puff
     C.wind({ x0, y0, x1, y1, ax, ay, gust })    C.jet(x, h)    C.tube({ x, y, r, dur, out: [x, y, vx, vy] })
     C.hole's ride may have a point [x, y, 1]: the cart is there at once (through a door)
     C.bodies.push({ near(w, b), touch(C, w, b, dt, ev) })      anything that moves: boats, sails, cushions
   suit: what the ball wears (LK_SUITS); cam(st, x, y, z) -> [x, y, z, speed] or nothing: another camera in flight.
   The machine: mach { word, hold, tank }, its state in the world w: w.on, w.tap (seconds since the last press), w.tank,
   and w.v[] for the course's own numbers (sail angles ...), moved on by course.world(C, w, dt).
   The ball's own move: trick { word }, done by course.air(C, w, b, dt, c, ev) every step -> how much gravity pulls, or true
   when the course moved the ball itself (it hangs on to something).

   The ball's physics are pure: lkBall(C, w, b, dt, c, ev) reads the world and the ball's wishes c and tells ev what
   happened. The dotted line, the computer players and the game all run this same code. */
'use strict';

const LK = {
  r: 12, g: 1000, vmax: 920, putt: 560, steer: 640, steerG: 300, fuel: 0.6, charge: 1.2, maxS: 8,
  sweet: 0.17, swing: 0.2, rest: 0.2, flyMax: 15, cup: 18, scale: 1.3, bin: 60,
};
// how each kind of ground treats the ball: how fast it stops rolling, how much it bounces, how much it grips
const LK_SURF = {
  fair: { roll: 430, e: 0.38, grip: 0.24 }, rough: { roll: 1100, e: 0.2, grip: 0.42 }, green: { roll: 190, e: 0.24, grip: 0.3 }, tee: { roll: 450, e: 0.28, grip: 0.3 },
  sand: { roll: 2600, e: 0.04, grip: 0.7 }, rock: { roll: 460, e: 0.5, grip: 0.12 }, wood: { roll: 330, e: 0.42, grip: 0.12 }, cloth: { roll: 400, e: 0.72, grip: 0.05 },
  air: { roll: 320, e: 0.86, grip: 0.04 }, stone: { roll: 430, e: 0.42, grip: 0.18 }, glass: { roll: 120, e: 0.5, grip: 0.04 },
};
const LINKS = {}, LK_GOLD = C.gold;     // (C is a course in here)
function linksCourse(name, o) { LINKS[name] = o; }
const lkS = () => G.mst;
// the empty map a course is laid out on (its ground is not made of tiles)
const lkMap = (w, h) => { const c = Math.ceil(w / T), r = Math.ceil(h / T), m = Array.from({ length: r }, () => '.'.repeat(c)); m[2] = '..12' + '.'.repeat(c - 4); return m; };

/* ---------- building a course ---------- */
// a smooth line through points that never overshoots them (so a flat green stays flat): f(x)
function lkCurve(P) {
  const n = P.length, d = [], m = new Array(n).fill(0);
  for (let i = 0; i < n - 1; i++) d.push((P[i + 1][1] - P[i][1]) / Math.max(1e-3, P[i + 1][0] - P[i][0]));
  for (let i = 1; i < n - 1; i++) m[i] = d[i - 1] * d[i] <= 0 ? 0 : 2 * d[i - 1] * d[i] / (d[i - 1] + d[i]);
  return x => {
    if (x <= P[0][0]) return P[0][1]; if (x >= P[n - 1][0]) return P[n - 1][1];
    let i = 0, j = n - 1; while (j - i > 1) { const k = (i + j) >> 1; if (P[k][0] <= x) i = k; else j = k; }
    const h = P[i + 1][0] - P[i][0], t = (x - P[i][0]) / h, t2 = t * t, t3 = t2 * t;
    return (2 * t3 - 3 * t2 + 1) * P[i][1] + (t3 - 2 * t2 + t) * h * m[i] + (-2 * t3 + 3 * t2) * P[i + 1][1] + (t3 - t2) * h * m[i + 1];
  };
}
function lkBuild(def) {
  const C = Object.assign({ lands: [], segs: [], bins: [], holes: [], starsAt: [], rings: [], jets: [], winds: [], bodies: [], tubes: [], props: [], props2: [], dx: 0 }, def);
  // (C.dx: moves what comes after it along the course, so a hole can be slipped in between)
  C.land = o => {
    if (C.dx) { const m = q => q && q.map(p => [p[0] + C.dx, ...p.slice(1)]); o = Object.assign({}, o, { pts: m(o.pts), under: m(o.under), surf: o.surf && o.surf.map(([a, b, k]) => [a + C.dx, b + C.dx, k]) }); if (!o.under) delete o.under; if (!o.surf) delete o.surf; }
    const x0 = o.pts[0][0], x1 = o.pts[o.pts.length - 1][0], f = lkCurve(o.pts), step = 10, n = Math.round((x1 - x0) / step), top = [];
    for (let i = 0; i <= n; i++) { const x = i === n ? x1 : x0 + i * step; top.push([x, f(x)]); }
    const L = Object.assign({ x0, x1, f, top, id: C.lands.length, bot: C.h + 60, surf: [], mat: 'land' }, o);
    L.kind = x => { for (const [a, b, k] of L.surf) if (x >= a && x < b) return k; return L.base || 'fair'; };
    if (o.under) { const u = lkCurve(o.under); L.un = u; }
    C.lands.push(L); return L;
  };
  C.topAt = (x, from = -1e9) => { let y = Infinity; for (const L of C.lands) if (x >= L.x0 && x <= L.x1) { const q = L.f(x); if (q >= from && q < y) y = q; } return y; };
  C.landAt = (x, y) => { let best = null, d = 1e9; for (const L of C.lands) if (x >= L.x0 && x <= L.x1) { const q = Math.abs(L.f(x) - y); if (q < d) { d = q; best = L; } } return best; };
  C.hole = o => { const h = Object.assign({ par: 3, drop: [], i: C.holes.length }, o); h.tee += C.dx; h.cup += C.dx; h.drop = h.drop.map(x => x + C.dx); h.ty = C.landAt(h.tee, h.y).f(h.tee); h.land = C.landAt(h.cup, h.cy || h.y); h.cy = h.land.f(h.cup); C.holes.push(h); return h; };
  C.star = (x, y) => C.starsAt.push({ x: x + C.dx, y });
  C.stars = (x0, y0, x1, y1, n, bow = 0) => { for (let i = 0; i < n; i++) { const t = n < 2 ? 0.5 : i / (n - 1); C.star(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t - bow * 4 * t * (1 - t)); } };
  C.ring = (x, y) => C.rings.push({ x: x + C.dx, y, i: C.rings.length });
  C.wind = o => C.winds.push(Object.assign({}, o, { x0: o.x0 + C.dx, x1: o.x1 + C.dx }));
  C.jet = (x, h, y) => C.jets.push({ x: x += C.dx, y: y === undefined ? C.topAt(x) : y, h });
  C.tube = o => C.tubes.push(Object.assign({ i: C.tubes.length }, o, { x: o.x + C.dx, out: [o.out[0] + C.dx, ...o.out.slice(1)] }));
  C.wall = (pts, s, thick = 0) => { for (let i = 0; i + 1 < pts.length; i++) C.segs.push([pts[i][0] + C.dx, pts[i][1], pts[i + 1][0] + C.dx, pts[i + 1][1], LK_SURF[s] || LK_SURF.wood, s, thick]); };
  def.build(C);
  // the ground as segments, with the cups cut out of it
  for (const L of C.lands) {
    const cups = C.holes.filter(h => h.land === L).map(h => h.cup), put = (x0, y0, x1, y1, k) => C.segs.push([x0, y0, x1, y1, LK_SURF[k], k, 0]);
    for (let i = 0; i + 1 < L.top.length; i++) {
      let [xa, ya] = L.top[i]; const [xb, yb] = L.top[i + 1], k = L.kind((xa + xb) / 2), cup = cups.find(c => c + LK.cup > xa && c - LK.cup < xb);
      if (cup === undefined) { put(xa, ya, xb, yb, k); continue; }
      if (cup - LK.cup > xa) put(xa, ya, cup - LK.cup, L.f(cup - LK.cup), k);
      if (cup + LK.cup < xb) put(cup + LK.cup, L.f(cup + LK.cup), xb, yb, k);
    }
    const a = L.top[0], z = L.top[L.top.length - 1], ub = x => (L.un ? L.un(x) : L.bot), side = L.side || 'rock';
    put(a[0], ub(a[0]), a[0], a[1], side); put(z[0], z[1], z[0], ub(z[0]), side);
    if (L.un) for (let i = 0; i + 1 < L.top.length; i++) put(L.top[i + 1][0], L.un(L.top[i + 1][0]), L.top[i][0], L.un(L.top[i][0]), side);
  }
  const nb = Math.ceil(C.w / LK.bin) + 2; for (let i = 0; i < nb; i++) C.bins.push({ s: [], y0: Infinity, y1: -Infinity, t: [] });
  for (const s of C.segs) { const a = Math.floor((Math.min(s[0], s[2]) - LK.r - s[6]) / LK.bin), b = Math.floor((Math.max(s[0], s[2]) + LK.r + s[6]) / LK.bin); for (let i = Math.max(0, a); i <= Math.min(nb - 1, b); i++) { const q = C.bins[i]; q.s.push(s); q.y0 = Math.min(q.y0, s[1], s[3]); q.y1 = Math.max(q.y1, s[1], s[3]); } }
  C.starsAt.forEach((s, i) => { s.i = i; const k = Math.floor(s.x / LK.bin); for (let j = k - 1; j <= k + 1; j++) if (C.bins[j]) C.bins[j].t.push(s); });
  return C;
}

/* ---------- the world: what moves by itself, and the golfer's machine ---------- */
function lkNewWorld(C) { return Object.assign({ t: 0, on: false, was: false, tap: 9, tank: 1, taps: 0, v: [] }, C.start ? C.start(C) : null); }
const lkCopyW = w => Object.assign({}, w, { v: w.v.slice() });
function lkWorld(C, w, dt, press) {
  w.t += dt; w.tap += dt; const M = C.mach || {};
  if (press && !w.was && (!M.cd || w.tap > M.cd)) { w.tap = 0; w.taps++; }
  w.was = press;
  if (M.tank) { w.on = press && w.tank > 0 && !(w.dry && w.tank < 0.25); if (press && w.tank <= 0) w.dry = true; if (w.on) { w.dry = false; w.tank = Math.max(0, w.tank - dt / M.tank); } else w.tank = Math.min(1, w.tank + dt / (M.fill || 2.2)); } else w.on = press;
  if (C.world) C.world(C, w, dt);
}

/* ---------- the ball ---------- */
const lkNewBall = (x, y) => ({ x, y, vx: 0, vy: 0, dir: 1, top: 0, fuel: 1, fly: 0, rest: 0, ground: false, surf: null, skips: 0, open: 0, rot: 0, tube: -1, tubeT: 0, cd: 0, ring: -1, jet: 0, hold: null, last: 0, hcd: 0, boing: 0, sx: x, sy: y, still: 0, puff: false, nx: 0, ny: -1, up: 1 }); // (up: -1 where things fall upwards)
const LK_IDLE = { ax: 0, ay: 0, trick: false };
let lkWork = 0;                       // sub-steps run so far (the computer players keep their thinking inside a budget)
// the ball meets a line with a round edge; (u0x, u0y) and (u1x, u1y): how fast its two ends move
function lkCap(b, x0, y0, x1, y1, rad, S, name, ev, u0x = 0, u0y = 0, u1x = 0, u1y = 0) {
  const dx = x1 - x0, dy = y1 - y0, l2 = dx * dx + dy * dy, t = l2 ? clamp(((b.x - x0) * dx + (b.y - y0) * dy) / l2, 0, 1) : 0, qx = x0 + dx * t, qy = y0 + dy * t;
  let nx = b.x - qx, ny = b.y - qy, d = Math.hypot(nx, ny); const R = LK.r + rad; if (d >= R) return false;
  if (d < 1e-6) { const l = Math.sqrt(l2) || 1; nx = dy / l; ny = -dx / l; d = 0; } else { nx /= d; ny /= d; }
  b.x = qx + nx * R; b.y = qy + ny * R;
  const ux = u0x + (u1x - u0x) * t, uy = u0y + (u1y - u0y) * t, rx = b.vx - ux, ry = b.vy - uy, vn = rx * nx + ry * ny;
  if (ny * b.up < -0.5) { b.ground = true; b.surf = S; b.sname = name; b.nx = nx; b.ny = ny; b.ux = ux; }
  if (vn >= 0) return true;
  const hard = vn < -80, e = hard ? S.e * (b.top < 0 ? 0.72 : 1) : 0, tx = -ny, ty = nx, fwd = tx * b.dir < 0 ? -1 : 1; let vt = rx * tx + ry * ty;
  if (hard) { // a bounce: grip, and the spin bites (topspin runs on, backspin holds it back)
    vt *= 1 - S.grip; if (b.top && ny < -0.4) { vt = b.top > 0 ? vt + fwd * 70 * b.top : vt * 0.55 - fwd * 26; b.top *= 0.6; if (Math.abs(b.top) < 0.2) b.top = 0; }
    if (ev) ev.bounce(b, nx, ny, -vn, name);
  }
  b.vx = ux + tx * vt - nx * e * vn; b.vy = uy + ty * vt - ny * e * vn;
  return true;
}
// one step: null while it flies or rolls, else 'cup', 'water', 'out' or 'rest'
function lkBall(C, w, b, dt, c, ev) {
  b.fly += dt; b.cd -= dt;
  if (b.tubeT > 0) { const q = C.tubes[b.tube]; b.tubeT -= dt; b.x = q.x; b.y = q.y; if (b.tubeT <= 0) { [b.x, b.y, b.vx, b.vy] = q.out; b.cd = 0.5; if (ev) ev.tubeOut(b, q); } return null; }
  let g = 1; b.puff = false;
  if (C.air) { const q = C.air(C, w, b, dt, c, ev); if (q === true) return null; if (typeof q === 'string') return q; if (q !== undefined) g = q; }
  // puffs of air: the ball steers itself, as long as it has breath
  if ((c.ax || c.ay) && b.fuel > 0) {
    const m = Math.hypot(c.ax, c.ay), a = (b.ground ? LK.steerG : LK.steer) / m; b.vx += c.ax * a * dt; b.vy += c.ay * a * dt; b.fuel = Math.max(0, b.fuel - dt / LK.fuel); b.puff = true;
  }
  for (const q of C.winds) if (b.x > q.x0 && b.x < q.x1 && b.y > q.y0 && b.y < q.y1 && !(b.ground && !q.low)) { const k = (q.gust ? q.gust(w.t) : 1) * (1 + b.open); b.vx += (q.ax || 0) * k * dt; b.vy += (q.ay || 0) * k * dt; }
  b.jet = 0;
  if (w.on) for (const j of C.jets) if (Math.abs(b.x - j.x) < 30 && b.y < j.y + 4 && b.y > j.y - j.h) { const k = clamp((b.y - (j.y - j.h)) / 70, 0, 1); b.vy += (-560 * k - b.vy) * Math.min(1, dt * 7 * (0.35 + 0.65 * k)); b.jet = 1; if (ev) ev.jet(b, j); }
  if (b.top && !b.ground) b.vy += b.top * Math.abs(b.vx) * 0.2 * dt; // spin lifts or dips it
  b.vy += LK.g * g * dt; const dr = 1 - 0.07 * dt; b.vx *= dr; b.vy *= dr;
  const sp = Math.hypot(b.vx, b.vy), n = Math.max(1, Math.ceil(sp * dt / 6)), h = dt / n; b.ground = false; lkWork += n;
  for (let i = 0; i < n; i++) {
    b.x += b.vx * h; b.y += b.vy * h;
    const q = C.bins[Math.floor(b.x / LK.bin)]; if (!q) return 'out';
    if (b.y + LK.r > q.y0 && b.y - LK.r < q.y1) for (const s of q.s) {
      if ((s[1] < s[3] ? s[1] : s[3]) - s[6] - LK.r > b.y || (s[1] > s[3] ? s[1] : s[3]) + s[6] + LK.r < b.y) continue;
      lkCap(b, s[0], s[1], s[2], s[3], s[6], s[4], s[5], ev);
    }
    for (const o of C.bodies) if (o.near(w, b)) o.touch(C, w, b, h, ev);
  }
  // the cup: a slow ball drops in, a fast one only rattles it
  const H = C.holes[w.hole || 0], dx = b.x - H.cup;
  if (Math.abs(dx) < LK.cup + 2 && Math.abs(b.y + LK.r - H.cy) < 26) { const v = Math.hypot(b.vx, b.vy); if (b.y > H.cy - 2 || v < 560 && b.y + LK.r > H.cy - 5) return 'cup'; }
  if (b.ground && Math.abs(dx) < 90 && Math.abs(b.y + LK.r - H.cy) < 40 && Math.abs(b.vx) < 170) b.vx -= Math.sign(dx) * 200 * dt; // the green dips a little towards it
  for (const t of C.tubes) if (b.cd <= 0 && Math.hypot(b.x - t.x, b.y - t.y) < t.r) { b.tube = t.i; b.tubeT = t.dur; if (ev) ev.tube(b, t); return null; }
  if (C.sea && b.y + LK.r * 0.4 > C.sea(b.x, w.t)) { // water: a flat, fast ball skips off it
    const flat = b.vy < Math.abs(b.vx) * (b.top > 0 ? 1.05 : b.top < 0 ? 0.36 : 0.66);
    if (Math.abs(b.vx) > 250 && flat && b.vy > 0 && b.skips < 9) { b.y = C.sea(b.x, w.t) - LK.r * 0.4; b.vy = -b.vy * 0.6 - 60; b.vx *= b.top > 0 ? 0.95 : 0.86; b.skips++; if (ev) ev.skip(b); } else return 'water';
  }
  if (b.y > C.h + 40 || b.x < 20 || b.x > C.w - 20) return 'out';
  if (b.ground) { const f = b.surf.roll * (b.top > 0 ? 0.6 : b.top < 0 ? 1.7 : 1) * dt, v = b.vx * -b.ny + b.vy * b.nx, k = Math.abs(v) <= f ? 0 : 1 - f / Math.abs(v); b.vx *= k; b.vy *= k; }
  b.rot += b.vx * dt / LK.r;
  if (b.ground && Math.hypot(b.vx, b.vy) < 26) b.rest += dt; else b.rest = 0;
  // (wedged between two things it touches no ground, but it lies still all the same)
  if (Math.abs(b.x - b.sx) + Math.abs(b.y - b.sy) > 7 || b.jet) { b.sx = b.x; b.sy = b.y; b.still = 0; } else b.still += dt;
  if (b.fly > LK.flyMax) return b.ground || b.still > 0.3 ? 'rest' : 'out';
  return b.rest > LK.rest || b.still > 1 ? 'rest' : null;
}
// play a shot out on a copy of the world. pts: collects the path. plan(b, w, t) -> wishes with .mach (else nobody helps)
function lkSim(C, w0, b0, o = {}) {
  const w = lkCopyW(w0), b = Object.assign({}, b0), dt = o.dt || DT, max = o.max || LK.flyMax; let t = 0, k = null, bumps = 0, m = 0;
  while (t < max) {
    const c = o.plan ? o.plan(b, w, t) : LK_IDLE; lkWorld(C, w, dt, !!c.mach); const g = b.ground; k = lkBall(C, w, b, dt, c, null); t += dt;
    if (o.pts && ++m % 5 === 0) o.pts.push(b.x, b.y); if (b.ground && !g) { bumps++; if (o.hops && bumps >= o.hops) break; }
    if (o.each) o.each(b, w); if (k) break;
  }
  return { k: k || 'air', x: b.x, y: b.y, t, b, w };
}
// the ball as it leaves the club. aim: degrees, 0 = right, 90 = up, 180 = left
function lkLaunch(st, aim, pow, top) {
  const C = st.C, b = lkNewBall(st.b.x, st.b.y), dir = Math.cos(aim * Math.PI / 180) >= 0 ? 1 : -1, v = 40 + (st.putt ? LK.putt : LK.vmax) * pow; let vx = Math.cos(aim * Math.PI / 180) * v, vy = -Math.sin(aim * Math.PI / 180) * v;
  const y1 = C.topAt(st.b.x + dir * 16, st.b.y - 10), s = Math.atan2((isFinite(y1) ? y1 : st.b.y + LK.r) - (st.b.y + LK.r), dir * 16); // never into the ground: along it at the lowest
  const up = Math.atan2(vy, vx), lim = dir > 0 ? s : s; if (dir > 0 ? up > lim : lkNorm(up - lim) < 0) { vx = Math.cos(lim) * v; vy = Math.sin(lim) * v; }
  b.vx = vx; b.vy = vy; b.dir = dir; b.top = top; b.y -= 1; return b;
}
const lkNorm = a => { while (a > Math.PI) a -= 2 * Math.PI; while (a < -Math.PI) a += 2 * Math.PI; return a; };

/* ---------- a round ---------- */
const lkParked = H => H.cart ? H.cart + H.cup : H.cup + 128;   // the cart waits just past each green
// a ball starts afresh for every shot: whatever a course has written on it (a ride through the last doors, rounds in the Well) is gone
const lkFresh = (b, q) => { for (const k in b) if (!(k in q)) delete b[k]; return Object.assign(b, q, { rot: b.rot }); };
function lkAt(st, x, y) { lkFresh(st.b, lkNewBall(x, y)); st.b.surf = null; }
function lkStartHole(st, k) {
  const C = st.C, H = C.holes[k]; st.hole = k; st.w.hole = k; st.H = H; st.strokes[k] = 0; st.miss = 0; st.last = null; lkAt(st, H.tee, H.ty - LK.r); lkReady(st);
  HUD.chapter(H.name, (H.sub ? H.sub + ' · ' : '') + 'Par ' + H.par); if (k || G.introT <= 0) st.look = { t: 0, dur: 2.7 }; else st.look = { t: 0, dur: 3.1, first: true };
}
const lkDir = st => (Math.cos(st.aim * Math.PI / 180) >= 0 ? 1 : -1);
// the ball lies still: the golfer steps up to it
function lkReady(st) {
  const C = st.C, b = st.b, H = st.H; b.vx = b.vy = 0; b.fuel = 1; b.open = 0; b.hold = null;
  const land = C.landAt(b.x, b.y + LK.r), dx = H.cup - b.x, same = land === H.land;
  st.putt = same && land.kind(b.x) === 'green' && Math.abs(dx) < 420 && Math.abs(H.cy - b.y) < 90; const r = dx >= 0; st.aim = st.putt ? (r ? 3 : 177) : r ? 45 : 135;
  st.phase = 'aim'; st.pt = 0; st.charging = false; st.power = 0; st.powT = 0; st.lean = 0; st.golfer = lkSpot(st); st.hop = null; st.held = 0; st.predT = 0;
}
// where the golfer stands: behind the ball, seen from where it should go
function lkSpot(st) {
  const C = st.C, b = st.b, d = lkDir(st), x = b.x - d * 27, y = C.topAt(x, b.y - 26), at = b.y + LK.r; return { x: Math.abs(y - at) < 34 ? x : b.x - d * 12, y: Math.abs(y - at) < 34 ? y : at, face: d };
}
function lkWalk(st) {
  const was = st.golfer; lkReady(st); const to = st.golfer, d = Math.hypot(to.x - was.x, to.y - was.y); if (d < 14) return; st.phase = 'walk'; st.hop = { fx: was.x, fy: was.y, to, t: 0, dur: clamp(d / 1500 + 0.28, 0.35, 0.95), h: Math.min(170, d * 0.2) + 14 }; Sfx.play('lkHop');
}
function lkHit(st) {
  const g = st.C.golfer, bl = 1 - g, shot = lkLaunch(st, st.aim, st.power, st.lean); st.from = { x: st.b.x, y: st.b.y }; lkFresh(st.b, shot); st.strokes[st.hole]++; st.phase = 'fly'; st.pt = 0; st.hitT = 0; st.lastPow = st.power; st.lastAim = st.aim;
  const ok = Math.abs(st.t - st.tuckT) < LK.sweet; st.perfect = ok; if (ok) { st.b.fuel = 1.5; st.perfects++; }
  const a = Math.atan2(st.b.vy, st.b.vx); Sfx.play(st.putt ? 'lkTap' : 'lkHit', st.power); FX.hit(st.b.x, st.b.y + 4, { k: 0.25 + st.power * 0.7, dir: a, col: ok ? '#fff2a8' : '#ffffff' }); FX.dust(st.b.x, st.b.y + LK.r, -Math.sign(st.b.vx), 5); if (!st.putt && st.power > 0.3) FX.leaves(st.b.x - 4, st.b.y + 10, 5, ['#7cc94e', '#5fae3f', '#c99a5a']);
  if (ok) { FX.word('Perfect!', st.b.x, st.b.y - 40, LK_GOLD, 22); Sfx.play('lkPerfect'); } rumble(g, 0.25 + 0.5 * st.power, 0.5, 110); rumble(bl, 0.4, 0.6, 90);
}
function lkMiss(st, kind) {
  const b = st.b; st.miss++; st.splashes += kind === 'water' ? 1 : 0; st.strokes[st.hole]++; st.phase = 'miss'; st.pt = 0; st.missKind = kind; b.vx = b.vy = 0;
  if (kind === 'water') { Sfx.play('splash'); FX.splash(b.x, b.y, 1.8); FX.ring(b.x, b.y, 60, '#ffffff', 5, 0.5); } else { Sfx.play('die'); } FX.word(kind === 'water' ? 'Splash! +1' : 'Lost! +1', b.x, Math.min(b.y - 30, Cam.y + Cam.view().h - 60), '#ffffff', 22); rumble(1 - st.C.golfer, 0.6, 0.6, 200); G.falls++;
}
function lkSunk(st, kind) {
  st.joy = null;
  const H = st.H, s = st.strokes[st.hole], d = s - H.par; st.phase = 'sunk'; st.pt = 0; st.up = false; const b = st.b; b.vx = b.vy = 0; b.x = H.cup; b.y = H.cy + 14; b.top = 0; b.open = 0;
  st.verdict = kind === 'pick' ? 'On we go!' : s === 1 ? 'Hole in one!' : d <= -2 ? 'Eagle!' : d === -1 ? 'Birdie!' : d === 0 ? 'Par!' : d === 1 ? 'Bogey' : 'In at last!'; st.good = kind !== 'pick' && d <= 0;
  if (kind === 'pick') return; Sfx.play('cup'); Sfx.play(d < 0 ? 'lkFanfare' : 'lkIn'); rumble(0, 0.3, 0.6, 250); rumble(1, 0.3, 0.6, 250); FX.ring(H.cup, H.cy, 70, '#ffe28a', 7, 0.5); FX.flash(H.cup, H.cy - 6, 60, '#fff6d8', 0.16); Cam.punch(0.08); hitStop(0.06);
}
function lkNext(st) {
  const C = st.C, H = st.H, N = C.holes[st.hole + 1]; if (!N) { st.phase = 'end'; levelClear(); return; }
  const path = [[lkParked(H), H.cy], ...(H.ride || []), [N.tee - 30, N.ty]], cum = [0]; if (!H.ride) { path.length = 0; const x0 = lkParked(H), x1 = N.tee - 96; let y = H.cy; for (let x = x0; x <= x1; x += 20) { const q = C.topAt(x, y - 90); y = isFinite(q) ? q : y; path.push([x, y]); } cum.length = 1; }
  for (let i = 1; i < path.length; i++) cum.push(cum[i - 1] + (path[i][2] ? 1 : Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1]))); // ([x, y, 1]: through a door, there at once)
  const L = cum[cum.length - 1]; st.phase = 'ride'; st.pt = 0; st.cart = { path, cum, L, s: 0, v: 0, x: path[0][0], y: path[0][1], a: 0, bump: 0 }; Sfx.play('lkCart');
}
function lkCartStep(st, dt) {
  const q = st.cart; q.v = Math.min(430, q.v + 620 * dt, 60 + Math.sqrt(Math.max(0, 2 * 700 * (q.L - q.s)))); q.s = Math.min(q.L, q.s + q.v * dt); let i = 0; while (i < q.cum.length - 2 && q.cum[i + 1] < q.s || q.path[i + 1][2] && i < q.cum.length - 2) i++;
  if (i !== q.i) { for (let k = (q.i || 0) + 1; k <= i; k++) if (q.path[k][2]) { q.a = 0; if (st.C.onDoor) st.C.onDoor(st, q.path[k][0], q.path[k][1]); } q.i = i; }
  const u = clamp((q.s - q.cum[i]) / Math.max(1, q.cum[i + 1] - q.cum[i]), 0, 1), A = q.path[i], B = q.path[i + 1], a = Math.abs(B[1] - A[1]) > 2.4 * Math.abs(B[0] - A[0]) ? 0 : Math.atan2(B[1] - A[1], B[0] - A[0]); q.lift = Math.abs(B[1] - A[1]) > 2.4 * Math.abs(B[0] - A[0]); q.x = A[0] + (B[0] - A[0]) * u; q.y = A[1] + (B[1] - A[1]) * u; q.a += (a - q.a) * Math.min(1, dt * 10); q.wheel = q.s / 7;
  if (Math.random() < dt * q.v / 40) FX.dust(q.x - 26, q.y, -1, 1); if (q.s >= q.L - 1) { st.cart = null; lkStartHole(st, st.hole + 1); }
}
const LK_EV = {
  bounce(b, nx, ny, v, name) { const st = lkS(); st.squash = Math.min(1, v / 620); st.sqA = Math.atan2(ny, nx); if (v < 130) return; Sfx.play(name === 'air' || name === 'cloth' ? 'lkBoing' : name === 'sand' ? 'lkSand' : name === 'wood' ? 'lkWood' : 'lkBounce', clamp(v / 900, 0.1, 1)); if (name === 'sand') FX.dust(b.x, b.y + LK.r, 0, 10, 'rgba(244,222,160,0.9)'); else FX.dust(b.x - nx * LK.r, b.y - ny * LK.r, 0, Math.min(6, v / 110)); if (v > 520) fxShake(0.05); rumble(1 - st.C.golfer, 0.15, 0.3, 40); if (st.C.onBounce) st.C.onBounce(st, b, nx, ny, v, name); },
  skip(b) { const st = lkS(); Sfx.play('lkSkip', b.skips); FX.splash(b.x, b.y + 6, 0.8); FX.ring(b.x, b.y + 8, 44, '#e8fbff', 4, 0.4); FX.word(b.skips > 1 ? 'Skip ×' + b.skips : 'Skip!', b.x, b.y - 26, '#ffffff', 15 + b.skips * 2); st.skipsBest = Math.max(st.skipsBest, b.skips); st.skipsAll++; rumble(1 - st.C.golfer, 0.2, 0.4, 60); },
  jet(b) { const st = lkS(); if (st.jetFx <= 0) { st.jetFx = 0.05; FX.splash(b.x, b.y + 8, 0.25); } },
  tube(b, t) { const st = lkS(); Sfx.play('lkTube'); if (st.C.onTube) st.C.onTube(st, t); }, tubeOut(b) { Sfx.play('lkPop'); FX.smoke(b.x, b.y, 8); },
};
function lkStep(st, dt) {
  const C = st.C, gp = G.players[C.golfer], bp = G.players[1 - C.golfer], gi = gp.input, bi = bp.input, b = st.b, w = st.w;
  st.t += dt; st.pt += dt; st.hitT += dt; st.jetFx -= dt; st.squash = Math.max(0, st.squash - dt * 5); st.starT = Math.max(0, st.starT - dt); if (st.look) { st.look.t += dt; if (st.look.t > st.look.dur) st.look = null; }
  const press = !!(gi.act || gi.jump), tuck = !!(bi.act || bi.jump), fresh = press && !st.wasP, live = G.introT < 1.2; if (tuck && !st.wasT) st.tuckT = st.t; st.wasP = press; st.wasT = tuck;
  lkWorld(C, w, dt, st.phase === 'fly' && st.pt > 0.12 && press && !st.stale); if (!press) st.stale = false;
  if (st.phase === 'aim' && live) {
    // the ball leans: forward for topspin (it runs on), back for backspin (it stops)
    const l = (bi.right ? 1 : 0) - (bi.left ? 1 : 0), d = lkDir(st); if (l && l !== st.wasL) { const v = clamp(st.lean + l * d, -1, 1); if (v !== st.lean) { st.lean = v; Sfx.play('lkSpin', v); st.predT = 0; } st.leaned = true; } st.wasL = l;
    const turn = (gi.left ? 1 : 0) - (gi.right ? 1 : 0);
    if (turn) { st.held += dt; st.aim = clamp(st.aim + turn * (26 + Math.min(1, st.held / 0.6) * 84) * dt, 0, 180); st.golfer = lkSpot(st); st.look = st.look && !st.look.first ? null : st.look; st.turned = true; } else st.held = 0;
    if (!st.charging) { if (fresh) { st.charging = true; st.powT = 0; st.power = 0; st.look = null; Sfx.play('lkWind'); } }
    else if (gi.down) { st.charging = false; st.power = 0; }
    else { st.powT += dt; const q = (st.powT / (st.putt ? 1.5 : LK.charge)) % 2; st.power = Math.max(0.02, q <= 1 ? q : 2 - q); if (!press) { st.charging = false; st.phase = 'swing'; st.pt = 0; st.tuckT = -9; } }
    st.predT -= dt;
  } else if (st.phase === 'swing') { if (st.pt >= LK.swing) { lkHit(st); st.stale = press; } }
  else if (st.phase === 'fly') {
    const c = st.c; c.ax = (bi.right ? 1 : 0) - (bi.left ? 1 : 0); c.ay = (bi.down ? 1 : 0) - (bi.up || bi.jump ? 1 : 0); c.trick = !!bi.act; const ox = b.x, oy = b.y, f = b.fuel; let k = lkBall(C, w, b, dt, c, LK_EV); if (!k && lkGone(st)) k = 'rest';
    if (b.puff && f > 0) { if ((G.tickN % 3) === 0) { const m = Math.hypot(c.ax, c.ay); fxAdd({ kind: 'soft', x: b.x - c.ax / m * 12, y: b.y - c.ay / m * 12, vx: -c.ax / m * 170, vy: -c.ay / m * 170, life: 0.32, col: 'rgba(255,255,255,0.85)', size: 5, grow: 12, grav: 0, drag: 3 }); } if (st.puffT <= 0) { st.puffT = 0.11; Sfx.play('lkPuff'); } } st.puffT -= dt;
    // stars and hoops on the way
    const q = C.bins[Math.floor(b.x / LK.bin)]; if (q) for (const s of q.t) if (!st.got[s.i] && Math.hypot(b.x - s.x, b.y - s.y) < 29) { st.got[s.i] = 1; st.stars++; st.run = st.starT > 0 ? st.run + 1 : 1; st.starT = 1.4; b.fuel = Math.min(1.5, b.fuel + 0.12); Sfx.play('lkStar', st.run); FX.glint(s.x, s.y, '#fff6c8'); FX.sparks(s.x, s.y, 6, '#ffd76a'); }
    for (const r of C.rings) if (st.rung[r.i] !== st.strokes[st.hole] && Math.hypot(b.x - r.x, b.y - r.y) < 34) { st.rung[r.i] = st.strokes[st.hole]; b.fuel = 1.5; b.vx *= 1.12; b.vy = b.vy < 0 ? b.vy * 1.12 : b.vy * 0.8; Sfx.play('ring'); FX.ring(r.x, r.y, 60, '#ffd76a', 6, 0.4); }
    if (Math.hypot(b.x - ox, b.y - oy) > 3.4 && (G.tickN & 1)) st.trail.push([b.x, b.y, st.t]);
    if (st.C.live) st.C.live(st, dt);
    if (k === 'cup') lkSunk(st); else if (k === 'water' || k === 'out') lkMiss(st, k); else if (k === 'rest') { st.miss = 0; if (st.strokes[st.hole] >= LK.maxS) lkSunk(st, 'pick'); else if (lkGone(st) < 0) { lkAt(st, st.H.tee, st.H.ty - LK.r); FX.word('Wrong way! Back to the tee', st.H.tee, st.H.ty - 60, LK_GOLD, 20); lkWalk(st); FX.smoke(st.b.x, st.b.y, 7); } else { const past = lkPast(st), dr = past || !st.near && st.strokes[st.hole] > st.H.par && lkFree(st, b.x); if (dr) { lkDrop(st, dr, past ? 'Too far! Back to the green' : ''); lkWalk(st); FX.smoke(st.b.x, st.b.y, 7); } else lkWalk(st); } }
  } else if (st.phase === 'walk') {
    const q = st.hop; q.t += dt; const k = Math.min(1, q.t / q.dur), e = k * k * (3 - 2 * k); st.golfer = { x: q.fx + (q.to.x - q.fx) * e, y: q.fy + (q.to.y - q.fy) * e - Math.sin(Math.PI * k) * q.h, face: q.to.x >= q.fx ? 1 : -1, air: 1 }; if (k >= 1) { st.golfer = q.to; st.phase = 'aim'; st.pt = 0; FX.dust(q.to.x, q.to.y, 0, 6); Sfx.play('lkLand'); }
  } else if (st.phase === 'miss') {
    if (st.pt > 1.05) { const H = st.H, dr = lkOver(st) || (st.miss >= 2 || st.strokes[st.hole] > H.par + 1) && lkFree(st, st.from.x); if (st.strokes[st.hole] >= LK.maxS + 1) { lkSunk(st, 'pick'); return; } if (dr) lkDrop(st, dr); else lkAt(st, st.from.x, st.from.y); const lean = st.lean, aim = st.aim; lkWalk(st); if (!dr) { st.aim = aim; st.lean = lean; } FX.smoke(st.b.x, st.b.y, 7); }
  } else if (st.phase === 'sunk') {
    // the golfer comes running, they cheer, and both hop into the cart
    if (st.pt > 0.25 && !st.joy) { st.joy = { x: st.golfer.x, y: st.golfer.y, d: clamp(Math.abs(st.golfer.x - st.H.cup) / 1500 + 0.3, 0.3, 0.8) }; } if (st.joy) { const J = st.joy, k = clamp((st.pt - 0.25) / J.d, 0, 1), x1 = st.H.cup - 44, y1 = C.topAt(x1, st.H.cy - 60); if (st.pt < 2.1 || !C.holes[st.hole + 1]) st.golfer = { x: J.x + (x1 - J.x) * k, y: J.y + (y1 - J.y) * k - Math.sin(Math.PI * k) * 60, face: k < 1 ? Math.sign(x1 - J.x) || 1 : 1, air: k < 1 }; else { const u = clamp((st.pt - 2.1) / 0.38, 0, 1), X = lkParked(st.H); st.golfer = { x: x1 + (X + 4 - x1) * u, y: y1 + (st.H.cy - 18 - y1) * u - Math.sin(Math.PI * u) * 60, face: 1, air: 1 }; } }
    if (st.verdict && st.pt > 0.45 && !st.said) { st.said = true; const H = st.H; FX.word(st.verdict, H.cup, H.cy - 142, st.good ? LK_GOLD : '#ffffff', st.good ? 36 : 28); if (st.good) for (let k = 0; k < 46; k++) confetti(H.cup, H.cy - 16); }
    if (st.pt > 0.95 && !st.up) { st.up = true; Sfx.play('lkPop'); FX.dust(st.H.cup, st.H.cy, 0, 8); } if (st.pt > 2.5) { st.said = false; st.joy = null; lkNext(st); }
  } else if (st.phase === 'ride') lkCartStep(st, dt);
  while (st.trail.length && st.t - st.trail[0][2] > 0.55) st.trail.shift();
  for (const p of G.players) { p.pendingAct = false; p.pendingJump = false; } const u = st.golfer; Object.assign(gp, { x: u.x - 11, y: u.y - 26 }); Object.assign(bp, { x: b.x - 11, y: b.y - 13 });
  lkCam(st, dt);
}
// the dotted line: where this swing would go if nobody did anything more. Worked out a few times a second
function lkPredict(st) {
  if (st.predT > 0 && st.pred) return st.pred; st.predT = 1 / 30; const run = pow => { const pts = []; const r = lkSim(st.C, st.w, lkLaunch(st, st.aim, pow, st.lean), { pts, max: 5, hops: st.putt ? 0 : 2 }); return { pts, r }; };
  st.pred = { now: st.charging || st.phase === 'swing' ? run(st.power) : null, far: st.predFar && st.predKey === st.aim + '|' + st.lean ? st.predFar : run(st.putt ? 0.6 : 1) }; st.predFar = st.pred.far; st.predKey = st.aim + '|' + st.lean; return st.pred;
}
// stuck in front of the hard spot of a hole (three misses there, or more hits than par): the ball is put down behind it
// the next free drop on the way: behind the hole's hard spots, and in the end on the near edge of the green
function lkFree(st, x) { return st.H.drop.find(d => d > x + 40 && d < st.H.cup) || (lkEdge(st, -1) > x + 40 ? lkEdge(st, -1) : undefined); }
// a ball that is lost farther on than the next such spot has earned it (golfers call it: where it crossed the water)
function lkOver(st) { const x = st.b.x, D = st.H.drop.filter(d => d > st.from.x + 40 && d < Math.min(x, st.H.cup) + 30); return st.missKind === 'water' && D.length ? D[D.length - 1] : 0; }
const lkEdge = (st, side) => { const H = st.H, g = H.land.surf.find(([a, b, k]) => k === 'green' && H.cup > a && H.cup < b); return !g ? H.cup + side * 120 : side < 0 ? Math.max(g[0] + 24, H.cup - 190) : Math.min(g[1] - 24, H.cup + 190); };
// a ball that has run past the green into the next hole, or that can't get back from over there, is brought back to the green
function lkPast(st) { const C = st.C, H = st.H, N = C.holes[st.hole + 1], x = st.b.x, end = H.end || (N ? N.tee - 60 : C.w); return x > end || x > H.cup + 420 && st.strokes[st.hole] > H.par ? lkEdge(st, 1) : 0; }
// ... and one that is flying off into the next hole (1), or back into the last one (-1), needn't come down there first
function lkGone(st) { if (st.b.leg) return 0; /* (3-4's last shot goes through all the worlds) */ const C = st.C, H = st.H, N = C.holes[st.hole + 1], P = C.holes[st.hole - 1], x = st.b.x; return N && x > (H.end || N.tee - 60) + 400 ? 1 : P && x < (H.start || P.cup) ? -1 : 0; }
function lkDrop(st, x, word) { const y = st.C.topAt(x, st.H.drop.includes(x) ? -1e9 : st.H.cy - 40); st.miss = 0; lkAt(st, x, y - LK.r); FX.word(word || 'A free drop!', x, y - 60, LK_GOLD, 20); }
function lkCam(st, dt) {
  const C = st.C, b = st.b, H = st.H, t = st.camAt || (st.camAt = { x: H.cup, y: H.cy - 90, z: 0.95 }); let x, y, z, r = 4;
  if (st.look && (st.phase === 'aim')) { // a look at the flag first, then back along the hole
    const L = st.look, u = clamp((L.t - (L.first ? 0.7 : 0.9)) / (L.dur - 1.3), 0, 1), e = u * u * (3 - 2 * u); x = H.cup + (b.x + 150 - H.cup) * e; y = H.cy - 70 + (b.y - 60 - H.cy + 70) * e - Math.sin(Math.PI * u) * 60; z = 1.12 - 0.3 * Math.sin(Math.PI * u); r = L.first && L.t < 0.1 ? 1e3 : 7;
  } else if (st.phase === 'aim' || st.phase === 'swing') {
    const P = lkPredict(st), q = (P.now || P.far).r, d = lkDir(st), far = st.charging || st.phase === 'swing' ? clamp(Math.abs(q.x - b.x), 0, 1250) : Math.min(520, Math.abs(q.x - b.x)); const w = far + 330; z = clamp(W / w, st.putt ? 1.35 : 0.74, st.putt ? 1.75 : 1.32); x = b.x + d * (far / 2 + 30); y = b.y - 70 / z; r = st.charging ? 3.4 : 3;
  } else if (st.phase === 'fly' || st.phase === 'miss') { const v = Math.hypot(b.vx, b.vy), near = Math.abs(b.x - H.cup) < 230 && Math.abs(b.y - H.cy) < 150 && v < 420; x = b.x + b.vx * 0.3; y = b.y + b.vy * 0.12 + 24; z = near ? 1.65 : clamp(1.18 - v * 0.00032, 0.84, 1.18); r = 6; st.near = near; if (C.cam) { const q = C.cam(st, x, y, z); if (q) { [x, y, z] = q; r = q[3] || r; } } }
  else if (st.phase === 'walk') { x = b.x + lkDir(st) * 120; y = b.y - 40; z = 1.2; r = 3; }
  else if (st.phase === 'ride' && st.cart) { x = st.cart.x + 130; y = st.cart.y - 60; z = 1.25; r = 5; } else { x = H.cup; y = H.cy - 52; z = 1.62; }
  const k = q => Math.min(1, dt * q); t.x += (x - t.x) * k(r); t.y += (y - t.y) * k(r); t.z += (z - t.z) * k(z < t.z ? 4.2 : 2.2); if (Cam.shot) return;
  if (st.phase === 'fly') { const vw = W / t.z / 2 - 90, vh = H_ / t.z / 2 - 70; t.x = clamp(t.x, b.x - vw, b.x + vw); t.y = clamp(t.y, b.y - vh, b.y + vh); }
  Cam.cx = t.x; Cam.cy = t.y; Cam._z = t.z; Cam.place(); if (!G.manual) G.slow = st.phase === 'fly' && st.near && !reduceMotion && Math.abs(b.x - H.cup) < 120 ? 0.62 : 1;
}
const H_ = H; // (H is a hole in here)

// the courses' pictures are small on the screen but slow to paint (a stall, a view through a door), so all of them are left to
// the painters in the background, also those that js/painters.js would have the page paint at once
function lkHands(fn) { const was = Painters.SMALL; Painters.SMALL = 0; try { return fn(G.mst); } finally { Painters.SMALL = was; } }
MODES.links = {
  medals: { bronze: 'Reach the last flag', goals: [] },
  medalValues() { const s = G.mst; return { strokes: lkTotal(s), stars: s.stars }; },
  setup(st, L) {
    const C = L.course || (L.course = lkBuild(LINKS[L.def.name])); Object.assign(st, { C, w: lkNewWorld(C), t: 0, pt: 0, hole: 0, strokes: [], b: lkNewBall(0, 0), c: { ax: 0, ay: 0, trick: false }, got: new Uint8Array(C.starsAt.length), stars: 0, starT: 0, run: 0, rung: {}, trail: [], hitT: 9, tuckT: -9, squash: 0, sqA: 0, jetFx: 0, puffT: 0, wasP: true, wasT: true, wasL: 0,
      splashes: 0, perfects: 0, skipsBest: 0, skipsAll: 0, golfer: { x: 0, y: 0, face: 1 }, camAt: null, look: null });
    for (const p of G.players) Object.assign(p, { alive: false, respawnT: Infinity, vx: 0, vy: 0 }); G.spawnPts = []; lkStartHole(st, 0); if (C.setup) C.setup(st);
  },
  opening(st) { lkCam(st, 1); },
  step(dt) { lkStep(G.mst, dt); },
  stats() { const s = G.mst; return s.C ? [['Strokes', lkTotal(s) + ' (par ' + s.C.holes.reduce((a, h) => a + h.par, 0) + ')'], ['Stars', s.stars + ' of ' + s.C.starsAt.length], ['Perfect hits', s.perfects], ...(s.C.sea ? [['Longest skip', s.skipsBest]] : [])] : []; },
  backdrop() { return lkHands(lkBackdrop); }, back() { lkHands(lkBack); }, draw() { lkHands(lkDraw); }, drawTop() { lkHands(lkTop); }, hud() { lkHud(G.mst); },
};
const lkTotal = s => s.strokes.reduce((a, v) => a + v, 0);
Object.assign(Sfx.extra, {
  lkHit(p) { this.noise(0.05, { f: 3600, to: 900, vol: 0.12 + 0.12 * p }); this.tone(240 + 160 * p, 0.09, 'triangle', 0.09, 110); this.noise(0.3, { f: 700, to: 2600, vol: 0.03 + 0.05 * p, delay: 0.03 }); },
  lkTap() { this.noise(0.03, { f: 2600, to: 1200, vol: 0.09 }); this.tone(420, 0.05, 'triangle', 0.06, 300); },
  lkPerfect() { [880, 1175, 1568].forEach((f, i) => this.tone(f, 0.12, 'triangle', 0.045, null, i * 0.05)); },
  lkWind() { this.noise(0.25, { f: 300, to: 900, vol: 0.03 }); },
  lkSpin(v) { this.tone(v > 0 ? 620 : v < 0 ? 380 : 500, 0.06, 'triangle', 0.04, v > 0 ? 780 : v < 0 ? 300 : 500); },
  lkBounce(v) { this.tone(190 + 70 * v, 0.08, 'triangle', 0.05 + 0.06 * v, 100); this.noise(0.06, { f: 900, to: 300, vol: 0.04 + 0.08 * v }); },
  lkBoing(v) { this.tone(150 + 60 * v, 0.24, 'sine', 0.08, 420 + 200 * v); this.tone(300, 0.12, 'triangle', 0.03, 620, 0.04); },
  lkWood(v) { this.tone(520, 0.05, 'triangle', 0.06, 340); this.noise(0.05, { f: 1500, to: 700, vol: 0.05 + 0.06 * v }); },
  lkSand() { this.noise(0.22, { f: 2200, to: 600, vol: 0.13 }); },
  lkSkip(n) { this.tone(500 + n * 110, 0.09, 'sine', 0.06, 900 + n * 140); this.noise(0.14, { f: 2600, to: 900, vol: 0.08 }); },
  lkPuff() { this.noise(0.1, { f: 1400, to: 2600, vol: 0.045 }); },
  lkStar(n) { const f = 988 * Math.pow(1.0595, Math.min(12, (n - 1) * 2)); this.tone(f, 0.07, 'square', 0.022); this.tone(f * 1.5, 0.13, 'triangle', 0.04, null, 0.05); },
  lkHop() { this.tone(300, 0.14, 'triangle', 0.035, 560); }, lkLand() { this.tone(170, 0.06, 'triangle', 0.04, 110); },
  lkPop() { this.tone(360, 0.1, 'triangle', 0.06, 980); this.noise(0.05, { f: 1800, to: 600, vol: 0.06 }); },
  lkIn() { [523, 659, 784].forEach((f, i) => this.tone(f, 0.12, 'triangle', 0.05, null, 0.12 + i * 0.08)); },
  lkFanfare() { [523, 659, 784, 1047, 1319].forEach((f, i) => { this.tone(f, 0.16, 'triangle', 0.055, null, 0.12 + i * 0.09); this.tone(f / 2, 0.16, 'square', 0.02, null, 0.12 + i * 0.09); }); },
  lkCart() { this.tone(90, 1.4, 'sawtooth', 0.02, 150); this.tone(880, 0.09, 'square', 0.025, null, 0.05); this.tone(880, 0.09, 'square', 0.025, null, 0.2); },
  lkTube() { this.tone(700, 0.5, 'sine', 0.05, 180); this.noise(0.5, { f: 1600, to: 300, vol: 0.05 }); },
});
