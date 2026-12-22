/* Pip & Bo - Level 6-4 Sumo Bounce (versus, best of 5). Rebuilt Dec 2026: five pools, one a round, and a mat that tips.

   Two bouncy balls on a round mat over water. Roll, jump (and hop once more in the air), hold DOWN to squat heavy, press
   the action to boing (hold it to charge). The first splash costs your swim ring, the next one the round. The physics
   (SUMO, sumoTick) are the measured ones of the first version; new: the mat tips and bobs (st.tip, st.bob: sumoCollideMat
   turns the ball into the mat's own world), toys float down (sumoToys), and every pool does something else (sumoWorld):
   garden (a bear cannonballs in and the wave rocks the mat), park (water jets lift one side), sky (it hangs on balloons and
   tips to the heavy side), night (a bouncy lily pad and a glowing beach ball), sea (an octopus wants its hat back: it slaps,
   and the mat comes apart from the start). Pictures: js/levels/world6/pool-kit.js. Everything here starts with sumo / SUMO. */
'use strict';

const SUMO = {
  // ball + world
  g: 1800, r: 18, maxFall: 1100,
  rollAcc: 1300, airAcc: 800, maxRoll: 300, rollFric: 800,
  eMat: 0.45, eMin: 140, eBall: 0.4, eHeavy: 0.7, sepMin: 160, lift: 0.1, liftMax: 260, bigBump: 350,
  sepDash: false,   // a boing gets no separation top-up in a bump (its own speed does the work)
  // jump, air hop
  jumpV: 640, hopV: 600, coyote: 0.08, buffer: 0.12,
  // heavy (hold down)
  heavyMass: 2.5, heavyMax: 0.6, heavyCD: 0.9, heavyG: 2.2, heavyRoll: 0.35, heavyFric: 1600,
  slamMin: 500, slamR: 100, slamPop: 260, slamPush: 90,
  // boing (act): tap dash / hold to charge
  tapT: 0.15, chargeT: 0.7, dashTap: 280, dashMax: 500, dashCool: 0.45, autoFire: 1.2, chargeRoll: 0.55,
  dashAir: 0.7, dashTapT: 0.12, dashFullT: 0.3, dashFric: 0.15,
  tapTire: 0.45, tapWin: 2.5,    // taps in a row tire you: each tap within 2.5 s of the last one adds 0.45 s of cooldown
  offBal: 0.45, offMass: 0.6, offRun: 1,   // a missed tap boing that follows another tap within tapWin (taps in a row = offRun or more
                                           // before it) leaves you off balance: 0.45 s of no rolling and no squat, lighter
  hitterCalm: true, dizzyMin: 200, dizzyBase: 0.12, dizzyMax: 0.3, dizzySpan: 300, dizzyFric: 0.5,
  plantMass: 1.6, plantDizzy: 300, plantStill: true,   // the plant braces only a ball that isn't rolling
  // mat: the squeeze runs at (hw - hwMin) / squeezeDur px/s (the straw bales fade on the way to hwMin), on down to hwEnd,
  // where only one ball still fits on the top
  pivot: 96,   // the mat tips round a point this far under its top
  hw: 280, hwMin: 50, hwEnd: 8, lipR: 12, lipDrop: 2, squeezeAt: 25, squeezeDur: 7, capThick: 16,
  // kind edges: near the rim a ball nobody pushed rimward for 0.6 s brakes against the slope too and can't roll itself off;
  // falling in by yourself (nobody pushed you rimward for 1 s, no charged boing of your own; the 1 s waits while a push still
  // carries you rimward faster than pushCarry) while the mat is still full size = a free "Oops!" bubble (oops per round:
  // 99 = no limit); once the squeeze starts every splash counts
  edgeGrip: 90, gripCalm: 0.6, oops: 99, oopsT: 1, pushCarry: 320,
  // comeback + floaties
  goldFloats: true, goldMin: 2, goldMax: 2, floats: 1, rescueV: 950, rescueX: 150, ghostAfter: 0.5, creditT: 2.5,
  // toys: one floats down every toyGap s and stays toyStay s; giant ball, boxing glove (a boing within gloveT s fires it), ring
  toyAt: 4, toyGap: 7.5, toyStay: 8, giantT: 6, giantR: 29, giantMass: 2.1, gloveT: 12, gloveReach: 190, gloveV: 640,
  // tipping: weigh = rad per ball at the rim; water jets lift one side by jetTip rad; the octopus slaps where a ball is
  tipMax: 0.24, tipW: 7.5, tipD: 0.42, jetEvery: 5.6, jetWarn: 1.1, jetT: 1.7, jetTip: 0.22, slapEvery: 4.2, slapWarn: 1.15, slapR: 64,
  // beach ball twist
  beachR: 26, beachM: 0.45, beachE: 0.85, beachG: 900, beachWait: 1.2, beachStill: 4, beachPop: 500,
};
// the five pools, one a round: how the mat behaves there (the pictures are in pool-kit.js)
const SUMO_TWISTS = {
  garden: { name: 'Garden Pool', hint: 'Bump the other one into the water!', P: {} },
  park: { name: 'Water Park', hint: 'Water jets lift the mat. Watch the bubbles!', P: { jets: true, squeezeAt: 24 } },
  sky: { name: 'Above the Clouds', hint: 'The mat tips to the heavy side!', P: { g: 1350, jumpV: 550, hopV: 490, airAcc: 520, rescueV: 820, weigh: 0.27, edgeGrip: 60 } },
  night: { name: 'Lantern Lagoon', hint: 'A bouncy lily pad and a glowing ball!', P: { beach: true, eMat: 0.62, eMin: 110 } },
  sea: { name: 'Octopus Bay', hint: 'It wants its sun hat back!', P: { octo: true, squeezeAt: 5, squeezeDur: 26 } },
  sudden: { name: 'Sudden Splash', hint: 'No rings. First splash loses!', place: 'sea', P: { hw: 160, hwMin: 40, squeezeAt: 0, squeezeDur: 8, floats: 0, oops: 0 } },
};
const SUMO_ORDER = ['garden', 'park', 'sky', 'night', 'sea'];
const SUMO_CLAY = '#ecd29c', SUMO_CLAY_HI = '#f6e4b8', SUMO_SIDE = '#b8733f', SUMO_DROP = '#bfe8ff';
const SUMO_TOYS = { giant: ['GIANT!', '#ffd34a'], glove: ['Boxing glove!', '#ff6f61'], ring: ['Spare ring!', '#ffe27a'] };
const sumoP = () => G.mst.P || SUMO;
// the mat's top at x (the mat is a slice of a big circle; tipped, the circle's middle swings round the pivot)
function sumoSurfY(x) {
  const st = G.mst, g = st.geo, a = st.tip || 0, pv = SUMO.pivot, dx = x - (g.cx - (g.R - pv) * Math.sin(a));
  return g.top + pv + (st.bob || 0) + (g.R - pv) * Math.cos(a) - Math.sqrt(Math.max(0, g.R * g.R - dx * dx));
}
const sumoRim = s => { const st = G.mst, g = st.geo, a = st.tip || 0, x = s * st.hw, y = sumoRimY() - g.top - SUMO.pivot; return [g.cx + x * Math.cos(a) - y * Math.sin(a), g.top + SUMO.pivot + (st.bob || 0) + x * Math.sin(a) + y * Math.cos(a)]; };
// (level mat: the height of its rim)
function sumoRimY() { const st = G.mst; return st.cy - Math.sqrt(st.geo.R * st.geo.R - st.hw * st.hw); }
function sumoMakeBall(k) {
  const P = sumoP(), r = P.r, x = G.mst.geo.cx + (k ? 1 : -1) * Math.min(100, P.hw * 0.5);
  const st = G.mst, R = st.geo.R, nx = (x - st.geo.cx) / (R + r), ny = -Math.sqrt(1 - nx * nx);
  return { id: k, x, y: st.cy + ny * (R + r), vx: 0, vy: 0, r, onMat: true, nx, ny, coyote: P.coyote, jumpBuf: 0, hop: true,
    heavy: false, heavyT: 0, heavyCD: 0, heavyLatch: true, charging: false, holdT: 0, charge: 0, cool: 0, dashT: 0, face: k ? -1 : 1,
    out: false, outT: 0, spin: 0, dizzy: 0, floats: P.floats, ghost: 0, rescue: false, lastHitBy: -1, lastHitT: 9, lastHitKind: 'bump', beachT: 9, airT: 0,
    lastCharge: 0, wasOn: true, landV: 0, offT: 0, dashHit: false, tapRun: 0, tapLast: -9, rollIn: false, pushT: 9, carryT: 9,
    // looks only (never read by the rules): squash spring, timers for sounds/puffs/blinks, face
    sq: 0, sqv: -3.2, sqX: nx, sqY: ny, sqBot: true, sndLand: 0, sndBale: 0, tickT: 0, fullT: -1, puffN: 0, puffT: 0, bubT: 0.2,
    blink: 0, blinkT: 1.2 + k * 1.7, look: 0, popT: 9, hopT: 9, cheer: 0, sad: 0, dizzySaid: false, teeter: 0, gripFx: false, skidT: 0, huffT: 0, giant: 0, glove: 0 };
}
// planted = holding boing past a tap (charging) and not rolling: heavier and harder to dizzy
function sumoPlanted(b) { const P = sumoP(); return b.charging && b.holdT >= P.tapT && !(P.plantStill && b.rollIn); }
function sumoMass(b) {
  const P = sumoP();
  return (b.offT > 0 ? P.offMass : b.heavy ? P.heavyMass : sumoPlanted(b) ? P.plantMass : 1) * (b.giant > 0 ? P.giantMass : 1);
}
function sumoSolidPt(b, px, py, rad, e) { // a ball against a fixed round thing (straw bale)
  const P = sumoP(), dx = b.x - px, dy = b.y - py, d = Math.hypot(dx, dy), min = b.r + rad;
  if (d >= min || d < 1e-6) return null;
  const nx = dx / d, ny = dy / d;
  b.x = px + nx * min; b.y = py + ny * min;
  const vn = b.vx * nx + b.vy * ny;
  if (vn < 0) { const ee = -vn > P.eMin ? e : 0; b.vx -= (1 + ee) * vn * nx; b.vy -= (1 + ee) * vn * ny; }
  return { nx, ny, vn };
}
// the mat may be tipped or bobbing: turn the ball into the mat's own upright world, collide there, turn it back
function sumoCollideMat(b, e) {
  const st = G.mst, x0 = st.x0, x1 = st.x1;
  if (b.x < x0 + b.r) { b.x = x0 + b.r; if (b.vx < 0) b.vx = -b.vx * 0.6; }
  if (b.x > x1 - b.r) { b.x = x1 - b.r; if (b.vx > 0) b.vx = -b.vx * 0.6; }
  const a = st.tip || 0, bob = st.bob || 0; if (!a && !bob) return sumoMatHit(b, e);
  const c = Math.cos(a), s = Math.sin(a), px = st.geo.cx, py = st.geo.top + SUMO.pivot, turn = d => { const x = b.x - px, y = b.y - py - (d > 0 ? bob : 0), vx = b.vx; b.x = px + x * c + d * y * s; b.y = py - d * x * s + y * c + (d > 0 ? 0 : bob); b.vx = vx * c + d * b.vy * s; b.vy = -d * vx * s + b.vy * c; };
  turn(1); const h = sumoMatHit(b, e); turn(-1); if (h) { const nx = h.nx; h.nx = nx * c - h.ny * s; h.ny = nx * s + h.ny * c; } return h;
}
function sumoMatHit(b, e) {
  const st = G.mst, g = st.geo, R = g.R, P = sumoP();
  let hit = null;
  if (b.rescue && b.vy < 0) return null;   // a rescued ball on its way up passes the rim corner (it lands on the way down)
  const dx = b.x - g.cx, dy = b.y - st.cy, d = Math.hypot(dx, dy), ry = sumoRimY();
  // the top arc, only for a centre above the rim chord: a ball under the mat is never lifted through it (build fix: the
  // prototype's sector test pulled a ball that fell past a shrunken mat and steered in, from under the cap onto the top)
  if (d < R + b.r && dy < 0 && Math.abs(dx) / d <= st.hw / R && b.y < ry) {
    const nx = dx / d, ny = dy / d;
    b.x = g.cx + nx * (R + b.r); b.y = st.cy + ny * (R + b.r);
    const vn = b.vx * nx + b.vy * ny;
    if (vn < 0) {
      const ee = -vn > P.eMin ? e : 0; b.vx -= (1 + ee) * vn * nx; b.vy -= (1 + ee) * vn * ny;
      if (P.vertBounce && ee > 0) { b.vx += ee * vn * nx; b.vy = Math.min(b.vy, ee * vn); } // trampoline: the rebound goes straight up
    }
    hit = { nx, ny, vn };
  }
  if (b.rescue) return hit;   // a rescued ghost only lands on the top of the mat
  for (const sx of [-1, 1]) {
    // the straw bale, or once it has faded the bare rim corner (a point): a ball falling past the corner glances off it
    const bale = st.lip > 0.5, h = sumoSolidPt(b, g.cx + sx * st.hw, ry, bale ? st.lip : 0, e);
    if (h && h.ny < -0.3 && !hit) { hit = h; h.edge = !bale; }   // a bare corner holds nobody: no friction there
    if (bale && h && h.vn < -150 && b.sndBale !== undefined && b.sndBale <= 0) { b.sndBale = 0.12; st.fx.push({ kind: 'bale', x: g.cx + sx * st.hw, y: ry, id: b.id }); }
  }
  // the cap's underside and side edges (for a centre below the rim chord): a ceiling that pushes down into the pool
  if (b.y > ry) {
    const qx = clamp(b.x, g.cx - st.hw, g.cx + st.hw), qy = Math.min(b.y, ry + P.capThick), ex = b.x - qx, ey = b.y - qy, ed = Math.hypot(ex, ey);
    if (ed < 1e-6) { // the centre is inside the cap's slab: leave by the shortest way (up onto the top, out sideways, or down)
      const sx = Math.sign(b.x - g.cx) || 1, up = b.y - ry + b.r, side = st.hw + b.r - Math.abs(b.x - g.cx), down = ry + P.capThick + b.r - b.y;
      if (up <= side && up <= down) { const d2 = Math.hypot(b.x - g.cx, b.y - st.cy) || 1, ux = (b.x - g.cx) / d2, uy = (b.y - st.cy) / d2; b.x = g.cx + ux * (R + b.r); b.y = st.cy + uy * (R + b.r); const vn = b.vx * ux + b.vy * uy; if (vn < 0) { b.vx -= vn * ux; b.vy -= vn * uy; } }
      else if (side <= down) { b.x = g.cx + sx * (st.hw + b.r); if (b.vx * sx < 0) b.vx = 0; }
      else { b.y = ry + P.capThick + b.r; if (b.vy < 0) b.vy = 0; }
    }
    else if (ed < b.r) {
      const ux = ex / ed, uy = ey / ed, vn = b.vx * ux + b.vy * uy;
      b.x = qx + ux * b.r; b.y = qy + uy * b.r;
      if (vn < 0) { b.vx -= vn * ux; b.vy -= vn * uy; }
    }
  }
  return hit;
}
// two round bodies bump (players, beach ball). Returns the closing speed (0 if none).
function sumoBump(a, c, ma, mc, e, skip) {
  const P = sumoP(), dx = c.x - a.x, dy = c.y - a.y, d = Math.hypot(dx, dy), min = a.r + c.r;
  if (d >= min || d < 1e-6) return 0;
  const nx = dx / d, ny = dy / d, ov = min - d;
  a.x -= nx * ov * mc / (ma + mc); a.y -= ny * ov * mc / (ma + mc);
  c.x += nx * ov * ma / (ma + mc); c.y += ny * ov * ma / (ma + mc);
  const vrel = (c.vx - a.vx) * nx + (c.vy - a.vy) * ny;
  if (vrel >= 0) return 0;
  let j = -(1 + e) * vrel / (1 / ma + 1 / mc);
  const sep = -e * vrel; if (sep < P.sepMin && (P.sepDash || !(a.dashT > 0 || c.dashT > 0))) j += (P.sepMin - sep) / (1 / ma + 1 / mc);
  a.vx -= j / ma * nx; a.vy -= j / ma * ny; c.vx += j / mc * nx; c.vy += j / mc * ny;
  for (const [b, dv] of [[a, j / ma], [c, j / mc]]) {
    if (b.onMat && dv > 150) b.vy -= Math.min(P.liftMax, P.lift * dv);
    if (b.dizzy !== undefined && b !== skip && !b.heavy && dv >= (sumoPlanted(b) ? P.plantDizzy : P.dizzyMin)) {
      b.dizzy = Math.max(b.dizzy, P.dizzyBase + P.dizzyMax * Math.min(1, (dv - P.dizzyMin) / P.dizzySpan)); b.charging = false; b.charge = 0; b.holdT = 0;
      if (b.dizzy >= 0.25 && !b.dizzySaid) { b.dizzySaid = true; G.mst.fx.push({ kind: 'dizzy', id: b.id }); }
    }
  }
  // looks: both bodies squash along the hit line
  for (const b of [a, c]) if (b.sqv !== undefined) { b.sqX = nx; b.sqY = ny; b.sqBot = false; b.sqv += Math.min(5, -vrel * 0.008); }
  return -vrel;
}
function sumoCollideBalls(a, c, live) {
  const st = G.mst, P = sumoP();
  if (a.out || c.out || a.ghost > 0 || c.ghost > 0) return;
  const pa = Math.hypot(a.vx, a.vy) + (a.dashT > 0 ? 400 : 0), pc = Math.hypot(c.vx, c.vy) + (c.dashT > 0 ? 400 : 0);
  const hitter = Math.abs(pa - pc) < 1 ? (G.tickN & 1 ? c : a) : pa > pc ? a : c, vict = hitter === a ? c : a;
  const v0 = [a.vx, c.vx];
  const imp = sumoBump(a, c, sumoMass(a), sumoMass(c), a.heavy || c.heavy ? P.eHeavy : P.eBall, P.hitterCalm ? hitter : null);
  // a boing that touched someone; a bump that pushed a ball toward its rim (the edge grip and the Oops! bubble don't cover that)
  if (imp > 0) [a, c].forEach((b, i) => { if (b.dashT > 0) b.dashHit = true; if (imp > 60 && (b.vx - v0[i]) * (Math.sign(b.x - st.geo.cx) || 1) > 60) { b.pushT = 0; b.carryT = 0; } });
  if (imp <= 120) return;
  vict.lastHitBy = hitter.id; vict.lastHitT = 0; vict.lastHitKind = hitter.dashT > 0 && hitter.lastCharge >= 1 ? 'super' : 'bump';
  if (live && imp >= P.bigBump) { st.stat.bumps[hitter.id]++; st.rbumps[hitter.id]++; st.stat.best[hitter.id] = Math.max(st.stat.best[hitter.id], Math.round(imp)); }
  const d = Math.hypot(c.x - a.x, c.y - a.y) || 1;
  st.fx.push({ kind: 'bump', x: (a.x + c.x) / 2, y: (a.y + c.y) / 2, imp, hit: hitter.id, vic: vict.id, nx: (c.x - a.x) / d, ny: (c.y - a.y) / d });
}
function sumoFire(b, p) {
  const st = G.mst, P = sumoP(), o = st.b[1 - b.id], inp = p.input;
  const mv = (inp.right ? 1 : 0) - (inp.left ? 1 : 0);
  const dir = mv || (o.out ? b.face : Math.sign(o.x - b.x) || b.face);
  const tap = b.holdT < P.tapT, sp = tap ? P.dashTap : P.dashTap + (P.dashMax - P.dashTap) * b.charge;
  b.face = dir;
  if (b.onMat) {
    const tx = -b.ny, ty = b.nx, vt = b.vx * tx + b.vy * ty, want = dir * sp;
    if (vt * dir < sp) { b.vx += (want - vt) * tx; b.vy += (want - vt) * ty; }
  } else { // in the air: a dive, down and forward (at the other ball when no direction is held)
    let ax = dir, ay = 1;
    if (!mv && !o.out) { ax = o.x - b.x; ay = o.y - b.y; }
    ay = Math.max(ay, 0.5 * Math.abs(ax), 1);
    const d = Math.hypot(ax, ay), v = sp * P.dashAir;
    b.vx = ax / d * v; b.vy = Math.max(b.vy, ay / d * v);
  }
  const ch = tap ? 0 : b.charge;
  // taps in a row tire you (each one within tapWin of the last adds tapTire of cooldown); a charged boing rests you
  if (tap) { b.tapRun = G.time - b.tapLast < P.tapWin ? b.tapRun + 1 : 0; b.tapLast = G.time; } else { b.tapRun = 0; b.carryT = 0; }
  b.dashT = tap ? P.dashTapT : P.dashTapT + (P.dashFullT - P.dashTapT) * b.charge; b.cool = P.dashCool + (tap ? P.tapTire * b.tapRun : 0);
  b.charging = false; b.lastCharge = tap ? 0 : b.charge; b.charge = 0; b.holdT = 0; b.dashHit = false;
  if (b.glove > 0) { b.glove = 0; st.punch = { id: b.id, dir: Math.sign(o.x - b.x) || dir, t: 0, hit: false }; b.dashHit = true; st.fx.push({ kind: 'glove', id: b.id }); }
  if (st.live) { st.stat.boings[b.id]++; if (!tap && b.lastCharge >= 1) st.stat.full[b.id]++; }
  st.fx.push({ kind: 'boing', id: b.id, ch, dir, air: !b.onMat });
}
function sumoBeachStep(dt) {
  const st = G.mst, P = sumoP(), bb = st.beach; if (!bb) return;
  if (bb.wait > 0) { bb.wait -= dt; if (bb.wait <= 0) { Object.assign(bb, { x: bb.nextX, y: st.geo.top - 330, vx: bb.nextVx, vy: 0, inPool: false, stillT: 0 }); st.fx.push({ kind: 'beachIn' }); } return; }
  if (bb.inPool) { bb.poolT += dt; bb.y += ((st.waterY - bb.r * 0.4) - bb.y) * 6 * dt; bb.spin += bb.vx * dt / bb.r; bb.vx *= 1 - 2 * dt; if (bb.poolT > P.beachWait) { bb.wait = 0.01; } return; }
  bb.vy = Math.min(bb.vy + P.beachG * dt, P.maxFall);
  const n = Math.max(1, Math.ceil(Math.hypot(bb.vx, bb.vy) * dt / 3));
  for (let i = 0; i < n; i++) {
    bb.x += bb.vx * dt / n; bb.y += bb.vy * dt / n;
    const h = sumoCollideMat(bb, P.beachE);
    if (h) { const tx = -h.ny, ty = h.nx; let vt = bb.vx * tx + bb.vy * ty; const vn = bb.vx * h.nx + bb.vy * h.ny; vt = approach(vt, 0, 150 * dt / n); bb.vx = vt * tx + vn * h.nx; bb.vy = vt * ty + vn * h.ny; if (-h.vn > 180) bb.sqv = Math.min(5, -h.vn * 0.008); }
    for (const b of st.b) if (!b.out && b.ghost <= 0) { const imp = sumoBump(b, bb, sumoMass(b), P.beachM, P.beachE); if (imp > 0 && b.dashT > 0) b.dashHit = true; if (imp > 150) { b.beachT = 0; st.fx.push({ kind: 'beach', x: (bb.x + b.x) / 2, y: (bb.y + b.y) / 2, imp, id: b.id }); } }
  }
  bb.spin += bb.vx * dt / bb.r;
  bb.stillT = Math.hypot(bb.vx, bb.vy) < 20 ? (bb.stillT || 0) + dt : 0;
  if (bb.stillT > P.beachStill) { bb.stillT = 0; bb.vy = -P.beachPop; bb.vx = (MODES.sumo.rand() < 0.5 ? -1 : 1) * 100; st.fx.push({ kind: 'beachPop', x: bb.x, y: bb.y }); }
  if (bb.y > st.waterY) {
    bb.inPool = true; bb.poolT = 0; bb.vx *= 0.3; bb.vy = 0; st.fx.push({ kind: 'beachSplash', x: bb.x, y: st.waterY });
    // where it drops in next (picked now, so a little arrow can show it while it bobs)
    bb.nextX = st.geo.cx + (MODES.sumo.rand() * 2 - 1) * 120; bb.nextVx = (MODES.sumo.rand() * 2 - 1) * 80;
  }
}
// what else sent it in (the jets, the octopus, the tipping mat)
function beachNone(b) { const t = G.mst.by; return t && t[b.id] && G.time - t[b.id][1] < 2.5 ? { jet: 'The jets tipped ', slap: 'Octopus slap! In goes ', tip: 'The mat tipped ' }[t[b.id][0]] + NAMES[b.id] + (t[b.id][0] === 'slap' ? '!' : ' in!') : null; }
function sumoTick(dt, live) {
  const st = G.mst, g = st.geo, m = G.match, P = sumoP();
  st.live = live;
  if (live) {
    // the squeeze: from squeezeAt the mat shrinks at a steady speed; the straw bales fade on the way to hwMin, and it goes on
    // down to hwEnd, where only one ball still fits on the top (so a careful pair can't sit it out to the clock)
    const el = m.roundT - P.squeezeAt, f = clamp(el / P.squeezeDur, 0, 1), rate = (P.hw - P.hwMin) / P.squeezeDur;
    st.squeeze = el >= 0 ? f : 0;
    st.hw = el > 0 ? Math.max(Math.min(P.hwEnd, P.hw), P.hw - rate * el) : P.hw;
    st.shrink = el > 0 && st.hw > P.hwEnd + 1e-6;   // still shrinking (crumbs, the "Squeeze!" chip)
    st.lip = P.lipR * Math.max(0, 1 - f * P.lipDrop);
    if (st.squeeze > 0 && !st.squeezeSaid) { st.squeezeSaid = true; st.fx.push({ kind: 'squeeze' }); }
  }
  if (live) sumoToys(dt); sumoWorld(dt, live);
  for (const b of st.b) {
    const dash0 = b.dashT;
    b.dizzy = Math.max(0, b.dizzy - dt); if (b.dizzy <= 0) b.dizzySaid = false;
    if (b.giant > 0) b.giant -= dt; if (b.glove > 0) b.glove -= dt; { const want = b.giant > 0 ? P.giantR : P.r; if (b.r !== want) b.r = approach(b.r, want, 60 * dt); }
    if ((st.tip || 0) * (Math.sign(b.x - g.cx) || 1) > 0.075) b.carryT = 0;   // sliding off a tipped mat is no "Oops!"
    const p = G.players[b.id], inp = live && !b.out && !b.rescue && b.dizzy <= 0 ? p.input : NO_INPUT;
    b.cool -= dt; b.heavyCD -= dt; b.dashT -= dt; b.lastHitT += dt; b.beachT += dt; b.pushT += dt; b.offT -= dt;
    // the Oops! timer (since a rimward push or your own charged boing) waits while the ball is still carried rimward faster than
    // pushCarry: a long flight after a push or a charged boing still counts as pushed
    if (!(b.vx * (Math.sign(b.x - g.cx) || 1) > P.pushCarry)) b.carryT += dt;
    if (b.out) continue;
    // a tap boing that ended without touching anybody: off balance for a moment (no rolling, no squat, lighter)
    if (live && dash0 > 0 && b.dashT <= 0 && !(b.lastCharge > 0) && !b.dashHit && !b.rescue && P.offBal > 0 && b.tapRun >= P.offRun) { b.offT = P.offBal; st.fx.push({ kind: 'whoa', id: b.id }); }
    const off = b.offT > 0;
    // the ▼ latch follows the real button, not the no-input of a dizzy or a rescue: release ▼ to squat again
    const realDown = live && !!p.input.down;
    if (!realDown) b.heavyLatch = false;
    if (inp.down && !b.heavy && b.heavyCD <= 0 && !b.heavyLatch && !off) { b.heavy = true; b.heavyT = 0; if (b.charging) { b.charging = false; b.charge = 0; b.holdT = 0; } st.fx.push({ kind: 'heavy', id: b.id, x: b.x, y: b.y + b.r, on: b.onMat }); }
    if (b.heavy) { b.heavyT += dt; if (!inp.down || b.heavyT >= P.heavyMax) { b.heavy = false; b.heavyCD = P.heavyCD; if (realDown) b.heavyLatch = true; } }
    // boing: a fresh press starts a charge (never while dizzy, in the rescue bubble or still a ghost after it); the press is used up either way
    if (live && p.pendingAct) { p.pendingAct = false; if (b.cool <= 0 && !b.heavy && !b.charging && !b.rescue && b.dizzy <= 0 && b.ghost <= 0) { b.charging = true; b.holdT = 0; b.charge = 0; b.tickT = 0; b.fullT = -1; } }
    if (b.charging) {
      if (inp.act) {
        b.holdT += dt; b.charge = clamp((b.holdT - P.tapT) / P.chargeT, 0, 1);
        if (b.charge > 0 && b.charge < 1) { b.tickT -= dt; if (b.tickT <= 0) { b.tickT = 0.1; st.fx.push({ kind: 'ctick', id: b.id, ch: b.charge }); } }
        if (b.charge >= 1 && b.fullT < 0) { b.fullT = 0; st.fx.push({ kind: 'full', id: b.id }); }
        if (b.holdT >= P.tapT + P.chargeT + P.autoFire) sumoFire(b, p);
      }
      else if (live) sumoFire(b, p);
      else { b.charging = false; b.charge = 0; b.holdT = 0; }   // the round is over: a held charge fizzles, it never fires
    }
    if (live && p.pendingJump) { p.pendingJump = false; if (!b.rescue && b.dizzy <= 0) b.jumpBuf = P.buffer; } else b.jumpBuf -= dt;
    b.coyote = b.onMat ? P.coyote : b.coyote - dt;
    if (b.jumpBuf > 0 && !b.heavy) {
      if (b.coyote > 0) { b.vy = Math.max(Math.min(b.vy, 0) - P.jumpV, -P.jumpV * 1.1); b.coyote = 0; b.jumpBuf = 0; b.onMat = false; st.fx.push({ kind: 'jump', id: b.id, x: b.x, y: b.y + b.r }); }
      else if (b.hop && !b.onMat) { b.vy = Math.min(b.vy, -P.hopV); b.hop = false; b.jumpBuf = 0; st.fx.push({ kind: 'hop', id: b.id, x: b.x, y: b.y + b.r }); if (live) st.stat.hops[b.id]++; }
    }
    let mv = off ? 0 : (inp.right ? 1 : 0) - (inp.left ? 1 : 0);
    if (mv) b.face = mv;
    // edge grip: a ball on the top that nobody bumped for gripCalm (and isn't dashing or dizzy) can't roll or coast itself off:
    // near the rim it also brakes against the slope, and holding outward stops counting where it could no longer stop
    const ox = Math.sign(b.x - g.cx) || 1, adx = Math.abs(b.x - g.cx), fr0 = b.heavy ? P.heavyFric : P.rollFric, vOut = Math.max(0, b.vx * ox);
    const gripOK = live && P.edgeGrip > 0 && b.onMat && b.dashT <= 0 && b.dizzy <= 0 && b.pushT > P.gripCalm && b.beachT > P.gripCalm && adx <= st.hw && (st.tip || 0) * ox < 0.075;
    const need = vOut * vOut / (2 * fr0) + 12, grip = gripOK && adx > st.hw - Math.max(P.edgeGrip, need);
    if (grip && mv === ox && adx > st.hw - need) { mv = 0; b.teeter = 0.2; }
    b.rollIn = !!mv;
    const rollK = (b.heavy ? P.heavyRoll : 1) * (b.charging && b.holdT >= P.tapT ? P.chargeRoll : 1);
    b.vy = Math.min(b.vy + P.g * (b.heavy && !b.onMat ? P.heavyG : 1) * dt, P.maxFall * (b.heavy ? 1.6 : 1));
    if (b.onMat) {
      const tx = -b.ny, ty = b.nx, vn = b.vx * b.nx + b.vy * b.ny, max = P.maxRoll * rollK;
      const fric = !live ? 2600 : b.edge ? 0 : fr0 * (b.dashT > 0 ? P.dashFric : 1) * (b.dizzy > 0 ? P.dizzyFric : 1) + (grip && vOut > 0 ? P.g * Math.abs(b.nx) : 0);   // round over: plant and stay put
      if (grip && vOut > 40) b.gripFx = true;
      let vt = b.vx * tx + b.vy * ty;
      if (mv) {
        if (vt * mv < 0) vt = Math.min(vt * mv + (fric + P.rollAcc * rollK) * dt, max) * mv;   // steering against the roll brakes harder
        else if (vt * mv < max) vt = Math.min(vt * mv + P.rollAcc * rollK * dt, max) * mv;
        else vt = approach(vt, mv * max, fric * dt);
      } else vt = approach(vt, 0, fric * dt);
      b.vx = vt * tx + vn * b.nx; b.vy = vt * ty + vn * b.ny;
    } else if (mv) {
      const max = P.maxRoll * rollK;
      if (b.vx * mv < max) b.vx = Math.min(b.vx * mv + P.airAcc * rollK * dt, max) * mv;
    }
    b.wasOn = b.onMat; b.landV = 0;
  }
  const sp = Math.max(...st.b.map(b => Math.hypot(b.vx, b.vy)));
  const n = Math.max(1, Math.ceil(sp * dt / 3));
  for (const b of st.b) { b.onMat = false; b.edge = false; }
  for (let i = 0; i < n; i++) {
    for (const b of st.b) {
      if (b.out) continue;
      b.x += b.vx * dt / n; b.y += b.vy * dt / n;
      const h = sumoCollideMat(b, P.eMat);
      if (h && h.ny < -0.3) { b.onMat = true; b.nx = h.nx; b.ny = h.ny; b.edge = !!h.edge; if (-h.vn > b.landV) b.landV = -h.vn; }
    }
    sumoCollideBalls(st.b[0], st.b[1], live);
  }
  // the last ball-ball push can nudge a ball into the mat: one more mat pass
  const matPass = () => { for (const b of st.b) if (!b.out) { const h = sumoCollideMat(b, P.eMat); if (h && h.ny < -0.3) { b.onMat = true; b.nx = h.nx; b.ny = h.ny; b.edge = !!h.edge; } } };
  matPass();
  { const [a, c] = st.b;   // ... and that pass can nudge it back into the other ball: separate positions only (no new bump)
    if (!a.out && !c.out && a.ghost <= 0 && c.ghost <= 0) { const dx = c.x - a.x, dy = c.y - a.y, d = Math.hypot(dx, dy), ov = a.r + c.r - d;
      if (ov > 0 && d > 1e-6) { const ma = sumoMass(a), mc = sumoMass(c); a.x -= dx / d * ov * mc / (ma + mc); a.y -= dy / d * ov * mc / (ma + mc); c.x += dx / d * ov * ma / (ma + mc); c.y += dy / d * ov * ma / (ma + mc); matPass(); } } }
  if (P.beach) {   // a beach-ball shove can push one ball into the other or into the mat: separate them again this tick
    sumoBeachStep(dt); matPass(); sumoCollideBalls(st.b[0], st.b[1], live); matPass();
  }
  const outs = [];
  for (const b of st.b) {
    if (b.out) {
      b.outT += dt; b.vy += (st.waterY - b.r * 0.35 - b.y) * 30 * dt - b.vy * 4 * dt; b.vx *= 1 - 2 * dt; b.x += b.vx * dt; b.y += b.vy * dt;
      b.x = clamp(b.x, st.x0 + b.r, st.x1 - b.r); continue;
    }
    if (b.onMat) { b.hop = true; b.airT = 0; if (b.rescue) { b.rescue = false; b.ghost = P.ghostAfter; st.fx.push({ kind: 'touch', id: b.id }); } } else b.airT += dt;
    if (!b.rescue && b.ghost > 0) {   // a ghost stays a ghost while it overlaps the other ball, and slides out of it
      b.ghost -= dt; const o = st.b[1 - b.id];
      if (!o.out && Math.hypot(o.x - b.x, o.y - b.y) < b.r + o.r + 2) { if (b.ghost <= 0 && (st.hw > 44 || b.airT > 0)) b.ghost = 0.05; const s = Math.sign(b.x - o.x) || (b.x < g.cx ? -1 : 1); b.vx = approach(b.vx, s * 180, 1600 * dt); }
    }
    let slam = false;
    if (b.onMat && !b.wasOn && b.heavy && b.landV > P.slamMin) {
      slam = true;
      const o = st.b[1 - b.id];
      let hitO = false;
      if (!o.out && o.ghost <= 0 && o.onMat && Math.abs(o.x - b.x) < P.slamR) {
        const f = 1 - 0.5 * Math.abs(o.x - b.x) / P.slamR, s = Math.sign(o.x - b.x) || (o.x < g.cx ? -1 : 1);
        o.vy = Math.min(o.vy, -P.slamPop * f); o.vx += s * P.slamPush * f; o.onMat = false;
        o.lastHitBy = b.id; o.lastHitT = 0; o.lastHitKind = 'slam'; o.pushT = 0; o.carryT = 0;
        if (live) st.stat.slams[b.id]++;
        hitO = true;
      }
      st.fx.push({ kind: 'slam', id: b.id, x: b.x, y: b.y + b.r, hitO, oid: o.id });
    }
    if (b.onMat && !b.wasOn && b.landV > 120 && !b.rescue) { // looks: land squash (+ a thud for a hard landing)
      b.sqX = b.nx; b.sqY = b.ny; b.sqBot = true; b.sqv += Math.min(6, b.landV * 0.006);
      if (!slam && b.landV > 300 && b.sndLand <= 0) { b.sndLand = 0.15; st.fx.push({ kind: 'land', id: b.id, x: b.x, y: b.y + b.r, v: b.landV }); }
    }
    b.spin += b.vx * dt / b.r;
    if (b.y > st.waterY) {
      const credit = b.lastHitT < P.creditT ? b.lastHitBy : -1;
      // fell in by yourself (for oopsT nobody pushed you rimward, no beach ball, no charged boing of your own) while the mat is
      // still full size: a free "Oops!" bubble, oops per round; the floatie stays on
      const calm = t => t >= P.oopsT;
      const oops = live && st.oopsLeft[b.id] > 0 && st.hw >= P.hw - 0.5 && calm(b.carryT) && calm(b.beachT);
      if (live && !oops && credit >= 0 && credit !== b.id) st.stat.offs[credit]++;
      const x0 = b.x;
      if (!live || oops || b.floats > 0) {   // round over: the pool bounces a still-dry ball back for free (looks only, no floatie used)
        const gold = live && !oops && b.floats <= st.gold[b.id];   // the gold floaties pop first
        if (oops) { st.oopsLeft[b.id]--; st.stat.oops[b.id]++; } else if (live) b.floats--;
        b.rescue = true; b.ghost = 9; b.heavy = false; b.heavyLatch = true; b.charging = false; b.charge = 0; b.holdT = 0; b.jumpBuf = 0; b.dizzy = 0; b.dashT = 0; b.offT = 0;
        const side = Math.sign(b.x - g.cx) || 1, xt = g.cx + side * clamp(st.hw - 60, 0, P.rescueX);
        if (Math.abs(b.x - g.cx) < st.hw + b.r + 6) b.x = g.cx + side * (st.hw + b.r + 6);   // start outside the rim, never under the mat
        const ym = sumoSurfY(xt) - b.r, vy = -P.rescueV, tF = (-vy + Math.sqrt(vy * vy + 2 * P.g * (ym - st.waterY))) / P.g;
        b.vy = vy; b.vx = (xt - b.x) / tF; b.y = st.waterY;
        st.fx.push({ kind: 'save', id: b.id, x: b.x, x0, y: st.waterY, gold, free: !live || oops, oops });
        if (live && !oops) { st.stat.saves[b.id]++; st.rsplash[b.id]++; }
      } else { b.out = true; b.outT = 0; b.vy *= 0.2; b.charging = false; b.charge = 0; b.holdT = 0; b.heavy = false; b.dashT = 0; b.dizzy = 0; b.offT = 0; outs.push(b); st.fx.push({ kind: 'splash', id: b.id, x: b.x, y: st.waterY }); }
    }
  }
  if (live) {
    let w = null;
    if (outs.length === 2) { if (matchRoundEnd(-1, 'Double splash!')) w = -1; }
    else if (outs.length === 1) {
      const loser = outs[0], ww = 1 - loser.id, hit = loser.lastHitBy === ww && loser.lastHitT < P.creditT;
      const beach = loser.beachT < P.creditT && (!hit || loser.beachT < loser.lastHitT);
      // the results list prints the round winner first, so the reason names the loser
      const ln = NAMES[loser.id];
      if (matchRoundEnd(ww, beach ? 'Beach-balled ' + ln + ' into the pool!' : hit ? { bump: 'Bounced ' + ln + ' into the pool!', super: 'Super boing! ' + ln + ' splashed!', glove: 'Boxed ' + ln + ' into the pool!', jet: 'The jets tipped ' + ln + ' in!', slap: 'Octopus slap! ' + ln + ' splashed!', slam: 'Slammed ' + ln + ' into the pool!' }[loser.lastHitKind]
        : st.squeeze > 0 ? 'Squeezed ' + ln + ' off the mat!' : beachNone(loser) || ln + ' rolled off the edge!')) w = ww;
    }
    if (w !== null) sumoRoundOver(w);
  }
}
// the round was just decided: the winner's own celebration (the framework skips it for hidden players)
function sumoRoundOver(w) {
  const st = G.mst;
  st.cheer = { w, hop: 0, conf: 0 };
  if (w < 0) { for (const b of st.b) b.sad = 1; return; }
  const b = st.b[w], o = st.b[1 - w];
  burst(b.x, b.y, PCOL[w], 16); b.cheer = 1; o.sad = 1;
  for (let k = 0; k < 18; k++) confetti(b.x, b.y - b.r);
}
function sumoDrops(x, y, n, spd, col) { // water droplets flying up out of the pool
  for (let i = 0; i < n; i++) {
    const a = -Math.PI / 2 + (Math.random() - 0.5) * 1.5, s = spd * (0.45 + Math.random() * 0.75);
    G.particles.push({ x: x + (Math.random() - 0.5) * 14, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 0.75, max: 0.75, col: col || SUMO_DROP, size: 2.5 + Math.random() * 3, grav: 1100, kind: 'dot' });
  }
}
function sumoVfx(kind, x, y, d, extra) { G.mst.vfx.push(Object.assign({ kind, x, y, t: 0, d }, extra || {})); }
const sumoShake = s => { if (!reduceMotion) G.shake = Math.max(G.shake, s); };
// sounds, particles and rumble for what happened this tick (the rules push events into st.fx)
function sumoFxRun() {
  const st = G.mst, P = sumoP();
  for (const e of st.fx) {
    const b = e.id !== undefined ? st.b[e.id] : null;
    switch (e.kind) {
      case 'bump': {
        const big = e.imp >= P.bigBump;
        burst(e.x, e.y, '#fff', Math.round(6 + e.imp / 60));
        if (big) {
          FX.hit(e.x, e.y, { k: clamp(e.imp / 900, 0.3, 1), dir: Math.atan2(e.ny, e.nx) * 1 }); Sfx.play('sumoBig'); st.cheerT = 0.8; if (e.imp > 560) FX.word(['BOING!', 'WHAM!', 'BONK!'][Math.floor(e.imp) % 3], e.x, e.y - 40, '#ffe08a', 24);
          sumoVfx('star', e.x, e.y, 0.2, { s: Math.min(1.5, e.imp / 450) });
          rumble(e.vic, 0.6, 0.4, 120); rumble(e.hit, 0.2, 0.3, 80);
        } else {
          if (st.sndBump <= 0) { st.sndBump = 0.08; Sfx.play('sumoBump'); }
          rumble(0, 0, 0.25, 50); rumble(1, 0, 0.25, 50);
          sumoVfx('star', e.x, e.y, 0.12, { s: 0.45 });
        }
        break;
      }
      case 'dizzy': Sfx.play('sumoDizzy', e.id); break;
      case 'whoa': Sfx.play('sumoWhoa', e.id); b.sqX = 0; b.sqY = -1; b.sqBot = false; b.sqv += 2.5; break;   // a tap that hit nothing: wobble
      case 'heavy':
        Sfx.play('sumoHeavy', e.id); rumble(e.id, 0.2, 0, 60);
        if (e.on) { puff(e.x - 10, e.y, 1, SUMO_CLAY); puff(e.x + 10, e.y, 1, SUMO_CLAY); }
        break;
      case 'ctick': Sfx.tone((300 + 400 * e.ch) * (e.id ? 0.84 : 1), 0.05, 'square', 0.02); break;
      case 'full': Sfx.play('sumoFull', e.id); rumble(e.id, 0, 0.25, 50); break;
      case 'boing':
        if (e.ch > 0) { Sfx.play('sumoBoingBig', e.id); rumble(e.id, 0.3 * e.ch, 0.2, 80); } else Sfx.play('boing', e.id);
        b.puffN = 3; b.puffT = 0;
        if (!e.air) { b.sqX = 1; b.sqY = 0; b.sqBot = false; b.sqv -= 2 + 2.5 * e.ch; }
        if (e.ch >= 1) sumoVfx('ring', b.x, b.y, 0.22, { r0: b.r, r1: b.r + 22, col: C.gold });
        break;
      case 'jump':
        Sfx.play('jump', e.id); puff(e.x, e.y, 3, '#fff');
        b.sqX = b.nx; b.sqY = b.ny; b.sqBot = true; b.sqv = Math.min(b.sqv, 0) - 3.6;
        break;
      case 'hop':
        Sfx.play('sumoHop', e.id); puff(e.x, e.y, 3, '#fff');
        sumoVfx('ring', b.x, b.y, 0.15, { r0: b.r, r1: b.r + 10, col: '#fff' });
        b.sqX = 0; b.sqY = -1; b.sqBot = false; b.sqv = Math.min(b.sqv, 0) - 3;
        break;
      case 'land': Sfx.play('land', e.id); if (e.v > 500) FX.dust(e.x, e.y, 0, 5, 'rgba(255,244,214,0.7)'); break;
      case 'slam':
        Sfx.play('sumoSlam'); FX.dust(e.x, e.y, 0, 8, 'rgba(240,214,160,0.8)'); FX.hit(e.x, e.y, { k: 0.7, dir: 1.57 }); sumoShake(0.15);
        sumoVfx('shock', e.x, e.y, 0.32);
        rumble(e.id, 0.5, 0.3, 120);
        if (e.hitO) { rumble(e.oid, 0.7, 0.5, 150); const o = st.b[e.oid]; o.sqX = 0; o.sqY = -1; o.sqBot = false; o.sqv -= 3; }
        break;
      case 'bale': Sfx.play('bonk'); puff(e.x, e.y - 4, 3, C.rope); break;
      case 'save': {
        const col = e.gold ? C.gold : '#ff5f6d';
        Sfx.play(st.place === 'sky' ? 'sumoPoof' : 'splash'); Sfx.play('sumoSave', e.id); sumoSplash(e.x0, e.y, 1.2); st.cheerT = 1.2; if (!e.free) rumble(e.id, 0.4, 0.4, 150);
        burst(e.x0, e.y, '#fff', 8); sumoDrops(e.x0, e.y, 12, 420);
        if (Math.abs(e.x - e.x0) > 20) sumoDrops(e.x, e.y, 6, 300);
        sumoVfx('ripple', e.x0, e.y + 3, 0.8);
        if (!e.free) { burst(e.x0, e.y, col, 8); sumoVfx('pop', e.x0, e.y - 34, 0.7, { col: e.gold ? C.gold : '#fff' }); sumoVfx('popring', e.x0, e.y - 4, 0.3, { col, r: b.r + 4 }); }
        if (e.oops) { Sfx.play('sumoOops', e.id); sumoVfx('pop', e.x0, e.y - 34, 0.9, { col: SUMO_DROP, txt: 'Oops!' }); }   // a free bubble: the floatie stays on
        b.popT = 0; b.sqX = 0; b.sqY = -1; b.sqBot = false; b.sqv = -4.5;
        break;
      }
      case 'touch': if (b) { puff(b.x, b.y + b.r, 3, '#e8f8ff'); } break;
      case 'splash':
        Sfx.play(st.place === 'sky' ? 'sumoPoof' : 'splash'); Sfx.play('sumoBlub', e.id); sumoShake(0.3); sumoSplash(e.x, e.y, 2.2); FX.word(st.place === 'sky' ? 'POOF!' : 'SPLASH!', e.x, e.y - 60, '#fff1c9', 32); Cam.kick(0, 10); st.cheerT = 3; G.slow = 0.5; st.slowT = 0.5;
        sumoDrops(e.x, e.y, 20, 520); sumoVfx('ripple', e.x, e.y + 3, 1.0); sumoVfx('ripple', e.x, e.y + 3, 0.7, { s: 0.6 });
        if (st.live) rumble(e.id, 0.8, 0.6, 250);
        break;
      case 'squeeze': Sfx.play('sumoSqueeze'); HUD.say(st.place === 'sea' ? 'The hat is coming apart!' : 'The mat is shrinking!', 2.4); break;
      case 'toyIn': Sfx.play('sumoToyIn'); break;
      case 'toy': { const q = SUMO_TOYS[e.toy]; Sfx.play('sumoToy', e.id); FX.word(q[0], b.x, b.y - 44, q[1], 22); FX.ring(b.x, b.y, 50, q[1], 5); FX.sparks(b.x, b.y, 12, q[1]); b.sqv -= 3; rumble(e.id, 0.2, 0.4, 100); break; }
      case 'glove': Sfx.play('sumoGlove', e.id); break;
      case 'punched': FX.hit(e.x, e.y, { k: 1.4, dir: e.dir > 0 ? 0 : 3.14 }); FX.word('POW!', e.x, e.y - 44, '#ff9a8a', 30); Sfx.play('sumoBig'); st.cheerT = 1; rumble(e.vic, 0.8, 0.6, 200); break;
      case 'jetWarn': Sfx.play('sumoBubble'); break;
      case 'jet': Sfx.play('sumoJet'); fxShake(0.12); break;
      case 'slapWarn': Sfx.play('sumoOcto'); break;
      case 'slap': Sfx.play('sumoSlam'); FX.hit(e.x, e.y, { k: 1.3, dir: 1.57 }); FX.splash(e.x, e.y, 1.6, '#ffd0c0'); FX.word('SLAP!', e.x, e.y - 60, '#ffb0c0', 30); st.cheerT = 1; for (const k of e.hits) rumble(k, 0.8, 0.6, 200); break;
      case 'bear': Sfx.play('splash'); sumoSplash(e.x, st.waterY, 2.4); FX.word('CANNONBALL!', e.x, st.waterY - 90, '#fff1c9', 24); fxShake(0.15); st.cheerT = 1.4; break;
      case 'beach': burst(e.x, e.y, '#fff', 5); Sfx.play('sumoBeach'); break;
      case 'beachPop': Sfx.play('sumoBeach'); puff(e.x, e.y + 20, 4, '#fff'); break;
      case 'beachIn': Sfx.play('sumoBeachIn'); break;
      case 'beachSplash': sumoDrops(e.x, e.y, 10, 380); sumoVfx('ripple', e.x, e.y + 3, 0.7); Sfx.play('splash'); break;
    }
  }
  st.fx = [];
}
// looks only, every tick in every phase: squash springs, blinks, dash puffs, bubbles, crumbs, effect timers
function sumoLooks(dt) {
  const st = G.mst; if (!st.b) return;
  st.sndBump -= dt;
  for (const b of st.b) {
    b.sqv += (-420 * b.sq - 14 * b.sqv) * dt; b.sq = clamp(b.sq + b.sqv * dt, -0.32, 0.36);
    b.sndLand -= dt; b.sndBale -= dt; b.popT += dt; b.hopT += dt; if (b.fullT >= 0) b.fullT += dt;
    b.look = approach(b.look, clamp(b.vx / 200, -1, 1) * 3 + b.face * 1.5, dt * 30);
    b.blinkT -= dt; b.blink -= dt;
    if (b.blinkT <= 0) { b.blink = 0.12; b.blinkT = 1.8 + Math.random() * 3; }
    if (b.cheer > 0) b.cheer = Math.min(1, b.cheer + dt);
    b.teeter -= dt; b.skidT -= dt; b.huffT -= dt;
    if (b.gripFx) { b.gripFx = false; if (b.skidT <= 0 && !b.out) { b.skidT = 0.08; puff(b.x + Math.sign(b.vx) * b.r * 0.5, b.y + b.r, 1, SUMO_CLAY_HI); } }   // the grip digs in
    if (b.tapRun >= 2 && b.cool > 0.15 && !b.out && b.huffT <= 0) { b.huffT = 0.25; puff(b.x + b.face * b.r * 0.7, b.y + 2, 1, '#fff'); }   // tired from tapping: huff
    if (b.puffN > 0) { b.puffT -= dt; if (b.puffT <= 0) { b.puffT = 0.04; b.puffN--; puff(b.x - Math.sign(b.vx || b.face) * b.r, b.y + b.r * 0.4, 1, '#fff'); } }
    if (b.out && st.place !== 'sky') { b.bubT -= dt; if (b.bubT <= 0) { b.bubT = 0.4; G.particles.push({ x: b.x + (Math.random() - 0.5) * b.r, y: st.waterY + 2, vx: (Math.random() - 0.5) * 20, vy: -40 - Math.random() * 30, life: 0.6, max: 0.6, col: 'rgba(230,246,255,0.9)', size: 2.5 + Math.random() * 2.5, grav: -20, kind: 'dot' }); } }
  }
  if (st.beach) { const bb = st.beach; bb.sqv = (bb.sqv || 0) + (-300 * (bb.sq || 0) - 12 * (bb.sqv || 0)) * dt; bb.sq = clamp((bb.sq || 0) + bb.sqv * dt, -0.25, 0.3); }
  if (st.shrink && G.match.phase === 'live') {
    st.crumbT -= dt;
    if (st.crumbT <= 0) { st.crumbT = 0.15; for (const s of [-1, 1]) { const [x, y] = sumoRim(s); FX.shards(x, y + 6, 2, POOL_CRUMB[st.place], 120); } }
  }
  for (const e of st.vfx) e.t += dt;
  st.vfx = st.vfx.filter(e => e.t < e.d);
}


/* ---------- the pools at work ---------- */
const POOL_CRUMB = { garden: ['#ff5f6d', '#fff6e6'], park: ['#3fb6ff', '#ffd34a'], sky: ['#c8894e', '#ff9a7a'], night: ['#8fe08a', '#3fa06a'], sea: ['#f6d88a', '#c98a3c'] };
function sumoSplash(x, y, k) { const st = G.mst; if (st.place === 'sky') { FX.smoke(x, y, Math.round(12 * k), 'rgba(255,255,255,0.95)', 16); FX.ring(x, y, 50 * k, '#ffffff', 6); return; } const col = { garden: '#c8f4ff', park: '#d4fff6', night: '#a8dcff', sea: '#ffd0b8' }[st.place]; FX.splash(x, y, k, col); FX.splash(x, y, k * 0.6, '#ffffff'); FX.ring(x, y, 44 * k, '#ffffff', 5); FX.bubbles(x, y + 16, Math.round(5 * k)); }
const sumoBy = (st, b, what) => { st.by[b.id] = [what, G.time]; };
function sumoShove(st, b, vx, vy, dz, what) { const o = b.heavy ? 0.45 : 1; b.vx += vx * o; b.vy = Math.min(b.vy, vy * o); b.onMat = false; if (!b.heavy) b.dizzy = Math.max(b.dizzy, dz); b.pushT = 0; b.carryT = 0; b.charging = false; b.charge = 0; b.holdT = 0; if (what) sumoBy(st, b, what); }
// what the pool does this tick: how far the mat tips, the jets, the octopus' arm, the diving bear
function sumoWorld(dt, live) {
  const st = G.mst, P = st.P, g = st.geo, m = G.match, t = m.roundT; let want = 0;
  if (P.weigh) { let w = 0; for (const b of st.b) if (!b.out && !b.rescue && Math.abs(b.y - sumoSurfY(b.x)) < 60 && Math.abs(b.x - g.cx) < st.hw + 10) w += sumoMass(b) * (b.x - g.cx) / P.hw; want += clamp(w * P.weigh, -P.tipMax, P.tipMax); if (live) for (const b of st.b) if (Math.abs(st.tip) > 0.08 && st.tip * (b.x - g.cx) > 0) sumoBy(st, b, 'tip'); }
  if (P.jets) {
    const j = st.jet; if (!live) j.t = Math.min(j.t, 0); else j.t += dt;
    if (j.t > 0 && !j.warn) { j.warn = true; st.fx.push({ kind: 'jetWarn' }); }
    if (j.t > P.jetWarn && !j.on) { j.on = true; st.fx.push({ kind: 'jet' }); for (const b of st.b) if (b.onMat && (b.x - g.cx) * j.side > 40) { b.vy -= 190; b.onMat = false; } }
    if (j.on && j.t < P.jetWarn + P.jetT) { want += -j.side * P.jetTip; for (const b of st.b) { if ((b.x - g.cx) * j.side < 0 && live) sumoBy(st, b, 'jet'); if (!b.out && Math.abs(b.x - g.cx - j.side * 232) < 44 && b.y > sumoRim(j.side)[1] + 12) b.vy = approach(b.vy, -640, 5200 * dt); } }   // the water throws a falling ball back up
    if (j.t > P.jetWarn + P.jetT) { j.on = j.warn = false; j.side = t > 16 && MODES.sumo.rand() < 0.3 ? j.side : -j.side; j.t = -Math.max(0.5, P.jetEvery - P.jetWarn - P.jetT - t * 0.07); }
  }
  if (P.octo) {
    const o = st.slap; if (live) o.t += dt; else if (o.t < P.slapWarn) o.t = Math.min(o.t, 0);
    if (o.t > 0 && o.t < P.slapWarn - 0.42) { if (!o.warn) { o.warn = true; const on = st.b.filter(b => !b.out && !b.rescue), q = on[Math.floor(MODES.sumo.rand() * on.length)] || st.b[0]; o.who = q.id; o.x = o.x0 = q.x; o.side = q.x < g.cx ? -1 : 1; st.fx.push({ kind: 'slapWarn' }); } o.x += (clamp(st.b[o.who].x, g.cx - st.hw + 20, g.cx + st.hw - 20) - o.x) * Math.min(1, 7 * dt); }
    if (o.t > P.slapWarn && !o.done) {
      o.done = true; const hits = []; st.tipV += o.x > g.cx ? 1.5 : -1.5;
      for (const b of st.b) { const d = b.x - o.x; if (b.out || b.rescue || Math.abs(d) > P.slapR + b.r * 0.5 || b.y < sumoSurfY(b.x) - 90) continue; const s = Math.sign(d) || (b.x < g.cx ? -1 : 1); sumoShove(st, b, s * 330, -430, 0.3, 'slap'); hits.push(b.id); }
      st.fx.push({ kind: 'slap', x: o.x, y: sumoSurfY(clamp(o.x, g.cx - st.hw, g.cx + st.hw)), hits });
    }
    if (o.t > P.slapWarn + 0.9) { o.done = o.warn = false; o.t = -Math.max(0.7, P.slapEvery - P.slapWarn - 0.9 - t * 0.06); }
  }
  if (st.place === 'garden') { const q = st.bear; if (live && q.jump < 0 && t > q.next) { q.jump = 0; } if (q.jump >= 0) { q.jump += dt; if (q.jump > 1.24 && !q.in) { q.in = true; st.fx.push({ kind: 'bear', x: g.cx + 505 }); st.wave = 0.001; } if (q.jump > 5) { q.jump = -1; q.in = false; q.next = t + 9; } } }
  if (st.wave > 0) { st.wave += dt; if (st.wave > 0.5) want += Math.sin((st.wave - 0.5) * 3.6) * 0.2 * Math.max(0, 1 - (st.wave - 0.5) / 2.8); if (st.wave > 3.3) st.wave = 0; }
  st.tipV += ((clamp(want, -P.tipMax, P.tipMax) - st.tip) * P.tipW * P.tipW - 2 * P.tipD * P.tipW * st.tipV) * dt; st.tip = clamp(st.tip + st.tipV * dt, -P.tipMax * 1.15, P.tipMax * 1.15);
  st.bob = st.place === 'sky' ? Math.sin(G.clock * 0.9) * 4 : st.place === 'sea' ? Math.sin(G.clock * 1.5) * 3 : 0;
  // the glove on its spring
  const f = st.punch; if (f) {
    const b = st.b[f.id], o = st.b[1 - f.id], T1 = 0.13; f.t += dt; f.len = f.t < T1 ? P.gloveReach * f.t / T1 : Math.max(0, P.gloveReach * (1 - (f.t - T1 - 0.1) / 0.28)); f.x = b.x + f.dir * (b.r + Math.min(f.len, P.gloveReach)); f.y = b.y - 2; if (b.out || f.len <= 0) st.punch = null;
    else if (!f.hit && f.t < T1 + 0.1 && !o.out && !o.rescue && o.ghost <= 0 && (o.x - b.x) * f.dir > 0 && Math.abs(o.x - b.x) < b.r + f.len + o.r + 12 && Math.abs(o.y - f.y) < o.r + 26) { f.hit = true; f.len = Math.max(20, Math.abs(o.x - b.x) - b.r - o.r); f.t = T1 + 0.1; sumoShove(st, o, f.dir * P.gloveV, -190, 0.35); o.lastHitBy = b.id; o.lastHitT = 0; o.lastHitKind = 'glove'; if (live) st.stat.bumps[b.id]++; st.fx.push({ kind: 'punched', x: o.x - f.dir * o.r, y: o.y, dir: f.dir, vic: o.id }); }
  }
}
// toys float down on little umbrellas
function sumoToys(dt) {
  const st = G.mst, P = st.P, g = st.geo; let q = st.toy;
  if (!q) { st.toyT -= dt; if (st.toyT > 0 || G.match.roundT > P.squeezeAt + 14) return; const kinds = ['giant', 'glove', 'ring'].filter(k => k !== st.lastToy), k = kinds[Math.floor(MODES.sumo.rand() * kinds.length)]; st.lastToy = k; const span = Math.max(20, st.hw - 90); q = st.toy = { kind: k, x: g.cx + (MODES.sumo.rand() * 2 - 1) * span, y: g.top - 300, t: 0, land: 0 }; st.fx.push({ kind: 'toyIn' }); }
  q.t += dt; const fy = sumoSurfY(q.x) - 20; if (q.y < fy - 1) q.y = Math.min(fy, q.y + 105 * dt); else { q.y = fy; q.land += dt; if (q.land > P.toyStay || Math.abs(q.x - g.cx) > st.hw - 14) { puff(q.x, q.y, 6, '#ffffff'); st.toy = null; st.toyT = P.toyGap * 0.5; return; } }
  for (const b of st.b) if (!b.out && !b.rescue && Math.hypot(b.x - q.x, b.y - q.y) < b.r + 19) { if (q.kind === 'giant') { b.giant = P.giantT; b.vy -= 120; } else if (q.kind === 'glove') { b.glove = P.gloveT; b.cool = Math.min(b.cool, 0.1); } else b.floats++; st.stat.toys[b.id]++; st.fx.push({ kind: 'toy', id: b.id, toy: q.kind }); st.toy = null; st.toyT = P.toyGap; return; }
}

/* ---------------------------------------------------------------- drawing ---- */
const SUMOart = {
  ball(c, id, heavy) { // radius 30
    const a = id ? { hi: '#a9ccff', mid: '#4f86e8', lo: '#2c4fa8', edge: '#182a66' } : { hi: '#ffc2a0', mid: '#ff6b43', lo: '#c63a24', edge: '#701a17' }; c.fillStyle = a.edge; circleOn(c, 0, 0, 31.5); c.fill();
    const g = c.createRadialGradient(10, -13, 3, 0, 0, 31); g.addColorStop(0, heavy ? a.mid : a.hi); g.addColorStop(0.42, heavy ? a.lo : a.mid); g.addColorStop(1, heavy ? a.edge : a.lo); c.fillStyle = g; circleOn(c, 0, 0, 29.4); c.fill();
    c.strokeStyle = 'rgba(255,255,255,0.35)'; c.lineWidth = 2; c.beginPath(); c.arc(0, 0, 27, 0.5, 2.4); c.stroke(); c.fillStyle = 'rgba(255,255,255,0.75)'; c.beginPath(); c.ellipse(13, -18, 7, 3.8, 0.75, 0, 6.3); c.fill(); circleOn(c, 21, -9, 2); c.fill();
  },
  seams(c, id) { c.strokeStyle = id ? 'rgba(20,38,104,0.42)' : 'rgba(112,26,23,0.4)'; c.lineWidth = 2; for (let i = 0; i < 3; i++) { c.rotate(1.047); c.beginPath(); c.moveTo(-28, 0); c.quadraticCurveTo(0, 9, 28, 0); c.stroke(); } },
  belt(c, id) { const m = id ? ['#ffd34a', '#b8741a', '#fff2b0'] : ['#3fbf8a', '#1b6a55', '#c4ffdc']; c.save(); circleOn(c, 0, 0, 30.6); c.clip(); for (const [y, h, col] of [[10, 13.5, m[1]], [11.4, 10.4, m[0]], [12.2, 2, m[2]]]) { c.fillStyle = col; c.beginPath(); c.moveTo(-32, y); c.quadraticCurveTo(0, y + 7, 32, y); c.lineTo(32, y + h); c.quadraticCurveTo(0, y + h + 7, -32, y + h); c.fill(); } c.restore(); c.fillStyle = m[1]; rrOn(c, -7.6, 13, 15.2, 17, 4); c.fill(); c.fillStyle = m[0]; rrOn(c, -6, 14.4, 12, 14, 3); c.fill(); c.fillStyle = m[2]; circleOn(c, 0, 20, 2.6); c.fill(); },
  top(c, id) { // what grows out of the head: a sprout or two ears, and a little top knot
    if (id) for (const s of [-1, 1]) { c.fillStyle = '#182a66'; circleOn(c, s * 19, -24, 10.6); c.fill(); c.fillStyle = '#4f86e8'; circleOn(c, s * 19, -24, 8.8); c.fill(); c.fillStyle = '#ffb0c4'; circleOn(c, s * 19, -23, 4.6); c.fill(); }
    else { c.strokeStyle = '#1f5a3a'; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); c.moveTo(-10, -26); c.quadraticCurveTo(-12, -36, -15, -40); c.stroke(); c.strokeStyle = '#5cc27f'; c.lineWidth = 2.6; c.stroke(); for (const [r, w] of [[-0.6, 11], [2.5, 9]]) { c.save(); c.translate(-15, -40); c.rotate(r); c.fillStyle = '#1f5a3a'; c.beginPath(); c.ellipse(w * 0.8, 0, w, 5.8, 0, 0, 6.3); c.fill(); c.fillStyle = '#6fdc8a'; c.beginPath(); c.ellipse(w * 0.8, -0.5, w - 1.6, 4.2, 0, 0, 6.3); c.fill(); c.restore(); } }
    c.fillStyle = '#1f1826'; c.beginPath(); c.ellipse(0, -30, 13, 6, 0, 0, 6.3); c.fill(); c.beginPath(); c.ellipse(1, -37, 7, 5.4, 0.2, 0, 6.3); c.fill(); c.fillStyle = '#6a5a7a'; c.beginPath(); c.ellipse(4, -39, 2.8, 1.4, 0.4, 0, 6.3); c.fill(); c.fillStyle = '#ffffff'; rrOn(c, -4, -34.4, 8, 3, 1.4); c.fill();
  },
  toy(c, kind) {
    if (kind === 'giant') { c.fillStyle = '#8a4a12'; c.beginPath(); c.ellipse(0, 4, 19, 11, 0, 0, 6.3); c.fill(); c.fillStyle = '#f0a83c'; c.beginPath(); c.ellipse(0, 3, 17, 9.4, 0, 0, 6.3); c.fill(); for (const [x, y, r] of [[-8, -4, 9], [8, -4, 9], [0, -10, 9.6]]) { c.fillStyle = '#8c8a9a'; circleOn(c, x, y, r + 1.4); c.fill(); c.fillStyle = '#ffffff'; circleOn(c, x, y, r); c.fill(); c.fillStyle = '#3a3348'; rrOn(c, x - 3.6, y + 1, 7.2, 5, 1.4); c.fill(); } }   // rice balls: eat up and grow
    else if (kind === 'glove') SUMOart.glove(c, 0.8); else { POOL.ring(c, '#ffc53d', false, 15); POOL.ring(c, '#ffc53d', true, 15); c.fillStyle = '#96601a'; circleOn(c, 12, -9, 8.4); c.fill(); c.fillStyle = '#ffd53f'; circleOn(c, 12, -9, 7); c.fill(); c.fillStyle = '#f08a2c'; c.beginPath(); c.ellipse(19.6, -7.4, 4.6, 2.4, 0.1, 0, 6.3); c.fill(); c.fillStyle = '#2a1f33'; circleOn(c, 14, -11, 1.6); c.fill(); }
  },
  glove(c, s = 1) { c.save(); c.scale(s, s); c.fillStyle = '#6b1420'; rrOn(c, -21, -9, 14, 19, 4); c.fill(); c.fillStyle = '#fff3dc'; rrOn(c, -19.6, -7.6, 11, 16, 3); c.fill(); c.fillStyle = '#6b1420'; c.beginPath(); c.moveTo(-10, -13); c.bezierCurveTo(4, -22, 25, -15, 23, 1); c.bezierCurveTo(23, 15, 6, 18, -10, 13); c.fill(); const g = c.createRadialGradient(9, -8, 2, 6, 0, 19); g.addColorStop(0, '#ff9a8a'); g.addColorStop(0.5, '#e8443a'); g.addColorStop(1, '#a8242c'); c.fillStyle = g; c.beginPath(); c.moveTo(-9, -11); c.bezierCurveTo(4, -20, 23, -13, 21, 1); c.bezierCurveTo(21, 13, 6, 16, -9, 11); c.fill(); c.fillStyle = '#6b1420'; c.beginPath(); c.ellipse(1, -13, 9, 5.6, -0.3, 0, 6.3); c.fill(); c.fillStyle = '#ff6f61'; c.beginPath(); c.ellipse(1, -13.4, 7.4, 4.2, -0.3, 0, 6.3); c.fill(); c.fillStyle = 'rgba(255,255,255,0.6)'; c.beginPath(); c.ellipse(12, -8, 5, 2.4, 0.5, 0, 6.3); c.fill(); c.restore(); },
  umbrella(c) { c.strokeStyle = '#4a3a44'; c.lineWidth = 1.8; c.beginPath(); c.moveTo(0, -8); c.lineTo(0, -58); c.stroke(); const cs = ['#ff7a5a', '#fff3dc', '#3fb6a8', '#fff3dc', '#ffc53d', '#fff3dc']; for (let i = 0; i < 6; i++) { const a = -30 + i * 10, b = a + 10; c.fillStyle = cs[i]; c.beginPath(); c.moveTo(0, -66); c.quadraticCurveTo(a * 0.9, -62, a, -44); c.quadraticCurveTo((a + b) / 2, -48, b, -44); c.quadraticCurveTo(b * 0.9, -62, 0, -66); c.fill(); } c.fillStyle = 'rgba(255,255,255,0.4)'; c.beginPath(); c.ellipse(9, -59, 8, 2.4, 0.4, 0, 6.3); c.fill(); },
  tube(c, a, b, w) { const g = c.createLinearGradient(0, -12, 0, 13); g.addColorStop(0, '#ffffff'); g.addColorStop(0.3, a); g.addColorStop(1, Brush.dark(a, 0.4)); c.fillStyle = Brush.dark(a, 0.55); rrOn(c, -w - 1.6, -13.6, w * 2 + 3.2, 27.2, 13.6); c.fill(); c.fillStyle = g; rrOn(c, -w, -12, w * 2, 24, 12); c.fill(); c.save(); rrOn(c, -w, -12, w * 2, 24, 12); c.clip(); c.fillStyle = b; for (let x = -w + 16; x < w; x += 44) { c.beginPath(); c.moveTo(x, -13); c.lineTo(x + 18, -13); c.lineTo(x + 14, 13); c.lineTo(x - 4, 13); c.fill(); } c.fillStyle = 'rgba(255,255,255,0.4)'; c.fillRect(-w, -8, w * 2, 3); c.fillStyle = 'rgba(40,10,60,0.25)'; c.fillRect(-w, 6, w * 2, 8); c.restore(); },
  // the octopus: a big soft head under its hat. (0, 0) = the pivot
  octo(c) { const g = c.createRadialGradient(40, -40, 20, 0, 40, 260); g.addColorStop(0, '#ffb0a0'); g.addColorStop(0.35, '#f0687a'); g.addColorStop(0.75, '#b83a72'); g.addColorStop(1, '#6a2560'); const head = d => { c.beginPath(); c.moveTo(-150 - d, -52); c.bezierCurveTo(-190 - d, 40, -190 - d, 120, -120 - d, 190); c.lineTo(120 + d, 190); c.bezierCurveTo(190 + d, 120, 190 + d, 40, 150 + d, -52); c.fill(); }; c.fillStyle = '#4a1748'; head(3); c.fillStyle = g; head(0); c.fillStyle = 'rgba(255,214,190,0.35)'; for (const [x, y, r] of [[-120, 10, 12], [-138, 50, 8], [-100, 44, 6], [120, 6, 13], [140, 48, 8], [104, 50, 7], [0, 96, 9], [-30, 112, 6], [36, 118, 7]]) { circleOn(c, x, y, r); c.fill(); } c.fillStyle = 'rgba(80,16,70,0.35)'; c.beginPath(); c.ellipse(0, -50, 160, 30, 0, 0, 6.3); c.fill(); },
};
function sumoArm(pts, w) { // a tentacle through pts, thick at its foot, suckers along the inside
  const n = 26, P = u => { const v = 1 - u; return [v * v * v * pts[0][0] + 3 * v * v * u * pts[1][0] + 3 * v * u * u * pts[2][0] + u * u * u * pts[3][0], v * v * v * pts[0][1] + 3 * v * v * u * pts[1][1] + 3 * v * u * u * pts[2][1] + u * u * u * pts[3][1]]; };
  const L = [], R = [], S = []; for (let i = 0; i <= n; i++) { const u = i / n, a = P(u), b = P(Math.min(1, u + 0.02)), c = P(Math.max(0, u - 0.02)), dx = b[0] - c[0], dy = b[1] - c[1], l = Math.hypot(dx, dy) || 1, r = w * (1 - u * 0.68); L.push([a[0] - dy / l * r, a[1] + dx / l * r]); R.push([a[0] + dy / l * r, a[1] - dx / l * r]); if (i % 2 && i > 3) S.push([a[0] - dy / l * r * 0.5 * pts[4], a[1] + dx / l * r * 0.5 * pts[4], r * 0.34]); }
  const e = P(1), rr0 = w * 0.32, path = () => { ctx.beginPath(); L.forEach((q, i) => (i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]))); for (const q of R.slice().reverse()) ctx.lineTo(q[0], q[1]); ctx.closePath(); };
  ctx.lineJoin = 'round'; path(); ctx.strokeStyle = '#4a1748'; ctx.lineWidth = 6; ctx.stroke(); circle(e[0], e[1], rr0 + 3); ctx.fillStyle = '#4a1748'; ctx.fill(); ctx.fillStyle = '#e25a78'; path(); ctx.fill(); circle(e[0], e[1], rr0); ctx.fill();
  ctx.strokeStyle = 'rgba(255,206,180,0.65)'; ctx.lineWidth = 4; ctx.beginPath(); (pts[4] > 0 ? R : L).forEach((q, i) => { const a = P(i / n), x = q[0] + (a[0] - q[0]) * 0.34, y = q[1] + (a[1] - q[1]) * 0.34; if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y); }); ctx.stroke(); for (const [x, y, r] of S) { ctx.fillStyle = '#8a2a5e'; circle(x, y, r + 1.4); ctx.fill(); ctx.fillStyle = '#ffd0c4'; circle(x, y, r); ctx.fill(); ctx.fillStyle = '#c8607a'; circle(x, y, r * 0.4); ctx.fill(); }
}
function sumoColumn(x, y0, y1, w, k) { // a column of rushing water from the nozzle (y1) up to y0
  const t = reduceMotion ? 0 : G.clock; ctx.save(); ctx.globalAlpha = Math.min(1, k * 1.4); const edge = s => { for (let i = 0; i <= 14; i++) { const u = i / 14, yy = s > 0 ? y1 + (y0 - y1) * u : y0 + (y1 - y0) * u, v = s > 0 ? u : 1 - u; ctx.lineTo(x + s * w * (0.62 + 0.38 * v) + Math.sin(yy * 0.12 + t * 26) * 2.4, yy); } }; const g = ctx.createLinearGradient(x - w, 0, x + w, 0); g.addColorStop(0, '#5fd8ee'); g.addColorStop(0.5, '#f0ffff'); g.addColorStop(1, '#4fc0e6'); ctx.fillStyle = 'rgba(16,90,130,0.5)'; ctx.beginPath(); w += 3; edge(1); edge(-1); ctx.fill(); w -= 3; ctx.fillStyle = g; ctx.beginPath(); edge(1); edge(-1); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.8)'; for (let i = 0; i < 16; i++) { const h = hash(i, 3), xx = x + ((h % 100) / 50 - 1) * w * 0.8, l = 14 + h % 26, yy = y1 - ((t * (420 + h % 200) + h % 400) % Math.max(20, y1 - y0)); ctx.fillRect(xx, Math.max(y0, yy - l), 2.4, l); } for (let i = 0; i < 9; i++) { ctx.fillStyle = i & 1 ? '#ffffff' : '#c8f6ff'; circle(x + (i - 4) * w * 0.34 + Math.sin(t * 13 + i * 2) * 4, y0 + 4 + Math.abs(i - 4) * 2 + Math.sin(t * 17 + i) * 3, 8 + (i % 3) * 2); ctx.fill(); } ctx.restore();
}
function sumoStand(st) { // what carries the mat
  const g = st.geo, X = g.cx, wy = st.waterY, pvY = g.top + SUMO.pivot + st.bob, t = G.clock, place = st.place, by = g.top + POOL.cap(Math.min(278, st.P.hw), g.R) + 38;
  if (place === 'garden') { const cs = [['#3fb6ff', '#ffffff'], ['#ffd34a', '#ffffff'], ['#ff8fb0', '#ffffff']]; for (let i = 2; i >= 0; i--) { const w = 118 - i * 13, y = wy + 6 - i * 23, lean = st.tip * (i + 1) * 24; ctx.save(); ctx.translate(X + lean, y); ctx.rotate(st.tip * (i + 1) * 0.3); blitSprite(artSprite('sumotube' + i, 260, 40, 130, 20, c => SUMOart.tube(c, cs[i][0], cs[i][1], w), 1.8), 0, 0); ctx.restore(); } }
  else if (place === 'park') { sumoColumn(X, pvY - 22, wy + 54, 46, 1); }
  else if (place === 'sky') {
    for (const s of [-1, 1]) { const [rx, ry] = sumoRim(s), bx = X + s * 372 + Math.sin(t * 0.7 + s) * 7, bob = Math.sin(t * 0.9 + s) * 7 - s * st.tip * 150; const y0 = g.top - 120 + bob; ctx.strokeStyle = '#6b4238'; ctx.lineWidth = 4.6; ctx.beginPath(); ctx.moveTo(rx, ry); ctx.quadraticCurveTo((rx + bx) / 2, ry - 40, bx - s * 24, y0 + 78); ctx.stroke(); ctx.strokeStyle = '#e8bd86'; ctx.lineWidth = 2.6; ctx.stroke();
      ctx.save(); ctx.translate(bx, y0); ctx.scale(1.7, 1.7); yardBalloon(s < 0 ? '#ff6b43' : '#4f86e8', '#fff3dc'); ctx.restore();
      ctx.save(); ctx.translate(bx + s * 2, y0 + 91); ctx.scale(s < 0 ? 0.56 : -0.56, 0.56); YARD.critter(ctx, s < 0 ? 'fox' : 'cat', { scarf: s < 0 ? '#ff7a3c' : '#4f86e8', mood: st.cheerT > 0 ? 'joy' : 'happy', arms: st.cheerT > 0 ? [[-19, -33], [21, -33]] : [[-13, -8], [13, -7]] }); ctx.restore(); blitSprite(artSprite('sumobask', 60, 40, 30, 4, c => { c.fillStyle = '#4a2a1c'; rrOn(c, -23, -2, 46, 32, 7); c.fill(); c.fillStyle = '#c98b4e'; rrOn(c, -21, 0, 42, 28, 6); c.fill(); for (let r = 0; r < 5; r++) for (let i = 0; i < 6; i++) { c.fillStyle = (i + r) & 1 ? '#a86a36' : '#e0ab6a'; rrOn(c, -20 + i * 7, 3 + r * 5, 6, 4, 1.4); c.fill(); } c.fillStyle = '#ffe2b0'; rrOn(c, -23, -3, 46, 5, 2.4); c.fill(); }, 1.8), bx + s * 2, y0 + 78); } }
  else if (place === 'night') { ctx.lineCap = 'round'; for (const [w, col] of [[36, '#0f3438'], [30, '#2a7a5a'], [9, '#7fd08a']]) { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(X + (w < 10 ? 7 : 0) - st.tip * 40, pvY - 6); ctx.bezierCurveTo(X + 30, pvY + 60, X - 40, wy + 40, X + 12, wy + 290); ctx.stroke(); } }
  else { // the octopus peeks out from under its hat; the eyes follow the nearer ball
    const near = st.b.slice().sort((a, b) => Math.abs(a.x - X) - Math.abs(b.x - X))[0], o = st.slap, up = o.t > 0 && o.t < st.P.slapWarn + 0.2; ctx.save(); ctx.translate(X, pvY); ctx.rotate(st.tip * 0.5); blitSprite(artSprite('sumoocto', 420, 270, 210, 70, SUMOart.octo, 1.6), 0, 0);
    for (const s of [-1, 1]) { const ex = s * 62, ey = 22; ctx.fillStyle = '#4a1748'; ctx.beginPath(); ctx.ellipse(ex, ey, 33, 35, 0, 0, 6.3); ctx.fill(); ctx.fillStyle = '#fffaf0'; ctx.beginPath(); ctx.ellipse(ex, ey, 29.6, 31.6, 0, 0, 6.3); ctx.fill(); const dx = clamp((near.x - X - ex) / 20, -10, 10); ctx.fillStyle = '#ffb52e'; circle(ex + dx, ey - 7, 17); ctx.fill(); ctx.fillStyle = '#23122e'; ctx.beginPath(); ctx.ellipse(ex + dx, ey - 8, 12.6, 9, 0, 0, 6.3); ctx.fill(); ctx.fillStyle = '#fff'; circle(ex + dx + 5, ey - 14, 4.4); ctx.fill(); ctx.fillStyle = '#e25a78'; ctx.beginPath(); ctx.moveTo(ex - 36, ey - 38); ctx.lineTo(ex + 36, ey - 38); if (up) { ctx.lineTo(ex + 34 * (s > 0 ? 1 : 1), ey - (s > 0 ? 24 : 2)); ctx.lineTo(ex - 34, ey - (s > 0 ? 2 : 24)); } else { ctx.lineTo(ex + 32, ey - 20); ctx.quadraticCurveTo(ex, ey - 30, ex - 32, ey - 20); } ctx.fill(); ctx.strokeStyle = '#4a1748'; ctx.lineWidth = 4; ctx.beginPath(); if (up) { ctx.moveTo(ex - 34, ey - (s > 0 ? 2 : 24)); ctx.lineTo(ex + 34, ey - (s > 0 ? 24 : 2)); } else { ctx.moveTo(ex - 32, ey - 20); ctx.quadraticCurveTo(ex, ey - 30, ex + 32, ey - 20); } ctx.stroke(); }
    ctx.restore(); for (const s of [-1, 1]) { const w = Math.sin(t * 1.3 + s) * 16; sumoArm([[X + s * 250, wy + 90], [X + s * 270, wy - 10], [X + s * (330 + w), wy + 6], [X + s * (300 + w), wy - 44 - Math.abs(w)], -s], 22); } }
}
function sumoDrawMat(st) {
  const g = st.geo, X = g.cx, P = POOL.pic(st.place, 'mat', -10, 150), pv = SUMO.pivot; ctx.save(); ctx.translate(X, g.top + pv + st.bob); ctx.rotate(st.tip); ctx.translate(0, -pv);
  if (st.hw < st.P.hw - 0.5) { ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.setLineDash([6, 8]); ctx.lineWidth = 2; ctx.beginPath(); for (let x = -st.P.hw; x <= st.P.hw; x += 10) { if (Math.abs(x) < st.hw) { ctx.moveTo(st.hw, POOL.cap(st.hw, g.R)); continue; } ctx.lineTo(x, POOL.cap(x, g.R)); } ctx.stroke(); ctx.setLineDash([]); }
  ctx.save(); ctx.beginPath(); ctx.rect(-st.hw, -20, st.hw * 2, 180); ctx.clip(); ctx.drawImage(P, -340, -10, 680, 160); ctx.restore(); const ry = POOL.cap(st.hw, g.R);
  for (const s of [-1, 1]) { ctx.save(); ctx.translate(s * st.hw, ry); ctx.scale(s, 1); if (st.shrink) ctx.translate((Math.random() - 0.5) * 2, 0); blitSprite(artSprite('sumoend' + st.place, 56, 56, 28, 28, POOL.end[st.place], 1.8), 0, 0); ctx.restore(); if (st.place === 'night') { const [x, y] = sumoRim(s); Lumen.lamp(x, y - 6, 90, '#ffb0d0', 0.5); } } ctx.restore();
}
function sumoWater(st, top) { // the surface, and the pool cut open under it
  const wy = st.waterY, cs = POOL.water[st.place], V = Cam.view(), x0 = V.x - 10, x1 = V.x + V.w + 10, t = reduceMotion ? 0 : G.clock, wv = st.place === 'sea' ? 5 : st.wave > 0 ? 6 : 2, f = (x, k) => wy + Math.sin(x * 0.022 + t * 1.6 + k) * wv + Math.sin(x * 0.055 - t * 2.1 + k * 2) * wv * 0.5;
  if (st.place === 'sky') { if (top) return; ctx.drawImage(POOL.pic('sky', 'under', 0, 290), st.geo.cx - 900, wy, 1800, 290); return; }
  if (!top) { ctx.drawImage(POOL.pic(st.place, 'under', 0, 290), st.geo.cx - 900, wy, 1800, 290); ctx.fillStyle = cs[1]; ctx.beginPath(); ctx.moveTo(x0, wy + 14); for (let x = x0; x <= x1; x += 12) ctx.lineTo(x, f(x, 0) - 8); ctx.lineTo(x1, wy + 14); ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 2; ctx.beginPath(); for (let x = x0; x <= x1; x += 12) ctx.lineTo(x, f(x, 0) - 8); ctx.stroke();
    ctx.globalAlpha = 0.16; ctx.fillStyle = '#ffffff'; for (let i = 0; i < 9; i++) { const x = st.geo.cx - 620 + i * 150 + Math.sin(t * 0.4 + i) * 24; ctx.beginPath(); ctx.moveTo(x, wy + 8); ctx.lineTo(x + 40, wy + 8); ctx.lineTo(x - 40, wy + 280); ctx.lineTo(x - 110, wy + 280); ctx.fill(); } ctx.globalAlpha = 1; for (let i = 0; i < 9; i++) { const v = (i & 1 ? -1 : 1) * (16 + i * 4), x = st.geo.cx + (((i * 173 + t * v) % 1300) + 1300) % 1300 - 650, y = wy + 60 + (i * 47) % 150 + Math.sin(t + i) * 6, s = 0.7 + (i % 3) * 0.3, col = ['#ff9a4a', '#ffd34a', '#ff7a9a'][i % 3]; ctx.save(); ctx.translate(x, y); ctx.scale(v > 0 ? s : -s, s); ctx.globalAlpha = 0.8; ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(0, 0, 11, 6, 0, 0, 6.3); ctx.fill(); const w = Math.sin(t * 9 + i) * 3; ctx.beginPath(); ctx.moveTo(-9, 0); ctx.lineTo(-18, -6 + w); ctx.lineTo(-18, 6 + w); ctx.fill(); ctx.fillStyle = '#ffffff'; circle(6, -1.6, 1.9); ctx.fill(); ctx.fillStyle = '#20142c'; circle(6.6, -1.6, 1); ctx.fill(); ctx.restore(); } return; }
  const g = ctx.createLinearGradient(0, wy, 0, wy + 60); g.addColorStop(0, Brush.a(cs[0], 0.72)); g.addColorStop(0.35, Brush.a(cs[1], 0.46)); g.addColorStop(1, Brush.a(cs[2], 0.34)); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x0, wy + 290); for (let x = x0; x <= x1; x += 12) ctx.lineTo(x, f(x, 2) + 3); ctx.lineTo(x1, wy + 290); ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 2.4; ctx.beginPath(); for (let x = x0; x <= x1; x += 12) ctx.lineTo(x, f(x, 2) + 3); ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.7)'; for (let i = 0; i < 26; i++) { const x = st.geo.cx - 640 + ((i * 97 + t * 12) % 1280); if (x < x0 || x > x1) continue; ctx.beginPath(); ctx.ellipse(x, f(x, 2) + 9 + i % 4 * 5, 12 - i % 4 * 2, 1.5, 0, 0, 6.3); ctx.fill(); }
}
function sumoCrowd(st, front) {
  const X = st.geo.cx, wy = st.waterY, t = G.clock, joy = st.cheerT > 0; for (const [i, q] of POOL.floats(st.place).entries()) { const [x, y, kind, side, ring] = q; if (!!ring !== front) continue; const hop = joy ? Math.abs(Math.sin(t * 7 + i)) * (ring ? 5 : 11) : 0, b = ring ? Math.sin(t * 1.7 + i * 2) * 3 : 0, r = ring ? Math.sin(t * 1.2 + i) * 0.07 : 0; ctx.save(); ctx.translate(X + x, wy + y + b - hop); ctx.rotate(r); ctx.scale(0.86, 0.86); if (ring) { blitSprite(artSprite('sumoringb' + ring, 70, 40, 35, 20, c => POOL.ring(c, ring, false), 1.8), 0, -4); ctx.save(); ctx.beginPath(); ctx.rect(-60, -90, 120, 90); ctx.clip(); } blitSprite(YARD.fan(kind, side, joy ? 'joy' : 'happy'), 0, ring ? 8 : 0); if (ring) { ctx.restore(); blitSprite(artSprite('sumoringf' + ring, 70, 40, 35, 20, c => POOL.ring(c, ring, true), 1.8), 0, -4); } ctx.restore(); }
  if (st.place === 'garden' && !front) { const q = st.bear, j = q.jump; if (j < 0 || j > 4.2) { const wob = Math.sin(t * 5) * 2; ctx.save(); ctx.translate(X + 566, wy - 262 - Math.abs(wob)); ctx.scale(-0.95, 0.95); YARD.critter(ctx, 'bear', { mood: 'happy', scarf: '#ffd34a', arms: [[-18, -30], [19, -31]] }); ctx.restore(); } else if (j < 1.24) { const u = j / 1.24, x = X + 566 - 61 * u, y = wy - 262 + (-150 * u + 412 * u * u); ctx.save(); ctx.translate(x, y - 16); ctx.rotate(-u * 9); ctx.translate(0, 16); YARD.critter(ctx, 'bear', { mood: 'joy', arms: [[-10, -6], [12, -6]] }); ctx.restore(); } else { ctx.save(); ctx.translate(X + 505 + Math.sin(t) * 5, wy + 12 + Math.sin(t * 2) * 2); ctx.scale(-0.9, 0.9); YARD.critter(ctx, 'bear', { mood: 'joy', arms: [[-19, -33], [21, -33]] }); ctx.restore(); } }
}
// a soft shadow on the mat under a ball or a toy
function sumoShadow(x, y, r) { const st = G.mst, g = st.geo; if (Math.abs(x - g.cx) > st.hw) return; const sy = sumoSurfY(x), h = sy - (y + r); if (h < -8) return; const k = clamp(1 - h / 260, 0.25, 1); ctx.fillStyle = `rgba(40,16,50,${0.3 * k})`; ctx.beginPath(); ctx.ellipse(x, sy + 1.5, r * (0.6 + 0.45 * k), 3.8 * k + 1, st.tip + (x - g.cx) / g.R, 0, 6.3); ctx.fill(); }
function sumoDrawBeach(st) {
  const bb = st.beach; if (!bb || bb.wait > 0) return; if (bb.y < Cam.view().y - bb.r) HUD.point(bb.x, Cam.view().y + 104, { col: '#ff9ad0' }); if (!bb.inPool) sumoShadow(bb.x, bb.y, bb.r);
  ctx.save(); ctx.translate(bb.x, bb.y); const s = bb.sq || 0, k = bb.r / 26; ctx.scale(k * (1 + s), k * (1 - s)); ctx.save(); ctx.rotate(bb.spin); blitSprite(artSprite('sumobeach', 60, 60, 30, 30, c => { c.fillStyle = '#4a1f5a'; circleOn(c, 0, 0, 27.4); c.fill(); for (let i = 0; i < 6; i++) { c.fillStyle = ['#ff7ac0', '#fff6e0', '#ffd23f', '#fff6e0', '#5fe0d0', '#fff6e0'][i]; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, 26, i * 1.0472, (i + 1) * 1.0472 + 0.01); c.fill(); } c.fillStyle = '#ffffff'; circleOn(c, 0, 0, 4.6); c.fill(); }, 1.8), 0, 0); ctx.restore(); ctx.fillStyle = 'rgba(40,10,70,0.2)'; ctx.beginPath(); ctx.arc(0, 0, 26, 0, 3.1416); ctx.quadraticCurveTo(0, 10, 26, 0); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,0.65)'; ctx.beginPath(); ctx.ellipse(10, -14, 7.4, 4, 0.7, 0, 6.3); ctx.fill(); ctx.restore(); if (st.place === 'night') Lumen.lamp(bb.x, bb.y, 150, '#ffb0e0', 0.8);
}
// a squash s along the unit axis (ax, ay), anchored at (px, py): R(t) S R(-t), so the ball squashes without turning
function sumoSquash(s, ax, ay, px, py) {
  if (Math.abs(s) < 0.002) return;
  const t = Math.atan2(-ax, ay);
  ctx.translate(px, py); ctx.rotate(t); ctx.scale(1 + s, 1 - s); ctx.rotate(-t); ctx.translate(-px, -py);
}
function sumoFace(b, col, dark) {
  const r = b.r, k = r / 18, lx = b.look * k, ey = -6 * k, m = G.match;
  const win = b.cheer > 0, sadF = b.sad > 0 && !win;
  ctx.save(); ctx.scale(k, k);
  const l = lx / k;
  if (b.out) { // squint > <
    ctx.strokeStyle = C.ink; ctx.lineWidth = 2; ctx.lineCap = 'round';
    for (const s of [-1, 1]) { const ex = s * 5 + l; ctx.beginPath(); ctx.moveTo(ex - 3 * s, -9); ctx.lineTo(ex + 1.5 * s, -6); ctx.lineTo(ex - 3 * s, -3); ctx.stroke(); }
  } else if (b.dizzy > 0) {
    ctx.strokeStyle = C.ink; ctx.lineWidth = 2; ctx.lineCap = 'round';
    for (const ex of [-5, 5]) { ctx.beginPath(); ctx.moveTo(ex - 2.5 + l, -8.5); ctx.lineTo(ex + 2.5 + l, -3.5); ctx.moveTo(ex + 2.5 + l, -8.5); ctx.lineTo(ex - 2.5 + l, -3.5); ctx.stroke(); }
  } else if (b.offT > 0 || b.teeter > 0) { // whoa: wide eyes, tiny pupils
    for (const ex of [-5, 5]) { ctx.fillStyle = '#fff'; circle(ex + l, -6.5, 4.6); ctx.fill(); ctx.fillStyle = C.ink; circle(ex + l, -6.5, 1.4); ctx.fill(); }
  } else if (win && m && m.phase === 'end') { // happy ^ ^
    ctx.strokeStyle = C.ink; ctx.lineWidth = 2.2; ctx.lineCap = 'round';
    for (const ex of [-5, 5]) { ctx.beginPath(); ctx.arc(ex + l, -5, 3, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke(); }
  } else if (b.blink > 0) {
    ctx.strokeStyle = C.ink; ctx.lineWidth = 2; ctx.lineCap = 'round';
    for (const ex of [-5, 5]) { ctx.beginPath(); ctx.moveTo(ex - 3 + l, -6); ctx.lineTo(ex + 3 + l, -6); ctx.stroke(); }
  } else {
    const focus = b.charging && b.holdT > 0.15;
    for (const ex of [-5, 5]) {
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(ex + l, -6, 3.6, focus ? 3.4 : 4.4, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = C.ink; circle(ex + l + b.face, -5.5, 2); ctx.fill();
    }
    if (focus) { ctx.strokeStyle = dark; ctx.lineWidth = 2; ctx.lineCap = 'round'; for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(s * 2 + l, -11); ctx.lineTo(s * 8.5 + l, -12.5 + (b.face === s ? 0 : 0)); ctx.stroke(); } }
  }
  // cheeks and mouth
  ctx.fillStyle = 'rgba(255,120,140,' + (b.heavy ? 0.7 : 0.45) + ')'; circle(-8.5 + l * 0.6, 0, b.heavy ? 3.2 : 2.4); ctx.fill(); circle(8.5 + l * 0.6, 0, b.heavy ? 3.2 : 2.4); ctx.fill();
  ctx.strokeStyle = C.ink; ctx.lineWidth = 1.8; ctx.lineCap = 'round';
  const mx = l * 0.7;
  if (win && m && m.phase === 'end') { ctx.fillStyle = '#7a2a3a'; ctx.beginPath(); ctx.arc(mx, 0.5, 4, 0, Math.PI); ctx.closePath(); ctx.fill(); }
  else if (b.out || sadF) { ctx.beginPath(); ctx.arc(mx, 4, 3, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke(); }
  else if (b.offT > 0 || b.teeter > 0) { ctx.beginPath(); ctx.ellipse(mx, 2, 2.4, 3, 0, 0, Math.PI * 2); ctx.stroke(); }
  else if (b.dizzy > 0) { ctx.beginPath(); ctx.moveTo(mx - 4, 1.5); ctx.quadraticCurveTo(mx - 2, -0.5, mx, 1.5); ctx.quadraticCurveTo(mx + 2, 3.5, mx + 4, 1.5); ctx.stroke(); }
  else if (b.heavy) { ctx.beginPath(); ctx.ellipse(mx, 1.5, 2.2, 1.6, 0, 0, Math.PI * 2); ctx.stroke(); }
  else if (b.charging && b.holdT > 0.15) { ctx.beginPath(); ctx.moveTo(mx - 3, 1.5); ctx.lineTo(mx + 3, 1.5); ctx.stroke(); }
  else if (b.dashT > 0 || b.rescue) { ctx.fillStyle = '#7a2a3a'; circle(mx, 1.5, 2.3); ctx.fill(); }
  else { ctx.beginPath(); ctx.arc(mx, -0.5, 2.6, Math.PI * 0.15, Math.PI * 0.85); ctx.stroke(); }
  ctx.restore();
}
// one swim ring round the ball's waist: the back half goes behind it, the front half before it
function sumoFloatie(b, front, i, gold) { const r = b.r, k = r / 18; blitSpriteAt(artSprite('sumofl' + (gold ? 'g' : 'p') + b.id + (front ? 'f' : 'b'), 76, 40, 38, 20, c => POOL.ring(c, gold ? '#ffc53d' : '#ff5f6d', front, 27), 1.8), 0, (gold ? 10 : 5) * k + i * 5 * k, 0.86 * k); }
function blitSpriteAt(sp, x, y, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); blitSprite(sp, 0, 0); ctx.restore(); }
function sumoFloatCounts(b) { // [plain floaties left, gold floaties left]
  const st = G.mst, gold = st.gold ? st.gold[b.id] : 0, gl = Math.min(gold, b.floats);
  return [b.floats - gl, gl];
}
function sumoHand(b, x, y) { const col = b.id ? ['#182a66', '#7faaf4'] : ['#701a17', '#ff9470'], k = b.r / 18; ctx.fillStyle = col[0]; circle(x, y, 5.9 * k); ctx.fill(); ctx.fillStyle = col[1]; circle(x, y, 4.5 * k); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,0.5)'; circle(x + 1.2 * k, y - 1.5 * k, 1.4 * k); ctx.fill(); }
function sumoDrawBall(b) {
  const st = G.mst, P = st.P, col = PCOL[b.id], dark = PDARK[b.id], r = b.r, k = r / 18, t = G.clock;
  ctx.save();
  const ghost = b.ghost > 0 || b.rescue; if (ghost) ctx.globalAlpha = 0.6 + 0.25 * Math.sin(t * 18);
  const warn = b.charging && b.holdT >= P.tapT + P.chargeT + P.autoFire - 0.5, sx = warn && !reduceMotion ? (Math.floor(t * 30) % 2 ? 1.5 : -1.5) : 0;
  ctx.translate(b.x + sx, b.y);
  // off balance (a tap that hit nothing) or teetering at the rim: a wobble about the bottom
  const wob = b.out ? 0 : (b.offT > 0 ? 0.3 * clamp(b.offT / P.offBal, 0, 1) : 0) + (b.teeter > 0 ? 0.12 : 0); if (wob > 0) { ctx.translate(0, r); ctx.rotate(Math.sin(t * 34) * wob); ctx.translate(0, -r); }
  const planted = sumoPlanted(b), s0 = b.heavy ? 0.14 : planted ? 0.05 + 0.07 * b.charge : 0, nX = b.onMat ? b.nx : 0, nY = b.onMat ? b.ny : -1;
  sumoSquash(s0, nX, nY, -nX * r, -nY * r); sumoSquash(b.sq, b.sqX, b.sqY, b.sqBot && b.onMat ? -b.nx * r : 0, b.sqBot && b.onMat ? -b.ny * r : 0);
  const [fl, gl] = sumoFloatCounts(b); if (!b.out) { for (let i = 0; i < gl; i++) sumoFloatie(b, false, i + fl, true); for (let i = 0; i < fl; i++) sumoFloatie(b, false, i, false); }
  const s = r / 30; blitSpriteAt(artSprite('sumotop' + b.id, 80, 60, 40, 52, c => SUMOart.top(c, b.id), 1.8), 0, 0, s); blitSpriteAt(artSprite('sumoball' + b.id + (b.heavy ? 'h' : ''), 66, 66, 33, 33, c => SUMOart.ball(c, b.id, b.heavy), 2), 0, 0, s);
  ctx.save(); ctx.rotate(b.spin); blitSpriteAt(artSprite('sumoseam' + b.id, 66, 66, 33, 33, c => SUMOart.seams(c, b.id), 2), 0, 0, s); ctx.restore(); blitSpriteAt(artSprite('sumobelt' + b.id, 70, 70, 35, 35, c => SUMOart.belt(c, b.id), 2), 0, 0, s);
  sumoFace(b, col, dark);
  if (!b.out && (b.offT > 0 || b.teeter > 0 || (b.tapRun >= 2 && b.cool > 0.15))) { const dx = -b.face * r * 0.78, dy = -r * 0.62; ctx.fillStyle = '#bfeaff'; ctx.beginPath(); ctx.moveTo(dx, dy - 7); ctx.quadraticCurveTo(dx + 5, dy, dx, dy + 3); ctx.quadraticCurveTo(dx - 5, dy, dx, dy - 7); ctx.fill(); }
  if (!b.out) { for (let i = 0; i < fl; i++) sumoFloatie(b, true, i, false); for (let i = 0; i < gl; i++) sumoFloatie(b, true, i + fl, true); }
  // two busy hands: out front for a boing, wide when squatting, flapping in the air
  const f = b.face, air = !b.onMat && b.airT > 0.12, H = b.cheer > 0 ? [[-r, -r * 0.9], [r, -r * 0.9]] : b.dashT > 0 ? [[f * r * 1.15, -r * 0.35], [f * r * 1.1, r * 0.3]] : b.charging ? [[-f * r * (0.9 + b.charge * 0.35), -r * 0.1], [f * r * 0.86, r * 0.18]] : b.heavy ? [[-r * 1.12, r * 0.5], [r * 1.12, r * 0.5]] : air || b.out ? [[-r * 1.02, -r * 0.55 + Math.sin(t * 22) * 4], [r * 1.02, -r * 0.55 - Math.sin(t * 22) * 4]] : [[-r * 0.94, r * 0.1 + Math.sin(t * 5) * 1.5], [r * 0.94, r * 0.1 - Math.sin(t * 5) * 1.5]];
  if (b.glove > 0 && !(st.punch && st.punch.id === b.id)) { sumoHand(b, H[0][0], H[0][1]); ctx.save(); ctx.translate(f * r * 1.15, -2); ctx.scale(f * 0.62 * k, 0.62 * k); blitSprite(artSprite('sumoglove', 60, 48, 28, 26, c => SUMOart.glove(c), 1.8), 0, 0); ctx.restore(); } else for (const q of H) sumoHand(b, q[0], q[1]);
  ctx.restore();
  if (ghost && !b.out) { ctx.save(); ctx.strokeStyle = 'rgba(220,244,255,0.9)'; ctx.lineWidth = 2; circle(b.x, b.y, r + 8); ctx.stroke(); ctx.fillStyle = 'rgba(190,232,255,0.2)'; ctx.fill(); ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(b.x, b.y, r + 4, -1.4, -0.6); ctx.stroke(); ctx.restore(); }
  if (b.dizzy > 0 && !b.out) for (let i = 0; i < 4; i++) { const a = t * 8 + i * 1.57; ctx.fillStyle = i & 1 ? '#ffffff' : C.gold; sumoStar(b.x + Math.cos(a) * (r + 5), b.y - r - 8 + Math.sin(a) * 5, 4.6); }
  if (b.dashT > 0 && !b.out) { const d = -Math.sign(b.vx || b.face); ctx.lineCap = 'round'; for (const [oy, len, w] of [[-10, 24, 3], [0, 40, 5], [10, 24, 3]]) { ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(b.x + d * (r + 6), b.y + oy); ctx.lineTo(b.x + d * (r + 6 + len), b.y + oy); ctx.stroke(); } }
  if (b.charging && b.holdT > P.tapT) { const R2 = r + 11, full = b.charge >= 1, c = warn ? (Math.floor(t * 20) % 2 ? '#fff' : C.gold) : full ? C.gold : col; ctx.strokeStyle = 'rgba(20,16,34,0.45)'; ctx.lineWidth = 6; circle(b.x, b.y, R2); ctx.stroke(); ctx.strokeStyle = c; ctx.lineWidth = 4; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(b.x, b.y, R2, -1.5708, -1.5708 + 6.2832 * b.charge); ctx.stroke(); if (full) Lumen.lamp(b.x, b.y, 90, '#ffd070', 0.7); }
  if (b.giant > 0 && b.giant < 2) HUD.meter(b.x, b.y - r - 24, 34, b.giant / 2, '#ffd34a');
}
function sumoStar(x, y, r) {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr2 = i % 2 ? r * 0.45 : r; ctx.lineTo(x + Math.cos(a) * rr2, y + Math.sin(a) * rr2); }
  ctx.closePath(); ctx.fill();
}
function sumoDrawVfx(top) {
  for (const e of G.mst.vfx) {
    const f = e.t / e.d;
    if (!top && e.kind === 'ripple') {
      const rx = (10 + 70 * f) * (e.s || 1);
      ctx.strokeStyle = 'rgba(255,255,255,' + (0.85 * (1 - f)).toFixed(3) + ')'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.ellipse(e.x, e.y, rx, rx * 0.2, 0, 0, Math.PI * 2); ctx.stroke();
    } else if (!top && e.kind === 'shock') {
      const rx = 12 + 95 * Math.sqrt(f);
      ctx.strokeStyle = 'rgba(141,83,41,' + (0.75 * (1 - f)).toFixed(3) + ')'; ctx.lineWidth = 4 * (1 - f) + 1.5;   // a dusty clay shock ring
      ctx.beginPath(); ctx.ellipse(e.x, e.y + 1, rx, 4 + 6 * f, 0, Math.PI, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,' + (0.8 * (1 - f)).toFixed(3) + ')'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.ellipse(e.x, e.y - 1, rx * 0.8, 3 + 5 * f, 0, Math.PI, Math.PI * 2); ctx.stroke();
    } else if (top && e.kind === 'ring') {
      ctx.strokeStyle = e.col; ctx.globalAlpha = 1 - f; ctx.lineWidth = 2.5; circle(e.x, e.y, e.r0 + (e.r1 - e.r0) * f); ctx.stroke(); ctx.globalAlpha = 1;
    } else if (top && e.kind === 'star') {
      const s = (8 + 14 * e.s) * (f < 0.4 ? f / 0.4 : 1);
      ctx.globalAlpha = f < 0.5 ? 1 : 2 * (1 - f);
      ctx.fillStyle = '#fff'; sumoStar(e.x, e.y, s); ctx.fillStyle = C.gold; sumoStar(e.x, e.y, s * 0.45); ctx.globalAlpha = 1;
    } else if (top && e.kind === 'popring') { // the popped floatie flies apart
      ctx.globalAlpha = 1 - f; ctx.strokeStyle = e.col; ctx.lineWidth = 5; ctx.lineCap = 'round';
      for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3 + 0.3, rr2 = e.r * (1 + 1.4 * f); ctx.beginPath(); ctx.ellipse(e.x, e.y, rr2, rr2 * 0.45, 0, a, a + 0.45); ctx.stroke(); }
      ctx.globalAlpha = 1;
    } else if (top && e.kind === 'pop') {
      ctx.globalAlpha = f < 0.7 ? 1 : (1 - f) / 0.3; bigText(e.txt || 'Pop!', e.x, e.y - 24 * f, 18, e.col, 0.8 + 0.4 * Math.min(1, f * 5)); ctx.globalAlpha = 1;
    }
  }
}

MODES.sumo = {
  rand: Math.random,
  testOver: null, testTwist: null,   // test hooks: an object merged over st.P every round / a pool forced every round
  setup(st, L) {
    st.x0 = 280; st.x1 = 1520; st.waterY = 560; st.fx = []; st.vfx = []; st.by = [null, null]; st.tip = st.tipV = st.bob = 0; st.cheerT = 0; st.toy = null;
    st.stat = { saves: [0, 0], offs: [0, 0], bumps: [0, 0], best: [0, 0], slams: [0, 0], boings: [0, 0], full: [0, 0], hops: [0, 0], oops: [0, 0], toys: [0, 0] };
    st.over = this.testOver || null; st.forceTwist = this.testTwist || null; void L;
  },
  resetRound(n, info) {
    const st = G.mst, m = G.match; G.slow = 1; st.slowT = 0;
    st.twist = info.suddenDeath ? 'sudden' : (st.forceTwist || SUMO_ORDER[Math.min(n, SUMO_ORDER.length) - 1]); const tw = SUMO_TWISTS[st.twist], fresh = st.place !== (tw.place || st.twist); st.place = tw.place || st.twist;
    st.P = Object.assign({}, SUMO, tw.P, st.over || {}); st.geo = { cx: 900, top: 420, R: POOL.R[st.place] }; st.cy = st.geo.top + st.geo.R;
    st.hw = st.P.hw; st.lip = st.P.lipR; st.squeeze = 0; st.shrink = false; st.rbumps = [0, 0]; st.rsplash = [0, 0]; st.oopsLeft = [st.P.oops, st.P.oops]; st.by = [null, null];
    st.squeezeSaid = false; st.goldSaid = false; st.cheer = null; st.crumbT = 0; st.sndBump = 0; st.fx = []; st.vfx = []; st.cheerT = 0; st.punch = null; st.toy = null; st.toyT = st.P.toyAt; st.lastToy = null;
    st.tip = st.tipV = st.bob = 0; st.wave = 0; st.jet = { side: this.rand() < 0.5 ? -1 : 1, t: -2.5, on: false, warn: false }; st.slap = { t: -3, x: 900, side: 1, who: 0, warn: false, done: false }; st.bear = { jump: -1, next: 8, in: false };
    const lead = m.wins[0] - m.wins[1], deficit = [Math.max(0, -lead), Math.max(0, lead)]; st.b = [0, 1].map(k => sumoMakeBall(k)); st.gold = [0, 0];
    if (!info.suddenDeath && st.P.goldFloats) for (const k of [0, 1]) { const extra = deficit[k] >= st.P.goldMin ? Math.min(st.P.goldMax, deficit[k] - st.P.goldMin + 1) : 0; st.gold[k] = extra; st.b[k].floats += extra; }
    st.beach = st.P.beach ? { x: st.geo.cx, y: st.geo.top - 330, vx: 0, vy: 0, r: st.P.beachR, spin: 0, wait: 0, inPool: false, poolT: 0, nextX: st.geo.cx, nextVx: 0, sq: 0, sqv: 0 } : null;
    for (const p of G.players) Object.assign(p, { alive: false, respawnT: Infinity });
    C.sceneKey = ''; Lumen.look(POOL.look[st.place]); if (fresh) Sfx.play('room'); this.cam(true);
  },
  // the picture keeps both balls and a good part of the mat; wide while the round is being set up
  cam(wide) {
    const st = G.mst, g = st.geo, m = G.match, X = g.cx, on = st.b.filter(b => !b.rescue), xs = (on.length ? on : st.b).map(b => b.x); if (st.toy && st.toy.y > g.top - 200) xs.push(st.toy.x); let x0 = Math.min(...xs) - 200, x1 = Math.max(...xs) + 200; const y0 = Math.min(...st.b.map(b => b.y)) - 90;
    let w = clamp(Math.max(x1 - x0, 690, (520 + 90 - y0) * 1.78), 690, 1000), cx = clamp((x0 + x1) / 2 * 0.6 + X * 0.4, X - 170, X + 170); if (wide || (m && m.phase !== 'live' && m.phase !== 'end' && !(m.phase === 'count' && m.t > 1.4))) { w = 940; cx = X; } if (m && m.phase === 'end' && st.cheer) { const l = st.b.find(b => b.out) || st.b[0]; cx = clamp(l.x, X - 330, X + 330); w = 640; }
    const h = w * 0.5625; Cam.show(cx - w / 2, (st.place === 'sky' ? 566 : 592) - h, w, h, 0.2);
  },
  go() { const st = G.mst; if (st.beach) { st.beach.vx = (this.rand() * 2 - 1) * 80; Sfx.play('sumoBeachIn'); } },
  step(dt) {
    const st = G.mst; if (st.sawPause) { st.sawPause = false; for (const b of st.b) if (b.charging && !G.players[b.id].input.act) { b.charging = false; b.charge = 0; b.holdT = 0; } }
    sumoTick(dt, true); sumoFxRun(); sumoLooks(dt); st.cheerT -= dt; this.cam(false);
  },
  idle(dt) {
    const st = G.mst, m = G.match; if (!st.b) return; st.cheerT -= dt; if (st.slowT > 0) { st.slowT -= dt; if (st.slowT <= 0) G.slow = 1; }
    if (m.phase === 'end') {
      if (!st.cheer && m.end) sumoRoundOver(m.end.winner);   // a round the framework ended (time's up): celebrate too
      sumoTick(dt, false); const c = st.cheer;
      if (c && c.w >= 0) {
        const b = st.b[c.w]; if (c.hop < 4 && m.t >= 0.25 + 0.55 * c.hop && b.onMat && !b.out && Math.abs(b.x - st.geo.cx) < st.hw - 24) { c.hop++; b.vy = -300; b.onMat = false; b.sqX = b.nx; b.sqY = b.ny; b.sqBot = true; b.sqv = -4; puff(b.x, b.y + b.r, 3, '#fff'); }
        if (m.end && m.end.final && (c.conf === 0 || (c.conf === 1 && m.t >= 0.6))) { c.conf++; for (let k = 0; k < 30; k++) confetti(b.x, b.y - 20); }
      }
      sumoFxRun();
    } else { st.bob = st.place === 'sky' ? Math.sin(G.clock * 0.9) * 4 : st.place === 'sea' ? Math.sin(G.clock * 1.5) * 3 : 0; for (const b of st.b) if (!b.out) { b.y = sumoSurfY(b.x) - b.r / Math.max(0.5, -b.ny || 1); } }
    if (m.phase === 'count' && !st.goldSaid && m.t >= 0.05) { st.goldSaid = true; for (const k of [0, 1]) if (st.gold[k] > 0) { Sfx.play('sumoGold', k); const b = st.b[k]; FX.word(st.gold[k] > 1 ? 'Gold rings!' : 'Gold ring!', b.x, b.y - 44, C.gold, 22); FX.sparks(b.x, b.y + 10, 12, C.gold); b.sqv = -3; } }
    sumoLooks(dt); this.cam(false);
  },
  timeUp() {
    const st = G.mst, rb = st.rbumps, rs = st.rsplash;
    if (rs[0] !== rs[1]) return { winner: rs[0] < rs[1] ? 0 : 1, reason: 'Fewer splashes!' };
    if (rb[0] !== rb[1]) return { winner: rb[0] > rb[1] ? 0 : 1, reason: 'More big bumps!' };
    const d = st.b.map(b => Math.abs(b.x - st.geo.cx));
    if (Math.abs(d[0] - d[1]) < 6) { const s = st.stat.best; return s[0] === s[1] ? { winner: -1, reason: 'Dead even!' } : { winner: s[0] > s[1] ? 0 : 1, reason: 'The hardest bump of the match!' }; }
    return { winner: d[0] < d[1] ? 0 : 1, reason: 'Closer to the middle!' };
  },
  tiebreak() { const s = G.mst.stat.bumps; if (s[0] === s[1]) return -1; return { winner: s[0] > s[1] ? 0 : 1, reason: 'Most big bumps this match!' }; },
  backdrop() { const st = G.mst; if (st && st.b && !Cam.shot) { this.cam(true); const t = Cam.want(); Cam.cx = t.cx; Cam.cy = t.cy; Cam._z = t.z; Cam.place(); } Backdrop.draw('sumo' + ((st && st.place) || 'garden')); return true; },
  draw() {
    const st = G.mst; if (G.mode === 'paused') st.sawPause = true; if (!st.b) return; const g = st.geo, X = g.cx, wy = st.waterY, place = st.place, P = st.P, t = G.clock;
    ctx.drawImage(POOL.pic(place, 'set', -360, 50), X - 900, wy - 360, 1800, 410); if (place === 'night') { for (const x of [-590, -290, 290, 590]) for (const d of [-30, 30]) Lumen.lamp(X + x + d, wy - 112, 110, '#ffb35a', 0.75); for (let i = 0; i < 16; i++) { const x = X - 620 + (i * 83 + t * 9) % 1240, y = wy - 60 - (i * 47) % 260 + Math.sin(t * 1.3 + i * 2) * 14, a = 0.5 + 0.5 * Math.sin(t * 3 + i * 1.9); ctx.fillStyle = `rgba(220,255,140,${a})`; circle(x, y, 2.2); ctx.fill(); ctx.fillStyle = `rgba(200,255,120,${a * 0.25})`; circle(x, y, 7); ctx.fill(); } } sumoCrowd(st, false); Lumen.mark();
    sumoWater(st, false); sumoCrowd(st, true); sumoStand(st);
    if (P.jets) { const j = st.jet, x = X + j.side * 232, [, ry] = sumoRim(j.side); if (j.warn && !j.on) { const u = j.t / P.jetWarn; ctx.fillStyle = 'rgba(255,255,255,0.8)'; for (let i = 0; i < 14; i++) { const q = (t * 1.8 + i * 0.37) % 1; circle(x + Math.sin(i * 5 + t * 6) * 24 * u, wy + 54 - q * 62, 2 + (i % 4) * 1.6 * (0.6 + u)); ctx.fill(); } sumoColumn(x, wy - 6 - 16 * u * Math.abs(Math.sin(t * 20)), wy + 50, 22 * u + 6, 0.9); HUD.point(x, wy - 34, { col: '#5fe6ff' }); } else if (j.on) { const e = Math.min(1, (j.t - P.jetWarn) / 0.12) * Math.min(1, (P.jetWarn + P.jetT - j.t) / 0.25); sumoColumn(x, wy - 10 + (ry + 34 - wy + 10) * Math.max(0, e), wy + 54, 34, 1); if (Math.random() < 0.5) FX.splash(x + (Math.random() - 0.5) * 60, ry + 34, 0.25, '#e8ffff'); } }
    sumoDrawMat(st);
    if (P.octo) { const o = st.slap; if (o.warn && !o.done) { const u = clamp(o.t / P.slapWarn, 0, 1); ctx.fillStyle = `rgba(90,10,60,${0.18 + 0.3 * u})`; ctx.beginPath(); ctx.ellipse(o.x, sumoSurfY(clamp(o.x, X - st.hw, X + st.hw)) + 1, P.slapR * (0.5 + 0.5 * u), 7, st.tip, 0, 6.3); ctx.fill(); } }
    for (const b of st.b) if (!b.out) sumoShadow(b.x, b.y, b.r); if (st.toy) sumoShadow(st.toy.x, st.toy.y, 16); for (const e of st.vfx) if (e.kind === 'shock') { sumoDrawVfx(false); break; }
    if (st.toy) { const q = st.toy, air = q.land <= 0, sw = Math.sin(t * 2.4) * 0.12, bl = q.land > P.toyStay - 2 && Math.floor(t * 9) & 1; if (!bl) { ctx.save(); ctx.translate(q.x + (air ? Math.sin(t * 2.4) * 6 : 0), q.y - (air ? 0 : Math.abs(Math.sin(t * 3)) * 4)); if (air) { ctx.rotate(sw); blitSprite(artSprite('sumoumb', 70, 76, 35, 70, SUMOart.umbrella, 1.8), 0, 0); } else { ctx.save(); ctx.rotate(t * 0.8); ctx.fillStyle = 'rgba(255,244,190,0.4)'; for (let i = 0; i < 8; i++) { ctx.rotate(0.785); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(34, -5); ctx.lineTo(34, 5); ctx.fill(); } ctx.restore(); } blitSprite(artSprite('sumotoy' + q.kind, 64, 56, 32, 32, c => SUMOart.toy(c, q.kind), 2), 0, 0); ctx.restore(); Lumen.lamp(q.x, q.y, 80, '#ffe6a0', 0.5); } }
    sumoDrawBeach(st);
  },
  drawTop() {
    const st = G.mst, m = G.match, P = st.P, X = st.geo && st.geo.cx; if (!st.b) return;
    const order = st.b.slice().sort((a, c) => (a.out ? 0 : a.ghost > 0 ? 1 : 2) - (c.out ? 0 : c.ghost > 0 ? 1 : 2)); for (const b of order) sumoDrawBall(b);
    const f = st.punch; if (f && f.len > 0) { const b = st.b[f.id], x0 = b.x + f.dir * b.r, x1 = b.x + f.dir * (b.r + f.len), n = 9; for (const [w, col] of [[6, '#4a3a55'], [3.4, '#e6ecf6']]) { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(x0, f.y); for (let i = 1; i < n; i++) ctx.lineTo(x0 + (x1 - x0) * i / n, f.y + (i & 1 ? -8 : 8)); ctx.lineTo(x1, f.y); ctx.stroke(); } ctx.save(); ctx.translate(x1 + f.dir * 10, f.y); ctx.scale(f.dir * 1.25, 1.25); blitSprite(artSprite('sumoglove', 60, 48, 28, 26, c => SUMOart.glove(c), 1.8), 0, 0); ctx.restore(); }
    if (P.octo) { const o = st.slap, s = o.side, T1 = P.slapWarn, wy = st.waterY; if (o.warn && o.t > 0) { const u = Math.min(1, o.t / 0.5), hit = clamp((o.t - T1 + 0.09) / 0.09, 0, 1), back = clamp((o.t - T1 - 0.35) / 0.55, 0, 1), sy = sumoSurfY(clamp(o.x, X - st.hw, X + st.hw)), up = sy - 190 - Math.sin(G.clock * 14) * 5, ty = (up + (sy - 8 - up) * hit) * (1 - back) + (wy + 60) * back, foot = [X + s * 330, wy + 80]; sumoArm([foot, [X + s * (370 - 40 * hit), wy - 190 * u * (1 - back) - 40], [o.x + s * 150, (ty - 90 * (1 - hit * 0.7)) * u + (wy + 40) * (1 - u)], [o.x + (foot[0] - o.x) * Math.max(1 - u, back), ty * u + (wy + 60) * (1 - u)], -s], 27); } }
    sumoWater(st, true); if (st.place === 'sky') ctx.drawImage(POOL.pic('sky', 'set', -360, 50), X - 900, st.waterY - 372, 1800, 410);
    sumoDrawVfx(true); if (m && (m.phase === 'ready' || m.phase === 'count')) for (const b of st.b) HUD.point(b.x, b.y - b.r - 20, { col: PCOL[b.id], id: b.id });
    if (m && m.phase === 'live' && st.b.some(b => b.glove > 0)) for (const b of st.b) if (b.glove > 0) HUD.prompt(b.id, 'act', 'Punch!', { at: [b.x, b.y - b.r - 6] });
  },
  roundLines() { const st = G.mst, w = SUMO_TWISTS[st.twist], k = st.gold && st.gold[1] > 0 ? 1 : st.gold && st.gold[0] > 0 ? 0 : -1; return w ? [w.name, w.hint, k < 0 ? '' : NAMES[k] + (st.gold[k] > 1 ? ' gets extra gold rings' : ' gets an extra gold ring'), k] : null; },
  stats() {
    const s = G.mst.stat, tiles = [{ label: 'Knock-offs', values: s.offs.slice() }, { label: 'Big bumps', values: s.bumps.slice() }, { label: 'Super boings', values: s.full.slice() }, { label: 'Toys', values: s.toys.slice() }, { label: 'Slams', values: s.slams.slice() }];
    const out = tiles.filter((t, i) => i < 2 || t.values[0] + t.values[1] > 0).slice(0, 4); out.push('Swim rings lost: Pip ' + s.saves[0] + ' · Bo ' + s.saves[1]); return out;
  },
};
Sfx.extra.sumoBump = function () { this.tone(240, 0.08, 'sine', 0.07, 150); };
Sfx.extra.sumoBig = function () { this.tone(170, 0.18, 'sine', 0.1, 80); this.tone(720, 0.05, 'square', 0.03, 300); };
Sfx.extra.sumoBoingBig = function (p) { this.tone(130 * p, 0.3, 'sine', 0.09, 600 * p); this.tone(260 * p, 0.18, 'triangle', 0.04, 900 * p, 0.05); };
Sfx.extra.sumoFull = function (p) { this.tone(1320 * p, 0.1, 'triangle', 0.05); this.tone(1760 * p, 0.12, 'triangle', 0.04, null, 0.05); };
Sfx.extra.sumoDizzy = function (p) { this.tone(880 * p, 0.1, 'sine', 0.03, 620 * p); this.tone(660 * p, 0.12, 'sine', 0.03, 990 * p, 0.09); };
Sfx.extra.sumoHeavy = function (p) { this.tone(110 * p, 0.12, 'square', 0.04, 70 * p); };
Sfx.extra.sumoSlam = function () { this.tone(85, 0.28, 'triangle', 0.1, 40); this.tone(380, 0.06, 'square', 0.04, 110); };
Sfx.extra.sumoHop = function (p) { this.tone(520 * p, 0.08, 'triangle', 0.045, 880 * p); };
Sfx.extra.sumoSave = function (p) { this.tone(392 * p, 0.1, 'triangle', 0.06, 523 * p); this.tone(659 * p, 0.14, 'triangle', 0.05, 784 * p, 0.09); };
Sfx.extra.sumoBlub = function (p) { [0, 0.11, 0.22].forEach((d, i) => this.tone((330 - 70 * i) * p, 0.07, 'sine', 0.05, null, d)); };
Sfx.extra.sumoSqueeze = function () { this.tone(320, 0.3, 'sawtooth', 0.03, 160); this.tone(160, 0.35, 'triangle', 0.06, 90, 0.08); };
Sfx.extra.sumoBeach = function () { this.tone(400, 0.09, 'sine', 0.06, 280); };
Sfx.extra.sumoBeachIn = function () { this.tone(1400, 0.45, 'sine', 0.025, 600); };
Sfx.extra.sumoWhoa = function (p) { this.tone(500 * p, 0.07, 'triangle', 0.035, 380 * p); this.tone(430 * p, 0.09, 'triangle', 0.03, 300 * p, 0.07); };
Sfx.extra.sumoOops = function (p) { this.tone(700 * p, 0.12, 'sine', 0.05, 350 * p); this.tone(520 * p, 0.16, 'sine', 0.045, 780 * p, 0.12); };
Sfx.extra.sumoGold = function (p) { [784, 988, 1319].forEach((f, i) => this.tone(f * p, 0.1, 'triangle', 0.05, null, i * 0.07)); };
Sfx.extra.sumoToyIn = function () { this.tone(1500, 0.5, 'sine', 0.03, 800); };
Sfx.extra.sumoToy = function (p) { [660, 880, 1175, 1480].forEach((f, i) => this.tone(f * p, 0.08, 'triangle', 0.05, null, i * 0.05)); };
Sfx.extra.sumoGlove = function (p) { this.tone(180 * p, 0.22, 'square', 0.05, 760 * p); this.noise(0.12, { f: 1200, to: 3000, vol: 0.05 }); };
Sfx.extra.sumoBubble = function () { [0, 0.12, 0.22, 0.31, 0.39, 0.46].forEach((d, i) => this.tone(260 + i * 55, 0.07, 'sine', 0.05, 420 + i * 60, d)); };
Sfx.extra.sumoJet = function () { this.noise(1.2, { f: 700, to: 2600, vol: 0.1 }); this.tone(90, 0.5, 'sine', 0.07, 180); };
Sfx.extra.sumoOcto = function () { this.tone(140, 0.5, 'sawtooth', 0.035, 320); this.tone(96, 0.5, 'sine', 0.07, 190); };
Sfx.extra.sumoPoof = function () { this.noise(0.5, { f: 1400, to: 200, vol: 0.12 }); this.tone(300, 0.3, 'sine', 0.04, 120); };
/* ---------- the level ---------- */
(() => {
  const rows = []; for (let y = 0; y < 28; y++) rows.push('.'.repeat(60)); const put = (x, y, ch) => { rows[y] = rows[y].slice(0, x) + ch + rows[y].slice(x + 1); }; put(26, 13, '1'); put(33, 13, '2');
  Object.assign(LEVELS.find(l => l.name === 'Sumo Bounce'), {
    map: rows, big: true, signs: [], recordName: 'Sumo Bounce 2', match: { bestOf: 5, roundTime: 45 }, cam: { zoom: 1.4, min: 0.9, look: 0, leash: false },
    tip: 'Boing the other ball into the pool! Your swim ring saves you once.', howTo: ['Hold down to squat heavy when a big bump comes.', 'Grab the toys that float down.'],
  });
})();
/* ===== end Sumo Bounce ===== */
