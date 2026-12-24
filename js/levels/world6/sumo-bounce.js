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
      const ln = NAMES[loser.id], into = { sky: ' into the clouds!', sea: ' into the sea!', night: ' into the lagoon!' }[st.place] || ' into the pool!', fell = st.place === 'sky' ? ' fell through the clouds!' : ' splashed!';
      if (matchRoundEnd(ww, beach ? 'Beach-balled ' + ln + into : hit ? { bump: 'Bounced ' + ln + into, super: 'Super boing! ' + ln + fell, glove: 'Boxed ' + ln + into, jet: 'The jets tipped ' + ln + ' in!', slap: 'Octopus slap! ' + ln + fell, slam: 'Slammed ' + ln + into }[loser.lastHitKind]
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
      case 'bear': Sfx.play('splash'); sumoSplash(e.x, st.waterY, 2.4); FX.word('CANNONBALL!', clamp(e.x, Cam.view().x + 120, Cam.view().x + Cam.view().w - 120), st.waterY - 90, '#fff1c9', 24); fxShake(0.15); st.cheerT = 1.4; break;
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
const POOL_CRUMB = { garden: ['#b5563c', '#e9dabb', '#c39a66'], park: ['#3f8f9c', '#bd8f58'], sky: ['#9a6a42', '#d8c39c'], night: ['#6f9a58', '#8fae5c'], sea: ['#d9b06a', '#b58a4c'] };
function sumoSplash(x, y, k) { const st = G.mst; if (st.place === 'sky') { FX.smoke(x, y, Math.round(12 * k), 'rgba(255,255,255,0.95)', 16); FX.ring(x, y, 50 * k, '#ffffff', 6); return; } const col = POOL.WATER[st.place].lite; FX.splash(x, y, k, col); FX.splash(x, y, k * 0.6, POOL.WATER[st.place].foam); FX.ring(x, y, 44 * k, '#fbf3e0', 5); FX.bubbles(x, y + 16, Math.round(5 * k)); }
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

/* ---------------------------------------------------------------- drawing (the things are painted in pool-art.js, placed by pool-kit.js) ---- */
// clouds in rows before and behind the sky deck. Nothing holds the deck up but its balloons, so they close the picture below
function sumoClouds(st, front) {
  const X = st.geo.cx, V = Cam.view(), t = G.clock, y = st.waterY + (front ? 34 : 2), n = front ? 7 : 6, w = n * 190, pal = front ? { lite: '#fffaf2', mid: '#f6dcd6', dark: '#b9a0cc' } : { lite: '#fdeee6', mid: '#e8c8cc', dark: '#a68fc2' };
  for (let i = 0; i < n; i++) { const x = X - w / 2 + (((i * 190 + t * (front ? 7 : 4)) % w) + w) % w; if (x > V.x + V.w + 230 || x < V.x - 230) continue; blitSprite(artSprite('sumocloud' + (front ? 'f' : 'b') + i % 3, 460, 260, 230, 190, c => Brush.cloud(c, 0, 0, 300, pal, i % 3 + (front ? 21 : 31))), x, y + Math.sin(t * 0.5 + i * 2) * 3 + (i % 2) * 8); }
}
// a jet of water out of the brass mouth at (x, y1), up to y0, where it breaks
function sumoJet(x, y0, y1, w, k) {
  const K = POOL.WATER.park, t = reduceMotion ? 0 : G.clock; if (y1 - y0 < 4) return; ctx.save(); ctx.globalAlpha = Math.min(1, k); ctx.save(); ctx.translate(0, y0 + y1); ctx.scale(1, -1); QWater.fall(x, y0, y1, w * 1.9, t, K, { splash: false }); ctx.restore();
  const n = Math.max(3, Math.round(w / 7)); for (let i = -n; i <= n; i++) { const u = i / n; QWater.foam(x + u * w * 1.25 + Math.sin(t * 11 + i * 2) * 2.4, y0 + 2 + u * u * 15 + Math.sin(t * 15 + i * 1.7) * 3, w * (0.3 + 0.06 * ((i + 9) % 3)), i + 9, K, 1, Math.sin(i + t * 5) * 0.3); } ctx.restore(); QWater.splash(x, y1 + 6, w * 1.7, t, K, { rings: false });
}
function sumoStand(st) { // what carries the mat
  const g = st.geo, X = g.cx, wy = st.waterY, t = G.clock, place = st.place, A = POOLART, y = g.top + st.bob + POOL.under(place, st.hw);
  if (place === 'garden') {
    ctx.save(); ctx.beginPath(); ctx.rect(X - 200, y - 60, 400, wy + 4 - y + 60); ctx.clip(); ctx.translate(X, wy - 34); ctx.rotate(st.tip * 0.6); ctx.scale(0.56, 1); YP.pic('plhub', [-68, -6, 68, 98], c => A.hub(c), 0, y - wy + 28); ctx.restore();
    for (const [w, d, a, lean, i] of [[112, 2, '#4a698c', 16, 0], [82, -20, '#b5563c', 38, 1]]) { ctx.save(); ctx.translate(X + st.tip * lean, wy + d + Math.sin(t * 1.5 + i) * 1.4); ctx.rotate(st.tip * (0.3 + i * 0.3)); YP.pic('pltube' + i, [-w - 5, -18, w + 5, 18], c => A.tube(c, w, a, A.CREAM, i + 2)); ctx.restore(); }
  } else if (place === 'park') sumoJet(X, y - 6, wy, 40, 1);
  else if (place === 'sky') for (const s of [-1, 1]) {
    const [rx, ry] = sumoRim(s), bx = X + s * 376 + Math.sin(t * 0.7 + s) * 6, by = g.top - 214 + Math.sin(t * 0.9 + s) * 6 + s * st.tip * 110, z = 0.86, turn = -s * st.tip * 0.2 + Math.sin(t * 0.8 + s) * 0.015, cs = Math.cos(turn) * z, sn = Math.sin(turn) * z;
    // the two ropes: from the rim of the basket, wherever it swings, to the rim of the deck
    for (const o of [-1, 1]) { const u = o * 25, v = 176, hx = bx + u * cs - v * sn, hy = by + u * sn + v * cs; YP.rope(ctx, [hx, hy, (hx + rx) / 2 + o - s * 5, (hy + ry) / 2 + 7, rx + o * 3, ry + 2], 3, '#b99763'); }
    const joy = st.cheerT > 0, K = s < 0 ? 'fox' : 'cat'; ctx.save(); ctx.translate(bx, by); ctx.rotate(turn); ctx.scale(z, z); YP.pic('plballoon' + (s > 0), [-106, -106, 106, 176], c => { for (const [e, g] of [[9, 20], [-9, -20], [5, 9], [-5, -9]]) Quill.line(c, [e, 128, g * 1.06, 172], 1.8, YP.ink, { wob: 0.2 }); A.balloon(c, s < 0 ? '#c0592f' : '#41649f', s + 4); }); YP.pic('plbaskb', [-34, -8, 34, 46], c => A.basket(c, false), 0, 171); ctx.save(); ctx.translate(0, 178); ctx.scale(-s * 0.78, 0.78); YARD.critter(ctx, K, { scarf: s < 0 ? '#ff7a3c' : '#4f86e8', mood: joy ? 'joy' : 'happy', arms: joy ? [[-18, -36], [19, -37]] : [[-15, -27], [16, -27]] }); ctx.restore(); YP.pic('plbaskf', [-34, -8, 34, 46], c => A.basket(c, true), 0, 171); ctx.restore();
  }
  else if (place === 'night') YP.pic('plstem', [-36, -8, 44, 296], c => A.stem(c), X - st.tip * 40, y - 12);
  else { // the octopus looks out from under its hat; its eyes follow the nearer wrestler
    const near = st.b.slice().sort((a, b) => Math.abs(a.x - X) - Math.abs(b.x - X))[0], o = st.slap, up = o.t > 0 && o.t < st.P.slapWarn + 0.2, py = g.top + SUMO.pivot + st.bob, bl = Math.sin(t * 0.7) > 0.985 ? 1 : up ? 0.34 : 0.2; for (const s of [-1, 1]) { const w = Math.sin(t * 1.3 + s) * 14; POOL.arm([[X + s * 196, wy + 74], [X + s * 236, wy - 30], [X + s * (300 + w), wy + 16], [X + s * (278 + w), wy - 46 - Math.abs(w)]], 22, s); }
    ctx.save(); ctx.translate(X, py); ctx.rotate(st.tip * 0.5); YP.pic('plocto', [-212, -98, 212, 198], c => A.octo(c)); for (const s of [-1, 1]) YP.eye(s * 62, 20, 29, [clamp((near.x - X - s * 62) / 170, -1, 1), clamp((near.y - py) / 200, -1, 0.4)], bl, up ? 0.8 : 0.12, -s, { skin: '#a24c58', iris: '#d9a23c', pupil: 'bar' }); ctx.restore();
  }
}
function sumoDrawMat(st) {
  const g = st.geo, ry = POOL.cap(st.hw, g.R); ctx.save(); ctx.translate(g.cx, g.top + SUMO.pivot + st.bob); ctx.rotate(st.tip); ctx.translate(0, -SUMO.pivot); POOL.mat(st.place, st.hw, G.clock); const e = POOL.end(st.place);
  for (const s of [-1, 1]) YP.put(e, s * st.hw + (st.shrink && !reduceMotion ? (Math.random() - 0.5) * 2 : 0), ry, 0, s, 1); ctx.restore(); if (st.place === 'night') for (const s of [-1, 1]) { const [x, y] = sumoRim(s); Lumen.lamp(x, y - 6, 90, '#ffb0d0', 0.4); }
}
function sumoCrowd(st, front) {
  const X = st.geo.cx, wy = st.waterY, t = G.clock, joy = st.cheerT > 0; for (const [i, q] of POOL.seats(st.place).entries()) {
    const [x, y, kind, side, ring] = q; if (!!ring !== front) continue; const hop = joy ? Math.abs(Math.sin(t * 7 + i)) * (ring ? 5 : 9) : 0, b = ring ? Math.sin(t * 1.5 + i * 2) * 2.4 : 0; ctx.save(); ctx.translate(X + x, wy + y - (ring ? 10 : 0) + b - hop); if (ring) ctx.rotate(Math.sin(t * 1.2 + i) * 0.06);
    if (!ring) { blitSprite(YARD.fan(kind, side, joy ? 'joy' : 'happy'), 0, 0); ctx.restore(); continue; } YP.pic('plswimb' + ring, [-36, -20, 36, 20], c => POOLART.ring(c, ring, false), 0, -6); ctx.save(); ctx.beginPath(); ctx.rect(-60, -90, 120, 88); ctx.clip(); blitSprite(YARD.fan(kind, side, joy ? 'joy' : 'happy'), 0, 7); ctx.restore(); YP.pic('plswimf' + ring, [-36, -20, 36, 20], c => POOLART.ring(c, ring, true), 0, -6); ctx.restore();
  }
  if (st.place !== 'garden' || front) return; const j = st.bear.jump, Y = wy - 272; ctx.save(); // the bear on the diving board
  if (j < 0 || j > 4.2) { ctx.translate(X + 566, Y - Math.abs(Math.sin(t * 5) * 2)); ctx.scale(-1, 1); YARD.critter(ctx, 'bear', { mood: 'happy', scarf: '#ffd34a', arms: [[-18, -30], [19, -31]] }); }
  else if (j < 1.24) { const u = j / 1.24; ctx.translate(X + 566 - 61 * u, Y + (-150 * u + 422 * u * u) - 16); ctx.rotate(-u * 9); ctx.translate(0, 16); YARD.critter(ctx, 'bear', { mood: 'joy', arms: [[-8, -5], [11, -5]], sit: true }); }
  else { ctx.translate(X + 505 + Math.sin(t) * 5, wy + 14 + Math.sin(t * 2) * 2); ctx.scale(-1, 1); YARD.critter(ctx, 'bear', { mood: 'joy', arms: [[-18, -34], [19, -35]] }); } ctx.restore();
}
// a soft shadow on the mat under a wrestler or a toy
function sumoShadow(x, y, r) { const st = G.mst, g = st.geo; if (Math.abs(x - g.cx) > st.hw) return; const sy = sumoSurfY(x), h = sy - (y + r); if (h < -8) return; const k = clamp(1 - h / 260, 0.25, 1); for (const [m, a] of [[1, 0.2], [0.66, 0.24]]) { ctx.fillStyle = `rgba(30,12,34,${a * k})`; ctx.beginPath(); ctx.ellipse(x, sy + 1.5, r * (0.6 + 0.45 * k) * m, (3.8 * k + 1) * m, st.tip + (x - g.cx) / g.R, 0, 6.3); ctx.fill(); } }
function sumoDrawBeach(st) {
  const bb = st.beach; if (!bb || bb.wait > 0) return; if (bb.y < Cam.view().y - bb.r) HUD.point(bb.x, Cam.view().y + 104, { col: '#ff9ad0' }); if (!bb.inPool) sumoShadow(bb.x, bb.y, bb.r); const s = bb.sq || 0, k = bb.r / 26;
  ctx.save(); ctx.translate(bb.x, bb.y); ctx.scale(k * (1 + s), k * (1 - s)); ctx.save(); ctx.rotate(bb.spin); YP.pic('plpaperball', [-30, -30, 30, 30], c => POOLART.paperball(c)); ctx.restore(); const g = ctx.createRadialGradient(9, -11, 2, 0, 0, 27); g.addColorStop(0, 'rgba(255,248,220,0.4)'); g.addColorStop(0.5, 'rgba(255,248,220,0)'); g.addColorStop(1, 'rgba(50,14,54,0.32)'); ctx.fillStyle = g; circle(0, 0, 26); ctx.fill(); ctx.restore(); Lumen.lamp(bb.x, bb.y, 150, '#ffcf9a', 0.75);
}
function sumoToy(st) {
  const q = st.toy, t = G.clock, air = q.land <= 0; if (q.land > st.P.toyStay - 2 && Math.floor(t * 9) & 1) return; ctx.save(); ctx.translate(q.x + (air ? Math.sin(t * 2.4) * 6 : 0), q.y - (air ? 0 : Math.abs(Math.sin(t * 3)) * 4)); if (air) { ctx.rotate(Math.sin(t * 2.4) * 0.12); YP.pic('plumb', [-44, -140, 44, 6], c => POOLART.umbrella(c)); }
  if (q.kind === 'giant') YP.pic('plrice', [-26, -30, 26, 20], c => POOLART.riceballs(c), 0, 1); else if (q.kind === 'glove') { ctx.scale(0.8, 0.8); YP.pic('plglove', [-26, -26, 30, 22], c => POOLART.glove(c)); } else YP.pic('plspare', [-28, -26, 28, 20], c => POOLART.spare(c)); ctx.restore(); Lumen.lamp(q.x, q.y, 80, '#ffe6a0', 0.45);
}
// a squash s along the unit axis (ax, ay), anchored at (px, py): R(t) S R(-t), so the body squashes without turning
function sumoSquash(s, ax, ay, px, py) {
  if (Math.abs(s) < 0.002) return; const t = Math.atan2(-ax, ay); ctx.translate(px, py); ctx.rotate(t); ctx.scale(1 + s, 1 - s); ctx.rotate(-t); ctx.translate(-px, -py);
}
function sumoMood(b) { const m = G.match, end = m && m.phase === 'end'; return b.cheer > 0 && end ? 'happy' : b.out || b.offT > 0 || b.teeter > 0 ? 'scared' : b.sad > 0 ? 'sad' : b.rescue ? 'wow' : b.heavy || b.dashT > 0 || (b.charging && b.holdT > 0.15) ? 'fierce' : ' '; }
// one swim ring round the waist: its back half goes behind the body, its front half before it
function sumoFloatie(b, front, i, gold) { const k = b.r / 18; blitSpriteAt(YP.sp('plfloat' + (gold ? 'g' : 'p') + (front ? 'f' : 'b'), [-36, -18, 36, 20], c => POOLART.ring(c, gold ? '#d09a34' : '#a94a36', front, 27)), 0, (4.4 + i * 4.6) * k, 0.76 * k); }
function blitSpriteAt(sp, x, y, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); blitSprite(sp, 0, 0); ctx.restore(); }
function sumoFloatCounts(b) { // [plain rings left, gold rings left]
  const st = G.mst, gold = st.gold ? st.gold[b.id] : 0, gl = Math.min(gold, b.floats);
  return [b.floats - gl, gl];
}
// a wrestler: round as a ball, on two quick feet, a topknot, a belt, and hands that say what comes next
function sumoDrawBall(b) {
  const st = G.mst, P = st.P, r = b.r, k = r / 18, s = r / 30, t = G.clock, S = QHero.skin[b.id], A = POOLART, f = b.face; ctx.save();
  const ghost = b.ghost > 0 || b.rescue; if (ghost) ctx.globalAlpha = 0.7 + 0.25 * Math.sin(t * 18);
  const warn = b.charging && b.holdT >= P.tapT + P.chargeT + P.autoFire - 0.5; ctx.translate(b.x + (warn && !reduceMotion ? (Math.floor(t * 30) % 2 ? 1.5 : -1.5) : 0), b.y);
  // off balance (a tap that hit nothing) or teetering at the rim: a wobble about the feet
  const wob = b.out ? 0 : (b.offT > 0 ? 0.3 * clamp(b.offT / P.offBal, 0, 1) : 0) + (b.teeter > 0 ? 0.12 : 0); if (wob > 0) { ctx.translate(0, r); ctx.rotate(Math.sin(t * 34) * wob); ctx.translate(0, -r); }
  const s0 = b.heavy ? 0.14 : sumoPlanted(b) ? 0.05 + 0.07 * b.charge : 0, nX = b.onMat ? b.nx : 0, nY = b.onMat ? b.ny : -1; sumoSquash(s0, nX, nY, -nX * r, -nY * r); sumoSquash(b.sq, b.sqX, b.sqY, b.sqBot && b.onMat ? -b.nx * r : 0, b.sqBot && b.onMat ? -b.ny * r : 0);
  const air = !b.onMat && b.airT > 0.12; ctx.rotate(b.out ? Math.sin(t * 5) * 0.08 : b.onMat ? Math.atan2(b.nx, -b.ny) : clamp(b.vx / 1100, -0.3, 0.3)); if (b.dashT > 0 && b.onMat) ctx.rotate(f * 0.14);
  const [fl, gl] = sumoFloatCounts(b); if (!b.out) { for (let i = 0; i < gl; i++) sumoFloatie(b, false, i + fl, true); for (let i = 0; i < fl; i++) sumoFloatie(b, false, i, false); }
  // the feet: a quick shuffle on the mat, a wide stance to squat or brace, loose in the air
  if (!b.out) for (const d of [-1, 1]) { const run = b.onMat && Math.abs(b.vx) > 24, ph = b.x * 0.16 / k + (d > 0 ? 3.14 : 0), wide = b.heavy || b.charging ? 12.5 : 8.6; ctx.save(); ctx.translate((d * wide + (run ? Math.cos(ph) * 3.4 : 0)) * k, r + (air ? 2.6 + Math.sin(t * 20 + d) * 1.2 : run ? -Math.max(0, Math.sin(ph) * Math.sign(b.vx)) * 3.4 : 0.6) * k); ctx.scale(1.25 * k, 1.25 * k); QHero.foot(0, 0, air ? f * 0.35 : 0, S, run || b.dashT > 0 ? Math.sign(b.vx) : b.heavy || b.charging ? d : f); ctx.restore(); }
  blitSpriteAt(YP.sp('pltop' + b.id, [-42, -56, 30, -18], c => A.topknot(c, b.id)), 0, 0, s); blitSpriteAt(YP.sp('plbody' + b.id + (b.heavy ? 'h' : ''), [-38, -40, 38, 38], c => A.wrestler(c, b.id, b.heavy)), 0, 0, s); blitSpriteAt(YP.sp('plbelt' + b.id, [-34, 2, 34, 36], c => A.belt(c, b.id)), 0, 0, s);
  const mood = sumoMood(b); ctx.save(); ctx.scale(1.12 * k, 1.12 * k); ctx.translate((b.look / 1.5 - f * 2.6) * 0.5, 11.2); QHero.face({ id: b.id, face: f, vx: b.vx, vy: b.onMat ? 0 : b.vy * 0.4, blink: b.blink, mood }, { idle: 0, skid: 0 }, 23, 26, 1, { stun: b.dizzy > 0 && !b.out }); if (b.out) { ctx.globalAlpha *= 0.85; for (const d of [-1, 1]) { ctx.fillStyle = '#d6eef2'; ctx.beginPath(); ctx.moveTo(f * 2.6 + d * 10, -17); ctx.quadraticCurveTo(f * 2.6 + d * 13.4, -11, f * 2.6 + d * 10, -9); ctx.quadraticCurveTo(f * 2.6 + d * 7.4, -11, f * 2.6 + d * 10, -17); ctx.fill(); } } ctx.restore();
  if (!b.out && (b.offT > 0 || b.teeter > 0 || (b.tapRun >= 2 && b.cool > 0.15))) { const dx = -f * r * 0.84, dy = -r * 0.66; ctx.fillStyle = '#bfe0ea'; ctx.beginPath(); ctx.moveTo(dx, dy - 8); ctx.quadraticCurveTo(dx + 5, dy, dx, dy + 3); ctx.quadraticCurveTo(dx - 5, dy, dx, dy - 8); ctx.fill(); ctx.strokeStyle = YP.ink; ctx.lineWidth = 0.9; ctx.stroke(); }
  if (!b.out) { for (let i = 0; i < fl; i++) sumoFloatie(b, true, i, false); for (let i = 0; i < gl; i++) sumoFloatie(b, true, i + fl, true); }
  // the hands: out in front for a boing, on the knees to squat, flapping in the air
  const H = b.cheer > 0 ? [[-r * 1.05, -r * 1.05], [r * 1.05, -r * 1.05]] : b.dashT > 0 ? [[f * r * 1.4, -r * 0.42], [f * r * 1.45, r * 0.12]] : b.charging ? [[-f * r * (1.1 + b.charge * 0.35), -r * 0.12], [f * r * 1.16, -r * 0.3]] : b.heavy ? [[-r * 1.12, r * 0.62], [r * 1.12, r * 0.62]] : air || b.out ? [[-r * 1.3, -r * 0.62 + Math.sin(t * 22) * 5 * k], [r * 1.3, -r * 0.62 - Math.sin(t * 22) * 5 * k]] : [[-r * 1.14, r * 0.26 + Math.sin(t * 5) * 1.5], [r * 1.14, r * 0.26 - Math.sin(t * 5) * 1.5]]; if (!(b.dashT > 0)) H.sort((p, q) => p[0] - q[0]);
  const worn = b.glove > 0 && !(st.punch && st.punch.id === b.id), arm = (i, q) => QHero.limb((b.dashT > 0 ? f * (i ? 0.86 : 0.62) : i ? 0.86 : -0.86) * r, r * (i ? 0.02 : -0.04), q[0], q[1], S, 5.2 * k, 4.2 * k), gi = b.dashT > 0 || b.charging || f > 0 ? 1 : 0;
  for (const i of [0, 1]) { if (worn && i === gi) continue; arm(i, H[i]); } if (worn) { const gx = f * r * 1.42, gy = -r * 0.16; QHero.limb(f * r * 0.86, 0, gx - f * 9 * k, gy, S, 5.2 * k, 4 * k); ctx.save(); ctx.translate(gx, gy); ctx.scale(f * 0.62 * k, 0.62 * k); YP.pic('plglove', [-26, -26, 30, 22], c => A.glove(c)); ctx.restore(); }
  ctx.restore();
  if (ghost && !b.out) { ctx.save(); const g = ctx.createRadialGradient(b.x, b.y, r, b.x, b.y, r + 9); g.addColorStop(0, 'rgba(206,236,240,0)'); g.addColorStop(1, 'rgba(206,236,240,0.5)'); ctx.fillStyle = g; circle(b.x, b.y, r + 9); ctx.fill(); const a = []; for (let i = 0; i <= 24; i++) { const u = i / 24 * 6.2832; a.push(b.x + Math.cos(u) * (r + 9 + Math.sin(u * 3 + t * 6)), b.y + Math.sin(u) * (r + 9 + Math.sin(u * 2 - t * 5))); } Quill.line(ctx, a, 1.5, 'rgba(40,62,84,0.75)', { smooth: true, a: 0, b: 0, wob: 0 }); Quill.line(ctx, [b.x + r * 0.3, b.y - r - 5, b.x + r * 0.8, b.y - r * 0.8 - 3, b.x + r + 3, b.y - r * 0.3], 2.6, '#fdfaf0', { smooth: true, wob: 0 }); ctx.restore(); }
  if (b.dizzy > 0 && !b.out) for (let i = 0; i < 4; i++) { const a = t * 8 + i * 1.57; sumoStar(b.x + Math.cos(a) * (r + 6), b.y - r - 12 + Math.sin(a) * 5, 5, i & 1 ? '#f4ecd8' : '#e0ad42'); }
  if (b.dashT > 0 && !b.out) { const d = -Math.sign(b.vx || f), L = []; for (const [oy, len, e] of [[-12, 26, 0], [-4, 40, 1], [5, 34, 2], [12, 22, 3]]) L.push([b.x + d * (r + 5), b.y + oy, b.x + d * (r + 5 + len * 0.6), b.y + oy + Math.sin(t * 30 + e), b.x + d * (r + 5 + len), b.y + oy]); Quill.lines(ctx, L, 3.6, 'rgba(255,250,234,0.8)', { smooth: true, wob: 0, a: 0, b: 1 }); Quill.lines(ctx, L, 1.1, 'rgba(36,27,31,0.55)', { smooth: true, wob: 0, a: 0, b: 1 }); }
  if (b.charging && b.holdT > P.tapT) { const R2 = r + 13, full = b.charge >= 1, c = warn ? (Math.floor(t * 20) % 2 ? '#fff' : C.gold) : full ? C.gold : PCOL[b.id]; ctx.lineCap = 'round'; ctx.strokeStyle = 'rgba(36,27,31,0.4)'; ctx.lineWidth = 6.4; circle(b.x, b.y, R2); ctx.stroke(); ctx.strokeStyle = c; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(b.x, b.y, R2, -1.5708, -1.5708 + 6.2832 * b.charge); ctx.stroke(); if (full) Lumen.lamp(b.x, b.y, 90, '#ffd070', 0.6); }
  if (b.giant > 0 && b.giant < 2) HUD.meter(b.x, b.y - r - 24, 34, b.giant / 2, '#ffd34a');
}
function sumoStar(x, y, r, col = '#fff6dc') {
  ctx.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * 0.45 : r; ctx.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } ctx.closePath(); ctx.fillStyle = col; ctx.fill(); ctx.strokeStyle = YP.ink; ctx.lineWidth = Math.max(0.9, r * 0.1); ctx.lineJoin = 'round'; ctx.stroke();
}
function sumoDrawVfx(top) {
  const oval = (e, rx, ry, a0, a1, w, col) => { const q = []; for (let i = 0; i <= 18; i++) { const a = a0 + (a1 - a0) * i / 18; q.push(e.x + Math.cos(a) * rx, e.y + Math.sin(a) * ry); } Quill.line(ctx, q, w, col, { smooth: true, wob: 0, a: 0.2, b: 0.2 }); };
  for (const e of G.mst.vfx) {
    const f = e.t / e.d, a = 1 - f;
    if (!top && e.kind === 'ripple') { const rx = (10 + 70 * f) * (e.s || 1); oval(e, rx, rx * 0.2, 0, 6.28, 2.6, rgbaOf('#fbf3e0', 0.85 * a)); oval(e, rx + 2.4, rx * 0.2 + 1.4, 0.2, 2.9, 1.2, rgbaOf('#20343e', 0.5 * a)); }
    else if (!top && e.kind === 'shock') { const rx = 12 + 95 * Math.sqrt(f); oval(e, rx, 4 + 6 * f, 3.14, 6.28, 4 * a + 1.5, rgbaOf('#7a5238', 0.7 * a)); oval({ x: e.x, y: e.y - 1.6 }, rx * 0.84, 3 + 5 * f, 3.14, 6.28, 1.8, rgbaOf('#f6e8c8', 0.85 * a)); }
    else if (top && e.kind === 'ring') { ctx.globalAlpha = a; const R = e.r0 + (e.r1 - e.r0) * f; oval(e, R, R, 0, 6.28, 3, e.col); ctx.globalAlpha = 1; }
    else if (top && e.kind === 'star') { const s = (8 + 14 * e.s) * (f < 0.4 ? f / 0.4 : 1); ctx.globalAlpha = f < 0.5 ? 1 : 2 * a; sumoStar(e.x, e.y, s, '#fff6dc'); sumoStar(e.x, e.y, s * 0.45, '#e0ad42'); ctx.globalAlpha = 1; }
    else if (top && e.kind === 'popring') { ctx.globalAlpha = a; for (let i = 0; i < 6; i++) { const q = i * Math.PI / 3 + 0.3, R = e.r * (1 + 1.4 * f); oval(e, R, R * 0.45, q, q + 0.45, 6.4, YP.ink); oval(e, R, R * 0.45, q + 0.02, q + 0.43, 4.2, e.col === C.gold ? '#d09a34' : '#a94a36'); } ctx.globalAlpha = 1; }   // the burst ring flies apart
    else if (top && e.kind === 'pop') { ctx.globalAlpha = f < 0.7 ? 1 : a / 0.3; bigText(e.txt || 'Pop!', e.x, e.y - 24 * f, 18, e.col, 0.8 + 0.4 * Math.min(1, f * 5)); ctx.globalAlpha = 1; }
  }
}
// the octopus lifts an arm over the one it is after, and slaps
function sumoSlapArm(st) {
  const o = st.slap, s = o.side, T1 = st.P.slapWarn, wy = st.waterY, X = st.geo.cx; if (!o.warn || o.t <= 0) return; const u = Math.min(1, o.t / 0.5), hit = clamp((o.t - T1 + 0.09) / 0.09, 0, 1), back = clamp((o.t - T1 - 0.35) / 0.55, 0, 1), sy = sumoSurfY(clamp(o.x, X - st.hw, X + st.hw)), up = sy - 190 - Math.sin(G.clock * 14) * 5, ty = (up + (sy - 10 - up) * hit) * (1 - back) + (wy + 60) * back, foot = [X + s * 330, wy + 80];
  POOL.arm([foot, [X + s * (370 - 40 * hit), wy - 190 * u * (1 - back) - 40], [o.x + s * 150, (ty - 90 * (1 - hit * 0.7)) * u + (wy + 40) * (1 - u)], [o.x + (foot[0] - o.x) * Math.max(1 - u, back), ty * u + (wy + 60) * (1 - u)]], 28, -s);
}
function sumoPunch(st) { // the glove on its spring
  const f = st.punch; if (!f || f.len <= 0) return; const b = st.b[f.id], x0 = b.x + f.dir * b.r * 0.8, x1 = b.x + f.dir * (b.r + f.len), n = 11, L = [x0, f.y]; for (let i = 1; i < n; i++) L.push(x0 + (x1 - x0) * i / n, f.y + (i & 1 ? -9 : 9)); L.push(x1, f.y); Quill.line(ctx, L, 6, YP.ink, { wob: 0, a: 0, b: 0 }); Quill.line(ctx, L, 3.2, '#a9a6ae', { wob: 0, a: 0, b: 0 }); Quill.line(ctx, L.map((v, i) => v - (i & 1 ? 0.9 : 0)), 1, '#efece4', { wob: 0, a: 0, b: 0 }); YP.put(YP.sp('plglove', [-26, -26, 30, 22], c => POOLART.glove(c)), x1 + f.dir * 12, f.y, 0, f.dir * 1.25, 1.25);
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
  // every pool, every toy, both wrestlers in all they do (for the painters in the background: YP.show)
  showAll() {
    const st = G.mst, w = st.place, keep = ['P', 'geo', 'cy', 'hw', 'toy', 'cheerT', 'slap', 'jet', 'beach', 'gold', 'punch'].map(k => [k, st[k]]), [a, b] = st.b, was = [Object.assign({}, a), Object.assign({}, b)];
    for (const p of [w, ...SUMO_ORDER.filter(q => q !== w)]) {
      const P = st.P = Object.assign({}, SUMO, SUMO_TWISTS[p].P); st.place = p; st.geo = { cx: 900, top: 420, R: POOL.R[p] }; st.cy = 420 + st.geo.R; st.beach = P.beach ? { x: 900, y: 300, r: P.beachR, spin: 0, wait: 0 } : null; this.backdrop(); this.draw(); this.drawTop();
      st.cheerT = 1; st.gold = [1, 1]; a.floats = b.floats = 2; b.heavy = true; a.glove = 1; st.punch = { id: 1, dir: 1, len: 60, x: 900, y: 400 }; st.jet = { side: 1, t: P.jetWarn + 0.5, on: true, warn: true }; st.slap = { t: 0.6, x: 900, side: 1, who: 0, warn: true }; for (const kind of ['giant', 'glove', 'ring']) { st.toy = { kind, x: 900, y: 300, t: 0, land: 0 }; this.draw(); } this.drawTop(); [a, b].forEach((q, i) => { q.heavy = !i; }); this.drawTop();
      for (const [k, v] of keep) if (!['P', 'geo', 'cy'].includes(k)) st[k] = v; Object.assign(a, was[0]); Object.assign(b, was[1]);
    }
    for (const [k, v] of keep) st[k] = v; st.place = w; this.cam(true);
  },
  draw() {
    const st = G.mst; if (G.mode === 'paused') st.sawPause = true; if (!st.b) return; YP.show(st, () => this.showAll()); const g = st.geo, X = g.cx, wy = st.waterY, place = st.place, P = st.P, t = G.clock, sky = place === 'sky', swell = st.wave > 0 ? 1 : 0;
    YP.live(() => {
      POOL.shore(place, X, wy); if (place === 'night') { for (const x of POOL.lamps) for (const d of [-30, 30]) Lumen.lamp(X + x + d, wy - 116, 110, '#ffb35a', 0.7); for (let i = 0; i < 16; i++) { const x = X - 620 + (i * 83 + t * 9) % 1240, y = wy - 60 - (i * 47) % 260 + Math.sin(t * 1.3 + i * 2) * 14, a = 0.5 + 0.5 * Math.sin(t * 3 + i * 1.9); ctx.globalAlpha = a; YP.pic('plfly', [-9, -9, 9, 9], c => { const q = c.createRadialGradient(0, 0, 0.5, 0, 0, 8.5); q.addColorStop(0, 'rgba(250,250,190,1)'); q.addColorStop(0.18, 'rgba(236,240,140,0.8)'); q.addColorStop(0.4, 'rgba(214,230,110,0.2)'); q.addColorStop(1, 'rgba(214,230,110,0)'); c.fillStyle = q; c.fillRect(-9, -9, 18, 18); }, x, y); ctx.globalAlpha = 1; } }
      if (!sky) sumoCrowd(st, false); Lumen.mark(); if (!sky) { POOL.water(place, X, wy, t, swell, false); sumoCrowd(st, true); }
    });
    if (sky) sumoClouds(st, false);
    YP.live(() => {
      if (P.jets) for (const x of [-232, 0, 232]) YP.pic('plnozzle' + (x ? 1 : 0), [-66, -16, 66, 22], c => POOLART.nozzle(c, x ? 32 : 42), X + x, wy + 4); sumoStand(st);
      if (P.jets) { const j = st.jet, x = X + j.side * 232, [, ry] = sumoRim(j.side); if (j.warn && !j.on) { const u = j.t / P.jetWarn, K = POOL.WATER.park; for (let i = 0; i < 12; i++) { const q = (t * 1.8 + i * 0.37) % 1; QWater.foam(x + Math.sin(i * 5 + t * 6) * 26 * u, wy + 2 - q * 34 * u, (3 + (i % 4) * 2) * (0.6 + u), i, K, 1 - q * 0.6, i); } sumoJet(x, wy - 14 - 20 * u * (0.6 + 0.4 * Math.sin(t * 20)), wy, 14 * u + 8, 1); HUD.point(x, wy - 44, { col: '#5fe6ff' }); } else if (j.on) { const e = Math.min(1, (j.t - P.jetWarn) / 0.12) * Math.min(1, (P.jetWarn + P.jetT - j.t) / 0.25); sumoJet(x, wy - 10 + (ry + 12 - wy + 10) * Math.max(0, e), wy, 31, 1); if (Math.random() < 0.5) FX.splash(x + (Math.random() - 0.5) * 60, ry + 34, 0.25, '#e8f6ee'); } }
      sumoDrawMat(st);
      if (P.octo) { const o = st.slap; if (o.warn && !o.done) { const u = clamp(o.t / P.slapWarn, 0, 1), sy = sumoSurfY(clamp(o.x, X - st.hw, X + st.hw)) + 1; for (const m of [1, 0.7]) { ctx.fillStyle = `rgba(52,10,44,${0.14 + 0.2 * u})`; ctx.beginPath(); ctx.ellipse(o.x, sy, P.slapR * (0.5 + 0.5 * u) * m, 7 * m, st.tip, 0, 6.3); ctx.fill(); } } }
      for (const b of st.b) if (!b.out) sumoShadow(b.x, b.y, b.r); if (st.toy) sumoShadow(st.toy.x, st.toy.y, 16); sumoDrawVfx(false); if (st.toy) sumoToy(st); sumoDrawBeach(st);
    });
  },
  drawTop() {
    const st = G.mst, m = G.match, P = st.P, X = st.geo && st.geo.cx; if (!st.b) return; const order = st.b.slice().sort((a, c) => (a.out ? 0 : a.ghost > 0 ? 1 : 2) - (c.out ? 0 : c.ghost > 0 ? 1 : 2));
    YP.live(() => { for (const b of order) sumoDrawBall(b); sumoPunch(st); if (P.octo) sumoSlapArm(st); if (st.place !== 'sky') POOL.water(st.place, X, st.waterY, G.clock, st.wave > 0 ? 1 : 0, true); });
    if (st.place === 'sky') sumoClouds(st, true); YP.live(() => sumoDrawVfx(true)); if (m && (m.phase === 'ready' || m.phase === 'count')) for (const b of st.b) HUD.point(b.x, b.y - b.r - 20, { col: PCOL[b.id], id: b.id });
    if (m && m.phase === 'live' && st.b.some(b => b.glove > 0)) for (const b of st.b) if (b.glove > 0 && b.glove < sumoP().gloveT - 0.9) HUD.prompt(b.id, 'act', 'Punch!', { at: [b.x, b.y - b.r - 6] });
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
    map: rows, big: true, signs: [], recordName: 'Sumo Bounce 2', loadScene: 'sumogarden', match: { bestOf: 5, roundTime: 45 }, cam: { zoom: 1.4, min: 0.9, look: 0, leash: false },
    tip: 'Boing the other ball into the pool! Your swim ring saves you once.', howTo: ['Hold down to squat heavy when a big bump comes.', 'Grab the toys that float down.'],
  });
})();
/* ===== end Sumo Bounce ===== */
