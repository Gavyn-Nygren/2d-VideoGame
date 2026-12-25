/* Pip & Bo - Level 35-1 Moonwick Academy: class 8 'shield' (Shield Charm, spell Shield). */
'use strict';

/* ===== 35-1 class 8: Shield Charm (WIZ_PHASES.shield) ============================================================
   A walk down the armour gallery at night, scrolling right: four halls of enchanted things that throw, spit fire, march
   and swing. One holds the bubble, the other fights from inside it. The rules are here; the pictures are in
   art-shield.js (WZSHIELD).

   THE TWO JOBS (room field `first` is the SHIELDER; everybody keeps their job for the whole class)
   - SHIELDER (action word "shield"): HOLD the action for a gold bubble (WIZSH.r px round) centred on them. Its
     strength drains while held (WIZSH.drain s from full) and each hit off the thick patch takes a chunk; it refills
     in WIZSH.refill s when let go. At empty it pops ("Crack!") and needs the full refill. The thick patch faces the
     armor, or UP while up is held (for pots and the captain's sword): a hit on it costs nothing and bounces back.
   - ZAPPER (action word "zap"): UP / DOWN aim the wand in 5 steps (an aim line shows it); the action fires a bolt
     (WIZSH.rest s rest), but only from inside the bubble: outside it the wand fizzles.
   Neither jumps here. HAZARDS (all telegraphed): sparks, aimed by a line of light WIZSH.warn s ahead; pots lobbed in
   an arc with a shadow where they land (step out of it, or the up-tilted patch stops them).

   HALLS (WIZSH_HALLS: where each begins and how wide it is; a gate at its end opens when it is won)
     1 the Suits        two suits of armor fling sparks. 3 bolts in the glowing chest gem and one falls in a heap.
     2 the Fireplace    (ph.dragon) a stone dragon's fireplace. It breathes in for WIZSH.fire.inhale s (longer when nobody hits it) (the gem in its throat
                        shows: 6 bolts), then blows a sheet of fire down the hall as far as the nearest pillar: be behind
                        one, or in the bubble (it drains faster in the fire; the thick patch forward halves that), then rests.
                        Beaten, it yawns and the way on goes through its mouth.
     3 the Bowling      (ph.alley) three rows of toy knights march at them (they poke the bubble, and stop just short of the pillar); they duck
                        under bolts.
                        A bolt in the cannon's fuse fires a ball down the hall; the thick patch bounces it back through the
                        ranks (WIZSH.ball.power knights a ball). From the second row on, one in the balcony lobs pots.
     4 the Captain      a suit twice as tall. His visor covers the gem until (stage 1) a bounced spark hits it, (stage 2) the
                        up-tilted patch stops his sword; stage 3 mixes both. 3 bolts end a stage: he falls to bits and gets
                        up again, bigger.
   FAILS: a hit outside the bubble knocks that wizard back behind the pillar (no Oops); both knocked back inside 5 s is an
   Oops. GOLD HELP after WIZ.goldAfter Oops in a hall: the bubble drains at half speed.
   Stats (st.stats.shield): bolts, blocks, knocks.   Names: wizSh* / WIZSH* (the final exam uses the numbers and the sounds).
   Test: WIZ_PHASES.shield.at(st, hall 0-3) starts at that hall. */
const WIZSH = {
  floor: 430, r: 72, drain: 5, refill: 3, hit: 0.2, potHit: 0.4,
  rest: 0.3, bolt: 640, aims: [-0.4, -0.2, -0.08, 0, 0.1], gemR: 24, gemHits: 3,
  spark: 360, warn: 0.9, pot: { t: 1.3, warn: 1.2 }, both: 5,
  every: [2.4, 0, 3.4, 1.5],
  fire: { rest: 2.2, inhale: 1.8, blast: 1.4, hits: 6, drain: 0.1, first: 1.2 },
  ball: { v: 260, back: 470, power: 5, fuse: 0.7, r: 20, hit: 0.45 }, knight: { v: 36, h: 48, poke: 0.9, hurt: 0.1, flinch: 0.8 }, rows: [4, 7, 9],
  cap: { hits: 3, open: 4, warn: 1.25, stun: 3.4, build: 1.9, size: [1, 1.25, 1.5], reach: 175 },
};
const WIZSH_HALLS = [{ x: 0, w: 1300 }, { x: 1300, w: 1280 }, { x: 2580, w: 1480 }, { x: 4060, w: 1320 }];
const WIZSH_NEWS = ['Hall 1, the Suits: shield up, then zap the gem in each chest!', 'Hall 2, the Fireplace: zap its throat when it breathes in, shield when it breathes out!', 'Hall 3, the Bowling: zap the cannon\'s fuse, then bounce the ball back. Strike!', 'Hall 4, the Captain! Bounce a spark back at him to open his visor.'];

function wizShSetup(st, L) {
  const ph = st.ph, K = WIZSH, F = K.floor, last = WIZSH_HALLS[3];
  ph.sh = L.def.first || 0; ph.zp = 1 - ph.sh;
  ph.t = 0; ph.bar = 1; ph.popped = false; ph.on = false; ph.aim = 2; ph.restT = 0; ph.knockAt = [-99, -99]; ph.backT = [0, 0]; ph.zapT = 0; ph.hitT = 0;
  ph.gold = false; ph.done = false; ph.shots = []; ph.bolts = []; ph.end = last.x + last.w;
  const arm = (hall, x, o) => Object.assign({ hall, x, y: F, hits: 0, down: false, cap: false, open: 0, t: 1.5 + Math.random(), warn: 0, tx: 0, ty: 0, kind: 'spark', fall: 0, wake: 0, flash: 0 }, o);
  // everything stands in place from the start; a hall wakes when both are in it
  ph.all = [arm(0, 800), arm(0, 1000)]; ph.all[1].t += 0.9;
  ph.dragon = { x: WIZSH_HALLS[1].x + 1080, hits: 0, mode: 'rest', t: -K.fire.first, open: 0, flash: 0, off: false };
  const b2 = WIZSH_HALLS[2].x; ph.alley = { x: b2 + 1330, row: -1, rowT: 0, knights: [], ball: null, fuse: 0, flash: 0, off: false, kick: 0 };
  ph.potter = arm(2, b2 + 1130, { y: F - 170, pots: true, t: 5 }); ph.all.push(ph.potter);
  ph.captain = arm(3, WIZSH_HALLS[3].x + 960, { cap: true, stage: 0, mode: 'stand', mt: 0, home: WIZSH_HALLS[3].x + 960, sword: 0, t: 1.6, n: 0 }); ph.all.push(ph.captain);
  ph.pillars = [[0, 230], [1, 230], [1, 430], [2, 230], [3, 230]].map(([hall, u]) => ({ hall, x0: WIZSH_HALLS[hall].x + u, x1: WIZSH_HALLS[hall].x + u + 32, y0: F - 150 }));
  ph.gates = WIZSH_HALLS.map((h, i) => ({ x0: i === 1 ? ph.dragon.x : h.x + h.w - 14, x1: h.x + h.w + (i === 1 ? -20 : 14), y0: F - 260, y1: F, kind: 'gate', off: false, t: 0 }));
  ph.solids = [{ x0: -40, y0: F, x1: ph.end + 700, y1: F + 300, kind: 'floor' }, { x0: -40, y0: -400, x1: 0, y1: 800, kind: 'edge' }, { x0: ph.end + 330, y0: -400, x1: ph.end + 370, y1: 800, kind: 'edge' }, ...ph.gates];
  for (const a of ph.all) { a.gate = { x0: a.x - 30, y0: F - 90, x1: a.x + 30, y1: F, kind: 'armor', armor: a, off: a.pots || a.cap }; ph.solids.push(a.gate); }
  const s = wizStats(st); Object.assign(s, { bolts: s.bolts || 0, blocks: s.blocks || 0, knocks: s.knocks || 0 });
  wizShHall(st, 0); wizShStand(st, 0);
  Object.assign(st.hm, { x: 520, y: 196, s: 0.75, face: -1, pose: 'talk' });
  wizSay(st, 'Shield Charm! One shields, one zaps from inside the bubble.', 3);
}
// both walk into hall g: it wakes up
function wizShHall(st, g) {
  st.ph.hallT = 0;
  const ph = st.ph;
  ph.gal = g; ph.base = WIZSH_HALLS[g].x; ph.shots = []; ph.bolts = []; ph.armors = ph.all.filter(a => a.hall === g); ph.bar = 1; ph.popped = false;
  wizNews(st, WIZSH_NEWS[g], false, 4.4); if (g) Sfx.play('wizDoor');
  if (g === 1) wizSay(st, 'Mind the hearth. It has not been swept since 1380.', 2.8);
  if (g === 3) wizSay(st, 'Captain Clank. He taught this class before me.', 2.8);
}
function wizShStand(st, g) {
  const ph = st.ph, b = WIZSH_HALLS[g].x, F = WIZSH.floor; st.cam = { x: b, y: 0 };
  for (const p of G.players) Object.assign(p, { x: b + (p.id === ph.sh ? 150 : 116) - p.w / 2 - (g ? b : 0), y: F - p.h, vx: 0, vy: 0, grounded: true, face: 1, alive: true });
}
// (for the tests) start at hall g
function wizShAt(st, g) {
  const ph = st.ph; for (let i = 0; i < g; i++) { ph.gates[i].off = true; ph.gates[i].t = 1; } for (const a of ph.all) if (a.hall < g) { a.down = true; a.fall = 1; a.gate.off = true; }
  if (g > 1) Object.assign(ph.dragon, { off: true, open: 1 }); if (g > 2) ph.alley.off = true;
  wizShHall(st, g); wizShStand(st, g); return true;
}
const wizShCx = p => p.x + p.w / 2;
const wizShSize = a => (a.cap ? WIZSH.cap.size[a.stage] : 1);
const wizShGem = a => ({ x: a.x - 14 * wizShSize(a), y: a.y - (a.cap ? 74 * wizShSize(a) : 52) });
const wizShLive = ph => ph.armors.filter(a => !a.down);
const wizShThroat = d => ({ x: d.x - 4, y: WIZSH.floor - 58 });
const wizShFuse = v => ({ x: v.x - 6, y: WIZSH.floor - 108 });
const wizShC = ph => { const s = G.players[ph.sh]; return { x: s.x + s.w / 2, y: s.y + s.h / 2 - 6 }; };
const wizShIn = (ph, p) => ph.on && Math.hypot(wizShCx(p) - wizShC(ph).x, p.y + p.h / 2 - wizShC(ph).y) < WIZSH.r - 6;
const wizShMouth = ph => { const z = G.players[ph.zp]; return { x: z.x + z.w / 2 + 12, y: z.y + 6 }; };
// the nearest pillar behind x: the place to get your breath back
const wizShPillar = (ph, x) => ph.pillars.filter(q => q.hall === ph.gal && q.x0 < x - 10).pop() || ph.pillars.find(q => q.hall === ph.gal);
const wizShWon = ph => ph.gates[ph.gal].off;
// where the ZAPPER should stand and how to aim to hit g, at about `far` px
function wizShSpot(ph, g, far = 380, lo = 200) {
  const K = WIZSH, my = K.floor - 26 + 6, left = ph.pillars.filter(q => q.hall === ph.gal).pop().x1 + 30; let best = null;
  K.aims.forEach((s, i) => {
    const dy = g.y - my, dx = s === 0 ? (Math.abs(dy) < K.gemR - 4 ? far : null) : dy / s; if (dx == null || dx < lo || dx > 560) return;
    const x = g.x - dx - 12; if (x < left) return; if (!best || Math.abs(dx - far) < Math.abs(best.dx - far)) best = { x, aim: i, dx };
  });
  return best || { x: Math.max(left, g.x - far), aim: 2, dx: far };
}

// from where the ZAPPER stands now: which aim comes nearest to g, and is it a hit?
function wizShLine(ph, g, r = WIZSH.gemR) {
  const m = wizShMouth(ph), dx = g.x - m.x; let aim = 2, bd = 1e9; WIZSH.aims.forEach((q, i) => { const e = Math.abs(m.y + q * dx - g.y); if (e < bd) { bd = e; aim = i; } });
  return { x: wizShCx(G.players[ph.zp]), aim, ok: bd < r - 5 && dx > 110 && dx < 1200 };
}

/* ---------- the plan: what each should do right now ---------- */
function wizShPlan(st) {
  const ph = st.ph, K = WIZSH, ps = G.players, s = ps[ph.sh], z = ps[ph.zp], out = [null, null], scx = wizShCx(s), zcx = wizShCx(z), gate = ph.gates[ph.gal];
  const flying = ph.shots.some(o => !o.back && o.x - scx < 420);
  if (gate.off) { const x = gate.x1 + 160; out[ph.sh] = { why: 'door', x, hold: flying }; out[ph.zp] = { why: 'door', x: x - 24 }; return out; }
  const live = wizShLive(ph), empty = ph.popped || (ph.bar < 0.25 && !ph.on), back = wizShPillar(ph, Math.min(scx, zcx) + 40), d = ph.dragon, v = ph.alley;
  const danger = ph.armors.some(a => !a.down && a.warn > 0 && a.kind === 'spark' && Math.abs(a.tx - scx) < 120) || ph.shots.some(o => o.kind === 'spark' && !o.back && o.x - scx < 260);
  const pot = ph.shots.some(o => o.kind === 'pot' && Math.abs(o.tx - scx) < K.r + 20 && o.t > 0.3), aimTo = (sp, can) => (ph.aim < sp.aim ? 'down' : ph.aim > sp.aim ? 'up' : can && wizShIn(ph, z) && ph.restT <= 0 ? 'act' : null);
  const put = (S, Z) => { out[ph.sh] = S; out[ph.zp] = Z; return out; }, beside = x => Math.max(back.x1 + 40, Math.min(x, zcx) + 26), by = Math.abs(scx - zcx) < 52;
  // (good where they stand, if a shot from there would hit and they are past the pillar)
  const spotFor = (g, far, lo, near = 560) => { const l = wizShLine(ph, g); return l.ok && l.x > back.x1 + 20 && g.x - l.x < near ? l : Object.assign(wizShSpot(ph, g, far, lo), { ok: false }); };
  if (ph.gal === 1) {   // the fireplace: forward while it rests, bubble up from the breath in to the end of the fire
    const sp = spotFor(wizShThroat(d), 420, 200, 510), open = scx > back.x1 || zcx > back.x1, soon = d.mode !== 'rest' || d.t > K.fire.rest - 0.35;
    if (empty && d.mode !== 'blast') return put({ why: 'rest', x: back.x0 - 26 }, { why: 'rest', x: back.x0 - 50 });
    if (d.mode === 'blast' && !open) return put({ why: 'cover', x: back.x0 - 26 }, { why: 'cover', x: back.x0 - 50 });
    if (d.mode === 'inhale' && d.t > 0.7 && !open) return put({ why: 'cover', x: back.x0 - 26 }, { why: 'cover', x: back.x0 - 50 });
    return put({ why: 'shield', x: d.mode === 'blast' ? scx : Math.min(sp.x, zcx + 60) + 26, hold: soon && open }, { why: 'aim', x: d.mode === 'blast' && !wizShIn(ph, z) ? scx : sp.x, aim: sp.aim, tap: d.mode === 'inhale' ? aimTo(sp, sp.ok) : aimTo(sp, false) });
  }
  if (ph.gal === 2) {   // the bowling: zap the fuse, take the ball on the thick patch
    const near = v.knights.filter(k => !k.down && k.x > scx - 30).reduce((m, k) => Math.min(m, k.x), 1e9), b = v.ball, g = wizShFuse(v), fuse = !b && v.fuse <= 0 && v.rowT <= 0 && near < 1e9, room = near - 150;
    const line = wizShLine(ph, g, 28), good = line.ok && v.row >= 0 && zcx > back.x1 + 20 && zcx < Math.max(room + 40, back.x1 + 64) && (g.x - zcx < 620 || zcx > room - 70), sp = good ? line : wizShSpot(ph, g, 430), x = good ? zcx : room > sp.x - 40 ? sp.x : Math.max(back.x1 + 34, Math.min(room, g.x - 860));
    const incoming = b && !b.back && b.x > scx - 20, far = b ? b.x - scx : 1e9;
    if (empty && !incoming) return put({ why: 'rest', x: back.x0 - 26 }, { why: 'rest', x: back.x0 - 50 });
    return put({ why: 'shield', x: Math.max(back.x1 + 40, Math.min(x, zcx) + 26), hold: (incoming && far < 330) || pot || near - scx < 104 || (fuse && good && by), up: pot && !(incoming && far < 300) }, { why: 'aim', x, aim: sp.aim, tap: aimTo(sp, fuse && good) });
  }
  const a = live[0]; if (!a) return put({ why: 'door', x: scx }, { why: 'door', x: zcx });
  const sp = spotFor(wizShGem(a), a.cap ? 330 : 380, a.cap ? 130 : 200), shut = a.cap && a.open <= 0, slam = a.cap && a.mode === 'slam', busy = a.cap && a.mode === 'build';
  if (empty && !slam) return put({ why: 'rest', x: back.x0 - 30 }, { why: 'rest', x: back.x0 - 50 });
  if (slam) return put({ why: 'shield', x: beside(scx), hold: a.mt > 0.25, up: true }, { why: 'aim', x: scx, aim: ph.aim });
  return put({ why: 'shield', x: beside(sp.x), hold: !busy && (danger || pot || (sp.ok && by && !shut)), up: pot && !danger }, { why: 'aim', x: sp.x, aim: sp.aim, tap: aimTo(sp, sp.ok && !shut && !busy) });
}

/* ---------- hits ---------- */
// (stay: somebody still short of the pillar only hops on the spot)
function wizShKnock(st, p, word, stay) {
  const ph = st.ph, K = WIZSH;
  wizStats(st).knocks++;
  ph.knockAt[p.id] = ph.t; ph.backT[p.id] = 0.9;
  const o = G.players[1 - p.id], back = wizShPillar(ph, wizShCx(p));
  if (ph.t - ph.knockAt[o.id] < K.both) {
    ph.knockAt = [-99, -99]; ph.backT = [0.9, 0.9];
    for (const q of G.players) { const to = { x: back.x0 - 30 - (q.id === ph.zp ? 26 : 0), y: K.floor }; if (q !== p || !wizOops(st, q, { word: 'Oops! Both down!', kind: 'shield', to })) Object.assign(q, { x: to.x - q.w / 2, y: to.y - q.h, vx: 0, vy: 0 }); }
    if (ph.gal === 2) { const v = ph.alley; v.ball = null; for (const k of v.knights) if (!k.down) { k.x = Math.min(k.x + 280, v.x - 40 + k.i * 22); k.stop = 1; } }   // (the knights fall back to their gate)
    const n = wizMiss(st, 'g' + ph.gal);
    if (n >= WIZ.goldAfter && wizGoldOnce(st, 'sh' + ph.gal, 'Gold bubble! It drains at half speed now.')) ph.gold = true;
  } else {
    wizPop(st, wizShCx(p), p.y - 20, word, '#ffffff', 18);
    Object.assign(p, { x: (stay ? Math.min(back.x0 - 30, wizShCx(p)) : back.x0 - 30) - p.w / 2, y: K.floor - p.h - 2, vx: 0, vy: -200, grounded: false });
    puff(wizShCx(p), p.y, 6, 'rgba(255,220,120,0.8)');
  }
  Sfx.play('wizShKnock');
}
const wizShCost = (st, k) => { const ph = st.ph; ph.bar -= k; ph.hitT = 0.25; if (ph.bar <= 0) wizShPop(st); };
function wizShPop(st) {
  const ph = st.ph, c = wizShC(ph);
  ph.on = false; ph.popped = true; ph.bar = 0;
  wizPop(st, c.x, c.y - 60, 'Crack!', '#ffd23f', 20); Sfx.play('wizShCrack'); FX.shards(c.x, c.y, 16, ['#ffe9a0', '#ffc93c', '#ffffff'], 300);
  for (let i = 0; i < 10; i++) puff(c.x + Math.cos(i) * WIZSH.r, c.y + Math.sin(i) * WIZSH.r, 4, 'rgba(255,220,100,0.8)');
}
function wizShWin(st, x, y, word, line) { const ph = st.ph, g = ph.gates[ph.gal]; g.off = true; x = Math.min(x, st.cam.x + 700); ph.shots = ph.shots.filter(o => o.back); wizPop(st, x, y, word, '#ffd23f', 26); Sfx.play('wizShWin'); wizReact(st, 'happy', line); }

function wizShStep(st, dt) {
  const ph = st.ph, K = WIZSH, ps = G.players, s = ps[ph.sh], z = ps[ph.zp];
  ph.t += dt;
  if (st.idle) { wizShCoast(st, dt); return; }
  ph.zapT = Math.max(0, ph.zapT - dt); ph.hitT = Math.max(0, ph.hitT - dt); for (const g of ph.gates) if (g.off) g.t = Math.min(1, g.t + dt * 1.2);
  // (48 s in one hall: the gold bubble comes without two falls)
  if (!wizShWon(ph) && (ph.hallT = (ph.hallT || 0) + dt) > 48 && !ph.gold && wizGoldOnce(st, 'sh' + ph.gal, 'Gold bubble! It drains at half speed now.')) ph.gold = true;
  // --- the bubble ---
  const want = !!s.input.act && !ph.popped && !ph.done;
  if (want && !ph.on) Sfx.play('wizShUp');
  ph.on = want;
  if (ph.on) { ph.bar -= dt / K.drain * (ph.gold ? 0.5 : 1); if (ph.bar <= 0) wizShPop(st); }
  else { ph.bar = Math.min(1, ph.bar + dt / K.refill); if (ph.popped && ph.bar >= 1) { ph.popped = false; Sfx.play('wizShReady'); } }
  ph.tilt = ph.on && wizUp(s) ? 'up' : 'fwd';
  s.pendingAct = false;
  // --- the ZAPPER's aim and bolt ---
  const upNow = wizUp(z), dnNow = !!z.input.down;
  if (upNow && !ph.upWas) { ph.aim = Math.max(0, ph.aim - 1); Sfx.play('wizShAim'); }
  if (dnNow && !ph.dnWas) { ph.aim = Math.min(4, ph.aim + 1); Sfx.play('wizShAim'); }
  ph.upWas = upNow; ph.dnWas = dnNow;
  ph.restT = Math.max(0, ph.restT - dt);
  if (z.pendingAct) {
    z.pendingAct = false;
    const m = wizShMouth(ph);
    if (ph.restT > 0) { /* resting */ }
    else if (!wizShIn(ph, z)) { wizPop(st, m.x, m.y - 20, 'Fizzle! Get in the bubble.', '#ffffff', 14); Sfx.play('wizShFizz'); ph.restT = K.rest; }
    else { const a = Math.atan(K.aims[ph.aim]); ph.bolts.push({ x: m.x, y: m.y, vx: Math.cos(a) * K.bolt, vy: Math.sin(a) * K.bolt, t: 0 }); ph.restT = K.rest; ph.zapT = 0.18; wizStats(st).bolts++; Sfx.play('wizShZap'); }
  }
  // --- moving (no jumps in the gallery) ---
  for (const p of ps) {
    p.pendingJump = false;
    const slow = p === s && ph.on ? 0.55 : 1;
    wizBody(p, dt, ph.solids, { ctl: (q, d) => { const real = q.input; q.input = Object.assign({}, real, { jump: false, up: false }); try { control(q, d); q.vx *= slow; } finally { q.input = real; } } });
    // (back at the pillar: the picture comes to them, its edge does not sweep them forward again)
    ph.backT[p.id] = Math.max(0, ph.backT[p.id] - dt);
    if (p.x < st.cam.x) { if (ph.backT[p.id]) ph.backT[p.id] = Math.max(0.1, ph.backT[p.id]); else p.x = st.cam.x; } else if (p.x > st.cam.x + W - p.w) p.x = st.cam.x + W - p.w;
  }
  if (!wizShWon(ph)) { if (ph.gal === 1) wizShDragon(st, dt); else if (ph.gal === 2) wizShAlley(st, dt); if (ph.gal === 3) wizShCaptain(st, dt); else wizShArmors(st, dt); } else for (const a of ph.armors) a.fall = Math.min(1, a.fall + dt * 3 * (a.down ? 1 : 0));
  wizShTumble(ph, dt); wizShShots(st, dt);
  // the way on
  if (wizShWon(ph) && !ph.done && ps.every(p => wizShCx(p) > ph.gates[ph.gal].x1 + (ph.gal === 3 ? 90 : 60))) {
    if (ph.gal === 3) { ph.done = true; wizPhaseDone(st, { say: 'Not a scratch on either of you. The Shield Charm is yours!' }); } else wizShHall(st, ph.gal + 1);
  }
  wizShCam(st, dt);
  wizShHints(st);
}

/* ---------- hall 1 (and the potter in hall 3): suits of armor ---------- */
function wizShArmors(st, dt) {
  const ph = st.ph, K = WIZSH, F = K.floor, ps = G.players;
  for (const a of ph.armors) {
    a.flash = Math.max(0, a.flash - dt); a.wake = Math.min(1, a.wake + dt);
    if (a.down) { a.fall = Math.min(1, a.fall + dt * 3); continue; }
    if (a.pots && ph.alley.row < 1) continue;
    if (a.warn > 0) {
      a.warn -= dt;
      if (a.warn <= 0) {
        const g = wizShGem(a);
        if (a.kind === 'pot') { ph.shots.push({ kind: 'pot', x: a.x - 20, y: a.y - 80, x0: a.x - 20, y0: a.y - 80, tx: a.tx, ty: F, t: 0, T: K.pot.t, from: a }); a.threw = ph.t; }
        else wizShSpark(ph, a, g);
      }
      continue;
    }
    if ((a.t -= dt) <= 0) {
      a.t = K.every[ph.gal] * Math.max(1, wizShLive(ph).length * 0.8) * (0.85 + Math.random() * 0.3);   // (several armors share the volley)
      const p = ps[Math.random() < 0.5 ? 0 : 1];
      a.kind = a.pots ? 'pot' : 'spark'; a.tx = wizShCx(p); a.ty = p.y + p.h / 2; a.warn = a.kind === 'pot' ? K.pot.warn : K.warn;
      Sfx.play('wizShWarn');
    }
  }
  if (ph.gal === 0 && !wizShLive(ph).length) wizShWin(st, 1100, F - 190, 'Clean sweep!', 'Somebody will have to polish all that again.');
}
function wizShSpark(ph, a, g) { const K = WIZSH, d = Math.hypot(a.tx - g.x, a.ty - g.y) || 1; ph.shots.push({ kind: 'spark', x: g.x, y: g.y, vx: (a.tx - g.x) / d * K.spark, vy: (a.ty - g.y) / d * K.spark, from: a, t: 0 }); Sfx.play('wizShSpark'); }

/* ---------- hall 2: the dragon's fireplace ---------- */
// how long it breathes in: longer after every breath that let fewer than two sparks through (slow players get their chance;
// from the third such breath on the old dragon also tires by itself, one pip a breath)
const wizShBreath = d => WIZSH.fire.inhale + 0.35 * Math.min(4, d.deep || 0);
function wizShDragon(st, dt) {
  const ph = st.ph, d = ph.dragon, K = WIZSH.fire, ps = G.players, c = wizShC(ph);
  d.t += dt; d.flash = Math.max(0, d.flash - dt); d.reach = d.x;
  if (d.mode === 'rest') { if (d.t > K.rest) { d.mode = 'inhale'; d.t = 0; Sfx.play('wizShInhale'); for (const p of ps) wizWarn(st, p.id, wizShBreath(d)); } }
  else if (d.mode === 'inhale') { if (d.t > wizShBreath(d)) { d.mode = 'blast'; d.t = 0; Sfx.play('wizShBlast'); if (!reduceMotion) G.shake = Math.max(G.shake, 0.2); } }
  else {
    // the fire runs down the hall to the first pillar in its way
    const far = d.x - Math.min(1, d.t / 0.25) * 900, stop = ph.pillars.filter(q => q.hall === 1 && q.x1 > far).pop(), end = stop ? stop.x1 : far, k = Math.min(1, d.t / 0.25), held = ph.on && c.x + WIZSH.r > end; d.reach = held ? c.x + WIZSH.r - 6 : end;   // (a bubble stops it too: whoever is behind it is safe)
    if (held) { ph.bar -= K.drain * dt / K.blast * (ph.tilt === 'fwd' ? 1 : 2.4) * (ph.gold ? 0.5 : 1); ph.hitT = 0.1; if (ph.bar <= 0) wizShPop(st); }
    if (k >= 1) for (const p of ps) if (wizShCx(p) > d.reach + 4 && wizShCx(p) < d.x && !wizShIn(ph, p)) wizShKnock(st, p, 'Hot! Back to the pillar.');
    if (d.t > K.blast) { d.mode = 'rest'; d.t = 0; if (d.hits - (d.was || 0) < 2) { d.deep = (d.deep || 0) + 1; if (d.deep > 2) { wizPop(st, d.x - 90, WIZSH.floor - 250, 'It is running out of fire!', '#ffffff', 15); wizShDragonHit(st, d); } } d.was = d.hits; }
  }
}
function wizShDragonHit(st, d) {
  d.hits++; d.flash = 0.3; Sfx.play('wizShHit');
  if (d.hits >= WIZSH.fire.hits) { d.off = true; d.mode = 'rest'; d.t = 0; Sfx.play('wizShYawn'); wizShWin(st, d.x - 60, WIZSH.floor - 220, 'It yawns! Walk in!', 'In you go. It only bites at breakfast.'); }
}

/* ---------- hall 3: toy knights, a cannon, a ball ---------- */
function wizShRow(ph, n) {
  const v = ph.alley; v.row = n; v.knights = v.knights.filter(k => k.down && k.t < 3);
  for (let i = 0; i < WIZSH.rows[n]; i++) v.knights.push({ x: v.x - 60 + i * 34 + (i % 2) * 8, y: 0, down: false, t: i * 0.07, vx: 0, vy: 0, rot: 0, poke: 0.4, stop: 0, i });
}
// the ones who were hit fly, bounce and lie down (also after the hall is won)
function wizShTumble(ph, dt) {
  for (const k of ph.alley.knights) {
    if (!k.down) continue;
    k.t += dt; k.vy += 1500 * dt; k.x += k.vx * dt; k.y += k.vy * dt; k.rot += k.vr * dt; 
    if (k.y > 0 && k.vy > 0) { k.y = 0; k.vy *= -0.4; k.vx *= 0.6; k.vr *= 0.5; if (Math.abs(k.vy) < 60) { k.vy = 0; k.vx = 0; k.vr = 0; k.rot = Math.round((k.rot - 1.571) / 3.1416) * 3.1416 + 1.571; } }
  }
}
function wizShAlley(st, dt) {
  const ph = st.ph, K = WIZSH, v = ph.alley, ps = G.players, c = wizShC(ph), F = K.floor, front = Math.max(...ps.map(wizShCx));
  v.flash = Math.max(0, v.flash - dt); v.kick = Math.max(0, v.kick - dt * 3);
  if (v.row < 0) { if (front > ph.base + 200) { wizShRow(ph, 0); Sfx.play('wizShMarch'); } return; }
  for (const k of v.knights) {
    if (k.down) continue;
    k.t += dt;
    k.stop = Math.max(0, k.stop - dt); k.duck = Math.max(0, (k.duck || 0) - dt);
    const hitB = ph.on && k.x - c.x < K.r + 12 && k.x > c.x, p = ps.find(q => Math.abs(k.x - 16 - wizShCx(q)) < 18), ahead = v.knights.some(q => !q.down && q !== k && q.x < k.x && k.x - q.x < 26);
    if (hitB) { if ((k.poke -= dt) <= 0) { k.poke = K.knight.poke; k.jab = 0.25; wizShCost(st, K.knight.hurt); Sfx.play('wizShBlock'); } }
    else if (p && !wizShIn(ph, p)) { wizShKnock(st, p, 'Poke! Back to the pillar.'); k.jab = 0.25; k.stop = 1; }
    else if (!ahead && k.stop <= 0 && k.x > ph.base + 405) k.x -= K.knight.v * (1 + v.row * 0.12) * dt;
    k.jab = Math.max(0, (k.jab || 0) - dt);
    // (one that both have got behind can't be bowled over any more: it turns round and round to look for them, and tips over)
    k.lost = ps.every(q => wizShCx(q) > k.x + 40) ? (k.lost || 0) + dt : 0;
    if (k.lost > 2.5) { Object.assign(k, { down: true, vx: -60 - Math.random() * 80, vy: -240, vr: 6 + Math.random() * 6, t: 0 }); wizPop(st, k.x, F - 90, 'Dizzy!', '#ffffff', 15); Sfx.play('wizShFall'); }
  }
  // the cannon
  if (v.fuse > 0) { v.fuse -= dt; if (v.fuse <= 0) { v.ball = { x: v.x - 40, v: -K.ball.v * (1 + v.row * 0.08), back: false, power: K.ball.power, rot: 0 }; v.kick = 1; Sfx.play('wizShBoom'); FX.smoke(v.x - 50, F - 40, 12, 'rgba(240,236,230,0.9)', 14); if (!reduceMotion) G.shake = Math.max(G.shake, 0.3); } }
  const b = v.ball;
  if (b) {
    b.x += b.v * dt; b.rot += b.v * dt / K.ball.r;
    if (!b.back) {
      if (ph.on && b.x - c.x < K.r - 4 && b.x > c.x - 20) {
        if (ph.tilt === 'fwd') { b.back = true; b.v = K.ball.back; b.n = 0; wizStats(st).blocks++; ph.hitT = 0.3; Sfx.play('wizShBong'); wizSparks(b.x, F - 24, 'shield', 14); FX.ring(b.x, F - 30, 60, '#ffe9a0', 6); if (!reduceMotion) G.shake = Math.max(G.shake, 0.2); }
        else { v.ball = null; wizShCost(st, K.ball.hit); wizPop(st, b.x, F - 90, 'Thunk! Patch forward for the ball.', '#ffffff', 15); Sfx.play('wizShBlock'); FX.smoke(b.x, F - 20, 8); }
      } else { for (const p of ps) if (Math.abs(b.x - wizShCx(p)) < K.ball.r + 8 && !wizShIn(ph, p)) { v.ball = null; wizShKnock(st, p, 'Bowled over!'); break; } if (v.ball && b.x < ph.pillars.find(q => q.hall === 2).x1 + K.ball.r) { v.ball = null; Sfx.play('wizShPot'); FX.smoke(b.x, F - 20, 10); wizPop(st, b.x, F - 60, 'Clonk.', '#ffffff', 15); } }
    } else {
      for (const k of v.knights) if (!k.down && Math.abs(k.x - b.x) < K.ball.r + 12 && b.power > 0) { b.power--; b.n++; Object.assign(k, { down: true, vx: 120 + Math.random() * 300, vy: -320 - Math.random() * 260, vr: 6 + Math.random() * 10, t: 0 }); Sfx.play('wizShFall'); FX.hit(k.x, F - 24, { k: 0.5, col: '#fff0c0' }); }
      if (b.power <= 0 || b.x > v.x - 30) { if (b.n) wizPop(st, Math.min(b.x, v.x - 60), F - 130, b.n >= 4 ? 'STRIKE!' : b.n + ' down!', '#ffd23f', b.n >= 4 ? 28 : 20); if (b.power <= 0) FX.shards(b.x, F - 18, 10, ['#5a5a6a', '#8a8a9a'], 260); v.ball = null; }
    }
  }
  // the next row
  if (v.knights.every(k => k.down) && !v.ball) {
    if (v.row >= 2) { v.off = true; if (!ph.potter.down) { ph.potter.down = true; ph.potter.gate.off = true; Sfx.play('wizShFall'); } wizShWin(st, v.x - 160, F - 190, 'Game, set and match!', 'I have not seen a strike like that since my bowling days.'); return; }
    if ((v.rowT += dt) > 1.3) { v.rowT = 0; wizShRow(ph, v.row + 1); Sfx.play('wizShMarch'); if (v.row === 1) wizNews(st, 'More of them, and a potter on the balcony. Tilt the shield UP for pots!', false, 3.6); }
  } else v.rowT = 0;
}

/* ---------- hall 4: Captain Clank ---------- */
function wizShCaptain(st, dt) {
  const ph = st.ph, a = ph.captain, K = WIZSH.cap, F = WIZSH.floor, ps = G.players, c = wizShC(ph);
  a.mt += dt; a.flash = Math.max(0, a.flash - dt); a.wake = Math.min(1, a.wake + dt); const was = a.open; a.open = Math.max(0, a.open - dt); a.threw = a.threw || 0;
  if (was > 0 && a.open <= 0 && a.mode === 'stuck') { a.mode = 'back'; a.mt = 0; }
  const go = (x, v) => { a.x += clamp(x - a.x, -v * dt, v * dt); };
  if (a.mode === 'build') { go(a.home, 200); if (a.mt > K.build) { a.mode = 'stand'; a.mt = 0; a.t = 0.7; } return; }
  if (a.mode === 'back') { go(a.home, 320); a.sword = Math.max(0, a.sword - dt * 3); if (Math.abs(a.x - a.home) < 2) { a.mode = 'stand'; a.mt = 0; a.t = 1; } return; }
  if (a.mode === 'slam') {   // the sword goes up, a shadow shows where it comes down
    const w = K.warn * (a.stage === 2 ? 0.85 : 1); go(Math.max(ph.base + 420, a.tx + K.reach * wizShSize(a) * 0.8), 420); a.sword = Math.min(1, a.mt / w);
    if (a.mt < w * 0.6) a.tx += clamp(wizShCx(ps[a.who]) - a.tx, -200 * dt, 200 * dt);
    if (a.mt >= w) {
      const held = ph.on && ph.tilt === 'up' && Math.abs(c.x - a.tx) < WIZSH.r + 14; a.mt = 0; if (!reduceMotion) G.shake = Math.max(G.shake, 0.35);
      if (held) { a.mode = 'stuck'; a.open = K.stun; a.sword = 0.8; wizStats(st).blocks++; ph.hitT = 0.4; Sfx.play('wizShBong'); wizPop(st, c.x, c.y - 100, 'CLANG! Zap him now!', '#ffd23f', 22); wizSparks(c.x, c.y - 70, 'shield', 16); FX.ring(c.x, c.y - 66, 80, '#ffe9a0', 7); }
      else { a.mode = 'missed'; Sfx.play('wizShSlam'); FX.hit(a.tx, F - 6, { k: 1.4, col: '#ffe0b0', dir: -1.57 }); if (ph.on && Math.abs(c.x - a.tx) < WIZSH.r + 14) wizShCost(st, 0.6); else for (const p of ps) if (Math.abs(wizShCx(p) - a.tx) < 46 && !wizShIn(ph, p)) wizShKnock(st, p, 'Whack! Back to the pillar.'); }
    }
    return;
  }
  if (a.mode === 'missed') { if (a.mt > 0.8) { a.mode = 'back'; a.mt = 0; } return; }
  if (a.mode === 'stuck') { a.tx = c.x; return; }
  if (a.warn > 0) { a.warn -= dt; if (a.warn <= 0) wizShSpark(ph, a, { x: a.x - 30 * wizShSize(a), y: wizShGem(a).y }); return; }
  if (a.open > 0) return;
  if ((a.t -= dt) <= 0) {
    a.n++; a.who = Math.random() < 0.5 ? 0 : 1; const p = ps[a.who]; a.t = WIZSH.every[3];
    if (a.stage === 0 || (a.stage === 2 && a.n % 2)) { a.kind = 'spark'; a.tx = wizShCx(p); a.ty = p.y + p.h / 2; a.warn = WIZSH.warn; Sfx.play('wizShWarn'); }
    else { a.mode = 'slam'; a.mt = 0; a.tx = wizShCx(p); Sfx.play('wizShRaise'); for (const q of ps) wizWarn(st, q.id, K.warn); }
  }
}
function wizShCapHit(st, a) {
  const K = WIZSH.cap; a.hits++; a.flash = 0.3; burst(wizShGem(a).x, wizShGem(a).y, '#7fd0ff', 8); Sfx.play('wizShHit');
  if (a.hits < K.hits) return;
  a.hits = 0; a.open = 0; a.warn = 0; a.sword = 0; Sfx.play('wizShFall'); if (!reduceMotion) G.shake = Math.max(G.shake, 0.4); Cam.punch(0.08);
  if (a.stage >= 2) { a.down = true; a.gate.off = true; wizShWin(st, a.x, WIZSH.floor - 230, 'Clatter! He gives up!', 'A mouse! All these years, a mouse!'); return; }
  a.stage++; a.mode = 'build'; a.mt = 0; wizPop(st, a.x, WIZSH.floor - 170, 'Clatter!', '#ffd23f', 24); wizNews(st, a.stage === 1 ? 'He gets up, bigger! Tilt the shield UP to stop his sword.' : 'Bigger still! Sparks and sword: watch which one is coming.', false, 4);
}

/* ---------- bolts, sparks and pots ---------- */
function wizShShots(st, dt) {
  const ph = st.ph, K = WIZSH, F = K.floor, ps = G.players, c = wizShC(ph), d = ph.dragon, v = ph.alley;
  for (const b of ph.bolts) {
    b.x += b.vx * dt; b.y += b.vy * dt; b.t += dt;
    const near = (g, r = K.gemR) => Math.hypot(b.x - g.x, b.y - g.y) < r;
    if (ph.gal === 1 && !d.off) {
      if (near(wizShThroat(d), 30)) { b.dead = true; if (d.mode === 'inhale') { burst(b.x, b.y, '#7fd0ff', 8); wizShDragonHit(st, d); } else { wizPop(st, b.x - 20, b.y - 40, d.mode === 'rest' ? 'Mouth shut! Wait for its breath.' : 'Too hot!', '#ffffff', 14); Sfx.play('wizShClang'); } }
      else if (b.x > d.x) { b.dead = true; puff(b.x, b.y, 4, 'rgba(180,220,255,0.8)'); }
    }
    if (ph.gal === 2 && !v.off && !b.dead) {
      // (the knights duck under a bolt, and stand still for a moment)
      for (const q of v.knights) if (!q.down && Math.abs(q.x - b.x) < 14 && b.y > F - K.knight.h && !(q.duck > 0)) { q.duck = 0.5; q.stop = K.knight.flinch; Sfx.play('wizShClang'); }
      if (near(wizShFuse(v), 28)) { b.dead = true; if (!v.ball && v.fuse <= 0) { v.fuse = K.ball.fuse; v.flash = 0.3; Sfx.play('wizShFuse'); wizPop(st, v.x - 20, F - 150, 'Fssss!', '#ffb070', 18); } }
    }
    for (const a of ph.armors) {
      if (a.down || b.dead) continue;
      const g = wizShGem(a), q = wizShSize(a);
      if (near(g, K.gemR * q)) {
        b.dead = true;
        if (a.cap) { if (a.mode === 'build') continue; if (a.open <= 0) { wizPop(st, g.x, g.y - 30, 'Clang! Visor shut.', '#ffffff', 14); Sfx.play('wizShClang'); } else wizShCapHit(st, a); continue; }
        a.hits++; a.flash = 0.3; burst(g.x, g.y, '#7fd0ff', 8); Sfx.play('wizShHit');
        if (a.hits >= K.gemHits) { a.down = true; a.gate.off = true; wizPop(st, a.x, a.y - 110, 'Clatter!', '#ffd23f', 20); Sfx.play('wizShFall'); }
      } else if (b.x > a.x - 26 * q && b.x < a.x + 30 * q && b.y > a.y - 104 * q && b.y < a.y) { b.dead = true; puff(b.x, b.y, 4, 'rgba(180,220,255,0.8)'); }
    }
    if (b.t > 2 || b.y > F) b.dead = true;
  }
  ph.bolts = ph.bolts.filter(b => !b.dead);
  for (const o of ph.shots) {
    if (o.kind === 'spark') {
      o.x += o.vx * dt; o.y += o.vy * dt; o.t += dt;
      if (o.back) {   // bounced back at its thrower
        const a = o.from, g = wizShGem(a);
        if (!a.down && Math.hypot(o.x - g.x, o.y - g.y) < 40 * wizShSize(a)) { o.dead = true; if (a.cap) { if (a.mode === 'build') continue; a.open = K.cap.open; wizPop(st, a.x, a.y - 150 * wizShSize(a), 'His visor opens!', '#ffd23f', 18); Sfx.play('wizShClang'); } else burst(g.x, g.y, '#ffd23f', 6); }
      } else {
        // the pillar stops it; the bubble blocks it; a wizard outside the bubble is knocked back
        if (ph.pillars.some(q => o.x > q.x0 && o.x < q.x1 && o.y > q.y0)) { o.dead = true; puff(o.x, o.y, 4, 'rgba(255,200,80,0.8)'); continue; }
        if (ph.on && Math.hypot(o.x - c.x, o.y - c.y) < K.r) {
          const ang = Math.atan2(o.y - c.y, o.x - c.x), onPatch = ph.tilt === 'up' ? ang < -Math.PI / 4 && ang > -3 * Math.PI / 4 : Math.abs(ang) < Math.PI / 3;
          wizStats(st).blocks++;
          if (onPatch) { const g = wizShGem(o.from), q = Math.hypot(g.x - o.x, g.y - o.y) || 1; o.back = true; o.t = 0; o.vx = (g.x - o.x) / q * K.spark * 1.4; o.vy = (g.y - o.y) / q * K.spark * 1.4; ph.hitT = 0.25; Sfx.play('wizShBounce'); wizSparks(o.x, o.y, 'shield', 8); FX.ring(o.x, o.y, 40, '#ffe9a0', 4); }
          else { o.dead = true; wizShCost(st, K.hit); Sfx.play('wizShBlock'); }
          continue;
        }
        for (const p of ps) if (!o.dead && o.x > p.x - 4 && o.x < p.x + p.w + 4 && o.y > p.y - 4 && o.y < p.y + p.h + 4 && !wizShIn(ph, p)) { o.dead = true; wizShKnock(st, p, 'Zap! Back to the pillar.'); }
      }
      if (o.t > 3 || o.x < st.cam.x - 40 || o.y > F + 10) o.dead = true;
    } else {
      o.t += dt;
      const k = Math.min(1, o.t / o.T);
      o.x = o.x0 + (o.tx - o.x0) * k; o.y = o.y0 + (o.ty - o.y0) * k - Math.sin(k * Math.PI) * 180;
      if (ph.on && Math.hypot(o.x - c.x, o.y - c.y) < K.r && k > 0.5) {
        o.dead = true; wizStats(st).blocks++;
        if (ph.tilt === 'up') { ph.hitT = 0.25; Sfx.play('wizShBounce'); wizPop(st, o.x, o.y - 10, 'Smash!', '#ffd23f', 14); } else { wizShCost(st, K.potHit); Sfx.play('wizShBlock'); }
        FX.shards(o.x, o.y, 10, ['#c08a5a', '#8a5a3a', '#e0b080'], 280); continue;
      }
      if (k >= 1) {
        o.dead = true; FX.shards(o.x, F - 6, 10, ['#c08a5a', '#8a5a3a', '#e0b080'], 260); Sfx.play('wizShPot');
        for (const p of ps) if (Math.abs(wizShCx(p) - o.tx) < 26 && !wizShIn(ph, p)) wizShKnock(st, p, 'Bonk! A pot.', true);
      }
    }
  }
  ph.shots = ph.shots.filter(o => !o.dead);
}
function wizShHints(st) {
  const ph = st.ph, P = wizShPlan(st), S = P[ph.sh], Z = P[ph.zp];
  if (wizFree(st, ph.sh) && S.hold && !ph.on) wizHint(st, ph.sh, S.up ? 'Hold ' + wizKey(ph.sh, 'act') + ' and ' + wizKey(ph.sh, 'up') + ': shield UP!' : 'Hold ' + wizKey(ph.sh, 'act') + ': shield up!', { live: true, cpu: 'Shield up!', life: 1.4 });
  else if (wizFree(st, ph.sh) && S.up && ph.on && ph.tilt !== 'up') wizHint(st, ph.sh, 'Tilt it UP! ' + wizKey(ph.sh, 'up'), { live: true, cpu: 'Tilting up!', life: 0.9 });
  else if (S.hold && ph.on && st.hints[ph.sh] && st.hints[ph.sh].live && /^Hold/.test(st.hints[ph.sh].text)) st.hints[ph.sh].seen = st.phT;   // (it says hold, so it stays up for a while when they do)
  if (wizFree(st, ph.zp)) {
    if (Z.tap === 'up' || Z.tap === 'down') wizHint(st, ph.zp, (ph.gal === 2 ? 'Aim at the fuse: ' : 'Aim at the gem: ') + wizKey(ph.zp, 'up') + ' / ' + wizKey(ph.zp, 'down'), { live: true, cpu: 'Aiming...' });
    else if (Z.tap === 'act') wizHint(st, ph.zp, 'Zap! ' + wizKey(ph.zp, 'act'), { live: true, cpu: 'Zap!', life: 1.2 });
  }
}
function wizShCam(st, dt) {
  const ph = st.ph, ps = G.players, H0 = WIZSH_HALLS[ph.gal], lo = Math.min(ph.base, ps[0].x - 90, ps[1].x - 90), back = ph.backT.some(t => t > 0);
  let want = clamp((ps[0].x + ps[1].x) / 2 - W / 2 + 200, lo, (wizShWon(ph) ? ph.end + 330 : ph.base + H0.w + 20) - W);
  if (back) want = Math.min(want, Math.min(ps[0].x, ps[1].x) - 60);
  st.cam.x += (want - st.cam.x) * Math.min(1, (dt || 0) * (back ? 7 : 3)); st.cam.y = 0;
  if (Cam.on) { const a = ph.gal === 1 ? ph.dragon : ph.gal === 3 ? ph.captain : null, m = (ps[0].x + ps[1].x) / 2; Cam.lead = wizShWon(ph) ? null : { x: a ? a.x + 30 - st.cam.x : Math.min(m + 520, H0.x + H0.w - 40) - st.cam.x, y: a && a.cap && a.stage ? 210 : 300 }; }
  const c = st.hm;
  c.x += (st.cam.x + (ph.gal === 3 ? 300 : 500) - c.x) * Math.min(1, (dt || 0) * 2); c.y = 204 + Math.sin(ph.t * 0.9) * 8; c.face = -1;
  if (c.pose === 'talk' && !st.say) c.pose = 'idle';
}
function wizShCoast(st, dt) {
  const ph = st.ph;
  if (!ph.armors) { wizCoast(dt); return; }
  for (const p of G.players) { p.vx = 0; p.vy = 0; p.pendingJump = false; p.pendingAct = false; }
  ph.on = false;
  wizShCam(st, dt || 0);
}

WIZ_PHASES.shield = {
  setup(st, L) { wizShSetup(st, L); },
  step(st, dt) { wizShStep(st, dt); },
  coast(st, dt) { wizShCoast(st, dt); },
  plan(st) { return wizShPlan(st); },
  at: wizShAt,
  labels(st) { const ph = st.ph; return [0, 1].map(id => (id === ph.sh ? 'shield' : 'zap')); },
  roles(st) { const ph = st.ph; return [0, 1].map(id => (id === ph.sh ? 'Shield!' : 'Zap!')); },
  jobKeys(st) { return st.ph.sh === 1 ? ['zapper', 'shielder'] : ['shielder', 'zapper']; },
  legend(st) { const ph = st.ph, z = k => (k ? '<kbd>↑</kbd><kbd>↓</kbd> aim, then zap' : '<kbd>W</kbd><kbd>S</kbd> aim, then zap'); return { pip: ph.sh === 0 ? 'hold to shield' : z(0), bo: ph.sh === 1 ? 'hold to shield' : z(1), pad: 'shielder holds the action, zapper aims with up / down,' }; },
  hudText(st) { const ph = st.ph, v = ph.alley; return 'Hall ' + (ph.gal + 1) + ' of 4' + (ph.gal === 2 && v.row >= 0 ? '   Row ' + (Math.min(2, v.row) + 1) + '/3' : ''); },
  progress(st) { const ph = st.ph; return { n: ph.gal + (ph.done ? 1 : 0), of: 4 }; },
  // the pictures: art-shield.js
  backdrop(st) { return WZSHIELD.backdrop(st); },
  drawBack(st) { WZSHIELD.back(st); },
  draw(st) { WZSHIELD.things(st); },
  drawTop(st) { WZSHIELD.top(st); },
  statLine(st) { const s = st.stats.shield; return s && s.blocks ? s.blocks + ' blocks, ' + s.bolts + ' bolts' : ''; },
};

/* ---------- sounds ---------- */
Sfx.extra.wizShUp = function () { this.tone(500, 0.12, 'sine', 0.03, 900); };
Sfx.extra.wizShReady = function () { this.tone(880, 0.08, 'triangle', 0.03); };
Sfx.extra.wizShCrack = function () { this.tone(1200, 0.2, 'sawtooth', 0.03, 200); };
Sfx.extra.wizShAim = function () { this.tone(1000, 0.03, 'square', 0.015); };
Sfx.extra.wizShZap = function () { this.tone(1400, 0.1, 'square', 0.025, 700); };
Sfx.extra.wizShFizz = function () { this.tone(300, 0.1, 'sawtooth', 0.015, 150); };
Sfx.extra.wizShWarn = function () { this.tone(1600, 0.05, 'triangle', 0.015); };
Sfx.extra.wizShSpark = function () { this.tone(900, 0.08, 'sawtooth', 0.02, 1500); };
Sfx.extra.wizShBlock = function () { this.tone(400, 0.08, 'triangle', 0.03); };
Sfx.extra.wizShBounce = function () { this.tone(700, 0.1, 'triangle', 0.035, 1400); };
Sfx.extra.wizShHit = function () { this.tone(660, 0.08, 'square', 0.03, 990); };
Sfx.extra.wizShClang = function () { this.tone(1800, 0.2, 'triangle', 0.025, 1700); };
Sfx.extra.wizShFall = function () { [300, 220, 260, 180].forEach((f, i) => this.tone(f, 0.08, 'square', 0.03, null, i * 0.08)); };
Sfx.extra.wizShKnock = function () { this.tone(200, 0.12, 'square', 0.035, 120); };
Sfx.extra.wizShPot = function () { this.tone(150, 0.15, 'sawtooth', 0.03, 80); };
Sfx.extra.wizShInhale = function () { this.tone(120, 1.4, 'sawtooth', 0.02, 420); this.tone(700, 1.3, 'sine', 0.012, 1500, 0.1); };
Sfx.extra.wizShBlast = function () { this.tone(90, 1.2, 'sawtooth', 0.05, 60); this.tone(260, 1.1, 'sawtooth', 0.018, 120); };
Sfx.extra.wizShYawn = function () { this.tone(140, 0.9, 'triangle', 0.07, 90); this.tone(210, 0.8, 'sine', 0.04, 120, 0.1); };
Sfx.extra.wizShMarch = function () { for (let i = 0; i < 6; i++) this.tone(i % 2 ? 190 : 240, 0.05, 'square', 0.02, null, i * 0.12); this.tone(520, 0.3, 'triangle', 0.02, 780); };
Sfx.extra.wizShFuse = function () { for (let i = 0; i < 6; i++) this.tone(2200 + i * 160, 0.09, 'sawtooth', 0.007, 1500, i * 0.09); };
Sfx.extra.wizShBoom = function () { this.tone(110, 0.4, 'triangle', 0.12, 40); this.tone(300, 0.15, 'sawtooth', 0.04, 80); };
Sfx.extra.wizShBong = function () { this.tone(392, 0.7, 'triangle', 0.07, 386); this.tone(784, 0.5, 'sine', 0.035); this.tone(1180, 0.35, 'sine', 0.02); };
Sfx.extra.wizShRaise = function () { this.tone(300, 0.7, 'sawtooth', 0.018, 1100); };
Sfx.extra.wizShSlam = function () { this.tone(80, 0.35, 'triangle', 0.12, 40); this.tone(1500, 0.15, 'triangle', 0.02, 900); };
Sfx.extra.wizShWin = function () { [523, 659, 784, 1047].forEach((f, i) => this.tone(f, 0.16, 'triangle', 0.04, null, i * 0.09)); };

/* ---------- the room ---------- */
wizRoom('shield', {
  jobs: {
    shielder: { title: 'Shielder', act: 'shield', legend: '<kbd>A</kbd><kbd>D</kbd> move <kbd>W</kbd> tilt the shield up',
      howTo: ['Hold shield for the bubble, tilt it up for pots and swords. Let go to refill it.'] },
    zapper: { title: 'Zapper', act: 'zap', legend: '<kbd>A</kbd><kbd>D</kbd> move <kbd>W</kbd><kbd>S</kbd> aim',
      howTo: ['Zap glowing gems from inside the bubble. Three hits each.'] },
  },
  act: { label: 'shield', labels: ['shield', 'zap'] },
  tip: 'The shielder holds the action for the bubble; the zapper aims with up / down and zaps from inside it!',
  legend: { pip: 'hold to shield', bo: '<kbd>↑</kbd><kbd>↓</kbd> aim, then zap', pad: 'shielder holds the action, zapper aims with up / down,' },
  map: WIZ_EMPTY_MAP, noTiles: true, cam: { zoom: 1.2, min: 1, look: 40, pad: [120, 90], leash: false, y: 0.58 },
});
