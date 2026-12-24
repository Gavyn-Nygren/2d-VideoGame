/* Pip & Bo - Level 16-4 Sprinkle Catch (versus, World 16 Sugar Rush Factory). */
'use strict';

/* ===== 16-4 Sprinkle Catch (mode 'sprinkle', versus, best of 5) =====
   Gavyn's pick: "catch falling candy in your basket, while giant gobstoppers bounce you around."
   One candy-land arena on a single screen, side view. def.ownStep: this mode runs its own small platformer on the two
   player bodies (G.players: the framework draws them, their name tags and speech bubbles), the candy, the gobstoppers
   and the picture.
     move    ◀ ▶ run, ▲ jumps (hold for a full jump), hold ▼ on a wafer to drop through it. Wafers are one-way: jump up
             through them from below.
     catch   everybody carries a basket on their head. Candy that drops into it is yours: gumdrop 1, sprinkle 1,
             peppermint 2, cupcake 3, golden candy 5. Falling candy drops past the wafers (so you can catch it up
             there early, or below); candy that hits your body bounces off, and candy that reaches the floor goes
             "plop" and is gone.
     bump    the action: a short hip-bump dash (also in the air, once per jump). Bump the other one and they spill
             their last candy ("Bump!"); after any knock you get a short bubble shield, so nobody can be bumped twice in
             a row (2.5 s after a bump). Two bumps head-on just boing apart. The bumped one gets the first second to
             scoop the spilled candy back (the bumper can't), and players squeeze past each other, so nobody can be
             boxed in or bumped over and over (review fix: a player who only chased and bumped used to beat Hard).
   Giant gobstoppers drop in now and then and bounce round the arena. Getting bonked is a soft "Boing!": you fly back,
   see stars for a moment and spill a few candies. Spilled candy lies on the floor for a few seconds and either player
   can scoop it up by walking over it (or catch it in the air). When a gobstopper is done it pops into candy.
   A giant sprinkle shaker slides along a licorice rail above the arena and drops the candy: watch where it stops and
   shakes. A round lasts 35 s (clock under the match score, ticks in the last 5 s); most candy points win the round.
   Rounds: round 1 is Sweet Start (plain); rounds 2-5 are four of Sprinkle Storm (bursts of tiny sprinkles), Jelly Floor
   (bouncy floor, hold ▼ to land softly), Conveyor Floor (the floor slides and flips direction, with warning arrows),
   Mega Gobstopper (one giant one all round), Cake Tiers (a tiered cake stand and shelves to climb) and Gumdrop Rain
   (a cloud rains gumdrops everywhere; they bounce once), shuffled per match.
   Ties: a tied round is replayed; on a second tie in a row the most golden candy this match wins it, then the most
   candy this match; still level, a Golden Drop sudden-death round: golden candy only, first catch wins.
   Catch-up help, always gold and announced: whoever trails in rounds gets a Gold basket (half again as wide); 2+ rounds
   behind also a candy magnet that pulls nearby candy into it. With 12 s left, a player 6+ points behind gets a golden
   candy dropped right over their head ("Golden candy for Bo!"), which either player can still catch.
   Every top-level name is prefixed sprinkle / SPRINKLE, every sound is Sfx.extra.sprinkle*. Rule randomness only from
   MODES.sprinkle.rand; looks use their own sprinkleVR. */

const SPRINKLE = {
  floorY: 480, wallL: 12, wallR: 948, spawnY: 146, ceilY: 132,
  vRun: 230, accG: 2400, fricG: 2600, accA: 1700, fricA: 600,   // running (same feel as the platform levels)
  g: 2000, jumpV: 700, cut: 0.45, maxFall: 900, coyote: 0.08, buffer: 0.12, dropT: 0.24,
  jellyJump: 1.14, jellyK: 0.72, jellyMax: 860,                   // Jelly Floor: jumps go higher, landings bounce (smaller each time)
  dashV: 470, dashT: 0.16, dashCD: 1.1,                            // the hip bump
  bumpV: 330, bumpLift: 260, bumpStun: 0.35, shieldT: 2.5, gobShield: 1.7,
  bumpLock: 1.0,   // the bumper can't scoop the candy its own bump knocked out for this long (the bumped one gets first try)
  bonkV: 360, bonkLift: 430, bonkStun: 0.55,
  basketW: 40, goldBasketW: 60, magnetX: 74, magnetPull: 520,
  spillG: 1400, spillLife: 6, spillDelay: 0.4,
  roundT: 35, sdCap: 25,
  gobR: 22, megaR: 44, gobG: 1300, megaG: 1050, gobBounce: 800, megaBounce: 700, jellyBounce: 930, gobLife: 11, gobWarn: 0.9,
  beltV: 90, cuLeft: 12, cuGap: 6,
  pigAt: 10.5, pigHp: 4, pigStay: 11, pigR: 33,                    // the piñata pig: four hits (a jump into it, or a bump)
  floodAt: 10, floodT: 6.6, floodRate: 11,                         // the last ten seconds: the shop's two giant jars tip over
};
const SPRINKLE_KINDS = {
  sprinkle: { pts: 1, r: 5, g: 420, max: 250 },
  gumdrop: { pts: 1, r: 11, g: 300, max: 200 },
  mint: { pts: 2, r: 11, g: 300, max: 200 },
  cupcake: { pts: 3, r: 12, g: 290, max: 185 },
  gold: { pts: 5, r: 12, g: 240, max: 160 },
};
const SPRINKLE_TWISTS = {
  plain: { name: 'Sweet Start', hint: 'Catch the falling candy in your basket! Most candy wins.' },
  storm: { name: 'Sprinkle Storm', hint: 'Showers of tiny sprinkles, 1 point each: catch lots!' },
  jelly: { name: 'Jelly Floor', hint: 'The floor is bouncy jelly! Hold ▼ to land softly.' },
  belt: { name: 'Conveyor Floor', hint: 'The floor slides! Watch the arrows: it flips now and then.' },
  mega: { name: 'Mega Gobstopper', hint: 'One giant gobstopper bounces all round. Boing!' },
  cake: { name: 'Cake Tiers', hint: 'A tall cake stand and shelves to climb: catch candy high up!' },
  gumdrop: { name: 'Gumdrop Rain', hint: 'A cloud rains gumdrops everywhere. They bounce once!' },
  golden: { name: 'Golden Drop', hint: 'Two ties! Golden candy only: the first catch wins!' },
};
const SPRINKLE_MIX = ['storm', 'jelly', 'belt', 'mega', 'cake', 'gumdrop'];
const SPRINKLE_GUM = ['#b8434e', '#cf7f35', '#8a9c4c', '#7d5f95', '#4f86a6', '#d9ad3f', '#c97f92'];
const SPRINKLE_SPR = ['#b8434e', '#d9ad3f', '#4f86a6', '#8a9c4c', '#7d5f95', '#f0e2c6', '#cf7f35'];
const SPRINKLE_TAU = Math.PI * 2;

let sprinkleVS = 20261106;
const sprinkleVR = () => { sprinkleVS = (Math.imul(sprinkleVS, 1664525) + 1013904223) >>> 0; return sprinkleVS / 4294967296; };
const sprinkleRand = () => MODES.sprinkle.rand();
// the computer's character in 1-player mode (no key hints for it)
const sprinkleCpu = id => typeof cpuSolo === 'function' && cpuSolo() && cpuOn(id);
// phones: the HUD, chips and words draw bigger (a bit sooner than the shared HUD, like 15-4)
const sprinkleBig = () => (typeof stageScale === 'number' ? stageScale < 0.72 : hudBig());

/* ---------- the arena ---------- */
// one-way surfaces { x0, x1, y }: the floor (solid, whole width) and wafers you can jump up through. Mirror symmetric.
function sprinkleLayout(tw) {
  const s = [{ x0: -60, x1: 1020, y: SPRINKLE.floorY, floor: true, kind: 'floor' }];
  if (tw === 'cake') {
    s.push({ x0: 90, x1: 270, y: 372, kind: 'wafer' }, { x0: 690, x1: 870, y: 372, kind: 'wafer' },
      { x0: 330, x1: 630, y: 400, kind: 'tier', tier: 0 }, { x0: 380, x1: 580, y: 296, kind: 'tier', tier: 1 },
      { x0: 430, x1: 530, y: 196, kind: 'tier', tier: 2 },
      { x0: 12, x1: 132, y: 264, kind: 'shelf' }, { x0: 828, x1: 948, y: 264, kind: 'shelf' });
  } else {
    s.push({ x0: 90, x1: 300, y: 372, kind: 'wafer' }, { x0: 660, x1: 870, y: 372, kind: 'wafer' }, { x0: 350, x1: 610, y: 268, kind: 'wafer' });
  }
  s.forEach((q, i) => { q.i = i; });
  return s;
}
// the highest surface at or below height y that covers x (-1: none)
function sprinkleSurfBelow(st, x, y, pad = 0) {
  let best = -1;
  for (const q of st.surf) if (x >= q.x0 - pad && x <= q.x1 + pad && q.y >= y - 0.5 && (best < 0 || q.y < st.surf[best].y)) best = q.i;
  return best;
}

/* ---------- candy ---------- */
function sprinkleCandy(st, kind, x, y) {
  const K = SPRINKLE_KINDS[kind];
  return { id: st.cid++, kind, x, y, vx: 0, vy: kind === 'sprinkle' ? 90 : 40, r: K.r, pts: K.pts, state: 'fall', life: 99, delay: 0,
    bounces: 0, rest: false, surf: -1, owner: -1, bonked: false, t: 0,
    // looks only
    rot: sprinkleVR() * SPRINKLE_TAU, spin: (sprinkleVR() - 0.5) * 5, col: Math.floor(sprinkleVR() * 7) };
}
// where a falling candy's centre reaches height y: { t, x } (null when it plops on a surface first). Same rules as the
// candy step below, without players (a person can see the candy and guess where it lands; the brain does the same).
function sprinklePredict(st, c, y, maxT = 3) {
  if (c.y >= y) return { t: 0, x: c.x };
  const K = SPRINKLE_KINDS[c.kind], spill = c.state === 'spill';
  let x = c.x, cy = c.y, vx = c.vx, vy = c.vy, bounced = c.bounces;
  const dt = 1 / 60;
  for (let t = 0; t < maxT; t += dt) {
    const py = cy;
    vy = spill ? vy + SPRINKLE.spillG * dt : Math.min(K.max, vy + K.g * dt);
    x += vx * dt; cy += vy * dt;
    if (!spill) vx *= Math.exp(-1.2 * dt);
    if (x < SPRINKLE.wallL + c.r) { x = SPRINKLE.wallL + c.r; vx = Math.abs(vx); }
    if (x > SPRINKLE.wallR - c.r) { x = SPRINKLE.wallR - c.r; vx = -Math.abs(vx); }
    if (py < y && cy >= y && vy > 0) return { t: t + dt, x };
    if (vy > 0) for (const q of st.surf) {
      if ((!spill && !q.floor) || x < q.x0 || x > q.x1 || py + c.r > q.y || cy + c.r < q.y) continue;
      if (!spill && st.twist === 'gumdrop' && c.kind === 'gumdrop' && bounced === 0) { bounced = 1; cy = q.y - c.r; vy = -Math.max(260, vy * 0.6); break; }
      return null;
    }
  }
  return null;
}

/* ---------- players ---------- */
function sprinklePlNew(k) {
  return { k, basket: [], score: 0, bw: SPRINKLE.basketW, magnet: false, gold: 0, runK: 1,
    surf: 0, coyote: 0, jumpBuf: 0, jumpHeld: false, dropT: 0, downT: 0, lastFloor: true,
    dashT: 0, dashDir: 1, dashCD: 0, airDashed: false, hit: false, shield: 0,
    pop: '', popT: 9, popCol: '#fff', joyT: 0, tilt: 0 };
}
function sprinklePop(st, k, text, col) { const s = st.pl[k]; s.pop = text; s.popCol = col || '#ffffff'; s.popT = 0; }
function sprinkleWord(st, x, y, text, col) { // a new word pushes up what still hangs in its place, so they never lie on top of each other
  const W = st.vis.words, wide = w => w.text.length * (w.big ? 8 : 5), half = wide({ text }) + 14; x = clamp(x, half, 960 - half); let low = { x, y, text, t: 0 }; // (whole words, at the edges too)
  for (let i = W.length - 1; i >= 0; i--) { const w = W[i], over = low.y - 22 * low.t / 0.9 - (w.y - 22 * w.t / 0.9), need = w.big ? 34 : 23; if (Math.abs(w.x - low.x) < wide(w) + wide(low) && over < need && over > -need) { w.y -= need - over; low = w; } }
  W.push({ x, y, text, col, t: 0 }); if (W.length > 30) W.shift();
}
const sprinkleScore = s => s.basket.reduce((a, k) => a + SPRINKLE_KINDS[k].pts, 0);
// the basket on top of a player's head
function sprinkleBasket(st, k) {
  const p = G.players[k], s = st.pl[k], cx = p.x + p.w / 2;
  return { x0: cx - s.bw / 2, x1: cx + s.bw / 2, y0: p.y - 16, y1: p.y + 3, cx };
}
function sprinkleKnock(st, p, vx, vy, stun) {
  const s = st.pl[p.id];
  p.vx = vx; p.vy = vy; p.grounded = false; p.stun = Math.max(p.stun, stun);
  s.dashT = 0; s.jumpHeld = false; s.coyote = 0; s.jumpBuf = 0;
  p.sx = 1.35; p.sy = 0.7;
}
// a knocked player spills their last n candies: they fly out and land, and either player can scoop them up
function sprinkleSpill(st, k, n, dir, by = -1) {
  const s = st.pl[k], p = G.players[k];
  let lost = 0, gold = false;
  for (let i = 0; i < n && s.basket.length; i++) {
    const kind = s.basket.pop(); lost++;
    if (kind === 'gold') gold = true;
    const c = sprinkleCandy(st, kind, p.x + p.w / 2, p.y - 8);
    c.state = 'spill'; c.vx = dir * (60 + 160 * sprinkleRand()) + (sprinkleRand() - 0.5) * 50; c.vy = -(300 + 140 * sprinkleRand());
    c.delay = SPRINKLE.spillDelay; c.life = SPRINKLE.spillLife; c.owner = k;
    if (by >= 0) { c.lock = by; c.lockT = SPRINKLE.bumpLock; }
    st.candy.push(c);
  }
  if (lost) {
    s.score = sprinkleScore(s); st.stat.spills[k] += lost;
    Sfx.play('sprinkleSpill', k);
    if (gold) sprinkleWord(st, p.x + p.w / 2, p.y - 40, 'Golden spill!', C.gold);
  }
  return lost;
}
function sprinkleCatch(st, k, c, how) {
  const s = st.pl[k], p = G.players[k];
  s.basket.push(c.kind); s.score = sprinkleScore(s);
  if (how === 'scoop') st.stat.scoops[k]++; else st.stat.caught[k]++;
  if (c.kind === 'gold' && c.owner !== k) st.stat.gold[k]++; // (scooping back your own spilled golden candy doesn't count twice)
  const col = c.kind === 'gold' ? C.gold : c.kind === 'mint' ? '#ff6f7f' : c.kind === 'cupcake' ? '#7fd3ff' : '#ffffff';
  sprinkleWord(st, p.x + p.w / 2, p.y - 26, c.kind === 'gold' ? 'Golden! +5' : how === 'scoop' ? 'Scoop! +' + c.pts : '+' + c.pts, col);
  Sfx.play(c.kind === 'gold' ? 'sprinkleGold' : how === 'scoop' ? 'sprinkleScoop' : 'sprinkleCatch', k);
  s.tilt = (c.x < p.x + p.w / 2 ? -1 : 1) * 0.25;
  for (let i = 0; i < (c.kind === 'gold' ? 14 : 5); i++) sprinkleFx(st, c.x, c.y, (sprinkleVR() - 0.5) * 160, -40 - sprinkleVR() * 120, 0.5, c.kind === 'gold' ? C.gold : SPRINKLE_SPR[i % 7], 2.5, 300, c.kind === 'gold' ? 'spark' : 'dot');
  if (st.sd && c.kind === 'gold' && st.sdWin < 0) st.sdWin = k; // (the round ends after this tick's candy step)
}

/* ---------- moving a player (the mode's own platformer) ---------- */
// inp: the keys (null: nobody steering, e.g. after the bell)
function sprinkleMove(st, p, inp, dt) {
  const P = SPRINKLE, s = st.pl[p.id], sf = st.surf, tw = st.twist;
  const was = p.grounded;
  p.stun = Math.max(0, p.stun - dt); s.shield = Math.max(0, s.shield - dt); s.dashCD = Math.max(0, s.dashCD - dt);
  s.dropT = Math.max(0, s.dropT - dt); s.jumpBuf = Math.max(0, s.jumpBuf - dt); s.coyote = Math.max(0, s.coyote - dt);
  p.stompSafe = p.stun > 0 ? 0 : s.shield; // (the blinking bubble drawPlayer shows in versus levels)
  const ctl = !!inp && p.stun <= 0;
  if (ctl && p.pendingJump) s.jumpBuf = P.buffer;
  p.pendingJump = false;
  const dir = ctl ? (inp.right ? 1 : 0) - (inp.left ? 1 : 0) : 0;
  if (s.dashT > 0) {
    s.dashT -= dt; p.vx = s.dashDir * P.dashV;
    if (!p.grounded) p.vy = Math.min(p.vy, 120);
  } else if (p.stun > 0) p.vx = approach(p.vx, 0, (p.grounded ? 900 : 240) * dt);
  else {
    const max = P.vRun * s.runK;
    if (dir) {
      if (Math.abs(p.vx) > max && Math.sign(p.vx) === dir) p.vx = approach(p.vx, dir * max, P.fricA * dt);
      else p.vx = approach(p.vx, dir * max, (p.grounded ? P.accG : P.accA) * dt);
      p.face = dir;
    } else p.vx = approach(p.vx, 0, (p.grounded ? P.fricG : P.fricA) * dt);
  }
  // hold ▼ on a wafer to drop through it
  const on = p.grounded ? sf[s.surf] : null;
  if (ctl && inp.down && on && !on.floor && s.dashT <= 0) {
    s.downT += dt;
    if (s.downT >= 0.07) { s.dropT = P.dropT; p.grounded = false; s.downT = 0; p.vy = Math.max(p.vy, 60); }
  } else s.downT = 0;
  let jumped = false;
  if (ctl && s.jumpBuf > 0 && (p.grounded || s.coyote > 0) && s.dashT <= 0) {
    const jel = tw === 'jelly' && s.lastFloor;
    p.vy = -P.jumpV * (jel ? P.jellyJump : 1); p.grounded = false; s.coyote = 0; s.jumpBuf = 0; s.jumpHeld = true; jumped = true;
    p.sx = 0.75; p.sy = 1.3; Sfx.play(jel ? 'sprinkleJelly' : 'jump', p.id); st.stat.jumps[p.id]++;
  }
  if (s.jumpHeld && p.vy < 0 && !(inp && inp.jump)) { p.vy *= P.cut; s.jumpHeld = false; }
  if (p.vy >= 0) s.jumpHeld = false;
  p.vy = Math.min(P.maxFall, p.vy + P.g * dt);
  if (was && on && on.floor && tw === 'belt') p.x += st.belt.v * dt; // the conveyor carries you
  const prevFeet = p.y + p.h;
  p.x += p.vx * dt;
  if (p.x < P.wallL) { p.x = P.wallL; if (p.vx < 0) p.vx = 0; if (s.dashT > 0 && s.dashDir < 0) s.dashT = 0; }
  if (p.x + p.w > P.wallR) { p.x = P.wallR - p.w; if (p.vx > 0) p.vx = 0; if (s.dashT > 0 && s.dashDir > 0) s.dashT = 0; }
  p.y += p.vy * dt;
  p.grounded = false;
  if (p.vy >= 0) {
    let best = null;
    for (const q of sf) {
      if (!q.floor && s.dropT > 0) continue;
      if (p.x + p.w <= q.x0 + 3 || p.x >= q.x1 - 3) continue;
      if (prevFeet > q.y + 0.5 || p.y + p.h < q.y) continue;
      if (!best || q.y < best.y) best = q;
    }
    if (best) {
      const impact = p.vy;
      p.y = best.y - p.h;
      if (tw === 'jelly' && best.floor && impact > 260 && !(ctl && inp.down)) {
        p.vy = -Math.min(impact * P.jellyK, P.jellyMax); s.lastFloor = true; s.airDashed = false;
        p.sx = 1.4; p.sy = 0.6; Sfx.play('sprinkleJelly', p.id);
        st.jelly.push({ x: p.x + p.w / 2, t: 0, a: Math.min(1, impact / 700) });
      } else {
        p.vy = 0; p.grounded = true; s.surf = best.i; s.lastFloor = !!best.floor; s.airDashed = false;
        if (!was && impact > 380) { p.sx = 1.25; p.sy = 0.78; Sfx.play('land'); if (tw === 'jelly' && best.floor) st.jelly.push({ x: p.x + p.w / 2, t: 0, a: 0.35 }); }
      }
    }
  }
  if (was && !p.grounded && !jumped && p.vy >= 0) s.coyote = P.coyote;
  // keep a player out of the ceiling (the rail)
  if (p.y < P.ceilY - 10) { p.y = P.ceilY - 10; p.vy = Math.max(0, p.vy); }
}
// the hip bump: a short dash; touching the other player during it bumps them
function sprinkleAct(st, p, inp, live) {
  const P = SPRINKLE, s = st.pl[p.id];
  if (!p.pendingAct) return;
  if (!live || !inp || p.stun > 0) { p.pendingAct = false; return; }
  if (s.dashCD > 0 || s.dashT > 0 || (!p.grounded && s.airDashed)) return; // (a press just before it's ready still counts: it ages out by itself)
  p.pendingAct = false;
  const dir = inp.right && !inp.left ? 1 : inp.left && !inp.right ? -1 : p.face;
  s.dashT = P.dashT; s.dashDir = dir; s.dashCD = P.dashCD + P.dashT; s.hit = false; p.face = dir;
  if (!p.grounded) s.airDashed = true;
  p.sx = 1.3; p.sy = 0.8;
  st.stat.dashes[p.id]++;
  Sfx.play('sprinkleDash', p.id);
  for (let i = 0; i < 5; i++) sprinkleFx(st, p.x + p.w / 2 - dir * 10, p.y + p.h - 4, -dir * (40 + sprinkleVR() * 80), -sprinkleVR() * 40, 0.35, 'rgba(255,255,255,0.85)', 3.5, 0, 'dot');
}
function sprinkleBumps(st, live) {
  const P = SPRINKLE, [a, b] = G.players;
  // bumps (the dashing player's turn alternates every tick, so a head-on clash is fair)
  const order = G.tickN & 1 ? [b, a] : [a, b];
  for (const p of order) {
    const s = st.pl[p.id], o = G.players[1 - p.id], so = st.pl[o.id];
    if (!live || s.dashT <= 0 || s.hit) continue;
    if (!(p.x - 4 < o.x + o.w && p.x + p.w + 4 > o.x && p.y < o.y + o.h && p.y + p.h > o.y)) continue;
    s.hit = true;
    const mx = (p.x + o.x + p.w) / 2, my = Math.min(p.y, o.y) + 10;
    if (so.dashT > 0 && so.dashDir === -s.dashDir) {
      so.hit = true;
      sprinkleKnock(st, p, -s.dashDir * 260, -200, 0.2); sprinkleKnock(st, o, -so.dashDir * 260, -200, 0.2);
      sprinkleWord(st, mx, my - 66, 'Boing!', '#ffffff'); Sfx.play('sprinkleBoing');
      st.stat.clashes++;
    } else if (so.shield > 0 || o.stun > 0) {
      s.dashT = 0; p.vx = -s.dashDir * 140;
      sprinkleWord(st, o.x + o.w / 2, o.y - 30, 'Shield!', '#dff3ff'); Sfx.play('sprinkleShield');
    } else {
      sprinkleKnock(st, o, s.dashDir * P.bumpV, -P.bumpLift, P.bumpStun);
      so.shield = P.shieldT; s.dashT = 0; p.vx = s.dashDir * 60;
      st.stat.bumps[p.id]++;
      const n = sprinkleSpill(st, o.id, 1, s.dashDir, p.id);
      sprinklePop(st, o.id, n ? 'Oopsie!' : 'Bump!', '#ffffff');
      if (n) sprinkleWord(st, mx, my - 60, 'Bump!', PCOL[p.id]); // (over the baskets, not on the faces)
      Sfx.play('sprinkleBump', p.id); rumble(o.id, 0.3, 0.5, 120);
      for (let i = 0; i < 8; i++) sprinkleFx(st, mx, my + 10, (sprinkleVR() - 0.5) * 220, -sprinkleVR() * 160, 0.4, i % 2 ? '#ffffff' : PCOL[p.id], 3, 400, 'spark');
    }
  }
  // players don't stand on each other: a gentle push apart (gentle enough that a runner squeezes past, so nobody can be boxed in)
  if (Math.abs((a.y + a.h) - (b.y + b.h)) < 24 && a.x < b.x + b.w && a.x + a.w > b.x && st.pl[0].dashT <= 0 && st.pl[1].dashT <= 0) {
    const ov = Math.min(a.x + a.w - b.x, b.x + b.w - a.x), d = a.x + a.w / 2 <= b.x + b.w / 2 ? -1 : 1, push = Math.min(ov, 0.9) / 2;
    a.x = clamp(a.x + d * push, P.wallL, P.wallR - a.w); b.x = clamp(b.x - d * push, P.wallL, P.wallR - b.w);
  }
}

/* ---------- gobstoppers ---------- */
function sprinkleGobNew(st, x, mega) {
  const P = SPRINKLE, r = mega ? P.megaR : P.gobR;
  return { x, y: -r - 12, vx: (sprinkleRand() < 0.5 ? -1 : 1) * (mega ? 110 : 120 + sprinkleRand() * 50), vy: 240, r, mega: !!mega,
    life: mega ? 999 : P.gobLife + sprinkleRand() * 2, popT: -1, t: 0, rot: 0, col: Math.floor(sprinkleRand() * 3), squash: 0 };
}
// a warned drop: somewhere away from both players (best of a few tries)
function sprinkleGobWarn(st, mega) {
  let best = 480, bestD = -1;
  for (let i = 0; i < 4; i++) {
    const x = 120 + sprinkleRand() * 720;
    const d = Math.min(...G.players.map(p => Math.abs(p.x + p.w / 2 - x)));
    if (d > bestD) { bestD = d; best = x; }
  }
  st.warn.push({ x: best, t: SPRINKLE.gobWarn, mega: !!mega });
  Sfx.play('sprinkleWhistle');
}
function sprinkleGobStep(st, g, dt, live) {
  const P = SPRINKLE, grav = g.mega ? P.megaG : P.gobG;
  g.t += dt; g.squash *= Math.exp(-dt * 10);
  if (g.popT >= 0) { g.popT += dt; return; }
  const py = g.y;
  g.vy += grav * dt; g.x += g.vx * dt; g.y += g.vy * dt; g.rot += g.vx * dt / g.r;
  if (g.x - g.r < P.wallL) { g.x = P.wallL + g.r; g.vx = Math.abs(g.vx); Sfx.play('sprinkleThud'); }
  if (g.x + g.r > P.wallR) { g.x = P.wallR - g.r; g.vx = -Math.abs(g.vx); Sfx.play('sprinkleThud'); }
  if (g.y - g.r < P.ceilY && g.vy < 0) { g.y = P.ceilY + g.r; g.vy = Math.abs(g.vy) * 0.5; }
  if (g.vy > 0) for (const q of st.surf) {
    if (g.x < q.x0 - g.r * 0.25 || g.x > q.x1 + g.r * 0.25) continue;
    if (py + g.r > q.y + 0.5 || g.y + g.r < q.y) continue;
    g.y = q.y - g.r;
    g.vy = -(st.twist === 'jelly' && q.floor ? P.jellyBounce : g.mega ? P.megaBounce : P.gobBounce);
    g.squash = 1; Sfx.play('sprinkleGobBounce');
    if (st.twist === 'jelly' && q.floor) st.jelly.push({ x: g.x, t: 0, a: g.mega ? 1 : 0.7 });
    for (let i = 0; i < 4; i++) sprinkleFx(st, g.x + (sprinkleVR() - 0.5) * g.r, q.y - 2, (sprinkleVR() - 0.5) * 120, -sprinkleVR() * 60, 0.35, 'rgba(255,240,250,0.85)', 3, 200, 'dot');
    break;
  }
  if (!live) return;
  g.life -= dt;
  if (g.life <= 0) {
    // a gobstopper that is done pops into candy for anyone
    g.popT = 0; Sfx.play('sprinklePop');
    sprinkleWord(st, g.x, g.y - g.r - 10, 'Pop! Candy!', '#ffffff');
    for (let i = 0; i < 3; i++) {
      const c = sprinkleCandy(st, sprinkleRand() < 0.3 ? 'mint' : 'gumdrop', g.x, g.y);
      c.state = 'spill'; c.vx = (i - 1) * 110 + (sprinkleRand() - 0.5) * 60; c.vy = -360 - sprinkleRand() * 100; c.delay = 0.15; c.life = SPRINKLE.spillLife;
      st.candy.push(c);
    }
    for (let i = 0; i < 16; i++) sprinkleFx(st, g.x, g.y, Math.cos(i / 16 * SPRINKLE_TAU) * 200, Math.sin(i / 16 * SPRINKLE_TAU) * 200, 0.5, SPRINKLE_SPR[i % 7], 3, 300, 'dot');
    return;
  }
  // bonk the players
  for (const p of G.players) {
    const s = st.pl[p.id];
    if (s.shield > 0 || p.stun > 0) continue;
    const nx = clamp(g.x, p.x, p.x + p.w), ny = clamp(g.y, p.y - 10, p.y + p.h);
    if (Math.hypot(g.x - nx, g.y - ny) >= g.r - 1) continue;
    const cx = p.x + p.w / 2, dir = Math.sign(cx - g.x) || (sprinkleRand() < 0.5 ? -1 : 1);
    sprinkleKnock(st, p, dir * SPRINKLE.bonkV * (g.mega ? 1.15 : 1), -SPRINKLE.bonkLift, SPRINKLE.bonkStun);
    s.shield = SPRINKLE.gobShield;
    g.vx = -dir * Math.abs(g.vx);
    if (g.vy > 0 && g.y < p.y + 6) g.vy = -Math.max(380, g.vy * 0.7); // landed on a head: bounce off it
    st.stat.bonks[p.id]++;
    const n = sprinkleSpill(st, p.id, g.mega ? 3 : 2, dir);
    sprinklePop(st, p.id, 'Boing!', '#ffffff');
    if (!n) sprinkleWord(st, cx, p.y - 44, 'Phew, nothing to spill!', '#fff3d0');
    Sfx.play('sprinkleBoing', p.id); rumble(p.id, 0.4, 0.7, 180); G.shake = Math.max(G.shake, 0.12);
    st.bonkSeen[p.id]++;
    if (st.bonkSeen[p.id] === 1 && !sprinkleCpu(p.id)) st.hint[p.id] = { n: 'bonk', t: 0 };
  }
}

/* ---------- the piñata pig and the gumball flood ---------- */
function sprinklePigNew(st) {
  // over the middle wafer (whoever holds it gets the hits), or in the gap beside the cake
  const cake = st.twist === 'cake', left = sprinkleRand() < 0.5;
  st.pin = { hx: cake ? (left ? 300 : 660) : 480, hy: cake ? 332 : 184, x: 480, y: 60, a: (left ? 1 : -1) * 0.5, av: 0, u: 0, t: 0, hp: SPRINKLE.pigHp, cd: [0, 0], hurt: 0, up: 0 };
  Sfx.play('sprinklePigIn'); sprinkleWord(st, st.pin.hx, cake ? 280 : 236, 'Piñata! Jump into it!', C.gold); st.vis.words[st.vis.words.length - 1].big = 1;
}
function sprinklePigStep(st, dt, live) {
  if (!st.pin) { if (live && !st.sd && !st.pigDone && st.t >= SPRINKLE.pigAt) { st.pigDone = true; sprinklePigNew(st); } return; }
  const q = st.pin, len = q.hy - 96; q.t += dt; q.hurt = Math.max(0, q.hurt - dt * 4); q.u = Math.min(1, q.u + dt * 1.5);
  q.av += (-16 * q.a - 0.9 * q.av) * dt; q.a = clamp(q.a + q.av * dt, -0.9, 0.9);
  if (q.t > SPRINKLE.pigStay || !live) { q.up += dt * 1.6; if (q.up >= 1) { st.pin = null; return; } }
  const l = len * (1 - Math.pow(1 - q.u, 3)) * (1 - q.up * q.up) - q.up * 60; q.x = q.hx + Math.sin(q.a) * l; q.y = 96 + Math.cos(q.a) * l;
  if (!live || q.up > 0) return;
  for (const p of G.tickN & 1 ? [G.players[1], G.players[0]] : G.players) {
    const s = st.pl[p.id]; q.cd[p.id] = Math.max(0, q.cd[p.id] - dt);
    if (q.cd[p.id] > 0 || p.stun > 0 || (p.vy > -60 && s.dashT <= 0)) continue;
    const nx = clamp(q.x, p.x, p.x + p.w), ny = clamp(q.y, p.y - 12, p.y + p.h); if (Math.hypot((q.x - nx) / 1.15, q.y - ny) > SPRINKLE.pigR - 6) continue;
    const dir = Math.sign(q.x - (p.x + p.w / 2)) || (sprinkleRand() < 0.5 ? -1 : 1);
    q.cd[p.id] = 0.34; q.hp--; q.hurt = 1; q.av += dir * (3 + 700 / Math.max(80, len) * 0.4); p.vy = Math.max(p.vy, 90); s.jumpHeld = false; p.sy = 0.7; p.sx = 1.3; st.stat.pig[p.id]++;
    const n = q.hp > 0 ? 1 : 10;
    for (let i = 0; i < n; i++) { const c = sprinkleCandy(st, i === 9 ? 'gold' : sprinkleRand() < 0.55 ? 'gumdrop' : sprinkleRand() < 0.7 ? 'mint' : 'cupcake', q.x, q.y + 8); c.state = 'spill'; c.vx = n > 1 ? (i - 4.5) * 62 + (sprinkleRand() - 0.5) * 60 : (sprinkleRand() - 0.5) * 260; c.vy = -(200 + 260 * sprinkleRand()); c.delay = 0.2; c.life = SPRINKLE.spillLife + 1; st.candy.push(c); }
    if (q.hp > 0) { Sfx.play('sprinklePig', p.id); FX.shards(q.x, q.y, 9, ['#b5434f', '#d7a83c', '#4f8a8c'], 220); fxShake(0.08); rumble(p.id, 0.2, 0.4, 80); sprinklePop(st, p.id, ['Bonk!', 'Whack!', 'Pow!', 'Crack!'][q.hp % 4], '#ffffff'); }
    else { st.pin = null; st.stat.pigs[p.id]++; Sfx.play('sprinklePigPop'); FX.shards(q.x, q.y, 46, ['#b5434f', '#d7a83c', '#4f8a8c', '#cf8440', '#f0e2c6'], 460); FX.ring(q.x, q.y, 110, '#fff0c0', 8, 0.45); FX.flash(q.x, q.y, 90, '#fff2c8', 0.18); fxShake(0.3); hitStop(0.07); sprinkleWord(st, q.x, q.y + 6, 'Candy everywhere!', C.gold); st.vis.words[st.vis.words.length - 1].big = 1; return; }
  }
}
function sprinkleFloodStep(st, dt, live) {
  if (!st.flood) { if (live && !st.sd && st.left <= SPRINKLE.floodAt) { st.flood = { t: 0, acc: 0, side: 1 }; st.tenSay = 0; Sfx.play('sprinkleTen'); Sfx.play('sprinkleRumble'); } return; }
  const f = st.flood; f.t += dt;
  if (f.t < 1.1) { fxShake(0.12); return; }
  if (!live || f.t > 1.1 + SPRINKLE.floodT) return;
  f.acc += dt * SPRINKLE.floodRate;
  while (f.acc >= 1) {
    f.acc--; f.side = -f.side; const c = sprinkleCandy(st, 'gumdrop', f.side > 0 ? 122 : W - 122, 178 + sprinkleRand() * 16); c.ball = true; c.vx = f.side * (20 + Math.pow(sprinkleRand(), 0.8) * 620); c.vy = -40 + sprinkleRand() * 90; st.candy.push(c); st.stat.dropped++;
    if (sprinkleVR() < 0.4) Sfx.play('sprinkleGumBounce');
  }
}

/* ---------- the shaker (and the gumdrop cloud) ---------- */
function sprinkleKindPick(st) {
  const r = sprinkleRand();
  if (st.twist === 'gumdrop') return r < 0.85 ? 'gumdrop' : r < 0.97 ? 'mint' : 'cupcake';
  return r < 0.56 ? 'gumdrop' : r < 0.85 ? 'mint' : 'cupcake';
}
function sprinkleShakerStep(st, dt, live) {
  const sh = st.shaker;
  sh.wob += dt;
  if (!live) { sh.x = approach(sh.x, sh.tx, 300 * dt); sh.shake = Math.max(0, sh.shake - dt); return; }
  // the catch-up golden candy, announced
  if (!st.sd && !st.cuDone && st.left <= SPRINKLE.cuLeft) {
    st.cuDone = true;
    const gap = st.pl[0].score - st.pl[1].score;
    if (Math.abs(gap) >= SPRINKLE.cuGap) {
      const k = gap > 0 ? 1 : 0;
      st.cuFor = k; st.cuSay = { k, t: 0 }; Sfx.play('sprinkleGoldHelp');
      if (st.twist === 'gumdrop') { const p = G.players[k]; st.candy.push(sprinkleCandy(st, 'gold', clamp(p.x + p.w / 2, 60, 900), SPRINKLE.spawnY)); st.cuFor = -1; }
      else { sh.state = 'move'; sh.next = 'gold'; sh.cu = true; }
    }
  }
  if (st.twist === 'gumdrop') {
    // the cloud: gumdrops anywhere along it
    sh.wait -= dt;
    if (sh.wait <= 0) {
      sh.wait = 0.42 + sprinkleRand() * 0.22;
      const kind = st.goldAt.length && st.t >= st.goldAt[0] ? (st.goldAt.shift(), 'gold') : sprinkleKindPick(st);
      const c = sprinkleCandy(st, kind, 50 + sprinkleRand() * 860, SPRINKLE.spawnY - 6);
      st.candy.push(c); st.stat.dropped++;
      if (kind === 'gold') { Sfx.play('sprinkleTing'); sprinkleWord(st, c.x, c.y + 10, 'Golden candy!', C.gold); }
    }
    return;
  }
  if (sh.cu && st.cuFor >= 0) { const p = G.players[st.cuFor]; sh.tx = clamp(p.x + p.w / 2, 60, 900); }
  if (sh.state === 'move') {
    sh.x = approach(sh.x, sh.tx, (sh.cu ? 900 : 640) * dt);
    if (Math.abs(sh.x - sh.tx) < 1) { sh.state = 'shake'; sh.shake = sh.cu ? 0.12 : 0.24; Sfx.play('sprinkleShake'); }
  } else if (sh.state === 'shake') {
    sh.shake -= dt;
    if (sh.shake <= 0) {
      sprinkleDrop(st, sh.next, sh.x);
      sh.cu = false; if (st.cuFor >= 0 && sh.next === 'gold') st.cuFor = -1;
      sh.state = 'wait';
      sh.wait = st.sd ? 1.0 : st.twist === 'storm' ? 0.5 + sprinkleRand() * 0.3 : 0.05 + sprinkleRand() * 0.15;
    }
  } else {
    sh.wait -= dt;
    if (sh.wait <= 0) sprinkleNextDrop(st);
  }
}
function sprinkleNextDrop(st) {
  const sh = st.shaker;
  sh.n++;
  let x, kind;
  if (st.sd) { sh.side = -sh.side; x = 480 + sh.side * (90 + sprinkleRand() * 300); kind = 'gold'; }
  else {
    // often the other half from the last drop, so it criss-crosses the arena; otherwise a short hop along
    if (sprinkleRand() < 0.55) { const left = sh.x > 480; x = left ? 70 + sprinkleRand() * 400 : 490 + sprinkleRand() * 400; }
    else { const d = (120 + sprinkleRand() * 180) * (sprinkleRand() < 0.5 ? -1 : 1); x = sh.x + d; if (x < 70 || x > 890) x = sh.x - d; }
    if (st.goldAt.length && st.t >= st.goldAt[0]) { st.goldAt.shift(); kind = 'gold'; }
    else if (st.twist === 'storm') kind = sh.n % 3 === 0 ? sprinkleKindPick(st) : 'storm';
    else kind = sprinkleKindPick(st);
  }
  sh.tx = clamp(x, 60, 900); sh.next = kind; sh.state = 'move';
}
function sprinkleDrop(st, kind, x) {
  st.shaker.shake = 0;
  if (kind === 'storm') {
    // a burst of tiny sprinkles
    const n = 6 + Math.floor(sprinkleRand() * 3);
    for (let i = 0; i < n; i++) {
      const c = sprinkleCandy(st, 'sprinkle', x + (sprinkleRand() - 0.5) * 30, SPRINKLE.spawnY + sprinkleRand() * 6);
      c.vx = (sprinkleRand() - 0.5) * 170; c.vy = 40 + sprinkleRand() * 120;
      st.candy.push(c);
    }
    st.stat.dropped += n; Sfx.play('sprinkleStorm');
    return;
  }
  const c = sprinkleCandy(st, kind, x, SPRINKLE.spawnY);
  st.candy.push(c); st.stat.dropped++;
  if (kind === 'gold') {
    Sfx.play('sprinkleTing');
    sprinkleWord(st, x, SPRINKLE.spawnY + 14, st.cuSay && st.cuSay.t < 3 ? 'For ' + NAMES[st.cuSay.k] + '!' : 'Golden candy!', C.gold);
  }
}

/* ---------- candy step ---------- */
function sprinkleCandyStep(st, dt, live) {
  const P = SPRINKLE, order = G.tickN & 1 ? [1, 0] : [0, 1];
  let n = 0;
  for (const c of st.candy) {
    c.t += dt; c.rot += c.spin * dt;
    let gone = false;
    if (c.state === 'fall') {
      const K = SPRINKLE_KINDS[c.kind], py = c.y;
      // a gold basket's candy magnet pulls nearby candy in
      if (live) for (const k of order) {
        const s = st.pl[k]; if (!s.magnet) continue;
        const b = sprinkleBasket(st, k), dx = b.cx - c.x;
        if (Math.abs(dx) < P.magnetX && c.y < b.y0 && c.y > b.y0 - 220) c.vx = clamp(c.vx + Math.sign(dx) * P.magnetPull * dt, -160, 160);
      }
      c.vy = Math.min(K.max, c.vy + K.g * dt);
      c.x += c.vx * dt; c.y += c.vy * dt; c.vx *= Math.exp(-1.2 * dt);
      if (c.x < P.wallL + c.r) { c.x = P.wallL + c.r; c.vx = Math.abs(c.vx); }
      if (c.x > P.wallR - c.r) { c.x = P.wallR - c.r; c.vx = -Math.abs(c.vx); }
      if (live && sprinkleTryCatch(st, c, order)) { gone = true; }
      else if (c.vy > 0) for (const q of st.surf) {
        if (!q.floor || py + c.r > q.y || c.y + c.r < q.y) continue; // (falling candy drops past the wafers)
        if (st.twist === 'gumdrop' && c.kind === 'gumdrop' && c.bounces === 0) {
          c.bounces = 1; c.y = q.y - c.r; c.vy = -Math.max(260, c.vy * 0.6); Sfx.play('sprinkleGumBounce');
          break;
        }
        gone = true; st.stat.plops++;
        sprinkleFx(st, c.x, q.y - 3, 0, -20, 0.45, 'rgba(255,248,252,0.9)', c.r * 0.9, 0, 'smoke');
        for (let i = 0; i < 4; i++) sprinkleFx(st, c.x, q.y - 3, (sprinkleVR() - 0.5) * 120, -40 - sprinkleVR() * 80, 0.4, sprinkleCandyCol(c), 2, 500, 'dot');
        if (c.kind !== 'sprinkle') Sfx.play('sprinklePlop');
        break;
      }
    } else { // spilled: tumbles, lands, rests on whatever it landed on until someone scoops it or it melts away
      c.delay -= dt; c.life -= dt; if (c.lockT > 0) c.lockT -= dt;
      if (!c.rest) {
        const py = c.y;
        c.vy += P.spillG * dt; c.x += c.vx * dt; c.y += c.vy * dt;
        if (c.x < P.wallL + c.r) { c.x = P.wallL + c.r; c.vx = Math.abs(c.vx) * 0.6; }
        if (c.x > P.wallR - c.r) { c.x = P.wallR - c.r; c.vx = -Math.abs(c.vx) * 0.6; }
        if (c.y - c.r < P.ceilY && c.vy < 0) { c.vy = 0; }
        if (live && c.delay <= 0 && c.vy > -40 && sprinkleTryCatch(st, c, order)) gone = true;
        else if (c.vy > 0) for (const q of st.surf) {
          if (c.x < q.x0 || c.x > q.x1 || py + c.r > q.y + 0.5 || c.y + c.r < q.y) continue;
          c.y = q.y - c.r;
          if (c.vy > 240) { c.vy = -c.vy * 0.35; c.vx *= 0.6; }
          else { c.vy = 0; c.vx = 0; c.rest = true; c.surf = q.i; }
          break;
        }
      } else {
        const q = st.surf[c.surf];
        if (q && q.floor && st.twist === 'belt') c.x = clamp(c.x + st.belt.v * dt, P.wallL + c.r, P.wallR - c.r);
      }
      if (!gone && live && c.delay <= 0) {
        for (const k of order) {
          const p = G.players[k];
          if (p.stun > 0 || (c.lockT > 0 && c.lock === k)) continue;
          if (c.x + c.r > p.x - 5 && c.x - c.r < p.x + p.w + 5 && c.y + c.r > p.y && c.y - c.r < p.y + p.h + 3) { sprinkleCatch(st, k, c, 'scoop'); gone = true; break; }
        }
      }
      if (!gone && c.life <= 0) {
        gone = true;
        sprinkleFx(st, c.x, c.y, 0, -30, 0.5, 'rgba(255,248,252,0.85)', c.r, 0, 'smoke');
      }
    }
    if (!gone) st.candy[n++] = c;
  }
  st.candy.length = n;
}
// a falling candy dropping into a basket (or bouncing off a body)
function sprinkleTryCatch(st, c, order) {
  for (const k of order) {
    const p = G.players[k];
    if (!p.alive || (c.lockT > 0 && c.lock === k)) continue;
    const b = sprinkleBasket(st, k), m = c.r * 0.5;
    if (c.vy > -40 && c.x > b.x0 - m && c.x < b.x1 + m && c.y + m > b.y0 && c.y < b.y1 + 2) { sprinkleCatch(st, k, c, 'catch'); return true; }
    // hitting the body below the basket: it bounces off
    if (!c.bonked && c.state === 'fall' && c.vy > 0 && c.x + c.r > p.x && c.x - c.r < p.x + p.w && c.y + c.r > p.y + 6 && c.y - c.r < p.y + p.h) {
      c.bonked = true; c.vx = (Math.sign(c.x - b.cx) || 1) * 130; c.vy = -Math.min(180, c.vy * 0.4);
    }
  }
  return false;
}
function sprinkleCandyCol(c) {
  if (c.kind === 'gold') return C.gold;
  if (c.kind === 'mint') return '#ff5f6d';
  if (c.kind === 'cupcake') return '#ff9ccf';
  if (c.kind === 'sprinkle') return SPRINKLE_SPR[c.col % 7];
  return SPRINKLE_GUM[c.col % 7];
}

/* ---------- effects (looks only) ---------- */
function sprinkleFx(st, x, y, vx, vy, life, col, size, grav, kind) {
  if (!st.vis || G.particles.length > 420) return;
  fxAdd({ kind: kind === 'spark' ? 'star' : kind === 'smoke' ? 'soft' : 'dot', x, y, vx, vy, life, col, size: kind === 'spark' ? size * 1.8 : size, grow: kind === 'smoke' ? size * 1.2 : 0, grav, drag: 1.6, rot: 0, vr: 3 });
}
function sprinkleVisNew() { return { words: [], lean: 0 }; }
function sprinkleVisTick(st, dt) {
  const v = st.vis; if (!v) return;
  let n = 0;
  for (const w of v.words) { w.t += dt; if (w.t < 0.9) v.words[n++] = w; }
  v.words.length = n; n = 0;
  for (const j of st.jelly) { j.t += dt; if (j.t < 0.9) st.jelly[n++] = j; }
  st.jelly.length = n;
  for (const s of st.pl) { s.popT += dt; s.tilt *= Math.exp(-dt * 6); }
  if (st.cuSay) { st.cuSay.t += dt; if (st.cuSay.t > 3.5) st.cuSay = null; }
  for (const k of [0, 1]) if (st.hint[k]) { st.hint[k].t += dt; if (st.hint[k].t > 4.5) st.hint[k] = null; }
}

/* ---------- the tick ---------- */
function sprinkleInput(p) {
  const i = p.input;
  return { left: !!i.left, right: !!i.right, jump: !!i.jump, down: !!i.down, act: !!i.act };
}
function sprinkleRoundOver(st, winner) {
  st.over = true;
  // whatever is still falling turns into a puff of sugar; gobstoppers pop
  for (const c of st.candy) if (c.state === 'fall') sprinkleFx(st, c.x, c.y, 0, -20, 0.4, 'rgba(255,248,252,0.85)', c.r, 0, 'smoke');
  st.candy = st.candy.filter(c => c.state !== 'fall');
  for (const g of st.gobs) if (g.popT < 0) { g.popT = 0; Sfx.play('sprinklePop'); }
  st.warn.length = 0;
  if (winner >= 0) st.pl[winner].joyT = 0.01;
}
// live = the round is live; false during the round-end banner (no keys, no new candy)
function sprinkleTick(dt, live) {
  const st = G.mst;
  st.t += dt;
  if (live) {
    st.left = Math.max(0, st.left - dt);
    // gobstopper warnings and drops
    while (st.gobPlan.length && st.t >= st.gobPlan[0].at) sprinkleGobWarn(st, st.gobPlan.shift().mega);
    for (const w of st.warn) {
      w.t -= dt;
      if (w.t <= 0) { st.gobs.push(sprinkleGobNew(st, w.x, w.mega)); Sfx.play('sprinkleGobDrop'); }
    }
    st.warn = st.warn.filter(w => w.t > 0);
    // the conveyor flips now and then, with a warning first
    if (st.twist === 'belt') {
      const b = st.belt;
      b.flipIn -= dt;
      if (b.flipIn <= 1.3 && !b.warned) { b.warned = true; Sfx.play('sprinkleBeltWarn'); }
      if (b.flipIn <= 0) { b.v = -b.v; b.flipIn = 7 + sprinkleRand() * 2.5; b.warned = false; Sfx.play('sprinkleBelt'); }
    }
  }
  if (st.twist === 'belt') st.belt.phase += st.belt.v * dt;
  const order = G.tickN & 1 ? [G.players[1], G.players[0]] : G.players;
  for (const p of order) {
    const inp = live ? sprinkleInput(p) : null;
    sprinkleAct(st, p, inp, live);
    sprinkleMove(st, p, inp, dt);
  }
  sprinkleBumps(st, live);
  for (const p of G.players) { p.pendingJump = false; if (!live) p.pendingAct = false; }
  sprinkleShakerStep(st, dt, live && !st.over);
  for (const g of st.gobs) sprinkleGobStep(st, g, dt, live && !st.over);
  st.gobs = st.gobs.filter(g => g.popT < 0.35);
  sprinklePigStep(st, dt, live && !st.over); sprinkleFloodStep(st, dt, live && !st.over);
  sprinkleCandyStep(st, dt, live && !st.over);
  for (const p of G.players) { const s = st.pl[p.id]; p.mood = p.stun > 0 ? 'wow' : s.joyT ? 'happy' : st.over && G.match && G.match.end && G.match.end.winner === 1 - p.id ? 'sad' : s.dashT > 0 ? 'fierce' : st.gobs.some(g => g.popT < 0 && Math.hypot(g.x - p.x, g.y - p.y) < 110) ? 'scared' : null; }
  // the winner hops for joy during the banner
  for (const s of st.pl) {
    if (!s.joyT) continue;
    s.joyT += dt;
    const p = G.players[s.k];
    if (p.grounded && s.joyT > 0.25) { p.vy = -430; p.grounded = false; s.joyT = 0.01; p.sx = 0.8; p.sy = 1.25; }
  }
  sprinkleVisTick(st, dt);
  if (!live || st.over) return;
  if (st.sdWin >= 0) { if (matchRoundEnd(st.sdWin, 'Caught the golden candy first!')) sprinkleRoundOver(st, st.sdWin); return; }
  // hints for people (never for the computer): a bump reminder in rounds 1-2 if they haven't tried it
  if (G.match.round <= 2 && st.t > 13 && !st.bumpHinted) {
    st.bumpHinted = true;
    for (const k of [0, 1]) if (!sprinkleCpu(k) && st.stat.dashes[k] === 0 && !st.hint[k]) st.hint[k] = { n: 'bump', t: 0 };
  }
  // a gold basket's catch-up candy, or the end of the clock
  if (st.left <= 0) {
    const [a, b] = st.pl, w = a.score === b.score ? -1 : a.score > b.score ? 0 : 1;
    if (st.sd) { if (matchRoundEnd(-1, 'Nobody caught a golden candy!')) sprinkleRoundOver(st, -1); return; }
    const hi = Math.max(a.score, b.score), lo = Math.min(a.score, b.score);
    const why = w < 0 ? 'Tied at ' + hi + ' candy!' : hi - lo === 1 ? 'Most candy, by just one! ' + hi + ' to ' + lo : 'Most candy: ' + hi + ' to ' + lo + '!';
    if (w >= 0) {
      const best = st.stat.best;
      if (!best || hi > best.n) st.stat.best = { k: w, n: hi, tw: st.twist };
    }
    if (matchRoundEnd(w, why)) sprinkleRoundOver(st, w);
    return;
  }
  // tick sounds in the last 5 seconds, and a call at 10
  const sec = Math.ceil(st.left);
  if (sec !== st.lastSec) {
    st.lastSec = sec;
    if (sec <= 5 && sec > 0) Sfx.play('tick');
  }
  if (st.tenSay != null) { st.tenSay += dt; if (st.tenSay > 2) st.tenSay = null; }
}

MODES.sprinkle = {
  rand: Math.random,
  setup(st, L) {
    for (const row of L.grid) row.fill('.');
    st.stat = { caught: [0, 0], gold: [0, 0], bumps: [0, 0], spills: [0, 0], scoops: [0, 0], bonks: [0, 0], jumps: [0, 0], dashes: [0, 0], pig: [0, 0], pigs: [0, 0],
      total: [0, 0], clashes: 0, dropped: 0, plops: 0, best: null };
    const mix = SPRINKLE_MIX.slice();
    for (let i = mix.length - 1; i > 0; i--) { const j = Math.floor(this.rand() * (i + 1)); [mix[i], mix[j]] = [mix[j], mix[i]]; }
    st.order = ['plain', ...mix.slice(0, 4)];
    st.forceTwist = this.testTwist || null;
    st.bonkSeen = [0, 0];
    st.vis = sprinkleVisNew();
    st.pl = [sprinklePlNew(0), sprinklePlNew(1)]; st.surf = sprinkleLayout('plain'); st.candy = []; st.gobs = []; st.warn = []; st.jelly = [];
  },
  roundLines() {
    const st = G.mst, tw = SPRINKLE_TWISTS[st.twist], s = st.pl && st.pl.find(q => q.gold); if (!tw) return null;
    return [tw.name, tw.hint, !s ? '' : s.gold >= 2 ? 'Gold basket and candy magnet for ' + NAMES[s.k] : 'A wide gold basket for ' + NAMES[s.k], s ? s.k : -1];
  },
  resetRound(n, info) {
    const st = G.mst, m = G.match, P = SPRINKLE, L = G.level;
    st.counted = false; // (each round's candy joins the match total once, at the round-end banner)
    st.sd = !!info.suddenDeath;
    st.twist = info.suddenDeath ? 'golden' : (st.forceTwist || st.order[Math.min(n, st.order.length) - 1]);
    { const now = SPRINKLE_LOOKS[st.twist], nx = SPRINKLE_LOOKS[st.order[n]] || SPRINKLE_LOOKS.golden; L.def.scenes = [now.scene, nx.scene]; } // (the next round's backdrop is painted while this one plays)
    st.surf = sprinkleLayout(st.twist);
    st.pl = [sprinklePlNew(0), sprinklePlNew(1)];
    st.candy = []; st.gobs = []; st.warn = []; st.jelly = []; st.cid = 1;
    st.t = 0; st.left = st.sd ? P.sdCap : P.roundT; st.lastSec = Math.ceil(st.left); st.over = false; st.tenSay = null; st.sdWin = -1;
    st.cuDone = false; st.cuFor = -1; st.cuSay = null; st.hint = [null, null]; st.bumpHinted = false; st.goldSaid = false;
    st.pin = null; st.pigDone = false; st.flood = null;
    st.vis = sprinkleVisNew();
    st.shaker = { x: 480, tx: 480, state: 'wait', wait: 0.35, shake: 0, next: 'gumdrop', n: 0, side: this.rand() < 0.5 ? 1 : -1, wob: 0, cu: false };
    st.belt = { v: (this.rand() < 0.5 ? -1 : 1) * P.beltV, flipIn: 7 + this.rand() * 2, warned: false, phase: 0 };
    // golden candy: one now and then (none in the sudden death, where every drop is golden)
    st.goldAt = st.sd ? [] : [8 + this.rand() * 16];
    st.gobPlan = st.twist === 'mega' ? [{ at: 1.6, mega: true }] : st.sd ? [{ at: 5 }] : [{ at: 5.5 + this.rand() * 2 }, { at: 18 + this.rand() * 3 }];
    // whoever trails in rounds gets a gold basket (wider), 2+ behind also a candy magnet
    for (const s of st.pl) {
      const behind = s.k === 0 ? m.wins[1] - m.wins[0] : m.wins[0] - m.wins[1];
      s.gold = st.sd ? 0 : Math.max(0, behind);
      if (s.gold >= 1) s.bw = P.goldBasketW;
      if (s.gold >= 2) s.magnet = true;
    }
    // both on their spawns (mirror images), standing on the floor
    G.players.forEach((p, k) => {
      p.x = L.spawns[k].x; p.y = P.floorY - p.h; p.vx = 0; p.vy = 0; p.grounded = true; p.face = k === 0 ? 1 : -1; p.stun = 0; p.stompSafe = 0;
    });
    G.particles.length = 0;
  },
  go() {
    const st = G.mst;
    Sfx.play('sprinkleGo');
    for (const s of st.pl) if (s.gold) sprinklePop(st, s.k, s.gold >= 2 ? 'Gold basket + magnet!' : 'Gold basket!', C.gold);
  },
  step(dt) { sprinkleTick(dt, true); },
  idle(dt) {
    const st = G.mst, m = G.match; if (!st.pl || !st.surf) return;
    for (const p of G.players) { p.pendingAct = false; p.pendingJump = false; }
    if (m.phase === 'end') {
      if (!st.over) sprinkleRoundOver(st, m.end ? m.end.winner : -1);
      if (st.counted === false) { st.counted = true; for (const k of [0, 1]) st.stat.total[k] += st.pl[k].score; }
      sprinkleTick(dt, false); return;
    }
    // before GO: standing at the start, the shaker waits in the middle
    sprinkleVisTick(st, dt);
    st.shaker.wob += dt;
    if (m.phase === 'count' && !st.goldSaid) { st.goldSaid = true; if (st.pl.some(s => s.gold)) Sfx.play('sprinkleGoldHelp'); }
  },
  tiebreak() {
    const st = G.mst, s = st.stat, g = s.gold;
    if (g[0] !== g[1]) return { winner: g[0] > g[1] ? 0 : 1, reason: 'Most golden candy this match!' };
    const t = s.total;
    if (t[0] !== t[1]) return { winner: t[0] > t[1] ? 0 : 1, reason: 'Most candy this match!' };
    return -1;
  },
  pictures() { sprinklePictures(); },
  backdrop() { return sprinkleBackdrop(); },
  draw() { sprinkleDrawWorld(); },
  drawTop() { sprinkleDrawTop(); },
  hud() { sprinkleHud(); },
  stats() {
    const s = G.mst.stat;
    const out = [
      { label: 'Candy caught', values: [s.caught[0] + s.scoops[0], s.caught[1] + s.scoops[1]] },
      { label: 'Golden candy', values: s.gold.slice() },
      { label: 'Bumps', values: s.bumps.slice() },
      { label: 'Piñata hits', values: s.pig.slice() },
    ];
    if (s.best) out.push('Sweetest round: ' + NAMES[s.best.k] + ', ' + s.best.n + ' candy (' + SPRINKLE_TWISTS[s.best.tw].name + ').');
    const bk = s.bonks[0] + s.bonks[1], sc = s.scoops[0] + s.scoops[1];
    if (bk > 0) out.push('Gobstopper boings: ' + bk + (sc ? ', spilled candy scooped up: ' + sc : '') + '. All bouncy, nobody hurt!');
    else if (sc > 0) out.push('Spilled candy scooped up: ' + sc + '.');
    return out;
  },
  // test access for the bot harness and the computer brain (no window globals)
  test: { SPRINKLE, SPRINKLE_KINDS, SPRINKLE_TWISTS, predict: sprinklePredict, surfBelow: sprinkleSurfBelow, basket: sprinkleBasket, layout: sprinkleLayout },
};


/* ---------- drawing (the pictures: js/levels/world16/sprinkle-catch-art.js) ---------- */
function sprinkleStar(x, y, r, col, rot = 0) {
  ctx.fillStyle = col; ctx.beginPath();
  for (let i = 0; i < 10; i++) { const a = rot + i * Math.PI / 5 - Math.PI / 2, rr0 = i % 2 ? r * 0.45 : r; ctx.lineTo(x + Math.cos(a) * rr0, y + Math.sin(a) * rr0); }
  ctx.closePath(); ctx.fill();
}
function sprinkleDrawTop() {
  const st = G.mst, m = G.match; if (!st.surf || !st.pl || !st.vis) return;
  for (const g of st.gobs) sprinkleDrawGob(g);
  for (const k of [0, 1]) sprinkleDrawBasket(st, k);
  const big = sprinkleBig(), box = G.matchHudBox;
  const clearTop = (x, y) => (box && y < box.y1 + 40 && x > box.x0 - 70 && x < box.x1 + 70 ? box.y1 + 40 : Math.max(y, 24));
  // (what a player says pushes the score words over its head up a little)
  const said = st.pl.filter(s => s.pop && s.popT < 1.1).map(s => { const p = G.players[s.k]; return { x: clamp(p.x + p.w / 2, 90, W - 90), y: p.y - 50 - 20 * s.popT, half: s.pop.length * 5.5, up: 46 * Math.min(1, s.popT * 9, (1.1 - s.popT) * 5) }; });
  const over = w => said.reduce((up, q) => (Math.abs(w.x - q.x) < q.half + w.text.length * 5 && w.y - 22 * w.t / 0.9 < q.y + 22 && w.y - 22 * w.t / 0.9 > q.y - 90 ? Math.max(up, q.up) : up), 0);
  for (const w of st.vis.words) { const k = w.t / 0.9; ctx.globalAlpha = 1 - k * k; bigText(w.text, w.x, clearTop(w.x, w.y - 22 * k - over(w)), (big ? 22 : 16) * (w.big ? 1.6 : 1), w.col, 1 + 0.4 * Math.max(0, 1 - k * 6)); ctx.globalAlpha = 1; }
  for (const s of st.pl) {
    if (s.popT >= 1.1 || !s.pop) continue;
    const p = G.players[s.k], k = s.popT / 1.1, x = clamp(p.x + p.w / 2, 90, W - 90);
    ctx.globalAlpha = 1 - k * k;
    bigText(s.pop, x, clearTop(x, p.y - 50 - 22 * k), big ? 24 : 18, s.popCol, 1 + 0.3 * Math.max(0, 1 - k * 5));
    ctx.globalAlpha = 1;
  }
  // the winner's basket sparkles during the banner
  if (m && m.phase === 'end' && m.end && m.end.winner >= 0 && sprinkleVR() < 0.3) {
    const p = G.players[m.end.winner];
    sprinkleFx(st, p.x + p.w / 2 + (sprinkleVR() - 0.5) * 40, p.y - 20, (sprinkleVR() - 0.5) * 60, -60 - sprinkleVR() * 60, 0.7, [C.gold, PCOL[m.end.winner], '#ffffff'][Math.floor(sprinkleVR() * 3)], 5, 60, 'spark');
  }
}

/* ---------- HUD ---------- */
// each player's own keys (none for the computer)
function sprinkleKeys(id) {
  let k = 'kb'; try { k = actKey(id); } catch (e) { k = 'kb'; }
  if (k === 'pad') return { run: 'stick', jump: glyph('a'), drop: 'stick ▼', bump: glyph('act'), bumpIs: glyph('act') + ' bump' };
  if (k === 'touch') return { run: '◀ ▶', jump: '▲', drop: '▼', bump: 'the bump button', bumpIs: 'bump button' };
  return id === 0 ? { run: 'A D', jump: 'W', drop: 'S', bump: 'F', bumpIs: 'F bump' } : { run: '← →', jump: '↑', drop: '↓', bump: '/', bumpIs: '/ bump' };
}
function sprinkleChip(label, x, y, big, col, gold) {
  const fs = big ? 18 : 13, h = big ? 30 : 22;
  ctx.font = '700 ' + fs + 'px "Atkinson Hyperlegible", system-ui, sans-serif';
  const w = Math.min(W - 12, ctx.measureText(label).width + (big ? 26 : 20)), cx = clamp(x, w / 2 + 6, W - w / 2 - 6), cy = clamp(y, h / 2 + 4, H - h / 2 - 4);
  pill(cx - w / 2, cy - h / 2, w, h); ctx.fillStyle = col; ctx.fillRect(cx - w / 2 + h * 0.3, cy + h / 2 - 3.4, w - h * 0.6, 1.8);
  text(label, cx, cy + 0.5, fs, gold ? C.gold : C.paper, 'center', 'body');
}
function sprinkleHud() {
  const st = G.mst, m = G.match; if (!st.pl || !st.surf || !m) return;
  const big = sprinkleBig(), tw = SPRINKLE_TWISTS[st.twist], box = G.matchHudBox;
  const fsB = big ? 20 : 13, hB = big ? 36 : 26;
  // bottom corners: each basket's candy (gold edge with a gold basket)
  for (const s of st.pl) {
    const left = s.k === 0, sz = big ? 1.4 : 1, pw = 138 * sz, ph = 40 * sz, y = H - 6 - ph, x = left ? 14 : W - 14 - pw;
    pill(x, y, pw, ph); ctx.fillStyle = s.gold ? C.gold : PCOL[s.k]; ctx.fillRect(x + 10 * sz, y + ph - 5 * sz, pw - 20 * sz, 2.2 * sz);
    text(NAMES[s.k], left ? x + 14 * sz : x + pw - 14 * sz, y + ph / 2 + 0.5, 18 * sz, PCOL[s.k], left ? 'left' : 'right');
    spaPut(spaSp('icon', 44, 40, 22, 26, SPART.icon, 2), left ? x + 70 * sz : x + pw - 70 * sz, y + ph / 2 + 2 * sz, 0.85 * sz);
    const lead = s.score > st.pl[1 - s.k].score;
    text(String(s.score), left ? x + pw - 14 * sz : x + 14 * sz, y + ph / 2 + 1, (lead ? 26 : 23) * sz, lead ? C.gold : C.paper, left ? 'right' : 'left');
  }
  // the round clock, under the match score
  {
    const cy = box ? box.y1 + 4 : 48, ch = big ? 34 : 26, sec = Math.ceil(st.left), live = m.phase === 'live' && !st.over;
    const warn = live && sec <= 5, lab = Math.floor(sec / 60) + ':' + String(sec % 60).padStart(2, '0');
    const cw = big ? 96 : 72;
    pill(W / 2 - cw / 2, cy, cw, ch);
    // a ring that empties over the round
    const f = clamp(st.left / (st.sd ? SPRINKLE.sdCap : SPRINKLE.roundT), 0, 1), rx = W / 2 - cw / 2 + ch / 2, ry = cy + ch / 2, rad = ch / 2 - 5;
    ctx.strokeStyle = 'rgba(246,239,223,0.25)'; ctx.lineWidth = 3; circle(rx, ry, rad); ctx.stroke();
    ctx.strokeStyle = warn ? C.gold : '#cf8a94'; ctx.beginPath(); ctx.arc(rx, ry, rad, -Math.PI / 2, -Math.PI / 2 + SPRINKLE_TAU * f); ctx.stroke();
    text(lab, W / 2 + ch / 4, cy + ch / 2 + 0.5, warn ? (big ? 24 : 18) : (big ? 22 : 16), warn ? C.gold : C.paper, 'center');
    // the last five seconds, big and see-through in the middle
    if (warn && sec > 0) {
      const k = sec - st.left;
      ctx.globalAlpha = 0.5 * (1 - k * 0.6);
      bigText(String(sec), W / 2, 220, 90, C.gold, 1 + 0.35 * Math.pow(1 - Math.min(1, k * 3), 2));
      ctx.globalAlpha = 1;
    }
    if (st.tenSay != null && live) {
      const k = st.tenSay / 2;
      ctx.globalAlpha = clamp(Math.min(st.tenSay / 0.15, (2 - st.tenSay) / 0.4), 0, 1);
      bigText(st.sd ? '10 seconds left!' : 'Gumball flood! Catch!', W / 2, 200 - 10 * k, big ? 38 : 34, C.gold, 1 + 0.2 * Math.max(0, 1 - k * 6));
      ctx.globalAlpha = 1;
    }
  }
  if (m.phase === 'live' || m.phase === 'end') {
    // top right: the catch-up golden candy, announced
    if (st.cuSay) {
      const lab = 'Golden candy for ' + NAMES[st.cuSay.k] + '!';
      ctx.font = '700 ' + fsB + 'px "Atkinson Hyperlegible", system-ui, sans-serif';
      const w = ctx.measureText(lab).width + (big ? 36 : 28), x1 = W - 14, yy = Math.max(46, box && x1 - w < box.x1 + 8 ? box.y1 + (big ? 44 : 36) : 0); // (below the Menu button)
      ctx.globalAlpha = clamp((3.5 - st.cuSay.t) / 0.4, 0, 1);
      pill(x1 - w, yy, w, hB);
      text(lab, x1 - (big ? 18 : 14), yy + hB / 2 + 0.5, fsB, C.gold, 'right', 'body');
      ctx.globalAlpha = 1;
    }
    // tips for people, in their own keys (never for the computer)
    let prevY = null;
    for (const k of [0, 1]) {
      const h = st.hint[k], p = G.players[k]; if (!h || sprinkleCpu(k) || m.phase !== 'live') continue;
      const kk = sprinkleKeys(k);
      const lab = h.n === 'bonk' ? 'Watch the gobstopper’s shadow: run or jump!' : 'Bump ' + NAMES[1 - k] + ' with ' + kk.bump + ': they spill a candy!';
      ctx.globalAlpha = clamp(Math.min(h.t / 0.2, (4.5 - h.t) / 0.4), 0, 1);
      let y = Math.min(p.y + p.h + (big ? 26 : 20), H - 22); // (under the feet: over the head is where the scores go up)
      // both players' tips at once (2 players): stack them so they never overlap
      const gap = big ? 34 : 26;
      if (prevY != null && Math.abs(y - prevY) < gap) y = prevY - gap < (box ? box.y1 + 24 : 20) ? prevY + gap : prevY - gap;
      prevY = y;
      sprinkleChip(lab, y > 470 ? clamp(p.x + p.w / 2, big ? 400 : 330, big ? 560 : 630) : p.x + p.w / 2, y, big, PCOL[k], false); // (down there clear of the two score boards)
      ctx.globalAlpha = 1;
    }
  }
}

Sfx.extra.sprinklePigIn = function () { [392, 523, 659, 784].forEach((f, i) => this.tone(f, 0.12, 'triangle', 0.045, null, i * 0.08)); this.tone(180, 0.3, 'sawtooth', 0.02, 260, 0.3); };
Sfx.extra.sprinklePig = function (p) { this.noise(0.09, { f: 1400, to: 300, vol: 0.09 }); this.tone(170 * p, 0.12, 'triangle', 0.08, 90); this.tone(700, 0.14, 'sawtooth', 0.018, 1100, 0.03); };
Sfx.extra.sprinklePigPop = function () { this.noise(0.4, { f: 2600, to: 200, vol: 0.14 }); this.tone(120, 0.3, 'triangle', 0.1, 50); [784, 988, 1175, 1568, 1976].forEach((f, i) => this.tone(f, 0.12, 'triangle', 0.04, null, 0.08 + i * 0.06)); };
Sfx.extra.sprinkleRumble = function () { this.noise(1.6, { f: 160, to: 420, vol: 0.13 }); this.tone(52, 1.4, 'sawtooth', 0.05, 74); };
Sfx.extra.sprinkleCatch = function (p) { this.tone(880 * p, 0.06, 'triangle', 0.045, 1320 * p); this.tone(1320 * p, 0.06, 'triangle', 0.03, null, 0.05); };
Sfx.extra.sprinkleGold = function (p) { [1046, 1318, 1568, 2093].forEach((f, i) => this.tone(f * p, 0.09, 'triangle', 0.045, null, i * 0.05)); };
Sfx.extra.sprinkleScoop = function (p) { this.tone(520 * p, 0.07, 'triangle', 0.04, 980 * p); };
Sfx.extra.sprinkleSpill = function (p) { [900, 700, 520].forEach((f, i) => this.tone(f * p, 0.06, 'triangle', 0.035, null, i * 0.05)); };
Sfx.extra.sprinkleJelly = function (p) { this.tone(200 * p, 0.22, 'sine', 0.07, 700 * p); };
Sfx.extra.sprinkleDash = function (p) { this.tone(240 * p, 0.12, 'sawtooth', 0.025, 520 * p); };
Sfx.extra.sprinkleBoing = function (p) { this.tone(160 * p, 0.3, 'sine', 0.09, 620 * p); this.tone(320 * p, 0.18, 'triangle', 0.03, 900 * p, 0.05); };
Sfx.extra.sprinkleShield = function () { this.tone(1200, 0.08, 'sine', 0.035, 1600); };
Sfx.extra.sprinkleBump = function (p) { this.tone(300 * p, 0.08, 'square', 0.04, 180 * p); this.tone(500 * p, 0.12, 'sine', 0.04, 900 * p, 0.04); };
Sfx.extra.sprinkleThud = function () { this.tone(120, 0.08, 'triangle', 0.04, 80); };
Sfx.extra.sprinkleGobBounce = function () { this.tone(140, 0.12, 'sine', 0.05, 260); };
Sfx.extra.sprinklePop = function () { this.tone(600, 0.06, 'square', 0.035, 1200); [1046, 1318, 1568].forEach((f, i) => this.tone(f, 0.07, 'triangle', 0.03, null, 0.05 + i * 0.04)); };
Sfx.extra.sprinkleWhistle = function () { this.tone(1400, 0.5, 'sine', 0.03, 600); };
Sfx.extra.sprinkleGobDrop = function () { this.tone(220, 0.18, 'sine', 0.05, 120); };
Sfx.extra.sprinkleShake = function () { [0, 0.05, 0.1].forEach(d => this.tone(2400, 0.03, 'square', 0.008, 1800, d)); };
Sfx.extra.sprinkleStorm = function () { [0, 0.03, 0.06, 0.09, 0.12].forEach((d, i) => this.tone(1800 + i * 200, 0.03, 'triangle', 0.015, null, d)); };
Sfx.extra.sprinkleTing = function () { this.tone(1568, 0.25, 'sine', 0.04); this.tone(2093, 0.3, 'sine', 0.03, null, 0.08); };
Sfx.extra.sprinkleGumBounce = function () { this.tone(330, 0.08, 'sine', 0.03, 520); };
Sfx.extra.sprinklePlop = function () { this.tone(260, 0.05, 'triangle', 0.02, 140); };
Sfx.extra.sprinkleBeltWarn = function () { [0, 0.18, 0.36].forEach(d => this.tone(660, 0.08, 'square', 0.025, null, d)); };
Sfx.extra.sprinkleBelt = function () { this.tone(180, 0.25, 'sawtooth', 0.025, 320); };
Sfx.extra.sprinkleTen = function () { this.tone(784, 0.1, 'triangle', 0.04); this.tone(988, 0.12, 'triangle', 0.04, null, 0.1); };
Sfx.extra.sprinkleGo = function () { this.tone(523, 0.08, 'triangle', 0.04); this.tone(784, 0.14, 'triangle', 0.04, null, 0.07); };
Sfx.extra.sprinkleGoldHelp = function () { this.tone(784, 0.1, 'triangle', 0.05); this.tone(1046, 0.12, 'triangle', 0.045, null, 0.08); this.tone(1318, 0.16, 'triangle', 0.04, null, 0.16); };
/* ===== end of 16-4 Sprinkle Catch ===== */
