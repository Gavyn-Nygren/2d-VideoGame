/* Pip & Bo - Level 5-3 Ice Slide (team): the rules. */
'use strict';

/* ---------- 5-3 Ice Slide (MODES.ice, World 5 Road Trip, team) ----------
   One long way down a mountain: sliding puzzles in ice caves, joined by fast rides (ice-slide-map.js has the course).

   In a cave you can't walk on ice: a press of ◀/▶ sends you sliding until you bump into something (a wall, a closed gate, a
   post of your colour, the ice cube or your partner), and you stop in the middle of that tile. On ice you can only hop
   straight up (through an ice shelf above you) or drop (▼, down through the shelf you stand on). Snow ('n') is grippy:
   normal walking. Thin ice ('~') cracks behind whoever slides over it and falls into the water; it freezes over again after
   ISLIDE.freeze s. Nobody can stand on it. The ice cube ('q'): bump it and it slides on until something stops it, falls
   through open floor, holds buttons down and floats when it lands in water. Splashing into icy water puts you back where
   you last stood still. Two of you sliding head-on into each other: "Boing!", you both bounce back to where your slides
   began (so a slide only ever ends where a standing partner would stop you, and timing never matters). Hold ▼ for 1 s (on
   the ground, not on a shelf, a button or a head) to go back to your start spot; the cube goes home too.
   After ice.arrowAfter s in a cave, an arrow in the player's colour shows who moves next and which way. The arrows ask the
   computer partner's solver (CPU.brains.ice.model.guide in js/cpu/levels/world5/ice-slide.js), so they always fit the map.

   On a ride both of you sit down and go: ▶ leans in (faster), ◀ digs the heels in (slower), ▲ jumps, ▼ ducks (and dives in
   the air). The land is a curve (st.ride.f(x, id)), what stands on it is st.ride.things. Falling over costs a second or
   so, never the ride. The one behind is a little faster, and bumping into your friend from behind gives them a shove.
   A door of ice opens when both bells before it are rung (orange: Pip, blue: Bo), else you go through it with your head.
   On the last ride a yeti comes after you (iceYeti*): whoever it catches is thrown on ahead.

   def.ownStep: step() is the whole tick (it copies the engine's buttons and gates). Drawing: ice-slide-view.js. */
const ISLIDE = {
  slideV: 300,      // px/s top slide speed (10 tiles a second)
  startV: 120,      // px/s speed a slide starts at
  slideAcc: 3000,   // px/s^2 push-off ramp (0.06 s from startV to slideV)
  hopV: 660,        // px/s hop (= PHYS.jumpV: apex 109 px, clears a shelf 3 rows up, never 4)
  walkOn: 40,       // px/s: walking/landing onto ice faster than this turns into a slide, slower = you stop
  buffer: 0.15,     // s: a direction/jump pressed this long before you come to rest still counts
  holdRepeat: 0.3,  // s: a direction still held this long while standing still starts the next slide (kids hold)
  resetHold: 1.0,   // s: hold ▼ this long to go back to your start spot (World 5's "go back" gesture)
  resetShow: 0.15,  // s: the go-back ring shows only after ▼ has been held this long
  respawn: 0.8,     // s: splash -> back on your last resting spot
  exitHold: 0.35,   // s: both at the way out
  arrowAfter: 40,   // s in a cave before the "who moves next" arrows
  boingT: 0.55,     // s: a head-on crash flies you both back to where your slides began
  walkBlock: 0.12,  // s: a snow walk (tap ◀/▶ on snow) ends after being blocked this long
  introLock: 0.6,   // moves wait while the level's card is up (G.introT above this)
  wobble: 0.25,     // s of wobble when you press something while sliding
  crack: 0.12,      // s after you leave thin ice until it breaks
  creak: 0.7,       // s you may stand on thin ice
  freeze: 3.4,      // s until broken ice has frozen over
  cubeV: 330,       // px/s the ice cube slides
};
// the rides
const ICE_RIDE = {
  v0: 410, slopeV: 420, vMin: 250, vMax: 700, lean: 80, brake: -130, acc: 420, // px/s: on the flat, per unit of slope, limits, ▶, ◀
  jump: 580, g: 1500, dive: 2200, hopG: 1100,  // ▲ (about 112 px high), and falling faster with ▼
  tum: 0.75, tumV: 190, inv: 1.3,              // s of tumbling, the speed left, s nothing can hit you after it
  back: 0.8,                                   // s until you are back after falling into a crevasse
  shove: 130,                                  // px/s your friend gets when you bump into them
};

/* ---------- in the caves: standing, sliding, stopping ---------- */
// where a player stands: 'snow', 'ice' (any other ground, a shelf or a head) or null (in the air)
function iceSurface(p) {
  if (!p.grounded) return null;
  const st = G.mst, cx = Math.floor((p.x + p.w / 2) / T), ty = Math.floor((p.y + p.h + 1) / T);
  if (p.tileGround && st.snow && st.snow.has(ty * st.cols + cx) && Math.abs(p.y + p.h - ty * T) < 1) return 'snow';
  return 'ice';
}
function iceProbe(p) { const pr = probe(p); p.tileGround = pr.tile; p.onPartner = pr.partner; p.onOneWay = pr.oneway; p.grounded = pr.tile || pr.partner; }
// centre the player on the tile under their middle (respects walls and the partner)
function iceSnap(p) {
  const col = Math.floor((p.x + p.w / 2) / T), tx = col * T + (T - PW) / 2;
  if (Math.abs(tx - p.x) > 0.001) moveX(p, tx - p.x);
}
// a resting player always sits in the middle of a tile; if the partner is in the way it takes the next tile away from them
// (maxStep: on snow you drift there gently instead of snapping)
function iceSettle(p, maxStep) {
  const o = other(p), col = Math.floor((p.x + p.w / 2) / T);
  let tx = col * T + (T - PW) / 2;
  if (Math.abs(tx - p.x) <= 0.5) { p.x = tx; return; }
  if (o.alive && rectHit(o, tx, p.y, PW, PH)) tx += (p.x < o.x ? -T : T);
  moveX(p, maxStep ? clamp(tx - p.x, -maxStep, maxStep) : tx - p.x);
}
// is there room to slide that way (no wall, closed gate, own-colour post or partner right next to you)?
function iceCanSlide(p, d) {
  const x0 = p.x, vx0 = p.vx, got = moveX(p, d * 10); p.x = x0; p.vx = vx0;
  return Math.abs(got) >= 9; // a resting player sits 4 px from a wall and 8 px from a partner, so < 9 px means blocked
}
// where a partner who is in the air straight up/down (no sideways speed) comes down: their feet y, or null
function iceLandFeet(o) {
  let y = o.y, vy = o.vy, dropT = o.dropT;
  const tx1 = Math.floor((o.x + 0.01) / T), tx2 = Math.floor((o.x + o.w - 0.01) / T);
  for (let n = 0; n < 360; n++) {
    vy = Math.min(vy + PHYS.g * DT, PHYS.maxFall); dropT -= DT;
    const prevBottom = y + o.h;
    y += vy * DT;
    if (vy < 0) {
      const ty = Math.floor((y + 0.001) / T);
      for (let tx = tx1; tx <= tx2; tx++) if (solidFor(tile(tx, ty), o)) { y = (ty + 1) * T; vy = 0; break; }
    } else {
      const ty = Math.floor((y + o.h - 0.001) / T), top = ty * T;
      for (let tx = tx1; tx <= tx2; tx++) {
        const ch = tile(tx, ty);
        if (solidFor(ch, o) || (ch === '=' && prevBottom <= top + 0.5 && dropT <= 0)) return top;
      }
    }
  }
  return null;
}
// a slide of p in direction d may go at most this far (px, signed) before it reaches the column a partner in the air
// will land in on p's own row; null when no such partner is ahead
function iceAirBlock(p, d) {
  const o = other(p);
  if (!o.alive || o.grounded || Math.abs(o.vx) > 0.5) return null;
  const gap = d > 0 ? o.x - (p.x + p.w) : p.x - (o.x + o.w);
  if (gap < -0.001) return null; // (already under them: carry on)
  const feet = iceLandFeet(o);
  if (feet === null || Math.abs(feet - (p.y + p.h)) > 1.5) return null;
  return d * Math.max(0, gap);
}
function iceOnPlate(p) { return G.level.plates.some(pl => rectHit(p, pl.x * T + 3, pl.y * T + 18, T - 6, 12)); }
function iceHeldDir(p, s, dt) {
  const d = (p.input.right ? 1 : 0) - (p.input.left ? 1 : 0);
  if (!d || s.dirLock) { s.heldT = 0; return false; } // (a direction held through a respawn or a room change: let go first)
  s.heldT += dt;
  return s.heldT >= ISLIDE.holdRepeat;
}
function iceRest(p, s) {
  s.heldT = 0;
  iceSnap(p); p.vx = 0; s.mode = iceSurface(p) === 'snow' ? 'free' : 'rest'; s.dir = 0; s.v = 0;
}
function iceStopSlide(p, s, why) {
  const st = G.mst, o = other(p), d = s.dir || s.lastDir || 0;
  iceProbe(p); s.heldT = 0;
  iceSnap(p); p.vx = 0; s.dir = 0; s.v = 0;
  s.mode = p.grounded ? (iceSurface(p) === 'snow' ? 'free' : 'rest') : 'hop';
  p.sx = 1.3; p.sy = 0.75;
  const fx = p.x + p.w / 2 + d * 12, fy = p.y + p.h - 6;
  if (why === 'partner') {
    st.stats.partnerStops[p.id]++; Cam.kick(d * 3, 0);
    Sfx.play('iceBump', p.id); rumble(p.id, 0.3, 0.5, 90); rumble(o.id, 0.2, 0.3, 70);
    o.sx = 1.15; o.sy = 0.88;                                     // the parked partner feels the bump too
    FX.hit(p.x + p.w / 2 + d * 13, p.y + p.h * 0.45, { k: 0.5, col: C.gold });
    st.cheerT = 1.2;                                              // the penguins cheer
  } else if (why === 'snow') {
    Sfx.play('iceSnow', p.id); puff(p.x + p.w / 2, p.y + p.h - 2, 7, 'rgba(255,255,255,0.95)');
  } else {
    Sfx.play('iceThunk', p.id); FX.shards(fx, fy, 5, '#dff4ff', d < 0 ? 0 : Math.PI); puff(fx, fy, 3, 'rgba(220,245,255,0.9)'); Cam.kick(d * 2.4, 0);
    iceCubeBump(p, d);
  }
}
function iceSplash(p) {
  if (!p.alive) return;
  const st = G.mst;
  G.falls++; st.stats.splashes[p.id]++;
  Sfx.play('splash', p.id); rumble(p.id, 0.6, 0.6, 200);
  FX.splash(p.x + p.w / 2, p.y + p.h - 4, 1.1, '#c4f0ff'); Cam.kick(0, 4);
  st.ps[p.id].splashAt = { x: p.x + p.w / 2, y: p.y + p.h, t: 0.9 };
  p.alive = false; p.respawnT = ISLIDE.respawn; p.vx = 0; p.vy = 0;
}
// a head-on crash (both sliding, towards each other): "Boing!" Both fly back to where their slides began (the respawn
// machinery: out of play for boingT, then iceRespawnAt(false) at the last resting spot). The two slides still count.
function iceBoing(p, o) {
  const st = G.mst, cx = (p.x + p.w / 2 + o.x + o.w / 2) / 2, cy = Math.min(p.y, o.y) + PH * 0.45;
  st.stats.boings++;
  Sfx.play('iceBoing', p.id); rumble(p.id, 0.4, 0.5, 120); rumble(o.id, 0.4, 0.5, 120);
  burst(cx, cy, C.gold, 8); burst(cx, cy, 'rgba(255,255,255,0.95)', 6);
  st.boingFx = { x: cx, y: cy - 22, t: 0.9 }; st.cheerT = 1.2;
  for (const q of [p, o]) {
    const s = st.ps[q.id], to = s.rest || st.sp[q.id];
    s.boing = { x0: q.x, y0: q.y, x1: to.x, y1: to.y, t: 0, face: s.dir || q.face };
    s.mode = 'hop'; s.dir = 0; s.v = 0; s.walk = 0; s.trail.length = 0;
    q.alive = false; q.respawnT = ISLIDE.boingT; q.vx = 0; q.vy = 0;
  }
}
// back to your start spot (toStart) or your last resting spot (a splash). Your start spot always wins: if your partner
// stands on it (they can only be on the start pad), they are put on their own start spot first.
function iceRespawnAt(p, toStart) {
  const st = G.mst, s = st.ps[p.id], o = other(p), sp = st.sp;
  let at = toStart ? sp[p.id] : (s.rest || sp[p.id]);
  const walled = q => {
    for (let ty = Math.floor(q.y / T); ty <= Math.floor((q.y + PH - 0.01) / T); ty++)
      for (let tx = Math.floor(q.x / T); tx <= Math.floor((q.x + PW - 0.01) / T); tx++) if (solidFor(tile(tx, ty), p)) return true;
    return false;
  };
  if (!toStart && ((o.alive && rectHit(o, at.x, at.y, PW, PH)) || walled(at))) at = sp[p.id];
  if (o.alive && rectHit(o, at.x, at.y, PW, PH)) {
    const os = st.ps[o.id];
    burst(o.x + o.w / 2, o.y + o.h / 2, 'rgba(255,255,255,0.9)', 6);
    Object.assign(o, { x: sp[o.id].x, y: sp[o.id].y, vx: 0, vy: 0, grounded: false });
    os.mode = 'hop'; os.dir = 0; os.v = 0; os.trail.length = 0; os.walk = 0; os.heldT = 0; os.dirLock = true;
  }
  Object.assign(p, { x: at.x, y: at.y, vx: 0, vy: 0, alive: true, grounded: false, jumping: false, jumpBuf: 0, pendingJump: false,
    coyote: 0, dropT: 0, sx: 0.6, sy: 1.4, lastVy: 0, carryVx: 0, offT: 0, stun: 0 });
  s.mode = 'hop'; s.dir = 0; s.v = 0; s.qDir = 0; s.qDirT = 0; s.qJump = 0; s.heldT = 0; s.dropLock = true; s.trail.length = 0;
  s.dirLock = true; s.walk = 0; s.boing = null; // (a held ◀/▶ or ▼ must be let go first: no splash → slide → splash loop)
  burst(p.x + p.w / 2, p.y + p.h / 2, 'rgba(255,255,255,0.9)', 10);
}
// is this slide blocked by the ice cube while it is moving? (at rest it is a tile like any other)
function iceCubeStop(p, dx) {
  const q = G.mst.cube; if (!q || !q.go) return dx; const x = q.x, y = q.y; if (p.y >= y + T || p.y + p.h <= y) return dx;
  if (dx > 0 && p.x + p.w <= x + 1) return Math.min(dx, Math.max(0, x - p.x - p.w)); if (dx < 0 && p.x >= x + T - 1) return Math.max(dx, Math.min(0, x + T - p.x)); return dx;
}
const iceCubeAt = (tx, ty) => { const q = G.mst.cube; return !!q && q.c === tx && q.r === ty && !q.go; };
/* where the cube goes when it is bumped: the cells it passes and how it ends. solid(c, r), floor(c, r) (solid or a shelf),
   wet(c, r), hero(c, r). The computer's copy of the rules uses this too */
function iceCubeRoute(c, r, d, solid, floor, wet, hero) {
  const out = []; let end = 'stop';
  for (let n = 0; n < 60; n++) {
    if (d) { if (solid(c + d, r) || hero(c + d, r)) break; c += d; out.push([c, r]); }
    if (!floor(c, r + 1) && !hero(c, r + 1)) { while (!floor(c, r + 1) && !hero(c, r + 1) && !wet(c, r)) { r++; out.push([c, r]); } end = wet(c, r) ? 'wet' : 'fall'; break; }
    if (!d) break;
  }
  return { out, c, r, end };
}
const iceHeroAt = (c, r) => G.players.some(p => p.alive && rectHit(p, c * T + 1, r * T + 1, T - 2, T - 2));
function iceCubeMove(q, d) {
  const L = G.level, sol = (c, r) => solidFor(tile(c, r), G.players[0]) || solidFor(tile(c, r), G.players[1]);
  L.grid[q.r][q.c] = q.wet ? 'w' : '.'; const R = iceCubeRoute(q.c, q.r, d, sol, (c, r) => sol(c, r) || tile(c, r) === '=', (c, r) => tile(c, r) === 'w', iceHeroAt);
  if (!R.out.length) { L.grid[q.r][q.c] = '%'; return false; } q.go = R.out; q.end = R.end; q.dir = d; q.vy = 0; Sfx.play('iceCube'); return true;
}
// a slide of p in direction d ended here: was it the cube?
function iceCubeBump(p, d) {
  const q = G.mst.cube; if (!q || q.go || q.wet || !d) return; const c = Math.floor((p.x + p.w / 2) / T), r = Math.floor((p.y + p.h - 1) / T);
  if (q.r === r && q.c === c + d && iceCubeMove(q, d)) { FX.hit(p.x + p.w / 2 + d * 13, p.y + 12, { k: 0.8, col: '#dff4ff', dir: d }); G.mst.stats.bumps++; Cam.kick(d * 5, 0); }
}
function iceCubeHome() {
  const q = G.mst.cube; if (!q || (q.c === q.c0 && q.r === q.r0) || iceHeroAt(q.c0, q.r0)) return;
  if (!q.go) G.level.grid[q.r][q.c] = q.wet ? 'w' : '.'; FX.smoke(q.x + 15, q.y + 15, 6, 'rgba(255,255,255,0.8)'); Object.assign(q, { c: q.c0, r: q.r0, x: q.c0 * T, y: q.r0 * T, go: null, wet: false }); G.level.grid[q.r][q.c] = '%'; FX.smoke(q.x + 15, q.y + 15, 6, 'rgba(255,255,255,0.8)');
}
function iceCubeStep(dt) {
  const q = G.mst.cube; if (!q) return;
  if (!q.go) { if (!q.wet && !iceHeroAt(q.c, q.r + 1) && !'='.includes(tile(q.c, q.r + 1)) && !solidFor(tile(q.c, q.r + 1), G.players[0])) iceCubeMove(q, 0); return; }
  let s = ISLIDE.cubeV * dt; if (q.vy) { q.vy += PHYS.g * dt; s = q.vy * dt; }
  while (s > 0 && q.go.length) {
    const [c, r] = q.go[0], dx = c * T - q.x, dy = r * T - q.y; if (dy > 0.01 && !q.vy) { q.vy = 60; s = q.vy * dt; } const d = Math.abs(dx) + Math.abs(dy), m = Math.min(s, d);
    if (dx) q.x += Math.sign(dx) * m; else q.y += Math.sign(dy) * m; s -= m; if (d - m < 0.01) { q.go.shift(); q.x = c * T; q.y = r * T; q.c = c; q.r = r; }
  }
  if (G.tickN % 4 === 0) puff(q.x + 15 - q.dir * 15, q.y + T - 2, 1, 'rgba(255,255,255,0.8)');
  if (!q.go.length) {
    q.go = null; q.vy = 0; q.wet = q.end === 'wet'; G.level.grid[q.r][q.c] = '%'; q.land = G.clock; Cam.kick(q.dir * 3, q.end === 'stop' ? 0 : 6);
    if (q.wet) { FX.splash(q.x + 15, q.y + 6, 2, '#c4f0ff'); Sfx.play('splash'); } else { FX.shards(q.x + 15 + q.dir * 14, q.y + 20, 8, ['#dff4ff', '#a8daf6']); FX.dust(q.x + 15, q.y + T, 0, 8, 'rgba(255,255,255,0.9)'); Sfx.play('iceThunk'); fxShake(0.12); }
  }
}
// thin ice: cracks under you, breaks when you have gone (or stood too long), freezes over again
function iceThinUnder(p) { if (p.tileGround) for (const q of G.mst.thin) if (!q.broken && p.x + p.w > q.x * T && p.x < q.x * T + T && Math.abs(p.y + p.h - q.y * T) < 1.5) { if (!q.on && !q.t) Sfx.play('iceCrack'); q.now = true; } }
function iceThinStep(dt) {
  for (const q of G.mst.thin) {
    if (q.broken > 0) { q.broken -= dt; if (q.broken <= 0) { if (G.players.some(p => p.alive && rectHit(p, q.x * T, q.y * T, T, T))) q.broken = 0.2; else { q.broken = 0; q.t = q.stood = 0; q.on = false; G.level.grid[q.y][q.x] = '%'; Sfx.play('iceHint'); } } q.now = false; continue; }
    if (q.now) { q.on = true; q.stood += dt; } else if (q.on) q.t += dt;
    if (q.t > ISLIDE.crack || q.stood > ISLIDE.creak) { q.broken = ISLIDE.freeze; q.at = G.clock; G.level.grid[q.y][q.x] = 'w'; Sfx.play('iceBreak'); FX.shards(q.x * T + 15, q.y * T + 4, 9, ['#f0fbff', '#bfe6fa', '#8fcdf0']); FX.splash(q.x * T + 15, q.y * T + 8, 0.7, '#c4f0ff'); Cam.kick(0, 3); }
    q.now = false;
  }
}

/* ---------- the rides ---------- */
// the height of the ride at x for hero id (0 Pip, 1 Bo): on their own rail, else on the land; null over a crevasse
function rideY(R, x, id) {
  for (const r of R.rails) if (r.who === id && x >= r.c.x0 && x <= r.c.x1) return iceCurve(r.c, x);
  for (const q of R.slabs) if (q.down && x > q.x0 && x < q.x1) return null; // (a slab of a bridge that has fallen)
  for (const c of R.land) if (x >= c.x0 && x <= c.x1) return iceCurve(c, x); return null;
}
const rideRail = (R, x, id) => R.rails.find(r => r.who === id && x >= r.c.x0 && x <= r.c.x1) || null;
// the slope there (dy / dx)
function rideSlope(R, x, id) { const a = rideY(R, x + 5, id), b = rideY(R, x - 5, id); return a === null || b === null ? 0 : (a - b) / 10; }
const rideNew = (p, v = 60) => ({ x: p.x + PW / 2, y: p.y + PH, v, vy: 0, air: false, airT: 0, tum: 0, inv: 0, duck: false, buf: 0, done: false, rot: 0, held: 0, off: 0, shoveT: 0, flip: 0, spin: 0, whee: 0 });
function rideTumble(p, r, why) {
  if (r.tum > 0 || r.inv > 0 || r.done) return; const st = G.mst; r.tum = ICE_RIDE.tum; r.inv = ICE_RIDE.inv + ICE_RIDE.tum; r.v = Math.min(r.v, ICE_RIDE.tumV); r.spin = 0; st.stats.tumbles[p.id]++; G.falls++;
  Sfx.play('iceTumble', p.id); rumble(p.id, 0.6, 0.6, 180); FX.hit(r.x, r.y - 14, { k: 0.9, col: '#ffffff' }); FX.dust(r.x, r.y, 0, 10, 'rgba(255,255,255,0.95)'); hitStop(0.05); Cam.kick(-5, 4); if (why) FX.word(why, r.x, r.y - 46, '#ffffff', 18);
}
function rideLost(p, r) { // into a crevasse
  const st = G.mst; p.alive = false; p.respawnT = ICE_RIDE.back; st.stats.tumbles[p.id]++; G.falls++; r.lostX = r.x; Sfx.play('splash', p.id); rumble(p.id, 0.8, 0.6, 220); FX.splash(r.x, r.y, 1.6, '#c4f0ff'); Cam.kick(0, 6);
}
function rideBack(p, r) { // back beside the partner (never behind the crevasse), a little up in the air
  const st = G.mst, R = st.ride, o = other(p), q = st.rd[o.id]; let x = Math.max(r.lostX, o.alive ? q.x - 40 : 0); for (let n = 0; n < 400; n++) { const a = rideY(R, x, p.id), b = rideY(R, x + 60, p.id), c = rideY(R, x - 30, p.id); if (a !== null && b !== null && c !== null && !st.ride.things.some(t => t.solid && !t.gone && Math.abs(t.x - x) < 90)) break; x += 20; }
  Object.assign(r, { x, y: rideY(R, x, p.id) - 130, v: Math.max(300, o.alive ? q.v : 300), vy: 0, air: true, tum: 0, inv: 1.6, buf: 0, held: 0, spin: 0 }); p.alive = true; p.sx = 0.6; p.sy = 1.4; FX.smoke(x, r.y - 12, 8, 'rgba(255,255,255,0.9)'); Sfx.play('iceReset', p.id);
}
function rideHero(p, r, dt) {
  const st = G.mst, R = st.ride, o = other(p), q = st.rd[o.id], inp = p.input, press = p.pendingJump; p.pendingJump = false;
  if (!p.alive) { p.respawnT -= dt; if (p.respawnT <= 0) rideBack(p, r); return; }
  if (r.done) return;
  r.buf = press ? 0.13 : r.buf - dt; r.inv = Math.max(0, r.inv - dt); r.off -= dt; r.shoveT -= dt; r.whee = Math.max(0, r.whee - dt);
  if (r.held > 0) return; // (in the yeti's paws)
  const tum = r.tum > 0; if (tum) { r.tum -= dt; r.spin += dt * 13; if (r.tum <= 0) { r.spin = 0; p.sx = 1.3; p.sy = 0.75; } }
  const s = r.air ? 0 : rideSlope(R, r.x, p.id), gap = o.alive && !q.done ? q.x - r.x : 0;
  // the speed: the land sets it, leaning changes it; whoever is behind is a little faster (and slower far in front)
  let want = clamp(ICE_RIDE.v0 + ICE_RIDE.slopeV * s + (R.fast || 0), ICE_RIDE.vMin, ICE_RIDE.vMax) + (inp.right ? ICE_RIDE.lean : 0) + (inp.left ? ICE_RIDE.brake : 0) + clamp(gap * 0.5, -70, 190); if (tum) want = ICE_RIDE.tumV; if (st.endT > 0) want = 0;
  if (!r.air) r.v = approach(r.v, want, (r.v > want ? (inp.left ? 700 : 240) : ICE_RIDE.acc) * dt); else r.v = approach(r.v, clamp(want, 300, 760), 90 * dt);
  const stop = R.stop ? R.stop[p.id] : null; if (stop !== null) r.v = Math.min(r.v, Math.sqrt(2 * 760 * Math.max(0, stop - r.x)) + 16);
  r.duck = inp.down && !tum;
  // off you go: a jump, or the land falls away under you
  const y0 = rideY(R, r.x, p.id);
  if (!r.air && r.buf > 0 && !tum && !st.endT) { r.air = true; r.buf = 0; r.airT = 0; r.vy = r.v * Math.min(s, 0.25) / Math.hypot(1, s) - ICE_RIDE.jump; r.y -= 2; Sfx.play('jump', p.id); FX.dust(r.x, r.y, -1, 5, 'rgba(255,255,255,0.9)'); p.sx = 0.8; p.sy = 1.2; st.stats.jumps[p.id]++; }
  const dx = r.air ? r.v * dt : r.v * dt / Math.hypot(1, s); r.x += dx; const y = rideY(R, r.x, p.id);
  if (!r.air) {
    const fall = y === null ? 1 : (y - r.y) / dt, vy = r.v * s; // (as steep as the land was: does it now drop faster than a fall?)
    if (y === null) { r.air = true; r.airT = 0; r.vy = Math.min(vy, 60); }
    else if (fall > vy + ICE_RIDE.g * dt * 6 && fall > 90) { r.air = true; r.airT = 0; r.vy = vy * 0.96; r.y += vy * dt; if (r.y > y) r.y = y; }
    else r.y = y;
  } else {
    r.airT += dt; r.vy = Math.min(r.vy + (ICE_RIDE.g + (inp.down ? ICE_RIDE.dive : r.vy > 0 && !inp.jump ? 260 : 0)) * dt, 1100); r.y += r.vy * dt;
    if (y !== null && r.y >= y && r.vy > -40) {
      const sl = rideSlope(R, r.x, p.id), hard = r.vy - r.v * sl; // (landing on a downhill is soft and keeps the speed)
      if (y0 === null && r.y > y + 34) { rideTumble(p, r, 'Oof!'); r.v = 210; } // (caught the edge: over it, on all fours)
      r.y = y; r.air = false; r.vy = 0; if (hard > 260) { p.sx = 1.25; p.sy = 0.76; FX.dust(r.x, r.y, 0, hard > 620 ? 12 : 6, 'rgba(255,255,255,0.95)'); Sfx.play(hard > 620 ? 'iceSnow' : 'land', p.id); Cam.kick(0, Math.min(8, hard / 110)); } if (r.airT > 0.95) { r.whee = 0.8; st.stats.big++; }
    } else if (y === null && r.y > (R.waterY(r.x) || 1e9)) { rideLost(p, r); return; }
  }
  r.rot = tum ? r.spin : approach(r.rot, r.air ? clamp(r.vy / 1500, -0.35, 0.5) : Math.atan(s), dt * (r.air ? 1.6 : 7));
  if (!r.air && G.tickN % 3 === p.id) { FX.sparks(r.x - 12, r.y, 1, '#ffffff', 3.5, 0.5, 60 + r.v * 0.3); if (inp.left && !tum) FX.dust(r.x + 10, r.y, 1, 1, 'rgba(255,255,255,0.95)'); }
  if (stop !== null && r.x >= stop - 0.6) { r.x = stop; r.v = 0; r.done = true; r.rot = 0; r.air = false; r.y = rideY(R, stop, p.id); }
  // a friend you slide into gets a shove
  if (o.alive && !q.done && !r.air && !q.air && !tum && r.shoveT <= 0 && q.x > r.x && q.x - r.x < 25 && r.v > q.v + 12 && Math.abs(r.y - q.y) < 16) { q.v = Math.min(ICE_RIDE.vMax + 80, q.v + ICE_RIDE.shove); r.v -= 40; r.shoveT = q.shoveT = 1.1; st.stats.shoves++; Sfx.play('iceBump', p.id); FX.hit((r.x + q.x) / 2, r.y - 12, { k: 0.5, col: C.gold }); o.sx = 1.25; o.sy = 0.8; q.whee = 0.6; }
}
// what stands on the ride, and what falls on it
const RIDE_HIT = { log: [15, 24], lump: [17, 26], spike: [11, 30] }; // half width, height
function rideThings(dt) {
  const st = G.mst, R = st.ride, ps = G.players, lead = Math.max(...st.rd.filter((q, k) => ps[k].alive).map(q => q.x), 0);
  for (const t of R.things) {
    if (t.gone || t.x > lead + 1300) continue;
    if (t.fall !== undefined && !t.solid) { // an icicle: shakes, drops, stands in the way
      if (t.fall === 0 && lead > t.x - 430) { t.fall = 0.001; Sfx.play('iceCrack'); } if (t.fall > 0) { t.fall += dt; if (t.fall > 0.34) { t.vy = (t.vy || 0) + 1900 * dt; t.dy += t.vy * dt; if (t.dy >= 0) { t.dy = 0; t.solid = true; Sfx.play('iceBreak'); FX.shards(t.x, t.y, 9, ['#f0fbff', '#a8daf6']); fxShake(0.12); for (const p of ps) { const r = st.rd[p.id]; if (p.alive && Math.abs(r.x - t.x) < 20 && r.y > t.y - 40) rideTumble(p, r, 'Bonk!'); } } } }
      continue;
    }
    for (const p of ps) {
      const r = st.rd[p.id]; if (!p.alive || r.done || r.held > 0 || (t.lane !== undefined && t.lane !== p.id)) continue; const dx = r.x - t.x, h = r.duck && !r.air ? 13 : 26;
      if (t.t === 'bell') { if (t.who === p.id && !t.rung && Math.abs(dx) < 24 && r.y - 26 < t.y - t.up + 18 && r.y > t.y - t.up - 34) { t.rung = true; t.at = G.clock; Sfx.play('iceBell', p.id); FX.ring(t.x, t.y - t.up, 34, PCOL[p.id], 3, 0.3); FX.sparks(t.x, t.y - t.up, 10, C.gold); st.stats.bells++; const d = t.door; if (d && d.bells.every(b => b.rung) && !d.open) { d.open = 0.001; Sfx.play('open'); } } continue; }
      if (t.t === 'door') { if (t.open || t.gone) continue; if (dx > -14 && dx < 20) { t.gone = true; t.at = G.clock; Sfx.play('iceBreak'); FX.shards(t.x, t.y - 30, 26, ['#f0fbff', '#a8daf6', '#7fbfe8'], 420); FX.boom(t.x, t.y - 34, 0.5); rideTumble(p, r, 'Crash!'); } continue; }
      if (t.t === 'man') { if (Math.abs(dx) < 17 && r.y > t.y - 40) { t.gone = true; st.stats.men++; r.v *= 0.86; Sfx.play('iceSnow', p.id); FX.smoke(t.x, t.y - 20, 14, 'rgba(255,255,255,0.95)', 12); FX.shards(t.x, t.y - 26, 10, ['#ffffff', '#dff0ff', '#ff9a3c', '#5a4034']); FX.word('Poof!', t.x, t.y - 52, '#ffffff', 17); Cam.kick(-3, 2); } continue; }
      if (t.t === 'bar') { const y = rideY(R, r.x, p.id), up = (y === null ? t.y : y) - r.y; if (Math.abs(dx) < t.w / 2 + 7 && up + h > 18 && up < 58) { rideTumble(p, r, 'Bonk!'); FX.shards(t.x, t.y - 26, 8, ['#f0fbff', '#a8daf6']); } continue; }
      const q = RIDE_HIT[t.t] || (t.solid && RIDE_HIT.spike); if (q && Math.abs(dx) < q[0] + 8 && r.y > t.y - q[1] + 3 && r.y < t.y + 30) { if (r.inv <= 0) { rideTumble(p, r); if (t.t !== 'log') { t.gone = true; FX.shards(t.x, t.y - 14, 12, ['#ffffff', '#cfeafc']); } } }
    }
    if (t.t === 'door' && t.open) t.open = Math.min(1, t.open + dt * 3.4);
  }
  // ice bridges: a slab falls a moment after the first of you has crossed it
  for (const s of R.slabs) {
    if (s.t === undefined) { if (ps.some((p, k) => p.alive && !st.rd[k].air && st.rd[k].x > s.x0 + 10 && st.rd[k].x < s.x1 + 60)) { s.t = 0; Sfx.play('iceCrack'); } } else if (!s.down) { s.t += dt; if (s.t > s.wait) { s.down = true; s.vy = 0; s.dy = 0; Sfx.play('iceBreak'); FX.shards((s.x0 + s.x1) / 2, s.y, 10, ['#f0fbff', '#a8daf6']); } } else if (s.dy < 900) { s.vy += 1300 * dt; s.dy += s.vy * dt; }
  }
}

/* ---------- the yeti ---------- */
// it wakes up when the way out of its den breaks, gallops behind the two of you, throws snowballs, stamps on the ice, and
// throws whoever it catches on ahead. It never gets over the fjord
function iceYetiStep(dt) {
  const st = G.mst, Y = st.yeti, R = st.ride, ps = G.players; if (!Y) return; Y.t += dt; Y.act = Math.max(0, Y.act - dt);
  if (Y.mode === 'wake') { if (Y.t > 1.5) { Y.mode = 'run'; Y.t = 0; Y.v = 300; Y.y = null; } return; }
  if (Y.mode === 'swim') { Y.x = approach(Y.x, R.stop[0] - 150, 620 * dt); if (st.endT > 0.9 && Math.abs(Y.x - R.stop[0] + 150) < 60) { Y.mode = 'up'; Y.t = 0; Sfx.play('iceBreak'); Sfx.play('splash'); FX.boom(Y.x, R.lakeY, 0.7); FX.shards(Y.x, R.lakeY, 24, ['#f0fbff', '#a8daf6', '#7fbfe8'], 420); FX.splash(Y.x, R.lakeY, 2.6, '#c4f0ff'); fxShake(0.3); } return; }
  if (Y.mode === 'up') return;
  const live = ps.filter(p => p.alive && !st.rd[p.id].done), rear = live.length ? live.reduce((a, p) => (st.rd[p.id].x < st.rd[a.id].x ? p : a)) : null, rx = rear ? st.rd[rear.id].x : Y.x + 300;
  if (Y.mode === 'run') {
    const far = 250 + 60 * Math.sin(Y.t * 0.9), slip = rear && st.rd[rear.id].tum > 0 && Y.t > (Y.next || 0) && rx - Y.x < 330, want = slip || Y.dash > 0 ? 640 : clamp(430 + (rx - far - Y.x) * 2.2, 260, 640); if (slip && !(Y.dash > 0)) Y.dash = 1; Y.dash = Math.max(0, (Y.dash || 0) - dt); // (you slipped: its chance)
    Y.v = approach(Y.v, want, (want > 630 ? 1700 : 900) * dt); if (Y.act > 0.9) Y.v = Math.min(Y.v, 330); Y.x += Y.v * dt;
    if (Y.x > R.leap) { Y.mode = 'leap'; Y.vy = -560; Y.v = 520; Y.t = 0; Sfx.play('iceRoar'); return; }
    const y = rideY(R, Y.x, -1); if (y !== null) { Y.air = Y.y !== null && Y.y < y - 6; if (!Y.air) { Y.y = y; Y.vy = 0; } else { Y.vy += 1500 * dt; Y.y = Math.min(y, Y.y + Y.vy * dt); } } else { if (!Y.air) { Y.air = true; Y.vy = -430; } Y.vy += 1100 * dt; Y.y += Y.vy * dt; const e = rideY(R, Y.x + 60, -1); if (e !== null && Y.y > e) Y.y = e; }
    if (rear && rx - Y.x < 58 && (st.rd[rear.id].inv <= 0.2 || Y.dash > 0) && Y.t > (Y.next || 0) && Math.abs(st.rd[rear.id].y - Y.y) < 90) { const r = st.rd[rear.id]; r.held = 0.55; r.tum = 0; Y.act = 0.9; Y.hold = rear.id; Y.dash = 0; Y.next = Y.t + 5; st.stats.caught[rear.id]++; Sfx.play('iceRoar'); FX.word('Gotcha!', r.x, r.y - 70, '#ffffff', 20); Cam.kick(-6, 0); }
    for (const p of ps) { const r = st.rd[p.id]; if (r.held > 0) { r.held -= dt; r.x = Y.x + 56; r.y = Y.y - 108 - 8 * Math.sin(r.held * 20); r.rot = Math.sin(r.held * 30) * 0.3; if (r.held <= 0) { r.held = 0; r.air = true; r.vy = -760; r.v = 760; r.inv = 1.8; r.airT = 0; r.whee = 1.2; Y.hold = -1; Sfx.play('iceWhee', p.id); FX.dust(r.x, r.y, 1, 8, 'rgba(255,255,255,0.9)'); } } }
    // the next thing it has in mind
    const lead = Math.max(...live.map(p => st.rd[p.id].x), 0); for (const e of R.events) if (!e.did && lead > e.x) { e.did = true; if (e.t === 'stomp') { Y.act = 0.7; Y.kind = 'stomp'; st.waves.push({ x: Y.x + 40, v: 830, t: 0 }); Sfx.play('iceStomp'); fxShake(0.3); Cam.kick(0, 9); FX.dust(Y.x + 40, Y.y, 0, 14, 'rgba(255,255,255,0.95)'); } else if (e.t === 'throw') { Y.act = 0.8; Y.kind = 'throw'; Sfx.play('iceRoar'); for (const dx of e.at) { const x = e.x + dx, y2 = rideY(R, x, -1); if (y2 !== null) st.balls.push({ x0: Y.x + 30, y0: Y.y - 90, x1: x, y1: y2, t: -0.12 * st.balls.length, d: 0.95 }); } } }
    return;
  }
  if (Y.mode === 'leap') { Y.vy += 1000 * dt; Y.x += Y.v * dt; Y.y += Y.vy * dt; if (Y.y > R.lakeY + 10) { Y.mode = 'swim'; Y.t = 0; Sfx.play('splash'); FX.splash(Y.x, R.lakeY, 3.4, '#c4f0ff'); FX.boom(Y.x, R.lakeY, 0.8); fxShake(0.4); Cam.kick(0, 12); st.hole = Y.x; } }
}
function rideWaves(dt) {
  const st = G.mst, R = st.ride;
  for (const w of st.waves) { w.t += dt; w.x += w.v * dt; if (G.tickN % 2 === 0) { const y = rideY(R, w.x, -1); if (y !== null) FX.dust(w.x, y, 0, 1, 'rgba(255,255,255,0.95)'); } for (const p of G.players) { const r = st.rd[p.id]; if (p.alive && !r.air && !r.held && !r.done && Math.abs(w.x - r.x) < 12) { if (r.inv <= 0) rideTumble(p, r, 'Whoops!'); } } }
  st.waves = st.waves.filter(w => w.t < 1.5);
  for (const b of st.balls) { b.t += dt; if (b.t >= b.d) { b.gone = true; Sfx.play('iceSnow'); FX.dust(b.x1, b.y1, 0, 12, 'rgba(255,255,255,0.95)'); R.things.push({ t: 'lump', x: b.x1, y: b.y1, solid: true, at: G.clock }); for (const p of G.players) { const r = st.rd[p.id]; if (p.alive && Math.abs(r.x - b.x1) < 22 && r.y > b.y1 - 40) rideTumble(p, r, 'Splat!'); } } }
  st.balls = st.balls.filter(b => !b.gone);
}

/* ---------- the way down: caves and rides, one after the other ---------- */
function iceRoom(k) { // both of you are in: the way back is snowed in
  const st = G.mst, L = G.level, D = ICE_ROOMS[k]; st.mode = 'room'; st.k = k; st.room = D; st.roomT = 0; st.moves = 0; st.goT = 0; st.ride = null; st.sp = D.sp.map(s => ({ ...s }));
  for (const [x, y] of D.shut) { L.grid[y][x] = '%'; if (k) FX.smoke(x * T + 15, y * T + 15, 5, 'rgba(255,255,255,0.95)', 13); } if (k) { Sfx.play('iceSnow'); st.shutT = G.clock; }
  st.thin = D.thin.map(([x, y]) => ({ x, y, t: 0, stood: 0, on: false, broken: 0 })); st.cube = D.cube ? { c0: D.cube[0], r0: D.cube[1], c: D.cube[0], r: D.cube[1], x: D.cube[0] * T, y: D.cube[1] * T, go: null, wet: false, dir: 1 } : null; if (st.cube) L.grid[st.cube.r][st.cube.c] = '%';
  st.guideNow = st.guideShow = null; st.guideA = 0; st.guideOn = false; st.cheerT = 0;
  G.players.forEach((p, i) => { Object.assign(p, { x: st.sp[i].x, y: st.sp[i].y, vx: 0, vy: 0, alive: true, rot: 0, pose: null, noShade: false }); iceProbe(p); });
  st.ps = G.players.map(p => ({ mode: iceSurface(p) === 'snow' ? 'free' : 'rest', dir: 0, v: 0, lastDir: 0, qDir: 0, qDirT: 0, qJump: 0, heldT: 0, prevL: true, prevR: true, prevD: true, downOk: false, dropLock: true, dirLock: k === 0, resetT: 0, rest: { x: p.x, y: p.y },
    walk: 0, walkBlockT: 0, fin: { left: false, right: false, jump: false, down: false, up: false, act: false }, boing: null, idleT: 0, wobbleT: 0, wobbleSnd: 0, blockT: 0, slideT: 0, puffT: 0, trail: [], splashAt: null }));
  st.box0 = k ? Cam.view() : null; st.boxT = 0; HUD.chapter(D.name, D.sub);
}
function iceGo(k) { // the way out breaks open: ride k
  const st = G.mst, L = G.level, D = ICE_ROOMS[k], R0 = ICE_RIDES[k]; for (const [x, y] of D.open) { L.grid[y][x] = '.'; FX.shards(x * T + 15, y * T + 15, 9, ['#f0fbff', '#bfe6fa', '#7fbfe8'], 380); } Sfx.play('iceBreak'); fxShake(0.3); Cam.punch(0.05); hitStop(0.06); Cam.lock(null);
  st.stats.roomMoves.push(st.moves); st.stats.roomTimes.push(st.roomT); st.mode = 'ride'; st.rideT = 0; st.waves = []; st.balls = []; st.endT = 0;
  st.ride = Object.assign({}, R0, { things: R0.things.map(t => Object.assign({}, t, t.fall === 0 ? { dy: -t.up, vy: 0 } : null)), slabs: R0.slabs.map(s => ({ ...s, y: rideY(R0, (s.x0 + s.x1) / 2, -1) })), events: R0.events.map(e => ({ ...e })) });
  for (const d of st.ride.things) if (d.t === 'door') { d.bells = d.bells.map(b => st.ride.things[R0.things.indexOf(b)]); d.bells.forEach(b => { b.door = d; }); }
  st.rd = G.players.map(p => rideNew(p)); if (st.cube) st.cubeAt = [st.cube.x, st.cube.y]; st.cube = null; st.thin = []; HUD.chapter(R0.name, R0.sub);
  if (R0.yeti) { st.yeti = { mode: 'wake', x: R0.yeti[0], y: R0.yeti[1], t: 0, v: 0, act: 0, hold: -1, vy: 0, air: false }; Sfx.play('iceRoar'); G.slow = 0.45; st.slowEnd = G.clock + 0.9; }
}
function iceRideStep(dt) {
  const st = G.mst, R = st.ride, ps = G.players; st.rideT += dt; if (st.slowEnd && G.clock > st.slowEnd) { G.slow = 1; st.slowEnd = 0; }
  for (const p of ps) rideHero(p, st.rd[p.id], dt);
  // two on the same spot move apart a little
  const [a, b] = st.rd; if (ps[0].alive && ps[1].alive && !a.done && !b.done && Math.abs(a.x - b.x) < 24 && Math.abs(a.y - b.y) < 20) { const s = a.x === b.x ? 1 : Math.sign(a.x - b.x); a.x += s * 26 * dt; b.x -= s * 26 * dt; }
  iceYetiStep(dt); rideThings(dt); rideWaves(dt);
  if (R.leap) for (const p of ps) { const r = st.rd[p.id]; if (!r.leapt && r.x > R.leap && p.alive && !r.held) { r.leapt = true; r.air = true; r.airT = 0; r.vy = -640; r.v = 830; r.inv = 2; r.whee = 1.6; Sfx.play('iceWhee', p.id); FX.boom(r.x, r.y, 0.5); if (!st.leapt) { st.leapt = true; G.slow = 0.4; st.slowEnd = G.clock + 1.1; Cam.punch(0.05); } } }
  for (const p of ps) if (p.alive) { const r = st.rd[p.id]; p.x = r.x - PW / 2; p.y = r.y - PH; p.vx = r.done ? 0 : r.v; p.vy = r.air ? r.vy : 0; p.grounded = !r.air; p.tileGround = !r.air; p.face = 1; }
  for (const q of Pickups.step()) { st.stats.fish++; if (!ps[q.by.id === undefined ? 0 : q.by.id]) continue; }
  if (ps.every((p, k) => p.alive && st.rd[k].done)) {
    if (st.k + 1 < ICE_ROOMS.length) iceRoom(st.k + 1);
    else { if (!st.endT) { G.slow = 1; st.slowEnd = 0; } st.endT += dt; if (st.endT > 1.7 && !st.ten) { st.ten = true; Sfx.play('win'); for (const p of ps) { p.vy = 0; } } if (st.endT > 4) { levelClear(); } }
  }
}
function iceCam(dt) {
  const st = G.mst, f = Cam.cfg; if (!f) return;
  if (st.mode === 'room') { const V = st.room.view, B = st.box0; f.zoom = V.zoom || 1; f.min = 0.86; Cam.lead = { x: V.x + V.w / 2, y: V.y + V.h / 2 }; st.boxT += dt; if (B && st.boxT < 1.1) { const u = st.boxT / 1.1, k = u * u * (3 - 2 * u), m = (a, b) => a + (b - a) * k; Cam.lock({ x: m(Math.min(B.x, V.x), V.x), y: m(Math.min(B.y, V.y), V.y), w: 0, h: 0 }); const X = m(Math.max(B.x + B.w, V.x + V.w), V.x + V.w), Y = m(Math.max(B.y + B.h, V.y + V.h), V.y + V.h); Cam.box.w = X - Cam.box.x; Cam.box.h = Y - Cam.box.y; } else Cam.lock({ x: V.x, y: V.y, w: V.w, h: V.h }); return; }
  f.zoom = 1.1; f.min = 0.78; const live = st.rd.filter((r, k) => G.players[k].alive), top = live.length ? live.reduce((a, b) => (b.x > a.x ? b : a)) : st.rd[0], L = Cam.lead || (Cam.lead = { x: top.x, y: top.y }), R = st.ride;
  const end = st.endT > 0 || (R.stop && top.x > R.stop[0] - 500), X = end ? R.stop[1] + (R.leap ? 130 : 60) : top.x + 150 + top.v * 0.55, y = rideY(R, X, -1); L.x += (X - L.x) * Math.min(1, dt * 5); L.y += (((y === null ? top.y : (y + top.y) / 2) - 30) - L.y) * Math.min(1, dt * 4);
}
MODES.ice = {
  medals: { bronze: 'Get to the lake', goals: [{ key: 'time', gold: 210, silver: 320 }, { key: 'fish', gold: 80, silver: 55, more: true, word: 'fish', text: n => `At least ${n} fish`, gap: (v, n) => `${n - v} more fish` }, { key: 'tumbles', gold: 6, silver: 15, word: 'tumble' }] },
  medalValues() { const s = G.mst.stats; return s ? { fish: s.fish, tumbles: s.tumbles[0] + s.tumbles[1] + s.splashes[0] + s.splashes[1] } : {}; },
  rand: Math.random,
  K: ISLIDE,          // (tests read the numbers)
  setup(st, L) {
    st.cols = L.cols; st.stats = { slides: [0, 0], partnerStops: [0, 0], hops: [0, 0], drops: [0, 0], splashes: [0, 0], resets: [0, 0], jumps: [0, 0], tumbles: [0, 0], caught: [0, 0], boings: 0, bumps: 0, bells: 0, men: 0, shoves: 0, big: 0, fish: 0, roomMoves: [], roomTimes: [] };
    // snow: solid like rock (the engine doesn't know 'n'), grippy on top; thin ice is solid while it is whole
    st.snow = new Set(); for (const D of ICE_ROOMS) for (const [x, y] of D.snow) { L.grid[y][x] = '%'; st.snow.add(y * st.cols + x); }
    for (const [x, y, o] of ICE_FISH) Pickups.add('icefish', x, y, o);
    st.yeti = null; st.thin = []; st.cube = null; iceRoom(0);
  },
  opening() { iceCam(0); Cam.settle(); },
  step(dt) {
    const st = G.mst, L = G.level, ps = G.players; if (!st.ps) return; iceCam(dt);
    if (st.mode === 'ride') { iceRideStep(dt); return; }
    st.roomT += dt;
    const locked = G.introT > ISLIDE.introLock; // the level's card is up: moves wait (held keys must be let go or held on)

  // 1. input: fresh presses, the ▼-hold go-back
  for (const p of ps) {
    const s = st.ps[p.id], inp = p.input;
    s.qDirT -= dt; s.qJump -= dt; s.blockT -= dt; s.wobbleSnd -= dt;
    const freshL = inp.left && !s.prevL, freshR = inp.right && !s.prevR, freshD = inp.down && !s.prevD, freshJ = p.pendingJump;
    s.prevL = inp.left; s.prevR = inp.right;
    if (inp.left || inp.right || inp.down || inp.jump || inp.up) s.idleT = 0; else s.idleT += dt;
    if (!inp.down) s.dropLock = false;
    if (!inp.left && !inp.right) s.dirLock = false;
    if (locked) {
      s.prevD = inp.down; s.qDir = 0; s.qDirT = 0; s.qJump = 0; s.heldT = 0; s.downOk = false; s.resetT = 0; p.pendingJump = false; s.walk = 0;
      if (inp.left || inp.right) s.dirLock = true; // (pressed while the card is up: let go first)
      continue;
    }
    if (freshL) { s.qDir = -1; s.qDirT = ISLIDE.buffer; }
    if (freshR) { s.qDir = 1; s.qDirT = ISLIDE.buffer; }
    if (s.mode === 'free' && p.alive && (freshL || freshR)) { s.walk = freshR ? 1 : -1; s.walkBlockT = 0; } // snow: a tap walks you on
    if (freshJ && s.mode !== 'free') { s.qJump = ISLIDE.buffer; p.pendingJump = false; }
    // pressing while sliding: "I heard you, but you're sliding!"
    if (s.mode === 'slide' && p.alive && (freshL || freshR || (freshJ && s.mode !== 'free'))) {
      s.wobbleT = ISLIDE.wobble;
      if (s.wobbleSnd <= 0) { Sfx.play('iceWobble', p.id); s.wobbleSnd = 0.3; }
    }
    // go back: hold ▼ 1 s, standing still, not on a shelf (▼ drops you there) or a button; the press must start here
    const canHold = p.alive && p.grounded && (s.mode === 'rest' || (s.mode === 'free' && Math.abs(p.vx) < 1)) && !p.onOneWay
      && !p.onPartner && !iceOnPlate(p) && !inp.left && !inp.right; // (not on a head either: "get down" isn't "go home")
    if (freshD) s.downOk = canHold;
    if (!inp.down || !canHold) s.downOk = false;
    s.prevD = inp.down;
    if (s.downOk) {
      s.resetT += dt;
      if (s.resetT >= ISLIDE.resetHold) {
        s.resetT = 0; s.downOk = false; st.stats.resets[p.id]++;
        Sfx.play('iceReset', p.id); rumble(p.id, 0, 0.3, 80);
        burst(p.x + p.w / 2, p.y + p.h / 2, 'rgba(255,255,255,0.9)', 10);
        iceRespawnAt(p, true); iceCubeHome();
      }
    } else s.resetT = 0;
  }

  // 2. buttons and gates (as in the engine's platformer tick)
  for (const pl of L.plates) {
    const was = pl.down;
    pl.down = ps.some(p => p.alive && rectHit(p, pl.x * T + 3, pl.y * T + 18, T - 6, 12)) || iceCubeAt(pl.x, pl.y);
    if (pl.down && !was) Sfx.play('press');
  }
  for (const sw of Object.values(L.sw)) {
    const want = L.plates.some(pl => pl.letter === sw.plate && pl.down);
    if (want !== sw.on) {
      const blocked = sw.tiles.some(t => iceCubeAt(t.x, t.y) || ps.some(p => p.alive && rectHit(p, t.x * T, t.y * T, T, T)));
      if (!blocked) { sw.on = want; Sfx.play(want ? 'open' : 'close'); }
    }
    sw.anim = approach(sw.anim, sw.on ? 1 : 0, dt * 7);
  }

  // 3. intents
  for (const p of ps) {
    const s = st.ps[p.id];
    if (!p.alive) { p.respawnT -= dt; if (p.respawnT <= 0) iceRespawnAt(p, false); continue; }
    if (s.mode === 'free') {
      // snow: the normal platformer controls, except that a tap of ◀/▶ keeps you walking (s.walk) until you are on the ice,
      // blocked or press the other way, and a direction held through a respawn or into the room does nothing (dirLock)
      const inp = p.input, f = s.fin;
      f.left = !locked && (s.walk ? s.walk < 0 : inp.left && !s.dirLock);
      f.right = !locked && (s.walk ? s.walk > 0 : inp.right && !s.dirLock);
      f.jump = !locked && inp.jump; f.down = !locked && inp.down; f.up = !locked && inp.up; f.act = false;
      p.input = f;
      try { control(p, dt); } finally { p.input = inp; }
      // no steering in the air, here too: a jump off the snow goes straight up and down (so nobody can jump over
      // their partner: Gavyn, Nov 2026, that was a way to get the two of you into a muddle)
      if (!p.grounded) p.vx = 0;
      continue;
    }
    s.walk = 0; p.jumpBuf = 0; // (a jump pressed during the slide must not fire as a hop on the snow)
    p.dropT -= dt; p.offT -= dt; p.stun = 0;
    if (s.mode === 'rest' && !locked) {
      p.vx = 0;
      if (!p.grounded) s.mode = 'hop';
      else {
        const q = s.qDir && s.qDirT > 0;
        if (q || iceHeldDir(p, s, dt)) {
          const d = q ? s.qDir : (p.input.right ? 1 : -1);
          if (!iceCanSlide(p, d)) {
            // pushing into something right next to you: nothing happens, no sound (a fresh press stays queued for its
            // buffer, so pushing together with a partner who is just leaving still works); you just look that way
            s.heldT = 0; p.face = d;
            if (s.blockT <= 0) { s.blockT = 0.35; p.sx = 0.9; p.sy = 1.06; }
          } else {
            s.qDir = 0; s.qDirT = 0; s.heldT = 0;
            s.mode = 'slide'; s.dir = s.lastDir = d; s.v = ISLIDE.startV; s.slideT = 0; p.face = d;
            st.stats.slides[p.id]++; st.moves++;
            Sfx.play('iceGo', p.id); p.sx = 0.85; p.sy = 1.12;
            puff(p.x + p.w / 2 - d * 10, p.y + p.h - 3, 4, 'rgba(230,248,255,0.9)');
          }
        } else if (s.qJump > 0) {
          s.qJump = 0; s.mode = 'hop'; st.stats.hops[p.id]++; st.moves++;
          jump(p, ISLIDE.hopV); p.jumping = false; // full height: no jump-cut on ice
        } else if (p.input.down && !s.dropLock && p.onOneWay && !p.onPartner) {
          s.mode = 'hop'; p.dropT = 0.2; p.grounded = false; st.stats.drops[p.id]++; st.moves++;
          Sfx.play('iceDrop', p.id); puff(p.x + p.w / 2, p.y + p.h, 5, 'rgba(230,248,255,0.9)');
        }
      }
    }
    if (s.mode === 'slide') { s.v = Math.min(ISLIDE.slideV, s.v + ISLIDE.slideAcc * dt); p.vx = s.dir * s.v; }
    else p.vx = 0;
    p.vy = Math.min(p.vy + PHYS.g * dt, PHYS.maxFall);
  }
  separate();

  // 4. sideways: whoever is in front (in their direction of travel) moves first, so two sliding together are a train
  const order = ps.slice().sort((a, b) => {
    const da = Math.sign(a.vx), db = Math.sign(b.vx);
    return da && da === db ? (da > 0 ? b.x - a.x : a.x - b.x) : 0;
  });
  for (const p of order) {
    if (!p.alive || !p.vx) continue;
    const s = st.ps[p.id];
    let want = p.vx * dt;
    // a partner in the air (a hop, a drop, a jump off the snow) who will come down on your row still counts as standing
    // there: you stop next to the spot they land on, never slide under them (Gavyn, Nov 2026: hopping let you jump
    // over each other, which made the rooms a muddle)
    const air = s.mode === 'slide' ? iceAirBlock(p, s.dir) : null;
    if (air !== null && Math.abs(air) < Math.abs(want)) want = air;
    const got = moveX(p, iceCubeStop(p, want));
    if (air !== null && s.mode === 'slide' && Math.abs(got - want) < 0.001 && Math.abs(want) < Math.abs(p.vx * dt) - 0.001) {
      iceStopSlide(p, s, 'partner');
      continue;
    }
    if (s.mode === 'slide' && Math.abs(got - want) > 0.001) {
      const o = other(p), os = st.ps[o.id];
      const byPartner = o.alive && Math.abs(s.dir > 0 ? o.x - (p.x + p.w) : p.x - (o.x + o.w)) < 0.5 && p.y < o.y + o.h && p.y + p.h > o.y;
      const partnerSlides = byPartner && os.mode === 'slide';
      // caught up with a partner sliding the same way: a train (you stop behind them when they stop). Head-on: boing!
      // Either way where you end up doesn't depend on timing: it is where a standing partner would have stopped you.
      if (partnerSlides && os.dir === s.dir) { /* the one in front sets the pace */ }
      else if (partnerSlides && os.dir === -s.dir) iceBoing(p, o);
      else iceStopSlide(p, s, byPartner ? 'partner' : 'wall');
    } else if (s.mode === 'free') {
      if (Math.abs(got - want) > 0.001) { p.vx = 0; if (s.walk && (s.walkBlockT += dt) >= ISLIDE.walkBlock) s.walk = 0; }
      else s.walkBlockT = 0;
    }
  }
  // 5. vertical: the higher player first
  const [up, lo] = ps[1].y < ps[0].y ? [ps[1], ps[0]] : [ps[0], ps[1]];
  for (const p of [up, lo]) {
    if (!p.alive) continue;
    const vy0 = p.vy;
    moveY(p, p.vy * dt);
    if (vy0 < -120 && p.vy === 0 && st.ps[p.id].mode === 'hop') { // bonked a ceiling: back down where you were
      Sfx.play('bonk', p.id); puff(p.x + p.w / 2, p.y, 3, 'rgba(255,255,255,0.85)');
    }
  }

  // 6. after moving
  for (const p of ps) {
    if (!p.alive) continue;
    const s = st.ps[p.id];
    postStep(p); iceThinUnder(p, dt); // grounded flags, landing puff/sound
    if (!p.alive) continue;
    const surf = iceSurface(p);
    if (s.mode === 'slide') {
      s.slideT += dt;
      if (surf === 'snow') iceStopSlide(p, s, 'snow');
    } else if (s.mode === 'hop') {
      if (p.grounded && p.vy >= 0) iceRest(p, s);
    } else if (s.mode === 'free' && p.grounded && surf === 'ice') {
      if (Math.abs(p.vx) >= ISLIDE.walkOn) { // walked (or jumped) off the snow onto ice: off you go
        s.mode = 'slide'; s.dir = s.lastDir = Math.sign(p.vx); s.v = Math.max(Math.abs(p.vx), ISLIDE.startV); s.slideT = 0; p.face = s.dir;
        s.qDir = 0; s.heldT = 0; st.stats.slides[p.id]++; st.moves++; Sfx.play('iceGo', p.id);
      } else iceRest(p, s);
    }
    if (s.mode === 'rest') { iceSettle(p); if (iceSurface(p) === 'snow') s.mode = 'free'; } // (settled back onto the snow: walk)
    // standing still on snow: drift to the middle of your tile too (so the start pad has tidy spots, like the ice)
    else if (s.mode === 'free' && p.grounded && surf === 'snow' && Math.abs(p.vx) < 1 && !s.walk && !p.input.left && !p.input.right) iceSettle(p, 90 * dt);
    if (s.mode === 'rest' || (s.mode === 'free' && p.grounded && surf === 'snow' && Math.abs(p.vx) < 1)) s.rest = { x: p.x, y: p.y };
    // icy water
    const tx1 = Math.floor(p.x / T), tx2 = Math.floor((p.x + p.w) / T), ty1 = Math.floor(p.y / T), ty2 = Math.floor((p.y + p.h) / T);
    for (let ty = ty1; ty <= ty2 && p.alive; ty++) for (let tx = tx1; tx <= tx2; tx++) {
      if (tile(tx, ty) === 'w' && rectHit(p, tx * T + 2, ty * T + 10, T - 4, T - 10)) { iceSplash(p); break; }
    }
    if (!p.alive) continue;
    // speed trail and little snow puffs at the feet
    if (s.mode === 'slide') {
      if ((G.tickN & 3) === 0) { s.trail.push([p.x + p.w / 2 - s.dir * 8, p.y + p.h - 5]); if (s.trail.length > 6) s.trail.shift(); }
      if (p.grounded && (s.puffT -= dt) <= 0) { s.puffT = 0.04; FX.sparks(p.x + p.w / 2 - s.dir * 9, p.y + p.h - 1, 1, '#eaf8ff', s.dir > 0 ? 3.5 : -0.35, 0.5, 0.6); puff(p.x + p.w / 2 - s.dir * 9, p.y + p.h - 1, 1, 'rgba(255,255,255,0.7)'); }
    } else if (s.trail.length && (G.tickN & 1) === 0) s.trail.shift();
  }


    iceCubeStep(dt); iceThinStep(dt);
    for (const q of Pickups.step()) st.stats.fish++;

    // 7. the way out: both of you there and standing still
    const D = st.room, inn = ps.every(p => { const c = Math.floor((p.x + p.w / 2) / T); return p.alive && p.grounded && c >= D.exit[0] && c <= D.exit[1] && Math.abs(p.y + p.h - D.exit[2] * T) < 2 && Math.abs(p.vx) < 1; });
    G.doorIn = ps.map(p => { const c = Math.floor((p.x + p.w / 2) / T); return p.alive && c >= D.exit[0] && c <= D.exit[1] && Math.abs(p.y + p.h - D.exit[2] * T) < 2; });
    st.goT = inn ? st.goT + dt : 0; if (inn && st.goT >= ISLIDE.exitHold) { iceGo(st.k); return; }

    // 8. cosmetics
    if (st.cheerT > 0) st.cheerT -= dt;
    if (st.boingFx && (st.boingFx.t -= dt) <= 0) st.boingFx = null;
    for (const p of ps) {
      const s = st.ps[p.id];
      if (s.wobbleT > 0) { s.wobbleT -= dt; p.sx = 1 + 0.08 * Math.sin(st.roomT * 40); }
      if (s.splashAt) { s.splashAt.t -= dt; if (s.splashAt.t <= 0) s.splashAt = null; }
      if (s.boing) s.boing.t += dt;
    }
    // "who moves next" arrows, once the cave has taken a while: only while both of you stand still
    st.guideNow = null;
    const solver = typeof CPU !== 'undefined' && CPU.brains.ice && CPU.brains.ice.model;
    if (solver && st.roomT >= ISLIDE.arrowAfter && G.introT <= 0 && !st.thin.some(q => q.broken) && ps.every((p, k) => p.alive && p.grounded
      && (st.ps[k].mode === 'rest' || (st.ps[k].mode === 'free' && Math.abs(p.vx) < 1)))) {
      const g = solver.guide(); // { id, a } (a: L R U D or B = hold ▼ to go back), or null while it is still thinking
      if (g) { st.guideNow = g; if (!st.guideOn) { st.guideOn = true; Sfx.play('iceHint'); } }
    }
    if (st.guideNow) { st.guideShow = st.guideNow; st.guideA = Math.min(1, st.guideA + dt * 4); } else st.guideA = Math.max(0, st.guideA - dt * 6);
  },
  stats() {
    const s = G.mst.stats; if (!s) return []; const b = s.partnerStops[0] + s.partnerStops[1], c = s.caught[0] + s.caught[1];
    return [{ label: 'Fish', value: s.fish + ' of ' + ICE_FISH.length }, { label: 'Slides', values: s.slides.slice() }, { label: 'Tumbles', values: s.tumbles.slice() },
      c ? 'The yeti caught you ' + c + (c === 1 ? ' time' : ' times') + ' and threw you on ahead.' : s.men > 5 ? 'Snowmen flattened: ' + s.men + '. Poor things.' : 'Bumped into each other ' + b + (b === 1 ? ' time' : ' times') + '. Nice parking!'];
  },
};
Sfx.extra.iceCrack = function () { [2100, 1500, 1900].forEach((f, i) => this.tone(f, 0.03, 'square', 0.022, f * 0.6, i * 0.045)); this.noise(0.12, { f: 3200, to: 1400, vol: 0.05 }); };
Sfx.extra.iceBreak = function () { this.noise(0.35, { f: 3600, to: 700, vol: 0.12 }); [1760, 2350, 1320, 2790].forEach((f, i) => this.tone(f, 0.12, 'triangle', 0.03, f * 0.8, i * 0.04)); };
Sfx.extra.iceCube = function () { this.noise(0.4, { f: 900, to: 2200, vol: 0.06 }); this.tone(220, 0.1, 'triangle', 0.07, 140); };
Sfx.extra.iceTumble = function (p) { [520, 400, 460, 300].forEach((f, i) => this.tone(f * p, 0.09, 'triangle', 0.05, f * 0.7 * p, i * 0.09)); this.noise(0.2, { f: 700, to: 300, vol: 0.09 }); };
Sfx.extra.iceWhee = function (p) { this.tone(420 * p, 0.7, 'triangle', 0.05, 1250 * p); this.tone(840 * p, 0.6, 'sine', 0.025, 2000 * p, 0.05); };
Sfx.extra.iceBell = function (p) { this.tone(1175 * p, 0.6, 'sine', 0.07); this.tone(2350 * p, 0.35, 'sine', 0.03); this.tone(3520 * p, 0.2, 'sine', 0.015); };
Sfx.extra.iceRoar = function () { this.tone(150, 0.8, 'sawtooth', 0.09, 78); this.tone(97, 0.9, 'sawtooth', 0.08, 55, 0.05); this.noise(0.8, { f: 420, to: 170, vol: 0.14 }); };
Sfx.extra.iceStomp = function () { this.tone(85, 0.35, 'sine', 0.2, 34); this.noise(0.3, { f: 300, to: 90, vol: 0.16 }); };

Sfx.extra.iceGo = function (pitch) { this.tone(520 * pitch, 0.16, 'triangle', 0.035, 900 * pitch); };
Sfx.extra.iceThunk = function () { this.tone(150, 0.08, 'triangle', 0.07, 80); this.tone(900, 0.03, 'square', 0.02, 600); };
Sfx.extra.iceBump = function (pitch) { this.tone(260 * pitch, 0.09, 'square', 0.04, 180 * pitch); this.tone(660, 0.08, 'triangle', 0.04, 990, 0.04); };
Sfx.extra.iceSnow = function () { this.tone(200, 0.12, 'sine', 0.06, 120); };
Sfx.extra.iceDrop = function (pitch) { this.tone(700 * pitch, 0.14, 'triangle', 0.04, 300 * pitch); };
Sfx.extra.iceReset = function (pitch) { [880, 660, 440].forEach((f, i) => this.tone(f * pitch, 0.08, 'triangle', 0.04, null, i * 0.05)); };
Sfx.extra.iceWobble = function (pitch) { this.tone(900 * pitch, 0.05, 'sine', 0.025, 1300 * pitch); };
Sfx.extra.iceBoing = function (pitch) { this.tone(170 * pitch, 0.2, 'square', 0.03, 430 * pitch); this.tone(430 * pitch, 0.22, 'sine', 0.06, 210 * pitch, 0.09); };
Sfx.extra.iceHint = function () { [1175, 1568].forEach((f, i) => this.tone(f, 0.12, 'sine', 0.03, null, i * 0.09)); };
