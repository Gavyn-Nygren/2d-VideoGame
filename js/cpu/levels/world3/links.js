/* Pip & Bo - Computer partner: World 3 golf (3-1 Tee for Two, 3-2 Bounce House, 3-3 Windmill Way, 3-4 Portal Park; the
   game is js/levels/world3/links.js).

   One brain plays either job. It thinks with the game's own ball physics (lkSim): the golfer tries a grid of swings (aim,
   power, and the spin when the ball is the computer too), each flown the way the course's own autopilot would work the
   machine and the ball's trick (C.auto), keeps the one whose neighbours are good as well, tunes it, turns, charges and lets
   go. In flight it plans again several times a second: coast, or puff one of eight ways for a moment, with each of the
   course's ways to work the machine (C.modes), and does the part of the best plan that is its own job.
   With a person it only counts on what the person is doing right now. The thinking is spread over steps by a budget of
   ball sub-steps, never by the clock, so a run repeats exactly. */
'use strict';

(() => {
const BUDGET = 1500, gauss = () => (Math.random() + Math.random() + Math.random() - 1.5) * 1.15;
// how many strokes a place is still worth, about
function toGo(C, H, x, y) { if (C.value) { const v = C.value(H, x, y); if (v !== undefined) return v; } const d = Math.abs(H.cup - x), up = Math.max(0, y - H.cy - 20); return 1 + Math.min(1.2, d / 420) * 0.5 + d / 1000 + up / 420; }
function worth(C, H, r, from) { return r.k === 'cup' ? 0 : r.k === 'water' || r.k === 'out' ? 1.9 + toGo(C, H, from.x, from.y) + 0.2 * Math.abs(r.x - H.cup) / 1000 : toGo(C, H, r.x, r.y); }
function fly(st, b0, w0, plan, dt) { let stars = 0; const C = st.C, seen = {}, r = lkSim(C, w0, b0, { dt, max: 11, plan, each: b => { const q = C.bins[Math.floor(b.x / LK.bin)]; if (q && q.t.length) for (const s of q.t) if (!st.got[s.i] && !seen[s.i] && (b.x - s.x) ** 2 + (b.y - s.y) ** 2 < 840) { seen[s.i] = 1; stars++; b.fuel = Math.min(1.5, b.fuel + 0.12); } } }); r.stars = stars; return r; }
const wishes = { ax: 0, ay: 0, trick: false, mach: false };
// a person is the ball: how they flew last time, as a list of [seconds, ax, ay, trick], is how they will probably fly again
function habit(H) { let k = 0, t0 = 9; return (b, w, t) => { if (t < t0) k = 0; t0 = t; while (k + 1 < H.length && H[k + 1][0] <= t) k++; const q = H[k], c = wishes; c.ax = q[1]; c.ay = q[2]; c.trick = q[3]; c.mach = false; return c; }; }
// a way to fly: the course's autopilot in one of its modes, with a push of air in the first moments
function pilot(C, H, o) {
  return (b, w, t) => {
    const c = wishes; c.ax = c.ay = 0; c.trick = c.mach = false; if (C.auto && o.mode !== null) C.auto(c, b, w, H, o.mode);
    if (o.trick !== undefined) c.trick = o.trick; if (o.mach !== undefined) c.mach = o.mach; if (o.lazy) c.ax = c.ay = 0; if (t < o.push) { c.ax = o.ax; c.ay = o.ay; } return c;
  };
}

/* ---------- the golfer's plan ---------- */
function newPlan(st, info, both) {
  const C = st.C, H = st.H, right = H.cup >= st.b.x, aims = [], pows = [], leans = both && !st.putt ? [0, 1, -1] : [st.lean], modes = C.modes || [0], L = [];
  if (st.putt) { aims.push(right ? 2 : 178, right ? 14 : 166); for (let p = 0.08; p <= 1; p += 0.04) pows.push(p); } else { for (let a = 12; a <= 84; a += 6) aims.push(right ? a : 180 - a); if (C.backwards && C.backwards(st)) for (let a = 40; a <= 80; a += 10) aims.push(right ? 180 - a : a); for (let p = 0.16; p <= 1.001; p += 0.07) pows.push(Math.min(1, p)); }
  leans.forEach((l, li) => modes.forEach((m, mi) => aims.forEach((a, ai) => pows.forEach((p, pi) => L.push({ l, li, m, mi, a, ai, p, pi, v: 0 })))));
  return { L, i: 0, aims, pows, leans, modes, stage: 0, right, best: null, wait: 0, person: both ? null : info.habit, bad: info.bad || [] };
}
// a swing that has just gone wrong from this very spot is not tried again as it was: a teammate thinks of something else
function again(P, q) { let s = 0; for (const z of P.bad) s += Math.max(0, 1 - Math.abs(z.a - q.a) / 14 - Math.abs(z.p - q.p) / 0.2) * 1.1; return s; }
// (P.person: somebody at the controls is the ball. Then only the golfer's half of the autopilot counts, and a swing must be good
// both for a ball that does nothing and for one that flies the way this person did last time; a swing that ends in the water
// when the ball drifts a little is no good swing)
function think(st, P) {
  const C = st.C, H = st.H, w0 = lkWork, me = P.person; const one = (q, dt, fl) => { const w = lkCopyW(st.w); w.t += 1; const r = fly(st, lkLaunch(st, q.a, q.p, q.l), w, fl, dt); return worth(C, H, r, st.b) - Math.min(5, r.stars) * (me ? 0.025 : 0.05) + (q.l ? 0.02 : 0) + Math.min(9, r.t) * 0.008; };
  // (C.holds: a course that is built round the ball's trick, such as the sails of 3-3: there the person is trusted to use it, given half a second to take hold)
  const half = me && (q => { const f = pilot(C, H, { mode: q.m, push: 0 }), g = me.length ? habit(me) : null; return [(b, w, t) => { const c = f(b, w, t); if (!C.holds || t < 0.55 && !b.hold) c.trick = false; return c; }, g && ((b, w, t) => { const a = f(b, w, t), m = a.mach, k = a.trick, c = g(b, w, t); c.mach = m; if (C.holds) c.trick = k && (t > 0.55 || !!b.hold); return c; })]; });
  const run = (q, dt) => { const s = again(P, q); if (!me) return s + one(q, dt, pilot(C, H, { mode: q.m, push: 0 })); const [a, b] = half(q), v = s + one(q, dt, a); return b ? v * 0.45 + (s + one(q, dt, b)) * 0.55 : v; };
  if (P.stage === 0) {
    while (P.i < P.L.length && lkWork - w0 < BUDGET * 2) { P.L[P.i].v = run(P.L[P.i], 1 / 60); P.i++; } if (P.i < P.L.length) return;
    const nA = P.aims.length, nP = P.pows.length, nM = P.modes.length, at = (li, mi, ai, pi) => P.L[((li * nM + mi) * nA + ai) * nP + pi]; const S = P.L.map(q => { let s = q.v * 2, n = 2; for (const [da, dp] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const a = q.ai + da, p = q.pi + dp; if (a < 0 || p < 0 || a >= nA || p >= nP) continue; s += Math.min(q.v + 1.2, at(q.li, q.mi, a, p).v) * 0.6; n += 0.6; } return [s / n, q]; }).sort((a, b) => a[0] - b[0]);
    P.top = []; for (const [, q] of S.slice(0, 4)) for (const da of [0, -2, 2]) for (const dp of [0, -0.03, 0.03]) P.top.push({ a: clamp(q.a + da, 0, 180), p: clamp(q.p + dp, 0.05, 1), l: q.l, m: q.m, v: 0 }); P.stage = 1; P.i = 0;
  }
  if (P.stage === 1) { while (P.i < P.top.length && lkWork - w0 < BUDGET * 2) { const q = P.top[P.i++], v0 = run(q, DT); q.v = v0 * 0.6 + run({ a: q.a, p: clamp(q.p + 0.02, 0, 1), l: q.l, m: q.m }, DT) * 0.2 + run({ a: q.a, p: q.p - 0.02, l: q.l, m: q.m }, DT) * 0.2; } if (P.i < P.top.length) return; P.top.sort((a, b) => a.v - b.v); P.best = P.top[0]; P.stage = 2; }
}
function golfer(Q, p, st, info, out) {
  if (st.phase === 'fly' && !info.partnerCpu) { const c = st.c, L = Q.now || (Q.now = [[0, 0, 0, false]]), z = L[L.length - 1]; if (c.ax !== z[1] || c.ay !== z[2] || c.trick !== z[3]) L.push([st.pt, c.ax, c.ay, c.trick]); if (!st.putt) Q.habit = L; } else if (Q.now) Q.now = null;
  if (st.phase === 'fly') { const F = flight(Q, st, info, 'mach'); out.act = !!(F && F.mach); return; } Q.F = null;
  if (st.phase === 'miss' && Q.missed !== st.splashes + G.falls) { Q.missed = st.splashes + G.falls; const x = st.from.x; if (!Q.bad || Q.bad.x !== x) { Q.bad = []; Q.bad.x = x; } Q.bad.push({ a: st.lastAim, p: st.lastPow }); }
  if (st.phase !== 'aim') { Q.P = Q.plans = Q.key = null; return; }
  // (one plan for each way a person can lean, so leaning about doesn't make the golfer start thinking from the beginning)
  const key = st.hole + '|' + Math.round(st.b.x) + '|' + Math.round(st.b.y) + '|' + st.strokes[st.hole]; if (Q.key !== key && !st.charging) { Q.key = key; Q.plans = {}; Q.t = 0; Q.calm = 0; Q.err = [gauss() * 1.1, gauss() * 0.016]; }
  if (!Q.plans) return; const ln = info.partnerCpu ? 'both' : st.lean; if (!st.charging) { if (Q.ln !== ln) { Q.ln = ln; Q.calm = 0; } Q.calm += info.dt; info.habit = Q.habit || []; info.bad = Q.bad && Math.abs(Q.bad.x - st.b.x) < 30 ? Q.bad : []; Q.P = Q.plans[ln] || (Q.plans[ln] = newPlan(st, info, info.partnerCpu)); }
  const P = Q.P; if (!P) return; if (!st.charging) Q.t += info.dt; if (P.stage < 2) { think(st, P); return; } const B = P.best; st.cpuLean = B.l; st.cpuMode = B.m;
  const goal = clamp(B.a + (st.putt ? 0 : Q.err[0]), 0, 180), pow = clamp(B.p + Q.err[1] * (st.putt ? 0.6 : 1), 0.05, 0.99), d = goal - st.aim;
  if (!st.charging) { if (Math.abs(d) > 0.9) { out[d > 0 ? 'left' : 'right'] = true; Q.pulse = !Q.pulse; if (Math.abs(d) < 6 && Q.pulse) out.left = out.right = false; return; } if (info.partnerCpu && st.lean !== B.l) return; if (st.look && st.look.t < st.look.dur - 0.3 && st.hole === 0) return; if (Q.t < 0.9) return; if (!info.partnerCpu && (Q.t < 2.1 || Q.calm < 0.5 && Q.t < 5)) { cpuSay(p, st.C.golferSays || 'Ready? Here we go!', 1.4); return; } out.act = !Q.rel; Q.rel = false; return; }
  out.act = st.power < pow - 0.008 || st.powT < 0.02;
}

/* ---------- in the air ---------- */
const DIRS = [[1, 0], [-1, 0], [0, -1], [1, -1], [-1, -1], [1, 1], [-1, 1], [0, 1]];
function flight(Q, st, info, job) {
  const C = st.C, H = st.H, mine = info.partnerCpu, b = st.b; let F = Q.F;
  if (!F || F.i >= F.L.length) {
    const L = [], modes = C.modes || [0], man = !mine && job === 'ball' ? { mach: st.w.was } : !mine ? { trick: b.open > 0.4 || !!(st.c && st.c.trick), lazy: true } : null;
    for (const m of modes) L.push(Object.assign({ mode: m, push: 0, ax: 0, ay: 0 }, man)); if (C.tricks && !man) for (const t of C.tricks) L.push(Object.assign({ mode: modes[0], push: 0, ax: 0, ay: 0 }, t));
    if (b.fuel > 0.04 && !(!mine && job === 'mach')) for (const m of modes.slice(0, 2)) for (const [ax, ay] of DIRS) for (const push of [0.12, 0.32]) L.push(Object.assign({ mode: m, push, ax, ay }, man));
    Q.F = F = { L, i: 0, best: null, v: 1e9, b: Object.assign({}, b), w: lkCopyW(st.w), ax: st.c && st.c.ax || F && F.ax || 0, use: F && F.best ? { q: F.best, t: st.t } : F && F.use };
  }
  const w0 = lkWork; while (F.i < F.L.length && lkWork - w0 < BUDGET) { const q = F.L[F.i++], r = fly(st, F.b, F.w, pilot(C, H, q), 1 / 60), v = worth(C, H, r, st.from || b) - Math.min(4, r.stars) * 0.035 + (q.push ? 0.012 + q.push * 0.05 + (F.ax && q.ax === -F.ax ? 0.06 : 0) : 0) + Math.min(9, r.t) * 0.006; if (v < F.v - 1e-4) { F.v = v; F.best = q; } }
  const U = F.i >= F.L.length ? { q: F.best, t: st.t } : F.use; if (!U || !U.q) { const c = pilot(C, H, { mode: st.cpuMode === undefined ? (C.modes || [0])[0] : st.cpuMode, push: 0 })(b, st.w, 9); return c; }
  if (F.i >= F.L.length) F.use = U; return pilot(C, H, U.q)(b, st.w, st.t - U.t);
}
function ball(Q, p, st, info, out) {
  if (st.phase === 'aim' || st.phase === 'swing') {
    Q.F = null; if (st.phase === 'aim') { Q.tuck = 0.05 + Math.random() * 0.1; Q.miss = Math.random() < 0.16; const want = info.partnerCpu ? st.cpuLean || 0 : st.putt ? 0 : st.H.lean || 0; if (st.lean !== want && !st.charging && st.pt > 0.3) { Q.k = (Q.k || 0) + 1; if (Q.k % 12 < 6) out[(want > st.lean) === (lkDir(st) > 0) ? 'right' : 'left'] = true; } } else out.act = !Q.miss && st.pt > Q.tuck; return;
  }
  if (st.phase !== 'fly') return; const c = flight(Q, st, info, 'ball'); if (!c) return; if (c.ax > 0) out.right = true; if (c.ax < 0) out.left = true; if (c.ay < 0) out.up = true; if (c.ay > 0) out.down = true; out.act = !!c.trick;
}
cpuBrain('links', {
  bubbleHidden: true,
  bubblePos(p) { const st = G.mst; if (!st || !st.b) return null; return p.id === st.C.golfer ? { x: st.golfer.x, y: st.golfer.y - 44 } : { x: st.b.x, y: st.b.y - 26 }; },
  think(Q, p, o, dt, info) { const st = info.mst, out = {}; if (!st || !st.C || G.introT > 1.2) return out; info.dt = dt; if (p.id === st.C.golfer) golfer(Q, p, st, info, out); else ball(Q, p, st, info, out); return out; },
});
})();
