/* Pip & Bo - Level 5-2 Pizza Delivery (team): the rules.

   One evening round through a hill town, without a cut. Pip and Bo carry ONE tray with a stack of pizza boxes, and the
   whole game is keeping it level (Gavyn's rework of Nov 2026): the tray only moves when both walk the same way, ▲ raises
   your own end, ▼ lowers it, and it stays where you leave it. A tilted tray makes the stack slide to its low end; a pizza
   is only ever lost by sliding off. What the town does to the tray changes with every part (js/levels/world5/pizza-delivery-map.js):
     The Harbour           hills, a low sail
     A Hundred Steps       stairs, dogs that jump at the pizza (raise), a football that flies over (lower)
     The Last Tram         you stand on the tram: hills come fast, it brakes for ducks, low arches
     The Lantern Festival  a dancing crowd (raise the tray over their hats), lantern strings (lower)
     Over the Roofs        steep roofs, planks that tip over in the middle, pigeons that sit down on one end
     The Clock Tower       a painters' lift up the tower: it leans to where you stand, wind, water spouts, the bell
   On the way customers take some boxes off, and the oven cart throws the next order on. When too few are left the cart
   throws new ones (it counts as dropped). Nobody ever goes back.

   def.ownStep, big: this is the whole tick; the camera is the engine's (js/camera.js). The land is a heightfield built from
   the course (pizBuild), y in level px. Extra floors (tram, lift, tipping planks) are laid over it in pizFloor().
   Drawing: -sky.js (far away), -town.js (houses, streets, roofs), -cast.js (tray, people, tram, tower and the hooks).
   All state lives in G.mst. */
'use strict';

const PIZ = {
  span: 90,                                   // tray: horizontal distance between the holders (rigid)
  walk: 150, lowWalk: 125, acc: 360, dec: 520,
  stepUp: 13, g: 2000, maxFall: 900,
  handUp: 36,                                 // hand height above the feet with arms at rest
  liftMin: -26, liftMax: 20, liftRate: 95,    // raise up to 26 px, lower up to 20 px
  trayTh: 7, boxH: 10, boxW: 40,
  // the slide (s: 0 centred, +-1 = the top box goes over the edge)
  dead: 0.06, kSlide: 11, dSlide: 2.2, dLevel: 7, settle: 0.1, svMax: 2.5,
  hf0: 0.55, hf1: 0.09,                       // taller stacks slide quicker: hf(n) = hf0 + hf1 * n
  cAcc: 0.9, jBump: 0.08, jLand: 0.05, jLow: 0.25, jArch: 0.6, lostTo: 0.55, grace: 0.6, warnS: 0.45,
  dog: { near: 150, period: 1.5, air: 0.62, reach: 56, jolt: 0.4 },
  crowd: { h: 53, jolt: 0.24 },               // how high the hats are
  ball: { v: 330, far: 520, near: 165, gap: 1.15, jolt: 0.45, r: 9 },
  pigeon: { fly: 1.1, sit: 6, force: 0.75, shake: 0.16 },
  tip: { k: 0.07, damp: 1.1, max: 0.36, jolt: 0.1 },   // planks: how fast they tip, how far (rad)
  tram: { half: 150, wheel: 105, floor: 12, v: 285, up: 205, down: 385, acc: 170, bell: 1.1, brake: 640, slow: 40, hold: 0.55 },
  lift: { half: 160, room: 74, v: 46, k: 9, load: 0.0215, damp: 2.4, wind: 0.95, blow: 0.8, warn: 1.1, gust: 1.6, spout: 1.5, bell: 0.26 },
  deliverR: 56, deliverV: 55, deliverHold: 0.2, hop: 0.16, thanks: 0.75,
  refill: 0.7, toss: 0.14, fly: 0.5,
};
const pizHf = n => PIZ.hf0 + PIZ.hf1 * n;
const PIZ_NOIN = Object.freeze({ left: false, right: false, jump: false, down: false, up: false, act: false });

/* ---------- the way: a heightfield built from the course ----------
   Pieces that make ground (everything else sits on it):
     f300          flat, 300 px                       u400:60   a smooth slope over 400 px rising 60 px (negative falls)
     r200:-40      a straight ramp                    h360:50   a hump;  v300:40  a dip;  bridge420:60  a hump as a stone bridge
     s6:10:28      stairs: 6 steps, each 10 px up (negative: down) after 28 px of tread
     roof240:60    over a roof: up 60 px to the ridge and down again      rope200:22  a plank bridge that hangs 22 px deep
     tip240:44     a plank on a peak 44/2 px up: it tips over when you pass the middle
     b             a speed bump                       a220:80   something low over the next 220 px, its edge 80 px up
     crowd8:44     8 dancing people, 44 px apart      ball3     children playing: 3 balls fly over
     stop3:rosa    a customer who takes 3 boxes       load5     the oven cart: throws boxes on until there are 5
     tram ... tramend   the tram waits here and takes you there; brake: ducks on the line
     lift1100      the lift up the tower
   Marks: dog, pigeon, S:text, P:part (a new part begins), c5:200:high|low (5 tips over the next 200 px), K:kind (what stands behind) */
function pizBuild(course) {
  const g = [], R = { low: [], dogs: [], signs: [], bumps: [], stairs: [], bridges: [], slopes: [], roofs: [], ropes: [], tips: [], crowd: [], balls: [], stops: [], loads: [], birds: [], parts: [], tram: null, brakes: [], lift: null, coins: [], zones: [], len: 0 };
  let y = 0, n = 0, zone = null; const put = v => g.push(v), flat = k => { for (let i = 0; i < k; i++) put(y); };
  for (const tok of course) {
    const x = g.length; let m;
    if (tok.startsWith('S:')) { R.signs.push({ x, text: tok.slice(2) }); continue; }
    if (tok.startsWith('P:')) { R.parts.push({ x, key: tok.slice(2) }); continue; }
    if (tok.startsWith('K:')) { if (zone) zone.x1 = x; zone = { x0: x, x1: 1e9, kind: tok.slice(2) }; R.zones.push(zone); continue; }
    if (tok === 'b') { for (let i = 0; i < 30; i++) put(y - 7 * Math.sin(Math.PI * (i + 0.5) / 30)); R.bumps.push({ cx: x + 15, x0: x }); continue; }
    if (tok === 'dog') { R.dogs.push({ x: x + 10, k: R.dogs.length }); continue; }
    if (tok === 'pigeon') { R.birds.push({ x, side: R.birds.length & 1 ? -1 : 1 }); continue; }
    if (tok === 'tram') { R.tram = { x0: x + 230, x1: 0 }; flat(460); continue; }
    if (tok === 'tramend') { R.tram.x1 = x + 230; flat(460); continue; }
    if (tok === 'brake') { R.brakes.push({ x }); continue; }
    if ((m = /^c(\d+):(\d+):(high|low)$/.exec(tok))) { for (let i = 0; i < +m[1]; i++) R.coins.push({ x: x + +m[2] * (i + 0.5) / +m[1], high: m[3] === 'high', n }); continue; }
    if ((m = /^a(\d+):(\d+)(?::(\w+))?$/.exec(tok))) { R.low.push({ x0: x, x1: x + +m[1], y: y - +m[2], k: R.low.length, kind: m[3] || 'awning' }); continue; }
    if ((m = /^f(\d+)$/.exec(tok))) { flat(+m[1]); continue; }
    if ((m = /^stop(\d+):(\w+)$/.exec(tok))) { flat(230); n -= +m[1]; R.stops.push({ cx: x + 105, take: +m[1], who: m[2], y, k: R.stops.length }); continue; }
    if ((m = /^load(\d+)$/.exec(tok))) { flat(150); n = +m[1]; R.loads.push({ x: x + 60, to: n, y }); continue; }
    if ((m = /^crowd(\d+):(\d+)$/.exec(tok))) { for (let i = 0; i < +m[1]; i++) R.crowd.push({ x: x + (i + 0.5) * +m[2], k: R.crowd.length }); flat(+m[1] * +m[2]); continue; }
    if ((m = /^ball(\d+)$/.exec(tok))) { R.balls.push({ x: x + 480, n: +m[1] }); flat(560); continue; }
    if ((m = /^lift(\d+)$/.exec(tok))) { flat(330); R.lift = { xc: x + 180, h: +m[1], y0: y, y1: y - +m[1] }; y -= +m[1]; flat(30); continue; }
    if ((m = /^roof(\d+):(\d+)$/.exec(tok))) { const w = +m[1], h = +m[2]; R.roofs.push({ x0: x, x1: x + w, y, h }); for (let i = 0; i < w; i++) put(y - h * (1 - Math.abs((i + 0.5) / w * 2 - 1))); continue; }
    if ((m = /^rope(\d+):(\d+)$/.exec(tok))) { const w = +m[1], h = +m[2]; R.ropes.push({ x0: x, x1: x + w, y, h }); for (let i = 0; i < w; i++) { const u = (i + 0.5) / w * 2 - 1; put(y + h * (1 - u * u)); } continue; }
    if ((m = /^tip(\d+):(\d+)$/.exec(tok))) { const w = +m[1], h = +m[2]; R.tips.push({ x0: x, x1: x + w, xc: x + w / 2, y: y - h / 2, y0: y, max: Math.atan(h / w), k: R.tips.length }); flat(w); continue; }
    if ((m = /^([urhv]|bridge)(\d+):(-?\d+)$/.exec(tok))) {
      const kind = m[1], w = +m[2], d = +m[3], y0 = y;
      for (let i = 0; i < w; i++) { const u = (i + 0.5) / w; put(kind === 'u' ? y0 - d * (1 - Math.cos(Math.PI * u)) / 2 : kind === 'r' ? y0 - d * u : kind === 'v' ? y0 + d * (1 - Math.cos(2 * Math.PI * u)) / 2 : y0 - d * (1 - Math.cos(2 * Math.PI * u)) / 2); }
      if (kind === 'u' || kind === 'r') { y = y0 - d; R.slopes.push({ x0: x, x1: x + w, d }); } if (kind === 'bridge') R.bridges.push({ x0: x, x1: x + w, y: y0, h: d }); continue;
    }
    if ((m = /^s(\d+):(-?\d+):(\d+)$/.exec(tok))) {
      const k0 = +m[1], rise = +m[2], run = +m[3], st = { x0: x, n: k0, rise, run, y0: y, tread: [] };
      for (let k = 0; k < k0; k++) { if (rise > 0) y -= rise; st.tread.push({ x: g.length, y }); flat(run); if (rise < 0) y -= rise; }   // (going up the face comes first, going down the tread)
      st.x1 = g.length; st.y1 = y; R.stairs.push(st); continue;
    }
    console.warn('Pizza Delivery: unknown course piece', tok);
  }
  if (zone) zone.x1 = g.length; R.len = g.length; R.g = Float32Array.from(g);
  // how high the land goes: move it down so that there is sky over the highest place
  const top = Math.min(...R.parts.map(p => R.g[p.x]), y), dy = 760 - top; for (let i = 0; i < R.len; i++) R.g[i] += dy;
  const mv = q => { for (const k of ['y', 'y0', 'y1']) if (q[k] !== undefined) q[k] += dy; }; for (const k of ['low', 'bridges', 'roofs', 'ropes', 'tips', 'stops', 'loads', 'stairs']) R[k].forEach(mv); if (R.lift) mv(R.lift); for (const s of R.stairs) s.tread.forEach(mv);
  R.low.sort((a, b) => a.x0 - b.x0); R.h = Math.max(...R.g) + 620; for (const q of R.coins) q.y = pizG(R, q.x) - (q.high ? PIZ.handUp + PIZ.trayTh + q.n * PIZ.boxH + 24 : 17);
  R.partAt = X => { let k = 0; for (let i = 0; i < R.parts.length; i++) if (X >= R.parts[i].x) k = i; return k; };
  return R;
}
const pizG = (R, x) => R.g[clamp(Math.floor(x), 0, R.len - 1)];
// the floor at x as it is now: the land, or the tram, the lift or a tipping plank on it
function pizFloor(st, x) {
  const R = st.R, Q = st.tram; if (Q && Math.abs(x - Q.x) < PIZ.tram.half) return pizTramY(st, x);
  const L = st.lift; if (L && Math.abs(x - L.xc) < PIZ.lift.half) return L.y + (x - L.xc) * Math.tan(L.th);
  for (const w of st.planks) if (x >= w.x0 && x <= w.x1) return w.y + (x - w.xc) * Math.tan(w.th);
  return pizG(R, x);
}
function pizTramY(st, x) { const Q = st.tram, w = PIZ.tram.wheel, a = pizG(st.R, Q.x - w), b = pizG(st.R, Q.x + w); return (a + b) / 2 + (x - Q.x) * (b - a) / (2 * w) - PIZ.tram.floor; }
const pizSupport = (st, xc) => Math.min(pizFloor(st, xc - 7), pizFloor(st, xc), pizFloor(st, xc + 7));
const pizCeil = (R, x0, x1) => { let c = -1e9; for (const a of R.low) if (a.x1 > x0 && a.x0 < x1) c = Math.max(c, a.y); return c; };
const pizHandAt = (feet, lift) => feet - PIZ.handUp + lift;
const pizHand = pc => pizHandAt(pc.feet, pc.lift);
const pizStackTop = (hl, hr, n) => (hl + hr) / 2 - PIZ.trayTh - n * PIZ.boxH;
function pizHits(st, X, hl, hr) { // the stack against what hangs low (the boxes lean with the slide)
  if (st.n <= 0) return false; const sh = st.s * 26, x0 = X - PIZ.boxW / 2 - 4 + Math.min(0, sh), x1 = X + PIZ.boxW / 2 + 4 + Math.max(0, sh); return pizStackTop(hl, hr, st.n) < pizCeil(st.R, x0, x1);
}
function pizGeom(st) { const hl = pizHand(st.pc[0]), hr = pizHand(st.pc[1]), a = Math.atan2(hr - hl, PIZ.span); return { hl, hr, a, bx: st.X, by: (hl + hr) / 2 - PIZ.trayTh, ux: Math.sin(a), uy: -Math.cos(a), cx: Math.cos(a), cy: Math.sin(a) }; }
// box i of n: the stack leans toward the slide, the top box most
function pizBoxAt(st, g, i, n) {
  const f = n > 1 ? i / (n - 1) : 1, h = PIZ.boxH * (i + 0.5), along = st.s * (8 + 22 * Math.pow(f, 1.25)) + st.wob * (0.3 + f) + (((hash(i, 3) >>> 0) % 3) - 1) * 0.8;
  return { x: g.bx + g.ux * h + g.cx * along, y: g.by + g.uy * h + g.cy * along, rot: g.a + st.s * 0.12 * f + st.wob * 0.01 * f };
}
const pizTop = st => pizBoxAt(st, pizGeom(st), Math.max(0, st.n - 1), Math.max(1, st.n));
const pizRumble = (s, w, ms, id) => { if (id === undefined) { rumble(0, s, w, ms); rumble(1, s, w, ms); } else rumble(id, s, w, ms); };
const pizShake = v => { if (!reduceMotion) G.shake = Math.max(G.shake, v); };
function pizFloat(st, x, y, str, col = '#ffffff', size = 16) { st.fx.floats.push({ x, y, str, col, size, t: 0 }); if (st.fx.floats.length > 10) st.fx.floats.shift(); }
// a shove on the stack: k > 0 toward the right
function pizShove(st, k, wob = 16) { st.s += k; st.wobV += Math.sign(k) * wob; }

/* ---------- one tick of the carry ---------- */
function pizCarry(st, dt, still) {
  const R = st.R, ps = st.pc, L = ps[0], Q = ps[1], mv = [0, 0], tram = st.tram && st.tram.on ? st.tram : null;
  // 1. walk, and raise or lower your own end
  for (const pc of ps) {
    const p = G.players[pc.id], inp = still ? PIZ_NOIN : p.input; p.pendingJump = false; p.pendingAct = false;
    const up = !!(inp.jump || inp.up), dn = !!inp.down, want = up && !dn ? -1 : dn && !up ? 1 : 0; mv[pc.id] = (inp.right ? 1 : 0) - (inp.left ? 1 : 0);
    pc.idleT = inp.left || inp.right || up || dn ? 0 : pc.idleT + dt; if (want) st.used[pc.id]++;
    const l0 = pc.lift; pc.lift = clamp(pc.lift + want * PIZ.liftRate * dt, PIZ.liftMin, PIZ.liftMax);
    if (pc.lift < l0) { const l1 = pc.lift, now = pizHits(st, st.X, pizHand(L), pizHand(Q)); pc.lift = l0; if (!now || pizHits(st, st.X, pizHand(L), pizHand(Q))) pc.lift = l1; }   // (not up into an awning)
    pc.liftV = (pc.lift - l0) / dt;
  }
  // 2. it only moves when both walk the same way
  let Vt = 0, mode = 'idle', dir = 0; const low = L.lift > 10 || Q.lift > 10;
  if (mv[0] === mv[1]) { Vt = mv[0] * (low ? PIZ.lowWalk : PIZ.walk); mode = mv[0] ? 'walk' : 'idle'; } else if (!mv[0] || !mv[1]) { dir = mv[0] || mv[1]; mode = 'push'; st.pusher = mv[0] ? 0 : 1; } else mode = 'tug';
  const V0 = st.V; st.mode = tram ? 'idle' : mode; st.pushDir = dir;
  if (tram) { st.V = tram.v; st.aPair = (st.V - V0) / dt; st.X = tram.x; }
  else {
    const speeding = Vt && (!st.V || Math.sign(Vt) === Math.sign(st.V)) && Math.abs(Vt) > Math.abs(st.V); st.V = approach(st.V, Vt, (speeding ? PIZ.acc : PIZ.dec) * dt);
    let bonk = false; const dX = st.V * dt;
    if (dX) {
      const nx = st.X + dX, xl = nx - PIZ.span / 2, xr = nx + PIZ.span / 2, feetAt = (pc, x) => { const s = pizSupport(st, x); return s >= pc.feet - PIZ.stepUp ? Math.max(s, pc.grounded ? s : pc.feet) : null; };
      const fl = feetAt(L, xl), fr = feetAt(Q, xr), F = st.lift; let stop = xl < 40 || xr > R.len - 40 || fl === null || fr === null, hang = false;
      if (F && (F.on ? Math.abs(nx - F.xc) > PIZ.lift.room && Math.abs(nx - F.xc) > Math.abs(st.X - F.xc) : F.done ? nx < F.xc - 60 && dX < 0 : nx > F.xc + 20 && dX > 0)) stop = true;
      if (!stop && st.n > 0) { const hl = pizHandAt(Math.min(fl, pizSupport(st, xl)), L.lift), hr = pizHandAt(Math.min(fr, pizSupport(st, xr)), Q.lift); if (!pizHits(st, st.X, pizHand(L), pizHand(Q)) && pizHits(st, nx, hl, hr)) stop = hang = true; }
      if (stop) { if (hang && Math.abs(st.V) > 30) pizBonk(st, Math.sign(st.V)); else if (Math.abs(st.V) > 60) { Sfx.play('bonk'); pizRumble(0.2, 0.4, 90); } st.V = 0; bonk = true; } else st.X = nx;
    }
    st.aPair = bonk ? 0 : (st.V - V0) / dt;
  }
  const px = [L.xc, Q.xc]; L.xc = st.X - PIZ.span / 2; Q.xc = st.X + PIZ.span / 2;
  // 3. feet: up small steps, down the bigger ones
  for (const pc of ps) {
    const sup = pizSupport(st, pc.xc); if (tram || (st.lift && st.lift.on)) { pc.feet = sup; pc.vy = 0; pc.grounded = true; continue; }
    if (pc.grounded) { if (sup <= pc.feet + 2.5) pc.feet = sup; else { pc.grounded = false; pc.vy = 0; } }
    if (!pc.grounded) {
      pc.vy = Math.min(pc.vy + PIZ.g * dt, PIZ.maxFall); pc.feet += pc.vy * dt; const s2 = pizSupport(st, pc.xc);
      if (pc.feet >= s2) { const vy = pc.vy; pc.feet = s2; pc.vy = 0; pc.grounded = true; if (vy > 120) { const k = pc.id ? -1 : 1; st.s += k * PIZ.jLand * vy / 250; st.wobV += k * 2; if (!still) FX.dust(pc.xc, pc.feet, 0, 2); } }
    }
  }
  // 4. speed bumps and stairs tap the stack
  const spd = Math.abs(st.V) / PIZ.walk;
  if (!tram) ps.forEach((pc, i) => {
    const a = Math.min(px[i], pc.xc), b = Math.max(px[i], pc.xc); if (a === b) return;
    for (const q of R.bumps) if (q.cx > a && q.cx <= b) { const sg = (hash(q.cx | 0, pc.id) >>> 0) & 1 ? 1 : -1; st.s += sg * PIZ.jBump * spd * spd; st.wobV += sg * 6 * spd; if (!still) { Sfx.tone(110, 0.07, 'square', 0.02 + 0.03 * spd, 70); pizRumble(0.2 * spd, 0.45 * spd, 70, pc.id); FX.dust(q.cx, pizG(R, q.cx), 0, 3); } }
    if (!still && pc.grounded) for (const s of R.stairs) if (pc.xc > s.x0 - 40 && pc.xc < s.x1 + 40) for (const t of s.tread) if (t.x > a && t.x <= b) { Sfx.tone(180 + 20 * pc.id, 0.04, 'triangle', 0.025); st.wobV += (hash(t.x, pc.id) >>> 0) & 1 ? 2.5 : -2.5; }
  });
  st.force = 0; if (!still) pizTown(st, dt); if (st.lift) pizLift(st, dt, still);
  // 5. the slide: toward the low end of a tilted tray, against a push, back when it speeds up
  const hl = pizHand(L), hr = pizHand(Q), tilt = (hr - hl) / PIZ.span; st.tilt = tilt;   // + : the right end is lower
  const ex = Math.sign(tilt) * Math.max(0, Math.abs(tilt) - PIZ.dead), k = pizHf(Math.max(1, st.n)), push = PIZ.kSlide * ex + st.force - PIZ.cAcc * clamp(st.aPair, -1500, 1500) / 320;
  st.sv += push * k * dt;
  if (!ex && !st.force) { st.sv -= st.sv * Math.min(1, PIZ.dLevel * dt); if (Math.abs(st.sv) < 0.25) st.s = approach(st.s, 0, PIZ.settle * dt); } else st.sv -= st.sv * Math.min(1, PIZ.dSlide * dt);
  st.sv = clamp(st.sv, -PIZ.svMax, PIZ.svMax); st.s += st.sv * dt;
  st.wobV += (-90 * st.wob - 7 * st.wobV) * dt + (st.mode === 'walk' ? Math.sin(st.clock * 13) * 9 * spd * dt : tram ? Math.sin(st.clock * 21) * 7 * dt : 0); st.wob += st.wobV * dt;
  if (st.graceT > 0) { st.graceT -= dt; st.s = clamp(st.s, -0.95, 0.95); } if (st.bonkT > 0) st.bonkT -= dt;
  if (still) { st.s = clamp(st.s, -0.95, 0.95); return; }
  if (Math.abs(st.s) > 0.7 && st.n > 0) { st.creakT -= dt; if (st.creakT <= 0) { st.creakT = 0.3; Sfx.play('pzCreak'); pizRumble(0, 0.25, 50); } } else st.creakT = 0;
  if (Math.abs(st.s) >= 1 && st.n > 0 && st.graceT <= 0) { const side = Math.sign(st.s); pizDrop(st, side); st.s = side * PIZ.lostTo; st.sv *= 0.2; st.graceT = PIZ.grace; }
}
// what the town does to the tray: low things on the tram, dogs, hats, footballs, pigeons, tips
function pizTown(st, dt) {
  const R = st.R, X = st.X, hl = pizHand(st.pc[0]), hr = pizHand(st.pc[1]), trayY = x => hl + (hr - hl) * clamp((x - X + PIZ.span / 2) / PIZ.span, 0, 1), top = pizStackTop(hl, hr, st.n);
  if (st.tram && st.tram.on && st.n > 0) for (const a of R.low) if (!st.hit.has(a) && a.x1 > X - 10 && a.x0 < X + 10 && top < a.y) { st.hit.add(a); st.bonks++; pizShove(st, -PIZ.jArch); st.bonkT = 1.4; Sfx.play('pzThunk'); pizRumble(0.5, 0.6, 160); pizShake(0.08); const q = pizTop(st); FX.sparks(q.x, q.y, 8, '#ffe0a0'); pizFloat(st, X, top - 26, 'Bonk!'); }
  for (const d of st.dogs) {
    const near = X > d.x - PIZ.dog.near && X < d.x + PIZ.dog.near * 0.8, D = PIZ.dog; if (d.woofT > 0) d.woofT -= dt;
    if (d.air >= 0) {
      d.air += dt; const u = d.air / D.air, up = Math.sin(Math.PI * clamp(u, 0, 1));
      if (!d.hit && u > 0.35 && u < 0.7 && Math.abs(d.x - X) < PIZ.span / 2 + 6 && trayY(d.x) > pizG(R, d.x) - D.reach * up - 2 && st.n > 0) { d.hit = true; st.bonks++; const side = X >= d.x ? 1 : -1; pizShove(st, side * D.jolt, 18); st.bonkT = 1; Sfx.play('pzBonk'); pizRumble(0.5, 0.6, 160); pizShake(0.06); pizFloat(st, d.x, trayY(d.x) - 18, 'Boop!'); }
      if (d.air >= D.air) { d.air = -1; d.t = 0; }
    } else if (near) { d.t += dt; if (d.t > D.period - D.air) { d.air = 0; d.hit = false; if (d.woofT <= 0) { Sfx.play('pzWoof'); d.woofT = 0.9; } } } else d.t = Math.min(d.t, D.period * 0.5);
  }
  for (const c of R.crowd) if (!st.hit.has(c) && Math.abs(c.x - X) < PIZ.span / 2 - 4 && trayY(c.x) > pizG(R, c.x) - PIZ.crowd.h + 3) { st.hit.add(c); st.bonks++; pizShove(st, (c.x < X ? 1 : -1) * PIZ.crowd.jolt, 12); st.V *= 0.45; c.t = st.clock; Sfx.play('pzHat'); pizRumble(0.3, 0.4, 90); pizFloat(st, c.x, trayY(c.x) - 26, ['Oi!', 'My hat!', 'Hey!'][c.k % 3], '#ffffff', 14); }
  // the football: thrown from in front, just over where the stack is now if nobody lowers it
  for (const b of st.balls) {
    if (b.fly) {
      b.x -= PIZ.ball.v * dt; b.rot -= 9 * dt; const q = pizTop(st); if (b.vy !== null) { b.vy += 1100 * dt; b.y += b.vy * dt; const g = pizG(R, b.x) - 9; if (b.y > g) { b.y = g; b.vy *= -0.5; } }
      if (b.vy === null && Math.abs(b.x - q.x) < 28 && b.y + PIZ.ball.r > top + 3 && st.n > 0) { b.vy = -260; b.fast = 1; st.bonks++; pizShove(st, -PIZ.ball.jolt, 18); st.bonkT = 1; Sfx.play('pzBonk'); pizRumble(0.5, 0.5, 140); pizFloat(st, X, top - 24, 'Doink!'); }
      if (b.x < X - 520) b.fly = false;
    } else if (b.left > 0 && b.x0 - X < PIZ.ball.far && b.x0 - X > PIZ.ball.near) { b.wait -= dt; if (b.wait <= 0) { b.left--; b.fly = true; b.x = b.x0 - 14; b.y = pizG(R, b.x0) - (PIZ.handUp + PIZ.trayTh + st.n * PIZ.boxH - 4); b.vy = null; b.kick = st.clock; b.rot = 0; Sfx.play('pzKick'); } }
  }
  // a pigeon sits down on one end and pulls: raise that end (or jerk it) and off it goes
  const P = PIZ.pigeon; for (const q of R.birds) if (!st.hit.has(q) && X > q.x) { st.hit.add(q); st.bird = { side: q.side, t: 0, state: 'in', shake: 0 }; Sfx.play('pzCoo'); }
  const B = st.bird; if (B) {
    B.t += dt; if (B.state === 'in' && B.t > P.fly) { B.state = 'sit'; B.t = 0; Sfx.play('pzCoo'); st.wobV += B.side * 8; }
    else if (B.state === 'sit') { st.force += B.side * P.force; const pc = st.pc[B.side > 0 ? 1 : 0]; if (Math.abs(pc.liftV) > 20) B.shake += pc.liftV < 0 ? dt : dt * 0.5; if (B.shake > P.shake || B.t > P.sit) { B.state = 'off'; B.t = 0; Sfx.play('pzFlap'); st.shoos += B.shake > P.shake ? 1 : 0; } } else if (B.state === 'off' && B.t > 1.4) st.bird = null;
  }
  // tips: the tray, the boxes or you
  for (const q of Pickups.list) if (!q.by && Math.abs(q.x - X) < PIZ.span / 2 + 22 && ((Math.abs(q.x - X) < 30 && q.y > top - 13 && q.y < trayY(q.x) + 8) || st.pc.some(pc => Math.abs(q.x - pc.xc) < 24 && q.y > pc.feet - 40 && q.y < pc.feet + 4) || Math.abs(q.y - trayY(q.x)) < 14 && Math.abs(q.x - X) < PIZ.span / 2 + 10)) { q.by = G.players[q.x < X ? 0 : 1]; Pickups.got++; st.tips++; Pickups._c = st.clock - st.tipT < 1.2 ? Math.min(8, (Pickups._c || 0) + 1) : 0; st.tipT = st.clock; Sfx.play('coin'); FX.glint(q.x, q.y, '#fff2b0', 12); }
}
function pizBonk(st, dir) { if (st.bonkT > 1.2) return; st.bonkT = 1.8; st.bonks++; pizShove(st, -dir * PIZ.jLow, 14); Sfx.play('pzThunk'); pizRumble(0.4, 0.5, 140); pizShake(0.05); const q = pizTop(st); FX.dust(q.x, q.y, 0, 4); }
function pizDrop(st, side) {
  if (st.n <= 0) return; const q = pizTop(st); st.n--; st.dropped++; st.partDrops[st.part] = (st.partDrops[st.part] || 0) + 1; G.falls++;
  st.fx.boxes.push({ x: q.x, y: q.y, rot: q.rot, vx: side * (120 + MODES.pizza.rand() * 50) + st.V * 0.5, vy: -60, vr: side * (4 + MODES.pizza.rand() * 2), open: false, t: 0 }); if (st.fx.boxes.length > 10) st.fx.boxes.shift();
  Sfx.play('pzSlip'); pizRumble(0.6, 0.7, 260); pizShake(0.1); st.pop = 0.25;
}
// planks that tip over their peak when the pair passes the middle
function pizPlanks(st, dt) {
  for (const w of st.planks) {
    let load = 0, on = false; for (const pc of st.pc) if (pc.xc > w.x0 && pc.xc < w.x1 && Math.abs(pc.feet - (w.y + (pc.xc - w.xc) * Math.tan(w.th))) < 8) { load += pc.xc - w.xc; on = true; }
    if (!on || (!w.om && Math.sign(load) === Math.sign(w.th))) continue;
    w.om += load * PIZ.tip.k * dt; w.om -= w.om * PIZ.tip.damp * dt; w.th += w.om * dt;
    if (Math.abs(w.th) >= w.max) { const v = Math.abs(w.om); w.th = Math.sign(w.th) * w.max; w.om = 0; if (v > 0.4) { Sfx.play('pzPlank'); pizRumble(0.35, 0.4, 120); pizShake(0.05); st.wobV += Math.sign(w.th) * 9; st.s += Math.sign(w.th) * PIZ.tip.jolt; FX.dust(w.th > 0 ? w.x1 - 8 : w.x0 + 8, w.y0, 0, 6); } }
  }
}
/* ---------- the tram ---------- */
function pizTram(st, dt) {
  const Q = st.tram, K = PIZ.tram, R = st.R; if (!Q) return; Q.t += dt; Q.v0 = Q.v;
  if (!Q.on) { if (!Q.done && st.X >= Q.x - 6 && Math.abs(st.X - Q.x) < 30) { Q.on = true; Q.t = 0; Q.board = st.X - Q.x; Q.x = st.X; Sfx.play('pzTram'); } return; }
  if (Q.t < K.bell) { Q.v = 0; return; }
  const left = R.tram.x1 - Q.x, slope = (pizG(R, Q.x - 60) - pizG(R, Q.x + 60)) / 120; let want = slope > 0.05 ? K.v + (K.up - K.v) * clamp(slope * 4, 0, 1) : K.v + (K.down - K.v) * clamp(-slope * 4, 0, 1), a = K.acc;
  const b = R.brakes.find(q => !st.hit.has(q) && Q.x > q.x); if (b) { st.hit.add(b); Q.brake = K.hold + 0.6; Q.duck = b; Sfx.play('pzBrake'); pizRumble(0.5, 0.6, 300); }
  const next = R.brakes.find(q => !st.hit.has(q) && q.x - Q.x > 0 && q.x - Q.x < 330); if (next && !next.rung) { next.rung = true; Sfx.play('pzBell'); }
  if (Q.brake > 0) { Q.brake -= dt; want = K.slow; a = K.brake; }
  if (left < 210) { want = Math.max(26, left * 1.5); a = 300; }
  Q.v = approach(Q.v, want, a * dt); Q.x += Q.v * dt; Q.roll += Q.v * dt;
  if (left <= 4) { Q.x = R.tram.x1; Q.v = 0; Q.on = false; Q.done = true; st.V = 0; Sfx.play('pzTram'); }
}
/* ---------- the lift up the tower ---------- */
function pizLift(st, dt, still) {
  const F = st.lift, K = PIZ.lift, L = st.R.lift; if (!F) return;
  if (!F.on) { if (!F.done && Math.abs(st.X - F.xc) < 24 && Math.abs(st.V) < 60) { F.on = true; F.t = 0; Sfx.play('pzWinch'); } return; }
  F.t += dt; const h = L.y0 - F.y, off = st.X - F.xc; let torque = off * K.load;
  // wind: it whistles first, then leans on the lift and on the boxes
  const G0 = F.gusts.find(q => !q.done && h > q.h); F.gust = 0; F.warn = 0;
  if (G0) { if (G0.t === undefined) { G0.t = 0; Sfx.play('pzWhistle'); } G0.t += dt; if (G0.t < K.warn) F.warn = G0.dir; else { const u = G0.t - K.warn; if (!G0.blew) { G0.blew = true; Sfx.play('pzGust'); pizRumble(0.12, 0.3, 900); } F.gust = G0.dir * clamp(Math.min(u, K.gust - u) / 0.3, 0, 1); if (u >= K.gust) { G0.done = true; F.gust = 0; if (st.partDrops[st.part] === G0.d) st.rode++; } } }
  torque += F.gust * K.wind; st.force += F.gust * K.blow;
  // water spouts: a stream comes down on one half until you are above the spout
  F.wet = 0; for (const q of F.spouts) { const on = h > q.h - 330 && h < q.h + 60; q.on = on; if (!on || h > q.h - 26) continue; const x = F.xc + q.side * 74; if (Math.abs(st.X + st.s * 26 - x) < 52) { F.wet = q.side; st.force += (st.X < x ? -1 : 1) * K.spout; torque += q.side * 0.35; if (!q.hit) { q.hit = true; st.soaked++; Sfx.play('splash'); pizFloat(st, st.X, pizTop(st).y - 26, 'Splash!', '#bfefff'); } } }
  // the great bell: three strokes
  if (!still && L.h - h < 330 && F.bongs < 3) { F.bongT -= dt; if (F.bongT <= 0) { F.bongT = 1.15; const d = F.bongs & 1 ? 1 : -1; F.bongs++; F.ring = 1; Sfx.play('pzBong'); pizRumble(0.7, 0.8, 400); pizShake(0.16); pizShove(st, d * K.bell, 22); F.om += d * 0.35; } } if (F.ring > 0) F.ring -= dt * 0.8;
  F.om += (torque - K.k * F.th - K.damp * F.om) * dt; F.th += F.om * dt; F.th = clamp(F.th, -0.3, 0.3);
  const v = clamp(Math.min(F.t * 40, (L.h - h) * 1.2 + 8), 0, K.v); if (!still) F.y -= v * dt; F.v = v;
  if (F.y <= L.y1 + 0.5) { F.y = L.y1; F.th *= 1 - Math.min(1, dt * 6); F.om = 0; if (Math.abs(F.th) < 0.01) { F.th = 0; F.on = false; F.done = true; Sfx.play('pzDing'); } }
}

/* ---------- customers and the oven cart ---------- */
function pizStops(st, dt) {
  const R = st.R, q = R.stops[st.stop], l = R.loads[st.load];
  if (q && Math.abs(st.X - q.cx) <= PIZ.deliverR && st.pc[0].grounded && st.pc[1].grounded && Math.abs(st.V) <= PIZ.deliverV && !st.air && Math.abs(st.s) < 0.8) { st.stopT += dt; if (st.stopT > PIZ.deliverHold) { const k = Math.min(q.take, st.n); st.phase = 'deliver'; st.phT = 0; st.del = { q, n: k, out: 0, in: 0, short: q.take - k, first: st.n }; Sfx.play('pzDing'); } } else st.stopT = 0;
  // too few for the next customer: the cart throws new ones from wherever it is
  const plan = l && (!q || l.x < q.cx) ? 0 : q ? q.take : 0;
  if (l && st.X > l.x && (!q || l.x < q.cx)) { pizToss(st, l.to - st.n, 'load'); st.load++; }
  else if (st.n + st.air < plan) { pizToss(st, plan - st.n - st.air, 'refill'); st.refills++; }
}
function pizToss(st, k, why) { for (let i = 0; i < k; i++) st.fx.toss.push({ t: -(why === 'refill' ? PIZ.refill * 0.5 : 0.1) - i * PIZ.toss, i, x0: 0, y0: 0 }); st.air += Math.max(0, k); st.tossFrom = why; if (k > 0) Sfx.play('pzHorn'); }
function pizFx(st, dt) {
  const fx = st.fx, R = st.R; if (st.pop > 0) st.pop -= dt; const v = Cam.view();
  // new boxes land on the stack one by one
  for (const q of fx.toss) { const was = q.t; q.t += dt; if (q.t >= 0 && was < 0) { const l = R.loads[st.load - 1]; if (st.tossFrom === 'load' && l) { q.x0 = l.x + 74; q.y0 = l.y - 74; } else { q.x0 = v.x - 20; q.y0 = Math.min(v.y + v.h - 120, st.pc[0].feet - 60); } Sfx.play('pzToss'); } if (q.t >= PIZ.fly) { q.gone = true; st.n++; st.air--; st.pop = 0.25; st.wobV += (q.i & 1 ? 1 : -1) * 5; st.s *= 0.6; Sfx.tone(500 + 60 * st.n, 0.05, 'triangle', 0.045); pizRumble(0, 0.18, 40); } }
  fx.toss = fx.toss.filter(q => !q.gone);
  // the ones that fell: they burst open, and pigeons come for them
  for (const b of fx.boxes) {
    b.t += dt; if (!b.rest) { b.vy += 1800 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.rot += b.vr * dt; const gy = pizFloor(st, clamp(b.x, 0, R.len - 1)) - 4; if (b.vy > 0 && b.y >= gy && !(st.lift && st.lift.on && Math.abs(b.x - st.lift.xc) > PIZ.lift.half)) { b.y = gy; if (!b.open) { b.open = true; b.hitT = b.t; b.vy *= -0.35; b.vx *= 0.5; b.vr *= 0.4; FX.sparks(b.x, b.y, 8, '#ffcf5a'); FX.dust(b.x, b.y, 0, 4); Sfx.play('pzPlop'); } else { b.rest = true; b.rot = 0; if (fx.birds.length < 4 && !(st.tram && st.tram.on)) { const side = b.x < st.X ? -1 : 1; fx.birds.push({ box: b, side, t: -0.15, x: b.x + side * 220, y: b.y - 300, x1: b.x + side * 17, y1: b.y + 4 }); } } } }
  }
  fx.boxes = fx.boxes.filter(b => !(b.hitT !== undefined && b.t - b.hitT > 2.6) && b.t < 5); for (const b of fx.birds) { b.t += dt; if (b.t >= 0.45 && !b.coo) { b.coo = true; Sfx.play('pzCoo'); } if (b.t >= 0.95) b.box.eaten = true; } fx.birds = fx.birds.filter(b => b.t < 1.8);
  for (const f of fx.floats) { f.t += dt; f.y -= 34 * dt; } fx.floats = fx.floats.filter(f => f.t < 1.1);
  if (st.n > 0 && !reduceMotion) { fx.steam += dt * 4; while (fx.steam >= 1) { fx.steam--; const q = pizTop(st); FX.smoke(q.x + (Math.random() - 0.5) * 26, q.y - 8, 1, 'rgba(255,255,255,0.26)', 5); } }
}

/* ---------- camera ---------- */
function pizCam(st, dt) {
  const f = Cam.cfg; if (!f) return; const Q = st.tram, F = st.lift, on = Q && Q.on, up = F && F.on, L = Cam.lead || (Cam.lead = { x: st.X, y: st.pc[0].feet }), q = st.R.stops[st.stop];
  const X = st.X + (st.end ? 60 : on ? 150 + Q.v * 0.12 : up ? 0 : 84 + st.V * 0.3), y = up ? F.y - 60 : (pizG(st.R, clamp(st.X + (on ? 210 : 120), 0, st.R.len - 1)) + st.pc[1].feet) / 2 - 20; L.x += (X - L.x) * Math.min(1, dt * 3); L.y += ((st.R.lift && Math.abs(st.X - st.R.lift.xc) < 330 && !up ? st.pc[1].feet - 20 : y) - L.y) * Math.min(1, dt * 3.5);
  f.zoom = on ? 0.98 : up ? 0.96 : q && Math.abs(q.cx - st.X) < 160 ? 1.32 : 1.22; f.y = up ? 0.6 : 0.64; f.min = 0.9;
}

MODES.pizza = {
  medals: { bronze: 'Bring the last order up the clock tower', goals: [{ key: 'time', gold: 270, silver: 390 }, { key: 'tips', gold: 50, silver: 32, more: true, word: 'tip' }, { key: 'dropped', gold: 3, silver: 9, word: 'pizza', text: n => `At most ${n} pizzas dropped`, gap: (v, n) => `${v - n} fewer pizza${v - n === 1 ? '' : 's'} dropped` }] },
  medalValues() { const st = G.mst; return st && st.R ? { tips: st.tips, dropped: st.dropped } : {}; },
  rand: Math.random, PZ: PIZ, hand: pizHand, handAt: pizHandAt, support: pizSupport, floor: pizFloor, gAt: pizG, ceil: pizCeil, stackTop: pizStackTop, build: pizBuild,
  setup(st, L) {
    const R = st.R = PIZ_ROUND.R; st.clock = 0; st.X = 190; st.V = 0; st.aPair = 0; st.mode = 'idle'; st.pushDir = 0; st.pusher = -1; st.pushT = 0;
    st.pc = [0, 1].map(id => ({ id, xc: st.X + (id ? 1 : -1) * PIZ.span / 2, feet: 0, vy: 0, grounded: true, lift: 0, liftV: 0, idleT: 0 }));
    st.n = 0; st.air = 0; st.s = 0; st.sv = 0; st.tilt = 0; st.wob = 0; st.wobV = 0; st.graceT = 0; st.bonkT = 0; st.creakT = 0; st.force = 0; st.used = [0, 0];
    st.phase = 'play'; st.phT = 0; st.part = -1; st.partT = []; st.partDrops = []; st.stop = 0; st.load = 0; st.stopT = 0; st.del = null; st.end = 0; st.pop = 0;
    st.tips = 0; st.tipT = -9; st.dropped = 0; st.refills = 0; st.bonks = 0; st.shoos = 0; st.soaked = 0; st.rode = 0; st.given = 0; st.hit = new Set();
    st.dogs = R.dogs.map(d => ({ x: d.x, k: d.k, t: 0, air: -1, hit: false, woofT: 0 })); st.balls = R.balls.flatMap(b => Array.from({ length: b.n }, (_, i) => ({ x0: b.x, left: 1, wait: 0.25 + i * PIZ.ball.gap, i, fly: false, kick: -9, x: 0, y: 0, vy: null, rot: 0 }))); st.planks = R.tips.map(w => Object.assign({}, w, { th: -w.max, om: 0 })); st.bird = null;
    for (const w of st.planks) w.th = -w.max;   // (its near end is down)
    for (const b of R.brakes) b.rung = false; for (const c of R.crowd) c.t = -9;
    st.tram = R.tram ? { x: R.tram.x0, v: 0, on: false, done: false, t: 0, roll: 0, brake: 0 } : null;
    st.lift = R.lift ? { xc: R.lift.xc, y: R.lift.y0, th: 0, om: 0, on: false, done: false, t: 0, v: 0, gust: 0, warn: 0, bongs: 0, bongT: 0, ring: 0, gusts: PIZ_ROUND.gusts.map(([h, dir]) => ({ h, dir })), spouts: PIZ_ROUND.spouts.map(([h, side]) => ({ h, side })) } : null;
    st.fx = { boxes: [], birds: [], floats: [], toss: [], steam: 0 }; for (const pc of st.pc) pc.feet = pizSupport(st, pc.xc);
    for (const q of R.coins) Pickups.add('pztip', q.x, q.y, {}); pizMirror(st);
  },
  step(dt) {
    const st = G.mst; if (!st.pc) return; st.clock += dt; const intro = G.introT > 0.2;
    pizTram(st, dt); pizPlanks(st, dt); const still = st.phase !== 'play' || intro; pizCarry(st, dt, still);
    if (st.phase === 'play' && !intro) { pizStops(st, dt); st.pushT = st.mode === 'push' || st.mode === 'tug' ? st.pushT + dt : 0; }
    else if (st.phase === 'deliver') pizDeliver(st, dt);
    const k = st.R.partAt(st.X); if (k > st.part) { if (st.part >= 0) st.partT.push(G.time - st.partT.reduce((a, b) => a + b, 0)); st.part = k; const P = PIZ_ROUND.parts[st.R.parts[k].key]; if (k) HUD.chapter(P.name, P.sub); }
    pizFx(st, dt); pizCam(st, dt); pizMirror(st);
  },
  stats() {
    const st = G.mst; if (!st.R) return []; const mmss = s => { const r = Math.round(s); return Math.floor(r / 60) + ':' + String(r % 60).padStart(2, '0'); };
    return [{ label: 'Pizzas delivered', value: String(st.given) }, { label: 'Tips', value: st.tips + ' of ' + Pickups.total }, { label: 'Pizzas dropped', value: String(st.dropped) }, { label: 'Bumps and boops', value: String(st.bonks) },
      st.partT.map((t, i) => PIZ_ROUND.parts[st.R.parts[i].key].name.replace(/^The /, '') + ' ' + mmss(t)).join(' · '),
      !st.dropped ? 'A perfect round: not one pizza on the ground!' : st.dropped <= 3 ? 'Only ' + st.dropped + (st.dropped === 1 ? ' pizza' : ' pizzas') + ' on the ground. Steady hands!' : st.dropped + ' pizzas on the ground. The pigeons say thank you!'];
  },
};
function pizDeliver(st, dt) {
  const D = st.del, was = st.phT; st.phT += dt; const nth = t => Math.floor((t - 0.1) / PIZ.hop);
  if (D.out < D.n && nth(st.phT) > nth(was)) { D.out++; st.n--; D.fly = D.fly || []; const g = pizGeom(st), q = pizBoxAt(st, g, st.n, st.n + 1); D.fly.push({ x: q.x, y: q.y, t: 0, k: D.out }); }
  for (const f of D.fly || []) { f.t += dt; if (f.t > 0.36 && !f.in) { f.in = true; D.in++; st.given++; const k = D.in; Sfx.tone(1046 * (1 + 0.06 * k), 0.05, 'square', 0.035); Sfx.tone(1569 * (1 + 0.06 * k), 0.09, 'square', 0.035, null, 0.045); pizRumble(0, 0.15, 40); } }
  if (D.in >= D.n && !D.done) { D.done = st.phT; D.q.happy = st.clock; Sfx.play('pzStar'); pizFloat(st, D.q.cx, D.q.y - 118, D.short ? 'Better than nothing!' : ['Grazie!', 'Yum!', 'At last!', 'Hurray!', 'Bravo!'][D.q.k % 5], C.gold, 20); if (st.stop === st.R.stops.length - 1) { st.end = 0.01; for (let i = 0; i < 40; i++) confetti(st.X + (MODES.pizza.rand() - 0.5) * 360, D.q.y - 200 - MODES.pizza.rand() * 80); } }
  if (st.end) { st.end += dt; if (st.end > 3.2 && G.mode === 'play') levelClear(); return; }
  if (D.done && st.phT > D.done + PIZ.thanks) { st.phase = 'play'; st.stop++; st.stopT = 0; }
}
function pizMirror(st) { for (const pc of st.pc) { const p = G.players[pc.id]; p.x = pc.xc - PW / 2; p.y = pc.feet - PH; p.vx = st.tram && st.tram.on ? 0 : st.V; p.vy = pc.vy; p.grounded = pc.grounded; p.alive = true; p.stun = 0; p.stompSafe = 0; if (st.mode !== 'idle' && Math.abs(st.V) > 10) p.face = Math.sign(st.V); else if (st.tram && st.tram.on) p.face = 1; } }

Object.assign(Sfx.extra, {
  pzCreak() { this.tone(320, 0.06, 'triangle', 0.025); }, pzSlip() { this.tone(700, 0.25, 'sine', 0.04, 200); },
  pzPlop() { this.tone(160, 0.12, 'triangle', 0.08, 80); this.tone(420, 0.05, 'square', 0.025, 260, 0.02); },
  pzThunk() { this.tone(240, 0.07, 'square', 0.05, 150); this.tone(90, 0.12, 'triangle', 0.06, 60, 0.02); }, pzHat() { this.tone(300, 0.08, 'triangle', 0.05, 420); },
  pzBonk() { this.tone(300, 0.08, 'square', 0.04, 180); this.tone(520, 0.06, 'triangle', 0.03, 300, 0.05); }, pzKick() { this.tone(190, 0.08, 'triangle', 0.07, 110); },
  pzWoof() { this.tone(220, 0.09, 'sawtooth', 0.04, 160); this.tone(200, 0.11, 'sawtooth', 0.035, 140, 0.16); }, pzPlank() { this.tone(140, 0.09, 'square', 0.05, 90); this.tone(75, 0.16, 'triangle', 0.08, 50, 0.02); },
  pzWhistle() { this.tone(520, 0.9, 'sine', 0.025, 980); this.tone(780, 0.6, 'sine', 0.012, 1170, 0.3); }, pzGust() { this.tone(320, 1.0, 'sawtooth', 0.018, 140); this.tone(1400, 0.8, 'sine', 0.01, 700, 0.1); },
  pzDing() { this.tone(988, 0.35, 'triangle', 0.07); this.tone(784, 0.5, 'triangle', 0.07, null, 0.3); }, pzStar() { [659, 784, 1047, 1319].forEach((f, i) => this.tone(f, 0.11, 'triangle', 0.05, null, i * 0.06)); },
  pzCoo() { this.tone(330, 0.12, 'sine', 0.035, 290); this.tone(300, 0.18, 'sine', 0.03, 250, 0.14); }, pzFlap() { for (let i = 0; i < 5; i++) this.tone(210, 0.03, 'sawtooth', 0.025, 120, i * 0.06); },
  pzHorn() { this.tone(392, 0.14, 'square', 0.035); this.tone(494, 0.2, 'square', 0.035, null, 0.17); }, pzToss() { this.tone(420, 0.12, 'sine', 0.04, 760); },
  pzTram() { for (const d of [0, 0.16]) { this.tone(1568, 0.3, 'triangle', 0.06, null, d); this.tone(2349, 0.22, 'sine', 0.03, null, d); } }, pzBell() { for (let i = 0; i < 4; i++) this.tone(1760, 0.12, 'triangle', 0.05, null, i * 0.1); },
  pzBrake() { this.tone(1500, 0.5, 'sawtooth', 0.02, 900); this.tone(2100, 0.4, 'sine', 0.018, 1400); }, pzWinch() { for (let i = 0; i < 6; i++) this.tone(160 + i * 8, 0.05, 'square', 0.03, null, i * 0.11); },
  pzBong() { this.tone(131, 1.8, 'triangle', 0.13); this.tone(196, 1.4, 'sine', 0.07); this.tone(330, 1.0, 'sine', 0.045); this.tone(523, 0.6, 'sine', 0.02); },
});
