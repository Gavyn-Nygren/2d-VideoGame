/* Pip & Bo - 15-4 Planet Hop Race (mode 'planethop', versus, best of 5; rebuilt and redrawn by hand Dec 2026).
   The pictures: planet-hop-art.js (the drawing hooks), planet-worlds.js, planet-things.js, planet-sky.js.

   A race over tiny living worlds, each with its own gravity. On a world ◀ ▶ run round it (your own left and right), ▲ jumps
   straight out, in the air ◀ ▶ nudge you across the screen, ▼ dives, the action fires a jet (one a jump, flasks of fuel hold more).
   Every round is another star system with its own rules (PHOP_SYS): sprouts, embers, frost, reefs, clockwork. In each there is
   a black hole that slings you ahead and, two thirds in, a comet to land on and ride. First to the rocket.

   phopBuild lays a course, phopAir is the one flight rule (used by the race, the course builder and the computer alike). */
'use strict';

const PHOP = {
  R: 15, S: 1.22,                                    // runner radius; how big they are painted
  run: 228, acc: 1500, fric: 1900, vMax: 390,        // along the ground
  jump: 405, jelly: 1.32, buf: 0.12,                 // straight out
  nudge: 230, dive: 1.3, vAir: 760, drag: 1,         // in flight
  jet: 320, cap: 3,
  drift: 0.9, longAir: 4.5, far: 650,                // then the taxi comes
  knock: 330, dizzy: 0.45, pad: 640,
  hole: { pull: 165, g: 1150, cap: 34, T: 1.0, w0: 0.5, w1: 0.82 },
  comet: { v: 350, r: 32, end: 1.9 }, crumb: 1.25, crumbBack: 3.6, vent: 2.6, ventOn: 0.75,
  rocket: 30, lift: 1500, liftT: 2.2, bell: 80,
  skip: 2, ang: 72,                                  // (planning) seconds a skipped world saves; launch angles tried
};
const PHOP_SYS = [null,
  { name: 'Sprout Cluster', hint: 'Run round, jump across. Toadstools throw you far', n: 22 },
  { name: 'Ember Belt', hint: 'Hop over the lava. Volcanoes throw you high', n: 22 },
  { name: 'Frost Drift', hint: 'Slippery! Snowballs crumble under your feet', n: 24 },
  { name: 'Coral Cluster', hint: 'Water worlds bounce, weed holds you. Hold down to stay put', n: 22 },
  { name: 'Clockwork Orrery', hint: 'The worlds turn, moons go round. Time your jump', n: 22 },
  { name: 'Comet Dash', hint: 'Two ties! A short dash to the rocket decides it', n: 9 },
];
const PHOP_TAU = Math.PI * 2, phopWrap = a => { a %= PHOP_TAU; return a > Math.PI ? a - PHOP_TAU : a < -Math.PI ? a + PHOP_TAU : a; };

(() => {
  const LV = LEVELS.find(l => l.name === 'Planet Hop Race'); for (const k of ['legend', 'switches', 'signs', 'map', 'tip', 'medals', 'ownHUD', 'cam']) delete LV[k];
  Object.assign(LV, Land.make(290, 62, m => { m.put(24, 30, '1'); m.put(25, 30, '2'); }), {
    big: true, drawn: true, ownStep: true, noFalls: true, noTiles: true, match: { bestOf: 5 }, act: { label: 'jet' }, scenes: ['phsprout', 'phember', 'phfrost', 'phreef', 'phclock', 'phdash'],
    cam: { zoom: 1, min: 0.5, look: 0, pad: [200, 130], y: 0.5, leash: false },
    theme: { scene: 'phsprout', terrain: 'metal', skyTop: '#0b1a1c', skyBot: '#4a6a4c', sun: 'rgba(0,0,0,0)', look: { day: 1, dayCol: '#fffaf0', sun: [760, 60], sunCol: '#fff0cc', sunOff: true, rays: 0, haze: 0, shadow: 0.2, soft: 0.2, rim: 0.4, bevel: 0.16, deep: 0.16, bloom: 0.18, vignette: 0.28, shadowTint: '#12262a', lightTint: '#fff6e0', sat: 1.02, contrast: 1.05 } },
    legend: { pip: '<kbd>A</kbd><kbd>D</kbd> run round <kbd>W</kbd> jump <kbd>S</kbd> dive <kbd>F</kbd> jet', bo: '<kbd>←</kbd><kbd>→</kbd> run round <kbd>↑</kbd> jump <kbd>↓</kbd> dive <kbd>/</kbd> jet', pad: 'stick run round, <span data-glyph="a"></span> jump, down dives,' },
    tip: 'The jet pushes the way you hold. Jump into a black hole and it slings you ahead.',
    signs: [], switches: {},
  });
})();

/* ---------- where everything is ---------- */
// moons go round, worlds turn, the comet flies: a moving body's place and speed at time t into o
function phopWhere(c, q, t, o) {
  if (q.orb) { const h = c.pl[q.host], a = q.orb.ph + q.orb.w * t; o.x = h.x + Math.cos(a) * q.orb.d; o.y = h.y + Math.sin(a) * q.orb.d; o.vx = -Math.sin(a) * q.orb.d * q.orb.w; o.vy = Math.cos(a) * q.orb.d * q.orb.w; o.ok = true; return o; }
  const P = q.path, u = (t - P.t0) * PHOP.comet.v; if (u < 0 || u >= P.L) { o.ok = false; return o; } const k = Math.min(P.p.length - 2, Math.floor(u / P.d)), f = u / P.d - k, A = P.p[k], B = P.p[k + 1]; o.x = A[0] + (B[0] - A[0]) * f; o.y = A[1] + (B[1] - A[1]) * f; const l = Math.hypot(B[0] - A[0], B[1] - A[1]) || 1; o.vx = (B[0] - A[0]) / l * PHOP.comet.v; o.vy = (B[1] - A[1]) / l * PHOP.comet.v; o.ok = true; return o;
}
const phopTmp = { x: 0, y: 0, vx: 0, vy: 0, ok: true };
function phopMove(c, t) { for (const q of c.pl) { q.rot = q.spin * t; if (!q.mov) continue; const o = phopWhere(c, q, t, phopTmp); if (q.path) q.gone = !o.ok; if (o.ok) { q.cx = o.x; q.cy = o.y; q.vx = o.vx; q.vy = o.vy; } } }

// one flight step of a body b { x, y, vx, vy, from, well, dizzy } with keys inp (or null). list: worlds that count. t: the time,
// when planning ahead (moving ones are worked out; without it they are where they are). Returns the world touched, 'hole', or -1
function phopAir(c, b, inp, dt, list, t) {
  const P = PHOP, pl = c.pl, H = c.hole; let best = -1, bd = 0, bx = 0, by = 0, bvx = 0, bvy = 0;
  for (const i of list) {
    const q = pl[i]; let x = q.cx, y = q.cy, ok = !q.gone; if (q.mov && t !== undefined) { const o = phopWhere(c, q, t, phopTmp); ok = o.ok; x = o.x; y = o.y; } if (!ok) continue;
    const dx = b.x - x, dy = b.y - y, w = q.r + q.well, d2 = dx * dx + dy * dy; if (d2 >= w * w) continue; const dep = 1 - (Math.sqrt(d2) - q.r) / q.well; if (dep > bd) { bd = dep; best = i; bx = x; by = y; bvx = q.mov ? (t !== undefined ? phopTmp.vx : q.vx) : 0; bvy = q.mov ? (t !== undefined ? phopTmp.vy : q.vy) : 0; }
  }
  b.well = best;
  if (H) { const dx = H.x - b.x, dy = H.y - b.y, d = Math.hypot(dx, dy); if (d < P.hole.cap) return 'hole'; if (d < P.hole.pull && 1 - d / P.hole.pull > bd * 0.5) { const g = P.hole.g * (1.1 - d / P.hole.pull); b.vx += dx / d * g * dt; b.vy += dy / d * g * dt; b.vx *= 1 - 1.6 * dt; b.vy *= 1 - 1.6 * dt; b.well = -2; } }
  if (best >= 0 && b.well >= 0) {
    const q = pl[best], dx = bx - b.x, dy = by - b.y, d = Math.hypot(dx, dy) || 1, down = inp && inp.down && !b.dizzy, g = q.g * (down ? 1 + P.dive : 1); let ax = dx / d * g, ay = dy / d * g; if (inp && !b.dizzy) ax += ((inp.right ? 1 : 0) - (inp.left ? 1 : 0)) * P.nudge;
    b.vx += ax * dt; b.vy += ay * dt; if (best !== b.from) { const f = Math.exp(-P.drag * (q.path ? 4 : 1) * dt); b.vx = bvx + (b.vx - bvx) * f; b.vy = bvy + (b.vy - bvy) * f; }
  }
  const sp = Math.hypot(b.vx, b.vy); if (sp > P.vAir) { b.vx *= P.vAir / sp; b.vy *= P.vAir / sp; } b.x += b.vx * dt; b.y += b.vy * dt;
  for (const i of list) { const q = pl[i]; let x = q.cx, y = q.cy, ok = !q.gone; if (q.mov && t !== undefined) { const o = phopWhere(c, q, t + dt, phopTmp); ok = o.ok; x = o.x; y = o.y; } if (!ok) continue; const rr = q.r + P.R, dx = b.x - x, dy = b.y - y; if (dx * dx + dy * dy <= rr * rr) return i; }
  return -1;
}
// the speed of a jump from world q at angle a, running s along the ground
function phopLaunch(q, a, s, k = 1) { const P = PHOP, nx = Math.cos(a), ny = Math.sin(a), sv = s + q.spin * (q.r + P.R), j = P.jump * (q.kind === 'jelly' ? P.jelly : 1) * k; return { vx: nx * j - ny * sv + q.vx, vy: ny * j + nx * sv + q.vy }; }
// where a flight ends with keys inp held: { land, ci, T, la, hole }. t: with it, moving worlds count too
function phopFly(c, b0, inp, list, t, maxT = 3.2) {
  const P = PHOP, b = { x: b0.x, y: b0.y, vx: b0.vx, vy: b0.vy, from: b0.from, well: -1, dizzy: 0 }; let drift = 0; const h = 1 / 90;
  for (let s = 0; s < maxT; s += h) { const hit = phopAir(c, b, inp, h, list, t === undefined ? undefined : t + s); if (hit === 'hole') { const e = c.hole.exit; return { land: e, ci: c.pl[e].ci, T: s + 1.8, la: -Math.PI / 2, hole: true }; } if (hit >= 0) { const q = c.pl[hit]; let x = q.cx, y = q.cy; if (q.mov && t !== undefined) { phopWhere(c, q, t + s + h, phopTmp); x = phopTmp.x; y = phopTmp.y; } return { land: hit, ci: q.ci, T: s, la: Math.atan2(b.y - y, b.x - x), comet: !!q.path }; } if (b.well === -1) { if ((drift += h) > P.drift) break; } else drift = 0; }
  return { land: -1, ci: -1, T: maxT, la: 0 };
}
// Laying out a course and planning it takes half a second. Between rounds that is done a little at a time (ahead() below), so these
// three are written with resting places (yield); phopAll() goes through one without a rest
const phopAll = g => { let r; do r = g.next(); while (!r.done); return r.value; };
// every launch angle of a still world, running either way
const phopTable = (c, i, n) => phopAll(phopTableBy(c, i, n));
function* phopTableBy(c, i, n = PHOP.ang) {
  const P = PHOP, q = c.pl[i], d = q.r + P.R, list = c.near[i], out = []; for (const dir of [1, -1]) for (let k = 0; k < n; k++) { const a = k / n * PHOP_TAU, v = phopLaunch(q, a, dir * P.run * (q.kind === 'ice' ? 1.2 : 1)), e = phopFly(c, { x: q.x + Math.cos(a) * d, y: q.y + Math.sin(a) * d, vx: v.vx, vy: v.vy, from: i }, null, list); e.a = a; e.dir = dir; out.push(e); if (out.length % 12 === 0) yield; } return out;
}
// seconds to run from angle a0 to a1 going round in dir
function phopArc(q, a0, a1, dir) { const P = PHOP, d = ((((a1 - a0) * dir) % PHOP_TAU) + PHOP_TAU) % PHOP_TAU, w = P.run / (q.r + P.R) + dir * q.spin; return w > 0.25 ? d / w : 9; }
// the computer's knowledge of a course, worked out once: every launch and every pad, costed to the next world's own best jump
const phopPlan = c => c.plan || phopAll(c.planning = c.planning || phopPlanBy(c));
const phopThink = c => { if (!c.plan) (c.planning = c.planning || phopPlanBy(c)).next(); };   // (a little of it)
function* phopPlanBy(c) {
  const P = PHOP, tab = [], best = [], fin = c.byCi[c.n]; for (const i of c.stat) { const q = c.pl[i]; if (q.ci >= c.n) continue; tab[i] = yield* phopTableBy(c, i); for (const p of q.pads) for (const dir of [1, -1]) tab[i].push({ ...p.res, a: p.a, dir, pad: true }); }
  for (const i of c.stat) if (tab[i]) { const ci = c.pl[i].ci; let b = null; for (const e of tab[i]) if (e.ci > ci) { e.c1 = e.T - P.skip * (e.ci - ci - 1); if (!b || e.c1 < b.c1) b = e; } best[i] = b; }
  for (const i of c.stat) if (tab[i]) { const ci = c.pl[i].ci; for (const e of tab[i]) { if (e.ci <= ci) { e.cost = null; continue; } const q = c.pl[e.land], b = best[e.land]; e.cost = e.T - P.skip * (e.ci - ci - 1) + (q === fin ? Math.abs(phopWrap(c.rocketA - e.la)) * (q.r + P.R) / P.run : b ? phopArc(q, e.la, b.a, b.dir) + b.c1 : 3); } }
  return (c.plan = { tab });
}

/* ---------- the course ---------- */
const phopBuild = (k0, R) => phopAll(phopBuildBy(k0, R));
function* phopBuildBy(k0, R) {
  const P = PHOP, S = PHOP_SYS[k0], n = S.n, c = { k: k0, pl: [], stars: [], hole: null, comet: null, n, rocketA: -Math.PI / 2, plan: null, byCi: [] }, rnd = (a, b) => a + R() * (b - a);
  const add = o => { const q = Object.assign({ i: c.pl.length, ci: -1, x: 0, y: 0, r: 60, g: 1000, well: 128, kind: 'rock', spin: 0, pads: [], goo: [], vents: [], crit: null, orb: null, host: -1, path: null, mov: false, gone: false, crack: 0, back: 0, wob: 0, rot: 0, vx: 0, vy: 0, seed: Math.floor(R() * 9999) }, o); q.cx = q.x; q.cy = q.y; c.pl.push(q); return q; };
  const lists = () => { c.all = c.pl.map(q => q.i); c.stat = c.pl.filter(q => !q.mov).map(q => q.i); c.near = []; for (const i of c.stat) { const a = c.pl[i]; c.near[i] = c.stat.filter(j => Math.hypot(c.pl[j].x - a.x, c.pl[j].y - a.y) < 1200); } };
  const Y0 = 930; let prev = add({ ci: 0, x: 760, y: Y0, r: 92, well: 135, kind: 'start' });
  for (let k = 1; k <= n; k++) {
    let kind = 'rock', r = rnd(60, 100), g = 1000, well = 128, spin = 0; if (k === n) { kind = 'finish'; r = 104; well = 140; }
    else if (k0 === 1) { if (k % 5 === 3) r = rnd(116, 132); }
    else if (k0 === 2) r = rnd(66, 106);
    else if (k0 === 3) { kind = 'ice'; if (k % 7 > 3) { kind = 'crumb'; r = rnd(32, 40); g = 1250; well = 104; } }
    else if (k0 === 4) { if (k % 2) { kind = 'jelly'; r = rnd(60, 84); g = 960; } }
    else if (k0 === 5) { if (k % 2 === 0) { kind = 'gear'; spin = (R() < 0.5 ? -1 : 1) * rnd(0.5, 0.95); r = rnd(66, 96); } }
    else r = rnd(56, 84);
    const gap0 = kind === 'crumb' ? rnd(84, 116) : rnd(112, 168); let q = null;
    for (let at = 0; at < 16 && !q; at++) {
      const gap = Math.max(54, gap0 - Math.floor(at / 2) * 15), th = clamp((R() - 0.5) * 1.7 - (prev.y - Y0) / 520, -0.85, 0.85), d = prev.r + r + gap, x = prev.x + Math.cos(th) * d, y = prev.y + Math.sin(th) * d; if (c.pl.some(o => o !== prev && Math.hypot(o.x - x, o.y - y) < o.r + r + 130)) continue;
      const o = add({ ci: k, x, y, r, g, well, kind, spin }); lists(); if ((yield* phopTableBy(c, prev.i, 30)).some(e => e.ci >= k)) q = o; else c.pl.pop();
    }
    if (!q) q = add({ ci: k, x: prev.x + prev.r + r + 60, y: prev.y, r, g, well, kind, spin }); prev = q;
  }
  for (const q of c.pl) c.byCi[q.ci] = q; lists(); const at = k => c.byCi[k], clear = (x, y, pad, skip) => c.pl.every(q => q === skip || Math.hypot(q.x - x, q.y - y) > q.r + pad); c.cum = [0]; for (let k = 1; k <= n; k++) c.cum[k] = c.cum[k - 1] + Math.hypot(at(k).x - at(k - 1).x, at(k).y - at(k - 1).y); c.x1 = at(n).x;
  // what stands on a world keeps its distance from the rest of what stands there
  const room = (q, a, w) => q.pads.every(p => Math.abs(phopWrap(p.a - a)) * q.r > w + 26) && q.goo.every(p => Math.abs(phopWrap(p.a - a)) > p.w + w / q.r) && q.vents.every(p => Math.abs(phopWrap(p.a - a)) * q.r > w + 26);
  // springs (toadstools, coils, geysers, clams, pistons): each throws the same way every time, two or three worlds on
  const want = [0, 6, 3, 4, 4, 3, 1][k0]; let got = 0; for (let tr = 0; tr < 90 && got < want; tr++) {
    if (tr % 3 === 2) yield; const k = 1 + Math.floor(R() * (n - 4)), q = at(k); if (!q || q.spin || q.kind === 'crumb' || q.kind === 'jelly' || q.pads.length || [1, -1].some(d => at(k + d) && at(k + d).pads.length)) continue;
    for (let j = 0; j < 14; j++) { const a = -Math.PI / 2 + (R() - 0.5) * 2.4, lean = 0.12 + R() * 0.5, dx = Math.cos(a + lean), dy = Math.sin(a + lean), res = phopFly(c, { x: q.x + Math.cos(a) * (q.r + P.R + 4), y: q.y + Math.sin(a) * (q.r + P.R + 4), vx: dx * P.pad, vy: dy * P.pad, from: q.i }, null, c.near[q.i]); if (!res.hole && res.ci >= k + 2 && res.ci <= k + 3 && res.ci < n && c.pl[res.land].kind !== 'crumb' && res.T < 2.1) { q.pads.push({ a, dx, dy, lean, res, t: 9 }); got++; break; } }
  }
  // the ground itself
  if (k0 === 2) for (let k = 1; k < n; k++) { const q = at(k), pools = 1 + (k % 2); for (let i = 0; i < pools; i++) { const a = R() * PHOP_TAU, w = rnd(18, 26); if (room(q, a, w + 12)) q.goo.push({ a, w: w / q.r, hot: true }); } if (k % 3 === 1 || k % 5 === 0) { const a = -Math.PI / 2 + (R() - 0.3) * 1.6; if (room(q, a, 30)) q.vents.push({ a, ph: R() * P.vent, on: false }); } }
  if (k0 === 4) for (let k = 2; k < n; k += 2) { const q = at(k), a = R() * PHOP_TAU, w = rnd(30, 44); if (room(q, a, w + 10)) q.goo.push({ a, w: w / q.r, hot: false }); }
  if (k0 === 1 || k0 === 4 || k0 === 5) { let m = 0; for (let k = 2; k < n && m < 6; k++) { const q = at(k); if (q.spin || q.kind === 'jelly' || q.pads.length || R() < 0.4) continue; q.crit = { a: R() * PHOP_TAU, d: R() < 0.5 ? -1 : 1, sq: 0, n: m++ }; k++; } }
  if (k0 === 5) for (let k = 1; k < n; k += 2) { const h = at(k), r = rnd(19, 25), d = h.r + rnd(70, 84), w = (R() < 0.5 ? -1 : 1) * rnd(0.75, 1.1); if (!h.pads.length && c.byCi.every(q => q === h || Math.hypot(q.x - h.x, q.y - h.y) - q.r - d - r > 34)) { const m = add({ ci: h.ci, host: h.i, r, g: 1050, well: 62, kind: 'moon', mov: true, orb: { d, w, ph: R() * PHOP_TAU } }); h.moon = m.i; } }
  // the black hole: off the road, over a world a third of the way; it slings you three worlds on
  if (k0 < 6) for (let k = Math.floor(n * 0.22); k < n * 0.5 && !c.hole; k++) for (let j = 0; j < 14 && !c.hole; j++) {
    let ek = Math.min(n - 3, k + 3); while (ek < n - 2 && at(ek).kind === 'crumb') ek++; const q = at(k), e = at(ek); if (q.kind === 'crumb' || q.pads.length || q.moon !== undefined || e.kind === 'crumb' || e.i <= q.i + 1) continue; const a = -Math.PI / 2 + (R() - 0.5) * 1.5 * (R() < 0.75 ? 1 : 0.4), d = q.r + rnd(138, 172), x = q.x + Math.cos(a) * d, y = q.y + Math.sin(a) * d; if (!clear(x, y, 118, q) || y < 200 || e.moon !== undefined) continue;
    c.hole = { x, y, k, exit: e.i, t: 0, hit: 9 }; lists(); const T = yield* phopTableBy(c, q.i, 36), hits = T.filter(u => u.hole).length; let road = hits > 0 && hits < 15; for (let z = k - 1; road && z < k + 2; z++) road = (yield* phopTableBy(c, at(z).i, 36)).some(u => u.ci > z && !u.hole); if (!road) c.hole = null;
  }
  // the comet: comes from behind, skims a world two thirds in, bursts over one five further on
  { const k = k0 === 6 ? 2 : Math.round(n * 0.6), e = Math.min(n - 2, k + (k0 === 6 ? 3 : 5)), K = []; const up = (z, h) => [at(z).x, at(z).y - at(z).r - h]; const p0 = up(k, 86); K.push([p0[0] - 900, p0[1] - 420], [p0[0] - 420, p0[1] - 130], p0); for (let z = k + 1; z < e; z++) K.push(up(z, (z - k) % 2 ? 112 : 92)); K.push(up(e, 96));
    const D = [], cr = (a, b, d, f, u) => 0.5 * (2 * b + (d - a) * u + (2 * a - 5 * b + 4 * d - f) * u * u + (3 * b - a - 3 * d + f) * u * u * u); for (let i = 0; i < K.length - 1; i++) { const A = K[Math.max(0, i - 1)], B = K[i], E = K[i + 1], F = K[Math.min(K.length - 1, i + 2)]; for (let u = 0; u < 1; u += 0.05) D.push([cr(A[0], B[0], E[0], F[0], u), cr(A[1], B[1], E[1], F[1], u)]); } D.push(K[K.length - 1]);
    for (let it = 0; it < 8; it++) { for (const p of D) for (const q of c.pl) if (!q.mov) { const dx = p[0] - q.x, dy = p[1] - q.y, d = Math.hypot(dx, dy) || 1, m = q.r + P.comet.r + 46; if (d < m) p[1] -= (m - d) * 1.1; } for (let i = 1; i < D.length - 1; i++) { D[i][1] = (D[i - 1][1] + D[i][1] * 2 + D[i + 1][1]) / 4; } }
    let L = 0; const step = 14, p = [D[0].slice()]; for (let i = 1; i < D.length; i++) { const A = D[i - 1], B = D[i], l = Math.hypot(B[0] - A[0], B[1] - A[1]); let u = p.length * step - L; while (u <= l) { p.push([A[0] + (B[0] - A[0]) * u / l, A[1] + (B[1] - A[1]) * u / l]); u += step; } L += l; }
    const q = add({ ci: k, kind: 'comet', r: P.comet.r, g: 1300, well: 104, mov: true, gone: true, path: { p, d: step, L: (p.length - 1) * step, t0: -99 } }); c.comet = { i: q.i, k, e, wait: 0 }; }
  // flasks of fuel, a little off the straight line
  for (let k = 1; k < n - 1; k += 2) { const A = at(k), B = at(k + 1), dx = B.x - A.x, dy = B.y - A.y, L = Math.hypot(dx, dy), s = dx > 0 ? 1 : -1, m = (A.r + (L - A.r - B.r) / 2) / L, o = rnd(46, 92), x = A.x + dx * m + dy / L * s * o, y = A.y + dy * m - dx / L * s * o; if (clear(x, y, 32) && (!c.hole || Math.hypot(c.hole.x - x, c.hole.y - y) > 90)) c.stars.push({ x, y, by: -1, t: 0, ph: R() * 6 }); }
  lists(); phopMove(c, 0); return c;
}
// how far along the road a place is
function phopProg(c, x, y) { let best = 1e18, out = 0; for (let k = 0; k < c.n; k++) { const A = c.byCi[k], B = c.byCi[k + 1], dx = B.x - A.x, dy = B.y - A.y, L2 = dx * dx + dy * dy, u = clamp(((x - A.x) * dx + (y - A.y) * dy) / L2, 0, 1), a = A.x + dx * u - x, b = A.y + dy * u - y, d = a * a + b * b; if (d < best) { best = d; out = c.cum[k] + Math.sqrt(L2) * u; } } return out; }

/* ---------- the race ---------- */
MODES.planethop = {
  rand: () => Math.random(),
  // The loading screen opens the level twice: once to have its pictures painted, and once to play it. Both times it has to be the same
  // course (first), or the worlds painted for the first one are thrown away and the match begins on bare ones
  first: null,
  setup(st) {
    const F = st.first = Loading.on && this.first && this.first.at === Loading.t0 ? this.first : null, mix = F ? F.mix : [2, 3, 4, 5]; if (!F) for (let i = 3; i > 0; i--) { const j = Math.floor(this.rand() * (i + 1)); [mix[i], mix[j]] = [mix[j], mix[i]]; }
    Object.assign(st, { order: [1, ...mix], stat: { hops: [0, 0], jets: [0, 0], stars: [0, 0], taxi: [0, 0], rides: [0, 0], slings: [0, 0], perfect: [0, 0], bonks: [0, 0], best: [null, null], closest: null }, c: null, R: [], t: 0, told: [{}, {}] }); G.level.def.scenes = [...st.order, 6].map(k => PHOPart.SYS[k].scene); // (the systems of this match in turn: the next one's sky is fetched while this one is raced)
  },
  runner(c, i, n) { const q = c.byCi[0], r = { id: i, mode: 'ground', pi: q.i, a: -Math.PI / 2 + (i === n % 2 ? -0.17 : 0.17), s: 0, x: 0, y: 0, vx: 0, vy: 0, from: q.i, well: -1, face: 1, jets: 1, jetMax: 1, jetT: 0, jetA: 0, air: 0, drift: 0, buf: 0, dizzy: 0, bumpT: 0, hot: 0, last: q.i, reach: 0, prog: 0, farT: 0, tow: null, hole: null, sling: null, fin: null, up: -Math.PI / 2, sq: 0, gold: 0, riding: 0, critT: 0, roll: 0 }; this.stand(c, r); return r; },
  stand(c, r) { const q = c.pl[r.pi], d = q.r + PHOP.R; r.x = q.cx + Math.cos(r.a) * d; r.y = q.cy + Math.sin(r.a) * d; },
  resetRound(n, info) {
    const st = G.mst, m = G.match, k = info.suddenDeath ? 6 : (this.testCourse || st.order[Math.min(5, n) - 1]); st.k = k; st.sd = info.suddenDeath; const F = st.first, c = st.c = F && F.k === k ? F.c : st.next && st.next.k === k ? st.next.c || phopAll(st.next.by) : phopBuild(k, () => this.rand()); st.next = st.first = null; this.first = Loading.on ? { at: Loading.t0, mix: st.order.slice(1), k, c } : null;
    st.R = [0, 1].map(i => this.runner(c, i, n)); for (const r of st.R) { r.gold = Math.max(0, m.wins[1 - r.id] - m.wins[r.id]); if (r.gold) r.jets = r.jetMax = 2; }
    Object.assign(st, { t: 0, t0: 0, pre: 0, over: false, cele: 0, wait: null, mets: [], metT: 1.6, look: null, lead: 0, art: null }); G.slow = 1; PHOPart.enter(st); Cam.reset(); this.camera(st, 0, true); this.put(st);
  },
  // while the winner takes off, the next course is laid out and its first worlds are painted (planet-hop-art.js), so that nothing waits at the start of a round:
  // a little of it each tick
  ahead(st) {
    const m = G.match, k = this.testCourse || st.order[Math.min(5, m.round + 1) - 1]; if (Math.max(...m.wins) >= m.need) return; const N = st.next = st.next || { k, c: null, by: phopBuildBy(k, () => this.rand()) };
    if (N.c) phopThink(N.c); else for (let i = 0; i < 4 && !N.c; i++) { const r = N.by.next(); if (r.done) N.c = r.value; }
  },
  roundLines() { const st = G.mst, w = PHOP_SYS[st.k], r = st.R && st.R.find(q => q.gold); return w ? [w.name, w.hint, r ? NAMES[r.id] + ' gets a second jet' : '', r ? r.id : -1] : null; },
  put(st) { for (const r of st.R) { const p = G.players[r.id]; Object.assign(p, { x: r.x - PW / 2, y: r.y - PH / 2, vx: r.mode === 'ground' ? r.s : 0, vy: r.mode === 'ground' ? 0 : -60, grounded: r.mode === 'ground', alive: true, face: r.face, stun: 0 }); } },
  go() { const st = G.mst; st.t0 = st.t; Sfx.play('phGo'); fxShake(0.12); for (const r of st.R) if (r.gold) this.word(r, 'TWO JETS!', '#ffd36a', 22); },
  word(r, s, col, size = 22) { if (r.w && r.w.life > 0.1) r.w.life = 0.1; r.w = fxAdd({ kind: 'word', str: s, x: r.x, y: r.y - 46, vx: r.vx * 0.12, vy: -46, life: 0.85, col, size: size / Math.max(0.7, Cam.z || 1), grav: 20, drag: 1 }); },
  step(dt) { this.tick(G.mst, dt, true); },
  tick(st, dt, live) {
    const c = st.c; st.t += dt; phopMove(c, st.t); this.worlds(st, dt, live); const order = G.tickN & 1 ? [st.R[1], st.R[0]] : st.R; for (const r of order) this.run(st, r, live ? G.players[r.id].input : null, dt, live); for (const p of G.players) { p.pendingJump = false; p.pendingAct = false; }
    this.meet(st, live); for (const r of st.R) r.prog = r.mode === 'fin' ? c.cum[c.n] + 200 : phopProg(c, r.x, r.y); const [A, B] = st.R, lead = A.prog > B.prog + 30 ? 0 : B.prog > A.prog + 30 ? 1 : st.lead; if (live && lead !== st.lead && st.t - st.t0 > 3) { if (st.R[lead].prog - st.R[1 - lead].prog > 60) { st.lead = lead; Sfx.play('phLead', lead); } } else if (!live) st.lead = lead;
    if (live) this.behind(st, dt); this.camera(st, dt); this.put(st); if (st.over) { st.cele += dt; if (st.cele > 0.4) this.ahead(st); } if (live) this.finish(st, dt);
  },
  // the worlds' own lives: snowballs that crumble, volcanoes, little beasts, the comet, falling stones
  worlds(st, dt, live) {
    const c = st.c, P = PHOP; for (const q of c.pl) {
      if (q.wob > 0) q.wob = Math.max(0, q.wob - dt); for (const p of q.pads) p.t += dt;
      if (q.crack > 0 && !q.gone) { const was = q.crack; q.crack += dt; if (was < 0.6 && q.crack >= 0.6) Sfx.play('phCrack'); if (q.crack > P.crumb) { q.gone = true; q.crack = 0; q.back = P.crumbBack; Sfx.play('phShatter'); PHOPart.shatter(q); for (const r of st.R) if (r.mode === 'ground' && r.pi === q.i) this.lift(st, r, 150); } } else if (q.kind === 'crumb' && q.gone && (q.back -= dt) <= 0) { q.gone = false; q.wob = 0.4; FX.ring(q.x, q.y, q.r + 20, '#dff6ff', 4, 0.4); }
      for (const v of q.vents) { const on = (st.t + v.ph) % P.vent < P.ventOn; if (on && !v.on && Cam.see(q.x, q.y, 260)) Sfx.play('phVent'); v.on = on; }
      if (q.crit) { const w = q.crit; w.sq = Math.max(0, w.sq - dt); if (w.sq < 0.5) w.a = phopWrap(w.a + w.d * 24 / q.r * dt); for (const p of q.pads) if (Math.abs(phopWrap(p.a - w.a)) * q.r < 40) w.d = Math.sign(phopWrap(w.a - p.a)) || 1; for (const g of q.goo) if (Math.abs(phopWrap(g.a - w.a)) < g.w + 14 / q.r) w.d = Math.sign(phopWrap(w.a - g.a)) || 1; }
    }
    // the comet sets off when somebody gets near where it passes
    { const C0 = c.comet, q = c.pl[C0.i], P1 = q.path; if (q.on && q.gone) { q.on = false; C0.wait = P.comet.end; const [x, y] = P1.p[P1.p.length - 1]; Sfx.play('phPop'); fxShake(0.25); SPACE.boom(x, y, 0.8); FX.sparks(x, y, 26, '#bff4ff', null, 0, 420); for (const r of st.R) if (r.mode === 'ground' && r.pi === q.i) { this.lift(st, r, 0); r.vx = q.vx * 0.42; r.vy = 40; r.from = C0.i; } } if (live && !q.on) { C0.wait -= dt; if (C0.wait <= 0 && st.R.some(r => r.mode !== 'fin' && r.reach >= C0.k - 2 && r.reach <= C0.k)) { q.on = true; P1.t0 = st.t; q.gone = false; phopMove(c, st.t); Sfx.play('phComet'); if (!st.toldComet) { st.toldComet = true; HUD.say('A comet! Land on it and ride', 2.6); } } } }
    if (st.k === 2 && live) { st.metT -= dt; if (st.metT <= 0) { st.metT = 1.9; const r = st.R[Math.random() < 0.5 ? 0 : 1], k = Math.min(c.n - 1, Math.max(1, r.reach + (Math.random() < 0.6 ? 1 : 0))), q = c.byCi[k], a = -Math.PI / 2 + (Math.random() - 0.5) * 2; st.mets.push({ q: q.i, a, x: q.x + Math.cos(a) * q.r, y: q.y + Math.sin(a) * q.r, t: 0 }); Sfx.play('phMeteor'); } }
    for (let i = st.mets.length - 1; i >= 0; i--) { const m = st.mets[i], was = m.t; m.t += dt; if (was < 1.15 && m.t >= 1.15) { Sfx.play('phImpact'); if (Cam.see(m.x, m.y, 100)) fxShake(0.2); SPACE.boom(m.x, m.y, 0.7); if (live) for (const r of st.R) { const d = Math.hypot(r.x - m.x, r.y - m.y); if (d < 66 && ['ground', 'air'].includes(r.mode)) this.knock(st, r, (r.x - m.x) / (d || 1), (r.y - m.y) / (d || 1), P.knock); } } if (m.t > 2.4) st.mets.splice(i, 1); }
  },
  // off the ground with v outwards
  lift(st, r, v) { const q = st.c.pl[r.pi], nx = Math.cos(r.a), ny = Math.sin(r.a), sv = r.s + q.spin * (q.r + PHOP.R); r.mode = 'air'; r.from = q.i; r.vx = nx * v - ny * sv + q.vx; r.vy = ny * v + nx * sv + q.vy; r.x += nx; r.y += ny; r.air = 0; r.drift = 0; r.buf = 0; r.riding = 0; },
  jump(st, r, live) {
    const q = st.c.pl[r.pi], v = phopLaunch(q, r.a, r.s, r.stuck ? 0.8 : 1), nx = Math.cos(r.a), ny = Math.sin(r.a); r.mode = 'air'; r.tries = (r.tries || 0) + 1; r.vx = v.vx; r.vy = v.vy; r.from = q.i; r.air = r.drift = r.buf = 0; r.x += nx * 0.5; r.y += ny * 0.5; r.sq = -0.3; r.riding = 0; Sfx.play(q.kind === 'jelly' ? 'phBoing' : 'phJump', r.id); PHOPart.dust(q, r.x - nx * 14, r.y - ny * 14, nx, ny, 6);
  },
  // the jet: the way you hold on the screen, or on and up with nothing held
  jet(st, r, inp, live) {
    if (r.jets <= 0) { if (!(r.nopeT > st.t)) { r.nopeT = st.t + 0.5; Sfx.play('phNope', r.id); SPACE.smoke(r.x, r.y, 2, 'steam', 7); } return; } if (r.mode === 'ground') this.jump(st, r, live);
    const kx = (inp.right ? 1 : 0) - (inp.left ? 1 : 0), ky = (inp.down ? 1 : 0) - (inp.up || inp.jump ? 1 : 0); let ux = kx, uy = ky; if (!kx && !ky) { ux = Math.sign(r.vx) || 1; uy = -0.6; } const l = Math.hypot(ux, uy) || 1; ux /= l; uy /= l; r.vx += ux * PHOP.jet; r.vy += uy * PHOP.jet; const sp = Math.hypot(r.vx, r.vy); if (sp > PHOP.vAir) { r.vx *= PHOP.vAir / sp; r.vy *= PHOP.vAir / sp; }
    r.jets--; r.jetT = 0.38; r.jetA = Math.atan2(uy, ux); r.drift = 0; r.air = Math.max(0, r.air - 0.6); if (live) st.stat.jets[r.id]++; st.told[r.id].jet = true; Sfx.play('phJet', r.id); rumble(r.id, 0.15, 0.35, 90); PHOPart.jet(r, ux, uy);
  },
  knock(st, r, ux, uy, v) { if (r.mode === 'ground') { this.lift(st, r, 230); r.vx += ux * v * 0.6; r.vy += uy * v * 0.6; } else { r.vx += ux * v; r.vy += uy * v; } r.dizzy = PHOP.dizzy; Sfx.play('phBonk', r.id); FX.hit(r.x, r.y, { k: 0.8, col: '#ffe08a' }); rumble(r.id, 0.4, 0.5, 130); },
  run(st, r, inp, dt, live) {
    const P = PHOP, c = st.c, p = G.players[r.id]; for (const k of ['dizzy', 'bumpT', 'jetT', 'buf', 'hot', 'critT']) r[k] = Math.max(0, r[k] - dt); r.sq *= Math.exp(-dt * 9); r.stuck = false;
    if (r.mode === 'fin') return; if (r.mode === 'tow') { this.taxi(st, r, dt); return; } if (r.mode === 'hole') { this.whirl(st, r, inp, dt, live); return; } if (r.mode === 'sling') { this.fling(st, r, dt); return; }
    const jp = inp && (p.pendingJump), act = inp && p.pendingAct, keys = r.dizzy > 0 ? null : inp; if (jp) r.buf = P.buf;
    if (r.mode === 'ground') {
      const q = c.pl[r.pi], ice = q.kind === 'ice' || q.kind === 'crumb', goo = q.goo.find(g => Math.abs(phopWrap(g.a - r.a)) < g.w); r.stuck = !!(goo && !goo.hot); const top = P.run * (ice ? 1.2 : 1) * (r.stuck ? 0.42 : 1), want = keys ? ((keys.right ? 1 : 0) - (keys.left ? 1 : 0)) * top : 0, acc = (!want ? P.fric : Math.sign(want) !== Math.sign(r.s) && r.s ? P.acc + P.fric : P.acc) * (ice ? 0.3 : 1) * (r.stuck ? 2 : 1); r.s = approach(r.s, want, acc * dt); if (want) r.face = Math.sign(want); r.a = phopWrap(r.a + (r.s / (q.r + P.R) + q.spin) * dt); this.stand(c, r); r.roll += Math.abs(r.s) * dt; r.up += phopWrap(r.a - r.up) * Math.min(1, dt * 20); if (q.path) { if (!r.riding && live) { st.stat.rides[r.id]++; } r.riding += dt; }
      if (goo && goo.hot) { const off = phopWrap(r.a - goo.a), d = r.hot > 0 && r.hd ? r.hd : Math.abs(r.s) > 60 ? Math.sign(r.s) : Math.sign(off) || r.face; r.hd = d; r.s = d * Math.min(340, ((goo.w - off * d) * (q.r + P.R) + 34) / 0.58); this.lift(st, r, 330); // (thrown clear of it: straight up would land on it again, for ever)
        r.dizzy = 0.32; r.hot = 0.8; Sfx.play('phHot', r.id); this.word(r, 'HOT!', '#ffb04a'); FX.sparks(r.x, r.y, 12, '#ffb04a', r.a, 1, 260); return; }
      for (const v of q.vents) if (v.on && Math.abs(phopWrap(v.a - r.a)) * q.r < 24) { r.s *= 0.7; this.lift(st, r, 625); r.hot = 1; r.jets = Math.max(r.jets, r.jetMax); Sfx.play('phPad', r.id); this.word(r, 'WHOOSH!', '#ffb04a'); FX.sparks(r.x, r.y, 18, '#ff9a4a', r.a, 0.7, 420); return; }
      for (const v of q.pads) if (Math.abs(phopWrap(v.a - r.a)) * q.r < 17) { const ex = v.dx, ey = v.dy; r.mode = 'air'; r.from = q.i; r.x = q.cx + Math.cos(v.a) * (q.r + P.R + 4); r.y = q.cy + Math.sin(v.a) * (q.r + P.R + 4); r.vx = ex * P.pad; r.vy = ey * P.pad; r.air = r.drift = r.buf = 0; r.jets = Math.max(r.jets, r.jetMax); r.sq = -0.5; r.face = Math.sign(ex) || 1; v.t = 0; Sfx.play('phPad', r.id); rumble(r.id, 0.2, 0.5, 120); FX.ring(r.x, r.y, 60, '#ffffff', 4, 0.35); PHOPart.dust(q, r.x, r.y, ex, ey, 10); return; }
      const w = q.crit; if (w && w.sq <= 0.4 && !r.critT && Math.abs(phopWrap(w.a - r.a)) * (q.r + 10) < 25) { const s = Math.sign(phopWrap(r.a - w.a)) || 1; r.critT = 0.6; w.sq = 0.6; r.s = s * 190; this.lift(st, r, 190); r.dizzy = 0.2; Sfx.play('phBump', r.id); this.word(r, 'OOF!', '#ffe08a', 18); return; }
      if (r.buf > 0 && !r.dizzy) this.jump(st, r, live); else if (act && !r.dizzy) this.jet(st, r, inp, live);
    } else {
      r.air += dt; if (act && !r.dizzy) this.jet(st, r, inp, live); const hit = phopAir(c, r, keys, dt, c.all); if (r.well === -1) r.drift += dt; else r.drift = 0; const q = c.pl[r.well >= 0 ? r.well : r.from]; if (q) r.up += phopWrap(Math.atan2(r.y - q.cy, r.x - q.cx) - r.up) * Math.min(1, dt * 7); { const f = -Math.sin(r.up) * r.vx + Math.cos(r.up) * r.vy; if (Math.abs(f) > 40) r.face = Math.sign(f); }
      if (hit === 'hole') { r.mode = 'hole'; r.hole = { t: 0, a: Math.atan2(r.y - c.hole.y, r.x - c.hole.x), press: 0, buf: false }; c.hole.hit = 0; r.vx = r.vy = 0; Sfx.play('phHole', r.id); return; }
      if (hit >= 0) this.land(st, r, hit, keys, live); else { let lost = false; if (r.drift > 0.3) lost = !c.stat.some(i => { const q = c.pl[i]; return Math.hypot(r.x - q.x, r.y - q.y) - q.r < P.far; }); if (r.drift > P.drift || r.air > P.longAir || lost) { this.call(st, r, null, live); return; } }
    }
    for (const s of c.stars) if (s.by < 0 && Math.abs(s.x - r.x) < 40 && Math.hypot(s.x - r.x, s.y - r.y) < 23 + P.R) { s.by = r.id; s.t = st.t; r.jets = Math.min(P.cap, r.jets + 1); if (live) st.stat.stars[r.id]++; Sfx.play('phStar', r.id); FX.glint(s.x, s.y, '#ffe9a0'); FX.sparks(s.x, s.y, 12, '#ffd34a', null, 0, 230); this.word(r, '+1 JET', '#ffe08a', 18); }
    const k = this.rocket(c), F = k.q; if (r.mode === 'ground' ? r.pi === F.i && Math.abs(phopWrap(r.a - k.a)) * (F.r + P.R) < 28 : Math.hypot(r.x - k.x, r.y - k.y) < P.rocket + P.R) { r.mode = 'fin'; r.fin = st.t; r.vx = r.vy = 0; }
  },
  rocket(c) { const q = c.byCi[c.n], a = c.rocketA; return { q, a, fx: q.x + Math.cos(a) * q.r, fy: q.y + Math.sin(a) * q.r, x: q.x + Math.cos(a) * (q.r + 34), y: q.y + Math.sin(a) * (q.r + 34) }; },
  land(st, r, i, inp, live) {
    const P = PHOP, c = st.c, q = c.pl[i], dx = r.x - q.cx, dy = r.y - q.cy, d = Math.hypot(dx, dy) || 1, nx = dx / d, ny = dy / d, tx = -ny, ty = nx, sv = q.spin * (q.r + P.R), ax = r.vx - q.vx - tx * sv, ay = r.vy - q.vy - ty * sv, vn = ax * nx + ay * ny, vt = ax * tx + ay * ty, a = Math.atan2(ny, nx); r.x = q.cx + nx * (q.r + P.R); r.y = q.cy + ny * (q.r + P.R); r.jets = Math.max(r.jets, r.jetMax);
    const reach = Math.max(r.reach, q.path ? r.reach : q.ci); if (reach > r.reach) { if (live) st.stat.hops[r.id] += 1; r.reach = reach; } if (!q.mov) r.last = i; else if (q.orb) r.last = q.host; q.wob = 0.35; PHOPart.dust(q, r.x - nx * 14, r.y - ny * 14, nx, ny, 5 + Math.min(8, -vn / 60));
    const w = q.crit; if (w && w.sq <= 0 && Math.abs(phopWrap(w.a - a)) * (q.r + 10) < 30) { w.sq = 2; r.jets = Math.min(P.cap, r.jets + 1); r.vx = nx * 520 + tx * vt * 0.8; r.vy = ny * 520 + ty * vt * 0.8; r.x += nx * 2; r.y += ny * 2; r.from = i; r.air = r.drift = 0; r.sq = 0.45; Sfx.play('phStomp', r.id); this.word(r, 'BOING! +1 JET', '#9ff5b0', 18); FX.hit(r.x - nx * 10, r.y - ny * 10, { k: 0.6, col: '#c8ffb8' }); return; }
    if (q.kind === 'jelly' && !(inp && inp.down) && r.buf <= 0 && -vn > 150) { const e = 1.6; r.vx = ax - e * vn * nx + q.vx + tx * sv; r.vy = ay - e * vn * ny + q.vy + ty * sv; r.x += nx; r.y += ny; r.from = i; r.air = r.drift = 0; r.sq = 0.4; Sfx.play('phBoing', r.id); return; }
    r.mode = 'ground'; r.pi = i; r.a = a; r.s = clamp(vt * 0.82, -P.vMax, P.vMax); r.air = r.drift = 0; if (r.s) r.face = Math.sign(r.s); r.sq = clamp(-vn / 900, 0.15, 0.45); Sfx.play(q.path ? 'phRide' : 'phLand', r.id); if (q.kind === 'crumb' && !q.crack) q.crack = 0.001; if (q.path) { this.word(r, 'RIDE IT!', '#bff4ff', 26); r.jets = Math.min(P.cap, r.jets + 1); }
  },
  // round the black hole, once; jump or jet while the ring is lit and it throws you one world further
  whirl(st, r, inp, dt, live) {
    const P = PHOP.hole, c = st.c, H = c.hole, h = r.hole, p = G.players[r.id], was = h.t; h.t += dt; const u = h.t / P.T, R1 = 46 - 14 * u; h.a += dt * (7 + 13 * u); r.x = H.x + Math.cos(h.a) * R1; r.y = H.y + Math.sin(h.a) * R1 * 0.62; r.up = h.a; H.hit = 0;
    if (inp && !h.press && (p.pendingJump || p.pendingAct)) h.press = u >= P.w0 && u <= P.w1 ? 1 : -1; if (h.press === 1 && !h.said) { h.said = true; Sfx.play('phPerfect', r.id); this.word(r, 'PERFECT!', '#9ffff0', 28); if (live) st.stat.perfect[r.id]++; }
    if (u >= 1 || h.press === 1 && u >= P.w1 - 0.04) { const k = c.pl[H.exit].ci, e = h.press === 1 ? c.byCi[Math.min(c.n - 2, k + 1)] : c.pl[H.exit], ex = e.x - 8, ey = e.y - e.r - 96; r.mode = 'sling'; r.sling = { t: 0, T: clamp(Math.hypot(ex - r.x, ey - r.y) / 1250, 0.4, 0.85), x0: r.x, y0: r.y, x1: ex, y1: ey, mx: (r.x + ex) / 2, my: Math.min(r.y, ey) - 130, e: e.i }; r.hole = null; if (live) st.stat.slings[r.id]++; Sfx.play('phSling', r.id); fxShake(0.2); rumble(r.id, 0.5, 0.7, 260); FX.ring(H.x, H.y, 90, '#ffd9a0', 6, 0.4); }
  },
  fling(st, r, dt) { const s = r.sling, x = r.x, y = r.y; s.t += dt; const u = Math.min(1, s.t / s.T), v = 1 - u; r.x = v * v * s.x0 + 2 * v * u * s.mx + u * u * s.x1; r.y = v * v * s.y0 + 2 * v * u * s.my + u * u * s.y1; r.vx = (r.x - x) / dt; r.vy = (r.y - y) / dt; r.up = Math.atan2(r.vy, r.vx); r.face = 1; if (u >= 1) { const q = st.c.pl[s.e]; r.mode = 'air'; r.sling = null; r.vx = 90; r.vy = 130; r.from = q.i; r.last = q.mov ? r.last : q.i; r.air = r.drift = 0; r.jets = Math.max(r.jets, r.jetMax); r.up = -Math.PI / 2; } },
  // the space tug: back to the last world you stood on, or (far behind) on to near the front
  call(st, r, to, live) { const c = st.c, i = to === null ? r.last : to, q = c.pl[i], d = Math.hypot(q.x - r.x, q.y - q.r - r.y); r.mode = 'tow'; r.tow = { t: 0, T: clamp(0.75 + d / 1500, 0.85, 1.7), x0: r.x, y0: r.y, i, on: to !== null }; r.vx = r.vy = r.s = 0; r.dizzy = 0; r.farT = 0; if (live) st.stat.taxi[r.id]++; Sfx.play(to === null ? 'phOops' : 'phTaxi', r.id); this.word(r, to === null ? 'WHOOPS!' : 'TAXI!', '#ffe08a'); },
  taxi(st, r, dt) { const c = st.c, w = r.tow, q = c.pl[w.i], x1 = q.cx, y1 = q.cy - q.r - PHOP.R; w.t += dt; const u = clamp(w.t / w.T, 0, 1), e = u * u * (3 - 2 * u); r.x = w.x0 + (x1 - w.x0) * e; r.y = w.y0 + (y1 - w.y0) * e - Math.sin(u * Math.PI) * 80; r.up += phopWrap(-Math.PI / 2 - r.up) * Math.min(1, dt * 9); if (u >= 1) { if (q.gone) { q.gone = false; q.back = 0; } q.crack = 0; r.mode = 'ground'; r.pi = w.i; r.a = -Math.PI / 2; r.s = 0; r.last = w.i; r.tow = null; r.jets = Math.max(r.jets, r.jetMax); r.reach = Math.max(r.reach, q.ci); this.stand(c, r); Sfx.play('phLand', r.id); } },
  behind(st, dt) { const c = st.c; for (const r of st.R) { // (three tries and a quarter of a minute at the same world: the taxi helps them over)
      if (r.reach !== r.at) { r.at = r.reach; r.tries = 0; r.since = 0; } r.since += dt; if (r.since > 14 && r.tries > 2 && r.mode === 'ground' && r.reach < c.n - 1) { let k = r.reach + 1; while (k < c.n - 1 && (c.byCi[k].kind === 'crumb' || c.byCi[k].mov)) k++; r.since = 0; this.call(st, r, c.byCi[k].i, true); } }
    if (st.sd) return; for (const r of st.R) { const o = st.R[1 - r.id], far = !['fin', 'tow', 'hole', 'sling'].includes(r.mode) && o.mode !== 'fin' && o.prog - r.prog > PHOP.lift; r.farT = far ? r.farT + dt : 0; if (r.farT < PHOP.liftT) continue; r.farT = 0; let k = Math.min(c.n - 2, o.reach - 2); while (k > r.reach && c.byCi[k].kind === 'crumb') k--; if (k > r.reach) this.call(st, r, c.byCi[k].i, true); } },
  // the two of them: a bump, or a bonk from whoever is on the jet
  meet(st, live) {
    const P = PHOP, [A, B] = st.R, ok = r => r.mode === 'ground' || r.mode === 'air'; if (!ok(A) || !ok(B) || !live) return; const dx = B.x - A.x, dy = B.y - A.y, d = Math.hypot(dx, dy), m = P.R * 2; if (d >= m) return; const nx = d > 0.001 ? dx / d : 1, ny = d > 0.001 ? dy / d : 0;
    for (const [r, s] of [[A, -1], [B, 1]]) { const o = (m - d) / 2; if (r.mode === 'ground') { const q = st.c.pl[r.pi]; r.a = phopWrap(r.a + (nx * -Math.sin(r.a) + ny * Math.cos(r.a)) * s * o / (q.r + P.R)); this.stand(st.c, r); } else { r.x += nx * s * o; r.y += ny * s * o; } } if (A.bumpT || B.bumpT) return; A.bumpT = B.bumpT = 0.4; const a = A.jetT > 0, b = B.jetT > 0;
    if (a !== b) { const w = a ? A : B, l = a ? B : A, s = a ? 1 : -1; this.knock(st, l, nx * s, ny * s, P.knock); this.word(w, 'BONK!', '#ffd36a', 28); hitStop(0.05); st.stat.bonks[w.id]++; }
    else { for (const [r, s] of [[A, -1], [B, 1]]) if (r.mode === 'ground') r.s = r.s * 0.3 + s * 60 * Math.sign((nx * -Math.sin(r.a) + ny * Math.cos(r.a)) || 1); if (A.mode === 'air' && B.mode === 'air') { const va = A.vx * nx + A.vy * ny, vb = B.vx * nx + B.vy * ny; if (va > vb) { A.vx += (vb - va) * nx; A.vy += (vb - va) * ny; B.vx += (va - vb) * nx; B.vy += (va - vb) * ny; } } Sfx.play('phBump'); FX.sparks((A.x + B.x) / 2, (A.y + B.y) / 2, 6, '#ffffff', null, 0, 160); }
  },
  finish(st, dt) {
    const [a, b] = st.R, c = st.c; if (a.fin === null && b.fin === null) { if (st.t - st.t0 > PHOP.bell) { st.over = true; matchRoundEnd(Math.abs(a.prog - b.prog) < 4 ? -1 : a.prog > b.prog ? 0 : 1, 'Farther along at the bell!'); } return; } if (st.wait === null) st.wait = 0.03; st.wait -= dt; if (st.wait > 0 && (a.fin === null || b.fin === null)) return; st.over = true;
    if (a.fin !== null && b.fin !== null && Math.abs(a.fin - b.fin) < 0.02) { matchRoundEnd(-1, 'Both at the rocket: a dead heat!'); return; } const w = a.fin !== null && (b.fin === null || a.fin < b.fin) ? 0 : 1, l = st.R[1 - w], T = st.t - st.t0, left = c.n - l.reach, m = Math.max(0.05, (c.cum[c.n] - l.prog) / 210); if (st.stat.best[w] === null || T < st.stat.best[w]) st.stat.best[w] = T; if (!st.stat.closest || m < st.stat.closest.m) st.stat.closest = { w, m }; st.won = w; Sfx.play('phRocket'); fxShake(0.2);
    matchRoundEnd(w, left <= 0 ? 'By a whisker!' : left === 1 ? 'One world ahead!' : left + ' worlds ahead!');
  },
  idle(dt) { const st = G.mst, m = G.match; if (!st.c) return; if (m.phase === 'end') { this.tick(st, dt, false); return; } st.t += dt; st.pre += dt; phopMove(st.c, st.t); for (const r of st.R) this.stand(st.c, r); for (const q of st.c.pl) for (const v of q.vents) v.on = (st.t + v.ph) % PHOP.vent < PHOP.ventOn; this.camera(st, dt, false); this.put(st); },
  tiebreak() { const s = G.mst.stat.stars; return s[0] === s[1] ? -1 : { winner: s[0] > s[1] ? 0 : 1, reason: 'Most fuel this match!' }; },
  stats() { const s = G.mst.stat, f = t => (t === null ? '–' : t.toFixed(1)), o = [{ label: 'Worlds', values: s.hops.slice() }, { label: 'Jets', values: s.jets.slice() }, { label: 'Slingshots', values: s.slings.slice() }, { label: 'Comet rides', values: s.rides.slice() }, { label: 'Best round', values: [f(s.best[0]), f(s.best[1])] }]; if (s.closest) o.push('Closest finish: ' + NAMES[s.closest.w] + ' by ' + s.closest.m.toFixed(1) + ' s.'); return o; },
  // one picture for both: the two of them and the leader's next world; too far apart, it stays with the leader
  opening(st) { this.camera(st, 0, true); },
  camera(st, dt, cut) {
    const c = st.c, [A, B] = st.R, pre = G.match && G.match.phase !== 'live' && !st.over, lead = A.prog >= B.prog ? A : B, nq = c.byCi[Math.min(c.n, lead.reach + 1)], big = hudBig(), zMin = big ? 0.68 : 0.61, zMax = 1.06; let x0 = Math.min(A.x, B.x, nq.x - nq.r * 0.6) - 40, x1 = Math.max(A.x, B.x, nq.x + nq.r * 0.8) + 40, y0 = Math.min(A.y, B.y, nq.y - nq.r) - 50, y1 = Math.max(A.y, B.y, nq.y + nq.r) + 40;
    for (const r of [A, B]) if (r.mode === 'hole' && (r === lead || Math.abs(r.x - lead.x) < 900)) { x0 = Math.min(x0, r.x - 150); x1 = Math.max(x1, r.x + 150); y0 = Math.min(y0, r.y - 130); y1 = Math.max(y1, r.y + 130); }
    if (st.over && st.won !== undefined) { const k = this.rocket(c); x0 = k.x - 300; x1 = k.x + 300; y0 = k.y - 330; y1 = k.y + 74; } if (pre) { const q = c.byCi[0], e = c.byCi[1]; x0 = q.x - 230; x1 = e.x + e.r + 60; y0 = Math.min(q.y - q.r, e.y - e.r) - 130; y1 = Math.max(q.y + q.r, e.y + e.r) + 30; }
    const mx = 90, top = 74, bot = 56; let z = clamp(Math.min((W - 2 * mx) / (x1 - x0), (H - top - bot) / (y1 - y0)), zMin, zMax), cx = (x0 + x1) / 2, cy = (y0 + y1) / 2 - ((top + H - bot) / 2 - H / 2) / z; if (!pre && !(st.over && st.won !== undefined)) { const hx = (W / 2 - 150) / z, a = (H / 2 - 110) / z, b = (H / 2 - 90) / z; cx = clamp(cx, lead.x - hx, lead.x + hx); cy = clamp(cy, lead.y - b, lead.y + a); }
    if (pre) cx = c.byCi[0].x + (W / 2 - 160) / z; // (the two at the start stand beside the countdown and its line of words, not under them)
    if (pre && st.pre < 1.7) { const e = c.byCi[Math.min(c.n, 4)], u = clamp(st.pre / 1.7, 0, 1), k = 1 - u * u * (3 - 2 * u); cx += (e.x - cx) * k; cy += (e.y - cy) * k; z += (0.62 - z) * k; cut = true; }
    if (!st.look || cut) st.look = { x: cx, y: cy, z }; const L = st.look, k = 1 - Math.exp(-dt * (lead.mode === 'sling' ? 6 : 3.4)); L.x += (cx - L.x) * k; L.y += (cy - L.y) * k; L.z += (z - L.z) * (1 - Math.exp(-dt * 2.2)); const w = W / L.z, h = H / L.z; Cam.shot = { x: L.x - w / 2, y: L.y - h / 2, w, h, t: 9 }; if (cut) { Cam.cx = L.x; Cam.cy = L.y; Cam._z = L.z; Cam.place(); }
  },
};

Object.assign(Sfx.extra, {
  phGo() { this.tone(262, 0.4, 'sawtooth', 0.05, 784); this.tone(523, 0.35, 'square', 0.024, 1047, 0.06); this.noise(0.4, { f: 1400, to: 3000, vol: 0.05 }); },
  phJump(p) { this.tone(300 * p, 0.16, 'triangle', 0.07, 640 * p); this.noise(0.07, { f: 1600, vol: 0.02 }); },
  phBoing(p) { this.tone(170 * p, 0.32, 'sine', 0.1, 680 * p); this.tone(340 * p, 0.2, 'triangle', 0.04, 980 * p, 0.03); },
  phJet(p) { this.noise(0.36, { f: 900, to: 2800, vol: 0.09 }); this.tone(190 * p, 0.3, 'sawtooth', 0.045, 520 * p); },
  phNope(p) { this.tone(220 * p, 0.09, 'triangle', 0.04, 160 * p); this.noise(0.12, { f: 700, vol: 0.03 }); },
  phLand(p) { this.tone(150 * p, 0.09, 'sine', 0.08, 80); this.noise(0.05, { f: 800, vol: 0.026 }); },
  phPad(p) { this.tone(210 * p, 0.42, 'sine', 0.12, 1180 * p); this.tone(420 * p, 0.3, 'triangle', 0.05, 1560 * p, 0.03); this.noise(0.24, { f: 1500, to: 3200, vol: 0.05 }); },
  phVent() { this.noise(0.75, { f: 420, to: 1500, vol: 0.07 }); this.tone(74, 0.5, 'sawtooth', 0.05, 130); },
  phHot(p) { this.tone(720 * p, 0.22, 'square', 0.035, 1500 * p); this.noise(0.34, { f: 3400, vol: 0.06 }); },
  phStar(p) { [880, 1175, 1568].forEach((f, i) => this.tone(f * p, 0.1, 'triangle', 0.045, null, i * 0.045)); },
  phStomp(p) { this.tone(420 * p, 0.12, 'square', 0.05, 180 * p); this.tone(230 * p, 0.3, 'sine', 0.1, 860 * p, 0.05); },
  phCrack() { this.noise(0.08, { f: 3400, vol: 0.07 }); this.noise(0.08, { f: 2200, vol: 0.06, delay: 0.13 }); },
  phShatter() { this.noise(0.36, { f: 5200, to: 1900, vol: 0.11 }); [1568, 2093, 2637].forEach((f, i) => this.tone(f, 0.2, 'triangle', 0.028, f * 0.7, i * 0.035)); },
  phHole(p) { this.tone(90, 1, 'sawtooth', 0.07, 420); this.tone(180 * p, 1, 'sine', 0.08, 900 * p); this.noise(1, { f: 300, to: 2400, vol: 0.06 }); },
  phPerfect(p) { [784, 988, 1175, 1568].forEach((f, i) => this.tone(f * p, 0.12, 'triangle', 0.05, null, i * 0.04)); },
  phSling(p) { this.tone(300 * p, 0.6, 'sawtooth', 0.07, 1500 * p); this.noise(0.6, { f: 1000, to: 4200, vol: 0.1 }); this.tone(80, 0.3, 'sine', 0.12, 40); },
  phComet() { this.tone(1300, 1.4, 'sine', 0.035, 620); this.tone(1950, 1.2, 'sine', 0.02, 930, 0.06); this.noise(1.4, { f: 2600, to: 900, vol: 0.045 }); },
  phRide(p) { [523, 784, 1047].forEach((f, i) => this.tone(f * p, 0.16, 'triangle', 0.06, null, i * 0.06)); this.noise(0.3, { f: 2600, vol: 0.05 }); },
  phPop() { this.tone(160, 0.3, 'sine', 0.13, 60); this.noise(0.5, { f: 2400, to: 500, vol: 0.12 }); [1319, 1760, 2349].forEach((f, i) => this.tone(f, 0.2, 'sine', 0.03, null, i * 0.05)); },
  phMeteor() { this.tone(1500, 1.05, 'sine', 0.03, 300); },
  phImpact() { this.tone(100, 0.3, 'sine', 0.13, 38); this.noise(0.3, { f: 700, to: 180, vol: 0.11 }); },
  phBonk(p) { this.tone(260 * p, 0.14, 'square', 0.06, 80); this.noise(0.13, { f: 1500, vol: 0.07 }); this.tone(1050, 0.1, 'triangle', 0.03, 520); },
  phBump() { this.tone(210, 0.09, 'triangle', 0.07, 110); this.noise(0.05, { f: 900, vol: 0.03 }); },
  phOops(p) { this.tone(820 * p, 0.5, 'triangle', 0.06, 230 * p); },
  phTaxi() { this.tone(880, 0.12, 'square', 0.03, 1100); this.tone(1100, 0.16, 'square', 0.03, 880, 0.14); this.noise(0.4, { f: 1200, vol: 0.03 }); },
  phLead(p) { this.tone(660 * p, 0.07, 'triangle', 0.03); this.tone(990 * p, 0.1, 'triangle', 0.03, null, 0.06); },
  phRocket() { this.noise(2, { f: 240, to: 1700, vol: 0.15 }); this.tone(60, 1.8, 'sawtooth', 0.08, 190); },
});
