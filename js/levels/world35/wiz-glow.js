/* Pip & Bo - Level 35-1 Moonwick Academy: class 4 'glow' (Light Spell, spell Glow). */
'use strict';

/* ===== 35-1 class 4: Light Spell (WIZ_PHASES.glow) ===============================================================
   The midnight cellars, pitch dark, scrolling right. One carries the wand light; the other can only see, and only move
   properly, where light falls. Ink shadows creep in from the dark, and the pair leaves a trail of burning candles.

   THE TWO JOBS (room field `first` is the LIGHT, for the whole class)
   - LIGHT (action word "flash"): the wand makes a circle of light WIZGLOW.r px across the middle. HOLD UP (W / ↑ / ▲,
     the jump button: the LIGHT never jumps) to raise it (the circle lifts 120 px to light ledges above), HOLD DOWN to
     lower it. The action is a bright FLASH: the circle doubles for 0.6 s and every shadow in it puffs away (then
     WIZGLOW.flash.rest s rest). The LIGHT walks along the floor; pits and gates stop it.
   - FINDER (action word "pull"): outside the light the dark is sticky: they creep (WIZGLOW.creep px/s) and can't jump.
     Inside it they run and jump freely. They do the athletic work: jump up to ledges and pull levers that open gates
     and drop bridges over the pits for the LIGHT (a lever needs no light, only reaching it does).
   So the LIGHT can't pass a gate or a pit without the FINDER, and the FINDER can't jump without the LIGHT.
   Each lever also lights a wall torch past its gate or bridge (ph.torches): the pool under it counts as light, for good.
   In the Old Well glowcaps (ph.caps) drink the wand's light and shine on by themselves for WIZGLOW.cap.t s.

   HAZARDS. Ink shadows (blobs with two white eyes) slide in from the screen edges toward whoever stands in the dark or
   at the rim of the light; they can't come into the bright middle (standing still in the light is always safe). A
   shadow that touches a player grabs their feet for 1.5 s (no Oops); three grabs on one player inside 10 s is
   "Lights out!": an Oops, and both pop back to the last lantern post. Drips from the ceiling snuff the wand for 1 s
   (a ripple ring shows where first). Glow moths (part 3) follow the light and dim it by a third until flashed away.
   Falling into a pit: an Oops, back to the edge.

   COURSE: three parts, lantern posts as flags (every post the LIGHT passes is the safe spot):
     1 The Coal Cellar          gates with levers on ledges (one needs the wand raised: two ledges high)
     2 The Old Well             pits: jump over in the light, pull the far lever, the bridge drops; drips; glowcaps
     3 The Crypt of Lost Homework  shadows from both sides, glow moths, a gate, a pit, a gate ... and from WIZGLOW.big.from
                                on the BIG SHADOW (ph.big) comes after them: a wall of ink with two white eyes, rolling
                                right at big.v px/s over everything, light or not. A flash close to it throws it back
                                big.push px. Whoever it catches: "Lights out!". At the exit door the great chandelier
                                catches light and it flees.
   Between the parts a lantern room (lit, everyone moves freely). GOLD HELP after WIZ.goldAfter Oops in one part: a gold
   candle, the light circle is 40% bigger for 30 s (announced).
   Stats (st.stats.glow): levers, flashes, puffed, grabs.   Names: wizGlow* / WIZGLOW*.   Its pictures: art-glow.js. */
const WIZGLOW = {
  floor: 430,
  r: 118,                       // the light's radius
  raise: 120, lower: 50, raiseV: 420,
  creep: 55,
  flash: { t: 0.6, rest: 4, k: 2 },
  grab: { t: 1.5, n: 3, win: 10 },
  shadow: { v: 72, repel: 0.78, push: 160, size: 16 },
  drip: { period: 4.2, warn: 1.1, snuff: 1 },
  moth: { every: 11, dim: 2 / 3 },
  gate: { w: 16, h: 470 },        // (up to the ceiling: nobody hops over a gate)
  goldT: 30, goldK: 1.4,
  torch: { r: 100, up: 70 }, cap: { t: 6, r: 66 },
  // the big shadow of the last stretch: how far behind it wakes, its speed, how far a flash throws it back
  big: { from: 9110, gap: 300, v: 58, push: 220, near: 130 },
  // three parts built from a pattern (see wizGlowParts): g90 a gate with its lever on a ledge, g165 a gate with its
  // lever two ledges up (the wand raised), p a pit with its lever on the far side
  len: 3400, every: 430, first: 520,
  seq: [['g90', 'g165', 'g90', 'g165', 'g90', 'g165'], ['p', 'g165', 'p', 'g90', 'p', 'g165'], ['g90', 'p', 'g165', 'p', 'g165', 'p', 'g90']],
  shadowEvery: [6.5, 5, 3.2],
  gateRise: 0.9,
};
WIZGLOW.parts = WIZGLOW.seq.map((seq, k) => {
  const K = WIZGLOW, x0 = k * K.len, pt = { x0, x1: x0 + K.len, room: k < 2 ? [x0 + K.len - 240, x0 + K.len] : null, end: k === 2 ? x0 + K.len - 180 : null,
    shadowEvery: K.shadowEvery[k], sides: k === 2 ? 2 : 1, moths: k === 2, gates: [], pits: [], drips: [] };
  seq.forEach((o, i) => {
    const x = x0 + K.first + i * K.every;
    if (o === 'p') pt.pits.push({ x, w: 90 + 5 * k, lever: [x + 90 + 5 * k + 80, 0] });
    else if (o === 'g90') pt.gates.push({ x, lever: [x - 80, 90] });
    else pt.gates.push({ x, lever: [x - 80, 165], steps: [[x - 170, 85]] });
    if (k > 0 && i % 2 === 1) pt.drips.push(x + Math.round(K.every / 2));
  });
  return pt;
});
const WIZGLOW_NEWS = ['Part 1: The Coal Cellar. Light the way, pull the levers!', 'Part 2: The Old Well. Mind the pits and the drips!', 'Part 3: The Crypt of Lost Homework. Shadows from both sides!'];

function wizGlowSetup(st, L) {
  const ph = st.ph, K = WIZGLOW;
  ph.light = L.def.first || 0; ph.find = 1 - ph.light;
  ph.part = 0; ph.t = 0; ph.raise = 0; ph.flashT = 0; ph.flashCool = 0; ph.snuff = 0; ph.gold = 0; ph.done = false;
  ph.solids = []; ph.gates = []; ph.pits = []; ph.levers = []; ph.drips = []; ph.posts = []; ph.shadows = []; ph.moths = []; ph.spawnT = 3; ph.mothT = 6;
  ph.torches = []; ph.caps = []; ph.big = { on: false, x: 0, push: 0, n: 0 };
  ph.grabs = [[], []]; ph.grabT = [0, 0]; ph.safeX = [0, 0];
  const S = ph.solids, F = K.floor;
  S.push({ x0: -40, y0: -400, x1: 0, y1: 800, kind: 'wall' });
  // the floor, with pits cut out
  const cuts = [];
  K.parts.forEach((pt, k) => {
    for (const pi of pt.pits) {
      const p = { part: k, x0: pi.x, x1: pi.x + pi.w, down: false };
      ph.pits.push(p); cuts.push(p);
      const lv = { part: k, x: pi.lever[0], y: F - pi.lever[1], pit: p, pulled: false };
      ph.levers.push(lv);
      if (pi.lever[1]) S.push({ x0: lv.x - 48, y0: lv.y, x1: lv.x + 48, y1: lv.y + 12, one: true, kind: 'ledge' });
      p.bridge = { x0: p.x0 - 4, y0: F, x1: p.x1 + 4, y1: F + 14, kind: 'bridge', off: true };
      S.push(p.bridge);
      ph.torches.push({ x: p.x1 + 116, lv, lit: false });
      if (k === 1) ph.caps.push({ x: p.x0 - 62, t: 0, k: 0 }, { x: p.x1 + 36, t: 0, k: 2 });
    }
    for (const g of pt.gates) {
      const gt = { part: k, x: g.x, open: false, rect: { x0: g.x, y0: F - K.gate.h, x1: g.x + K.gate.w, y1: F, kind: 'gate' } };
      ph.gates.push(gt); S.push(gt.rect);
      const lv = { part: k, x: g.lever[0], y: F - g.lever[1], gate: gt, pulled: false };
      ph.levers.push(lv);
      ph.torches.push({ x: g.x + 74, lv, lit: false });
      if (k === 1) ph.caps.push({ x: g.x - 250, t: 0, k: 1 });
      if (g.lever[1]) S.push({ x0: lv.x - 48, y0: lv.y, x1: lv.x + 48, y1: lv.y + 12, one: true, kind: 'ledge' });
      for (const [sx, sh] of g.steps || []) S.push({ x0: sx - 60, y0: F - sh, x1: sx + 60, y1: F - sh + 12, one: true, kind: 'ledge' });
    }
    for (const dx of pt.drips) ph.drips.push({ part: k, x: dx, ph: (dx % 7) * 0.5, state: 'off' });
    ph.posts.push({ part: k, x: pt.x0 + 70, lit: k === 0 }, { part: k, x: Math.round((pt.x0 + (pt.room ? pt.room[0] : pt.end)) / 2 / 10) * 10, lit: false });
  });
  cuts.sort((a, b) => a.x0 - b.x0);
  let fx = 0;
  for (const c of cuts) { S.push({ x0: fx, y0: F, x1: c.x0, y1: F + 300, kind: 'floor' }); fx = c.x1; }
  S.push({ x0: fx, y0: F, x1: K.parts[2].x1 + 200, y1: F + 300, kind: 'floor' });
  S.push({ x0: K.parts[2].x1, y0: -400, x1: K.parts[2].x1 + 40, y1: 800, kind: 'wall' });
  ph.post = ph.posts[0];
  const ps = G.players;
  ps.forEach((p, i) => Object.assign(p, { x: (p.id === ph.light ? 120 : 175) - p.w / 2, y: F - p.h, vx: 0, vy: 0, grounded: true, face: 1, alive: true }));
  ph.safeX = [ps[0].x, ps[1].x];
  st.cam = { x: 0, y: 0 };
  const s = wizStats(st); Object.assign(s, { levers: s.levers || 0, flashes: s.flashes || 0, puffed: s.puffed || 0, grabs: s.grabs || 0 });
  Object.assign(st.hm, { x: 700, y: 170, s: 0.8, face: -1, pose: 'talk' });
  wizSay(st, 'The Light Spell! Down to the cellars. Stay in the light, dears.', 3);
  wizNews(st, WIZGLOW_NEWS[0]);
}
const wizGlowPart = ph => WIZGLOW.parts[ph.part];
const wizGlowR = ph => WIZGLOW.r * (ph.gold > 0 ? WIZGLOW.goldK : 1) * (ph.snuff > 0 ? 0.25 : 1) * (ph.moths.some(m => m.on) ? WIZGLOW.moth.dim : 1) * (ph.flashT > 0 ? WIZGLOW.flash.k : 1);
function wizGlowCenter(ph) {
  const p = G.players[ph.light];
  return { x: p.x + p.w / 2 + (p.face || 1) * 12, y: p.y + p.h / 2 - 4 - ph.raise };
}
// lit zones: the lantern rooms (and the light circle)
const wizGlowRoomAt = x => WIZGLOW.parts.some(pt => pt.room && x > pt.room[0] && x < pt.room[1]);
function wizGlowLit(ph, p, k = 0.92) {
  if (wizGlowRoomAt(p.x + p.w / 2)) return true;
  const c = wizGlowCenter(ph), x = p.x + p.w / 2, y = p.y + p.h / 2, F = WIZGLOW.floor, T = WIZGLOW.torch, Q = WIZGLOW.cap;
  if (Math.hypot(x - c.x, y - c.y) < wizGlowR(ph) * k) return true;
  if (ph.torches.some(q => q.lit && Math.hypot(x - q.x, y - F + T.up) < T.r)) return true;
  return ph.caps.some(q => q.t > 0 && Math.hypot(x - q.x, y - F + 26) < Q.r);
}
// the first thing ahead that stops the LIGHT: a closed gate or an unbridged pit (with its lever)
function wizGlowNext(ph) {
  let best = null;
  for (const g of ph.gates) if (!g.open && g.part === ph.part && (!best || g.x < best.x)) best = { kind: 'gate', x: g.x, g };
  for (const p of ph.pits) if (!p.down && p.part === ph.part && (!best || p.x0 < best.x)) best = { kind: 'pit', x: p.x0, p };
  if (best) best.lever = ph.levers.find(l => (best.g && l.gate === best.g) || (best.p && l.pit === best.p));
  return best;
}
function wizGlowPlan(st) {
  const ph = st.ph, K = WIZGLOW, ps = G.players, lt = ps[ph.light], fd = ps[ph.find], out = [null, null];
  const pt = wizGlowPart(ph), nx = wizGlowNext(ph), lx = lt.x + lt.w / 2, fx = fd.x + fd.w / 2;
  const goal = pt.room ? (pt.room[0] + pt.room[1]) / 2 : pt.end + 40;
  // shadows close to the light: flash
  const c = wizGlowCenter(ph), R = wizGlowR(ph);
  const near = ph.shadows.some(s => !s.dead && Math.hypot(s.x - c.x, s.y - c.y) < R * 1.7) || ph.moths.some(m => m.on);
  const big = ph.big.on && c.x - ph.big.x < R + WIZGLOW.big.near;
  const flash = (near || big) && ph.flashCool <= 0 && ph.flashT <= 0 ? 'act' : null;
  let ltX, hold = null, why;
  if (!nx) { ltX = goal - 30; why = 'walk'; out[ph.find] = { why: 'walk', x: goal + 30 }; }
  else {
    const lv = nx.lever, high = lv.y < K.floor - 120;
    if (nx.kind === 'gate') {
      ltX = Math.min(nx.x - 30, lv.x - 20); why = high ? 'raise' : 'light';
      if (high && Math.abs(fx - lv.x) < 160 && fd.y + fd.h < K.floor - 40) hold = 'up';   // (once they're up on the step)
      out[ph.find] = { why: lv.pulled ? 'walk' : 'lever', x: lv.x, y: lv.y, lever: lv, high };
    } else {
      ltX = nx.x - 22; why = 'edge';
      out[ph.find] = { why: 'lever', x: lv.x, y: lv.y, lever: lv, pit: nx.p, across: fx < nx.p.x1 };
    }
  }
  // lead by half a body, but never leave the finder in the dark: wait for them
  if (!wizGlowLit(ph, fd, 0.75) && Math.abs(fx - lx) > 40 && !(out[ph.find].pit && fx > out[ph.find].pit.x1)) ltX = clamp(ltX, fx - 40, fx + 40);
  if (ph.snuff <= 0) for (const d of ph.drips) if (d.state === 'warn' && Math.abs(d.x - ltX) < 30) ltX = d.x + (ltX < d.x ? -34 : 34);
  out[ph.light] = { why: flash ? 'flash' : why, x: ltX, hold, tap: flash };
  return out;
}
// a lever is in reach from beside it, or from a good jump just below it
const wizGlowReach = (p, l) => { const dy = p.y + p.h - l.y; return Math.abs(p.x + p.w / 2 - l.x) < 50 && dy > -40 && dy < 64; };
function wizGlowPull(st, lv) {
  const ph = st.ph;
  lv.pulled = true; lv.at = ph.t; wizStats(st).levers++; Sfx.play('wizGlowLever');
  st.hints = st.hints.map(h => (h && /lever/i.test(h.text) ? null : h)); wizPop(st, lv.x, lv.y - 40, 'Clunk!', '#ffd23f', 18);
  if (lv.gate) { lv.gate.rising = WIZGLOW.gateRise; Sfx.play('wizGlowGate'); }
  for (const q of ph.torches) if (q.lv === lv) { q.lit = true; q.at = ph.t; }
  if (lv.pit) { lv.pit.down = true; lv.pit.at = ph.t; lv.pit.bridge.off = false; Sfx.play('wizGlowGate'); }
}
function wizGlowLightsOut(st, p) {
  const ph = st.ph;
  if (!wizOops(st, p, { word: 'Lights out!', kind: 'dark', still: true })) return;
  const n = wizMiss(st, 'p' + ph.part);
  wizReact(st, 'calm', ['Hm. I really must clean down here.', 'Shadows are ticklish. And rude.', 'Flash them, dears!'][n % 3], 2.2);
  if (n >= WIZ.goldAfter && wizGoldOnce(st, 'candle' + ph.part, 'Gold candle! The light is 40% bigger for 30 s.')) ph.gold = WIZGLOW.goldT;
  else if (n > WIZ.goldAfter && n % 2 === 0) ph.gold = WIZGLOW.goldT;
  const x = ph.post.x;
  G.players.forEach(q => { Object.assign(q, { x: x + (q.id === ph.light ? 0 : 50) - q.w / 2, y: WIZGLOW.floor - q.h, vx: 0, vy: -200, grounded: false }); ph.grabT[q.id] = 0; ph.grabs[q.id] = []; });
  ph.shadows = []; ph.moths = []; ph.big.on = false;
  wizGlowCam(st, 1);   // (the picture goes with them at once: gliding there, its edge would sweep them along to the very start)
  puff(x, WIZGLOW.floor - 30, 10, 'rgba(255,240,200,0.8)');
}
function wizGlowStep(st, dt) {
  const ph = st.ph, K = WIZGLOW, ps = G.players, lt = ps[ph.light], fd = ps[ph.find];
  ph.t += dt;
  if (st.idle) { wizGlowCoast(st, dt); return; }
  ph.gold = Math.max(0, ph.gold - dt); ph.snuff = Math.max(0, ph.snuff - dt); ph.flashT = Math.max(0, ph.flashT - dt); ph.flashCool = Math.max(0, ph.flashCool - dt);
  // --- the LIGHT's wand ---
  const up = wizUp(lt), down = !!lt.input.down && !up;
  const want = up ? K.raise : down ? -K.lower : 0;
  ph.raise += clamp(want - ph.raise, -K.raiseV * dt, K.raiseV * dt);
  const flashP = lt.pendingAct; lt.pendingAct = false; lt.pendingJump = false;
  if (flashP) {
    if (ph.flashCool <= 0) {
      ph.flashT = K.flash.t; ph.flashCool = K.flash.rest + K.flash.t; wizStats(st).flashes++; Sfx.play('wizSpell_glow');
      const c = wizGlowCenter(ph), R = K.r * K.flash.k * (ph.gold > 0 ? K.goldK : 1);
      for (const s of ph.shadows) if (!s.dead && Math.hypot(s.x - c.x, s.y - c.y) < R + 10) { s.dead = 0.4; wizStats(st).puffed++; puff(s.x, s.y, 6, 'rgba(40,20,60,0.9)'); }
      for (const m of ph.moths) if (m.on) { m.on = false; burst(m.x, m.y, '#fff3c4', 6); }
      if (ph.big.on && c.x - ph.big.x < R + 90) { ph.big.push = K.big.push; wizStats(st).puffed++; Sfx.play('wizGlowBigOw'); fxShake(0.15); for (let i = 0; i < 10; i++) puff(ph.big.x - 10, K.floor - 20 - i * 26, 1, 'rgba(40,20,60,0.9)'); }
    } else wizPop(st, lt.x + lt.w / 2, lt.y - 30, 'Recharging...', '#ffe9a0', 14);
  }
  // --- bodies ---
  for (const p of ps) ph.grabT[p.id] = Math.max(0, ph.grabT[p.id] - dt);
  const sol = wizGlowSolids(st);
  wizBody(lt, dt, sol, { ctl: (p, d) => {
    const real = p.input; p.input = Object.assign({}, real, { jump: false, up: false, down: false }); p.pendingJump = false;
    if (ph.grabT[p.id] > 0) p.input = NO_INPUT;
    try { control(p, d); } finally { p.input = real; }
  } });
  const litF = wizGlowLit(ph, fd);
  ph.findLit = litF;
  wizBody(fd, dt, sol, { ctl: (p, d) => {
    const real = p.input;
    if (ph.grabT[p.id] > 0) p.input = NO_INPUT;
    else if (!litF && p.grounded) { p.input = Object.assign({}, real, { jump: false }); p.pendingJump = false; }
    try { control(p, d); } finally { p.input = real; }
    if (!litF && p.grounded) p.vx = clamp(p.vx, -K.creep, K.creep);
  } });
  const pullP = fd.pendingAct; fd.pendingAct = false;
  if (pullP) {
    const lv = ph.levers.find(l => !l.pulled && wizGlowReach(fd, l));
    if (lv) wizGlowPull(st, lv);
  }
  // falls into a pit: back to the edge
  for (const p of ps) {
    if (p.grounded && p.ground && (p.ground.kind === 'floor' || p.ground.kind === 'bridge')) ph.safeX[p.id] = p.x;
    if (p.y > K.floor + 120) {
      const x = ph.safeX[p.id];
      wizOops(st, p, { word: 'Down the well!', kind: 'pit', to: { x: x + p.w / 2, y: K.floor - 2 } });
      if (p.y > K.floor + 120) Object.assign(p, { x, y: K.floor - p.h - 2, vx: 0, vy: 0 });
      if (p.id === ph.light) wizMiss(st, 'p' + ph.part);
    }
  }
  for (const g of ph.gates) if (g.rising > 0 && (g.rising -= dt) <= 0) { g.rising = 0; g.open = true; g.rect.off = true; }
  // --- posts, drips, moths, shadows ---
  for (const q of ph.posts) if (!q.lit && lt.x > q.x) { q.lit = true; ph.post = q; Sfx.play('wizTick'); }
  for (const q of ph.posts) if (q.lit && q.x > ph.post.x && q.x < lt.x) ph.post = q;
  wizGlowDrips(st, dt);
  wizGlowShadows(st, dt);
  wizGlowBig(st, dt);
  for (const q of ph.caps) { q.t = Math.max(0, q.t - dt); const c = wizGlowCenter(ph); if (Math.hypot(q.x - c.x, K.floor - 24 - c.y) < wizGlowR(ph)) q.t = K.cap.t; }
  // --- lantern rooms and the exit ---
  const pt = wizGlowPart(ph);
  if (pt.room && ps.every(p => p.x + p.w / 2 > pt.room[0] + 20 && p.x + p.w / 2 < pt.room[1] - 10)) {
    ph.part++; ph.shadows = []; ph.moths = [];
    wizSay(st, ['A lantern room! Warm your noses, dears.', 'The Crypt is next. Something down there is awake.'][ph.part - 1], 2.6);
    wizNews(st, WIZGLOW_NEWS[ph.part]); Sfx.play('wizGlowRoom');
    const q = ph.posts.find(p => p.part === ph.part); if (q) { q.lit = true; ph.post = q; }
  }
  if (pt.end && !ph.done && ps.every(p => p.x + p.w / 2 > pt.end - 40) && ph.gates.every(g => g.open)) {
    ph.done = true; wizStats(st).lit = true; ph.shadows = []; ph.moths = []; if (ph.big.on) { ph.big.on = false; ph.big.flee = ph.t; }
    Lumen.flash('#ffe2a0', 0.5); Sfx.play('wizGlowRoom');
    wizPhaseDone(st, { say: 'Hm. I really must clean down here. Glow is yours!' });
  }
  wizGlowCam(st, dt);
  wizGlowHints(st);
}
function wizGlowSolids(st) {
  return st.ph.solids.concat([{ x0: st.cam.x - 9e4, y0: -400, x1: st.cam.x + 2, y1: 800, kind: 'edge' }, { x0: st.cam.x + W - 2, y0: -400, x1: st.cam.x + 9e4, y1: 800, kind: 'edge' }]);
}
function wizGlowDrips(st, dt) {
  const ph = st.ph, K = WIZGLOW, lt = G.players[ph.light];
  for (const d of ph.drips) {
    if (d.part !== ph.part) { d.state = 'off'; continue; }
    const c = (ph.t + d.ph) % K.drip.period, was = d.state;
    d.state = c > K.drip.period - K.drip.warn ? 'warn' : c < 0.35 ? 'drop' : 'off';
    if (d.state === 'drop' && was === 'warn') {
      Sfx.play('wizGlowPlink');
      if (Math.abs(lt.x + lt.w / 2 - d.x) < 26) { ph.snuff = K.drip.snuff; wizPop(st, d.x, lt.y - 30, 'Plink! Fzzt.', '#bfe0ff', 16); Sfx.play('wizGlowFizz'); }
    }
  }
}
function wizGlowShadows(st, dt) {
  const ph = st.ph, K = WIZGLOW, pt = wizGlowPart(ph), ps = G.players, c = wizGlowCenter(ph), R = wizGlowR(ph);
  // spawning from the screen edges (both edges in part 3)
  ph.spawnT -= dt;
  if (ph.spawnT <= 0 && ph.shadows.length < 6) {
    ph.spawnT = pt.shadowEvery * (0.8 + wizRand() * 0.4);
    const side = pt.sides === 2 && wizRand() < 0.5 ? 1 : -1;
    const x = side < 0 ? st.cam.x - 20 : st.cam.x + W + 20;
    if (!wizGlowRoomAt(x)) ph.shadows.push({ x, y: K.floor - 12, vx: 0, dead: 0, eye: wizRand() * 6 });
  }
  if (pt.moths) { ph.mothT -= dt; if (ph.mothT <= 0 && !ph.moths.some(m => m.on)) { ph.mothT = K.moth.every; ph.moths.push({ x: st.cam.x + W + 10, y: 150, on: true, a: 0 }); Sfx.play('wizGlowMoth'); } }
  for (const m of ph.moths) { if (!m.on) continue; m.a += dt * 6; m.x += (c.x + Math.cos(m.a) * 30 - m.x) * Math.min(1, dt * 2); m.y += (c.y - 40 + Math.sin(m.a * 1.3) * 20 - m.y) * Math.min(1, dt * 2); }
  ph.moths = ph.moths.filter(m => m.on);
  for (const s of ph.shadows) {
    if (s.dead) { s.dead -= dt; if (s.dead <= 0) s.gone = true; continue; }
    // the target: whoever is in the dark or at the light's rim (the nearest)
    let tgt = null, bd = 1e9;
    for (const p of ps) {
      const px = p.x + p.w / 2, py = p.y + p.h / 2;
      if (wizGlowRoomAt(px)) continue;
      const lit = Math.hypot(px - c.x, py - c.y) < R * K.shadow.repel;
      if (lit) continue;
      const d = Math.abs(px - s.x);
      if (d < bd) { bd = d; tgt = p; }
    }
    const dir = tgt ? Math.sign(tgt.x + tgt.w / 2 - s.x) : Math.sign(s.x - c.x) || 1;
    s.vx = dir * K.shadow.v * (tgt ? 1 : 0.6);
    s.x += s.vx * dt;
    // the bright middle pushes them out
    const d = Math.hypot(s.x - c.x, s.y - c.y);
    if (d < R * K.shadow.repel) s.x += Math.sign(s.x - c.x || 1) * K.shadow.push * dt * 2;
    if (Math.abs(s.x - (st.cam.x + W / 2)) > W) s.gone = true;
    // a touch grabs the feet
    for (const p of ps) {
      if (ph.grabT[p.id] > 0 || st.safe[p.id] > 0) continue;
      if (Math.abs(p.x + p.w / 2 - s.x) < p.w / 2 + 10 && p.y + p.h > s.y - 12) {
        ph.grabT[p.id] = K.grab.t; s.dead = 0.4; wizStats(st).grabs++;
        wizPop(st, p.x + p.w / 2, p.y - 20, 'Grabbed!', '#c9b8ff', 16); Sfx.play('wizGlowGrab');
        const g = ph.grabs[p.id]; g.push(ph.t); while (g.length && ph.t - g[0] > K.grab.win) g.shift();
        if (g.length >= K.grab.n) wizGlowLightsOut(st, p);
        else wizHint(st, p.id, p.id === ph.light ? 'Flash them away! ' + wizKey(p.id, 'act') : 'Stay in the light!', { cpu: 'Eek! My feet!' });
        break;
      }
    }
  }
  ph.shadows = ph.shadows.filter(s => !s.gone);
}
// the last stretch: a wall of ink that rolls after them
function wizGlowBig(st, dt) {
  const ph = st.ph, K = WIZGLOW, b = ph.big, ps = G.players, back = Math.min(...ps.map(p => p.x));
  if (Cam.on) Cam.lead = b.on ? { x: b.x - 30 - st.cam.x, y: K.floor - 40 } : null;
  if (ph.done || ph.part !== 2) return;
  if (!b.on) {
    if (Math.max(...ps.map(p => p.x)) < K.big.from || back < K.big.from - 260) return;
    Object.assign(b, { on: true, x: back - K.big.gap, push: 0, n: b.n + 1 }); Sfx.play('wizGlowBig'); fxShake(0.3);
    if (b.n === 1) { wizSay(st, 'Oh dear. It has noticed you. Do not dawdle!', 2.8); wizNews(st, 'The big shadow is awake! Flash it back!'); }
    return;
  }
  if (b.push > 0) { const d = Math.min(b.push, 560 * dt); b.push -= d; b.x -= d; }
  else b.x += (back - b.x > K.big.gap + 30 ? 200 : K.big.v * Math.max(0.6, 1.1 - 0.12 * b.n)) * dt;
  for (const p of ps) if (p.x + p.w * 0.3 < b.x && b.on && !(st.safe[p.id] > 0)) wizGlowLightsOut(st, p);
}
function wizGlowHints(st) {
  const ph = st.ph, P = wizGlowPlan(st);
  const l = P[ph.light], f = P[ph.find];
  if (wizFree(st, ph.light)) {
    if (l.tap) wizHint(st, ph.light, (ph.big.on ? 'Flash it back! ' : 'Flash! ') + wizKey(ph.light, 'act'), { live: true, cpu: 'Flash!', life: 1.4 });
    else if (l.hold === 'up' && ph.raise < 60) wizHint(st, ph.light, 'Raise the light! Hold ' + wizKey(ph.light, 'up'), { live: true, cpu: 'Lighting the ledge!' });
  }
  if (wizFree(st, ph.find) && f.lever && !f.lever.pulled) {
    const fd = G.players[ph.find];
    if (wizGlowReach(fd, f.lever)) wizHint(st, ph.find, 'Pull the lever! ' + wizKey(ph.find, 'act'), { live: true, cpu: 'Pulling!', life: 1.4 });
  }
}
function wizGlowCam(st, dt) {
  const ph = st.ph, ps = G.players;
  const mid = (ps[0].x + ps[1].x) / 2 + 11, lt = ps[ph.light];
  const want = clamp((mid * 0.4 + (lt.x + 11) * 0.6) - W / 2 + 80, 0, WIZGLOW.parts[2].x1 - W + 40);
  st.cam.x += (want - st.cam.x) * Math.min(1, (dt || 0) * 3); st.cam.y = 0;
  const c = st.hm;
  c.x += (st.cam.x + (Cam.on ? Cam.x + W / Cam.z - 118 : 780) - c.x) * Math.min(1, (dt || 0) * 2.4); c.y = (Cam.on ? Cam.y + 150 : 212) + Math.sin(ph.t * 0.9) * 10; c.face = -1;
  if (c.pose === 'talk' && !st.say) c.pose = 'idle';
}
function wizGlowCoast(st, dt) {
  const ph = st.ph;
  if (!ph.solids) { wizCoast(dt); return; }
  for (const p of G.players) { p.vx = 0; p.vy = 0; p.pendingJump = false; p.pendingAct = false; }
  wizGlowCam(st, dt || 0);
}

WIZ_PHASES.glow = {
  setup(st, L) { wizGlowSetup(st, L); },
  step(st, dt) { wizGlowStep(st, dt); },
  coast(st, dt) { wizGlowCoast(st, dt); },
  plan(st) { return wizGlowPlan(st); },
  // the LIGHT holding the wand up or down is working
  present(st, p) { return p.id === st.ph.light && (!!p.input.down || wizUp(p)); },
  labels(st) { const ph = st.ph; return [0, 1].map(id => (id === ph.light ? 'flash' : 'pull')); },
  roles(st) { const ph = st.ph; return [0, 1].map(id => (id === ph.light ? 'Light!' : 'Find!')); },
  jobKeys(st) { return st.ph.light === 1 ? ['finder', 'light'] : ['light', 'finder']; },
  legend(st) {
    const ph = st.ph, l = k => (k ? '<kbd>↑</kbd> raise <kbd>↓</kbd> lower the light' : '<kbd>W</kbd> raise <kbd>S</kbd> lower the light');
    return { pip: ph.light === 0 ? l(0) : 'stay in the light', bo: ph.light === 1 ? l(1) : 'stay in the light', pad: 'light: stick up raises, down lowers,' };
  },
  hudText(st) { const ph = st.ph; return 'Levers ' + ph.levers.filter(l => l.pulled).length + '/' + ph.levers.length + '   Part ' + (ph.part + 1) + ' of 3'; },
  progress(st) { const ph = st.ph; return { n: ph.part + (ph.done ? 1 : 0), of: 3 }; },
  backdrop(st) { return WZGLOW.backdrop(st); },
  drawBack(st) { WZGLOW.back(st); },
  draw(st) { WZGLOW.things(st); },
  drawTop(st) { WZGLOW.top(st); },
  hud(st) { WZGLOW.hud(st); },
  statLine(st) { const s = st.stats.glow; return s && s.puffed >= 12 ? 'Flashed away ' + s.puffed + ' ink shadows' : ''; },
};

/* ---------- sounds ---------- */
Sfx.extra.wizGlowLever = function () { this.tone(220, 0.08, 'square', 0.04, 160); this.tone(660, 0.06, 'triangle', 0.03, null, 0.06); };
Sfx.extra.wizGlowGate = function () { this.tone(120, 0.4, 'sawtooth', 0.025, 260); };
Sfx.extra.wizGlowPlink = function () { this.tone(1600, 0.05, 'sine', 0.03, 1200); };
Sfx.extra.wizGlowFizz = function () { this.tone(3000, 0.25, 'sawtooth', 0.01, 1500); };
Sfx.extra.wizGlowGrab = function () { this.tone(140, 0.25, 'sine', 0.05, 90); this.tone(70, 0.3, 'triangle', 0.03); };
Sfx.extra.wizGlowMoth = function () { for (let k = 0; k < 4; k++) this.tone(1800 + k * 120, 0.03, 'triangle', 0.01, null, k * 0.05); };
Sfx.extra.wizGlowRoom = function () { [392, 523, 659].forEach((f, i) => this.tone(f, 0.14, 'triangle', 0.035, null, i * 0.08)); };

Sfx.extra.wizGlowBig = function () { this.tone(70, 1.1, 'sawtooth', 0.05, 38); this.tone(105, 0.9, 'triangle', 0.05, 52, 0.12); this.noise(0.8, { f: 260, to: 90, vol: 0.05 }); };
Sfx.extra.wizGlowBigOw = function () { this.tone(300, 0.35, 'sawtooth', 0.03, 90); this.tone(900, 0.2, 'triangle', 0.03, 1500); };

/* ---------- the room ---------- */
wizRoom('glow', {
  jobs: {
    light: { title: 'Light', act: 'flash', legend: '<kbd>A</kbd><kbd>D</kbd> walk <kbd>W</kbd> raise the light <kbd>S</kbd> lower it',
      howTo: ['Flash puffs away the ink shadows.'] },
    finder: { title: 'Finder', act: 'pull', legend: '<kbd>A</kbd><kbd>D</kbd> move <kbd>W</kbd> jump',
      howTo: ['You can only jump in the light. Pull levers to open the way.'] },
  },
  act: { label: 'flash', labels: ['flash', 'pull'] },
  tip: 'One holds the light (up raises it, the action flashes shadows away); the other can only jump in the light!',
  legend: { pip: '<kbd>W</kbd> raise <kbd>S</kbd> lower the light', bo: 'stay in the light', pad: 'light: stick up raises, down lowers,' },
  map: WIZ_EMPTY_MAP, noTiles: true, cam: { zoom: 1.28, min: 1, look: 0, pad: [130, 80], leash: false, y: 0.74 },
});
