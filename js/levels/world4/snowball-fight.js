/* Pip & Bo - Level 4-2 Snowball Fight (versus): the fight itself. A new field every round (snowball-fight-fields.js), the
   pictures and the HUD in snowball-fight-view.js. */
'use strict';

/* ----- 4-2 Snowball Fight (mode 'snow'). Reworked for Gavyn (2026-11-15): "I want to be able to aim the snowball",
   no damage from falling snow, a better fort for each player, and a catch everyone knows about.
   - THROW: one snowball in hand. A tap is a quick throw, gently auto-aimed at the other player (ducking dodges it).
     HOLD throw to aim: you plant your feet (a slow shuffle), a dotted line shows exactly where it will fly, ▲ / ▼
     tilt it higher or lower (W/S, ↑/↓, the stick or d-pad, the ▲ ▼ touch buttons; jump and drop wait while you aim),
     and letting go throws it. Every aimed throw has the same speed: the angle sets how far it goes, and a high aim
     lobs over a fort wall. Your last angle is remembered. After 3.2 s of aiming your arm tires and it throws itself
     (the line shakes for the last 0.7 s).
   - CATCH: when one of the other player's snowballs is about to hit your front (under 0.45 s away), a gold "Catch!"
     bubble with your throw button pops up over your head and the snowball gets a gold ring. A press then opens your
     mittens (even with a snowball in hand) for 0.45 s, so a press while the call shows is in time; a snowball reaching your front in that time is caught: you hold
     it, and it shakes 1 snow off you. MEGA snowballs are too big to catch. With empty hands a press always tries a catch.
   - FORTS: each player has a fort: a low wall 3 bricks long with battlements, their flag, and a snowball pile
     behind it (standing at your own pile refills an empty hand almost at once). Your own snowballs fly over your own
     wall, so you can throw out from behind it, but the other player's straight throws can't get in (a lob can: the
     wall is low on purpose, a 2-high wall made a player hugging it almost impossible to hit);
     bricks chip (3 hits each), a MEGA smashes straight through. From 40 s the sun comes out and both forts melt, a
     chip off each fort's top brick every 1.3 s, so nobody can hide to the bell. Some fields have blocks of loose snow
     that belong to nobody: they stop everybody's snowballs until they break.
   - Ducking (▼ on solid ground) lets quick throws fly over you and packs a new snowball in 0.5 s; an empty hand also
     refills by itself in 1.5 s. 4 hits make a snowman. Nothing falls from the sky that can hit you (the old avalanche
     and the "hid too long" snow are gone); the flakes are only weather. The snowplough of round 4 throws you, but it
     never puts snow on you.
   Names: SNOW / snow*. ----- */
const SNOW = {
  hitsToFreeze: 4,
  tapT: 0.15, throwCD: 0.25,                              // shorter than this is a tap (quick throw); pause after a throw
  aimV: 800, aimMin: -10, aimMax: 75, aimStart: 25, aimRate: 55, // hold to aim: speed, angle range (degrees), start, tilt per s
  aimTired: 3.2, aimWarn: 0.7, aimMove: 0.4,              // held this long it throws itself (shakes for the last 0.7 s); shuffle speed
  v0: 700, a0: 6, ballG: 1000, inherit: 0.3, handX: 8, handY: 7,
  aimRange: 300, aimCap: 30, aimHead: 22,                 // quick-throw auto-aim (targets standing head height)
  r: 6, rMega: 14, giantR: 1.7, life: 4,
  refillT: 1.5, packT: 0.5, pileT: 0.15, pileR: 30,       // empty hand refills by itself / by ducking / at your pile
  duckCut: 14, catchLook: 0.45, catchWin: 0.45, catchCD: 0.95, catchThrowCD: 0.15, catchMelt: 1,
  hitKX: 220, hitKY: -180, hitStun: 0.25, hitSlide: 0.3, safeT: 0.8,
  megaKX: 520, megaKY: -380, megaStun: 0.5, megaHits: 2,
  brickHP: 3, megaFirst: 15, megaAgain: 15, pickR: 14,
  meltAt: 40, meltEvery: 1.3, sunWarn: 5,                 // the sun comes out at 40 s and melts the forts
  windA: 260, windFlip: 7, iceGrip: 0.25,
  cbHi: 0.45, cbLo: 0.30, cbMin: 4, cbR: 6, cbRefill: 0.5, hatAt: 0.5,   // comeback mittens + bobble hats
  leadSnow: 1,                                            // whoever leads by 2+ rounds starts the round with 1 snow layer on
  arcT: 1.8, hints: 2, aimHints: 3,
};
// whose fort the brick at (tx, ty) belongs to: 0, 1, or -1 for a block of loose snow that is nobody's
const snowOwner = (tx, ty) => G.mst.own[ty * 100 + tx];
// what a snowball meets at (tx, ty): the walls that keep Pip and Bo on the field are only air to it
const snowTile = (tx, ty) => { const ch = tile(tx, ty); return (tx <= SNOW_X - 1 || tx >= SNOW_X + SNOW_W) && ty < 19 && ch === '%' ? '.' : ch; };
// does a snowball thrown by k stop at (x, y)? The ground always; a brick unless it is k's own fort (your snowballs
// fly over your own wall: you throw out of your fort, theirs can't come in straight)
const snowSolidAt = (x, y, k) => { const tx = Math.floor(x / T), ty = Math.floor(y / T), ch = snowTile(tx, ty); return ch === '%' || (ch === 'P' && snowOwner(tx, ty) !== k); };
const snowGone = (x, y) => y > 24 * T + 20 || x < 30 || x > 46 * T - 30; // out of the picture
const snowCircRect = (cx, cy, r, b) => { const nx = clamp(cx, b.x, b.x + b.w), ny = clamp(cy, b.y, b.y + b.h); return (cx - nx) * (cx - nx) + (cy - ny) * (cy - ny) < r * r; };
// the body box snowballs test against: ducking removes its top 14 px
function snowBox(p) { const s = G.mst.pl && G.mst.pl[p.id], d = s && s.duck ? SNOW.duckCut : 0; return { x: p.x, y: p.y + d, w: p.w, h: p.h - d }; }
// comeback strength 0..1: whoever has landed under 45 % of this match's hits (once there are 4) gets bigger mittens
function snowCB(k) {
  const l = G.mst.landed, tot = l[0] + l[1];
  if (tot < SNOW.cbMin) return 0;
  return clamp((SNOW.cbHi - l[k] / tot) / (SNOW.cbHi - SNOW.cbLo), 0, 1);
}
const snowWind = () => (G.mst.F.wind ? SNOW.windA * G.mst.wind.k : 0);
const snowRadius = k => (SNOW.r + SNOW.cbR * G.mst.b[k]) * (G.mst.F.giant ? SNOW.giantR : 1);
const snowRefillT = k => SNOW.refillT * Math.pow(SNOW.cbRefill, G.mst.b[k]);

// where and how fast a snowball leaves the hand. ang = null: a quick throw (low and fast, gently auto-aimed at the
// other player's standing head height); a number: an aimed throw at that angle (degrees up from facing), no auto-aim
function snowLaunch(p, ang) {
  const tap = ang == null, y = p.y + SNOW.handY, v = tap ? SNOW.v0 : SNOW.aimV;
  let a = (tap ? SNOW.a0 : ang) * Math.PI / 180;
  let x = p.x + p.w / 2 + p.face * SNOW.handX;
  if (snowSolidAt(x, y, p.id)) x = p.x + p.w / 2; // hugging a wall: throw from the middle
  if (tap) {
    const q = other(p), dx = (q.x + q.w / 2 - x) * p.face, dy = (q.y + q.h - SNOW.aimHead) - y;
    if (q.alive && dx > 0 && dx < SNOW.aimRange) {
      const want = Math.atan2(-dy, dx) + SNOW.ballG * dx / (2 * v * v), cap = SNOW.aimCap * Math.PI / 180;
      a = clamp(want, a - cap, a + cap);
    }
  }
  return { x, y, vx: p.face * v * Math.cos(a) + SNOW.inherit * p.vx, vy: -v * Math.sin(a) };
}
// the flight, integrated exactly like the game, until the first ground/brick or the end of the field (planks and players ignored)
function snowPath(b0, maxT, wind, every = 1, k = -1) {
  const b = { x: b0.x, y: b0.y, vx: b0.vx, vy: b0.vy }, pts = [], n = Math.ceil(maxT / DT);
  for (let i = 1; i <= n; i++) {
    b.vy += SNOW.ballG * DT; b.vx += wind * DT; b.x += b.vx * DT; b.y += b.vy * DT;
    const end = snowGone(b.x, b.y) || snowSolidAt(b.x, b.y, k);
    if (end || i % every === 0) pts.push({ x: b.x, y: b.y, t: i * DT, end });
    if (end) break;
  }
  return pts;
}
function snowCancel(s) { s.hold = -1; s.autoT = 0; s.tickT = 0.1; }
// is player p aiming (throw held past a tap)?
const snowAiming = s => s.hold >= SNOW.tapT;
// snow flying: a splat of it, k 0.5 a puff .. 2 a MEGA; dir: which way most of it goes
function snowBurst(x, y, k = 1, dir = 0) {
  const n = Math.round(7 + 9 * k); for (let i = 0; i < n; i++) { const a = _fxR(0, 6.283), v = _fxR(60, 250) * Math.sqrt(k); fxAdd({ kind: 'dot', x, y, vx: Math.cos(a) * v + dir * 110 * k, vy: Math.sin(a) * v - 70, life: _fxR(0.35, 0.8), col: i % 3 ? '#ffffff' : '#cfe0f3', size: _fxR(1.4, 3.6) * (0.8 + 0.3 * k), grav: 760, drag: 1.6 }); }
  FX.smoke(x, y, Math.round(1 + 2 * k), 'rgba(236,244,255,0.6)', 6 + 4 * k); if (k >= 1) { FX.ring(x, y, 26 + 26 * k, '#ffffff', 3 + 3 * k, 0.3); FX.flash(x, y, 14 + 10 * k, '#ffffff', 0.07); }
}
function snowMegaAt(sp) { const st = G.mst; st.mega = { x: sp.x, y: sp.y, t: 0 }; st.megaSpawns++; if (st.seal && sp === st.megaC) { st.seal.t = 0; st.seal.up = 1; FX.splash(sp.x, sp.y + 24, 1.6, '#c8f0ff'); } Sfx.play('snowMega'); burst(sp.x, sp.y, C.gold, 12); }
function snowFx(kind, text, x, y, t, k) { G.mst.fx.push({ kind, text, x, y, t, max: t, k }); }
// the other player's snowball that will reach q's front soonest, in under catchLook s (flown with the game's own
// numbers against q's box): { b, t } or null. MEGA snowballs can't be caught, so they never count.
function snowIncoming(q) {
  const st = G.mst, wind = snowWind(), box = snowBox(q), qx = q.x + q.w / 2, dt = DT * 2;
  let best = null;
  for (const b0 of st.balls) {
    if (b0.dead || b0.k < 0 || b0.k === q.id || b0.mega) continue;
    let x = b0.x, y = b0.y, vx = b0.vx, vy = b0.vy;
    for (let t = dt; t <= SNOW.catchLook + 1e-6 && (!best || t < best.t); t += dt) {
      vy += SNOW.ballG * dt; vx += wind * dt; x += vx * dt; y += vy * dt;
      if (snowSolidAt(x, y, b0.k) || snowGone(x, y)) break;
      if (snowCircRect(x, y, b0.r, box)) {
        if (snowFront(q, x, y)) best = { b: b0, t };
        break;
      }
    }
  }
  return best;
}
// does a snowball at (x, y) reach player q from the front (or drop on their head), where open mittens can catch it?
function snowFront(q, x, y) { const qx = q.x + q.w / 2; return (x - qx) * q.face > -4 || (y < snowBox(q).y + 4 && Math.abs(x - qx) < 13); }

function snowThrow(p) {
  const st = G.mst, k = p.id, s = st.pl[k];
  const tap = !snowAiming(s), mega = s.mega;
  const l = snowLaunch(p, tap ? null : s.ang);
  if (!tap) st.aimed[k]++;
  st.balls.push({ x: l.x, y: l.y, vx: l.vx, vy: l.vy, r: mega ? SNOW.rMega : snowRadius(k), k, mega, aimed: !tap, x0: l.x, age: 0, n: 0,
    trail: [], spark: !mega && st.b[k] >= 0.3, spin: (k * 1.3 + st.throws[k] * 0.7) % 6.28 });
  if (mega) { s.mega = false; st.megaNext = Math.max(st.megaNext, st.t + (st.F.megaAgain || SNOW.megaAgain)); } else s.hand = 0;
  st.throws[k]++;
  snowCancel(s); s.cd = SNOW.throwCD;
  Sfx.play(mega || !tap ? 'snowLob' : 'snowThrow', k);
  if (!tap) rumble(k, 0.1, 0.25, 50);
  puff(l.x, l.y, 2, 'rgba(255,255,255,0.9)');
  p.sx = 1.12; p.sy = 0.9; s.thrown = 0.26; s.thrownMega = mega; if (mega) { Cam.kick(-p.face * 9, 0); FX.dust(p.x + p.w / 2, p.y + p.h - 2, -p.face, 6, 'rgba(255,255,255,0.9)'); }
}

// a snowball reached player q
function snowHit(b, q) {
  const st = G.mst, v = q.id, s = st.pl[v], qx = q.x + q.w / 2, qy = q.y + q.h / 2;
  if (s.safe > 0) { snowBurst(b.x, b.y, 0.5); Sfx.play('snowSplat'); return; } // blinking: it just splats
  if (s.catchT > 0 && b.k >= 0 && !b.mega && snowFront(q, b.x, b.y)) {
    // caught: it's yours now, and the catch shakes 1 snow off you (never a bobble hat back)
    s.hand = 1; s.catchT = 0; s.catchCD = 0; s.cd = SNOW.catchThrowCD; s.refill = s.pack = 0; s.caughtT = 0.3;
    const melt = Math.min(SNOW.catchMelt, Math.max(0, s.hits - s.hats));
    s.hits -= melt; if (melt) s.meltPop = 0.6;
    st.catches[v]++; st.caughtEver[v] = true;
    burst(b.x, b.y, C.gold, 8); FX.glint(b.x, b.y, '#fff2b8', 16); hitStop(0.05); Cam.punch(0.03);
    snowFx('catch', melt ? 'CATCH!  −1 snow' : 'CATCH!', qx, q.y - 14, 0.9, v);
    Sfx.play('snowCatch', v); rumble(v, 0.2, 0.5, 80);
    return;
  }
  const n = b.mega ? SNOW.megaHits : 1, hatsOn = Math.max(0, s.hats - s.hits);
  s.hits += n; s.lastBy = b.mega ? 'mega' : 'ball'; s.hitPop = 0.35;
  if (hatsOn > 0) { // the pom-pom pops off and soaks the hit
    burst(qx, q.y - 6, '#ffffff', 10); burst(qx, q.y - 6, PCOL[v], 4); Sfx.play('snowHat'); s.hatPop = 0.4;
  }
  const dir = Math.sign(b.vx) || (qx < G.players[b.k].x + G.players[b.k].w / 2 ? -1 : 1);
  if (b.mega) knock(q, dir * SNOW.megaKX, SNOW.megaKY, SNOW.megaStun, SNOW.hitSlide);
  else knock(q, dir * SNOW.hitKX, SNOW.hitKY, SNOW.hitStun, SNOW.hitSlide);
  s.safe = SNOW.safeT; s.hand = 1; s.refill = s.pack = 0; s.catchT = 0; // snow back: your hand refills at once
  snowCancel(s);
  // a catchable snowball got them and they have never caught one: say how (twice a match, people only)
  if (!b.mega && !st.caughtEver[v] && st.catchTip[v] < 2 && !cpuOn(v)) {
    st.catchTip[v]++;
    s.hint = { text: 'Tip: press ' + snowKey(v, 'act') + ' when “Catch!” pops up to catch it!', t: 2.4, kind: 'catch' };
  }
  if (b.k >= 0) { st.landed[b.k] += n; st.ballHits[b.k]++; if (b.mega) st.megaHits[b.k]++; rumble(b.k, 0.1, 0.3, 60); }
  const last = s.hits >= s.need; snowBurst(b.x * 0.5 + qx * 0.5, b.y * 0.5 + qy * 0.5, b.mega ? 2 : last ? 1.5 : 1, dir); st.look[b.k] = 0.9;
  if (last && !reduceMotion && !G.manual) { G.slow = 0.35; st.slowEnd = G.clock + 0.45; }
  if (b.mega) {
    burst(qx, qy, C.gold, 10); hitStop(0.09); Cam.punch(0.1); Cam.kick(dir * 18, -6); fxShake(0.24);
    Sfx.play('snowMegaHit'); rumble(v, 0.9, 0.6, 240);
  } else {
    hitStop(last ? 0.09 : 0.04); Cam.punch(last ? 0.09 : 0.035); Cam.kick(dir * 8, 0); fxShake(0.07);
    Sfx.play('snowHit'); rumble(v, 0.6, 0.4, 140);
  }
}

// a snowball went into a fort brick: chip it (a MEGA smashes it and keeps going)
function snowBrick(b, tx, ty) {
  const st = G.mst, L = G.level, key = ty * 100 + tx, x = tx * T + T / 2, y = ty * T + T / 2;
  st.brickHP[key] = (st.brickHP[key] === undefined ? SNOW.brickHP : st.brickHP[key]) - (b.mega ? 99 : 1);
  if (st.brickHP[key] <= 0) {
    L.grid[ty][tx] = '.';
    FX.shards(x, y, b.mega ? 14 : 8, ['#ffffff', '#dfeaf7', '#b9cfe8'], b.mega ? 330 : 210); FX.smoke(x, y, 6, 'rgba(255,255,255,0.85)', 11); hitStop(b.mega ? 0.05 : 0.02); fxShake(b.mega ? 0.12 : 0.04); snowPress(x, (ty + 1) * T, 26, 0, -4);
    Sfx.play('crumble');
    if (b.k >= 0) { st.bricks[b.k]++; rumble(b.k, 0.15, 0.3, 60); }
    if (b.mega) return true;
  } else { Sfx.play('crack'); FX.shards(b.x, b.y, 3, ['#ffffff', '#cfdff0'], 130); st.chip[key] = 0.18; }
  b.dead = true; snowBurst(b.x, b.y, 0.45, -Math.sign(b.vx));
  return false;
}
// a snowball hit the ground: a puff, a hole in the snow, or a white splat mark on a wall that fades
function snowSplat(b, px, py, tx, ty) {
  const st = G.mst;
  b.dead = true; snowBurst(b.x, b.y, b.mega ? 1.3 : 0.6);
  Sfx.play('snowSplat');
  const side = Math.floor(px / T) !== tx && Math.floor(py / T) === ty;
  const x = side ? (b.vx > 0 ? tx * T : (tx + 1) * T) : b.x, y = side ? b.y : (b.vy > 0 ? ty * T : (ty + 1) * T);
  if (side) { st.marks.push({ x, y, side, r: b.r, t: 1.5 }); if (st.marks.length > 12) st.marks.shift(); } else snowPress(x, y, b.mega ? 34 : 10 + b.r, 0, b.mega ? 8 : 5);
}

function snowBalls(dt) {
  const st = G.mst, wind = snowWind(), ps = G.players;
  for (const b of st.balls) {
    if (b.dead) continue;
    const px = b.x, py = b.y;
    b.age += dt; b.n++;
    b.vy += SNOW.ballG * dt; b.vx += wind * dt;
    b.x += b.vx * dt; b.y += b.vy * dt;
    if (b.n % 2 === 0) { b.trail.push({ x: px, y: py }); if (b.trail.length > 7) b.trail.shift(); }
    if (snowGone(b.x, b.y) || b.age > SNOW.life) { b.dead = true; continue; }
    const tx = Math.floor(b.x / T), ty = Math.floor(b.y / T), ch = snowTile(tx, ty);
    if (ch === 'P' && snowOwner(tx, ty) !== b.k) { if (!snowBrick(b, tx, ty)) continue; }
    else if (ch === '%') { snowSplat(b, px, py, tx, ty); continue; }
    for (const q of ps) {
      if (q.id === b.k || !q.alive) continue;
      if (snowCircRect(b.x, b.y, b.r, snowBox(q))) { b.dead = true; snowHit(b, q); break; }
    }
  }
  // Pip's and Bo's snowballs meet in the air: both burst (a MEGA wins)
  for (const a of st.balls) {
    if (a.dead || a.k !== 0) continue;
    for (const c of st.balls) {
      if (a.dead) break;
      if (c.dead || c.k !== 1) continue;
      const dx = a.x - c.x, dy = a.y - c.y, rr2 = (a.r + c.r) * (a.r + c.r);
      if (dx * dx + dy * dy >= rr2) continue;
      if (a.mega && !c.mega) c.dead = true; else if (c.mega && !a.mega) a.dead = true; else { a.dead = true; c.dead = true; }
      const mx = (a.x + c.x) / 2, my = (a.y + c.y) / 2;
      snowBurst(mx, my, 1.1); hitStop(0.03);
      snowFx('poof', 'POOF', mx, my - 10, 0.4);
      Sfx.play('snowClash');
      st.clashes++;
    }
  }
  st.balls = st.balls.filter(b => !b.dead);
}

function snowAnim(dt) {
  const st = G.mst;
  st.vt += dt;
  if (st.F.wind) st.windX += st.wind.k * dt;
  st.wind.bounce = Math.max(0, st.wind.bounce - dt); if (st.slowEnd && G.clock > st.slowEnd) { G.slow = 1; st.slowEnd = 0; }
  for (const k in st.chip) { st.chip[k] -= dt; if (st.chip[k] <= 0) delete st.chip[k]; } st.look = st.look.map(v => Math.max(0, v - dt));
  for (const m of st.marks) m.t -= dt;
  if (st.marks.length && st.marks[0].t <= 0) st.marks = st.marks.filter(m => m.t > 0);
  for (const f of st.fx) f.t -= dt;
  if (st.fx.length) st.fx = st.fx.filter(f => f.t > 0);
  if (st.mega) st.mega.t += dt;
  if (st.seal) { const S = st.seal, m = !!st.mega && st.mega.x === st.megaC.x; if (!m && S.up) { S.up = 0; S.t = 0; } S.k += ((m ? 1 : S.t < 1.5 ? 0.86 : 0) - S.k) * Math.min(1, dt * 8); } // (the seal comes up with the MEGA on its nose, claps when it is gone)
  for (const s of st.pl) {
    s.thrown = Math.max(0, s.thrown - dt); s.hitPop = Math.max(0, s.hitPop - dt); s.hatPop = Math.max(0, s.hatPop - dt); s.caughtT = Math.max(0, s.caughtT - dt);
    s.emptyT = Math.max(0, s.emptyT - dt); s.meltPop = Math.max(0, (s.meltPop || 0) - dt); s.grabT = Math.max(0, (s.grabT || 0) - dt);
    if (s.frozen) s.frozenT += dt;
    if (s.hint) { // the "make snow" bubble fades out as soon as you hold a snowball again (or wind up)
      if (s.hint.kind === 'snow' && (s.hand > 0 || s.mega || s.hold >= 0)) s.hint.t = Math.min(s.hint.t, 0.12);
      s.hint.t -= dt; if (s.hint.t <= 0) s.hint = null;
    }
  }
}

// "S to make snow!" over a player who pressed throw with empty hands (twice a match)
function snowHint(p) {
  const st = G.mst, k = p.id;
  if (st.hintShown[k] >= SNOW.hints || cpuOn(k)) return; // (the computer catches with empty hands on purpose: no key hint over it)
  st.hintShown[k]++;
  st.pl[k].hint = { text: snowKey(k, 'down') + ' to make snow, or grab some at your fort!', t: 1.6, kind: 'snow' };
}

// a key's name for a hint over a player, in their own buttons ('W', '↓', '▲' on a controller or touch)
function snowKey(k, what) {
  actKey(k);
  const d = playerDevice(k);
  if (d.kind === 'kb') return KEYCAPS[keysetFor(k)][what === 'up' ? 'jump' : what];
  return what === 'up' ? '▲' : what === 'down' ? '▼' : btnLabel(k, what);
}

// the sun melts a chip off fort k's top brick (the front one first, the flag's brick last)
function snowMeltFort(k) {
  const st = G.mst, L = G.level, left = st.forts.filter(f => f.side === k && L.grid[f.ty][f.tx] === 'P');
  if (!left.length) return;
  const top = Math.min(...left.map(f => f.ty)), row = left.filter(f => f.ty === top);
  const f = row.reduce((a, b) => (Math.abs(b.tx - 22.5) < Math.abs(a.tx - 22.5) ? b : a));
  const key = f.ty * 100 + f.tx;
  st.brickHP[key] = (st.brickHP[key] === undefined ? SNOW.brickHP : st.brickHP[key]) - 1;
  if (st.brickHP[key] > 0) return;
  L.grid[f.ty][f.tx] = '.';
  FX.smoke(f.tx * T + T / 2, f.ty * T + T / 2, 5, 'rgba(214,236,255,0.8)', 9); FX.splash(f.tx * T + T / 2, f.ty * T + T - 4, 0.5, '#bfe4ff');
  Sfx.play('snowMelt');
}

MODES.snow = {
  rand: Math.random,
  // test/bot helpers (not used by other modes)
  K: SNOW, tile: snowTile, owner: snowOwner, gone: snowGone, roadBad: (m, t) => snowRoadBad(m, t), launch: snowLaunch, path: snowPath, box: snowBox, circRect: snowCircRect, solidAt: snowSolidAt, wind: snowWind,
  aiming: snowAiming, incoming: snowIncoming,
  setup(st, L) {
    // the order of the fields: the village green first, then a fresh shuffle of three, the ice castles only at 2-2
    const mid = ['lake', 'pass', 'plough'], R = MODES.snow.rand; for (let i = mid.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [mid[i], mid[j]] = [mid[j], mid[i]]; }
    st.fields = ['green', ...mid, 'castle']; st.wind = { dir: 1, k: 1, t: 9, bounce: 0 }; st.chip = {}; st.look = [0, 0]; st.slowEnd = 0; st.swept = [0, 0]; snowField(st, 'green');
    st.landed = [0, 0]; st.ballHits = [0, 0]; st.throws = [0, 0]; st.catches = [0, 0]; st.megaHits = [0, 0]; st.bricks = [0, 0];
    st.aimed = [0, 0]; st.caughtEver = [false, false]; st.catchTip = [0, 0]; st.lastAng = [SNOW.aimStart, SNOW.aimStart];
    st.clashes = 0; st.meltRounds = 0; st.hintShown = [0, 0]; st.megaSpawns = 0; st.hatRounds = 0;
    st.vt = 0; st.windX = 0; st.sawPause = false; st.b = [0, 0];
  },
  resetRound(n, info) {
    const st = G.mst; snowField(st, st.fields[clamp(n, 1, st.fields.length) - 1]);
    st.sudden = !!info.suddenDeath;
    st.t = 0; st.balls = []; st.mega = null; st.megaNext = st.F.plough ? Infinity : st.F.megaFirst || SNOW.megaFirst;
    st.wind = { dir: MODES.snow.rand() < 0.5 ? -1 : 1, k: 0, t: SNOW.windFlip, bounce: 0 }; st.wind.k = st.wind.dir; st.chip = {}; st.look = [0, 0]; if (st.slowEnd) { G.slow = 1; st.slowEnd = 0; }
    st.melt = false; st.meltT = 0;
    st.marks = []; st.fx = []; st.sawPause = false;
    st.b = [snowCB(0), snowCB(1)];
    st.pl = [0, 1].map(k => {
      const b = st.b[k], behind = info.wins[1 - k] - info.wins[k];
      const hats = st.sudden ? 0 : b >= SNOW.hatAt ? (b >= 0.999 && behind >= 2 ? 2 : 1) : 0, ls = !st.sudden && behind <= -2 ? SNOW.leadSnow : 0;
      return { hand: 1, refill: 0, pack: 0, pile: 0, packPuff: 0, cd: 0, safe: 0, catchT: 0, catchCD: 0, caughtT: 0, emptyT: 0,
        hold: -1, autoT: 0, tickT: 0.1, ang: st.lastAng[k], mega: false, duck: false, saved: null, savedJD: null,
        hits: ls, ls, hats, need: st.sudden ? 1 : SNOW.hitsToFreeze + hats, pv: 0, lastBy: '', hitPop: 0, hatPop: 0, meltPop: 0,
        frozen: false, frozenT: 0, popped: false, hint: null, inc: null, callT: 0, callB: null, callGrace: 0, grabT: 0, thrown: 0, thrownMega: false, onSnow: true, fallV: 0 };
    });
    if (st.pl.some(s => s.hats)) st.hatRounds++;
  },
  go() {
    const st = G.mst; // comeback pops: a gold "Bobble hat!" over whoever starts the round with one, a white "Leader: 1 snow!"
    for (const p of G.players) { // over a player 2+ rounds ahead who starts with a layer on (a handicap, so not gold)
      const s = st.pl[p.id];
      if (s.hats) { snowFx('pop', s.hats > 1 ? 'Two bobble hats!' : 'Bobble hat!', 0, 0, 0.9, p.id); s.popped = true; }
      if (s.hits > 0 && !st.sudden) { snowFx('pop', 'Leader: ' + s.hits + ' snow!', 0, 0, 1.1, p.id); st.fx[st.fx.length - 1].col = '#ffffff'; s.popped = true; }
    }
  },
  pre(dt) {
    const st = G.mst;
    st.t += dt;
    if (st.sawPause) { // released throw while paused: drop that aim silently (keep the snowball)
      for (const p of G.players) { const s = st.pl[p.id]; if (s.hold >= 0 && !p.input.act) snowCancel(s); }
      st.sawPause = false;
    }
    st.b = [snowCB(0), snowCB(1)];
    for (const p of G.players) {
      const k = p.id, s = st.pl[k];
      s.cd = Math.max(0, s.cd - dt); s.safe = Math.max(0, s.safe - dt); s.catchCD = Math.max(0, s.catchCD - dt);
      if (s.catchT > 0) { s.catchT -= dt; if (s.catchT <= 0) { s.catchT = 0; Sfx.play('snowMiss', k); } }
      if (!s.popped && st.b[k] >= 0.3) { snowFx('pop', 'Snow mittens!', 0, 0, 0.9, k); s.popped = true; }
      // a snowball about to hit your front: "Catch!" shows, and the throw button opens your mittens instead
      s.inc = p.alive && !s.frozen ? snowIncoming(p) : null;
      const ready = p.stun <= 0 && s.hold < 0 && s.catchT <= 0 && s.catchCD <= 0 && !s.mega;
      if (ready && s.inc) { s.callT += dt; s.callB = s.inc.b; s.callGrace = 0.15; }
      else if (ready && s.callT > 0 && s.callGrace > 0 && s.callB && !s.callB.dead) s.callGrace -= dt; // (no flicker)
      else { s.callT = 0; s.callB = null; }
      const canCatch = s.callT > 0;
      // throw button: a fresh press starts a throw (tap) or aim (hold), or a catch; never buffered
      if (p.pendingAct) {
        p.pendingAct = false;
        if (p.alive && p.stun <= 0 && s.hold < 0) {
          const has = s.mega || s.hand > 0;
          if (canCatch || !has) {
            if (!has && !s.inc) snowHint(p);
            if (s.catchCD <= 0 && s.catchT <= 0) { s.catchT = SNOW.catchWin; s.catchCD = SNOW.catchCD; s.callT = 0; Sfx.play('snowMitts', k); }
            else { Sfx.play('snowEmpty', k); s.emptyT = 0.25; }
          } else if (s.cd <= 0) { snowCancel(s); s.hold = 0; }
        }
      }
      if (s.hold >= 0) {
        if (!p.alive || p.stun > 0) snowCancel(s); // knocked out of the aim: the snowball stays in hand
        else {
          s.hold += dt;
          if (snowAiming(s)) {
            // ▲ / ▼ tilt the throw (jump and drop wait while you aim)
            const up = !!(p.input.jump || p.input.up), dn = !!p.input.down;
            if (up !== dn) {
              const a0 = s.ang;
              s.ang = clamp(s.ang + (up ? 1 : -1) * SNOW.aimRate * dt, SNOW.aimMin, SNOW.aimMax);
              if (Math.floor(a0 / 5) !== Math.floor(s.ang / 5)) Sfx.tone((420 + 6 * s.ang) * (k ? 0.84 : 1), 0.03, 'triangle', 0.02);
            }
            s.savedJD = [p.input.jump, p.input.down]; p.input.jump = false; p.input.down = false; p.pendingJump = false;
            const warned = s.autoT > SNOW.aimTired - SNOW.aimWarn;
            s.autoT += dt;
            if (!warned && s.autoT > SNOW.aimTired - SNOW.aimWarn) { Sfx.play('snowReady', k); rumble(k, 0, 0.25, 50); }
          }
          if (!p.input.act || s.autoT >= SNOW.aimTired) { if (snowAiming(s)) st.lastAng[k] = s.ang; snowThrow(p); }
        }
      }
      // duck: on solid ground only (on a plank ▼ is left alone, so the engine drops you through)
      s.duck = p.alive && p.input.down && p.grounded && p.tileGround && !p.onOneWay && !p.onPartner && s.hold < 0 && p.stun <= 0;
      if (s.duck) { // you can still turn around while ducking, just not walk
        if (p.input.left !== p.input.right) p.face = p.input.right ? 1 : -1;
        s.saved = [p.input.left, p.input.right]; p.input.left = p.input.right = false;
      }
      // an empty hand refills by itself, faster while ducking, almost at once at your own snowball pile
      if (s.hand <= 0) {
        s.refill += dt;
        const pl = st.piles[k], atPile = pl && p.alive && p.grounded && Math.abs(p.x + p.w / 2 - pl.x) < SNOW.pileR && Math.abs(p.y + p.h - pl.y) < 4;
        s.pile = atPile ? s.pile + dt : 0;
        if (s.duck) {
          s.pack += dt; s.packPuff -= dt;
          if (s.packPuff <= 0) { s.packPuff = 0.12; puff(p.x + p.w / 2 + p.face * 9, p.y + p.h - 2, 2, 'rgba(255,255,255,0.9)'); snowPress(p.x + p.w / 2 + p.face * 11, p.y + p.h, 9, 0, 1.6); }
        } else s.pack = 0;
        if (s.pack >= SNOW.packT || s.pile >= SNOW.pileT || s.refill >= snowRefillT(k)) {
          if (s.pack >= SNOW.packT || s.pile >= SNOW.pileT) Sfx.play('snowPack', k);
          if (s.pile >= SNOW.pileT) s.grabT = 0.4;
          s.hand = 1; s.refill = s.pack = s.pile = 0;
          puff(p.x + p.w / 2 + p.face * 10, p.y + p.h * 0.5, 3, 'rgba(255,255,255,0.9)');
        }
      } else { s.refill = 0; s.pack = 0; s.pile = 0; }
      s.pv = p.vx;
    }
  },
  step(dt) {
    W4.look(dt, true);
    const st = G.mst;
    for (const p of G.players) {
      const s = st.pl[p.id];
      if (s.saved) { p.input.left = s.saved[0]; p.input.right = s.saved[1]; s.saved = null; }
      if (s.savedJD) { p.input.jump = s.savedJD[0]; p.input.down = s.savedJD[1]; s.savedJD = null; }
      if (!p.alive) continue;
      if (st.F.ice && p.grounded && Math.abs(p.y + p.h - st.floorY) < 1 && p.knockT <= 0 && p.x + p.w / 2 > (SNOW_X + st.F.ice[0]) * T && p.x + p.w / 2 < (SNOW_X + st.F.ice[1]) * T) p.vx = s.pv + (p.vx - s.pv) * SNOW.iceGrip;
      if (s.hold >= 0 && p.knockT <= 0) { const lim = PHYS.maxRun * SNOW.aimMove; p.vx = clamp(p.vx, -lim, lim); }
    }
    snowFieldStep(st, dt);
    snowBalls(dt);
    // the MEGA snowball: 15 s in, on the side of whoever took more hits this round (the middle when even; a leader's start snow does not count)
    if (!st.mega && st.t >= st.megaNext && !st.pl.some(s => s.mega) && !st.balls.some(b => b.mega)) {
      const d = (st.pl[0].hits - st.pl[0].ls) - (st.pl[1].hits - st.pl[1].ls); snowMegaAt(d === 0 ? st.megaC : st.megaSide[d > 0 ? 0 : 1]);
    }
    if (st.mega) {
      const m = st.mega, got = G.players.filter(p => p.alive && snowCircRect(m.x, m.y, SNOW.pickR, p));
      if (got.length) {
        const dd = p => Math.hypot(p.x + p.w / 2 - m.x, p.y + p.h / 2 - m.y);
        const p = got.length === 1 ? got[0] : dd(got[0]) === dd(got[1]) ? got[G.tickN & 1] : dd(got[0]) < dd(got[1]) ? got[0] : got[1];
        st.pl[p.id].mega = true; st.mega = null;
        Sfx.play('snowMega'); burst(m.x, m.y, C.gold, 14); rumble(p.id, 0.2, 0.4, 90);
      }
    }
    // the sun: from 40 s both forts melt, a chip off each one's top brick every 1.3 s (nobody can hide to the bell)
    if (st.t >= SNOW.meltAt) {
      if (!st.melt) { st.melt = true; st.meltT = SNOW.meltEvery; st.meltRounds++; Sfx.play('snowSun'); }
      st.meltT -= dt;
      if (st.meltT <= 0) { st.meltT += SNOW.meltEvery; snowMeltFort(0); snowMeltFort(1); snowMeltFort(-1); }
    }
    snowAnim(dt);
    // snowman check
    const fr = [0, 1].filter(k => st.pl[k].hits >= st.pl[k].need);
    if (!fr.length) return;
    for (const k of fr) {
      const s = st.pl[k], p = G.players[k];
      s.frozen = true; s.frozenT = 0; snowCancel(s); s.catchT = 0; s.duck = false; s.callT = 0; p.stun = 0;
      p.vx = 0; p.vy = Math.max(0, p.vy); p.knockT = 0; // a snowman stands still (no knockback flight under the banner)
      snowBurst(p.x + p.w / 2, p.y + p.h / 2, 1.8); for (let i = 0; i < 12; i++) confetti(p.x + p.w / 2, p.y);
      rumble(k, 1, 0.6, 400);
    }
    Sfx.play('snowFreeze');
    if (fr.length === 2) { matchRoundEnd(-1, 'Double snowman!'); return; }
    const v = fr[0], s = st.pl[v], name = NAMES[v];
    matchRoundEnd(1 - v, s.lastBy === 'mega' ? 'MEGA snowball! ' + name + ' is a snowman!' : name + ' is a snowman!');
  },
  idle(dt) {
    const st = G.mst; W4.hold(dt);
    if (!st.pl) return;
    snowAnim(dt);
    if (G.match && G.match.phase === 'end') { // the round is over: whatever is still flying bursts, hands relax
      if (st.balls.length) { for (const b of st.balls) puff(b.x, b.y, 4, 'rgba(255,255,255,0.9)'); st.balls = []; }
      for (const s of st.pl) { if (s.hold >= 0) snowCancel(s); s.catchT = 0; s.duck = false; s.callT = 0; s.inc = null; }
    }
  },
  timeUp() {
    const h = G.mst.pl.map(s => s.hits);
    if (h[0] === h[1]) return { winner: -1, reason: 'Snowed in!' };
    const w = h[0] < h[1] ? 0 : 1;
    return { winner: w, reason: 'Time! Less snow on ' + NAMES[w] + '!' };
  },
  tiebreak() {
    const l = G.mst.ballHits; // the same count as the "Snowball hits" tile
    return l[0] === l[1] ? -1 : { winner: l[0] > l[1] ? 0 : 1, reason: 'Most hits this match!' };
  },
  stats() {
    const st = G.mst, out = [{ label: 'Snowball hits', values: st.ballHits.slice() }, { label: 'Catches', values: st.catches.slice() },
      { label: 'Throws', values: st.throws.slice() }];
    for (const [label, v] of [['MEGA hits', st.megaHits], ['Bricks smashed', st.bricks], ['Snowploughed', st.swept]]) if (out.length < 4 && (v[0] || v[1])) out.push({ label, values: v.slice() });
    if (st.clashes) out.push('Snowball clashes: ' + st.clashes);
    return out;
  },
};
Sfx.extra.snowThrow = function (p) { this.tone(720 * p, 0.08, 'sawtooth', 0.016, 260 * p); };
Sfx.extra.snowLob = function (p) { this.tone(420 * p, 0.16, 'sawtooth', 0.018, 760 * p); };
Sfx.extra.snowReady = function (p) { this.tone(1320 * p, 0.1, 'triangle', 0.05); this.tone(1760 * p, 0.12, 'triangle', 0.04, null, 0.05); };
Sfx.extra.snowHit = function () { this.tone(1300, 0.04, 'square', 0.02, 500); this.tone(190, 0.14, 'triangle', 0.08, 70); };
Sfx.extra.snowSplat = function () { this.tone(320, 0.06, 'triangle', 0.035, 150); };
Sfx.extra.snowCatch = function (p) { this.tone(660 * p, 0.05, 'square', 0.04); this.tone(990 * p, 0.09, 'triangle', 0.045, null, 0.04); };
Sfx.extra.snowMiss = function () { this.tone(240, 0.05, 'triangle', 0.025, 200); };
Sfx.extra.snowClash = function () { this.tone(520, 0.08, 'sawtooth', 0.02, 180); this.tone(240, 0.1, 'triangle', 0.05, 120); };
Sfx.extra.snowPack = function (p) { this.tone(150, 0.05, 'triangle', 0.03, 110); this.tone(440 * p, 0.05, 'triangle', 0.03, 640 * p, 0.05); };
Sfx.extra.snowEmpty = function () { this.tone(220, 0.04, 'square', 0.02); };
Sfx.extra.snowMega = function () { [523, 784, 1047, 1568].forEach((f, i) => this.tone(f, 0.1, 'triangle', 0.05, null, i * 0.05)); };
Sfx.extra.snowMegaHit = function () { this.tone(110, 0.32, 'square', 0.06, 45); this.tone(900, 0.18, 'sawtooth', 0.02, 200); };
Sfx.extra.snowHat = function () { this.tone(880, 0.06, 'square', 0.035, 1320); };
Sfx.extra.snowFreeze = function () { [1568, 1319, 1047, 784, 1047].forEach((f, i) => this.tone(f, 0.13, 'triangle', 0.05, null, i * 0.07)); };
Sfx.extra.snowSun = function () { [784, 988, 1175, 1568].forEach((f, i) => this.tone(f, 0.14, 'triangle', 0.035, null, i * 0.07)); };
Sfx.extra.snowMelt = function () { this.tone(900, 0.06, 'sine', 0.03, 500); this.tone(700, 0.08, 'sine', 0.025, 380, 0.07); };
Sfx.extra.snowMitts = function (p) { this.tone(520 * p, 0.04, 'triangle', 0.03, 760 * p); };
Sfx.extra.snowWind = function () { this.tone(300, 0.45, 'sawtooth', 0.012, 540); };


