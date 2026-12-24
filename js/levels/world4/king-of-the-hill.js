/* Pip & Bo - Level 4-1 King of the Hill (versus). */
'use strict';

/* ---------- 4-1 King of the Hill (mode 'koth') ----------
   Stand ALONE on the flat top of the hill and your meter fills; first to 10 s wins the round (best of 5, 70 s clock).
   Everyone wears a big boxing glove: tap punch for a quick jab, hold it and the glove puffs up (charge ring fills,
   1.0 s to a MEGA), let go to throw a lunging punch. Big hits knock stars (meter seconds) out of the victim.
   Catch-up: the Comeback Glove grows on whoever has had less hill time this match; the leader flies farther.
   A new hill every round (king-of-the-hill-arenas.js): 1 the old shrine, 2-4 a shuffle of the rope bridge (giant gloves) /
   steam vents / twin peaks (the sun moves, a golden glove), 5 the eruption. Lava all round it throws you back at the
   island with your trousers on fire and costs a second. The pictures are in king-of-the-hill-view.js. */
const KOTH = {
  // round
  target: 10,          // solo hill seconds to win a round
  hotAt: 45, hotMul: 2,// after 45 s of round time, hill time counts double
  tieBand: 0.1,        // at the 70 s bell (def.match.roundTime), meters closer than this are a tied round (replayed)
  sdTarget: 3,         // target in a sudden-death replay
  zoneUp: 45,          // feet may be up to 45 px above the summit and still count
  // glove
  tapT: 0.15,          // released sooner = jab (power 0)
  chargeT: 1.0,        // hold time to full power
  fullHold: 1.5,       // full charge fires by itself after this long; the last warnT of it flashes
  warnT: 0.5,
  chargeSpeed: 0.5,    // run speed while charging (x PHYS.maxRun): the lever against always-charge (0.55 -> charger 55 %, 0.5 -> 48 %)
  wobSpeed: 0.5,       // run speed while wobbling after a big miss
  jab:  { kx: 300, ky: -200, stun: 0.14, reach: 22, cd: 0.28 },              // power 0
  full: { kx: 880, ky: -440, stun: 0.50, reach: 34, cd: 0.55, lunge: 420 },  // power 1; everything lerps by power
  lungeMin: 0.4,       // power >= 0.4: the puncher lunges (vx = face * max(|vx|, lunge * power))
  mega: 1.12,          // power exactly 1: knockback x1.12, POW!
  kxMax: 1600,         // clamp on |knockback vx| (13 px a tick: can't tunnel a 30 px tile)
  activeT: 0.10,       // a thrown punch can connect for 0.1 s (one hit at most)
  box: { back: 4, up: 12, down: 12 }, // hitbox: from 4 px inside your front edge to `reach` px ahead, 12 px above/below you
  whiffAt: 0.75, whiffT: 0.4, // a missed punch of power >= 0.75: 0.4 s wobble (half speed, can't start a punch)
  armorAt: 0.5,        // charging at >= 0.5: weaker punches push you half as far and don't stun you
  dropAt: 0.5,         // hit with power >= 0.5 (or stomped): your charge is dropped
  hitSafe: 0.2,        // after a hit's stun ends, punches under armorAt can't hit you for 0.2 s more
  clashBand: 0.2, clashKx: 300, clashKy: -200, clashStun: 0.15,
  wallMin: 420, wallBounce: 0.45, // launched into a wall faster than 420 px/s: bounce back at 45 %
  // catch-up
  kingKB: 0.5,         // knockback taken x (1 + 0.5 * meter / target): the closer to winning, the farther you fly
  steal: 2,            // meter seconds knocked out = steal * power (power >= 0.5), in half seconds
  stompSteal: 0,       // meter seconds a stomp knocks out of the one stomped (1.5 made non-stop jumping a 45 % strategy: off)
  cbHi: 0.47, cbLo: 0.30, cbMin: 5,  // comeback glove strength b: 0 at a 47 % share of match hill time, 1 at 30 %
  cbCharge: 0.5, cbKB: 1.5, cbReach: 14, cbTake: 0.8, cbDraw: 0.35, // at b = 1 (pow(x, b) for multipliers)
  // (lead review: the kid-masher won only 8 % of rounds) the comeback player also gets, all scaled by b:
  cbJab: 1.5,          // jabs that push 1.5^b farther on top of cbKB...
  cbSafe: 0.5,         // ...and from b >= 0.5 ignore the victim's hitSafe window
  cbZone: 60,          // a wider zone: up to 60 px more on each side, and the top step there counts (drawn in gold)
  cbWhiff: 0.5,        // a shorter wobble after a big miss (x0.5 at b = 1)
  cbSteal: 0.5,        // fewer stars knocked out of you (x0.5 at b = 1)
  cbRate: 1.6,         // hill time counts x1.6 at b = 1 (shown on the sign as a gold "x1.6"; playtest: 1.3 left a kid at 6-8 % of rounds)
  chargeMin: 0.45,     // the charge time never drops below 0.45 s (comeback x Mega Mitts was 0.3 s: a summit turtle won 79 %)
  stunMax: 1.15,       // never stunned for more than this in any 2 s (punch and stomp stuns are shortened to fit)
  // twists
  mitts: { charge: 0.6, kb: 1.25, reach: 10, draw: 1.4 },
  springV: 1040,
  gold: { first: 6, again: 10, kb: 1.25, steal: 1.5 },
  shrink: { to: 60 },
  idlePause: 40,       // nobody touched anything for 40 s of a live round: pause
  drawMax: 1.7,        // the glove is never drawn bigger than this (it would cover the face)
};
const KOTH_TWISTS = {
  classic: { name: 'The Old Shrine', hint: 'Stand alone on top to score!' },
  mitts: { name: 'The Rope Bridge', hint: 'Giant gloves, hot lava underneath!' },
  springs: { name: 'Steam Vents', hint: 'Ride the steam up. The big one throws you off!' },
  gold: { name: 'Twin Peaks', hint: 'Follow the sun! A golden glove waits in the middle' },
  shrink: { name: 'Eruption!', hint: 'The lava rises, the top crumbles!' },
  sd: { name: 'Sudden death!', hint: 'First to 3 seconds wins' },
};
function kothPl() {
  return { hold: -1, charge: 0, autoT: 0, tickT: 0, pulseT: 0, fullT: -1, cd: 0, act: 0, power: 0, punchGold: false, hitDone: false,
    wob: 0, safe: 0, launched: false, vxPre: 0, gold: false, b: 0, drawB: 0, cbShown: false, stuck: 0,
    punchT: 9, gs: 1, gv: 0, flyD: -1, flyX: 0, lastBy: -1, hitAt: -99, hot: 0, hurt: 9 };
}
const kothLerp = (a, b, t) => a + (b - a) * t;
const kothCharging = s => s.hold >= 0;
function kothChargeT(k) { const st = G.mst; return KOTH.chargeT * Math.max(KOTH.chargeMin, Math.pow(KOTH.cbCharge, st.pl[k].b) * (st.twist === 'mitts' ? KOTH.mitts.charge : 1)); }
function kothReach(k, pw) {
  const st = G.mst;
  return KOTH.jab.reach + (KOTH.full.reach - KOTH.jab.reach) * pw + KOTH.cbReach * st.pl[k].b + (st.twist === 'mitts' ? KOTH.mitts.reach : 0);
}
function kothBox(p, pw) {
  const r = kothReach(p.id, pw), B = KOTH.box;
  return { x: p.face > 0 ? p.x + p.w - B.back : p.x - r, y: p.y - B.up, w: r + B.back, h: p.h + B.up + B.down };
}
function kothInZone(p) {
  const st = G.mst, cx = p.x + p.w / 2, feet = p.y + p.h, x0 = st.zoneX0 + st.zx, x1 = st.zoneX1 - st.zx;
  if (!p.alive || st.sunFly > 0 || feet < st.sumTop - KOTH.zoneUp) return false;
  if (cx > x0 && cx < x1) return feet <= st.sumTop + 1;
  // the comeback glove widens your zone: the summit's edge and the top step next to it count too
  const ext = kothCbExt(p.id, st.pl[p.id].b);
  return ext > 0 && cx > x0 - ext && cx < x1 + ext && feet <= st.sumTop + T + 1;
}
// how far the comeback zone reaches past the zone's ends (b = comeback strength); in the Shrinking Hill it shrinks too,
// at half the speed (60 px -> 30 px past the shrunken ends), so the comeback player's top also gets smaller
function kothCbExt(k, b) {
  const st = G.mst;
  return KOTH.cbZone * b * (st.twist === 'shrink' ? 1 - 0.5 * st.zx / KOTH.shrink.to : 1);
}
// stun budget: how long p may be stunned from now so that no 2 s window holds more than KOTH.stunMax of stun
function kothStunCap(p, want, rem = Math.max(0, p.stun)) {
  const st = G.mst, recent = st.stunCnt[p.id] / 120;
  return Math.max(rem, Math.min(want, rem + Math.max(0, KOTH.stunMax - recent - rem)));
}
function kothPop(txt, x, y, o = {}) {
  G.mst.pops.push(Object.assign({ txt, x, y, t: 0, life: 0.8, size: 20, col: C.paper, rise: 22, big: false }, o));
}
function kothStars(x, y, n) {
  const R = MODES.koth.rand;
  for (let i = 0; i < n; i++) {
    G.mst.stars.push({ x, y, vx: (R() * 2 - 1) * 160, vy: -220 - R() * 100, t: 0, life: 0.8, rot: R() * 6, vr: (R() - 0.5) * 12 });
  }
}
// let go of a charge without punching (deflate = it was knocked out of you: sound + grey puffs)
function kothDrop(p, deflate) {
  const s = G.mst.pl[p.id];
  if (s.hold < 0) return;
  s.hold = -1; s.charge = 0; s.autoT = 0; s.fullT = -1;
  if (deflate) {
    Sfx.play('kothDeflate', p.id);
    const gx = p.x + p.w / 2 + p.face * (p.w / 2), gy = p.y + p.h * 0.55;
    puff(gx, gy, 3, 'rgba(190,186,206,0.9)');
    s.gv -= 6;
  }
}
// throw the punch: power from the hold (a tap is a jab), lunge for big ones
function kothFire(p, s) {
  const st = G.mst, k = p.id;
  const pw0 = s.hold < KOTH.tapT ? 0 : Math.min(1, s.charge);
  const gold = s.gold, pw = gold ? 1 : pw0;
  if (gold) { s.gold = false; st.goldT = KOTH.gold.again; st.goldUsed[k]++; }
  s.power = pw; s.punchGold = gold; s.act = KOTH.activeT; s.hitDone = false; s.punchT = 0;
  s.hold = -1; s.charge = 0; s.autoT = 0; s.fullT = -1;
  s.cd = kothLerp(KOTH.jab.cd, KOTH.full.cd, pw);
  if (pw >= KOTH.lungeMin) p.vx = p.face * Math.max(Math.abs(p.vx), KOTH.full.lunge * pw);
  if (pw < 0.15) Sfx.play('kothJab', k); else Sfx.play('whoosh', k);
  s.gv += 4 + 10 * pw;
  st.rs.thrown[k]++;
}
// a punch of power pw from a lands on v
function kothHit(a, v, pw, gold) {
  const st = G.mst, sa = st.pl[a.id], sv = st.pl[v.id], K = KOTH;
  const mega = pw >= 1;
  let kx = kothLerp(K.jab.kx, K.full.kx, pw), ky = kothLerp(K.jab.ky, K.full.ky, pw), stun = kothLerp(K.jab.stun, K.full.stun, pw);
  if (mega) { kx *= K.mega; ky *= K.mega; }
  let mul = (1 + K.kingKB * st.meter[v.id] / st.target) * Math.pow(K.cbKB, sa.b) * Math.pow(K.cbTake, sv.b);
  if (pw < 0.15) mul *= Math.pow(K.cbJab, sa.b);
  if (st.twist === 'mitts') mul *= K.mitts.kb;
  if (gold) mul *= K.gold.kb;
  const armored = pw < K.armorAt && kothCharging(sv) && sv.charge >= K.armorAt;
  if (armored) { mul *= 0.5; stun = 0; }
  stun = kothStunCap(v, stun);
  knock(v, a.face * Math.min(K.kxMax, kx * mul), Math.min(v.vy, ky * (0.6 + 0.4 * mul)), stun, 0);
  sv.safe = stun + K.hitSafe; sv.lastBy = a.id; sv.hitAt = G.match.roundT; sv.hurt = 0;
  if (pw >= K.lungeMin) { sv.launched = true; sv.flyD = 0; sv.flyX = v.x; }
  if (pw >= K.dropAt) kothDrop(v, true);
  // a big hit on someone who was scoring or close to winning (before its stars come out): 'Knocked off the hill!'
  if (pw >= 0.5) st.bigHit[v.id] = { t: G.match.roundT, scoring: st.state === v.id, meter: st.meter[v.id] };
  st.rs.hits[a.id]++;
  const hx = v.x + v.w / 2 - a.face * v.w * 0.4, hy = v.y + v.h * 0.5;
  sa.gv -= 5; // the glove squashes on contact
  if (armored) {
    puff(hx, hy, 4, 'rgba(255,255,255,0.9)'); Sfx.play('kothJabHit', a.id); rumble(v.id, 0.1, 0.2, 40);
  } else if (pw < 0.15) {
    puff(hx, hy, 4, 'rgba(255,255,255,0.9)'); Sfx.play('kothJabHit', a.id); rumble(v.id, 0.2, 0.3, 60);
  } else if (!mega) {
    FX.hit(hx, hy, { k: 0.45 + 0.7 * pw, col: PCOL[a.id], dir: a.face > 0 ? -0.4 : -2.74 }); kothCrowd(a.id, 0.4 + 0.4 * pw);
    if (pw >= 0.5) { kothPop('BAM!', hx, v.y - 18, { size: 24, life: 0.6 }); hitStop(0.05); Cam.kick(a.face * 10 * pw, 0); }
    fxShake(0.06 + 0.08 * pw);
    Sfx.play('kothHit', a.id);
    rumble(v.id, 0.4 + 0.4 * pw, 0.4, 120 + 100 * pw); rumble(a.id, 0.2, 0.3, 70);
  } else {
    FX.hit(hx, hy, { k: 1.7, col: C.gold, dir: a.face > 0 ? -0.4 : -2.74 }); FX.ring(hx, hy, 110, '#ffffff', 9, 0.32); FX.sparks(hx, hy, 18, '#ffe9a0', a.face > 0 ? -0.4 : -2.74, 0.5, 620); Lumen.flash('#fff2c8', 0.25);
    kothPop('POW!', hx, v.y - 26, { size: 40, col: C.gold, life: 0.8, big: true, rise: 20 }); kothCrowd(a.id, 1);
    fxShake(0.24); hitStop(0.1); Cam.punch(0.12); Cam.kick(a.face * 22, -6); if (!reduceMotion && !G.manual) { G.slow = 0.45; st.slowEnd = G.clock + 0.4; }
    Sfx.play('kothMega', a.id);
    rumble(v.id, 1.0, 0.6, 260); rumble(a.id, 0.4, 0.3, 120);
    st.megas[a.id]++; st.rs.megas[a.id]++;
  }
  // knock-out stars: meter seconds lost (in half seconds), they burst out of the victim and are gone
  if (pw >= 0.5) kothKnockOut(a, v, K.steal * pw * (gold ? K.gold.steal : 1), mega ? 54 : 44);
}
function kothKnockOut(a, v, secs, dy) {
  const st = G.mst, sv = st.pl[v.id];
  if (st.meter[v.id] <= 0 || secs <= 0) return;
  const want = Math.max(0.5, Math.round(2 * secs * (1 + (KOTH.cbSteal - 1) * sv.b)) / 2);
  const lost = Math.min(st.meter[v.id], want);
  st.meter[v.id] -= lost; st.stolen[a.id] += lost; st.rs.stolen += lost;
  st.lastSec[v.id] = Math.floor(st.meter[v.id]);
  kothStars(v.x + v.w / 2, v.y + 4, Math.max(1, Math.round(lost / 0.5)));
  const sh = Math.round(lost * 2) / 2;
  kothPop('−' + (sh % 1 ? sh.toFixed(1) : sh) + ' s', v.x + v.w / 2, v.y - dy, { size: 17, col: C.gold, life: 0.9, rise: 26, small: true });
  Sfx.play('kothStars', v.id); rumble(v.id, 0.3, 0.5, 120);
}

MODES.koth = {
  rand: Math.random,
  K: KOTH,
  inZone: p => kothInZone(p),
  reach: (k, pw) => kothReach(k, pw),
  chargeT: k => kothChargeT(k),
  setup(st, L) {
    const R = MODES.koth.rand; st.ringOuts = [0, 0]; st.dips = [0, 0]; st.fans = [0, 0]; st.round = 1; st.rs = { dips: 0 };
    kothArena(st, 'classic');
    // twist order: round 1 plain, 2-4 a fresh shuffle every match, 5 (only at 2-2) the shrinking hill
    const mid = ['mitts', 'springs', 'gold'];
    for (let i = mid.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [mid[i], mid[j]] = [mid[j], mid[i]]; }
    st.twists = ['classic', ...mid, 'shrink'];
    // match-long numbers
    st.tot = [0, 0]; st.megas = [0, 0]; st.stolen = [0, 0]; st.splats = [0, 0]; st.longest = { k: -1, d: 0 };
    st.goldUsed = [0, 0]; st.contestShown = false;
    st.pl = [kothPl(), kothPl()]; st.pops = []; st.stars = []; st.meter = [0, 0]; st.target = KOTH.target; st.zx = 0; st.twist = 'classic';
  },
  resetRound(n, info) {
    const st = G.mst;
    st.round = n;
    st.twist = st.twists[clamp(n, 1, st.twists.length) - 1];
    st.sd = !!info.suddenDeath; kothArena(st, st.twist);
    st.target = st.sd ? KOTH.sdTarget : KOTH.target;
    st.meter = [0, 0]; st.lastSec = [0, 0]; st.rt = [0, 0];
    st.hot = false; st.hotT = 0; st.zx = 0;
    st.state = -1; st.crownT = 0; st.contestT = 0; st.contestRun = 0; st.behind = [0, 0];
    st.bigHit = [{ t: -99, scoring: false, meter: 0 }, { t: -99, scoring: false, meter: 0 }];
    st.gold = null; st.goldT = st.twist === 'gold' ? KOTH.gold.first : Infinity;
    st.idleT = 0; st.sawPause = false; st.endDone = false;
    st.stunRing = [new Uint8Array(240), new Uint8Array(240)]; st.stunCnt = [0, 0]; st.stunI = 0;
    st.pl = [kothPl(), kothPl()]; st.pops = []; st.stars = [];
    st.rs = { hits: [0, 0], megas: [0, 0], thrown: [0, 0], whiffs: [0, 0], clashes: 0, splats: 0, stolen: 0, contested: 0, goldTaken: 0, stomps: [0, 0], springs: 0, dips: 0 };
    MODES.koth.comeback(0);
    for (const s of st.pl) s.drawB = s.b;
  },
  go() {
    const st = G.mst;
    for (const p of G.players) {
      const s = st.pl[p.id];
      if (s.b > 0.5 && !s.cbShown) { s.cbShown = true; kothPop('Comeback glove!', p.x + p.w / 2, p.y - 34, { size: 16, col: C.gold, life: 0.9, rise: 30, big: true }); }
    }
  },
  // comeback glove strength from each player's share of this match's solo hill time
  comeback(dt) {
    const st = G.mst, tt = st.tot[0] + st.tot[1];
    for (const p of G.players) {
      const s = st.pl[p.id];
      s.b = tt < KOTH.cbMin ? 0 : clamp((KOTH.cbHi - st.tot[p.id] / tt) / (KOTH.cbHi - KOTH.cbLo), 0, 1);
      if (dt) s.drawB += (s.b - s.drawB) * Math.min(1, dt * 4);
    }
  },
  pre(dt) {
    const st = G.mst;
    // released while paused: that charge is dropped silently, no punch (CRITIQUE C3)
    if (st.sawPause) { st.sawPause = false; for (const p of G.players) if (!p.input.act) kothDrop(p, false); }
    for (const p of G.players) {
      const k = p.id, s = st.pl[k];
      s.cd = Math.max(0, s.cd - dt); s.act = Math.max(0, s.act - dt); s.wob = Math.max(0, s.wob - dt); s.safe = Math.max(0, s.safe - dt);
      s.hurt += dt; const fresh = p.pendingAct && s.hot <= 0.6; p.pendingAct = false; // consumed every live tick: a press at a bad moment is dropped (C1)
      if (fresh && s.hold < 0 && p.alive && p.stun <= 0 && s.cd <= 0 && s.wob <= 0 && s.act <= 0) {
        s.hold = 0; s.charge = 0; s.autoT = 0; s.tickT = 0; s.pulseT = 0; s.fullT = -1;
      }
      if (s.hold >= 0) {
        if (!p.alive) kothDrop(p, false);
        else if (!p.input.act && p.stun <= 0) kothFire(p, s); // let go: check before this tick grows the hold (17 ticks = a jab)
        else {
          if (p.stun <= 0) { // the charge freezes while you're dazed
            s.hold += dt;
            const was = s.charge;
            s.charge = Math.min(1, s.charge + dt / kothChargeT(k));
            if (s.charge >= 1 && was < 1) { s.fullT = 0; Sfx.play('kothFull', k); rumble(k, 0, 0.25, 50); s.pulseT = 0.25; s.gv += 6; }
            else if (s.charge < 1 && s.hold >= KOTH.tapT) {
              s.tickT -= dt;
              if (s.tickT <= 0) { s.tickT += 0.1; Sfx.tone((300 + 400 * s.charge) * (k ? 0.84 : 1), 0.05, 'square', 0.02); }
            }
          }
          if (s.charge >= 1) {
            s.autoT += dt; s.pulseT -= dt;
            if (s.pulseT <= 0) { s.pulseT += 0.25; rumble(k, 0, 0.12, 40); }
          }
          if (s.autoT >= KOTH.fullHold) kothFire(p, s);
        }
      }
      s.vxPre = p.vx;
    }
  },
  step(dt) {
    const st = G.mst, ps = G.players, K = KOTH, m = G.match;
    kothHillStep(st, dt);
    // 1. charging / wobbling players are slow (clamped here, after the move; never in the engine)
    for (const p of ps) {
      const s = st.pl[p.id];
      if ((s.hold >= 0 || s.wob > 0) && !s.launched && s.act <= 0) {
        const lim = PHYS.maxRun * (s.hold >= 0 ? K.chargeSpeed : K.wobSpeed);
        p.vx = clamp(p.vx, -lim, lim);
      }
    }
    // 2. punches: who connects this tick
    const want = [null, null];
    for (const p of ps) {
      const s = st.pl[p.id], o = other(p), so = st.pl[o.id];
      if (s.act <= 0 || s.hitDone || !p.alive || !o.alive) continue;
      const bx = kothBox(p, s.power);
      if (!rectHit(o, bx.x, bx.y, bx.w, bx.h)) continue;
      const ignoreSafe = s.power < 0.15 && s.b >= K.cbSafe;
      if (s.power < K.armorAt && so.safe > 0 && !ignoreSafe) continue;
      want[p.id] = s.power;
    }
    if (want[0] !== null && want[1] !== null) {
      st.rs.clashes++;
      if (Math.abs(want[0] - want[1]) < K.clashBand) {
        for (const p of ps) { const s = st.pl[p.id]; knock(p, -p.face * K.clashKx, K.clashKy, K.clashStun, 0); s.hitDone = true; s.act = 0; s.gv -= 5; }
        const mx = (ps[0].x + ps[1].x + PW) / 2, my = Math.min(ps[0].y, ps[1].y) + 10;
        burst(mx, my, '#ffffff', 10); kothPop('CLASH!', mx, my - 26, { size: 20, life: 0.6 });
        Sfx.play('kothClash'); rumble(0, 0.3, 0.3, 80); rumble(1, 0.3, 0.3, 80);
      } else {
        const a = want[0] > want[1] ? 0 : 1;
        kothHit(ps[a], ps[1 - a], want[a], st.pl[a].punchGold);
        st.pl[a].hitDone = true; st.pl[1 - a].hitDone = true; st.pl[1 - a].act = 0;
      }
    } else for (const p of ps) if (want[p.id] !== null) { kothHit(p, other(p), want[p.id], st.pl[p.id].punchGold); st.pl[p.id].hitDone = true; }
    // 3. a big punch that hit nothing leaves you wobbling
    for (const p of ps) {
      const s = st.pl[p.id];
      if (s.act > 0 && s.act - dt <= 1e-9 && !s.hitDone && s.power >= K.whiffAt) {
        s.wob = K.whiffT * (1 + (K.cbWhiff - 1) * s.b); st.rs.whiffs[p.id]++; Sfx.play('kothWhiff', p.id); s.hitDone = true;
      }
    }
    // 4. wall splats, flights, safety net
    for (const p of ps) {
      const s = st.pl[p.id];
      if (!p.alive) continue;
      if (s.launched && Math.abs(s.vxPre) > K.wallMin && p.vx === 0) {
        const d = Math.sign(s.vxPre), tx = Math.floor((d > 0 ? p.x + p.w + 1 : p.x - 1) / T), ty = Math.floor((p.y + p.h / 2) / T);
        if (solidFor(tile(tx, ty), p)) {
          p.vx = -s.vxPre * K.wallBounce; p.sx = 0.6; p.sy = 1.3;
          puff(d > 0 ? p.x + p.w : p.x, p.y + p.h / 2, 8, 'rgba(255,255,255,0.9)');
          kothPop('SPLAT!', p.x + p.w / 2 - d * 30, p.y - 10, { size: 24, life: 0.6 }); FX.hit(d > 0 ? p.x + p.w : p.x, p.y + p.h / 2, { k: 0.9, col: '#ffffff' }); FX.shards(d > 0 ? p.x + p.w : p.x, p.y + 10, 8, ['#8a655c', '#6a4a48'], 200);
          fxShake(0.14);
          Sfx.play('kothSplat', p.id); rumble(p.id, 0.8, 0.4, 150);
          if (s.lastBy >= 0) st.splats[s.lastBy]++;
          st.rs.splats++;
        }
      }
      if (s.flyD >= 0) {
        s.flyD += Math.abs(p.x - s.flyX); s.flyX = p.x;
        if (p.grounded) { if (s.flyD > st.longest.d) st.longest = { k: p.id, d: s.flyD }; s.flyD = -1; }
      }
      if (s.launched && !p.grounded && Math.abs(p.vx) > 260 && (G.tickN % 6) === 0) { FX.trail(p, PCOL[p.id]); FX.smoke(p.x + p.w / 2, p.y + p.h / 2, 1, 'rgba(255,255,255,0.6)', 8); }
      if (s.hot > 0 && (G.tickN % 5) === 0) { fxAdd({ kind: 'soft', x: p.x + p.w / 2 + _fxR(-7, 7), y: p.y + p.h - 5, vx: -p.vx * 0.2 + _fxR(-20, 20), vy: _fxR(-60, -10), life: 0.4, col: ['#ffd45c', '#ff8a3c', '#e8503a'][G.tickN % 3], size: 7, grow: -6, grav: -120, drag: 2 }); FX.smoke(p.x + p.w / 2, p.y + p.h - 8, 1, 'rgba(60,46,52,0.6)', 6); }
      if (s.launched && p.grounded && p.stun <= 0) s.launched = false;
      // never stuck inside the hill (it can't happen; this is a net)
      let inside = false;
      for (let ty = Math.floor((p.y + 1) / T); ty <= Math.floor((p.y + p.h - 1) / T); ty++)
        for (let tx = Math.floor((p.x + 1) / T); tx <= Math.floor((p.x + p.w - 1) / T); tx++) if (solidFor(tile(tx, ty), p)) inside = true;
      s.stuck = inside ? s.stuck + 1 : 0;
      if (s.stuck >= 3) { s.stuck = 0; kothDrop(p, false); respawn(p); }
    }
    // 5. twists
    if (st.twist === 'springs') for (const p of ps) {
      if (!p.alive || !p.grounded) continue;
      const cx = p.x + p.w / 2;
      for (const sp of st.springs) if (Math.abs(cx - sp.x) < 13 && Math.abs(p.y + p.h - sp.y) < 0.5) {
        p.vy = -K.springV; p.grounded = false; p.jumping = false; p.coyote = 0; p.jumpBuf = 0; p.pendingJump = false; p.offT = 0.05; p.sx = 0.7; p.sy = 1.35; sp.t = 0.5; // (a jump pressed right after used to replace the launch)
        Sfx.play('boing', p.id); rumble(p.id, 0, 0.35, 70); FX.smoke(sp.x, sp.y - 8, 7, 'rgba(240,250,255,0.85)', 11);
        st.rs.springs++;
      }
    }
    for (const sp of st.springs) sp.t = Math.max(0, sp.t - dt);
    if (st.twist === 'gold') MODES.koth.goldStep(dt);
    if (st.twist === 'shrink') st.zx = st.fallN * T;
    // 6. scoring: only a player alone in the zone scores
    const z = ps.map(kothInZone), rate = st.hot ? K.hotMul : 1;
    let state = -1;
    if (z[0] && z[1]) {
      state = 2; st.rs.contested += dt; st.contestRun += dt;
      st.contestT -= dt; if (st.contestT <= 0) { st.contestT = 0.5; Sfx.play('kothContest'); }
      // the first long standoff of the match says why nobody scores (once per match)
      if (st.contestRun > 2 && !st.contestShown) { st.contestShown = true; kothPop('Both on top: no score!', st.hx, st.sumTop - 92, { size: 18, life: 1.6, rise: 12 }); }
    } else {
      st.contestT = 0; st.contestRun = 0;
      for (const p of ps) if (z[p.id]) {
        const k = p.id;
        state = k;
        st.meter[k] += dt * rate * (1 + (K.cbRate - 1) * st.pl[k].b); st.tot[k] += dt; st.rt[k] += dt;
        const sec = Math.floor(st.meter[k]);
        if (sec > st.lastSec[k]) { Sfx.tone(440 + 40 * Math.min(sec, 12), 0.05, 'triangle', st.target - sec <= 3 ? 0.05 : 0.03); }
        st.lastSec[k] = sec;
      }
    }
    if (state !== st.state) {
      if ((state === 0 || state === 1) && st.crownT <= 0) { kothCrowd(state, 0.5); Sfx.play('crown'); rumble(state, 0, 0.3, 60); st.crownT = 1; }
      st.state = state;
    }
    st.crownT -= dt;
    // "What a comeback!": you were 5 s behind someone who was close to winning
    for (const k of [0, 1]) if (st.meter[1 - k] >= 0.7 * st.target) st.behind[k] = Math.max(st.behind[k], st.meter[1 - k] - st.meter[k]);
    for (const k of [0, 1]) if (st.meter[k] >= st.target) {
      st.meter[k] = st.target;
      matchRoundEnd(k, MODES.koth.reason(k, false));
      return;
    }
    if (!st.hot && m.roundT >= K.hotAt) { st.hot = true; st.hotT = 0; Sfx.play('kothHot'); }
    // 7. comeback glove
    MODES.koth.comeback(dt);
    for (const p of ps) {
      const s = st.pl[p.id];
      if (s.b > 0.5 && !s.cbShown) { s.cbShown = true; kothPop('Comeback glove!', p.x + p.w / 2, p.y - 34, { size: 16, col: C.gold, life: 0.9, rise: 30, big: true }); }
    }
    // stunned ticks in the last 2 s (for the stun budget)
    st.stunI = (st.stunI + 1) % 240;
    for (const p of ps) { const on = p.alive && p.stun > 0 ? 1 : 0, r = st.stunRing[p.id]; st.stunCnt[p.id] += on - r[st.stunI]; r[st.stunI] = on; }
    // 8. nobody touching anything for a long time: pause the game
    if (ps.some(p => { const i = p.input; return i.left || i.right || i.jump || i.down || i.act; })) st.idleT = 0;
    else { st.idleT += dt; if (st.idleT >= K.idlePause) { st.idleT = 0; pause(); return; } }
    MODES.koth.anim(dt);
  },
  // the golden glove: appears on the side of whoever has less hill time this round; touch it to load a super punch
  goldStep(dt) {
    const st = G.mst, R = MODES.koth.rand;
    const held = st.pl.some(s => s.gold);
    if (!st.gold && !held) {
      st.goldT -= dt;
      if (st.goldT <= 0 && st.goldSpots.length) {
        const k = st.meter[0] === st.meter[1] ? (R() < 0.5 ? 0 : 1) : st.meter[0] < st.meter[1] ? 0 : 1;
        const sp = st.goldSpots.find(g => g.side === k) || st.goldSpots[0];
        st.gold = { x: sp.x, y: sp.y, t: 0 };
        burst(sp.x, sp.y, C.gold, 12); Sfx.play('ring');
      }
    }
    if (st.gold) {
      const g = st.gold;
      g.t += dt;
      const ok = G.players.filter(p => p.alive && p.stun <= 0 && rectHit(p, g.x - 13, g.y - 13, 26, 26));
      if (ok.length) {
        const p = ok.length > 1 ? ok[G.tickN & 1] : ok[0], s = st.pl[p.id];
        s.gold = true; st.gold = null; st.rs.goldTaken++;
        Sfx.play('ring', p.id); rumble(p.id, 0.2, 0.5, 120); burst(g.x, g.y, C.gold, 16);
        kothPop('Golden glove!', p.x + p.w / 2, p.y - 34, { size: 16, col: C.gold, life: 0.9, rise: 30, big: true });
      }
    }
  },
  // the round's reason line (CRITIQUE C5): how it was won, never who
  reason(k, bell) {
    const st = G.mst;
    const bh = st.bigHit[1 - k];
    if (st.behind[k] >= 5) return 'What a comeback!';
    if (bell) return 'Most hill time at the bell!';
    if (G.match.roundT - bh.t <= 2 && (bh.scoring || bh.meter >= 5)) return 'Knocked off the hill!';
    if (st.rt[1 - k] <= 0) return 'A perfect hill!';           // the loser never had the hill to themselves this round
    if (st.sd) return 'Sudden death!';
    if (st.hot) return 'Hot hill!';
    return 'King of the hill!';
  },
  timeUp() {
    const mt = G.mst.meter;
    if (Math.abs(mt[0] - mt[1]) < KOTH.tieBand) return { winner: -1, reason: 'Dead even!' };
    const k = mt[0] > mt[1] ? 0 : 1;
    return { winner: k, reason: MODES.koth.reason(k, true) };
  },
  tiebreak() {
    const t = G.mst.tot;
    if (Math.abs(t[0] - t[1]) < 0.05) return -1;
    return { winner: t[0] > t[1] ? 0 : 1, reason: 'More hill time this match!' };
  },
  // a stomp drops the charge; its stun obeys the stun budget too (a stomp needs o.stun <= 0, so nothing was left before it)
  onStomp(p, o) { const st = G.mst; o.stun = kothStunCap(o, o.stun, 0); kothDrop(o, true); st.rs.stomps[p.id]++; kothKnockOut(p, o, KOTH.stompSteal, 44); },
  onKill(p) { const s = G.mst.pl[p.id]; kothDrop(p, false); s.launched = false; s.flyD = -1; },
  // animation timers (live and frozen ticks alike)
  anim(dt) {
    const st = G.mst;
    if (st.hot) st.hotT += dt;
    st.fans[0] = Math.max(0, st.fans[0] - dt * 0.8); st.fans[1] = Math.max(0, st.fans[1] - dt * 0.8);
    for (const s of st.pl) {
      s.punchT += dt;
      if (s.fullT >= 0) s.fullT += dt;
      // the glove's size is a bouncy spring toward where it wants to be
      const want = 1 + 0.5 * (s.hold >= 0 ? s.charge : 0);
      s.gv += ((want - s.gs) * 420 - s.gv * 11) * dt;
      s.gs += s.gv * dt;
    }
    for (let i = st.pops.length - 1; i >= 0; i--) { const q = st.pops[i]; q.t += dt; if (q.t >= q.life) st.pops.splice(i, 1); }
    for (let i = st.stars.length - 1; i >= 0; i--) {
      const q = st.stars[i]; q.t += dt;
      if (q.t >= q.life) { st.stars.splice(i, 1); continue; }
      q.vy += 700 * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.rot += q.vr * dt;
    }
  },
  idle(dt) {
    const st = G.mst; W4.hold(dt);
    if (!st.pl) return;
    // the round is over: gloves deflate (no punch)
    if (G.match.phase === 'end' && !st.endDone) { st.endDone = true; for (const p of G.players) kothDrop(p, false); }
    for (const sp of st.springs) sp.t = Math.max(0, sp.t - dt); Pools.step({ onIn() {} }); if (G.match.phase === 'end' && G.match.end && G.match.end.winner >= 0) kothCrowd(G.match.end.winner, 1);
    MODES.koth.comeback(dt);
    MODES.koth.anim(dt);
  },
  stats() {
    // whole seconds; the unit is in the label ('58 s – 48 s' wraps in a 4-tile row: a C6 tile is ~150 px wide).
    // One decimal when the whole seconds are equal, so a tiebreak won on hill time matches the tile.
    const st = G.mst, close = Math.round(st.tot[0]) === Math.round(st.tot[1]);
    const out = [{ label: 'Hill time (s)', values: st.tot.map(x => close ? x.toFixed(1) : Math.round(x)) }];
    if (st.megas[0] + st.megas[1] > 0) out.push({ label: 'MEGA punches', values: st.megas.slice() });
    out.push({ label: 'Seconds stolen', values: st.stolen.map(x => Math.round(x)) });
    if (st.dips[0] + st.dips[1] > 0) out.push({ label: 'Lava baths', values: st.dips.slice() });
    if (st.ringOuts[0] + st.ringOuts[1] > 0) out.push({ label: 'Punched into the lava', values: st.ringOuts.slice() });
    if (st.splats[0] + st.splats[1] > 0) out.push({ label: 'Wall splats', values: st.splats.slice() });
    const tiles = Math.round(st.longest.d / T);
    if (st.longest.k >= 0 && tiles >= 3) out.push('Longest flight: ' + NAMES[st.longest.k] + ', ' + tiles + ' tiles');
    return out;
  },
};

// KOTH sounds (CRITIQUE C7: Sfx.extra, koth prefix)
Sfx.extra.kothFull = function (p) { this.tone(1320 * p, 0.1, 'triangle', 0.05); this.tone(1760 * p, 0.12, 'triangle', 0.04, null, 0.05); };
Sfx.extra.kothJab = function (p) { this.tone(520 * p, 0.05, 'square', 0.035, 320 * p); };
Sfx.extra.kothJabHit = function () { this.tone(240, 0.06, 'triangle', 0.07, 140); };
Sfx.extra.kothHit = function (p, id) { this.play('thwack', id); this.tone(150, 0.15, 'square', 0.04, 70); };
Sfx.extra.kothMega = function () { this.tone(1500, 0.05, 'square', 0.06, 500); this.tone(110, 0.35, 'sawtooth', 0.06, 40); this.tone(220, 0.25, 'triangle', 0.08, 70); };
Sfx.extra.kothWhiff = function (p) { this.tone(300 * p, 0.18, 'sawtooth', 0.025, 140 * p); };
Sfx.extra.kothClash = function () { this.play('clank'); this.tone(700, 0.12, 'square', 0.04, 1100); };
Sfx.extra.kothSplat = function () { this.tone(160, 0.15, 'square', 0.06, 60); this.play('bonk'); };
Sfx.extra.kothDeflate = function () { this.tone(600, 0.25, 'sine', 0.05, 150); };
Sfx.extra.kothStars = function () { [1319, 1047, 880].forEach((f, i) => this.tone(f, 0.06, 'triangle', 0.05, null, i * 0.05)); };
Sfx.extra.kothContest = function () { this.tone(150, 0.06, 'square', 0.02); };
Sfx.extra.kothHot = function () { [523, 659, 784].forEach((f, i) => this.tone(f, 0.09, 'sawtooth', 0.03, null, i * 0.06)); };

