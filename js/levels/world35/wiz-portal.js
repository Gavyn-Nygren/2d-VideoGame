/* Pip & Bo - Level 35-1 Moonwick Academy: class 9 'portal' (Portal Class, spell Door). */
'use strict';

/* ===== 35-1 class 9: Portal Class (WIZ_PHASES.portal) ============================================================
   It is nearly midnight and the school clock has stopped: its twelve little chimes have gone to sleep all over the clock
   tower. One hero flies about on a giant stick of chalk and draws magic doors; the other dives into one door and shoots
   out of the other. Wake the chimes, then ring the great bell.

   THE TWO JOBS (fixed for the whole class; the room field `first` is the DRAWER)
   - DRAWER (action word "draw"): flies freely (all four directions). There are old empty door frames in the floors, walls
     and ceilings; near one, the action draws a door in it. Two doors are open at a time and each leads to the other. A
     third door shuts the one the JUMPER can't use now (wizPoKeep), so one press each time is enough. Away from any
     frame the action draws a silly doodle.
   - JUMPER (action word "dive"): walks, jumps, and goes into a door by stepping into it. Whoever goes in fast comes out
     fast, the way that door points: the action beside a door hops up and dives in head first, in the air it dives down
     (a little towards a door below). Out of a floor door they land just beside it.
   FIVE PLACES (WIZPO_PLACES; u from the left wall, v up from the floor), three sleeping chimes in each of the first four.
   A chime hangs where a frame points; in places 1 to 3 one of them only pretends to sleep and flies off once. With all three awake the way out glows: dive through its door and crash into the
   next place (wizPoLeave: a scripted flight, the DRAWER follows).
     0 The Door Shop     warm lamps, shelves, cuckoo clocks. Out: up through the ceiling
     1 The Great Gears   frames that ride a big wheel, a pendulum that bongs. Out: sideways through the shutters
     2 The Windy Side    outside in the night: ledges, a gargoyle that sneezes a gust. Out: in through a round window
     3 Behind the Dial   the glass clock face; its hand ticks round and wipes the doors it points at. Out: up at XII
     4 The Belfry        THE ENDLESS FALL: a door in the floor under a door in the ceiling. The JUMPER falls round and round,
                         faster every time (diving near the floor adds more), dodging sleepy pigeons. Fast enough (the
                         tube fills to the gold line), the DRAWER opens the wall door and the JUMPER hits the great bell
                         like a cannonball. Three strikes, each needs more speed.
   FAILS: only a fall outside is an Oops (back on the ledge in a second). GOLD HELP when one chime takes longer than
   WIZPO.goldT s: wide doors, easy chimes, and an arrow at the right frame.
   Stats (st.stats.portal): doors, trips, falls.   Names: wizPo* / WIZPO*.   Pictures: art-portal.js (WZPORTAL).
   The exam uses WIZPO.reach, WIZPO.life, WIZPO.climb and the sounds. */
const WIZPO = {
  reach: 330, life: 8, climb: 150,                                // (the exam's doors and its ladder)
  fly: 400, flyAcc: 2600, pick: 118,                              // the chalk: speed, how near a frame must be
  half: 34, minUp: 600, minSide: 430, minDown: 320, cap: 1250,    // a door: half its width, the slowest way out, the fastest
  diveV: 900, hop: 430, slow: 700, transit: 0.09, chimeR: 36, smash: 780, goldT: 32,
  gear: { u: 250, v: 330, r: 180, w: 0.34, half: 72 }, pend: { u: 440, v: 640, len: 430, amp: 0.42, period: 3.2, r: 36 },
  gust: { every: 5.2, warn: 0.9, blow: 1.1, v0: 235, v1: 430, f: 1000 }, hand: { len: 262, tick: 1.0, move: 0.16 },
  loop: { v0: [520, 620, 720], add: 130, boost: 250, boostY: 190, cap: 2000, half: 62, need: [880, 1300, 1750], steer: 270 },
};
const WIZPO_PLACES = [
  { name: 'The Door Shop', x: 120, y: 430, w: 720, h: 620, plats: [[0, 720, 0], [0, 220, 200], [500, 720, 300]],
    frames: [[150, 0, 'u'], [360, 0, 'u'], [580, 0, 'u'], [110, 200, 'u'], [620, 300, 'u'], [0, 440, 'r'], [250, 620, 'd']],
    chimes: [[110, 296, 3], [620, 508, 4], [400, 408, 5]], exit: 1, hint: 'This way up!' },
  { name: 'The Great Gears', x: 120, y: -214, w: 720, h: 640, plats: [[0, 720, 0], [580, 720, 300]],
    frames: [[90, 0, 'u'], [430, 0, 'u'], [640, 0, 'u'], [0, 0, 'u', 0], [0, 0, 'u', 1], [560, 640, 'd'], [652, 300, 'u'], [0, 470, 'r']],
    chimes: [[0, 96, 3, 0], [560, 440, 5], [652, 512, 6, null, [90, 222, 0]]], exit: 7, hint: 'Out through the shutters!' },
  { name: 'The Windy Side', x: 880, y: -700, w: 780, h: 700, open: true, plats: [[0, 200, 0], [308, 472, 110], [590, 780, 230], [0, 172, 400]],
    frames: [[100, 0, 'u'], [390, 110, 'u'], [686, 230, 'u'], [86, 400, 'u'], [780, 450, 'l'], [0, 190, 'r'], [780, 600, 'l']],
    chimes: [[390, 322, 1, null, [686, 446, 2]], [470, 426, 4], [86, 612, 3]], exit: 6, hint: 'In through the round window!' },
  { name: 'Behind the Dial', x: 120, y: -890, w: 720, h: 660, plats: [[0, 720, 20], [0, 150, 300], [570, 720, 300]],
    frames: [[360, 20, 'u'], [220, 20, 'u'], [500, 20, 'u'], [82, 300, 'u'], [638, 300, 'u'], [360, 660, 'd'], [137, 553, 'x'], [583, 553, 'y']],
    chimes: [[360, 330, 5], [270, 420, 6, null, [450, 420, 7]], [638, 510, 4]], exit: 0, hint: 'Straight up through twelve!' },
  { name: 'The Belfry', x: 120, y: -1570, w: 720, h: 560, plats: [[0, 720, 0]],
    frames: [[200, 0, 'u'], [200, 560, 'd'], [0, 290, 'r']], chimes: [], exit: 2 },
];
const WIZPO_N = { u: [0, -1], d: [0, 1], r: [1, 0], l: [-1, 0], x: [0.707, 0.707], y: [-0.707, 0.707] };
const WIZPO_BELL = { u: 545, v: 290, r: 100 };
const wizPoCx = p => p.x + p.w / 2, wizPoCy = p => p.y + p.h / 2;
const wizPoPl = ph => WIZPO_PLACES[ph.place];
const wizPoX = (P, u) => P.x + u, wizPoY = (P, v) => P.y - v;

function wizPoSetup(st, L) {
  const ph = st.ph;
  ph.dr = L.def.first || 0; ph.jp = 1 - ph.dr; ph.t = 0; ph.mode = 'play'; ph.woke = 0; ph.bits = []; ph.doodles = []; ph.closing = []; ph.seen = [];
  ph.dv = { x: 0, y: 0 }; ph.dizzy = 0; ph.gold = false; ph.strikes = 0; ph.bell = { a: 0, v: 0, ring: 0 }; ph.camY = null; ph.tick = 0; ph.lean = 0;
  wizPoEnter(st, 0);
  const P = WIZPO_PLACES[0], d = G.players[ph.dr], j = G.players[ph.jp];
  Object.assign(j, { x: P.x + 290 - j.w / 2, y: P.y - j.h, vx: 0, vy: 0, grounded: true, face: 1, alive: true });
  Object.assign(d, { x: P.x + 420 - d.w / 2, y: P.y - 130, vx: 0, vy: 0, grounded: false, face: -1, alive: true });
  const s = wizStats(st); Object.assign(s, { doors: s.doors || 0, trips: s.trips || 0, falls: s.falls || 0 });
  Object.assign(st.hm, { x: 846, y: 150, s: 0.7, face: -1, pose: 'talk' });
  wizPoCam(st, 9);
  wizSay(st, 'The clock has stopped! Wake its twelve chimes, dears.', 3.4);
}
// a place opens: its floors, frames and chimes
function wizPoEnter(st, k) {
  const ph = st.ph, P = WIZPO_PLACES[k], W2 = 60;
  ph.place = k; ph.d = []; ph.got = 0; ph.tT = 0; ph.gold = false; ph.exitOn = false; ph.fling = false; ph.dive = null; ph.trans = null; ph.loop = null; ph.landP = 0; ph.pick = null; ph.placeT = 0; ph.pigeons = [];
  ph.plats = P.plats.map(([a, b, v], i) => ({ x0: P.x + a, x1: P.x + b, y0: P.y - v, y1: P.y - v + (i || P.open ? 16 : 300), one: i > 0 || !!P.open, kind: i || P.open ? 'plat' : 'floor', plat: i }));
  if (k === 1) for (const g of [0, 1]) { const s = { kind: 'gondola', one: true, plat: ph.plats.length, g, dx: 0, dy: 0 }; s.src = s; ph.plats.push(s); wizPoGondola(ph, s, 0); }
  ph.solids = ph.plats.slice();
  if (P.open) ph.solids.push({ x0: P.x - W2, x1: P.x, y0: P.y - 2000, y1: P.y + 900, kind: 'wall' }, { x0: P.x + P.w, x1: P.x + P.w + W2, y0: P.y - 2000, y1: P.y + 900, kind: 'wall' });
  else ph.solids.push({ x0: P.x - W2, x1: P.x, y0: P.y - P.h - 60, y1: P.y + 300, kind: 'wall' }, { x0: P.x + P.w, x1: P.x + P.w + W2, y0: P.y - P.h - 60, y1: P.y + 300, kind: 'wall' }, { x0: P.x - W2, x1: P.x + P.w + W2, y0: P.y - P.h - 40, y1: P.y - P.h, kind: 'ceil' });
  ph.frames = P.frames.map(([u, v, n, g], i) => ({ i, n, nx: WIZPO_N[n][0], ny: WIZPO_N[n][1], u, v, g, x: P.x + u, y: P.y - v, half: k === 4 && n !== 'r' ? WIZPO.loop.half : WIZPO.half }));
  for (const f of ph.frames) { wizPoMove(ph, f); if (f.n === 'u') f.plat = f.g != null ? P.plats.length + f.g : P.plats.findIndex(([a, b, v]) => v === f.v && f.u >= a && f.u <= b); }
  ph.chimes = P.chimes.map(([u, v, via, g, flee], i) => ({ u, v, via, g, flee, no: k * 3 + i, x: 0, y: 0, got: 0, away: 0 }));
  for (const c of ph.chimes) wizPoMove(ph, c);
}
// where the wheel's two platforms hang now, and what rides on them
function wizPoGondola(ph, s, dt) {
  const G0 = WIZPO.gear, P = WIZPO_PLACES[1], a = ph.t * G0.w + s.g * Math.PI + 2.6, x = P.x + G0.u + Math.cos(a) * G0.r, y = P.y - G0.v + Math.sin(a) * G0.r;
  s.dx = dt ? x - s.cx : 0; s.dy = dt ? y - s.y0 : 0; s.cx = x; s.x0 = x - G0.half; s.x1 = x + G0.half; s.y0 = y; s.y1 = y + 14;
}
function wizPoMove(ph, q) {
  const P = wizPoPl(ph);
  if (q.g == null) { q.x = P.x + q.u; q.y = P.y - q.v; return; }
  const s = ph.plats[P.plats.length + q.g]; q.x = s.cx + q.u; q.y = s.y0 - q.v;
}

/* --- what is where --- */
const wizPoOpen = (ph, f) => ph.d.find(d => d.f === f);
const wizPoHalf = (ph, f) => f.half * (ph.gold ? 1.5 : 1);
const wizPoWide = f => f.n === 'u' || f.n === 'd';
// the pendulum's bob, and the clock hand's angle (0 = XII; it moves on with every tick, anticlockwise: they are behind the dial)
function wizPoBob(ph, t = ph.t) { const K = WIZPO.pend, P = WIZPO_PLACES[1], a = K.amp * Math.sin(t * Math.PI * 2 / K.period); return { a, x: P.x + K.u + Math.sin(a) * K.len, y: P.y - K.v + Math.cos(a) * K.len, px: P.x + K.u, py: P.y - K.v }; }
function wizPoHand(ph) { const K = WIZPO.hand, n = Math.floor(ph.tick / K.tick), u = Math.min(1, (ph.tick - n * K.tick) / K.move); return { n, a: -(n - 1 + (u < 1 ? u + Math.sin(u * Math.PI) * 0.18 : 1)) * Math.PI / 6, u }; }   // (seen from behind, a clock's hand goes round the other way)
const wizPoDial = () => { const P = WIZPO_PLACES[3]; return { x: P.x + 360, y: P.y - 330, r: 318 }; };
// the hour a frame sits at on the dial
function wizPoHour(f) { const C = wizPoDial(), a = Math.atan2(f.x - C.x, C.y - f.y); return ((Math.round(-a / (Math.PI / 6)) % 12) + 12) % 12; }
// the gargoyle's sneeze: 0 nothing, 1 drawing breath, 2 blowing; and how far along
function wizPoGust(ph) { const K = WIZPO.gust, q = ph.placeT % K.every, t0 = K.every - K.warn - K.blow; return q < t0 ? { s: 0, u: q / t0 } : q < t0 + K.warn ? { s: 1, u: (q - t0) / K.warn } : { s: 2, u: (q - t0 - K.warn) / K.blow }; }
// which floor the JUMPER stands on, or will land on
function wizPoLand(ph) {
  const j = G.players[ph.jp]; if (j.grounded && j.ground && j.ground.plat != null) return { p: j.ground.plat, x: wizPoCx(j) };
  let x = wizPoCx(j), y = j.y + j.h, vx = j.vx, vy = j.vy; const P = wizPoPl(ph), dt = 1 / 40;
  if (ph.loop) return { p: 0, x: ph.frames[0].x };
  for (let i = 0; i < 80; i++) {
    const y0 = y; vy = Math.min(vy + (ph.fling && Math.abs(vx) > 300 ? WIZPO.slow : PHYS.g) * dt, 1300); x = clamp(x + vx * dt, P.x + 11, P.x + P.w - 11); y += vy * dt;
    if (vy > 0) for (const s of ph.plats) if (x > s.x0 - 8 && x < s.x1 + 8 && y0 <= s.y0 + 3 && y >= s.y0) return { p: s.plat, x };
  }
  return { p: -1, x };
}
// which of the two doors stays when a third one is drawn: the one the JUMPER can step into, else the newer one
function wizPoKeep(ph) {
  const [a, b] = ph.d; if (!b) return a;
  if (ph.trans) return ph.trans.to === a.f ? a : b;
  const L = ph.land || (ph.land = wizPoLand(ph)), ea = a.f.n === 'u' && a.f.plat === L.p, eb = b.f.n === 'u' && b.f.plat === L.p;
  if (ea !== eb) return ea ? a : b;
  return ea && Math.abs(a.f.x - L.x) < Math.abs(b.f.x - L.x) ? a : b;
}
// what to do next: { c (a chime) or exit, via: the frame that leads there }
function wizPoGoal(ph) {
  if (ph.place === 4) return null;
  const P = wizPoPl(ph), c = ph.chimes.find(q => !q.got);
  return c ? { c, via: ph.frames[c.via] } : { exit: true, via: ph.frames[P.exit] };
}

/* --- the plan: hints, prompts and the computer partner all read it --- */
function wizPoPlan(st) {
  const ph = st.ph, d = G.players[ph.dr], j = G.players[ph.jp], out = [null, null], jx = wizPoCx(j);
  let D = { why: 'wait' }, J = { why: 'wait' };
  if (ph.mode === 'play' && ph.place < 4) {
    const T = wizPoGoal(ph), L = ph.land || (ph.land = wizPoLand(ph)), V = T.via, both = ph.d.length === 2;
    const can = f => f.n === 'u' && f.plat === L.p, E = ph.d.map(q => q.f).filter(f => f !== V && can(f)).sort((a, b) => Math.abs(a.x - L.x) - Math.abs(b.x - L.x))[0];
    const N = E || ph.frames.filter(f => f !== V && can(f)).sort((a, b) => Math.abs(a.x - L.x) - Math.abs(b.x - L.x))[0];
    const hasV = !!wizPoOpen(ph, V);
    let f = null;
    // (standing by the right door with no floor door at its other end: through it, and back again at full speed)
    const M = ph.frames.filter(q => q !== V && q.n === 'u').sort((a, b) => Math.hypot(a.x - L.x, a.y - V.y) - Math.hypot(b.x - L.x, b.y - V.y))[0], other = both && ph.d.map(q => q.f).find(q => q !== V);
    if (!hasV) f = E || !N ? V : N; else if (!both) f = N || M; else if (!E) f = N || (can(V) && other.n !== 'u' ? M : null);
    if (f) { D = { why: 'draw', f, x: f.x + f.nx * 30, y: f.y + f.ny * 30 }; if (ph.place === 3) { const h = wizPoHand(ph), k = (wizPoHour(f) - h.n % 12 + 12) % 12; D.hold = k <= 2 && k > 0 && f.half < 60; } }
    // the JUMPER goes to a door that is open (or soon will be) and dives in
    const go = both ? (E || (hasV && can(V) ? V : null)) : null;
    if (go) J = { why: 'dive', f: go, x: go.x, tap: j.grounded ? Math.abs(jx - go.x) < 78 : Math.abs(jx - go.x) < 70 && j.vy > -80 && j.vy < 500 && !ph.dive && go !== V };
    else if (N && N !== V) J = { why: 'wait', x: N.x + (jx < N.x ? -52 : 52), f: N };
    else if (can(V)) J = { why: 'wait', x: V.x + (jx < V.x ? -52 : 52), f: V };
    if (!j.grounded && T.c && ph.fling && Math.abs(T.c.x - jx) < 60 && j.vy < 0) J = { why: 'fly', x: T.c.x };
  } else if (ph.mode === 'play') {
    const [F, C, Wd] = ph.frames, K = WIZPO.loop, need = K.need[Math.min(2, ph.strikes)], hot = ph.loop && ph.loop.v >= need;
    let f = null;
    if (hot) { if (!wizPoOpen(ph, Wd)) f = Wd; } else if (!ph.fire && !ph.stuck) { if (!wizPoOpen(ph, F)) f = F; else if (!wizPoOpen(ph, C)) f = C; else if (ph.loop && ph.loop.v > need - 360) D = { why: 'ready', x: Wd.x + 40, y: Wd.y }; }
    if (f) D = { why: f === Wd ? 'fire' : 'draw', f, x: f.x + f.nx * 30, y: f.y + f.ny * 30 };
    if (ph.loop) {
      const a = ph.pigeons.find(q => Math.abs(q.x - F.x) < 70 && q.y > j.y - 20 && q.y < j.y + 260);
      J = { why: 'fall', x: a ? F.x + (a.x > F.x ? -44 : 44) : F.x, tap: F.y - j.y - j.h < K.boostY && F.y - j.y - j.h > 20 && !ph.loop.boost };
    } else if (!ph.fire && !ph.stuck) J = wizPoOpen(ph, F) && wizPoOpen(ph, C) ? { why: 'dive', f: F, x: F.x, tap: Math.abs(jx - F.x) < 90 } : { why: 'wait', x: F.x + 86, f: F };
  }
  out[ph.dr] = D; out[ph.jp] = J;
  return out;
}

/* --- the DRAWER --- */
function wizPoDraw1(st) {
  const ph = st.ph, d = G.players[ph.dr], f = ph.pick;
  d.throwT = 0.2; ph.wave = 0.3;
  if (!f) { ph.doodles.push({ x: wizPoCx(d) + d.face * 26, y: wizPoCy(d) - 6, k: Math.floor(wizRand() * 6), t: 0 }); if (ph.doodles.length > 9) ph.doodles.shift(); Sfx.play('wizPoTick'); return; }
  if (wizPoOpen(ph, f)) { wizPop(st, f.x + f.nx * 40, f.y + f.ny * 40, 'Knock knock!', '#ffffff', 14); Sfx.play('wizPoTick'); return; }
  let k = 0;
  if (ph.d.length) { const keep = wizPoKeep(ph); for (const q of ph.d) if (q !== keep) wizPoShut(ph, q); ph.d = [keep]; k = 1 - keep.k; }
  ph.d.push({ f, k, t: 0 }); wizStats(st).doors++;
  Sfx.play(ph.d.length > 1 ? 'wizPoOut' : 'wizPoIn'); WZPORTAL.drawn(f, k); rumble(d.id, 0.25, 0.2, 80);
}
function wizPoShut(ph, q) { ph.closing.push({ f: q.f, k: q.k, t: 0 }); }
function wizPoWipe(ph, q) { wizPoShut(ph, q); ph.d = ph.d.filter(o => o !== q); Sfx.play('wizPoClear'); }
function wizPoFly(st, dt) {
  const ph = st.ph, K = WIZPO, d = G.players[ph.dr], P = wizPoPl(ph), v = ph.dv, ok = ph.dizzy <= 0, i = d.input;
  ph.dizzy = Math.max(0, ph.dizzy - dt); ph.wave = Math.max(0, (ph.wave || 0) - dt);
  const mx = ok ? (i.right ? 1 : 0) - (i.left ? 1 : 0) : 0, my = ok ? (i.down ? 1 : 0) - (wizUp(d) ? 1 : 0) : 0, q = (mx && my ? 0.75 : 1) * (ph.pick && !wizPoOpen(ph, ph.pick) ? (ph.gold ? 0.45 : 0.66) : 1);   // (slower in front of an empty frame: easy to stop there)
  d.pendingJump = false; if (mx) d.face = mx;
  v.x = approach(v.x, mx * K.fly * q, K.flyAcc * dt); v.y = approach(v.y, my * K.fly * q, K.flyAcc * dt);
  // the frame it is near; with no key held the chalk settles in front of it
  const cx = wizPoCx(d), cy = wizPoCy(d); let best = null, bd = K.pick * (ph.gold ? 1.5 : 1);
  for (const f of ph.frames) { const D = Math.hypot(f.x + f.nx * 28 - cx, f.y + f.ny * 28 - cy) + (wizPoOpen(ph, f) ? 40 : 0); if (D < bd) { bd = D; best = f; } }
  if (best !== ph.pick && best) Sfx.play('wizPoTick'); ph.pick = best;
  if (!mx && !my && best && ok) { d.x += clamp((best.x + best.nx * 34 - cx) * 3, -110, 110) * dt; d.y += clamp((best.y + best.ny * 34 - cy) * 3, -110, 110) * dt; }
  if (ph.place === 2) { const g = wizPoGust(ph), h = P.y - cy; if (g.s === 2 && h > K.gust.v0 && h < K.gust.v1) v.x -= K.gust.f * 1.6 * dt; }
  d.x += v.x * dt; d.y += v.y * dt;
  const V = ph.view, x0 = Math.max(P.x + 6, V.x + 16), x1 = Math.min(P.x + P.w - 6, V.x + V.w - 16) - d.w, y0 = Math.max(P.y - P.h + 10, V.y + 26), y1 = Math.min(P.y - 16, V.y + V.h - 20) - d.h;
  if (d.x < x0) { d.x = x0; v.x = Math.max(0, v.x); } if (d.x > x1) { d.x = x1; v.x = Math.min(0, v.x); } if (d.y < y0) { d.y = y0; v.y = Math.max(0, v.y); } if (d.y > y1) { d.y = y1; v.y = Math.min(0, v.y); }
  d.vx = v.x; d.vy = v.y; d.grounded = false; d.ground = null; ph.lean += (clamp(v.x / 900, -0.35, 0.35) - ph.lean) * Math.min(1, dt * 9);
  if (d.pendingAct) { d.pendingAct = false; if (ok) wizPoDraw1(st); }
}
function wizPoSpin(st, x, y, word) { const ph = st.ph; if (ph.dizzy > 0) return; ph.dizzy = 0.7; const d = G.players[ph.dr], a = Math.atan2(wizPoCy(d) - y, wizPoCx(d) - x); ph.dv.x = Math.cos(a) * 420; ph.dv.y = Math.sin(a) * 420; wizPop(st, wizPoCx(d), d.y - 20, word, '#ffffff', 16); Sfx.play('wizPoBong'); rumble(d.id, 0.5, 0.3, 140); }

/* --- the JUMPER --- */
// the dive: towards an open floor door below (or right here), else straight down
function wizPoDive(st) {
  const ph = st.ph, K = WIZPO, j = G.players[ph.jp], cx = wizPoCx(j), feet = j.y + j.h;
  if (ph.dive || j.stun > 0 || ph.trans) return;
  if (ph.loop) { const y = ph.frames[0].y - feet; if (!ph.loop.boost && y < K.loop.boostY && y > 0) { ph.loop.boost = true; Sfx.play('wizPoDive'); FX.ring(cx, feet, 34, '#ffe9a0', 4, 0.25); } return; }
  const near = ph.d.length === 2 ? ph.d.map(q => q.f).filter(f => f.n === 'u' && Math.abs(f.x - cx) < 96 + (ph.gold ? 40 : 0) && f.y > feet - 8).sort((a, b) => Math.abs(a.x - cx) - Math.abs(b.x - cx))[0] : null;
  ph.dive = { f: near, t: 0, up: j.grounded }; ph.fling = false;
  if (j.grounded) { j.vy = -K.hop; j.vx = near ? clamp((near.x - cx) * 3.4, -260, 260) : j.vx * 0.5; j.grounded = false; j.jumping = false; }
  Sfx.play('wizPoHop');
}
// the JUMPER's own flying: a throw keeps its speed, a dive goes head first
function wizPoAir(ph, p, dt) {
  const K = WIZPO, D = ph.dive, mv = p.stun > 0 ? 0 : (p.input.right ? 1 : 0) - (p.input.left ? 1 : 0);
  p.stun = Math.max(0, p.stun - dt); p.dropT -= dt; p.offT -= dt; p.knockT = Math.max(0, p.knockT - dt); p.coyote = 0; p.jumpBuf = 0; p.pendingJump = false; p.jumping = false; if (mv) p.face = mv;
  if (D) {
    if (D.up) { p.vy += PHYS.g * dt; if (p.vy < -30) return; D.up = false; D.t = 0; }
    D.t += dt;
    if (D.t < 0.07) { p.vx *= 0.8; p.vy = -10; return; }
    if (!D.go) { D.go = true; p.vy = Math.max(p.vy, K.diveV); Sfx.play('wizPoDive'); const dy = D.f ? D.f.y - p.y - p.h : 0; p.vx = D.f ? clamp((D.f.x - wizPoCx(p)) / Math.max(0.05, dy / K.diveV), -700, 700) : p.vx * 0.2; }
    p.vy = Math.min(p.vy + PHYS.g * dt, K.cap + 100); return;
  }
  const far = Math.abs(p.vx) > 300;
  if (mv) p.vx = approach(p.vx, mv * Math.max(250, mv * p.vx > 0 ? Math.abs(p.vx) : 0), 950 * dt);
  p.vy = Math.min(p.vy + (far ? K.slow : PHYS.g) * dt, 1300);
}
function wizPoWalk(st, dt) {
  const ph = st.ph, K = WIZPO, j = G.players[ph.jp], P = wizPoPl(ph);
  if (ph.trans) { ph.trans.t -= dt; j.pendingAct = j.pendingJump = false; if (ph.trans.t <= 0) wizPoOut(st); return; }
  if (j.pendingAct) { j.pendingAct = false; wizPoDive(st); }
  if (ph.loop) { wizPoFall1(st, dt); return; }
  const vx0 = j.vx, vy0 = j.vy, g0 = j.grounded, own = !g0 && (ph.fling || ph.dive);
  wizBody(j, dt, ph.solids, own ? { ctl: (p, q) => wizPoAir(ph, p, q) } : {});
  const cx = wizPoCx(j), cy = wizPoCy(j), feet = j.y + j.h;
  if (!j.grounded && ph.place === 2) { const g = wizPoGust(ph), h = P.y - cy; if (g.s === 2 && h > K.gust.v0 && h < K.gust.v1) j.vx -= K.gust.f * dt; }
  // into a door?
  if (ph.d.length === 2) for (const q of ph.d) {
    const f = q.f, H = wizPoHalf(ph, f); let sp = 0;
    if (f.n === 'u') { if (j.grounded && Math.abs(feet - f.y) < 4 && Math.abs(cx - f.x) < H) sp = g0 ? 260 : Math.max(260, vy0); }
    else if (f.n === 'd') { if (vy0 < 0 && Math.abs(j.y - f.y) < 8 && Math.abs(cx - f.x) < H) sp = -vy0; }
    else if (f.n === 'x' || f.n === 'y') { if (vx0 * f.nx + vy0 * f.ny < -60 && Math.hypot(cx - f.x, cy - f.y) < H) sp = Math.hypot(vx0, vy0); }
    else if (vx0 * f.nx < -40 && Math.abs(cx - f.x) < 16 && Math.abs(cy - f.y) < H + 4) sp = Math.abs(vx0);
    if (sp > 0) { wizPoIn(st, q, sp); return; }
  }
  // a hard landing, a bounce off a wall
  if (j.grounded && !g0) { if (ph.dive && ph.dive.go) { j.stun = Math.max(j.stun, 0.22); j.sx = 1.4; j.sy = 0.6; FX.dust(cx, feet, 0, 9); Cam.kick(0, 5); Sfx.play('wizPoThud'); } ph.dive = null; ph.fling = false; }
  else if (ph.fling && Math.abs(vx0) > 420 && j.vx === 0) { j.vx = -vx0 * 0.24; j.vy = Math.min(j.vy, -160); j.sx = 0.7; j.sy = 1.25; Sfx.play('wizPoBoing'); FX.dust(cx, cy, 0, 7); Cam.kick(Math.sign(vx0) * 6, 0); }
  if (P.open && j.y > P.y + 170) wizPoLost(st);
}
function wizPoIn(st, q, sp) {
  const ph = st.ph, j = G.players[ph.jp], to = ph.d.find(o => o !== q);
  ph.trans = { t: WIZPO.transit, from: q.f, to: to.f, k: to.k, sp }; q.swirl = to.swirl = 1; ph.dive = null; ph.fling = false;
  Sfx.play('wizPoWhoosh', sp / 700); WZPORTAL.gulp(q.f, q.k); wizStats(st).trips++; rumble(j.id, 0.3, 0.3, 90);
}
function wizPoOut(st) {
  const ph = st.ph, K = WIZPO, T = ph.trans, f = T.to, j = G.players[ph.jp]; ph.trans = null; ph.land = null;
  j.grounded = false; j.ground = null; j.jumping = false; j.offT = 0.1;
  if (ph.place === 4 && f.n === 'd') { const L = K.loop; ph.loop = ph.loopWas ? ph.loopWas : { v: L.v0[Math.min(2, ph.strikes)], n: 0 }; ph.loopWas = null; j.x = clamp(wizPoCx(j), f.x - 40, f.x + 40) - j.w / 2; j.y = f.y + 4; WZPORTAL.spit(f, T.k, ph.loop.v); return; }
  const s = clamp(T.sp, wizPoWide(f) ? (f.n === 'u' ? K.minUp : K.minDown) : K.minSide, K.cap);
  if (ph.place === 4 && f.n === 'r') { wizPoFire(st, f, ph.loopWas ? ph.loopWas.v : s); ph.loopWas = null; return; }
  ph.fling = true; j.x = f.x + f.nx * 20 - j.w / 2; j.y = f.y + f.ny * 20 - j.h / 2 - (f.n === 'u' ? 0 : 0); j.vx = f.nx * s; j.vy = f.ny * s;
  if (f.n === 'u') { // up, and a little to one side, so that they land beside the door
    const p = ph.plats.find(q => q.plat === f.plat), in1 = (j.input.right ? 1 : 0) - (j.input.left ? 1 : 0), side = in1 || (Math.abs(f.x - p.x0 - (p.x1 - f.x)) < 30 ? j.face || 1 : f.x - p.x0 < p.x1 - f.x ? 1 : -1);
    j.y = f.y - j.h - 5; j.vx = side * (wizPoHalf(ph, f) + 20) * PHYS.g / (2 * s) + (p.dx || 0) / DT; j.sx = 0.65; j.sy = 1.4;
  } else if (Math.abs(f.nx) > 0.5) { j.face = Math.sign(f.nx); j.sx = 1.4; j.sy = 0.7; }
  WZPORTAL.spit(f, T.k, s); Sfx.play('wizPoPop', s / 700); if (s > 800) { Cam.kick(-f.nx * 7, -f.ny * 7); Cam.punch(0.03); }
  if (ph.exitOn && f.i === wizPoPl(ph).exit) { if (s >= K.smash) wizPoLeave(st); else wizPop(st, f.x + f.nx * 60, f.y + f.ny * 70, 'Faster! Dive in!', '#ffd23f', 17); }
}
// outside: off a ledge into the night, and out of a lost-and-found door on the nearest ledge again
function wizPoLost(st) {
  const ph = st.ph, j = G.players[ph.jp], p = ph.plats.slice().sort((a, b) => Math.abs((a.x0 + a.x1) / 2 - wizPoCx(j)) - Math.abs((b.x0 + b.x1) / 2 - wizPoCx(j)))[0], x = (p.x0 + p.x1) / 2 + ((p.x1 - p.x0) > 170 ? 50 : 56);
  wizStats(st).falls++; ph.fling = false; ph.dive = null; st.safe[j.id] = 0; Sfx.play('wizPoHay');
  if (!wizOops(st, j, { word: 'Whoops!', kind: 'fall', to: { x, y: p.y0 - 4 } })) Object.assign(j, { x: x - j.w / 2, y: p.y0 - j.h - 4, vx: 0, vy: 0 });
  j.vy = -240; ph.lost = { x, y: p.y0, t: 0.8 };
  if (wizMiss(st, 'windy') >= WIZ.goldAfter) wizPoGold(st);
}
function wizPoGold(st) { const ph = st.ph; if (ph.gold) return; ph.gold = true; if (!wizGoldOnce(st, 'chalk' + ph.place, 'Gold chalk! Wide doors, and an arrow at the right frame.')) wizNews(st, 'Gold chalk again!', true); }

/* --- the chimes and the way out --- */
function wizPoChimes(st) {
  const ph = st.ph, j = G.players[ph.jp], cx = wizPoCx(j), cy = wizPoCy(j), R = WIZPO.chimeR * (ph.gold ? 1.7 : 1);
  if (ph.trans) return;
  for (const c of ph.chimes) {
    if (c.away > 0) { c.away = Math.max(0, c.away - DT * 1.5); const u = 1 - c.away; c.x = c.x0 + (c.x1 - c.x0) * u * u * (3 - 2 * u); c.y = c.y0 + (c.y1 - c.y0) * u * u * (3 - 2 * u) - Math.sin(u * Math.PI) * 70; continue; }
    if (c.got || Math.hypot(c.x - cx, c.y - cy) > R + 8) continue;
    if (c.flee) { // one in each place was only pretending to sleep
      const P = wizPoPl(ph); [c.u, c.v, c.via] = c.flee; c.flee = null; c.awake = true; c.away = 1; c.x0 = c.x; c.y0 = c.y; c.x1 = P.x + c.u; c.y1 = P.y - c.v; ph.tT = 0; ph.land = null;
      Sfx.play('wizPoGiggle'); wizPop(st, c.x, c.y - 40, 'Hee hee! Catch me!', '#ffffff', 18); FX.leaves(c.x, c.y, 8, ['#fff6d8', '#ffffff', '#ffe08a']); continue;
    }
    c.got = 1; c.gt = 0; ph.got++; ph.woke++; ph.tT = 0; ph.gold = false; ph.land = null;
    Sfx.play('wizPoChime', c.no); WZPORTAL.wake(c); wizPop(st, c.x, c.y - 40, ['Ding!', 'Dong!', 'Ding-dong!'][c.no % 3], '#ffe08a', 24); hitStop(0.05); Cam.punch(0.04); rumble(j.id, 0.4, 0.3, 120);
    if (ph.got === ph.chimes.length) { ph.exitOn = true; Sfx.play('wizPoReady'); wizPop(st, wizPoPl(ph).x + 360, c.y - 90, wizPoPl(ph).hint, '#ffffff', 20); }
  }
}
// crash into the next place: the JUMPER's flight in two pieces, the DRAWER a moment behind
function wizPoLeave(st) {
  const ph = st.ph, k = ph.place, f = ph.frames[wizPoPl(ph).exit], P = wizPoPl(ph), N = WIZPO_PLACES[k + 1], j = G.players[ph.jp];
  const hit = [[f.x, P.y - P.h - 20], [P.x + P.w + 20, f.y + 26], [P.x - 20, P.y - 524], [f.x, P.y - P.h - 12]][k], to = [[N.x + 330, N.y], [N.x + 676, N.y - 230], [N.x + 676, N.y - 300], [N.x + 400, N.y]][k];
  ph.mode = 'leave'; ph.d.forEach(q => wizPoShut(ph, q)); ph.d = []; ph.fling = ph.dive = ph.pick = null; ph.exitOn = false;
  ph.go = { t: 0, x0: wizPoCx(j), y0: j.y + j.h, hx: hit[0], hy: hit[1], x1: to[0], y1: to[1], T0: 0.4, T1: [0.62, 0.95, 0.55, 0.66][k], arc: [128, 190, 60, 130][k], hit: false, trail: [] };
  Sfx.play('wizPoRocket'); Lumen.flash('#fff2c8', 0.25); st.hints[0] = st.hints[1] = null;
}
function wizPoLeaving(st, dt) {
  const ph = st.ph, g = ph.go, j = G.players[ph.jp], d = G.players[ph.dr], k = ph.place; g.t += dt;
  j.pendingAct = j.pendingJump = d.pendingAct = d.pendingJump = false;
  const x0 = wizPoCx(j), y0 = j.y + j.h; let x, y;
  if (g.t < g.T0) { const u = g.t / g.T0; x = g.x0 + (g.hx - g.x0) * u; y = g.y0 + (g.hy - g.y0) * u; }
  else {
    if (!g.hit) { g.hit = true; WZPORTAL.smash(k, g.hx, g.hy); Sfx.play('wizPoSmash'); if (!reduceMotion) G.shake = Math.max(G.shake, 0.32); hitStop(0.09); Cam.punch(0.1); rumble(0, 0.7, 0.6, 220); rumble(1, 0.7, 0.6, 220); ph.seen[k] = true; }
    const u = Math.min(1, (g.t - g.T0) / g.T1); x = g.hx + (g.x1 - g.hx) * u; y = g.hy + (g.y1 - g.hy) * u - Math.sin(u * Math.PI) * g.arc * (k === 1 ? 0.6 : 1);
  }
  j.x = x - j.w / 2; j.y = y - j.h; j.vx = (x - x0) / dt; j.vy = (y - y0) / dt; j.grounded = false; j.ground = null; if (Math.abs(j.vx) > 60) j.face = Math.sign(j.vx);
  g.trail.push([x, y - 20]); const q = g.trail[Math.max(0, g.trail.length - 34)], e = Math.min(1, dt * 11), dx0 = d.x, dy0 = d.y; d.x += (q[0] - d.w / 2 - d.x) * e; d.y += (q[1] - 20 - d.y) * e; ph.dv.x = (d.x - dx0) / dt * 0.3; ph.dv.y = (d.y - dy0) / dt * 0.3; if (Math.abs(ph.dv.x) > 20) d.face = Math.sign(ph.dv.x);
  if (g.t >= g.T0 + g.T1) {
    wizPoEnter(st, k + 1); ph.mode = 'play'; ph.go = null; Object.assign(j, { x: g.x1 - j.w / 2, y: g.y1 - j.h, vx: 0, vy: 0, sx: 1.4, sy: 0.6 }); FX.dust(g.x1, g.y1, 0, 10); Sfx.play('wizPoThud'); HUD.chapter(wizPoPl(ph).name);
    const say = [null, 'The Great Gears. Mind the pendulum!', 'Hold on to your hats! That gargoyle has a cold.', 'Behind the glass! The hand wipes doors away.', 'The great bell! Fall round and round, then BONK it.'][k + 1]; wizSay(st, say, 3);
  }
}

/* --- the Belfry: the endless fall --- */
function wizPoFall1(st, dt) {
  const ph = st.ph, K = WIZPO.loop, L = ph.loop, j = G.players[ph.jp], F = ph.frames[0], mv = (j.input.right ? 1 : 0) - (j.input.left ? 1 : 0);
  j.vx = approach(j.vx, mv * K.steer, 1900 * dt); j.x = clamp(j.x + j.vx * dt, F.x - 84 - j.w / 2, F.x + 84 - j.w / 2); if (mv) j.face = mv;
  j.vy = L.v; j.y += L.v * dt; j.grounded = false; j.ground = null; j.pendingJump = false; j.stun = 0;
  for (const q of ph.pigeons) if (!q.hit && Math.abs(q.x - wizPoCx(j)) < 26 && Math.abs(q.y - wizPoCy(j)) < 22) { q.hit = 1; L.v = Math.max(K.v0[0], L.v - 260); wizPop(st, q.x, q.y - 24, 'Coo!', '#ffffff', 16); Sfx.play('wizPoCoo'); FX.leaves(q.x, q.y, 12, ['#e8ecf4', '#c0c8d8', '#ffffff']); }
  if (j.y + j.h < F.y) return;
  const cx = wizPoCx(j), o = ph.d.length === 2 && wizPoOpen(ph, F);
  if (o && Math.abs(cx - F.x) < K.half * (ph.gold ? 1.4 : 1)) {
    L.v = Math.min(K.cap, L.v + (L.boost ? K.boost : K.add)); L.n++; L.boost = false; ph.loopWas = L; ph.loop = null; wizPoIn(st, o, L.v); ph.trans.t = 0.05; Sfx.play('wizPoLoop', L.v / 700);
    const need = K.need[Math.min(2, ph.strikes)]; if (L.v >= need && !L.hot) { L.hot = true; Sfx.play('wizPoReady'); wizPop(st, F.x + 90, F.y - 210, 'Fast enough!', '#ffd23f', 20); }
  } else { // missed the door: flat as a pancake
    ph.loop = null; j.y = F.y - j.h; j.vy = 0; j.vx = 0; j.grounded = true; j.stun = 0.7; j.sx = 1.7; j.sy = 0.4; wizPop(st, cx, F.y - 50, 'Splat!', '#ffffff', 22); Sfx.play('wizPoThud'); FX.dust(cx, F.y, 0, 16); Cam.kick(0, 12); rumble(j.id, 0.7, 0.4, 180);
  }
}
function wizPoFire(st, f, v) {
  const ph = st.ph, j = G.players[ph.jp]; ph.fire = { v, x: f.x + 16, y: f.y, t: 0 }; j.face = 1; WZPORTAL.spit(f, 1, 1300); Sfx.play('wizPoRocket'); Cam.kick(-12, 0);
}
function wizPoBelfry(st, dt) {
  const ph = st.ph, K = WIZPO.loop, P = wizPoPl(ph), j = G.players[ph.jp], B = ph.bell, bx = P.x + WIZPO_BELL.u, by = P.y - WIZPO_BELL.v;
  B.v += (-B.a * 26 - B.v * 0.9) * dt; B.a += B.v * dt; B.ring = Math.max(0, B.ring - dt * 0.6);
  // pigeons that walk in their sleep, from the second strike on
  if (ph.strikes > 0 && ph.mode === 'play') { ph.pigT = (ph.pigT || 0) - dt; if (ph.pigT <= 0) { ph.pigT = 2.1 - ph.strikes * 0.35; const s = wizRand() < 0.5 ? -1 : 1; ph.pigeons.push({ x: ph.frames[0].x - s * 260, y: P.y - 190 - wizRand() * 250, vx: s * (95 + wizRand() * 40), t: 0 }); } }
  for (const q of ph.pigeons) { q.t += dt; q.x += (q.hit ? q.vx * 3 : q.vx) * dt; if (q.hit) q.y -= 160 * dt; } if (ph.pigeons.length && Math.abs(ph.pigeons[0].x - ph.frames[0].x) > 420) ph.pigeons.shift();
  const F = ph.fire;
  if (F) {
    F.t += dt; F.x += Math.max(700, F.v) * dt; j.x = F.x - j.w / 2; j.y = F.y - j.h / 2 + 4; j.vx = F.v; j.vy = 0; j.grounded = false;
    if (F.x < bx - WIZPO_BELL.r * 0.72) return;
    const need = K.need[Math.min(2, ph.strikes)], ok = F.v >= need; ph.fire = null;
    if (ok) {
      ph.strikes++; B.v += 3 + ph.strikes * 1.6; B.ring = 1; B.n = ph.strikes; ph.stuck = { t: ph.strikes === 3 ? 1.5 : 0.75 }; Sfx.play('wizPoDong', ph.strikes); WZPORTAL.dong(bx, by, ph.strikes); if (!reduceMotion) G.shake = Math.max(G.shake, 0.3 + ph.strikes * 0.12); hitStop(0.1); Cam.punch(0.08 + ph.strikes * 0.03); rumble(0, 1, 0.8, 400); rumble(1, 1, 0.8, 400); ph.tT = 0;
      wizPop(st, bx, by - 150, ['DONG!', 'DOOONG!', 'MIDNIGHT!'][ph.strikes - 1], '#ffd23f', 26 + ph.strikes * 6);
      if (ph.strikes === 3) { ph.mode = 'done'; ph.doneT = 0; ph.d.forEach(q => wizPoShut(ph, q)); ph.d = []; ph.pigeons.forEach(q => (q.hit = 1)); }
    } else { ph.stuck = { t: 0.35 }; B.v += 0.7; Sfx.play('wizPoDink'); wizPop(st, bx - 60, by - 130, 'Dink. Fall faster!', '#ffffff', 18); }
  }
  if (ph.stuck) { ph.stuck.t -= dt; const ca = Math.cos(B.a), sa = Math.sin(B.a), ox = -WIZPO_BELL.r * 0.86; j.x = bx + ox * ca - 146 * sa - j.w / 2; j.y = by - 150 + ox * sa + 146 * ca; j.vx = j.vy = 0; if (ph.stuck.t <= 0) { ph.stuck = null; j.vx = -120; j.vy = -120; j.grounded = false; ph.fling = true; j.stun = 0.2; } }
}

/* --- the tick --- */
function wizPoStep(st, dt) {
  const ph = st.ph, d = G.players[ph.dr], j = G.players[ph.jp];
  if (st.idle) { wizPoCoast(st, dt); return; }
  wizPoTime(st, dt);
  if (ph.mode === 'leave') { wizPoLeaving(st, dt); wizPoCam(st, dt); return; }
  if (ph.mode === 'done') { // midnight: two more strokes, fireworks, the whole school on brooms at the arches
    const n0 = Math.floor(ph.doneT / 1.05); ph.doneT += dt; const n = Math.floor(ph.doneT / 1.05); if (n > n0 && n < 3) { const B = ph.bell; B.ring = 1; B.v = (B.v < 0 ? -1 : 1) * 5.2; Sfx.play('wizPoDong', 3); Cam.punch(0.04); rumble(0, 0.6, 0.5, 220); rumble(1, 0.6, 0.5, 220); }
    wizPoBelfry(st, dt); if (!ph.stuck) wizBody(j, dt, ph.solids, { still: true }); wizPoFly(st, dt); if (ph.doneT > 2.7 && !ph.told) { ph.told = true; wizPhaseDone(st, { say: 'Midnight! The clock is ticking again. Door is yours!' }); } wizPoCam(st, dt); return; }
  if (ph.place === 1) for (const s of ph.plats) if (s.g != null) wizPoGondola(ph, s, dt);
  for (const f of ph.frames) if (f.g != null) wizPoMove(ph, f); for (const c of ph.chimes) if (c.g != null && !c.got) wizPoMove(ph, c);
  ph.landT = (ph.landT || 0) - dt; if (ph.landT <= 0 || !ph.land) { ph.landT = 0.07; ph.land = wizPoLand(ph); }
  wizPoFly(st, dt);
  if (!ph.fire && !ph.stuck) wizPoWalk(st, dt);
  if (ph.mode !== 'play') { wizPoCam(st, dt); return; }
  if (ph.place === 4) wizPoBelfry(st, dt); else { wizPoChimes(st); wizPoDanger(st); }
  ph.tT += dt; if (ph.tT > WIZPO.goldT) wizPoGold(st);
  wizPoCam(st, dt);
  wizPoHints(st);
}
function wizPoTime(st, dt) {
  const ph = st.ph; ph.t += dt; ph.placeT += dt; const n0 = Math.floor(ph.tick / WIZPO.hand.tick); ph.tick += dt; ph.ticked = Math.floor(ph.tick / WIZPO.hand.tick) !== n0;
  for (const q of ph.d) { q.t += dt; q.swirl = Math.max(0, (q.swirl || 0) - dt * 2.4); } for (const q of ph.closing) q.t += dt; if (ph.closing.length && ph.closing[0].t > 0.3) ph.closing.shift();
  for (const q of ph.doodles) q.t += dt; if (ph.doodles.length && ph.doodles[0].t > 5) ph.doodles.shift(); for (const c of ph.chimes) if (c.got) c.gt += dt; if (ph.lost && (ph.lost.t -= dt) <= 0) ph.lost = null;
}
// the pendulum bongs, the clock hand wipes and shoves, the gargoyle sneezes
function wizPoDanger(st) {
  const ph = st.ph, d = G.players[ph.dr], j = G.players[ph.jp];
  if (ph.place === 1) {
    const b = wizPoBob(ph), r = WIZPO.pend.r;
    if (!ph.trans && Math.hypot(wizPoCx(j) - b.x, wizPoCy(j) - b.y) < r + 14 && st.safe[j.id] <= 0) { const s = wizPoCx(j) < b.x ? -1 : 1; ph.dive = null; ph.fling = true; j.vx = s * 380; j.vy = -260; j.grounded = false; j.stun = 0.35; st.safe[j.id] = 0.8; Sfx.play('wizPoBong'); wizPop(st, b.x, b.y - 46, 'BONG!', '#ffd23f', 22); FX.ring(b.x, b.y, 60, '#ffe9a0', 5, 0.3); hitStop(0.04); rumble(j.id, 0.6, 0.4, 140); }
    if (Math.hypot(wizPoCx(d) - b.x, wizPoCy(d) - b.y) < r + 12) wizPoSpin(st, b.x, b.y, 'Bong!');
  } else if (ph.place === 2) { const g = wizPoGust(ph); if (g.s !== ph.gs) { ph.gs = g.s; if (g.s === 1) Sfx.play('wizPoAh'); if (g.s === 2) { Sfx.play('wizPoChoo'); Cam.kick(-6, 0); } } }
  else if (ph.place === 3) {
    const C = wizPoDial(), h = wizPoHand(ph);
    if (ph.ticked) { Sfx.play('wizPoTock', h.n % 2); for (const q of ph.d.slice()) if (q.t > 0.7 && !ph.trans && wizPoHour(q.f) === h.n % 12) { wizPoWipe(ph, q); wizPop(st, q.f.x + q.f.nx * 40, q.f.y + q.f.ny * 40, 'Wiped!', '#ffffff', 16); } }
    if (h.u < 1) for (const p of [j, d]) { const dx = wizPoCx(p) - C.x, dy = wizPoCy(p) - C.y, ex = Math.sin(h.a), ey = -Math.cos(h.a), al = dx * ex + dy * ey, ac = Math.abs(dx * ey - dy * ex); if (al > 20 && al < WIZPO.hand.len && ac < 20) { if (p === d) wizPoSpin(st, C.x, C.y, 'Tock!'); else if (st.safe[p.id] <= 0 && !ph.trans && !p.grounded) { st.safe[p.id] = 0.6; ph.fling = true; ph.dive = null; p.vx = ey * 330; p.vy = Math.min(-120, -ex * 330); wizPop(st, wizPoCx(p), p.y - 20, 'Tick!', '#ffffff', 18); Sfx.play('wizPoBong'); } } }
  }
}
function wizPoHints(st) {
  const ph = st.ph, Q = wizPoPlan(st), D = Q[ph.dr], J = Q[ph.jp];
  if (ph.place === 0 && ph.woke < 2 || ph.tT > 9 || ph.place === 4) {
    if (wizFree(st, ph.dr) && D.f) { if (ph.pick === D.f) wizHint(st, ph.dr, (D.why === 'fire' ? 'Now! ' : 'Draw a door! ') + wizKey(ph.dr, 'act'), { live: true, cpu: D.why === 'fire' ? 'NOW!' : 'Door!', life: 1.2 }); else if (ph.place === 0 && ph.t < 14 || ph.tT > 9) wizHint(st, ph.dr, 'Fly to the glowing frame!', { live: true, cpu: 'This one!', life: 1.4 }); }
    if (wizFree(st, ph.jp)) { if (J.why === 'dive' && J.tap && G.players[ph.jp].grounded) wizHint(st, ph.jp, 'Dive in! ' + wizKey(ph.jp, 'act'), { live: true, cpu: 'Geronimo!', life: 1.2 }); else if (J.why === 'fall' && J.tap && ph.strikes < 2) wizHint(st, ph.jp, 'Dive for speed! ' + wizKey(ph.jp, 'act'), { live: true, cpu: 'Wheee!', life: 0.7 }); }
  }
}
function wizPoCam(st, dt) {
  const ph = st.ph, P = wizPoPl(ph), j = G.players[ph.jp], d = G.players[ph.dr], T = ph.mode === 'play' && ph.place < 4 ? wizPoGoal(ph) : null, k = Math.min(1, (dt || 0) * (ph.mode === 'leave' ? 5.5 : 3.2)), g = ph.go;
  const bel = ph.place === 4 && ph.mode !== 'leave';
  // the picture holds both heroes, the next chime and the frame the next door belongs in: it pulls back when they are far apart
  let w1 = 880, lo = 0, hi = 0;
  if (bel) w1 = 1130; else if (g) w1 = 940;
  else { const D = wizPoPlan(st)[ph.dr], ys = [wizPoCy(j), wizPoCy(d), T.c ? T.c.y : T.via.y]; if (D.f) ys.push(D.f.y + D.f.ny * 20); lo = Math.min(...ys) - 74; hi = Math.max(...ys) + 74; w1 = clamp((hi - lo) / 0.5625, 880, 1210); }
  ph.camW = ph.camW == null ? w1 : ph.camW + (w1 - ph.camW) * Math.min(1, (dt || 0) * (w1 > ph.camW ? 3.4 : 1.5)); const w = ph.camW, h = w * 0.5625;
  let x = P.x + P.w / 2 - 480, y;
  if (g) { const N = WIZPO_PLACES[ph.place + 1], u = g.hit ? 1 : 0; x = u ? N.x + N.w / 2 - 480 : x; y = (g.hit ? Math.min(j.y, g.y1 - 60) : j.y) - 250; }
  else if (bel) y = P.y - P.h / 2 - 270 - 6;
  else { y = (lo + hi) / 2 - 270; const y0 = P.y - P.h - 40 - (270 - h / 2), y1 = P.y + (P.open ? 90 : 56) - (270 + h / 2); y = clamp(y, y0, y1); }
  if (ph.camY == null) { ph.camX = x; ph.camY = y; }
  ph.camX += (x - ph.camX) * k; ph.camY += (y - ph.camY) * k;
  if (!g && !bel) { const m = h / 2 - 60; ph.camY = clamp(ph.camY, wizPoCy(j) - 270 - m, wizPoCy(j) - 270 + m); }
  st.cam.x = Math.round(ph.camX); st.cam.y = Math.round(ph.camY);
  if (Cam.on) Cam.shot = { x: 480 - w / 2, y: 270 - h / 2, w, h, t: 0.3, min: 0.7, wide: true };
  ph.view = { x: st.cam.x + 480 - w / 2, y: st.cam.y + 270 - h / 2, w, h };
  const c = st.hm, q = Math.min(1, (dt || 0) * 3); c.x += (ph.view.x + w - 66 - c.x) * (dt > 1 ? 1 : q); c.y += (ph.view.y + (bel ? 300 : ph.place === 2 ? h - 116 : 178) + Math.sin(ph.t) * 6 - c.y) * (dt > 1 ? 1 : q); c.face = -1;
  if (c.pose === 'talk' && !st.say) c.pose = 'idle';
}
function wizPoCoast(st, dt) {
  const ph = st.ph; if (!ph.frames) return;
  for (const p of G.players) { p.pendingJump = false; p.pendingAct = false; }
  const j = G.players[ph.jp]; G.players[ph.dr].vx = G.players[ph.dr].vy = 0; ph.dv.x = ph.dv.y = 0;
  if (ph.mode === 'done') { ph.doneT += dt || 0; wizPoTime(st, dt || 0); wizPoBelfry(st, dt || 0); }
  if (!ph.loop && !ph.trans && !ph.fire && !ph.stuck && !ph.go) wizBody(j, dt, ph.solids, { still: true });
  wizPoCam(st, dt || 0);
}

WIZ_PHASES.portal = {
  setup(st, L) { wizPoSetup(st, L); },
  step(st, dt) { wizPoStep(st, dt); },
  coast(st, dt) { wizPoCoast(st, dt); },
  plan(st) { return wizPoPlan(st); },
  hide(st) { return !!st.ph.frames; },
  busy(st, p) { return p.id === st.ph.dr || st.ph.mode !== 'play' || !!st.ph.loop || !!st.ph.trans; },
  labels(st) { const ph = st.ph; return [0, 1].map(id => (id === ph.dr ? 'draw' : 'dive')); },
  roles(st) { const ph = st.ph; return [0, 1].map(id => (id === ph.dr ? 'Draw!' : 'Dive!')); },
  jobKeys(st) { return st.ph.dr === 1 ? ['jumper', 'drawer'] : ['drawer', 'jumper']; },
  legend(st) {
    const ph = st.ph, a = k => (k ? '<kbd>←</kbd><kbd>→</kbd><kbd>↑</kbd><kbd>↓</kbd> fly, <kbd>/</kbd> draw' : '<kbd>A</kbd><kbd>D</kbd><kbd>W</kbd><kbd>S</kbd> fly, <kbd>F</kbd> draw'), b = k => (k ? '<kbd>/</kbd> dive into a door' : '<kbd>F</kbd> dive into a door');
    return { pip: ph.dr === 0 ? a(0) : b(0), bo: ph.dr === 1 ? a(1) : b(1), pad: 'drawer: the stick flies,' };
  },
  hudText(st) { const ph = st.ph; return ph.place === 4 ? WIZPO_PLACES[4].name + '   Strike ' + Math.min(3, ph.strikes + 1) + ' of 3' : WIZPO_PLACES[ph.place].name + '   Chimes ' + ph.woke + '/12'; },
  progress(st) { const ph = st.ph; return { n: ph.mode === 'done' ? 5 : ph.place, of: 5 }; },
  backdrop(st) { return st.ph.frames ? WZPORTAL.backdrop(st) : false; },
  drawBack(st) { if (st.ph.frames) WZPORTAL.back(st); },
  draw(st) { if (st.ph.frames) WZPORTAL.things(st); },
  drawTop(st) { if (st.ph.frames) WZPORTAL.top(st); },
  hud(st) { if (st.ph.frames) WZPORTAL.hud(st); },
  statLine(st) { const s = st.stats.portal; return s && s.trips ? s.trips + ' trips through the doors' : ''; },
};

/* ---------- sounds ---------- */
Sfx.extra.wizPoTick = function () { this.tone(1100, 0.03, 'square', 0.015); };
Sfx.extra.wizPoIn = function () { this.tone(400, 0.15, 'sine', 0.035, 700); };
Sfx.extra.wizPoOut = function () { this.tone(700, 0.15, 'sine', 0.035, 1100); this.tone(1400, 0.1, 'triangle', 0.02, 2100, 0.06); };
Sfx.extra.wizPoClear = function () { this.tone(500, 0.12, 'triangle', 0.02, 250); };
Sfx.extra.wizPoWhoosh = function (p, k) { const q = clamp(k || 1, 0.6, 2.4); this.tone(260 * q, 0.22, 'sawtooth', 0.018, 1100 * q); this.tone(120 * q, 0.2, 'sine', 0.05, 420 * q); };
Sfx.extra.wizPoPop = function (p, k) { const q = clamp(k || 1, 0.6, 2); this.tone(300 * q, 0.14, 'sine', 0.06, 760 * q); this.tone(1500, 0.05, 'triangle', 0.02, 2400, 0.02); };
Sfx.extra.wizPoLoop = function (p, k) { const q = clamp(k || 1, 0.6, 3); this.tone(220 * q, 0.12, 'triangle', 0.045, 440 * q); };
Sfx.extra.wizPoHop = function () { this.tone(420, 0.08, 'triangle', 0.03, 640); };
Sfx.extra.wizPoDive = function () { this.tone(1300, 0.2, 'sine', 0.035, 320); };
Sfx.extra.wizPoThud = function () { this.tone(130, 0.12, 'sine', 0.07, 60); this.tone(300, 0.05, 'square', 0.015, 120); };
Sfx.extra.wizPoBoing = function () { this.tone(160, 0.26, 'sine', 0.05, 520); };
Sfx.extra.wizPoRope = function () { this.tone(200, 0.1, 'square', 0.03, 140); };
Sfx.extra.wizPoBong = function () { this.tone(180, 0.3, 'triangle', 0.05, 160); this.tone(452, 0.35, 'sine', 0.03, 440); };
Sfx.extra.wizPoChime = function (p, n) { const f = 523 * Math.pow(2, [0, 2, 4, 5, 7, 9, 11, 12, 14, 16, 17, 19][(n || 0) % 12] / 12); this.tone(f, 0.6, 'triangle', 0.06); this.tone(f * 2.01, 0.5, 'sine', 0.03, null, 0.01); this.tone(f * 3, 0.25, 'sine', 0.012, null, 0.02); };
Sfx.extra.wizPoGiggle = function () { [1568, 1760, 1568, 1976, 1760].forEach((f, i) => this.tone(f, 0.05, 'triangle', 0.03, f * 1.12, i * 0.07)); };
Sfx.extra.wizPoReady = function () { [784, 988, 1175, 1568].forEach((f, i) => this.tone(f, 0.12, 'triangle', 0.035, null, i * 0.07)); };
Sfx.extra.wizPoRocket = function () { this.tone(110, 0.5, 'sawtooth', 0.045, 640); this.tone(600, 0.45, 'sine', 0.03, 2200, 0.02); };
Sfx.extra.wizPoSmash = function () { this.tone(90, 0.4, 'sawtooth', 0.06, 40); this.tone(260, 0.16, 'square', 0.04, 70); [1100, 1500, 800, 1900].forEach((f, i) => this.tone(f, 0.07, 'triangle', 0.022, f * 0.5, 0.03 + i * 0.05)); };
Sfx.extra.wizPoTock = function (p, k) { this.tone(k ? 900 : 1150, 0.04, 'square', 0.022, k ? 500 : 700); this.tone(k ? 210 : 260, 0.06, 'sine', 0.05, 120); };
Sfx.extra.wizPoAh = function () { this.tone(240, 0.3, 'triangle', 0.03, 360); this.tone(300, 0.35, 'triangle', 0.035, 520, 0.42); };
Sfx.extra.wizPoChoo = function () { this.tone(700, 0.12, 'sawtooth', 0.04, 160); this.tone(1800, 0.8, 'sawtooth', 0.009, 500, 0.05); this.tone(140, 0.7, 'sawtooth', 0.02, 70, 0.05); };
Sfx.extra.wizPoCoo = function () { this.tone(520, 0.12, 'sine', 0.05, 440); this.tone(470, 0.16, 'sine', 0.05, 520, 0.13); };
Sfx.extra.wizPoDink = function () { this.tone(900, 0.12, 'triangle', 0.03, 860); };
Sfx.extra.wizPoDong = function (p, n) { const f = [98, 82, 65][(n || 1) - 1]; this.tone(f, 2.2, 'sine', 0.12); this.tone(f * 2, 2, 'triangle', 0.06); this.tone(f * 2.4, 1.6, 'triangle', 0.035); this.tone(f * 4.1, 1, 'sine', 0.03); this.tone(f * 5.4, 0.6, 'sine', 0.02); if (n === 3) [523, 659, 784, 1047, 1319, 1568].forEach((q, i) => this.tone(q, 0.5, 'triangle', 0.03, null, 0.3 + i * 0.11)); };
Sfx.extra.wizPoBell = function () { [523, 392, 523, 392].forEach((f, i) => this.tone(f, 0.4, 'triangle', 0.05, null, i * 0.3)); };
Sfx.extra.wizPoHay = function () { this.tone(900, 0.5, 'sine', 0.04, 180); };
Sfx.extra.wizPoFlag = function () { [523, 659, 784].forEach((f, i) => this.tone(f, 0.08, 'triangle', 0.03, null, i * 0.06)); };

/* ---------- the room ---------- */
wizRoom('portal', {
  jobs: {
    drawer: { title: 'Door drawer', act: 'draw', legend: '<kbd>A</kbd><kbd>D</kbd><kbd>W</kbd><kbd>S</kbd> fly the chalk',
      howTo: ['Fly to an empty frame and draw a door in it.'] },
    jumper: { title: 'Diver', act: 'dive', legend: '<kbd>A</kbd><kbd>D</kbd> move <kbd>W</kbd> jump',
      howTo: ['Dive into one door to shoot out of the other.'] },
  },
  act: { label: 'draw', labels: ['draw', 'dive'] },
  tip: 'Two doors, each leads to the other. Dive in fast to fly out fast! A frame points to where you will fly.',
  legend: { pip: '<kbd>A</kbd><kbd>D</kbd><kbd>W</kbd><kbd>S</kbd> fly, <kbd>F</kbd> draw', bo: '<kbd>/</kbd> dive into a door', pad: 'drawer: the stick flies,' },
  map: WIZ_EMPTY_MAP, noTiles: true, cam: { zoom: 1.1, min: 0.7, look: 0, pad: [120, 60], leash: false },
});
